import * as THREE from 'three';
import type { FilmGrade, SharedEnvUniforms, WorldContract } from '../types/world.ts';

export const FILM_GRADE_ORDER: readonly FilmGrade[] = ['classic', 'noir', 'fuji', 'kodak'] as const;

export const FILM_GRADE_INDEX: Record<FilmGrade, number> = {
  classic: 0,
  noir: 1,
  fuji: 2,
  kodak: 3,
};

/**
 * Shared pre-AgX Linear-sRGB editorial film grading snippet (`+0` extra shader programs).
 * Note: Every GLSL ES 3.00 smoothstep uses strictly ascending `edge0 < edge1`.
 */
export const FILM_GRADE_GLSL = /* glsl */ `
uniform float uFilmGrade;
vec3 applyFilmGrade(vec3 c, float grade, float bpMix) {
  if (grade < 0.5 || bpMix > 0.5) return c;
  float gW = 1.0 - smoothstep(0.15, 0.50, bpMix);
  float lum = max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.0);
  float t = lum / (lum + 0.35);
  float shW = (1.0 - t) * (1.0 - t);
  float midW = 2.0 * t * (1.0 - t);
  float hiW = t * t;
  vec3 shT; vec3 midT; vec3 hiT; vec3 shLift; float sat; float con;
  if (grade < 1.5) {
    shT = vec3(0.58, 0.98, 1.28); midT = vec3(0.88, 0.97, 1.08); hiT = vec3(1.22, 1.05, 0.80);
    shLift = vec3(0.000, 0.006, 0.014); sat = 0.74; con = 1.24;
  } else if (grade < 2.5) {
    shT = vec3(0.76, 1.07, 1.05); midT = vec3(0.95, 1.03, 0.99); hiT = vec3(1.06, 1.04, 0.97);
    shLift = vec3(0.003, 0.007, 0.006); sat = 0.82; con = 0.98;
  } else {
    shT = vec3(0.96, 0.91, 0.90); midT = vec3(1.10, 1.01, 0.88); hiT = vec3(1.09, 1.02, 0.90);
    shLift = vec3(0.006, 0.003, 0.001); sat = 1.08; con = 1.04;
  }
  vec3 g = mix(vec3(lum), c, sat) * (shT * shW + midT * midW + hiT * hiW) + shLift * shW;
  float cExp = mix(1.0, pow(max(lum, 1e-4) / 0.18, con - 1.0), 1.0 - smoothstep(0.85, 1.80, lum));
  return mix(c, max(g * clamp(cExp, 0.72, 1.32), vec3(0.0)), gW);
}
`;

/**
 * Shared storm sheet lightning surface lift with luminance soft-knee (preserves wet obsidian basalt & prevents #FFFFFF highlight blowout).
 * Strictly ascending `edge0 < edge1` smoothstep for WebGL2 / Metal ANGLE safety.
 */
export const SURFACE_LIGHTNING_GLSL = /* glsl */ `
uniform float uLightningFlash;
vec3 applySurfaceLightning(vec3 col, vec3 worldN, float ao, float wetMask, float bpMix) {
  if (uLightningFlash <= 0.002 || bpMix >= 0.20) return col;
  vec3 nW = normalize(worldN);
  float up = 0.24 + 0.76 * clamp(nW.y * 0.5 + 0.5, 0.0, 1.0);
  float rim = pow(max(1.0 - clamp(abs(nW.y), 0.0, 1.0), 1e-5), 1.6) * 0.07;
  float gate = 1.0 - smoothstep(0.0, 0.20, bpMix);
  float wM = clamp(wetMask, 0.0, 1.0);
  float knee = 1.0 / (1.0 + max(dot(col, vec3(0.2126, 0.7152, 0.0722)), 0.0) * 1.8);
  float gain = min(min(uLightningFlash, 1.0) * gate * (up * (0.09 + 0.12 * wM) + rim) * (0.28 + 0.72 * ao), 0.26);
  return col + mix(col * 0.85, vec3(0.56, 0.70, 1.0), 0.34 + 0.38 * wM) * (gain * knee);
}
`;

export interface DiurnalState {
  timePhase: number;
  skyZenith: THREE.Color;
  skyMid: THREE.Color;
  horizonColor: THREE.Color;
  sunGlowColor: THREE.Color;
  daySkyTint: THREE.Color;
  nightWarmTint: THREE.Color;
  sunDir: THREE.Vector3;
  moonDir: THREE.Vector3;
  daySkyWeight: number;
  nightWarmWeight: number;
  nightStarWeight: number;
  waterIrradiance: number;
  sunIntensity: number;
  interiorWarmth: number;
}

interface DiurnalStop {
  phase: number;
  skyZenith: THREE.Color;
  skyMid: THREE.Color;
  horizonColor: THREE.Color;
  sunGlowColor: THREE.Color;
  daySkyTint: THREE.Color;
  nightWarmTint: THREE.Color;
  sunAzimuthDeg: number;
  sunElevDeg: number;
  moonAzimuthDeg: number;
  moonElevDeg: number;
  daySkyWeight: number;
  nightWarmWeight: number;
  nightStarWeight: number;
  waterIrradiance: number;
  sunIntensity: number;
  interiorWarmth: number;
}

const DEG2RAD = Math.PI / 180;

// 6 authored architectural stops (with dark pre-dawn stop so 02:00–04:00 AM stays nocturnal)
const DIURNAL_STOPS: readonly DiurnalStop[] = [
  {
    phase: 0.0, // Midnight — quiet starlit sanctuary
    skyZenith: new THREE.Color('#060B15'),
    skyMid: new THREE.Color('#0C1628'),
    horizonColor: new THREE.Color('#132033'),
    sunGlowColor: new THREE.Color('#4B6B96'),
    daySkyTint: new THREE.Color('#5A7BA8'),
    nightWarmTint: new THREE.Color('#FFB15E'),
    sunAzimuthDeg: -165,
    sunElevDeg: -42,
    moonAzimuthDeg: -148,
    moonElevDeg: 7.6,
    daySkyWeight: 0.09,
    nightWarmWeight: 1.85,
    nightStarWeight: 1.0,
    waterIrradiance: 0.22,
    sunIntensity: 0.52,
    interiorWarmth: 1.75,
  },
  {
    phase: 0.165, // Pre-dawn (~03:58 AM) — deep indigo night before first twilight glow
    skyZenith: new THREE.Color('#070D19'),
    skyMid: new THREE.Color('#0F1B30'),
    horizonColor: new THREE.Color('#18273E'),
    sunGlowColor: new THREE.Color('#53729C'),
    daySkyTint: new THREE.Color('#6080AC'),
    nightWarmTint: new THREE.Color('#FFB15E'),
    sunAzimuthDeg: 108,
    sunElevDeg: -18,
    moonAzimuthDeg: -122,
    moonElevDeg: 6.4,
    daySkyWeight: 0.1,
    nightWarmWeight: 1.78,
    nightStarWeight: 0.94,
    waterIrradiance: 0.24,
    sunIntensity: 0.54,
    interiorWarmth: 1.7,
  },
  {
    phase: 0.22, // Dawn — apricot horizon kissing basalt
    skyZenith: new THREE.Color('#2C3E58'),
    skyMid: new THREE.Color('#7C7682'),
    horizonColor: new THREE.Color('#E6A87C'),
    sunGlowColor: new THREE.Color('#FFBE85'),
    daySkyTint: new THREE.Color('#D9C0A8'),
    nightWarmTint: new THREE.Color('#FFB86B'),
    sunAzimuthDeg: 82,
    sunElevDeg: 10,
    moonAzimuthDeg: -105,
    moonElevDeg: -14,
    daySkyWeight: 0.55,
    nightWarmWeight: 0.65,
    nightStarWeight: 0.12,
    waterIrradiance: 0.7,
    sunIntensity: 1.6,
    interiorWarmth: 0.75,
  },
  {
    phase: 0.5, // Noon — clean architectural maquette daylight
    skyZenith: new THREE.Color('#3B6FA8'),
    skyMid: new THREE.Color('#7EA9CE'),
    horizonColor: new THREE.Color('#BFD5E6'),
    sunGlowColor: new THREE.Color('#FFF4DE'),
    daySkyTint: new THREE.Color('#DCEBFF'),
    nightWarmTint: new THREE.Color('#FFC88A'),
    sunAzimuthDeg: 40,
    sunElevDeg: 58,
    moonAzimuthDeg: -140,
    moonElevDeg: -48,
    daySkyWeight: 1.0,
    nightWarmWeight: 0.12,
    nightStarWeight: 0.0,
    waterIrradiance: 1.08,
    sunIntensity: 2.22,
    interiorWarmth: 0.15,
  },
  {
    phase: 0.76, // Golden — long amber raking shadows
    skyZenith: new THREE.Color('#2E4A70'),
    skyMid: new THREE.Color('#8C6E6E'),
    horizonColor: new THREE.Color('#E89254'),
    sunGlowColor: new THREE.Color('#FFA152'),
    daySkyTint: new THREE.Color('#E2B78F'),
    nightWarmTint: new THREE.Color('#FFB563'),
    sunAzimuthDeg: -124,
    sunElevDeg: 5.4,
    moonAzimuthDeg: -158,
    moonElevDeg: -5,
    daySkyWeight: 0.6,
    nightWarmWeight: 0.78,
    nightStarWeight: 0.08,
    waterIrradiance: 0.76,
    sunIntensity: 2.2,
    interiorWarmth: 0.8,
  },
  {
    phase: 0.86, // Twilight (Default Hero) — 9000K blue hour vs 2450K molten gold
    skyZenith: new THREE.Color('#0D1B32'),
    skyMid: new THREE.Color('#1D3251'),
    horizonColor: new THREE.Color('#2F4A6E'),
    sunGlowColor: new THREE.Color('#7496C4'),
    daySkyTint: new THREE.Color('#7E9EC7'),
    nightWarmTint: new THREE.Color('#FFB25B'),
    sunAzimuthDeg: -130,
    sunElevDeg: -4,
    moonAzimuthDeg: -146,
    moonElevDeg: 5.2,
    daySkyWeight: 0.18,
    nightWarmWeight: 1.6,
    nightStarWeight: 0.68,
    waterIrradiance: 0.34,
    sunIntensity: 0.68,
    interiorWarmth: 1.6,
  },
];

const SHALLOW_SPRING = new THREE.Color('#2B9692');
const SHALLOW_SUMMER = new THREE.Color('#24A49B');
const SHALLOW_AUTUMN = new THREE.Color('#268386');
const SHALLOW_WINTER = new THREE.Color('#347C8B');
const DEEP_OCEAN_BASE = new THREE.Color('#081E32');

const _scratchDiurnal: DiurnalState = createEmptyDiurnalState();

function createEmptyDiurnalState(): DiurnalState {
  return {
    timePhase: 0.86,
    skyZenith: new THREE.Color(),
    skyMid: new THREE.Color(),
    horizonColor: new THREE.Color(),
    sunGlowColor: new THREE.Color(),
    daySkyTint: new THREE.Color(),
    nightWarmTint: new THREE.Color(),
    sunDir: new THREE.Vector3(0, 1, 0),
    moonDir: new THREE.Vector3(0, 1, 0),
    daySkyWeight: 0.18,
    nightWarmWeight: 1.6,
    nightStarWeight: 0.68,
    waterIrradiance: 0.34,
    sunIntensity: 0.68,
    interiorWarmth: 1.6,
  };
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpAngleDeg(a: number, b: number, t: number): number {
  let diff = ((b - a + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return a + diff * t;
}

function setDirFromAzEl(out: THREE.Vector3, azimuthDeg: number, elevDeg: number): void {
  const az = azimuthDeg * DEG2RAD;
  const el = elevDeg * DEG2RAD;
  const cosEl = Math.cos(el);
  out.set(Math.sin(az) * cosEl, Math.sin(el), Math.cos(az) * cosEl).normalize();
}

export function evaluateDiurnalState(timePhase: number, target?: DiurnalState): DiurnalState {
  const out = target ?? createEmptyDiurnalState();
  const phase = ((timePhase % 1) + 1) % 1;
  out.timePhase = phase;

  const count = DIURNAL_STOPS.length;
  let idxA = count - 1;
  for (let i = 0; i < count; i++) {
    if (phase >= DIURNAL_STOPS[i].phase) {
      idxA = i;
    } else {
      break;
    }
  }
  const idxB = (idxA + 1) % count;
  const stopA = DIURNAL_STOPS[idxA];
  const stopB = DIURNAL_STOPS[idxB];

  const span = idxB === 0 ? 1.0 - stopA.phase + stopB.phase : stopB.phase - stopA.phase;
  const dist = phase >= stopA.phase ? phase - stopA.phase : 1.0 - stopA.phase + phase;
  const rawT = span > 1e-5 ? clamp01(dist / span) : 0;
  const t = rawT * rawT * (3 - 2 * rawT);

  out.skyZenith.copy(stopA.skyZenith).lerp(stopB.skyZenith, t);
  out.skyMid.copy(stopA.skyMid).lerp(stopB.skyMid, t);
  out.horizonColor.copy(stopA.horizonColor).lerp(stopB.horizonColor, t);
  out.sunGlowColor.copy(stopA.sunGlowColor).lerp(stopB.sunGlowColor, t);
  out.daySkyTint.copy(stopA.daySkyTint).lerp(stopB.daySkyTint, t);
  out.nightWarmTint.copy(stopA.nightWarmTint).lerp(stopB.nightWarmTint, t);

  setDirFromAzEl(out.sunDir, lerpAngleDeg(stopA.sunAzimuthDeg, stopB.sunAzimuthDeg, t), lerp(stopA.sunElevDeg, stopB.sunElevDeg, t));
  setDirFromAzEl(out.moonDir, lerpAngleDeg(stopA.moonAzimuthDeg, stopB.moonAzimuthDeg, t), lerp(stopA.moonElevDeg, stopB.moonElevDeg, t));

  out.daySkyWeight = lerp(stopA.daySkyWeight, stopB.daySkyWeight, t);
  out.nightWarmWeight = lerp(stopA.nightWarmWeight, stopB.nightWarmWeight, t);
  out.nightStarWeight = lerp(stopA.nightStarWeight, stopB.nightStarWeight, t);
  out.waterIrradiance = lerp(stopA.waterIrradiance, stopB.waterIrradiance, t);
  out.sunIntensity = lerp(stopA.sunIntensity, stopB.sunIntensity, t);
  out.interiorWarmth = lerp(stopA.interiorWarmth, stopB.interiorWarmth, t);
  return out;
}

export function createSharedEnvUniforms(contract: WorldContract): SharedEnvUniforms {
  const meltZones: THREE.Vector4[] = [];
  for (let i = 0; i < 6; i++) {
    const lm = contract.landmarks[i];
    if (lm) {
      const [mx, my, mz, radius] = lm.meltZone;
      const r = Math.max(radius, 0.25);
      meltZones.push(new THREE.Vector4(mx, my, mz, 1.0 / (r * r)));
    } else {
      meltZones.push(new THREE.Vector4(0, -100, 0, 1.0));
    }
  }

  const uniforms: SharedEnvUniforms = {
    uTime: { value: 0 },
    uTimePhase: { value: 0.86 },
    uSunDir: { value: new THREE.Vector3(-0.98, -0.07, -0.1) },
    uMoonDir: { value: new THREE.Vector3(0.92, 0.34, 0.19) },
    uSkyZenith: { value: new THREE.Color('#0D1B32') },
    uSkyMid: { value: new THREE.Color('#1D3251') },
    uHorizonColor: { value: new THREE.Color('#2F4A6E') },
    uSunGlowColor: { value: new THREE.Color('#7496C4') },
    uDaySkyTint: { value: new THREE.Color('#7E9EC7') },
    uNightWarmTint: { value: new THREE.Color('#FFB25B') },
    uEnvWeights: { value: new THREE.Vector4(0.28, 1.15, 0.62, 0.0) },
    uSeason: { value: 0.0 },
    uSeasonWeights: { value: new THREE.Vector4(1, 0, 0, 0) },
    uWeather: { value: new THREE.Vector4(0, 0, 0, 0.45) },
    uWindDir: { value: new THREE.Vector2(0.84, 0.54).normalize() },
    uMeltZones: { value: meltZones },
    uWaterIrradiance: { value: 0.38 },
    uNormalStrength: { value: 0.48 },
    uShallowWaterColor: { value: SHALLOW_SPRING.clone() },
    uDeepWaterColor: { value: DEEP_OCEAN_BASE.clone() },
    uBakedAOStrength: { value: 0.85 },
    uBlueprintMix: { value: 0.0 },
    uRainWetness: { value: 0.0 },
    uCloudCover: { value: 0.28 },
    uNightWeight: { value: 0.62 },
    uRipples: {
      value: [
        new THREE.Vector4(0, 0, -999, 0),
        new THREE.Vector4(0, 0, -999, 0),
        new THREE.Vector4(0, 0, -999, 0),
        new THREE.Vector4(0, 0, -999, 0),
      ],
    },
    uTideOffset: { value: 0.0 },
    uLightningFlash: { value: 0.0 },
    uFilmGrade: { value: 0.0 },
  };

  updateDiurnalUniforms(uniforms, 0.86, false);
  updateSeasonUniforms(uniforms, 0.0, 0.0, 0.25);
  return uniforms;
}

export function updateDiurnalUniforms(
  uniforms: SharedEnvUniforms,
  timePhase: number,
  isMobileEco: boolean,
): void {
  const s = evaluateDiurnalState(timePhase, _scratchDiurnal);
  uniforms.uTimePhase.value = s.timePhase;
  uniforms.uSunDir.value.copy(s.sunDir);
  uniforms.uMoonDir.value.copy(s.moonDir);
  uniforms.uSkyZenith.value.copy(s.skyZenith);
  uniforms.uSkyMid.value.copy(s.skyMid);
  uniforms.uHorizonColor.value.copy(s.horizonColor);
  uniforms.uSunGlowColor.value.copy(s.sunGlowColor);
  uniforms.uDaySkyTint.value.copy(s.daySkyTint);
  uniforms.uNightWarmTint.value.copy(s.nightWarmTint);
  const singleLightBoost = isMobileEco ? 0.35 * s.nightWarmWeight : 0.0;
  uniforms.uEnvWeights.value.set(s.daySkyWeight, s.nightWarmWeight, s.nightStarWeight, singleLightBoost);
  uniforms.uNightWeight.value = s.nightStarWeight;
  uniforms.uWaterIrradiance.value = s.waterIrradiance;
}

export function updateSeasonUniforms(
  uniforms: SharedEnvUniforms,
  season: number,
  rainWeight: number,
  windNorm: number,
  mistWeight = 0.0,
): void {
  const s = ((season % 4) + 4) % 4;
  uniforms.uSeason.value = s;

  const d0 = Math.min(Math.abs(s - 0), 4 - Math.abs(s - 0));
  const d1 = Math.min(Math.abs(s - 1), 4 - Math.abs(s - 1));
  const d2 = Math.min(Math.abs(s - 2), 4 - Math.abs(s - 2));
  const d3 = Math.min(Math.abs(s - 3), 4 - Math.abs(s - 3));

  const wSpring = smoothstep(1.0, 0.0, d0);
  const wSummer = smoothstep(1.0, 0.0, d1);
  const wAutumn = smoothstep(1.0, 0.0, d2);
  const wWinter = smoothstep(1.0, 0.0, d3);
  uniforms.uSeasonWeights.value.set(wSpring, wSummer, wAutumn, wWinter);

  const snowAccum = smoothstep(0.08, 0.88, wWinter);
  const deciduousThin = smoothstep(0.05, 0.85, wWinter);
  const rain = clamp01(rainWeight);
  const mist = clamp01(mistWeight);
  const windN = clamp01(windNorm);
  uniforms.uCloudCover.value = clamp01(0.24 + mist * 0.42 + rain * 0.46);
  const windStrength = Math.min(2.0, Math.max(0.15, 0.35 + windN * 1.35 + wWinter * 0.16 + wAutumn * 0.1));
  uniforms.uWeather.value.set(snowAccum, deciduousThin, rain, windStrength);

  uniforms.uNormalStrength.value = 0.44 + windN * 0.22 + rain * 0.08;

  const shallow = uniforms.uShallowWaterColor.value;
  shallow.setRGB(
    SHALLOW_SPRING.r * wSpring + SHALLOW_SUMMER.r * wSummer + SHALLOW_AUTUMN.r * wAutumn + SHALLOW_WINTER.r * wWinter,
    SHALLOW_SPRING.g * wSpring + SHALLOW_SUMMER.g * wSummer + SHALLOW_AUTUMN.g * wAutumn + SHALLOW_WINTER.g * wWinter,
    SHALLOW_SPRING.b * wSpring + SHALLOW_SUMMER.b * wSummer + SHALLOW_AUTUMN.b * wAutumn + SHALLOW_WINTER.b * wWinter,
  );
}

let _rippleCursor = 0;

/** Write an interactive ocean ripple into the 4-slot ring buffer with zero allocations. */
export function spawnOceanRipple(
  uniforms: SharedEnvUniforms,
  worldX: number,
  worldZ: number,
  strength = 1.0,
): void {
  const slots = uniforms.uRipples.value;
  const idx = _rippleCursor % slots.length;
  _rippleCursor = (idx + 1) % slots.length;
  slots[idx].set(worldX, worldZ, uniforms.uTime.value, Math.max(0.1, Math.min(1.5, strength)));
}

const TIDE_OMEGA = (Math.PI * 2) / 14.0;

/** Slow, breathing ±0.045m coastal tide swell (zero when reducedMotion is active). */
export function computeTideOffset(elapsed: number, reducedMotion: boolean): number {
  return reducedMotion ? 0.0 : Math.sin(elapsed * TIDE_OMEGA) * 0.045;
}

export interface LightningStepResult {
  flash: number;
  strikeStarted: boolean;
}

const _lightningResult: LightningStepResult = { flash: 0, strikeStarted: false };
let _lightningFlash = 0;
let _lightningAge = -1;
let _lightningCooldown = 8.5;
let _lightningScale = 0.88;
let _lightningSeed = 1337;

function nextLightningRand(): number {
  _lightningSeed = (_lightningSeed * 1664525 + 1013904223) >>> 0;
  return _lightningSeed / 4294967296;
}

/**
 * Zero-allocation twin-pulse 180ms storm sheet lightning state machine.
 * Returns a reused scratch object `{ flash, strikeStarted }`.
 */
export function stepLightningFlash(
  dt: number,
  active: boolean,
  forceStrike = false,
): LightningStepResult {
  const safeDt = Math.min(Math.max(dt, 0), 0.1);
  let strikeStarted = false;

  if (forceStrike) {
    _lightningAge = 0.105;
    _lightningScale = 0.96;
    _lightningCooldown = 7.5 + nextLightningRand() * 9.0;
    strikeStarted = true;
  } else if (!active && _lightningAge < 0) {
    _lightningFlash = Math.max(0, _lightningFlash - safeDt * 8.0);
    _lightningResult.flash = _lightningFlash;
    _lightningResult.strikeStarted = false;
    return _lightningResult;
  }

  if (_lightningAge >= 0) {
    if (!forceStrike) {
      _lightningAge += safeDt;
    }
    if (_lightningAge > 0.28) {
      _lightningAge = -1;
      _lightningFlash = 0;
    } else {
      const a1 = (_lightningAge - 0.025) / 0.028;
      const p1 = Math.exp(-(a1 * a1)) * 0.72;
      let p2: number;
      if (_lightningAge < 0.115) {
        const a2 = (_lightningAge - 0.115) / 0.024;
        p2 = Math.exp(-(a2 * a2));
      } else {
        p2 = Math.exp(-(_lightningAge - 0.115) / 0.055);
      }
      _lightningFlash = Math.min(1.0, Math.max(p1, p2) * _lightningScale);
    }
  } else if (active) {
    _lightningCooldown -= safeDt;
    if (_lightningCooldown <= 0) {
      _lightningAge = 0;
      _lightningScale = 0.68 + nextLightningRand() * 0.32;
      _lightningCooldown = 7.5 + nextLightningRand() * 9.0;
      _lightningFlash = 0.38 * _lightningScale;
      strikeStarted = true;
    } else {
      _lightningFlash = Math.max(0, _lightningFlash - safeDt * 8.0);
    }
  }

  _lightningResult.flash = _lightningFlash;
  _lightningResult.strikeStarted = strikeStarted;
  return _lightningResult;
}
