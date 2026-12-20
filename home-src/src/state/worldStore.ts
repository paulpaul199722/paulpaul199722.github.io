import type {
  AudioState,
  InteractionMode,
  LandmarkId,
  LangCode,
  QualityTier,
  SeasonIndex,
  WeatherSnapshot,
  WorldState,
} from '../types/world';

export type StateListener = (state: WorldState, prev: WorldState) => void;

export interface WorldStore {
  getState(): WorldState;
  subscribe(fn: StateListener): () => void;
  setReady(ready: boolean): void;
  setMode(mode: InteractionMode): void;
  setStation(station: number, openFocus?: boolean): void;
  focusLandmark(id: LandmarkId | null): void;
  triggerMechanic(id: LandmarkId): void;
  setLang(lang: LangCode): void;
  setQuality(quality: QualityTier): void;
  setMobileViewport(isMobile: boolean): void;
  setTimePhase(phase: number): void;
  setSeasonTarget(season: SeasonIndex): void;
  stepSeasonContinuous(dt: number): void;
  setWeatherSyncEnabled(enabled: boolean): void;
  setWeather(snap: WeatherSnapshot): void;
  setAudioState(audioState: AudioState): void;
}

interface StoredPrefs {
  lang?: LangCode;
  quality?: QualityTier;
  targetSeason?: SeasonIndex;
}

const PREFS_KEY = 'chillpark_home_prefs_v1';
const DEFAULT_TIME_PHASE = 0.86;
const SEASON_SNAP_EPS = 0.001;
const SEASON_RATE = 3.6;

const STATION_TO_LANDMARK: readonly (LandmarkId | null)[] = [
  null,
  'hq',
  'jp',
  'ielts8',
  '1takepass',
  'workout',
  'pillsreminder',
];

const LANDMARK_TO_STATION: Record<LandmarkId, number> = {
  hq: 1,
  jp: 2,
  ielts8: 3,
  '1takepass': 4,
  workout: 5,
  pillsreminder: 6,
};

function wrapPhase(phase: number): number {
  const w = ((phase % 1) + 1) % 1;
  return w === 0 ? 0 : w;
}

function isSeasonIndex(v: unknown): v is SeasonIndex {
  return v === 0 || v === 1 || v === 2 || v === 3;
}

function parseSeason(raw: string | null): SeasonIndex | null {
  if (raw === null || raw === '') return null;
  const n = Number(raw);
  return Number.isInteger(n) && isSeasonIndex(n) ? n : null;
}

function parseStation(raw: string | null): number | null {
  if (raw === null || raw === '') return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 && n <= 6 ? n : null;
}

function readStoredPrefs(): StoredPrefs {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return {};
    const prefs: StoredPrefs = {};
    if (parsed.lang === 'zh' || parsed.lang === 'en') prefs.lang = parsed.lang;
    if (parsed.quality === 'eco' || parsed.quality === 'ultra') prefs.quality = parsed.quality;
    if (isSeasonIndex(parsed.targetSeason)) prefs.targetSeason = parsed.targetSeason;
    return prefs;
  } catch {
    return {};
  }
}

function writeStoredPrefs(prefs: StoredPrefs): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore private-mode / quota errors silently
  }
}

function readQueryOverrides(): {
  quality: QualityTier | null;
  lang: LangCode | null;
  timePhase: number | null;
  season: SeasonIndex | null;
  station: number | null;
} {
  if (typeof window === 'undefined' || !window.location) {
    return { quality: null, lang: null, timePhase: null, season: null, station: null };
  }
  const params = new URLSearchParams(window.location.search);
  const qQuality = params.get('quality');
  const qLang = params.get('lang');
  const qTime = params.get('time');
  const parsedTime = qTime !== null && qTime !== '' ? Number(qTime) : Number.NaN;

  return {
    quality: qQuality === 'eco' || qQuality === 'ultra' ? qQuality : null,
    lang: qLang === 'zh' || qLang === 'en' ? qLang : null,
    timePhase: Number.isFinite(parsedTime) ? wrapPhase(parsedTime) : null,
    season: parseSeason(params.get('season')),
    station: parseStation(params.get('station')),
  };
}

function sameWeather(a: WeatherSnapshot, b: WeatherSnapshot): boolean {
  return (
    a === b ||
    (a.source === b.source &&
      a.tempC === b.tempC &&
      a.weatherCode === b.weatherCode &&
      a.windKmh === b.windKmh &&
      a.rainWeight === b.rainWeight &&
      a.mistWeight === b.mistWeight &&
      a.windNorm === b.windNorm &&
      a.isDay === b.isDay &&
      a.labelZh === b.labelZh &&
      a.labelEn === b.labelEn &&
      a.updatedAt === b.updatedAt)
  );
}

export function createWorldStore(
  initialQuality: QualityTier,
  initialWeather: WeatherSnapshot,
): WorldStore {
  const stored = readStoredPrefs();
  const query = readQueryOverrides();
  const persisted: StoredPrefs = { ...stored };

  const targetSeason: SeasonIndex = query.season ?? stored.targetSeason ?? 0;
  const initialStation = query.station ?? 0;
  const initialFocused = STATION_TO_LANDMARK[initialStation] ?? null;
  const motionMql =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  let state: WorldState = {
    ready: false,
    mode: 'boot',
    station: initialStation,
    focusedLandmark: initialFocused,
    lang: query.lang ?? stored.lang ?? 'zh',
    quality: query.quality ?? stored.quality ?? initialQuality,
    isMobileViewport: typeof window !== 'undefined' ? window.innerWidth < 768 : false,
    timePhase: query.timePhase ?? DEFAULT_TIME_PHASE,
    season: targetSeason,
    targetSeason,
    weatherSyncEnabled: true,
    weather: initialWeather,
    audioState: 'idle',
    mechanicPulseCount: {
      hq: 0,
      jp: 0,
      ielts8: 0,
      '1takepass': 0,
      workout: 0,
      pillsreminder: 0,
    },
    reducedMotion: motionMql ? motionMql.matches : false,
  };

  const listeners = new Set<StateListener>();

  function commit(next: WorldState): void {
    const prev = state;
    state = next;
    for (const fn of listeners) {
      fn(state, prev);
    }
  }

  if (motionMql && typeof motionMql.addEventListener === 'function') {
    motionMql.addEventListener('change', (ev) => {
      if (state.reducedMotion === ev.matches) return;
      const nextSeason = ev.matches ? state.targetSeason : state.season;
      commit({ ...state, reducedMotion: ev.matches, season: nextSeason });
    });
  }

  return {
    getState: () => state,

    subscribe(fn: StateListener): () => void {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },

    setReady(ready: boolean): void {
      if (state.ready === ready) return;
      const nextMode: InteractionMode =
        ready && state.mode === 'boot'
          ? state.focusedLandmark !== null
            ? 'focus'
            : 'overview'
          : state.mode;
      commit({ ...state, ready, mode: nextMode });
    },

    setMode(mode: InteractionMode): void {
      if (mode === 'overview') {
        if (state.mode === 'overview' && state.station === 0 && state.focusedLandmark === null) {
          return;
        }
        commit({ ...state, mode: 'overview', station: 0, focusedLandmark: null });
        return;
      }
      if (state.mode === mode) return;
      commit({ ...state, mode });
    },

    setStation(station: number, openFocus = false): void {
      const clamped = Math.max(0, Math.min(6, Math.round(station)));
      const nextFocused = clamped > 0 && openFocus ? STATION_TO_LANDMARK[clamped] : null;
      const nextMode: InteractionMode =
        state.mode === 'boot'
          ? 'boot'
          : clamped === 0
            ? 'overview'
            : openFocus
              ? 'focus'
              : 'rail_scrub';
      if (
        state.station === clamped &&
        state.focusedLandmark === nextFocused &&
        state.mode === nextMode
      ) {
        return;
      }
      commit({ ...state, station: clamped, focusedLandmark: nextFocused, mode: nextMode });
    },

    focusLandmark(id: LandmarkId | null): void {
      const nextStation = id !== null ? LANDMARK_TO_STATION[id] : 0;
      const nextMode: InteractionMode =
        state.mode === 'boot' ? 'boot' : id !== null ? 'focus' : 'overview';
      if (
        state.focusedLandmark === id &&
        state.station === nextStation &&
        state.mode === nextMode
      ) {
        return;
      }
      commit({ ...state, focusedLandmark: id, station: nextStation, mode: nextMode });
    },

    triggerMechanic(id: LandmarkId): void {
      commit({
        ...state,
        mechanicPulseCount: {
          ...state.mechanicPulseCount,
          [id]: state.mechanicPulseCount[id] + 1,
        },
      });
    },

    setLang(lang: LangCode): void {
      if (state.lang === lang) return;
      persisted.lang = lang;
      writeStoredPrefs(persisted);
      commit({ ...state, lang });
    },

    setQuality(quality: QualityTier): void {
      if (state.quality === quality) return;
      persisted.quality = quality;
      writeStoredPrefs(persisted);
      commit({ ...state, quality });
    },

    setMobileViewport(isMobile: boolean): void {
      if (state.isMobileViewport === isMobile) return;
      commit({ ...state, isMobileViewport: isMobile });
    },

    setTimePhase(phase: number): void {
      if (!Number.isFinite(phase)) return;
      const next = wrapPhase(phase);
      if (Math.abs(next - state.timePhase) < 1e-6) return;
      commit({ ...state, timePhase: next });
    },

    setSeasonTarget(season: SeasonIndex): void {
      const nextSeason = state.reducedMotion ? season : state.season;
      const targetChanged = state.targetSeason !== season;
      if (!targetChanged && state.season === nextSeason) return;
      if (targetChanged) {
        persisted.targetSeason = season;
        writeStoredPrefs(persisted);
      }
      commit({ ...state, targetSeason: season, season: nextSeason });
    },

    stepSeasonContinuous(dt: number): void {
      const curr = ((state.season % 4) + 4) % 4;
      const target = state.targetSeason;
      let diff = ((target - curr + 6) % 4) - 2;
      if (diff <= -2 + 1e-9) diff = 2;
      if (Math.abs(diff) < SEASON_SNAP_EPS) {
        if (state.season !== target) {
          commit({ ...state, season: target });
        }
        return;
      }
      if (state.reducedMotion) {
        commit({ ...state, season: target });
        return;
      }
      if (!Number.isFinite(dt) || dt <= 0) return;
      const safeDt = dt > 0.1 ? 0.1 : dt;
      const step = diff * (1 - Math.exp(-SEASON_RATE * safeDt));
      const nextSeason =
        Math.abs(diff - step) < SEASON_SNAP_EPS
          ? target
          : (((curr + step) % 4) + 4) % 4;
      if (nextSeason !== state.season) {
        commit({ ...state, season: nextSeason });
      }
    },

    setWeatherSyncEnabled(enabled: boolean): void {
      if (state.weatherSyncEnabled === enabled) return;
      commit({ ...state, weatherSyncEnabled: enabled });
    },

    setWeather(snap: WeatherSnapshot): void {
      if (sameWeather(state.weather, snap)) return;
      commit({ ...state, weather: snap });
    },

    setAudioState(audioState: AudioState): void {
      if (state.audioState === audioState) return;
      commit({ ...state, audioState });
    },
  };
}
