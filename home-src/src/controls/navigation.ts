import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CabinStore, CinemaChapterId } from '../state/cabinStore';
import {
  SANCTUARY_POIS_BY_ID,
  type SanctuaryPoiId,
} from '../scene/japanContract';
import {
  CINEMA_CH0_PORTRAIT_TARGET_BIAS,
  CINEMA_CHAPTER_IDS,
  CINEMA_CHAPTER_PRESETS,
  CINEMA_FLIGHT_LOOP_DURATION_SEC,
  CINEMA_FLIGHT_REDUCED_DURATION_SEC,
  CINEMA_FLIGHT_WAYPOINTS,
  CINEMA_HERO_PORTRAIT_DIST_BOOST,
  CINEMA_NEAREST_U_SAMPLES,
  CINEMA_SPLINE_MIN_Y,
  CINEMA_STORY_RAIL_DAMP_LAMBDA,
  CINEMA_STORY_RAIL_SCROLL_GAIN,
  CINEMA_STORY_RAIL_SNAP_REST_SEC,
  CINEMA_STORY_RAIL_SNAP_THRESHOLD_U,
  findMagnetSnapChapterForSplineU,
  getNearestChapterForSplineU,
  resolveBlenderCameraAnchors,
  shortestSplineArc01,
  type BlenderCameraAnchorsSource,
} from './cinemaChapters';

export type { CinemaChapterId } from '../state/cabinStore';
export type { SanctuaryPoiId } from '../scene/japanContract';
export type {
  BlenderCameraAnchorsInput,
  BlenderCameraAnchorsSource,
  BlenderCameraChapterAnchor,
  ResolvedBlenderChapterViewpoint,
} from './cinemaChapters';

export interface CinemaNavigationOptions {
  readonly camera: THREE.PerspectiveCamera;
  readonly domElement: HTMLElement;
  readonly store: CabinStore;
  readonly onUserInteraction?: () => void;
  readonly isIdle?: () => boolean;
}

export interface CinemaNavigationController {
  readonly controls: OrbitControls;
  update(dt: number, elapsed: number): void;
  resize(width: number, height: number): void;
  setAutoFly(enabled: boolean): void;
  isAutoFlyActive(): boolean;
  flyToChapter(chapter: CinemaChapterId): void;
  getActiveChapter(): CinemaChapterId;
  hydrateBlenderCameraAnchors(anchors: BlenderCameraAnchorsSource): number;
  getHydratedChapterCount(): number;
  focusPoi(poiId: SanctuaryPoiId): void;
  clearPoiFocus(options?: { readonly resumeAutoFly?: boolean }): void;
  getFocusedPoi(): SanctuaryPoiId | null;
  advanceStoryRail(deltaU: number): void;
  setStoryProgress(u: number): void;
  isStoryRailActive(): boolean;
  setIdle(idle: boolean): void;
  isTransitioning(): boolean;
  isActivelyMoving(): boolean;
  getCameraDistance(): number;
  getFlightProgress(): number;
  dispose(): void;
}

/** Alias matching Playstyle C brief naming (`NavigationController`). */
export type NavigationController = CinemaNavigationController;

interface MutableChapterPreset {
  posX: number;
  posY: number;
  posZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  fov: number;
  resumeAutoFly: boolean;
  portraitDistanceBoost: number;
  splineAnchorIndex: number;
}

interface MutableSplineMeta {
  speedScale: number;
  fov: number;
  chapter: CinemaChapterId;
}

interface MutableGlideState {
  active: boolean;
  elapsed: number;
  duration: number;
  readonly startPos: THREE.Vector3;
  readonly controlPos: THREE.Vector3;
  readonly endPos: THREE.Vector3;
  readonly startTarget: THREE.Vector3;
  readonly endTarget: THREE.Vector3;
  startFov: number;
  endFov: number;
  resumeAutoFlyOnComplete: boolean;
  restoreStoryRailOnComplete: boolean;
  restoreFlightU: number;
  targetChapter: CinemaChapterId;
  targetPoiId: SanctuaryPoiId | null;
}

// ---------------------------------------------------------------------------
// Flight Loop, Story Rail, Parallax & Camera Constants
// ---------------------------------------------------------------------------

const AUTO_FLY_BLEND_IN_SEC = 1.4;
const AUTO_FLY_REDUCED_BLEND_IN_SEC = 0.25;
const STORY_RAIL_REENTRY_BLEND_SEC = 0.42;
const STORY_RAIL_REDUCED_BLEND_SEC = 0.14;
const CHAPTER_GLIDE_DURATION_SEC = 1.25;
const CHAPTER_GLIDE_REDUCED_DURATION_SEC = 0.32;
const POI_GLIDE_DURATION_SEC = 1.05;
const POI_RETURN_GLIDE_DURATION_SEC = 0.92;
const POI_GLIDE_REDUCED_DURATION_SEC = 0.26;
const PANORAMA_HANDOFF_BLEND_SEC = 0.65;

const FREE_FLIGHT_MIN_Y = 0.9;
const FREE_FLIGHT_MAX_Y = 36.0;
const FREE_FLIGHT_MAX_XZ = 44.0;

const TARGET_MIN_X = -16.0;
const TARGET_MAX_X = 16.0;
const TARGET_MIN_Y = 0.2;
const TARGET_MAX_Y = 6.5;
const TARGET_MIN_Z = -15.0;
const TARGET_MAX_Z = 15.0;

const ORBIT_DAMPING_FACTOR = 0.055;
const ORBIT_MIN_DISTANCE = 2.0;
const ORBIT_MAX_DISTANCE = 44.0;
const ORBIT_MIN_POLAR = 0.22;
const ORBIT_MAX_POLAR = 1.545;
const ORBIT_ROTATE_SPEED = 0.72;
const ORBIT_ZOOM_SPEED = 0.88;
const ORBIT_PAN_SPEED = 0.85;
const MOBILE_ORBIT_ROTATE_SPEED = 0.62;
const MOBILE_ORBIT_ZOOM_SPEED = 0.74;
const MOBILE_ORBIT_PAN_SPEED = 0.72;

// Portrait aspect-ratio adaptive FOV boost (e.g. 375x812 mobile)
const PORTRAIT_ASPECT_THRESHOLD = 0.8;
const PORTRAIT_ASPECT_FULL = 0.5;
const PORTRAIT_FOV_BOOST_DEG = 8.5;
const POI_PORTRAIT_DIST_BOOST = 0.08;

// Subtle natural aerial drone feel
const BREATH_PRIMARY_AMP_M = 0.1;
const BREATH_SECONDARY_AMP_M = 0.04;
const MAX_BANK_ROLL_RAD = 0.032;
const BANK_ROLL_GAIN = 0.16;
const BANK_ROLL_DAMP_LAMBDA = 3.2;
const BANK_ROLL_RESET_LAMBDA = 6.0;

// Subtle additive camera parallax (`taiwan16r` inspired, zero drift)
const PARALLAX_DESKTOP_MAX_X = 0.36;
const PARALLAX_DESKTOP_MAX_Y = 0.22;
const PARALLAX_MOBILE_MAX_X = 0.24;
const PARALLAX_MOBILE_MAX_Y = 0.16;
const PARALLAX_DAMP_LAMBDA = 4.2;
const PARALLAX_IDLE_RETURN_LAMBDA = 5.5;
const PARALLAX_DRAG_ZERO_LAMBDA = 8.5;
const PARALLAX_ALTITUDE_ZERO_Y = 1.05;
const PARALLAX_ALTITUDE_FULL_Y = 1.45;
const PARALLAX_SETTLE_EPS = 4e-4;
const PARALLAX_POINTER_IDLE_SEC = 1.6;
const TILT_MAX_GAMMA_DEG = 22.0;
const TILT_MAX_BETA_DEG = 18.0;
const TILT_DEADZONE = 0.04;
const TILT_CHANGE_EPS_DEG = 0.4;
const TILT_IDLE_TIMEOUT_SEC = 1.6;
const PRE_TAP_GRACE_SEC = 0.45;

// Smooth free-drone float keys (WASD / Arrows / Q / E)
const FLOAT_BASE_SPEED = 4.4;
const FLOAT_VERT_SPEED = 3.2;
const FLOAT_SHIFT_MULT = 1.6;
const FLOAT_DAMP_LAMBDA = 8.5;
const FLOAT_VEL_EPS_SQ = 1e-4;
const ORBIT_MOVE_EPS_SQ = 1e-6;
const ORBIT_SETTLE_TAIL_SEC = 0.22;

// ---------------------------------------------------------------------------
// Pure Math Utilities (Zero Allocation)
// ---------------------------------------------------------------------------

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function wrap01(u: number): number {
  const m = u % 1;
  return m < 0 ? m + 1 : m;
}

function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function smoothstepRange(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  return smoothstep01((x - edge0) / (edge1 - edge0));
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function shortestAngleDelta(from: number, to: number): number {
  let a = (to - from + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

function applyDeadzone(value: number, deadzone: number): number {
  const abs = Math.abs(value);
  if (abs <= deadzone) return 0;
  const scaled = (abs - deadzone) / (1 - deadzone);
  return value < 0 ? -scaled : scaled;
}

function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.isContentEditable;
}

function isCoarsePointerDevice(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches
  );
}

function getScreenOrientationDeg(): number {
  if (typeof window === 'undefined') return 0;
  const screenAngle = window.screen?.orientation?.angle;
  if (typeof screenAngle === 'number' && Number.isFinite(screenAngle)) {
    return screenAngle;
  }
  const legacyOrientation = (window as { orientation?: unknown }).orientation;
  if (typeof legacyOrientation === 'number' && Number.isFinite(legacyOrientation)) {
    return legacyOrientation;
  }
  return 0;
}

function segmentIntersectsRectXZ(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
): boolean {
  // Slab test on 2D segment A->B against AABB [minX..maxX] x [minZ..maxZ]
  let tMin = 0;
  let tMax = 1;
  const dx = bx - ax;
  const dz = bz - az;

  if (Math.abs(dx) < 1e-6) {
    if (ax < minX || ax > maxX) return false;
  } else {
    const invDx = 1 / dx;
    let t1 = (minX - ax) * invDx;
    let t2 = (maxX - ax) * invDx;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }

  if (Math.abs(dz) < 1e-6) {
    if (az < minZ || az > maxZ) return false;
  } else {
    const invDz = 1 / dz;
    let t1 = (minZ - az) * invDz;
    let t2 = (maxZ - az) * invDz;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }

  return tMax >= tMin && tMax >= 0 && tMin <= 1;
}

function createInitialMutablePresets(): Record<CinemaChapterId, MutableChapterPreset> {
  const result = {} as Record<CinemaChapterId, MutableChapterPreset>;
  for (let i = 0; i < CINEMA_CHAPTER_IDS.length; i++) {
    const ch = CINEMA_CHAPTER_IDS[i]!;
    const p = CINEMA_CHAPTER_PRESETS[ch];
    result[ch] = {
      posX: p.pos[0],
      posY: Math.max(FREE_FLIGHT_MIN_Y, p.pos[1]),
      posZ: p.pos[2],
      targetX: p.target[0],
      targetY: p.target[1],
      targetZ: p.target[2],
      fov: p.fov,
      resumeAutoFly: p.resumeAutoFly,
      portraitDistanceBoost: p.portraitDistanceBoost,
      splineAnchorIndex: p.splineAnchorIndex,
    };
  }
  return result;
}

// ---------------------------------------------------------------------------
// Pure Cinematic Aerial Flight, Story Rail & Diorama Navigation Controller
// ---------------------------------------------------------------------------

export function createCinemaFlightNavigation(
  options: CinemaNavigationOptions,
): CinemaNavigationController {
  const { camera, domElement, store, onUserInteraction, isIdle } = options;

  let disposed = false;
  let syncingStore = false;
  let hasRunUpdate = false;

  // Mutable chapter presets initialized from Stage-1 fallback, hydrated on Stage-2 GLB load
  const activeChapterPresets = createInitialMutablePresets();
  const activeWaypointFovs: number[] = CINEMA_FLIGHT_WAYPOINTS.map((w) => w.fov);
  const hydratedChapters = new Set<CinemaChapterId>();

  // Closed centripetal Catmull-Rom splines (16 waypoints / 84s loop, zero overshoot, zero clipping)
  const waypointCount = CINEMA_FLIGHT_WAYPOINTS.length;
  const posCurve = new THREE.CatmullRomCurve3(
    CINEMA_FLIGHT_WAYPOINTS.map((w) => new THREE.Vector3(w.pos[0], w.pos[1], w.pos[2])),
    true,
    'centripetal',
  );
  const targetCurve = new THREE.CatmullRomCurve3(
    CINEMA_FLIGHT_WAYPOINTS.map(
      (w) => new THREE.Vector3(w.target[0], w.target[1], w.target[2]),
    ),
    true,
    'centripetal',
  );

  // Pre-allocated scratch math objects (STRICTLY ZERO per-frame heap allocations)
  const scratchSplinePos = new THREE.Vector3();
  const scratchSplineTarget = new THREE.Vector3();
  const scratchOffset = new THREE.Vector3();
  const scratchTangent = new THREE.Vector3();
  const scratchBezierA = new THREE.Vector3();
  const scratchBezierB = new THREE.Vector3();
  const scratchForward = new THREE.Vector3();
  const scratchRight = new THREE.Vector3();
  const scratchTargetFloatVel = new THREE.Vector3();
  const scratchFloatVel = new THREE.Vector3();
  const scratchMoveDelta = new THREE.Vector3();
  const scratchPrevTarget = new THREE.Vector3();
  const scratchSavedPos = new THREE.Vector3();
  const scratchSavedTarget = new THREE.Vector3();
  const scratchLastCamPos = new THREE.Vector3();
  const scratchLastTarget = new THREE.Vector3();
  const scratchNearestPt = new THREE.Vector3();
  const scratchParallaxForward = new THREE.Vector3();
  const scratchParallaxRight = new THREE.Vector3();
  const scratchParallaxUp = new THREE.Vector3();
  const appliedParallaxOffset = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);

  const scratchSplineMeta: MutableSplineMeta = {
    speedScale: 1,
    fov: CINEMA_CHAPTER_PRESETS.panorama.fov,
    chapter: 'panorama',
  };

  // Cross-blend snapshot when smoothly entering auto-fly or story rail from Free Flight
  const blendStartPos = new THREE.Vector3();
  const blendStartTarget = new THREE.Vector3();
  let blendStartFov = CINEMA_CHAPTER_PRESETS.panorama.fov;
  let blendInActive = false;
  let blendInElapsed = 0;
  let blendInDuration = AUTO_FLY_BLEND_IN_SEC;

  // Reusable mutable chapter & POI glide state (zero allocations per switch)
  const glide: MutableGlideState = {
    active: false,
    elapsed: 0,
    duration: CHAPTER_GLIDE_DURATION_SEC,
    startPos: new THREE.Vector3(),
    controlPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    startFov: CINEMA_CHAPTER_PRESETS.panorama.fov,
    endFov: CINEMA_CHAPTER_PRESETS.panorama.fov,
    resumeAutoFlyOnComplete: false,
    restoreStoryRailOnComplete: false,
    restoreFlightU: 0,
    targetChapter: 'panorama',
    targetPoiId: null,
  };

  // Pre-allocated POI return snapshot (restored cleanly by `clearPoiFocus()`)
  const poiReturnPos = new THREE.Vector3();
  const poiReturnTarget = new THREE.Vector3();
  let poiReturnFov = CINEMA_CHAPTER_PRESETS.panorama.fov;
  let poiReturnAutoFly = false;
  let poiReturnStoryRail = false;
  let poiReturnChapter: CinemaChapterId = 'panorama';
  let poiReturnFlightU = 0;
  let hasPoiReturnPose = false;

  // Pre-allocated pre-tap snapshot so clicking a 3D POI restores pre-click autoFly/storyRail cleanly
  const preTapPos = new THREE.Vector3();
  const preTapTarget = new THREE.Vector3();
  let preTapFov = CINEMA_CHAPTER_PRESETS.panorama.fov;
  let preTapAutoFly = false;
  let preTapStoryRail = false;
  let preTapChapter: CinemaChapterId = 'panorama';
  let preTapFlightU = 0;
  let preTapElapsed = -10;
  let hasPreTapSnapshot = false;

  // Core navigation state
  const initState = store.getState();
  let autoFly = Boolean(initState.autoFly);
  let activeChapter: CinemaChapterId = initState.activeChapter;
  let focusedPoiId: SanctuaryPoiId | null = initState.activePoiId ?? null;
  let flightU = 0;
  let onSpline = true;
  let baseFov = CINEMA_CHAPTER_PRESETS.panorama.fov;
  let currentBankRoll = 0;
  let prevHeadingRad = 0;
  let hasPrevHeading = false;
  let internalElapsed = 0;
  let orbitSettlingTimer = 0;
  let externalIdle = false;

  // Scroll-driven story rail state
  let storyRailActive = false;
  let scrollTargetU = 0;
  let unwrappedFlightU = 0;
  let unwrappedScrollTargetU = 0;
  let scrollRestSec = 0;
  let scrollMagnetSnapped = true;
  let scrollSettled = true;

  // Subtle additive parallax state (Desktop Pointer NDC + Mobile DeviceOrientation Tilt)
  let pointerNdcX = 0;
  let pointerNdcY = 0;
  let hasPointerParallax = false;
  let pointerIdleSec = PARALLAX_POINTER_IDLE_SEC + 1;
  let tiltNdcX = 0;
  let tiltNdcY = 0;
  let hasTiltParallax = false;
  let hasTiltBaseline = false;
  let tiltBaseBeta = 0;
  let tiltBaseGamma = 0;
  let lastRawTiltBeta = 0;
  let lastRawTiltGamma = 0;
  let tiltIdleSec = TILT_IDLE_TIMEOUT_SEC + 1;
  let useMobileTiltActive = false;
  let curParallaxX = 0;
  let curParallaxY = 0;
  let targetParallaxX = 0;
  let targetParallaxY = 0;

  // Input state (Free-Flight aerial observation & optional float keys)
  let lastPointerWasTouch = false;
  let isPointerDown = false;
  const keysDown = new Set<string>();

  const getPortraitFactor = (): number =>
    smoothstepRange(PORTRAIT_ASPECT_THRESHOLD, PORTRAIT_ASPECT_FULL, camera.aspect);

  const computeEffectiveFov = (desktopFov: number): number =>
    desktopFov + PORTRAIT_FOV_BOOST_DEG * getPortraitFactor();

  const applyCameraFov = (desktopFov: number): void => {
    baseFov = desktopFov;
    const effective = computeEffectiveFov(desktopFov);
    if (Math.abs(camera.fov - effective) > 1e-3) {
      camera.fov = effective;
      camera.updateProjectionMatrix();
    }
  };

  const getPresetAnchorU = (chapter: CinemaChapterId): number => {
    const preset = activeChapterPresets[chapter] ?? activeChapterPresets.panorama;
    if (waypointCount <= 0) return 0;
    return (
      (((preset.splineAnchorIndex % waypointCount) + waypointCount) % waypointCount) /
      waypointCount
    );
  };

  const evaluateSplineMeta = (u: number): MutableSplineMeta => {
    const wrapped = wrap01(u);
    const scaled = wrapped * waypointCount;
    const i0 = Math.floor(scaled) % waypointCount;
    const i1 = (i0 + 1) % waypointCount;
    const frac = smoothstep01(scaled - Math.floor(scaled));
    const w0 = CINEMA_FLIGHT_WAYPOINTS[i0]!;
    const w1 = CINEMA_FLIGHT_WAYPOINTS[i1]!;
    const fov0 = activeWaypointFovs[i0] ?? w0.fov;
    const fov1 = activeWaypointFovs[i1] ?? w1.fov;
    scratchSplineMeta.speedScale =
      w0.speedScale + (w1.speedScale - w0.speedScale) * frac;
    scratchSplineMeta.fov = fov0 + (fov1 - fov0) * frac;
    scratchSplineMeta.chapter = getNearestChapterForSplineU(wrapped);
    return scratchSplineMeta;
  };

  const sampleSplinePose = (
    u: number,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
  ): void => {
    const wrapped = wrap01(u);
    posCurve.getPoint(wrapped, outPos);
    targetCurve.getPoint(wrapped, outTarget);

    // Subtle Ch0 portrait target bias (-0.45, -0.35, +0.30) + pullback on portrait viewports
    const portrait = getPortraitFactor();
    if (portrait > 1e-4) {
      const ch0Dist = Math.abs(
        shortestSplineArc01(wrapped, getPresetAnchorU('panorama')),
      );
      const ch0Weight = 1 - smoothstepRange(0.0, 0.09, ch0Dist);
      if (ch0Weight > 1e-4) {
        const biasScale = portrait * ch0Weight;
        outTarget.x += CINEMA_CH0_PORTRAIT_TARGET_BIAS[0] * biasScale;
        outTarget.y += CINEMA_CH0_PORTRAIT_TARGET_BIAS[1] * biasScale;
        outTarget.z += CINEMA_CH0_PORTRAIT_TARGET_BIAS[2] * biasScale;
      }

      scratchOffset.subVectors(outPos, outTarget);
      const dist = scratchOffset.length();
      const wideFactor = smoothstepRange(10.0, 26.0, dist);
      const scale = 1 + CINEMA_HERO_PORTRAIT_DIST_BOOST * portrait * wideFactor;
      outPos.copy(outTarget).addScaledVector(scratchOffset, scale);
    }

    if (outPos.y < CINEMA_SPLINE_MIN_Y) {
      outPos.y = CINEMA_SPLINE_MIN_Y;
    }
  };

  const findNearestSplineU = (worldPos: THREE.Vector3): number => {
    let bestU = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < CINEMA_NEAREST_U_SAMPLES; i++) {
      const u = i / CINEMA_NEAREST_U_SAMPLES;
      posCurve.getPoint(u, scratchNearestPt);
      const dSq = scratchNearestPt.distanceToSquared(worldPos);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestU = u;
      }
    }
    return bestU;
  };

  const stripAppliedParallax = (): void => {
    if (appliedParallaxOffset.lengthSq() > 0) {
      camera.position.sub(appliedParallaxOffset);
      appliedParallaxOffset.set(0, 0, 0);
    }
  };

  const applyParallaxOffset = (safeDt: number, reduced: boolean): void => {
    const altScale = smoothstepRange(
      PARALLAX_ALTITUDE_ZERO_Y,
      PARALLAX_ALTITUDE_FULL_Y,
      camera.position.y,
    );

    if (pointerIdleSec < PARALLAX_POINTER_IDLE_SEC + 1) {
      pointerIdleSec += safeDt;
    }
    if (tiltIdleSec < TILT_IDLE_TIMEOUT_SEC + 1) {
      tiltIdleSec += safeDt;
    }

    const pointerIdle = pointerIdleSec >= PARALLAX_POINTER_IDLE_SEC;
    const tiltIdle = tiltIdleSec >= TILT_IDLE_TIMEOUT_SEC;
    const externallyIdle = externalIdle || Boolean(isIdle?.());
    const suppressParallax =
      reduced || isPointerDown || externallyIdle || altScale <= 1e-4;

    const useMobileTilt =
      hasTiltParallax &&
      !tiltIdle &&
      (lastPointerWasTouch || isCoarsePointerDevice());
    const useDesktopPointer =
      hasPointerParallax && !pointerIdle && !lastPointerWasTouch;

    useMobileTiltActive = !suppressParallax && useMobileTilt;

    if (suppressParallax) {
      targetParallaxX = 0;
      targetParallaxY = 0;
    } else if (useMobileTilt) {
      targetParallaxX = tiltNdcX * PARALLAX_MOBILE_MAX_X * altScale;
      targetParallaxY = tiltNdcY * PARALLAX_MOBILE_MAX_Y * altScale;
    } else if (useDesktopPointer) {
      targetParallaxX = pointerNdcX * PARALLAX_DESKTOP_MAX_X * altScale;
      targetParallaxY = pointerNdcY * PARALLAX_DESKTOP_MAX_Y * altScale;
    } else {
      targetParallaxX = 0;
      targetParallaxY = 0;
    }

    if (reduced) {
      useMobileTiltActive = false;
      curParallaxX = 0;
      curParallaxY = 0;
      appliedParallaxOffset.set(0, 0, 0);
      return;
    }

    const returningToIdleZero =
      targetParallaxX === 0 &&
      targetParallaxY === 0 &&
      !isPointerDown &&
      (pointerIdle || tiltIdle || externallyIdle);
    const lambda = isPointerDown
      ? PARALLAX_DRAG_ZERO_LAMBDA
      : returningToIdleZero
        ? PARALLAX_IDLE_RETURN_LAMBDA
        : PARALLAX_DAMP_LAMBDA;
    const alpha = safeDt > 0 ? 1 - Math.exp(-lambda * safeDt) : 0;

    const dx = targetParallaxX - curParallaxX;
    const dy = targetParallaxY - curParallaxY;
    if (Math.abs(dx) < PARALLAX_SETTLE_EPS) {
      curParallaxX = targetParallaxX;
    } else {
      curParallaxX += dx * alpha;
    }
    if (Math.abs(dy) < PARALLAX_SETTLE_EPS) {
      curParallaxY = targetParallaxY;
    } else {
      curParallaxY += dy * alpha;
    }

    if (Math.abs(curParallaxX) <= 1e-5 && Math.abs(curParallaxY) <= 1e-5) {
      curParallaxX = 0;
      curParallaxY = 0;
      appliedParallaxOffset.set(0, 0, 0);
      return;
    }

    scratchParallaxForward.subVectors(controls.target, camera.position);
    if (scratchParallaxForward.lengthSq() < 1e-6) {
      scratchParallaxForward.set(0, 0, -1);
    } else {
      scratchParallaxForward.normalize();
    }
    scratchParallaxRight.crossVectors(scratchParallaxForward, worldUp);
    if (scratchParallaxRight.lengthSq() < 1e-6) {
      scratchParallaxRight.set(1, 0, 0);
    } else {
      scratchParallaxRight.normalize();
    }
    scratchParallaxUp
      .crossVectors(scratchParallaxRight, scratchParallaxForward)
      .normalize();

    appliedParallaxOffset
      .set(0, 0, 0)
      .addScaledVector(scratchParallaxRight, curParallaxX)
      .addScaledVector(scratchParallaxUp, curParallaxY);

    camera.position.add(appliedParallaxOffset);
    if (camera.position.y < FREE_FLIGHT_MIN_Y) {
      const yLift = FREE_FLIGHT_MIN_Y - camera.position.y;
      camera.position.y = FREE_FLIGHT_MIN_Y;
      appliedParallaxOffset.y += yLift;
    }

    camera.up.copy(worldUp);
    camera.lookAt(controls.target);
    if (Math.abs(currentBankRoll) > 1e-5) {
      camera.rotateZ(currentBankRoll);
    }
  };

  // Configure silky damped OrbitControls for effortless aerial observation
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = ORBIT_DAMPING_FACTOR;
  controls.enablePan = true;
  controls.screenSpacePanning = false;
  controls.minDistance = ORBIT_MIN_DISTANCE;
  controls.maxDistance = ORBIT_MAX_DISTANCE;
  controls.minPolarAngle = ORBIT_MIN_POLAR;
  controls.maxPolarAngle = ORBIT_MAX_POLAR;
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;

  const applyOrbitSpeeds = (): void => {
    const touch = lastPointerWasTouch || isCoarsePointerDevice();
    controls.rotateSpeed = touch ? MOBILE_ORBIT_ROTATE_SPEED : ORBIT_ROTATE_SPEED;
    controls.zoomSpeed = touch ? MOBILE_ORBIT_ZOOM_SPEED : ORBIT_ZOOM_SPEED;
    controls.panSpeed = touch ? MOBILE_ORBIT_PAN_SPEED : ORBIT_PAN_SPEED;
  };
  applyOrbitSpeeds();

  const flushOrbitMomentum = (): void => {
    stripAppliedParallax();
    scratchSavedPos.copy(camera.position);
    scratchSavedTarget.copy(controls.target);
    const prevDamping = controls.enableDamping;
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = prevDamping;
    camera.position.copy(scratchSavedPos);
    controls.target.copy(scratchSavedTarget);
    camera.up.copy(worldUp);
    camera.lookAt(scratchSavedTarget);
    scratchLastCamPos.copy(camera.position);
    scratchLastTarget.copy(controls.target);
    orbitSettlingTimer = 0;
  };

  const enforceFreeFlightBounds = (): void => {
    scratchPrevTarget.copy(controls.target);
    const clampedTX = clamp(controls.target.x, TARGET_MIN_X, TARGET_MAX_X);
    const clampedTY = clamp(controls.target.y, TARGET_MIN_Y, TARGET_MAX_Y);
    const clampedTZ = clamp(controls.target.z, TARGET_MIN_Z, TARGET_MAX_Z);

    let modified = false;
    if (
      clampedTX !== controls.target.x ||
      clampedTY !== controls.target.y ||
      clampedTZ !== controls.target.z
    ) {
      const dx = clampedTX - controls.target.x;
      const dy = clampedTY - controls.target.y;
      const dz = clampedTZ - controls.target.z;
      controls.target.set(clampedTX, clampedTY, clampedTZ);
      camera.position.x += dx;
      camera.position.y += dy;
      camera.position.z += dz;
      modified = true;
    }

    const clampedCX = clamp(camera.position.x, -FREE_FLIGHT_MAX_XZ, FREE_FLIGHT_MAX_XZ);
    const clampedCY = clamp(camera.position.y, FREE_FLIGHT_MIN_Y, FREE_FLIGHT_MAX_Y);
    const clampedCZ = clamp(camera.position.z, -FREE_FLIGHT_MAX_XZ, FREE_FLIGHT_MAX_XZ);

    if (
      clampedCX !== camera.position.x ||
      clampedCY !== camera.position.y ||
      clampedCZ !== camera.position.z
    ) {
      camera.position.set(clampedCX, clampedCY, clampedCZ);
      modified = true;
    }

    if (modified) {
      camera.lookAt(controls.target);
    }
  };

  const syncStoreFields = (
    nextAutoFly: boolean,
    nextChapter?: CinemaChapterId,
    nextPoiId?: SanctuaryPoiId | null,
  ): void => {
    syncingStore = true;
    try {
      const cur = store.getState();
      if (cur.autoFly !== nextAutoFly) {
        store.setAutoFly(nextAutoFly);
      }
      if (nextChapter !== undefined && cur.activeChapter !== nextChapter) {
        store.setActiveChapter(nextChapter);
      }
      if (nextPoiId !== undefined && cur.activePoiId !== nextPoiId) {
        store.setActivePoi(nextPoiId);
      }
    } finally {
      syncingStore = false;
    }
  };

  const configureCollisionSafeBezierControl = (): void => {
    glide.controlPos
      .copy(glide.startPos)
      .add(glide.endPos)
      .multiplyScalar(0.5);
    const chordXZ = Math.hypot(
      glide.endPos.x - glide.startPos.x,
      glide.endPos.z - glide.startPos.z,
    );
    const arcLift = clamp(chordXZ * 0.24, 0.85, 7.5);
    glide.controlPos.y = Math.max(glide.startPos.y, glide.endPos.y) + arcLift;

    // Guarantee quadratic Bezier arc peak (0.25*(y0+y2) + 0.5*y1) clears
    // Nordic Cabin roof/chimney (~8.0m) & Bamboo Grove (~7.5m) across the full span
    const crossesCabin = segmentIntersectsRectXZ(
      glide.startPos.x,
      glide.startPos.z,
      glide.endPos.x,
      glide.endPos.z,
      -5.8,
      5.8,
      -4.6,
      3.6,
    );
    const crossesBamboo = segmentIntersectsRectXZ(
      glide.startPos.x,
      glide.startPos.z,
      glide.endPos.x,
      glide.endPos.z,
      -16.6,
      -8.4,
      -6.4,
      5.6,
    );
    if (crossesCabin || crossesBamboo) {
      const targetPeakY = crossesCabin ? 10.6 : 9.6;
      const requiredControlY =
        2 * targetPeakY - 0.5 * (glide.startPos.y + glide.endPos.y);
      glide.controlPos.y = Math.max(glide.controlPos.y, requiredControlY);
    }
  };

  const pauseAutoFlyForManualControl = (notifyInteraction: boolean): void => {
    stripAppliedParallax();
    const wasAutomated = autoFly || storyRailActive || glide.active || blendInActive;
    if (wasAutomated) {
      autoFly = false;
      storyRailActive = false;
      scrollSettled = true;
      glide.active = false;
      blendInActive = false;
      onSpline = false;
      currentBankRoll = 0;
      hasPrevHeading = false;
      camera.up.copy(worldUp);
      camera.lookAt(controls.target);
      syncStoreFields(false);
    } else {
      onSpline = false;
    }
    if (notifyInteraction) {
      onUserInteraction?.();
    }
  };

  const startBlendIntoSpline = (
    targetU: number,
    durationSec: number,
  ): void => {
    flushOrbitMomentum();
    flightU = wrap01(targetU);
    blendStartPos.copy(camera.position);
    blendStartTarget.copy(controls.target);
    blendStartFov = baseFov;
    blendInElapsed = 0;
    blendInDuration = Math.max(0.05, durationSec);
    blendInActive = true;
    hasPrevHeading = false;
    onSpline = true;
  };

  const applyInitialHeroPose = (): void => {
    sampleSplinePose(0, scratchSplinePos, scratchSplineTarget);
    camera.position.copy(scratchSplinePos);
    controls.target.copy(scratchSplineTarget);
    camera.up.copy(worldUp);
    applyCameraFov(activeWaypointFovs[0] ?? CINEMA_FLIGHT_WAYPOINTS[0]!.fov);
    camera.lookAt(controls.target);
    flushOrbitMomentum();
  };

  // Initialize hero camera pose immediately so frame 0 is composed cleanly
  applyInitialHeroPose();

  // -------------------------------------------------------------------------
  // Public Control Actions
  // -------------------------------------------------------------------------

  const hydrateBlenderCameraAnchors = (
    anchors: BlenderCameraAnchorsSource,
  ): number => {
    if (disposed || !anchors) return 0;
    const resolved = resolveBlenderCameraAnchors(anchors, FREE_FLIGHT_MIN_Y);
    let count = 0;

    for (let i = 0; i < CINEMA_CHAPTER_IDS.length; i++) {
      const ch = CINEMA_CHAPTER_IDS[i]!;
      const view = resolved[ch];
      if (!view) continue;

      const slot = activeChapterPresets[ch];
      slot.posX = view.pos[0];
      slot.posY = Math.max(FREE_FLIGHT_MIN_Y, view.pos[1]);
      slot.posZ = view.pos[2];
      slot.targetX = view.target[0];
      slot.targetY = view.target[1];
      slot.targetZ = view.target[2];
      slot.fov = view.fov;
      slot.resumeAutoFly = view.resumeAutoFly;
      slot.portraitDistanceBoost = view.portraitDistanceBoost;
      slot.splineAnchorIndex = view.splineAnchorIndex;

      if (waypointCount > 0) {
        const wpIdx =
          ((slot.splineAnchorIndex % waypointCount) + waypointCount) % waypointCount;
        const posPt = posCurve.points[wpIdx];
        const tgtPt = targetCurve.points[wpIdx];
        if (posPt) {
          posPt.set(
            slot.posX,
            Math.max(CINEMA_SPLINE_MIN_Y, slot.posY),
            slot.posZ,
          );
        }
        if (tgtPt) {
          tgtPt.set(slot.targetX, slot.targetY, slot.targetZ);
        }
        activeWaypointFovs[wpIdx] = slot.fov;
      }

      hydratedChapters.add(ch);
      count++;
    }

    if (count > 0) {
      posCurve.updateArcLengths();
      targetCurve.updateArcLengths();
      if (!hasRunUpdate && activeChapter === 'panorama' && focusedPoiId === null) {
        applyInitialHeroPose();
      }
    }
    return count;
  };

  const setAutoFly = (enabled: boolean): void => {
    if (disposed) return;
    const next = Boolean(enabled);
    if (next) {
      const reduced = store.getState().reducedMotion;
      if (!autoFly) {
        stripAppliedParallax();
        glide.active = false;
        storyRailActive = false;
        scrollSettled = true;
        scratchFloatVel.set(0, 0, 0);
        const startU = onSpline ? flightU : findNearestSplineU(camera.position);
        const blendDur = reduced
          ? AUTO_FLY_REDUCED_BLEND_IN_SEC
          : onSpline
            ? PANORAMA_HANDOFF_BLEND_SEC
            : AUTO_FLY_BLEND_IN_SEC;
        autoFly = true;
        startBlendIntoSpline(startU, blendDur);
      }
      syncStoreFields(true);
    } else {
      if (autoFly || blendInActive || storyRailActive) {
        stripAppliedParallax();
        autoFly = false;
        storyRailActive = false;
        scrollSettled = true;
        blendInActive = false;
        currentBankRoll = 0;
        hasPrevHeading = false;
        camera.up.copy(worldUp);
        camera.lookAt(controls.target);
        flushOrbitMomentum();
      }
      syncStoreFields(false);
    }
  };

  const flyToChapter = (chapter: CinemaChapterId): void => {
    if (disposed) return;
    const preset = activeChapterPresets[chapter] ?? activeChapterPresets.panorama;
    const reduced = store.getState().reducedMotion;

    flushOrbitMomentum();
    scratchFloatVel.set(0, 0, 0);
    blendInActive = false;
    storyRailActive = false;
    scrollSettled = true;
    hasPrevHeading = false;
    activeChapter = chapter;
    focusedPoiId = null;
    hasPoiReturnPose = false;

    const anchorU = getPresetAnchorU(chapter);
    flightU = anchorU;
    scrollTargetU = anchorU;
    unwrappedFlightU = anchorU;
    unwrappedScrollTargetU = anchorU;

    // Resolve portrait-adjusted end position for curated framing
    glide.startPos.copy(camera.position);
    glide.startTarget.copy(controls.target);
    glide.endTarget.set(preset.targetX, preset.targetY, preset.targetZ);
    glide.endPos.set(preset.posX, preset.posY, preset.posZ);

    const portrait = getPortraitFactor();
    if (portrait > 1e-4) {
      if (chapter === 'panorama') {
        glide.endTarget.x += CINEMA_CH0_PORTRAIT_TARGET_BIAS[0] * portrait;
        glide.endTarget.y += CINEMA_CH0_PORTRAIT_TARGET_BIAS[1] * portrait;
        glide.endTarget.z += CINEMA_CH0_PORTRAIT_TARGET_BIAS[2] * portrait;
      }
      if (preset.portraitDistanceBoost > 0) {
        scratchOffset.subVectors(glide.endPos, glide.endTarget);
        glide.endPos
          .copy(glide.endTarget)
          .addScaledVector(scratchOffset, 1 + preset.portraitDistanceBoost * portrait);
      }
    }
    if (glide.endPos.y < FREE_FLIGHT_MIN_Y) {
      glide.endPos.y = FREE_FLIGHT_MIN_Y;
    }

    configureCollisionSafeBezierControl();

    glide.startFov = baseFov;
    glide.endFov = preset.fov;
    glide.elapsed = 0;
    glide.duration = reduced
      ? CHAPTER_GLIDE_REDUCED_DURATION_SEC
      : CHAPTER_GLIDE_DURATION_SEC;
    glide.resumeAutoFlyOnComplete = preset.resumeAutoFly;
    glide.restoreStoryRailOnComplete = false;
    glide.restoreFlightU = anchorU;
    glide.targetChapter = chapter;
    glide.targetPoiId = null;
    glide.active = true;

    // Panorama chapter resumes continuous aerial flight; focused art chapters pause for inspection
    autoFly = preset.resumeAutoFly;
    syncStoreFields(autoFly, chapter, null);
  };

  const focusPoi = (poiId: SanctuaryPoiId): void => {
    if (disposed) return;
    const poi = SANCTUARY_POIS_BY_ID[poiId];
    if (!poi) return;
    const reduced = store.getState().reducedMotion;

    flushOrbitMomentum();

    // Snapshot pre-focus return pose only when entering POI inspect from non-POI viewing
    if (focusedPoiId === null && !hasPoiReturnPose) {
      const usePreTap =
        hasPreTapSnapshot &&
        internalElapsed - preTapElapsed <= PRE_TAP_GRACE_SEC &&
        camera.position.distanceToSquared(preTapPos) < 0.25;
      if (usePreTap) {
        poiReturnPos.copy(preTapPos);
        poiReturnTarget.copy(preTapTarget);
        poiReturnFov = preTapFov;
        poiReturnAutoFly = preTapAutoFly;
        poiReturnStoryRail = preTapStoryRail;
        poiReturnChapter = preTapChapter;
        poiReturnFlightU = preTapFlightU;
      } else {
        poiReturnPos.copy(camera.position);
        poiReturnTarget.copy(controls.target);
        poiReturnFov = baseFov;
        poiReturnAutoFly = autoFly;
        poiReturnStoryRail = storyRailActive;
        poiReturnChapter = activeChapter;
        poiReturnFlightU = flightU;
      }
      hasPreTapSnapshot = false;
      hasPoiReturnPose = true;
    }

    scratchFloatVel.set(0, 0, 0);
    blendInActive = false;
    storyRailActive = false;
    scrollSettled = true;
    autoFly = false;
    onSpline = false;
    hasPrevHeading = false;

    focusedPoiId = poiId;
    activeChapter = poi.chapterId;

    const anchorU = getPresetAnchorU(poi.chapterId);
    flightU = anchorU;
    scrollTargetU = anchorU;
    unwrappedFlightU = anchorU;
    unwrappedScrollTargetU = anchorU;

    glide.startPos.copy(camera.position);
    glide.startTarget.copy(controls.target);
    glide.endPos.set(poi.focusCamPos[0], poi.focusCamPos[1], poi.focusCamPos[2]);
    glide.endTarget.set(poi.focusTarget[0], poi.focusTarget[1], poi.focusTarget[2]);

    const portrait = getPortraitFactor();
    if (portrait > 1e-4) {
      scratchOffset.subVectors(glide.endPos, glide.endTarget);
      glide.endPos
        .copy(glide.endTarget)
        .addScaledVector(scratchOffset, 1 + POI_PORTRAIT_DIST_BOOST * portrait);
    }
    if (glide.endPos.y < FREE_FLIGHT_MIN_Y) {
      glide.endPos.y = FREE_FLIGHT_MIN_Y;
    }

    configureCollisionSafeBezierControl();

    glide.startFov = baseFov;
    glide.endFov = poi.focusFov;
    glide.elapsed = 0;
    glide.duration = reduced
      ? POI_GLIDE_REDUCED_DURATION_SEC
      : POI_GLIDE_DURATION_SEC;
    glide.resumeAutoFlyOnComplete = false;
    glide.restoreStoryRailOnComplete = false;
    glide.restoreFlightU = anchorU;
    glide.targetChapter = poi.chapterId;
    glide.targetPoiId = poiId;
    glide.active = true;

    syncStoreFields(false, poi.chapterId, poiId);
    onUserInteraction?.();
  };

  const clearPoiFocus = (clearOpts?: { readonly resumeAutoFly?: boolean }): void => {
    if (disposed) return;
    if (focusedPoiId === null && !hasPoiReturnPose) {
      syncStoreFields(autoFly, undefined, null);
      return;
    }

    const reduced = store.getState().reducedMotion;
    flushOrbitMomentum();
    focusedPoiId = null;

    if (!hasPoiReturnPose) {
      syncStoreFields(autoFly, undefined, null);
      return;
    }

    const shouldResumeAuto =
      clearOpts?.resumeAutoFly !== undefined
        ? Boolean(clearOpts.resumeAutoFly)
        : poiReturnAutoFly;
    const shouldRestoreRail = !shouldResumeAuto && poiReturnStoryRail;
    const returnChapter = poiReturnChapter;
    const returnU = poiReturnFlightU;
    hasPoiReturnPose = false;

    scratchFloatVel.set(0, 0, 0);
    blendInActive = false;
    storyRailActive = false;
    scrollSettled = true;
    hasPrevHeading = false;

    glide.startPos.copy(camera.position);
    glide.startTarget.copy(controls.target);
    glide.endPos.copy(poiReturnPos);
    if (glide.endPos.y < FREE_FLIGHT_MIN_Y) {
      glide.endPos.y = FREE_FLIGHT_MIN_Y;
    }
    glide.endTarget.copy(poiReturnTarget);

    configureCollisionSafeBezierControl();

    glide.startFov = baseFov;
    glide.endFov = poiReturnFov;
    glide.elapsed = 0;
    glide.duration = reduced
      ? POI_GLIDE_REDUCED_DURATION_SEC
      : POI_RETURN_GLIDE_DURATION_SEC;
    glide.resumeAutoFlyOnComplete = shouldResumeAuto;
    glide.restoreStoryRailOnComplete = shouldRestoreRail;
    glide.restoreFlightU = returnU;
    glide.targetChapter = returnChapter;
    glide.targetPoiId = null;
    glide.active = true;

    activeChapter = returnChapter;
    autoFly = shouldResumeAuto;
    syncStoreFields(autoFly, returnChapter, null);
    onUserInteraction?.();
  };

  const advanceStoryRail = (deltaU: number): void => {
    if (disposed || !Number.isFinite(deltaU) || Math.abs(deltaU) < 1e-7) return;
    const reduced = store.getState().reducedMotion;
    const clampedStep = clamp(deltaU, -0.35, 0.35);

    stripAppliedParallax();
    glide.active = false;
    scratchFloatVel.set(0, 0, 0);

    const clearedPoi = focusedPoiId !== null;
    if (clearedPoi) {
      focusedPoiId = null;
      hasPoiReturnPose = false;
    }

    autoFly = false;

    if (!onSpline) {
      const nearestU = findNearestSplineU(camera.position);
      startBlendIntoSpline(
        nearestU,
        reduced ? STORY_RAIL_REDUCED_BLEND_SEC : STORY_RAIL_REENTRY_BLEND_SEC,
      );
      unwrappedFlightU = nearestU;
      unwrappedScrollTargetU = nearestU + clampedStep;
      scrollTargetU = wrap01(unwrappedScrollTargetU);
      storyRailActive = true;
    } else if (!storyRailActive) {
      unwrappedFlightU = flightU;
      unwrappedScrollTargetU = flightU + clampedStep;
      scrollTargetU = wrap01(unwrappedScrollTargetU);
      storyRailActive = true;
    } else {
      unwrappedScrollTargetU += clampedStep;
      scrollTargetU = wrap01(unwrappedScrollTargetU);
    }

    scrollRestSec = 0;
    scrollMagnetSnapped = false;
    scrollSettled = false;

    syncStoreFields(false, undefined, clearedPoi ? null : undefined);
    onUserInteraction?.();
  };

  const setStoryProgress = (u: number): void => {
    if (disposed || !Number.isFinite(u)) return;
    const wrappedTarget = wrap01(u);
    const baseU = storyRailActive
      ? scrollTargetU
      : onSpline
        ? flightU
        : findNearestSplineU(camera.position);
    const arc = shortestSplineArc01(baseU, wrappedTarget);
    if (Math.abs(arc) < 1e-6 && storyRailActive) return;
    advanceStoryRail(arc);
  };

  // -------------------------------------------------------------------------
  // Event Listeners (Story Rail Wheel, Parallax, 0ms Handoff & Float Keys)
  // -------------------------------------------------------------------------

  const capturePreTapSnapshot = (): void => {
    stripAppliedParallax();
    preTapPos.copy(camera.position);
    preTapTarget.copy(controls.target);
    preTapFov = baseFov;
    preTapAutoFly = autoFly;
    preTapStoryRail = storyRailActive;
    preTapChapter = activeChapter;
    preTapFlightU = flightU;
    preTapElapsed = internalElapsed;
    hasPreTapSnapshot = true;
  };

  const onControlsStart = (): void => {
    if (disposed) return;
    pauseAutoFlyForManualControl(true);
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (disposed) return;
    lastPointerWasTouch = event.pointerType === 'touch';
    applyOrbitSpeeds();
    isPointerDown = true;
    capturePreTapSnapshot();
    pauseAutoFlyForManualControl(true);
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (disposed) return;
    if (event.pointerType === 'touch') {
      lastPointerWasTouch = true;
      return;
    }
    lastPointerWasTouch = false;
    if (isPointerDown) return;
    const rect = domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nextX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const nextY = clamp(-((event.clientY - rect.top) / rect.height) * 2 + 1, -1, 1);
    if (
      !hasPointerParallax ||
      Math.abs(nextX - pointerNdcX) > 1e-4 ||
      Math.abs(nextY - pointerNdcY) > 1e-4
    ) {
      pointerNdcX = nextX;
      pointerNdcY = nextY;
      hasPointerParallax = true;
      pointerIdleSec = 0;
    }
  };

  const onPointerLeaveViewport = (): void => {
    hasPointerParallax = false;
    pointerNdcX = 0;
    pointerNdcY = 0;
    pointerIdleSec = PARALLAX_POINTER_IDLE_SEC + 1;
  };

  const onPointerUp = (): void => {
    isPointerDown = false;
  };

  const onTouchStart = (): void => {
    if (disposed) return;
    lastPointerWasTouch = true;
    applyOrbitSpeeds();
    isPointerDown = true;
    capturePreTapSnapshot();
    pauseAutoFlyForManualControl(true);
  };

  const onTouchEnd = (event: TouchEvent): void => {
    if (event.touches.length === 0) {
      isPointerDown = false;
    }
  };

  const onWheelCapture = (event: WheelEvent): void => {
    if (disposed) return;

    // Preserve Alt/Ctrl/Meta + wheel & macOS trackpad pinch-to-zoom for OrbitControls
    if (event.ctrlKey || event.altKey || event.metaKey || isPointerDown) {
      pauseAutoFlyForManualControl(true);
      return;
    }

    // Consume unmodified wheel packets (including horizontal trackpad swipes where deltaY === 0)
    // before checking deltaY so they never leak to OrbitControls and pause auto-fly.
    event.preventDefault();
    event.stopImmediatePropagation();

    const rawDeltaY = event.deltaY;
    if (!Number.isFinite(rawDeltaY) || Math.abs(rawDeltaY) < 1e-4) {
      return;
    }

    const deltaPx =
      event.deltaMode === 1
        ? rawDeltaY * 16
        : event.deltaMode === 2
          ? rawDeltaY * 400
          : rawDeltaY;

    advanceStoryRail(deltaPx * CINEMA_STORY_RAIL_SCROLL_GAIN);
  };

  const onDeviceOrientation = (event: DeviceOrientationEvent): void => {
    if (disposed) return;
    const beta = event.beta;
    const gamma = event.gamma;
    if (
      beta === null ||
      gamma === null ||
      !Number.isFinite(beta) ||
      !Number.isFinite(gamma)
    ) {
      return;
    }

    if (!hasTiltBaseline) {
      hasTiltBaseline = true;
      tiltBaseBeta = beta;
      tiltBaseGamma = gamma;
      lastRawTiltBeta = beta;
      lastRawTiltGamma = gamma;
      tiltIdleSec = TILT_IDLE_TIMEOUT_SEC;
      return;
    }

    const dBetaStep = Math.abs(beta - lastRawTiltBeta);
    const dGammaStep = Math.abs(gamma - lastRawTiltGamma);
    if (dBetaStep > TILT_CHANGE_EPS_DEG || dGammaStep > TILT_CHANGE_EPS_DEG) {
      lastRawTiltBeta = beta;
      lastRawTiltGamma = gamma;
      tiltIdleSec = 0;
    }

    let relX = clamp((gamma - tiltBaseGamma) / TILT_MAX_GAMMA_DEG, -1, 1);
    let relY = clamp((beta - tiltBaseBeta) / TILT_MAX_BETA_DEG, -1, 1);

    const angle = ((getScreenOrientationDeg() % 360) + 360) % 360;
    if (angle === 90) {
      const tmp = relX;
      relX = -relY;
      relY = tmp;
    } else if (angle === 270) {
      const tmp = relX;
      relX = relY;
      relY = -tmp;
    } else if (angle === 180) {
      relX = -relX;
      relY = -relY;
    }

    tiltNdcX = applyDeadzone(relX, TILT_DEADZONE);
    tiltNdcY = applyDeadzone(-relY, TILT_DEADZONE);
    hasTiltParallax = true;
  };

  const isFloatKeyCode = (code: string): boolean =>
    code === 'KeyW' ||
    code === 'KeyA' ||
    code === 'KeyS' ||
    code === 'KeyD' ||
    code === 'KeyQ' ||
    code === 'KeyE' ||
    code === 'ArrowUp' ||
    code === 'ArrowDown' ||
    code === 'ArrowLeft' ||
    code === 'ArrowRight' ||
    code === 'PageUp' ||
    code === 'PageDown' ||
    code === 'ShiftLeft' ||
    code === 'ShiftRight';

  const onKeyDown = (event: KeyboardEvent): void => {
    if (disposed) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isEditableEventTarget(event.target)) return;
    if (!isFloatKeyCode(event.code)) return;

    keysDown.add(event.code);

    // Pause auto-fly on directional movement keys (ignore Shift alone)
    if (event.code !== 'ShiftLeft' && event.code !== 'ShiftRight') {
      if (
        event.code === 'ArrowUp' ||
        event.code === 'ArrowDown' ||
        event.code === 'ArrowLeft' ||
        event.code === 'ArrowRight' ||
        event.code === 'PageUp' ||
        event.code === 'PageDown'
      ) {
        event.preventDefault();
      }
      pauseAutoFlyForManualControl(true);
    }
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    keysDown.delete(event.code);
  };

  const onWindowBlur = (): void => {
    isPointerDown = false;
    keysDown.clear();
    hasPointerParallax = false;
    pointerNdcX = 0;
    pointerNdcY = 0;
    pointerIdleSec = PARALLAX_POINTER_IDLE_SEC + 1;
    tiltNdcX = 0;
    tiltNdcY = 0;
    tiltIdleSec = TILT_IDLE_TIMEOUT_SEC + 1;
    useMobileTiltActive = false;
  };

  controls.addEventListener('start', onControlsStart);
  domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
  domElement.addEventListener('touchstart', onTouchStart, { passive: true });
  domElement.addEventListener('wheel', onWheelCapture, {
    passive: false,
    capture: true,
  });

  let tiltListenerAttached = false;
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.addEventListener(
        'mouseleave',
        onPointerLeaveViewport,
        { passive: true },
      );
    }
    try {
      if ('DeviceOrientationEvent' in window) {
        window.addEventListener('deviceorientation', onDeviceOrientation, {
          passive: true,
        });
        tiltListenerAttached = true;
      }
    } catch {
      tiltListenerAttached = false;
    }
  }

  // Keep external store mutations cleanly synchronized
  const unsubscribeStore = store.subscribe((next) => {
    if (disposed || syncingStore) return;
    if (next.activePoiId !== focusedPoiId) {
      if (next.activePoiId !== null) {
        focusPoi(next.activePoiId);
        return;
      }
      if (next.activeChapter !== activeChapter) {
        flyToChapter(next.activeChapter);
        return;
      }
      clearPoiFocus();
      return;
    }
    if (next.activeChapter !== activeChapter) {
      flyToChapter(next.activeChapter);
      return;
    }
    if (next.autoFly !== autoFly) {
      setAutoFly(next.autoFly);
    }
  });

  // -------------------------------------------------------------------------
  // Per-Frame Update Loop (Strictly Zero Heap Allocations)
  // -------------------------------------------------------------------------

  const update = (dt: number, elapsed: number): void => {
    if (disposed) return;

    hasRunUpdate = true;
    const safeDt = Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 0;
    internalElapsed += safeDt;
    const safeElapsed = Number.isFinite(elapsed) ? elapsed : internalElapsed;
    const reduced = store.getState().reducedMotion;

    // Strip previous frame's additive parallax offset so base pose stays 100% drift-free
    stripAppliedParallax();

    // 1. Curated Chapter / POI Curved Quadratic Bezier Flight
    if (glide.active) {
      glide.elapsed += safeDt;
      const rawT = glide.duration > 0 ? clamp01(glide.elapsed / glide.duration) : 1;
      const eased = easeInOutCubic(rawT);

      // Quadratic Bezier: B(t) = lerp(lerp(P0, P1, t), lerp(P1, P2, t), t)
      scratchBezierA.lerpVectors(glide.startPos, glide.controlPos, eased);
      scratchBezierB.lerpVectors(glide.controlPos, glide.endPos, eased);
      camera.position.lerpVectors(scratchBezierA, scratchBezierB, eased);
      if (camera.position.y < FREE_FLIGHT_MIN_Y) {
        camera.position.y = FREE_FLIGHT_MIN_Y;
      }

      controls.target.lerpVectors(glide.startTarget, glide.endTarget, eased);
      applyCameraFov(glide.startFov + (glide.endFov - glide.startFov) * eased);

      // Smoothly level horizon bank roll during chapter/POI glides
      if (Math.abs(currentBankRoll) > 1e-5) {
        currentBankRoll *= Math.exp(-BANK_ROLL_RESET_LAMBDA * safeDt);
        if (Math.abs(currentBankRoll) < 1e-5) currentBankRoll = 0;
      }
      camera.up.copy(worldUp);
      camera.lookAt(controls.target);
      if (currentBankRoll !== 0) {
        camera.rotateZ(currentBankRoll);
      }

      scratchLastCamPos.copy(camera.position);
      scratchLastTarget.copy(controls.target);

      if (rawT >= 1) {
        glide.active = false;
        currentBankRoll = 0;
        camera.up.copy(worldUp);
        camera.lookAt(controls.target);
        if (glide.resumeAutoFlyOnComplete) {
          autoFly = true;
          onSpline = true;
          const handoffU =
            glide.targetPoiId === null && glide.restoreFlightU >= 0
              ? glide.restoreFlightU
              : getPresetAnchorU(glide.targetChapter);
          startBlendIntoSpline(
            handoffU,
            reduced ? AUTO_FLY_REDUCED_BLEND_IN_SEC : PANORAMA_HANDOFF_BLEND_SEC,
          );
          syncStoreFields(true, glide.targetChapter);
        } else if (glide.restoreStoryRailOnComplete) {
          autoFly = false;
          storyRailActive = true;
          scrollSettled = true;
          scrollMagnetSnapped = true;
          onSpline = true;
          flightU = wrap01(glide.restoreFlightU);
          scrollTargetU = flightU;
          unwrappedFlightU = flightU;
          unwrappedScrollTargetU = flightU;
          flushOrbitMomentum();
          syncStoreFields(false, glide.targetChapter);
        } else {
          autoFly = false;
          onSpline = glide.targetPoiId === null;
          flushOrbitMomentum();
          syncStoreFields(false, glide.targetChapter);
        }
      }

      applyParallaxOffset(safeDt, reduced);
      return;
    }

    // 2. Scroll-Driven Story Rail (Smooth Wheel Spline Glide + 450ms Magnetic Chapter Snap)
    if (storyRailActive) {
      scrollRestSec += safeDt;

      // Gently magnet-snap within |u - u_k| < 0.022 after 450ms rest
      if (!scrollMagnetSnapped && scrollRestSec >= CINEMA_STORY_RAIL_SNAP_REST_SEC) {
        scrollMagnetSnapped = true;
        const snapTarget = findMagnetSnapChapterForSplineU(
          scrollTargetU,
          CINEMA_STORY_RAIL_SNAP_THRESHOLD_U,
        );
        if (snapTarget) {
          const snapArc = shortestSplineArc01(scrollTargetU, snapTarget.anchorU);
          unwrappedScrollTargetU += snapArc;
          scrollTargetU = snapTarget.anchorU;
          scrollSettled = false;
        }
      }

      const rawDiff = unwrappedScrollTargetU - unwrappedFlightU;
      const dampLambda = reduced
        ? CINEMA_STORY_RAIL_DAMP_LAMBDA * 2.4
        : CINEMA_STORY_RAIL_DAMP_LAMBDA;
      const stepAlpha = 1 - Math.exp(-dampLambda * safeDt);
      let frameUDelta = 0;

      if (Math.abs(rawDiff) > 1e-5) {
        const prevU = unwrappedFlightU;
        unwrappedFlightU += rawDiff * stepAlpha;
        frameUDelta = unwrappedFlightU - prevU;
        scrollSettled = false;
      } else {
        unwrappedFlightU = unwrappedScrollTargetU;
        if (scrollRestSec >= CINEMA_STORY_RAIL_SNAP_REST_SEC) {
          scrollSettled = true;
        }
      }

      if (scrollSettled) {
        const wrapped = wrap01(unwrappedFlightU);
        unwrappedFlightU = wrapped;
        unwrappedScrollTargetU = wrapped;
        scrollTargetU = wrapped;
      }

      flightU = wrap01(unwrappedFlightU);
      const meta = evaluateSplineMeta(flightU);
      sampleSplinePose(flightU, scratchSplinePos, scratchSplineTarget);

      let blendWeight = 1;
      if (blendInActive) {
        blendInElapsed += safeDt;
        const bt =
          blendInDuration > 0 ? clamp01(blendInElapsed / blendInDuration) : 1;
        blendWeight = easeInOutCubic(bt);
        if (bt >= 1) {
          blendInActive = false;
          blendWeight = 1;
        }
      }

      if (blendWeight < 1) {
        camera.position.lerpVectors(blendStartPos, scratchSplinePos, blendWeight);
        controls.target.lerpVectors(
          blendStartTarget,
          scratchSplineTarget,
          blendWeight,
        );
        applyCameraFov(blendStartFov + (meta.fov - blendStartFov) * blendWeight);
      } else {
        camera.position.copy(scratchSplinePos);
        controls.target.copy(scratchSplineTarget);
        applyCameraFov(meta.fov);
      }

      if (camera.position.y < FREE_FLIGHT_MIN_Y) {
        camera.position.y = FREE_FLIGHT_MIN_Y;
      }

      if (reduced || safeDt <= 1e-5 || Math.abs(frameUDelta) <= 1e-5) {
        if (Math.abs(currentBankRoll) > 1e-5) {
          currentBankRoll *= Math.exp(-BANK_ROLL_RESET_LAMBDA * safeDt);
          if (Math.abs(currentBankRoll) < 1e-5) currentBankRoll = 0;
        }
        hasPrevHeading = false;
      } else {
        posCurve.getTangent(flightU, scratchTangent);
        const curHeadingRad = Math.atan2(scratchTangent.x, scratchTangent.z);
        let targetRoll = 0;
        if (hasPrevHeading) {
          const yawRate = shortestAngleDelta(prevHeadingRad, curHeadingRad) / safeDt;
          targetRoll =
            clamp(-yawRate * BANK_ROLL_GAIN, -MAX_BANK_ROLL_RAD, MAX_BANK_ROLL_RAD) *
            blendWeight;
        }
        prevHeadingRad = curHeadingRad;
        hasPrevHeading = true;
        const rollAlpha = 1 - Math.exp(-BANK_ROLL_DAMP_LAMBDA * safeDt);
        currentBankRoll += (targetRoll - currentBankRoll) * rollAlpha;
      }

      camera.up.copy(worldUp);
      camera.lookAt(controls.target);
      if (Math.abs(currentBankRoll) > 1e-5) {
        camera.rotateZ(currentBankRoll);
      }

      // Dirty-checked nearest chapter update (`0/s` idle DOM mutations)
      if (!blendInActive && meta.chapter !== activeChapter) {
        activeChapter = meta.chapter;
        syncStoreFields(false, activeChapter);
      }

      scratchLastCamPos.copy(camera.position);
      scratchLastTarget.copy(controls.target);
      orbitSettlingTimer = 0;

      applyParallaxOffset(safeDt, reduced);
      return;
    }

    // 3. Continuous Natural Aerial & Low-Altitude Cinema Flight (Closed 16-Waypoint 84s Spline)
    if (autoFly) {
      const loopDuration = reduced
        ? CINEMA_FLIGHT_REDUCED_DURATION_SEC
        : CINEMA_FLIGHT_LOOP_DURATION_SEC;

      const metaBefore = evaluateSplineMeta(flightU);
      const speedMod = reduced
        ? 0.85 + 0.15 * metaBefore.speedScale
        : metaBefore.speedScale;
      flightU = wrap01(flightU + (safeDt / loopDuration) * speedMod);
      scrollTargetU = flightU;
      unwrappedFlightU = flightU;
      unwrappedScrollTargetU = flightU;
      onSpline = true;

      const meta = evaluateSplineMeta(flightU);
      sampleSplinePose(flightU, scratchSplinePos, scratchSplineTarget);

      // Blend factor: 0 -> 1 smoothly when re-engaging auto-fly from Free Flight
      let blendWeight = 1;
      if (blendInActive) {
        blendInElapsed += safeDt;
        const bt =
          blendInDuration > 0 ? clamp01(blendInElapsed / blendInDuration) : 1;
        blendWeight = easeInOutCubic(bt);
        if (bt >= 1) {
          blendInActive = false;
          blendWeight = 1;
        }
      }

      // Subtle sinusoidal breathing altitude (0 in reducedMotion)
      const breathY = reduced
        ? 0
        : (Math.sin(safeElapsed * 0.55) * BREATH_PRIMARY_AMP_M +
            Math.sin(safeElapsed * 0.23 + 1.1) * BREATH_SECONDARY_AMP_M) *
          blendWeight;

      scratchSplinePos.y = Math.max(CINEMA_SPLINE_MIN_Y, scratchSplinePos.y + breathY);

      if (blendWeight < 1) {
        camera.position.lerpVectors(blendStartPos, scratchSplinePos, blendWeight);
        controls.target.lerpVectors(
          blendStartTarget,
          scratchSplineTarget,
          blendWeight,
        );
        applyCameraFov(blendStartFov + (meta.fov - blendStartFov) * blendWeight);
      } else {
        camera.position.copy(scratchSplinePos);
        controls.target.copy(scratchSplineTarget);
        applyCameraFov(meta.fov);
      }

      if (camera.position.y < FREE_FLIGHT_MIN_Y) {
        camera.position.y = FREE_FLIGHT_MIN_Y;
      }

      // Subtle smooth horizon bank roll on curved turns (0 in reducedMotion)
      if (reduced || safeDt <= 1e-5) {
        currentBankRoll = 0;
        hasPrevHeading = false;
      } else {
        posCurve.getTangent(flightU, scratchTangent);
        const curHeadingRad = Math.atan2(scratchTangent.x, scratchTangent.z);
        let targetRoll = 0;
        if (hasPrevHeading) {
          const yawRate = shortestAngleDelta(prevHeadingRad, curHeadingRad) / safeDt;
          targetRoll =
            clamp(-yawRate * BANK_ROLL_GAIN, -MAX_BANK_ROLL_RAD, MAX_BANK_ROLL_RAD) *
            blendWeight;
        }
        prevHeadingRad = curHeadingRad;
        hasPrevHeading = true;
        const rollAlpha = 1 - Math.exp(-BANK_ROLL_DAMP_LAMBDA * safeDt);
        currentBankRoll += (targetRoll - currentBankRoll) * rollAlpha;
      }

      camera.up.copy(worldUp);
      camera.lookAt(controls.target);
      if (Math.abs(currentBankRoll) > 1e-5) {
        camera.rotateZ(currentBankRoll);
      }

      // Update live chapter badge passively as the drone tours zones
      if (!blendInActive && meta.chapter !== activeChapter) {
        activeChapter = meta.chapter;
        syncStoreFields(true, activeChapter);
      }

      scratchLastCamPos.copy(camera.position);
      scratchLastTarget.copy(controls.target);
      orbitSettlingTimer = 0;

      applyParallaxOffset(safeDt, reduced);
      return;
    }

    // 4. Effortless Free-Flight Aerial Observation (Damped OrbitControls + Smooth Float Keys)
    if (Math.abs(currentBankRoll) > 1e-5) {
      currentBankRoll *= Math.exp(-BANK_ROLL_RESET_LAMBDA * safeDt);
      if (Math.abs(currentBankRoll) < 1e-5) currentBankRoll = 0;
    }
    camera.up.copy(worldUp);

    // Optional aerial free-drone float keys (WASD / Arrows horizontal, Q / E vertical)
    const moveFwd =
      (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
      (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
    const moveRight =
      (keysDown.has('KeyD') || keysDown.has('ArrowRight') ? 1 : 0) -
      (keysDown.has('KeyA') || keysDown.has('ArrowLeft') ? 1 : 0);
    const moveUp =
      (keysDown.has('KeyE') || keysDown.has('PageUp') ? 1 : 0) -
      (keysDown.has('KeyQ') || keysDown.has('PageDown') ? 1 : 0);

    const hasFloatInput = moveFwd !== 0 || moveRight !== 0 || moveUp !== 0;

    if (hasFloatInput || scratchFloatVel.lengthSq() > FLOAT_VEL_EPS_SQ) {
      const dist = camera.position.distanceTo(controls.target);
      const distScale = clamp(dist / 12.0, 0.65, 2.15);
      const boost =
        keysDown.has('ShiftLeft') || keysDown.has('ShiftRight')
          ? FLOAT_SHIFT_MULT
          : 1.0;

      scratchForward.subVectors(controls.target, camera.position);
      scratchForward.y = 0;
      if (scratchForward.lengthSq() < 1e-6) {
        scratchForward.set(0, 0, -1);
      } else {
        scratchForward.normalize();
      }
      scratchRight.crossVectors(scratchForward, worldUp).normalize();

      scratchTargetFloatVel.set(0, 0, 0);
      if (moveFwd !== 0) {
        scratchTargetFloatVel.addScaledVector(scratchForward, moveFwd);
      }
      if (moveRight !== 0) {
        scratchTargetFloatVel.addScaledVector(scratchRight, moveRight);
      }
      const horizLen = Math.hypot(scratchTargetFloatVel.x, scratchTargetFloatVel.z);
      if (horizLen > 1e-5) {
        const horizSpeed = FLOAT_BASE_SPEED * distScale * boost;
        scratchTargetFloatVel.x = (scratchTargetFloatVel.x / horizLen) * horizSpeed;
        scratchTargetFloatVel.z = (scratchTargetFloatVel.z / horizLen) * horizSpeed;
      }
      scratchTargetFloatVel.y =
        moveUp * FLOAT_VERT_SPEED * clamp(distScale, 0.8, 1.5) * boost;

      const dampAlpha = 1 - Math.exp(-FLOAT_DAMP_LAMBDA * safeDt);
      scratchFloatVel.lerp(scratchTargetFloatVel, dampAlpha);

      if (scratchFloatVel.lengthSq() <= FLOAT_VEL_EPS_SQ && !hasFloatInput) {
        scratchFloatVel.set(0, 0, 0);
      } else {
        scratchMoveDelta.copy(scratchFloatVel).multiplyScalar(safeDt);
        camera.position.add(scratchMoveDelta);
        controls.target.add(scratchMoveDelta);
      }
    }

    controls.update();
    enforceFreeFlightBounds();

    // Track residual OrbitControls damping motion for accurate idle thermal throttling
    const camDeltaSq = camera.position.distanceToSquared(scratchLastCamPos);
    const tgtDeltaSq = controls.target.distanceToSquared(scratchLastTarget);
    if (camDeltaSq > ORBIT_MOVE_EPS_SQ || tgtDeltaSq > ORBIT_MOVE_EPS_SQ) {
      orbitSettlingTimer = ORBIT_SETTLE_TAIL_SEC;
    } else if (orbitSettlingTimer > 0) {
      orbitSettlingTimer = Math.max(0, orbitSettlingTimer - safeDt);
    }
    scratchLastCamPos.copy(camera.position);
    scratchLastTarget.copy(controls.target);

    applyParallaxOffset(safeDt, reduced);
  };

  const resize = (width: number, height: number): void => {
    if (disposed || width <= 0 || height <= 0) return;
    camera.aspect = width / height;
    camera.fov = computeEffectiveFov(baseFov);
    camera.updateProjectionMatrix();
    // Apply Ch0 portrait target bias immediately before frame 0 renders on mobile
    if (!hasRunUpdate && activeChapter === 'panorama' && focusedPoiId === null) {
      applyInitialHeroPose();
    }
  };

  const isAutoFlyActive = (): boolean => autoFly;
  const getActiveChapter = (): CinemaChapterId => activeChapter;
  const getHydratedChapterCount = (): number => hydratedChapters.size;
  const getFocusedPoi = (): SanctuaryPoiId | null => focusedPoiId;
  const isStoryRailActive = (): boolean => storyRailActive;
  const setIdle = (idle: boolean): void => {
    externalIdle = Boolean(idle);
  };
  const isTransitioning = (): boolean => glide.active || blendInActive;
  const isActivelyMoving = (): boolean =>
    autoFly ||
    glide.active ||
    blendInActive ||
    (storyRailActive && !scrollSettled) ||
    isPointerDown ||
    keysDown.size > 0 ||
    scratchFloatVel.lengthSq() > FLOAT_VEL_EPS_SQ ||
    orbitSettlingTimer > 0 ||
    (!externalIdle &&
      !isIdle?.() &&
      !useMobileTiltActive &&
      (Math.abs(targetParallaxX - curParallaxX) > PARALLAX_SETTLE_EPS ||
        Math.abs(targetParallaxY - curParallaxY) > PARALLAX_SETTLE_EPS));
  const getCameraDistance = (): number =>
    camera.position.distanceTo(controls.target);
  const getFlightProgress = (): number => flightU;

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    stripAppliedParallax();
    keysDown.clear();
    unsubscribeStore();
    controls.removeEventListener('start', onControlsStart);
    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('touchstart', onTouchStart);
    domElement.removeEventListener('wheel', onWheelCapture, true);
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.removeEventListener(
          'mouseleave',
          onPointerLeaveViewport,
        );
      }
      if (tiltListenerAttached) {
        window.removeEventListener('deviceorientation', onDeviceOrientation);
      }
    }
    controls.dispose();
  };

  return {
    controls,
    update,
    resize,
    setAutoFly,
    isAutoFlyActive,
    flyToChapter,
    getActiveChapter,
    hydrateBlenderCameraAnchors,
    getHydratedChapterCount,
    focusPoi,
    clearPoiFocus,
    getFocusedPoi,
    advanceStoryRail,
    setStoryProgress,
    isStoryRailActive,
    setIdle,
    isTransitioning,
    isActivelyMoving,
    getCameraDistance,
    getFlightProgress,
    dispose,
  };
}
