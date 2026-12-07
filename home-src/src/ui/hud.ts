import {
  CABIN_AREAS_BY_ID,
  CABIN_PROPS_BY_NAME,
  type AreaId,
  type CabinAreaSpec,
  type PortalLinkSpec,
  type PropNodeName,
} from '../scene/cabinContract';
import {
  SEASON_ORDER,
  type CabinState,
  type CabinStore,
  type Lang,
  type SeasonName,
  type ViewMode,
} from '../state/cabinStore';
import { mapWmoWeatherCode, type WeatherIconKey } from '../state/weatherSync';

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
}

export interface CabinHud {
  update(): void;
  dispose(): void;
}

export interface CabinHudOptions {
  t?: (key: string, lang: Lang) => string;
}

type MoodKind = 'happy' | 'neutral' | 'alert';

const METER_DOT_COUNT = 14;
const TEMP_METER_MIN = 8;
const TEMP_METER_MAX = 34;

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

function formatHKDate(now: Date): string {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Hong_Kong',
    }).formatToParts(now);
    const day = parts.find((p) => p.type === 'day')?.value ?? '';
    const month = parts.find((p) => p.type === 'month')?.value ?? '';
    const year = parts.find((p) => p.type === 'year')?.value ?? '';
    if (day && month && year) {
      return `${day} ${month} ${year}`;
    }
  } catch {
    // Fallback to local clock formatting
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

function formatHKClock(now: Date): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Hong_Kong',
    }).format(now);
  } catch {
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  }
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
// Minimalist Inline SVG Icons (crisp 1.75 stroke, zero external asset deps)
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

const SVG_ENTER_ROOM =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5M15 12H3"/></svg>';

const SVG_FLAME =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8c.5 3.4 4.8 5.2 4.8 10A4.8 4.8 0 1 1 7.2 12.8c0-2.1 1-3.8 2.4-5.2-.1 1.6.7 2.6 1.7 3 .2-2.2 0-5.1.7-7.8Z"/></svg>';

const SVG_DISC =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/></svg>';

const SVG_LAMP =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3Z"/></svg>';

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
  const zh = state.lang === 'zh';
  switch (propName) {
    case 'Prop_Front_Door':
      return state.frontDoorOpen
        ? zh
          ? '關上正門'
          : 'Close Front Door'
        : zh
          ? '推開正門'
          : 'Open Front Door';
    case 'Prop_Patio_Door':
      return state.patioDoorOpen
        ? zh
          ? '關上露台玻璃門'
          : 'Close Patio Door'
        : zh
          ? '拉開露台玻璃門'
          : 'Open Patio Door';
    case 'Prop_Fireplace':
      return state.fireplaceOn
        ? zh
          ? '熄滅壁爐'
          : 'Extinguish Fireplace'
        : zh
          ? '點燃壁爐'
          : 'Ignite Fireplace';
    case 'Prop_Main_Dimmer': {
      const pct = Math.round(state.mainLightDimmer * 100);
      return zh ? `切換暖光亮度（${pct}%）` : `Cycle Main Dimmer (${pct}%)`;
    }
    case 'Prop_Vinyl_Player':
      return state.vinylPlaying
        ? zh
          ? '暫停黑膠音效'
          : 'Pause Vinyl Soundscape'
        : zh
          ? '播放黑膠音效'
          : 'Play Vinyl Soundscape';
    case 'Prop_Study_PC':
      return zh ? '打開書房工作站' : 'Open Study Portals';
    case 'Prop_Desk_Lamp':
      return state.deskLampOn
        ? zh
          ? '關上書檯燈'
          : 'Turn Off Desk Lamp'
        : zh
          ? '開啟書檯燈'
          : 'Turn On Desk Lamp';
    case 'Prop_Loft_Blinds':
      return state.loftBlindsOpen > 0.2
        ? zh
          ? '拉下閣樓百葉簾'
          : 'Close Loft Blinds'
        : zh
          ? '展開閣樓百葉簾'
          : 'Open Loft Blinds';
    case 'Prop_Bedside_Lamp':
      return state.bedsideLampOn
        ? zh
          ? '關上床頭燈'
          : 'Turn Off Bedside Lamp'
        : zh
          ? '開啟床頭燈'
          : 'Turn On Bedside Lamp';
    case 'Prop_Pill_Box':
      return zh ? '打開食藥提醒' : 'Open PillsReminder';
    case 'Prop_Dumbbells':
      return zh ? '打開健身訓練' : 'Open Workout Tracker';
    case 'Prop_Garden_Lights':
      return state.gardenLightsOn
        ? zh
          ? '關上庭園矮燈'
          : 'Turn Off Garden Uplights'
        : zh
          ? '點亮庭園矮燈'
          : 'Turn On Garden Uplights';
    case 'Prop_Weather_Station':
      return zh ? '查看香港即時天氣' : 'Inspect Live HK Weather';
  }
}

// ---------------------------------------------------------------------------
// Telemetry Card Sub-Controller (Fine-Grained DOM Patching, Zero Flicker)
// ---------------------------------------------------------------------------

interface MountedCardRefs {
  areaId: AreaId;
  rootEl: HTMLElement;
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
  portalLinks: Array<{ el: HTMLAnchorElement; labelSpan: HTMLSpanElement; portal: PortalLinkSpec }>;
  ctaBtn: HTMLButtonElement;
  ctaLabelSpan: HTMLSpanElement;
  lastTempMood: MoodKind | null;
  lastHumMood: MoodKind | null;
  lastTempCount: number;
  lastHumCount: number;
}

export function createCabinHud(
  store: CabinStore,
  callbacks: HudCallbacks,
  options?: CabinHudOptions,
): CabinHud {
  const t = options?.t;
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

  let disposed = false;
  let drawerOpen = false;
  let isDraggingSeasonSlider = false;
  let weatherSyncFeedbackUntil = 0;
  let weatherSyncTimer: number | null = null;
  let clockInterval: number | null = null;
  let lastWeatherIconKey: WeatherIconKey | null = null;
  let lastHudLang: Lang | null = null;
  let lastTimeOfDayRendered: CabinState['timeOfDay'] | null = null;
  let lastAudioRendered: boolean | null = null;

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
  let langToggleBtn: HTMLButtonElement | null = null;
  let langZhSpan: HTMLSpanElement | null = null;
  let langEnSpan: HTMLSpanElement | null = null;
  let drawerToggleBtn: HTMLButtonElement | null = null;

  const setDrawerOpen = (next: boolean): void => {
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
      langToggleBtn,
      drawerToggleBtn,
    );

    pillBar.append(statusGroup, divMid, viewModeControlEl, divRight, utilityGroup);
    hudTopRoot.appendChild(pillBar);
  }

  // =========================================================================
  // 2. SEASON & ROOM CONTROL DOCK (#hud-controls) + DESKTOP WASD HINT
  // =========================================================================

  let seasonBarEl: HTMLDivElement | null = null;
  let seasonPillsWrapEl: HTMLDivElement | null = null;
  const seasonBtns = new Map<
    SeasonName,
    { btn: HTMLButtonElement; labelEl: HTMLSpanElement }
  >();
  let seasonSliderEl: HTMLInputElement | null = null;
  let roomPillsWrapEl: HTMLDivElement | null = null;
  const roomBtns = new Map<AreaId | 'exterior', HTMLButtonElement>();
  let wasdHintEl: HTMLDivElement | null = null;
  let wasdMoveEl: HTMLSpanElement | null = null;
  let wasdLookEl: HTMLSpanElement | null = null;
  let wasdInteractEl: HTMLSpanElement | null = null;
  let wasdExitEl: HTMLSpanElement | null = null;

  if (hudControlsRoot && typeof document !== 'undefined') {
    hudControlsRoot.textContent = '';

    seasonBarEl = document.createElement('div');
    seasonBarEl.className = 'hud-season-bar';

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

    seasonBarEl.append(seasonPillsWrapEl, sliderWrap, dockDivider, roomPillsWrapEl);
    hudControlsRoot.appendChild(seasonBarEl);

    // Mount desktop GTA keyboard hint on #cabin-main (not inside transformed #hud-controls)
    // so `position: fixed; left: 16px; bottom: 16px` anchors to the viewport bottom-left.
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

    // Prevent frame-0 (0, 0) flash on desktop before hotspots.ts anchors it
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      section.style.left = `${Math.max(20, window.innerWidth - 360)}px`;
      section.style.top = '88px';
    }

    const handle = document.createElement('div');
    handle.className = 'telemetry-card__sheet-handle';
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

    // Optional range control row (Living: Dimmer; Loft: Motorized Blinds)
    let sliderInput: HTMLInputElement | null = null;
    let sliderLabelEl: HTMLSpanElement | null = null;
    let sliderPctEl: HTMLSpanElement | null = null;
    let sliderProp: 'Prop_Main_Dimmer' | 'Prop_Loft_Blinds' | null = null;
    let sliderRowEl: HTMLDivElement | null = null;

    const refs: MountedCardRefs = {
      areaId,
      rootEl: section,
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
      portalLinks: [],
      ctaBtn: document.createElement('button'),
      ctaLabelSpan: document.createElement('span'),
      lastTempMood: null,
      lastHumMood: null,
      lastTempCount: -1,
      lastHumCount: -1,
    };

    if (areaId === 'living' || areaId === 'loft') {
      sliderProp = areaId === 'living' ? 'Prop_Main_Dimmer' : 'Prop_Loft_Blinds';
      sliderRowEl = document.createElement('div');
      sliderRowEl.className = 'telemetry-row telemetry-row--slider';

      const sliderHead = document.createElement('div');
      sliderHead.style.display = 'flex';
      sliderHead.style.alignItems = 'center';
      sliderHead.style.justifyContent = 'space-between';
      sliderHead.style.gap = '8px';
      sliderHead.style.marginBottom = '6px';
      sliderHead.style.fontSize = 'var(--text-xs)';

      sliderLabelEl = document.createElement('span');
      sliderLabelEl.style.color = 'var(--text-secondary)';
      sliderLabelEl.style.fontWeight = '500';

      sliderPctEl = document.createElement('span');
      sliderPctEl.className = 'tabular-nums';
      sliderPctEl.style.fontWeight = '600';
      sliderPctEl.style.color =
        areaId === 'living' ? 'var(--color-amber-300)' : 'var(--color-cyan-300)';

      sliderHead.append(sliderLabelEl, sliderPctEl);

      sliderInput = document.createElement('input');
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

      const propTarget = sliderProp;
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
        if (!sliderInput) return;
        const pct = clamp(Number(sliderInput.value), 0, 100);
        if (sliderPctEl) sliderPctEl.textContent = `${Math.round(pct)}%`;
        callbacks.onSetPropValue(propTarget, pct / 100);
      });
      sliderInput.addEventListener('change', () => {
        refs.isDraggingSlider = false;
        if (!sliderInput) return;
        const pct = clamp(Number(sliderInput.value), 0, 100);
        callbacks.onSetPropValue(propTarget, pct / 100);
      });

      sliderRowEl.append(sliderHead, sliderInput);
      refs.sliderInput = sliderInput;
      refs.sliderLabelEl = sliderLabelEl;
      refs.sliderPctEl = sliderPctEl;
      refs.sliderProp = sliderProp;
    }

    // Area-specific Interactive Controls + Ecosystem Portal Links + Primary CTA
    const actions = document.createElement('div');
    actions.className = 'telemetry-card__actions';

    if (areaId === 'living') {
      actions.append(
        createToggleBtn(
          'fireplace',
          SVG_FLAME,
          () => callbacks.onTriggerProp('Prop_Fireplace'),
          refs.toggleButtons,
        ),
        createToggleBtn(
          'vinyl',
          SVG_DISC,
          () => callbacks.onTriggerProp('Prop_Vinyl_Player'),
          refs.toggleButtons,
        ),
      );
    } else if (areaId === 'study') {
      actions.append(
        createToggleBtn(
          'desk-lamp',
          SVG_LAMP,
          () => callbacks.onTriggerProp('Prop_Desk_Lamp'),
          refs.toggleButtons,
        ),
      );
      for (const portal of CABIN_PROPS_BY_NAME.Prop_Study_PC.portals) {
        const link = createPortalLink(portal);
        refs.portalLinks.push(link);
        actions.appendChild(link.el);
      }
    } else if (areaId === 'loft') {
      actions.append(
        createToggleBtn(
          'bedside-lamp',
          SVG_LAMP,
          () => callbacks.onTriggerProp('Prop_Bedside_Lamp'),
          refs.toggleButtons,
        ),
        createToggleBtn(
          'pill-status',
          SVG_PILL,
          () =>
            callbacks.onSetPropValue(
              'Prop_Pill_Box',
              !store.getState().pillTakenToday,
            ),
          refs.toggleButtons,
        ),
      );
      for (const portal of CABIN_PROPS_BY_NAME.Prop_Pill_Box.portals) {
        const link = createPortalLink(portal);
        refs.portalLinks.push(link);
        actions.appendChild(link.el);
      }
    } else if (areaId === 'wellness') {
      actions.append(
        createToggleBtn(
          'workout-log',
          SVG_DUMBBELL,
          () =>
            callbacks.onSetPropValue(
              'Prop_Dumbbells',
              !store.getState().workoutSessionLogged,
            ),
          refs.toggleButtons,
        ),
      );
      for (const portal of CABIN_PROPS_BY_NAME.Prop_Dumbbells.portals) {
        const link = createPortalLink(portal);
        refs.portalLinks.push(link);
        actions.appendChild(link.el);
      }
    } else if (areaId === 'deck') {
      actions.append(
        createToggleBtn(
          'patio-door',
          SVG_DOOR,
          () => callbacks.onTriggerProp('Prop_Patio_Door'),
          refs.toggleButtons,
        ),
        createToggleBtn(
          'garden-lights',
          SVG_SPARKLES,
          () => callbacks.onTriggerProp('Prop_Garden_Lights'),
          refs.toggleButtons,
        ),
        createToggleBtn(
          'sync-weather',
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
          refs.toggleButtons,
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

    patchTelemetryCard(refs, state);
    return refs;
  };

  const setBtnState = (
    btn: HTMLButtonElement | undefined,
    text: string,
    active: boolean,
  ): void => {
    if (!btn) return;
    const labelSpan = btn.querySelector<HTMLSpanElement>('[data-role="btn-text"]');
    if (labelSpan && labelSpan.textContent !== text) {
      labelSpan.textContent = text;
    }
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  };

  const patchTelemetryCard = (card: MountedCardRefs, state: CabinState): void => {
    const { areaId } = card;
    const spec = CABIN_AREAS_BY_ID[areaId];
    const live = state.areas[areaId];
    const zh = state.lang === 'zh';

    // Header subtitle + live status badge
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

    const tempFormatted = `${live.tempC.toFixed(1)}°C`;
    const statusRaw = zh ? live.statusTextZh : live.statusTextEn;
    const badgeShort = statusRaw.split(' · ')[0] ?? statusRaw;
    const badgeText = `${badgeShort} · ${Math.round(live.tempC)}°C`;
    if (card.statusBadgeEl.textContent !== badgeText) {
      card.statusBadgeEl.textContent = badgeText;
    }

    const warmHighlight =
      (areaId === 'living' && state.fireplaceOn) ||
      (areaId === 'deck' && state.gardenLightsOn) ||
      (areaId === 'loft' && state.bedsideLampOn) ||
      (areaId === 'study' && state.deskLampOn);
    card.statusBadgeEl.style.background = warmHighlight
      ? 'rgba(245, 158, 11, 0.14)'
      : 'rgba(45, 212, 191, 0.12)';
    card.statusBadgeEl.style.border = warmHighlight
      ? '1px solid rgba(245, 158, 11, 0.30)'
      : '1px solid rgba(45, 212, 191, 0.28)';
    card.statusBadgeEl.style.color = warmHighlight
      ? 'var(--color-amber-300)'
      : 'var(--color-cyan-300)';

    card.closeBtn.setAttribute('aria-label', zh ? '關閉資訊卡' : 'Close card');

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
      const sliderTitle = isDimmer
        ? zh
          ? '室內暖光調光'
          : 'Warm Lights Dimmer'
        : zh
          ? '電動雪松百葉簾'
          : 'Motorized Blinds';
      if (card.sliderLabelEl.textContent !== sliderTitle) {
        card.sliderLabelEl.textContent = sliderTitle;
        card.sliderInput.setAttribute('aria-label', sliderTitle);
      }
      const pct = Math.round(
        (isDimmer ? state.mainLightDimmer : state.loftBlindsOpen) * 100,
      );
      if (!card.isDraggingSlider) {
        if (card.sliderInput.value !== String(pct)) {
          card.sliderInput.value = String(pct);
        }
        card.sliderPctEl.textContent = `${pct}%`;
      }
    }

    // Area-specific toggles
    if (areaId === 'living') {
      setBtnState(
        card.toggleButtons.get('fireplace'),
        state.fireplaceOn
          ? zh
            ? '熄滅壁爐'
            : 'Extinguish Hearth'
          : zh
            ? '點燃壁爐'
            : 'Ignite Hearth',
        state.fireplaceOn,
      );
      setBtnState(
        card.toggleButtons.get('vinyl'),
        state.vinylPlaying
          ? zh
            ? '黑膠播放中'
            : 'Vinyl Playing'
          : zh
            ? '黑膠音效'
            : 'Vinyl Soundscape',
        state.vinylPlaying,
      );
    } else if (areaId === 'study') {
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
    } else if (areaId === 'wellness') {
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
      const recentlySynced = Date.now() < weatherSyncFeedbackUntil;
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
    for (const item of card.portalLinks) {
      const label = zh ? item.portal.labelZh : item.portal.labelEn;
      if (item.labelSpan.textContent !== label) {
        item.labelSpan.textContent = label;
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
  };

  // =========================================================================
  // 4. GTA PROXIMITY INTERACTION PROMPT (#prompt-root)
  // =========================================================================

  let promptBtnEl: HTMLButtonElement | null = null;
  let promptKeyEl: HTMLSpanElement | null = null;
  let promptTextEl: HTMLSpanElement | null = null;
  let activePromptProp: PropNodeName | null = null;

  const renderPrompt = (state: CabinState): void => {
    if (!promptRoot || typeof document === 'undefined') return;

    const shouldHideForMobileSheet =
      state.openCardAreaId !== null && isMobileViewport();
    const targetProp =
      state.portalModalProp === null && !shouldHideForMobileSheet
        ? state.nearbyProp
        : null;

    if (!targetProp) {
      if (promptBtnEl) {
        promptBtnEl.remove();
        promptBtnEl = null;
        promptKeyEl = null;
        promptTextEl = null;
      }
      activePromptProp = null;
      return;
    }

    if (!promptBtnEl) {
      promptBtnEl = document.createElement('button');
      promptBtnEl.type = 'button';
      promptBtnEl.className = 'prompt-pill';
      promptBtnEl.addEventListener('click', () => {
        if (activePromptProp) {
          callbacks.onTriggerProp(activePromptProp);
        }
      });

      promptKeyEl = document.createElement('span');
      promptKeyEl.className = 'prompt-pill__key';
      promptKeyEl.setAttribute('aria-hidden', 'true');

      promptTextEl = document.createElement('span');
      promptTextEl.className = 'prompt-pill__text';

      promptBtnEl.append(promptKeyEl, promptTextEl);
      promptRoot.appendChild(promptBtnEl);
    }

    activePromptProp = targetProp;
    const keyLabel = isTouchDevice()
      ? state.lang === 'zh'
        ? '點擊'
        : 'Tap'
      : 'E';
    const textLabel = getPropPromptLabel(targetProp, state);

    if (promptKeyEl && promptKeyEl.textContent !== keyLabel) {
      promptKeyEl.textContent = keyLabel;
    }
    if (promptTextEl && promptTextEl.textContent !== textLabel) {
      promptTextEl.textContent = textLabel;
    }
    promptBtnEl.setAttribute('aria-label', `[${keyLabel}] ${textLabel}`);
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

    // If already mounted for same prop & language, patch dynamic toggle state only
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
    title.textContent = zh ? propSpec.labelZh : propSpec.labelEn;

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

  const updateClockAndDate = (): void => {
    const now = new Date();
    if (dateTextEl) {
      const nextDate = formatHKDate(now);
      if (dateTextEl.textContent !== nextDate) {
        dateTextEl.textContent = nextDate;
      }
    }
    if (clockTextEl) {
      const nextClock = formatHKClock(now);
      if (clockTextEl.textContent !== nextClock) {
        clockTextEl.textContent = nextClock;
      }
    }
  };

  const renderFromStore = (): void => {
    if (disposed) return;
    const state = store.getState();
    const zh = state.lang === 'zh';

    // Sync root CSS tokens & accessibility document attributes
    if (typeof document !== 'undefined') {
      const rootEl = document.documentElement;
      if (rootEl.dataset.season !== state.season) {
        rootEl.dataset.season = state.season;
      }
      if (rootEl.dataset.time !== state.timeOfDay) {
        rootEl.dataset.time = state.timeOfDay;
      }
      if (rootEl.dataset.lang !== state.lang) {
        rootEl.dataset.lang = state.lang;
      }
      const nextHtmlLang = zh ? 'zh-Hant-HK' : 'en';
      if (rootEl.lang !== nextHtmlLang) {
        rootEl.lang = nextHtmlLang;
      }
      document.body.classList.toggle(
        'has-open-card',
        state.openCardAreaId !== null,
      );
    }

    // Top bar: weather snapshot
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

    // Top bar: view mode buttons
    const langChanged = state.lang !== lastHudLang;
    for (const [mode, btn] of viewModeBtns) {
      const active = state.viewMode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (langChanged) {
        btn.textContent = getViewModeLabel(mode, state.lang, t);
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

    // Season & Room Control Dock
    for (const [season, entry] of seasonBtns) {
      const active = state.season === season;
      entry.btn.classList.toggle('is-active', active);
      entry.btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (langChanged) {
        entry.labelEl.textContent = getSeasonLabel(season, state.lang, t);
      }
    }

    if (seasonSliderEl && !isDraggingSeasonSlider) {
      const clampedVal = clamp(state.seasonValue, 0, 3.99);
      const valStr = clampedVal.toFixed(2);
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

    const activeRoom = state.openCardAreaId ?? state.activeAreaId;
    const isExteriorActive =
      state.viewMode !== 'interior' && activeRoom === null;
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

    // Desktop interior GTA keyboard hint
    if (wasdHintEl) {
      const showHint = state.viewMode === 'interior';
      wasdHintEl.classList.toggle('is-visible', showHint);
      wasdHintEl.setAttribute('aria-hidden', showHint ? 'false' : 'true');
      wasdHintEl.style.pointerEvents = showHint ? 'auto' : 'none';
      if (langChanged) {
        if (wasdMoveEl) wasdMoveEl.textContent = zh ? '移動' : 'Move';
        if (wasdLookEl) wasdLookEl.textContent = zh ? '環視' : 'Look';
        if (wasdInteractEl) wasdInteractEl.textContent = zh ? '互動' : 'Interact';
        if (wasdExitEl) wasdExitEl.textContent = zh ? '返回' : 'Exit';
      }
    }

    if (langChanged) {
      viewModeControlEl?.setAttribute('aria-label', zh ? '視角模式' : 'View Mode');
      seasonPillsWrapEl?.setAttribute('aria-label', zh ? '四季切換' : 'Seasons');
      roomPillsWrapEl?.setAttribute('aria-label', zh ? '快速跳轉房間' : 'Cabin Areas');
    }

    lastHudLang = state.lang;

    // Telemetry card mount / fine-grained patch
    if (cardRoot && typeof document !== 'undefined') {
      const openArea = state.openCardAreaId;
      if (!openArea) {
        if (mountedCard) {
          mountedCard.rootEl.remove();
          mountedCard = null;
        }
      } else if (!mountedCard || mountedCard.areaId !== openArea) {
        if (mountedCard) {
          mountedCard.rootEl.remove();
        }
        mountedCard = buildTelemetryCard(openArea, state);
        cardRoot.appendChild(mountedCard.rootEl);
      } else {
        patchTelemetryCard(mountedCard, state);
      }
    }

    // Proximity prompt pill
    renderPrompt(state);

    // Accessible portal modal
    renderPortalModal(state);
  };

  // Start lightweight 15s clock updater
  if (typeof window !== 'undefined') {
    clockInterval = window.setInterval(updateClockAndDate, 15_000);
  }

  const unsubscribe = store.subscribe(renderFromStore);
  updateClockAndDate();
  renderFromStore();

  const update = (): void => {
    renderFromStore();
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    unsubscribe();

    if (clockInterval !== null && typeof window !== 'undefined') {
      window.clearInterval(clockInterval);
      clockInterval = null;
    }
    if (weatherSyncTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(weatherSyncTimer);
      weatherSyncTimer = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', handleModalKeydown, true);
    }
    if (typeof document !== 'undefined') {
      document.body.classList.remove('has-open-card');
    }

    if (hudTopRoot) hudTopRoot.textContent = '';
    if (hudControlsRoot) {
      hudControlsRoot.classList.remove('is-open');
      hudControlsRoot.textContent = '';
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
    openModalProp = null;
    previousFocusEl = null;
  };

  return {
    update,
    dispose,
  };
}
