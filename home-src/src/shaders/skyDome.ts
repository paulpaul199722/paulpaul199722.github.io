import * as THREE from 'three';
import type { SharedEnvUniforms } from '../types/world.ts';

const SKY_VERTEX_SHADER = /* glsl */ `
varying vec3 vLocalDir;

void main() {
  vLocalDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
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
uniform vec2 uWindDir;
uniform float uBlueprintMix;
uniform float uCloudCover;
uniform float uNightWeight;

varying vec3 vLocalDir;

const mat2 CLOUD_ROT = mat2(0.8, 0.6, -0.6, 0.8);
const vec3 BP_HORIZON = vec3(0.0070, 0.0356, 0.1070);
const vec3 BP_ZENITH = vec3(0.0037, 0.0168, 0.0513);

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float v = 0.66 * vnoise(p);
  p = CLOUD_ROT * p * 2.07 + vec2(17.3, 9.1);
  v += 0.34 * vnoise(p);
  return v;
}

float fbm3(vec2 p) {
  float v = 0.57 * vnoise(p);
  p = CLOUD_ROT * p * 2.07 + vec2(17.3, 9.1);
  v += 0.29 * vnoise(p);
  p = CLOUD_ROT * p * 2.07 + vec2(31.7, 13.4);
  v += 0.14 * vnoise(p);
  return v;
}

vec3 evalStarLayer(vec3 dir, float scale, float density, float brightness, float t) {
  vec3 p = dir * scale;
  vec3 cell = floor(p);
  vec3 f = fract(p);
  vec3 rnd = hash33(cell);
  float present = step(density, rnd.x);
  vec3 starPos = 0.2 + 0.6 * rnd;
  float dist = length(f - starPos);
  float core = smoothstep(0.26, 0.02, dist) * present;
  float twinkle = 0.72 + 0.28 * sin(t * (1.7 + rnd.y * 2.2) + rnd.z * 62.8318);
  vec3 kelvin = mix(
    vec3(0.72, 0.85, 1.0),
    mix(vec3(0.98, 0.97, 0.94), vec3(1.0, 0.80, 0.58), smoothstep(0.55, 0.95, rnd.y)),
    smoothstep(0.15, 0.70, rnd.y)
  );
  return kelvin * (core * twinkle * brightness);
}

void main() {
  vec3 dir = normalize(vLocalDir);
  float elev = clamp(dir.y, 0.0, 1.0);
  float dirYFW = fwidth(dir.y);
  float t = mod(uTime, 3600.0);
  float snowW = uWeather.x;
  float rainW = uWeather.z;
  float windW = clamp(uWeather.w, 0.0, 2.0);
  float nightW = uNightWeight;
  float bpMix = clamp(uBlueprintMix, 0.0, 1.0);

  vec3 sky = uHorizonColor;
  vec3 sunD = normalize(uSunDir);
  vec3 moonD = normalize(uMoonDir);
  float sunDot = max(dot(dir, sunD), 0.0);
  float moonDot = max(dot(dir, moonD), 0.0);
  float sunVis = smoothstep(-0.14, 0.08, sunD.y);
  float moonVis = smoothstep(-0.04, 0.14, moonD.y) * smoothstep(0.08, 0.55, nightW);

  if (bpMix < 0.998) {
    // 3-stop architectural diurnal atmospheric gradient + horizon scattering veil
    float midBlend = smoothstep(0.02, 0.28, elev);
    float zenithBlend = pow(smoothstep(0.14, 0.92, elev), 0.72);
    sky = mix(uHorizonColor, uSkyMid, midBlend);
    sky = mix(sky, uSkyZenith, zenithBlend);
    sky = mix(sky, uHorizonColor, exp(-max(dir.y, 0.0) * 9.5) * 0.42);

    float aboveH = smoothstep(0.0, 0.055, dir.y);

    // Physical limb-darkened solar core + warm atmospheric Mie aureole (auto-masked below horizon)
    if (sunVis > 0.002 && aboveH > 0.001) {
      float sunCorona = pow(sunDot, 220.0) * 1.10 + pow(sunDot, 36.0) * 0.40 + pow(sunDot, 6.0) * 0.16;
      float sunDiscMask = smoothstep(0.99915, 0.99952, sunDot) * smoothstep(-0.02, 0.05, sunD.y);
      float sunMu = sqrt(clamp((sunDot - 0.99915) / 0.00085, 0.0, 1.0));
      vec3 solarCore = mix(uSunGlowColor * 1.25, vec3(1.60, 1.52, 1.38), pow(sunMu, 0.48)) * (0.72 + 0.28 * sunMu);
      vec3 sunCol = uSunGlowColor * (sunCorona * sunVis * (1.0 - rainW * 0.48))
                  + solarCore * (sunDiscMask * 1.45 * (1.0 - rainW * 0.72));
      sky += sunCol * aboveH;
    }

    // Tangent-projected lunar crescent disc + maria tint + delicate silver-blue Mie corona
    if (moonVis > 0.002 && aboveH > 0.001) {
      float moonHalo = pow(moonDot, 14.0) * 0.14 + pow(moonDot, 96.0) * 0.34;
      vec3 moonCol = vec3(0.60, 0.76, 0.96) * (moonHalo * (1.0 - rainW * 0.55));
      if (moonDot > 0.998) {
        vec3 mUpRef = abs(moonD.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
        vec3 mR = normalize(cross(mUpRef, moonD));
        vec3 mU = cross(moonD, mR);
        vec2 mP = vec2(dot(dir, mR), dot(dir, mU)) / 0.023;
        float r2 = dot(mP, mP);
        float discEdge = smoothstep(1.0, 0.84, r2);
        vec3 mN = vec3(mP, sqrt(max(1.0 - r2, 0.0)));
        float crescent = smoothstep(-0.08, 0.28, dot(mN, normalize(vec3(0.72, 0.28, 0.63))));
        float mare = 0.86 + 0.14 * sin(mP.x * 5.2 + mP.y * 3.7) * cos(mP.y * 4.4 - mP.x * 2.8);
        vec3 lunarTint = mix(vec3(0.74, 0.83, 0.95), vec3(0.92, 0.95, 1.0), mare);
        moonCol += lunarTint * (discEdge * (0.09 + 1.12 * crescent) * mare * (1.0 - rainW * 0.72));
      }
      sky += moonCol * (moonVis * aboveH);
    }

    // Uniform-guarded procedural Milky Way + twinkling Kelvin stars (0 ALU by day)
    if (nightW > 0.004 && dir.y > 0.04) {
      float starMask = smoothstep(0.05, 0.32, dir.y) * nightW * (1.0 - rainW * 0.70);
      float moonClear = 1.0 - smoothstep(0.995, 0.9994, moonDot) * step(0.01, moonVis);

      vec3 galNormal = normalize(vec3(0.35, 0.72, -0.59));
      float bandDist = abs(dot(dir, galNormal));
      float band = exp(-pow(bandDist, 1.55) * 9.5);
      float dustWave = 0.55 + 0.45 * sin(dir.x * 9.0 + cos(dir.z * 7.0 + dir.y * 5.0));
      float riftArg = bandDist * 18.0 + 0.4 * sin(dir.x * 11.0 - dir.z * 8.0);
      float darkRift = 1.0 - 0.52 * exp(-(riftArg * riftArg));
      vec3 milkyWay = mix(vec3(0.08, 0.12, 0.24), vec3(0.16, 0.19, 0.29), dustWave) * band * dustWave * darkRift;

      vec3 stars = evalStarLayer(dir, 145.0, 0.968, 1.15, t) + evalStarLayer(dir + 0.37, 235.0, 0.976, 0.65, t);
      sky += (milkyWay + stars * (1.0 + band * 0.65) * moonClear) * starMask;
    }

    // Midnight shooting stars (~9.2s periodic, ~90.5% 0-ALU early skip)
    if (uNightWeight > 0.55 && dir.y > 0.18 && bpMix < 0.95) {
      float meteorPhase = mod(uTime, 9200.0) / 9.2;
      float locT = fract(meteorPhase);
      if (locT < 0.095) {
        float slot = floor(meteorPhase);
        vec3 rnd = hash33(vec3(slot, slot * 1.73, 4.19));
        vec3 startD = normalize(vec3(rnd.x * 1.6 - 0.8, 0.42 + rnd.y * 0.42, rnd.z * 1.6 - 0.8));
        vec3 velD = normalize(cross(startD, vec3(0.2, 1.0, -0.3)) + vec3(0.0, -0.45, 0.0));
        float u = locT / 0.095;
        vec3 head = normalize(startD + velD * (u * 0.26));
        vec3 toDir = dir - head;
        float proj = clamp(dot(toDir, -velD), 0.0, 0.085);
        float perp = length(toDir + velD * proj);
        float tailT = 1.0 - proj / 0.085;
        float streak = smoothstep(0.0024, 0.0003, perp) * tailT * tailT * sin(u * 3.14159265) * smoothstep(0.18, 0.25, dir.y);
        vec3 meteorTint = mix(vec3(0.62, 0.86, 1.0), vec3(1.55, 1.48, 1.32), tailT);
        sky += meteorTint * (streak * smoothstep(0.55, 0.82, nightW) * (1.0 - rainW * 0.85));
      }
    }

    // Winter-night northern Aurora Borealis curtain (strict uniform + hemisphere guard)
    if (uWeather.x > 0.35 && uNightWeight > 0.45 && dir.z < -0.10 && dir.y > 0.06 && bpMix < 0.95) {
      float aGate = smoothstep(0.35, 0.78, snowW)
                  * smoothstep(0.45, 0.85, nightW)
                  * smoothstep(-0.12, -0.45, dir.z)
                  * smoothstep(0.06, 0.14, dir.y);
      float aX = dir.x / max(-dir.z, 0.25);
      float w1 = 0.24 + 0.075 * sin(aX * 2.3 + t * 0.18) + 0.035 * sin(aX * 5.1 - t * 0.27);
      float w2 = 0.34 + 0.065 * cos(aX * 1.9 - t * 0.14) + 0.025 * sin(aX * 4.3 + t * 0.21);
      float r1 = 0.55 + 0.45 * sin(aX * 19.0 + 2.2 * sin(aX * 6.0 + t * 0.35) - t * 0.42);
      float r2 = 0.55 + 0.45 * cos(aX * 15.0 - 1.8 * cos(aX * 4.8 - t * 0.28) + t * 0.33);
      float d1 = dir.y - w1;
      float d2 = dir.y - w2;
      float s1 = smoothstep(-0.02, 0.025, d1) * exp(-max(d1, 0.0) * 6.2) * r1;
      float s2 = smoothstep(-0.02, 0.025, d2) * exp(-max(d2, 0.0) * 5.5) * r2;
      vec3 colEmerald = vec3(0.034, 0.651, 0.319);
      vec3 colCyan = vec3(0.026, 0.658, 0.521);
      vec3 colViolet = vec3(0.219, 0.262, 0.939);
      vec3 aCol1 = mix(mix(colEmerald, colCyan, smoothstep(0.03, 0.13, d1)), colViolet, smoothstep(0.14, 0.30, d1));
      vec3 aCol2 = mix(mix(colEmerald, colCyan, smoothstep(0.03, 0.13, d2)), colViolet, smoothstep(0.14, 0.30, d2));
      float latFade = exp(-aX * aX * 0.06);
      sky += (aCol1 * s1 + aCol2 * (s2 * 0.65)) * (0.55 * aGate * latFade * (1.0 - rainW * 0.55));
    }

    // Drifting volumetric-look 3-octave FBM cloud deck (elev > 0.04)
    if (dir.y > 0.035) {
      vec2 cUv = dir.xz / (dir.y + 0.18);
      vec2 drift = uWindDir * (t * (0.011 + 0.013 * windW));
      float cover = clamp(uCloudCover + rainW * 0.20, 0.18, 0.88);
      float n0 = fbm3(cUv * 0.42 + drift);
      float nWisp = vnoise(cUv * 1.48 - drift * 1.55);
      float thresh = mix(0.60, 0.26, clamp((cover - 0.18) / 0.70, 0.0, 1.0));
      float dens = smoothstep(thresh, thresh + mix(0.20, 0.30, rainW), n0 * 0.82 + nWisp * 0.18);
      if (dens > 0.002) {
        vec2 lOff = (nightW > 0.5 ? moonD.xz : sunD.xz) * 0.16;
        float edgeLit = clamp((n0 - fbm2((cUv + lOff) * 0.42 + drift)) * 2.8 + 0.55, 0.0, 1.0);
        float lowSun = smoothstep(-0.08, 0.12, sunD.y) * (1.0 - smoothstep(0.22, 0.55, sunD.y));
        float mie = pow(sunDot, 5.0) * 0.60 + pow(sunDot, 18.0) * 0.85;

        vec3 dayTop = mix(vec3(0.94, 0.95, 0.97), uSunGlowColor * 1.05, lowSun * 0.75);
        vec3 dayCloud = mix(uSkyMid * 0.68, dayTop, edgeLit) * mix(1.0, 0.54, rainW);
        vec3 mieTint = mix(uSunGlowColor, vec3(1.0, 0.36, 0.18), lowSun * 0.48);
        dayCloud += mieTint * (lowSun * 0.24 * edgeLit + mie * (0.28 + 0.42 * lowSun) * (0.45 + 0.55 * edgeLit))
                  * sunVis * (1.0 - rainW * 0.60);

        vec3 nightCloud = uSkyZenith * 0.88 + uSkyMid * (0.22 * edgeLit);
        nightCloud += vec3(0.36, 0.50, 0.78) * (0.22 + 0.78 * edgeLit)
                    * (0.28 + pow(moonDot, 8.0) * 0.95) * moonVis * (1.0 - rainW * 0.55);

        vec3 cloudCol = mix(dayCloud, nightCloud, smoothstep(0.10, 0.72, nightW));
        float cloudAlpha = dens * smoothstep(0.04, 0.22, dir.y) * mix(0.76, 0.90, rainW);
        sky = mix(sky, cloudCol, cloudAlpha);
      }
    }
  }

  // Layered 360-degree Hong Kong harbour horizon silhouette (elev in [-0.01, +0.085])
  bool inRidgeBand = dir.y > -0.015 && dir.y < 0.095;
  float az = (inRidgeBand || bpMix > 0.004) ? atan(dir.z, dir.x + 1e-7) : 0.0;
  float bpRidgeLine = 0.0;

  if (inRidgeBand) {
    float farH = clamp(
      (0.022
        + 0.026 * sin(2.0 * az + 0.8)
        + 0.016 * sin(5.0 * az - 1.1)
        + 0.009 * cos(9.0 * az + 2.3)
        + 0.005 * sin(15.0 * az))
      * (0.45 + 0.55 * smoothstep(-0.3, 0.8, -sin(az - 0.4))),
      0.004,
      0.082
    );

    if (bpMix < 0.998) {
      float nearH = clamp(
        0.010
          + 0.015 * sin(3.0 * az - 0.5)
          + 0.009 * cos(7.0 * az + 1.7)
          + 0.005 * sin(13.0 * az - 0.9),
        0.0,
        0.046
      );
      float ridgeAA = max(dirYFW * 1.25, 0.0018);
      float farMask = 1.0 - smoothstep(farH - ridgeAA, farH + ridgeAA, dir.y);
      float nearMask = 1.0 - smoothstep(nearH - ridgeAA, nearH + ridgeAA, dir.y);
      float baseMist = exp(-max(dir.y, 0.0) * 42.0);

      vec3 farTint = mix(mix(uHorizonColor, uSkyMid * 0.62, 0.34), uHorizonColor, baseMist);
      vec3 nearTint = mix(mix(uHorizonColor, uSkyZenith * 0.42 + uSkyMid * 0.25, 0.48), uHorizonColor, baseMist);
      sky = mix(sky, farTint, farMask);
      sky = mix(sky, nearTint, nearMask);

      if (nightW > 0.35 && dir.y > 0.001 && dir.y < 0.020) {
        float cityBand = smoothstep(0.001, 0.006, dir.y) * smoothstep(0.019, 0.006, dir.y);
        float citySparkle = 0.55 + 0.45 * sin(az * 29.0 + 1.3) * cos(az * 53.0 - 0.7);
        float cityGlow = clamp(uEnvWeights.y * 0.075, 0.0, 0.13) * smoothstep(0.35, 0.80, nightW);
        sky += uNightWarmTint * (max(farMask, nearMask) * cityBand * citySparkle * cityGlow);
      }
    }

    if (bpMix > 0.004) {
      float crestFW = max(dirYFW * 1.25, 0.0016);
      bpRidgeLine = (1.0 - smoothstep(0.0, crestFW, abs(dir.y - farH))) * smoothstep(0.004, 0.012, dir.y);
    }
  }

  // Smooth Architectural Blueprint drafting sky with branch-cut-free fwidth celestial arcs
  if (bpMix > 0.004) {
    vec3 bpSky = mix(BP_HORIZON, BP_ZENITH, pow(elev, 0.75));
    float latWave = sin(12.0 * asin(clamp(dir.y, -0.9999, 0.9999)));
    float latLine = (1.0 - smoothstep(0.0, max(fwidth(latWave) * 1.15, 0.018), abs(latWave)))
                  * smoothstep(0.008, 0.03, dir.y) * smoothstep(0.995, 0.96, dir.y);
    float lonWave = sin(6.0 * az);
    float lonLine = (1.0 - smoothstep(0.0, max(fwidth(lonWave) * 1.15, 0.015), abs(lonWave)))
                  * smoothstep(0.96, 0.78, dir.y) * smoothstep(0.006, 0.025, dir.y);
    float bpArc = max(max(latLine, lonLine) * 0.16, bpRidgeLine * 0.28);
    bpSky += vec3(0.42, 0.68, 0.96) * bpArc;
    sky = mix(sky, bpSky, bpMix);
  }

  // Exact zero-seam horizon clamp matching Ocean outer skirt in natural & Blueprint modes
  vec3 horizonBase = mix(uHorizonColor, BP_HORIZON, bpMix);
  sky = mix(horizonBase, sky, smoothstep(-0.006, 0.008, dir.y));

  gl_FragColor = vec4(sky, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function createSkyDome(uniforms: SharedEnvUniforms): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(280, 32, 16);
  const material = new THREE.ShaderMaterial({
    name: 'Mat_SkyDome',
    side: THREE.BackSide,
    depthWrite: false,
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
      uWindDir: uniforms.uWindDir,
      uBlueprintMix: uniforms.uBlueprintMix,
      uCloudCover: uniforms.uCloudCover,
      uNightWeight: uniforms.uNightWeight,
    },
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
  });
  material.customProgramCacheKey = () => 'cp-sky-v3';

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Sky_Dome';
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}
