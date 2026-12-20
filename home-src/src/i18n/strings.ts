import type { AudioState, LangCode, QualityTier, SeasonIndex, WeatherSnapshot } from '../types/world';

export type TimeStopKey = 'midnight' | 'dawn' | 'noon' | 'golden' | 'night';
export type TimePresetKey = 'dawn' | 'noon' | 'golden' | 'night';

export interface TimePreset {
  readonly key: TimePresetKey;
  readonly phase: number;
}

export const TIME_PRESETS: readonly TimePreset[] = [
  { key: 'dawn', phase: 0.22 },
  { key: 'noon', phase: 0.5 },
  { key: 'golden', phase: 0.76 },
  { key: 'night', phase: 0.86 },
] as const;

export interface HudStrings {
  readonly brandSub: string;
  readonly seasons: Record<SeasonIndex, string>;
  readonly seasonFull: Record<SeasonIndex, string>;
  readonly timeStops: Record<TimeStopKey, string>;
  readonly quality: Record<QualityTier, string>;
  readonly audio: Record<AudioState, string>;
  readonly weatherSync: string;
  readonly weatherFallback: string;
  readonly portal: {
    readonly replayMechanic: string;
    readonly backToOverview: string;
    readonly close: string;
    readonly dragToClose: string;
  };
  readonly aria: {
    readonly topBar: string;
    readonly brandHome: string;
    readonly chapterRail: string;
    readonly atmosphereBar: string;
    readonly atmosphereToggle: string;
    readonly timeSlider: string;
    readonly qualityToggle: string;
    readonly audioToggle: string;
    readonly langToggle: string;
    readonly weatherToggle: string;
    readonly portalRegion: string;
    readonly announceStation: (index: number, title: string) => string;
  };
}

export const STRINGS: Record<LangCode, HudStrings> = {
  zh: {
    brandSub: '微縮主嶼',
    seasons: { 0: '春', 1: '夏', 2: '秋', 3: '冬' },
    seasonFull: { 0: '春季', 1: '夏季', 2: '秋季', 3: '冬季' },
    timeStops: {
      midnight: '宵',
      dawn: '晨',
      noon: '晝',
      golden: '昏',
      night: '夜',
    },
    quality: {
      eco: '流暢',
      ultra: '精細',
    },
    audio: {
      idle: '音效',
      on: '音效開',
      muted: '靜音',
      interrupted: '輕觸恢復',
    },
    weatherSync: '實時天氣',
    weatherFallback: '香港實時',
    portal: {
      replayMechanic: '重播機關',
      backToOverview: '返回總覽',
      close: '關閉',
      dragToClose: '向下滑動關閉面板',
    },
    aria: {
      topBar: '主嶼頂部控制列',
      brandHome: '返回 ChillPark 全島總覽',
      chapterRail: '海島地標章節導覽',
      atmosphereBar: '四季與日夜氣候控制',
      atmosphereToggle: '展開或收合氣候控制',
      timeSlider: '調整日夜光影時刻',
      qualityToggle: '切換畫質模式（流暢或精細）',
      audioToggle: '切換海島環境音效',
      langToggle: '切換介面語言（繁體中文或英文）',
      weatherToggle: '切換香港實時天氣同步',
      portalRegion: '地標詳情面板',
      announceStation: (index, title) =>
        index === 0 ? '已返回全島總覽' : `已聚焦第 ${index} 站：${title}`,
    },
  },
  en: {
    brandSub: 'Island HQ',
    seasons: { 0: 'Spr', 1: 'Sum', 2: 'Aut', 3: 'Win' },
    seasonFull: { 0: 'Spring', 1: 'Summer', 2: 'Autumn', 3: 'Winter' },
    timeStops: {
      midnight: 'Late',
      dawn: 'Dawn',
      noon: 'Noon',
      golden: 'Dusk',
      night: 'Night',
    },
    quality: {
      eco: 'Eco',
      ultra: 'Ultra',
    },
    audio: {
      idle: 'Sound',
      on: 'Sound',
      muted: 'Muted',
      interrupted: 'Tap Audio',
    },
    weatherSync: 'Live Weather',
    weatherFallback: 'HK Live',
    portal: {
      replayMechanic: 'Replay Mechanic',
      backToOverview: 'Back to Overview',
      close: 'Close',
      dragToClose: 'Swipe down to close panel',
    },
    aria: {
      topBar: 'Island control bar',
      brandHome: 'Return to ChillPark Island Overview',
      chapterRail: 'Island landmark chapters',
      atmosphereBar: 'Season and diurnal atmosphere controls',
      atmosphereToggle: 'Toggle atmosphere controls',
      timeSlider: 'Adjust day and night light phase',
      qualityToggle: 'Toggle quality tier between Eco and Ultra',
      audioToggle: 'Toggle ambient island audio',
      langToggle: 'Switch interface language between Traditional Chinese and English',
      weatherToggle: 'Toggle live Hong Kong weather sync',
      portalRegion: 'Landmark portal panel',
      announceStation: (index, title) =>
        index === 0 ? 'Returned to Island Overview' : `Focused station ${index}: ${title}`,
    },
  },
};

export function getStrings(lang: LangCode): HudStrings {
  return STRINGS[lang];
}

export function getTimeStopKey(timePhase: number): TimeStopKey {
  const p = ((timePhase % 1) + 1) % 1;
  if (p >= 0.16 && p < 0.34) return 'dawn';
  if (p >= 0.34 && p < 0.67) return 'noon';
  if (p >= 0.67 && p < 0.81) return 'golden';
  if (p >= 0.81 && p < 0.94) return 'night';
  return 'midnight';
}

export function getThemeColorForTimePhase(timePhase: number): string {
  const p = ((timePhase % 1) + 1) % 1;
  if (p >= 0.32 && p <= 0.68) return '#8fa8be';
  if ((p >= 0.18 && p < 0.32) || (p > 0.68 && p <= 0.84)) return '#1b2636';
  return '#0c1118';
}

export function formatStationCode(index: number): string {
  const clamped = Math.max(0, Math.min(99, Math.trunc(index)));
  return clamped < 10 ? `0${clamped}` : String(clamped);
}

export function formatTimePhaseClock(timePhase: number): string {
  const p = ((timePhase % 1) + 1) % 1;
  const totalMinutes = Math.round(p * 1440) % 1440;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const hh = hours < 10 ? `0${hours}` : String(hours);
  const mm = minutes < 10 ? `0${minutes}` : String(minutes);
  return `${hh}:${mm}`;
}

export function formatWeatherPill(weather: WeatherSnapshot, lang: LangCode): string {
  const label = lang === 'zh' ? weather.labelZh : weather.labelEn;
  const fallback = STRINGS[lang].weatherFallback;
  const text = label || fallback;
  if (weather.tempC !== null && Number.isFinite(weather.tempC)) {
    return `${Math.round(weather.tempC)}° ${text}`;
  }
  return text;
}

export function stripTrailingArrow(text: string): string {
  return text.replace(/\s*[↗→]\s*$/u, '').trim();
}
