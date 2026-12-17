import {
  CABIN_AREAS_BY_ID,
  CABIN_PROPS_BY_NAME,
  CAMERA_PRESETS,
  resolveAreaAtPoint,
  type AreaId,
  type PropNodeName,
} from '../scene/cabinContract';
import {
  OMIKUJI_FORTUNES,
  TIME_PHASE_STOPS,
  VENDING_DRINKS,
  isSanctuaryPoiId,
  type SanctuaryPoiId,
  type TimePhaseStopKey,
} from '../scene/japanContract';

export type { SanctuaryPoiId, TimePhaseStopKey };

export type SeasonName = 'spring' | 'summer' | 'autumn' | 'winter';
export type ViewMode = 'isometric' | 'cutaway' | 'interior';
export type TimeOfDay = 'night' | 'day';
export type Lang = 'zh' | 'en';
export type QualityMode = 'eco' | 'ultra';
export type CameraPerspective = 'third' | 'first';
export type HearthStage = 0 | 1 | 2;
export type VinylMood = 'hearth' | 'rain' | 'lofi';
export type MirrorHaloMode = 0 | 1 | 2;
export type CinemaChapterId =
  | 'panorama'
  | 'torii_vending'
  | 'tea_zen'
  | 'inari_shrine'
  | 'onsen_bamboo'
  | 'nordic_cabin';

export interface TimePhaseAtmosphere {
  readonly phase: number;
  readonly sunElevationRad: number;
  readonly sunAzimuthRad: number;
  readonly sunDir: readonly [number, number, number];
  readonly dayFactor: number;
  readonly goldenFactor: number;
  readonly midnightFactor: number;
  readonly skyBounceWeight: number;
  readonly warmGiWeight: number;
  readonly lanternIntensity: number;
  readonly fireflyIntensity: number;
  readonly stopKey: TimePhaseStopKey;
}

export const DEFAULT_TIME_PHASE = 0.06;
export const TIME_PHASE_BLUE_HOUR = 0.06;
export const TIME_PHASE_MORNING = 0.6;

export const CINEMA_CHAPTER_ORDER: readonly CinemaChapterId[] = [
  'panorama',
  'torii_vending',
  'tea_zen',
  'inari_shrine',
  'onsen_bamboo',
  'nordic_cabin',
] as const;

export interface AreaLiveState {
  id: AreaId;
  tempC: number;
  humidityPct: number;
  lightOn: boolean;
  statusTextEn: string;
  statusTextZh: string;
}

export interface WeatherSnapshot {
  source: 'open-meteo' | 'fallback';
  locationEn: string;
  locationZh: string;
  tempC: number;
  humidityPct: number;
  weatherCode: number;
  isDay: boolean;
  fetchedAt: number | null;
  conditionEn?: string;
  conditionZh?: string;
  iconKey?: string;
}

export interface SeasonWeights {
  spring: number;
  summer: number;
  autumn: number;
  winter: number;
}

export interface LightingParams {
  time: number;
  seasonValue: number;
  dayFactor: number;
  timePhase?: number;
  fireplaceOn: boolean;
  hearthIntensity: number;
  mainLightDimmer: number;
  deskLampOn: boolean;
  bedsideLampOn: boolean;
  gardenLightsOn: boolean;
  blindsOpen: number;
  cutawayFactor: number;
  isMobile: boolean;
  hearthStage?: HearthStage;
  atriumPendantOn?: boolean;
  espressoBrewing?: boolean;
  espressoCupReady?: boolean;
  terraceTubOn?: boolean;
  wellnessMirrorMode?: MirrorHaloMode;
  stringLightsOn?: boolean;
  vinylPlaying?: boolean;
  pillTakenToday?: boolean;
  weatherCode?: number;
}

export interface CabinState {
  // Seasons & atmosphere
  season: SeasonName;
  seasonValue: number;
  targetSeasonValue: number;
  seasonAutoSynced: boolean;
  timeOfDay: TimeOfDay;
  dayFactor: number;
  timePhase: number;
  weather: WeatherSnapshot;

  // Exploration & UI
  viewMode: ViewMode;
  activeAreaId: AreaId | null;
  openCardAreaId: AreaId | null;
  focusedProp: PropNodeName | null;
  nearbyProp: PropNodeName | null;
  lang: Lang;
  qualityMode: QualityMode;
  cameraPerspective: CameraPerspective;
  audioEnabled: boolean;
  audioMuted: boolean;
  reducedMotion: boolean;
  portalModalProp: PropNodeName | null;
  inspectingProp: PropNodeName | null;
  cinemaTourActive: boolean;
  discoveredProps: PropNodeName[];

  // Tactile Sanctuary POI Diorama & Fusion interaction state
  activePoiId: SanctuaryPoiId | null;
  hoveredPoiId: SanctuaryPoiId | null;
  roofCutaway: boolean;
  vendingDrinkIndex: number;
  activeOmikujiIndex: number | null;

  // Interactive cabin devices (19 props)
  frontDoorOpen: boolean;
  patioDoorOpen: boolean;
  fireplaceOn: boolean;
  hearthStage: HearthStage;
  hearthIntensity: number;
  chimneySmokeIntensity: number;
  mainLightDimmer: number;
  vinylPlaying: boolean;
  vinylMood: VinylMood;
  deskLampOn: boolean;
  loftBlindsOpen: number;
  bedsideLampOn: boolean;
  gardenLightsOn: boolean;
  pillTakenToday: boolean;
  workoutSessionLogged: boolean;
  atriumPendantOn: boolean;
  espressoBrewing: boolean;
  espressoBrewProgress: number;
  espressoCupReady: boolean;
  espressoSteamLevel: number;
  clockSmoothSweep: boolean;
  terraceTubOn: boolean;
  wellnessMirrorMode: MirrorHaloMode;
  stringLightsOn: boolean;

  // Per-area live telemetry
  areas: Record<AreaId, AreaLiveState>;

  // Cinema aerial showcase state
  autoFly: boolean;
  activeChapter: CinemaChapterId;
  uiHidden: boolean;

  // Player pose (for legacy compatibility)
  playerPos: [number, number, number];
  playerYaw: number;
}

export type CabinStoreState = CabinState;

export type CabinListener = (state: CabinState) => void;
export type CabinStateUpdater =
  | Partial<CabinState>
  | ((prev: CabinState) => Partial<CabinState>);

export interface CabinStore {
  getState(): CabinState;
  subscribe(listener: CabinListener): () => void;
  setState(updater: CabinStateUpdater): void;
  setSeason(season: SeasonName, opts?: { autoSynced?: boolean }): void;
  setSeasonContinuous(value: number): void;
  setTimeOfDay(timeOfDay: TimeOfDay): void;
  toggleTimeOfDay(): void;
  setTimePhase(phase: number): void;
  setQualityMode(mode: QualityMode): void;
  setCameraPerspective(perspective: CameraPerspective): void;
  setViewMode(viewMode: ViewMode, areaId?: AreaId | null): void;
  setAutoFly(enabled: boolean): void;
  setActiveChapter(chapter: CinemaChapterId): void;
  setUiHidden(hidden: boolean): void;
  setActivePoi(poiId: SanctuaryPoiId | null): void;
  setHoveredPoi(poiId: SanctuaryPoiId | null): void;
  setRoofCutaway(enabled: boolean): void;
  toggleRoofCutaway(): void;
  setHearthStage(stage: HearthStage): void;
  cycleHearthStage(): HearthStage;
  setAudioMuted(muted: boolean): void;
  toggleAudioMuted(): boolean;
  cycleVendingDrink(step?: number): number;
  drawOmikuji(preferredIndex?: number): number;
  setVinylMood(mood: VinylMood): void;
  setInspectingProp(prop: PropNodeName | null): void;
  setCinemaTourActive(active: boolean): void;
  markPropDiscovered(prop: PropNodeName): void;
  resetDiscoveredProps(): void;
  toggleProp(prop: PropNodeName): void;
  setPropValue(prop: PropNodeName, value: boolean | number): void;
  stepSimulation(dt: number): void;
  getLightingParams(opts?: { isMobile?: boolean }): LightingParams;
  getSeasonWeights(): SeasonWeights;
}

export const SEASON_ORDER: readonly SeasonName[] = [
  'spring',
  'summer',
  'autumn',
  'winter',
] as const;

export const SEASON_INDEX_BY_NAME: Readonly<Record<SeasonName, number>> = {
  spring: 0,
  summer: 1,
  autumn: 2,
  winter: 3,
};

const DIMMER_CYCLE_STEPS = [0.88, 0.52, 0.2, 0] as const;
const DISCOVERED_PROPS_STORAGE_KEY = 'nordic_cabin_discovered_v2';
const QUALITY_MODE_STORAGE_KEY = 'nordic_cabin_quality_v1';
const ESPRESSO_BREW_DURATION_S = 5.5;
const ESPRESSO_WARM_STEAM_FLOOR = 0.25;
const ESPRESSO_STEAM_DECAY_TAU_S = 15.0; // ~45s to settle gently near warm floor

function isValidPropNodeName(value: unknown): value is PropNodeName {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(CABIN_PROPS_BY_NAME, value)
  );
}

function sanitizeDiscoveredProps(items: readonly unknown[]): PropNodeName[] {
  const seen = new Set<PropNodeName>();
  const result: PropNodeName[] = [];
  for (const item of items) {
    if (isValidPropNodeName(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

function loadDiscoveredProps(): PropNodeName[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage?.getItem(DISCOVERED_PROPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sanitizeDiscoveredProps(parsed);
  } catch {
    return [];
  }
}

function saveDiscoveredProps(props: readonly PropNodeName[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage?.setItem(
      DISCOVERED_PROPS_STORAGE_KEY,
      JSON.stringify(props),
    );
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function normalizeHearthStage(value: number): HearthStage {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 1.5) return 2;
  return 1;
}

function getHearthTargetIntensity(stage: HearthStage): number {
  if (stage === 2) return 1.0;
  if (stage === 1) return 0.46;
  return 0.0;
}

function normalizeMirrorHaloMode(value: number): MirrorHaloMode {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 1.5) return 2;
  return 1;
}

function normalizeVinylMood(value: unknown): VinylMood {
  if (value === 'rain' || value === 'lofi') return value;
  return 'hearth';
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function wrapSeasonValue(value: number): number {
  if (!Number.isFinite(value)) return 2;
  const mod = ((value % 4) + 4) % 4;
  return mod;
}

const SUN_MAX_DECL_SIN = Math.sin((38 * Math.PI) / 180);

export function wrapTimePhase(phase: number): number {
  if (!Number.isFinite(phase)) return DEFAULT_TIME_PHASE;
  const mod = ((phase % 1) + 1) % 1;
  return mod >= 1 ? 0 : mod;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function normalizeDrinkIndex(index: number): number {
  const count = VENDING_DRINKS.length;
  if (count <= 0 || !Number.isFinite(index)) return 0;
  const floored = Math.floor(index);
  return ((floored % count) + count) % count;
}

function normalizeOmikujiIndex(index: number | null | undefined): number | null {
  if (index === null || index === undefined || !Number.isFinite(index)) {
    return null;
  }
  const count = OMIKUJI_FORTUNES.length;
  if (count <= 0) return null;
  const floored = Math.floor(index);
  return ((floored % count) + count) % count;
}

/**
 * Pure closed-form atmospheric lighting model evaluated over continuous Kyoto diurnal
 * `phase` in `[0, 1)` (default `0.06` = Blue Hour twilight; canonical stops: `0.00/0.06` 宵,
 * `0.25/0.28` 夜, `0.55/0.56` 曉, `0.68` noon, `0.80/0.84` 夕).
 */
export function evaluateTimePhaseAtmosphere(phase: number): TimePhaseAtmosphere {
  const p = wrapTimePhase(phase);
  const angle = 2 * Math.PI * (p - 0.43);
  const sinA = clamp(SUN_MAX_DECL_SIN * Math.sin(angle) - 0.14, -0.99, 0.99);
  const a = Math.asin(sinA);
  const cosA = Math.cos(a);
  const az = Math.atan2(Math.cos(angle), 0.42);
  const sunDir: readonly [number, number, number] = [
    cosA * Math.sin(az),
    sinA,
    cosA * Math.cos(az),
  ];
  const dayFactor = smoothstep(-0.1, 0.32, sinA);
  const goldenDiff = sinA - 0.04;
  const goldenFactor = Math.exp(-(goldenDiff * goldenDiff) / (2 * 0.13 * 0.13));
  const midnightFactor = smoothstep(-0.06, -0.36, sinA);
  const skyBounceWeight =
    mix(0.22 - 0.08 * midnightFactor, 1.15, dayFactor) + 0.18 * goldenFactor;
  const warmGiWeight = mix(
    1.05 + 0.12 * midnightFactor,
    0.18,
    smoothstep(0.25, 0.85, dayFactor),
  );
  const lanternIntensity = mix(1.0, 0.12, smoothstep(0.3, 0.8, dayFactor));
  const fireflyIntensity = 1.0 - smoothstep(0.08, 0.35, dayFactor);

  let stopKey: TimePhaseStopKey = TIME_PHASE_STOPS[0]!.key;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const stop of TIME_PHASE_STOPS) {
    const dist = Math.abs(shortestCyclicDelta(p, stop.phase, 1));
    if (dist < bestDist) {
      bestDist = dist;
      stopKey = stop.key;
    }
  }

  return {
    phase: p,
    sunElevationRad: a,
    sunAzimuthRad: az,
    sunDir,
    dayFactor,
    goldenFactor,
    midnightFactor,
    skyBounceWeight,
    warmGiWeight,
    lanternIntensity,
    fireflyIntensity,
    stopKey,
  };
}

function roundTo1(value: number): number {
  return Math.round(value * 10) / 10;
}

function roundToInt(value: number): number {
  return Math.round(value);
}

/** Computes signed shortest arc on a `[0, period)` circle. */
export function shortestCyclicDelta(
  from: number,
  to: number,
  period = 4,
): number {
  const raw = (((to - from) % period) + period) % period;
  return raw > period * 0.5 ? raw - period : raw;
}

/** Evaluates cyclic 4-season weights `[spring, summer, autumn, winter]` summing to 1. */
export function computeSeasonWeights(seasonValue: number): SeasonWeights {
  const s = wrapSeasonValue(seasonValue);
  const wSpring = Math.max(0, 1 - Math.abs(shortestCyclicDelta(s, 0, 4)));
  const wSummer = Math.max(0, 1 - Math.abs(shortestCyclicDelta(s, 1, 4)));
  const wAutumn = Math.max(0, 1 - Math.abs(shortestCyclicDelta(s, 2, 4)));
  const wWinter = Math.max(0, 1 - Math.abs(shortestCyclicDelta(s, 3, 4)));
  return {
    spring: wSpring,
    summer: wSummer,
    autumn: wAutumn,
    winter: wWinter,
  };
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function detectInitialIsMobile(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.innerWidth <= 768) return true;
  if (typeof window.matchMedia === 'function') {
    try {
      return (
        window.matchMedia('(pointer: coarse)').matches &&
        window.innerWidth <= 1024
      );
    } catch {
      return false;
    }
  }
  return false;
}

function normalizeQualityMode(value: unknown): QualityMode | null {
  if (value === 'eco' || value === 'ultra') return value;
  return null;
}

function normalizeCinemaChapterId(value: unknown): CinemaChapterId | null {
  if (
    value === 'panorama' ||
    value === 'torii_vending' ||
    value === 'tea_zen' ||
    value === 'inari_shrine' ||
    value === 'onsen_bamboo' ||
    value === 'nordic_cabin'
  ) {
    return value;
  }
  return null;
}

function resolveInitialAutoFly(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = (params.get('autofly') ?? params.get('autoFly'))
        ?.trim()
        .toLowerCase();
      if (raw === '0' || raw === 'false' || raw === 'off' || raw === 'no') {
        return false;
      }
      if (raw === '1' || raw === 'true' || raw === 'on' || raw === 'yes') {
        return true;
      }
    } catch {
      // Ignore malformed URL search parameters.
    }
  }
  return true;
}

function resolveInitialQualityMode(): QualityMode {
  if (typeof window !== 'undefined') {
    try {
      const queryRaw = new URLSearchParams(window.location.search).get('quality');
      const fromQuery = normalizeQualityMode(queryRaw?.trim().toLowerCase());
      if (fromQuery) return fromQuery;
    } catch {
      // Ignore malformed URL search parameters.
    }
    try {
      const saved = normalizeQualityMode(
        window.localStorage?.getItem(QUALITY_MODE_STORAGE_KEY),
      );
      if (saved) return saved;
    } catch {
      // Ignore localStorage access restrictions.
    }
  }
  return detectInitialIsMobile() ? 'eco' : 'ultra';
}

function saveQualityMode(mode: QualityMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage?.setItem(QUALITY_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

/** Returns Hong Kong / Northern Hemisphere meteorological season for a Date. */
export function getCalendarSeasonName(date: Date = new Date()): SeasonName {
  let monthZeroBased = date.getMonth();
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      month: 'numeric',
      timeZone: 'Asia/Hong_Kong',
    }).format(date);
    const parsed = Number.parseInt(formatted, 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 12) {
      monthZeroBased = parsed - 1;
    }
  } catch {
    // Use local clock month when Intl timezone is unavailable.
  }

  if (monthZeroBased >= 2 && monthZeroBased <= 4) return 'spring';
  if (monthZeroBased >= 5 && monthZeroBased <= 7) return 'summer';
  if (monthZeroBased >= 8 && monthZeroBased <= 10) return 'autumn';
  return 'winter';
}

function seasonFromValue(value: number): SeasonName {
  const wrapped = wrapSeasonValue(value);
  const index = Math.round(wrapped) % 4;
  return SEASON_ORDER[index] ?? 'autumn';
}

function dampScalar(
  current: number,
  target: number,
  lambda: number,
  dt: number,
  reducedMotion: boolean,
): number {
  const diff = target - current;
  if (Math.abs(diff) < 1e-4) return target;
  if (reducedMotion) {
    const fast = 1 - Math.exp(-lambda * 8 * dt);
    const next = current + diff * fast;
    return Math.abs(target - next) < 1e-3 ? target : next;
  }
  const factor = 1 - Math.exp(-lambda * dt);
  return current + diff * factor;
}

function computeSmokeTarget(
  hearthStage: HearthStage,
  weights: SeasonWeights,
): number {
  if (hearthStage === 0) return 0;
  // Always visibly active when hearth is lit; settles at 0.90 in Autumn & Winter.
  const crispSeasonFactor = clamp(weights.autumn + weights.winter, 0, 1);
  const stageScale = hearthStage === 1 ? 0.56 : 1.0;
  return clamp((0.62 + 0.28 * crispSeasonFactor) * stageScale, 0, 1);
}

function computeOutdoorBaseline(
  weights: SeasonWeights,
  dayFactor: number,
): { tempC: number; humidityPct: number } {
  const seasonalTemp =
    21.0 * weights.spring +
    30.0 * weights.summer +
    18.0 * weights.autumn +
    4.0 * weights.winter;
  const diurnalSwing = (dayFactor - 0.35) * 1.4;
  const tempC = seasonalTemp + diurnalSwing;

  const humidityPct =
    70 * weights.spring +
    76 * weights.summer +
    58 * weights.autumn +
    48 * weights.winter -
    (dayFactor - 0.5) * 4;

  return { tempC, humidityPct: clamp(humidityPct, 30, 96) };
}

function computeStatusBadges(state: CabinState): Record<
  AreaId,
  { statusTextEn: string; statusTextZh: string }
> {
  const living = state.areas.living;
  let livingEn = 'Hearth Idle · Ambient';
  let livingZh = '壁爐待機 · 恆溫舒適';
  if (state.espressoBrewing) {
    livingEn = 'Espresso Brewing · Living';
    livingZh = '正在沖煮特濃咖啡';
  } else if (state.hearthStage === 2) {
    if (state.frontDoorOpen) {
      livingEn = 'Hearth Roaring · Entry Open';
      livingZh = '壁爐旺火 · 正門開啟';
    } else if (state.espressoCupReady) {
      livingEn = 'Hearth Roaring · Cup Ready';
      livingZh = '壁爐旺火 · 熱咖啡備好';
    } else {
      livingEn = 'Hearth Roaring · Cozy Warmth';
      livingZh = '壁爐旺火 · 溫暖舒適';
    }
  } else if (state.hearthStage === 1) {
    if (state.espressoCupReady) {
      livingEn = 'Low Embers · Cup Ready';
      livingZh = '壁爐微炭 · 熱咖啡備好';
    } else if (state.atriumPendantOn) {
      livingEn = 'Low Embers · Pendant Warm';
      livingZh = '壁爐微炭 · 吊燈柔亮';
    } else {
      livingEn = 'Low Embers · Gentle Glow';
      livingZh = '壁爐微炭 · 柔和餘溫';
    }
  } else if (state.espressoCupReady) {
    livingEn = 'Hearth Off · Cup Ready';
    livingZh = '壁爐已熄 · 熱咖啡備好';
  } else if (state.atriumPendantOn) {
    livingEn = 'Hearth Off · Pendant Lit';
    livingZh = '壁爐已熄 · 吊燈亮著';
  } else if (living.tempC < 18.2) {
    livingEn = 'Hearth Off · Cooling';
    livingZh = '壁爐已熄 · 室內微涼';
  }

  let studyEn = 'Screens Active · Low Glare';
  let studyZh = '雙屏待機 · 柔和微光';
  if (state.deskLampOn) {
    studyEn = 'Task Lamp On · Focus Ready';
    studyZh = '書檯燈亮 · 專注工作';
  }

  let wellnessEn = 'Mirror Off · Training Ready';
  let wellnessZh = '訓練空間 · 準備就緒';
  if (state.patioDoorOpen && state.workoutSessionLogged) {
    wellnessEn = 'Fresh Breeze · Session Logged';
    wellnessZh = '露台通風 · 今日已訓練';
  } else if (state.patioDoorOpen) {
    wellnessEn = 'Patio Open · Fresh Airflow';
    wellnessZh = '趟門開啟 · 自然通風';
  } else if (state.workoutSessionLogged) {
    wellnessEn = 'Training Complete · Cool';
    wellnessZh = '今日已訓練 · 舒爽恆溫';
  } else if (state.wellnessMirrorMode === 2) {
    wellnessEn = 'Mirror Daylight 5200K · Ready';
    wellnessZh = '感應鏡日光 5200K · 就緒';
  } else if (state.wellnessMirrorMode === 1) {
    wellnessEn = 'Mirror Warm 3000K · Ready';
    wellnessZh = '感應鏡暖光 3000K · 就緒';
  }

  let loftEn = 'Dark Rest · Quiet';
  let loftZh = '柔暗安睡 · 靜謐';
  if (state.bedsideLampOn && state.loftBlindsOpen > 0.35) {
    loftEn = 'Warm Lamp · Blinds Open';
    loftZh = '床頭暖燈 · 百葉簾開';
  } else if (state.bedsideLampOn) {
    loftEn = 'Cozy Lamp · Blinds Drawn';
    loftZh = '床頭暖燈 · 百葉簾閉';
  } else if (state.loftBlindsOpen > 0.35) {
    loftEn = 'Daylight View · Restful';
    loftZh = '全景採光 · 舒眠恆溫';
  }

  let deckFeatureEn = 'Quiet Night Deck';
  let deckFeatureZh = '露台靜謐 · 燈光已關';
  if (state.terraceTubOn && state.stringLightsOn) {
    deckFeatureEn = 'Hinoki Tub · String Lights';
    deckFeatureZh = '檜木湯池 · 串燈暖亮';
  } else if (state.terraceTubOn) {
    deckFeatureEn = 'Hinoki Tub Steaming';
    deckFeatureZh = '檜木湯池 · 暖霧繚繞';
  } else if (state.stringLightsOn) {
    deckFeatureEn = 'Edison String Lights On';
    deckFeatureZh = '露台愛迪生燈串亮';
  } else if (state.gardenLightsOn) {
    deckFeatureEn = 'Bollard Uplights On';
    deckFeatureZh = '庭園矮燈亮 · 戶外露台';
  }

  let deckEn = deckFeatureEn;
  let deckZh = deckFeatureZh;
  if (state.weather.source === 'open-meteo') {
    const condEn = state.weather.conditionEn ?? 'Live HK';
    const condZh = state.weather.conditionZh ?? '香港即時';
    if (state.terraceTubOn || state.stringLightsOn || state.gardenLightsOn) {
      deckEn = `${condEn} · ${deckFeatureEn}`;
      deckZh = `${condZh} · ${deckFeatureZh}`;
    } else {
      deckEn = `${condEn} · Outdoor`;
      deckZh = `${condZh} · 戶外露台`;
    }
  }

  return {
    living: { statusTextEn: livingEn, statusTextZh: livingZh },
    study: { statusTextEn: studyEn, statusTextZh: studyZh },
    wellness: { statusTextEn: wellnessEn, statusTextZh: wellnessZh },
    loft: { statusTextEn: loftEn, statusTextZh: loftZh },
    deck: { statusTextEn: deckEn, statusTextZh: deckZh },
  };
}

function createInitialAreas(): Record<AreaId, AreaLiveState> {
  return {
    living: {
      id: 'living',
      tempC: 22.4,
      humidityPct: CABIN_AREAS_BY_ID.living.defaultHumidityPct,
      lightOn: true,
      statusTextEn: 'Hearth Roaring · Cozy Warmth',
      statusTextZh: '壁爐旺火 · 溫暖舒適',
    },
    study: {
      id: 'study',
      tempC: CABIN_AREAS_BY_ID.study.defaultTempC,
      humidityPct: CABIN_AREAS_BY_ID.study.defaultHumidityPct,
      lightOn: true,
      statusTextEn: 'Task Lamp On · Focus Ready',
      statusTextZh: '書檯燈亮 · 專注工作',
    },
    wellness: {
      id: 'wellness',
      tempC: CABIN_AREAS_BY_ID.wellness.defaultTempC,
      humidityPct: CABIN_AREAS_BY_ID.wellness.defaultHumidityPct,
      lightOn: true,
      statusTextEn: 'Mirror Warm 3000K · Ready',
      statusTextZh: '感應鏡暖光 3000K · 就緒',
    },
    loft: {
      id: 'loft',
      tempC: CABIN_AREAS_BY_ID.loft.defaultTempC,
      humidityPct: CABIN_AREAS_BY_ID.loft.defaultHumidityPct,
      lightOn: true,
      statusTextEn: 'Warm Lamp · Blinds Open',
      statusTextZh: '床頭暖燈 · 百葉簾開',
    },
    deck: {
      id: 'deck',
      tempC: 18.0,
      humidityPct: 58,
      lightOn: true,
      statusTextEn: 'Hinoki Tub · String Lights',
      statusTextZh: '檜木湯池 · 串燈暖亮',
    },
  };
}

function computeInitialPlayerYaw(): number {
  const [px, , pz] = CAMERA_PRESETS.interiorSpawn.spawnPosition;
  const [tx, , tz] = CAMERA_PRESETS.interiorSpawn.spawnTarget;
  return Math.atan2(tx - px, tz - pz);
}

function createInitialState(): CabinState {
  const spawnPos = CAMERA_PRESETS.interiorSpawn.spawnPosition;
  return {
    season: 'autumn',
    seasonValue: 2,
    targetSeasonValue: 2,
    seasonAutoSynced: false,
    timeOfDay: 'night',
    dayFactor: 0,
    timePhase: DEFAULT_TIME_PHASE,
    weather: {
      source: 'fallback',
      locationEn: 'Hong Kong',
      locationZh: '香港',
      tempC: 18.0,
      humidityPct: 58,
      weatherCode: 2,
      isDay: false,
      fetchedAt: null,
      conditionEn: 'Crisp Dusk',
      conditionZh: '微涼夜色',
      iconKey: 'partly-cloudy-night',
    },

    viewMode: 'isometric',
    activeAreaId: null,
    openCardAreaId: null,
    focusedProp: null,
    nearbyProp: null,
    lang: 'zh',
    qualityMode: resolveInitialQualityMode(),
    cameraPerspective: 'third',
    audioEnabled: false,
    audioMuted: true,
    reducedMotion: detectReducedMotion(),
    portalModalProp: null,
    inspectingProp: null,
    cinemaTourActive: false,
    discoveredProps: loadDiscoveredProps(),

    activePoiId: null,
    hoveredPoiId: null,
    roofCutaway: false,
    vendingDrinkIndex: 0,
    activeOmikujiIndex: null,

    frontDoorOpen: false,
    patioDoorOpen: false,
    fireplaceOn: true,
    hearthStage: 2,
    hearthIntensity: 1.0,
    chimneySmokeIntensity: 0.9,
    mainLightDimmer: 0.88,
    vinylPlaying: false,
    vinylMood: 'hearth',
    deskLampOn: true,
    loftBlindsOpen: 0.78,
    bedsideLampOn: true,
    gardenLightsOn: true,
    pillTakenToday: false,
    workoutSessionLogged: false,
    atriumPendantOn: true,
    espressoBrewing: false,
    espressoBrewProgress: 0,
    espressoCupReady: false,
    espressoSteamLevel: 0,
    clockSmoothSweep: true,
    terraceTubOn: true,
    wellnessMirrorMode: 1,
    stringLightsOn: true,

    areas: createInitialAreas(),
    autoFly: resolveInitialAutoFly(),
    activeChapter: 'panorama',
    uiHidden: false,
    playerPos: [spawnPos[0], spawnPos[1], spawnPos[2]],
    playerYaw: computeInitialPlayerYaw(),
  };
}

function nextDimmerStep(current: number): number {
  let closestIdx = 0;
  let closestDist = Infinity;
  for (let i = 0; i < DIMMER_CYCLE_STEPS.length; i++) {
    const d = Math.abs(current - DIMMER_CYCLE_STEPS[i]!);
    if (d < closestDist) {
      closestDist = d;
      closestIdx = i;
    }
  }
  return DIMMER_CYCLE_STEPS[(closestIdx + 1) % DIMMER_CYCLE_STEPS.length]!;
}

function toBoolean(value: boolean | number): boolean {
  return typeof value === 'boolean' ? value : value > 0.5;
}

function normalizeInitialState(overrides?: Partial<CabinState>): CabinState {
  const base = createInitialState();
  if (!overrides) return base;

  const merged: CabinState = {
    ...base,
    ...overrides,
    areas: overrides.areas ? { ...base.areas, ...overrides.areas } : base.areas,
    weather: overrides.weather ? { ...base.weather, ...overrides.weather } : base.weather,
  };

  if (overrides.hearthStage !== undefined) {
    merged.hearthStage = normalizeHearthStage(overrides.hearthStage);
    merged.fireplaceOn = merged.hearthStage > 0;
    if (overrides.hearthIntensity === undefined) {
      merged.hearthIntensity = getHearthTargetIntensity(merged.hearthStage);
    }
  } else if (overrides.fireplaceOn !== undefined) {
    merged.fireplaceOn = Boolean(overrides.fireplaceOn);
    merged.hearthStage = merged.fireplaceOn ? 2 : 0;
    if (overrides.hearthIntensity === undefined) {
      merged.hearthIntensity = getHearthTargetIntensity(merged.hearthStage);
    }
  }

  if (overrides.qualityMode !== undefined) {
    merged.qualityMode =
      normalizeQualityMode(overrides.qualityMode) ?? base.qualityMode;
  }
  if (overrides.timePhase !== undefined) {
    merged.timePhase = wrapTimePhase(overrides.timePhase);
    const atm = evaluateTimePhaseAtmosphere(merged.timePhase);
    if (overrides.dayFactor === undefined) {
      merged.dayFactor = atm.dayFactor;
    }
    if (overrides.timeOfDay === undefined) {
      merged.timeOfDay = atm.dayFactor >= 0.5 ? 'day' : 'night';
    }
  } else if (overrides.timeOfDay !== undefined) {
    merged.timePhase =
      overrides.timeOfDay === 'day' ? TIME_PHASE_MORNING : TIME_PHASE_BLUE_HOUR;
  } else {
    merged.timePhase = wrapTimePhase(merged.timePhase);
  }
  merged.autoFly = Boolean(merged.autoFly);
  merged.activeChapter =
    normalizeCinemaChapterId(merged.activeChapter) ?? base.activeChapter;
  merged.uiHidden = Boolean(merged.uiHidden);
  merged.activePoiId = isSanctuaryPoiId(merged.activePoiId)
    ? merged.activePoiId
    : null;
  merged.hoveredPoiId = isSanctuaryPoiId(merged.hoveredPoiId)
    ? merged.hoveredPoiId
    : null;
  merged.roofCutaway = Boolean(merged.roofCutaway);
  merged.audioMuted = Boolean(merged.audioMuted);
  merged.vendingDrinkIndex = normalizeDrinkIndex(merged.vendingDrinkIndex);
  merged.activeOmikujiIndex = normalizeOmikujiIndex(merged.activeOmikujiIndex);
  merged.vinylMood = normalizeVinylMood(merged.vinylMood);
  merged.wellnessMirrorMode = normalizeMirrorHaloMode(merged.wellnessMirrorMode);
  merged.espressoBrewProgress = clamp(merged.espressoBrewProgress, 0, 1);
  merged.espressoSteamLevel = clamp(merged.espressoSteamLevel, 0, 1);
  merged.discoveredProps = sanitizeDiscoveredProps(merged.discoveredProps);
  return merged;
}

export function createCabinStore(initialOverrides?: Partial<CabinState>): CabinStore {
  const listeners = new Set<CabinListener>();

  const applyLightFlagsAndStatuses = (base: CabinState): CabinState => {
    const statuses = computeStatusBadges(base);
    const livingLight =
      base.fireplaceOn || base.mainLightDimmer > 0.05 || base.atriumPendantOn;
    const studyLight = base.deskLampOn || base.mainLightDimmer > 0.1;
    const wellnessLight =
      base.wellnessMirrorMode > 0 || base.mainLightDimmer > 0.08;
    const loftLight = base.bedsideLampOn || base.mainLightDimmer > 0.15;
    const deckLight =
      base.gardenLightsOn || base.stringLightsOn || base.terraceTubOn;

    return {
      ...base,
      areas: {
        living: {
          ...base.areas.living,
          lightOn: livingLight,
          ...statuses.living,
        },
        study: {
          ...base.areas.study,
          lightOn: studyLight,
          ...statuses.study,
        },
        wellness: {
          ...base.areas.wellness,
          lightOn: wellnessLight,
          ...statuses.wellness,
        },
        loft: {
          ...base.areas.loft,
          lightOn: loftLight,
          ...statuses.loft,
        },
        deck: {
          ...base.areas.deck,
          lightOn: deckLight,
          ...statuses.deck,
        },
      },
    };
  };

  let state: CabinState = applyLightFlagsAndStatuses(
    normalizeInitialState(initialOverrides),
  );

  // Internal simulation timing & unrounded accumulators (prevents 60fps rounding stall).
  let elapsedSimTime = 0;
  let cutawayFactor = state.roofCutaway || state.viewMode === 'cutaway' ? 1 : 0;
  let seasonManuallyOverridden = false;
  let lastNotifiedSnapshot = state;
  let notifyAccumulator = 0;
  const simAreas: Record<AreaId, { tempC: number; humidityPct: number }> = {
    living: { tempC: state.areas.living.tempC, humidityPct: state.areas.living.humidityPct },
    study: { tempC: state.areas.study.tempC, humidityPct: state.areas.study.humidityPct },
    wellness: { tempC: state.areas.wellness.tempC, humidityPct: state.areas.wellness.humidityPct },
    loft: { tempC: state.areas.loft.tempC, humidityPct: state.areas.loft.humidityPct },
    deck: { tempC: state.areas.deck.tempC, humidityPct: state.areas.deck.humidityPct },
  };

  const emitImmediate = (): void => {
    lastNotifiedSnapshot = state;
    notifyAccumulator = 0;
    for (const listener of Array.from(listeners)) {
      listener(state);
    }
  };

  const setState = (updater: CabinStateUpdater): void => {
    const patch = typeof updater === 'function' ? updater(state) : updater;
    if (!patch || Object.keys(patch).length === 0) return;

    const merged: CabinState = {
      ...state,
      ...patch,
      areas: patch.areas ? { ...state.areas, ...patch.areas } : state.areas,
      weather: patch.weather ? { ...state.weather, ...patch.weather } : state.weather,
    };

    // Keep vinylPlaying and audioEnabled synchronized unless caller specified both explicitly.
    const hasAudio = Object.prototype.hasOwnProperty.call(patch, 'audioEnabled');
    const hasVinyl = Object.prototype.hasOwnProperty.call(patch, 'vinylPlaying');
    if (hasAudio && !hasVinyl) {
      merged.vinylPlaying = merged.audioEnabled;
    } else if (hasVinyl && !hasAudio) {
      merged.audioEnabled = merged.vinylPlaying;
    }

    // Keep hearthStage and fireplaceOn strictly synchronized (fireplaceOn === hearthStage > 0).
    const hasHearthStage = Object.prototype.hasOwnProperty.call(patch, 'hearthStage');
    const hasFireplaceOn = Object.prototype.hasOwnProperty.call(patch, 'fireplaceOn');
    if (hasHearthStage) {
      const normalizedStage = normalizeHearthStage(merged.hearthStage);
      merged.hearthStage = normalizedStage;
      merged.fireplaceOn = normalizedStage > 0;
    } else if (hasFireplaceOn) {
      const nextOn = Boolean(merged.fireplaceOn);
      merged.fireplaceOn = nextOn;
      merged.hearthStage = nextOn ? (state.hearthStage > 0 ? state.hearthStage : 2) : 0;
    }

    if (Object.prototype.hasOwnProperty.call(patch, 'qualityMode')) {
      merged.qualityMode =
        normalizeQualityMode(merged.qualityMode) ?? state.qualityMode;
    }
    const hasTimePhase = Object.prototype.hasOwnProperty.call(patch, 'timePhase');
    const hasTimeOfDay = Object.prototype.hasOwnProperty.call(patch, 'timeOfDay');
    const hasDayFactor = Object.prototype.hasOwnProperty.call(patch, 'dayFactor');
    if (hasTimePhase) {
      merged.timePhase = wrapTimePhase(merged.timePhase);
      const atm = evaluateTimePhaseAtmosphere(merged.timePhase);
      if (!hasDayFactor) {
        merged.dayFactor = atm.dayFactor;
      }
      if (!hasTimeOfDay) {
        merged.timeOfDay = atm.dayFactor >= 0.5 ? 'day' : 'night';
      }
    } else if (hasTimeOfDay) {
      merged.timePhase =
        merged.timeOfDay === 'day' ? TIME_PHASE_MORNING : TIME_PHASE_BLUE_HOUR;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'autoFly')) {
      merged.autoFly = Boolean(merged.autoFly);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'activeChapter')) {
      merged.activeChapter =
        normalizeCinemaChapterId(merged.activeChapter) ?? state.activeChapter;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'uiHidden')) {
      merged.uiHidden = Boolean(merged.uiHidden);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'activePoiId')) {
      merged.activePoiId = isSanctuaryPoiId(merged.activePoiId)
        ? merged.activePoiId
        : null;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'hoveredPoiId')) {
      merged.hoveredPoiId = isSanctuaryPoiId(merged.hoveredPoiId)
        ? merged.hoveredPoiId
        : null;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'roofCutaway')) {
      merged.roofCutaway = Boolean(merged.roofCutaway);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'audioMuted')) {
      merged.audioMuted = Boolean(merged.audioMuted);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'vendingDrinkIndex')) {
      merged.vendingDrinkIndex = normalizeDrinkIndex(merged.vendingDrinkIndex);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'activeOmikujiIndex')) {
      merged.activeOmikujiIndex = normalizeOmikujiIndex(merged.activeOmikujiIndex);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'vinylMood')) {
      merged.vinylMood = normalizeVinylMood(merged.vinylMood);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'wellnessMirrorMode')) {
      merged.wellnessMirrorMode = normalizeMirrorHaloMode(merged.wellnessMirrorMode);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'espressoBrewProgress')) {
      merged.espressoBrewProgress = clamp(merged.espressoBrewProgress, 0, 1);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'espressoSteamLevel')) {
      merged.espressoSteamLevel = clamp(merged.espressoSteamLevel, 0, 1);
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'discoveredProps')) {
      merged.discoveredProps = sanitizeDiscoveredProps(merged.discoveredProps);
    }

    // Keep targetSeasonValue synced if season is overwritten via generic setState.
    if (
      Object.prototype.hasOwnProperty.call(patch, 'season') &&
      !Object.prototype.hasOwnProperty.call(patch, 'targetSeasonValue')
    ) {
      merged.targetSeasonValue = SEASON_INDEX_BY_NAME[merged.season];
      if (!Object.prototype.hasOwnProperty.call(patch, 'seasonAutoSynced')) {
        seasonManuallyOverridden = true;
      }
    }
    if (patch.seasonAutoSynced === true) {
      seasonManuallyOverridden = false;
    }

    // Keep unrounded simulation accumulators aligned with explicit area patches.
    if (patch.areas) {
      for (const id of ['living', 'study', 'wellness', 'loft', 'deck'] as const) {
        if (patch.areas[id]) {
          simAreas[id].tempC = merged.areas[id].tempC;
          simAreas[id].humidityPct = merged.areas[id].humidityPct;
        }
      }
    }

    state = applyLightFlagsAndStatuses(merged);
    emitImmediate();
  };

  const setSeason = (season: SeasonName, opts?: { autoSynced?: boolean }): void => {
    const autoSynced = opts?.autoSynced ?? false;
    seasonManuallyOverridden = !autoSynced;
    setState({
      season,
      targetSeasonValue: SEASON_INDEX_BY_NAME[season],
      seasonAutoSynced: autoSynced,
    });
  };

  const setSeasonContinuous = (value: number): void => {
    seasonManuallyOverridden = true;
    const normalized = Number.isFinite(value)
      ? value >= 0 && value <= 4
        ? value
        : wrapSeasonValue(value)
      : 2;
    setState({
      seasonValue: normalized,
      targetSeasonValue: normalized,
      season: seasonFromValue(normalized),
      seasonAutoSynced: false,
    });
  };

  const setTimeOfDay = (timeOfDay: TimeOfDay): void => {
    setState({
      timeOfDay,
      timePhase: timeOfDay === 'day' ? TIME_PHASE_MORNING : TIME_PHASE_BLUE_HOUR,
    });
  };

  const setTimePhase = (phase: number): void => {
    const wrapped = wrapTimePhase(phase);
    const atm = evaluateTimePhaseAtmosphere(wrapped);
    setState({
      timePhase: wrapped,
      dayFactor: atm.dayFactor,
      timeOfDay: atm.dayFactor >= 0.5 ? 'day' : 'night',
    });
  };

  const toggleTimeOfDay = (): void => {
    const nextPhase =
      state.timeOfDay === 'day' ? TIME_PHASE_BLUE_HOUR : TIME_PHASE_MORNING;
    setTimePhase(nextPhase);
  };

  const setQualityMode = (mode: QualityMode): void => {
    const next: QualityMode = normalizeQualityMode(mode) ?? 'ultra';
    saveQualityMode(next);
    if (state.qualityMode === next) return;
    setState({ qualityMode: next });
  };

  const setCameraPerspective = (perspective: CameraPerspective): void => {
    const next: CameraPerspective = perspective === 'first' ? 'first' : 'third';
    if (state.cameraPerspective === next) return;
    setState({ cameraPerspective: next });
  };

  const setViewMode = (viewMode: ViewMode, areaId?: AreaId | null): void => {
    const resolvedInteriorArea =
      areaId ??
      state.activeAreaId ??
      resolveAreaAtPoint(
        state.playerPos[0],
        state.playerPos[1],
        state.playerPos[2],
      );

    if (viewMode === 'interior') {
      setState({
        viewMode,
        activeAreaId: resolvedInteriorArea,
        openCardAreaId: areaId ?? null,
      });
      return;
    }

    setState({
      viewMode,
      activeAreaId: areaId !== undefined ? areaId : null,
      nearbyProp: null,
    });
  };

  const markPropDiscovered = (prop: PropNodeName): void => {
    if (!isValidPropNodeName(prop)) return;
    if (state.discoveredProps.includes(prop)) return;
    const nextDiscovered: PropNodeName[] = [...state.discoveredProps, prop];
    saveDiscoveredProps(nextDiscovered);
    setState({ discoveredProps: nextDiscovered });
  };

  const resetDiscoveredProps = (): void => {
    saveDiscoveredProps([]);
    setState({ discoveredProps: [] });
  };

  const setHearthStage = (stage: HearthStage): void => {
    const normalized = normalizeHearthStage(stage);
    setState({
      hearthStage: normalized,
      fireplaceOn: normalized > 0,
    });
    markPropDiscovered('Prop_Fireplace');
  };

  const cycleHearthStage = (): HearthStage => {
    const nextStage: HearthStage =
      state.hearthStage === 2 ? 1 : state.hearthStage === 1 ? 0 : 2;
    setHearthStage(nextStage);
    return nextStage;
  };

  const setActivePoi = (poiId: SanctuaryPoiId | null): void => {
    const next = poiId !== null && isSanctuaryPoiId(poiId) ? poiId : null;
    if (state.activePoiId === next) return;
    setState({ activePoiId: next });
  };

  const setHoveredPoi = (poiId: SanctuaryPoiId | null): void => {
    const next = poiId !== null && isSanctuaryPoiId(poiId) ? poiId : null;
    if (state.hoveredPoiId === next) return;
    setState({ hoveredPoiId: next });
  };

  const setRoofCutaway = (enabled: boolean): void => {
    const next = Boolean(enabled);
    if (state.roofCutaway === next) return;
    setState({ roofCutaway: next });
  };

  const toggleRoofCutaway = (): void => {
    setRoofCutaway(!state.roofCutaway);
  };

  const setAudioMuted = (muted: boolean): void => {
    const next = Boolean(muted);
    if (state.audioMuted === next) return;
    setState({ audioMuted: next });
  };

  const toggleAudioMuted = (): boolean => {
    const next = !state.audioMuted;
    setAudioMuted(next);
    return next;
  };

  const cycleVendingDrink = (step = 1): number => {
    const delta = Number.isFinite(step) ? Math.trunc(step) : 1;
    const nextIndex = normalizeDrinkIndex(state.vendingDrinkIndex + (delta === 0 ? 1 : delta));
    setState({ vendingDrinkIndex: nextIndex });
    return nextIndex;
  };

  const drawOmikuji = (preferredIndex?: number): number => {
    const count = OMIKUJI_FORTUNES.length;
    if (count <= 0) {
      setState({ activeOmikujiIndex: null });
      return 0;
    }
    let nextIndex: number;
    if (preferredIndex !== undefined && Number.isFinite(preferredIndex)) {
      nextIndex = normalizeOmikujiIndex(preferredIndex) ?? 0;
    } else if (count === 1) {
      nextIndex = 0;
    } else {
      const candidate = Math.floor(Math.random() * count);
      nextIndex =
        state.activeOmikujiIndex !== null && candidate === state.activeOmikujiIndex
          ? (candidate + 1) % count
          : candidate;
    }
    setState({ activeOmikujiIndex: nextIndex });
    return nextIndex;
  };

  const setVinylMood = (mood: VinylMood): void => {
    setState({ vinylMood: normalizeVinylMood(mood) });
    markPropDiscovered('Prop_Vinyl_Player');
  };

  const setInspectingProp = (prop: PropNodeName | null): void => {
    const nextProp = prop !== null && isValidPropNodeName(prop) ? prop : null;
    setState({ inspectingProp: nextProp });
  };

  const setCinemaTourActive = (active: boolean): void => {
    setState({ cinemaTourActive: Boolean(active) });
  };

  const setAutoFly = (enabled: boolean): void => {
    const next = Boolean(enabled);
    if (state.autoFly === next) return;
    setState({ autoFly: next });
  };

  const setActiveChapter = (chapter: CinemaChapterId): void => {
    const next = normalizeCinemaChapterId(chapter) ?? 'panorama';
    if (state.activeChapter === next) return;
    setState({ activeChapter: next });
  };

  const setUiHidden = (hidden: boolean): void => {
    const next = Boolean(hidden);
    if (state.uiHidden === next) return;
    setState({ uiHidden: next });
  };

  const toggleProp = (prop: PropNodeName): void => {
    switch (prop) {
      case 'Prop_Front_Door':
        setState({ frontDoorOpen: !state.frontDoorOpen, focusedProp: prop });
        markPropDiscovered(prop);
        return;
      case 'Prop_Patio_Door':
        setState({ patioDoorOpen: !state.patioDoorOpen, focusedProp: prop });
        markPropDiscovered(prop);
        return;
      case 'Prop_Fireplace': {
        const nextStage: HearthStage =
          state.hearthStage === 2 ? 1 : state.hearthStage === 1 ? 0 : 2;
        setState({
          hearthStage: nextStage,
          fireplaceOn: nextStage > 0,
          focusedProp: prop,
        });
        markPropDiscovered(prop);
        return;
      }
      case 'Prop_Main_Dimmer':
        setState({
          mainLightDimmer: nextDimmerStep(state.mainLightDimmer),
          focusedProp: prop,
        });
        markPropDiscovered(prop);
        return;
      case 'Prop_Vinyl_Player': {
        const nextAudio = !state.vinylPlaying;
        setState({
          vinylPlaying: nextAudio,
          audioEnabled: nextAudio,
          focusedProp: prop,
        });
        markPropDiscovered(prop);
        return;
      }
      case 'Prop_Study_PC':
        setState({
          portalModalProp: state.portalModalProp === prop ? null : prop,
          focusedProp: prop,
        });
        markPropDiscovered(prop);
        return;
      case 'Prop_Desk_Lamp':
        setState({ deskLampOn: !state.deskLampOn, focusedProp: prop });
        markPropDiscovered(prop);
        return;
      case 'Prop_Loft_Blinds':
        setState({
          loftBlindsOpen: state.loftBlindsOpen > 0.2 ? 0 : 1,
          focusedProp: prop,
        });
        markPropDiscovered(prop);
        return;
      case 'Prop_Bedside_Lamp':
        setState({ bedsideLampOn: !state.bedsideLampOn, focusedProp: prop });
        markPropDiscovered(prop);
        return;
      case 'Prop_Pill_Box':
        setState({
          portalModalProp: state.portalModalProp === prop ? null : prop,
          focusedProp: prop,
        });
        markPropDiscovered(prop);
        return;
      case 'Prop_Dumbbells':
        setState({
          portalModalProp: state.portalModalProp === prop ? null : prop,
          focusedProp: prop,
        });
        markPropDiscovered(prop);
        return;
      case 'Prop_Garden_Lights':
        setState({ gardenLightsOn: !state.gardenLightsOn, focusedProp: prop });
        markPropDiscovered(prop);
        return;
      case 'Prop_Weather_Station':
        setState({
          openCardAreaId: state.openCardAreaId === 'deck' ? null : 'deck',
          focusedProp: prop,
        });
        markPropDiscovered(prop);
        return;
      case 'Prop_Atrium_Pendant':
        setState({ atriumPendantOn: !state.atriumPendantOn, focusedProp: prop });
        markPropDiscovered(prop);
        return;
      case 'Prop_Espresso_Bar':
        setState({
          espressoBrewing: true,
          espressoBrewProgress: 0,
          espressoCupReady: false,
          espressoSteamLevel: 0.4,
          focusedProp: prop,
        });
        markPropDiscovered(prop);
        return;
      case 'Prop_Wall_Clock':
        setState({ clockSmoothSweep: !state.clockSmoothSweep, focusedProp: prop });
        markPropDiscovered(prop);
        return;
      case 'Prop_Terrace_Tub':
        setState({ terraceTubOn: !state.terraceTubOn, focusedProp: prop });
        markPropDiscovered(prop);
        return;
      case 'Prop_Wellness_Mirror': {
        const nextMode: MirrorHaloMode =
          state.wellnessMirrorMode === 1
            ? 2
            : state.wellnessMirrorMode === 2
              ? 0
              : 1;
        setState({ wellnessMirrorMode: nextMode, focusedProp: prop });
        markPropDiscovered(prop);
        return;
      }
      case 'Prop_String_Lights':
        setState({ stringLightsOn: !state.stringLightsOn, focusedProp: prop });
        markPropDiscovered(prop);
        return;
      default: {
        const exhaustive: never = prop;
        return exhaustive;
      }
    }
  };

  const setPropValue = (prop: PropNodeName, value: boolean | number): void => {
    switch (prop) {
      case 'Prop_Front_Door':
        setState({ frontDoorOpen: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      case 'Prop_Patio_Door':
        setState({ patioDoorOpen: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      case 'Prop_Fireplace': {
        const nextStage: HearthStage =
          typeof value === 'boolean'
            ? value
              ? 2
              : 0
            : normalizeHearthStage(value);
        setState({ hearthStage: nextStage, fireplaceOn: nextStage > 0 });
        markPropDiscovered(prop);
        return;
      }
      case 'Prop_Main_Dimmer': {
        const nextDimmer =
          typeof value === 'boolean' ? (value ? 0.88 : 0) : clamp(value, 0, 1);
        setState({ mainLightDimmer: nextDimmer });
        markPropDiscovered(prop);
        return;
      }
      case 'Prop_Vinyl_Player': {
        const nextAudio = toBoolean(value);
        setState({ vinylPlaying: nextAudio, audioEnabled: nextAudio });
        markPropDiscovered(prop);
        return;
      }
      case 'Prop_Study_PC':
        setState({ portalModalProp: toBoolean(value) ? prop : null });
        markPropDiscovered(prop);
        return;
      case 'Prop_Desk_Lamp':
        setState({ deskLampOn: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      case 'Prop_Loft_Blinds': {
        const nextBlinds =
          typeof value === 'boolean' ? (value ? 1 : 0) : clamp(value, 0, 1);
        setState({ loftBlindsOpen: nextBlinds });
        markPropDiscovered(prop);
        return;
      }
      case 'Prop_Bedside_Lamp':
        setState({ bedsideLampOn: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      case 'Prop_Pill_Box':
        setState({ pillTakenToday: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      case 'Prop_Dumbbells':
        setState({ workoutSessionLogged: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      case 'Prop_Garden_Lights':
        setState({ gardenLightsOn: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      case 'Prop_Weather_Station':
        setState({
          openCardAreaId: toBoolean(value)
            ? 'deck'
            : state.openCardAreaId === 'deck'
              ? null
              : state.openCardAreaId,
        });
        markPropDiscovered(prop);
        return;
      case 'Prop_Atrium_Pendant':
        setState({ atriumPendantOn: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      case 'Prop_Espresso_Bar':
        if (toBoolean(value)) {
          setState({
            espressoBrewing: true,
            espressoBrewProgress: 0,
            espressoCupReady: false,
            espressoSteamLevel: 0.4,
          });
        } else {
          setState({
            espressoBrewing: false,
            espressoBrewProgress: 0,
            espressoCupReady: false,
            espressoSteamLevel: 0,
          });
        }
        markPropDiscovered(prop);
        return;
      case 'Prop_Wall_Clock':
        setState({ clockSmoothSweep: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      case 'Prop_Terrace_Tub':
        setState({ terraceTubOn: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      case 'Prop_Wellness_Mirror': {
        const nextMode: MirrorHaloMode =
          typeof value === 'boolean'
            ? value
              ? 1
              : 0
            : normalizeMirrorHaloMode(value);
        setState({ wellnessMirrorMode: nextMode });
        markPropDiscovered(prop);
        return;
      }
      case 'Prop_String_Lights':
        setState({ stringLightsOn: toBoolean(value) });
        markPropDiscovered(prop);
        return;
      default: {
        const exhaustive: never = prop;
        return exhaustive;
      }
    }
  };

  const stepSimulation = (dt: number): void => {
    const safeDt = Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 0;
    if (safeDt <= 0) return;

    elapsedSimTime += safeDt;

    // 1. Cyclic shortest-arc interpolation for seasonValue -> targetSeasonValue (mod 4)
    let nextSeasonValue = state.seasonValue;
    const seasonDelta = shortestCyclicDelta(
      state.seasonValue,
      state.targetSeasonValue,
      4,
    );
    if (Math.abs(seasonDelta) > 1e-4) {
      const rate = state.reducedMotion ? 36 : 5.0;
      const step = seasonDelta * (1 - Math.exp(-rate * safeDt));
      if (Math.abs(seasonDelta - step) < 1e-4) {
        nextSeasonValue =
          state.targetSeasonValue === 4 ? 4 : wrapSeasonValue(state.targetSeasonValue);
      } else {
        nextSeasonValue = wrapSeasonValue(state.seasonValue + step);
      }
    } else if (state.targetSeasonValue !== 4) {
      nextSeasonValue = wrapSeasonValue(state.targetSeasonValue);
    }

    const weights = computeSeasonWeights(nextSeasonValue);

    // 2. Smooth damping for dayFactor, hearthIntensity, chimneySmokeIntensity, cutawayFactor
    const targetDayFactor = evaluateTimePhaseAtmosphere(state.timePhase).dayFactor;
    const nextDayFactor = dampScalar(
      state.dayFactor,
      targetDayFactor,
      3.6,
      safeDt,
      state.reducedMotion,
    );

    const targetHearth = getHearthTargetIntensity(state.hearthStage);
    const nextHearth = dampScalar(
      state.hearthIntensity,
      targetHearth,
      4.2,
      safeDt,
      state.reducedMotion,
    );

    const targetSmoke = computeSmokeTarget(state.hearthStage, weights);
    const nextSmoke = dampScalar(
      state.chimneySmokeIntensity,
      targetSmoke,
      1.6,
      safeDt,
      state.reducedMotion,
    );

    const targetCutaway =
      state.roofCutaway || state.viewMode === 'cutaway' ? 1 : 0;
    cutawayFactor = dampScalar(
      cutawayFactor,
      targetCutaway,
      5.5,
      safeDt,
      state.reducedMotion,
    );

    // 2b. Espresso brewing progression (~5.5s brew) & gentle 45s cup steam decay toward 0.25
    let nextEspressoBrewing = state.espressoBrewing;
    let nextEspressoBrewProgress = clamp(state.espressoBrewProgress, 0, 1);
    let nextEspressoCupReady = state.espressoCupReady;
    let nextEspressoSteamLevel = clamp(state.espressoSteamLevel, 0, 1);

    if (nextEspressoBrewing) {
      nextEspressoBrewProgress = clamp(
        nextEspressoBrewProgress + safeDt / ESPRESSO_BREW_DURATION_S,
        0,
        1,
      );
      if (nextEspressoBrewProgress >= 1) {
        nextEspressoBrewing = false;
        nextEspressoBrewProgress = 1;
        nextEspressoCupReady = true;
        nextEspressoSteamLevel = 1.0;
      } else {
        nextEspressoSteamLevel = clamp(
          Math.max(nextEspressoSteamLevel, 0.4 + nextEspressoBrewProgress * 0.55),
          0,
          1,
        );
      }
    } else if (nextEspressoCupReady) {
      nextEspressoSteamLevel = dampScalar(
        nextEspressoSteamLevel,
        ESPRESSO_WARM_STEAM_FLOOR,
        1 / ESPRESSO_STEAM_DECAY_TAU_S,
        safeDt,
        false,
      );
    }

    // 3. Outdoor ambient temp & humidity (seasonal baseline blended with HK Open-Meteo)
    const seasonalOutdoor = computeOutdoorBaseline(weights, nextDayFactor);
    let targetDeckTemp = seasonalOutdoor.tempC;
    let targetDeckHumidity = seasonalOutdoor.humidityPct;

    if (state.weather.source === 'open-meteo') {
      const calendarSeason = getCalendarSeasonName();
      const calendarWeight = weights[calendarSeason];
      const liveBlend = state.seasonAutoSynced
        ? 1.0
        : !seasonManuallyOverridden
          ? 1.0
          : 0.45 * calendarWeight;
      targetDeckTemp =
        seasonalOutdoor.tempC +
        (state.weather.tempC - seasonalOutdoor.tempC) * liveBlend;
      targetDeckHumidity =
        seasonalOutdoor.humidityPct +
        (state.weather.humidityPct - seasonalOutdoor.humidityPct) * liveBlend;
    }

    if (state.terraceTubOn) {
      targetDeckTemp += 0.5;
      targetDeckHumidity = clamp(targetDeckHumidity + 2.0, 30, 96);
    }

    simAreas.deck.tempC = dampScalar(
      simAreas.deck.tempC,
      targetDeckTemp,
      0.85,
      safeDt,
      state.reducedMotion,
    );
    simAreas.deck.humidityPct = dampScalar(
      simAreas.deck.humidityPct,
      targetDeckHumidity,
      0.85,
      safeDt,
      state.reducedMotion,
    );

    // 4. Physical room telemetry linkage
    // Living Room: 22.4°C / 52% when hearth lit; cools smoothly to 16.8°C (winter) / 19.5°C (autumn)
    const livingOffTemp =
      20.4 * weights.spring +
      23.6 * weights.summer +
      19.5 * weights.autumn +
      16.8 * weights.winter +
      (state.frontDoorOpen ? -0.5 : 0);
    const livingOnTemp = 22.4 + (state.frontDoorOpen ? -0.4 : 0);
    const targetLivingTemp =
      livingOffTemp + (livingOnTemp - livingOffTemp) * nextHearth;

    const livingOffHumidity =
      56 * weights.spring +
      58 * weights.summer +
      55 * weights.autumn +
      49 * weights.winter +
      (state.frontDoorOpen ? (simAreas.deck.humidityPct - 54) * 0.12 : 0);
    const targetLivingHumidity = clamp(
      livingOffHumidity + (52 - livingOffHumidity) * nextHearth,
      36,
      78,
    );

    simAreas.living.tempC = dampScalar(
      simAreas.living.tempC,
      targetLivingTemp,
      0.45,
      safeDt,
      state.reducedMotion,
    );
    simAreas.living.humidityPct = dampScalar(
      simAreas.living.humidityPct,
      targetLivingHumidity,
      0.45,
      safeDt,
      state.reducedMotion,
    );

    // Study & Workbench: workstation warmth + desk lamp + hearth spill
    const targetStudyTemp =
      20.8 * weights.spring +
      22.4 * weights.summer +
      20.8 * weights.autumn +
      19.2 * weights.winter +
      (state.deskLampOn ? 0.35 : 0) +
      nextHearth * 0.35;
    const targetStudyHumidity = clamp(
      48 +
        (3 * weights.spring + 4 * weights.summer - 4 * weights.winter) -
        (state.deskLampOn ? 1 : 0),
      35,
      70,
    );
    simAreas.study.tempC = dampScalar(
      simAreas.study.tempC,
      targetStudyTemp,
      0.55,
      safeDt,
      state.reducedMotion,
    );
    simAreas.study.humidityPct = dampScalar(
      simAreas.study.humidityPct,
      targetStudyHumidity,
      0.55,
      safeDt,
      state.reducedMotion,
    );

    // Wellness Corner: sliding patio door couples room toward outdoor air
    const wellnessClosedTemp =
      19.4 * weights.spring +
      21.2 * weights.summer +
      19.0 * weights.autumn +
      17.6 * weights.winter +
      (state.workoutSessionLogged ? 0.4 : 0);
    const wellnessClosedHumidity = clamp(
      46 + 4 * weights.spring + 5 * weights.summer - 4 * weights.winter,
      34,
      72,
    );
    const patioCoupling = state.patioDoorOpen ? 0.42 : 0;
    const targetWellnessTemp =
      wellnessClosedTemp +
      (simAreas.deck.tempC - wellnessClosedTemp) * patioCoupling;
    const targetWellnessHumidity = clamp(
      wellnessClosedHumidity +
        (simAreas.deck.humidityPct - wellnessClosedHumidity) *
          (state.patioDoorOpen ? 0.45 : 0),
      30,
      90,
    );
    simAreas.wellness.tempC = dampScalar(
      simAreas.wellness.tempC,
      targetWellnessTemp,
      0.6,
      safeDt,
      state.reducedMotion,
    );
    simAreas.wellness.humidityPct = dampScalar(
      simAreas.wellness.humidityPct,
      targetWellnessHumidity,
      0.6,
      safeDt,
      state.reducedMotion,
    );

    // Loft Bedroom: loftBlindsOpen + bedsideLampOn + rising hearth heat
    const loftBaseTemp =
      19.8 * weights.spring +
      21.4 * weights.summer +
      19.8 * weights.autumn +
      18.2 * weights.winter;
    const blindsSolarGain = 1.3 * state.loftBlindsOpen * nextDayFactor;
    const blindsNightChill =
      -0.7 *
      state.loftBlindsOpen *
      (1 - nextDayFactor) *
      (weights.autumn + weights.winter);
    const targetLoftTemp =
      loftBaseTemp +
      blindsSolarGain +
      blindsNightChill +
      (state.bedsideLampOn ? 0.25 : 0) +
      nextHearth * 0.55;
    const targetLoftHumidity = clamp(
      54 +
        (4 * weights.spring + 5 * weights.summer - 5 * weights.winter) -
        (state.bedsideLampOn ? 1 : 0),
      36,
      74,
    );
    simAreas.loft.tempC = dampScalar(
      simAreas.loft.tempC,
      targetLoftTemp,
      0.5,
      safeDt,
      state.reducedMotion,
    );
    simAreas.loft.humidityPct = dampScalar(
      simAreas.loft.humidityPct,
      targetLoftHumidity,
      0.5,
      safeDt,
      state.reducedMotion,
    );

    const nextStateBase: CabinState = {
      ...state,
      seasonValue: nextSeasonValue,
      dayFactor: nextDayFactor,
      hearthIntensity: nextHearth,
      chimneySmokeIntensity: nextSmoke,
      espressoBrewing: nextEspressoBrewing,
      espressoBrewProgress: nextEspressoBrewProgress,
      espressoCupReady: nextEspressoCupReady,
      espressoSteamLevel: nextEspressoSteamLevel,
      areas: {
        living: {
          ...state.areas.living,
          tempC: roundTo1(simAreas.living.tempC),
          humidityPct: roundToInt(simAreas.living.humidityPct),
        },
        study: {
          ...state.areas.study,
          tempC: roundTo1(simAreas.study.tempC),
          humidityPct: roundToInt(simAreas.study.humidityPct),
        },
        wellness: {
          ...state.areas.wellness,
          tempC: roundTo1(simAreas.wellness.tempC),
          humidityPct: roundToInt(simAreas.wellness.humidityPct),
        },
        loft: {
          ...state.areas.loft,
          tempC: roundTo1(simAreas.loft.tempC),
          humidityPct: roundToInt(simAreas.loft.humidityPct),
        },
        deck: {
          ...state.areas.deck,
          tempC: roundTo1(simAreas.deck.tempC),
          humidityPct: roundToInt(simAreas.deck.humidityPct),
        },
      },
    };

    state = applyLightFlagsAndStatuses(nextStateBase);

    // Notify subscribers only when HUD-observable telemetry changed or at ~10Hz during active transitions.
    notifyAccumulator += safeDt;
    const prev = lastNotifiedSnapshot;
    const telemetryChanged =
      prev.areas.living.tempC !== state.areas.living.tempC ||
      prev.areas.living.humidityPct !== state.areas.living.humidityPct ||
      prev.areas.living.statusTextEn !== state.areas.living.statusTextEn ||
      prev.areas.loft.tempC !== state.areas.loft.tempC ||
      prev.areas.loft.humidityPct !== state.areas.loft.humidityPct ||
      prev.areas.study.tempC !== state.areas.study.tempC ||
      prev.areas.study.humidityPct !== state.areas.study.humidityPct ||
      prev.areas.wellness.tempC !== state.areas.wellness.tempC ||
      prev.areas.wellness.humidityPct !== state.areas.wellness.humidityPct ||
      prev.areas.wellness.statusTextEn !== state.areas.wellness.statusTextEn ||
      prev.areas.deck.tempC !== state.areas.deck.tempC ||
      prev.areas.deck.humidityPct !== state.areas.deck.humidityPct ||
      prev.areas.deck.statusTextEn !== state.areas.deck.statusTextEn ||
      prev.espressoBrewing !== state.espressoBrewing ||
      prev.espressoCupReady !== state.espressoCupReady;

    const scalarsSettled =
      (prev.seasonValue !== state.seasonValue &&
        state.seasonValue === state.targetSeasonValue) ||
      (prev.dayFactor !== state.dayFactor &&
        state.dayFactor === targetDayFactor) ||
      (prev.hearthIntensity !== state.hearthIntensity &&
        state.hearthIntensity === targetHearth) ||
      (prev.chimneySmokeIntensity !== state.chimneySmokeIntensity &&
        state.chimneySmokeIntensity === 0) ||
      (prev.espressoSteamLevel !== state.espressoSteamLevel &&
        state.espressoSteamLevel === ESPRESSO_WARM_STEAM_FLOOR);

    const scalarsMoving =
      Math.abs(prev.seasonValue - state.seasonValue) >= 0.005 ||
      Math.abs(prev.dayFactor - state.dayFactor) >= 0.005 ||
      Math.abs(prev.hearthIntensity - state.hearthIntensity) >= 0.005 ||
      Math.abs(prev.chimneySmokeIntensity - state.chimneySmokeIntensity) >= 0.005 ||
      Math.abs(prev.espressoBrewProgress - state.espressoBrewProgress) >= 0.01;

    if (
      telemetryChanged ||
      scalarsSettled ||
      (scalarsMoving && notifyAccumulator >= 0.1)
    ) {
      emitImmediate();
    }
  };

  const getLightingParams = (opts?: { isMobile?: boolean }): LightingParams => ({
    time: elapsedSimTime,
    seasonValue: state.seasonValue,
    dayFactor: state.dayFactor,
    timePhase: state.timePhase,
    fireplaceOn: state.fireplaceOn,
    hearthIntensity: state.hearthIntensity,
    mainLightDimmer: state.mainLightDimmer,
    deskLampOn: state.deskLampOn,
    bedsideLampOn: state.bedsideLampOn,
    gardenLightsOn: state.gardenLightsOn,
    blindsOpen: state.loftBlindsOpen,
    cutawayFactor,
    isMobile: opts?.isMobile ?? detectInitialIsMobile(),
    hearthStage: state.hearthStage,
    atriumPendantOn: state.atriumPendantOn,
    espressoBrewing: state.espressoBrewing,
    espressoCupReady: state.espressoCupReady,
    terraceTubOn: state.terraceTubOn,
    wellnessMirrorMode: state.wellnessMirrorMode,
    stringLightsOn: state.stringLightsOn,
    vinylPlaying: state.vinylPlaying,
    pillTakenToday: state.pillTakenToday,
    weatherCode: state.weather.weatherCode,
  });

  const getSeasonWeights = (): SeasonWeights =>
    computeSeasonWeights(state.seasonValue);

  const subscribe = (listener: CabinListener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    getState: () => state,
    subscribe,
    setState,
    setSeason,
    setSeasonContinuous,
    setTimeOfDay,
    toggleTimeOfDay,
    setTimePhase,
    setQualityMode,
    setCameraPerspective,
    setViewMode,
    setAutoFly,
    setActiveChapter,
    setUiHidden,
    setActivePoi,
    setHoveredPoi,
    setRoofCutaway,
    toggleRoofCutaway,
    setHearthStage,
    cycleHearthStage,
    setAudioMuted,
    toggleAudioMuted,
    cycleVendingDrink,
    drawOmikuji,
    setVinylMood,
    setInspectingProp,
    setCinemaTourActive,
    markPropDiscovered,
    resetDiscoveredProps,
    toggleProp,
    setPropValue,
    stepSimulation,
    getLightingParams,
    getSeasonWeights,
  };
}
