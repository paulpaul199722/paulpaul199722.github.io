import * as THREE from 'three';
import { CABIN_ARCHITECTURE } from '../scene/cabinContract';

/**
 * Runtime frame parameters driving the 4-season Oklab foliage palette,
 * dynamic Cycles RGB lightmap blending, exterior winter snow accumulation,
 * snow-cap emergence, and night/day architectural glass sheen.
 */
export interface SeasonShaderParams {
  time: number;
  seasonValue: number;
  dayFactor: number;
  interiorWarmth: number;
  fireplaceGlow: number;
  gardenGlow: number;
  blindsOpen: number;
  windStrength?: number;
}

export interface SeasonDebugStats {
  patchedStatic: number;
  patchedFoliage: number;
  patchedSnow: number;
  patchedGlass: number;
}

export interface SeasonMaterialsController {
  update(params: SeasonShaderParams): void;
  getDebugStats(): SeasonDebugStats;
  dispose(): void;
}

type FoliageSpeciesCode = 0 | 1 | 2 | 3; // 0=pine, 1=maple, 2=birch, 3=shrub

interface SharedSeasonUniforms {
  uTime: { value: number };
  uSeason: { value: number };
  uDayFactor: { value: number };
  uWinterWeight: { value: number };
  uDeciduousShrink: { value: number };
  uSnowScaleY: { value: number };
  uWindStrength: { value: number };
  uInteriorWarmth: { value: number };
  uFireplaceGlow: { value: number };
  uGardenGlow: { value: number };
  uBlindsOpen: { value: number };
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
const SEASON_DAY_SKY_BOUNCE: readonly THREE.Color[] = [
  new THREE.Color('#9cc4f0'), // 0: Spring crisp Nordic sky
  new THREE.Color('#86bcf4'), // 1: Summer clear azure sky
  new THREE.Color('#a4b8d6'), // 2: Autumn crisp slate-gold sky
  new THREE.Color('#b6d2f5'), // 3: Winter glacial skylight bounce
];
const SEASON_DAY_SKY_STRENGTH: readonly number[] = [0.85, 0.92, 0.78, 0.90];
const NIGHT_SKY_STRENGTH = 0.24;

const WARM_SPILL_COLOR = new THREE.Color(1.0, 0.56, 0.22); // 2450K molten amber-gold
const HEARTH_SPILL_COLOR = new THREE.Color(1.0, 0.36, 0.09); // 1950K rich fireplace hearth glow

const SCRATCH_COLOR_A = new THREE.Color();
const SCRATCH_COLOR_B = new THREE.Color();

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
 * Deciduous maple & birch leaf-cluster winter shrink curve in [0, 1].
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

const GLSL_NOISE_HELPERS = /* glsl */ `
float seasonHash31( vec3 p ) {
  p = fract( p * 0.1031 );
  p += dot( p, p.yzx + 33.33 );
  return fract( ( p.x + p.y ) * p.z );
}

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
  vec3 crystalCell = floor( worldPos * 34.0 + viewDirW * 1.45 );
  float cellRand = fract( sin( dot( crystalCell, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 );
  float microFacet = smoothstep( 0.87, 0.995, cellRand );
  float viewSparkle = pow( max( dot( reflDir, viewDirW ), 0.0 ), 18.0 );
  vec3 glintTint = mix( vec3( 0.78, 0.90, 1.0 ), vec3( 1.0, 0.98, 0.95 ), dayFactor );
  float energy = ( viewSparkle * 1.25 + 0.22 ) * microFacet * mask * mix( 0.58, 0.95, dayFactor ) * 1.4;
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
// Load-Time Geometry Attribute Builders (O(N), < 1ms total)
// ---------------------------------------------------------------------------

/**
 * Finds connected vertex components using triangle connectivity + 1mm spatial welding
 * so split-normal/UV seams within the same icosphere tuft or snow cushion stay unified.
 */
function computeConnectedComponents(geometry: THREE.BufferGeometry): {
  componentOf: Int32Array;
  componentCount: number;
} {
  const posAttr = geometry.getAttribute('position');
  const vCount = posAttr.count;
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

  // Weld coincident vertices (1mm grid) so smooth/hard seam splits stay in the same cluster
  const posMap = new Map<string, number>();
  for (let i = 0; i < vCount; i++) {
    const key = `${Math.round(posAttr.getX(i) * 1000)},${Math.round(posAttr.getY(i) * 1000)},${Math.round(posAttr.getZ(i) * 1000)}`;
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
  return { componentOf, componentCount };
}

/**
 * Attaches `aFoliageMeta` (vec4: xyz = local cluster centroid, w = normalized wind weight 0..1)
 * to a foliage mesh geometry so:
 *  - Deciduous maples & birches shrink each individual leaf cluster tightly around its own twig tip.
 *  - Shrubs/grasses stay anchored at their soil/planter root (w = 0 at base) while canopies sway smoothly.
 */
function attachFoliageMetaAttribute(
  geometry: THREE.BufferGeometry,
  species: FoliageSpeciesCode,
): void {
  if (geometry.hasAttribute('aFoliageMeta')) return;
  const posAttr = geometry.getAttribute('position');
  if (!posAttr) return;

  geometry.computeBoundingBox();
  const bbox = geometry.boundingBox;
  const minY = bbox ? bbox.min.y : 0;
  const maxY = bbox ? bbox.max.y : 1;
  const spanY = Math.max(maxY - minY, 0.25);

  const vCount = posAttr.count;
  const meta = new Float32Array(vCount * 4);
  const isDeciduous = species === 1 || species === 2;

  let clusterCenters: Float32Array | null = null;
  let componentOf: Int32Array | null = null;

  if (isDeciduous) {
    const comp = computeConnectedComponents(geometry);
    componentOf = comp.componentOf;
    const sumX = new Float64Array(comp.componentCount);
    const sumY = new Float64Array(comp.componentCount);
    const sumZ = new Float64Array(comp.componentCount);
    const counts = new Uint32Array(comp.componentCount);

    for (let i = 0; i < vCount; i++) {
      const cid = componentOf[i]!;
      sumX[cid] = sumX[cid]! + posAttr.getX(i);
      sumY[cid] = sumY[cid]! + posAttr.getY(i);
      sumZ[cid] = sumZ[cid]! + posAttr.getZ(i);
      counts[cid] = counts[cid]! + 1;
    }

    clusterCenters = new Float32Array(comp.componentCount * 3);
    for (let c = 0; c < comp.componentCount; c++) {
      const inv = 1 / Math.max(1, counts[c]!);
      clusterCenters[c * 3] = sumX[c]! * inv;
      clusterCenters[c * 3 + 1] = sumY[c]! * inv;
      clusterCenters[c * 3 + 2] = sumZ[c]! * inv;
    }
  }

  for (let i = 0; i < vCount; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const hNorm = clamp01((y - minY) / spanY);

    // Shrubs/grass tufts anchor solidly at base (0.0 -> 0.55); tree canopies sway organically (0.28 -> 1.0)
    const windWeight =
      species === 3 ? hNorm * hNorm * 0.52 : 0.28 + 0.72 * hNorm;

    const base = i * 4;
    if (clusterCenters && componentOf) {
      const cid = componentOf[i]!;
      meta[base] = clusterCenters[cid * 3]!;
      meta[base + 1] = clusterCenters[cid * 3 + 1]!;
      meta[base + 2] = clusterCenters[cid * 3 + 2]!;
    } else {
      meta[base] = x;
      meta[base + 1] = y;
      meta[base + 2] = z;
    }
    meta[base + 3] = windWeight;
  }

  geometry.setAttribute('aFoliageMeta', new THREE.BufferAttribute(meta, 4));
}

/**
 * Attaches `aSnowBaseY` (float) to each `Snow_Overlay` mesh so vertical winter growth
 * (`scaleY: 0.001 -> 1.0`) happens in place from every roof slope, terrace ledge,
 * chimney rim, boulder cap, and yard contour without ever detaching or sinking inside the cabin.
 */
function attachSnowBaseYAttribute(geometry: THREE.BufferGeometry): void {
  if (geometry.hasAttribute('aSnowBaseY')) return;
  const posAttr = geometry.getAttribute('position');
  if (!posAttr) return;

  const vCount = posAttr.count;
  const baseY = new Float32Array(vCount);
  const { componentOf, componentCount } = computeConnectedComponents(geometry);

  if (componentCount > 1) {
    // Multi-cushion mesh (terrace drifts, chimney rims, boulders & pine pads):
    // pin each snow cushion to its own lowest contact Y.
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
    // Single volumetric sheet (sloped main roof, wellness canopy, contoured yard mounds):
    // pin each (x, z) column to its exact bottom surface Y so sloped roofs stay flush!
    const colMinY = new Map<string, number>();
    const keys = new Array<string>(vCount);
    for (let i = 0; i < vCount; i++) {
      const key = `${Math.round(posAttr.getX(i) * 500)},${Math.round(posAttr.getZ(i) * 500)}`;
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

// ---------------------------------------------------------------------------
// Shader Patchers (Verified Against Three.js 0.187.0 ShaderLib.standard)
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
 *        R = crevice AO (`mix(1.0, ao, 0.78)`)
 *        G = dynamic cool-twilight / seasonal-daylight sky bounce
 *        B = dynamic 2550K warm interior / fireplace / blinds / garden light spill
 *    - Adds exterior-only world-normal winter snow accumulation + micro-glints with strict
 *      enclosed interior room exclusion (`CABIN_ARCHITECTURE`).
 */
function patchStaticMaterial(
  mat: THREE.MeshStandardMaterial,
  lightmapTex: THREE.Texture,
  uniforms: SharedSeasonUniforms,
): void {
  if (mat.userData.__seasonStaticPatched) return;
  mat.userData.__seasonStaticPatched = true;

  // Bind Cycles RGB lightmap on channel 1 (`uv1` / glTF `TEXCOORD_1`)
  mat.lightMap = lightmapTex;
  mat.lightMapIntensity = 0.0;

  const prevCacheKey = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.customProgramCacheKey = () => `${prevCacheKey}|nordic-season-static-v1`;

  const prevOnBeforeCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevOnBeforeCompile) {
      prevOnBeforeCompile(shader, renderer);
    }

    shader.uniforms.uDayFactor = uniforms.uDayFactor;
    shader.uniforms.uWinterWeight = uniforms.uWinterWeight;
    shader.uniforms.uInteriorWarmth = uniforms.uInteriorWarmth;
    shader.uniforms.uFireplaceGlow = uniforms.uFireplaceGlow;
    shader.uniforms.uGardenGlow = uniforms.uGardenGlow;
    shader.uniforms.uBlindsOpen = uniforms.uBlindsOpen;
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
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uGardenGlow;
uniform float uBlindsOpen;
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

vec3 seasonEffNormal = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  seasonEffNormal = -seasonEffNormal;
}

float seasonSnowMask = 0.0;
if ( uWinterWeight > 0.005 ) {
  float seasonExtMask = seasonExteriorMask( vSeasonWorldPos );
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
`,
    );

    // Raise roughness on snow-covered surfaces (~0.86)
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <roughnessmap_fragment>',
      /* glsl */ `
#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.86, seasonSnowMask );
`,
    );

    // Ensure snow over metallic roofs/trim behaves as soft dielectric snow
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <metalnessmap_fragment>',
      /* glsl */ `
#include <metalnessmap_fragment>
metalnessFactor = mix( metalnessFactor, 0.0, seasonSnowMask );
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

    // Channel R (AO), Channel B (dynamic warm interior/hearth/blinds/garden spill), & snow glints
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

  // Channel B: Dynamic Cycles 2500K molten-gold interior, fireplace, blinds & garden bollard light spill
  float daySpillDamp = mix( 1.0, 0.50, uDayFactor );
  float extSpillZone = seasonExteriorMask( vSeasonWorldPos );
  float hearthDist = length( vSeasonWorldPos - vec3( -3.72, 1.05, 0.50 ) );
  float hearthProximity = smoothstep( 6.4, 0.6, hearthDist );

  // Loft panoramic window spill (upper east exterior + wellness canopy) gated by blinds
  float loftWindowMask = smoothstep( 2.85, 3.25, vSeasonWorldPos.y ) * smoothstep( 0.0, 0.75, vSeasonWorldPos.x ) * extSpillZone;
  float blindsGate = mix( 0.78 + 0.22 * uBlindsOpen, 0.22 + 0.78 * uBlindsOpen, loftWindowMask );

  // Garden bollard / stone step / outer yard zone
  float yardDist = max(
    smoothstep( 3.2, 4.9, vSeasonWorldPos.z ),
    max( smoothstep( 4.35, 5.6, abs( vSeasonWorldPos.x ) ), smoothstep( -3.15, -4.4, vSeasonWorldPos.z ) )
  );

  float interiorTerm = uInteriorWarmth * 2.95 * blindsGate;
  float fireplaceTerm = uFireplaceGlow * ( 0.45 + 2.05 * hearthProximity );
  float gardenTerm = uGardenGlow * ( 0.18 + 1.55 * max( yardDist, extSpillZone * 0.55 ) );
  float totalSpillEnergy = ( interiorTerm + fireplaceTerm + gardenTerm ) * daySpillDamp;

  float hearthColorMix = clamp( uFireplaceGlow * hearthProximity * 0.62, 0.0, 0.65 );
  vec3 spillTint = mix( uWarmSpillColor, uHearthSpillColor, hearthColorMix );
  // Subtle minimum diffuse lift ensures dark basalt steps & Shou Sugi Ban catch visible warm spill
  vec3 spillAlbedo = max( material.diffuseColor, vec3( 0.075, 0.068, 0.062 ) );
  vec3 warmSpillRadiance = spillAlbedo * RECIPROCAL_PI * spillTint * ( seasonLm.b * totalSpillEnergy ) * mix( 1.0, seasonAo, 0.35 );
  reflectedLight.indirectDiffuse += warmSpillRadiance;
#endif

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
`,
    );
  };

  mat.needsUpdate = true;
}

/**
 * 2. Seasonal Foliage Shader Patcher (`Foliage_Crowns`):
 *    - Cyclic `uSeason` (0..4) blended in Oklab perceptual color space (`srgbToOklab` / `oklabToSrgb`)
 *      so mid-transitions stay vibrant and never turn muddy grey.
 *    - Species-aware palettes (Pine, Maple, Birch, Shrub) preserving baked per-tuft `COLOR_0` shading.
 *    - Winter frost/snow-dusted tops on Pines & Shrubs; deciduous cluster shrink (`scale ~ 0.18`)
 *      around each leaf cluster's twig-tip centroid on Maples & Birches.
 *    - Smooth height/root-weighted vertex wind sway driven by `uTime` + world phase.
 */
function patchFoliageMaterial(
  mat: THREE.MeshStandardMaterial,
  species: FoliageSpeciesCode,
  uniforms: SharedSeasonUniforms,
): void {
  if (mat.userData.__seasonFoliagePatched) return;
  mat.userData.__seasonFoliagePatched = true;

  const isDeciduous = species === 1 || species === 2 ? 1.0 : 0.0;
  const speciesUniform = { value: species };
  const deciduousUniform = { value: isDeciduous };

  const prevCacheKey = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.customProgramCacheKey = () => `${prevCacheKey}|nordic-season-foliage-v1`;

  const prevOnBeforeCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevOnBeforeCompile) {
      prevOnBeforeCompile(shader, renderer);
    }

    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uSeason = uniforms.uSeason;
    shader.uniforms.uDayFactor = uniforms.uDayFactor;
    shader.uniforms.uWinterWeight = uniforms.uWinterWeight;
    shader.uniforms.uDeciduousShrink = uniforms.uDeciduousShrink;
    shader.uniforms.uWindStrength = uniforms.uWindStrength;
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
uniform float uDeciduousShrink;
uniform float uWindStrength;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
varying float vSeasonTipFactor;
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <begin_vertex>',
      /* glsl */ `
#include <begin_vertex>
vec3 foliageClusterCenter = aFoliageMeta.xyz;
float foliageWindWeight = aFoliageMeta.w;
vSeasonTipFactor = foliageWindWeight;

// Deciduous Maples & Birches shrink each leaf cluster around its own twig-tip center in Winter
if ( uIsDeciduous > 0.5 && uDeciduousShrink > 0.001 ) {
  float winterClusterScale = mix( 1.0, 0.18, uDeciduousShrink );
  transformed = foliageClusterCenter + ( transformed - foliageClusterCenter ) * winterClusterScale;
}

// Smooth root/height-weighted organic wind sway driven by uTime + world position phase
vec3 foliageWorldSeed = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
float windAmp = mix( 0.075, 0.04, uDeciduousShrink * uIsDeciduous ) * uWindStrength * foliageWindWeight;
float windPhase = uTime * ( 1.35 + 0.35 * uWindStrength ) + foliageWorldSeed.x * 0.72 + foliageWorldSeed.z * 0.61;
float windGust = sin( windPhase ) + 0.42 * sin( windPhase * 2.13 + foliageWorldSeed.y * 0.85 );
float windCross = cos( windPhase * 0.83 + foliageWorldSeed.z * 0.91 ) * 0.65;
transformed.x += windGust * windAmp;
transformed.z += windCross * windAmp;
transformed.y += sin( windPhase * 1.67 + foliageWorldSeed.x ) * windAmp * 0.22;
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
uniform float uWinterWeight;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
varying float vSeasonTipFactor;

${GLSL_NOISE_HELPERS}
${GLSL_OKLAB_HELPERS}

void seasonGetSpeciesPalette( float species, float tipMix, out vec3 cSpring, out vec3 cSummer, out vec3 cAutumn, out vec3 cWinter ) {
  if ( species < 0.5 ) {
    // 0: Nordic Pine (rich spring green -> deep emerald -> dark evergreen -> frosty winter pine)
    cSpring = mix( vec3( 0.13, 0.31, 0.19 ), vec3( 0.24, 0.47, 0.28 ), tipMix );
    cSummer = mix( vec3( 0.09, 0.23, 0.16 ), vec3( 0.17, 0.36, 0.23 ), tipMix );
    cAutumn = mix( vec3( 0.08, 0.19, 0.14 ), vec3( 0.15, 0.29, 0.20 ), tipMix );
    cWinter = mix( vec3( 0.09, 0.18, 0.16 ), vec3( 0.17, 0.29, 0.26 ), tipMix );
  } else if ( species < 1.5 ) {
    // 1: Accent Maple (rich sakura pink -> lush green -> crimson-amber #c84a1e/#d97724 -> frosted twig bud)
    cSpring = mix( vec3( 0.95, 0.55, 0.72 ), vec3( 0.99, 0.78, 0.86 ), tipMix );
    cSummer = mix( vec3( 0.18, 0.40, 0.21 ), vec3( 0.31, 0.55, 0.29 ), tipMix );
    cAutumn = mix( vec3( 0.784, 0.290, 0.118 ), vec3( 0.851, 0.467, 0.141 ), tipMix );
    cWinter = mix( vec3( 0.36, 0.32, 0.30 ), vec3( 0.76, 0.82, 0.88 ), tipMix );
  } else if ( species < 2.5 ) {
    // 2: Silver Birch (fresh Nordic spring green -> sunlit emerald -> glowing gold #d6a332 -> frosted twig bud)
    cSpring = mix( vec3( 0.43, 0.69, 0.28 ), vec3( 0.61, 0.83, 0.40 ), tipMix );
    cSummer = mix( vec3( 0.24, 0.48, 0.22 ), vec3( 0.40, 0.62, 0.30 ), tipMix );
    cAutumn = mix( vec3( 0.76, 0.52, 0.14 ), vec3( 0.89, 0.72, 0.26 ), tipMix );
    cWinter = mix( vec3( 0.42, 0.40, 0.38 ), vec3( 0.79, 0.85, 0.91 ), tipMix );
  } else {
    // 3: Evergreen Shrubs & Grasses (fresh spring green -> lush emerald -> rich bronze-olive -> frosted evergreen)
    cSpring = mix( vec3( 0.26, 0.50, 0.23 ), vec3( 0.44, 0.67, 0.31 ), tipMix );
    cSummer = mix( vec3( 0.14, 0.31, 0.18 ), vec3( 0.25, 0.46, 0.26 ), tipMix );
    cAutumn = mix( vec3( 0.35, 0.34, 0.16 ), vec3( 0.54, 0.43, 0.21 ), tipMix );
    cWinter = mix( vec3( 0.14, 0.25, 0.20 ), vec3( 0.24, 0.35, 0.30 ), tipMix );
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

    // Replace diffuse with Oklab seasonal palette modulated by baked vertex AO (`vColor`),
    // then apply crisp winter frost/snow-dusted tops on upward-facing needles & shrubs.
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <color_fragment>',
      /* glsl */ `
float seasonWrapped = mod( mod( uSeason, 4.0 ) + 4.0, 4.0 );
float canopyNoise = seasonNoise3D( vSeasonWorldPos * 1.85 );
float tipVariation = clamp( vSeasonTipFactor * 0.65 + canopyNoise * 0.35, 0.0, 1.0 );

vec3 seasonalLinear = seasonEvalFoliageLinearColor( seasonWrapped, uSpecies, tipVariation );

// Preserve per-tuft botanical AO and sunlit variation encoded in COLOR_0 (vColor)
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
  float vColLum = clamp( dot( vColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), 0.48, 1.25 );
  // Subtle natural tuft-to-tuft tonal modulation without distorting Oklab sakura/gold hues
  vec3 vColNeutral = mix( vec3( vColLum ), vColor.rgb, 0.22 );
  diffuseColor.rgb = seasonalLinear * vColNeutral;
  #ifdef USE_COLOR_ALPHA
    diffuseColor.a *= vColor.a;
  #endif
#else
  diffuseColor.rgb = seasonalLinear;
#endif

vec3 seasonFolNormal = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  seasonFolNormal = -seasonFolNormal;
}

float foliageFrostMask = 0.0;
if ( uWinterWeight > 0.005 ) {
  float upDot = dot( seasonFolNormal, vec3( 0.0, 1.0, 0.0 ) );
  float frostNoise = seasonSnowFbm( vSeasonWorldPos * 2.2 );
  // Evergreens (pines & shrubs) catch rich crisp snow-dusted tops; shrunken deciduous buds take light frost
  float frostLo = mix( 0.32, 0.18, uIsDeciduous );
  float frostHi = mix( 0.76, 0.68, uIsDeciduous );
  float frostStrength = mix( 0.92, 0.62, uIsDeciduous );
  foliageFrostMask = smoothstep( frostLo, frostHi, upDot + frostNoise * 0.22 ) * uWinterWeight * frostStrength;
  vec3 frostLinear = vec3( 0.828, 0.891, 0.956 );
  diffuseColor.rgb = mix( diffuseColor.rgb, frostLinear, foliageFrostMask );
}
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <roughnessmap_fragment>',
      /* glsl */ `
#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.86, foliageFrostMask );
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <aomap_fragment>',
      /* glsl */ `
#include <aomap_fragment>
if ( foliageFrostMask > 0.02 ) {
  vec3 folViewDirW = normalize( cameraPosition - vSeasonWorldPos );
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
`,
    );
  };

  mat.needsUpdate = true;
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

  const prevCacheKey = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.customProgramCacheKey = () => `${prevCacheKey}|nordic-season-snowcap-v1`;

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
`,
    );
  };

  mat.needsUpdate = true;
}

/**
 * 4. Ultra-Transparent Low-Iron Architectural Dark Glass (`Window_Glass` / `Mat_Glass_Arch`)
 *    with Fresnel view-angle opacity so straight-on views remain 95% crystal-clear while
 *    grazing angles catch crisp luxury clearcoat edge highlights.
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
  });

  mat.customProgramCacheKey = () => 'nordic-glass-fresnel-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uGlassBaseOpacity = uniforms.uGlassBaseOpacity;
    shader.uniforms.uGlassFresnelBoost = uniforms.uGlassFresnelBoost;

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <opaque_fragment>',
      /* glsl */ `
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 3.6 );
diffuseColor.a = clamp( uGlassBaseOpacity + glassFresnel * uGlassFresnelBoost, 0.03, 0.34 );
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

function resolveFoliageSpecies(matName: string, meshName: string): FoliageSpeciesCode {
  const combined = `${matName} ${meshName}`.toLowerCase();
  if (combined.includes('maple')) return 1;
  if (combined.includes('birch')) return 2;
  if (combined.includes('shrub') || combined.includes('grass') || combined.includes('planter')) {
    return 3;
  }
  return 0; // pine default
}

function isGlassMaterial(mat: THREE.Material): boolean {
  return mat.name === 'Mat_Glass_Arch' || mat.name === 'Mat_Glass_Arch_Refined';
}

function isEmissiveOrSkippedMaterial(mat: THREE.Material): boolean {
  if (mat.name.startsWith('Mat_Emissive_') || mat.name === 'Mat_Collider') {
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
 * Applies the complete 4-season material suite to a loaded `nordic_cabin.glb` scene graph:
 *  1. Cycles RGB UV1 (`TEXCOORD_1`) lightmap + exterior-only winter snow on static meshes.
 *  2. Oklab 4-season foliage palettes, deciduous winter shrink, frost tops & vertex wind sway.
 *  3. Smooth per-cap `Snow_Overlay` winter emergence with sparkles & moonlight SSS rim.
 *  4. Crystal-clear `MeshPhysicalMaterial` architectural glass upgrade.
 */
export function applySeasonMaterials(
  root: THREE.Object3D,
  lightmapTex: THREE.Texture,
): SeasonMaterialsController {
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
    uWinterWeight: { value: 0.0 },
    uDeciduousShrink: { value: 0.0 },
    uSnowScaleY: { value: 0.001 },
    uWindStrength: { value: 1.0 },
    uInteriorWarmth: { value: 1.0 },
    uFireplaceGlow: { value: 1.0 },
    uGardenGlow: { value: 1.0 },
    uBlindsOpen: { value: 1.0 },
    uSkyBounceColor: { value: NIGHT_SKY_BOUNCE.clone() },
    uSkyBounceStrength: { value: NIGHT_SKY_STRENGTH },
    uWarmSpillColor: { value: WARM_SPILL_COLOR.clone() },
    uHearthSpillColor: { value: HEARTH_SPILL_COLOR.clone() },
    uGlassBaseOpacity: { value: 0.045 },
    uGlassFresnelBoost: { value: 0.24 },
  };

  const glassMat = createRefinedGlassMaterial(sharedUniforms);
  const createdMaterials: THREE.Material[] = [glassMat];
  const snowOverlayMaterials = new Set<THREE.MeshStandardMaterial>();
  const snowOverlayMeshes: THREE.Mesh[] = [];
  let snowOverlayGroup: THREE.Object3D | null = null;

  let patchedStatic = 0;
  let patchedFoliage = 0;
  let patchedSnow = 0;
  let patchedGlass = 0;

  root.traverse((obj) => {
    if (obj.name === 'Snow_Overlay') {
      snowOverlayGroup = obj;
    }
    if (!(obj instanceof THREE.Mesh)) return;

    const topGroup = resolveTopGroupName(obj, root);
    if (SKIP_GROUP_NAMES.has(topGroup)) return;

    const geometry = obj.geometry as THREE.BufferGeometry | undefined;
    if (!geometry) return;

    // 4. Crystal-Clear Architectural Glass (`Window_Glass` + door `Mat_Glass_Arch` panes)
    if (topGroup === 'Window_Glass') {
      obj.material = glassMat;
      obj.castShadow = false;
      obj.receiveShadow = false;
      obj.renderOrder = 2;
      patchedGlass++;
      return;
    }

    // Replace `Mat_Glass_Arch` inside movable door props (Front Door / Sliding Patio Door)
    // before static material checks so glass panes never receive opaque snow/lightmap shaders.
    if (Array.isArray(obj.material)) {
      let replacedDoorGlass = false;
      const nextMats = obj.material.map((m) => {
        if (isGlassMaterial(m)) {
          replacedDoorGlass = true;
          return glassMat;
        }
        return m;
      });
      if (replacedDoorGlass) {
        obj.material = nextMats;
        patchedGlass++;
      }
    } else if (obj.material && isGlassMaterial(obj.material)) {
      obj.material = glassMat;
      obj.castShadow = false;
      obj.receiveShadow = false;
      obj.renderOrder = 2;
      patchedGlass++;
      return;
    }

    // 2. Seasonal Foliage (`Foliage_Crowns`)
    if (topGroup === 'Foliage_Crowns') {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      let patchedAny = false;
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial) {
          const species = resolveFoliageSpecies(m.name, obj.name);
          attachFoliageMetaAttribute(geometry, species);
          patchFoliageMaterial(m, species, sharedUniforms);
          patchedAny = true;
        }
      }
      if (patchedAny) patchedFoliage++;
      return;
    }

    // 3. Winter Sculpted Snow Caps (`Snow_Overlay`)
    if (topGroup === 'Snow_Overlay') {
      attachSnowBaseYAttribute(geometry);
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
      if (patchedAny) patchedSnow++;
      return;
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
          patchStaticMaterial(m, lightmapTex, sharedUniforms);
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

  const update = (params: SeasonShaderParams): void => {
    if (disposed) return;

    const seasonWrapped = wrapSeason(params.seasonValue);
    const dayFactor = clamp01(params.dayFactor);
    const winterWeight = computeWinterWeight(seasonWrapped);
    const deciduousShrink = computeDeciduousShrink(seasonWrapped);
    const windStrength = params.windStrength ?? 1.0;

    sharedUniforms.uTime.value = params.time;
    sharedUniforms.uSeason.value = seasonWrapped;
    sharedUniforms.uDayFactor.value = dayFactor;
    sharedUniforms.uWinterWeight.value = winterWeight;
    sharedUniforms.uDeciduousShrink.value = deciduousShrink;
    sharedUniforms.uSnowScaleY.value = smoothstep(0.015, 0.85, winterWeight);
    sharedUniforms.uWindStrength.value = Math.max(0, windStrength);

    sharedUniforms.uInteriorWarmth.value = Math.max(0, params.interiorWarmth);
    sharedUniforms.uFireplaceGlow.value = Math.max(0, params.fireplaceGlow);
    sharedUniforms.uGardenGlow.value = Math.max(0, params.gardenGlow);
    sharedUniforms.uBlindsOpen.value = clamp01(params.blindsOpen);

    // Cyclic seasonal daylight sky bounce color & strength blended with cool night twilight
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
    sharedUniforms.uSkyBounceStrength.value =
      NIGHT_SKY_STRENGTH + (daySkyStrength - NIGHT_SKY_STRENGTH) * dayFactor;

    // Snow_Overlay visibility, smooth opacity fade & depthWrite transition
    const snowVisible = winterWeight > 0.015;
    if (snowOverlayGroup) {
      snowOverlayGroup.visible = snowVisible;
    }
    const snowOpacity = snowVisible ? smoothstep(0.015, 0.38, winterWeight) : 0.0;
    const snowDepthWrite = snowOpacity > 0.55;
    for (const snowMat of snowOverlayMaterials) {
      snowMat.opacity = snowOpacity;
      if (snowMat.depthWrite !== snowDepthWrite) {
        snowMat.depthWrite = snowDepthWrite;
      }
    }
    for (const mesh of snowOverlayMeshes) {
      mesh.visible = snowVisible;
    }

    // Ultra-transparent low-iron glass: 95% clear head-on at night, crisp Fresnel clearcoat at grazing angles
    const glassBaseOpacity = 0.045 + 0.045 * dayFactor; // 0.045 night -> 0.09 day
    const glassFresnelBoost = 0.24 + 0.10 * dayFactor; // 0.24 night -> 0.34 day
    sharedUniforms.uGlassBaseOpacity.value = glassBaseOpacity;
    sharedUniforms.uGlassFresnelBoost.value = glassFresnelBoost;
    glassMat.opacity = glassBaseOpacity;
    glassMat.envMapIntensity = 0.36 + 0.42 * dayFactor; // 0.36 night -> 0.78 day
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
  });

  const getDebugStats = (): SeasonDebugStats => ({
    patchedStatic,
    patchedFoliage,
    patchedSnow,
    patchedGlass,
  });

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    for (const mat of createdMaterials) {
      mat.dispose();
    }
    createdMaterials.length = 0;
    snowOverlayMaterials.clear();
    snowOverlayMeshes.length = 0;
    snowOverlayGroup = null;
  };

  return {
    update,
    getDebugStats,
    dispose,
  };
}
