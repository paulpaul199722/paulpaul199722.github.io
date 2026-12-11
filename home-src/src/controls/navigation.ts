import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MeshBVH, SAH } from 'three-mesh-bvh';
import {
  CABIN_ARCHITECTURE,
  CABIN_AREAS_BY_ID,
  CABIN_PROPS_BY_NAME,
  CAMERA_PRESETS,
  WALK_CONSTRAINTS,
  resolveAreaAtPoint,
  type AreaId,
  type PropNodeName,
  type Vec3Tuple,
} from '../scene/cabinContract';
import type { LoadedCabin } from '../scene/cabinLoader';
import {
  JAPAN_WORLD_LAYOUT,
  JAPAN_ZONES_BY_ID,
  type JapanZoneId,
} from '../scene/japanContract';
import type { LoadedJapanWorld } from '../scene/japanWorld';
import { createPlayerAvatar } from '../scene/playerAvatar';
import type {
  CabinState,
  CabinStore,
  CameraPerspective,
  ViewMode,
} from '../state/cabinStore';

export interface NavigationExtras {
  readonly japanWorld?: LoadedJapanWorld | null;
  readonly onHop?: () => void;
}

export interface CabinNavigation {
  readonly avatarGroup: THREE.Group;
  update(dt: number): { cutawayFactor: number; isDragging: boolean };
  setViewMode(mode: ViewMode): void;
  setCameraPerspective(perspective: CameraPerspective): void;
  getCameraPerspective(): CameraPerspective;
  flyToArea(areaId: AreaId, enterInterior?: boolean): void;
  flyToJapanZone(zoneId: JapanZoneId, enterThirdPerson?: boolean): void;
  startGamePlay(): void;
  triggerHop(): void;
  isGrounded(): boolean;
  isSprinting(): boolean;
  enterCabin(areaId?: AreaId): void;
  exitToExterior(): void;
  focusProp(propName: PropNodeName): void;
  exitPropInspect(): void;
  startCinemaTour(): void;
  stopCinemaTour(): void;
  isCinemaTourActive(): boolean;
  isTransitioning(): boolean;
  moveToPoint(worldPoint: THREE.Vector3): void;
  setVirtualMove(strafeX: number, forwardY: number): void;
  getPlayerPose(): { position: [number, number, number]; yaw: number; pitch: number };
  getCutawayFactor(): number;
  dispose(): void;
}

interface V2NavigationStateExtras {
  readonly inspectingProp?: PropNodeName | null;
  readonly cinemaTourActive?: boolean;
}

interface V2NavigationStoreExtras {
  setInspectingProp?: (prop: PropNodeName | null) => void;
  setCinemaTourActive?: (active: boolean) => void;
}

type V2NavigationStatePatch = Partial<CabinState> & V2NavigationStateExtras;

function readV2NavState(state: CabinState): CabinState & V2NavigationStateExtras {
  return state as CabinState & V2NavigationStateExtras;
}

function patchStoreV2(store: CabinStore, patch: V2NavigationStatePatch): void {
  (store.setState as (updater: V2NavigationStatePatch) => void)(patch);
}

function setStoreInspectingProp(
  store: CabinStore,
  prop: PropNodeName | null,
  alsoFocusProp: boolean,
): void {
  const compat = store as CabinStore & V2NavigationStoreExtras;
  if (typeof compat.setInspectingProp === 'function') {
    compat.setInspectingProp(prop);
    if (alsoFocusProp && prop !== null && store.getState().focusedProp !== prop) {
      store.setState({ focusedProp: prop });
    }
    return;
  }
  if (alsoFocusProp && prop !== null) {
    patchStoreV2(store, { inspectingProp: prop, focusedProp: prop });
  } else {
    patchStoreV2(store, { inspectingProp: prop });
  }
}

function setStoreCinemaTourActive(store: CabinStore, active: boolean): void {
  const compat = store as CabinStore & V2NavigationStoreExtras;
  if (typeof compat.setCinemaTourActive === 'function') {
    compat.setCinemaTourActive(active);
    return;
  }
  patchStoreV2(store, { cinemaTourActive: active });
}

interface InteriorViewpoint {
  readonly position: Vec3Tuple;
  readonly target: Vec3Tuple;
  readonly floorY: number;
}

interface RoofFadeEntry {
  readonly material: THREE.Material;
  readonly origOpacity: number;
  readonly origTransparent: boolean;
  readonly origDepthWrite: boolean;
}

interface RoofSnowCapEntry {
  readonly node: THREE.Object3D;
  readonly baseY: number;
  readonly baseScale: THREE.Vector3;
}

interface BVHBundle {
  readonly geometry: THREE.BufferGeometry;
  readonly bvh: MeshBVH;
}

type TweenKind = 'exterior' | 'interior_fly' | 'interior_look' | 'prop_inspect';

interface InspectSavedState {
  readonly viewMode: ViewMode;
  readonly position: THREE.Vector3;
  readonly target: THREE.Vector3;
  readonly fov: number;
  readonly playerFootPos: THREE.Vector3;
  readonly smoothedEyeY: number;
  readonly yaw: number;
  readonly pitch: number;
  readonly activeAreaId: AreaId | null;
}

interface ActiveCameraTween {
  readonly kind: TweenKind;
  elapsed: number;
  readonly duration: number;
  readonly startPos: THREE.Vector3;
  readonly controlPos: THREE.Vector3 | null;
  readonly endPos: THREE.Vector3;
  readonly startTarget: THREE.Vector3;
  readonly endTarget: THREE.Vector3;
  readonly startFov: number;
  readonly endFov: number;
  readonly destFloorY: number;
  readonly destFootPos: THREE.Vector3;
  readonly destYaw: number;
  readonly destPitch: number;
}

// State 1 (Isometric hero framing pulled back ~18% so obsidian plinth never crops)
const ISO_HERO_POSITION: Vec3Tuple = [17.2, 13.3, 17.8];
const JAPAN_ISO_HERO_POSITION: Vec3Tuple = [21.5, 16.8, 22.8];
const ISO_HERO_TARGET: Vec3Tuple = CAMERA_PRESETS.isometric.target;
const ISO_HERO_FOV = CAMERA_PRESETS.isometric.fov;
const ISO_MIN_POLAR = 0.36;
const ISO_MAX_POLAR = 1.32;
const ISO_MIN_DISTANCE = 8.5;
const ISO_MAX_DISTANCE = 60.0;
const ORBIT_DAMPING_FACTOR = 0.065;
const ORBIT_ROTATE_SPEED = 0.72;
const ORBIT_ZOOM_SPEED = 0.85;
const MOBILE_ORBIT_ROTATE_SPEED = 0.64;
const MOBILE_ORBIT_ZOOM_SPEED = 0.72;

// Close-Up Prop Inspector Camera tuning
const PROP_INSPECT_TWEEN_DURATION = 0.65;
const PROP_INSPECT_EXIT_DURATION = 0.58;
const PROP_INSPECT_ROTATE_SPEED = 0.42;
const MOBILE_PROP_INSPECT_ROTATE_SPEED = 0.4;
const PROP_INSPECT_ZOOM_SPEED = 0.5;
const PROP_INSPECT_AZIMUTH_DELTA = 0.42;
const PROP_INSPECT_POLAR_DELTA = 0.28;
const PROP_INSPECT_MIN_DIST_RATIO = 0.78;
const PROP_INSPECT_MAX_DIST_RATIO = 1.28;
const PROP_INSPECT_PORTRAIT_FOV_BOOST = 9.5;

// 4-Season Architectural Cinema Tour (closed 32s Catmull-Rom orbit sweeping all 4 seasons)
const CINEMA_TOUR_DURATION_SEC = 32;
const CINEMA_TOUR_REDUCED_DURATION_SEC = 56;
const CINEMA_TOUR_BLEND_IN_SEC = 1.15;
const CINEMA_TOUR_REDUCED_BLEND_IN_SEC = 0.16;
const CINEMA_TOUR_PORTRAIT_DISTANCE_SCALE = 1.15;

// 8 tree-clear waypoints looping: Hero Front-Right (Autumn) -> East Garden & Edison String Lights (Winter)
// -> NW Terrace Hinoki Tub & Birch Canopy (Spring) -> High Cutaway Sweep over Atrium/Study/Loft (Summer -> Autumn)
const CINEMA_TOUR_CAMERA_WAYPOINTS: readonly Vec3Tuple[] = [
  [17.2, 13.3, 17.8],   // 0.00 Hero Front-Right Isometric (Autumn dusk)
  [13.8, 7.6, 14.5],    // 0.14 Low south-east glide toward front stone steps & deck glow
  [15.2, 7.2, 4.2],     // 0.28 East Garden & Edison String Lights (Winter snow + glowing windows)
  [10.5, 9.6, -12.8],   // 0.42 Northeast rim gliding clear above pine/birch crowns
  [-11.8, 9.2, -10.8],  // 0.54 NW Terrace Steaming Hinoki Tub & Birch Canopy (Spring sakura dusk)
  [-14.4, 12.2, 9.4],   // 0.68 West-SW sweep past chimney smoke & hearth bay
  [4.2, 18.6, 14.8],    // 0.80 High Cutaway Sweep showing Atrium Pendant, Study PC & Loft (Summer night)
  [14.8, 16.2, 16.4],   // 0.91 Smooth descent closing seamlessly back into Hero Front-Right (Autumn)
];

const CINEMA_TOUR_TARGET_WAYPOINTS: readonly Vec3Tuple[] = [
  [0.0, 1.8, 0.2],
  [0.6, 1.9, 1.4],
  [2.2, 2.0, -0.2],
  [-0.5, 3.0, -1.6],
  [-3.1, 3.5, -2.0],
  [-1.5, 2.3, 0.2],
  [0.2, 1.8, -0.4],
  [0.0, 1.8, 0.0],
];

// State 2 (Elevated 3/4 Roof Cutaway framing revealing all 5 furnished rooms & clearing top HUD)
const CUTAWAY_POSITION: Vec3Tuple = [14.6, 18.8, 15.2];
const CUTAWAY_TARGET: Vec3Tuple = [0.0, 1.65, -0.15];
const CUTAWAY_FOV = CAMERA_PRESETS.cutaway.fov;
const CUTAWAY_MIN_POLAR = 0.26;
const CUTAWAY_MAX_POLAR = 1.28;
const CUTAWAY_MIN_DISTANCE = 7.5;
const CUTAWAY_MAX_DISTANCE = 60.0;

// Portrait aspect-ratio adaptive FOV & hero pullback (camera.aspect < 0.80, e.g. 375x812 mobile)
const PORTRAIT_ASPECT_THRESHOLD = 0.8;
const PORTRAIT_ASPECT_FULL = 0.5;
const ISO_PORTRAIT_FOV = 43.5;
const ISO_PORTRAIT_DISTANCE_SCALE = 1.18;
const ISO_PORTRAIT_TARGET_Y_OFFSET = -0.65;
const CUTAWAY_PORTRAIT_FOV = 46;
const CUTAWAY_PORTRAIT_DISTANCE_SCALE = 1.12;
const INTERIOR_PORTRAIT_FOV = 74;

// State 3 (First-Person / Third-Person GTA walk-in & Japandi open-world parameters)
const EYE_HEIGHT = WALK_CONSTRAINTS.eyeHeight; // 1.62m
const PLAYER_RADIUS = WALK_CONSTRAINTS.playerRadius; // 0.34m
const WALK_SPEED = 2.85;
const SPRINT_SPEED = 4.2;
const VIRTUAL_SPRINT_RIM_THRESHOLD = 0.82;
const VIRTUAL_MOVE_WALK_CANCEL_THRESHOLD = 0.08;
const VIRTUAL_MOVE_DEADZONE = 0.01;
const KEY_TURN_SPEED = 1.85;
const STEP_UP_MAX = 0.48;
const STEP_DOWN_MAX = 1.6;
const HOP_INITIAL_VEL_Y = 4.6;
const HOP_GRAVITY = -16.5;
const HOP_CAMERA_DAMP = 0.45;
const GAME_PLAY_SPAWN_POS: Vec3Tuple = [-3.0, 0.0, 6.2];
const GAME_PLAY_SPAWN_TARGET: Vec3Tuple = [-4.2, 1.8, 12.2];
const WAIST_OFFSET_Y = 0.55;
const CHEST_OFFSET_Y = 1.25;
const MAX_PITCH_RAD = THREE.MathUtils.degToRad(62);
const POINTER_DRAG_THRESHOLD_PX = 4;
const MOUSE_LOOK_SENSITIVITY = 0.0032;
const TOUCH_LOOK_SENSITIVITY = 0.0044;
const TOUCH_INERTIA_DECAY = 7.5;
const TOUCH_INERTIA_STOP_EPS = 0.02;
const TOUCH_INERTIA_RECENT_MOVE_MS = 90;
const TOUCH_INERTIA_MAX_YAW_VEL = 5.5;
const TOUCH_INERTIA_MAX_PITCH_VEL = 3.2;
const MAX_SUBSTEP_DIST = 0.12;
const MAX_SUBSTEPS = 6;
const COLLISION_ITERATIONS = 4;
const WALKABLE_NORMAL_MIN_Y = 0.55;
const ROOF_LIFT_Y = CABIN_ARCHITECTURE.roof.cutawayLiftY; // 4.8m
const INTERIOR_FOV = CAMERA_PRESETS.interiorSpawn.fov; // 62 deg

// Third-Person GTA over-the-shoulder spring-arm parameters
const TP_DEFAULT_ARM_DIST = 2.15;
const TP_PORTRAIT_ARM_DIST = 2.35;
const TP_MIN_ARM_DIST = 1.2;
const TP_MAX_ARM_DIST = 3.35;
const TP_WHEEL_ZOOM_STEP = 0.0018;
const TP_PIVOT_HEIGHT = 1.44;
const TP_SHOULDER_OFFSET_DESKTOP = 0.22;
const TP_SHOULDER_OFFSET_PORTRAIT = 0.12;
const TP_WALL_MARGIN = 0.22;
const TP_PULL_IN_LAMBDA = 30.0;
const TP_SPRING_OUT_LAMBDA = 6.5;
const TP_MIN_PITCH_RAD = THREE.MathUtils.degToRad(-46);
const TP_MAX_PITCH_RAD = THREE.MathUtils.degToRad(26);
const TP_ENTRY_PITCH_BIAS = -0.14;
const TP_FADE_START_DIST = 0.82;
const TP_FADE_END_DIST = 0.66;
const TP_FLOOR_MIN_CLEARANCE = 0.36;
const TP_GROUND_CEILING_CLEARANCE = 0.20;
const TP_ROOF_CLEARANCE = 0.28;
const TP_LOOK_AHEAD_DIST = 4.5;
const TP_AVATAR_TURN_LAMBDA = 12.0;

// Verified collision-free interior viewpoints (>0.54m clearance from all walls/furniture)
const INTERIOR_VIEWPOINTS: Readonly<Record<AreaId, InteriorViewpoint>> = {
  living: {
    position: CAMERA_PRESETS.interiorSpawn.spawnPosition,
    target: CAMERA_PRESETS.interiorSpawn.spawnTarget,
    floorY: CABIN_ARCHITECTURE.groundFloorY,
  },
  study: {
    position: [1.45, CABIN_ARCHITECTURE.groundFloorY + EYE_HEIGHT, -1.55],
    target: [3.82, 1.42, -1.42],
    floorY: CABIN_ARCHITECTURE.groundFloorY,
  },
  wellness: {
    position: [1.55, CABIN_ARCHITECTURE.groundFloorY + EYE_HEIGHT, 1.32],
    target: [3.15, 1.08, 1.05],
    floorY: CABIN_ARCHITECTURE.groundFloorY,
  },
  loft: {
    position: [0.55, CABIN_ARCHITECTURE.loftFloorY + EYE_HEIGHT, -2.2],
    target: [2.4, 4.25, -1.6],
    floorY: CABIN_ARCHITECTURE.loftFloorY,
  },
  deck: {
    position: [0.25, CABIN_ARCHITECTURE.floors.deckFront.topY + EYE_HEIGHT, 3.85],
    target: [-0.8, 2.0, 1.5],
    floorY: CABIN_ARCHITECTURE.floors.deckFront.topY,
  },
};

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function smoothstepRange(edge0: number, edge1: number, x: number): number {
  return smoothstep01((x - edge0) / (edge1 - edge0));
}

function computeVirtualMoveSpeed(mag: number): number {
  const clampedMag = Math.min(1, mag);
  if (clampedMag <= VIRTUAL_SPRINT_RIM_THRESHOLD) {
    return (clampedMag / VIRTUAL_SPRINT_RIM_THRESHOLD) * WALK_SPEED;
  }
  const sprintT = smoothstepRange(VIRTUAL_SPRINT_RIM_THRESHOLD, 1.0, clampedMag);
  return THREE.MathUtils.lerp(WALK_SPEED, SPRINT_SPEED, sprintT);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function normalizeAngle(rad: number): number {
  let a = (rad + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

function shortestAngleDelta(from: number, to: number): number {
  return normalizeAngle(to - from);
}

function yawPitchFromDirection(dx: number, dy: number, dz: number): { yaw: number; pitch: number } {
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-6) {
    return { yaw: Math.PI, pitch: 0 };
  }
  const yaw = Math.atan2(dx, dz);
  const pitch = clamp(Math.asin(clamp(dy / len, -1, 1)), -MAX_PITCH_RAD, MAX_PITCH_RAD);
  return { yaw, pitch };
}

function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return false;
}

function isCoarsePointerDevice(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches
  );
}

function getMeshMaterials(material: THREE.Material | THREE.Material[]): THREE.Material[] {
  return Array.isArray(material) ? material : [material];
}

/**
 * Extracts world-space triangles from an array of meshes (handling quantized glTF
 * node transforms & negative determinant winding) and builds a single `MeshBVH`.
 */
function buildWorldBVHFromMeshes(
  meshes: readonly THREE.Mesh[],
  skipTriangle?: (
    mesh: THREE.Mesh,
    v0: THREE.Vector3,
    v1: THREE.Vector3,
    v2: THREE.Vector3,
  ) => boolean,
): BVHBundle | null {
  let totalTriangles = 0;
  for (let i = 0; i < meshes.length; i++) {
    const geom = meshes[i]!.geometry;
    const pos = geom.getAttribute('position');
    if (!pos) continue;
    const index = geom.getIndex();
    totalTriangles += index ? Math.floor(index.count / 3) : Math.floor(pos.count / 3);
  }
  if (totalTriangles === 0) return null;

  const positions = new Float32Array(totalTriangles * 9);
  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  let writeOffset = 0;

  for (let m = 0; m < meshes.length; m++) {
    const mesh = meshes[m]!;
    const geom = mesh.geometry;
    const pos = geom.getAttribute('position');
    if (!pos) continue;

    mesh.updateWorldMatrix(true, false);
    const mat = mesh.matrixWorld;
    const flipWinding = mat.determinant() < 0;
    const index = geom.getIndex();

    if (index) {
      const triCount = Math.floor(index.count / 3);
      for (let t = 0; t < triCount; t++) {
        const i0 = index.getX(t * 3);
        const i1 = index.getX(t * 3 + (flipWinding ? 2 : 1));
        const i2 = index.getX(t * 3 + (flipWinding ? 1 : 2));
        v0.fromBufferAttribute(pos, i0).applyMatrix4(mat);
        v1.fromBufferAttribute(pos, i1).applyMatrix4(mat);
        v2.fromBufferAttribute(pos, i2).applyMatrix4(mat);
        if (skipTriangle && skipTriangle(mesh, v0, v1, v2)) {
          continue;
        }
        positions[writeOffset++] = v0.x;
        positions[writeOffset++] = v0.y;
        positions[writeOffset++] = v0.z;
        positions[writeOffset++] = v1.x;
        positions[writeOffset++] = v1.y;
        positions[writeOffset++] = v1.z;
        positions[writeOffset++] = v2.x;
        positions[writeOffset++] = v2.y;
        positions[writeOffset++] = v2.z;
      }
    } else {
      const triCount = Math.floor(pos.count / 3);
      for (let t = 0; t < triCount; t++) {
        const i0 = t * 3;
        const i1 = t * 3 + (flipWinding ? 2 : 1);
        const i2 = t * 3 + (flipWinding ? 1 : 2);
        v0.fromBufferAttribute(pos, i0).applyMatrix4(mat);
        v1.fromBufferAttribute(pos, i1).applyMatrix4(mat);
        v2.fromBufferAttribute(pos, i2).applyMatrix4(mat);
        if (skipTriangle && skipTriangle(mesh, v0, v1, v2)) {
          continue;
        }
        positions[writeOffset++] = v0.x;
        positions[writeOffset++] = v0.y;
        positions[writeOffset++] = v0.z;
        positions[writeOffset++] = v1.x;
        positions[writeOffset++] = v1.y;
        positions[writeOffset++] = v1.z;
        positions[writeOffset++] = v2.x;
        positions[writeOffset++] = v2.y;
        positions[writeOffset++] = v2.z;
      }
    }
  }

  if (writeOffset === 0) return null;
  const finalPositions =
    writeOffset === positions.length ? positions : positions.slice(0, writeOffset);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(finalPositions, 3));
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  const bvh = new MeshBVH(geometry, {
    strategy: SAH,
    maxDepth: 24,
    targetLeafSize: 8,
  });

  return { geometry, bvh };
}

/**
 * Isolates non-emissive `Roof_Detachable` materials shared with `Cabin_Static` while
 * explicitly preserving `seasonMaterials.ts` `onBeforeCompile` / `customProgramCacheKey`
 * shader hooks so cutaway opacity fading never leaks onto cabin walls.
 */
function prepareRoofCutawayTargets(loadedCabin: LoadedCabin): {
  fadeEntries: RoofFadeEntry[];
  emissiveMeshes: THREE.Mesh[];
  ownedClones: THREE.Material[];
  snowCaps: RoofSnowCapEntry[];
} {
  const roofGroup = loadedCabin.groups.Roof_Detachable;
  const emissiveSet = new Set<THREE.Mesh>(loadedCabin.emissiveMeshes);

  const externalMaterials = new Set<THREE.Material>();
  loadedCabin.root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (cur === roofGroup) return;
      cur = cur.parent;
    }
    for (const mat of getMeshMaterials(obj.material)) {
      externalMaterials.add(mat);
    }
  });

  const clonedBySource = new Map<THREE.Material, THREE.Material>();
  const trackedFadeMats = new Set<THREE.Material>();
  const fadeEntries: RoofFadeEntry[] = [];
  const emissiveMeshes: THREE.Mesh[] = [];
  const ownedClones: THREE.Material[] = [];

  const isolateIfShared = (mat: THREE.Material): THREE.Material => {
    if (!externalMaterials.has(mat)) {
      return mat;
    }
    const existing = clonedBySource.get(mat);
    if (existing) return existing;
    const cloned = mat.clone();
    // Material.clone() does NOT copy custom shader hooks; preserve seasonMaterials patch verbatim.
    cloned.onBeforeCompile = mat.onBeforeCompile;
    cloned.customProgramCacheKey = mat.customProgramCacheKey;
    cloned.userData = { ...mat.userData };
    cloned.name = `${mat.name || 'RoofMat'}__cutaway`;
    clonedBySource.set(mat, cloned);
    ownedClones.push(cloned);
    return cloned;
  };

  roofGroup.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (emissiveSet.has(obj)) {
      emissiveMeshes.push(obj);
      return;
    }

    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map(isolateIfShared);
    } else if (obj.material) {
      obj.material = isolateIfShared(obj.material);
    }

    for (const mat of getMeshMaterials(obj.material)) {
      if (!trackedFadeMats.has(mat)) {
        trackedFadeMats.add(mat);
        fadeEntries.push({
          material: mat,
          origOpacity: mat.opacity,
          origTransparent: mat.transparent,
          origDepthWrite: mat.depthWrite,
        });
      }
    }
  });

  // Also lift & hide roof snow caps in lockstep during winter cutaway.
  const snowCaps: RoofSnowCapEntry[] = [];
  const snowGroup = loadedCabin.groups.Snow_Overlay;
  if (snowGroup) {
    snowGroup.traverse((obj) => {
      if (obj.name === 'Snow_Cap_Roof_Main' || obj.name === 'Snow_Cap_Roof_Wellness') {
        snowCaps.push({
          node: obj,
          baseY: obj.position.y,
          baseScale: obj.scale.clone(),
        });
      }
    });
  }

  return { fadeEntries, emissiveMeshes, ownedClones, snowCaps };
}

export function createCabinNavigation(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
  loadedCabin: LoadedCabin,
  store: CabinStore,
  extras?: NavigationExtras,
): CabinNavigation {
  let disposed = false;
  let syncingStore = false;
  const japanWorld = extras?.japanWorld ?? null;
  const hasJapanWorld = japanWorld !== null;

  // -------------------------------------------------------------------------
  // 1. Build Unified World-Space `three-mesh-bvh` Colliders (`Col_Walkable` + `japanWorld`)
  // -------------------------------------------------------------------------
  loadedCabin.root.updateMatrixWorld(true);
  const floorMeshes: THREE.Mesh[] = [];
  const blockerMeshes: THREE.Mesh[] = [];

  const colGroup = loadedCabin.groups.Col_Walkable;
  colGroup.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const lowerName = `${obj.parent?.name ?? ''} ${obj.name}`.toLowerCase();
    if (
      obj.name === 'Col_Floors_And_Ramps' ||
      lowerName.includes('col_floors') ||
      lowerName.includes('floor') ||
      lowerName.includes('ramp')
    ) {
      floorMeshes.push(obj);
    } else {
      blockerMeshes.push(obj);
    }
  });

  if (japanWorld) {
    japanWorld.root.updateMatrixWorld(true);
    for (let i = 0; i < japanWorld.floorColliderMeshes.length; i++) {
      floorMeshes.push(japanWorld.floorColliderMeshes[i]!);
    }
    for (let i = 0; i < japanWorld.blockerColliderMeshes.length; i++) {
      blockerMeshes.push(japanWorld.blockerColliderMeshes[i]!);
    }
  }

  // When the 36m×34m Japanese Sanctuary surrounds the cabin, strip ONLY the 4 legacy
  // single-cabin perimeter guard walls (`Col_Plinth_North/South/West/East` baked at
  // |X|>=7.5 or |Z|>=7.0 inside `Col_Guardrails_And_Bounds`) so the player crosses
  // the ±8.0 / ±7.5 curb seamlessly while ALL interior balustrades & rails stay intact.
  const skipLegacyCabinPlinthBounds = hasJapanWorld
    ? (
        mesh: THREE.Mesh,
        v0: THREE.Vector3,
        v1: THREE.Vector3,
        v2: THREE.Vector3,
      ): boolean => {
        const lowerName = `${mesh.parent?.name ?? ''} ${mesh.name}`.toLowerCase();
        if (!lowerName.includes('guardrails_and_bounds')) return false;
        const minAbsX = Math.min(Math.abs(v0.x), Math.abs(v1.x), Math.abs(v2.x));
        const minAbsZ = Math.min(Math.abs(v0.z), Math.abs(v1.z), Math.abs(v2.z));
        return minAbsX >= 7.45 || minAbsZ >= 6.95;
      }
    : undefined;

  const floorBVHBundle = buildWorldBVHFromMeshes(floorMeshes);
  const blockerBVHBundle = buildWorldBVHFromMeshes(
    blockerMeshes,
    skipLegacyCabinPlinthBounds,
  );

  // Horizontal walk clamp bounds: expanded 36m×34m estate when `japanWorld` is loaded
  // (already inset 0.4m inside `Col_Japan_Perimeter_Walls`), else legacy cabin plinth.
  const walkClampBounds = hasJapanWorld
    ? {
        minX: JAPAN_WORLD_LAYOUT.walkConstraints.expandedWalkBoundsXZ.minX,
        maxX: JAPAN_WORLD_LAYOUT.walkConstraints.expandedWalkBoundsXZ.maxX,
        minZ: JAPAN_WORLD_LAYOUT.walkConstraints.expandedWalkBoundsXZ.minZ,
        maxZ: JAPAN_WORLD_LAYOUT.walkConstraints.expandedWalkBoundsXZ.maxZ,
      }
    : {
        minX: WALK_CONSTRAINTS.plinthWalkBoundsXZ.minX + PLAYER_RADIUS,
        maxX: WALK_CONSTRAINTS.plinthWalkBoundsXZ.maxX - PLAYER_RADIUS,
        minZ: WALK_CONSTRAINTS.plinthWalkBoundsXZ.minZ + PLAYER_RADIUS,
        maxZ: WALK_CONSTRAINTS.plinthWalkBoundsXZ.maxZ - PLAYER_RADIUS,
      };

  // Collect solid swinging door leaf meshes so the 3P spring-arm never sits behind an open/closed door.
  const doorOccluderMeshes: THREE.Mesh[] = [];
  const frontDoorObj = loadedCabin.props.Prop_Front_Door;
  if (frontDoorObj) {
    frontDoorObj.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const mats = getMeshMaterials(obj.material);
      const isTransparentGlass =
        /glass/i.test(obj.name) ||
        mats.some((m) => m.transparent && m.opacity < 0.65);
      if (!isTransparentGlass) {
        doorOccluderMeshes.push(obj);
      }
    });
  }
  const scratchDoorRaycaster = new THREE.Raycaster();
  const scratchDoorHits: THREE.Intersection[] = [];

  // -------------------------------------------------------------------------
  // 2. Prepare `Roof_Detachable` Cutaway Targets
  // -------------------------------------------------------------------------
  const roofGroup = loadedCabin.groups.Roof_Detachable;
  const roofBaseY = roofGroup.position.y;
  const roofTargets = prepareRoofCutawayTargets(loadedCabin);

  // -------------------------------------------------------------------------
  // 3. Configure Clamped Damped `OrbitControls`
  // -------------------------------------------------------------------------
  let lastPointerWasTouch = false;
  const useTouchOrbitTuning = (): boolean =>
    lastPointerWasTouch || isCoarsePointerDevice();

  const applyOrbitSpeeds = (isPropInspect: boolean): void => {
    const touchOrbit = useTouchOrbitTuning();
    if (isPropInspect) {
      controls.rotateSpeed = touchOrbit
        ? MOBILE_PROP_INSPECT_ROTATE_SPEED
        : PROP_INSPECT_ROTATE_SPEED;
      controls.zoomSpeed = touchOrbit
        ? Math.min(PROP_INSPECT_ZOOM_SPEED, MOBILE_ORBIT_ZOOM_SPEED)
        : PROP_INSPECT_ZOOM_SPEED;
    } else {
      controls.rotateSpeed = touchOrbit ? MOBILE_ORBIT_ROTATE_SPEED : ORBIT_ROTATE_SPEED;
      controls.zoomSpeed = touchOrbit ? MOBILE_ORBIT_ZOOM_SPEED : ORBIT_ZOOM_SPEED;
    }
  };

  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = ORBIT_DAMPING_FACTOR;
  controls.enablePan = false;
  applyOrbitSpeeds(false);
  controls.minPolarAngle = ISO_MIN_POLAR;
  controls.maxPolarAngle = ISO_MAX_POLAR;
  controls.minDistance = ISO_MIN_DISTANCE;
  controls.maxDistance = ISO_MAX_DISTANCE;
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;

  const applyOrbitClampsForMode = (mode: ViewMode): void => {
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    applyOrbitSpeeds(false);
    if (mode === 'cutaway') {
      controls.minPolarAngle = CUTAWAY_MIN_POLAR;
      controls.maxPolarAngle = CUTAWAY_MAX_POLAR;
      controls.minDistance = CUTAWAY_MIN_DISTANCE;
      controls.maxDistance = CUTAWAY_MAX_DISTANCE;
    } else {
      controls.minPolarAngle = ISO_MIN_POLAR;
      controls.maxPolarAngle = ISO_MAX_POLAR;
      controls.minDistance = ISO_MIN_DISTANCE;
      controls.maxDistance = ISO_MAX_DISTANCE;
    }
  };

  const applyOrbitClampsForPropInspect = (
    posePos: THREE.Vector3,
    poseTarget: THREE.Vector3,
  ): void => {
    scratchTourOffset.subVectors(posePos, poseTarget);
    scratchInspectSpherical.setFromVector3(scratchTourOffset);
    const baseDist = Math.max(0.65, scratchInspectSpherical.radius);
    controls.minDistance = Math.max(0.55, baseDist * PROP_INSPECT_MIN_DIST_RATIO);
    controls.maxDistance = baseDist * PROP_INSPECT_MAX_DIST_RATIO;
    controls.minPolarAngle = clamp(
      scratchInspectSpherical.phi - PROP_INSPECT_POLAR_DELTA,
      0.22,
      Math.PI - 0.22,
    );
    controls.maxPolarAngle = clamp(
      scratchInspectSpherical.phi + PROP_INSPECT_POLAR_DELTA,
      0.22,
      Math.PI - 0.22,
    );
    controls.minAzimuthAngle = scratchInspectSpherical.theta - PROP_INSPECT_AZIMUTH_DELTA;
    controls.maxAzimuthAngle = scratchInspectSpherical.theta + PROP_INSPECT_AZIMUTH_DELTA;
    applyOrbitSpeeds(true);
  };

  /**
   * Flushes any residual OrbitControls spherical damping delta without moving the camera.
   */
  const flushOrbitMomentum = (): void => {
    const savedPos = scratchVecA.copy(camera.position);
    const savedTarget = scratchVecB.copy(controls.target);
    const prevDamping = controls.enableDamping;
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = prevDamping;
    camera.position.copy(savedPos);
    controls.target.copy(savedTarget);
    camera.lookAt(savedTarget);
  };

  // -------------------------------------------------------------------------
  // 4. Pre-allocated Scratch Math Objects (Zero Per-Frame Heap Allocations)
  // -------------------------------------------------------------------------
  const scratchVecA = new THREE.Vector3();
  const scratchVecB = new THREE.Vector3();
  const scratchLookTarget = new THREE.Vector3();
  const scratchSphereCenter = new THREE.Vector3();
  const scratchClosestPt = new THREE.Vector3();
  const scratchTriNormal = new THREE.Vector3();
  const scratchDelta = new THREE.Vector3();
  const scratchSphereBox = new THREE.Box3();
  const scratchDownRay = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
  const scratchCamRay = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, 0, -1));
  const scratchPivot = new THREE.Vector3();
  const scratchShoulder = new THREE.Vector3();
  const scratchBackDir = new THREE.Vector3();
  const scratchForwardDir = new THREE.Vector3();
  const scratchRightDir = new THREE.Vector3();
  const scratchTpCamPos = new THREE.Vector3();
  const scratchTpLookTarget = new THREE.Vector3();
  const scratchDir = new THREE.Vector3();
  const scratchTourPos = new THREE.Vector3();
  const scratchTourTarget = new THREE.Vector3();
  const scratchTourOffset = new THREE.Vector3();
  const scratchInspectSpherical = new THREE.Spherical();

  // Closed centripetal Catmull-Rom splines for the 4-Season Architectural Cinema Tour
  const cinemaTourCamCurve = new THREE.CatmullRomCurve3(
    CINEMA_TOUR_CAMERA_WAYPOINTS.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    true,
    'centripetal',
  );
  const cinemaTourTargetCurve = new THREE.CatmullRomCurve3(
    CINEMA_TOUR_TARGET_WAYPOINTS.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    true,
    'centripetal',
  );

  // -------------------------------------------------------------------------
  // 5. Navigation State
  // -------------------------------------------------------------------------
  let currentMode: ViewMode = store.getState().viewMode;
  let cutawayFactor = currentMode === 'cutaway' ? 1 : 0;
  let lastAppliedCutaway = -1;

  // Close-Up Prop Inspector state
  let inspectedProp: PropNodeName | null = null;
  let inspectSavedState: InspectSavedState | null = null;
  let inspectedBaseFov = 42;

  // 4-Season Architectural Cinema Tour state
  let cinemaTourActive = false;
  let tourElapsed = 0;
  let tourStartSeason = store.getState().seasonValue;
  let tourBlendElapsed = 0;
  let tourBlendDuration = CINEMA_TOUR_BLEND_IN_SEC;
  let tourCutawayTarget = 0;
  const tourEntryPos = new THREE.Vector3();
  const tourEntryTarget = new THREE.Vector3();
  let tourEntryFov = ISO_HERO_FOV;

  // Interior player state (supports Third-Person GTA default & First-Person toggle)
  const avatar = createPlayerAvatar();
  let cameraPerspective: CameraPerspective =
    store.getState().cameraPerspective === 'first' ? 'first' : 'third';
  let desiredArmDistOffset = 0;
  let currentArmDist = TP_DEFAULT_ARM_DIST;
  const initSpawn = INTERIOR_VIEWPOINTS.living;
  const initLook = yawPitchFromDirection(
    initSpawn.target[0] - initSpawn.position[0],
    initSpawn.target[1] - initSpawn.position[1],
    initSpawn.target[2] - initSpawn.position[2],
  );
  const playerFootPos = new THREE.Vector3(
    initSpawn.position[0],
    initSpawn.floorY,
    initSpawn.position[2],
  );
  let smoothedEyeY = initSpawn.floorY + EYE_HEIGHT;
  let yaw = initLook.yaw;
  let avatarYaw = initLook.yaw;
  let pitch =
    cameraPerspective === 'third'
      ? clamp(initLook.pitch + TP_ENTRY_PITCH_BIAS, TP_MIN_PITCH_RAD, TP_MAX_PITCH_RAD)
      : initLook.pitch;
  let targetYaw = yaw;
  let targetPitch = pitch;
  const velocityXZ = new THREE.Vector2(0, 0);

  // Joyful hop/jump & sprint state
  let hopOffsetY = 0;
  let hopVelY = 0;
  let isGroundedFlag = true;
  let sprintingNow = false;

  const resetHopState = (): void => {
    hopOffsetY = 0;
    hopVelY = 0;
    isGroundedFlag = true;
  };

  // Tap-to-move auto-walk state
  let walkTarget: THREE.Vector3 | null = null;
  let stuckWindowElapsed = 0;
  const stuckAnchorXZ = new THREE.Vector2(0, 0);

  // Active camera tween state
  let activeTween: ActiveCameraTween | null = null;

  // Input state
  const keysDown = new Set<string>();
  const activeCanvasTouchIds = new Set<number>();
  let activePointerId: number | null = null;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let pointerLastX = 0;
  let pointerLastY = 0;
  let pointerMovedPastThreshold = false;
  let isDragging = false;
  let bodyDragClassActive = false;

  // Virtual thumb joystick state (strafeX: +1 right, forwardY: +1 forward)
  let virtualMoveX = 0;
  let virtualMoveY = 0;

  // Silky iOS-style touch look deceleration inertia state (rad/s)
  let touchVelYaw = 0;
  let touchVelPitch = 0;
  let touchSampledVelYaw = 0;
  let touchSampledVelPitch = 0;
  let lastTouchMoveMs = 0;

  const resetVirtualMove = (): void => {
    virtualMoveX = 0;
    virtualMoveY = 0;
  };

  const resetTouchLookInertia = (): void => {
    touchVelYaw = 0;
    touchVelPitch = 0;
    touchSampledVelYaw = 0;
    touchSampledVelPitch = 0;
    lastTouchMoveMs = 0;
  };

  // Live store sync throttling state
  let storeSyncAccumulator = 0;
  const lastSyncedPos: [number, number, number] = [
    initSpawn.position[0],
    initSpawn.position[1],
    initSpawn.position[2],
  ];
  let lastSyncedYaw = yaw;
  let lastSyncedArea: AreaId | null = store.getState().activeAreaId;

  const setDraggingState = (active: boolean): void => {
    isDragging = active;
    if (bodyDragClassActive !== active) {
      bodyDragClassActive = active;
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.toggle('is-dragging', active);
      }
    }
  };

  const applyRoofCutawayVisuals = (factor: number): void => {
    const clamped = clamp01(factor);
    if (Math.abs(clamped - lastAppliedCutaway) < 1e-5) return;
    lastAppliedCutaway = clamped;

    const liftEase = smoothstep01(clamped);
    const liftY = liftEase * ROOF_LIFT_Y;
    roofGroup.position.y = roofBaseY + liftY;

    const roofVisible = clamped < 0.96;
    roofGroup.visible = roofVisible;

    const opacityFactor = clamp01(1 - smoothstepRange(0.12, 0.95, clamped));
    const isFading = clamped > 0.001 && roofVisible;

    for (let i = 0; i < roofTargets.fadeEntries.length; i++) {
      const entry = roofTargets.fadeEntries[i]!;
      const mat = entry.material;
      if (!isFading) {
        mat.opacity = entry.origOpacity;
        if (mat.transparent !== entry.origTransparent) {
          mat.transparent = entry.origTransparent;
          mat.needsUpdate = true;
        }
        mat.depthWrite = entry.origDepthWrite;
      } else {
        const nextOpacity = entry.origOpacity * opacityFactor;
        mat.opacity = nextOpacity;
        if (!mat.transparent) {
          mat.transparent = true;
          mat.needsUpdate = true;
        }
        mat.depthWrite = nextOpacity > 0.65;
      }
    }

    const emissivesVisible = clamped < 0.42;
    for (let i = 0; i < roofTargets.emissiveMeshes.length; i++) {
      roofTargets.emissiveMeshes[i]!.visible = emissivesVisible;
    }

    const snowScaleFactor =
      clamped <= 0.001
        ? 1
        : clamped >= 0.94
          ? 0.0001
          : Math.max(0.0001, 1 - smoothstepRange(0.2, 0.94, clamped));
    for (let i = 0; i < roofTargets.snowCaps.length; i++) {
      const cap = roofTargets.snowCaps[i]!;
      cap.node.position.y = cap.baseY + liftY;
      if (snowScaleFactor === 1) {
        cap.node.scale.copy(cap.baseScale);
      } else {
        cap.node.scale.copy(cap.baseScale).multiplyScalar(snowScaleFactor);
      }
    }
  };

  // -------------------------------------------------------------------------
  // 6. BVH Floor Grounding & Horizontal Sliding Collision
  // -------------------------------------------------------------------------
  const sampleFloorHeight = (x: number, refFootY: number, z: number): number | null => {
    if (!floorBVHBundle) return refFootY;

    const rayStartY = refFootY + STEP_UP_MAX;
    scratchDownRay.origin.set(x, rayStartY, z);
    scratchDownRay.direction.set(0, -1, 0);

    const maxCast = STEP_UP_MAX + 6.0;
    const hits = floorBVHBundle.bvh.raycast(scratchDownRay, THREE.FrontSide, 0, maxCast);

    let bestY = -Infinity;
    for (let i = 0; i < hits.length; i++) {
      const hit = hits[i]!;
      const ny = hit.face ? hit.face.normal.y : 1;
      if (ny < WALKABLE_NORMAL_MIN_Y) continue;
      const py = hit.point.y;
      if (py <= rayStartY + 1e-3 && py > bestY) {
        bestY = py;
      }
    }

    if (bestY > -Infinity) {
      return bestY;
    }

    // Fallback to DoubleSide in case a triangle has inverted winding
    const doubleHits = floorBVHBundle.bvh.raycast(scratchDownRay, THREE.DoubleSide, 0, maxCast);
    for (let i = 0; i < doubleHits.length; i++) {
      const hit = doubleHits[i]!;
      const ny = hit.face ? Math.abs(hit.face.normal.y) : 1;
      if (ny < WALKABLE_NORMAL_MIN_Y) continue;
      const py = hit.point.y;
      if (py <= rayStartY + 1e-3 && py > bestY) {
        bestY = py;
      }
    }

    return bestY > -Infinity ? bestY : null;
  };

  /**
   * Pushes `(pos.x, pos.z)` horizontally out of any intersecting triangle in `bvh`
   * for a test sphere at `(pos.x, testY, pos.z)` with radius `PLAYER_RADIUS`.
   */
  const pushSphereOutHorizontally = (
    bvh: MeshBVH,
    pos: THREE.Vector3,
    testY: number,
    skipWalkableAndLow: boolean,
    stepCeilingY: number,
  ): void => {
    const r = PLAYER_RADIUS;
    const rSq = r * r;
    scratchSphereCenter.set(pos.x, testY, pos.z);
    scratchSphereBox.min.set(pos.x - r, testY - r, pos.z - r);
    scratchSphereBox.max.set(pos.x + r, testY + r, pos.z + r);

    bvh.shapecast({
      intersectsBounds: (box) => box.intersectsBox(scratchSphereBox),
      intersectsTriangle: (tri) => {
        if (skipWalkableAndLow) {
          const maxTriY = Math.max(tri.a.y, tri.b.y, tri.c.y);
          if (maxTriY <= stepCeilingY) return false;
          tri.getNormal(scratchTriNormal);
          if (scratchTriNormal.y >= WALKABLE_NORMAL_MIN_Y) return false;
        }

        tri.closestPointToPoint(scratchSphereCenter, scratchClosestPt);
        scratchDelta.subVectors(scratchSphereCenter, scratchClosestPt);
        const distSq = scratchDelta.lengthSq();
        if (distSq >= rSq) return false;

        const dy = scratchDelta.y;
        const requiredHorizSq = rSq - dy * dy;
        if (requiredHorizSq <= 1e-8) return false;
        const requiredHoriz = Math.sqrt(requiredHorizSq);

        let hx = scratchDelta.x;
        let hz = scratchDelta.z;
        const horizDist = Math.hypot(hx, hz);

        if (horizDist > 1e-5) {
          const push = requiredHoriz - horizDist;
          if (push > 0) {
            const inv = 1 / horizDist;
            pos.x += hx * inv * push;
            pos.z += hz * inv * push;
            scratchSphereCenter.x = pos.x;
            scratchSphereCenter.z = pos.z;
            scratchSphereBox.min.x = pos.x - r;
            scratchSphereBox.max.x = pos.x + r;
            scratchSphereBox.min.z = pos.z - r;
            scratchSphereBox.max.z = pos.z + r;
          }
        } else {
          // Center lies almost vertically above/inside triangle: push along horizontal face normal.
          tri.getNormal(scratchTriNormal);
          hx = scratchTriNormal.x;
          hz = scratchTriNormal.z;
          const nHoriz = Math.hypot(hx, hz);
          if (nHoriz > 0.15) {
            const push = requiredHoriz;
            pos.x += (hx / nHoriz) * push;
            pos.z += (hz / nHoriz) * push;
            scratchSphereCenter.x = pos.x;
            scratchSphereCenter.z = pos.z;
            scratchSphereBox.min.x = pos.x - r;
            scratchSphereBox.max.x = pos.x + r;
            scratchSphereBox.min.z = pos.z - r;
            scratchSphereBox.max.z = pos.z + r;
          }
        }
        return false;
      },
    });
  };

  const resolvePlayerMoveXZ = (deltaX: number, deltaZ: number): void => {
    const totalDist = Math.hypot(deltaX, deltaZ);
    if (totalDist < 1e-7) return;

    const substeps = clamp(Math.ceil(totalDist / MAX_SUBSTEP_DIST), 1, MAX_SUBSTEPS);
    const stepX = deltaX / substeps;
    const stepZ = deltaZ / substeps;

    const minX = walkClampBounds.minX;
    const maxX = walkClampBounds.maxX;
    const minZ = walkClampBounds.minZ;
    const maxZ = walkClampBounds.maxZ;

    for (let s = 0; s < substeps; s++) {
      const prevX = playerFootPos.x;
      const prevY = playerFootPos.y;
      const prevZ = playerFootPos.z;

      playerFootPos.x = clamp(playerFootPos.x + stepX, minX, maxX);
      playerFootPos.z = clamp(playerFootPos.z + stepZ, minZ, maxZ);

      const stepCeilingY = prevY + STEP_UP_MAX;

      for (let iter = 0; iter < COLLISION_ITERATIONS; iter++) {
        if (blockerBVHBundle) {
          pushSphereOutHorizontally(
            blockerBVHBundle.bvh,
            playerFootPos,
            prevY + WAIST_OFFSET_Y,
            false,
            stepCeilingY,
          );
          pushSphereOutHorizontally(
            blockerBVHBundle.bvh,
            playerFootPos,
            prevY + CHEST_OFFSET_Y,
            false,
            stepCeilingY,
          );
        }
        // Prevent walking under/through floating stair sides & undersides on ground floor.
        if (floorBVHBundle) {
          pushSphereOutHorizontally(
            floorBVHBundle.bvh,
            playerFootPos,
            prevY + WAIST_OFFSET_Y,
            true,
            stepCeilingY,
          );
          pushSphereOutHorizontally(
            floorBVHBundle.bvh,
            playerFootPos,
            prevY + CHEST_OFFSET_Y,
            true,
            stepCeilingY,
          );
        }

        playerFootPos.x = clamp(playerFootPos.x, minX, maxX);
        playerFootPos.z = clamp(playerFootPos.z, minZ, maxZ);
      }

      const groundY = sampleFloorHeight(playerFootPos.x, prevY, playerFootPos.z);
      if (groundY === null || prevY - groundY > STEP_DOWN_MAX) {
        // Reject stepping into void or off an unguarded high ledge.
        playerFootPos.set(prevX, prevY, prevZ);
        break;
      }

      playerFootPos.y = groundY;
    }
  };

  // -------------------------------------------------------------------------
  // 7. Camera Application & Tween Helpers
  // -------------------------------------------------------------------------
  const clampInteriorPitch = (rawPitch: number): number =>
    cameraPerspective === 'third'
      ? clamp(rawPitch, TP_MIN_PITCH_RAD, TP_MAX_PITCH_RAD)
      : clamp(rawPitch, -MAX_PITCH_RAD, MAX_PITCH_RAD);

  const getDesiredThirdPersonArmDist = (): number => {
    const base = THREE.MathUtils.lerp(
      TP_DEFAULT_ARM_DIST,
      TP_PORTRAIT_ARM_DIST,
      getPortraitFactor(),
    );
    return clamp(base + desiredArmDistOffset, TP_MIN_ARM_DIST, TP_MAX_ARM_DIST);
  };

  const raycastMinBVHDist = (
    ray: THREE.Ray,
    maxDist: number,
    includeFloors: boolean,
  ): number => {
    let best = maxDist;
    if (blockerBVHBundle) {
      const hit = blockerBVHBundle.bvh.raycastFirst(ray, THREE.DoubleSide, 0.02, best);
      if (hit && hit.distance < best) {
        best = hit.distance;
      }
    }
    if (includeFloors && floorBVHBundle) {
      const hit = floorBVHBundle.bvh.raycastFirst(ray, THREE.DoubleSide, 0.02, best);
      if (hit && hit.distance < best) {
        best = hit.distance;
      }
    }
    if (doorOccluderMeshes.length > 0 && ray.origin.y < 3.1 && ray.origin.z > -0.5) {
      scratchDoorRaycaster.ray.copy(ray);
      scratchDoorRaycaster.near = 0.02;
      scratchDoorRaycaster.far = best;
      scratchDoorHits.length = 0;
      scratchDoorRaycaster.intersectObjects(doorOccluderMeshes, false, scratchDoorHits);
      for (let i = 0; i < scratchDoorHits.length; i++) {
        const d = scratchDoorHits[i]!.distance;
        if (d < best) {
          best = d;
        }
      }
    }
    return best;
  };

  const clampCameraInsideCabinCeiling = (
    footY: number,
    camPos: THREE.Vector3,
  ): void => {
    const minY = footY + TP_FLOOR_MIN_CLEARANCE;
    if (camPos.y < minY) {
      camPos.y = minY;
    }
    const inCabinFootprint =
      camPos.x >= -4.35 && camPos.x <= 4.35 && camPos.z >= -3.15 && camPos.z <= 2.15;
    if (!inCabinFootprint) return;

    // Ground floor under mezzanine slab (Study/Wellness right wing)
    if (
      footY < CABIN_ARCHITECTURE.loftFloorY - 0.9 &&
      camPos.x >= -0.35 &&
      camPos.x <= 4.35 &&
      camPos.z >= -3.15 &&
      camPos.z <= 2.15
    ) {
      const maxGroundCeil =
        CABIN_ARCHITECTURE.groundCeilingY - TP_GROUND_CEILING_CLEARANCE;
      if (camPos.y > maxGroundCeil) {
        camPos.y = maxGroundCeil;
      }
      return;
    }

    // Sloped main roof ceiling clearance inside cabin envelope
    const maxRoofCeil = CABIN_ARCHITECTURE.roofMinY - TP_ROOF_CLEARANCE;
    if (camPos.y > maxRoofCeil) {
      camPos.y = maxRoofCeil;
    }
  };

  /**
   * Computes a collision-safe GTA over-the-shoulder third-person camera pose
   * behind `(footX, footY, footZ)`. Returns the wall-clamped safe arm distance.
   */
  const computeThirdPersonPose = (
    footX: number,
    footY: number,
    footZ: number,
    camYaw: number,
    camPitch: number,
    requestedDist: number,
    outCamPos: THREE.Vector3,
    outLookTarget: THREE.Vector3,
  ): number => {
    const sinY = Math.sin(camYaw);
    const cosY = Math.cos(camYaw);
    const cosP = Math.cos(camPitch);
    const sinP = Math.sin(camPitch);

    scratchForwardDir.set(sinY * cosP, sinP, cosY * cosP);
    scratchBackDir.set(-sinY * cosP, -sinP, -cosY * cosP);
    scratchRightDir.set(-cosY, 0, sinY);

    const pivotY = footY + TP_PIVOT_HEIGHT;
    scratchPivot.set(footX, pivotY, footZ);

    // Subtle right-shoulder offset checked against walls so corner-hugging stays clean
    const targetShoulder = THREE.MathUtils.lerp(
      TP_SHOULDER_OFFSET_DESKTOP,
      TP_SHOULDER_OFFSET_PORTRAIT,
      getPortraitFactor(),
    );
    scratchCamRay.origin.copy(scratchPivot);
    scratchCamRay.direction.copy(scratchRightDir);
    const maxShoulderProbe = targetShoulder + TP_WALL_MARGIN;
    const shoulderHit = raycastMinBVHDist(scratchCamRay, maxShoulderProbe, false);
    const safeShoulder = clamp(shoulderHit - TP_WALL_MARGIN, 0, targetShoulder);
    scratchShoulder.copy(scratchPivot).addScaledVector(scratchRightDir, safeShoulder);

    // Spring-arm raycast back toward desired camera against walls, furniture & ceilings/floors
    scratchCamRay.origin.copy(scratchShoulder);
    scratchCamRay.direction.copy(scratchBackDir);
    const probeDist = requestedDist + TP_WALL_MARGIN;
    const hitDist = raycastMinBVHDist(scratchCamRay, probeDist, true);
    const safeDist =
      hitDist < probeDist
        ? clamp(hitDist - TP_WALL_MARGIN, 0.24, requestedDist)
        : requestedDist;

    outCamPos.copy(scratchShoulder).addScaledVector(scratchBackDir, safeDist);
    clampCameraInsideCabinCeiling(footY, outCamPos);

    outLookTarget
      .copy(scratchShoulder)
      .addScaledVector(scratchForwardDir, TP_LOOK_AHEAD_DIST);

    return safeDist;
  };

  const hideAvatar = (): void => {
    if (avatar.group.visible) {
      avatar.group.visible = false;
    }
  };

  const updateAvatarVisual = (dt: number, moveSpeed: number, reducedMotion: boolean): void => {
    const showInThirdPerson =
      currentMode === 'interior' &&
      cameraPerspective === 'third' &&
      inspectedProp === null &&
      !cinemaTourActive;
    if (!showInThirdPerson) {
      hideAvatar();
      return;
    }
    const smoothedFootY = smoothedEyeY - EYE_HEIGHT;
    const visualFootY = smoothedFootY + hopOffsetY;
    const headDist = Math.hypot(
      camera.position.x - playerFootPos.x,
      camera.position.y - (visualFootY + TP_PIVOT_HEIGHT),
      camera.position.z - playerFootPos.z,
    );
    const opacity = smoothstepRange(TP_FADE_END_DIST, TP_FADE_START_DIST, headDist);
    avatar.update({
      footX: playerFootPos.x,
      footY: visualFootY,
      footZ: playerFootPos.z,
      bodyYaw: avatarYaw,
      cameraYaw: yaw,
      cameraPitch: pitch,
      moveSpeed,
      maxSpeed: WALK_SPEED,
      dt,
      visible: true,
      opacity,
      reducedMotion,
      hopHeight: hopOffsetY,
      isSprinting: sprintingNow,
    });
  };

  const applyFirstPersonCamera = (dt = 0, instant = false): void => {
    const camHopY = hopOffsetY * HOP_CAMERA_DAMP;
    if (cameraPerspective === 'first') {
      const eyeY = smoothedEyeY + camHopY;
      camera.position.set(playerFootPos.x, eyeY, playerFootPos.z);
      const cosPitch = Math.cos(pitch);
      scratchLookTarget.set(
        playerFootPos.x + Math.sin(yaw) * cosPitch,
        eyeY + Math.sin(pitch),
        playerFootPos.z + Math.cos(yaw) * cosPitch,
      );
      camera.up.set(0, 1, 0);
      camera.lookAt(scratchLookTarget);
      hideAvatar();
      return;
    }

    const smoothedFootY = smoothedEyeY - EYE_HEIGHT;
    const camFootY = smoothedFootY + camHopY;
    const desiredDist = getDesiredThirdPersonArmDist();
    const safeDist = computeThirdPersonPose(
      playerFootPos.x,
      camFootY,
      playerFootPos.z,
      yaw,
      pitch,
      desiredDist,
      scratchTpCamPos,
      scratchTpLookTarget,
    );

    const reducedMotion = store.getState().reducedMotion;
    if (instant || reducedMotion || dt <= 0) {
      currentArmDist = safeDist;
    } else {
      const lambda =
        safeDist < currentArmDist ? TP_PULL_IN_LAMBDA : TP_SPRING_OUT_LAMBDA;
      currentArmDist += (safeDist - currentArmDist) * (1 - Math.exp(-lambda * dt));
      if (safeDist < currentArmDist && Math.abs(safeDist - currentArmDist) < 0.003) {
        currentArmDist = safeDist;
      }
    }

    const clampedDist = Math.min(currentArmDist, safeDist + 0.02);
    camera.position
      .copy(scratchShoulder)
      .addScaledVector(scratchBackDir, Math.max(0.24, clampedDist));
    clampCameraInsideCabinCeiling(smoothedFootY, camera.position);
    camera.up.set(0, 1, 0);
    camera.lookAt(scratchTpLookTarget);
  };

  const setCameraFovIfChanged = (fov: number): void => {
    if (Math.abs(camera.fov - fov) > 1e-4) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  };

  const getPortraitFactor = (): number => {
    const aspect = camera.aspect;
    if (!Number.isFinite(aspect) || aspect >= PORTRAIT_ASPECT_THRESHOLD) {
      return 0;
    }
    return smoothstepRange(PORTRAIT_ASPECT_THRESHOLD, PORTRAIT_ASPECT_FULL, aspect);
  };

  const getModeFov = (mode: ViewMode): number => {
    const p = getPortraitFactor();
    if (mode === 'interior') {
      return THREE.MathUtils.lerp(INTERIOR_FOV, INTERIOR_PORTRAIT_FOV, p);
    }
    if (mode === 'cutaway') {
      return THREE.MathUtils.lerp(CUTAWAY_FOV, CUTAWAY_PORTRAIT_FOV, p);
    }
    return THREE.MathUtils.lerp(ISO_HERO_FOV, ISO_PORTRAIT_FOV, p);
  };

  const getPortraitBoostedExteriorFov = (baseFov: number): number => {
    const p = getPortraitFactor();
    return baseFov + p * (ISO_PORTRAIT_FOV - ISO_HERO_FOV);
  };

  const getPropInspectFov = (baseFov: number): number => {
    const p = getPortraitFactor();
    return clamp(baseFov + p * PROP_INSPECT_PORTRAIT_FOV_BOOST, 32, 66);
  };

  const computeExteriorModePose = (
    mode: 'isometric' | 'cutaway',
  ): { pos: THREE.Vector3; target: THREE.Vector3; fov: number } => {
    const p = getPortraitFactor();
    if (mode === 'cutaway') {
      const target = new THREE.Vector3(...CUTAWAY_TARGET);
      const basePos = new THREE.Vector3(...CUTAWAY_POSITION);
      const distScale = THREE.MathUtils.lerp(1, CUTAWAY_PORTRAIT_DISTANCE_SCALE, p);
      const pos = target.clone().addScaledVector(basePos.sub(target), distScale);
      return { pos, target, fov: getModeFov('cutaway') };
    }
    const heroPos = hasJapanWorld ? JAPAN_ISO_HERO_POSITION : ISO_HERO_POSITION;
    const target = new THREE.Vector3(
      ISO_HERO_TARGET[0],
      ISO_HERO_TARGET[1] + ISO_PORTRAIT_TARGET_Y_OFFSET * p,
      ISO_HERO_TARGET[2],
    );
    const baseOffset = new THREE.Vector3(
      heroPos[0] - ISO_HERO_TARGET[0],
      heroPos[1] - ISO_HERO_TARGET[1],
      heroPos[2] - ISO_HERO_TARGET[2],
    );
    const distScale = THREE.MathUtils.lerp(1, ISO_PORTRAIT_DISTANCE_SCALE, p);
    const pos = target.clone().addScaledVector(baseOffset, distScale);
    return { pos, target, fov: getModeFov('isometric') };
  };

  let lastObservedAspect = camera.aspect;

  const getCurrentLookTarget = (out: THREE.Vector3, distance = 4.0): THREE.Vector3 => {
    if (currentMode !== 'interior' || inspectedProp !== null || cinemaTourActive) {
      return out.copy(controls.target);
    }
    camera.getWorldDirection(scratchDir);
    return out.copy(camera.position).addScaledVector(scratchDir, distance);
  };

  const getTweenDuration = (baseSeconds: number): number =>
    store.getState().reducedMotion ? Math.min(0.12, baseSeconds * 0.2) : baseSeconds;

  const startCameraTween = (opts: {
    kind: TweenKind;
    endPos: THREE.Vector3;
    endTarget: THREE.Vector3;
    endFov: number;
    duration: number;
    controlPos?: THREE.Vector3 | null;
    destFloorY?: number;
    destFootPos?: THREE.Vector3;
    destYaw?: number;
    destPitch?: number;
  }): void => {
    if (opts.kind === 'exterior' || opts.kind === 'prop_inspect') {
      flushOrbitMomentum();
    }

    const startPos = camera.position.clone();
    const startTarget = getCurrentLookTarget(new THREE.Vector3(), 4.5);
    const destLook = yawPitchFromDirection(
      opts.endTarget.x - opts.endPos.x,
      opts.endTarget.y - opts.endPos.y,
      opts.endTarget.z - opts.endPos.z,
    );
    const resolvedFloorY = opts.destFloorY ?? opts.endPos.y - EYE_HEIGHT;
    const resolvedFootPos = opts.destFootPos
      ? opts.destFootPos.clone()
      : new THREE.Vector3(opts.endPos.x, resolvedFloorY, opts.endPos.z);

    activeTween = {
      kind: opts.kind,
      elapsed: 0,
      duration: Math.max(0.01, getTweenDuration(opts.duration)),
      startPos,
      controlPos: opts.controlPos ? opts.controlPos.clone() : null,
      endPos: opts.endPos.clone(),
      startTarget,
      endTarget: opts.endTarget.clone(),
      startFov: camera.fov,
      endFov: opts.endFov,
      destFloorY: resolvedFloorY,
      destFootPos: resolvedFootPos,
      destYaw: opts.destYaw ?? destLook.yaw,
      destPitch: opts.destPitch ?? destLook.pitch,
    };
  };

  const cancelActiveTween = (fromManualInput: boolean): void => {
    if (!activeTween) return;
    const tween = activeTween;
    activeTween = null;

    if (tween.kind === 'interior_fly' && fromManualInput) {
      // Safely ground player at the destination floor spawn rather than mid-air outside the cabin.
      playerFootPos.set(tween.destFootPos.x, tween.destFloorY, tween.destFootPos.z);
      const groundedY = sampleFloorHeight(playerFootPos.x, playerFootPos.y, playerFootPos.z);
      if (groundedY !== null) {
        playerFootPos.y = groundedY;
      }
      smoothedEyeY = playerFootPos.y + EYE_HEIGHT;
      resetHopState();
      yaw = tween.destYaw;
      pitch = clampInteriorPitch(tween.destPitch);
      targetYaw = yaw;
      targetPitch = pitch;
      setCameraFovIfChanged(tween.endFov);
      applyFirstPersonCamera(0, true);
      updateAvatarVisual(0, 0, store.getState().reducedMotion);
    } else if (tween.kind === 'interior_look') {
      camera.getWorldDirection(scratchDir);
      const currentAngles = yawPitchFromDirection(scratchDir.x, scratchDir.y, scratchDir.z);
      yaw = currentAngles.yaw;
      pitch = currentAngles.pitch;
      targetYaw = yaw;
      targetPitch = pitch;
    } else if (tween.kind === 'exterior') {
      flushOrbitMomentum();
    } else if (tween.kind === 'prop_inspect') {
      if (fromManualInput && inspectedProp !== null) {
        applyOrbitClampsForPropInspect(tween.endPos, tween.endTarget);
        controls.enabled = true;
        camera.position.copy(tween.endPos);
        controls.target.copy(tween.endTarget);
        setCameraFovIfChanged(tween.endFov);
        camera.lookAt(tween.endTarget);
        flushOrbitMomentum();
      } else {
        controls.enabled = currentMode !== 'interior';
        if (controls.enabled) {
          flushOrbitMomentum();
        }
      }
    }
  };

  const cancelWalkTarget = (): void => {
    walkTarget = null;
    stuckWindowElapsed = 0;
  };

  const syncPoseToStore = (force: boolean): void => {
    const px = playerFootPos.x;
    const py = smoothedEyeY + hopOffsetY;
    const pz = playerFootPos.z;
    const resolvedArea = resolveAreaAtPoint(px, smoothedEyeY, pz);

    const posDelta = Math.hypot(
      px - lastSyncedPos[0],
      py - lastSyncedPos[1],
      pz - lastSyncedPos[2],
    );
    const yawDelta = Math.abs(shortestAngleDelta(lastSyncedYaw, yaw));
    const areaChanged = currentMode === 'interior' && resolvedArea !== lastSyncedArea;

    if (!force && !areaChanged && (storeSyncAccumulator < 0.05 || (posDelta < 0.03 && yawDelta < 0.025))) {
      return;
    }

    storeSyncAccumulator = 0;
    lastSyncedPos[0] = px;
    lastSyncedPos[1] = py;
    lastSyncedPos[2] = pz;
    lastSyncedYaw = yaw;
    if (currentMode === 'interior') {
      lastSyncedArea = resolvedArea;
    }

    syncingStore = true;
    try {
      if (currentMode === 'interior') {
        store.setState({
          playerPos: [px, py, pz],
          playerYaw: yaw,
          activeAreaId: resolvedArea,
        });
      } else {
        store.setState({
          playerPos: [px, py, pz],
          playerYaw: yaw,
        });
      }
    } finally {
      syncingStore = false;
    }
  };

  // -------------------------------------------------------------------------
  // 8. Public Navigation Actions (Exterior / Interior / Prop Inspector / Cinema Tour)
  // -------------------------------------------------------------------------
  const clearPropInspectStateOnly = (): void => {
    const hadInspect = inspectedProp !== null || inspectSavedState !== null;
    inspectedProp = null;
    inspectSavedState = null;
    if (hadInspect) {
      applyOrbitClampsForMode(currentMode === 'cutaway' ? 'cutaway' : 'isometric');
      const v2 = readV2NavState(store.getState());
      if (v2.inspectingProp !== null && v2.inspectingProp !== undefined) {
        syncingStore = true;
        try {
          setStoreInspectingProp(store, null, false);
        } finally {
          syncingStore = false;
        }
      }
    }
  };

  const stopCinemaTour = (): void => {
    if (disposed) return;
    const wasActive = cinemaTourActive;
    cinemaTourActive = false;
    tourCutawayTarget = 0;

    if (wasActive) {
      applyOrbitClampsForMode(currentMode === 'cutaway' ? 'cutaway' : 'isometric');
      controls.enabled = currentMode !== 'interior';
      if (controls.enabled) {
        flushOrbitMomentum();
      }
    }

    const v2 = readV2NavState(store.getState());
    if (wasActive || v2.cinemaTourActive === true) {
      syncingStore = true;
      try {
        setStoreCinemaTourActive(store, false);
      } finally {
        syncingStore = false;
      }
    }
  };

  const startCinemaTour = (): void => {
    if (disposed || cinemaTourActive) return;

    clearPropInspectStateOnly();
    cancelActiveTween(false);
    cancelWalkTarget();
    resetVirtualMove();
    resetTouchLookInertia();
    resetHopState();
    sprintingNow = false;
    velocityXZ.set(0, 0);
    keysDown.clear();
    setDraggingState(false);

    // Capture smooth entry pose before updating controls/mode so blend-in never pops
    tourEntryPos.copy(camera.position);
    getCurrentLookTarget(tourEntryTarget, 4.5);
    tourEntryFov = camera.fov;

    currentMode = 'isometric';
    applyOrbitClampsForMode('isometric');
    controls.enabled = true;
    controls.target.copy(tourEntryTarget);

    tourElapsed = 0;
    tourBlendElapsed = 0;
    tourBlendDuration = store.getState().reducedMotion
      ? CINEMA_TOUR_REDUCED_BLEND_IN_SEC
      : CINEMA_TOUR_BLEND_IN_SEC;
    tourStartSeason = store.getState().seasonValue;
    tourCutawayTarget = 0;
    cinemaTourActive = true;

    const st = store.getState();
    syncingStore = true;
    try {
      if (st.viewMode !== 'isometric') {
        store.setViewMode('isometric', null);
      }
      setStoreCinemaTourActive(store, true);
    } finally {
      syncingStore = false;
    }
    lastSyncedArea = null;
  };

  const isCinemaTourActive = (): boolean => cinemaTourActive;

  const enterCabin = (areaId?: AreaId): void => {
    if (disposed) return;
    if (cinemaTourActive) {
      stopCinemaTour();
    }
    clearPropInspectStateOnly();

    const prevMode = currentMode;
    const targetArea: AreaId = areaId ?? 'living';
    const viewpoint = INTERIOR_VIEWPOINTS[targetArea];

    // Swing front door open when entering from exterior diorama/cutaway
    if (prevMode !== 'interior') {
      syncingStore = true;
      try {
        store.setPropValue('Prop_Front_Door', true);
      } finally {
        syncingStore = false;
      }
    }

    currentMode = 'interior';
    controls.enabled = false;
    cancelWalkTarget();
    resetVirtualMove();
    resetTouchLookInertia();
    resetHopState();
    sprintingNow = false;
    velocityXZ.set(0, 0);
    setDraggingState(false);

    const destFootPos = new THREE.Vector3(viewpoint.position[0], viewpoint.floorY, viewpoint.position[2]);
    const destTarget = new THREE.Vector3(...viewpoint.target);
    const sampledFloorY = sampleFloorHeight(destFootPos.x, viewpoint.floorY, destFootPos.z);
    const floorY = sampledFloorY ?? viewpoint.floorY;
    destFootPos.y = floorY;

    const lookAngles = yawPitchFromDirection(
      destTarget.x - destFootPos.x,
      destTarget.y - (floorY + EYE_HEIGHT),
      destTarget.z - destFootPos.z,
    );
    const entryPitch =
      cameraPerspective === 'third'
        ? clamp(lookAngles.pitch + TP_ENTRY_PITCH_BIAS, TP_MIN_PITCH_RAD, TP_MAX_PITCH_RAD)
        : lookAngles.pitch;

    // Pre-position logical physics pose & avatar at target floor so post-tween walk starts grounded.
    playerFootPos.copy(destFootPos);
    smoothedEyeY = floorY + EYE_HEIGHT;
    yaw = lookAngles.yaw;
    avatarYaw = lookAngles.yaw;
    pitch = entryPitch;
    targetYaw = yaw;
    targetPitch = pitch;

    const destCamPos = new THREE.Vector3(destFootPos.x, floorY + EYE_HEIGHT, destFootPos.z);
    const destCamTarget = destTarget.clone();
    if (cameraPerspective === 'third') {
      currentArmDist = computeThirdPersonPose(
        destFootPos.x,
        floorY,
        destFootPos.z,
        yaw,
        pitch,
        getDesiredThirdPersonArmDist(),
        destCamPos,
        destCamTarget,
      );
      updateAvatarVisual(0, 0, store.getState().reducedMotion);
    } else {
      hideAvatar();
    }

    // Cinematic doorway Bezier arc when swooping into Living Room from exterior.
    const useDoorwayArc = prevMode !== 'interior' && targetArea === 'living';
    const controlPos = useDoorwayArc
      ? new THREE.Vector3(
          CAMERA_PRESETS.interiorSpawn.approachPosition[0],
          CAMERA_PRESETS.interiorSpawn.approachPosition[1] + 0.45,
          CAMERA_PRESETS.interiorSpawn.approachPosition[2] + 0.55,
        )
      : null;

    startCameraTween({
      kind: 'interior_fly',
      endPos: destCamPos,
      endTarget: destCamTarget,
      endFov: getModeFov('interior'),
      duration: useDoorwayArc ? 0.95 : 0.72,
      controlPos,
      destFloorY: floorY,
      destFootPos,
      destYaw: yaw,
      destPitch: pitch,
    });

    const st = store.getState();
    if (st.viewMode !== 'interior' || st.activeAreaId !== targetArea) {
      syncingStore = true;
      try {
        store.setViewMode('interior', targetArea);
      } finally {
        syncingStore = false;
      }
    }
    lastSyncedArea = targetArea;
    syncPoseToStore(true);
  };

  const setViewMode = (mode: ViewMode): void => {
    if (disposed) return;
    resetVirtualMove();
    resetTouchLookInertia();
    if (cinemaTourActive) {
      stopCinemaTour();
    }
    clearPropInspectStateOnly();

    if (mode === 'interior') {
      if (currentMode === 'interior') {
        return;
      }
      enterCabin(store.getState().activeAreaId ?? 'living');
      return;
    }

    currentMode = mode;
    cancelWalkTarget();
    resetHopState();
    sprintingNow = false;
    velocityXZ.set(0, 0);
    keysDown.clear();
    applyOrbitClampsForMode(mode);
    controls.enabled = true;

    const exteriorPose = computeExteriorModePose(mode);

    startCameraTween({
      kind: 'exterior',
      endPos: exteriorPose.pos,
      endTarget: exteriorPose.target,
      endFov: exteriorPose.fov,
      duration: 0.85,
    });

    const st = store.getState();
    if (st.viewMode !== mode) {
      syncingStore = true;
      try {
        store.setViewMode(mode, null);
      } finally {
        syncingStore = false;
      }
    }
    lastSyncedArea = null;
  };

    const setCameraPerspective = (perspective: CameraPerspective): void => {
    if (disposed) return;
    const next: CameraPerspective = perspective === 'first' ? 'first' : 'third';
    if (next !== cameraPerspective) {
      cameraPerspective = next;
      pitch = clampInteriorPitch(pitch);
      targetPitch = clampInteriorPitch(targetPitch);
      if (currentMode === 'interior' && inspectedProp === null && !cinemaTourActive) {
        if (activeTween && activeTween.kind === 'interior_fly') {
          cancelActiveTween(true);
        }
        if (next === 'third') {
          avatarYaw = yaw;
          currentArmDist = getDesiredThirdPersonArmDist();
        }
        applyFirstPersonCamera(0, true);
        updateAvatarVisual(0, velocityXZ.length(), store.getState().reducedMotion);
      } else if (next === 'first') {
        hideAvatar();
      }
    }
    if (store.getState().cameraPerspective !== next) {
      syncingStore = true;
      try {
        store.setCameraPerspective(next);
      } finally {
        syncingStore = false;
      }
    }
  };

  const getCameraPerspective = (): CameraPerspective => cameraPerspective;

  const isTransitioning = (): boolean => activeTween !== null;

  const exitToExterior = (): void => {
    resetVirtualMove();
    resetTouchLookInertia();
    setViewMode('isometric');
  };

  const flyToArea = (areaId: AreaId, enterInterior?: boolean): void => {
    if (disposed) return;
    resetVirtualMove();
    resetTouchLookInertia();
    resetHopState();
    sprintingNow = false;
    if (cinemaTourActive) {
      stopCinemaTour();
    }
    clearPropInspectStateOnly();

    if (enterInterior === true || (enterInterior === undefined && currentMode === 'interior')) {
      enterCabin(areaId);
      return;
    }

    if (currentMode === 'interior') {
      // Explicit enterInterior === false while in interior -> return to isometric framing of area
      currentMode = 'isometric';
      applyOrbitClampsForMode('isometric');
      controls.enabled = true;
      cancelWalkTarget();
      velocityXZ.set(0, 0);
      keysDown.clear();
      syncingStore = true;
      try {
        store.setViewMode('isometric', areaId);
      } finally {
        syncingStore = false;
      }
    }

    if (currentMode === 'cutaway') {
      const areaSpec = CABIN_AREAS_BY_ID[areaId];
      const anchor = new THREE.Vector3(...areaSpec.cutawayAnchor);
      const endPos = anchor.clone().add(new THREE.Vector3(5.8, 7.6, 6.2));
      startCameraTween({
        kind: 'exterior',
        endPos,
        endTarget: anchor,
        endFov: getModeFov('cutaway'),
        duration: 0.72,
      });
    } else {
      const preset = CAMERA_PRESETS.areas[areaId];
      startCameraTween({
        kind: 'exterior',
        endPos: new THREE.Vector3(...preset.position),
        endTarget: new THREE.Vector3(...preset.target),
        endFov: getPortraitBoostedExteriorFov(preset.fov),
        duration: 0.72,
      });
    }

    if (store.getState().activeAreaId !== areaId) {
      syncingStore = true;
      try {
        store.setState({ activeAreaId: areaId });
      } finally {
        syncingStore = false;
      }
    }
    lastSyncedArea = areaId;
  };

  const flyToJapanZone = (
    zoneId: JapanZoneId,
    enterThirdPerson = true,
  ): void => {
    if (disposed) return;
    const zone = JAPAN_ZONES_BY_ID[zoneId];
    if (!zone) return;

    resetVirtualMove();
    resetTouchLookInertia();
    resetHopState();
    sprintingNow = false;
    if (cinemaTourActive) {
      stopCinemaTour();
    }
    clearPropInspectStateOnly();

    if (enterThirdPerson) {
      const prevMode = currentMode;
      currentMode = 'interior';
      controls.enabled = false;
      cancelWalkTarget();
      velocityXZ.set(0, 0);
      setDraggingState(false);

      const baseSpawnY = zone.spawnPosition[1];
      const sampledFloorY = sampleFloorHeight(
        zone.spawnPosition[0],
        baseSpawnY + 0.45,
        zone.spawnPosition[2],
      );
      const floorY = sampledFloorY ?? baseSpawnY;
      const destFootPos = new THREE.Vector3(
        zone.spawnPosition[0],
        floorY,
        zone.spawnPosition[2],
      );
      const destTarget = new THREE.Vector3(...zone.spawnLookTarget);

      const lookAngles = yawPitchFromDirection(
        destTarget.x - destFootPos.x,
        destTarget.y - (floorY + EYE_HEIGHT),
        destTarget.z - destFootPos.z,
      );
      const entryPitch =
        cameraPerspective === 'third'
          ? clamp(
              lookAngles.pitch + TP_ENTRY_PITCH_BIAS,
              TP_MIN_PITCH_RAD,
              TP_MAX_PITCH_RAD,
            )
          : lookAngles.pitch;

      playerFootPos.copy(destFootPos);
      smoothedEyeY = floorY + EYE_HEIGHT;
      yaw = lookAngles.yaw;
      avatarYaw = lookAngles.yaw;
      pitch = entryPitch;
      targetYaw = yaw;
      targetPitch = pitch;

      const destCamPos = new THREE.Vector3(
        destFootPos.x,
        floorY + EYE_HEIGHT,
        destFootPos.z,
      );
      const destCamTarget = destTarget.clone();
      if (cameraPerspective === 'third') {
        currentArmDist = computeThirdPersonPose(
          destFootPos.x,
          floorY,
          destFootPos.z,
          yaw,
          pitch,
          getDesiredThirdPersonArmDist(),
          destCamPos,
          destCamTarget,
        );
        updateAvatarVisual(0, 0, store.getState().reducedMotion);
      } else {
        hideAvatar();
      }

      startCameraTween({
        kind: 'interior_fly',
        endPos: destCamPos,
        endTarget: destCamTarget,
        endFov: getModeFov('interior'),
        duration: prevMode !== 'interior' ? 0.85 : 0.72,
        destFloorY: floorY,
        destFootPos,
        destYaw: yaw,
        destPitch: pitch,
      });

      const st = store.getState();
      if (
        st.viewMode !== 'interior' ||
        st.activeAreaId !== 'deck' ||
        st.openCardAreaId !== null ||
        st.nearbyProp !== null
      ) {
        syncingStore = true;
        try {
          store.setState({
            viewMode: 'interior',
            activeAreaId: 'deck',
            openCardAreaId: null,
            nearbyProp: null,
          });
        } finally {
          syncingStore = false;
        }
      }
      lastSyncedArea = 'deck';
      syncPoseToStore(true);
      return;
    }

    if (currentMode === 'interior') {
      currentMode = 'isometric';
      applyOrbitClampsForMode('isometric');
      controls.enabled = true;
      cancelWalkTarget();
      velocityXZ.set(0, 0);
      keysDown.clear();
      hideAvatar();
      syncingStore = true;
      try {
        store.setViewMode('isometric', null);
      } finally {
        syncingStore = false;
      }
      lastSyncedArea = null;
    }

    startCameraTween({
      kind: 'exterior',
      endPos: new THREE.Vector3(...zone.cameraPos),
      endTarget: new THREE.Vector3(...zone.cameraTarget),
      endFov: getPortraitBoostedExteriorFov(zone.cameraFov),
      duration: 0.78,
    });
  };

  const startGamePlay = (): void => {
    if (disposed) return;
    if (cinemaTourActive) {
      stopCinemaTour();
    }
    clearPropInspectStateOnly();

    const prevMode = currentMode;
    currentMode = 'interior';
    controls.enabled = false;
    cancelWalkTarget();
    resetVirtualMove();
    resetTouchLookInertia();
    resetHopState();
    sprintingNow = false;
    velocityXZ.set(0, 0);
    setDraggingState(false);

    if (cameraPerspective !== 'third') {
      cameraPerspective = 'third';
      if (store.getState().cameraPerspective !== 'third') {
        syncingStore = true;
        try {
          store.setCameraPerspective('third');
        } finally {
          syncingStore = false;
        }
      }
    }

    const sampledFloorY = sampleFloorHeight(
      GAME_PLAY_SPAWN_POS[0],
      GAME_PLAY_SPAWN_POS[1] + 0.35,
      GAME_PLAY_SPAWN_POS[2],
    );
    const floorY = sampledFloorY ?? GAME_PLAY_SPAWN_POS[1];
    const destFootPos = new THREE.Vector3(
      GAME_PLAY_SPAWN_POS[0],
      floorY,
      GAME_PLAY_SPAWN_POS[2],
    );
    const destTarget = new THREE.Vector3(...GAME_PLAY_SPAWN_TARGET);

    const lookAngles = yawPitchFromDirection(
      destTarget.x - destFootPos.x,
      destTarget.y - (floorY + EYE_HEIGHT),
      destTarget.z - destFootPos.z,
    );
    const entryPitch = clamp(
      lookAngles.pitch + TP_ENTRY_PITCH_BIAS,
      TP_MIN_PITCH_RAD,
      TP_MAX_PITCH_RAD,
    );

    playerFootPos.copy(destFootPos);
    smoothedEyeY = floorY + EYE_HEIGHT;
    yaw = lookAngles.yaw;
    avatarYaw = lookAngles.yaw;
    pitch = entryPitch;
    targetYaw = yaw;
    targetPitch = pitch;

    const destCamPos = new THREE.Vector3(
      destFootPos.x,
      floorY + EYE_HEIGHT,
      destFootPos.z,
    );
    const destCamTarget = destTarget.clone();
    currentArmDist = computeThirdPersonPose(
      destFootPos.x,
      floorY,
      destFootPos.z,
      yaw,
      pitch,
      getDesiredThirdPersonArmDist(),
      destCamPos,
      destCamTarget,
    );
    updateAvatarVisual(0, 0, store.getState().reducedMotion);

    const controlPos =
      prevMode !== 'interior'
        ? new THREE.Vector3(
            (camera.position.x + destCamPos.x) * 0.5,
            Math.max((camera.position.y + destCamPos.y) * 0.5 + 1.2, destCamPos.y + 2.4),
            (camera.position.z + destCamPos.z) * 0.5 + 1.5,
          )
        : null;

    startCameraTween({
      kind: 'interior_fly',
      endPos: destCamPos,
      endTarget: destCamTarget,
      endFov: getModeFov('interior'),
      duration: prevMode !== 'interior' ? 0.92 : 0.72,
      controlPos,
      destFloorY: floorY,
      destFootPos,
      destYaw: yaw,
      destPitch: pitch,
    });

    const st = store.getState();
    if (
      st.viewMode !== 'interior' ||
      st.activeAreaId !== 'deck' ||
      st.openCardAreaId !== null ||
      st.nearbyProp !== null
    ) {
      syncingStore = true;
      try {
        store.setState({
          viewMode: 'interior',
          activeAreaId: 'deck',
          openCardAreaId: null,
          nearbyProp: null,
        });
      } finally {
        syncingStore = false;
      }
    }
    lastSyncedArea = 'deck';
    syncPoseToStore(true);
  };

  const triggerHop = (): void => {
    if (disposed) return;
    if (
      currentMode !== 'interior' ||
      inspectedProp !== null ||
      cinemaTourActive ||
      store.getState().portalModalProp !== null
    ) {
      return;
    }
    if (activeTween && activeTween.kind === 'interior_fly') {
      cancelActiveTween(true);
    }
    if (isGroundedFlag || hopOffsetY < 0.04) {
      hopVelY = HOP_INITIAL_VEL_Y;
      isGroundedFlag = false;
      extras?.onHop?.();
    }
  };

  const isGrounded = (): boolean => isGroundedFlag;

  const isSprinting = (): boolean => sprintingNow;

  const focusProp = (propName: PropNodeName): void => {
    if (disposed) return;
    if (cinemaTourActive) {
      stopCinemaTour();
    }

    const spec = CABIN_PROPS_BY_NAME[propName];
    if (!spec) return;

    // Save prior camera state ONLY if not already inspecting a prop so jumping
    // between inspected props still restores cleanly to the pre-inspect view.
    if (inspectSavedState === null) {
      const inFlightInterior = activeTween !== null && activeTween.kind === 'interior_fly';
      const savedPos = inFlightInterior
        ? activeTween!.endPos.clone()
        : camera.position.clone();
      const savedTarget = inFlightInterior
        ? activeTween!.endTarget.clone()
        : getCurrentLookTarget(new THREE.Vector3(), 4.5);
      const savedFov = inFlightInterior ? activeTween!.endFov : camera.fov;
      const savedFoot = inFlightInterior
        ? activeTween!.destFootPos.clone()
        : playerFootPos.clone();
      const savedEyeY = inFlightInterior
        ? activeTween!.destFloorY + EYE_HEIGHT
        : smoothedEyeY;
      const savedYaw = inFlightInterior ? activeTween!.destYaw : yaw;
      const savedPitch = inFlightInterior ? activeTween!.destPitch : pitch;

      inspectSavedState = {
        viewMode: currentMode,
        position: savedPos,
        target: savedTarget,
        fov: savedFov,
        playerFootPos: savedFoot,
        smoothedEyeY: savedEyeY,
        yaw: savedYaw,
        pitch: savedPitch,
        activeAreaId: store.getState().activeAreaId,
      };
    }

    cancelWalkTarget();
    resetVirtualMove();
    resetTouchLookInertia();
    resetHopState();
    sprintingNow = false;
    velocityXZ.set(0, 0);
    keysDown.clear();
    setDraggingState(false);

    let endPos: THREE.Vector3;
    let endTarget: THREE.Vector3;
    let baseFov: number;
    if (spec.inspectPose) {
      endPos = new THREE.Vector3(...spec.inspectPose.inspectCameraPos);
      endTarget = new THREE.Vector3(...spec.inspectPose.inspectCameraTarget);
      baseFov = spec.inspectPose.fov ?? 42;
    } else {
      endTarget = new THREE.Vector3(...spec.position);
      endPos = endTarget.clone().add(new THREE.Vector3(1.2, 0.5, 1.4));
      baseFov = 42;
    }

    inspectedProp = propName;
    inspectedBaseFov = baseFov;
    const endFov = getPropInspectFov(baseFov);

    syncingStore = true;
    try {
      setStoreInspectingProp(store, propName, true);
    } finally {
      syncingStore = false;
    }

    if (store.getState().reducedMotion) {
      activeTween = null;
      applyOrbitClampsForPropInspect(endPos, endTarget);
      controls.enabled = true;
      camera.position.copy(endPos);
      controls.target.copy(endTarget);
      setCameraFovIfChanged(endFov);
      camera.lookAt(endTarget);
      flushOrbitMomentum();
      return;
    }

    // Keep OrbitControls paused during the 0.65s close-up fly-in so tight inspect
    // clamps engage seamlessly on arrival without any mid-flight clamp pop.
    controls.enabled = false;
    startCameraTween({
      kind: 'prop_inspect',
      endPos,
      endTarget,
      endFov,
      duration: PROP_INSPECT_TWEEN_DURATION,
    });
  };

  const exitPropInspect = (): void => {
    if (disposed) return;

    const saved = inspectSavedState;
    inspectedProp = null;
    inspectSavedState = null;

    const v2 = readV2NavState(store.getState());
    if (saved !== null || (v2.inspectingProp !== null && v2.inspectingProp !== undefined)) {
      syncingStore = true;
      try {
        setStoreInspectingProp(store, null, false);
      } finally {
        syncingStore = false;
      }
    }

    if (!saved) {
      return;
    }

    cancelWalkTarget();
    resetVirtualMove();
    resetTouchLookInertia();
    resetHopState();
    sprintingNow = false;
    velocityXZ.set(0, 0);
    keysDown.clear();
    setDraggingState(false);

    currentMode = saved.viewMode;
    const reducedMotion = store.getState().reducedMotion;

    if (saved.viewMode === 'interior') {
      applyOrbitClampsForMode('isometric');
      controls.enabled = false;
      playerFootPos.copy(saved.playerFootPos);
      smoothedEyeY = saved.smoothedEyeY;
      yaw = saved.yaw;
      pitch = saved.pitch;
      targetYaw = saved.yaw;
      targetPitch = saved.pitch;

      if (store.getState().viewMode !== 'interior') {
        syncingStore = true;
        try {
          store.setViewMode('interior', saved.activeAreaId ?? 'living');
        } finally {
          syncingStore = false;
        }
      }

      if (reducedMotion) {
        activeTween = null;
        setCameraFovIfChanged(saved.fov);
        applyFirstPersonCamera();
        syncPoseToStore(true);
        return;
      }

      startCameraTween({
        kind: 'interior_fly',
        endPos: saved.position,
        endTarget: saved.target,
        endFov: saved.fov,
        duration: PROP_INSPECT_EXIT_DURATION,
        destFloorY: saved.playerFootPos.y,
        destFootPos: saved.playerFootPos,
        destYaw: saved.yaw,
        destPitch: saved.pitch,
      });
      return;
    }

    applyOrbitClampsForMode(saved.viewMode);
    controls.enabled = true;

    if (store.getState().viewMode !== saved.viewMode) {
      syncingStore = true;
      try {
        store.setViewMode(saved.viewMode, saved.activeAreaId);
      } finally {
        syncingStore = false;
      }
    }

    if (reducedMotion) {
      activeTween = null;
      camera.position.copy(saved.position);
      controls.target.copy(saved.target);
      setCameraFovIfChanged(saved.fov);
      camera.lookAt(saved.target);
      flushOrbitMomentum();
      return;
    }

    startCameraTween({
      kind: 'exterior',
      endPos: saved.position,
      endTarget: saved.target,
      endFov: saved.fov,
      duration: PROP_INSPECT_EXIT_DURATION,
    });
  };

  const moveToPoint = (worldPoint: THREE.Vector3): void => {
    if (disposed || currentMode !== 'interior' || inspectedProp !== null) return;
    if (!Number.isFinite(worldPoint.x) || !Number.isFinite(worldPoint.z)) return;

    resetTouchLookInertia();
    if (activeTween) {
      cancelActiveTween(true);
    }

    const clampedX = clamp(
      worldPoint.x,
      walkClampBounds.minX,
      walkClampBounds.maxX,
    );
    const clampedZ = clamp(
      worldPoint.z,
      walkClampBounds.minZ,
      walkClampBounds.maxZ,
    );

    walkTarget = new THREE.Vector3(clampedX, worldPoint.y, clampedZ);
    stuckWindowElapsed = 0;
    stuckAnchorXZ.set(playerFootPos.x, playerFootPos.z);
  };

  const setVirtualMove = (strafeX: number, forwardY: number): void => {
    if (disposed) return;
    const sx = Number.isFinite(strafeX) ? clamp(strafeX, -1, 1) : 0;
    const fy = Number.isFinite(forwardY) ? clamp(forwardY, -1, 1) : 0;
    const mag = Math.hypot(sx, fy);
    if (mag > 1) {
      virtualMoveX = sx / mag;
      virtualMoveY = fy / mag;
    } else {
      virtualMoveX = sx;
      virtualMoveY = fy;
    }

    if (
      currentMode === 'interior' &&
      inspectedProp === null &&
      !cinemaTourActive &&
      store.getState().portalModalProp === null
    ) {
      if (mag > VIRTUAL_MOVE_WALK_CANCEL_THRESHOLD) {
        cancelWalkTarget();
        if (activeTween) {
          cancelActiveTween(true);
        }
      }
      const clampedMag = Math.min(1, mag);
      if (clampedMag > VIRTUAL_SPRINT_RIM_THRESHOLD) {
        sprintingNow = true;
      } else if (!(keysDown.has('ShiftLeft') || keysDown.has('ShiftRight'))) {
        sprintingNow = false;
      }
    }
  };

  // -------------------------------------------------------------------------
  // 9. DOM & OrbitControls Event Listeners
  // -------------------------------------------------------------------------
  const isOrbitControlledNow = (): boolean =>
    !cinemaTourActive && (inspectedProp !== null || currentMode !== 'interior');

  // Capture-phase hook runs BEFORE OrbitControls bubble listeners so the user's
  // very first pointerdown/wheel/touchstart cancels Cinema Tour with 0ms lag.
  const onUserInterruptTourCapture = (): void => {
    if (disposed || !cinemaTourActive) return;
    stopCinemaTour();
  };

  const onOrbitStart = (): void => {
    if (cinemaTourActive) {
      stopCinemaTour();
    }
    if (
      activeTween &&
      (activeTween.kind === 'exterior' || activeTween.kind === 'prop_inspect')
    ) {
      cancelActiveTween(true);
    }
  };

  const onOrbitEnd = (): void => {
    if (isOrbitControlledNow() && activePointerId === null && activeCanvasTouchIds.size === 0) {
      setDraggingState(false);
    }
  };

  const onPointerDown = (e: PointerEvent): void => {
    if (disposed || e.target !== domElement) return;
    if (cinemaTourActive) {
      stopCinemaTour();
    }
    resetTouchLookInertia();

    const orbitActive = isOrbitControlledNow();
    const pointerIsTouch = e.pointerType === 'touch';
    if (pointerIsTouch !== lastPointerWasTouch) {
      lastPointerWasTouch = pointerIsTouch;
      if (orbitActive) {
        applyOrbitSpeeds(inspectedProp !== null);
      }
    }

    if (pointerIsTouch) {
      activeCanvasTouchIds.add(e.pointerId);
      if (activeCanvasTouchIds.size >= 2 && orbitActive) {
        setDraggingState(true);
      }
    }

    if (orbitActive) {
      if (
        activeTween &&
        (activeTween.kind === 'exterior' || activeTween.kind === 'prop_inspect')
      ) {
        cancelActiveTween(true);
      }
      if (activePointerId === null && (e.pointerType !== 'mouse' || e.button === 0)) {
        activePointerId = e.pointerId;
        pointerStartX = e.clientX;
        pointerStartY = e.clientY;
        pointerLastX = e.clientX;
        pointerLastY = e.clientY;
        pointerMovedPastThreshold = false;
      }
      return;
    }

    // Interior mode (not inspecting a prop): primary mouse button or canvas touch drag-to-look (NO PointerLock!)
    // Tracks canvas pointerId cleanly even while another thumb holds #mobile-joystick-root.
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (activePointerId !== null) return;

    activePointerId = e.pointerId;
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
    pointerLastX = e.clientX;
    pointerLastY = e.clientY;
    pointerMovedPastThreshold = false;
    lastTouchMoveMs = pointerIsTouch ? performance.now() : 0;
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (disposed || activePointerId !== e.pointerId) return;

    const totalDx = e.clientX - pointerStartX;
    const totalDy = e.clientY - pointerStartY;
    const dx = e.clientX - pointerLastX;
    const dy = e.clientY - pointerLastY;
    pointerLastX = e.clientX;
    pointerLastY = e.clientY;

    const firstPersonActive =
      currentMode === 'interior' && inspectedProp === null && !cinemaTourActive;

    if (!pointerMovedPastThreshold) {
      if (Math.hypot(totalDx, totalDy) < POINTER_DRAG_THRESHOLD_PX) {
        return;
      }
      pointerMovedPastThreshold = true;
      setDraggingState(true);

      if (firstPersonActive) {
        cancelWalkTarget();
        if (activeTween) {
          cancelActiveTween(true);
        }
      }
    }

    if (firstPersonActive) {
      const isTouch = e.pointerType === 'touch';
      const sens = isTouch ? TOUCH_LOOK_SENSITIVITY : MOUSE_LOOK_SENSITIVITY;
      const deltaYaw = dx * sens;
      const deltaPitch = dy * sens;
      // Natural grab-and-drag look direction: dragging right/down pulls the room right/down with the gesture
      targetYaw = normalizeAngle(targetYaw + deltaYaw);
      targetPitch = clampInteriorPitch(targetPitch + deltaPitch);

      if (isTouch) {
        const now = performance.now();
        const moveMag = Math.hypot(dx, dy);
        if (moveMag >= 0.25) {
          const rawDtMs = lastTouchMoveMs > 0 ? now - lastTouchMoveMs : 16;
          const moveDtSec = clamp(rawDtMs / 1000, 0.008, 0.08);
          const instYawVel = clamp(
            deltaYaw / moveDtSec,
            -TOUCH_INERTIA_MAX_YAW_VEL,
            TOUCH_INERTIA_MAX_YAW_VEL,
          );
          const instPitchVel = clamp(
            deltaPitch / moveDtSec,
            -TOUCH_INERTIA_MAX_PITCH_VEL,
            TOUCH_INERTIA_MAX_PITCH_VEL,
          );
          if (touchSampledVelYaw === 0 && touchSampledVelPitch === 0) {
            touchSampledVelYaw = instYawVel;
            touchSampledVelPitch = instPitchVel;
          } else {
            const ema = clamp(1 - Math.exp(-26 * moveDtSec), 0.25, 0.72);
            touchSampledVelYaw += (instYawVel - touchSampledVelYaw) * ema;
            touchSampledVelPitch += (instPitchVel - touchSampledVelPitch) * ema;
          }
          lastTouchMoveMs = now;
        } else if (lastTouchMoveMs > 0 && now - lastTouchMoveMs > 16) {
          touchSampledVelYaw *= 0.5;
          touchSampledVelPitch *= 0.5;
        }
      }
    }
  };

  const onPointerUpOrCancel = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') {
      activeCanvasTouchIds.delete(e.pointerId);
    }
    if (activePointerId === e.pointerId) {
      const firstPersonActive =
        currentMode === 'interior' && inspectedProp === null && !cinemaTourActive;
      const canCoast =
        e.type === 'pointerup' &&
        e.pointerType === 'touch' &&
        pointerMovedPastThreshold &&
        firstPersonActive &&
        !store.getState().reducedMotion &&
        store.getState().portalModalProp === null &&
        lastTouchMoveMs > 0 &&
        performance.now() - lastTouchMoveMs < TOUCH_INERTIA_RECENT_MOVE_MS;

      if (canCoast) {
        touchVelYaw =
          Math.abs(touchSampledVelYaw) >= TOUCH_INERTIA_STOP_EPS
            ? clamp(
                touchSampledVelYaw,
                -TOUCH_INERTIA_MAX_YAW_VEL,
                TOUCH_INERTIA_MAX_YAW_VEL,
              )
            : 0;
        touchVelPitch =
          Math.abs(touchSampledVelPitch) >= TOUCH_INERTIA_STOP_EPS
            ? clamp(
                touchSampledVelPitch,
                -TOUCH_INERTIA_MAX_PITCH_VEL,
                TOUCH_INERTIA_MAX_PITCH_VEL,
              )
            : 0;
      } else {
        touchVelYaw = 0;
        touchVelPitch = 0;
      }

      touchSampledVelYaw = 0;
      touchSampledVelPitch = 0;
      lastTouchMoveMs = 0;
      activePointerId = null;
      pointerMovedPastThreshold = false;
    }
    if (activePointerId === null && activeCanvasTouchIds.size === 0) {
      setDraggingState(false);
    }
  };

  const onWheel = (e: WheelEvent): void => {
    if (disposed) return;
    if (cinemaTourActive) {
      stopCinemaTour();
    }
    if (
      activeTween &&
      (activeTween.kind === 'exterior' || activeTween.kind === 'prop_inspect')
    ) {
      cancelActiveTween(true);
    }
    if (
      currentMode === 'interior' &&
      cameraPerspective === 'third' &&
      inspectedProp === null &&
      !cinemaTourActive &&
      store.getState().portalModalProp === null
    ) {
      const base = THREE.MathUtils.lerp(
        TP_DEFAULT_ARM_DIST,
        TP_PORTRAIT_ARM_DIST,
        getPortraitFactor(),
      );
      const next = clamp(
        base + desiredArmDistOffset + e.deltaY * TP_WHEEL_ZOOM_STEP,
        TP_MIN_ARM_DIST,
        TP_MAX_ARM_DIST,
      );
      desiredArmDistOffset = next - base;
    }
  };

  const isMovementKeyCode = (code: string): boolean =>
    code === 'KeyW' ||
    code === 'KeyA' ||
    code === 'KeyS' ||
    code === 'KeyD' ||
    code === 'ArrowUp' ||
    code === 'ArrowDown' ||
    code === 'ArrowLeft' ||
    code === 'ArrowRight' ||
    code === 'KeyQ' ||
    code === 'KeyE' ||
    code === 'ShiftLeft' ||
    code === 'ShiftRight';

  const onKeyDown = (e: KeyboardEvent): void => {
    if (disposed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isEditableEventTarget(e.target) || isEditableEventTarget(document.activeElement)) {
      return;
    }

    // CRITICAL UX RULE: WASD / Arrow keys immediately cancel Cinema Tour from any mode.
    if (cinemaTourActive && isMovementKeyCode(e.code)) {
      stopCinemaTour();
      return;
    }

    if (currentMode !== 'interior' || inspectedProp !== null) return;
    if (store.getState().portalModalProp !== null) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) {
        triggerHop();
      }
      return;
    }
    if (e.code === 'KeyC' && !e.repeat) {
      setCameraPerspective(cameraPerspective === 'third' ? 'first' : 'third');
      return;
    }
    if (!isMovementKeyCode(e.code)) return;

    if (
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    if (e.code === 'KeyE' && store.getState().nearbyProp !== null) {
      // Yield [E] cleanly to nearby prop interaction so interacting never twitches camera yaw.
      return;
    }

    keysDown.add(e.code);

    if (e.code !== 'ShiftLeft' && e.code !== 'ShiftRight') {
      cancelWalkTarget();
      if (activeTween) {
        cancelActiveTween(true);
      }
    }
  };

  const onKeyUp = (e: KeyboardEvent): void => {
    keysDown.delete(e.code);
  };

  const clearTransientInputs = (): void => {
    keysDown.clear();
    activeCanvasTouchIds.clear();
    activePointerId = null;
    pointerMovedPastThreshold = false;
    sprintingNow = false;
    resetVirtualMove();
    resetTouchLookInertia();
    setDraggingState(false);
  };

  const onVisibilityChange = (): void => {
    if (document.hidden) {
      clearTransientInputs();
    }
  };

  controls.addEventListener('start', onOrbitStart);
  controls.addEventListener('end', onOrbitEnd);
  domElement.addEventListener('pointerdown', onUserInterruptTourCapture, {
    capture: true,
    passive: true,
  });
  domElement.addEventListener('wheel', onUserInterruptTourCapture, {
    capture: true,
    passive: true,
  });
  domElement.addEventListener('touchstart', onUserInterruptTourCapture, {
    capture: true,
    passive: true,
  });
  domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
  domElement.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUpOrCancel, { passive: true });
  window.addEventListener('pointercancel', onPointerUpOrCancel, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearTransientInputs);
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Two-way store synchronization (viewMode, inspectingProp, cinemaTourActive)
  const unsubscribeStore = store.subscribe((state) => {
    if (syncingStore || disposed) return;
    if (state.portalModalProp !== null) {
      if (keysDown.size > 0) {
        keysDown.clear();
      }
      resetVirtualMove();
      resetTouchLookInertia();
    }

    const v2 = readV2NavState(state);
    if (v2.cinemaTourActive === false && cinemaTourActive) {
      stopCinemaTour();
    } else if (v2.cinemaTourActive === true && !cinemaTourActive) {
      startCinemaTour();
      return;
    }

    if (v2.inspectingProp === null && inspectedProp !== null) {
      exitPropInspect();
      return;
    } else if (
      v2.inspectingProp !== undefined &&
      v2.inspectingProp !== null &&
      v2.inspectingProp !== inspectedProp
    ) {
      focusProp(v2.inspectingProp);
      return;
    }

    if (
      state.cameraPerspective &&
      state.cameraPerspective !== cameraPerspective
    ) {
      setCameraPerspective(state.cameraPerspective);
    }

    if (state.viewMode !== currentMode) {
      if (state.viewMode === 'interior') {
        enterCabin(state.activeAreaId ?? 'living');
      } else {
        setViewMode(state.viewMode);
      }
    }
  });

  // -------------------------------------------------------------------------
  // 10. Initial Pose Initialization
  // -------------------------------------------------------------------------
  if (currentMode === 'cutaway') {
    applyOrbitClampsForMode('cutaway');
    const pose = computeExteriorModePose('cutaway');
    camera.position.copy(pose.pos);
    controls.target.copy(pose.target);
    setCameraFovIfChanged(pose.fov);
    controls.enabled = true;
    controls.update();
  } else if (currentMode === 'interior') {
    const startArea = store.getState().activeAreaId ?? 'living';
    const vp = INTERIOR_VIEWPOINTS[startArea];
    const sampledFloorY = sampleFloorHeight(vp.position[0], vp.floorY, vp.position[2]);
    const floorY = sampledFloorY ?? vp.floorY;
    playerFootPos.set(vp.position[0], floorY, vp.position[2]);
    smoothedEyeY = floorY + EYE_HEIGHT;
    const angles = yawPitchFromDirection(
      vp.target[0] - vp.position[0],
      vp.target[1] - (floorY + EYE_HEIGHT),
      vp.target[2] - vp.position[2],
    );
    yaw = angles.yaw;
    avatarYaw = angles.yaw;
    pitch =
      cameraPerspective === 'third'
        ? clamp(angles.pitch + TP_ENTRY_PITCH_BIAS, TP_MIN_PITCH_RAD, TP_MAX_PITCH_RAD)
        : angles.pitch;
    targetYaw = yaw;
    targetPitch = pitch;
    controls.enabled = false;
    setCameraFovIfChanged(getModeFov('interior'));
    applyFirstPersonCamera(0, true);
    updateAvatarVisual(0, 0, store.getState().reducedMotion);
  } else {
    applyOrbitClampsForMode('isometric');
    const pose = computeExteriorModePose('isometric');
    camera.position.copy(pose.pos);
    controls.target.copy(pose.target);
    setCameraFovIfChanged(pose.fov);
    controls.enabled = true;
    controls.update();
  }
  applyRoofCutawayVisuals(cutawayFactor);

  // -------------------------------------------------------------------------
  // 11. Per-Frame Update Loop (60fps Zero-Alloc)
  // -------------------------------------------------------------------------
  const update = (dt: number): { cutawayFactor: number; isDragging: boolean } => {
    if (disposed) {
      return { cutawayFactor, isDragging: false };
    }

    const safeDt = Number.isFinite(dt) ? clamp(dt, 0, 0.05) : 0;
    const reducedMotion = store.getState().reducedMotion;

    // A0. Keep adaptive portrait/landscape FOV synchronized across live viewport resizes
    if (!activeTween && !cinemaTourActive && Math.abs(camera.aspect - lastObservedAspect) > 0.01) {
      lastObservedAspect = camera.aspect;
      if (inspectedProp !== null) {
        setCameraFovIfChanged(getPropInspectFov(inspectedBaseFov));
      } else {
        setCameraFovIfChanged(getModeFov(currentMode));
      }
    }

    // A. Compute Cinema Tour cutaway cue & smooth roof cutaway factor
    if (cinemaTourActive) {
      const tourDuration = reducedMotion
        ? CINEMA_TOUR_REDUCED_DURATION_SEC
        : CINEMA_TOUR_DURATION_SEC;
      tourElapsed = (tourElapsed + safeDt) % tourDuration;
      const progress = tourElapsed / tourDuration;

      // Subtle roof cutaway lift ONLY during Act 4 High Cutaway Sweep (progress ~0.69..0.92)
      const cutawayRise = smoothstepRange(0.69, 0.76, progress);
      const cutawaySettle = 1 - smoothstepRange(0.85, 0.92, progress);
      tourCutawayTarget = clamp01(cutawayRise * cutawaySettle);

      // Evaluate smooth closed Catmull-Rom camera & lookAt splines (zero alloc)
      cinemaTourCamCurve.getPointAt(progress, scratchTourPos);
      cinemaTourTargetCurve.getPointAt(progress, scratchTourTarget);

      // Portrait adaptive pullback so the obsidian plinth never crops on mobile portrait
      const portraitFactor = getPortraitFactor();
      if (portraitFactor > 0.001) {
        const distScale = THREE.MathUtils.lerp(
          1,
          CINEMA_TOUR_PORTRAIT_DISTANCE_SCALE,
          portraitFactor,
        );
        scratchTourOffset.subVectors(scratchTourPos, scratchTourTarget);
        scratchTourPos.copy(scratchTourTarget).addScaledVector(scratchTourOffset, distScale);
      }

      const tourFov = THREE.MathUtils.lerp(
        getModeFov('isometric'),
        getModeFov('cutaway'),
        tourCutawayTarget,
      );

      // Seamless entry blend from whatever camera pose the user started the tour from
      if (tourBlendElapsed < tourBlendDuration) {
        tourBlendElapsed = Math.min(tourBlendDuration, tourBlendElapsed + safeDt);
        const blendT = easeInOutCubic(tourBlendElapsed / Math.max(0.01, tourBlendDuration));
        camera.position.lerpVectors(tourEntryPos, scratchTourPos, blendT);
        scratchLookTarget.lerpVectors(tourEntryTarget, scratchTourTarget, blendT);
        setCameraFovIfChanged(THREE.MathUtils.lerp(tourEntryFov, tourFov, blendT));
      } else {
        camera.position.copy(scratchTourPos);
        scratchLookTarget.copy(scratchTourTarget);
        setCameraFovIfChanged(tourFov);
      }

      controls.target.copy(scratchLookTarget);
      camera.up.set(0, 1, 0);
      camera.lookAt(scratchLookTarget);

      // Smoothly cycle all 4 seasons across the 32s cinema loop
      const nextSeason = (((tourStartSeason + progress * 4) % 4) + 4) % 4;
      syncingStore = true;
      try {
        store.setSeasonContinuous(nextSeason);
      } finally {
        syncingStore = false;
      }
    }

    const targetCutaway = cinemaTourActive
      ? tourCutawayTarget
      : currentMode === 'cutaway'
        ? 1
        : 0;
    const cutawayDiff = targetCutaway - cutawayFactor;
    if (Math.abs(cutawayDiff) < 0.0005) {
      cutawayFactor = targetCutaway;
    } else {
      const rate = reducedMotion ? 44 : 5.5;
      cutawayFactor += cutawayDiff * (1 - Math.exp(-rate * safeDt));
      if (Math.abs(targetCutaway - cutawayFactor) < 0.0005) {
        cutawayFactor = targetCutaway;
      }
    }
    applyRoofCutawayVisuals(cutawayFactor);

    if (cinemaTourActive) {
      hideAvatar();
      return { cutawayFactor, isDragging };
    }

    // B. Active Camera Fly-To / Look / Prop-Inspect Tween
    if (activeTween) {
      activeTween.elapsed += safeDt;
      const rawT = clamp01(activeTween.elapsed / activeTween.duration);
      const easeT = easeInOutCubic(rawT);

      if (activeTween.controlPos) {
        // Quadratic Bezier: (1-t)^2 * P0 + 2(1-t)t * P1 + t^2 * P2
        const omt = 1 - easeT;
        const w0 = omt * omt;
        const w1 = 2 * omt * easeT;
        const w2 = easeT * easeT;
        camera.position.set(
          w0 * activeTween.startPos.x + w1 * activeTween.controlPos.x + w2 * activeTween.endPos.x,
          w0 * activeTween.startPos.y + w1 * activeTween.controlPos.y + w2 * activeTween.endPos.y,
          w0 * activeTween.startPos.z + w1 * activeTween.controlPos.z + w2 * activeTween.endPos.z,
        );
      } else {
        camera.position.lerpVectors(activeTween.startPos, activeTween.endPos, easeT);
      }

      scratchLookTarget.lerpVectors(activeTween.startTarget, activeTween.endTarget, easeT);
      const nextFov = THREE.MathUtils.lerp(activeTween.startFov, activeTween.endFov, easeT);
      setCameraFovIfChanged(nextFov);

      const isOrbitTween =
        activeTween.kind === 'exterior' || activeTween.kind === 'prop_inspect';
      if (isOrbitTween) {
        controls.target.copy(scratchLookTarget);
        camera.lookAt(scratchLookTarget);
      } else {
        camera.up.set(0, 1, 0);
        camera.lookAt(scratchLookTarget);
        // Keep yaw/pitch synced live during interior fly/look tweens for minimap radar
        const liveAngles = yawPitchFromDirection(
          scratchLookTarget.x - camera.position.x,
          scratchLookTarget.y - camera.position.y,
          scratchLookTarget.z - camera.position.z,
        );
        yaw = liveAngles.yaw;
        pitch = liveAngles.pitch;
        targetYaw = yaw;
        targetPitch = pitch;
      }

      if (rawT >= 1) {
        const finished = activeTween;
        activeTween = null;

        if (finished.kind === 'exterior') {
          flushOrbitMomentum();
        } else if (finished.kind === 'prop_inspect') {
          applyOrbitClampsForPropInspect(finished.endPos, finished.endTarget);
          controls.enabled = true;
          flushOrbitMomentum();
        } else {
          playerFootPos.set(
            finished.destFootPos.x,
            finished.destFloorY,
            finished.destFootPos.z,
          );
          const groundedY = sampleFloorHeight(playerFootPos.x, playerFootPos.y, playerFootPos.z);
          if (groundedY !== null) {
            playerFootPos.y = groundedY;
          }
          smoothedEyeY = playerFootPos.y + EYE_HEIGHT;
          resetHopState();
          yaw = finished.destYaw;
          pitch = clampInteriorPitch(finished.destPitch);
          targetYaw = yaw;
          targetPitch = pitch;
          applyFirstPersonCamera(0, true);
          updateAvatarVisual(safeDt, 0, reducedMotion);
          syncPoseToStore(true);
        }
      } else if (currentMode === 'interior' && inspectedProp === null) {
        updateAvatarVisual(safeDt, 0, reducedMotion);
        storeSyncAccumulator += safeDt;
        syncPoseToStore(false);
      } else {
        hideAvatar();
      }

      return { cutawayFactor, isDragging };
    }

    // C. Exterior States (`isometric` & `cutaway`) OR Close-Up Prop Inspector -> Damped OrbitControls
    if (inspectedProp !== null || currentMode !== 'interior') {
      hideAvatar();
      controls.update();
      return { cutawayFactor, isDragging };
    }

    // D. Interior State (`interior`) -> First-Person GTA Movement + BVH Sliding Collision
    const modalOpen = store.getState().portalModalProp !== null;

    // 1. Q / E gentle turn fallback (yield E when a nearby interactable prop claims [E])
    if (!modalOpen) {
      const eTurns = keysDown.has('KeyE') && store.getState().nearbyProp === null;
      const turnInput = (keysDown.has('KeyQ') ? 1 : 0) - (eTurns ? 1 : 0);
      if (turnInput !== 0) {
        resetTouchLookInertia();
        targetYaw = normalizeAngle(targetYaw + turnInput * KEY_TURN_SPEED * safeDt);
      }
    }

    // 1b. Silky iOS-style touch look deceleration inertia
    if (touchVelYaw !== 0 || touchVelPitch !== 0) {
      if (reducedMotion || modalOpen || activePointerId !== null) {
        touchVelYaw = 0;
        touchVelPitch = 0;
      } else {
        targetYaw = normalizeAngle(targetYaw + touchVelYaw * safeDt);
        const nextPitch = targetPitch + touchVelPitch * safeDt;
        const clampedPitch = clampInteriorPitch(nextPitch);
        if (clampedPitch !== nextPitch) {
          targetPitch = clampedPitch;
          touchVelPitch = 0;
        } else {
          targetPitch = nextPitch;
        }
        const decay = Math.exp(-TOUCH_INERTIA_DECAY * safeDt);
        touchVelYaw *= decay;
        touchVelPitch *= decay;
        if (Math.abs(touchVelYaw) < TOUCH_INERTIA_STOP_EPS) {
          touchVelYaw = 0;
        }
        if (Math.abs(touchVelPitch) < TOUCH_INERTIA_STOP_EPS) {
          touchVelPitch = 0;
        }
      }
    }

    // 2. Desired horizontal velocity (manual WASD/Arrows, virtual joystick w/ rim sprint, or tap-to-move)
    let desiredVx = 0;
    let desiredVz = 0;
    sprintingNow = false;

    if (!modalOpen) {
      const keyFwd =
        (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
        (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
      const keyStrafe =
        (keysDown.has('KeyD') || keysDown.has('ArrowRight') ? 1 : 0) -
        (keysDown.has('KeyA') || keysDown.has('ArrowLeft') ? 1 : 0);
      const hasKeyInput = keyFwd !== 0 || keyStrafe !== 0;

      const virtMag = Math.hypot(virtualMoveX, virtualMoveY);
      if (virtMag > VIRTUAL_MOVE_WALK_CANCEL_THRESHOLD) {
        cancelWalkTarget();
      }
      const hasVirtInput =
        virtMag > (walkTarget ? VIRTUAL_MOVE_WALK_CANCEL_THRESHOLD : VIRTUAL_MOVE_DEADZONE);

      if (hasKeyInput || hasVirtInput) {
        let moveFwd = 0;
        let moveStrafe = 0;
        let speed = 0;
        const shiftHeld = keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');
        const virtRimSprint = hasVirtInput && virtMag > VIRTUAL_SPRINT_RIM_THRESHOLD;

        if (hasKeyInput && !hasVirtInput) {
          const inputLen = Math.hypot(keyFwd, keyStrafe);
          moveFwd = keyFwd / inputLen;
          moveStrafe = keyStrafe / inputLen;
          speed = shiftHeld ? SPRINT_SPEED : WALK_SPEED;
          sprintingNow = shiftHeld;
        } else if (!hasKeyInput && hasVirtInput) {
          moveFwd = virtualMoveY / virtMag;
          moveStrafe = virtualMoveX / virtMag;
          speed = computeVirtualMoveSpeed(virtMag);
          sprintingNow = virtRimSprint;
        } else {
          const keyLen = Math.hypot(keyFwd, keyStrafe);
          const combinedFwd = keyFwd / keyLen + virtualMoveY;
          const combinedStrafe = keyStrafe / keyLen + virtualMoveX;
          const combinedLen = Math.hypot(combinedFwd, combinedStrafe);
          if (combinedLen > 1e-4) {
            moveFwd = combinedFwd / combinedLen;
            moveStrafe = combinedStrafe / combinedLen;
            const keySpeed = shiftHeld ? SPRINT_SPEED : WALK_SPEED;
            const virtSpeed = computeVirtualMoveSpeed(virtMag);
            speed = Math.max(keySpeed, virtSpeed) * Math.min(1, combinedLen);
            sprintingNow = shiftHeld || virtRimSprint;
          }
        }

        if (speed > 0) {
          // Forward = (sin(yaw), cos(yaw)); Right = (-cos(yaw), sin(yaw))
          const sinY = Math.sin(yaw);
          const cosY = Math.cos(yaw);
          desiredVx = (sinY * moveFwd - cosY * moveStrafe) * speed;
          desiredVz = (cosY * moveFwd + sinY * moveStrafe) * speed;
        }
      } else if (walkTarget) {
        const toX = walkTarget.x - playerFootPos.x;
        const toZ = walkTarget.z - playerFootPos.z;
        const dist = Math.hypot(toX, toZ);
        if (dist < 0.22) {
          cancelWalkTarget();
        } else {
          const speedScale = dist < 0.45 ? clamp(dist / 0.45, 0.3, 1) : 1;
          const speed = WALK_SPEED * speedScale;
          desiredVx = (toX / dist) * speed;
          desiredVz = (toZ / dist) * speed;

          // Gently steer gaze toward walk direction unless user is actively looking around
          if (!isDragging) {
            const desiredWalkYaw = Math.atan2(toX, toZ);
            const deltaYaw = shortestAngleDelta(targetYaw, desiredWalkYaw);
            targetYaw = normalizeAngle(
              targetYaw + deltaYaw * (1 - Math.exp(-5.0 * safeDt)),
            );
          }

          // Stuck guard: stop auto-walk cleanly if blocked by wall/furniture
          stuckWindowElapsed += safeDt;
          if (stuckWindowElapsed >= 0.45) {
            const moved = Math.hypot(
              playerFootPos.x - stuckAnchorXZ.x,
              playerFootPos.z - stuckAnchorXZ.y,
            );
            if (moved < 0.04) {
              cancelWalkTarget();
              desiredVx = 0;
              desiredVz = 0;
            } else {
              stuckWindowElapsed = 0;
              stuckAnchorXZ.set(playerFootPos.x, playerFootPos.z);
            }
          }
        }
      }
    }

    // 3. Smooth look damping (yaw & pitch)
    if (reducedMotion) {
      yaw = targetYaw;
      pitch = clampInteriorPitch(targetPitch);
    } else {
      const lookBlend = 1 - Math.exp(-22 * safeDt);
      yaw = normalizeAngle(yaw + shortestAngleDelta(yaw, targetYaw) * lookBlend);
      pitch = clampInteriorPitch(pitch + (targetPitch - pitch) * lookBlend);
    }

    // 4. Smooth velocity acceleration / deceleration
    const hasInput = desiredVx !== 0 || desiredVz !== 0;
    const velLambda = reducedMotion ? 40 : hasInput ? 14 : 16;
    const velBlend = 1 - Math.exp(-velLambda * safeDt);
    velocityXZ.x += (desiredVx - velocityXZ.x) * velBlend;
    velocityXZ.y += (desiredVz - velocityXZ.y) * velBlend;
    if (!hasInput && velocityXZ.lengthSq() < 2.5e-5) {
      velocityXZ.set(0, 0);
    }

    // 5. Substepped BVH sliding collision & floor/stair grounding
    const prevMoveX = playerFootPos.x;
    const prevMoveZ = playerFootPos.z;
    if (velocityXZ.x !== 0 || velocityXZ.y !== 0) {
      resolvePlayerMoveXZ(velocityXZ.x * safeDt, velocityXZ.y * safeDt);
    }
    const actualMoveSpeed =
      safeDt > 1e-4
        ? Math.hypot(playerFootPos.x - prevMoveX, playerFootPos.z - prevMoveZ) / safeDt
        : 0;

    // 5b. GTA-style character body steering toward actual horizontal velocity vector
    const velMag = velocityXZ.length();
    if (velMag > 0.08) {
      const desiredBodyYaw = Math.atan2(velocityXZ.x, velocityXZ.y);
      if (reducedMotion) {
        avatarYaw = desiredBodyYaw;
      } else {
        const turnBlend = 1 - Math.exp(-TP_AVATAR_TURN_LAMBDA * safeDt);
        avatarYaw = normalizeAngle(
          avatarYaw + shortestAngleDelta(avatarYaw, desiredBodyYaw) * turnBlend,
        );
      }
    }

    // 5c. Joyful hop vertical physics integration (gravity = -16.5 m/s^2)
    if (safeDt > 0 && (!isGroundedFlag || hopOffsetY > 0 || hopVelY !== 0)) {
      hopVelY += HOP_GRAVITY * safeDt;
      hopOffsetY += hopVelY * safeDt;
      if (hopOffsetY <= 0) {
        hopOffsetY = 0;
        hopVelY = 0;
        isGroundedFlag = true;
      } else {
        isGroundedFlag = false;
      }
    }

    // 6. Smooth vertical eye height damping across steps, ramps & L-turn stairs
    const targetEyeY = playerFootPos.y + EYE_HEIGHT;
    const eyeDiff = targetEyeY - smoothedEyeY;
    if (Math.abs(eyeDiff) < 1e-4 || reducedMotion) {
      smoothedEyeY = targetEyeY;
    } else {
      smoothedEyeY += eyeDiff * (1 - Math.exp(-16 * safeDt));
    }

    applyFirstPersonCamera(safeDt, false);
    updateAvatarVisual(safeDt, Math.min(actualMoveSpeed, SPRINT_SPEED), reducedMotion);

    // 7. Throttled live store sync (playerPos, playerYaw, resolved activeAreaId)
    storeSyncAccumulator += safeDt;
    syncPoseToStore(false);

    return { cutawayFactor, isDragging };
  };

  const getPlayerPose = (): {
    position: [number, number, number];
    yaw: number;
    pitch: number;
  } => ({
    position: [playerFootPos.x, smoothedEyeY + hopOffsetY, playerFootPos.z],
    yaw,
    pitch,
  });

  const getCutawayFactor = (): number => cutawayFactor;

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    cinemaTourActive = false;
    inspectedProp = null;
    inspectSavedState = null;

    unsubscribeStore();
    controls.removeEventListener('start', onOrbitStart);
    controls.removeEventListener('end', onOrbitEnd);
    domElement.removeEventListener('pointerdown', onUserInterruptTourCapture, true);
    domElement.removeEventListener('wheel', onUserInterruptTourCapture, true);
    domElement.removeEventListener('touchstart', onUserInterruptTourCapture, true);
    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('wheel', onWheel);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUpOrCancel);
    window.removeEventListener('pointercancel', onPointerUpOrCancel);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', clearTransientInputs);
    document.removeEventListener('visibilitychange', onVisibilityChange);

    clearTransientInputs();
    resetHopState();
    controls.dispose();

    avatar.dispose();
    avatar.group.parent?.remove(avatar.group);

    floorBVHBundle?.geometry.dispose();
    blockerBVHBundle?.geometry.dispose();
    for (let i = 0; i < roofTargets.ownedClones.length; i++) {
      roofTargets.ownedClones[i]!.dispose();
    }
  };

  return {
    avatarGroup: avatar.group,
    update,
    setViewMode,
    setCameraPerspective,
    getCameraPerspective,
    flyToArea,
    flyToJapanZone,
    startGamePlay,
    triggerHop,
    isGrounded,
    isSprinting,
    enterCabin,
    exitToExterior,
    focusProp,
    exitPropInspect,
    startCinemaTour,
    stopCinemaTour,
    isCinemaTourActive,
    isTransitioning,
    moveToPoint,
    setVirtualMove,
    getPlayerPose,
    getCutawayFactor,
    dispose,
  };
}
