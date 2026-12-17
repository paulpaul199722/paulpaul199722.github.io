import * as THREE from 'three';

/**
 * Unified 1-Draw-Call Japanese Sanctuary Organic Micro-Life GPU Particle System.
 *
 * Combines 3 distinct Kyoto/Arashiyama micro-life layers into ONE `THREE.Points`
 * `ShaderMaterial` (`AdditiveBlending`, `depthWrite: false`, `toneMapped: false`)
 * routed by a per-vertex `aKind` attribute:
 *   - `0` = Shimmering Fireflies / Golden Sanctuary Motes (Arashiyama Bamboo Grove & Koi Pond)
 *   - `1` = Rising Slender Incense Wisps curling delicately from `Prop_Inari_Shrine`
 *           `(12.2, 1.35, -12.0)` & `Prop_Jizo_Shrine` `(-11.8, 0.45, 10.6)`
 *   - `2` = Concentric Soft Water-Ripple Sparkles hovering 2cm above Koi Pond
 *           `(11.8, -0.14, 4.8)` (`waterY = -0.16`) & Onsen Spout/Pool `(-13.24, 0.24, -11.38)`
 *           / `(-12.6, 0.24, -10.8)` (`waterY = 0.22`)
 *
 * Performance & Mobile Eco Redline Design:
 * - Strictly 1 single `THREE.Points` draw call & 0 CPU vertex loops per frame.
 * - Buffer layout places the complete balanced Mobile subset in `[0 .. MOBILE_COUNT)`
 *   and Desktop-only enrichment vertices in `[MOBILE_COUNT .. DESKTOP_COUNT)`, so
 *   `geometry.setDrawRange(0, count)` scales seamlessly without dropping any layer.
 * - Defaults `mountOnMobile = false` so Mobile Eco stays safely at +0 compiled WebGL
 *   shader programs (`<= 48`) and +0 steady draw calls (`<= 120`) when mounted via
 *   `attachTo(root)`. Passing `{ mountOnMobile: true }` adds at most 1 shader program
 *   and supports wide-diorama culling via `setMobileMode(isMobile, hideInWideDiorama)`.
 */

export type JapanMicroVfxKind = 0 | 1 | 2 | 3;

export interface JapanMicroVfxLayerCounts {
  readonly fireflies: number;
  readonly incense: number;
  readonly waterRipples: number;
  readonly inariBurst: number;
  readonly total: number;
}

export interface JapanMicroVfxUpdateOptions {
  readonly fireflyIntensity?: number;
  readonly koiRippleBoost?: number;
}

export interface JapanMicroVfxOptions {
  /**
   * Whether to attach and render on Mobile Eco (`isMobile === true`).
   * Defaults to `false` to preserve +0 Mobile shader programs (`47/48`) and
   * +0 Mobile steady draw calls (`120/120`).
   */
  readonly mountOnMobile?: boolean;
}

export interface JapanMicroVfxUniforms {
  readonly [uniform: string]: THREE.IUniform<number>;
  readonly uTime: THREE.IUniform<number>;
  readonly uDayFactor: THREE.IUniform<number>;
  readonly uFireflySeason: THREE.IUniform<number>;
  readonly uFireflyEmergence: THREE.IUniform<number>;
  readonly uIncenseSeason: THREE.IUniform<number>;
  readonly uRippleSeason: THREE.IUniform<number>;
  readonly uKoiRippleBoost: THREE.IUniform<number>;
  readonly uInariBurstAge: THREE.IUniform<number>;
  readonly uInariBurstSeed: THREE.IUniform<number>;
  readonly uAutumnWeight: THREE.IUniform<number>;
  readonly uWinterWeight: THREE.IUniform<number>;
  readonly uReducedMotion: THREE.IUniform<number>;
  readonly uPixelRatio: THREE.IUniform<number>;
  readonly uMobileSoften: THREE.IUniform<number>;
}

export interface JapanMicroVfxController {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly geometry: THREE.BufferGeometry;
  readonly material: THREE.ShaderMaterial;
  readonly uniforms: JapanMicroVfxUniforms;
  readonly mountOnMobile: boolean;
  readonly shouldMountInitially: boolean;
  readonly desktopVertexCount: number;
  readonly mobileVertexCount: number;
  readonly layerCounts: Readonly<{
    readonly desktop: JapanMicroVfxLayerCounts;
    readonly mobile: JapanMicroVfxLayerCounts;
  }>;
  /**
   * Safely attach `points` to `parent` only when active for the current device tier,
   * preventing `renderer.compileAsync(scene, camera)` from compiling an extra program
   * on Mobile Eco when `mountOnMobile` is `false`.
   */
  attachTo(parent: THREE.Object3D): boolean;
  /**
   * Live-switch Desktop/Mobile vertex draw range and optional wide-diorama culling
   * with zero heap allocations.
   */
  setMobileMode(isMobile: boolean, hideInWideDiorama?: boolean): void;
  /**
   * Triggers a 12-firefly golden sanctuary burst around the Inari Shrine brass Suzu bell
   * (`+0` draw calls, `+0` shader programs, `0` per-frame buffer uploads).
   */
  triggerInariFireflyBurst(): void;
  /**
   * Zero-allocation per-frame uniform update (0 CPU vertex loops).
   */
  update(
    time: number,
    dayFactor: number,
    seasonValue: number,
    reducedMotion: boolean,
    options?: JapanMicroVfxUpdateOptions,
  ): void;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Vertex Budgets (Mobile Subset First -> Desktop Enrichment Second)
// ---------------------------------------------------------------------------

const MOBILE_FIREFLY_BAMBOO = 14;
const MOBILE_FIREFLY_KOI = 10;
const MOBILE_INCENSE_INARI = 10;
const MOBILE_INCENSE_JIZO = 10;
const MOBILE_RIPPLE_KOI = 12;
const MOBILE_RIPPLE_ONSEN = 8;
const INARI_BURST_FIREFLY_COUNT = 12;
const INARI_BURST_DURATION_SEC = 3.8;

const EXTRA_FIREFLY_BAMBOO = 16;
const EXTRA_FIREFLY_KOI = 12;
const EXTRA_INCENSE_INARI = 8;
const EXTRA_INCENSE_JIZO = 8;
const EXTRA_RIPPLE_KOI = 12;
const EXTRA_RIPPLE_ONSEN = 8;

const MOBILE_FIREFLY_COUNT = MOBILE_FIREFLY_BAMBOO + MOBILE_FIREFLY_KOI; // 24
const MOBILE_INCENSE_COUNT = MOBILE_INCENSE_INARI + MOBILE_INCENSE_JIZO; // 20
const MOBILE_RIPPLE_COUNT = MOBILE_RIPPLE_KOI + MOBILE_RIPPLE_ONSEN; // 20

const DESKTOP_FIREFLY_COUNT =
  MOBILE_FIREFLY_COUNT + EXTRA_FIREFLY_BAMBOO + EXTRA_FIREFLY_KOI; // 52
const DESKTOP_INCENSE_COUNT =
  MOBILE_INCENSE_COUNT + EXTRA_INCENSE_INARI + EXTRA_INCENSE_JIZO; // 36
const DESKTOP_RIPPLE_COUNT =
  MOBILE_RIPPLE_COUNT + EXTRA_RIPPLE_KOI + EXTRA_RIPPLE_ONSEN; // 40

export const JAPAN_MICRO_VFX_MOBILE_COUNT =
  MOBILE_FIREFLY_COUNT +
  MOBILE_INCENSE_COUNT +
  MOBILE_RIPPLE_COUNT +
  INARI_BURST_FIREFLY_COUNT; // 76
export const JAPAN_MICRO_VFX_DESKTOP_COUNT =
  DESKTOP_FIREFLY_COUNT +
  DESKTOP_INCENSE_COUNT +
  DESKTOP_RIPPLE_COUNT +
  INARI_BURST_FIREFLY_COUNT; // 140

export const JAPAN_MICRO_VFX_LAYER_COUNTS: Readonly<{
  readonly desktop: JapanMicroVfxLayerCounts;
  readonly mobile: JapanMicroVfxLayerCounts;
}> = {
  desktop: {
    fireflies: DESKTOP_FIREFLY_COUNT,
    incense: DESKTOP_INCENSE_COUNT,
    waterRipples: DESKTOP_RIPPLE_COUNT,
    inariBurst: INARI_BURST_FIREFLY_COUNT,
    total: JAPAN_MICRO_VFX_DESKTOP_COUNT,
  },
  mobile: {
    fireflies: MOBILE_FIREFLY_COUNT,
    incense: MOBILE_INCENSE_COUNT,
    waterRipples: MOBILE_RIPPLE_COUNT,
    inariBurst: INARI_BURST_FIREFLY_COUNT,
    total: JAPAN_MICRO_VFX_MOBILE_COUNT,
  },
};

// ---------------------------------------------------------------------------
// Canonical Kyoto Sanctuary Anchor Coordinates (Three.js +Y Up, +X Right, +Z Front)
// ---------------------------------------------------------------------------

// Layer 1: Rising Incense Wisps
const INARI_INCENSE_ORIGIN: readonly [number, number, number] = [12.2, 1.35, -12.0];
const JIZO_INCENSE_ORIGIN: readonly [number, number, number] = [-11.8, 0.45, 10.6];

// Layer 3: Inari Shrine Brass Suzu Bell 12-Firefly Golden Burst Origin
const INARI_SUZU_BURST_ORIGIN: readonly [number, number, number] = [12.2, 2.02, -12.12];

// Layer 2: Water-Ripple Sparkles hovering exactly 2cm above real water planes:
// - Japan_Koi_Pond_Water sits at Y = -0.16m -> hover at Y = -0.14m
// - Japan_Onsen_Water sits at Y = 0.22m -> hover at Y = 0.24m (bamboo kakehi spout splash at [-13.24, 0.22, -11.38])
const KOI_WATER_HOVER_Y = -0.14;
const ONSEN_WATER_HOVER_Y = 0.24;

const KOI_RIPPLE_CENTER_A: readonly [number, number, number] = [11.8, KOI_WATER_HOVER_Y, 4.8];
const KOI_RIPPLE_CENTER_B: readonly [number, number, number] = [12.45, KOI_WATER_HOVER_Y, 5.75];
const ONSEN_SPOUT_RIPPLE_CENTER: readonly [number, number, number] = [
  -13.24,
  ONSEN_WATER_HOVER_Y,
  -11.38,
];
const ONSEN_POOL_RIPPLE_CENTER: readonly [number, number, number] = [
  -12.6,
  ONSEN_WATER_HOVER_Y,
  -10.8,
];

// ---------------------------------------------------------------------------
// Deterministic Seeded PRNG & Season Utilities (Zero Allocations)
// ---------------------------------------------------------------------------

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3.0 - 2.0 * t);
}

function wrapSeason(seasonValue: number): number {
  if (!Number.isFinite(seasonValue)) return 2.0;
  return ((seasonValue % 4) + 4) % 4;
}

function cyclicSeasonWeight(
  seasonWrapped: number,
  center: number,
  inner = 0.22,
  outer = 0.98,
): number {
  let d = Math.abs(seasonWrapped - center);
  if (d > 2.0) d = 4.0 - d;
  const t = clamp01((d - inner) / (outer - inner));
  return 1.0 - t * t * (3.0 - 2.0 * t);
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Unified GPU Vertex & Fragment Shaders (1 Program, 3 Organic Layers via aKind)
// ---------------------------------------------------------------------------

const JAPAN_MICRO_VFX_VERTEX_SHADER = /* glsl */ `
attribute float aKind;    // 0.0 = fireflies/motes, 1.0 = incense wisps, 2.0 = water-ripple sparkles, 3.0 = Inari Suzu golden firefly burst
attribute vec4 aMotion;   // kind0: [rx, ry, rz, speed], kind1: [lifeOff, riseSpeed, riseH, curlAmp], kind2: [angle, maxR, cycleSpeed, phase], kind3: [angle, maxR, riseH, swirlSpeed]
attribute vec4 aStyle;    // kind0: [phase, pulseFreq, sizePx, warmth], kind1: [seed, curlFreq, sizePx, shrineId], kind2: [seed, shimmerFreq, sizePx, waterSite], kind3: [seed, pulseFreq, sizePx, warmth]

uniform float uTime;
uniform float uDayFactor;
uniform float uFireflySeason;
uniform float uFireflyEmergence;
uniform float uIncenseSeason;
uniform float uRippleSeason;
uniform float uKoiRippleBoost;
uniform float uInariBurstAge;
uniform float uInariBurstSeed;
uniform float uReducedMotion;
uniform float uPixelRatio;
uniform float uMobileSoften;

varying float vKind;
varying float vAlpha;
varying float vLife;
varying float vSeed;
varying float vTint;

void main() {
  vKind = aKind;
  vSeed = aStyle.x;
  vTint = aStyle.w;
  vLife = 0.5;
  vAlpha = 0.0;

  float calm = mix(1.0, 0.22, uReducedMotion);
  vec3 worldPos = position;
  float pointSizePx = aStyle.z;

  if (aKind < 0.5) {
    // -----------------------------------------------------------------------
    // Layer 0: Shimmering Fireflies & Golden Sanctuary Motes (Bamboo & Koi)
    // -----------------------------------------------------------------------
    float wt = uTime * aMotion.w + aStyle.x;
    // Smooth 3D Lissajous + curl-like organic wandering drift
    vec3 drift = vec3(
      sin(wt) * aMotion.x + cos(wt * 0.53 - aStyle.x * 1.4) * aMotion.x * 0.42,
      sin(wt * 1.31 + aStyle.x * 1.9) * aMotion.y + cos(wt * 0.67 + aStyle.w * 4.0) * 0.11,
      cos(wt * 0.87 + aStyle.x * 0.8) * aMotion.z + sin(wt * 0.49 + 2.1) * aMotion.z * 0.38
    ) * calm;

    worldPos = position + drift;
    worldPos.y = max(worldPos.y, 0.16);

    // Gentle bioluminescent breathing pulse (softened steady glow in reducedMotion)
    float breathA = 0.5 + 0.5 * sin(uTime * aStyle.y + aStyle.x * 3.17);
    float breathB = 0.5 + 0.5 * cos(uTime * (aStyle.y * 0.47) - aStyle.x * 1.93);
    float pulse = mix((breathA * breathA) * (0.65 + 0.35 * breathB), 0.58, uReducedMotion * 0.82);

    // Vivid at twilight/midnight (uFireflyEmergence -> 1.0), shifting into delicate sunlit forest motes in daylight
    float nightPresence = mix(0.20, 1.0, clamp(uFireflyEmergence, 0.0, 1.0));
    float vis = (0.14 + 0.86 * pulse) * nightPresence * uFireflySeason * uMobileSoften;
    vAlpha = vis;
    vLife = pulse;
    pointSizePx = aStyle.z * (0.76 + 0.36 * pulse);
  } else if (aKind < 1.5) {
    // -----------------------------------------------------------------------
    // Layer 1: Rising Slender Shrine & Jizo Incense Wisps
    // -----------------------------------------------------------------------
    float life = fract(uTime * aMotion.y + aMotion.x);
    vLife = life;

    float riseY = pow(max(life, 0.0001), 0.86) * aMotion.z;
    float curlPhase = life * 6.8 - uTime * aStyle.y * calm + aStyle.x * 6.2831853;
    float expand = pow(max(life, 0.0001), 1.18);
    float curlAmp = (0.012 + aMotion.w * expand) * calm;
    // Delicate helical S-curl with whisper-soft evening mountain breeze drift
    vec3 wispOffset = vec3(
      sin(curlPhase) * curlAmp + expand * 0.065 * calm,
      riseY,
      cos(curlPhase * 0.84 + 1.15) * curlAmp * 0.82 - expand * 0.038 * calm
    );
    worldPos = position + wispOffset;

    float lifeEnv = smoothstep(0.0, 0.13, life) * pow(max(1.0 - smoothstep(0.28, 1.0, life), 0.0001), 1.42);
    float breathe = 0.88 + 0.12 * sin(uTime * 0.9 + aStyle.x * 5.0);
    // Softly visible day & night across all seasons
    float dayAdapt = mix(1.0, 0.78, uDayFactor);
    vAlpha = lifeEnv * breathe * dayAdapt * uIncenseSeason * uMobileSoften;
    pointSizePx = aStyle.z * (0.58 + 0.82 * pow(max(life, 0.0001), 0.65));
  } else if (aKind < 2.5) {
    // -----------------------------------------------------------------------
    // Layer 2: Concentric Soft Water-Ripple Sparkles (Koi Pond & Onsen Spout)
    // -----------------------------------------------------------------------
    float isKoiSite = 1.0 - step(0.5, aStyle.w);
    float koiBoost = mix(1.0, clamp(uKoiRippleBoost, 1.0, 2.2), isKoiSite);
    float cycle = fract(uTime * aMotion.z * (1.0 + (koiBoost - 1.0) * 0.35) + aMotion.w);
    vLife = cycle;

    // Smooth concentric radial expansion + subtle capillary tangential shimmer
    float ringR = (0.06 + pow(max(cycle, 0.0001), 0.78) * aMotion.y * (1.0 + (koiBoost - 1.0) * 0.22));
    float ang = aMotion.x + sin(uTime * 0.55 + aStyle.x * 6.2831853) * 0.14 * calm;
    float wobble = sin(uTime * 1.4 + aStyle.x * 9.0) * 0.025 * calm;
    float hoverBob = sin(cycle * 3.14159265) * 0.008;

    worldPos = vec3(
      position.x + cos(ang) * (ringR + wobble),
      position.y + hoverBob,
      position.z + sin(ang) * (ringR - wobble * 0.8)
    );

    float ringEnv = smoothstep(0.0, 0.16, cycle) * pow(max(1.0 - smoothstep(0.30, 1.0, cycle), 0.0001), 1.25);
    float rawTwinkle = 0.5 + 0.5 * sin(uTime * aStyle.y + aStyle.x * 11.3);
    float twinkle = 0.55 + 0.45 * pow(max(rawTwinkle, 0.0001), 1.8);
    twinkle = mix(twinkle, 0.75, uReducedMotion * 0.75);
    // Shimmers gracefully both day (sunlit caustics) & night (lantern/moon glints)
    float dayLevel = mix(0.92, 1.0, uDayFactor);
    vAlpha = ringEnv * twinkle * dayLevel * uRippleSeason * koiBoost * uMobileSoften;
    pointSizePx = aStyle.z * (0.68 + 0.62 * cycle) * (1.0 + (koiBoost - 1.0) * 0.16);
  } else {
    // -----------------------------------------------------------------------
    // Layer 3: 12-Firefly Golden Burst around Inari Shrine Brass Suzu Bell
    // -----------------------------------------------------------------------
    if (uInariBurstAge < 0.0 || uInariBurstAge >= 3.8) {
      vAlpha = 0.0;
    } else {
      float u = clamp(uInariBurstAge / 3.8, 0.0, 1.0);
      float easeOut = 1.0 - pow(max(1.0 - u, 0.0001), 2.6);
      float burstCalm = mix(1.0, 0.35, uReducedMotion);
      float angle = aMotion.x + uInariBurstSeed + u * aMotion.w * burstCalm;
      float rad = 0.08 + easeOut * aMotion.y * burstCalm;
      float lift = (0.06 + pow(max(u, 0.0001), 0.76) * aMotion.z) * (0.55 + 0.45 * burstCalm)
                 + sin(u * 9.4247 + aStyle.x * 6.2831853) * 0.08 * burstCalm;

      worldPos = vec3(
        position.x + cos(angle) * rad,
        max(0.85, position.y + lift),
        position.z + sin(angle) * rad
      );

      float env = smoothstep(0.0, 0.08, u) * pow(max(1.0 - smoothstep(0.28, 1.0, u), 0.0001), 1.35);
      float sparkle = 0.58 + 0.42 * sin(uInariBurstAge * aStyle.y + aStyle.x * 12.566);
      float dayVis = mix(1.0, 0.64, uDayFactor);
      vAlpha = env * sparkle * dayVis * uMobileSoften;
      vLife = u;
      pointSizePx = aStyle.z * (0.82 + 0.52 * (1.0 - u * 0.45) * sparkle);
    }
  }

  if (vAlpha <= 0.003) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }

  vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
  float dist = max(1.4, -mvPos.z);
  float distScale = clamp(14.0 / dist, 0.34, 2.35);

  float maxPx = aKind < 0.5 ? 22.0 : (aKind < 1.5 ? 36.0 : (aKind < 2.5 ? 28.0 : 26.0));
  gl_PointSize = clamp(pointSizePx * distScale * uPixelRatio, 2.0, maxPx * uPixelRatio);
  gl_Position = projectionMatrix * mvPos;
}
`;

const JAPAN_MICRO_VFX_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform float uDayFactor;
uniform float uAutumnWeight;
uniform float uWinterWeight;

varying float vKind;
varying float vAlpha;
varying float vLife;
varying float vSeed;
varying float vTint;

void main() {
  if (vAlpha <= 0.003) discard;

  vec2 p = gl_PointCoord - vec2(0.5);
  float r2 = dot(p, p);
  if (r2 >= 0.25) discard;

  vec3 col = vec3(0.0);
  float alpha = 0.0;

  if (vKind < 0.5) {
    // -----------------------------------------------------------------------
    // Layer 0: Pinpoint Bioluminescent Firefly / Sunlit Forest Mote
    // -----------------------------------------------------------------------
    float core = exp(-r2 * 36.0);
    float aura = exp(-r2 * 7.8) * 0.52;
    float feather = 1.0 - smoothstep(0.03, 0.25, r2);
    float shape = (core + aura) * feather;

    // Warm chartreuse-gold <-> honey-amber bioluminescence (subtle HDR core for Desktop bloom)
    vec3 chartreuse = vec3(1.24, 1.48, 0.42);
    vec3 honeyGold = vec3(1.52, 1.04, 0.34);
    vec3 nightCol = mix(chartreuse, honeyGold, clamp(vTint + uAutumnWeight * 0.35, 0.0, 1.0));
    vec3 winterFrostGold = vec3(1.06, 1.12, 1.24);
    nightCol = mix(nightCol, winterFrostGold, uWinterWeight * 0.42);

    vec3 dayPollen = vec3(1.12, 1.04, 0.72);
    col = mix(nightCol, dayPollen, uDayFactor * 0.72);
    alpha = clamp(shape * vAlpha * 0.88, 0.0, 0.92);
  } else if (vKind < 1.5) {
    // -----------------------------------------------------------------------
    // Layer 1: Slender Sinuous Curling Temple Incense Wisp Filament
    // -----------------------------------------------------------------------
    // Carve an S-curving narrow tendril across gl_PointCoord (never a chunky round dot!)
    float sway = sin(p.y * 10.5 + vSeed * 6.2831853 - uTime * 1.65) * (0.045 + 0.095 * vLife);
    float dx = p.x + sway;
    float tightLat = mix(42.0, 11.0, vLife);
    float filament = exp(-dx * dx * tightLat) * exp(-p.y * p.y * 7.8);
    float veil = exp(-r2 * 9.5) * 0.24 * smoothstep(0.18, 0.85, vLife);
    float feather = 1.0 - smoothstep(0.04, 0.25, r2);
    float shape = (filament * 0.92 + veil) * feather;

    // Tiny warm ember blush right at burner tip -> translucent sandalwood pearl-silver smoke
    float emberBase = 1.0 - smoothstep(0.0, 0.20, vLife);
    vec3 emberGlow = vec3(1.05, 0.56, 0.24);
    vec3 nightSmoke = mix(vec3(0.66, 0.72, 0.82), vec3(0.84, 0.78, 0.72), vTint * 0.45);
    vec3 daySmoke = vec3(0.86, 0.84, 0.80);
    vec3 smokeCol = mix(nightSmoke, daySmoke, uDayFactor);

    col = mix(smokeCol, emberGlow, emberBase * 0.55);
    alpha = clamp(shape * vAlpha * 0.44, 0.0, 0.46);
  } else if (vKind < 2.5) {
    // -----------------------------------------------------------------------
    // Layer 2: Concentric Soft Water-Ripple Glint & Micro-Caustic Star
    // -----------------------------------------------------------------------
    // Foreshortened horizontal ripple disc + delicate concentric ring crest + diamond glint
    vec2 q = vec2(p.x * 0.74, p.y * 1.48);
    float qr = length(q);
    float targetR = mix(0.07, 0.30, vLife);
    float dRing = qr - targetR;
    float ringBand = exp(-dRing * dRing * 62.0) * 0.65;
    float diamond = exp(-abs(p.x) * 15.0 - abs(p.y) * 22.0) * 0.85;
    float centerGlow = exp(-dot(q, q) * 20.0) * 0.42;
    float feather = 1.0 - smoothstep(0.03, 0.25, r2);
    float shape = (ringBand + diamond + centerGlow) * feather;

    float isOnsen = step(0.5, vTint);
    // Night: warm lantern gold + moonlit jade on Koi Pond; mineral turquoise + warm lantern shimmer on Onsen
    vec3 koiNight = mix(vec3(1.24, 0.86, 0.38), vec3(0.56, 0.88, 1.06), fract(vSeed * 3.7));
    vec3 onsenNight = mix(vec3(0.56, 1.04, 0.98), vec3(1.18, 0.82, 0.44), fract(vSeed * 5.3));
    vec3 nightWater = mix(koiNight, onsenNight, isOnsen);

    // Day: crisp sunlit diamond-pearl & sky-silver surface glints
    vec3 dayWater = mix(vec3(1.08, 1.12, 1.04), vec3(0.86, 1.08, 1.14), isOnsen * 0.55);
    col = mix(nightWater, dayWater, uDayFactor);
    col = mix(col, vec3(0.92, 1.02, 1.15), uWinterWeight * 0.25);

    alpha = clamp(shape * vAlpha * 0.56, 0.0, 0.62);
  } else {
    // -----------------------------------------------------------------------
    // Layer 3: Inari Shrine Suzu Bell 12-Firefly Sacred Golden Burst
    // -----------------------------------------------------------------------
    float core = exp(-r2 * 34.0);
    float aura = exp(-r2 * 7.2) * 0.58;
    float feather = 1.0 - smoothstep(0.03, 0.25, r2);
    float shape = (core + aura) * feather;

    vec3 sacredGold = vec3(1.62, 1.24, 0.44);
    vec3 vermilionAmber = vec3(1.48, 0.86, 0.30);
    col = mix(sacredGold, vermilionAmber, clamp(vTint, 0.0, 1.0));
    alpha = clamp(shape * vAlpha * 0.94, 0.0, 0.95);
  }

  if (alpha <= 0.002) discard;

  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`;

// ---------------------------------------------------------------------------
// Deterministic Geometry Builder (Mobile Subset First -> Desktop Extra Second)
// ---------------------------------------------------------------------------

interface ParticleWriteCursor {
  index: number;
  readonly positions: Float32Array;
  readonly kinds: Float32Array;
  readonly motions: Float32Array;
  readonly styles: Float32Array;
}

function pushParticle(
  cursor: ParticleWriteCursor,
  x: number,
  y: number,
  z: number,
  kind: JapanMicroVfxKind,
  m0: number,
  m1: number,
  m2: number,
  m3: number,
  s0: number,
  s1: number,
  s2: number,
  s3: number,
): void {
  const i = cursor.index;
  const i3 = i * 3;
  const i4 = i * 4;

  cursor.positions[i3] = x;
  cursor.positions[i3 + 1] = y;
  cursor.positions[i3 + 2] = z;

  cursor.kinds[i] = kind;

  cursor.motions[i4] = m0;
  cursor.motions[i4 + 1] = m1;
  cursor.motions[i4 + 2] = m2;
  cursor.motions[i4 + 3] = m3;

  cursor.styles[i4] = s0;
  cursor.styles[i4 + 1] = s1;
  cursor.styles[i4 + 2] = s2;
  cursor.styles[i4 + 3] = s3;

  cursor.index = i + 1;
}

function populateFireflyBatch(
  cursor: ParticleWriteCursor,
  rng: () => number,
  bambooCount: number,
  koiCount: number,
): void {
  // 1a. Arashiyama Bamboo Grove (X: [-15.2, -9.2], Z: [-5.4, 4.6], strictly outside cabin cutout)
  for (let i = 0; i < bambooCount; i++) {
    const t = (i + rng() * 0.85) / bambooCount;
    // Frame both sides of central stone corridor (X ~ -11.6) plus delicate corridor floaters
    const lane = i % 3;
    const x =
      lane === 0
        ? -15.0 + rng() * 2.3
        : lane === 1
          ? -10.9 + rng() * 1.65
          : -12.6 + rng() * 1.9;
    const z = -5.2 + t * 9.6 + (rng() - 0.5) * 0.7;
    const y = 0.52 + rng() * 2.45;

    const rx = 0.24 + rng() * 0.42;
    const ry = 0.14 + rng() * 0.28;
    const rz = 0.26 + rng() * 0.46;
    const speed = 0.26 + rng() * 0.34;

    const phase = rng() * Math.PI * 2;
    const pulseFreq = 0.85 + rng() * 1.25;
    const sizePx = 9.0 + rng() * 5.0;
    const warmth = rng() * 0.75;

    pushParticle(cursor, x, y, z, 0, rx, ry, rz, speed, phase, pulseFreq, sizePx, warmth);
  }

  // 1b. Koi Pond & Taiko-bashi Bridge Fringe (X: [9.1, 14.8], Z: [1.5, 8.2], strictly outside cabin)
  for (let i = 0; i < koiCount; i++) {
    const angle = (i / koiCount) * Math.PI * 2 + (rng() - 0.5) * 0.5;
    const rad = 0.55 + Math.sqrt(rng()) * 2.35;
    const x = Math.max(9.1, Math.min(14.8, 11.9 + Math.cos(angle) * rad * 0.95));
    const z = Math.max(1.5, Math.min(8.2, 4.85 + Math.sin(angle) * rad * 1.15));
    const y = 0.24 + rng() * 1.75;

    const rx = 0.22 + rng() * 0.38;
    const ry = 0.12 + rng() * 0.24;
    const rz = 0.22 + rng() * 0.40;
    const speed = 0.28 + rng() * 0.36;

    const phase = rng() * Math.PI * 2;
    const pulseFreq = 0.92 + rng() * 1.35;
    const sizePx = 8.5 + rng() * 5.2;
    const warmth = 0.25 + rng() * 0.75;

    pushParticle(cursor, x, y, z, 0, rx, ry, rz, speed, phase, pulseFreq, sizePx, warmth);
  }
}

function populateIncenseBatch(
  cursor: ParticleWriteCursor,
  rng: () => number,
  inariCount: number,
  jizoCount: number,
  phaseBandOffset: number,
): void {
  // 2a. Prop_Inari_Shrine Incense Burner (12.2, 1.35, -12.0) — 3 micro-stick cluster
  for (let i = 0; i < inariCount; i++) {
    const stickIdx = i % 3;
    const stickOffsetX = (stickIdx - 1) * 0.032 + (rng() - 0.5) * 0.012;
    const stickOffsetZ = (stickIdx === 1 ? 0.015 : -0.012) + (rng() - 0.5) * 0.012;
    const lifeOffset = ((i + phaseBandOffset + rng() * 0.32) / inariCount) % 1.0;
    const riseSpeed = 0.20 + rng() * 0.06; // graceful ~4-5s ascent
    const riseHeight = 0.96 + rng() * 0.26;
    const curlAmp = 0.065 + rng() * 0.045;

    const seed = rng();
    const curlFreq = 1.15 + rng() * 0.55;
    const sizePx = 12.5 + rng() * 5.5;

    pushParticle(
      cursor,
      INARI_INCENSE_ORIGIN[0] + stickOffsetX,
      INARI_INCENSE_ORIGIN[1],
      INARI_INCENSE_ORIGIN[2] + stickOffsetZ,
      1,
      lifeOffset,
      riseSpeed,
      riseHeight,
      curlAmp,
      seed,
      curlFreq,
      sizePx,
      0.0, // Inari shrine
    );
  }

  // 2b. Prop_Jizo_Shrine Kōro Incense Burner (-11.8, 0.45, 10.6) — 3 micro-stick cluster
  for (let i = 0; i < jizoCount; i++) {
    const stickIdx = i % 3;
    const stickOffsetX = (stickIdx - 1) * 0.028 + (rng() - 0.5) * 0.010;
    const stickOffsetZ = (stickIdx === 1 ? -0.014 : 0.012) + (rng() - 0.5) * 0.010;
    const lifeOffset = ((i + phaseBandOffset + rng() * 0.32) / jizoCount) % 1.0;
    const riseSpeed = 0.22 + rng() * 0.06;
    const riseHeight = 0.78 + rng() * 0.22;
    const curlAmp = 0.055 + rng() * 0.040;

    const seed = rng();
    const curlFreq = 1.25 + rng() * 0.55;
    const sizePx = 11.5 + rng() * 5.0;

    pushParticle(
      cursor,
      JIZO_INCENSE_ORIGIN[0] + stickOffsetX,
      JIZO_INCENSE_ORIGIN[1],
      JIZO_INCENSE_ORIGIN[2] + stickOffsetZ,
      1,
      lifeOffset,
      riseSpeed,
      riseHeight,
      curlAmp,
      seed,
      curlFreq,
      sizePx,
      1.0, // Jizo shrine
    );
  }
}

function populateWaterRippleBatch(
  cursor: ParticleWriteCursor,
  rng: () => number,
  koiCount: number,
  onsenCount: number,
  phaseBandOffset: number,
): void {
  // 3a. Koi Pond Concentric Soft Ripple Sparkles (hovering 2cm above waterY = -0.16m -> Y = -0.14m)
  for (let i = 0; i < koiCount; i++) {
    const useCenterB = i % 3 === 2;
    const center = useCenterB ? KOI_RIPPLE_CENTER_B : KOI_RIPPLE_CENTER_A;
    const angle = (i / koiCount) * Math.PI * 2 + (rng() - 0.5) * 0.35;
    const maxRadius = useCenterB ? 0.85 + rng() * 0.55 : 0.95 + rng() * 0.85;
    const cycleSpeed = 0.22 + rng() * 0.12;
    const phaseOffset = ((i * 0.37 + phaseBandOffset + rng() * 0.25) % 1.0);

    const seed = rng();
    const shimmerFreq = 2.2 + rng() * 1.8;
    const sizePx = 10.5 + rng() * 5.5;
    const siteTint = rng() * 0.45; // < 0.5 => Koi Pond palette

    pushParticle(
      cursor,
      center[0],
      center[1],
      center[2],
      2,
      angle,
      maxRadius,
      cycleSpeed,
      phaseOffset,
      seed,
      shimmerFreq,
      sizePx,
      siteTint,
    );
  }

  // 3b. Onsen Bamboo Spout & Pool Concentric Ripple Sparkles (hovering 2cm above waterY = 0.22m -> Y = 0.24m)
  for (let i = 0; i < onsenCount; i++) {
    // 62.5% tightly centered on the pouring bamboo kakehi spout splash; 37.5% across pool warmth ripples
    const nearSpout = i % 8 < 5;
    const center = nearSpout ? ONSEN_SPOUT_RIPPLE_CENTER : ONSEN_POOL_RIPPLE_CENTER;
    const angle = (i / onsenCount) * Math.PI * 2 + (rng() - 0.5) * 0.42;
    const maxRadius = nearSpout ? 0.42 + rng() * 0.42 : 0.75 + rng() * 0.65;
    const cycleSpeed = nearSpout ? 0.34 + rng() * 0.14 : 0.24 + rng() * 0.10;
    const phaseOffset = ((i * 0.41 + phaseBandOffset + rng() * 0.22) % 1.0);

    const seed = rng();
    const shimmerFreq = 2.6 + rng() * 1.9;
    const sizePx = nearSpout ? 9.5 + rng() * 4.8 : 11.0 + rng() * 5.2;
    const siteTint = 0.55 + rng() * 0.45; // >= 0.5 => Onsen Spout/Pool palette

    pushParticle(
      cursor,
      center[0],
      center[1],
      center[2],
      2,
      angle,
      maxRadius,
      cycleSpeed,
      phaseOffset,
      seed,
      shimmerFreq,
      sizePx,
      siteTint,
    );
  }
}

function populateInariBurstBatch(
  cursor: ParticleWriteCursor,
  rng: () => number,
  count: number,
): void {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.34;
    const maxR = 1.05 + rng() * 1.15;
    const riseH = 0.85 + rng() * 1.15;
    const swirlSpeed = (i % 2 === 0 ? 1 : -1) * (1.8 + rng() * 1.6);

    const seed = rng();
    const pulseFreq = 5.2 + rng() * 4.4;
    const sizePx = 11.5 + rng() * 5.8;
    const warmth = rng() * 0.78;

    pushParticle(
      cursor,
      INARI_SUZU_BURST_ORIGIN[0] + (rng() - 0.5) * 0.16,
      INARI_SUZU_BURST_ORIGIN[1] + (rng() - 0.5) * 0.14,
      INARI_SUZU_BURST_ORIGIN[2] + (rng() - 0.5) * 0.16,
      3,
      angle,
      maxR,
      riseH,
      swirlSpeed,
      seed,
      pulseFreq,
      sizePx,
      warmth,
    );
  }
}

function buildJapanMicroVfxGeometry(initialMobile: boolean): THREE.BufferGeometry {
  const rng = createRng(913579);
  const total = JAPAN_MICRO_VFX_DESKTOP_COUNT;

  const positions = new Float32Array(total * 3);
  const kinds = new Float32Array(total);
  const motions = new Float32Array(total * 4);
  const styles = new Float32Array(total * 4);

  const cursor: ParticleWriteCursor = {
    index: 0,
    positions,
    kinds,
    motions,
    styles,
  };

  // Pass 1: Mobile-active balanced subset [0 .. JAPAN_MICRO_VFX_MOBILE_COUNT)
  populateFireflyBatch(cursor, rng, MOBILE_FIREFLY_BAMBOO, MOBILE_FIREFLY_KOI);
  populateIncenseBatch(cursor, rng, MOBILE_INCENSE_INARI, MOBILE_INCENSE_JIZO, 0.0);
  populateWaterRippleBatch(cursor, rng, MOBILE_RIPPLE_KOI, MOBILE_RIPPLE_ONSEN, 0.0);
  populateInariBurstBatch(cursor, rng, INARI_BURST_FIREFLY_COUNT);

  // Pass 2: Desktop-only enrichment subset [JAPAN_MICRO_VFX_MOBILE_COUNT .. JAPAN_MICRO_VFX_DESKTOP_COUNT)
  populateFireflyBatch(cursor, rng, EXTRA_FIREFLY_BAMBOO, EXTRA_FIREFLY_KOI);
  populateIncenseBatch(cursor, rng, EXTRA_INCENSE_INARI, EXTRA_INCENSE_JIZO, 0.5);
  populateWaterRippleBatch(cursor, rng, EXTRA_RIPPLE_KOI, EXTRA_RIPPLE_ONSEN, 0.5);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
  geometry.setAttribute('aMotion', new THREE.BufferAttribute(motions, 4));
  geometry.setAttribute('aStyle', new THREE.BufferAttribute(styles, 4));
  geometry.setDrawRange(
    0,
    initialMobile ? JAPAN_MICRO_VFX_MOBILE_COUNT : JAPAN_MICRO_VFX_DESKTOP_COUNT,
  );
  // Generous sanctuary bounding sphere spanning the full 36m x 34m Kyoto estate
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.5, 0), 24.0);

  return geometry;
}

// ---------------------------------------------------------------------------
// Public Factory
// ---------------------------------------------------------------------------

export function createJapanMicroVfx(
  preferMobile: boolean,
  options?: JapanMicroVfxOptions,
): JapanMicroVfxController {
  const mountOnMobile = options?.mountOnMobile ?? false;
  let currentMobile = preferMobile;
  let wideDioramaCulled = false;
  let mountedParent: THREE.Object3D | null = null;

  const shouldMountInitially = !preferMobile || mountOnMobile;
  const geometry = buildJapanMicroVfxGeometry(preferMobile);

  const uniforms: JapanMicroVfxUniforms = {
    uTime: { value: 0 },
    uDayFactor: { value: 0 },
    uFireflySeason: { value: 1 },
    uFireflyEmergence: { value: 1 },
    uIncenseSeason: { value: 1 },
    uRippleSeason: { value: 1 },
    uKoiRippleBoost: { value: 1 },
    uInariBurstAge: { value: -1 },
    uInariBurstSeed: { value: 0 },
    uAutumnWeight: { value: 0 },
    uWinterWeight: { value: 0 },
    uReducedMotion: { value: 0 },
    uPixelRatio: {
      value:
        typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
    },
    uMobileSoften: { value: preferMobile ? 0.88 : 1.0 },
  };

  const material = new THREE.ShaderMaterial({
    name: 'Mat_JP_Micro_Vfx_Points',
    uniforms,
    vertexShader: JAPAN_MICRO_VFX_VERTEX_SHADER,
    fragmentShader: JAPAN_MICRO_VFX_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'Japan_Micro_Vfx';
  points.castShadow = false;
  points.receiveShadow = false;
  points.frustumCulled = false;
  points.renderOrder = 13;
  points.visible = shouldMountInitially;

  // Zero-allocation animation state
  let initialized = false;
  let lastRawTime = 0;
  let motionTime = 0;
  let lastDrawIsMobile = preferMobile;
  let inariBurstAge = -1;
  let inariBurstSeed = 0;

  const triggerInariFireflyBurst = (): void => {
    inariBurstAge = 0;
    inariBurstSeed = (inariBurstSeed + 1.37) % (Math.PI * 2);
    uniforms.uInariBurstAge.value = 0;
    uniforms.uInariBurstSeed.value = inariBurstSeed;
  };

  const syncAttachmentAndVisibility = (): void => {
    const allowOnCurrentTier = !currentMobile || mountOnMobile;
    if (mountedParent) {
      if (allowOnCurrentTier && points.parent !== mountedParent) {
        mountedParent.add(points);
      } else if (!allowOnCurrentTier && points.parent === mountedParent) {
        mountedParent.remove(points);
      }
    }
    points.visible = allowOnCurrentTier && !(currentMobile && wideDioramaCulled);
  };

  const attachTo = (parent: THREE.Object3D): boolean => {
    mountedParent = parent;
    syncAttachmentAndVisibility();
    return points.parent === parent;
  };

  const setMobileMode = (isMobile: boolean, hideInWideDiorama = false): void => {
    currentMobile = isMobile;
    wideDioramaCulled = hideInWideDiorama;

    if (lastDrawIsMobile !== isMobile) {
      lastDrawIsMobile = isMobile;
      geometry.setDrawRange(
        0,
        isMobile ? JAPAN_MICRO_VFX_MOBILE_COUNT : JAPAN_MICRO_VFX_DESKTOP_COUNT,
      );
      uniforms.uMobileSoften.value = isMobile ? 0.88 : 1.0;
    }

    syncAttachmentAndVisibility();
  };

  const update = (
    time: number,
    dayFactor: number,
    seasonValue: number,
    reducedMotion: boolean,
    options?: JapanMicroVfxUpdateOptions,
  ): void => {
    const safeTime = Number.isFinite(time) ? time : 0;
    const motionScale = reducedMotion ? 0.18 : 1.0;

    let stepDt = 0;
    if (!initialized) {
      initialized = true;
      lastRawTime = safeTime;
      motionTime = safeTime * motionScale;
    } else {
      const rawDt = safeTime - lastRawTime;
      lastRawTime = safeTime;
      if (rawDt >= 0 && rawDt <= 1.0) {
        stepDt = Math.min(rawDt, 0.1);
        motionTime += stepDt * motionScale;
      } else {
        // Non-monotonic or large scrub jump (e.g. deterministic snapshot)
        motionTime = safeTime * motionScale;
      }
    }

    if (inariBurstAge >= 0) {
      inariBurstAge += stepDt;
      if (inariBurstAge >= INARI_BURST_DURATION_SEC) {
        inariBurstAge = -1;
      }
    }

    const day = clamp01(dayFactor);
    const s = wrapSeason(seasonValue);
    const springW = cyclicSeasonWeight(s, 0.0, 0.22, 0.96);
    const summerW = cyclicSeasonWeight(s, 1.0, 0.25, 1.04);
    const autumnW = cyclicSeasonWeight(s, 2.0, 0.25, 1.04);
    const winterW = cyclicSeasonWeight(s, 3.0, 0.22, 0.96);

    // Fireflies peak in Summer & Autumn twilight, linger delicately in Spring, quiet in Winter
    const fireflySeason = clamp01(
      0.22 + 0.78 * Math.max(summerW, autumnW * 0.88) + springW * 0.26,
    );
    const fireflyEmergence =
      options?.fireflyIntensity !== undefined
        ? clamp01(options.fireflyIntensity)
        : 1.0 - smoothstep(0.08, 0.35, day);
    const koiRippleBoost =
      options?.koiRippleBoost !== undefined && Number.isFinite(options.koiRippleBoost)
        ? Math.max(1.0, Math.min(2.2, options.koiRippleBoost))
        : 1.0;
    // Incense wisps glow gently year-round (slightly crisper in cool Autumn/Winter air)
    const incenseSeason = 1.0 + 0.14 * winterW + 0.08 * autumnW;
    // Water ripples shimmer year-round (subtly calmer in deep Winter)
    const rippleSeason = 1.0 - 0.16 * winterW;

    uniforms.uTime.value = motionTime;
    uniforms.uDayFactor.value = day;
    uniforms.uFireflySeason.value = fireflySeason;
    uniforms.uFireflyEmergence.value = fireflyEmergence;
    uniforms.uIncenseSeason.value = incenseSeason;
    uniforms.uRippleSeason.value = rippleSeason;
    uniforms.uKoiRippleBoost.value = koiRippleBoost;
    uniforms.uInariBurstAge.value = inariBurstAge;
    uniforms.uInariBurstSeed.value = inariBurstSeed;
    uniforms.uAutumnWeight.value = autumnW;
    uniforms.uWinterWeight.value = winterW;
    uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
    uniforms.uPixelRatio.value =
      typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
  };

  const dispose = (): void => {
    if (points.parent) {
      points.parent.remove(points);
    }
    mountedParent = null;
    geometry.dispose();
    material.dispose();
  };

  return {
    points,
    geometry,
    material,
    uniforms,
    mountOnMobile,
    shouldMountInitially,
    desktopVertexCount: JAPAN_MICRO_VFX_DESKTOP_COUNT,
    mobileVertexCount: JAPAN_MICRO_VFX_MOBILE_COUNT,
    layerCounts: JAPAN_MICRO_VFX_LAYER_COUNTS,
    attachTo,
    setMobileMode,
    triggerInariFireflyBurst,
    update,
    dispose,
  };
}
