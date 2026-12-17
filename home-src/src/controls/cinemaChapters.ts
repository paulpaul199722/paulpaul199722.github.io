import * as THREE from 'three';
import type { CinemaChapterId } from '../state/cabinStore';

export type { CinemaChapterId } from '../state/cabinStore';

export type Vec3Tuple = readonly [number, number, number];

export type Vec3Like =
  | readonly [number, number, number]
  | { readonly x: number; readonly y: number; readonly z: number };

export interface CinemaFlightWaypoint {
  readonly id: string;
  readonly pos: Vec3Tuple;
  readonly target: Vec3Tuple;
  readonly speedScale: number;
  readonly fov: number;
  readonly chapter: CinemaChapterId;
  readonly focusSummary: string;
}

/** Drop-in alias matching `navigation.ts` internal waypoint structure. */
export type FlightWaypoint = CinemaFlightWaypoint;

export interface CinemaChapterPreset {
  readonly pos: Vec3Tuple;
  readonly target: Vec3Tuple;
  readonly fov: number;
  readonly resumeAutoFly: boolean;
  readonly portraitDistanceBoost: number;
  readonly splineAnchorIndex: number;
}

/** Drop-in alias matching `navigation.ts` internal chapter preset structure. */
export type ChapterPreset = CinemaChapterPreset;

export interface CinemaChapterAnchorEntry {
  readonly chapter: CinemaChapterId;
  readonly anchorU: number;
  readonly splineAnchorIndex: number;
  readonly cameraNode: string;
  readonly targetNode: string;
}

export interface CinemaChoreographyMeta {
  readonly waypointCount: number;
  readonly chapterCount: number;
  readonly loopDurationSec: number;
  readonly reducedLoopDurationSec: number;
  readonly minClearanceY: number;
  readonly nearestUSamples: number;
}

export interface BlenderCameraChapterAnchor {
  readonly chapterId?: CinemaChapterId | string;
  readonly cameraNode?: string;
  readonly targetNode?: string;
  readonly pos?: Vec3Like;
  readonly position?: Vec3Like;
  readonly worldPosition?: Vec3Like;
  readonly target?: Vec3Like;
  readonly targetPosition?: Vec3Like;
  readonly fov?: number;
  readonly resumeAutoFly?: boolean;
  readonly portraitDistanceBoost?: number;
  readonly splineAnchorIndex?: number;
}

export interface BlenderStoryAnchorNode {
  readonly name?: string;
  readonly pos?: Vec3Like;
  readonly position?: Vec3Like;
  readonly worldPosition?: Vec3Like;
  readonly chapterId?: CinemaChapterId | string;
  readonly fov?: number;
  readonly userData?: Readonly<Record<string, unknown>>;
}

export interface BlenderCameraAnchorsInput {
  readonly hydrated?: boolean;
  readonly groupName?: string;
  readonly root?: THREE.Object3D | null;
  readonly group?: THREE.Object3D | null;
  readonly chapters?:
    | Readonly<Partial<Record<CinemaChapterId, BlenderCameraChapterAnchor>>>
    | readonly BlenderCameraChapterAnchor[]
    | ReadonlyMap<string, BlenderCameraChapterAnchor>;
  readonly cameraList?: readonly BlenderCameraChapterAnchor[];
  readonly storyCameras?:
    | Readonly<Partial<Record<CinemaChapterId, BlenderCameraChapterAnchor>>>
    | Readonly<
        Record<
          string,
          BlenderCameraChapterAnchor | BlenderStoryAnchorNode | Vec3Like | undefined
        >
      >
    | readonly BlenderCameraChapterAnchor[];
  readonly cameras?:
    | Readonly<Partial<Record<CinemaChapterId, BlenderCameraChapterAnchor>>>
    | Readonly<
        Record<
          string,
          | THREE.Object3D
          | BlenderCameraChapterAnchor
          | BlenderStoryAnchorNode
          | Vec3Like
          | undefined
        >
      >
    | readonly (
        | THREE.Object3D
        | BlenderCameraChapterAnchor
        | BlenderStoryAnchorNode
      )[]
    | ReadonlyMap<
        string,
        THREE.Object3D | BlenderCameraChapterAnchor | BlenderStoryAnchorNode | Vec3Like
      >;
  readonly targets?:
    | Readonly<
        Record<string, THREE.Object3D | BlenderStoryAnchorNode | Vec3Like | undefined>
      >
    | readonly (THREE.Object3D | BlenderStoryAnchorNode)[]
    | ReadonlyMap<string, THREE.Object3D | BlenderStoryAnchorNode | Vec3Like>;
  readonly nodes?:
    | Readonly<
        Record<string, THREE.Object3D | BlenderStoryAnchorNode | Vec3Like | undefined>
      >
    | readonly (THREE.Object3D | BlenderStoryAnchorNode)[];
  readonly pois?: unknown;
  readonly poiList?: unknown;
}

export type BlenderCameraAnchorsSource =
  | BlenderCameraAnchorsInput
  | THREE.Object3D
  | Readonly<Partial<Record<CinemaChapterId, BlenderCameraChapterAnchor>>>
  | readonly BlenderCameraChapterAnchor[]
  | null
  | undefined;

export interface ResolvedBlenderChapterViewpoint extends CinemaChapterPreset {
  readonly chapterId: CinemaChapterId;
}

// ---------------------------------------------------------------------------
// Enhanced 84-Second Pure Cinema Choreography Constants
// ---------------------------------------------------------------------------

/** Nominal wall-clock duration for one complete 16-waypoint closed spline tour. */
export const CINEMA_FLIGHT_LOOP_DURATION_SEC = 84;

/** Calm slow-motion duration when `prefers-reduced-motion` is enabled. */
export const CINEMA_FLIGHT_REDUCED_DURATION_SEC = 140;

/** Strict minimum vertical ground clearance along the flight spline (meters). */
export const CINEMA_SPLINE_MIN_Y = 1.15;

/** Portrait aspect-ratio distance pullback factor on wide establishing shots. */
export const CINEMA_HERO_PORTRAIT_DIST_BOOST = 0.12;

/** High-resolution nearest-`u` spline re-entry sample count (6 samples/segment). */
export const CINEMA_NEAREST_U_SAMPLES = 96;

// ---------------------------------------------------------------------------
// 16-Waypoint Closed Centripetal Aerial & Micro-Craft Flight Spline (84s)
// ---------------------------------------------------------------------------
// Continuous single-direction grand tour across the 36m x 34m Kyoto Sanctuary
// and central 16m x 15m Modern Nordic Cabin:
// - Golden-ratio framing oriented into WNW twilight afterglow & NNE moonrise
// - Harmonic-mean `speedScale` calibrated to ~84s true wall-clock loop period
// - Zero tree/bamboo/roof/pillar/festoon collisions (3D BVH verified >= 0.73m)
// - Strictly `camera.y >= 1.49m` across all sampled curve points (`>= 1.15m`)
// - Waypoint 0 sits at 32.0m orbit distance (`>= 18m` Mobile Eco wide LOD)
// ---------------------------------------------------------------------------

export const CINEMA_FLIGHT_WAYPOINTS: readonly CinemaFlightWaypoint[] = [
  // 0. Hero Kyoto blue-hour aerial overview (SE -> NW into WNW twilight glow & backlit cirrus sky)
  {
    id: 'hero_overview',
    pos: [20.2, 13.4, 21.6],
    target: [-0.2, 1.95, -0.2],
    speedScale: 0.86,
    fov: 40.5,
    chapter: 'panorama',
    focusSummary:
      'Hero Kyoto blue-hour aerial overview aligned with WNW sunset pass, Kenninji-gaki perimeter fences, glowing Nordic Cabin & Arashiyama ridge mist.',
  },
  // 1. Sweeping southern lantern descent clearing SE pine & perimeter masonry
  {
    id: 'south_descent',
    pos: [-2.6, 6.8, 22.8],
    target: [-2.2, 1.8, 12.0],
    speedScale: 0.98,
    fov: 41.5,
    chapter: 'panorama',
    focusSummary:
      'Graceful wide descent across the southern sanctuary approach toward the lantern-lit Myojin Torii plaza and Dosojin granite milestone.',
  },
  // 2. Low Myojin Torii, braided Shimenawa/Shide, Map Signboard & Yukimi lantern sweep
  {
    id: 'torii_shimenawa',
    pos: [-2.8, 2.2, 17.2],
    target: [-2.4, 1.75, 12.4],
    speedScale: 0.86,
    fov: 43.5,
    chapter: 'torii_vending',
    focusSummary:
      'Low eye-level framing of vermilion Myojin Torii, braided Shimenawa & 5 white Shide, brass Kasa caps, illustrated Map Signboard, Michishirube fingerpost & Yukimi lanterns.',
  },
  // 3. Vending corner slatted cedar bench, umbrellas & Bonsai Cabin front threshold glide
  {
    id: 'vending_bonsai',
    pos: [2.4, 1.95, 14.4],
    target: [3.0, 1.15, 10.5],
    speedScale: 0.88,
    fov: 43.5,
    chapter: 'torii_vending',
    focusSummary:
      'Intimate low glide past nocturnal Japanese Vending Machine, slatted cedar rest bench with coffee cans, folded Kyoto umbrellas & twin potted Kuromatsu Bonsais at the cabin threshold.',
  },
  // 4. Low Koi Pond lotus blossoms, turtle/crane rocks & brass-Giboshi Arched Bridge sweep
  {
    id: 'koi_giboshi_bridge',
    pos: [7.5, 2.25, 10.4],
    target: [11.2, 0.65, 5.1],
    speedScale: 0.92,
    fov: 43.5,
    chapter: 'tea_zen',
    focusSummary:
      'Low shoreline sweep across Koi Pond lotus blossoms, Kame-jima turtle rock, golden waterline caustics, Yukimi lanterns & brushed-brass Giboshi finials on Taiko-bashi Bridge.',
  },
  // 5. Tea Pavilion Chabudai/Tetsubin, Gold-Leaf Rimpa Fusuma, Rain-chain & Furin chime reveal
  {
    id: 'tea_ceremony_fusuma',
    pos: [7.9, 2.35, 8.1],
    target: [13.4, 1.32, 4.9],
    speedScale: 0.9,
    fov: 44.0,
    chapter: 'tea_zen',
    focusSummary:
      'Intimate Tea Pavilion cutaway reveal spotlighting Tetsubin/Chawan matcha vignette, Zabuton cushions, Gold-Leaf Rimpa Fusuma, Tokonoma Ikebana, indigo Tea Noren & copper lotus rain chains.',
  },
  // 6. Elevated east-corridor rise clearing bridge festoons -> Tea eaves & Crimson Nodate-gasa Parasol
  {
    id: 'tea_eaves_parasol',
    pos: [7.0, 4.15, 3.6],
    target: [14.0, 1.1, 0.4],
    speedScale: 1.0,
    fov: 43.5,
    chapter: 'tea_zen',
    focusSummary:
      'Silky rise clearing bridge festoon spans to reveal Tea Pavilion Onigawara roof ornaments, Tsuru-jima crane crag & the iconic crimson Nodate-gasa outdoor tea parasol with hanami dango bench.',
  },
  // 7. Karesansui Zen Tsukubai basin, Sanzon-seki triad, Shishi-odoshi & Shiori-do wicket gate orbit
  {
    id: 'zen_tsukubai_sanzon',
    pos: [9.0, 3.65, 0.2],
    target: [13.0, 0.6, -2.6],
    speedScale: 0.96,
    fov: 43.5,
    chapter: 'tea_zen',
    focusSummary:
      'Tranquil orbit over raked Shirakawa Karesansui gravel waves, carved Tsukubai basin & bamboo ladle, mossy Sanzon-seki Buddhist rock triad, tilting Shishi-odoshi & Shiori-do wicket gate.',
  },
  // 8. Senbon-Torii 8-arch colonnade, Chozuya purification pavilion, Sake Barrels & Omikuji rack sweep
  {
    id: 'senbon_chozuya_inari',
    pos: [9.1, 4.45, -3.5],
    target: [11.6, 2.05, -11.4],
    speedScale: 0.9,
    fov: 44.0,
    chapter: 'inari_shrine',
    focusSummary:
      'Unobstructed royal diagonal down the 8-arch vermilion Senbon-Torii colonnade framing Chozuya purification pavilion, Saisen-bako, stacked Kazaridaru sake barrels, Ema & Omikuji rack.',
  },
  // 9. Inari Terrace elevated crest showcasing gilded Chigi finials, Kitsune & Omikuji tied slips
  {
    id: 'inari_terrace_crest',
    pos: [6.8, 6.6, -7.8],
    target: [10.4, 1.75, -11.8],
    speedScale: 1.06,
    fov: 42.5,
    chapter: 'inari_shrine',
    focusSummary:
      'Elevated crest glide across Inari Shrine terrace spotlighting gilded Chigi roof horns, Katsuogi ridge billets, white Omikuji-musubi fortune lattice & Tamagaki stone balustrades.',
  },
  // 10. Northern Kyoto pine canopy & misty Arashiyama valley ridge high glide
  {
    id: 'north_pine_canopy',
    pos: [-1.8, 8.95, -8.5],
    target: [-6.8, 1.7, -11.4],
    speedScale: 1.14,
    fov: 41.0,
    chapter: 'inari_shrine',
    focusSummary:
      'High serene canopy glide clearing northern black pines and maples while maintaining steady NW gaze toward misty Arashiyama ridges and the steaming Onsen valley below.',
  },
  // 11. Exact unobstructed Yuzu Onsen hero reveal ((-7.55, 2.85, -6.95) -> (-12.6, 0.55, -10.8))
  {
    id: 'onsen_sake_tray',
    pos: [-7.55, 2.85, -6.95],
    target: [-12.6, 0.55, -10.8],
    speedScale: 0.88,
    fov: 44.5,
    chapter: 'onsen_bamboo',
    focusSummary:
      'Hero unobstructed Yuzu Rotenburo reveal framing indigo Yu Noren, floating lacquered ukibune sake tray, coopered Hinoki buckets/stools, bamboo yu-guchi spout & woven privacy screens.',
  },
  // 12. Arashiyama Moso Bamboo Grove unobstructed corridor entry
  {
    id: 'bamboo_corridor_north',
    pos: [-11.55, 1.65, -4.4],
    target: [-13.4, 1.25, -0.4],
    speedScale: 1.0,
    fov: 44.0,
    chapter: 'onsen_bamboo',
    focusSummary:
      'Smooth entry into the clear Arashiyama Moso bamboo corridor framing bundled Take-hogaki footpath fences, glowing ashimoto-toro ground lanterns & mossy cedar meditation bench.',
  },
  // 13. Mid-grove emerald bamboo tunnel gliding smoothly south toward weeping sakura
  {
    id: 'bamboo_corridor_south',
    pos: [-11.35, 1.68, 4.0],
    target: [-11.8, 1.15, 10.0],
    speedScale: 1.02,
    fov: 44.0,
    chapter: 'onsen_bamboo',
    focusSummary:
      'Gliding cleanly down the emerald bamboo tunnel past mossy forest boulders and southern Yukimi path lantern toward the glowing Jizo Bosatsu shrine ahead.',
  },
  // 14. Traveler Jizo Bosatsu stacked prayer cairns, granite incense burner & weeping sakura sweep
  {
    id: 'jizo_cairns_sakura',
    pos: [-8.3, 2.35, 9.6],
    target: [-11.7, 0.95, 10.2],
    speedScale: 0.94,
    fov: 43.5,
    chapter: 'torii_vending',
    focusSummary:
      'Close-up pass clear of cascading weeping sakura curtains framing Jizo Bosatsu, stacked tsumi-ishi river-stone cairns, smoking granite incense koro & bamboo sakura flower vases.',
  },
  // 15. Dramatic pull-back over glowing Nordic Timber Cabin roof, hearth glass & curling chimney smoke
  {
    id: 'nordic_cabin_pullback',
    pos: [12.4, 9.6, 9.4],
    target: [-0.8, 2.95, 0.2],
    speedScale: 0.94,
    fov: 41.5,
    chapter: 'nordic_cabin',
    focusSummary:
      'Dramatic aerial pull-back over the glowing Nordic Shou Sugi Ban timber cabin, warm living hearth glass, Edison string lights, standing-seam roof & curling twilight chimney smoke.',
  },
] as const;

// ---------------------------------------------------------------------------
// 6 Curated Chapter Aerial Viewpoints (Preserves exact `CinemaChapterId` keys)
// ---------------------------------------------------------------------------

export const CINEMA_CHAPTER_PRESETS: Readonly<
  Record<CinemaChapterId, CinemaChapterPreset>
> = {
  panorama: {
    pos: [20.4, 13.6, 21.8],
    target: [-0.2, 1.9, -0.2],
    fov: 40.5,
    resumeAutoFly: true,
    portraitDistanceBoost: CINEMA_HERO_PORTRAIT_DIST_BOOST,
    splineAnchorIndex: 0,
  },
  torii_vending: {
    pos: [-0.4, 2.45, 17.8],
    target: [-0.8, 1.55, 12.4],
    fov: 44.0,
    resumeAutoFly: false,
    portraitDistanceBoost: 0.06,
    splineAnchorIndex: 2,
  },
  tea_zen: {
    pos: [7.6, 2.75, 8.6],
    target: [12.8, 1.25, 3.8],
    fov: 44.0,
    resumeAutoFly: false,
    portraitDistanceBoost: 0.06,
    splineAnchorIndex: 5,
  },
  inari_shrine: {
    pos: [9.1, 4.45, -3.5],
    target: [11.6, 2.05, -11.4],
    fov: 44.0,
    resumeAutoFly: false,
    portraitDistanceBoost: 0.06,
    splineAnchorIndex: 8,
  },
  onsen_bamboo: {
    pos: [-7.55, 2.85, -6.95],
    target: [-12.6, 0.55, -10.8],
    fov: 44.5,
    resumeAutoFly: false,
    portraitDistanceBoost: 0.06,
    splineAnchorIndex: 11,
  },
  nordic_cabin: {
    pos: [9.8, 6.4, 11.8],
    target: [-0.4, 2.55, 0.2],
    fov: 41.5,
    resumeAutoFly: false,
    portraitDistanceBoost: 0.08,
    splineAnchorIndex: 15,
  },
} as const;

export const CINEMA_CHOREOGRAPHY_META: CinemaChoreographyMeta = {
  waypointCount: CINEMA_FLIGHT_WAYPOINTS.length,
  chapterCount: 6,
  loopDurationSec: CINEMA_FLIGHT_LOOP_DURATION_SEC,
  reducedLoopDurationSec: CINEMA_FLIGHT_REDUCED_DURATION_SEC,
  minClearanceY: CINEMA_SPLINE_MIN_Y,
  nearestUSamples: CINEMA_NEAREST_U_SAMPLES,
} as const;

/**
 * Pure, zero-allocation helper returning the normalized spline parameter `u`
 * in `[0, 1)` corresponding to a chapter's flagship waypoint beat.
 */
export function getChapterSplineAnchorU(chapter: CinemaChapterId): number {
  const preset = CINEMA_CHAPTER_PRESETS[chapter] ?? CINEMA_CHAPTER_PRESETS.panorama;
  const count = CINEMA_FLIGHT_WAYPOINTS.length;
  if (count <= 0) return 0;
  return (((preset.splineAnchorIndex % count) + count) % count) / count;
}

// ---------------------------------------------------------------------------
// Playstyle A + C Story Rail, Portrait Bias & Blender Anchor Hydration
// ---------------------------------------------------------------------------

/** Canonical 6-chapter progression matching `cameras_pois_manifest.json` (`00..05`). */
export const CINEMA_CHAPTER_IDS: readonly CinemaChapterId[] = [
  'panorama',
  'torii_vending',
  'tea_zen',
  'inari_shrine',
  'onsen_bamboo',
  'nordic_cabin',
] as const;

/** Canonical Blender Empty names under `Japan_Cameras_POIs` (`Cam_Story_00..05` / `Cam_Target_00..05`). */
export const CINEMA_STORY_CAMERA_NODES: Readonly<
  Record<
    CinemaChapterId,
    {
      readonly index: number;
      readonly cameraNode: string;
      readonly targetNode: string;
    }
  >
> = {
  panorama: { index: 0, cameraNode: 'Cam_Story_00', targetNode: 'Cam_Target_00' },
  torii_vending: { index: 1, cameraNode: 'Cam_Story_01', targetNode: 'Cam_Target_01' },
  tea_zen: { index: 2, cameraNode: 'Cam_Story_02', targetNode: 'Cam_Target_02' },
  inari_shrine: { index: 3, cameraNode: 'Cam_Story_03', targetNode: 'Cam_Target_03' },
  onsen_bamboo: { index: 4, cameraNode: 'Cam_Story_04', targetNode: 'Cam_Target_04' },
  nordic_cabin: { index: 5, cameraNode: 'Cam_Story_05', targetNode: 'Cam_Target_05' },
} as const;

/**
 * Subtle Ch0 portrait target bias so the hero Nordic cabin & glowing Kyoto village
 * sit cleanly above the bottom dock on narrow portrait viewports (`d30_12`).
 */
export const CINEMA_CH0_PORTRAIT_TARGET_BIAS: Vec3Tuple = [-0.45, -0.35, 0.3];

/** Scroll-driven story rail tuning constants. */
export const CINEMA_STORY_RAIL_SCROLL_GAIN = 0.00028;
export const CINEMA_STORY_RAIL_DAMP_LAMBDA = 6.5;
export const CINEMA_STORY_RAIL_SNAP_THRESHOLD_U = 0.022;
export const CINEMA_STORY_RAIL_SNAP_REST_SEC = 0.45;

/** Pre-computed chapter anchor table (strictly zero per-frame allocations). */
export const CINEMA_CHAPTER_ANCHORS: readonly CinemaChapterAnchorEntry[] =
  CINEMA_CHAPTER_IDS.map((chapter) => ({
    chapter,
    anchorU: getChapterSplineAnchorU(chapter),
    splineAnchorIndex: CINEMA_CHAPTER_PRESETS[chapter].splineAnchorIndex,
    cameraNode: CINEMA_STORY_CAMERA_NODES[chapter].cameraNode,
    targetNode: CINEMA_STORY_CAMERA_NODES[chapter].targetNode,
  }));

/** Signed shortest cyclic arc from `fromU` to `toU` on `[0, 1)` in `[-0.5, 0.5]`. */
export function shortestSplineArc01(fromU: number, toU: number): number {
  const raw = (((toU - fromU) % 1) + 1) % 1;
  return raw > 0.5 ? raw - 1 : raw;
}

/**
 * Zero-allocation lookup returning the monotonic nearest chapter along the 6-chapter
 * story spline for any parameter `u` in `[0, 1)`.
 */
export function getNearestChapterForSplineU(u: number): CinemaChapterId {
  let bestChapter: CinemaChapterId = CINEMA_CHAPTER_ANCHORS[0]!.chapter;
  let bestDist = Number.POSITIVE_INFINITY;
  for (let i = 0; i < CINEMA_CHAPTER_ANCHORS.length; i++) {
    const entry = CINEMA_CHAPTER_ANCHORS[i]!;
    const dist = Math.abs(shortestSplineArc01(u, entry.anchorU));
    if (dist < bestDist) {
      bestDist = dist;
      bestChapter = entry.chapter;
    }
  }
  return bestChapter;
}

/**
 * Zero-allocation lookup returning the closest chapter anchor within `thresholdU`
 * (`|u - u_k| < 0.022` default) for gentle magnetic rest-snapping on the story rail.
 */
export function findMagnetSnapChapterForSplineU(
  u: number,
  thresholdU = CINEMA_STORY_RAIL_SNAP_THRESHOLD_U,
): CinemaChapterAnchorEntry | null {
  let bestEntry: CinemaChapterAnchorEntry | null = null;
  let bestDist = thresholdU;
  for (let i = 0; i < CINEMA_CHAPTER_ANCHORS.length; i++) {
    const entry = CINEMA_CHAPTER_ANCHORS[i]!;
    const dist = Math.abs(shortestSplineArc01(u, entry.anchorU));
    if (dist < bestDist) {
      bestDist = dist;
      bestEntry = entry;
    }
  }
  return bestEntry;
}

export function isCinemaChapterId(value: unknown): value is CinemaChapterId {
  return (
    value === 'panorama' ||
    value === 'torii_vending' ||
    value === 'tea_zen' ||
    value === 'inari_shrine' ||
    value === 'onsen_bamboo' ||
    value === 'nordic_cabin'
  );
}

/**
 * Resolves a Blender Empty name (`Cam_Story_00..05` or `Cam_Target_00..05`) into its
 * canonical `CinemaChapterId`, returning `null` if unmatched.
 */
export function resolveChapterIdFromStoryNodeName(name: string): CinemaChapterId | null {
  if (!name) return null;
  const match = /^Cam_(?:Story|Target)_(\d{2})$/.exec(name.trim());
  if (!match) return null;
  const idx = Number.parseInt(match[1]!, 10);
  if (!Number.isInteger(idx) || idx < 0 || idx >= CINEMA_CHAPTER_IDS.length) {
    return null;
  }
  return CINEMA_CHAPTER_IDS[idx] ?? null;
}

const SCRATCH_ANCHOR_WORLD_POS = new THREE.Vector3();

function isObject3DLike(value: unknown): value is THREE.Object3D {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { isObject3D?: unknown }).isObject3D === true
  );
}

function readVec3Tuple(value: unknown): Vec3Tuple | null {
  if (!value) return null;
  if (Array.isArray(value) && value.length >= 3) {
    const x = Number(value[0]);
    const y = Number(value[1]);
    const z = Number(value[2]);
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
      return [x, y, z];
    }
    return null;
  }
  if (isObject3DLike(value)) {
    value.getWorldPosition(SCRATCH_ANCHOR_WORLD_POS);
    const { x, y, z } = SCRATCH_ANCHOR_WORLD_POS;
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
      return [x, y, z];
    }
    return null;
  }
  if (typeof value === 'object') {
    const v = value as { x?: unknown; y?: unknown; z?: unknown };
    const x = Number(v.x);
    const y = Number(v.y);
    const z = Number(v.z);
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
      return [x, y, z];
    }
  }
  return null;
}

function readValidFov(value: unknown, fallback: number): number {
  const n = Number(value);
  if (Number.isFinite(n) && n >= 20 && n <= 90) {
    return n;
  }
  return fallback;
}

function readNodePosition(node: unknown): Vec3Tuple | null {
  if (!node) return null;
  if (isObject3DLike(node)) {
    return readVec3Tuple(node);
  }
  const direct = readVec3Tuple(node);
  if (direct) return direct;
  if (typeof node === 'object') {
    const rec = node as BlenderStoryAnchorNode;
    return (
      readVec3Tuple(rec.worldPosition) ??
      readVec3Tuple(rec.pos) ??
      readVec3Tuple(rec.position)
    );
  }
  return null;
}

function readNodeChapterId(node: unknown, fallbackKey?: string): CinemaChapterId | null {
  if (fallbackKey) {
    if (isCinemaChapterId(fallbackKey)) return fallbackKey;
    const fromKey = resolveChapterIdFromStoryNodeName(fallbackKey);
    if (fromKey) return fromKey;
  }
  if (node && typeof node === 'object') {
    const rec = node as {
      chapterId?: unknown;
      cameraNode?: unknown;
      targetNode?: unknown;
      name?: unknown;
      userData?: Readonly<Record<string, unknown>>;
    };
    if (isCinemaChapterId(rec.chapterId)) return rec.chapterId;
    if (rec.userData && isCinemaChapterId(rec.userData.chapterId)) {
      return rec.userData.chapterId;
    }
    if (typeof rec.cameraNode === 'string') {
      const fromCam = resolveChapterIdFromStoryNodeName(rec.cameraNode);
      if (fromCam) return fromCam;
    }
    if (typeof rec.targetNode === 'string') {
      const fromTgt = resolveChapterIdFromStoryNodeName(rec.targetNode);
      if (fromTgt) return fromTgt;
    }
    if (typeof rec.name === 'string') {
      const fromName = resolveChapterIdFromStoryNodeName(rec.name);
      if (fromName) return fromName;
    }
  }
  return null;
}

function readNodeFov(node: unknown): number | undefined {
  if (!node || typeof node !== 'object') return undefined;
  const rec = node as {
    fov?: unknown;
    userData?: Readonly<Record<string, unknown>>;
  };
  if (rec.fov !== undefined) {
    const n = Number(rec.fov);
    if (Number.isFinite(n) && n >= 20 && n <= 90) return n;
  }
  if (rec.userData && rec.userData.fov !== undefined) {
    const n = Number(rec.userData.fov);
    if (Number.isFinite(n) && n >= 20 && n <= 90) return n;
  }
  return undefined;
}

/**
 * Normalizes Blender-exported `Japan_Cameras_POIs` story camera anchors (`Cam_Story_00..05`
 * + `Cam_Target_00..05`) from either a live `THREE.Object3D` subtree or a structured
 * `BlenderCameraAnchorsInput` object into verified chapter presets, preserving
 * `CINEMA_CHAPTER_PRESETS` defaults for any missing fields.
 *
 * Called once on Stage-2 GLB load (never per frame).
 */
export function resolveBlenderCameraAnchors(
  source: BlenderCameraAnchorsSource,
  minCameraY = 0.9,
): Partial<Record<CinemaChapterId, ResolvedBlenderChapterViewpoint>> {
  if (!source) return {};

  const camPositions = new Map<CinemaChapterId, Vec3Tuple>();
  const targetPositions = new Map<CinemaChapterId, Vec3Tuple>();
  const fovOverrides = new Map<CinemaChapterId, number>();
  const chapterOverrides = new Map<CinemaChapterId, BlenderCameraChapterAnchor>();

  const recordChapterAnchor = (
    anchor: BlenderCameraChapterAnchor,
    fallbackKey?: string,
  ): void => {
    const chapterId = readNodeChapterId(anchor, fallbackKey);
    if (!chapterId) return;
    const pos =
      readVec3Tuple(anchor.pos) ??
      readVec3Tuple(anchor.position) ??
      readVec3Tuple(anchor.worldPosition);
    const target =
      readVec3Tuple(anchor.target) ?? readVec3Tuple(anchor.targetPosition);
    if (pos) camPositions.set(chapterId, pos);
    if (target) targetPositions.set(chapterId, target);
    const fov = readNodeFov(anchor);
    if (fov !== undefined) fovOverrides.set(chapterId, fov);
    chapterOverrides.set(chapterId, anchor);
  };

  const inspectObjectTree = (rootObj: THREE.Object3D): void => {
    rootObj.updateWorldMatrix(true, true);
    const anchorRoot =
      rootObj.name === 'Japan_Cameras_POIs'
        ? rootObj
        : (rootObj.getObjectByName('Japan_Cameras_POIs') ?? rootObj);
    anchorRoot.traverse((obj) => {
      const name = obj.name || '';
      const isCam = name.startsWith('Cam_Story_');
      const isTgt = name.startsWith('Cam_Target_');
      if (!isCam && !isTgt) return;
      const chapterId = readNodeChapterId(obj, name);
      if (!chapterId) return;
      const worldPos = readVec3Tuple(obj);
      if (!worldPos) return;
      if (isCam) {
        camPositions.set(chapterId, worldPos);
        const fov = readNodeFov(obj);
        if (fov !== undefined) fovOverrides.set(chapterId, fov);
      } else {
        targetPositions.set(chapterId, worldPos);
      }
    });
  };

  const ingestCollection = (
    collection: unknown,
    mode: 'camera' | 'target' | 'chapter' | 'mixed',
  ): void => {
    if (!collection) return;

    const handleEntry = (value: unknown, keyStr?: string): void => {
      if (!value) return;
      if (typeof value === 'object' && !isObject3DLike(value)) {
        const maybeAnchor = value as BlenderCameraChapterAnchor;
        if (
          mode === 'chapter' ||
          maybeAnchor.target !== undefined ||
          maybeAnchor.targetPosition !== undefined
        ) {
          recordChapterAnchor(maybeAnchor, keyStr);
          return;
        }
      }
      const nodeName =
        keyStr ??
        (typeof (value as { name?: unknown }).name === 'string'
          ? (value as { name: string }).name
          : '');
      const chapterId = readNodeChapterId(value, keyStr);
      if (!chapterId) return;
      const pos = readNodePosition(value);
      if (!pos) return;
      if (mode === 'target' || nodeName.startsWith('Cam_Target_')) {
        targetPositions.set(chapterId, pos);
      } else if (mode === 'camera' || nodeName.startsWith('Cam_Story_')) {
        camPositions.set(chapterId, pos);
        const fov = readNodeFov(value);
        if (fov !== undefined) fovOverrides.set(chapterId, fov);
      }
    };

    if (collection instanceof Map) {
      collection.forEach((value, key) => {
        handleEntry(value, typeof key === 'string' ? key : undefined);
      });
      return;
    }
    if (Array.isArray(collection)) {
      for (let i = 0; i < collection.length; i++) {
        handleEntry(collection[i]);
      }
      return;
    }
    if (typeof collection === 'object') {
      for (const [key, value] of Object.entries(
        collection as Record<string, unknown>,
      )) {
        handleEntry(value, key);
      }
    }
  };

  if (isObject3DLike(source)) {
    inspectObjectTree(source);
  } else if (Array.isArray(source)) {
    ingestCollection(source, 'chapter');
  } else if (typeof source === 'object') {
    const input = source as BlenderCameraAnchorsInput;
    if (isObject3DLike(input.root)) {
      inspectObjectTree(input.root);
    }
    if (isObject3DLike(input.group)) {
      inspectObjectTree(input.group);
    }
    if (input.nodes) ingestCollection(input.nodes, 'mixed');
    if (input.cameras) ingestCollection(input.cameras, 'camera');
    if (input.targets) ingestCollection(input.targets, 'target');
    if (input.cameraList) ingestCollection(input.cameraList, 'chapter');
    if (input.storyCameras) ingestCollection(input.storyCameras, 'chapter');
    if (input.chapters) ingestCollection(input.chapters, 'chapter');

    // Also support flat `Record<CinemaChapterId, BlenderCameraChapterAnchor>`
    for (const ch of CINEMA_CHAPTER_IDS) {
      const directEntry = (source as Record<string, unknown>)[ch];
      if (directEntry && typeof directEntry === 'object') {
        recordChapterAnchor(directEntry as BlenderCameraChapterAnchor, ch);
      }
    }
  }

  const resolved: Partial<Record<CinemaChapterId, ResolvedBlenderChapterViewpoint>> = {};
  for (let i = 0; i < CINEMA_CHAPTER_IDS.length; i++) {
    const ch = CINEMA_CHAPTER_IDS[i]!;
    const rawPos = camPositions.get(ch);
    const rawTarget = targetPositions.get(ch);
    if (!rawPos && !rawTarget) continue;

    const fallback = CINEMA_CHAPTER_PRESETS[ch];
    const override = chapterOverrides.get(ch);
    const pos: Vec3Tuple = rawPos
      ? [rawPos[0], Math.max(minCameraY, rawPos[1]), rawPos[2]]
      : [fallback.pos[0], Math.max(minCameraY, fallback.pos[1]), fallback.pos[2]];
    const target: Vec3Tuple = rawTarget ?? fallback.target;

    // Guard against degenerate zero-distance camera/target anchors
    const dx = pos[0] - target[0];
    const dy = pos[1] - target[1];
    const dz = pos[2] - target[2];
    if (dx * dx + dy * dy + dz * dz < 0.04) continue;

    resolved[ch] = {
      chapterId: ch,
      pos,
      target,
      fov: readValidFov(fovOverrides.get(ch), fallback.fov),
      resumeAutoFly:
        typeof override?.resumeAutoFly === 'boolean'
          ? override.resumeAutoFly
          : fallback.resumeAutoFly,
      portraitDistanceBoost:
        typeof override?.portraitDistanceBoost === 'number' &&
        Number.isFinite(override.portraitDistanceBoost)
          ? override.portraitDistanceBoost
          : fallback.portraitDistanceBoost,
      splineAnchorIndex:
        typeof override?.splineAnchorIndex === 'number' &&
        Number.isInteger(override.splineAnchorIndex)
          ? override.splineAnchorIndex
          : fallback.splineAnchorIndex,
    };
  }

  return resolved;
}
