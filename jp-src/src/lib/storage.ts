import type {
  EmailFormValues,
  MapMode,
  PlanMode,
  ThemeMode,
  TripUserState,
} from '../types/trip';

export const USER_STATE_STORAGE_KEY = 'jp_sendai_2027_state_v1';
export const EMAIL_FORM_STORAGE_KEY = 'jp_sendai_2027_email_local_v1';

export const DEFAULT_JPY_PER_100_HKD = 4.9;

export const DEFAULT_USER_STATE: TripUserState = {
  checkedStops: {},
  starredItems: {},
  dismissedItems: {},
  watchedLinks: {},
  doneDeadlines: {},
  checkedGear: {},
  jpyPer100Hkd: DEFAULT_JPY_PER_100_HKD,
  theme: 'washi',
  mapMode: 'street',
  planMode: 'transit',
  roomCode: '',
  updatedAt: 0,
};

export const DEFAULT_EMAIL_FORM: EmailFormValues = {
  guestName: '',
  guestEmail: '',
  stayARef: '',
  stayBRef: '',
  wakamatsuyaRef: '',
  bagCount: '',
};

/**
 * Normalize a shared room code: trim, lowercase, keep only [a-z0-9-], max 32 chars.
 */
export function normalizeRoomCode(raw: string | null | undefined): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, 32);
}

function getSafeLocalStorage(): Storage | null {
  try {
    const ls =
      typeof window !== 'undefined' && window.localStorage
        ? window.localStorage
        : typeof globalThis !== 'undefined' && 'localStorage' in globalThis
          ? globalThis.localStorage
          : null;
    if (
      !ls ||
      typeof ls.getItem !== 'function' ||
      typeof ls.setItem !== 'function' ||
      typeof ls.removeItem !== 'function'
    ) {
      return null;
    }
    return ls;
  } catch {
    return null;
  }
}

function cloneDefaultUserState(): TripUserState {
  return {
    checkedStops: {},
    starredItems: {},
    dismissedItems: {},
    watchedLinks: {},
    doneDeadlines: {},
    checkedGear: {},
    jpyPer100Hkd: DEFAULT_USER_STATE.jpyPer100Hkd,
    theme: DEFAULT_USER_STATE.theme,
    mapMode: DEFAULT_USER_STATE.mapMode,
    planMode: DEFAULT_USER_STATE.planMode,
    roomCode: DEFAULT_USER_STATE.roomCode,
    updatedAt: DEFAULT_USER_STATE.updatedAt,
  };
}

function cloneDefaultEmailForm(): EmailFormValues {
  return { ...DEFAULT_EMAIL_FORM };
}

function sanitizeBoolRecord(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const out: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof key === 'string' && key.length > 0 && typeof value === 'boolean') {
      out[key] = value;
    }
  }
  return out;
}

function sanitizeTheme(raw: unknown): ThemeMode {
  return raw === 'nocturne' ? 'nocturne' : 'washi';
}

function sanitizeMapMode(raw: unknown): MapMode {
  return raw === 'topo' ? 'topo' : 'street';
}

export function sanitizePlanMode(raw: unknown): PlanMode {
  if (raw === 'hybrid' || raw === 'drive') {
    return raw;
  }
  return 'transit';
}

function sanitizeJpyRate(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0 && raw < 1000) {
    return raw;
  }
  return DEFAULT_JPY_PER_100_HKD;
}

function sanitizeUpdatedAt(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0) {
    return Math.floor(raw);
  }
  return 0;
}

/**
 * Explicitly whitelist ONLY TripUserState fields so private EmailFormValues
 * can never leak into persisted or cloud-synced trip state.
 */
export function sanitizeUserState(raw: unknown): TripUserState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return cloneDefaultUserState();
  }
  const src = raw as Record<string, unknown>;
  return {
    checkedStops: sanitizeBoolRecord(src.checkedStops),
    starredItems: sanitizeBoolRecord(src.starredItems),
    dismissedItems: sanitizeBoolRecord(src.dismissedItems),
    watchedLinks: sanitizeBoolRecord(src.watchedLinks),
    doneDeadlines: sanitizeBoolRecord(src.doneDeadlines),
    checkedGear: sanitizeBoolRecord(src.checkedGear),
    jpyPer100Hkd: sanitizeJpyRate(src.jpyPer100Hkd),
    theme: sanitizeTheme(src.theme),
    mapMode: sanitizeMapMode(src.mapMode),
    planMode: sanitizePlanMode(src.planMode),
    roomCode: normalizeRoomCode(
      typeof src.roomCode === 'string' ? src.roomCode : ''
    ),
    updatedAt: sanitizeUpdatedAt(src.updatedAt),
  };
}

export function sanitizeEmailForm(raw: unknown): EmailFormValues {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return cloneDefaultEmailForm();
  }
  const src = raw as Record<string, unknown>;
  return {
    guestName: typeof src.guestName === 'string' ? src.guestName : '',
    guestEmail: typeof src.guestEmail === 'string' ? src.guestEmail : '',
    stayARef: typeof src.stayARef === 'string' ? src.stayARef : '',
    stayBRef: typeof src.stayBRef === 'string' ? src.stayBRef : '',
    wakamatsuyaRef:
      typeof src.wakamatsuyaRef === 'string' ? src.wakamatsuyaRef : '',
    bagCount: typeof src.bagCount === 'string' ? src.bagCount : '',
  };
}

/**
 * Load syncable user state from localStorage with safe JSON + SSR/private-mode guard.
 */
export function loadUserState(): TripUserState {
  const ls = getSafeLocalStorage();
  if (!ls) return cloneDefaultUserState();
  try {
    const raw = ls.getItem(USER_STATE_STORAGE_KEY);
    if (!raw) return cloneDefaultUserState();
    const parsed: unknown = JSON.parse(raw);
    return sanitizeUserState(parsed);
  } catch {
    return cloneDefaultUserState();
  }
}

/**
 * Save syncable user state to localStorage safely (never throws in private mode / quota errors).
 */
export function saveUserState(state: TripUserState): boolean {
  const ls = getSafeLocalStorage();
  if (!ls) return false;
  try {
    const clean = sanitizeUserState(state);
    ls.setItem(USER_STATE_STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

/**
 * Load personal email form fields from local-only storage.
 * STRICTLY LOCAL ONLY — NEVER sent to Supabase.
 */
export function loadEmailForm(): EmailFormValues {
  const ls = getSafeLocalStorage();
  if (!ls) return cloneDefaultEmailForm();
  try {
    const raw = ls.getItem(EMAIL_FORM_STORAGE_KEY);
    if (!raw) return cloneDefaultEmailForm();
    const parsed: unknown = JSON.parse(raw);
    return sanitizeEmailForm(parsed);
  } catch {
    return cloneDefaultEmailForm();
  }
}

/**
 * Save personal email form fields to local-only storage.
 * STRICTLY LOCAL ONLY — NEVER sent to Supabase.
 */
export function saveEmailForm(form: EmailFormValues): boolean {
  const ls = getSafeLocalStorage();
  if (!ls) return false;
  try {
    const clean = sanitizeEmailForm(form);
    ls.setItem(EMAIL_FORM_STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

function mergeToggleMap(
  localMap: Record<string, boolean>,
  remoteMap: Record<string, boolean>,
  remoteNewer: boolean,
  localNewer: boolean
): Record<string, boolean> {
  const merged: Record<string, boolean> = {};
  const keys = new Set([...Object.keys(localMap), ...Object.keys(remoteMap)]);
  for (const key of keys) {
    const inLocal = Object.prototype.hasOwnProperty.call(localMap, key);
    const inRemote = Object.prototype.hasOwnProperty.call(remoteMap, key);
    if (inLocal && inRemote) {
      if (localMap[key] === remoteMap[key]) {
        merged[key] = localMap[key];
      } else if (remoteNewer) {
        merged[key] = remoteMap[key];
      } else if (localNewer) {
        merged[key] = localMap[key];
      } else {
        // Equal timestamp tie: preserve true via boolean union
        merged[key] = Boolean(localMap[key] || remoteMap[key]);
      }
    } else if (inLocal) {
      merged[key] = Boolean(localMap[key]);
    } else {
      merged[key] = Boolean(remoteMap[key]);
    }
  }
  return merged;
}

function mergeMonotonicMap(
  localMap: Record<string, boolean>,
  remoteMap: Record<string, boolean>
): Record<string, boolean> {
  const merged: Record<string, boolean> = {};
  const keys = new Set([...Object.keys(localMap), ...Object.keys(remoteMap)]);
  for (const key of keys) {
    if (localMap[key] || remoteMap[key]) {
      merged[key] = true;
    }
  }
  return merged;
}

/**
 * Two-phone safe merge combining LWW (last-write-wins by updatedAt) for scalars
 * and conflicting toggles with boolean-union preservation for disjoint keys and
 * monotonic watchedLinks.
 */
export function mergeTripStates(
  local: TripUserState,
  remote: TripUserState
): TripUserState {
  const a = sanitizeUserState(local);
  const b = sanitizeUserState(remote);
  const remoteNewer = b.updatedAt > a.updatedAt;
  const localNewer = a.updatedAt > b.updatedAt;
  const newer = remoteNewer ? b : a;

  return {
    checkedStops: mergeToggleMap(
      a.checkedStops,
      b.checkedStops,
      remoteNewer,
      localNewer
    ),
    starredItems: mergeToggleMap(
      a.starredItems,
      b.starredItems,
      remoteNewer,
      localNewer
    ),
    dismissedItems: mergeToggleMap(
      a.dismissedItems,
      b.dismissedItems,
      remoteNewer,
      localNewer
    ),
    watchedLinks: mergeMonotonicMap(a.watchedLinks, b.watchedLinks),
    doneDeadlines: mergeToggleMap(
      a.doneDeadlines,
      b.doneDeadlines,
      remoteNewer,
      localNewer
    ),
    checkedGear: mergeToggleMap(
      a.checkedGear,
      b.checkedGear,
      remoteNewer,
      localNewer
    ),
    jpyPer100Hkd: newer.jpyPer100Hkd,
    theme: newer.theme,
    mapMode: newer.mapMode,
    planMode: newer.planMode,
    roomCode: a.roomCode || b.roomCode,
    updatedAt: Math.max(a.updatedAt, b.updatedAt),
  };
}
