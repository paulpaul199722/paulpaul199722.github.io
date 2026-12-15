export type DayId = 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6' | 'BACKUP';
export type ActiveTab = 'itinerary' | 'index' | 'toolkit';
export type ThemeMode = 'washi' | 'nocturne';
export type MapMode = 'street' | 'topo';
export type TransitMode = 'jr' | 'bus' | 'walk' | 'taxi' | 'boat' | 'flight' | 'none';
export type SyncStatus = 'local' | 'syncing' | 'synced' | 'offline' | 'missing_table';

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
  watchedLinks: Record<string, boolean>;
  doneDeadlines: Record<string, boolean>;
  checkedGear: Record<string, boolean>;
  jpyPer100Hkd: number;          // default 4.90
  theme: ThemeMode;              // default 'washi'
  mapMode: MapMode;              // default 'street'
  roomCode: string;              // optional Supabase sync room code
  updatedAt: number;
}
