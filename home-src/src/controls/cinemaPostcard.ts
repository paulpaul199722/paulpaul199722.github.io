import * as THREE from 'three';
import type {
  CameraPose,
  CodexPropSpec,
  Vec3Tuple,
  WorldContract,
} from '../types/world';

export const CINEMA_TOUR_DURATION_SEC = 36;
export const MOBILE_TOUR_DISTANCE_MULT = 1.22;
export const MOBILE_PROP_DISTANCE_MULT = 1.18;
export const MOBILE_PROP_TARGET_OFFSET_Y = -0.14;
export const PORTRAIT_ASPECT_THRESHOLD = 0.85;

export interface CinemaTourSample {
  timeOfDay: number;
  progress: number;
}

export interface CinemaTourOptions {
  onStop?: () => void;
}

export interface CinemaTourController {
  readonly durationSec: number;
  start(initialTimeOfDay: number): void;
  stop(): void;
  isActive(): boolean;
  sample(
    dt: number,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
    isMobile: boolean,
  ): CinemaTourSample;
  attachCancelListeners(
    onCancel?: () => void,
    shouldIgnore?: (event: Event) => boolean,
  ): () => void;
}

export interface PropFocusPose {
  pos: Vec3Tuple;
  target: Vec3Tuple;
}

const CANCEL_EVENTS = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const;

const FALLBACK_WAYPOINTS: readonly CameraPose[] = [
  { pos: [22.8, 10.6, 23.6], target: [0.0, 2.8, -0.6] },
  { pos: [4.5, 5.2, 18.2], target: [1.2, 2.1, 4.2] },
  { pos: [-13.2, 5.4, 13.0], target: [-6.4, 2.3, 4.8] },
  { pos: [-17.6, 6.4, 2.6], target: [-7.6, 3.2, -2.2] },
  { pos: [-14.8, 9.8, -11.8], target: [-4.2, 5.8, -5.6] },
  { pos: [-1.8, 11.4, -17.4], target: [-3.4, 6.2, -5.4] },
  { pos: [13.2, 8.2, -13.6], target: [7.2, 3.4, -2.6] },
  { pos: [18.4, 6.4, -0.4], target: [7.8, 3.1, -2.4] },
  { pos: [15.4, 5.6, 11.8], target: [6.8, 2.4, 4.4] },
  { pos: [12.0, 8.4, 17.6], target: [0.4, 3.8, 0.2] },
];

function wrapHours24(hours: number): number {
  if (!Number.isFinite(hours)) return 18;
  const wrapped = ((hours % 24) + 24) % 24;
  return wrapped === 0 ? 0 : wrapped;
}

function isPortraitFraming(isMobile: boolean, aspect?: number): boolean {
  if (typeof aspect === 'number' && Number.isFinite(aspect) && aspect > 0) {
    return aspect < PORTRAIT_ASPECT_THRESHOLD;
  }
  if (!isMobile) return false;
  if (
    typeof window !== 'undefined' &&
    window.innerHeight > 0 &&
    window.innerWidth < 768
  ) {
    return window.innerWidth / window.innerHeight < PORTRAIT_ASPECT_THRESHOLD;
  }
  return true;
}

function resolveWaypoints(contract: WorldContract): readonly CameraPose[] {
  const list = contract.cinemaTourWaypoints;
  if (Array.isArray(list) && list.length >= 3) {
    return list;
  }
  return FALLBACK_WAYPOINTS;
}

/**
 * 36-second closed centripetal Catmull-Rom cinema tour around the entire island
 * with a continuous 24-hour diurnal light sweep and 0ms instant cancellation.
 */
export function createCinemaTour(
  contract: WorldContract,
  options?: CinemaTourOptions,
): CinemaTourController {
  const waypoints = resolveWaypoints(contract);
  const posPoints = waypoints.map(
    (wp) => new THREE.Vector3(wp.pos[0], wp.pos[1], wp.pos[2]),
  );
  const targetPoints = waypoints.map(
    (wp) => new THREE.Vector3(wp.target[0], wp.target[1], wp.target[2]),
  );

  const posCurve = new THREE.CatmullRomCurve3(posPoints, true, 'centripetal', 0.5);
  const targetCurve = new THREE.CatmullRomCurve3(targetPoints, true, 'centripetal', 0.5);
  posCurve.arcLengthDivisions = 240;
  targetCurve.arcLengthDivisions = 240;
  posCurve.updateArcLengths();
  targetCurve.updateArcLengths();

  // Pre-allocated scratch vector (zero per-frame heap allocations)
  const scratchRay = new THREE.Vector3();

  let active = false;
  let elapsed = 0;
  let startTimeOfDay = 18;

  function start(initialTimeOfDay: number): void {
    startTimeOfDay = wrapHours24(initialTimeOfDay);
    elapsed = 0;
    active = true;
  }

  function stop(): void {
    if (!active) return;
    active = false;
    options?.onStop?.();
  }

  function isActive(): boolean {
    return active;
  }

  function sample(
    dt: number,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
    isMobile: boolean,
  ): CinemaTourSample {
    if (active && Number.isFinite(dt) && dt > 0) {
      elapsed += dt;
    }

    const wrappedElapsed =
      ((elapsed % CINEMA_TOUR_DURATION_SEC) + CINEMA_TOUR_DURATION_SEC) %
      CINEMA_TOUR_DURATION_SEC;
    const progress = wrappedElapsed / CINEMA_TOUR_DURATION_SEC;

    posCurve.getPointAt(progress, outPos);
    targetCurve.getPointAt(progress, outTarget);

    if (isPortraitFraming(isMobile)) {
      scratchRay.subVectors(outPos, outTarget).multiplyScalar(MOBILE_TOUR_DISTANCE_MULT);
      outPos.copy(outTarget).add(scratchRay);
    }

    const timeOfDay = wrapHours24(startTimeOfDay + progress * 24);
    return { timeOfDay, progress };
  }

  function attachCancelListeners(
    onCancel?: () => void,
    shouldIgnore?: (event: Event) => boolean,
  ): () => void {
    if (typeof window === 'undefined') {
      return () => undefined;
    }

    const handleCancel = (event: Event): void => {
      if (!active) return;
      if (shouldIgnore && shouldIgnore(event)) return;
      stop();
      onCancel?.();
    };

    const listenerOpts: AddEventListenerOptions = { capture: true, passive: true };
    for (let i = 0; i < CANCEL_EVENTS.length; i += 1) {
      window.addEventListener(CANCEL_EVENTS[i], handleCancel, listenerOpts);
    }

    return () => {
      for (let i = 0; i < CANCEL_EVENTS.length; i += 1) {
        window.removeEventListener(CANCEL_EVENTS[i], handleCancel, listenerOpts);
      }
    };
  }

  return {
    durationSec: CINEMA_TOUR_DURATION_SEC,
    start,
    stop,
    isActive,
    sample,
    attachCancelListeners,
  };
}

/**
 * Computes close-up camera pose for a Codex discovery prop, pulling back 1.18x
 * along the view ray and nudging target -0.14m on mobile portrait viewports
 * (aspect < 0.85) so the prop sits cleanly centered above the mobile story pill.
 */
export function computePropFocusPose(
  prop: CodexPropSpec,
  isMobile: boolean,
  aspect?: number,
): PropFocusPose {
  const [px, py, pz] = prop.cameraPos;
  const [tx, ty, tz] = prop.cameraTarget;

  if (!isPortraitFraming(isMobile, aspect)) {
    return {
      pos: [px, py, pz],
      target: [tx, ty, tz],
    };
  }

  const dx = px - tx;
  const dy = py - ty;
  const dz = pz - tz;

  return {
    pos: [
      tx + dx * MOBILE_PROP_DISTANCE_MULT,
      ty + dy * MOBILE_PROP_DISTANCE_MULT,
      tz + dz * MOBILE_PROP_DISTANCE_MULT,
    ],
    target: [tx, ty + MOBILE_PROP_TARGET_OFFSET_Y, tz],
  };
}
