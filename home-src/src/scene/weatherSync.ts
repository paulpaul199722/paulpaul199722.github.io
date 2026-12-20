import type { WeatherSnapshot } from '../types/world';

export interface WeatherSyncController {
  start(): void;
  refresh(): Promise<WeatherSnapshot>;
  getFallbackSnapshot(): WeatherSnapshot;
  dispose(): void;
}

interface OpenMeteoCurrent {
  time: string;
  interval: number;
  temperature_2m: number;
  weather_code: number;
  wind_speed_10m: number;
  precipitation: number;
  is_day: 0 | 1;
}

interface WeatherCacheEntry {
  fetchedAt: number;
  current: OpenMeteoCurrent;
}

interface WmoMapping {
  rainWeight: number;
  mistWeight: number;
  labelZh: string;
  labelEn: string;
}

const OPEN_METEO_HK_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,weather_code,wind_speed_10m,precipitation,is_day&timezone=Asia%2FHong_Kong';
const CACHE_KEY = 'chillpark_hk_weather_v1';
const FRESH_TTL_MS = 900_000; // 15 minutes
const STALE_TTL_MS = 7_200_000; // 2 hours
const FETCH_TIMEOUT_MS = 3_500;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function getHongKongClock(): { hour: number; minute: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Hong_Kong',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    let hour = 12;
    let minute = 0;
    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i];
      if (part.type === 'hour') {
        const parsed = Number.parseInt(part.value, 10);
        if (Number.isFinite(parsed)) hour = parsed % 24;
      } else if (part.type === 'minute') {
        const parsed = Number.parseInt(part.value, 10);
        if (Number.isFinite(parsed)) minute = parsed % 60;
      }
    }
    return { hour, minute };
  } catch {
    const now = new Date();
    return { hour: (now.getUTCHours() + 8) % 24, minute: now.getUTCMinutes() };
  }
}

function mapWmoCode(code: number, precipitation: number): WmoMapping {
  if (code === 0 || code === 1) {
    return { rainWeight: 0, mistWeight: 0, labelZh: '晴', labelEn: 'Clear' };
  }
  if (code === 2 || code === 3) {
    return { rainWeight: 0, mistWeight: 0.18, labelZh: '多雲', labelEn: 'Cloudy' };
  }
  if (code === 45 || code === 48) {
    return { rainWeight: 0, mistWeight: 0.55, labelZh: '薄霧', labelEn: 'Mist' };
  }
  if (code >= 51 && code <= 57) {
    return { rainWeight: 0.35, mistWeight: 0.35, labelZh: '微雨', labelEn: 'Drizzle' };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { rainWeight: 0.75, mistWeight: 0.45, labelZh: '降雨', labelEn: 'Rain' };
  }
  if (code >= 95 && code <= 99) {
    return { rainWeight: 1.0, mistWeight: 0.6, labelZh: '雷雨', labelEn: 'Storm' };
  }
  if (precipitation >= 2.5) {
    return { rainWeight: 0.75, mistWeight: 0.45, labelZh: '降雨', labelEn: 'Rain' };
  }
  if (precipitation > 0) {
    return { rainWeight: 0.35, mistWeight: 0.35, labelZh: '微雨', labelEn: 'Drizzle' };
  }
  return { rainWeight: 0, mistWeight: 0.18, labelZh: '多雲', labelEn: 'Cloudy' };
}

function isValidCurrent(raw: unknown): raw is OpenMeteoCurrent {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;
  return (
    typeof r.temperature_2m === 'number' &&
    Number.isFinite(r.temperature_2m) &&
    typeof r.weather_code === 'number' &&
    Number.isFinite(r.weather_code) &&
    typeof r.wind_speed_10m === 'number' &&
    Number.isFinite(r.wind_speed_10m) &&
    typeof r.precipitation === 'number' &&
    Number.isFinite(r.precipitation) &&
    (r.is_day === 0 || r.is_day === 1)
  );
}

function currentToSnapshot(
  current: OpenMeteoCurrent,
  source: 'live' | 'cache',
  updatedAt: number,
): WeatherSnapshot {
  const mapped = mapWmoCode(current.weather_code, current.precipitation);
  const windKmh = Math.max(0, current.wind_speed_10m);
  return {
    source,
    tempC: Math.round(current.temperature_2m * 10) / 10,
    weatherCode: current.weather_code,
    windKmh: Math.round(windKmh * 10) / 10,
    rainWeight: mapped.rainWeight,
    mistWeight: mapped.mistWeight,
    windNorm: clamp(windKmh / 35, 0.1, 1.0),
    isDay: current.is_day === 1,
    labelZh: mapped.labelZh,
    labelEn: mapped.labelEn,
    updatedAt,
  };
}

function readCache(): WeatherCacheEntry | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const entry = parsed as Record<string, unknown>;
    if (typeof entry.fetchedAt !== 'number' || !Number.isFinite(entry.fetchedAt)) return null;
    if (!isValidCurrent(entry.current)) return null;
    return { fetchedAt: entry.fetchedAt, current: entry.current };
  } catch {
    return null;
  }
}

function writeCache(entry: WeatherCacheEntry): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage quota or private-mode restrictions silently
  }
}

function buildFallbackSnapshot(): WeatherSnapshot {
  const { hour } = getHongKongClock();
  const isDay = hour >= 6 && hour < 18;
  const isDawnMist = hour >= 5 && hour <= 8;
  const defaultWindKmh = 10;
  return {
    source: 'fallback',
    tempC: null,
    weatherCode: 0,
    windKmh: defaultWindKmh,
    rainWeight: 0,
    mistWeight: isDawnMist ? 0.2 : 0.08,
    windNorm: clamp(defaultWindKmh / 35, 0.1, 1.0),
    isDay,
    labelZh: '香港實時',
    labelEn: 'HK Live',
    updatedAt: Date.now(),
  };
}

export function createWeatherSync(
  onUpdate: (snap: WeatherSnapshot) => void,
): WeatherSyncController {
  let disposed = false;
  let started = false;
  let activeController: AbortController | null = null;
  let activeTimeoutId: ReturnType<typeof setTimeout> | null = null;
  let refreshTimerId: ReturnType<typeof setInterval> | null = null;

  function emit(snap: WeatherSnapshot): void {
    if (!disposed) {
      onUpdate(snap);
    }
  }

  function clearActiveFetch(): void {
    if (activeTimeoutId !== null) {
      clearTimeout(activeTimeoutId);
      activeTimeoutId = null;
    }
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
  }

  function getFallbackSnapshot(): WeatherSnapshot {
    return buildFallbackSnapshot();
  }

  async function refresh(): Promise<WeatherSnapshot> {
    if (disposed) {
      return buildFallbackSnapshot();
    }

    clearActiveFetch();

    const controller = new AbortController();
    activeController = controller;
    activeTimeoutId = setTimeout(() => {
      controller.abort();
    }, FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(OPEN_METEO_HK_URL, {
        signal: controller.signal,
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error('non-ok');
      }
      const data = (await response.json()) as { current?: unknown } | null;
      if (!data || !isValidCurrent(data.current)) {
        throw new Error('invalid-payload');
      }
      const now = Date.now();
      writeCache({ fetchedAt: now, current: data.current });
      const liveSnap = currentToSnapshot(data.current, 'live', now);
      emit(liveSnap);
      return liveSnap;
    } catch {
      const cached = readCache();
      const now = Date.now();
      const age = cached ? now - cached.fetchedAt : -1;
      if (cached && age >= 0 && age <= STALE_TTL_MS) {
        const staleSnap = currentToSnapshot(cached.current, 'cache', cached.fetchedAt);
        emit(staleSnap);
        return staleSnap;
      }
      const fallbackSnap = buildFallbackSnapshot();
      emit(fallbackSnap);
      return fallbackSnap;
    } finally {
      if (activeController === controller) {
        if (activeTimeoutId !== null) {
          clearTimeout(activeTimeoutId);
          activeTimeoutId = null;
        }
        activeController = null;
      }
    }
  }

  function start(): void {
    if (disposed || started) return;
    started = true;

    const now = Date.now();
    const cached = readCache();

    if (cached) {
      const age = now - cached.fetchedAt;
      if (age >= 0 && age < FRESH_TTL_MS) {
        emit(currentToSnapshot(cached.current, 'cache', cached.fetchedAt));
      } else if (age >= 0 && age <= STALE_TTL_MS) {
        emit(currentToSnapshot(cached.current, 'cache', cached.fetchedAt));
        void refresh();
      } else {
        void refresh();
      }
    } else {
      void refresh();
    }

    refreshTimerId = setInterval(() => {
      if (disposed) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      void refresh();
    }, FRESH_TTL_MS);
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    clearActiveFetch();
    if (refreshTimerId !== null) {
      clearInterval(refreshTimerId);
      refreshTimerId = null;
    }
  }

  return {
    start,
    refresh,
    getFallbackSnapshot,
    dispose,
  };
}
