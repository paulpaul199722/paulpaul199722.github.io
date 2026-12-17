import type { CinemaChapterId, Lang, SeasonName } from '../state/cabinStore';
import type { SanctuaryPoiId, TimePhaseStopKey } from '../scene/japanContract';

export type BilingualEntry = Readonly<Record<Lang, string>>;

export interface StoryChapterCopy {
  readonly eyebrow: string;
  readonly title: string;
  readonly caption: string;
}

export interface PoiCardCopy {
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly action: string;
}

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

  // 6 Cinema Chapter Editorial Story Captions (#story-caption)
  'story.chapter.panorama.eyebrow': {
    zh: '序章 · 全境鳥瞰',
    en: 'Prologue · Sanctuary Overview',
  },
  'story.chapter.panorama.title': {
    zh: '北歐木屋 × 京都秘境',
    en: 'Nordic Cabin × Kyoto Sanctuary',
  },
  'story.chapter.panorama.caption': {
    zh: '暮藍山嵐輕籠嵐山庭院，深木暖爐與石燈微光在四季流轉間靜靜相映。',
    en: 'Blue-hour mist wraps charred cedar and glowing stone lanterns across four quiet seasons.',
  },
  'story.chapter.torii_vending.eyebrow': {
    zh: '壹 · 參道入口',
    en: 'I · Sanctuary Approach',
  },
  'story.chapter.torii_vending.title': {
    zh: '朱紅明神鳥居與深夜自販機',
    en: 'Myōjin Torii & Midnight Jihanki',
  },
  'story.chapter.torii_vending.caption': {
    zh: '穿過注連繩輕垂的朱紅鳥居，石燈暖暈與街角自販機白光為夜行旅人留一盞溫柔。',
    en: 'Pass beneath braided shimenawa where glowing lanterns meet a warm street-corner vending glow.',
  },
  'story.chapter.tea_zen.eyebrow': {
    zh: '貳 · 枯山水茶庭',
    en: 'II · Tea & Zen Garden',
  },
  'story.chapter.tea_zen.title': {
    zh: '臨池宇治茶亭與錦鯉拱橋',
    en: 'Uji Tea Pavilion & Koi Bridge',
  },
  'story.chapter.tea_zen.caption': {
    zh: '金箔襖繪映照錦鯉水影，風鈴輕搖、鹿威清脆敲石，一碗抹茶凝住京都慢時光。',
    en: 'Gold-leaf fusuma shimmer over gliding koi while brass chimes and raked gravel still the mind.',
  },
  'story.chapter.inari_shrine.eyebrow': {
    zh: '參 · 祈願高台',
    en: 'III · Inari Terrace',
  },
  'story.chapter.inari_shrine.title': {
    zh: '千本鳥居與稻荷本殿',
    en: 'Senbon Torii & Inari Shrine',
  },
  'story.chapter.inari_shrine.caption': {
    zh: '沿朱紅千本小鳥居拾級而上，搖響黃銅本坪鈴、細讀御神籤，將心願託付山間微風。',
    en: 'Ascend the vermilion colonnade to ring the brass suzu bell, draw a fortune, and hang a wish.',
  },
  'story.chapter.onsen_bamboo.eyebrow': {
    zh: '肆 · 竹林秘湯',
    en: 'IV · Bamboo & Hot Spring',
  },
  'story.chapter.onsen_bamboo.title': {
    zh: '嵐山孟宗竹林與露天柚子湯',
    en: 'Arashiyama Grove & Yuzu Onsen',
  },
  'story.chapter.onsen_bamboo.caption': {
    zh: '翠綠孟宗竹沙沙成廊，火山石秘湯蒸騰金柚清香與浮舟酒盞，洗去遠行風塵。',
    en: 'Emerald bamboo hushes the breeze around a steaming volcanic bath scented with drifting yuzu.',
  },
  'story.chapter.nordic_cabin.eyebrow': {
    zh: '伍 · 核心居所',
    en: 'V · The Sanctuary Heart',
  },
  'story.chapter.nordic_cabin.title': {
    zh: '現代北歐深木玻璃木屋',
    en: 'Nordic Dark-Timber Cabin',
  },
  'story.chapter.nordic_cabin.caption': {
    zh: '燒杉立面與全景玻璃盛滿壁爐暖光，輕掀斜頂即可細看錯層起居與 ChillPark 入口。',
    en: 'Charred timber and glass hold a roaring hearth—lift the pitched roof to explore the home inside.',
  },

  // 7 Tactile Diorama POI Inspect Cards
  'poi.nordic_cabin.title': {
    zh: '現代北歐深木木屋',
    en: 'Modern Nordic Cabin',
  },
  'poi.nordic_cabin.subtitle': {
    zh: '兩層錯層起居 · ChillPark 空間入口',
    en: 'Split-Level Sanctuary · ChillPark Hub',
  },
  'poi.nordic_cabin.description': {
    zh: '以燒杉外牆、落地暖光玻璃與檜木露台構築的庭院核心。可掀開斜頂一覽室內格局、調節壁爐火力，或直達 ChillPark 旗下應用。',
    en: 'Charred cedar walls, full-height glazing, and a timber deck at the heart of the estate. Lift the roof, adjust the hearth, or open ChillPark apps.',
  },
  'poi.nordic_cabin.action': {
    zh: '掀開／合上屋頂',
    en: 'Toggle Roof Cutaway',
  },

  'poi.torii.title': {
    zh: '朱紅明神鳥居',
    en: 'Vermilion Myōjin Torii',
  },
  'poi.torii.subtitle': {
    zh: '參道起點 · 春日石燈籠',
    en: 'Sanctuary Threshold · Kasuga Lanterns',
  },
  'poi.torii.description': {
    zh: '朱紅柱身懸掛注連繩與五道白紙垂，左右春日石燈籠沿青石參道延展，輕觸即可喚起貫穿全境的暖金燈浪。',
    en: 'Cinnabar pillars draped with braided shimenawa and paper shide, flanked by granite lanterns that send a warm golden wave down the path.',
  },
  'poi.torii.action': {
    zh: '點亮參道燈浪',
    en: 'Ripple Lantern Wave',
  },

  'poi.vending.title': {
    zh: '深夜復古自販機',
    en: 'Midnight Retro Jihanki',
  },
  'poi.vending.subtitle': {
    zh: '嵐山街角 · 6 款日本冷熱飲',
    en: 'Kyoto Corner · 6 Hot & Cold Drinks',
  },
  'poi.vending.description': {
    zh: '微涼夜色中最溫柔的街角燈箱，紅藍冷熱按鍵齊亮，隨時換選熱玉米濃湯、宇治抹茶拿鐵或沁涼彈珠汽水。',
    en: 'A glowing midnight fixture with red warm and blue chilled rows—cycle through hot corn soup, Uji matcha latte, or crisp ramune.',
  },
  'poi.vending.action': {
    zh: '換一罐飲品',
    en: 'Cycle Drink',
  },

  'poi.tea_pavilion.title': {
    zh: '臨池宇治茶亭',
    en: 'Engawa Tea Pavilion',
  },
  'poi.tea_pavilion.subtitle': {
    zh: '金箔襖繪 · 檐下黃銅風鈴',
    en: 'Gold-Leaf Fusuma · Eave Fūrin Chime',
  },
  'poi.tea_pavilion.description': {
    zh: '榻榻米茶席對望錦鯉池影，檐下和紙提燈與黃銅風鈴隨晚風輕晃，輕觸即響起清越琉璃鈴音。',
    en: 'A tatami tea room beside the koi pond where glowing washi chochin and a suspended brass fūrin sway with crisp glassy chimes.',
  },
  'poi.tea_pavilion.action': {
    zh: '輕搖檐下風鈴',
    en: 'Chime Eave Fūrin',
  },

  'poi.shishi_koi.title': {
    zh: '枯山水鹿威與錦鯉池',
    en: 'Shishi-Odoshi & Koi Pond',
  },
  'poi.shishi_koi.subtitle': {
    zh: '白川砂紋 · 太鼓朱紅拱橋',
    en: 'Raked Gravel · Arched Taiko-bashi',
  },
  'poi.shishi_koi.description': {
    zh: '五尾錦鯉悠游於太鼓橋燈影之下，竹筒蓄滿山泉後傾落敲石，一聲清脆「咔噠」令整座庭園靜下來。',
    en: 'Five koi glide beneath the vermilion arch bridge beside a bamboo shishi-odoshi whose crisp knock against wet stone stills the garden.',
  },
  'poi.shishi_koi.action': {
    zh: '撥動鹿威竹筒',
    en: 'Clack Shishi-Odoshi',
  },

  'poi.inari_shrine.title': {
    zh: '稻荷神社本殿',
    en: 'Inari Fox Shrine',
  },
  'poi.inari_shrine.subtitle': {
    zh: '千本鳥居高台 · 本坪鈴與御神籤',
    en: 'Senbon Terrace · Suzu Bell & Omikuji',
  },
  'poi.inari_shrine.description': {
    zh: '高台上的朱紅本殿與繪馬祈願架靜候旅人。拉動鈴緒搖響黃銅本坪鈴，抽取一紙京都御神籤占卜今日吉兆。',
    en: 'Elevated above miniature Senbon Torii and wooden ema racks. Ring the brass suzu bell and draw a poetic Kyoto omikuji fortune.',
  },
  'poi.inari_shrine.action': {
    zh: '搖鈴抽御神籤',
    en: 'Ring Bell & Draw Omikuji',
  },

  'poi.onsen.title': {
    zh: '嵐山露天柚子秘湯',
    en: 'Yuzu Rotenburo Onsen',
  },
  'poi.onsen.subtitle': {
    zh: '孟宗竹林 · 火山岩溫泉與浮舟酒盞',
    en: 'Moso Bamboo · Floating Ukibune Tray',
  },
  'poi.onsen.description': {
    zh: '天然火山石池浮著金黃京都柚子與朱漆浮舟酒盤，輕觸即可湧起暖白溫泉霧氣，讓竹影與熱泉包裹身心。',
    en: 'Geothermal mineral water dotted with fragrant yuzu and a bobbing vermilion sake tray—stir fresh steam beneath swaying bamboo.',
  },
  'poi.onsen.action': {
    zh: '湧起秘湯暖霧',
    en: 'Surge Onsen Steam',
  },

  // Continuous Diurnal Scrubber (宵 · 夜 · 曉 · 夕)
  'time.stop.blue_hour': {
    zh: '宵',
    en: 'Dusk',
  },
  'time.stop.midnight': {
    zh: '夜',
    en: 'Night',
  },
  'time.stop.dawn': {
    zh: '曉',
    en: 'Dawn',
  },
  'time.stop.dusk': {
    zh: '夕',
    en: 'Sunset',
  },
  'time.stop.blue_hourFull': {
    zh: '宵 · 京都藍調暮色',
    en: 'Blue Hour · Kyoto Twilight',
  },
  'time.stop.midnightFull': {
    zh: '夜 · 星月靜夜',
    en: 'Midnight · Starlit Night',
  },
  'time.stop.dawnFull': {
    zh: '曉 · 嵐山朝霞',
    en: 'Dawn · Kyoto Morning',
  },
  'time.stop.duskFull': {
    zh: '夕 · 金橙落日',
    en: 'Sunset · Golden Dusk',
  },
  'time.scrubber.aria': {
    zh: '調節日夜光影時刻（宵・夜・曉・夕）',
    en: 'Scrub diurnal lighting phase (Dusk, Night, Dawn, Sunset)',
  },

  // Soundscape, Roof Cutaway, Hearth, Vending, Omikuji & POI Card Chrome
  'audio.muted': {
    zh: '靜音',
    en: 'Muted',
  },
  'audio.unmuted': {
    zh: '環境音',
    en: 'Sound On',
  },
  'audio.toggleAria': {
    zh: '開關京都秘境環境音與互動音效',
    en: 'Toggle Kyoto ambient soundscape and tactile SFX',
  },
  'cabin.cutaway.open': {
    zh: '掀開屋頂',
    en: 'Lift Roof',
  },
  'cabin.cutaway.close': {
    zh: '合上屋頂',
    en: 'Close Roof',
  },
  'cabin.hearth.label': {
    zh: '壁爐火力',
    en: 'Hearth',
  },
  'cabin.hearth.stage0': {
    zh: '熄滅',
    en: 'Off',
  },
  'cabin.hearth.stage1': {
    zh: '微炭',
    en: 'Embers',
  },
  'cabin.hearth.stage2': {
    zh: '旺火',
    en: 'Roaring',
  },
  'cabin.portals.heading': {
    zh: 'ChillPark 空間傳送門',
    en: 'ChillPark Portals',
  },
  'vending.temp.hot': {
    zh: '熱飲',
    en: 'HOT',
  },
  'vending.temp.cold': {
    zh: '凍飲',
    en: 'COLD',
  },
  'vending.nextDrink': {
    zh: '換下一款',
    en: 'Next Drink',
  },
  'vending.selectedLabel': {
    zh: '現選飲品',
    en: 'Now Lit',
  },
  'omikuji.draw': {
    zh: '抽御神籤',
    en: 'Draw Fortune',
  },
  'omikuji.redraw': {
    zh: '再抽一支',
    en: 'Draw Again',
  },
  'omikuji.rankPrefix': {
    zh: '京都御神籤',
    en: 'Kyoto Omikuji',
  },
  'omikuji.luckySpot': {
    zh: '開運秘境',
    en: 'Lucky Spot',
  },
  'poi.card.close': {
    zh: '返回巡覽',
    en: 'Back to Tour',
  },
  'poi.card.closeAria': {
    zh: '關閉地標卡片並恢復巡覽 (Esc)',
    en: 'Close landmark card and return to tour (Esc)',
  },
  'poi.hint.click': {
    zh: '點擊場景地標探索互動',
    en: 'Click any landmark to inspect',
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

const STORY_CHAPTER_KEYS: Readonly<
  Record<
    CinemaChapterId,
    { readonly eyebrow: I18nKey; readonly title: I18nKey; readonly caption: I18nKey }
  >
> = {
  panorama: {
    eyebrow: 'story.chapter.panorama.eyebrow',
    title: 'story.chapter.panorama.title',
    caption: 'story.chapter.panorama.caption',
  },
  torii_vending: {
    eyebrow: 'story.chapter.torii_vending.eyebrow',
    title: 'story.chapter.torii_vending.title',
    caption: 'story.chapter.torii_vending.caption',
  },
  tea_zen: {
    eyebrow: 'story.chapter.tea_zen.eyebrow',
    title: 'story.chapter.tea_zen.title',
    caption: 'story.chapter.tea_zen.caption',
  },
  inari_shrine: {
    eyebrow: 'story.chapter.inari_shrine.eyebrow',
    title: 'story.chapter.inari_shrine.title',
    caption: 'story.chapter.inari_shrine.caption',
  },
  onsen_bamboo: {
    eyebrow: 'story.chapter.onsen_bamboo.eyebrow',
    title: 'story.chapter.onsen_bamboo.title',
    caption: 'story.chapter.onsen_bamboo.caption',
  },
  nordic_cabin: {
    eyebrow: 'story.chapter.nordic_cabin.eyebrow',
    title: 'story.chapter.nordic_cabin.title',
    caption: 'story.chapter.nordic_cabin.caption',
  },
};

export function getStoryChapterCopy(
  chapter: CinemaChapterId,
  lang: Lang,
): StoryChapterCopy {
  const keys = STORY_CHAPTER_KEYS[chapter];
  return {
    eyebrow: t(keys.eyebrow, lang),
    title: t(keys.title, lang),
    caption: t(keys.caption, lang),
  };
}

const POI_CARD_KEYS: Readonly<
  Record<
    SanctuaryPoiId,
    {
      readonly title: I18nKey;
      readonly subtitle: I18nKey;
      readonly description: I18nKey;
      readonly action: I18nKey;
    }
  >
> = {
  nordic_cabin: {
    title: 'poi.nordic_cabin.title',
    subtitle: 'poi.nordic_cabin.subtitle',
    description: 'poi.nordic_cabin.description',
    action: 'poi.nordic_cabin.action',
  },
  torii: {
    title: 'poi.torii.title',
    subtitle: 'poi.torii.subtitle',
    description: 'poi.torii.description',
    action: 'poi.torii.action',
  },
  vending: {
    title: 'poi.vending.title',
    subtitle: 'poi.vending.subtitle',
    description: 'poi.vending.description',
    action: 'poi.vending.action',
  },
  tea_pavilion: {
    title: 'poi.tea_pavilion.title',
    subtitle: 'poi.tea_pavilion.subtitle',
    description: 'poi.tea_pavilion.description',
    action: 'poi.tea_pavilion.action',
  },
  shishi_koi: {
    title: 'poi.shishi_koi.title',
    subtitle: 'poi.shishi_koi.subtitle',
    description: 'poi.shishi_koi.description',
    action: 'poi.shishi_koi.action',
  },
  inari_shrine: {
    title: 'poi.inari_shrine.title',
    subtitle: 'poi.inari_shrine.subtitle',
    description: 'poi.inari_shrine.description',
    action: 'poi.inari_shrine.action',
  },
  onsen: {
    title: 'poi.onsen.title',
    subtitle: 'poi.onsen.subtitle',
    description: 'poi.onsen.description',
    action: 'poi.onsen.action',
  },
};

export function getPoiCardCopy(
  poiId: SanctuaryPoiId,
  lang: Lang,
): PoiCardCopy {
  const keys = POI_CARD_KEYS[poiId];
  return {
    title: t(keys.title, lang),
    subtitle: t(keys.subtitle, lang),
    description: t(keys.description, lang),
    action: t(keys.action, lang),
  };
}

const TIME_STOP_SHORT_KEYS: Readonly<Record<TimePhaseStopKey, I18nKey>> = {
  blue_hour: 'time.stop.blue_hour',
  midnight: 'time.stop.midnight',
  dawn: 'time.stop.dawn',
  dusk: 'time.stop.dusk',
};

const TIME_STOP_FULL_KEYS: Readonly<Record<TimePhaseStopKey, I18nKey>> = {
  blue_hour: 'time.stop.blue_hourFull',
  midnight: 'time.stop.midnightFull',
  dawn: 'time.stop.dawnFull',
  dusk: 'time.stop.duskFull',
};

export function getTimeStopLabel(
  stopKey: TimePhaseStopKey,
  lang: Lang,
  variant: 'short' | 'full' = 'short',
): string {
  const map = variant === 'full' ? TIME_STOP_FULL_KEYS : TIME_STOP_SHORT_KEYS;
  return t(map[stopKey], lang);
}
