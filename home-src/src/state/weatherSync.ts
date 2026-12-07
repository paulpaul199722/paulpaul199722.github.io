import type { CabinStore, SeasonName, TimeOfDay, WeatherSnapshot } from './cabinStore';
import { getCalendarSeasonName } from './cabinStore';

export const HK_OPEN_METEO_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FHong_Kong';

export type WeatherIconKey =
  | 'clear-day'
  | 'clear-night'
  | 'partly-cloudy-day'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'showers'
  | 'sleet'
  | 'snow'
  | 'thunderstorm';

export interface WeatherConditionInfo {
  code: number;
  labelEn: string;
  labelZh: string;
  iconKey: WeatherIconKey;
}

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: unknown;
    relative_humidity_2m?: unknown;
    weather_code?: unknown;
    is_day?: unknown;
  };
}

export interface FetchHKWeatherOptions {
  timeoutMs?: number;
  syncSeason?: boolean;
  syncDayNight?: boolean;
  signal?: AbortSignal;
}

export interface WeatherSyncOptions {
  intervalMs?: number;
  timeoutMs?: number;
  syncSeason?: boolean;
  syncDayNight?: boolean;
}

/** Maps a WMO weather interpretation code (0..99) to concise bilingual labels and an icon key. */
export function mapWmoWeatherCode(
  weatherCode: number,
  isDay = true,
): WeatherConditionInfo {
  const code = Number.isFinite(weatherCode) ? Math.round(weatherCode) : 2;

  switch (code) {
    case 0:
      return {
        code,
        labelEn: isDay ? 'Clear Sky' : 'Clear Night',
        labelZh: isDay ? '晴朗' : '晴夜',
        iconKey: isDay ? 'clear-day' : 'clear-night',
      };
    case 1:
      return {
        code,
        labelEn: isDay ? 'Mainly Clear' : 'Mostly Clear',
        labelZh: '大致天晴',
        iconKey: isDay ? 'clear-day' : 'clear-night',
      };
    case 2:
      return {
        code,
        labelEn: 'Partly Cloudy',
        labelZh: '部分多雲',
        iconKey: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night',
      };
    case 3:
      return {
        code,
        labelEn: 'Overcast',
        labelZh: '多雲',
        iconKey: 'cloudy',
      };
    case 45:
    case 48:
      return {
        code,
        labelEn: 'Foggy Mist',
        labelZh: '薄霧',
        iconKey: 'fog',
      };
    case 51:
    case 53:
    case 55:
      return {
        code,
        labelEn: 'Light Drizzle',
        labelZh: '微雨',
        iconKey: 'drizzle',
      };
    case 56:
    case 57:
      return {
        code,
        labelEn: 'Freezing Drizzle',
        labelZh: '凍毛雨',
        iconKey: 'sleet',
      };
    case 61:
      return {
        code,
        labelEn: 'Light Rain',
        labelZh: '小雨',
        iconKey: 'rain',
      };
    case 63:
      return {
        code,
        labelEn: 'Moderate Rain',
        labelZh: '中雨',
        iconKey: 'rain',
      };
    case 65:
      return {
        code,
        labelEn: 'Heavy Rain',
        labelZh: '大雨',
        iconKey: 'rain',
      };
    case 66:
    case 67:
      return {
        code,
        labelEn: 'Freezing Rain',
        labelZh: '凍雨',
        iconKey: 'sleet',
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        code,
        labelEn: 'Snowfall',
        labelZh: '降雪',
        iconKey: 'snow',
      };
    case 80:
    case 81:
    case 82:
      return {
        code,
        labelEn: 'Rain Showers',
        labelZh: '驟雨',
        iconKey: 'showers',
      };
    case 85:
    case 86:
      return {
        code,
        labelEn: 'Snow Showers',
        labelZh: '陣雪',
        iconKey: 'snow',
      };
    case 95:
      return {
        code,
        labelEn: 'Thunderstorm',
        labelZh: '雷暴',
        iconKey: 'thunderstorm',
      };
    case 96:
    case 99:
      return {
        code,
        labelEn: 'Storm & Hail',
        labelZh: '雷暴伴雹',
        iconKey: 'thunderstorm',
      };
    default:
      return {
        code,
        labelEn: 'Fair Weather',
        labelZh: '天色平穩',
        iconKey: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night',
      };
  }
}

/** Resolves Hong Kong's local meteorological season from a Date. */
export function getSeasonFromDate(date: Date = new Date()): SeasonName {
  return getCalendarSeasonName(date);
}

/** Resolves whether Hong Kong local clock is currently daytime (06:00–17:59 HKT). */
export function isHongKongDaytime(date: Date = new Date()): boolean {
  try {
    const hourStr = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: false,
      timeZone: 'Asia/Hong_Kong',
    }).format(date);
    const hour = Number.parseInt(hourStr, 10);
    if (Number.isFinite(hour)) {
      return hour >= 6 && hour < 18;
    }
  } catch {
    // Fall back to local hour when timezone formatting is unavailable.
  }
  const localHour = date.getHours();
  return localHour >= 6 && localHour < 18;
}

/**
 * Syncs the cabin's active season to Hong Kong's current calendar season while
 * keeping the signature dark-luxury night glow unless `syncDayNight` is explicitly true.
 */
export function syncSeasonFromCalendar(
  store: CabinStore,
  opts?: { date?: Date; syncDayNight?: boolean },
): SeasonName {
  const season = getSeasonFromDate(opts?.date);
  store.setSeason(season, { autoSynced: true });
  if (opts?.syncDayNight) {
    syncLiveDayNight(store);
  }
  return season;
}

/** Syncs cabin day/night state with live Open-Meteo `isDay` or Hong Kong local time. */
export function syncLiveDayNight(store: CabinStore): TimeOfDay {
  const weather = store.getState().weather;
  const isDay =
    weather.source === 'open-meteo' ? weather.isDay : isHongKongDaytime();
  const nextTimeOfDay: TimeOfDay = isDay ? 'day' : 'night';
  store.setTimeOfDay(nextTimeOfDay);
  return nextTimeOfDay;
}

function buildFallbackWeather(store: CabinStore): WeatherSnapshot {
  const state = store.getState();
  const existing = state.weather;
  if (existing.source === 'open-meteo' && existing.fetchedAt !== null) {
    return existing;
  }
  const isDay = state.timeOfDay === 'day';
  const condition = mapWmoWeatherCode(2, isDay);
  return {
    source: 'fallback',
    locationEn: 'Hong Kong',
    locationZh: '香港',
    tempC: state.areas.deck.tempC,
    humidityPct: state.areas.deck.humidityPct,
    weatherCode: condition.code,
    isDay,
    fetchedAt: null,
    conditionEn: condition.labelEn,
    conditionZh: condition.labelZh,
    iconKey: condition.iconKey,
  };
}

/**
 * Fetches live Hong Kong weather from Open-Meteo (5s timeout, zero uncaught errors).
 * Updates `store.state.weather` and deck outdoor telemetry while preserving the initial
 * dark-luxury hero atmosphere unless `syncSeason` / `syncDayNight` are requested.
 */
export async function fetchHKWeather(
  store: CabinStore,
  opts?: FetchHKWeatherOptions,
): Promise<WeatherSnapshot> {
  if (typeof fetch !== 'function') {
    const fallback = buildFallbackWeather(store);
    store.setState({ weather: fallback });
    return fallback;
  }

  const timeoutMs = opts?.timeoutMs ?? 5000;
  const controller = new AbortController();
  const externalSignal = opts?.signal;

  const onExternalAbort = (): void => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timerId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(HK_OPEN_METEO_URL, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }

    const payload = (await response.json()) as OpenMeteoResponse;
    const current = payload?.current;
    const rawTemp = current?.temperature_2m;
    const rawHumidity = current?.relative_humidity_2m;
    const rawCode = current?.weather_code;
    const rawIsDay = current?.is_day;

    if (
      typeof rawTemp !== 'number' ||
      !Number.isFinite(rawTemp) ||
      rawTemp < -50 ||
      rawTemp > 60
    ) {
      throw new Error('Invalid Open-Meteo temperature');
    }

    const tempC = Math.round(rawTemp * 10) / 10;
    const humidityPct =
      typeof rawHumidity === 'number' && Number.isFinite(rawHumidity)
        ? Math.round(Math.min(100, Math.max(0, rawHumidity)))
        : store.getState().areas.deck.humidityPct;
    const weatherCode =
      typeof rawCode === 'number' && Number.isFinite(rawCode)
        ? Math.round(rawCode)
        : 2;
    const isDay = rawIsDay === 1 || rawIsDay === true;
    const condition = mapWmoWeatherCode(weatherCode, isDay);

    const snapshot: WeatherSnapshot = {
      source: 'open-meteo',
      locationEn: 'Hong Kong',
      locationZh: '香港',
      tempC,
      humidityPct,
      weatherCode,
      isDay,
      fetchedAt: Date.now(),
      conditionEn: condition.labelEn,
      conditionZh: condition.labelZh,
      iconKey: condition.iconKey,
    };

    const prevState = store.getState();
    const shouldUpdateDeckImmediate =
      opts?.syncSeason ||
      prevState.seasonAutoSynced ||
      prevState.weather.fetchedAt === null;

    store.setState({
      weather: snapshot,
      ...(shouldUpdateDeckImmediate
        ? {
            areas: {
              ...prevState.areas,
              deck: {
                ...prevState.areas.deck,
                tempC,
                humidityPct,
              },
            },
          }
        : {}),
    });

    if (opts?.syncSeason) {
      syncSeasonFromCalendar(store, { syncDayNight: opts.syncDayNight });
    } else if (opts?.syncDayNight) {
      syncLiveDayNight(store);
    }

    return snapshot;
  } catch {
    const fallback = buildFallbackWeather(store);
    store.setState({ weather: fallback });
    return fallback;
  } finally {
    clearTimeout(timerId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

/**
 * Starts periodic Open-Meteo Hong Kong weather synchronization and returns a cleanup handle.
 */
export function startWeatherSync(
  store: CabinStore,
  opts?: WeatherSyncOptions,
): () => void {
  const intervalMs = opts?.intervalMs ?? 15 * 60 * 1000;
  let activeController: AbortController | null = null;
  let disposed = false;

  const runSync = (): void => {
    if (disposed) return;
    activeController?.abort();
    activeController = new AbortController();
    void fetchHKWeather(store, {
      timeoutMs: opts?.timeoutMs,
      syncSeason: opts?.syncSeason,
      syncDayNight: opts?.syncDayNight,
      signal: activeController.signal,
    });
  };

  runSync();

  const timerId =
    typeof window !== 'undefined'
      ? window.setInterval(() => {
          if (typeof document !== 'undefined' && document.hidden) return;
          runSync();
        }, intervalMs)
      : null;

  const onVisibilityChange = (): void => {
    if (typeof document === 'undefined' || document.hidden || disposed) return;
    const fetchedAt = store.getState().weather.fetchedAt;
    if (fetchedAt === null || Date.now() - fetchedAt >= intervalMs) {
      runSync();
    }
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  return () => {
    disposed = true;
    activeController?.abort();
    activeController = null;
    if (timerId !== null && typeof window !== 'undefined') {
      window.clearInterval(timerId);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    }
  };
}
