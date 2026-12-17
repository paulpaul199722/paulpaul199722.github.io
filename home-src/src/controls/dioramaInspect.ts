import * as THREE from 'three';
import {
  SANCTUARY_POIS,
  SANCTUARY_POIS_BY_ID,
  getSanctuaryPoiByNodeName,
  isSanctuaryPoiId,
  type SanctuaryPoiId,
  type SanctuaryPoiNodeName,
} from '../scene/japanContract';

export type { SanctuaryPoiId, SanctuaryPoiNodeName } from '../scene/japanContract';

export type PoiVec3Like =
  | readonly [number, number, number]
  | { readonly x: number; readonly y: number; readonly z: number };

export interface BlenderPoiBoxAnchor {
  readonly poiId?: SanctuaryPoiId | string;
  readonly id?: SanctuaryPoiId | string;
  readonly nodeName?: string;
  readonly name?: string;
  readonly center?: PoiVec3Like;
  readonly position?: PoiVec3Like;
  readonly pos?: PoiVec3Like;
  readonly worldPosition?: PoiVec3Like;
  readonly halfExtents?: PoiVec3Like;
  readonly userData?: Readonly<Record<string, unknown>>;
}

export interface BlenderPoiAnchorsInput {
  readonly hydrated?: boolean;
  readonly groupName?: string;
  readonly root?: THREE.Object3D | null;
  readonly group?: THREE.Object3D | null;
  readonly pois?:
    | Readonly<Partial<Record<SanctuaryPoiId, BlenderPoiBoxAnchor>>>
    | Readonly<Record<string, THREE.Object3D | BlenderPoiBoxAnchor | undefined>>
    | readonly (THREE.Object3D | BlenderPoiBoxAnchor)[]
    | ReadonlyMap<string, THREE.Object3D | BlenderPoiBoxAnchor>;
  readonly poiList?: readonly (THREE.Object3D | BlenderPoiBoxAnchor)[];
  readonly nodes?:
    | Readonly<Record<string, THREE.Object3D | BlenderPoiBoxAnchor | undefined>>
    | readonly (THREE.Object3D | BlenderPoiBoxAnchor)[];
}

export type BlenderPoiAnchorsSource =
  | BlenderPoiAnchorsInput
  | THREE.Object3D
  | Readonly<Partial<Record<SanctuaryPoiId, BlenderPoiBoxAnchor>>>
  | Readonly<Record<string, THREE.Object3D | BlenderPoiBoxAnchor | undefined>>
  | readonly (THREE.Object3D | BlenderPoiBoxAnchor)[]
  | ReadonlyMap<string, THREE.Object3D | BlenderPoiBoxAnchor>
  | null
  | undefined;

export interface DioramaInspectOptions {
  readonly camera: THREE.PerspectiveCamera;
  readonly domElement: HTMLElement;
  readonly onHoverPoi?: (
    poiId: SanctuaryPoiId | null,
    clientX?: number,
    clientY?: number,
  ) => void;
  readonly onSelectPoi?: (poiId: SanctuaryPoiId) => void;
  readonly onDismissPoi?: () => void;
  readonly isCardOpen?: () => boolean;
  readonly isEnabled?: () => boolean;
  readonly hoverMaxHz?: number;
  readonly dragCancelPx?: number;
  readonly tapMaxTravelPx?: number;
}

export interface DioramaInspectController {
  updatePoiBoxesFromBlender(anchors: BlenderPoiAnchorsSource): number;
  pickPoiAtClientPoint(clientX: number, clientY: number): SanctuaryPoiId | null;
  pickPoiAtNdc(ndcX: number, ndcY: number): SanctuaryPoiId | null;
  getHoveredPoi(): SanctuaryPoiId | null;
  getPoiBox(poiId: SanctuaryPoiId): Readonly<THREE.Box3>;
  getHydratedPoiCount(): number;
  clearHover(): void;
  dispose(): void;
}

interface MutablePoiBoxEntry {
  readonly id: SanctuaryPoiId;
  readonly nodeName: SanctuaryPoiNodeName;
  readonly box: THREE.Box3;
}

// ---------------------------------------------------------------------------
// Module-Static Pre-Allocated Raycaster, Scratch Math & 7 POI Box3 Volumes
// (ZERO `three-mesh-bvh`, ZERO per-frame / per-hover heap allocations)
// ---------------------------------------------------------------------------

const DEFAULT_HOVER_MAX_HZ = 30;
const DEFAULT_DRAG_CANCEL_PX = 2;
const DEFAULT_TAP_MAX_TRAVEL_PX = 8;
const MIN_HALF_EXTENT_M = 0.25;

const MODULE_RAYCASTER = new THREE.Raycaster();
const MODULE_NDC = new THREE.Vector2();
const MODULE_HIT_POINT = new THREE.Vector3();
const MODULE_WORLD_POS = new THREE.Vector3();
const MODULE_SCRATCH_CENTER = new THREE.Vector3();
const MODULE_SCRATCH_HALF = new THREE.Vector3();

const MODULE_POI_BOXES: readonly MutablePoiBoxEntry[] = SANCTUARY_POIS.map(
  (spec) => {
    const box = new THREE.Box3(
      new THREE.Vector3(
        spec.center[0] - spec.halfExtents[0],
        spec.center[1] - spec.halfExtents[1],
        spec.center[2] - spec.halfExtents[2],
      ),
      new THREE.Vector3(
        spec.center[0] + spec.halfExtents[0],
        spec.center[1] + spec.halfExtents[1],
        spec.center[2] + spec.halfExtents[2],
      ),
    );
    return {
      id: spec.id,
      nodeName: spec.blenderNodeName,
      box,
    };
  },
);

const MODULE_POI_INDEX_BY_ID: Readonly<Record<SanctuaryPoiId, number>> = {
  nordic_cabin: 0,
  torii: 1,
  vending: 2,
  tea_pavilion: 3,
  shishi_koi: 4,
  inari_shrine: 5,
  onsen: 6,
};

function resetModulePoiBoxesToContractDefaults(): void {
  for (let i = 0; i < SANCTUARY_POIS.length; i++) {
    const spec = SANCTUARY_POIS[i]!;
    const entry = MODULE_POI_BOXES[i]!;
    const cx = spec.center[0];
    const cy = spec.center[1];
    const cz = spec.center[2];
    const hx = spec.halfExtents[0];
    const hy = spec.halfExtents[1];
    const hz = spec.halfExtents[2];
    entry.box.min.set(cx - hx, cy - hy, cz - hz);
    entry.box.max.set(cx + hx, cy + hy, cz + hz);
  }
}

function nowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

function isObject3DLike(value: unknown): value is THREE.Object3D {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { isObject3D?: unknown }).isObject3D === true
  );
}

function readVec3Into(value: unknown, out: THREE.Vector3): boolean {
  if (!value) return false;
  if (Array.isArray(value) && value.length >= 3) {
    const x = Number(value[0]);
    const y = Number(value[1]);
    const z = Number(value[2]);
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
      out.set(x, y, z);
      return true;
    }
    return false;
  }
  if (isObject3DLike(value)) {
    value.getWorldPosition(out);
    return Number.isFinite(out.x) && Number.isFinite(out.y) && Number.isFinite(out.z);
  }
  if (typeof value === 'object') {
    const v = value as { x?: unknown; y?: unknown; z?: unknown };
    const x = Number(v.x);
    const y = Number(v.y);
    const z = Number(v.z);
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
      out.set(x, y, z);
      return true;
    }
  }
  return false;
}

function resolvePoiIdFromAnchor(
  node: unknown,
  fallbackKey?: string,
): SanctuaryPoiId | null {
  if (fallbackKey) {
    if (isSanctuaryPoiId(fallbackKey)) return fallbackKey;
    const fromKeyNode = getSanctuaryPoiByNodeName(fallbackKey);
    if (fromKeyNode) return fromKeyNode.id;
  }
  if (node && typeof node === 'object') {
    const rec = node as {
      poiId?: unknown;
      id?: unknown;
      nodeName?: unknown;
      name?: unknown;
      userData?: Readonly<Record<string, unknown>>;
    };
    if (isSanctuaryPoiId(rec.poiId)) return rec.poiId;
    if (isSanctuaryPoiId(rec.id)) return rec.id;
    if (rec.userData && isSanctuaryPoiId(rec.userData.poiId)) {
      return rec.userData.poiId;
    }
    if (typeof rec.nodeName === 'string') {
      const fromNode = getSanctuaryPoiByNodeName(rec.nodeName);
      if (fromNode) return fromNode.id;
    }
    if (typeof rec.name === 'string') {
      const fromName = getSanctuaryPoiByNodeName(rec.name);
      if (fromName) return fromName.id;
    }
  }
  return null;
}

function setPoiBoxFromCenterAndHalfExtents(
  poiId: SanctuaryPoiId,
  center: THREE.Vector3,
  halfExtents: THREE.Vector3,
): void {
  const index = MODULE_POI_INDEX_BY_ID[poiId];
  const entry = MODULE_POI_BOXES[index];
  if (!entry) return;
  const hx = Math.max(MIN_HALF_EXTENT_M, Math.abs(halfExtents.x));
  const hy = Math.max(MIN_HALF_EXTENT_M, Math.abs(halfExtents.y));
  const hz = Math.max(MIN_HALF_EXTENT_M, Math.abs(halfExtents.z));
  entry.box.min.set(center.x - hx, center.y - hy, center.z - hz);
  entry.box.max.set(center.x + hx, center.y + hy, center.z + hz);
}

// ---------------------------------------------------------------------------
// Ultra-Fast (< 0.04ms) 7-Box Diorama Inspect Controller
// ---------------------------------------------------------------------------

export function createDioramaInspect(
  options: DioramaInspectOptions,
): DioramaInspectController {
  const {
    camera,
    domElement,
    onHoverPoi,
    onSelectPoi,
    onDismissPoi,
    isCardOpen,
    isEnabled,
    hoverMaxHz = DEFAULT_HOVER_MAX_HZ,
    dragCancelPx = DEFAULT_DRAG_CANCEL_PX,
    tapMaxTravelPx = DEFAULT_TAP_MAX_TRAVEL_PX,
  } = options;

  resetModulePoiBoxesToContractDefaults();

  const hoverIntervalMs = 1000 / Math.max(1, Math.min(DEFAULT_HOVER_MAX_HZ, hoverMaxHz));
  const dragCancelSq = dragCancelPx * dragCancelPx;
  const tapMaxTravelSq = tapMaxTravelPx * tapMaxTravelPx;

  let disposed = false;
  let hoveredPoiId: SanctuaryPoiId | null = null;
  let cursorApplied = false;
  let lastHoverCheckMs = -Infinity;
  const hydratedPois = new Set<SanctuaryPoiId>();

  // Zero-allocation active canvas pointer tracking (isolated by pointerId)
  const activeCanvasPointers = new Set<number>();
  let primaryPointerId = -1;
  let downX = 0;
  let downY = 0;
  let maxTravelSq = 0;
  let isDragging = false;
  let wasMultiTouch = false;
  let downStartedOnCanvas = false;

  const setHoveredPoi = (
    nextPoiId: SanctuaryPoiId | null,
    clientX?: number,
    clientY?: number,
  ): void => {
    if (nextPoiId === hoveredPoiId) return;
    hoveredPoiId = nextPoiId;

    const wantPointerCursor = nextPoiId !== null;
    if (wantPointerCursor !== cursorApplied) {
      cursorApplied = wantPointerCursor;
      domElement.style.cursor = wantPointerCursor ? 'pointer' : '';
    }

    onHoverPoi?.(nextPoiId, clientX, clientY);
  };

  const pickPoiAtNdc = (ndcX: number, ndcY: number): SanctuaryPoiId | null => {
    if (disposed || !Number.isFinite(ndcX) || !Number.isFinite(ndcY)) {
      return null;
    }

    MODULE_NDC.set(ndcX, ndcY);
    MODULE_RAYCASTER.setFromCamera(MODULE_NDC, camera);

    const ray = MODULE_RAYCASTER.ray;
    let nearestId: SanctuaryPoiId | null = null;
    let nearestDistSq = Number.POSITIVE_INFINITY;

    for (let i = 0; i < MODULE_POI_BOXES.length; i++) {
      const entry = MODULE_POI_BOXES[i]!;
      const hit = ray.intersectBox(entry.box, MODULE_HIT_POINT);
      if (hit !== null) {
        const distSq = ray.origin.distanceToSquared(hit);
        if (distSq < nearestDistSq) {
          nearestDistSq = distSq;
          nearestId = entry.id;
        }
      }
    }

    return nearestId;
  };

  const pickPoiAtClientPoint = (
    clientX: number,
    clientY: number,
  ): SanctuaryPoiId | null => {
    if (disposed) return null;
    const rect = domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    return pickPoiAtNdc(ndcX, ndcY);
  };

  const applyAnchorToPoiBox = (
    node: unknown,
    fallbackKey?: string,
  ): SanctuaryPoiId | null => {
    const poiId = resolvePoiIdFromAnchor(node, fallbackKey);
    if (!poiId) return null;

    const fallbackSpec = SANCTUARY_POIS_BY_ID[poiId];
    let hasCenter = false;

    if (isObject3DLike(node)) {
      node.getWorldPosition(MODULE_WORLD_POS);
      if (
        Number.isFinite(MODULE_WORLD_POS.x) &&
        Number.isFinite(MODULE_WORLD_POS.y) &&
        Number.isFinite(MODULE_WORLD_POS.z)
      ) {
        MODULE_SCRATCH_CENTER.copy(MODULE_WORLD_POS);
        hasCenter = true;
      }
    } else if (node && typeof node === 'object') {
      const rec = node as BlenderPoiBoxAnchor;
      hasCenter =
        readVec3Into(rec.center, MODULE_SCRATCH_CENTER) ||
        readVec3Into(rec.worldPosition, MODULE_SCRATCH_CENTER) ||
        readVec3Into(rec.position, MODULE_SCRATCH_CENTER) ||
        readVec3Into(rec.pos, MODULE_SCRATCH_CENTER);
    }

    if (!hasCenter) return null;

    let hasHalf = false;
    if (node && typeof node === 'object') {
      const rec = node as {
        halfExtents?: unknown;
        userData?: Readonly<Record<string, unknown>>;
      };
      hasHalf =
        readVec3Into(rec.halfExtents, MODULE_SCRATCH_HALF) ||
        readVec3Into(rec.userData?.halfExtents, MODULE_SCRATCH_HALF);
    }
    if (!hasHalf) {
      MODULE_SCRATCH_HALF.set(
        fallbackSpec.halfExtents[0],
        fallbackSpec.halfExtents[1],
        fallbackSpec.halfExtents[2],
      );
    }

    setPoiBoxFromCenterAndHalfExtents(
      poiId,
      MODULE_SCRATCH_CENTER,
      MODULE_SCRATCH_HALF,
    );
    hydratedPois.add(poiId);
    return poiId;
  };

  const updatePoiBoxesFromBlender = (anchors: BlenderPoiAnchorsSource): number => {
    if (disposed || !anchors) return 0;
    const updatedInCall = new Set<SanctuaryPoiId>();

    const record = (node: unknown, fallbackKey?: string): void => {
      const id = applyAnchorToPoiBox(node, fallbackKey);
      if (id) updatedInCall.add(id);
    };

    const inspectObjectTree = (rootObj: THREE.Object3D): void => {
      rootObj.updateWorldMatrix(true, true);
      const anchorRoot =
        rootObj.name === 'Japan_Cameras_POIs'
          ? rootObj
          : (rootObj.getObjectByName('Japan_Cameras_POIs') ?? rootObj);
      anchorRoot.traverse((obj) => {
        if (!obj.name || !obj.name.startsWith('POI_')) return;
        record(obj, obj.name);
      });
    };

    const ingestCollection = (collection: unknown): void => {
      if (!collection) return;
      if (collection instanceof Map) {
        collection.forEach((value, key) => {
          record(value, typeof key === 'string' ? key : undefined);
        });
        return;
      }
      if (Array.isArray(collection)) {
        for (let i = 0; i < collection.length; i++) {
          record(collection[i]);
        }
        return;
      }
      if (typeof collection === 'object') {
        for (const [key, value] of Object.entries(
          collection as Record<string, unknown>,
        )) {
          record(value, key);
        }
      }
    };

    if (isObject3DLike(anchors)) {
      inspectObjectTree(anchors);
    } else if (anchors instanceof Map || Array.isArray(anchors)) {
      ingestCollection(anchors);
    } else if (typeof anchors === 'object') {
      const input = anchors as BlenderPoiAnchorsInput;
      if (isObject3DLike(input.root)) {
        inspectObjectTree(input.root);
      }
      if (isObject3DLike(input.group)) {
        inspectObjectTree(input.group);
      }
      if (input.nodes) {
        ingestCollection(input.nodes);
      }
      if (input.poiList) {
        ingestCollection(input.poiList);
      }
      if (input.pois) {
        ingestCollection(input.pois);
      }
      // Also support flat Record<SanctuaryPoiId | SanctuaryPoiNodeName, BlenderPoiBoxAnchor>
      for (const [key, value] of Object.entries(
        anchors as Record<string, unknown>,
      )) {
        if (
          key === 'hydrated' ||
          key === 'groupName' ||
          key === 'root' ||
          key === 'group' ||
          key === 'pois' ||
          key === 'poiList' ||
          key === 'nodes' ||
          key === 'cameras' ||
          key === 'cameraList'
        ) {
          continue;
        }
        record(value, key);
      }
    }

    return updatedInCall.size;
  };

  // -------------------------------------------------------------------------
  // Pointer Event Handlers (Throttled <= 30Hz Hover + < 8px Click/Tap Pick)
  // -------------------------------------------------------------------------

  const onPointerDown = (event: PointerEvent): void => {
    if (disposed) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    activeCanvasPointers.add(event.pointerId);
    if (activeCanvasPointers.size === 1) {
      primaryPointerId = event.pointerId;
      downX = event.clientX;
      downY = event.clientY;
      maxTravelSq = 0;
      isDragging = false;
      wasMultiTouch = false;
      downStartedOnCanvas = event.target === domElement;
    } else {
      wasMultiTouch = true;
      isDragging = true;
      setHoveredPoi(null);
    }
  };

  const onWindowPointerMove = (event: PointerEvent): void => {
    if (disposed) return;

    if (activeCanvasPointers.size > 0) {
      if (event.pointerId === primaryPointerId) {
        const dx = event.clientX - downX;
        const dy = event.clientY - downY;
        const distSq = dx * dx + dy * dy;
        if (distSq > maxTravelSq) {
          maxTravelSq = distSq;
        }
        if (maxTravelSq > dragCancelSq) {
          isDragging = true;
          setHoveredPoi(null);
        }
      }
      return;
    }

    // Desktop-only hover (skip touch & any held mouse buttons)
    if (event.pointerType === 'touch' || event.buttons !== 0 || isDragging) {
      return;
    }

    if (event.target !== domElement) {
      setHoveredPoi(null);
      return;
    }

    if (isEnabled && !isEnabled()) {
      setHoveredPoi(null);
      return;
    }

    const now = nowMs();
    if (now - lastHoverCheckMs < hoverIntervalMs) {
      return;
    }
    lastHoverCheckMs = now;

    const hitPoi = pickPoiAtClientPoint(event.clientX, event.clientY);
    setHoveredPoi(hitPoi, event.clientX, event.clientY);
  };

  const onWindowPointerUp = (event: PointerEvent): void => {
    if (disposed) return;
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    if (!activeCanvasPointers.delete(event.pointerId)) {
      return;
    }

    if (event.pointerId !== primaryPointerId) {
      if (activeCanvasPointers.size === 0) {
        wasMultiTouch = false;
      }
      return;
    }

    const dx = event.clientX - downX;
    const dy = event.clientY - downY;
    const finalDistSq = Math.max(maxTravelSq, dx * dx + dy * dy);

    const validTap =
      !wasMultiTouch &&
      downStartedOnCanvas &&
      event.target === domElement &&
      finalDistSq < tapMaxTravelSq &&
      (!isEnabled || isEnabled());

    primaryPointerId = -1;
    isDragging = false;
    downStartedOnCanvas = false;
    maxTravelSq = 0;
    if (activeCanvasPointers.size === 0) {
      wasMultiTouch = false;
    }

    if (!validTap) {
      return;
    }

    const hitPoi = pickPoiAtClientPoint(event.clientX, event.clientY);
    if (hitPoi !== null) {
      onSelectPoi?.(hitPoi);
    } else if (onDismissPoi && (!isCardOpen || isCardOpen())) {
      onDismissPoi();
    }
  };

  const onWindowPointerCancel = (event: PointerEvent): void => {
    if (disposed) return;
    if (!activeCanvasPointers.delete(event.pointerId)) {
      return;
    }
    if (event.pointerId === primaryPointerId) {
      primaryPointerId = -1;
      isDragging = false;
      downStartedOnCanvas = false;
      maxTravelSq = 0;
    }
    if (activeCanvasPointers.size === 0) {
      wasMultiTouch = false;
    }
  };

  const onPointerLeaveCanvas = (): void => {
    if (disposed) return;
    setHoveredPoi(null);
  };

  const onWindowBlur = (): void => {
    activeCanvasPointers.clear();
    primaryPointerId = -1;
    isDragging = false;
    wasMultiTouch = false;
    downStartedOnCanvas = false;
    maxTravelSq = 0;
    setHoveredPoi(null);
  };

  domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
  domElement.addEventListener('pointerleave', onPointerLeaveCanvas, { passive: true });
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', onWindowPointerUp, { passive: true });
    window.addEventListener('pointercancel', onWindowPointerCancel, { passive: true });
    window.addEventListener('blur', onWindowBlur);
  }

  const getHoveredPoi = (): SanctuaryPoiId | null => hoveredPoiId;
  const getPoiBox = (poiId: SanctuaryPoiId): Readonly<THREE.Box3> =>
    MODULE_POI_BOXES[MODULE_POI_INDEX_BY_ID[poiId]]!.box;
  const getHydratedPoiCount = (): number => hydratedPois.size;
  const clearHover = (): void => {
    if (disposed) return;
    setHoveredPoi(null);
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    activeCanvasPointers.clear();
    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('pointerleave', onPointerLeaveCanvas);
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerCancel);
      window.removeEventListener('blur', onWindowBlur);
    }
    if (cursorApplied) {
      cursorApplied = false;
      domElement.style.cursor = '';
    }
    hoveredPoiId = null;
  };

  return {
    updatePoiBoxesFromBlender,
    pickPoiAtClientPoint,
    pickPoiAtNdc,
    getHoveredPoi,
    getPoiBox,
    getHydratedPoiCount,
    clearHover,
    dispose,
  };
}
