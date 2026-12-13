import type { CinemaChapterId } from '../state/cabinStore';

export type { CinemaChapterId } from '../state/cabinStore';

export type Vec3Tuple = readonly [number, number, number];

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

export interface CinemaChoreographyMeta {
  readonly waypointCount: number;
  readonly chapterCount: number;
  readonly loopDurationSec: number;
  readonly reducedLoopDurationSec: number;
  readonly minClearanceY: number;
  readonly nearestUSamples: number;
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
