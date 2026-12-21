import type {
  BookingDeadline,
  BudgetRow,
  EmailTemplateDef,
  GearItem,
} from '../types/trip';

export interface PlanCostComparisonRow {
  id: 'transit' | 'hybrid' | 'drive' | 'jr-pass-trap';
  planLabel: string;
  badge: string;
  totalTwoAdultsHkd: string;
  perPersonHkd: string;
  minTwoAdultsHkd: number;
  maxTwoAdultsHkd: number;
  highlights: string;
  caution: string;
  recommended: boolean;
}

export const BOOKING_DEADLINES: BookingDeadline[] = [
  {
    id: 'deadline-dormy-inn',
    phaseLabel: '即訂',
    title: '預訂 Dormy Inn 仙台站前／ANNEX（1/27 ＋ 1/29–2/1 拆單）',
    cue: '仙台共 4 晚拆兩張單，集團官方明文准許 1/28 上山過夜免費跨日寄大喼；訂後即電郵確認大喼件數（二人 4 晚參考 HK$3100–HK$3900）',
    officialUrl:
      'https://www.booking.com/hotel/jp/dormy-inn-sendai-ekimae.zh-tw.html?checkin=2027-01-27&checkout=2027-01-28&group_adults=2&group_children=0&no_rooms=1&selected_currency=HKD',
    officialLabel: 'Booking 訂房',
  },
  {
    id: 'deadline-kaminoyama-ryokan',
    phaseLabel: '即訂',
    title: '預訂上山溫泉 1 晚一泊二食（1/28 主選或調位 1/29 鎖古窯）',
    cue: '1/28 香港 Booking.com 實測有房：御宿森之音 HK$2428／花明之宿月之池 HK$2257／葉山館 HK$2188／悠湯之鄉湯佐 HK$2125；如想住百選名宿古窯可調位 1/29 鎖房 HK$2716（二人連早晚餐）',
    officialUrl:
      'https://www.booking.com/hotel/jp/oyado-morinone.zh-tw.html?checkin=2027-01-28&checkout=2027-01-29&group_adults=2&group_children=0&no_rooms=1&selected_currency=HKD',
    officialLabel: 'Booking 訂房',
  },
  {
    id: 'deadline-idp-4wd',
    phaseLabel: '即訂（自駕專用）',
    title: '辦香港 1949 公約國際駕照 IDP ＋ 預訂仙台站 4WD 雪胎全險車',
    cue: '香港運輸署辦理 1949 公約 IDP（HK$80，P 牌嚴禁日本駕車）；選 1 日混搭或全程 4 日自駕必加 4WD＋雪胎＋CDW/NOC 全險；唔揸車方案可跳過',
    officialUrl:
      'https://www.gov.hk/tc/residents/transport/drivinglicense/osintldrivingpermit.htm',
    officialLabel: '香港政府 IDP',
  },
  {
    id: 'deadline-bus-to-zao',
    phaseLabel: '12/28 08:00',
    targetIso: '2026-12-28T08:00:00+08:00',
    title: '搶 1/28 仙台東口 → 藏王 08:00 直行高速巴士',
    cue: '全席預約制 ¥2800／人（HK$137），東口 76 號站牌出發 85 分直達（車上無廁所）；1 個月前香港時間 08:00 於 JapanBusOnline 開賣',
    officialUrl: 'https://japanbusonline.com/',
    officialLabel: 'JapanBusOnline',
  },
  {
    id: 'deadline-zao-ropeway',
    phaseLabel: '1/20 23:00',
    targetIso: '2027-01-20T23:00:00+08:00',
    title: 'Asoview 搶 1/28 藏王日間優先纜車乘車券',
    cue: '¥6500–¥7500／人（HK$319–HK$368，7 日前 23:00 HKT 開賣，僅包山麓線上行）；山頂線停駛時切勿掃碼入山麓線以免喪失自動退票權',
    officialUrl: 'https://www.asoview.com/',
    officialLabel: 'Asoview 購票',
  },
  {
    id: 'deadline-ginzan-aquarium',
    phaseLabel: '出發前 1 週',
    title: '預約 1/29 銀山回程 ＋ 視天氣買水族館冬季雙人套票',
    cue: '唔揸車訂東雲／尾花澤當地豁免的士 17:45（¥7700 接 18:58 翼號）；全程自駕預購大正浪漫館 15:40/16:00 接駁巴（¥1200 送 +90 分優先回程）；確認天氣後於 7-11/Lawson/Asoview 買水族館冬季雙人套票（¥5000 包摩天輪）',
    officialUrl: 'https://www.ginzan-artmuseum.com/shuttle/',
    officialLabel: '銀山接駁預約',
  },
  {
    id: 'deadline-departure',
    phaseLabel: '1/27 09:00',
    targetIso: '2027-01-27T09:00:00+08:00',
    title: '出發：UO890 飛仙台（2/1 15:00 UO891 返港）',
    cue: '1/27 09:00 起飛 14:05 抵仙台，先填 Visit Japan Web；2/1 回程 UO891 15:00 起飛（14:00 截櫃），務必 12:30 前搭仙台機場線（¥672）',
    officialUrl: 'https://www.hkexpress.com/',
    officialLabel: 'HK Express',
  },
];

export const GEAR_ITEMS: GearItem[] = [
  {
    id: 'gear-snow-boots',
    group: 'footwear',
    groupLabel: '鞋具與防滑',
    label: '防水高筒雪靴（深鞋紋防滑底）',
    cue: '出發前噴防水噴霧，應付銀山溫泉雪街、藏王及狐狸村積雪斜路；勿穿淺色名牌鞋入狐狸村',
  },
  {
    id: 'gear-shoe-spikes',
    group: 'footwear',
    groupLabel: '鞋具與防滑',
    label: '易脫式防滑鞋套／簡易冰爪',
    cue: '銀山雪街及藏王結冰斜路必備，踏入室內、木地板及上車前必須除下；可在仙台 Loft 或 Mont-bell 補買',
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
    label: '鞋底足貼暖包＋手握暖包（藏王山頂體感 -20°C）',
    cue: '藏王山頂強風體感低至 -20°C，貼鞋底防腳趾凍僵，另留暖包貼手機防低溫極速掉電',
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
    cue: '進入電車、商場、水族館室內區及餐廳時可迅速脫下，避免出汗後受寒',
  },
  {
    id: 'gear-outer-coat',
    group: 'clothing',
    groupLabel: '洋蔥穿搭',
    label: '外層：防風防水耐磨厚羽絨（帶帽深色佳）',
    cue: '藏王山頂風雪強勁，防風防水外層最關鍵；入狐狸村選深色耐磨外套較安心',
  },
  {
    id: 'gear-zao-goggles',
    group: 'clothing',
    groupLabel: '洋蔥穿搭',
    label: '藏王山頂 -20°C 三寶：防風面罩＋雪鏡＋防風觸控手套',
    cue: '1661m 山頂地吹雪刺面刺眼，配蓋耳冷帽保護雙耳；浸上山及藏王溫泉前須除下銀飾',
  },
  {
    id: 'gear-fox-dresscode',
    group: 'clothing',
    groupLabel: '洋蔥穿搭',
    label: '狐狸村穿搭避雷＋香味口罩',
    cue: '禁披肩頸巾、垂吊飾物抽繩、黑絲襪（易被誤當蛇咬破）及沙沙聲膠袋；冬日園區仍有狐臭建議備香味口罩',
  },
  {
    id: 'gear-drive-trio',
    group: 'devices',
    groupLabel: '電力與聯絡',
    label: '自駕必備三寶：香港正式駕照＋1949 公約 IDP＋護照正本',
    cue: '1 日混搭及全程 4 日自駕必須帶齊三件正本（P 牌嚴禁駕車）；租車必選 4WD＋雪胎＋CDW/NOC 全險',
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
    cue: '零下電池耗電極快，不拍照時連暖包放於大褸內袋防自動關機',
  },
  {
    id: 'gear-vjw-esim',
    group: 'devices',
    groupLabel: '電力與聯絡',
    label: '日本 eSIM 數據＋填妥 Visit Japan Web',
    cue: '預先截圖入境及海關 QR Code，1/27 抵仙台機場快速通關趕 15:08 機場線',
  },
  {
    id: 'gear-daypack',
    group: 'devices',
    groupLabel: '電力與聯絡',
    label: '1 晚輕便背囊（1/28 上山溫泉＋1/29 銀山專用）',
    cue: '大喼留 Dormy Inn 免費跨日寄存；花笠巴無大行李艙且銀山零儲物櫃，務必輕裝 1 晚出行',
  },
  {
    id: 'gear-jpy-cash',
    group: 'payments',
    groupLabel: '現金與票券',
    label: '日圓現金（花笠巴 ¥1000＋狐狸村 ¥2200＋白石的士 ¥5500）',
    cue: '花笠巴 ¥1000、狐狸村門票抱狐 ¥2200（¥1500+¥700）及白石的士 ¥5500 只收現金；多備 ¥1000 紙幣及 ¥500 硬幣',
  },
  {
    id: 'gear-oishida-paper',
    group: 'payments',
    groupLabel: '現金與票券',
    label: '大石田站唔收 Suica ＋ 切勿買 ¥35000 JR East Pass',
    cue: '往返大石田站須買紙飛或新幹線 e-ticket；仙台直飛 6 日買新版 ¥35000 JR East Pass 必蝕 HK$813–HK$2912，切勿購買',
  },
  {
    id: 'gear-sendai-pass',
    group: 'payments',
    groupLabel: '現金與票券',
    label: 'D4 仙台區域通票（Sendai Area Pass ¥1420）',
    cue: '唔揸車去狐狸村當日憑護照於 JR 仙台站買 1 張，覆蓋白石站來回（¥1606）及市區地鐵穩賺車資',
  },
  {
    id: 'gear-offline-docs',
    group: 'payments',
    groupLabel: '現金與票券',
    label: '離線儲存預約確認頁＋護照副本＋暴雪旅保單',
    cue: '含機票、Dormy Inn 兩張訂單、上山旅館、藏王巴、Asoview 優先券、銀山的士／接駁及租車確認書，防山區斷訊',
  },
];

export const EMAIL_TEMPLATES: EmailTemplateDef[] = [
  {
    id: 'dormy',
    label: 'Dormy Inn 寄喼',
    recipient: 'Dormy Inn 仙台站前（天然溫泉 萩之湯）',
    usageCue:
      '中文摘要：確認 1/27–28 與 1/29–2/1 拆單住宿之間（1/28 去藏王及上山溫泉過夜當晚）可免費跨日寄存大喼。訂完兩張單後經訂房平台訊息或電郵傳送。',
    subjectTemplate:
      '宿泊予約の間のスーツケースお預かりについて（1月27日〜28日・1月29日〜2月1日）',
    bodyTemplate: `天然温泉 萩の湯 ドーミーイン仙台駅前 ご担当者様

お世話になっております。
以下の日程で貴ホテルを予約しております、{{guestName}} と申します。

・予約①：2027年1月27日（水）〜1月28日（木）1泊（予約番号：{{stayARef}}）
・予約②：2027年1月29日（金）〜2月1日（月）3泊（予約番号：{{stayBRef}}）

1月28日は蔵王・かみのやま温泉へ1泊し、翌日1月29日に再び貴ホテルへ戻って宿泊する予定です。
大変恐縮ですが、1月28日のチェックアウト後から1月29日のチェックインまで、大型スーツケース{{bagCount}}個を1泊お預かりいただくことは可能でしょうか。

お忙しいところ恐れ入りますが、ご確認のほどよろしくお願いいたします。

{{guestName}}`,
  },
  {
    id: 'wakamatsuya',
    label: '上山溫泉 接駁與晚餐',
    recipient: '上山溫泉旅館（御宿森之音／古窯／月之池／葉山館）',
    usageCue:
      '中文摘要：確認 1/28（或調位 1/29 住古窯）入住時間、JR 上山溫泉站來回免費接駁車及一泊二食晚餐時間。訂房後經 Booking.com 訊息或電郵傳送，寄出前請填妥實際預訂旅館名。',
    subjectTemplate:
      '1月28日宿泊のご連絡（かみのやま温泉駅送迎・チェックイン・夕食時間のお願い）',
    bodyTemplate: `かみのやま温泉 ご宿泊旅館（おやど 森の音／日本の宿 古窯／花明りの宿 月の池／葉山舘）ご担当者様

お世話になっております。
2027年1月28日（木）より1泊2名・一泊二食プランで予約しております、{{guestName}} と申します。
（予約番号：{{wakamatsuyaRef}}）

当日のご到着およびご送迎につきまして、以下の3点をお願い・ご確認申し上げます。

1. 当日は蔵王温泉観光の後、15:30〜15:45頃に JR かみのやま温泉駅へ到着予定です。駅からの無料送迎バスをご予約いただけますでしょうか。
2. 夕食の開始時間は18:00頃または18:30頃を希望しております（食材アレルギーは特にございません）。
3. 翌1月29日（金）は11:12発または11:29発の列車で大石田・銀山温泉方面へ向かう予定です。チェックアウト後の駅行き送迎便のお時間を教えていただけますでしょうか。

お忙しいところ恐れ入りますが、ご確認のほどよろしくお願いいたします。

{{guestName}}`,
  },
  {
    id: 'hananoyu',
    label: '銀山當地豁免的士',
    recipient: '東雲觀光／尾花澤的士（銀山溫泉回程專用）',
    usageCue:
      '中文摘要：唔揸車方案適用！出發前 1 週預約 1/29（五）17:45 於銀山溫泉入口接載返 JR 大石田站（當地豁免的士，冬季車資約 ¥7700，穩接 18:58 翼號返山形／仙台）。',
    subjectTemplate:
      '1月29日（金）銀山温泉→JR大石田駅 タクシー迎車予約のお願い（17:45発）',
    bodyTemplate: `東雲観光株式会社／尾花沢タクシー株式会社 ご担当者様

お世話になっております。香港より旅行予定の {{guestName}} と申します。
2027年1月29日（金）夕方に、銀山温泉から JR 大石田駅までのタクシー迎車をお願いしたく、ご連絡いたしました。

・希望日時：2027年1月29日（金）17:45 頃
・乗車場所：銀山温泉入口付近（銀山荘前・バス停付近などご指定の場所）
・降車場所：JR 大石田駅（18:58発 新幹線つばさ158号に乗車予定です）
・利用人数：大人2名（手荷物のみ、大型スーツケースはございません）
・連絡先メール：{{guestEmail}}

当日17:45頃のご予約は可能でしょうか。
また、具体的な待ち合わせ場所および冬季料金の目安（現金支払い予定）につきましてもご教示いただけますと幸いです。

お忙しいところ恐れ入りますが、よろしくお願いいたします。

{{guestName}}`,
  },
];

export const PLAN_COST_COMPARISON: PlanCostComparisonRow[] = [
  {
    id: 'transit',
    planLabel: '唔揸車方案（Plan A）',
    badge: '最省零雪駕風險',
    totalTwoAdultsHkd: 'HK$1463 – HK$2020',
    perPersonHkd: 'HK$732 – HK$1010',
    minTwoAdultsHkd: 1463,
    maxTwoAdultsHkd: 2020,
    highlights:
      '全鐵道＋高速巴＋1 張 Sendai Area Pass＋銀山回程當地豁免的士＋白石的士；免國際駕照且零雪地駕駛風險',
    caution:
      '1/28 藏王直行巴（12/28 08:00 開搶）及 1/29 銀山 17:45 當地豁免的士須提早預約；大石田站不收 Suica 須買紙飛或 e-ticket',
    recommended: true,
  },
  {
    id: 'hybrid',
    planLabel: '1 日混搭自駕（Plan B-1）',
    badge: '高彈性釋放週日',
    totalTwoAdultsHkd: 'HK$1893 – HK$2009',
    perPersonHkd: 'HK$947 – HK$1005',
    minTwoAdultsHkd: 1893,
    maxTwoAdultsHkd: 2009,
    highlights:
      '山形段照搭公車，僅 D4 週六租 1 日 4WD 雪胎車直串狐狸村＋水族館＋三井 Outlet（零過夜泊車費），解放 D5 週日全日去松島',
    caution:
      '須帶香港正式駕照＋1949 公約 IDP＋護照正本（P 牌嚴禁）；上狐狸村約 10km 山路易有壓雪黑冰，必加 4WD＋雪胎＋CDW/NOC 全險',
    recommended: true,
  },
  {
    id: 'drive',
    planLabel: '全程 4 日 4WD 自駕（Plan B-2）',
    badge: '行李隨車高成本',
    totalTwoAdultsHkd: 'HK$3154 – HK$4075',
    perPersonHkd: 'HK$1577 – HK$2038',
    minTwoAdultsHkd: 3154,
    maxTwoAdultsHkd: 4075,
    highlights:
      'D2–D5 仙台站取還 4WD 雪胎全險車連 ETC、油費及仙台泊車，全程彈性調度免轉車候車',
    caution:
      '比唔揸車貴約 2 倍兼須應付尾花澤豪雪、藏王雪道全封、R347 夜間封閉及大正浪漫館強制轉乘接駁，無雪駕經驗不建議',
    recommended: false,
  },
  {
    id: 'jr-pass-trap',
    planLabel: 'JR East Pass 5 日（避買陷阱）',
    badge: '必蝕切勿購買',
    totalTwoAdultsHkd: 'HK$4162 – HK$4554',
    perPersonHkd: 'HK$2081 – HK$2277',
    minTwoAdultsHkd: 4162,
    maxTwoAdultsHkd: 4554,
    highlights:
      '原 ¥30000 東北版已廢止，新版全區域 5 日加至 ¥35000／人（二人單票已 HK$3430），6 日行程必漏 1 程機場線且不包藏王／花笠／循環巴',
    caution:
      '即使全程搭爆新幹線指定席，5 日內 JR 實值遠低於票價，二人必蝕 HK$813–HK$2912；仙台直飛進出 100% 唔買',
    recommended: false,
  },
];

export const BUDGET_ROWS: BudgetRow[] = [
  {
    id: 'budget-flights',
    category: '來回直飛機票',
    detail: 'HK Express 香港 ⇄ 仙台直飛（UO890 去／UO891 返，連稅及 20kg 寄艙行李估算）',
    perPersonHkd: 'HK$3400 – HK$4200',
    minHkd: 3400,
    maxHkd: 4200,
  },
  {
    id: 'budget-dormy',
    category: 'Dormy Inn 仙台站前／ANNEX（4 晚拆單）',
    detail: '1/27 1 晚＋1/29–2/1 3 晚素泊（免費跨日寄喼）二人參考 HK$3100–HK$3900 ÷ 2',
    perPersonHkd: 'HK$1550 – HK$1950',
    minHkd: 1550,
    maxHkd: 1950,
  },
  {
    id: 'budget-wakamatsuya',
    category: '上山溫泉旅館（1 晚一泊二食）',
    detail:
      '1/28 御宿森之音 HK$2428／月之池 HK$2257／葉山館 HK$2188／湯佐 HK$2125（或調位 1/29 鎖古窯 HK$2716）÷ 2',
    perPersonHkd: 'HK$1065 – HK$1360',
    minHkd: 1065,
    maxHkd: 1360,
  },
  {
    id: 'budget-transit',
    category: '當地全部交通（Option E 唔揸車基準）',
    detail:
      '唔揸車 Plan A 二人 HK$1463–HK$2020 ÷ 2（1 日混搭自駕二人 HK$1893–HK$2009；全程 4 日自駕二人 HK$3154–HK$4075）',
    perPersonHkd: 'HK$735 – HK$1010',
    minHkd: 735,
    maxHkd: 1010,
  },
  {
    id: 'budget-activities',
    category: '景點門票與情侶體驗',
    detail:
      '藏王日間纜車一般 ¥4600 或優先券 ¥6500–¥7500 ＋ 狐狸村入場 ¥1500 及抱狐 ¥700 ＋ 水族館冬季雙人套票分攤 ¥2500（包摩天輪）＋ 白石城／瑞鳳殿',
    perPersonHkd: 'HK$500 – HK$730',
    minHkd: 500,
    maxHkd: 730,
  },
  {
    id: 'budget-dining',
    category: '餐飲（6 日）',
    detail:
      '已扣 1/28 晚及 1/29 早一泊二食；含閣牛舌、善治郎、仔虎米澤牛燒肉、藏之庄冬季水芹鍋、仙台朝市海鮮丼、白石溫麵、三井 Outlet 晚餐及咖啡館（另包免費宵夜拉麵）',
    perPersonHkd: 'HK$2600 – HK$3200',
    minHkd: 2600,
    maxHkd: 3200,
  },
  {
    id: 'budget-misc',
    category: '稅項 · 雪地裝備 · 旅保與手信',
    detail:
      '仙台住宿稅＋上山溫泉入湯稅＋防風面罩雪鏡、簡易冰爪及鞋底暖包補貨＋暴雪旅保及日本 eSIM＋藥妝與車站手信',
    perPersonHkd: 'HK$2200 – HK$2900',
    minHkd: 2200,
    maxHkd: 2900,
  },
];
