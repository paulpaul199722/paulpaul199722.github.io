import {
  CABIN_AREAS_BY_ID,
  CABIN_PROPS,
  CABIN_PROPS_BY_NAME,
  type AreaId,
  type CabinAreaSpec,
  type PortalLinkSpec,
  type PropNodeName,
} from '../scene/cabinContract';
import {
  GOSHUIN_STAMPS,
  JAPAN_PROPS_BY_NAME,
  JAPAN_ZONES,
  JAPAN_ZONES_BY_ID,
  VENDING_DRINKS,
  type GoshuinStampId,
  type JapanPropNodeName,
  type JapanZoneId,
  type OmikujiFortune,
} from '../scene/japanContract';
import {
  SEASON_ORDER,
  type CabinState,
  type CabinStore,
  type CameraPerspective,
  type Lang,
  type QualityMode,
  type SeasonName,
  type ViewMode,
} from '../state/cabinStore';
import {
  TOTAL_COLLECTIBLE_CRANES,
  TOTAL_GOSHUIN_STAMPS,
  type GameState,
  type GameStore,
} from '../state/gameStore';
import {
  getCabinPropCompactVerb,
  getClockSweepLabel,
  getHearthStageLabel,
  getJapanPropActionVerb,
  getJapanZoneShortLabel,
  getMirrorHaloLabel,
  getPropActionLabel,
  getPropDisplayName,
  getVinylMoodLabel,
} from '../i18n/strings';
import { mapWmoWeatherCode, type WeatherIconKey } from '../state/weatherSync';

export type HearthStage = 0 | 1 | 2;
export type VinylMood = 'hearth' | 'rain' | 'lofi';
export type MirrorHaloMode = 0 | 1 | 2;

export interface HudCallbacks {
  onViewModeChange: (mode: ViewMode) => void;
  onSelectArea: (areaId: AreaId, enter?: boolean) => void;
  onExitExterior: () => void;
  onSeasonSelect: (season: SeasonName) => void;
  onSeasonSlider: (value: number) => void;
  onTimeOfDayToggle: () => void;
  onAudioToggle: () => void;
  onSyncLiveWeather: () => void;
  onTriggerProp: (propName: PropNodeName) => void;
  onSetPropValue: (propName: PropNodeName, value: number | boolean) => void;
  readonly onInspectProp?: (propName: PropNodeName | null) => void;
  readonly onSetHearthStage?: (stage: HearthStage) => void;
  readonly onSetVinylMood?: (mood: VinylMood) => void;
  readonly onToggleCinemaTour?: () => void;
  readonly onCapturePostcard?: () => void;
  readonly onVirtualMove?: (strafeX: number, forwardY: number) => void;
  readonly onQualityModeToggle?: () => void;
  readonly onQualityModeChange?: (mode: QualityMode) => void;
  readonly onStartGame?: () => void;
  readonly onDismissTitleToDiorama?: () => void;
  readonly onFlyToJapanZone?: (zoneId: JapanZoneId, enterPlay?: boolean) => void;
  readonly onTriggerJapanProp?: (propName: JapanPropNodeName) => void;
  readonly onTriggerNearby?: () => void;
  readonly onHop?: () => void;
  readonly onPlaySfx?: (kind: string) => void;
}

export type CabinHudCallbacks = HudCallbacks;

export interface CabinHud {
  update(): void;
  dispose(): void;
}

export interface CabinHudOptions {
  t?: (key: string, lang: Lang) => string;
  readonly gameStore?: GameStore | null;
  readonly getNearbyJapanProp?: () => JapanPropNodeName | null;
}

export type HudOptions = CabinHudOptions;

interface V2StateExtras {
  readonly hearthStage?: HearthStage;
  readonly vinylMood?: VinylMood;
  readonly atriumPendantOn?: boolean;
  readonly espressoBrewing?: boolean;
  readonly espressoBrewProgress?: number;
  readonly espressoCupReady?: boolean;
  readonly espressoSteamLevel?: number;
  readonly clockSmoothSweep?: boolean;
  readonly terraceTubOn?: boolean;
  readonly wellnessMirrorMode?: MirrorHaloMode;
  readonly stringLightsOn?: boolean;
  readonly inspectingProp?: PropNodeName | null;
  readonly cinemaTourActive?: boolean;
  readonly discoveredProps?: readonly PropNodeName[];
}

interface ResolvedV2State {
  readonly hearthStage: HearthStage;
  readonly vinylMood: VinylMood;
  readonly atriumPendantOn: boolean;
  readonly espressoBrewing: boolean;
  readonly espressoBrewProgress: number;
  readonly espressoCupReady: boolean;
  readonly clockSmoothSweep: boolean;
  readonly terraceTubOn: boolean;
  readonly wellnessMirrorMode: MirrorHaloMode;
  readonly stringLightsOn: boolean;
  readonly inspectingProp: PropNodeName | null;
  readonly cinemaTourActive: boolean;
  readonly discoveredProps: readonly PropNodeName[];
}

type MoodKind = 'happy' | 'neutral' | 'alert';

const METER_DOT_COUNT = 14;
const TEMP_METER_MIN = 8;
const TEMP_METER_MAX = 34;
const TOTAL_DISCOVERABLE_PROPS = CABIN_PROPS.length;

const HEARTH_STAGES: readonly HearthStage[] = [0, 1, 2] as const;
const VINYL_MOODS: readonly VinylMood[] = ['hearth', 'rain', 'lofi'] as const;
const MIRROR_MODES: readonly MirrorHaloMode[] = [0, 1, 2] as const;

const ROOM_PILL_ORDER: readonly AreaId[] = [
  'living',
  'study',
  'loft',
  'wellness',
  'deck',
] as const;

const VIEW_MODE_ORDER: readonly ViewMode[] = [
  'isometric',
  'cutaway',
  'interior',
] as const;

const PROPS_BY_AREA: Readonly<Record<AreaId, readonly PropNodeName[]>> = {
  living: CABIN_PROPS.filter((p) => p.areaId === 'living').map((p) => p.nodeName),
  study: CABIN_PROPS.filter((p) => p.areaId === 'study').map((p) => p.nodeName),
  loft: CABIN_PROPS.filter((p) => p.areaId === 'loft').map((p) => p.nodeName),
  wellness: CABIN_PROPS.filter((p) => p.areaId === 'wellness').map((p) => p.nodeName),
  deck: CABIN_PROPS.filter((p) => p.areaId === 'deck').map((p) => p.nodeName),
};

const PORTAL_META: Readonly<
  Record<
    PortalLinkSpec['id'],
    { descEn: string; descZh: string; badgeEn: string; badgeZh: string }
  >
> = {
  chillpark: {
    descEn: 'Return to the ChillPark indie app studio hub & showcase.',
    descZh: '返回 ChillPark 獨立應用工作室主頁與作品總覽。',
    badgeEn: 'Studio Hub · /',
    badgeZh: '主頁入口 · /',
  },
  onetake: {
    descEn: 'Hong Kong Part A driving written test trainer with 300 past-paper questions.',
    descZh: '香港甲部學車筆試溫習工具，收錄 300 條精選真題與路牌圖解。',
    badgeEn: 'HK Driving · /1takepass/',
    badgeZh: '學車筆試 · /1takepass/',
  },
  pillsreminder: {
    descEn: 'Daily medication log & gentle reminder schedule synced to your routine.',
    descZh: '每日服藥打卡與提醒清單，養成安心規律作息。',
    badgeEn: 'Health Log · /pillsreminder/',
    badgeZh: '食藥提醒 · /pillsreminder/',
  },
  workout: {
    descEn: 'Focused strength & conditioning session tracker for daily training.',
    descZh: '簡潔專注的重量與體能訓練紀錄，追蹤每次進步。',
    badgeEn: 'Training · /workout/',
    badgeZh: '健身紀錄 · /workout/',
  },
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function readV2State(state: CabinState): ResolvedV2State {
  const ext = state as CabinState & V2StateExtras;
  const rawStage = ext.hearthStage;
  const hearthStage: HearthStage =
    rawStage === 0 || rawStage === 1 || rawStage === 2
      ? rawStage
      : state.fireplaceOn
        ? 2
        : 0;
  const rawMood = ext.vinylMood;
  const vinylMood: VinylMood =
    rawMood === 'hearth' || rawMood === 'rain' || rawMood === 'lofi'
      ? rawMood
      : 'hearth';
  const rawMirror = ext.wellnessMirrorMode;
  const wellnessMirrorMode: MirrorHaloMode =
    rawMirror === 0 || rawMirror === 1 || rawMirror === 2 ? rawMirror : 1;

  return {
    hearthStage,
    vinylMood,
    atriumPendantOn: ext.atriumPendantOn ?? true,
    espressoBrewing: Boolean(ext.espressoBrewing),
    espressoBrewProgress: clamp(ext.espressoBrewProgress ?? 0, 0, 1),
    espressoCupReady: Boolean(ext.espressoCupReady),
    clockSmoothSweep: ext.clockSmoothSweep ?? true,
    terraceTubOn: ext.terraceTubOn ?? true,
    wellnessMirrorMode,
    stringLightsOn: ext.stringLightsOn ?? true,
    inspectingProp: ext.inspectingProp ?? null,
    cinemaTourActive: Boolean(ext.cinemaTourActive),
    discoveredProps: Array.isArray(ext.discoveredProps) ? ext.discoveredProps : [],
  };
}

function isTouchDevice(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

function isMobileViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 768;
}

let hkDateFormatter: Intl.DateTimeFormat | null = null;
let hkClockMinFormatter: Intl.DateTimeFormat | null = null;
let hkClockSecFormatter: Intl.DateTimeFormat | null = null;
try {
  hkDateFormatter = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Hong_Kong',
  });
  hkClockMinFormatter = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Hong_Kong',
  });
  hkClockSecFormatter = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Hong_Kong',
  });
} catch {
  hkDateFormatter = null;
  hkClockMinFormatter = null;
  hkClockSecFormatter = null;
}

function formatHKDate(now: Date): string {
  if (hkDateFormatter) {
    try {
      const parts = hkDateFormatter.formatToParts(now);
      const day = parts.find((p) => p.type === 'day')?.value ?? '';
      const month = parts.find((p) => p.type === 'month')?.value ?? '';
      const year = parts.find((p) => p.type === 'year')?.value ?? '';
      if (day && month && year) {
        return `${day} ${month} ${year}`;
      }
    } catch {
      // Fallback to local clock formatting
    }
  }
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${now.getDate()} ${months[now.getMonth()] ?? 'Dec'} ${now.getFullYear()}`;
}

function formatHKClock(now: Date, includeSeconds = false): string {
  const formatter = includeSeconds ? hkClockSecFormatter : hkClockMinFormatter;
  if (formatter) {
    try {
      return formatter.format(now);
    } catch {
      // Fallback below
    }
  }
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  if (!includeSeconds) return `${h}:${m}`;
  const s = String(now.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function evalMood(
  value: number,
  range: readonly [number, number],
  nearMargin: number,
): MoodKind {
  const [min, max] = range;
  if (value >= min && value <= max) return 'happy';
  const dist = value < min ? min - value : value - max;
  return dist <= nearMargin ? 'neutral' : 'alert';
}

function computeMeterActiveCount(
  value: number,
  min: number,
  max: number,
): number {
  const ratio = clamp((value - min) / (max - min), 0, 1);
  return clamp(Math.round(ratio * METER_DOT_COUNT), 1, METER_DOT_COUNT);
}

// ---------------------------------------------------------------------------
// Minimalist Inline SVG Icons (crisp 1.75-1.95 stroke, zero external deps)
// ---------------------------------------------------------------------------

function svgWeatherIcon(iconKey: WeatherIconKey): string {
  switch (iconKey) {
    case 'clear-day':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>';
    case 'clear-night':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>';
    case 'partly-cloudy-day':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5v1.8M5.6 5.6l1.3 1.3M3 12h1.8M17.5 6.5l1.3-1.3"/><path d="M9.5 11a3.5 3.5 0 0 1 5.8-2.6"/><path d="M8.5 19h8.2a3.3 3.3 0 0 0 .5-6.5 4.8 4.8 0 0 0-9.2-1A3.6 3.6 0 0 0 8.5 19Z"/></svg>';
    case 'partly-cloudy-night':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.8 4.2a4.6 4.6 0 0 0 4 4.8 5 5 0 0 1-4.8-1.4A4.6 4.6 0 0 1 15.8 4.2Z"/><path d="M7.5 19h9a3.5 3.5 0 0 0 .6-6.9 5 5 0 0 0-9.6-1.1A3.8 3.8 0 0 0 7.5 19Z"/></svg>';
    case 'cloudy':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18.5h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 9.2 4.2 4.2 0 0 0 7 18.5Z"/></svg>';
    case 'fog':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 14h11a3.5 3.5 0 0 0 .5-7A5 5 0 0 0 8.3 5.7 3.8 3.8 0 0 0 6.5 14Z"/><path d="M4 17.5h16M6 20.5h12"/></svg>';
    case 'drizzle':
    case 'rain':
    case 'showers':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M8.5 17.5 7.5 20.5M12.5 17.5l-1 3M16.5 17.5l-1 3"/></svg>';
    case 'sleet':
    case 'snow':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><circle cx="8.5" cy="18.5" r="0.9" fill="currentColor"/><circle cx="12.5" cy="19.5" r="0.9" fill="currentColor"/><circle cx="16.5" cy="18.5" r="0.9" fill="currentColor"/></svg>';
    case 'thunderstorm':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M12.8 14.2 10 18.4h3l-1.2 3.4"/></svg>';
  }
}

const SVG_DROPLET_MINI =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8S6 9.6 6 14.2a6 6 0 0 0 12 0C18 9.6 12 2.8 12 2.8Z"/></svg>';

const SVG_THERMOMETER =
  '<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z"/><path d="M12 10v6"/><circle cx="12" cy="17.5" r="1.5" fill="currentColor"/></svg>';

const SVG_DROPLETS =
  '<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.6S6.5 9.2 6.5 13.8a5.5 5.5 0 0 0 11 0C17.5 9.2 12 2.6 12 2.6Z"/><path d="M9.6 14.4a2.5 2.5 0 0 0 2.4 2.2"/></svg>';

function svgMood(mood: MoodKind): string {
  if (mood === 'happy') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.5 14.6a4.4 4.4 0 0 0 7 0"/></svg>';
  }
  if (mood === 'neutral') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M9 15h6"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.8 16a4.2 4.2 0 0 1 6.4 0"/></svg>';
}

const SVG_SUN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>';

const SVG_MOON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>';

const SVG_VOLUME_ON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.6 6a8.5 8.5 0 0 1 0 12"/></svg>';

const SVG_VOLUME_OFF =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';

const SVG_SLIDERS =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="currentColor"/><circle cx="15" cy="17" r="2.2" fill="currentColor"/></svg>';

const SVG_CLOSE =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

const SVG_ARROW_UP_RIGHT =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

const SVG_ARROW_LEFT =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';

const SVG_ENTER_ROOM =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5M15 12H3"/></svg>';

const SVG_FLAME =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8c.5 3.4 4.8 5.2 4.8 10A4.8 4.8 0 1 1 7.2 12.8c0-2.1 1-3.8 2.4-5.2-.1 1.6.7 2.6 1.7 3 .2-2.2 0-5.1.7-7.8Z"/></svg>';

const SVG_DISC =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/></svg>';

const SVG_LAMP =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3Z"/></svg>';

const SVG_PENDANT =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5v5.5"/><path d="M5.5 15.5a6.5 6.5 0 0 1 13 0H5.5Z"/><path d="M9.5 15.5a2.5 2.5 0 0 0 5 0"/></svg>';

const SVG_COFFEE =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h11v5.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 15.5V10Z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M8.5 6.5c0-1 .8-1.4.8-2.5M12.5 6.5c0-1 .8-1.4.8-2.5"/></svg>';

const SVG_CLOCK =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>';

const SVG_MIRROR =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="7"/><path d="m9.5 9.5 5-3M9.5 14l4.5-2.7"/></svg>';

const SVG_TUB =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5h16v2.2a4.8 4.8 0 0 1-4.8 4.8H8.8A4.8 4.8 0 0 1 4 14.7v-2.2Z"/><path d="M8.5 8.5c0-1.1.9-1.5.9-2.8M12 8.5c0-1.1.9-1.5.9-2.8M15.5 8.5c0-1.1.9-1.5.9-2.8"/></svg>';

const SVG_STRING_LIGHTS =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5c4.5 4.2 13.5 4.2 18 0"/><circle cx="7" cy="11.5" r="1.5"/><circle cx="12" cy="13.2" r="1.5"/><circle cx="17" cy="11.5" r="1.5"/></svg>';

const SVG_PILL =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>';

const SVG_DUMBBELL =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>';

const SVG_DOOR =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18M6 20V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15"/><path d="M12 4v16M9 12h.01"/></svg>';

const SVG_REFRESH =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-15.4-6.3L3 8.3"/><path d="M3 3v5.3h5.3"/><path d="M3 12a9 9 0 0 0 15.4 6.3L21 15.7"/><path d="M21 21v-5.3h-5.3"/></svg>';

const SVG_SPARKLES =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 13.9 8.6 19.5 10.5 13.9 12.4 12 18 10.1 12.4 4.5 10.5 10.1 8.6 12 3Z"/><path d="M19 3v3M17.5 4.5h3"/></svg>';

const SVG_INSPECT =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>';

const SVG_TOUR_PLAY =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="10.2,8.6 16,12 10.2,15.4" fill="currentColor" stroke="none"/></svg>';

const SVG_TOUR_STOP =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" stroke="none"/></svg>';

const SVG_CAMERA =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.6-2h4.8L16 6h1.5A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="13" r="3.4"/></svg>';

const SVG_CHECK =
  '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

const SVG_QUALITY_ECO =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4.5 13.5h6.8L10 22l9.5-11.5h-6.8L13 2Z"/></svg>';

const SVG_QUALITY_ULTRA =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 14.3 9.7 21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z"/></svg>';

const SVG_HOP_UP =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 13 5-5 5 5"/><path d="M12 8v10"/><path d="M8 20h8" opacity="0.55"/></svg>';

const SVG_ACT_SPARK =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 14.4 9.6 21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z"/></svg>';

const SVG_PLAY_TRI =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>';

const SVG_TORII_MINI =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5c5.5 1.4 12.5 1.4 18 0"/><path d="M5 10.5h14"/><path d="M7.5 7.5v13M16.5 7.5v13"/><path d="M12 7.5v3"/></svg>';

const SVG_BELL_MINI =
  '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 16H6l1.5-2.5V10a4.5 4.5 0 0 1 9 0v3.5L18 16Z"/><path d="M10 19a2 2 0 0 0 4 0"/><path d="M12 3v2"/></svg>';

const SVG_FESTIVAL_LANTERN =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 21h4"/><rect x="6.5" y="6" width="11" height="12" rx="5"/><path d="M6.8 10h10.4M6.8 14h10.4"/></svg>';

const JAPAN_ZONE_ORDER: readonly JapanZoneId[] = [
  'torii_plaza',
  'zen_garden',
  'inari_shrine',
  'onsen_grove',
] as const;

const CHILLPARK_ECOSYSTEM_LINKS: readonly {
  readonly id: PortalLinkSpec['id'];
  readonly href: string;
  readonly labelZh: string;
  readonly labelEn: string;
}[] = [
  { id: 'chillpark', href: '/', labelZh: 'ChillPark', labelEn: 'ChillPark' },
  { id: 'onetake', href: '/1takepass/', labelZh: '1TakePass', labelEn: '1TakePass' },
  { id: 'workout', href: '/workout/', labelZh: 'Workout', labelEn: 'Workout' },
  {
    id: 'pillsreminder',
    href: '/pillsreminder/',
    labelZh: 'PillsReminder',
    labelEn: 'PillsReminder',
  },
];

function getJapanPropActionIcon(propName: JapanPropNodeName): string {
  switch (propName) {
    case 'Prop_Torii_Gate':
      return SVG_TORII_MINI;
    case 'Prop_Inari_Shrine':
      return SVG_BELL_MINI;
    case 'Prop_Tea_Pavilion':
      return SVG_COFFEE;
    case 'Prop_Onsen_Pool':
      return SVG_TUB;
    default:
      return SVG_ACT_SPARK;
  }
}

// ---------------------------------------------------------------------------
// Bilingual Helpers (with optional external `t` resolver override)
// ---------------------------------------------------------------------------

function labelWithResolver(
  t: ((key: string, lang: Lang) => string) | undefined,
  key: string,
  lang: Lang,
  fallbackZh: string,
  fallbackEn: string,
): string {
  if (t) {
    const resolved = t(key, lang);
    if (resolved && resolved !== key) {
      return resolved;
    }
  }
  return lang === 'zh' ? fallbackZh : fallbackEn;
}

function getSeasonLabel(
  season: SeasonName,
  lang: Lang,
  t?: (key: string, lang: Lang) => string,
): string {
  switch (season) {
    case 'spring':
      return labelWithResolver(t, 'season.spring', lang, '春', 'Spring');
    case 'summer':
      return labelWithResolver(t, 'season.summer', lang, '夏', 'Summer');
    case 'autumn':
      return labelWithResolver(t, 'season.autumn', lang, '秋', 'Autumn');
    case 'winter':
      return labelWithResolver(t, 'season.winter', lang, '冬', 'Winter');
  }
}

function getViewModeLabel(
  mode: ViewMode,
  lang: Lang,
  t?: (key: string, lang: Lang) => string,
): string {
  switch (mode) {
    case 'isometric':
      return labelWithResolver(
        t,
        'hud.viewMode.isometric',
        lang,
        '微縮全景',
        'Diorama',
      );
    case 'cutaway':
      return labelWithResolver(
        t,
        'hud.viewMode.cutaway',
        lang,
        '屋頂剖面',
        'Cutaway',
      );
    case 'interior':
      return labelWithResolver(
        t,
        'hud.viewMode.interior',
        lang,
        '走入木屋',
        'Enter Cabin',
      );
  }
}

function getRoomFullLabel(
  room: AreaId | 'exterior',
  lang: Lang,
  t?: (key: string, lang: Lang) => string,
): string {
  switch (room) {
    case 'exterior':
      return labelWithResolver(t, 'area.exterior', lang, '室外全景', 'Exterior');
    case 'living':
      return labelWithResolver(t, 'area.living', lang, '客廳壁爐', 'Living & Hearth');
    case 'study':
      return labelWithResolver(t, 'area.study', lang, '書房工作站', 'Study & Workbench');
    case 'loft':
      return labelWithResolver(t, 'area.loft', lang, '閣樓睡房', 'Loft Bedroom');
    case 'wellness':
      return labelWithResolver(t, 'area.wellness', lang, '訓練角落', 'Wellness Corner');
    case 'deck':
      return labelWithResolver(t, 'area.deck', lang, '戶外露台庭園', 'Deck & Garden');
  }
}

function getRoomShortLabel(
  room: AreaId | 'exterior',
  lang: Lang,
  t?: (key: string, lang: Lang) => string,
): string {
  const full = getRoomFullLabel(room, lang, t);
  if (lang === 'zh') {
    if (room === 'deck') return '露台';
    return full.slice(0, 2);
  }
  const head = full.split(/[&\s]+/)[0];
  return head || full;
}

function getPropPromptLabel(propName: PropNodeName, state: CabinState): string {
  const v2 = readV2State(state);
  if (propName === 'Prop_Main_Dimmer') {
    const pct = Math.round(state.mainLightDimmer * 100);
    return state.lang === 'zh'
      ? `切換暖光亮度（${pct}%）`
      : `Cycle Main Dimmer (${pct}%)`;
  }
  return getPropActionLabel(
    propName,
    {
      ...state,
      hearthStage: v2.hearthStage,
      atriumPendantOn: v2.atriumPendantOn,
      espressoBrewing: v2.espressoBrewing,
      espressoCupReady: v2.espressoCupReady,
      clockSmoothSweep: v2.clockSmoothSweep,
      terraceTubOn: v2.terraceTubOn,
      wellnessMirrorMode: v2.wellnessMirrorMode,
      stringLightsOn: v2.stringLightsOn,
    },
    state.lang,
  );
}

// ---------------------------------------------------------------------------
// Telemetry Card Sub-Controller (Fine-Grained DOM Patching, Zero Flicker)
// ---------------------------------------------------------------------------

interface MountedCardRefs {
  areaId: AreaId;
  rootEl: HTMLElement;
  sheetHandleEl: HTMLDivElement;
  disposeSwipe: () => void;
  subNameEl: HTMLSpanElement;
  statusBadgeEl: HTMLSpanElement;
  closeBtn: HTMLButtonElement;
  tempValEl: HTMLSpanElement;
  tempMoodEl: HTMLSpanElement;
  tempMeterEl: HTMLDivElement;
  tempDots: HTMLSpanElement[];
  humValEl: HTMLSpanElement;
  humMoodEl: HTMLSpanElement;
  humMeterEl: HTMLDivElement;
  humDots: HTMLSpanElement[];
  sliderInput: HTMLInputElement | null;
  sliderLabelEl: HTMLSpanElement | null;
  sliderPctEl: HTMLSpanElement | null;
  sliderProp: 'Prop_Main_Dimmer' | 'Prop_Loft_Blinds' | null;
  isDraggingSlider: boolean;
  toggleButtons: Map<string, HTMLButtonElement>;
  inspectButtons: Array<{ propName: PropNodeName; btn: HTMLButtonElement }>;
  portalLinks: Array<{
    el: HTMLAnchorElement;
    labelSpan: HTMLSpanElement;
    portal: PortalLinkSpec;
  }>;
  // v2 Living controls
  hearthHeadingEl: HTMLSpanElement | null;
  hearthStageBtns: Map<HearthStage, HTMLButtonElement>;
  vinylMoodRowEl: HTMLDivElement | null;
  vinylMoodBtns: Map<VinylMood, HTMLButtonElement>;
  espressoProgressTrackEl: HTMLDivElement | null;
  espressoProgressFillEl: HTMLDivElement | null;
  // v2 Study clock widget
  studyClockHeadingEl: HTMLSpanElement | null;
  studyClockBadgeEl: HTMLSpanElement | null;
  // v2 Wellness backlit mirror 3-mode selector
  mirrorHeadingEl: HTMLSpanElement | null;
  mirrorModeBtns: Map<MirrorHaloMode, HTMLButtonElement>;
  ctaBtn: HTMLButtonElement;
  ctaLabelSpan: HTMLSpanElement;
  lastTempMood: MoodKind | null;
  lastHumMood: MoodKind | null;
  lastTempCount: number;
  lastHumCount: number;
  lastCardLang: Lang | null;
  lastWarmHighlight: boolean | null;
  lastSliderPct: number;
  lastHearthStage: HearthStage | null;
  lastVinylMood: VinylMood | null;
  lastVinylVisible: boolean | null;
  lastEspressoShow: boolean | null;
  lastEspressoReady: boolean | null;
  lastMirrorMode: MirrorHaloMode | null;
}

// ---------------------------------------------------------------------------
// Close-Up Prop Inspector Sub-Controller
// ---------------------------------------------------------------------------

interface MountedInspectorRefs {
  propName: PropNodeName;
  rootEl: HTMLDivElement;
  sheetHandleEl: HTMLDivElement;
  disposeSwipe: () => void;
  zoneBadgeEl: HTMLSpanElement;
  titleEl: HTMLSpanElement;
  closeBtn: HTMLButtonElement;
  closeLabelEl: HTMLSpanElement;
  hearthBtns: Map<HearthStage, HTMLButtonElement>;
  vinylMoodBtns: Map<VinylMood, HTMLButtonElement>;
  mirrorBtns: Map<MirrorHaloMode, HTMLButtonElement>;
  clockSweepBtns: Map<'sweep' | 'tick', HTMLButtonElement>;
  clockReadoutEl: HTMLSpanElement | null;
  primaryActionBtn: HTMLButtonElement | null;
  espressoProgressTrackEl: HTMLDivElement | null;
  espressoProgressFillEl: HTMLDivElement | null;
  sliderInput: HTMLInputElement | null;
  sliderPctEl: HTMLSpanElement | null;
  isDraggingSlider: boolean;
  weatherReadoutEl: HTMLSpanElement | null;
  portalLinks: Array<{
    el: HTMLAnchorElement;
    labelSpan: HTMLSpanElement;
    portal: PortalLinkSpec;
  }>;
  lastLang: Lang | null;
  lastHearthStage: HearthStage | null;
  lastVinylMood: VinylMood | null;
  lastMirrorMode: MirrorHaloMode | null;
  lastClockSweep: boolean | null;
  lastEspressoShow: boolean | null;
  lastEspressoReady: boolean | null;
  lastSliderPct: number;
}

// ---------------------------------------------------------------------------
// Native Mobile Swipe-Down-to-Dismiss Sheet Gesture Helper
// ---------------------------------------------------------------------------

interface SheetSwipeConfig {
  readonly sheetEl: HTMLElement;
  readonly scrollEl: HTMLElement;
  readonly handleEl: HTMLElement | null;
  readonly headerEl: HTMLElement | null;
  readonly isEnabled: () => boolean;
  readonly isReducedMotion: () => boolean;
  readonly onDismiss: () => void;
  readonly onDragProgress?: (ratio01: number | null) => void;
}

function attachSheetSwipeDismiss(cfg: SheetSwipeConfig): () => void {
  const DISMISS_DISTANCE_PX = 64;
  const DISMISS_VELOCITY_PX_MS = 0.45;
  const DRAG_ENGAGE_HANDLE_PX = 3;
  const DRAG_ENGAGE_BODY_PX = 8;

  let activePointerId: number | null = null;
  let startedOnHandle = false;
  let startX = 0;
  let startY = 0;
  let prevY = 0;
  let prevTime = 0;
  let velocityY = 0;
  let currentDy = 0;
  let isDragging = false;
  let springTimer: number | null = null;
  let suppressClickUntil = 0;
  let windowListenersAttached = false;

  const clearSpringTimer = (): void => {
    if (springTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(springTimer);
      springTimer = null;
    }
  };

  const detachWindowTrackers = (): void => {
    if (!windowListenersAttached || typeof window === 'undefined') return;
    windowListenersAttached = false;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
  };

  const resetInlineTransform = (): void => {
    clearSpringTimer();
    cfg.sheetEl.classList.remove('is-sheet-dragging');
    cfg.sheetEl.style.transform = '';
    cfg.sheetEl.style.transition = '';
    cfg.onDragProgress?.(null);
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    if (!cfg.isEnabled()) {
      activePointerId = null;
      detachWindowTrackers();
      if (isDragging) {
        isDragging = false;
        resetInlineTransform();
      }
      return;
    }

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!isDragging) {
      if (!startedOnHandle && dy < -4) {
        activePointerId = null;
        detachWindowTrackers();
        return;
      }
      if (!startedOnHandle && cfg.scrollEl.scrollTop > 1) {
        activePointerId = null;
        detachWindowTrackers();
        return;
      }
      const threshold = startedOnHandle
        ? DRAG_ENGAGE_HANDLE_PX
        : DRAG_ENGAGE_BODY_PX;
      if (dy < threshold) return;
      if (!startedOnHandle && dy <= Math.abs(dx) * 1.1) {
        if (Math.abs(dx) > 10) {
          activePointerId = null;
          detachWindowTrackers();
        }
        return;
      }

      isDragging = true;
      cfg.sheetEl.classList.add('is-sheet-dragging');
      cfg.sheetEl.style.transition = '';
      if (!startedOnHandle) {
        try {
          cfg.sheetEl.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture error
        }
      }
    }

    const now = performance.now();
    const dtMs = Math.max(1, now - prevTime);
    const instVy = (e.clientY - prevY) / dtMs;
    velocityY = velocityY * 0.4 + instVy * 0.6;
    prevY = e.clientY;
    prevTime = now;

    currentDy = Math.max(0, dy);
    cfg.sheetEl.style.transform = `translate3d(0, ${Math.round(currentDy)}px, 0)`;
    cfg.onDragProgress?.(clamp(currentDy / 240, 0, 1));
  };

  const finishDrag = (e: PointerEvent, cancelled: boolean): void => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    const wasDragging = isDragging;
    const finalDy = currentDy;
    const finalVy = velocityY;
    activePointerId = null;
    isDragging = false;
    startedOnHandle = false;
    detachWindowTrackers();

    try {
      if (cfg.sheetEl.hasPointerCapture(e.pointerId)) {
        cfg.sheetEl.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic capture release error
    }

    if (!wasDragging) return;

    suppressClickUntil = performance.now() + 80;
    cfg.sheetEl.classList.remove('is-sheet-dragging');

    const shouldDismiss =
      !cancelled &&
      (finalDy > DISMISS_DISTANCE_PX ||
        (finalDy > 16 && finalVy > DISMISS_VELOCITY_PX_MS));

    if (shouldDismiss) {
      resetInlineTransform();
      cfg.onDismiss();
      return;
    }

    cfg.onDragProgress?.(null);
    if (cfg.isReducedMotion()) {
      resetInlineTransform();
      return;
    }
    cfg.sheetEl.style.transition =
      'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
    cfg.sheetEl.style.transform = 'translate3d(0, 0, 0)';
    clearSpringTimer();
    if (typeof window !== 'undefined') {
      springTimer = window.setTimeout(() => {
        springTimer = null;
        cfg.sheetEl.style.transform = '';
        cfg.sheetEl.style.transition = '';
      }, 240);
    }
  };

  const onPointerUp = (e: PointerEvent): void => finishDrag(e, false);
  const onPointerCancel = (e: PointerEvent): void => finishDrag(e, true);

  const onPointerDown = (e: PointerEvent): void => {
    if (!cfg.isEnabled()) return;
    if (activePointerId !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('input, select, textarea')) return;

    const onHandle = Boolean(
      cfg.handleEl && (target === cfg.handleEl || cfg.handleEl.contains(target)),
    );
    const onHeader = Boolean(
      cfg.headerEl && (target === cfg.headerEl || cfg.headerEl.contains(target)),
    );
    if (!onHandle && !onHeader && cfg.scrollEl.scrollTop > 1) {
      return;
    }

    clearSpringTimer();
    activePointerId = e.pointerId;
    startedOnHandle = onHandle;
    startX = e.clientX;
    startY = e.clientY;
    prevY = e.clientY;
    prevTime = performance.now();
    velocityY = 0;
    currentDy = 0;
    isDragging = false;

    if (onHandle) {
      try {
        cfg.sheetEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic capture error
      }
    }

    if (typeof window !== 'undefined' && !windowListenersAttached) {
      windowListenersAttached = true;
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerUp, { passive: true });
      window.addEventListener('pointercancel', onPointerCancel, { passive: true });
    }
  };

  const onTouchMove = (e: TouchEvent): void => {
    if (isDragging && e.cancelable) {
      e.preventDefault();
    }
  };

  const onClickCapture = (e: MouseEvent): void => {
    if (performance.now() < suppressClickUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  cfg.sheetEl.addEventListener('pointerdown', onPointerDown);
  cfg.sheetEl.addEventListener('touchmove', onTouchMove, { passive: false });
  cfg.sheetEl.addEventListener('click', onClickCapture, true);

  return () => {
    activePointerId = null;
    isDragging = false;
    detachWindowTrackers();
    clearSpringTimer();
    cfg.sheetEl.removeEventListener('pointerdown', onPointerDown);
    cfg.sheetEl.removeEventListener('touchmove', onTouchMove);
    cfg.sheetEl.removeEventListener('click', onClickCapture, true);
    resetInlineTransform();
  };
}

export function createCabinHud(
  store: CabinStore,
  callbacks: HudCallbacks,
  options?: CabinHudOptions,
): CabinHud {
  const t = options?.t;
  const gameStore = options?.gameStore ?? null;
  const getNearbyJapanProp = options?.getNearbyJapanProp;
  const hasJapanZones = Boolean(gameStore || callbacks.onFlyToJapanZone);
  const hudTopRoot =
    typeof document !== 'undefined' ? document.getElementById('hud-top') : null;
  const hudControlsRoot =
    typeof document !== 'undefined'
      ? document.getElementById('hud-controls')
      : null;
  const cardRoot =
    typeof document !== 'undefined' ? document.getElementById('card-root') : null;
  const promptRoot =
    typeof document !== 'undefined'
      ? document.getElementById('prompt-root')
      : null;
  const portalModalRoot =
    typeof document !== 'undefined'
      ? document.getElementById('portal-modal-root')
      : null;

  const overlayHost =
    typeof document !== 'undefined'
      ? (document.getElementById('hud-root') ??
        document.getElementById('cabin-main') ??
        document.body)
      : null;

  let disposed = false;
  let drawerOpen = false;
  let discoveryOpen = false;
  let previewLastOmikujiOpen = false;
  let isDraggingSeasonSlider = false;
  let weatherSyncFeedbackUntil = 0;
  let weatherSyncTimer: number | null = null;
  let toastTimer: number | null = null;
  let clockInterval: number | null = null;
  let lastWeatherIconKey: WeatherIconKey | null = null;
  let lastHudLang: Lang | null = null;
  let lastTimeOfDayRendered: CabinState['timeOfDay'] | null = null;
  let lastAudioRendered: boolean | null = null;
  let lastQualityModeRendered: QualityMode | null = null;
  let lastPerspectiveRendered: CameraPerspective | null = null;
  let lastPerspectiveVisible: boolean | null = null;
  let lastTourActiveRendered: boolean | null = null;
  let lastDiscoveredPropsRef: readonly PropNodeName[] | null = null;
  let lastDiscoveredPropsLen = -1;
  let lastDiscoveryLang: Lang | null = null;
  let lastClockEpochSec = -1;
  let lastClockMinuteBucket = -1;
  let lastRenderedClockMin = '';
  let lastRenderedDateStr = '';
  let lastClockSecondKey = '';

  // Viewport & coarse pointer caches (updated via events, zero per-frame reads)
  let cachedIsMobile = isMobileViewport();
  let cachedIsTouch = isTouchDevice();
  let coarseMq: MediaQueryList | null = null;
  let hudMounted = false;
  const onViewportResize = (): void => {
    if (disposed) return;
    const nextIsMobile = isMobileViewport();
    if (nextIsMobile !== cachedIsMobile) {
      cachedIsMobile = nextIsMobile;
      if (hudMounted) renderFromStore();
    }
  };
  const onCoarseMqChange = (ev: MediaQueryListEvent): void => {
    if (disposed) return;
    if (ev.matches !== cachedIsTouch) {
      cachedIsTouch = ev.matches;
      if (hudMounted) renderFromStore();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', onViewportResize, { passive: true });
    if (typeof window.matchMedia === 'function') {
      try {
        coarseMq = window.matchMedia('(pointer: coarse)');
        coarseMq.addEventListener('change', onCoarseMqChange);
      } catch {
        coarseMq = null;
      }
    }
  }

  // Fine-grained button & root DOM caches so repeated updates emit 0 DOM writes
  const btnRenderCache = new WeakMap<
    HTMLButtonElement,
    { span: HTMLSpanElement | null; text: string; active: boolean | null }
  >();
  let lastRootSeason: SeasonName | null = null;
  let lastRootTime: CabinState['timeOfDay'] | null = null;
  let lastRootLang: Lang | null = null;
  let lastRootQuality: QualityMode | null = null;
  let lastBodyHasOpenCard: boolean | null = null;
  let lastBodyHasInspector: boolean | null = null;
  let lastBodyIsInterior: boolean | null = null;
  let lastBodyMobileSheetOpen: boolean | null = null;
  let lastBodyHasTitleScreen: boolean | null = null;
  let lastBodyHasGameModal: boolean | null = null;
  let lastBackdropOpen: boolean | null = null;
  let lastViewAttrsIsMobile: boolean | null = null;
  let lastJoystickAriaHidden: boolean | null = null;
  let lastMobileActionsAriaHidden: boolean | null = null;
  let lastMobileActionStateKey = '';
  let lastMobileHopLang: Lang | null = null;
  let prevRenderedViewMode: ViewMode | null = null;
  let lastInspectorRootOpen: boolean | null = null;
  let lastWeatherRef: CabinState['weather'] | null = null;
  let lastViewModeBtnActive: ViewMode | null = null;
  let lastSeasonBtnActive: SeasonName | null = null;
  let lastRoomActiveKey: AreaId | 'exterior' | null = null;
  let lastJapanZoneActiveKey: JapanZoneId | null | undefined = undefined;
  let lastWasdShowHint: boolean | null = null;
  let lastTitleRenderKey = '';
  let lastPassportBtnKey = '';
  let lastQuestPillKey = '';
  let lastPassportModalOpen: boolean | null = null;
  let lastPassportRenderKey = '';
  let lastOmikujiModalOpen: boolean | null = null;
  let lastOmikujiRenderKey = '';
  let lastGameToastKey = '';

  // Top-level scalar dirty-check snapshot for O(1) idle exits in hud.update()
  let hasHudRenderSnap = false;
  let snapLang: Lang = 'zh';
  let snapQualityMode: QualityMode = 'ultra';
  let snapCameraPerspective: CameraPerspective = 'third';
  let snapSeason: SeasonName = 'autumn';
  let snapTimeOfDay: CabinState['timeOfDay'] = 'night';
  let snapViewMode: ViewMode = 'isometric';
  let snapActiveAreaId: AreaId | null = null;
  let snapOpenCardAreaId: AreaId | null = null;
  let snapDiscoveryOpen = false;
  let snapNearbyProp: PropNodeName | null = null;
  let snapNearbyJapanProp: JapanPropNodeName | null = null;
  let snapPortalModalProp: PropNodeName | null = null;
  let snapInspectingProp: PropNodeName | null = null;
  let snapAudioEnabled = false;
  let snapVinylPlaying = false;
  let snapCinemaTourActive = false;
  let snapWeatherRef: CabinState['weather'] | null = null;
  let snapDiscoveredRef: readonly PropNodeName[] | null = null;
  let snapDiscoveredLen = -1;
  let snapSeasonSliderInt = -1;
  let snapIsMobile = cachedIsMobile;
  let snapIsTouch = cachedIsTouch;
  let snapCardTempC = Number.NaN;
  let snapCardHumPct = Number.NaN;
  let snapCardStatusEn = '';
  let snapCardStatusZh = '';
  let snapCardDeviceMask = -1;
  let snapInspectDeviceMask = -1;
  let snapModalPillTaken = false;
  let snapModalWorkoutLogged = false;
  let snapGameTitleDismissed = true;
  let snapGamePassportOpen = false;
  let snapGameOmikujiOpen = false;
  let snapGameStampsLen = -1;
  let snapGameCranesLen = -1;
  let snapGameDrinksLen = -1;
  let snapGameLastOmikujiId = '';
  let snapGameFestivalUnlocked = false;
  let snapGameFestivalActive = false;
  let snapGameActiveZoneId: JapanZoneId | null = null;
  let snapGameToastId = -1;

  // Safe v2 callback dispatchers (gracefully fallback when optional callbacks aren't wired)
  const triggerInspectProp = (propName: PropNodeName | null): void => {
    setDiscoveryOpen(false);
    if (callbacks.onInspectProp) {
      callbacks.onInspectProp(propName);
      return;
    }
    const storeSetState = store.setState as (patch: Record<string, unknown>) => void;
    storeSetState({ inspectingProp: propName });
  };

  const triggerHearthStage = (stage: HearthStage): void => {
    if (callbacks.onSetHearthStage) {
      callbacks.onSetHearthStage(stage);
      return;
    }
    callbacks.onSetPropValue('Prop_Fireplace', stage);
  };

  const triggerVinylMood = (mood: VinylMood): void => {
    if (callbacks.onSetVinylMood) {
      callbacks.onSetVinylMood(mood);
      return;
    }
    const storeWithV2 = store as CabinStore & {
      setVinylMood?: (next: VinylMood) => void;
    };
    if (typeof storeWithV2.setVinylMood === 'function') {
      storeWithV2.setVinylMood(mood);
      return;
    }
    const storeSetState = store.setState as (patch: Record<string, unknown>) => void;
    storeSetState({ vinylMood: mood });
  };

  const triggerCinemaTour = (): void => {
    setDiscoveryOpen(false);
    if (callbacks.onToggleCinemaTour) {
      callbacks.onToggleCinemaTour();
      return;
    }
    const next = !readV2State(store.getState()).cinemaTourActive;
    const storeSetState = store.setState as (patch: Record<string, unknown>) => void;
    storeSetState({ cinemaTourActive: next });
  };

  const triggerPostcardSnapshot = (): void => {
    callbacks.onCapturePostcard?.();
    const lang = store.getState().lang;
    showToast(
      labelWithResolver(
        t,
        'delight.postcardSaved',
        lang,
        '已儲存明信片 PNG',
        'Postcard PNG saved',
      ),
    );
  };

  // =========================================================================
  // 0. NON-BLOCKING GLASS TOAST (#hud-toast)
  // =========================================================================

  let toastEl: HTMLDivElement | null = null;
  let toastTextEl: HTMLSpanElement | null = null;

  if (overlayHost && typeof document !== 'undefined') {
    toastEl = document.createElement('div');
    toastEl.id = 'hud-toast';
    toastEl.className = 'hud-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.setAttribute('aria-hidden', 'true');

    const toastIcon = document.createElement('span');
    toastIcon.className = 'hud-toast__icon';
    toastIcon.setAttribute('aria-hidden', 'true');
    toastIcon.innerHTML = SVG_CHECK;

    toastTextEl = document.createElement('span');
    toastTextEl.className = 'hud-toast__text';

    toastEl.append(toastIcon, toastTextEl);
    overlayHost.appendChild(toastEl);
  }

  const showToast = (message: string, durationMs = 2400): void => {
    if (!toastEl || !toastTextEl || disposed) return;
    toastTextEl.textContent = message;
    toastEl.classList.add('is-visible');
    toastEl.setAttribute('aria-hidden', 'false');
    if (toastTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(toastTimer);
    }
    if (typeof window !== 'undefined') {
      toastTimer = window.setTimeout(() => {
        toastTimer = null;
        if (!disposed && toastEl) {
          toastEl.classList.remove('is-visible');
          toastEl.setAttribute('aria-hidden', 'true');
        }
      }, durationMs);
    }
  };

  // =========================================================================
  // 0B. MOBILE SHEET BACKDROP, INTERIOR THUMB JOYSTICK & ONBOARDING HINT
  // =========================================================================

  let mobileBackdropEl: HTMLDivElement | null = null;
  let joystickRootEl: HTMLDivElement | null = null;
  let joystickEl: HTMLDivElement | null = null;
  let joystickKnobEl: HTMLDivElement | null = null;
  let interiorHintEl: HTMLDivElement | null = null;
  let interiorHintTimer: number | null = null;
  let interiorHintVisible = false;
  let interiorHintShownThisSession = false;

  const dismissActiveMobileSheet = (): void => {
    if (discoveryOpen) {
      setDiscoveryOpen(false);
      return;
    }
    if (store.getState().openCardAreaId !== null) {
      store.setState({ openCardAreaId: null });
      return;
    }
    if (readV2State(store.getState()).inspectingProp !== null) {
      triggerInspectProp(null);
    }
  };

  const setBackdropDragProgress = (ratio01: number | null): void => {
    if (!mobileBackdropEl || !lastBackdropOpen) return;
    if (ratio01 === null) {
      if (mobileBackdropEl.style.opacity !== '') {
        mobileBackdropEl.style.opacity = '';
      }
      return;
    }
    mobileBackdropEl.style.opacity = clamp(1 - ratio01 * 0.85, 0.15, 1).toFixed(2);
  };

  // Temporary passive canvas drag listener that dismisses the one-time interior hint
  let hintCanvasDragActive = false;
  let hintCanvasDownId: number | null = null;
  let hintCanvasDownX = 0;
  let hintCanvasDownY = 0;
  let hintCanvasEl: HTMLElement | null = null;

  const onHintCanvasDown = (e: PointerEvent): void => {
    if (!interiorHintVisible || hintCanvasDownId !== null) return;
    hintCanvasDownId = e.pointerId;
    hintCanvasDownX = e.clientX;
    hintCanvasDownY = e.clientY;
  };
  const onHintCanvasMove = (e: PointerEvent): void => {
    if (!interiorHintVisible || e.pointerId !== hintCanvasDownId) return;
    if (Math.hypot(e.clientX - hintCanvasDownX, e.clientY - hintCanvasDownY) > 10) {
      dismissInteriorHint();
    }
  };
  const onHintCanvasUp = (e: PointerEvent): void => {
    if (e.pointerId === hintCanvasDownId) {
      hintCanvasDownId = null;
    }
  };

  const detachHintCanvasListeners = (): void => {
    if (!hintCanvasDragActive || !hintCanvasEl) return;
    hintCanvasDragActive = false;
    hintCanvasDownId = null;
    hintCanvasEl.removeEventListener('pointerdown', onHintCanvasDown);
    hintCanvasEl.removeEventListener('pointermove', onHintCanvasMove);
    hintCanvasEl.removeEventListener('pointerup', onHintCanvasUp);
    hintCanvasEl.removeEventListener('pointercancel', onHintCanvasUp);
    hintCanvasEl = null;
  };

  const dismissInteriorHint = (): void => {
    if (interiorHintTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(interiorHintTimer);
      interiorHintTimer = null;
    }
    detachHintCanvasListeners();
    if (!interiorHintVisible) return;
    interiorHintVisible = false;
    if (interiorHintEl) {
      interiorHintEl.classList.remove('is-visible');
      interiorHintEl.setAttribute('aria-hidden', 'true');
    }
  };

  const showInteriorHintOnce = (): void => {
    if (
      disposed ||
      interiorHintShownThisSession ||
      !interiorHintEl ||
      !(cachedIsMobile || cachedIsTouch)
    ) {
      return;
    }
    interiorHintShownThisSession = true;
    interiorHintVisible = true;
    interiorHintEl.classList.add('is-visible');
    interiorHintEl.setAttribute('aria-hidden', 'false');

    if (typeof document !== 'undefined' && !hintCanvasDragActive) {
      const canvas = document.getElementById('cabin-canvas');
      if (canvas) {
        hintCanvasEl = canvas;
        hintCanvasDragActive = true;
        canvas.addEventListener('pointerdown', onHintCanvasDown, { passive: true });
        canvas.addEventListener('pointermove', onHintCanvasMove, { passive: true });
        canvas.addEventListener('pointerup', onHintCanvasUp, { passive: true });
        canvas.addEventListener('pointercancel', onHintCanvasUp, { passive: true });
      }
    }

    if (interiorHintTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(interiorHintTimer);
    }
    if (typeof window !== 'undefined') {
      interiorHintTimer = window.setTimeout(() => {
        interiorHintTimer = null;
        dismissInteriorHint();
      }, 4200);
    }
  };

  // Multi-Touch Floating Interior Thumb Joystick state (0 idle DOM mutations)
  const JOYSTICK_MAX_RADIUS = 36;
  const JOYSTICK_DEADZONE = 6;
  const JOYSTICK_SPRINT_THRESHOLD = 0.82;
  let joyPointerId: number | null = null;
  let joyActive = false;
  let joySprinting = false;
  let joyCenterX = 0;
  let joyCenterY = 0;
  let lastJoyStrafe = 0;
  let lastJoyForward = 0;
  let joyWindowBound = false;

  const emitVirtualMove = (strafeX: number, forwardY: number): void => {
    if (strafeX === lastJoyStrafe && forwardY === lastJoyForward) return;
    lastJoyStrafe = strafeX;
    lastJoyForward = forwardY;
    callbacks.onVirtualMove?.(strafeX, forwardY);
  };

  const updateJoystickFromPoint = (clientX: number, clientY: number): void => {
    if (!joystickKnobEl) return;
    const dx = clientX - joyCenterX;
    const dy = clientY - joyCenterY;
    const dist = Math.hypot(dx, dy);

    if (dist <= JOYSTICK_DEADZONE) {
      joystickKnobEl.style.transform = 'translate3d(0px, 0px, 0)';
      if (joySprinting) {
        joySprinting = false;
        joystickEl?.classList.remove('is-sprinting');
      }
      emitVirtualMove(0, 0);
      return;
    }

    const clampedDist = Math.min(dist, JOYSTICK_MAX_RADIUS);
    const nx = dx / dist;
    const ny = dy / dist;
    const kx = Math.round(nx * clampedDist * 10) / 10;
    const ky = Math.round(ny * clampedDist * 10) / 10;
    const normMag = clamp(
      (clampedDist - JOYSTICK_DEADZONE) / (JOYSTICK_MAX_RADIUS - JOYSTICK_DEADZONE),
      0,
      1,
    );
    const nextSprint = normMag > JOYSTICK_SPRINT_THRESHOLD;
    if (nextSprint !== joySprinting) {
      joySprinting = nextSprint;
      joystickEl?.classList.toggle('is-sprinting', nextSprint);
    }
    const strafeX = clamp(nx * normMag, -1, 1);
    const forwardY = clamp(-ny * normMag, -1, 1);

    joystickKnobEl.style.transform = `translate3d(${kx}px, ${ky}px, 0)`;
    emitVirtualMove(strafeX, forwardY);
  };

  const onJoyWindowMove = (e: PointerEvent): void => {
    if (joyPointerId === null || e.pointerId !== joyPointerId) return;
    e.stopPropagation();
    updateJoystickFromPoint(e.clientX, e.clientY);
  };

  const onJoyWindowEnd = (e: PointerEvent): void => {
    if (joyPointerId === null || e.pointerId !== joyPointerId) return;
    resetJoystick();
  };

  const detachJoyWindowListeners = (): void => {
    if (!joyWindowBound || typeof window === 'undefined') return;
    joyWindowBound = false;
    window.removeEventListener('pointermove', onJoyWindowMove);
    window.removeEventListener('pointerup', onJoyWindowEnd);
    window.removeEventListener('pointercancel', onJoyWindowEnd);
  };

  const resetJoystick = (): void => {
    if (
      joyPointerId === null &&
      !joyActive &&
      !joySprinting &&
      lastJoyStrafe === 0 &&
      lastJoyForward === 0
    ) {
      return;
    }
    const prevId = joyPointerId;
    joyPointerId = null;
    joyActive = false;
    joySprinting = false;
    detachJoyWindowListeners();

    if (joystickEl && prevId !== null) {
      try {
        if (joystickEl.hasPointerCapture(prevId)) {
          joystickEl.releasePointerCapture(prevId);
        }
      } catch {
        // Ignore synthetic pointer capture release error
      }
    }
    if (joystickEl) {
      joystickEl.classList.remove('is-active');
      joystickEl.classList.remove('is-sprinting');
    }
    if (joystickKnobEl) {
      joystickKnobEl.style.transform = '';
    }
    emitVirtualMove(0, 0);
  };

  const onJoyBlur = (): void => {
    resetJoystick();
  };

  const onJoyVisibilityChange = (): void => {
    if (typeof document !== 'undefined' && document.hidden) {
      resetJoystick();
    }
  };

  if (overlayHost && typeof document !== 'undefined') {
    mobileBackdropEl = document.createElement('div');
    mobileBackdropEl.className = 'mobile-sheet-backdrop';
    mobileBackdropEl.setAttribute('aria-hidden', 'true');
    mobileBackdropEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    mobileBackdropEl.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissActiveMobileSheet();
    });
    overlayHost.appendChild(mobileBackdropEl);

    joystickRootEl = document.createElement('div');
    joystickRootEl.id = 'mobile-joystick-root';
    joystickRootEl.className = 'mobile-joystick-root';
    joystickRootEl.setAttribute('aria-hidden', 'true');

    joystickEl = document.createElement('div');
    joystickEl.className = 'mobile-joystick';
    joystickEl.setAttribute('role', 'application');
    joystickEl.setAttribute('aria-label', '移動方向搖桿');

    const joyBaseEl = document.createElement('div');
    joyBaseEl.className = 'mobile-joystick__base';
    joyBaseEl.setAttribute('aria-hidden', 'true');

    joystickKnobEl = document.createElement('div');
    joystickKnobEl.className = 'mobile-joystick__knob';
    joystickKnobEl.setAttribute('aria-hidden', 'true');

    joystickEl.append(joyBaseEl, joystickKnobEl);
    joystickRootEl.appendChild(joystickEl);
    overlayHost.appendChild(joystickRootEl);

    joystickEl.addEventListener('pointerdown', (e: PointerEvent) => {
      if (joyPointerId !== null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();

      joyPointerId = e.pointerId;
      joyActive = true;
      const rect = joystickEl!.getBoundingClientRect();
      joyCenterX = rect.left + rect.width * 0.5;
      joyCenterY = rect.top + rect.height * 0.5;
      joystickEl!.classList.add('is-active');
      dismissInteriorHint();

      try {
        joystickEl!.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic pointer capture error
      }

      if (typeof window !== 'undefined' && !joyWindowBound) {
        joyWindowBound = true;
        window.addEventListener('pointermove', onJoyWindowMove, { passive: true });
        window.addEventListener('pointerup', onJoyWindowEnd, { passive: true });
        window.addEventListener('pointercancel', onJoyWindowEnd, { passive: true });
      }

      updateJoystickFromPoint(e.clientX, e.clientY);
    });
    joystickEl.addEventListener('lostpointercapture', (e: PointerEvent) => {
      if (joyPointerId !== null && e.pointerId === joyPointerId) {
        resetJoystick();
      }
    });

    interiorHintEl = document.createElement('div');
    interiorHintEl.className = 'mobile-interior-hint';
    interiorHintEl.setAttribute('role', 'status');
    interiorHintEl.setAttribute('aria-live', 'polite');
    interiorHintEl.setAttribute('aria-hidden', 'true');
    overlayHost.appendChild(interiorHintEl);

    if (typeof window !== 'undefined') {
      window.addEventListener('blur', onJoyBlur);
    }
    document.addEventListener('visibilitychange', onJoyVisibilityChange);
  }

  // Right-side Console Mobile Game Action Cluster (#mobile-game-actions)
  let mobileActionsEl: HTMLDivElement | null = null;
  let mobileHopBtn: HTMLButtonElement | null = null;
  let mobileHopLabelEl: HTMLSpanElement | null = null;
  let mobileActionBtn: HTMLButtonElement | null = null;
  let mobileActionIconEl: HTMLSpanElement | null = null;
  let mobileActionLabelEl: HTMLSpanElement | null = null;
  let lastHopTouchMs = 0;
  let lastMobileActionTouchMs = 0;

  const fireMobileNearbyAction = (): void => {
    dismissInteriorHint();
    if (callbacks.onTriggerNearby) {
      callbacks.onTriggerNearby();
      return;
    }
    const nearbyJp = getNearbyJapanProp?.() ?? null;
    if (nearbyJp) {
      callbacks.onTriggerJapanProp?.(nearbyJp);
      return;
    }
    const nearbyCab = store.getState().nearbyProp;
    if (nearbyCab) {
      callbacks.onTriggerProp(nearbyCab);
    }
  };

  if (overlayHost && typeof document !== 'undefined') {
    mobileActionsEl = document.createElement('div');
    mobileActionsEl.id = 'mobile-game-actions';
    mobileActionsEl.className = 'mobile-game-actions';
    mobileActionsEl.setAttribute('aria-hidden', 'true');

    mobileHopBtn = document.createElement('button');
    mobileHopBtn.id = 'mobile-hop-btn';
    mobileHopBtn.type = 'button';
    mobileHopBtn.className = 'mobile-hop-btn';
    mobileHopBtn.dataset.mobileHop = 'true';

    const hopIconEl = document.createElement('span');
    hopIconEl.className = 'mobile-hop-btn__icon';
    hopIconEl.setAttribute('aria-hidden', 'true');
    hopIconEl.innerHTML = SVG_HOP_UP;

    mobileHopLabelEl = document.createElement('span');
    mobileHopLabelEl.className = 'mobile-hop-btn__label';
    mobileHopLabelEl.textContent = '跳躍';

    mobileHopBtn.append(hopIconEl, mobileHopLabelEl);
    mobileHopBtn.addEventListener('pointerdown', (e: PointerEvent) => {
      e.stopPropagation();
      if (e.pointerType === 'touch') {
        lastHopTouchMs = performance.now();
        dismissInteriorHint();
        callbacks.onHop?.();
      }
    });
    mobileHopBtn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      if (performance.now() - lastHopTouchMs < 450) return;
      dismissInteriorHint();
      callbacks.onHop?.();
    });

    mobileActionBtn = document.createElement('button');
    mobileActionBtn.id = 'mobile-action-btn';
    mobileActionBtn.type = 'button';
    mobileActionBtn.className = 'mobile-action-btn';
    mobileActionBtn.dataset.mobileAction = 'true';

    mobileActionIconEl = document.createElement('span');
    mobileActionIconEl.className = 'mobile-action-btn__icon';
    mobileActionIconEl.setAttribute('aria-hidden', 'true');
    mobileActionIconEl.innerHTML = SVG_ACT_SPARK;

    mobileActionLabelEl = document.createElement('span');
    mobileActionLabelEl.className = 'mobile-action-btn__label';
    mobileActionLabelEl.textContent = '互動';

    mobileActionBtn.append(mobileActionIconEl, mobileActionLabelEl);
    mobileActionBtn.addEventListener('pointerdown', (e: PointerEvent) => {
      e.stopPropagation();
      if (e.pointerType === 'touch') {
        lastMobileActionTouchMs = performance.now();
        fireMobileNearbyAction();
      }
    });
    mobileActionBtn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      if (performance.now() - lastMobileActionTouchMs < 450) return;
      fireMobileNearbyAction();
    });

    mobileActionsEl.append(mobileHopBtn, mobileActionBtn);
    overlayHost.appendChild(mobileActionsEl);
  }

  // =========================================================================
  // 1. TOP FLOATING TELEMETRY BAR (#hud-top)
  // =========================================================================

  let dateTextEl: HTMLSpanElement | null = null;
  let weatherWrapEl: HTMLSpanElement | null = null;
  let weatherIconEl: HTMLSpanElement | null = null;
  let weatherTempEl: HTMLSpanElement | null = null;
  let weatherHumTextEl: HTMLSpanElement | null = null;
  let clockTextEl: HTMLSpanElement | null = null;
  let viewModeControlEl: HTMLDivElement | null = null;
  const viewModeBtns = new Map<ViewMode, HTMLButtonElement>();
  let timeToggleBtn: HTMLButtonElement | null = null;
  let audioToggleBtn: HTMLButtonElement | null = null;
  let qualityToggleBtn: HTMLButtonElement | null = null;
  let qualityIconEl: HTMLSpanElement | null = null;
  let qualityLabelEl: HTMLSpanElement | null = null;
  let langToggleBtn: HTMLButtonElement | null = null;
  let langZhSpan: HTMLSpanElement | null = null;
  let langEnSpan: HTMLSpanElement | null = null;
  let drawerToggleBtn: HTMLButtonElement | null = null;

  const setDrawerOpen = (next: boolean): void => {
    if (drawerOpen === next) return;
    drawerOpen = next;
    if (hudControlsRoot) {
      hudControlsRoot.classList.toggle('is-open', drawerOpen);
    }
    if (seasonBarEl) {
      seasonBarEl.classList.toggle('is-open', drawerOpen);
    }
    if (drawerToggleBtn) {
      drawerToggleBtn.setAttribute('aria-expanded', drawerOpen ? 'true' : 'false');
    }
  };

  if (hudTopRoot && typeof document !== 'undefined') {
    hudTopRoot.textContent = '';

    const pillBar = document.createElement('div');
    pillBar.className = 'hud-pill-bar';

    const statusGroup = document.createElement('div');
    statusGroup.className = 'hud-status-group';

    const dateWrap = document.createElement('span');
    dateWrap.className = 'hud-date';

    const brandSpan = document.createElement('span');
    brandSpan.textContent = 'Nordic Cabin';
    brandSpan.style.color = 'var(--text-primary)';
    brandSpan.style.fontWeight = '600';

    const sep1 = document.createElement('span');
    sep1.textContent = ' · ';
    sep1.style.opacity = '0.42';

    const routeSpan = document.createElement('span');
    routeSpan.textContent = '/home';
    routeSpan.style.color = 'var(--text-muted)';
    routeSpan.style.fontFamily = 'var(--font-mono)';
    routeSpan.style.fontSize = '11px';

    const sep2 = document.createElement('span');
    sep2.textContent = ' · ';
    sep2.style.opacity = '0.42';

    dateTextEl = document.createElement('span');
    dateTextEl.className = 'tabular-nums';
    dateTextEl.textContent = formatHKDate(new Date());

    dateWrap.append(brandSpan, sep1, routeSpan, sep2, dateTextEl);

    const divStatus = document.createElement('span');
    divStatus.className = 'hud-divider';
    divStatus.setAttribute('aria-hidden', 'true');

    weatherWrapEl = document.createElement('span');
    weatherWrapEl.className = 'hud-weather';

    weatherIconEl = document.createElement('span');
    weatherIconEl.className = 'hud-weather__icon';
    weatherIconEl.setAttribute('aria-hidden', 'true');

    weatherTempEl = document.createElement('span');
    weatherTempEl.className = 'tabular-nums';

    const weatherHumWrap = document.createElement('span');
    weatherHumWrap.className = 'hud-weather__humidity tabular-nums';
    weatherHumWrap.style.display = 'inline-flex';
    weatherHumWrap.style.alignItems = 'center';
    weatherHumWrap.style.gap = '2px';
    weatherHumWrap.innerHTML = SVG_DROPLET_MINI;

    weatherHumTextEl = document.createElement('span');
    weatherHumWrap.appendChild(weatherHumTextEl);

    weatherWrapEl.append(weatherIconEl, weatherTempEl, weatherHumWrap);

    clockTextEl = document.createElement('span');
    clockTextEl.className = 'hud-clock tabular-nums';
    clockTextEl.textContent = formatHKClock(new Date());

    statusGroup.append(dateWrap, divStatus, weatherWrapEl, clockTextEl);

    const divMid = document.createElement('span');
    divMid.className = 'hud-divider';
    divMid.setAttribute('aria-hidden', 'true');

    viewModeControlEl = document.createElement('div');
    viewModeControlEl.className = 'segmented-control';
    viewModeControlEl.setAttribute('role', 'group');
    viewModeControlEl.setAttribute('aria-label', 'View Mode');

    for (const mode of VIEW_MODE_ORDER) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'segmented-btn';
      btn.dataset.viewMode = mode;
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => {
        callbacks.onViewModeChange(mode);
      });
      viewModeControlEl.appendChild(btn);
      viewModeBtns.set(mode, btn);
    }

    const divRight = document.createElement('span');
    divRight.className = 'hud-divider';
    divRight.setAttribute('aria-hidden', 'true');

    const utilityGroup = document.createElement('div');
    utilityGroup.className = 'hud-utility-group';

    timeToggleBtn = document.createElement('button');
    timeToggleBtn.type = 'button';
    timeToggleBtn.className = 'hud-icon-btn';
    timeToggleBtn.dataset.action = 'toggle-time';
    timeToggleBtn.addEventListener('click', () => {
      callbacks.onTimeOfDayToggle();
    });

    audioToggleBtn = document.createElement('button');
    audioToggleBtn.type = 'button';
    audioToggleBtn.className = 'hud-icon-btn';
    audioToggleBtn.dataset.action = 'toggle-audio';
    audioToggleBtn.addEventListener('click', () => {
      callbacks.onAudioToggle();
    });

    qualityToggleBtn = document.createElement('button');
    qualityToggleBtn.type = 'button';
    qualityToggleBtn.className = 'hud-quality-btn';
    qualityToggleBtn.dataset.action = 'toggle-quality';
    qualityToggleBtn.dataset.qualityToggle = 'true';
    qualityToggleBtn.setAttribute('aria-pressed', 'false');

    qualityIconEl = document.createElement('span');
    qualityIconEl.className = 'hud-quality-btn__icon';
    qualityIconEl.setAttribute('aria-hidden', 'true');
    qualityIconEl.innerHTML = SVG_QUALITY_ECO;

    qualityLabelEl = document.createElement('span');
    qualityLabelEl.className = 'hud-quality-btn__label';

    qualityToggleBtn.append(qualityIconEl, qualityLabelEl);
    qualityToggleBtn.addEventListener('click', () => {
      const nextMode: QualityMode =
        store.getState().qualityMode === 'ultra' ? 'eco' : 'ultra';
      if (callbacks.onQualityModeChange) {
        callbacks.onQualityModeChange(nextMode);
      } else if (callbacks.onQualityModeToggle) {
        callbacks.onQualityModeToggle();
      } else {
        store.setQualityMode(nextMode);
      }
    });

    langToggleBtn = document.createElement('button');
    langToggleBtn.type = 'button';
    langToggleBtn.className = 'hud-lang-btn';
    langToggleBtn.dataset.action = 'toggle-lang';

    langZhSpan = document.createElement('span');
    langZhSpan.textContent = '中';
    const langSep = document.createElement('span');
    langSep.textContent = '/';
    langSep.style.opacity = '0.35';
    langEnSpan = document.createElement('span');
    langEnSpan.textContent = 'EN';
    langToggleBtn.append(langZhSpan, langSep, langEnSpan);

    langToggleBtn.addEventListener('click', () => {
      const cur = store.getState().lang;
      store.setState({ lang: cur === 'zh' ? 'en' : 'zh' });
    });

    drawerToggleBtn = document.createElement('button');
    drawerToggleBtn.type = 'button';
    drawerToggleBtn.className = 'hud-drawer-toggle';
    drawerToggleBtn.dataset.action = 'toggle-drawer';
    drawerToggleBtn.setAttribute('aria-expanded', 'false');
    drawerToggleBtn.setAttribute('aria-controls', 'hud-controls');
    drawerToggleBtn.innerHTML = SVG_SLIDERS;
    drawerToggleBtn.addEventListener('click', () => {
      setDrawerOpen(!drawerOpen);
    });

    utilityGroup.append(
      timeToggleBtn,
      audioToggleBtn,
      qualityToggleBtn,
      langToggleBtn,
      drawerToggleBtn,
    );

    pillBar.append(statusGroup, divMid, viewModeControlEl, divRight, utilityGroup);
    hudTopRoot.appendChild(pillBar);
  }

  // =========================================================================
  // 1B. COMPACT DELIGHT CONTROLS & DISCOVERY TRACKER (#hud-delight)
  // =========================================================================

  let delightRootEl: HTMLDivElement | null = null;
  let perspectiveBtn: HTMLButtonElement | null = null;
  let perspectiveBadgeEl: HTMLSpanElement | null = null;
  let passportToggleBtn: HTMLButtonElement | null = null;
  let passportToggleCountEl: HTMLSpanElement | null = null;
  let tourBtn: HTMLButtonElement | null = null;
  let tourIconEl: HTMLSpanElement | null = null;
  let tourLabelEl: HTMLSpanElement | null = null;
  let postcardBtn: HTMLButtonElement | null = null;
  let discoveryBtn: HTMLButtonElement | null = null;
  let discoveryCountEl: HTMLSpanElement | null = null;
  let discoveryDotEl: HTMLSpanElement | null = null;
  let discoveryPopoverEl: HTMLDivElement | null = null;
  let discoveryTitleEl: HTMLSpanElement | null = null;
  let discoveryRatioEl: HTMLSpanElement | null = null;
  let discoveryHintEl: HTMLParagraphElement | null = null;
  let discoveryProgressFillEl: HTMLDivElement | null = null;
  let discoveryCloseBtn: HTMLButtonElement | null = null;
  let discoveryHandleEl: HTMLDivElement | null = null;
  let disposeDiscoverySwipe: (() => void) | null = null;
  const discoveryGroupTitles = new Map<AreaId, HTMLSpanElement>();
  const discoveryGroupCounts = new Map<AreaId, HTMLSpanElement>();
  const discoveryItems = new Map<
    PropNodeName,
    { btn: HTMLButtonElement; checkEl: HTMLSpanElement; nameEl: HTMLSpanElement }
  >();

  const setDiscoveryOpen = (next: boolean): void => {
    if (discoveryOpen === next) return;
    discoveryOpen = next;
    if (discoveryPopoverEl) {
      discoveryPopoverEl.classList.toggle('is-open', discoveryOpen);
      discoveryPopoverEl.setAttribute('aria-hidden', discoveryOpen ? 'false' : 'true');
      if (!discoveryOpen) {
        discoveryPopoverEl.classList.remove('is-sheet-dragging');
        discoveryPopoverEl.style.transform = '';
        discoveryPopoverEl.style.transition = '';
      }
    }
    if (discoveryBtn) {
      discoveryBtn.setAttribute('aria-expanded', discoveryOpen ? 'true' : 'false');
      discoveryBtn.classList.toggle('is-active', discoveryOpen);
    }
    if (hudMounted) {
      renderFromStore();
    }
  };

  const handleDiscoveryOutsidePointer = (event: PointerEvent): void => {
    if (!discoveryOpen || !delightRootEl) return;
    const target = event.target as Node | null;
    if (target && (delightRootEl.contains(target) || target === mobileBackdropEl)) {
      return;
    }
    setDiscoveryOpen(false);
  };

  const handleDiscoveryKeydown = (event: KeyboardEvent): void => {
    if (!discoveryOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setDiscoveryOpen(false);
      discoveryBtn?.focus();
    }
  };

  if (overlayHost && typeof document !== 'undefined') {
    delightRootEl = document.createElement('div');
    delightRootEl.id = 'hud-delight';
    delightRootEl.className = 'hud-delight';

    const delightBar = document.createElement('div');
    delightBar.className = 'hud-delight-bar';

    // Third-Person / First-Person camera toggle (shown only in interior GTA mode; key C)
    perspectiveBtn = document.createElement('button');
    perspectiveBtn.type = 'button';
    perspectiveBtn.className = 'hud-delight-btn hud-delight-btn--perspective';
    perspectiveBtn.dataset.action = 'perspective-toggle';
    perspectiveBtn.setAttribute('data-perspective-toggle', '');
    perspectiveBtn.setAttribute('aria-pressed', 'true');
    perspectiveBtn.hidden = store.getState().viewMode !== 'interior';

    perspectiveBadgeEl = document.createElement('span');
    perspectiveBadgeEl.className = 'tabular-nums';
    perspectiveBadgeEl.textContent = '3P';
    perspectiveBtn.append(perspectiveBadgeEl);
    perspectiveBtn.addEventListener('click', () => {
      const next: CameraPerspective =
        store.getState().cameraPerspective === 'third' ? 'first' : 'third';
      store.setCameraPerspective(next);
    });

    // Compact Goshuin Passport toggle pill (only when gameStore is wired)
    if (gameStore) {
      passportToggleBtn = document.createElement('button');
      passportToggleBtn.type = 'button';
      passportToggleBtn.className = 'hud-delight-btn hud-delight-btn--passport';
      passportToggleBtn.dataset.action = 'goshuin-passport';
      passportToggleBtn.setAttribute('data-passport-toggle', 'true');
      passportToggleBtn.setAttribute('aria-expanded', 'false');
      passportToggleBtn.setAttribute('aria-controls', 'goshuin-passport-modal');

      const sealPip = document.createElement('span');
      sealPip.className = 'passport-seal-pip';
      sealPip.setAttribute('aria-hidden', 'true');
      sealPip.textContent = '印';

      passportToggleCountEl = document.createElement('span');
      passportToggleCountEl.className = 'tabular-nums';
      passportToggleCountEl.textContent = `0/${TOTAL_GOSHUIN_STAMPS}`;

      passportToggleBtn.append(sealPip, passportToggleCountEl);
      passportToggleBtn.addEventListener('click', () => {
        setDiscoveryOpen(false);
        const curOpen = gameStore.getState().passportOpen;
        gameStore.setPassportOpen(!curOpen);
        callbacks.onPlaySfx?.('click');
      });
    }

    // Cinema Tour toggle
    tourBtn = document.createElement('button');
    tourBtn.type = 'button';
    tourBtn.className = 'hud-delight-btn hud-delight-btn--tour';
    tourBtn.dataset.action = 'cinema-tour';
    tourBtn.setAttribute('aria-pressed', 'false');

    tourIconEl = document.createElement('span');
    tourIconEl.className = 'hud-delight-btn__icon';
    tourIconEl.setAttribute('aria-hidden', 'true');
    tourIconEl.innerHTML = SVG_TOUR_PLAY;

    tourLabelEl = document.createElement('span');
    tourLabelEl.className = 'hud-delight-btn__label';

    tourBtn.append(tourIconEl, tourLabelEl);
    tourBtn.addEventListener('click', () => {
      triggerCinemaTour();
    });

    // Postcard Snapshot button
    postcardBtn = document.createElement('button');
    postcardBtn.type = 'button';
    postcardBtn.className = 'hud-delight-btn hud-delight-btn--icon';
    postcardBtn.dataset.action = 'postcard';
    postcardBtn.innerHTML = SVG_CAMERA;
    postcardBtn.addEventListener('click', () => {
      triggerPostcardSnapshot();
    });

    // Discovery Tracker pill (X / 19)
    discoveryBtn = document.createElement('button');
    discoveryBtn.type = 'button';
    discoveryBtn.className = 'hud-delight-btn hud-delight-btn--discovery';
    discoveryBtn.dataset.action = 'discovery-popover';
    discoveryBtn.setAttribute('aria-expanded', 'false');
    discoveryBtn.setAttribute('aria-controls', 'discovery-popover');

    discoveryDotEl = document.createElement('span');
    discoveryDotEl.className = 'discovery-micro-dot';
    discoveryDotEl.setAttribute('aria-hidden', 'true');

    discoveryCountEl = document.createElement('span');
    discoveryCountEl.className = 'tabular-nums';
    discoveryCountEl.textContent = `0 / ${TOTAL_DISCOVERABLE_PROPS}`;

    discoveryBtn.append(discoveryDotEl, discoveryCountEl);
    discoveryBtn.addEventListener('click', () => {
      setDiscoveryOpen(!discoveryOpen);
    });

    if (passportToggleBtn) {
      delightBar.append(
        perspectiveBtn,
        passportToggleBtn,
        tourBtn,
        postcardBtn,
        discoveryBtn,
      );
    } else {
      delightBar.append(perspectiveBtn, tourBtn, postcardBtn, discoveryBtn);
    }

    // Compact Frosted Discovery Checklist Popover (19 props grouped by 5 areas)
    discoveryPopoverEl = document.createElement('div');
    discoveryPopoverEl.id = 'discovery-popover';
    discoveryPopoverEl.className = 'discovery-popover';
    discoveryPopoverEl.setAttribute('role', 'dialog');
    discoveryPopoverEl.setAttribute('aria-hidden', 'true');
    discoveryPopoverEl.setAttribute('aria-labelledby', 'discovery-popover-title');

    const popHeader = document.createElement('div');
    popHeader.className = 'discovery-popover__header';

    const popTitleGroup = document.createElement('div');
    popTitleGroup.className = 'discovery-popover__titles';

    discoveryTitleEl = document.createElement('span');
    discoveryTitleEl.id = 'discovery-popover-title';
    discoveryTitleEl.className = 'discovery-popover__title';

    discoveryRatioEl = document.createElement('span');
    discoveryRatioEl.className = 'discovery-popover__ratio tabular-nums';

    popTitleGroup.append(discoveryTitleEl, discoveryRatioEl);

    discoveryCloseBtn = document.createElement('button');
    discoveryCloseBtn.type = 'button';
    discoveryCloseBtn.className = 'telemetry-card__close';
    discoveryCloseBtn.innerHTML = SVG_CLOSE;
    discoveryCloseBtn.addEventListener('click', () => {
      setDiscoveryOpen(false);
    });

    popHeader.append(popTitleGroup, discoveryCloseBtn);

    const progressTrack = document.createElement('div');
    progressTrack.className = 'discovery-popover__progress';
    discoveryProgressFillEl = document.createElement('div');
    discoveryProgressFillEl.className = 'discovery-popover__progress-fill';
    discoveryProgressFillEl.style.width = '0%';
    progressTrack.appendChild(discoveryProgressFillEl);

    discoveryHintEl = document.createElement('p');
    discoveryHintEl.className = 'discovery-popover__hint';

    const listBody = document.createElement('div');
    listBody.className = 'discovery-popover__body';

    for (const areaId of ROOM_PILL_ORDER) {
      const groupEl = document.createElement('section');
      groupEl.className = 'discovery-group';
      groupEl.dataset.area = areaId;

      const groupHead = document.createElement('div');
      groupHead.className = 'discovery-group__head';

      const groupTitle = document.createElement('span');
      groupTitle.className = 'discovery-group__title';
      discoveryGroupTitles.set(areaId, groupTitle);

      const groupCount = document.createElement('span');
      groupCount.className = 'discovery-group__count tabular-nums';
      discoveryGroupCounts.set(areaId, groupCount);

      groupHead.append(groupTitle, groupCount);
      groupEl.appendChild(groupHead);

      const itemList = document.createElement('div');
      itemList.className = 'discovery-group__list';

      for (const propName of PROPS_BY_AREA[areaId]) {
        const itemBtn = document.createElement('button');
        itemBtn.type = 'button';
        itemBtn.className = 'discovery-item';
        itemBtn.dataset.prop = propName;

        const checkEl = document.createElement('span');
        checkEl.className = 'discovery-item__check';
        checkEl.setAttribute('aria-hidden', 'true');
        checkEl.innerHTML = SVG_CHECK;

        const nameEl = document.createElement('span');
        nameEl.className = 'discovery-item__name';

        const inspectCue = document.createElement('span');
        inspectCue.className = 'discovery-item__inspect';
        inspectCue.setAttribute('aria-hidden', 'true');
        inspectCue.innerHTML = SVG_INSPECT;

        itemBtn.append(checkEl, nameEl, inspectCue);
        itemBtn.addEventListener('click', () => {
          triggerInspectProp(propName);
        });

        itemList.appendChild(itemBtn);
        discoveryItems.set(propName, { btn: itemBtn, checkEl, nameEl });
      }

      groupEl.appendChild(itemList);
      listBody.appendChild(groupEl);
    }

    discoveryHandleEl = document.createElement('div');
    discoveryHandleEl.className = 'sheet-drag-handle';
    discoveryHandleEl.setAttribute('aria-hidden', 'true');

    discoveryPopoverEl.append(
      discoveryHandleEl,
      popHeader,
      progressTrack,
      discoveryHintEl,
      listBody,
    );
    disposeDiscoverySwipe = attachSheetSwipeDismiss({
      sheetEl: discoveryPopoverEl,
      scrollEl: listBody,
      handleEl: discoveryHandleEl,
      headerEl: popHeader,
      isEnabled: () => cachedIsMobile && discoveryOpen,
      isReducedMotion: () => store.getState().reducedMotion,
      onDismiss: () => setDiscoveryOpen(false),
      onDragProgress: setBackdropDragProgress,
    });
    delightRootEl.append(delightBar, discoveryPopoverEl);
    overlayHost.appendChild(delightRootEl);

    document.addEventListener('pointerdown', handleDiscoveryOutsidePointer, true);
    window.addEventListener('keydown', handleDiscoveryKeydown, true);
  }

  // =========================================================================
  // 1C. JAPANDI GAME TITLE OVERLAY, QUEST PILL, GOSHUIN PASSPORT, OMIKUJI & TOAST
  // =========================================================================

  let titleOverlayEl: HTMLDivElement | null = null;
  let titleEyebrowEl: HTMLParagraphElement | null = null;
  let titleMainEl: HTMLHeadingElement | null = null;
  let titleTaglineEl: HTMLParagraphElement | null = null;
  let titleProgressEl: HTMLDivElement | null = null;
  let titleStartBtn: HTMLButtonElement | null = null;
  let titleStartLabelEl: HTMLSpanElement | null = null;
  let titleDioramaBtn: HTMLButtonElement | null = null;

  let questPillBtn: HTMLButtonElement | null = null;
  let questPillTextEl: HTMLSpanElement | null = null;
  let questPillBadgeEl: HTMLSpanElement | null = null;

  let passportRootEl: HTMLDivElement | null = null;
  let passportModalEl: HTMLDivElement | null = null;
  let passportTitleEl: HTMLHeadingElement | null = null;
  let passportSubEl: HTMLParagraphElement | null = null;
  let passportCloseBtn: HTMLButtonElement | null = null;
  let passportStampsStatEl: HTMLSpanElement | null = null;
  let passportCranesStatEl: HTMLSpanElement | null = null;
  let passportProgressFillEl: HTMLDivElement | null = null;
  let passportObjectiveEl: HTMLParagraphElement | null = null;
  let passportDrinksHeadingEl: HTMLHeadingElement | null = null;
  let passportDrinksCountEl: HTMLSpanElement | null = null;
  let passportFortuneSectionEl: HTMLElement | null = null;
  let passportFortuneHeadingEl: HTMLHeadingElement | null = null;
  let passportFortuneRankEl: HTMLSpanElement | null = null;
  let passportFortunePoemEl: HTMLParagraphElement | null = null;
  let passportFortuneViewBtn: HTMLButtonElement | null = null;
  let passportFestivalHeadingEl: HTMLHeadingElement | null = null;
  let passportFestivalDescEl: HTMLParagraphElement | null = null;
  let passportFestivalBtn: HTMLButtonElement | null = null;
  let passportAppsHeadingEl: HTMLHeadingElement | null = null;
  let disposePassportSwipe: (() => void) | null = null;
  const passportStampCards = new Map<
    GoshuinStampId,
    {
      card: HTMLDivElement;
      sealEl: HTMLDivElement;
      titleEl: HTMLSpanElement;
      loreEl: HTMLParagraphElement;
      goBtn: HTMLButtonElement;
    }
  >();
  const passportDrinkChips = new Map<
    string,
    {
      chip: HTMLDivElement;
      iconEl: HTMLSpanElement;
      nameEl: HTMLSpanElement;
      tempEl: HTMLSpanElement;
    }
  >();

  let omikujiRootEl: HTMLDivElement | null = null;
  let omikujiModalEl: HTMLDivElement | null = null;
  let omikujiEyebrowEl: HTMLSpanElement | null = null;
  let omikujiSlipNumEl: HTMLSpanElement | null = null;
  let omikujiCloseBtn: HTMLButtonElement | null = null;
  let omikujiRankZhEl: HTMLHeadingElement | null = null;
  let omikujiRankSubEl: HTMLParagraphElement | null = null;
  let omikujiPoemEl: HTMLParagraphElement | null = null;
  let omikujiMeaningEl: HTMLParagraphElement | null = null;
  let omikujiSpotLabelEl: HTMLSpanElement | null = null;
  let omikujiSpotValEl: HTMLSpanElement | null = null;
  let omikujiItemLabelEl: HTMLSpanElement | null = null;
  let omikujiItemValEl: HTMLSpanElement | null = null;
  let omikujiTipLabelEl: HTMLSpanElement | null = null;
  let omikujiTipValEl: HTMLSpanElement | null = null;
  let omikujiDrawAgainBtn: HTMLButtonElement | null = null;
  let omikujiAcceptBtn: HTMLButtonElement | null = null;
  let disposeOmikujiSwipe: (() => void) | null = null;

  let gameToastEl: HTMLDivElement | null = null;
  let gameToastIconEl: HTMLSpanElement | null = null;
  let gameToastTitleEl: HTMLDivElement | null = null;
  let gameToastSubEl: HTMLDivElement | null = null;

  const closeOmikujiOverlay = (): void => {
    const hadPreview = previewLastOmikujiOpen;
    previewLastOmikujiOpen = false;
    gameStore?.closeOmikuji();
    if (hadPreview && hudMounted) {
      renderFromStore();
    }
  };

  const handleGameModalKeydown = (event: KeyboardEvent): void => {
    if (!gameStore || event.key !== 'Escape') return;
    const gs = gameStore.getState();
    if (gs.omikujiModalOpen || previewLastOmikujiOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeOmikujiOverlay();
      return;
    }
    if (gs.passportOpen) {
      event.preventDefault();
      event.stopPropagation();
      gameStore.setPassportOpen(false);
      passportToggleBtn?.focus();
    }
  };

  if (gameStore && overlayHost && typeof document !== 'undefined') {
    // 1C-i. Living Playable Game Title Overlay (#game-title-overlay)
    titleOverlayEl = document.createElement('div');
    titleOverlayEl.id = 'game-title-overlay';
    titleOverlayEl.className = 'game-title-overlay';
    titleOverlayEl.setAttribute('role', 'region');
    titleOverlayEl.setAttribute('aria-label', 'Nordic × Kyoto Sanctuary');

    const titleVignette = document.createElement('div');
    titleVignette.className = 'game-title-vignette';
    titleVignette.setAttribute('aria-hidden', 'true');

    const titleCard = document.createElement('div');
    titleCard.className = 'game-title-card';

    const titleTop = document.createElement('div');
    titleTop.className = 'game-title-card__top';

    const titleSeal = document.createElement('div');
    titleSeal.className = 'game-title-seal';
    titleSeal.setAttribute('aria-hidden', 'true');
    const titleSealChar = document.createElement('span');
    titleSealChar.textContent = '和';
    titleSeal.appendChild(titleSealChar);

    const titleHeadings = document.createElement('div');
    titleHeadings.className = 'game-title-headings';

    titleEyebrowEl = document.createElement('p');
    titleEyebrowEl.className = 'game-title-eyebrow';

    titleMainEl = document.createElement('h1');
    titleMainEl.className = 'game-title-main';

    titleHeadings.append(titleEyebrowEl, titleMainEl);
    titleTop.append(titleSeal, titleHeadings);

    titleTaglineEl = document.createElement('p');
    titleTaglineEl.className = 'game-title-tagline';

    titleProgressEl = document.createElement('div');
    titleProgressEl.className = 'game-title-progress tabular-nums';
    titleProgressEl.hidden = true;

    const titleActions = document.createElement('div');
    titleActions.className = 'game-title-actions';

    titleStartBtn = document.createElement('button');
    titleStartBtn.type = 'button';
    titleStartBtn.className = 'game-title-btn game-title-btn--primary';
    titleStartBtn.setAttribute('data-game-start', 'true');
    titleStartBtn.innerHTML = SVG_PLAY_TRI;
    titleStartLabelEl = document.createElement('span');
    titleStartBtn.appendChild(titleStartLabelEl);
    titleStartBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      gameStore.dismissTitle();
      callbacks.onPlaySfx?.('click');
      callbacks.onStartGame?.();
    });

    titleDioramaBtn = document.createElement('button');
    titleDioramaBtn.type = 'button';
    titleDioramaBtn.className = 'game-title-btn game-title-btn--secondary';
    titleDioramaBtn.setAttribute('data-game-diorama', 'true');
    titleDioramaBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      gameStore.dismissTitle();
      callbacks.onPlaySfx?.('click');
      callbacks.onDismissTitleToDiorama?.();
    });

    titleActions.append(titleStartBtn, titleDioramaBtn);
    titleCard.append(titleTop, titleTaglineEl, titleProgressEl, titleActions);
    titleOverlayEl.append(titleVignette, titleCard);
    overlayHost.appendChild(titleOverlayEl);

    // 1C-ii. Diegetic Game Quest Pill (#game-quest-pill)
    questPillBtn = document.createElement('button');
    questPillBtn.id = 'game-quest-pill';
    questPillBtn.type = 'button';
    questPillBtn.className = 'game-quest-pill';

    const questDot = document.createElement('span');
    questDot.className = 'game-quest-pill__dot';
    questDot.setAttribute('aria-hidden', 'true');

    questPillTextEl = document.createElement('span');
    questPillTextEl.className = 'game-quest-pill__text';

    questPillBadgeEl = document.createElement('span');
    questPillBadgeEl.className = 'game-quest-pill__badge tabular-nums';

    questPillBtn.append(questDot, questPillTextEl, questPillBadgeEl);
    questPillBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDiscoveryOpen(false);
      gameStore.setPassportOpen(true);
      callbacks.onPlaySfx?.('click');
    });
    overlayHost.appendChild(questPillBtn);

    // 1C-iii. Japanese Accordion Goshuin-chō Passport (#goshuin-passport-modal)
    passportRootEl = document.createElement('div');
    passportRootEl.id = 'goshuin-passport-root';
    passportRootEl.className = 'game-modal-backdrop';
    passportRootEl.setAttribute('aria-hidden', 'true');
    passportRootEl.addEventListener('click', (e) => {
      if (e.target === passportRootEl) {
        gameStore.setPassportOpen(false);
      }
    });

    passportModalEl = document.createElement('div');
    passportModalEl.id = 'goshuin-passport-modal';
    passportModalEl.className = 'goshuin-passport';
    passportModalEl.setAttribute('role', 'dialog');
    passportModalEl.setAttribute('aria-modal', 'true');
    passportModalEl.setAttribute('aria-labelledby', 'goshuin-passport-title');

    const passportHandle = document.createElement('div');
    passportHandle.className = 'sheet-drag-handle';
    passportHandle.setAttribute('aria-hidden', 'true');

    const passportHeader = document.createElement('header');
    passportHeader.className = 'goshuin-passport__header';

    const passportTitleCluster = document.createElement('div');
    passportTitleCluster.className = 'goshuin-passport__title-cluster';

    const passportCrest = document.createElement('div');
    passportCrest.className = 'goshuin-passport__crest';
    passportCrest.setAttribute('aria-hidden', 'true');
    passportCrest.textContent = '朱印';

    const passportTitleText = document.createElement('div');
    passportTitleEl = document.createElement('h2');
    passportTitleEl.id = 'goshuin-passport-title';
    passportTitleEl.className = 'goshuin-passport__title';

    passportSubEl = document.createElement('p');
    passportSubEl.className = 'goshuin-passport__sub';

    passportTitleText.append(passportTitleEl, passportSubEl);
    passportTitleCluster.append(passportCrest, passportTitleText);

    passportCloseBtn = document.createElement('button');
    passportCloseBtn.type = 'button';
    passportCloseBtn.className = 'portal-modal__close';
    passportCloseBtn.innerHTML = SVG_CLOSE;
    passportCloseBtn.addEventListener('click', () => {
      gameStore.setPassportOpen(false);
      callbacks.onPlaySfx?.('click');
    });

    passportHeader.append(passportTitleCluster, passportCloseBtn);

    const passportBody = document.createElement('div');
    passportBody.className = 'goshuin-passport__body';

    // Summary counters + progress bar + active objective
    const summaryBox = document.createElement('div');
    summaryBox.className = 'goshuin-summary';

    const statsRow = document.createElement('div');
    statsRow.className = 'goshuin-summary__stats';

    passportStampsStatEl = document.createElement('span');
    passportStampsStatEl.className = 'goshuin-stat-pill goshuin-stat-pill--stamp tabular-nums';

    passportCranesStatEl = document.createElement('span');
    passportCranesStatEl.className = 'goshuin-stat-pill goshuin-stat-pill--crane tabular-nums';

    statsRow.append(passportStampsStatEl, passportCranesStatEl);

    const progressTrack = document.createElement('div');
    progressTrack.className = 'goshuin-summary__track';
    passportProgressFillEl = document.createElement('div');
    passportProgressFillEl.className = 'goshuin-summary__fill';
    progressTrack.appendChild(passportProgressFillEl);

    passportObjectiveEl = document.createElement('p');
    passportObjectiveEl.className = 'goshuin-summary__objective';

    summaryBox.append(statsRow, progressTrack, passportObjectiveEl);

    // 8 Vermilion Hanko Stamp Cards Grid
    const stampGrid = document.createElement('div');
    stampGrid.className = 'goshuin-stamp-grid';

    for (const stamp of GOSHUIN_STAMPS) {
      const card = document.createElement('div');
      card.className = 'goshuin-stamp-card';
      card.dataset.stampId = stamp.id;

      const sealEl = document.createElement('div');
      sealEl.className = 'goshuin-hanko-seal';
      sealEl.style.setProperty('--hanko-color', stamp.vermilionHex);

      const kanjiSpan = document.createElement('span');
      kanjiSpan.className = 'goshuin-hanko-seal__kanji';
      kanjiSpan.textContent = stamp.kanji;

      const calligSpan = document.createElement('span');
      calligSpan.className = 'goshuin-hanko-seal__callig';
      calligSpan.textContent = stamp.sealCalligraphy;

      sealEl.append(kanjiSpan, calligSpan);

      const infoWrap = document.createElement('div');
      infoWrap.className = 'goshuin-stamp-card__info';

      const cardTitle = document.createElement('span');
      cardTitle.className = 'goshuin-stamp-card__title';

      const cardLore = document.createElement('p');
      cardLore.className = 'goshuin-stamp-card__lore';

      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'goshuin-stamp-card__go';
      goBtn.dataset.flyZone = stamp.zoneId;
      goBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        gameStore.setPassportOpen(false);
        callbacks.onPlaySfx?.('click');
        callbacks.onFlyToJapanZone?.(stamp.zoneId, true);
      });

      infoWrap.append(cardTitle, cardLore, goBtn);
      card.append(sealEl, infoWrap);
      stampGrid.appendChild(card);

      passportStampCards.set(stamp.id, {
        card,
        sealEl,
        titleEl: cardTitle,
        loreEl: cardLore,
        goBtn,
      });
    }

    // Vending Machine Drinks Shelf
    const drinksSection = document.createElement('section');
    drinksSection.className = 'goshuin-section';

    const drinksHead = document.createElement('div');
    drinksHead.className = 'goshuin-section__head';
    passportDrinksHeadingEl = document.createElement('h3');
    passportDrinksHeadingEl.className = 'goshuin-section__title';
    passportDrinksCountEl = document.createElement('span');
    passportDrinksCountEl.className = 'goshuin-section__meta tabular-nums';
    drinksHead.append(passportDrinksHeadingEl, passportDrinksCountEl);

    const drinksGrid = document.createElement('div');
    drinksGrid.className = 'goshuin-drinks-grid';

    for (const drink of VENDING_DRINKS) {
      const chip = document.createElement('div');
      chip.className = 'goshuin-drink-chip';
      chip.dataset.drinkId = drink.id;
      chip.style.setProperty('--drink-can', drink.canHex);

      const iconEl = document.createElement('span');
      iconEl.className = 'goshuin-drink-chip__icon';
      iconEl.setAttribute('aria-hidden', 'true');
      iconEl.textContent = drink.icon;

      const nameEl = document.createElement('span');
      nameEl.className = 'goshuin-drink-chip__name';

      const tempEl = document.createElement('span');
      tempEl.className = `goshuin-drink-chip__temp is-${drink.temp}`;

      chip.append(iconEl, nameEl, tempEl);
      drinksGrid.appendChild(chip);
      passportDrinkChips.set(drink.id, { chip, iconEl, nameEl, tempEl });
    }
    drinksSection.append(drinksHead, drinksGrid);

    // Latest Omikuji Summary
    passportFortuneSectionEl = document.createElement('section');
    passportFortuneSectionEl.className = 'goshuin-section goshuin-fortune-summary';
    passportFortuneSectionEl.hidden = true;

    const fortuneHead = document.createElement('div');
    fortuneHead.className = 'goshuin-section__head';
    passportFortuneHeadingEl = document.createElement('h3');
    passportFortuneHeadingEl.className = 'goshuin-section__title';
    passportFortuneRankEl = document.createElement('span');
    passportFortuneRankEl.className = 'goshuin-fortune-rank';
    fortuneHead.append(passportFortuneHeadingEl, passportFortuneRankEl);

    const fortuneRow = document.createElement('div');
    fortuneRow.className = 'goshuin-fortune-row';
    passportFortunePoemEl = document.createElement('p');
    passportFortunePoemEl.className = 'goshuin-fortune-poem';

    passportFortuneViewBtn = document.createElement('button');
    passportFortuneViewBtn.type = 'button';
    passportFortuneViewBtn.className = 'goshuin-inline-btn';
    passportFortuneViewBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      previewLastOmikujiOpen = true;
      gameStore.setPassportOpen(false);
      callbacks.onPlaySfx?.('click');
      if (hudMounted) renderFromStore();
    });
    fortuneRow.append(passportFortunePoemEl, passportFortuneViewBtn);
    passportFortuneSectionEl.append(fortuneHead, fortuneRow);

    // Matsuri Lantern Festival Section
    const festivalSection = document.createElement('section');
    festivalSection.className = 'goshuin-section goshuin-festival-box';

    const festivalInfo = document.createElement('div');
    festivalInfo.className = 'goshuin-festival-info';
    passportFestivalHeadingEl = document.createElement('h3');
    passportFestivalHeadingEl.className = 'goshuin-section__title';
    passportFestivalDescEl = document.createElement('p');
    passportFestivalDescEl.className = 'goshuin-festival-desc';
    festivalInfo.append(passportFestivalHeadingEl, passportFestivalDescEl);

    passportFestivalBtn = document.createElement('button');
    passportFestivalBtn.type = 'button';
    passportFestivalBtn.className = 'goshuin-festival-btn';
    passportFestivalBtn.innerHTML = `${SVG_FESTIVAL_LANTERN}<span data-role="btn-text"></span>`;
    passportFestivalBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gs = gameStore.getState();
      if (!gs.matsuriFestivalUnlocked) return;
      const willActivate = !gs.matsuriFestivalActive;
      gameStore.toggleMatsuriFestival(willActivate);
      callbacks.onPlaySfx?.(willActivate ? 'matsuri_fanfare' : 'click');
    });

    festivalSection.append(festivalInfo, passportFestivalBtn);

    // ChillPark Ecosystem Links
    const appsSection = document.createElement('section');
    appsSection.className = 'goshuin-section';
    passportAppsHeadingEl = document.createElement('h3');
    passportAppsHeadingEl.className = 'goshuin-section__title';

    const appsRow = document.createElement('div');
    appsRow.className = 'goshuin-apps-row';
    for (const app of CHILLPARK_ECOSYSTEM_LINKS) {
      const a = document.createElement('a');
      a.className = 'goshuin-app-link';
      a.href = app.href;
      a.innerHTML = `<span>${app.labelEn}</span>${SVG_ARROW_UP_RIGHT}`;
      appsRow.appendChild(a);
    }
    appsSection.append(passportAppsHeadingEl, appsRow);

    passportBody.append(
      summaryBox,
      stampGrid,
      drinksSection,
      passportFortuneSectionEl,
      festivalSection,
      appsSection,
    );
    passportModalEl.append(passportHandle, passportHeader, passportBody);
    passportRootEl.appendChild(passportModalEl);
    overlayHost.appendChild(passportRootEl);

    disposePassportSwipe = attachSheetSwipeDismiss({
      sheetEl: passportModalEl,
      scrollEl: passportBody,
      handleEl: passportHandle,
      headerEl: passportHeader,
      isEnabled: () => cachedIsMobile && Boolean(gameStore.getState().passportOpen),
      isReducedMotion: () => store.getState().reducedMotion,
      onDismiss: () => gameStore.setPassportOpen(false),
    });

    // 1C-iv. Authentic Japanese Paper Fortune Slip (#omikuji-modal)
    omikujiRootEl = document.createElement('div');
    omikujiRootEl.id = 'omikuji-modal-root';
    omikujiRootEl.className = 'game-modal-backdrop';
    omikujiRootEl.setAttribute('aria-hidden', 'true');
    omikujiRootEl.addEventListener('click', (e) => {
      if (e.target === omikujiRootEl) {
        closeOmikujiOverlay();
      }
    });

    omikujiModalEl = document.createElement('div');
    omikujiModalEl.id = 'omikuji-modal';
    omikujiModalEl.className = 'omikuji-slip';
    omikujiModalEl.setAttribute('role', 'dialog');
    omikujiModalEl.setAttribute('aria-modal', 'true');
    omikujiModalEl.setAttribute('aria-labelledby', 'omikuji-rank-title');

    const omikujiHandle = document.createElement('div');
    omikujiHandle.className = 'sheet-drag-handle sheet-drag-handle--ink';
    omikujiHandle.setAttribute('aria-hidden', 'true');

    const omikujiTopBar = document.createElement('div');
    omikujiTopBar.className = 'omikuji-slip__top';

    const omikujiMetaWrap = document.createElement('div');
    omikujiMetaWrap.className = 'omikuji-slip__meta';
    omikujiEyebrowEl = document.createElement('span');
    omikujiEyebrowEl.className = 'omikuji-slip__eyebrow';
    omikujiSlipNumEl = document.createElement('span');
    omikujiSlipNumEl.className = 'omikuji-slip__num';
    omikujiMetaWrap.append(omikujiEyebrowEl, omikujiSlipNumEl);

    omikujiCloseBtn = document.createElement('button');
    omikujiCloseBtn.type = 'button';
    omikujiCloseBtn.className = 'omikuji-slip__close';
    omikujiCloseBtn.innerHTML = SVG_CLOSE;
    omikujiCloseBtn.addEventListener('click', () => {
      closeOmikujiOverlay();
      callbacks.onPlaySfx?.('click');
    });

    omikujiTopBar.append(omikujiMetaWrap, omikujiCloseBtn);

    const omikujiBody = document.createElement('div');
    omikujiBody.className = 'omikuji-slip__body';

    const rankBanner = document.createElement('div');
    rankBanner.className = 'omikuji-rank-banner';
    omikujiRankZhEl = document.createElement('h2');
    omikujiRankZhEl.id = 'omikuji-rank-title';
    omikujiRankZhEl.className = 'omikuji-rank-banner__kanji';
    omikujiRankSubEl = document.createElement('p');
    omikujiRankSubEl.className = 'omikuji-rank-banner__sub';
    rankBanner.append(omikujiRankZhEl, omikujiRankSubEl);

    omikujiPoemEl = document.createElement('p');
    omikujiPoemEl.className = 'omikuji-slip__poem';

    omikujiMeaningEl = document.createElement('p');
    omikujiMeaningEl.className = 'omikuji-slip__meaning';

    const detailsList = document.createElement('div');
    detailsList.className = 'omikuji-details';

    const makeDetailRow = () => {
      const row = document.createElement('div');
      row.className = 'omikuji-detail-row';
      const lbl = document.createElement('span');
      lbl.className = 'omikuji-detail-row__label';
      const val = document.createElement('span');
      val.className = 'omikuji-detail-row__value';
      row.append(lbl, val);
      detailsList.appendChild(row);
      return { lbl, val };
    };

    const spotRow = makeDetailRow();
    omikujiSpotLabelEl = spotRow.lbl;
    omikujiSpotValEl = spotRow.val;

    const itemRow = makeDetailRow();
    omikujiItemLabelEl = itemRow.lbl;
    omikujiItemValEl = itemRow.val;

    const tipRow = makeDetailRow();
    omikujiTipLabelEl = tipRow.lbl;
    omikujiTipValEl = tipRow.val;

    const omikujiActions = document.createElement('div');
    omikujiActions.className = 'omikuji-slip__actions';

    omikujiDrawAgainBtn = document.createElement('button');
    omikujiDrawAgainBtn.type = 'button';
    omikujiDrawAgainBtn.className = 'omikuji-btn omikuji-btn--secondary';
    omikujiDrawAgainBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      previewLastOmikujiOpen = false;
      gameStore.drawOmikuji();
      callbacks.onPlaySfx?.('suzu_bell');
    });

    omikujiAcceptBtn = document.createElement('button');
    omikujiAcceptBtn.type = 'button';
    omikujiAcceptBtn.className = 'omikuji-btn omikuji-btn--primary';
    omikujiAcceptBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeOmikujiOverlay();
      callbacks.onPlaySfx?.('click');
    });

    omikujiActions.append(omikujiDrawAgainBtn, omikujiAcceptBtn);
    omikujiBody.append(
      rankBanner,
      omikujiPoemEl,
      omikujiMeaningEl,
      detailsList,
      omikujiActions,
    );
    omikujiModalEl.append(omikujiHandle, omikujiTopBar, omikujiBody);
    omikujiRootEl.appendChild(omikujiModalEl);
    overlayHost.appendChild(omikujiRootEl);

    disposeOmikujiSwipe = attachSheetSwipeDismiss({
      sheetEl: omikujiModalEl,
      scrollEl: omikujiBody,
      handleEl: omikujiHandle,
      headerEl: omikujiTopBar,
      isEnabled: () =>
        cachedIsMobile &&
        Boolean(gameStore.getState().omikujiModalOpen || previewLastOmikujiOpen),
      isReducedMotion: () => store.getState().reducedMotion,
      onDismiss: closeOmikujiOverlay,
    });

    // 1C-v. Non-Blocking Floating Game Toast (#game-toast)
    gameToastEl = document.createElement('div');
    gameToastEl.id = 'game-toast';
    gameToastEl.className = 'game-toast';
    gameToastEl.setAttribute('role', 'status');
    gameToastEl.setAttribute('aria-live', 'polite');
    gameToastEl.setAttribute('aria-hidden', 'true');

    gameToastIconEl = document.createElement('span');
    gameToastIconEl.className = 'game-toast__icon';
    gameToastIconEl.setAttribute('aria-hidden', 'true');

    const gameToastCopy = document.createElement('div');
    gameToastCopy.className = 'game-toast__copy';

    gameToastTitleEl = document.createElement('div');
    gameToastTitleEl.className = 'game-toast__title';

    gameToastSubEl = document.createElement('div');
    gameToastSubEl.className = 'game-toast__sub';

    gameToastCopy.append(gameToastTitleEl, gameToastSubEl);
    gameToastEl.append(gameToastIconEl, gameToastCopy);
    overlayHost.appendChild(gameToastEl);

    window.addEventListener('keydown', handleGameModalKeydown, true);
  }

  // =========================================================================
  // 2. SEASON & ROOM CONTROL DOCK (#hud-controls) + DESKTOP WASD HINT
  // =========================================================================

  let seasonBarEl: HTMLDivElement | null = null;
  let mobDockModesEl: HTMLDivElement | null = null;
  const mobViewModeBtns = new Map<ViewMode, HTMLButtonElement>();
  let seasonPillsWrapEl: HTMLDivElement | null = null;
  const seasonBtns = new Map<
    SeasonName,
    { btn: HTMLButtonElement; labelEl: HTMLSpanElement }
  >();
  let seasonSliderEl: HTMLInputElement | null = null;
  let roomPillsWrapEl: HTMLDivElement | null = null;
  const roomBtns = new Map<AreaId | 'exterior', HTMLButtonElement>();
  const japanZoneBtns = new Map<JapanZoneId, HTMLButtonElement>();
  let wasdHintEl: HTMLDivElement | null = null;
  let wasdMoveEl: HTMLSpanElement | null = null;
  let wasdLookEl: HTMLSpanElement | null = null;
  let wasdInteractEl: HTMLSpanElement | null = null;
  let wasdHopEl: HTMLSpanElement | null = null;
  let wasdExitEl: HTMLSpanElement | null = null;

  if (hudControlsRoot && typeof document !== 'undefined') {
    hudControlsRoot.textContent = '';

    seasonBarEl = document.createElement('div');
    seasonBarEl.id = 'mobile-thumb-dock';
    seasonBarEl.className = 'hud-season-bar';

    mobDockModesEl = document.createElement('div');
    mobDockModesEl.className = 'mob-dock-modes';
    mobDockModesEl.setAttribute('role', 'group');
    mobDockModesEl.setAttribute('aria-label', 'View Mode');
    mobDockModesEl.hidden = !cachedIsMobile;

    for (const mode of VIEW_MODE_ORDER) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'segmented-btn mob-dock-mode-btn';
      btn.dataset.mobViewMode = mode;
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => {
        callbacks.onViewModeChange(mode);
      });
      mobDockModesEl.appendChild(btn);
      mobViewModeBtns.set(mode, btn);
    }

    seasonPillsWrapEl = document.createElement('div');
    seasonPillsWrapEl.className = 'season-pills';
    seasonPillsWrapEl.setAttribute('role', 'group');
    seasonPillsWrapEl.setAttribute('aria-label', 'Seasons');

    for (const season of SEASON_ORDER) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'season-btn';
      btn.dataset.season = season;
      btn.setAttribute('aria-pressed', 'false');

      const dot = document.createElement('span');
      dot.className = 'season-btn__dot';
      dot.setAttribute('aria-hidden', 'true');

      const labelEl = document.createElement('span');
      btn.append(dot, labelEl);
      btn.addEventListener('click', () => {
        callbacks.onSeasonSelect(season);
      });

      seasonPillsWrapEl.appendChild(btn);
      seasonBtns.set(season, { btn, labelEl });
    }

    const sliderWrap = document.createElement('div');
    sliderWrap.className = 'season-slider-wrap';

    seasonSliderEl = document.createElement('input');
    seasonSliderEl.type = 'range';
    seasonSliderEl.className = 'season-slider';
    seasonSliderEl.min = '0';
    seasonSliderEl.max = '3.99';
    seasonSliderEl.step = '0.01';
    seasonSliderEl.value = '2.00';
    seasonSliderEl.setAttribute('aria-label', 'Continuous season transition');

    seasonSliderEl.addEventListener('pointerdown', () => {
      isDraggingSeasonSlider = true;
    });
    seasonSliderEl.addEventListener('pointerup', () => {
      isDraggingSeasonSlider = false;
    });
    seasonSliderEl.addEventListener('pointercancel', () => {
      isDraggingSeasonSlider = false;
    });
    seasonSliderEl.addEventListener('blur', () => {
      isDraggingSeasonSlider = false;
    });
    seasonSliderEl.addEventListener('change', () => {
      isDraggingSeasonSlider = false;
      if (seasonSliderEl) {
        callbacks.onSeasonSlider(clamp(Number(seasonSliderEl.value), 0, 3.99));
      }
    });
    seasonSliderEl.addEventListener('input', () => {
      if (seasonSliderEl) {
        callbacks.onSeasonSlider(clamp(Number(seasonSliderEl.value), 0, 3.99));
      }
    });

    sliderWrap.appendChild(seasonSliderEl);

    const dockDivider = document.createElement('span');
    dockDivider.className = 'hud-divider';
    dockDivider.setAttribute('aria-hidden', 'true');

    roomPillsWrapEl = document.createElement('div');
    roomPillsWrapEl.className = 'room-pills';
    roomPillsWrapEl.setAttribute('role', 'group');
    roomPillsWrapEl.setAttribute('aria-label', 'Cabin Areas');

    const exteriorBtn = document.createElement('button');
    exteriorBtn.type = 'button';
    exteriorBtn.className = 'room-pill-btn';
    exteriorBtn.dataset.room = 'exterior';
    exteriorBtn.addEventListener('click', () => {
      callbacks.onExitExterior();
      if (isMobileViewport()) setDrawerOpen(false);
    });
    roomPillsWrapEl.appendChild(exteriorBtn);
    roomBtns.set('exterior', exteriorBtn);

    for (const areaId of ROOM_PILL_ORDER) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'room-pill-btn';
      btn.dataset.room = areaId;
      btn.addEventListener('click', () => {
        const enter = store.getState().viewMode === 'interior';
        callbacks.onSelectArea(areaId, enter);
        if (isMobileViewport()) setDrawerOpen(false);
      });
      roomPillsWrapEl.appendChild(btn);
      roomBtns.set(areaId, btn);
    }

    if (hasJapanZones) {
      const jpSep = document.createElement('span');
      jpSep.className = 'room-pills__sep';
      jpSep.setAttribute('aria-hidden', 'true');
      roomPillsWrapEl.appendChild(jpSep);

      for (const zoneId of JAPAN_ZONE_ORDER) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'room-pill-btn room-pill-btn--japan';
        btn.dataset.japanZone = zoneId;
        btn.addEventListener('click', () => {
          callbacks.onPlaySfx?.('click');
          callbacks.onFlyToJapanZone?.(zoneId, true);
          if (isMobileViewport()) setDrawerOpen(false);
        });
        roomPillsWrapEl.appendChild(btn);
        japanZoneBtns.set(zoneId, btn);
      }
    }

    seasonBarEl.append(
      mobDockModesEl,
      seasonPillsWrapEl,
      sliderWrap,
      dockDivider,
      roomPillsWrapEl,
    );
    hudControlsRoot.appendChild(seasonBarEl);

    // Mount desktop GTA keyboard hint on #cabin-main (not inside transformed #hud-controls)
    wasdHintEl = document.createElement('div');
    wasdHintEl.className = 'wasd-hint';
    wasdHintEl.setAttribute('aria-hidden', 'true');
    wasdHintEl.style.pointerEvents = 'none';

    const makeHintGroup = (keyText: string): HTMLSpanElement => {
      const g = document.createElement('span');
      g.className = 'wasd-hint__group';
      const kbd = document.createElement('kbd');
      kbd.className = 'keycap';
      kbd.textContent = keyText;
      const text = document.createElement('span');
      g.append(kbd, text);
      wasdHintEl?.appendChild(g);
      return text;
    };

    wasdMoveEl = makeHintGroup('WASD');
    wasdLookEl = makeHintGroup('Drag');
    wasdInteractEl = makeHintGroup('E');
    if (gameStore || callbacks.onHop) {
      wasdHopEl = makeHintGroup('Space');
    }
    wasdExitEl = makeHintGroup('Esc');

    const hintHost = document.getElementById('cabin-main') ?? document.body;
    hintHost.appendChild(wasdHintEl);
  }

  // =========================================================================
  // 3. REFERENCE-MATCHED DARK GLASSMORPHISM TELEMETRY CARD (#card-root)
  // =========================================================================

  let mountedCard: MountedCardRefs | null = null;

  const createToggleBtn = (
    key: string,
    iconSvg: string,
    onClick: () => void,
    toggleMap: Map<string, HTMLButtonElement>,
  ): HTMLButtonElement => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'telemetry-btn';
    btn.dataset.control = key;
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = `${iconSvg}<span data-role="btn-text"></span>`;
    btn.addEventListener('click', onClick);
    toggleMap.set(key, btn);
    return btn;
  };

  const createInspectBtn = (
    propName: PropNodeName,
    inspectList: Array<{ propName: PropNodeName; btn: HTMLButtonElement }>,
  ): HTMLButtonElement => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'telemetry-inspect-btn';
    btn.dataset.inspectProp = propName;
    btn.innerHTML = SVG_INSPECT;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerInspectProp(propName);
    });
    inspectList.push({ propName, btn });
    return btn;
  };

  const createSplitToggle = (
    key: string,
    propName: PropNodeName,
    iconSvg: string,
    onClick: () => void,
    refs: MountedCardRefs,
  ): HTMLDivElement => {
    const wrap = document.createElement('div');
    wrap.className = 'telemetry-action-split';
    const mainBtn = createToggleBtn(key, iconSvg, onClick, refs.toggleButtons);
    const inspBtn = createInspectBtn(propName, refs.inspectButtons);
    wrap.append(mainBtn, inspBtn);
    return wrap;
  };

  const createPortalLink = (
    portal: PortalLinkSpec,
  ): { el: HTMLAnchorElement; labelSpan: HTMLSpanElement; portal: PortalLinkSpec } => {
    const a = document.createElement('a');
    a.className = 'telemetry-portal-link';
    a.href = portal.url;
    const labelSpan = document.createElement('span');
    a.appendChild(labelSpan);
    a.insertAdjacentHTML('beforeend', SVG_ARROW_UP_RIGHT);
    return { el: a, labelSpan, portal };
  };

  const buildTelemetryCard = (areaId: AreaId, state: CabinState): MountedCardRefs => {
    const spec: CabinAreaSpec = CABIN_AREAS_BY_ID[areaId];
    const section = document.createElement('section');
    section.id = `telemetry-card-${areaId}`;
    section.className = 'telemetry-card';
    section.dataset.areaId = areaId;
    section.setAttribute('role', 'region');
    section.setAttribute('aria-label', spec.labelEn);

    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      section.style.left = `${Math.max(20, window.innerWidth - 360)}px`;
      section.style.top = '88px';
    }

    const handle = document.createElement('div');
    handle.className = 'sheet-drag-handle telemetry-card__sheet-handle';
    handle.setAttribute('aria-hidden', 'true');

    // Header
    const header = document.createElement('header');
    header.className = 'telemetry-card__header';

    const titleWrap = document.createElement('div');
    titleWrap.style.minWidth = '0';
    titleWrap.style.flex = '1';

    const titleEl = document.createElement('h2');
    titleEl.className = 'telemetry-card__zone';
    titleEl.textContent = spec.labelEn;

    const subRow = document.createElement('p');
    subRow.className = 'telemetry-card__sub';
    subRow.style.display = 'flex';
    subRow.style.alignItems = 'center';
    subRow.style.flexWrap = 'wrap';
    subRow.style.gap = '6px';

    const subNameEl = document.createElement('span');
    const statusBadgeEl = document.createElement('span');
    statusBadgeEl.className = 'tabular-nums';
    statusBadgeEl.style.display = 'inline-flex';
    statusBadgeEl.style.alignItems = 'center';
    statusBadgeEl.style.padding = '2px 7px';
    statusBadgeEl.style.borderRadius = '9999px';
    statusBadgeEl.style.fontSize = '11px';
    statusBadgeEl.style.fontWeight = '500';
    statusBadgeEl.style.lineHeight = '1.2';

    subRow.append(subNameEl, statusBadgeEl);
    titleWrap.append(titleEl, subRow);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'telemetry-card__close';
    closeBtn.innerHTML = SVG_CLOSE;
    closeBtn.addEventListener('click', () => {
      store.setState({ openCardAreaId: null });
    });

    header.append(titleWrap, closeBtn);

    // Metrics: Temperature (14 amber dots) + Humidity (14 cyan-mint dots)
    const metrics = document.createElement('div');
    metrics.className = 'telemetry-metrics';

    const makeMetricRow = (
      kind: 'temp' | 'humidity',
      title: string,
      subtitle: string,
      iconHtml: string,
      minVal: number,
      maxVal: number,
    ) => {
      const row = document.createElement('div');
      row.className = `telemetry-row telemetry-row--${kind}`;

      const top = document.createElement('div');
      top.className = 'telemetry-row__top';

      const meta = document.createElement('div');
      meta.className = 'telemetry-row__meta';
      meta.innerHTML = iconHtml;

      const titles = document.createElement('div');
      titles.className = 'telemetry-row__titles';

      const h3 = document.createElement('h3');
      h3.className = 'telemetry-row__title';
      h3.textContent = title;

      const sub = document.createElement('p');
      sub.className = 'telemetry-row__subtitle';
      sub.textContent = subtitle;

      titles.append(h3, sub);
      meta.appendChild(titles);

      const reading = document.createElement('div');
      reading.className = 'telemetry-row__reading';

      const valEl = document.createElement('span');
      valEl.className = 'telemetry-row__value tabular-nums';

      const moodEl = document.createElement('span');
      moodEl.className = 'telemetry-row__mood';
      moodEl.setAttribute('aria-hidden', 'true');

      reading.append(valEl, moodEl);
      top.append(meta, reading);

      const meter = document.createElement('div');
      meter.className = `meter-bar ${kind === 'temp' ? 'meter-bar--amber' : 'meter-bar--cyan'}`;
      meter.setAttribute('role', 'meter');
      meter.setAttribute('aria-label', title);
      meter.setAttribute('aria-valuemin', String(minVal));
      meter.setAttribute('aria-valuemax', String(maxVal));

      const dots: HTMLSpanElement[] = [];
      for (let i = 0; i < METER_DOT_COUNT; i++) {
        const dot = document.createElement('span');
        dot.className = 'meter-dot';
        meter.appendChild(dot);
        dots.push(dot);
      }

      row.append(top, meter);
      return { row, valEl, moodEl, meter, dots };
    };

    const tempRow = makeMetricRow(
      'temp',
      'Temperature',
      `Optimally: ${spec.optimalTempC[0]}–${spec.optimalTempC[1]} °C`,
      SVG_THERMOMETER,
      TEMP_METER_MIN,
      TEMP_METER_MAX,
    );

    const humRow = makeMetricRow(
      'humidity',
      'Humidity',
      `Optimally: ${spec.optimalHumidityPct[0]}–${spec.optimalHumidityPct[1]} %`,
      SVG_DROPLETS,
      0,
      100,
    );

    metrics.append(tempRow.row, humRow.row);

    const refs: MountedCardRefs = {
      areaId,
      rootEl: section,
      sheetHandleEl: handle,
      disposeSwipe: () => {},
      subNameEl,
      statusBadgeEl,
      closeBtn,
      tempValEl: tempRow.valEl,
      tempMoodEl: tempRow.moodEl,
      tempMeterEl: tempRow.meter,
      tempDots: tempRow.dots,
      humValEl: humRow.valEl,
      humMoodEl: humRow.moodEl,
      humMeterEl: humRow.meter,
      humDots: humRow.dots,
      sliderInput: null,
      sliderLabelEl: null,
      sliderPctEl: null,
      sliderProp: null,
      isDraggingSlider: false,
      toggleButtons: new Map(),
      inspectButtons: [],
      portalLinks: [],
      hearthHeadingEl: null,
      hearthStageBtns: new Map(),
      vinylMoodRowEl: null,
      vinylMoodBtns: new Map(),
      espressoProgressTrackEl: null,
      espressoProgressFillEl: null,
      studyClockHeadingEl: null,
      studyClockBadgeEl: null,
      mirrorHeadingEl: null,
      mirrorModeBtns: new Map(),
      ctaBtn: document.createElement('button'),
      ctaLabelSpan: document.createElement('span'),
      lastTempMood: null,
      lastHumMood: null,
      lastTempCount: -1,
      lastHumCount: -1,
      lastCardLang: null,
      lastWarmHighlight: null,
      lastSliderPct: -1,
      lastHearthStage: null,
      lastVinylMood: null,
      lastVinylVisible: null,
      lastEspressoShow: null,
      lastEspressoReady: null,
      lastMirrorMode: null,
    };

    // Optional range control row (Living: Dimmer; Loft: Motorized Blinds)
    let sliderRowEl: HTMLDivElement | null = null;
    if (areaId === 'living' || areaId === 'loft') {
      const sliderProp: 'Prop_Main_Dimmer' | 'Prop_Loft_Blinds' =
        areaId === 'living' ? 'Prop_Main_Dimmer' : 'Prop_Loft_Blinds';
      sliderRowEl = document.createElement('div');
      sliderRowEl.className = 'telemetry-row telemetry-row--slider';

      const sliderHead = document.createElement('div');
      sliderHead.className = 'telemetry-block-head';

      const sliderLabelEl = document.createElement('span');
      sliderLabelEl.className = 'telemetry-block-head__label';

      const sliderMetaRight = document.createElement('div');
      sliderMetaRight.className = 'telemetry-block-head__right';

      const sliderPctEl = document.createElement('span');
      sliderPctEl.className = 'tabular-nums';
      sliderPctEl.style.fontWeight = '600';
      sliderPctEl.style.color =
        areaId === 'living' ? 'var(--color-amber-300)' : 'var(--color-cyan-300)';

      sliderMetaRight.append(
        sliderPctEl,
        createInspectBtn(sliderProp, refs.inspectButtons),
      );
      sliderHead.append(sliderLabelEl, sliderMetaRight);

      const sliderInput = document.createElement('input');
      sliderInput.type = 'range';
      sliderInput.className = 'season-slider';
      sliderInput.min = '0';
      sliderInput.max = '100';
      sliderInput.step = '1';
      sliderInput.style.width = '100%';
      sliderInput.style.background =
        areaId === 'living'
          ? 'linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))'
          : 'linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))';

      sliderInput.addEventListener('pointerdown', () => {
        refs.isDraggingSlider = true;
      });
      sliderInput.addEventListener('pointerup', () => {
        refs.isDraggingSlider = false;
      });
      sliderInput.addEventListener('pointercancel', () => {
        refs.isDraggingSlider = false;
      });
      sliderInput.addEventListener('blur', () => {
        refs.isDraggingSlider = false;
      });
      sliderInput.addEventListener('input', () => {
        const pct = clamp(Number(sliderInput.value), 0, 100);
        sliderPctEl.textContent = `${Math.round(pct)}%`;
        callbacks.onSetPropValue(sliderProp, pct / 100);
      });
      sliderInput.addEventListener('change', () => {
        refs.isDraggingSlider = false;
        const pct = clamp(Number(sliderInput.value), 0, 100);
        callbacks.onSetPropValue(sliderProp, pct / 100);
      });

      sliderRowEl.append(sliderHead, sliderInput);
      refs.sliderInput = sliderInput;
      refs.sliderLabelEl = sliderLabelEl;
      refs.sliderPctEl = sliderPctEl;
      refs.sliderProp = sliderProp;
    }

    // Area-specific Enriched v2 Controls + Portal Links + Primary CTA
    const actions = document.createElement('div');
    actions.className = 'telemetry-card__actions';

    if (areaId === 'living') {
      // 3-Stage Hearth Segmented Pill (Off | Embers | Roaring)
      const hearthBlock = document.createElement('div');
      hearthBlock.className = 'telemetry-segment-block';

      const hearthHead = document.createElement('div');
      hearthHead.className = 'telemetry-block-head';

      const hearthTitle = document.createElement('span');
      hearthTitle.className = 'telemetry-block-head__label';
      hearthTitle.innerHTML = SVG_FLAME;
      const hearthHeadingEl = document.createElement('span');
      hearthTitle.appendChild(hearthHeadingEl);
      refs.hearthHeadingEl = hearthHeadingEl;

      hearthHead.append(
        hearthTitle,
        createInspectBtn('Prop_Fireplace', refs.inspectButtons),
      );

      const hearthSeg = document.createElement('div');
      hearthSeg.className = 'telemetry-segmented';
      hearthSeg.setAttribute('role', 'group');

      for (const stage of HEARTH_STAGES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'telemetry-seg-btn';
        btn.dataset.hearthStage = String(stage);
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', () => {
          triggerHearthStage(stage);
        });
        hearthSeg.appendChild(btn);
        refs.hearthStageBtns.set(stage, btn);
      }

      hearthBlock.append(hearthHead, hearthSeg);
      actions.appendChild(hearthBlock);

      // Vinyl Soundscape Toggle + Conditional Vinyl Mood Chips
      const vinylBlock = document.createElement('div');
      vinylBlock.className = 'telemetry-vinyl-block';

      vinylBlock.appendChild(
        createSplitToggle(
          'vinyl',
          'Prop_Vinyl_Player',
          SVG_DISC,
          () => callbacks.onTriggerProp('Prop_Vinyl_Player'),
          refs,
        ),
      );

      const moodRow = document.createElement('div');
      moodRow.className = 'telemetry-mood-chips';
      moodRow.setAttribute('role', 'group');

      for (const mood of VINYL_MOODS) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'telemetry-chip-btn';
        chip.dataset.vinylMood = mood;
        chip.setAttribute('aria-pressed', 'false');
        chip.addEventListener('click', () => {
          triggerVinylMood(mood);
        });
        moodRow.appendChild(chip);
        refs.vinylMoodBtns.set(mood, chip);
      }

      refs.vinylMoodRowEl = moodRow;
      vinylBlock.appendChild(moodRow);
      actions.appendChild(vinylBlock);

      // Atrium Pendant Toggle
      actions.appendChild(
        createSplitToggle(
          'atrium-pendant',
          'Prop_Atrium_Pendant',
          SVG_PENDANT,
          () => callbacks.onTriggerProp('Prop_Atrium_Pendant'),
          refs,
        ),
      );

      // Espresso Bar Brew Button + Live Progress Bar
      const espressoWrap = document.createElement('div');
      espressoWrap.className = 'telemetry-espresso-block';

      const espressoSplit = createSplitToggle(
        'espresso',
        'Prop_Espresso_Bar',
        SVG_COFFEE,
        () => callbacks.onTriggerProp('Prop_Espresso_Bar'),
        refs,
      );

      const espTrack = document.createElement('div');
      espTrack.className = 'espresso-progress-track';
      espTrack.setAttribute('role', 'progressbar');
      espTrack.setAttribute('aria-valuemin', '0');
      espTrack.setAttribute('aria-valuemax', '100');
      espTrack.setAttribute('aria-valuenow', '0');

      const espFill = document.createElement('div');
      espFill.className = 'espresso-progress-fill';
      espTrack.appendChild(espFill);

      refs.espressoProgressTrackEl = espTrack;
      refs.espressoProgressFillEl = espFill;
      espressoWrap.append(espressoSplit, espTrack);
      actions.appendChild(espressoWrap);
    } else if (areaId === 'study') {
      // HK Wall Clock Live HH:MM Badge + Sweep/Tick Toggle
      const clockBlock = document.createElement('div');
      clockBlock.className = 'telemetry-clock-block';

      const clockHead = document.createElement('div');
      clockHead.className = 'telemetry-block-head';

      const clockTitle = document.createElement('span');
      clockTitle.className = 'telemetry-block-head__label';
      clockTitle.innerHTML = SVG_CLOCK;
      const clockHeadingEl = document.createElement('span');
      clockTitle.appendChild(clockHeadingEl);
      refs.studyClockHeadingEl = clockHeadingEl;

      const clockRight = document.createElement('div');
      clockRight.className = 'telemetry-block-head__right';

      const clockBadge = document.createElement('span');
      clockBadge.className = 'telemetry-clock-badge tabular-nums';
      clockBadge.textContent = formatHKClock(new Date());
      refs.studyClockBadgeEl = clockBadge;

      clockRight.append(
        clockBadge,
        createInspectBtn('Prop_Wall_Clock', refs.inspectButtons),
      );
      clockHead.append(clockTitle, clockRight);

      const clockToggle = createToggleBtn(
        'clock-sweep',
        SVG_CLOCK,
        () => callbacks.onTriggerProp('Prop_Wall_Clock'),
        refs.toggleButtons,
      );
      clockToggle.classList.add('telemetry-btn--compact');

      clockBlock.append(clockHead, clockToggle);
      actions.appendChild(clockBlock);

      // Desk Lamp Toggle
      actions.appendChild(
        createSplitToggle(
          'desk-lamp',
          'Prop_Desk_Lamp',
          SVG_LAMP,
          () => callbacks.onTriggerProp('Prop_Desk_Lamp'),
          refs,
        ),
      );

      // Study PC Portals + subtle inspect button
      const portalRow = document.createElement('div');
      portalRow.className = 'telemetry-portal-row';
      for (const portal of CABIN_PROPS_BY_NAME.Prop_Study_PC.portals) {
        const link = createPortalLink(portal);
        refs.portalLinks.push(link);
        portalRow.appendChild(link.el);
      }
      portalRow.appendChild(createInspectBtn('Prop_Study_PC', refs.inspectButtons));
      actions.appendChild(portalRow);
    } else if (areaId === 'loft') {
      actions.append(
        createSplitToggle(
          'bedside-lamp',
          'Prop_Bedside_Lamp',
          SVG_LAMP,
          () => callbacks.onTriggerProp('Prop_Bedside_Lamp'),
          refs,
        ),
        createSplitToggle(
          'pill-status',
          'Prop_Pill_Box',
          SVG_PILL,
          () =>
            callbacks.onSetPropValue(
              'Prop_Pill_Box',
              !store.getState().pillTakenToday,
            ),
          refs,
        ),
        createSplitToggle(
          'terrace-tub-loft',
          'Prop_Terrace_Tub',
          SVG_TUB,
          () => callbacks.onTriggerProp('Prop_Terrace_Tub'),
          refs,
        ),
      );
      for (const portal of CABIN_PROPS_BY_NAME.Prop_Pill_Box.portals) {
        const link = createPortalLink(portal);
        refs.portalLinks.push(link);
        actions.appendChild(link.el);
      }
    } else if (areaId === 'wellness') {
      // Backlit Mirror Halo 3-Mode Selector (Off | 3000K | 5200K)
      const mirrorBlock = document.createElement('div');
      mirrorBlock.className = 'telemetry-segment-block';

      const mirrorHead = document.createElement('div');
      mirrorHead.className = 'telemetry-block-head';

      const mirrorTitle = document.createElement('span');
      mirrorTitle.className = 'telemetry-block-head__label';
      mirrorTitle.innerHTML = SVG_MIRROR;
      const mirrorHeadingEl = document.createElement('span');
      mirrorTitle.appendChild(mirrorHeadingEl);
      refs.mirrorHeadingEl = mirrorHeadingEl;

      mirrorHead.append(
        mirrorTitle,
        createInspectBtn('Prop_Wellness_Mirror', refs.inspectButtons),
      );

      const mirrorSeg = document.createElement('div');
      mirrorSeg.className = 'telemetry-segmented';
      mirrorSeg.setAttribute('role', 'group');

      for (const mode of MIRROR_MODES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'telemetry-seg-btn';
        btn.dataset.mirrorMode = String(mode);
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', () => {
          callbacks.onSetPropValue('Prop_Wellness_Mirror', mode);
        });
        mirrorSeg.appendChild(btn);
        refs.mirrorModeBtns.set(mode, btn);
      }

      mirrorBlock.append(mirrorHead, mirrorSeg);
      actions.appendChild(mirrorBlock);

      // Dumbbells Workout Log + Portal
      actions.appendChild(
        createSplitToggle(
          'workout-log',
          'Prop_Dumbbells',
          SVG_DUMBBELL,
          () =>
            callbacks.onSetPropValue(
              'Prop_Dumbbells',
              !store.getState().workoutSessionLogged,
            ),
          refs,
        ),
      );
      for (const portal of CABIN_PROPS_BY_NAME.Prop_Dumbbells.portals) {
        const link = createPortalLink(portal);
        refs.portalLinks.push(link);
        actions.appendChild(link.el);
      }
    } else if (areaId === 'deck') {
      actions.append(
        createSplitToggle(
          'terrace-tub',
          'Prop_Terrace_Tub',
          SVG_TUB,
          () => callbacks.onTriggerProp('Prop_Terrace_Tub'),
          refs,
        ),
        createSplitToggle(
          'string-lights',
          'Prop_String_Lights',
          SVG_STRING_LIGHTS,
          () => callbacks.onTriggerProp('Prop_String_Lights'),
          refs,
        ),
        createSplitToggle(
          'patio-door',
          'Prop_Patio_Door',
          SVG_DOOR,
          () => callbacks.onTriggerProp('Prop_Patio_Door'),
          refs,
        ),
        createSplitToggle(
          'garden-lights',
          'Prop_Garden_Lights',
          SVG_SPARKLES,
          () => callbacks.onTriggerProp('Prop_Garden_Lights'),
          refs,
        ),
        createSplitToggle(
          'sync-weather',
          'Prop_Weather_Station',
          SVG_REFRESH,
          () => {
            weatherSyncFeedbackUntil = Date.now() + 2600;
            callbacks.onSyncLiveWeather();
            renderFromStore();
            if (weatherSyncTimer !== null && typeof window !== 'undefined') {
              window.clearTimeout(weatherSyncTimer);
            }
            if (typeof window !== 'undefined') {
              weatherSyncTimer = window.setTimeout(() => {
                weatherSyncTimer = null;
                if (!disposed) renderFromStore();
              }, 2650);
            }
          },
          refs,
        ),
      );
    }

    // Primary Enter Room CTA (full-width bottom row)
    refs.ctaBtn.type = 'button';
    refs.ctaBtn.className = 'telemetry-btn telemetry-portal-link--primary';
    refs.ctaBtn.style.flex = '1 0 100%';
    refs.ctaBtn.innerHTML = SVG_ENTER_ROOM;
    refs.ctaBtn.appendChild(refs.ctaLabelSpan);
    refs.ctaBtn.addEventListener('click', () => {
      const s = store.getState();
      if (s.viewMode === 'interior' && s.activeAreaId === areaId) {
        callbacks.onExitExterior();
      } else {
        callbacks.onSelectArea(areaId, true);
      }
    });
    actions.appendChild(refs.ctaBtn);

    section.append(handle, header, metrics);
    if (sliderRowEl) section.appendChild(sliderRowEl);
    section.appendChild(actions);

    refs.disposeSwipe = attachSheetSwipeDismiss({
      sheetEl: section,
      scrollEl: section,
      handleEl: handle,
      headerEl: header,
      isEnabled: () => cachedIsMobile,
      isReducedMotion: () => store.getState().reducedMotion,
      onDismiss: () => {
        store.setState({ openCardAreaId: null });
      },
      onDragProgress: setBackdropDragProgress,
    });

    patchTelemetryCard(refs, state);
    return refs;
  };

  const setBtnState = (
    btn: HTMLButtonElement | undefined,
    text: string,
    active: boolean,
  ): void => {
    if (!btn) return;
    let cache = btnRenderCache.get(btn);
    if (!cache) {
      cache = {
        span: btn.querySelector<HTMLSpanElement>('[data-role="btn-text"]'),
        text: '',
        active: null,
      };
      btnRenderCache.set(btn, cache);
    }
    if (cache.span && cache.text !== text) {
      cache.span.textContent = text;
      cache.text = text;
    }
    if (cache.active !== active) {
      cache.active = active;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  };

  const patchTelemetryCard = (card: MountedCardRefs, state: CabinState): void => {
    const { areaId } = card;
    const spec = CABIN_AREAS_BY_ID[areaId];
    const live = state.areas[areaId];
    const v2 = readV2State(state);
    const zh = state.lang === 'zh';
    const langChanged = card.lastCardLang !== state.lang;

    // Header subtitle + live status badge
    if (langChanged) {
      const floorTag =
        spec.floorLevel === 1
          ? zh
            ? '2F 閣樓'
            : 'Level 2'
          : areaId === 'deck'
            ? zh
              ? '戶外'
              : 'Outdoor'
            : zh
              ? '1F 地面'
              : 'Level 1';
      const subText = zh ? `${spec.labelZh} · ${floorTag}` : floorTag;
      if (card.subNameEl.textContent !== subText) {
        card.subNameEl.textContent = subText;
      }
    }

    const tempFormatted = `${live.tempC.toFixed(1)}°C`;
    const statusRaw = zh ? live.statusTextZh : live.statusTextEn;
    const badgeShort = statusRaw.split(' · ')[0] ?? statusRaw;
    const badgeText = `${badgeShort} · ${Math.round(live.tempC)}°C`;
    if (card.statusBadgeEl.textContent !== badgeText) {
      card.statusBadgeEl.textContent = badgeText;
    }

    const warmHighlight =
      (areaId === 'living' &&
        (v2.hearthStage > 0 || v2.atriumPendantOn || v2.espressoBrewing)) ||
      (areaId === 'deck' &&
        (state.gardenLightsOn || v2.stringLightsOn || v2.terraceTubOn)) ||
      (areaId === 'loft' && (state.bedsideLampOn || v2.terraceTubOn)) ||
      (areaId === 'wellness' && v2.wellnessMirrorMode === 1) ||
      (areaId === 'study' && state.deskLampOn);
    if (card.lastWarmHighlight !== warmHighlight) {
      card.lastWarmHighlight = warmHighlight;
      card.statusBadgeEl.style.background = warmHighlight
        ? 'rgba(245, 158, 11, 0.14)'
        : 'rgba(45, 212, 191, 0.12)';
      card.statusBadgeEl.style.border = warmHighlight
        ? '1px solid rgba(245, 158, 11, 0.30)'
        : '1px solid rgba(45, 212, 191, 0.28)';
      card.statusBadgeEl.style.color = warmHighlight
        ? 'var(--color-amber-300)'
        : 'var(--color-cyan-300)';
    }

    if (langChanged) {
      card.closeBtn.setAttribute('aria-label', zh ? '關閉資訊卡' : 'Close card');
      card.sheetHandleEl.title = labelWithResolver(
        t,
        'mobile.swipeDismiss',
        state.lang,
        '向下滑動關閉',
        'Swipe down to close',
      );
      const inspectPrefix = labelWithResolver(
        t,
        'delight.inspect',
        state.lang,
        '近距檢視',
        'Inspect',
      );
      for (const item of card.inspectButtons) {
        const propLabel = getPropDisplayName(item.propName, state.lang);
        const aria = `${inspectPrefix} · ${propLabel}`;
        item.btn.setAttribute('aria-label', aria);
        item.btn.title = aria;
      }
    }

    // Temperature reading, mood face & 14 amber dots
    if (card.tempValEl.textContent !== tempFormatted) {
      card.tempValEl.textContent = tempFormatted;
      card.tempMeterEl.setAttribute('aria-valuenow', live.tempC.toFixed(1));
    }

    const tempMood = evalMood(live.tempC, spec.optimalTempC, 2.5);
    if (tempMood !== card.lastTempMood) {
      card.tempMoodEl.innerHTML = svgMood(tempMood);
      card.lastTempMood = tempMood;
    }

    const tempCount = computeMeterActiveCount(
      live.tempC,
      TEMP_METER_MIN,
      TEMP_METER_MAX,
    );
    if (tempCount !== card.lastTempCount) {
      for (let i = 0; i < METER_DOT_COUNT; i++) {
        card.tempDots[i]?.classList.toggle('is-active', i < tempCount);
      }
      card.lastTempCount = tempCount;
    }

    // Humidity reading, mood face & 14 cyan-mint dots
    const humFormatted = `${Math.round(live.humidityPct)}%`;
    if (card.humValEl.textContent !== humFormatted) {
      card.humValEl.textContent = humFormatted;
      card.humMeterEl.setAttribute(
        'aria-valuenow',
        String(Math.round(live.humidityPct)),
      );
    }

    const humMood = evalMood(live.humidityPct, spec.optimalHumidityPct, 10);
    if (humMood !== card.lastHumMood) {
      card.humMoodEl.innerHTML = svgMood(humMood);
      card.lastHumMood = humMood;
    }

    const humCount = computeMeterActiveCount(live.humidityPct, 0, 100);
    if (humCount !== card.lastHumCount) {
      for (let i = 0; i < METER_DOT_COUNT; i++) {
        card.humDots[i]?.classList.toggle('is-active', i < humCount);
      }
      card.lastHumCount = humCount;
    }

    // Optional Slider (Living Dimmer / Loft Motorized Blinds)
    if (card.sliderInput && card.sliderLabelEl && card.sliderPctEl && card.sliderProp) {
      const isDimmer = card.sliderProp === 'Prop_Main_Dimmer';
      if (langChanged) {
        const sliderTitle = isDimmer
          ? zh
            ? '室內暖光調光'
            : 'Warm Lights Dimmer'
          : zh
            ? '電動雪松百葉簾'
            : 'Motorized Blinds';
        card.sliderLabelEl.textContent = sliderTitle;
        card.sliderInput.setAttribute('aria-label', sliderTitle);
      }
      const pct = Math.round(
        (isDimmer ? state.mainLightDimmer : state.loftBlindsOpen) * 100,
      );
      if (!card.isDraggingSlider && card.lastSliderPct !== pct) {
        card.lastSliderPct = pct;
        card.sliderInput.value = String(pct);
        card.sliderPctEl.textContent = `${pct}%`;
      }
    }

    // Area-specific v2 controls
    if (areaId === 'living') {
      if (langChanged && card.hearthHeadingEl) {
        card.hearthHeadingEl.textContent = getPropDisplayName(
          'Prop_Fireplace',
          state.lang,
        );
      }
      if (card.lastHearthStage !== v2.hearthStage || langChanged) {
        card.lastHearthStage = v2.hearthStage;
        for (const [stage, btn] of card.hearthStageBtns) {
          const active = v2.hearthStage === stage;
          btn.classList.toggle('is-active', active);
          btn.classList.toggle('is-amber', active && stage > 0);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
          if (langChanged) {
            btn.textContent = getHearthStageLabel(stage, state.lang);
          }
        }
      }

      const vinylActive = Boolean(state.vinylPlaying || state.audioEnabled);
      setBtnState(
        card.toggleButtons.get('vinyl'),
        vinylActive
          ? zh
            ? '黑膠播放中'
            : 'Vinyl Playing'
          : zh
            ? '黑膠音效'
            : 'Vinyl Soundscape',
        vinylActive,
      );
      if (card.vinylMoodRowEl && card.lastVinylVisible !== vinylActive) {
        card.lastVinylVisible = vinylActive;
        card.vinylMoodRowEl.classList.toggle('is-visible', vinylActive);
        card.vinylMoodRowEl.hidden = !vinylActive;
      }
      if (card.lastVinylMood !== v2.vinylMood || langChanged) {
        card.lastVinylMood = v2.vinylMood;
        for (const [mood, chip] of card.vinylMoodBtns) {
          const active = v2.vinylMood === mood;
          chip.classList.toggle('is-active', active);
          chip.setAttribute('aria-pressed', active ? 'true' : 'false');
          if (langChanged) {
            const fullLabel = getVinylMoodLabel(mood, state.lang);
            const compactLabel =
              !zh && mood === 'rain'
                ? 'Rain'
                : !zh && mood === 'lofi'
                  ? 'Lo-Fi'
                  : fullLabel;
            chip.textContent = compactLabel;
            chip.title = fullLabel;
          }
        }
      }

      setBtnState(
        card.toggleButtons.get('atrium-pendant'),
        v2.atriumPendantOn
          ? zh
            ? '中庭吊燈：亮起'
            : 'Pendant On'
          : zh
            ? '中庭麻布吊燈'
            : 'Pendant Off',
        v2.atriumPendantOn,
      );

      const brewPct = Math.round(v2.espressoBrewProgress * 100);
      const espressoText = v2.espressoBrewing
        ? `${labelWithResolver(t, 'espresso.brewing', state.lang, '沖煮中...', 'Brewing...')} ${brewPct}%`
        : v2.espressoCupReady
          ? labelWithResolver(
              t,
              'espresso.ready',
              state.lang,
              '熱咖啡已備好',
              'Fresh Cup Ready',
            )
          : labelWithResolver(
              t,
              'espresso.brew',
              state.lang,
              '沖煮特濃咖啡',
              'Brew Espresso',
            );
      setBtnState(
        card.toggleButtons.get('espresso'),
        espressoText,
        v2.espressoBrewing || v2.espressoCupReady,
      );

      if (card.espressoProgressTrackEl && card.espressoProgressFillEl) {
        const showBar = v2.espressoBrewing || v2.espressoCupReady;
        const isReady = v2.espressoCupReady && !v2.espressoBrewing;
        if (card.lastEspressoShow !== showBar) {
          card.lastEspressoShow = showBar;
          card.espressoProgressTrackEl.classList.toggle('is-visible', showBar);
        }
        if (card.lastEspressoReady !== isReady) {
          card.lastEspressoReady = isReady;
          card.espressoProgressTrackEl.classList.toggle('is-ready', isReady);
        }
        const targetPct = v2.espressoBrewing ? brewPct : v2.espressoCupReady ? 100 : 0;
        const pctStr = `${targetPct}%`;
        if (card.espressoProgressFillEl.style.width !== pctStr) {
          card.espressoProgressFillEl.style.width = pctStr;
          card.espressoProgressTrackEl.setAttribute('aria-valuenow', String(targetPct));
        }
      }
    } else if (areaId === 'study') {
      if (langChanged && card.studyClockHeadingEl) {
        card.studyClockHeadingEl.textContent = getPropDisplayName(
          'Prop_Wall_Clock',
          state.lang,
        );
      }
      if (card.studyClockBadgeEl && lastRenderedClockMin && card.studyClockBadgeEl.textContent !== lastRenderedClockMin) {
        card.studyClockBadgeEl.textContent = lastRenderedClockMin;
      }
      setBtnState(
        card.toggleButtons.get('clock-sweep'),
        getClockSweepLabel(v2.clockSmoothSweep, state.lang),
        v2.clockSmoothSweep,
      );
      setBtnState(
        card.toggleButtons.get('desk-lamp'),
        state.deskLampOn
          ? zh
            ? '書檯燈：亮起'
            : 'Desk Lamp On'
          : zh
            ? '開啟書檯燈'
            : 'Desk Lamp Off',
        state.deskLampOn,
      );
    } else if (areaId === 'loft') {
      setBtnState(
        card.toggleButtons.get('bedside-lamp'),
        state.bedsideLampOn
          ? zh
            ? '床頭燈：亮起'
            : 'Bedside Lamp On'
          : zh
            ? '開啟床頭燈'
            : 'Bedside Lamp Off',
        state.bedsideLampOn,
      );
      setBtnState(
        card.toggleButtons.get('pill-status'),
        state.pillTakenToday
          ? zh
            ? '今日已服藥 ✓'
            : 'Dose Taken ✓'
          : zh
            ? '標記今日服藥'
            : 'Mark Dose Taken',
        state.pillTakenToday,
      );
      setBtnState(
        card.toggleButtons.get('terrace-tub-loft'),
        v2.terraceTubOn
          ? zh
            ? '檜木湯池：暖蒸氣'
            : 'Hinoki Tub · Warm'
          : zh
            ? '開啟檜木湯池'
            : 'Hinoki Tub · Off',
        v2.terraceTubOn,
      );
    } else if (areaId === 'wellness') {
      if (langChanged && card.mirrorHeadingEl) {
        card.mirrorHeadingEl.textContent = getPropDisplayName(
          'Prop_Wellness_Mirror',
          state.lang,
        );
      }
      if (card.lastMirrorMode !== v2.wellnessMirrorMode || langChanged) {
        card.lastMirrorMode = v2.wellnessMirrorMode;
        for (const [mode, btn] of card.mirrorModeBtns) {
          const active = v2.wellnessMirrorMode === mode;
          btn.classList.toggle('is-active', active);
          btn.classList.toggle('is-amber', active && mode === 1);
          btn.classList.toggle('is-cyan', active && mode === 2);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
          if (langChanged) {
            const full = getMirrorHaloLabel(mode, state.lang);
            const compact =
              !zh && mode === 1
                ? '3000K'
                : !zh && mode === 2
                  ? '5200K'
                  : full;
            btn.textContent = compact;
            btn.title = full;
          }
        }
      }
      setBtnState(
        card.toggleButtons.get('workout-log'),
        state.workoutSessionLogged
          ? zh
            ? '今日已訓練 ✓'
            : 'Workout Logged ✓'
          : zh
            ? '記錄今日訓練'
            : 'Log Workout',
        state.workoutSessionLogged,
      );
    } else if (areaId === 'deck') {
      setBtnState(
        card.toggleButtons.get('terrace-tub'),
        v2.terraceTubOn
          ? zh
            ? '檜木湯池：蒸氣開'
            : 'Hinoki Tub · Steam'
          : zh
            ? '檜木溫泉湯池'
            : 'Hinoki Tub · Off',
        v2.terraceTubOn,
      );
      setBtnState(
        card.toggleButtons.get('string-lights'),
        v2.stringLightsOn
          ? zh
            ? '愛迪生燈串：亮起'
            : 'String Lights On'
          : zh
            ? '點亮露台燈串'
            : 'String Lights Off',
        v2.stringLightsOn,
      );
      setBtnState(
        card.toggleButtons.get('patio-door'),
        state.patioDoorOpen
          ? zh
            ? '關上露台門'
            : 'Close Patio Door'
          : zh
            ? '打開露台門'
            : 'Open Patio Door',
        state.patioDoorOpen,
      );
      setBtnState(
        card.toggleButtons.get('garden-lights'),
        state.gardenLightsOn
          ? zh
            ? '庭園燈：亮起'
            : 'Uplights On'
          : zh
            ? '點亮庭園燈'
            : 'Uplights Off',
        state.gardenLightsOn,
      );
      const recentlySynced = weatherSyncFeedbackUntil > 0 && Date.now() < weatherSyncFeedbackUntil;
      setBtnState(
        card.toggleButtons.get('sync-weather'),
        recentlySynced
          ? zh
            ? '已同步香港天氣 ✓'
            : 'HK Weather Synced ✓'
          : zh
            ? '同步香港即時天氣'
            : 'Sync Live HK Weather',
        recentlySynced || state.weather.source === 'open-meteo',
      );
    }

    // Direct portal links inside card
    if (langChanged) {
      for (const item of card.portalLinks) {
        const label = zh ? item.portal.labelZh : item.portal.labelEn;
        if (item.labelSpan.textContent !== label) {
          item.labelSpan.textContent = label;
        }
      }
    }

    // Primary CTA
    const alreadyInsideArea =
      state.viewMode === 'interior' && state.activeAreaId === areaId;
    const ctaText = alreadyInsideArea
      ? zh
        ? '返回室外全景'
        : 'Exit to Exterior'
      : zh
        ? '進入此區 · Enter Room'
        : 'Enter Room';
    if (card.ctaLabelSpan.textContent !== ctaText) {
      card.ctaLabelSpan.textContent = ctaText;
    }

    card.lastCardLang = state.lang;
  };

  // =========================================================================
  // 3B. CLOSE-UP PROP INSPECTOR PILL (#prop-inspector-root)
  // =========================================================================

  let inspectorRootEl: HTMLDivElement | null = null;
  let createdInspectorRoot = false;
  let mountedInspector: MountedInspectorRefs | null = null;

  if (typeof document !== 'undefined') {
    const existing = document.getElementById('prop-inspector-root');
    if (existing instanceof HTMLDivElement) {
      inspectorRootEl = existing;
    } else if (overlayHost) {
      inspectorRootEl = document.createElement('div');
      inspectorRootEl.id = 'prop-inspector-root';
      inspectorRootEl.className = 'prop-inspector-root';
      inspectorRootEl.setAttribute('aria-live', 'polite');
      overlayHost.appendChild(inspectorRootEl);
      createdInspectorRoot = true;
    }
  }

  const buildPropInspector = (
    propName: PropNodeName,
    state: CabinState,
  ): MountedInspectorRefs => {
    const propSpec = CABIN_PROPS_BY_NAME[propName];
    const rootEl = document.createElement('div');
    rootEl.className = 'prop-inspector';
    rootEl.dataset.prop = propName;
    rootEl.setAttribute('role', 'region');

    const sheetHandleEl = document.createElement('div');
    sheetHandleEl.className = 'sheet-drag-handle';
    sheetHandleEl.setAttribute('aria-hidden', 'true');

    const header = document.createElement('div');
    header.className = 'prop-inspector__header';

    const titleCluster = document.createElement('div');
    titleCluster.className = 'prop-inspector__title-group';

    const zoneBadgeEl = document.createElement('span');
    zoneBadgeEl.className = 'prop-inspector__zone';

    const titleEl = document.createElement('span');
    titleEl.className = 'prop-inspector__title';

    titleCluster.append(zoneBadgeEl, titleEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'prop-inspector__close';
    closeBtn.dataset.action = 'close-inspector';
    closeBtn.innerHTML = SVG_ARROW_LEFT;

    const closeLabelEl = document.createElement('span');
    const escKbd = document.createElement('kbd');
    escKbd.className = 'keycap prop-inspector__esc';
    escKbd.textContent = 'Esc';

    closeBtn.append(closeLabelEl, escKbd);
    closeBtn.addEventListener('click', () => {
      triggerInspectProp(null);
    });

    header.append(titleCluster, closeBtn);

    const body = document.createElement('div');
    body.className = 'prop-inspector__controls';

    const refs: MountedInspectorRefs = {
      propName,
      rootEl,
      sheetHandleEl,
      disposeSwipe: () => {},
      zoneBadgeEl,
      titleEl,
      closeBtn,
      closeLabelEl,
      hearthBtns: new Map(),
      vinylMoodBtns: new Map(),
      mirrorBtns: new Map(),
      clockSweepBtns: new Map(),
      clockReadoutEl: null,
      primaryActionBtn: null,
      espressoProgressTrackEl: null,
      espressoProgressFillEl: null,
      sliderInput: null,
      sliderPctEl: null,
      isDraggingSlider: false,
      weatherReadoutEl: null,
      portalLinks: [],
      lastLang: null,
      lastHearthStage: null,
      lastVinylMood: null,
      lastMirrorMode: null,
      lastClockSweep: null,
      lastEspressoShow: null,
      lastEspressoReady: null,
      lastSliderPct: -1,
    };

    const makePrimaryBtn = (iconSvg: string, onClick: () => void): HTMLButtonElement => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'telemetry-btn prop-inspector__btn';
      btn.innerHTML = `${iconSvg}<span data-role="btn-text"></span>`;
      btn.addEventListener('click', onClick);
      refs.primaryActionBtn = btn;
      return btn;
    };

    if (propName === 'Prop_Fireplace') {
      const seg = document.createElement('div');
      seg.className = 'telemetry-segmented prop-inspector__segmented';
      seg.setAttribute('role', 'group');
      for (const stage of HEARTH_STAGES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'telemetry-seg-btn';
        btn.dataset.hearthStage = String(stage);
        btn.addEventListener('click', () => triggerHearthStage(stage));
        seg.appendChild(btn);
        refs.hearthBtns.set(stage, btn);
      }
      body.appendChild(seg);
    } else if (propName === 'Prop_Vinyl_Player') {
      body.appendChild(
        makePrimaryBtn(SVG_DISC, () => callbacks.onTriggerProp('Prop_Vinyl_Player')),
      );
      const chips = document.createElement('div');
      chips.className = 'telemetry-mood-chips is-visible prop-inspector__chips';
      chips.setAttribute('role', 'group');
      for (const mood of VINYL_MOODS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'telemetry-chip-btn';
        btn.dataset.vinylMood = mood;
        btn.addEventListener('click', () => triggerVinylMood(mood));
        chips.appendChild(btn);
        refs.vinylMoodBtns.set(mood, btn);
      }
      body.appendChild(chips);
    } else if (propName === 'Prop_Espresso_Bar') {
      body.appendChild(
        makePrimaryBtn(SVG_COFFEE, () => callbacks.onTriggerProp('Prop_Espresso_Bar')),
      );
      const track = document.createElement('div');
      track.className = 'espresso-progress-track prop-inspector__progress';
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-valuemin', '0');
      track.setAttribute('aria-valuemax', '100');
      const fill = document.createElement('div');
      fill.className = 'espresso-progress-fill';
      track.appendChild(fill);
      refs.espressoProgressTrackEl = track;
      refs.espressoProgressFillEl = fill;
      body.appendChild(track);
    } else if (propName === 'Prop_Wellness_Mirror') {
      const seg = document.createElement('div');
      seg.className = 'telemetry-segmented prop-inspector__segmented';
      seg.setAttribute('role', 'group');
      for (const mode of MIRROR_MODES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'telemetry-seg-btn';
        btn.dataset.mirrorMode = String(mode);
        btn.addEventListener('click', () =>
          callbacks.onSetPropValue('Prop_Wellness_Mirror', mode),
        );
        seg.appendChild(btn);
        refs.mirrorBtns.set(mode, btn);
      }
      body.appendChild(seg);
    } else if (propName === 'Prop_Wall_Clock') {
      const readout = document.createElement('span');
      readout.className = 'prop-inspector__clock-readout tabular-nums';
      readout.textContent = formatHKClock(new Date(), true);
      refs.clockReadoutEl = readout;

      const seg = document.createElement('div');
      seg.className = 'telemetry-segmented prop-inspector__segmented';
      seg.setAttribute('role', 'group');

      const sweepBtn = document.createElement('button');
      sweepBtn.type = 'button';
      sweepBtn.className = 'telemetry-seg-btn';
      sweepBtn.addEventListener('click', () =>
        callbacks.onSetPropValue('Prop_Wall_Clock', true),
      );

      const tickBtn = document.createElement('button');
      tickBtn.type = 'button';
      tickBtn.className = 'telemetry-seg-btn';
      tickBtn.addEventListener('click', () =>
        callbacks.onSetPropValue('Prop_Wall_Clock', false),
      );

      seg.append(sweepBtn, tickBtn);
      refs.clockSweepBtns.set('sweep', sweepBtn);
      refs.clockSweepBtns.set('tick', tickBtn);
      body.append(readout, seg);
    } else if (propName === 'Prop_Main_Dimmer' || propName === 'Prop_Loft_Blinds') {
      const sliderWrap = document.createElement('div');
      sliderWrap.className = 'prop-inspector__slider-wrap';

      const input = document.createElement('input');
      input.type = 'range';
      input.className = 'season-slider';
      input.min = '0';
      input.max = '100';
      input.step = '1';
      input.style.flex = '1';
      input.style.background =
        propName === 'Prop_Main_Dimmer'
          ? 'linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))'
          : 'linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))';

      const pctEl = document.createElement('span');
      pctEl.className = 'prop-inspector__slider-pct tabular-nums';

      input.addEventListener('pointerdown', () => {
        refs.isDraggingSlider = true;
      });
      input.addEventListener('pointerup', () => {
        refs.isDraggingSlider = false;
      });
      input.addEventListener('pointercancel', () => {
        refs.isDraggingSlider = false;
      });
      input.addEventListener('blur', () => {
        refs.isDraggingSlider = false;
      });
      input.addEventListener('input', () => {
        const pct = clamp(Number(input.value), 0, 100);
        pctEl.textContent = `${Math.round(pct)}%`;
        callbacks.onSetPropValue(propName, pct / 100);
      });
      input.addEventListener('change', () => {
        refs.isDraggingSlider = false;
        const pct = clamp(Number(input.value), 0, 100);
        callbacks.onSetPropValue(propName, pct / 100);
      });

      refs.sliderInput = input;
      refs.sliderPctEl = pctEl;
      sliderWrap.append(input, pctEl);
      body.appendChild(sliderWrap);
    } else if (propName === 'Prop_Weather_Station') {
      const readout = document.createElement('span');
      readout.className = 'prop-inspector__weather tabular-nums';
      refs.weatherReadoutEl = readout;
      body.append(
        readout,
        makePrimaryBtn(SVG_REFRESH, () => {
          weatherSyncFeedbackUntil = Date.now() + 2600;
          callbacks.onSyncLiveWeather();
          renderFromStore();
        }),
      );
    } else if (propSpec.portals.length > 0) {
      if (propName === 'Prop_Pill_Box') {
        body.appendChild(
          makePrimaryBtn(SVG_PILL, () =>
            callbacks.onSetPropValue('Prop_Pill_Box', !store.getState().pillTakenToday),
          ),
        );
      } else if (propName === 'Prop_Dumbbells') {
        body.appendChild(
          makePrimaryBtn(SVG_DUMBBELL, () =>
            callbacks.onSetPropValue(
              'Prop_Dumbbells',
              !store.getState().workoutSessionLogged,
            ),
          ),
        );
      }
      for (const portal of propSpec.portals) {
        const link = createPortalLink(portal);
        link.el.classList.add('telemetry-portal-link--primary', 'prop-inspector__portal');
        refs.portalLinks.push(link);
        body.appendChild(link.el);
      }
    } else {
      const iconByProp: Partial<Record<PropNodeName, string>> = {
        Prop_Front_Door: SVG_DOOR,
        Prop_Patio_Door: SVG_DOOR,
        Prop_Desk_Lamp: SVG_LAMP,
        Prop_Bedside_Lamp: SVG_LAMP,
        Prop_Garden_Lights: SVG_SPARKLES,
        Prop_Atrium_Pendant: SVG_PENDANT,
        Prop_Terrace_Tub: SVG_TUB,
        Prop_String_Lights: SVG_STRING_LIGHTS,
      };
      body.appendChild(
        makePrimaryBtn(iconByProp[propName] ?? SVG_SPARKLES, () =>
          callbacks.onTriggerProp(propName),
        ),
      );
    }

    rootEl.append(sheetHandleEl, header, body);
    refs.disposeSwipe = attachSheetSwipeDismiss({
      sheetEl: rootEl,
      scrollEl: rootEl,
      handleEl: sheetHandleEl,
      headerEl: header,
      isEnabled: () => cachedIsMobile,
      isReducedMotion: () => store.getState().reducedMotion,
      onDismiss: () => {
        triggerInspectProp(null);
      },
    });
    patchPropInspector(refs, state);
    return refs;
  };

  const patchPropInspector = (
    insp: MountedInspectorRefs,
    state: CabinState,
  ): void => {
    const { propName } = insp;
    const spec = CABIN_PROPS_BY_NAME[propName];
    const v2 = readV2State(state);
    const zh = state.lang === 'zh';
    const langChanged = insp.lastLang !== state.lang;

    if (langChanged) {
      const propLabel = getPropDisplayName(propName, state.lang);
      insp.zoneBadgeEl.textContent = getRoomFullLabel(spec.areaId, state.lang, t);
      insp.titleEl.textContent = propLabel;
      insp.rootEl.setAttribute(
        'aria-label',
        `${labelWithResolver(t, 'delight.inspect', state.lang, '近距檢視', 'Inspect')}: ${propLabel}`,
      );
      insp.closeLabelEl.textContent = labelWithResolver(
        t,
        'delight.return',
        state.lang,
        '返回',
        'Return',
      );
      insp.closeBtn.setAttribute(
        'aria-label',
        zh ? '結束近距檢視並返回 (Esc)' : 'Exit prop inspector (Esc)',
      );
      insp.sheetHandleEl.title = labelWithResolver(
        t,
        'mobile.swipeDismiss',
        state.lang,
        '向下滑動關閉',
        'Swipe down to close',
      );
    }

    if (propName === 'Prop_Fireplace') {
      if (insp.lastHearthStage !== v2.hearthStage || langChanged) {
        insp.lastHearthStage = v2.hearthStage;
        for (const [stage, btn] of insp.hearthBtns) {
          const active = v2.hearthStage === stage;
          btn.classList.toggle('is-active', active);
          btn.classList.toggle('is-amber', active && stage > 0);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
          if (langChanged) {
            btn.textContent = getHearthStageLabel(stage, state.lang);
          }
        }
      }
    } else if (propName === 'Prop_Vinyl_Player') {
      const playing = Boolean(state.vinylPlaying || state.audioEnabled);
      setBtnState(
        insp.primaryActionBtn ?? undefined,
        playing
          ? zh
            ? '暫停黑膠'
            : 'Pause Vinyl'
          : zh
            ? '播放黑膠'
            : 'Play Vinyl',
        playing,
      );
      if (insp.lastVinylMood !== v2.vinylMood || langChanged) {
        insp.lastVinylMood = v2.vinylMood;
        for (const [mood, btn] of insp.vinylMoodBtns) {
          const active = v2.vinylMood === mood;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
          if (langChanged) {
            btn.textContent = getVinylMoodLabel(mood, state.lang);
          }
        }
      }
    } else if (propName === 'Prop_Espresso_Bar') {
      const brewPct = Math.round(v2.espressoBrewProgress * 100);
      const label = v2.espressoBrewing
        ? `${labelWithResolver(t, 'espresso.brewing', state.lang, '沖煮中...', 'Brewing...')} ${brewPct}%`
        : v2.espressoCupReady
          ? labelWithResolver(
              t,
              'espresso.ready',
              state.lang,
              '熱咖啡已備好',
              'Fresh Cup Ready',
            )
          : labelWithResolver(
              t,
              'espresso.brew',
              state.lang,
              '沖煮特濃咖啡',
              'Brew Espresso',
            );
      setBtnState(
        insp.primaryActionBtn ?? undefined,
        label,
        v2.espressoBrewing || v2.espressoCupReady,
      );
      if (insp.espressoProgressTrackEl && insp.espressoProgressFillEl) {
        const show = v2.espressoBrewing || v2.espressoCupReady;
        const isReady = v2.espressoCupReady && !v2.espressoBrewing;
        if (insp.lastEspressoShow !== show) {
          insp.lastEspressoShow = show;
          insp.espressoProgressTrackEl.classList.toggle('is-visible', show);
        }
        if (insp.lastEspressoReady !== isReady) {
          insp.lastEspressoReady = isReady;
          insp.espressoProgressTrackEl.classList.toggle('is-ready', isReady);
        }
        const pct = v2.espressoBrewing ? brewPct : v2.espressoCupReady ? 100 : 0;
        const pctStr = `${pct}%`;
        if (insp.espressoProgressFillEl.style.width !== pctStr) {
          insp.espressoProgressFillEl.style.width = pctStr;
          insp.espressoProgressTrackEl.setAttribute('aria-valuenow', String(pct));
        }
      }
    } else if (propName === 'Prop_Wellness_Mirror') {
      if (insp.lastMirrorMode !== v2.wellnessMirrorMode || langChanged) {
        insp.lastMirrorMode = v2.wellnessMirrorMode;
        for (const [mode, btn] of insp.mirrorBtns) {
          const active = v2.wellnessMirrorMode === mode;
          btn.classList.toggle('is-active', active);
          btn.classList.toggle('is-amber', active && mode === 1);
          btn.classList.toggle('is-cyan', active && mode === 2);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
          if (langChanged) {
            btn.textContent = getMirrorHaloLabel(mode, state.lang);
          }
        }
      }
    } else if (propName === 'Prop_Wall_Clock') {
      if (insp.clockReadoutEl) {
        const secKey = String(Math.floor(Date.now() / 1000));
        if (secKey !== lastClockSecondKey || langChanged) {
          lastClockSecondKey = secKey;
          insp.clockReadoutEl.textContent = `HK ${formatHKClock(new Date(), true)}`;
        }
      }
      const sweepBtn = insp.clockSweepBtns.get('sweep');
      const tickBtn = insp.clockSweepBtns.get('tick');
      if (sweepBtn && tickBtn && (insp.lastClockSweep !== v2.clockSmoothSweep || langChanged)) {
        insp.lastClockSweep = v2.clockSmoothSweep;
        sweepBtn.classList.toggle('is-active', v2.clockSmoothSweep);
        sweepBtn.classList.toggle('is-cyan', v2.clockSmoothSweep);
        sweepBtn.setAttribute('aria-pressed', v2.clockSmoothSweep ? 'true' : 'false');
        tickBtn.classList.toggle('is-active', !v2.clockSmoothSweep);
        tickBtn.classList.toggle('is-amber', !v2.clockSmoothSweep);
        tickBtn.setAttribute('aria-pressed', !v2.clockSmoothSweep ? 'true' : 'false');
        if (langChanged) {
          sweepBtn.textContent = getClockSweepLabel(true, state.lang);
          tickBtn.textContent = getClockSweepLabel(false, state.lang);
        }
      }
    } else if (propName === 'Prop_Main_Dimmer' || propName === 'Prop_Loft_Blinds') {
      if (insp.sliderInput && insp.sliderPctEl && !insp.isDraggingSlider) {
        const pct = Math.round(
          (propName === 'Prop_Main_Dimmer'
            ? state.mainLightDimmer
            : state.loftBlindsOpen) * 100,
        );
        if (insp.lastSliderPct !== pct) {
          insp.lastSliderPct = pct;
          insp.sliderInput.value = String(pct);
          insp.sliderPctEl.textContent = `${pct}%`;
        }
      }
    } else if (propName === 'Prop_Weather_Station') {
      if (insp.weatherReadoutEl) {
        const loc = zh ? state.weather.locationZh : state.weather.locationEn;
        const summary = `${loc} · ${Math.round(state.weather.tempC)}°C · ${Math.round(state.weather.humidityPct)}%`;
        if (insp.weatherReadoutEl.textContent !== summary) {
          insp.weatherReadoutEl.textContent = summary;
        }
      }
      const recentlySynced = weatherSyncFeedbackUntil > 0 && Date.now() < weatherSyncFeedbackUntil;
      setBtnState(
        insp.primaryActionBtn ?? undefined,
        recentlySynced
          ? zh
            ? '已同步 ✓'
            : 'Synced ✓'
          : zh
            ? '同步香港即時天氣'
            : 'Sync Live HK Weather',
        recentlySynced || state.weather.source === 'open-meteo',
      );
    } else if (spec.portals.length > 0) {
      if (propName === 'Prop_Pill_Box') {
        setBtnState(
          insp.primaryActionBtn ?? undefined,
          state.pillTakenToday
            ? zh
              ? '今日已服藥 ✓'
              : 'Dose Taken ✓'
            : zh
              ? '標記今日服藥'
              : 'Mark Dose Taken',
          state.pillTakenToday,
        );
      } else if (propName === 'Prop_Dumbbells') {
        setBtnState(
          insp.primaryActionBtn ?? undefined,
          state.workoutSessionLogged
            ? zh
              ? '今日已訓練 ✓'
              : 'Workout Logged ✓'
            : zh
              ? '記錄今日訓練'
              : 'Log Workout',
          state.workoutSessionLogged,
        );
      }
      if (langChanged) {
        for (const item of insp.portalLinks) {
          const label = zh ? item.portal.labelZh : item.portal.labelEn;
          if (item.labelSpan.textContent !== label) {
            item.labelSpan.textContent = label;
          }
        }
      }
    } else if (insp.primaryActionBtn) {
      const activeByProp: Partial<Record<PropNodeName, boolean>> = {
        Prop_Front_Door: state.frontDoorOpen,
        Prop_Patio_Door: state.patioDoorOpen,
        Prop_Desk_Lamp: state.deskLampOn,
        Prop_Bedside_Lamp: state.bedsideLampOn,
        Prop_Garden_Lights: state.gardenLightsOn,
        Prop_Atrium_Pendant: v2.atriumPendantOn,
        Prop_Terrace_Tub: v2.terraceTubOn,
        Prop_String_Lights: v2.stringLightsOn,
      };
      setBtnState(
        insp.primaryActionBtn,
        getPropPromptLabel(propName, state),
        Boolean(activeByProp[propName]),
      );
    }

    insp.lastLang = state.lang;
  };

  const renderPropInspector = (state: CabinState): void => {
    if (!inspectorRootEl || typeof document === 'undefined') return;
    const targetProp = readV2State(state).inspectingProp;

    const hasInspector = targetProp !== null;
    if (lastBodyHasInspector !== hasInspector) {
      lastBodyHasInspector = hasInspector;
      document.body.classList.toggle('has-prop-inspector', hasInspector);
    }

    if (!targetProp) {
      if (mountedInspector) {
        mountedInspector.disposeSwipe();
        mountedInspector.rootEl.remove();
        mountedInspector = null;
      }
      if (lastInspectorRootOpen !== false) {
        lastInspectorRootOpen = false;
        inspectorRootEl.classList.remove('is-open');
      }
      return;
    }

    if (lastInspectorRootOpen !== true) {
      lastInspectorRootOpen = true;
      inspectorRootEl.classList.add('is-open');
    }
    if (!mountedInspector || mountedInspector.propName !== targetProp) {
      if (mountedInspector) {
        mountedInspector.disposeSwipe();
        mountedInspector.rootEl.remove();
      }
      mountedInspector = buildPropInspector(targetProp, state);
      inspectorRootEl.appendChild(mountedInspector.rootEl);
    } else {
      patchPropInspector(mountedInspector, state);
    }
  };

  // =========================================================================
  // 4. GTA PROXIMITY INTERACTION PROMPT (#prompt-root -> #prop-prompt)
  // =========================================================================

  let promptBtnEl: HTMLButtonElement | null = null;
  let promptKeyEl: HTMLSpanElement | null = null;
  let promptTextEl: HTMLSpanElement | null = null;
  let activePromptProp: PropNodeName | null = null;
  let activePromptJapanProp: JapanPropNodeName | null = null;
  let lastPromptAriaLabel = '';
  let lastPromptIsJapan: boolean | null = null;
  let lastPromptTouchTriggerMs = 0;

  const fireActivePrompt = (): void => {
    if (activePromptJapanProp) {
      if (callbacks.onTriggerJapanProp) {
        callbacks.onTriggerJapanProp(activePromptJapanProp);
      } else {
        callbacks.onTriggerNearby?.();
      }
      return;
    }
    if (activePromptProp) {
      callbacks.onTriggerProp(activePromptProp);
    }
  };

  const renderPrompt = (
    state: CabinState,
    nearbyJapanProp: JapanPropNodeName | null,
    isBlockedByGameUi: boolean,
  ): void => {
    if (!promptRoot || typeof document === 'undefined') return;

    const ext = state as CabinState & V2StateExtras;
    const shouldHideForMobileSheet =
      cachedIsMobile && (state.openCardAreaId !== null || discoveryOpen);
    const canShow =
      !isBlockedByGameUi &&
      state.portalModalProp === null &&
      (ext.inspectingProp ?? null) === null &&
      !shouldHideForMobileSheet;
    const targetJapanProp = canShow ? nearbyJapanProp : null;
    const targetCabinProp =
      canShow && targetJapanProp === null ? state.nearbyProp : null;

    if (!targetJapanProp && !targetCabinProp) {
      if (promptBtnEl) {
        promptBtnEl.remove();
        promptBtnEl = null;
        promptKeyEl = null;
        promptTextEl = null;
      }
      activePromptProp = null;
      activePromptJapanProp = null;
      lastPromptAriaLabel = '';
      lastPromptIsJapan = null;
      return;
    }

    if (!promptBtnEl) {
      promptBtnEl = document.createElement('button');
      promptBtnEl.id = 'prop-prompt';
      promptBtnEl.type = 'button';
      promptBtnEl.className = 'prompt-pill';
      promptBtnEl.addEventListener('pointerdown', (e: PointerEvent) => {
        e.stopPropagation();
        if (e.pointerType === 'touch' && (activePromptJapanProp || activePromptProp)) {
          lastPromptTouchTriggerMs = performance.now();
          fireActivePrompt();
        }
      });
      promptBtnEl.addEventListener('click', (e: MouseEvent) => {
        e.stopPropagation();
        if (performance.now() - lastPromptTouchTriggerMs < 450) {
          return;
        }
        fireActivePrompt();
      });

      promptKeyEl = document.createElement('span');
      promptKeyEl.className = 'prompt-pill__key prompt-key';
      promptKeyEl.setAttribute('aria-hidden', 'true');

      promptTextEl = document.createElement('span');
      promptTextEl.className = 'prompt-pill__text';

      promptBtnEl.append(promptKeyEl, promptTextEl);
      promptRoot.appendChild(promptBtnEl);
    }

    activePromptJapanProp = targetJapanProp;
    activePromptProp = targetCabinProp;
    const isJapan = targetJapanProp !== null;
    if (lastPromptIsJapan !== isJapan) {
      lastPromptIsJapan = isJapan;
      promptBtnEl.classList.toggle('is-japan-prop', isJapan);
    }

    const keyLabel = 'E';
    const textLabel = targetJapanProp
      ? state.lang === 'zh'
        ? JAPAN_PROPS_BY_NAME[targetJapanProp].promptZh
        : JAPAN_PROPS_BY_NAME[targetJapanProp].promptEn
      : getPropPromptLabel(targetCabinProp!, state);

    if (promptKeyEl && promptKeyEl.textContent !== keyLabel) {
      promptKeyEl.textContent = keyLabel;
    }
    if (promptTextEl && promptTextEl.textContent !== textLabel) {
      promptTextEl.textContent = textLabel;
    }
    const nextAria =
      cachedIsTouch || cachedIsMobile
        ? `${labelWithResolver(t, 'mobile.tapToInteract', state.lang, '輕點互動', 'Tap to interact')} · ${textLabel}`
        : `[${keyLabel}] ${textLabel}`;
    if (lastPromptAriaLabel !== nextAria) {
      lastPromptAriaLabel = nextAria;
      promptBtnEl.setAttribute('aria-label', nextAria);
    }
  };

  // =========================================================================
  // 5. ACCESSIBLE PORTAL MODAL (#portal-modal-root)
  // =========================================================================

  let openModalProp: PropNodeName | null = null;
  let openModalLang: Lang | null = null;
  let previousFocusEl: HTMLElement | null = null;
  let modalStatusBtn: HTMLButtonElement | null = null;
  let modalBackdropEl: HTMLDivElement | null = null;

  const closePortalModal = (): void => {
    if (store.getState().portalModalProp !== null) {
      store.setState({ portalModalProp: null });
    }
  };

  const handleModalKeydown = (event: KeyboardEvent): void => {
    if (!openModalProp || !modalBackdropEl) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closePortalModal();
      return;
    }

    if (event.key === 'Tab') {
      const dialog = modalBackdropEl.querySelector<HTMLElement>('.portal-modal');
      if (!dialog) return;
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const updateModalStatusToggle = (state: CabinState): void => {
    if (!modalStatusBtn || !openModalProp) return;
    const zh = state.lang === 'zh';
    if (openModalProp === 'Prop_Pill_Box') {
      modalStatusBtn.textContent = state.pillTakenToday
        ? zh
          ? '今日已服藥 ✓'
          : 'Dose Taken Today ✓'
        : zh
          ? '標記今日已服藥'
          : 'Mark Dose Taken';
      modalStatusBtn.setAttribute(
        'aria-pressed',
        state.pillTakenToday ? 'true' : 'false',
      );
    } else if (openModalProp === 'Prop_Dumbbells') {
      modalStatusBtn.textContent = state.workoutSessionLogged
        ? zh
          ? '今日已記錄訓練 ✓'
          : 'Workout Logged ✓'
        : zh
          ? '記錄今日訓練'
          : 'Log Workout Session';
      modalStatusBtn.setAttribute(
        'aria-pressed',
        state.workoutSessionLogged ? 'true' : 'false',
      );
    }
  };

  const renderPortalModal = (state: CabinState): void => {
    if (!portalModalRoot || typeof document === 'undefined') return;

    const targetProp = state.portalModalProp;
    if (!targetProp) {
      if (openModalProp !== null) {
        openModalProp = null;
        openModalLang = null;
        modalStatusBtn = null;
        modalBackdropEl = null;
        portalModalRoot.classList.remove('is-open');
        portalModalRoot.textContent = '';
        window.removeEventListener('keydown', handleModalKeydown, true);

        const restoreTarget = previousFocusEl;
        previousFocusEl = null;
        if (restoreTarget && restoreTarget.isConnected) {
          restoreTarget.focus();
        }
      }
      return;
    }

    if (openModalProp === targetProp && openModalLang === state.lang) {
      updateModalStatusToggle(state);
      return;
    }

    const wasClosed = openModalProp === null;
    if (wasClosed) {
      previousFocusEl =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      window.addEventListener('keydown', handleModalKeydown, true);
    }

    openModalProp = targetProp;
    openModalLang = state.lang;
    modalStatusBtn = null;

    const propSpec = CABIN_PROPS_BY_NAME[targetProp];
    const areaSpec = CABIN_AREAS_BY_ID[propSpec.areaId];
    const zh = state.lang === 'zh';

    portalModalRoot.textContent = '';
    portalModalRoot.classList.add('is-open');

    const backdrop = document.createElement('div');
    backdrop.className = 'portal-modal-backdrop';
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        closePortalModal();
      }
    });
    modalBackdropEl = backdrop;

    const modal = document.createElement('div');
    modal.className = 'portal-modal';
    modal.style.overflow = 'hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'portal-modal-title');
    modal.setAttribute('aria-describedby', 'portal-modal-desc');

    const modalBody = document.createElement('div');
    modalBody.style.maxHeight = 'calc(min(86dvh, 640px) - 48px)';
    modalBody.style.overflowY = 'auto';
    modalBody.style.overflowX = 'hidden';
    modalBody.style.padding = '6px';
    modalBody.style.margin = '-6px';

    const header = document.createElement('header');
    header.className = 'portal-modal__header';

    const headText = document.createElement('div');
    const eyebrow = document.createElement('p');
    eyebrow.className = 'portal-modal__eyebrow';
    eyebrow.textContent = zh
      ? `${areaSpec.labelZh} · ChillPark 應用入口`
      : `${areaSpec.labelEn} · ChillPark Ecosystem`;

    const title = document.createElement('h2');
    title.id = 'portal-modal-title';
    title.className = 'portal-modal__title';
    title.textContent = getPropDisplayName(targetProp, state.lang);

    headText.append(eyebrow, title);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'portal-modal__close';
    closeBtn.setAttribute('aria-label', zh ? '關閉視窗' : 'Close portal');
    closeBtn.innerHTML = SVG_CLOSE;
    closeBtn.addEventListener('click', closePortalModal);

    header.append(headText, closeBtn);

    const desc = document.createElement('p');
    desc.id = 'portal-modal-desc';
    desc.className = 'portal-modal__desc';
    if (targetProp === 'Prop_Study_PC') {
      desc.textContent = zh
        ? '透過書房雙螢幕工作站，快速前往 ChillPark 主頁或開啟 1TakePass 學車筆試練習。'
        : 'Launch directly from the Nordic study desk to the ChillPark studio hub or 1TakePass HK driving exam trainer.';
    } else if (targetProp === 'Prop_Pill_Box') {
      desc.textContent = zh
        ? '在閣樓床頭記錄今日服藥狀態，或直接開啟 PillsReminder 管理每日提醒清單。'
        : 'Track today’s medication status right from the loft nightstand, or open PillsReminder for full dose schedules.';
    } else if (targetProp === 'Prop_Dumbbells') {
      desc.textContent = zh
        ? '在訓練角落打卡今日運動進度，或直接進入 Workout 追蹤每組訓練紀錄。'
        : 'Log today’s session from the wellness corner, or jump straight into Workout to track sets and progress.';
    } else {
      desc.textContent = zh ? propSpec.promptZh : propSpec.promptEn;
    }

    const appGrid = document.createElement('div');
    appGrid.className = 'portal-app-grid';

    for (const portal of propSpec.portals) {
      const meta = PORTAL_META[portal.id];
      const card = document.createElement('a');
      card.className = 'portal-app-card';
      card.href = portal.url;

      const topRow = document.createElement('div');
      topRow.style.display = 'flex';
      topRow.style.alignItems = 'center';
      topRow.style.justifyContent = 'space-between';
      topRow.style.gap = '8px';

      const nameEl = document.createElement('span');
      nameEl.className = 'portal-app-card__name';
      nameEl.textContent = zh ? portal.labelZh : portal.labelEn;

      topRow.appendChild(nameEl);
      topRow.insertAdjacentHTML('beforeend', SVG_ARROW_UP_RIGHT);

      const descEl = document.createElement('span');
      descEl.className = 'portal-app-card__meta';
      descEl.style.lineHeight = '1.45';
      descEl.textContent = zh ? meta.descZh : meta.descEn;

      const pathEl = document.createElement('span');
      pathEl.className = 'portal-app-card__meta';
      pathEl.style.color = 'var(--color-cyan-300)';
      pathEl.style.fontFamily = 'var(--font-mono)';
      pathEl.textContent = zh ? meta.badgeZh : meta.badgeEn;

      card.append(topRow, descEl, pathEl);
      appGrid.appendChild(card);
    }

    const modalActions = document.createElement('div');
    modalActions.className = 'portal-modal__actions';

    if (targetProp === 'Prop_Pill_Box' || targetProp === 'Prop_Dumbbells') {
      modalStatusBtn = document.createElement('button');
      modalStatusBtn.type = 'button';
      modalStatusBtn.className = 'portal-modal__btn';
      modalStatusBtn.addEventListener('click', () => {
        const s = store.getState();
        if (targetProp === 'Prop_Pill_Box') {
          callbacks.onSetPropValue('Prop_Pill_Box', !s.pillTakenToday);
        } else {
          callbacks.onSetPropValue('Prop_Dumbbells', !s.workoutSessionLogged);
        }
      });
      modalActions.appendChild(modalStatusBtn);
      updateModalStatusToggle(state);
    }

    const stayBtn = document.createElement('button');
    stayBtn.type = 'button';
    stayBtn.className = 'portal-modal__btn';
    stayBtn.textContent = zh ? '留於小屋' : 'Stay in Cabin';
    stayBtn.addEventListener('click', closePortalModal);
    modalActions.appendChild(stayBtn);

    const primaryPortal = propSpec.portals[0];
    if (primaryPortal) {
      const launchLink = document.createElement('a');
      launchLink.className = 'portal-modal__btn portal-modal__btn--primary';
      launchLink.href = primaryPortal.url;
      launchLink.textContent = zh
        ? `前往 ${primaryPortal.labelZh}`
        : `Open ${primaryPortal.labelEn}`;
      launchLink.insertAdjacentHTML('beforeend', SVG_ARROW_UP_RIGHT);
      modalActions.appendChild(launchLink);
    }

    modalBody.append(header, desc, appGrid, modalActions);
    modal.appendChild(modalBody);
    backdrop.appendChild(modal);
    portalModalRoot.appendChild(backdrop);

    closeBtn.focus();
  };

  // =========================================================================
  // 6. UNIFIED FINE-GRAINED RENDER SYNC
  // =========================================================================

  const updateClockAndDate = (nowMs = Date.now()): void => {
    const epochSec = Math.floor(nowMs / 1000);
    if (epochSec === lastClockEpochSec) return;
    lastClockEpochSec = epochSec;

    const minuteBucket = Math.floor(epochSec / 60);
    const needsMinuteUpdate =
      minuteBucket !== lastClockMinuteBucket || lastRenderedClockMin === '';
    const needsInspectorSec =
      mountedInspector !== null &&
      mountedInspector.propName === 'Prop_Wall_Clock' &&
      mountedInspector.clockReadoutEl !== null;

    if (!needsMinuteUpdate && !needsInspectorSec) {
      return;
    }

    const now = new Date(nowMs);
    if (needsMinuteUpdate) {
      lastClockMinuteBucket = minuteBucket;
      const nextDate = formatHKDate(now);
      if (dateTextEl && lastRenderedDateStr !== nextDate) {
        lastRenderedDateStr = nextDate;
        dateTextEl.textContent = nextDate;
      }
      const nextClock = formatHKClock(now);
      if (lastRenderedClockMin !== nextClock) {
        lastRenderedClockMin = nextClock;
        if (clockTextEl) {
          clockTextEl.textContent = nextClock;
        }
        if (mountedCard?.studyClockBadgeEl) {
          mountedCard.studyClockBadgeEl.textContent = nextClock;
        }
      }
    }

    if (needsInspectorSec && mountedInspector?.clockReadoutEl) {
      const secKey = String(epochSec);
      if (secKey !== lastClockSecondKey) {
        lastClockSecondKey = secKey;
        mountedInspector.clockReadoutEl.textContent = `HK ${formatHKClock(now, true)}`;
      }
    }
  };

  const syncDelightAndDiscovery = (state: CabinState, langChanged: boolean): void => {
    const ext = state as CabinState & V2StateExtras;
    const cinemaTourActive = Boolean(ext.cinemaTourActive);
    const zh = state.lang === 'zh';

    // Cinema Tour button
    if (tourBtn && tourIconEl && tourLabelEl && (lastTourActiveRendered !== cinemaTourActive || langChanged)) {
      if (lastTourActiveRendered !== cinemaTourActive) {
        tourIconEl.innerHTML = cinemaTourActive ? SVG_TOUR_STOP : SVG_TOUR_PLAY;
        lastTourActiveRendered = cinemaTourActive;
      }
      tourBtn.classList.toggle('is-active', cinemaTourActive);
      tourBtn.setAttribute('aria-pressed', cinemaTourActive ? 'true' : 'false');
      const shortText = cinemaTourActive
        ? labelWithResolver(t, 'delight.stopTour', state.lang, '停止巡遊', 'Stop Tour')
        : labelWithResolver(t, 'delight.cinemaTour', state.lang, '四季巡遊', 'Cinema Tour');
      const tipText = cinemaTourActive
        ? labelWithResolver(
            t,
            'delight.stopTourTooltip',
            state.lang,
            '停止四季巡遊 (T / Esc)',
            'Stop Cinema Tour (T / Esc)',
          )
        : labelWithResolver(
            t,
            'delight.cinemaTourTooltip',
            state.lang,
            '啟動四季建築巡遊 (T)',
            'Start 4-Season Cinema Tour (T)',
          );
      tourLabelEl.textContent = shortText;
      tourBtn.setAttribute('aria-label', tipText);
      tourBtn.title = tipText;
    }

    // Postcard Snapshot button
    if (postcardBtn && langChanged) {
      const tip = labelWithResolver(
        t,
        'delight.postcardTooltip',
        state.lang,
        '擷取純淨 3D 明信片 PNG',
        'Capture clean 3D postcard PNG',
      );
      postcardBtn.setAttribute('aria-label', tip);
      postcardBtn.title = tip;
    }

    // Discovery Tracker pill & checklist popover (O(1) reference + length guard)
    const discoveredProps = Array.isArray(ext.discoveredProps) ? ext.discoveredProps : [];
    const discoveredLen = discoveredProps.length;
    if (
      discoveredProps !== lastDiscoveredPropsRef ||
      discoveredLen !== lastDiscoveredPropsLen ||
      state.lang !== lastDiscoveryLang
    ) {
      lastDiscoveredPropsRef = discoveredProps;
      lastDiscoveredPropsLen = discoveredLen;
      lastDiscoveryLang = state.lang;

      const discoveredSet = new Set<PropNodeName>(discoveredProps);
      const count = discoveredSet.size;
      const ratioStr = `${count} / ${TOTAL_DISCOVERABLE_PROPS}`;
      const pct = clamp(Math.round((count / TOTAL_DISCOVERABLE_PROPS) * 100), 0, 100);

      if (discoveryCountEl) {
        discoveryCountEl.textContent = ratioStr;
      }
      if (discoveryDotEl) {
        discoveryDotEl.classList.toggle('is-complete', count >= TOTAL_DISCOVERABLE_PROPS);
        discoveryDotEl.classList.toggle('has-progress', count > 0);
      }
      if (discoveryBtn) {
        const label = `${labelWithResolver(t, 'delight.discovered', state.lang, '已探索互動', 'Discovered')} ${ratioStr}`;
        discoveryBtn.setAttribute('aria-label', label);
        discoveryBtn.title = label;
      }
      if (discoveryTitleEl) {
        discoveryTitleEl.textContent = labelWithResolver(
          t,
          'delight.discovered',
          state.lang,
          '已探索互動',
          'Discovered',
        );
      }
      if (discoveryRatioEl) {
        discoveryRatioEl.textContent = ratioStr;
      }
      if (discoveryProgressFillEl) {
        discoveryProgressFillEl.style.width = `${pct}%`;
      }
      if (discoveryHintEl) {
        discoveryHintEl.textContent = labelWithResolver(
          t,
          'delight.discoveryHint',
          state.lang,
          '點擊任何項目即可近距檢視',
          'Select any prop to inspect up close',
        );
      }
      if (discoveryCloseBtn) {
        discoveryCloseBtn.setAttribute('aria-label', zh ? '關閉探索清單' : 'Close discovery list');
      }

      for (const areaId of ROOM_PILL_ORDER) {
        const titleEl = discoveryGroupTitles.get(areaId);
        if (titleEl) {
          titleEl.textContent = getRoomFullLabel(areaId, state.lang, t);
        }
        const areaProps = PROPS_BY_AREA[areaId];
        let areaDiscovered = 0;
        for (const propName of areaProps) {
          const isFound = discoveredSet.has(propName);
          if (isFound) areaDiscovered += 1;
          const entry = discoveryItems.get(propName);
          if (entry) {
            entry.btn.classList.toggle('is-discovered', isFound);
            entry.nameEl.textContent = getPropDisplayName(propName, state.lang);
          }
        }
        const countEl = discoveryGroupCounts.get(areaId);
        if (countEl) {
          countEl.textContent = `${areaDiscovered}/${areaProps.length}`;
        }
      }
    }
  };

  const buildCardDeviceMask = (
    openArea: AreaId,
    state: CabinState,
    ext: CabinState & V2StateExtras,
    nowMs: number,
  ): number => {
    switch (openArea) {
      case 'living': {
        const dimmerPct = Math.round(state.mainLightDimmer * 100);
        const brewPct = Math.round((ext.espressoBrewProgress ?? 0) * 100);
        const hearth = ext.hearthStage ?? (state.fireplaceOn ? 2 : 0);
        const pendant = ext.atriumPendantOn ?? true ? 1 : 0;
        const vinyl = state.vinylPlaying || state.audioEnabled ? 1 : 0;
        const moodCode =
          ext.vinylMood === 'rain' ? 1 : ext.vinylMood === 'lofi' ? 2 : 0;
        const brewing = ext.espressoBrewing ? 1 : 0;
        const ready = ext.espressoCupReady ? 1 : 0;
        return (
          dimmerPct |
          (hearth << 7) |
          (pendant << 9) |
          (vinyl << 10) |
          (moodCode << 11) |
          (brewing << 13) |
          (brewPct << 14) |
          (ready << 21)
        );
      }
      case 'study':
        return (
          (ext.clockSmoothSweep ?? true ? 1 : 0) |
          (state.deskLampOn ? 2 : 0)
        );
      case 'loft':
        return (
          Math.round(state.loftBlindsOpen * 100) |
          (state.bedsideLampOn ? 128 : 0) |
          (state.pillTakenToday ? 256 : 0) |
          (ext.terraceTubOn ?? true ? 512 : 0)
        );
      case 'wellness':
        return (
          (ext.wellnessMirrorMode ?? 1) |
          (state.workoutSessionLogged ? 4 : 0)
        );
      case 'deck': {
        const synced =
          weatherSyncFeedbackUntil > 0 && nowMs < weatherSyncFeedbackUntil ? 1 : 0;
        return (
          (ext.terraceTubOn ?? true ? 1 : 0) |
          (ext.stringLightsOn ?? true ? 2 : 0) |
          (state.patioDoorOpen ? 4 : 0) |
          (state.gardenLightsOn ? 8 : 0) |
          (synced << 4)
        );
      }
    }
  };

  const buildInspectorDeviceMask = (
    prop: PropNodeName,
    state: CabinState,
    ext: CabinState & V2StateExtras,
    nowMs: number,
  ): number => {
    switch (prop) {
      case 'Prop_Fireplace':
        return ext.hearthStage ?? (state.fireplaceOn ? 2 : 0);
      case 'Prop_Vinyl_Player': {
        const moodCode =
          ext.vinylMood === 'rain' ? 1 : ext.vinylMood === 'lofi' ? 2 : 0;
        return (
          (state.vinylPlaying || state.audioEnabled ? 1 : 0) |
          (moodCode << 1)
        );
      }
      case 'Prop_Espresso_Bar':
        return (
          (ext.espressoBrewing ? 1 : 0) |
          (Math.round((ext.espressoBrewProgress ?? 0) * 100) << 1) |
          (ext.espressoCupReady ? 256 : 0)
        );
      case 'Prop_Wellness_Mirror':
        return ext.wellnessMirrorMode ?? 1;
      case 'Prop_Wall_Clock':
        return ext.clockSmoothSweep ?? true ? 1 : 0;
      case 'Prop_Main_Dimmer':
        return Math.round(state.mainLightDimmer * 100);
      case 'Prop_Loft_Blinds':
        return Math.round(state.loftBlindsOpen * 100);
      case 'Prop_Weather_Station':
        return (
          (weatherSyncFeedbackUntil > 0 && nowMs < weatherSyncFeedbackUntil ? 1 : 0) |
          (state.weather.source === 'open-meteo' ? 2 : 0)
        );
      case 'Prop_Pill_Box':
        return state.pillTakenToday ? 1 : 0;
      case 'Prop_Dumbbells':
        return state.workoutSessionLogged ? 1 : 0;
      case 'Prop_Front_Door':
        return state.frontDoorOpen ? 1 : 0;
      case 'Prop_Patio_Door':
        return state.patioDoorOpen ? 1 : 0;
      case 'Prop_Desk_Lamp':
        return state.deskLampOn ? 1 : 0;
      case 'Prop_Bedside_Lamp':
        return state.bedsideLampOn ? 1 : 0;
      case 'Prop_Garden_Lights':
        return state.gardenLightsOn ? 1 : 0;
      case 'Prop_Atrium_Pendant':
        return ext.atriumPendantOn ?? true ? 1 : 0;
      case 'Prop_Terrace_Tub':
        return ext.terraceTubOn ?? true ? 1 : 0;
      case 'Prop_String_Lights':
        return ext.stringLightsOn ?? true ? 1 : 0;
      case 'Prop_Study_PC':
        return 1;
    }
  };

  const syncGameOverlays = (
    state: CabinState,
    gameState: GameState | null,
    langChanged: boolean,
  ): void => {
    if (!gameStore || !gameState) return;
    const lang = state.lang;
    const zh = lang === 'zh';
    const stampsCount = gameState.collectedStamps.length;
    const cranesCount = gameState.collectedCranes.length;
    const drinksCount = gameState.vendingDrinksCollected.length;

    // 1. Living Playable Game Title Overlay (#game-title-overlay)
    const titleVisible = !gameState.titleDismissed;
    const titleKey = `${titleVisible ? 1 : 0}|${lang}|${stampsCount}|${cranesCount}`;
    if (titleOverlayEl && lastTitleRenderKey !== titleKey) {
      lastTitleRenderKey = titleKey;
      titleOverlayEl.hidden = !titleVisible;
      titleOverlayEl.classList.toggle('is-visible', titleVisible);
      titleOverlayEl.setAttribute('aria-hidden', titleVisible ? 'false' : 'true');
      if (titleVisible) {
        if (titleEyebrowEl) {
          titleEyebrowEl.textContent = labelWithResolver(
            t,
            'game.title.eyebrow',
            lang,
            'NORDIC × KYOTO SANCTUARY',
            '北歐木屋・和風秘境',
          );
        }
        if (titleMainEl) {
          titleMainEl.textContent = labelWithResolver(
            t,
            'game.title.main',
            lang,
            '北歐木屋・和風秘境',
            'Nordic × Kyoto Sanctuary',
          );
        }
        if (titleTaglineEl) {
          titleTaglineEl.textContent = labelWithResolver(
            t,
            'game.title.tagline',
            lang,
            '日本出發前嘅療癒探索小世界 · 收集 8 枚御朱印與祈願紙鶴',
            'A serene Japandi mini-world before Japan · Collect 8 Goshuin seals & origami cranes',
          );
        }
        if (titleProgressEl) {
          const hasAnyProgress = stampsCount > 0 || cranesCount > 0;
          titleProgressEl.hidden = !hasAnyProgress;
          if (hasAnyProgress) {
            titleProgressEl.textContent = zh
              ? `御朱印 ${stampsCount}/${TOTAL_GOSHUIN_STAMPS} · 祈願紙鶴 ${cranesCount}/${TOTAL_COLLECTIBLE_CRANES}`
              : `Stamps ${stampsCount}/${TOTAL_GOSHUIN_STAMPS} · Cranes ${cranesCount}/${TOTAL_COLLECTIBLE_CRANES}`;
          }
        }
        if (titleStartLabelEl) {
          titleStartLabelEl.textContent = labelWithResolver(
            t,
            'game.title.play',
            lang,
            '開始探索',
            'Play Sanctuary',
          );
        }
        if (titleDioramaBtn) {
          titleDioramaBtn.textContent = labelWithResolver(
            t,
            'game.title.diorama',
            lang,
            '全景建築模式',
            'Diorama View',
          );
        }
      }
    }

    // 2. Compact Passport button inside #hud-delight
    const passportBtnKey = `${stampsCount}|${gameState.passportOpen ? 1 : 0}|${gameState.matsuriFestivalUnlocked ? 1 : 0}|${lang}`;
    if (passportToggleBtn && lastPassportBtnKey !== passportBtnKey) {
      lastPassportBtnKey = passportBtnKey;
      if (passportToggleCountEl) {
        passportToggleCountEl.textContent = `${stampsCount}/${TOTAL_GOSHUIN_STAMPS}`;
      }
      passportToggleBtn.classList.toggle('is-active', gameState.passportOpen);
      passportToggleBtn.classList.toggle(
        'is-complete',
        gameState.matsuriFestivalUnlocked || stampsCount >= TOTAL_GOSHUIN_STAMPS,
      );
      passportToggleBtn.setAttribute(
        'aria-expanded',
        gameState.passportOpen ? 'true' : 'false',
      );
      const aria = `${labelWithResolver(t, 'game.passport.buttonAria', lang, '開啟旅日御朱印帳與任務進度', 'Open Goshuin Passport & exploration progress')} (${stampsCount}/${TOTAL_GOSHUIN_STAMPS})`;
      passportToggleBtn.setAttribute('aria-label', aria);
      passportToggleBtn.title = aria;
    }

    // 3. Diegetic Quest Pill (#game-quest-pill)
    const objectiveText = gameStore.getCurrentObjective(lang);
    const questKey = `${objectiveText}|${stampsCount}|${cranesCount}|${gameState.matsuriFestivalActive ? 1 : 0}|${lang}`;
    if (questPillBtn && lastQuestPillKey !== questKey) {
      lastQuestPillKey = questKey;
      if (questPillTextEl) {
        questPillTextEl.textContent = objectiveText;
      }
      if (questPillBadgeEl) {
        questPillBadgeEl.textContent =
          stampsCount >= TOTAL_GOSHUIN_STAMPS
            ? `${cranesCount}/${TOTAL_COLLECTIBLE_CRANES}`
            : `${stampsCount}/${TOTAL_GOSHUIN_STAMPS}`;
      }
      questPillBtn.classList.toggle(
        'is-festival',
        gameState.matsuriFestivalActive,
      );
      questPillBtn.setAttribute('aria-label', objectiveText);
    }

    // 4. Japanese Accordion Goshuin-chō Passport Modal (#goshuin-passport-modal)
    const passportOpen = gameState.passportOpen;
    if (passportRootEl && passportModalEl && lastPassportModalOpen !== passportOpen) {
      lastPassportModalOpen = passportOpen;
      passportRootEl.classList.toggle('is-open', passportOpen);
      passportRootEl.setAttribute('aria-hidden', passportOpen ? 'false' : 'true');
      if (!passportOpen) {
        passportModalEl.classList.remove('is-sheet-dragging');
        passportModalEl.style.transform = '';
        passportModalEl.style.transition = '';
      }
    }
    const passportContentKey = `${lang}|${stampsCount}|${cranesCount}|${drinksCount}|${gameState.lastOmikuji?.id ?? ''}|${gameState.matsuriFestivalUnlocked ? 1 : 0}|${gameState.matsuriFestivalActive ? 1 : 0}|${objectiveText}`;
    if (passportOpen && lastPassportRenderKey !== passportContentKey) {
      lastPassportRenderKey = passportContentKey;
      const stampedSet = new Set<GoshuinStampId>(gameState.collectedStamps);
      const drinksSet = new Set<string>(gameState.vendingDrinksCollected);

      if (passportTitleEl) {
        passportTitleEl.textContent = labelWithResolver(
          t,
          'game.passport.title',
          lang,
          '旅日御朱印帳',
          'Goshuin Passport',
        );
      }
      if (passportSubEl) {
        passportSubEl.textContent = labelWithResolver(
          t,
          'game.passport.subtitle',
          lang,
          'Goshuin-chō · 36m 京都秘境探索紀錄',
          'Goshuin-chō · Kyoto Sanctuary Chronicle',
        );
      }
      if (passportCloseBtn) {
        passportCloseBtn.setAttribute(
          'aria-label',
          labelWithResolver(
            t,
            'game.passport.close',
            lang,
            '關閉御朱印帳',
            'Close Goshuin Passport',
          ),
        );
      }
      if (passportStampsStatEl) {
        const lbl = labelWithResolver(t, 'game.passport.stamps', lang, '御朱印', 'Stamps');
        passportStampsStatEl.textContent = `${lbl} ${stampsCount} / ${TOTAL_GOSHUIN_STAMPS}`;
      }
      if (passportCranesStatEl) {
        const lbl = labelWithResolver(t, 'game.passport.cranes', lang, '祈願紙鶴', 'Cranes');
        passportCranesStatEl.textContent = `${lbl} ${cranesCount} / ${TOTAL_COLLECTIBLE_CRANES}`;
      }
      if (passportProgressFillEl) {
        const total = TOTAL_GOSHUIN_STAMPS + TOTAL_COLLECTIBLE_CRANES;
        const pct = clamp(Math.round(((stampsCount + cranesCount) / total) * 100), 0, 100);
        passportProgressFillEl.style.width = `${pct}%`;
      }
      if (passportObjectiveEl) {
        passportObjectiveEl.textContent = objectiveText;
      }

      const goLabel = labelWithResolver(t, 'game.passport.go', lang, '前往', 'Go');
      const revisitLabel = labelWithResolver(t, 'game.passport.revisit', lang, '重訪', 'Visit');
      for (const stamp of GOSHUIN_STAMPS) {
        const entry = passportStampCards.get(stamp.id);
        if (!entry) continue;
        const collected = stampedSet.has(stamp.id);
        entry.card.classList.toggle('is-collected', collected);
        entry.titleEl.textContent = zh ? stamp.titleZh : stamp.titleEn;
        entry.loreEl.textContent = collected
          ? zh
            ? stamp.loreZh
            : stamp.loreEn
          : zh
            ? JAPAN_ZONES_BY_ID[stamp.zoneId].shortLabelZh
            : JAPAN_ZONES_BY_ID[stamp.zoneId].shortLabelEn;
        entry.goBtn.textContent = collected ? revisitLabel : goLabel;
        entry.goBtn.setAttribute(
          'aria-label',
          `${collected ? revisitLabel : goLabel} ${zh ? stamp.titleZh : stamp.titleEn}`,
        );
      }

      if (passportDrinksHeadingEl) {
        passportDrinksHeadingEl.textContent = labelWithResolver(
          t,
          'game.passport.drinksTitle',
          lang,
          '深夜自販機收藏',
          'Midnight Jihanki Drinks',
        );
      }
      if (passportDrinksCountEl) {
        passportDrinksCountEl.textContent = `${drinksCount} / ${VENDING_DRINKS.length}`;
      }
      for (const drink of VENDING_DRINKS) {
        const entry = passportDrinkChips.get(drink.id);
        if (!entry) continue;
        const collected = drinksSet.has(drink.id);
        entry.chip.classList.toggle('is-collected', collected);
        entry.nameEl.textContent = collected
          ? zh
            ? drink.nameZh
            : drink.nameEn
          : '???';
        entry.tempEl.textContent =
          drink.temp === 'hot' ? (zh ? '熱' : 'HOT') : zh ? '凍' : 'ICE';
      }

      if (passportFortuneSectionEl) {
        const lastFortune: OmikujiFortune | null = gameState.lastOmikuji;
        passportFortuneSectionEl.hidden = lastFortune === null;
        if (lastFortune) {
          if (passportFortuneHeadingEl) {
            passportFortuneHeadingEl.textContent = labelWithResolver(
              t,
              'game.passport.fortuneTitle',
              lang,
              '最新御神籤',
              'Latest Omikuji',
            );
          }
          if (passportFortuneRankEl) {
            passportFortuneRankEl.textContent = zh
              ? lastFortune.rankZh
              : `${lastFortune.rankZh} · ${lastFortune.rankEn}`;
          }
          if (passportFortunePoemEl) {
            passportFortunePoemEl.textContent = zh
              ? lastFortune.poemZh
              : lastFortune.poemEn;
          }
          if (passportFortuneViewBtn) {
            passportFortuneViewBtn.textContent = labelWithResolver(
              t,
              'game.passport.viewFortune',
              lang,
              '重閱吉籤',
              'Read Slip',
            );
          }
        }
      }

      if (passportFestivalHeadingEl) {
        passportFestivalHeadingEl.textContent = labelWithResolver(
          t,
          'game.passport.festivalTitle',
          lang,
          '京都燈籠祭典',
          'Matsuri Lantern Festival',
        );
      }
      if (passportFestivalDescEl) {
        passportFestivalDescEl.textContent = gameState.matsuriFestivalUnlocked
          ? zh
            ? '所有石燈籠與紙燈籠已解鎖雙倍金輝盛景，可隨時切換。'
            : 'Sanctuary-wide golden lantern festival unlocked — toggle anytime.'
          : labelWithResolver(
              t,
              'game.passport.festivalLocked',
              lang,
              '收集 8 枚御朱印或 8 隻金色紙鶴即可解鎖夜間祭典盛景',
              'Collect 8/8 Goshuin seals or 8/8 golden cranes to unlock Festival Mode',
            );
      }
      if (passportFestivalBtn) {
        passportFestivalBtn.disabled = !gameState.matsuriFestivalUnlocked;
        passportFestivalBtn.classList.toggle('is-active', gameState.matsuriFestivalActive);
        passportFestivalBtn.setAttribute(
          'aria-pressed',
          gameState.matsuriFestivalActive ? 'true' : 'false',
        );
        const btnSpan = passportFestivalBtn.querySelector<HTMLSpanElement>('[data-role="btn-text"]');
        if (btnSpan) {
          btnSpan.textContent = gameState.matsuriFestivalActive
            ? labelWithResolver(
                t,
                'game.passport.festivalOn',
                lang,
                '祭典燈火盛開中 ✓',
                'Festival Glow Active ✓',
              )
            : labelWithResolver(
                t,
                'game.passport.festivalOff',
                lang,
                '開啟燈籠祭典',
                'Activate Festival',
              );
        }
      }
      if (passportAppsHeadingEl) {
        passportAppsHeadingEl.textContent = labelWithResolver(
          t,
          'game.passport.appsTitle',
          lang,
          'ChillPark 生態應用',
          'ChillPark Ecosystem',
        );
      }
    }

    // 5. Authentic Japanese Omikuji Fortune Slip Modal (#omikuji-modal)
    const omikujiFortune = gameState.lastOmikuji;
    const omikujiOpen =
      Boolean(gameState.omikujiModalOpen || previewLastOmikujiOpen) &&
      omikujiFortune !== null;
    if (omikujiRootEl && omikujiModalEl && lastOmikujiModalOpen !== omikujiOpen) {
      lastOmikujiModalOpen = omikujiOpen;
      omikujiRootEl.classList.toggle('is-open', omikujiOpen);
      omikujiRootEl.setAttribute('aria-hidden', omikujiOpen ? 'false' : 'true');
      if (!omikujiOpen) {
        omikujiModalEl.classList.remove('is-sheet-dragging');
        omikujiModalEl.style.transform = '';
        omikujiModalEl.style.transition = '';
      }
    }
    const omikujiKey = omikujiOpen && omikujiFortune ? `${omikujiFortune.id}|${lang}` : '';
    if (omikujiOpen && omikujiFortune && lastOmikujiRenderKey !== omikujiKey) {
      lastOmikujiRenderKey = omikujiKey;
      omikujiModalEl?.style.setProperty('--omikuji-accent', omikujiFortune.accentHex);
      if (omikujiEyebrowEl) {
        omikujiEyebrowEl.textContent = labelWithResolver(
          t,
          'game.omikuji.eyebrow',
          lang,
          '伏見稻荷秘境 · 御神籤',
          'INARI SANCTUARY · OMIKUJI',
        );
      }
      if (omikujiSlipNumEl) {
        omikujiSlipNumEl.textContent = zh
          ? omikujiFortune.slipLabelZh
          : omikujiFortune.slipLabelEn;
      }
      if (omikujiCloseBtn) {
        omikujiCloseBtn.setAttribute(
          'aria-label',
          labelWithResolver(
            t,
            'game.omikuji.close',
            lang,
            '關閉御神籤',
            'Close Omikuji slip',
          ),
        );
      }
      if (omikujiRankZhEl) {
        omikujiRankZhEl.textContent = omikujiFortune.rankZh;
      }
      if (omikujiRankSubEl) {
        omikujiRankSubEl.textContent = `${omikujiFortune.rankEn} · ${omikujiFortune.rankRomaji}`;
      }
      if (omikujiPoemEl) {
        omikujiPoemEl.textContent = zh ? omikujiFortune.poemZh : omikujiFortune.poemEn;
      }
      if (omikujiMeaningEl) {
        omikujiMeaningEl.textContent = zh
          ? omikujiFortune.meaningZh
          : omikujiFortune.meaningEn;
      }
      if (omikujiSpotLabelEl && omikujiSpotValEl) {
        omikujiSpotLabelEl.textContent = labelWithResolver(
          t,
          'game.omikuji.luckySpot',
          lang,
          '吉地推薦',
          'Lucky Spot',
        );
        omikujiSpotValEl.textContent = zh
          ? omikujiFortune.luckySpotZh
          : omikujiFortune.luckySpotEn;
      }
      if (omikujiItemLabelEl && omikujiItemValEl) {
        omikujiItemLabelEl.textContent = labelWithResolver(
          t,
          'game.omikuji.luckyItem',
          lang,
          '開運小物',
          'Lucky Item',
        );
        omikujiItemValEl.textContent = zh
          ? omikujiFortune.luckyItemZh
          : omikujiFortune.luckyItemEn;
      }
      if (omikujiTipLabelEl && omikujiTipValEl) {
        omikujiTipLabelEl.textContent = labelWithResolver(
          t,
          'game.omikuji.travelTip',
          lang,
          '旅日貼士',
          'Japan Tip',
        );
        omikujiTipValEl.textContent = zh
          ? omikujiFortune.travelTipZh
          : omikujiFortune.travelTipEn;
      }
      if (omikujiDrawAgainBtn) {
        omikujiDrawAgainBtn.textContent = labelWithResolver(
          t,
          'game.omikuji.drawAgain',
          lang,
          '再抽一籤',
          'Draw Again',
        );
      }
      if (omikujiAcceptBtn) {
        omikujiAcceptBtn.textContent = labelWithResolver(
          t,
          'game.omikuji.accept',
          lang,
          '收下吉籤',
          'Keep Blessing',
        );
      }
    }

    // 6. Floating Celebration Game Toast (#game-toast)
    const activeToast = gameState.activeToast;
    const toastKey = activeToast ? `${activeToast.id}|${lang}` : '';
    if (gameToastEl && lastGameToastKey !== toastKey) {
      lastGameToastKey = toastKey;
      const visible = activeToast !== null;
      gameToastEl.classList.toggle('is-visible', visible);
      gameToastEl.setAttribute('aria-hidden', visible ? 'false' : 'true');
      if (activeToast) {
        if (gameToastIconEl) {
          gameToastIconEl.textContent = activeToast.icon;
        }
        if (gameToastTitleEl) {
          gameToastTitleEl.textContent = zh ? activeToast.titleZh : activeToast.titleEn;
        }
        if (gameToastSubEl) {
          const sub = zh ? (activeToast.subZh ?? '') : (activeToast.subEn ?? '');
          gameToastSubEl.textContent = sub;
          gameToastSubEl.hidden = sub.length === 0;
        }
      }
    }

    // 7. Japanese Biome Jump Pills active highlight & labels
    if (hasJapanZones && (lastJapanZoneActiveKey !== gameState.activeZoneId || langChanged)) {
      lastJapanZoneActiveKey = gameState.activeZoneId;
      for (const zone of JAPAN_ZONES) {
        const btn = japanZoneBtns.get(zone.id);
        if (!btn) continue;
        const active = gameState.activeZoneId === zone.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (langChanged) {
          const full = zh ? zone.labelZh : zone.labelEn;
          btn.textContent = getJapanZoneShortLabel(zone.id, lang);
          btn.title = full;
          btn.setAttribute('aria-label', full);
        }
      }
    }
  };

  const renderFromStore = (): void => {
    if (disposed) return;
    const state = store.getState();
    const ext = state as CabinState & V2StateExtras;
    const gameState = gameStore?.getState() ?? null;
    const nearbyJapanProp = getNearbyJapanProp?.() ?? null;
    const nowMs = Date.now();

    updateClockAndDate(nowMs);

    const inspectingProp = ext.inspectingProp ?? null;
    const cinemaTourActive = Boolean(ext.cinemaTourActive);
    const discoveredRef = Array.isArray(ext.discoveredProps) ? ext.discoveredProps : [];
    const discoveredLen = discoveredRef.length;
    const sliderInt = isDraggingSeasonSlider
      ? snapSeasonSliderInt
      : Math.round(clamp(state.seasonValue, 0, 3.99) * 100);

    const openArea = state.openCardAreaId;
    const liveArea = openArea ? state.areas[openArea] : null;
    const cardTempC = liveArea ? liveArea.tempC : Number.NaN;
    const cardHumPct = liveArea ? liveArea.humidityPct : Number.NaN;
    const cardStatusEn = liveArea ? liveArea.statusTextEn : '';
    const cardStatusZh = liveArea ? liveArea.statusTextZh : '';
    const cardDeviceMask = openArea
      ? buildCardDeviceMask(openArea, state, ext, nowMs)
      : -1;
    const inspectDeviceMask = inspectingProp
      ? buildInspectorDeviceMask(inspectingProp, state, ext, nowMs)
      : -1;

    const gTitleDismissed = gameState ? gameState.titleDismissed : true;
    const gPassportOpen = gameState ? gameState.passportOpen : false;
    const gOmikujiOpen = gameState
      ? Boolean(gameState.omikujiModalOpen || previewLastOmikujiOpen) &&
        gameState.lastOmikuji !== null
      : false;
    const gStampsLen = gameState ? gameState.collectedStamps.length : 0;
    const gCranesLen = gameState ? gameState.collectedCranes.length : 0;
    const gDrinksLen = gameState ? gameState.vendingDrinksCollected.length : 0;
    const gLastOmikujiId = gameState?.lastOmikuji?.id ?? '';
    const gFestUnlocked = gameState ? gameState.matsuriFestivalUnlocked : false;
    const gFestActive = gameState ? gameState.matsuriFestivalActive : false;
    const gActiveZoneId = gameState ? gameState.activeZoneId : null;
    const gToastId = gameState?.activeToast?.id ?? 0;

    // Zero-DOM-access early exit when all HUD-visible state is unchanged
    if (
      hasHudRenderSnap &&
      snapLang === state.lang &&
      snapQualityMode === state.qualityMode &&
      snapCameraPerspective === state.cameraPerspective &&
      snapSeason === state.season &&
      snapTimeOfDay === state.timeOfDay &&
      snapViewMode === state.viewMode &&
      snapActiveAreaId === state.activeAreaId &&
      snapOpenCardAreaId === openArea &&
      snapDiscoveryOpen === discoveryOpen &&
      snapNearbyProp === state.nearbyProp &&
      snapNearbyJapanProp === nearbyJapanProp &&
      snapPortalModalProp === state.portalModalProp &&
      snapInspectingProp === inspectingProp &&
      snapAudioEnabled === state.audioEnabled &&
      snapVinylPlaying === state.vinylPlaying &&
      snapCinemaTourActive === cinemaTourActive &&
      snapWeatherRef === state.weather &&
      snapDiscoveredRef === discoveredRef &&
      snapDiscoveredLen === discoveredLen &&
      snapSeasonSliderInt === sliderInt &&
      snapIsMobile === cachedIsMobile &&
      snapIsTouch === cachedIsTouch &&
      snapGameTitleDismissed === gTitleDismissed &&
      snapGamePassportOpen === gPassportOpen &&
      snapGameOmikujiOpen === gOmikujiOpen &&
      snapGameStampsLen === gStampsLen &&
      snapGameCranesLen === gCranesLen &&
      snapGameDrinksLen === gDrinksLen &&
      snapGameLastOmikujiId === gLastOmikujiId &&
      snapGameFestivalUnlocked === gFestUnlocked &&
      snapGameFestivalActive === gFestActive &&
      snapGameActiveZoneId === gActiveZoneId &&
      snapGameToastId === gToastId &&
      (openArea === null ||
        (snapCardTempC === cardTempC &&
          snapCardHumPct === cardHumPct &&
          snapCardStatusEn === cardStatusEn &&
          snapCardStatusZh === cardStatusZh &&
          snapCardDeviceMask === cardDeviceMask)) &&
      (inspectingProp === null || snapInspectDeviceMask === inspectDeviceMask) &&
      (state.portalModalProp === null ||
        (snapModalPillTaken === state.pillTakenToday &&
          snapModalWorkoutLogged === state.workoutSessionLogged))
    ) {
      return;
    }

    hasHudRenderSnap = true;
    snapLang = state.lang;
    snapQualityMode = state.qualityMode;
    snapCameraPerspective = state.cameraPerspective;
    snapSeason = state.season;
    snapTimeOfDay = state.timeOfDay;
    snapViewMode = state.viewMode;
    snapActiveAreaId = state.activeAreaId;
    snapOpenCardAreaId = openArea;
    snapDiscoveryOpen = discoveryOpen;
    snapNearbyProp = state.nearbyProp;
    snapNearbyJapanProp = nearbyJapanProp;
    snapPortalModalProp = state.portalModalProp;
    snapInspectingProp = inspectingProp;
    snapAudioEnabled = state.audioEnabled;
    snapVinylPlaying = state.vinylPlaying;
    snapCinemaTourActive = cinemaTourActive;
    snapWeatherRef = state.weather;
    snapDiscoveredRef = discoveredRef;
    snapDiscoveredLen = discoveredLen;
    snapSeasonSliderInt = sliderInt;
    snapIsMobile = cachedIsMobile;
    snapIsTouch = cachedIsTouch;
    snapCardTempC = cardTempC;
    snapCardHumPct = cardHumPct;
    snapCardStatusEn = cardStatusEn;
    snapCardStatusZh = cardStatusZh;
    snapCardDeviceMask = cardDeviceMask;
    snapInspectDeviceMask = inspectDeviceMask;
    snapModalPillTaken = state.pillTakenToday;
    snapModalWorkoutLogged = state.workoutSessionLogged;
    snapGameTitleDismissed = gTitleDismissed;
    snapGamePassportOpen = gPassportOpen;
    snapGameOmikujiOpen = gOmikujiOpen;
    snapGameStampsLen = gStampsLen;
    snapGameCranesLen = gCranesLen;
    snapGameDrinksLen = gDrinksLen;
    snapGameLastOmikujiId = gLastOmikujiId;
    snapGameFestivalUnlocked = gFestUnlocked;
    snapGameFestivalActive = gFestActive;
    snapGameActiveZoneId = gActiveZoneId;
    snapGameToastId = gToastId;

    const zh = state.lang === 'zh';
    const isInterior = state.viewMode === 'interior';
    const hasOpenCard = openArea !== null;
    const isTitleVisible = Boolean(gameState && !gameState.titleDismissed);
    const isGameModalOpen = gPassportOpen || gOmikujiOpen;
    const mobileSheetOpen =
      cachedIsMobile &&
      (hasOpenCard || inspectingProp !== null || discoveryOpen || isGameModalOpen);
    const mobileBackdropOpen = cachedIsMobile && (hasOpenCard || discoveryOpen);

    // Sync root CSS tokens & accessibility document attributes (guarded against redundant writes)
    if (typeof document !== 'undefined') {
      const rootEl = document.documentElement;
      if (lastRootSeason !== state.season) {
        lastRootSeason = state.season;
        if (rootEl.dataset.season !== state.season) {
          rootEl.dataset.season = state.season;
        }
      }
      if (lastRootTime !== state.timeOfDay) {
        lastRootTime = state.timeOfDay;
        if (rootEl.dataset.time !== state.timeOfDay) {
          rootEl.dataset.time = state.timeOfDay;
        }
        const metaTheme =
          document.getElementById('meta-theme-color') ??
          document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
          const nextThemeColor =
            state.timeOfDay === 'day' ? '#1a2230' : '#08090d';
          if (metaTheme.getAttribute('content') !== nextThemeColor) {
            metaTheme.setAttribute('content', nextThemeColor);
          }
        }
      }
      if (lastRootLang !== state.lang) {
        lastRootLang = state.lang;
        if (rootEl.dataset.lang !== state.lang) {
          rootEl.dataset.lang = state.lang;
        }
        const nextHtmlLang = zh ? 'zh-Hant-HK' : 'en';
        if (rootEl.lang !== nextHtmlLang) {
          rootEl.lang = nextHtmlLang;
        }
      }
      if (lastRootQuality !== state.qualityMode) {
        lastRootQuality = state.qualityMode;
        if (rootEl.dataset.quality !== state.qualityMode) {
          rootEl.dataset.quality = state.qualityMode;
        }
      }
      if (lastBodyHasOpenCard !== hasOpenCard) {
        lastBodyHasOpenCard = hasOpenCard;
        document.body.classList.toggle('has-open-card', hasOpenCard);
      }
      if (lastBodyIsInterior !== isInterior) {
        lastBodyIsInterior = isInterior;
        document.body.classList.toggle('is-interior-mode', isInterior);
      }
      if (lastBodyMobileSheetOpen !== mobileSheetOpen) {
        lastBodyMobileSheetOpen = mobileSheetOpen;
        document.body.classList.toggle('is-mobile-sheet-open', mobileSheetOpen);
      }
      if (lastBodyHasTitleScreen !== isTitleVisible) {
        lastBodyHasTitleScreen = isTitleVisible;
        document.body.classList.toggle('has-title-screen', isTitleVisible);
      }
      if (lastBodyHasGameModal !== isGameModalOpen) {
        lastBodyHasGameModal = isGameModalOpen;
        document.body.classList.toggle('is-game-modal-open', isGameModalOpen);
      }
      if (lastBackdropOpen !== mobileBackdropOpen) {
        lastBackdropOpen = mobileBackdropOpen;
        if (mobileBackdropEl) {
          mobileBackdropEl.classList.toggle('is-open', mobileBackdropOpen);
          mobileBackdropEl.classList.toggle('is-visible', mobileBackdropOpen);
          mobileBackdropEl.setAttribute(
            'aria-hidden',
            mobileBackdropOpen ? 'false' : 'true',
          );
          if (!mobileBackdropOpen && mobileBackdropEl.style.opacity !== '') {
            mobileBackdropEl.style.opacity = '';
          }
        }
      }
    }

    const langChanged = state.lang !== lastHudLang;

    // Top bar: weather snapshot (only when weather object or language changed)
    if (state.weather !== lastWeatherRef || langChanged) {
      lastWeatherRef = state.weather;
      const condition = mapWmoWeatherCode(
        state.weather.weatherCode,
        state.weather.isDay,
      );
      const iconKey: WeatherIconKey =
        (state.weather.iconKey as WeatherIconKey | undefined) ?? condition.iconKey;
      if (weatherIconEl && iconKey !== lastWeatherIconKey) {
        weatherIconEl.innerHTML = svgWeatherIcon(iconKey);
        lastWeatherIconKey = iconKey;
      }
      if (weatherTempEl) {
        const tempText = `${Math.round(state.weather.tempC)}°C`;
        if (weatherTempEl.textContent !== tempText) {
          weatherTempEl.textContent = tempText;
        }
      }
      if (weatherHumTextEl) {
        const humText = `${Math.round(state.weather.humidityPct)}%`;
        if (weatherHumTextEl.textContent !== humText) {
          weatherHumTextEl.textContent = humText;
        }
      }
      if (weatherWrapEl) {
        const loc = zh ? state.weather.locationZh : state.weather.locationEn;
        const condText = zh
          ? (state.weather.conditionZh ?? condition.labelZh)
          : (state.weather.conditionEn ?? condition.labelEn);
        const liveTag =
          state.weather.source === 'open-meteo'
            ? zh
              ? '即時'
              : 'Live'
            : zh
              ? '模擬'
              : 'Ambient';
        const tooltip = `${loc} · ${condText} (${liveTag})`;
        if (weatherWrapEl.title !== tooltip) {
          weatherWrapEl.title = tooltip;
        }
      }
    }

    // Top bar & Mobile Thumb Dock view mode buttons (keep active bar's data-view-mode/data-view unique!)
    if (lastViewAttrsIsMobile !== cachedIsMobile) {
      lastViewAttrsIsMobile = cachedIsMobile;
      if (mobDockModesEl) {
        mobDockModesEl.hidden = !cachedIsMobile;
      }
      for (const [mode, btn] of viewModeBtns) {
        if (cachedIsMobile) {
          delete btn.dataset.viewMode;
          delete btn.dataset.view;
          btn.dataset.topViewMode = mode;
        } else {
          btn.dataset.viewMode = mode;
          btn.dataset.view = mode;
          delete btn.dataset.topViewMode;
        }
      }
      for (const [mode, btn] of mobViewModeBtns) {
        if (cachedIsMobile) {
          btn.dataset.viewMode = mode;
          btn.dataset.view = mode;
        } else {
          delete btn.dataset.viewMode;
          delete btn.dataset.view;
        }
      }
    }

    if (lastViewModeBtnActive !== state.viewMode || langChanged) {
      lastViewModeBtnActive = state.viewMode;
      for (const [mode, btn] of viewModeBtns) {
        const active = state.viewMode === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (langChanged) {
          btn.textContent = getViewModeLabel(mode, state.lang, t);
        }
      }
      for (const [mode, btn] of mobViewModeBtns) {
        const active = state.viewMode === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (langChanged) {
          btn.textContent = getViewModeLabel(mode, state.lang, t);
        }
      }
    }

    // Top bar: Day/Night, Audio, Lang, Drawer utility buttons
    if (timeToggleBtn && (lastTimeOfDayRendered !== state.timeOfDay || langChanged)) {
      const isDay = state.timeOfDay === 'day';
      if (lastTimeOfDayRendered !== state.timeOfDay) {
        timeToggleBtn.innerHTML = isDay ? SVG_SUN : SVG_MOON;
        lastTimeOfDayRendered = state.timeOfDay;
      }
      timeToggleBtn.classList.toggle('is-active', isDay);
      timeToggleBtn.setAttribute('aria-pressed', isDay ? 'true' : 'false');
      const label = isDay
        ? zh
          ? '切換為夜間模式'
          : 'Switch to Night Mode'
        : zh
          ? '切換為日間模式'
          : 'Switch to Day Mode';
      timeToggleBtn.setAttribute('aria-label', label);
      timeToggleBtn.title = label;
    }

    if (audioToggleBtn && (lastAudioRendered !== state.audioEnabled || langChanged)) {
      if (lastAudioRendered !== state.audioEnabled) {
        audioToggleBtn.innerHTML = state.audioEnabled
          ? SVG_VOLUME_ON
          : SVG_VOLUME_OFF;
        lastAudioRendered = state.audioEnabled;
      }
      audioToggleBtn.classList.toggle('is-active', state.audioEnabled);
      audioToggleBtn.setAttribute(
        'aria-pressed',
        state.audioEnabled ? 'true' : 'false',
      );
      const label = state.audioEnabled
        ? zh
          ? '靜音四季氛圍音效'
          : 'Mute Ambient Soundscape'
        : zh
          ? '開啟四季氛圍音效'
          : 'Play Ambient Soundscape';
      audioToggleBtn.setAttribute('aria-label', label);
      audioToggleBtn.title = label;
    }

    if (
      qualityToggleBtn &&
      (lastQualityModeRendered !== state.qualityMode || langChanged)
    ) {
      const isUltra = state.qualityMode === 'ultra';
      if (lastQualityModeRendered !== state.qualityMode && qualityIconEl) {
        qualityIconEl.innerHTML = isUltra ? SVG_QUALITY_ULTRA : SVG_QUALITY_ECO;
      }
      lastQualityModeRendered = state.qualityMode;
      qualityToggleBtn.classList.toggle('is-active', isUltra);
      qualityToggleBtn.classList.toggle('is-eco', !isUltra);
      qualityToggleBtn.dataset.qualityMode = state.qualityMode;
      qualityToggleBtn.setAttribute('aria-pressed', isUltra ? 'true' : 'false');
      if (qualityLabelEl) {
        const nextLabel = labelWithResolver(
          t,
          isUltra ? 'hud.qualityUltra' : 'hud.qualityEco',
          state.lang,
          isUltra ? '精細' : '流暢',
          isUltra ? 'Ultra' : 'Eco',
        );
        if (qualityLabelEl.textContent !== nextLabel) {
          qualityLabelEl.textContent = nextLabel;
        }
      }
      const aria = labelWithResolver(
        t,
        'hud.qualityAria',
        state.lang,
        '切換畫質模式（流暢／精細）',
        'Toggle graphics quality (Eco / Ultra)',
      );
      qualityToggleBtn.setAttribute('aria-label', aria);
      qualityToggleBtn.title = aria;
    }

    if (perspectiveBtn) {
      const showPerspective = state.viewMode === 'interior' && inspectingProp === null;
      if (lastPerspectiveVisible !== showPerspective) {
        lastPerspectiveVisible = showPerspective;
        perspectiveBtn.hidden = !showPerspective;
      }
      if (
        lastPerspectiveRendered !== state.cameraPerspective ||
        langChanged
      ) {
        const isThird = state.cameraPerspective === 'third';
        lastPerspectiveRendered = state.cameraPerspective;
        perspectiveBtn.classList.toggle('is-active', isThird);
        perspectiveBtn.dataset.cameraPerspective = state.cameraPerspective;
        perspectiveBtn.setAttribute('aria-pressed', isThird ? 'true' : 'false');
        if (perspectiveBadgeEl) {
          const nextBadge = isThird ? '3P' : '1P';
          if (perspectiveBadgeEl.textContent !== nextBadge) {
            perspectiveBadgeEl.textContent = nextBadge;
          }
        }
        const aria = labelWithResolver(
          t,
          'hud.perspectiveAria',
          state.lang,
          '切換視角（第三人稱 3P / 第一人稱 1P，快捷鍵 C）',
          'Toggle camera view (3rd Person / 1st Person, key C)',
        );
        const modeLabel = isThird
          ? labelWithResolver(t, 'hud.perspectiveThird', state.lang, '第三人稱', '3rd Person')
          : labelWithResolver(t, 'hud.perspectiveFirst', state.lang, '第一人稱', '1st Person');
        perspectiveBtn.setAttribute('aria-label', `${modeLabel} · ${aria}`);
        perspectiveBtn.title = `${modeLabel} (C)`;
      }
    }

    if (langChanged && langToggleBtn && langZhSpan && langEnSpan) {
      langZhSpan.style.opacity = zh ? '1' : '0.45';
      langEnSpan.style.opacity = zh ? '0.45' : '1';
      const label = zh ? '切換至英文 (EN)' : 'Switch to Traditional Chinese (中)';
      langToggleBtn.setAttribute('aria-label', label);
      langToggleBtn.title = label;
    }

    if (langChanged && drawerToggleBtn) {
      const label = zh ? '展開四季與房間控制' : 'Toggle season & room controls';
      drawerToggleBtn.setAttribute('aria-label', label);
      drawerToggleBtn.title = label;
    }

    // v2 Delight Controls & Discovery Tracker
    syncDelightAndDiscovery(state, langChanged);

    // Season & Room Control Dock
    if (lastSeasonBtnActive !== state.season || langChanged) {
      lastSeasonBtnActive = state.season;
      for (const [season, entry] of seasonBtns) {
        const active = state.season === season;
        entry.btn.classList.toggle('is-active', active);
        entry.btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (langChanged) {
          entry.labelEl.textContent = getSeasonLabel(season, state.lang, t);
        }
      }
    }

    if (seasonSliderEl && !isDraggingSeasonSlider) {
      const valStr = (sliderInt / 100).toFixed(2);
      if (seasonSliderEl.value !== valStr) {
        seasonSliderEl.value = valStr;
      }
      if (langChanged) {
        seasonSliderEl.setAttribute(
          'aria-label',
          zh ? '連續四季過渡滑桿' : 'Continuous 4-season transition slider',
        );
      }
    }

    const activeRoom = openArea ?? state.activeAreaId;
    const isExteriorActive =
      state.viewMode !== 'interior' && activeRoom === null;
    const nextRoomKey: AreaId | 'exterior' | null = isExteriorActive
      ? 'exterior'
      : activeRoom;
    if (lastRoomActiveKey !== nextRoomKey || langChanged) {
      lastRoomActiveKey = nextRoomKey;
      for (const [roomKey, btn] of roomBtns) {
        const isActive =
          roomKey === 'exterior' ? isExteriorActive : activeRoom === roomKey;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        if (langChanged) {
          const fullLabel = getRoomFullLabel(roomKey, state.lang, t);
          btn.textContent = getRoomShortLabel(roomKey, state.lang, t);
          btn.title = fullLabel;
          btn.setAttribute('aria-label', fullLabel);
        }
      }
    }

    // Desktop interior GTA keyboard hint
    if (wasdHintEl) {
      const showHint = state.viewMode === 'interior';
      if (lastWasdShowHint !== showHint) {
        lastWasdShowHint = showHint;
        wasdHintEl.classList.toggle('is-visible', showHint);
        wasdHintEl.setAttribute('aria-hidden', showHint ? 'false' : 'true');
        wasdHintEl.style.pointerEvents = showHint ? 'auto' : 'none';
      }
      if (langChanged) {
        if (wasdMoveEl) wasdMoveEl.textContent = zh ? '移動' : 'Move';
        if (wasdLookEl) wasdLookEl.textContent = zh ? '環視' : 'Look';
        if (wasdInteractEl) wasdInteractEl.textContent = zh ? '互動' : 'Interact';
        if (wasdHopEl) {
          wasdHopEl.textContent = labelWithResolver(
            t,
            'game.wasd.hop',
            state.lang,
            '跳躍',
            'Hop',
          );
        }
        if (wasdExitEl) wasdExitEl.textContent = zh ? '返回' : 'Exit';
      }
    }

    if (langChanged && hasJapanZones && !gameStore) {
      for (const zone of JAPAN_ZONES) {
        const btn = japanZoneBtns.get(zone.id);
        if (!btn) continue;
        const full = zh ? zone.labelZh : zone.labelEn;
        btn.textContent = getJapanZoneShortLabel(zone.id, state.lang);
        btn.title = full;
        btn.setAttribute('aria-label', full);
      }
    }

    // Japandi Game Title, Passport, Quest Pill, Omikuji & Toast sync
    syncGameOverlays(state, gameState, langChanged);

    if (langChanged) {
      viewModeControlEl?.setAttribute('aria-label', zh ? '視角模式' : 'View Mode');
      mobDockModesEl?.setAttribute('aria-label', zh ? '視角模式' : 'View Mode');
      seasonPillsWrapEl?.setAttribute('aria-label', zh ? '四季切換' : 'Seasons');
      roomPillsWrapEl?.setAttribute('aria-label', zh ? '快速跳轉房間' : 'Cabin Areas');
      if (discoveryHandleEl) {
        discoveryHandleEl.title = labelWithResolver(
          t,
          'mobile.swipeDismiss',
          state.lang,
          '向下滑動關閉',
          'Swipe down to close',
        );
      }
      if (joystickEl) {
        joystickEl.setAttribute(
          'aria-label',
          labelWithResolver(
            t,
            'mobile.joystickAria',
            state.lang,
            '移動方向搖桿',
            'Movement joystick',
          ),
        );
      }
      if (interiorHintEl) {
        interiorHintEl.textContent = labelWithResolver(
          t,
          'mobile.interiorHint',
          state.lang,
          '左手推桿移動 · 右手滑動環視 · 輕點物件互動',
          'Left stick to move · Drag to look · Tap objects',
        );
      }
    }

    // Mobile interior floating thumb joystick, right action/hop cluster & onboarding hint
    const hasBlockingOverlay =
      hasOpenCard ||
      inspectingProp !== null ||
      discoveryOpen ||
      state.portalModalProp !== null ||
      isTitleVisible ||
      isGameModalOpen;
    const joystickInteractive =
      isInterior && (cachedIsMobile || cachedIsTouch) && !hasBlockingOverlay;
    if (!joystickInteractive) {
      resetJoystick();
    }
    if (joystickRootEl) {
      const nextHidden = !joystickInteractive;
      if (lastJoystickAriaHidden !== nextHidden) {
        lastJoystickAriaHidden = nextHidden;
        joystickRootEl.setAttribute('aria-hidden', nextHidden ? 'true' : 'false');
      }
    }

    if (mobileActionsEl) {
      const nextHidden = !joystickInteractive;
      if (lastMobileActionsAriaHidden !== nextHidden) {
        lastMobileActionsAriaHidden = nextHidden;
        mobileActionsEl.setAttribute('aria-hidden', nextHidden ? 'true' : 'false');
      }
      if (lastMobileHopLang !== state.lang && mobileHopBtn && mobileHopLabelEl) {
        lastMobileHopLang = state.lang;
        mobileHopLabelEl.textContent = labelWithResolver(
          t,
          'game.mobile.hop',
          state.lang,
          '跳躍',
          'Hop',
        );
        mobileHopBtn.setAttribute(
          'aria-label',
          labelWithResolver(
            t,
            'game.mobile.hopAria',
            state.lang,
            '輕躍跳起 (Space)',
            'Hop / Jump (Space)',
          ),
        );
      }
      if (mobileActionBtn && mobileActionIconEl && mobileActionLabelEl) {
        const cabVerb =
          !nearbyJapanProp && state.nearbyProp
            ? getCabinPropCompactVerb(state.nearbyProp, state, state.lang)
            : '';
        const actKey = nearbyJapanProp
          ? `jp:${nearbyJapanProp}|${state.lang}`
          : state.nearbyProp
            ? `cab:${state.nearbyProp}|${cabVerb}|${state.lang}`
            : `idle|${state.lang}`;
        if (lastMobileActionStateKey !== actKey) {
          lastMobileActionStateKey = actKey;
          const isReady = nearbyJapanProp !== null || state.nearbyProp !== null;
          const isJapan = nearbyJapanProp !== null;
          mobileActionBtn.classList.toggle('is-ready', isReady);
          mobileActionBtn.classList.toggle('is-japan', isJapan);
          if (nearbyJapanProp) {
            const verb = getJapanPropActionVerb(nearbyJapanProp, state.lang);
            mobileActionIconEl.innerHTML = getJapanPropActionIcon(nearbyJapanProp);
            mobileActionLabelEl.textContent = verb;
            mobileActionBtn.setAttribute(
              'aria-label',
              zh
                ? JAPAN_PROPS_BY_NAME[nearbyJapanProp].promptZh
                : JAPAN_PROPS_BY_NAME[nearbyJapanProp].promptEn,
            );
          } else if (state.nearbyProp) {
            mobileActionIconEl.innerHTML = SVG_ACT_SPARK;
            mobileActionLabelEl.textContent = cabVerb;
            mobileActionBtn.setAttribute(
              'aria-label',
              getPropPromptLabel(state.nearbyProp, state),
            );
          } else {
            mobileActionIconEl.innerHTML = SVG_ACT_SPARK;
            mobileActionLabelEl.textContent = labelWithResolver(
              t,
              'game.mobile.actIdle',
              state.lang,
              '互動',
              'Act',
            );
            mobileActionBtn.setAttribute(
              'aria-label',
              labelWithResolver(
                t,
                'game.mobile.actAria',
                state.lang,
                '與附近景物互動',
                'Interact with nearby landmark or prop',
              ),
            );
          }
        }
      }
    }

    if (!isInterior || hasBlockingOverlay) {
      dismissInteriorHint();
      if (!isInterior) {
        prevRenderedViewMode = state.viewMode;
      }
    } else {
      if (
        prevRenderedViewMode !== 'interior' &&
        (cachedIsMobile || cachedIsTouch)
      ) {
        showInteriorHintOnce();
      }
      prevRenderedViewMode = state.viewMode;
    }

    lastHudLang = state.lang;

    // Telemetry card mount / fine-grained patch
    if (cardRoot && typeof document !== 'undefined') {
      if (!openArea) {
        if (mountedCard) {
          mountedCard.disposeSwipe();
          mountedCard.rootEl.remove();
          mountedCard = null;
        }
      } else if (!mountedCard || mountedCard.areaId !== openArea) {
        if (mountedCard) {
          mountedCard.disposeSwipe();
          mountedCard.rootEl.remove();
        }
        mountedCard = buildTelemetryCard(openArea, state);
        cardRoot.appendChild(mountedCard.rootEl);
      } else {
        patchTelemetryCard(mountedCard, state);
      }
    }

    // Close-up Prop Inspector Pill
    renderPropInspector(state);

    // Proximity prompt pill (unified Cabin + Japan props)
    renderPrompt(state, nearbyJapanProp, isTitleVisible || isGameModalOpen);

    // Accessible portal modal
    renderPortalModal(state);
  };

  if (typeof window !== 'undefined') {
    clockInterval = window.setInterval(() => updateClockAndDate(), 15_000);
  }

  const unsubscribe = store.subscribe(renderFromStore);
  const unsubscribeGame = gameStore ? gameStore.subscribe(renderFromStore) : null;
  hudMounted = true;
  updateClockAndDate();
  renderFromStore();

  const update = (): void => {
    renderFromStore();
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    unsubscribe();
    unsubscribeGame?.();

    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', onViewportResize);
    }
    if (coarseMq) {
      try {
        coarseMq.removeEventListener('change', onCoarseMqChange);
      } catch {
        // Ignore cleanup failure
      }
      coarseMq = null;
    }

    if (clockInterval !== null && typeof window !== 'undefined') {
      window.clearInterval(clockInterval);
      clockInterval = null;
    }
    if (weatherSyncTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(weatherSyncTimer);
      weatherSyncTimer = null;
    }
    if (toastTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(toastTimer);
      toastTimer = null;
    }
    dismissInteriorHint();
    resetJoystick();
    if (disposeDiscoverySwipe) {
      disposeDiscoverySwipe();
      disposeDiscoverySwipe = null;
    }
    if (disposePassportSwipe) {
      disposePassportSwipe();
      disposePassportSwipe = null;
    }
    if (disposeOmikujiSwipe) {
      disposeOmikujiSwipe();
      disposeOmikujiSwipe = null;
    }
    if (mountedCard) {
      mountedCard.disposeSwipe();
    }
    if (mountedInspector) {
      mountedInspector.disposeSwipe();
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('pointerdown', handleDiscoveryOutsidePointer, true);
      document.removeEventListener('visibilitychange', onJoyVisibilityChange);
      document.body.classList.remove(
        'has-open-card',
        'has-prop-inspector',
        'is-interior-mode',
        'is-mobile-sheet-open',
        'has-title-screen',
        'is-game-modal-open',
      );
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', handleModalKeydown, true);
      window.removeEventListener('keydown', handleDiscoveryKeydown, true);
      window.removeEventListener('keydown', handleGameModalKeydown, true);
      window.removeEventListener('blur', onJoyBlur);
    }

    if (hudTopRoot) hudTopRoot.textContent = '';
    if (hudControlsRoot) {
      hudControlsRoot.classList.remove('is-open');
      hudControlsRoot.textContent = '';
    }
    if (mobileBackdropEl) {
      mobileBackdropEl.remove();
      mobileBackdropEl = null;
    }
    if (joystickRootEl) {
      joystickRootEl.remove();
      joystickRootEl = null;
      joystickEl = null;
      joystickKnobEl = null;
    }
    if (mobileActionsEl) {
      mobileActionsEl.remove();
      mobileActionsEl = null;
      mobileHopBtn = null;
      mobileActionBtn = null;
    }
    if (interiorHintEl) {
      interiorHintEl.remove();
      interiorHintEl = null;
    }
    if (titleOverlayEl) {
      titleOverlayEl.remove();
      titleOverlayEl = null;
    }
    if (questPillBtn) {
      questPillBtn.remove();
      questPillBtn = null;
    }
    if (passportRootEl) {
      passportRootEl.remove();
      passportRootEl = null;
      passportModalEl = null;
    }
    if (omikujiRootEl) {
      omikujiRootEl.remove();
      omikujiRootEl = null;
      omikujiModalEl = null;
    }
    if (gameToastEl) {
      gameToastEl.remove();
      gameToastEl = null;
    }
    if (delightRootEl) {
      delightRootEl.remove();
      delightRootEl = null;
    }
    if (toastEl) {
      toastEl.remove();
      toastEl = null;
      toastTextEl = null;
    }
    if (inspectorRootEl) {
      inspectorRootEl.classList.remove('is-open');
      if (createdInspectorRoot) {
        inspectorRootEl.remove();
      } else {
        inspectorRootEl.textContent = '';
      }
      inspectorRootEl = null;
    }
    if (wasdHintEl) {
      wasdHintEl.remove();
      wasdHintEl = null;
    }
    if (cardRoot) cardRoot.textContent = '';
    if (promptRoot) promptRoot.textContent = '';
    if (portalModalRoot) {
      portalModalRoot.classList.remove('is-open');
      portalModalRoot.textContent = '';
    }

    mountedCard = null;
    mountedInspector = null;
    openModalProp = null;
    previousFocusEl = null;
  };

  return {
    update,
    dispose,
  };
}
