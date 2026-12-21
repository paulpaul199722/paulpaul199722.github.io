export type DayId = 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6' | 'BACKUP';
export type PlanMode = 'transit' | 'hybrid' | 'drive';
export type ActiveTab = 'itinerary' | 'hotels' | 'index' | 'toolkit';
export type ThemeMode = 'washi' | 'nocturne';
export type MapMode = 'street' | 'topo';
export type TransitMode = 'jr' | 'bus' | 'walk' | 'taxi' | 'car' | 'boat' | 'flight' | 'none';
export type SyncStatus = 'local' | 'syncing' | 'synced' | 'offline' | 'missing_table';

export interface PlanModeMeta {
  id: PlanMode;
  label: string;
  shortLabel: string;
  summary: string;
  costHkd: string;
  riskLabel: string;
}

export interface PlacePhoto {
  src: string;
  caption: string;
}

export interface PlaceMediaRecord {
  placeId: string;
  photos: PlacePhoto[];
}

export interface GeoCoord {
  lat: number;
  lon: number;
  addressJp: string;
  area:
    | 'sendai'
    | 'yamadera'
    | 'yamagata'
    | 'oishida'
    | 'ginzan'
    | 'zao'
    | 'kaminoyama'
    | 'matsushima'
    | 'akiu'
    | 'shiroishi'
    | 'airport';
}

export interface IgLink {
  id: string;
  url: string;
  handle: string;      // e.g. "@onmywayhkxx"
  shortTag: string;    // 3-6 concise chars e.g. "雪景入住"
  type: 'reel' | 'post';
  region?: 'HK' | 'TW' | 'JP' | 'OTHER';
}

export interface IgPlaceItem {
  id: string;          // stable slug e.g. "place-wakamatsuya"
  indexNum: number;    // 1..48
  name: string;        // clean deduplicated full display name
  jpName: string;      // clean Japanese name for Google Maps
  dayId: DayId;
  category: 'stay' | 'spot' | 'food' | 'transit';
  lat: number;
  lon: number;
  addressJp: string;
  note?: string;       // short optional note (<24 chars)
  links: IgLink[];
}

export interface IgFoodItem {
  id: string;          // stable slug e.g. "food-d1-zunda"
  indexNum: number;    // 1..26
  name: string;        // clean display name
  jpName: string;
  dayId: DayId;
  placeId?: string;    // optional link to IgPlaceItem.id
  cue?: string;        // short 1-line cue (<24 chars)
  links: IgLink[];
}

export interface TripStop {
  id: string;          // e.g. "d3-wakamatsuya"
  time: string;        // "09:35" (or "備用" for BACKUP)
  name: string;        // full deduplicated name, NEVER truncated
  jpName: string;      // Japanese name for Google Maps
  lat: number;
  lon: number;
  cue: string;         // 15-24 chars max, whisper-short essential tip
  driveNote?: string;  // optional self-drive winter road/parking tip
  nextLabel?: string;  // e.g. "專車 3分"
  nextMode?: TransitMode;
  placeId?: string;    // links to IgPlaceItem.id
  foodIds?: string[];  // optional links to IgFoodItem.id[]
}

export interface TripDay {
  id: DayId;
  num: string;         // "01".."06" or "備"
  dateLabel: string;   // "1/27".."2/1" or "備用"
  weekday: string;     // "三".."一" or "隨時"
  area: string;        // e.g. "藏王溫泉"
  subtitle: string;    // e.g. "樹冰・雪上車・私湯"
  scope: 'city' | 'region';
  stops: TripStop[];
}

export interface StayHotel {
  id: string;
  name: string;
  jpName: string;
  role: 'primary' | 'backup';
  nightsLabel: string;
  rateNote: string;
  cue: string;
  addressJp: string;
  tel: string;
  officialUrl: string;
  lat: number;
  lon: number;
  placeId: string;
}

export interface BookingDeadline {
  id: string;
  title: string;
  cue: string;
  targetIso?: string;  // e.g. "2026-12-29T08:00:00+08:00"
  phaseLabel: string;  // e.g. "12/29 08:00" or "即訂"
  officialUrl: string;
  officialLabel: string;
}

export interface GearItem {
  id: string;
  group: 'footwear' | 'clothing' | 'devices' | 'payments';
  groupLabel: string;
  label: string;
  cue?: string;
}

export type EmailTemplateId = 'dormy' | 'wakamatsuya' | 'hananoyu';

export interface EmailTemplateDef {
  id: EmailTemplateId;
  label: string;
  recipient: string;
  usageCue: string;
  subjectTemplate: string;
  bodyTemplate: string;
}

export interface EmailFormValues {
  guestName: string;
  guestEmail: string;
  stayARef: string;
  stayBRef: string;
  wakamatsuyaRef: string;
  bagCount: string;
}

export interface BudgetRow {
  id: string;
  category: string;
  detail: string;
  perPersonHkd: string;
  minHkd: number;
  maxHkd: number;
}

export interface TripUserState {
  checkedStops: Record<string, boolean>;
  starredItems: Record<string, boolean>;
  dismissedItems: Record<string, boolean>;
  watchedLinks: Record<string, boolean>;
  doneDeadlines: Record<string, boolean>;
  checkedGear: Record<string, boolean>;
  jpyPer100Hkd: number;          // default 4.90
  theme: ThemeMode;              // default 'washi'
  mapMode: MapMode;              // default 'street'
  planMode: PlanMode;            // default 'transit'
  roomCode: string;              // optional Supabase sync room code
  updatedAt: number;
}

export type HotelAvailability =
  | 'available'      // 即時實查香港常用訂房平台有房（Trip.com / Booking / Agoda / 樂天香港）
  | 'official_only'  // 保留舊型別相容
  | 'sold_out_watch' // 保留舊型別相容
  | 'check_live';    // 保留舊型別相容

export interface HotelPhoto {
  src: string;       // relative URL under /jp/, e.g. "/jp/images/hotels/zao-rurikura/01.jpg"
  caption: string;   // 2-6 concise chars, e.g. "雪見露天", "和室客室", "旅館外觀"
}

export interface HotelBookingLink {
  label: string;     // 純香港常用平台名（0 日文假名、0 官網），如 'Trip.com' | 'Booking' | 'Agoda' | '樂天香港' | 'Klook' | 'Hotels.com' | 'Expedia'
  url: string;
}

export interface HotelPickerItem {
  id: string;                      // slug, e.g. "zao-rurikura"
  region: 'sendai' | 'zao' | 'kaminoyama';
  rank?: number;                   // 1..10 for live HK-OTA Zao hotels
  badge?: string;                  // e.g. "已初選" | "纜車最近" | "有私湯"
  nameZh: string;                  // e.g. "藏王溫泉 琉璃度假酒店"
  nameJp: string;                  // e.g. "たかみや瑠璃倶楽リゾート"
  checkIn: string;                 // "2027-01-27" or "2027-01-30"
  checkOut: string;                // "2027-01-30" or "2027-02-01"
  nights: number;                  // 3 for Sendai, 2 for Zao
  guests: number;                  // 2
  availability: HotelAvailability;
  availabilityLabel: string;       // concise e.g. "有房" | "剩 1 房"
  mealPlan: string;                // e.g. "一泊二食" | "含早餐" | "素泊"
  hasHalfBoard?: boolean;          // true if verified live 一泊二食 (Dinner + Breakfast) on HK OTA
  halfBoardTotalHkd?: number;      // verified live 2-adult total HKD for 一泊二食 plan specifically
  halfBoardNote?: string;          // concise dinner highlight e.g. "藏王牛壽喜燒" | "山形牛會席"
  totalHkdMin: number;             // Total HKD for ALL nights for 2 adults (integer)
  totalHkdMax: number;             // Equal to totalHkdMin when exact live price found
  perPersonPerNightHkdMin: number; // Math.round(totalHkdMin / 2 / nights)
  perPersonPerNightHkdMax: number; // Math.round(totalHkdMax / 2 / nights)
  priceNote: string;               // concise HKD-only note
  ropewayDistance: string;         // e.g. "纜車 1 分" | "仙台站東口直結"
  ropewayMinutes: number;          // numeric minutes for sorting (Sendai = 0)
  hasPrivateOnsen: boolean;        // true if dedicated private onsen available
  privateOnsenLabel: string;       // e.g. "有私湯" | "無私湯"
  highlights: string[];            // 0-1 ultra-concise bullet phrase (<= 14 chars, 0 emojis)
  addressJp: string;               // VERIFIED Yamagata Zao / Sendai address (NEVER Miyagi Zao / 遠刈田!)
  bookableOn: string;              // concise live HK OTA label, e.g. "Booking · Agoda" | "Trip.com · Booking"
  primaryBooking: HotelBookingLink;    // primary CTA button pointing to verified live-available HK OTA
  secondaryBooking?: HotelBookingLink; // optional secondary CTA button pointing to 2nd verified live-available HK OTA
  tripComUrl?: string;             // optional verified Trip.com detail URL (only when listed on Trip.com)
  tripComHotelId?: string;         // verified numeric Trip.com hotelId if listed
  igReels?: IgLink[];              // optional curated HK/TW Instagram Reels
  photos: HotelPhoto[];            // 12-14 verified local photos in jp-src/public/images/hotels/<id>/01..14.jpg
}
