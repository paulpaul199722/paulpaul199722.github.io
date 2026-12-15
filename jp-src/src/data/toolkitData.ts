import type {
  BookingDeadline,
  BudgetRow,
  EmailTemplateDef,
  GearItem,
} from '../types/trip';

export const BOOKING_DEADLINES: BookingDeadline[] = [
  {
    id: 'deadline-wakamatsuya',
    phaseLabel: '即訂',
    title: '預訂 1/29 藏王「和歌の宿 わかまつや」',
    cue: 'A5 山形牛一泊二食（¥86,900／2人），24 小時免費貸切私湯；僅餘 10 疊禁煙和室，60 日前起設取消費',
    officialUrl: 'https://www.wakamatuya.co.jp/',
    officialLabel: '若松屋官網',
  },
  {
    id: 'deadline-ginzan-shuttle',
    phaseLabel: '即訂',
    title: '預訂 1/28 銀山官方專車 Course ①（14:30→17:20）',
    cue: '¥5,500／人，JR 大石田站西口 14:20 前集合，包日景、煤氣燈及黃金藍調；20 日前起設取消費',
    officialUrl: 'https://www.goorby.jp/jitabi/detail/1451',
    officialLabel: 'GOORBY 預約',
  },
  {
    id: 'deadline-dormy-inn',
    phaseLabel: '即訂',
    title: '預訂 Dormy Inn 仙台站前（1/27–29 及 1/30–2/1）',
    cue: '4 晚素泊參考 ¥59,850／2人，訂後即電郵確認 1/29 去藏王當晚免費隔夜寄喼',
    officialUrl: 'https://dormy-hotels.com/dormyinn/hotels/sendai_ekimae/',
    officialLabel: 'Dormy Inn 官網',
  },
  {
    id: 'deadline-hkexpress',
    phaseLabel: '即訂',
    title: '購買 HK Express 1/27–2/1 機票＋暴雪旅保',
    cue: 'UO890 去／UO891 返，香港機場 T2 U 行離港；Essential 包 20kg 寄艙不包頭頂手提喼',
    officialUrl: 'https://www.hkexpress.com/',
    officialLabel: 'HK Express 官網',
  },
  {
    id: 'deadline-bus-to-zao',
    phaseLabel: '12/29 08:00',
    targetIso: '2026-12-29T08:00:00+08:00',
    title: '搶 1/29 仙台東口 → 藏王 08:00 直行高速巴士',
    cue: '全席預約制 ¥2,800／人，東口 76 號站牌出發，85 分鐘直達（車上無廁所）',
    officialUrl: 'https://japanbusonline.com/',
    officialLabel: 'Japan Bus Online',
  },
  {
    id: 'deadline-bus-from-zao',
    phaseLabel: '12/30 08:00',
    targetIso: '2026-12-30T08:00:00+08:00',
    title: '搶 1/30 藏王 → 仙台東口 10:30 直行高速巴士',
    cue: '週六日限定早班極快滿座，全席預約制 ¥2,800／人，11:55 抵仙台接松島行程',
    officialUrl: 'https://japanbusonline.com/',
    officialLabel: 'Japan Bus Online',
  },
  {
    id: 'deadline-hananoyu',
    phaseLabel: '1 月上旬',
    title: '預約 1/31 秋保「ホテル華乃湯」11:30 貸切露天私湯',
    cue: '日歸溪景露天私湯 1 小時連 3 疊和室（兩人共 ¥5,400），出發前 2–3 星期經表單或致電 022-397-3141 預約',
    officialUrl: 'https://www.hananoyu.com/',
    officialLabel: '華乃湯官網',
  },
  {
    id: 'deadline-dining-tsubasa',
    phaseLabel: '1 月上旬',
    title: '預訂餐廳（閣・仔虎・善治郎）＋山形新幹線翼號 e-ticket',
    cue: '1/27 閣牛舌（TableCheck）、1/30 仔虎 19:00、2/1 善治郎 11:00（平日電訂 022-723-1877）及 1/28 翼號閑散期 ¥1,810',
    officialUrl: 'https://www.team-toranomon.com/location/ekimae/',
    officialLabel: '仔虎仙台站前店',
  },
  {
    id: 'deadline-zao-ropeway',
    phaseLabel: '1/21 23:00',
    targetIso: '2027-01-21T23:00:00+08:00',
    title: 'Asoview 搶 1/29 藏王日間優先纜車乘車券',
    cue: '山麓線上行優先乘車券含 4 區間往復（¥6,500–¥7,500），日本 1/22 00:00 ＝ 香港 1/21 23:00 開賣',
    officialUrl: 'https://www.asoview.com/',
    officialLabel: 'Asoview 官網',
  },
  {
    id: 'deadline-night-cruiser',
    phaseLabel: '1/22 13:00',
    targetIso: '2027-01-22T13:00:00+08:00',
    title: '官網搶 1/29 20:00 夜間雪上車 Night Cruiser',
    cue: '樹冰幻想回廊 ¥8,000／人（日本 14:00 ＝ 香港 13:00 獨家開賣），搶妥即電郵若松屋鎖定 18:00 晚餐及專車',
    officialUrl: 'https://zaoropeway.co.jp/',
    officialLabel: '藏王纜車官網',
  },
  {
    id: 'deadline-departure',
    phaseLabel: '1/27 09:00',
    targetIso: '2027-01-27T09:00:00+08:00',
    title: '出發：UO890 香港機場 T2 飛仙台',
    cue: '06:30 前抵香港機場 T2 U 行辦理登機及寄艙，預先填好 Visit Japan Web 快速入境',
    officialUrl: 'https://www.hkexpress.com/',
    officialLabel: 'HK Express 航班',
  },
];

export const GEAR_ITEMS: GearItem[] = [
  {
    id: 'gear-snow-boots',
    group: 'footwear',
    groupLabel: '鞋具與防滑',
    label: '防水高筒雪靴（深鞋紋防滑底）',
    cue: '出發前噴防水噴霧，應付山寺 1,015 級石階、銀山及藏王積雪斜路',
  },
  {
    id: 'gear-shoe-spikes',
    group: 'footwear',
    groupLabel: '鞋具與防滑',
    label: '易脫式防滑鞋套／簡易冰爪',
    cue: '踏入山寺五大堂木造地板、室內及上車前必須除下；可在仙台 Mont-bell／Loft 補買',
  },
  {
    id: 'gear-merino-socks',
    group: 'footwear',
    groupLabel: '鞋具與防滑',
    label: 'Merino 美麗諾羊毛厚襪（多備 2 對）',
    cue: '排汗保暖且濕氣不冰腳，雪地切忌穿純棉襪',
  },
  {
    id: 'gear-foot-warmers',
    group: 'footwear',
    groupLabel: '鞋具與防滑',
    label: '腳底專用暖包＋普通手握暖包',
    cue: '零下 10°C 藏王山頂及山寺爬坡必備，防止腳趾凍僵',
  },
  {
    id: 'gear-base-layer',
    group: 'clothing',
    groupLabel: '洋蔥穿搭',
    label: '內層：超極暖發熱內衣及發熱褲',
    cue: '三層洋蔥穿搭底層，配合室內 22–25°C 暖氣方便調節',
  },
  {
    id: 'gear-mid-layer',
    group: 'clothing',
    groupLabel: '洋蔥穿搭',
    label: '中層：易脫輕羽絨背心或抓毛絨',
    cue: '進入電車、商場及餐廳時可迅速脫下，避免過熱出汗後受寒',
  },
  {
    id: 'gear-outer-coat',
    group: 'clothing',
    groupLabel: '洋蔥穿搭',
    label: '外層：長身防風防水厚羽絨（帶帽）',
    cue: '藏王山頂風雪強勁，防風防水外層比單純厚棉更保暖',
  },
  {
    id: 'gear-winter-accessories',
    group: 'clothing',
    groupLabel: '洋蔥穿搭',
    label: '蓋耳冷帽／耳罩・防風觸控手套・頸巾面罩',
    cue: '保護雙耳與臉部防凍傷；浸藏王酸性硫磺泉前須除下銀飾及金屬配件',
  },
  {
    id: 'gear-powerbank',
    group: 'devices',
    groupLabel: '電力與聯絡',
    label: '外置充電器（必須隨身帶入車廂）',
    cue: '搭飛機及藏王高速巴士時嚴禁放入寄艙或車底行李倉，必須隨身帶上座位',
  },
  {
    id: 'gear-phone-warmth',
    group: 'devices',
    groupLabel: '電力與聯絡',
    label: '手機內袋保暖收納＋拭鏡布',
    cue: '零下電池耗電極快，不拍照時連暖包放於大褸內袋',
  },
  {
    id: 'gear-vjw-esim',
    group: 'devices',
    groupLabel: '電力與聯絡',
    label: '日本 eSIM 數據＋填妥 Visit Japan Web',
    cue: '預先截圖入境及海關 QR Code，抵仙台機場避開同段航班人潮',
  },
  {
    id: 'gear-sendai-apps',
    group: 'devices',
    groupLabel: '電力與聯絡',
    label: '安裝仙台叫車 App「GO」及「どこバス仙台」',
    cue: 'Day 6 瑞鳳殿叫的士返站、Day 5 查雪天秋保巴士實時班次極實用',
  },
  {
    id: 'gear-daypack',
    group: 'devices',
    groupLabel: '電力與聯絡',
    label: '1 晚輕便背囊（Day 3 上藏王專用）',
    cue: '大喼寄存 Dormy Inn，只揹 1 晚換洗衣物輕裝搭直行高速巴士',
  },
  {
    id: 'gear-jpy-cash',
    group: 'payments',
    groupLabel: '現金與票券',
    label: '日圓現金（多備 ¥500 硬幣及 ¥1,000 紙幣）',
    cue: '山寺參拜費 ¥500 只收現金，銀山攤檔、藏王入湯稅 ¥150 及的士均適用',
  },
  {
    id: 'gear-oishida-paper',
    group: 'payments',
    groupLabel: '現金與票券',
    label: '大石田站不支援普通 Suica（買紙飛或 e-ticket）',
    cue: 'Day 2 往返大石田搭翼號用新幹線 e-ticket 或紙飛，普通車必買 ¥720 紙飛；山寺儲物櫃只收無現金',
  },
  {
    id: 'gear-sendai-pass',
    group: 'payments',
    groupLabel: '現金與票券',
    label: 'Day 5 仙台區域通票（Sendai Area Pass ¥1,420）',
    cue: '提前 1 日憑護照於 JR 仙台站售票機買定，秋保大瀑布巴士來回即慳過 ¥1,040／人',
  },
  {
    id: 'gear-offline-docs',
    group: 'payments',
    groupLabel: '現金與票券',
    label: '離線儲存預約確認頁＋護照副本＋暴雪旅保單',
    cue: '含機票、酒店、銀山專車、藏王直行巴、優先纜車及雪上車憑證，防山區收訊不穩',
  },
];

export const EMAIL_TEMPLATES: EmailTemplateDef[] = [
  {
    id: 'dormy',
    label: 'Dormy Inn 寄喼',
    recipient: '天然温泉 萩の湯 ドーミーイン仙台駅前',
    usageCue:
      '訂完 Stay A（1/27–29）及 Stay B（1/30–2/1）後，經官網「お問い合わせ」表單或訂房平台訊息傳送，確認 1/29 隔夜寄存大喼。',
    subjectTemplate:
      '宿泊予約の間のスーツケースお預かりについて（1月27日〜29日・1月30日〜2月1日）',
    bodyTemplate: `天然温泉 萩の湯 ドーミーイン仙台駅前 ご担当者様

お世話になっております。
以下の日程で貴ホテルを予約しております、{{guestName}} と申します。

・予約①：2027年1月27日（水）〜1月29日（金）2泊（予約番号：{{stayARef}}）
・予約②：2027年1月30日（土）〜2月1日（月）2泊（予約番号：{{stayBRef}}）

1月29日は蔵王温泉へ1泊し、翌日1月30日に再び貴ホテルへ戻って宿泊する予定です。
大変恐縮ですが、1月29日のチェックアウト後から1月30日のチェックインまで、大型スーツケース{{bagCount}}個を1泊お預かりいただくことは可能でしょうか。

お忙しいところ恐れ入りますが、ご確認のほどよろしくお願いいたします。

{{guestName}}`,
  },
  {
    id: 'wakamatsuya',
    label: '若松屋 晚餐與雪車',
    recipient: '和歌の宿 わかまつや',
    usageCue:
      '訂完 1/29 房間後（或 1/22 搶到 20:00 雪上車後），經官網查詢表單或訂房備註傳送，確認早到寄袋、18:00 晚餐及免費接駁車。',
    subjectTemplate:
      '1月29日宿泊のご連絡（荷物預かり・夕食時間・樹氷幻想回廊送迎のお願い）',
    bodyTemplate: `和歌の宿 わかまつや ご担当者様

お世話になっております。
2027年1月29日（金）より1泊2名で予約しております、{{guestName}} と申します。
（予約番号：{{wakamatsuyaRef}}）

当日のスケジュールにつきまして、以下の3点をご相談・お願い申し上げます。

1. 1月29日朝09:25頃に蔵王温泉バスターミナルへ到着予定です。チェックイン前に手荷物をお預かりいただき、蔵王ロープウェイ山麓駅までの送迎をお願いできますでしょうか。
2. 夜20:00発の「樹氷幻想回廊ツアー（ナイトクルーザー号）」に参加予定です（19:40集合）。そのため、夕食の開始時間を18:00頃にお願いできますでしょうか。
3. 夕食後（19:25〜19:30頃）の蔵王ロープウェイ山麓駅への送り、およびツアー終了後（21:20頃）のお迎え送迎もお願いできますでしょうか。

なお、食材アレルギーは特にございません。
どうぞよろしくお願いいたします。

{{guestName}}`,
  },
  {
    id: 'hananoyu',
    label: '華乃湯 私湯預約',
    recipient: '秋保温泉 ホテル華乃湯',
    usageCue:
      '出發前 2–3 星期經官網表單查詢，或請 Dormy Inn 前台代致電 022-397-3141 預約 1/31 週日 11:30 日歸溪景露天貸切風呂。',
    subjectTemplate: '1月31日（日）日帰り貸切露天風呂のご予約について',
    bodyTemplate: `秋保温泉 ホテル華乃湯 ご担当者様

お世話になっております。香港より旅行予定の {{guestName}} と申します。
2027年1月31日（日）に、大人2名で日帰り入浴および「貸切露天風呂（1時間）」の利用を希望しております。

・希望日時：2027年1月31日（日）11:30〜12:30（難しい場合は11:00〜13:00の間の空き枠を教えてください）
・利用人数：大人2名
・連絡先メール：{{guestEmail}}

当日、予約枠に空きはございますでしょうか。
また、予約確定に必要な情報や注意点（タオルレンタル等）がございましたらご教示いただけますと幸いです。

よろしくお願いいたします。

{{guestName}}`,
  },
];

export const BUDGET_ROWS: BudgetRow[] = [
  {
    id: 'budget-flights',
    category: '來回直飛機票',
    detail: 'HK Express 香港 ⇄ 仙台直飛（連稅及 20kg 寄艙行李估算）',
    perPersonHkd: 'HK$3,400 – $4,200',
    minHkd: 3400,
    maxHkd: 4200,
  },
  {
    id: 'budget-dormy',
    category: 'Dormy Inn 仙台站前（4 晚）',
    detail: '1/27–29（¥29,700）＋ 1/30–2/1（¥30,150）素泊共 ¥59,850 ÷ 2 ＝ ¥29,925／人',
    perPersonHkd: 'HK$1,470',
    minHkd: 1470,
    maxHkd: 1470,
  },
  {
    id: 'budget-wakamatsuya',
    category: '藏王わかまつや（1 晚）',
    detail: '1/29 A5 山形牛一泊二食 ¥86,900 ÷ 2 ＝ ¥43,450／人（含稅及服務費）',
    perPersonHkd: 'HK$2,130',
    minHkd: 2130,
    maxHkd: 2130,
  },
  {
    id: 'budget-transit',
    category: '當地全部交通',
    detail:
      '機場線 ¥1,344 ＋ Day 2 山寺山形大石田（含閑散期新幹線 ¥1,810×2）¥5,875 ＋ 銀山 Course ① ¥5,500 ＋ 藏王直行巴來回 ¥5,600 ＋ 松島 ¥880 ＋ Day 5 仙台 Area Pass ¥1,420 ＋ 盧葡兒 ¥300 ＋ 瑞鳳殿的士分攤 ¥500（約 ¥21,420）',
    perPersonHkd: 'HK$1,050 – $1,100',
    minHkd: 1050,
    maxHkd: 1100,
  },
  {
    id: 'budget-activities',
    category: '門票與情侶體驗',
    detail:
      '山寺 ¥500 ＋ 藏王日間優先纜車 ¥6,500–¥7,500 ＋ 夜間雪上車 ¥8,000 ＋ 松島遊船 ¥1,500 ＋ Day 5 秋保華乃湯日歸露天私湯分攤 ¥2,700 ＋ 瑞鳳殿 ¥570（約 ¥19,770–¥20,770）',
    perPersonHkd: 'HK$970 – $1,020',
    minHkd: 970,
    maxHkd: 1020,
  },
  {
    id: 'budget-dining',
    category: '餐飲（6 日）',
    detail:
      '已扣 Day 3 晚／Day 4 早；含閣牛舌、善治郎、仔虎燒肉、松島烤牡蠣海鮮、秋保酒莊午餐及試飲、さいち飯糰、朝市、青山文庫、ホシヤマ珈琲店、芹菜鍋居酒屋（另包 4 晚免費宵夜拉麵）',
    perPersonHkd: 'HK$2,250 – $2,700',
    minHkd: 2250,
    maxHkd: 2700,
  },
  {
    id: 'budget-misc',
    category: '稅項・雪地補貨・保險與手信',
    detail:
      '仙台住宿稅（¥300×4 晚＝¥1,200）＋ 藏王入湯稅 ¥150 ＋ Day 1 冰爪暖包補貨（約 HK$250）＋ 暴雪保險及 eSIM（HK$300）＋ 藥妝手信（HK$1,000–$1,500）',
    perPersonHkd: 'HK$1,600 – $2,150',
    minHkd: 1600,
    maxHkd: 2150,
  },
];
