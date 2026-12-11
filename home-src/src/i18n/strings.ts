import type { CinemaChapterId, Lang, SeasonName } from '../state/cabinStore';

export type BilingualEntry = Readonly<Record<Lang, string>>;

/**
 * Bilingual Pure Cinema Gallery Copy Dictionary.
 * Retains preloader / fallback / canvas keys used by `runtime/lifecycle.ts`
 * alongside ultra-minimal viewing dock strings.
 */
export const STRINGS = {
  // Brand & App Shell
  'app.title': {
    zh: '北歐木屋 × 京都秘境 · 空中畫境巡覽',
    en: 'Nordic Cabin × Kyoto Sanctuary — 3D Aerial Showcase',
  },
  'app.subtitle': {
    zh: '四季空中畫境巡覽',
    en: '4-Season 3D Aerial Showcase',
  },

  // Instant-LCP Preloader & WebGL Fallback (referenced by runtime/lifecycle.ts)
  'preloader.ariaLabel': {
    zh: '正在載入北歐木屋 × 京都秘境 3D 畫境',
    en: 'Loading Nordic Cabin × Kyoto Sanctuary 3D showcase',
  },
  'preloader.preparing': {
    zh: '正在準備 3D 空中畫境…',
    en: 'Preparing 3D aerial showcase…',
  },
  'preloader.loadingModel': {
    zh: '正在載入 3D 建築與秘境光影…',
    en: 'Loading 3D sanctuary & lightmaps…',
  },
  'preloader.compilingShaders': {
    zh: '正在編譯四季材質與著色器…',
    en: 'Compiling seasonal shaders…',
  },
  'preloader.ready': {
    zh: '已就緒，正在展開空中巡覽…',
    en: 'Ready — beginning aerial flight…',
  },
  'fallback.webglUnavailable': {
    zh: '此裝置暫時無法啟用 3D WebGL 畫面。請使用支援 WebGL2 的瀏覽器欣賞北歐木屋 × 京都秘境空中畫境。',
    en: '3D WebGL view is unavailable on this device. Please open this showcase in a WebGL2-capable browser.',
  },
  'fallback.webglContextLost': {
    zh: '3D 圖像環境暫時中斷，正在嘗試自動恢復…',
    en: '3D graphics context was paused by the browser. Attempting recovery…',
  },
  'fallback.webglRestored': {
    zh: '3D 畫境已恢復正常',
    en: '3D graphics context restored',
  },

  // Legacy skip-links keys kept for runtime/lifecycle.ts compile safety
  'skipLinks.ariaLabel': {
    zh: '快速導覽',
    en: 'Quick navigation',
  },
  'skipLinks.title': {
    zh: '快速連結',
    en: 'Quick Links',
  },
  'skipLinks.skipTo3d': {
    zh: '跳至 3D 畫境',
    en: 'Skip to 3D Canvas',
  },
  'skipLinks.support': {
    zh: '支援',
    en: 'Support',
  },

  // Pure Cinema Canvas & Dock Controls
  'hud.canvasAria': {
    zh: '北歐木屋 × 京都秘境 3D 空中畫境巡覽',
    en: 'Nordic Cabin × Kyoto Sanctuary 3D Aerial Showcase',
  },
  'cinema.dockAria': {
    zh: '畫境巡覽控制列',
    en: 'Cinema viewing controls',
  },
  'cinema.fly.active': {
    zh: '飛翔中',
    en: 'Flying',
  },
  'cinema.fly.paused': {
    zh: '自動飛翔',
    en: 'Auto Fly',
  },
  'cinema.fly.pauseAria': {
    zh: '暫停自動飛翔，切換自由空中環視',
    en: 'Pause auto flight and switch to free aerial orbit',
  },
  'cinema.fly.resumeAria': {
    zh: '恢復自然空中自動飛翔',
    en: 'Resume smooth aerial auto-flight',
  },

  // 6 Curated Aerial Chapters (Pure Camera Glide)
  'cinema.chapter.panorama': {
    zh: '全景',
    en: 'Panorama',
  },
  'cinema.chapter.torii_vending': {
    zh: '鳥居',
    en: 'Torii',
  },
  'cinema.chapter.tea_zen': {
    zh: '茶室',
    en: 'Tea',
  },
  'cinema.chapter.inari_shrine': {
    zh: '神社',
    en: 'Shrine',
  },
  'cinema.chapter.onsen_bamboo': {
    zh: '秘湯',
    en: 'Onsen',
  },
  'cinema.chapter.nordic_cabin': {
    zh: '木屋',
    en: 'Cabin',
  },
  'cinema.chapter.panoramaFull': {
    zh: '飛往全景鳥瞰視角',
    en: 'Glide to full sanctuary panorama',
  },
  'cinema.chapter.torii_vendingFull': {
    zh: '飛往明神鳥居、秘境案內圖與深夜自販機',
    en: 'Glide to Myojin Torii, illustrated map & vending machine',
  },
  'cinema.chapter.tea_zenFull': {
    zh: '飛往茶室金箔襖繪、錦鯉橋與枯山水庭園',
    en: 'Glide to Tea Pavilion, Koi Bridge & Karesansui Zen garden',
  },
  'cinema.chapter.inari_shrineFull': {
    zh: '飛往千本鳥居、朱紅幟旗、稻荷神社與繪馬掛',
    en: 'Glide to Senbon Torii, Inari Shrine & Ema prayer plaques',
  },
  'cinema.chapter.onsen_bambooFull': {
    zh: '飛往嵐山竹林與露天柚子秘湯',
    en: 'Glide to Arashiyama Bamboo Grove & Yuzu Onsen',
  },
  'cinema.chapter.nordic_cabinFull': {
    zh: '飛往現代北歐深木玻璃木屋',
    en: 'Glide to Modern Nordic dark-timber cabin',
  },

  // 4-Season Ambiance Dots
  'season.spring': {
    zh: '春',
    en: 'Spring',
  },
  'season.summer': {
    zh: '夏',
    en: 'Summer',
  },
  'season.autumn': {
    zh: '秋',
    en: 'Autumn',
  },
  'season.winter': {
    zh: '冬',
    en: 'Winter',
  },
  'season.springFull': {
    zh: '春 · 櫻花微雨',
    en: 'Spring · Cherry Blossom',
  },
  'season.summerFull': {
    zh: '夏 · 螢火夏夜',
    en: 'Summer · Firefly Night',
  },
  'season.autumnFull': {
    zh: '秋 · 楓葉暖爐',
    en: 'Autumn · Maple Hearth',
  },
  'season.winterFull': {
    zh: '冬 · 雪夜微光',
    en: 'Winter · Nordic Snow',
  },

  // Day/Night & Quality & Pure Borderless UI Toggle
  'hud.time.day': {
    zh: '日間',
    en: 'Day',
  },
  'hud.time.night': {
    zh: '夜間',
    en: 'Night',
  },
  'hud.time.toggle': {
    zh: '切換日夜光影',
    en: 'Toggle Day / Night',
  },
  'hud.qualityEco': {
    zh: '流暢',
    en: 'Eco',
  },
  'hud.qualityUltra': {
    zh: '精細',
    en: 'Ultra',
  },
  'hud.qualityAria': {
    zh: '切換畫質模式（流暢／精細）',
    en: 'Toggle graphics quality (Eco / Ultra)',
  },
  'cinema.ui.hide': {
    zh: '隱藏介面',
    en: 'Hide UI',
  },
  'cinema.ui.hideAria': {
    zh: '隱藏介面，純粹欣賞無邊界畫境 (H)',
    en: 'Hide controls for borderless cinema viewing (H)',
  },
  'cinema.ui.restore': {
    zh: '顯示介面',
    en: 'Show UI',
  },
  'cinema.ui.restoreAria': {
    zh: '恢復畫境巡覽控制列 (H)',
    en: 'Restore cinema viewing controls (H)',
  },
} as const satisfies Record<string, BilingualEntry>;

export type I18nKey = keyof typeof STRINGS;

/**
 * Looks up a localized string for `key` and `lang` (`'zh'` | `'en'`).
 * Falls back gracefully to English or the key itself.
 */
export function t(key: I18nKey, lang: Lang): string {
  const entry = STRINGS[key] as BilingualEntry | undefined;
  if (!entry) return String(key);
  return entry[lang] ?? entry.en;
}

const SEASON_KEY_SHORT: Readonly<Record<SeasonName, I18nKey>> = {
  spring: 'season.spring',
  summer: 'season.summer',
  autumn: 'season.autumn',
  winter: 'season.winter',
};

const SEASON_KEY_FULL: Readonly<Record<SeasonName, I18nKey>> = {
  spring: 'season.springFull',
  summer: 'season.summerFull',
  autumn: 'season.autumnFull',
  winter: 'season.winterFull',
};

export function getSeasonLabel(
  season: SeasonName,
  lang: Lang,
  variant: 'short' | 'full' = 'short',
): string {
  const map = variant === 'full' ? SEASON_KEY_FULL : SEASON_KEY_SHORT;
  return t(map[season], lang);
}

const CHAPTER_SHORT_KEYS: Readonly<Record<CinemaChapterId, I18nKey>> = {
  panorama: 'cinema.chapter.panorama',
  torii_vending: 'cinema.chapter.torii_vending',
  tea_zen: 'cinema.chapter.tea_zen',
  inari_shrine: 'cinema.chapter.inari_shrine',
  onsen_bamboo: 'cinema.chapter.onsen_bamboo',
  nordic_cabin: 'cinema.chapter.nordic_cabin',
};

const CHAPTER_FULL_KEYS: Readonly<Record<CinemaChapterId, I18nKey>> = {
  panorama: 'cinema.chapter.panoramaFull',
  torii_vending: 'cinema.chapter.torii_vendingFull',
  tea_zen: 'cinema.chapter.tea_zenFull',
  inari_shrine: 'cinema.chapter.inari_shrineFull',
  onsen_bamboo: 'cinema.chapter.onsen_bambooFull',
  nordic_cabin: 'cinema.chapter.nordic_cabinFull',
};

export function getCinemaChapterLabel(
  chapter: CinemaChapterId,
  lang: Lang,
): string {
  return t(CHAPTER_SHORT_KEYS[chapter], lang);
}

export function getCinemaChapterAriaLabel(
  chapter: CinemaChapterId,
  lang: Lang,
): string {
  return t(CHAPTER_FULL_KEYS[chapter], lang);
}
