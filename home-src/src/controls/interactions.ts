import * as THREE from 'three';
import {
  CABIN_ARCHITECTURE,
  CABIN_PROPS,
  CABIN_PROPS_BY_NAME,
  type AreaId,
  type PropNodeName,
} from '../scene/cabinContract';
import type { LoadedCabin } from '../scene/cabinLoader';
import type { CabinStore, ViewMode } from '../state/cabinStore';

export interface InteractionCallbacks {
  onEnterArea?: (areaId: AreaId) => void;
  onOpenPortal?: (propName: PropNodeName) => void;
  onFocusProp?: (propName: PropNodeName) => void;
  onToggleAudio?: (enabled: boolean) => void;
  onTapFloor?: (worldPoint: THREE.Vector3) => void;
}

export interface CabinInteractions {
  update(dt: number, elapsedTime: number): void;
  triggerProp(propName: PropNodeName): void;
  getHoveredProp(): PropNodeName | null;
  getNearbyProp(): PropNodeName | null;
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

interface PropHighlightTrack {
  readonly propName: PropNodeName;
  readonly entries: readonly HighlightMaterialEntry[];
  readonly tint: THREE.Color;
  weight: number;
  dirty: boolean;
}

interface BlindSlatRecord {
  readonly node: THREE.Object3D;
  readonly baseY: number;
  openProgress: number;
}

const CLICK_DRAG_THRESHOLD_PX = 6;
const HOVER_THROTTLE_MS = 32;
const INTERIOR_CLICK_MAX_DIST = 9.0;
const INTERIOR_FLOOR_MAX_DIST = 18.0;
const PROXIMITY_MIN_RADIUS = 2.35;
const PROXIMITY_MAX_VERTICAL_DELTA = 1.65;
const PROXIMITY_MIN_FACING_DOT = -0.15;
const PROXIMITY_FACING_BONUS = 0.85;
const WALKABLE_MIN_NORMAL_Y = 0.45;
const BLIND_LIFT_RATIO = 0.18;
const BLIND_OPEN_TILT_RAD = 0.08;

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
]);

const DOORWAY_PROPS = new Set<PropNodeName>([
  'Prop_Front_Door',
  'Prop_Patio_Door',
]);

const WARM_AMBER_HIGHLIGHT = new THREE.Color('#f59e0b');
const CYAN_MINT_HIGHLIGHT = new THREE.Color('#2dd4bf');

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
  propName: PropNodeName,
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
): CabinInteractions {
  let disposed = false;
  let hoveredProp: PropNodeName | null = null;
  let nearbyProp: PropNodeName | null = null;

  // Ensure static world matrices (including invisible Col_Walkable) are up to date.
  loadedCabin.root.updateWorldMatrix(true, true);

  // -------------------------------------------------------------------------
  // 1. Prop Raycast Lookup, Cached World Anchors & Highlight Material Clones
  // -------------------------------------------------------------------------
  const emissiveMeshSet = new Set<THREE.Mesh>(loadedCabin.emissiveMeshes);
  const propMeshToName = new Map<THREE.Object3D, PropNodeName>();
  const propRaycastTargets: THREE.Mesh[] = [];
  const registeredRaycastMeshes = new Set<THREE.Mesh>();

  const clonedMaterialsToDispose: THREE.MeshStandardMaterial[] = [];
  const originalMaterials: OriginalMaterialRecord[] = [];
  const highlightTracks = new Map<PropNodeName, PropHighlightTrack>();

  const registerRaycastMesh = (mesh: THREE.Mesh, propName: PropNodeName): void => {
    if (registeredRaycastMeshes.has(mesh)) return;
    registeredRaycastMeshes.add(mesh);
    propMeshToName.set(mesh, propName);
    propRaycastTargets.push(mesh);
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

        // NEVER overwrite HDR Emissive_* fixtures managed every frame by lighting.ts.
        if (
          emissiveMeshSet.has(child) ||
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

    highlightTracks.set(propName, {
      propName,
      entries: propHighlightEntries,
      tint: CYAN_HIGHLIGHT_PROPS.has(propName)
        ? CYAN_MINT_HIGHLIGHT
        : WARM_AMBER_HIGHLIGHT,
      weight: 0,
      dirty: false,
    });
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

  // Walkable floor + wall blocker meshes inside invisible Col_Walkable.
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

  // Cached world anchor positions for proximity detection (all 13 props, plus all 8 garden bollards).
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
  const { vinylPlatter, pillBoxLid, weatherAnemometer, blindSlats } =
    loadedCabin.propAnimNodes;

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

  const initialState = store.getState();
  let frontDoorAngle = initialState.frontDoorOpen
    ? frontDoorOpenAngle
    : frontDoorClosedAngle;
  let patioSlideOffset = initialState.patioDoorOpen
    ? patioOpenOffset
    : patioClosedOffset;
  let dimmerKnobAngle = clamp01(initialState.mainLightDimmer) * dimmerRangeMax;
  let vinylSpinSpeed =
    initialState.vinylPlaying || initialState.audioEnabled
      ? vinylTargetRpmRadPerSec
      : 0;
  let pillLidAngle =
    initialState.pillTakenToday || initialState.portalModalProp === 'Prop_Pill_Box'
      ? pillLidOpenRad
      : pillLidClosedRad;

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
  };

  // Apply initial transforms immediately before frame 0 renders.
  applyDoorAndPropTransforms();

  // -------------------------------------------------------------------------
  // 3. Pre-Allocated Raycaster & Scratch Math Objects (Zero Per-Frame GC)
  // -------------------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const rayHits: THREE.Intersection[] = [];
  const losHits: THREE.Intersection[] = [];
  const tmpCamPos = new THREE.Vector3();
  const tmpCamForward = new THREE.Vector3();
  const tmpToProp = new THREE.Vector3();
  const tmpWorldNormal = new THREE.Vector3();
  const tmpNormalMatrix = new THREE.Matrix3();

  // Pointer & gesture disambiguation state
  const activePointers = new Set<number>();
  let primaryPointerId: number | null = null;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let maxDragDist = 0;
  let multiTouchGesture = false;
  let lastHoverRaycastMs = 0;

  const setHoveredProp = (next: PropNodeName | null): void => {
    if (hoveredProp === next) return;
    hoveredProp = next;
    domElement.style.cursor = next ? 'pointer' : '';
  };

  const computeNdcFromClient = (clientX: number, clientY: number): boolean => {
    const rect = domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    pointerNdc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    return true;
  };

  const raycastPropsAtPointer = (
    clientX: number,
    clientY: number,
    maxDistance: number,
    checkInteriorWallOcclusion: boolean,
  ): PropNodeName | null => {
    if (propRaycastTargets.length === 0) return null;
    if (!computeNdcFromClient(clientX, clientY)) return null;

    raycaster.near = 0;
    raycaster.far = maxDistance;
    raycaster.setFromCamera(pointerNdc, camera);
    rayHits.length = 0;
    raycaster.intersectObjects(propRaycastTargets, false, rayHits);

    for (let i = 0; i < rayHits.length; i += 1) {
      const hit = rayHits[i]!;
      const mapped = propMeshToName.get(hit.object);
      if (!mapped) continue;

      if (
        checkInteriorWallOcclusion &&
        !DOORWAY_PROPS.has(mapped) &&
        wallBlockerTargets.length > 0 &&
        hit.distance > 0.18
      ) {
        // Recessed firebox interior sits up to ~0.52m behind its front Col_Walls blocker plane.
        const wallMargin = mapped === 'Prop_Fireplace' ? 0.58 : 0.12;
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

      return mapped;
    }
    return null;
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
    raycaster.far = INTERIOR_FLOOR_MAX_DIST;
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
  ): boolean => {
    if (wallBlockerTargets.length === 0 || distance <= 0.16) return false;
    raycaster.near = 0.05;
    raycaster.far = Math.max(0.06, distance - 0.12);
    raycaster.set(origin, direction);
    losHits.length = 0;
    raycaster.intersectObjects(wallBlockerTargets, false, losHits);
    return losHits.length > 0;
  };

  // -------------------------------------------------------------------------
  // 4. Complete 3D Prop Action Dispatch (`triggerProp`)
  // -------------------------------------------------------------------------
  const triggerProp = (propName: PropNodeName): void => {
    if (disposed) return;

    if (PORTAL_PROPS.has(propName)) {
      store.setState({
        portalModalProp: propName,
        focusedProp: propName,
      });
      callbacks?.onOpenPortal?.(propName);
      callbacks?.onFocusProp?.(propName);
      return;
    }

    switch (propName) {
      case 'Prop_Front_Door':
      case 'Prop_Patio_Door':
      case 'Prop_Fireplace':
      case 'Prop_Main_Dimmer':
      case 'Prop_Desk_Lamp':
      case 'Prop_Loft_Blinds':
      case 'Prop_Bedside_Lamp':
      case 'Prop_Garden_Lights':
        store.toggleProp(propName);
        callbacks?.onFocusProp?.(propName);
        return;

      case 'Prop_Vinyl_Player': {
        store.toggleProp(propName);
        const nextEnabled = store.getState().audioEnabled;
        callbacks?.onToggleAudio?.(nextEnabled);
        callbacks?.onFocusProp?.(propName);
        return;
      }

      case 'Prop_Weather_Station':
        store.setState({
          openCardAreaId: 'deck',
          focusedProp: propName,
        });
        callbacks?.onFocusProp?.(propName);
        return;

      default:
        return;
    }
  };

  // -------------------------------------------------------------------------
  // 5. DOM Pointer & Keyboard Event Listeners
  // -------------------------------------------------------------------------
  const onPointerDown = (event: PointerEvent): void => {
    if (disposed || event.target !== domElement) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    activePointers.add(event.pointerId);
    if (activePointers.size > 1) {
      multiTouchGesture = true;
      primaryPointerId = null;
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
      if (maxDragDist >= CLICK_DRAG_THRESHOLD_PX) {
        setHoveredProp(null);
      }
      return;
    }

    // Skip hover raycasts on touch devices, multi-touch, or when a modal overlays the stage.
    if (
      event.pointerType === 'touch' ||
      activePointers.size > 0 ||
      event.target !== domElement
    ) {
      if (event.target !== domElement) {
        setHoveredProp(null);
      }
      return;
    }

    const state = store.getState();
    if (state.portalModalProp !== null) {
      setHoveredProp(null);
      return;
    }

    const now = performance.now();
    if (now - lastHoverRaycastMs < HOVER_THROTTLE_MS) {
      return;
    }
    lastHoverRaycastMs = now;

    const isInterior = state.viewMode === 'interior';
    const maxDist = isInterior ? INTERIOR_CLICK_MAX_DIST : Infinity;
    const hitProp = raycastPropsAtPointer(
      event.clientX,
      event.clientY,
      maxDist,
      isInterior,
    );
    setHoveredProp(hitProp);
  };

  const onPointerUp = (event: PointerEvent): void => {
    if (disposed) return;
    activePointers.delete(event.pointerId);

    const wasPrimary =
      primaryPointerId !== null && event.pointerId === primaryPointerId;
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

    if (!wasPrimary || wasMultiTouch || event.target !== domElement) return;
    if (finalDist >= CLICK_DRAG_THRESHOLD_PX) return;

    const state = store.getState();
    if (state.portalModalProp !== null) return;

    const isInterior = state.viewMode === 'interior';
    const maxPropDist = isInterior ? INTERIOR_CLICK_MAX_DIST : Infinity;
    const hitProp = raycastPropsAtPointer(
      event.clientX,
      event.clientY,
      maxPropDist,
      isInterior,
    );

    if (hitProp) {
      // Special delight: clicking Front Door from overview/cutaway opens it & flies inside!
      if (
        hitProp === 'Prop_Front_Door' &&
        (state.viewMode === 'isometric' || state.viewMode === 'cutaway')
      ) {
        if (!state.frontDoorOpen) {
          store.toggleProp('Prop_Front_Door');
        } else {
          store.setState({ focusedProp: 'Prop_Front_Door' });
        }
        callbacks?.onFocusProp?.('Prop_Front_Door');
        callbacks?.onEnterArea?.('living');
        return;
      }

      triggerProp(hitProp);
      return;
    }

    // Mobile & desktop effortless tap-to-walk on walkable floors in interior mode.
    if (state.viewMode === 'interior' && callbacks?.onTapFloor) {
      const floorPoint = raycastWalkableFloorAtPointer(
        event.clientX,
        event.clientY,
      );
      if (floorPoint) {
        callbacks.onTapFloor(floorPoint);
      }
    }
  };

  const onPointerCancel = (event: PointerEvent): void => {
    activePointers.delete(event.pointerId);
    if (primaryPointerId === event.pointerId) {
      primaryPointerId = null;
    }
    if (activePointers.size === 0) {
      multiTouchGesture = false;
    }
    setHoveredProp(null);
  };

  const onPointerLeave = (): void => {
    setHoveredProp(null);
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
    if (state.portalModalProp !== null) return;

    const targetProp =
      state.viewMode === 'interior' ? nearbyProp : hoveredProp;
    if (!targetProp) return;

    event.preventDefault();

    if (
      targetProp === 'Prop_Front_Door' &&
      (state.viewMode === 'isometric' || state.viewMode === 'cutaway')
    ) {
      if (!state.frontDoorOpen) {
        store.toggleProp('Prop_Front_Door');
      } else {
        store.setState({ focusedProp: 'Prop_Front_Door' });
      }
      callbacks?.onFocusProp?.('Prop_Front_Door');
      callbacks?.onEnterArea?.('living');
      return;
    }

    triggerProp(targetProp);
  };

  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointermove', onPointerMove);
  domElement.addEventListener('pointerup', onPointerUp);
  domElement.addEventListener('pointercancel', onPointerCancel);
  domElement.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('keydown', onKeyDown);

  // -------------------------------------------------------------------------
  // 6. Per-Frame GTA Proximity, Emissive Highlights & Damped Prop Animations
  // -------------------------------------------------------------------------
  const updateProximity = (viewMode: ViewMode): void => {
    if (viewMode !== 'interior') {
      if (nearbyProp !== null) {
        nearbyProp = null;
      }
      if (store.getState().nearbyProp !== null) {
        store.setState({ nearbyProp: null });
      }
      return;
    }

    camera.getWorldPosition(tmpCamPos);
    camera.getWorldDirection(tmpCamForward);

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
  };

  const updateHighlights = (
    dt: number,
    elapsedTime: number,
    reducedMotion: boolean,
  ): void => {
    const pulse = reducedMotion
      ? 0.24
      : Math.sin(elapsedTime * 4.5) * 0.14 + 0.22;

    for (const track of highlightTracks.values()) {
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
  };

  const updateAnimations = (dt: number, elapsedTime: number): void => {
    const state = store.getState();
    const rm = state.reducedMotion;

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
      }
    }

    // 3. Prop_Main_Dimmer: tactile rotary brushed-brass wall dial around X.
    const targetDimmerAngle = clamp01(state.mainLightDimmer) * dimmerRangeMax;
    if (dimmerKnobAngle !== targetDimmerAngle) {
      dimmerKnobAngle = dampValue(dimmerKnobAngle, targetDimmerAngle, 11.0, dt, rm);
      if (mainDimmerObj) {
        mainDimmerObj.rotation.x = dimmerBaseRotX + dimmerKnobAngle;
      }
    }

    // 4. Prop_Loft_Blinds: 16 motorized cedar slats smoothly tilting & gently lifting spacing.
    const targetBlindsOpen = clamp01(state.loftBlindsOpen);
    const slatCount = slatRecords.length;
    for (let i = 0; i < slatCount; i += 1) {
      const rec = slatRecords[i]!;
      if (rec.openProgress === targetBlindsOpen) continue;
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

    // 5. Prop_Vinyl_Player: heavy turntable platter spinning at 33⅓ RPM (3.49 rad/s) with inertia.
    if (vinylPlatter) {
      const spinning = state.vinylPlaying || state.audioEnabled;
      const targetVinylSpeed = spinning
        ? rm
          ? 1.0
          : vinylTargetRpmRadPerSec
        : 0;
      vinylSpinSpeed = dampValue(vinylSpinSpeed, targetVinylSpeed, 3.8, dt, rm);
      if (vinylSpinSpeed > 1e-4) {
        vinylPlatter.rotation.y =
          (vinylPlatter.rotation.y - vinylSpinSpeed * dt) % (Math.PI * 2);
      }
    }

    // 6. Prop_Pill_Box: smart smoked-acrylic lid hinging upward around rear X axis.
    const targetPillOpen =
      state.pillTakenToday || state.portalModalProp === 'Prop_Pill_Box';
    const targetPillAngle = targetPillOpen ? pillLidOpenRad : pillLidClosedRad;
    if (pillLidAngle !== targetPillAngle) {
      pillLidAngle = dampValue(pillLidAngle, targetPillAngle, 8.5, dt, rm);
      if (pillBoxLid) {
        pillBoxLid.rotation.x = pillLidBaseRotX + pillLidAngle;
      }
    }

    // 7. Prop_Weather_Station: anemometer wind-cups spinning scaled by seasonal wind speed.
    if (weatherAnemometer) {
      const weights = store.getSeasonWeights();
      const seasonalWind =
        2.15 * weights.spring +
        1.35 * weights.summer +
        3.35 * weights.autumn +
        4.65 * weights.winter;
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
  };

  const update = (dt: number, elapsedTime: number): void => {
    if (disposed) return;
    const safeDt = Number.isFinite(dt) ? Math.min(0.1, Math.max(0, dt)) : 0;
    const safeTime = Number.isFinite(elapsedTime) ? elapsedTime : 0;

    const state = store.getState();
    if (state.portalModalProp !== null && hoveredProp !== null) {
      setHoveredProp(null);
    }

    updateAnimations(safeDt, safeTime);
    updateProximity(state.viewMode);
    updateHighlights(safeDt, safeTime, state.reducedMotion);
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;

    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('pointermove', onPointerMove);
    domElement.removeEventListener('pointerup', onPointerUp);
    domElement.removeEventListener('pointercancel', onPointerCancel);
    domElement.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('keydown', onKeyDown);

    domElement.style.cursor = '';
    hoveredProp = null;
    nearbyProp = null;

    // Restore original shared materials on meshes before disposing our isolated clones
    // (textures stay intact and owned by loadedCabin.dispose()).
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
    dispose,
  };
}
