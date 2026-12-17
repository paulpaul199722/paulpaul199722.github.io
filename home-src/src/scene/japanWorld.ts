import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {
  JAPAN_MICRO_DETAIL_FRAGMENT_SNIPPET,
  JAPAN_MICRO_DETAIL_GLSL_HELPERS,
} from './japanMicroDetail';
import {
  createJapanMicroVfx,
  type JapanMicroVfxUpdateOptions,
} from './japanMicroVfx';
import {
  createVendingDisplayController,
  type VendingDisplayController,
} from './vendingCanvas';
import {
  getSanctuaryPoiByNodeName,
  isSanctuaryPoiId,
  SANCTUARY_POIS_BY_ID,
  type SanctuaryPoiId,
} from './japanContract';
import {
  CINEMA_CHAPTER_ORDER,
  evaluateTimePhaseAtmosphere,
  wrapTimePhase,
  type CinemaChapterId,
} from '../state/cabinStore';

export type JapanPropName =
  | 'Prop_Torii_Gate'
  | 'Prop_Vending_Machine'
  | 'Prop_Jizo_Shrine'
  | 'Prop_Tea_Pavilion'
  | 'Prop_Shishi_Odoshi'
  | 'Prop_Inari_Shrine'
  | 'Prop_Ema_Board'
  | 'Prop_Onsen_Pool';

export interface JapanBlenderCameraAnchor {
  readonly index: number;
  readonly chapterId: CinemaChapterId;
  readonly cameraNode: string;
  readonly targetNode: string;
  readonly pos: readonly [number, number, number];
  readonly target: readonly [number, number, number];
  readonly fov: number;
  readonly userData: Readonly<Record<string, unknown>>;
}

export interface JapanBlenderPoiAnchor {
  readonly poiId: SanctuaryPoiId;
  readonly nodeName: string;
  readonly chapterId: CinemaChapterId;
  readonly center: readonly [number, number, number];
  readonly position: readonly [number, number, number];
  readonly halfExtents: readonly [number, number, number];
  readonly fov: number;
  readonly userData: Readonly<Record<string, unknown>>;
}

export interface JapanBlenderAnchorNode {
  readonly name: string;
  readonly position: readonly [number, number, number];
  readonly userData: Readonly<Record<string, unknown>>;
}

export interface JapanBlenderAnchors {
  readonly hydrated: boolean;
  readonly groupName: 'Japan_Cameras_POIs';
  readonly cameras: Readonly<Partial<Record<CinemaChapterId, JapanBlenderCameraAnchor>>>;
  readonly cameraList: readonly JapanBlenderCameraAnchor[];
  readonly pois: Readonly<Partial<Record<SanctuaryPoiId, JapanBlenderPoiAnchor>>>;
  readonly poiList: readonly JapanBlenderPoiAnchor[];
  readonly nodes: Readonly<Record<string, JapanBlenderAnchorNode>>;
}

export interface JapanWorldFrameParams {
  readonly time: number;
  readonly dt: number;
  readonly seasonValue: number;
  readonly dayFactor: number;
  readonly timePhase?: number;
  readonly lanternsLit: boolean;
  readonly onsenSteaming: boolean;
  readonly matsuriFestival: boolean;
  readonly collectedCranes?: readonly number[];
  readonly playerPos: readonly [number, number, number];
  readonly viewMode: 'isometric' | 'cutaway' | 'interior';
  readonly isMobile: boolean;
  readonly singlePass: boolean;
  readonly reducedMotion: boolean;
  readonly skyMistColor?: THREE.Color | null;
  readonly cameraPos?: readonly [number, number, number];
  readonly activeDrinkIndex?: number;
  readonly vendingDrinkIndex?: number;
  readonly isIdle?: boolean;
}

export interface LoadedJapanWorld {
  readonly root: THREE.Group;
  readonly assetVariant: 'mobile' | 'desktop';
  readonly lightmapVariant: 'mobile-webp' | 'webp' | 'none';
  readonly hasLightmap: boolean;
  readonly props: Partial<Record<JapanPropName, THREE.Object3D>>;
  readonly floorColliderMeshes: readonly THREE.Mesh[];
  readonly blockerColliderMeshes: readonly THREE.Mesh[];
  readonly cranePositions: readonly [number, number, number][];
  readonly blenderAnchors: JapanBlenderAnchors;
  readonly hasFurinPivot: boolean;
  readonly hasUkibunePivot: boolean;
  readonly hasLiveVendingDisplay: boolean;
  triggerToriiLanternWave(): void;
  triggerFurinChime(): void;
  triggerShishiClack(): void;
  triggerSuzuBell(): void;
  triggerOnsenSurge(): void;
  selectVendingDrink(index: number): void;
  triggerCraneBurst(index: number): void;
  update(params: JapanWorldFrameParams): void;
  dispose(): void;
}

export type JapanWorldController = LoadedJapanWorld;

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

const SHISHI_CYCLE_SECONDS = 9.0;
const SHISHI_FILL_SECONDS = 7.45;
const LANTERN_WAVE_STEP_SEC = 0.065; // Exact 65ms cascade per lantern across 15 glowing fixtures
const LANTERN_WAVE_DURATION_SEC = LANTERN_WAVE_STEP_SEC * 15 + 1.65;
const FURIN_RING_DURATION_SEC = 5.0;
const FURIN_RING_AMP_RAD = 0.24;
const CHOCHIN_PULSE_DURATION_SEC = 2.4;
const KOI_SURGE_DURATION_SEC = 4.0;
const ONSEN_SURGE_DURATION_SEC = 4.5;
const ONSEN_TRAY_BOUNCE_AMP_M = 0.036;
const VENDING_PULSE_DURATION_SEC = 0.85;
const SHRINE_PULSE_DURATION_SEC = 2.2;
const INDOOR_LOD_CULL_DIST_SQ = 14.0 * 14.0;
const ONSEN_CULL_HIDE_DIST_SQ = 20.0 * 20.0;
const ONSEN_CULL_SHOW_DIST_SQ = 19.0 * 19.0;
const WIDE_MICRO_VFX_HIDE_DIST_SQ = 20.5 * 20.5;
const WIDE_MICRO_VFX_SHOW_DIST_SQ = 19.2 * 19.2;

const NO_SHADOW_JAPAN_MATERIALS = new Set<string>([
  'Mat_JP_Moss_Ground',
  'Mat_JP_Gold_Brass',
  'Mat_JP_Lacquer_Semi',
  'Mat_JP_Sanctuary_Art',
  'Mat_JP_Detail_Atlas',
  'Mat_JP_Detail_Emissive',
  'Mat_JP_Granite_Dark',
]);

const NO_SHADOW_JAPAN_SUBSTRINGS: readonly string[] = [
  'Plinth',
  'Terrain',
  'Ground',
  'Gravel',
  'Karesansui',
  'Stepping',
  'Tobi',
  'Pebble',
  'Moss',
  'Basin',
  'CD_',
  'Detail_',
  'W2_',
  'Enrich_',
  'Ema_',
  'Shishi_',
  'Suzu_',
  'Jizo_',
  'Onsen_Pool',
  'Vending_Machine',
];

interface LanternGlowSpec {
  readonly pos: readonly [number, number, number];
  readonly groundY: number;
  readonly haloRadius: number;
  readonly poolRadius: number;
  readonly weight: number;
  readonly colorMix: number;
  readonly group: 0 | 1 | 2; // 0 = sanctuary lantern, 1 = vending showcase (24/7), 2 = onsen geothermal mist haze
}

// All 16 canonical Japanese lantern, shrine, Chochin, Jihanki & Onsen atmospheric glow coordinates
const JAPAN_LANTERN_GLOW_SPECS: readonly LanternGlowSpec[] = [
  // Torii Kasuga Stone Lanterns (L & R)
  { pos: [-6.4, 1.45, 12.8], groundY: 0.0, haloRadius: 0.92, poolRadius: 1.90, weight: 0.36, colorMix: 0.05, group: 0 },
  { pos: [-2.0, 1.45, 12.8], groundY: 0.0, haloRadius: 0.92, poolRadius: 1.90, weight: 0.36, colorMix: 0.05, group: 0 },
  // 8 Path Yukimi & Stone Lanterns
  { pos: [-1.2, 1.05, 9.4], groundY: 0.0, haloRadius: 0.78, poolRadius: 1.60, weight: 0.32, colorMix: 0.0, group: 0 },
  { pos: [6.4, 1.05, 8.8], groundY: 0.0, haloRadius: 0.78, poolRadius: 1.60, weight: 0.32, colorMix: 0.0, group: 0 },
  { pos: [9.2, 1.05, 0.6], groundY: 0.0, haloRadius: 0.78, poolRadius: 1.60, weight: 0.32, colorMix: 0.0, group: 0 },
  { pos: [11.0, 1.65, -8.8], groundY: 0.60, haloRadius: 0.80, poolRadius: 1.65, weight: 0.33, colorMix: 0.05, group: 0 },
  { pos: [13.4, 1.65, -8.8], groundY: 0.60, haloRadius: 0.80, poolRadius: 1.65, weight: 0.33, colorMix: 0.05, group: 0 },
  { pos: [-9.8, 1.05, 2.0], groundY: 0.0, haloRadius: 0.78, poolRadius: 1.60, weight: 0.32, colorMix: 0.0, group: 0 },
  { pos: [-10.4, 1.05, -7.8], groundY: 0.0, haloRadius: 0.78, poolRadius: 1.60, weight: 0.32, colorMix: 0.0, group: 0 },
  { pos: [-14.6, 1.05, -9.8], groundY: 0.0, haloRadius: 0.84, poolRadius: 1.75, weight: 0.34, colorMix: 0.12, group: 0 },
  // Retro Jihanki Vending Machine showcase glow (24/7 cool-warm nocturnal beacon)
  { pos: [3.4, 1.15, 10.6], groundY: 0.0, haloRadius: 1.15, poolRadius: 2.15, weight: 0.27, colorMix: 0.85, group: 1 },
  // Tea Pavilion Washi Chochin Paper Lantern (enriched warm amber halo gradient)
  { pos: [13.4, 2.35, 5.2], groundY: 0.32, haloRadius: 1.12, poolRadius: 2.15, weight: 0.41, colorMix: 0.36, group: 0 },
  // Inari Shrine Twin Lanterns
  { pos: [10.8, 2.10, -11.6], groundY: 0.60, haloRadius: 0.90, poolRadius: 1.85, weight: 0.36, colorMix: 0.25, group: 0 },
  { pos: [13.6, 2.10, -11.6], groundY: 0.60, haloRadius: 0.90, poolRadius: 1.85, weight: 0.36, colorMix: 0.25, group: 0 },
  // Jizo Shrine Lantern
  { pos: [-11.0, 1.10, 10.8], groundY: 0.0, haloRadius: 0.80, poolRadius: 1.60, weight: 0.32, colorMix: 0.10, group: 0 },
  // Onsen Rotenburo soft warm-mist twilight air scatter
  { pos: [-12.6, 0.52, -10.8], groundY: 0.22, haloRadius: 1.85, poolRadius: 0.0, weight: 0.24, colorMix: 0.42, group: 2 },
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
    combined.includes('Emissive_Japan') ||
    combined.includes('Emissive_Detail') ||
    combined.includes('Festoon') ||
    combined.includes('Grove_Lamp') ||
    combined.includes('Yukimi') ||
    combined.includes('Chozuya') ||
    matName.startsWith('Mat_JP_Emissive') ||
    matName === 'Mat_JP_Detail_Emissive'
  ) {
    return 'lantern';
  }
  return null;
}

function classifyFoliageBucket(
  mesh: THREE.Mesh,
  matName: string,
  inFoliageGroup: boolean,
): FoliageBucket | null {
  const lowerMat = matName.toLowerCase();
  if (
    lowerMat.includes('bark') ||
    lowerMat.includes('cedar') ||
    lowerMat.includes('timber') ||
    lowerMat.includes('wood') ||
    lowerMat.includes('trunk') ||
    lowerMat.includes('stalk') ||
    lowerMat.includes('culm') ||
    lowerMat.includes('pole') ||
    lowerMat.includes('dry') ||
    lowerMat.includes('fence') ||
    lowerMat.includes('stone') ||
    lowerMat.includes('granite') ||
    lowerMat.includes('kawara') ||
    lowerMat.includes('roof') ||
    lowerMat.includes('moss') ||
    lowerMat.includes('basalt') ||
    lowerMat.includes('gold') ||
    lowerMat.includes('vermilion') ||
    lowerMat.includes('lacquer') ||
    lowerMat.includes('cloth') ||
    lowerMat.includes('tatami') ||
    lowerMat.includes('hinoki') ||
    lowerMat.includes('soil') ||
    lowerMat.includes('atlas') ||
    lowerMat.includes('sanctuary_art')
  ) {
    return null;
  }
  const isFoliageNamedMat =
    inFoliageGroup ||
    lowerMat.includes('foliage') ||
    lowerMat.includes('leaf') ||
    lowerMat.includes('blossom');
  if (!isFoliageNamedMat) {
    return null;
  }
  if (lowerMat.includes('sakura') || lowerMat.includes('blossom')) return 'sakura';
  if (lowerMat.includes('maple') || lowerMat.includes('momiji')) return 'maple';
  if (lowerMat.includes('bamboo') || lowerMat.includes('take')) return 'bamboo';
  if (lowerMat.includes('pine') || lowerMat.includes('matsu')) return 'pine';

  const meshName = mesh.name || '';
  const parentName = mesh.parent?.name || '';
  const combined = `${parentName} ${meshName}`.toLowerCase();
  if (combined.includes('trunk') || combined.includes('bark') || combined.includes('stalk')) return null;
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
// 0. Master Look-Dev Cycles UV2 RGB Lightmap & Foliage Shaders (+0 WebGL Programs!)
// ---------------------------------------------------------------------------

interface SharedJapanLookdevUniforms {
  readonly uMotionTime: { value: number };
  readonly uDayFactor: { value: number };
  readonly uWinterWeight: { value: number };
  readonly uLanternDrive: { value: number };
  readonly uMatsuriBoost: { value: number };
  readonly uHasLightmap: { value: number };
  readonly uLanternBounceStrength: { value: number };
  readonly uSkyBounceColor: { value: THREE.Color };
  readonly uSkyBounceStrength: { value: number };
  readonly uRimColor: { value: THREE.Color };
  readonly uRimStrength: { value: number };
  readonly uMistColor: { value: THREE.Color };
  readonly uMistStrength: { value: number };
  readonly uReducedMotion: { value: number };
  readonly uChochinPulse: { value: number };
}

// Calibrated linear colors matching master_lighting_bible_1796998853127.jpg
// Night skylight bounce: deep velvety cobalt-blue twilight (linear vec3(0.28, 0.44, 0.78))
const NIGHT_JP_SKY_BOUNCE = new THREE.Color().setRGB(0.28, 0.44, 0.78);
const MIDNIGHT_JP_SKY_BOUNCE = new THREE.Color().setRGB(0.14, 0.25, 0.52);
const DAWN_JP_SKY_BOUNCE = new THREE.Color().setRGB(0.88, 0.72, 0.76);
const DUSK_JP_SKY_BOUNCE = new THREE.Color().setRGB(0.88, 0.52, 0.32);
// Seasonal daylight crisp warm ivory-sky bounce (linear RGB)
const DAY_JP_SKY_BOUNCE: readonly THREE.Color[] = [
  new THREE.Color().setRGB(0.90, 0.91, 0.88), // 0: Spring luminous ivory-sky
  new THREE.Color().setRGB(0.84, 0.90, 0.94), // 1: Summer crisp cerulean-ivory
  new THREE.Color().setRGB(0.94, 0.90, 0.82), // 2: Autumn warm golden ivory
  new THREE.Color().setRGB(0.88, 0.93, 0.98), // 3: Winter glacial ivory-blue
];
const DAY_JP_SKY_STRENGTH: readonly number[] = [0.80, 0.84, 0.78, 0.86];
const NIGHT_JP_SKY_STRENGTH = 0.18;

// Cool moonlit silver-blue grazing rim (linear vec3(0.55, 0.72, 1.0)) -> soft ivory daylight rim
const NIGHT_JP_RIM_COLOR = new THREE.Color().setRGB(0.55, 0.72, 1.0);
const MIDNIGHT_JP_RIM_COLOR = new THREE.Color().setRGB(0.46, 0.68, 1.0);
const DAWN_JP_RIM_COLOR = new THREE.Color().setRGB(0.98, 0.80, 0.74);
const DUSK_JP_RIM_COLOR = new THREE.Color().setRGB(1.0, 0.66, 0.42);
const DAY_JP_RIM_COLOR = new THREE.Color().setRGB(0.92, 0.94, 0.98);

// Fallback Kyoto valley mist color when scene.fog is not yet attached
const NIGHT_JP_MIST_FALLBACK = new THREE.Color('#27354d');
const DAY_JP_MIST_FALLBACK = new THREE.Color('#9ab2c8');

const SCRATCH_JP_SKY_A = new THREE.Color();
const SCRATCH_JP_SKY_B = new THREE.Color();
const SCRATCH_JP_MIST = new THREE.Color();
const SCRATCH_CAM_POS = new THREE.Vector3();

interface JapanMoodWeights {
  blueHour: number;
  midnight: number;
  dawn: number;
  noon: number;
  dusk: number;
}

const SCRATCH_JP_MOOD: JapanMoodWeights = {
  blueHour: 1,
  midnight: 0,
  dawn: 0,
  noon: 0,
  dusk: 0,
};

function computeJapanMoodWeightsInto(
  phase: number,
  target: JapanMoodWeights,
): JapanMoodWeights {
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

// Per-material surface flag presets: vec4(dampSheen, windSway, useLightmap, rimWeight)
const SURFACE_FLAGS_DETAIL_EMISSIVE = new THREE.Vector4(0.0, 0.0, 0.0, 0.0);
// Negative rimWeight (-1.0) activates the Tea Pavilion Washi Chochin warm amber gradient inside the exact same shader program (+0 programs!)
const SURFACE_FLAGS_CHOCHIN = new THREE.Vector4(0.0, 0.0, 0.0, -1.0);

function injectSafe(source: string, anchor: string, replacement: string): string {
  if (!source.includes(anchor)) {
    return source;
  }
  return source.replace(anchor, replacement);
}

function createFallbackLightmapTexture(): THREE.DataTexture {
  const tex = new THREE.DataTexture(
    new Uint8Array([255, 196, 0, 255]),
    1,
    1,
    THREE.RGBAFormat,
  );
  tex.name = 'Japan_Fallback_Lightmap_1x1';
  tex.channel = 1;
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = false;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function resolveJapanSurfaceFlags(
  matName: string,
  meshName: string,
  isDetailEmissive: boolean,
): THREE.Vector4 {
  if (isDetailEmissive) {
    return SURFACE_FLAGS_DETAIL_EMISSIVE.clone();
  }
  const lower = `${matName} ${meshName}`.toLowerCase();
  const hasFabricSway =
    lower.includes('sanctuary_art') ||
    lower.includes('noren') ||
    lower.includes('nobori');

  if (lower.includes('kawara') || lower.includes('roof')) {
    return new THREE.Vector4(0.48, 0.0, 1.0, 0.65);
  }
  if (lower.includes('granite') || lower.includes('basalt') || lower.includes('stone_mossy')) {
    return new THREE.Vector4(0.84, 0.0, 1.0, 1.0);
  }
  if (lower.includes('vermilion') || (lower.includes('lacquer') && !lower.includes('semi'))) {
    return new THREE.Vector4(0.72, 0.0, 1.0, 0.95);
  }
  if (lower.includes('cedar') || lower.includes('hinoki') || lower.includes('timber')) {
    return new THREE.Vector4(0.34, 0.0, 1.0, 0.85);
  }
  if (lower.includes('bamboo')) {
    return new THREE.Vector4(0.32, 0.0, 1.0, 0.82);
  }
  if (lower.includes('moss')) {
    return new THREE.Vector4(0.20, 0.0, 1.0, 0.52);
  }
  if (hasFabricSway) {
    return new THREE.Vector4(0.16, 1.0, 1.0, 0.62);
  }
  if (lower.includes('detail_atlas')) {
    return new THREE.Vector4(0.22, 0.0, 1.0, 0.68);
  }
  if (lower.includes('lacquer_semi')) {
    return new THREE.Vector4(0.62, 0.0, 1.0, 0.88);
  }
  if (lower.includes('stone_matte')) {
    return new THREE.Vector4(0.45, 0.0, 1.0, 0.78);
  }
  return new THREE.Vector4(0.30, 0.0, 1.0, 0.75);
}

/**
 * Shared Master Look-Dev Shader (`japan-master-lookdev-v1`) compiled into ONE SINGLE WebGL2
 * shader program across ALL opaque textured `Japan_Static` materials (+ `Mat_JP_Detail_Emissive`):
 *  - Cycles UV2 (`uv1` / `TEXCOORD_1`) 3-channel RGB lightmap:
 *      R = Contact & Architectural AO (`mix(0.20, 1.0, smoothstep(0.02, 0.96, lm.r))`)
 *      G = Twilight Blue-Hour / Daylight Sky Hemisphere Bounce
 *      B = Path-Traced 2350K Honey-Amber Lantern & Chochin GI (`pow(lm.b, 1.39)`) + Damp Specular Kiss
 *  - Cool Moonlit Silver-Blue Grazing Rim Light (blue-hour chiaroscuro silhouettes)
 *  - World-Space Altitude-Attenuated Kyoto Valley Mist (synced to `scene.fog.color`)
 *  - Top-Anchored Fabric Breeze Motion strictly on `Enrich_Tea_Noren`, `Enrich_Onsen_Noren`,
 *    and `Enrich_Shrine_Nobori` (scale-safe under `KHR_mesh_quantization`)
 *  - Upward-Normal Winter Frost-Snow Lift gated by Cycles sky openness (`uWinterWeight > 0.004`)
 */
function patchJapanMasterLookdevMaterial(
  mat: THREE.MeshStandardMaterial,
  activeLightmapTex: THREE.Texture,
  uniforms: SharedJapanLookdevUniforms,
  surfaceFlags: THREE.Vector4,
  isDetailEmissive: boolean,
): void {
  if (mat.userData.__japanLookdevPatched) return;
  mat.userData.__japanLookdevPatched = true;

  // Bind Cycles RGB lightmap on channel 1 (`uv1` / glTF `TEXCOORD_1`); neutralize Three's raw addition.
  mat.lightMap = activeLightmapTex;
  mat.lightMapIntensity = 0.0;

  if (mat.map) {
    mat.vertexColors = false;
    mat.side = THREE.FrontSide;
    mat.toneMapped = true;
    if (!isDetailEmissive) {
      // Unify ALL opaque textured Japan_Static materials with Mat_JP_Detail_Emissive into ONE shader program!
      mat.emissiveMap = mat.map;
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
      // Deepen damp Kyoto temple moss into velvety emerald instead of dusty chalky grey
      if (mat.name === 'Mat_JP_Moss_Ground') {
        mat.color.setHex(0xbfd4b4);
      }
    }
  } else {
    mat.side = THREE.FrontSide;
  }

  const surfaceFlagsUniform = { value: surfaceFlags };
  mat.customProgramCacheKey = () => 'japan-master-lookdev-v1';

  const prevOnBeforeCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevOnBeforeCompile) {
      prevOnBeforeCompile(shader, renderer);
    }

    shader.uniforms.uMotionTime = uniforms.uMotionTime;
    shader.uniforms.uDayFactor = uniforms.uDayFactor;
    shader.uniforms.uWinterWeight = uniforms.uWinterWeight;
    shader.uniforms.uLanternDrive = uniforms.uLanternDrive;
    shader.uniforms.uMatsuriBoost = uniforms.uMatsuriBoost;
    shader.uniforms.uHasLightmap = uniforms.uHasLightmap;
    shader.uniforms.uLanternBounceStrength = uniforms.uLanternBounceStrength;
    shader.uniforms.uSkyBounceColor = uniforms.uSkyBounceColor;
    shader.uniforms.uSkyBounceStrength = uniforms.uSkyBounceStrength;
    shader.uniforms.uRimColor = uniforms.uRimColor;
    shader.uniforms.uRimStrength = uniforms.uRimStrength;
    shader.uniforms.uMistColor = uniforms.uMistColor;
    shader.uniforms.uMistStrength = uniforms.uMistStrength;
    shader.uniforms.uReducedMotion = uniforms.uReducedMotion;
    shader.uniforms.uChochinPulse = uniforms.uChochinPulse;
    shader.uniforms.uSurfaceFlags = surfaceFlagsUniform;

    // --- Vertex Shader ---
    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uMotionTime;
uniform float uReducedMotion;
uniform vec4 uSurfaceFlags;

varying vec3 vJpWorldPos;
varying vec3 vJpWorldNormal;
`,
    );

    // Top-anchored organic breeze wave ONLY on Enrich_Tea_Noren, Enrich_Onsen_Noren & Enrich_Shrine_Nobori
    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <begin_vertex>',
      /* glsl */ `
#include <begin_vertex>
if ( uSurfaceFlags.y > 0.5 ) {
  vec3 jpInitWp = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
  float jpCalm = mix( 1.0, 0.25, uReducedMotion );
  vec3 jpWorldSway = vec3( 0.0 );

  // 1) Enrich_Tea_Noren (West Tea Pavilion lintel: X~11.70, Z in [4.3..6.1], top pinned Y=2.385)
  if ( abs( jpInitWp.x - 11.70 ) < 0.35 && abs( jpInitWp.z - 5.20 ) < 1.05 && jpInitWp.y > 1.72 && jpInitWp.y < 2.42 ) {
    float drop = clamp( ( 2.385 - jpInitWp.y ) / 0.56, 0.0, 1.0 );
    float flex = drop * drop;
    float wave = sin( uMotionTime * 1.9 + jpInitWp.x * 1.7 + jpInitWp.z * 2.1 + drop * 1.8 )
               + 0.32 * sin( uMotionTime * 3.4 - jpInitWp.z * 3.2 );
    jpWorldSway = vec3( wave * 0.038 * flex * jpCalm, 0.0, wave * 0.008 * flex * jpCalm );
  }
  // 2) Enrich_Onsen_Noren (SE Onsen arch: [-8.85, -9.75], top pinned Y=1.868, normal ~ (0.829, 0, 0.559))
  else if ( length( jpInitWp.xz - vec2( -8.85, -9.75 ) ) < 1.05 && jpInitWp.y > 1.20 && jpInitWp.y < 1.91 ) {
    float drop = clamp( ( 1.868 - jpInitWp.y ) / 0.56, 0.0, 1.0 );
    float flex = drop * drop;
    float wave = sin( uMotionTime * 1.9 + jpInitWp.x * 1.7 + jpInitWp.z * 1.5 + drop * 1.9 )
               + 0.30 * cos( uMotionTime * 3.1 + jpInitWp.x * 2.8 );
    jpWorldSway = vec3( 0.829, 0.0, 0.559 ) * ( wave * 0.036 * flex * jpCalm );
  }
  // 3) Enrich_Shrine_Nobori (Twin Inari banners at X=9.8 & 14.6, Z=-7.2; top Y=2.384 & pole edges pinned!)
  else if ( abs( jpInitWp.z + 7.20 ) < 0.45 && ( abs( jpInitWp.x - 9.48 ) < 0.45 || abs( jpInitWp.x - 14.92 ) < 0.45 ) && jpInitWp.y > 0.78 && jpInitWp.y < 2.42 ) {
    float drop = clamp( ( 2.384 - jpInitWp.y ) / 1.54, 0.0, 1.0 );
    float poleX = jpInitWp.x < 12.2 ? 9.80 : 14.60;
    float poleDist = clamp( ( abs( jpInitWp.x - poleX ) - 0.042 ) / 0.56, 0.0, 1.0 );
    float flex = pow( max( poleDist, 0.0001 ), 1.15 ) * ( 0.25 + 0.75 * drop ) * smoothstep( 0.0, 0.08, drop );
    float wave = sin( uMotionTime * 1.9 + jpInitWp.x * 1.7 + drop * 3.1 )
               + 0.35 * sin( uMotionTime * 3.5 + jpInitWp.y * 2.9 - jpInitWp.x * 1.4 );
    jpWorldSway = vec3( wave * 0.012 * flex * jpCalm, 0.0, wave * 0.048 * flex * jpCalm );
  }

  if ( dot( jpWorldSway, jpWorldSway ) > 1e-10 ) {
    // Quantization-safe world-meter -> local-space conversion (inverse orthogonal column projection)
    mat3 jpSwayM3 = mat3( modelMatrix );
    vec3 jpLocalSway = vec3(
      dot( jpWorldSway, jpSwayM3[0] ) / max( dot( jpSwayM3[0], jpSwayM3[0] ), 1e-6 ),
      dot( jpWorldSway, jpSwayM3[1] ) / max( dot( jpSwayM3[1], jpSwayM3[1] ), 1e-6 ),
      dot( jpWorldSway, jpSwayM3[2] ) / max( dot( jpSwayM3[2], jpSwayM3[2] ), 1e-6 )
    );
    transformed += jpLocalSway;
  }
}
`,
    );

    // Exact world position & inverse-transpose world normal (safe under non-uniform KHR_mesh_quantization scales!)
    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <worldpos_vertex>',
      /* glsl */ `
#include <worldpos_vertex>
vec4 jpWp = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  jpWp = batchingMatrix * jpWp;
#endif
#ifdef USE_INSTANCING
  jpWp = instanceMatrix * jpWp;
#endif
jpWp = modelMatrix * jpWp;
vJpWorldPos = jpWp.xyz;

vec3 jpObjNorm = objectNormal;
#ifdef USE_BATCHING
  jpObjNorm = mat3( batchingMatrix ) * jpObjNorm;
#endif
#ifdef USE_INSTANCING
  jpObjNorm = mat3( instanceMatrix ) * jpObjNorm;
#endif
mat3 jpNormM3 = mat3( modelMatrix );
vec3 jpCol0 = jpNormM3[0];
vec3 jpCol1 = jpNormM3[1];
vec3 jpCol2 = jpNormM3[2];
vec3 jpInvSqNorm = vec3(
  dot( jpCol0, jpCol0 ) > 1e-6 ? jpObjNorm.x / dot( jpCol0, jpCol0 ) : 0.0,
  dot( jpCol1, jpCol1 ) > 1e-6 ? jpObjNorm.y / dot( jpCol1, jpCol1 ) : 0.0,
  dot( jpCol2, jpCol2 ) > 1e-6 ? jpObjNorm.z / dot( jpCol2, jpCol2 ) : 0.0
);
vec3 jpWorldNormRaw = jpNormM3 * jpInvSqNorm;
vJpWorldNormal = length( jpWorldNormRaw ) > 1e-5 ? normalize( jpWorldNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`,
    );

    // --- Fragment Shader ---
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uMotionTime;
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uLanternDrive;
uniform float uMatsuriBoost;
uniform float uHasLightmap;
uniform float uLanternBounceStrength;
uniform vec3 uSkyBounceColor;
uniform float uSkyBounceStrength;
uniform vec3 uRimColor;
uniform float uRimStrength;
uniform vec3 uMistColor;
uniform float uMistStrength;
uniform float uChochinPulse;
uniform vec4 uSurfaceFlags;

varying vec3 vJpWorldPos;
varying vec3 vJpWorldNormal;
${JAPAN_MICRO_DETAIL_GLSL_HELPERS}
`,
    );

    // Sample Cycles UV2 lightmap once + winter upward-normal frost-snow dusting
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <color_fragment>',
      /* glsl */ `
#include <color_fragment>
vec3 jpLm = vec3( 1.0, 0.72, 0.0 );
float jpHasValidLm = 0.0;
#ifdef USE_LIGHTMAP
  if ( uHasLightmap > 0.5 && uSurfaceFlags.z > 0.5 && dot( vLightMapUv, vLightMapUv ) > 1e-6 ) {
    jpLm = texture2D( lightMap, vLightMapUv ).rgb;
    jpHasValidLm = 1.0;
  }
#endif

vec3 jpWorldN = length( vJpWorldNormal ) > 1e-5 ? normalize( vJpWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  jpWorldN = -jpWorldN;
}

float jpSnowMask = 0.0;
if ( uWinterWeight > 0.004 && uSurfaceFlags.w > 0.05 ) {
  float jpUpDot = dot( jpWorldN, vec3( 0.0, 1.0, 0.0 ) );
  float jpSnowVar = sin( vJpWorldPos.x * 2.3 + vJpWorldPos.z * 1.9 ) * 0.07
                  + cos( vJpWorldPos.x * 5.1 - vJpWorldPos.z * 4.3 ) * 0.04;
  // Gate winter snow by Cycles sky openness so sheltered eaves & pavilion tatami stay dry!
  float jpSkyOpen = mix( 1.0, smoothstep( 0.14, 0.62, jpLm.g ), jpHasValidLm );
  // Subtle radiant thaw right beside warm glowing lanterns
  float jpLanternMelt = mix( 1.0, 1.0 - smoothstep( 0.25, 0.85, jpLm.b ) * 0.45, jpHasValidLm );
  jpSnowMask = smoothstep( 0.46, 0.80, jpUpDot + jpSnowVar ) * jpSkyOpen * jpLanternMelt * uWinterWeight;
  vec3 jpSnowLinear = vec3( 0.828, 0.891, 0.956 );
  diffuseColor.rgb = mix( diffuseColor.rgb, jpSnowLinear, jpSnowMask * 0.88 );
}
`,
    );

    // Damp Kyoto twilight micro-sheen on granite, Kawara roof tiles & lacquer; matte frost on winter snow
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <roughnessmap_fragment>',
      /* glsl */ `
#include <roughnessmap_fragment>
if ( uSurfaceFlags.x > 0.05 ) {
  float jpDampUp = smoothstep( 0.08, 0.82, jpWorldN.y );
  float jpDampMask = uSurfaceFlags.x * jpDampUp * ( 1.0 - jpSnowMask ) * mix( 1.0, 0.45, uDayFactor );
  roughnessFactor = mix( roughnessFactor, max( 0.18, roughnessFactor * 0.62 ), jpDampMask * 0.55 );
}
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.86, jpSnowMask );
}
`,
    );

    // Dielectric matte snow over slightly metallic Kawara roof tiles
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <metalnessmap_fragment>',
      /* glsl */ `
#include <metalnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  metalnessFactor = mix( metalnessFactor, 0.0, jpSnowMask );
}
`,
    );

    // Channel G: Cycles Indirect Sky Hemisphere Bounce (velvety cobalt blue-hour -> warm ivory daylight)
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <lights_fragment_maps>',
      /* glsl */ `
#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse )
  if ( jpHasValidLm > 0.5 ) {
    irradiance = irradiance * mix( 0.38, 1.0, smoothstep( 0.04, 0.92, jpLm.g ) )
               + uSkyBounceColor * ( jpLm.g * uSkyBounceStrength );
  }
#endif
`,
    );

    // Channel R (Contact AO) + Channel B (2350K Honey-Amber Lantern GI + Damp Golden Shimmer) + Moonlit Rim
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <aomap_fragment>',
      /* glsl */ `
#include <aomap_fragment>
vec3 jpViewRaw = cameraPosition - vJpWorldPos;
vec3 jpViewDirW = length( jpViewRaw ) > 1e-5 ? normalize( jpViewRaw ) : vec3( 0.0, 0.0, 1.0 );
float jpNdotV = clamp( dot( jpWorldN, jpViewDirW ), 0.0, 1.0 );
float jpFresnel = pow( max( 1.0 - jpNdotV, 0.0001 ), 3.2 );

float jpAo = 1.0;
if ( jpHasValidLm > 0.5 ) {
  // 1) Channel R: Deep Cycles Contact & Architectural Ambient Occlusion
  jpAo = mix( 0.14, 1.0, smoothstep( 0.04, 0.94, jpLm.r ) );
  reflectedLight.indirectDiffuse *= jpAo;
  reflectedLight.directDiffuse *= mix( 1.0, jpAo, 0.58 );
  #if defined( USE_ENVMAP ) && defined( STANDARD )
    float jpSpecDotNV = saturate( dot( geometryNormal, geometryViewDir ) );
    reflectedLight.indirectSpecular *= computeSpecularOcclusion( jpSpecDotNV, jpAo, material.roughness );
  #else
    reflectedLight.indirectSpecular *= mix( 1.0, jpAo, 0.62 );
  #endif

  // 2) Channel B: Path-Traced 2350K Honey-Amber Lantern & Chochin GI Bounce (pow(lm.b, 1.39) decode)
  float jpBounce = pow( clamp( jpLm.b, 0.0, 1.0 ), 1.39 );
  float jpLanternMod = uLanternDrive * ( 1.0 - 0.68 * uDayFactor ) * ( 1.0 + 0.32 * uMatsuriBoost );
  vec3 jpBounceTint = mix( vec3( 1.0, 0.56, 0.21 ), vec3( 1.0, 0.44, 0.14 ), uMatsuriBoost * 0.45 );
  vec3 jpBounceAlbedo = max( diffuseColor.rgb, vec3( 0.065, 0.056, 0.048 ) );
  reflectedLight.indirectDiffuse += jpBounceAlbedo * jpBounceTint * jpBounce * uLanternBounceStrength * jpLanternMod * mix( 1.0, jpAo, 0.30 );

  // Sumptuous warm golden grazing shimmer on damp granite stepping stones, Kawara tiles & lacquer near lanterns
  if ( uSurfaceFlags.x > 0.05 && jpBounce > 0.008 ) {
    float jpGrazing = pow( max( 1.0 - jpNdotV, 0.0001 ), 2.2 );
    float jpUpCatch = smoothstep( 0.05, 0.75, jpWorldN.y );
    float jpWarmKiss = jpBounce * jpLanternMod * uSurfaceFlags.x
                     * ( 0.16 + 0.84 * jpGrazing )
                     * ( 0.35 + 0.65 * jpUpCatch )
                     * ( 1.0 - jpSnowMask * 0.8 );
    reflectedLight.indirectSpecular += vec3( 1.0, 0.62, 0.24 ) * jpWarmKiss * 0.68;
  }
}

// 3) Cool Moonlit Silver-Blue Grazing Rim Light (Blue-Hour Chiaroscuro!)
if ( uSurfaceFlags.w > 0.05 ) {
  float jpSkyVis = mix( 0.72, smoothstep( 0.06, 0.85, jpLm.g ), jpHasValidLm );
  float jpUpMod = clamp( jpWorldN.y * 0.65 + 0.45, 0.0, 1.0 );
  float jpRimFactor = jpFresnel * jpSkyVis * jpUpMod * uSurfaceFlags.w * uRimStrength;
  float jpSnowRimLift = 1.0 + jpSnowMask * 0.45;
  reflectedLight.indirectSpecular += uRimColor * jpRimFactor * jpSnowRimLift;
}
${JAPAN_MICRO_DETAIL_FRAGMENT_SNIPPET}
`,
    );

    // Tea Pavilion Washi Chochin enriched warm amber vertical candle gradient (AgX highlight safe, +0 programs!)
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <emissivemap_fragment>',
      /* glsl */ `
#include <emissivemap_fragment>
if ( uSurfaceFlags.w < -0.5 ) {
  float jpChochinH = clamp( ( vJpWorldPos.y - 2.10 ) / 0.50, 0.0, 1.0 );
  float jpCandleDelta = ( jpChochinH - 0.44 ) / 0.34;
  float jpCandleCore = exp( -( jpCandleDelta * jpCandleDelta ) );
  vec3 jpChochinGrad = mix( vec3( 0.96, 0.62, 0.32 ), vec3( 1.14, 0.84, 0.54 ), jpCandleCore );
  float jpPulseLift = 1.0 + uChochinPulse * 0.24;
  totalEmissiveRadiance *= jpChochinGrad * jpPulseLift;
  totalEmissiveRadiance = min( totalEmissiveRadiance, vec3( 1.22, 0.88, 0.48 ) );
}
`,
    );

    // 4) World-Space Altitude-Attenuated Kyoto Valley Mist (pushed past 16m to avoid double-fog milky wash!)
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <opaque_fragment>',
      /* glsl */ `
if ( uMistStrength > 0.001 ) {
  float jpCamDist = length( cameraPosition - vJpWorldPos );
  float jpDistFactor = smoothstep( 16.0, 48.0, jpCamDist );
  float jpAltFactor = 1.0 - smoothstep( -0.35, 2.35, vJpWorldPos.y );
  float jpMistWisp = 0.84 + 0.16 * sin( vJpWorldPos.x * 0.26 + vJpWorldPos.z * 0.21 + uMotionTime * 0.18 );
  float jpValleyMist = clamp( jpDistFactor * jpAltFactor * jpMistWisp * uMistStrength, 0.0, 0.24 );
  outgoingLight = mix( outgoingLight, uMistColor, jpValleyMist );
}
#include <opaque_fragment>
`,
    );
  };

  mat.needsUpdate = true;
}

/**
 * Shared Japan Foliage Look-Dev Shader (`japan-foliage-lookdev-v1`) compiled into ONE SINGLE WebGL2
 * program across ALL 4 `Japan_Foliage` materials (+0 extra programs vs unpatched alpha-masked cards):
 *  - Scale-safe gentle canopy wind rustle (`KHR_mesh_quantization` inverse-column safe)
 *  - Clean DoubleSide backface normal softening (zero harsh black leaf backfaces)
 *  - Subtle moonlit / sunlit leaf-edge translucency, winter frost dusting & Kyoto valley mist
 */
function patchJapanFoliageMaterial(
  mat: THREE.MeshStandardMaterial,
  uniforms: SharedJapanLookdevUniforms,
): void {
  if (mat.userData.__japanFoliagePatched) return;
  mat.userData.__japanFoliagePatched = true;

  mat.side = THREE.DoubleSide;
  mat.customProgramCacheKey = () => 'japan-foliage-lookdev-v1';

  const prevOnBeforeCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevOnBeforeCompile) {
      prevOnBeforeCompile(shader, renderer);
    }

    shader.uniforms.uMotionTime = uniforms.uMotionTime;
    shader.uniforms.uDayFactor = uniforms.uDayFactor;
    shader.uniforms.uWinterWeight = uniforms.uWinterWeight;
    shader.uniforms.uRimColor = uniforms.uRimColor;
    shader.uniforms.uMistColor = uniforms.uMistColor;
    shader.uniforms.uMistStrength = uniforms.uMistStrength;
    shader.uniforms.uReducedMotion = uniforms.uReducedMotion;

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uMotionTime;
uniform float uReducedMotion;

varying vec3 vJpFolWorldPos;
varying vec3 vJpFolWorldNormal;
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <begin_vertex>',
      /* glsl */ `
#include <begin_vertex>
vec3 jpFolInitWp = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
float jpFolCalm = mix( 1.0, 0.22, uReducedMotion );
float jpFolHeightW = smoothstep( 0.65, 4.4, jpFolInitWp.y );
float jpFolPhase = uMotionTime * 1.48 + jpFolInitWp.x * 0.72 + jpFolInitWp.z * 0.64;
float jpFolGust = sin( jpFolPhase ) + 0.36 * sin( jpFolPhase * 2.15 + jpFolInitWp.y * 1.6 );
float jpFolCross = cos( jpFolPhase * 0.88 - jpFolInitWp.z * 0.82 ) * 0.62;
float jpFolAmp = 0.036 * jpFolHeightW * jpFolCalm;
vec3 jpFolWorldOff = vec3(
  jpFolGust * jpFolAmp,
  sin( jpFolPhase * 1.7 + jpFolInitWp.x ) * jpFolAmp * 0.20,
  jpFolCross * jpFolAmp
);
mat3 jpFolM3 = mat3( modelMatrix );
vec3 jpFolLocalOff = vec3(
  dot( jpFolWorldOff, jpFolM3[0] ) / max( dot( jpFolM3[0], jpFolM3[0] ), 1e-6 ),
  dot( jpFolWorldOff, jpFolM3[1] ) / max( dot( jpFolM3[1], jpFolM3[1] ), 1e-6 ),
  dot( jpFolWorldOff, jpFolM3[2] ) / max( dot( jpFolM3[2], jpFolM3[2] ), 1e-6 )
);
transformed += jpFolLocalOff;
`,
    );

    shader.vertexShader = injectSafe(
      shader.vertexShader,
      '#include <worldpos_vertex>',
      /* glsl */ `
#include <worldpos_vertex>
vec4 jpFolWp = modelMatrix * vec4( transformed, 1.0 );
vJpFolWorldPos = jpFolWp.xyz;
mat3 jpFolNormM3 = mat3( modelMatrix );
vec3 jpFCol0 = jpFolNormM3[0];
vec3 jpFCol1 = jpFolNormM3[1];
vec3 jpFCol2 = jpFolNormM3[2];
vec3 jpFInvSq = vec3(
  dot( jpFCol0, jpFCol0 ) > 1e-6 ? objectNormal.x / dot( jpFCol0, jpFCol0 ) : 0.0,
  dot( jpFCol1, jpFCol1 ) > 1e-6 ? objectNormal.y / dot( jpFCol1, jpFCol1 ) : 0.0,
  dot( jpFCol2, jpFCol2 ) > 1e-6 ? objectNormal.z / dot( jpFCol2, jpFCol2 ) : 0.0
);
vec3 jpFolNormRaw = jpFolNormM3 * jpFInvSq;
vJpFolWorldNormal = length( jpFolNormRaw ) > 1e-5 ? normalize( jpFolNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`,
    );

    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <common>',
      /* glsl */ `
#include <common>
uniform float uMotionTime;
uniform float uDayFactor;
uniform float uWinterWeight;
uniform vec3 uRimColor;
uniform vec3 uMistColor;
uniform float uMistStrength;

varying vec3 vJpFolWorldPos;
varying vec3 vJpFolWorldNormal;
`,
    );

    // Upward winter snow-frost dusting on canopy tops (uniform-guarded: 0 ALU outside winter)
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <color_fragment>',
      /* glsl */ `
#include <color_fragment>
vec3 jpFolWN = length( vJpFolWorldNormal ) > 1e-5 ? normalize( vJpFolWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  jpFolWN = normalize( mix( jpFolWN, vec3( 0.0, 1.0, 0.0 ), 0.28 ) );
}
float jpFolFrost = 0.0;
if ( uWinterWeight > 0.004 ) {
  float jpFUp = dot( jpFolWN, vec3( 0.0, 1.0, 0.0 ) );
  float jpFNoise = sin( vJpFolWorldPos.x * 2.7 + vJpFolWorldPos.z * 2.1 ) * 0.12;
  jpFolFrost = smoothstep( 0.28, 0.78, jpFUp + jpFNoise ) * uWinterWeight * 0.72;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.828, 0.891, 0.956 ), jpFolFrost );
}
`,
    );

    // Prevent harsh inverted dark backfaces on DoubleSide leaf cards
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <normal_fragment_begin>',
      /* glsl */ `
#include <normal_fragment_begin>
if ( !gl_FrontFacing ) {
  #ifndef FLAT_SHADED
    vec3 jpRawViewNorm = length( vNormal ) > 1e-5 ? normalize( vNormal ) : normal;
  #else
    vec3 jpRawViewNorm = normal;
  #endif
  vec3 jpViewUpRaw = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
  vec3 jpViewUpDir = length( jpViewUpRaw ) > 1e-5 ? normalize( jpViewUpRaw ) : vec3( 0.0, 1.0, 0.0 );
  vec3 jpSoftBack = normalize( mix( jpRawViewNorm, jpViewUpDir, 0.30 ) );
  normal = normalize( mix( jpSoftBack, normal, 0.20 ) );
  nonPerturbedNormal = normal;
}
`,
    );

    // Subtle moonlit rim & backlit canopy leaf translucency
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <aomap_fragment>',
      /* glsl */ `
#include <aomap_fragment>
vec3 jpFolViewRaw = cameraPosition - vJpFolWorldPos;
vec3 jpFolViewDir = length( jpFolViewRaw ) > 1e-5 ? normalize( jpFolViewRaw ) : vec3( 0.0, 0.0, 1.0 );
float jpFolFresnel = pow( max( 1.0 - clamp( dot( jpFolWN, jpFolViewDir ), 0.0, 1.0 ), 0.0001 ), 3.0 );
float jpFolUpLift = clamp( jpFolWN.y * 0.55 + 0.45, 0.0, 1.0 );
vec3 jpFolSssTint = mix( uRimColor * 0.65, vec3( 1.12, 0.95, 0.64 ), uDayFactor );
reflectedLight.indirectDiffuse += diffuseColor.rgb * jpFolSssTint * ( jpFolFresnel * 0.32 + 0.06 ) * jpFolUpLift * mix( 0.28, 0.44, uDayFactor );
`,
    );

    // Altitude-attenuated Kyoto valley mist so bamboo grove & outer trees melt softly without double-fog wash
    shader.fragmentShader = injectSafe(
      shader.fragmentShader,
      '#include <opaque_fragment>',
      /* glsl */ `
if ( uMistStrength > 0.001 ) {
  float jpFCamDist = length( cameraPosition - vJpFolWorldPos );
  float jpFDist = smoothstep( 16.0, 48.0, jpFCamDist );
  float jpFAlt = 1.0 - smoothstep( 0.2, 5.2, vJpFolWorldPos.y );
  float jpFMist = clamp( jpFDist * ( 0.35 + 0.65 * jpFAlt ) * uMistStrength * 0.72, 0.0, 0.22 );
  outgoingLight = mix( outgoingLight, uMistColor, jpFMist );
}
#include <opaque_fragment>
`,
    );
  };

  mat.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// 1. 1-Draw-Call Japanese Lantern Glow Halos & Ground Light-Pool Layer
// ---------------------------------------------------------------------------

const JAPAN_HALO_VERTEX_SHADER = /* glsl */ `
attribute vec4 aHaloMeta; // x = group (0 lantern, 1 vending, 2 onsen mist), y = radius, z = colorMix, w = modeWeight (>=0 air halo, <0 ground pool)
attribute vec2 aWaveMeta; // x = cascade wave index (0..14, or -1 for onsen mist), y = specialTag (1=chochin, 2=vending, 3=inariShrine, 4=onsen)

uniform float uTime;
uniform float uLanternDrive;
uniform float uVendingDrive;
uniform float uOnsenDrive;
uniform float uMatsuriBoost;
uniform float uHasLightmap;
uniform float uReducedMotion;
uniform float uWaveAge;
uniform float uChochinPulse;
uniform float uVendingPulse;
uniform float uShrinePulse;
uniform float uOnsenPulse;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;
varying float vGroupId;
varying float vReactionGlow;

void main() {
  vUv = uv;
  float groupId = aHaloMeta.x;
  float radius = aHaloMeta.y;
  vColorMix = aHaloMeta.z;
  float signedWeight = aHaloMeta.w;
  vIsPool = signedWeight < 0.0 ? 1.0 : 0.0;
  vGroupId = groupId;
  float weight = abs(signedWeight);

  float baseDrive = groupId > 1.5 ? uOnsenDrive : (groupId > 0.5 ? uVendingDrive : uLanternDrive);
  // Gentle organic candle / washi lantern shimmer (paused in reducedMotion)
  vec3 centerWorld = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float seed = centerWorld.x * 1.7 + centerWorld.z * 2.3;
  float calm = mix(1.0, 0.15, uReducedMotion);
  float flicker = groupId > 0.5
    ? (groupId > 1.5 ? (0.94 + 0.06 * sin(uTime * 1.2 + seed)) : 1.0)
    : 1.0 + (0.048 * sin(uTime * 2.7 + seed) + 0.030 * cos(uTime * 4.3 - seed * 1.3)) * calm;

  // Tactile Sanctuary Reaction Boosts (15-lantern 65ms golden wave + Furin Chochin + Vending + Inari + Onsen)
  float waveBoost = 0.0;
  if (uWaveAge >= 0.0 && aWaveMeta.x >= 0.0) {
    float localT = uWaveAge - aWaveMeta.x * 0.065;
    if (localT > 0.0 && localT < 1.5) {
      float rise = smoothstep(0.0, 0.14, localT);
      float decay = exp(-max(localT - 0.14, 0.0) * 2.55);
      waveBoost = rise * decay;
    }
  }
  float specialTag = aWaveMeta.y;
  float chochinBoost = (specialTag > 0.5 && specialTag < 1.5) ? uChochinPulse : 0.0;
  float vendingBoost = (specialTag > 1.5 && specialTag < 2.5) ? uVendingPulse : 0.0;
  float shrineBoost = (specialTag > 2.5 && specialTag < 3.5) ? uShrinePulse : 0.0;
  float onsenBoost = specialTag > 3.5 ? uOnsenPulse : 0.0;
  float reactionGlow = clamp(
    max(waveBoost, max(chochinBoost * 0.90, max(vendingBoost * 0.85, max(shrineBoost * 0.85, onsenBoost * 0.80)))),
    0.0,
    1.2
  );
  vReactionGlow = reactionGlow;

  float festivalBoost = groupId > 0.5 ? 1.0 : (1.0 + uMatsuriBoost * 0.45);
  // Ensure daytime tactile triggers remain clearly perceptible even when ambient lanternDrive is dimmed
  float effectiveDrive = max(baseDrive, reactionGlow * 0.62) * (1.0 + reactionGlow * 0.85);
  // When true Cycles UV2 path-traced lightmap is active, keep ground pools whisper-subtle so real contact AO shines!
  float poolLightmapAtten = vIsPool > 0.5 ? mix(1.0, 0.30, uHasLightmap) : 1.0;
  vIntensity = effectiveDrive * weight * flicker * festivalBoost * poolLightmapAtten;

  if (vIntensity <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float effRadius = radius
    * (0.92 + 0.14 * clamp(baseDrive * festivalBoost, 0.0, 1.6))
    * (1.0 + reactionGlow * 0.28);

  if (vIsPool > 0.5) {
    // Horizontal ground-hugging light pool disc on stone/gravel
    vec3 worldPos = centerWorld + vec3(position.x * effRadius, 0.018, position.y * effRadius);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
    return;
  }

  // Camera-facing soft volumetric mist halo billboard pulled slightly toward camera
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
uniform vec3 uLanternAirTail;
uniform vec3 uFestivalCoral;
uniform vec3 uVendingGlow;
uniform vec3 uOnsenMistGlow;
uniform float uMatsuriBoost;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;
varying float vGroupId;
varying float vReactionGlow;

void main() {
  if (vIntensity <= 0.002) discard;

  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 >= 1.0) discard;

  // Silky C1-continuous quadratic-exponential atmospheric mist falloff (zero hard circle edges!)
  float outerFeather = pow(max(1.0 - r2, 0.0), 2.2);
  float airCore = exp(-r2 * 8.5) * 0.44;
  float airMist = exp(-r2 * 3.8) * 0.56;
  float radial = vIsPool > 0.5
    ? exp(-r2 * 3.8) * outerFeather * 0.62
    : (vGroupId > 1.5 ? exp(-r2 * 3.4) * outerFeather * 0.78 : (airCore + airMist) * outerFeather);

  float maxAlpha = vIsPool > 0.5
    ? mix(0.28, 0.35, clamp(vReactionGlow, 0.0, 1.0))
    : mix(0.40, 0.46, clamp(vReactionGlow, 0.0, 1.0));
  float alpha = min(maxAlpha, radial * vIntensity);
  if (alpha <= 0.001) discard;

  // Warm glowing honey core transitioning smoothly into misty twilight amber scatter toward outer rim
  vec3 baseWarm = mix(uWarmLantern, uLanternAirTail, smoothstep(0.05, 0.62, r2));
  vec3 lanternCol = mix(baseWarm, uFestivalCoral, clamp(vColorMix * 0.48 + uMatsuriBoost * 0.38, 0.0, 1.0));
  vec3 col = mix(lanternCol, uVendingGlow, smoothstep(0.60, 0.95, vColorMix));
  col = mix(col, uOnsenMistGlow, step(1.5, vGroupId));
  // Golden warm kiss during cascade wave / chime / dispense / bell reactions (AgX bloom-safe!)
  col = mix(col, vec3(1.0, 0.80, 0.44), clamp(vReactionGlow * 0.32, 0.0, 0.36) * (1.0 - step(1.5, vGroupId) * 0.6));

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function createJapanGlowHalos() {
  const maxInstances = JAPAN_LANTERN_GLOW_SPECS.length * 2;
  const quadGeo = new THREE.PlaneGeometry(1, 1);
  const metaArray = new Float32Array(maxInstances * 4);
  const metaAttr = new THREE.InstancedBufferAttribute(metaArray, 4);
  quadGeo.setAttribute('aHaloMeta', metaAttr);
  const waveArray = new Float32Array(maxInstances * 2);
  const waveAttr = new THREE.InstancedBufferAttribute(waveArray, 2);
  quadGeo.setAttribute('aWaveMeta', waveAttr);

  // Compute deterministic 15-lantern cascade order radiating outward from Torii Gate [-4.2, 12.2]
  const lanternSpecIndices: number[] = [];
  for (let i = 0; i < JAPAN_LANTERN_GLOW_SPECS.length; i++) {
    if (JAPAN_LANTERN_GLOW_SPECS[i]!.group !== 2) {
      lanternSpecIndices.push(i);
    }
  }
  lanternSpecIndices.sort((a, b) => {
    const sa = JAPAN_LANTERN_GLOW_SPECS[a]!;
    const sb = JAPAN_LANTERN_GLOW_SPECS[b]!;
    const da = Math.hypot(sa.pos[0] - -4.2, sa.pos[2] - 12.2);
    const db = Math.hypot(sb.pos[0] - -4.2, sb.pos[2] - 12.2);
    if (Math.abs(da - db) > 0.05) return da - db;
    return sa.pos[0] - sb.pos[0];
  });
  const waveOrderBySpec = new Int32Array(JAPAN_LANTERN_GLOW_SPECS.length).fill(-1);
  for (let order = 0; order < lanternSpecIndices.length; order++) {
    waveOrderBySpec[lanternSpecIndices[order]!] = order;
  }

  const uniforms = {
    uTime: { value: 0 },
    uLanternDrive: { value: 1 },
    uVendingDrive: { value: 1 },
    uOnsenDrive: { value: 1 },
    uMatsuriBoost: { value: 0 },
    uHasLightmap: { value: 0 },
    uReducedMotion: { value: 0 },
    uWaveAge: { value: -1 },
    uChochinPulse: { value: 0 },
    uVendingPulse: { value: 0 },
    uShrinePulse: { value: 0 },
    uOnsenPulse: { value: 0 },
    uWarmLantern: { value: new THREE.Color('#ffcb7d') },
    uLanternAirTail: { value: new THREE.Color('#df7c34') },
    uFestivalCoral: { value: new THREE.Color('#ff7a3c') },
    uVendingGlow: { value: new THREE.Color('#d8eeff') },
    uOnsenMistGlow: { value: new THREE.Color('#78a8b2') },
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

  const mesh = new THREE.InstancedMesh(quadGeo, material, maxInstances);
  mesh.name = 'Japan_Glow_Halos';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;

  const dummy = new THREE.Object3D();
  let idx = 0;

  for (let i = 0; i < JAPAN_LANTERN_GLOW_SPECS.length; i++) {
    const spec = JAPAN_LANTERN_GLOW_SPECS[i]!;
    const waveOrder = waveOrderBySpec[i]!;
    // Tag special landmarks: 1=Tea Pavilion Chochin (idx 11), 2=Vending (idx 10), 3=Inari Shrine (idx 12,13), 4=Onsen (idx 15)
    const specialTag =
      i === 11 ? 1 : i === 10 ? 2 : i === 12 || i === 13 ? 3 : spec.group === 2 ? 4 : 0;

    // 1. Camera-facing lantern / Onsen volumetric mist halo
    dummy.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(idx, dummy.matrix);
    metaArray[idx * 4] = spec.group;
    metaArray[idx * 4 + 1] = spec.haloRadius;
    metaArray[idx * 4 + 2] = spec.colorMix;
    metaArray[idx * 4 + 3] = spec.weight;
    waveArray[idx * 2] = waveOrder;
    waveArray[idx * 2 + 1] = specialTag;
    idx += 1;

    // 2. Ground-hugging light pool directly beneath lantern (skipped when poolRadius <= 0)
    if (spec.poolRadius > 0.01) {
      dummy.position.set(spec.pos[0], spec.groundY, spec.pos[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      metaArray[idx * 4] = spec.group;
      metaArray[idx * 4 + 1] = spec.poolRadius;
      metaArray[idx * 4 + 2] = spec.colorMix;
      metaArray[idx * 4 + 3] = -(spec.weight * 0.62);
      waveArray[idx * 2] = waveOrder;
      waveArray[idx * 2 + 1] = specialTag;
      idx += 1;
    }
  }

  mesh.count = idx;
  mesh.instanceMatrix.needsUpdate = true;
  metaAttr.needsUpdate = true;
  waveAttr.needsUpdate = true;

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

function createKoiPondWaterMaterial(lookdevUniforms: SharedJapanLookdevUniforms) {
  const uniforms = {
    uTime: { value: 0 },
    uDayFactor: { value: 0 },
    uWinterWeight: { value: 0 },
    uLanternDrive: { value: 1 },
    uMatsuriBoost: { value: 0 },
    uKoiSurge: { value: 0 },
    uReducedMotion: { value: 0 },
    uMistColor: lookdevUniforms.uMistColor,
    uMistStrength: lookdevUniforms.uMistStrength,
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
        mat3 m3 = mat3(modelMatrix);
        vec3 c0 = m3[0];
        vec3 c1 = m3[1];
        vec3 c2 = m3[2];
        vec3 invSqN = vec3(
          dot(c0, c0) > 1e-6 ? normal.x / dot(c0, c0) : 0.0,
          dot(c1, c1) > 1e-6 ? normal.y / dot(c1, c1) : 0.0,
          dot(c2, c2) > 1e-6 ? normal.z / dot(c2, c2) : 0.0
        );
        vec3 wn = m3 * invSqN;
        vWorldNormal = length(wn) > 1e-5 ? normalize(wn) : vec3(0.0, 1.0, 0.0);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uLanternDrive;
      uniform float uMatsuriBoost;
      uniform float uKoiSurge;
      uniform float uReducedMotion;
      uniform vec3 uMistColor;
      uniform float uMistStrength;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      // Anisotropic rippled reflection streak column (crisp broken golden ripple bars matching master_lighting_bible.jpg!)
      float koiLanternStreak(vec3 wp, vec3 R, vec3 V, vec3 N, vec3 lightPos, float rangeScale, float rippleBar) {
        vec3 toLight = lightPos - wp;
        float distXZ = max(length(toLight.xz), 0.15);
        vec3 L = normalize(toLight);
        // Tight horizontal azimuthal alignment along reflection ray R, broken into crisp horizontal ripple bars
        vec2 rXZ = length(R.xz) > 1e-4 ? normalize(R.xz) : vec2(0.0, 1.0);
        vec2 lXZ = toLight.xz / distXZ;
        float azimAlign = max(dot(rXZ, lXZ), 0.0);
        float streakCol = pow(azimAlign, 44.0) * smoothstep(-0.08, 0.72, R.y);
        // Sharp Blinn-Phong ripple-crest sparkle + high-contrast horizontal water-bar breakup
        float spec = pow(max(dot(N, normalize(L + V)), 0.0001), 96.0);
        float barWave = pow(max(0.0, 0.5 + 0.5 * sin(distXZ * 22.0 + rippleBar * 24.0)), 2.2);
        float atten = exp(-distXZ * rangeScale);
        return (streakCol * barWave * 0.92 + spec * 1.15) * atten;
      }

      void main() {
        float calm = mix(1.0, 0.16, uReducedMotion);
        float t = uTime * calm;

        // Normalized pond coordinates relative to pond center [12.1, 4.8]
        vec2 pondLocal = (vWorldPos.xz - vec2(12.1, 4.8)) / vec2(3.3, 3.8);
        float edgeDist = clamp(length(pondLocal), 0.0, 1.15);

        // Twin concentric gentle ripples (bridge arch & koi swim zone) + fine capillary wavelets
        vec2 rCenterA = vWorldPos.xz - vec2(11.4, 4.6);
        vec2 rCenterB = vWorldPos.xz - vec2(12.6, 5.7);
        float dA = length(rCenterA);
        float dB = length(rCenterB);

        float surgeAmp = 1.0 + 0.55 * uKoiSurge;
        float ringA = sin(dA * 7.8 - t * (1.85 + 0.55 * uKoiSurge)) * exp(-dA * 0.34) * surgeAmp;
        float ringB = sin(dB * 9.2 - t * (2.15 + 0.65 * uKoiSurge) + 1.4) * exp(-dB * 0.38) * surgeAmp;

        vec2 dir1 = vec2(0.84, 0.54);
        vec2 dir2 = vec2(-0.58, 0.81);
        vec2 dir3 = vec2(0.28, -0.96);
        float w1 = dot(vWorldPos.xz, dir1) * 6.5 + t * 1.15;
        float w2 = dot(vWorldPos.xz, dir2) * 8.6 - t * 1.42;
        float w3 = dot(vWorldPos.xz, dir3) * 14.5 + t * 1.95;

        vec2 slope = (
          (rCenterA / max(dA, 0.04)) * (cos(dA * 7.8 - t * (1.85 + 0.55 * uKoiSurge)) * exp(-dA * 0.34) * 0.044 * surgeAmp)
          + (rCenterB / max(dB, 0.04)) * (cos(dB * 9.2 - t * (2.15 + 0.65 * uKoiSurge) + 1.4) * exp(-dB * 0.38) * 0.038 * surgeAmp)
          + dir1 * (cos(w1) * 0.028)
          + dir2 * (cos(w2) * 0.024)
          + dir3 * (cos(w3) * 0.015)
        ) * calm;

        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-slope.x, 0.0, slope.y));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 R = reflect(-V, N);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.3);
        float schlick = 0.05 + 0.95 * fresnel;

        // Deep obsidian-emerald reflective pond base for crisp golden ripple bar contrast
        float depthVignette = smoothstep(0.14, 0.98, edgeDist);
        vec3 nightDeep = vec3(0.004, 0.014, 0.020);
        vec3 dayDeep = vec3(0.018, 0.056, 0.068);
        vec3 shallowEdge = mix(vec3(0.012, 0.030, 0.034), vec3(0.048, 0.112, 0.108), uDayFactor);
        vec3 bodyCol = mix(mix(nightDeep, dayDeep, uDayFactor), shallowEdge, depthVignette * 0.44);

        // Velvety blue-hour twilight sky reflection -> crisp Kyoto morning reflection
        vec3 nightSky = vec3(0.052, 0.098, 0.192);
        vec3 daySky = vec3(0.30, 0.46, 0.64);
        vec3 skyRefl = mix(nightSky, daySky, uDayFactor);
        skyRefl = mix(skyRefl, skyRefl * vec3(0.95, 1.0, 1.08), uWinterWeight * 0.4);

        // Shimmering animated golden-amber lantern reflection streaks across the ripples!
        float rippleBar = slope.x * 1.4 + slope.y * 1.1 + ringA * 0.18 + ringB * 0.16;
        float streakChochin = koiLanternStreak(vWorldPos, R, V, N, vec3(13.4, 2.35, 5.2), 0.24, rippleBar);
        float streakPathN = koiLanternStreak(vWorldPos, R, V, N, vec3(9.2, 1.05, 0.6), 0.30, rippleBar + 0.4);
        float streakPathS = koiLanternStreak(vWorldPos, R, V, N, vec3(6.4, 1.05, 8.8), 0.32, rippleBar - 0.3);

        // Subtle dark vermilion-amber bridge arch reflection beneath Japan_Arch_Bridge (X~9.2..11.2, Z~4.8)
        float bridgeFootX = 1.0 - smoothstep(0.55, 1.65, abs(vWorldPos.x - 10.2));
        float bridgeFootZ = 1.0 - smoothstep(0.45, 1.55, abs(vWorldPos.z - 4.8));
        float bridgeReflMask = bridgeFootX * bridgeFootZ * (0.65 + 0.35 * sin(w2 * 1.3 + t * 0.8));
        vec3 bridgeRefl = vec3(0.24, 0.048, 0.024) * bridgeReflMask * mix(0.28, 0.46, uDayFactor);

        // +0.08 warm golden bridge-under-arch Fresnel lift so swimming Koi pop jewel-like under Taiko-bashi!
        float archUnderMask = (1.0 - smoothstep(0.65, 2.05, abs(vWorldPos.x - 10.6)))
                            * (1.0 - smoothstep(0.55, 1.85, abs(vWorldPos.z - 4.85)));
        float archFresnelLift = (0.35 + 0.65 * fresnel) * archUnderMask * (0.62 + 0.38 * uLanternDrive);
        vec3 archGoldenLift = vec3(1.06, 0.68, 0.24) * (0.08 * archFresnelLift) * (1.0 + 0.45 * uKoiSurge);

        vec3 moonSunDir = normalize(mix(vec3(-0.35, 0.72, -0.58), vec3(0.45, 0.80, 0.35), uDayFactor));
        float skySpec = pow(max(dot(N, normalize(moonSunDir + V)), 0.0001), 84.0) * (0.20 + 0.34 * uDayFactor);

        vec3 amberGlintCol = mix(vec3(1.28, 0.68, 0.20), vec3(1.34, 0.50, 0.15), uMatsuriBoost * 0.48);
        float lanternStrength = uLanternDrive * (0.85 + 0.45 * uMatsuriBoost) * (1.0 - 0.55 * uDayFactor);
        vec3 lanternReflections = amberGlintCol
          * (streakChochin * 1.25 + streakPathN * 0.92 + streakPathS * 0.78)
          * (lanternStrength + 0.24 * uKoiSurge);

        // Subtle animated caustic shimmer along ripple crests + joyful golden ripple boost on Shishi clack
        float crest = pow(clamp(0.5 + 0.5 * (ringA + ringB) * 0.65, 0.0, 1.0), 3.0);
        vec3 koiSurgeRipple = vec3(1.18, 0.78, 0.26) * crest * (0.14 * uKoiSurge);
        vec3 finalCol = mix(bodyCol, skyRefl, schlick * 0.44)
          + bridgeRefl
          + archGoldenLift
          + skyRefl * (skySpec + crest * 0.04)
          + lanternReflections
          + koiSurgeRipple;
        finalCol *= (1.0 - 0.28 * smoothstep(0.84, 1.06, edgeDist));

        // Synced Kyoto valley mist along distant water surfaces (pushed past 16m to avoid double-fog wash)
        if (uMistStrength > 0.001) {
          float camDist = length(cameraPosition - vWorldPos);
          float mistFac = clamp(smoothstep(16.0, 48.0, camDist) * uMistStrength * 0.80, 0.0, 0.22);
          finalCol = mix(finalCol, uMistColor, mistFac);
        }

        finalCol = min(finalCol, vec3(1.35, 1.12, 0.96));

        // Translucent enough looking down so swimming Koi_Fish_0..4 at Y=-0.22 read cleanly beneath Y=-0.16!
        float alpha = clamp(mix(0.48, 0.88, schlick) + depthVignette * 0.14, 0.46, 0.90);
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

function createOnsenWaterMaterial(lookdevUniforms: SharedJapanLookdevUniforms) {
  const uniforms = {
    uTime: { value: 0 },
    uDayFactor: { value: 0 },
    uWinterWeight: { value: 0 },
    uOnsenSteaming: { value: 1 },
    uLanternDrive: { value: 1 },
    uReducedMotion: { value: 0 },
    uMistColor: lookdevUniforms.uMistColor,
    uMistStrength: lookdevUniforms.uMistStrength,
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
        mat3 m3 = mat3(modelMatrix);
        vec3 c0 = m3[0];
        vec3 c1 = m3[1];
        vec3 c2 = m3[2];
        vec3 invSqN = vec3(
          dot(c0, c0) > 1e-6 ? normal.x / dot(c0, c0) : 0.0,
          dot(c1, c1) > 1e-6 ? normal.y / dot(c1, c1) : 0.0,
          dot(c2, c2) > 1e-6 ? normal.z / dot(c2, c2) : 0.0
        );
        vec3 wn = m3 * invSqN;
        vWorldNormal = length(wn) > 1e-5 ? normalize(wn) : vec3(0.0, 1.0, 0.0);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uOnsenSteaming;
      uniform float uLanternDrive;
      uniform float uReducedMotion;
      uniform vec3 uMistColor;
      uniform float uMistStrength;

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

        // Translucent dark smoky mineral geothermal spring so golden floating Yuzu & lantern shimmer shine!
        vec3 jadeDeep = mix(vec3(0.018, 0.058, 0.072), vec3(0.065, 0.20, 0.21), uDayFactor);
        vec3 turquoiseMilky = mix(vec3(0.045, 0.135, 0.148), vec3(0.16, 0.36, 0.35), uDayFactor);
        vec3 steamCream = vec3(0.24, 0.34, 0.36);

        vec3 waterCol = mix(jadeDeep, turquoiseMilky, smoothstep(0.25, 0.82, mineralSwirl));
        waterCol = mix(waterCol, steamCream, smoothstep(0.66, 0.94, mineralSwirl) * 0.24 * activity);

        // Subtle submerged mineral/amber glow around volcanic boulder shelf (never opaque mint!)
        float rimBand = smoothstep(0.42, 0.80, dist) * (1.0 - smoothstep(0.85, 1.08, dist));
        float pulse = 0.88 + 0.12 * sin(t * 1.3);
        vec3 tealSubGlow = vec3(0.14, 0.68, 0.66) * rimBand * 0.18 * activity * pulse;
        vec3 amberSubGlow = vec3(1.04, 0.58, 0.18) * (exp(-dist * dist * 2.2) * 0.20 + rimBand * 0.26) * activity * pulse * (1.0 - 0.52 * uDayFactor);

        // Crisp warm golden lantern shimmer across Onsen ripples from flanking stone lanterns
        vec3 onsenLanternA = normalize(vec3(-14.6, 1.05, -9.8) - vWorldPos);
        vec3 onsenLanternB = normalize(vec3(-10.4, 1.05, -7.8) - vWorldPos);
        float onsenSpecA = pow(max(dot(N, normalize(onsenLanternA + V)), 0.0001), 54.0) * exp(-length(vec2(-14.6, -9.8) - vWorldPos.xz) * 0.30);
        float onsenSpecB = pow(max(dot(N, normalize(onsenLanternB + V)), 0.0001), 62.0) * exp(-length(vec2(-10.4, -7.8) - vWorldPos.xz) * 0.28);
        vec3 lanternShimmer = vec3(1.24, 0.68, 0.22) * (onsenSpecA * 1.05 + onsenSpecB * 0.82) * uLanternDrive * (1.0 - 0.58 * uDayFactor);

        // Specular & cool blue-hour sky sheen
        vec3 skyRefl = mix(vec3(0.10, 0.20, 0.34), vec3(0.42, 0.60, 0.74), uDayFactor);
        vec3 lightDir = normalize(mix(vec3(-0.32, 0.75, -0.52), vec3(0.42, 0.82, 0.36), uDayFactor));
        float spec = pow(max(dot(N, normalize(lightDir + V)), 0.0001), 72.0) * (0.20 + 0.26 * uDayFactor);

        vec3 finalCol = mix(waterCol + tealSubGlow + amberSubGlow, skyRefl, fresnel * 0.36)
          + skyRefl * (spec + max(spoutRipples, 0.0) * 0.08)
          + lanternShimmer;
        finalCol *= (1.0 - 0.32 * smoothstep(0.84, 1.06, dist));

        // Synced Kyoto valley mist (pushed past 16m to avoid double-fog wash)
        if (uMistStrength > 0.001) {
          float camDist = length(cameraPosition - vWorldPos);
          float mistFac = clamp(smoothstep(16.0, 48.0, camDist) * uMistStrength * 0.75, 0.0, 0.22);
          finalCol = mix(finalCol, uMistColor, mistFac);
        }

        finalCol = min(finalCol, vec3(1.24, 1.12, 1.06));

        float alpha = clamp(mix(0.52, 0.80, fresnel) + smoothstep(0.65, 0.95, mineralSwirl) * 0.04, 0.50, 0.82);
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
        float coldGrow = mix(0.92, 1.44, clamp((uSteamBoost - 1.0) / 1.45, 0.0, 1.0));
        float lifeGrow = 0.55 + 0.72 * pow(max(t, 0.0001), 0.65);
        float distScale = clamp(12.0 / max(1.8, -mvPos.z), 0.35, 2.2);
        gl_PointSize = clamp(aSteam.z * lifeGrow * coldGrow * distScale * uPixelRatio * (0.65 + 0.35 * steamActive), 6.0, 134.0);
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

        float maxSteamAlpha = mix(0.44, 0.58, smoothstep(1.5, 2.4, uSteamBoost));
        float alpha = clamp(radial * lifeEnv * wisp * 0.25 * uSteamBoost * steamActive, 0.0, maxSteamAlpha);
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
// 4. Seasonal Foliage Color Targets (Preallocated Scratch Colors)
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

interface LoadedJapanLightmapResult {
  readonly texture: THREE.Texture | null;
  readonly variant: 'mobile-webp' | 'webp' | 'none';
}

function configureJapanLightmapTexture(tex: THREE.Texture): THREE.Texture {
  tex.name = 'japan_lightmap';
  tex.channel = 1;
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = false;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

async function loadJapanLightmapWithFallback(
  textureLoader: THREE.TextureLoader,
  preferMobile: boolean,
  mobileUrl: string,
  desktopUrl: string,
): Promise<LoadedJapanLightmapResult> {
  if (preferMobile) {
    try {
      const texture = await textureLoader.loadAsync(mobileUrl);
      return { texture: configureJapanLightmapTexture(texture), variant: 'mobile-webp' };
    } catch {
      // Fall back gracefully to desktop 2K lightmap if mobile variant is absent
    }
  }
  try {
    const texture = await textureLoader.loadAsync(desktopUrl);
    return { texture: configureJapanLightmapTexture(texture), variant: 'webp' };
  } catch {
    // Graceful null fallback when japan_lightmap.webp is not yet present
    return { texture: null, variant: 'none' };
  }
}

function isFabricBreezeMesh(mesh: THREE.Mesh): boolean {
  const combined = `${mesh.parent?.name || ''} ${mesh.name || ''}`;
  if (combined.includes('_Frame')) return false;
  return (
    combined.includes('Enrich_Tea_Noren') ||
    combined.includes('Enrich_Onsen_Noren') ||
    combined.includes('Enrich_Shrine_Nobori')
  );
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

function isValidCinemaChapterId(value: unknown): value is CinemaChapterId {
  return (
    value === 'panorama' ||
    value === 'torii_vending' ||
    value === 'tea_zen' ||
    value === 'inari_shrine' ||
    value === 'onsen_bamboo' ||
    value === 'nordic_cabin'
  );
}

function readFiniteVec3(
  value: unknown,
  fallback: readonly [number, number, number],
): readonly [number, number, number] {
  if (
    Array.isArray(value) &&
    value.length >= 3 &&
    Number.isFinite(Number(value[0])) &&
    Number.isFinite(Number(value[1])) &&
    Number.isFinite(Number(value[2]))
  ) {
    return [Number(value[0]), Number(value[1]), Number(value[2])];
  }
  return fallback;
}

/**
 * Hydrates exported Blender `Japan_Cameras_POIs` Empty transforms & glTF `extras`
 * (`Cam_Story_00..05`, `Cam_Target_00..05`, `POI_01_Torii..POI_06_Onsen`).
 * Gracefully returns `{ hydrated: false, ... }` when an older GLB omits the anchor group.
 */
function extractJapanBlenderAnchors(root: THREE.Object3D): JapanBlenderAnchors {
  const group = root.getObjectByName('Japan_Cameras_POIs');
  if (!group) {
    return {
      hydrated: false,
      groupName: 'Japan_Cameras_POIs',
      cameras: {},
      cameraList: [],
      pois: {},
      poiList: [],
      nodes: {},
    };
  }

  root.updateMatrixWorld(true);
  const scratchPos = new THREE.Vector3();
  const nodes: Record<string, JapanBlenderAnchorNode> = {};
  const storyCamByIndex = new Map<
    number,
    {
      readonly name: string;
      readonly pos: readonly [number, number, number];
      readonly userData: Record<string, unknown>;
    }
  >();
  const storyTargetByIndex = new Map<
    number,
    {
      readonly name: string;
      readonly pos: readonly [number, number, number];
      readonly userData: Record<string, unknown>;
    }
  >();
  const storyTargetByChapter = new Map<
    CinemaChapterId,
    {
      readonly name: string;
      readonly pos: readonly [number, number, number];
    }
  >();

  const pois: Partial<Record<SanctuaryPoiId, JapanBlenderPoiAnchor>> = {};
  const poiList: JapanBlenderPoiAnchor[] = [];

  for (let i = 0; i < group.children.length; i++) {
    const child = group.children[i]!;
    const nodeName = child.name || '';
    if (!nodeName) continue;

    child.getWorldPosition(scratchPos);
    if (
      !Number.isFinite(scratchPos.x) ||
      !Number.isFinite(scratchPos.y) ||
      !Number.isFinite(scratchPos.z)
    ) {
      continue;
    }

    const worldPos: readonly [number, number, number] = [
      scratchPos.x,
      scratchPos.y,
      scratchPos.z,
    ];
    const extras: Record<string, unknown> =
      child.userData && typeof child.userData === 'object'
        ? { ...(child.userData as Record<string, unknown>) }
        : {};
    nodes[nodeName] = {
      name: nodeName,
      position: worldPos,
      userData: extras,
    };

    const camMatch = /^Cam_Story_(\d+)$/.exec(nodeName);
    if (camMatch) {
      const idx = Number.parseInt(camMatch[1]!, 10);
      storyCamByIndex.set(idx, { name: nodeName, pos: worldPos, userData: extras });
      continue;
    }

    const tgtMatch = /^Cam_Target_(\d+)$/.exec(nodeName);
    if (tgtMatch) {
      const idx = Number.parseInt(tgtMatch[1]!, 10);
      storyTargetByIndex.set(idx, { name: nodeName, pos: worldPos, userData: extras });
      const chExtra = extras.chapterId;
      if (isValidCinemaChapterId(chExtra)) {
        storyTargetByChapter.set(chExtra, { name: nodeName, pos: worldPos });
      }
      continue;
    }

    if (nodeName.startsWith('POI_')) {
      const rawPoiId = extras.poiId;
      const contractFallback = getSanctuaryPoiByNodeName(nodeName);
      const poiId: SanctuaryPoiId | null = isSanctuaryPoiId(rawPoiId)
        ? rawPoiId
        : contractFallback?.id ?? null;
      if (!poiId) continue;

      const spec = SANCTUARY_POIS_BY_ID[poiId];
      const chapterId: CinemaChapterId = isValidCinemaChapterId(extras.chapterId)
        ? extras.chapterId
        : spec.chapterId;
      const halfExtents = readFiniteVec3(extras.halfExtents, spec.halfExtents);
      const rawFov = Number(extras.fov);
      const fov = Number.isFinite(rawFov) && rawFov > 15 && rawFov < 90 ? rawFov : spec.focusFov;

      const entry: JapanBlenderPoiAnchor = {
        poiId,
        nodeName,
        chapterId,
        center: worldPos,
        position: worldPos,
        halfExtents,
        fov,
        userData: extras,
      };
      pois[poiId] = entry;
      poiList.push(entry);
    }
  }

  const cameras: Partial<Record<CinemaChapterId, JapanBlenderCameraAnchor>> = {};
  const cameraList: JapanBlenderCameraAnchor[] = [];
  const sortedCamIndices = Array.from(storyCamByIndex.keys()).sort((a, b) => a - b);

  for (let i = 0; i < sortedCamIndices.length; i++) {
    const idx = sortedCamIndices[i]!;
    const camEntry = storyCamByIndex.get(idx)!;
    const rawChapter = camEntry.userData.chapterId;
    const chapterId: CinemaChapterId | null = isValidCinemaChapterId(rawChapter)
      ? rawChapter
      : CINEMA_CHAPTER_ORDER[idx] ?? null;
    if (!chapterId) continue;

    const tgtEntry =
      storyTargetByIndex.get(idx) ?? storyTargetByChapter.get(chapterId);
    if (!tgtEntry) continue;

    const rawFov = Number(camEntry.userData.fov);
    const fov = Number.isFinite(rawFov) && rawFov > 15 && rawFov < 90 ? rawFov : 42.0;

    const entry: JapanBlenderCameraAnchor = {
      index: idx,
      chapterId,
      cameraNode: camEntry.name,
      targetNode: tgtEntry.name,
      pos: camEntry.pos,
      target: tgtEntry.pos,
      fov,
      userData: camEntry.userData,
    };
    cameras[chapterId] = entry;
    cameraList.push(entry);
  }

  // Hide empty anchor hierarchy after extracting world positions to skip per-frame traversal
  group.visible = false;

  return {
    hydrated: cameraList.length > 0 || poiList.length > 0,
    groupName: 'Japan_Cameras_POIs',
    cameras,
    cameraList,
    pois,
    poiList,
    nodes,
  };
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
  const mobileLightmapUrl = resolveAssetUrl('textures/japan_lightmap_mobile.webp', baseUrl);
  const desktopLightmapUrl = resolveAssetUrl('textures/japan_lightmap.webp', baseUrl);

  let glbResult: LoadedGlbResult | null = null;
  let lightmapResult: LoadedJapanLightmapResult = { texture: null, variant: 'none' };
  try {
    await MeshoptDecoder.ready;
    const gltfLoader = new GLTFLoader();
    gltfLoader.setMeshoptDecoder(MeshoptDecoder);
    const textureLoader = new THREE.TextureLoader();
    const [loadedGlb, loadedLightmap] = await Promise.all([
      loadJapanGlbWithFallback(
        gltfLoader,
        preferMobile,
        mobileGlbUrl,
        desktopGlbUrl,
      ),
      loadJapanLightmapWithFallback(
        textureLoader,
        preferMobile,
        mobileLightmapUrl,
        desktopLightmapUrl,
      ),
    ]);
    glbResult = loadedGlb;
    lightmapResult = loadedLightmap;
  } catch {
    return null;
  }

  if (!glbResult) {
    lightmapResult.texture?.dispose();
    return null;
  }

  const { gltf, variant: assetVariant } = glbResult;
  const japanLightmapTex = lightmapResult.texture;
  const lightmapVariant = lightmapResult.variant;
  const hasLightmap = japanLightmapTex !== null;
  const fallbackLightmapTex = hasLightmap ? null : createFallbackLightmapTexture();
  const activeLightmapTex: THREE.Texture = japanLightmapTex ?? fallbackLightmapTex!;

  const lookdevUniforms: SharedJapanLookdevUniforms = {
    uMotionTime: { value: 0 },
    uDayFactor: { value: 0 },
    uWinterWeight: { value: 0 },
    uLanternDrive: { value: 1 },
    uMatsuriBoost: { value: 0 },
    uHasLightmap: { value: hasLightmap ? 1.0 : 0.0 },
    uLanternBounceStrength: { value: preferMobile ? 3.55 : 3.25 },
    uSkyBounceColor: { value: NIGHT_JP_SKY_BOUNCE.clone() },
    uSkyBounceStrength: { value: NIGHT_JP_SKY_STRENGTH },
    uRimColor: { value: NIGHT_JP_RIM_COLOR.clone() },
    uRimStrength: { value: 0.15 },
    uMistColor: { value: NIGHT_JP_MIST_FALLBACK.clone() },
    uMistStrength: { value: 0.18 },
    uReducedMotion: { value: 0 },
    uChochinPulse: { value: 0 },
  };

  const root = gltf.scene;
  root.name = 'Japan_Sanctuary_Root';
  root.updateMatrixWorld(true);

  const blenderAnchors = extractJapanBlenderAnchors(root);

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
  const fabricMaterialCache = new Map<string, THREE.MeshStandardMaterial>();
  const foliageBindings: FoliageBinding[] = [];
  const seenFoliageMaterials = new Set<THREE.Material>();
  const farDetailCullables: FarDetailCullItem[] = [];
  let foundSeparateFabricNode = false;
  let sanctuaryArtSharedFlags: THREE.Vector4 | null = null;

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

  // Traverse scene graph: colliders, Physical->Standard downgrade, shadows, emissives, Master Look-Dev, foliage, LOD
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
          if (!Array.isArray(obj.material) && obj.geometry && obj.geometry.getAttribute('color')) {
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
          matName === 'Mat_JP_Detail_Emissive' ||
          mat.emissiveIntensity > 0.25)
      ) {
        hasEmissive = true;
        const isChochinMesh = name.includes('Chochin') || parentName.includes('Chochin');
        const key = isChochinMesh ? `chochin::${mat.uuid}` : `${bucket}::${mat.uuid}`;
        let isolated = isolatedEmissiveCache.get(key);
        if (!isolated) {
          isolated = mat.clone();
          isolated.name = `${mat.name || 'Mat_JP_Emissive'}__${isChochinMesh ? 'chochin' : bucket}`;
          delete isolated.userData.__japanLookdevPatched;
          isolated.onBeforeCompile = THREE.Material.prototype.onBeforeCompile;
          // Textured emissives (Vending display & Chochin) ALWAYS stay AgX tone-mapped AND share
          // the single 'japan-master-lookdev-v1' WebGL2 shader program (+0 extra programs!).
          const isTexturedEmissive = isolated.map !== null && isolated.emissiveMap !== null;
          isolated.toneMapped = isTexturedEmissive ? true : preferMobile;
          if (isTexturedEmissive) {
            patchJapanMasterLookdevMaterial(
              isolated,
              activeLightmapTex,
              lookdevUniforms,
              isChochinMesh ? SURFACE_FLAGS_CHOCHIN : SURFACE_FLAGS_DETAIL_EMISSIVE,
              true,
            );
          }
          isolatedEmissiveCache.set(key, isolated);
          emissiveBindings.push({
            material: isolated,
            bucket,
            baseColor: isolated.emissive.clone(),
            baseIntensity: Math.max(0.6, isolated.emissiveIntensity || 1.0),
          });
        }
        if (isolated.map && isolated.emissiveMap && !Array.isArray(obj.material) && obj.geometry?.getAttribute('color')) {
          obj.geometry.deleteAttribute('color');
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

    // Separate Enrich_*_Noren / Enrich_Shrine_Nobori fabric meshes get a cloned Mat_JP_Sanctuary_Art__fabric
    // sharing the exact same single 'japan-master-lookdev-v1' shader program with windSway = 1.0!
    const isFabricMesh = isFabricBreezeMesh(obj);
    if (isFabricMesh) {
      foundSeparateFabricNode = true;
      const curMats = getMaterials(obj.material);
      let fabricReplaced = false;
      const nextFabricMats = curMats.map((mat) => {
        if (!(mat instanceof THREE.MeshStandardMaterial) || !mat.map) return mat;
        let fabricClone = fabricMaterialCache.get(mat.uuid);
        if (!fabricClone) {
          fabricClone = mat.clone();
          fabricClone.name = `${mat.name || 'Mat_JP_Sanctuary_Art'}__fabric`;
          delete fabricClone.userData.__japanLookdevPatched;
          fabricClone.onBeforeCompile = THREE.Material.prototype.onBeforeCompile;
          patchJapanMasterLookdevMaterial(
            fabricClone,
            activeLightmapTex,
            lookdevUniforms,
            new THREE.Vector4(0.16, 1.0, 1.0, 0.62),
            false,
          );
          fabricMaterialCache.set(mat.uuid, fabricClone);
        }
        fabricReplaced = true;
        return fabricClone;
      });
      if (fabricReplaced) {
        obj.material = Array.isArray(obj.material) ? nextFabricMats : nextFabricMats[0]!;
      }
    }

    // Patch Foliage (`japan-foliage-lookdev-v1`) and Static PBR (`japan-master-lookdev-v1`) -> +0 extra WebGL2 programs!
    const inFoliage = isDescendantOf(obj, japanFoliageGroup);
    const isSingleMatMesh = !Array.isArray(obj.material);

    for (const mat of getMaterials(obj.material)) {
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
      const matName = mat.name || '';

      // 1) Uniform single-color Mat_JP_Gold_Brass stays vertexColors=false on standard untextured program
      if (matName.includes('Gold_Brass')) {
        if (mat.vertexColors) {
          mat.vertexColors = false;
          if (mat.color.r > 0.95 && mat.color.g > 0.95 && mat.color.b > 0.95) {
            mat.color.setHex(0xcfa24a);
          }
        }
        if (isSingleMatMesh && obj.geometry && obj.geometry.getAttribute('color')) {
          obj.geometry.deleteAttribute('color');
        }
        continue;
      }

      // 2) Botanical alpha-masked foliage cards (`Japan_Foliage` ONLY; never `Mat_JP_Bamboo_Stalk`!)
      const isAlphaFoliage = inFoliage || mat.alphaTest > 0;
      const foliageBucket = isAlphaFoliage ? classifyFoliageBucket(obj, matName, inFoliage) : null;
      if (foliageBucket) {
        if (!seenFoliageMaterials.has(mat)) {
          seenFoliageMaterials.add(mat);
          foliageBindings.push({ material: mat, bucket: foliageBucket });
          patchJapanFoliageMaterial(mat, lookdevUniforms);
        }
        if (mat.alphaTest > 0) {
          mat.side = THREE.DoubleSide;
        }
        continue;
      }

      // 3) ALL opaque baked textured Japan_Static materials (6+ Nano Banana PBR + Detail_Atlas + Sanctuary_Art)
      //    compile into ONE SINGLE 'japan-master-lookdev-v1' WebGL2 shader program!
      if (mat.map && !mat.transparent && mat.alphaTest === 0) {
        if (isSingleMatMesh && obj.geometry && obj.geometry.getAttribute('color')) {
          obj.geometry.deleteAttribute('color');
        }
        if (!mat.userData.__japanLookdevPatched) {
          const flags = resolveJapanSurfaceFlags(matName, name, false);
          // Rigid Sanctuary_Art starts with windSway = 0.0 (flipped to 1.0 only if merged GLB has no separate Noren/Nobori nodes)
          if (matName.includes('Sanctuary_Art') && !matName.includes('__fabric')) {
            flags.y = 0.0;
            sanctuaryArtSharedFlags = flags;
          }
          patchJapanMasterLookdevMaterial(
            mat,
            activeLightmapTex,
            lookdevUniforms,
            flags,
            false,
          );
        }
        continue;
      }

      // 4) Any remaining opaque untextured vertex-colored Japan_Static material (Mat_JP_Stone_Matte / Mat_JP_Lacquer_Semi)
      //    replaces its own single vertexColors program 1-for-1 (+0 extra programs; UV2-guarded for Koi_Fish!).
      if (!mat.map && !mat.transparent && mat.alphaTest === 0 && mat.vertexColors) {
        if (!mat.userData.__japanLookdevPatched) {
          const flags = resolveJapanSurfaceFlags(matName, name, false);
          flags.y = 0.0;
          patchJapanMasterLookdevMaterial(
            mat,
            activeLightmapTex,
            lookdevUniforms,
            flags,
            false,
          );
        }
      }
    }

    // Selective directional shadows: only primary landmarks (Torii, Tea Pavilion, Inari Honden,
    // Kawara roofs, bamboo culms, tree trunks & large canopies) cast directional shadows; all
    // Detail_*/W2_*/CD_* micro-props, brass/lacquer small items, ground/plinth & art planes do not.
    const combinedNames = `${parentName} ${name}`;
    let hasNoShadowSubstring = false;
    for (let sIdx = 0; sIdx < NO_SHADOW_JAPAN_SUBSTRINGS.length; sIdx++) {
      if (combinedNames.includes(NO_SHADOW_JAPAN_SUBSTRINGS[sIdx]!)) {
        hasNoShadowSubstring = true;
        break;
      }
    }
    const allNoShadowMaterials =
      !inFoliage &&
      getMaterials(obj.material).every((m) => NO_SHADOW_JAPAN_MATERIALS.has(m.name || ''));

    obj.castShadow = !hasNoShadowSubstring && !allNoShadowMaterials;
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

  // Legacy merged-GLB compatibility: if Noren/Nobori were merged into Japan_Static_Merged,
  // enable world-anchored fabric breeze regions on Mat_JP_Sanctuary_Art (Fusuma/Map/Gravel stay 100% rigid!).
  if (!foundSeparateFabricNode && sanctuaryArtSharedFlags !== null) {
    (sanctuaryArtSharedFlags as THREE.Vector4).y = 1.0;
  }

  // Dispose replaced MeshPhysicalMaterial wrappers
  for (const oldMat of replacedPhysicalMaterials) {
    oldMat.dispose();
  }
  replacedPhysicalMaterials.clear();

  // Bind custom Koi Pond & Onsen animated water shaders (sharing live Kyoto valley mist uniform!)
  const koiPondWaterMesh = findNamedMesh(japanWaterGroup ?? undefined, root, 'Japan_Koi_Pond_Water');
  const koiPondWater = createKoiPondWaterMaterial(lookdevUniforms);
  if (koiPondWaterMesh) {
    koiPondWaterMesh.material = koiPondWater.material;
    koiPondWaterMesh.castShadow = false;
    koiPondWaterMesh.receiveShadow = false;
    koiPondWaterMesh.renderOrder = 2;
  }

  const onsenWaterMesh = findNamedMesh(japanWaterGroup ?? undefined, root, 'Japan_Onsen_Water');
  const onsenWater = createOnsenWaterMaterial(lookdevUniforms);
  if (onsenWaterMesh) {
    onsenWaterMesh.material = onsenWater.material;
    onsenWaterMesh.castShadow = false;
    onsenWaterMesh.receiveShadow = false;
    onsenWaterMesh.renderOrder = 2;
  }

  // Live main PerspectiveCamera world-position tracker (zero allocations, shadow-camera safe)
  let liveCamX = 20.2;
  let liveCamY = 13.4;
  let liveCamZ = 21.6;
  const captureMainCameraPos = (
    _renderer: THREE.WebGLRenderer,
    _scene: THREE.Scene,
    cam: THREE.Camera,
  ): void => {
    if ((cam as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const e = cam.matrixWorld.elements;
      liveCamX = e[12]!;
      liveCamY = e[13]!;
      liveCamZ = e[14]!;
    }
  };

  // 1-draw-call feathered atmospheric lantern & Onsen mist halos (0 extra PointLights!)
  const glowHalos = createJapanGlowHalos();
  glowHalos.uniforms.uHasLightmap.value = hasLightmap ? 1.0 : 0.0;
  glowHalos.mesh.onBeforeRender = captureMainCameraPos;
  root.add(glowHalos.mesh);

  // Also attach camera tracker to an always-visible opaque static mesh so daylight frames stay exact
  let boundStaticCamProbe = false;
  root.traverse((obj) => {
    if (!boundStaticCamProbe && obj instanceof THREE.Mesh && obj !== glowHalos.mesh && obj.visible) {
      const prevHook = obj.onBeforeRender;
      obj.onBeforeRender = (renderer, scene, camera, geometry, material, group) => {
        if (prevHook) prevHook.call(obj, renderer, scene, camera, geometry, material, group);
        captureMainCameraPos(renderer, scene, camera);
      };
      boundStaticCamProbe = true;
    }
  });

  // GPU Onsen Steam Plume (28 mobile / 44 desktop; starts hidden on Mobile Eco wide view to save 1 boot shader program)
  const onsenSteam = createOnsenSteamPlume(preferMobile);
  onsenSteam.points.visible = !preferMobile;
  root.add(onsenSteam.points);

  // Unified 1-Draw-Call Organic Micro-Life VFX (Fireflies, Shrine/Jizo Incense Wisps, Koi/Onsen Ripple Sparkles).
  // Mounted Desktop/Ultra-only (`mountOnMobile: false`) so Mobile Eco stays strictly +0 programs (<=48) & +0 calls (<=120).
  const microVfx = createJapanMicroVfx(preferMobile, { mountOnMobile: false });
  microVfx.attachTo(root);

  // Live 256x256 Retro Jihanki Display (`vendingCanvas.ts`) mounted on `Emissive_JP_Vending_Display`.
  // Clones the already-patched `'japan-master-lookdev-v1'` material -> strictly +0 shader programs & +0 draw calls!
  const vendingDisplayMesh = findNamedMesh(
    japanEmissiveGroup ?? undefined,
    root,
    'Emissive_JP_Vending_Display',
  );
  const vendingDisplay: VendingDisplayController | null = vendingDisplayMesh
    ? createVendingDisplayController(vendingDisplayMesh)
    : null;

  // Optional tiny meshes hidden only in wide isometric diorama (100% visible when < 18m close)
  const vendingGlassMesh = findNamedMesh(props.Prop_Vending_Machine, root, 'Vending_Showcase_Glass');
  const onsenGlowMesh = findNamedMesh(japanEmissiveGroup ?? undefined, root, 'Emissive_JP_Onsen_Glow');
  const waterTricklesGlassMesh = findNamedMesh(japanWaterGroup ?? undefined, root, 'Japan_Water_Trickles_Glass');
  const shishiStandMesh = findNamedMesh(props.Prop_Shishi_Odoshi, root, 'Shishi_Odoshi_Stand');
  const jizoSculptMesh = findNamedMesh(props.Prop_Jizo_Shrine, root, 'Jizo_Shrine_Sculpt');

  // Resolve live Blender detail pivots (`Furin_WindChime_Pivot` & `Ukibune_Sake_Tray_Pivot`) under `Japan_Dynamic`
  const furinPivot = findExactPivotNode(
    japanDynamicGroup ?? undefined,
    root,
    'Furin_WindChime_Pivot',
  );
  const furinBaseRotX = furinPivot ? furinPivot.rotation.x : 0;
  const furinBaseRotZ = furinPivot ? furinPivot.rotation.z : 0;

  const ukibunePivot = findExactPivotNode(
    japanDynamicGroup ?? undefined,
    root,
    'Ukibune_Sake_Tray_Pivot',
  );
  const ukibuneBasePosY = ukibunePivot ? ukibunePivot.position.y : 0.22;
  const ukibuneBaseRotX = ukibunePivot ? ukibunePivot.rotation.x : 0;
  const ukibuneBaseRotZ = ukibunePivot ? ukibunePivot.rotation.z : 0;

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

  // Resolve optional decorative cranes if present (pure cinema GLB omits floating game-pickup cranes)
  const craneEntries: CraneEntry[] = [];
  const resolvedCranePositions: [number, number, number][] = [];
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
      resolvedCranePositions.push([worldScratch.x, worldScratch.y, worldScratch.z]);
    }
    craneEntries.push({ index: i, node });
  }
  // Keep graceful fallback array length if external callers index cranePositions safely
  if (craneEntries.length === 0) {
    // Pure Kyoto sanctuary cinema mode: no floating collectible cranes
    void DEFAULT_CRANE_POSITIONS;
  }

  // Animation & 6-Tactile-Reaction state (zero per-frame heap allocations)
  let initialized = false;
  let lastRawTime = 0;
  let motionTime = 0;
  let koiSwimTime = 0;
  let steamMotionTime = 0;
  let shishiTimer = 0;
  let suzuSwingEnergy = 0;
  let suzuSwingPhase = 0;
  let lanternWaveAge = -1;
  let furinRingTau = -1;
  let chochinPulseTimer = 0;
  let koiSurgeTimer = 0;
  let onsenSurgeTau = -1;
  let vendingPulseTimer = 0;
  let shrinePulseTimer = 0;
  let inariBurstActiveTimer = 0;
  let currentDrinkIndex = 0;
  let lastSyncedDrinkIndex = 0;
  let effectiveLanternDrive = 1;
  let effectiveMatsuriBoost = 0;
  let effectiveOnsenSteam = 1;
  let lastSeasonTint = -999;
  let lastSinglePass: boolean | null = null;
  let lastIsMobile: boolean | null = null;
  let lastMicroVfxDisabled: boolean | null = null;
  let lastMicroVfxWideCulled: boolean | null = null;
  let wasIndoorCulled = false;
  let onsenDistCulled = true;
  let wideMicroVfxDistCulled = true;
  const microVfxOptsScratch: { fireflyIntensity: number; koiRippleBoost: number } = {
    fireflyIntensity: 1,
    koiRippleBoost: 1,
  };

  // 1) Torii Gate: 15-lantern warm golden wave (65ms per lantern across Japan_Glow_Halos, +0 calls/programs)
  const triggerToriiLanternWave = (): void => {
    lanternWaveAge = 0;
    glowHalos.uniforms.uWaveAge.value = 0;
  };

  // 2) Tea Pavilion: Brass Furin wind-chime ring burst + gentle warm Chochin glow pulse
  const triggerFurinChime = (): void => {
    furinRingTau = 0;
    chochinPulseTimer = CHOCHIN_PULSE_DURATION_SEC;
  };

  // 3) Zen Garden: Shishi-odoshi bamboo clack + 4s joyful Koi Pond swim speed & golden ripple surge
  const triggerShishiClack = (): void => {
    // Jump directly to the tip-down strike phase inside the 9s cycle
    shishiTimer = SHISHI_FILL_SECONDS;
    koiSurgeTimer = KOI_SURGE_DURATION_SEC;
  };

  // 4) Inari Shrine: Swing brass Suzu bell + 12-firefly golden burst in japanMicroVfx (+0 calls/programs)
  const triggerSuzuBell = (): void => {
    suzuSwingEnergy = 1.0;
    suzuSwingPhase = 0.04;
    shrinePulseTimer = SHRINE_PULSE_DURATION_SEC;
    inariBurstActiveTimer = 3.85;
    microVfx.triggerInariFireflyBurst();
  };

  // 5) Yuzu Onsen: 2.2x geothermal steam plume surge for 4.5s + bob floating Ukibune sake tray
  const triggerOnsenSurge = (): void => {
    onsenSurgeTau = 0;
  };

  // 6) Retro Jihanki: Immediate live 256x256 vendingCanvas redraw + warm dispense pulse
  const selectVendingDrink = (index: number): void => {
    if (!Number.isFinite(index)) return;
    currentDrinkIndex = Math.trunc(index);
    lastSyncedDrinkIndex = currentDrinkIndex;
    vendingPulseTimer = VENDING_PULSE_DURATION_SEC;
    vendingDisplay?.selectDrink(currentDrinkIndex);
  };

  const triggerCraneBurst = (_index: number): void => {
    // Serene pure-cinema sanctuary: floating game-pickup bursts disabled (harmless no-op)
  };

  const update = (params: JapanWorldFrameParams): void => {
    let stepDt = 0;
    if (!initialized) {
      initialized = true;
      lastRawTime = params.time;
      motionTime = params.time;
      koiSwimTime = params.time;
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

    // Advance 6 tactile sanctuary reaction timers (zero allocations)
    if (lanternWaveAge >= 0) {
      lanternWaveAge += stepDt;
      if (lanternWaveAge >= LANTERN_WAVE_DURATION_SEC) {
        lanternWaveAge = -1;
      }
    }
    if (furinRingTau >= 0) {
      furinRingTau += stepDt;
      if (furinRingTau >= FURIN_RING_DURATION_SEC) {
        furinRingTau = -1;
      }
    }
    if (chochinPulseTimer > 0) {
      chochinPulseTimer = Math.max(0, chochinPulseTimer - stepDt);
    }
    if (koiSurgeTimer > 0) {
      koiSurgeTimer = Math.max(0, koiSurgeTimer - stepDt);
    }
    if (onsenSurgeTau >= 0) {
      onsenSurgeTau += stepDt;
      if (onsenSurgeTau >= ONSEN_SURGE_DURATION_SEC) {
        onsenSurgeTau = -1;
      }
    }
    if (vendingPulseTimer > 0) {
      vendingPulseTimer = Math.max(0, vendingPulseTimer - stepDt);
    }
    if (shrinePulseTimer > 0) {
      shrinePulseTimer = Math.max(0, shrinePulseTimer - stepDt);
    }
    if (inariBurstActiveTimer > 0) {
      inariBurstActiveTimer = Math.max(0, inariBurstActiveTimer - stepDt);
    }

    // Smooth envelopes for each active tactile reaction
    const chochinPulseEnv =
      chochinPulseTimer > 0
        ? Math.sin((chochinPulseTimer / CHOCHIN_PULSE_DURATION_SEC) * Math.PI)
        : 0;
    const koiSurgeEnv =
      koiSurgeTimer > 0
        ? smoothstep(0, 0.45, KOI_SURGE_DURATION_SEC - koiSurgeTimer) *
          smoothstep(0, 1.15, koiSurgeTimer)
        : 0;
    const onsenSurgeEnv =
      onsenSurgeTau >= 0
        ? smoothstep(0, 0.35, onsenSurgeTau) *
          (1.0 - smoothstep(ONSEN_SURGE_DURATION_SEC - 1.1, ONSEN_SURGE_DURATION_SEC, onsenSurgeTau))
        : 0;
    const vendingPulseEnv =
      vendingPulseTimer > 0
        ? Math.sin((vendingPulseTimer / VENDING_PULSE_DURATION_SEC) * Math.PI * 0.5)
        : 0;
    const shrinePulseEnv =
      shrinePulseTimer > 0
        ? Math.sin((shrinePulseTimer / SHRINE_PULSE_DURATION_SEC) * Math.PI)
        : 0;
    const lanternWaveGlobalEnv =
      lanternWaveAge >= 0
        ? smoothstep(0, 0.25, lanternWaveAge) *
          (1.0 - smoothstep(LANTERN_WAVE_DURATION_SEC - 0.9, LANTERN_WAVE_DURATION_SEC, lanternWaveAge))
        : 0;

    koiSwimTime += stepDt * motionScale * (1.0 + 1.35 * koiSurgeEnv);

    // Continuous diurnal `timePhase` evaluation (100% backward compatible when omitted!)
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
        ? computeJapanMoodWeightsInto(atm.phase, SCRATCH_JP_MOOD)
        : null;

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

    // 1. Smart Indoor LOD Culling (strictly inside Nordic cabin) + Wide Isometric Tiny-Submesh LOD
    //    CRITICAL MOBILE DRAW-CALL GUARD: Furin hidden >= 18m wide overview (`hideTinyInWideDiorama`);
    //    Ukibune hidden >= 18m Mobile Eco wide overview (`hideMobileWideExtras`; always visible on Desktop Ultra & < 18m!).
    const hideTinyInWideDiorama = params.viewMode === 'isometric';
    const hideMobileWideExtras = params.singlePass && hideTinyInWideDiorama;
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
    if (furinPivot && furinPivot.visible === hideTinyInWideDiorama) {
      furinPivot.visible = !hideTinyInWideDiorama;
    }
    if (vendingGlassMesh && vendingGlassMesh.visible === hideTinyInWideDiorama) {
      vendingGlassMesh.visible = !hideTinyInWideDiorama;
    }
    if (onsenGlowMesh && onsenGlowMesh.visible === hideTinyInWideDiorama) {
      onsenGlowMesh.visible = !hideTinyInWideDiorama;
    }
    if (waterTricklesGlassMesh && waterTricklesGlassMesh.visible === hideTinyInWideDiorama) {
      waterTricklesGlassMesh.visible = !hideTinyInWideDiorama;
    }
    if (shishiStandMesh && shishiStandMesh.visible === hideTinyInWideDiorama) {
      shishiStandMesh.visible = !hideTinyInWideDiorama;
    }
    if (jizoSculptMesh && jizoSculptMesh.visible === hideTinyInWideDiorama) {
      jizoSculptMesh.visible = !hideTinyInWideDiorama;
    }
    if (ukibunePivot && ukibunePivot.visible === hideMobileWideExtras) {
      ukibunePivot.visible = !hideMobileWideExtras;
    }
    if (onsenWaterMesh && onsenWaterMesh.visible === hideMobileWideExtras) {
      onsenWaterMesh.visible = !hideMobileWideExtras;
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

    // Diurnal lantern & warm GI modulation (vivid at Blue Hour & Midnight, romantic at Dusk 0.84, auto-dimmed at Dawn/Noon)
    const phaseLanternScale =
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
        : 1.0 - 0.72 * dayFactor;
    const lanternDrive = effectiveLanternDrive * phaseLanternScale;
    const vendingDrive = 0.24 + 0.86 * (1.0 - dayFactor * 0.85);
    const onsenHaloDrive =
      effectiveOnsenSteam *
      (0.35 + 0.65 * Math.max(1.0 - dayFactor, mood ? mood.dusk * 0.6 : 0)) *
      (1.0 + 0.45 * onsenSurgeEnv);

    glowHalos.uniforms.uTime.value = motionTime;
    glowHalos.uniforms.uLanternDrive.value = lanternDrive;
    glowHalos.uniforms.uVendingDrive.value = vendingDrive;
    glowHalos.uniforms.uOnsenDrive.value = onsenHaloDrive;
    glowHalos.uniforms.uMatsuriBoost.value = effectiveMatsuriBoost;
    glowHalos.uniforms.uReducedMotion.value = params.reducedMotion ? 1.0 : 0.0;
    glowHalos.uniforms.uWaveAge.value = lanternWaveAge;
    glowHalos.uniforms.uChochinPulse.value = chochinPulseEnv;
    glowHalos.uniforms.uVendingPulse.value = vendingPulseEnv;
    glowHalos.uniforms.uShrinePulse.value = shrinePulseEnv;
    glowHalos.uniforms.uOnsenPulse.value = onsenSurgeEnv;
    const hasHaloReaction =
      lanternWaveAge >= 0 ||
      chochinPulseEnv > 0.004 ||
      vendingPulseEnv > 0.004 ||
      shrinePulseEnv > 0.004 ||
      onsenSurgeEnv > 0.004;
    glowHalos.mesh.visible =
      hasHaloReaction ||
      lanternDrive > 0.004 ||
      vendingDrive > 0.004 ||
      onsenHaloDrive > 0.004;

    // 2B. Sync Master Look-Dev Cycles UV2 RGB Lightmap, Moonlit Rim & Kyoto Valley Mist uniforms (0 allocations!)
    const seasonIdxA = Math.floor(seasonWrapped) % 4;
    const seasonIdxB = (seasonIdxA + 1) % 4;
    const seasonFrac = seasonWrapped - Math.floor(seasonWrapped);
    SCRATCH_JP_SKY_A.copy(DAY_JP_SKY_BOUNCE[seasonIdxA]!);
    SCRATCH_JP_SKY_B.copy(DAY_JP_SKY_BOUNCE[seasonIdxB]!);
    SCRATCH_JP_SKY_A.lerp(SCRATCH_JP_SKY_B, seasonFrac);
    const daySkyStr =
      DAY_JP_SKY_STRENGTH[seasonIdxA]! * (1 - seasonFrac) +
      DAY_JP_SKY_STRENGTH[seasonIdxB]! * seasonFrac;
    const nightSkyStr = NIGHT_JP_SKY_STRENGTH + winterWeight * 0.10;

    let skyBounceStrength = nightSkyStr + (daySkyStr - nightSkyStr) * dayFactor;
    let lanternBounceBase = params.singlePass ? 3.55 : 3.25;
    let effectiveLookdevDay = dayFactor;

    lookdevUniforms.uSkyBounceColor.value
      .copy(NIGHT_JP_SKY_BOUNCE)
      .lerp(SCRATCH_JP_SKY_A, dayFactor);
    lookdevUniforms.uRimColor.value
      .copy(NIGHT_JP_RIM_COLOR)
      .lerp(DAY_JP_RIM_COLOR, dayFactor);

    if (mood && atm) {
      if (mood.midnight > 0.001) {
        lookdevUniforms.uSkyBounceColor.value.lerp(MIDNIGHT_JP_SKY_BOUNCE, mood.midnight * 0.78);
        lookdevUniforms.uRimColor.value.lerp(MIDNIGHT_JP_RIM_COLOR, mood.midnight * 0.72);
      }
      if (mood.dawn > 0.001) {
        lookdevUniforms.uSkyBounceColor.value.lerp(DAWN_JP_SKY_BOUNCE, mood.dawn * 0.58);
        lookdevUniforms.uRimColor.value.lerp(DAWN_JP_RIM_COLOR, mood.dawn * 0.70);
      }
      if (mood.dusk > 0.001) {
        lookdevUniforms.uSkyBounceColor.value.lerp(DUSK_JP_SKY_BOUNCE, mood.dusk * 0.72);
        lookdevUniforms.uRimColor.value.lerp(DUSK_JP_RIM_COLOR, mood.dusk * 0.78);
      }
      const skyScale =
        1.0 * mood.blueHour +
        Math.max(0.55, atm.skyBounceWeight / 0.22) * mood.midnight +
        0.94 * mood.dawn +
        1.0 * mood.noon +
        0.84 * mood.dusk;
      skyBounceStrength *= skyScale;

      const warmGiScale =
        1.0 * mood.blueHour +
        Math.min(1.16, atm.warmGiWeight * 0.98) * mood.midnight +
        0.65 * mood.dawn +
        0.55 * mood.noon +
        (1.22 + 0.14 * atm.goldenFactor) * mood.dusk;
      lanternBounceBase *= warmGiScale;
      // Preserve rich golden dusk lantern bounce in `japan-master-lookdev-v1` (which uses `1 - 0.68*uDayFactor`)
      effectiveLookdevDay = clamp01(dayFactor - mood.dusk * 0.34);
    }

    lookdevUniforms.uMotionTime.value = motionTime;
    lookdevUniforms.uDayFactor.value = effectiveLookdevDay;
    lookdevUniforms.uWinterWeight.value = winterWeight;
    lookdevUniforms.uLanternDrive.value = effectiveLanternDrive;
    lookdevUniforms.uMatsuriBoost.value = effectiveMatsuriBoost;
    lookdevUniforms.uLanternBounceStrength.value =
      lanternBounceBase + lanternWaveGlobalEnv * 0.62 + chochinPulseEnv * 0.22;
    lookdevUniforms.uSkyBounceStrength.value = skyBounceStrength;
    lookdevUniforms.uRimStrength.value =
      (0.15 + 0.06 * winterWeight) *
      (1.0 - 0.68 * effectiveLookdevDay) *
      (mood ? 1.0 + 0.16 * mood.midnight + 0.24 * mood.dusk : 1.0);
    if (params.skyMistColor) {
      lookdevUniforms.uMistColor.value.copy(params.skyMistColor);
    } else {
      SCRATCH_JP_MIST.copy(NIGHT_JP_MIST_FALLBACK).lerp(DAY_JP_MIST_FALLBACK, dayFactor);
      lookdevUniforms.uMistColor.value.copy(SCRATCH_JP_MIST);
    }
    lookdevUniforms.uMistStrength.value =
      (0.18 + 0.04 * Math.max(autumnWeight, winterWeight)) *
      (1.0 - 0.72 * effectiveLookdevDay);
    lookdevUniforms.uReducedMotion.value = params.reducedMotion ? 1.0 : 0.0;
    lookdevUniforms.uChochinPulse.value = chochinPulseEnv;

    // 3. Sync GLB emissive materials (with singlePass AgX toneMapped parity & diurnal dimming)
    const singlePassChanged = lastSinglePass !== params.singlePass;
    lastSinglePass = params.singlePass;
    const hdrScale = params.singlePass ? 0.92 : 1.75;
    const emissiveNightFactor = clamp01(phaseLanternScale);

    for (let i = 0; i < emissiveBindings.length; i++) {
      const b = emissiveBindings[i]!;
      const hasEmissiveMap = b.material.emissiveMap !== null;
      if (singlePassChanged) {
        // Textured emissive surfaces (Vending Showcase & Washi Chochin) ALWAYS stay AgX tone-mapped
        // so colorful drink cans, ¥ prices, hot/cold badges & sumi-e ink never clip to white bloom.
        b.material.toneMapped = hasEmissiveMap ? true : params.singlePass;
      }
      if (hasEmissiveMap) {
        const texturedNight = 0.65 + 0.55 * emissiveNightFactor;
        const texturedCap = params.singlePass ? 1.05 : 1.28;
        if (b.bucket === 'vending') {
          b.material.emissiveIntensity = Math.min(texturedCap, texturedNight * 1.12);
        } else {
          const isChochinMat = b.material.name.includes('__chochin');
          const pulseBoost = isChochinMat
            ? 1.0 + chochinPulseEnv * 0.14 + lanternWaveGlobalEnv * 0.12
            : 1.0 + lanternWaveGlobalEnv * 0.16;
          const lanternBoost = effectiveLanternDrive * (1.0 + 0.22 * effectiveMatsuriBoost) * pulseBoost;
          b.material.emissiveIntensity = Math.min(texturedCap, Math.max(0.28, lanternBoost * texturedNight * 1.15));
        }
        continue;
      }
      if (b.bucket === 'lantern') {
        const drive =
          effectiveLanternDrive *
          (0.24 + 0.88 * emissiveNightFactor) *
          (1.0 + 0.35 * effectiveMatsuriBoost + 0.26 * lanternWaveGlobalEnv);
        b.material.emissiveIntensity = b.baseIntensity * drive * hdrScale;
      } else if (b.bucket === 'vending') {
        const drive = (0.55 + 0.65 * emissiveNightFactor) * (1.0 + 0.22 * vendingPulseEnv);
        b.material.emissiveIntensity = b.baseIntensity * drive * (params.singlePass ? 0.88 : 1.35);
      } else if (b.bucket === 'onsen') {
        const pulse = (0.88 + 0.12 * Math.sin(motionTime * 1.4)) * (1.0 + 0.25 * onsenSurgeEnv);
        b.material.emissiveIntensity =
          b.baseIntensity * effectiveOnsenSteam * pulse * (0.55 + 0.65 * emissiveNightFactor) * hdrScale;
      } else {
        // Golden collectible crane shimmer
        const shimmer = 0.82 + 0.18 * Math.sin(motionTime * 2.6);
        b.material.emissiveIntensity = b.baseIntensity * shimmer * (params.singlePass ? 0.95 : 1.45);
      }
    }

    // 4. Water shaders (Koi Pond + bridge Fresnel lift + Shishi Koi surge & Onsen)
    koiPondWater.uniforms.uTime.value = motionTime;
    koiPondWater.uniforms.uDayFactor.value = effectiveLookdevDay;
    koiPondWater.uniforms.uWinterWeight.value = winterWeight;
    koiPondWater.uniforms.uLanternDrive.value =
      effectiveLanternDrive * (0.4 + 0.75 * emissiveNightFactor) * (1.0 + 0.22 * lanternWaveGlobalEnv);
    koiPondWater.uniforms.uMatsuriBoost.value = effectiveMatsuriBoost;
    koiPondWater.uniforms.uKoiSurge.value = koiSurgeEnv;
    koiPondWater.uniforms.uReducedMotion.value = params.reducedMotion ? 1.0 : 0.0;

    onsenWater.uniforms.uTime.value = motionTime;
    onsenWater.uniforms.uDayFactor.value = effectiveLookdevDay;
    onsenWater.uniforms.uWinterWeight.value = winterWeight;
    onsenWater.uniforms.uOnsenSteaming.value = Math.min(1.4, effectiveOnsenSteam * (1.0 + 0.38 * onsenSurgeEnv));
    onsenWater.uniforms.uLanternDrive.value = effectiveLanternDrive * (0.35 + 0.75 * emissiveNightFactor);
    onsenWater.uniforms.uReducedMotion.value = params.reducedMotion ? 1.0 : 0.0;

    // 5. Camera position & Live 256x256 Retro Jihanki CanvasTexture update (+0 programs, +0 draw calls)
    const camX = params.cameraPos ? params.cameraPos[0] : liveCamX;
    const camY = params.cameraPos ? params.cameraPos[1] : liveCamY;
    const camZ = params.cameraPos ? params.cameraPos[2] : liveCamZ;
    SCRATCH_CAM_POS.set(camX, camY, camZ);

    const requestedDrink = params.activeDrinkIndex ?? params.vendingDrinkIndex;
    if (requestedDrink !== undefined && Number.isFinite(requestedDrink)) {
      const nextDrink = Math.trunc(requestedDrink);
      if (nextDrink !== lastSyncedDrinkIndex) {
        currentDrinkIndex = nextDrink;
        lastSyncedDrinkIndex = nextDrink;
        vendingPulseTimer = VENDING_PULSE_DURATION_SEC;
      }
    }
    if (vendingDisplay) {
      vendingDisplay.update(
        stepDt,
        params.time,
        SCRATCH_CAM_POS,
        currentDrinkIndex,
        dayFactor,
        params.isIdle === true,
        params.reducedMotion,
        false,
      );
    }

    // 5A. Onsen GPU Steam Plume (28 mobile / 44 desktop; 2.2x surge for 4.5s on triggerOnsenSurge!)
    const onsenDx = camX - ONSEN_STEAM_ORIGIN[0];
    const onsenDy = camY - ONSEN_STEAM_ORIGIN[1];
    const onsenDz = camZ - ONSEN_STEAM_ORIGIN[2];
    const onsenDistSq = onsenDx * onsenDx + onsenDy * onsenDy + onsenDz * onsenDz;
    if (!onsenDistCulled && onsenDistSq > ONSEN_CULL_HIDE_DIST_SQ) {
      onsenDistCulled = true;
    } else if (onsenDistCulled && onsenDistSq < ONSEN_CULL_SHOW_DIST_SQ) {
      onsenDistCulled = false;
    }

    const surgeOverridesCull = onsenSurgeEnv > 0.02 && onsenDistSq < 36.0 * 36.0;
    const pauseOnsenSteam =
      playerStrictlyInside ||
      hideMobileWideExtras ||
      (onsenDistCulled && !surgeOverridesCull) ||
      effectiveOnsenSteam <= 0.004;

    if (pauseOnsenSteam) {
      if (onsenSteam.points.visible) {
        onsenSteam.points.visible = false;
      }
    } else {
      if (lastIsMobile !== params.isMobile) {
        lastIsMobile = params.isMobile;
        onsenSteam.geometry.setDrawRange(
          0,
          params.isMobile ? ONSEN_STEAM_MOBILE_COUNT : ONSEN_STEAM_DESKTOP_COUNT,
        );
      }
      steamMotionTime += stepDt * motionScale * (1.0 + 0.45 * onsenSurgeEnv);
      const baseSteamBoost = 1.0 + 0.45 * winterWeight + 0.20 * autumnWeight;
      const steamBoost = baseSteamBoost * (1.0 + 1.2 * onsenSurgeEnv); // Exact 2.2x geothermal surge peak!
      onsenSteam.uniforms.uMotionTime.value = steamMotionTime;
      onsenSteam.uniforms.uDayFactor.value = dayFactor;
      onsenSteam.uniforms.uWinterWeight.value = winterWeight;
      onsenSteam.uniforms.uSteamBoost.value = steamBoost;
      onsenSteam.uniforms.uOnsenSteaming.value = effectiveOnsenSteam;
      onsenSteam.uniforms.uReducedMotion.value = params.reducedMotion ? 1.0 : 0.0;
      onsenSteam.uniforms.uPixelRatio.value =
        typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
      if (!onsenSteam.points.visible) {
        onsenSteam.points.visible = true;
      }
    }

    // 5B. Unified Organic Micro-Life VFX (paused & hidden on Mobile Eco; stays active on Desktop during Inari burst!)
    const camOriginDistSq = camX * camX + camY * camY + camZ * camZ;
    if (!wideMicroVfxDistCulled && camOriginDistSq > WIDE_MICRO_VFX_HIDE_DIST_SQ) {
      wideMicroVfxDistCulled = true;
    } else if (wideMicroVfxDistCulled && camOriginDistSq < WIDE_MICRO_VFX_SHOW_DIST_SQ) {
      wideMicroVfxDistCulled = false;
    }
    const disableMicroVfx = params.singlePass;
    if (
      lastMicroVfxDisabled !== disableMicroVfx ||
      lastMicroVfxWideCulled !== hideTinyInWideDiorama
    ) {
      lastMicroVfxDisabled = disableMicroVfx;
      lastMicroVfxWideCulled = hideTinyInWideDiorama;
      microVfx.setMobileMode(disableMicroVfx, hideTinyInWideDiorama);
    }
    const keepForInariBurst = inariBurstActiveTimer > 0 && !disableMicroVfx;
    const pauseMicroVfx =
      disableMicroVfx ||
      playerStrictlyInside ||
      (!keepForInariBurst &&
        hideTinyInWideDiorama &&
        (params.isMobile || (onsenDistCulled && wideMicroVfxDistCulled)));
    if (microVfx.points.parent !== null) {
      const wantMicroVisible = !pauseMicroVfx;
      if (microVfx.points.visible !== wantMicroVisible) {
        microVfx.points.visible = wantMicroVisible;
      }
      if (wantMicroVisible) {
        const fireflyEmergence =
          mood !== null && atm !== null
            ? clamp01(Math.max(atm.fireflyIntensity, mood.dusk * 0.48))
            : 1.0 - smoothstep(0.08, 0.35, dayFactor);
        microVfxOptsScratch.fireflyIntensity = fireflyEmergence;
        microVfxOptsScratch.koiRippleBoost = 1.0 + 0.85 * koiSurgeEnv;
        microVfx.update(
          params.time,
          dayFactor,
          seasonWrapped,
          params.reducedMotion,
          microVfxOptsScratch as JapanMicroVfxUpdateOptions,
        );
      }
    }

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

    // 7. Shishi-odoshi periodic 9s tip + damped bounce (skip trig & matrix dirtying when hidden in wide view)
    if (shishiArmPivot) {
      shishiTimer = (shishiTimer + stepDt) % SHISHI_CYCLE_SECONDS;
      if (shishiArmPivot.visible && !playerStrictlyInside) {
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
        const nextRot = (shishiTipAxis === 'x' ? shishiBaseRotX : shishiBaseRotZ) + tipAngle;
        if (shishiTipAxis === 'x') {
          if (Math.abs(shishiArmPivot.rotation.x - nextRot) > 1e-5) {
            shishiArmPivot.rotation.x = nextRot;
          }
        } else if (Math.abs(shishiArmPivot.rotation.z - nextRot) > 1e-5) {
          shishiArmPivot.rotation.z = nextRot;
        }
      }
    }

    // 8. Shrine Suzu Bell damped pendulum oscillation
    if (suzuPivot && suzuSwingEnergy > 0.001) {
      suzuSwingPhase += stepDt;
      suzuSwingEnergy *= Math.exp(-stepDt * 2.35);
      if (suzuPivot.visible) {
        const swayX = suzuSwingEnergy * 0.42 * Math.sin(suzuSwingPhase * 11.5);
        const swayZ = suzuSwingEnergy * 0.14 * Math.cos(suzuSwingPhase * 8.4);
        suzuPivot.rotation.x = suzuBaseRotX + swayX;
        suzuPivot.rotation.z = suzuBaseRotZ + swayZ;
      }
      if (suzuSwingEnergy <= 0.001) {
        suzuSwingEnergy = 0;
        suzuPivot.rotation.x = suzuBaseRotX;
        suzuPivot.rotation.z = suzuBaseRotZ;
      }
    }

    // 8B. Tea Pavilion Brass Furin Wind Chime continuous dual-harmonic breeze + damped ring burst
    if (furinPivot && furinPivot.visible && !playerStrictlyInside) {
      const breezeScale = params.reducedMotion ? 0.22 : 1.0;
      let ringZ = 0;
      let ringX = 0;
      if (furinRingTau >= 0) {
        const ringScale = params.reducedMotion ? 0.45 : 1.0;
        const amp = FURIN_RING_AMP_RAD * ringScale;
        ringZ = amp * Math.exp(-2.4 * furinRingTau) * Math.sin(11.5 * furinRingTau);
        ringX = 0.6 * amp * Math.exp(-2.6 * furinRingTau) * Math.cos(9.8 * furinRingTau);
      }
      const rz =
        (0.055 * Math.sin(1.7 * motionTime + 0.6) + 0.025 * Math.sin(3.9 * motionTime)) *
          breezeScale +
        ringZ;
      const rx = 0.032 * Math.cos(1.3 * motionTime) * breezeScale + ringX;
      furinPivot.rotation.z = furinBaseRotZ + rz;
      furinPivot.rotation.x = furinBaseRotX + rx;
    }

    // 8C. Floating Ukibune Lacquered Sake Tray continuous buoyancy + ripple bounce on Onsen surge
    if (ukibunePivot && ukibunePivot.visible && !playerStrictlyInside) {
      const floatScale = params.reducedMotion ? 0.22 : 1.0;
      let bounceY = 0;
      let bounceRoll = 0;
      if (onsenSurgeTau >= 0) {
        const bounceScale = params.reducedMotion ? 0.45 : 1.0;
        const env = Math.exp(-1.8 * onsenSurgeTau) * bounceScale;
        bounceY = ONSEN_TRAY_BOUNCE_AMP_M * env * Math.sin(7.2 * onsenSurgeTau);
        bounceRoll = 0.088 * env * Math.cos(6.4 * onsenSurgeTau);
      }
      const dy = 0.012 * Math.sin(1.9 * motionTime) * floatScale + bounceY;
      const rollX = 0.026 * Math.sin(1.45 * motionTime + 0.8) * floatScale + bounceRoll;
      const rollZ = 0.022 * Math.cos(1.18 * motionTime + 0.3) * floatScale + bounceRoll * 0.72;
      ukibunePivot.position.y = ukibuneBasePosY + dy;
      ukibunePivot.rotation.x = ukibuneBaseRotX + rollX;
      ukibunePivot.rotation.z = ukibuneBaseRotZ + rollZ;
    }

    // 9. Pause Koi swimming & skip matrix recomposition when hidden in wide diorama or strictly inside cabin
    if (!playerStrictlyInside && !hideTinyInWideDiorama && koiConfigs.length > 0) {
      // 10. 5 Swimming Koi on smooth figure-8 / elliptical paths (boosted joyfully during Shishi clack!)
      const wiggleAmp = 0.14 + 0.08 * koiSurgeEnv;
      for (let i = 0; i < koiConfigs.length; i++) {
        const k = koiConfigs[i]!;
        if (!k.node.visible) continue;
        const theta = koiSwimTime * k.speed + k.phaseOffset;
        const rx = KOI_POND_RX * k.rxScale;
        const rz = KOI_POND_RZ * k.rzScale;
        const mix8 = k.figureEightMix;

        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        const sin2T = Math.sin(theta * 2.0);
        const cos2T = Math.cos(theta * 2.0);

        const wx = KOI_POND_CENTER_X + rx * sinT;
        const wz = KOI_POND_CENTER_Z + rz * ((1.0 - mix8) * cosT + mix8 * sin2T);
        const wy = k.baseY + Math.sin(koiSwimTime * 1.4 + k.phaseOffset) * 0.012;

        // Analytic tangent velocity for smooth heading
        const vx = rx * cosT;
        const vz = rz * (-(1.0 - mix8) * sinT + mix8 * 2.0 * cos2T);
        const yaw = Math.atan2(vx, vz);
        const swimWiggle = Math.sin(koiSwimTime * k.swimWiggleFreq + k.phaseOffset) * wiggleAmp;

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

    // Keep any optional legacy decorative cranes serene and stationary (no game spin/pickup pop)
    if (craneEntries.length > 0 && params.collectedCranes && params.collectedCranes.length > 0) {
      for (let i = 0; i < craneEntries.length; i++) {
        const c = craneEntries[i]!;
        c.node.visible = true;
      }
    }
  };

  const dispose = (): void => {
    const disposedGeometries = new Set<THREE.BufferGeometry>();
    const disposedMaterials = new Set<THREE.Material>();
    const disposedTextures = new Set<THREE.Texture>();

    root.remove(glowHalos.mesh);
    root.remove(onsenSteam.points);

    // Restore original material/geometry on vendingDisplayMesh before root.traverse disposal
    vendingDisplay?.dispose();
    microVfx.dispose();
    glowHalos.dispose();
    koiPondWater.material.dispose();
    onsenWater.material.dispose();
    onsenSteam.geometry.dispose();
    onsenSteam.material.dispose();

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

    if (japanLightmapTex && !disposedTextures.has(japanLightmapTex)) {
      disposedTextures.add(japanLightmapTex);
      japanLightmapTex.dispose();
    }
    if (fallbackLightmapTex && !disposedTextures.has(fallbackLightmapTex)) {
      disposedTextures.add(fallbackLightmapTex);
      fallbackLightmapTex.dispose();
    }
  };

  return {
    root,
    assetVariant,
    lightmapVariant,
    hasLightmap,
    props,
    floorColliderMeshes,
    blockerColliderMeshes,
    cranePositions: resolvedCranePositions,
    blenderAnchors,
    hasFurinPivot: furinPivot !== null,
    hasUkibunePivot: ukibunePivot !== null,
    hasLiveVendingDisplay: vendingDisplay !== null,
    triggerToriiLanternWave,
    triggerFurinChime,
    triggerShishiClack,
    triggerSuzuBell,
    triggerOnsenSurge,
    selectVendingDrink,
    triggerCraneBurst,
    update,
    dispose,
  };
}
