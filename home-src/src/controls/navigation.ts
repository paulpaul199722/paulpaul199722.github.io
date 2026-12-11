import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CabinStore, CinemaChapterId } from '../state/cabinStore';

export type { CinemaChapterId } from '../state/cabinStore';

export interface CinemaNavigationOptions {
  readonly camera: THREE.PerspectiveCamera;
  readonly domElement: HTMLElement;
  readonly store: CabinStore;
  readonly onUserInteraction?: () => void;
}

export interface CinemaNavigationController {
  readonly controls: OrbitControls;
  update(dt: number, elapsed: number): void;
  resize(width: number, height: number): void;
  setAutoFly(enabled: boolean): void;
  isAutoFlyActive(): boolean;
  flyToChapter(chapter: CinemaChapterId): void;
  getActiveChapter(): CinemaChapterId;
  isTransitioning(): boolean;
  isActivelyMoving(): boolean;
  getCameraDistance(): number;
  getFlightProgress(): number;
  dispose(): void;
}

type Vec3Tuple = readonly [number, number, number];

interface FlightWaypoint {
  readonly pos: Vec3Tuple;
  readonly target: Vec3Tuple;
  readonly speedScale: number;
  readonly fov: number;
  readonly chapter: CinemaChapterId;
}

interface ChapterPreset {
  readonly pos: Vec3Tuple;
  readonly target: Vec3Tuple;
  readonly fov: number;
  readonly resumeAutoFly: boolean;
  readonly portraitDistanceBoost: number;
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
  targetChapter: CinemaChapterId;
}

// ---------------------------------------------------------------------------
// Flight Loop & Camera Constants
// ---------------------------------------------------------------------------

const FLIGHT_LOOP_DURATION_SEC = 72;
const FLIGHT_LOOP_REDUCED_DURATION_SEC = 120;
const AUTO_FLY_BLEND_IN_SEC = 1.4;
const AUTO_FLY_REDUCED_BLEND_IN_SEC = 0.25;
const CHAPTER_GLIDE_DURATION_SEC = 1.25;
const CHAPTER_GLIDE_REDUCED_DURATION_SEC = 0.32;
const PANORAMA_HANDOFF_BLEND_SEC = 0.65;

const SPLINE_MIN_Y = 1.15;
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
const ORBIT_MAX_POLAR = 1.47;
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
const HERO_PORTRAIT_DIST_BOOST = 0.12;

// Subtle natural aerial drone feel
const BREATH_PRIMARY_AMP_M = 0.1;
const BREATH_SECONDARY_AMP_M = 0.04;
const MAX_BANK_ROLL_RAD = 0.032;
const BANK_ROLL_GAIN = 0.16;
const BANK_ROLL_DAMP_LAMBDA = 3.2;
const BANK_ROLL_RESET_LAMBDA = 6.0;

// Smooth free-drone float keys (WASD / Arrows / Q / E)
const FLOAT_BASE_SPEED = 4.4;
const FLOAT_VERT_SPEED = 3.2;
const FLOAT_SHIFT_MULT = 1.6;
const FLOAT_DAMP_LAMBDA = 8.5;
const FLOAT_VEL_EPS_SQ = 1e-4;
const ORBIT_MOVE_EPS_SQ = 1e-6;
const ORBIT_SETTLE_TAIL_SEC = 0.22;

const NEAREST_U_SAMPLES = 84;

// Hand-crafted 14-waypoint closed aerial & low-altitude flight path touring every
// architectural & Nano Banana art highlight across the 36m x 34m Kyoto Sanctuary
// and 16m x 15m Modern Nordic Cabin (centripetal Catmull-Rom, zero clipping, Y >= 1.15m).
const FLIGHT_WAYPOINTS: readonly FlightWaypoint[] = [
  // 0. Establishing wide dusk sanctuary overview
  {
    pos: [20.5, 14.5, 22.0],
    target: [0.0, 1.8, 0.0],
    speedScale: 1.0,
    fov: 40,
    chapter: 'panorama',
  },
  // 1. Graceful southern approach descending toward plaza lanterns
  {
    pos: [1.4, 6.0, 19.6],
    target: [-1.6, 1.75, 12.2],
    speedScale: 0.94,
    fov: 41.5,
    chapter: 'torii_vending',
  },
  // 2. Low framing of Myojin Torii ("稻荷・緣") & Kyoto Illustrated Map Signboard
  {
    pos: [-2.1, 2.35, 16.4],
    target: [-2.1, 1.7, 12.4],
    speedScale: 0.78,
    fov: 43.5,
    chapter: 'torii_vending',
  },
  // 3. Intimate slow glide past Nocturnal Japanese Vending Machine
  {
    pos: [2.1, 1.9, 13.6],
    target: [3.4, 1.35, 10.6],
    speedScale: 0.76,
    fov: 43.5,
    chapter: 'torii_vending',
  },
  // 4. Low graceful sweep over Koi Pond & arched Taiko-bashi Bridge
  {
    pos: [8.0, 2.65, 10.1],
    target: [10.6, 0.72, 5.1],
    speedScale: 0.84,
    fov: 43.5,
    chapter: 'tea_zen',
  },
  // 5. Slow framing reveal of Tea Pavilion (茶 Noren, Gold-Leaf Rimpa Fusuma, Tatami & Chochin)
  {
    pos: [9.6, 2.35, 7.6],
    target: [13.4, 1.5, 5.2],
    speedScale: 0.76,
    fov: 44,
    chapter: 'tea_zen',
  },
  // 6. Tranquil low float across Raked Karesansui Zen Gravel Waves & bamboo Shishi-odoshi
  {
    pos: [10.0, 3.2, 1.0],
    target: [12.2, 0.42, -2.8],
    speedScale: 0.78,
    fov: 43.5,
    chapter: 'tea_zen',
  },
  // 7. Sweeping climb framing flanking Vermilion Nobori, Senbon Torii, Inari Shrine, Kitsune & 18 Ema
  {
    pos: [10.8, 3.05, -5.4],
    target: [11.4, 1.75, -11.6],
    speedScale: 0.76,
    fov: 44,
    chapter: 'inari_shrine',
  },
  // 8. High serene sweep clearing northern pine & sakura canopy
  {
    pos: [1.2, 8.8, -10.5],
    target: [-1.8, 2.1, -5.8],
    speedScale: 1.05,
    fov: 41,
    chapter: 'inari_shrine',
  },
  // 9. Arashiyama Bamboo Grove opening into steaming Yuzu Onsen & ゆ Noren
  {
    pos: [-10.8, 3.5, -7.6],
    target: [-12.6, 1.1, -10.8],
    speedScale: 0.78,
    fov: 44,
    chapter: 'onsen_bamboo',
  },
  // 10. High emerald canopy glide above Moso bamboo grove clearing culms
  {
    pos: [-11.6, 8.8, 0.2],
    target: [-11.4, 1.6, -1.2],
    speedScale: 1.02,
    fov: 42,
    chapter: 'onsen_bamboo',
  },
  // 11. Gentle low pass over mossy granite Jizo Bosatsu under weeping sakura
  {
    pos: [-9.4, 2.1, 12.4],
    target: [-11.8, 1.15, 10.2],
    speedScale: 0.78,
    fov: 43.5,
    chapter: 'torii_vending',
  },
  // 12. Modern Nordic Cabin close SW sweep — warm living hearth, loft glass & chimney smoke
  {
    pos: [-8.6, 4.5, 9.4],
    target: [-0.8, 2.2, 0.5],
    speedScale: 0.86,
    fov: 42,
    chapter: 'nordic_cabin',
  },
  // 13. Modern Nordic Cabin front-east sweep — terrace, espresso bar & Edison string lights
  {
    pos: [9.5, 5.2, 8.8],
    target: [0.2, 2.3, 0.0],
    speedScale: 0.9,
    fov: 41.5,
    chapter: 'nordic_cabin',
  },
];

// 6 curated chapter aerial viewpoints (smooth 1.25s curved Bezier flight)
const CHAPTER_PRESETS: Readonly<Record<CinemaChapterId, ChapterPreset>> = {
  panorama: {
    pos: [21.0, 15.2, 22.4],
    target: [0.0, 1.8, 0.0],
    fov: 40,
    resumeAutoFly: true,
    portraitDistanceBoost: HERO_PORTRAIT_DIST_BOOST,
  },
  torii_vending: {
    pos: [0.2, 2.3, 16.2],
    target: [0.6, 1.55, 11.2],
    fov: 44,
    resumeAutoFly: false,
    portraitDistanceBoost: 0.06,
  },
  tea_zen: {
    pos: [7.8, 3.0, 7.2],
    target: [13.2, 1.4, 3.6],
    fov: 44,
    resumeAutoFly: false,
    portraitDistanceBoost: 0.06,
  },
  inari_shrine: {
    pos: [10.8, 2.95, -5.6],
    target: [11.2, 1.7, -11.8],
    fov: 44,
    resumeAutoFly: false,
    portraitDistanceBoost: 0.06,
  },
  onsen_bamboo: {
    pos: [-8.6, 3.2, -6.8],
    target: [-12.6, 1.1, -10.8],
    fov: 44,
    resumeAutoFly: false,
    portraitDistanceBoost: 0.06,
  },
  nordic_cabin: {
    pos: [11.2, 6.2, 11.4],
    target: [0.0, 2.1, 0.0],
    fov: 42,
    resumeAutoFly: false,
    portraitDistanceBoost: 0.08,
  },
};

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

// ---------------------------------------------------------------------------
// Pure Cinematic Aerial Flight Navigation Controller
// ---------------------------------------------------------------------------

export function createCinemaFlightNavigation(
  options: CinemaNavigationOptions,
): CinemaNavigationController {
  const { camera, domElement, store, onUserInteraction } = options;

  let disposed = false;
  let syncingStore = false;

  // Closed centripetal Catmull-Rom splines (zero overshoot, zero clipping)
  const waypointCount = FLIGHT_WAYPOINTS.length;
  const posCurve = new THREE.CatmullRomCurve3(
    FLIGHT_WAYPOINTS.map((w) => new THREE.Vector3(w.pos[0], w.pos[1], w.pos[2])),
    true,
    'centripetal',
  );
  const targetCurve = new THREE.CatmullRomCurve3(
    FLIGHT_WAYPOINTS.map(
      (w) => new THREE.Vector3(w.target[0], w.target[1], w.target[2]),
    ),
    true,
    'centripetal',
  );

  // Pre-allocated scratch math objects (ZERO per-frame heap allocations)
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
  const worldUp = new THREE.Vector3(0, 1, 0);

  // Cross-blend snapshot when smoothly entering auto-fly from Free Flight
  const blendStartPos = new THREE.Vector3();
  const blendStartTarget = new THREE.Vector3();
  let blendStartFov = CHAPTER_PRESETS.panorama.fov;
  let blendInActive = false;
  let blendInElapsed = 0;
  let blendInDuration = AUTO_FLY_BLEND_IN_SEC;

  // Reusable mutable chapter glide state (zero allocations per chapter switch)
  const glide: MutableGlideState = {
    active: false,
    elapsed: 0,
    duration: CHAPTER_GLIDE_DURATION_SEC,
    startPos: new THREE.Vector3(),
    controlPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    startFov: CHAPTER_PRESETS.panorama.fov,
    endFov: CHAPTER_PRESETS.panorama.fov,
    resumeAutoFlyOnComplete: false,
    targetChapter: 'panorama',
  };

  // Core navigation state
  const initState = store.getState();
  let autoFly = Boolean(initState.autoFly);
  let activeChapter: CinemaChapterId = initState.activeChapter;
  let flightU = 0;
  let baseFov = CHAPTER_PRESETS.panorama.fov;
  let currentBankRoll = 0;
  let prevHeadingRad = 0;
  let hasPrevHeading = false;
  let internalElapsed = 0;
  let orbitSettlingTimer = 0;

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

  const evaluateSplineMeta = (
    u: number,
  ): { speedScale: number; fov: number; chapter: CinemaChapterId } => {
    const wrapped = wrap01(u);
    const scaled = wrapped * waypointCount;
    const i0 = Math.floor(scaled) % waypointCount;
    const i1 = (i0 + 1) % waypointCount;
    const frac = smoothstep01(scaled - Math.floor(scaled));
    const w0 = FLIGHT_WAYPOINTS[i0]!;
    const w1 = FLIGHT_WAYPOINTS[i1]!;
    const nearestIdx = Math.round(scaled) % waypointCount;
    return {
      speedScale: w0.speedScale + (w1.speedScale - w0.speedScale) * frac,
      fov: w0.fov + (w1.fov - w0.fov) * frac,
      chapter: FLIGHT_WAYPOINTS[nearestIdx]!.chapter,
    };
  };

  const sampleSplinePose = (
    u: number,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
  ): void => {
    const wrapped = wrap01(u);
    posCurve.getPoint(wrapped, outPos);
    targetCurve.getPoint(wrapped, outTarget);

    // Subtle portrait pullback on wide aerial views so estate never clips laterally
    const portrait = getPortraitFactor();
    if (portrait > 1e-4) {
      scratchOffset.subVectors(outPos, outTarget);
      const dist = scratchOffset.length();
      const wideFactor = smoothstepRange(10.0, 26.0, dist);
      const scale = 1 + HERO_PORTRAIT_DIST_BOOST * portrait * wideFactor;
      outPos.copy(outTarget).addScaledVector(scratchOffset, scale);
    }

    if (outPos.y < SPLINE_MIN_Y) {
      outPos.y = SPLINE_MIN_Y;
    }
  };

  const findNearestSplineU = (worldPos: THREE.Vector3): number => {
    let bestU = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < NEAREST_U_SAMPLES; i++) {
      const u = i / NEAREST_U_SAMPLES;
      posCurve.getPoint(u, scratchNearestPt);
      const dSq = scratchNearestPt.distanceToSquared(worldPos);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestU = u;
      }
    }
    return bestU;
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
  ): void => {
    syncingStore = true;
    try {
      if (store.getState().autoFly !== nextAutoFly) {
        store.setAutoFly(nextAutoFly);
      }
      if (nextChapter !== undefined && store.getState().activeChapter !== nextChapter) {
        store.setActiveChapter(nextChapter);
      }
    } finally {
      syncingStore = false;
    }
  };

  const pauseAutoFlyForManualControl = (notifyInteraction: boolean): void => {
    const wasAutomated = autoFly || glide.active || blendInActive;
    if (wasAutomated) {
      autoFly = false;
      glide.active = false;
      blendInActive = false;
      currentBankRoll = 0;
      hasPrevHeading = false;
      camera.up.copy(worldUp);
      camera.lookAt(controls.target);
      syncStoreFields(false);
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
  };

  // Initialize hero camera pose immediately so frame 0 is composed cleanly
  sampleSplinePose(0, scratchSplinePos, scratchSplineTarget);
  camera.position.copy(scratchSplinePos);
  controls.target.copy(scratchSplineTarget);
  camera.up.copy(worldUp);
  applyCameraFov(FLIGHT_WAYPOINTS[0]!.fov);
  camera.lookAt(controls.target);
  flushOrbitMomentum();

  // -------------------------------------------------------------------------
  // Public Control Actions
  // -------------------------------------------------------------------------

  const setAutoFly = (enabled: boolean): void => {
    if (disposed) return;
    const next = Boolean(enabled);
    if (next) {
      const reduced = store.getState().reducedMotion;
      if (!autoFly) {
        glide.active = false;
        scratchFloatVel.set(0, 0, 0);
        const nearestU = findNearestSplineU(camera.position);
        const blendDur = reduced
          ? AUTO_FLY_REDUCED_BLEND_IN_SEC
          : AUTO_FLY_BLEND_IN_SEC;
        autoFly = true;
        startBlendIntoSpline(nearestU, blendDur);
      }
      syncStoreFields(true);
    } else {
      if (autoFly || blendInActive) {
        autoFly = false;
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
    const preset = CHAPTER_PRESETS[chapter] ?? CHAPTER_PRESETS.panorama;
    const reduced = store.getState().reducedMotion;

    flushOrbitMomentum();
    scratchFloatVel.set(0, 0, 0);
    blendInActive = false;
    hasPrevHeading = false;
    activeChapter = chapter;

    // Resolve portrait-adjusted end position for curated framing
    glide.startPos.copy(camera.position);
    glide.startTarget.copy(controls.target);
    glide.endTarget.set(preset.target[0], preset.target[1], preset.target[2]);
    glide.endPos.set(preset.pos[0], preset.pos[1], preset.pos[2]);

    const portrait = getPortraitFactor();
    if (portrait > 1e-4 && preset.portraitDistanceBoost > 0) {
      scratchOffset.subVectors(glide.endPos, glide.endTarget);
      glide.endPos
        .copy(glide.endTarget)
        .addScaledVector(scratchOffset, 1 + preset.portraitDistanceBoost * portrait);
    }
    if (glide.endPos.y < FREE_FLIGHT_MIN_Y) {
      glide.endPos.y = FREE_FLIGHT_MIN_Y;
    }

    // Compute collision-safe elevated quadratic Bezier control point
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

    glide.startFov = baseFov;
    glide.endFov = preset.fov;
    glide.elapsed = 0;
    glide.duration = reduced
      ? CHAPTER_GLIDE_REDUCED_DURATION_SEC
      : CHAPTER_GLIDE_DURATION_SEC;
    glide.resumeAutoFlyOnComplete = preset.resumeAutoFly;
    glide.targetChapter = chapter;
    glide.active = true;

    // Panorama chapter resumes continuous aerial flight; focused art chapters pause for inspection
    autoFly = preset.resumeAutoFly;
    syncStoreFields(autoFly, chapter);
  };

  // -------------------------------------------------------------------------
  // Event Listeners (0ms Handoff + Smooth Aerial Float Keys)
  // -------------------------------------------------------------------------

  const onControlsStart = (): void => {
    if (disposed) return;
    pauseAutoFlyForManualControl(true);
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (disposed) return;
    lastPointerWasTouch = event.pointerType === 'touch';
    applyOrbitSpeeds();
    isPointerDown = true;
    pauseAutoFlyForManualControl(true);
  };

  const onPointerUp = (): void => {
    isPointerDown = false;
  };

  const onTouchStart = (): void => {
    if (disposed) return;
    lastPointerWasTouch = true;
    applyOrbitSpeeds();
    isPointerDown = true;
    pauseAutoFlyForManualControl(true);
  };

  const onTouchEnd = (event: TouchEvent): void => {
    if (event.touches.length === 0) {
      isPointerDown = false;
    }
  };

  const onWheel = (): void => {
    if (disposed) return;
    pauseAutoFlyForManualControl(true);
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
  };

  controls.addEventListener('start', onControlsStart);
  domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
  domElement.addEventListener('touchstart', onTouchStart, { passive: true });
  domElement.addEventListener('wheel', onWheel, { passive: true });
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
  }

  // Keep external store mutations cleanly synchronized
  const unsubscribeStore = store.subscribe((next) => {
    if (disposed || syncingStore) return;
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

    const safeDt = Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 0;
    internalElapsed += safeDt;
    const safeElapsed = Number.isFinite(elapsed) ? elapsed : internalElapsed;
    const reduced = store.getState().reducedMotion;

    // 1. Curated Chapter Curved Quadratic Bezier Flight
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

      // Smoothly level horizon bank roll during chapter glides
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
          startBlendIntoSpline(
            0,
            reduced ? AUTO_FLY_REDUCED_BLEND_IN_SEC : PANORAMA_HANDOFF_BLEND_SEC,
          );
          syncStoreFields(true, 'panorama');
        } else {
          autoFly = false;
          flushOrbitMomentum();
          syncStoreFields(false, glide.targetChapter);
        }
      }
      return;
    }

    // 2. Continuous Natural Aerial & Low-Altitude Cinema Flight (Closed 14-Waypoint Spline)
    if (autoFly) {
      const loopDuration = reduced
        ? FLIGHT_LOOP_REDUCED_DURATION_SEC
        : FLIGHT_LOOP_DURATION_SEC;

      const metaBefore = evaluateSplineMeta(flightU);
      const speedMod = reduced
        ? 0.85 + 0.15 * metaBefore.speedScale
        : metaBefore.speedScale;
      flightU = wrap01(flightU + (safeDt / loopDuration) * speedMod);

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

      scratchSplinePos.y = Math.max(SPLINE_MIN_Y, scratchSplinePos.y + breathY);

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
      return;
    }

    // 3. Effortless Free-Flight Aerial Observation (Damped OrbitControls + Smooth Float Keys)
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
  };

  const resize = (width: number, height: number): void => {
    if (disposed || width <= 0 || height <= 0) return;
    camera.aspect = width / height;
    camera.fov = computeEffectiveFov(baseFov);
    camera.updateProjectionMatrix();
  };

  const isAutoFlyActive = (): boolean => autoFly;
  const getActiveChapter = (): CinemaChapterId => activeChapter;
  const isTransitioning = (): boolean => glide.active || blendInActive;
  const isActivelyMoving = (): boolean =>
    autoFly ||
    glide.active ||
    blendInActive ||
    isPointerDown ||
    keysDown.size > 0 ||
    scratchFloatVel.lengthSq() > FLOAT_VEL_EPS_SQ ||
    orbitSettlingTimer > 0;
  const getCameraDistance = (): number =>
    camera.position.distanceTo(controls.target);
  const getFlightProgress = (): number => flightU;

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    keysDown.clear();
    unsubscribeStore();
    controls.removeEventListener('start', onControlsStart);
    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('touchstart', onTouchStart);
    domElement.removeEventListener('wheel', onWheel);
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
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
    isTransitioning,
    isActivelyMoving,
    getCameraDistance,
    getFlightProgress,
    dispose,
  };
}
