import type { AreaId, PropNodeName } from '../scene/cabinContract';
import type { JapanPropNodeName, JapanZoneId } from '../scene/japanContract';
import type { CabinState, Lang, SeasonName, ViewMode } from '../state/cabinStore';

export type BilingualEntry = Readonly<Record<Lang, string>>;

/**
 * Bilingual UI & Architectural Copy Dictionary.
 *
 * Design style:
 * - Minimalist architectural telemetry labels & optimal bands (`Temperature`,
 *   `Humidity`, `Optimally: 20–24 °C`, `Optimally: 40–60 %`) intentionally remain
 *   crisp English in BOTH `zh` and `en` modes.
 * - Interactive prompts, room names, seasons, control tooltips, and portal
 *   descriptions render in natural Hong Kong Traditional Chinese (`zh`) or
 *   clean English (`en`).
 */
export const STRINGS = {
  // Brand & App Shell
  'app.title': {
    zh: 'Nordic Cabin · /home',
    en: 'Nordic Cabin · /home',
  },
  'app.subtitle': {
    zh: '四季互動北歐木屋',
    en: '4-Season Interactive Sanctuary',
  },

  // Instant-LCP Preloader & WebGL Fallback
  'preloader.ariaLabel': {
    zh: '正在載入 3D 北歐木屋場景',
    en: 'Loading 3D cabin diorama',
  },
  'preloader.preparing': {
    zh: '正在準備四季北歐木屋…',
    en: 'Preparing 4-season Nordic cabin…',
  },
  'preloader.loadingModel': {
    zh: '正在載入 3D 木屋模型與光影貼圖…',
    en: 'Loading 3D cabin & lightmaps…',
  },
  'preloader.compilingShaders': {
    zh: '正在編譯四季材質與著色器…',
    en: 'Compiling seasonal shaders…',
  },
  'preloader.ready': {
    zh: '已就緒，正在進入木屋空間…',
    en: 'Ready — entering cabin sanctuary…',
  },
  'fallback.webglUnavailable': {
    zh: '此裝置暫時無法啟用 3D WebGL 畫面。請使用上方「快速連結」打開 ChillPark、1TakePass、Workout 或 PillsReminder。',
    en: '3D WebGL view is unavailable on this device. Use Quick Links above to open ChillPark, 1TakePass, Workout, or PillsReminder.',
  },
  'fallback.webglContextLost': {
    zh: '3D 圖像環境暫時中斷，正在嘗試自動恢復；你亦可直接使用上方快速連結瀏覽各應用。',
    en: '3D graphics context was paused by the browser. Attempting recovery, or use Quick Links above.',
  },
  'fallback.webglRestored': {
    zh: '3D 畫面已恢復正常',
    en: '3D graphics context restored',
  },

  // Accessible Skip Links & Quick Links Bar
  'skipLinks.ariaLabel': {
    zh: '快速連結與跳至 3D 導覽',
    en: 'Quick Links and Skip 3D',
  },
  'skipLinks.title': {
    zh: '快速連結',
    en: 'Quick Links',
  },
  'skipLinks.skipTo3d': {
    zh: '跳至 3D 木屋',
    en: 'Skip to 3D Cabin',
  },
  'skipLinks.chillpark': {
    zh: 'ChillPark',
    en: 'ChillPark',
  },
  'skipLinks.onetake': {
    zh: '1TakePass',
    en: '1TakePass',
  },
  'skipLinks.workout': {
    zh: 'Workout',
    en: 'Workout',
  },
  'skipLinks.pillsreminder': {
    zh: 'PillsReminder',
    en: 'PillsReminder',
  },
  'skipLinks.support': {
    zh: '支援',
    en: 'Support',
  },

  // Top Floating HUD Bar & View Modes
  'hud.canvasAria': {
    zh: '互動四季現代北歐木屋 3D 場景',
    en: 'Interactive 4-Season Modern Nordic Cabin',
  },
  'hud.viewMode.isometric': {
    zh: '微縮全景',
    en: 'Diorama',
  },
  'hud.viewMode.cutaway': {
    zh: '屋頂剖面',
    en: 'Cutaway',
  },
  'hud.viewMode.interior': {
    zh: '走入木屋',
    en: 'Enter Cabin',
  },
  'hud.viewMode.tooltip': {
    zh: '切換視角模式 (V)',
    en: 'Cycle View Mode (V)',
  },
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
  'hud.audio.on': {
    zh: '四季音效：開',
    en: 'Soundscape: On',
  },
  'hud.audio.off': {
    zh: '四季音效：關',
    en: 'Soundscape: Off',
  },
  'hud.audio.toggle': {
    zh: '切換四季音效',
    en: 'Toggle Cabin Soundscape',
  },
  'hud.audio.tooltip': {
    zh: '切換四季音效 (M)',
    en: 'Toggle Cabin Soundscape (M)',
  },
  'hud.lang.button': {
    zh: 'EN',
    en: '繁中',
  },
  'hud.lang.switch': {
    zh: '中 / EN',
    en: '中 / EN',
  },
  'hud.lang.tooltip': {
    zh: '切換語言：繁體中文 / English',
    en: 'Switch Language: English / 繁體中文',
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
  'hud.perspectiveThird': {
    zh: '第三人稱',
    en: '3rd Person',
  },
  'hud.perspectiveFirst': {
    zh: '第一人稱',
    en: '1st Person',
  },
  'hud.perspectiveAria': {
    zh: '切換視角（第三人稱 3P / 第一人稱 1P，快捷鍵 C）',
    en: 'Toggle camera view (3rd Person / 1st Person, key C)',
  },
  'hud.drawer.open': {
    zh: '季節與房間',
    en: 'Seasons & Rooms',
  },
  'hud.drawer.close': {
    zh: '收起面板',
    en: 'Close Panel',
  },
  'hud.weather.liveHk': {
    zh: '香港即時天氣',
    en: 'Live HK Weather',
  },
  'hud.weather.sync': {
    zh: '同步香港即時天氣',
    en: 'Sync Live HK Weather',
  },
  'hud.weather.fallback': {
    zh: '微氣候模擬',
    en: 'Ambient Preset',
  },

  // 4-Season Selector & Continuous Slider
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
  'season.sliderLabel': {
    zh: '季節過渡',
    en: 'Season Morph',
  },
  'season.sliderAria': {
    zh: '連續四季過渡滑桿',
    en: 'Continuous 4-Season Morph Slider',
  },

  // 5 Architectural Areas + Exterior
  'area.exterior': {
    zh: '室外全景',
    en: 'Exterior',
  },
  'area.living': {
    zh: '客廳壁爐',
    en: 'Living & Hearth',
  },
  'area.study': {
    zh: '書房工作站',
    en: 'Study & Workbench',
  },
  'area.loft': {
    zh: '閣樓睡房',
    en: 'Loft Bedroom',
  },
  'area.wellness': {
    zh: '訓練角落',
    en: 'Wellness Corner',
  },
  'area.deck': {
    zh: '戶外露台庭園',
    en: 'Deck & Garden',
  },
  'area.enterRoom': {
    zh: '進入此區',
    en: 'Enter Room',
  },
  'area.enter.living': {
    zh: '進入客廳',
    en: 'Enter Living Room',
  },
  'area.enter.study': {
    zh: '進入書房',
    en: 'Enter Study',
  },
  'area.enter.loft': {
    zh: '前往閣樓',
    en: 'Go to Loft',
  },
  'area.enter.wellness': {
    zh: '進入訓練角落',
    en: 'Enter Wellness Corner',
  },
  'area.enter.deck': {
    zh: '步出露台',
    en: 'Step onto Deck',
  },
  'area.closeCard': {
    zh: '關閉資訊卡',
    en: 'Close telemetry card',
  },

  // Minimalist Architectural Telemetry Headers (English in both zh & en)
  'telemetry.temperature': {
    zh: 'Temperature',
    en: 'Temperature',
  },
  'telemetry.humidity': {
    zh: 'Humidity',
    en: 'Humidity',
  },
  'telemetry.optimalTempRange': {
    zh: 'Optimally: 20–24 °C',
    en: 'Optimally: 20–24 °C',
  },
  'telemetry.optimalHumidityRange': {
    zh: 'Optimally: 40–60 %',
    en: 'Optimally: 40–60 %',
  },
  'telemetry.optimalPrefix': {
    zh: 'Optimally:',
    en: 'Optimally:',
  },

  // Controls, Sliders & GTA Hints
  'controls.dimmer': {
    zh: '室內暖光亮度',
    en: 'Warm Light Dimmer',
  },
  'controls.blinds': {
    zh: '百葉窗開合度',
    en: 'Cedar Blinds',
  },
  'controls.wasd': {
    zh: '移動',
    en: 'Move',
  },
  'controls.drag': {
    zh: '拖曳環視',
    en: 'Drag Look',
  },
  'controls.interact': {
    zh: '互動',
    en: 'Interact',
  },
  'controls.tap': {
    zh: '點按互動',
    en: 'Tap',
  },
  'controls.escape': {
    zh: '返回全景',
    en: 'Overview',
  },
  'controls.wasdSummary': {
    zh: 'WASD 移動 · Drag 環視 · E 互動 · 1-5 房間 · V 視角 · T 巡遊 · M 音效 · Esc 返回',
    en: 'WASD Move · Drag Look · E Interact · 1-5 Rooms · V View · T Tour · M Audio · Esc Exit',
  },

  // v2 Delight Controls, Prop Inspector & Discovery Tracker
  'delight.cinemaTour': {
    zh: '四季巡遊',
    en: 'Cinema Tour',
  },
  'delight.stopTour': {
    zh: '停止巡遊',
    en: 'Stop Tour',
  },
  'delight.cinemaTourTooltip': {
    zh: '啟動四季建築巡遊 (T)',
    en: 'Start 4-Season Cinema Tour (T)',
  },
  'delight.stopTourTooltip': {
    zh: '停止四季巡遊 (T / Esc)',
    en: 'Stop Cinema Tour (T / Esc)',
  },
  'delight.postcard': {
    zh: '明信片',
    en: 'Postcard',
  },
  'delight.postcardTooltip': {
    zh: '擷取純淨 3D 明信片 PNG',
    en: 'Capture clean 3D postcard PNG',
  },
  'delight.postcardSaved': {
    zh: '已儲存明信片 PNG',
    en: 'Postcard PNG saved',
  },
  'delight.discovered': {
    zh: '已探索互動',
    en: 'Discovered',
  },
  'delight.discoveryHint': {
    zh: '點擊任何項目即可近距檢視',
    en: 'Select any prop to inspect up close',
  },
  'delight.inspect': {
    zh: '近距檢視',
    en: 'Inspect',
  },
  'delight.return': {
    zh: '返回',
    en: 'Return',
  },

  // v2 Hearth 3-Stage, Vinyl Moods, Espresso, Mirror Halo & Clock Sweep
  'hearth.stage.0': {
    zh: '熄滅',
    en: 'Off',
  },
  'hearth.stage.1': {
    zh: '微炭',
    en: 'Embers',
  },
  'hearth.stage.2': {
    zh: '旺火',
    en: 'Roaring',
  },
  'vinyl.mood.hearth': {
    zh: '壁爐柴火',
    en: 'Hearth',
  },
  'vinyl.mood.rain': {
    zh: '北歐細雨',
    en: 'Nordic Rain',
  },
  'vinyl.mood.lofi': {
    zh: '深夜 Lo-Fi',
    en: 'Midnight Lo-Fi',
  },
  'espresso.brew': {
    zh: '沖煮特濃咖啡',
    en: 'Brew Espresso',
  },
  'espresso.brewing': {
    zh: '沖煮中...',
    en: 'Brewing...',
  },
  'espresso.ready': {
    zh: '熱咖啡已備好',
    en: 'Fresh Cup Ready',
  },
  'mirror.mode.0': {
    zh: '關閉',
    en: 'Off',
  },
  'mirror.mode.1': {
    zh: '暖光 3000K',
    en: 'Warm 3000K',
  },
  'mirror.mode.2': {
    zh: '日光 5200K',
    en: 'Daylight 5200K',
  },
  'clock.mode.sweep': {
    zh: '滑順掃秒',
    en: 'Smooth Sweep',
  },
  'clock.mode.tick': {
    zh: '機械跳秒',
    en: 'Quartz Tick',
  },

  // GTA Mini-Floorplan Radar
  'minimap.title': {
    zh: '木屋平面圖',
    en: 'Floorplan',
  },
  'minimap.levelGf': {
    zh: 'GF 地面層',
    en: 'GF',
  },
  'minimap.levelL2': {
    zh: 'L2 閣樓',
    en: 'L2',
  },
  'minimap.toggleLevel': {
    zh: '切換樓層視圖 (GF / L2)',
    en: 'Switch Floor Level (GF / L2)',
  },
  'minimap.scopeEstate': {
    zh: '全境',
    en: 'Estate',
  },
  'minimap.scopeCabin': {
    zh: '木屋',
    en: 'Cabin',
  },
  'minimap.estateTitle': {
    zh: '全境雷達',
    en: 'ESTATE',
  },
  'minimap.scopeToggleAria': {
    zh: '切換全境庭園地圖與木屋平面圖',
    en: 'Toggle Estate sanctuary map and Cabin floorplan',
  },

  // Japandi Sanctuary Game Title Screen, Quest, Goshuin Passport, Omikuji & Mobile Controls
  'game.title.eyebrow': {
    zh: 'NORDIC × KYOTO SANCTUARY',
    en: '北歐木屋・和風秘境',
  },
  'game.title.main': {
    zh: '北歐木屋・和風秘境',
    en: 'Nordic × Kyoto Sanctuary',
  },
  'game.title.tagline': {
    zh: '日本出發前嘅療癒探索小世界 · 收集 8 枚御朱印與祈願紙鶴',
    en: 'A serene Japandi mini-world before Japan · Collect 8 Goshuin seals & origami cranes',
  },
  'game.title.play': {
    zh: '開始探索',
    en: 'Play Sanctuary',
  },
  'game.title.diorama': {
    zh: '全景建築模式',
    en: 'Diorama View',
  },
  'game.passport.buttonAria': {
    zh: '開啟旅日御朱印帳與任務進度',
    en: 'Open Goshuin Passport & exploration progress',
  },
  'game.passport.title': {
    zh: '旅日御朱印帳',
    en: 'Goshuin Passport',
  },
  'game.passport.subtitle': {
    zh: 'Goshuin-chō · 36m 京都秘境探索紀錄',
    en: 'Goshuin-chō · Kyoto Sanctuary Chronicle',
  },
  'game.passport.stamps': {
    zh: '御朱印',
    en: 'Stamps',
  },
  'game.passport.cranes': {
    zh: '祈願紙鶴',
    en: 'Cranes',
  },
  'game.passport.go': {
    zh: '前往',
    en: 'Go',
  },
  'game.passport.revisit': {
    zh: '重訪',
    en: 'Visit',
  },
  'game.passport.stamped': {
    zh: '已受領',
    en: 'Stamped',
  },
  'game.passport.drinksTitle': {
    zh: '深夜自販機收藏',
    en: 'Midnight Jihanki Drinks',
  },
  'game.passport.fortuneTitle': {
    zh: '最新御神籤',
    en: 'Latest Omikuji',
  },
  'game.passport.viewFortune': {
    zh: '重閱吉籤',
    en: 'Read Slip',
  },
  'game.passport.festivalTitle': {
    zh: '京都燈籠祭典',
    en: 'Matsuri Lantern Festival',
  },
  'game.passport.festivalLocked': {
    zh: '收集 8 枚御朱印或 8 隻金色紙鶴即可解鎖夜間祭典盛景',
    en: 'Collect 8/8 Goshuin seals or 8/8 golden cranes to unlock Festival Mode',
  },
  'game.passport.festivalOn': {
    zh: '祭典燈火盛開中 ✓',
    en: 'Festival Glow Active ✓',
  },
  'game.passport.festivalOff': {
    zh: '開啟燈籠祭典',
    en: 'Activate Festival',
  },
  'game.passport.appsTitle': {
    zh: 'ChillPark 生態應用',
    en: 'ChillPark Ecosystem',
  },
  'game.passport.close': {
    zh: '關閉御朱印帳',
    en: 'Close Goshuin Passport',
  },
  'game.omikuji.eyebrow': {
    zh: '伏見稻荷秘境 · 御神籤',
    en: 'INARI SANCTUARY · OMIKUJI',
  },
  'game.omikuji.luckySpot': {
    zh: '吉地推薦',
    en: 'Lucky Spot',
  },
  'game.omikuji.luckyItem': {
    zh: '開運小物',
    en: 'Lucky Item',
  },
  'game.omikuji.travelTip': {
    zh: '旅日貼士',
    en: 'Japan Tip',
  },
  'game.omikuji.drawAgain': {
    zh: '再抽一籤',
    en: 'Draw Again',
  },
  'game.omikuji.accept': {
    zh: '收下吉籤',
    en: 'Keep Blessing',
  },
  'game.omikuji.close': {
    zh: '關閉御神籤',
    en: 'Close Omikuji slip',
  },
  'game.mobile.hop': {
    zh: '跳躍',
    en: 'Hop',
  },
  'game.mobile.hopAria': {
    zh: '輕躍跳起 (Space)',
    en: 'Hop / Jump (Space)',
  },
  'game.mobile.actIdle': {
    zh: '互動',
    en: 'Act',
  },
  'game.mobile.actAria': {
    zh: '與附近景物互動',
    en: 'Interact with nearby landmark or prop',
  },
  'game.wasd.hop': {
    zh: '跳躍',
    en: 'Hop',
  },

  // Native-Feel Mobile Touch UX Copy
  'mobile.tapToInteract': {
    zh: '輕點互動',
    en: 'Tap to interact',
  },
  'mobile.interiorHint': {
    zh: '左手推桿移動 · 右手滑動環視 · 輕點物件互動',
    en: 'Left stick to move · Drag to look · Tap objects',
  },
  'mobile.swipeDismiss': {
    zh: '向下滑動關閉',
    en: 'Swipe down to close',
  },
  'mobile.joystickAria': {
    zh: '移動方向搖桿',
    en: 'Movement joystick',
  },
  'mobile.modeShortIso': {
    zh: '全景',
    en: 'Iso',
  },
  'mobile.modeShortCutaway': {
    zh: '剖面',
    en: 'Cut',
  },
  'mobile.modeShortInterior': {
    zh: '入屋',
    en: 'Walk',
  },

  // 19 Interactive Props (Names & State-Aware Action Prompts)
  'prop.frontDoor.name': {
    zh: '正門玄關木門',
    en: 'Front Entry Door',
  },
  'prop.frontDoor.open': {
    zh: '打開正門',
    en: 'Open Front Door',
  },
  'prop.frontDoor.close': {
    zh: '關上正門',
    en: 'Close Front Door',
  },
  'prop.patioDoor.name': {
    zh: '露台落地玻璃趟門',
    en: 'Sliding Patio Door',
  },
  'prop.patioDoor.open': {
    zh: '拉開露台趟門',
    en: 'Slide Patio Door Open',
  },
  'prop.patioDoor.close': {
    zh: '關上露台趟門',
    en: 'Close Patio Door',
  },
  'prop.fireplace.name': {
    zh: '玄武岩壁爐',
    en: 'Basalt Hearth Fireplace',
  },
  'prop.fireplace.ignite': {
    zh: '點燃壁爐',
    en: 'Ignite Fireplace',
  },
  'prop.fireplace.extinguish': {
    zh: '熄滅壁爐',
    en: 'Extinguish Fireplace',
  },
  'prop.mainDimmer.name': {
    zh: '主燈調光掣',
    en: 'Main Lighting Dimmer',
  },
  'prop.mainDimmer.cycle': {
    zh: '切換室內暖光亮度',
    en: 'Cycle Warm Lighting Mood',
  },
  'prop.mainDimmer.brighten': {
    zh: '調亮室內暖光',
    en: 'Brighten Warm Lights',
  },
  'prop.vinylPlayer.name': {
    zh: '黑膠唱盤音效',
    en: 'Vinyl Soundscape Turntable',
  },
  'prop.vinylPlayer.toggle': {
    zh: '切換四季音效',
    en: 'Toggle Seasonal Soundscape',
  },
  'prop.vinylPlayer.play': {
    zh: '切換四季音效',
    en: 'Play Seasonal Soundscape',
  },
  'prop.vinylPlayer.pause': {
    zh: '暫停四季音效',
    en: 'Pause Seasonal Soundscape',
  },
  'prop.studyPc.name': {
    zh: '雙螢幕工作站',
    en: 'Dual-Monitor Workstation',
  },
  'prop.studyPc.open': {
    zh: '打開書房工作站',
    en: 'Open Study Workstation',
  },
  'prop.deskLamp.name': {
    zh: '建築師書檯燈',
    en: 'Architect Task Lamp',
  },
  'prop.deskLamp.on': {
    zh: '開啟書檯燈',
    en: 'Turn On Desk Lamp',
  },
  'prop.deskLamp.off': {
    zh: '關掉書檯燈',
    en: 'Turn Off Desk Lamp',
  },
  'prop.loftBlinds.name': {
    zh: '電動雪松木百葉窗',
    en: 'Motorized Cedar Blinds',
  },
  'prop.loftBlinds.open': {
    zh: '展開百葉窗',
    en: 'Open Cedar Blinds',
  },
  'prop.loftBlinds.close': {
    zh: '合上百葉窗',
    en: 'Close Cedar Blinds',
  },
  'prop.bedsideLamp.name': {
    zh: '暖光球形床頭燈',
    en: 'Warm Globe Bedside Lamp',
  },
  'prop.bedsideLamp.on': {
    zh: '開啟床頭燈',
    en: 'Turn On Bedside Lamp',
  },
  'prop.bedsideLamp.off': {
    zh: '關掉床頭燈',
    en: 'Turn Off Bedside Lamp',
  },
  'prop.pillBox.name': {
    zh: '智能食藥盒',
    en: 'Smart Pill Organizer',
  },
  'prop.pillBox.open': {
    zh: '打開四日食藥表',
    en: 'Open PillsReminder',
  },
  'prop.pillBox.markTaken': {
    zh: '標記今日已服藥',
    en: 'Mark Dose Taken Today',
  },
  'prop.pillBox.taken': {
    zh: '今日已服藥 ✓',
    en: 'Dose Logged Today ✓',
  },
  'prop.dumbbells.name': {
    zh: '啞鈴訓練架',
    en: 'Steel Dumbbell Rack',
  },
  'prop.dumbbells.open': {
    zh: '打開健身訓練計時',
    en: 'Open Workout Timer',
  },
  'prop.dumbbells.log': {
    zh: '紀錄今日訓練',
    en: 'Log Today’s Workout',
  },
  'prop.dumbbells.logged': {
    zh: '今日已訓練 ✓',
    en: 'Workout Logged ✓',
  },
  'prop.gardenLights.name': {
    zh: '庭園矮柱燈光',
    en: 'Garden Bollard Uplights',
  },
  'prop.gardenLights.on': {
    zh: '開啟庭園矮燈',
    en: 'Turn On Garden Uplights',
  },
  'prop.gardenLights.off': {
    zh: '關掉庭園矮燈',
    en: 'Turn Off Garden Uplights',
  },
  'prop.weatherStation.name': {
    zh: '戶外氣象站',
    en: 'Nordic Weather Station',
  },
  'prop.weatherStation.inspect': {
    zh: '查看香港即時天氣',
    en: 'Inspect Live HK Weather',
  },
  'prop.atriumPendant.name': {
    zh: '中庭麻布吊燈',
    en: 'Atrium Pendant',
  },
  'prop.atriumPendant.on': {
    zh: '開啟中庭麻布吊燈',
    en: 'Turn On Atrium Pendant',
  },
  'prop.atriumPendant.off': {
    zh: '關掉中庭麻布吊燈',
    en: 'Turn Off Atrium Pendant',
  },
  'prop.espressoBar.name': {
    zh: '特濃咖啡吧',
    en: 'Espresso Bar',
  },
  'prop.espressoBar.brew': {
    zh: '沖煮特濃咖啡',
    en: 'Brew Espresso',
  },
  'prop.espressoBar.brewing': {
    zh: '沖煮中...',
    en: 'Brewing...',
  },
  'prop.espressoBar.ready': {
    zh: '熱咖啡已備好',
    en: 'Fresh Cup Ready',
  },
  'prop.wallClock.name': {
    zh: '香港掛鐘',
    en: 'HK Wall Clock',
  },
  'prop.wallClock.toTick': {
    zh: '切換為機械跳秒',
    en: 'Switch to Quartz Tick',
  },
  'prop.wallClock.toSweep': {
    zh: '切換為滑順掃秒',
    en: 'Switch to Smooth Sweep',
  },
  'prop.terraceTub.name': {
    zh: '檜木溫泉湯池',
    en: 'Hinoki Soaking Tub',
  },
  'prop.terraceTub.on': {
    zh: '開啟檜木溫泉湯池',
    en: 'Warm Hinoki Soaking Tub',
  },
  'prop.terraceTub.off': {
    zh: '關閉檜木溫泉湯池',
    en: 'Pause Hinoki Soaking Tub',
  },
  'prop.wellnessMirror.name': {
    zh: '背光感應鏡',
    en: 'Backlit Halo Mirror',
  },
  'prop.wellnessMirror.cycle': {
    zh: '切換背光感應鏡光色',
    en: 'Cycle Mirror Halo Light',
  },
  'prop.stringLights.name': {
    zh: '露台愛迪生燈串',
    en: 'Edison String Lights',
  },
  'prop.stringLights.on': {
    zh: '點亮露台愛迪生燈串',
    en: 'Turn On Edison String Lights',
  },
  'prop.stringLights.off': {
    zh: '關掉露台愛迪生燈串',
    en: 'Turn Off Edison String Lights',
  },

  // Sub-App Portal Modal Copy
  'portal.eyebrow': {
    zh: 'CHILLPARK 生態傳送門',
    en: 'CHILLPARK ECOSYSTEM PORTAL',
  },
  'portal.close': {
    zh: '關閉視窗',
    en: 'Close dialog',
  },
  'portal.backToCabin': {
    zh: '返回木屋',
    en: 'Back to Cabin',
  },
  'portal.launchApp': {
    zh: '立即前往',
    en: 'Launch App',
  },
  'portal.study.title': {
    zh: '打開書房工作站',
    en: 'Study Dual-Screen Workstation',
  },
  'portal.study.desc': {
    zh: '從書房雙屏工作站直接切換至 ChillPark 香港智慧搵車位，或前往 1TakePass 練習香港 1A 自動波筆試。',
    en: 'Step straight from the cabin study desk into ChillPark smart HK parking or the 1TakePass HK driving written test simulator.',
  },
  'portal.chillpark.name': {
    zh: 'ChillPark',
    en: 'ChillPark',
  },
  'portal.chillpark.desc': {
    zh: '香港智慧泊車指南：搜尋目的地、比較場地收費、查看實時車位並一鍵導航。',
    en: 'Hong Kong smart parking finder with destination search, rate comparison, vacancy updates, and one-tap navigation.',
  },
  'portal.onetake.name': {
    zh: '1TakePass',
    en: '1TakePass',
  },
  'portal.onetake.desc': {
    zh: '香港私家車自動波 (1A) 甲部筆試模擬與錯題簿，涵蓋 2025–2026 最新交通例。',
    en: 'Hong Kong private car automatic (1A) written test practice & mistake book with 2025–2026 Road Users’ Code updates.',
  },
  'portal.pills.title': {
    zh: '閣樓智能食藥盒',
    en: 'Loft Smart Pill Organizer',
  },
  'portal.pills.name': {
    zh: 'PillsReminder · 四日食藥表',
    en: 'PillsReminder',
  },
  'portal.pills.desc': {
    zh: '即時標記今日木屋服藥狀態，或開啟四日食藥表追蹤早午晚睡前用藥紀錄。',
    en: 'Mark today’s dose status in the cabin or open the full 4-day PillsReminder schedule.',
  },
  'portal.workout.title': {
    zh: '訓練角落啞鈴架',
    en: 'Wellness Dumbbell Rack',
  },
  'portal.workout.name': {
    zh: 'Workout · 60 分鐘訓練計時器',
    en: 'Workout Timer',
  },
  'portal.workout.desc': {
    zh: '紀錄今日已完成訓練，或啟動 60 分鐘專注間歇訓練計時器。',
    en: 'Log today’s training session or launch the 60-minute Workout interval training timer.',
  },
} as const satisfies Record<string, BilingualEntry>;

export type I18nKey = keyof typeof STRINGS;

/**
 * Looks up a localized string for `key` and `lang` (`'zh'` | `'en'`).
 * Falls back gracefully to English or the key itself if an unknown key is passed at runtime.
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

/** Returns the localized season label (`春` / `Spring` or full poetic label). */
export function getSeasonLabel(
  season: SeasonName,
  lang: Lang,
  variant: 'short' | 'full' = 'short',
): string {
  const map = variant === 'full' ? SEASON_KEY_FULL : SEASON_KEY_SHORT;
  return t(map[season], lang);
}

const AREA_NAME_KEYS: Readonly<Record<AreaId, I18nKey>> = {
  living: 'area.living',
  study: 'area.study',
  loft: 'area.loft',
  wellness: 'area.wellness',
  deck: 'area.deck',
};

const AREA_ENTER_KEYS: Readonly<Record<AreaId, I18nKey>> = {
  living: 'area.enter.living',
  study: 'area.enter.study',
  loft: 'area.enter.loft',
  wellness: 'area.enter.wellness',
  deck: 'area.enter.deck',
};

/** Returns the localized architectural room/zone name for `areaId`. */
export function getAreaName(areaId: AreaId, lang: Lang): string {
  return t(AREA_NAME_KEYS[areaId], lang);
}

/** Returns the localized enter-room action label (e.g. `進入客廳` / `Enter Living Room`). */
export function getEnterAreaLabel(areaId: AreaId, lang: Lang): string {
  return t(AREA_ENTER_KEYS[areaId], lang);
}

/** Returns the localized view mode pill label (`微縮全景` / `Diorama`, etc.). */
export function getViewModeLabel(mode: ViewMode, lang: Lang): string {
  switch (mode) {
    case 'isometric':
      return t('hud.viewMode.isometric', lang);
    case 'cutaway':
      return t('hud.viewMode.cutaway', lang);
    case 'interior':
      return t('hud.viewMode.interior', lang);
  }
}

/** Returns compact localized view mode label for narrow mobile thumb docks. */
export function getMobileViewModeShortLabel(mode: ViewMode, lang: Lang): string {
  switch (mode) {
    case 'isometric':
      return t('mobile.modeShortIso', lang);
    case 'cutaway':
      return t('mobile.modeShortCutaway', lang);
    case 'interior':
      return t('mobile.modeShortInterior', lang);
  }
}

/**
 * Formats the minimalist English optimal telemetry range string
 * matching the architectural reference card (`Optimally: 20–24 °C`, `Optimally: 40–60 %`).
 */
export function formatOptimalRange(
  range: readonly [number, number],
  unit: '°C' | '%',
): string {
  return `Optimally: ${range[0]}–${range[1]} ${unit}`;
}

export type HearthStageLevel = 0 | 1 | 2;
export type VinylMoodKind = 'hearth' | 'rain' | 'lofi';
export type MirrorHaloLevel = 0 | 1 | 2;

interface V2PropPromptStateExtras {
  readonly hearthStage?: HearthStageLevel;
  readonly atriumPendantOn?: boolean;
  readonly espressoBrewing?: boolean;
  readonly espressoCupReady?: boolean;
  readonly clockSmoothSweep?: boolean;
  readonly terraceTubOn?: boolean;
  readonly wellnessMirrorMode?: MirrorHaloLevel;
  readonly stringLightsOn?: boolean;
}

/** Returns the localized 3-stage hearth label (`熄滅 / 微炭 / 旺火` | `Off / Embers / Roaring`). */
export function getHearthStageLabel(stage: HearthStageLevel, lang: Lang): string {
  switch (stage) {
    case 0:
      return t('hearth.stage.0', lang);
    case 1:
      return t('hearth.stage.1', lang);
    case 2:
      return t('hearth.stage.2', lang);
  }
}

/** Returns the localized vinyl soundscape mood label. */
export function getVinylMoodLabel(mood: VinylMoodKind, lang: Lang): string {
  switch (mood) {
    case 'hearth':
      return t('vinyl.mood.hearth', lang);
    case 'rain':
      return t('vinyl.mood.rain', lang);
    case 'lofi':
      return t('vinyl.mood.lofi', lang);
  }
}

/** Returns the localized backlit mirror halo mode label. */
export function getMirrorHaloLabel(mode: MirrorHaloLevel, lang: Lang): string {
  switch (mode) {
    case 0:
      return t('mirror.mode.0', lang);
    case 1:
      return t('mirror.mode.1', lang);
    case 2:
      return t('mirror.mode.2', lang);
  }
}

/** Returns the localized wall clock sweep mode label (`滑順掃秒` / `機械跳秒`). */
export function getClockSweepLabel(smoothSweep: boolean, lang: Lang): string {
  return t(smoothSweep ? 'clock.mode.sweep' : 'clock.mode.tick', lang);
}

/**
 * Resolves a state-aware interactive prompt label for any of the 19 `Prop_*` objects.
 * Example (`lang === 'zh'`):
 * - `Prop_Fireplace`: `熄滅壁爐` / `壁爐：微炭` / `點燃壁爐`
 * - `Prop_Espresso_Bar`: `沖煮特濃咖啡` / `沖煮中...` / `熱咖啡已備好`
 * - `Prop_Loft_Blinds`: `展開百葉窗` (when closed) / `合上百葉窗` (when open)
 * - `Prop_Vinyl_Player`: `暫停四季音效` / `切換四季音效`
 * - `Prop_Study_PC`: `打開書房工作站`
 */
export function getPropActionLabel(
  propName: PropNodeName,
  state: Partial<CabinState> & V2PropPromptStateExtras,
  lang: Lang,
): string {
  const v2 = state as Partial<CabinState> & V2PropPromptStateExtras;
  switch (propName) {
    case 'Prop_Front_Door':
      return t(
        state.frontDoorOpen ? 'prop.frontDoor.close' : 'prop.frontDoor.open',
        lang,
      );
    case 'Prop_Patio_Door':
      return t(
        state.patioDoorOpen ? 'prop.patioDoor.close' : 'prop.patioDoor.open',
        lang,
      );
    case 'Prop_Fireplace': {
      const stage: HearthStageLevel =
        v2.hearthStage ?? ((state.fireplaceOn ?? true) ? 2 : 0);
      if (stage === 0) return t('prop.fireplace.ignite', lang);
      if (stage === 1) {
        return `${t('prop.fireplace.name', lang)} · ${t('hearth.stage.1', lang)}`;
      }
      return t('prop.fireplace.extinguish', lang);
    }
    case 'Prop_Main_Dimmer':
      return t(
        (state.mainLightDimmer ?? 0.88) <= 0.1
          ? 'prop.mainDimmer.brighten'
          : 'prop.mainDimmer.cycle',
        lang,
      );
    case 'Prop_Vinyl_Player': {
      const playing = Boolean(state.vinylPlaying || state.audioEnabled);
      return t(
        playing ? 'prop.vinylPlayer.pause' : 'prop.vinylPlayer.toggle',
        lang,
      );
    }
    case 'Prop_Study_PC':
      return t('prop.studyPc.open', lang);
    case 'Prop_Desk_Lamp':
      return t(
        (state.deskLampOn ?? true) ? 'prop.deskLamp.off' : 'prop.deskLamp.on',
        lang,
      );
    case 'Prop_Loft_Blinds':
      return t(
        (state.loftBlindsOpen ?? 0.78) > 0.2
          ? 'prop.loftBlinds.close'
          : 'prop.loftBlinds.open',
        lang,
      );
    case 'Prop_Bedside_Lamp':
      return t(
        (state.bedsideLampOn ?? true)
          ? 'prop.bedsideLamp.off'
          : 'prop.bedsideLamp.on',
        lang,
      );
    case 'Prop_Pill_Box':
      return t('prop.pillBox.open', lang);
    case 'Prop_Dumbbells':
      return t('prop.dumbbells.open', lang);
    case 'Prop_Garden_Lights':
      return t(
        (state.gardenLightsOn ?? true)
          ? 'prop.gardenLights.off'
          : 'prop.gardenLights.on',
        lang,
      );
    case 'Prop_Weather_Station':
      return t('prop.weatherStation.inspect', lang);
    case 'Prop_Atrium_Pendant':
      return t(
        (v2.atriumPendantOn ?? true)
          ? 'prop.atriumPendant.off'
          : 'prop.atriumPendant.on',
        lang,
      );
    case 'Prop_Espresso_Bar':
      if (v2.espressoBrewing) return t('prop.espressoBar.brewing', lang);
      if (v2.espressoCupReady) return t('prop.espressoBar.ready', lang);
      return t('prop.espressoBar.brew', lang);
    case 'Prop_Wall_Clock':
      return t(
        (v2.clockSmoothSweep ?? true)
          ? 'prop.wallClock.toTick'
          : 'prop.wallClock.toSweep',
        lang,
      );
    case 'Prop_Terrace_Tub':
      return t(
        (v2.terraceTubOn ?? true)
          ? 'prop.terraceTub.off'
          : 'prop.terraceTub.on',
        lang,
      );
    case 'Prop_Wellness_Mirror': {
      const mode: MirrorHaloLevel = v2.wellnessMirrorMode ?? 1;
      return `${t('prop.wellnessMirror.name', lang)} · ${getMirrorHaloLabel(mode, lang)}`;
    }
    case 'Prop_String_Lights':
      return t(
        (v2.stringLightsOn ?? true)
          ? 'prop.stringLights.off'
          : 'prop.stringLights.on',
        lang,
      );
    default: {
      const exhaustive: never = propName;
      return String(exhaustive);
    }
  }
}

/** Returns the localized display name of a prop for badges/tooltips. */
export function getPropDisplayName(propName: PropNodeName, lang: Lang): string {
  switch (propName) {
    case 'Prop_Front_Door':
      return t('prop.frontDoor.name', lang);
    case 'Prop_Patio_Door':
      return t('prop.patioDoor.name', lang);
    case 'Prop_Fireplace':
      return t('prop.fireplace.name', lang);
    case 'Prop_Main_Dimmer':
      return t('prop.mainDimmer.name', lang);
    case 'Prop_Vinyl_Player':
      return t('prop.vinylPlayer.name', lang);
    case 'Prop_Study_PC':
      return t('prop.studyPc.name', lang);
    case 'Prop_Desk_Lamp':
      return t('prop.deskLamp.name', lang);
    case 'Prop_Loft_Blinds':
      return t('prop.loftBlinds.name', lang);
    case 'Prop_Bedside_Lamp':
      return t('prop.bedsideLamp.name', lang);
    case 'Prop_Pill_Box':
      return t('prop.pillBox.name', lang);
    case 'Prop_Dumbbells':
      return t('prop.dumbbells.name', lang);
    case 'Prop_Garden_Lights':
      return t('prop.gardenLights.name', lang);
    case 'Prop_Weather_Station':
      return t('prop.weatherStation.name', lang);
    case 'Prop_Atrium_Pendant':
      return t('prop.atriumPendant.name', lang);
    case 'Prop_Espresso_Bar':
      return t('prop.espressoBar.name', lang);
    case 'Prop_Wall_Clock':
      return t('prop.wallClock.name', lang);
    case 'Prop_Terrace_Tub':
      return t('prop.terraceTub.name', lang);
    case 'Prop_Wellness_Mirror':
      return t('prop.wellnessMirror.name', lang);
    case 'Prop_String_Lights':
      return t('prop.stringLights.name', lang);
    default: {
      const exhaustive: never = propName;
      return String(exhaustive);
    }
  }
}

export type PortalId = 'chillpark' | 'onetake' | 'pillsreminder' | 'workout';

/** Returns localized portal app description for modal cards and tooltips. */
export function getPortalDescription(portalId: PortalId, lang: Lang): string {
  switch (portalId) {
    case 'chillpark':
      return t('portal.chillpark.desc', lang);
    case 'onetake':
      return t('portal.onetake.desc', lang);
    case 'pillsreminder':
      return t('portal.pills.desc', lang);
    case 'workout':
      return t('portal.workout.desc', lang);
  }
}

/** Returns ultra-compact localized label for Japanese Sanctuary thumb-dock & minimap pills. */
export function getJapanZoneShortLabel(zoneId: JapanZoneId, lang: Lang): string {
  switch (zoneId) {
    case 'torii_plaza':
      return lang === 'zh' ? '鳥居' : 'Torii';
    case 'zen_garden':
      return lang === 'zh' ? '茶室' : 'Zen';
    case 'inari_shrine':
      return lang === 'zh' ? '神社' : 'Shrine';
    case 'onsen_grove':
      return lang === 'zh' ? '溫泉' : 'Onsen';
  }
}

/** Returns concise 2–4 char tactile action verb for `#mobile-action-btn` when near a Japanese landmark. */
export function getJapanPropActionVerb(
  propName: JapanPropNodeName,
  lang: Lang,
): string {
  switch (propName) {
    case 'Prop_Torii_Gate':
      return lang === 'zh' ? '點亮燈籠' : 'Lanterns';
    case 'Prop_Vending_Machine':
      return lang === 'zh' ? '買飲品' : 'Drink';
    case 'Prop_Jizo_Shrine':
      return lang === 'zh' ? '獻花祈福' : 'Bless';
    case 'Prop_Tea_Pavilion':
      return lang === 'zh' ? '點抹茶' : 'Matcha';
    case 'Prop_Shishi_Odoshi':
      return lang === 'zh' ? '敲鹿威' : 'Clack';
    case 'Prop_Inari_Shrine':
      return lang === 'zh' ? '搖鈴祈願' : 'Omikuji';
    case 'Prop_Ema_Board':
      return lang === 'zh' ? '掛繪馬' : 'Wish';
    case 'Prop_Onsen_Pool':
      return lang === 'zh' ? '泡柚子湯' : 'Onsen';
  }
}

/** Returns concise 2–4 char tactile action verb for `#mobile-action-btn` when near a Nordic Cabin prop. */
export function getCabinPropCompactVerb(
  propName: PropNodeName,
  state: Partial<CabinState>,
  lang: Lang,
): string {
  const zh = lang === 'zh';
  switch (propName) {
    case 'Prop_Front_Door':
      return state.frontDoorOpen ? (zh ? '關正門' : 'Close') : zh ? '開正門' : 'Open';
    case 'Prop_Patio_Door':
      return state.patioDoorOpen ? (zh ? '關趟門' : 'Close') : zh ? '開趟門' : 'Slide';
    case 'Prop_Fireplace':
      return state.fireplaceOn ? (zh ? '調壁爐' : 'Hearth') : zh ? '點壁爐' : 'Ignite';
    case 'Prop_Main_Dimmer':
      return zh ? '調暖光' : 'Dimmer';
    case 'Prop_Vinyl_Player':
      return state.vinylPlaying ? (zh ? '停黑膠' : 'Pause') : zh ? '播黑膠' : 'Vinyl';
    case 'Prop_Study_PC':
      return zh ? '工作站' : 'Desk';
    case 'Prop_Desk_Lamp':
      return zh ? '書檯燈' : 'Lamp';
    case 'Prop_Loft_Blinds':
      return zh ? '百葉窗' : 'Blinds';
    case 'Prop_Bedside_Lamp':
      return zh ? '床頭燈' : 'Lamp';
    case 'Prop_Pill_Box':
      return zh ? '食藥盒' : 'Pills';
    case 'Prop_Dumbbells':
      return zh ? '訓練架' : 'Train';
    case 'Prop_Garden_Lights':
      return zh ? '庭園燈' : 'Lights';
    case 'Prop_Weather_Station':
      return zh ? '看天氣' : 'Weather';
    case 'Prop_Atrium_Pendant':
      return zh ? '中庭燈' : 'Pendant';
    case 'Prop_Espresso_Bar':
      return zh ? '沖咖啡' : 'Brew';
    case 'Prop_Wall_Clock':
      return zh ? '切秒針' : 'Clock';
    case 'Prop_Terrace_Tub':
      return zh ? '檜木湯' : 'Tub';
    case 'Prop_Wellness_Mirror':
      return zh ? '感應鏡' : 'Mirror';
    case 'Prop_String_Lights':
      return zh ? '愛迪生' : 'Bulbs';
  }
}
