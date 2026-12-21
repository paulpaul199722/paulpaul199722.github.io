import worldContractJson from '../../world_contract.json';
import { FILM_GRADE_ORDER } from '../shaders/envUniforms';
import type {
  AudioState,
  FilmGrade,
  InteractionMode,
  LandmarkId,
  LangCode,
  QualityTier,
  SeasonIndex,
  VinylMood,
  WeatherSnapshot,
  WorldState,
} from '../types/world';

export type StateListener = (state: WorldState, prev: WorldState) => void;

export interface CodexDiscoveryResult {
  isNew: boolean;
  completedNow: boolean;
  total: number;
}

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
  setCutaway(open: boolean): void;
  toggleCutaway(): boolean;
  setCinemaTour(active: boolean): void;
  toggleCinemaTour(): boolean;
  discoverCodex(id: string): CodexDiscoveryResult;
  resetCodex(): void;
  setActiveCodex(id: string | null): void;
  setMusicMood(mood: VinylMood | null): void;
  setFireworksActive(active: boolean): void;
  setBlueprintMode(enabled: boolean): void;
  toggleBlueprintMode(): boolean;
  setZenMode(enabled: boolean): void;
  toggleZenMode(): boolean;
  setFilmGrade(grade: FilmGrade): void;
  cycleFilmGrade(): FilmGrade;
}

interface StoredPrefs {
  lang?: LangCode;
  quality?: QualityTier;
  targetSeason?: SeasonIndex;
  filmGrade?: FilmGrade;
}

const PREFS_KEY = 'chillpark_home_prefs_v1';
const CODEX_KEY = 'chillpark_codex_v2';
const DEFAULT_TIME_PHASE = 0.86;
const SEASON_SNAP_EPS = 0.001;
const SEASON_RATE = 3.6;

const VALID_CODEX_IDS: readonly string[] = Array.isArray(worldContractJson.codexProps)
  ? worldContractJson.codexProps.map((prop) => prop.id)
  : [];
const VALID_CODEX_ID_SET: ReadonlySet<string> = new Set(VALID_CODEX_IDS);
const TOTAL_CODEX_COUNT = VALID_CODEX_IDS.length;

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

function parseBoolFlag(raw: string | null): boolean | null {
  if (raw === '1' || raw === 'true') return true;
  if (raw === '0' || raw === 'false') return false;
  return null;
}

function parseCodexCount(raw: string | null): number | null {
  if (raw === null || raw === '') return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 && n <= TOTAL_CODEX_COUNT ? n : null;
}

function isVinylMood(v: unknown): v is VinylMood {
  return v === 'hearth' || v === 'rain' || v === 'lofi';
}

function isFilmGrade(v: unknown): v is FilmGrade {
  return v === 'classic' || v === 'noir' || v === 'fuji' || v === 'kodak';
}

function parseFilmGrade(raw: string | null): FilmGrade | null {
  if (raw === null) return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized === '') return null;
  if (isFilmGrade(normalized)) return normalized;
  if (normalized === '0') return FILM_GRADE_ORDER[0];
  if (normalized === '1') return FILM_GRADE_ORDER[1];
  if (normalized === '2') return FILM_GRADE_ORDER[2];
  if (normalized === '3') return FILM_GRADE_ORDER[3];
  return null;
}

function sanitizeCodexIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (typeof item === 'string' && VALID_CODEX_ID_SET.has(item) && !seen.has(item)) {
      seen.add(item);
      clean.push(item);
    }
  }
  return clean;
}

function readStoredCodex(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(CODEX_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return sanitizeCodexIds(parsed);
    if (parsed && typeof parsed === 'object') {
      const record = parsed as Record<string, unknown>;
      if (Array.isArray(record.found)) return sanitizeCodexIds(record.found);
      if (Array.isArray(record.discoveredIds)) return sanitizeCodexIds(record.discoveredIds);
    }
    return [];
  } catch {
    return [];
  }
}

function writeStoredCodex(ids: readonly string[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      CODEX_KEY,
      JSON.stringify({
        v: 2,
        found: ids,
        celebrated: TOTAL_CODEX_COUNT > 0 && ids.length >= TOTAL_CODEX_COUNT,
        updatedAt: Date.now(),
      }),
    );
  } catch {
    // Ignore private-mode / quota errors silently
  }
}

function removeStoredCodex(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(CODEX_KEY);
  } catch {
    // Ignore private-mode / storage errors silently
  }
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
    if (isFilmGrade(parsed.filmGrade)) prefs.filmGrade = parsed.filmGrade;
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
  cutaway: boolean | null;
  cinemaTour: boolean | null;
  codexCount: number | null;
  blueprintMode: boolean | null;
  zenMode: boolean | null;
  filmGrade: FilmGrade | null;
} {
  if (typeof window === 'undefined' || !window.location) {
    return {
      quality: null,
      lang: null,
      timePhase: null,
      season: null,
      station: null,
      cutaway: null,
      cinemaTour: null,
      codexCount: null,
      blueprintMode: null,
      zenMode: null,
      filmGrade: null,
    };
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
    cutaway: parseBoolFlag(params.get('cutaway')),
    cinemaTour: parseBoolFlag(params.get('tour')),
    codexCount: parseCodexCount(params.get('codex')),
    blueprintMode: parseBoolFlag(params.get('blueprint')),
    zenMode: parseBoolFlag(params.get('zen')),
    filmGrade: parseFilmGrade(params.get('film')),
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
  const initialDiscovered =
    query.codexCount !== null
      ? VALID_CODEX_IDS.slice(0, query.codexCount)
      : readStoredCodex();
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
    cutaway: query.cutaway ?? false,
    cinemaTour: query.cinemaTour ?? false,
    discoveredIds: initialDiscovered,
    activeCodexId: null,
    musicMood: null,
    fireworksActive: false,
    blueprintMode: query.blueprintMode ?? false,
    zenMode: query.zenMode ?? false,
    filmGrade: query.filmGrade ?? stored.filmGrade ?? 'classic',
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

    setCutaway(open: boolean): void {
      const next = Boolean(open);
      if (Boolean(state.cutaway) === next) return;
      commit({ ...state, cutaway: next });
    },

    toggleCutaway(): boolean {
      const next = !state.cutaway;
      commit({ ...state, cutaway: next });
      return next;
    },

    setCinemaTour(active: boolean): void {
      const next = Boolean(active);
      if (Boolean(state.cinemaTour) === next) return;
      commit({ ...state, cinemaTour: next });
    },

    toggleCinemaTour(): boolean {
      const next = !state.cinemaTour;
      commit({ ...state, cinemaTour: next });
      return next;
    },

    discoverCodex(id: string): CodexDiscoveryResult {
      const current = state.discoveredIds ?? [];
      if (!VALID_CODEX_ID_SET.has(id) || current.includes(id)) {
        return { isNew: false, completedNow: false, total: current.length };
      }
      const prevTotal = current.length;
      const nextDiscovered = [...current, id];
      const total = nextDiscovered.length;
      const completedNow =
        TOTAL_CODEX_COUNT > 0 &&
        prevTotal === TOTAL_CODEX_COUNT - 1 &&
        total === TOTAL_CODEX_COUNT;
      writeStoredCodex(nextDiscovered);
      commit({ ...state, discoveredIds: nextDiscovered });
      return { isNew: true, completedNow, total };
    },

    resetCodex(): void {
      removeStoredCodex();
      const current = state.discoveredIds ?? [];
      if (current.length === 0) return;
      commit({ ...state, discoveredIds: [] });
    },

    setActiveCodex(id: string | null): void {
      const next = id !== null && VALID_CODEX_ID_SET.has(id) ? id : null;
      if ((state.activeCodexId ?? null) === next) return;
      commit({ ...state, activeCodexId: next });
    },

    setMusicMood(mood: VinylMood | null): void {
      const next: VinylMood | null = mood !== null && isVinylMood(mood) ? mood : null;
      if ((state.musicMood ?? null) === next) return;
      commit({ ...state, musicMood: next });
    },

    setFireworksActive(active: boolean): void {
      const next = Boolean(active);
      if (Boolean(state.fireworksActive) === next) return;
      commit({ ...state, fireworksActive: next });
    },

    setBlueprintMode(enabled: boolean): void {
      const next = Boolean(enabled);
      if (Boolean(state.blueprintMode) === next) return;
      commit({ ...state, blueprintMode: next });
    },

    toggleBlueprintMode(): boolean {
      const next = !state.blueprintMode;
      commit({ ...state, blueprintMode: next });
      return next;
    },

    setZenMode(enabled: boolean): void {
      const next = Boolean(enabled);
      if (Boolean(state.zenMode) === next) return;
      commit({ ...state, zenMode: next });
    },

    toggleZenMode(): boolean {
      const next = !state.zenMode;
      commit({ ...state, zenMode: next });
      return next;
    },

    setFilmGrade(grade: FilmGrade): void {
      if (!isFilmGrade(grade)) return;
      const current: FilmGrade = state.filmGrade ?? 'classic';
      if (current === grade) return;
      persisted.filmGrade = grade;
      writeStoredPrefs(persisted);
      commit({ ...state, filmGrade: grade });
    },

    cycleFilmGrade(): FilmGrade {
      const current: FilmGrade = state.filmGrade ?? 'classic';
      const idx = FILM_GRADE_ORDER.indexOf(current);
      const next: FilmGrade = FILM_GRADE_ORDER[(idx + 1) % FILM_GRADE_ORDER.length];
      if (next !== current) {
        persisted.filmGrade = next;
        writeStoredPrefs(persisted);
        commit({ ...state, filmGrade: next });
      }
      return next;
    },
  };
}
