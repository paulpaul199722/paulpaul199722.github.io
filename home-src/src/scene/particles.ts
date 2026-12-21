import * as THREE from 'three';
import type { LandmarkId, SharedEnvUniforms, WorldContract } from '../types/world';

export interface ParticleSystemController {
  group: THREE.Group;
  update(dt: number, elapsed: number, focusedLandmark: LandmarkId | null): void;
  setTier(isMobileEco: boolean): void;
  dispose(): void;
}

const DRIFTERS_DESKTOP = 210;
const DRIFTERS_MOBILE = 96;
const GLOW_DESKTOP = 160;
const GLOW_MOBILE = 72;
const VAPOR_DESKTOP = 108;
const VAPOR_MOBILE = 54;
// Audited HQ basalt chimney spark-arrestor flue exit (build_hq_hub.py:203-228 -> Three.js Y-up)
const HQ_CHIMNEY_X = -2.03;
const HQ_CHIMNEY_Y = 6.08;
const HQ_CHIMNEY_Z = 0.35;

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

const DRIFTERS_VERT = /* glsl */ `
attribute vec3 aHomePos;
attribute vec4 aSeed;

uniform float uTime;
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
uniform vec2 uWindDir;

varying vec2 vUv;
varying vec4 vSeed;
varying float vRainMode;
varying float vSeasonActive;

void main() {
  vUv = uv;
  vSeed = aSeed;

  float wSpring = uSeasonWeights.x;
  float wAutumn = uSeasonWeights.z;
  float wWinter = uSeasonWeights.w;
  float seasonActive = clamp(wSpring + wAutumn + wWinter, 0.0, 1.0);
  vSeasonActive = seasonActive;

  float rain = uWeather.z;
  float rainMode = step(0.65, aSeed.w) * smoothstep(0.04, 0.14, rain);
  vRainMode = rainMode;

  float phase = aSeed.x;
  float speed = aSeed.y;
  float baseScale = aSeed.z;
  float windStrength = max(uWeather.w, 0.15);

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 worldCenter;
  vec3 localOffset;

  if (rainMode > 0.5) {
    float fallRate = 1.65 + speed * 1.15;
    float cycle = fract(phase - uTime * fallRate);
    float yPos = 0.25 + cycle * 13.5;
    vec2 slant = uWindDir * (0.28 + windStrength * 0.42);
    vec2 xz = aHomePos.xz - slant * (13.75 - yPos);
    xz.x = mod(xz.x + 15.5, 31.0) - 15.5;
    xz.y = mod(xz.y + 13.5, 27.0) - 13.5;
    worldCenter = vec3(xz.x, yPos, xz.y);

    vec3 fallDir = normalize(vec3(slant.x, -1.0, slant.y));
    vec3 toCam = normalize(cameraPosition - worldCenter);
    vec3 sRight = normalize(cross(fallDir, toCam) + vec3(0.0001, 0.0, 0.0));
    vec3 sUp = -fallDir;
    float streakW = 0.016 + baseScale * 0.012;
    float streakH = (0.48 + speed * 0.42) * mix(0.75, 1.25, rain);
    localOffset = sRight * (position.x * streakW) + sUp * (position.y * streakH);
  } else {
    float fallRate = (0.048 + speed * 0.036) * mix(1.0, 0.72, wWinter);
    float cycle = fract(phase - uTime * fallRate);
    float yPos = 0.35 + cycle * 10.6;

    float ang = uTime * (1.2 + speed * 1.4) + phase * 6.283185;
    float flutterX = sin(ang) * 0.55 * wAutumn + cos(ang * 0.85) * 0.42 * wWinter + sin(ang * 0.9) * 0.45 * wSpring;
    float flutterZ = sin(ang * 2.0) * 0.28 * wAutumn + sin(ang * 0.85) * 0.42 * wWinter + cos(ang * 0.75) * 0.38 * wSpring;

    vec2 drift = uWindDir * uTime * (0.24 + windStrength * 0.38) * (0.65 + speed * 0.5);
    vec2 xz = aHomePos.xz + drift + vec2(flutterX, flutterZ);
    xz.x = mod(xz.x + 11.5, 23.0) - 11.5;
    xz.y = mod(xz.y + 9.5, 19.0) - 9.5;
    worldCenter = vec3(xz.x, yPos, xz.y);

    float sz = baseScale * (0.082 * wSpring + 0.135 * wAutumn + 0.095 * wWinter) / max(seasonActive, 0.001);
    float spin = uTime * (1.7 + speed * 2.1) + phase * 12.56637;
    float cs = cos(spin);
    float sn = sin(spin);
    float tumble = mix(1.0, 0.36 + 0.64 * abs(sin(spin * 0.73 + aSeed.w * 6.283185)), clamp(wSpring + wAutumn, 0.0, 1.0));

    vec2 q = vec2(position.x * cs - position.y * sn, (position.x * sn + position.y * cs) * tumble);
    localOffset = (camRight * q.x + camUp * q.y) * sz;
  }

  gl_Position = projectionMatrix * viewMatrix * vec4(worldCenter + localOffset, 1.0);
}
`;

const DRIFTERS_FRAG = /* glsl */ `
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
uniform vec4 uEnvWeights;
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec3 uNightWarmTint;
uniform float uBlueprintMix;

varying vec2 vUv;
varying vec4 vSeed;
varying float vRainMode;
varying float vSeasonActive;

void main() {
  vec2 p = vUv * 2.0 - 1.0;

  if (vRainMode > 0.5) {
    float edgeX = 1.0 - smoothstep(0.15, 1.0, abs(p.x));
    float edgeY = 1.0 - smoothstep(0.08, 1.0, abs(p.y));
    float alpha = edgeX * edgeY * (0.24 + 0.34 * uWeather.z);
    if (alpha < 0.015) discard;
    vec3 rainCol = mix(uHorizonColor, vec3(0.76, 0.86, 0.96), 0.52);
    gl_FragColor = vec4(rainCol, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  if (vSeasonActive < 0.008) discard;

  float invAct = 1.0 / max(vSeasonActive, 0.001);
  float wSp = uSeasonWeights.x * invAct;
  float wAu = uSeasonWeights.z * invAct;
  float wWi = uSeasonWeights.w * invAct;

  // Sakura heart-oval SDF
  vec2 sp = vec2(p.x * 1.15, p.y - 0.18 * sqrt(abs(p.x) + 0.001));
  float dSakura = length(sp * vec2(1.0, 0.86));
  float mSakura = 1.0 - smoothstep(0.56, 0.86, dSakura);
  vec3 cSakura = mix(vec3(0.94, 0.56, 0.70), vec3(0.99, 0.78, 0.86), 1.0 - smoothstep(0.1, 0.75, dSakura));

  // Autumn maple leaf silhouette SDF
  float aTheta = atan(p.y, p.x + 0.00001);
  float rMaple = length(p);
  float lobes = 0.62 + 0.24 * cos(aTheta * 5.0 - 1.57079) * smoothstep(-0.85, 0.15, p.y);
  float mMaple = 1.0 - smoothstep(lobes - 0.14, lobes + 0.08, rMaple);
  float huePick = fract(vSeed.w * 2.917);
  vec3 cMaple = huePick < 0.45
    ? mix(vec3(0.68, 0.11, 0.08), vec3(0.86, 0.26, 0.10), huePick / 0.45)
    : mix(vec3(0.86, 0.38, 0.10), vec3(0.92, 0.64, 0.14), (huePick - 0.45) / 0.55);

  // Winter radial crystal snowflake SDF
  float sTheta = aTheta;
  float rSnow = rMaple;
  float crystal = 0.54 + 0.30 * abs(cos(sTheta * 3.0));
  float mSnow = (1.0 - smoothstep(0.14, crystal, rSnow)) * 0.82 + (1.0 - smoothstep(0.0, 0.45, rSnow)) * 0.35;
  vec3 cSnow = vec3(0.90, 0.94, 1.0);

  float shapeMask = mSakura * wSp + mMaple * wAu + mSnow * wWi;
  float rainAtten = 1.0 - uWeather.z * 0.45;
  float diurnalDim = mix(0.42, 0.86, clamp(uEnvWeights.x * 1.2 + 0.1, 0.0, 1.0));
  float alpha = shapeMask * smoothstep(0.02, 0.22, vSeasonActive) * rainAtten * mix(diurnalDim, 0.78, wWi) * (1.0 - uBlueprintMix * 0.65);
  if (alpha < 0.02) discard;

  vec3 baseCol = cSakura * wSp + cMaple * wAu + cSnow * wWi;
  vec3 ambientLit = mix(uSkyMid * 0.48 + uNightWarmTint * 0.18, vec3(0.96), clamp(uEnvWeights.x * 1.1 + 0.12, 0.0, 1.0));
  vec3 driftCol = mix(baseCol * ambientLit, vec3(0.55, 0.84, 1.0), uBlueprintMix);
  gl_FragColor = vec4(driftCol, alpha);

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const GLOW_VERT = /* glsl */ `
attribute vec3 aHomePos;
attribute vec4 aSeed;

uniform float uTime;
uniform vec2 uWindDir;
uniform vec4 uWeather;
uniform vec2 uGlowWeights;

varying vec2 vUv;
varying float vPulse;
varying float vIsEmber;

void main() {
  vUv = uv;
  float phase = aSeed.x;
  float speed = aSeed.y;
  float scale = aSeed.z;
  float isEmber = step(0.72, aSeed.w);
  vIsEmber = isEmber;

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 worldCenter;
  float sz;
  float pulse;

  if (isEmber > 0.5) {
    float life = fract(phase + uTime * (0.11 + speed * 0.09));
    float swirl = life * 5.4 + phase * 6.283185;
    float radius = 0.14 + life * 0.55;
    vec2 windShift = uWindDir * life * (0.35 + uWeather.w * 0.75);
    worldCenter = aHomePos + vec3(
      cos(swirl) * radius + windShift.x,
      life * 3.5,
      sin(swirl) * radius + windShift.y
    );
    float lifeEnv = smoothstep(0.0, 0.16, life) * (1.0 - smoothstep(0.35, 1.0, life));
    float flicker = 0.65 + 0.35 * sin(uTime * 6.8 + phase * 31.4);
    pulse = lifeEnv * flicker * uGlowWeights.y;
    sz = scale * mix(0.095, 0.045, life) * (0.7 + 0.4 * flicker);
  } else {
    float isSanctuary = 1.0 - step(0.50, aSeed.w);
    float wanderXZ = mix(0.92, 0.48, isSanctuary);
    float wanderY = mix(0.38, 0.24, isSanctuary);
    float wander2 = mix(0.42, 0.22, isSanctuary);
    float t = uTime * (0.55 + speed * 0.55);
    float p6 = phase * 6.283185;
    worldCenter = aHomePos + vec3(
      sin(t + p6) * wanderXZ + cos(t * 0.47 + p6 * 1.7) * wander2,
      sin(t * 1.33 + p6 * 2.1) * wanderY,
      cos(t * 0.89 + p6 * 1.3) * wanderXZ
    );
    float b0 = 0.5 + 0.5 * sin(uTime * (1.7 + speed * 1.4) + phase * 23.0);
    float b2 = b0 * b0;
    float blink = b2 * b2;
    pulse = (0.18 + 0.82 * blink) * uGlowWeights.x;
    sz = scale * (0.11 + 0.075 * blink);
  }

  vPulse = pulse;
  vec3 offset = (camRight * position.x + camUp * position.y) * (sz * step(0.004, pulse));
  gl_Position = projectionMatrix * viewMatrix * vec4(worldCenter + offset, 1.0);
}
`;

const GLOW_FRAG = /* glsl */ `
varying vec2 vUv;
varying float vPulse;
varying float vIsEmber;

void main() {
  if (vPulse < 0.004) discard;
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  float core = exp(-r * r * 7.5);
  float halo = pow(max(1.0 - r, 0.0001), 2.4) * 0.55;
  float intensity = (core * 1.35 + halo) * vPulse;

  vec3 fireflyCol = mix(vec3(0.95, 0.88, 0.24), vec3(1.90, 1.72, 0.82), core);
  vec3 emberCol = mix(vec3(1.35, 0.42, 0.10), vec3(1.95, 1.08, 0.36), core);
  vec3 col = mix(fireflyCol, emberCol, vIsEmber) * intensity;

  gl_FragColor = vec4(col, clamp(intensity, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const VAPOR_VERT = /* glsl */ `
attribute vec3 aHomePos;
attribute vec4 aSeed;

uniform float uTime;
uniform vec2 uWindDir;
uniform vec4 uWeather;
uniform vec3 uVaporWeights;
uniform float uBlueprintMix;
uniform float uTideOffset;

varying vec2 vUv;
varying float vAlpha;
varying float vPhase;
varying float vKind;
varying float vLife;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  float phase = aSeed.x;
  float speed = aSeed.y;
  float scale = aSeed.z;
  float kind = aSeed.w < 0.34 ? 0.0 : (aSeed.w < 0.66 ? 1.0 : (aSeed.w < 0.86 ? 2.0 : 3.0));
  vKind = kind;
  vPhase = phase;
  vLife = 0.5;

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 worldCenter;
  vec2 sizeXY;

  if (kind < 0.5) {
    float steamGain = uVaporWeights.x;
    float life = fract(phase + uTime * (0.10 + speed * 0.075));
    vLife = life;
    float riseBoost = mix(1.0, 1.32, clamp((steamGain - 0.6) / 1.2, 0.0, 1.0));
    float swirlAng = life * 5.2 + phase * 6.283185;
    float swirlR = 0.16 + life * 0.62;
    vec2 windShift = uWindDir * life * (0.38 + uWeather.w * 0.85);
    worldCenter = aHomePos + vec3(
      cos(swirlAng) * swirlR + windShift.x,
      life * 3.15 * riseBoost,
      sin(swirlAng) * swirlR + windShift.y
    );

    float sz = scale * mix(0.42, 1.82, life) * mix(0.92, 1.18, clamp(steamGain * 0.5, 0.0, 1.0));
    sizeXY = vec2(sz, sz * 1.12);

    float bell = smoothstep(0.0, 0.18, life) * (1.0 - smoothstep(0.22, 1.0, life));
    vAlpha = clamp(bell * 0.28 * steamGain, 0.0, 0.56);
  } else if (kind < 1.5) {
    float smokeGain = uVaporWeights.z;
    float life = fract(phase + uTime * (0.068 + speed * 0.044));
    vLife = life;
    float curlOsc = sin(uTime * 0.45 + phase * 9.0) * 0.55;
    float swirlAng = life * 4.4 + phase * 6.283185 + curlOsc;
    float safeLife = max(life, 0.0001);
    float swirlR = 0.06 + pow(safeLife, 1.12) * 0.48;
    vec2 windShift = uWindDir * pow(safeLife, 1.35) * (0.95 + uWeather.w * 1.45);
    worldCenter = aHomePos + vec3(
      cos(swirlAng) * swirlR + windShift.x,
      life * 3.5,
      sin(swirlAng) * swirlR + windShift.y
    );

    float smokeVisible = step(0.004, smokeGain);
    float sz = scale * mix(0.24, 1.15, pow(safeLife, 0.82)) * mix(0.90, 1.16, clamp(smokeGain * 0.7, 0.0, 1.0));
    sizeXY = vec2(sz, sz * 1.08) * smokeVisible;

    float bell = smoothstep(0.0, 0.14, life) * (1.0 - smoothstep(0.32, 1.0, life));
    vAlpha = clamp(bell * 0.34 * smokeGain, 0.0, 0.54);
  } else if (kind < 2.5) {
    float mistGain = uVaporWeights.y;
    float angle = atan(aHomePos.z, aHomePos.x) + uTime * (0.018 + speed * 0.016) * (aSeed.w > 0.76 ? 1.0 : -1.0);
    float radius = length(aHomePos.xz) + sin(uTime * 0.22 + phase * 6.283185) * 0.65;
    float bobY = sin(uTime * 0.35 + phase * 9.0) * 0.18;
    worldCenter = vec3(cos(angle) * radius, aHomePos.y + bobY, sin(angle) * radius);

    float breath = 0.88 + 0.18 * sin(uTime * 0.32 + phase * 6.283185);
    float mistVisible = step(0.004, mistGain);
    sizeXY = vec2(scale * 3.8 * breath, scale * 1.45 * breath) * mistVisible;
    vAlpha = clamp(0.24 * mistGain * (0.72 + 0.28 * sin(uTime * 0.4 + phase * 11.0)), 0.0, 0.42);
  } else {
    float life = fract(phase + uTime * (0.34 + speed * 0.22));
    vLife = life;
    float spread = pow(max(life, 0.0001), 0.72);
    float ang = (phase - 0.5) * 3.14159265 + sin(uTime * 1.4 + phase * 12.0) * 0.35;
    vec2 sprayXZ = vec2(-0.35 - 0.95 * spread, sin(ang) * (0.28 + 0.62 * spread)) + uWindDir * (life * 0.35);
    float arcY = max(0.0, sin(life * 2.35) * (0.72 + speed * 0.35) + life * 0.22);
    worldCenter = aHomePos + vec3(sprayXZ.x, arcY + uTideOffset * (1.0 - uBlueprintMix), sprayXZ.y);

    float sz = scale * mix(0.28, 1.05, spread) * mix(1.0, 0.68, uBlueprintMix);
    sizeXY = vec2(sz * 1.15, sz * 0.92);
    vAlpha = clamp(
      smoothstep(0.0, 0.14, life) * (1.0 - smoothstep(0.32, 1.0, life)) *
      (0.38 + 0.12 * clamp(uVaporWeights.x, 0.0, 1.5)),
      0.0,
      0.52
    );
  }

  vec3 offset = camRight * (position.x * sizeXY.x) + camUp * (position.y * sizeXY.y);
  vec4 wp = modelMatrix * vec4(worldCenter + offset, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const VAPOR_FRAG = /* glsl */ `
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uBlueprintMix;

varying vec2 vUv;
varying float vAlpha;
varying float vPhase;
varying float vKind;
varying float vLife;
varying vec3 vWorldPos;

void main() {
  if (vAlpha < 0.004) discard;
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  float ang = atan(p.y, p.x + 0.00001);
  float wisp = 0.84 + 0.12 * sin(ang * 3.0 + vPhase * 18.0) + 0.08 * cos(ang * 5.0 - vPhase * 13.0);
  float soft = 1.0 - smoothstep(0.05, wisp, r);
  float puff = soft * soft * (1.0 - 0.18 * r);
  float alpha = puff * vAlpha;
  if (alpha < 0.006) discard;

  float dayMix = clamp(uEnvWeights.x * 1.1 + 0.1, 0.0, 1.0);
  vec3 col;
  if (vKind < 0.5) {
    vec3 dayVapor = mix(uHorizonColor, vec3(0.95, 0.97, 1.0), 0.52);
    vec3 nightSteam = mix(uSkyMid * 0.55 + vec3(0.16, 0.20, 0.26), uNightWarmTint * 0.65, 0.48);
    col = mix(nightSteam, dayVapor, dayMix);
    if (uBlueprintMix > 0.001) {
      col = mix(col, vec3(0.42, 0.74, 0.98), uBlueprintMix * 0.85);
      alpha *= (1.0 - uBlueprintMix * 0.55);
    }
  } else if (vKind < 1.5) {
    vec3 daySmoke = mix(vec3(0.56, 0.55, 0.53), uHorizonColor * 0.90, 0.30);
    vec3 twilightSmoke = mix(uSkyMid * 0.48 + vec3(0.16, 0.17, 0.20), uNightWarmTint * 0.62, 0.42);
    vec3 smokeCol = mix(twilightSmoke, daySmoke, dayMix);
    float flueEmber = (1.0 - smoothstep(0.0, 0.30, vLife)) * clamp(uEnvWeights.y * 0.45 + 0.12, 0.0, 0.85);
    col = smokeCol + uNightWarmTint * (flueEmber * 0.36);
    if (uBlueprintMix > 0.001) {
      col = mix(col, vec3(0.45, 0.76, 0.98), uBlueprintMix);
      alpha *= (1.0 - uBlueprintMix * 0.85);
    }
  } else if (vKind < 2.5) {
    col = mix(uHorizonColor * 0.92, uSkyMid * 0.85 + vec3(0.12), 0.35);
    alpha *= smoothstep(2.8, 6.2, length(cameraPosition - vWorldPos));
    if (uBlueprintMix > 0.001) {
      col = mix(col, vec3(0.38, 0.70, 0.96), uBlueprintMix * 0.85);
      alpha *= (1.0 - uBlueprintMix * 0.65);
    }
  } else {
    float splashSoft = pow(max(1.0 - smoothstep(0.0, wisp * 0.96, r), 1e-5), 2.6) * (1.0 - 0.25 * r);
    alpha = splashSoft * vAlpha * 0.82;
    vec3 nightSplash = mix(uSkyMid * 0.62 + vec3(0.22, 0.30, 0.36), uNightWarmTint * 0.55, 0.22);
    vec3 baseSplash = mix(nightSplash, vec3(0.94, 0.97, 0.99), dayMix);
    col = mix(baseSplash, uHorizonColor * 1.08, 0.35);
    if (uBlueprintMix > 0.001) {
      col = mix(col, vec3(0.42, 0.84, 1.0), uBlueprintMix);
      alpha *= mix(1.0, 0.60, uBlueprintMix);
    }
  }
  if (alpha < 0.006) discard;

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function createPoolMesh(
  name: string,
  maxCount: number,
  activeCount: number,
  homePositions: Float32Array,
  seeds: Float32Array,
  material: THREE.ShaderMaterial,
): THREE.InstancedMesh {
  const geom = new THREE.PlaneGeometry(1, 1);
  geom.setAttribute('aHomePos', new THREE.InstancedBufferAttribute(homePositions, 3));
  geom.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));

  const mesh = new THREE.InstancedMesh(geom, material, maxCount);
  mesh.name = name;
  mesh.count = activeCount;
  mesh.frustumCulled = false;
  mesh.renderOrder = name === 'CP_Night_Glow' ? 12 : 10;

  const identity = new THREE.Matrix4();
  for (let i = 0; i < maxCount; i += 1) {
    mesh.setMatrixAt(i, identity);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

export function createParticleSystem(
  contract: WorldContract,
  uniforms: SharedEnvUniforms,
  isMobileEco: boolean,
): ParticleSystemController {
  const rng = createRng(20261220);
  const group = new THREE.Group();
  group.name = 'CP_Particle_Pools';

  const halfX = 11.5;
  const halfZ = 9.5;

  const jpSpec = contract.landmarks.find((lm) => lm.id === 'jp');
  const hqSpec = contract.landmarks.find((lm) => lm.id === 'hq');
  const pillsSpec = contract.landmarks.find((lm) => lm.id === 'pillsreminder');

  const onsenX = jpSpec ? jpSpec.threePos[0] : -7.6;
  const onsenY = jpSpec ? jpSpec.threePos[1] + 0.35 : 2.0;
  const onsenZ = jpSpec ? jpSpec.threePos[2] : -2.2;

  // 1. CP_Seasonal_Drifters (Desktop 420 / Mobile 180)
  const driftPos = new Float32Array(DRIFTERS_DESKTOP * 3);
  const driftSeed = new Float32Array(DRIFTERS_DESKTOP * 4);
  for (let i = 0; i < DRIFTERS_DESKTOP; i += 1) {
    driftPos[i * 3] = (rng() * 2 - 1) * halfX;
    driftPos[i * 3 + 1] = 0.5 + rng() * 10.5;
    driftPos[i * 3 + 2] = (rng() * 2 - 1) * halfZ;
    // Low-discrepancy golden-ratio tag keeps rain ratio (~35%) identical on Mobile & Desktop
    const tag = (i * 0.61803398875) % 1;
    driftSeed[i * 4] = rng();
    driftSeed[i * 4 + 1] = 0.45 + rng() * 0.95;
    driftSeed[i * 4 + 2] = 0.72 + rng() * 0.68;
    driftSeed[i * 4 + 3] = tag;
  }

  const driftersMat = new THREE.ShaderMaterial({
    vertexShader: DRIFTERS_VERT,
    fragmentShader: DRIFTERS_FRAG,
    uniforms: {
      uTime: uniforms.uTime,
      uSeasonWeights: uniforms.uSeasonWeights,
      uWeather: uniforms.uWeather,
      uWindDir: uniforms.uWindDir,
      uEnvWeights: uniforms.uEnvWeights,
      uHorizonColor: uniforms.uHorizonColor,
      uSkyMid: uniforms.uSkyMid,
      uNightWarmTint: uniforms.uNightWarmTint,
      uBlueprintMix: uniforms.uBlueprintMix,
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
  });

  const driftersMesh = createPoolMesh(
    'CP_Seasonal_Drifters',
    DRIFTERS_DESKTOP,
    isMobileEco ? DRIFTERS_MOBILE : DRIFTERS_DESKTOP,
    driftPos,
    driftSeed,
    driftersMat,
  );

  // 2. CP_Night_Glow (Desktop 160 / Mobile 72)
  const glowPos = new Float32Array(GLOW_DESKTOP * 3);
  const glowSeed = new Float32Array(GLOW_DESKTOP * 4);
  const emberAnchors: Array<[number, number, number]> = [
    hqSpec ? [hqSpec.threePos[0], hqSpec.threePos[1] + 0.55, hqSpec.threePos[2]] : [0.4, 3.1, 0.2],
    pillsSpec ? [pillsSpec.threePos[0], pillsSpec.threePos[1] + 0.85, pillsSpec.threePos[2]] : [-6.4, 1.6, 4.8],
    [onsenX - 0.8, onsenY + 0.15, onsenZ + 0.6],
  ];
  let ffIdx = 0;
  for (let i = 0; i < GLOW_DESKTOP; i += 1) {
    let tag = (i * 0.61803398875 + 0.17) % 1;
    if (tag >= 0.72) {
      const anchor = emberAnchors[i % emberAnchors.length];
      glowPos[i * 3] = anchor[0] + (rng() * 2 - 1) * 1.45;
      glowPos[i * 3 + 1] = anchor[1] + rng() * 0.45;
      glowPos[i * 3 + 2] = anchor[2] + (rng() * 2 - 1) * 1.35;
    } else {
      const bucket = ffIdx % 10;
      ffIdx += 1;
      if (bucket < 4) {
        // 40% Apothecary herb pond sanctuary [-6.4, 1.0..2.1, 4.05..6.55]
        glowPos[i * 3] = -6.4 + (rng() * 2 - 1) * 1.95;
        glowPos[i * 3 + 1] = 1.0 + rng() * 1.1;
        glowPos[i * 3 + 2] = 5.3 + (rng() * 2 - 1) * 1.25;
        tag = (tag / 0.72) * 0.48;
      } else if (bucket < 7) {
        // 30% JP Onsen bamboo garden sanctuary [-8.4 ± 2.15, 1.9..3.25, -1.1 ± 1.65]
        glowPos[i * 3] = -8.4 + (rng() * 2 - 1) * 2.15;
        glowPos[i * 3 + 1] = 1.9 + rng() * 1.35;
        glowPos[i * 3 + 2] = -1.1 + (rng() * 2 - 1) * 1.65;
        tag = (tag / 0.72) * 0.48;
      } else {
        // 30% Island rim ambient fireflies (r = 3.5..11.5m)
        const ang = rng() * Math.PI * 2;
        const rad = 3.5 + Math.sqrt(rng()) * 8.0;
        glowPos[i * 3] = Math.cos(ang) * rad;
        glowPos[i * 3 + 1] = 1.1 + rng() * 2.6;
        glowPos[i * 3 + 2] = Math.sin(ang) * rad * 0.88;
        tag = 0.5 + (tag / 0.72) * 0.21;
      }
    }
    glowSeed[i * 4] = rng();
    glowSeed[i * 4 + 1] = 0.5 + rng() * 0.85;
    glowSeed[i * 4 + 2] = 0.75 + rng() * 0.65;
    glowSeed[i * 4 + 3] = tag;
  }

  const uGlowWeights = { value: new THREE.Vector2(0, 0) };
  const glowMat = new THREE.ShaderMaterial({
    vertexShader: GLOW_VERT,
    fragmentShader: GLOW_FRAG,
    uniforms: {
      uTime: uniforms.uTime,
      uWindDir: uniforms.uWindDir,
      uWeather: uniforms.uWeather,
      uGlowWeights,
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const glowMesh = createPoolMesh(
    'CP_Night_Glow',
    GLOW_DESKTOP,
    isMobileEco ? GLOW_MOBILE : GLOW_DESKTOP,
    glowPos,
    glowSeed,
    glowMat,
  );

  // 3. CP_Vapor_Mist (Desktop 108 / Mobile 54 — 3-way interleaved: Onsen / HQ Chimney / Mist, +0 draw calls)
  const vaporPos = new Float32Array(VAPOR_DESKTOP * 3);
  const vaporSeed = new Float32Array(VAPOR_DESKTOP * 4);
  for (let i = 0; i < VAPOR_DESKTOP; i += 1) {
    const slotKind = i % 3; // 0 = Onsen steam, 1 = HQ chimney hearth smoke, 2 = Coastal mist
    const slotIdx = (i / 3) | 0;
    let tag: number;
    if (slotKind === 0) {
      // Anchor directly over /jp/ Onsen pool [-7.6, 2.0, -2.2] & adjacent rotenburo basin
      tag = rng() * 0.32;
      const useBasin = slotIdx % 3 !== 0;
      const cx = useBasin ? onsenX - 1.05 : onsenX;
      const cz = useBasin ? onsenZ + 0.92 : onsenZ;
      vaporPos[i * 3] = cx + (rng() * 2 - 1) * 0.85;
      vaporPos[i * 3 + 1] = onsenY + rng() * 0.2;
      vaporPos[i * 3 + 2] = cz + (rng() * 2 - 1) * 0.68;
      vaporSeed[i * 4 + 2] = 0.85 + rng() * 0.65;
    } else if (slotKind === 1) {
      // Dedicated HQ basalt chimney hearth smoke rising from spark-arrestor louver flue exit
      tag = 0.36 + rng() * 0.28;
      vaporPos[i * 3] = HQ_CHIMNEY_X + (rng() * 2 - 1) * 0.13;
      vaporPos[i * 3 + 1] = HQ_CHIMNEY_Y + (rng() * 2 - 1) * 0.03;
      vaporPos[i * 3 + 2] = HQ_CHIMNEY_Z + (rng() * 2 - 1) * 0.13;
      vaporSeed[i * 4 + 2] = 0.82 + rng() * 0.56;
    } else if (slotIdx % 2 === 0) {
      // Dedicated Waterfall Sea-Splash Mist plume (18 Desktop / 9 Mobile) at T(-14.32, 0.08, -0.35)
      const splashIdx = slotIdx >> 1;
      tag = 0.88 + rng() * 0.11;
      vaporPos[i * 3] = -14.32 + (rng() * 2 - 1) * 0.28;
      vaporPos[i * 3 + 1] = 0.08 + rng() * 0.1;
      vaporPos[i * 3 + 2] = -0.35 + (rng() * 2 - 1) * 0.36;
      vaporSeed[i * 4 + 2] = 0.78 + rng() * 0.42;
      vaporSeed[i * 4] = (splashIdx * 0.61803398875) % 1;
      vaporSeed[i * 4 + 1] = 0.45 + rng() * 0.85;
      vaporSeed[i * 4 + 3] = tag;
      continue;
    } else {
      tag = 0.68 + rng() * 0.16;
      const ang = ((slotIdx * 0.61803398875) % 1) * Math.PI * 2 + rng() * 0.25;
      const rX = 12.6 + rng() * 4.2;
      const rZ = 10.8 + rng() * 3.8;
      vaporPos[i * 3] = Math.cos(ang) * rX;
      vaporPos[i * 3 + 1] = 0.35 + rng() * 1.05;
      vaporPos[i * 3 + 2] = Math.sin(ang) * rZ;
      vaporSeed[i * 4 + 2] = 0.9 + rng() * 0.6;
    }
    // Golden-ratio phase stagger keeps chimney smoke continuous across [0,1) on both Mobile (18) & Desktop (36)
    vaporSeed[i * 4] = slotKind === 1 ? (slotIdx * 0.61803398875 + 0.13) % 1 : rng();
    vaporSeed[i * 4 + 1] = 0.45 + rng() * 0.85;
    vaporSeed[i * 4 + 3] = tag;
  }

  const uVaporWeights = { value: new THREE.Vector3(0.65, 0.15, 0.62) };
  const vaporMat = new THREE.ShaderMaterial({
    vertexShader: VAPOR_VERT,
    fragmentShader: VAPOR_FRAG,
    uniforms: {
      uTime: uniforms.uTime,
      uWindDir: uniforms.uWindDir,
      uWeather: uniforms.uWeather,
      uHorizonColor: uniforms.uHorizonColor,
      uSkyMid: uniforms.uSkyMid,
      uNightWarmTint: uniforms.uNightWarmTint,
      uEnvWeights: uniforms.uEnvWeights,
      uBlueprintMix: uniforms.uBlueprintMix,
      uTideOffset: uniforms.uTideOffset,
      uVaporWeights,
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
  });
  vaporMat.customProgramCacheKey = () => 'cp-vapor-v4';

  const vaporMesh = createPoolMesh(
    'CP_Vapor_Mist',
    VAPOR_DESKTOP,
    isMobileEco ? VAPOR_MOBILE : VAPOR_DESKTOP,
    vaporPos,
    vaporSeed,
    vaporMat,
  );

  group.add(driftersMesh, glowMesh, vaporMesh);

  let steamSmooth = 0.65;
  let smokeSmooth = 0.62;

  function update(dt: number, _elapsed: number, focusedLandmark: LandmarkId | null): void {
    const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0.016;
    const sw = uniforms.uSeasonWeights.value;
    const ew = uniforms.uEnvWeights.value;
    const weather = uniforms.uWeather.value;
    const timePhase = uniforms.uTimePhase.value;

    const rain = weather.z;
    const seasonalActive = sw.x + sw.z + sw.w;
    const driftersActive = Math.max(seasonalActive, rain > 0.04 ? rain : 0);
    driftersMesh.visible = driftersActive > 0.004;

    const nightStars = ew.z;
    const nightWarm = ew.y;
    const duskNight = smoothstep(0.05, 0.28, nightStars + nightWarm * 0.35);
    const seasonGain = 0.28 * sw.x + 1.18 * sw.y + 0.42 * sw.z;
    const fireflyWeight =
      duskNight *
      (1 - smoothstep(0.12, 0.5, rain)) *
      seasonGain *
      (1 - uniforms.uBlueprintMix.value * 0.75);
    const emberWeight =
      smoothstep(0.04, 0.24, nightWarm + nightStars) *
      (1 - smoothstep(0.22, 0.85, rain)) *
      (0.58 + 0.42 * sw.w);
    uGlowWeights.value.set(fireflyWeight, emberWeight);
    glowMesh.visible = Math.max(fireflyWeight, emberWeight) > 0.004;

    const winterNightFactor = clamp01(sw.w + nightStars * 0.8);
    const focusBoost = focusedLandmark === 'jp' ? 1.8 : 1.0;
    const envBoost = 1.0 + 0.8 * winterNightFactor;
    const targetSteam = Math.min(0.62 * Math.max(focusBoost, envBoost) * (focusedLandmark === 'jp' ? 1.15 : 1.0), 1.95);
    const damp = 1 - Math.exp(-3.5 * safeDt);
    steamSmooth += (targetSteam - steamSmooth) * damp;

    // HQ basalt chimney hearth smoke: denser & warmer at dusk/night/winter, softer in heavy rain
    const seasonSmoke = 0.62 * sw.x + 0.38 * sw.y + 0.64 * sw.z + 0.96 * sw.w;
    const duskNightBoost = 1.0 + 0.30 * clamp01(nightWarm * 0.58 + nightStars * 0.52);
    const hqFocusBoost = focusedLandmark === 'hq' ? 1.2 : 1.0;
    const rainDamp = 1.0 - 0.55 * smoothstep(0.35, 0.95, rain);
    const targetSmoke = Math.min(seasonSmoke * duskNightBoost * hqFocusBoost * rainDamp, 1.45);
    smokeSmooth += (targetSmoke - smokeSmooth) * damp;

    const dawnDist = Math.abs(timePhase - 0.24);
    const dawnMist = Math.exp(-((dawnDist / 0.11) * (dawnDist / 0.11))) * 0.85;
    const rainMist = smoothstep(0.04, 0.65, rain) * 0.9;
    const nightCoveMist = nightStars * 0.22;
    const mistWeight = clamp01(Math.max(dawnMist, rainMist, nightCoveMist));
    uVaporWeights.value.set(steamSmooth, mistWeight, smokeSmooth);
    vaporMesh.visible = Math.max(steamSmooth, mistWeight, smokeSmooth) > 0.004;
  }

  function setTier(nextMobileEco: boolean): void {
    driftersMesh.count = nextMobileEco ? DRIFTERS_MOBILE : DRIFTERS_DESKTOP;
    glowMesh.count = nextMobileEco ? GLOW_MOBILE : GLOW_DESKTOP;
    vaporMesh.count = nextMobileEco ? VAPOR_MOBILE : VAPOR_DESKTOP;
  }

  function dispose(): void {
    driftersMesh.geometry.dispose();
    driftersMat.dispose();
    glowMesh.geometry.dispose();
    glowMat.dispose();
    vaporMesh.geometry.dispose();
    vaporMat.dispose();
    group.clear();
  }

  return { group, update, setTier, dispose };
}
