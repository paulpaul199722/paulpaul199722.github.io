import type {
  DayId,
  GeoCoord,
  IgFoodItem,
  IgLink,
  IgPlaceItem,
  TripStop,
} from '../types/trip';
import { COORDS_SENDAI } from './coordsSendai';
import { COORDS_YAMAGATA } from './coordsYamagata';
import igVaultRaw from './igVault.json';

export type SharedPickCategory = 'strategy' | 'inspiration' | 'tips';

export interface IgSharedPickGroup {
  id: string;
  category: SharedPickCategory;
  title: string;
  cue: string;
  links: IgLink[];
}

interface RawIgPlace {
  id: string;
  indexNum: number;
  name: string;
  jpName: string;
  dayId: DayId;
  category: IgPlaceItem['category'];
  note?: string;
  links: IgLink[];
}

interface RawIgFood {
  id: string;
  indexNum: number;
  name: string;
  jpName: string;
  dayId: DayId;
  placeId?: string;
  cue?: string;
  links: IgLink[];
}

interface RawIgVault {
  places: RawIgPlace[];
  foods: RawIgFood[];
  sharedPicks: IgSharedPickGroup[];
}

const igVault = igVaultRaw as RawIgVault;

const ALL_COORDS: Record<string, GeoCoord> = {
  ...COORDS_SENDAI,
  ...COORDS_YAMAGATA,
};

/**
 * Fallback coordinate (JR Sendai Station) used only if a lookup were ever missing;
 * validate-data.mjs enforces that all 52 places resolve to real Tohoku coordinates.
 */
const DEFAULT_COORD: GeoCoord = {
  lat: 38.260278,
  lon: 140.882222,
  addressJp: '宮城県仙台市青葉区中央1-1-1',
  area: 'sendai',
};

const PLACE_ALIASES: Record<string, string> = {
  'place-sendai-east-bus76': 'place-zao-bus-terminal',
};

function normalizeIgUrlKey(url: string): string {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

function isHkTwRegion(region?: IgLink['region']): region is 'HK' | 'TW' {
  return region === 'HK' || region === 'TW';
}

function getLinkSortPriority(link: IgLink): number {
  const isHkTw = isHkTwRegion(link.region);
  if (link.type === 'reel' && isHkTw) return 0;
  if (link.type === 'reel') return 1;
  if (isHkTw) return 2;
  return 3;
}

function cloneIgLink(link: IgLink): IgLink {
  return {
    id: link.id,
    url: link.url,
    handle: link.handle,
    shortTag: link.shortTag,
    type: link.type,
    ...(link.region ? { region: link.region } : {}),
  };
}

/**
 * Deduplicates Instagram links by normalized URL (preserving `region` metadata
 * and upgrading priority if a duplicate carries a verified HK/TW tag), then
 * stably sorts verified HK/TW reels first.
 */
function mergeAndSortIgLinks(lists: ReadonlyArray<ReadonlyArray<IgLink> | undefined>): IgLink[] {
  const deduped: IgLink[] = [];
  const indexByKey = new Map<string, number>();

  for (const links of lists) {
    if (!links || links.length === 0) continue;
    for (const raw of links) {
      const link = cloneIgLink(raw);
      const key = normalizeIgUrlKey(link.url);
      const existingIdx = indexByKey.get(key);
      if (existingIdx === undefined) {
        indexByKey.set(key, deduped.length);
        deduped.push(link);
      } else {
        const existing = deduped[existingIdx];
        if (getLinkSortPriority(link) < getLinkSortPriority(existing)) {
          deduped[existingIdx] = link;
        } else if (!existing.region && link.region) {
          deduped[existingIdx] = { ...existing, region: link.region };
        }
      }
    }
  }

  return deduped.sort((a, b) => getLinkSortPriority(a) - getLinkSortPriority(b));
}

export const IG_PLACES: IgPlaceItem[] = igVault.places.map((place) => {
  const coord = ALL_COORDS[place.id] ?? DEFAULT_COORD;
  return {
    id: place.id,
    indexNum: place.indexNum,
    name: place.name,
    jpName: place.jpName,
    dayId: place.dayId,
    category: place.category,
    lat: coord.lat,
    lon: coord.lon,
    addressJp: coord.addressJp,
    ...(place.note ? { note: place.note } : {}),
    links: mergeAndSortIgLinks([place.links]),
  };
});

export const IG_FOODS: IgFoodItem[] = igVault.foods.map((food) => ({
  id: food.id,
  indexNum: food.indexNum,
  name: food.name,
  jpName: food.jpName,
  dayId: food.dayId,
  ...(food.placeId ? { placeId: food.placeId } : {}),
  ...(food.cue ? { cue: food.cue } : {}),
  links: mergeAndSortIgLinks([food.links]),
}));

export const IG_SHARED_PICKS: IgSharedPickGroup[] = igVault.sharedPicks.map((group) => ({
  id: group.id,
  category: group.category,
  title: group.title,
  cue: group.cue,
  links: mergeAndSortIgLinks([group.links]),
}));

export const IG_PLACE_BY_ID: Record<string, IgPlaceItem> = (() => {
  const map: Record<string, IgPlaceItem> = {};
  for (const place of IG_PLACES) {
    map[place.id] = place;
  }
  for (const [alias, canonical] of Object.entries(PLACE_ALIASES)) {
    const target = map[canonical];
    if (target) {
      map[alias] = target;
    }
  }
  return map;
})();

export const IG_FOOD_BY_ID: Record<string, IgFoodItem> = (() => {
  const map: Record<string, IgFoodItem> = {};
  for (const food of IG_FOODS) {
    map[food.id] = food;
  }
  return map;
})();

/**
 * Merges curated Instagram links for a TripStop from its `placeId` and optional `foodIds`,
 * deduplicating shared URLs (ignoring trailing slash differences), preserving `region`,
 * and sorting verified HK/TW reels first.
 */
export function getStopIgLinks(stop: TripStop): IgLink[] {
  const sources: Array<ReadonlyArray<IgLink> | undefined> = [];

  if (stop.placeId) {
    const canonicalId = PLACE_ALIASES[stop.placeId] ?? stop.placeId;
    sources.push(IG_PLACE_BY_ID[canonicalId]?.links);
  }

  if (stop.foodIds && stop.foodIds.length > 0) {
    for (const foodId of stop.foodIds) {
      sources.push(IG_FOOD_BY_ID[foodId]?.links);
    }
  }

  return mergeAndSortIgLinks(sources);
}
