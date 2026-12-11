import {
  COLLECTIBLE_CRANES,
  GOSHUIN_STAMPS,
  GOSHUIN_STAMPS_BY_ID,
  JAPAN_PROPS_BY_NAME,
  OMIKUJI_FORTUNES,
  VENDING_DRINKS,
  type GoshuinStampId,
  type JapanZoneId,
  type OmikujiFortune,
  type Vec3Tuple,
  type VendingDrink,
} from '../scene/japanContract';
import type { Lang } from './cabinStore';

export const GAME_STORAGE_KEY = 'japandi_game_v1';
export const TOTAL_GOSHUIN_STAMPS = GOSHUIN_STAMPS.length; // 8
export const TOTAL_COLLECTIBLE_CRANES = COLLECTIBLE_CRANES.length; // 8

const DEFAULT_TOAST_DURATION_MS = 4200;

export interface GameToast {
  readonly id: number;
  readonly icon: string;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly subZh?: string;
  readonly subEn?: string;
}

export type GameToastInput = Omit<GameToast, 'id'>;

export interface GameObjectiveTarget {
  readonly kind: 'stamp' | 'crane' | 'festival' | 'free_roam';
  readonly id: string;
  readonly zoneId: JapanZoneId | null;
  readonly position: Vec3Tuple | null;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly hintZh: string;
  readonly hintEn: string;
  readonly completedCount: number;
  readonly totalCount: number;
}

export interface GameState {
  titleDismissed: boolean;
  collectedStamps: GoshuinStampId[];
  collectedCranes: number[];
  lanternsLit: boolean;
  onsenSteaming: boolean;
  shishiLastClackMs: number;
  suzubellLastRingMs: number;
  matchaBrewCount: number;
  emaHungCount: number;
  jizoBlessingCount: number;
  lastOmikuji: OmikujiFortune | null;
  omikujiModalOpen: boolean;
  lastDrink: VendingDrink | null;
  vendingDrinksCollected: string[];
  passportOpen: boolean;
  activeToast: GameToast | null;
  matsuriFestivalUnlocked: boolean;
  matsuriFestivalActive: boolean;
  activeZoneId: JapanZoneId | null;
}

export type GameListener = (state: GameState) => void;

export interface GameStore {
  getState(): GameState;
  subscribe(listener: GameListener): () => void;
  getCurrentObjective(lang: Lang): string;
  getCurrentObjectiveTarget(): GameObjectiveTarget;
  dismissTitle(): void;
  collectStamp(id: GoshuinStampId): boolean;
  collectCrane(index: number): boolean;
  drawOmikuji(): OmikujiFortune;
  dispenseVendingDrink(): VendingDrink;
  triggerShishiClack(): void;
  triggerMatchaBrew(): void;
  hangEma(): void;
  offerJizoBlessing(): void;
  soakOnsen(): void;
  toggleOnsenSteam(): void;
  toggleLanterns(): void;
  toggleMatsuriFestival(active?: boolean): void;
  setPassportOpen(open: boolean): void;
  closeOmikuji(): void;
  setActiveZone(zoneId: JapanZoneId | null): void;
  showToast(toast: GameToastInput, durationMs?: number): number;
  dismissToast(): void;
  resetProgress(): void;
  dispose(): void;
}

interface PersistedGamePayload {
  version: 1;
  collectedStamps: GoshuinStampId[];
  collectedCranes: number[];
  lanternsLit: boolean;
  onsenSteaming: boolean;
  matchaBrewCount: number;
  emaHungCount: number;
  jizoBlessingCount: number;
  lastOmikujiId: string | null;
  lastDrinkId: string | null;
  vendingDrinksCollected: string[];
  matsuriFestivalUnlocked: boolean;
  matsuriFestivalActive: boolean;
}

const VALID_DRINK_IDS = new Set<string>(VENDING_DRINKS.map((d) => d.id));
const DRINKS_BY_ID = new Map<string, VendingDrink>(
  VENDING_DRINKS.map((d) => [d.id, d]),
);
const FORTUNES_BY_ID = new Map<string, OmikujiFortune>(
  OMIKUJI_FORTUNES.map((f) => [f.id, f]),
);

const EMA_WISH_POOL: readonly { readonly zh: string; readonly en: string }[] = [
  {
    zh: '「下一次京都賞櫻與紅葉之旅平安順心」',
    en: '"A peaceful, sun-drenched return to Kyoto for sakura & autumn leaves"',
  },
  {
    zh: '「平安喜樂，願每個靈感都開花結果」',
    en: '"Quiet joy, good health, and every creative spark blooming bright"',
  },
  {
    zh: '「旅途常遇好天氣與巷弄暖光美食」',
    en: '"Clear skies on every trip and hidden alleyways full of warm food"',
  },
  {
    zh: '「歲月靜好，常保北歐木屋般的從容與溫暖」',
    en: '"Calm seasons ahead, holding onto fireside warmth and gentle focus"',
  },
];

function isValidStampId(value: unknown): value is GoshuinStampId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(GOSHUIN_STAMPS_BY_ID, value)
  );
}

function sanitizeStamps(raw: unknown): GoshuinStampId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<GoshuinStampId>();
  const out: GoshuinStampId[] = [];
  for (const item of raw) {
    if (isValidStampId(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function sanitizeCranes(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<number>();
  const out: number[] = [];
  for (const item of raw) {
    if (
      typeof item === 'number' &&
      Number.isInteger(item) &&
      item >= 0 &&
      item < TOTAL_COLLECTIBLE_CRANES &&
      !seen.has(item)
    ) {
      seen.add(item);
      out.push(item);
    }
  }
  out.sort((a, b) => a - b);
  return out;
}

function sanitizeDrinkIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_DRINK_IDS.has(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function sanitizeNonNegativeInt(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) return 0;
  return Math.floor(raw);
}

function shouldSkipTitleFromUrl(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('nosync') === '1' || params.get('skipTitle') === '1';
  } catch {
    return false;
  }
}

function loadPersistedState(): Partial<GameState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage?.getItem(GAME_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const record = parsed as Record<string, unknown>;

    const collectedStamps = sanitizeStamps(record.collectedStamps);
    const collectedCranes = sanitizeCranes(record.collectedCranes);
    const vendingDrinksCollected = sanitizeDrinkIds(record.vendingDrinksCollected);
    const computedUnlock =
      collectedStamps.length >= TOTAL_GOSHUIN_STAMPS ||
      collectedCranes.length >= TOTAL_COLLECTIBLE_CRANES;
    const matsuriFestivalUnlocked =
      computedUnlock || record.matsuriFestivalUnlocked === true;
    const matsuriFestivalActive = matsuriFestivalUnlocked
      ? typeof record.matsuriFestivalActive === 'boolean'
        ? record.matsuriFestivalActive
        : true
      : false;

    const lastOmikuji =
      typeof record.lastOmikujiId === 'string'
        ? (FORTUNES_BY_ID.get(record.lastOmikujiId) ?? null)
        : null;
    const lastDrink =
      typeof record.lastDrinkId === 'string'
        ? (DRINKS_BY_ID.get(record.lastDrinkId) ?? null)
        : null;

    return {
      collectedStamps,
      collectedCranes,
      lanternsLit: typeof record.lanternsLit === 'boolean' ? record.lanternsLit : true,
      onsenSteaming:
        typeof record.onsenSteaming === 'boolean' ? record.onsenSteaming : true,
      matchaBrewCount: sanitizeNonNegativeInt(record.matchaBrewCount),
      emaHungCount: sanitizeNonNegativeInt(record.emaHungCount),
      jizoBlessingCount: sanitizeNonNegativeInt(record.jizoBlessingCount),
      lastOmikuji,
      lastDrink,
      vendingDrinksCollected,
      matsuriFestivalUnlocked,
      matsuriFestivalActive,
    };
  } catch {
    return {};
  }
}

function savePersistedState(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedGamePayload = {
      version: 1,
      collectedStamps: state.collectedStamps,
      collectedCranes: state.collectedCranes,
      lanternsLit: state.lanternsLit,
      onsenSteaming: state.onsenSteaming,
      matchaBrewCount: state.matchaBrewCount,
      emaHungCount: state.emaHungCount,
      jizoBlessingCount: state.jizoBlessingCount,
      lastOmikujiId: state.lastOmikuji?.id ?? null,
      lastDrinkId: state.lastDrink?.id ?? null,
      vendingDrinksCollected: state.vendingDrinksCollected,
      matsuriFestivalUnlocked: state.matsuriFestivalUnlocked,
      matsuriFestivalActive: state.matsuriFestivalActive,
    };
    window.localStorage?.setItem(GAME_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function clearPersistedState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage?.removeItem(GAME_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions.
  }
}

function createBaseState(titleDismissed: boolean): GameState {
  return {
    titleDismissed,
    collectedStamps: [],
    collectedCranes: [],
    lanternsLit: true,
    onsenSteaming: true,
    shishiLastClackMs: 0,
    suzubellLastRingMs: 0,
    matchaBrewCount: 0,
    emaHungCount: 0,
    jizoBlessingCount: 0,
    lastOmikuji: null,
    omikujiModalOpen: false,
    lastDrink: null,
    vendingDrinksCollected: [],
    passportOpen: false,
    activeToast: null,
    matsuriFestivalUnlocked: false,
    matsuriFestivalActive: false,
    activeZoneId: null,
  };
}

function computeObjectiveTarget(state: GameState): GameObjectiveTarget {
  // 1. Guide through the 8 signature Japanese sanctuary landmarks in scenic loop order.
  for (const stamp of GOSHUIN_STAMPS) {
    if (!state.collectedStamps.includes(stamp.id)) {
      const prop = JAPAN_PROPS_BY_NAME[stamp.propName];
      const count = state.collectedStamps.length;
      return {
        kind: 'stamp',
        id: stamp.id,
        zoneId: stamp.zoneId,
        position: prop.position,
        titleZh: prop.labelZh,
        titleEn: prop.labelEn,
        hintZh: `前往「${prop.labelZh}」收集御朱印（${count}/${TOTAL_GOSHUIN_STAMPS}）`,
        hintEn: `Visit ${prop.labelEn} for a Goshuin stamp (${count}/${TOTAL_GOSHUIN_STAMPS})`,
        completedCount: count,
        totalCount: TOTAL_GOSHUIN_STAMPS,
      };
    }
  }

  // 2. After all 8 stamps are collected, guide to remaining Golden Origami Cranes.
  for (const crane of COLLECTIBLE_CRANES) {
    if (!state.collectedCranes.includes(crane.index)) {
      const count = state.collectedCranes.length;
      return {
        kind: 'crane',
        id: crane.nodeName,
        zoneId: crane.zoneId,
        position: crane.position,
        titleZh: crane.titleZh,
        titleEn: crane.titleEn,
        hintZh: `尋找金色紙鶴「${crane.titleZh}」（${count}/${TOTAL_COLLECTIBLE_CRANES}）`,
        hintEn: `Find Golden Crane: ${crane.titleEn} (${count}/${TOTAL_COLLECTIBLE_CRANES})`,
        completedCount: count,
        totalCount: TOTAL_COLLECTIBLE_CRANES,
      };
    }
  }

  // 3. Full 8/8 stamps + 8/8 cranes completion!
  if (!state.matsuriFestivalActive) {
    return {
      kind: 'festival',
      id: 'matsuri_festival',
      zoneId: null,
      position: null,
      titleZh: '點亮燈籠祭典',
      titleEn: 'Matsuri Lantern Festival',
      hintZh: '全收集達成！隨時開啟「燈籠祭典」夜間盛景',
      hintEn: '100% Complete! Toggle Matsuri Lantern Festival anytime',
      completedCount: TOTAL_GOSHUIN_STAMPS + TOTAL_COLLECTIBLE_CRANES,
      totalCount: TOTAL_GOSHUIN_STAMPS + TOTAL_COLLECTIBLE_CRANES,
    };
  }

  return {
    kind: 'free_roam',
    id: 'sanctuary_free_roam',
    zoneId: state.activeZoneId,
    position: null,
    titleZh: '燈籠祭典盛開中',
    titleEn: 'Matsuri Lantern Festival Active',
    hintZh: '燈籠祭典盛開中・自由漫步北歐木屋與京都秘境',
    hintEn: 'Matsuri Festival active — stroll freely across the sanctuary',
    completedCount: TOTAL_GOSHUIN_STAMPS + TOTAL_COLLECTIBLE_CRANES,
    totalCount: TOTAL_GOSHUIN_STAMPS + TOTAL_COLLECTIBLE_CRANES,
  };
}

/** Creates the reactive Japandi Open-World Exploration Game store (`localStorage` key: `japandi_game_v1`). */
export function createGameStore(): GameStore {
  const persisted = loadPersistedState();
  let state: GameState = {
    ...createBaseState(shouldSkipTitleFromUrl()),
    ...persisted,
  };

  const listeners = new Set<GameListener>();
  let nextToastId = 1;
  let toastTimer: ReturnType<typeof setTimeout> | null = null;

  const notify = (): void => {
    for (const listener of listeners) {
      listener(state);
    }
  };

  const clearToastTimer = (): void => {
    if (toastTimer !== null) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  };

  const setToastInternal = (
    toast: GameToastInput,
    durationMs = DEFAULT_TOAST_DURATION_MS,
  ): GameToast => {
    clearToastTimer();
    const created: GameToast = {
      id: nextToastId++,
      icon: toast.icon,
      titleZh: toast.titleZh,
      titleEn: toast.titleEn,
      ...(toast.subZh !== undefined ? { subZh: toast.subZh } : {}),
      ...(toast.subEn !== undefined ? { subEn: toast.subEn } : {}),
    };
    if (durationMs > 0) {
      const capturedId = created.id;
      toastTimer = setTimeout(() => {
        toastTimer = null;
        if (state.activeToast?.id === capturedId) {
          state = { ...state, activeToast: null };
          notify();
        }
      }, durationMs);
    }
    return created;
  };

  const applyFestivalUnlockCheck = (
    candidate: GameState,
  ): { next: GameState; justUnlockedFestival: boolean } => {
    const meetsCriteria =
      candidate.collectedStamps.length >= TOTAL_GOSHUIN_STAMPS ||
      candidate.collectedCranes.length >= TOTAL_COLLECTIBLE_CRANES;
    if (meetsCriteria && !candidate.matsuriFestivalUnlocked) {
      return {
        next: {
          ...candidate,
          matsuriFestivalUnlocked: true,
          matsuriFestivalActive: true,
          lanternsLit: true,
        },
        justUnlockedFestival: true,
      };
    }
    return { next: candidate, justUnlockedFestival: false };
  };

  const showMatsuriUnlockToast = (): GameToast =>
    setToastInternal(
      {
        icon: '🏮',
        titleZh: '解鎖「燈籠祭典」盛景！',
        titleEn: 'Matsuri Lantern Festival Unlocked!',
        subZh: '整座京都秘境暖燈全開，可於介面隨時切換祭典模式',
        subEn: 'Every sanctuary lantern blazes gold — toggle Festival Mode anytime.',
      },
      5600,
    );

  const dismissTitle = (): void => {
    if (state.titleDismissed) return;
    state = { ...state, titleDismissed: true };
    notify();
  };

  const collectStamp = (id: GoshuinStampId): boolean => {
    if (!isValidStampId(id) || state.collectedStamps.includes(id)) {
      return false;
    }
    const stamp = GOSHUIN_STAMPS_BY_ID[id];
    const nextStamps = [...state.collectedStamps, id];
    const baseNext: GameState = {
      ...state,
      collectedStamps: nextStamps,
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : setToastInternal({
          icon: stamp.kanji,
          titleZh: `獲得御朱印：${stamp.titleZh}`,
          titleEn: `Goshuin Collected: ${stamp.titleEn}`,
          subZh: `進度 ${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS}・${stamp.sealCalligraphy}`,
          subEn: `Passport ${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS} · ${stamp.sealCalligraphy}`,
        });

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
    return true;
  };

  const collectCrane = (index: number): boolean => {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= TOTAL_COLLECTIBLE_CRANES ||
      state.collectedCranes.includes(index)
    ) {
      return false;
    }
    const crane = COLLECTIBLE_CRANES[index]!;
    const nextCranes = [...state.collectedCranes, index].sort((a, b) => a - b);
    const baseNext: GameState = {
      ...state,
      collectedCranes: nextCranes,
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : setToastInternal({
          icon: '🕊️',
          titleZh: `收下金色紙鶴：${crane.titleZh}`,
          titleEn: `Origami Crane Found: ${crane.titleEn}`,
          subZh: `已收集 ${nextCranes.length}/${TOTAL_COLLECTIBLE_CRANES} 隻祝福折鶴`,
          subEn: `${nextCranes.length}/${TOTAL_COLLECTIBLE_CRANES} golden cranes collected`,
        });

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
    return true;
  };

  const drawOmikuji = (): OmikujiFortune => {
    const candidates =
      state.lastOmikuji && OMIKUJI_FORTUNES.length > 1
        ? OMIKUJI_FORTUNES.filter((f) => f.id !== state.lastOmikuji?.id)
        : OMIKUJI_FORTUNES;
    const picked =
      candidates[Math.floor(Math.random() * candidates.length)] ??
      OMIKUJI_FORTUNES[0]!;

    const newlyStamped = !state.collectedStamps.includes('stamp_shrine');
    const nextStamps = newlyStamped
      ? [...state.collectedStamps, 'stamp_shrine' as const]
      : state.collectedStamps;

    const baseNext: GameState = {
      ...state,
      collectedStamps: nextStamps,
      suzubellLastRingMs: Date.now(),
      lastOmikuji: picked,
      omikujiModalOpen: true,
      passportOpen: false,
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : newlyStamped
        ? setToastInternal({
            icon: GOSHUIN_STAMPS_BY_ID.stamp_shrine.kanji,
            titleZh: `搖鈴祈福・抽中「${picked.rankZh}」`,
            titleEn: `Suzu Bell Rung · Drew ${picked.rankEn}`,
            subZh: `同時收錄稻荷本殿御朱印 (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`,
            subEn: `Inari Seal added (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`,
          })
        : state.activeToast;

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
    return picked;
  };

  const dispenseVendingDrink = (): VendingDrink => {
    const uncollected = VENDING_DRINKS.filter(
      (d) => !state.vendingDrinksCollected.includes(d.id),
    );
    const useUncollected = uncollected.length > 0 && Math.random() < 0.78;
    const poolBase = useUncollected ? uncollected : VENDING_DRINKS;
    const pool =
      state.lastDrink && poolBase.length > 1
        ? poolBase.filter((d) => d.id !== state.lastDrink?.id)
        : poolBase;
    const picked =
      pool[Math.floor(Math.random() * pool.length)] ?? VENDING_DRINKS[0]!;

    const nextDrinks = state.vendingDrinksCollected.includes(picked.id)
      ? state.vendingDrinksCollected
      : [...state.vendingDrinksCollected, picked.id];
    const newlyStamped = !state.collectedStamps.includes('stamp_vending');
    const nextStamps = newlyStamped
      ? [...state.collectedStamps, 'stamp_vending' as const]
      : state.collectedStamps;

    const tempZh = picked.temp === 'hot' ? '熱飲' : '凍飲';
    const tempEn = picked.temp === 'hot' ? 'HOT' : 'COLD';

    const baseNext: GameState = {
      ...state,
      collectedStamps: nextStamps,
      lastDrink: picked,
      vendingDrinksCollected: nextDrinks,
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : setToastInternal(
          {
            icon: picked.icon,
            titleZh: `哐噹！掉出一罐「${picked.nameZh}」（${tempZh} ¥${picked.priceYen}）`,
            titleEn: `Clunk! Dispensed ${picked.nameEn} (${tempEn} ¥${picked.priceYen})`,
            subZh: newlyStamped
              ? `${picked.noteZh}｜已蓋自販機印 (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
              : `${picked.noteZh}｜已品嚐 ${nextDrinks.length}/${VENDING_DRINKS.length} 款`,
            subEn: newlyStamped
              ? `${picked.noteEn} · Jihanki Seal (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
              : `${picked.noteEn} · ${nextDrinks.length}/${VENDING_DRINKS.length} tasted`,
          },
          4800,
        );

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
    return picked;
  };

  const triggerShishiClack = (): void => {
    const newlyStamped = !state.collectedStamps.includes('stamp_zen');
    const nextStamps = newlyStamped
      ? [...state.collectedStamps, 'stamp_zen' as const]
      : state.collectedStamps;

    const baseNext: GameState = {
      ...state,
      collectedStamps: nextStamps,
      shishiLastClackMs: Date.now(),
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : setToastInternal({
          icon: '🎋',
          titleZh: '咔噠——鹿威竹筒清脆敲石',
          titleEn: 'Clack — Shishi-Odoshi Bamboo Fountain',
          subZh: newlyStamped
            ? `已蓋枯山水禪印 (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : '白川砂海歸於寧靜，水聲沁人心脾',
          subEn: newlyStamped
            ? `Karesansui Zen Seal collected (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : 'Crisp bamboo resonance echoes across the raked gravel.',
        });

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
  };

  const triggerMatchaBrew = (): void => {
    const nextCount = state.matchaBrewCount + 1;
    const newlyStamped = !state.collectedStamps.includes('stamp_tea');
    const nextStamps = newlyStamped
      ? [...state.collectedStamps, 'stamp_tea' as const]
      : state.collectedStamps;

    const baseNext: GameState = {
      ...state,
      collectedStamps: nextStamps,
      matchaBrewCount: nextCount,
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : setToastInternal({
          icon: '🍵',
          titleZh: `手刷第 ${nextCount} 碗宇治抹茶`,
          titleEn: `Whisked Uji Matcha Bowl #${nextCount}`,
          subZh: newlyStamped
            ? `一期一會・已蓋茶亭御朱印 (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : '細膩翠沫伴錦鯉池影，微苦茶韻回甘悠長',
          subEn: newlyStamped
            ? `Ichigo ichie · Tea Ceremony Seal (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : 'Velvety jade froth savored beside the koi pond.',
        });

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
  };

  const hangEma = (): void => {
    const nextCount = state.emaHungCount + 1;
    const wish = EMA_WISH_POOL[(nextCount - 1) % EMA_WISH_POOL.length]!;
    const newlyStamped = !state.collectedStamps.includes('stamp_ema');
    const nextStamps = newlyStamped
      ? [...state.collectedStamps, 'stamp_ema' as const]
      : state.collectedStamps;

    const baseNext: GameState = {
      ...state,
      collectedStamps: nextStamps,
      emaHungCount: nextCount,
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : setToastInternal(
          {
            icon: '🪵',
            titleZh: `已掛上第 ${nextCount} 塊祈願繪馬`,
            titleEn: `Hung Wish Ema Plaque #${nextCount}`,
            subZh: newlyStamped
              ? `${wish.zh}｜已蓋繪馬印 (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
              : wish.zh,
            subEn: newlyStamped
              ? `${wish.en} · Ema Seal (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
              : wish.en,
          },
          4800,
        );

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
  };

  const offerJizoBlessing = (): void => {
    const nextCount = state.jizoBlessingCount + 1;
    const newlyStamped = !state.collectedStamps.includes('stamp_jizo');
    const nextStamps = newlyStamped
      ? [...state.collectedStamps, 'stamp_jizo' as const]
      : state.collectedStamps;

    const baseNext: GameState = {
      ...state,
      collectedStamps: nextStamps,
      jizoBlessingCount: nextCount,
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : setToastInternal({
          icon: '🌺',
          titleZh: '向地藏菩薩獻花祈福',
          titleEn: 'Offered Flowers at Jizo Shrine',
          subZh: newlyStamped
            ? `願旅途一路平安・已蓋地藏印 (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : '地藏菩薩微笑守護你的每一次探索與遠行',
          subEn: newlyStamped
            ? `Safe travels blessed · Jizo Seal (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : 'Warm traveler blessings rest beneath the weeping sakura.',
        });

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
  };

  const soakOnsen = (): void => {
    const newlyStamped = !state.collectedStamps.includes('stamp_onsen');
    const nextStamps = newlyStamped
      ? [...state.collectedStamps, 'stamp_onsen' as const]
      : state.collectedStamps;

    const baseNext: GameState = {
      ...state,
      collectedStamps: nextStamps,
      onsenSteaming: true,
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : setToastInternal({
          icon: '♨️',
          titleZh: '泡進露天柚子秘湯',
          titleEn: 'Soaking in Yuzu Rotenburo',
          subZh: newlyStamped
            ? `暖霧柚香洗去疲憊・已蓋秘湯印 (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : '41°C 火山岩秘湯暖煙裊裊，清新柚香隨竹風飄散',
          subEn: newlyStamped
            ? `Citrus steam restores the soul · Onsen Seal (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : '41°C geothermal mist and golden yuzu drift under the bamboo.',
        });

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
  };

  const toggleOnsenSteam = (): void => {
    const nextSteaming = !state.onsenSteaming;
    const newlyStamped = !state.collectedStamps.includes('stamp_onsen');
    const nextStamps = newlyStamped
      ? [...state.collectedStamps, 'stamp_onsen' as const]
      : state.collectedStamps;

    const baseNext: GameState = {
      ...state,
      collectedStamps: nextStamps,
      onsenSteaming: nextSteaming,
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : setToastInternal({
          icon: '♨️',
          titleZh: nextSteaming ? '柚子秘湯暖霧升騰' : '露天秘湯轉為澄鏡靜水面',
          titleEn: nextSteaming ? 'Yuzu Onsen Steam Rising' : 'Onsen Steam Calmed',
          subZh: newlyStamped
            ? `已蓋柚子秘湯印 (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : nextSteaming
              ? '溫熱泉水散發清甜柚子香氣'
              : '火山石池面映照竹林月色',
          subEn: newlyStamped
            ? `Yuzu Onsen Seal collected (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : nextSteaming
              ? 'Warm geothermal mist curls over floating golden yuzu.'
              : 'Still turquoise water mirrors the bamboo canopy.',
        });

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
  };

  const toggleLanterns = (): void => {
    const newlyStamped = !state.collectedStamps.includes('stamp_torii');
    // On first Torii bow, keep lanterns glowing warmly (or light them if off); afterwards toggle freely.
    const nextLit = newlyStamped ? true : !state.lanternsLit;
    const nextStamps = newlyStamped
      ? [...state.collectedStamps, 'stamp_torii' as const]
      : state.collectedStamps;

    const baseNext: GameState = {
      ...state,
      collectedStamps: nextStamps,
      lanternsLit: nextLit,
    };
    const { next, justUnlockedFestival } = applyFestivalUnlockCheck(baseNext);
    const toast = justUnlockedFestival
      ? showMatsuriUnlockToast()
      : setToastInternal({
          icon: '⛩️',
          titleZh: newlyStamped
            ? '於朱紅鳥居一禮・點亮全區石燈籠'
            : nextLit
              ? '已點亮聖域石燈籠'
              : '已熄滅石燈籠・靜賞月色',
          titleEn: newlyStamped
            ? 'Bowed at Torii · Sanctuary Lanterns Lit'
            : nextLit
              ? 'Sanctuary Stone Lanterns Lit'
              : 'Lanterns Dimmed Under Moonlight',
          subZh: newlyStamped
            ? `已蓋朱紅鳥居御朱印 (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : nextLit
              ? '15 盞暖光燈火指引京都庭園小徑'
              : '再次與鳥居互動即可重新點亮燈火',
          subEn: newlyStamped
            ? `Vermilion Torii Seal collected (${nextStamps.length}/${TOTAL_GOSHUIN_STAMPS})`
            : nextLit
              ? '15 warm sanctuary lanterns illuminate the stone paths.'
              : 'Interact with the Torii again to relight the paths.',
        });

    state = { ...next, activeToast: toast };
    savePersistedState(state);
    notify();
  };

  const toggleMatsuriFestival = (active?: boolean): void => {
    if (!state.matsuriFestivalUnlocked) return;
    const nextActive = typeof active === 'boolean' ? active : !state.matsuriFestivalActive;
    if (nextActive === state.matsuriFestivalActive) return;

    const toast = setToastInternal({
      icon: '🏮',
      titleZh: nextActive ? '開啟「燈籠祭典」夜間盛景' : '返回日常靜謐庭園燈光',
      titleEn: nextActive ? 'Matsuri Lantern Festival On' : 'Returned to Quiet Sanctuary Glow',
      subZh: nextActive
        ? '全區暖金光暈倍增，祝你旅途常伴星火'
        : '隨時可於御朱印護照重新啟動祭典模式',
      subEn: nextActive
        ? 'Golden lantern halos shimmer across the entire estate.'
        : 'Re-enable Festival Mode anytime from your Goshuin Passport.',
    });

    state = {
      ...state,
      matsuriFestivalActive: nextActive,
      lanternsLit: nextActive ? true : state.lanternsLit,
      activeToast: toast,
    };
    savePersistedState(state);
    notify();
  };

  const setPassportOpen = (open: boolean): void => {
    if (state.passportOpen === open) return;
    state = {
      ...state,
      passportOpen: open,
      omikujiModalOpen: open ? false : state.omikujiModalOpen,
    };
    notify();
  };

  const closeOmikuji = (): void => {
    if (!state.omikujiModalOpen) return;
    state = { ...state, omikujiModalOpen: false };
    notify();
  };

  const setActiveZone = (zoneId: JapanZoneId | null): void => {
    if (state.activeZoneId === zoneId) return;
    state = { ...state, activeZoneId: zoneId };
    notify();
  };

  const showToast = (
    toast: GameToastInput,
    durationMs = DEFAULT_TOAST_DURATION_MS,
  ): number => {
    const created = setToastInternal(toast, durationMs);
    state = { ...state, activeToast: created };
    notify();
    return created.id;
  };

  const dismissToast = (): void => {
    if (state.activeToast === null) return;
    clearToastTimer();
    state = { ...state, activeToast: null };
    notify();
  };

  const resetProgress = (): void => {
    clearToastTimer();
    clearPersistedState();
    const keepDismissed = state.titleDismissed;
    const toast = setToastInternal({
      icon: '🔄',
      titleZh: '已重置京都秘境探索進度',
      titleEn: 'Sanctuary Progress Reset',
      subZh: '御朱印帳與金色紙鶴已清空，重新展開旅程吧',
      subEn: 'Goshuin stamps and origami cranes cleared for a fresh journey.',
    });
    state = {
      ...createBaseState(keepDismissed),
      activeToast: toast,
    };
    notify();
  };

  const getCurrentObjectiveTarget = (): GameObjectiveTarget =>
    computeObjectiveTarget(state);

  const getCurrentObjective = (lang: Lang): string => {
    const target = computeObjectiveTarget(state);
    return lang === 'zh' ? target.hintZh : target.hintEn;
  };

  const subscribe = (listener: GameListener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const dispose = (): void => {
    clearToastTimer();
    listeners.clear();
  };

  return {
    getState: () => state,
    subscribe,
    getCurrentObjective,
    getCurrentObjectiveTarget,
    dismissTitle,
    collectStamp,
    collectCrane,
    drawOmikuji,
    dispenseVendingDrink,
    triggerShishiClack,
    triggerMatchaBrew,
    hangEma,
    offerJizoBlessing,
    soakOnsen,
    toggleOnsenSteam,
    toggleLanterns,
    toggleMatsuriFestival,
    setPassportOpen,
    closeOmikuji,
    setActiveZone,
    showToast,
    dismissToast,
    resetProgress,
    dispose,
  };
}
