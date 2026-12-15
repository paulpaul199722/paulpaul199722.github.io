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
): { lat: number; lon: number } {
  const hit = ALL_COORDS[placeId];
  if (hit && Number.isFinite(hit.lat) && Number.isFinite(hit.lon)) {
    return { lat: hit.lat, lon: hit.lon };
  }
  return { lat: fallbackLat, lon: fallbackLon };
}

interface HotelDraft extends Omit<StayHotel, 'lat' | 'lon'> {
  fallbackLat: number;
  fallbackLon: number;
}

function makeHotel(draft: HotelDraft): StayHotel {
  const { fallbackLat, fallbackLon, ...rest } = draft;
  const { lat, lon } = resolveHotelCoord(draft.placeId, fallbackLat, fallbackLon);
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
    nightsLabel: '1/27–29・1/30–2/1（共 4 晚）',
    rateNote: '¥59,850 素泊參考（兩位共 4 晚）',
    cue: '西口步 5 分 · 頂樓天然露天風呂與免費宵夜拉麵 · 確認 1/29 寄喼',
    addressJp: '宮城県仙台市青葉区本町1-5-38',
    tel: '022-715-5489',
    officialUrl: 'https://dormy-hotels.com/dormyinn/hotels/sendai_ekimae/',
    placeId: 'place-dormy-ekimae',
    fallbackLat: 38.2636,
    fallbackLon: 140.8806,
  }),
  makeHotel({
    id: 'hotel-wakamatsuya',
    name: '和歌の宿 わかまつや',
    jpName: '和歌の宿 わかまつや',
    role: 'primary',
    nightsLabel: '1/29 週五（1 晚）',
    rateNote: '¥86,900 A5 山形牛一泊二食參考（兩位）',
    cue: '24h 免費免預約貸切硫磺私湯 · 免費專車接駁藏王纜車與夜間雪上車',
    addressJp: '山形県山形市蔵王温泉951-1',
    tel: '023-694-9525',
    officialUrl: 'https://www.wakamatuya.co.jp/',
    placeId: 'place-wakamatsuya',
    fallbackLat: 38.167091,
    fallbackLon: 140.396496,
  }),
  makeHotel({
    id: 'hotel-dormy-annex',
    name: 'Dormy Inn 仙台 ANNEX',
    jpName: '天然温泉 青葉の湯 ドーミーイン仙台ANNEX',
    role: 'backup',
    nightsLabel: '仙台備選（4 晚）',
    rateNote: 'Twin 22㎡ · 每晚約 ¥13,500–26,000 參考',
    cue: '經有蓋商店街步 6 分 · 天然青葉之湯露天風呂與夜鳴拉麵',
    addressJp: '宮城県仙台市青葉区中央2-11-26',
    tel: '022-715-7333',
    officialUrl: 'https://dormy-hotels.com/dormyinn/hotels/sendai_annex/',
    placeId: 'place-dormy-annex',
    fallbackLat: 38.262,
    fallbackLon: 140.8768,
  }),
  makeHotel({
    id: 'hotel-daiwa-roynet',
    name: 'Daiwa Roynet 仙台西口 PREMIER',
    jpName: 'ダイワロイネットホテル仙台西口 PREMIER',
    role: 'backup',
    nightsLabel: '仙台備選（4 晚）',
    rateNote: 'Twin 28–30㎡ · 每晚約 ¥16,000–30,000 參考',
    cue: '西口地下道步 4 分 · 30㎡ 雙床輕鬆攤兩喼與隔夜寄喼',
    addressJp: '宮城県仙台市青葉区中央3-7-25',
    tel: '022-217-7255',
    officialUrl: 'https://www.daiwaroynet.jp/sendai-nishiguchi/',
    placeId: 'place-daiwa-roynet',
    fallbackLat: 38.2597,
    fallbackLon: 140.8777,
  }),
  makeHotel({
    id: 'hotel-metropolitan-east',
    name: 'Hotel Metropolitan 仙台 East',
    jpName: 'ホテルメトロポリタン仙台イースト',
    role: 'backup',
    nightsLabel: '仙台備選（4 晚）',
    rateNote: 'Twin 24㎡ · 每晚約 ¥22,000–38,000 參考',
    cue: 'JR 仙台站東口室內直結 · 步 3 分達 76 號藏王直行巴士站',
    addressJp: '宮城県仙台市青葉区中央1-1-1',
    tel: '022-302-3373',
    officialUrl: 'https://east-sendai.metropolitan.jp/',
    placeId: 'place-metropolitan-east',
    fallbackLat: 38.2602,
    fallbackLon: 140.8832,
  }),
  makeHotel({
    id: 'hotel-tsuruya-zao',
    name: '五感の湯 つるや',
    jpName: '五感の湯 つるや',
    role: 'backup',
    nightsLabel: '藏王備選（1/29 1 晚）',
    rateNote: '一泊二食 · 兩位約 ¥50,000–78,000 參考',
    cue: '藏王巴士總站旁 · 乳白硫磺源泉與洞窟風貸切私湯',
    addressJp: '山形県山形市蔵王温泉710',
    tel: '023-694-9112',
    officialUrl: 'https://www.tsuruyahotel.co.jp/',
    placeId: 'place-tsuruya-zao',
    fallbackLat: 38.167605,
    fallbackLon: 140.394228,
  }),
  makeHotel({
    id: 'hotel-miyamaso-takamiya',
    name: '深山荘 高見屋',
    jpName: '深山荘 高見屋',
    role: 'backup',
    nightsLabel: '藏王備選（1/29 1 晚）',
    rateNote: '一泊二食 · 兩位約 ¥56,000–90,000 參考',
    cue: '創業 300 年木造名宿 · 三口源泉九湯船與藏王牛會席',
    addressJp: '山形県山形市蔵王温泉54',
    tel: '023-694-9333',
    officialUrl: 'https://www.miyamaso-takamiya.com/',
    placeId: 'place-miyamaso-takamiya',
    fallbackLat: 38.168967,
    fallbackLon: 140.39771,
  }),
];
