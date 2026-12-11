import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export type JapanPropName =
  | 'Prop_Torii_Gate'
  | 'Prop_Vending_Machine'
  | 'Prop_Jizo_Shrine'
  | 'Prop_Tea_Pavilion'
  | 'Prop_Shishi_Odoshi'
  | 'Prop_Inari_Shrine'
  | 'Prop_Ema_Board'
  | 'Prop_Onsen_Pool';

export interface JapanWorldFrameParams {
  readonly time: number;
  readonly dt: number;
  readonly seasonValue: number;
  readonly dayFactor: number;
  readonly lanternsLit: boolean;
  readonly onsenSteaming: boolean;
  readonly matsuriFestival: boolean;
  readonly collectedCranes: readonly number[];
  readonly playerPos: readonly [number, number, number];
  readonly viewMode: 'isometric' | 'cutaway' | 'interior';
  readonly isMobile: boolean;
  readonly singlePass: boolean;
  readonly reducedMotion: boolean;
}

export interface LoadedJapanWorld {
  readonly root: THREE.Group;
  readonly assetVariant: 'mobile' | 'desktop';
  readonly props: Partial<Record<JapanPropName, THREE.Object3D>>;
  readonly floorColliderMeshes: readonly THREE.Mesh[];
  readonly blockerColliderMeshes: readonly THREE.Mesh[];
  readonly cranePositions: readonly [number, number, number][];
  triggerSuzuBell(): void;
  triggerShishiClack(): void;
  triggerCraneBurst(index: number): void;
  update(params: JapanWorldFrameParams): void;
  dispose(): void;
}

const JAPAN_PROP_NAMES: readonly JapanPropName[] = [
  'Prop_Torii_Gate',
  'Prop_Vending_Machine',
  'Prop_Jizo_Shrine',
  'Prop_Tea_Pavilion',
  'Prop_Shishi_Odoshi',
  'Prop_Inari_Shrine',
  'Prop_Ema_Board',
  'Prop_Onsen_Pool',
];

const DEFAULT_CRANE_POSITIONS: readonly [number, number, number][] = [
  [-4.2, 1.25, 14.4],
  [4.6, 1.25, 12.0],
  [-10.8, 1.25, 11.4],
  [10.1, 1.85, 4.8],
  [13.2, 1.35, -3.4],
  [14.8, 1.85, -13.6],
  [-12.2, 1.25, -1.8],
  [-14.2, 1.35, -12.6],
];

const KOI_POND_CENTER_X = 11.8;
const KOI_POND_CENTER_Y = -0.22;
const KOI_POND_CENTER_Z = 4.9;
const KOI_POND_RX = 2.1;
const KOI_POND_RZ = 2.4;

const ONSEN_STEAM_ORIGIN: readonly [number, number, number] = [-12.6, 0.25, -10.8];
const ONSEN_STEAM_DESKTOP_COUNT = 44;
const ONSEN_STEAM_MOBILE_COUNT = 28;
const CRANE_BURST_PARTICLE_COUNT = 24;

const SHISHI_CYCLE_SECONDS = 9.0;
const SHISHI_FILL_SECONDS = 7.45;
const INDOOR_LOD_CULL_DIST_SQ = 14.0 * 14.0;

interface LanternGlowSpec {
  readonly pos: readonly [number, number, number];
  readonly groundY: number;
  readonly haloRadius: number;
  readonly poolRadius: number;
  readonly weight: number;
  readonly colorMix: number;
  readonly group: 0 | 1; // 0 = sanctuary lantern (toggled by lanternsLit), 1 = vending showcase (24/7)
}

// All 15 canonical Japanese lantern, shrine, Chochin & Jihanki glow coordinates
const JAPAN_LANTERN_GLOW_SPECS: readonly LanternGlowSpec[] = [
  // Torii Kasuga Stone Lanterns (L & R)
  { pos: [-6.4, 1.45, 12.8], groundY: 0.0, haloRadius: 0.72, poolRadius: 1.85, weight: 0.34, colorMix: 0.05, group: 0 },
  { pos: [-2.0, 1.45, 12.8], groundY: 0.0, haloRadius: 0.72, poolRadius: 1.85, weight: 0.34, colorMix: 0.05, group: 0 },
  // 8 Path Yukimi & Stone Lanterns
  { pos: [-1.2, 1.05, 9.4], groundY: 0.0, haloRadius: 0.62, poolRadius: 1.55, weight: 0.30, colorMix: 0.0, group: 0 },
  { pos: [6.4, 1.05, 8.8], groundY: 0.0, haloRadius: 0.62, poolRadius: 1.55, weight: 0.30, colorMix: 0.0, group: 0 },
  { pos: [9.2, 1.05, 0.6], groundY: 0.0, haloRadius: 0.62, poolRadius: 1.55, weight: 0.30, colorMix: 0.0, group: 0 },
  { pos: [11.0, 1.65, -8.8], groundY: 0.60, haloRadius: 0.64, poolRadius: 1.60, weight: 0.31, colorMix: 0.05, group: 0 },
  { pos: [13.4, 1.65, -8.8], groundY: 0.60, haloRadius: 0.64, poolRadius: 1.60, weight: 0.31, colorMix: 0.05, group: 0 },
  { pos: [-9.8, 1.05, 2.0], groundY: 0.0, haloRadius: 0.62, poolRadius: 1.55, weight: 0.30, colorMix: 0.0, group: 0 },
  { pos: [-10.4, 1.05, -7.8], groundY: 0.0, haloRadius: 0.62, poolRadius: 1.55, weight: 0.30, colorMix: 0.0, group: 0 },
  { pos: [-14.6, 1.05, -9.8], groundY: 0.0, haloRadius: 0.68, poolRadius: 1.75, weight: 0.32, colorMix: 0.12, group: 0 },
  // Retro Jihanki Vending Machine showcase glow (24/7 cool-warm nocturnal beacon)
  { pos: [3.4, 1.15, 10.6], groundY: 0.0, haloRadius: 0.96, poolRadius: 2.15, weight: 0.26, colorMix: 0.85, group: 1 },
  // Tea Pavilion Washi Chochin Paper Lantern
  { pos: [13.4, 2.35, 5.2], groundY: 0.32, haloRadius: 0.84, poolRadius: 2.05, weight: 0.36, colorMix: 0.35, group: 0 },
  // Inari Shrine Twin Lanterns
  { pos: [10.8, 2.10, -11.6], groundY: 0.60, haloRadius: 0.72, poolRadius: 1.85, weight: 0.35, colorMix: 0.28, group: 0 },
  { pos: [13.6, 2.10, -11.6], groundY: 0.60, haloRadius: 0.72, poolRadius: 1.85, weight: 0.35, colorMix: 0.28, group: 0 },
  // Jizo Shrine Lantern
  { pos: [-11.0, 1.10, 10.8], groundY: 0.0, haloRadius: 0.64, poolRadius: 1.60, weight: 0.30, colorMix: 0.10, group: 0 },
];

type EmissiveBucket = 'lantern' | 'vending' | 'onsen' | 'crane';
type FoliageBucket = 'sakura' | 'maple' | 'bamboo' | 'pine';

interface EmissiveBinding {
  readonly material: THREE.MeshStandardMaterial;
  readonly bucket: EmissiveBucket;
  readonly baseColor: THREE.Color;
  readonly baseIntensity: number;
}

interface FoliageBinding {
  readonly material: THREE.MeshStandardMaterial;
  readonly bucket: FoliageBucket;
}

interface KoiOrbitConfig {
  readonly node: THREE.Object3D;
  readonly parentInv: THREE.Matrix4 | null;
  readonly phaseOffset: number;
  readonly speed: number;
  readonly rxScale: number;
  readonly rzScale: number;
  readonly figureEightMix: number;
  readonly baseY: number;
  readonly swimWiggleFreq: number;
}

interface CraneEntry {
  readonly index: number;
  readonly node: THREE.Object3D;
  readonly baseY: number;
  readonly baseRotY: number;
  readonly baseScaleX: number;
  readonly baseScaleY: number;
  readonly baseScaleZ: number;
  collectProgress: number;
}

interface FarDetailCullItem {
  readonly mesh: THREE.Mesh;
  readonly cx: number;
  readonly cy: number;
  readonly cz: number;
  culled: boolean;
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function wrapSeason(seasonValue: number): number {
  if (!Number.isFinite(seasonValue)) return 2.0;
  return ((seasonValue % 4) + 4) % 4;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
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

function resolveAssetUrl(relativePath: string, baseUrl?: string): string {
  const rawBase = baseUrl ?? import.meta.env.BASE_URL ?? '/home/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const normalizedPath = relativePath.startsWith('/')
    ? relativePath.slice(1)
    : relativePath;
  return `${normalizedBase}${normalizedPath}`;
}

function getMaterials(material: THREE.Material | THREE.Material[]): THREE.Material[] {
  return Array.isArray(material) ? material : [material];
}

function hasMaterialName(
  mesh: THREE.Mesh,
  predicate: (name: string) => boolean,
): boolean {
  return getMaterials(mesh.material).some((mat) => predicate(mat.name || ''));
}

function isGlassMesh(mesh: THREE.Mesh): boolean {
  const meshName = mesh.name || '';
  const parentName = mesh.parent?.name || '';
  if (meshName.includes('Glass') || parentName.includes('Glass')) {
    return true;
  }
  return hasMaterialName(
    mesh,
    (name) => name === 'Mat_JP_Glass_Vending' || name.startsWith('Mat_JP_Glass') || name.startsWith('Mat_Glass_'),
  );
}

function isWaterMesh(mesh: THREE.Mesh): boolean {
  const name = mesh.name || '';
  const parentName = mesh.parent?.name || '';
  return (
    name === 'Japan_Koi_Pond_Water' ||
    parentName === 'Japan_Koi_Pond_Water' ||
    name === 'Japan_Onsen_Water' ||
    parentName === 'Japan_Onsen_Water'
  );
}

function downgradePhysicalMaterialCached(
  mat: THREE.Material,
  cache: Map<string, THREE.MeshStandardMaterial>,
  replacedOriginals: Set<THREE.Material>,
  isGlass: boolean,
): THREE.Material {
  if (isGlass) return mat;
  if (!(mat instanceof THREE.MeshPhysicalMaterial)) return mat;
  const matName = mat.name || '';
  if (matName.includes('Glass') || matName.includes('Water')) {
    return mat;
  }

  const existing = cache.get(mat.uuid);
  if (existing) return existing;

  const std = new THREE.MeshStandardMaterial({
    name: mat.name,
    color: mat.color.clone(),
    map: mat.map,
    normalMap: mat.normalMap,
    normalScale: mat.normalScale.clone(),
    normalMapType: mat.normalMapType,
    roughness: mat.roughness,
    roughnessMap: mat.roughnessMap,
    metalness: mat.metalness,
    metalnessMap: mat.metalnessMap,
    aoMap: mat.aoMap,
    aoMapIntensity: mat.aoMapIntensity,
    emissive: mat.emissive.clone(),
    emissiveMap: mat.emissiveMap,
    emissiveIntensity: mat.emissiveIntensity,
    vertexColors: mat.vertexColors,
    side: mat.side,
    alphaTest: mat.alphaTest,
    transparent: mat.transparent,
    opacity: mat.opacity,
    alphaMap: mat.alphaMap,
    depthWrite: mat.depthWrite,
    depthTest: mat.depthTest,
    envMapIntensity: mat.envMapIntensity,
    flatShading: mat.flatShading,
    fog: mat.fog,
    toneMapped: mat.toneMapped,
    forceSinglePass: mat.transparent ? true : mat.forceSinglePass,
  });
  Object.assign(std.userData, mat.userData);

  cache.set(mat.uuid, std);
  replacedOriginals.add(mat);
  return std;
}

function findExactPivotNode(
  scope: THREE.Object3D | undefined,
  fallbackRoot: THREE.Object3D,
  exactName: string,
): THREE.Object3D | null {
  const findInTree = (rootObj: THREE.Object3D): THREE.Object3D | null => {
    for (const child of rootObj.children) {
      if (child.name === exactName) {
        return child;
      }
    }
    let meshFallback: THREE.Object3D | null = null;
    let pivotFound: THREE.Object3D | null = null;
    rootObj.traverse((obj) => {
      if (pivotFound || obj.name !== exactName) return;
      if (!(obj instanceof THREE.Mesh)) {
        pivotFound = obj;
      } else if (!meshFallback) {
        meshFallback = obj;
      }
    });
    return pivotFound ?? meshFallback;
  };

  if (scope) {
    const inScope = findInTree(scope);
    if (inScope) return inScope;
  }
  return findInTree(fallbackRoot);
}

function findNamedMesh(
  scope: THREE.Object3D | undefined,
  fallbackRoot: THREE.Object3D,
  exactName: string,
): THREE.Mesh | null {
  const target =
    scope?.getObjectByName(exactName) ?? fallbackRoot.getObjectByName(exactName);
  if (!target) return null;
  if (target instanceof THREE.Mesh) return target;
  let found: THREE.Mesh | null = null;
  target.traverse((obj) => {
    if (!found && obj instanceof THREE.Mesh) {
      found = obj;
    }
  });
  return found;
}

function classifyEmissiveBucket(
  mesh: THREE.Mesh,
  matName: string,
): EmissiveBucket | null {
  const meshName = mesh.name || '';
  const parentName = mesh.parent?.name || '';
  const combined = `${parentName} ${meshName} ${matName}`;
  if (combined.includes('Crane') || combined.includes('crane')) return 'crane';
  if (combined.includes('Vending') || combined.includes('vending')) return 'vending';
  if (combined.includes('Onsen') || combined.includes('onsen')) return 'onsen';
  if (
    combined.includes('Lantern') ||
    combined.includes('Chochin') ||
    combined.includes('Emissive_JP') ||
    matName.startsWith('Mat_JP_Emissive')
  ) {
    return 'lantern';
  }
  return null;
}

function classifyFoliageBucket(
  mesh: THREE.Mesh,
  matName: string,
): FoliageBucket | null {
  const lowerMat = matName.toLowerCase();
  if (
    lowerMat.includes('bark') ||
    lowerMat.includes('cedar') ||
    lowerMat.includes('wood') ||
    lowerMat.includes('trunk') ||
    lowerMat.includes('stone') ||
    lowerMat.includes('basalt') ||
    lowerMat.includes('gold') ||
    lowerMat.includes('vermilion') ||
    lowerMat.includes('cloth') ||
    lowerMat.includes('tatami') ||
    lowerMat.includes('hinoki') ||
    lowerMat.includes('soil')
  ) {
    return null;
  }
  if (lowerMat.includes('sakura') || lowerMat.includes('blossom')) return 'sakura';
  if (lowerMat.includes('maple') || lowerMat.includes('momiji')) return 'maple';
  if (lowerMat.includes('bamboo') || lowerMat.includes('take')) return 'bamboo';
  if (lowerMat.includes('pine') || lowerMat.includes('matsu')) return 'pine';

  const meshName = mesh.name || '';
  const parentName = mesh.parent?.name || '';
  const combined = `${parentName} ${meshName}`.toLowerCase();
  if (combined.includes('trunk') || combined.includes('bark')) return null;
  if (lowerMat.includes('foliage') || lowerMat.includes('leaf') || lowerMat === '') {
    if (combined.includes('sakura') || combined.includes('blossom')) return 'sakura';
    if (combined.includes('maple') || combined.includes('momiji')) return 'maple';
    if (combined.includes('bamboo') || combined.includes('take')) return 'bamboo';
    if (combined.includes('pine') || combined.includes('matsu')) return 'pine';
  }
  return null;
}

function disposeMaterialAndTextures(
  material: THREE.Material,
  disposedMaterials: Set<THREE.Material>,
  disposedTextures: Set<THREE.Texture>,
): void {
  if (disposedMaterials.has(material)) return;
  disposedMaterials.add(material);

  for (const value of Object.values(material)) {
    if (value instanceof THREE.Texture && !disposedTextures.has(value)) {
      disposedTextures.add(value);
      value.dispose();
    }
  }
  material.dispose();
}

// ---------------------------------------------------------------------------
// 1. 1-Draw-Call Japanese Lantern Glow Halos & Ground Light-Pool Layer
// ---------------------------------------------------------------------------

const JAPAN_HALO_VERTEX_SHADER = /* glsl */ `
attribute vec4 aHaloMeta; // x = group (0 lantern, 1 vending), y = radius, z = colorMix, w = modeWeight (>=0 air halo, <0 ground pool)

uniform float uTime;
uniform float uLanternDrive;
uniform float uVendingDrive;
uniform float uMatsuriBoost;
uniform float uReducedMotion;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;

void main() {
  vUv = uv;
  float groupId = aHaloMeta.x;
  float radius = aHaloMeta.y;
  vColorMix = aHaloMeta.z;
  float signedWeight = aHaloMeta.w;
  vIsPool = signedWeight < 0.0 ? 1.0 : 0.0;
  float weight = abs(signedWeight);

  float baseDrive = groupId > 0.5 ? uVendingDrive : uLanternDrive;
  // Gentle organic candle / washi lantern shimmer (paused in reducedMotion)
  vec3 centerWorld = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float seed = centerWorld.x * 1.7 + centerWorld.z * 2.3;
  float calm = mix(1.0, 0.15, uReducedMotion);
  float flicker = groupId > 0.5
    ? 1.0
    : 1.0 + (0.055 * sin(uTime * 2.7 + seed) + 0.035 * cos(uTime * 4.3 - seed * 1.3)) * calm;

  float festivalBoost = groupId > 0.5 ? 1.0 : (1.0 + uMatsuriBoost * 0.48);
  vIntensity = baseDrive * weight * flicker * festivalBoost;

  if (vIntensity <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float effRadius = radius * (0.90 + 0.14 * clamp(baseDrive * festivalBoost, 0.0, 1.6));

  if (vIsPool > 0.5) {
    // Horizontal ground-hugging light pool disc on stone/gravel
    vec3 worldPos = centerWorld + vec3(position.x * effRadius, 0.018, position.y * effRadius);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
    return;
  }

  // Camera-facing soft lantern glow halo billboard pulled slightly toward camera
  vec3 toCam = cameraPosition - centerWorld;
  float camDist = max(length(toCam), 0.001);
  vec3 viewDir = toCam / camDist;
  vec3 billboardCenter = centerWorld + viewDir * min(0.09, camDist * 0.12);
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 worldPos = billboardCenter + (camRight * position.x + camUp * position.y) * effRadius;
  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`;

const JAPAN_HALO_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uWarmLantern;
uniform vec3 uFestivalCoral;
uniform vec3 uVendingGlow;
uniform float uMatsuriBoost;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;

void main() {
  if (vIntensity <= 0.002) discard;

  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 >= 1.0) discard;

  float edgeFeather = smoothstep(1.0, 0.36, r2);
  float radial = vIsPool > 0.5
    ? exp(-r2 * 3.1) * edgeFeather * 0.72
    : (exp(-r2 * 6.2) * 0.58 + exp(-r2 * 2.2) * 0.42) * edgeFeather;

  float alpha = min(vIsPool > 0.5 ? 0.36 : 0.48, radial * vIntensity);
  if (alpha <= 0.001) discard;

  vec3 lanternCol = mix(uWarmLantern, uFestivalCoral, clamp(vColorMix * 0.55 + uMatsuriBoost * 0.38, 0.0, 1.0));
  vec3 col = mix(lanternCol, uVendingGlow, smoothstep(0.60, 0.95, vColorMix));

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function createJapanGlowHalos() {
  const totalInstances = JAPAN_LANTERN_GLOW_SPECS.length * 2;
  const quadGeo = new THREE.PlaneGeometry(1, 1);
  const metaArray = new Float32Array(totalInstances * 4);
  const metaAttr = new THREE.InstancedBufferAttribute(metaArray, 4);
  quadGeo.setAttribute('aHaloMeta', metaAttr);

  const uniforms = {
    uTime: { value: 0 },
    uLanternDrive: { value: 1 },
    uVendingDrive: { value: 1 },
    uMatsuriBoost: { value: 0 },
    uReducedMotion: { value: 0 },
    uWarmLantern: { value: new THREE.Color('#ffb860') },
    uFestivalCoral: { value: new THREE.Color('#ff7a3c') },
    uVendingGlow: { value: new THREE.Color('#dff2ff') },
  };

  const material = new THREE.ShaderMaterial({
    name: 'Mat_JP_Glow_Halos',
    vertexShader: JAPAN_HALO_VERTEX_SHADER,
    fragmentShader: JAPAN_HALO_FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: true,
  });

  const mesh = new THREE.InstancedMesh(quadGeo, material, totalInstances);
  mesh.name = 'Japan_Glow_Halos';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;

  const dummy = new THREE.Object3D();
  let idx = 0;

  for (let i = 0; i < JAPAN_LANTERN_GLOW_SPECS.length; i++) {
    const spec = JAPAN_LANTERN_GLOW_SPECS[i]!;

    // 1. Camera-facing lantern air glow halo
    dummy.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(idx, dummy.matrix);
    metaArray[idx * 4] = spec.group;
    metaArray[idx * 4 + 1] = spec.haloRadius;
    metaArray[idx * 4 + 2] = spec.colorMix;
    metaArray[idx * 4 + 3] = spec.weight;
    idx += 1;

    // 2. Ground-hugging light pool directly beneath lantern
    dummy.position.set(spec.pos[0], spec.groundY, spec.pos[2]);
    dummy.updateMatrix();
    mesh.setMatrixAt(idx, dummy.matrix);
    metaArray[idx * 4] = spec.group;
    metaArray[idx * 4 + 1] = spec.poolRadius;
    metaArray[idx * 4 + 2] = spec.colorMix;
    metaArray[idx * 4 + 3] = -(spec.weight * 0.65);
    idx += 1;
  }

  mesh.count = idx;
  mesh.instanceMatrix.needsUpdate = true;
  metaAttr.needsUpdate = true;

  return {
    mesh,
    uniforms,
    dispose: () => {
      quadGeo.dispose();
      material.dispose();
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Animated Koi Pond & Onsen Geothermal Water Shaders
// ---------------------------------------------------------------------------

const NOISE_GLSL_HELPERS = /* glsl */ `
float jpHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float jpValueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = jpHash21(i);
  float b = jpHash21(i + vec2(1.0, 0.0));
  float c = jpHash21(i + vec2(0.0, 1.0));
  float d = jpHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float jpFbm3(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 3; i++) {
    v += amp * jpValueNoise(p);
    p = p * 2.05 + vec2(1.7, 3.1);
    amp *= 0.48;
  }
  return v;
}
`;

function createKoiPondWaterMaterial() {
  const uniforms = {
    uTime: { value: 0 },
    uDayFactor: { value: 0 },
    uWinterWeight: { value: 0 },
    uLanternDrive: { value: 1 },
    uMatsuriBoost: { value: 0 },
    uReducedMotion: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    name: 'Mat_JP_Koi_Pond_Water_Shader',
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uLanternDrive;
      uniform float uMatsuriBoost;
      uniform float uReducedMotion;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        float calm = mix(1.0, 0.16, uReducedMotion);
        float t = uTime * calm;

        // Normalized pond coordinates relative to pond center [12.1, 4.8] & approximate UV
        vec2 pondLocal = (vWorldPos.xz - vec2(12.1, 4.8)) / vec2(3.3, 3.8);
        float edgeDist = clamp(length(pondLocal), 0.0, 1.15);

        // Twin concentric gentle ripples (bridge arch & koi swim zone) + capillary wavelets
        vec2 rCenterA = vWorldPos.xz - vec2(11.4, 4.6);
        vec2 rCenterB = vWorldPos.xz - vec2(12.6, 5.7);
        float dA = length(rCenterA);
        float dB = length(rCenterB);

        float ringA = sin(dA * 7.8 - t * 1.85) * exp(-dA * 0.34);
        float ringB = sin(dB * 9.2 - t * 2.15 + 1.4) * exp(-dB * 0.38);

        vec2 dir1 = vec2(0.84, 0.54);
        vec2 dir2 = vec2(-0.58, 0.81);
        float w1 = dot(vWorldPos.xz, dir1) * 6.5 + t * 1.15;
        float w2 = dot(vWorldPos.xz, dir2) * 8.2 - t * 1.42;

        vec2 slope = (
          (rCenterA / max(dA, 0.04)) * (cos(dA * 7.8 - t * 1.85) * exp(-dA * 0.34) * 0.042)
          + (rCenterB / max(dB, 0.04)) * (cos(dB * 9.2 - t * 2.15 + 1.4) * exp(-dB * 0.38) * 0.036)
          + dir1 * (cos(w1) * 0.026)
          + dir2 * (cos(w2) * 0.022)
        ) * calm;

        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-slope.x, 0.0, slope.y));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.4);
        float schlick = 0.05 + 0.95 * fresnel;

        // Sleek dark reflective pond water + subtle depth vignette
        float depthVignette = smoothstep(0.15, 0.98, edgeDist);
        vec3 nightDeep = vec3(0.015, 0.038, 0.052);
        vec3 dayDeep = vec3(0.034, 0.095, 0.112);
        vec3 shallowEdge = mix(vec3(0.032, 0.064, 0.072), vec3(0.078, 0.155, 0.152), uDayFactor);
        vec3 bodyCol = mix(mix(nightDeep, dayDeep, uDayFactor), shallowEdge, depthVignette * 0.55);

        // Sky / twilight reflection
        vec3 nightSky = vec3(0.085, 0.145, 0.245);
        vec3 daySky = vec3(0.36, 0.52, 0.68);
        vec3 skyRefl = mix(nightSky, daySky, uDayFactor);
        skyRefl = mix(skyRefl, skyRefl * vec3(0.95, 1.0, 1.08), uWinterWeight * 0.4);

        // Warm amber specular glints from Tea Pavilion Chochin [13.4, 2.35, 5.2] & Path Lantern [9.2, 1.05, 0.6]
        vec3 lanternPosA = vec3(13.4, 2.35, 5.2);
        vec3 lanternDirA = normalize(lanternPosA - vWorldPos);
        float specA = pow(max(dot(N, normalize(lanternDirA + V)), 0.0001), 46.0);
        float distAttenA = exp(-length(lanternPosA.xz - vWorldPos.xz) * 0.28);

        vec3 lanternPosB = vec3(9.2, 1.05, 0.6);
        vec3 lanternDirB = normalize(lanternPosB - vWorldPos);
        float specB = pow(max(dot(N, normalize(lanternDirB + V)), 0.0001), 54.0);
        float distAttenB = exp(-length(lanternPosB.xz - vWorldPos.xz) * 0.34);

        vec3 moonSunDir = normalize(mix(vec3(-0.35, 0.72, -0.58), vec3(0.45, 0.80, 0.35), uDayFactor));
        float skySpec = pow(max(dot(N, normalize(moonSunDir + V)), 0.0001), 72.0) * (0.20 + 0.36 * uDayFactor);

        vec3 amberGlintCol = mix(vec3(1.18, 0.64, 0.22), vec3(1.25, 0.48, 0.16), uMatsuriBoost * 0.5);
        float lanternStrength = uLanternDrive * (0.65 + 0.45 * uMatsuriBoost);
        vec3 lanternGlints = amberGlintCol * (specA * distAttenA * 0.95 + specB * distAttenB * 0.72) * lanternStrength;

        // Subtle animated caustic shimmer along ripple crests
        float crest = pow(clamp(0.5 + 0.5 * (ringA + ringB) * 0.65, 0.0, 1.0), 3.0);
        vec3 finalCol = mix(bodyCol, skyRefl, schlick * 0.52)
          + skyRefl * (skySpec + crest * 0.04)
          + lanternGlints;
        finalCol *= (1.0 - 0.25 * smoothstep(0.86, 1.05, edgeDist));
        finalCol = min(finalCol, vec3(1.28, 1.08, 0.96));

        // Translucent enough looking down so swimming Koi_Fish_0..4 at Y=-0.22 read cleanly beneath Y=-0.16!
        float alpha = clamp(mix(0.46, 0.84, schlick) + depthVignette * 0.14, 0.44, 0.88);
        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    toneMapped: true,
  });

  return { material, uniforms };
}

function createOnsenWaterMaterial() {
  const uniforms = {
    uTime: { value: 0 },
    uDayFactor: { value: 0 },
    uWinterWeight: { value: 0 },
    uOnsenSteaming: { value: 1 },
    uReducedMotion: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    name: 'Mat_JP_Onsen_Water_Shader',
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uReducedMotion;
      uniform float uOnsenSteaming;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        float calm = mix(1.0, 0.18, uReducedMotion);
        float activity = mix(0.4, 1.0, uOnsenSteaming);

        vec2 onsenLocal = (position.xz);
        float wave = sin(onsenLocal.x * 3.5 + uTime * 1.45) * 0.004
                   + cos(onsenLocal.y * 4.1 - uTime * 1.25) * 0.003;
        vec3 nDir = length(normal) > 0.001 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
        vec3 displaced = position + nDir * (wave * calm * activity);

        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uOnsenSteaming;
      uniform float uReducedMotion;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      ${NOISE_GLSL_HELPERS}

      void main() {
        float calm = mix(1.0, 0.18, uReducedMotion);
        float activity = mix(0.35, 1.0, uOnsenSteaming);
        float t = uTime * calm;

        // Centered relative to Prop_Onsen_Pool [-12.6, 0.22, -10.8] (approx 5.4m x 4.6m)
        vec2 poolLocal = (vWorldPos.xz - vec2(-12.6, -10.8)) / vec2(2.35, 1.95);
        float dist = clamp(length(poolLocal), 0.0, 1.15);

        // Steamy swirling geothermal mineral currents
        vec2 swirlUv = poolLocal * 2.2 + vec2(sin(t * 0.35 + poolLocal.y * 1.8), cos(t * 0.31 - poolLocal.x * 1.6)) * 0.28;
        float mineralA = jpFbm3(swirlUv + vec2(t * 0.08, -t * 0.06));
        float mineralB = jpFbm3(swirlUv * 1.65 - vec2(t * 0.11, t * 0.07));
        float mineralSwirl = clamp(mineralA * 0.58 + mineralB * 0.42, 0.0, 1.0);

        // Soft thermal convection rings from bamboo kakehi spout
        float spoutDist = length(vWorldPos.xz - vec2(-13.6, -11.9));
        float spoutRipples = sin(spoutDist * 11.0 - t * 2.4) * exp(-spoutDist * 0.55);

        vec2 grad = (poolLocal / max(length(poolLocal), 0.04)) * cos(dist * 10.0 - t * 1.6) * 0.024
                  + vec2(cos(swirlUv.x * 5.2 + t), sin(swirlUv.y * 5.2 - t)) * 0.022;
        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-grad.x, 0.0, grad.y) * calm * activity);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.2);

        // Milky turquoise-jade geothermal hot spring (nigori-yu)
        vec3 jadeDeep = mix(vec3(0.065, 0.22, 0.23), vec3(0.11, 0.34, 0.34), uDayFactor);
        vec3 turquoiseMilky = mix(vec3(0.18, 0.48, 0.46), vec3(0.32, 0.66, 0.62), uDayFactor);
        vec3 steamCream = vec3(0.56, 0.78, 0.75);

        vec3 waterCol = mix(jadeDeep, turquoiseMilky, smoothstep(0.25, 0.82, mineralSwirl));
        waterCol = mix(waterCol, steamCream, smoothstep(0.66, 0.94, mineralSwirl) * 0.42 * activity);

        // Glowing submerged amber/teal rim around boulder shelf
        float rimBand = smoothstep(0.42, 0.80, dist) * (1.0 - smoothstep(0.85, 1.08, dist));
        float pulse = 0.88 + 0.12 * sin(t * 1.3);
        vec3 tealSubGlow = vec3(0.18, 0.78, 0.72) * rimBand * 0.52 * activity * pulse;
        vec3 amberSubGlow = vec3(1.02, 0.58, 0.18) * (exp(-dist * dist * 2.2) * 0.30 + rimBand * 0.38) * activity * pulse * (1.0 - 0.45 * uDayFactor);

        // Specular & cool sky sheen
        vec3 skyRefl = mix(vec3(0.20, 0.34, 0.46), vec3(0.52, 0.70, 0.82), uDayFactor);
        vec3 lightDir = normalize(mix(vec3(-0.32, 0.75, -0.52), vec3(0.42, 0.82, 0.36), uDayFactor));
        float spec = pow(max(dot(N, normalize(lightDir + V)), 0.0001), 64.0) * (0.22 + 0.28 * uDayFactor);

        vec3 finalCol = mix(waterCol + tealSubGlow + amberSubGlow, skyRefl, fresnel * 0.38)
          + skyRefl * (spec + max(spoutRipples, 0.0) * 0.08);
        finalCol *= (1.0 - 0.28 * smoothstep(0.86, 1.06, dist));
        finalCol = min(finalCol, vec3(1.22, 1.12, 1.06));

        float alpha = clamp(mix(0.76, 0.94, fresnel) + smoothstep(0.6, 0.95, mineralSwirl) * 0.06, 0.74, 0.96);
        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    toneMapped: true,
  });

  return { material, uniforms };
}

// ---------------------------------------------------------------------------
// 3. GPU Onsen Steam Plume (THREE.Points, 28 Mobile / 44 Desktop, 0 CPU Loop)
// ---------------------------------------------------------------------------

function createOnsenSteamPlume(initialMobile: boolean) {
  const rng = createRng(742913);
  const geometry = new THREE.BufferGeometry();

  const positions = new Float32Array(ONSEN_STEAM_DESKTOP_COUNT * 3);
  const aSteam = new Float32Array(ONSEN_STEAM_DESKTOP_COUNT * 4); // [lifeOffset, speed, sizePx, seed]
  const aSpawn = new Float32Array(ONSEN_STEAM_DESKTOP_COUNT * 4); // [offsetX, offsetZ, curlAmp, driftPhase]

  for (let i = 0; i < ONSEN_STEAM_DESKTOP_COUNT; i++) {
    const angle = (i / ONSEN_STEAM_DESKTOP_COUNT) * Math.PI * 2 + (rng() - 0.5) * 0.45;
    const rad = Math.sqrt(rng()) * 1.45;
    const ox = Math.cos(angle) * rad * 1.15;
    const oz = Math.sin(angle) * rad * 0.92;

    positions[i * 3] = 0;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = 0;

    aSteam[i * 4] = (i + rng() * 0.8) / ONSEN_STEAM_DESKTOP_COUNT;
    aSteam[i * 4 + 1] = 0.14 + rng() * 0.08; // ~4.5-7s calm ascent
    aSteam[i * 4 + 2] = 44 + rng() * 28; // point size base
    aSteam[i * 4 + 3] = rng() * Math.PI * 2;

    aSpawn[i * 4] = ox;
    aSpawn[i * 4 + 1] = oz;
    aSpawn[i * 4 + 2] = 0.14 + rng() * 0.14;
    aSpawn[i * 4 + 3] = rng() * Math.PI * 2;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSteam', new THREE.BufferAttribute(aSteam, 4));
  geometry.setAttribute('aSpawn', new THREE.BufferAttribute(aSpawn, 4));
  geometry.setDrawRange(
    0,
    initialMobile ? ONSEN_STEAM_MOBILE_COUNT : ONSEN_STEAM_DESKTOP_COUNT,
  );
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.85, 0), 3.6);

  const uniforms = {
    uMotionTime: { value: 0 },
    uDayFactor: { value: 0 },
    uWinterWeight: { value: 0 },
    uSteamBoost: { value: 1 },
    uOnsenSteaming: { value: 1 },
    uReducedMotion: { value: 0 },
    uPixelRatio: {
      value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
    },
  };

  const material = new THREE.ShaderMaterial({
    name: 'Mat_JP_Onsen_Steam_Points',
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec4 aSteam;
      attribute vec4 aSpawn;

      uniform float uMotionTime;
      uniform float uSteamBoost;
      uniform float uOnsenSteaming;
      uniform float uReducedMotion;
      uniform float uPixelRatio;

      varying float vLife;
      varying float vSeed;

      void main() {
        float steamActive = clamp(uOnsenSteaming, 0.0, 1.0);
        if (steamActive <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vLife = 0.0;
          vSeed = 0.0;
          return;
        }

        float t = mod(uMotionTime * aSteam.y + aSteam.x, 1.0);
        vLife = t;
        vSeed = aSteam.w;

        float calm = mix(1.0, 0.25, uReducedMotion);
        float w = uMotionTime * 0.55 * calm + aSteam.w;

        float riseY = pow(max(t, 0.0001), 0.88) * 1.68;
        float driftScale = smoothstep(0.0, 0.65, t);
        vec3 offset = vec3(
          aSpawn.x + (sin(t * 5.4 + w) * aSpawn.z + pow(max(t, 0.0001), 1.3) * 0.26) * driftScale * calm,
          riseY,
          aSpawn.y + (cos(t * 4.8 + aSpawn.w) * aSpawn.z - pow(max(t, 0.0001), 1.25) * 0.14) * driftScale * calm
        );

        vec4 mvPos = modelViewMatrix * vec4(position + offset, 1.0);
        float coldGrow = mix(0.92, 1.24, clamp((uSteamBoost - 1.0) / 0.65, 0.0, 1.0));
        float lifeGrow = 0.55 + 0.72 * pow(max(t, 0.0001), 0.65);
        float distScale = clamp(12.0 / max(1.8, -mvPos.z), 0.35, 2.2);
        gl_PointSize = clamp(aSteam.z * lifeGrow * coldGrow * distScale * uPixelRatio * (0.65 + 0.35 * steamActive), 6.0, 118.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDayFactor;
      uniform float uSteamBoost;
      uniform float uOnsenSteaming;

      varying float vLife;
      varying float vSeed;

      ${NOISE_GLSL_HELPERS}

      void main() {
        float steamActive = clamp(uOnsenSteaming, 0.0, 1.0);
        if (steamActive <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 >= 0.25) discard;

        float radial = smoothstep(0.25, 0.02, r2);
        float lifeEnv = smoothstep(0.0, 0.18, vLife) * pow(max(1.0 - smoothstep(0.26, 1.0, vLife), 0.0001), 1.3);

        vec2 nUv = p * 4.4 + vec2(vSeed * 1.1, vLife * -2.6);
        float vapor = jpFbm3(nUv);
        float wisp = smoothstep(0.26, 0.86, vapor * 0.75 + radial * 0.35);

        float alpha = clamp(radial * lifeEnv * wisp * 0.25 * uSteamBoost * steamActive, 0.0, 0.44);
        if (alpha <= 0.002) discard;

        vec3 warmGeothermal = vec3(0.92, 0.88, 0.82);
        vec3 coolMistNight = vec3(0.68, 0.80, 0.90);
        vec3 dayMist = vec3(0.90, 0.94, 0.97);
        vec3 topCol = mix(coolMistNight, dayMist, uDayFactor);
        vec3 col = mix(warmGeothermal, topCol, smoothstep(0.06, 0.58, vLife));

        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    toneMapped: true,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'Japan_Onsen_Steam';
  points.position.set(ONSEN_STEAM_ORIGIN[0], ONSEN_STEAM_ORIGIN[1], ONSEN_STEAM_ORIGIN[2]);
  points.renderOrder = 12;
  points.frustumCulled = false;

  return {
    points,
    geometry,
    material,
    uniforms,
  };
}

// ---------------------------------------------------------------------------
// 4. 1-Draw-Call Crane Collect Sparkle Burst (THREE.Points)
// ---------------------------------------------------------------------------

function createCraneBurstSystem() {
  const rng = createRng(981731);
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(CRANE_BURST_PARTICLE_COUNT * 3);
  const aVelocity = new Float32Array(CRANE_BURST_PARTICLE_COUNT * 3);
  const aMeta = new Float32Array(CRANE_BURST_PARTICLE_COUNT * 3); // [delay, size, seed]

  for (let i = 0; i < CRANE_BURST_PARTICLE_COUNT; i++) {
    const theta = (i / CRANE_BURST_PARTICLE_COUNT) * Math.PI * 2 + (rng() - 0.5) * 0.3;
    const phi = (rng() - 0.2) * Math.PI * 0.55;
    const speed = 0.65 + rng() * 0.95;

    aVelocity[i * 3] = Math.cos(theta) * Math.cos(phi) * speed;
    aVelocity[i * 3 + 1] = 0.45 + Math.sin(phi) * speed * 0.85;
    aVelocity[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * speed;

    aMeta[i * 3] = rng() * 0.08;
    aMeta[i * 3 + 1] = 18 + rng() * 14;
    aMeta[i * 3 + 2] = rng() * Math.PI * 2;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aVelocity', new THREE.BufferAttribute(aVelocity, 3));
  geometry.setAttribute('aMeta', new THREE.BufferAttribute(aMeta, 3));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.2, 0), 2.2);

  const uniforms = {
    uProgress: { value: 0 },
    uPixelRatio: {
      value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
    },
  };

  const material = new THREE.ShaderMaterial({
    name: 'Mat_JP_Crane_Burst',
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aVelocity;
      attribute vec3 aMeta;

      uniform float uProgress;
      uniform float uPixelRatio;

      varying float vAlpha;
      varying float vTwinkle;

      void main() {
        float t = clamp((uProgress - aMeta.x) / max(1.0 - aMeta.x, 0.01), 0.0, 1.0);
        if (t <= 0.0 || t >= 1.0) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          vTwinkle = 0.0;
          return;
        }

        vec3 pos = aVelocity * t + vec3(0.0, -0.55 * t * t, 0.0);
        vAlpha = smoothstep(0.0, 0.10, t) * pow(1.0 - t, 1.35);
        vTwinkle = 0.55 + 0.45 * sin(t * 22.0 + aMeta.z);

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        float distScale = clamp(10.0 / max(1.4, -mvPos.z), 0.45, 2.0);
        gl_PointSize = clamp(aMeta.y * (1.15 - 0.55 * t) * distScale * uPixelRatio, 3.0, 44.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      varying float vTwinkle;

      void main() {
        if (vAlpha <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 >= 0.25) discard;

        // Crisp 4-point origami gold starlight + soft halo
        float core = exp(-r2 * 28.0);
        float crossStar = exp(-abs(p.x) * 26.0) * exp(-abs(p.y) * 9.0)
                        + exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 9.0);
        float shape = (core + crossStar * 0.45) * smoothstep(0.25, 0.04, r2);

        vec3 col = mix(vec3(1.18, 0.84, 0.34), vec3(1.22, 0.96, 0.72), vTwinkle);
        float alpha = clamp(shape * vAlpha * vTwinkle, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: true,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'Japan_Crane_Sparkle_Burst';
  points.renderOrder = 14;
  points.frustumCulled = false;
  points.visible = false;

  return { points, geometry, material, uniforms };
}

// ---------------------------------------------------------------------------
// 5. Seasonal Foliage Color Targets (Preallocated Scratch Colors)
// ---------------------------------------------------------------------------

const SAKURA_SPRING = new THREE.Color('#ffb8cf');
const SAKURA_SUMMER = new THREE.Color('#74ae6e');
const SAKURA_AUTUMN = new THREE.Color('#de6138');
const SAKURA_WINTER = new THREE.Color('#cbd7e6');

const MAPLE_SPRING = new THREE.Color('#95c26c');
const MAPLE_SUMMER = new THREE.Color('#3b7644');
const MAPLE_AUTUMN = new THREE.Color('#d83f20');
const MAPLE_WINTER = new THREE.Color('#9aa8b8');

const BAMBOO_SPRING = new THREE.Color('#5a8846');
const BAMBOO_SUMMER = new THREE.Color('#477139');
const BAMBOO_AUTUMN = new THREE.Color('#52683a');
const BAMBOO_WINTER = new THREE.Color('#647f76');

const PINE_SPRING = new THREE.Color('#355e3c');
const PINE_SUMMER = new THREE.Color('#284c31');
const PINE_AUTUMN = new THREE.Color('#24422c');
const PINE_WINTER = new THREE.Color('#486862');

const SCRATCH_FOLIAGE_COLOR = new THREE.Color();
const SCRATCH_KOI_WORLD = new THREE.Vector3();
const SCRATCH_CULL_BOX = new THREE.Box3();
const SCRATCH_CULL_CENTER = new THREE.Vector3();

function evalSeasonColorInto(
  seasonWrapped: number,
  c0: THREE.Color,
  c1: THREE.Color,
  c2: THREE.Color,
  c3: THREE.Color,
  out: THREE.Color,
): THREE.Color {
  const frac = seasonWrapped - Math.floor(seasonWrapped);
  const t = frac * frac * (3 - 2 * frac);
  if (seasonWrapped < 1) {
    return out.lerpColors(c0, c1, t);
  }
  if (seasonWrapped < 2) {
    return out.lerpColors(c1, c2, t);
  }
  if (seasonWrapped < 3) {
    return out.lerpColors(c2, c3, t);
  }
  return out.lerpColors(c3, c0, t);
}

// ---------------------------------------------------------------------------
// 6. Main Public Loader & Runtime Controller
// ---------------------------------------------------------------------------

interface LoadedGlbResult {
  readonly gltf: GLTF;
  readonly variant: 'mobile' | 'desktop';
}

async function loadJapanGlbWithFallback(
  gltfLoader: GLTFLoader,
  preferMobile: boolean,
  mobileUrl: string,
  desktopUrl: string,
): Promise<LoadedGlbResult | null> {
  if (preferMobile) {
    try {
      const gltf = await gltfLoader.loadAsync(mobileUrl);
      return { gltf, variant: 'mobile' };
    } catch {
      // Fallback gracefully to desktop GLB
    }
  }
  try {
    const gltf = await gltfLoader.loadAsync(desktopUrl);
    return { gltf, variant: 'desktop' };
  } catch {
    return null;
  }
}

export async function loadJapanSanctuary(
  baseUrl?: string,
  options?: { isMobile?: boolean; qualityMode?: 'eco' | 'ultra' },
): Promise<LoadedJapanWorld | null> {
  const preferMobile =
    options?.qualityMode === 'eco' ||
    (options?.qualityMode === undefined && options?.isMobile === true);

  const mobileGlbUrl = resolveAssetUrl('models/japan_sanctuary_mobile.glb', baseUrl);
  const desktopGlbUrl = resolveAssetUrl('models/japan_sanctuary.glb', baseUrl);

  let glbResult: LoadedGlbResult | null = null;
  try {
    await MeshoptDecoder.ready;
    const gltfLoader = new GLTFLoader();
    gltfLoader.setMeshoptDecoder(MeshoptDecoder);
    glbResult = await loadJapanGlbWithFallback(
      gltfLoader,
      preferMobile,
      mobileGlbUrl,
      desktopGlbUrl,
    );
  } catch {
    return null;
  }

  if (!glbResult) {
    return null;
  }

  const { gltf, variant: assetVariant } = glbResult;
  const root = gltf.scene;
  root.name = 'Japan_Sanctuary_Root';
  root.updateMatrixWorld(true);

  const props: Partial<Record<JapanPropName, THREE.Object3D>> = {};
  const propSet = new Set<THREE.Object3D>();
  for (const propName of JAPAN_PROP_NAMES) {
    const found = root.getObjectByName(propName);
    if (found) {
      props[propName] = found;
      propSet.add(found);
    }
  }

  const colFloorsGroup = root.getObjectByName('Col_Japan_Floors') ?? null;
  const colBlockersGroup = root.getObjectByName('Col_Japan_Blockers') ?? null;
  const japanFoliageGroup = root.getObjectByName('Japan_Foliage') ?? null;
  const japanDynamicGroup = root.getObjectByName('Japan_Dynamic') ?? null;
  const japanWaterGroup = root.getObjectByName('Japan_Water') ?? null;
  const japanEmissiveGroup = root.getObjectByName('Japan_Emissive') ?? null;

  if (colFloorsGroup) colFloorsGroup.visible = false;
  if (colBlockersGroup) colBlockersGroup.visible = false;

  const floorColliderMeshes: THREE.Mesh[] = [];
  const blockerColliderMeshes: THREE.Mesh[] = [];
  const floorColliderSet = new Set<THREE.Mesh>();
  const blockerColliderSet = new Set<THREE.Mesh>();

  const physicalToStandardCache = new Map<string, THREE.MeshStandardMaterial>();
  const replacedPhysicalMaterials = new Set<THREE.Material>();
  const emissiveBindings: EmissiveBinding[] = [];
  const isolatedEmissiveCache = new Map<string, THREE.MeshStandardMaterial>();
  const foliageBindings: FoliageBinding[] = [];
  const seenFoliageMaterials = new Set<THREE.Material>();
  const farDetailCullables: FarDetailCullItem[] = [];

  const isDescendantOf = (
    node: THREE.Object3D,
    ancestor: THREE.Object3D | null,
  ): boolean => {
    if (!ancestor) return false;
    let cur: THREE.Object3D | null = node;
    while (cur) {
      if (cur === ancestor) return true;
      cur = cur.parent;
    }
    return false;
  };

  const isInsideAnyProp = (node: THREE.Object3D): boolean => {
    let cur: THREE.Object3D | null = node;
    while (cur) {
      if (propSet.has(cur)) return true;
      cur = cur.parent;
    }
    return false;
  };

  // Traverse scene graph: colliders, Physical->Standard downgrade, shadows, emissives, foliage, LOD cullables
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;

    const name = obj.name || '';
    const parentName = obj.parent?.name || '';
    const inFloorCol =
      isDescendantOf(obj, colFloorsGroup) ||
      name.startsWith('Col_Japan_Floor') ||
      parentName.startsWith('Col_Japan_Floor');
    const inBlockerCol =
      isDescendantOf(obj, colBlockersGroup) ||
      name.startsWith('Col_Japan_Blocker') ||
      parentName.startsWith('Col_Japan_Blocker');

    if (inFloorCol || inBlockerCol) {
      obj.visible = false;
      obj.castShadow = false;
      obj.receiveShadow = false;
      if (inFloorCol && !floorColliderSet.has(obj)) {
        floorColliderSet.add(obj);
        floorColliderMeshes.push(obj);
      } else if (inBlockerCol && !blockerColliderSet.has(obj)) {
        blockerColliderSet.add(obj);
        blockerColliderMeshes.push(obj);
      }
      return;
    }

    const isGlass = isGlassMesh(obj);
    const isWater = isWaterMesh(obj);

    // 1:1 cached MeshPhysicalMaterial -> MeshStandardMaterial safety downgrade
    if (!isGlass && !isWater) {
      if (Array.isArray(obj.material)) {
        let changed = false;
        const nextMats = obj.material.map((mat) => {
          const next = downgradePhysicalMaterialCached(
            mat,
            physicalToStandardCache,
            replacedPhysicalMaterials,
            false,
          );
          if (next !== mat) changed = true;
          return next;
        });
        if (changed) obj.material = nextMats;
      } else if (obj.material) {
        const next = downgradePhysicalMaterialCached(
          obj.material,
          physicalToStandardCache,
          replacedPhysicalMaterials,
          false,
        );
        if (next !== obj.material) obj.material = next;
      }
    }

    if (isWater) {
      obj.castShadow = false;
      obj.receiveShadow = false;
      return;
    }

    if (isGlass) {
      obj.castShadow = false;
      // Keep receiveShadow = true so Vending_Showcase_Glass shares the standard transparent
      // MeshStandardMaterial shader program (-1 WebGL2 program on Mobile Eco)
      obj.receiveShadow = true;
      obj.renderOrder = 2;
      for (const mat of getMaterials(obj.material)) {
        mat.transparent = true;
        mat.depthWrite = false;
        mat.forceSinglePass = true;
        if (mat instanceof THREE.MeshStandardMaterial && mat.name.includes('Glass_Vending')) {
          mat.vertexColors = false;
          mat.side = THREE.FrontSide;
          if (obj.geometry && obj.geometry.getAttribute('color')) {
            obj.geometry.deleteAttribute('color');
          }
        }
      }
      return;
    }

    // Track and isolate emissive materials by functional bucket (lantern vs vending vs onsen vs crane)
    const inEmissive = isDescendantOf(obj, japanEmissiveGroup);
    const inDynamic = isDescendantOf(obj, japanDynamicGroup);
    const isCrane = name.startsWith('Collectible_Crane_') || parentName.startsWith('Collectible_Crane_');
    const isKoi = name.startsWith('Koi_Fish_') || parentName.startsWith('Koi_Fish_');

    let hasEmissive = false;
    const mats = getMaterials(obj.material);
    const updatedMats: THREE.Material[] = [];
    let matsReassigned = false;

    for (let mIdx = 0; mIdx < mats.length; mIdx++) {
      const mat = mats[mIdx]!;
      const matName = mat.name || '';
      const bucket = classifyEmissiveBucket(obj, matName);
      if (
        bucket !== null &&
        mat instanceof THREE.MeshStandardMaterial &&
        (inEmissive ||
          isCrane ||
          matName.startsWith('Mat_JP_Emissive') ||
          mat.emissiveIntensity > 0.25)
      ) {
        hasEmissive = true;
        const key = `${bucket}::${mat.uuid}`;
        let isolated = isolatedEmissiveCache.get(key);
        if (!isolated) {
          isolated = mat.clone();
          isolated.name = `${mat.name || 'Mat_JP_Emissive'}__${bucket}`;
          isolated.toneMapped = preferMobile;
          isolatedEmissiveCache.set(key, isolated);
          emissiveBindings.push({
            material: isolated,
            bucket,
            baseColor: isolated.emissive.clone(),
            baseIntensity: Math.max(0.6, isolated.emissiveIntensity || 1.0),
          });
        }
        updatedMats.push(isolated);
        if (isolated !== mat) matsReassigned = true;
      } else {
        updatedMats.push(mat);
      }
    }

    if (matsReassigned) {
      obj.material = Array.isArray(obj.material) ? updatedMats : updatedMats[0]!;
    }

    if (hasEmissive || inEmissive || isCrane || isKoi) {
      obj.castShadow = false;
      // Keep receiveShadow = true so emissives, cranes & koi share compiled MeshStandardMaterial
      // shadow-receiver WebGL2 shader programs with static/avatar meshes (pure emissive ignores shadows).
      obj.receiveShadow = true;
      for (const mat of getMaterials(obj.material)) {
        if (mat.transparent) {
          mat.forceSinglePass = true;
        }
      }
      return;
    }

    // Track foliage materials for seasonal Sakura/Maple tinting + unify Detail_Atlas/Glass shader permutations
    const inFoliage = isDescendantOf(obj, japanFoliageGroup);
    for (const mat of getMaterials(obj.material)) {
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
      // Unify Mat_JP_Detail_Atlas with Mat_JP_Detail_Emissive (1 compiled shader program instead of 2)
      if (mat.name.includes('Detail_Atlas') && mat.map && !mat.emissiveMap) {
        mat.emissiveMap = mat.map;
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
      // Uniform single-color Mat_JP_Gold_Brass doesn't need vertexColors (-1 shader program on Mobile Eco)
      if (mat.name.includes('Gold_Brass') && mat.vertexColors) {
        mat.vertexColors = false;
        mat.color.setHex(0xcfa24a);
        if (obj.geometry && obj.geometry.getAttribute('color')) {
          obj.geometry.deleteAttribute('color');
        }
      }
      const foliageBucket = classifyFoliageBucket(obj, mat.name || '');
      if (foliageBucket && !seenFoliageMaterials.has(mat)) {
        seenFoliageMaterials.add(mat);
        foliageBindings.push({ material: mat, bucket: foliageBucket });
      }
      if (inFoliage && mat.alphaTest > 0) {
        mat.side = THREE.DoubleSide;
      }
    }

    // Selective directional shadows: architectural structures & trees cast shadows; flat terrain/gravel only receives
    const combinedNames = `${parentName} ${name}`;
    const isFlatGroundOrDetail =
      combinedNames.includes('Plinth') ||
      combinedNames.includes('Terrain') ||
      combinedNames.includes('Ground') ||
      combinedNames.includes('Gravel') ||
      combinedNames.includes('Karesansui') ||
      combinedNames.includes('Stepping') ||
      combinedNames.includes('Tobi') ||
      combinedNames.includes('Pebble') ||
      combinedNames.includes('Moss') ||
      combinedNames.includes('Basin');

    obj.castShadow = !isFlatGroundOrDetail;
    obj.receiveShadow = true;

    // Collect far-corner tiny foliage/detail meshes for Smart Indoor LOD culling (>14m from interior player)
    if (
      !inDynamic &&
      !isInsideAnyProp(obj) &&
      !combinedNames.includes('Japan_Arch_Bridge') &&
      !combinedNames.includes('Bridge') &&
      !combinedNames.includes('Plinth') &&
      !combinedNames.includes('Terrain') &&
      !combinedNames.includes('Ground') &&
      !combinedNames.includes('Stair') &&
      !combinedNames.includes('Terrace')
    ) {
      const geom = obj.geometry;
      if (geom) {
        if (!geom.boundingBox) geom.computeBoundingBox();
        if (geom.boundingBox && !geom.boundingBox.isEmpty()) {
          SCRATCH_CULL_BOX.copy(geom.boundingBox).applyMatrix4(obj.matrixWorld);
          SCRATCH_CULL_BOX.getCenter(SCRATCH_CULL_CENTER);
          const spanX = SCRATCH_CULL_BOX.max.x - SCRATCH_CULL_BOX.min.x;
          const spanZ = SCRATCH_CULL_BOX.max.z - SCRATCH_CULL_BOX.min.z;
          // Exclude large architectural slabs while including perimeter trees, bamboo, shrubs & distant boulders
          if (inFoliage || (spanX < 4.5 && spanZ < 4.5)) {
            farDetailCullables.push({
              mesh: obj,
              cx: SCRATCH_CULL_CENTER.x,
              cy: SCRATCH_CULL_CENTER.y,
              cz: SCRATCH_CULL_CENTER.z,
              culled: false,
            });
          }
        }
      }
    }
  });

  // Dispose replaced MeshPhysicalMaterial wrappers
  for (const oldMat of replacedPhysicalMaterials) {
    oldMat.dispose();
  }
  replacedPhysicalMaterials.clear();

  // Bind custom Koi Pond & Onsen animated water shaders
  const koiPondWaterMesh = findNamedMesh(japanWaterGroup ?? undefined, root, 'Japan_Koi_Pond_Water');
  const koiPondWater = createKoiPondWaterMaterial();
  if (koiPondWaterMesh) {
    koiPondWaterMesh.material = koiPondWater.material;
    koiPondWaterMesh.castShadow = false;
    koiPondWaterMesh.receiveShadow = false;
    koiPondWaterMesh.renderOrder = 2;
  }

  const onsenWaterMesh = findNamedMesh(japanWaterGroup ?? undefined, root, 'Japan_Onsen_Water');
  const onsenWater = createOnsenWaterMaterial();
  if (onsenWaterMesh) {
    onsenWaterMesh.material = onsenWater.material;
    onsenWaterMesh.castShadow = false;
    onsenWaterMesh.receiveShadow = false;
    onsenWaterMesh.renderOrder = 2;
  }

  // 1-draw-call lantern glow halos & ground light pools (0 extra PointLights!)
  const glowHalos = createJapanGlowHalos();
  root.add(glowHalos.mesh);

  // GPU Onsen Steam Plume (28 mobile / 44 desktop)
  const onsenSteam = createOnsenSteamPlume(preferMobile);
  root.add(onsenSteam.points);

  // 1-draw-call Crane Burst Sparkle Points (deferred mount until first collect to avoid eager boot shader compile)
  const craneBurst = createCraneBurstSystem();
  let craneBurstMounted = false;

  // Optional tiny meshes hidden only in wide isometric diorama (100% visible in 3P/cutaway)
  const vendingGlassMesh = findNamedMesh(props.Prop_Vending_Machine, root, 'Vending_Showcase_Glass');
  const onsenGlowMesh = findNamedMesh(japanEmissiveGroup ?? undefined, root, 'Emissive_JP_Onsen_Glow');

  // Resolve 5 Swimming Koi (`Koi_Fish_0..4`)
  const koiConfigs: KoiOrbitConfig[] = [];
  for (let i = 0; i < 5; i++) {
    const node = findExactPivotNode(japanDynamicGroup ?? undefined, root, `Koi_Fish_${i}`);
    if (!node) continue;
    let parentInv: THREE.Matrix4 | null = null;
    if (node.parent && node.parent !== root) {
      node.parent.updateMatrixWorld(true);
      const pe = node.parent.matrixWorld.elements;
      const isIdentity =
        pe[12] === 0 &&
        pe[13] === 0 &&
        pe[14] === 0 &&
        pe[0] === 1 &&
        pe[5] === 1 &&
        pe[10] === 1;
      if (!isIdentity) {
        parentInv = node.parent.matrixWorld.clone().invert();
      }
    }
    node.rotation.order = 'YXZ';
    koiConfigs.push({
      node,
      parentInv,
      phaseOffset: (i / 5) * Math.PI * 2,
      speed: 0.34 + i * 0.045,
      rxScale: 0.56 + (i % 3) * 0.19,
      rzScale: 0.62 + ((i + 1) % 3) * 0.16,
      figureEightMix: i % 2 === 0 ? 0.32 : 0.14,
      baseY: KOI_POND_CENTER_Y - 0.015 * (i % 3),
      swimWiggleFreq: 7.2 + i * 0.7,
    });
  }

  // Resolve `Shishi_Arm_Pivot` and auto-detect its horizontal bamboo length axis
  const shishiArmPivot = findExactPivotNode(
    props.Prop_Shishi_Odoshi,
    root,
    'Shishi_Arm_Pivot',
  );
  let shishiTipAxis: 'x' | 'z' = 'x';
  let shishiBaseRotX = 0;
  let shishiBaseRotZ = 0;
  if (shishiArmPivot) {
    shishiBaseRotX = shishiArmPivot.rotation.x;
    shishiBaseRotZ = shishiArmPivot.rotation.z;
    let maxSpanX = 0;
    let maxSpanZ = 0;
    shishiArmPivot.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry) {
        if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
        const bb = obj.geometry.boundingBox;
        if (bb && !bb.isEmpty()) {
          maxSpanX = Math.max(maxSpanX, bb.max.x - bb.min.x);
          maxSpanZ = Math.max(maxSpanZ, bb.max.z - bb.min.z);
        }
      }
    });
    if (maxSpanX > 0 || maxSpanZ > 0) {
      shishiTipAxis = maxSpanZ >= maxSpanX ? 'x' : 'z';
    }
  }

  // Resolve `Shrine_Suzu_Pivot`
  const suzuPivot = findExactPivotNode(
    props.Prop_Inari_Shrine,
    root,
    'Shrine_Suzu_Pivot',
  );
  const suzuBaseRotX = suzuPivot ? suzuPivot.rotation.x : 0;
  const suzuBaseRotZ = suzuPivot ? suzuPivot.rotation.z : 0;

  // Resolve 8 Collectible Origami Cranes (`Collectible_Crane_0..7`)
  const craneEntries: CraneEntry[] = [];
  const resolvedCranePositions: [number, number, number][] = DEFAULT_CRANE_POSITIONS.map(
    (p) => [p[0], p[1], p[2]],
  );
  const worldScratch = new THREE.Vector3();

  for (let i = 0; i < 8; i++) {
    const node = findExactPivotNode(
      japanDynamicGroup ?? undefined,
      root,
      `Collectible_Crane_${i}`,
    );
    if (!node) continue;
    node.getWorldPosition(worldScratch);
    if (Number.isFinite(worldScratch.x) && Number.isFinite(worldScratch.z)) {
      resolvedCranePositions[i] = [worldScratch.x, worldScratch.y, worldScratch.z];
    }
    node.rotation.order = 'YXZ';
    craneEntries.push({
      index: i,
      node,
      baseY: node.position.y,
      baseRotY: node.rotation.y,
      baseScaleX: node.scale.x || 1,
      baseScaleY: node.scale.y || 1,
      baseScaleZ: node.scale.z || 1,
      collectProgress: 0,
    });
  }

  // Animation state (zero per-frame heap allocations)
  const collectedMask = new Uint8Array(8);
  let initialized = false;
  let lastRawTime = 0;
  let motionTime = 0;
  let steamMotionTime = 0;
  let shishiTimer = 0;
  let suzuSwingEnergy = 0;
  let suzuSwingPhase = 0;
  let burstActive = false;
  let burstProgress = 0;
  let effectiveLanternDrive = 1;
  let effectiveMatsuriBoost = 0;
  let effectiveOnsenSteam = 1;
  let lastSeasonTint = -999;
  let lastSinglePass: boolean | null = null;
  let lastIsMobile: boolean | null = null;
  let wasIndoorCulled = false;

  const triggerSuzuBell = (): void => {
    suzuSwingEnergy = 1.0;
    suzuSwingPhase = 0.04;
  };

  const triggerShishiClack = (): void => {
    // Jump directly to the tip-down strike phase inside the 9s cycle
    shishiTimer = SHISHI_FILL_SECONDS;
  };

  const triggerCraneBurst = (index: number): void => {
    const safeIdx = Math.max(0, Math.min(7, Math.floor(index)));
    const pos = resolvedCranePositions[safeIdx] ?? DEFAULT_CRANE_POSITIONS[0]!;
    if (!craneBurstMounted) {
      root.add(craneBurst.points);
      craneBurstMounted = true;
    }
    craneBurst.points.position.set(pos[0], pos[1], pos[2]);
    burstProgress = 0.0001;
    burstActive = true;
    craneBurst.uniforms.uProgress.value = burstProgress;
    craneBurst.points.visible = true;
  };

  const update = (params: JapanWorldFrameParams): void => {
    let stepDt = 0;
    if (!initialized) {
      initialized = true;
      lastRawTime = params.time;
      motionTime = params.time;
      steamMotionTime = params.time;
      effectiveLanternDrive = params.lanternsLit ? 1 : 0;
      effectiveMatsuriBoost = params.matsuriFestival ? 1 : 0;
      effectiveOnsenSteam = params.onsenSteaming ? 1 : 0;
      if (params.dt > 0) {
        stepDt = Math.min(params.dt, 0.1);
      }
    } else {
      const rawStep = params.dt > 0 ? params.dt : Math.max(0, params.time - lastRawTime);
      stepDt = Math.min(Math.max(rawStep, 0), 0.1);
      lastRawTime = params.time;
    }

    const motionScale = params.reducedMotion ? 0.15 : 1.0;
    motionTime += stepDt * motionScale;

    const dayFactor = clamp01(params.dayFactor);
    const seasonWrapped = wrapSeason(params.seasonValue);
    const winterWeight =
      seasonWrapped < 2.0
        ? 0.0
        : seasonWrapped <= 3.0
          ? smoothstep(2.15, 2.95, seasonWrapped)
          : 1.0 - smoothstep(3.05, 3.88, seasonWrapped);
    const autumnWeight =
      seasonWrapped >= 1.0 && seasonWrapped <= 3.0
        ? 1.0 - Math.min(1.0, Math.abs(seasonWrapped - 2.0))
        : 0.0;

    // 1. Smart Indoor LOD Culling (strictly inside Nordic cabin) + Wide Isometric Tiny-Submesh LOD (-7 calls)
    const hideTinyInWideDiorama = params.viewMode === 'isometric';
    for (let i = 0; i < koiConfigs.length; i++) {
      const kNode = koiConfigs[i]!.node;
      if (kNode.visible === hideTinyInWideDiorama) {
        kNode.visible = !hideTinyInWideDiorama;
      }
    }
    if (suzuPivot && suzuPivot.visible === hideTinyInWideDiorama) {
      suzuPivot.visible = !hideTinyInWideDiorama;
    }
    if (shishiArmPivot && shishiArmPivot.visible === hideTinyInWideDiorama) {
      shishiArmPivot.visible = !hideTinyInWideDiorama;
    }
    if (vendingGlassMesh && vendingGlassMesh.visible === hideTinyInWideDiorama) {
      vendingGlassMesh.visible = !hideTinyInWideDiorama;
    }
    if (onsenGlowMesh && onsenGlowMesh.visible === hideTinyInWideDiorama) {
      onsenGlowMesh.visible = !hideTinyInWideDiorama;
    }

    const playerStrictlyInside =
      params.viewMode === 'interior' &&
      Math.abs(params.playerPos[0]) < 4.5 &&
      params.playerPos[2] > -3.4 &&
      params.playerPos[2] < 2.2;

    if (playerStrictlyInside) {
      wasIndoorCulled = true;
      const px = params.playerPos[0];
      const py = params.playerPos[1];
      const pz = params.playerPos[2];
      for (let i = 0; i < farDetailCullables.length; i++) {
        const item = farDetailCullables[i]!;
        const dx = item.cx - px;
        const dy = item.cy - py;
        const dz = item.cz - pz;
        const shouldCull = dx * dx + dy * dy + dz * dz > INDOOR_LOD_CULL_DIST_SQ;
        if (item.culled !== shouldCull) {
          item.culled = shouldCull;
          item.mesh.visible = !shouldCull;
        }
      }
    } else if (wasIndoorCulled) {
      wasIndoorCulled = false;
      for (let i = 0; i < farDetailCullables.length; i++) {
        const item = farDetailCullables[i]!;
        if (item.culled) {
          item.culled = false;
          item.mesh.visible = true;
        }
      }
    }

    // 2. Smooth lighting / festival / steam state damping
    const targetLantern = params.lanternsLit ? 1.0 : 0.0;
    const targetMatsuri = params.matsuriFestival ? 1.0 : 0.0;
    const targetSteam = params.onsenSteaming ? 1.0 : 0.0;
    if (stepDt > 0) {
      const damp = 1 - Math.exp(-stepDt * 5.0);
      effectiveLanternDrive += (targetLantern - effectiveLanternDrive) * damp;
      effectiveMatsuriBoost += (targetMatsuri - effectiveMatsuriBoost) * damp;
      effectiveOnsenSteam += (targetSteam - effectiveOnsenSteam) * damp;
    } else {
      effectiveLanternDrive = targetLantern;
      effectiveMatsuriBoost = targetMatsuri;
      effectiveOnsenSteam = targetSteam;
    }

    // Brighter lantern halos & pools at night + during Matsuri Lantern Festival
    const nightBoost = 1.0 - 0.72 * dayFactor;
    const lanternDrive = effectiveLanternDrive * nightBoost;
    const vendingDrive = 0.24 + 0.86 * (1.0 - dayFactor);

    glowHalos.uniforms.uTime.value = motionTime;
    glowHalos.uniforms.uLanternDrive.value = lanternDrive;
    glowHalos.uniforms.uVendingDrive.value = vendingDrive;
    glowHalos.uniforms.uMatsuriBoost.value = effectiveMatsuriBoost;
    glowHalos.uniforms.uReducedMotion.value = params.reducedMotion ? 1.0 : 0.0;
    glowHalos.mesh.visible = lanternDrive > 0.004 || vendingDrive > 0.004;

    // 3. Sync GLB emissive materials (with singlePass AgX toneMapped parity)
    const singlePassChanged = lastSinglePass !== params.singlePass;
    lastSinglePass = params.singlePass;
    const hdrScale = params.singlePass ? 0.92 : 1.75;

    for (let i = 0; i < emissiveBindings.length; i++) {
      const b = emissiveBindings[i]!;
      const hasEmissiveMap = b.material.emissiveMap !== null;
      if (singlePassChanged) {
        // Textured emissive surfaces (Vending Showcase & Washi Chochin) ALWAYS stay AgX tone-mapped
        // so colorful drink cans, ¥ prices, hot/cold badges & sumi-e ink never clip to white bloom.
        b.material.toneMapped = hasEmissiveMap ? true : params.singlePass;
      }
      if (hasEmissiveMap) {
        const texturedNight = 0.65 + 0.55 * (1.0 - dayFactor);
        const texturedCap = params.singlePass ? 1.05 : 1.28;
        if (b.bucket === 'vending') {
          b.material.emissiveIntensity = Math.min(texturedCap, texturedNight * 1.12);
        } else {
          const lanternBoost = effectiveLanternDrive * (1.0 + 0.22 * effectiveMatsuriBoost);
          b.material.emissiveIntensity = Math.min(texturedCap, Math.max(0.28, lanternBoost * texturedNight * 1.15));
        }
        continue;
      }
      if (b.bucket === 'lantern') {
        const drive =
          effectiveLanternDrive *
          (0.28 + 0.85 * (1.0 - dayFactor)) *
          (1.0 + 0.35 * effectiveMatsuriBoost);
        b.material.emissiveIntensity = b.baseIntensity * drive * hdrScale;
      } else if (b.bucket === 'vending') {
        const drive = 0.55 + 0.65 * (1.0 - dayFactor);
        b.material.emissiveIntensity = b.baseIntensity * drive * (params.singlePass ? 0.88 : 1.35);
      } else if (b.bucket === 'onsen') {
        const pulse = 0.88 + 0.12 * Math.sin(motionTime * 1.4);
        b.material.emissiveIntensity =
          b.baseIntensity * effectiveOnsenSteam * pulse * (0.55 + 0.65 * (1.0 - dayFactor)) * hdrScale;
      } else {
        // Golden collectible crane shimmer
        const shimmer = 0.82 + 0.18 * Math.sin(motionTime * 2.6);
        b.material.emissiveIntensity = b.baseIntensity * shimmer * (params.singlePass ? 0.95 : 1.45);
      }
    }

    // 4. Water shaders (Koi Pond & Onsen)
    koiPondWater.uniforms.uTime.value = motionTime;
    koiPondWater.uniforms.uDayFactor.value = dayFactor;
    koiPondWater.uniforms.uWinterWeight.value = winterWeight;
    koiPondWater.uniforms.uLanternDrive.value = effectiveLanternDrive * (0.4 + 0.75 * (1.0 - dayFactor));
    koiPondWater.uniforms.uMatsuriBoost.value = effectiveMatsuriBoost;
    koiPondWater.uniforms.uReducedMotion.value = params.reducedMotion ? 1.0 : 0.0;

    onsenWater.uniforms.uTime.value = motionTime;
    onsenWater.uniforms.uDayFactor.value = dayFactor;
    onsenWater.uniforms.uWinterWeight.value = winterWeight;
    onsenWater.uniforms.uOnsenSteaming.value = effectiveOnsenSteam;
    onsenWater.uniforms.uReducedMotion.value = params.reducedMotion ? 1.0 : 0.0;

    // 5. Onsen GPU Steam Plume (28 mobile / 44 desktop; paused when strictly indoors)
    if (lastIsMobile !== params.isMobile) {
      lastIsMobile = params.isMobile;
      onsenSteam.geometry.setDrawRange(
        0,
        params.isMobile ? ONSEN_STEAM_MOBILE_COUNT : ONSEN_STEAM_DESKTOP_COUNT,
      );
    }
    if (!playerStrictlyInside) {
      steamMotionTime += stepDt * motionScale;
    }
    const steamBoost = 1.0 + 0.45 * winterWeight + 0.20 * autumnWeight;
    onsenSteam.uniforms.uMotionTime.value = steamMotionTime;
    onsenSteam.uniforms.uDayFactor.value = dayFactor;
    onsenSteam.uniforms.uWinterWeight.value = winterWeight;
    onsenSteam.uniforms.uSteamBoost.value = steamBoost;
    onsenSteam.uniforms.uOnsenSteaming.value = effectiveOnsenSteam;
    onsenSteam.uniforms.uReducedMotion.value = params.reducedMotion ? 1.0 : 0.0;
    onsenSteam.uniforms.uPixelRatio.value =
      typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
    onsenSteam.points.visible = effectiveOnsenSteam > 0.004;

    // 6. Seasonal Sakura / Maple foliage tinting (dirty-checked)
    if (Math.abs(seasonWrapped - lastSeasonTint) > 0.002) {
      lastSeasonTint = seasonWrapped;
      for (let i = 0; i < foliageBindings.length; i++) {
        const fb = foliageBindings[i]!;
        if (fb.bucket === 'sakura') {
          evalSeasonColorInto(
            seasonWrapped,
            SAKURA_SPRING,
            SAKURA_SUMMER,
            SAKURA_AUTUMN,
            SAKURA_WINTER,
            SCRATCH_FOLIAGE_COLOR,
          );
        } else if (fb.bucket === 'maple') {
          evalSeasonColorInto(
            seasonWrapped,
            MAPLE_SPRING,
            MAPLE_SUMMER,
            MAPLE_AUTUMN,
            MAPLE_WINTER,
            SCRATCH_FOLIAGE_COLOR,
          );
        } else if (fb.bucket === 'bamboo') {
          evalSeasonColorInto(
            seasonWrapped,
            BAMBOO_SPRING,
            BAMBOO_SUMMER,
            BAMBOO_AUTUMN,
            BAMBOO_WINTER,
            SCRATCH_FOLIAGE_COLOR,
          );
        } else {
          evalSeasonColorInto(
            seasonWrapped,
            PINE_SPRING,
            PINE_SUMMER,
            PINE_AUTUMN,
            PINE_WINTER,
            SCRATCH_FOLIAGE_COLOR,
          );
        }
        fb.material.color.copy(SCRATCH_FOLIAGE_COLOR);
      }
    }

    // 7. Shishi-odoshi periodic 9s tip + damped bounce
    if (shishiArmPivot) {
      shishiTimer = (shishiTimer + stepDt) % SHISHI_CYCLE_SECONDS;
      let tipAngle = 0;
      if (shishiTimer < SHISHI_FILL_SECONDS) {
        // Gradual water-fill lean forward
        const fillT = shishiTimer / SHISHI_FILL_SECONDS;
        tipAngle = -0.18 + fillT * 0.34;
      } else {
        // Rapid tip down + strike + realistic damped rebound
        const clackElapsed = shishiTimer - SHISHI_FILL_SECONDS;
        const clackDur = SHISHI_CYCLE_SECONDS - SHISHI_FILL_SECONDS;
        const u = clamp01(clackElapsed / clackDur);
        if (u < 0.20) {
          const k = u / 0.20;
          tipAngle = 0.16 + 0.44 * (k * k); // fast tip to 0.60 rad
        } else if (u < 0.45) {
          const k = (u - 0.20) / 0.25;
          tipAngle = 0.60 - 0.84 * Math.sin(k * Math.PI * 0.5); // swing back to -0.24 rad
        } else {
          // Damped bamboo rest bounce against support stone
          const k = (u - 0.45) / 0.55;
          const dampBounce = Math.exp(-k * 5.2) * Math.sin(k * Math.PI * 3.5) * 0.14;
          tipAngle = -0.24 + (k * 0.06) + dampBounce;
        }
      }
      if (shishiTipAxis === 'x') {
        shishiArmPivot.rotation.x = shishiBaseRotX + tipAngle;
      } else {
        shishiArmPivot.rotation.z = shishiBaseRotZ + tipAngle;
      }
    }

    // 8. Shrine Suzu Bell damped pendulum oscillation
    if (suzuPivot && suzuSwingEnergy > 0.001) {
      suzuSwingPhase += stepDt;
      suzuSwingEnergy *= Math.exp(-stepDt * 2.35);
      const swayX = suzuSwingEnergy * 0.42 * Math.sin(suzuSwingPhase * 11.5);
      const swayZ = suzuSwingEnergy * 0.14 * Math.cos(suzuSwingPhase * 8.4);
      suzuPivot.rotation.x = suzuBaseRotX + swayX;
      suzuPivot.rotation.z = suzuBaseRotZ + swayZ;
      if (suzuSwingEnergy <= 0.001) {
        suzuSwingEnergy = 0;
        suzuPivot.rotation.x = suzuBaseRotX;
        suzuPivot.rotation.z = suzuBaseRotZ;
      }
    }

    // 9. Crane collect state + sparkle burst (update collected mask with 0 allocations)
    collectedMask.fill(0);
    for (let i = 0; i < params.collectedCranes.length; i++) {
      const idx = params.collectedCranes[i]!;
      if (idx >= 0 && idx < 8) {
        collectedMask[idx] = 1;
      }
    }

    if (burstActive) {
      burstProgress += stepDt / 0.85;
      if (burstProgress >= 1.0) {
        burstActive = false;
        burstProgress = 0;
        craneBurst.points.visible = false;
      } else {
        craneBurst.uniforms.uProgress.value = burstProgress;
        craneBurst.uniforms.uPixelRatio.value =
          typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
      }
    }

    // Pause Koi & idle Crane hover/spin when strictly inside cabin
    if (!playerStrictlyInside) {
      // 10. 5 Swimming Koi on smooth figure-8 / elliptical paths
      for (let i = 0; i < koiConfigs.length; i++) {
        const k = koiConfigs[i]!;
        const theta = motionTime * k.speed + k.phaseOffset;
        const rx = KOI_POND_RX * k.rxScale;
        const rz = KOI_POND_RZ * k.rzScale;
        const mix8 = k.figureEightMix;

        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        const sin2T = Math.sin(theta * 2.0);
        const cos2T = Math.cos(theta * 2.0);

        const wx = KOI_POND_CENTER_X + rx * sinT;
        const wz = KOI_POND_CENTER_Z + rz * ((1.0 - mix8) * cosT + mix8 * sin2T);
        const wy = k.baseY + Math.sin(motionTime * 1.4 + k.phaseOffset) * 0.012;

        // Analytic tangent velocity for smooth heading
        const vx = rx * cosT;
        const vz = rz * (-(1.0 - mix8) * sinT + mix8 * 2.0 * cos2T);
        const yaw = Math.atan2(vx, vz);
        const swimWiggle = Math.sin(motionTime * k.swimWiggleFreq + k.phaseOffset) * 0.14;

        if (k.parentInv) {
          SCRATCH_KOI_WORLD.set(wx, wy, wz).applyMatrix4(k.parentInv);
          k.node.position.copy(SCRATCH_KOI_WORLD);
        } else {
          k.node.position.set(wx, wy, wz);
        }
        k.node.rotation.y = yaw + swimWiggle;
        k.node.rotation.z = swimWiggle * 0.35;
      }
    }

    // 11. Collectible Origami Cranes (hover/spin when uncollected, scale-pop & hide when collected)
    for (let i = 0; i < craneEntries.length; i++) {
      const c = craneEntries[i]!;
      const isCollected = collectedMask[c.index] === 1;

      if (isCollected) {
        if (c.collectProgress < 1.0) {
          c.collectProgress = Math.min(1.0, c.collectProgress + (stepDt > 0 ? stepDt / 0.34 : 1.0));
          const p = c.collectProgress;
          const popScale =
            p < 0.30
              ? 1.0 + 0.38 * Math.sin((p / 0.30) * Math.PI * 0.5)
              : 1.38 * (1.0 - (p - 0.30) / 0.70);
          const safeScale = Math.max(0.0001, popScale);
          c.node.scale.set(
            c.baseScaleX * safeScale,
            c.baseScaleY * safeScale,
            c.baseScaleZ * safeScale,
          );
          c.node.position.y = c.baseY + p * 0.35;
          c.node.rotation.y += stepDt * 9.5;
          c.node.visible = c.collectProgress < 1.0;
        } else {
          c.node.visible = false;
        }
      } else {
        c.collectProgress = 0;
        c.node.visible = !(hideTinyInWideDiorama && c.index >= 4);
        c.node.scale.set(c.baseScaleX, c.baseScaleY, c.baseScaleZ);
        if (!playerStrictlyInside) {
          c.node.position.y =
            c.baseY + Math.sin(motionTime * 2.15 + c.index * 0.92) * 0.085;
          c.node.rotation.y = c.baseRotY + motionTime * 1.15 + c.index * 0.78;
          c.node.rotation.z = Math.sin(motionTime * 1.7 + c.index * 1.1) * 0.08;
        }
      }
    }
  };

  const dispose = (): void => {
    const disposedGeometries = new Set<THREE.BufferGeometry>();
    const disposedMaterials = new Set<THREE.Material>();
    const disposedTextures = new Set<THREE.Texture>();

    root.remove(glowHalos.mesh);
    root.remove(onsenSteam.points);
    root.remove(craneBurst.points);

    glowHalos.dispose();
    koiPondWater.material.dispose();
    onsenWater.material.dispose();
    onsenSteam.geometry.dispose();
    onsenSteam.material.dispose();
    craneBurst.geometry.dispose();
    craneBurst.material.dispose();

    root.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (child.geometry && !disposedGeometries.has(child.geometry)) {
        disposedGeometries.add(child.geometry);
        child.geometry.dispose();
      }
      for (const mat of getMaterials(child.material)) {
        disposeMaterialAndTextures(mat, disposedMaterials, disposedTextures);
      }
    });
  };

  return {
    root,
    assetVariant,
    props,
    floorColliderMeshes,
    blockerColliderMeshes,
    cranePositions: resolvedCranePositions,
    triggerSuzuBell,
    triggerShishiClack,
    triggerCraneBurst,
    update,
    dispose,
  };
}
