import {
  CABIN_AREAS_BY_ID,
  CAMERA_PRESETS,
  resolveAreaAtPoint,
  type AreaId,
  type PropNodeName,
} from '../scene/cabinContract';

export type SeasonName = 'spring' | 'summer' | 'autumn' | 'winter';
export type ViewMode = 'isometric' | 'cutaway' | 'interior';
export type TimeOfDay = 'night' | 'day';
export type Lang = 'zh' | 'en';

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
  fireplaceOn: boolean;
  hearthIntensity: number;
  mainLightDimmer: number;
  deskLampOn: boolean;
  bedsideLampOn: boolean;
  gardenLightsOn: boolean;
  blindsOpen: number;
  cutawayFactor: number;
  isMobile: boolean;
}

export interface CabinState {
  // Seasons & atmosphere
  season: SeasonName;
  seasonValue: number;
  targetSeasonValue: number;
  seasonAutoSynced: boolean;
  timeOfDay: TimeOfDay;
  dayFactor: number;
  weather: WeatherSnapshot;

  // Exploration & UI
  viewMode: ViewMode;
  activeAreaId: AreaId | null;
  openCardAreaId: AreaId | null;
  focusedProp: PropNodeName | null;
  nearbyProp: PropNodeName | null;
  lang: Lang;
  audioEnabled: boolean;
  reducedMotion: boolean;
  portalModalProp: PropNodeName | null;

  // Interactive cabin devices (13 props)
  frontDoorOpen: boolean;
  patioDoorOpen: boolean;
  fireplaceOn: boolean;
  hearthIntensity: number;
  chimneySmokeIntensity: number;
  mainLightDimmer: number;
  vinylPlaying: boolean;
  deskLampOn: boolean;
  loftBlindsOpen: number;
  bedsideLampOn: boolean;
  gardenLightsOn: boolean;
  pillTakenToday: boolean;
  workoutSessionLogged: boolean;

  // Per-area live telemetry
  areas: Record<AreaId, AreaLiveState>;

  // Player pose (for GTA minimap radar)
  playerPos: [number, number, number];
  playerYaw: number;
}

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
  setViewMode(viewMode: ViewMode, areaId?: AreaId | null): void;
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

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function wrapSeasonValue(value: number): number {
  if (!Number.isFinite(value)) return 2;
  const mod = ((value % 4) + 4) % 4;
  return mod;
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
  return window.innerWidth <= 768;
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

function computeSmokeTarget(fireplaceOn: boolean, weights: SeasonWeights): number {
  if (!fireplaceOn) return 0;
  // Always visibly active when hearth is lit; reaches full 1.0 in Autumn & Winter.
  const crispSeasonFactor = clamp(weights.autumn + weights.winter, 0, 1);
  return clamp(0.68 + 0.32 * crispSeasonFactor, 0, 1);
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
  if (state.fireplaceOn) {
    if (state.frontDoorOpen) {
      livingEn = 'Hearth Lit · Entry Open';
      livingZh = '壁爐燃亮 · 正門開啟';
    } else {
      livingEn = 'Hearth Lit · Cozy Warmth';
      livingZh = '壁爐燃亮 · 溫暖舒適';
    }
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

  let wellnessEn = 'Ready for Training';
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

  let deckEn = state.gardenLightsOn ? 'Bollard Uplights On' : 'Quiet Night Deck';
  let deckZh = state.gardenLightsOn ? '庭園矮燈亮 · 戶外露台' : '露台靜謐 · 矮燈已關';
  if (state.weather.source === 'open-meteo') {
    const condEn = state.weather.conditionEn ?? 'Live HK';
    const condZh = state.weather.conditionZh ?? '香港即時';
    deckEn = state.gardenLightsOn ? `${condEn} · Bollards On` : `${condEn} · Outdoor`;
    deckZh = state.gardenLightsOn ? `${condZh} · 庭園亮燈` : `${condZh} · 戶外露台`;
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
      statusTextEn: 'Hearth Lit · Cozy Warmth',
      statusTextZh: '壁爐燃亮 · 溫暖舒適',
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
      statusTextEn: 'Ready for Training',
      statusTextZh: '訓練空間 · 準備就緒',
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
      statusTextEn: 'Bollard Uplights On',
      statusTextZh: '庭園矮燈亮 · 戶外露台',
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
    audioEnabled: false,
    reducedMotion: detectReducedMotion(),
    portalModalProp: null,

    frontDoorOpen: false,
    patioDoorOpen: false,
    fireplaceOn: true,
    hearthIntensity: 1,
    chimneySmokeIntensity: 1,
    mainLightDimmer: 0.88,
    vinylPlaying: false,
    deskLampOn: true,
    loftBlindsOpen: 0.78,
    bedsideLampOn: true,
    gardenLightsOn: true,
    pillTakenToday: false,
    workoutSessionLogged: false,

    areas: createInitialAreas(),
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

export function createCabinStore(initialOverrides?: Partial<CabinState>): CabinStore {
  let state: CabinState = {
    ...createInitialState(),
    ...initialOverrides,
  };
  const listeners = new Set<CabinListener>();

  // Internal simulation timing & unrounded accumulators (prevents 60fps rounding stall).
  let elapsedSimTime = 0;
  let cutawayFactor = state.viewMode === 'cutaway' ? 1 : 0;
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

  const applyLightFlagsAndStatuses = (base: CabinState): CabinState => {
    const statuses = computeStatusBadges(base);
    const livingLight = base.fireplaceOn || base.mainLightDimmer > 0.05;
    const studyLight = base.deskLampOn || base.mainLightDimmer > 0.1;
    const wellnessLight = base.mainLightDimmer > 0.08;
    const loftLight = base.bedsideLampOn || base.mainLightDimmer > 0.15;
    const deckLight = base.gardenLightsOn;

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
    setState({ timeOfDay });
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

  const toggleProp = (prop: PropNodeName): void => {
    switch (prop) {
      case 'Prop_Front_Door':
        setState({ frontDoorOpen: !state.frontDoorOpen, focusedProp: prop });
        return;
      case 'Prop_Patio_Door':
        setState({ patioDoorOpen: !state.patioDoorOpen, focusedProp: prop });
        return;
      case 'Prop_Fireplace':
        setState({ fireplaceOn: !state.fireplaceOn, focusedProp: prop });
        return;
      case 'Prop_Main_Dimmer':
        setState({
          mainLightDimmer: nextDimmerStep(state.mainLightDimmer),
          focusedProp: prop,
        });
        return;
      case 'Prop_Vinyl_Player': {
        const nextAudio = !state.vinylPlaying;
        setState({
          vinylPlaying: nextAudio,
          audioEnabled: nextAudio,
          focusedProp: prop,
        });
        return;
      }
      case 'Prop_Study_PC':
        setState({
          portalModalProp: state.portalModalProp === prop ? null : prop,
          focusedProp: prop,
        });
        return;
      case 'Prop_Desk_Lamp':
        setState({ deskLampOn: !state.deskLampOn, focusedProp: prop });
        return;
      case 'Prop_Loft_Blinds':
        setState({
          loftBlindsOpen: state.loftBlindsOpen > 0.2 ? 0 : 1,
          focusedProp: prop,
        });
        return;
      case 'Prop_Bedside_Lamp':
        setState({ bedsideLampOn: !state.bedsideLampOn, focusedProp: prop });
        return;
      case 'Prop_Pill_Box':
        setState({
          portalModalProp: state.portalModalProp === prop ? null : prop,
          focusedProp: prop,
        });
        return;
      case 'Prop_Dumbbells':
        setState({
          portalModalProp: state.portalModalProp === prop ? null : prop,
          focusedProp: prop,
        });
        return;
      case 'Prop_Garden_Lights':
        setState({ gardenLightsOn: !state.gardenLightsOn, focusedProp: prop });
        return;
      case 'Prop_Weather_Station':
        setState({
          openCardAreaId: state.openCardAreaId === 'deck' ? null : 'deck',
          focusedProp: prop,
        });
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
        return;
      case 'Prop_Patio_Door':
        setState({ patioDoorOpen: toBoolean(value) });
        return;
      case 'Prop_Fireplace':
        setState({ fireplaceOn: toBoolean(value) });
        return;
      case 'Prop_Main_Dimmer': {
        const nextDimmer =
          typeof value === 'boolean' ? (value ? 0.88 : 0) : clamp(value, 0, 1);
        setState({ mainLightDimmer: nextDimmer });
        return;
      }
      case 'Prop_Vinyl_Player': {
        const nextAudio = toBoolean(value);
        setState({ vinylPlaying: nextAudio, audioEnabled: nextAudio });
        return;
      }
      case 'Prop_Study_PC':
        setState({ portalModalProp: toBoolean(value) ? prop : null });
        return;
      case 'Prop_Desk_Lamp':
        setState({ deskLampOn: toBoolean(value) });
        return;
      case 'Prop_Loft_Blinds': {
        const nextBlinds =
          typeof value === 'boolean' ? (value ? 1 : 0) : clamp(value, 0, 1);
        setState({ loftBlindsOpen: nextBlinds });
        return;
      }
      case 'Prop_Bedside_Lamp':
        setState({ bedsideLampOn: toBoolean(value) });
        return;
      case 'Prop_Pill_Box':
        setState({ pillTakenToday: toBoolean(value) });
        return;
      case 'Prop_Dumbbells':
        setState({ workoutSessionLogged: toBoolean(value) });
        return;
      case 'Prop_Garden_Lights':
        setState({ gardenLightsOn: toBoolean(value) });
        return;
      case 'Prop_Weather_Station':
        setState({
          openCardAreaId: toBoolean(value)
            ? 'deck'
            : state.openCardAreaId === 'deck'
              ? null
              : state.openCardAreaId,
        });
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
    const targetDayFactor = state.timeOfDay === 'day' ? 1 : 0;
    const nextDayFactor = dampScalar(
      state.dayFactor,
      targetDayFactor,
      3.6,
      safeDt,
      state.reducedMotion,
    );

    const targetHearth = state.fireplaceOn ? 1 : 0;
    const nextHearth = dampScalar(
      state.hearthIntensity,
      targetHearth,
      4.2,
      safeDt,
      state.reducedMotion,
    );

    const targetSmoke = computeSmokeTarget(state.fireplaceOn, weights);
    const nextSmoke = dampScalar(
      state.chimneySmokeIntensity,
      targetSmoke,
      1.6,
      safeDt,
      state.reducedMotion,
    );

    const targetCutaway = state.viewMode === 'cutaway' ? 1 : 0;
    cutawayFactor = dampScalar(
      cutawayFactor,
      targetCutaway,
      5.5,
      safeDt,
      state.reducedMotion,
    );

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
      prev.areas.deck.tempC !== state.areas.deck.tempC ||
      prev.areas.deck.humidityPct !== state.areas.deck.humidityPct;

    const scalarsSettled =
      (prev.seasonValue !== state.seasonValue &&
        state.seasonValue === state.targetSeasonValue) ||
      (prev.dayFactor !== state.dayFactor &&
        (state.dayFactor === 0 || state.dayFactor === 1)) ||
      (prev.hearthIntensity !== state.hearthIntensity &&
        (state.hearthIntensity === 0 || state.hearthIntensity === 1)) ||
      (prev.chimneySmokeIntensity !== state.chimneySmokeIntensity &&
        state.chimneySmokeIntensity === 0);

    const scalarsMoving =
      Math.abs(prev.seasonValue - state.seasonValue) >= 0.005 ||
      Math.abs(prev.dayFactor - state.dayFactor) >= 0.005 ||
      Math.abs(prev.hearthIntensity - state.hearthIntensity) >= 0.005 ||
      Math.abs(prev.chimneySmokeIntensity - state.chimneySmokeIntensity) >= 0.005;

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
    fireplaceOn: state.fireplaceOn,
    hearthIntensity: state.hearthIntensity,
    mainLightDimmer: state.mainLightDimmer,
    deskLampOn: state.deskLampOn,
    bedsideLampOn: state.bedsideLampOn,
    gardenLightsOn: state.gardenLightsOn,
    blindsOpen: state.loftBlindsOpen,
    cutawayFactor,
    isMobile: opts?.isMobile ?? detectInitialIsMobile(),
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
    setViewMode,
    toggleProp,
    setPropValue,
    stepSimulation,
    getLightingParams,
    getSeasonWeights,
  };
}
