import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { LandmarkSpec, WorldContract } from '../types/world';

export interface CameraRig {
  controls: OrbitControls;
  flyToStation(station: number, targetMode: 'overview' | 'focus', immediate?: boolean): void;
  flyToPose(
    pos: [number, number, number],
    target: [number, number, number],
    immediate?: boolean,
  ): void;
  applyExternalPose(pos: THREE.Vector3, target: THREE.Vector3): void;
  returnFromFocus(immediate?: boolean): void;
  prepareOpeningGlide(): boolean;
  startOpeningGlide(): void;
  cancelOpeningGlide(): void;
  isOpeningGliding(): boolean;
  handleResize(width: number, height: number, isMobile: boolean, cardOpen: boolean): void;
  update(dt: number, elapsed: number, isIdle: boolean): boolean;
  isFlying(): boolean;
  setPointerParallax(ndcX: number, ndcY: number): void;
  dispose(): void;
}

const DESKTOP_FOV = 34;
const LANDSCAPE_FOV = 36;
const PORTRAIT_REF_HFOV_RAD = THREE.MathUtils.degToRad(52);
const PORTRAIT_MIN_FOV = 36;
const PORTRAIT_MAX_FOV = 52;
const LANDSCAPE_MAX_HEIGHT = 450;
const LANDSCAPE_DIST_MULT = 1.08;

const DESKTOP_CARD_SHIFT_X = 0.35;
const LANDSCAPE_CARD_SHIFT_X = 0.85;
const PORTRAIT_FOCUS_OFFSET_Y = -0.65;

const DESKTOP_ROTATE_SPEED = 0.72;
const MOBILE_ROTATE_SPEED = 0.62;
const DEFAULT_MIN_DISTANCE = 6.0;
const CLOSEUP_MIN_DISTANCE = 3.0;
const SMOOTH_TIME = 0.3;
const OMEGA = 2 / SMOOTH_TIME; // ~6.67 rad/s
const POS_SNAP_EPS_SQ = 0.015 * 0.015;
const TARGET_SNAP_EPS_SQ = 0.01 * 0.01;
const PARALLAX_DAMP = 5.5;

const OPENING_GLIDE_SEC = 2.2;
const OPENING_GLIDE_RADIUS_OFFSET = 5.5;
const OPENING_GLIDE_AZIMUTH_OFFSET_RAD = THREE.MathUtils.degToRad(16);
const OPENING_GLIDE_HEIGHT_OFFSET = 4.5;
const OPENING_GLIDE_TARGET_Y_OFFSET = 0.45;
const OPENING_CANCEL_EVENTS: readonly (keyof WindowEventMap)[] = [
  'pointerdown',
  'wheel',
  'touchstart',
  'keydown',
];
const OPENING_CANCEL_LISTENER_OPTIONS: AddEventListenerOptions = {
  capture: true,
  passive: true,
};

const WORLD_UP = new THREE.Vector3(0, 1, 0);

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothDampVec3(
  curr: THREE.Vector3,
  goal: THREE.Vector3,
  vel: THREE.Vector3,
  omega: number,
  dt: number,
): void {
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);

  const cx = curr.x - goal.x;
  const cy = curr.y - goal.y;
  const cz = curr.z - goal.z;

  const tx = (vel.x + omega * cx) * dt;
  const ty = (vel.y + omega * cy) * dt;
  const tz = (vel.z + omega * cz) * dt;

  vel.x = (vel.x - omega * tx) * exp;
  vel.y = (vel.y - omega * ty) * exp;
  vel.z = (vel.z - omega * tz) * exp;

  curr.x = goal.x + (cx + tx) * exp;
  curr.y = goal.y + (cy + ty) * exp;
  curr.z = goal.z + (cz + tz) * exp;
}

function computeResponsiveFov(width: number, height: number): number {
  const safeH = Math.max(1, height);
  const aspect = Math.max(0.1, width / safeH);

  if (height <= LANDSCAPE_MAX_HEIGHT && aspect >= 1.0) {
    return LANDSCAPE_FOV;
  }
  if (aspect >= 1.2) {
    return DESKTOP_FOV;
  }
  if (aspect < 0.85) {
    const rawDeg = THREE.MathUtils.radToDeg(
      2 * Math.atan(Math.tan(PORTRAIT_REF_HFOV_RAD * 0.5) / aspect),
    );
    return clamp(rawDeg, PORTRAIT_MIN_FOV, PORTRAIT_MAX_FOV);
  }
  const t = (aspect - 0.85) / (1.2 - 0.85);
  return THREE.MathUtils.lerp(42, DESKTOP_FOV, t);
}

function findLandmarkByStation(
  contract: WorldContract,
  station: number,
): LandmarkSpec | null {
  for (let i = 0; i < contract.landmarks.length; i += 1) {
    if (contract.landmarks[i].stationIndex === station) {
      return contract.landmarks[i];
    }
  }
  return contract.landmarks[station - 1] ?? null;
}

export function createCameraRig(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
  contract: WorldContract,
  onUserOrbitStart: () => void,
  onFlightComplete: (station: number, mode: 'overview' | 'focus') => void,
): CameraRig {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.zoomSpeed = 0.85;
  controls.enablePan = false;
  controls.minPolarAngle = 0.28;
  controls.maxPolarAngle = 1.46;
  controls.minDistance = DEFAULT_MIN_DISTANCE;
  controls.maxDistance = 68.0;

  let viewportW = Math.max(1, domElement.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1440));
  let viewportH = Math.max(1, domElement.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 900));
  const coarseInit =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  let isMobileViewport = viewportW < 768 || coarseInit;
  let isCardOpen = false;
  controls.rotateSpeed = isMobileViewport ? MOBILE_ROTATE_SPEED : DESKTOP_ROTATE_SPEED;

  const reducedMotionQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  let reducedMotion = reducedMotionQuery ? reducedMotionQuery.matches : false;

  // Pre-allocated vectors (strictly zero per-frame allocations)
  const goalPos = new THREE.Vector3();
  const goalTarget = new THREE.Vector3();
  const posVel = new THREE.Vector3();
  const targetVel = new THREE.Vector3();
  const preFocusPos = new THREE.Vector3();
  const preFocusTarget = new THREE.Vector3();
  const appliedParallax = new THREE.Vector3();

  const scratchPrevPos = new THREE.Vector3();
  const scratchPrevTarget = new THREE.Vector3();
  const scratchFlushPos = new THREE.Vector3();
  const scratchFlushTarget = new THREE.Vector3();
  const scratchForward = new THREE.Vector3();
  const scratchRight = new THREE.Vector3();
  const scratchUp = new THREE.Vector3();
  const scratchOffset = new THREE.Vector3();

  // Pre-allocated 2.2s opening crane glide state (strictly 0 B/frame allocs)
  const glideStartTarget = new THREE.Vector3();
  const glideEndPos = new THREE.Vector3();
  const glideEndTarget = new THREE.Vector3();
  let openingGlidePrepared = false;
  let openingGlideActive = false;
  let openingGlideElapsed = 0;
  let glideStartR = 0;
  let glideEndR = 0;
  let glideStartAz = 0;
  let glideEndAz = 0;
  let glideStartY = 0;
  let glideEndY = 0;
  let glideListenersAttached = false;

  let hasPreFocusPose = false;
  let flying = false;
  let userInteracting = false;
  let userHasOrbited = false;
  let currentStation = 0;
  let targetStation = 0;
  let logicalMode: 'overview' | 'focus' = 'overview';
  let targetModeState: 'overview' | 'focus' = 'overview';
  let disposed = false;

  let parallaxTargetX = 0;
  let parallaxTargetY = 0;
  let parallaxCurrX = 0;
  let parallaxCurrY = 0;

  function stripParallax(): void {
    if (appliedParallax.lengthSq() > 0) {
      camera.position.sub(appliedParallax);
      appliedParallax.set(0, 0, 0);
    }
  }

  function flushControls(): void {
    scratchFlushPos.copy(camera.position);
    scratchFlushTarget.copy(controls.target);
    controls.enableDamping = false;
    controls.update(0);
    camera.position.copy(scratchFlushPos);
    controls.target.copy(scratchFlushTarget);
    controls.update(0);
    controls.enableDamping = true;
  }

  function applyOpeningGlidePose(e: number): void {
    const r = glideStartR + (glideEndR - glideStartR) * e;
    let dAz = glideEndAz - glideStartAz;
    while (dAz > Math.PI) dAz -= Math.PI * 2;
    while (dAz < -Math.PI) dAz += Math.PI * 2;
    const az = glideStartAz + dAz * e;
    const y = glideStartY + (glideEndY - glideStartY) * e;

    controls.target.lerpVectors(glideStartTarget, glideEndTarget, e);
    camera.position.set(
      controls.target.x + r * Math.sin(az),
      y,
      controls.target.z + r * Math.cos(az),
    );
    camera.lookAt(controls.target);
  }

  function onOpeningGlideCancelEvent(): void {
    cancelOpeningGlide();
  }

  function attachOpeningCancelListeners(): void {
    if (glideListenersAttached || typeof window === 'undefined') return;
    glideListenersAttached = true;
    for (let i = 0; i < OPENING_CANCEL_EVENTS.length; i += 1) {
      window.addEventListener(
        OPENING_CANCEL_EVENTS[i],
        onOpeningGlideCancelEvent,
        OPENING_CANCEL_LISTENER_OPTIONS,
      );
    }
  }

  function detachOpeningCancelListeners(): void {
    if (!glideListenersAttached || typeof window === 'undefined') return;
    glideListenersAttached = false;
    for (let i = 0; i < OPENING_CANCEL_EVENTS.length; i += 1) {
      window.removeEventListener(
        OPENING_CANCEL_EVENTS[i],
        onOpeningGlideCancelEvent,
        OPENING_CANCEL_LISTENER_OPTIONS,
      );
    }
  }

  function cancelOpeningGlide(): void {
    const wasRunning = openingGlideActive || openingGlidePrepared;
    openingGlideActive = false;
    openingGlidePrepared = false;
    openingGlideElapsed = 0;
    detachOpeningCancelListeners();
    if (!wasRunning || disposed) return;
    stripParallax();
    posVel.set(0, 0, 0);
    targetVel.set(0, 0, 0);
    flushControls();
  }

  function prepareOpeningGlide(): boolean {
    if (disposed) return false;
    detachOpeningCancelListeners();
    openingGlideActive = false;
    openingGlideElapsed = 0;

    if (reducedMotion) {
      openingGlidePrepared = false;
      stripParallax();
      computeStationPose(0, 'overview', false, goalPos, goalTarget);
      camera.position.copy(goalPos);
      controls.target.copy(goalTarget);
      flushControls();
      return false;
    }

    computeStationPose(0, 'overview', false, glideEndPos, glideEndTarget);
    const dx = glideEndPos.x - glideEndTarget.x;
    const dz = glideEndPos.z - glideEndTarget.z;
    glideEndR = Math.hypot(dx, dz);
    glideEndAz = Math.atan2(dx, dz);
    glideEndY = glideEndPos.y;

    glideStartR = glideEndR + OPENING_GLIDE_RADIUS_OFFSET;
    glideStartAz = glideEndAz + OPENING_GLIDE_AZIMUTH_OFFSET_RAD;
    glideStartY = glideEndY + OPENING_GLIDE_HEIGHT_OFFSET;
    glideStartTarget.set(
      glideEndTarget.x,
      glideEndTarget.y + OPENING_GLIDE_TARGET_Y_OFFSET,
      glideEndTarget.z,
    );

    stripParallax();
    parallaxCurrX = 0;
    parallaxCurrY = 0;
    posVel.set(0, 0, 0);
    targetVel.set(0, 0, 0);
    flying = false;
    customPoseFlight = false;
    returningToPreFocus = false;
    externalPoseThisFrame = false;
    needsExternalFlush = false;
    userHasOrbited = false;
    currentStation = 0;
    targetStation = 0;
    logicalMode = 'overview';
    targetModeState = 'overview';
    controls.minDistance = DEFAULT_MIN_DISTANCE;

    goalPos.copy(glideEndPos);
    goalTarget.copy(glideEndTarget);
    applyOpeningGlidePose(0);
    flushControls();

    openingGlidePrepared = true;
    return true;
  }

  function startOpeningGlide(): void {
    if (disposed) return;
    if (reducedMotion) {
      openingGlideActive = false;
      openingGlidePrepared = false;
      openingGlideElapsed = 0;
      detachOpeningCancelListeners();
      stripParallax();
      computeStationPose(0, 'overview', false, goalPos, goalTarget);
      camera.position.copy(goalPos);
      controls.target.copy(goalTarget);
      flushControls();
      return;
    }
    if (!openingGlidePrepared && !prepareOpeningGlide()) return;
    openingGlidePrepared = false;
    openingGlideElapsed = 0;
    openingGlideActive = true;
    attachOpeningCancelListeners();
  }

  function computeStationPose(
    station: number,
    mode: 'overview' | 'focus',
    cardOpen: boolean,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
  ): void {
    const landmark = station > 0 ? findLandmarkByStation(contract, station) : null;
    const basePose = landmark ? landmark.cameraDesktop : contract.overview.cameraDesktop;
    const mobileMult = landmark
      ? landmark.mobileDistanceMultiplier
      : contract.overview.mobileDistanceMultiplier;

    outPos.set(basePose.pos[0], basePose.pos[1], basePose.pos[2]);
    outTarget.set(basePose.target[0], basePose.target[1], basePose.target[2]);

    const aspect = Math.max(0.1, viewportW / Math.max(1, viewportH));
    const isMobileLandscape = viewportH <= LANDSCAPE_MAX_HEIGHT && aspect >= 1.0;
    const isMobilePortrait = aspect < 0.85;
    const isDesktop = aspect >= 1.2 && !isMobileLandscape;

    let distMult = 1;
    let offsetY = 0;
    let offsetRight = 0;

    if (isMobileLandscape) {
      distMult = LANDSCAPE_DIST_MULT;
      offsetRight = cardOpen && mode === 'focus' ? LANDSCAPE_CARD_SHIFT_X : 0;
    } else if (isMobilePortrait) {
      distMult = mobileMult;
      offsetY =
        mode === 'focus' && station > 0
          ? PORTRAIT_FOCUS_OFFSET_Y
          : contract.overview.mobileTargetOffsetY;
    } else if (isDesktop) {
      offsetRight = cardOpen && mode === 'focus' ? DESKTOP_CARD_SHIFT_X : 0;
    } else {
      const t = clamp((aspect - 0.85) / (1.2 - 0.85), 0, 1);
      if (isMobileViewport) {
        const baseY =
          mode === 'focus' && station > 0
            ? PORTRAIT_FOCUS_OFFSET_Y
            : contract.overview.mobileTargetOffsetY;
        distMult = THREE.MathUtils.lerp(mobileMult, 1, t);
        offsetY = THREE.MathUtils.lerp(baseY, 0, t);
      } else {
        offsetRight = cardOpen && mode === 'focus' ? DESKTOP_CARD_SHIFT_X : 0;
      }
    }

    if (distMult !== 1) {
      scratchOffset.subVectors(outPos, outTarget).multiplyScalar(distMult);
      outPos.copy(outTarget).add(scratchOffset);
    }

    if (offsetY !== 0) {
      outTarget.y += offsetY;
    }

    if (offsetRight !== 0) {
      scratchForward.subVectors(outTarget, outPos).normalize();
      scratchRight.crossVectors(scratchForward, WORLD_UP);
      if (scratchRight.lengthSq() > 1e-6) {
        scratchRight.normalize();
        outTarget.addScaledVector(scratchRight, offsetRight);
      }
    }
  }

  let returningToPreFocus = false;
  let customPoseFlight = false;
  let externalPoseThisFrame = false;
  let needsExternalFlush = false;

  function applyInstantPose(station: number, mode: 'overview' | 'focus'): void {
    flying = false;
    returningToPreFocus = false;
    posVel.set(0, 0, 0);
    targetVel.set(0, 0, 0);
    parallaxCurrX = 0;
    parallaxCurrY = 0;
    appliedParallax.set(0, 0, 0);

    camera.position.copy(goalPos);
    controls.target.copy(goalTarget);
    flushControls();

    currentStation = station;
    targetStation = station;
    targetModeState = mode;
    logicalMode = mode;
    onFlightComplete(station, mode);
  }

  function startFlightToGoal(
    station: number,
    mode: 'overview' | 'focus',
    immediate: boolean,
  ): void {
    if (immediate || reducedMotion) {
      applyInstantPose(station, mode);
      return;
    }

    stripParallax();
    flushControls();

    if (!flying) {
      posVel.set(0, 0, 0);
      targetVel.set(0, 0, 0);
    }
    targetStation = station;
    targetModeState = mode;
    logicalMode = mode;
    flying = true;
  }

  function flyToStation(
    station: number,
    targetMode: 'overview' | 'focus',
    immediate = false,
  ): void {
    if (disposed) return;
    cancelOpeningGlide();
    const clampedStation = clamp(Math.round(station), 0, contract.landmarks.length);

    if (targetMode === 'focus' && logicalMode === 'overview') {
      preFocusPos.copy(camera.position).sub(appliedParallax);
      preFocusTarget.copy(controls.target);
      hasPreFocusPose = true;
    } else if (targetMode === 'overview') {
      hasPreFocusPose = false;
    }

    isCardOpen = targetMode === 'focus' && clampedStation > 0;
    userHasOrbited = false;
    returningToPreFocus = false;
    customPoseFlight = false;
    externalPoseThisFrame = false;
    needsExternalFlush = false;
    controls.minDistance = DEFAULT_MIN_DISTANCE;
    computeStationPose(clampedStation, targetMode, isCardOpen, goalPos, goalTarget);
    startFlightToGoal(clampedStation, targetMode, immediate);
  }

  function flyToPose(
    pos: [number, number, number],
    target: [number, number, number],
    immediate = false,
  ): void {
    if (disposed) return;
    cancelOpeningGlide();

    if (!hasPreFocusPose && logicalMode === 'overview') {
      preFocusPos.copy(camera.position).sub(appliedParallax);
      preFocusTarget.copy(controls.target);
      hasPreFocusPose = true;
    }

    isCardOpen = false;
    userHasOrbited = false;
    returningToPreFocus = false;
    externalPoseThisFrame = false;
    needsExternalFlush = false;
    controls.minDistance = CLOSEUP_MIN_DISTANCE;

    goalPos.set(pos[0], pos[1], pos[2]);
    goalTarget.set(target[0], target[1], target[2]);

    if (immediate || reducedMotion) {
      flying = false;
      customPoseFlight = false;
      posVel.set(0, 0, 0);
      targetVel.set(0, 0, 0);
      parallaxCurrX = 0;
      parallaxCurrY = 0;
      appliedParallax.set(0, 0, 0);
      camera.position.copy(goalPos);
      controls.target.copy(goalTarget);
      flushControls();
      return;
    }

    stripParallax();
    flushControls();
    if (!flying) {
      posVel.set(0, 0, 0);
      targetVel.set(0, 0, 0);
    }
    customPoseFlight = true;
    flying = true;
  }

  function applyExternalPose(pos: THREE.Vector3, target: THREE.Vector3): void {
    if (disposed) return;
    cancelOpeningGlide();
    if (!needsExternalFlush) {
      stripParallax();
      flushControls();
    }
    flying = false;
    customPoseFlight = false;
    returningToPreFocus = false;
    posVel.set(0, 0, 0);
    targetVel.set(0, 0, 0);
    parallaxCurrX = 0;
    parallaxCurrY = 0;
    appliedParallax.set(0, 0, 0);
    controls.minDistance = DEFAULT_MIN_DISTANCE;

    camera.position.copy(pos);
    controls.target.copy(target);
    camera.lookAt(controls.target);
    camera.updateMatrixWorld();

    externalPoseThisFrame = true;
    needsExternalFlush = true;
  }

  function returnFromFocus(immediate = false): void {
    if (disposed) return;
    cancelOpeningGlide();
    isCardOpen = false;
    userHasOrbited = false;
    customPoseFlight = false;
    externalPoseThisFrame = false;
    needsExternalFlush = false;
    controls.minDistance = DEFAULT_MIN_DISTANCE;

    if (hasPreFocusPose) {
      goalPos.copy(preFocusPos);
      goalTarget.copy(preFocusTarget);
      hasPreFocusPose = false;
      returningToPreFocus = true;
    } else {
      returningToPreFocus = false;
      computeStationPose(0, 'overview', false, goalPos, goalTarget);
    }

    startFlightToGoal(0, 'overview', immediate);
  }

  function handleResize(
    width: number,
    height: number,
    isMobile: boolean,
    cardOpen: boolean,
  ): void {
    if (disposed) return;
    const prevW = viewportW;
    const prevH = viewportH;
    const prevCardOpen = isCardOpen;
    const prevMobile = isMobileViewport;

    viewportW = Math.max(1, width);
    viewportH = Math.max(1, height);
    isMobileViewport = isMobile;
    isCardOpen = cardOpen;

    controls.rotateSpeed = isMobile ? MOBILE_ROTATE_SPEED : DESKTOP_ROTATE_SPEED;
    camera.aspect = viewportW / viewportH;
    camera.fov = computeResponsiveFov(viewportW, viewportH);
    camera.updateProjectionMatrix();

    if (openingGlideActive) {
      computeStationPose(0, 'overview', false, glideEndPos, glideEndTarget);
      goalPos.copy(glideEndPos);
      goalTarget.copy(glideEndTarget);
      const dx = glideEndPos.x - glideEndTarget.x;
      const dz = glideEndPos.z - glideEndTarget.z;
      glideEndR = Math.hypot(dx, dz);
      glideEndAz = Math.atan2(dx, dz);
      glideEndY = glideEndPos.y;
      const u = clamp(openingGlideElapsed / OPENING_GLIDE_SEC, 0, 1);
      const e = 1 - (1 - u) * (1 - u) * (1 - u);
      applyOpeningGlidePose(e);
      return;
    }

    if (openingGlidePrepared) {
      prepareOpeningGlide();
      return;
    }

    if (flying) {
      if (!returningToPreFocus && !customPoseFlight) {
        computeStationPose(targetStation, targetModeState, isCardOpen, goalPos, goalTarget);
      }
      return;
    }

    const geometryClassChanged =
      prevMobile !== isMobile ||
      Math.abs(prevW - viewportW) > 2 ||
      Math.abs(prevH - viewportH) > 2;

    if (prevCardOpen !== isCardOpen && logicalMode === 'focus' && currentStation > 0 && !userHasOrbited) {
      returningToPreFocus = false;
      computeStationPose(currentStation, 'focus', isCardOpen, goalPos, goalTarget);
      startFlightToGoal(currentStation, 'focus', reducedMotion);
    } else if (geometryClassChanged && currentStation === 0 && logicalMode === 'overview' && !userHasOrbited) {
      stripParallax();
      computeStationPose(0, 'overview', false, goalPos, goalTarget);
      camera.position.copy(goalPos);
      controls.target.copy(goalTarget);
      flushControls();
    }
  }

  function setPointerParallax(ndcX: number, ndcY: number): void {
    if (!Number.isFinite(ndcX) || !Number.isFinite(ndcY)) return;
    parallaxTargetX = clamp(ndcX, -1, 1);
    parallaxTargetY = clamp(ndcY, -1, 1);
  }

  function update(dt: number, _elapsed: number, isIdle: boolean): boolean {
    if (disposed) return false;
    if (externalPoseThisFrame) {
      externalPoseThisFrame = false;
      return true;
    }
    if (needsExternalFlush) {
      needsExternalFlush = false;
      flushControls();
    }
    const safeDt = dt > 0 ? Math.min(dt, 0.05) : 0.016;

    scratchPrevPos.copy(camera.position);
    scratchPrevTarget.copy(controls.target);
    stripParallax();

    let completedThisFrame = false;

    if (openingGlideActive) {
      openingGlideElapsed += safeDt;
      const u = clamp(openingGlideElapsed / OPENING_GLIDE_SEC, 0, 1);
      const invU = 1 - u;
      const e = 1 - invU * invU * invU; // cubicOut
      applyOpeningGlidePose(e);

      if (u >= 1) {
        camera.position.copy(glideEndPos);
        controls.target.copy(glideEndTarget);
        posVel.set(0, 0, 0);
        targetVel.set(0, 0, 0);
        openingGlideActive = false;
        openingGlideElapsed = 0;
        detachOpeningCancelListeners();
        flushControls();
        completedThisFrame = true;
      }
    } else if (flying) {
      smoothDampVec3(camera.position, goalPos, posVel, OMEGA, safeDt);
      smoothDampVec3(controls.target, goalTarget, targetVel, OMEGA, safeDt);

      const posErrSq = camera.position.distanceToSquared(goalPos);
      const targetErrSq = controls.target.distanceToSquared(goalTarget);

      if (posErrSq < POS_SNAP_EPS_SQ && targetErrSq < TARGET_SNAP_EPS_SQ) {
        camera.position.copy(goalPos);
        controls.target.copy(goalTarget);
        posVel.set(0, 0, 0);
        targetVel.set(0, 0, 0);
        const wasCustomPose = customPoseFlight;
        flying = false;
        customPoseFlight = false;
        returningToPreFocus = false;
        flushControls();
        completedThisFrame = true;
        if (!wasCustomPose) {
          currentStation = targetStation;
          const arrivedMode = targetModeState;
          logicalMode = arrivedMode;
          onFlightComplete(currentStation, arrivedMode);
        }
      } else {
        camera.lookAt(controls.target);
      }
    } else {
      controls.update(safeDt);
      if (camera.position.y < 1.2) {
        camera.position.y = 1.2;
        camera.lookAt(controls.target);
      }
    }

    if (reducedMotion) {
      parallaxCurrX = 0;
      parallaxCurrY = 0;
    } else if (!isIdle) {
      const tx = flying || openingGlideActive || userInteracting ? 0 : parallaxTargetX;
      const ty = flying || openingGlideActive || userInteracting ? 0 : parallaxTargetY;
      const alpha = 1 - Math.exp(-PARALLAX_DAMP * safeDt);
      parallaxCurrX += (tx - parallaxCurrX) * alpha;
      parallaxCurrY += (ty - parallaxCurrY) * alpha;
      if (Math.abs(tx - parallaxCurrX) < 1e-4) parallaxCurrX = tx;
      if (Math.abs(ty - parallaxCurrY) < 1e-4) parallaxCurrY = ty;
    }

    if (Math.abs(parallaxCurrX) > 1e-5 || Math.abs(parallaxCurrY) > 1e-5) {
      const dist = camera.position.distanceTo(controls.target);
      const ampX = Math.min(0.42, dist * 0.013);
      const ampY = Math.min(0.24, dist * 0.008);

      scratchForward.subVectors(controls.target, camera.position).normalize();
      scratchRight.crossVectors(scratchForward, WORLD_UP);
      if (scratchRight.lengthSq() > 1e-6) {
        scratchRight.normalize();
      } else {
        scratchRight.set(1, 0, 0);
      }
      scratchUp.crossVectors(scratchRight, scratchForward).normalize();

      appliedParallax
        .set(0, 0, 0)
        .addScaledVector(scratchRight, parallaxCurrX * ampX)
        .addScaledVector(scratchUp, parallaxCurrY * ampY);

      camera.position.add(appliedParallax);
      camera.lookAt(controls.target);
    }

    return (
      flying ||
      openingGlideActive ||
      completedThisFrame ||
      scratchPrevPos.distanceToSquared(camera.position) > 1e-10 ||
      scratchPrevTarget.distanceToSquared(controls.target) > 1e-10
    );
  }

  function onControlStart(): void {
    if (disposed) return;
    cancelOpeningGlide();
    if (needsExternalFlush) {
      needsExternalFlush = false;
      externalPoseThisFrame = false;
      flushControls();
    }
    flying = false;
    customPoseFlight = false;
    returningToPreFocus = false;
    posVel.set(0, 0, 0);
    targetVel.set(0, 0, 0);
    userInteracting = true;
    userHasOrbited = true;
    onUserOrbitStart();
  }

  function onControlEnd(): void {
    userInteracting = false;
  }

  function onReducedMotionChange(e: MediaQueryListEvent): void {
    reducedMotion = e.matches;
    if (reducedMotion) {
      if (openingGlideActive || openingGlidePrepared) {
        cancelOpeningGlide();
      }
      stripParallax();
      parallaxCurrX = 0;
      parallaxCurrY = 0;
    }
  }

  controls.addEventListener('start', onControlStart);
  controls.addEventListener('end', onControlEnd);
  if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', onReducedMotionChange);
  }

  // Initialize hero overview framing immediately
  camera.aspect = viewportW / viewportH;
  camera.fov = computeResponsiveFov(viewportW, viewportH);
  camera.updateProjectionMatrix();
  computeStationPose(0, 'overview', false, goalPos, goalTarget);
  camera.position.copy(goalPos);
  controls.target.copy(goalTarget);
  flushControls();

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    flying = false;
    openingGlideActive = false;
    openingGlidePrepared = false;
    openingGlideElapsed = 0;
    detachOpeningCancelListeners();
    stripParallax();
    controls.removeEventListener('start', onControlStart);
    controls.removeEventListener('end', onControlEnd);
    if (reducedMotionQuery && typeof reducedMotionQuery.removeEventListener === 'function') {
      reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
    }
    controls.dispose();
  }

  return {
    controls,
    flyToStation,
    flyToPose,
    applyExternalPose,
    returnFromFocus,
    prepareOpeningGlide,
    startOpeningGlide,
    cancelOpeningGlide,
    isOpeningGliding: () => openingGlideActive,
    handleResize,
    update,
    isFlying: () => flying || openingGlideActive,
    setPointerParallax,
    dispose,
  };
}
