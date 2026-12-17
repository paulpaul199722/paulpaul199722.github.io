import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CABIN_ARCHITECTURE } from './cabinContract.ts';
import type { EmissiveCategory, LoadedCabin } from './cabinLoader.ts';
import { enhanceKyotoSkyFragmentShader } from './kyotoSkyDetail.ts';
import {
  evaluateTimePhaseAtmosphere,
  wrapTimePhase,
} from '../state/cabinStore.ts';

export type LightingPerfTier = 'high' | 'balanced' | 'low';

export interface LightingRigOptions {
  readonly isMobile?: boolean;
  readonly qualityMode?: 'eco' | 'ultra';
  readonly singlePass?: boolean;
}

export interface LightingFrameParams {
  readonly time: number;
  readonly seasonValue: number;
  readonly dayFactor: number;
  readonly timePhase?: number;
  readonly fireplaceOn: boolean;
  readonly hearthIntensity: number;
  readonly mainLightDimmer: number;
  readonly deskLampOn: boolean;
  readonly bedsideLampOn: boolean;
  readonly gardenLightsOn: boolean;
  readonly blindsOpen: number;
  readonly cutawayFactor: number;
  readonly roofCutaway?: boolean;
  readonly isMobile: boolean;
  readonly qualityMode?: 'eco' | 'ultra';
  readonly singlePass?: boolean;
  readonly hearthStage?: 0 | 1 | 2;
  readonly atriumPendantOn?: boolean;
  readonly espressoBrewing?: boolean;
  readonly espressoCupReady?: boolean;
  readonly terraceTubOn?: boolean;
  readonly wellnessMirrorMode?: 0 | 1 | 2;
  readonly stringLightsOn?: boolean;
  readonly vinylPlaying?: boolean;
  readonly pillTakenToday?: boolean;
  readonly weatherCode?: number;
  readonly frontDoorOpen?: boolean;
  readonly patioDoorOpen?: boolean;
  readonly reducedMotion?: boolean;
  readonly viewMode?: 'isometric' | 'cutaway' | 'interior';
  readonly cameraDistance?: number;
  readonly perfTier?: LightingPerfTier;
}

export interface LightingRig {
  readonly group: THREE.Group;
  readonly keyLight: THREE.DirectionalLight;
  readonly rimLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly backdropMesh: THREE.Mesh;
  readonly fogColor: THREE.Color;
  update(params: LightingFrameParams): void;
  setQuality(isMobile: boolean, perfTier?: LightingPerfTier): void;
  setPerfTier(tier: LightingPerfTier): void;
  setRenderMode(opts: {
    qualityMode: 'eco' | 'ultra';
    isMobile: boolean;
    singlePass: boolean;
  }): void;
  getActivePointLightCount(): number;
  requestShadowUpdate(): void;
  dispose(): void;
}

interface SeasonWeights {
  spring: number;
  summer: number;
  autumn: number;
  winter: number;
}

interface TimePhaseMoodWeights {
  blueHour: number;
  midnight: number;
  dawn: number;
  noon: number;
  dusk: number;
}

interface SkyDomePalette {
  readonly zenith: THREE.Color;
  readonly midSky: THREE.Color;
  readonly horizon: THREE.Color;
  readonly sunGlow: THREE.Color;
  readonly mountainNear: THREE.Color;
  readonly mountainMid: THREE.Color;
  readonly mountainFar: THREE.Color;
  readonly nadir: THREE.Color;
  readonly moonTint: THREE.Color;
}

const SKY_DOME_VERTEX_SHADER = /* glsl */ `
varying vec3 vWorldDir;

void main() {
  vec3 dir = normalize(position);
  vWorldDir = dir;
  // Orient the infinite world-space sky sphere around the camera and pin clip depth
  // cleanly inside [0, 1) so camera.far (180m) never clips the r = 185m sky dome.
  vec3 viewDir = mat3(viewMatrix) * (dir * 100.0);
  vec4 clipPos = projectionMatrix * vec4(viewDir, 1.0);
  gl_Position = vec4(clipPos.xy, clipPos.w * 0.9999, clipPos.w);
}
`;

const SKY_DOME_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uZenithColor;
uniform vec3 uMidColor;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uMountainNear;
uniform vec3 uMountainMid;
uniform vec3 uMountainFar;
uniform vec3 uNadirColor;
uniform vec3 uMoonTint;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform float uSunGlowStrength;
uniform float uMoonStrength;
uniform float uStarVisibility;
uniform float uDayFactor;
uniform float uTime;

varying vec3 vWorldDir;

float safePow(float x, float p) {
  return x > 0.0 ? pow(x, p) : 0.0;
}

float skyHash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float skyHash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

float skyNoise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = skyHash12(i);
  float b = skyHash12(i + vec2(1.0, 0.0));
  float c = skyHash12(i + vec2(0.0, 1.0));
  float d = skyHash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Smooth 4-octave forested Kyoto Arashiyama mountain ridge evaluated on the unit circle
// so the 360-degree skyline is 100% seamless with zero +/-PI wrap discontinuity.
float ridgeFbm(vec2 dirXZ, float freq, vec2 seedOffset) {
  vec2 p = dirXZ * freq + seedOffset;
  float sum = 0.0;
  float amp = 0.52;
  float norm = 0.0;
  for (int i = 0; i < 4; i++) {
    float n = skyNoise2D(p);
    float ridge = 1.0 - abs(n * 2.0 - 1.0);
    float softHill = mix(n, ridge * ridge, 0.42);
    sum += softHill * amp;
    norm += amp;
    p = mat2(0.80, -0.60, 0.60, 0.80) * p * 2.06 + vec2(3.7, 1.9);
    amp *= 0.48;
  }
  return sum / norm;
}

float cloudFbm(vec2 p) {
  float a = skyNoise2D(p);
  float b = skyNoise2D(mat2(0.80, -0.60, 0.60, 0.80) * p * 2.15 + vec2(7.3, 4.1));
  return a * 0.64 + b * 0.36;
}

void main() {
  vec3 rd = normalize(vWorldDir);

  // Subtle valley-bowl horizon dip ONLY when flying high above the estate (camY > 3.5m),
  // keeping low/eye-level views at exact geometric horizon while framing distant Arashiyama
  // peaks & twilight glow gracefully in high aerial panorama shots.
  float aerialDip = clamp((cameraPosition.y - 3.5) * 0.014, 0.0, 0.165);
  float elev = rd.y + aerialDip;

  // Fast-path early exit for below-horizon lower hemisphere (skips all 4-octave ridgeFbm,
  // cloudFbm, starfield, and moon ALU across the lower screen before terrain depth draws).
  if (elev < -0.06) {
    vec3 nadirFast = clamp(uNadirColor, vec3(0.0), vec3(mix(0.84, 0.94, uDayFactor)));
    gl_FragColor = vec4(nadirFast, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  vec2 horiz = rd.xz;
  float hLen = length(horiz);
  vec2 horizDir = hLen > 1e-4 ? horiz / hLen : vec2(0.0, -1.0);
  vec3 skyDir = normalize(vec3(rd.x, elev, rd.z));

  vec3 sunDir = normalize(uSunDir);
  vec3 moonDir = normalize(uMoonDir);
  vec2 sunXZ = normalize(sunDir.xz + vec2(1e-5, 0.0));
  vec2 moonXZ = normalize(moonDir.xz + vec2(1e-5, 0.0));

  float up = clamp(elev, 0.0, 1.0);
  float sunCos = max(dot(skyDir, sunDir), 0.0);
  float moonCos = max(dot(skyDir, moonDir), 0.0);

  // --- 1. Blue-Hour Rayleigh / Mie Kyoto Twilight Sky Gradient ---
  // Tighter elevation transition puts deep cobalt-indigo zenith (night) & crisp Kyoto cerulean (day)
  // squarely in the upper third of hero camera angles while keeping a delicate misty horizon band.
  vec3 col = mix(uMidColor, uZenithColor, safePow(clamp(up * mix(1.95, 2.25, uDayFactor), 0.0, 1.0), 0.76));
  float horizonScatter = safePow(1.0 - up, mix(6.4, 7.4, uDayFactor));
  col = mix(col, uHorizonColor, horizonScatter * mix(0.84, 0.86, uDayFactor));

  // Localized West-Northwest directional sunset / morning sun Mie afterglow
  // Tightly hugged to the WNW horizon valley pass so the upper twilight sky stays pure cobalt-indigo
  // and the morning daylight zenith stays luminous Kyoto cerulean blue without turning grey.
  float azSun = safePow(sunCos, mix(5.8, 5.2, uDayFactor));
  float horizMask = exp(-max(elev, 0.0) * mix(13.5, 11.0, uDayFactor)) * smoothstep(-0.12, 0.025, elev);
  float bandPeak = exp(-safePow(abs(elev - mix(0.042, 0.055, uDayFactor)) / mix(0.055, 0.075, uDayFactor), 2.0));
  float mieCore = safePow(sunCos, mix(18.0, 22.0, uDayFactor)) * bandPeak * smoothstep(-0.08, 0.02, elev);
  col += uSunGlowColor * (azSun * horizMask * mix(0.42, 0.24, uDayFactor)
    + mieCore * mix(0.48, 0.34, uDayFactor)) * uSunGlowStrength;

  // Painterly wispy twilight stratocumulus streaks catching warm sunset underglow near WNW
  if (elev > 0.015 && elev < 0.62) {
    vec2 cloudUv = rd.xz / (elev + 0.15) * vec2(0.42, 0.68) + vec2(uTime * 0.0020, -uTime * 0.0008);
    float cShape = cloudFbm(cloudUv);
    float cMask = smoothstep(0.46, 0.84, cShape)
      * smoothstep(0.015, 0.10, elev)
      * smoothstep(0.54, 0.18, elev);
    float cloudSunLit = safePow(sunCos, 4.2) * smoothstep(0.24, 0.03, elev) * uSunGlowStrength;
    vec3 coolCloud = mix(uMidColor, uHorizonColor, mix(0.30, 0.78, uDayFactor));
    vec3 litCloud = mix(coolCloud, uSunGlowColor, clamp(cloudSunLit * mix(0.82, 0.52, uDayFactor), 0.0, 0.85));
    col = mix(col, litCloud, cMask * mix(0.32, 0.26, uDayFactor));
  }

  // --- 2. Twinkling Upper-Sky Twilight Stars (fade cleanly to 0 in daylight) ---
  float nightVis = smoothstep(0.44, 0.0, uDayFactor);
  if (nightVis > 0.005 && elev > 0.07) {
    float starAltMask = smoothstep(0.07, 0.24, elev);
    float glareSuppress = 1.0 - clamp(azSun * horizMask * 1.4, 0.0, 0.90);
    vec3 starGrid = skyDir * 154.0;
    vec3 starCell = floor(starGrid);
    vec3 starLocal = fract(starGrid) - 0.5;
    float sSeed = skyHash13(starCell);
    if (sSeed > 0.985) {
      vec3 jitter = vec3(
        skyHash13(starCell + vec3(13.1, 0.0, 0.0)),
        skyHash13(starCell + vec3(0.0, 29.7, 0.0)),
        skyHash13(starCell + vec3(0.0, 0.0, 47.3))
      ) - 0.5;
      float d = length(starLocal - jitter * 0.52);
      float pinpoint = smoothstep(0.22, 0.02, d);
      float mag = smoothstep(0.985, 0.9995, sSeed);
      float twinkle = 0.72 + 0.28 * sin(uTime * (1.2 + mag * 2.4) + sSeed * 120.0);
      vec3 starTint = mix(vec3(0.76, 0.87, 1.0), vec3(1.0, 0.92, 0.80), fract(sSeed * 91.7));
      col += starTint * pinpoint * (0.20 + 0.52 * mag) * twinkle * starAltMask * glareSuppress * nightVis * uStarVisibility;
    }
  }

  // --- 3. Luminous Twilight Moon & Soft Silvery Atmospheric Halo ---
  float moonVis = uMoonStrength * smoothstep(0.76, 0.0, uDayFactor);
  if (moonVis > 0.005 && elev > -0.02) {
    float moonHaloWide = safePow(moonCos, 22.0) * 0.095;
    float moonHaloInner = safePow(moonCos, 180.0) * 0.24;
    float moonDisc = smoothstep(0.99968, 0.99983, moonCos);
    vec3 moonSide = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
    vec3 crescentOffset = normalize(moonDir + moonSide * 0.0122 + vec3(0.0, 0.0045, 0.0));
    float crescentCut = smoothstep(0.99963, 0.99978, dot(skyDir, crescentOffset));
    float crescent = clamp(moonDisc * (1.0 - crescentCut * 0.88), 0.0, 1.0);
    float discGlow = crescent * 0.62 + moonDisc * 0.05;
    col += uMoonTint * (moonHaloWide + moonHaloInner + discGlow) * moonVis * smoothstep(-0.02, 0.06, elev);
  }

  // --- 4. Three Layered Misty Distant Kyoto Arashiyama Mountain Ridges (-0.02..+0.19) ---
  // Valley mist color synchronized directly with scene.fog so distant trees melt seamlessly.
  vec3 valleyMistCol = mix(uHorizonColor, uMountainNear, mix(0.42, 0.22, uDayFactor));
  vec3 ridgeVeilMist = mix(uHorizonColor, uMountainFar, mix(0.18, 0.14, uDayFactor));

  if (elev < 0.22 && elev > -0.36) {
    // True multi-plane 3D parallax across the 3 receding Arashiyama mountain ranges
    vec2 farDir = normalize(horizDir * 340.0 + cameraPosition.xz);
    vec2 midDir = normalize(horizDir * 210.0 + cameraPosition.xz);
    vec2 nearDir = normalize(horizDir * 130.0 + cameraPosition.xz);

    // Scenic Arashiyama river-valley saddle opening toward the WNW sunset glow
    float passFar = 1.0 - 0.34 * safePow(max(dot(farDir, sunXZ), 0.0), 3.2);
    float passMid = 1.0 - 0.42 * safePow(max(dot(midDir, sunXZ), 0.0), 2.8);
    float passNear = 1.0 - 0.50 * safePow(max(dot(nearDir, sunXZ), 0.0), 2.4);

    float rFar = (0.002 + 0.190 * ridgeFbm(farDir, 2.35, vec2(4.2, 1.7))) * passFar;
    float rMid = (-0.006 + 0.152 * ridgeFbm(midDir, 3.10, vec2(11.3, 6.9))) * passMid;
    float canopyMicro = 0.0042 * (skyNoise2D(nearDir * 26.0 + vec2(2.1, 5.4)) - 0.5);
    float rNear = max(0.008, (-0.010 + 0.114 * ridgeFbm(nearDir, 4.15, vec2(19.4, 14.2))) * passNear + canopyMicro);

    // Subtle drifting Kyoto valley mist strata softening the lower forested foothills
    float mistWisp = skyNoise2D(vec2(horizDir.x * 3.8 + horizDir.y * 2.4 + uTime * 0.004, elev * 14.0 + 1.3));
    float mistWispSoft = smoothstep(0.30, 0.78, mistWisp);

    // Layer 3: Farthest Arashiyama range (strongest aerial perspective haze)
    float mFarMask = smoothstep(rFar + 0.0055, rFar - 0.0040, elev);
    if (mFarMask > 0.001) {
      float crestProx = smoothstep(rFar - 0.055, rFar, elev);
      vec3 farCol = mix(uMountainFar, uHorizonColor, mix(0.42, 0.54, uDayFactor));
      farCol += uSunGlowColor * safePow(max(dot(farDir, sunXZ), 0.0), 4.5) * crestProx * mix(0.16, 0.10, uDayFactor) * uSunGlowStrength;
      float baseMist = exp(-max(elev + 0.01, 0.0) * 16.0) * mix(0.42, 0.50, uDayFactor);
      farCol = mix(farCol, ridgeVeilMist, baseMist);
      col = mix(col, farCol, mFarMask * mix(0.86, 0.78, uDayFactor));
    }

    // Layer 2: Mid misty ridge with luminous Kyoto valley-mist separation
    float mMidMask = smoothstep(rMid + 0.0045, rMid - 0.0032, elev);
    if (mMidMask > 0.001) {
      float crestRim = smoothstep(rMid - 0.032, rMid, elev);
      vec3 midCol = mix(uMountainMid, uHorizonColor, mix(0.18, 0.30, uDayFactor));
      midCol += uSunGlowColor * safePow(max(dot(midDir, sunXZ), 0.0), 5.0) * crestRim * 0.09 * uSunGlowStrength;
      midCol += uMoonTint * safePow(max(dot(midDir, moonXZ), 0.0), 4.0) * crestRim * 0.05 * uMoonStrength * (1.0 - uDayFactor);
      float valleyFog = smoothstep(rMid, rMid - 0.068, elev) * mix(0.36, 0.42, uDayFactor) * (0.78 + 0.22 * mistWispSoft);
      midCol = mix(midCol, ridgeVeilMist, valleyFog);
      col = mix(col, midCol, mMidMask * 0.94);
    }

    // Layer 1: Near pine-shadow foothill ridge with soft misty valley ribbons at its base
    float mNearMask = smoothstep(rNear + 0.0038, rNear - 0.0028, elev);
    if (mNearMask > 0.001) {
      float slopeShade = smoothstep(rNear - 0.055, rNear, elev);
      vec3 nearCol = mix(uMountainNear * 0.76, uMountainNear, slopeShade);
      // Soft misty forest trough veil hovering gently around elev = -0.02..+0.03
      float troughRibbon = exp(-safePow(abs(elev - 0.004) / 0.048, 2.0)) * (0.65 + 0.35 * mistWispSoft);
      nearCol = mix(nearCol, valleyMistCol, troughRibbon * mix(0.36, 0.44, uDayFactor));
      col = mix(col, nearCol, mNearMask);
    }
  }

  // --- 5. Ground Hemisphere Below Horizon (velvety seamless transition into uNadirColor by -0.06) ---
  float belowMask = smoothstep(0.006, -0.058, elev);
  if (belowMask > 0.001) {
    vec3 valleyFloor = mix(valleyMistCol * mix(0.74, 0.88, uDayFactor), uNadirColor, smoothstep(-0.004, -0.058, elev));
    col = mix(col, valleyFloor, belowMask);
  }

  // --- 6. Triangular Linear Dither (0.6/255) & Bloom-Safe Radiance Clamp ---
  float n1 = skyHash12(gl_FragCoord.xy);
  float n2 = skyHash12(gl_FragCoord.xy + vec2(17.13, 41.71));
  col += (n1 - n2) * (0.6 / 255.0);

  // Stay strictly below selective bloom threshold (1.02) so sky never blooms
  col = clamp(col, vec3(0.0), vec3(mix(0.84, 0.94, uDayFactor)));

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Evaluates C1-smooth cyclic Kyoto diurnal mood weights across `[0, 1)` anchored to
 * the 4 canonical stops (`0.06` 宵 Blue Hour, `0.28` 夜 Starry Midnight, `0.56` 曉 Dawn,
 * `0.84` 夕 Golden Dusk) plus clear Kyoto Noon (`0.68`), with zero allocations.
 */
function computeTimePhaseMoodWeightsInto(
  phase: number,
  target: TimePhaseMoodWeights,
): TimePhaseMoodWeights {
  const p = wrapTimePhase(phase);
  target.blueHour = 0;
  target.midnight = 0;
  target.dawn = 0;
  target.noon = 0;
  target.dusk = 0;

  if (p >= 0.06 && p < 0.28) {
    const t = smoothstep01((p - 0.06) / 0.22);
    target.blueHour = 1 - t;
    target.midnight = t;
  } else if (p >= 0.28 && p < 0.56) {
    const t = smoothstep01((p - 0.28) / 0.28);
    target.midnight = 1 - t;
    target.dawn = t;
  } else if (p >= 0.56 && p < 0.68) {
    const t = smoothstep01((p - 0.56) / 0.12);
    target.dawn = 1 - t;
    target.noon = t;
  } else if (p >= 0.68 && p < 0.84) {
    const t = smoothstep01((p - 0.68) / 0.16);
    target.noon = 1 - t;
    target.dusk = t;
  } else {
    const dist = p >= 0.84 ? p - 0.84 : p + 0.16;
    const t = smoothstep01(dist / 0.22);
    target.dusk = 1 - t;
    target.blueHour = t;
  }
  return target;
}

function computeSeasonWeightsInto(
  seasonValue: number,
  target: SeasonWeights,
): SeasonWeights {
  const wrapped = ((seasonValue % 4) + 4) % 4;
  const idx = Math.floor(wrapped) % 4;
  const blend = smoothstep01(wrapped - Math.floor(wrapped));
  target.spring = 0;
  target.summer = 0;
  target.autumn = 0;
  target.winter = 0;
  const inv = 1 - blend;
  if (idx === 0) {
    target.spring = inv;
    target.summer = blend;
  } else if (idx === 1) {
    target.summer = inv;
    target.autumn = blend;
  } else if (idx === 2) {
    target.autumn = inv;
    target.winter = blend;
  } else {
    target.winter = inv;
    target.spring = blend;
  }
  return target;
}

function blendFourColors(
  target: THREE.Color,
  cSpring: THREE.Color,
  cSummer: THREE.Color,
  cAutumn: THREE.Color,
  cWinter: THREE.Color,
  w: SeasonWeights,
): THREE.Color {
  target.setRGB(
    cSpring.r * w.spring +
      cSummer.r * w.summer +
      cAutumn.r * w.autumn +
      cWinter.r * w.winter,
    cSpring.g * w.spring +
      cSummer.g * w.summer +
      cAutumn.g * w.autumn +
      cWinter.g * w.winter,
    cSpring.b * w.spring +
      cSummer.b * w.summer +
      cAutumn.b * w.autumn +
      cWinter.b * w.winter,
  );
  return target;
}

function blendFourNumbers(
  vSpring: number,
  vSummer: number,
  vAutumn: number,
  vWinter: number,
  w: SeasonWeights,
): number {
  return (
    vSpring * w.spring +
    vSummer * w.summer +
    vAutumn * w.autumn +
    vWinter * w.winter
  );
}

function blendFourVec3(
  target: THREE.Vector3,
  vSpring: THREE.Vector3,
  vSummer: THREE.Vector3,
  vAutumn: THREE.Vector3,
  vWinter: THREE.Vector3,
  w: SeasonWeights,
): THREE.Vector3 {
  target.set(
    vSpring.x * w.spring +
      vSummer.x * w.summer +
      vAutumn.x * w.autumn +
      vWinter.x * w.winter,
    vSpring.y * w.spring +
      vSummer.y * w.summer +
      vAutumn.y * w.autumn +
      vWinter.y * w.winter,
    vSpring.z * w.spring +
      vSummer.z * w.summer +
      vAutumn.z * w.autumn +
      vWinter.z * w.winter,
  );
  return target;
}

function createBollardPoolTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size * 0.5;
    const grad = ctx.createRadialGradient(cx, cx, 1, cx, cx, cx);
    grad.addColorStop(0.0, 'rgba(255, 244, 214, 0.95)');
    grad.addColorStop(0.20, 'rgba(255, 186, 96, 0.45)');
    grad.addColorStop(0.48, 'rgba(212, 108, 32, 0.12)');
    grad.addColorStop(0.74, 'rgba(0, 0, 0, 0.0)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.name = 'bollard_pool_radial';
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createPlinthContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    // Soft multi-pass rounded-box umbra matching the 16x15 plinth aspect ratio.
    const layers: ReadonlyArray<{ inset: number; radius: number; alpha: number }> = [
      { inset: 12, radius: 44, alpha: 0.14 },
      { inset: 24, radius: 36, alpha: 0.20 },
      { inset: 36, radius: 28, alpha: 0.28 },
      { inset: 46, radius: 22, alpha: 0.36 },
      { inset: 54, radius: 16, alpha: 0.44 },
    ];
    for (const layer of layers) {
      const x = layer.inset;
      const y = layer.inset;
      const w = size - layer.inset * 2;
      const h = size - layer.inset * 2;
      const r = layer.radius;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fillStyle = `rgba(2, 3, 6, ${layer.alpha})`;
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.name = 'plinth_contact_shadow';
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

const VOLUMETRIC_CONE_VERTEX_SHADER = /* glsl */ `
attribute vec2 aConeMeta;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vConeMeta;

void main() {
  vUv = uv;
  vConeMeta = aConeMeta;

  vec4 localPosition = vec4(position, 1.0);
  vec3 localNormal = normal;

  #ifdef USE_INSTANCING
    localPosition = instanceMatrix * localPosition;
    // Exact inverse-transpose normal for rigid rotation + non-uniform scale instance matrices.
    mat3 instM3 = mat3(instanceMatrix);
    vec3 c0 = instM3[0];
    vec3 c1 = instM3[1];
    vec3 c2 = instM3[2];
    vec3 invSqNorm = vec3(
      dot(c0, c0) > 1e-6 ? normal.x / dot(c0, c0) : 0.0,
      dot(c1, c1) > 1e-6 ? normal.y / dot(c1, c1) : 0.0,
      dot(c2, c2) > 1e-6 ? normal.z / dot(c2, c2) : 0.0
    );
    localNormal = instM3 * invSqNorm;
  #endif

  vec4 worldPosition = modelMatrix * localPosition;
  vWorldPos = worldPosition.xyz;

  vec3 worldN = mat3(modelMatrix) * localNormal;
  vWorldNormal = length(worldN) > 1e-5 ? normalize(worldN) : vec3(0.0, 1.0, 0.0);

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const VOLUMETRIC_CONE_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uApexColor;
uniform vec3 uBaseColor;
uniform float uSoffitAlpha;
uniform float uSconceAlpha;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vConeMeta;

void main() {
  // vUv.y: 1.0 at apex (fixture bezel), 0.0 at open bottom rim
  float y = clamp(vUv.y, 0.0, 1.0);
  float apexSoft = smoothstep(1.0, 0.72, y);
  float bottomCurve = smoothstep(0.0, 0.96, y);
  float bottomFade = bottomCurve > 0.0 ? pow(bottomCurve, 2.35) : 0.0;
  float verticalAtten = apexSoft * bottomFade;

  // Soft Fresnel edge fade -> 0 at grazing silhouette angles (eliminates hard cone seams)
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  vec3 norm = normalize(vWorldNormal);
  float ndotv = abs(dot(norm, viewDir));
  float fresnelCurve = smoothstep(0.18, 0.88, ndotv);
  float fresnelEdge = fresnelCurve > 0.0 ? pow(fresnelCurve, 2.8) : 0.0;

  float groupAlpha = mix(uSoffitAlpha, uSconceAlpha, vConeMeta.x);
  float alpha = min(0.06, groupAlpha * vConeMeta.y * verticalAtten * fresnelEdge);
  if (alpha <= 0.0005) discard;

  vec3 mistColor = mix(uBaseColor, uApexColor, smoothstep(0.15, 0.95, y));
  gl_FragColor = vec4(mistColor, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

interface VolumetricLightCones {
  readonly mesh: THREE.InstancedMesh;
  readonly uniforms: {
    readonly uApexColor: { value: THREE.Color };
    readonly uBaseColor: { value: THREE.Color };
    readonly uSoffitAlpha: { value: number };
    readonly uSconceAlpha: { value: number };
  };
  dispose(): void;
}

const FALLBACK_SCONCE_POSITIONS: ReadonlyArray<readonly [number, number, number]> = [
  [-3.46, 1.85, 2.245],
  [-2.06, 1.85, 2.245],
  [3.86, 1.85, 2.245],
];

function createVolumetricLightCones(
  loadedCabin: LoadedCabin,
): VolumetricLightCones {
  loadedCabin.root.updateMatrixWorld(true);

  const soffitPositions: THREE.Vector3[] = [];
  if (loadedCabin.emissives.soffit.length > 1) {
    for (const mesh of loadedCabin.emissives.soffit) {
      const pos = computeMeshWorldCenter(mesh, new THREE.Vector3());
      soffitPositions.push(pos);
    }
  } else {
    for (const spec of CABIN_ARCHITECTURE.soffitDownlights) {
      soffitPositions.push(
        new THREE.Vector3(spec.position[0], spec.position[1], spec.position[2]),
      );
    }
  }

  const sconcePositions: THREE.Vector3[] = [];
  if (loadedCabin.emissives.sconces.length >= 3) {
    for (const mesh of loadedCabin.emissives.sconces) {
      const pos = computeMeshWorldCenter(mesh, new THREE.Vector3());
      sconcePositions.push(pos);
    }
  } else {
    for (const pos of FALLBACK_SCONCE_POSITIONS) {
      sconcePositions.push(new THREE.Vector3(pos[0], pos[1], pos[2]));
    }
  }

  // 1 downward mist cone per soffit downlight + up & down cones per architectural wall sconce
  const totalInstances = Math.max(
    1,
    soffitPositions.length + sconcePositions.length * 2,
  );

  // Open-ended unit ConeGeometry shifted so apex sits at y=0 (uv.y=1) and base at y=-1 (uv.y=0)
  const coneGeo = new THREE.ConeGeometry(1.0, 1.0, 24, 1, true);
  coneGeo.translate(0, -0.5, 0);

  const coneMeta = new Float32Array(totalInstances * 2);
  const coneMetaAttr = new THREE.InstancedBufferAttribute(coneMeta, 2);
  coneGeo.setAttribute('aConeMeta', coneMetaAttr);

  const uniforms = {
    uApexColor: { value: new THREE.Color('#ffd498') },
    uBaseColor: { value: new THREE.Color('#ffb15a') },
    uSoffitAlpha: { value: 0.044 },
    uSconceAlpha: { value: 0.052 },
  };

  const coneMat = new THREE.ShaderMaterial({
    name: 'Mat_Volumetric_Light_Cones',
    vertexShader: VOLUMETRIC_CONE_VERTEX_SHADER,
    fragmentShader: VOLUMETRIC_CONE_FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    toneMapped: true,
  });

  const mesh = new THREE.InstancedMesh(coneGeo, coneMat, totalInstances);
  mesh.name = 'Volumetric_Soffit_Sconce_Cones';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;

  const dummy = new THREE.Object3D();
  let idx = 0;

  for (const pos of soffitPositions) {
    const isHighEave = pos.y > 5.0;
    const isLoftEave = isHighEave && pos.z < 1.5;
    const height = isLoftEave ? 1.35 : isHighEave ? 1.45 : 1.18;
    const radius = isLoftEave ? 0.42 : isHighEave ? 0.46 : 0.38;
    const weight = isLoftEave ? 0.90 : isHighEave ? 1.0 : 0.94;

    dummy.position.set(pos.x, pos.y - 0.015, pos.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(radius, height, radius);
    dummy.updateMatrix();
    mesh.setMatrixAt(idx, dummy.matrix);
    coneMeta[idx * 2] = 0.0;
    coneMeta[idx * 2 + 1] = weight;
    idx += 1;
  }

  for (const pos of sconcePositions) {
    // Downward architectural wall-wash cone from bottom diffuser
    dummy.position.set(pos.x, pos.y - 0.088, pos.z + 0.018);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(0.24, 0.96, 0.24);
    dummy.updateMatrix();
    mesh.setMatrixAt(idx, dummy.matrix);
    coneMeta[idx * 2] = 1.0;
    coneMeta[idx * 2 + 1] = 0.95;
    idx += 1;

    // Upward architectural wall-wash cone from top diffuser (rotated PI around Z -> keeps FrontSide)
    dummy.position.set(pos.x, pos.y + 0.088, pos.z + 0.018);
    dummy.rotation.set(0, 0, Math.PI);
    dummy.scale.set(0.21, 0.78, 0.21);
    dummy.updateMatrix();
    mesh.setMatrixAt(idx, dummy.matrix);
    coneMeta[idx * 2] = 1.0;
    coneMeta[idx * 2 + 1] = 0.82;
    idx += 1;
  }

  mesh.count = idx;
  mesh.instanceMatrix.needsUpdate = true;
  coneMetaAttr.needsUpdate = true;

  return {
    mesh,
    uniforms,
    dispose: () => {
      coneGeo.dispose();
      coneMat.dispose();
    },
  };
}

const SINGLE_PASS_HALO_VERTEX_SHADER = /* glsl */ `
attribute vec4 aHaloMeta;

uniform vec4 uGroupDriveA; // x=hearth, y=bollard, z=stringBulbs, w=sconces
uniform vec2 uGroupDriveB; // x=atriumPendant, y=deckLantern

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;

void main() {
  vUv = uv;
  float groupId = aHaloMeta.x;
  float radius = aHaloMeta.y;
  vColorMix = aHaloMeta.z;
  float weight = aHaloMeta.w;

  float groupDrive = uGroupDriveA.x;
  if (groupId > 4.5) {
    groupDrive = uGroupDriveB.y;
  } else if (groupId > 3.5) {
    groupDrive = uGroupDriveB.x;
  } else if (groupId > 2.5) {
    groupDrive = uGroupDriveA.w;
  } else if (groupId > 1.5) {
    groupDrive = uGroupDriveA.z;
  } else if (groupId > 0.5) {
    groupDrive = uGroupDriveA.y;
  }

  vIntensity = groupDrive * weight;
  if (vIntensity <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  vec3 centerWorld = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 toCam = cameraPosition - centerWorld;
  float camDist = max(length(toCam), 0.001);
  vec3 viewDir = toCam / camDist;

  // Pull billboard slightly toward camera (6cm) so bulb/sconce mesh never self-occludes halo
  // while solid walls, roof, and trees still depth-occlude it accurately.
  vec3 billboardCenter = centerWorld + viewDir * min(0.075, camDist * 0.12);
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float effRadius = radius * (0.86 + 0.18 * clamp(groupDrive, 0.0, 1.4));

  vec3 worldPos = billboardCenter + (camRight * position.x + camUp * position.y) * effRadius;
  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`;

const SINGLE_PASS_HALO_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uWarmAmber;
uniform vec3 uFireAmber;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;

void main() {
  if (vIntensity <= 0.002) discard;
  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 >= 1.0) discard;

  // Dual-lobe optical bloom PSF: warm core + silky exponential outer halo with clean edge feather.
  float edgeFeather = smoothstep(1.0, 0.42, r2);
  float radial = (exp(-r2 * 6.8) * 0.62 + exp(-r2 * 2.35) * 0.38) * edgeFeather;
  float alpha = min(0.48, radial * vIntensity);
  if (alpha <= 0.001) discard;

  vec3 col = mix(uWarmAmber, uFireAmber, vColorMix);
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

interface SinglePassGlowHalos {
  readonly mesh: THREE.InstancedMesh;
  readonly uniforms: {
    readonly uWarmAmber: { value: THREE.Color };
    readonly uFireAmber: { value: THREE.Color };
    readonly uGroupDriveA: { value: THREE.Vector4 };
    readonly uGroupDriveB: { value: THREE.Vector2 };
  };
  dispose(): void;
}

function computeMeshWorldCenter(
  mesh: THREE.Mesh,
  target: THREE.Vector3,
): THREE.Vector3 {
  const geom = mesh.geometry;
  if (geom) {
    if (!geom.boundingBox) {
      geom.computeBoundingBox();
    }
    if (geom.boundingBox && !geom.boundingBox.isEmpty()) {
      geom.boundingBox.getCenter(target);
      target.applyMatrix4(mesh.matrixWorld);
      return target;
    }
  }
  return mesh.getWorldPosition(target);
}

function extractMergedBulbCentroids(
  mesh: THREE.Mesh,
  clusterRadiusMeters = 0.14,
): THREE.Vector3[] {
  const posAttr = mesh.geometry?.getAttribute('position');
  if (!posAttr || posAttr.count === 0) {
    return [computeMeshWorldCenter(mesh, new THREE.Vector3())];
  }

  const radiusSq = clusterRadiusMeters * clusterRadiusMeters;
  const mw = mesh.matrixWorld;
  const v = new THREE.Vector3();
  const clusters: Array<{
    sumX: number;
    sumY: number;
    sumZ: number;
    cx: number;
    cy: number;
    cz: number;
    count: number;
  }> = [];

  for (let i = 0; i < posAttr.count; i += 1) {
    v.fromBufferAttribute(posAttr, i).applyMatrix4(mw);
    let matched = false;
    for (let c = 0; c < clusters.length; c += 1) {
      const cl = clusters[c]!;
      const dx = v.x - cl.cx;
      const dy = v.y - cl.cy;
      const dz = v.z - cl.cz;
      if (dx * dx + dy * dy + dz * dz <= radiusSq) {
        cl.sumX += v.x;
        cl.sumY += v.y;
        cl.sumZ += v.z;
        cl.count += 1;
        const inv = 1 / cl.count;
        cl.cx = cl.sumX * inv;
        cl.cy = cl.sumY * inv;
        cl.cz = cl.sumZ * inv;
        matched = true;
        break;
      }
    }
    if (!matched) {
      clusters.push({
        sumX: v.x,
        sumY: v.y,
        sumZ: v.z,
        cx: v.x,
        cy: v.y,
        cz: v.z,
        count: 1,
      });
    }
  }

  return clusters.map((cl) => new THREE.Vector3(cl.cx, cl.cy, cl.cz));
}

/**
 * 1-draw-call GPU-billboarded radial Additive Glow Halo layer shown ONLY in single-pass
 * (Mobile/Eco) mode where `BloomEffect` is bypassed, restoring dreamy nighttime optical
 * halos around fireplace flames, bollards, Edison string bulbs, sconces & pendant/lantern.
 */
function createSinglePassGlowHalos(
  loadedCabin: LoadedCabin,
): SinglePassGlowHalos {
  loadedCabin.root.updateMatrixWorld(true);

  interface HaloSpec {
    readonly pos: THREE.Vector3;
    readonly groupId: number;
    readonly radius: number;
    readonly colorMix: number;
    readonly weight: number;
  }

  const specs: HaloSpec[] = [];

  // 0: Fireplace flames / hearth
  if (loadedCabin.emissives.flames.length > 0) {
    const p = computeMeshWorldCenter(
      loadedCabin.emissives.flames[0]!,
      new THREE.Vector3(),
    );
    p.x += 0.14;
    specs.push({ pos: p, groupId: 0, radius: 0.95, colorMix: 1.0, weight: 0.34 });
  } else {
    specs.push({
      pos: new THREE.Vector3(-3.50, 0.96, 0.50),
      groupId: 0,
      radius: 0.95,
      colorMix: 1.0,
      weight: 0.34,
    });
  }

  // 1: Garden bollards (8 exact contract positions; works whether merged or separate)
  if (loadedCabin.emissives.bollard.length > 1) {
    for (const bollardMesh of loadedCabin.emissives.bollard) {
      const p = computeMeshWorldCenter(bollardMesh, new THREE.Vector3());
      specs.push({ pos: p, groupId: 1, radius: 0.48, colorMix: 0.05, weight: 0.32 });
    }
  } else {
    for (const bollard of CABIN_ARCHITECTURE.gardenBollards) {
      specs.push({
        pos: new THREE.Vector3(bollard.position[0], bollard.lampY, bollard.position[2]),
        groupId: 1,
        radius: 0.48,
        colorMix: 0.05,
        weight: 0.32,
      });
    }
  }

  // 2: Edison ST58 string bulbs (~1.25x boosted scale & warmth for crisp Mobile Eco sparkle).
  // Supports both separate bulb nodes and batched single-mesh `Emissive_String_Bulb_Merged`.
  if (loadedCabin.emissives.stringBulbs.length === 1) {
    const mergedBulbCenters = extractMergedBulbCentroids(
      loadedCabin.emissives.stringBulbs[0]!,
      0.14,
    );
    for (const p of mergedBulbCenters) {
      specs.push({ pos: p, groupId: 2, radius: 0.40, colorMix: 0.18, weight: 0.28 });
    }
  } else {
    for (const bulbMesh of loadedCabin.emissives.stringBulbs) {
      const p = computeMeshWorldCenter(bulbMesh, new THREE.Vector3());
      specs.push({ pos: p, groupId: 2, radius: 0.40, colorMix: 0.18, weight: 0.28 });
    }
  }

  // 3: Architectural exterior up/down wall sconces
  if (loadedCabin.emissives.sconces.length >= 3) {
    for (const sconceMesh of loadedCabin.emissives.sconces) {
      const p = computeMeshWorldCenter(sconceMesh, new THREE.Vector3());
      specs.push({ pos: p, groupId: 3, radius: 0.56, colorMix: 0.05, weight: 0.24 });
    }
  } else {
    for (const pos of FALLBACK_SCONCE_POSITIONS) {
      specs.push({
        pos: new THREE.Vector3(pos[0], pos[1], pos[2] + 0.04),
        groupId: 3,
        radius: 0.56,
        colorMix: 0.05,
        weight: 0.24,
      });
    }
  }

  // 4: Atrium pendant chandelier
  if (loadedCabin.emissives.atriumPendant.length > 0) {
    const p = computeMeshWorldCenter(
      loadedCabin.emissives.atriumPendant[0]!,
      new THREE.Vector3(),
    );
    specs.push({ pos: p, groupId: 4, radius: 0.78, colorMix: 0.0, weight: 0.18 });
  }

  // 5: Deck hurricane lantern
  if (loadedCabin.emissives.deckLantern.length > 0) {
    const p = computeMeshWorldCenter(
      loadedCabin.emissives.deckLantern[0]!,
      new THREE.Vector3(),
    );
    specs.push({ pos: p, groupId: 5, radius: 0.38, colorMix: 0.22, weight: 0.24 });
  }

  const count = Math.max(1, specs.length);
  const quadGeo = new THREE.PlaneGeometry(1, 1);
  const metaArray = new Float32Array(count * 4);
  const metaAttr = new THREE.InstancedBufferAttribute(metaArray, 4);
  quadGeo.setAttribute('aHaloMeta', metaAttr);

  const uniforms = {
    uWarmAmber: { value: new THREE.Color('#ffbe66') },
    uFireAmber: { value: new THREE.Color('#ff7a29') },
    uGroupDriveA: { value: new THREE.Vector4(1, 1, 1, 1) },
    uGroupDriveB: { value: new THREE.Vector2(1, 1) },
  };

  const haloMat = new THREE.ShaderMaterial({
    name: 'Mat_SinglePass_Glow_Halos',
    vertexShader: SINGLE_PASS_HALO_VERTEX_SHADER,
    fragmentShader: SINGLE_PASS_HALO_FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: true,
  });

  const mesh = new THREE.InstancedMesh(quadGeo, haloMat, count);
  mesh.name = 'SinglePass_Glow_Halos';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  mesh.visible = false;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < specs.length; i += 1) {
    const s = specs[i]!;
    dummy.position.copy(s.pos);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    metaArray[i * 4] = s.groupId;
    metaArray[i * 4 + 1] = s.radius;
    metaArray[i * 4 + 2] = s.colorMix;
    metaArray[i * 4 + 3] = s.weight;
  }

  mesh.count = specs.length;
  mesh.instanceMatrix.needsUpdate = true;
  metaAttr.needsUpdate = true;

  return {
    mesh,
    uniforms,
    dispose: () => {
      quadGeo.dispose();
      haloMat.dispose();
    },
  };
}

interface StudyPcScreenBinding {
  readonly mesh: THREE.Mesh;
  readonly originalMaterial: THREE.Material | THREE.Material[];
  readonly clonedMaterial: THREE.MeshStandardMaterial;
}

interface StudyPcDashboards {
  update(
    params: LightingFrameParams,
    dt: number,
    weights: SeasonWeights,
  ): void;
  dispose(): void;
}

const SCREEN_WIDTH = 384;
const SCREEN_HEIGHT = 192;
const SCREEN_DESIGN_WIDTH = 512;
const SCREEN_DESIGN_HEIGHT = 256;
const SCREEN_SCALE = SCREEN_WIDTH / SCREEN_DESIGN_WIDTH;
const SCREEN_STAGGER_INTERVAL_SEC = 0.333; // Alternates L/R every ~333ms (~1.5Hz per monitor)
const SCREEN_REDUCED_MOTION_INTERVAL_SEC = 1.0;
const SCREEN_ISO_SKIP_DISTANCE = 16.0;

const PASS_SPARKLINE_BASE: readonly number[] = [
  0.64, 0.69, 0.72, 0.70, 0.76, 0.81, 0.79, 0.85, 0.88, 0.91, 0.93, 0.95,
];

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function describeWeatherCode(code?: number): string {
  if (code === undefined) return 'CRISP DUSK';
  if (code === 0) return 'CLEAR SKY';
  if (code <= 2) return 'PARTLY CLOUDY';
  if (code === 3) return 'OVERCAST';
  if (code === 45 || code === 48) return 'HARBOUR MIST';
  if (code >= 51 && code <= 57) return 'FINE DRIZZLE';
  if (code >= 61 && code <= 67) return 'STEADY RAIN';
  if (code >= 71 && code <= 77) return 'SNOW FLURRY';
  if (code >= 80 && code <= 82) return 'RAIN SHOWERS';
  if (code >= 95) return 'THUNDERSTORM';
  return 'NORDIC BREEZE';
}

function resolveSeasonDisplay(seasonValue: number): {
  readonly label: string;
  readonly accent: string;
  readonly bg: string;
} {
  const wrapped = ((seasonValue % 4) + 4) % 4;
  const idx = Math.round(wrapped) % 4;
  switch (idx) {
    case 0:
      return { label: 'SPRING', accent: '#f59ab8', bg: 'rgba(245, 154, 184, 0.16)' };
    case 1:
      return { label: 'SUMMER', accent: '#38bdf8', bg: 'rgba(56, 189, 248, 0.16)' };
    case 3:
      return { label: 'WINTER', accent: '#93c5fd', bg: 'rgba(147, 197, 253, 0.16)' };
    default:
      return { label: 'AUTUMN', accent: '#ff9f43', bg: 'rgba(255, 159, 67, 0.16)' };
  }
}

function createSafariSafeScreenTexture(
  canvas: HTMLCanvasElement,
  name: string,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.name = name;
  tex.flipY = false;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function bindLiveScreenMaterial(
  mesh: THREE.Mesh | null,
  tex: THREE.CanvasTexture,
  matName: string,
): StudyPcScreenBinding | null {
  if (!mesh) return null;
  const originalMaterial = mesh.material;
  const sourceMat = Array.isArray(originalMaterial)
    ? originalMaterial[0]
    : originalMaterial;

  const clonedMaterial =
    sourceMat instanceof THREE.MeshStandardMaterial
      ? sourceMat.clone()
      : new THREE.MeshStandardMaterial();

  clonedMaterial.name = matName;
  clonedMaterial.map = tex;
  clonedMaterial.emissiveMap = tex;
  clonedMaterial.color.setHex(0xffffff);
  clonedMaterial.emissive.setHex(0xffffff);
  clonedMaterial.roughness = 0.22;
  clonedMaterial.metalness = 0.04;
  // Monitor stays strictly below bloom threshold and tone-mapped so UI text stays razor-crisp.
  clonedMaterial.toneMapped = true;
  clonedMaterial.emissiveIntensity = 0.94;
  clonedMaterial.needsUpdate = true;

  mesh.material = clonedMaterial;
  return { mesh, originalMaterial, clonedMaterial };
}

function createStudyPcDashboards(loadedCabin: LoadedCabin): StudyPcDashboards {
  if (typeof document === 'undefined') {
    return {
      update: () => undefined,
      dispose: () => undefined,
    };
  }

  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = SCREEN_WIDTH;
  leftCanvas.height = SCREEN_HEIGHT;
  const leftCtx = leftCanvas.getContext('2d');

  const rightCanvas = document.createElement('canvas');
  rightCanvas.width = SCREEN_WIDTH;
  rightCanvas.height = SCREEN_HEIGHT;
  const rightCtx = rightCanvas.getContext('2d');
  const rightProgGrad = rightCtx
    ? (() => {
        const g = rightCtx.createLinearGradient(28, 179, 28 + 248, 179);
        g.addColorStop(0, '#2dd4bf');
        g.addColorStop(1, '#34d399');
        return g;
      })()
    : null;

  const leftTex = createSafariSafeScreenTexture(leftCanvas, 'PC_Dashboard_Left_Live');
  const rightTex = createSafariSafeScreenTexture(rightCanvas, 'PC_Dashboard_Right_Live');

  const leftBinding = bindLiveScreenMaterial(
    loadedCabin.propAnimNodes.pcScreenLeft,
    leftTex,
    'Mat_Emissive_PC_Screen_L__live',
  );
  const rightBinding = bindLiveScreenMaterial(
    loadedCabin.propAnimNodes.pcScreenRight,
    rightTex,
    'Mat_Emissive_PC_Screen_R__live',
  );

  // Pre-build Hong Kong time/date formatters once (zero per-frame Intl allocations).
  let hkTimeFormatter: Intl.DateTimeFormat | null = null;
  let hkDateFormatter: Intl.DateTimeFormat | null = null;
  try {
    hkTimeFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Hong_Kong',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    hkDateFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Hong_Kong',
      weekday: 'short',
      month: 'short',
      day: '2-digit',
    });
  } catch {
    hkTimeFormatter = null;
    hkDateFormatter = null;
  }

  const getHongKongClockStrings = (): {
    readonly hhmm: string;
    readonly ss: string;
    readonly dateStr: string;
  } => {
    const now = new Date();
    if (hkTimeFormatter && hkDateFormatter) {
      const formatted = hkTimeFormatter.format(now);
      const parts = formatted.split(':');
      if (parts.length >= 3) {
        return {
          hhmm: `${parts[0]}:${parts[1]}`,
          ss: parts[2]!,
          dateStr: hkDateFormatter.format(now).toUpperCase(),
        };
      }
    }
    // Manual UTC+8 fallback
    const utcMs = now.getTime() + 8 * 3600 * 1000;
    const hk = new Date(utcMs);
    const pad2 = (n: number): string => String(n).padStart(2, '0');
    return {
      hhmm: `${pad2(hk.getUTCHours())}:${pad2(hk.getUTCMinutes())}`,
      ss: pad2(hk.getUTCSeconds()),
      dateStr: `HKT · ${hk.getUTCFullYear()}-${pad2(hk.getUTCMonth() + 1)}-${pad2(hk.getUTCDate())}`,
    };
  };

  const drawLeftMonitor = (
    params: LightingFrameParams,
    weights: SeasonWeights,
  ): void => {
    if (!leftCtx) return;
    const ctx = leftCtx;
    ctx.setTransform(SCREEN_SCALE, 0, 0, SCREEN_SCALE, 0, 0);
    const w = SCREEN_DESIGN_WIDTH;
    const h = SCREEN_DESIGN_HEIGHT;
    const t = params.time;
    const day = clamp01(params.dayFactor);
    const dimmer = clamp01(params.mainLightDimmer);
    const hearth = clamp01(params.hearthIntensity);
    const seasonInfo = resolveSeasonDisplay(params.seasonValue);

    // Obsidian base + subtle architectural micro-grid (single batched stroke)
    ctx.fillStyle = '#0b0e14';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 180, 214, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = 32; gx < w; gx += 32) {
      ctx.moveTo(gx, 36);
      ctx.lineTo(gx, h);
    }
    ctx.stroke();

    // Header bar
    ctx.fillStyle = '#101520';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = 'rgba(148, 180, 214, 0.14)';
    ctx.fillRect(0, 34, w, 1);

    ctx.fillStyle = '#ff9f43';
    ctx.beginPath();
    ctx.arc(18, 17, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#eef3f9';
    ctx.fillText('CHILLPARK', 30, 21);

    ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#6e829c';
    ctx.fillText('// ATMOS OS', 112, 21);

    // Season badge pill
    drawRoundedRectPath(ctx, 356, 7, 74, 20, 6);
    ctx.fillStyle = seasonInfo.bg;
    ctx.fill();
    ctx.strokeStyle = seasonInfo.accent;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = seasonInfo.accent;
    ctx.textAlign = 'center';
    ctx.fillText(seasonInfo.label, 393, 20);

    // Day/Dusk/Dawn/Night badge
    const phaseStopKey =
      params.timePhase !== undefined
        ? evaluateTimePhaseAtmosphere(params.timePhase).stopKey
        : day > 0.5
          ? 'dawn'
          : 'blue_hour';
    const badgeLabel =
      params.timePhase !== undefined
        ? phaseStopKey === 'midnight'
          ? 'NIGHT'
          : phaseStopKey === 'dawn'
            ? day > 0.92 && Math.abs(wrapTimePhase(params.timePhase) - 0.68) < 0.07
              ? 'DAY'
              : 'DAWN'
            : phaseStopKey === 'dusk'
              ? 'SUNSET'
              : 'DUSK'
        : day > 0.5
          ? 'DAY'
          : 'DUSK';
    drawRoundedRectPath(ctx, 438, 7, 58, 20, 6);
    ctx.fillStyle = day > 0.5 ? 'rgba(56, 217, 217, 0.15)' : 'rgba(255, 174, 82, 0.14)';
    ctx.fill();
    ctx.fillStyle = day > 0.5 ? '#5ce1e6' : '#ffbe73';
    ctx.fillText(badgeLabel, 467, 20);
    ctx.textAlign = 'left';

    // Left panel: Live Radial Weather / Atmosphere Radar
    drawRoundedRectPath(ctx, 14, 44, 214, 198, 10);
    ctx.fillStyle = '#111622';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 180, 214, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#7e93ad';
    ctx.fillText('ATMOSPHERE RADAR', 26, 62);

    const cx = 121;
    const cy = 136;
    const maxR = 56;

    // Concentric radar rings
    for (let rIdx = 1; rIdx <= 3; rIdx += 1) {
      const r = (maxR * rIdx) / 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = rIdx === 3 ? 'rgba(56, 217, 217, 0.28)' : 'rgba(56, 217, 217, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Crosshairs
    ctx.strokeStyle = 'rgba(148, 180, 214, 0.12)';
    ctx.beginPath();
    ctx.moveTo(cx - maxR - 5, cy);
    ctx.lineTo(cx + maxR + 5, cy);
    ctx.moveTo(cx, cy - maxR - 5);
    ctx.lineTo(cx, cy + maxR + 5);
    ctx.stroke();

    // Animated radial sweep wedge
    const sweepAngle = (t * 0.95) % (Math.PI * 2);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, maxR, sweepAngle - 0.65, sweepAngle);
    ctx.closePath();
    ctx.fillStyle = 'rgba(56, 217, 217, 0.19)';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAngle) * maxR, cy + Math.sin(sweepAngle) * maxR);
    ctx.strokeStyle = '#4be3dd';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Radar atmospheric blips
    const blips: ReadonlyArray<readonly [number, number, string]> = [
      [0.62, 1.05, '#ffae52'],
      [0.44, 3.25, '#4be3dd'],
      [0.78, 5.10, seasonInfo.accent],
    ];
    for (const [normR, ang, col] of blips) {
      const bx = cx + Math.cos(ang) * maxR * normR;
      const by = cy + Math.sin(ang) * maxR * normR;
      const diff = Math.abs((((sweepAngle - ang) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
      const glow = diff < 0.9 ? 1.0 - diff / 0.9 : 0.25;
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.35 + 0.65 * glow;
      ctx.beginPath();
      ctx.arc(bx, by, 2.2 + glow * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Center pulsing beacon
    const centerPulse = 0.7 + 0.3 * Math.sin(t * 3.0);
    ctx.fillStyle = '#ffae52';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2 * centerPulse, 0, Math.PI * 2);
    ctx.fill();

    // Weather condition footer inside radar panel
    ctx.font = '700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#e5edf7';
    ctx.textAlign = 'center';
    ctx.fillText(describeWeatherCode(params.weatherCode), cx, 214);
    ctx.font = '500 9px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#6c809a';
    ctx.fillText('HK · 22.32°N 114.17°E', cx, 230);
    ctx.textAlign = 'left';

    // Right panel: Outdoor / Indoor Telemetry Bars
    drawRoundedRectPath(ctx, 238, 44, 260, 198, 10);
    ctx.fillStyle = '#111622';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 180, 214, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#7e93ad';
    ctx.fillText('CLIMATE TELEMETRY', 252, 62);

    const indoorTemp = 19.2 + hearth * 3.6 + dimmer * 0.8;
    const outdoorTemp =
      21.0 * weights.spring +
      30.0 * weights.summer +
      18.0 * weights.autumn +
      4.0 * weights.winter +
      (day - 0.35) * 1.4;
    const hearthStageLabel =
      params.hearthStage === 0 || hearth < 0.05
        ? 'OFF'
        : params.hearthStage === 1 || hearth < 0.68
          ? 'EMBERS'
          : 'ROARING';

    const bars: ReadonlyArray<{
      readonly label: string;
      readonly valueText: string;
      readonly ratio: number;
      readonly color: string;
    }> = [
      {
        label: 'INDOOR',
        valueText: `${indoorTemp.toFixed(1)}°C`,
        ratio: clamp01((indoorTemp - 14) / 14),
        color: '#ff9f43',
      },
      {
        label: 'OUTDOOR',
        valueText: `${outdoorTemp.toFixed(1)}°C`,
        ratio: clamp01((outdoorTemp + 2) / 36),
        color: '#38d9d9',
      },
      {
        label: 'HEARTH',
        valueText: hearthStageLabel,
        ratio: hearth,
        color: '#ff7b36',
      },
      {
        label: 'ILLUMINANCE',
        valueText: `${Math.round(dimmer * 100)}%`,
        ratio: dimmer,
        color: '#fbbf49',
      },
    ];

    const barX = 252;
    const barW = 232;
    let rowY = 82;
    for (const bar of bars) {
      ctx.font = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#9db0c7';
      ctx.fillText(bar.label, barX, rowY);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#eef3f9';
      ctx.fillText(bar.valueText, barX + barW, rowY);
      ctx.textAlign = 'left';

      // Track
      drawRoundedRectPath(ctx, barX, rowY + 6, barW, 8, 4);
      ctx.fillStyle = '#1b2434';
      ctx.fill();

      // Active fill
      const fillW = Math.max(4, Math.round(barW * bar.ratio));
      if (bar.ratio > 0.01) {
        drawRoundedRectPath(ctx, barX, rowY + 6, fillW, 8, 4);
        ctx.fillStyle = bar.color;
        ctx.fill();
      }

      // Dotted telemetry ticks
      ctx.fillStyle = 'rgba(11, 14, 20, 0.55)';
      for (let tx = barX + 16; tx < barX + barW - 4; tx += 16) {
        ctx.fillRect(tx, rowY + 6, 2, 8);
      }

      rowY += 32;
    }

    // Bottom status badges
    const vinylOn = params.vinylPlaying === true;
    const tubOn = params.terraceTubOn !== false;
    const statusY = 214;

    drawRoundedRectPath(ctx, 252, statusY, 110, 19, 5);
    ctx.fillStyle = vinylOn ? 'rgba(255, 174, 82, 0.16)' : 'rgba(148, 180, 214, 0.08)';
    ctx.fill();
    ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = vinylOn ? '#ffbe73' : '#6c809a';
    ctx.fillText(vinylOn ? '● VINYL PLAY' : '○ VINYL IDLE', 260, statusY + 12.5);

    drawRoundedRectPath(ctx, 372, statusY, 112, 19, 5);
    ctx.fillStyle = tubOn ? 'rgba(56, 217, 217, 0.16)' : 'rgba(148, 180, 214, 0.08)';
    ctx.fill();
    ctx.fillStyle = tubOn ? '#5ce1e6' : '#6c809a';
    ctx.fillText(tubOn ? '● TUB 40.5°C' : '○ TUB STANDBY', 380, statusY + 12.5);
  };

  const drawRightMonitor = (params: LightingFrameParams): void => {
    if (!rightCtx) return;
    const ctx = rightCtx;
    ctx.setTransform(SCREEN_SCALE, 0, 0, SCREEN_SCALE, 0, 0);
    const w = SCREEN_DESIGN_WIDTH;
    const h = SCREEN_DESIGN_HEIGHT;
    const t = params.time;

    ctx.fillStyle = '#0b0e14';
    ctx.fillRect(0, 0, w, h);

    // Header bar
    ctx.fillStyle = '#101520';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = 'rgba(148, 180, 214, 0.14)';
    ctx.fillRect(0, 34, w, 1);

    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.arc(18, 17, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#eef3f9';
    ctx.fillText('1TAKEPASS', 30, 21);

    ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#6e829c';
    ctx.fillText('// HK TELEMETRY', 114, 21);

    drawRoundedRectPath(ctx, 412, 7, 86, 20, 6);
    ctx.fillStyle = 'rgba(45, 212, 191, 0.14)';
    ctx.fill();
    ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#5eead4';
    ctx.textAlign = 'center';
    ctx.fillText('HKT · UTC+8', 455, 20);
    ctx.textAlign = 'left';

    // Top-Left Card: Live Hong Kong Clock (Asia/Hong_Kong HH:MM:SS)
    drawRoundedRectPath(ctx, 14, 44, 276, 100, 10);
    ctx.fillStyle = '#111622';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 180, 214, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const clock = getHongKongClockStrings();
    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#7e93ad';
    ctx.fillText('HONG KONG LOCAL TIME', 28, 63);

    // Live heartbeat dot
    ctx.fillStyle = Math.sin(t * 3.14) > 0 ? '#34d399' : '#1b4d3e';
    ctx.beginPath();
    ctx.arc(274, 59, 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 44px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#f3f7fc';
    ctx.fillText(clock.hhmm, 26, 113);
    const hhmmW = ctx.measureText(clock.hhmm).width;

    ctx.font = '700 26px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#ffb455';
    ctx.fillText(`:${clock.ss}`, 26 + hhmmW + 4, 113);

    ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#7e93ad';
    ctx.fillText(`${clock.dateStr}  ·  ASIA/HONG_KONG`, 28, 134);

    // Bottom-Left Card: 1TakePass Pass-Rate Progress Bar & Sparkline
    drawRoundedRectPath(ctx, 14, 152, 276, 90, 10);
    ctx.fillStyle = '#111622';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 180, 214, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const passRatePct = 94.6 + 0.3 * Math.sin(t * 0.4);
    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#7e93ad';
    ctx.fillText('1TAKEPASS READINESS', 28, 170);

    ctx.textAlign = 'right';
    ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#5eead4';
    ctx.fillText(`${passRatePct.toFixed(1)}%`, 276, 171);
    ctx.textAlign = 'left';

    // Progress bar
    const progX = 28;
    const progY = 179;
    const progW = 248;
    drawRoundedRectPath(ctx, progX, progY, progW, 7, 3.5);
    ctx.fillStyle = '#1b2434';
    ctx.fill();

    drawRoundedRectPath(ctx, progX, progY, Math.round(progW * (passRatePct / 100)), 7, 3.5);
    ctx.fillStyle = rightProgGrad ?? '#2dd4bf';
    ctx.fill();

    // Mini sparkline curve
    const sparkX = 28;
    const sparkY = 196;
    const sparkW = 248;
    const sparkH = 34;
    const count = PASS_SPARKLINE_BASE.length;
    const stepX = sparkW / (count - 1);

    ctx.beginPath();
    for (let i = 0; i < count; i += 1) {
      const baseVal = PASS_SPARKLINE_BASE[i]!;
      const val =
        i === count - 1
          ? clamp01(baseVal + 0.015 * Math.sin(t * 1.2))
          : baseVal;
      const px = sparkX + i * stepX;
      const py = sparkY + sparkH - (val - 0.55) / 0.45 * sparkH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#38d9d9';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Fill area under sparkline
    ctx.lineTo(sparkX + sparkW, sparkY + sparkH);
    ctx.lineTo(sparkX, sparkY + sparkH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(56, 217, 217, 0.14)';
    ctx.fill();

    // Highlight last data node
    const lastVal = clamp01(
      PASS_SPARKLINE_BASE[count - 1]! + 0.015 * Math.sin(t * 1.2),
    );
    const lastPy = sparkY + sparkH - ((lastVal - 0.55) / 0.45) * sparkH;
    ctx.fillStyle = '#ffbe73';
    ctx.beginPath();
    ctx.arc(sparkX + sparkW, lastPy, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Right Column Card: Cabin Active Lights Count & Fixture Matrix
    drawRoundedRectPath(ctx, 300, 44, 198, 198, 10);
    ctx.fillStyle = '#111622';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 180, 214, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const fixtures: ReadonlyArray<{
      readonly code: string;
      readonly on: boolean;
      readonly accent: string;
    }> = [
      { code: 'DIM', on: params.mainLightDimmer > 0.05, accent: '#ffbe73' },
      { code: 'HRT', on: params.fireplaceOn || params.hearthIntensity > 0.05, accent: '#ff7b36' },
      { code: 'PND', on: params.atriumPendantOn !== false, accent: '#ffd49b' },
      { code: 'DSK', on: params.deskLampOn, accent: '#ffbe73' },
      { code: 'BED', on: params.bedsideLampOn, accent: '#ffbe73' },
      { code: 'GRD', on: params.gardenLightsOn, accent: '#ffb455' },
      { code: 'STR', on: params.stringLightsOn !== false, accent: '#ffb455' },
      {
        code: 'HLO',
        on: (params.wellnessMirrorMode ?? 1) > 0,
        accent: params.wellnessMirrorMode === 2 ? '#93c5fd' : '#ffce92',
      },
      { code: 'TUB', on: params.terraceTubOn !== false, accent: '#5ce1e6' },
    ];

    let activeCount = 0;
    for (const f of fixtures) {
      if (f.on) activeCount += 1;
    }

    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#7e93ad';
    ctx.fillText('CABIN LIGHTING', 314, 63);

    const activeCountStr = String(activeCount).padStart(2, '0');
    ctx.font = '700 30px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#ffb455';
    ctx.fillText(activeCountStr, 314, 100);
    const countW = ctx.measureText(activeCountStr).width;

    ctx.font = '600 14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#6e829c';
    ctx.fillText(
      `/ ${String(fixtures.length).padStart(2, '0')} ON`,
      314 + countW + 8,
      98,
    );

    // 3x3 compact fixture LED grid
    const gridX = 314;
    const gridY = 114;
    const cellW = 54;
    const cellH = 26;
    const gapX = 5;
    const gapY = 6;
    for (let i = 0; i < fixtures.length; i += 1) {
      const f = fixtures[i]!;
      const col = i % 3;
      const row = Math.floor(i / 3);
      const cx0 = gridX + col * (cellW + gapX);
      const cy0 = gridY + row * (cellH + gapY);

      drawRoundedRectPath(ctx, cx0, cy0, cellW, cellH, 5);
      ctx.fillStyle = f.on ? 'rgba(255, 180, 85, 0.11)' : '#0d121c';
      ctx.fill();
      ctx.strokeStyle = f.on ? 'rgba(255, 180, 85, 0.32)' : 'rgba(148, 180, 214, 0.10)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = f.on ? f.accent : '#334155';
      ctx.beginPath();
      ctx.arc(cx0 + 11, cy0 + 13, 3.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = f.on ? '#e8eff7' : '#52647a';
      ctx.fillText(f.code, cx0 + 20, cy0 + 16.5);
    }

    // Bottom status bar (Espresso & Pill Tracker)
    const badgeY = 214;
    drawRoundedRectPath(ctx, 314, badgeY, 170, 19, 5);
    const brewLabel = params.espressoBrewing
      ? '● BREWING ESPRESSO'
      : params.espressoCupReady
        ? '● ESPRESSO READY'
        : params.pillTakenToday
          ? '● PILLS LOGGED ✓'
          : '○ ALL SYSTEMS NOMINAL';
    ctx.fillStyle = params.espressoBrewing
      ? 'rgba(56, 217, 217, 0.16)'
      : params.espressoCupReady || params.pillTakenToday
        ? 'rgba(52, 211, 153, 0.16)'
        : 'rgba(148, 180, 214, 0.08)';
    ctx.fill();
    ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = params.espressoBrewing
      ? '#5ce1e6'
      : params.espressoCupReady || params.pillTakenToday
        ? '#6ee7b7'
        : '#7e93ad';
    ctx.fillText(brewLabel, 322, badgeY + 12.5);
  };

  let initialized = false;
  let redrawAccum = 0;
  let nextSide: 0 | 1 = 0;
  let lastStateMask = -1;
  let pendingDirtyDraws = 0;

  const computeDashboardStateMask = (params: LightingFrameParams): number => {
    const seasonIdx = Math.round(((params.seasonValue % 4) + 4) % 4) % 4;
    const dayBit = params.dayFactor > 0.5 ? 1 : 0;
    const dimBit = params.mainLightDimmer > 0.05 ? 1 : 0;
    const hearthBit = params.fireplaceOn || params.hearthIntensity > 0.05 ? 1 : 0;
    const pendantBit = params.atriumPendantOn !== false ? 1 : 0;
    const deskBit = params.deskLampOn ? 1 : 0;
    const bedBit = params.bedsideLampOn ? 1 : 0;
    const gardenBit = params.gardenLightsOn ? 1 : 0;
    const stringBit = params.stringLightsOn !== false ? 1 : 0;
    const mirrorBits = (params.wellnessMirrorMode ?? 1) & 3;
    const tubBit = params.terraceTubOn !== false ? 1 : 0;
    const vinylBit = params.vinylPlaying ? 1 : 0;
    const brewBit = params.espressoBrewing ? 1 : 0;
    const cupBit = params.espressoCupReady ? 1 : 0;
    const pillBit = params.pillTakenToday ? 1 : 0;
    let phaseBits = 0;
    if (params.timePhase !== undefined && Number.isFinite(params.timePhase)) {
      const k = evaluateTimePhaseAtmosphere(params.timePhase).stopKey;
      phaseBits = k === 'midnight' ? 1 : k === 'dawn' ? 2 : k === 'dusk' ? 3 : 0;
    }
    return (
      seasonIdx |
      (dayBit << 2) |
      (dimBit << 3) |
      (hearthBit << 4) |
      (pendantBit << 5) |
      (deskBit << 6) |
      (bedBit << 7) |
      (gardenBit << 8) |
      (stringBit << 9) |
      (mirrorBits << 10) |
      (tubBit << 12) |
      (vinylBit << 13) |
      (brewBit << 14) |
      (cupBit << 15) |
      (pillBit << 16) |
      (phaseBits << 17)
    );
  };

  const update = (
    params: LightingFrameParams,
    dt: number,
    weights: SeasonWeights,
  ): void => {
    const day = clamp01(params.dayFactor);
    // Keep monitor emissive cleanly below bloom threshold (1.02) so text stays razor-crisp.
    const screenIntensity =
      THREE.MathUtils.lerp(0.94, 0.84, day) *
      (1.0 + 0.015 * Math.sin(params.time * 1.4));
    if (leftBinding) {
      leftBinding.clonedMaterial.emissiveIntensity = screenIntensity;
    }
    if (rightBinding) {
      rightBinding.clonedMaterial.emissiveIntensity = screenIntensity;
    }

    const stateMask = computeDashboardStateMask(params);

    if (!initialized) {
      initialized = true;
      lastStateMask = stateMask;
      drawLeftMonitor(params, weights);
      drawRightMonitor(params);
      leftTex.needsUpdate = true;
      rightTex.needsUpdate = true;
      return;
    }

    if (typeof document !== 'undefined' && document.hidden) {
      return;
    }

    const stateChanged = stateMask !== lastStateMask;
    if (stateChanged) {
      lastStateMask = stateMask;
      pendingDirtyDraws = 2;
    }

    const farIsometric =
      params.viewMode === 'isometric' &&
      params.cameraDistance !== undefined &&
      params.cameraDistance > SCREEN_ISO_SKIP_DISTANCE;

    if (farIsometric && pendingDirtyDraws === 0) {
      return;
    }

    const interval = params.reducedMotion
      ? SCREEN_REDUCED_MOTION_INTERVAL_SEC
      : SCREEN_STAGGER_INTERVAL_SEC;

    redrawAccum += Math.min(0.25, Math.max(0, dt));
    if (pendingDirtyDraws === 0 && redrawAccum < interval) return;
    if (pendingDirtyDraws > 0) {
      pendingDirtyDraws -= 1;
      redrawAccum = 0;
    } else {
      redrawAccum = redrawAccum % interval;
    }

    if (nextSide === 0) {
      drawLeftMonitor(params, weights);
      leftTex.needsUpdate = true;
      nextSide = 1;
    } else {
      drawRightMonitor(params);
      rightTex.needsUpdate = true;
      nextSide = 0;
    }
  };

  const dispose = (): void => {
    if (leftBinding) {
      leftBinding.clonedMaterial.map = null;
      leftBinding.clonedMaterial.emissiveMap = null;
      leftBinding.mesh.material = leftBinding.originalMaterial;
      leftBinding.clonedMaterial.dispose();
    }
    if (rightBinding) {
      rightBinding.clonedMaterial.map = null;
      rightBinding.clonedMaterial.emissiveMap = null;
      rightBinding.mesh.material = rightBinding.originalMaterial;
      rightBinding.clonedMaterial.dispose();
    }
    leftTex.dispose();
    rightTex.dispose();
  };

  return { update, dispose };
}

interface EmissiveMaterialEntry {
  readonly material: THREE.MeshStandardMaterial;
  readonly baseColor: THREE.Color;
  readonly offColor: THREE.Color;
  readonly baseEmissive: THREE.Color;
}

function collectEmissiveMaterials(
  loadedCabin: LoadedCabin,
): Record<EmissiveCategory, EmissiveMaterialEntry[]> {
  const result = {} as Record<EmissiveCategory, EmissiveMaterialEntry[]>;
  const categories = Object.keys(loadedCabin.emissives) as EmissiveCategory[];

  for (const cat of categories) {
    const seen = new Set<THREE.Material>();
    const entries: EmissiveMaterialEntry[] = [];
    for (const mesh of loadedCabin.emissives[cat]) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (seen.has(mat)) continue;
        seen.add(mat);
        if (mat instanceof THREE.MeshStandardMaterial) {
          // Disable per-material tone mapping ONLY on HDR bloom cores so intensities > 1.05
          // cleanly drive selective BloomEffect, while PC monitors stay tone-mapped & crisp.
          mat.toneMapped = cat === 'pcScreen';
          if (mat.transparent) {
            mat.forceSinglePass = true;
          }
          const baseColor = mat.color.clone();
          // Muted smoked-glass / frosted-diffuser tone when a fixture is switched OFF.
          const offColor =
            cat === 'atriumPendant'
              ? new THREE.Color('#4a4138')
              : cat === 'bedsideLamp' || cat === 'floorLamp' || cat === 'deskLamp'
                ? new THREE.Color('#463f38')
                : cat === 'stringBulbs'
                  ? new THREE.Color('#2b2724')
                  : cat === 'wellnessHalo'
                    ? new THREE.Color('#202328')
                    : cat === 'tubLed'
                      ? new THREE.Color('#182126')
                      : cat === 'stepLed'
                        ? new THREE.Color('#231d19')
                        : cat === 'hearth'
                          ? baseColor.clone()
                          : new THREE.Color('#1c1b1d');
          const baseEmissive = mat.emissive.clone();
          if (cat === 'atriumPendant') {
            baseEmissive.set('#ffd49b');
            mat.emissive.copy(baseEmissive);
          } else if (cat === 'stepLed') {
            // Crisp 2350K warm architectural amber for wide cantilevered entry step LED strips.
            baseEmissive.set('#ff9638');
            mat.emissive.copy(baseEmissive);
          } else if (cat === 'espressoLed') {
            baseEmissive.set('#ffae52');
            mat.emissive.copy(baseEmissive);
          } else if (cat === 'tubLed') {
            baseEmissive.set('#ffa94d');
            mat.emissive.copy(baseEmissive);
          } else if (cat === 'wellnessHalo') {
            baseEmissive.set('#ffce92');
            mat.emissive.copy(baseEmissive);
          } else if (cat === 'stringBulbs') {
            baseEmissive.set('#ffb455');
            mat.emissive.copy(baseEmissive);
          } else if (cat === 'mantelCandles') {
            baseEmissive.set('#ffaa48');
            mat.emissive.copy(baseEmissive);
          } else if (cat === 'sconces') {
            baseEmissive.set('#ffbe6b');
            mat.emissive.copy(baseEmissive);
          } else if (baseEmissive.r + baseEmissive.g + baseEmissive.b < 0.001) {
            baseEmissive.setHex(0xffb463);
            mat.emissive.copy(baseEmissive);
          } else if (cat === 'bollard') {
            // Subtle warm-white filament core so bollards read as jewel-like pinpoints under AgX bloom.
            baseEmissive.lerp(new THREE.Color('#fff2d6'), 0.28);
            mat.emissive.copy(baseEmissive);
          }
          entries.push({ material: mat, baseColor, offColor, baseEmissive });
        }
      }
    }
    result[cat] = entries;
  }

  return result;
}

function setCategoryIntensity(
  entries: readonly EmissiveMaterialEntry[] | undefined,
  intensity: number,
  activeRatio?: number,
): void {
  if (!entries || entries.length === 0) return;
  const clamped = Math.max(0, intensity);
  const ratio = activeRatio !== undefined ? clamp01(activeRatio) : null;
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i]!;
    entry.material.emissiveIntensity = clamped;
    if (ratio !== null && !entry.material.map && !entry.material.emissiveMap) {
      entry.material.color.copy(entry.offColor).lerp(entry.baseColor, ratio);
    }
  }
}

function setCategoryColorAndIntensity(
  entries: readonly EmissiveMaterialEntry[] | undefined,
  emissiveColor: THREE.Color,
  intensity: number,
  activeRatio?: number,
): void {
  if (!entries || entries.length === 0) return;
  const clamped = Math.max(0, intensity);
  const ratio = activeRatio !== undefined ? clamp01(activeRatio) : null;
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i]!;
    entry.material.emissive.copy(emissiveColor);
    entry.material.emissiveIntensity = clamped;
    if (ratio !== null && !entry.material.map && !entry.material.emissiveMap) {
      entry.material.color.copy(entry.offColor).lerp(emissiveColor, ratio);
    }
  }
}

export function createLightingRig(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  loadedCabin: LoadedCabin,
  options?: LightingRigOptions,
): LightingRig {
  const initialIsMobileOpt = options?.isMobile ?? false;
  const initialQualityModeOpt: 'eco' | 'ultra' =
    options?.qualityMode ?? (initialIsMobileOpt ? 'eco' : 'ultra');
  const initialSinglePassOpt =
    options?.singlePass ?? initialQualityModeOpt === 'eco';

  const group = new THREE.Group();
  group.name = 'Cabin_Lighting_Rig';
  scene.add(group);

  // Configure renderer shadow map (modern PCFShadowMap in Three.js 0.187.0) with smart on-demand updates.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  // --- 1. PMREM IBL Environment (RoomEnvironment) ---
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const roomEnvironment = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
  roomEnvironment.dispose();
  pmremGenerator.dispose();

  scene.environment = envRenderTarget.texture;
  scene.environmentIntensity = 0.16;
  scene.background = null;

  // --- 1b. Subtle Color-Synced Atmospheric Distance Haze (THREE.FogExp2) ---
  // Gently melts outer bamboo, distant pines & estate edges into the Kyoto horizon mist
  // while leaving close/mid foreground blacks and architectural contrast crisp.
  const sceneFog = new THREE.FogExp2(0x1f2b40, 0.0050);
  scene.fog = sceneFog;

  // --- 2. True 3D World-Space Kyoto Twilight Sky Dome (`SphereGeometry(185, 24, 14), THREE.BackSide`) ---
  const skySunDirNight = new THREE.Vector3(-0.74, 0.068, -0.669).normalize();
  const skySunDirDay = new THREE.Vector3(-0.66, 0.24, -0.712).normalize();
  const skySunDirMidnight = new THREE.Vector3(0.0, -0.34, -0.94).normalize();
  const skySunDirDawn = new THREE.Vector3(0.76, 0.14, -0.635).normalize();
  const skySunDirNoon = new THREE.Vector3(-0.28, 0.44, -0.852).normalize();
  const skySunDirDusk = new THREE.Vector3(-0.78, 0.105, -0.616).normalize();

  const skyMoonDir = new THREE.Vector3(0.46, 0.27, -0.846).normalize();
  const skyMoonDirMidnight = new THREE.Vector3(0.14, 0.42, -0.896).normalize();
  const skyMoonDirDawn = new THREE.Vector3(-0.62, 0.18, -0.765).normalize();
  const skyMoonDirDusk = new THREE.Vector3(0.66, 0.14, -0.738).normalize();

  const backdropUniforms = {
    uZenithColor: { value: new THREE.Color('#0d172c') },
    uMidColor: { value: new THREE.Color('#21314d') },
    uHorizonColor: { value: new THREE.Color('#2c3952') },
    uSunGlowColor: { value: new THREE.Color('#c67b4e') },
    uMountainNear: { value: new THREE.Color('#0c1522') },
    uMountainMid: { value: new THREE.Color('#18263a') },
    uMountainFar: { value: new THREE.Color('#293a52') },
    uNadirColor: { value: new THREE.Color('#070d17') },
    uMoonTint: { value: new THREE.Color('#c8daf5') },
    uSunDir: { value: skySunDirNight.clone() },
    uMoonDir: { value: skyMoonDir.clone() },
    uSunGlowStrength: { value: 1.0 },
    uMoonStrength: { value: 0.88 },
    uStarVisibility: { value: 0.78 },
    uDayFactor: { value: 0.0 },
    uTime: { value: 0.0 },
  };

  const backdropGeo = new THREE.SphereGeometry(185, 24, 14);
  const backdropMat = new THREE.ShaderMaterial({
    name: 'Mat_Backdrop_Void',
    vertexShader: SKY_DOME_VERTEX_SHADER,
    fragmentShader: enhanceKyotoSkyFragmentShader(SKY_DOME_FRAGMENT_SHADER),
    uniforms: backdropUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: true,
    fog: false,
    toneMapped: true,
  });
  const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
  backdropMesh.name = 'Backdrop_Void';
  backdropMesh.frustumCulled = false;
  backdropMesh.renderOrder = -1000;
  backdropMesh.castShadow = false;
  backdropMesh.receiveShadow = false;
  group.add(backdropMesh);

  // --- 3. True Three-Point Blue-Hour Key / Moonlit Rim / Cobalt-Moss Hemisphere Rig (ONLY 1 Shadow Light!) ---
  const keyLight = new THREE.DirectionalLight(0x98b8ea, 0.58);
  keyLight.name = 'Light_Key_Directional';
  keyLight.position.set(-13.8, 16.2, 11.4);
  keyLight.target.position.set(0.0, 1.4, 0.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -17.5;
  keyLight.shadow.camera.right = 17.5;
  keyLight.shadow.camera.top = 17.5;
  keyLight.shadow.camera.bottom = -17.5;
  keyLight.shadow.camera.near = 4.0;
  keyLight.shadow.camera.far = 52.0;
  keyLight.shadow.bias = -0.00075;
  keyLight.shadow.normalBias = 0.052;
  keyLight.shadow.radius = 2.6;
  group.add(keyLight);
  group.add(keyLight.target);

  const rimLight = new THREE.DirectionalLight(0xa8bedc, 0.58);
  rimLight.name = 'Light_Rim_Directional';
  rimLight.position.set(-14.8, 9.2, -12.6);
  rimLight.target.position.set(0.0, 2.0, 0.0);
  rimLight.castShadow = false;
  group.add(rimLight);
  group.add(rimLight.target);

  const hemiLight = new THREE.HemisphereLight(0x203559, 0x0d1510, 0.16);
  hemiLight.name = 'Light_Hemisphere_Fill';
  group.add(hemiLight);

  // --- 4. Dynamic PointLight Budget (ZERO PointLight Shadows! Real GLSL NUM_POINT_LIGHTS reduction) ---
  // Ultra (Desktop): 3 core PointLights (`hearthLight`, `livingStudyLight`, `loftLight`).
  // Eco (Mobile default): 1 core PointLight (`hearthLight` ONLY — `livingStudyLight` & `loftLight` detached from scene graph).
  // (a) Living hearth flickering 1950K firelight (always attached; broadened gently in 1-light Eco mode)
  const hearthLight = new THREE.PointLight(0xff6616, 8.2, 9.6, 2);
  hearthLight.name = 'Light_Interior_Hearth';
  hearthLight.position.set(-3.22, 1.04, 0.50);
  hearthLight.castShadow = false;
  group.add(hearthLight);

  // (b) Living/Study/Wellness warm 2450K molten honey-gold interior fill (attached ONLY in Ultra 3-light mode)
  const livingStudyLight = new THREE.PointLight(0xff9e44, 8.8, 14.8, 2);
  livingStudyLight.name = 'Light_Interior_LivingStudy';
  livingStudyLight.position.set(0.55, 2.55, 0.18);
  livingStudyLight.castShadow = false;

  // (c) Loft 2550K bedside/loft warm honey-gold interior fill (attached ONLY in Ultra 3-light mode)
  const loftLight = new THREE.PointLight(0xffa64d, 8.0, 12.0, 2);
  loftLight.name = 'Light_Interior_Loft';
  loftLight.position.set(2.15, 4.48, -1.25);
  loftLight.castShadow = false;

  // --- 5. Garden Bollard Additive Light Pools (1-draw-call InstancedMesh across all 8 bollards!) ---
  const bollardPoolTex = createBollardPoolTexture();
  const bollardPoolGeo = new THREE.PlaneGeometry(1.85, 1.85);
  const bollardPoolMat = new THREE.MeshBasicMaterial({
    name: 'Mat_Bollard_Light_Pool',
    map: bollardPoolTex,
    color: new THREE.Color('#ffbe74'),
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    toneMapped: false,
  });

  const bollardSpecs = CABIN_ARCHITECTURE.gardenBollards;
  const bollardPoolsCount = Math.max(1, bollardSpecs.length);
  const bollardPoolsMesh = new THREE.InstancedMesh(
    bollardPoolGeo,
    bollardPoolMat,
    bollardPoolsCount,
  );
  bollardPoolsMesh.name = 'Garden_Bollard_Pools';
  bollardPoolsMesh.castShadow = false;
  bollardPoolsMesh.receiveShadow = false;
  bollardPoolsMesh.frustumCulled = false;
  bollardPoolsMesh.renderOrder = 2;
  bollardPoolsMesh.count = bollardSpecs.length;

  const bollardPoolDummy = new THREE.Object3D();
  bollardPoolDummy.rotation.set(-Math.PI * 0.5, 0, 0);
  for (let i = 0; i < bollardSpecs.length; i += 1) {
    const bollard = bollardSpecs[i]!;
    bollardPoolDummy.position.set(
      bollard.position[0],
      bollard.position[1] + 0.045,
      bollard.position[2],
    );
    bollardPoolDummy.scale.set(1, 1, 1);
    bollardPoolDummy.updateMatrix();
    bollardPoolsMesh.setMatrixAt(i, bollardPoolDummy.matrix);
  }
  bollardPoolsMesh.instanceMatrix.needsUpdate = true;
  group.add(bollardPoolsMesh);

  // --- 6. Plinth Base Soft Contact Shadow Plane (`Y = -0.955`, 1-instance InstancedMesh shares basic+instancing program) ---
  const contactShadowTex = createPlinthContactShadowTexture();
  const contactShadowGeo = new THREE.PlaneGeometry(23.5, 22.5);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    name: 'Mat_Plinth_Contact_Shadow',
    map: contactShadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    fog: false,
  });
  const contactShadowMesh = new THREE.InstancedMesh(
    contactShadowGeo,
    contactShadowMat,
    1,
  );
  contactShadowMesh.name = 'Plinth_Contact_Shadow';
  contactShadowMesh.castShadow = false;
  contactShadowMesh.receiveShadow = false;
  contactShadowMesh.frustumCulled = false;
  contactShadowMesh.renderOrder = -10;
  // Buried at Y = -0.955 completely underneath the 36m x 34m Japan Sanctuary ground plinth;
  // zero pixels visible from any aerial camera (y >= 0.90m). Keep hidden to save 1 steady draw call.
  contactShadowMesh.visible = false;
  bollardPoolDummy.position.set(0, -0.955, 0);
  bollardPoolDummy.rotation.set(-Math.PI * 0.5, 0, 0);
  bollardPoolDummy.scale.set(1, 1, 1);
  bollardPoolDummy.updateMatrix();
  contactShadowMesh.setMatrixAt(0, bollardPoolDummy.matrix);
  contactShadowMesh.instanceMatrix.needsUpdate = true;
  group.add(contactShadowMesh);

  // --- 7. Live Staggered 3Hz Study PC Dual Dashboards, Mirror IBL Default & Categorized HDR Emissives ---
  for (const mirrorMesh of loadedCabin.mirrorMeshes) {
    const mats = Array.isArray(mirrorMesh.material)
      ? mirrorMesh.material
      : [mirrorMesh.material];
    for (const mat of mats) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.metalness = 0.94;
        mat.roughness = 0.05;
        mat.envMapIntensity = 1.58;
      }
    }
  }
  const studyPcDashboards = createStudyPcDashboards(loadedCabin);
  const emissiveMaterials = collectEmissiveMaterials(loadedCabin);

  // --- 8. Single-InstancedMesh Soft Volumetric Soffit & Sconce Mist Cones ---
  const volumetricCones = createVolumetricLightCones(loadedCabin);
  group.add(volumetricCones.mesh);

  // --- 9. Single-Pass 1-Draw-Call Radial Additive Glow Halos (visible ONLY when singlePass === true) ---
  const glowHalos = createSinglePassGlowHalos(loadedCabin);
  group.add(glowHalos.mesh);

  // --- Pre-allocated 4-Season Kyoto Twilight & Daylight Sky Palettes (zero per-frame allocations!) ---
  const nightSkyPalettes: Record<'spring' | 'summer' | 'autumn' | 'winter', SkyDomePalette> = {
    spring: {
      zenith: new THREE.Color('#14142b'),
      midSky: new THREE.Color('#2b2948'),
      horizon: new THREE.Color('#4c425e'),
      sunGlow: new THREE.Color('#c97f8d'),
      mountainNear: new THREE.Color('#151929'),
      mountainMid: new THREE.Color('#272b44'),
      mountainFar: new THREE.Color('#3d3b57'),
      nadir: new THREE.Color('#0b0d1a'),
      moonTint: new THREE.Color('#e2d6f0'),
    },
    summer: {
      zenith: new THREE.Color('#071124'),
      midSky: new THREE.Color('#132642'),
      horizon: new THREE.Color('#26415f'),
      sunGlow: new THREE.Color('#4d7ea8'),
      mountainNear: new THREE.Color('#0a1724'),
      mountainMid: new THREE.Color('#152a3f'),
      mountainFar: new THREE.Color('#223b57'),
      nadir: new THREE.Color('#060d18'),
      moonTint: new THREE.Color('#b8d8f8'),
    },
    autumn: {
      zenith: new THREE.Color('#0d172c'),
      midSky: new THREE.Color('#21314d'),
      horizon: new THREE.Color('#2c3952'),
      sunGlow: new THREE.Color('#c67b4e'),
      mountainNear: new THREE.Color('#0c1522'),
      mountainMid: new THREE.Color('#18263a'),
      mountainFar: new THREE.Color('#293a52'),
      nadir: new THREE.Color('#070d17'),
      moonTint: new THREE.Color('#c8daf5'),
    },
    winter: {
      zenith: new THREE.Color('#0a1a36'),
      midSky: new THREE.Color('#1c3557'),
      horizon: new THREE.Color('#455e7d'),
      sunGlow: new THREE.Color('#8fb4d9'),
      mountainNear: new THREE.Color('#112136'),
      mountainMid: new THREE.Color('#243b57'),
      mountainFar: new THREE.Color('#3a5473'),
      nadir: new THREE.Color('#0a1424'),
      moonTint: new THREE.Color('#e2eeff'),
    },
  };

  const daySkyPalettes: Record<'spring' | 'summer' | 'autumn' | 'winter', SkyDomePalette> = {
    spring: {
      zenith: new THREE.Color('#2462b0'),
      midSky: new THREE.Color('#68a4dc'),
      horizon: new THREE.Color('#d8dce4'),
      sunGlow: new THREE.Color('#f7d8c2'),
      mountainNear: new THREE.Color('#3c595c'),
      mountainMid: new THREE.Color('#6a8ca6'),
      mountainFar: new THREE.Color('#a4bfd4'),
      nadir: new THREE.Color('#5a7585'),
      moonTint: new THREE.Color('#fff8f2'),
    },
    summer: {
      zenith: new THREE.Color('#1958ad'),
      midSky: new THREE.Color('#5298de'),
      horizon: new THREE.Color('#c4dceb'),
      sunGlow: new THREE.Color('#f5e5c2'),
      mountainNear: new THREE.Color('#305454'),
      mountainMid: new THREE.Color('#5c86a4'),
      mountainFar: new THREE.Color('#92b6d1'),
      nadir: new THREE.Color('#4c7085'),
      moonTint: new THREE.Color('#ffffff'),
    },
    autumn: {
      zenith: new THREE.Color('#1b5fc0'),
      midSky: new THREE.Color('#5c9ee0'),
      horizon: new THREE.Color('#eedcc0'),
      sunGlow: new THREE.Color('#ffc673'),
      mountainNear: new THREE.Color('#2c474a'),
      mountainMid: new THREE.Color('#567994'),
      mountainFar: new THREE.Color('#8baac4'),
      nadir: new THREE.Color('#4d6a78'),
      moonTint: new THREE.Color('#fff6e8'),
    },
    winter: {
      zenith: new THREE.Color('#25589e'),
      midSky: new THREE.Color('#6c9ed1'),
      horizon: new THREE.Color('#cddbe8'),
      sunGlow: new THREE.Color('#ebe4d4'),
      mountainNear: new THREE.Color('#3f576e'),
      mountainMid: new THREE.Color('#6e8ba6'),
      mountainFar: new THREE.Color('#a6bdd4'),
      nadir: new THREE.Color('#586f85'),
      moonTint: new THREE.Color('#f0f6ff'),
    },
  };

  // Distinct Kyoto Diurnal Mood Palettes (`0.28` 夜 Midnight, `0.56` 曉 Dawn, `0.84` 夕 Golden Dusk)
  // (`0.06` 宵 Blue Hour & `0.68` Noon inherit the 4-season palettes above directly!)
  const midnightSkyPalette: SkyDomePalette = {
    zenith: new THREE.Color('#040814'),
    midSky: new THREE.Color('#0b1428'),
    horizon: new THREE.Color('#142138'),
    sunGlow: new THREE.Color('#1c2b48'),
    mountainNear: new THREE.Color('#060c16'),
    mountainMid: new THREE.Color('#0d1828'),
    mountainFar: new THREE.Color('#16253b'),
    nadir: new THREE.Color('#03060d'),
    moonTint: new THREE.Color('#dcebff'),
  };

  const dawnSkyPalette: SkyDomePalette = {
    zenith: new THREE.Color('#20569e'),
    midSky: new THREE.Color('#7d8eb8'),
    horizon: new THREE.Color('#e8baa8'),
    sunGlow: new THREE.Color('#ffb98a'),
    mountainNear: new THREE.Color('#2f3f4e'),
    mountainMid: new THREE.Color('#5b6d88'),
    mountainFar: new THREE.Color('#999db6'),
    nadir: new THREE.Color('#4a5a6e'),
    moonTint: new THREE.Color('#fff2e8'),
  };

  const duskSkyPalette: SkyDomePalette = {
    zenith: new THREE.Color('#182b59'),
    midSky: new THREE.Color('#5a4366'),
    horizon: new THREE.Color('#d97d4a'),
    sunGlow: new THREE.Color('#ff963c'),
    mountainNear: new THREE.Color('#1a1826'),
    mountainMid: new THREE.Color('#372b40'),
    mountainFar: new THREE.Color('#6d4b57'),
    nadir: new THREE.Color('#191421'),
    moonTint: new THREE.Color('#f5dcc4'),
  };

  // Directional key light colors: Silvery cool-blue moonlight vs Kyoto dawn/day/sunset sun
  const keyColorMidnight = new THREE.Color('#8cb6f5');
  const keyColorDawn = new THREE.Color('#ffd2b0');
  const keyColorDusk = new THREE.Color('#ffaa5c');

  const keyPosMidnight = new THREE.Vector3(9.5, 19.5, 12.5);
  const keyPosDawn = new THREE.Vector3(16.5, 10.8, 11.2);
  const keyPosDusk = new THREE.Vector3(-18.2, 9.6, 10.4);

  const rimColorMidnight = new THREE.Color('#8db8f2');
  const rimColorDawn = new THREE.Color('#e8c4c0');
  const rimColorDusk = new THREE.Color('#e09674');

  const hemiSkyMidnight = new THREE.Color('#122244');
  const hemiSkyDawn = new THREE.Color('#d9c4d0');
  const hemiSkyDusk = new THREE.Color('#9a6868');
  const hemiGroundMidnight = new THREE.Color('#070d0c');
  const hemiGroundDawn = new THREE.Color('#36383a');
  const hemiGroundDusk = new THREE.Color('#261d1c');

  // Directional key light colors: Silvery cool-blue moonlight vs Kyoto golden/crisp morning sun
  const keyNightSpring = new THREE.Color('#9eb7eb');
  const keyNightSummer = new THREE.Color('#8cb4ed');
  const keyNightAutumn = new THREE.Color('#98b8ea');
  const keyNightWinter = new THREE.Color('#b2d2fa');

  const keyDaySpring = new THREE.Color('#fff2e2'); // ~5200K morning sun
  const keyDaySummer = new THREE.Color('#fff8ef'); // ~5600K crisp daylight
  const keyDayAutumn = new THREE.Color('#ffd096'); // ~3800K Kyoto golden morning sun
  const keyDayWinter = new THREE.Color('#e2efff'); // ~6500K crisp winter sun

  const keyPosNight = new THREE.Vector3(-13.8, 16.2, 11.4);
  const keyPosDaySpring = new THREE.Vector3(-12.6, 17.0, 13.2);
  const keyPosDaySummer = new THREE.Vector3(-11.5, 19.2, 13.6);
  const keyPosDayAutumn = new THREE.Vector3(-15.8, 12.2, 12.2);
  const keyPosDayWinter = new THREE.Vector3(-13.4, 12.8, 14.5);

  // Rim & Hemisphere seasonal colors calibrated to blue-hour chiaroscuro
  const rimNightSpring = new THREE.Color('#b6b8e6');
  const rimNightSummer = new THREE.Color('#88b2eb');
  const rimNightAutumn = new THREE.Color('#a8bedc');
  const rimNightWinter = new THREE.Color('#c4dcf8');

  const rimDaySpring = new THREE.Color('#cde0f4');
  const rimDaySummer = new THREE.Color('#bddaf7');
  const rimDayAutumn = new THREE.Color('#e8cca8');
  const rimDayWinter = new THREE.Color('#d2e4f8');

  const hemiSkyNightSpring = new THREE.Color('#263056');
  const hemiSkyNightSummer = new THREE.Color('#1a3056');
  const hemiSkyNightAutumn = new THREE.Color('#203559');
  const hemiSkyNightWinter = new THREE.Color('#28426a');
  const hemiGroundNightForest = new THREE.Color('#0d1510');
  const hemiGroundNightWinter = new THREE.Color('#111a24');

  const hemiSkyDaySpring = new THREE.Color('#b7d0ea');
  const hemiSkyDaySummer = new THREE.Color('#a8ccf0');
  const hemiSkyDayAutumn = new THREE.Color('#d8c0a6');
  const hemiSkyDayWinter = new THREE.Color('#c6dbf0');
  const hemiGroundDayForest = new THREE.Color('#343d2f');
  const hemiGroundDayWinter = new THREE.Color('#4d5c6c');

  const hearthEmberDeep = new THREE.Color('#ff4d12');
  const hearthCoreWarm = new THREE.Color('#ff6616');
  const hearthCoreHot = new THREE.Color('#ff9836');

  // Pre-allocated v2 emissive colors (zero per-frame allocations)
  const espressoIdleColor = new THREE.Color('#ffae52');
  const espressoBrewCyan = new THREE.Color('#4be8dc');
  const espressoReadyColor = new THREE.Color('#84df8e');
  const wellnessWarmColor = new THREE.Color('#ffce92');
  const wellnessDaylightColor = new THREE.Color('#e6f2ff');
  const pillPendingColor = new THREE.Color('#34ebdc');
  const pillTakenColor = new THREE.Color('#5be89d');

  // Reusable scratch objects (zero GC pressure per frame)
  const tmpColorA = new THREE.Color();
  const tmpColorB = new THREE.Color();
  const tmpColorC = new THREE.Color();
  const tmpColorD = new THREE.Color();
  const tmpVecA = new THREE.Vector3();
  const tmpVecB = new THREE.Vector3();
  const seasonWeightsScratch: SeasonWeights = {
    spring: 0,
    summer: 0,
    autumn: 1,
    winter: 0,
  };
  const moodWeightsScratch: TimePhaseMoodWeights = {
    blueHour: 1,
    midnight: 0,
    dawn: 0,
    noon: 0,
    dusk: 0,
  };

  // Quality, render mode, perf tier & smart on-demand shadow update tracking state
  let currentIsMobile = initialIsMobileOpt;
  let currentQualityMode: 'eco' | 'ultra' = initialQualityModeOpt;
  let currentSinglePass = initialSinglePassOpt;
  let currentPerfTier: LightingPerfTier = initialIsMobileOpt ? 'balanced' : 'high';
  let activePointLightCount = 1;
  let initialized = false;
  let lastTime = 0;
  let deskFactor = 1.0;
  let bedsideFactor = 1.0;
  let bollardFactor = 1.0;
  let atriumPendantFactor = 1.0;
  let tubFactor = 1.0;
  let stringLightsFactor = 1.0;
  let wellnessHaloFactor = 1.0;
  let wellnessHaloCoolMix = 0.0;

  // Smart on-demand shadow map state (zero periodic steady-state shadow spikes)
  let shadowBootFramesRemaining = 1;
  let lastShadowEnabled = renderer.shadowMap.enabled;
  let lastCanvasWidth = renderer.domElement.width;
  let lastCanvasHeight = renderer.domElement.height;
  const lastShadowKeyPos = new THREE.Vector3(NaN, NaN, NaN);
  let lastShadowSeason = NaN;
  let lastShadowDay = NaN;
  let lastShadowQuantizedPhase = -1;
  let lastShadowCutaway = NaN;
  let lastShadowBlinds = NaN;
  let lastFrontDoorOpen: boolean | undefined = undefined;
  let lastPatioDoorOpen: boolean | undefined = undefined;

  // Direct 3D transform trackers so animated doors, blinds & cutaway roof refresh shadows
  // accurately even when callers do not pass door booleans on LightingFrameParams.
  const frontDoorNode = loadedCabin.props.Prop_Front_Door ?? null;
  const patioDoorNode = loadedCabin.props.Prop_Patio_Door ?? null;
  const roofDetachableGroup = loadedCabin.groups.Roof_Detachable ?? null;
  const roofBasePosY = roofDetachableGroup ? roofDetachableGroup.position.y : 0;
  let smoothedCutaway = 0;
  const detachedSoffitMeshes: THREE.Mesh[] = [];
  if (roofDetachableGroup) {
    for (let i = 0; i < loadedCabin.emissives.soffit.length; i += 1) {
      const mesh = loadedCabin.emissives.soffit[i]!;
      let cur: THREE.Object3D | null = mesh;
      let insideRoof = false;
      while (cur) {
        if (cur === roofDetachableGroup) {
          insideRoof = true;
          break;
        }
        cur = cur.parent;
      }
      if (!insideRoof) {
        detachedSoffitMeshes.push(mesh);
      }
    }
  }
  const firstBlindSlat = loadedCabin.propAnimNodes.blindSlats[0] ?? null;
  let lastFrontDoorRotY = frontDoorNode ? frontDoorNode.rotation.y : 0;
  let lastPatioDoorPosX = patioDoorNode ? patioDoorNode.position.x : 0;
  let lastRoofPosY = roofDetachableGroup ? roofDetachableGroup.position.y : 0;
  let lastRoofVisible = roofDetachableGroup ? roofDetachableGroup.visible : true;
  let lastBlindSlatRotX = firstBlindSlat ? firstBlindSlat.rotation.x : 0;

  // Fallback prefers-reduced-motion observer when params.reducedMotion is omitted.
  let systemReducedMotion = false;
  let reducedMotionMql: MediaQueryList | null = null;
  const onReducedMotionChange = (event: MediaQueryListEvent): void => {
    systemReducedMotion = event.matches;
  };
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      reducedMotionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
      systemReducedMotion = reducedMotionMql.matches;
      reducedMotionMql.addEventListener?.('change', onReducedMotionChange);
    } catch {
      reducedMotionMql = null;
    }
  }

  const requestShadowUpdate = (): void => {
    shadowBootFramesRemaining = Math.max(shadowBootFramesRemaining, 1);
    if (renderer.shadowMap.enabled) {
      renderer.shadowMap.needsUpdate = true;
    }
  };

  const applyPointLightBudget = (): void => {
    const useThreeLights = currentQualityMode === 'ultra';
    if (useThreeLights) {
      if (livingStudyLight.parent !== group) {
        group.add(livingStudyLight);
      }
      if (loftLight.parent !== group) {
        group.add(loftLight);
      }
      hearthLight.distance = 9.4;
      activePointLightCount = 3;
    } else {
      if (livingStudyLight.parent === group) {
        group.remove(livingStudyLight);
      }
      if (loftLight.parent === group) {
        group.remove(loftLight);
      }
      hearthLight.distance = 13.5;
      activePointLightCount = 1;
    }
  };

  const applyEmissiveToneMappingMode = (): void => {
    const categories = Object.keys(emissiveMaterials) as EmissiveCategory[];
    for (let c = 0; c < categories.length; c += 1) {
      const cat = categories[c]!;
      const targetToneMapped = currentSinglePass ? true : cat === 'pcScreen';
      const entries = emissiveMaterials[cat];
      for (let i = 0; i < entries.length; i += 1) {
        const mat = entries[i]!.material;
        if (mat.toneMapped !== targetToneMapped) {
          mat.toneMapped = targetToneMapped;
          mat.needsUpdate = true;
        }
      }
    }
    if (bollardPoolMat.toneMapped !== currentSinglePass) {
      bollardPoolMat.toneMapped = currentSinglePass;
      bollardPoolMat.needsUpdate = true;
    }
  };

  const calibrateEmissive = (rawIntensity: number): number => {
    const clamped = Math.max(0, rawIntensity);
    if (!currentSinglePass) return clamped;
    // Smooth rational AgX filament calibration: prevents harsh neon-yellow clipping without BloomEffect
    // while keeping warm golden saturation rich across all fixtures.
    return (clamped * 2.8) / (clamped + 2.2);
  };

  const applyShadowQuality = (): void => {
    const useCompactShadow =
      currentIsMobile || currentQualityMode === 'eco' || currentPerfTier === 'low';
    const targetSize = useCompactShadow ? 1024 : 2048;
    if (
      keyLight.shadow.mapSize.x !== targetSize ||
      keyLight.shadow.mapSize.y !== targetSize
    ) {
      keyLight.shadow.mapSize.set(targetSize, targetSize);
      if (keyLight.shadow.map) {
        keyLight.shadow.map.dispose();
        keyLight.shadow.map = null;
      }
      keyLight.shadow.needsUpdate = true;
    }
    keyLight.shadow.bias = useCompactShadow ? -0.00145 : -0.00075;
    keyLight.shadow.normalBias = useCompactShadow ? 0.090 : 0.052;
    keyLight.shadow.radius = useCompactShadow ? 2.2 : 2.6;
    shadowBootFramesRemaining = Math.max(shadowBootFramesRemaining, 1);
    if (renderer.shadowMap.enabled) {
      renderer.shadowMap.needsUpdate = true;
    }
  };

  // Apply initial PointLight budget, emissive toneMapped flags & shadow resolution before first compile!
  applyPointLightBudget();
  applyEmissiveToneMappingMode();
  applyShadowQuality();
  glowHalos.mesh.visible = currentSinglePass;

  const setRenderMode = (opts: {
    qualityMode: 'eco' | 'ultra';
    isMobile: boolean;
    singlePass: boolean;
  }): void => {
    const lightBudgetChanged = opts.qualityMode !== currentQualityMode;
    const singlePassChanged = opts.singlePass !== currentSinglePass;
    const shadowChanged =
      opts.isMobile !== currentIsMobile || lightBudgetChanged;
    currentQualityMode = opts.qualityMode;
    currentIsMobile = opts.isMobile;
    currentSinglePass = opts.singlePass;

    if (lightBudgetChanged) {
      applyPointLightBudget();
    }
    if (singlePassChanged) {
      applyEmissiveToneMappingMode();
      glowHalos.mesh.visible = currentSinglePass;
    }
    if (shadowChanged) {
      applyShadowQuality();
    }
  };

  const getActivePointLightCount = (): number => activePointLightCount;

  const setQuality = (isMobile: boolean, perfTier?: LightingPerfTier): void => {
    const nextTier = perfTier ?? currentPerfTier;
    if (initialized && isMobile === currentIsMobile && nextTier === currentPerfTier) {
      return;
    }
    currentIsMobile = isMobile;
    currentPerfTier = nextTier;
    applyShadowQuality();
  };

  const setPerfTier = (tier: LightingPerfTier): void => {
    if (initialized && tier === currentPerfTier) return;
    currentPerfTier = tier;
    applyShadowQuality();
  };

  const update = (params: LightingFrameParams): void => {
    const hasTimePhase =
      params.timePhase !== undefined && Number.isFinite(params.timePhase);
    const atm = hasTimePhase
      ? evaluateTimePhaseAtmosphere(params.timePhase!)
      : null;
    const isLegacyToggleRamp =
      atm !== null &&
      (Math.abs(atm.phase - 0.6) < 1e-4 || Math.abs(atm.phase - 0.06) < 1e-4) &&
      Math.abs(clamp01(params.dayFactor) - atm.dayFactor) > 0.01;
    const day =
      atm !== null && !isLegacyToggleRamp
        ? clamp01(atm.dayFactor)
        : clamp01(params.dayFactor);
    const dimmer = clamp01(params.mainLightDimmer);
    const hearth = clamp01(params.hearthIntensity);
    const blinds = clamp01(params.blindsOpen);
    const t = params.time;
    const reducedMotion = params.reducedMotion ?? systemReducedMotion;

    const atriumOn = params.atriumPendantOn !== false;
    const tubOn = params.terraceTubOn !== false;
    const stringOn = params.stringLightsOn !== false;
    const mirrorMode = params.wellnessMirrorMode ?? 1;
    const targetMirrorOn = mirrorMode === 0 ? 0 : 1;
    const targetMirrorCool = mirrorMode === 2 ? 1 : 0;

    let dt = 0;
    if (!initialized) {
      if (params.qualityMode !== undefined || params.singlePass !== undefined) {
        setRenderMode({
          qualityMode: params.qualityMode ?? currentQualityMode,
          isMobile: params.isMobile,
          singlePass: params.singlePass ?? currentSinglePass,
        });
      }
      setQuality(params.isMobile, params.perfTier);
      deskFactor = params.deskLampOn ? 1 : 0;
      bedsideFactor = params.bedsideLampOn ? 1 : 0;
      bollardFactor = params.gardenLightsOn ? 1 : 0;
      atriumPendantFactor = atriumOn ? 1 : 0;
      tubFactor = tubOn ? 1 : 0;
      stringLightsFactor = stringOn ? 1 : 0;
      wellnessHaloFactor = targetMirrorOn;
      wellnessHaloCoolMix = targetMirrorCool;
      smoothedCutaway = clamp01(
        params.cutawayFactor > 0.0001
          ? params.cutawayFactor
          : params.roofCutaway
            ? 1
            : 0,
      );
      lastTime = t;
      initialized = true;
    } else {
      if (
        (params.qualityMode !== undefined &&
          params.qualityMode !== currentQualityMode) ||
        (params.singlePass !== undefined &&
          params.singlePass !== currentSinglePass)
      ) {
        setRenderMode({
          qualityMode: params.qualityMode ?? currentQualityMode,
          isMobile: params.isMobile,
          singlePass: params.singlePass ?? currentSinglePass,
        });
      } else if (
        params.isMobile !== currentIsMobile ||
        (params.perfTier !== undefined && params.perfTier !== currentPerfTier)
      ) {
        setQuality(params.isMobile, params.perfTier);
      }
      dt = Math.min(0.1, Math.max(0, t - lastTime));
      lastTime = t;
      const alpha = 1 - Math.exp(-10.0 * dt);
      deskFactor += ((params.deskLampOn ? 1 : 0) - deskFactor) * alpha;
      bedsideFactor += ((params.bedsideLampOn ? 1 : 0) - bedsideFactor) * alpha;
      bollardFactor += ((params.gardenLightsOn ? 1 : 0) - bollardFactor) * alpha;
      atriumPendantFactor += ((atriumOn ? 1 : 0) - atriumPendantFactor) * alpha;
      tubFactor += ((tubOn ? 1 : 0) - tubFactor) * alpha;
      stringLightsFactor += ((stringOn ? 1 : 0) - stringLightsFactor) * alpha;
      wellnessHaloFactor += (targetMirrorOn - wellnessHaloFactor) * alpha;
      wellnessHaloCoolMix += (targetMirrorCool - wellnessHaloCoolMix) * alpha;

      if (params.cutawayFactor > 0.0001) {
        smoothedCutaway = clamp01(params.cutawayFactor);
      } else if (params.roofCutaway !== undefined) {
        const targetCut = params.roofCutaway ? 1 : 0;
        const cutAlpha = 1 - Math.exp(-(reducedMotion ? 36 : 5.5) * dt);
        smoothedCutaway += (targetCut - smoothedCutaway) * cutAlpha;
        if (Math.abs(targetCut - smoothedCutaway) < 1e-4) {
          smoothedCutaway = targetCut;
        }
      } else {
        smoothedCutaway = 0;
      }
    }

    const cutaway = clamp01(
      params.cutawayFactor > 0.0001 ? params.cutawayFactor : smoothedCutaway,
    );

    // Smooth Roof_Detachable cutaway animation (no-op at rest when cutaway === 0)
    if (roofDetachableGroup) {
      const cutEase = smoothstep01(cutaway);
      const nextRoofY = roofBasePosY + cutEase * 2.85;
      if (Math.abs(roofDetachableGroup.position.y - nextRoofY) > 1e-5) {
        roofDetachableGroup.position.y = nextRoofY;
      }
      const wantRoofVisible = cutaway < 0.92;
      if (roofDetachableGroup.visible !== wantRoofVisible) {
        roofDetachableGroup.visible = wantRoofVisible;
      }
      if (detachedSoffitMeshes.length > 0) {
        const wantDetachedSoffit = cutaway < 0.9;
        for (let i = 0; i < detachedSoffitMeshes.length; i += 1) {
          const m = detachedSoffitMeshes[i]!;
          if (m.visible !== wantDetachedSoffit) {
            m.visible = wantDetachedSoffit;
          }
        }
      }
    }

    const w = computeSeasonWeightsInto(params.seasonValue, seasonWeightsScratch);
    const useMoodBlend = atm !== null && !isLegacyToggleRamp;
    const mood = useMoodBlend
      ? computeTimePhaseMoodWeightsInto(atm.phase, moodWeightsScratch)
      : null;

    // Effective nocturnal warmth / lantern drive combining evaluateTimePhaseAtmosphere with Golden Dusk glow
    const lanternMoodDrive =
      mood !== null && atm !== null
        ? clamp01(
            Math.max(
              atm.lanternIntensity,
              mood.blueHour * 1.0 +
                mood.midnight * 1.0 +
                mood.dusk * 0.68 +
                mood.dawn * 0.24,
            ),
          )
        : 1.0 - day;
    // Equivalent diurnal attenuation in [0=full night/lanterns, 1=bright noon] for lamps & halos
    const fixtureDayAtten =
      mood !== null ? clamp01(1.0 - lanternMoodDrive) : day;

    const applyMoodTint = (
      target: THREE.Color,
      midnightCol: THREE.Color,
      dawnCol: THREE.Color,
      duskCol: THREE.Color,
      seasonKeepRatio = 0.22,
    ): void => {
      if (!mood) return;
      const keep = 1.0 - seasonKeepRatio;
      if (mood.midnight > 0.001) {
        target.lerp(midnightCol, mood.midnight * keep);
      }
      if (mood.dawn > 0.001) {
        target.lerp(dawnCol, mood.dawn * keep);
      }
      if (mood.dusk > 0.001) {
        target.lerp(duskCol, mood.dusk * keep);
      }
    };

    // --- A. 3D World-Space Kyoto Sky Dome Uniforms & Color-Synced Scene Fog (zero allocations) ---
    blendFourColors(
      tmpColorA,
      nightSkyPalettes.spring.zenith,
      nightSkyPalettes.summer.zenith,
      nightSkyPalettes.autumn.zenith,
      nightSkyPalettes.winter.zenith,
      w,
    );
    blendFourColors(
      tmpColorB,
      daySkyPalettes.spring.zenith,
      daySkyPalettes.summer.zenith,
      daySkyPalettes.autumn.zenith,
      daySkyPalettes.winter.zenith,
      w,
    );
    backdropUniforms.uZenithColor.value.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      backdropUniforms.uZenithColor.value,
      midnightSkyPalette.zenith,
      dawnSkyPalette.zenith,
      duskSkyPalette.zenith,
      0.16,
    );

    blendFourColors(
      tmpColorA,
      nightSkyPalettes.spring.midSky,
      nightSkyPalettes.summer.midSky,
      nightSkyPalettes.autumn.midSky,
      nightSkyPalettes.winter.midSky,
      w,
    );
    blendFourColors(
      tmpColorB,
      daySkyPalettes.spring.midSky,
      daySkyPalettes.summer.midSky,
      daySkyPalettes.autumn.midSky,
      daySkyPalettes.winter.midSky,
      w,
    );
    backdropUniforms.uMidColor.value.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      backdropUniforms.uMidColor.value,
      midnightSkyPalette.midSky,
      dawnSkyPalette.midSky,
      duskSkyPalette.midSky,
      0.16,
    );

    blendFourColors(
      tmpColorA,
      nightSkyPalettes.spring.horizon,
      nightSkyPalettes.summer.horizon,
      nightSkyPalettes.autumn.horizon,
      nightSkyPalettes.winter.horizon,
      w,
    );
    blendFourColors(
      tmpColorB,
      daySkyPalettes.spring.horizon,
      daySkyPalettes.summer.horizon,
      daySkyPalettes.autumn.horizon,
      daySkyPalettes.winter.horizon,
      w,
    );
    backdropUniforms.uHorizonColor.value.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      backdropUniforms.uHorizonColor.value,
      midnightSkyPalette.horizon,
      dawnSkyPalette.horizon,
      duskSkyPalette.horizon,
      0.14,
    );

    blendFourColors(
      tmpColorA,
      nightSkyPalettes.spring.sunGlow,
      nightSkyPalettes.summer.sunGlow,
      nightSkyPalettes.autumn.sunGlow,
      nightSkyPalettes.winter.sunGlow,
      w,
    );
    blendFourColors(
      tmpColorB,
      daySkyPalettes.spring.sunGlow,
      daySkyPalettes.summer.sunGlow,
      daySkyPalettes.autumn.sunGlow,
      daySkyPalettes.winter.sunGlow,
      w,
    );
    backdropUniforms.uSunGlowColor.value.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      backdropUniforms.uSunGlowColor.value,
      midnightSkyPalette.sunGlow,
      dawnSkyPalette.sunGlow,
      duskSkyPalette.sunGlow,
      0.12,
    );

    blendFourColors(
      tmpColorA,
      nightSkyPalettes.spring.mountainNear,
      nightSkyPalettes.summer.mountainNear,
      nightSkyPalettes.autumn.mountainNear,
      nightSkyPalettes.winter.mountainNear,
      w,
    );
    blendFourColors(
      tmpColorB,
      daySkyPalettes.spring.mountainNear,
      daySkyPalettes.summer.mountainNear,
      daySkyPalettes.autumn.mountainNear,
      daySkyPalettes.winter.mountainNear,
      w,
    );
    backdropUniforms.uMountainNear.value.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      backdropUniforms.uMountainNear.value,
      midnightSkyPalette.mountainNear,
      dawnSkyPalette.mountainNear,
      duskSkyPalette.mountainNear,
      0.18,
    );

    blendFourColors(
      tmpColorA,
      nightSkyPalettes.spring.mountainMid,
      nightSkyPalettes.summer.mountainMid,
      nightSkyPalettes.autumn.mountainMid,
      nightSkyPalettes.winter.mountainMid,
      w,
    );
    blendFourColors(
      tmpColorB,
      daySkyPalettes.spring.mountainMid,
      daySkyPalettes.summer.mountainMid,
      daySkyPalettes.autumn.mountainMid,
      daySkyPalettes.winter.mountainMid,
      w,
    );
    backdropUniforms.uMountainMid.value.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      backdropUniforms.uMountainMid.value,
      midnightSkyPalette.mountainMid,
      dawnSkyPalette.mountainMid,
      duskSkyPalette.mountainMid,
      0.18,
    );

    blendFourColors(
      tmpColorA,
      nightSkyPalettes.spring.mountainFar,
      nightSkyPalettes.summer.mountainFar,
      nightSkyPalettes.autumn.mountainFar,
      nightSkyPalettes.winter.mountainFar,
      w,
    );
    blendFourColors(
      tmpColorB,
      daySkyPalettes.spring.mountainFar,
      daySkyPalettes.summer.mountainFar,
      daySkyPalettes.autumn.mountainFar,
      daySkyPalettes.winter.mountainFar,
      w,
    );
    backdropUniforms.uMountainFar.value.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      backdropUniforms.uMountainFar.value,
      midnightSkyPalette.mountainFar,
      dawnSkyPalette.mountainFar,
      duskSkyPalette.mountainFar,
      0.18,
    );

    blendFourColors(
      tmpColorA,
      nightSkyPalettes.spring.nadir,
      nightSkyPalettes.summer.nadir,
      nightSkyPalettes.autumn.nadir,
      nightSkyPalettes.winter.nadir,
      w,
    );
    blendFourColors(
      tmpColorB,
      daySkyPalettes.spring.nadir,
      daySkyPalettes.summer.nadir,
      daySkyPalettes.autumn.nadir,
      daySkyPalettes.winter.nadir,
      w,
    );
    backdropUniforms.uNadirColor.value.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      backdropUniforms.uNadirColor.value,
      midnightSkyPalette.nadir,
      dawnSkyPalette.nadir,
      duskSkyPalette.nadir,
      0.18,
    );

    blendFourColors(
      tmpColorA,
      nightSkyPalettes.spring.moonTint,
      nightSkyPalettes.summer.moonTint,
      nightSkyPalettes.autumn.moonTint,
      nightSkyPalettes.winter.moonTint,
      w,
    );
    blendFourColors(
      tmpColorB,
      daySkyPalettes.spring.moonTint,
      daySkyPalettes.summer.moonTint,
      daySkyPalettes.autumn.moonTint,
      daySkyPalettes.winter.moonTint,
      w,
    );
    backdropUniforms.uMoonTint.value.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      backdropUniforms.uMoonTint.value,
      midnightSkyPalette.moonTint,
      dawnSkyPalette.moonTint,
      duskSkyPalette.moonTint,
      0.20,
    );

    if (mood && atm) {
      backdropUniforms.uSunDir.value
        .set(
          skySunDirNight.x * mood.blueHour +
            skySunDirMidnight.x * mood.midnight +
            skySunDirDawn.x * mood.dawn +
            skySunDirNoon.x * mood.noon +
            skySunDirDusk.x * mood.dusk,
          skySunDirNight.y * mood.blueHour +
            skySunDirMidnight.y * mood.midnight +
            skySunDirDawn.y * mood.dawn +
            skySunDirNoon.y * mood.noon +
            skySunDirDusk.y * mood.dusk,
          skySunDirNight.z * mood.blueHour +
            skySunDirMidnight.z * mood.midnight +
            skySunDirDawn.z * mood.dawn +
            skySunDirNoon.z * mood.noon +
            skySunDirDusk.z * mood.dusk,
        )
        .normalize();

      backdropUniforms.uMoonDir.value
        .set(
          skyMoonDir.x * (mood.blueHour + mood.noon) +
            skyMoonDirMidnight.x * mood.midnight +
            skyMoonDirDawn.x * mood.dawn +
            skyMoonDirDusk.x * mood.dusk,
          skyMoonDir.y * (mood.blueHour + mood.noon) +
            skyMoonDirMidnight.y * mood.midnight +
            skyMoonDirDawn.y * mood.dawn +
            skyMoonDirDusk.y * mood.dusk,
          skyMoonDir.z * (mood.blueHour + mood.noon) +
            skyMoonDirMidnight.z * mood.midnight +
            skyMoonDirDawn.z * mood.dawn +
            skyMoonDirDusk.z * mood.dusk,
        )
        .normalize();
    } else {
      backdropUniforms.uSunDir.value
        .copy(skySunDirNight)
        .lerp(skySunDirDay, day)
        .normalize();
      backdropUniforms.uMoonDir.value.copy(skyMoonDir);
    }

    // Smoothly lower effective sky uDayFactor during Golden Dusk (0.84) so twilight cirrus & moon edge emerge gracefully
    const skyDayFactor = mood ? clamp01(day - mood.dusk * 0.24) : day;
    backdropUniforms.uDayFactor.value = skyDayFactor;
    backdropUniforms.uTime.value = reducedMotion ? 0 : t;

    const nightSunGlow = blendFourNumbers(0.86, 0.48, 1.0, 0.62, w);
    const daySunGlow = blendFourNumbers(0.82, 0.78, 0.92, 0.74, w);
    let sunGlowStrength = THREE.MathUtils.lerp(nightSunGlow, daySunGlow, day);
    let moonStrength = blendFourNumbers(0.82, 0.78, 0.88, 1.38, w);
    let starVisibility = blendFourNumbers(0.72, 1.05, 0.78, 0.92, w);

    if (mood && atm) {
      sunGlowStrength =
        sunGlowStrength * (mood.blueHour + mood.noon) +
        0.08 * mood.midnight +
        1.24 * mood.dawn +
        (1.42 + 0.14 * atm.goldenFactor) * mood.dusk;
      moonStrength =
        moonStrength * mood.blueHour +
        Math.min(1.65, moonStrength * 1.48) * mood.midnight +
        0.18 * mood.dawn +
        0.0 * mood.noon +
        0.48 * mood.dusk;
      starVisibility =
        starVisibility * mood.blueHour +
        Math.min(1.75, starVisibility * 1.65) * mood.midnight +
        0.0 * (mood.dawn + mood.noon) +
        0.26 * mood.dusk;
    }

    backdropUniforms.uSunGlowStrength.value = sunGlowStrength;
    backdropUniforms.uMoonStrength.value = moonStrength;
    backdropUniforms.uStarVisibility.value = starVisibility;

    // Sync scene.fog directly to the sky dome's live Kyoto valley mist color (zero allocations)
    sceneFog.color
      .copy(backdropUniforms.uHorizonColor.value)
      .lerp(backdropUniforms.uMountainNear.value, THREE.MathUtils.lerp(0.42, 0.22, skyDayFactor));
    const nightFogDensity = blendFourNumbers(0.0052, 0.0048, 0.0050, 0.0056, w);
    const dayFogDensity = blendFourNumbers(0.0036, 0.0034, 0.0036, 0.0042, w);
    let fogDensity = THREE.MathUtils.lerp(nightFogDensity, dayFogDensity, day);
    if (mood) {
      fogDensity +=
        0.0006 * mood.midnight +
        0.0005 * mood.dawn +
        0.0008 * mood.dusk;
    }
    sceneFog.density = fogDensity;

    // --- B. PMREM Environment Intensity (velvety blue-hour specular without lifting dark blacks) ---
    const nightEnvIntensity = blendFourNumbers(0.16, 0.15, 0.16, 0.20, w);
    const dayEnvIntensity = blendFourNumbers(0.30, 0.31, 0.29, 0.32, w);
    let envIntensity = THREE.MathUtils.lerp(nightEnvIntensity, dayEnvIntensity, day);
    if (mood) {
      envIntensity =
        envIntensity * (mood.blueHour + mood.noon) +
        Math.max(0.12, nightEnvIntensity * 0.80) * mood.midnight +
        0.27 * mood.dawn +
        0.23 * mood.dusk;
    }
    scene.environmentIntensity = envIntensity + cutaway * 0.02;

    // --- C. Key Directional Light (Silvery Cool-Blue Moonlight -> Golden Kyoto Sun, Sole Shadow Caster) ---
    blendFourColors(
      tmpColorA,
      keyNightSpring,
      keyNightSummer,
      keyNightAutumn,
      keyNightWinter,
      w,
    );
    blendFourColors(
      tmpColorB,
      keyDaySpring,
      keyDaySummer,
      keyDayAutumn,
      keyDayWinter,
      w,
    );
    keyLight.color.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      keyLight.color,
      keyColorMidnight,
      keyColorDawn,
      keyColorDusk,
      0.16,
    );

    blendFourVec3(
      tmpVecA,
      keyPosDaySpring,
      keyPosDaySummer,
      keyPosDayAutumn,
      keyPosDayWinter,
      w,
    );
    if (mood) {
      tmpVecB.set(
        keyPosNight.x * mood.blueHour +
          keyPosMidnight.x * mood.midnight +
          keyPosDawn.x * mood.dawn +
          tmpVecA.x * mood.noon +
          keyPosDusk.x * mood.dusk,
        keyPosNight.y * mood.blueHour +
          keyPosMidnight.y * mood.midnight +
          keyPosDawn.y * mood.dawn +
          tmpVecA.y * mood.noon +
          keyPosDusk.y * mood.dusk,
        keyPosNight.z * mood.blueHour +
          keyPosMidnight.z * mood.midnight +
          keyPosDawn.z * mood.dawn +
          tmpVecA.z * mood.noon +
          keyPosDusk.z * mood.dusk,
      );
      keyLight.position.copy(tmpVecB);
    } else {
      keyLight.position.copy(keyPosNight).lerp(tmpVecA, day);
    }

    const nightKeyIntensity = blendFourNumbers(0.56, 0.52, 0.58, 0.78, w);
    const dayKeyIntensity = blendFourNumbers(2.75, 2.85, 2.95, 2.65, w);
    let keyIntensity = THREE.MathUtils.lerp(
      nightKeyIntensity,
      dayKeyIntensity,
      day,
    );
    if (mood) {
      keyIntensity =
        nightKeyIntensity * mood.blueHour +
        (nightKeyIntensity * 0.86) * mood.midnight +
        2.25 * mood.dawn +
        dayKeyIntensity * mood.noon +
        2.15 * mood.dusk;
    }
    keyLight.intensity = keyIntensity;

    // --- C2. Smart On-Demand Shadow Map Scheduler (Zero Periodic Steady-State Redraw Spikes!) ---
    // Keeps renderer.shadowMap.autoUpdate = false so directional shadows render ONLY when sun/moon
    // direction or architectural shadow casters actually change: boot first frame, canvas resize,
    // quality/tier switch, requestShadowUpdate() (e.g. async Japan Sanctuary mount), quantized
    // timePhase step (1/96 cycle), dayFactor delta > 0.008, seasonValue delta > 0.008, or
    // cutaway/door/roof/blinds motion.
    const curCanvasW = renderer.domElement.width;
    const curCanvasH = renderer.domElement.height;
    if (curCanvasW !== lastCanvasWidth || curCanvasH !== lastCanvasHeight) {
      lastCanvasWidth = curCanvasW;
      lastCanvasHeight = curCanvasH;
      shadowBootFramesRemaining = Math.max(shadowBootFramesRemaining, 1);
    }

    const shadowEnabledNow = renderer.shadowMap.enabled;
    const shadowReEnabled = shadowEnabledNow && !lastShadowEnabled;
    lastShadowEnabled = shadowEnabledNow;

    if (shadowEnabledNow) {
      if (renderer.shadowMap.autoUpdate) {
        renderer.shadowMap.autoUpdate = false;
      }

      const frontDoorRotY = frontDoorNode ? frontDoorNode.rotation.y : 0;
      const patioDoorPosX = patioDoorNode ? patioDoorNode.position.x : 0;
      const roofPosY = roofDetachableGroup ? roofDetachableGroup.position.y : 0;
      const roofVisible = roofDetachableGroup ? roofDetachableGroup.visible : true;
      const blindSlatRotX = firstBlindSlat ? firstBlindSlat.rotation.x : 0;
      if (Math.abs(blindSlatRotX - lastBlindSlatRotX) > 1e-4) {
        loadedCabin.syncBlindSlats();
      }

      let seasonDelta = 0;
      if (!Number.isNaN(lastShadowSeason)) {
        const rawSeasonDiff = Math.abs(params.seasonValue - lastShadowSeason);
        const modSeasonDiff = rawSeasonDiff % 4;
        seasonDelta = modSeasonDiff > 2 ? 4 - modSeasonDiff : modSeasonDiff;
      }

      const quantizedShadowPhase =
        atm !== null ? Math.round(atm.phase * 96) % 96 : -1;
      const phaseShadowDirty =
        quantizedShadowPhase !== -1 &&
        lastShadowQuantizedPhase !== -1 &&
        quantizedShadowPhase !== lastShadowQuantizedPhase;

      const shadowStateChanged =
        shadowBootFramesRemaining > 0 ||
        shadowReEnabled ||
        keyLight.shadow.map === null ||
        Number.isNaN(lastShadowKeyPos.x) ||
        Number.isNaN(lastShadowSeason) ||
        Number.isNaN(lastShadowDay) ||
        phaseShadowDirty ||
        seasonDelta > 0.008 ||
        Math.abs(day - lastShadowDay) > 0.008 ||
        Math.abs(cutaway - lastShadowCutaway) > 0.008 ||
        Math.abs(blinds - lastShadowBlinds) > 0.008 ||
        (params.frontDoorOpen !== undefined && params.frontDoorOpen !== lastFrontDoorOpen) ||
        (params.patioDoorOpen !== undefined && params.patioDoorOpen !== lastPatioDoorOpen) ||
        Math.abs(frontDoorRotY - lastFrontDoorRotY) > 1e-3 ||
        Math.abs(patioDoorPosX - lastPatioDoorPosX) > 1e-3 ||
        Math.abs(roofPosY - lastRoofPosY) > 1e-3 ||
        roofVisible !== lastRoofVisible ||
        Math.abs(blindSlatRotX - lastBlindSlatRotX) > 1e-3;

      if (shadowStateChanged) {
        renderer.shadowMap.needsUpdate = true;
        if (shadowBootFramesRemaining > 0) {
          shadowBootFramesRemaining -= 1;
        }
        lastShadowKeyPos.copy(keyLight.position);
        lastShadowSeason = params.seasonValue;
        lastShadowDay = day;
        lastShadowQuantizedPhase = quantizedShadowPhase;
        lastShadowCutaway = cutaway;
        lastShadowBlinds = blinds;
        if (params.frontDoorOpen !== undefined) {
          lastFrontDoorOpen = params.frontDoorOpen;
        }
        if (params.patioDoorOpen !== undefined) {
          lastPatioDoorOpen = params.patioDoorOpen;
        }
        lastFrontDoorRotY = frontDoorRotY;
        lastPatioDoorPosX = patioDoorPosX;
        lastRoofPosY = roofPosY;
        lastRoofVisible = roofVisible;
        lastBlindSlatRotX = blindSlatRotX;
      } else if (lastShadowQuantizedPhase === -1 && quantizedShadowPhase !== -1) {
        lastShadowQuantizedPhase = quantizedShadowPhase;
      }
    }

    // --- D. Grazing Moonlit Rim & Velvety Cobalt-Moss Hemisphere Fill ---
    blendFourColors(
      tmpColorA,
      rimNightSpring,
      rimNightSummer,
      rimNightAutumn,
      rimNightWinter,
      w,
    );
    blendFourColors(
      tmpColorC,
      rimDaySpring,
      rimDaySummer,
      rimDayAutumn,
      rimDayWinter,
      w,
    );
    rimLight.color.copy(tmpColorA).lerp(tmpColorC, day);
    applyMoodTint(
      rimLight.color,
      rimColorMidnight,
      rimColorDawn,
      rimColorDusk,
      0.18,
    );
    const nightRimIntensity = blendFourNumbers(0.54, 0.50, 0.58, 0.72, w);
    let rimIntensity = THREE.MathUtils.lerp(nightRimIntensity, 0.78, day);
    if (mood) {
      rimIntensity =
        nightRimIntensity * mood.blueHour +
        (nightRimIntensity * 1.08) * mood.midnight +
        0.72 * mood.dawn +
        0.78 * mood.noon +
        0.74 * mood.dusk;
    }
    rimLight.intensity = rimIntensity;

    blendFourColors(
      tmpColorA,
      hemiSkyNightSpring,
      hemiSkyNightSummer,
      hemiSkyNightAutumn,
      hemiSkyNightWinter,
      w,
    );
    blendFourColors(
      tmpColorD,
      hemiSkyDaySpring,
      hemiSkyDaySummer,
      hemiSkyDayAutumn,
      hemiSkyDayWinter,
      w,
    );
    hemiLight.color.copy(tmpColorA).lerp(tmpColorD, day);
    applyMoodTint(
      hemiLight.color,
      hemiSkyMidnight,
      hemiSkyDawn,
      hemiSkyDusk,
      0.18,
    );
    tmpColorA.copy(hemiGroundNightForest).lerp(hemiGroundNightWinter, w.winter);
    tmpColorB.copy(hemiGroundDayForest).lerp(hemiGroundDayWinter, w.winter);
    hemiLight.groundColor.copy(tmpColorA).lerp(tmpColorB, day);
    applyMoodTint(
      hemiLight.groundColor,
      hemiGroundMidnight,
      hemiGroundDawn,
      hemiGroundDusk,
      0.20,
    );
    const nightHemiIntensity = blendFourNumbers(0.15, 0.14, 0.16, 0.22, w);
    const dayHemiIntensity = blendFourNumbers(0.44, 0.46, 0.42, 0.48, w);
    let hemiIntensity = THREE.MathUtils.lerp(
      nightHemiIntensity,
      dayHemiIntensity,
      day,
    );
    if (mood) {
      hemiIntensity =
        nightHemiIntensity * mood.blueHour +
        (nightHemiIntensity * 0.80) * mood.midnight +
        0.40 * mood.dawn +
        dayHemiIntensity * mood.noon +
        0.30 * mood.dusk;
    }
    hemiLight.intensity = hemiIntensity;

    // --- E. Interior & Deck Non-Shadow PointLights (ZERO Shadow-Casting PointLights!) ---
    const nightBoost = 1.0 - 0.58 * fixtureDayAtten;
    // 3-stage hearth curve: stage 0 = off, stage 1 (~0.46) = warm embers + gentle low flame, stage 2 (1.0) = roaring
    const hearthEmberCurve = hearth > 0.005 ? Math.pow(hearth, 0.78) : 0;
    const hearthFlameCurve = hearth > 0.01 ? Math.pow(hearth, 1.55) : 0;
    const flickerAmp = 0.55 + 0.45 * hearthFlameCurve;
    const hearthFlicker =
      1.0 +
      flickerAmp *
        (0.11 * Math.sin(t * 7.3) +
          0.07 * Math.sin(t * 13.7 + 1.1) +
          0.04 * Math.sin(t * 23.1 + 2.4));
    const hearthFlickerNorm = clamp01((hearthFlicker - 0.82) / 0.38);

    const hearthLightDrive = 0.38 * hearthEmberCurve + 0.62 * hearth;
    if (activePointLightCount === 1) {
      // Eco 1-PointLight mode: hearthLight anchors the cabin's dynamic warm illumination,
      // gently blending dimmer/lamp warmth so the interior remains lush even if hearth is damped.
      const interiorFallback =
        (dimmer * 2.2 + atriumPendantFactor * 0.45 + deskFactor * 0.35 + bedsideFactor * 0.35) *
        nightBoost *
        (1.0 + cutaway * 0.22);
      hearthLight.intensity =
        hearthLightDrive * 9.0 * hearthFlicker * (1.0 - 0.42 * day) + interiorFallback;
      const fireShare = clamp01(hearthLightDrive * 1.15);
      tmpColorA.copy(hearthEmberDeep).lerp(hearthCoreWarm, hearthFlameCurve);
      tmpColorB.copy(tmpColorA).lerp(
        hearthCoreHot,
        hearthFlickerNorm * (0.35 + 0.65 * hearthFlameCurve),
      );
      hearthLight.color.setHex(0xffa048).lerp(tmpColorB, fireShare);
      hearthLight.position.set(
        THREE.MathUtils.lerp(-0.4, -2.75, fireShare) +
          0.04 * flickerAmp * fireShare * Math.sin(t * 9.1),
        THREE.MathUtils.lerp(2.15, 1.18, fireShare) +
          0.03 * flickerAmp * fireShare * Math.sin(t * 11.4 + 0.7),
        THREE.MathUtils.lerp(0.32, 0.50, fireShare) +
          0.03 * flickerAmp * fireShare * Math.cos(t * 8.3),
      );
    } else {
      hearthLight.intensity =
        hearthLightDrive * 8.2 * hearthFlicker * (1.0 - 0.45 * day);
      tmpColorA.copy(hearthEmberDeep).lerp(hearthCoreWarm, hearthFlameCurve);
      hearthLight.color
        .copy(tmpColorA)
        .lerp(hearthCoreHot, hearthFlickerNorm * (0.35 + 0.65 * hearthFlameCurve));
      hearthLight.position.set(
        -3.22 + 0.04 * flickerAmp * Math.sin(t * 9.1),
        1.04 + 0.03 * flickerAmp * Math.sin(t * 11.4 + 0.7),
        0.50 + 0.03 * flickerAmp * Math.cos(t * 8.3),
      );

      // Living/Study/Wellness warm 2450K molten honey-gold fill singing against cool blue-hour twilight
      livingStudyLight.intensity =
        (dimmer * 8.2 +
          atriumPendantFactor * 1.25 +
          hearthLightDrive * 1.15 +
          deskFactor * 1.15 +
          stringLightsFactor * 0.48) *
        nightBoost *
        (1.0 + cutaway * 0.28);

      // Loft warm 2550K honey-gold fill (bedside lamp + dimmer + terrace tub spill)
      const loftDrive = dimmer * 0.42 + bedsideFactor * 0.58;
      const blindsCozyBoost = 1.0 + (1.0 - blinds) * 0.12;
      loftLight.intensity =
        (loftDrive * 8.0 + tubFactor * 0.68) *
        nightBoost *
        blindsCozyBoost *
        (1.0 + cutaway * 0.28);
    }

    // --- F. Garden Bollard Additive Ground Pools (1 InstancedMesh) & Plinth Contact Shadow ---
    const bollardNightScale = 1.0 - 0.82 * fixtureDayAtten;
    const poolOpacity = bollardFactor * 0.58 * bollardNightScale;
    bollardPoolMat.opacity = poolOpacity;
    bollardPoolsMesh.visible = poolOpacity > 0.008 && bollardSpecs.length > 0;

    if (bollardPoolsMesh.visible) {
      const poolScale = 0.86 + 0.14 * bollardFactor;
      bollardPoolDummy.rotation.set(-Math.PI * 0.5, 0, 0);
      for (let i = 0; i < bollardSpecs.length; i += 1) {
        const bollard = bollardSpecs[i]!;
        const pulse = 1.0 + 0.015 * Math.sin(t * 1.4 + i * 0.9);
        const s = poolScale * pulse;
        bollardPoolDummy.position.set(
          bollard.position[0],
          bollard.position[1] + 0.045,
          bollard.position[2],
        );
        bollardPoolDummy.scale.set(s, s, 1);
        bollardPoolDummy.updateMatrix();
        bollardPoolsMesh.setMatrixAt(i, bollardPoolDummy.matrix);
      }
      bollardPoolsMesh.instanceMatrix.needsUpdate = true;
    }

    contactShadowMat.opacity = THREE.MathUtils.lerp(0.68, 0.84, day);

    // --- G. Selective HDR Emissive Modulation (bloom cores > 1.05, PC monitors < 1.05) ---
    // Diurnal tempering preserves subtle glowing fixtures without daytime blowout while letting
    // Golden Dusk (0.84) lanterns wake up warmly and Midnight (0.28) lanterns gleam at peak richness.
    const archDayAtten = THREE.MathUtils.lerp(1.0, 0.36, fixtureDayAtten);
    const lampDayAtten = THREE.MathUtils.lerp(1.0, 0.42, fixtureDayAtten);
    const fireDayAtten = THREE.MathUtils.lerp(1.0, 0.62, fixtureDayAtten);
    const indicatorDayAtten = THREE.MathUtils.lerp(1.0, 0.58, fixtureDayAtten);

    const emberPulse =
      1.0 + 0.13 * Math.sin(t * 3.1) + 0.07 * Math.sin(t * 7.4 + 0.6);
    const flamePulse =
      1.0 + 0.20 * Math.sin(t * 9.5) + 0.12 * Math.sin(t * 17.3 + 0.9);
    const candlePulse =
      1.0 + 0.08 * Math.sin(t * 5.7) + 0.05 * Math.sin(t * 12.1 + 1.4);

    // 3-stage hearth: stage 0 = off, stage 1 (0.46) = warm embers + dim low flame, stage 2 (1.0) = roaring
    setCategoryIntensity(
      emissiveMaterials.hearth,
      calibrateEmissive(hearthEmberCurve * 3.55 * emberPulse * fireDayAtten),
    );
    const flamesVisible = hearth > 0.01;
    for (let i = 0; i < loadedCabin.emissives.flames.length; i += 1) {
      loadedCabin.emissives.flames[i]!.visible = flamesVisible;
    }
    setCategoryIntensity(
      emissiveMaterials.flames,
      calibrateEmissive(hearthFlameCurve * 4.15 * flamePulse * fireDayAtten),
      hearthFlameCurve,
    );

    const roofCutawayDim = 1.0 - 0.58 * cutaway;
    setCategoryIntensity(
      emissiveMaterials.soffit,
      calibrateEmissive(dimmer * 3.45 * archDayAtten * roofCutawayDim),
      dimmer,
    );
    // Illuminated wide cantilevered entry steps (Emissive_Step_LED_Deck/Upper/Lower):
    // 2350K warm amber HDR calibration (~1.235 rec709 lum @ 2.85 night -> subtle selective bloom, zero whiteout).
    setCategoryIntensity(
      emissiveMaterials.stepLed,
      calibrateEmissive(dimmer * 2.85 * archDayAtten),
      dimmer,
    );
    setCategoryIntensity(
      emissiveMaterials.cove,
      calibrateEmissive(dimmer * 2.85 * archDayAtten),
      dimmer,
    );
    setCategoryIntensity(
      emissiveMaterials.dimmerHalo,
      calibrateEmissive((0.32 + 0.68 * dimmer) * 2.35 * indicatorDayAtten),
      0.32 + 0.68 * dimmer,
    );
    setCategoryIntensity(
      emissiveMaterials.floorLamp,
      calibrateEmissive(dimmer * 2.95 * lampDayAtten),
      dimmer,
    );

    const lanternDrive = Math.max(bollardFactor * 0.9, dimmer * 0.65);
    setCategoryIntensity(
      emissiveMaterials.deckLantern,
      calibrateEmissive(lanternDrive * 2.65 * candlePulse * archDayAtten),
      lanternDrive,
    );

    setCategoryIntensity(
      emissiveMaterials.bollard,
      calibrateEmissive(bollardFactor * 4.9 * archDayAtten),
      bollardFactor,
    );
    setCategoryIntensity(
      emissiveMaterials.deskLamp,
      calibrateEmissive(deskFactor * 3.15 * lampDayAtten),
      deskFactor,
    );
    setCategoryIntensity(
      emissiveMaterials.bedsideLamp,
      calibrateEmissive(bedsideFactor * 2.95 * lampDayAtten),
      bedsideFactor,
    );

    // --- G2. Seven New v2 Craftmaster Emissive Categories ---
    // 1. Atrium Pendant: warm 2600K linen chandelier glow (#ffd49b)
    const atriumTargetOn =
      1.85 * (0.45 + 0.55 * dimmer) * THREE.MathUtils.lerp(1.0, 0.58, day);
    setCategoryIntensity(
      emissiveMaterials.atriumPendant,
      calibrateEmissive(THREE.MathUtils.lerp(0.04, atriumTargetOn, atriumPendantFactor)),
      atriumPendantFactor,
    );

    // 2. Espresso Bar Status LED: idle warm amber (0.9) -> brewing cyan-amber pulse (2.2) -> cup ready emerald-amber (1.6)
    const espressoDayAtten = THREE.MathUtils.lerp(1.0, 0.72, day);
    if (params.espressoBrewing) {
      const brewWave = 0.5 + 0.5 * Math.sin(t * 7.2);
      tmpColorA.copy(espressoIdleColor).lerp(espressoBrewCyan, brewWave);
      const brewIntensity = (1.92 + 0.56 * brewWave) * espressoDayAtten;
      setCategoryColorAndIntensity(
        emissiveMaterials.espressoLed,
        tmpColorA,
        calibrateEmissive(brewIntensity),
        1.0,
      );
    } else if (params.espressoCupReady) {
      setCategoryColorAndIntensity(
        emissiveMaterials.espressoLed,
        espressoReadyColor,
        calibrateEmissive(1.6 * espressoDayAtten),
        1.0,
      );
    } else {
      setCategoryColorAndIntensity(
        emissiveMaterials.espressoLed,
        espressoIdleColor,
        calibrateEmissive(0.9 * espressoDayAtten),
        0.85,
      );
    }

    // 3. Hinoki Soaking Tub Underwater LED: submerged warm 2400K amber (2.3 night / 0.9 day, 0 when off)
    setCategoryIntensity(
      emissiveMaterials.tubLed,
      calibrateEmissive(THREE.MathUtils.lerp(2.3, 0.9, day) * tubFactor),
      tubFactor,
    );

    // 4. Wellness Backlit Halo Mirror: 0=off (0.0), 1=warm 3000K (#ffce92, 2.35), 2=daylight 5200K (#e6f2ff, 2.55)
    tmpColorB
      .copy(wellnessWarmColor)
      .lerp(wellnessDaylightColor, wellnessHaloCoolMix);
    const haloNightPeak = THREE.MathUtils.lerp(2.35, 2.55, wellnessHaloCoolMix);
    const haloDayPeak = THREE.MathUtils.lerp(1.55, 1.75, wellnessHaloCoolMix);
    setCategoryColorAndIntensity(
      emissiveMaterials.wellnessHalo,
      tmpColorB,
      calibrateEmissive(THREE.MathUtils.lerp(haloNightPeak, haloDayPeak, day) * wellnessHaloFactor),
      wellnessHaloFactor,
    );

    // 5. Edison ST58 Deck String Bulbs: 14 warm 2200K bulbs (3.0 night / 1.15 day, 0.02 when off)
    const stringTargetOn = THREE.MathUtils.lerp(3.0, 1.15, fixtureDayAtten);
    setCategoryIntensity(
      emissiveMaterials.stringBulbs,
      calibrateEmissive(THREE.MathUtils.lerp(0.02, stringTargetOn, stringLightsFactor)),
      stringLightsFactor,
    );

    // 6. Mantel Beeswax Candles: gentle organic 1950K flicker (1.8..2.3 night)
    const mantelFlicker =
      2.05 +
      0.16 * Math.sin(t * 5.2 + 0.7) +
      0.09 * Math.sin(t * 11.7 + 2.1);
    setCategoryIntensity(
      emissiveMaterials.mantelCandles,
      calibrateEmissive(mantelFlicker * THREE.MathUtils.lerp(1.0, 0.52, fixtureDayAtten)),
      1.0,
    );

    // 7. Architectural Up/Down Wall Sconces: 2.4 night / 0.5 day when gardenLightsOn
    setCategoryIntensity(
      emissiveMaterials.sconces,
      calibrateEmissive(THREE.MathUtils.lerp(2.4, 0.5, fixtureDayAtten) * bollardFactor),
      bollardFactor,
    );

    // --- G3. Live Study PC Dual Dashboards (Staggered 3Hz CanvasTexture, < 1.05 bloom threshold) ---
    studyPcDashboards.update(params, dt, w);

    // --- G4. Indicator LEDs (Pill Box, Weather Station, Vinyl Turntable) ---
    const pillPulse = params.pillTakenToday
      ? 1.0 + 0.03 * Math.sin(t * 1.2)
      : 1.0 + 0.12 * Math.sin(t * 2.4);
    tmpColorC.copy(params.pillTakenToday ? pillTakenColor : pillPendingColor);
    setCategoryColorAndIntensity(
      emissiveMaterials.pillLed,
      tmpColorC,
      calibrateEmissive((params.pillTakenToday ? 1.85 : 2.25) * pillPulse * indicatorDayAtten),
    );

    const weatherPulse = 1.0 + 0.1 * Math.sin(t * 2.2 + 1.0);
    setCategoryIntensity(
      emissiveMaterials.weatherRing,
      calibrateEmissive(2.45 * weatherPulse * indicatorDayAtten),
    );

    const vinylDrive = params.vinylPlaying === false ? 0.45 : 1.0;
    const vinylPulse = 1.0 + 0.06 * Math.sin(t * 2.6 + 0.4);
    setCategoryIntensity(
      emissiveMaterials.vinylLed,
      calibrateEmissive(2.3 * vinylDrive * vinylPulse * indicatorDayAtten),
    );

    // --- H. Whisper-Soft Volumetric Soffit & Wall Sconce Mist Cones (1 InstancedMesh, alpha <= 0.06) ---
    const coneNightCutaway = (1.0 - fixtureDayAtten) * (1.0 - cutaway);
    const dimmerConeCurve = (0.25 + 0.75 * dimmer) * clamp01(dimmer / 0.05);
    const soffitConeAlpha = Math.min(0.050, 0.044 * coneNightCutaway * dimmerConeCurve);
    const sconceConeAlpha = Math.min(
      0.060,
      0.052 * coneNightCutaway * (0.25 + 0.75 * dimmer) * bollardFactor,
    );
    volumetricCones.uniforms.uSoffitAlpha.value = soffitConeAlpha;
    volumetricCones.uniforms.uSconceAlpha.value = sconceConeAlpha;
    volumetricCones.mesh.visible =
      soffitConeAlpha > 0.002 || sconceConeAlpha > 0.002;

    // --- I. Single-Pass Radial Additive Glow Halos (1 draw call, visible ONLY when singlePass === true) ---
    if (currentSinglePass) {
      const haloNight = 1.0 - 0.76 * fixtureDayAtten;
      const hFire = hearthFlameCurve * flamePulse * (1.0 - 0.56 * fixtureDayAtten);
      const hBollard = bollardFactor * haloNight;
      const hString = stringLightsFactor * haloNight;
      const hSconce = bollardFactor * haloNight * (0.35 + 0.65 * dimmer);
      const hPendant =
        atriumPendantFactor * (0.45 + 0.55 * dimmer) * (1.0 - 0.62 * fixtureDayAtten);
      const hLantern = lanternDrive * candlePulse * haloNight;

      glowHalos.uniforms.uGroupDriveA.value.set(hFire, hBollard, hString, hSconce);
      glowHalos.uniforms.uGroupDriveB.value.set(hPendant, hLantern);
      glowHalos.mesh.visible =
        hFire > 0.01 ||
        hBollard > 0.01 ||
        hString > 0.01 ||
        hSconce > 0.01 ||
        hPendant > 0.01 ||
        hLantern > 0.01;
    } else if (glowHalos.mesh.visible) {
      glowHalos.mesh.visible = false;
    }
  };

  const dispose = (): void => {
    reducedMotionMql?.removeEventListener?.('change', onReducedMotionChange);
    reducedMotionMql = null;
    scene.remove(group);
    if (scene.environment === envRenderTarget.texture) {
      scene.environment = null;
    }
    if (scene.fog === sceneFog) {
      scene.fog = null;
    }
    envRenderTarget.dispose();

    glowHalos.dispose();
    volumetricCones.dispose();
    studyPcDashboards.dispose();

    backdropGeo.dispose();
    backdropMat.dispose();

    bollardPoolsMesh.dispose();
    bollardPoolGeo.dispose();
    bollardPoolMat.dispose();
    bollardPoolTex.dispose();

    contactShadowMesh.dispose();
    contactShadowGeo.dispose();
    contactShadowMat.dispose();
    contactShadowTex.dispose();

    if (keyLight.shadow.map) {
      keyLight.shadow.map.dispose();
      keyLight.shadow.map = null;
    }
  };

  return {
    group,
    keyLight,
    rimLight,
    hemiLight,
    backdropMesh,
    fogColor: sceneFog.color,
    update,
    setQuality,
    setPerfTier,
    setRenderMode,
    getActivePointLightCount,
    requestShadowUpdate,
    dispose,
  };
}
