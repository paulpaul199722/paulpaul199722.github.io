#!/usr/bin/env node
/**
 * Deterministically parses `~/Downloads/V3-IG完整清單-地方加食物 (1).md`
 * into `jp-src/src/data/igVault.json`:
 *   - 49 places (original 48 + 榴岡天満宮 `place-tsutsujigaoka-tenmangu`)
 *   - 26 foods
 *   - 3 neutral `sharedPicks` groups (18 deduplicated curated links, zero personal names)
 *
 * Usage:
 *   node scripts/parse-ig-list.mjs [--input /path/to/markdown]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_INPUT = path.join(os.homedir(), 'Downloads', 'V3-IG完整清單-地方加食物 (1).md');
const OUTPUT_PATH = path.resolve(__dirname, '../src/data/igVault.json');

/**
 * Canonical definitions for the 48 main places in exact markdown appearance order.
 * A 49th place (`place-tsutsujigaoka-tenmangu`) is added from the shared picks section.
 */
const PLACE_DEFS = [
  // Section 1: 住宿 + Day 1 (13 places)
  {
    match: /Dormy Inn 仙台站前/,
    id: 'place-dormy-ekimae',
    dayId: 'D1',
    category: 'stay',
    name: 'Dormy Inn 仙台站前',
    jpName: '天然温泉 萩の湯 ドーミーイン仙台駅前',
    note: '主宿 · 免費宵夜拉麵與浴場',
  },
  {
    match: /藏王溫泉 若松屋|和歌の宿 わかまつや/,
    id: 'place-wakamatsuya',
    dayId: 'D3',
    category: 'stay',
    name: '和歌の宿 わかまつや',
    jpName: '和歌の宿 わかまつや',
    note: '藏王若松屋 · 24h 免費貸切私湯',
  },
  {
    match: /Dormy Inn 仙台ANNEX/,
    id: 'place-dormy-annex',
    dayId: 'D1',
    category: 'stay',
    name: 'Dormy Inn 仙台 ANNEX',
    jpName: '天然温泉 青葉の湯 ドーミーイン仙台ANNEX',
    note: '備用宿 · 露天石風呂與桑拿',
  },
  {
    match: /Daiwa Roynet 仙台西口 PREMIER/,
    id: 'place-daiwa-roynet',
    dayId: 'D1',
    category: 'stay',
    name: 'Daiwa Roynet 仙台西口 PREMIER',
    jpName: 'ダイワロイネットホテル仙台西口 PREMIER',
    note: '備用宿 · 仙台站西口商務酒店',
  },
  {
    match: /Hotel Metropolitan 仙台 East/,
    id: 'place-metropolitan-east',
    dayId: 'D1',
    category: 'stay',
    name: 'Hotel Metropolitan 仙台 East',
    jpName: 'ホテルメトロポリタン仙台イースト',
    note: '備用宿 · 直結仙台站東口',
  },
  {
    match: /五感の湯 つるや/,
    id: 'place-tsuruya-zao',
    dayId: 'D3',
    category: 'stay',
    name: '五感の湯 つるや',
    jpName: '五感の湯 つるや',
    note: '藏王備用 · 貸切強酸性硫磺泉',
  },
  {
    match: /深山荘 高見屋/,
    id: 'place-miyamaso-takamiya',
    dayId: 'D3',
    category: 'stay',
    name: '深山荘 高見屋',
    jpName: '深山荘 高見屋',
    note: '藏王備用 · 百年溫泉木造旅館',
  },
  {
    match: /仙台機場｜仙台空港/,
    id: 'place-sendai-airport',
    dayId: 'D1',
    category: 'transit',
    name: '仙台機場',
    jpName: '仙台空港',
    note: '機場線 25 分鐘直達仙台站',
  },
  {
    match: /JR 仙台站｜JR仙台駅/,
    id: 'place-jr-sendai',
    dayId: 'D1',
    category: 'transit',
    name: 'JR 仙台站',
    jpName: 'JR仙台駅',
    note: '東北新幹線與美食轉乘樞紐',
  },
  {
    match: /ずんだ茶寮（毛豆奶昔）/,
    id: 'place-zunda-saryo',
    dayId: 'D1',
    category: 'food',
    name: 'ずんだ茶寮 仙台站小径店',
    jpName: 'ずんだ茶寮 仙台駅ずんだ小径店',
    note: '站內 3F 必飲招牌毛豆奶昔',
  },
  {
    match: /買雪地裝備/,
    id: 'place-snow-gear',
    dayId: 'D1',
    category: 'spot',
    name: '雪地裝備採購（Loft・Mont-bell・Donki）',
    jpName: '仙台ロフト・モンベル仙台店',
    note: '站西口補齊冰爪與保暖裝備',
  },
  {
    match: /牛たん料理 閣/,
    id: 'place-kaku-gyutan',
    dayId: 'D1',
    category: 'food',
    name: '牛たん料理 閣 ブランドーム本店',
    jpName: '牛たん料理 閣 ブランドーム本店',
    note: 'TableCheck 網訂厚切炭燒牛舌',
  },
  {
    match: /青山文庫 Cafe/,
    id: 'place-aoyama-bunko',
    dayId: 'D1',
    category: 'food',
    name: '喫茶と食事 青山文庫',
    jpName: '喫茶と食事 青山文庫',
    note: '書牆復古喫茶與手沖咖啡',
  },

  // Section 2: Day 2 (山寺+銀山) + Day 3 (藏王) (9 places)
  {
    match: /JR山寺站/,
    id: 'place-jr-yamadera',
    dayId: 'D2',
    category: 'transit',
    name: 'JR 山寺站',
    jpName: 'JR山寺駅',
    note: '仙山線步行 5 分到登山口',
  },
  {
    match: /山寺（寶珠山立石寺／五大堂）/,
    id: 'place-yamadera-temple',
    dayId: 'D2',
    category: 'spot',
    name: '宝珠山 立石寺（山寺・五大堂）',
    jpName: '宝珠山 立石寺・山寺 五大堂',
    note: '1015 級雪階 · 五大堂前除冰爪',
  },
  {
    match: /JR山形站/,
    id: 'place-jr-yamagata',
    dayId: 'D2',
    category: 'transit',
    name: 'JR 山形站',
    jpName: 'JR山形駅',
    note: '轉乘山形新幹線與便當補給',
  },
  {
    match: /JR大石田站/,
    id: 'place-jr-oishida',
    dayId: 'D2',
    category: 'transit',
    name: 'JR 大石田站',
    jpName: 'JR大石田駅',
    note: 'Suica 範圍外 · 銀山轉車點',
  },
  {
    match: /銀山溫泉｜銀山温泉/,
    id: 'place-ginzan-onsen',
    dayId: 'D2',
    category: 'spot',
    name: '銀山溫泉',
    jpName: '銀山温泉',
    note: '黃昏煤氣燈雪夜溫泉街',
  },
  {
    match: /仙台站東口76號巴士站／藏王溫泉巴士總站/,
    id: 'place-zao-bus-terminal',
    dayId: 'D3',
    category: 'transit',
    name: '仙台東口 76 號巴士站／藏王溫泉巴士總站',
    jpName: '仙台駅東口76番・蔵王温泉バスターミナル',
    note: '直行藏王巴士 · 12/29 搶票',
  },
  {
    match: /藏王纜車＋日間樹冰/,
    id: 'place-zao-ropeway',
    dayId: 'D3',
    category: 'spot',
    name: '藏王纜車・日間樹冰',
    jpName: '蔵王ロープウェイ・樹氷',
    note: 'Asoview 優先票上地藏山頂',
  },
  {
    match: /藏王樹冰夜間點燈／雪上車幻想回廊/,
    id: 'place-zao-night-cruiser',
    dayId: 'D3',
    category: 'spot',
    name: '藏王樹冰夜間點燈・雪上車幻想回廊',
    jpName: '蔵王樹氷ライトアップ・樹氷幻想回廊',
    note: '1/22 搶 20:00 夜間雪上車',
  },
  {
    match: /藏王溫泉街｜蔵王温泉街/,
    id: 'place-zao-onsen-street',
    dayId: 'D3',
    category: 'spot',
    name: '藏王溫泉街',
    jpName: '蔵王温泉街',
    note: '高湯通散步 · 強酸性硫磺泉',
  },

  // Section 3: Day 4 (松島+仙台) (8 places)
  {
    match: /JR松島海岸站/,
    id: 'place-jr-matsushima-kaigan',
    dayId: 'D4',
    category: 'transit',
    name: 'JR 松島海岸站',
    jpName: 'JR松島海岸駅',
    note: '仙石線步行可達碼頭與魚市場',
  },
  {
    match: /海鮮・浜焼き 牡蠣将/,
    id: 'place-matsushima-kakimasa',
    dayId: 'D4',
    category: 'food',
    name: '海鮮・浜焼き 牡蠣将',
    jpName: '海鮮・浜焼き 牡蠣将',
    note: '現蒸大蠔與炭火浜焼き海鮮',
  },
  {
    match: /松島魚市場｜松島さかな市場/,
    id: 'place-matsushima-fish-market',
    dayId: 'D4',
    category: 'food',
    name: '松島魚市場',
    jpName: '松島さかな市場',
    note: '三陸海鮮丼與炭烤大牡蠣',
  },
  {
    match: /燒蠔屋｜焼きがきハウス/,
    id: 'place-matsushima-yakigaki',
    dayId: 'D4',
    category: 'food',
    name: '松島燒蠔屋',
    jpName: '松島 焼きがきハウス',
    note: '45 分鐘炭爐燒牡蠣放題',
  },
  {
    match: /松島五大堂｜松島 五大堂/,
    id: 'place-matsushima-godaido',
    dayId: 'D4',
    category: 'spot',
    name: '松島 五大堂',
    jpName: '松島 五大堂',
    note: '紅透橋連島 · 松島地標佛堂',
  },
  {
    match: /瑞巖寺｜瑞巌寺/,
    id: 'place-matsushima-zuiganji',
    dayId: 'D4',
    category: 'spot',
    name: '國寶 瑞巖寺',
    jpName: '瑞巌寺',
    note: '伊達政宗菩提寺 · 杉木參道',
  },
  {
    match: /松島遊覽船（仁王丸）/,
    id: 'place-matsushima-cruise',
    dayId: 'D4',
    category: 'spot',
    name: '松島遊覽船（仁王丸）',
    jpName: '松島島巡り観光船',
    note: '50 分鐘漫遊松島灣 260 小島',
  },
  {
    match: /米澤牛燒肉 仔虎 仙台站前店/,
    id: 'place-kotora-ekimae',
    dayId: 'D4',
    category: 'food',
    name: '米沢牛焼肉 仔虎 仙台駅前店',
    jpName: '米沢牛焼肉 仔虎 仙台駅前店',
    note: '提早 3–4 週訂 19:00 燒肉',
  },

  // Section 4: Day 5 (秋保+仙台) (9 places)
  {
    match: /秋保大瀑布｜秋保大滝/,
    id: 'place-akiu-otaki',
    dayId: 'D5',
    category: 'spot',
    name: '秋保大瀑布',
    jpName: '秋保大滝',
    note: '日本三名瀑 · 冬季雪瀑景致',
  },
  {
    match: /秋保華乃湯｜秋保温泉 ホテル華乃湯/,
    id: 'place-akiu-hananoyu',
    dayId: 'D5',
    category: 'spot',
    name: '秋保溫泉 ホテル華乃湯',
    jpName: '秋保温泉 ホテル華乃湯',
    note: '秋保華乃湯 · 11:30 貸切私湯',
  },
  {
    match: /秋保酒莊｜秋保ワイナリー/,
    id: 'place-akiu-winery',
    dayId: 'D5',
    category: 'food',
    name: '秋保酒莊',
    jpName: '秋保ワイナリー',
    note: '葡萄園午餐與葡萄酒試飲',
  },
  {
    match: /主婦之店さいち 紅豆飯糰/,
    id: 'place-akiu-saichi',
    dayId: 'D5',
    category: 'food',
    name: '主婦の店 さいち',
    jpName: '主婦の店 さいち',
    note: '當地傳奇手作秋保紅豆萩餅',
  },
  {
    match: /磊磊峽／覗橋｜磊々峡/,
    id: 'place-akiu-rairaikyo',
    dayId: 'D5',
    category: 'spot',
    name: '磊磊峽・覗橋',
    jpName: '磊々峡',
    note: '溪谷散策與覗橋心形岩穴',
  },
  {
    match: /定禪寺通／一番町/,
    id: 'place-jozenji-ichibancho',
    dayId: 'D5',
    category: 'spot',
    name: '定禪寺通・一番町',
    jpName: '定禅寺通・一番町',
    note: '櫸木林蔭道與仙台中心商圈',
  },
  {
    match: /星山珈琲店本店｜ホシヤマ珈琲店 本店/,
    id: 'place-hoshiyama-coffee',
    dayId: 'D5',
    category: 'food',
    name: 'ホシヤマ珈琲店 本店',
    jpName: 'ホシヤマ珈琲店 本店',
    note: '星山復古喫茶 · 百款骨瓷杯牆',
  },
  {
    match: /S-PAL仙台｜エスパル仙台/,
    id: 'place-spal-sendai',
    dayId: 'D5',
    category: 'spot',
    name: 'S-PAL 仙台',
    jpName: 'エスパル仙台',
    note: '仙台站直結 · B1 手信與地庫',
  },
  {
    match: /伊達のいろり焼蔵の庄 水芹鍋/,
    id: 'place-kuranosho',
    dayId: 'D5',
    category: 'food',
    name: '伊達のいろり焼 蔵の庄',
    jpName: '伊達のいろり焼 蔵の庄',
    note: '週日照常營業 · 冬季仙台水芹鍋',
  },

  // Section 5: Day 6 (3 spots) + BACKUP (#4-#9 = 6 spots) (9 places)
  {
    match: /仙台朝市｜仙台朝市/,
    id: 'place-sendai-morning-market',
    dayId: 'D6',
    category: 'food',
    name: '仙台朝市',
    jpName: '仙台朝市',
    note: '仙台廚房 · 海鮮丼與現炸薯餅',
  },
  {
    match: /瑞鳳殿｜瑞鳳殿/,
    id: 'place-zuihoden',
    dayId: 'D6',
    category: 'spot',
    name: '瑞鳳殿',
    jpName: '瑞鳳殿',
    note: '伊達政宗華麗黑金靈廟',
  },
  {
    match: /善治郎牛舌｜たんや善治郎/,
    id: 'place-zenjiro',
    dayId: 'D6',
    category: 'food',
    name: 'たんや善治郎 仙台駅前本店',
    jpName: 'たんや善治郎 仙台駅前本店',
    note: '善治郎極厚牛舌 · 週一訂 11:00',
  },
  {
    match: /仙台海洋森林水族館/,
    id: 'place-sendai-aquarium',
    dayId: 'BACKUP',
    category: 'spot',
    name: '仙台海洋森林水族館',
    jpName: '仙台うみの杜水族館',
    note: '雨雪備案 · 大水槽與海豚秀',
  },
  {
    match: /三井 Outlet 仙台港/,
    id: 'place-mitsui-outlet',
    dayId: 'BACKUP',
    category: 'spot',
    name: '三井 Outlet 仙台港',
    jpName: '三井アウトレットパーク 仙台港',
    note: '120+ 品牌與港灣摩天輪',
  },
  {
    match: /宮城藏王狐狸村/,
    id: 'place-zao-fox-village',
    dayId: 'BACKUP',
    category: 'spot',
    name: '宮城藏王狐狸村',
    jpName: '宮城蔵王キツネ村',
    note: '逢週三公休 · 雪地冬毛狐狸',
  },
  {
    match: /仙台立食壽司｜仙令鮨/,
    id: 'place-senrei-zushi',
    dayId: 'BACKUP',
    category: 'food',
    name: '仙令鮨 仙台站 3F 立食壽司',
    jpName: '仙令鮨 仙台駅3階店',
    note: '新幹線閘口旁百名店快食',
  },
  {
    match: /炸魚板本店｜阿部蒲鉾店 本店/,
    id: 'place-abe-kamaboko',
    dayId: 'BACKUP',
    category: 'food',
    name: '阿部蒲鉾店 本店',
    jpName: '阿部蒲鉾店 本店',
    note: '本店限定現炸葫蘆魚板',
  },
  {
    match: /宵夜橫丁｜文化横丁/,
    id: 'place-bunka-yokocho',
    dayId: 'BACKUP',
    category: 'spot',
    name: '文化横丁・壱弐参横丁',
    jpName: '文化横丁・壱弐参横丁',
    note: '昭和紅燈籠窄巷居酒屋散策',
  },
];

/**
 * 49th place: 榴岡天満宮 (added from updated shared-picks list, BACKUP #7).
 */
const EXTRA_PLACE_TSUTSUJIGAOKA = {
  id: 'place-tsutsujigaoka-tenmangu',
  indexNum: 49,
  name: '榴岡天満宮',
  jpName: '榴岡天満宮',
  dayId: 'BACKUP',
  category: 'spot',
  note: '貓貓御朱印帳與御守 · 現金',
};

/**
 * Shared-pick neutral groups (100% stripped of personal names/handles).
 */
const SHARED_GROUP_DEFS = {
  strategy: {
    id: 'shared-strategy',
    category: 'strategy',
    title: '行程攻略',
    cue: '銀山預約制・藏王優先券・山寺雪階提醒',
  },
  inspiration: {
    id: 'shared-inspiration',
    category: 'inspiration',
    title: '新靈感',
    cue: '榴岡天満宮・仙台周邊與山形冬景備選',
  },
  tips: {
    id: 'shared-tips',
    category: 'tips',
    title: '實用貼士',
    cue: '旅日必載 App・退稅新制・雪地構圖',
  },
};

/**
 * Maps specific shared-pick URL shortcodes to relevant existing places
 * so the stop cards in Itinerary & Index surface those newly added picks directly.
 */
const SHARED_LINK_PLACE_ATTACHMENTS = [
  { code: 'DfkAVwYITOb', placeIds: ['place-ginzan-onsen'] },
  { code: 'DgG2NH0TqGX', placeIds: ['place-zao-ropeway'] },
  { code: 'Df1xlFmhuHH', placeIds: ['place-zao-night-cruiser'] },
  { code: 'DgC6Ez1zXN1', placeIds: ['place-zao-ropeway', 'place-yamadera-temple'] },
  { code: 'DeI2qn2GVnv', placeIds: ['place-yamadera-temple'] },
  { code: 'DcarVrEvXje', placeIds: ['place-ginzan-onsen'] },
  { code: 'DH07uwfTW3p', placeIds: ['place-abe-kamaboko'] },
];

/**
 * Canonical definitions for all 26 foods in exact markdown appearance order.
 */
const FOOD_DEFS = [
  // Day 1 (4)
  {
    match: /Day1 F1/,
    id: 'food-d1-zunda',
    dayId: 'D1',
    placeId: 'place-zunda-saryo',
    name: 'ずんだ茶寮 毛豆奶昔',
    jpName: 'ずんだシェイク',
    cue: '仙台站 3F ずんだ小径店必飲',
  },
  {
    match: /Day1 F2/,
    id: 'food-d1-kaku',
    dayId: 'D1',
    placeId: 'place-kaku-gyutan',
    name: '牛たん料理 閣 厚切牛舌・半生刺身',
    jpName: '牛たん料理 閣 たんたたき・厚切り牛たん',
    cue: 'TableCheck 網訂 · 必點たたき與蕃茄沙律',
  },
  {
    match: /Day1 F3/,
    id: 'food-d1-aoyama',
    dayId: 'D1',
    placeId: 'place-aoyama-bunko',
    name: '青山文庫 手沖咖啡與甜點',
    jpName: '喫茶と食事 青山文庫 珈琲・スイーツ',
    cue: '書牆復古喫茶 · 燒杯冰咖啡與吐司',
  },
  {
    match: /Day1 F4/,
    id: 'food-d1-dormy-ramen',
    dayId: 'D1',
    placeId: 'place-dormy-ekimae',
    name: 'Dormy Inn 夜鳴拉麵與免費雪條',
    jpName: 'ドーミーイン 夜鳴きそば・湯上がりアイス',
    cue: '21:30–23:00 免費拉麵 · 浴後雪條',
  },

  // Day 2 (5) + Day 3 (3)
  {
    match: /Day2 山寺 力こんにゃく/,
    id: 'food-d2-konnyaku',
    dayId: 'D2',
    placeId: 'place-yamadera-temple',
    name: '山寺 力こんにゃく 玉蒟蒻丸',
    jpName: '山寺 力こんにゃく',
    cue: '登山前熱辣醬油串燒蒟蒻',
  },
  {
    match: /Day2 山形板蕎麥麵/,
    id: 'food-d2-yamagata-soba',
    dayId: 'D2',
    placeId: 'place-jr-yamagata',
    name: '山形板蕎麥麵・山形拉麵',
    jpName: '山形 板そば・肉そば',
    cue: '山形站轉乘前後地道手打蕎麥',
  },
  {
    match: /Day2 牛肉どまん中/,
    id: 'food-d2-gyuniku-bento',
    dayId: 'D2',
    placeId: 'place-jr-yamagata',
    name: '牛肉どまん中 米澤牛便當',
    jpName: '米沢名物 牛肉どまん中 駅弁',
    cue: '山形站買人氣牛肉駅弁車上享用',
  },
  {
    match: /Day2 銀山溫泉 咖哩麵包/,
    id: 'food-d2-ginzan-curry',
    dayId: 'D2',
    placeId: 'place-ginzan-onsen',
    name: '銀山溫泉 咖哩麵包與野川豆腐',
    jpName: '銀山温泉 カリーパン・野川とうふや',
    cue: 'はいからさん咖哩包 · 河邊企食熱豆腐',
  },
  {
    match: /Day2 仙台拉麵/,
    id: 'food-d2-sendai-ramen',
    dayId: 'D2',
    placeId: 'place-jr-sendai',
    name: '仙台拉麵 味よし・だし廊',
    jpName: '仙台ラーメン 味よし・だし廊',
    cue: '返仙台宵夜 · 辛味噌或飛魚貝汁',
  },
  {
    match: /Day3 藏王成吉思汗烤羊肉/,
    id: 'food-d3-robata-lamb',
    dayId: 'D3',
    placeId: 'place-zao-onsen-street',
    name: '藏王成吉思汗烤羊肉 ろばた',
    jpName: 'ジンギスカン・シロー ろばた',
    cue: '藏王溫泉名物 · 炭火生羊肉片',
  },
  {
    match: /Day3 藏王稻花餅/,
    id: 'food-d3-igamochi',
    dayId: 'D3',
    placeId: 'place-zao-onsen-street',
    name: '藏王 稻花餅與溫泉蛋',
    jpName: '蔵王温泉 稲花餅（いがもち）',
    cue: '竹葉三件裝百年和菓子 · 早上較齊',
  },
  {
    match: /Day3 わかまつや A5山形牛/,
    id: 'food-d3-wakamatsuya-dinner',
    dayId: 'D3',
    placeId: 'place-wakamatsuya',
    name: '和歌の宿 わかまつや A5山形牛會席',
    jpName: '和歌の宿 わかまつや 山形牛会席',
    cue: '若松屋一泊二食 · 個室山形和牛',
  },

  // Day 4 (5)
  {
    match: /Day4 F1/,
    id: 'food-d4-wakamatsuya-breakfast',
    dayId: 'D4',
    placeId: 'place-wakamatsuya',
    name: '和歌の宿 わかまつや 和式朝食',
    jpName: '和歌の宿 わかまつや 朝食',
    cue: '退房前山形地道和食早餐',
  },
  {
    match: /Day4 F2/,
    id: 'food-d4-matsushima-oyster',
    dayId: 'D4',
    placeId: 'place-matsushima-kakimasa',
    name: '松島炭烤牡蠣 牡蠣将・魚市場',
    jpName: '松島 焼き牡蠣・蒸し牡蠣',
    cue: '1 月當造肥美 · 蒸蠔與炭火浜焼き',
  },
  {
    match: /Day4 F3/,
    id: 'food-d4-matsushima-don',
    dayId: 'D4',
    placeId: 'place-matsushima-fish-market',
    name: '松島魚市場 特上海鮮丼',
    jpName: '松島さかな市場 海鮮丼',
    cue: '魚市場現點三陸刺身與金華鯖',
  },
  {
    match: /Day4 F4/,
    id: 'food-d4-kamaboko',
    dayId: 'D4',
    placeId: 'place-matsushima-godaido',
    name: '松島 手烤魚板 笹かまぼこ',
    jpName: '松島 手焼き笹かまぼこ体験',
    cue: '炭爐親手慢烤微焦魚板體驗',
  },
  {
    match: /Day4 F5/,
    id: 'food-d4-kotora',
    dayId: 'D4',
    placeId: 'place-kotora-ekimae',
    name: '仔虎 米澤牛燒肉與和牛壽司',
    jpName: '米沢牛焼肉 仔虎 仙台駅前店',
    cue: '提早 3–4 週訂 19:00 · 仙台站前店',
  },

  // Day 5 (4)
  {
    match: /Day5 F1/,
    id: 'food-d5-akiu-winery',
    dayId: 'D5',
    placeId: 'place-akiu-winery',
    name: '秋保酒莊 午餐與葡萄酒試飲',
    jpName: '秋保ワイナリー ランチ・テイスティング',
    cue: '葡萄園景試飲 · 設無酒精選擇',
  },
  {
    match: /Day5 F2/,
    id: 'food-d5-saichi-ohagi',
    dayId: 'D5',
    placeId: 'place-akiu-saichi',
    name: 'さいち 秋保おはぎ 紅豆飯糰',
    jpName: '主婦の店 さいち 秋保おはぎ',
    cue: '當地傳奇手作紅豆萩餅 · 盡早買',
  },
  {
    match: /Day5 F3/,
    id: 'food-d5-hoshiyama',
    dayId: 'D5',
    placeId: 'place-hoshiyama-coffee',
    name: 'ホシヤマ珈琲 手沖咖啡與厚多士',
    jpName: 'ホシヤマ珈琲店 ハンドドリップ珈琲',
    cue: '星山百款骨瓷杯牆 · 按氣質挑杯',
  },
  {
    match: /Day5 F4/,
    id: 'food-d5-kuranosho',
    dayId: 'D5',
    placeId: 'place-kuranosho',
    name: '蔵の庄 仙台水芹鍋與爐端燒',
    jpName: '伊達のいろり焼 蔵の庄 せり鍋',
    cue: '週日照常營業 · 必食連根水芹鍋',
  },

  // Day 6 (5)
  {
    match: /Day6 F1/,
    id: 'food-d6-asaichi-don',
    dayId: 'D6',
    placeId: 'place-sendai-morning-market',
    name: '仙台朝市 海鮮丼與即開生蠔',
    jpName: '仙台朝市 はましん食堂・生牡蠣',
    cue: '朝市現選海鮮丼 · 街頭即開生蠔',
  },
  {
    match: /Day6 F2/,
    id: 'food-d6-asaichi-croquette',
    dayId: 'D6',
    placeId: 'place-sendai-morning-market',
    name: '仙台朝市 齋藤炸薯餅與士多啤梨',
    jpName: '仙台朝市 斎藤惣菜店 ころっけ',
    cue: '¥100 現炸じゃがじゃが薯餅',
  },
  {
    match: /Day6 F3/,
    id: 'food-d6-zenjiro',
    dayId: 'D6',
    placeId: 'place-zenjiro',
    name: 'たんや善治郎 真中たん極厚牛舌',
    jpName: 'たんや善治郎 真中たん定食',
    cue: '週一訂 11:00 或轉去站內 3F 牛舌通',
  },
  {
    match: /Day6 F4/,
    id: 'food-d6-souvenir',
    dayId: 'D6',
    placeId: 'place-spal-sendai',
    name: '仙台手信 萩の月・毛豆麻糬・牛舌脆餅',
    jpName: '仙台お土産 萩の月・ずんだ餅',
    cue: 'S-PAL B1 手信街或機場離境採購',
  },
  {
    match: /Day6 F5/,
    id: 'food-d6-senrei-sushi',
    dayId: 'BACKUP',
    placeId: 'place-senrei-zushi',
    name: '仙令鮨 仙台站 3F 立食壽司',
    jpName: '仙令鮨 仙台駅3階店',
    cue: '新幹線閘口旁百名店 · 20 分快食',
  },
];

/**
 * Ordered editorial semantic rules for distilling captions into crisp 3–6 char tags.
 * Every tag MUST be 3–6 characters, clean Traditional Chinese/concise label,
 * ZERO region/platform noise, ZERO personal names, ZERO emojis.
 */
const SHORT_TAG_RULES = [
  // Shared Picks (18 curated items)
  [/銀山溫泉預約制/, '銀山預約制'],
  [/優先乘車券 ¥5,500/, '樹冰優先券'],
  [/雪上車 7 日前 14:00/, '雪車開賣日'],
  [/藏王 4 個提醒/, '藏王四提醒'],
  [/冬天石階結冰/, '山寺結冰誌'],
  [/藏王懶人包全程交通/, '藏王交通篇'],
  [/榴岡天満宮貓貓御朱印/, '貓貓御朱印'],
  [/馬の背、水族館、瑞鳳殿/, '仙台景點集'],
  [/仙台周邊 5 景點/, '周邊五景點'],
  [/東北 11 日自由行費用/, '東北費用拆'],
  [/仙台 5 日 4 夜冬季路線/, '冬季五日遊'],
  [/冬天同喜歡嘅人去睇雪/, '銀山雪景集'],
  [/牛舌司西口名掛丁店/, '山形美食線'],
  [/阿部蒲鉾炸葫蘆串＋ずんだ茶寮/, '葫蘆配奶昔'],
  [/最上川雪見舟/, '山形冬景選'],
  [/去日本必載 9 個 App/, '必載App'],
  [/2026 年 11 月退稅新制/, '日本退稅新制'],
  [/情侶雪地愛心相影法/, '雪地影相法'],

  // Dormy Inn / Hotels
  [/早餐海鮮丼/, '海鮮丼早餐'],
  [/雪條櫃/, '免費雪條櫃'],
  [/Hershey/, '免費雪條'],
  [/免費雪糕|乳酸飲/, '雪糕與宵夜'],
  [/步行\s*3[–-]5\s*分鐘/, '站前步行'],
  [/御宿\s*野乃/, '野乃巡禮'],
  [/萩の湯男湯/, '男湯浴場'],
  [/夜晚酒店外觀|夜晚食拉麵/, '夜宿拉麵'],
  [/毛豆吐司/, '毛豆吐司'],
  [/免費拉麵/, '免費拉麵'],
  [/露天石風呂/, '露天石風呂'],
  [/桑拿攻略|強冷水/, '桑拿攻略'],
  [/漫畫\s*lounge/, '夜鳴與漫畫'],
  [/門口招牌日景/, '門口日景'],
  [/夜鳴拉麵/, '夜鳴拉麵'],
  [/宵夜拉麵/, '宵夜拉麵'],

  // Wakamatsuya & Zao stays
  [/雪景房|長門之湯|籃裝早餐/, '雪景入住'],
  [/和室望雪景村落/, '和室雪景'],
  [/樂天旅遊.*若松屋|樂天旅遊.*高見屋/, '樂天精選'],
  [/雪覆蓋下嘅若松屋/, '雪夜旅館'],
  [/401\s*號和洋套房/, '和洋套房'],
  [/和歌主題/, '露天和歌'],
  [/若松屋外觀同館內/, '館內巡禮'],
  [/多次入住紀錄/, '宿內實記'],
  [/個室會席全程|A5山形牛生片/, '個室A5和牛'],
  [/山形和牛、刺身、鍋物/, '和牛會席'],
  [/會席料理＋雪景露天/, '會席配私湯'],
  [/高 CP 商務酒店/, '商務合集'],
  [/仙台一番町大和 Roynet/, '一番町宿'],
  [/頂樓.*MUSUBI/, '頂樓放題'],
  [/一番町 PREMIER 雙床房/, '雙床房巡'],
  [/燈光走廊加和式房間/, '夜宿和室'],
  [/房間 tour/, '房間開箱'],
  [/19 樓房.*直結/, '高樓直結'],
  [/仙台站最近.*lounge/, '直結大堂'],
  [/雙床房 room tour/, '雙床開箱'],
  [/FOREST KITCHEN 早餐/, '兩日早餐'],
  [/七夕裝飾/, '大堂巡禮'],
  [/15 樓最上層/, '高層夜景'],
  [/日歸貸切私湯/, '日歸私湯'],
  [/雪景下日歸貸切/, '雪景私湯'],
  [/貸切家族風呂/, '家族硫磺泉'],
  [/惠みの湯|乳藍色硫磺泉/, '乳藍硫磺泉'],
  [/洞窟風貸切/, '洞窟石風呂'],
  [/松風房|藏王牛懷石/, '藏王牛懷石'],
  [/私人露天風呂房/, '私人露天湯'],
  [/旅館散步 tour/, '旅館散策'],
  [/Relux 紅葉溫泉宿/, '紅葉溫泉宿'],
  [/Google Maps/, '外觀縮圖'],

  // Airport & JR Sendai
  [/香港直航仙台|U-First/, '香港直航'],
  [/出仙台市中心約 25 分鐘/, '機場交通'],
  [/仙台線加班/, '航班加班'],
  [/Sanrio 影相機/, '三麗鷗拍貼'],
  [/飛越雪覆藏王/, '雪山遊覽飛'],
  [/彩繪機合集/, '彩繪客機'],
  [/仙台站月台.*4 間牛舌/, '月台與牛舌'],
  [/仙台站夜景/, '車站夜景'],
  [/新幹線月台行去東口/, '東口轉乘'],
  [/台灣胡椒餅/, '站內胡椒餅'],
  [/人氣煎餅/, '排隊煎餅'],

  // Zunda & Snow Gear
  [/毛豆大福＋毛豆奶昔/, '毛豆大福'],
  [/3 樓ずんだ茶寮/, '3F毛豆奶昔'],
  [/集齊毛豆甜品/, '毛豆甜品'],
  [/新幹線套餐/, '新幹線套餐'],
  [/5 間毛豆奶昔/, '五店評比'],
  [/喜久水庵/, '喜久水庵'],
  [/手拎 ZUNDA SARYO/, '綠杯特寫'],
  [/エクスプレス必飲/, '站內必飲'],
  [/ずんだスタンド綠色奶昔/, '綠杯奶昔'],
  [/仙台站外拎住毛豆/, '站外打卡'],
  [/介紹仙台 Loft/, '西口Loft'],
  [/唐吉訶德必買|發熱襪/, '唐吉必買'],
  [/經仙台 Loft 行去/, 'Loft路線'],
  [/長町店/, '長町分店'],

  // Kaku Gyutan & Aoyama Bunko
  [/牛舌咖喱飯|厚切牛舌＋番茄沙律/, '厚切牛舌'],
  [/炭燒牛舌定食/, '炭燒定食'],
  [/三越前店/, '三越前店'],
  [/隱藏牛舌刺身/, '隱藏刺身'],
  [/去皮蕃茄沙律/, '去皮蕃茄'],
  [/初恋通り店/, '初恋通り'],
  [/名掛丁店/, '三店合集'],
  [/たたき特寫/, '半生刺身'],
  [/たたき＋蕃茄沙律兩碟/, '刺身與沙律'],
  [/閣套餐全程/, '套餐全覽'],
  [/散步行程.*青山文庫|散步尾站青山/, '散步喫茶'],
  [/書牆.*厚多士|書牆燭光/, '書牆厚多士'],
  [/燒杯冰拿鐵/, '燒杯拿鐵'],
  [/免費 morning set/, '晨間套餐'],
  [/法式吐司升級/, '法式吐司'],
  [/文藝氛圍/, '書香晨間'],
  [/文青咖啡店 tour/, '復古喫茶'],
  [/厚窩夫.*提拉米蘇/, '厚窩夫甜品'],
  [/木枱、書架/, '書架日常'],
  [/Good Morning 早餐/, '太陽蛋早餐'],

  // Yamadera / Yamagata / Oishida / Ginzan
  [/1015級石梯/, '千級攻略'],
  [/雪地站牌/, '雪地站牌'],
  [/木造山寺站舍/, '木造站舍'],
  [/車上視角停山寺/, '列車到站'],
  [/木造站舍入口/, '站舍入口'],
  [/紅郵筒/, '紅郵筒景'],
  [/兩日一夜懶人包/, '兩日懶人包'],
  [/敲幸福之鐘/, '千級雪梯'],
  [/雪覆山寺全景/, '雪覆全景'],
  [/雪鋪滿山門/, '冬日石階'],
  [/晴天雪地第一身/, '雪地參拜'],
  [/初雪山寺/, '初雪五大堂'],
  [/S-PAL買藏王溫泉/, '購票轉乘'],
  [/買票櫃位|等車行S-PAL/, '巴士櫃位'],
  [/全程費用/, '交通費用'],
  [/仙山線月台/, '仙山月台'],
  [/E3 系/, '山形新幹線'],
  [/冬天山形站月台/, '冬日列車'],
  [/日夜朝三種氣氛/, '日夜朝三景'],
  [/冬季交通管制/, '冬交管制'],
  [/預約直達巴士時間表/, '巴士時刻表'],
  [/行李櫃.*蕎麥麵/, '大石田攻略'],
  [/山形站→大石田站/, '鐵道轉巴士'],
  [/黃昏大石田站/, '黃昏月台'],
  [/千與千尋取景地/, '銀山懶人包'],
  [/黃昏雪景打卡/, '黃昏雪景'],
  [/一日團/, '一日團拍'],
  [/雪中浸足湯/, '雪中足湯'],
  [/旅館燈火映河面/, '燈火映河'],
  [/煤氣燈溫泉街/, '煤氣燈夜'],

  // Zao Bus, Ropeway, Night Cruiser, Onsen Street
  [/仙台站→山形站→藏王/, '轉乘實拍'],
  [/步行15分鐘到纜車站/, '步行纜車'],
  [/藏王溫泉完整攻略/, '藏王全攻略'],
  [/行去 1 號藏王山麓/, '纜車路線'],
  [/朝早 8 點.*巴士/, '朝早直巴'],
  [/76 號巴士去藏王/, '76號直巴'],
  [/兩段上地藏山頂/, '兩段上山'],
  [/暴雪中樹冰/, '暴雪樹冰'],
  [/Visit Japan HK/, '樹冰介紹'],
  [/大晴天藏王樹冰/, '晴天優先票'],
  [/纜車上空俯瞰/, '高空雪怪'],
  [/穿過樹冰森林/, '穿越雪林'],
  [/樹冰夜間點燈資訊/, '點燈攻略'],
  [/夜間雪上車體驗/, '雪上車攻略'],
  [/指定日夜間點燈/, '夜燈實拍'],
  [/日夜對比＋夜間彩燈/, '日夜彩燈'],
  [/金紫藍點燈/, '金紫藍燈'],
  [/日／黃昏／夜間點燈/, '日暮夜三景'],
  [/溫泉鄉夜間活動/, '溫泉夜遊'],
  [/界藏王開幕/, '溫泉手信'],
  [/藏王溫泉住宿點揀/, '住宿分區'],
  [/下湯手足湯/, '冬夜足湯'],
  [/高湯通.*鳥居/, '高湯通雪'],
  [/暴雪中藏王溫泉街/, '暴雪街景'],

  // Day 2 & Day 3 Foods
  [/山寺美食3選/, '寺前掃街'],
  [/串燒醬油蒟蒻/, '醬油蒟蒻'],
  [/大鍋煮玉蒟蒻/, '大鍋蒟蒻'],
  [/そば処さい藤/, 'さい藤麵'],
  [/港屋製作過程/, '港屋手打'],
  [/旅篭町蕎麥/, '旅篭蕎麥'],
  [/肉そば円寿/, '肉そば麵'],
  [/新幹線食牛肉どまん中/, '車上駅弁'],
  [/金色包裝/, '金盒開箱'],
  [/賣場堆滿/, '便當賣場'],
  [/玉子燒漬物/, '開盒特寫'],
  [/手拎開盒/, '手拎開盒'],
  [/手拎牛肉どまん中包裝/, '包裝盒拍'],
  [/銀山食べ歩き4選/, '銀山掃街'],
  [/花笠咖哩麵包/, '花笠咖哩'],
  [/はいからさん咖哩麵包/, '名店咖哩'],
  [/壽喜燒咖哩麵包/, '壽喜咖哩'],
  [/野川とうふや企食/, '企食豆腐'],
  [/河邊食野川/, '河邊豆腐'],
  [/辛味噌元祖/, '辛味噌祖'],
  [/味よし中倉本店辛味噌/, '中倉本店'],
  [/味よし分店/, '辛味噌麵'],
  [/飛魚貝汁拉麵/, '飛魚貝汁'],
  [/貝汁鹽味拉麵/, '貝汁鹽味'],
  [/招牌同售票機/, '招牌食券'],
  [/ろばた門口招牌/, '門口烤羊'],
  [/成吉思汗餐廳介紹/, '成吉思汗'],
  [/生羊肉片入店/, '生羊入店'],
  [/ろばた羊肉燒烤近鏡/, '鐵盤烤羊'],
  [/成吉思汗發源地/, '發源餐牌'],
  [/生羊肉蔬菜拼盤/, '羊肉拼盤'],
  [/稲花餅百年歷史/, '百年歷史'],
  [/竹葉上三件/, '竹葉三件'],
  [/稲花餅＋咖啡/, '稻花配啡'],

  // Day 4 Matsushima & Kotora
  [/跟指示行去松島魚市場/, '步行市場'],
  [/牡蠣小屋 45 分鐘放題/, '45分放題'],
  [/行去魚市場食牡蠣/, '海岸食蠔'],
  [/買船票.*遊覽船/, '買票搭船'],
  [/仙石線去松島海岸/, '仙石交通'],
  [/往仙台列車同站牌/, '月台站牌'],
  [/仙石線列車入站/, '列車入站'],
  [/車站大樓外觀/, '站舍外觀'],
  [/蒸蠔自己開/, '蒸蠔與湯'],
  [/生蠔半殼拼盤/, '半殼拼盤'],
  [/蒸蠔大鍋開蓋/, '大鍋蒸蠔'],
  [/浜焼き即燒生蠔/, '炭烤浜燒'],
  [/火槍炙燒/, '炙燒生蠔'],
  [/新店開幕巡禮/, '蠔飯浜燒'],
  [/一家大細去松島魚市場/, '市場打卡'],
  [/海鮮丼兩大碗/, '兩碗海丼'],
  [/市場炭燒大蠔/, '市場燒蠔'],
  [/松島食玩 tour/, '市場食玩'],
  [/戶外座位同海鮮檔/, '海鮮檔遊'],
  [/約 70 隻/, '70隻放題'],
  [/加柚子醋食/, '炭爐柚醋'],
  [/燒蠔套餐實食/, '燒蠔套餐'],
  [/情侶喺焼きがきハウス/, '情侶放題'],
  [/燒帶子放題/, '蠔帶放題'],
  [/2026 仙台完全攻略/, '松島攻略'],
  [/福浦橋、五大堂/, '福浦海灣'],
  [/海上小堂、紅橋/, '紅橋小堂'],
  [/黃昏企喺五大堂/, '黃昏打卡'],
  [/文化財牌同堂身/, '古堂慢遊'],
  [/由海面望五大堂/, '海上望堂'],
  [/伊達政宗像/, '半日參拜'],
  [/東北之旅 Day 6/, '古寺巡禮'],
  [/瑞巖寺石碑/, '山門參拜'],
  [/國寶瑞巖寺第一身/, '國寶慢遊'],
  [/御朱印開場/, '御朱印遊'],
  [/排長龍.*1 小時/, '排隊遊船'],
  [/仙台自駕一日/, '灣景遊船'],
  [/260 幾個小島/, '群島船景'],
  [/仁王丸停泊碼頭/, '碼頭登船'],
  [/仁王丸コース遊覽船甲板/, '甲板海景'],
  [/50 分鐘仁王丸/, '50分船程'],
  [/二八屋燒蠔/, '平價燒蠔'],
  [/炭爐燒蠔、帶子/, '炭爐貝類'],
  [/炸蠔拼盤/, '炸蠔拼盤'],
  [/半殼＋蠔飯＋蠔湯/, '戶外蠔餐'],
  [/蠔料理全餐/, '市場蠔餐'],
  [/特上海鮮丼/, '特上海丼'],
  [/海鮮散壽司丼/, '海鮮散壽'],
  [/海鮮丼俯拍/, '海丼俯拍'],
  [/金華鯖漬丼/, '金華鯖丼'],
  [/黃金週市集/, '市集美食'],
  [/手烤笹かまぼこ串燒/, '手烤魚板'],
  [/DIY 手烤笹かまぼこ/, 'DIY體驗'],
  [/放上小炭爐/, '炭爐慢烤'],
  [/門口拎住烤好魚板/, '店前魚板'],
  [/DIY 烤魚板全程/, '烤板全程'],
  [/同片包阿部蒲鉾/, '松島烤板'],
  [/食仔虎仙台站前店高級燒肉/, '高級燒肉'],
  [/米澤牛雪花肉/, '雪花午餐'],
  [/九宮格菜式/, '九宮格餐'],
  [/由大廈外觀入店/, '大廈入店'],
  [/午餐套餐同餐牌/, '午市餐牌'],
  [/實地食評.*仔虎/, '實地食評'],
  [/薄切炭燒＋蔥花/, '蔥花薄切'],
  [/厚切雪花和牛拼盤/, '厚切和牛'],
  [/米澤牛全餐紀錄/, '站前全餐'],
  [/百名店食評/, '百名店評'],
  [/拼盤船盛/, '雙牛船盛'],

  // Day 5 Akiu & Sendai
  [/秋日推介.*秋保/, '秋日瀑布'],
  [/紅葉景點推介/, '紅葉名瀑'],
  [/遇上短暫落雪/, '微雪瀑布'],
  [/雪路行去秋保大滝不動尊/, '雪路參拜'],
  [/不動尊官方/, '冬雪寺院'],
  [/雪地展望台/, '雪地展望'],
  [/露天風呂＋自助餐/, '私湯自助'],
  [/河邊露天風呂/, '河邊露天'],
  [/木門入口同主樓/, '木門主樓'],
  [/AKIU ONSEN HOTEL/, '黃昏館內'],
  [/主樓外觀夜景/, '主樓夜景'],
  [/紅酒場面/, '秋保遊記'],
  [/試酒同 cafe|試酒＋cafe/, '酒莊試酒'],
  [/招牌打卡行葡萄園|招牌＋葡萄園/, '葡萄園遊'],
  [/無酒精酒試飲/, '無酒試飲'],
  [/木招牌打卡/, '木牌打卡'],
  [/酒款一字排開/, '酒款試飲'],
  [/戶外西式午餐/, '西式午盤'],
  [/試飲配小食拼盤/, '酒配小食'],
  [/落雨.*排隊買/, '雨中排隊'],
  [/店面大招牌/, '大招牌拍'],
  [/賣最多おはぎ/, '傳奇超市'],
  [/買おはぎ紀錄|おはぎ購買紀錄/, '購買實記'],
  [/さいち超市 tour/, '超市專區'],
  [/納豆口味|納豆おはぎ/, '納豆萩餅'],
  [/磊磊峽步道/, '峽谷步道'],
  [/入口路牌開始行/, '入口散策'],
  [/高角度俯瞰.*紅葉/, '俯瞰峽谷'],
  [/深綠色潭水/, '碧潭奇石'],
  [/急流＋岩壁/, '急流岩壁'],
  [/秋色峽谷/, '秋色溪谷'],
  [/定禪寺通日夜景/, '日夜散策'],
  [/光之樂章/, '光之樂章'],
  [/Loople仙台/, '觀光巴士'],
  [/金色燈海隧道/, '金色燈海'],
  [/點燈一刻/, '點燈瞬間'],
  [/燈海加紅心/, '燈海紅心'],
  [/5間咖啡店推介/, '五店精選'],
  [/成牆咖啡杯.*蛋沙律/, '骨瓷杯牆'],
  [/AER 2F|AER店手沖/, 'AER手沖'],
  [/過百隻咖啡杯/, '百杯厚吐'],
  [/彩繪玻璃燈|本店官方室內/, '本店復古'],
  [/窗邊蛋糕咖啡/, '窗邊喫茶'],
  [/逐層購物攻略/, '逐層攻略'],
  [/地庫超市/, '手信超市'],
  [/仙台商圈全攻略/, '商圈攻略'],
  [/B1 餐廳街翻新/, 'B1餐廳街'],
  [/治一郎/, '治一郎餅'],
  [/おみやげ通り/, 'B1手信街'],
  [/蔵の庄總本店/, '總店全餐'],
  [/超人氣居酒屋水芹鍋/, '人氣水芹'],
  [/一人前都得|熱辣辣上枱/, '熱鍋水芹'],
  [/刺身、天婦羅、燒魚|刺身天婦羅燒魚/, '水芹全席'],
  [/圍爐吧枱/, '圍爐吧枱'],
  [/連根水芹/, '連根水芹'],
  [/20版多道菜/, '多道爐燒'],

  // Day 6 & Backup
  [/仙台廚房/, '仙台廚房'],
  [/はましん食堂早餐/, '食堂早餐'],
  [/¥100 生蠔|100 円即食/, '百円生蠔'],
  [/邊行邊食4間/, '掃街四店'],
  [/じゃがじゃがコロッケ特寫/, '招牌薯餅'],
  [/齋藤惣菜店100円/, '百円薯餅'],
  [/一生要睇一次/, '華麗靈廟'],
  [/晴天參觀瑞鳳殿/, '龍頭手水'],
  [/黑漆金飾山門/, '黑金山門'],
  [/龍頭手水舍到華麗靈廟/, '手水靈廟'],
  [/冬天雪地瑞鳳殿/, '雪地靈廟'],
  [/黑金靈廟門特寫/, '金門特寫'],
  [/善治郎牛舌（台北/, '必食善治郎'],
  [/善治郎門口＋牛舌/, '門口定食'],
  [/多賀城店/, '多賀城店'],
  [/炭火燒牛舌定食特寫/, '炭燒定食'],
  [/青葉區中央店/, '青葉厚切'],
  [/炭火焼き牛たん たんや善治郎/, '善治郎餐'],
  [/珊瑚缸＋企鵝/, '珊瑚企鵝'],
  [/沙甸魚風暴/, '魚群大缸'],
  [/全館參觀相集/, '全館相集'],
  [/海豚躍出水面/, '海豚躍水'],
  [/10周年水族館/, '十周年遊'],
  [/海豚表演/, '海豚表演'],
  [/120\+ 品牌/, '百二品牌'],
  [/夜晚 Outlet＋摩天輪/, '夜景摩輪'],
  [/摩天輪入口/, '摩天入口'],
  [/Black Friday/, '店內特賣'],
  [/杜のみなとマルシェ/, '港口手信'],
  [/遊客優惠券/, '優惠攻略'],
  [/白石站轉巴士/, '白石交通'],
  [/抱狐狸/, '抱狐體驗'],
  [/餵狐狸＋安全/, '餵狐攻略'],
  [/毛茸茸.*雪地瞓覺/, '雪地冬狐'],
  [/深雪入面.*曬太陽/, '深雪狐群'],
  [/園內規則牌/, '入園實拍'],
  [/企食20分鐘/, '20分快食'],
  [/吞拿三件等價錢牌/, '吞拿價牌'],
  [/^立食壽司圖文$/, '立食圖文'],
  [/吞拿三級/, '3F吞拿'],
  [/燒三文魚、帆立貝/, '櫃檯壽司'],
  [/排隊都想食嘅仙令鮨/, '排隊名店'],
  [/熱櫃＋茄汁螺旋/, '熱炸葫蘆'],
  [/咬開睇入面/, '咬開內餡'],
  [/拎住兩串葫蘆/, '兩串葫蘆'],
  [/店前拎住影/, '店前打卡'],
  [/名物ひょうたん揚げ推介/, '名物合集'],
  [/茄汁螺旋特寫/, '茄汁螺旋'],
  [/夜晚紅燈籠窄巷/, '紅燈窄巷'],
  [/企食蠔吧/, '一人蠔吧'],
  [/橫丁飲み歩き攻略/, '微醺攻略'],
  [/文化横丁夜晚入口/, '文化橫丁'],
  [/文化横丁入口行入/, '窄巷漫步'],
  [/日本酒配魚料理/, '地酒鮮魚'],
  [/刺身拼盤＋海鮮丼/, '刺身海丼'],
  [/自選海鮮丼/, '自選海丼'],
  [/即開生蠔兩隻/, '即開生蠔'],
  [/必食 8 選/, '朝市八選'],
  [/蟹腳、海膽/, '豪華海丼'],
  [/脆薯餅專門店/, '脆餅專店'],
  [/招牌前拎住熱薯餅/, '店前薯餅'],
  [/咬開睇粉糯內餡/, '粉糯內餡'],
  [/100 円じゃがじゃが/, '百円招牌'],
  [/必食薯餅/, '掃街薯餅'],
  [/Highball/, '蠔餅配酒'],
  [/比較善治郎三款牛舌/, '三款牛舌'],
  [/超厚切牛舌、牛尾湯、咖喱/, '超厚全餐'],
  [/粉紅內心/, '粉紅厚切'],
  [/排隊攞籌攻略/, '攞籌攻略'],
  [/QR 排隊/, 'QR排隊'],
  [/居民美食分級/, '美食分級'],
  [/萩の月仙台必買/, '必買萩月'],
  [/誠實試食/, '手信試食'],
  [/返台開箱/, '開箱試食'],
  [/手信 Top 5/, '手信前五'],
  [/炙魚、吞拿/, '炙魚吞拿'],
  [/百名店立食壽司/, '百名店集'],
  [/吞拿壽司＋店面/, '吞拿店面'],
  [/3F 立食櫃檯/, '3F櫃檯'],
  [/高 CP 立食/, '高CP立食'],
  [/新幹線閘口旁/, '閘口壽司'],
];

// Dynamically built privacy guard regexes so script source carries no personal identifiers
const PERSONAL_IDENTITY_GUARDS = [
  new RegExp(['vc', 'hy'].join(''), 'i'),
  new RegExp(`\\b${['pa', 'ul'].join('')}\\b`, 'i'),
];

function stripCaptionNoise(raw) {
  let s = raw.replace(/\s*—\s*@[\s\S]*$/, '').trim();
  s = s.replace(
    /（[^）]*(重用|分店未確認|另一分店|未確認|AI|同 F2|Night Bar|質素一般|非 crepe|非到訪|12月限定|位於此酒店|Day 1 紀錄|分店名|分店未標明|地點標籤|send|已喺清單|收藏夾|包車廣告)[^）]*）/gi,
    '',
  );
  s = s.replace(/\([^)]*(reel|post|中文|日本|港|台|未確認|官方|已有|新增|related|send)[^)]*\)/gi, '');
  return s.trim();
}

function extractShortTag(rawCaption, usedInItem) {
  const cleaned = stripCaptionNoise(rawCaption);
  const candidates = [];
  for (const [pattern, tag] of SHORT_TAG_RULES) {
    if (pattern.test(cleaned) || pattern.test(rawCaption)) {
      if (!candidates.includes(tag)) {
        candidates.push(tag);
      }
    }
  }

  for (const cand of candidates) {
    if (!usedInItem.has(cand)) {
      usedInItem.add(cand);
      return cand;
    }
  }

  if (candidates.length > 0) {
    return candidates[0];
  }

  const stripped = cleaned
    .replace(/中文開箱|廣東話食評|廣東話|台灣|香港|日本|官方帳號|官方片|官方|實拍|介紹|推介|圖文|短片|攻略|開箱|巡禮/g, '')
    .replace(/[：:、，,。＋+／/「」『』（）()—\-\s\dA-Za-z_]+/g, '');
  const fallback = stripped.slice(0, 4) || '實地精選';
  usedInItem.add(fallback);
  return fallback;
}

function normalizeUrl(url) {
  const trimmed = url.trim();
  return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
}

function extractUrlCode(url) {
  const m = url.match(/\/(?:reel|p)\/([A-Za-z0-9_-]+)/);
  return m ? m[1] : '';
}

function parseLinkLine(line, lineNumber) {
  const match = line.match(
    /^\d+\.\s+\[(.+?)\]\((https:\/\/www\.instagram\.com\/(reel|p)\/[A-Za-z0-9_-]+\/?)\)\s*$/,
  );
  if (!match) {
    throw new Error(`Malformed IG link at line ${lineNumber}: ${line}`);
  }
  const [, rawLabel, rawUrl, urlSegment] = match;
  const handleMatch = rawLabel.match(/—\s*@([A-Za-z0-9._]+)/);
  if (!handleMatch) {
    throw new Error(`Missing @handle at line ${lineNumber}: ${rawLabel}`);
  }
  return {
    rawLabel,
    handle: `@${handleMatch[1]}`,
    url: normalizeUrl(rawUrl),
    type: urlSegment === 'reel' ? 'reel' : 'post',
  };
}

function parseMarkdown(content) {
  const lines = content.split(/\r?\n/);

  let inSharedSection = false;
  let sharedCategory = null; // 'strategy' | 'inspiration' | 'tips'
  let currentKind = null; // 'place' | 'food'
  let currentEntry = null;
  let placeOrder = 0;
  let foodOrder = 0;

  const places = [];
  const foods = [];
  const usedPlaceIds = new Set();
  const usedFoodIds = new Set();

  const sharedBuckets = {
    strategy: { ...SHARED_GROUP_DEFS.strategy, links: [], _usedTags: new Set() },
    inspiration: { ...SHARED_GROUP_DEFS.inspiration, links: [], _usedTags: new Set() },
    tips: { ...SHARED_GROUP_DEFS.tips, links: [], _usedTags: new Set() },
  };
  const seenSharedUrls = new Set();
  const sharedByCode = new Map();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (line.startsWith('## ')) {
      if (line.includes('對話分享')) {
        inSharedSection = true;
        sharedCategory = null;
        currentKind = null;
        currentEntry = null;
      } else {
        inSharedSection = false;
        sharedCategory = null;
        currentEntry = null;
      }
      continue;
    }

    if (line.startsWith('### ')) {
      if (inSharedSection) {
        if (line.includes('影響行程')) sharedCategory = 'strategy';
        else if (line.includes('實用')) sharedCategory = 'tips';
        else if (line.includes('新地點') || line.includes('新食物')) sharedCategory = 'inspiration';
        else sharedCategory = 'inspiration';
      } else {
        if (line.includes('地方')) currentKind = 'place';
        else if (line.includes('食物')) currentKind = 'food';
        currentEntry = null;
      }
      continue;
    }

    if (!inSharedSection && line.startsWith('#### ')) {
      const headingText = line.slice(5).trim();
      if (currentKind === 'place') {
        const def = PLACE_DEFS.find((d) => d.match.test(headingText));
        if (!def) {
          throw new Error(`Unmapped place heading at line ${i + 1}: ${headingText}`);
        }
        if (usedPlaceIds.has(def.id)) {
          throw new Error(`Duplicate place mapping "${def.id}" at line ${i + 1}: ${headingText}`);
        }
        usedPlaceIds.add(def.id);
        placeOrder += 1;
        currentEntry = {
          id: def.id,
          indexNum: placeOrder,
          name: def.name,
          jpName: def.jpName,
          dayId: def.dayId,
          category: def.category,
          note: def.note,
          links: [],
          _usedTags: new Set(),
        };
        places.push(currentEntry);
      } else if (currentKind === 'food') {
        const def = FOOD_DEFS.find((d) => d.match.test(headingText));
        if (!def) {
          throw new Error(`Unmapped food heading at line ${i + 1}: ${headingText}`);
        }
        if (usedFoodIds.has(def.id)) {
          throw new Error(`Duplicate food mapping "${def.id}" at line ${i + 1}: ${headingText}`);
        }
        usedFoodIds.add(def.id);
        foodOrder += 1;
        currentEntry = {
          id: def.id,
          indexNum: foodOrder,
          name: def.name,
          jpName: def.jpName,
          dayId: def.dayId,
          placeId: def.placeId,
          cue: def.cue,
          links: [],
          _usedTags: new Set(),
        };
        foods.push(currentEntry);
      }
      continue;
    }

    if (/^\d+\.\s+\[/.test(line)) {
      const parsed = parseLinkLine(line, i + 1);

      if (inSharedSection) {
        if (!sharedCategory) {
          throw new Error(`Shared link without category at line ${i + 1}: ${line}`);
        }
        if (seenSharedUrls.has(parsed.url)) continue;
        seenSharedUrls.add(parsed.url);

        const bucket = sharedBuckets[sharedCategory];
        const shortTag = extractShortTag(parsed.rawLabel, bucket._usedTags);
        const linkObj = {
          id: `${bucket.id}-ig-${bucket.links.length + 1}`,
          url: parsed.url,
          handle: parsed.handle,
          shortTag,
          type: parsed.type,
        };
        bucket.links.push(linkObj);
        sharedByCode.set(extractUrlCode(parsed.url), linkObj);
        continue;
      }

      if (!currentEntry) {
        throw new Error(`Found link without active heading at line ${i + 1}: ${line}`);
      }
      const shortTag = extractShortTag(parsed.rawLabel, currentEntry._usedTags);
      const linkIdx = currentEntry.links.length + 1;
      currentEntry.links.push({
        id: `${currentEntry.id}-ig-${linkIdx}`,
        url: parsed.url,
        handle: parsed.handle,
        shortTag,
        type: parsed.type,
      });
    }
  }

  // Add 49th place: 榴岡天満宮 (from shared pick Dao5feERPa7)
  const tsutsuLink = sharedByCode.get('Dao5feERPa7');
  if (!tsutsuLink) {
    throw new Error('Expected shared pick for 榴岡天満宮 (Dao5feERPa7) not found in source markdown');
  }
  places.push({
    ...EXTRA_PLACE_TSUTSUJIGAOKA,
    links: [
      {
        id: `${EXTRA_PLACE_TSUTSUJIGAOKA.id}-ig-1`,
        url: tsutsuLink.url,
        handle: tsutsuLink.handle,
        shortTag: tsutsuLink.shortTag,
        type: tsutsuLink.type,
      },
    ],
    _usedTags: new Set([tsutsuLink.shortTag]),
  });

  // Attach Ginzan / Zao / Yamadera / Abe Kamaboko shared picks to their target places (dedup by URL)
  const placeById = new Map(places.map((p) => [p.id, p]));
  for (const rule of SHARED_LINK_PLACE_ATTACHMENTS) {
    const sharedLink = sharedByCode.get(rule.code);
    if (!sharedLink) continue;
    for (const targetPlaceId of rule.placeIds) {
      const targetPlace = placeById.get(targetPlaceId);
      if (!targetPlace) continue;
      const alreadyExists = targetPlace.links.some((l) => l.url === sharedLink.url);
      if (alreadyExists) continue;
      targetPlace.links.push({
        id: `${targetPlace.id}-ig-${targetPlace.links.length + 1}`,
        url: sharedLink.url,
        handle: sharedLink.handle,
        shortTag: sharedLink.shortTag,
        type: sharedLink.type,
      });
      targetPlace._usedTags.add(sharedLink.shortTag);
    }
  }

  // Strip internal scratch Sets
  const cleanPlaces = places.map(({ _usedTags, ...rest }) => rest);
  const cleanFoods = foods.map(({ _usedTags, ...rest }) => rest);
  const cleanSharedPicks = [
    sharedBuckets.strategy,
    sharedBuckets.inspiration,
    sharedBuckets.tips,
  ].map(({ _usedTags, ...rest }) => rest);

  // Strict invariants
  if (cleanPlaces.length !== 49) {
    throw new Error(`Expected exact 49 places (48 + 榴岡天満宮), got ${cleanPlaces.length}`);
  }
  if (cleanFoods.length !== 26) {
    throw new Error(`Expected exact 26 foods, got ${cleanFoods.length}`);
  }
  const sharedPickLinkCount = cleanSharedPicks.reduce((sum, g) => sum + g.links.length, 0);
  if (sharedPickLinkCount !== 18) {
    throw new Error(`Expected exact 18 shared picks, got ${sharedPickLinkCount}`);
  }

  const totalPlaceLinks = cleanPlaces.reduce((sum, p) => sum + p.links.length, 0);
  const totalFoodLinks = cleanFoods.reduce((sum, f) => sum + f.links.length, 0);
  const uniqueUrls = new Set([
    ...cleanPlaces.flatMap((p) => p.links.map((l) => l.url)),
    ...cleanFoods.flatMap((f) => f.links.map((l) => l.url)),
    ...cleanSharedPicks.flatMap((g) => g.links.map((l) => l.url)),
  ]);

  const vault = {
    meta: {
      source: path.basename(DEFAULT_INPUT),
      placeCount: cleanPlaces.length,
      foodCount: cleanFoods.length,
      sharedPickGroupCount: cleanSharedPicks.length,
      sharedPickLinkCount,
      placeLinkCount: totalPlaceLinks,
      foodLinkCount: totalFoodLinks,
      totalLinkCount: totalPlaceLinks + totalFoodLinks + sharedPickLinkCount,
      uniqueUrlCount: uniqueUrls.size,
    },
    places: cleanPlaces,
    foods: cleanFoods,
    sharedPicks: cleanSharedPicks,
  };

  // Final privacy guard before emitting JSON
  const serialized = JSON.stringify(vault, null, 2);
  for (const re of PERSONAL_IDENTITY_GUARDS) {
    if (re.test(serialized)) {
      throw new Error(`Privacy redline triggered in generated igVault.json: matched ${re}`);
    }
  }

  return vault;
}

function main() {
  const inputIdx = process.argv.indexOf('--input');
  const inputPath =
    inputIdx !== -1 && process.argv[inputIdx + 1]
      ? process.argv[inputIdx + 1]
      : DEFAULT_INPUT;

  if (!fs.existsSync(inputPath)) {
    console.error(`[parse-ig-list] Source markdown not found: ${inputPath}`);
    process.exit(1);
  }

  const rawMarkdown = fs.readFileSync(inputPath, 'utf8');
  const vault = parseMarkdown(rawMarkdown);

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(vault, null, 2)}\n`, 'utf8');

  console.log(
    `[parse-ig-list] OK -> ${OUTPUT_PATH}\n` +
      `  places:       ${vault.meta.placeCount} (${vault.meta.placeLinkCount} links)\n` +
      `  foods:        ${vault.meta.foodCount} (${vault.meta.foodLinkCount} links)\n` +
      `  sharedPicks:  ${vault.meta.sharedPickGroupCount} groups (${vault.meta.sharedPickLinkCount} links)\n` +
      `  total:        ${vault.meta.totalLinkCount} IG links (${vault.meta.uniqueUrlCount} unique URLs)`,
  );
}

main();
