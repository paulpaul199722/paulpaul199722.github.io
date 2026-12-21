import type {
  AudioState,
  FilmGrade,
  LangCode,
  QualityTier,
  SeasonIndex,
  WeatherSnapshot,
} from '../types/world';

export interface ShortcutRow {
  readonly key: string;
  readonly label: string;
}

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
  readonly codexBtn: string;
  readonly toolsBtn: string;
  readonly cutawayLabel: string;
  readonly cutawayOn: string;
  readonly cutawayOff: string;
  readonly cinemaTourLabel: string;
  readonly cinemaTourActiveBanner: string;
  readonly postcardLabel: string;
  readonly postcardSaving: string;
  readonly postcardSaved: string;
  readonly postcardFailed: string;
  readonly codexTitle: string;
  readonly codexSubtitle: string;
  readonly codexDiscovered: string;
  readonly codexUndiscovered: string;
  readonly codexInspect: string;
  readonly codexJumpLandmark: string;
  readonly codexCutawayHint: string;
  readonly codexNewToast: string;
  readonly codexAllUnlockedToast: string;
  readonly codexReplayFireworks: string;
  readonly codexReset: string;
  readonly codexResetConfirm: string;
  readonly closeLabel: string;
  readonly microHqTitle: string;
  readonly microJpTitle: string;
  readonly microIeltsTitle: string;
  readonly microOtpTitle: string;
  readonly microWorkoutTitle: string;
  readonly microPillsTitle: string;
  readonly blueprintLabel: string;
  readonly blueprintOn: string;
  readonly blueprintOff: string;
  readonly zenLabel: string;
  readonly zenRestoreLabel: string;
  readonly hoverLandmarkHint: string;
  readonly hoverCodexHint: string;
  readonly vesselFerryName: string;
  readonly vesselFerryHint: string;
  readonly vesselFerryToast: string;
  readonly vesselJunkName: string;
  readonly vesselJunkHint: string;
  readonly vesselJunkToast: string;
  readonly vesselSailName: string;
  readonly vesselSailHint: string;
  readonly vesselSailToast: string;
  readonly lanternsLabel: string;
  readonly lanternsToast: string;
  readonly filmLabel: string;
  readonly filmGrades: Record<FilmGrade, string>;
  readonly shortcutsTitle: string;
  readonly shortcutsSubtitle: string;
  readonly shortcutsRows: readonly ShortcutRow[];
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
    codexBtn: '圖鑑',
    toolsBtn: '工具',
    cutawayLabel: '建築剖面',
    cutawayOn: '已開',
    cutawayOff: '關閉',
    cinemaTourLabel: '電影巡航',
    cinemaTourActiveBanner: '巡航中 · 點擊任意處結束',
    postcardLabel: '明信片',
    postcardSaving: '正在製作明信片',
    postcardSaved: '已儲存海島明信片',
    postcardFailed: '明信片製作失敗',
    codexTitle: '島嶼探索圖鑑',
    codexSubtitle: '探索散落海島內外的十六件微縮藏品',
    codexDiscovered: '已發現',
    codexUndiscovered: '未發現',
    codexInspect: '檢視藏品',
    codexJumpLandmark: '前往地標',
    codexCutawayHint: '需開啟剖面',
    codexNewToast: '發現藏品',
    codexAllUnlockedToast: '十六件藏品全數解鎖 · 煙花慶典展開',
    codexReplayFireworks: '重播煙花慶典',
    codexReset: '重置進度',
    codexResetConfirm: '再按確認重置',
    closeLabel: '關閉',
    microHqTitle: '黑膠氛圍唱盤',
    microJpTitle: '湯屋御神籤',
    microIeltsTitle: '每日 Band 8 詞卡',
    microOtpTitle: '1A 筆試快答',
    microWorkoutTitle: '60 秒伸展計時',
    microPillsTitle: '4-4-6 靜心呼吸',
    blueprintLabel: '建築藍圖',
    blueprintOn: '已開',
    blueprintOff: '關閉',
    zenLabel: '純淨畫幅',
    zenRestoreLabel: '顯示介面',
    hoverLandmarkHint: '點擊聚焦',
    hoverCodexHint: '探索藏品',
    vesselFerryName: '天星小輪',
    vesselFerryHint: '鳴笛致意',
    vesselFerryToast: '天星小輪 · 橫渡維港',
    vesselJunkName: '赤帆古帆船',
    vesselJunkHint: '鳴鐘致意',
    vesselJunkToast: '赤帆古帆船 · 巡航外灣',
    vesselSailName: '海灣帆船',
    vesselSailHint: '揚帆致意',
    vesselSailToast: '海灣帆船 · 乘風破浪',
    lanternsLabel: '天燈祈願',
    lanternsToast: '天燈冉冉升空 · 祈願平安',
    filmLabel: '膠片色調',
    filmGrades: {
      classic: '標準底片',
      noir: '青金夜港',
      fuji: '富士日系',
      kodak: '暖陽膠卷',
    },
    shortcutsTitle: '快捷鍵一覽',
    shortcutsSubtitle: '快速切換海島章節、光影與攝影工具',
    shortcutsRows: [
      { key: '0', label: '全島總覽' },
      { key: '1–6', label: '六大地標' },
      { key: '↑ / ↓', label: '上下切換章節' },
      { key: 'C', label: '建築剖面' },
      { key: 'B', label: '建築藍圖' },
      { key: 'T', label: '電影巡航' },
      { key: 'L', label: '天燈祈願' },
      { key: 'F', label: '膠片色調' },
      { key: 'H', label: '純淨畫幅' },
      { key: 'P', label: '明信片' },
      { key: 'M', label: '環境音效' },
      { key: '?', label: '快捷鍵一覽' },
      { key: 'Esc', label: '關閉面板' },
      { key: '拖曳', label: '自由環繞縮放' },
    ],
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
    codexBtn: 'Codex',
    toolsBtn: 'Tools',
    cutawayLabel: 'Cutaway',
    cutawayOn: 'On',
    cutawayOff: 'Off',
    cinemaTourLabel: 'Cinema Tour',
    cinemaTourActiveBanner: 'Touring · Tap anywhere to exit',
    postcardLabel: 'Postcard',
    postcardSaving: 'Saving Postcard',
    postcardSaved: 'Postcard Saved',
    postcardFailed: 'Postcard Failed',
    codexTitle: 'Island Codex',
    codexSubtitle: 'Explore 16 miniature artifacts hidden across the island',
    codexDiscovered: 'Discovered',
    codexUndiscovered: 'Undiscovered',
    codexInspect: 'Inspect',
    codexJumpLandmark: 'Open Landmark',
    codexCutawayHint: 'Cutaway',
    codexNewToast: 'Discovered',
    codexAllUnlockedToast: 'All 16 Unlocked · Island Fireworks',
    codexReplayFireworks: 'Replay Fireworks',
    codexReset: 'Reset Progress',
    codexResetConfirm: 'Tap Again to Reset',
    closeLabel: 'Close',
    microHqTitle: 'Vinyl Ambience',
    microJpTitle: 'Onsen Omikuji',
    microIeltsTitle: 'Band 8 Word Folio',
    microOtpTitle: '1A Flash Quiz',
    microWorkoutTitle: '60s Stretch Timer',
    microPillsTitle: '4-4-6 Calm Breath',
    blueprintLabel: 'Blueprint',
    blueprintOn: 'On',
    blueprintOff: 'Off',
    zenLabel: 'Zen View',
    zenRestoreLabel: 'Show Interface',
    hoverLandmarkHint: 'Click to focus',
    hoverCodexHint: 'Inspect relic',
    vesselFerryName: 'Star Ferry',
    vesselFerryHint: 'Sound horn',
    vesselFerryToast: 'Star Ferry · Crossing Victoria Harbour',
    vesselJunkName: 'Crimson Junk',
    vesselJunkHint: 'Ring bell',
    vesselJunkToast: 'Crimson Junk · Cruising Outer Bay',
    vesselSailName: 'Harbor Sailboat',
    vesselSailHint: 'Salute',
    vesselSailToast: 'Harbor Sailboat · Catching the Breeze',
    lanternsLabel: 'Sky Lanterns',
    lanternsToast: 'Sky Lanterns Released',
    filmLabel: 'Film Look',
    filmGrades: {
      classic: 'Classic',
      noir: 'Noir',
      fuji: 'Fuji',
      kodak: 'Kodak',
    },
    shortcutsTitle: 'Keyboard Shortcuts',
    shortcutsSubtitle: 'Navigate chapters, atmosphere & camera tools',
    shortcutsRows: [
      { key: '0', label: 'Overview' },
      { key: '1–6', label: 'Landmarks 1–6' },
      { key: '↑ / ↓', label: 'Step Chapters' },
      { key: 'C', label: 'Cutaway' },
      { key: 'B', label: 'Blueprint' },
      { key: 'T', label: 'Cinema Tour' },
      { key: 'L', label: 'Sky Lanterns' },
      { key: 'F', label: 'Film Look' },
      { key: 'H', label: 'Zen View' },
      { key: 'P', label: 'Postcard' },
      { key: 'M', label: 'Sound' },
      { key: '?', label: 'Shortcuts' },
      { key: 'Esc', label: 'Dismiss' },
      { key: 'Drag', label: 'Orbit & Zoom' },
    ],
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
