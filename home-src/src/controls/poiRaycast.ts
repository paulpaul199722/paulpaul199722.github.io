import * as THREE from 'three';
import { evalIslandSdf2D } from '../shaders/waterShader.ts';
import type { HarborVesselId, HoverTarget, LandmarkId, WorldContract } from '../types/world';

export type PoiPickResult =
  | { kind: 'codex'; id: string }
  | { kind: 'landmark'; id: LandmarkId };

export interface VesselPickTarget {
  id: HarborVesselId;
  object: THREE.Object3D;
  radius: number;
  yOffset: number;
}

export interface PoiRaycastOptions {
  isCutawayOpen?: () => boolean;
  onPickCodexProp?: (propId: string) => void;
  onHoverCodexChange?: (propId: string | null) => void;
  onPickVessel?: (id: HarborVesselId, worldX: number, worldZ: number) => void;
  onPickOcean?: (worldX: number, worldZ: number) => void;
  onHoverTarget?: (target: HoverTarget | null, clientX: number, clientY: number) => void;
  isHoverSuppressed?: () => boolean;
}

export type PoiRaycastV2Hooks = PoiRaycastOptions;

export interface PoiRaycastController {
  updateHover(): void;
  registerVessels(targets: ReadonlyArray<VesselPickTarget>): void;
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

export type PoiRaycast = PoiRaycastController;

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

interface VesselTargetEntry {
  id: HarborVesselId;
  object: THREE.Object3D;
  radius: number;
  yOffset: number;
  center: THREE.Vector3;
  sphere: THREE.Sphere;
  hoverTarget: HoverTarget;
}

const PICK_LAYER = 1;
const TAP_MAX_DIST_PX = 8;
const TAP_MAX_DURATION_MS = 350;
const TOUCH_ASSIST_RADIUS_PX = 30;
const TOUCH_ASSIST_RADIUS_SQ = TOUCH_ASSIST_RADIUS_PX * TOUCH_ASSIST_RADIUS_PX;
const CODEX_OVER_LANDMARK_RADIUS_SQ = 16 * 16;
const CLOSEUP_CAMERA_DIST_SQ = 18 * 18;
const HOVER_MIN_INTERVAL_MS = 50; // <= 20 Hz
const HOVER_TOPBAR_SUPPRESS_Y_PX = 64;
const OCEAN_MAX_RADIUS = 135.0;
const OCEAN_MIN_SDF = 0.25;
const SEA_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

export function createPoiRaycast(
  canvas: HTMLCanvasElement,
  camera: THREE.PerspectiveCamera,
  scene: THREE.Scene,
  contract: WorldContract,
  isDragging: () => boolean,
  onPickLandmark: (id: LandmarkId) => void,
  onHoverChange?: (id: LandmarkId | null) => void,
  v2Hooks?: PoiRaycastOptions,
): PoiRaycastController {
  const proxyMaterial = new THREE.MeshBasicMaterial({
    visible: false,
    depthWrite: false,
    colorWrite: false,
  });

  const proxyMeshes: THREE.Mesh[] = [];
  const anchors: LandmarkAnchor[] = [];
  const anchorById = new Map<LandmarkId, THREE.Vector3>();
  const landmarkHoverById = new Map<LandmarkId, HoverTarget>();
  const codexTargets: CodexBoxTarget[] = [];
  const codexHoverById = new Map<string, HoverTarget>();
  const vesselTargets: VesselTargetEntry[] = [];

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
    landmarkHoverById.set(landmark.id, { kind: 'landmark', id: landmark.id });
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
    codexHoverById.set(prop.id, { kind: 'codex', id: prop.id });
  }

  // Pre-allocated picking scratch objects (zero per-frame heap allocations)
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(PICK_LAYER);
  const pointerNdc = new THREE.Vector2();
  const projVec = new THREE.Vector3();
  const scratchHitPoint = new THREE.Vector3();
  const scratchVesselHit = new THREE.Vector3();
  const scratchOceanHit = new THREE.Vector3();
  const scratchView = { localX: 0, localY: 0, width: 0, height: 0 };
  const codexAssistScratch: CodexAssistCandidate = {
    id: '',
    distSq: Infinity,
    requiresCutaway: false,
    center: new THREE.Vector3(),
  };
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
  let lastReportedX = Number.NaN;
  let lastReportedY = Number.NaN;
  let lastHoverAt = -Infinity;
  let hoveredId: LandmarkId | null = null;
  let hoveredCodexId: string | null = null;
  let hoveredTarget: HoverTarget | null = null;
  let cursorPointer = false;
  let disposed = false;
  let lastVesselDirectDistSq = Infinity;

  const isCutawayOpen = (): boolean => v2Hooks?.isCutawayOpen?.() ?? false;

  function registerVessels(targets: ReadonlyArray<VesselPickTarget>): void {
    vesselTargets.length = 0;
    for (let i = 0; i < targets.length; i += 1) {
      const target = targets[i];
      const center = new THREE.Vector3();
      vesselTargets.push({
        id: target.id,
        object: target.object,
        radius: target.radius,
        yOffset: target.yOffset,
        center,
        sphere: new THREE.Sphere(center, target.radius),
        hoverTarget: { kind: 'vessel', id: target.id },
      });
    }
  }

  function syncVesselSpheres(): void {
    for (let i = 0; i < vesselTargets.length; i += 1) {
      const entry = vesselTargets[i];
      entry.object.updateWorldMatrix(true, false);
      entry.object.getWorldPosition(entry.center);
      entry.center.y += entry.yOffset;
      entry.sphere.radius = entry.radius;
    }
  }

  function hasActiveHover(): boolean {
    return hoveredTarget !== null || hoveredId !== null || hoveredCodexId !== null || cursorPointer;
  }

  function applyHoverTarget(
    nextTarget: HoverTarget | null,
    clientX: number,
    clientY: number,
  ): void {
    const nextLandmark: LandmarkId | null =
      nextTarget !== null && nextTarget.kind === 'landmark' ? nextTarget.id : null;
    const nextCodex: string | null =
      nextTarget !== null && nextTarget.kind === 'codex' ? nextTarget.id : null;
    const nextPointer = nextTarget !== null;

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

    const targetChanged = nextTarget !== hoveredTarget;
    const coordsChanged = clientX !== lastReportedX || clientY !== lastReportedY;
    hoveredTarget = nextTarget;

    if (nextTarget === null) {
      if (targetChanged) {
        lastReportedX = Number.NaN;
        lastReportedY = Number.NaN;
        v2Hooks?.onHoverTarget?.(null, clientX, clientY);
      }
    } else if (targetChanged || coordsChanged) {
      lastReportedX = clientX;
      lastReportedY = clientY;
      v2Hooks?.onHoverTarget?.(nextTarget, clientX, clientY);
    }
  }

  function clearHoverState(): void {
    applyHoverTarget(null, lastClientX, lastClientY);
  }

  function prepareRay(clientX: number, clientY: number): boolean {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    pointerNdc.set(
      (localX / rect.width) * 2 - 1,
      -(localY / rect.height) * 2 + 1,
    );
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointerNdc, camera);
    scratchView.localX = localX;
    scratchView.localY = localY;
    scratchView.width = rect.width;
    scratchView.height = rect.height;
    return true;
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
    let found = false;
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
        codexAssistScratch.id = target.id;
        codexAssistScratch.distSq = distSq;
        codexAssistScratch.requiresCutaway = target.requiresCutaway;
        codexAssistScratch.center.copy(target.center);
        found = true;
      }
    }
    return found ? codexAssistScratch : null;
  }

  function intersectVesselDirect(): VesselTargetEntry | null {
    lastVesselDirectDistSq = Infinity;
    if (vesselTargets.length === 0) return null;
    let best: VesselTargetEntry | null = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < vesselTargets.length; i += 1) {
      const entry = vesselTargets[i];
      const hit = raycaster.ray.intersectSphere(entry.sphere, scratchVesselHit);
      if (hit === null) continue;
      const distSq = raycaster.ray.origin.distanceToSquared(hit);
      if (distSq < bestDistSq) {
        bestDistSq = distSq;
        best = entry;
      }
    }
    lastVesselDirectDistSq = bestDistSq;
    return best;
  }

  function findVesselTouchAssist(
    localX: number,
    localY: number,
    width: number,
    height: number,
  ): VesselTargetEntry | null {
    if (vesselTargets.length === 0) return null;
    let best: VesselTargetEntry | null = null;
    let bestDistSq = TOUCH_ASSIST_RADIUS_SQ;
    for (let i = 0; i < vesselTargets.length; i += 1) {
      const entry = vesselTargets[i];
      projVec.copy(entry.center).project(camera);
      if (projVec.z < -1 || projVec.z > 1) continue;
      const sx = (projVec.x * 0.5 + 0.5) * width;
      const sy = (-projVec.y * 0.5 + 0.5) * height;
      const dx = sx - localX;
      const dy = sy - localY;
      const distSq = dx * dx + dy * dy;
      if (distSq <= bestDistSq) {
        bestDistSq = distSq;
        best = entry;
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
    if (!prepareRay(clientX, clientY)) return null;
    const direct = intersectCodexDirect(cutawayOpen);
    if (direct !== null) return direct;
    if (!allowTouchAssist) return null;
    const assist = findCodexTouchAssist(
      scratchView.localX,
      scratchView.localY,
      scratchView.width,
      scratchView.height,
      cutawayOpen,
    );
    return assist ? assist.id : null;
  }

  function codexAssistBeatsLandmark(
    codexAssist: CodexAssistCandidate,
    landmarkDirect: LandmarkId | null,
    cutawayOpen: boolean,
  ): boolean {
    if (
      landmarkDirect === null ||
      (codexAssist.requiresCutaway && cutawayOpen) ||
      camera.position.distanceToSquared(codexAssist.center) < CLOSEUP_CAMERA_DIST_SQ
    ) {
      return true;
    }
    const lmCenter = anchorById.get(landmarkDirect);
    if (!lmCenter) return false;
    projVec.copy(lmCenter).project(camera);
    const lmx = (projVec.x * 0.5 + 0.5) * scratchView.width;
    const lmy = (-projVec.y * 0.5 + 0.5) * scratchView.height;
    const lmDistSq =
      (lmx - scratchView.localX) * (lmx - scratchView.localX) +
      (lmy - scratchView.localY) * (lmy - scratchView.localY);
    return codexAssist.distSq <= CODEX_OVER_LANDMARK_RADIUS_SQ && codexAssist.distSq < lmDistSq;
  }

  function pickCodexOrLandmark(
    clientX: number,
    clientY: number,
    cutawayOpen: boolean,
    allowTouchAssist = false,
  ): PoiPickResult | null {
    if (!prepareRay(clientX, clientY)) return null;

    // 1. Direct Zero-BVH AABB ray hit on any eligible 3D Codex prop wins immediately
    const codexDirect = intersectCodexDirect(cutawayOpen);
    if (codexDirect !== null) {
      return { kind: 'codex', id: codexDirect };
    }

    const landmarkDirect = intersectLandmarkDirect();

    // 2. Touch hit-assist (30px) for Codex props without hijacking distant overview landmark taps
    if (allowTouchAssist) {
      const codexAssist = findCodexTouchAssist(
        scratchView.localX,
        scratchView.localY,
        scratchView.width,
        scratchView.height,
        cutawayOpen,
      );
      if (codexAssist !== null && codexAssistBeatsLandmark(codexAssist, landmarkDirect, cutawayOpen)) {
        return { kind: 'codex', id: codexAssist.id };
      }
    }

    // 3. Direct landmark proxy hit
    if (landmarkDirect !== null) {
      return { kind: 'landmark', id: landmarkDirect };
    }

    // 4. Touch hit-assist (30px) for landmarks
    if (allowTouchAssist) {
      const landmarkAssist = findLandmarkTouchAssist(
        scratchView.localX,
        scratchView.localY,
        scratchView.width,
        scratchView.height,
      );
      if (landmarkAssist !== null) {
        return { kind: 'landmark', id: landmarkAssist };
      }
    }

    return null;
  }

  function pickHoverTarget(
    clientX: number,
    clientY: number,
    cutawayOpen: boolean,
  ): HoverTarget | null {
    if (!prepareRay(clientX, clientY)) return null;

    // Hover priority: 1. Codex Props -> 2. Cruising Harbor Vessels -> 3. Landmarks
    const codexDirect = intersectCodexDirect(cutawayOpen);
    if (codexDirect !== null) {
      return codexHoverById.get(codexDirect) ?? null;
    }

    syncVesselSpheres();
    const vesselDirect = intersectVesselDirect();
    const landmarkDirect = intersectLandmarkDirect();

    if (
      vesselDirect !== null &&
      (landmarkDirect === null ||
        hits.length === 0 ||
        lastVesselDirectDistSq <= hits[0].distance * hits[0].distance)
    ) {
      return vesselDirect.hoverTarget;
    }

    if (landmarkDirect !== null) {
      return landmarkHoverById.get(landmarkDirect) ?? null;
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

    if (!prepareRay(e.clientX, e.clientY)) return;
    const cutawayOpen = isCutawayOpen();
    const allowTouchAssist = e.pointerType !== 'mouse';

    // Tap priority: 1. Codex Props -> 2. Cruising Vessels -> 3. Landmarks -> 4. Open Ocean
    const codexDirect = intersectCodexDirect(cutawayOpen);
    if (codexDirect !== null) {
      v2Hooks?.onPickCodexProp?.(codexDirect);
      return;
    }

    syncVesselSpheres();
    const vesselDirect = intersectVesselDirect();
    const landmarkDirect = intersectLandmarkDirect();
    const landmarkHitDistSq = hits.length > 0 ? hits[0].distance * hits[0].distance : Infinity;
    const visibleVesselDirect =
      vesselDirect !== null &&
      (landmarkDirect === null || lastVesselDirectDistSq <= landmarkHitDistSq)
        ? vesselDirect
        : null;

    if (allowTouchAssist && visibleVesselDirect === null) {
      const codexAssist = findCodexTouchAssist(
        scratchView.localX,
        scratchView.localY,
        scratchView.width,
        scratchView.height,
        cutawayOpen,
      );
      if (codexAssist !== null && codexAssistBeatsLandmark(codexAssist, landmarkDirect, cutawayOpen)) {
        v2Hooks?.onPickCodexProp?.(codexAssist.id);
        return;
      }
    }

    if (visibleVesselDirect !== null) {
      v2Hooks?.onPickVessel?.(
        visibleVesselDirect.id,
        visibleVesselDirect.center.x,
        visibleVesselDirect.center.z,
      );
      return;
    }

    if (allowTouchAssist) {
      const vesselAssist = findVesselTouchAssist(
        scratchView.localX,
        scratchView.localY,
        scratchView.width,
        scratchView.height,
      );
      if (
        vesselAssist !== null &&
        (landmarkDirect === null ||
          camera.position.distanceToSquared(vesselAssist.center) <= landmarkHitDistSq)
      ) {
        v2Hooks?.onPickVessel?.(vesselAssist.id, vesselAssist.center.x, vesselAssist.center.z);
        return;
      }
    }

    if (landmarkDirect !== null) {
      onPickLandmark(landmarkDirect);
      return;
    }

    if (allowTouchAssist) {
      const landmarkAssist = findLandmarkTouchAssist(
        scratchView.localX,
        scratchView.localY,
        scratchView.width,
        scratchView.height,
      );
      if (landmarkAssist !== null) {
        onPickLandmark(landmarkAssist);
        return;
      }
    }

    if (v2Hooks?.onPickOcean) {
      const oceanHit = raycaster.ray.intersectPlane(SEA_PLANE, scratchOceanHit);
      if (
        oceanHit !== null &&
        Math.hypot(oceanHit.x, oceanHit.z) <= OCEAN_MAX_RADIUS &&
        evalIslandSdf2D(oceanHit.x, oceanHit.z) > OCEAN_MIN_SDF
      ) {
        v2Hooks.onPickOcean(oceanHit.x, oceanHit.z);
      }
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
    pointerInside = false;
    hoverDirty = false;
    if (hasActiveHover()) {
      clearHoverState();
    }
  }

  function onPointerMove(e: PointerEvent): void {
    if (disposed) return;
    if (e.pointerType !== 'mouse') return;
    if (!hoverMedia || !hoverMedia.matches) return;

    if (e.clientY < HOVER_TOPBAR_SUPPRESS_Y_PX || e.target !== canvas) {
      pointerInside = false;
      hoverDirty = false;
      if (hasActiveHover()) {
        clearHoverState();
      }
      return;
    }

    lastClientX = e.clientX;
    lastClientY = e.clientY;
    pointerInside = true;
    hoverDirty = true;
  }

  function onWindowPointerMove(e: PointerEvent): void {
    if (disposed) return;
    if (e.pointerType !== 'mouse') return;
    if (!hoverMedia || !hoverMedia.matches) return;

    if (e.clientY < HOVER_TOPBAR_SUPPRESS_Y_PX || e.target !== canvas) {
      pointerInside = false;
      hoverDirty = false;
      if (hasActiveHover()) {
        clearHoverState();
      }
    }
  }

  function onPointerLeave(): void {
    pointerInside = false;
    hoverDirty = false;
    clearHoverState();
  }

  function updateHover(): void {
    if (disposed) return;
    if (!hoverMedia || !hoverMedia.matches || v2Hooks?.isHoverSuppressed?.()) {
      hoverDirty = false;
      if (hasActiveHover()) {
        clearHoverState();
      }
      return;
    }
    if (isDragging() || activePointers.size > 0) {
      if (hasActiveHover()) {
        clearHoverState();
      }
      return;
    }
    if (!pointerInside || !hoverDirty) return;

    const now = performance.now();
    if (now - lastHoverAt < HOVER_MIN_INTERVAL_MS) {
      if (hoveredTarget !== null) {
        applyHoverTarget(hoveredTarget, lastClientX, lastClientY);
      }
      return;
    }

    lastHoverAt = now;
    hoverDirty = false;
    const hit = pickHoverTarget(lastClientX, lastClientY, isCutawayOpen());
    applyHoverTarget(hit, lastClientX, lastClientY);
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onCanvasPointerUp);
  canvas.addEventListener('pointercancel', onPointerReleaseCleanup);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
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
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onPointerReleaseCleanup);
      window.removeEventListener('pointercancel', onPointerReleaseCleanup);
      window.removeEventListener('blur', onWindowBlur);
    }

    if (hasActiveHover()) {
      hoveredId = null;
      hoveredCodexId = null;
      hoveredTarget = null;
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
    landmarkHoverById.clear();
    codexTargets.length = 0;
    codexHoverById.clear();
    vesselTargets.length = 0;
    hits.length = 0;
    activePointers.clear();
    proxyMaterial.dispose();
  }

  return { updateHover, registerVessels, pickCodexProp, pickCodexOrLandmark, dispose };
}
