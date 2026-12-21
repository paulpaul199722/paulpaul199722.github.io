import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  DEFAULT_USER_STATE,
  loadUserState,
  saveUserState,
  loadEmailForm,
  saveEmailForm,
  mergeTripStates,
  normalizeRoomCode,
  sanitizePlanMode,
  sanitizeUserState,
} from '../storage';
import type { EmailFormValues, TripUserState } from '../../types/trip';

const STATE_STORAGE_KEY = 'jp_sendai_2027_state_v1';
const EMAIL_LOCAL_STORAGE_KEY = 'jp_sendai_2027_email_local_v1';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function ensureWorkingLocalStorage() {
  const ls = globalThis.localStorage as Partial<Storage> | undefined;
  if (!ls || typeof ls.clear !== 'function' || typeof ls.getItem !== 'function') {
    const mem = createMemoryStorage();
    Object.defineProperty(globalThis, 'localStorage', {
      value: mem,
      configurable: true,
      writable: true,
    });
    if (typeof window !== 'undefined') {
      Object.defineProperty(window, 'localStorage', {
        value: mem,
        configurable: true,
        writable: true,
      });
    }
  }
}

function makeState(overrides: Partial<TripUserState> = {}): TripUserState {
  return {
    checkedStops: {},
    starredItems: {},
    dismissedItems: {},
    watchedLinks: {},
    doneDeadlines: {},
    checkedGear: {},
    jpyPer100Hkd: 4.9,
    theme: 'washi',
    mapMode: 'street',
    planMode: 'transit',
    roomCode: '',
    updatedAt: 0,
    ...overrides,
  };
}

describe('storage & two-phone sync state management', () => {
  beforeEach(() => {
    ensureWorkingLocalStorage();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('returns expected washi defaults from DEFAULT_USER_STATE and loadUserState on empty storage', () => {
    expect(DEFAULT_USER_STATE.theme).toBe('washi');
    expect(DEFAULT_USER_STATE.mapMode).toBe('street');
    expect(DEFAULT_USER_STATE.planMode).toBe('transit');
    expect(DEFAULT_USER_STATE.jpyPer100Hkd).toBeCloseTo(4.9, 5);
    expect(DEFAULT_USER_STATE.roomCode).toBe('');

    const loaded = loadUserState();
    expect(loaded.theme).toBe('washi');
    expect(loaded.mapMode).toBe('street');
    expect(loaded.planMode).toBe('transit');
    expect(loaded.jpyPer100Hkd).toBeCloseTo(4.9, 5);
    expect(loaded.roomCode).toBe('');
    expect(loaded.checkedStops).toEqual({});
    expect(loaded.starredItems).toEqual({});
    expect(loaded.dismissedItems).toEqual({});
    expect(loaded.watchedLinks).toEqual({});
    expect(loaded.doneDeadlines).toEqual({});
    expect(loaded.checkedGear).toEqual({});
  });

  it('persists and reloads TripUserState via jp_sendai_2027_state_v1 and recovers from corrupt JSON', () => {
    const customState = makeState({
      checkedStops: { 'd1-airport': true, 'd3-wakamatsuya': true },
      starredItems: { 'place-wakamatsuya': true },
      dismissedItems: { 'zao-oomiya': true },
      watchedLinks: { 'https://www.instagram.com/p/DTsLCqTEQOk/': true },
      doneDeadlines: { 'deadline-wakamatsuya': true },
      checkedGear: { 'gear-snow-boots': true },
      jpyPer100Hkd: 5.12,
      theme: 'nocturne',
      mapMode: 'topo',
      planMode: 'hybrid',
      roomCode: 'sendai-2027-ab',
      updatedAt: 1735000000000,
    });

    saveUserState(customState);
    expect(localStorage.getItem(STATE_STORAGE_KEY)).not.toBeNull();

    const reloaded = loadUserState();
    expect(reloaded.theme).toBe('nocturne');
    expect(reloaded.mapMode).toBe('topo');
    expect(reloaded.planMode).toBe('hybrid');
    expect(reloaded.jpyPer100Hkd).toBeCloseTo(5.12, 5);
    expect(reloaded.roomCode).toBe('sendai-2027-ab');
    expect(reloaded.checkedStops['d3-wakamatsuya']).toBe(true);
    expect(reloaded.starredItems['place-wakamatsuya']).toBe(true);
    expect(reloaded.dismissedItems['zao-oomiya']).toBe(true);
    expect(reloaded.doneDeadlines['deadline-wakamatsuya']).toBe(true);
    expect(reloaded.checkedGear['gear-snow-boots']).toBe(true);

    // Corrupted JSON falls back cleanly to defaults without throwing
    localStorage.setItem(STATE_STORAGE_KEY, '{not-valid-json');
    const recovered = loadUserState();
    expect(recovered.theme).toBe('washi');
    expect(recovered.mapMode).toBe('street');
    expect(recovered.planMode).toBe('transit');
    expect(recovered.jpyPer100Hkd).toBeCloseTo(4.9, 5);

    // Partial stored object hydrates missing fields safely
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify({ theme: 'nocturne' }));
    const partial = loadUserState();
    expect(partial.theme).toBe('nocturne');
    expect(partial.mapMode).toBe('street');
    expect(partial.planMode).toBe('transit');
    expect(partial.jpyPer100Hkd).toBeCloseTo(4.9, 5);
    expect(partial.checkedStops).toEqual({});
  });

  it('sanitizes, persists, and LWW-merges planMode across transit, hybrid, and drive modes', () => {
    expect(sanitizePlanMode('transit')).toBe('transit');
    expect(sanitizePlanMode('hybrid')).toBe('hybrid');
    expect(sanitizePlanMode('drive')).toBe('drive');
    expect(sanitizePlanMode('car')).toBe('transit');
    expect(sanitizePlanMode('')).toBe('transit');
    expect(sanitizePlanMode(null)).toBe('transit');
    expect(sanitizePlanMode(undefined)).toBe('transit');
    expect(sanitizePlanMode(42)).toBe('transit');

    expect(sanitizeUserState({ planMode: 'drive' }).planMode).toBe('drive');
    expect(sanitizeUserState({ planMode: 'invalid-mode' }).planMode).toBe('transit');

    for (const mode of ['transit', 'hybrid', 'drive'] as const) {
      saveUserState(makeState({ planMode: mode, updatedAt: 100 }));
      expect(loadUserState().planMode).toBe(mode);
    }

    // Invalid planMode stored directly in localStorage sanitizes back to transit
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify({ planMode: 'helicopter' }));
    expect(loadUserState().planMode).toBe('transit');

    // LWW merge: remote newer wins planMode
    const localOlder = makeState({ planMode: 'transit', updatedAt: 1000 });
    const remoteNewer = makeState({ planMode: 'hybrid', updatedAt: 2000 });
    expect(mergeTripStates(localOlder, remoteNewer).planMode).toBe('hybrid');

    // LWW merge: local newer wins planMode
    const localNewer = makeState({ planMode: 'drive', updatedAt: 5000 });
    expect(mergeTripStates(localNewer, remoteNewer).planMode).toBe('drive');

    // LWW merge: equal timestamp tie preserves local planMode
    const tieRemote = makeState({ planMode: 'hybrid', updatedAt: 5000 });
    expect(mergeTripStates(localNewer, tieRemote).planMode).toBe('drive');

    // LWW merge sanitizes invalid remote planMode safely
    const corruptRemote = {
      ...makeState({ updatedAt: 9000 }),
      planMode: 'unknown-mode',
    } as unknown as TripUserState;
    expect(mergeTripStates(localNewer, corruptRemote).planMode).toBe('transit');
  });

  it('merges local and remote TripUserState with boolean union and LWW scalar resolution', () => {
    const local = makeState({
      checkedStops: { 'd1-airport': true },
      starredItems: { 'place-wakamatsuya': true },
      dismissedItems: { 'zao-oomiya': true },
      watchedLinks: { 'https://www.instagram.com/reel/local1/': true },
      doneDeadlines: { 'deadline-wakamatsuya': true },
      checkedGear: { 'gear-snow-boots': true },
      jpyPer100Hkd: 4.9,
      theme: 'washi',
      mapMode: 'street',
      roomCode: 'sendai-2027',
      updatedAt: 1000,
    });

    const remote = makeState({
      checkedStops: { 'd2-yamadera': true },
      starredItems: { 'place-kaku-gyutan': true },
      dismissedItems: { 'zao-sailer': true },
      watchedLinks: { 'https://www.instagram.com/reel/remote2/': true },
      doneDeadlines: { 'deadline-bus-to-zao': true },
      checkedGear: { 'gear-shoe-spikes': true },
      jpyPer100Hkd: 5.05,
      theme: 'nocturne',
      mapMode: 'topo',
      roomCode: 'sendai-2027',
      updatedAt: 2000,
    });

    const mergedRemoteNewer = mergeTripStates(local, remote);
    // Disjoint boolean entries from both phones are preserved (union)
    expect(mergedRemoteNewer.checkedStops['d1-airport']).toBe(true);
    expect(mergedRemoteNewer.checkedStops['d2-yamadera']).toBe(true);
    expect(mergedRemoteNewer.starredItems['place-wakamatsuya']).toBe(true);
    expect(mergedRemoteNewer.starredItems['place-kaku-gyutan']).toBe(true);
    expect(mergedRemoteNewer.dismissedItems['zao-oomiya']).toBe(true);
    expect(mergedRemoteNewer.dismissedItems['zao-sailer']).toBe(true);
    expect(mergedRemoteNewer.watchedLinks['https://www.instagram.com/reel/local1/']).toBe(true);
    expect(mergedRemoteNewer.watchedLinks['https://www.instagram.com/reel/remote2/']).toBe(true);
    expect(mergedRemoteNewer.doneDeadlines['deadline-wakamatsuya']).toBe(true);
    expect(mergedRemoteNewer.doneDeadlines['deadline-bus-to-zao']).toBe(true);
    expect(mergedRemoteNewer.checkedGear['gear-snow-boots']).toBe(true);
    expect(mergedRemoteNewer.checkedGear['gear-shoe-spikes']).toBe(true);

    // Newer timestamp wins LWW scalar rate & updatedAt advances
    expect(mergedRemoteNewer.jpyPer100Hkd).toBeCloseTo(5.05, 5);
    expect(mergedRemoteNewer.updatedAt).toBeGreaterThanOrEqual(2000);

    // When local is newer, local scalar rate wins while keeping union of records
    const newerLocal = makeState({
      ...local,
      jpyPer100Hkd: 4.82,
      updatedAt: 5000,
    });
    const mergedLocalNewer = mergeTripStates(newerLocal, remote);
    expect(mergedLocalNewer.jpyPer100Hkd).toBeCloseTo(4.82, 5);
    expect(mergedLocalNewer.updatedAt).toBeGreaterThanOrEqual(5000);
    expect(mergedLocalNewer.checkedStops['d1-airport']).toBe(true);
    expect(mergedLocalNewer.checkedStops['d2-yamadera']).toBe(true);

    // Same-key toggle conflict resolves via LWW (newer timestamp wins), tie preserves true
    const conflictA = makeState({
      checkedStops: { 'd1-airport': true },
      updatedAt: 1000,
    });
    const conflictB = makeState({
      checkedStops: { 'd1-airport': false },
      updatedAt: 2000,
    });
    expect(mergeTripStates(conflictA, conflictB).checkedStops['d1-airport']).toBe(false);
    expect(
      mergeTripStates(conflictA, makeState({ checkedStops: { 'd1-airport': false }, updatedAt: 1000 }))
        .checkedStops['d1-airport']
    ).toBe(true);
  });

  it('normalizes room codes to trimmed lowercase alphanumeric + hyphen up to 32 chars', () => {
    expect(normalizeRoomCode('  Sendai-2027-AB  ')).toBe('sendai-2027-ab');

    const cleaned = normalizeRoomCode('Sendai!@# 2027/Winter');
    expect(cleaned).toMatch(/^[a-z0-9-]*$/);
    expect(cleaned).toContain('sendai');
    expect(cleaned).toContain('2027');

    const overlong = normalizeRoomCode('a'.repeat(48));
    expect(overlong.length).toBeLessThanOrEqual(32);
    expect(overlong).toBe('a'.repeat(32));

    expect(normalizeRoomCode('   ')).toBe('');
    expect(normalizeRoomCode('!!!@@@###')).toBe('');
  });

  it('keeps emailForm strictly isolated in jp_sendai_2027_email_local_v1 separate from syncable TripUserState', () => {
    const privateEmailForm: EmailFormValues = {
      guestName: 'WONG KA MING',
      guestEmail: 'private.traveler@example.com',
      stayARef: 'SECRET-STAY-A-991',
      stayBRef: 'SECRET-STAY-B-992',
      wakamatsuyaRef: 'SECRET-WKM-993',
      bagCount: '2',
    };

    const syncableState = makeState({
      roomCode: 'couple-trip-2027',
      checkedStops: { 'd1-dormy': true },
      updatedAt: 1735000100000,
    });

    saveEmailForm(privateEmailForm);
    // Even if a caller accidentally attaches emailForm onto state, saveUserState strips it
    saveUserState({
      ...syncableState,
      ...({ emailForm: privateEmailForm } as Record<string, unknown>),
    } as TripUserState);

    // Local email key stores the form and reloads cleanly
    const rawEmail = localStorage.getItem(EMAIL_LOCAL_STORAGE_KEY);
    expect(rawEmail).not.toBeNull();
    expect(loadEmailForm()).toEqual(privateEmailForm);

    // Syncable state storage MUST NOT contain any private email form data
    const rawState = localStorage.getItem(STATE_STORAGE_KEY) ?? '';
    expect(rawState.length).toBeGreaterThan(0);
    expect(rawState).not.toContain(privateEmailForm.guestName);
    expect(rawState).not.toContain(privateEmailForm.guestEmail);
    expect(rawState).not.toContain(privateEmailForm.stayARef);
    expect(rawState).not.toContain(privateEmailForm.stayBRef);
    expect(rawState).not.toContain(privateEmailForm.wakamatsuyaRef);
    expect(JSON.parse(rawState)).not.toHaveProperty('emailForm');

    // Loaded & merged TripUserState also never leak emailForm fields
    const loadedState = loadUserState();
    const mergedState = mergeTripStates(loadedState, makeState({ updatedAt: 1735000200000 }));
    const serializedMerged = JSON.stringify(mergedState);
    expect(serializedMerged).not.toContain(privateEmailForm.guestName);
    expect(serializedMerged).not.toContain(privateEmailForm.guestEmail);
    expect(serializedMerged).not.toContain(privateEmailForm.stayARef);
    expect(serializedMerged).not.toContain(privateEmailForm.wakamatsuyaRef);
    expect(mergedState).not.toHaveProperty('emailForm');

    // Clearing syncable state preserves isolated local email form
    localStorage.removeItem(STATE_STORAGE_KEY);
    expect(loadEmailForm()).toEqual(privateEmailForm);
  });
});
