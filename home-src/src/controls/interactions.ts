import * as THREE from 'three';
import {
  CABIN_ARCHITECTURE,
  CABIN_PROPS,
  CABIN_PROPS_BY_NAME,
  type AreaId,
  type PropNodeName,
} from '../scene/cabinContract';
import {
  COLLECTIBLE_CRANES,
  JAPAN_PROPS,
  type JapanPropNodeName,
  type JapanSfxKind,
} from '../scene/japanContract';
import type { LoadedCabin } from '../scene/cabinLoader';
import type { LoadedJapanWorld } from '../scene/japanWorld';
import type { CabinState, CabinStore, ViewMode } from '../state/cabinStore';
import type { GameStore } from '../state/gameStore';

export type InteractionSfxKind =
  | 'click'
  | 'wood_door'
  | 'glass_slide'
  | 'hearth_ignite'
  | 'hearth_damp'
  | 'vinyl_drop'
  | 'espresso_brew'
  | 'water_ripple'
  | 'chime'
  | 'shutter'
  | 'blinds'
  | 'mirror_touch'
  | JapanSfxKind;

export interface InteractionCallbacks {
  onEnterArea?: (areaId: AreaId) => void;
  onOpenPortal?: (propName: PropNodeName) => void;
  onFocusProp?: (propName: PropNodeName) => void;
  onToggleAudio?: (enabled: boolean) => void;
  onTapFloor?: (worldPoint: THREE.Vector3) => void;
  readonly onPlaySfx?: (kind: InteractionSfxKind) => void;
  readonly onInspectProp?: (propName: PropNodeName) => void;
}

export interface InteractionExtras {
  readonly japanWorld?: LoadedJapanWorld | null;
  readonly gameStore?: GameStore | null;
  readonly onNearbyJapanPropChange?: (prop: JapanPropNodeName | null) => void;
}

interface V2InteractStateExtras {
  readonly hearthStage?: 0 | 1 | 2;
  readonly atriumPendantOn?: boolean;
  readonly clockSmoothSweep?: boolean;
  readonly inspectingProp?: PropNodeName | null;
}

interface V2InteractStoreExtras {
  markPropDiscovered?: (prop: PropNodeName) => void;
}

interface V2PropAnimNodesCompat {
  readonly vinylTonearm?: THREE.Object3D | null;
  readonly clockHandHour?: THREE.Object3D | null;
  readonly clockHandMinute?: THREE.Object3D | null;
  readonly clockHandSecond?: THREE.Object3D | null;
}

function readV2InteractState(state: CabinState): CabinState & V2InteractStateExtras {
  return state as CabinState & V2InteractStateExtras;
}

function markPropDiscoveredCompat(store: CabinStore, propName: PropNodeName): void {
  const compat = store as CabinStore & V2InteractStoreExtras;
  if (typeof compat.markPropDiscovered === 'function') {
    compat.markPropDiscovered(propName);
  }
}

export interface CabinInteractions {
  update(dt: number, elapsedTime: number): void;
  triggerProp(propName: PropNodeName): void;
  getHoveredProp(): PropNodeName | null;
  getNearbyProp(): PropNodeName | null;
  getNearbyJapanProp(): JapanPropNodeName | null;
  triggerJapanProp(propName: JapanPropNodeName): void;
  triggerNearby(): boolean;
  dispose(): void;
}

interface HighlightMaterialEntry {
  readonly material: THREE.MeshStandardMaterial;
  readonly origEmissive: THREE.Color;
  readonly origEmissiveIntensity: number;
  readonly hasOrigEmissive: boolean;
  readonly origEmissiveScaled: THREE.Color;
}

interface OriginalMaterialRecord {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.Material | THREE.Material[];
}

interface MeshBroadphaseEntry {
  readonly mesh: THREE.Mesh;
  readonly box: THREE.Box3;
}

interface PropBroadphaseGroup {
  readonly propName: PropNodeName;
  readonly rootBox: THREE.Box3;
  readonly entries: MeshBroadphaseEntry[];
  readonly padMeters: number;
  boxDirty: boolean;
}

interface JapanPropBroadphaseGroup {
  readonly propName: JapanPropNodeName;
  readonly rootBox: THREE.Box3;
  readonly entries: MeshBroadphaseEntry[];
  readonly padMeters: number;
  boxDirty: boolean;
}

interface CraneRaycastGroup {
  readonly index: number;
  readonly node: THREE.Object3D;
  readonly meshes: readonly THREE.Mesh[];
}

interface PropHighlightTrack {
  readonly propName: PropNodeName;
  readonly entries: readonly HighlightMaterialEntry[];
  readonly tint: THREE.Color;
  weight: number;
  dirty: boolean;
}

interface JapanPropHighlightTrack {
  readonly propName: JapanPropNodeName;
  readonly entries: readonly HighlightMaterialEntry[];
  readonly tint: THREE.Color;
  weight: number;
  dirty: boolean;
}

type RaycastTargetKind = 'none' | 'cabin' | 'japan' | 'crane';

interface RaycastTargetHit {
  kind: RaycastTargetKind;
  cabinProp: PropNodeName | null;
  japanProp: JapanPropNodeName | null;
  craneIndex: number;
  distance: number;
}

interface BlindSlatRecord {
  readonly node: THREE.Object3D;
  readonly baseY: number;
  openProgress: number;
}

interface StringBulbRecord {
  readonly node: THREE.Object3D;
  readonly baseRotX: number;
  readonly baseRotZ: number;
  readonly phase: number;
  readonly freq: number;
}

interface HkClockSample {
  hour: number;
  minute: number;
  second: number;
  subSecond: number;
}

const CLICK_DRAG_THRESHOLD_PX = 6;
const TOUCH_TAP_DRAG_THRESHOLD_PX = 10;
const TOUCH_HIT_ASSIST_RADIUS_PX = 30;
const TOUCH_HIT_ASSIST_EXTERIOR_MAX_DIST = 36.0;
const TOUCH_HIT_ASSIST_COMPACT_BOX_MAX_DIM = 1.6;
const FLOOR_RIPPLE_DURATION = 0.55;
const FLOOR_RIPPLE_SCALE_START = 0.55;
const FLOOR_RIPPLE_SCALE_END = 1.85;
const FLOOR_RIPPLE_OPACITY_START = 0.72;
const FLOOR_RIPPLE_Y_OFFSET = 0.018;
const DOUBLE_CLICK_WINDOW_MS = 340;
const HOVER_THROTTLE_MS = 50;
const PROXIMITY_THROTTLE_MS = 50;
const PROXIMITY_JUMP_BYPASS_SQ = 0.04;
const INTERIOR_CLICK_MAX_DIST = 9.0;
const JAPAN_INTERIOR_CLICK_MAX_DIST = 18.0;
const INTERIOR_FLOOR_MAX_DIST = 18.0;
const JAPAN_INTERIOR_FLOOR_MAX_DIST = 28.0;
const PROXIMITY_MIN_RADIUS = 2.35;
const PROXIMITY_MAX_VERTICAL_DELTA = 1.65;
const JAPAN_PROXIMITY_MAX_VERTICAL_DELTA = 3.2;
const JAPAN_PROXIMITY_FACING_BONUS = 0.45;
const CRANE_COLLECT_XZ_RADIUS_SQ = 1.85 * 1.85;
const CRANE_COLLECT_MAX_DY = 2.2;
const CRANE_RAY_BROADPHASE_RADIUS_SQ = 0.78 * 0.78;
const PROXIMITY_MIN_FACING_DOT = -0.15;
const PROXIMITY_FACING_BONUS = 0.85;
const WALKABLE_MIN_NORMAL_Y = 0.45;
const BLIND_LIFT_RATIO = 0.18;
const BLIND_OPEN_TILT_RAD = 0.08;

// Prop_Vinyl_Tonearm exact Blender gimbal pivot contract (#161)
const VINYL_TONEARM_REST_RAD = 0;
const VINYL_TONEARM_GROOVE_RAD = -0.384; // -22 deg onto outer LP groove
const VINYL_TONEARM_ENGAGE_THRESHOLD_RAD = -0.28;
const VINYL_PLATTER_BRAKE_THRESHOLD = 0.08;

// Atrium Pendant gentle pendulum sway + damped toggle impulse limits
const PENDANT_MAX_IMPULSE_RAD = 0.022;
const PENDANT_SPRING_STIFFNESS = 11.0;
const PENDANT_SPRING_DAMPING = 2.6;

// Reusable Asia/Hong_Kong Intl formatter (cached 1Hz -> zero per-frame allocations)
let hkTimeFormatter: Intl.DateTimeFormat | null = null;
try {
  hkTimeFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Hong_Kong',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
} catch {
  hkTimeFormatter = null;
}

const PORTAL_PROPS = new Set<PropNodeName>([
  'Prop_Study_PC',
  'Prop_Pill_Box',
  'Prop_Dumbbells',
]);

const CYAN_HIGHLIGHT_PROPS = new Set<PropNodeName>([
  'Prop_Study_PC',
  'Prop_Pill_Box',
  'Prop_Dumbbells',
  'Prop_Weather_Station',
  'Prop_Wellness_Mirror',
]);

const DOORWAY_PROPS = new Set<PropNodeName>([
  'Prop_Front_Door',
  'Prop_Patio_Door',
]);

const WARM_AMBER_HIGHLIGHT = new THREE.Color('#f59e0b');
const CYAN_MINT_HIGHLIGHT = new THREE.Color('#2dd4bf');

const JAPAN_AUX_MESH_TO_PROP: ReadonlyArray<
  readonly [string, JapanPropNodeName]
> = [
  ['Emissive_JP_Lantern_Torii_L', 'Prop_Torii_Gate'],
  ['Emissive_JP_Lantern_Torii_R', 'Prop_Torii_Gate'],
  ['Emissive_JP_Vending_Display', 'Prop_Vending_Machine'],
  ['Emissive_JP_Lantern_Jizo', 'Prop_Jizo_Shrine'],
  ['Emissive_JP_Chochin', 'Prop_Tea_Pavilion'],
  ['Emissive_JP_Lantern_Inari_L', 'Prop_Inari_Shrine'],
  ['Emissive_JP_Lantern_Inari_R', 'Prop_Inari_Shrine'],
  ['Emissive_JP_Lantern_Onsen', 'Prop_Onsen_Pool'],
  ['Emissive_JP_Onsen_Glow', 'Prop_Onsen_Pool'],
  ['Japan_Onsen_Water', 'Prop_Onsen_Pool'],
];

function isCraneAlreadyCollected(
  collected: readonly number[],
  index: number,
): boolean {
  for (let i = 0; i < collected.length; i += 1) {
    if (collected[i] === index) return true;
  }
  return false;
}

function isJapanNonHighlightableMaterial(mat: THREE.Material): boolean {
  if (isEmissiveOrGlassMaterial(mat)) return true;
  if (mat instanceof THREE.MeshStandardMaterial) {
    if (mat.emissiveIntensity > 0.2 || mat.alphaTest > 0) return true;
  }
  const lower = (mat.name || '').toLowerCase();
  return (
    lower.includes('sakura') ||
    lower.includes('blossom') ||
    lower.includes('maple') ||
    lower.includes('momiji') ||
    lower.includes('bamboo') ||
    lower.includes('pine') ||
    lower.includes('foliage') ||
    lower.includes('water') ||
    lower.includes('glass') ||
    lower.includes('emissive')
  );
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function dampValue(
  current: number,
  target: number,
  lambda: number,
  dt: number,
  reducedMotion: boolean,
): number {
  const diff = target - current;
  if (Math.abs(diff) < 1e-4) return target;
  const effLambda = reducedMotion ? lambda * 5 : lambda;
  const factor = 1 - Math.exp(-effLambda * dt);
  const next = current + diff * factor;
  return Math.abs(target - next) < 1e-4 ? target : next;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function isCoarsePointerDevice(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches
  );
}

function isObjectVisibleInHierarchy(obj: THREE.Object3D): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

function isEmissiveOrGlassMaterial(mat: THREE.Material): boolean {
  const name = mat.name || '';
  if (
    name.startsWith('Mat_Emissive_') ||
    name.includes('Emissive') ||
    mat.toneMapped === false
  ) {
    return true;
  }
  if (
    name.startsWith('Mat_Glass_') ||
    (mat.transparent && mat.opacity < 0.5)
  ) {
    return true;
  }
  return false;
}

/**
 * Clones a MeshStandardMaterial while preserving custom `onBeforeCompile` and
 * `customProgramCacheKey` hooks installed by `seasonMaterials.ts` so cloned
 * prop materials keep Cycles UV1 lightmap GI + winter snow AND reuse already-
 * compiled GPU shader programs without recompilation stutter.
 */
function cloneMaterialPreservingShaders(
  source: THREE.MeshStandardMaterial,
  propName: string,
): THREE.MeshStandardMaterial {
  const cloned = source.clone();
  cloned.name = `${source.name || 'PropMat'}__${propName}`;

  if (source.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) {
    cloned.onBeforeCompile = source.onBeforeCompile;
  }
  if (
    source.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey
  ) {
    cloned.customProgramCacheKey = source.customProgramCacheKey;
  }

  return cloned;
}

export function createCabinInteractions(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
  loadedCabin: LoadedCabin,
  store: CabinStore,
  callbacks?: InteractionCallbacks,
  extras?: InteractionExtras,
): CabinInteractions {
  const japanWorld = extras?.japanWorld ?? null;
  const gameStore = extras?.gameStore ?? null;
  const onNearbyJapanPropChange = extras?.onNearbyJapanPropChange;

  let disposed = false;
  let hoveredProp: PropNodeName | null = null;
  let nearbyProp: PropNodeName | null = null;
  let hoveredJapanProp: JapanPropNodeName | null = null;
  let nearbyJapanProp: JapanPropNodeName | null = null;
  let hoveredCraneIndex: number | null = null;

  // Ensure static world matrices (including invisible Col_Walkable & Japanese colliders) are up to date.
  loadedCabin.root.updateWorldMatrix(true, true);
  japanWorld?.root.updateWorldMatrix(true, true);

  // -------------------------------------------------------------------------
  // 1. Prop Raycast Lookup, Cached World Anchors & Highlight Material Clones
  // -------------------------------------------------------------------------
  const emissiveMeshSet = new Set<THREE.Mesh>(loadedCabin.emissiveMeshes);
  const propMeshToName = new Map<THREE.Object3D, PropNodeName>();
  const propMeshesByName = new Map<PropNodeName, THREE.Mesh[]>();
  const registeredRaycastMeshes = new Set<THREE.Mesh>();

  const clonedMaterialsToDispose: THREE.MeshStandardMaterial[] = [];
  const originalMaterials: OriginalMaterialRecord[] = [];
  const highlightTracks = new Map<PropNodeName, PropHighlightTrack>();
  const highlightTrackList: PropHighlightTrack[] = [];

  const registerRaycastMesh = (mesh: THREE.Mesh, propName: PropNodeName): void => {
    if (registeredRaycastMeshes.has(mesh)) return;
    registeredRaycastMeshes.add(mesh);
    propMeshToName.set(mesh, propName);
    let list = propMeshesByName.get(propName);
    if (!list) {
      list = [];
      propMeshesByName.set(propName, list);
    }
    list.push(mesh);
  };

  for (const spec of CABIN_PROPS) {
    const propName = spec.nodeName;
    const propObj = loadedCabin.props[propName];
    const perPropCloneCache = new Map<THREE.Material, THREE.MeshStandardMaterial>();
    const propHighlightEntries: HighlightMaterialEntry[] = [];
    const seenEntries = new Set<THREE.MeshStandardMaterial>();

    if (propObj) {
      propObj.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        registerRaycastMesh(child, propName);

        // NEVER overwrite HDR Emissive_* fixtures managed every frame by lighting.ts
        // or the custom Hinoki tub water ShaderMaterial managed by particles.ts.
        if (
          emissiveMeshSet.has(child) ||
          child.name === 'Terrace_Tub_Water' ||
          child.name.startsWith('Emissive_') ||
          (child.parent && child.parent.name.startsWith('Emissive_'))
        ) {
          return;
        }

        const originalMat = child.material;
        const cloneIfHighlightable = (mat: THREE.Material): THREE.Material => {
          if (!(mat instanceof THREE.MeshStandardMaterial)) return mat;
          if (isEmissiveOrGlassMaterial(mat)) return mat;

          let cloned = perPropCloneCache.get(mat);
          if (!cloned) {
            cloned = cloneMaterialPreservingShaders(mat, propName);
            perPropCloneCache.set(mat, cloned);
            clonedMaterialsToDispose.push(cloned);
          }

          if (!seenEntries.has(cloned)) {
            seenEntries.add(cloned);
            const origEmissive = cloned.emissive.clone();
            const origEmissiveIntensity = cloned.emissiveIntensity;
            const hasOrigEmissive =
              origEmissive.r + origEmissive.g + origEmissive.b > 1e-5 &&
              origEmissiveIntensity > 1e-5;
            const origEmissiveScaled = origEmissive
              .clone()
              .multiplyScalar(origEmissiveIntensity);
            propHighlightEntries.push({
              material: cloned,
              origEmissive,
              origEmissiveIntensity,
              hasOrigEmissive,
              origEmissiveScaled,
            });
          }
          return cloned;
        };

        if (Array.isArray(originalMat)) {
          let replacedAny = false;
          const nextMats = originalMat.map((mat) => {
            const next = cloneIfHighlightable(mat);
            if (next !== mat) replacedAny = true;
            return next;
          });
          if (replacedAny) {
            originalMaterials.push({ mesh: child, material: originalMat });
            child.material = nextMats;
          }
        } else if (originalMat) {
          const next = cloneIfHighlightable(originalMat);
          if (next !== originalMat) {
            originalMaterials.push({ mesh: child, material: originalMat });
            child.material = next;
          }
        }
      });
    }

    const track: PropHighlightTrack = {
      propName,
      entries: propHighlightEntries,
      tint: CYAN_HIGHLIGHT_PROPS.has(propName)
        ? CYAN_MINT_HIGHLIGHT
        : WARM_AMBER_HIGHLIGHT,
      weight: 0,
      dirty: false,
    };
    highlightTracks.set(propName, track);
    highlightTrackList.push(track);
  }

  // Auxiliary clickable hit targets (no material mutation — purely ergonomic raycast targets).
  for (const hearthMesh of loadedCabin.emissives.hearth) {
    registerRaycastMesh(hearthMesh, 'Prop_Fireplace');
  }
  for (const flameMesh of loadedCabin.emissives.flames) {
    registerRaycastMesh(flameMesh, 'Prop_Fireplace');
  }
  for (const dimmerHaloMesh of loadedCabin.emissives.dimmerHalo) {
    registerRaycastMesh(dimmerHaloMesh, 'Prop_Main_Dimmer');
  }
  const dimmerBackplate = loadedCabin.root.getObjectByName('Dimmer_Backplate');
  if (dimmerBackplate) {
    dimmerBackplate.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        registerRaycastMesh(child, 'Prop_Main_Dimmer');
      }
    });
  }

  // 1b. Japanese Sanctuary 8 Landmarks + 8 Collectible Origami Cranes
  const japanPropMeshToName = new Map<THREE.Object3D, JapanPropNodeName>();
  const japanPropMeshesByName = new Map<JapanPropNodeName, THREE.Mesh[]>();
  const registeredJapanRaycastMeshes = new Set<THREE.Mesh>();
  const japanHighlightTrackList: JapanPropHighlightTrack[] = [];
  const craneMeshToIndex = new Map<THREE.Object3D, number>();
  const craneRaycastGroups: CraneRaycastGroup[] = [];

  const registerJapanRaycastMesh = (
    mesh: THREE.Mesh,
    propName: JapanPropNodeName,
  ): void => {
    if (registeredJapanRaycastMeshes.has(mesh)) return;
    registeredJapanRaycastMeshes.add(mesh);
    japanPropMeshToName.set(mesh, propName);
    let list = japanPropMeshesByName.get(propName);
    if (!list) {
      list = [];
      japanPropMeshesByName.set(propName, list);
    }
    list.push(mesh);
  };

  if (japanWorld) {
    for (const spec of JAPAN_PROPS) {
      const propName = spec.nodeName;
      const propObj = japanWorld.props[propName];
      const perPropCloneCache = new Map<THREE.Material, THREE.MeshStandardMaterial>();
      const propHighlightEntries: HighlightMaterialEntry[] = [];
      const seenEntries = new Set<THREE.MeshStandardMaterial>();

      if (propObj) {
        propObj.traverse((child) => {
          if (!(child instanceof THREE.Mesh)) return;
          if (child.name.startsWith('Col_')) return;
          registerJapanRaycastMesh(child, propName);

          // Never mutate HDR emissives, water shaders, glass, or seasonal foliage materials
          if (
            child.name.startsWith('Emissive_') ||
            child.name === 'Japan_Onsen_Water' ||
            child.name === 'Japan_Koi_Pond_Water' ||
            (child.parent && child.parent.name.startsWith('Emissive_'))
          ) {
            return;
          }

          const originalMat = child.material;
          const cloneIfHighlightable = (mat: THREE.Material): THREE.Material => {
            if (!(mat instanceof THREE.MeshStandardMaterial)) return mat;
            if (isJapanNonHighlightableMaterial(mat)) return mat;

            let cloned = perPropCloneCache.get(mat);
            if (!cloned) {
              cloned = cloneMaterialPreservingShaders(mat, propName);
              perPropCloneCache.set(mat, cloned);
              clonedMaterialsToDispose.push(cloned);
            }

            if (!seenEntries.has(cloned)) {
              seenEntries.add(cloned);
              const origEmissive = cloned.emissive.clone();
              const origEmissiveIntensity = cloned.emissiveIntensity;
              const hasOrigEmissive =
                origEmissive.r + origEmissive.g + origEmissive.b > 1e-5 &&
                origEmissiveIntensity > 1e-5;
              const origEmissiveScaled = origEmissive
                .clone()
                .multiplyScalar(origEmissiveIntensity);
              propHighlightEntries.push({
                material: cloned,
                origEmissive,
                origEmissiveIntensity,
                hasOrigEmissive,
                origEmissiveScaled,
              });
            }
            return cloned;
          };

          if (Array.isArray(originalMat)) {
            let replacedAny = false;
            const nextMats = originalMat.map((mat) => {
              const next = cloneIfHighlightable(mat);
              if (next !== mat) replacedAny = true;
              return next;
            });
            if (replacedAny) {
              originalMaterials.push({ mesh: child, material: originalMat });
              child.material = nextMats;
            }
          } else if (originalMat) {
            const next = cloneIfHighlightable(originalMat);
            if (next !== originalMat) {
              originalMaterials.push({ mesh: child, material: originalMat });
              child.material = next;
            }
          }
        });
      }

      japanHighlightTrackList.push({
        propName,
        entries: propHighlightEntries,
        tint:
          propName === 'Prop_Onsen_Pool'
            ? CYAN_MINT_HIGHLIGHT
            : WARM_AMBER_HIGHLIGHT,
        weight: 0,
        dirty: false,
      });
    }

    // Auxiliary clickable emissive & water meshes under Japan_Emissive / Japan_Water (zero material mutation)
    for (let i = 0; i < JAPAN_AUX_MESH_TO_PROP.length; i += 1) {
      const [auxName, propName] = JAPAN_AUX_MESH_TO_PROP[i]!;
      const auxObj = japanWorld.root.getObjectByName(auxName);
      if (!auxObj) continue;
      auxObj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          registerJapanRaycastMesh(child, propName);
        }
      });
    }

    // Register Collectible_Crane_0..7 meshes for direct click/tap pickup
    for (let i = 0; i < COLLECTIBLE_CRANES.length; i += 1) {
      const craneNode = japanWorld.root.getObjectByName(`Collectible_Crane_${i}`);
      if (!craneNode) continue;
      const craneMeshes: THREE.Mesh[] = [];
      craneNode.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        craneMeshToIndex.set(child, i);
        craneMeshes.push(child);
      });
      if (craneMeshes.length > 0) {
        craneRaycastGroups.push({
          index: i,
          node: craneNode,
          meshes: craneMeshes,
        });
      }
    }
  }

  // Walkable floor + wall blocker meshes inside invisible Col_Walkable + Col_Japan_Floors.
  const floorMeshes = new Set<THREE.Mesh>();
  const walkableRaycastTargets: THREE.Mesh[] = [];
  const wallBlockerTargets: THREE.Mesh[] = [];
  const colWalkable = loadedCabin.groups.Col_Walkable;

  if (colWalkable) {
    colWalkable.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      walkableRaycastTargets.push(child);
      if (child.name === 'Col_Floors_And_Ramps' || child.name.includes('Floor')) {
        floorMeshes.add(child);
      }
      if (child.name === 'Col_Walls' || child.name.includes('Wall')) {
        wallBlockerTargets.push(child);
      }
    });
  }

  if (japanWorld) {
    for (let i = 0; i < japanWorld.floorColliderMeshes.length; i += 1) {
      const floorMesh = japanWorld.floorColliderMeshes[i]!;
      if (!floorMeshes.has(floorMesh)) {
        floorMeshes.add(floorMesh);
        walkableRaycastTargets.push(floorMesh);
      }
    }
    for (let i = 0; i < japanWorld.blockerColliderMeshes.length; i += 1) {
      const blockerMesh = japanWorld.blockerColliderMeshes[i]!;
      if (!floorMeshes.has(blockerMesh)) {
        walkableRaycastTargets.push(blockerMesh);
      }
    }
  }

  // Detachable roof meshes for isometric touch-assist occlusion checks (zero overhead in interior/cutaway)
  const roofGroup = loadedCabin.groups.Roof_Detachable;
  const roofOcclusionTargets: THREE.Mesh[] = [];
  if (roofGroup) {
    roofGroup.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        roofOcclusionTargets.push(child);
      }
    });
  }

  // Single pre-allocated pooled 3D Floor Tap-to-Walk ripple ring (zero per-frame allocations)
  const floorRippleGeom = new THREE.RingGeometry(0.10, 0.16, 28);
  const floorRippleMat = new THREE.MeshBasicMaterial({
    color: 0x67e8f9,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const floorRippleMesh = new THREE.Mesh(floorRippleGeom, floorRippleMat);
  floorRippleMesh.name = 'Floor_Tap_Ripple';
  floorRippleMesh.rotation.x = -Math.PI / 2;
  floorRippleMesh.visible = false;
  floorRippleMesh.castShadow = false;
  floorRippleMesh.receiveShadow = false;
  floorRippleMesh.renderOrder = 12;
  floorRippleMesh.frustumCulled = false;
  const floorRippleParent = loadedCabin.root.parent ?? loadedCabin.root;
  floorRippleParent.add(floorRippleMesh);
  let floorRippleElapsed = FLOOR_RIPPLE_DURATION;
  let floorRippleActive = false;

  const triggerFloorRipple = (worldPoint: THREE.Vector3): void => {
    floorRippleMesh.position.set(
      worldPoint.x,
      worldPoint.y + FLOOR_RIPPLE_Y_OFFSET,
      worldPoint.z,
    );
    floorRippleMesh.scale.setScalar(FLOOR_RIPPLE_SCALE_START);
    floorRippleMat.opacity = FLOOR_RIPPLE_OPACITY_START;
    floorRippleMesh.visible = true;
    floorRippleElapsed = 0;
    floorRippleActive = true;
  };

  const updateFloorRipple = (
    dt: number,
    viewMode: ViewMode,
    reducedMotion: boolean,
  ): void => {
    if (!floorRippleActive) return;
    if (viewMode !== 'interior') {
      floorRippleActive = false;
      floorRippleMesh.visible = false;
      floorRippleMat.opacity = 0;
      return;
    }
    const duration = reducedMotion ? FLOOR_RIPPLE_DURATION * 0.5 : FLOOR_RIPPLE_DURATION;
    floorRippleElapsed += dt;
    const t = clamp01(floorRippleElapsed / duration);
    if (t >= 1) {
      floorRippleActive = false;
      floorRippleMesh.visible = false;
      floorRippleMat.opacity = 0;
      return;
    }
    const omt = 1 - t;
    const easeOut = 1 - omt * omt * omt;
    const scale = THREE.MathUtils.lerp(
      FLOOR_RIPPLE_SCALE_START,
      FLOOR_RIPPLE_SCALE_END,
      easeOut,
    );
    floorRippleMesh.scale.setScalar(scale);
    floorRippleMat.opacity = FLOOR_RIPPLE_OPACITY_START * (1 - t) * (1 - t * 0.35);
  };

  // Cached world anchor positions for proximity detection (all 19 props, plus all 8 garden bollards).
  const propWorldAnchors = new Map<PropNodeName, THREE.Vector3[]>();
  const frontDoorAnchor = new THREE.Vector3(...CABIN_PROPS_BY_NAME.Prop_Front_Door.position);
  const patioDoorAnchor = new THREE.Vector3(...CABIN_PROPS_BY_NAME.Prop_Patio_Door.position);

  for (const spec of CABIN_PROPS) {
    if (spec.nodeName === 'Prop_Front_Door') {
      propWorldAnchors.set(spec.nodeName, [frontDoorAnchor]);
    } else if (spec.nodeName === 'Prop_Patio_Door') {
      propWorldAnchors.set(spec.nodeName, [patioDoorAnchor]);
    } else if (spec.nodeName === 'Prop_Fireplace') {
      // Anchor at the open firebox mouth just in front of the hearth collider (X = -3.48).
      propWorldAnchors.set(spec.nodeName, [
        new THREE.Vector3(
          CABIN_ARCHITECTURE.chimney.hearthBaseBox.max[0] + 0.04,
          spec.position[1],
          spec.position[2],
        ),
      ]);
    } else if (spec.nodeName === 'Prop_Garden_Lights') {
      const bollardAnchors = CABIN_ARCHITECTURE.gardenBollards.map(
        (b) => new THREE.Vector3(b.position[0], b.lampY, b.position[2]),
      );
      propWorldAnchors.set(
        spec.nodeName,
        bollardAnchors.length > 0
          ? bollardAnchors
          : [new THREE.Vector3(...spec.position)],
      );
    } else {
      propWorldAnchors.set(spec.nodeName, [new THREE.Vector3(...spec.position)]);
    }
  }

  // -------------------------------------------------------------------------
  // 2. 3D Prop Animation Nodes & Initial State Sync (Zero Frame-1 Pop)
  // -------------------------------------------------------------------------
  const frontDoorObj = loadedCabin.props.Prop_Front_Door ?? null;
  const patioDoorObj = loadedCabin.props.Prop_Patio_Door ?? null;
  const mainDimmerObj = loadedCabin.props.Prop_Main_Dimmer ?? null;
  const atriumPendantObj = loadedCabin.props.Prop_Atrium_Pendant ?? null;
  const stringLightsObj = loadedCabin.props.Prop_String_Lights ?? null;

  const animNodesCompat = loadedCabin.propAnimNodes as LoadedCabin['propAnimNodes'] &
    V2PropAnimNodesCompat;
  const { vinylPlatter, pillBoxLid, weatherAnemometer, blindSlats } =
    loadedCabin.propAnimNodes;
  const vinylTonearm =
    animNodesCompat.vinylTonearm ??
    loadedCabin.root.getObjectByName('Prop_Vinyl_Tonearm') ??
    null;
  const clockHandHour =
    animNodesCompat.clockHandHour ??
    loadedCabin.root.getObjectByName('Clock_Hand_Hour') ??
    null;
  const clockHandMinute =
    animNodesCompat.clockHandMinute ??
    loadedCabin.root.getObjectByName('Clock_Hand_Minute') ??
    null;
  const clockHandSecond =
    animNodesCompat.clockHandSecond ??
    loadedCabin.root.getObjectByName('Clock_Hand_Second') ??
    null;

  // Individual Edison festoon bulbs ONLY (never move String_Lights_Hardware posts!).
  const stringBulbRecords: StringBulbRecord[] = [];
  if (stringLightsObj) {
    const bulbNodes: THREE.Object3D[] = [];
    stringLightsObj.traverse((child) => {
      if (child.name.startsWith('Emissive_String_Bulb_')) {
        bulbNodes.push(child);
      }
    });
    bulbNodes.sort((a, b) => a.name.localeCompare(b.name));
    for (let i = 0; i < bulbNodes.length; i += 1) {
      const node = bulbNodes[i]!;
      stringBulbRecords.push({
        node,
        baseRotX: node.rotation.x,
        baseRotZ: node.rotation.z,
        phase: i * 0.93 + (i % 3) * 0.45,
        freq: 1.55 + (i % 5) * 0.14,
      });
    }
  }

  const frontDoorSpec = CABIN_PROPS_BY_NAME.Prop_Front_Door;
  const frontDoorPivot = frontDoorSpec.animation.pivot;
  const frontDoorBaseRotY = frontDoorObj ? frontDoorObj.rotation.y : 0;
  const frontDoorClosedAngle = frontDoorSpec.animation.range[0];
  const frontDoorOpenAngle = frontDoorSpec.animation.range[1]; // +1.658 rad (~95° inward into Living)
  const frontDoorHalfWidth = Math.hypot(
    frontDoorSpec.position[0] - frontDoorPivot[0],
    frontDoorSpec.position[2] - frontDoorPivot[2],
  );

  const patioDoorSpec = CABIN_PROPS_BY_NAME.Prop_Patio_Door;
  const patioBaseX = patioDoorObj ? patioDoorObj.position.x : patioDoorSpec.animation.pivot[0];
  const patioClosedOffset = patioDoorSpec.animation.range[0];
  const patioOpenOffset = patioDoorSpec.animation.range[1]; // +1.30m along +X
  const patioBaseAnchorX = patioDoorSpec.position[0];

  const dimmerRangeMax = CABIN_PROPS_BY_NAME.Prop_Main_Dimmer.animation.range[1]; // 4.712 rad (270°)
  const dimmerBaseRotX = mainDimmerObj ? mainDimmerObj.rotation.x : 0;

  const blindsClosedTiltRad = CABIN_PROPS_BY_NAME.Prop_Loft_Blinds.animation.range[1]; // 1.431 rad (82°)
  const pillLidClosedRad = CABIN_PROPS_BY_NAME.Prop_Pill_Box.animation.range[0];
  const pillLidOpenRad = CABIN_PROPS_BY_NAME.Prop_Pill_Box.animation.range[1]; // -1.396 rad (-80° upward)
  const pillLidBaseRotX = pillBoxLid ? pillBoxLid.rotation.x : 0;

  const vinylTargetRpmRadPerSec = CABIN_PROPS_BY_NAME.Prop_Vinyl_Player.animation.range[1]; // 3.49 rad/s (33⅓ RPM)

  const atriumPendantBaseRotX = atriumPendantObj ? atriumPendantObj.rotation.x : 0;
  const atriumPendantBaseRotZ = atriumPendantObj ? atriumPendantObj.rotation.z : 0;

  const initialState = store.getState();
  const initialV2State = readV2InteractState(initialState);
  const initialVinylActive = initialState.vinylPlaying || initialState.audioEnabled;

  let frontDoorAngle = initialState.frontDoorOpen
    ? frontDoorOpenAngle
    : frontDoorClosedAngle;
  let patioSlideOffset = initialState.patioDoorOpen
    ? patioOpenOffset
    : patioClosedOffset;
  let dimmerKnobAngle = clamp01(initialState.mainLightDimmer) * dimmerRangeMax;
  let vinylTonearmAngle = initialVinylActive
    ? VINYL_TONEARM_GROOVE_RAD
    : VINYL_TONEARM_REST_RAD;
  let vinylSpinSpeed = initialVinylActive
    ? initialState.reducedMotion
      ? 1.0
      : vinylTargetRpmRadPerSec
    : 0;
  let pillLidAngle =
    initialState.pillTakenToday || initialState.portalModalProp === 'Prop_Pill_Box'
      ? pillLidOpenRad
      : pillLidClosedRad;

  // Atrium Pendant damped spring impulse state
  let prevAtriumPendantOn = initialV2State.atriumPendantOn ?? true;
  let pendantImpulseSign = 1;
  let pendantImpulseZ = 0;
  let pendantImpulseVelZ = 0;
  let pendantImpulseX = 0;
  let pendantImpulseVelX = 0;

  const triggerPendantImpulse = (): void => {
    if (store.getState().reducedMotion) return;
    pendantImpulseSign = -pendantImpulseSign;
    pendantImpulseVelZ += 0.044 * pendantImpulseSign;
    pendantImpulseVelX -= 0.022 * pendantImpulseSign;
  };

  // Cached 1Hz Hong Kong time reader (Asia/Hong_Kong with UTC+8 fallback, zero per-frame alloc)
  let cachedHkEpochSec = -1;
  const hkClockSample: HkClockSample = {
    hour: 0,
    minute: 0,
    second: 0,
    subSecond: 0,
  };

  const sampleHongKongTime = (): HkClockSample => {
    const nowMs = Date.now();
    const epochSec = Math.floor(nowMs / 1000);
    hkClockSample.subSecond = (nowMs - epochSec * 1000) / 1000;

    if (epochSec !== cachedHkEpochSec) {
      cachedHkEpochSec = epochSec;
      let parsed = false;
      if (hkTimeFormatter) {
        try {
          const formatted = hkTimeFormatter.format(nowMs);
          const parts = formatted.split(':');
          if (parts.length === 3) {
            const h = Number.parseInt(parts[0]!, 10);
            const m = Number.parseInt(parts[1]!, 10);
            const s = Number.parseInt(parts[2]!, 10);
            if (Number.isFinite(h) && Number.isFinite(m) && Number.isFinite(s)) {
              hkClockSample.hour = h % 24;
              hkClockSample.minute = m % 60;
              hkClockSample.second = s % 60;
              parsed = true;
            }
          }
        } catch {
          parsed = false;
        }
      }
      if (!parsed) {
        const hkSecOfDay = (((epochSec + 8 * 3600) % 86400) + 86400) % 86400;
        hkClockSample.hour = Math.floor(hkSecOfDay / 3600);
        hkClockSample.minute = Math.floor((hkSecOfDay % 3600) / 60);
        hkClockSample.second = hkSecOfDay % 60;
      }
    }

    return hkClockSample;
  };

  const updateWallClockHands = (smoothSweep: boolean, reducedMotion: boolean): void => {
    if (!clockHandHour && !clockHandMinute && !clockHandSecond) return;

    const sample = sampleHongKongTime();
    const continuousSec = sample.second + sample.subSecond;

    let effectiveSec: number;
    if (smoothSweep) {
      effectiveSec = continuousSec;
    } else if (reducedMotion) {
      effectiveSec = sample.second;
    } else {
      // Crisp 1Hz mechanical tick with subtle damped overshoot (~7.8% peak, settled by 220ms)
      const t = sample.subSecond;
      const tickProgress =
        t >= 0.22
          ? 1
          : 1 - Math.exp(-34 * t) * (Math.cos(42 * t) + 0.35 * Math.sin(42 * t));
      effectiveSec = sample.second + (tickProgress - 1);
    }

    const twoPi = Math.PI * 2;
    const secondCwRad = (effectiveSec / 60) * twoPi;
    const minuteCwRad = ((sample.minute + continuousSec / 60) / 60) * twoPi;
    const hourCwRad =
      (((sample.hour % 12) + (sample.minute + continuousSec / 60) / 60) / 12) * twoPi;

    // Exact Blender pivot contract (#161): all 3 hands point straight UP to 12:00 at 0 rad
    // and rotate clockwise around local +X via hand.rotation.x = -clockwiseRadians.
    if (clockHandHour) {
      clockHandHour.rotation.set(-hourCwRad, 0, 0);
    }
    if (clockHandMinute) {
      clockHandMinute.rotation.set(-minuteCwRad, 0, 0);
    }
    if (clockHandSecond) {
      clockHandSecond.rotation.set(-secondCwRad, 0, 0);
    }
  };

  const initialBlindsOpen = clamp01(initialState.loftBlindsOpen);
  const slatRecords: BlindSlatRecord[] = blindSlats.map((node) => ({
    node,
    baseY: node.position.y,
    openProgress: initialBlindsOpen,
  }));

  const applyDoorAndPropTransforms = (): void => {
    if (frontDoorObj) {
      frontDoorObj.rotation.y = frontDoorBaseRotY + frontDoorAngle;
      // Track rotated door center in world space for GTA proximity prompt.
      frontDoorAnchor.set(
        frontDoorPivot[0] + frontDoorHalfWidth * Math.cos(frontDoorAngle),
        frontDoorSpec.position[1],
        frontDoorPivot[2] - frontDoorHalfWidth * Math.sin(frontDoorAngle),
      );
    }

    if (patioDoorObj) {
      patioDoorObj.position.x = patioBaseX + patioSlideOffset;
      patioDoorAnchor.set(
        patioBaseAnchorX + patioSlideOffset,
        patioDoorSpec.position[1],
        patioDoorSpec.position[2],
      );
    }

    if (mainDimmerObj) {
      mainDimmerObj.rotation.x = dimmerBaseRotX + dimmerKnobAngle;
    }

    if (vinylTonearm) {
      vinylTonearm.rotation.y = vinylTonearmAngle;
    }

    if (pillBoxLid) {
      pillBoxLid.rotation.x = pillLidBaseRotX + pillLidAngle;
    }

    for (let i = 0; i < slatRecords.length; i += 1) {
      const rec = slatRecords[i]!;
      rec.node.rotation.x = THREE.MathUtils.lerp(
        blindsClosedTiltRad,
        BLIND_OPEN_TILT_RAD,
        rec.openProgress,
      );
      rec.node.position.y = rec.baseY * (1 - BLIND_LIFT_RATIO * rec.openProgress);
    }

    updateWallClockHands(
      initialV2State.clockSmoothSweep ?? true,
      initialState.reducedMotion,
    );
  };

  // Apply initial transforms immediately before frame 0 renders.
  applyDoorAndPropTransforms();

  // -------------------------------------------------------------------------
  // 3. Pre-Allocated Raycaster, Box3 Broadphase & Scratch Math Objects
  // -------------------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const rayHits: THREE.Intersection[] = [];
  const losHits: THREE.Intersection[] = [];
  const candidateMeshes: THREE.Mesh[] = [];
  const tmpCamPos = new THREE.Vector3();
  const tmpCamForward = new THREE.Vector3();
  const tmpToProp = new THREE.Vector3();
  const tmpWorldNormal = new THREE.Vector3();
  const tmpNormalMatrix = new THREE.Matrix3();
  const tmpBoxHit = new THREE.Vector3();
  const tmpProxCamPos = new THREE.Vector3();
  const tmpProxCamForward = new THREE.Vector3();
  const tmpAssistCenter = new THREE.Vector3();
  const tmpAssistSize = new THREE.Vector3();
  const tmpAssistPt = new THREE.Vector3();
  const tmpAssistDir = new THREE.Vector3();
  const tmpCraneCenter = new THREE.Vector3();
  const scratchRayTarget: RaycastTargetHit = {
    kind: 'none',
    cabinProp: null,
    japanProp: null,
    craneIndex: -1,
    distance: Infinity,
  };
  const scratchAssistTarget: RaycastTargetHit = {
    kind: 'none',
    cabinProp: null,
    japanProp: null,
    craneIndex: -1,
    distance: Infinity,
  };

  // World-space Box3 broadphase pre-cull per prop (with per-mesh bounds for multi-part props)
  const BROADPHASE_PAD_METERS: Partial<Record<PropNodeName, number>> = {
    Prop_Atrium_Pendant: 0.08,
    Prop_String_Lights: 0.05,
    Prop_Weather_Station: 0.08,
    Prop_Wall_Clock: 0.06,
    Prop_Vinyl_Player: 0.06,
  };

  const computeMeshWorldBox = (
    mesh: THREE.Mesh,
    target: THREE.Box3,
    padMeters: number,
  ): void => {
    const geom = mesh.geometry;
    if (!geom.boundingBox) {
      geom.computeBoundingBox();
    }
    if (!geom.boundingBox) {
      target.makeEmpty();
      return;
    }
    target.copy(geom.boundingBox).applyMatrix4(mesh.matrixWorld);
    if (padMeters > 0) {
      target.expandByScalar(padMeters);
    }
  };

  const propBroadphaseGroups: PropBroadphaseGroup[] = [];
  const broadphaseByProp = new Map<PropNodeName, PropBroadphaseGroup>();
  const japanBroadphaseGroups: JapanPropBroadphaseGroup[] = [];

  const JAPAN_BROADPHASE_PAD_METERS: Partial<Record<JapanPropNodeName, number>> = {
    Prop_Shishi_Odoshi: 0.28,
    Prop_Inari_Shrine: 0.28,
  };

  const refreshPropBroadphase = (
    group: PropBroadphaseGroup | JapanPropBroadphaseGroup,
  ): void => {
    group.rootBox.makeEmpty();
    for (let i = 0; i < group.entries.length; i += 1) {
      const entry = group.entries[i]!;
      entry.mesh.updateWorldMatrix(true, false);
      computeMeshWorldBox(entry.mesh, entry.box, group.padMeters);
      if (!entry.box.isEmpty()) {
        group.rootBox.union(entry.box);
      }
    }
    group.boxDirty = false;
  };

  loadedCabin.root.updateMatrixWorld(true);
  for (const [propName, meshes] of propMeshesByName) {
    if (meshes.length === 0) continue;
    const padMeters = BROADPHASE_PAD_METERS[propName] ?? 0;
    const entries: MeshBroadphaseEntry[] = new Array(meshes.length);
    const rootBox = new THREE.Box3();
    for (let i = 0; i < meshes.length; i += 1) {
      const mesh = meshes[i]!;
      const box = new THREE.Box3();
      computeMeshWorldBox(mesh, box, padMeters);
      if (!box.isEmpty()) {
        rootBox.union(box);
      }
      entries[i] = { mesh, box };
    }
    const group: PropBroadphaseGroup = {
      propName,
      rootBox,
      entries,
      padMeters,
      boxDirty: false,
    };
    propBroadphaseGroups.push(group);
    broadphaseByProp.set(propName, group);
  }

  if (japanWorld) {
    japanWorld.root.updateMatrixWorld(true);
    for (const [propName, meshes] of japanPropMeshesByName) {
      if (meshes.length === 0) continue;
      const padMeters = JAPAN_BROADPHASE_PAD_METERS[propName] ?? 0.08;
      const entries: MeshBroadphaseEntry[] = new Array(meshes.length);
      const rootBox = new THREE.Box3();
      for (let i = 0; i < meshes.length; i += 1) {
        const mesh = meshes[i]!;
        const box = new THREE.Box3();
        computeMeshWorldBox(mesh, box, padMeters);
        if (!box.isEmpty()) {
          rootBox.union(box);
        }
        entries[i] = { mesh, box };
      }
      japanBroadphaseGroups.push({
        propName,
        rootBox,
        entries,
        padMeters,
        boxDirty: false,
      });
    }
  }

  const markPropBroadphaseDirty = (propName: PropNodeName): void => {
    const group = broadphaseByProp.get(propName);
    if (group) {
      group.boxDirty = true;
    }
  };

  // Cached canvas bounding rect (updated on resize / ResizeObserver, zero layout reads per frame)
  let domRectLeft = 0;
  let domRectTop = 0;
  let domRectWidth = 0;
  let domRectHeight = 0;
  const refreshDomRect = (): void => {
    const rect = domElement.getBoundingClientRect();
    domRectLeft = rect.left;
    domRectTop = rect.top;
    domRectWidth = rect.width;
    domRectHeight = rect.height;
  };
  refreshDomRect();

  let domResizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    domResizeObserver = new ResizeObserver(() => {
      if (!disposed) refreshDomRect();
    });
    domResizeObserver.observe(domElement);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', refreshDomRect, { passive: true });
  }

  // Pointer & gesture disambiguation state
  const activePointers = new Set<number>();
  let primaryPointerId: number | null = null;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let maxDragDist = 0;
  let multiTouchGesture = false;
  let lastHoverRaycastMs = 0;
  let hoverRayPending = false;
  let pendingHoverClientX = 0;
  let pendingHoverClientY = 0;
  let lastPropClickName: PropNodeName | null = null;
  let lastPropClickMs = 0;
  let lastInspectTriggerMs = 0;
  let hasActiveHighlights = false;

  // Cached proximity pose state to skip redundant wall-occlusion raycasts when standing still
  let hasProximityCache = false;
  let lastProxViewMode: ViewMode = 'isometric';
  let lastProxInspecting: PropNodeName | null = null;
  let lastProxFrontAngle = frontDoorAngle;
  let lastProxPatioOffset = patioSlideOffset;
  let lastProxUpdateMs = 0;

  const isGameModalOpen = (): boolean => {
    if (!gameStore) return false;
    const gs = gameStore.getState();
    return gs.passportOpen || gs.omikujiModalOpen;
  };

  const setNearbyJapanProp = (next: JapanPropNodeName | null): void => {
    if (nearbyJapanProp === next) return;
    nearbyJapanProp = next;
    onNearbyJapanPropChange?.(next);
  };

  const setHoverTarget = (
    nextCabin: PropNodeName | null,
    nextJapan: JapanPropNodeName | null,
    nextCrane: number | null,
  ): void => {
    if (
      hoveredProp === nextCabin &&
      hoveredJapanProp === nextJapan &&
      hoveredCraneIndex === nextCrane
    ) {
      return;
    }
    hoveredProp = nextCabin;
    hoveredJapanProp = nextJapan;
    hoveredCraneIndex = nextCrane;
    domElement.style.cursor =
      nextCabin !== null || nextJapan !== null || nextCrane !== null
        ? 'pointer'
        : '';
  };

  const clearHoverTarget = (): void => {
    setHoverTarget(null, null, null);
  };

  const computeNdcFromClient = (clientX: number, clientY: number): boolean => {
    if (domRectWidth <= 0 || domRectHeight <= 0) {
      refreshDomRect();
      if (domRectWidth <= 0 || domRectHeight <= 0) return false;
    }
    pointerNdc.set(
      ((clientX - domRectLeft) / domRectWidth) * 2 - 1,
      -((clientY - domRectTop) / domRectHeight) * 2 + 1,
    );
    return true;
  };

  const raycastTargetAtPointer = (
    clientX: number,
    clientY: number,
    cabinMaxDistance: number,
    japanMaxDistance: number,
    checkInteriorWallOcclusion: boolean,
  ): RaycastTargetHit => {
    scratchRayTarget.kind = 'none';
    scratchRayTarget.cabinProp = null;
    scratchRayTarget.japanProp = null;
    scratchRayTarget.craneIndex = -1;
    scratchRayTarget.distance = Infinity;

    if (
      propBroadphaseGroups.length === 0 &&
      japanBroadphaseGroups.length === 0 &&
      craneRaycastGroups.length === 0
    ) {
      return scratchRayTarget;
    }
    if (!computeNdcFromClient(clientX, clientY)) return scratchRayTarget;

    const rayMaxDistance =
      !Number.isFinite(cabinMaxDistance) || !Number.isFinite(japanMaxDistance)
        ? Infinity
        : Math.max(cabinMaxDistance, japanMaxDistance);

    raycaster.near = 0;
    raycaster.far = rayMaxDistance;
    raycaster.setFromCamera(pointerNdc, camera);

    const cabinMaxDistSq = Number.isFinite(cabinMaxDistance)
      ? cabinMaxDistance * cabinMaxDistance
      : Infinity;
    const japanMaxDistSq = Number.isFinite(japanMaxDistance)
      ? japanMaxDistance * japanMaxDistance
      : Infinity;
    const ray = raycaster.ray;

    candidateMeshes.length = 0;

    // 1. Cabin 19 props broadphase
    for (let g = 0; g < propBroadphaseGroups.length; g += 1) {
      const group = propBroadphaseGroups[g]!;
      if (group.boxDirty) {
        refreshPropBroadphase(group);
      }
      if (!ray.intersectBox(group.rootBox, tmpBoxHit)) {
        continue;
      }
      if (
        cabinMaxDistSq < Infinity &&
        tmpBoxHit.distanceToSquared(ray.origin) > cabinMaxDistSq
      ) {
        continue;
      }

      const entries = group.entries;
      if (entries.length === 1) {
        candidateMeshes.push(entries[0]!.mesh);
      } else {
        for (let m = 0; m < entries.length; m += 1) {
          const entry = entries[m]!;
          if (!ray.intersectBox(entry.box, tmpBoxHit)) continue;
          if (
            cabinMaxDistSq < Infinity &&
            tmpBoxHit.distanceToSquared(ray.origin) > cabinMaxDistSq
          ) {
            continue;
          }
          candidateMeshes.push(entry.mesh);
        }
      }
    }

    // 2. Japanese 8 landmarks broadphase
    for (let g = 0; g < japanBroadphaseGroups.length; g += 1) {
      const group = japanBroadphaseGroups[g]!;
      if (group.boxDirty) {
        refreshPropBroadphase(group);
      }
      if (!ray.intersectBox(group.rootBox, tmpBoxHit)) {
        continue;
      }
      if (
        japanMaxDistSq < Infinity &&
        tmpBoxHit.distanceToSquared(ray.origin) > japanMaxDistSq
      ) {
        continue;
      }

      const entries = group.entries;
      if (entries.length === 1) {
        candidateMeshes.push(entries[0]!.mesh);
      } else {
        for (let m = 0; m < entries.length; m += 1) {
          const entry = entries[m]!;
          if (!ray.intersectBox(entry.box, tmpBoxHit)) continue;
          if (
            japanMaxDistSq < Infinity &&
            tmpBoxHit.distanceToSquared(ray.origin) > japanMaxDistSq
          ) {
            continue;
          }
          candidateMeshes.push(entry.mesh);
        }
      }
    }

    // 3. Uncollected Origami Paper Cranes sphere broadphase
    if (japanWorld && craneRaycastGroups.length > 0) {
      const collectedCranes = gameStore ? gameStore.getState().collectedCranes : null;
      const worldPositions = japanWorld.cranePositions;
      for (let i = 0; i < craneRaycastGroups.length; i += 1) {
        const cGroup = craneRaycastGroups[i]!;
        if (
          collectedCranes &&
          isCraneAlreadyCollected(collectedCranes, cGroup.index)
        ) {
          continue;
        }
        if (!isObjectVisibleInHierarchy(cGroup.node)) continue;
        const pos =
          worldPositions[cGroup.index] ?? COLLECTIBLE_CRANES[cGroup.index]!.position;
        tmpCraneCenter.set(pos[0], pos[1], pos[2]);
        if (
          japanMaxDistSq < Infinity &&
          tmpCraneCenter.distanceToSquared(ray.origin) >
            (japanMaxDistance + 0.85) * (japanMaxDistance + 0.85)
        ) {
          continue;
        }
        if (ray.distanceSqToPoint(tmpCraneCenter) > CRANE_RAY_BROADPHASE_RADIUS_SQ) {
          continue;
        }
        for (let m = 0; m < cGroup.meshes.length; m += 1) {
          const mesh = cGroup.meshes[m]!;
          mesh.updateWorldMatrix(true, false);
          candidateMeshes.push(mesh);
        }
      }
    }

    if (candidateMeshes.length === 0) return scratchRayTarget;

    rayHits.length = 0;
    raycaster.intersectObjects(candidateMeshes, false, rayHits);

    for (let i = 0; i < rayHits.length; i += 1) {
      const hit = rayHits[i]!;

      const mappedCabin = propMeshToName.get(hit.object);
      if (mappedCabin) {
        if (hit.distance > cabinMaxDistance) continue;

        if (
          checkInteriorWallOcclusion &&
          !DOORWAY_PROPS.has(mappedCabin) &&
          wallBlockerTargets.length > 0 &&
          hit.distance > 0.18
        ) {
          // Recessed firebox interior sits up to ~0.52m behind its front Col_Walls blocker plane.
          const wallMargin = mappedCabin === 'Prop_Fireplace' ? 0.58 : 0.12;
          if (hit.distance > wallMargin + 0.06) {
            raycaster.near = 0.05;
            raycaster.far = hit.distance - wallMargin;
            losHits.length = 0;
            raycaster.intersectObjects(wallBlockerTargets, false, losHits);
            if (losHits.length > 0) {
              continue;
            }
          }
        }

        scratchRayTarget.kind = 'cabin';
        scratchRayTarget.cabinProp = mappedCabin;
        scratchRayTarget.distance = hit.distance;
        return scratchRayTarget;
      }

      const mappedCrane = craneMeshToIndex.get(hit.object);
      if (mappedCrane !== undefined) {
        if (hit.distance > japanMaxDistance) continue;
        if (!isObjectVisibleInHierarchy(hit.object)) continue;
        if (
          gameStore &&
          isCraneAlreadyCollected(gameStore.getState().collectedCranes, mappedCrane)
        ) {
          continue;
        }

        if (
          checkInteriorWallOcclusion &&
          wallBlockerTargets.length > 0 &&
          hit.distance > 0.24
        ) {
          raycaster.near = 0.05;
          raycaster.far = hit.distance - 0.12;
          losHits.length = 0;
          raycaster.intersectObjects(wallBlockerTargets, false, losHits);
          if (losHits.length > 0) {
            continue;
          }
        }

        scratchRayTarget.kind = 'crane';
        scratchRayTarget.craneIndex = mappedCrane;
        scratchRayTarget.distance = hit.distance;
        return scratchRayTarget;
      }

      const mappedJapan = japanPropMeshToName.get(hit.object);
      if (mappedJapan) {
        if (hit.distance > japanMaxDistance) continue;
        if (!isObjectVisibleInHierarchy(hit.object)) continue;

        if (
          checkInteriorWallOcclusion &&
          wallBlockerTargets.length > 0 &&
          hit.distance > 0.24
        ) {
          raycaster.near = 0.05;
          raycaster.far = hit.distance - 0.12;
          losHits.length = 0;
          raycaster.intersectObjects(wallBlockerTargets, false, losHits);
          if (losHits.length > 0) {
            continue;
          }
        }

        scratchRayTarget.kind = 'japan';
        scratchRayTarget.japanProp = mappedJapan;
        scratchRayTarget.distance = hit.distance;
        return scratchRayTarget;
      }
    }
    return scratchRayTarget;
  };

  const raycastWalkableFloorAtPointer = (
    clientX: number,
    clientY: number,
  ): THREE.Vector3 | null => {
    if (!computeNdcFromClient(clientX, clientY)) return null;

    const targets =
      walkableRaycastTargets.length > 0 ? walkableRaycastTargets : null;
    if (!targets) return null;

    raycaster.near = 0.05;
    raycaster.far = japanWorld ? JAPAN_INTERIOR_FLOOR_MAX_DIST : INTERIOR_FLOOR_MAX_DIST;
    raycaster.setFromCamera(pointerNdc, camera);
    rayHits.length = 0;
    raycaster.intersectObjects(targets, false, rayHits);

    if (rayHits.length === 0) return null;

    // Nearest collision surface must be a walkable floor/ramp facing upward (not a wall/furniture blocker).
    const nearest = rayHits[0]!;
    if (!(nearest.object instanceof THREE.Mesh)) return null;
    if (floorMeshes.size > 0 && !floorMeshes.has(nearest.object)) {
      return null;
    }

    if (nearest.face) {
      tmpNormalMatrix.getNormalMatrix(nearest.object.matrixWorld);
      tmpWorldNormal
        .copy(nearest.face.normal)
        .applyMatrix3(tmpNormalMatrix)
        .normalize();
      if (tmpWorldNormal.y < WALKABLE_MIN_NORMAL_Y) {
        return null;
      }
    }

    return nearest.point.clone();
  };

  const hasWallBetween = (
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    distance: number,
    wallMargin = 0.12,
  ): boolean => {
    if (wallBlockerTargets.length === 0 || distance <= wallMargin + 0.06) return false;
    raycaster.near = 0.05;
    raycaster.far = Math.max(0.06, distance - wallMargin);
    raycaster.set(origin, direction);
    losHits.length = 0;
    raycaster.intersectObjects(wallBlockerTargets, false, losHits);
    return losHits.length > 0;
  };

  const hasRoofBetween = (
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    distance: number,
  ): boolean => {
    if (
      !roofGroup ||
      !roofGroup.visible ||
      roofOcclusionTargets.length === 0 ||
      distance <= 0.24
    ) {
      return false;
    }
    raycaster.near = 0.05;
    raycaster.far = Math.max(0.06, distance - 0.16);
    raycaster.set(origin, direction);
    losHits.length = 0;
    raycaster.intersectObjects(roofOcclusionTargets, false, losHits);
    return losHits.length > 0;
  };

  /**
   * Screen-space NDC nearest-prop fallback (<= 30px) for effortless thumb tapping
   * on small cabin props, Japanese landmarks, and origami cranes when exact
   * Box3-broadphase triangle raycast misses. Strictly prioritizes front-most
   * non-occluded targets and skips far/occluded misses.
   */
  const findNearestTargetByTouchAssist = (
    clientX: number,
    clientY: number,
    cabinMaxDistance: number,
    japanMaxDistance: number,
    checkRoofOcclusion: boolean,
  ): RaycastTargetHit => {
    scratchAssistTarget.kind = 'none';
    scratchAssistTarget.cabinProp = null;
    scratchAssistTarget.japanProp = null;
    scratchAssistTarget.craneIndex = -1;
    scratchAssistTarget.distance = Infinity;

    if (
      propBroadphaseGroups.length === 0 &&
      japanBroadphaseGroups.length === 0 &&
      craneRaycastGroups.length === 0
    ) {
      return scratchAssistTarget;
    }
    if (domRectWidth <= 0 || domRectHeight <= 0) {
      refreshDomRect();
      if (domRectWidth <= 0 || domRectHeight <= 0) return scratchAssistTarget;
    }

    camera.updateMatrixWorld();
    camera.getWorldPosition(tmpCamPos);
    camera.getWorldDirection(tmpCamForward);

    const effectiveCabinMaxDist = Number.isFinite(cabinMaxDistance)
      ? cabinMaxDistance
      : TOUCH_HIT_ASSIST_EXTERIOR_MAX_DIST;
    const effectiveJapanMaxDist = Number.isFinite(japanMaxDistance)
      ? japanMaxDistance
      : TOUCH_HIT_ASSIST_EXTERIOR_MAX_DIST * 1.4;
    const maxRadiusSq = TOUCH_HIT_ASSIST_RADIUS_PX * TOUCH_HIT_ASSIST_RADIUS_PX;
    const camNear = camera.near;

    let bestScore = Infinity;

    // 1. Cabin 19 props touch-assist (exact legacy scoring)
    for (let g = 0; g < propBroadphaseGroups.length; g += 1) {
      const group = propBroadphaseGroups[g]!;
      if (group.boxDirty) {
        refreshPropBroadphase(group);
      }
      if (group.rootBox.isEmpty()) continue;

      const isDoorway = DOORWAY_PROPS.has(group.propName);
      const wallMargin = group.propName === 'Prop_Fireplace' ? 0.58 : 0.14;
      const entries = group.entries;

      for (let m = 0; m < entries.length; m += 1) {
        const entry = entries[m]!;
        const box = entry.box;
        if (box.isEmpty() || !isObjectVisibleInHierarchy(entry.mesh)) continue;

        box.getCenter(tmpAssistCenter);
        box.getSize(tmpAssistSize);
        const boxRadius = tmpAssistSize.length() * 0.5;

        tmpAssistDir.subVectors(tmpAssistCenter, tmpCamPos);
        const centerDist = tmpAssistDir.length();
        if (centerDist - boxRadius > effectiveCabinMaxDist) continue;

        const forwardProj = tmpAssistDir.dot(tmpCamForward);
        if (forwardProj + boxRadius < camNear) continue;

        const minX = box.min.x;
        const minY = box.min.y;
        const minZ = box.min.z;
        const maxX = box.max.x;
        const maxY = box.max.y;
        const maxZ = box.max.z;

        let minSampleDistSq = Infinity;
        let minSx = Infinity;
        let maxSx = -Infinity;
        let minSy = Infinity;
        let maxSy = -Infinity;
        let inFrontCorners = 0;

        for (let k = 0; k <= 8; k += 1) {
          if (k === 0) {
            tmpAssistPt.copy(tmpAssistCenter);
          } else {
            const c = k - 1;
            tmpAssistPt.set(
              (c & 1) !== 0 ? maxX : minX,
              (c & 2) !== 0 ? maxY : minY,
              (c & 4) !== 0 ? maxZ : minZ,
            );
          }

          const ptDepth =
            (tmpAssistPt.x - tmpCamPos.x) * tmpCamForward.x +
            (tmpAssistPt.y - tmpCamPos.y) * tmpCamForward.y +
            (tmpAssistPt.z - tmpCamPos.z) * tmpCamForward.z;
          if (ptDepth < camNear) continue;

          tmpAssistPt.project(camera);
          if (tmpAssistPt.z < -1 || tmpAssistPt.z > 1) continue;

          const sx = domRectLeft + (tmpAssistPt.x * 0.5 + 0.5) * domRectWidth;
          const sy = domRectTop + (-tmpAssistPt.y * 0.5 + 0.5) * domRectHeight;
          const dx = sx - clientX;
          const dy = sy - clientY;
          const dSq = dx * dx + dy * dy;
          if (dSq < minSampleDistSq) {
            minSampleDistSq = dSq;
          }

          if (k > 0) {
            inFrontCorners += 1;
            if (sx < minSx) minSx = sx;
            if (sx > maxSx) maxSx = sx;
            if (sy < minSy) minSy = sy;
            if (sy > maxSy) maxSy = sy;
          }
        }

        const maxBoxExtent = Math.max(
          tmpAssistSize.x,
          tmpAssistSize.y,
          tmpAssistSize.z,
        );
        if (
          inFrontCorners === 8 &&
          maxBoxExtent <= TOUCH_HIT_ASSIST_COMPACT_BOX_MAX_DIM &&
          maxSx - minSx < domRectWidth * 0.65 &&
          maxSy - minSy < domRectHeight * 0.65
        ) {
          const clampedX =
            clientX < minSx ? minSx : clientX > maxSx ? maxSx : clientX;
          const clampedY =
            clientY < minSy ? minSy : clientY > maxSy ? maxSy : clientY;
          const rdx = clampedX - clientX;
          const rdy = clampedY - clientY;
          const rectDistSq = rdx * rdx + rdy * rdy;
          if (rectDistSq < minSampleDistSq) {
            minSampleDistSq = rectDistSq;
          }
        }

        if (minSampleDistSq > maxRadiusSq) continue;

        const pxDist = Math.sqrt(minSampleDistSq);
        const surfaceDist = Math.max(0, centerDist - boxRadius * 0.5);
        const score =
          surfaceDist + (pxDist / TOUCH_HIT_ASSIST_RADIUS_PX) * 0.45;
        if (score >= bestScore) continue;

        if (!isDoorway && centerDist > 0.18) {
          tmpAssistDir.divideScalar(centerDist);
          if (hasWallBetween(tmpCamPos, tmpAssistDir, centerDist, wallMargin)) {
            continue;
          }
          if (
            checkRoofOcclusion &&
            hasRoofBetween(tmpCamPos, tmpAssistDir, centerDist)
          ) {
            continue;
          }
        }

        bestScore = score;
        scratchAssistTarget.kind = 'cabin';
        scratchAssistTarget.cabinProp = group.propName;
        scratchAssistTarget.japanProp = null;
        scratchAssistTarget.craneIndex = -1;
        scratchAssistTarget.distance = surfaceDist;
      }
    }

    // 2. Uncollected Origami Paper Cranes touch-assist (effortless thumb pickup)
    if (japanWorld && craneRaycastGroups.length > 0) {
      const collectedCranes = gameStore ? gameStore.getState().collectedCranes : null;
      const worldPositions = japanWorld.cranePositions;
      for (let i = 0; i < craneRaycastGroups.length; i += 1) {
        const cGroup = craneRaycastGroups[i]!;
        if (
          collectedCranes &&
          isCraneAlreadyCollected(collectedCranes, cGroup.index)
        ) {
          continue;
        }
        if (!isObjectVisibleInHierarchy(cGroup.node)) continue;

        const pos =
          worldPositions[cGroup.index] ?? COLLECTIBLE_CRANES[cGroup.index]!.position;
        tmpAssistCenter.set(pos[0], pos[1], pos[2]);
        tmpAssistDir.subVectors(tmpAssistCenter, tmpCamPos);
        const centerDist = tmpAssistDir.length();
        if (centerDist > effectiveJapanMaxDist) continue;
        const forwardProj = tmpAssistDir.dot(tmpCamForward);
        if (forwardProj < camNear) continue;

        tmpAssistPt.copy(tmpAssistCenter).project(camera);
        if (tmpAssistPt.z < -1 || tmpAssistPt.z > 1) continue;

        const sx = domRectLeft + (tmpAssistPt.x * 0.5 + 0.5) * domRectWidth;
        const sy = domRectTop + (-tmpAssistPt.y * 0.5 + 0.5) * domRectHeight;
        const dx = sx - clientX;
        const dy = sy - clientY;
        const dSq = dx * dx + dy * dy;
        if (dSq > maxRadiusSq) continue;

        const pxDist = Math.sqrt(dSq);
        const score = centerDist + (pxDist / TOUCH_HIT_ASSIST_RADIUS_PX) * 0.45;
        if (score >= bestScore) continue;

        if (centerDist > 0.24) {
          tmpAssistDir.divideScalar(centerDist);
          if (hasWallBetween(tmpCamPos, tmpAssistDir, centerDist, 0.14)) {
            continue;
          }
        }

        bestScore = score;
        scratchAssistTarget.kind = 'crane';
        scratchAssistTarget.cabinProp = null;
        scratchAssistTarget.japanProp = null;
        scratchAssistTarget.craneIndex = cGroup.index;
        scratchAssistTarget.distance = centerDist;
      }
    }

    // 3. Japanese 8 Landmarks touch-assist
    for (let g = 0; g < japanBroadphaseGroups.length; g += 1) {
      const group = japanBroadphaseGroups[g]!;
      if (group.boxDirty) {
        refreshPropBroadphase(group);
      }
      if (group.rootBox.isEmpty()) continue;

      const entries = group.entries;
      for (let m = 0; m < entries.length; m += 1) {
        const entry = entries[m]!;
        const box = entry.box;
        if (box.isEmpty() || !isObjectVisibleInHierarchy(entry.mesh)) continue;

        box.getCenter(tmpAssistCenter);
        box.getSize(tmpAssistSize);
        const boxRadius = tmpAssistSize.length() * 0.5;

        tmpAssistDir.subVectors(tmpAssistCenter, tmpCamPos);
        const centerDist = tmpAssistDir.length();
        if (centerDist - boxRadius > effectiveJapanMaxDist) continue;

        const forwardProj = tmpAssistDir.dot(tmpCamForward);
        if (forwardProj + boxRadius < camNear) continue;

        const minX = box.min.x;
        const minY = box.min.y;
        const minZ = box.min.z;
        const maxX = box.max.x;
        const maxY = box.max.y;
        const maxZ = box.max.z;

        let minSampleDistSq = Infinity;
        for (let k = 0; k <= 8; k += 1) {
          if (k === 0) {
            tmpAssistPt.copy(tmpAssistCenter);
          } else {
            const c = k - 1;
            tmpAssistPt.set(
              (c & 1) !== 0 ? maxX : minX,
              (c & 2) !== 0 ? maxY : minY,
              (c & 4) !== 0 ? maxZ : minZ,
            );
          }

          const ptDepth =
            (tmpAssistPt.x - tmpCamPos.x) * tmpCamForward.x +
            (tmpAssistPt.y - tmpCamPos.y) * tmpCamForward.y +
            (tmpAssistPt.z - tmpCamPos.z) * tmpCamForward.z;
          if (ptDepth < camNear) continue;

          tmpAssistPt.project(camera);
          if (tmpAssistPt.z < -1 || tmpAssistPt.z > 1) continue;

          const sx = domRectLeft + (tmpAssistPt.x * 0.5 + 0.5) * domRectWidth;
          const sy = domRectTop + (-tmpAssistPt.y * 0.5 + 0.5) * domRectHeight;
          const dx = sx - clientX;
          const dy = sy - clientY;
          const dSq = dx * dx + dy * dy;
          if (dSq < minSampleDistSq) {
            minSampleDistSq = dSq;
          }
        }

        if (minSampleDistSq > maxRadiusSq) continue;

        const pxDist = Math.sqrt(minSampleDistSq);
        const surfaceDist = Math.max(0, centerDist - boxRadius * 0.5);
        const score =
          surfaceDist + (pxDist / TOUCH_HIT_ASSIST_RADIUS_PX) * 0.45;
        if (score >= bestScore) continue;

        if (centerDist > 0.24) {
          tmpAssistDir.divideScalar(centerDist);
          if (hasWallBetween(tmpCamPos, tmpAssistDir, centerDist, 0.14)) {
            continue;
          }
        }

        bestScore = score;
        scratchAssistTarget.kind = 'japan';
        scratchAssistTarget.cabinProp = null;
        scratchAssistTarget.japanProp = group.propName;
        scratchAssistTarget.craneIndex = -1;
        scratchAssistTarget.distance = surfaceDist;
      }
    }

    return scratchAssistTarget;
  };

  // -------------------------------------------------------------------------
  // 4. Complete 3D Prop Action Dispatch (`triggerProp` for ALL 19 Props + SFX)
  // -------------------------------------------------------------------------
  const invokeInspectProp = (propName: PropNodeName): void => {
    if (!callbacks?.onInspectProp) return;
    lastInspectTriggerMs = performance.now();
    markPropDiscoveredCompat(store, propName);
    callbacks.onPlaySfx?.('click');
    callbacks.onInspectProp(propName);
  };

  const triggerProp = (propName: PropNodeName): void => {
    if (disposed) return;

    if (PORTAL_PROPS.has(propName)) {
      markPropDiscoveredCompat(store, propName);
      store.setState({
        portalModalProp: propName,
        focusedProp: propName,
      });
      callbacks?.onPlaySfx?.('click');
      callbacks?.onOpenPortal?.(propName);
      callbacks?.onFocusProp?.(propName);
      return;
    }

    switch (propName) {
      case 'Prop_Front_Door':
        store.toggleProp(propName);
        callbacks?.onPlaySfx?.('wood_door');
        callbacks?.onFocusProp?.(propName);
        return;

      case 'Prop_Patio_Door':
        store.toggleProp(propName);
        callbacks?.onPlaySfx?.('glass_slide');
        callbacks?.onFocusProp?.(propName);
        return;

      case 'Prop_Fireplace': {
        store.toggleProp(propName);
        const nextV2 = readV2InteractState(store.getState());
        const nextStage =
          nextV2.hearthStage !== undefined
            ? nextV2.hearthStage
            : nextV2.fireplaceOn
              ? 2
              : 0;
        callbacks?.onPlaySfx?.(nextStage > 0 ? 'hearth_ignite' : 'hearth_damp');
        callbacks?.onFocusProp?.(propName);
        return;
      }

      case 'Prop_Vinyl_Player': {
        store.toggleProp(propName);
        const nextEnabled = store.getState().audioEnabled;
        callbacks?.onToggleAudio?.(nextEnabled);
        callbacks?.onPlaySfx?.('vinyl_drop');
        callbacks?.onFocusProp?.(propName);
        return;
      }

      case 'Prop_Espresso_Bar':
        store.toggleProp(propName);
        callbacks?.onPlaySfx?.('espresso_brew');
        callbacks?.onFocusProp?.(propName);
        return;

      case 'Prop_Terrace_Tub':
        store.toggleProp(propName);
        callbacks?.onPlaySfx?.('water_ripple');
        callbacks?.onFocusProp?.(propName);
        return;

      case 'Prop_Wellness_Mirror':
        store.toggleProp(propName);
        callbacks?.onPlaySfx?.('mirror_touch');
        callbacks?.onFocusProp?.(propName);
        return;

      case 'Prop_Loft_Blinds':
        store.toggleProp(propName);
        callbacks?.onPlaySfx?.('blinds');
        callbacks?.onFocusProp?.(propName);
        return;

      case 'Prop_Wall_Clock':
        store.toggleProp(propName);
        callbacks?.onPlaySfx?.('chime');
        callbacks?.onFocusProp?.(propName);
        return;

      case 'Prop_Atrium_Pendant': {
        store.toggleProp(propName);
        const nextPendantOn = readV2InteractState(store.getState()).atriumPendantOn;
        if (nextPendantOn !== undefined) {
          prevAtriumPendantOn = nextPendantOn;
        }
        triggerPendantImpulse();
        callbacks?.onPlaySfx?.('click');
        callbacks?.onFocusProp?.(propName);
        return;
      }

      case 'Prop_String_Lights':
      case 'Prop_Main_Dimmer':
      case 'Prop_Desk_Lamp':
      case 'Prop_Bedside_Lamp':
      case 'Prop_Garden_Lights':
        store.toggleProp(propName);
        callbacks?.onPlaySfx?.('click');
        callbacks?.onFocusProp?.(propName);
        return;

      case 'Prop_Weather_Station':
        markPropDiscoveredCompat(store, propName);
        store.setState({
          openCardAreaId: 'deck',
          focusedProp: propName,
        });
        callbacks?.onPlaySfx?.('click');
        callbacks?.onFocusProp?.(propName);
        return;

      case 'Prop_Study_PC':
      case 'Prop_Pill_Box':
      case 'Prop_Dumbbells':
        // Handled above via PORTAL_PROPS
        return;

      default: {
        const exhaustive: never = propName;
        return exhaustive;
      }
    }
  };

  const collectCraneByIndex = (index: number): boolean => {
    if (disposed || !gameStore) return false;
    const wasFestivalUnlocked = gameStore.getState().matsuriFestivalUnlocked;
    const collected = gameStore.collectCrane(index);
    if (!collected) return false;
    japanWorld?.triggerCraneBurst(index);
    callbacks?.onPlaySfx?.('crane_collect');
    if (!wasFestivalUnlocked && gameStore.getState().matsuriFestivalUnlocked) {
      callbacks?.onPlaySfx?.('matsuri_fanfare');
    }
    return true;
  };

  const triggerJapanProp = (propName: JapanPropNodeName): void => {
    if (disposed) return;

    const wasFestivalUnlocked = gameStore
      ? gameStore.getState().matsuriFestivalUnlocked
      : false;

    switch (propName) {
      case 'Prop_Torii_Gate':
        gameStore?.toggleLanterns();
        callbacks?.onPlaySfx?.('stamp_hanko');
        break;

      case 'Prop_Vending_Machine':
        gameStore?.dispenseVendingDrink();
        callbacks?.onPlaySfx?.('vending_clunk');
        break;

      case 'Prop_Jizo_Shrine':
        gameStore?.offerJizoBlessing();
        callbacks?.onPlaySfx?.('stamp_hanko');
        break;

      case 'Prop_Tea_Pavilion':
        gameStore?.triggerMatchaBrew();
        callbacks?.onPlaySfx?.('matcha_whisk');
        break;

      case 'Prop_Shishi_Odoshi':
        japanWorld?.triggerShishiClack();
        gameStore?.triggerShishiClack();
        callbacks?.onPlaySfx?.('shishi_clack');
        break;

      case 'Prop_Inari_Shrine':
        japanWorld?.triggerSuzuBell();
        gameStore?.drawOmikuji();
        callbacks?.onPlaySfx?.('suzu_bell');
        break;

      case 'Prop_Ema_Board':
        gameStore?.hangEma();
        callbacks?.onPlaySfx?.('stamp_hanko');
        break;

      case 'Prop_Onsen_Pool':
        gameStore?.soakOnsen();
        callbacks?.onPlaySfx?.('onsen_splash');
        break;

      default: {
        const exhaustive: never = propName;
        return exhaustive;
      }
    }

    if (
      gameStore &&
      !wasFestivalUnlocked &&
      gameStore.getState().matsuriFestivalUnlocked
    ) {
      callbacks?.onPlaySfx?.('matsuri_fanfare');
    }
  };

  const triggerNearby = (): boolean => {
    if (disposed) return false;
    const state = store.getState();
    const v2State = readV2InteractState(state);
    const inspectingProp = v2State.inspectingProp ?? null;

    if (state.viewMode === 'interior' && inspectingProp === null) {
      updateProximity(state.viewMode, inspectingProp, true);
    }

    if (nearbyJapanProp !== null) {
      triggerJapanProp(nearbyJapanProp);
      return true;
    }
    if (nearbyProp !== null) {
      triggerProp(nearbyProp);
      return true;
    }
    return false;
  };

  // -------------------------------------------------------------------------
  // 5. DOM Pointer & Keyboard Event Listeners
  // -------------------------------------------------------------------------
  const isHoverBlocked = (
    state: CabinState,
    v2State: CabinState & V2InteractStateExtras,
  ): boolean => {
    if (activePointers.size > 0 || primaryPointerId !== null) return true;
    if (
      state.portalModalProp !== null ||
      v2State.cinemaTourActive ||
      isGameModalOpen()
    ) {
      return true;
    }
    if (typeof document !== 'undefined' && document.body.classList.contains('is-dragging')) {
      return true;
    }
    return false;
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (disposed || event.target !== domElement) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    hoverRayPending = false;
    activePointers.add(event.pointerId);
    if (activePointers.size > 1) {
      multiTouchGesture = true;
      primaryPointerId = null;
      clearHoverTarget();
      return;
    }

    primaryPointerId = event.pointerId;
    pointerDownX = event.clientX;
    pointerDownY = event.clientY;
    maxDragDist = 0;
    multiTouchGesture = false;
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (disposed) return;

    if (primaryPointerId !== null && event.pointerId === primaryPointerId) {
      const dist = Math.hypot(
        event.clientX - pointerDownX,
        event.clientY - pointerDownY,
      );
      if (dist > maxDragDist) {
        maxDragDist = dist;
      }
      const dragThreshold =
        event.pointerType === 'touch'
          ? TOUCH_TAP_DRAG_THRESHOLD_PX
          : CLICK_DRAG_THRESHOLD_PX;
      if (maxDragDist >= dragThreshold) {
        hoverRayPending = false;
        clearHoverTarget();
      }
      return;
    }

    // Skip hover raycasts on touch, pointer button drag, OrbitControls drag, or off-canvas targets.
    if (event.target !== domElement) {
      hoverRayPending = false;
      clearHoverTarget();
      return;
    }

    if (
      event.pointerType === 'touch' ||
      activePointers.size > 0 ||
      (event.buttons & 0x1f) !== 0 ||
      (typeof document !== 'undefined' && document.body.classList.contains('is-dragging'))
    ) {
      hoverRayPending = false;
      if (activePointers.size > 0 || (event.buttons & 0x1f) !== 0) {
        clearHoverTarget();
      }
      return;
    }

    const state = store.getState();
    const v2State = readV2InteractState(state);
    if (
      state.portalModalProp !== null ||
      v2State.cinemaTourActive ||
      isGameModalOpen()
    ) {
      hoverRayPending = false;
      clearHoverTarget();
      return;
    }

    pendingHoverClientX = event.clientX;
    pendingHoverClientY = event.clientY;
    hoverRayPending = true;
  };

  const onPointerUp = (event: PointerEvent): void => {
    if (disposed) return;
    const tracked = activePointers.delete(event.pointerId);
    const wasPrimary =
      primaryPointerId !== null && event.pointerId === primaryPointerId;
    if (!tracked && !wasPrimary) return;

    const wasMultiTouch = multiTouchGesture;
    const finalDist = wasPrimary
      ? Math.max(
          maxDragDist,
          Math.hypot(event.clientX - pointerDownX, event.clientY - pointerDownY),
        )
      : Infinity;

    if (wasPrimary) {
      primaryPointerId = null;
    }
    if (activePointers.size === 0) {
      multiTouchGesture = false;
    }

    const tapDragThreshold =
      event.pointerType === 'touch'
        ? TOUCH_TAP_DRAG_THRESHOLD_PX
        : CLICK_DRAG_THRESHOLD_PX;
    if (!wasPrimary || wasMultiTouch || event.target !== domElement) return;
    if (finalDist >= tapDragThreshold) return;

    const state = store.getState();
    if (state.portalModalProp !== null || isGameModalOpen()) return;
    const v2State = readV2InteractState(state);
    const inspectingProp = v2State.inspectingProp ?? null;

    const isInterior = state.viewMode === 'interior';
    const cabinMaxDist =
      isInterior && inspectingProp === null ? INTERIOR_CLICK_MAX_DIST : Infinity;
    const japanMaxDist =
      isInterior && inspectingProp === null ? JAPAN_INTERIOR_CLICK_MAX_DIST : Infinity;

    let hit = raycastTargetAtPointer(
      event.clientX,
      event.clientY,
      cabinMaxDist,
      japanMaxDist,
      isInterior && inspectingProp === null,
    );
    if (
      hit.kind === 'none' &&
      (event.pointerType === 'touch' || isCoarsePointerDevice())
    ) {
      hit = findNearestTargetByTouchAssist(
        event.clientX,
        event.clientY,
        cabinMaxDist,
        japanMaxDist,
        state.viewMode === 'isometric' && inspectingProp === null,
      );
    }

    if (hit.kind === 'crane' && hit.craneIndex >= 0) {
      lastPropClickName = null;
      lastPropClickMs = 0;
      collectCraneByIndex(hit.craneIndex);
      return;
    }

    if (hit.kind === 'japan' && hit.japanProp !== null) {
      lastPropClickName = null;
      lastPropClickMs = 0;
      triggerJapanProp(hit.japanProp);
      return;
    }

    if (hit.kind === 'cabin' && hit.cabinProp !== null) {
      const hitProp = hit.cabinProp;
      const now = performance.now();

      // Shift+Click OR rapid Double-Click/Double-Tap on a 3D prop launches Close-Up Prop Inspector!
      if (event.shiftKey && callbacks?.onInspectProp) {
        lastPropClickName = null;
        lastPropClickMs = 0;
        invokeInspectProp(hitProp);
        return;
      }

      if (
        callbacks?.onInspectProp &&
        lastPropClickName === hitProp &&
        now - lastPropClickMs <= DOUBLE_CLICK_WINDOW_MS
      ) {
        lastPropClickName = null;
        lastPropClickMs = 0;
        invokeInspectProp(hitProp);
        return;
      }

      lastPropClickName = hitProp;
      lastPropClickMs = now;

      // Special delight: clicking Front Door from overview/cutaway opens it & flies inside!
      // (Skipped if already inspecting Prop_Front_Door so the user can test-swing it up close.)
      if (
        hitProp === 'Prop_Front_Door' &&
        inspectingProp !== 'Prop_Front_Door' &&
        (state.viewMode === 'isometric' || state.viewMode === 'cutaway')
      ) {
        markPropDiscoveredCompat(store, 'Prop_Front_Door');
        if (!state.frontDoorOpen) {
          store.toggleProp('Prop_Front_Door');
        } else {
          store.setState({ focusedProp: 'Prop_Front_Door' });
        }
        callbacks?.onPlaySfx?.('wood_door');
        callbacks?.onFocusProp?.('Prop_Front_Door');
        callbacks?.onEnterArea?.('living');
        return;
      }

      triggerProp(hitProp);
      return;
    }

    lastPropClickName = null;
    lastPropClickMs = 0;

    // Mobile & desktop effortless tap-to-walk on walkable floors across Cabin & 36m×34m Sanctuary.
    if (
      state.viewMode === 'interior' &&
      inspectingProp === null &&
      callbacks?.onTapFloor
    ) {
      const floorPoint = raycastWalkableFloorAtPointer(
        event.clientX,
        event.clientY,
      );
      if (floorPoint) {
        triggerFloorRipple(floorPoint);
        callbacks.onTapFloor(floorPoint);
      }
    }
  };

  const onDoubleClick = (event: MouseEvent): void => {
    if (disposed || event.target !== domElement || !callbacks?.onInspectProp) return;
    if (performance.now() - lastInspectTriggerMs < DOUBLE_CLICK_WINDOW_MS + 60) return;

    const state = store.getState();
    if (state.portalModalProp !== null || isGameModalOpen()) return;
    const v2State = readV2InteractState(state);
    const inspectingProp = v2State.inspectingProp ?? null;
    const isInterior = state.viewMode === 'interior';
    const cabinMaxDist =
      isInterior && inspectingProp === null ? INTERIOR_CLICK_MAX_DIST : Infinity;
    const japanMaxDist =
      isInterior && inspectingProp === null ? JAPAN_INTERIOR_CLICK_MAX_DIST : Infinity;
    const hit = raycastTargetAtPointer(
      event.clientX,
      event.clientY,
      cabinMaxDist,
      japanMaxDist,
      isInterior && inspectingProp === null,
    );
    if (hit.kind !== 'cabin' || hit.cabinProp === null) return;

    event.preventDefault();
    invokeInspectProp(hit.cabinProp);
  };

  const onPointerCancel = (event: PointerEvent): void => {
    const tracked = activePointers.delete(event.pointerId);
    const wasPrimary = primaryPointerId === event.pointerId;
    if (!tracked && !wasPrimary) return;

    hoverRayPending = false;
    if (wasPrimary) {
      primaryPointerId = null;
    }
    if (activePointers.size === 0) {
      multiTouchGesture = false;
    }
    clearHoverTarget();
  };

  const onPointerLeave = (): void => {
    hoverRayPending = false;
    clearHoverTarget();
  };

  const onWindowBlur = (): void => {
    hoverRayPending = false;
    activePointers.clear();
    primaryPointerId = null;
    multiTouchGesture = false;
    clearHoverTarget();
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (disposed || event.defaultPrevented || event.repeat) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const isKeyE =
      event.code === 'KeyE' || event.key === 'e' || event.key === 'E';
    if (!isKeyE) return;

    if (
      isEditableElement(event.target) ||
      isEditableElement(document.activeElement)
    ) {
      return;
    }

    const state = store.getState();
    if (state.portalModalProp !== null || isGameModalOpen()) return;
    const v2State = readV2InteractState(state);
    const inspectingProp = v2State.inspectingProp ?? null;

    if (state.viewMode === 'interior' && inspectingProp === null) {
      if (triggerNearby()) {
        event.preventDefault();
      }
      return;
    }

    if (
      state.viewMode !== 'interior' &&
      inspectingProp === null &&
      hoverRayPending &&
      !isHoverBlocked(state, v2State)
    ) {
      hoverRayPending = false;
      lastHoverRaycastMs = performance.now();
      const hit = raycastTargetAtPointer(
        pendingHoverClientX,
        pendingHoverClientY,
        Infinity,
        Infinity,
        false,
      );
      setHoverTarget(
        hit.kind === 'cabin' ? hit.cabinProp : null,
        hit.kind === 'japan' ? hit.japanProp : null,
        hit.kind === 'crane' ? hit.craneIndex : null,
      );
    }

    if (inspectingProp === null) {
      if (hoveredCraneIndex !== null) {
        event.preventDefault();
        collectCraneByIndex(hoveredCraneIndex);
        return;
      }
      if (hoveredJapanProp !== null) {
        event.preventDefault();
        triggerJapanProp(hoveredJapanProp);
        return;
      }
    }

    const targetProp = inspectingProp ?? hoveredProp;
    if (!targetProp) return;

    event.preventDefault();

    if (
      targetProp === 'Prop_Front_Door' &&
      inspectingProp !== 'Prop_Front_Door' &&
      (state.viewMode === 'isometric' || state.viewMode === 'cutaway')
    ) {
      markPropDiscoveredCompat(store, 'Prop_Front_Door');
      if (!state.frontDoorOpen) {
        store.toggleProp('Prop_Front_Door');
      } else {
        store.setState({ focusedProp: 'Prop_Front_Door' });
      }
      callbacks?.onPlaySfx?.('wood_door');
      callbacks?.onFocusProp?.('Prop_Front_Door');
      callbacks?.onEnterArea?.('living');
      return;
    }

    triggerProp(targetProp);
  };

  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  domElement.addEventListener('dblclick', onDoubleClick);
  window.addEventListener('pointercancel', onPointerCancel);
  domElement.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('blur', onWindowBlur);
  window.addEventListener('keydown', onKeyDown);

  // -------------------------------------------------------------------------
  // 6. Per-Frame GTA Proximity, Emissive Highlights & Damped Prop Animations
  // -------------------------------------------------------------------------
  const updateProximity = (
    viewMode: ViewMode,
    inspectingProp: PropNodeName | null,
    force = false,
  ): void => {
    if (viewMode !== 'interior' || inspectingProp !== null) {
      hasProximityCache = false;
      lastProxViewMode = viewMode;
      lastProxInspecting = inspectingProp;
      lastProxUpdateMs = 0;
      if (nearbyProp !== null) {
        nearbyProp = null;
      }
      setNearbyJapanProp(null);
      if (store.getState().nearbyProp !== null) {
        store.setState({ nearbyProp: null });
      }
      return;
    }

    const playerPos = store.getState().playerPos;
    tmpCamPos.set(playerPos[0], playerPos[1], playerPos[2]);
    camera.getWorldDirection(tmpCamForward);

    const stateChanged =
      !hasProximityCache ||
      lastProxViewMode !== viewMode ||
      lastProxInspecting !== inspectingProp ||
      lastProxFrontAngle !== frontDoorAngle ||
      lastProxPatioOffset !== patioSlideOffset;

    const posDeltaSq = hasProximityCache ? tmpCamPos.distanceToSquared(tmpProxCamPos) : Infinity;
    const fwdDeltaSq = hasProximityCache ? tmpCamForward.distanceToSquared(tmpProxCamForward) : Infinity;

    if (!force && !stateChanged) {
      if (posDeltaSq < 1e-6 && fwdDeltaSq < 1e-6) {
        return;
      }
      const now = performance.now();
      if (
        posDeltaSq < PROXIMITY_JUMP_BYPASS_SQ &&
        fwdDeltaSq < PROXIMITY_JUMP_BYPASS_SQ &&
        now - lastProxUpdateMs < PROXIMITY_THROTTLE_MS
      ) {
        return;
      }
    }

    lastProxUpdateMs = performance.now();
    hasProximityCache = true;
    lastProxViewMode = viewMode;
    lastProxInspecting = inspectingProp;
    lastProxFrontAngle = frontDoorAngle;
    lastProxPatioOffset = patioSlideOffset;
    tmpProxCamPos.copy(tmpCamPos);
    tmpProxCamForward.copy(tmpCamForward);

    let bestProp: PropNodeName | null = null;
    let bestScore = Infinity;

    for (let i = 0; i < CABIN_PROPS.length; i += 1) {
      const spec = CABIN_PROPS[i]!;
      const anchors = propWorldAnchors.get(spec.nodeName);
      if (!anchors || anchors.length === 0) continue;

      const maxRadius = Math.max(spec.interactionRadius, PROXIMITY_MIN_RADIUS);
      const maxRadiusSq = maxRadius * maxRadius;
      const skipWallCheck = DOORWAY_PROPS.has(spec.nodeName);

      for (let a = 0; a < anchors.length; a += 1) {
        const anchor = anchors[a]!;
        const dy = Math.abs(anchor.y - tmpCamPos.y);
        if (dy > PROXIMITY_MAX_VERTICAL_DELTA) continue;

        const distSq = tmpCamPos.distanceToSquared(anchor);
        if (distSq > maxRadiusSq) continue;

        const dist = Math.sqrt(distSq);
        let facingDot = 1;
        if (dist > 1e-4) {
          tmpToProp.subVectors(anchor, tmpCamPos).divideScalar(dist);
          facingDot = tmpCamForward.dot(tmpToProp);
          if (facingDot < PROXIMITY_MIN_FACING_DOT) continue;
        }

        // Prefer props centered in the player's forward GTA sightline.
        const score = dist - Math.max(0, facingDot) * PROXIMITY_FACING_BONUS;
        if (score >= bestScore) continue;

        if (!skipWallCheck && dist > 0.25 && hasWallBetween(tmpCamPos, tmpToProp, dist)) {
          continue;
        }

        bestScore = score;
        bestProp = spec.nodeName;
      }
    }

    nearbyProp = bestProp;
    if (store.getState().nearbyProp !== bestProp) {
      store.setState({ nearbyProp: bestProp });
    }

    // Proximity detection across the 8 Japanese Sanctuary landmarks (zero heap allocations)
    let bestJapanProp: JapanPropNodeName | null = null;
    if (japanWorld) {
      let bestJapanScore = Infinity;
      const px = tmpCamPos.x;
      const py = tmpCamPos.y;
      const pz = tmpCamPos.z;

      for (let i = 0; i < JAPAN_PROPS.length; i += 1) {
        const spec = JAPAN_PROPS[i]!;
        const ax = spec.position[0];
        const ay = spec.position[1];
        const az = spec.position[2];

        const dy = Math.abs(py - ay);
        if (dy > JAPAN_PROXIMITY_MAX_VERTICAL_DELTA) continue;

        const dx = ax - px;
        const dz = az - pz;
        const distXZSq = dx * dx + dz * dz;
        const maxRadius = spec.interactionRadius;
        if (distXZSq > maxRadius * maxRadius) continue;

        const distXZ = Math.sqrt(distXZSq);
        let facingDot = 0;
        if (distXZ > 1e-4) {
          facingDot =
            (dx * tmpCamForward.x + dz * tmpCamForward.z) / distXZ;
        }
        const score = distXZ - Math.max(0, facingDot) * JAPAN_PROXIMITY_FACING_BONUS;
        if (score >= bestJapanScore) continue;

        bestJapanScore = score;
        bestJapanProp = spec.nodeName;
      }
    }

    setNearbyJapanProp(bestJapanProp);
  };

  const updateCraneCollection = (viewMode: ViewMode): void => {
    if (viewMode !== 'interior' || !gameStore || !japanWorld) return;
    const collected = gameStore.getState().collectedCranes;
    const craneCount = COLLECTIBLE_CRANES.length;
    if (collected.length >= craneCount) return;

    const playerPos = store.getState().playerPos;
    const px = playerPos[0];
    const py = playerPos[1];
    const pz = playerPos[2];
    const worldPositions = japanWorld.cranePositions;

    for (let i = 0; i < craneCount; i += 1) {
      if (isCraneAlreadyCollected(collected, i)) continue;
      const pos = worldPositions[i] ?? COLLECTIBLE_CRANES[i]!.position;
      const dx = pos[0] - px;
      const dz = pos[2] - pz;
      if (dx * dx + dz * dz > CRANE_COLLECT_XZ_RADIUS_SQ) continue;
      if (Math.abs(pos[1] - py) > CRANE_COLLECT_MAX_DY) continue;
      if (collectCraneByIndex(i)) {
        return;
      }
    }
  };

  const updateHighlights = (
    dt: number,
    elapsedTime: number,
    reducedMotion: boolean,
  ): void => {
    if (
      !hasActiveHighlights &&
      hoveredProp === null &&
      nearbyProp === null &&
      hoveredJapanProp === null &&
      nearbyJapanProp === null
    ) {
      return;
    }

    const pulse = reducedMotion
      ? 0.24
      : Math.sin(elapsedTime * 4.5) * 0.14 + 0.22;

    let anyActive = false;
    for (let t = 0; t < highlightTrackList.length; t += 1) {
      const track = highlightTrackList[t]!;
      if (track.entries.length === 0) continue;

      const isActive =
        track.propName === hoveredProp || track.propName === nearbyProp;
      const targetWeight = isActive ? 1 : 0;

      if (track.weight === 0 && targetWeight === 0 && !track.dirty) {
        continue;
      }

      track.weight = dampValue(track.weight, targetWeight, 12.0, dt, reducedMotion);

      if (track.weight <= 0.002 && targetWeight === 0) {
        track.weight = 0;
        track.dirty = false;
        for (let i = 0; i < track.entries.length; i += 1) {
          const entry = track.entries[i]!;
          entry.material.emissive.copy(entry.origEmissive);
          entry.material.emissiveIntensity = entry.origEmissiveIntensity;
        }
      } else {
        track.dirty = true;
        anyActive = true;
        const glowBoost = pulse * track.weight;
        for (let i = 0; i < track.entries.length; i += 1) {
          const entry = track.entries[i]!;
          if (entry.hasOrigEmissive) {
            entry.material.emissive.setRGB(
              entry.origEmissiveScaled.r + track.tint.r * glowBoost,
              entry.origEmissiveScaled.g + track.tint.g * glowBoost,
              entry.origEmissiveScaled.b + track.tint.b * glowBoost,
            );
            entry.material.emissiveIntensity = 1.0;
          } else {
            entry.material.emissive.copy(track.tint);
            entry.material.emissiveIntensity = glowBoost;
          }
        }
      }
    }

    for (let t = 0; t < japanHighlightTrackList.length; t += 1) {
      const track = japanHighlightTrackList[t]!;
      if (track.entries.length === 0) continue;

      const isActive =
        track.propName === hoveredJapanProp || track.propName === nearbyJapanProp;
      const targetWeight = isActive ? 1 : 0;

      if (track.weight === 0 && targetWeight === 0 && !track.dirty) {
        continue;
      }

      track.weight = dampValue(track.weight, targetWeight, 12.0, dt, reducedMotion);

      if (track.weight <= 0.002 && targetWeight === 0) {
        track.weight = 0;
        track.dirty = false;
        for (let i = 0; i < track.entries.length; i += 1) {
          const entry = track.entries[i]!;
          entry.material.emissive.copy(entry.origEmissive);
          entry.material.emissiveIntensity = entry.origEmissiveIntensity;
        }
      } else {
        track.dirty = true;
        anyActive = true;
        const glowBoost = pulse * 0.72 * track.weight;
        for (let i = 0; i < track.entries.length; i += 1) {
          const entry = track.entries[i]!;
          if (entry.hasOrigEmissive) {
            entry.material.emissive.setRGB(
              entry.origEmissiveScaled.r + track.tint.r * glowBoost,
              entry.origEmissiveScaled.g + track.tint.g * glowBoost,
              entry.origEmissiveScaled.b + track.tint.b * glowBoost,
            );
            entry.material.emissiveIntensity = 1.0;
          } else {
            entry.material.emissive.copy(track.tint);
            entry.material.emissiveIntensity = glowBoost;
          }
        }
      }
    }
    hasActiveHighlights = anyActive;
  };

  const updateAnimations = (dt: number, elapsedTime: number): void => {
    const state = store.getState();
    const v2State = readV2InteractState(state);
    const rm = state.reducedMotion;
    const seasonWeights = store.getSeasonWeights();

    // 1. Prop_Front_Door: smooth damped inward swing around Y hinge pivot.
    const targetFrontAngle = state.frontDoorOpen
      ? frontDoorOpenAngle
      : frontDoorClosedAngle;
    if (frontDoorAngle !== targetFrontAngle) {
      frontDoorAngle = dampValue(frontDoorAngle, targetFrontAngle, 6.2, dt, rm);
      if (frontDoorObj) {
        frontDoorObj.rotation.y = frontDoorBaseRotY + frontDoorAngle;
        frontDoorAnchor.set(
          frontDoorPivot[0] + frontDoorHalfWidth * Math.cos(frontDoorAngle),
          frontDoorSpec.position[1],
          frontDoorPivot[2] - frontDoorHalfWidth * Math.sin(frontDoorAngle),
        );
        markPropBroadphaseDirty('Prop_Front_Door');
      }
    }

    // 2. Prop_Patio_Door: smooth damped lateral track slide along +X.
    const targetPatioOffset = state.patioDoorOpen
      ? patioOpenOffset
      : patioClosedOffset;
    if (patioSlideOffset !== targetPatioOffset) {
      patioSlideOffset = dampValue(
        patioSlideOffset,
        targetPatioOffset,
        5.8,
        dt,
        rm,
      );
      if (patioDoorObj) {
        patioDoorObj.position.x = patioBaseX + patioSlideOffset;
        patioDoorAnchor.set(
          patioBaseAnchorX + patioSlideOffset,
          patioDoorSpec.position[1],
          patioDoorSpec.position[2],
        );
        markPropBroadphaseDirty('Prop_Patio_Door');
      }
    }

    // 3. Prop_Main_Dimmer: tactile rotary brushed-brass wall dial around X.
    const targetDimmerAngle = clamp01(state.mainLightDimmer) * dimmerRangeMax;
    if (dimmerKnobAngle !== targetDimmerAngle) {
      dimmerKnobAngle = dampValue(dimmerKnobAngle, targetDimmerAngle, 11.0, dt, rm);
      if (mainDimmerObj) {
        mainDimmerObj.rotation.x = dimmerBaseRotX + dimmerKnobAngle;
        markPropBroadphaseDirty('Prop_Main_Dimmer');
      }
    }

    // 4. Prop_Loft_Blinds: 16 motorized cedar slats smoothly tilting & gently lifting spacing.
    const targetBlindsOpen = clamp01(state.loftBlindsOpen);
    const slatCount = slatRecords.length;
    let blindsMoved = false;
    for (let i = 0; i < slatCount; i += 1) {
      const rec = slatRecords[i]!;
      if (rec.openProgress === targetBlindsOpen) continue;
      blindsMoved = true;
      // Subtle top-to-bottom wave stagger across the 16 motorized slats.
      const stagger = slatCount > 1 ? i / (slatCount - 1) : 0;
      const slatLambda = 6.4 - stagger * 2.2;
      rec.openProgress = dampValue(
        rec.openProgress,
        targetBlindsOpen,
        slatLambda,
        dt,
        rm,
      );
      rec.node.rotation.x = THREE.MathUtils.lerp(
        blindsClosedTiltRad,
        BLIND_OPEN_TILT_RAD,
        rec.openProgress,
      );
      rec.node.position.y = rec.baseY * (1 - BLIND_LIFT_RATIO * rec.openProgress);
    }
    if (blindsMoved) {
      markPropBroadphaseDirty('Prop_Loft_Blinds');
    }

    // 5. Prop_Vinyl_Player: choreographed tonearm drop (-22° / -0.384 rad) + 33⅓ RPM platter.
    // Platter spins ONLY once tonearm.rotation.y < -0.28; on stop, platter brakes cleanly to rest
    // BEFORE tonearm lifts back to 0 rad!
    const vinylWantPlay = state.vinylPlaying || state.audioEnabled;
    if (vinylWantPlay) {
      if (vinylTonearmAngle !== VINYL_TONEARM_GROOVE_RAD) {
        vinylTonearmAngle = dampValue(
          vinylTonearmAngle,
          VINYL_TONEARM_GROOVE_RAD,
          5.4,
          dt,
          rm,
        );
        if (vinylTonearm) {
          vinylTonearm.rotation.y = vinylTonearmAngle;
          markPropBroadphaseDirty('Prop_Vinyl_Player');
        }
      }
      const stylusEngaged =
        vinylTonearm === null || vinylTonearmAngle < VINYL_TONEARM_ENGAGE_THRESHOLD_RAD;
      const targetVinylSpeed = stylusEngaged
        ? rm
          ? 1.0
          : vinylTargetRpmRadPerSec
        : 0;
      vinylSpinSpeed = dampValue(vinylSpinSpeed, targetVinylSpeed, 3.8, dt, rm);
    } else {
      // Brake platter smoothly to rest first
      if (vinylSpinSpeed > 0) {
        vinylSpinSpeed = dampValue(vinylSpinSpeed, 0, 5.2, dt, rm);
        if (vinylSpinSpeed < 0.015) {
          vinylSpinSpeed = 0;
        }
      }
      // Lift tonearm cleanly back to rest once platter has stopped
      const platterStopped =
        vinylPlatter === null || vinylSpinSpeed <= VINYL_PLATTER_BRAKE_THRESHOLD;
      if (platterStopped && vinylTonearmAngle !== VINYL_TONEARM_REST_RAD) {
        vinylTonearmAngle = dampValue(
          vinylTonearmAngle,
          VINYL_TONEARM_REST_RAD,
          5.0,
          dt,
          rm,
        );
        if (vinylTonearm) {
          vinylTonearm.rotation.y = vinylTonearmAngle;
          markPropBroadphaseDirty('Prop_Vinyl_Player');
        }
      }
    }

    if (vinylPlatter && vinylSpinSpeed > 1e-4) {
      vinylPlatter.rotation.y =
        (vinylPlatter.rotation.y - vinylSpinSpeed * dt) % (Math.PI * 2);
    }

    // 6. Prop_Pill_Box: smart smoked-acrylic lid hinging upward around rear X axis.
    const targetPillOpen =
      state.pillTakenToday || state.portalModalProp === 'Prop_Pill_Box';
    const targetPillAngle = targetPillOpen ? pillLidOpenRad : pillLidClosedRad;
    if (pillLidAngle !== targetPillAngle) {
      pillLidAngle = dampValue(pillLidAngle, targetPillAngle, 8.5, dt, rm);
      if (pillBoxLid) {
        pillBoxLid.rotation.x = pillLidBaseRotX + pillLidAngle;
        markPropBroadphaseDirty('Prop_Pill_Box');
      }
    }

    // 7. Prop_Weather_Station: anemometer wind-cups spinning scaled by seasonal wind speed.
    if (weatherAnemometer) {
      const seasonalWind =
        2.15 * seasonWeights.spring +
        1.35 * seasonWeights.summer +
        3.35 * seasonWeights.autumn +
        4.65 * seasonWeights.winter;
      const gustWave = rm
        ? 1.0
        : 1.0 +
          0.22 * Math.sin(elapsedTime * 0.73) +
          0.14 * Math.sin(elapsedTime * 1.91 + 0.8);
      const motionScale = rm ? 0.35 : 1.0;
      const anemSpeed = seasonalWind * gustWave * motionScale;
      weatherAnemometer.rotation.y =
        (weatherAnemometer.rotation.y + anemSpeed * dt) % (Math.PI * 2);
    }

    // 8. Prop_Wall_Clock: live Hong Kong time (Asia/Hong_Kong) honoring clockSmoothSweep.
    updateWallClockHands(v2State.clockSmoothSweep ?? true, rm);

    // 9. Prop_Atrium_Pendant: subtle organic pendulum sway (±0.009 rad) + brief toggle impulse.
    if (atriumPendantObj) {
      const curPendantOn = v2State.atriumPendantOn;
      if (curPendantOn !== undefined && curPendantOn !== prevAtriumPendantOn) {
        prevAtriumPendantOn = curPendantOn;
        triggerPendantImpulse();
      }

      if (rm) {
        pendantImpulseZ = 0;
        pendantImpulseVelZ = 0;
        pendantImpulseX = 0;
        pendantImpulseVelX = 0;
        atriumPendantObj.rotation.z = atriumPendantBaseRotZ;
        atriumPendantObj.rotation.x = atriumPendantBaseRotX;
      } else {
        // Integrate damped harmonic toggle impulse
        if (
          Math.abs(pendantImpulseZ) > 1e-5 ||
          Math.abs(pendantImpulseVelZ) > 1e-5 ||
          Math.abs(pendantImpulseX) > 1e-5 ||
          Math.abs(pendantImpulseVelX) > 1e-5
        ) {
          const accZ =
            -PENDANT_SPRING_STIFFNESS * pendantImpulseZ -
            PENDANT_SPRING_DAMPING * pendantImpulseVelZ;
          const accX =
            -PENDANT_SPRING_STIFFNESS * pendantImpulseX -
            PENDANT_SPRING_DAMPING * pendantImpulseVelX;
          pendantImpulseVelZ += accZ * dt;
          pendantImpulseVelX += accX * dt;
          pendantImpulseZ = Math.max(
            -PENDANT_MAX_IMPULSE_RAD,
            Math.min(PENDANT_MAX_IMPULSE_RAD, pendantImpulseZ + pendantImpulseVelZ * dt),
          );
          pendantImpulseX = Math.max(
            -PENDANT_MAX_IMPULSE_RAD,
            Math.min(PENDANT_MAX_IMPULSE_RAD, pendantImpulseX + pendantImpulseVelX * dt),
          );
          if (
            Math.abs(pendantImpulseZ) < 1e-5 &&
            Math.abs(pendantImpulseVelZ) < 1e-5
          ) {
            pendantImpulseZ = 0;
            pendantImpulseVelZ = 0;
          }
          if (
            Math.abs(pendantImpulseX) < 1e-5 &&
            Math.abs(pendantImpulseVelX) < 1e-5
          ) {
            pendantImpulseX = 0;
            pendantImpulseVelX = 0;
          }
        }

        const swayZ =
          0.0065 * Math.sin(elapsedTime * 0.78) +
          0.0025 * Math.sin(elapsedTime * 1.43 + 1.1);
        const swayX =
          0.0045 * Math.sin(elapsedTime * 0.61 + 2.0) +
          0.002 * Math.sin(elapsedTime * 1.17 + 0.4);
        atriumPendantObj.rotation.z = atriumPendantBaseRotZ + swayZ + pendantImpulseZ;
        atriumPendantObj.rotation.x = atriumPendantBaseRotX + swayX + pendantImpulseX;
      }
    }

    // 10. Prop_String_Lights: very subtle wind-breeze micro-motion on Edison bulbs ONLY
    // (pivoted at socket collar neck; String_Lights_Hardware posts remain 100% locked to deck!).
    const bulbCount = stringBulbRecords.length;
    if (bulbCount > 0) {
      if (rm) {
        for (let i = 0; i < bulbCount; i += 1) {
          const rec = stringBulbRecords[i]!;
          rec.node.rotation.x = rec.baseRotX;
          rec.node.rotation.z = rec.baseRotZ;
        }
      } else {
        const breezeScale =
          0.78 * seasonWeights.spring +
          0.55 * seasonWeights.summer +
          1.0 * seasonWeights.autumn +
          1.25 * seasonWeights.winter;
        for (let i = 0; i < bulbCount; i += 1) {
          const rec = stringBulbRecords[i]!;
          const gust = 0.72 + 0.28 * Math.sin(elapsedTime * 0.65 + rec.phase * 0.4);
          const amp = 0.036 * breezeScale * gust;
          rec.node.rotation.z =
            rec.baseRotZ + Math.sin(elapsedTime * rec.freq + rec.phase) * amp;
          rec.node.rotation.x =
            rec.baseRotX +
            Math.cos(elapsedTime * (rec.freq * 0.81) + rec.phase * 1.3) * (amp * 0.65);
        }
      }
    }
  };

  const update = (dt: number, elapsedTime: number): void => {
    if (disposed) return;
    const safeDt = Number.isFinite(dt) ? Math.min(0.1, Math.max(0, dt)) : 0;
    const safeTime = Number.isFinite(elapsedTime) ? elapsedTime : 0;

    const state = store.getState();
    const v2State = readV2InteractState(state);

    updateAnimations(safeDt, safeTime);

    if (isHoverBlocked(state, v2State)) {
      hoverRayPending = false;
      if (
        hoveredProp !== null ||
        hoveredJapanProp !== null ||
        hoveredCraneIndex !== null
      ) {
        clearHoverTarget();
      }
    } else if (hoverRayPending) {
      const now = performance.now();
      if (now - lastHoverRaycastMs >= HOVER_THROTTLE_MS) {
        hoverRayPending = false;
        lastHoverRaycastMs = now;
        const inspectingProp = v2State.inspectingProp ?? null;
        const isInterior = state.viewMode === 'interior';
        const cabinMaxDist =
          isInterior && inspectingProp === null ? INTERIOR_CLICK_MAX_DIST : Infinity;
        const japanMaxDist =
          isInterior && inspectingProp === null
            ? JAPAN_INTERIOR_CLICK_MAX_DIST
            : Infinity;
        const hit = raycastTargetAtPointer(
          pendingHoverClientX,
          pendingHoverClientY,
          cabinMaxDist,
          japanMaxDist,
          isInterior && inspectingProp === null,
        );
        setHoverTarget(
          hit.kind === 'cabin' ? hit.cabinProp : null,
          hit.kind === 'japan' ? hit.japanProp : null,
          hit.kind === 'crane' ? hit.craneIndex : null,
        );
      }
    }

    updateProximity(state.viewMode, v2State.inspectingProp ?? null);
    updateCraneCollection(state.viewMode);
    updateHighlights(safeDt, safeTime, state.reducedMotion);
    updateFloorRipple(safeDt, state.viewMode, state.reducedMotion);
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;

    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    domElement.removeEventListener('dblclick', onDoubleClick);
    window.removeEventListener('pointercancel', onPointerCancel);
    domElement.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('blur', onWindowBlur);
    window.removeEventListener('keydown', onKeyDown);
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', refreshDomRect);
    }
    domResizeObserver?.disconnect();
    domResizeObserver = null;

    floorRippleActive = false;
    floorRippleMesh.visible = false;
    floorRippleMesh.parent?.remove(floorRippleMesh);
    floorRippleGeom.dispose();
    floorRippleMat.dispose();

    domElement.style.cursor = '';
    hoveredProp = null;
    nearbyProp = null;
    hoveredJapanProp = null;
    hoveredCraneIndex = null;
    setNearbyJapanProp(null);

    // Restore original shared materials on meshes before disposing our isolated clones
    // (textures stay intact and owned by loadedCabin.dispose() / japanWorld.dispose()).
    for (let i = 0; i < originalMaterials.length; i += 1) {
      const rec = originalMaterials[i]!;
      rec.mesh.material = rec.material;
    }
    originalMaterials.length = 0;

    for (let i = 0; i < clonedMaterialsToDispose.length; i += 1) {
      clonedMaterialsToDispose[i]!.dispose();
    }
    clonedMaterialsToDispose.length = 0;
  };

  return {
    update,
    triggerProp,
    getHoveredProp: () => hoveredProp,
    getNearbyProp: () => nearbyProp,
    getNearbyJapanProp: () => nearbyJapanProp,
    triggerJapanProp,
    triggerNearby,
    dispose,
  };
}
