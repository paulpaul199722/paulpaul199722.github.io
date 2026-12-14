import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppSettings,
  AppState,
  DailyLog,
  HarvestedWord,
  QuarterId,
  QuarterlyCheckin,
  SessionMode,
  SyncStatus,
  WordProgress,
  WritingEntry,
} from '../types/ielts';
import {
  clearLocalProfile,
  createDefaultAppState,
  createEmptyPendingQueue,
  exportStateJson,
  formatLocalDate,
  getActiveProfileId,
  getHadCloudSync,
  loadLocalAiKey,
  loadLocalState,
  loadPendingSyncQueue,
  normalizeHarvestLemma,
  normalizeProfileId,
  parseImportedStateJson,
  sanitizeProfileInput,
  saveLocalState,
  savePendingSyncQueue,
  setActiveProfileId,
  setHadCloudSync,
  syncThemeStorageKey,
  type PendingSyncQueue,
} from '../lib/storage';
import {
  MISSING_SCHEMA_STATUS_LABEL,
  OFFLINE_STATUS_LABEL,
  clearHarvestedTableUnavailable,
  clearRemoteSchemaUnavailable,
  deleteWritingBatchRemote,
  deleteWritingEntryRemote,
  isHarvestedTableUnavailable,
  isRemoteSchemaUnavailable,
  mergeDailyLog,
  mergeStates,
  pullRemoteState,
  pushCheckin,
  pushCheckinBatch,
  pushDailyLog,
  pushDailyLogBatch,
  pushFullState,
  pushHarvestedWord,
  pushHarvestedWordBatch,
  pushWordProgress,
  pushWordProgressBatch,
  pushWritingBatch,
  pushWritingEntry,
  resetProfileRemote,
  subscribeProfileRealtime,
} from '../lib/supabaseSync';

export interface SessionCompleteDelta {
  mode: SessionMode;
  cardsReviewed: number;
  newWordsLearned: number;
  correctCount: number;
  totalAttempts: number;
  durationSec: number;
}

export interface SwitchProfileResult {
  ok: boolean;
  profileId: string;
  error?: string;
}

export interface ImportJsonResult {
  ok: boolean;
  error?: string;
}

export interface ResetProfileOptions {
  clearAiKey?: boolean;
}

export interface ResetProfileResult {
  ok: boolean;
  cloudCleared: boolean;
  offline?: boolean;
  error?: string;
}

export interface HarvestWordInput {
  lemma: string;
  surfaceWord: string;
  sourceSentence: string;
  sourceWordId?: string;
}

export interface AppStoreContextValue {
  state: AppState;
  syncStatus: SyncStatus;
  hydrated: boolean;
  recordWordReview: (wordId: string, nextProgress: WordProgress) => void;
  recordSessionComplete: (
    logDelta: SessionCompleteDelta,
    dateStr?: string
  ) => void;
  saveWriting: (entry: WritingEntry) => void;
  deleteWriting: (id: string) => void;
  saveCheckin: (checkin: QuarterlyCheckin) => void;
  harvestWord: (input: HarvestWordInput) => HarvestedWord | null;
  dismissHarvestedWord: (lemma: string) => void;
  requeueCoreWord: (wordId: string) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  toggleStarred: (wordId: string) => void;
  switchProfile: (newProfileId: string) => Promise<SwitchProfileResult>;
  syncNow: () => Promise<boolean>;
  exportJson: () => string;
  importJson: (raw: string) => ImportJsonResult;
  resetActiveProfile: (
    options?: ResetProfileOptions
  ) => Promise<ResetProfileResult>;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

function countPending(queue: PendingSyncQueue): number {
  return (
    queue.progressIds.length +
    queue.dailyLogDates.length +
    queue.writingIds.length +
    queue.deletedWritingIds.length +
    queue.checkinQuarters.length +
    queue.harvestedLemmas.length
  );
}

function addUnique<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? [...list] : [...list, item];
}

function removeValue<T>(list: readonly T[], item: T): T[] {
  return list.filter((x) => x !== item);
}

function toTimestamp(iso: string | undefined): number {
  if (!iso) return -Infinity;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? -Infinity : parsed;
}

function sortWritings(entries: readonly WritingEntry[]): WritingEntry[] {
  return [...entries].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    const tsDiff = toTimestamp(b.updatedAt) - toTimestamp(a.updatedAt);
    if (tsDiff !== 0) return tsDiff;
    return a.id.localeCompare(b.id);
  });
}

function initialSyncStatus(queue: PendingSyncQueue): SyncStatus {
  const pendingCount = countPending(queue);
  return {
    state: 'idle',
    label: pendingCount > 0 ? '待同步 · 本機已儲存' : '本機已儲存',
    pendingCount,
  };
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const initialProfileRef = useRef<string | null>(null);
  if (initialProfileRef.current === null) {
    initialProfileRef.current = getActiveProfileId();
  }
  const initialProfile = initialProfileRef.current;

  const [state, setState] = useState<AppState>(() => loadLocalState(initialProfile));
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    initialSyncStatus(loadPendingSyncQueue(initialProfile))
  );

  const stateRef = useRef<AppState>(state);
  const activeProfileRef = useRef<string>(normalizeProfileId(state.settings.profileId));
  const pendingRef = useRef<PendingSyncQueue>(loadPendingSyncQueue(initialProfile));
  const syncStatusRef = useRef<SyncStatus>(syncStatus);
  const syncSeqRef = useRef<number>(0);
  const lastSyncFetchAtRef = useRef<number>(0);
  const inFlightSyncRef = useRef<{
    profileId: string;
    promise: Promise<boolean>;
  } | null>(null);
  const unsubscribeRealtimeRef = useRef<(() => void) | null>(null);

  const updateSyncStatus = useCallback((next: SyncStatus) => {
    syncStatusRef.current = next;
    setSyncStatus(next);
  }, []);

  const commitState = useCallback(
    (updater: (prev: AppState) => AppState): AppState => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setState(next);
      saveLocalState(next);
      return next;
    },
    []
  );

  const commitPending = useCallback(
    (
      profileId: string,
      updater: (prev: PendingSyncQueue) => PendingSyncQueue
    ): PendingSyncQueue => {
      const next = updater(pendingRef.current);
      if (activeProfileRef.current === profileId) {
        pendingRef.current = next;
      }
      savePendingSyncQueue(profileId, next);
      return next;
    },
    []
  );

  const markSyncedIfClean = useCallback(
    (profileId: string, lastSyncedAt?: string) => {
      if (activeProfileRef.current !== profileId) return;
      const pendingCount = countPending(pendingRef.current);
      if (pendingCount === 0) {
        updateSyncStatus({
          state: 'synced',
          label: '已同步',
          lastSyncedAt:
            lastSyncedAt ??
            syncStatusRef.current.lastSyncedAt ??
            new Date().toISOString(),
          pendingCount: 0,
        });
      } else if (syncStatusRef.current.state === 'syncing') {
        updateSyncStatus({
          state: 'synced',
          label: '已同步',
          lastSyncedAt:
            lastSyncedAt ??
            syncStatusRef.current.lastSyncedAt ??
            new Date().toISOString(),
          pendingCount,
        });
      } else {
        updateSyncStatus({
          ...syncStatusRef.current,
          pendingCount,
        });
      }
    },
    [updateSyncStatus]
  );

  const applySyncErrorStatus = useCallback(
    (
      profileId: string,
      res: { offline: boolean; missingSchema?: boolean; error: string }
    ) => {
      if (activeProfileRef.current !== profileId) return;
      const pendingCount = countPending(pendingRef.current);
      if (res.offline) {
        updateSyncStatus({
          state: 'offline',
          label: res.missingSchema
            ? MISSING_SCHEMA_STATUS_LABEL
            : OFFLINE_STATUS_LABEL,
          lastSyncedAt: syncStatusRef.current.lastSyncedAt,
          pendingCount,
        });
      } else {
        updateSyncStatus({
          state: 'error',
          label: '同步暫時受阻 · 本機已儲存',
          lastSyncedAt: syncStatusRef.current.lastSyncedAt,
          pendingCount,
          errorMessage: res.error,
        });
      }
    },
    [updateSyncStatus]
  );

  const setupRealtimeForProfile = useCallback(
    (profileId: string) => {
      if (unsubscribeRealtimeRef.current) {
        unsubscribeRealtimeRef.current();
        unsubscribeRealtimeRef.current = null;
      }

      unsubscribeRealtimeRef.current = subscribeProfileRealtime(profileId, {
        onProgressUpsert: (wordId, remoteProgress) => {
          if (activeProfileRef.current !== profileId) return;
          const local = stateRef.current.progress[wordId];
          if (
            local &&
            toTimestamp(local.updatedAt) > toTimestamp(remoteProgress.updatedAt)
          ) {
            return;
          }
          if (
            local &&
            local.updatedAt === remoteProgress.updatedAt &&
            local.box === remoteProgress.box &&
            local.attempts === remoteProgress.attempts
          ) {
            commitPending(profileId, (q) => ({
              ...q,
              progressIds: removeValue(q.progressIds, wordId),
            }));
            markSyncedIfClean(profileId);
            return;
          }
          commitState((prev) => ({
            ...prev,
            progress: { ...prev.progress, [wordId]: remoteProgress },
            updatedAt: remoteProgress.updatedAt,
          }));
          commitPending(profileId, (q) => ({
            ...q,
            progressIds: removeValue(q.progressIds, wordId),
          }));
          markSyncedIfClean(profileId);
        },
        onProgressDelete: (wordId) => {
          if (activeProfileRef.current !== profileId) return;
          if (pendingRef.current.progressIds.includes(wordId)) return;
          if (!stateRef.current.progress[wordId]) return;
          commitState((prev) => {
            const nextProgress = { ...prev.progress };
            delete nextProgress[wordId];
            return {
              ...prev,
              progress: nextProgress,
              updatedAt: new Date().toISOString(),
            };
          });
          commitPending(profileId, (q) => ({
            ...q,
            progressIds: removeValue(q.progressIds, wordId),
          }));
        },
        onDailyLogUpsert: (remoteLog) => {
          if (activeProfileRef.current !== profileId) return;
          const local = stateRef.current.dailyLogs[remoteLog.date];
          const mergedLog = mergeDailyLog(local, remoteLog);
          if (!mergedLog) return;
          const unchangedLocally =
            local &&
            local.mode === mergedLog.mode &&
            local.cardsReviewed === mergedLog.cardsReviewed &&
            local.newWordsLearned === mergedLog.newWordsLearned &&
            local.correctCount === mergedLog.correctCount &&
            local.totalAttempts === mergedLog.totalAttempts &&
            local.durationSec === mergedLog.durationSec &&
            local.updatedAt === mergedLog.updatedAt;
          if (!unchangedLocally) {
            commitState((prev) => ({
              ...prev,
              dailyLogs: { ...prev.dailyLogs, [mergedLog.date]: mergedLog },
              updatedAt: mergedLog.updatedAt,
            }));
          }
          const remoteMatchesMerged =
            remoteLog.mode === mergedLog.mode &&
            remoteLog.cardsReviewed === mergedLog.cardsReviewed &&
            remoteLog.newWordsLearned === mergedLog.newWordsLearned &&
            remoteLog.correctCount === mergedLog.correctCount &&
            remoteLog.totalAttempts === mergedLog.totalAttempts &&
            remoteLog.durationSec === mergedLog.durationSec;
          if (remoteMatchesMerged) {
            commitPending(profileId, (q) => ({
              ...q,
              dailyLogDates: removeValue(q.dailyLogDates, remoteLog.date),
            }));
          }
          markSyncedIfClean(profileId);
        },
        onDailyLogDelete: (logDate) => {
          if (activeProfileRef.current !== profileId) return;
          if (pendingRef.current.dailyLogDates.includes(logDate)) return;
          if (!stateRef.current.dailyLogs[logDate]) return;
          commitState((prev) => {
            const nextLogs = { ...prev.dailyLogs };
            delete nextLogs[logDate];
            return {
              ...prev,
              dailyLogs: nextLogs,
              updatedAt: new Date().toISOString(),
            };
          });
          commitPending(profileId, (q) => ({
            ...q,
            dailyLogDates: removeValue(q.dailyLogDates, logDate),
          }));
        },
        onWritingUpsert: (remoteEntry) => {
          if (activeProfileRef.current !== profileId) return;
          if (pendingRef.current.deletedWritingIds.includes(remoteEntry.id)) {
            return;
          }
          const local = stateRef.current.writings.find(
            (w) => w.id === remoteEntry.id
          );
          if (
            local &&
            toTimestamp(local.updatedAt) > toTimestamp(remoteEntry.updatedAt)
          ) {
            return;
          }
          commitState((prev) => {
            const others = prev.writings.filter((w) => w.id !== remoteEntry.id);
            return {
              ...prev,
              writings: sortWritings([...others, remoteEntry]),
              updatedAt: remoteEntry.updatedAt,
            };
          });
          commitPending(profileId, (q) => ({
            ...q,
            writingIds: removeValue(q.writingIds, remoteEntry.id),
          }));
          markSyncedIfClean(profileId);
        },
        onWritingDelete: (writingId) => {
          if (activeProfileRef.current !== profileId) return;
          if (pendingRef.current.writingIds.includes(writingId)) return;
          if (!stateRef.current.writings.some((w) => w.id === writingId)) return;
          commitState((prev) => ({
            ...prev,
            writings: prev.writings.filter((w) => w.id !== writingId),
            updatedAt: new Date().toISOString(),
          }));
          commitPending(profileId, (q) => ({
            ...q,
            writingIds: removeValue(q.writingIds, writingId),
            deletedWritingIds: removeValue(q.deletedWritingIds, writingId),
          }));
        },
        onCheckinUpsert: (remoteCheckin) => {
          if (activeProfileRef.current !== profileId) return;
          const local = stateRef.current.checkins[remoteCheckin.quarter];
          if (
            local &&
            toTimestamp(local.updatedAt) > toTimestamp(remoteCheckin.updatedAt)
          ) {
            return;
          }
          commitState((prev) => ({
            ...prev,
            checkins: {
              ...prev.checkins,
              [remoteCheckin.quarter]: remoteCheckin,
            },
            updatedAt: remoteCheckin.updatedAt,
          }));
          commitPending(profileId, (q) => ({
            ...q,
            checkinQuarters: removeValue(
              q.checkinQuarters,
              remoteCheckin.quarter
            ),
          }));
          markSyncedIfClean(profileId);
        },
        onCheckinDelete: (quarter) => {
          if (activeProfileRef.current !== profileId) return;
          if (pendingRef.current.checkinQuarters.includes(quarter)) return;
          if (!stateRef.current.checkins[quarter]) return;
          commitState((prev) => {
            const nextCheckins = { ...prev.checkins };
            delete nextCheckins[quarter];
            return {
              ...prev,
              checkins: nextCheckins,
              updatedAt: new Date().toISOString(),
            };
          });
          commitPending(profileId, (q) => ({
            ...q,
            checkinQuarters: removeValue(q.checkinQuarters, quarter),
          }));
        },
        onHarvestedWordUpsert: (remoteWord) => {
          if (activeProfileRef.current !== profileId) return;
          const local = stateRef.current.harvestedWords?.[remoteWord.lemma];
          if (
            local &&
            toTimestamp(local.updatedAt) > toTimestamp(remoteWord.updatedAt)
          ) {
            return;
          }
          if (
            local &&
            local.updatedAt === remoteWord.updatedAt &&
            local.status === remoteWord.status &&
            local.publishedWordId === remoteWord.publishedWordId
          ) {
            commitPending(profileId, (q) => ({
              ...q,
              harvestedLemmas: removeValue(q.harvestedLemmas, remoteWord.lemma),
            }));
            markSyncedIfClean(profileId);
            return;
          }
          commitState((prev) => ({
            ...prev,
            harvestedWords: {
              ...(prev.harvestedWords ?? {}),
              [remoteWord.lemma]: remoteWord,
            },
            updatedAt: remoteWord.updatedAt,
          }));
          commitPending(profileId, (q) => ({
            ...q,
            harvestedLemmas: removeValue(q.harvestedLemmas, remoteWord.lemma),
          }));
          markSyncedIfClean(profileId);
        },
        onHarvestedWordDelete: (lemma) => {
          if (activeProfileRef.current !== profileId) return;
          if (pendingRef.current.harvestedLemmas.includes(lemma)) return;
          if (!stateRef.current.harvestedWords?.[lemma]) return;
          commitState((prev) => {
            const nextHarvested = { ...(prev.harvestedWords ?? {}) };
            delete nextHarvested[lemma];
            return {
              ...prev,
              harvestedWords: nextHarvested,
              updatedAt: new Date().toISOString(),
            };
          });
          commitPending(profileId, (q) => ({
            ...q,
            harvestedLemmas: removeValue(q.harvestedLemmas, lemma),
          }));
        },
      });
    },
    [commitPending, commitState, markSyncedIfClean]
  );

  const syncNow = useCallback(async (): Promise<boolean> => {
    const targetProfile = activeProfileRef.current;
    if (
      inFlightSyncRef.current &&
      inFlightSyncRef.current.profileId === targetProfile
    ) {
      return inFlightSyncRef.current.promise;
    }

    const seq = ++syncSeqRef.current;
    lastSyncFetchAtRef.current = Date.now();

    const runSync = async (): Promise<boolean> => {
      const wasHarvestedUnavailable = isHarvestedTableUnavailable();
      clearRemoteSchemaUnavailable();
      clearHarvestedTableUnavailable();
      updateSyncStatus({
        state: 'syncing',
        label: '同步中…',
        lastSyncedAt: syncStatusRef.current.lastSyncedAt,
        pendingCount: countPending(pendingRef.current),
      });

      const deletedIds = [...pendingRef.current.deletedWritingIds];
      if (deletedIds.length > 0) {
        const delRes = await deleteWritingBatchRemote(targetProfile, deletedIds);
        if (
          activeProfileRef.current !== targetProfile ||
          syncSeqRef.current !== seq
        ) {
          return false;
        }
        if (!delRes.ok) {
          if (delRes.missingSchema && unsubscribeRealtimeRef.current) {
            unsubscribeRealtimeRef.current();
            unsubscribeRealtimeRef.current = null;
          }
          applySyncErrorStatus(targetProfile, delRes);
          return false;
        }
        commitPending(targetProfile, (q) => ({
          ...q,
          deletedWritingIds: q.deletedWritingIds.filter(
            (id) => !deletedIds.includes(id)
          ),
        }));
      }

      const pullRes = await pullRemoteState(targetProfile);
      if (
        activeProfileRef.current !== targetProfile ||
        syncSeqRef.current !== seq
      ) {
        return false;
      }
      if (!pullRes.ok) {
        if (pullRes.missingSchema && unsubscribeRealtimeRef.current) {
          unsubscribeRealtimeRef.current();
          unsubscribeRealtimeRef.current = null;
        }
        applySyncErrorStatus(targetProfile, pullRes);
        return false;
      }

      const remote = pullRes.data;
      const remoteHarvested = remote.harvestedWords ?? {};
      const remoteHasAnyData =
        Object.keys(remote.progress).length > 0 ||
        Object.keys(remote.dailyLogs).length > 0 ||
        remote.writings.length > 0 ||
        Object.keys(remote.checkins).length > 0 ||
        Object.keys(remoteHarvested).length > 0;

      const hadCloud = getHadCloudSync(targetProfile);
      const qBefore = pendingRef.current;
      const hasPendingWrites =
        qBefore.progressIds.length > 0 ||
        qBefore.dailyLogDates.length > 0 ||
        qBefore.writingIds.length > 0 ||
        qBefore.checkinQuarters.length > 0 ||
        qBefore.harvestedLemmas.length > 0;

      if (remoteHasAnyData) {
        setHadCloudSync(targetProfile, true);
      }

      const localSnapshot = stateRef.current;

      if (!remoteHasAnyData && hadCloud && !hasPendingWrites) {
        setHadCloudSync(targetProfile, false);
        commitState((prev) => ({
          ...createDefaultAppState(targetProfile),
          settings: {
            ...prev.settings,
            profileId: targetProfile,
          },
        }));
        updateSyncStatus({
          state: 'synced',
          label: '已同步',
          lastSyncedAt: new Date().toISOString(),
          pendingCount: 0,
        });
        if (!unsubscribeRealtimeRef.current) {
          setupRealtimeForProfile(targetProfile);
        }
        return true;
      }

      const pendingDeletedSet = new Set(pendingRef.current.deletedWritingIds);
      const pendingWritingSet = new Set(pendingRef.current.writingIds);
      const filteredRemoteWritings = remote.writings.filter(
        (w) => !pendingDeletedSet.has(w.id)
      );
      const remoteWritingIdSet = new Set(filteredRemoteWritings.map((w) => w.id));
      const prunedLocalWritings = hadCloud
        ? localSnapshot.writings.filter(
            (w) => remoteWritingIdSet.has(w.id) || pendingWritingSet.has(w.id)
          )
        : localSnapshot.writings;
      const merged = mergeStates(
        { ...localSnapshot, writings: prunedLocalWritings },
        {
          ...remote,
          writings: filteredRemoteWritings,
        }
      );

      commitState(() => merged);

      const progressToPush: Array<{ wordId: string; progress: WordProgress }> =
        [];
      const syncedProgressIds: string[] = [];
      for (const wordId of pendingRef.current.progressIds) {
        const localItem = localSnapshot.progress[wordId];
        const remoteItem = remote.progress[wordId];
        if (
          localItem &&
          (!remoteItem ||
            toTimestamp(localItem.updatedAt) > toTimestamp(remoteItem.updatedAt))
        ) {
          progressToPush.push({ wordId, progress: localItem });
        } else {
          syncedProgressIds.push(wordId);
        }
      }

      const logsToPush: DailyLog[] = [];
      const syncedLogDates: string[] = [];
      for (const logDate of pendingRef.current.dailyLogDates) {
        const mergedItem = merged.dailyLogs[logDate];
        const remoteItem = remote.dailyLogs[logDate];
        const differsFromRemote =
          Boolean(mergedItem) &&
          (!remoteItem ||
            mergedItem.mode !== remoteItem.mode ||
            mergedItem.cardsReviewed !== remoteItem.cardsReviewed ||
            mergedItem.newWordsLearned !== remoteItem.newWordsLearned ||
            mergedItem.correctCount !== remoteItem.correctCount ||
            mergedItem.totalAttempts !== remoteItem.totalAttempts ||
            mergedItem.durationSec !== remoteItem.durationSec ||
            toTimestamp(mergedItem.updatedAt) > toTimestamp(remoteItem.updatedAt));
        if (mergedItem && differsFromRemote) {
          logsToPush.push(mergedItem);
        } else {
          syncedLogDates.push(logDate);
        }
      }

      const remoteWritingMap = new Map(remote.writings.map((w) => [w.id, w]));
      const writingsToPush: WritingEntry[] = [];
      const syncedWritingIds: string[] = [];
      for (const writingId of pendingRef.current.writingIds) {
        const localItem = localSnapshot.writings.find((w) => w.id === writingId);
        const remoteItem = remoteWritingMap.get(writingId);
        if (
          localItem &&
          (!remoteItem ||
            toTimestamp(localItem.updatedAt) > toTimestamp(remoteItem.updatedAt))
        ) {
          writingsToPush.push(localItem);
        } else {
          syncedWritingIds.push(writingId);
        }
      }

      const checkinsToPush: QuarterlyCheckin[] = [];
      const syncedQuarters: QuarterId[] = [];
      for (const quarter of pendingRef.current.checkinQuarters) {
        const localItem = localSnapshot.checkins[quarter];
        const remoteItem = remote.checkins[quarter];
        if (
          localItem &&
          (!remoteItem ||
            toTimestamp(localItem.updatedAt) > toTimestamp(remoteItem.updatedAt))
        ) {
          checkinsToPush.push(localItem);
        } else {
          syncedQuarters.push(quarter);
        }
      }

      const localHarvested = localSnapshot.harvestedWords ?? {};
      const harvestedToPush: HarvestedWord[] = [];
      const syncedHarvestedLemmas: string[] = [];
      for (const lemma of pendingRef.current.harvestedLemmas) {
        const localItem = localHarvested[lemma];
        const remoteItem = remoteHarvested[lemma];
        if (
          localItem &&
          (!remoteItem ||
            toTimestamp(localItem.updatedAt) > toTimestamp(remoteItem.updatedAt))
        ) {
          harvestedToPush.push(localItem);
        } else {
          syncedHarvestedLemmas.push(lemma);
        }
      }

      if (
        syncedProgressIds.length > 0 ||
        syncedLogDates.length > 0 ||
        syncedWritingIds.length > 0 ||
        syncedQuarters.length > 0 ||
        syncedHarvestedLemmas.length > 0
      ) {
        commitPending(targetProfile, (q) => ({
          ...q,
          progressIds: q.progressIds.filter(
            (id) => !syncedProgressIds.includes(id)
          ),
          dailyLogDates: q.dailyLogDates.filter(
            (d) => !syncedLogDates.includes(d)
          ),
          writingIds: q.writingIds.filter(
            (id) => !syncedWritingIds.includes(id)
          ),
          checkinQuarters: q.checkinQuarters.filter(
            (c) => !syncedQuarters.includes(c)
          ),
          harvestedLemmas: q.harvestedLemmas.filter(
            (l) => !syncedHarvestedLemmas.includes(l)
          ),
        }));
      }

      const [
        progPushRes,
        logsPushRes,
        writingPushRes,
        checkinsPushRes,
        harvestedPushRes,
      ] = await Promise.all([
        pushWordProgressBatch(targetProfile, progressToPush),
        pushDailyLogBatch(targetProfile, logsToPush),
        pushWritingBatch(targetProfile, writingsToPush),
        pushCheckinBatch(targetProfile, checkinsToPush),
        pushHarvestedWordBatch(targetProfile, harvestedToPush),
      ]);

      if (
        activeProfileRef.current !== targetProfile ||
        syncSeqRef.current !== seq
      ) {
        return false;
      }

      commitPending(targetProfile, (q) => ({
        ...q,
        progressIds: progPushRes.ok
          ? q.progressIds.filter((id) => {
              const pushed = progressToPush.find((p) => p.wordId === id);
              const current = stateRef.current.progress[id];
              return Boolean(
                pushed && current && current.updatedAt !== pushed.progress.updatedAt
              );
            })
          : q.progressIds,
        dailyLogDates: logsPushRes.ok
          ? q.dailyLogDates.filter((d) => {
              const pushed = logsToPush.find((l) => l.date === d);
              const current = stateRef.current.dailyLogs[d];
              return Boolean(
                pushed && current && current.updatedAt !== pushed.updatedAt
              );
            })
          : q.dailyLogDates,
        writingIds: writingPushRes.ok
          ? q.writingIds.filter((id) => {
              const pushed = writingsToPush.find((w) => w.id === id);
              const current = stateRef.current.writings.find((w) => w.id === id);
              return Boolean(
                pushed && current && current.updatedAt !== pushed.updatedAt
              );
            })
          : q.writingIds,
        checkinQuarters: checkinsPushRes.ok
          ? q.checkinQuarters.filter((quarter) => {
              const pushed = checkinsToPush.find((c) => c.quarter === quarter);
              const current = stateRef.current.checkins[quarter];
              return Boolean(
                pushed && current && current.updatedAt !== pushed.updatedAt
              );
            })
          : q.checkinQuarters,
        harvestedLemmas: harvestedPushRes.ok
          ? q.harvestedLemmas.filter((lemma) => {
              const pushed = harvestedToPush.find((w) => w.lemma === lemma);
              const current = stateRef.current.harvestedWords?.[lemma];
              return Boolean(
                pushed && current && current.updatedAt !== pushed.updatedAt
              );
            })
          : q.harvestedLemmas,
      }));

      const coreFailure = [
        progPushRes,
        logsPushRes,
        writingPushRes,
        checkinsPushRes,
      ].find((r) => !r.ok);
      if (coreFailure && !coreFailure.ok) {
        applySyncErrorStatus(targetProfile, coreFailure);
        return false;
      }

      const harvestedToleratedMissing =
        !harvestedPushRes.ok &&
        Boolean(harvestedPushRes.missingSchema) &&
        !isRemoteSchemaUnavailable();

      if (!harvestedPushRes.ok && !harvestedToleratedMissing) {
        applySyncErrorStatus(targetProfile, harvestedPushRes);
        return false;
      }

      if (
        progressToPush.length > 0 ||
        logsToPush.length > 0 ||
        writingsToPush.length > 0 ||
        checkinsToPush.length > 0 ||
        (harvestedToPush.length > 0 && harvestedPushRes.ok) ||
        remoteHasAnyData
      ) {
        setHadCloudSync(targetProfile, true);
      }

      const nowIso = new Date().toISOString();
      markSyncedIfClean(targetProfile, nowIso);
      if (
        !unsubscribeRealtimeRef.current ||
        (wasHarvestedUnavailable && !isHarvestedTableUnavailable())
      ) {
        setupRealtimeForProfile(targetProfile);
      }
      return true;
    };

    const promise = runSync().finally(() => {
      if (inFlightSyncRef.current?.promise === promise) {
        inFlightSyncRef.current = null;
      }
    });
    inFlightSyncRef.current = { profileId: targetProfile, promise };
    return promise;
  }, [
    applySyncErrorStatus,
    commitPending,
    commitState,
    markSyncedIfClean,
    setupRealtimeForProfile,
    updateSyncStatus,
  ]);

  useEffect(() => {
    setHydrated(true);
    syncThemeStorageKey(stateRef.current.settings.theme);
    void syncNow();

    const handleOnline = () => {
      void syncNow();
    };
    const handleOffline = () => {
      updateSyncStatus({
        state: 'offline',
        label: OFFLINE_STATUS_LABEL,
        lastSyncedAt: syncStatusRef.current.lastSyncedAt,
        pendingCount: countPending(pendingRef.current),
      });
    };
    const handleVisibilityChange = () => {
      if (
        typeof document !== 'undefined' &&
        document.visibilityState === 'visible' &&
        !isRemoteSchemaUnavailable() &&
        Date.now() - lastSyncFetchAtRef.current > 15_000
      ) {
        void syncNow();
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (unsubscribeRealtimeRef.current) {
        unsubscribeRealtimeRef.current();
        unsubscribeRealtimeRef.current = null;
      }
    };
  }, [setupRealtimeForProfile, syncNow, updateSyncStatus]);

  const recordWordReview = useCallback(
    (wordId: string, nextProgress: WordProgress) => {
      const targetProfile = activeProfileRef.current;
      commitState((prev) => ({
        ...prev,
        progress: { ...prev.progress, [wordId]: nextProgress },
        updatedAt: nextProgress.updatedAt,
      }));
      const nextQueue = commitPending(targetProfile, (q) => ({
        ...q,
        progressIds: addUnique(q.progressIds, wordId),
      }));
      updateSyncStatus({
        ...syncStatusRef.current,
        pendingCount: countPending(nextQueue),
      });

      void pushWordProgress(targetProfile, wordId, nextProgress).then((res) => {
        if (activeProfileRef.current !== targetProfile) return;
        if (res.ok) {
          setHadCloudSync(targetProfile, true);
          const current = stateRef.current.progress[wordId];
          if (!current || current.updatedAt === nextProgress.updatedAt) {
            commitPending(targetProfile, (q) => ({
              ...q,
              progressIds: removeValue(q.progressIds, wordId),
            }));
          }
          markSyncedIfClean(targetProfile);
        } else {
          applySyncErrorStatus(targetProfile, res);
        }
      });
    },
    [
      applySyncErrorStatus,
      commitPending,
      commitState,
      markSyncedIfClean,
      updateSyncStatus,
    ]
  );

  const recordSessionComplete = useCallback(
    (logDelta: SessionCompleteDelta, dateStr?: string) => {
      const targetProfile = activeProfileRef.current;
      const logDate = dateStr ?? formatLocalDate();
      const nowIso = new Date().toISOString();

      let savedLog!: DailyLog;
      commitState((prev) => {
        const existing = prev.dailyLogs[logDate];
        const upgradedMode: SessionMode =
          existing?.mode === 'daily10' || logDelta.mode === 'daily10'
            ? 'daily10'
            : 'floor2';
        savedLog = {
          date: logDate,
          mode: upgradedMode,
          cardsReviewed:
            (existing?.cardsReviewed ?? 0) + Math.max(0, logDelta.cardsReviewed),
          newWordsLearned:
            (existing?.newWordsLearned ?? 0) +
            Math.max(0, logDelta.newWordsLearned),
          correctCount:
            (existing?.correctCount ?? 0) + Math.max(0, logDelta.correctCount),
          totalAttempts:
            (existing?.totalAttempts ?? 0) + Math.max(0, logDelta.totalAttempts),
          durationSec:
            (existing?.durationSec ?? 0) + Math.max(0, logDelta.durationSec),
          updatedAt: nowIso,
        };
        return {
          ...prev,
          dailyLogs: { ...prev.dailyLogs, [logDate]: savedLog },
          updatedAt: nowIso,
        };
      });

      const nextQueue = commitPending(targetProfile, (q) => ({
        ...q,
        dailyLogDates: addUnique(q.dailyLogDates, logDate),
      }));
      updateSyncStatus({
        ...syncStatusRef.current,
        pendingCount: countPending(nextQueue),
      });

      void pushDailyLog(targetProfile, savedLog).then((res) => {
        if (activeProfileRef.current !== targetProfile) return;
        if (res.ok) {
          setHadCloudSync(targetProfile, true);
          const current = stateRef.current.dailyLogs[logDate];
          if (!current || current.updatedAt === savedLog.updatedAt) {
            commitPending(targetProfile, (q) => ({
              ...q,
              dailyLogDates: removeValue(q.dailyLogDates, logDate),
            }));
          }
          markSyncedIfClean(targetProfile);
        } else {
          applySyncErrorStatus(targetProfile, res);
        }
      });
    },
    [
      applySyncErrorStatus,
      commitPending,
      commitState,
      markSyncedIfClean,
      updateSyncStatus,
    ]
  );

  const saveWriting = useCallback(
    (entry: WritingEntry) => {
      const targetProfile = activeProfileRef.current;
      commitState((prev) => {
        const others = prev.writings.filter((w) => w.id !== entry.id);
        return {
          ...prev,
          writings: sortWritings([...others, entry]),
          updatedAt: entry.updatedAt,
        };
      });
      const nextQueue = commitPending(targetProfile, (q) => ({
        ...q,
        writingIds: addUnique(q.writingIds, entry.id),
        deletedWritingIds: removeValue(q.deletedWritingIds, entry.id),
      }));
      updateSyncStatus({
        ...syncStatusRef.current,
        pendingCount: countPending(nextQueue),
      });

      void pushWritingEntry(targetProfile, entry).then((res) => {
        if (activeProfileRef.current !== targetProfile) return;
        if (res.ok) {
          setHadCloudSync(targetProfile, true);
          const current = stateRef.current.writings.find(
            (w) => w.id === entry.id
          );
          if (!current || current.updatedAt === entry.updatedAt) {
            commitPending(targetProfile, (q) => ({
              ...q,
              writingIds: removeValue(q.writingIds, entry.id),
            }));
          }
          markSyncedIfClean(targetProfile);
        } else {
          applySyncErrorStatus(targetProfile, res);
        }
      });
    },
    [
      applySyncErrorStatus,
      commitPending,
      commitState,
      markSyncedIfClean,
      updateSyncStatus,
    ]
  );

  const deleteWriting = useCallback(
    (id: string) => {
      const targetProfile = activeProfileRef.current;
      commitState((prev) => ({
        ...prev,
        writings: prev.writings.filter((w) => w.id !== id),
        updatedAt: new Date().toISOString(),
      }));
      const nextQueue = commitPending(targetProfile, (q) => ({
        ...q,
        writingIds: removeValue(q.writingIds, id),
        deletedWritingIds: addUnique(q.deletedWritingIds, id),
      }));
      updateSyncStatus({
        ...syncStatusRef.current,
        pendingCount: countPending(nextQueue),
      });

      void deleteWritingEntryRemote(targetProfile, id).then((res) => {
        if (activeProfileRef.current !== targetProfile) return;
        if (res.ok) {
          commitPending(targetProfile, (q) => ({
            ...q,
            deletedWritingIds: removeValue(q.deletedWritingIds, id),
          }));
          markSyncedIfClean(targetProfile);
        } else {
          applySyncErrorStatus(targetProfile, res);
        }
      });
    },
    [
      applySyncErrorStatus,
      commitPending,
      commitState,
      markSyncedIfClean,
      updateSyncStatus,
    ]
  );

  const saveCheckin = useCallback(
    (checkin: QuarterlyCheckin) => {
      const targetProfile = activeProfileRef.current;
      commitState((prev) => ({
        ...prev,
        checkins: { ...prev.checkins, [checkin.quarter]: checkin },
        updatedAt: checkin.updatedAt,
      }));
      const nextQueue = commitPending(targetProfile, (q) => ({
        ...q,
        checkinQuarters: addUnique(q.checkinQuarters, checkin.quarter),
      }));
      updateSyncStatus({
        ...syncStatusRef.current,
        pendingCount: countPending(nextQueue),
      });

      void pushCheckin(targetProfile, checkin).then((res) => {
        if (activeProfileRef.current !== targetProfile) return;
        if (res.ok) {
          setHadCloudSync(targetProfile, true);
          const current = stateRef.current.checkins[checkin.quarter];
          if (!current || current.updatedAt === checkin.updatedAt) {
            commitPending(targetProfile, (q) => ({
              ...q,
              checkinQuarters: removeValue(q.checkinQuarters, checkin.quarter),
            }));
          }
          markSyncedIfClean(targetProfile);
        } else {
          applySyncErrorStatus(targetProfile, res);
        }
      });
    },
    [
      applySyncErrorStatus,
      commitPending,
      commitState,
      markSyncedIfClean,
      updateSyncStatus,
    ]
  );

  const harvestWord = useCallback(
    (input: HarvestWordInput): HarvestedWord | null => {
      const lemma = normalizeHarvestLemma(input.lemma);
      if (!lemma) return null;

      const targetProfile = activeProfileRef.current;
      const nowIso = new Date().toISOString();
      const cleanSourceWordId =
        typeof input.sourceWordId === 'string' && input.sourceWordId.trim()
          ? input.sourceWordId.trim()
          : undefined;

      let savedWord!: HarvestedWord;
      commitState((prev) => {
        const existing = prev.harvestedWords?.[lemma];
        savedWord = {
          lemma,
          surfaceWord: input.surfaceWord.trim() || lemma,
          sourceSentence: input.sourceSentence.trim(),
          ...(cleanSourceWordId ? { sourceWordId: cleanSourceWordId } : {}),
          status: 'pending',
          createdAt: existing?.createdAt ?? nowIso,
          updatedAt: nowIso,
        };
        return {
          ...prev,
          harvestedWords: {
            ...(prev.harvestedWords ?? {}),
            [lemma]: savedWord,
          },
          updatedAt: nowIso,
        };
      });

      const nextQueue = commitPending(targetProfile, (q) => ({
        ...q,
        harvestedLemmas: addUnique(q.harvestedLemmas, lemma),
      }));
      updateSyncStatus({
        ...syncStatusRef.current,
        pendingCount: countPending(nextQueue),
      });

      void pushHarvestedWord(targetProfile, savedWord).then((res) => {
        if (activeProfileRef.current !== targetProfile) return;
        if (res.ok) {
          setHadCloudSync(targetProfile, true);
          const current = stateRef.current.harvestedWords?.[lemma];
          if (!current || current.updatedAt === savedWord.updatedAt) {
            commitPending(targetProfile, (q) => ({
              ...q,
              harvestedLemmas: removeValue(q.harvestedLemmas, lemma),
            }));
          }
          markSyncedIfClean(targetProfile);
        } else if (res.missingSchema && !isRemoteSchemaUnavailable()) {
          // 5th table not yet migrated while core 4 tables are healthy:
          // leave lemma safely queued without flipping global sync status to offline.
          updateSyncStatus({
            ...syncStatusRef.current,
            pendingCount: countPending(pendingRef.current),
          });
        } else {
          applySyncErrorStatus(targetProfile, res);
        }
      });

      return savedWord;
    },
    [
      applySyncErrorStatus,
      commitPending,
      commitState,
      markSyncedIfClean,
      updateSyncStatus,
    ]
  );

  const dismissHarvestedWord = useCallback(
    (lemma: string) => {
      const normalized = normalizeHarvestLemma(lemma);
      if (!normalized) return;

      const targetProfile = activeProfileRef.current;
      const nowIso = new Date().toISOString();

      let dismissedWord: HarvestedWord | null = null;
      commitState((prev) => {
        const existing = prev.harvestedWords?.[normalized];
        if (!existing) return prev;
        dismissedWord = {
          ...existing,
          status: 'dismissed',
          updatedAt: nowIso,
        };
        return {
          ...prev,
          harvestedWords: {
            ...(prev.harvestedWords ?? {}),
            [normalized]: dismissedWord,
          },
          updatedAt: nowIso,
        };
      });

      if (!dismissedWord) return;
      const pushedWord: HarvestedWord = dismissedWord;

      const nextQueue = commitPending(targetProfile, (q) => ({
        ...q,
        harvestedLemmas: addUnique(q.harvestedLemmas, normalized),
      }));
      updateSyncStatus({
        ...syncStatusRef.current,
        pendingCount: countPending(nextQueue),
      });

      void pushHarvestedWord(targetProfile, pushedWord).then((res) => {
        if (activeProfileRef.current !== targetProfile) return;
        if (res.ok) {
          setHadCloudSync(targetProfile, true);
          const current = stateRef.current.harvestedWords?.[normalized];
          if (!current || current.updatedAt === pushedWord.updatedAt) {
            commitPending(targetProfile, (q) => ({
              ...q,
              harvestedLemmas: removeValue(q.harvestedLemmas, normalized),
            }));
          }
          markSyncedIfClean(targetProfile);
        } else if (res.missingSchema && !isRemoteSchemaUnavailable()) {
          updateSyncStatus({
            ...syncStatusRef.current,
            pendingCount: countPending(pendingRef.current),
          });
        } else {
          applySyncErrorStatus(targetProfile, res);
        }
      });
    },
    [
      applySyncErrorStatus,
      commitPending,
      commitState,
      markSyncedIfClean,
      updateSyncStatus,
    ]
  );

  const requeueCoreWord = useCallback(
    (wordId: string) => {
      const cleanId = wordId.trim();
      if (!cleanId) return;
      const nowIso = new Date().toISOString();
      const existing = stateRef.current.progress[cleanId];
      const nextProgress: WordProgress = {
        box: 0,
        nextReviewAt: nowIso,
        lastReviewedAt: existing?.lastReviewedAt ?? nowIso,
        attempts: existing?.attempts ?? 0,
        correctCount: existing?.correctCount ?? 0,
        wrongCount: existing?.wrongCount ?? 0,
        streak: 0,
        learnedDate: existing?.learnedDate ?? formatLocalDate(),
        updatedAt: nowIso,
      };
      recordWordReview(cleanId, nextProgress);
    },
    [recordWordReview]
  );

  const updateSettings = useCallback(
    (partial: Partial<AppSettings>) => {
      commitState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
          profileId: prev.settings.profileId,
        },
        updatedAt: new Date().toISOString(),
      }));
    },
    [commitState]
  );

  const toggleStarred = useCallback(
    (wordId: string) => {
      commitState((prev) => {
        const current = prev.starredIds ?? [];
        const exists = current.includes(wordId);
        return {
          ...prev,
          starredIds: exists
            ? current.filter((id) => id !== wordId)
            : [...current, wordId],
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [commitState]
  );

  const switchProfile = useCallback(
    async (newProfileId: string): Promise<SwitchProfileResult> => {
      const cleanId = sanitizeProfileInput(newProfileId);
      if (!cleanId) {
        return {
          ok: false,
          profileId: activeProfileRef.current,
          error: '請輸入英數字、底線（_）或連字號（-）作為同步代號。',
        };
      }

      if (cleanId === activeProfileRef.current) {
        const synced = await syncNow();
        return { ok: synced || true, profileId: cleanId };
      }

      syncSeqRef.current += 1;
      inFlightSyncRef.current = null;
      if (unsubscribeRealtimeRef.current) {
        unsubscribeRealtimeRef.current();
        unsubscribeRealtimeRef.current = null;
      }

      setActiveProfileId(cleanId);
      activeProfileRef.current = cleanId;
      pendingRef.current = loadPendingSyncQueue(cleanId);
      const nextState = loadLocalState(cleanId);
      syncThemeStorageKey(nextState.settings.theme);
      stateRef.current = nextState;
      setState(nextState);
      updateSyncStatus(initialSyncStatus(pendingRef.current));

      await syncNow();
      return { ok: true, profileId: cleanId };
    },
    [syncNow, updateSyncStatus]
  );

  const exportJson = useCallback(() => {
    return exportStateJson(stateRef.current);
  }, []);

  const importJson = useCallback(
    (raw: string): ImportJsonResult => {
      const parsed = parseImportedStateJson(raw);
      if (!parsed.ok) {
        return { ok: false, error: parsed.error };
      }

      const targetProfile = activeProfileRef.current;
      const localAiKey = loadLocalAiKey();
      const imported = parsed.state;
      const nextState: AppState = {
        ...imported,
        settings: {
          ...imported.settings,
          profileId: targetProfile,
          aiApiKeyLocalOnly: localAiKey,
        },
        updatedAt: new Date().toISOString(),
      };

      commitState(() => nextState);

      const seq = ++syncSeqRef.current;
      inFlightSyncRef.current = null;

      const nextQueue: PendingSyncQueue = {
        progressIds: Object.keys(nextState.progress),
        dailyLogDates: Object.keys(nextState.dailyLogs),
        writingIds: nextState.writings.map((w) => w.id),
        deletedWritingIds: [],
        checkinQuarters: Object.keys(nextState.checkins) as QuarterId[],
        harvestedLemmas: Object.keys(nextState.harvestedWords ?? {}),
      };
      commitPending(targetProfile, () => nextQueue);
      updateSyncStatus({
        ...syncStatusRef.current,
        pendingCount: countPending(nextQueue),
      });

      void (async () => {
        const resetRes = await resetProfileRemote(targetProfile);
        if (
          activeProfileRef.current !== targetProfile ||
          syncSeqRef.current !== seq
        ) {
          return;
        }
        if (!resetRes.ok) {
          applySyncErrorStatus(targetProfile, resetRes);
          return;
        }

        const pushRes = await pushFullState(targetProfile, nextState);
        if (
          activeProfileRef.current !== targetProfile ||
          syncSeqRef.current !== seq
        ) {
          return;
        }
        if (pushRes.ok) {
          const importedHarvestedLemmas = Object.keys(
            nextState.harvestedWords ?? {}
          );
          const harvestedDeferred =
            isHarvestedTableUnavailable() && importedHarvestedLemmas.length > 0;
          const hasImportedRows =
            Object.keys(nextState.progress).length > 0 ||
            Object.keys(nextState.dailyLogs).length > 0 ||
            nextState.writings.length > 0 ||
            Object.keys(nextState.checkins).length > 0 ||
            (!isHarvestedTableUnavailable() &&
              importedHarvestedLemmas.length > 0);
          setHadCloudSync(targetProfile, hasImportedRows);
          commitPending(targetProfile, () => ({
            ...createEmptyPendingQueue(),
            harvestedLemmas: harvestedDeferred ? importedHarvestedLemmas : [],
          }));
          markSyncedIfClean(targetProfile);
        } else {
          applySyncErrorStatus(targetProfile, pushRes);
        }
      })();

      return { ok: true };
    },
    [
      applySyncErrorStatus,
      commitPending,
      commitState,
      markSyncedIfClean,
      updateSyncStatus,
    ]
  );

  const resetActiveProfile = useCallback(
    async (options?: ResetProfileOptions): Promise<ResetProfileResult> => {
      const targetProfile = activeProfileRef.current;
      syncSeqRef.current += 1;
      inFlightSyncRef.current = null;
      const remoteRes = await resetProfileRemote(targetProfile);

      if (activeProfileRef.current !== targetProfile) {
        return {
          ok: false,
          cloudCleared: false,
          error: '同步代號已切換，已取消重設。',
        };
      }

      if (!remoteRes.ok && !remoteRes.offline) {
        return {
          ok: false,
          cloudCleared: false,
          error: remoteRes.error,
        };
      }

      const shouldClearAiKey = Boolean(options?.clearAiKey);
      clearLocalProfile(targetProfile, { clearAiKey: shouldClearAiKey });
      pendingRef.current = createEmptyPendingQueue();

      const fresh = createDefaultAppState(targetProfile);
      fresh.settings.aiApiKeyLocalOnly = shouldClearAiKey ? '' : loadLocalAiKey();
      syncThemeStorageKey(fresh.settings.theme);
      stateRef.current = fresh;
      setState(fresh);

      if (remoteRes.ok) {
        updateSyncStatus({
          state: 'synced',
          label: '已同步',
          lastSyncedAt: new Date().toISOString(),
          pendingCount: 0,
        });
        return { ok: true, cloudCleared: true };
      }

      updateSyncStatus({
        state: 'offline',
        label: remoteRes.missingSchema
          ? MISSING_SCHEMA_STATUS_LABEL
          : OFFLINE_STATUS_LABEL,
        pendingCount: 0,
      });
      return { ok: true, cloudCleared: false, offline: true };
    },
    [updateSyncStatus]
  );

  const value = useMemo<AppStoreContextValue>(
    () => ({
      state,
      syncStatus,
      hydrated,
      recordWordReview,
      recordSessionComplete,
      saveWriting,
      deleteWriting,
      saveCheckin,
      harvestWord,
      dismissHarvestedWord,
      requeueCoreWord,
      updateSettings,
      toggleStarred,
      switchProfile,
      syncNow,
      exportJson,
      importJson,
      resetActiveProfile,
    }),
    [
      state,
      syncStatus,
      hydrated,
      recordWordReview,
      recordSessionComplete,
      saveWriting,
      deleteWriting,
      saveCheckin,
      harvestWord,
      dismissHarvestedWord,
      requeueCoreWord,
      updateSettings,
      toggleStarred,
      switchProfile,
      syncNow,
      exportJson,
      importJson,
      resetActiveProfile,
    ]
  );

  return (
    <AppStoreContext.Provider value={value}>
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside <AppStoreProvider>.');
  }
  return ctx;
}
