import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createElement, type ReactNode } from 'react';
import {
  AI_KEY_STORAGE_KEY,
  THEME_STORAGE_KEY,
  clearLocalProfile,
  createDefaultAppState,
  createEmptyPendingQueue,
  exportStateJson,
  loadLocalAiKey,
  loadLocalState,
  loadPendingSyncQueue,
  normalizeHarvestLemma,
  parseImportedStateJson,
  pendingSyncStorageKey,
  saveLocalState,
  savePendingSyncQueue,
  setHadCloudSync,
  stateStorageKey,
} from '../storage';
import {
  MISSING_SCHEMA_STATUS_LABEL,
  OFFLINE_STATUS_LABEL,
  clearHarvestedTableUnavailable,
  clearRemoteSchemaUnavailable,
  deleteHarvestedWordRemote,
  deleteWritingEntryRemote,
  isHarvestedTableUnavailable,
  isRemoteSchemaUnavailable,
  mergeDailyLog,
  mergeStates,
  pullRemoteState,
  pushCheckin,
  pushDailyLog,
  pushFullState,
  pushHarvestedWord,
  pushWordProgress,
  pushWritingEntry,
  resetProfileRemote,
  setSupabaseClientOverride,
  subscribeProfileRealtime,
} from '../supabaseSync';
import { AppStoreProvider, useAppStore } from '../../context/AppStore';
import type { AppState, HarvestedWord, WordProgress } from '../../types/ielts';

function makeWordProgress(
  box: 0 | 1 | 2 | 3 | 4 | 5,
  updatedAt: string,
  overrides: Partial<WordProgress> = {}
): WordProgress {
  return {
    box,
    nextReviewAt: updatedAt,
    lastReviewedAt: updatedAt,
    attempts: 2,
    correctCount: 2,
    wrongCount: 0,
    streak: 2,
    learnedDate: '2026-12-07',
    updatedAt,
    ...overrides,
  };
}

function createMockSupabaseClient(handlers: {
  selectResult?: (table: string) => { data: unknown[] | null; error: unknown };
  upsertResult?: (
    table: string,
    rows: unknown[]
  ) => { error: unknown };
  deleteResult?: (table: string) => { error: unknown };
}) {
  const touchedTables: string[] = [];
  const upserts: Array<{ table: string; rows: unknown[] }> = [];
  const deletes: string[] = [];
  const realtimeTables: string[] = [];
  const realtimeListeners: Array<{
    table: string;
    callback: (payload: Record<string, unknown>) => void;
  }> = [];

  const mockClient = {
    from(table: string) {
      touchedTables.push(table);
      return {
        select() {
          const chain = {
            eq() {
              return chain;
            },
            order() {
              return chain;
            },
            then(
              resolve: (val: { data: unknown[] | null; error: unknown }) => void
            ) {
              const res = handlers.selectResult
                ? handlers.selectResult(table)
                : { data: [], error: null };
              return Promise.resolve(res).then(resolve);
            },
          };
          return chain;
        },
        async upsert(rows: unknown[]) {
          upserts.push({ table, rows });
          return handlers.upsertResult
            ? handlers.upsertResult(table, rows)
            : { error: null };
        },
        delete() {
          deletes.push(table);
          const chain = {
            eq() {
              return chain;
            },
            in() {
              return chain;
            },
            then(resolve: (val: { error: unknown }) => void) {
              const res = handlers.deleteResult
                ? handlers.deleteResult(table)
                : { error: null };
              return Promise.resolve(res).then(resolve);
            },
          };
          return chain;
        },
      };
    },
    channel() {
      const ch = {
        on(
          _event: string,
          opts: { table?: string },
          cb: (payload: Record<string, unknown>) => void
        ) {
          if (opts?.table) {
            realtimeTables.push(opts.table);
            realtimeListeners.push({ table: opts.table, callback: cb });
          }
          return ch;
        },
        subscribe(cb?: (status: string) => void) {
          cb?.('SUBSCRIBED');
          return ch;
        },
      };
      return ch;
    },
    async removeChannel() {
      return 'ok';
    },
  } as unknown as SupabaseClient;

  return {
    mockClient,
    touchedTables,
    upserts,
    deletes,
    realtimeTables,
    realtimeListeners,
  };
}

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

describe('storage & supabaseSync', () => {
  beforeEach(() => {
    ensureWorkingLocalStorage();
    localStorage.clear();
    setSupabaseClientOverride(null);
  });

  afterEach(() => {
    setSupabaseClientOverride(null);
    vi.restoreAllMocks();
  });

  it('keeps aiApiKeyLocalOnly strictly in ielts8:aiKeyLocal and strips it from state storage and JSON export', () => {
    const state = createDefaultAppState('paul');
    state.settings.aiProvider = 'openai';
    state.settings.aiModel = 'gpt-4o-mini';
    state.settings.aiApiKeyLocalOnly = 'sk-super-secret-token-999';
    state.progress['v001'] = makeWordProgress(2, '2026-12-07T08:00:00.000Z');

    saveLocalState(state);

    // Raw state key must NOT contain the secret or the aiApiKeyLocalOnly field name
    const rawStoredState = localStorage.getItem(stateStorageKey('paul')) ?? '';
    expect(rawStoredState).not.toContain('sk-super-secret-token-999');
    expect(rawStoredState).not.toContain('aiApiKeyLocalOnly');
    expect(localStorage.getItem(AI_KEY_STORAGE_KEY)).toBe(
      'sk-super-secret-token-999'
    );
    expect(loadLocalAiKey()).toBe('sk-super-secret-token-999');

    // loadLocalState re-hydrates aiApiKeyLocalOnly from ielts8:aiKeyLocal
    const reloaded = loadLocalState('paul');
    expect(reloaded.settings.aiApiKeyLocalOnly).toBe(
      'sk-super-secret-token-999'
    );
    expect(reloaded.progress['v001'].box).toBe(2);

    // JSON export strips the API key AND omits aiApiKeyLocalOnly completely
    const exported = exportStateJson(reloaded);
    expect(exported).not.toContain('sk-super-secret-token-999');
    expect(exported).not.toContain('aiApiKeyLocalOnly');
    const parsedExport = JSON.parse(exported);
    expect(parsedExport.settings).not.toHaveProperty('aiApiKeyLocalOnly');

    // Cloud pushFullState must never transmit settings or API keys
    const { mockClient, upserts, touchedTables } = createMockSupabaseClient({});
    return pushFullState('paul', reloaded, mockClient).then((res) => {
      expect(res.ok).toBe(true);
      expect(touchedTables).not.toContain('doses');
      expect(touchedTables.every((t) => t.startsWith('ielts8_'))).toBe(true);
      const serializedPayloads = JSON.stringify(upserts);
      expect(serializedPayloads).not.toContain('sk-super-secret-token-999');
    });
  });

  it('round-trips JSON export/import and rejects malformed backups with clear HK Chinese errors', () => {
    const state = createDefaultAppState('study1');
    state.progress['v010'] = makeWordProgress(3, '2026-12-07T09:00:00.000Z');
    state.dailyLogs['2026-12-07'] = {
      date: '2026-12-07',
      mode: 'daily10',
      cardsReviewed: 14,
      newWordsLearned: 4,
      correctCount: 12,
      totalAttempts: 14,
      durationSec: 540,
      updatedAt: '2026-12-07T09:10:00.000Z',
    };
    state.writings.push({
      id: 'w-1',
      date: '2026-12-07',
      topic: 'environment',
      promptTitle: 'Carbon tax efficacy',
      targetWordIds: ['v010'],
      usedWordIds: ['v010'],
      content: 'Stringent environmental policies mitigate carbon emissions.',
      wordCount: 7,
      createdAt: '2026-12-07T09:15:00.000Z',
      updatedAt: '2026-12-07T09:15:00.000Z',
    });
    state.checkins['2026-12'] = {
      quarter: '2026-12',
      vocabEstimate: 6200,
      unknownPer300: 14,
      listening: 7.0,
      reading: 7.5,
      writing: 6.5,
      speaking: 6.5,
      notes: 'Baseline Beta check-in',
      updatedAt: '2026-12-07T09:20:00.000Z',
    };
    state.starredIds = ['v010'];

    const json = exportStateJson(state);
    const imported = parseImportedStateJson(json);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.progress['v010'].box).toBe(3);
      expect(imported.state.dailyLogs['2026-12-07'].cardsReviewed).toBe(14);
      expect(imported.state.writings).toHaveLength(1);
      expect(imported.state.checkins['2026-12']?.reading).toBe(7.5);
      expect(imported.state.starredIds).toEqual(['v010']);
      expect(imported.state.settings.aiApiKeyLocalOnly).toBe('');
    }

    const badSyntax = parseImportedStateJson('{not valid json');
    expect(badSyntax.ok).toBe(false);
    if (!badSyntax.ok) expect(badSyntax.error).toContain('JSON');

    const unrelatedObj = parseImportedStateJson(JSON.stringify({ hello: 'world' }));
    expect(unrelatedObj.ok).toBe(false);
    if (!unrelatedObj.ok) expect(unrelatedObj.error).toContain('缺少必要欄位');
  });

  it('resolves mergeStates conflicts deterministically by updatedAt (LWW)', () => {
    const local: AppState = {
      ...createDefaultAppState('default'),
      progress: {
        v001: makeWordProgress(4, '2026-12-07T12:00:00.000Z'), // newer locally
        v002: makeWordProgress(1, '2026-12-07T08:00:00.000Z'), // older locally
        v003: makeWordProgress(2, '2026-12-07T10:00:00.000Z'), // local only
      },
      dailyLogs: {
        '2026-12-07': {
          date: '2026-12-07',
          mode: 'floor2',
          cardsReviewed: 3,
          newWordsLearned: 1,
          correctCount: 3,
          totalAttempts: 3,
          durationSec: 110,
          updatedAt: '2026-12-07T08:00:00.000Z',
        },
      },
      writings: [
        {
          id: 'w-shared',
          date: '2026-12-07',
          topic: 'technology',
          promptTitle: 'AI automation',
          targetWordIds: ['v001'],
          usedWordIds: ['v001'],
          content: 'Newer local draft',
          wordCount: 3,
          createdAt: '2026-12-07T08:00:00.000Z',
          updatedAt: '2026-12-07T15:00:00.000Z',
        },
      ],
      checkins: {
        '2026-12': {
          quarter: '2026-12',
          vocabEstimate: 6000,
          notes: 'Old local',
          updatedAt: '2026-12-07T08:00:00.000Z',
        },
      },
    };
    local.settings.aiApiKeyLocalOnly = 'keep-my-local-key';

    const remote = {
      progress: {
        v001: makeWordProgress(2, '2026-12-07T09:00:00.000Z'), // older remotely
        v002: makeWordProgress(3, '2026-12-07T13:00:00.000Z'), // newer remotely
        v004: makeWordProgress(1, '2026-12-07T11:00:00.000Z'), // remote only
      },
      dailyLogs: {
        '2026-12-07': {
          date: '2026-12-07',
          mode: 'daily10' as const,
          cardsReviewed: 15,
          newWordsLearned: 4,
          correctCount: 13,
          totalAttempts: 15,
          durationSec: 590,
          updatedAt: '2026-12-07T14:00:00.000Z',
        },
      },
      writings: [
        {
          id: 'w-shared',
          date: '2026-12-07',
          topic: 'technology' as const,
          promptTitle: 'AI automation',
          targetWordIds: ['v001'],
          usedWordIds: ['v001'],
          content: 'Older remote draft',
          wordCount: 3,
          createdAt: '2026-12-07T08:00:00.000Z',
          updatedAt: '2026-12-07T10:00:00.000Z',
        },
      ],
      checkins: {
        '2026-12': {
          quarter: '2026-12' as const,
          vocabEstimate: 6500,
          notes: 'Updated remotely',
          updatedAt: '2026-12-07T16:00:00.000Z',
        },
      },
    };

    const merged = mergeStates(local, remote);
    expect(merged.progress['v001'].box).toBe(4);
    expect(merged.progress['v002'].box).toBe(3);
    expect(merged.progress['v003'].box).toBe(2);
    expect(merged.progress['v004'].box).toBe(1);
    expect(merged.dailyLogs['2026-12-07'].mode).toBe('daily10');
    expect(merged.writings[0].content).toBe('Newer local draft');
    expect(merged.checkins['2026-12']?.vocabEstimate).toBe(6500);
    expect(merged.settings.aiApiKeyLocalOnly).toBe('keep-my-local-key');
  });

  it('degrades gracefully without throwing or calling console.error when Supabase tables are missing (PGRST205 / 404) or network fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const missingTableClient = createMockSupabaseClient({
      selectResult: () => ({
        data: null,
        error: {
          code: 'PGRST205',
          status: 404,
          message: "Could not find the table 'public.ielts8_progress' in the schema cache",
        },
      }),
    }).mockClient;

    const missingRes = await pullRemoteState('default', missingTableClient);
    expect(missingRes.ok).toBe(false);
    if (!missingRes.ok) {
      expect(missingRes.offline).toBe(true);
      expect(missingRes.missingSchema).toBe(true);
      expect(missingRes.error).toBe(MISSING_SCHEMA_STATUS_LABEL);
    }

    const networkFailClient = createMockSupabaseClient({
      selectResult: () => {
        throw new TypeError('Failed to fetch');
      },
    }).mockClient;

    const netRes = await pullRemoteState('default', networkFailClient);
    expect(netRes.ok).toBe(false);
    if (!netRes.ok) {
      expect(netRes.offline).toBe(true);
      expect(netRes.error).toBe(OFFLINE_STATUS_LABEL);
    }

    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('short-circuits subsequent push writes after missing-table 404 until explicit sync/pull/reset probes again', async () => {
    let tablesReady = false;
    const { mockClient, touchedTables } = createMockSupabaseClient({
      selectResult: () =>
        tablesReady
          ? { data: [], error: null }
          : {
              data: null,
              error: {
                code: 'PGRST205',
                status: 404,
                message: "Could not find the table 'public.ielts8_progress' in the schema cache",
              },
            },
      upsertResult: () =>
        tablesReady
          ? { error: null }
          : {
              error: {
                code: 'PGRST205',
                status: 404,
                message: "Could not find the table 'public.ielts8_progress' in the schema cache",
              },
            },
      deleteResult: () =>
        tablesReady
          ? { error: null }
          : {
              error: {
                code: '42P01',
                status: 404,
                message: 'relation "public.ielts8_progress" does not exist',
              },
            },
    });
    setSupabaseClientOverride(mockClient);

    expect(isRemoteSchemaUnavailable()).toBe(false);

    // 1. Initial pull hits missing schema -> trips remoteSchemaUnavailable flag
    const firstPull = await pullRemoteState('default', mockClient);
    expect(firstPull.ok).toBe(false);
    expect(isRemoteSchemaUnavailable()).toBe(true);
    const callsAfterInitialPull = touchedTables.length;
    expect(callsAfterInitialPull).toBe(5);

    // 2. Subsequent writes make ZERO network calls while remoteSchemaUnavailable is true
    const sampleProgress = makeWordProgress(1, '2026-12-07T10:00:00.000Z');
    const p1 = await pushWordProgress('default', 'v001', sampleProgress, mockClient);
    const p2 = await pushDailyLog(
      'default',
      {
        date: '2026-12-07',
        mode: 'floor2',
        cardsReviewed: 3,
        newWordsLearned: 1,
        correctCount: 3,
        totalAttempts: 3,
        durationSec: 120,
        updatedAt: '2026-12-07T10:00:00.000Z',
      },
      mockClient
    );
    const p3 = await pushWritingEntry(
      'default',
      {
        id: 'w-skip',
        date: '2026-12-07',
        topic: 'argument',
        promptTitle: 'Test',
        targetWordIds: ['v001'],
        usedWordIds: ['v001'],
        content: 'Mitigate harm.',
        wordCount: 2,
        createdAt: '2026-12-07T10:00:00.000Z',
        updatedAt: '2026-12-07T10:00:00.000Z',
      },
      mockClient
    );
    const p4 = await deleteWritingEntryRemote('default', 'w-skip', mockClient);
    const p5 = await pushCheckin(
      'default',
      {
        quarter: '2026-12',
        notes: 'Skip',
        updatedAt: '2026-12-07T10:00:00.000Z',
      },
      mockClient
    );
    const p6 = await pushFullState('default', createDefaultAppState('default'), mockClient);

    for (const res of [p1, p2, p3, p4, p5, p6]) {
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.offline).toBe(true);
        expect(res.missingSchema).toBe(true);
        expect(res.error).toBe(MISSING_SCHEMA_STATUS_LABEL);
      }
    }
    expect(touchedTables.length).toBe(callsAfterInitialPull);

    // 3. Explicit resetProfileRemote clears the flag and probes fresh
    const resetWhileMissing = await resetProfileRemote('default', mockClient);
    expect(resetWhileMissing.ok).toBe(false);
    expect(isRemoteSchemaUnavailable()).toBe(true);
    expect(touchedTables.length).toBe(callsAfterInitialPull + 5);

    // 4. Once tables exist in Supabase, explicit pullRemoteState (or syncNow) clears the flag and writes resume
    tablesReady = true;
    const recoveredPull = await pullRemoteState('default', mockClient);
    expect(recoveredPull.ok).toBe(true);
    expect(isRemoteSchemaUnavailable()).toBe(false);

    const resumedPush = await pushWordProgress('default', 'v001', sampleProgress, mockClient);
    expect(resumedPush.ok).toBe(true);
    clearRemoteSchemaUnavailable();
  });

  it('AppStoreProvider stops redundant 404 writes after startup and flushes pending writes once syncNow recovers', async () => {
    let tablesReady = false;
    const { mockClient, touchedTables, upserts } = createMockSupabaseClient({
      selectResult: () =>
        tablesReady
          ? { data: [], error: null }
          : {
              data: null,
              error: {
                code: 'PGRST205',
                status: 404,
                message: "Could not find the table 'public.ielts8_progress' in the schema cache",
              },
            },
      upsertResult: () => (tablesReady ? { error: null } : { error: { code: 'PGRST205', status: 404 } }),
    });
    setSupabaseClientOverride(mockClient);

    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(AppStoreProvider, null, children);
    const { result } = renderHook(() => useAppStore(), { wrapper });

    await waitFor(() => {
      expect(result.current.syncStatus.state).toBe('offline');
    });
    const callsAfterMount = touchedTables.length;
    expect(callsAfterMount).toBe(5);

    // Perform multiple offline mutations — should emit ZERO additional Supabase calls
    act(() => {
      result.current.recordWordReview(
        'v001',
        makeWordProgress(1, '2026-12-07T11:00:00.000Z')
      );
      result.current.recordSessionComplete(
        {
          mode: 'floor2',
          cardsReviewed: 3,
          newWordsLearned: 1,
          correctCount: 3,
          totalAttempts: 3,
          durationSec: 110,
        },
        '2026-12-07'
      );
      result.current.saveCheckin({
        quarter: '2026-12',
        vocabEstimate: 6100,
        notes: 'Offline note',
        updatedAt: '2026-12-07T11:05:00.000Z',
      });
    });

    expect(touchedTables.length).toBe(callsAfterMount);
    expect(result.current.syncStatus.pendingCount).toBe(3);

    // User executes supabase-schema.sql and clicks "立即同步" (syncNow)
    tablesReady = true;
    let synced = false;
    await act(async () => {
      synced = await result.current.syncNow();
    });
    expect(synced).toBe(true);
    expect(result.current.syncStatus.state).toBe('synced');
    expect(result.current.syncStatus.pendingCount).toBe(0);
    expect(upserts.some((u) => u.table === 'ielts8_progress')).toBe(true);
    expect(upserts.some((u) => u.table === 'ielts8_daily_logs')).toBe(true);
    expect(upserts.some((u) => u.table === 'ielts8_checkins')).toBe(true);
  });

  it('resetProfileRemote deletes ONLY the 5 ielts8_* tables and clearLocalProfile removes local keys', async () => {
    const state = createDefaultAppState('reset-me');
    state.progress['v001'] = makeWordProgress(1, '2026-12-07T08:00:00.000Z');
    saveLocalState(state);
    expect(localStorage.getItem(stateStorageKey('reset-me'))).not.toBeNull();

    const { mockClient, deletes } = createMockSupabaseClient({});
    const res = await resetProfileRemote('reset-me', mockClient);
    expect(res.ok).toBe(true);
    expect(deletes.sort()).toEqual([
      'ielts8_checkins',
      'ielts8_daily_logs',
      'ielts8_harvested_words',
      'ielts8_progress',
      'ielts8_writing',
    ]);

    clearLocalProfile('reset-me');
    expect(localStorage.getItem(stateStorageKey('reset-me'))).toBeNull();
  });

  it('AppStoreProvider supports offline-first mutations, floor2->daily10 upgrade, and clean profile reset', async () => {
    const { mockClient } = createMockSupabaseClient({
      selectResult: () => ({
        data: null,
        error: {
          code: 'PGRST205',
          status: 404,
          message: 'relation does not exist',
        },
      }),
      upsertResult: () => ({
        error: {
          code: 'PGRST205',
          status: 404,
          message: 'relation does not exist',
        },
      }),
      deleteResult: () => ({
        error: {
          code: 'PGRST205',
          status: 404,
          message: 'relation does not exist',
        },
      }),
    });
    setSupabaseClientOverride(mockClient);

    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(AppStoreProvider, null, children);
    const { result } = renderHook(() => useAppStore(), { wrapper });

    await waitFor(() => {
      expect(result.current.hydrated).toBe(true);
      expect(result.current.syncStatus.state).toBe('offline');
    });
    expect(result.current.syncStatus.label).toBe(MISSING_SCHEMA_STATUS_LABEL);

    // Record word progress + two same-day sessions (floor2 then daily10) + writing + checkin
    act(() => {
      result.current.recordWordReview(
        'v001',
        makeWordProgress(1, '2026-12-07T09:00:00.000Z')
      );
      result.current.recordSessionComplete(
        {
          mode: 'floor2',
          cardsReviewed: 3,
          newWordsLearned: 1,
          correctCount: 3,
          totalAttempts: 3,
          durationSec: 115,
        },
        '2026-12-07'
      );
      result.current.recordSessionComplete(
        {
          mode: 'daily10',
          cardsReviewed: 12,
          newWordsLearned: 3,
          correctCount: 10,
          totalAttempts: 12,
          durationSec: 480,
        },
        '2026-12-07'
      );
      result.current.saveWriting({
        id: 'w-store-1',
        date: '2026-12-07',
        topic: 'argument',
        promptTitle: 'Sample prompt',
        targetWordIds: ['v001'],
        usedWordIds: ['v001'],
        content: 'Pragmatic reforms mitigate harm.',
        wordCount: 4,
        createdAt: '2026-12-07T09:10:00.000Z',
        updatedAt: '2026-12-07T09:10:00.000Z',
      });
      result.current.saveCheckin({
        quarter: '2026-12',
        vocabEstimate: 6400,
        notes: 'Initial check-in',
        updatedAt: '2026-12-07T09:12:00.000Z',
      });
      result.current.toggleStarred('v001');
      result.current.updateSettings({
        aiProvider: 'openai',
        aiApiKeyLocalOnly: 'sk-local-only-keep',
      });
    });

    expect(result.current.state.progress['v001'].box).toBe(1);
    expect(result.current.state.dailyLogs['2026-12-07'].mode).toBe('daily10');
    expect(result.current.state.dailyLogs['2026-12-07'].cardsReviewed).toBe(15);
    expect(result.current.state.dailyLogs['2026-12-07'].newWordsLearned).toBe(4);
    expect(result.current.state.writings).toHaveLength(1);
    expect(result.current.state.checkins['2026-12']?.vocabEstimate).toBe(6400);
    expect(result.current.state.starredIds).toEqual(['v001']);

    // Export strips local-only key; deleteWriting removes writing
    const exported = result.current.exportJson();
    expect(exported).not.toContain('sk-local-only-keep');
    act(() => {
      result.current.deleteWriting('w-store-1');
    });
    expect(result.current.state.writings).toHaveLength(0);

    // Import restores backup while keeping local-only API key safe
    let importRes: ReturnType<typeof result.current.importJson> | undefined;
    act(() => {
      importRes = result.current.importJson(exported);
    });
    expect(importRes?.ok).toBe(true);
    expect(result.current.state.writings).toHaveLength(1);
    expect(result.current.state.settings.aiApiKeyLocalOnly).toBe(
      'sk-local-only-keep'
    );

    // Switch profile validates invalid input and isolates profiles cleanly
    let badSwitch: Awaited<ReturnType<typeof result.current.switchProfile>> | undefined;
    await act(async () => {
      badSwitch = await result.current.switchProfile('   !!!   ');
    });
    expect(badSwitch?.ok).toBe(false);

    await act(async () => {
      const sw = await result.current.switchProfile('ipad-study');
      expect(sw.ok).toBe(true);
      expect(sw.profileId).toBe('ipad-study');
    });
    expect(result.current.state.settings.profileId).toBe('ipad-study');
    expect(result.current.state.progress).toEqual({});

    await act(async () => {
      await result.current.switchProfile('default');
    });
    expect(result.current.state.progress['v001'].box).toBe(1);

    // Reset active profile works cleanly even while offline / tables missing
    let resetResult: Awaited<ReturnType<typeof result.current.resetActiveProfile>> | undefined;
    await act(async () => {
      resetResult = await result.current.resetActiveProfile();
    });
    expect(resetResult?.ok).toBe(true);
    expect(resetResult?.offline).toBe(true);
    expect(result.current.state.progress).toEqual({});
    expect(result.current.state.dailyLogs).toEqual({});
    expect(result.current.state.writings).toEqual([]);
    expect(result.current.state.checkins).toEqual({});
    expect(result.current.state.starredIds).toEqual([]);
    expect(result.current.state.settings.aiApiKeyLocalOnly).toBe(
      'sk-local-only-keep'
    );
  });

  it('hydrates remote snake_case rows from Supabase, flushes offline pending changes, and syncs cleanly', async () => {
    // Seed an offline pending mutation in localStorage before mounting AppStoreProvider
    const offlineState = createDefaultAppState('sync-user');
    offlineState.progress['v005'] = makeWordProgress(2, '2026-12-07T12:00:00.000Z');
    saveLocalState(offlineState);
    localStorage.setItem('ielts8:activeProfile', 'sync-user');
    localStorage.setItem(
      'ielts8:pending:sync-user',
      JSON.stringify({
        progressIds: ['v005'],
        dailyLogDates: [],
        writingIds: [],
        deletedWritingIds: [],
        checkinQuarters: [],
      })
    );

    const { mockClient, upserts } = createMockSupabaseClient({
      selectResult: (table) => {
        if (table === 'ielts8_progress') {
          return {
            data: [
              {
                profile_id: 'sync-user',
                word_id: 'v009',
                box: 5,
                next_review_at: '2026-12-28T08:00:00.000Z',
                last_reviewed_at: '2026-12-07T08:00:00.000Z',
                attempts: 6,
                correct_count: 6,
                wrong_count: 0,
                streak: 6,
                learned_date: '2026-11-15',
                updated_at: '2026-12-07T08:00:00.000Z',
              },
            ],
            error: null,
          };
        }
        if (table === 'ielts8_daily_logs') {
          return {
            data: [
              {
                profile_id: 'sync-user',
                log_date: '2026-12-06',
                mode: 'daily10',
                cards_reviewed: 12,
                new_words_learned: 4,
                correct_count: 11,
                total_attempts: 12,
                duration_sec: 540,
                updated_at: '2026-12-06T21:00:00.000Z',
              },
            ],
            error: null,
          };
        }
        if (table === 'ielts8_writing') {
          return {
            data: [
              {
                id: 'w-remote-1',
                profile_id: 'sync-user',
                entry_date: '2026-12-06',
                topic: 'education',
                prompt_title: 'University tuition',
                target_word_ids: ['v009'],
                used_word_ids: ['v009'],
                content: 'Subsidies alleviate financial barriers.',
                word_count: 4,
                ai_feedback: 'Band 8.0 clear phrasing.',
                created_at: '2026-12-06T21:10:00.000Z',
                updated_at: '2026-12-06T21:15:00.000Z',
              },
            ],
            error: null,
          };
        }
        if (table === 'ielts8_checkins') {
          return {
            data: [
              {
                profile_id: 'sync-user',
                quarter: '2026-12',
                vocab_estimate: 6800,
                unknown_per_300: 11,
                listening: 7.5,
                reading: 8.0,
                writing: 7.0,
                speaking: 7.0,
                notes: 'Steady progress',
                updated_at: '2026-12-06T21:20:00.000Z',
              },
            ],
            error: null,
          };
        }
        return { data: [], error: null };
      },
    });
    setSupabaseClientOverride(mockClient);

    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(AppStoreProvider, null, children);
    const { result } = renderHook(() => useAppStore(), { wrapper });

    await waitFor(() => {
      expect(result.current.syncStatus.state).toBe('synced');
    });

    expect(result.current.syncStatus.label).toBe('已同步');
    expect(result.current.syncStatus.pendingCount).toBe(0);
    // Remote items merged into state
    expect(result.current.state.progress['v009']?.box).toBe(5);
    expect(result.current.state.progress['v005']?.box).toBe(2);
    expect(result.current.state.dailyLogs['2026-12-06']?.mode).toBe('daily10');
    expect(result.current.state.writings[0]?.aiFeedback).toBe(
      'Band 8.0 clear phrasing.'
    );
    expect(result.current.state.checkins['2026-12']?.reading).toBe(8.0);
    // Pending v005 pushed up to Supabase
    expect(
      upserts.some(
        (u) =>
          u.table === 'ielts8_progress' &&
          JSON.stringify(u.rows).includes('v005')
      )
    ).toBe(true);

    // Online reset clears both remote and local cleanly
    let onlineReset:
      | Awaited<ReturnType<typeof result.current.resetActiveProfile>>
      | undefined;
    await act(async () => {
      onlineReset = await result.current.resetActiveProfile();
    });
    expect(onlineReset?.ok).toBe(true);
    expect(onlineReset?.cloudCleared).toBe(true);
    expect(result.current.syncStatus.state).toBe('synced');
    expect(result.current.state.progress).toEqual({});
  });

  it('merges same-day dailyLogs monotonically without downgrading daily10 to floor2', () => {
    const merged = mergeDailyLog(
      {
        date: '2026-12-07',
        mode: 'daily10',
        cardsReviewed: 14,
        newWordsLearned: 4,
        correctCount: 12,
        totalAttempts: 14,
        durationSec: 520,
        updatedAt: '2026-12-07T08:00:00.000Z',
      },
      {
        date: '2026-12-07',
        mode: 'floor2',
        cardsReviewed: 3,
        newWordsLearned: 1,
        correctCount: 3,
        totalAttempts: 3,
        durationSec: 110,
        updatedAt: '2026-12-07T18:00:00.000Z',
      }
    );

    expect(merged).toBeDefined();
    expect(merged?.mode).toBe('daily10');
    expect(merged?.cardsReviewed).toBe(14);
    expect(merged?.newWordsLearned).toBe(4);
    expect(merged?.correctCount).toBe(12);
    expect(merged?.totalAttempts).toBe(14);
    expect(merged?.durationSec).toBe(520);
    expect(merged?.updatedAt).toBe('2026-12-07T18:00:00.000Z');
  });

  it('prunes remotely deleted writings on syncNow when hadCloud is true while preserving pending local writings', async () => {
    const seed = createDefaultAppState('prune-user');
    seed.writings = [
      {
        id: 'w-deleted-remotely',
        date: '2026-12-07',
        topic: 'environment',
        promptTitle: 'Deleted on laptop',
        targetWordIds: ['v001'],
        usedWordIds: ['v001'],
        content: 'Old synced essay deleted remotely.',
        wordCount: 5,
        createdAt: '2026-12-07T08:00:00.000Z',
        updatedAt: '2026-12-07T08:00:00.000Z',
      },
      {
        id: 'w-pending-local',
        date: '2026-12-07',
        topic: 'technology',
        promptTitle: 'Offline phone draft',
        targetWordIds: ['v002'],
        usedWordIds: ['v002'],
        content: 'Unsynced offline draft.',
        wordCount: 3,
        createdAt: '2026-12-07T09:00:00.000Z',
        updatedAt: '2026-12-07T09:00:00.000Z',
      },
    ];
    saveLocalState(seed);
    localStorage.setItem('ielts8:activeProfile', 'prune-user');
    setHadCloudSync('prune-user', true);
    localStorage.setItem(
      'ielts8:pending:prune-user',
      JSON.stringify({
        progressIds: [],
        dailyLogDates: [],
        writingIds: ['w-pending-local'],
        deletedWritingIds: [],
        checkinQuarters: [],
      })
    );

    const { mockClient, upserts } = createMockSupabaseClient({
      selectResult: (table) => {
        if (table === 'ielts8_writing') {
          return {
            data: [
              {
                id: 'w-remote-kept',
                profile_id: 'prune-user',
                entry_date: '2026-12-06',
                topic: 'education',
                prompt_title: 'Kept remote',
                target_word_ids: ['v003'],
                used_word_ids: ['v003'],
                content: 'Remote entry.',
                word_count: 2,
                ai_feedback: null,
                created_at: '2026-12-06T10:00:00.000Z',
                updated_at: '2026-12-06T10:00:00.000Z',
              },
            ],
            error: null,
          };
        }
        return { data: [], error: null };
      },
    });
    setSupabaseClientOverride(mockClient);

    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(AppStoreProvider, null, children);
    const { result } = renderHook(() => useAppStore(), { wrapper });

    await waitFor(() => {
      expect(result.current.syncStatus.state).toBe('synced');
    });

    const ids = result.current.state.writings.map((w) => w.id).sort();
    expect(ids).toEqual(['w-pending-local', 'w-remote-kept']);
    expect(
      upserts.some(
        (u) =>
          u.table === 'ielts8_writing' &&
          JSON.stringify(u.rows).includes('w-pending-local')
      )
    ).toBe(true);
  });

  it('importJson clears stale remote rows before pushing restored backup, syncs ielts8_theme, and resetActiveProfile supports clearAiKey', async () => {
    const profileB = createDefaultAppState('theme-b');
    profileB.settings.theme = 'light';
    profileB.settings.aiApiKeyLocalOnly = 'sk-keep-or-clear-777';
    saveLocalState(profileB);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    const profileA = createDefaultAppState('theme-a');
    profileA.settings.theme = 'dark';
    profileA.settings.aiApiKeyLocalOnly = 'sk-keep-or-clear-777';
    saveLocalState(profileA);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    localStorage.setItem('ielts8:activeProfile', 'theme-a');

    const opOrder: string[] = [];
    const { mockClient } = createMockSupabaseClient({
      deleteResult: (table) => {
        opOrder.push(`delete:${table}`);
        return { error: null };
      },
      upsertResult: (table) => {
        opOrder.push(`upsert:${table}`);
        return { error: null };
      },
    });
    setSupabaseClientOverride(mockClient);

    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(AppStoreProvider, null, children);
    const { result } = renderHook(() => useAppStore(), { wrapper });

    await waitFor(() => {
      expect(result.current.syncStatus.state).toBe('synced');
    });
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    // Switching profile syncs ielts8_theme to the new profile's theme
    await act(async () => {
      await result.current.switchProfile('theme-b');
    });
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    // Importing a backup clears remote tables before upserting restored state and syncs theme
    const backup = createDefaultAppState('backup-src');
    backup.settings.theme = 'dark';
    backup.progress['v012'] = makeWordProgress(3, '2026-12-07T10:00:00.000Z');
    const rawBackup = exportStateJson(backup);
    opOrder.length = 0;

    act(() => {
      const res = result.current.importJson(rawBackup);
      expect(res.ok).toBe(true);
    });
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await waitFor(() => {
      expect(opOrder).toContain('upsert:ielts8_progress');
    });
    const lastDeleteIdx = opOrder.lastIndexOf('delete:ielts8_checkins');
    const firstUpsertIdx = opOrder.indexOf('upsert:ielts8_progress');
    expect(lastDeleteIdx).toBeGreaterThanOrEqual(0);
    expect(firstUpsertIdx).toBeGreaterThan(lastDeleteIdx);

    // resetActiveProfile({ clearAiKey: true }) wipes local AI key too
    expect(localStorage.getItem(AI_KEY_STORAGE_KEY)).toBe('sk-keep-or-clear-777');
    await act(async () => {
      const resetRes = await result.current.resetActiveProfile({
        clearAiKey: true,
      });
      expect(resetRes.ok).toBe(true);
    });
    expect(localStorage.getItem(AI_KEY_STORAGE_KEY)).toBeNull();
    expect(result.current.state.settings.aiApiKeyLocalOnly).toBe('');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
  });

  it('normalizes harvest lemmas, keeps legacy storage/queue/backup backward-compatible, and strictly sanitizes harvestedWords', () => {
    expect(normalizeHarvestLemma('  Wetlands,  ')).toBe('wetlands');
    expect(normalizeHarvestLemma("  'Well-Being'. ")).toBe('well-being');
    expect(normalizeHarvestLemma('  Don’t!  ')).toBe("don't");
    expect(normalizeHarvestLemma('(state-of-the-art)?')).toBe('state-of-the-art');
    expect(normalizeHarvestLemma('   ---   ')).toBe('');
    expect(normalizeHarvestLemma('12345')).toBe('');
    expect(normalizeHarvestLemma('')).toBe('');

    // Legacy localStorage state without harvestedWords loads cleanly as {}
    localStorage.setItem(
      stateStorageKey('legacy-user'),
      JSON.stringify({
        progress: {},
        dailyLogs: {},
        writings: [],
        checkins: {},
        settings: { profileId: 'legacy-user', theme: 'light' },
      })
    );
    const loadedLegacy = loadLocalState('legacy-user');
    expect(loadedLegacy.harvestedWords).toEqual({});

    // Legacy pending queue without harvestedLemmas loads cleanly as []
    localStorage.setItem(
      pendingSyncStorageKey('legacy-user'),
      JSON.stringify({
        progressIds: ['v001'],
        dailyLogDates: [],
        writingIds: [],
        deletedWritingIds: [],
        checkinQuarters: [],
      })
    );
    const legacyQueue = loadPendingSyncQueue('legacy-user');
    expect(legacyQueue.progressIds).toEqual(['v001']);
    expect(legacyQueue.harvestedLemmas).toEqual([]);

    // savePendingSyncQueue persists when only harvestedLemmas is non-empty and clears when empty
    const onlyHarvestedQueue = {
      ...createEmptyPendingQueue(),
      harvestedLemmas: ['wetland'],
    };
    savePendingSyncQueue('legacy-user', onlyHarvestedQueue);
    expect(loadPendingSyncQueue('legacy-user').harvestedLemmas).toEqual(['wetland']);
    savePendingSyncQueue('legacy-user', createEmptyPendingQueue());
    expect(localStorage.getItem(pendingSyncStorageKey('legacy-user'))).toBeNull();

    // Backup round-trip preserves harvestedWords; legacy backup without harvestedWords imports seamlessly
    const state = createDefaultAppState('harvest-backup');
    state.harvestedWords = {
      wetland: {
        lemma: 'wetland',
        surfaceWord: 'wetlands',
        sourceSentence: 'Coastal wetlands absorb storm surges.',
        sourceWordId: 'v012',
        status: 'pending',
        createdAt: '2026-12-14T08:00:00.000Z',
        updatedAt: '2026-12-14T08:00:00.000Z',
      },
    };
    const exported = exportStateJson(state);
    const parsedRoundTrip = parseImportedStateJson(exported);
    expect(parsedRoundTrip.ok).toBe(true);
    if (parsedRoundTrip.ok) {
      expect(parsedRoundTrip.state.harvestedWords?.wetland?.surfaceWord).toBe('wetlands');
      expect(parsedRoundTrip.state.harvestedWords?.wetland?.sourceWordId).toBe('v012');
    }

    const legacyBackupObj = JSON.parse(exported);
    delete legacyBackupObj.harvestedWords;
    const parsedLegacyBackup = parseImportedStateJson(JSON.stringify(legacyBackupObj));
    expect(parsedLegacyBackup.ok).toBe(true);
    if (parsedLegacyBackup.ok) {
      expect(parsedLegacyBackup.state.harvestedWords).toEqual({});
    }

    // Malformed harvestedWords is rejected strictly
    const badBackupObj = JSON.parse(exported);
    badBackupObj.harvestedWords = {
      wetland: {
        lemma: 'wetland',
        surfaceWord: 'wetlands',
        sourceSentence: 'bad status',
        status: 'unknown-status',
        createdAt: '2026-12-14T08:00:00.000Z',
        updatedAt: '2026-12-14T08:00:00.000Z',
      },
    };
    const rejected = parseImportedStateJson(JSON.stringify(badBackupObj));
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) expect(rejected.error).toContain('自收生詞');
  });

  it('merges harvestedWords deterministically by updatedAt (LWW) across local and remote', () => {
    const local = createDefaultAppState('default');
    local.harvestedWords = {
      wetland: {
        lemma: 'wetland',
        surfaceWord: 'wetlands',
        sourceSentence: 'Coastal wetlands buffer storms.',
        status: 'dismissed', // newer locally -> prevents resurrection
        createdAt: '2026-12-14T08:00:00.000Z',
        updatedAt: '2026-12-14T12:00:00.000Z',
      },
      sterile: {
        lemma: 'sterile',
        surfaceWord: 'sterile',
        sourceSentence: 'A sterile debate.',
        status: 'pending', // older locally
        createdAt: '2026-12-14T08:00:00.000Z',
        updatedAt: '2026-12-14T09:00:00.000Z',
      },
      surge: {
        lemma: 'surge',
        surfaceWord: 'surges',
        sourceSentence: 'Storm surges threaten cities.',
        status: 'pending', // local only
        createdAt: '2026-12-14T08:00:00.000Z',
        updatedAt: '2026-12-14T08:00:00.000Z',
      },
    };

    const remote = {
      progress: {},
      dailyLogs: {},
      writings: [],
      checkins: {},
      harvestedWords: {
        wetland: {
          lemma: 'wetland',
          surfaceWord: 'wetlands',
          sourceSentence: 'Coastal wetlands buffer storms.',
          status: 'pending' as const, // older remotely
          createdAt: '2026-12-14T08:00:00.000Z',
          updatedAt: '2026-12-14T10:00:00.000Z',
        },
        sterile: {
          lemma: 'sterile',
          surfaceWord: 'sterile',
          sourceSentence: 'A sterile debate.',
          status: 'published' as const, // newer remotely
          publishedWordId: 'h001',
          createdAt: '2026-12-14T08:00:00.000Z',
          updatedAt: '2026-12-14T20:00:00.000Z',
        },
        convert: {
          lemma: 'convert',
          surfaceWord: 'converted',
          sourceSentence: 'Converted warehouses into lofts.',
          status: 'pending' as const, // remote only
          createdAt: '2026-12-14T11:00:00.000Z',
          updatedAt: '2026-12-14T11:00:00.000Z',
        },
      },
    };

    const merged = mergeStates(local, remote);
    expect(merged.harvestedWords?.wetland?.status).toBe('dismissed');
    expect(merged.harvestedWords?.sterile?.status).toBe('published');
    expect(merged.harvestedWords?.sterile?.publishedWordId).toBe('h001');
    expect(merged.harvestedWords?.surge?.status).toBe('pending');
    expect(merged.harvestedWords?.convert?.surfaceWord).toBe('converted');
  });

  it('isolates missing ielts8_harvested_words (404 / PGRST205 / 42P01) so the 4 core tables keep syncing cleanly', async () => {
    let harvestedReady = false;
    const missingHarvestedErr = {
      code: 'PGRST205',
      status: 404,
      message: "Could not find the table 'public.ielts8_harvested_words' in the schema cache",
    };

    const { mockClient, touchedTables, upserts, realtimeTables } =
      createMockSupabaseClient({
        selectResult: (table) => {
          if (table === 'ielts8_harvested_words' && !harvestedReady) {
            return { data: null, error: missingHarvestedErr };
          }
          if (table === 'ielts8_progress') {
            return {
              data: [
                {
                  profile_id: 'default',
                  word_id: 'v001',
                  box: 3,
                  next_review_at: '2026-12-20T08:00:00.000Z',
                  last_reviewed_at: '2026-12-13T08:00:00.000Z',
                  attempts: 4,
                  correct_count: 4,
                  wrong_count: 0,
                  streak: 4,
                  learned_date: '2026-12-07',
                  updated_at: '2026-12-13T08:00:00.000Z',
                },
              ],
              error: null,
            };
          }
          if (table === 'ielts8_harvested_words' && harvestedReady) {
            return {
              data: [
                {
                  profile_id: 'default',
                  lemma: 'wetland',
                  surface_word: 'wetlands',
                  source_sentence: 'Coastal wetlands absorb surges.',
                  source_word_id: 'v001',
                  status: 'published',
                  published_word_id: 'h001',
                  created_at: '2026-12-14T08:00:00.000Z',
                  updated_at: '2026-12-14T20:00:00.000Z',
                },
              ],
              error: null,
            };
          }
          return { data: [], error: null };
        },
        upsertResult: (table) => {
          if (table === 'ielts8_harvested_words' && !harvestedReady) {
            return { error: missingHarvestedErr };
          }
          return { error: null };
        },
        deleteResult: (table) => {
          if (table === 'ielts8_harvested_words' && !harvestedReady) {
            return {
              error: {
                code: '42P01',
                status: 404,
                message: 'relation "public.ielts8_harvested_words" does not exist',
              },
            };
          }
          return { error: null };
        },
      });

    // 1. pullRemoteState succeeds with core data + empty harvestedWords, without setting remoteSchemaUnavailable
    const pullRes = await pullRemoteState('default', mockClient);
    expect(pullRes.ok).toBe(true);
    if (pullRes.ok) {
      expect(pullRes.data.progress['v001']?.box).toBe(3);
      expect(pullRes.data.harvestedWords).toEqual({});
    }
    expect(isRemoteSchemaUnavailable()).toBe(false);
    expect(isHarvestedTableUnavailable()).toBe(true);

    // 2. Core writes still work normally; harvested writes short-circuit with zero network calls
    const corePush = await pushWordProgress(
      'default',
      'v002',
      makeWordProgress(1, '2026-12-14T09:00:00.000Z'),
      mockClient
    );
    expect(corePush.ok).toBe(true);
    expect(isRemoteSchemaUnavailable()).toBe(false);

    const callsBeforeHarvestShortCircuit = touchedTables.length;
    const sampleWord: HarvestedWord = {
      lemma: 'sterile',
      surfaceWord: 'sterile',
      sourceSentence: 'Sterile concrete plazas.',
      status: 'pending',
      createdAt: '2026-12-14T09:00:00.000Z',
      updatedAt: '2026-12-14T09:00:00.000Z',
    };
    const hPush = await pushHarvestedWord('default', sampleWord, mockClient);
    const hDel = await deleteHarvestedWordRemote('default', 'sterile', mockClient);
    expect(hPush.ok).toBe(false);
    expect(hDel.ok).toBe(false);
    if (!hPush.ok) expect(hPush.missingSchema).toBe(true);
    expect(touchedTables.length).toBe(callsBeforeHarvestShortCircuit);
    expect(isRemoteSchemaUnavailable()).toBe(false);

    // 3. pushFullState & resetProfileRemote both tolerate missing 5th table and return ok: true
    const fullState = createDefaultAppState('default');
    fullState.progress['v003'] = makeWordProgress(2, '2026-12-14T09:10:00.000Z');
    fullState.harvestedWords = { sterile: sampleWord };
    const fullPushRes = await pushFullState('default', fullState, mockClient);
    expect(fullPushRes.ok).toBe(true);
    expect(isRemoteSchemaUnavailable()).toBe(false);
    expect(upserts.some((u) => u.table === 'ielts8_progress')).toBe(true);

    const resetRes = await resetProfileRemote('default', mockClient);
    expect(resetRes.ok).toBe(true);
    expect(isRemoteSchemaUnavailable()).toBe(false);
    expect(isHarvestedTableUnavailable()).toBe(true);

    // 4. Realtime skips ielts8_harvested_words while keeping all 4 core tables active
    const unsubBefore = subscribeProfileRealtime('default', {}, mockClient);
    expect(realtimeTables.sort()).toEqual([
      'ielts8_checkins',
      'ielts8_daily_logs',
      'ielts8_progress',
      'ielts8_writing',
    ]);
    unsubBefore();

    // 5. Once table is created, pullRemoteState recovers and harvested writes/realtime resume
    harvestedReady = true;
    realtimeTables.length = 0;
    const recoveredPull = await pullRemoteState('default', mockClient);
    expect(recoveredPull.ok).toBe(true);
    expect(isHarvestedTableUnavailable()).toBe(false);
    if (recoveredPull.ok) {
      expect(recoveredPull.data.harvestedWords?.wetland?.publishedWordId).toBe('h001');
    }

    const pushAfterReady = await pushHarvestedWord('default', sampleWord, mockClient);
    expect(pushAfterReady.ok).toBe(true);
    const delAfterReady = await deleteHarvestedWordRemote('default', 'sterile', mockClient);
    expect(delAfterReady.ok).toBe(true);

    const unsubAfter = subscribeProfileRealtime('default', {}, mockClient);
    expect(realtimeTables.sort()).toEqual([
      'ielts8_checkins',
      'ielts8_daily_logs',
      'ielts8_harvested_words',
      'ielts8_progress',
      'ielts8_writing',
    ]);
    unsubAfter();
    clearHarvestedTableUnavailable();
  });

  it('AppStoreProvider supports harvestWord, dismissHarvestedWord, requeueCoreWord, missing-table queue auto-flush, and Realtime updates', async () => {
    let harvestedReady = false;
    const missingHarvestedErr = {
      code: 'PGRST205',
      status: 404,
      message: "Could not find the table 'public.ielts8_harvested_words' in the schema cache",
    };

    const { mockClient, touchedTables, upserts, realtimeTables, realtimeListeners } =
      createMockSupabaseClient({
        selectResult: (table) => {
          if (table === 'ielts8_harvested_words' && !harvestedReady) {
            return { data: null, error: missingHarvestedErr };
          }
          return { data: [], error: null };
        },
        upsertResult: (table) => {
          if (table === 'ielts8_harvested_words' && !harvestedReady) {
            return { error: missingHarvestedErr };
          }
          return { error: null };
        },
      });
    setSupabaseClientOverride(mockClient);

    // Seed an existing learned core word to test requeueCoreWord preservation
    const seeded = createDefaultAppState('default');
    seeded.progress['v001'] = makeWordProgress(4, '2026-12-10T08:00:00.000Z', {
      attempts: 7,
      correctCount: 6,
      wrongCount: 1,
      streak: 5,
      learnedDate: '2026-12-01',
      lastReviewedAt: '2026-12-10T08:00:00.000Z',
    });
    saveLocalState(seeded);

    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(AppStoreProvider, null, children);
    const { result } = renderHook(() => useAppStore(), { wrapper });

    await waitFor(() => {
      expect(result.current.hydrated).toBe(true);
      expect(result.current.syncStatus.state).toBe('synced');
    });
    expect(isRemoteSchemaUnavailable()).toBe(false);
    expect(isHarvestedTableUnavailable()).toBe(true);
    expect(realtimeTables).not.toContain('ielts8_harvested_words');

    // 1. harvestWord rejects empty/invalid lemmas, normalizes valid ones, preserves createdAt on re-harvest,
    //    and queues safely without breaking global syncStatus when 5th table is missing
    const callsBeforeHarvest = touchedTables.length;
    let firstHarvest: HarvestedWord | null = null;
    let invalidHarvest: HarvestedWord | null = null;
    act(() => {
      invalidHarvest = result.current.harvestWord({
        lemma: '   ---123---  ',
        surfaceWord: '123',
        sourceSentence: 'No word here.',
      });
      firstHarvest = result.current.harvestWord({
        lemma: '  Wetlands! ',
        surfaceWord: 'wetlands',
        sourceSentence: 'Coastal wetlands absorb storm surges.',
        sourceWordId: 'v001',
      });
    });

    expect(invalidHarvest).toBeNull();
    expect(firstHarvest).not.toBeNull();
    expect(firstHarvest!.lemma).toBe('wetlands');
    expect(firstHarvest!.status).toBe('pending');
    expect(result.current.state.harvestedWords?.wetlands?.sourceWordId).toBe('v001');
    expect(result.current.syncStatus.state).toBe('synced');
    expect(result.current.syncStatus.pendingCount).toBe(1);
    expect(touchedTables.length).toBe(callsBeforeHarvest);
    expect(loadPendingSyncQueue('default').harvestedLemmas).toEqual(['wetlands']);

    // Re-harvesting preserves createdAt and refreshes sentence
    const originalCreatedAt = firstHarvest!.createdAt;
    let secondHarvest: HarvestedWord | null = null;
    act(() => {
      result.current.dismissHarvestedWord('wetlands');
    });
    expect(result.current.state.harvestedWords?.wetlands?.status).toBe('dismissed');

    act(() => {
      secondHarvest = result.current.harvestWord({
        lemma: 'WETLANDS',
        surfaceWord: 'Wetlands',
        sourceSentence: 'Restoring wetlands mitigates flood risk.',
      });
    });
    expect(secondHarvest!.createdAt).toBe(originalCreatedAt);
    expect(secondHarvest!.status).toBe('pending');
    expect(secondHarvest!.sourceSentence).toBe('Restoring wetlands mitigates flood risk.');

    // Harvest a second word and dismiss it (LWW tombstone)
    act(() => {
      result.current.harvestWord({
        lemma: 'sterile',
        surfaceWord: 'sterile',
        sourceSentence: 'Sterile urban districts lack warmth.',
      });
      result.current.dismissHarvestedWord('sterile');
    });
    expect(result.current.state.harvestedWords?.sterile?.status).toBe('dismissed');
    expect(loadPendingSyncQueue('default').harvestedLemmas.sort()).toEqual([
      'sterile',
      'wetlands',
    ]);

    // 2. requeueCoreWord resets box -> 0, nextReviewAt/updatedAt -> nowIso, preserves stats, and syncs to ielts8_progress
    const beforeRequeueMs = Date.now();
    act(() => {
      result.current.requeueCoreWord('v001');
      result.current.requeueCoreWord('v099');
    });

    const requeued = result.current.state.progress['v001'];
    expect(requeued.box).toBe(0);
    expect(requeued.streak).toBe(0);
    expect(requeued.attempts).toBe(7);
    expect(requeued.correctCount).toBe(6);
    expect(requeued.wrongCount).toBe(1);
    expect(requeued.learnedDate).toBe('2026-12-01');
    expect(requeued.lastReviewedAt).toBe('2026-12-10T08:00:00.000Z');
    expect(Date.parse(requeued.nextReviewAt)).toBeGreaterThanOrEqual(beforeRequeueMs - 5);
    expect(requeued.updatedAt).toBe(requeued.nextReviewAt);

    expect(result.current.state.progress['v099']?.box).toBe(0);
    expect(result.current.state.progress['v099']?.attempts).toBe(0);

    await waitFor(() => {
      expect(
        upserts.some(
          (u) =>
            u.table === 'ielts8_progress' &&
            JSON.stringify(u.rows).includes('"word_id":"v001"')
        )
      ).toBe(true);
    });

    // 3. Once ielts8_harvested_words is migrated in Supabase, syncNow auto-flushes queued lemmas & upgrades Realtime
    harvestedReady = true;
    realtimeTables.length = 0;
    realtimeListeners.length = 0;
    let synced = false;
    await act(async () => {
      synced = await result.current.syncNow();
    });
    expect(synced).toBe(true);
    expect(isHarvestedTableUnavailable()).toBe(false);
    expect(result.current.syncStatus.state).toBe('synced');
    expect(result.current.syncStatus.pendingCount).toBe(0);
    expect(loadPendingSyncQueue('default').harvestedLemmas).toEqual([]);
    expect(
      upserts.some(
        (u) =>
          u.table === 'ielts8_harvested_words' &&
          JSON.stringify(u.rows).includes('"lemma":"wetlands"') &&
          JSON.stringify(u.rows).includes('"status":"dismissed"')
      )
    ).toBe(true);
    expect(realtimeTables).toContain('ielts8_harvested_words');

    // 4. Realtime UPSERT (e.g. flywheel publishes h001) & DELETE update state cleanly
    const harvestedListener = realtimeListeners.find(
      (l) => l.table === 'ielts8_harvested_words'
    );
    expect(harvestedListener).toBeDefined();

    act(() => {
      harvestedListener?.callback({
        eventType: 'UPDATE',
        new: {
          profile_id: 'default',
          lemma: 'wetlands',
          surface_word: 'wetlands',
          source_sentence: 'Restoring wetlands mitigates flood risk.',
          source_word_id: null,
          status: 'published',
          published_word_id: 'h001',
          created_at: originalCreatedAt,
          updated_at: '2099-01-01T00:00:00.000Z',
        },
      });
    });
    expect(result.current.state.harvestedWords?.wetlands?.status).toBe('published');
    expect(result.current.state.harvestedWords?.wetlands?.publishedWordId).toBe('h001');

    act(() => {
      harvestedListener?.callback({
        eventType: 'DELETE',
        old: {
          profile_id: 'default',
          lemma: 'sterile',
        },
      });
    });
    expect(result.current.state.harvestedWords?.sterile).toBeUndefined();

    // 5. resetActiveProfile clears harvestedWords and pending harvestedLemmas cleanly
    await act(async () => {
      const resetRes = await result.current.resetActiveProfile();
      expect(resetRes.ok).toBe(true);
    });
    expect(result.current.state.harvestedWords).toEqual({});
    expect(loadPendingSyncQueue('default').harvestedLemmas).toEqual([]);
  });

  it('keeps harvestedLemmas in pending queue when offline and when importing while 5th table is unmigrated', async () => {
    let networkOnline = false;
    let harvestedReady = false;
    const missingHarvestedErr = {
      code: 'PGRST205',
      status: 404,
      message: "Could not find the table 'public.ielts8_harvested_words' in the schema cache",
    };

    const { mockClient, upserts } = createMockSupabaseClient({
      selectResult: (table) => {
        if (!networkOnline) {
          throw new TypeError('Failed to fetch');
        }
        if (table === 'ielts8_harvested_words' && !harvestedReady) {
          return { data: null, error: missingHarvestedErr };
        }
        return { data: [], error: null };
      },
      upsertResult: (table) => {
        if (!networkOnline) {
          throw new TypeError('Failed to fetch');
        }
        if (table === 'ielts8_harvested_words' && !harvestedReady) {
          return { error: missingHarvestedErr };
        }
        return { error: null };
      },
      deleteResult: (table) => {
        if (!networkOnline) {
          throw new TypeError('Failed to fetch');
        }
        if (table === 'ielts8_harvested_words' && !harvestedReady) {
          return { error: missingHarvestedErr };
        }
        return { error: null };
      },
    });
    setSupabaseClientOverride(mockClient);

    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(AppStoreProvider, null, children);
    const { result } = renderHook(() => useAppStore(), { wrapper });

    await waitFor(() => {
      expect(result.current.syncStatus.state).toBe('offline');
    });

    // Offline harvest queues lemma and stays offline
    act(() => {
      result.current.harvestWord({
        lemma: 'convert',
        surfaceWord: 'converted',
        sourceSentence: 'Converted depots into parks.',
      });
    });
    expect(loadPendingSyncQueue('default').harvestedLemmas).toEqual(['convert']);

    // Network returns while 5th table is still unmigrated -> import backup preserves harvestedLemmas in queue
    networkOnline = true;
    const backup = createDefaultAppState('default');
    backup.progress['v004'] = makeWordProgress(2, '2026-12-14T08:00:00.000Z');
    backup.harvestedWords = {
      surge: {
        lemma: 'surge',
        surfaceWord: 'surges',
        sourceSentence: 'Storm surges increased.',
        status: 'pending',
        createdAt: '2026-12-14T08:00:00.000Z',
        updatedAt: '2026-12-14T08:00:00.000Z',
      },
    };
    const rawBackup = exportStateJson(backup);

    act(() => {
      const importRes = result.current.importJson(rawBackup);
      expect(importRes.ok).toBe(true);
    });

    await waitFor(() => {
      expect(upserts.some((u) => u.table === 'ielts8_progress')).toBe(true);
      expect(loadPendingSyncQueue('default').progressIds).toEqual([]);
    });
    expect(isRemoteSchemaUnavailable()).toBe(false);
    expect(isHarvestedTableUnavailable()).toBe(true);
    expect(loadPendingSyncQueue('default').harvestedLemmas).toEqual(['surge']);

    // Once 5th table is created, syncNow flushes the deferred imported harvested word
    harvestedReady = true;
    await act(async () => {
      const ok = await result.current.syncNow();
      expect(ok).toBe(true);
    });
    expect(loadPendingSyncQueue('default').harvestedLemmas).toEqual([]);
    expect(
      upserts.some(
        (u) =>
          u.table === 'ielts8_harvested_words' &&
          JSON.stringify(u.rows).includes('"lemma":"surge"')
      )
    ).toBe(true);
  });
});
