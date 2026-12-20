/**
 * Pure, tree-shakeable, zero-side-effect lazy data module for all 6
 * ChillPark Island Landmark Micro-Apps (`0 B` cold payload until first open).
 */
import type { VinylMood } from '../types/world';

export type { VinylMood };

export interface VinylMoodEntry {
  readonly id: VinylMood;
  readonly labelZh: string;
  readonly labelEn: string;
  readonly subZh: string;
  readonly subEn: string;
  readonly bpm: number;
}

export type OmikujiLuckZh = '大吉' | '中吉' | '小吉' | '吉';

export interface OmikujiFortune {
  readonly luckZh: OmikujiLuckZh;
  readonly luckEn: string;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly poemZh: string;
  readonly poemEn: string;
  readonly tipZh: string;
  readonly tipEn: string;
}

export interface IeltsWordEntry {
  readonly id: string;
  readonly word: string;
  readonly ipa: string;
  readonly pos: string;
  readonly zh: string;
  readonly en: string;
  readonly example: string;
  readonly band: '8.0' | '8.5';
}

export interface OtpFlashQuizItem {
  readonly id: string;
  readonly qZh: string;
  readonly qEn: string;
  readonly optionsZh: [string, string, string];
  readonly optionsEn: [string, string, string];
  readonly answerIndex: 0 | 1 | 2;
  readonly explainZh: string;
  readonly explainEn: string;
}

export interface WorkoutStretchStep {
  readonly sec: 15;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly cueZh: string;
  readonly cueEn: string;
}

export type BreathPhaseKind = 'inhale' | 'hold' | 'exhale';

export interface PillsBreathPhase {
  readonly phase: BreathPhaseKind;
  readonly sec: 4 | 6;
  readonly labelZh: string;
  readonly labelEn: string;
  readonly cueZh: string;
  readonly cueEn: string;
}

export interface HydrationTip {
  readonly zh: string;
  readonly en: string;
}

/** 1. `/` ChillPark HQ — 3-Mood Vinyl Ambience Selector */
export const VINYL_MOODS: readonly VinylMoodEntry[] = [
  {
    id: 'hearth',
    labelZh: '爐火微光',
    labelEn: 'Hearth Glow',
    subZh: '暖木壁爐與柔和電鋼琴和弦',
    subEn: 'Warm cedar hearth and mellow electric piano chords',
    bpm: 64,
  },
  {
    id: 'rain',
    labelZh: '海港微雨',
    labelEn: 'Harbor Rain',
    subZh: '細雨輕敲碼頭伴隨低沉爵士韻律',
    subEn: 'Soft harbor rainfall with muted jazz voicings',
    bpm: 68,
  },
  {
    id: 'lofi',
    labelZh: '午夜黑膠',
    labelEn: 'Midnight Lo-Fi',
    subZh: '慢拍黑膠微噪與深夜留聲律動',
    subEn: 'Dusty midnight vinyl crackle and chilled boom-bap',
    bpm: 74,
  },
];

/** 2. `/jp/` Sendai & Zao Onsen — 12 Tohoku Winter Omikuji Fortunes (0 kana) */
export const OMIKUJI_FORTUNES: readonly OmikujiFortune[] = [
  {
    luckZh: '大吉',
    luckEn: 'Great Blessing',
    titleZh: '藏王晴雪見樹冰',
    titleEn: 'Clear Skies Over Zao Frost Trees',
    poemZh: '曉霧初散見藍天，千峰樹冰映朝陽；露天檜木湯暖身心，此程事事順遂。',
    poemEn: 'Morning mist parts to crisp blue skies and sunlit frost trees; warm cedar waters favor every turn.',
    tipZh: '清晨搭首班纜車登頂視野最清澈，下山即泡熱湯驅寒。',
    tipEn: 'Catch the first ropeway ascent for crisp summit views, then unwind in a hot spring.',
  },
  {
    luckZh: '大吉',
    luckEn: 'Great Blessing',
    titleZh: '銀山藍調古橋燈',
    titleEn: 'Ginzan Twilight Lanterns',
    poemZh: '細雪輕飄木造街，暮色初起燈火明；一盞暖光迎遠客，喜訊與好運並至。',
    poemEn: 'Fine snow drifts past timber inns as dusk lanterns glow; warm light welcomes good fortune.',
    tipZh: '黃昏前抵達木橋取景，隨後在河畔足湯靜賞雪夜。',
    tipEn: 'Reach the wooden bridge before dusk, then soak your feet riverside as snowfall deepens.',
  },
  {
    luckZh: '大吉',
    luckEn: 'Great Blessing',
    titleZh: '秋保溪雪暖私湯',
    titleEn: 'Akiu Gorge Snowfall Soak',
    poemZh: '深谷飛瀑聽松濤，白雪落池化輕煙；心境澄明無煩擾，良緣貴人皆相逢。',
    poemEn: 'Gorge waterfalls echo through pines while snow melts into rising steam; clarity draws helpful encounters.',
    tipZh: '泡完溪景私湯宜品嚐一鍋熱騰騰冬日水芹鍋，由內暖到外。',
    tipEn: 'Follow a private valley bath with a simmering winter seri hotpot to restore warmth.',
  },
  {
    luckZh: '中吉',
    luckEn: 'Middle Blessing',
    titleZh: '松島暮色烤牡蠣',
    titleEn: 'Matsushima Dusk and Grilled Oysters',
    poemZh: '潮平島靜映紅霞，炭火微香伴海濤；不急不徐循己步，靜待花開自滿盈。',
    poemEn: 'Calm bay islands mirror crimson dusk beside charcoal oysters; unhurried steps yield quiet joy.',
    tipZh: '午後登五大堂賞海灣日落，預留充裕時間慢慢細嚐鮮烤牡蠣。',
    tipEn: 'Stroll out to Godaido before sunset and savor freshly grilled bay oysters without rushing.',
  },
  {
    luckZh: '中吉',
    luckEn: 'Middle Blessing',
    titleZh: '立石古寺千階雪',
    titleEn: 'Yamadera Thousand Snow Steps',
    poemZh: '拾級而上踏新雪，古剎鐘聲越山谷；腳踏實地終登高，眼前豁然開朗。',
    poemEn: 'Climb quiet stone steps dusted in snow as temple bells cross the valley; steady effort opens wide horizons.',
    tipZh: '換上防滑雪靴徐徐拾級而上，半途停步回望山谷雪屋最動人。',
    tipEn: 'Wear gripped winter boots, pace your climb, and pause halfway to take in the snowy valley.',
  },
  {
    luckZh: '中吉',
    luckEn: 'Middle Blessing',
    titleZh: '炭火厚切仙台味',
    titleEn: 'Charcoal-Grilled Sendai Beef Tongue',
    poemZh: '炭爐火候恰到好處，麥飯濃湯慰旅塵；凡事專注當下味，小功積累成大器。',
    poemEn: 'Crisp charcoal heat and savory oxtail broth revive weary travelers; mindful focus compounds into lasting rewards.',
    tipZh: '避開午市高峰提早入座，厚切牛舌配清甜尾湯滋味最圓滿。',
    tipEn: 'Arrive ahead of the lunch rush to enjoy thick-cut grilled tongue with clear oxtail soup.',
  },
  {
    luckZh: '小吉',
    luckEn: 'Small Blessing',
    titleZh: '仙台朝市暖豆香',
    titleEn: 'Sendai Morning Market and Edamame Shake',
    poemZh: '早市人聲帶晨暖，鮮果甜飲沁心脾；瑣碎小事多留意，細處自有好收成。',
    poemEn: 'Lively morning stalls and a sweet edamame shake brighten the chill; care for small details pays off.',
    tipZh: '早上輕裝逛仙台朝市，順道喝一杯香滑毛豆奶昔再出發。',
    tipEn: 'Wander the morning market light-handed and grab a chilled edamame shake before setting out.',
  },
  {
    luckZh: '小吉',
    luckEn: 'Small Blessing',
    titleZh: '瑞鳳古杉聽寒枝',
    titleEn: 'Zuihoden Cedar Grove',
    poemZh: '參天古杉守幽徑，朱漆彩紋映素雪；沉心靜氣蓄新力，來日步履更從容。',
    poemEn: 'Towering cedars guard quiet vermilion eaves under pale snow; calm reflection builds strength for tomorrow.',
    tipZh: '林間石階微濕，慢行細賞屋簷雕刻，靜享片刻清幽。',
    tipEn: 'Tread gently along damp cedar paths and linger over the gilded timber joinery.',
  },
  {
    luckZh: '小吉',
    luckEn: 'Small Blessing',
    titleZh: '雪嶺狐影踏輕霜',
    titleEn: 'Zao Fox Village Snow Tracks',
    poemZh: '銀林深處見茸影，寒日微晴照暖毛；保有一分童心看世，平淡日子亦生趣。',
    poemEn: 'Fluffy silhouettes dart through sunlit birch drifts; keeping a playful eye turns ordinary days bright.',
    tipZh: '山區體感較市區更冷，備妥暖包與手套，遠距靜靜賞拍更愜意。',
    tipEn: 'Mountain air bites harder than the city; pack hand warmers and photograph quietly from afar.',
  },
  {
    luckZh: '吉',
    luckEn: 'Blessing',
    titleZh: '藏王硫磺朝湯韻',
    titleEn: 'Zao Morning Sulfur Bath',
    poemZh: '晨霧氤氳乳白泉，一浸疲勞盡散消；凡事莫與急流爭，順勢而行皆安泰。',
    poemEn: 'Milky mineral springs steam in crisp dawn air, melting away fatigue; move with the current and peace follows.',
    tipZh: '泡湯前後記得補充足量溫水，每次浸泡十至十五分鐘最舒適。',
    tipEn: 'Drink warm water before and after soaking, keeping each bath to a calm ten to fifteen minutes.',
  },
  {
    luckZh: '吉',
    luckEn: 'Blessing',
    titleZh: '橫丁小館圍爐夜',
    titleEn: 'Yokocho Warm Lantern Alley',
    poemZh: '窄巷簾動傳笑語，清酒關東煮正溫；與友同席話近況，平實相伴最可貴。',
    poemEn: 'Curtains rustle along lantern-lit alleys scented with simmering broth; unpretentious company brings warmth.',
    tipZh: '入夜氣溫驟降，不妨鑽進橫丁老店吃串暖胃小菜再回酒店。',
    tipEn: 'When evening temperatures dip, slip into a cozy alley counter for hot skewers before heading back.',
  },
  {
    luckZh: '吉',
    luckEn: 'Blessing',
    titleZh: '新幹飛雪順歸途',
    titleEn: 'Snowbound Express Smooth Return',
    poemZh: '銀裝車窗掠山野，行囊滿載暖記憶；收放得宜無掛礙，下一站風景更勝前。',
    poemEn: 'Snow-covered ridges glide past the train window as warm memories fill your pack; clear roads lie ahead.',
    tipZh: '出發前覆核車次與寄行李安排，從容候車最顯旅人雅興。',
    tipEn: 'Double-check departure times and luggage storage ahead so every transfer stays effortless.',
  },
];

/** 3. `/ielts8/` Archival Tower — 16 Verbatim Band-8.0 Words from `ielts8-src/` */
export const IELTS_BAND8_WORDS: readonly IeltsWordEntry[] = [
  {
    id: 'v015',
    word: 'expedite',
    ipa: '/ˈek.spə.daɪt/',
    pos: 'verb',
    zh: '加快辦理、加速推進（程序、審批或交付）',
    en: 'accelerate the processing of; fast-track',
    example: 'Streamlining municipal planning permits would expedite the construction of affordable modular housing.',
    band: '8.0',
  },
  {
    id: 'v019',
    word: 'perpetuate',
    ipa: '/pəˈpetʃ.u.eɪt/',
    pos: 'verb',
    zh: '使（不良現象、偏見或循環）長期延續下去',
    en: 'keep alive indefinitely; reinforce ongoing cycles of',
    example: 'Unpaid internships often perpetuate class barriers by favouring graduates with family financial support.',
    band: '8.0',
  },
  {
    id: 'v023',
    word: 'reconcile',
    ipa: '/ˈrek.ən.saɪl/',
    pos: 'verb',
    zh: '調和、兼顧（看似衝突嘅目標或雙方分歧）',
    en: 'find common ground between; harmonise conflicting demands',
    example: 'Coastal planners must reconcile booming tourism revenues with fragile marine habitat protection.',
    band: '8.0',
  },
  {
    id: 'v024',
    word: 'substantiate',
    ipa: '/səbˈstæn.ʃi.eɪt/',
    pos: 'verb',
    zh: '用實證支持、證實（論點或指控）',
    en: 'support with concrete evidence; back up empirically',
    example: 'Long-term clinical trials are required to substantiate claims that wearable trackers improve sleep quality.',
    band: '8.0',
  },
  {
    id: 'v025',
    word: 'corroborate',
    ipa: '/kəˈrɒb.ə.reɪt/',
    pos: 'verb',
    zh: '佐證、印證（以獨立證據進一步確認說法）',
    en: 'independently confirm; verify through separate evidence',
    example: 'Satellite thermal imagery corroborated ground surveys showing accelerating glacier retreat across central Asia.',
    band: '8.0',
  },
  {
    id: 'v032',
    word: 'warrant',
    ipa: '/ˈwɒr.ənt/',
    pos: 'verb',
    zh: '值得、有必要（採取某行動或關注）',
    en: 'justify taking action; merit careful attention',
    example: 'Rising youth anxiety levels warrant closer scrutiny of how social platforms design endless scroll features.',
    band: '8.0',
  },
  {
    id: 'v034',
    word: 'preclude',
    ipa: '/prɪˈkluːd/',
    pos: 'verb',
    zh: '排除…的可能性、令…無法實現',
    en: 'rule out completely; prevent from occurring',
    example: 'Emphasising vocational apprenticeships does not preclude students from pursuing academic degrees later in life.',
    band: '8.0',
  },
  {
    id: 'v048',
    word: 'circumvent',
    ipa: '/ˌsɜː.kəmˈvent/',
    pos: 'verb',
    zh: '規避、繞過（法例、限制或審查漏洞）',
    en: 'find a way around; bypass restrictions',
    example: 'Multinational technology platforms occasionally relocate regional subsidiaries to circumvent strict domestic privacy legislation.',
    band: '8.0',
  },
  {
    id: 'v058',
    word: 'ubiquitous',
    ipa: '/juːˈbɪk.wɪ.təs/',
    pos: 'adj',
    zh: '無所不在的、到處都見到（多指現代科技或現象）',
    en: 'found everywhere simultaneously; omnipresent',
    example: 'Contactless payment terminals have become virtually ubiquitous across urban transit stations and street markets.',
    band: '8.0',
  },
  {
    id: 'v068',
    word: 'prohibitive',
    ipa: '/prəˈhɪb.ɪ.tɪv/',
    pos: 'adj',
    zh: '（費用或門檻）高到令人望而卻步的',
    en: 'excessively costly so as to deter; unaffordable for most',
    example: 'Prohibitive childcare fees force many skilled parents out of full-time employment during early parenthood.',
    band: '8.0',
  },
  {
    id: 'v077',
    word: 'arbitrary',
    ipa: '/ˈɑː.bɪ.trər.i/',
    pos: 'adj',
    zh: '武斷隨意的、缺乏客觀準則或理性依據的',
    en: 'based on whim rather than reason; unjustified and inconsistent',
    example: 'Setting an arbitrary mandatory retirement age overlooks huge variations in individual health and capability.',
    band: '8.0',
  },
  {
    id: 'v084',
    word: 'contentious',
    ipa: '/kənˈten.ʃəs/',
    pos: 'adj',
    zh: '引起激烈爭議的、備受爭議的',
    en: 'likely to provoke heated debate; hotly disputed',
    example: 'Replacing university grants with income-contingent loans remains a deeply contentious topic in public policy.',
    band: '8.0',
  },
  {
    id: 'v151',
    word: 'ramification',
    ipa: '/ˌræm.ɪ.fɪˈkeɪ.ʃən/',
    pos: 'noun',
    zh: '連鎖後果、深遠影響（通常指複雜且未預料到的結果）',
    en: 'unintended consequences; complex knock-on effects',
    example: 'Raising the retirement age without retraining subsidies carries profound social ramifications for manual workers.',
    band: '8.0',
  },
  {
    id: 'v165',
    word: 'nuance',
    ipa: '/ˈnjuː.ɑːns/',
    pos: 'noun',
    zh: '細微差別、微妙含義（避免非黑即白判斷的細節）',
    en: 'fine shade of meaning; subtle distinction',
    example: 'Automated translation tools still struggle to convey the emotional nuances embedded in literary idioms.',
    band: '8.0',
  },
  {
    id: 'v166',
    word: 'caveat',
    ipa: '/ˈkæv.i.æt/',
    pos: 'noun',
    zh: '但書、附帶條件或警告（提醒結論並非絕對成立）',
    en: 'qualifying condition; cautionary note',
    example: 'Remote learning widens access to degrees, though with the important caveat that reliable internet is essential.',
    band: '8.0',
  },
  {
    id: 'v190',
    word: 'efficacy',
    ipa: '/ˈef.ɪ.kə.si/',
    pos: 'noun',
    zh: '成效、效力（政策、療法或措施實際達成預期效果的能力）',
    en: 'proven effectiveness; power to produce results',
    example: 'Longitudinal studies cast doubt on the long-term efficacy of punitive detention in reducing youth reoffending.',
    band: '8.0',
  },
];

/** 4. `/1takepass/` Driving Overpass — 12 Authentic HK 1A Exam Questions from `1takepass/` */
export const OTP_FLASH_QUIZ: readonly OtpFlashQuizItem[] = [
  {
    id: 'q01',
    qZh: '駕駛考試的視力標準，須在充足光線下清楚讀出相距多遠的車牌號碼？',
    qEn: 'Under the HK driving eyesight test, from what distance must you clearly read a licence plate in good daylight?',
    optionsZh: ['18 米', '23 米', '30 米'],
    optionsEn: ['18 metres', '23 metres', '30 metres'],
    answerIndex: 1,
    explainZh: '法定視力標準為相距 23 米讀出車牌（約兩架雙層巴士長度），須戴眼鏡才達標者駕車必戴。',
    explainEn: 'The statutory eyesight standard is 23 metres (about two double-decker buses); corrective lenses are mandatory if needed to pass.',
  },
  {
    id: 'q02',
    qZh: '體內酒精比例的法定上限（每 100 毫升）哪一組正確？',
    qEn: 'Which set states the legal alcohol limit per 100 ml of breath, blood, and urine in Hong Kong?',
    optionsZh: [
      '呼氣 22 微克／血液 50 毫克／尿液 67 毫克',
      '呼氣 50 微克／血液 22 毫克／尿液 67 毫克',
      '呼氣 22 微克／血液 67 毫克／尿液 50 毫克',
    ],
    optionsEn: [
      'Breath 22 µg / Blood 50 mg / Urine 67 mg',
      'Breath 50 µg / Blood 22 mg / Urine 67 mg',
      'Breath 22 µg / Blood 67 mg / Urine 50 mg',
    ],
    answerIndex: 0,
    explainZh: '法定上限由細到大為呼氣 22 微克、血液 50 毫克、尿液 67 毫克（每 100 毫升）。',
    explainEn: 'Statutory limits rise in order: 22 µg in breath, 50 mg in blood, or 67 mg in urine per 100 ml.',
  },
  {
    id: 'q03',
    qZh: '自動波私家車司機如須下車協助乘客上落，離開前必須做甚麼？',
    qEn: 'Before stepping out of an automatic private car to help a passenger, what must the driver do?',
    optionsZh: [
      '入空波（N 波）並拉緊停泊制動器，無須熄匙',
      '關掉引擎、入泊車波（P 波），並拉緊停泊制動器',
      '亮起危險警告燈並入泊車波，引擎可繼續運轉',
    ],
    optionsEn: [
      'Shift to Neutral (N) and pull the handbrake without switching off',
      'Switch off the engine, select Park (P), and firmly apply the parking brake',
      'Turn on hazard lights in Park (P) while leaving the engine running',
    ],
    answerIndex: 1,
    explainZh: '離車前必須關掉引擎、自動波入 P 波並拉緊停泊制動器，以防車輛溜後或溜前。',
    explainEn: 'Always switch off the engine, select Park (P), and apply the parking brake firmly before leaving the vehicle.',
  },
  {
    id: 'q04',
    qZh: '私家車輪胎胎紋最少須有多深，並蓋過輪胎多少寬度？',
    qEn: 'What is the minimum legal tyre tread depth and tread width coverage for a private car?',
    optionsZh: [
      '深 1 毫米，蓋過四分三寬度',
      '深 2 毫米，蓋過二分一寬度',
      '深 1.5 毫米，蓋過整個輪胎寬度',
    ],
    optionsEn: [
      'At least 1 mm deep across three-quarters of the tread width',
      'At least 2 mm deep across half of the tread width',
      'At least 1.5 mm deep across the full tyre width',
    ],
    answerIndex: 0,
    explainZh: '胎紋最少須深 1 毫米，且起碼蓋過輪胎四分三（3/4）寬度，維持濕地排水與抓地力。',
    explainEn: 'Tyre grooves must be at least 1 mm deep across at least three-quarters (3/4) of the tread breadth.',
  },
  {
    id: 'q05',
    qZh: '私家車駕駛人在以下哪種情況可獲免佩戴安全帶？',
    qEn: 'Under which situation is a private car driver legally exempt from wearing a seat belt?',
    optionsZh: [
      '懷孕滿六個月的女司機',
      '進行涉及倒車的操作時（如三手軚掉頭或倒車泊位）',
      '在限速 50 公里的屋邨路短程行駛',
    ],
    optionsEn: [
      'A driver who is six months pregnant',
      'Carrying out a manoeuvre involving reversing (such as a three-point turn or reverse parking)',
      'Driving a short distance on a 50 km/h estate road',
    ],
    answerIndex: 1,
    explainZh: '僅進行涉及倒車操作時可免佩戴安全帶；懷孕婦女須照常正確佩戴，並無自動豁免。',
    explainEn: 'Only manoeuvres involving reversing carry an exemption; pregnant drivers must still wear a seat belt properly.',
  },
  {
    id: 'q08',
    qZh: '私家車暫准駕駛執照（前後掛「P」牌）的法定限制，哪項正確？',
    qEn: 'Which restriction accurately applies to a Hong Kong Probationary ("P"-plate) private car driver?',
    optionsZh: [
      '暫准期至少 12 個月，即使道路限速逾 70 公里仍不可超 70 公里',
      '暫准期為 6 個月，在快速公路任何情況不可超車',
      '暫准期內不可載客，亦不可夜間駕駛',
    ],
    optionsEn: [
      'At least 12 months probation, capped at 70 km/h even when the road limit is higher',
      '6 months probation, with overtaking banned on all expressways',
      'No passengers and no night driving permitted during probation',
    ],
    answerIndex: 0,
    explainZh: '私家車 P 牌至少 12 個月、前後掛 P、極速 70 km/h，且三線以上快速公路禁行最右線（右出除外）。',
    explainEn: 'Probation lasts at least 12 months with front/rear P-plates, a strict 70 km/h cap, and no rightmost lane on 3+ lane expressways.',
  },
  {
    id: 'q131',
    qZh: '根據 2025 年 11 月 1 日生效的私家車兒童束縛設備新法例，哪類兒童前後座皆須使用認可兒童束縛設備？由誰負責？',
    qEn: 'Under the HK child restraint law effective 1 Nov 2025, which children must use an approved restraint in private cars, and who is legally responsible?',
    optionsZh: [
      '8 歲以下且身高未達 1.35 米的兒童（前後座皆須使用）；法律責任在於司機',
      '只限未滿 3 歲且坐前座的幼童，後座獲豁免；法律責任在於家長',
      '12 歲以下一律須使用，並同樣強制適用於的士及專營巴士',
    ],
    optionsEn: [
      'Children under age 8 and under 1.35 m tall (front and rear seats); the driver bears legal liability',
      'Only children under age 3 in the front seat, with rear seats exempt; the parent is liable',
      'All children under age 12, including mandatory use on taxis and franchised buses',
    ],
    answerIndex: 0,
    explainZh: '2025 年 11 月起生效新例規定，8 歲以下且未達 1.35 米兒童乘私家車前後座均須用認可兒童束縛設備，違例由司機負責。',
    explainEn: 'Since 1 Nov 2025, children under age 8 and under 1.35 m must use an approved restraint in both front and rear private-car seats, and the driver is liable.',
  },
  {
    id: 'q133',
    qZh: '根據 2026 年 1 月 25 日生效的新法例，私家車行駛時司機前方最多可擺放多少部流動電訊設備（手機／平板）？屏幕對角上限多少？',
    qEn: 'Under the HK law effective 25 Jan 2026, how many mobile devices may sit in front of a driver while driving, and what is the diagonal screen cap?',
    optionsZh: [
      '不可多於 3 部，每部屏幕對角長度不可大於 25 厘米',
      '不可多於 2 部，每部屏幕對角長度不可大於 19 厘米，且不得阻礙視線或後視鏡',
      '不限數量與尺寸，只要行車時沒有手持或夾於頭肩之間即可',
    ],
    optionsEn: [
      'No more than 3 devices, each with a diagonal screen no larger than 25 cm',
      'No more than 2 devices, each with a diagonal screen up to 19 cm and not obstructing the view or mirrors',
      'Unlimited count and size as long as no device is handheld or wedged at the shoulder',
    ],
    answerIndex: 1,
    explainZh: '2026 年 1 月起生效新例限制司機前方最多擺放 2 部流動電訊設備，每部對角長度上限 19 厘米且不得阻礙視線，行車時亦嚴禁手持。',
    explainEn: 'From 25 Jan 2026, drivers may mount at most 2 mobile devices up to 19 cm diagonal without blocking sightlines or mirrors, alongside the handheld ban.',
  },
  {
    id: 'q134',
    qZh: '判斷「兩秒距程」規則時，應該怎樣測試自己是否跟車太貼？',
    qEn: 'How should you apply the two-second rule to check whether you are tailgating the vehicle ahead?',
    optionsZh: [
      '與前車保持剛好一輛私家車的車身距離即可',
      '只須看見前車兩個車尾燈即代表距離足夠',
      '見前車經過路旁標記時，正常語速說「一千零一、一千零二」，若未說完已到達該標記即屬太近',
    ],
    optionsEn: [
      'Keep exactly one car length behind the vehicle in front at any speed',
      'Verify that both rear brake lamps of the vehicle ahead remain visible',
      'Pick a roadside marker as the vehicle ahead passes it and say "one thousand and one, one thousand and two"; reaching it sooner means you are too close',
    ],
    answerIndex: 2,
    explainZh: '選定固定路旁標記並正常語速默數約兩秒，未數完已到達即跟車太貼；雨天或路況欠佳時應倍增至四秒或更長。',
    explainEn: 'Count roughly two seconds past a fixed landmark; arriving early means tailgating. In wet or poor conditions, double the gap to four seconds or more.',
  },
  {
    id: 'q136',
    qZh: '駛入迴旋處時，除非道路標記另有規定，必須遵守哪兩項基本原則？',
    qEn: 'When entering a roundabout in Hong Kong, unless road markings direct otherwise, which two core rules apply?',
    optionsZh: [
      '只要打了方向燈便可直接匯入，迴旋處內車輛須讓你',
      '轉右駛入，並由先到達路口的車輛先行',
      '轉左駛入，並讓路給已在迴旋處內從右方駛來的車輛',
    ],
    optionsEn: [
      'Signal early to claim priority so vehicles inside the roundabout yield to you',
      'Turn right into the roundabout and follow a first-come, first-served order',
      'Turn left to enter and give way to vehicles already in the roundabout coming from your right',
    ],
    answerIndex: 2,
    explainZh: '香港迴旋處一律靠左駛入順時針行駛，未進入的車輛必須讓路給迴旋處內從右方駛來的車輛。',
    explainEn: 'Enter left to circulate clockwise and always yield to traffic already inside the roundabout approaching from your right.',
  },
  {
    id: 'q143',
    qZh: '當路口交通燈由「綠燈」剛轉為「單一黃燈」時，正確做法是？',
    qEn: 'When a traffic signal changes from green to a steady single amber light, what is the proper response?',
    optionsZh: [
      '黃燈代表可以安全繼續直行無須減速',
      '立即加速衝過停車線以免滯留路口',
      '必須在停車線前停車，除非車輛十分接近路口致突然停車可能引致意外',
    ],
    optionsEn: [
      'Proceed straight through at the same speed since amber means caution only',
      'Accelerate promptly across the stop line to avoid stopping in the junction',
      'Stop before the stop line unless you are so close that stopping suddenly could cause an accident',
    ],
    answerIndex: 2,
    explainZh: '單一黃燈的意思是停車，唯一例外是距離太近以致急剎會引致危險，才應小心駛過。',
    explainEn: 'A steady amber light means stop; proceed cautiously only if you are too close to stop safely without causing a collision.',
  },
  {
    id: 'q150',
    qZh: '在「雙白線」路段（即使靠近你一邊是虛線），關於停車與跨越的規定，哪項正確？',
    qEn: 'Along a double white line stretch (even with a broken line on your side), which statement on stopping and crossing is correct?',
    optionsZh: [
      '為避開突然衝出的障礙物以防意外，亦絕對不可跨越雙白線',
      '只要靠近你一邊是虛線，即可隨時在該處泊車過夜',
      '雙白線旁不應停車，若附近無方便停車處僅可暫停片刻上落客貨；為避免意外或遵從警員指揮亦可越過',
    ],
    optionsEn: [
      'Never cross double white lines even when swerving to avoid a sudden hazard',
      'Overnight parking is freely allowed wherever the line nearest your lane is broken',
      'Do not park beside double white lines (only brief loading if no nearby bay exists); crossing is allowed to avoid an accident or obey a police officer',
    ],
    answerIndex: 2,
    explainZh: '雙白線旁不應停車（無方便停車處時僅可暫停片刻上落客貨），而為避免意外或遵從警員指揮時可越過雙白線。',
    explainEn: 'Avoid stopping beside double white lines except briefly to pick up or set down when no bay is nearby; you may cross to prevent an accident or follow police directions.',
  },
];

/** 5. `/workout/` Sunlit Athletic Studio — 4 Sequential 15s Desk-Stretch Steps (60s Total) */
export const WORKOUT_STRETCH_STEPS: readonly WorkoutStretchStep[] = [
  {
    sec: 15,
    titleZh: '頸側舒緩伸展',
    titleEn: 'Lateral Neck Release',
    cueZh: '雙肩下沉放鬆，頭輕輕倒向一側並保持平穩呼吸，左右各舒展數秒。',
    cueEn: 'Drop both shoulders low, gently tilt ear toward shoulder, and breathe smoothly on each side.',
  },
  {
    sec: 15,
    titleZh: '肩胛後旋開展',
    titleEn: 'Shoulder Blade Rolls',
    cueZh: '雙肩由前向上再向後畫圓，緩慢打開緊繃斜方肌與胸前肌群。',
    cueEn: 'Roll both shoulders up, back, and down in slow circles to release upper-back tension.',
  },
  {
    sec: 15,
    titleZh: '胸椎挺背延展',
    titleEn: 'Seated Thoracic Open',
    cueZh: '十指於身後輕扣或雙肘向後展開，微抬胸口令上背自然拉直。',
    cueEn: 'Clasp hands behind you or draw elbows back, gently lifting the sternum to open the chest.',
  },
  {
    sec: 15,
    titleZh: '前臂與手腕伸展',
    titleEn: 'Forearm and Wrist Flex',
    cueZh: '一手向前伸直掌心朝前，另一手輕拉指尖回向身體，紓緩長時間打字疲勞。',
    cueEn: 'Extend one arm forward with palm out and gently draw fingertips back to ease desk fatigue.',
  },
];

/** 6. `/pillsreminder/` Botanical Apothecary — 4-4-6 Calm Breathing & Hydration Reminders */
export const PILLS_BREATH_PHASES: readonly PillsBreathPhase[] = [
  {
    phase: 'inhale',
    sec: 4,
    labelZh: '緩慢吸氣',
    labelEn: 'Inhale Slowly',
    cueZh: '以鼻輕吸四秒，感受腹部隨氣息安穩膨脹。',
    cueEn: 'Draw a steady four-second breath through your nose as your belly softens.',
  },
  {
    phase: 'hold',
    sec: 4,
    labelZh: '平靜屏息',
    labelEn: 'Hold Gently',
    cueZh: '放鬆雙眉與牙關，平靜停留四秒，讓心率慢下來。',
    cueEn: 'Unclench your jaw and brow, holding lightly for four calm seconds.',
  },
  {
    phase: 'exhale',
    sec: 6,
    labelZh: '綿長呼氣',
    labelEn: 'Exhale Fully',
    cueZh: '微抿雙唇徐徐呼出六秒，將肩頸繃緊一併釋放。',
    cueEn: 'Release through pursed lips for six slow seconds, letting shoulder tension melt.',
  },
];

export const HYDRATION_TIPS: readonly HydrationTip[] = [
  {
    zh: '先喝半杯溫開水，讓喉嚨與精神同步回神。',
    en: 'Take a slow half-glass of warm water to steady both throat and focus.',
  },
  {
    zh: '服藥宜配足量清水，避免以濃茶或咖啡直接送服。',
    en: 'Pair daily medication with plain water rather than strong tea or coffee.',
  },
  {
    zh: '午後容易專注過久，每小時輕飲數口更能維持專注力。',
    en: 'Small hourly sips sustain afternoon clarity better than drinking only once parched.',
  },
  {
    zh: '睡前一小時飲幾口暖水潤喉，讓晚間作息保持安穩。',
    en: 'A few warm sips an hour before bed soothe dryness without disrupting restful sleep.',
  },
];
