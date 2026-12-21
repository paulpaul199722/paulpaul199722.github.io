import type { GeoCoord } from '../types/trip';

/**
 * Verified real-world WGS84 GPS coordinates and official Japanese addresses
 * for all Yamagata, Zao, Kaminoyama Onsen, Yamadera, Oishida, Ginzan,
 * Taisho Romankan P&R, Matsushima, Sendai East Exit Bus 76, and Shiroishi places.
 */
export const COORDS_YAMAGATA: Record<string, GeoCoord> = {
  // Zao Onsen Stays
  'place-wakamatsuya': {
    lat: 38.167091,
    lon: 140.396496,
    addressJp: '山形県山形市蔵王温泉951-1',
    area: 'zao',
  },
  'place-tsuruya-zao': {
    lat: 38.167605,
    lon: 140.394228,
    addressJp: '山形県山形市蔵王温泉710',
    area: 'zao',
  },
  'place-miyamaso-takamiya': {
    lat: 38.168967,
    lon: 140.39771,
    addressJp: '山形県山形市蔵王温泉54',
    area: 'zao',
  },

  // Day 2: Yamadera, Yamagata, Oishida & Ginzan Onsen
  'place-jr-yamadera': {
    lat: 38.309889,
    lon: 140.435139,
    addressJp: '山形県山形市大字山寺4273',
    area: 'yamadera',
  },
  'place-yamadera-temple': {
    lat: 38.312556,
    lon: 140.437389,
    addressJp: '山形県山形市大字山寺4456-1',
    area: 'yamadera',
  },
  'place-jr-yamagata': {
    lat: 38.248708,
    lon: 140.327456,
    addressJp: '山形県山形市香澄町1-1-1',
    area: 'yamagata',
  },
  'place-jr-oishida': {
    lat: 38.595718,
    lon: 140.375221,
    addressJp: '山形県北村山郡大石田町大石田乙585',
    area: 'oishida',
  },
  'place-ginzan-onsen': {
    lat: 38.5697,
    lon: 140.5311,
    addressJp: '山形県尾花沢市大字銀山新畑',
    area: 'ginzan',
  },
  'place-taisho-romankan': {
    lat: 38.575919,
    lon: 140.515134,
    addressJp: '山形県尾花沢市上柳渡戸364',
    area: 'ginzan',
  },
  'place-kaminoyama-onsen': {
    lat: 38.152236,
    lon: 140.278653,
    addressJp: '山形県上山市矢来1-1-1',
    area: 'kaminoyama',
  },

  // Day 3: Direct Bus, Zao Ropeway, Night Cruiser & Onsen Street
  'place-sendai-east-bus76': {
    lat: 38.259766,
    lon: 140.88404,
    addressJp: '宮城県仙台市宮城野区榴岡1-1-1 仙台駅東口76番のりば',
    area: 'sendai',
  },
  'place-zao-bus-terminal': {
    lat: 38.167438,
    lon: 140.393669,
    addressJp: '山形県山形市蔵王温泉土合708-1',
    area: 'zao',
  },
  'place-zao-ropeway': {
    lat: 38.161659,
    lon: 140.395154,
    addressJp: '山形県山形市蔵王温泉229-3',
    area: 'zao',
  },
  'place-zao-night-cruiser': {
    lat: 38.151778,
    lon: 140.409973,
    addressJp: '山形県山形市蔵王温泉 樹氷高原駅',
    area: 'zao',
  },
  'place-zao-onsen-street': {
    lat: 38.168667,
    lon: 140.397384,
    addressJp: '山形県山形市蔵王温泉 高湯通り',
    area: 'zao',
  },

  // Day 4: Matsushima Bay
  'place-jr-matsushima-kaigan': {
    lat: 38.368142,
    lon: 141.058789,
    addressJp: '宮城県宮城郡松島町松島字浪打浜10',
    area: 'matsushima',
  },
  'place-matsushima-kakimasa': {
    lat: 38.372604,
    lon: 141.066978,
    addressJp: '宮城県宮城郡松島町松島字普賢堂38-11',
    area: 'matsushima',
  },
  'place-matsushima-fish-market': {
    lat: 38.372006,
    lon: 141.065179,
    addressJp: '宮城県宮城郡松島町松島字普賢堂4-10',
    area: 'matsushima',
  },
  'place-matsushima-yakigaki': {
    lat: 38.371783,
    lon: 141.06512,
    addressJp: '宮城県宮城郡松島町松島字普賢堂4-10（松島さかな市場敷地内）',
    area: 'matsushima',
  },
  'place-matsushima-godaido': {
    lat: 38.369719,
    lon: 141.064211,
    addressJp: '宮城県宮城郡松島町松島字町内111',
    area: 'matsushima',
  },
  'place-matsushima-zuiganji': {
    lat: 38.37216,
    lon: 141.05966,
    addressJp: '宮城県宮城郡松島町松島字町内91',
    area: 'matsushima',
  },
  'place-matsushima-cruise': {
    lat: 38.36957,
    lon: 141.062415,
    addressJp: '宮城県宮城郡松島町松島字町内85',
    area: 'matsushima',
  },

  // Backup: Shiroishi / Miyagi Zao
  'place-zao-fox-village': {
    lat: 38.040906,
    lon: 140.530374,
    addressJp: '宮城県白石市福岡八宮字川原子11-3',
    area: 'shiroishi',
  },
};
