import * as THREE from 'three';
import type { LandmarkId, WorldContract } from '../types/world';

export type PoiPickResult =
  | { kind: 'codex'; id: string }
  | { kind: 'landmark'; id: LandmarkId };

export interface PoiRaycastV2Hooks {
  isCutawayOpen?: () => boolean;
  onPickCodexProp?: (propId: string) => void;
  onHoverCodexChange?: (propId: string | null) => void;
}

export interface PoiRaycastController {
  updateHover(): void;
  pickCodexProp(
    clientX: number,
    clientY: number,
    cutawayOpen: boolean,
    allowTouchAssist?: boolean,
  ): string | null;
  pickCodexOrLandmark(
    clientX: number,
    clientY: number,
    cutawayOpen: boolean,
    allowTouchAssist?: boolean,
  ): PoiPickResult | null;
  dispose(): void;
}

interface LandmarkAnchor {
  id: LandmarkId;
  pos: THREE.Vector3;
}

interface CodexBoxTarget {
  id: string;
  requiresCutaway: boolean;
  center: THREE.Vector3;
  box: THREE.Box3;
}

interface CodexAssistCandidate {
  id: string;
  distSq: number;
  requiresCutaway: boolean;
  center: THREE.Vector3;
}

const PICK_LAYER = 1;
const TAP_MAX_DIST_PX = 8;
const TAP_MAX_DURATION_MS = 350;
const TOUCH_ASSIST_RADIUS_PX = 30;
const TOUCH_ASSIST_RADIUS_SQ = TOUCH_ASSIST_RADIUS_PX * TOUCH_ASSIST_RADIUS_PX;
const CODEX_OVER_LANDMARK_RADIUS_SQ = 16 * 16;
const CLOSEUP_CAMERA_DIST_SQ = 18 * 18;
const HOVER_MIN_INTERVAL_MS = 50; // <= 20 Hz

export function createPoiRaycast(
  canvas: HTMLCanvasElement,
  camera: THREE.PerspectiveCamera,
  scene: THREE.Scene,
  contract: WorldContract,
  isDragging: () => boolean,
  onPickLandmark: (id: LandmarkId) => void,
  onHoverChange?: (id: LandmarkId | null) => void,
  v2Hooks?: PoiRaycastV2Hooks,
): PoiRaycastController {
  const proxyMaterial = new THREE.MeshBasicMaterial({
    visible: false,
    depthWrite: false,
    colorWrite: false,
  });

  const proxyMeshes: THREE.Mesh[] = [];
  const anchors: LandmarkAnchor[] = [];
  const anchorById = new Map<LandmarkId, THREE.Vector3>();
  const codexTargets: CodexBoxTarget[] = [];

  for (let i = 0; i < contract.landmarks.length; i += 1) {
    const landmark = contract.landmarks[i];
    const [cx, cy, cz] = landmark.hitbox.center;
    const [sx, sy, sz] = landmark.hitbox.size;

    const geometry = new THREE.BoxGeometry(sx, sy, sz);
    const mesh = new THREE.Mesh(geometry, proxyMaterial);
    mesh.name = `PickProxy_${landmark.id}`;
    mesh.position.set(cx, cy, cz);
    mesh.visible = true;
    mesh.layers.set(PICK_LAYER);
    mesh.userData.landmarkId = landmark.id;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    mesh.updateMatrixWorld(true);

    scene.add(mesh);
    proxyMeshes.push(mesh);
    const pos = new THREE.Vector3(cx, cy, cz);
    anchors.push({ id: landmark.id, pos });
    anchorById.set(landmark.id, pos);
  }

  // Lightweight Zero-BVH world-space AABBs for all 16 Codex discovery props
  const contractProps = contract.codexProps ?? [];
  for (let i = 0; i < contractProps.length; i += 1) {
    const prop = contractProps[i];
    const [cx, cy, cz] = prop.threePos;
    const [hx, hy, hz] = prop.hitbox;
    const halfX = hx * 0.5;
    const halfY = hy * 0.5;
    const halfZ = hz * 0.5;
    codexTargets.push({
      id: prop.id,
      requiresCutaway: Boolean(prop.requiresCutaway),
      center: new THREE.Vector3(cx, cy, cz),
      box: new THREE.Box3(
        new THREE.Vector3(cx - halfX, cy - halfY, cz - halfZ),
        new THREE.Vector3(cx + halfX, cy + halfY, cz + halfZ),
      ),
    });
  }

  // Pre-allocated picking scratch objects (zero per-frame heap allocations)
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(PICK_LAYER);
  const pointerNdc = new THREE.Vector2();
  const projVec = new THREE.Vector3();
  const scratchHitPoint = new THREE.Vector3();
  const hits: THREE.Intersection[] = [];

  const activePointers = new Set<number>();
  let tapPointerId: number | null = null;
  let downX = 0;
  let downY = 0;
  let downTime = 0;
  let maxPointers = 0;

  const hoverMedia =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: hover) and (pointer: fine)')
      : null;

  let pointerInside = false;
  let hoverDirty = false;
  let lastClientX = 0;
  let lastClientY = 0;
  let lastHoverAt = -Infinity;
  let hoveredId: LandmarkId | null = null;
  let hoveredCodexId: string | null = null;
  let cursorPointer = false;
  let disposed = false;

  const isCutawayOpen = (): boolean => v2Hooks?.isCutawayOpen?.() ?? false;

  function setHoverState(nextLandmark: LandmarkId | null, nextCodex: string | null): void {
    const nextPointer = nextLandmark !== null || nextCodex !== null;
    if (nextPointer !== cursorPointer) {
      cursorPointer = nextPointer;
      canvas.style.cursor = nextPointer ? 'pointer' : '';
    }
    if (nextLandmark !== hoveredId) {
      hoveredId = nextLandmark;
      onHoverChange?.(nextLandmark);
    }
    if (nextCodex !== hoveredCodexId) {
      hoveredCodexId = nextCodex;
      v2Hooks?.onHoverCodexChange?.(nextCodex);
    }
  }

  function prepareRay(clientX: number, clientY: number): {
    localX: number;
    localY: number;
    width: number;
    height: number;
  } | null {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    pointerNdc.set(
      (localX / rect.width) * 2 - 1,
      -(localY / rect.height) * 2 + 1,
    );
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointerNdc, camera);
    return { localX, localY, width: rect.width, height: rect.height };
  }

  function intersectCodexDirect(cutawayOpen: boolean): string | null {
    let bestId: string | null = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < codexTargets.length; i += 1) {
      const target = codexTargets[i];
      if (target.requiresCutaway && !cutawayOpen) continue;
      const hit = raycaster.ray.intersectBox(target.box, scratchHitPoint);
      if (hit === null) continue;
      const distSq = raycaster.ray.origin.distanceToSquared(hit);
      if (distSq < bestDistSq) {
        bestDistSq = distSq;
        bestId = target.id;
      }
    }
    return bestId;
  }

  function findCodexTouchAssist(
    localX: number,
    localY: number,
    width: number,
    height: number,
    cutawayOpen: boolean,
  ): CodexAssistCandidate | null {
    let best: CodexAssistCandidate | null = null;
    let bestDistSq = TOUCH_ASSIST_RADIUS_SQ;
    for (let i = 0; i < codexTargets.length; i += 1) {
      const target = codexTargets[i];
      if (target.requiresCutaway && !cutawayOpen) continue;
      projVec.copy(target.center).project(camera);
      if (projVec.z < -1 || projVec.z > 1) continue;
      const sx = (projVec.x * 0.5 + 0.5) * width;
      const sy = (-projVec.y * 0.5 + 0.5) * height;
      const dx = sx - localX;
      const dy = sy - localY;
      const distSq = dx * dx + dy * dy;
      if (distSq <= bestDistSq) {
        bestDistSq = distSq;
        best = {
          id: target.id,
          distSq,
          requiresCutaway: target.requiresCutaway,
          center: target.center,
        };
      }
    }
    return best;
  }

  function intersectLandmarkDirect(): LandmarkId | null {
    hits.length = 0;
    raycaster.intersectObjects(proxyMeshes, false, hits);
    if (hits.length > 0) {
      const id = hits[0].object.userData.landmarkId as LandmarkId | undefined;
      if (id) return id;
    }
    return null;
  }

  function findLandmarkTouchAssist(
    localX: number,
    localY: number,
    width: number,
    height: number,
  ): LandmarkId | null {
    let bestId: LandmarkId | null = null;
    let bestDistSq = TOUCH_ASSIST_RADIUS_SQ;
    for (let i = 0; i < anchors.length; i += 1) {
      const anchor = anchors[i];
      projVec.copy(anchor.pos).project(camera);
      if (projVec.z < -1 || projVec.z > 1) continue;
      const sx = (projVec.x * 0.5 + 0.5) * width;
      const sy = (-projVec.y * 0.5 + 0.5) * height;
      const dx = sx - localX;
      const dy = sy - localY;
      const distSq = dx * dx + dy * dy;
      if (distSq <= bestDistSq) {
        bestDistSq = distSq;
        bestId = anchor.id;
      }
    }
    return bestId;
  }

  function pickCodexProp(
    clientX: number,
    clientY: number,
    cutawayOpen: boolean,
    allowTouchAssist = true,
  ): string | null {
    const view = prepareRay(clientX, clientY);
    if (!view) return null;
    const direct = intersectCodexDirect(cutawayOpen);
    if (direct !== null) return direct;
    if (!allowTouchAssist) return null;
    const assist = findCodexTouchAssist(
      view.localX,
      view.localY,
      view.width,
      view.height,
      cutawayOpen,
    );
    return assist ? assist.id : null;
  }

  function pickCodexOrLandmark(
    clientX: number,
    clientY: number,
    cutawayOpen: boolean,
    allowTouchAssist = false,
  ): PoiPickResult | null {
    const view = prepareRay(clientX, clientY);
    if (!view) return null;

    // 1. Direct Zero-BVH AABB ray hit on any eligible 3D Codex prop wins immediately
    const codexDirect = intersectCodexDirect(cutawayOpen);
    if (codexDirect !== null) {
      return { kind: 'codex', id: codexDirect };
    }

    const landmarkDirect = intersectLandmarkDirect();

    // 2. Touch hit-assist (30px) for Codex props without hijacking distant overview landmark taps
    if (allowTouchAssist) {
      const codexAssist = findCodexTouchAssist(
        view.localX,
        view.localY,
        view.width,
        view.height,
        cutawayOpen,
      );
      if (codexAssist !== null) {
        if (
          landmarkDirect === null ||
          (codexAssist.requiresCutaway && cutawayOpen) ||
          camera.position.distanceToSquared(codexAssist.center) < CLOSEUP_CAMERA_DIST_SQ
        ) {
          return { kind: 'codex', id: codexAssist.id };
        }
        const lmCenter = anchorById.get(landmarkDirect);
        if (lmCenter) {
          projVec.copy(lmCenter).project(camera);
          const lmx = (projVec.x * 0.5 + 0.5) * view.width;
          const lmy = (-projVec.y * 0.5 + 0.5) * view.height;
          const lmDistSq =
            (lmx - view.localX) * (lmx - view.localX) +
            (lmy - view.localY) * (lmy - view.localY);
          if (
            codexAssist.distSq <= CODEX_OVER_LANDMARK_RADIUS_SQ &&
            codexAssist.distSq < lmDistSq
          ) {
            return { kind: 'codex', id: codexAssist.id };
          }
        }
      }
    }

    // 3. Direct landmark proxy hit
    if (landmarkDirect !== null) {
      return { kind: 'landmark', id: landmarkDirect };
    }

    // 4. Touch hit-assist (30px) for landmarks
    if (allowTouchAssist) {
      const landmarkAssist = findLandmarkTouchAssist(
        view.localX,
        view.localY,
        view.width,
        view.height,
      );
      if (landmarkAssist !== null) {
        return { kind: 'landmark', id: landmarkAssist };
      }
    }

    return null;
  }

  function onPointerDown(e: PointerEvent): void {
    if (disposed) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    activePointers.add(e.pointerId);
    if (activePointers.size === 1) {
      tapPointerId = e.pointerId;
      downX = e.clientX;
      downY = e.clientY;
      downTime = performance.now();
      maxPointers = 1;
    } else if (activePointers.size > maxPointers) {
      maxPointers = activePointers.size;
    }
  }

  function onCanvasPointerUp(e: PointerEvent): void {
    if (disposed) return;
    const isTapCandidate =
      activePointers.has(e.pointerId) &&
      e.pointerId === tapPointerId &&
      maxPointers === 1;

    activePointers.delete(e.pointerId);
    if (activePointers.size === 0) {
      tapPointerId = null;
      maxPointers = 0;
    }

    if (!isTapCandidate) return;

    const moveDist = Math.hypot(e.clientX - downX, e.clientY - downY);
    const duration = performance.now() - downTime;
    if (moveDist >= TAP_MAX_DIST_PX || duration >= TAP_MAX_DURATION_MS) return;

    const allowTouchAssist = e.pointerType !== 'mouse';
    const picked = pickCodexOrLandmark(
      e.clientX,
      e.clientY,
      isCutawayOpen(),
      allowTouchAssist,
    );
    if (picked === null) return;
    if (picked.kind === 'codex') {
      v2Hooks?.onPickCodexProp?.(picked.id);
    } else {
      onPickLandmark(picked.id);
    }
  }

  function onPointerReleaseCleanup(e: PointerEvent): void {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.delete(e.pointerId);
    if (e.pointerId === tapPointerId) {
      tapPointerId = null;
    }
    if (activePointers.size === 0) {
      maxPointers = 0;
    }
  }

  function onWindowBlur(): void {
    activePointers.clear();
    tapPointerId = null;
    maxPointers = 0;
  }

  function onPointerMove(e: PointerEvent): void {
    if (disposed) return;
    if (e.pointerType !== 'mouse') return;
    if (hoverMedia && !hoverMedia.matches) return;

    lastClientX = e.clientX;
    lastClientY = e.clientY;
    pointerInside = true;
    hoverDirty = true;
  }

  function onPointerLeave(): void {
    pointerInside = false;
    hoverDirty = false;
    setHoverState(null, null);
  }

  function updateHover(): void {
    if (disposed || !pointerInside || !hoverDirty) return;
    if (isDragging() || activePointers.size > 0) return;

    const now = performance.now();
    if (now - lastHoverAt < HOVER_MIN_INTERVAL_MS) return;

    lastHoverAt = now;
    hoverDirty = false;
    const hit = pickCodexOrLandmark(lastClientX, lastClientY, isCutawayOpen(), false);
    if (hit === null) {
      setHoverState(null, null);
    } else if (hit.kind === 'codex') {
      setHoverState(null, hit.id);
    } else {
      setHoverState(hit.id, null);
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onCanvasPointerUp);
  canvas.addEventListener('pointercancel', onPointerReleaseCleanup);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerup', onPointerReleaseCleanup);
    window.addEventListener('pointercancel', onPointerReleaseCleanup);
    window.addEventListener('blur', onWindowBlur);
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;

    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointerup', onCanvasPointerUp);
    canvas.removeEventListener('pointercancel', onPointerReleaseCleanup);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerup', onPointerReleaseCleanup);
      window.removeEventListener('pointercancel', onPointerReleaseCleanup);
      window.removeEventListener('blur', onWindowBlur);
    }

    if (cursorPointer || hoveredId !== null || hoveredCodexId !== null) {
      hoveredId = null;
      hoveredCodexId = null;
      cursorPointer = false;
      canvas.style.cursor = '';
    }

    for (let i = 0; i < proxyMeshes.length; i += 1) {
      const mesh = proxyMeshes[i];
      scene.remove(mesh);
      mesh.geometry.dispose();
    }
    proxyMeshes.length = 0;
    anchors.length = 0;
    anchorById.clear();
    codexTargets.length = 0;
    hits.length = 0;
    activePointers.clear();
    proxyMaterial.dispose();
  }

  return { updateHover, pickCodexProp, pickCodexOrLandmark, dispose };
}
