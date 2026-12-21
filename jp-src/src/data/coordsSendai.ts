import type { GeoCoord } from '../types/trip';

/**
 * Verified WGS84 GPS coordinates and official Japanese addresses for all
 * Sendai / Akiu / Shiroishi Castle / Sendai Airport / Backup-Sendai places
 * in the 2027 itinerary.
 */
export const COORDS_SENDAI: Record<string, GeoCoord> = {
  'place-dormy-ekimae': {
    lat: 38.263884,
    lon: 140.880008,
    addressJp: '宮城県仙台市青葉区本町1-5-38',
    area: 'sendai',
  },
  'place-dormy-annex': {
    lat: 38.26282,
    lon: 140.877716,
    addressJp: '宮城県仙台市青葉区中央2-11-26',
    area: 'sendai',
  },
  'place-daiwa-roynet': {
    lat: 38.259319,
    lon: 140.879022,
    addressJp: '宮城県仙台市青葉区中央3-7-25',
    area: 'sendai',
  },
  'place-metropolitan-east': {
    lat: 38.259899,
    lon: 140.883485,
    addressJp: '宮城県仙台市青葉区中央1-1-1',
    area: 'sendai',
  },
  'place-sendai-airport': {
    lat: 38.138128,
    lon: 140.930017,
    addressJp: '宮城県名取市下増田字南原無番地',
    area: 'airport',
  },
  'place-jr-sendai': {
    lat: 38.260278,
    lon: 140.882222,
    addressJp: '宮城県仙台市青葉区中央1-1-1',
    area: 'sendai',
  },
  'place-zunda-saryo': {
    lat: 38.260194,
    lon: 140.882133,
    addressJp: '宮城県仙台市青葉区中央1-1-1 仙台駅3F ずんだ小径',
    area: 'sendai',
  },
  'place-snow-gear': {
    lat: 38.260117,
    lon: 140.880553,
    addressJp: '宮城県仙台市青葉区中央1-10-10 仙台ロフト',
    area: 'sendai',
  },
  'place-kaku-gyutan': {
    lat: 38.26136,
    lon: 140.872007,
    addressJp: '宮城県仙台市青葉区一番町3-8-14 鈴喜ビルB1F',
    area: 'sendai',
  },
  'place-aoyama-bunko': {
    lat: 38.261593,
    lon: 140.878492,
    addressJp: '宮城県仙台市青葉区中央2-1-27 ever-i中央ビル5F',
    area: 'sendai',
  },
  'place-kotora-ekimae': {
    lat: 38.262709,
    lon: 140.880277,
    addressJp: '宮城県仙台市青葉区中央1-6-1 Herb SENDAI 8F',
    area: 'sendai',
  },
  'place-sendai-west-bus8': {
    lat: 38.259378,
    lon: 140.881192,
    addressJp: '宮城県仙台市青葉区中央1-1 仙台駅西口バスプール8番乗り場',
    area: 'sendai',
  },
  'place-akiu-otaki': {
    lat: 38.274917,
    lon: 140.602917,
    addressJp: '宮城県仙台市太白区秋保町馬場字大滝',
    area: 'akiu',
  },
  'place-akiu-hananoyu': {
    lat: 38.220744,
    lon: 140.737228,
    addressJp: '宮城県仙台市太白区秋保町湯元字除33-1',
    area: 'akiu',
  },
  'place-akiu-winery': {
    lat: 38.226484,
    lon: 140.727886,
    addressJp: '宮城県仙台市太白区秋保町湯元枇杷原西6',
    area: 'akiu',
  },
  'place-akiu-saichi': {
    lat: 38.227385,
    lon: 140.722063,
    addressJp: '宮城県仙台市太白区秋保町湯元字薬師27',
    area: 'akiu',
  },
  'place-akiu-rairaikyo': {
    lat: 38.223854,
    lon: 140.729458,
    addressJp: '宮城県仙台市太白区秋保町湯元字枇杷原',
    area: 'akiu',
  },
  'place-jozenji-ichibancho': {
    lat: 38.265417,
    lon: 140.867611,
    addressJp: '宮城県仙台市青葉区国分町2・一番町4 定禅寺通',
    area: 'sendai',
  },
  'place-hoshiyama-coffee': {
    lat: 38.264754,
    lon: 140.870256,
    addressJp: '宮城県仙台市青葉区一番町4-9-1 かき徳玉澤ビル3F',
    area: 'sendai',
  },
  'place-spal-sendai': {
    lat: 38.25957,
    lon: 140.88267,
    addressJp: '宮城県仙台市青葉区中央1-1-1 エスパル仙台',
    area: 'sendai',
  },
  'place-kuranosho': {
    lat: 38.261869,
    lon: 140.880486,
    addressJp: '宮城県仙台市青葉区中央1-8-38 AKビル4F',
    area: 'sendai',
  },
  'place-sendai-morning-market': {
    lat: 38.2588,
    lon: 140.878672,
    addressJp: '宮城県仙台市青葉区中央3-8-5',
    area: 'sendai',
  },
  'place-zuihoden': {
    lat: 38.250472,
    lon: 140.866618,
    addressJp: '宮城県仙台市青葉区霊屋下23-2',
    area: 'sendai',
  },
  'place-zenjiro': {
    lat: 38.261915,
    lon: 140.880578,
    addressJp: '宮城県仙台市青葉区中央1-8-38 AKビル3F',
    area: 'sendai',
  },
  'place-sendai-aquarium': {
    lat: 38.27092,
    lon: 140.98049,
    addressJp: '宮城県仙台市宮城野区中野4-6',
    area: 'sendai',
  },
  'place-mitsui-outlet': {
    lat: 38.275241,
    lon: 140.989848,
    addressJp: '宮城県仙台市宮城野区中野3-7-2',
    area: 'sendai',
  },
  'place-senrei-zushi': {
    lat: 38.260282,
    lon: 140.882215,
    addressJp: '宮城県仙台市青葉区中央1-1-1 仙台駅3F すし通り',
    area: 'sendai',
  },
  'place-abe-kamaboko': {
    lat: 38.260882,
    lon: 140.875002,
    addressJp: '宮城県仙台市青葉区中央2-3-18',
    area: 'sendai',
  },
  'place-bunka-yokocho': {
    lat: 38.258985,
    lon: 140.872546,
    addressJp: '宮城県仙台市青葉区一番町2-4 文化横丁',
    area: 'sendai',
  },
  'place-tsutsujigaoka-tenmangu': {
    lat: 38.261298,
    lon: 140.893243,
    addressJp: '宮城県仙台市宮城野区榴ケ岡105-3',
    area: 'sendai',
  },
  'place-shiroishi-castle': {
    lat: 38.002647,
    lon: 140.617147,
    addressJp: '宮城県白石市益岡町1-16',
    area: 'shiroishi',
  },
};

export interface SendaiCoordEntry extends GeoCoord {
  id: string;
}

export const COORDS_SENDAI_LIST: SendaiCoordEntry[] = Object.entries(COORDS_SENDAI).map(
  ([id, coord]) => ({ id, ...coord }),
);
