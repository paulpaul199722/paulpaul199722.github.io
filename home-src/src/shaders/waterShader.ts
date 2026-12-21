import * as THREE from 'three';
import { FILM_GRADE_GLSL } from './envUniforms.ts';
import type { SharedEnvUniforms, WorldContract } from '../types/world.ts';

export interface IslandSdfLobe {
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  sminK: number;
}

const DEFAULT_SDF_LOBES: readonly [IslandSdfLobe, IslandSdfLobe, IslandSdfLobe] = [
  { cx: 0.0, cz: 0.0, rx: 13.0, rz: 11.0, sminK: 2.2 },
  { cx: -10.2, cz: -2.4, rx: 4.4, rz: 4.4, sminK: 2.2 },
  { cx: 0.0, cz: 9.6, rx: 2.6, rz: 1.6, sminK: 1.8 },
];

const EAST_COVE = { cx: 2.95, cz: 10.05, rx: 2.25, rz: 2.05 } as const;
const WEST_COVE = { cx: -2.95, cz: 10.05, rx: 2.05, rz: 1.9 } as const;
const JETTY_CORE = { cx: 0.0, cz: 9.85, rx: 1.5, rz: 1.6, sminK: 0.25 } as const;
const SEA_LEVEL_ISO_OFFSET = 0.18;

let activeSdfLobes: [IslandSdfLobe, IslandSdfLobe, IslandSdfLobe] = [
  DEFAULT_SDF_LOBES[0],
  DEFAULT_SDF_LOBES[1],
  DEFAULT_SDF_LOBES[2],
];

function smin2D(a: number, b: number, k: number): number {
  const raw = 0.5 + (0.5 * (b - a)) / Math.max(k, 0.001);
  const h = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
  return b + (a - b) * h - k * h * (1.0 - h);
}

function sdEllipse2D(
  px: number,
  pz: number,
  cx: number,
  cz: number,
  rx: number,
  rz: number,
): number {
  const erx = Math.max(rx, 0.01);
  const erz = Math.max(rz, 0.01);
  const qx = (px - cx) / erx;
  const qz = (pz - cz) / erz;
  const k0 = Math.hypot(qx, qz);
  if (k0 < 1e-4) return -Math.min(erx, erz);
  const k1 = Math.hypot(qx / erx, qz / erz);
  return (k0 * (k0 - 1.0)) / Math.max(k1, 1e-4);
}

/**
 * Exact 2D CPU mirror of GLSL `sdIsland(vec2 p)`.
 * Returns signed distance in meters outside the sea-level basalt shoreline (> 0 = open water).
 */
export function evalIslandSdf2D(wx: number, wz: number): number {
  const [l0, l1, l2] = activeSdfLobes;
  const d0 = sdEllipse2D(wx, wz, l0.cx, l0.cz, l0.rx, l0.rz);
  const d1 = sdEllipse2D(wx, wz, l1.cx, l1.cz, l1.rx, l1.rz);
  const d2 = sdEllipse2D(wx, wz, l2.cx, l2.cz, l2.rx, l2.rz);
  let d = smin2D(d0, d1, l1.sminK);
  d = smin2D(d, d2, l2.sminK);

  // Synced with build_terrain.py octagonal basalt faceting (Blender y = -Three.z)
  const ang = Math.atan2(-wz, wx);
  d += 0.14 * Math.cos(8.0 * ang + 0.35) + 0.06 * Math.cos(16.0 * ang - 0.5);

  const eastCove = sdEllipse2D(wx, wz, EAST_COVE.cx, EAST_COVE.cz, EAST_COVE.rx, EAST_COVE.rz);
  const westCove = sdEllipse2D(wx, wz, WEST_COVE.cx, WEST_COVE.cz, WEST_COVE.rx, WEST_COVE.rz);
  d = Math.max(d, -eastCove);
  d = Math.max(d, -westCove);
  const jettyCore = sdEllipse2D(
    wx,
    wz,
    JETTY_CORE.cx,
    JETTY_CORE.cz,
    JETTY_CORE.rx,
    JETTY_CORE.rz,
  );
  d = smin2D(d, jettyCore, JETTY_CORE.sminK);

  return d + SEA_LEVEL_ISO_OFFSET;
}

const SDF_COMMON_GLSL = /* glsl */ `
uniform vec4 uSdfLobe0;
uniform vec4 uSdfLobe1;
uniform vec4 uSdfLobe2;
uniform vec3 uSdfSmoothK;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / max(k, 0.001), 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdEllipse(vec2 p, vec2 c, vec2 r) {
  vec2 q = (p - c) / max(r, vec2(0.01));
  float k0 = length(q);
  if (k0 < 1e-4) return -min(r.x, r.y);
  float k1 = length(q / max(r, vec2(0.01)));
  return k0 * (k0 - 1.0) / max(k1, 1e-4);
}

// Returns signed distance in meters outside the sea-level basalt shoreline (0 at cliff edge)
float sdIsland(vec2 p) {
  float d0 = sdEllipse(p, uSdfLobe0.xy, uSdfLobe0.zw);
  float d1 = sdEllipse(p, uSdfLobe1.xy, uSdfLobe1.zw);
  float d2 = sdEllipse(p, uSdfLobe2.xy, uSdfLobe2.zw);
  float d = smin(d0, d1, uSdfSmoothK.y);
  d = smin(d, d2, uSdfSmoothK.z);

  // Synced with build_terrain.py octagonal basalt faceting (Blender y = -Three.z)
  float ang = atan(-p.y, p.x);
  d += 0.14 * cos(8.0 * ang + 0.35) + 0.06 * cos(16.0 * ang - 0.5);

  // Synced East & West harbor coves flanking South Tidal Jetty + pier core
  float eastCove = sdEllipse(p, vec2(${EAST_COVE.cx.toFixed(2)}, ${EAST_COVE.cz.toFixed(2)}), vec2(${EAST_COVE.rx.toFixed(2)}, ${EAST_COVE.rz.toFixed(2)}));
  float westCove = sdEllipse(p, vec2(${WEST_COVE.cx.toFixed(2)}, ${WEST_COVE.cz.toFixed(2)}), vec2(${WEST_COVE.rx.toFixed(2)}, ${WEST_COVE.rz.toFixed(2)}));
  d = max(d, -eastCove);
  d = max(d, -westCove);
  float jettyCore = sdEllipse(p, vec2(${JETTY_CORE.cx.toFixed(2)}, ${JETTY_CORE.cz.toFixed(2)}), vec2(${JETTY_CORE.rx.toFixed(2)}, ${JETTY_CORE.rz.toFixed(2)}));
  d = smin(d, jettyCore, ${JETTY_CORE.sminK.toFixed(2)});

  // Sea-level y=0.0 contour sits at iso=-0.18m on the volcanic strata plinth
  return d + ${SEA_LEVEL_ISO_OFFSET.toFixed(2)};
}
`;

const WATER_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform vec4 uWeather;
uniform float uBlueprintMix;
uniform float uTideOffset;
${SDF_COMMON_GLSL}

varying vec3 vWorldPos;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float d = sdIsland(wp.xz);
  float shoreDamp = smoothstep(0.0, 3.6, max(d, 0.0));
  float farDamp = 1.0 - smoothstep(55.0, 195.0, length(wp.xz));
  float rainW = clamp(uWeather.z, 0.0, 1.0);
  float windW = clamp(uWeather.w, 0.0, 2.0);
  float swellAmp = (0.036 + 0.022 * windW + rainW * 0.032) * shoreDamp * farDamp * (1.0 - uBlueprintMix * 0.75);

  float w1 = sin(wp.x * 0.24 + wp.z * 0.19 + uTime * 1.05);
  float w2 = cos(wp.x * 0.17 - wp.z * 0.29 + uTime * 0.82);
  float w3 = sin(wp.x * 0.51 - wp.z * 0.44 + uTime * 1.95) * rainW * 0.35;
  wp.y += uTideOffset * farDamp * (1.0 - uBlueprintMix) + (w1 * 0.58 + w2 * 0.36 + w3) * swellAmp;

  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform vec4 uWeather;
uniform float uWaterIrradiance;
uniform float uNormalStrength;
uniform vec3 uShallowWaterColor;
uniform vec3 uDeepWaterColor;
uniform float uBlueprintMix;
uniform float uNightWeight;
uniform float uCloudCover;
uniform float uTideOffset;
uniform float uLightningFlash;
uniform vec4 uRipples[4];
uniform sampler2D uWaterNormalMap;
${SDF_COMMON_GLSL}
${FILM_GRADE_GLSL}

varying vec3 vWorldPos;

vec3 evalSkyReflection(vec3 reflDir, float cloudW) {
  float h = clamp(reflDir.y, 0.0, 1.0);
  vec3 sky = mix(uHorizonColor, uSkyMid, smoothstep(0.0, 0.30, h));
  sky = mix(sky, uSkyZenith, pow(smoothstep(0.16, 0.90, h), 0.78));
  float sunDot = max(dot(reflDir, normalize(uSunDir)), 0.0);
  float sunVis = smoothstep(-0.08, 0.06, uSunDir.y);
  sky += uSunGlowColor * pow(sunDot, 12.0) * 0.56 * sunVis * mix(1.0, 0.62, cloudW);
  float moonDot = max(dot(reflDir, normalize(uMoonDir)), 0.0);
  float moonVis = smoothstep(0.0, 0.075, uMoonDir.y) * smoothstep(0.08, 0.55, uNightWeight);
  sky += vec3(0.62, 0.78, 0.98) * pow(moonDot, 16.0) * 0.28 * moonVis * mix(1.0, 0.62, cloudW);
  return sky;
}

// Trowbridge-Reitz GGX NDF + Schlick-GGX Smith G1 micro-facet specular shimmer
float evalGGX(vec3 N, vec3 V, vec3 L, float rough) {
  float NoL = max(dot(N, L), 0.0);
  if (NoL <= 0.0001) return 0.0;
  vec3 Hsum = L + V;
  float hLen = length(Hsum);
  if (hLen <= 1e-4) return 0.0;
  vec3 H = Hsum / hLen;
  float NoH = max(dot(N, H), 0.0);
  float NoV = max(dot(N, V), 0.001);
  float r2 = rough * rough;
  float a2 = r2 * r2;
  float dn = NoH * NoH * (a2 - 1.0) + 1.0;
  float k = (rough + 1.0) * (rough + 1.0) * 0.125;
  float D = a2 / (3.14159265 * dn * dn + 1e-5);
  float G = (NoV / (NoV * (1.0 - k) + k)) * (NoL / (NoL * (1.0 - k) + k));
  return min(D * G / (4.0 * NoV * max(NoL, 0.05) + 1e-4), 7.5);
}

// Analytic wave-distorted warm harbour reflection streak (src = vec4(wx, wz, lightY, baseHalfW); kW = vec2(distFalloffK, weight))
float evalHarborStreak(vec2 p, vec2 camXZ, vec2 vDir2, vec2 nG, float chop, vec4 src, vec2 kW) {
  vec2 toCam = camXZ - src.xy;
  vec2 f = toCam / max(length(toCam), 0.001);
  vec2 r = vec2(-f.y, f.x);
  vec2 q = p - src.xy;
  float s = dot(q, f);
  if (s < -0.6) return 0.0;
  float u = dot(q, r);
  float nLat = dot(nG, r);
  float nLon = dot(nG, f);
  float halfW = src.w + 0.042 * max(s, 0.0);
  float uWarp = u + nLat * (1.85 + 0.24 * max(s, 0.0));
  float lat = exp(-(uWarp * uWarp) / (2.0 * halfW * halfW));
  float halo = exp(-(uWarp * uWarp) / (10.0 * halfW * halfW)) * 0.06;
  vec2 lDir2 = normalize(vec2(max(s, 0.6), src.z));
  float dS = nLon - clamp((vDir2.x - lDir2.x) / max(vDir2.y + lDir2.y, 0.16), -0.45, 0.45);
  float vert = exp(-dS * dS * 8.5) * (0.06 + 0.94 * smoothstep(0.02, 0.42, nLon * 1.8 + chop));
  return (lat * vert + halo * (0.15 + 0.85 * vert)) * smoothstep(-0.6, 1.6, s) * (1.0 / (1.0 + dot(q, q) * kW.x)) * kW.y;
}

void main() {
  vec2 p = vWorldPos.xz;
  float distXZ = length(p);
  float d = sdIsland(p);
  float openDist = max(d, 0.0);
  float rainW = clamp(uWeather.z, 0.0, 1.0);
  float windW = clamp(uWeather.w, 0.0, 2.0);
  float nightW = clamp(uNightWeight, 0.0, 1.0);
  float cloudW = clamp(uCloudCover, 0.0, 1.0);

  // Dual scrolling tangent-space normal maps at prime-ratio scales & speeds (2 fetches total)
  vec2 uv1 = p * 0.095 + uTime * vec2(0.022, 0.015);
  vec2 uv2 = p * 0.165 - uTime * vec2(0.017, 0.026);
  vec3 n1 = texture(uWaterNormalMap, uv1).xyz * 2.0 - 1.0;
  vec3 n2 = texture(uWaterNormalMap, uv2).xyz * 2.0 - 1.0;

  // 4-slot interactive click ripple rings (speed ~3.8 m/s, wavelength ~1.15m, Gaussian front)
  vec2 rGrad = vec2(0.0);
  float rFoam = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 rip = uRipples[i];
    float strength = rip.w;
    float age = uTime - rip.z;
    if (age < 0.0 || age > 3.2 || strength <= 0.01) continue;
    vec2 diff = p - rip.xy;
    float rDist = length(diff);
    float delta = rDist - age * 3.8;
    if (abs(delta) < 2.2) {
      float centerDamp = smoothstep(0.0, 0.18, rDist);
      float lifeFade = smoothstep(0.0, 0.10, age) * (1.0 - smoothstep(2.50, 3.2, age)) * exp(-age * 0.92);
      float env = exp(-delta * delta * 1.35) * lifeFade * strength * centerDamp;
      float phase = delta * 5.4636;
      vec2 radial = diff / max(rDist, 0.001);
      rGrad += radial * (-cos(phase) * 0.44 * env);
      rFoam += smoothstep(0.28, 0.96, sin(phase)) * env * 0.58;
    }
  }
  float openWaterMask = smoothstep(-0.18, 0.08, d);
  rGrad *= openWaterMask;
  rFoam *= openWaterMask;

  float farMask = smoothstep(28.0, 145.0, distXZ);
  float nStrength = uNormalStrength * (1.0 + rainW * 0.24) * mix(1.0, 0.22, farMask);
  vec2 baseGrad = (n1.xy + n2.xy) * nStrength;
  vec3 N = normalize(vec3(baseGrad.x + rGrad.x, 1.0, baseGrad.y + rGrad.y));
  vec3 nGlint = normalize(vec3(baseGrad.x * 1.45 + rGrad.x, 1.0, baseGrad.y * 1.45 + rGrad.y));

  // Beer-Lambert coastal jade/teal -> pelagic Prussian navy absorption
  float depth = openDist * 0.42 + smoothstep(0.0, 12.0, openDist) * 3.5;
  vec3 absorb = exp(-vec3(0.42, 0.13, 0.07) * depth);
  float stormShade = mix(1.0, 0.80, rainW * 0.65);
  vec3 bodyCol = mix(uDeepWaterColor, uShallowWaterColor, absorb) * (uWaterIrradiance * stormShade);

  // Warm 2450K coastal bounce shimmer at twilight & midnight near island harbor
  float islandGlow = (1.0 - smoothstep(0.2, 11.0, openDist)) * clamp(uEnvWeights.y, 0.0, 1.5);

  // Dual-layer animated underwater caustics along submerged basalt shelf (0 < sdf < 3.4m)
  if (d > -0.18 && openDist < 3.45 && uBlueprintMix < 0.95) {
    float tC = mod(uTime, 3600.0);
    vec2 q = p - N.xz * (0.28 + openDist * 0.12);
    vec2 p1 = q * 1.85 + vec2(tC * 0.42, -tC * 0.31);
    vec2 p2 = mat2(0.8, 0.6, -0.6, 0.8) * q * 2.45 + vec2(-tC * 0.35, tC * 0.48);
    float c1 = abs(sin(p1.x + sin(p1.y * 1.3 + tC)) + cos(p1.y + cos(p1.x * 1.2 - tC)));
    float c2 = abs(sin(p2.x + sin(p2.y * 1.25 - tC * 0.9)) + cos(p2.y + cos(p2.x * 1.15 + tC * 0.85)));
    float caus = pow(clamp(1.0 - min(c1, c2) * 0.58, 0.0, 1.0), 4.0);
    float reefMask = (1.0 - smoothstep(0.35, 3.4, openDist)) * openWaterMask;
    float causLight = 0.26 * uWaterIrradiance * (1.0 - nightW * 0.55) * (1.0 - cloudW * 0.30) + 0.07 * islandGlow;
    vec3 causTint = mix(uShallowWaterColor * 1.45, vec3(0.45, 0.92, 0.88), 0.35);
    bodyCol += causTint * (caus * reefMask * causLight);
  }

  float shimmer = 0.55 + 0.45 * abs(n1.x + n2.y);
  bodyCol += uNightWarmTint * (islandGlow * shimmer * 0.045);

  // Schlick Fresnel sky reflection + GGX micro-facet sun & moon glitter trails
  vec3 V = normalize(cameraPosition - vWorldPos);
  float NoV = max(dot(N, V), 0.0);
  float F = 0.02 + 0.98 * pow(1.0 - NoV, 5.0);
  vec3 reflCol = evalSkyReflection(reflect(-V, N), cloudW);

  float cloudAtten = mix(1.0, 0.62, cloudW);
  float crestSparkle = smoothstep(0.18, 0.72, abs(n1.x - n2.y) + abs(n1.y + n2.x));
  vec3 Lsun = normalize(uSunDir);
  float sunSpecVis = smoothstep(-0.04, 0.065, Lsun.y);
  float sunTight = 0.0;
  float sunGlitter = 0.0;
  if (sunSpecVis > 0.002) {
    sunTight = evalGGX(nGlint, V, Lsun, 0.028);
    sunGlitter = (sunTight * (0.95 + 1.15 * crestSparkle) + evalGGX(nGlint, V, Lsun, 0.068) * 0.72 + evalGGX(N, V, Lsun, 0.18) * 0.24)
               * sunSpecVis * (1.0 - rainW * 0.45) * cloudAtten;
  }

  vec3 Lmoon = normalize(uMoonDir);
  float moonSpecVis = smoothstep(0.005, 0.075, Lmoon.y) * smoothstep(0.08, 0.55, nightW);
  float moonTight = 0.0;
  float moonGlitter = 0.0;
  if (moonSpecVis > 0.002) {
    moonTight = evalGGX(nGlint, V, Lmoon, 0.032);
    moonGlitter = (moonTight * (0.68 + 0.85 * crestSparkle) + evalGGX(nGlint, V, Lmoon, 0.078) * 0.48 + evalGGX(N, V, Lmoon, 0.19) * 0.16)
                * moonSpecVis * (1.0 - rainW * 0.42) * cloudAtten;
  }

  vec3 col = mix(bodyCol, reflCol, clamp(F * 0.92, 0.0, 0.94));
  vec3 sunGlintCol = mix(uSunGlowColor, vec3(1.55, 1.38, 1.05), clamp(sunTight * 0.35, 0.0, 0.65));
  vec3 moonGlintCol = mix(vec3(0.68, 0.82, 1.0), vec3(1.18, 1.28, 1.42), clamp(moonTight * 0.35, 0.0, 0.60));
  col += sunGlintCol * sunGlitter + moonGlintCol * moonGlitter;

  // Organic lacy shoreline foam (tide-coupled wash) — evaluated before harbour reflections so foam suppresses glare
  float warp = (n1.x - n2.y) * 0.42 + (n1.y + n2.x) * 0.24;
  float tideN = clamp(uTideOffset / 0.045, -1.0, 1.0) * (1.0 - uBlueprintMix);
  float warpedDist = max(max(openDist - tideN * 0.12, 0.0) + warp, 0.0);
  float lacyNoise = smoothstep(0.28, 0.78, 0.5 + 0.5 * (n1.y - n2.x) + 0.32 * sin(vWorldPos.x * 1.9 - vWorldPos.z * 1.7 + uTime * 0.55));
  float contactFoam = (1.0 - smoothstep(0.0, 0.46 + 0.14 * max(tideN, 0.0), warpedDist)) * (0.42 + 0.58 * lacyNoise);
  float whisperWave = smoothstep(0.76, 0.97, sin(warpedDist * 4.4 - uTime * 1.65 + warp * 4.2))
                    * (1.0 - smoothstep(0.12, 1.95, openDist)) * lacyNoise * 0.38;
  float shoreFoam = clamp(contactFoam + whisperWave, 0.0, 1.0) * smoothstep(-0.32, 0.04, d);

  // V4 Analytic wave-distorted warm harbour reflections across 6 architectural light anchors (0 ALU at Noon/Golden & Blueprint)
  if (uEnvWeights.y > 0.15 && nightW > 0.28 && uBlueprintMix < 0.95 && openWaterMask > 0.002 && distXZ < 62.0) {
    float harborGate = smoothstep(0.15, 0.65, uEnvWeights.y) * smoothstep(0.28, 0.85, nightW) * (1.0 - uBlueprintMix);
    if (harborGate > 0.002) {
      vec2 vDir2 = normalize(vec2(max(length(cameraPosition.xz - p), 0.5), max(cameraPosition.y - vWorldPos.y, 0.5)));
      float chop = (n1.x - n2.y) * 0.55;
      float hSum = 0.0;
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4(-6.4,  4.8, 2.4, 0.58), vec2(0.0085, 1.00)); // Apothecary
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4( 0.0,  8.2, 1.6, 0.74), vec2(0.0080, 1.15)); // South Quay/Stairs
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4( 6.8,  4.4, 2.2, 0.58), vec2(0.0085, 1.00)); // Workout
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4( 0.4,  0.2, 4.2, 0.85), vec2(0.0050, 1.10)); // HQ Crown
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4(-7.6, -2.2, 2.7, 0.63), vec2(0.0075, 0.95)); // JP Onsen
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4(-3.8, -6.4, 6.4, 0.55), vec2(0.0045, 1.20)); // IELTS Tower
      float harborDistFade = 1.0 - smoothstep(48.0, 62.0, distXZ);
      vec3 hTint = mix(uNightWarmTint * 1.05, vec3(1.0, 0.68, 0.28), clamp(hSum * 0.65, 0.0, 1.0));
      col += hTint * (min(hSum, 1.45) * harborGate * openWaterMask * (1.0 - shoreFoam * 0.65) * harborDistFade * mix(0.42, 1.05, F) * mix(1.0, 0.72, rainW) * 0.36);
    }
  }

  // V4 Storm sheet lightning wave-crest & Fresnel illumination (strictly <= 0.42 linear cap)
  if (uLightningFlash > 0.002 && rainW > 0.05 && uBlueprintMix < 0.20) {
    float lMask = uLightningFlash * (1.0 - smoothstep(0.0, 0.20, uBlueprintMix)) * smoothstep(0.15, 0.45, rainW);
    col += vec3(0.66, 0.76, 1.0) * min(lMask * (0.08 + 0.24 * F + 0.16 * smoothstep(0.06, 0.40, length(N.xz))), 0.42);
  }

  // Rain/wind whitecap flecks + click-ripple crest highlights

  float whitecap = 0.0;
  if (rainW > 0.01 && uBlueprintMix < 0.95) {
    float chopCrest = 0.5 + 0.5 * (n1.x - n2.y);
    float windBoost = mix(0.78, 1.22, clamp((windW - 0.35) / 1.45, 0.0, 1.0));
    whitecap = smoothstep(0.76 - rainW * 0.14, 0.94, chopCrest)
             * smoothstep(2.0, 12.0, openDist) * (1.0 - farMask) * rainW * windBoost * 0.42;
  }

  float foam = clamp(shoreFoam + whitecap + rFoam, 0.0, 1.0);
  vec3 foamTint = uHorizonColor * 0.42 + vec3(0.58) * uWaterIrradiance;
  col = mix(col, foamTint, foam * 0.44);
  col += mix(uHorizonColor + vec3(0.28), vec3(0.75, 0.88, 0.98), 0.45) * (rFoam * 0.22 * (1.0 - uBlueprintMix));

  // Architectural Blueprint bathymetry (fwidth-AA 3-lobe SDF contours + Cartesian drafting grid)
  vec3 bpHorizon = vec3(0.0070, 0.0356, 0.1070);
  if (uBlueprintMix > 0.004) {
    vec3 bpNear = vec3(0.0034, 0.0137, 0.0423); // #0B1F3A Linear-sRGB
    vec3 bpMid = vec3(0.0052, 0.0242, 0.0762);  // #102B4E Linear-sRGB
    vec3 bpSea = mix(bpNear, bpMid, smoothstep(0.0, 48.0, openDist));

    float fwD = max(fwidth(d), 0.025);
    float bpFade = (1.0 - smoothstep(38.0, 120.0, distXZ)) * smoothstep(-0.35, -0.05, d);

    float cShore = (1.0 - smoothstep(0.0, fwD * 1.85, abs(d))) * 0.85;
    float c2 = (1.0 - smoothstep(0.0, fwD * 1.35, abs(d - 2.0))) * 0.56;
    float c45 = (1.0 - smoothstep(0.0, fwD * 1.25, abs(d - 4.5))) * 0.48;
    float c8 = (1.0 - smoothstep(0.0, fwD * 1.25, abs(d - 8.0))) * 0.44;
    float c14 = (1.0 - smoothstep(0.0, fwD * 1.30, abs(d - 14.0))) * 0.42;
    float outerStep = abs(fract((openDist - 14.0) / 6.0 + 0.5) - 0.5) * 6.0;
    float cOuter = (1.0 - smoothstep(0.0, fwD * 1.15, outerStep)) * smoothstep(16.5, 19.0, openDist) * 0.22;
    float contours = max(max(max(c2, c45), max(c8, c14)), cOuter) * bpFade;

    vec2 gridCoord = p / 8.0;
    vec2 gDist = abs(fract(gridCoord + 0.5) - 0.5);
    vec2 gFw = max(fwidth(gridCoord), vec2(0.002));
    vec2 gLine = 1.0 - smoothstep(vec2(0.0), gFw * 1.25, gDist);
    float cartGrid = max(gLine.x, gLine.y) * exp(-distXZ * 0.020) * 0.14;
    float crossX = (1.0 - smoothstep(0.0, gFw.y * 1.35, gDist.y)) * (1.0 - smoothstep(0.042, 0.060, gDist.x));
    float crossZ = (1.0 - smoothstep(0.0, gFw.x * 1.35, gDist.x)) * (1.0 - smoothstep(0.042, 0.060, gDist.y));
    float crossTicks = max(crossX, crossZ) * exp(-distXZ * 0.022) * 0.26;
    float gridLayer = (cartGrid + crossTicks) * bpFade;

    vec3 chalkInk = vec3(0.42, 0.72, 0.98);
    vec3 shoreInk = vec3(0.70, 0.90, 1.00);
    bpSea += chalkInk * (clamp(contours + gridLayer, 0.0, 0.85) + rFoam * 0.65);
    bpSea += shoreInk * (cShore * bpFade);
    col = mix(col, bpSea, uBlueprintMix);
  }

  // Zero-seam radial fade into horizon (diurnal or Blueprint), then pre-AgX Film Grade matching skyDome.ts
  float horizonFade = smoothstep(54.0, 228.0, distXZ);
  col = mix(col, mix(uHorizonColor, bpHorizon, uBlueprintMix), horizonFade);
  col = applyFilmGrade(col, uFilmGrade, uBlueprintMix);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const RADIAL_RINGS: readonly number[] = [
  4.0, 7.5, 10.0, 11.4, 12.6, 13.8, 15.0, 16.4, 18.0, 20.0, 22.5, 25.5, 29.0, 34.0,
  45.0, 64.0, 96.0, 142.0, 196.0, 250.0,
];

function buildOceanDiscGeometry(angularSegments = 72): THREE.BufferGeometry {
  const ringCount = RADIAL_RINGS.length;
  const vertexCount = 1 + ringCount * angularSegments;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);

  // Center vertex (index 0)
  positions[0] = 0;
  positions[1] = 0;
  positions[2] = 0;
  normals[0] = 0;
  normals[1] = 1;
  normals[2] = 0;
  uvs[0] = 0.5;
  uvs[1] = 0.5;

  const maxR = RADIAL_RINGS[ringCount - 1];
  let vIdx = 1;
  for (let r = 0; r < ringCount; r++) {
    const radius = RADIAL_RINGS[r];
    for (let s = 0; s < angularSegments; s++) {
      const theta = (s / angularSegments) * Math.PI * 2;
      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;
      positions[vIdx * 3] = x;
      positions[vIdx * 3 + 1] = 0;
      positions[vIdx * 3 + 2] = z;
      normals[vIdx * 3] = 0;
      normals[vIdx * 3 + 1] = 1;
      normals[vIdx * 3 + 2] = 0;
      uvs[vIdx * 2] = 0.5 + x / (2 * maxR);
      uvs[vIdx * 2 + 1] = 0.5 + z / (2 * maxR);
      vIdx++;
    }
  }

  const indices: number[] = [];
  // Inner triangle fan (CCW viewed from +Y -> normal +Y)
  for (let s = 0; s < angularSegments; s++) {
    const curr = 1 + s;
    const next = 1 + ((s + 1) % angularSegments);
    indices.push(0, next, curr);
  }
  // Concentric quad rings (CCW viewed from +Y -> normal +Y)
  for (let r = 0; r < ringCount - 1; r++) {
    const innerStart = 1 + r * angularSegments;
    const outerStart = 1 + (r + 1) * angularSegments;
    for (let s = 0; s < angularSegments; s++) {
      const sNext = (s + 1) % angularSegments;
      const i00 = innerStart + s;
      const i01 = innerStart + sNext;
      const i10 = outerStart + s;
      const i11 = outerStart + sNext;
      indices.push(i00, i01, i10, i01, i11, i10);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

export function createOceanWater(
  contract: WorldContract,
  uniforms: SharedEnvUniforms,
  waterNormalTex: THREE.Texture,
): THREE.Mesh {
  waterNormalTex.wrapS = THREE.RepeatWrapping;
  waterNormalTex.wrapT = THREE.RepeatWrapping;
  waterNormalTex.colorSpace = THREE.NoColorSpace;

  const lobes = contract.island.sdfLobes;
  const l0 = lobes[0] ?? DEFAULT_SDF_LOBES[0];
  const l1 = lobes[1] ?? DEFAULT_SDF_LOBES[1];
  const l2 = lobes[2] ?? DEFAULT_SDF_LOBES[2];
  activeSdfLobes = [l0, l1, l2];

  const geometry = buildOceanDiscGeometry(72);
  const material = new THREE.ShaderMaterial({
    name: 'Mat_Ocean_Water',
    transparent: false,
    depthWrite: true,
    fog: false,
    uniforms: {
      uTime: uniforms.uTime,
      uSunDir: uniforms.uSunDir,
      uMoonDir: uniforms.uMoonDir,
      uSkyZenith: uniforms.uSkyZenith,
      uSkyMid: uniforms.uSkyMid,
      uHorizonColor: uniforms.uHorizonColor,
      uSunGlowColor: uniforms.uSunGlowColor,
      uNightWarmTint: uniforms.uNightWarmTint,
      uEnvWeights: uniforms.uEnvWeights,
      uWeather: uniforms.uWeather,
      uWaterIrradiance: uniforms.uWaterIrradiance,
      uNormalStrength: uniforms.uNormalStrength,
      uShallowWaterColor: uniforms.uShallowWaterColor,
      uDeepWaterColor: uniforms.uDeepWaterColor,
      uBlueprintMix: uniforms.uBlueprintMix,
      uNightWeight: uniforms.uNightWeight,
      uCloudCover: uniforms.uCloudCover,
      uTideOffset: uniforms.uTideOffset,
      uLightningFlash: uniforms.uLightningFlash,
      uFilmGrade: uniforms.uFilmGrade,
      uRipples: uniforms.uRipples,
      uWaterNormalMap: { value: waterNormalTex },
      uSdfLobe0: { value: new THREE.Vector4(l0.cx, l0.cz, l0.rx, l0.rz) },
      uSdfLobe1: { value: new THREE.Vector4(l1.cx, l1.cz, l1.rx, l1.rz) },
      uSdfLobe2: { value: new THREE.Vector4(l2.cx, l2.cz, l2.rx, l2.rz) },
      uSdfSmoothK: { value: new THREE.Vector3(l0.sminK, l1.sminK, l2.sminK) },
    },
    vertexShader: WATER_VERTEX_SHADER,
    fragmentShader: WATER_FRAGMENT_SHADER,
  });
  material.customProgramCacheKey = () => 'cp-water-v4';

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Ocean_Water';
  mesh.position.y = contract.island.seaLevelY;
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}
