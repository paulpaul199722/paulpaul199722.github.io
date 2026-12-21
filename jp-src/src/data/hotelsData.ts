import type { GeoCoord, StayHotel } from '../types/trip';
import { COORDS_SENDAI } from './coordsSendai';
import { COORDS_YAMAGATA } from './coordsYamagata';

const ALL_COORDS: Record<string, GeoCoord> = {
  ...COORDS_SENDAI,
  ...COORDS_YAMAGATA,
};

function resolveHotelCoord(
  placeId: string,
  fallbackLat: number,
  fallbackLon: number,
  preferFallback = false,
): { lat: number; lon: number } {
  if (preferFallback) {
    return { lat: fallbackLat, lon: fallbackLon };
  }
  const hit = ALL_COORDS[placeId];
  if (hit && Number.isFinite(hit.lat) && Number.isFinite(hit.lon)) {
    return { lat: hit.lat, lon: hit.lon };
  }
  return { lat: fallbackLat, lon: fallbackLon };
}

interface HotelDraft extends Omit<StayHotel, 'lat' | 'lon'> {
  fallbackLat: number;
  fallbackLon: number;
  preferFallback?: boolean;
}

function makeHotel(draft: HotelDraft): StayHotel {
  const { fallbackLat, fallbackLon, preferFallback, ...rest } = draft;
  const { lat, lon } = resolveHotelCoord(
    draft.placeId,
    fallbackLat,
    fallbackLon,
    preferFallback,
  );
  return {
    ...rest,
    lat,
    lon,
  };
}

export const STAY_HOTELS: StayHotel[] = [
  makeHotel({
    id: 'hotel-dormy-ekimae',
    name: 'Dormy Inn 仙台站前',
    jpName: '天然温泉 萩の湯 ドーミーイン仙台駅前',
    role: 'primary',
    nightsLabel: '1/27 ＋ 1/29–2/1（共 4 晚拆單）',
    rateNote: 'HK$3100–HK$3900 素泊參考（二人共 4 晚）',
    cue: '西口步 4 分 · 集團官方明文免費跨日寄大喼 · 頂樓萩之湯露天風呂與免費宵夜拉麵',
    addressJp: '宮城県仙台市青葉区本町1-5-38',
    tel: '022-715-5489',
    officialUrl:
      'https://www.booking.com/hotel/jp/dormy-inn-sendai-ekimae.zh-tw.html?checkin=2027-01-27&checkout=2027-01-28&group_adults=2&group_children=0&no_rooms=1&selected_currency=HKD',
    placeId: 'place-dormy-ekimae',
    fallbackLat: 38.263884,
    fallbackLon: 140.880008,
  }),
  makeHotel({
    id: 'hotel-kaminoyama-morinone',
    name: '上山溫泉 御宿森之音',
    jpName: 'おやど 森の音',
    role: 'primary',
    nightsLabel: '1/28 週四（1 晚一泊二食）',
    rateNote: 'HK$2428 一泊二食實價（二人）',
    cue: '上山溫泉主選 · 藏王車程約 25 分 · 森林露天美肌湯與免費車站接駁（大人限定靜謐宿）',
    addressJp: '山形県上山市河崎字反田848',
    tel: '0570-03-0810',
    officialUrl:
      'https://www.booking.com/hotel/jp/oyado-morinone.zh-tw.html?checkin=2027-01-28&checkout=2027-01-29&group_adults=2&group_children=0&no_rooms=1&selected_currency=HKD',
    placeId: 'place-kaminoyama-onsen',
    fallbackLat: 38.150779,
    fallbackLon: 140.263116,
    preferFallback: true,
  }),
  makeHotel({
    id: 'hotel-kaminoyama-koyo',
    name: '上山溫泉 日本之宿 古窯',
    jpName: '日本の宿 古窯',
    role: 'primary',
    nightsLabel: '1/29 週五調位首選（1 晚一泊二食）',
    rateNote: 'HK$2716 一泊二食實價（二人）',
    cue: '百選溫泉名宿 · 1/28 滿房可調位 1/29 入住 · 頂樓藏王展望露天風呂與山形牛會席',
    addressJp: '山形県上山市葉山5-20',
    tel: '023-672-5454',
    officialUrl:
      'https://www.booking.com/hotel/jp/hotel-koyo.zh-tw.html?checkin=2027-01-29&checkout=2027-01-30&group_adults=2&group_children=0&no_rooms=1&selected_currency=HKD',
    placeId: 'place-kaminoyama-onsen',
    fallbackLat: 38.147767,
    fallbackLon: 140.261605,
    preferFallback: true,
  }),
  makeHotel({
    id: 'hotel-dormy-annex',
    name: 'Dormy Inn 仙台 ANNEX',
    jpName: '天然温泉 青葉の湯 ドーミーイン仙台ANNEX',
    role: 'backup',
    nightsLabel: '仙台備選（1/27 ＋ 1/29–2/1 共 4 晚）',
    rateNote: 'HK$3148 參考（二人共 4 晚素泊）',
    cue: '西口經有蓋商店街步 6 分 · 同屬集團明文免費跨日寄喼 · 青葉之湯露天風呂與宵夜拉麵',
    addressJp: '宮城県仙台市青葉区中央2-11-26',
    tel: '022-715-7333',
    officialUrl:
      'https://www.booking.com/hotel/jp/dormy-inn-sendai-annex.zh-tw.html?checkin=2027-01-27&checkout=2027-01-28&group_adults=2&group_children=0&no_rooms=1&selected_currency=HKD',
    placeId: 'place-dormy-annex',
    fallbackLat: 38.26282,
    fallbackLon: 140.877716,
  }),
  makeHotel({
    id: 'hotel-metropolitan-east',
    name: '東仙台大都會酒店',
    jpName: 'ホテルメトロポリタン仙台イースト',
    role: 'backup',
    nightsLabel: '仙台東口備選（共 4 晚）',
    rateNote: 'HK$3885 參考（二人共 4 晚素泊）',
    cue: 'JR 仙台站東口室內直結 · 步 3 分達 76 號藏王巴站 · 泊車高限 2.2m · 跨日寄喼須先電郵確認',
    addressJp: '宮城県仙台市青葉区中央1-1-1',
    tel: '022-302-3373',
    officialUrl:
      'https://www.booking.com/hotel/jp/metropolitan-sendai-east.zh-tw.html?checkin=2027-01-27&checkout=2027-01-28&group_adults=2&group_children=0&no_rooms=1&selected_currency=HKD',
    placeId: 'place-metropolitan-east',
    fallbackLat: 38.259899,
    fallbackLon: 140.883485,
  }),
  makeHotel({
    id: 'hotel-daiwa-roynet',
    name: 'Daiwa Roynet 仙台西口 PREMIER',
    jpName: 'ダイワロイネットホテル仙台西口 PREMIER',
    role: 'backup',
    nightsLabel: '仙台西口備選（共 4 晚）',
    rateNote: 'HK$3067 參考（二人共 4 晚素泊）',
    cue: '西口地下道步 4 分 · 寬敞雙床輕鬆攤兩喼 · 跨日寄喼須事前電郵取得書面同意',
    addressJp: '宮城県仙台市青葉区中央3-7-25',
    tel: '022-217-7255',
    officialUrl:
      'https://www.booking.com/hotel/jp/daiwaroinetutohoteruxian-tai-xi-kou.zh-tw.html?checkin=2027-01-27&checkout=2027-01-28&group_adults=2&group_children=0&no_rooms=1&selected_currency=HKD',
    placeId: 'place-daiwa-roynet',
    fallbackLat: 38.259319,
    fallbackLon: 140.879022,
  }),
  makeHotel({
    id: 'hotel-kaminoyama-tsukinoike',
    name: '花明之宿 月之池',
    jpName: '花明りの宿 月の池',
    role: 'backup',
    nightsLabel: '上山溫泉備選（1/28 1 晚一泊二食）',
    rateNote: 'HK$2257 一泊二食實價（二人）',
    cue: 'Booking 高評分精選 · 近上山溫泉站 · 免費取消連早晚餐懷石料理',
    addressJp: '山形県上山市湯町3-10',
    tel: '023-672-2025',
    officialUrl:
      'https://www.booking.com/hotel/jp/tsukinoike.zh-tw.html?checkin=2027-01-28&checkout=2027-01-29&group_adults=2&group_children=0&no_rooms=1&selected_currency=HKD',
    placeId: 'place-kaminoyama-onsen',
    fallbackLat: 38.160617,
    fallbackLon: 140.2763,
    preferFallback: true,
  }),
  makeHotel({
    id: 'hotel-kaminoyama-hayamakan',
    name: '葉山館',
    jpName: '葉山舘',
    role: 'backup',
    nightsLabel: '上山溫泉備選（1/28 1 晚一泊二食）',
    rateNote: 'HK$2188 一泊二食實價（二人）',
    cue: '葉山高台景觀名湯 · 100% 源泉掛流美肌湯與山形牛會席一泊二食',
    addressJp: '山形県上山市葉山5-10',
    tel: '023-672-0885',
    officialUrl:
      'https://www.booking.com/hotel/jp/hayamakan.zh-tw.html?checkin=2027-01-28&checkout=2027-01-29&group_adults=2&group_children=0&no_rooms=1&selected_currency=HKD',
    placeId: 'place-kaminoyama-onsen',
    fallbackLat: 38.148007,
    fallbackLon: 140.262215,
    preferFallback: true,
  }),
];
