import * as THREE from 'three';
import type { LandmarkId, WorldContract } from '../types/world';

export interface PoiRaycastController {
  updateHover(): void;
  dispose(): void;
}

interface LandmarkAnchor {
  id: LandmarkId;
  pos: THREE.Vector3;
}

const PICK_LAYER = 1;
const TAP_MAX_DIST_PX = 8;
const TAP_MAX_DURATION_MS = 350;
const TOUCH_ASSIST_RADIUS_PX = 30;
const TOUCH_ASSIST_RADIUS_SQ = TOUCH_ASSIST_RADIUS_PX * TOUCH_ASSIST_RADIUS_PX;
const HOVER_MIN_INTERVAL_MS = 50; // <= 20 Hz

export function createPoiRaycast(
  canvas: HTMLCanvasElement,
  camera: THREE.PerspectiveCamera,
  scene: THREE.Scene,
  contract: WorldContract,
  isDragging: () => boolean,
  onPickLandmark: (id: LandmarkId) => void,
  onHoverChange?: (id: LandmarkId | null) => void,
): PoiRaycastController {
  const proxyMaterial = new THREE.MeshBasicMaterial({
    visible: false,
    depthWrite: false,
    colorWrite: false,
  });

  const proxyMeshes: THREE.Mesh[] = [];
  const anchors: LandmarkAnchor[] = [];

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
    anchors.push({
      id: landmark.id,
      pos: new THREE.Vector3(cx, cy, cz),
    });
  }

  // Pre-allocated picking scratch objects (zero per-frame heap allocations)
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(PICK_LAYER);
  const pointerNdc = new THREE.Vector2();
  const projVec = new THREE.Vector3();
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
  let disposed = false;

  function setHovered(nextId: LandmarkId | null): void {
    if (nextId === hoveredId) return;
    hoveredId = nextId;
    canvas.style.cursor = nextId !== null ? 'pointer' : '';
    if (onHoverChange) {
      onHoverChange(nextId);
    }
  }

  function pickAtClientPoint(
    clientX: number,
    clientY: number,
    allowTouchAssist: boolean,
  ): LandmarkId | null {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    pointerNdc.set(
      (localX / rect.width) * 2 - 1,
      -(localY / rect.height) * 2 + 1,
    );

    camera.updateMatrixWorld();
    hits.length = 0;
    raycaster.setFromCamera(pointerNdc, camera);
    raycaster.intersectObjects(proxyMeshes, false, hits);

    if (hits.length > 0) {
      const id = hits[0].object.userData.landmarkId as LandmarkId | undefined;
      if (id) return id;
    }

    if (!allowTouchAssist) return null;

    let bestId: LandmarkId | null = null;
    let bestDistSq = TOUCH_ASSIST_RADIUS_SQ;
    for (let i = 0; i < anchors.length; i += 1) {
      const anchor = anchors[i];
      projVec.copy(anchor.pos).project(camera);
      if (projVec.z < -1 || projVec.z > 1) continue;
      const sx = (projVec.x * 0.5 + 0.5) * rect.width;
      const sy = (-projVec.y * 0.5 + 0.5) * rect.height;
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
    const picked = pickAtClientPoint(e.clientX, e.clientY, allowTouchAssist);
    if (picked !== null) {
      onPickLandmark(picked);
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
    setHovered(null);
  }

  function updateHover(): void {
    if (disposed || !pointerInside || !hoverDirty) return;
    if (isDragging() || activePointers.size > 0) return;

    const now = performance.now();
    if (now - lastHoverAt < HOVER_MIN_INTERVAL_MS) return;

    lastHoverAt = now;
    hoverDirty = false;
    const hitId = pickAtClientPoint(lastClientX, lastClientY, false);
    setHovered(hitId);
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

    if (hoveredId !== null) {
      hoveredId = null;
      canvas.style.cursor = '';
    }

    for (let i = 0; i < proxyMeshes.length; i += 1) {
      const mesh = proxyMeshes[i];
      scene.remove(mesh);
      mesh.geometry.dispose();
    }
    proxyMeshes.length = 0;
    anchors.length = 0;
    hits.length = 0;
    activePointers.clear();
    proxyMaterial.dispose();
  }

  return { updateHover, dispose };
}
