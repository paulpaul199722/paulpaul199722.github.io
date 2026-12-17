import * as THREE from 'three';
import { CABIN_ARCHITECTURE } from '../scene/cabinContract';
import {
  evaluateTimePhaseAtmosphere,
  wrapTimePhase,
} from '../state/cabinStore';

/**
 * Runtime frame parameters driving the 4-season Oklab botanical foliage palette,
 * dappled leaf-shadow depth sync, dynamic Cycles RGB lightmap blending, exterior
 * winter snow accumulation, snow-cap emergence, and exterior window frost/rain glass.
 */
export type SeasonPerfTier = 'high' | 'balanced' | 'low';

export interface SeasonShaderParams {
  time: number;
  seasonValue: number;
  dayFactor: number;
  timePhase?: number;
  interiorWarmth: number;
  fireplaceGlow: number;
  gardenGlow: number;
  blindsOpen: number;
  windStrength?: number;
  rainIntensity?: number;
  cutawayFactor?: number;
  roofCutaway?: boolean;
  stringLightsGlow?: number;
  isMobile?: boolean;
  perfTier?: SeasonPerfTier;
  readonly qualityMode?: 'eco' | 'ultra';
  readonly singleLightBoost?: number;
}

export type SeasonMaterialsUpdateParams = SeasonShaderParams;

export interface ApplySeasonMaterialsOptions {
  readonly isMobile?: boolean;
  readonly perfTier?: SeasonPerfTier;
  readonly qualityMode?: 'eco' | 'ultra';
}

export interface SeasonDebugStats {
  patchedStatic: number;
  patchedFoliage: number;
  patchedFoliageDepth: number;
  patchedBlooms: number;
  patchedSnow: number;
  patchedGlass: number;
  patchedExteriorGlass: number;
  patchedStairGlass: number;
  patchedMirror: number;
  collapsedFoundationTris: number;
}

export interface SeasonMaterialsController {
  update(params: SeasonMaterialsUpdateParams): void;
  setQuality(isMobile: boolean, perfTier?: SeasonPerfTier): void;
  setPerfTier(tier: SeasonPerfTier): void;
  setQualityMode(mode: 'eco' | 'ultra', isMobile?: boolean): void;
  getDebugStats(): SeasonDebugStats;
  dispose(): void;
}

// 0=pine, 1=maple, 2=birch, 3=shrub/fern/reed, 4=spring micro-blooms
type FoliageSpeciesCode = 0 | 1 | 2 | 3 | 4;

interface SharedSeasonUniforms {
  uTime: { value: number };
  uSeason: { value: number };
  uDayFactor: { value: number };
  uSpringWeight: { value: number };
  uWinterWeight: { value: number };
  uDeciduousShrink: { value: number };
  uSnowScaleY: { value: number };
  uWindStrength: { value: number };
  uRainIntensity: { value: number };
  uCutawayFactor: { value: number };
  uStringLightsGlow: { value: number };
  uInteriorWarmth: { value: number };
  uFireplaceGlow: { value: number };
  uGardenGlow: { value: number };
  uBlindsOpen: { value: number };
  uSingleLightBoost: { value: number };
  uSkyBounceColor: { value: THREE.Color };
  uSkyBounceStrength: { value: number };
  uWarmSpillColor: { value: THREE.Color };
  uHearthSpillColor: { value: THREE.Color };
  uGlassBaseOpacity: { value: number };
  uGlassFresnelBoost: { value: number };
}

const STATIC_GROUP_NAMES = new Set(['Cabin_Static', 'Roof_Detachable', 'Tree_Trunks']);
const SKIP_GROUP_NAMES = new Set(['Lights_Emissive', 'Col_Walkable']);

// Seasonal sky bounce linear colors & strengths (Night twilight -> Seasonal Day)
const NIGHT_SKY_BOUNCE = new THREE.Color('#4f76b8');
const MIDNIGHT_SKY_BOUNCE = new THREE.Color('#223966');
const DAWN_SKY_BOUNCE = new THREE.Color('#d2b2be');
const DUSK_SKY_BOUNCE = new THREE.Color('#d68b58');
const SEASON_DAY_SKY_BOUNCE: readonly THREE.Color[] = [
  new THREE.Color('#9cc4f0'), // 0: Spring crisp Nordic sky
  new THREE.Color('#86bcf4'), // 1: Summer clear azure sky
  new THREE.Color('#a4b8d6'), // 2: Autumn crisp slate-gold sky
  new THREE.Color('#b6d2f5'), // 3: Winter glacial skylight bounce
];
const SEASON_DAY_SKY_STRENGTH: readonly number[] = [0.85, 0.92, 0.78, 0.90];
const NIGHT_SKY_STRENGTH = 0.24;

const WARM_SPILL_COLOR = new THREE.Color(1.0, 0.56, 0.22); // 2450K molten amber-gold
const DUSK_WARM_SPILL_COLOR = new THREE.Color(1.0, 0.50, 0.17); // Rich sunset lantern spill
const HEARTH_SPILL_COLOR = new THREE.Color(1.0, 0.36, 0.09); // 1950K rich fireplace hearth glow

const SCRATCH_COLOR_A = new THREE.Color();
const SCRATCH_COLOR_B = new THREE.Color();
const SCRATCH_BOX = new THREE.Box3();
const SCRATCH_VEC3 = new THREE.Vector3();

interface SeasonMoodWeights {
  blueHour: number;
  midnight: number;
  dawn: number;
  noon: number;
  dusk: number;
}

const SCRATCH_MOOD: SeasonMoodWeights = {
  blueHour: 1,
  midnight: 0,
  dawn: 0,
  noon: 0,
  dusk: 0,
};
const SCRATCH_TRI_V0 = new THREE.Vector3();
const SCRATCH_TRI_V1 = new THREE.Vector3();
const SCRATCH_TRI_V2 = new THREE.Vector3();

// ---------------------------------------------------------------------------
// Math & Season Curve Helpers
// ---------------------------------------------------------------------------

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function wrapSeason(seasonValue: number): number {
  return ((seasonValue % 4) + 4) % 4;
}

function computeSeasonMoodWeightsInto(
  phase: number,
  target: SeasonMoodWeights,
): SeasonMoodWeights {
  const p = wrapTimePhase(phase);
  target.blueHour = 0;
  target.midnight = 0;
  target.dawn = 0;
  target.noon = 0;
  target.dusk = 0;
  if (p >= 0.06 && p < 0.28) {
    const t = smoothstep(0.06, 0.28, p);
    target.blueHour = 1 - t;
    target.midnight = t;
  } else if (p >= 0.28 && p < 0.56) {
    const t = smoothstep(0.28, 0.56, p);
    target.midnight = 1 - t;
    target.dawn = t;
  } else if (p >= 0.56 && p < 0.68) {
    const t = smoothstep(0.56, 0.68, p);
    target.dawn = 1 - t;
    target.noon = t;
  } else if (p >= 0.68 && p < 0.84) {
    const t = smoothstep(0.68, 0.84, p);
    target.noon = 1 - t;
    target.dusk = t;
  } else {
    const dist = p >= 0.84 ? p - 0.84 : p + 0.16;
    const t = smoothstep(0, 0.22, dist);
    target.dusk = 1 - t;
    target.blueHour = t;
  }
  return target;
}

/**
 * Smooth cyclic spring weight in [0, 1] across seasonValue in [0, 4):
 * - Spring (0.0) -> 1.0 (full wildflower micro-blooms)
 * - Late Spring into early Summer (0.38..0.88) -> smoothly fades to 0.0
 * - Summer (1.0), Autumn (2.0), Winter (3.0) -> 0.0
 * - Late Winter thaw (3.30..3.85) -> smoothly buds back to 1.0 before Spring wrap
 */
function computeSpringWeight(seasonWrapped: number): number {
  if (seasonWrapped <= 0.92) {
    return 1.0 - smoothstep(0.38, 0.88, seasonWrapped);
  }
  if (seasonWrapped >= 3.25) {
    return smoothstep(3.3, 3.85, seasonWrapped);
  }
  return 0.0;
}

/**
 * Smooth cyclic winter weight in [0, 1] across seasonValue in [0, 4):
 * - Spring (0.0), Summer (1.0), Autumn (2.0) -> 0.0 (snow-free)
 * - Late Autumn (2.15..2.95) -> ramps smoothly to 1.0
 * - Winter (3.0) -> 1.0 (full winter snow)
 * - Late Winter thaw (3.05..3.88) -> melts smoothly to 0.0 before Spring wrap
 */
function computeWinterWeight(seasonWrapped: number): number {
  if (seasonWrapped < 2.0) return 0.0;
  if (seasonWrapped <= 3.0) {
    return smoothstep(2.15, 2.95, seasonWrapped);
  }
  return 1.0 - smoothstep(3.05, 3.88, seasonWrapped);
}

/**
 * Deciduous maple & birch leaf-cluster winter pull-in curve in [0, 1].
 * Begins shedding slightly after autumn peak and buds quickly into spring.
 */
function computeDeciduousShrink(seasonWrapped: number): number {
  if (seasonWrapped < 2.2) return 0.0;
  if (seasonWrapped <= 3.0) {
    return smoothstep(2.3, 2.96, seasonWrapped);
  }
  return 1.0 - smoothstep(3.04, 3.7, seasonWrapped);
}

// ---------------------------------------------------------------------------
// Shared GLSL Building Blocks (100% WebGL2 / Chrome / Mobile Safari Safe)
// ---------------------------------------------------------------------------

const GLSL_HASH31_HELPER = /* glsl */ `
float seasonHash31( vec3 p ) {
  p = fract( p * 0.1031 );
  p += dot( p, p.yzx + 33.33 );
  return fract( ( p.x + p.y ) * p.z );
}
`;

const GLSL_NOISE_HELPERS = /* glsl */ `
${GLSL_HASH31_HELPER}

float seasonNoise3D( vec3 p ) {
  vec3 i = floor( p );
  vec3 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );

  float n000 = seasonHash31( i + vec3( 0.0, 0.0, 0.0 ) );
  float n100 = seasonHash31( i + vec3( 1.0, 0.0, 0.0 ) );
  float n010 = seasonHash31( i + vec3( 0.0, 1.0, 0.0 ) );
  float n110 = seasonHash31( i + vec3( 1.0, 1.0, 0.0 ) );
  float n001 = seasonHash31( i + vec3( 0.0, 0.0, 1.0 ) );
  float n101 = seasonHash31( i + vec3( 1.0, 0.0, 1.0 ) );
  float n011 = seasonHash31( i + vec3( 0.0, 1.0, 1.0 ) );
  float n111 = seasonHash31( i + vec3( 1.0, 1.0, 1.0 ) );

  float nx00 = mix( n000, n100, f.x );
  float nx10 = mix( n010, n110, f.x );
  float nx01 = mix( n001, n101, f.x );
  float nx11 = mix( n011, n111, f.x );

  float nxy0 = mix( nx00, nx10, f.y );
  float nxy1 = mix( nx01, nx11, f.y );
  return mix( nxy0, nxy1, f.z );
}

float seasonSnowFbm( vec3 p ) {
  return seasonNoise3D( p ) * 0.65 + seasonNoise3D( p * 2.17 + vec3( 13.7, 7.3, 19.1 ) ) * 0.35;
}

vec3 seasonComputeSnowGlints( vec3 worldPos, vec3 worldNormal, vec3 viewDirW, float mask, float dayFactor ) {
  vec3 keyDir = normalize( vec3( 0.44, 0.79, 0.42 ) );
  vec3 reflDir = reflect( -keyDir, worldNormal );
  vec3 grid = worldPos * 240.0 + viewDirW * 1.45;
  vec3 crystalCell = floor( grid );
  float radialFalloff = smoothstep( 0.42, 0.05, length( fract( grid ) - 0.5 ) );
  float cellRand = fract( sin( dot( crystalCell, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 );
  float microFacet = smoothstep( 0.93, 0.996, cellRand ) * radialFalloff;
  float viewSparkle = pow( max( dot( reflDir, viewDirW ), 0.0 ), 18.0 );
  vec3 glintTint = mix( vec3( 0.78, 0.90, 1.0 ), vec3( 1.0, 0.98, 0.95 ), dayFactor );
  float energy = ( viewSparkle * 1.25 + 0.16 ) * microFacet * mask * mix( 0.58, 0.95, dayFactor ) * 0.55;
  return glintTint * energy;
}
`;

const GLSL_OKLAB_HELPERS = /* glsl */ `
vec3 seasonSrgbToLinear( vec3 c ) {
  return pow( max( c, vec3( 0.0 ) ), vec3( 2.2 ) );
}

vec3 seasonLinearToSrgb( vec3 c ) {
  return pow( max( c, vec3( 0.0 ) ), vec3( 1.0 / 2.2 ) );
}

vec3 srgbToOklab( vec3 srgb ) {
  vec3 c = seasonSrgbToLinear( srgb );
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;

  float l_ = pow( max( l, 0.0 ), 1.0 / 3.0 );
  float m_ = pow( max( m, 0.0 ), 1.0 / 3.0 );
  float s_ = pow( max( s, 0.0 ), 1.0 / 3.0 );

  return vec3(
    0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
    1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
    0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_
  );
}

vec3 oklabToLinear( vec3 lab ) {
  float l_ = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m_ = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s_ = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;

  float l = l_ * l_ * l_;
  float m = m_ * m_ * m_;
  float s = s_ * s_ * s_;

  return max( vec3(
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ), vec3( 0.0 ) );
}

vec3 oklabToSrgb( vec3 lab ) {
  return seasonLinearToSrgb( oklabToLinear( lab ) );
}

vec3 seasonBlendSrgbOklabLinear( vec3 srgbA, vec3 srgbB, float t ) {
  vec3 lab = mix( srgbToOklab( srgbA ), srgbToOklab( srgbB ), t );
  return oklabToLinear( lab );
}
`;

/**
 * Shared scale-invariant foliage vertex displacement (used identically by BOTH
 * the main `MeshStandardMaterial` foliage shader AND its synchronized `customDepthMaterial`
 * so directional sunlight casts crisp feathery leaf shadows matching the visible cards 1:1).
 *
 * Crucially converts world-meter wind offsets through `inverse(mat3(modelMatrix))`
 * (via exact orthogonal column projection) so `KHR_mesh_quantization` node scales
 * (`~12..127`) NEVER amplify wind sway into meter-wide jumps!
 */
const GLSL_FOLIAGE_VERTEX_MOTION = /* glsl */ `
vec3 foliageClusterCenter = aFoliageMeta.xyz;
float foliageWindWeight = aFoliageMeta.w;

vec3 foliageCardWorldCenter = ( modelMatrix * vec4( foliageClusterCenter, 1.0 ) ).xyz;
vFoliageCardRand = seasonHash31( floor( foliageCardWorldCenter * 12.0 + vec3( 0.5 ) ) );

// 1) Deciduous winter twig pull-in (gentle contraction around each card's twig center)
if ( uIsDeciduous > 0.5 && uDeciduousShrink > 0.001 ) {
  float winterClusterScale = mix( 1.0, 0.56, uDeciduousShrink );
  transformed = foliageClusterCenter + ( transformed - foliageClusterCenter ) * winterClusterScale;
}

// 2) Spring micro-bloom gentle blossoming bud growth
if ( uSpecies > 3.5 ) {
  float bloomBudScale = mix( 0.35, 1.0, smoothstep( 0.10, 0.55, uSpringWeight ) );
  transformed = foliageClusterCenter + ( transformed - foliageClusterCenter ) * bloomBudScale;
}

// 3) Scale-safe world-meter organic wind sway + delicate leaf-tip flutter
vec3 foliageWorldSeed = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
float baseWorldAmp = uSpecies > 3.5 ? 0.018 : ( uSpecies > 2.5 ? 0.028 : 0.042 );
float windAmpMeters = mix( baseWorldAmp, baseWorldAmp * 0.52, uDeciduousShrink * uIsDeciduous ) * uWindStrength * foliageWindWeight;
float windPhase = uTime * ( 1.32 + 0.34 * uWindStrength ) + foliageWorldSeed.x * 0.72 + foliageWorldSeed.z * 0.61 + vFoliageCardRand * 1.9;
float windGust = sin( windPhase ) + 0.42 * sin( windPhase * 2.13 + foliageWorldSeed.y * 0.85 );
float windCross = cos( windPhase * 0.83 + foliageWorldSeed.z * 0.91 ) * 0.65;
float leafFlutter = sin( uTime * 3.4 + foliageWorldSeed.x * 4.3 + foliageWorldSeed.y * 3.7 + vFoliageCardRand * 6.2831 ) * 0.22;

vec3 worldWindOffset = vec3(
  ( windGust + leafFlutter ) * windAmpMeters,
  sin( windPhase * 1.67 + foliageWorldSeed.x ) * windAmpMeters * 0.22,
  ( windCross - leafFlutter * 0.7 ) * windAmpMeters
);

// Convert world-meter displacement cleanly into quantized local space
mat3 folM3 = mat3( modelMatrix );
vec3 localWindOffset = vec3(
  dot( worldWindOffset, folM3[0] ) / max( dot( folM3[0], folM3[0] ), 1e-6 ),
  dot( worldWindOffset, folM3[1] ) / max( dot( folM3[1], folM3[1] ), 1e-6 ),
  dot( worldWindOffset, folM3[2] ) / max( dot( folM3[2], folM3[2] ), 1e-6 )
);
transformed += localWindOffset;
`;

/**
 * Shared dynamic alpha-clipping block (used identically by BOTH the main foliage
 * fragment shader AND the synchronized `customDepthMaterial` shadow fragment shader):
 *  - Spring micro-blooms (`uSpecies == 4`): smoothly raise cutoff toward `1.05` when
 *    `uSpringWeight < 0.12` so wildflower blooms appear ONLY in Spring (zero phantom shadows!).
 *  - Deciduous Maples & Birches (`uIsDeciduous > 0.5`): smoothly raise alpha cutoff
 *    `mix(0.45, 0.84, smoothstep(0.25, 0.95, uWinterWeight))` combined with organic
 *    per-card & fine leaf-edge thinning so dense crowns open into airy winter twigs.
 *  - Desktop MSAA (`ALPHA_TO_COVERAGE`): silky subpixel coverage fade; mobile/shadow: crisp clip.
 */
const GLSL_FOLIAGE_ALPHA_CLIP = /* glsl */ `
#ifdef USE_ALPHATEST
  float foliageCutoff = alphaTest;
  if ( uSpecies > 3.5 ) {
    foliageCutoff = mix( 1.05, alphaTest, smoothstep( 0.12, 0.44, uSpringWeight ) );
  } else if ( uIsDeciduous > 0.5 && uWinterWeight > 0.004 ) {
    float dropCurve = smoothstep( 0.25, 0.95, uWinterWeight );
    foliageCutoff = mix( alphaTest, 0.96, dropCurve );
    float dropNoise = seasonNoise3D( vSeasonWorldPos * 3.8 + vec3( 5.3, 1.9, 8.7 ) );
    float cardKeep = smoothstep( 0.78, 0.98, vFoliageCardRand );
    diffuseColor.a -= dropCurve * ( ( 1.0 - cardKeep * 0.35 ) * 0.62 + dropNoise * 0.26 );
  }
  #ifdef ALPHA_TO_COVERAGE
    float foliageAlphaFw = max( fwidth( diffuseColor.a ), 0.001 );
    diffuseColor.a = smoothstep( foliageCutoff, foliageCutoff + foliageAlphaFw, diffuseColor.a );
    if ( diffuseColor.a <= 0.001 ) discard;
  #else
    if ( diffuseColor.a < foliageCutoff ) discard;
  #endif
#endif
`;

/**
 * Procedural gravity-drifting rain streaks & condensation micro-beads for `Glass_Exterior_Panes`.
 * Uses physical pane coordinates in meters (`paneXY`) so raindrops maintain consistent
 * architectural scale across both wide panoramic panes and slim sidelights.
 */
const GLSL_GLASS_RAIN_HELPERS = /* glsl */ `
// Returns vec4( dropHeadMask, trailMask, upperCoolRim, lowerWarmGlint )
vec4 seasonGlassRainLayer( vec2 paneXY, float time, float colDensity, float rowHeight, float seedOffset ) {
  vec2 grid = vec2( paneXY.x * colDensity, paneXY.y / max( rowHeight, 0.05 ) );
  float colIdx = floor( grid.x );
  float colHash = seasonHash31( vec3( colIdx, seedOffset, 17.3 ) );
  float colHash2 = seasonHash31( vec3( colIdx + 31.7, seedOffset * 1.7, 9.1 ) );

  float speed = 0.52 + 0.56 * colHash;
  float tFlow = time * speed + colHash2 * 13.7;
  float meander = sin( paneXY.y * 5.6 + colHash * 6.2831 ) * 0.13
                + sin( paneXY.y * 12.8 + colHash2 * 6.2831 ) * 0.055;

  vec2 uv = vec2( fract( grid.x ) - 0.5 + meander, fract( grid.y + tFlow ) );
  float rowIdx = floor( grid.y + tFlow );
  float cellRand = seasonHash31( vec3( colIdx, rowIdx, seedOffset + 5.2 ) );
  float activeDrop = step( 0.44, cellRand );

  float dropY = 0.18 + 0.64 * fract( cellRand * 7.31 );
  vec2 headDelta = vec2( uv.x, ( uv.y - dropY ) * 1.85 );
  float headDist = length( headDelta );
  float headRadius = mix( 0.11, 0.17, fract( cellRand * 19.1 ) );
  float headMask = smoothstep( headRadius, headRadius * 0.24, headDist ) * activeDrop;

  float behindHead = smoothstep( dropY - 0.02, dropY + 0.05, uv.y )
                   * ( 1.0 - smoothstep( dropY + 0.12, min( 0.99, dropY + 0.66 ), uv.y ) );
  float trailWidth = mix( 0.052, 0.020, clamp( ( uv.y - dropY ) * 1.65, 0.0, 1.0 ) );
  float trailCore = smoothstep( trailWidth, trailWidth * 0.15, abs( uv.x ) ) * behindHead * activeDrop;
  float trailBeadCell = fract( uv.y * 14.0 + cellRand * 5.0 ) - 0.5;
  float trailBead = smoothstep( 0.34, 0.08, length( vec2( uv.x * 16.0, trailBeadCell * 1.4 ) ) ) * behindHead * activeDrop;
  float trailMask = max( trailCore * 0.44, trailBead * 0.70 );

  float upperCoolRim = smoothstep( -0.02, 0.085, headDelta.y ) * headMask;
  float lowerWarmGlint = smoothstep( -0.02, 0.085, -headDelta.y ) * headMask;

  return vec4( headMask, trailMask, upperCoolRim, lowerWarmGlint );
}

float seasonGlassRainMicroBeads( vec2 paneXY, float time ) {
  vec2 g = paneXY * 26.0;
  vec2 cell = floor( g );
  vec2 f = fract( g ) - 0.5;
  float r1 = seasonHash31( vec3( cell, 2.3 ) );
  float r2 = seasonHash31( vec3( cell, 8.7 ) );
  float r3 = seasonHash31( vec3( cell, 15.1 ) );
  vec2 offset = ( vec2( r1, r2 ) - 0.5 ) * 0.54;
  float rad = mix( 0.055, 0.145, r3 );
  float pulse = 0.80 + 0.20 * sin( time * 0.55 + r1 * 6.2831 );
  return smoothstep( rad, rad * 0.25, length( f - offset ) ) * step( 0.50, r3 ) * pulse;
}
`;

/**
 * Generates the exact interior exclusion GLSL function derived directly from
 * `CABIN_ARCHITECTURE` (Single Source of Truth in `cabinContract.ts`).
 *
 * Excludes 3 enclosed warm interior volumes with a smooth 10 cm edge transition:
 *  1. Ground interior (Living + Study + Wellness): X:[-4.36, 4.36], Z:[-3.16, 2.08], Y:[0.14, 3.14]
 *  2. Loft mezzanine interior: X:[-1.36, 4.36], Z:[-3.16, 0.28], Y:[3.08, roofSoffitY(z) + 0.04]
 *  3. Living double-height atrium upper volume: X:[-4.36, 0.56], Z:[-0.10, 2.08], Y:[3.08, roofSoffitY(z) + 0.04]
 *
 * Keeps exterior roof plates, upper roof terrace (Y=3.28, X:[-4.4,-1.4], Z:[-3.2,-0.2]),
 * lower wellness canopy (Y=3.36, Z:[0.4,2.85]), front/east decks, steps, boulders & yard 100% open to snow.
 */
function buildInteriorExclusionGlsl(): string {
  const groundBox = CABIN_ARCHITECTURE.floors.groundCabin.box;
  const loftBox = CABIN_ARCHITECTURE.floors.loftMezzanine.footprint;
  const slope = CABIN_ARCHITECTURE.roof.slopePlane;
  const ceilingY = CABIN_ARCHITECTURE.groundCeilingY;

  const gMinX = (groundBox.min[0] + 0.04).toFixed(3);
  const gMaxX = (groundBox.max[0] - 0.04).toFixed(3);
  const gMinZ = (groundBox.min[2] + 0.04).toFixed(3);
  const gMaxZ = (groundBox.max[2] - 0.12).toFixed(3); // 2.080 (south glazing centerline)
  const gMinY = (groundBox.min[1] - 0.06).toFixed(3); // 0.140 (below floor top 0.28)
  const gMaxY = (ceilingY + 0.1).toFixed(3); // 3.140 (safely below terrace top 3.28 & canopy top 3.36)

  const lMinX = (loftBox.min[0] + 0.04).toFixed(3); // -1.360 (east of roof terrace)
  const lMaxX = (loftBox.max[0] - 0.04).toFixed(3); // 4.360
  const lMinZ = (loftBox.min[2] + 0.04).toFixed(3); // -3.160
  const lMaxZ = (loftBox.max[2] - 0.12).toFixed(3); // 0.280 (loft south glass centerline)
  const lMinY = (ceilingY + 0.04).toFixed(3); // 3.080 (seamless overlap with ground box)

  const aMinX = gMinX; // -4.360
  const aMaxX = '0.560'; // spine wall centerline
  const aMinZ = '-0.100'; // atrium north clerestory centerline (keeps terrace Z<=-0.20 dry of exclusion)
  const aMaxZ = gMaxZ; // 2.080

  const refZ = slope.referenceZ.toFixed(4);
  const soffitBaseY = slope.soffitBaseY.toFixed(4);
  const slopePerZ = slope.slopePerMeterZ.toFixed(6);

  return /* glsl */ `
float seasonSdBox( vec3 p, vec3 bMin, vec3 bMax ) {
  vec3 c = 0.5 * ( bMin + bMax );
  vec3 h = 0.5 * ( bMax - bMin );
  vec3 q = abs( p - c ) - h;
  return length( max( q, vec3( 0.0 ) ) ) + min( max( q.x, max( q.y, q.z ) ), 0.0 );
}

// Returns 0.0 strictly inside enclosed warm cabin rooms, 1.0 outside (10cm smooth transition).
float seasonExteriorMask( vec3 wp ) {
  float roofSoffitY = ${soffitBaseY} + ${slopePerZ} * ( wp.z - (${refZ}) ) + 0.04;

  float dGround = seasonSdBox(
    wp,
    vec3( ${gMinX}, ${gMinY}, ${gMinZ} ),
    vec3( ${gMaxX}, ${gMaxY}, ${gMaxZ} )
  );
  float dLoft = seasonSdBox(
    wp,
    vec3( ${lMinX}, ${lMinY}, ${lMinZ} ),
    vec3( ${lMaxX}, roofSoffitY, ${lMaxZ} )
  );
  float dAtrium = seasonSdBox(
    wp,
    vec3( ${aMinX}, ${lMinY}, ${aMinZ} ),
    vec3( ${aMaxX}, roofSoffitY, ${aMaxZ} )
  );

  float dInterior = min( dGround, min( dLoft, dAtrium ) );
  return smoothstep( -0.05, 0.05, dInterior );
}
`;
}

const GLSL_INTERIOR_EXCLUSION = buildInteriorExclusionGlsl();

// ---------------------------------------------------------------------------
// Load-Time Geometry Attribute Builders (Quantization-Safe, O(N), ~2ms total)
// ---------------------------------------------------------------------------

/**
 * Finds connected vertex components using triangle connectivity + 2mm WORLD-space
 * spatial welding so split-normal/UV seams within the same leaf card, snow cushion,
 * or window pane box stay unified even under `KHR_mesh_quantization` node scales.
 */
function computeConnectedComponents(
  geometry: THREE.BufferGeometry,
  matrixWorld: THREE.Matrix4,
): {
  componentOf: Int32Array;
  componentCount: number;
  worldPositions: Float32Array;
} {
  const posAttr = geometry.getAttribute('position');
  const vCount = posAttr.count;
  const worldPositions = new Float32Array(vCount * 3);
  const parent = new Int32Array(vCount);
  for (let i = 0; i < vCount; i++) parent[i] = i;

  const find = (x: number): number => {
    let r = x;
    while (parent[r] !== r) r = parent[r]!;
    let cur = x;
    while (parent[cur] !== r) {
      const next = parent[cur]!;
      parent[cur] = r;
      cur = next;
    }
    return r;
  };

  const union = (a: number, b: number): void => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  // Transform to world meters & weld coincident vertices (2mm world grid)
  const posMap = new Map<string, number>();
  for (let i = 0; i < vCount; i++) {
    SCRATCH_VEC3.fromBufferAttribute(posAttr, i).applyMatrix4(matrixWorld);
    const wx = SCRATCH_VEC3.x;
    const wy = SCRATCH_VEC3.y;
    const wz = SCRATCH_VEC3.z;
    worldPositions[i * 3] = wx;
    worldPositions[i * 3 + 1] = wy;
    worldPositions[i * 3 + 2] = wz;

    const key = `${Math.round(wx * 500)},${Math.round(wy * 500)},${Math.round(wz * 500)}`;
    const prev = posMap.get(key);
    if (prev !== undefined) {
      union(prev, i);
    } else {
      posMap.set(key, i);
    }
  }

  const index = geometry.getIndex();
  if (index) {
    const arr = index.array;
    for (let i = 0; i + 2 < arr.length; i += 3) {
      const a = arr[i]!;
      const b = arr[i + 1]!;
      const c = arr[i + 2]!;
      union(a, b);
      union(b, c);
    }
  } else {
    for (let i = 0; i + 2 < vCount; i += 3) {
      union(i, i + 1);
      union(i + 1, i + 2);
    }
  }

  const rootToId = new Map<number, number>();
  const componentOf = new Int32Array(vCount);
  let componentCount = 0;
  for (let i = 0; i < vCount; i++) {
    const root = find(i);
    let cid = rootToId.get(root);
    if (cid === undefined) {
      cid = componentCount++;
      rootToId.set(root, cid);
    }
    componentOf[i] = cid;
  }
  return { componentOf, componentCount, worldPositions };
}

/**
 * Attaches `aFoliageMeta` (vec4: xyz = local card/cluster centroid, w = wind weight 0..1)
 * using world-space heights so `KHR_mesh_quantization` scales never distort height gradients:
 *  - Deciduous maples & birches contract each individual leaf card cleanly around its twig center.
 *  - Ground shrubs, ferns, reeds & spring micro-blooms anchor firmly at each card's root (`w = 0`).
 *  - Tree canopies sway organically with canopy elevation (`0.30 -> 1.0`).
 */
function attachFoliageMetaAttribute(
  mesh: THREE.Mesh,
  geometry: THREE.BufferGeometry,
  species: FoliageSpeciesCode,
): void {
  if (geometry.hasAttribute('aFoliageMeta')) return;
  const posAttr = geometry.getAttribute('position');
  if (!posAttr) return;

  const vCount = posAttr.count;
  const { componentOf, componentCount, worldPositions } = computeConnectedComponents(
    geometry,
    mesh.matrixWorld,
  );

  let minWorldY = Infinity;
  let maxWorldY = -Infinity;
  const sumX = new Float64Array(componentCount);
  const sumY = new Float64Array(componentCount);
  const sumZ = new Float64Array(componentCount);
  const compMinY = new Float32Array(componentCount);
  const compMaxY = new Float32Array(componentCount);
  const counts = new Uint32Array(componentCount);
  compMinY.fill(Infinity);
  compMaxY.fill(-Infinity);

  for (let i = 0; i < vCount; i++) {
    const wy = worldPositions[i * 3 + 1]!;
    if (wy < minWorldY) minWorldY = wy;
    if (wy > maxWorldY) maxWorldY = wy;

    const cid = componentOf[i]!;
    sumX[cid] = sumX[cid]! + posAttr.getX(i);
    sumY[cid] = sumY[cid]! + posAttr.getY(i);
    sumZ[cid] = sumZ[cid]! + posAttr.getZ(i);
    if (wy < compMinY[cid]!) compMinY[cid] = wy;
    if (wy > compMaxY[cid]!) compMaxY[cid] = wy;
    counts[cid] = counts[cid]! + 1;
  }

  const spanWorldY = Math.max(maxWorldY - minWorldY, 0.25);
  const clusterCenters = new Float32Array(componentCount * 3);
  for (let c = 0; c < componentCount; c++) {
    const inv = 1 / Math.max(1, counts[c]!);
    clusterCenters[c * 3] = sumX[c]! * inv;
    clusterCenters[c * 3 + 1] = sumY[c]! * inv;
    clusterCenters[c * 3 + 2] = sumZ[c]! * inv;
  }

  const meta = new Float32Array(vCount * 4);
  const isGroundPlant = species === 3 || species === 4;

  for (let i = 0; i < vCount; i++) {
    const wy = worldPositions[i * 3 + 1]!;
    const cid = componentOf[i]!;
    const hGlobal = clamp01((wy - minWorldY) / spanWorldY);

    let windWeight: number;
    if (isGroundPlant) {
      // Anchor every fern frond, reed plume, shrub & spring bloom at its own soil/planter root
      const cSpan = Math.max(compMaxY[cid]! - compMinY[cid]!, 0.08);
      const hLocal = clamp01((wy - compMinY[cid]!) / cSpan);
      windWeight = hLocal * hLocal * (0.36 + 0.34 * hGlobal);
    } else {
      // Tree canopies sway smoothly with elevation (0.28 lower boughs -> 1.0 crown apex)
      windWeight = 0.28 + 0.72 * hGlobal;
    }

    const base = i * 4;
    meta[base] = clusterCenters[cid * 3]!;
    meta[base + 1] = clusterCenters[cid * 3 + 1]!;
    meta[base + 2] = clusterCenters[cid * 3 + 2]!;
    meta[base + 3] = windWeight;
  }

  geometry.setAttribute('aFoliageMeta', new THREE.BufferAttribute(meta, 4));
}

/**
 * Attaches `aSnowBaseY` (float, in local vertex space) to each `Snow_Overlay` mesh so
 * vertical winter growth (`scaleY: 0.001 -> 1.0`) happens in place from every roof slope,
 * terrace ledge, chimney rim, boulder cap, and yard contour without ever detaching.
 */
function attachSnowBaseYAttribute(
  mesh: THREE.Mesh,
  geometry: THREE.BufferGeometry,
): void {
  if (geometry.hasAttribute('aSnowBaseY')) return;
  const posAttr = geometry.getAttribute('position');
  if (!posAttr) return;

  const vCount = posAttr.count;
  const baseY = new Float32Array(vCount);
  const { componentOf, componentCount, worldPositions } = computeConnectedComponents(
    geometry,
    mesh.matrixWorld,
  );

  if (componentCount > 1) {
    // Multi-cushion mesh (terrace drifts, chimney rims, boulders & pine pads):
    // pin each snow cushion to its own lowest local contact Y.
    const compMinY = new Float32Array(componentCount);
    compMinY.fill(Infinity);
    for (let i = 0; i < vCount; i++) {
      const cid = componentOf[i]!;
      const y = posAttr.getY(i);
      if (y < compMinY[cid]!) compMinY[cid] = y;
    }
    for (let i = 0; i < vCount; i++) {
      baseY[i] = compMinY[componentOf[i]!]!;
    }
  } else {
    // Single volumetric sheet (sloped main roof, wellness canopy):
    // pin each world (x, z) 5mm column to its exact local bottom surface Y so sloped roofs stay flush!
    const colMinY = new Map<string, number>();
    const keys = new Array<string>(vCount);
    for (let i = 0; i < vCount; i++) {
      const wx = worldPositions[i * 3]!;
      const wz = worldPositions[i * 3 + 2]!;
      const key = `${Math.round(wx * 200)},${Math.round(wz * 200)}`;
      keys[i] = key;
      const y = posAttr.getY(i);
      const prev = colMinY.get(key);
      if (prev === undefined || y < prev) {
        colMinY.set(key, y);
      }
    }
    for (let i = 0; i < vCount; i++) {
      baseY[i] = colMinY.get(keys[i]!) ?? posAttr.getY(i);
    }
  }

  geometry.setAttribute('aSnowBaseY', new THREE.BufferAttribute(baseY, 1));
}

/**
 * Computes clean per-pane normalized coordinates `aPaneMetrics` (`vec4(localU, localV, paneWidth, paneHeight)`)
 * on `Glass_Exterior_Panes` by clustering connected pane boxes in world space, with graceful
 * fallback to world-space bounds if any pane component is degenerate.
 */
function attachExteriorGlassPaneMetrics(
  mesh: THREE.Mesh,
  geometry: THREE.BufferGeometry,
): void {
  if (geometry.hasAttribute('aPaneMetrics')) return;
  const posAttr = geometry.getAttribute('position');
  if (!posAttr) return;

  const vCount = posAttr.count;
  const { componentOf, componentCount, worldPositions } = computeConnectedComponents(
    geometry,
    mesh.matrixWorld,
  );

  // Global mesh world AABB fallback
  let gMinX = Infinity;
  let gMaxX = -Infinity;
  let gMinY = Infinity;
  let gMaxY = -Infinity;
  let gMinZ = Infinity;
  let gMaxZ = -Infinity;

  const minX = new Float32Array(componentCount);
  const maxX = new Float32Array(componentCount);
  const minY = new Float32Array(componentCount);
  const maxY = new Float32Array(componentCount);
  const minZ = new Float32Array(componentCount);
  const maxZ = new Float32Array(componentCount);
  minX.fill(Infinity);
  maxX.fill(-Infinity);
  minY.fill(Infinity);
  maxY.fill(-Infinity);
  minZ.fill(Infinity);
  maxZ.fill(-Infinity);

  for (let i = 0; i < vCount; i++) {
    const wx = worldPositions[i * 3]!;
    const wy = worldPositions[i * 3 + 1]!;
    const wz = worldPositions[i * 3 + 2]!;
    const cid = componentOf[i]!;

    if (wx < minX[cid]!) minX[cid] = wx;
    if (wx > maxX[cid]!) maxX[cid] = wx;
    if (wy < minY[cid]!) minY[cid] = wy;
    if (wy > maxY[cid]!) maxY[cid] = wy;
    if (wz < minZ[cid]!) minZ[cid] = wz;
    if (wz > maxZ[cid]!) maxZ[cid] = wz;

    if (wx < gMinX) gMinX = wx;
    if (wx > gMaxX) gMaxX = wx;
    if (wy < gMinY) gMinY = wy;
    if (wy > gMaxY) gMaxY = wy;
    if (wz < gMinZ) gMinZ = wz;
    if (wz > gMaxZ) gMaxZ = wz;
  }

  const gSpanX = Math.max(gMaxX - gMinX, 0.25);
  const gSpanY = Math.max(gMaxY - gMinY, 0.25);
  const gSpanZ = Math.max(gMaxZ - gMinZ, 0.25);

  const metrics = new Float32Array(vCount * 4);
  for (let i = 0; i < vCount; i++) {
    const wx = worldPositions[i * 3]!;
    const wy = worldPositions[i * 3 + 1]!;
    const wz = worldPositions[i * 3 + 2]!;
    const cid = componentOf[i]!;

    const spanX = maxX[cid]! - minX[cid]!;
    const spanY = maxY[cid]! - minY[cid]!;
    const spanZ = maxZ[cid]! - minZ[cid]!;

    let localU: number;
    let localV: number;
    let paneW: number;
    let paneH: number;

    if (spanY >= 0.08 && Math.max(spanX, spanZ) >= 0.08) {
      const useX = spanX >= spanZ;
      paneW = useX ? spanX : spanZ;
      paneH = spanY;
      localU = clamp01(((useX ? wx : wz) - (useX ? minX[cid]! : minZ[cid]!)) / paneW);
      localV = clamp01((wy - minY[cid]!) / paneH);
    } else {
      // Graceful world-bounds fallback
      const useX = gSpanX >= gSpanZ;
      paneW = useX ? gSpanX : gSpanZ;
      paneH = gSpanY;
      localU = clamp01(((useX ? wx : wz) - (useX ? gMinX : gMinZ)) / paneW);
      localV = clamp01((wy - gMinY) / paneH);
    }

    const base = i * 4;
    metrics[base] = localU;
    metrics[base + 1] = localV;
    metrics[base + 2] = paneW;
    metrics[base + 3] = paneH;
  }

  geometry.setAttribute('aPaneMetrics', new THREE.BufferAttribute(metrics, 4));
}

/**
 * Computes per-vertex architectural edge metrics `aStairGlassEdge`
 * (`vec4(isThinEdge, localU, localV, panelSpanMeters)`) on `Glass_Stair_Balustrade`
 * so the sloped low-iron laminated glass panels read crisply with an authentic starphire
 * 16mm polished perimeter edge & subtle Fresnel sheen without ever using frost/rain effects.
 */
function attachStairBalustradeEdgeMetrics(
  mesh: THREE.Mesh,
  geometry: THREE.BufferGeometry,
): void {
  if (geometry.hasAttribute('aStairGlassEdge')) return;
  const posAttr = geometry.getAttribute('position');
  const normAttr = geometry.getAttribute('normal');
  if (!posAttr) return;

  const vCount = posAttr.count;
  const { componentOf, componentCount, worldPositions } = computeConnectedComponents(
    geometry,
    mesh.matrixWorld,
  );

  const minX = new Float32Array(componentCount).fill(Infinity);
  const maxX = new Float32Array(componentCount).fill(-Infinity);
  const minZ = new Float32Array(componentCount).fill(Infinity);
  const maxZ = new Float32Array(componentCount).fill(-Infinity);

  for (let i = 0; i < vCount; i++) {
    const wx = worldPositions[i * 3]!;
    const wz = worldPositions[i * 3 + 2]!;
    const cid = componentOf[i]!;
    if (wx < minX[cid]!) minX[cid] = wx;
    if (wx > maxX[cid]!) maxX[cid] = wx;
    if (wz < minZ[cid]!) minZ[cid] = wz;
    if (wz > maxZ[cid]!) maxZ[cid] = wz;
  }

  // Track left/right column Y bounds per sloped parallelogram panel so localV follows the stair pitch 1:1.
  const leftMinY = new Float32Array(componentCount).fill(Infinity);
  const leftMaxY = new Float32Array(componentCount).fill(-Infinity);
  const rightMinY = new Float32Array(componentCount).fill(Infinity);
  const rightMaxY = new Float32Array(componentCount).fill(-Infinity);

  for (let i = 0; i < vCount; i++) {
    const wx = worldPositions[i * 3]!;
    const wy = worldPositions[i * 3 + 1]!;
    const wz = worldPositions[i * 3 + 2]!;
    const cid = componentOf[i]!;
    const spanX = maxX[cid]! - minX[cid]!;
    const spanZ = maxZ[cid]! - minZ[cid]!;
    const useX = spanX >= spanZ;
    const h = useX ? wx : wz;
    const hMid = 0.5 * (useX ? minX[cid]! + maxX[cid]! : minZ[cid]! + maxZ[cid]!);

    if (h < hMid) {
      if (wy < leftMinY[cid]!) leftMinY[cid] = wy;
      if (wy > leftMaxY[cid]!) leftMaxY[cid] = wy;
    } else {
      if (wy < rightMinY[cid]!) rightMinY[cid] = wy;
      if (wy > rightMaxY[cid]!) rightMaxY[cid] = wy;
    }
  }

  const edgeData = new Float32Array(vCount * 4);
  for (let i = 0; i < vCount; i++) {
    const wx = worldPositions[i * 3]!;
    const wy = worldPositions[i * 3 + 1]!;
    const wz = worldPositions[i * 3 + 2]!;
    const cid = componentOf[i]!;
    const spanX = maxX[cid]! - minX[cid]!;
    const spanZ = maxZ[cid]! - minZ[cid]!;
    const useX = spanX >= spanZ;
    const panelSpan = Math.max(useX ? spanX : spanZ, 0.25);
    const localU = clamp01(
      ((useX ? wx : wz) - (useX ? minX[cid]! : minZ[cid]!)) / panelSpan,
    );

    const yBot = leftMinY[cid]! + (rightMinY[cid]! - leftMinY[cid]!) * localU;
    const yTop = leftMaxY[cid]! + (rightMaxY[cid]! - leftMaxY[cid]!) * localU;
    const localV = clamp01((wy - yBot) / Math.max(yTop - yBot, 0.08));

    let isThinEdge = 0.0;
    if (normAttr) {
      SCRATCH_VEC3.fromBufferAttribute(normAttr, i).transformDirection(mesh.matrixWorld);
      const thinNormalComp = useX ? Math.abs(SCRATCH_VEC3.z) : Math.abs(SCRATCH_VEC3.x);
      if (thinNormalComp < 0.72) {
        isThinEdge = 1.0;
      }
    }

    const base = i * 4;
    edgeData[base] = isThinEdge;
    edgeData[base + 1] = localU;
    edgeData[base + 2] = localV;
    edgeData[base + 3] = panelSpan;
  }

  geometry.setAttribute('aStairGlassEdge', new THREE.BufferAttribute(edgeData, 4));
}

// ---------------------------------------------------------------------------
// Shader Patchers (Verified Against Three.js 0.187.0 ShaderLib)
// ---------------------------------------------------------------------------

function injectSafe(source: string, anchor: string, replacement: string): string {
  if (!source.includes(anchor)) {
    return source;
  }
  return source.replace(anchor, replacement);
}

/**
 * 1. Static Architectural Material Patcher:
 *    - Uses Three.js 0.187.0 built-in `lightMap` with `channel = 1` so Three.js automatically
 *      declares `USE_UV1`, `attribute vec2 uv1`, and `vLightMapUv` safely with ZERO duplicates.
 *    - Neutralizes Three's default raw RGB lightmap addition (`lightMapIntensity = 0.0`) and
 *      replaces it with Cycles 3-channel RGB blending:
 *        R = crevice AO (`mix(1.0, ao, 0.84)`)
 *        G = dynamic cool-twilight / seasonal-daylight sky bounce
 *        B = dynamic 2500K warm interior / fireplace / blinds / garden / Edison string-lights spill
 *    - Adds exterior-only world-normal winter snow accumulation + micro-glints with strict
 *      enclosed interior room exclusion (`CABIN_ARCHITECTURE`), plus subtle exterior wet sheen
 *      when raining (`uRainIntensity > 0`).
 */
function patchStaticMaterial(
  mat: THREE.MeshStandardMaterial,
  lightmapTex: THREE.Texture,
  uniforms: SharedSeasonUniforms,
  neutralRoughnessTex: THREE.DataTexture,
): void {
  if (mat.userData.__seasonStaticPatched) return;
  mat.userData.__seasonStaticPatched = true;

  // Bind Cycles RGB lightmap on channel 1 (`uv1` / glTF `TEXCOORD_1`)
  mat.lightMap = lightmapTex;
  mat.lightMapIntensity = 0.0;

  // Avoid double-pass transparent shader split & extra draw call on thin sheer drapery.
  if (mat.transparent) {
    mat.forceSinglePass = true;
  }

  // Unify normalMap-only static materials (e.g. `Mat_Bark_Birch`) with the shared `mr+nm+uv1`
  // WebGL program using a 1x1 white linear roughnessMap (`roughness * 1.0 === roughness`, 0 visual change).
  if (mat.normalMap && !mat.roughnessMap && !mat.map) {
    mat.roughnessMap = neutralRoughnessTex;
  }

  // Preserve authentic matte volcanic rough-hewn basalt masonry without plastic specular glare.
  if (mat.name === 'Mat_Basalt_Stone' || mat.name === 'Mat_Basalt_Charcoal') {
    mat.envMapIntensity = Math.min(mat.envMapIntensity, 0.78);
    if (mat instanceof THREE.MeshPhysicalMaterial) {
      mat.specularIntensity = Math.min(mat.specularIntensity, 0.54);
      mat.clearcoat = 0.0;
    }
  }

  mat.customProgramCacheKey = () => 'nordic-season-static-v4';

  const prevOnBeforeCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevOnBeforeCompile) {
      prevOnBeforeCompile(shader, renderer);
    }

    shader.uniforms.uDayFactor = uniforms.uDayFactor;
    shader.uniforms.uWinterWeight = uniforms.uWinterWeight;
    shader.uniforms.uRainIntensity = uniforms.uRainIntensity;
    shader.uniforms.uStringLightsGlow = uniforms.uStringLightsGlow;
    shader.uniforms.uInteriorWarmth = uniforms.uInteriorWarmth;
    shader.uniforms.uFireplaceGlow = uniforms.uFireplaceGlow;
    shader.uniforms.uGardenGlow = uniforms.uGardenGlow;
    shader.uniforms.uBlindsOpen = uniforms.uBlindsOpen;
    shader.uniforms.uSingleLightBoost = uniforms.uSingleLightBoost;
    shader.uniforms.uSkyBounceColor = uniforms.uSkyBounceColor;
    shader.uniforms.uSkyBounceStrength = uniforms.uSkyBounceStrength;
    shader.uniforms.uWarmSpillColor = uniforms.uWarmSpillColor;
    shader.uniforms.uHearthSpillColor = uniforms.uHearthSpillColor;

    // --- Vertex Shader ---
    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <common>',
      /* glsl */ `
#include <common>
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <worldpos_vertex>',
      /* glsl */ `
#include <worldpos_vertex>
vec4 seasonWp = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  seasonWp = batchingMatrix * seasonWp;
#endif
#ifdef USE_INSTANCING
  seasonWp = instanceMatrix * seasonWp;
#endif
seasonWp = modelMatrix * seasonWp;
vSeasonWorldPos = seasonWp.xyz;

vec3 seasonObjNorm = objectNormal;
#ifdef USE_BATCHING
  seasonObjNorm = mat3( batchingMatrix ) * seasonObjNorm;
#endif
#ifdef USE_INSTANCING
  seasonObjNorm = mat3( instanceMatrix ) * seasonObjNorm;
#endif
vec3 seasonWorldNormRaw = mat3( modelMatrix ) * seasonObjNorm;
vSeasonWorldNormal = length( seasonWorldNormRaw ) > 1e-5 ? normalize( seasonWorldNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`,
    );

    // --- Fragment Shader ---
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uRainIntensity;
uniform float uStringLightsGlow;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uGardenGlow;
uniform float uBlindsOpen;
uniform float uSingleLightBoost;
uniform vec3 uSkyBounceColor;
uniform float uSkyBounceStrength;
uniform vec3 uWarmSpillColor;
uniform vec3 uHearthSpillColor;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;

${GLSL_NOISE_HELPERS}
${GLSL_INTERIOR_EXCLUSION}
`,
    );

    // Sample Cycles RGB lightmap once & compute exterior-only winter snow mask + snow albedo
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <color_fragment>',
      /* glsl */ `
#include <color_fragment>
vec3 seasonLm = vec3( 1.0, 0.0, 0.0 );
#ifdef USE_LIGHTMAP
  seasonLm = texture2D( lightMap, vLightMapUv ).rgb;
#endif

float seasonExtMask = seasonExteriorMask( vSeasonWorldPos );
vec3 seasonEffNormal = vec3( 0.0, 1.0, 0.0 );
float seasonSnowMask = 0.0;
float seasonWetMask = 0.0;

if ( uWinterWeight > 0.004 || uRainIntensity > 0.004 ) {
  seasonEffNormal = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
  if ( !gl_FrontFacing ) {
    seasonEffNormal = -seasonEffNormal;
  }

  // Uniform branch: Spring / Summer / Autumn skip ALL snow FBM & micro-melt ALU completely!
  if ( uWinterWeight > 0.004 ) {
    if ( seasonExtMask > 0.001 ) {
      float snowNoise = seasonSnowFbm( vSeasonWorldPos * 1.35 );
      float upDot = dot( seasonEffNormal, vec3( 0.0, 1.0, 0.0 ) );
      float rawSnow = smoothstep( 0.52, 0.78, upDot + snowNoise * 0.16 );
      seasonSnowMask = rawSnow * seasonExtMask * uWinterWeight;

      // Warm radiant micro-melt right outside south floor-to-ceiling windows (Z: 2.0..3.6, X: -4.2..4.2)
      // so dark cedar deck seams peek subtly through snow in the warm window light pool.
      float winZoneX = smoothstep( -4.35, -3.75, vSeasonWorldPos.x ) * smoothstep( 4.35, 3.75, vSeasonWorldPos.x );
      float winZoneZ = smoothstep( 1.95, 2.20, vSeasonWorldPos.z ) * smoothstep( 3.70, 2.40, vSeasonWorldPos.z );
      float winZoneY = 1.0 - smoothstep( 0.75, 1.45, vSeasonWorldPos.y );
      float warmWindowZone = winZoneX * winZoneZ * winZoneY;
      if ( warmWindowZone > 0.001 ) {
        float meltFbm = seasonSnowFbm( vSeasonWorldPos * 2.35 + vec3( 4.1, 0.0, 2.7 ) );
        float meltPattern = smoothstep( 0.24, 0.80, meltFbm );
        float meltDrive = warmWindowZone * ( 0.45 + 0.55 * clamp( uInteriorWarmth * 0.65 + uFireplaceGlow * 0.35, 0.0, 1.0 ) );
        seasonSnowMask *= mix( 1.0, mix( 0.64, 1.0, meltPattern ), meltDrive );
      }

      // Linear crisp cool snow (#eaf2fa -> linear ~0.828, 0.891, 0.956)
      vec3 snowLinearAlbedo = vec3( 0.828, 0.891, 0.956 );
      diffuseColor.rgb = mix( diffuseColor.rgb, snowLinearAlbedo, seasonSnowMask );
    }
  }

  // Subtle exterior wet darkening only when raining on unfrozen surfaces
  if ( uRainIntensity > 0.004 ) {
    if ( seasonExtMask > 0.001 ) {
      float wetUp = smoothstep( 0.12, 0.80, dot( seasonEffNormal, vec3( 0.0, 1.0, 0.0 ) ) );
      seasonWetMask = uRainIntensity * seasonExtMask * wetUp * ( 1.0 - seasonSnowMask ) * ( 1.0 - smoothstep( 0.35, 0.85, uWinterWeight ) );
      diffuseColor.rgb *= mix( 1.0, 0.86, seasonWetMask );
    }
  }
}
`,
    );

    // Raise roughness on snow-covered surfaces (~0.86), gently polish wet exterior surfaces in rain
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <roughnessmap_fragment>',
      /* glsl */ `
#include <roughnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.86, seasonSnowMask );
}
if ( uRainIntensity > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, max( 0.16, roughnessFactor * 0.52 ), seasonWetMask * 0.65 );
}
`,
    );

    // Ensure snow over metallic roofs/trim behaves as soft dielectric snow
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <metalnessmap_fragment>',
      /* glsl */ `
#include <metalnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  metalnessFactor = mix( metalnessFactor, 0.0, seasonSnowMask );
}
`,
    );

    // Channel G: Dynamic Cycles exterior sky bounce added into PBR indirect irradiance
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <lights_fragment_maps>',
      /* glsl */ `
#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse ) && defined( USE_LIGHTMAP )
  irradiance += uSkyBounceColor * ( seasonLm.g * uSkyBounceStrength );
#endif
`,
    );

    // Channel R (AO), Channel B (dynamic warm interior/hearth/blinds/garden/string-lights spill), & snow glints
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <aomap_fragment>',
      /* glsl */ `
#include <aomap_fragment>
#ifdef USE_LIGHTMAP
  // Channel R: Crisp Cycles crevice AO grounding plank seams, stair treads & furniture bases
  float seasonAo = mix( 1.0, clamp( seasonLm.r, 0.0, 1.0 ), 0.84 );
  reflectedLight.indirectDiffuse *= seasonAo;
  reflectedLight.directDiffuse *= mix( 1.0, seasonAo, 0.48 );
  #if defined( USE_ENVMAP ) && defined( STANDARD )
    float seasonDotNV = saturate( dot( geometryNormal, geometryViewDir ) );
    reflectedLight.indirectSpecular *= computeSpecularOcclusion( seasonDotNV, seasonAo, material.roughness );
  #else
    reflectedLight.indirectSpecular *= mix( 1.0, seasonAo, 0.55 );
  #endif

  // Channel B: Dynamic Cycles 2500K molten-gold interior, fireplace, blinds, garden & string-lights spill
  float daySpillDamp = mix( 1.0, 0.50, uDayFactor );
  float hearthDist = length( vSeasonWorldPos - vec3( -3.72, 1.05, 0.50 ) );
  float hearthProximity = smoothstep( 6.4, 0.6, hearthDist );

  // Loft panoramic window spill (upper east exterior + wellness canopy) gated by blinds
  float loftWindowMask = smoothstep( 2.85, 3.25, vSeasonWorldPos.y ) * smoothstep( 0.0, 0.75, vSeasonWorldPos.x ) * seasonExtMask;
  float blindsGate = mix( 0.78 + 0.22 * uBlindsOpen, 0.22 + 0.78 * uBlindsOpen, loftWindowMask );

  // Garden bollard / stone step / outer yard zone
  float yardDist = max(
    smoothstep( 3.2, 4.9, vSeasonWorldPos.z ),
    max( smoothstep( 4.35, 5.6, abs( vSeasonWorldPos.x ) ), smoothstep( -3.15, -4.4, vSeasonWorldPos.z ) )
  );

  // Edison string lights warm spill across front/east decks & upper terrace rails
  float deckStringZone = seasonExtMask
    * smoothstep( -5.2, -3.8, vSeasonWorldPos.x ) * smoothstep( 6.0, 4.4, vSeasonWorldPos.x )
    * smoothstep( -3.4, 1.4, vSeasonWorldPos.z ) * smoothstep( 5.6, 2.6, vSeasonWorldPos.z )
    * ( 1.0 - smoothstep( 3.8, 5.0, vSeasonWorldPos.y ) );

  float interiorTerm = uInteriorWarmth * 2.95 * blindsGate;
  float fireplaceTerm = uFireplaceGlow * ( 0.45 + 2.05 * hearthProximity );
  float gardenTerm = uGardenGlow * ( 0.18 + 1.55 * max( yardDist, seasonExtMask * 0.55 ) );
  float stringLightsTerm = uStringLightsGlow * deckStringZone * 0.42;
  // In Eco 1-PointLight mode (uSingleLightBoost ~0.24), gently enrich baked Cycles UV2 Channel B warm spill
  // so interior cedar walls, floor, loft, and deck spill stay richly wrapped in 2500K golden warmth.
  float singleLightMult = 1.0 + uSingleLightBoost * mix( 1.28, 0.72, seasonExtMask );
  float totalSpillEnergy = ( interiorTerm + fireplaceTerm + gardenTerm + stringLightsTerm ) * singleLightMult * daySpillDamp;

  float hearthColorMix = clamp( uFireplaceGlow * hearthProximity * 0.62, 0.0, 0.65 );
  vec3 spillTint = mix( uWarmSpillColor, uHearthSpillColor, hearthColorMix );
  // Subtle minimum diffuse lift ensures dark basalt steps & Shou Sugi Ban catch visible warm spill
  vec3 spillAlbedo = max( material.diffuseColor, vec3( 0.075, 0.068, 0.062 ) );
  vec3 warmSpillRadiance = spillAlbedo * RECIPROCAL_PI * spillTint * ( seasonLm.b * totalSpillEnergy ) * mix( 1.0, seasonAo, 0.35 );
  reflectedLight.indirectDiffuse += warmSpillRadiance;
#endif

// Uniform branch: Spring / Summer / Autumn skip ALL 240Hz crystal-glint & snow-rim ALU!
if ( uWinterWeight > 0.004 ) {
  if ( seasonSnowMask > 0.01 ) {
    vec3 seasonViewDirW = normalize( cameraPosition - vSeasonWorldPos );
    reflectedLight.directSpecular += seasonComputeSnowGlints(
      vSeasonWorldPos,
      seasonEffNormal,
      seasonViewDirW,
      seasonSnowMask,
      uDayFactor
    );
    float snowRim = pow( 1.0 - max( dot( seasonEffNormal, seasonViewDirW ), 0.0 ), 2.6 );
    reflectedLight.indirectSpecular += vec3( 0.44, 0.66, 0.96 ) * snowRim * seasonSnowMask * 0.24 * mix( 1.0, 0.45, uDayFactor );
  }
}
`,
    );
  };

  mat.needsUpdate = true;
}

/**
 * 2A. Feathery Alpha-Card Botanical Foliage Shader Patcher (`Foliage_Crowns`):
 *    - Preserves `Foliage_Botanical_Atlas` monochrome leaf-vein/stem-AO texture + `COLOR_0`
 *      depth vertex colors by MULTIPLYING against Oklab 4-season species palettes (normalizing
 *      `mat.color` to white so glTF Cycles tint never darkens seasonal hue transitions!).
 *    - Preserves `DoubleSide`, `alphaTest = 0.45`, `transparent = false`, and enables
 *      `alphaToCoverage = !isMobile` for silky desktop MSAA leaf edges.
 *    - Fixes `DoubleSide` backface normal inversion so backfaces receive smooth outward/upward
 *      skylight instead of harsh inverted dark faces, plus subtle backlit sun & window-edge SSS.
 *    - Organic deciduous Winter leaf-drop (`Mat_Foliage_Maple`, `Mat_Foliage_Birch`) smoothly
 *      raising cutoff `0.45 -> 0.84` + per-card thinning into airy frost-dusted winter twigs.
 *    - Spring micro-blooms (`Mat_Foliage_Blooms`): pastel sakura/cream blossoms with green sepal
 *      stems in Spring, smoothly clipping out (`cutoff -> 1.05`) when `wSpring < 0.12`.
 */
function patchFoliageMaterial(
  mat: THREE.MeshStandardMaterial,
  species: FoliageSpeciesCode,
  uniforms: SharedSeasonUniforms,
  enableAlphaToCoverage: boolean,
): void {
  if (mat.userData.__seasonFoliagePatched) return;
  mat.userData.__seasonFoliagePatched = true;

  // Normalize baked Cycles baseColorFactor to white so atlas luminance * Oklab palette is pure
  mat.color.setRGB(1, 1, 1);
  mat.side = THREE.DoubleSide;
  mat.alphaTest = 0.45;
  mat.transparent = false;
  mat.alphaToCoverage = enableAlphaToCoverage;

  const isDeciduous = species === 1 || species === 2 ? 1.0 : 0.0;
  const speciesUniform = { value: species };
  const deciduousUniform = { value: isDeciduous };

  mat.customProgramCacheKey = () => 'nordic-season-foliage-v4';

  const prevOnBeforeCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevOnBeforeCompile) {
      prevOnBeforeCompile(shader, renderer);
    }

    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uSeason = uniforms.uSeason;
    shader.uniforms.uDayFactor = uniforms.uDayFactor;
    shader.uniforms.uSpringWeight = uniforms.uSpringWeight;
    shader.uniforms.uWinterWeight = uniforms.uWinterWeight;
    shader.uniforms.uDeciduousShrink = uniforms.uDeciduousShrink;
    shader.uniforms.uWindStrength = uniforms.uWindStrength;
    shader.uniforms.uInteriorWarmth = uniforms.uInteriorWarmth;
    shader.uniforms.uFireplaceGlow = uniforms.uFireplaceGlow;
    shader.uniforms.uSpecies = speciesUniform;
    shader.uniforms.uIsDeciduous = deciduousUniform;

    // --- Vertex Shader ---
    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <common>',
      /* glsl */ `
#include <common>
attribute vec4 aFoliageMeta;

uniform float uTime;
uniform float uSpringWeight;
uniform float uDeciduousShrink;
uniform float uWindStrength;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
varying float vSeasonTipFactor;
varying float vFoliageCardRand;

${GLSL_HASH31_HELPER}
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <begin_vertex>',
      /* glsl */ `
#include <begin_vertex>
vSeasonTipFactor = aFoliageMeta.w;
${GLSL_FOLIAGE_VERTEX_MOTION}
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <worldpos_vertex>',
      /* glsl */ `
#include <worldpos_vertex>
vec4 seasonFolWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = seasonFolWp.xyz;
vec3 seasonFolNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( seasonFolNormRaw ) > 1e-5 ? normalize( seasonFolNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`,
    );

    // --- Fragment Shader ---
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uSeason;
uniform float uDayFactor;
uniform float uSpringWeight;
uniform float uWinterWeight;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
varying float vSeasonTipFactor;
varying float vFoliageCardRand;

${GLSL_NOISE_HELPERS}
${GLSL_OKLAB_HELPERS}

void seasonGetSpeciesPalette( float species, float tipMix, out vec3 cSpring, out vec3 cSummer, out vec3 cAutumn, out vec3 cWinter ) {
  if ( species < 0.5 ) {
    // 0: Nordic Pine (rich spring green -> deep emerald -> dark evergreen -> frosty winter pine)
    cSpring = mix( vec3( 0.14, 0.33, 0.20 ), vec3( 0.26, 0.49, 0.29 ), tipMix );
    cSummer = mix( vec3( 0.10, 0.25, 0.17 ), vec3( 0.18, 0.38, 0.24 ), tipMix );
    cAutumn = mix( vec3( 0.09, 0.21, 0.15 ), vec3( 0.16, 0.31, 0.21 ), tipMix );
    cWinter = mix( vec3( 0.10, 0.20, 0.18 ), vec3( 0.19, 0.31, 0.28 ), tipMix );
  } else if ( species < 1.5 ) {
    // 1: Accent Maple (lacy sakura pink -> lush green -> crimson-amber #c84a1e/#d97724 -> frosted twig bud)
    cSpring = mix( vec3( 0.95, 0.56, 0.73 ), vec3( 0.99, 0.80, 0.88 ), tipMix );
    cSummer = mix( vec3( 0.19, 0.42, 0.22 ), vec3( 0.33, 0.57, 0.30 ), tipMix );
    cAutumn = mix( vec3( 0.784, 0.290, 0.118 ), vec3( 0.851, 0.467, 0.141 ), tipMix );
    cWinter = mix( vec3( 0.42, 0.38, 0.36 ), vec3( 0.78, 0.84, 0.90 ), tipMix );
  } else if ( species < 2.5 ) {
    // 2: Silver Birch (fresh Nordic spring green -> sunlit emerald -> glowing gold #d6a332 -> frosted twig bud)
    cSpring = mix( vec3( 0.44, 0.70, 0.29 ), vec3( 0.62, 0.84, 0.41 ), tipMix );
    cSummer = mix( vec3( 0.25, 0.49, 0.23 ), vec3( 0.42, 0.64, 0.31 ), tipMix );
    cAutumn = mix( vec3( 0.77, 0.53, 0.15 ), vec3( 0.90, 0.73, 0.27 ), tipMix );
    cWinter = mix( vec3( 0.46, 0.44, 0.42 ), vec3( 0.80, 0.86, 0.92 ), tipMix );
  } else if ( species < 3.5 ) {
    // 3: Evergreen Shrubs, Ferns & Reeds (fresh spring green -> lush emerald -> rich bronze-olive -> frosted evergreen)
    cSpring = mix( vec3( 0.27, 0.52, 0.24 ), vec3( 0.46, 0.69, 0.32 ), tipMix );
    cSummer = mix( vec3( 0.15, 0.33, 0.19 ), vec3( 0.27, 0.48, 0.27 ), tipMix );
    cAutumn = mix( vec3( 0.36, 0.35, 0.17 ), vec3( 0.56, 0.45, 0.22 ), tipMix );
    cWinter = mix( vec3( 0.15, 0.27, 0.22 ), vec3( 0.26, 0.37, 0.32 ), tipMix );
  } else {
    // 4: Spring Wildflower Micro-Blooms (soft pastel sakura blush & warm cream petals)
    vec3 pastelBloom = mix( vec3( 0.98, 0.78, 0.86 ), vec3( 1.00, 0.95, 0.86 ), tipMix );
    cSpring = pastelBloom;
    cSummer = pastelBloom;
    cAutumn = pastelBloom;
    cWinter = pastelBloom;
  }
}

vec3 seasonEvalFoliageLinearColor( float seasonWrapped, float species, float tipMix ) {
  vec3 c0, c1, c2, c3;
  seasonGetSpeciesPalette( species, tipMix, c0, c1, c2, c3 );

  float frac = fract( seasonWrapped );
  float blendT = mix( frac, smoothstep( 0.0, 1.0, frac ), 0.30 );

  if ( seasonWrapped < 1.0 ) {
    return seasonBlendSrgbOklabLinear( c0, c1, blendT );
  } else if ( seasonWrapped < 2.0 ) {
    return seasonBlendSrgbOklabLinear( c1, c2, blendT );
  } else if ( seasonWrapped < 3.0 ) {
    return seasonBlendSrgbOklabLinear( c2, c3, blendT );
  }
  return seasonBlendSrgbOklabLinear( c3, c0, blendT );
}
`,
    );

    // MULTIPLY atlas leaf-vein/stem-AO (`diffuseColor.rgb`) by Oklab seasonal palette & `COLOR_0` depth!
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <color_fragment>',
      /* glsl */ `
float seasonWrapped = mod( mod( uSeason, 4.0 ) + 4.0, 4.0 );
float canopyNoise = seasonNoise3D( vSeasonWorldPos * 1.85 );
float tipVariation = clamp( vSeasonTipFactor * 0.58 + canopyNoise * 0.28 + vFoliageCardRand * 0.14, 0.0, 1.0 );

vec3 seasonalLinear = seasonEvalFoliageLinearColor( seasonWrapped, uSpecies, tipVariation );

// Preserve Foliage_Botanical_Atlas monochrome leaf-vein/stem-AO already sampled in #include <map_fragment>
vec3 atlasDetail = clamp( diffuseColor.rgb, vec3( 0.22 ), vec3( 1.05 ) );
float foliageAtlasLum = clamp( dot( atlasDetail, vec3( 0.299, 0.587, 0.114 ) ), 0.22, 1.0 );

// For Spring micro-blooms, keep basal stems & sepal leaflets fresh spring green while petals glow pastel sakura/cream
if ( uSpecies > 3.5 ) {
  float petalMask = smoothstep( 0.52, 0.74, foliageAtlasLum );
  vec3 stemGreenLinear = seasonSrgbToLinear( vec3( 0.32, 0.54, 0.26 ) );
  seasonalLinear = mix( stemGreenLinear, seasonalLinear, petalMask );
}

// Multiply atlas veining * Oklab seasonal color * baked per-card COLOR_0 depth (with gentle 1.14 linear balance)
float atlasBalance = 1.14;
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
  float vColLum = clamp( dot( vColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), 0.50, 1.22 );
  vec3 vColDepth = mix( vec3( vColLum ), vColor.rgb, 0.20 );
  diffuseColor.rgb = atlasDetail * seasonalLinear * vColDepth * atlasBalance;
  #ifdef USE_COLOR_ALPHA
    diffuseColor.a *= vColor.a;
  #endif
#else
  diffuseColor.rgb = atlasDetail * seasonalLinear * atlasBalance;
#endif

// Smooth outward/upward spherical world normal (keep upward bias on backfaces so snow & lighting never invert dark)
vec3 seasonFolNormal = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  seasonFolNormal = normalize( mix( seasonFolNormal, vec3( 0.0, 1.0, 0.0 ), 0.24 ) );
}

float foliageFrostMask = 0.0;
if ( uWinterWeight > 0.004 ) {
  if ( uSpecies < 3.5 ) {
    float upDot = dot( seasonFolNormal, vec3( 0.0, 1.0, 0.0 ) );
    float frostNoise = seasonSnowFbm( vSeasonWorldPos * 2.2 );
    // Evergreens (pines & shrubs) catch crisp snow-dusted tops; surviving deciduous winter twigs take frosty rime
    float frostLo = mix( 0.30, 0.14, uIsDeciduous );
    float frostHi = mix( 0.74, 0.64, uIsDeciduous );
    float frostStrength = mix( 0.92, 0.74, uIsDeciduous );
    foliageFrostMask = smoothstep( frostLo, frostHi, upDot + frostNoise * 0.22 ) * uWinterWeight * frostStrength;
    vec3 frostLinear = vec3( 0.828, 0.891, 0.956 );
    diffuseColor.rgb = mix( diffuseColor.rgb, frostLinear, foliageFrostMask );
  }
}
`,
    );

    // Dynamic Winter leaf-drop & Spring micro-bloom visibility alpha clipping (identical to customDepthMaterial!)
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <alphatest_fragment>',
      GLSL_FOLIAGE_ALPHA_CLIP,
    );

    // Clean DoubleSide lighting: prevent harsh inverted dark backfaces on spherical custom-normal cards
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <normal_fragment_begin>',
      /* glsl */ `
#include <normal_fragment_begin>
if ( !gl_FrontFacing ) {
  #ifndef FLAT_SHADED
    vec3 rawSphericalViewNorm = length( vNormal ) > 1e-5 ? normalize( vNormal ) : normal;
  #else
    vec3 rawSphericalViewNorm = normal;
  #endif
  vec3 viewUpRaw = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
  vec3 viewUpDir = length( viewUpRaw ) > 1e-5 ? normalize( viewUpRaw ) : vec3( 0.0, 1.0, 0.0 );
  vec3 softBackNorm = normalize( mix( rawSphericalViewNorm, viewUpDir, 0.28 ) );
  normal = normalize( mix( softBackNorm, normal, 0.18 ) );
  nonPerturbedNormal = normal;
}
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <roughnessmap_fragment>',
      /* glsl */ `
#include <roughnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.86, foliageFrostMask );
}
`,
    );

    // Subtle sunlit & warm-window backlit subsurface leaf translucency + winter frost micro-glints
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <aomap_fragment>',
      /* glsl */ `
#include <aomap_fragment>
vec3 folViewRaw = cameraPosition - vSeasonWorldPos;
vec3 folViewDirW = length( folViewRaw ) > 1e-5 ? normalize( folViewRaw ) : vec3( 0.0, 0.0, 1.0 );
float leafTranslucency = ( 1.0 - foliageFrostMask * 0.75 ) * smoothstep( 0.34, 0.96, foliageAtlasLum );

// 1) Subtle sunlit / moonlit backlit leaf-edge subsurface glow
vec3 keyLightDirW = normalize( vec3( -0.56, 0.65, 0.49 ) );
float backKeyAlign = pow( clamp( dot( -folViewDirW, keyLightDirW ), 0.0, 1.0 ), 2.6 );
float wrapKey = clamp( dot( seasonFolNormal, keyLightDirW ) * 0.5 + 0.5, 0.0, 1.0 );
float backfaceLift = gl_FrontFacing ? 0.0 : 0.14;
vec3 sssSkyTint = mix( vec3( 0.44, 0.64, 0.96 ), vec3( 1.15, 0.96, 0.62 ), uDayFactor );
reflectedLight.indirectDiffuse += diffuseColor.rgb * sssSkyTint
  * ( backKeyAlign * 0.38 + wrapKey * 0.12 + backfaceLift )
  * mix( 0.20, 0.54, uDayFactor ) * leafTranslucency;

// 2) Warm golden backlit edge translucency on foliage catching glowing cabin windows at dusk/night
vec3 fromCabinCenter = vSeasonWorldPos - vec3( 0.0, 1.8, 0.5 );
float cabinDist = max( length( fromCabinCenter ), 0.5 );
float winBackAlign = pow( clamp( dot( fromCabinCenter / cabinDist, folViewDirW ), 0.0, 1.0 ), 2.1 );
float winProximity = smoothstep( 8.6, 2.2, cabinDist );
float warmCabinDrive = clamp( uInteriorWarmth * 0.72 + uFireplaceGlow * 0.28, 0.0, 1.0 ) * ( 1.0 - 0.65 * uDayFactor );
reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3( 1.0, 0.62, 0.26 )
  * ( winBackAlign * 0.42 + 0.10 ) * winProximity * warmCabinDrive * leafTranslucency;

// 3) Winter frost crystal micro-glints & cool moonlight rim (uniform-guarded: 0 ALU outside Winter!)
if ( uWinterWeight > 0.004 ) {
  if ( foliageFrostMask > 0.02 ) {
    reflectedLight.directSpecular += seasonComputeSnowGlints(
      vSeasonWorldPos,
      seasonFolNormal,
      folViewDirW,
      foliageFrostMask * 0.8,
      uDayFactor
    );
    float frostRim = pow( 1.0 - max( dot( seasonFolNormal, folViewDirW ), 0.0 ), 2.4 );
    reflectedLight.indirectSpecular += vec3( 0.45, 0.67, 0.95 ) * frostRim * foliageFrostMask * 0.16 * mix( 1.0, 0.4, uDayFactor );
  }
}
`,
    );
  };

  mat.needsUpdate = true;
}

/**
 * 2B. Synchronized `customDepthMaterial` for Dappled Leaf Shadows:
 *    - Shares the EXACT same `Foliage_Botanical_Atlas` alpha mask, wind vertex sway,
 *      winter cluster contraction, deciduous winter leaf-drop cutoff, and spring micro-bloom
 *      visibility cutoff so directional sunlight casts realistic feathery dappled shadows!
 */
function createFoliageDepthMaterial(
  sourceMap: THREE.Texture | null,
  species: FoliageSpeciesCode,
  uniforms: SharedSeasonUniforms,
): THREE.MeshDepthMaterial {
  const depthMat = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: sourceMap,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
  });
  depthMat.name = `Mat_Foliage_Depth_S${species}`;

  const isDeciduous = species === 1 || species === 2 ? 1.0 : 0.0;
  const speciesUniform = { value: species };
  const deciduousUniform = { value: isDeciduous };

  depthMat.customProgramCacheKey = () => 'nordic-season-foliage-depth-v4';
  depthMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uSeason = uniforms.uSeason;
    shader.uniforms.uSpringWeight = uniforms.uSpringWeight;
    shader.uniforms.uWinterWeight = uniforms.uWinterWeight;
    shader.uniforms.uDeciduousShrink = uniforms.uDeciduousShrink;
    shader.uniforms.uWindStrength = uniforms.uWindStrength;
    shader.uniforms.uSpecies = speciesUniform;
    shader.uniforms.uIsDeciduous = deciduousUniform;

    // --- Depth Vertex Shader (ShaderLib.depth has #include <begin_vertex>, NO <worldpos_vertex>) ---
    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <common>',
      /* glsl */ `
#include <common>
attribute vec4 aFoliageMeta;

uniform float uTime;
uniform float uSpringWeight;
uniform float uDeciduousShrink;
uniform float uWindStrength;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying float vFoliageCardRand;

${GLSL_HASH31_HELPER}
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <begin_vertex>',
      /* glsl */ `
#include <begin_vertex>
${GLSL_FOLIAGE_VERTEX_MOTION}
vSeasonWorldPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
`,
    );

    // --- Depth Fragment Shader ---
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uSeason;
uniform float uSpringWeight;
uniform float uWinterWeight;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying float vFoliageCardRand;

${GLSL_NOISE_HELPERS}
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <alphatest_fragment>',
      GLSL_FOLIAGE_ALPHA_CLIP,
    );
  };

  depthMat.needsUpdate = true;
  return depthMat;
}

/**
 * 3. `Snow_Overlay` Sculpted Snow-Cap Shader Patcher (`Mat_Snow_Cap`):
 *    - Scales Y smoothly (`0.001 -> 1.0`) from each cap/column's exact contact base (`aSnowBaseY`).
 *    - Adds subtle sparkling crystalline micro-glints and cool moonlight subsurface rim lighting.
 */
function patchSnowOverlayMaterial(
  mat: THREE.MeshStandardMaterial,
  uniforms: SharedSeasonUniforms,
): void {
  if (mat.userData.__seasonSnowPatched) return;
  mat.userData.__seasonSnowPatched = true;

  mat.color.set('#eaf2fa');
  mat.roughness = 0.84;
  mat.metalness = 0.0;
  mat.transparent = true;
  mat.opacity = 0.0;
  mat.depthWrite = false;
  mat.side = THREE.FrontSide;
  mat.forceSinglePass = true;

  mat.customProgramCacheKey = () => 'nordic-season-snowcap-v4';

  const prevOnBeforeCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevOnBeforeCompile) {
      prevOnBeforeCompile(shader, renderer);
    }

    shader.uniforms.uDayFactor = uniforms.uDayFactor;
    shader.uniforms.uWinterWeight = uniforms.uWinterWeight;
    shader.uniforms.uSnowScaleY = uniforms.uSnowScaleY;
    shader.uniforms.uInteriorWarmth = uniforms.uInteriorWarmth;
    shader.uniforms.uFireplaceGlow = uniforms.uFireplaceGlow;

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <common>',
      /* glsl */ `
#include <common>
attribute float aSnowBaseY;
uniform float uSnowScaleY;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <begin_vertex>',
      /* glsl */ `
#include <begin_vertex>
float capScaleY = mix( 0.001, 1.0, uSnowScaleY );
transformed.y = aSnowBaseY + ( transformed.y - aSnowBaseY ) * capScaleY;
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <worldpos_vertex>',
      /* glsl */ `
#include <worldpos_vertex>
vec4 seasonSnowWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = seasonSnowWp.xyz;
vec3 seasonSnowNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( seasonSnowNormRaw ) > 1e-5 ? normalize( seasonSnowNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;

${GLSL_NOISE_HELPERS}
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <aomap_fragment>',
      /* glsl */ `
#include <aomap_fragment>
if ( uWinterWeight > 0.004 ) {
  vec3 capNormalW = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
  if ( !gl_FrontFacing ) {
    capNormalW = -capNormalW;
  }
  vec3 capViewDirW = normalize( cameraPosition - vSeasonWorldPos );

  // Subtle sparkling snow micro-glints
  reflectedLight.directSpecular += seasonComputeSnowGlints(
    vSeasonWorldPos,
    capNormalW,
    capViewDirW,
    uWinterWeight,
    uDayFactor
  );

  // Cool Nordic moonlight subsurface rim + faint warm cabin glow bounce on nearby drifts
  float fresnelRim = pow( 1.0 - max( dot( capNormalW, capViewDirW ), 0.0 ), 2.35 );
  vec3 moonSssColor = mix( vec3( 0.46, 0.70, 1.0 ), vec3( 0.74, 0.87, 1.0 ), uDayFactor );
  reflectedLight.indirectDiffuse += moonSssColor * fresnelRim * mix( 0.24, 0.11, uDayFactor ) * uWinterWeight;

  float cabinGlowDist = length( vSeasonWorldPos.xz - vec2( 0.0, 1.2 ) );
  float warmBounce = smoothstep( 8.5, 2.2, cabinGlowDist ) * ( uInteriorWarmth * 0.6 + uFireplaceGlow * 0.4 ) * ( 1.0 - 0.65 * uDayFactor );
  reflectedLight.indirectDiffuse += vec3( 1.0, 0.62, 0.30 ) * warmBounce * 0.24 * uWinterWeight;
}
`,
    );
  };

  mat.needsUpdate = true;
}

/**
 * 4A. Clean Ultra-Transparent Low-Iron Architectural Dark Glass
 *    (`Glass_Mezzanine_Balustrade`, `Glass_Terrace_Balustrade`, `Espresso_Glass_Carafe`,
 *    `Deck_Lantern_Glass`, and door `Mat_Glass_Arch` panes — STRICTLY NO frost or rain!).
 */
function createRefinedGlassMaterial(
  uniforms: SharedSeasonUniforms,
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    name: 'Mat_Glass_Arch_Refined',
    color: new THREE.Color('#182433'),
    transparent: true,
    opacity: 0.045,
    roughness: 0.035,
    metalness: 0.08,
    reflectivity: 0.9,
    ior: 1.5,
    clearcoat: 0.85,
    clearcoatRoughness: 0.025,
    envMapIntensity: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
    forceSinglePass: true,
  });

  mat.customProgramCacheKey = () => 'nordic-glass-fresnel-v4';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uGlassBaseOpacity = uniforms.uGlassBaseOpacity;
    shader.uniforms.uGlassFresnelBoost = uniforms.uGlassFresnelBoost;

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <common>',
      /* glsl */ `
#include <common>
varying vec3 vSeasonWorldNormal;
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <worldpos_vertex>',
      /* glsl */ `
#include <worldpos_vertex>
vec3 refinedGlassNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( refinedGlassNormRaw ) > 1e-5 ? normalize( refinedGlassNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;
varying vec3 vSeasonWorldNormal;
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <opaque_fragment>',
      /* glsl */ `
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassWorldN = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
float vertFace = 1.0 - smoothstep( 0.45, 0.78, abs( glassWorldN.y ) );
float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 3.6 ) * vertFace;
outgoingLight *= mix( 0.25, 1.0, vertFace );
diffuseColor.a = clamp( uGlassBaseOpacity + glassFresnel * uGlassFresnelBoost, 0.03, 0.34 ) * mix( 0.32, 1.0, vertFace );
#include <opaque_fragment>
`,
    );
  };
  mat.needsUpdate = true;
  return mat;
}

/**
 * 4A-2. Clean Low-Iron Architectural Stair Balustrade Glass (`Glass_Stair_Balustrade`):
 *    - Classified cleanly as `Mat_Glass_Arch_Refined` with STRICTLY NO frost or rain streaks.
 *    - Elevates subtle architectural Fresnel sheen and authentic 16mm starphire polished-edge
 *      refraction so the clear glass panel visibly anchors the sawtooth staircase & oak handrail
 *      in Living Room first-person and cutaway views without turning opaque or cloudy.
 */
function createStairBalustradeGlassMaterial(
  uniforms: SharedSeasonUniforms,
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    name: 'Mat_Glass_Arch_Refined',
    color: new THREE.Color('#203142'),
    transparent: true,
    opacity: 0.075,
    roughness: 0.03,
    metalness: 0.08,
    reflectivity: 0.92,
    ior: 1.52,
    clearcoat: 0.92,
    clearcoatRoughness: 0.02,
    envMapIntensity: 0.58,
    depthWrite: false,
    side: THREE.DoubleSide,
    forceSinglePass: true,
  });

  mat.customProgramCacheKey = () => 'nordic-glass-stair-balustrade-v4';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uDayFactor = uniforms.uDayFactor;
    shader.uniforms.uInteriorWarmth = uniforms.uInteriorWarmth;
    shader.uniforms.uFireplaceGlow = uniforms.uFireplaceGlow;
    shader.uniforms.uGlassBaseOpacity = uniforms.uGlassBaseOpacity;
    shader.uniforms.uGlassFresnelBoost = uniforms.uGlassFresnelBoost;

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <common>',
      /* glsl */ `
#include <common>
attribute vec4 aStairGlassEdge;
varying vec4 vStairGlassEdge;
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <worldpos_vertex>',
      /* glsl */ `
#include <worldpos_vertex>
vStairGlassEdge = aStairGlassEdge;
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uDayFactor;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;
varying vec4 vStairGlassEdge;
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <opaque_fragment>',
      /* glsl */ `
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
float isThinEdge = step( 0.5, vStairGlassEdge.x );
float panelU = clamp( vStairGlassEdge.y, 0.0, 1.0 );
float panelV = clamp( vStairGlassEdge.z, 0.0, 1.0 );
float panelSpan = max( vStairGlassEdge.w, 0.25 );

float edgeDistU = min( panelU, 1.0 - panelU ) * panelSpan;
float edgeDistV = min( panelV, 1.0 - panelV ) * 1.15;
float bevelHairline = ( 1.0 - smoothstep( 0.008, 0.042, min( edgeDistU, edgeDistV ) ) ) * ( 1.0 - isThinEdge );

float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 2.45 );
float warmDrive = clamp( uInteriorWarmth * 0.72 + uFireplaceGlow * 0.28, 0.0, 1.0 ) * ( 1.0 - 0.58 * uDayFactor );

vec3 archGlassTint = mix( vec3( 0.24, 0.36, 0.44 ), vec3( 0.44, 0.34, 0.24 ), warmDrive * 0.52 );
vec3 faceLight = outgoingLight + archGlassTint * ( 0.09 + glassFresnel * 0.48 + bevelHairline * 0.38 );
float faceAlpha = clamp(
  ( uGlassBaseOpacity + 0.032 ) + glassFresnel * ( uGlassFresnelBoost + 0.14 ) + bevelHairline * 0.16,
  0.065,
  0.42
);

// Authentic 16mm laminated starphire polished glass edge catchlight
vec3 starphireEdgeColor = mix( vec3( 0.38, 0.58, 0.64 ), vec3( 0.56, 0.52, 0.44 ), warmDrive * 0.36 )
  * mix( 0.74, 1.05, uDayFactor );
vec3 edgeLight = mix( outgoingLight, starphireEdgeColor, 0.62 );
float edgeAlpha = mix( 0.36, 0.46, uDayFactor );

outgoingLight = min( mix( faceLight, edgeLight, isThinEdge ), vec3( 0.88 ) );
diffuseColor.a = mix( faceAlpha, edgeAlpha, isThinEdge );
#include <opaque_fragment>
`,
    );
  };
  mat.needsUpdate = true;
  return mat;
}

/**
 * 5. True Reflective Backlit Wellness Mirror (`Mat_Mirror_Reflective` on `Wellness_Mirror_Frame_Mirror`):
 *    - Preserves `metalness = 0.94`, `roughness = 0.05`, and crisp clearcoat without UV1 lightmap.
 *    - Boosts `envMapIntensity` (`1.58` night / `1.20` day) and compensates dimmed night PMREM IBL
 *      with a subtle warm architectural interior reflection gradient & 45° beveled-glass catchlight
 *      so the mirror gleams like genuine Cycles silvered glass (never flat matte, never blooming).
 */
function patchReflectiveMirrorMaterial(
  mat: THREE.MeshStandardMaterial,
  uniforms: SharedSeasonUniforms,
): void {
  if (mat.userData.__seasonMirrorPatched) return;
  mat.userData.__seasonMirrorPatched = true;

  mat.lightMap = null;
  mat.lightMapIntensity = 0.0;
  mat.metalness = 0.94;
  mat.roughness = 0.05;
  mat.envMapIntensity = 1.58;
  if (mat instanceof THREE.MeshPhysicalMaterial) {
    mat.clearcoat = Math.max(mat.clearcoat, 0.45);
    mat.clearcoatRoughness = Math.min(mat.clearcoatRoughness || 0.04, 0.04);
    mat.reflectivity = 1.0;
  }

  mat.customProgramCacheKey = () => 'nordic-mirror-reflective-v4';

  const prevOnBeforeCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevOnBeforeCompile) {
      prevOnBeforeCompile(shader, renderer);
    }

    shader.uniforms.uDayFactor = uniforms.uDayFactor;
    shader.uniforms.uInteriorWarmth = uniforms.uInteriorWarmth;
    shader.uniforms.uFireplaceGlow = uniforms.uFireplaceGlow;

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <common>',
      /* glsl */ `
#include <common>
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <worldpos_vertex>',
      /* glsl */ `
#include <worldpos_vertex>
vec4 mirrorWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = mirrorWp.xyz;
vec3 mirrorNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( mirrorNormRaw ) > 1e-5 ? normalize( mirrorNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uDayFactor;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <aomap_fragment>',
      /* glsl */ `
#include <aomap_fragment>
vec3 mirrorNormalW = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
if ( !gl_FrontFacing ) {
  mirrorNormalW = -mirrorNormalW;
}
vec3 mirrorViewRaw = cameraPosition - vSeasonWorldPos;
vec3 mirrorViewDirW = length( mirrorViewRaw ) > 1e-5 ? normalize( mirrorViewRaw ) : vec3( 0.0, 0.0, 1.0 );
vec3 mirrorReflW = reflect( -mirrorViewDirW, mirrorNormalW );

// Tame uniform exterior RoomEnvironment PMREM wash so mirror reads as deep architectural silvered glass
reflectedLight.indirectSpecular *= mix( 0.42, 0.68, uDayFactor );

float mirrorFresnel = pow( clamp( 1.0 - max( dot( mirrorNormalW, mirrorViewDirW ), 0.0 ), 0.0, 1.0 ), 2.6 );
float warmRoomDrive = clamp( uInteriorWarmth * 0.75 + uFireplaceGlow * 0.25, 0.0, 1.0 );

// Local mirror plane coordinates [-1..1] centered on Wellness_Mirror_Frame_Mirror (X=3.10, Y=1.90)
float mU = clamp( ( vSeasonWorldPos.x - 3.10 ) / 0.56, -1.0, 1.0 );
float mV = clamp( ( vSeasonWorldPos.y - 1.90 ) / 0.66, -1.0, 1.0 );
float planeVignette = mix( 0.72, 1.0, 1.0 - 0.35 * dot( vec2( mU, mV ), vec2( mU, mV ) ) );

// 1) Deep smoked-silver glass base -> warm cedar interior room reflection w/ vertical slat & window parallax
float roomAzimuth = mirrorReflW.x / max( abs( mirrorReflW.z ), 0.32 ) + mU * 0.34;
float slatRipple = 0.88 + 0.12 * sin( roomAzimuth * 26.0 );
float windowOpening = ( 1.0 - smoothstep( 0.22, 0.40, abs( roomAzimuth - 0.12 ) ) )
  * smoothstep( -0.22, 0.04, mirrorReflW.y ) * ( 1.0 - smoothstep( 0.26, 0.46, mirrorReflW.y ) );

vec3 floorShadowRefl = mix( vec3( 0.035, 0.022, 0.015 ), vec3( 0.12, 0.095, 0.075 ), uDayFactor );
vec3 warmCedarWallRefl = vec3( 0.30, 0.155, 0.074 ) * ( 0.32 + 0.68 * warmRoomDrive ) * slatRipple;
vec3 ceilingTimberRefl = vec3( 0.18, 0.105, 0.058 ) * ( 0.30 + 0.70 * warmRoomDrive );
vec3 southWindowSkyRefl = mix( vec3( 0.038, 0.068, 0.128 ), vec3( 0.30, 0.42, 0.56 ), uDayFactor );

float wallBand = smoothstep( -0.34, 0.06, mirrorReflW.y );
float ceilBand = smoothstep( 0.20, 0.54, mirrorReflW.y );
vec3 interiorRoomRefl = mix( floorShadowRefl, warmCedarWallRefl, wallBand );
interiorRoomRefl = mix( interiorRoomRefl, ceilingTimberRefl, ceilBand );
interiorRoomRefl = mix( interiorRoomRefl, southWindowSkyRefl, windowOpening * 0.72 );

// 2) Crisp reflected warm overhead ceiling cove-light band
float coveBand = exp( -pow( ( mirrorReflW.y + mV * 0.12 - 0.32 ) * 9.5, 2.0 ) );
vec3 coveReflGlow = vec3( 0.90, 0.56, 0.24 ) * coveBand * ( 0.35 + 0.65 * warmRoomDrive ) * mix( 0.62, 0.26, uDayFactor );

// 3) Two sharp diagonal silvered-glass reflection sweeps (vivid in both oblique 08/14 and front/cutaway 06/10/16)
float diagCoord = ( mU * 0.72 + mV * 0.69 ) + dot( mirrorReflW.xy, vec2( 0.42, 0.36 ) );
float primarySweep = exp( -pow( ( diagCoord - 0.20 ) * 6.4, 2.0 ) ) * 0.36;
float secondarySweep = exp( -pow( ( diagCoord + 0.36 ) * 11.8, 2.0 ) ) * 0.26;
vec3 sweepTint = mix( vec3( 0.92, 0.80, 0.66 ), vec3( 0.92, 0.96, 1.0 ), uDayFactor );
vec3 glassSweeps = sweepTint * ( primarySweep + secondarySweep ) * mix( 0.78, 0.92, uDayFactor );

// 4) Subtle cool-silver Fresnel edge sheen & crisp 45-degree beveled perimeter catchlight
vec3 fresnelSheen = mix( vec3( 0.48, 0.58, 0.70 ), vec3( 0.76, 0.84, 0.94 ), uDayFactor )
  * mirrorFresnel * mix( 0.26, 0.38, uDayFactor );
float bevelFacet = smoothstep( 0.94, 0.72, abs( mirrorNormalW.z ) );
float borderGlow = smoothstep( 0.82, 1.0, max( abs( mU ), abs( mV ) ) ) * 0.12 * warmRoomDrive;
vec3 mirrorBevelGleam = mix( vec3( 0.96, 0.82, 0.64 ), vec3( 0.88, 0.94, 1.0 ), uDayFactor )
  * ( bevelFacet * ( 0.26 + 0.24 * warmRoomDrive + 0.22 * mirrorFresnel ) + borderGlow );

vec3 mirrorSpecAdd = interiorRoomRefl * planeVignette * mix( 0.76, 0.58, uDayFactor )
  + coveReflGlow
  + glassSweeps
  + fresnelSheen
  + mirrorBevelGleam;
reflectedLight.indirectSpecular = min( reflectedLight.indirectSpecular + mirrorSpecAdd, vec3( 0.95 ) );
`,
    );
  };

  mat.needsUpdate = true;
}

/**
 * 4B. Exterior Window Glass Frost-Rim & Rain-Streak Shader (`Glass_Exterior_Panes` ONLY!):
 *    - Preserves crisp `#182433` low-iron dark glass transparency & Fresnel sheen so the
 *      warm golden interior always shines cleanly through the central 70%+ of every window!
 *    - Winter Frost Rim (`uWinterWeight`): delicate crystalline frost creeping along each
 *      pane's bottom sill (`localV < 0.22`) and outer corners/edges with icy micro-glints.
 *    - Rain Streaks (`uRainIntensity`): subtle animated gravity-drifting rain streaks &
 *      condensation micro-beads catching warm interior amber & cool moonlit rim light.
 */
function createExteriorWindowGlassMaterial(
  uniforms: SharedSeasonUniforms,
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    name: 'Mat_Glass_Exterior_Weather',
    color: new THREE.Color('#182433'),
    transparent: true,
    opacity: 0.045,
    roughness: 0.035,
    metalness: 0.08,
    reflectivity: 0.9,
    ior: 1.5,
    clearcoat: 0.85,
    clearcoatRoughness: 0.025,
    envMapIntensity: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
    forceSinglePass: true,
  });

  mat.customProgramCacheKey = () => 'nordic-glass-exterior-weather-v4';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uDayFactor = uniforms.uDayFactor;
    shader.uniforms.uWinterWeight = uniforms.uWinterWeight;
    shader.uniforms.uRainIntensity = uniforms.uRainIntensity;
    shader.uniforms.uCutawayFactor = uniforms.uCutawayFactor;
    shader.uniforms.uInteriorWarmth = uniforms.uInteriorWarmth;
    shader.uniforms.uFireplaceGlow = uniforms.uFireplaceGlow;
    shader.uniforms.uGlassBaseOpacity = uniforms.uGlassBaseOpacity;
    shader.uniforms.uGlassFresnelBoost = uniforms.uGlassFresnelBoost;

    // --- Vertex Shader ---
    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <common>',
      /* glsl */ `
#include <common>
attribute vec4 aPaneMetrics;

varying vec4 vPaneMetrics;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <worldpos_vertex>',
      /* glsl */ `
#include <worldpos_vertex>
vPaneMetrics = aPaneMetrics;
vec4 glassWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = glassWp.xyz;
vec3 glassNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( glassNormRaw ) > 1e-5 ? normalize( glassNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`,
    );

    // --- Fragment Shader ---
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uTime;
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uRainIntensity;
uniform float uCutawayFactor;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;

varying vec4 vPaneMetrics;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;

${GLSL_NOISE_HELPERS}
${GLSL_GLASS_RAIN_HELPERS}
`,
    );

    // Precompute per-pane Winter frost rim & Rain streak masks before roughness evaluation
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <color_fragment>',
      /* glsl */ `
#include <color_fragment>
float cutawayGlassAtten = mix( 1.0, 0.65, uCutawayFactor );
vec3 glassWorldN = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
float vertFace = 1.0 - smoothstep( 0.45, 0.78, abs( glassWorldN.y ) );

vec2 paneXY = vec2( 0.0 );
float glassFrostMask = 0.0;
float glassRainMask = 0.0;
float glassRainCoolRim = 0.0;
float glassRainWarmGlint = 0.0;

// Uniform weather guard: clear Spring/Summer/Autumn skip ALL frost-rim & dual-layer rain ALU!
if ( uWinterWeight > 0.004 || uRainIntensity > 0.004 ) {
  float paneU = clamp( vPaneMetrics.x, 0.0, 1.0 );
  float paneV = clamp( vPaneMetrics.y, 0.0, 1.0 );
  float paneW = max( vPaneMetrics.z, 0.25 );
  float paneH = max( vPaneMetrics.w, 0.25 );
  paneXY = vec2( paneU * paneW, paneV * paneH );

  // --- A. Winter Frost Rim (bottom sill localV < 0.22 & outer corners/edges; central 70%+ crystal clear!) ---
  if ( uWinterWeight > 0.004 ) {
    float edgeU = min( paneU, 1.0 - paneU );
    float edgeVBot = paneV;
    float edgeVTop = 1.0 - paneV;

    float frostFbm = seasonSnowFbm( vec3( paneXY * 3.8, ( vSeasonWorldPos.x + vSeasonWorldPos.z ) * 0.45 ) );
    float frostFine = seasonNoise3D( vec3( paneXY * 15.5, 4.7 ) );
    float frostCrystal = frostFbm * 0.64 + frostFine * 0.36;

    // Bottom sill crystalline band strictly capped under localV < 0.22
    float sillReach = 0.195 + ( frostCrystal - 0.5 ) * 0.05;
    float sillMask = 1.0 - smoothstep( 0.015, sillReach, edgeVBot );

    // Delicate outer corner frost (stronger in bottom sill corners, whisper at top corners)
    float botCornerMask = ( 1.0 - smoothstep( 0.0, 0.17, edgeU ) ) * ( 1.0 - smoothstep( 0.0, 0.26, edgeVBot ) );
    float topCornerMask = ( 1.0 - smoothstep( 0.0, 0.14, edgeU ) ) * ( 1.0 - smoothstep( 0.0, 0.11, edgeVTop ) );

    // Hairline perimeter frame frost along outer jambs (< 6% width) & top header (< 5.5% height)
    float jambMask = ( 1.0 - smoothstep( 0.0, 0.062, edgeU + ( 0.52 - frostCrystal ) * 0.028 ) ) * 0.62;
    float headerMask = ( 1.0 - smoothstep( 0.0, 0.055, edgeVTop + ( 0.52 - frostCrystal ) * 0.024 ) ) * 0.48;

    float rawFrost = max( max( sillMask * 0.94, botCornerMask * 0.92 ), max( max( topCornerMask * 0.68, jambMask ), headerMask ) );
    float laceMask = smoothstep( 0.32, 0.78, frostCrystal + rawFrost * 0.42 );
    glassFrostMask = clamp( rawFrost * laceMask, 0.0, 1.0 ) * smoothstep( 0.08, 0.92, uWinterWeight ) * cutawayGlassAtten;
    glassFrostMask *= vertFace;
  }

  // --- B. Animated Gravity-Drifting Rain Streaks & Condensation Micro-Beads ---
  if ( uRainIntensity > 0.004 ) {
    float rainDrive = uRainIntensity * mix( 1.0, 0.38, smoothstep( 0.45, 0.92, uWinterWeight ) ) * cutawayGlassAtten;
    vec4 rainA = seasonGlassRainLayer( paneXY, uTime, 6.5, 0.62, 1.0 );
    vec4 rainB = seasonGlassRainLayer( paneXY + vec2( 0.037, 0.11 ), uTime * 1.14, 11.5, 0.40, 4.3 );
    float microBeads = seasonGlassRainMicroBeads( paneXY, uTime );

    float edgeCondense = 0.58 + 0.42 * ( 1.0 - smoothstep( 0.0, 0.28, min( paneV, min( paneU, 1.0 - paneU ) ) ) );
    float heads = max( rainA.x, rainB.x * 0.82 );
    float trails = max( rainA.y, rainB.y * 0.78 );
    glassRainMask = clamp( heads * 0.95 + trails * 0.48 + microBeads * 0.36 * edgeCondense, 0.0, 1.0 ) * rainDrive;
    glassRainCoolRim = clamp( rainA.z + rainB.z * 0.75 + microBeads * 0.32 * edgeCondense, 0.0, 1.0 ) * rainDrive;
    glassRainWarmGlint = clamp( rainA.w + rainB.w * 0.75 + microBeads * 0.28 * edgeCondense, 0.0, 1.0 ) * rainDrive;
    glassRainMask *= vertFace;
    glassRainCoolRim *= vertFace;
    glassRainWarmGlint *= vertFace;
  }
}
`,
    );

    // Matte icy roughness along frosted edges; glossy wet sheen on raindrops
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <roughnessmap_fragment>',
      /* glsl */ `
#include <roughnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.62, glassFrostMask );
}
if ( uRainIntensity > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.018, clamp( glassRainMask, 0.0, 1.0 ) );
}
`,
    );

    // Composite Fresnel low-iron transparency + crystalline frost rim + backlit rain streaks cleanly
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <opaque_fragment>',
      /* glsl */ `
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 3.6 ) * vertFace;
float baseGlassAlpha = clamp( uGlassBaseOpacity + glassFresnel * uGlassFresnelBoost, 0.03, 0.34 ) * cutawayGlassAtten;

float frostAlphaAdd = 0.0;
float rainAlphaAdd = 0.0;

if ( uWinterWeight > 0.004 || uRainIntensity > 0.004 ) {
  float warmInteriorDrive = clamp( uInteriorWarmth * 0.72 + uFireplaceGlow * 0.28, 0.0, 1.0 ) * ( 1.0 - 0.62 * uDayFactor );

  // Winter Frost Rim radiance & crystalline micro-glints
  if ( uWinterWeight > 0.004 ) {
    if ( glassFrostMask > 0.004 ) {
      vec3 glassViewRaw = cameraPosition - vSeasonWorldPos;
      vec3 glassViewDirW = length( glassViewRaw ) > 1e-5 ? normalize( glassViewRaw ) : vec3( 0.0, 0.0, 1.0 );
      vec3 frostCell = floor( vec3( paneXY * 42.0, 0.0 ) + glassViewDirW * 1.65 );
      float frostGlint = smoothstep( 0.89, 0.995, seasonHash31( frostCell ) ) * glassFrostMask;
      vec3 frostBaseTint = mix( vec3( 0.56, 0.74, 0.94 ), vec3( 0.90, 0.95, 1.0 ), uDayFactor );
      vec3 frostWarmGlow = vec3( 1.0, 0.72, 0.42 ) * warmInteriorDrive * 0.38;
      vec3 frostRadiance = frostBaseTint * mix( 0.46, 0.92, uDayFactor ) + frostWarmGlow + vec3( 0.88, 0.96, 1.0 ) * frostGlint * 0.52;
      outgoingLight = mix( outgoingLight, frostRadiance, clamp( glassFrostMask * 0.78, 0.0, 0.85 ) );
      frostAlphaAdd = glassFrostMask * 0.44;
    }
  }

  // Rain streaks & condensation beads catching warm interior amber & cool moonlit rim
  if ( uRainIntensity > 0.004 ) {
    if ( glassRainMask > 0.004 ) {
      vec3 coolMoonRim = vec3( 0.68, 0.85, 1.0 ) * mix( 0.42, 0.78, uDayFactor ) * glassRainCoolRim;
      vec3 warmAmberBead = vec3( 1.0, 0.64, 0.28 ) * ( 0.22 + 0.78 * warmInteriorDrive ) * glassRainWarmGlint * 0.72;
      outgoingLight += coolMoonRim * 0.95 + warmAmberBead * 1.15;
      rainAlphaAdd = clamp( glassRainMask * 0.34, 0.0, 0.34 );
    }
  }
}

outgoingLight *= mix( 0.25, 1.0, vertFace );
diffuseColor.a = clamp( baseGlassAlpha + frostAlphaAdd + rainAlphaAdd, 0.03, 0.72 ) * mix( 0.32, 1.0, vertFace );
#include <opaque_fragment>
`,
    );
  };
  mat.needsUpdate = true;
  return mat;
}

// ---------------------------------------------------------------------------
// Scene Traversal Helpers
// ---------------------------------------------------------------------------

function resolveTopGroupName(obj: THREE.Object3D, root: THREE.Object3D): string {
  let cur: THREE.Object3D | null = obj;
  let lastName = obj.name;
  while (cur && cur !== root) {
    if (
      cur.name === 'Cabin_Static' ||
      cur.name === 'Roof_Detachable' ||
      cur.name === 'Tree_Trunks' ||
      cur.name === 'Foliage_Crowns' ||
      cur.name === 'Snow_Overlay' ||
      cur.name === 'Window_Glass' ||
      cur.name === 'Lights_Emissive' ||
      cur.name === 'Col_Walkable'
    ) {
      return cur.name;
    }
    if (cur.name) lastName = cur.name;
    cur = cur.parent;
  }
  return lastName;
}

/**
 * Classifies botanical foliage species strictly by material name first so
 * multi-primitive meshes like `Foliage_Crowns_Shrub` (`Mat_Foliage_Shrub` + `Mat_Foliage_Blooms`)
 * route Spring micro-blooms exclusively to species code `4`.
 */
function resolveFoliageSpecies(matName: string, meshName: string): FoliageSpeciesCode {
  if (matName === 'Mat_Foliage_Blooms') return 4;
  if (matName === 'Mat_Foliage_Maple') return 1;
  if (matName === 'Mat_Foliage_Birch') return 2;
  if (matName === 'Mat_Foliage_Shrub') return 3;
  if (matName === 'Mat_Foliage_Pine') return 0;

  const combined = `${matName} ${meshName}`.toLowerCase();
  if (combined.includes('bloom')) return 4;
  if (combined.includes('maple')) return 1;
  if (combined.includes('birch')) return 2;
  if (combined.includes('shrub') || combined.includes('grass') || combined.includes('planter')) {
    return 3;
  }
  return 0; // pine default
}

function isInsideFireplace(obj: THREE.Object3D, root: THREE.Object3D): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur && cur !== root) {
    if (cur.name === 'Prop_Fireplace' || cur.name.startsWith('Prop_Fireplace')) {
      return true;
    }
    cur = cur.parent;
  }
  return false;
}

/**
 * Eliminates ground-floor oak / basalt-foundation Z-fighting in `Cabin_Static`:
 * `Cabin_Static_Static_Merged` (`Mat_Basalt_Stone`) holds two buried top-cap triangles
 * of `Cabin_Foundation` quantized to the exact same `Y = 0.2790` as `Floor_Ground_Oak`.
 * Collapsing those coplanar interior cap triangles (`i0 = i1 = i2 = 0`) removes both
 * render-depth and shadow-map Z-fighting with zero GLB re-bake.
 */
function collapseBuriedFoundationCapTriangles(
  mesh: THREE.Mesh,
  geometry: THREE.BufferGeometry,
): number {
  const index = geometry.getIndex();
  const posAttr = geometry.getAttribute('position');
  if (!index || !posAttr) return 0;

  const ranges: Array<[number, number]> = [];
  if (Array.isArray(mesh.material)) {
    if (geometry.groups.length > 0) {
      for (const grp of geometry.groups) {
        const mat = mesh.material[grp.materialIndex ?? 0];
        if (mat?.name === 'Mat_Basalt_Stone') {
          ranges.push([grp.start, Math.min(index.count, grp.start + grp.count)]);
        }
      }
    } else if (mesh.material.some((m) => m?.name === 'Mat_Basalt_Stone')) {
      ranges.push([0, index.count]);
    }
  } else if (mesh.material?.name === 'Mat_Basalt_Stone') {
    ranges.push([0, index.count]);
  }

  if (ranges.length === 0) return 0;

  const arr = index.array as Uint16Array | Uint32Array;
  const mw = mesh.matrixWorld;
  let collapsed = 0;

  for (const [start, end] of ranges) {
    for (let i = start; i + 2 < end; i += 3) {
      const a = arr[i]!;
      const b = arr[i + 1]!;
      const c = arr[i + 2]!;
      if (a === b || b === c || a === c) continue;

      SCRATCH_TRI_V0.fromBufferAttribute(posAttr, a).applyMatrix4(mw);
      if (SCRATCH_TRI_V0.y < 0.268 || SCRATCH_TRI_V0.y > 0.286) continue;
      SCRATCH_TRI_V1.fromBufferAttribute(posAttr, b).applyMatrix4(mw);
      if (SCRATCH_TRI_V1.y < 0.268 || SCRATCH_TRI_V1.y > 0.286) continue;
      SCRATCH_TRI_V2.fromBufferAttribute(posAttr, c).applyMatrix4(mw);
      if (SCRATCH_TRI_V2.y < 0.268 || SCRATCH_TRI_V2.y > 0.286) continue;

      const spanX =
        Math.max(SCRATCH_TRI_V0.x, SCRATCH_TRI_V1.x, SCRATCH_TRI_V2.x) -
        Math.min(SCRATCH_TRI_V0.x, SCRATCH_TRI_V1.x, SCRATCH_TRI_V2.x);
      const spanZ =
        Math.max(SCRATCH_TRI_V0.z, SCRATCH_TRI_V1.z, SCRATCH_TRI_V2.z) -
        Math.min(SCRATCH_TRI_V0.z, SCRATCH_TRI_V1.z, SCRATCH_TRI_V2.z);

      if (spanX > 2.0 || spanZ > 2.0) {
        arr[i] = 0;
        arr[i + 1] = 0;
        arr[i + 2] = 0;
        collapsed++;
      }
    }
  }

  if (collapsed > 0) {
    index.needsUpdate = true;
  }
  return collapsed;
}

function isExteriorWindowPanesMesh(obj: THREE.Mesh): boolean {
  return (
    obj.name === 'Glass_Exterior_Panes' ||
    obj.parent?.name === 'Glass_Exterior_Panes'
  );
}

function isStairBalustradeGlassMesh(obj: THREE.Mesh): boolean {
  return (
    obj.name === 'Glass_Stair_Balustrade' ||
    obj.parent?.name === 'Glass_Stair_Balustrade'
  );
}

function isCleanPropGlassMesh(obj: THREE.Mesh, mat?: THREE.Material): boolean {
  const name = obj.name || '';
  const parentName = obj.parent?.name || '';
  if (
    name === 'Espresso_Glass_Carafe' ||
    parentName === 'Espresso_Glass_Carafe' ||
    name === 'Deck_Lantern_Glass' ||
    parentName === 'Deck_Lantern_Glass'
  ) {
    return true;
  }
  return mat !== undefined && mat.name === 'Mat_Int_Glass_Carafe';
}

function isReflectiveMirrorMesh(obj: THREE.Mesh, mat?: THREE.Material): boolean {
  const name = obj.name || '';
  const parentName = obj.parent?.name || '';
  if (
    name === 'Wellness_Mirror_Frame_Mirror' ||
    parentName === 'Wellness_Mirror_Frame_Mirror' ||
    obj.userData.isReflectiveMirror === true
  ) {
    return true;
  }
  if (!mat) return false;
  return (
    mat.name === 'Mat_Mirror_Reflective' ||
    mat.name.startsWith('Mat_Mirror_Reflective__')
  );
}

function isGlassMaterial(mat: THREE.Material): boolean {
  return (
    mat.name === 'Mat_Glass_Arch' ||
    mat.name === 'Mat_Glass_Arch_Refined' ||
    mat.name === 'Mat_Glass_Exterior_Weather' ||
    mat.name === 'Mat_Int_Glass_Carafe'
  );
}

function isEmissiveOrSkippedMaterial(mat: THREE.Material): boolean {
  if (
    mat.name.startsWith('Mat_Emissive_') ||
    mat.name === 'Mat_Collider' ||
    mat.name === 'Mat_Terrace_Tub_Water' ||
    mat.name === 'Mat_Mirror_Reflective' ||
    mat.name.startsWith('Mat_Mirror_Reflective__')
  ) {
    return true;
  }
  if (mat instanceof THREE.MeshStandardMaterial) {
    const hasHighEmissive =
      mat.emissiveIntensity > 0.5 &&
      (mat.emissive.r > 0.05 || mat.emissive.g > 0.05 || mat.emissive.b > 0.05);
    if (hasHighEmissive) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Public Entry Point
// ---------------------------------------------------------------------------

/**
 * Applies the complete v2 4-season material suite to a loaded `nordic_cabin.glb` scene graph:
 *  1. Cycles RGB UV1 (`TEXCOORD_1`) lightmap + exterior-only winter snow on static meshes.
 *  2. Feathery alpha-card Oklab botanical foliage with atlas multiplication, smooth DoubleSide
 *     lighting, backlit translucency, organic deciduous winter leaf-drop, Spring micro-blooms,
 *     and synchronized `customDepthMaterial` dappled leaf shadows.
 *  3. Smooth per-cap `Snow_Overlay` winter emergence with sparkles & moonlight SSS rim.
 *  4. Clean low-iron architectural dark glass (`Glass_Mezzanine_Balustrade`, `Glass_Terrace_Balustrade`,
 *     `Espresso_Glass_Carafe`, doors) + exterior window frost-rim & rain-streak shader strictly
 *     on `Glass_Exterior_Panes`.
 */
export function applySeasonMaterials(
  root: THREE.Object3D,
  lightmapTex: THREE.Texture,
  opts?: ApplySeasonMaterialsOptions,
): SeasonMaterialsController {
  let currentIsMobile = opts?.isMobile ?? false;
  let currentQualityMode: 'eco' | 'ultra' =
    opts?.qualityMode ?? (currentIsMobile ? 'eco' : 'ultra');
  let currentPerfTier: SeasonPerfTier =
    opts?.perfTier ?? (currentIsMobile ? 'balanced' : 'high');
  const initialAlphaToCoverage =
    currentQualityMode === 'ultra' && !currentIsMobile && currentPerfTier !== 'low';

  // Ensure exact world matrices (including KHR_mesh_quantization node scales) before geometry analysis
  root.updateWorldMatrix(true, true);
  root.updateMatrixWorld(true);

  // Enforce exact glTF TEXCOORD_1 (`uv1`) linear non-flipped lightmap configuration for Three.js 0.187.0
  lightmapTex.channel = 1;
  lightmapTex.colorSpace = THREE.NoColorSpace;
  lightmapTex.flipY = false;
  lightmapTex.wrapS = THREE.ClampToEdgeWrapping;
  lightmapTex.wrapT = THREE.ClampToEdgeWrapping;
  lightmapTex.needsUpdate = true;

  const sharedUniforms: SharedSeasonUniforms = {
    uTime: { value: 0 },
    uSeason: { value: 2.0 },
    uDayFactor: { value: 0.0 },
    uSpringWeight: { value: 0.0 },
    uWinterWeight: { value: 0.0 },
    uDeciduousShrink: { value: 0.0 },
    uSnowScaleY: { value: 0.001 },
    uWindStrength: { value: 1.0 },
    uRainIntensity: { value: 0.0 },
    uCutawayFactor: { value: 0.0 },
    uStringLightsGlow: { value: 1.0 },
    uInteriorWarmth: { value: 1.0 },
    uFireplaceGlow: { value: 1.0 },
    uGardenGlow: { value: 1.0 },
    uBlindsOpen: { value: 1.0 },
    uSingleLightBoost: { value: currentQualityMode === 'eco' ? 0.24 : 0.0 },
    uSkyBounceColor: { value: NIGHT_SKY_BOUNCE.clone() },
    uSkyBounceStrength: { value: NIGHT_SKY_STRENGTH },
    uWarmSpillColor: { value: WARM_SPILL_COLOR.clone() },
    uHearthSpillColor: { value: HEARTH_SPILL_COLOR.clone() },
    uGlassBaseOpacity: { value: 0.045 },
    uGlassFresnelBoost: { value: 0.24 },
  };

  // Shared 1x1 white linear texture so normalMap-only static materials (e.g. Tree_Trunks `Mat_Bark_Birch`)
  // merge into the existing `mr+nm+uv1` shader program with zero visual change (`roughness * 1.0 === roughness`).
  const neutralRoughnessTex = new THREE.DataTexture(
    new Uint8Array([255, 255, 255, 255]),
    1,
    1,
    THREE.RGBAFormat,
  );
  neutralRoughnessTex.name = 'Season_Neutral_Roughness_1x1';
  neutralRoughnessTex.colorSpace = THREE.NoColorSpace;
  neutralRoughnessTex.minFilter = THREE.NearestFilter;
  neutralRoughnessTex.magFilter = THREE.NearestFilter;
  neutralRoughnessTex.generateMipmaps = false;
  neutralRoughnessTex.needsUpdate = true;

  const glassMat = createRefinedGlassMaterial(sharedUniforms);
  const stairGlassMat = createStairBalustradeGlassMaterial(sharedUniforms);
  const exteriorGlassMat = createExteriorWindowGlassMaterial(sharedUniforms);
  const createdMaterials: THREE.Material[] = [glassMat, stairGlassMat, exteriorGlassMat];
  const foliageDepthCache = new Map<string, THREE.MeshDepthMaterial>();
  const foliageDepthMeshes: THREE.Mesh[] = [];
  const foliageMaterials = new Set<THREE.MeshStandardMaterial>();
  const snowOverlayMaterials = new Set<THREE.MeshStandardMaterial>();
  const snowOverlayMeshes: THREE.Mesh[] = [];
  const roofSnowMeshSet = new Set<THREE.Mesh>();
  const mirrorMeshes: THREE.Mesh[] = [];
  let snowOverlayGroup: THREE.Object3D | null = null;

  let patchedStatic = 0;
  let patchedFoliage = 0;
  let patchedFoliageDepth = 0;
  let patchedBlooms = 0;
  let patchedSnow = 0;
  let patchedGlass = 0;
  let patchedExteriorGlass = 0;
  let patchedStairGlass = 0;
  let patchedMirror = 0;
  let collapsedFoundationTris = 0;

  const getOrCreateFoliageDepthMat = (
    species: FoliageSpeciesCode,
    map: THREE.Texture | null,
  ): THREE.MeshDepthMaterial => {
    const cacheKey = `${species}::${map?.uuid ?? 'none'}`;
    const existing = foliageDepthCache.get(cacheKey);
    if (existing) return existing;
    const depthMat = createFoliageDepthMaterial(map, species, sharedUniforms);
    foliageDepthCache.set(cacheKey, depthMat);
    createdMaterials.push(depthMat);
    return depthMat;
  };

  root.traverse((obj) => {
    if (obj.name === 'Snow_Overlay') {
      snowOverlayGroup = obj;
    }
    if (!(obj instanceof THREE.Mesh)) return;

    const topGroup = resolveTopGroupName(obj, root);
    if (SKIP_GROUP_NAMES.has(topGroup)) return;

    const geometry = obj.geometry as THREE.BufferGeometry | undefined;
    if (!geometry) return;

    // 4. Architectural Glass:
    //    - `Glass_Exterior_Panes` ONLY gets frost-rim & rain-streak weather shader + per-pane metrics.
    //    - `Glass_Stair_Balustrade` gets crisp low-iron `Mat_Glass_Arch_Refined` + starphire edge read (NO frost/rain!).
    //    - `Glass_Mezzanine_Balustrade`, `Glass_Terrace_Balustrade`, `Espresso_Glass_Carafe`,
    //      `Deck_Lantern_Glass`, and door glass panes stay clean low-iron architectural glass (NO frost/rain!).
    if (topGroup === 'Window_Glass') {
      if (isExteriorWindowPanesMesh(obj)) {
        attachExteriorGlassPaneMetrics(obj, geometry);
        obj.material = exteriorGlassMat;
        patchedExteriorGlass++;
      } else if (isStairBalustradeGlassMesh(obj)) {
        attachStairBalustradeEdgeMetrics(obj, geometry);
        obj.material = stairGlassMat;
        patchedStairGlass++;
      } else {
        obj.material = glassMat;
      }
      obj.castShadow = false;
      obj.receiveShadow = false;
      obj.renderOrder = 2;
      patchedGlass++;
      return;
    }

    // 5. True Reflective Backlit Wellness Mirror (`Mat_Mirror_Reflective` on `Wellness_Mirror_Frame_Mirror`)
    {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const hasMirror = mats.some((m) => m && isReflectiveMirrorMesh(obj, m));
      if (hasMirror) {
        let patchedAnyMirror = false;
        for (const m of mats) {
          if (m instanceof THREE.MeshStandardMaterial && isReflectiveMirrorMesh(obj, m)) {
            patchReflectiveMirrorMaterial(m, sharedUniforms);
            patchedAnyMirror = true;
          }
        }
        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.userData.skipLightmap = true;
        obj.userData.isReflectiveMirror = true;
        if (geometry.hasAttribute('uv1')) {
          geometry.deleteAttribute('uv1');
        }
        if (patchedAnyMirror) {
          mirrorMeshes.push(obj);
          patchedMirror++;
        }
        return;
      }
    }

    // Replace clean glass inside props (Front Door / Sliding Patio Door / Espresso Glass Carafe /
    // Deck Hurricane Lantern Glass) before static material checks so glass never receives snow/lightmap shaders.
    if (Array.isArray(obj.material)) {
      let replacedPropGlass = false;
      const nextMats = obj.material.map((m) => {
        if (isGlassMaterial(m) || isCleanPropGlassMesh(obj, m)) {
          replacedPropGlass = true;
          return glassMat;
        }
        return m;
      });
      if (replacedPropGlass) {
        obj.material = nextMats;
        patchedGlass++;
      }
    } else if (
      obj.material &&
      (isGlassMaterial(obj.material) || isCleanPropGlassMesh(obj, obj.material))
    ) {
      obj.material = glassMat;
      obj.castShadow = false;
      obj.receiveShadow = false;
      obj.renderOrder = 2;
      patchedGlass++;
      return;
    }

    // 2. Feathery Botanical Alpha-Card Foliage (`Foliage_Crowns`) + Dappled Depth Shadows
    if (topGroup === 'Foliage_Crowns') {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      let patchedAny = false;
      let primarySpecies: FoliageSpeciesCode | null = null;
      let primaryMap: THREE.Texture | null = null;

      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial) {
          const species = resolveFoliageSpecies(m.name, obj.name);
          attachFoliageMetaAttribute(obj, geometry, species);
          patchFoliageMaterial(m, species, sharedUniforms, initialAlphaToCoverage);
          foliageMaterials.add(m);
          if (primarySpecies === null) {
            primarySpecies = species;
            primaryMap = m.map;
          }
          if (species === 4) {
            patchedBlooms++;
          }
          patchedAny = true;
        }
      }

      if (patchedAny && primarySpecies !== null) {
        obj.customDepthMaterial = getOrCreateFoliageDepthMat(primarySpecies, primaryMap);
        foliageDepthMeshes.push(obj);
        patchedFoliage++;
        patchedFoliageDepth++;
      }
      return;
    }

    // 3. Winter Sculpted Snow Caps (`Snow_Overlay`)
    if (topGroup === 'Snow_Overlay') {
      attachSnowBaseYAttribute(obj, geometry);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      let patchedAny = false;
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial) {
          patchSnowOverlayMaterial(m, sharedUniforms);
          snowOverlayMaterials.add(m);
          patchedAny = true;
        }
      }
      obj.castShadow = false;
      obj.receiveShadow = true;
      obj.visible = false;
      snowOverlayMeshes.push(obj);
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      if (geometry.boundingBox && !geometry.boundingBox.isEmpty()) {
        SCRATCH_BOX.copy(geometry.boundingBox).applyMatrix4(obj.matrixWorld);
        if (SCRATCH_BOX.min.y > 3.1 || obj.name.toLowerCase().includes('roof')) {
          roofSnowMeshSet.add(obj);
        }
      }
      if (patchedAny) patchedSnow++;
      return;
    }

    // 0. Collapse buried interior foundation top-cap triangles coplanar with Floor_Ground_Oak (Y = 0.2790)
    if (topGroup === 'Cabin_Static' && !isInsideFireplace(obj, root)) {
      collapsedFoundationTris += collapseBuriedFoundationCapTriangles(obj, geometry);
    }

    // 1. Static Architectural Meshes with glTF TEXCOORD_1 (`uv1`)
    if (STATIC_GROUP_NAMES.has(topGroup) && geometry.hasAttribute('uv1')) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      let patchedAny = false;
      for (const m of mats) {
        if (
          m instanceof THREE.MeshStandardMaterial &&
          !isGlassMaterial(m) &&
          !isEmissiveOrSkippedMaterial(m)
        ) {
          patchStaticMaterial(m, lightmapTex, sharedUniforms, neutralRoughnessTex);
          patchedAny = true;
        }
      }
      if (patchedAny) patchedStatic++;
    }
  });

  if (snowOverlayGroup) {
    (snowOverlayGroup as THREE.Object3D).visible = false;
  }

  let disposed = false;
  let lastSnowVisible: boolean | null = null;
  let lastRoofSnowHidden: boolean | null = null;
  let lastSnowOpacity = -1;
  let lastGlassDayFactor = -1;
  let lastMirrorDayFactor = -1;

  const syncFoliageAlphaToCoverage = (): void => {
    const enableA2C =
      currentQualityMode === 'ultra' && !currentIsMobile && currentPerfTier !== 'low';
    for (const mat of foliageMaterials) {
      if (mat.alphaToCoverage !== enableA2C) {
        mat.alphaToCoverage = enableA2C;
        mat.needsUpdate = true;
      }
    }
  };

  const setQuality = (isMobileNext: boolean, perfTierNext?: SeasonPerfTier): void => {
    if (disposed) return;
    currentIsMobile = isMobileNext;
    if (perfTierNext !== undefined) {
      currentPerfTier = perfTierNext;
    }
    syncFoliageAlphaToCoverage();
  };

  const setPerfTier = (tier: SeasonPerfTier): void => {
    if (disposed) return;
    currentPerfTier = tier;
    syncFoliageAlphaToCoverage();
  };

  const setQualityMode = (mode: 'eco' | 'ultra', isMobileNext?: boolean): void => {
    if (disposed) return;
    currentQualityMode = mode;
    if (isMobileNext !== undefined) {
      currentIsMobile = isMobileNext;
    }
    sharedUniforms.uSingleLightBoost.value = mode === 'eco' ? 0.24 : 0.0;
    syncFoliageAlphaToCoverage();
  };

  const update = (params: SeasonMaterialsUpdateParams): void => {
    if (disposed) return;

    if (params.qualityMode !== undefined && params.qualityMode !== currentQualityMode) {
      setQualityMode(params.qualityMode, params.isMobile);
    } else if (
      (params.isMobile !== undefined && params.isMobile !== currentIsMobile) ||
      (params.perfTier !== undefined && params.perfTier !== currentPerfTier)
    ) {
      setQuality(params.isMobile ?? currentIsMobile, params.perfTier);
    }

    const seasonWrapped = wrapSeason(params.seasonValue);
    const hasTimePhase =
      params.timePhase !== undefined && Number.isFinite(params.timePhase);
    const atm = hasTimePhase
      ? evaluateTimePhaseAtmosphere(params.timePhase!)
      : null;
    const isLegacyToggleRamp =
      atm !== null &&
      (Math.abs(atm.phase - 0.6) < 1e-4 || Math.abs(atm.phase - 0.06) < 1e-4) &&
      Math.abs(clamp01(params.dayFactor) - atm.dayFactor) > 0.01;
    const dayFactor =
      atm !== null && !isLegacyToggleRamp
        ? clamp01(atm.dayFactor)
        : clamp01(params.dayFactor);
    const mood =
      atm !== null && !isLegacyToggleRamp
        ? computeSeasonMoodWeightsInto(atm.phase, SCRATCH_MOOD)
        : null;

    const springWeight = computeSpringWeight(seasonWrapped);
    const winterWeight = computeWinterWeight(seasonWrapped);
    const deciduousShrink = computeDeciduousShrink(seasonWrapped);
    const windStrength = params.windStrength ?? 1.0;
    const rainIntensity = clamp01(params.rainIntensity ?? 0.0);
    const cutawayFactor = clamp01(
      params.cutawayFactor !== undefined && params.cutawayFactor > 0.0001
        ? params.cutawayFactor
        : params.roofCutaway
          ? 1.0
          : params.cutawayFactor ?? 0.0,
    );
    const stringLightsGlow = clamp01(params.stringLightsGlow ?? 1.0);

    // Modulate Cycles UV2 Channel B warm GI weight smoothly across 宵/夜/曉/夕 (+0 shader programs!)
    const warmGiMult =
      mood !== null && atm !== null
        ? 1.0 * mood.blueHour +
          Math.min(1.18, atm.warmGiWeight * 0.98) * mood.midnight +
          0.74 * mood.dawn +
          0.95 * mood.noon +
          (1.24 + 0.16 * atm.goldenFactor) * mood.dusk
        : 1.0;

    sharedUniforms.uTime.value = params.time;
    sharedUniforms.uSeason.value = seasonWrapped;
    sharedUniforms.uDayFactor.value = dayFactor;
    sharedUniforms.uSpringWeight.value = springWeight;
    sharedUniforms.uWinterWeight.value = winterWeight;
    sharedUniforms.uDeciduousShrink.value = deciduousShrink;
    sharedUniforms.uSnowScaleY.value = smoothstep(0.015, 0.85, winterWeight);
    sharedUniforms.uWindStrength.value = Math.max(0, windStrength);
    sharedUniforms.uRainIntensity.value = rainIntensity;
    sharedUniforms.uCutawayFactor.value = cutawayFactor;
    sharedUniforms.uStringLightsGlow.value = stringLightsGlow * warmGiMult;

    sharedUniforms.uInteriorWarmth.value = Math.max(0, params.interiorWarmth) * warmGiMult;
    sharedUniforms.uFireplaceGlow.value = Math.max(0, params.fireplaceGlow);
    sharedUniforms.uGardenGlow.value = Math.max(0, params.gardenGlow) * warmGiMult;
    sharedUniforms.uBlindsOpen.value = clamp01(params.blindsOpen);
    sharedUniforms.uSingleLightBoost.value =
      params.singleLightBoost !== undefined
        ? Math.max(0, params.singleLightBoost)
        : currentQualityMode === 'eco'
          ? 0.24
          : 0.0;

    // Cyclic seasonal daylight sky bounce color & strength blended with cool night twilight + timePhase moods
    const idxA = Math.floor(seasonWrapped) % 4;
    const idxB = (idxA + 1) % 4;
    const frac = seasonWrapped - Math.floor(seasonWrapped);

    SCRATCH_COLOR_A.copy(SEASON_DAY_SKY_BOUNCE[idxA]!);
    SCRATCH_COLOR_B.copy(SEASON_DAY_SKY_BOUNCE[idxB]!);
    SCRATCH_COLOR_A.lerp(SCRATCH_COLOR_B, frac);

    const daySkyStrength =
      SEASON_DAY_SKY_STRENGTH[idxA]! * (1 - frac) +
      SEASON_DAY_SKY_STRENGTH[idxB]! * frac;

    sharedUniforms.uSkyBounceColor.value
      .copy(NIGHT_SKY_BOUNCE)
      .lerp(SCRATCH_COLOR_A, dayFactor);
    let skyBounceStrength =
      NIGHT_SKY_STRENGTH + (daySkyStrength - NIGHT_SKY_STRENGTH) * dayFactor;

    sharedUniforms.uWarmSpillColor.value.copy(WARM_SPILL_COLOR);
    if (mood && atm) {
      if (mood.midnight > 0.001) {
        sharedUniforms.uSkyBounceColor.value.lerp(MIDNIGHT_SKY_BOUNCE, mood.midnight * 0.78);
      }
      if (mood.dawn > 0.001) {
        sharedUniforms.uSkyBounceColor.value.lerp(DAWN_SKY_BOUNCE, mood.dawn * 0.62);
      }
      if (mood.dusk > 0.001) {
        sharedUniforms.uSkyBounceColor.value.lerp(DUSK_SKY_BOUNCE, mood.dusk * 0.72);
        sharedUniforms.uWarmSpillColor.value.lerp(DUSK_WARM_SPILL_COLOR, mood.dusk * 0.65);
      }
      const atmSkyScale =
        1.0 * mood.blueHour +
        Math.max(0.55, atm.skyBounceWeight / 0.22) * mood.midnight +
        0.92 * mood.dawn +
        1.0 * mood.noon +
        0.82 * mood.dusk;
      skyBounceStrength *= atmSkyScale;
    }
    sharedUniforms.uSkyBounceStrength.value = skyBounceStrength;

    // Snow_Overlay visibility, smooth opacity fade & depthWrite transition (dirty-checked)
    const snowVisible = winterWeight > 0.015;
    const hideRoofSnow = cutawayFactor > 0.12;
    const snowOpacity = snowVisible ? smoothstep(0.015, 0.38, winterWeight) : 0.0;
    if (snowVisible !== lastSnowVisible || hideRoofSnow !== lastRoofSnowHidden) {
      lastSnowVisible = snowVisible;
      lastRoofSnowHidden = hideRoofSnow;
      if (snowOverlayGroup) {
        snowOverlayGroup.visible = snowVisible;
      }
      for (const mesh of snowOverlayMeshes) {
        mesh.visible = snowVisible && !(hideRoofSnow && roofSnowMeshSet.has(mesh));
      }
    }
    if (Math.abs(snowOpacity - lastSnowOpacity) > 1e-4) {
      lastSnowOpacity = snowOpacity;
      const snowDepthWrite = snowOpacity > 0.55;
      for (const snowMat of snowOverlayMaterials) {
        snowMat.opacity = snowOpacity;
        if (snowMat.depthWrite !== snowDepthWrite) {
          snowMat.depthWrite = snowDepthWrite;
        }
      }
    }

    // Ultra-transparent low-iron glass: 95% clear head-on at night, crisp Fresnel clearcoat at grazing angles
    if (Math.abs(dayFactor - lastGlassDayFactor) > 1e-4) {
      lastGlassDayFactor = dayFactor;
      const glassBaseOpacity = 0.045 + 0.045 * dayFactor; // 0.045 night -> 0.09 day
      const glassFresnelBoost = 0.24 + 0.10 * dayFactor; // 0.24 night -> 0.34 day
      const glassEnvIntensity = 0.36 + 0.42 * dayFactor; // 0.36 night -> 0.78 day
      sharedUniforms.uGlassBaseOpacity.value = glassBaseOpacity;
      sharedUniforms.uGlassFresnelBoost.value = glassFresnelBoost;
      glassMat.opacity = glassBaseOpacity;
      glassMat.envMapIntensity = glassEnvIntensity;
      stairGlassMat.opacity = glassBaseOpacity + 0.03;
      stairGlassMat.envMapIntensity = 0.58 + 0.38 * dayFactor; // 0.58 night -> 0.96 day
      exteriorGlassMat.opacity = glassBaseOpacity;
      exteriorGlassMat.envMapIntensity = glassEnvIntensity;
    }

    // True reflective Wellness Mirror (`Mat_Mirror_Reflective`): 1.58 night -> 1.20 day, preserving
    // metalness=0.94 & roughness=0.05 even after interactions.ts clones prop materials.
    if (Math.abs(dayFactor - lastMirrorDayFactor) > 1e-4) {
      lastMirrorDayFactor = dayFactor;
      const mirrorEnvIntensity = 1.58 + (1.20 - 1.58) * dayFactor;
      for (const mirrorMesh of mirrorMeshes) {
        const mats = Array.isArray(mirrorMesh.material)
          ? mirrorMesh.material
          : [mirrorMesh.material];
        for (const m of mats) {
          if (m instanceof THREE.MeshStandardMaterial) {
            m.metalness = 0.94;
            m.roughness = 0.05;
            m.envMapIntensity = mirrorEnvIntensity;
          }
        }
      }
    }
  };

  // Initialize cleanly at default Autumn dusk state until caller pushes first frame
  update({
    time: 0,
    seasonValue: 2.0,
    dayFactor: 0.0,
    interiorWarmth: 1.0,
    fireplaceGlow: 1.0,
    gardenGlow: 1.0,
    blindsOpen: 1.0,
    windStrength: 1.0,
    rainIntensity: 0.0,
    cutawayFactor: 0.0,
    stringLightsGlow: 1.0,
  });

  const getDebugStats = (): SeasonDebugStats => ({
    patchedStatic,
    patchedFoliage,
    patchedFoliageDepth,
    patchedBlooms,
    patchedSnow,
    patchedGlass,
    patchedExteriorGlass,
    patchedStairGlass,
    patchedMirror,
    collapsedFoundationTris,
  });

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    for (const mesh of foliageDepthMeshes) {
      mesh.customDepthMaterial = undefined;
    }
    foliageDepthMeshes.length = 0;
    foliageDepthCache.clear();
    foliageMaterials.clear();
    for (const mat of createdMaterials) {
      mat.dispose();
    }
    createdMaterials.length = 0;
    neutralRoughnessTex.dispose();
    snowOverlayMaterials.clear();
    snowOverlayMeshes.length = 0;
    roofSnowMeshSet.clear();
    mirrorMeshes.length = 0;
    snowOverlayGroup = null;
  };

  return {
    update,
    setQuality,
    setPerfTier,
    setQualityMode,
    getDebugStats,
    dispose,
  };
}
