import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AppState,
  BoxLevel,
  DailyLog,
  HarvestedWord,
  HarvestedWordStatus,
  QuarterId,
  QuarterlyCheckin,
  SessionMode,
  TopicId,
  WordProgress,
  WritingEntry,
} from '../types/ielts';
import { normalizeHarvestLemma, normalizeProfileId } from './storage';

export const SUPABASE_URL = 'https://zwrnjqzagbepowsiwzyf.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_H29ZE872GW5lh5jo41_m3w_9uiX-Ah1';
export const OFFLINE_STATUS_LABEL = '離線中 · 本機已安全儲存（連網後自動同步）';
export const MISSING_SCHEMA_STATUS_LABEL = '未建立雲端表 · 本機已安全儲存';

const TABLES = {
  progress: 'ielts8_progress',
  dailyLogs: 'ielts8_daily_logs',
  writing: 'ielts8_writing',
  checkins: 'ielts8_checkins',
  harvestedWords: 'ielts8_harvested_words',
} as const;

export interface RemoteStateSlice {
  progress: Record<string, WordProgress>;
  dailyLogs: Record<string, DailyLog>;
  writings: WritingEntry[];
  checkins: Partial<Record<QuarterId, QuarterlyCheckin>>;
  harvestedWords?: Record<string, HarvestedWord>;
}

export type SyncOpResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; offline: boolean; missingSchema?: boolean; error: string };

export interface RealtimeCallbacks {
  onProgressUpsert?: (wordId: string, progress: WordProgress) => void;
  onProgressDelete?: (wordId: string) => void;
  onDailyLogUpsert?: (log: DailyLog) => void;
  onDailyLogDelete?: (logDate: string) => void;
  onWritingUpsert?: (entry: WritingEntry) => void;
  onWritingDelete?: (writingId: string) => void;
  onCheckinUpsert?: (checkin: QuarterlyCheckin) => void;
  onCheckinDelete?: (quarter: QuarterId) => void;
  onHarvestedWordUpsert?: (word: HarvestedWord) => void;
  onHarvestedWordDelete?: (lemma: string) => void;
  onStatusChange?: (status: string) => void;
}

interface ProgressRow {
  profile_id: string;
  word_id: string;
  box: number;
  next_review_at: string;
  last_reviewed_at: string;
  attempts: number;
  correct_count: number;
  wrong_count: number;
  streak: number;
  learned_date: string;
  updated_at: string;
}

interface DailyLogRow {
  profile_id: string;
  log_date: string;
  mode: SessionMode;
  cards_reviewed: number;
  new_words_learned: number;
  correct_count: number;
  total_attempts: number;
  duration_sec: number;
  updated_at: string;
}

interface WritingRow {
  id: string;
  profile_id: string;
  entry_date: string;
  topic: TopicId;
  prompt_title: string;
  target_word_ids: string[];
  used_word_ids: string[];
  content: string;
  word_count: number;
  ai_feedback: string | null;
  created_at: string;
  updated_at: string;
}

interface CheckinRow {
  profile_id: string;
  quarter: QuarterId;
  vocab_estimate: number | null;
  unknown_per_300: number | null;
  listening: number | null;
  reading: number | null;
  writing: number | null;
  speaking: number | null;
  notes: string;
  updated_at: string;
}

interface HarvestedWordRow {
  profile_id: string;
  lemma: string;
  surface_word: string;
  source_sentence: string;
  source_word_id: string | null;
  status: HarvestedWordStatus;
  published_word_id: string | null;
  created_at: string;
  updated_at: string;
}

let cachedClient: SupabaseClient | null = null;
let overrideClient: SupabaseClient | null = null;
let remoteSchemaUnavailable = false;
let harvestedTableUnavailable = false;

export function isRemoteSchemaUnavailable(): boolean {
  return remoteSchemaUnavailable;
}

export function clearRemoteSchemaUnavailable(): void {
  remoteSchemaUnavailable = false;
}

export function isHarvestedTableUnavailable(): boolean {
  return harvestedTableUnavailable;
}

export function clearHarvestedTableUnavailable(): void {
  harvestedTableUnavailable = false;
}

export function setSupabaseClientOverride(client: SupabaseClient | null): void {
  overrideClient = client;
  remoteSchemaUnavailable = false;
  harvestedTableUnavailable = false;
}

export function getSupabaseClient(explicitClient?: SupabaseClient): SupabaseClient | null {
  if (explicitClient) return explicitClient;
  if (overrideClient) return overrideClient;
  if (!cachedClient) {
    try {
      cachedClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
    } catch {
      return null;
    }
  }
  return cachedClient;
}

function isBrowserOffline(): boolean {
  try {
    return typeof navigator !== 'undefined' && navigator.onLine === false;
  } catch {
    return false;
  }
}

interface SupabaseLikeError {
  code?: string;
  status?: number;
  message?: string;
  details?: string;
  hint?: string;
}

function classifySyncError(err: unknown): {
  offline: boolean;
  missingSchema: boolean;
  error: string;
} {
  if (isBrowserOffline()) {
    return { offline: true, missingSchema: false, error: OFFLINE_STATUS_LABEL };
  }

  const e = (err && typeof err === 'object' ? err : {}) as SupabaseLikeError;
  const code = String(e.code ?? '').toUpperCase();
  const status = typeof e.status === 'number' ? e.status : undefined;
  const text = `${e.message ?? ''} ${e.details ?? ''} ${e.hint ?? ''} ${
    err instanceof Error ? err.message : typeof err === 'string' ? err : ''
  }`.toLowerCase();

  const missingSchema =
    code === 'PGRST205' ||
    code === '42P01' ||
    status === 404 ||
    text.includes('could not find the table') ||
    text.includes('schema cache') ||
    text.includes('does not exist') ||
    text.includes('404');

  if (missingSchema) {
    return {
      offline: true,
      missingSchema: true,
      error: MISSING_SCHEMA_STATUS_LABEL,
    };
  }

  const networkFailure =
    text.includes('failed to fetch') ||
    text.includes('networkerror') ||
    text.includes('load failed') ||
    text.includes('network') ||
    text.includes('aborterror') ||
    text.includes('timeout') ||
    text.includes('err_internet_disconnected') ||
    text.includes('fetch') ||
    status === 0 ||
    status === 502 ||
    status === 503 ||
    status === 504;

  if (networkFailure) {
    return { offline: true, missingSchema: false, error: OFFLINE_STATUS_LABEL };
  }

  return {
    offline: false,
    missingSchema: false,
    error: e.message || '雲端同步暫時失敗，已儲存於本機。',
  };
}

function offlineFailure<T = void>(
  missingSchema = false
): SyncOpResult<T> {
  return {
    ok: false,
    offline: true,
    missingSchema,
    error: missingSchema ? MISSING_SCHEMA_STATUS_LABEL : OFFLINE_STATUS_LABEL,
  };
}

function toTimestamp(iso: string | undefined): number {
  if (!iso) return -Infinity;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? -Infinity : parsed;
}

function pickNewer<T extends { updatedAt: string }>(
  localItem: T | undefined,
  remoteItem: T | undefined
): T | undefined {
  if (!localItem) return remoteItem;
  if (!remoteItem) return localItem;
  return toTimestamp(remoteItem.updatedAt) >= toTimestamp(localItem.updatedAt)
    ? remoteItem
    : localItem;
}

/**
 * Monotonic merge for same-day DailyLogs so multi-device offline sessions never
 * downgrade `daily10` back to `floor2` or lose higher session counts.
 */
export function mergeDailyLog(
  localLog: DailyLog | undefined,
  remoteLog: DailyLog | undefined
): DailyLog | undefined {
  if (!localLog) return remoteLog;
  if (!remoteLog) return localLog;

  const newer =
    toTimestamp(remoteLog.updatedAt) >= toTimestamp(localLog.updatedAt)
      ? remoteLog
      : localLog;
  const mergedTotalAttempts = Math.max(
    localLog.totalAttempts,
    remoteLog.totalAttempts
  );
  const mergedCorrectCount = Math.min(
    mergedTotalAttempts,
    Math.max(localLog.correctCount, remoteLog.correctCount)
  );

  return {
    date: newer.date,
    mode:
      localLog.mode === 'daily10' || remoteLog.mode === 'daily10'
        ? 'daily10'
        : 'floor2',
    cardsReviewed: Math.max(localLog.cardsReviewed, remoteLog.cardsReviewed),
    newWordsLearned: Math.max(
      localLog.newWordsLearned,
      remoteLog.newWordsLearned
    ),
    correctCount: mergedCorrectCount,
    totalAttempts: mergedTotalAttempts,
    durationSec: Math.max(localLog.durationSec, remoteLog.durationSec),
    updatedAt: newer.updatedAt,
  };
}

function clampBox(box: number): BoxLevel {
  if (!Number.isFinite(box)) return 0;
  return Math.max(0, Math.min(5, Math.round(box))) as BoxLevel;
}

function mapProgressRow(row: ProgressRow): WordProgress {
  return {
    box: clampBox(row.box),
    nextReviewAt: row.next_review_at,
    lastReviewedAt: row.last_reviewed_at,
    attempts: row.attempts ?? 0,
    correctCount: row.correct_count ?? 0,
    wrongCount: row.wrong_count ?? 0,
    streak: row.streak ?? 0,
    learnedDate: row.learned_date,
    updatedAt: row.updated_at,
  };
}

function toProgressRow(
  profileId: string,
  wordId: string,
  progress: WordProgress
): ProgressRow {
  return {
    profile_id: normalizeProfileId(profileId),
    word_id: wordId,
    box: progress.box,
    next_review_at: progress.nextReviewAt,
    last_reviewed_at: progress.lastReviewedAt,
    attempts: progress.attempts,
    correct_count: progress.correctCount,
    wrong_count: progress.wrongCount,
    streak: progress.streak,
    learned_date: progress.learnedDate,
    updated_at: progress.updatedAt,
  };
}

function mapDailyLogRow(row: DailyLogRow): DailyLog {
  return {
    date: row.log_date,
    mode: row.mode === 'daily10' ? 'daily10' : 'floor2',
    cardsReviewed: row.cards_reviewed ?? 0,
    newWordsLearned: row.new_words_learned ?? 0,
    correctCount: row.correct_count ?? 0,
    totalAttempts: row.total_attempts ?? 0,
    durationSec: row.duration_sec ?? 0,
    updatedAt: row.updated_at,
  };
}

function toDailyLogRow(profileId: string, log: DailyLog): DailyLogRow {
  return {
    profile_id: normalizeProfileId(profileId),
    log_date: log.date,
    mode: log.mode,
    cards_reviewed: log.cardsReviewed,
    new_words_learned: log.newWordsLearned,
    correct_count: log.correctCount,
    total_attempts: log.totalAttempts,
    duration_sec: log.durationSec,
    updated_at: log.updatedAt,
  };
}

function mapWritingRow(row: WritingRow): WritingEntry {
  const entry: WritingEntry = {
    id: row.id,
    date: row.entry_date,
    topic: row.topic,
    promptTitle: row.prompt_title,
    targetWordIds: Array.isArray(row.target_word_ids) ? row.target_word_ids : [],
    usedWordIds: Array.isArray(row.used_word_ids) ? row.used_word_ids : [],
    content: row.content ?? '',
    wordCount: row.word_count ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (typeof row.ai_feedback === 'string' && row.ai_feedback.length > 0) {
    entry.aiFeedback = row.ai_feedback;
  }
  return entry;
}

function toWritingRow(profileId: string, entry: WritingEntry): WritingRow {
  return {
    id: entry.id,
    profile_id: normalizeProfileId(profileId),
    entry_date: entry.date,
    topic: entry.topic,
    prompt_title: entry.promptTitle,
    target_word_ids: entry.targetWordIds,
    used_word_ids: entry.usedWordIds,
    content: entry.content,
    word_count: entry.wordCount,
    ai_feedback: entry.aiFeedback ?? null,
    created_at: entry.createdAt,
    updated_at: entry.updatedAt,
  };
}

function mapCheckinRow(row: CheckinRow): QuarterlyCheckin {
  const checkin: QuarterlyCheckin = {
    quarter: row.quarter,
    notes: row.notes ?? '',
    updatedAt: row.updated_at,
  };
  if (typeof row.vocab_estimate === 'number') checkin.vocabEstimate = row.vocab_estimate;
  if (typeof row.unknown_per_300 === 'number') checkin.unknownPer300 = row.unknown_per_300;
  if (typeof row.listening === 'number') checkin.listening = row.listening;
  if (typeof row.reading === 'number') checkin.reading = row.reading;
  if (typeof row.writing === 'number') checkin.writing = row.writing;
  if (typeof row.speaking === 'number') checkin.speaking = row.speaking;
  return checkin;
}

function toCheckinRow(profileId: string, checkin: QuarterlyCheckin): CheckinRow {
  return {
    profile_id: normalizeProfileId(profileId),
    quarter: checkin.quarter,
    vocab_estimate: checkin.vocabEstimate ?? null,
    unknown_per_300: checkin.unknownPer300 ?? null,
    listening: checkin.listening ?? null,
    reading: checkin.reading ?? null,
    writing: checkin.writing ?? null,
    speaking: checkin.speaking ?? null,
    notes: checkin.notes ?? '',
    updated_at: checkin.updatedAt,
  };
}

function mapHarvestedWordRow(row: HarvestedWordRow): HarvestedWord {
  const lemma =
    normalizeHarvestLemma(row.lemma) || row.lemma.trim().toLowerCase();
  const status: HarvestedWordStatus =
    row.status === 'published' || row.status === 'dismissed'
      ? row.status
      : 'pending';
  const word: HarvestedWord = {
    lemma,
    surfaceWord: row.surface_word?.trim() || lemma,
    sourceSentence: row.source_sentence ?? '',
    status,
    createdAt: row.created_at || row.updated_at,
    updatedAt: row.updated_at,
  };
  if (typeof row.source_word_id === 'string' && row.source_word_id.trim()) {
    word.sourceWordId = row.source_word_id.trim();
  }
  if (typeof row.published_word_id === 'string' && row.published_word_id.trim()) {
    word.publishedWordId = row.published_word_id.trim();
  }
  return word;
}

function toHarvestedWordRow(
  profileId: string,
  word: HarvestedWord
): HarvestedWordRow {
  const lemma =
    normalizeHarvestLemma(word.lemma) || word.lemma.trim().toLowerCase();
  return {
    profile_id: normalizeProfileId(profileId),
    lemma,
    surface_word: word.surfaceWord?.trim() || lemma,
    source_sentence: word.sourceSentence ?? '',
    source_word_id: word.sourceWordId ?? null,
    status: word.status,
    published_word_id: word.publishedWordId ?? null,
    created_at: word.createdAt,
    updated_at: word.updatedAt,
  };
}

function sortWritings(entries: WritingEntry[]): WritingEntry[] {
  return [...entries].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    const tsDiff = toTimestamp(b.updatedAt) - toTimestamp(a.updatedAt);
    if (tsDiff !== 0) return tsDiff;
    return a.id.localeCompare(b.id);
  });
}

/** Deterministic Last-Write-Wins merge across all 5 synced entity collections. */
export function mergeStates(
  local: AppState,
  remote: Partial<AppState> | RemoteStateSlice
): AppState {
  const remoteProgress = remote.progress ?? {};
  const mergedProgress: Record<string, WordProgress> = {};
  const progressKeys = new Set([
    ...Object.keys(local.progress),
    ...Object.keys(remoteProgress),
  ]);
  for (const key of progressKeys) {
    const winner = pickNewer(local.progress[key], remoteProgress[key]);
    if (winner) mergedProgress[key] = winner;
  }

  const remoteLogs = remote.dailyLogs ?? {};
  const mergedLogs: Record<string, DailyLog> = {};
  const logKeys = new Set([
    ...Object.keys(local.dailyLogs),
    ...Object.keys(remoteLogs),
  ]);
  for (const key of logKeys) {
    const winner = mergeDailyLog(local.dailyLogs[key], remoteLogs[key]);
    if (winner) mergedLogs[key] = winner;
  }

  const writingsMap = new Map<string, WritingEntry>();
  for (const item of local.writings) {
    writingsMap.set(item.id, item);
  }
  for (const item of remote.writings ?? []) {
    const winner = pickNewer(writingsMap.get(item.id), item);
    if (winner) writingsMap.set(item.id, winner);
  }

  const remoteCheckins = remote.checkins ?? {};
  const mergedCheckins: Partial<Record<QuarterId, QuarterlyCheckin>> = {};
  const quarterKeys = new Set([
    ...Object.keys(local.checkins),
    ...Object.keys(remoteCheckins),
  ]) as Set<QuarterId>;
  for (const q of quarterKeys) {
    const winner = pickNewer(local.checkins[q], remoteCheckins[q]);
    if (winner) mergedCheckins[q] = winner;
  }

  const localHarvested = local.harvestedWords ?? {};
  const remoteHarvested = remote.harvestedWords ?? {};
  const mergedHarvested: Record<string, HarvestedWord> = {};
  const harvestedKeys = new Set([
    ...Object.keys(localHarvested),
    ...Object.keys(remoteHarvested),
  ]);
  for (const key of harvestedKeys) {
    const winner = pickNewer(localHarvested[key], remoteHarvested[key]);
    if (winner) mergedHarvested[winner.lemma || key] = winner;
  }

  const remoteUpdatedAt = 'updatedAt' in remote ? remote.updatedAt : undefined;
  const maxUpdatedTs = Math.max(
    toTimestamp(local.updatedAt),
    toTimestamp(remoteUpdatedAt)
  );

  return {
    progress: mergedProgress,
    dailyLogs: mergedLogs,
    writings: sortWritings(Array.from(writingsMap.values())),
    checkins: mergedCheckins,
    harvestedWords: mergedHarvested,
    settings: local.settings,
    starredIds: local.starredIds ?? [],
    ...(Number.isFinite(maxUpdatedTs) && maxUpdatedTs > -Infinity
      ? { updatedAt: new Date(maxUpdatedTs).toISOString() }
      : {}),
  };
}

async function safeQuery<T>(
  thunk: () => PromiseLike<{ data?: T | null; error: unknown }>
): Promise<{ data: T | null; error: unknown }> {
  try {
    const res = await thunk();
    return { data: (res.data ?? null) as T | null, error: res.error ?? null };
  } catch (err) {
    return { data: null, error: err };
  }
}

async function executeSupabaseCall<T>(
  explicitClient: SupabaseClient | undefined,
  fn: (client: SupabaseClient) => Promise<{ data?: T; error: unknown }>
): Promise<SyncOpResult<T>> {
  if (remoteSchemaUnavailable) {
    return offlineFailure<T>(true);
  }
  if (isBrowserOffline()) {
    return offlineFailure<T>(false);
  }
  const client = getSupabaseClient(explicitClient);
  if (!client) {
    return offlineFailure<T>(false);
  }
  try {
    const { data, error } = await fn(client);
    if (error) {
      const classified = classifySyncError(error);
      if (classified.missingSchema) {
        remoteSchemaUnavailable = true;
      }
      return { ok: false, ...classified };
    }
    remoteSchemaUnavailable = false;
    return { ok: true, data: data as T };
  } catch (err) {
    const classified = classifySyncError(err);
    if (classified.missingSchema) {
      remoteSchemaUnavailable = true;
    }
    return { ok: false, ...classified };
  }
}

async function executeHarvestedSupabaseCall<T>(
  explicitClient: SupabaseClient | undefined,
  fn: (client: SupabaseClient) => Promise<{ data?: T; error: unknown }>
): Promise<SyncOpResult<T>> {
  if (remoteSchemaUnavailable || harvestedTableUnavailable) {
    return offlineFailure<T>(true);
  }
  if (isBrowserOffline()) {
    return offlineFailure<T>(false);
  }
  const client = getSupabaseClient(explicitClient);
  if (!client) {
    return offlineFailure<T>(false);
  }
  try {
    const { data, error } = await fn(client);
    if (error) {
      const classified = classifySyncError(error);
      if (classified.missingSchema) {
        harvestedTableUnavailable = true;
      }
      return { ok: false, ...classified };
    }
    harvestedTableUnavailable = false;
    return { ok: true, data: data as T };
  } catch (err) {
    const classified = classifySyncError(err);
    if (classified.missingSchema) {
      harvestedTableUnavailable = true;
    }
    return { ok: false, ...classified };
  }
}

export async function pullRemoteState(
  profileId: string,
  client?: SupabaseClient
): Promise<SyncOpResult<RemoteStateSlice>> {
  // Explicit/initial pull probes the schema fresh so newly created tables recover cleanly.
  remoteSchemaUnavailable = false;
  harvestedTableUnavailable = false;
  if (isBrowserOffline()) {
    return offlineFailure<RemoteStateSlice>(false);
  }
  const db = getSupabaseClient(client);
  if (!db) {
    return offlineFailure<RemoteStateSlice>(false);
  }

  const pid = normalizeProfileId(profileId);
  try {
    const [progRes, logsRes, writingRes, checkinsRes, harvestedRes] =
      await Promise.all([
        safeQuery(() =>
          db.from(TABLES.progress).select('*').eq('profile_id', pid)
        ),
        safeQuery(() =>
          db.from(TABLES.dailyLogs).select('*').eq('profile_id', pid)
        ),
        safeQuery(() =>
          db
            .from(TABLES.writing)
            .select('*')
            .eq('profile_id', pid)
            .order('entry_date', { ascending: false })
            .order('updated_at', { ascending: false })
        ),
        safeQuery(() =>
          db.from(TABLES.checkins).select('*').eq('profile_id', pid)
        ),
        safeQuery(() =>
          db.from(TABLES.harvestedWords).select('*').eq('profile_id', pid)
        ),
      ]);

    const firstCoreError =
      progRes.error || logsRes.error || writingRes.error || checkinsRes.error;
    if (firstCoreError) {
      const classified = classifySyncError(firstCoreError);
      if (classified.missingSchema) {
        remoteSchemaUnavailable = true;
      }
      if (harvestedRes.error && classifySyncError(harvestedRes.error).missingSchema) {
        harvestedTableUnavailable = true;
      }
      return { ok: false, ...classified };
    }

    remoteSchemaUnavailable = false;

    const progress: Record<string, WordProgress> = {};
    for (const row of (progRes.data ?? []) as ProgressRow[]) {
      if (row.word_id) progress[row.word_id] = mapProgressRow(row);
    }

    const dailyLogs: Record<string, DailyLog> = {};
    for (const row of (logsRes.data ?? []) as DailyLogRow[]) {
      if (row.log_date) dailyLogs[row.log_date] = mapDailyLogRow(row);
    }

    const writings = sortWritings(
      ((writingRes.data ?? []) as WritingRow[]).map(mapWritingRow)
    );

    const checkins: Partial<Record<QuarterId, QuarterlyCheckin>> = {};
    for (const row of (checkinsRes.data ?? []) as CheckinRow[]) {
      if (row.quarter) checkins[row.quarter] = mapCheckinRow(row);
    }

    const harvestedWords: Record<string, HarvestedWord> = {};
    if (harvestedRes.error) {
      const harvestedClassified = classifySyncError(harvestedRes.error);
      if (harvestedClassified.missingSchema) {
        // 5th table not yet migrated: keep core 4 tables healthy and return ok: true.
        harvestedTableUnavailable = true;
      } else {
        return { ok: false, ...harvestedClassified };
      }
    } else {
      harvestedTableUnavailable = false;
      for (const row of (harvestedRes.data ?? []) as HarvestedWordRow[]) {
        if (!row.lemma) continue;
        const mapped = mapHarvestedWordRow(row);
        if (mapped.lemma) harvestedWords[mapped.lemma] = mapped;
      }
    }

    return {
      ok: true,
      data: { progress, dailyLogs, writings, checkins, harvestedWords },
    };
  } catch (err) {
    const classified = classifySyncError(err);
    if (classified.missingSchema) {
      remoteSchemaUnavailable = true;
    }
    return { ok: false, ...classified };
  }
}

export async function pushWordProgressBatch(
  profileId: string,
  entries: ReadonlyArray<{ wordId: string; progress: WordProgress }>,
  client?: SupabaseClient
): Promise<SyncOpResult> {
  if (entries.length === 0) return { ok: true, data: undefined };
  const rows = entries.map(({ wordId, progress }) =>
    toProgressRow(profileId, wordId, progress)
  );
  return executeSupabaseCall(client, async (db) => {
    const { error } = await db
      .from(TABLES.progress)
      .upsert(rows, { onConflict: 'profile_id,word_id' });
    return { error };
  });
}

export async function pushWordProgress(
  profileId: string,
  wordId: string,
  progress: WordProgress,
  client?: SupabaseClient
): Promise<SyncOpResult> {
  return pushWordProgressBatch(profileId, [{ wordId, progress }], client);
}

export async function pushDailyLogBatch(
  profileId: string,
  logs: readonly DailyLog[],
  client?: SupabaseClient
): Promise<SyncOpResult> {
  if (logs.length === 0) return { ok: true, data: undefined };
  const rows = logs.map((log) => toDailyLogRow(profileId, log));
  return executeSupabaseCall(client, async (db) => {
    const { error } = await db
      .from(TABLES.dailyLogs)
      .upsert(rows, { onConflict: 'profile_id,log_date' });
    return { error };
  });
}

export async function pushDailyLog(
  profileId: string,
  log: DailyLog,
  client?: SupabaseClient
): Promise<SyncOpResult> {
  return pushDailyLogBatch(profileId, [log], client);
}

export async function pushWritingBatch(
  profileId: string,
  entries: readonly WritingEntry[],
  client?: SupabaseClient
): Promise<SyncOpResult> {
  if (entries.length === 0) return { ok: true, data: undefined };
  const rows = entries.map((entry) => toWritingRow(profileId, entry));
  return executeSupabaseCall(client, async (db) => {
    const { error } = await db
      .from(TABLES.writing)
      .upsert(rows, { onConflict: 'id' });
    return { error };
  });
}

export async function pushWritingEntry(
  profileId: string,
  entry: WritingEntry,
  client?: SupabaseClient
): Promise<SyncOpResult> {
  return pushWritingBatch(profileId, [entry], client);
}

export async function deleteWritingBatchRemote(
  profileId: string,
  writingIds: readonly string[],
  client?: SupabaseClient
): Promise<SyncOpResult> {
  if (writingIds.length === 0) return { ok: true, data: undefined };
  const pid = normalizeProfileId(profileId);
  return executeSupabaseCall(client, async (db) => {
    const { error } = await db
      .from(TABLES.writing)
      .delete()
      .eq('profile_id', pid)
      .in('id', [...writingIds]);
    return { error };
  });
}

export async function deleteWritingEntryRemote(
  profileId: string,
  writingId: string,
  client?: SupabaseClient
): Promise<SyncOpResult> {
  return deleteWritingBatchRemote(profileId, [writingId], client);
}

export async function pushCheckinBatch(
  profileId: string,
  checkins: readonly QuarterlyCheckin[],
  client?: SupabaseClient
): Promise<SyncOpResult> {
  if (checkins.length === 0) return { ok: true, data: undefined };
  const rows = checkins.map((c) => toCheckinRow(profileId, c));
  return executeSupabaseCall(client, async (db) => {
    const { error } = await db
      .from(TABLES.checkins)
      .upsert(rows, { onConflict: 'profile_id,quarter' });
    return { error };
  });
}

export async function pushCheckin(
  profileId: string,
  checkin: QuarterlyCheckin,
  client?: SupabaseClient
): Promise<SyncOpResult> {
  return pushCheckinBatch(profileId, [checkin], client);
}

export async function pushHarvestedWordBatch(
  profileId: string,
  words: readonly HarvestedWord[],
  client?: SupabaseClient
): Promise<SyncOpResult> {
  if (words.length === 0) return { ok: true, data: undefined };
  const rows = words.map((word) => toHarvestedWordRow(profileId, word));
  return executeHarvestedSupabaseCall(client, async (db) => {
    const { error } = await db
      .from(TABLES.harvestedWords)
      .upsert(rows, { onConflict: 'profile_id,lemma' });
    return { error };
  });
}

export async function pushHarvestedWord(
  profileId: string,
  word: HarvestedWord,
  client?: SupabaseClient
): Promise<SyncOpResult> {
  return pushHarvestedWordBatch(profileId, [word], client);
}

export async function deleteHarvestedWordRemote(
  profileId: string,
  lemma: string,
  client?: SupabaseClient
): Promise<SyncOpResult> {
  const normalized = normalizeHarvestLemma(lemma);
  if (!normalized) return { ok: true, data: undefined };
  const pid = normalizeProfileId(profileId);
  return executeHarvestedSupabaseCall(client, async (db) => {
    const { error } = await db
      .from(TABLES.harvestedWords)
      .delete()
      .eq('profile_id', pid)
      .eq('lemma', normalized);
    return { error };
  });
}

export async function pushFullState(
  profileId: string,
  state: AppState,
  client?: SupabaseClient
): Promise<SyncOpResult> {
  if (remoteSchemaUnavailable) {
    return offlineFailure(true);
  }
  if (isBrowserOffline()) {
    return offlineFailure(false);
  }
  const db = getSupabaseClient(client);
  if (!db) {
    return offlineFailure(false);
  }

  const progressEntries = Object.entries(state.progress).map(([wordId, progress]) => ({
    wordId,
    progress,
  }));
  const dailyLogs = Object.values(state.dailyLogs);
  const writings = state.writings;
  const checkins = Object.values(state.checkins).filter(
    (item): item is QuarterlyCheckin => Boolean(item)
  );
  const harvestedWords = Object.values(state.harvestedWords ?? {});

  const [progRes, logsRes, writingRes, checkinsRes, harvestedRes] =
    await Promise.all([
      pushWordProgressBatch(profileId, progressEntries, db),
      pushDailyLogBatch(profileId, dailyLogs, db),
      pushWritingBatch(profileId, writings, db),
      pushCheckinBatch(profileId, checkins, db),
      pushHarvestedWordBatch(profileId, harvestedWords, db),
    ]);

  const coreFailure = [progRes, logsRes, writingRes, checkinsRes].find(
    (res) => !res.ok
  );
  if (coreFailure) return coreFailure;

  if (!harvestedRes.ok) {
    if (harvestedRes.missingSchema) {
      // Tolerate unmigrated 5th table so core 4 tables still succeed cleanly.
      return { ok: true, data: undefined };
    }
    return harvestedRes;
  }

  return { ok: true, data: undefined };
}

export async function resetProfileRemote(
  profileId: string,
  client?: SupabaseClient
): Promise<SyncOpResult> {
  // Explicit reset probes the schema fresh in case tables were created during this session.
  remoteSchemaUnavailable = false;
  harvestedTableUnavailable = false;
  if (isBrowserOffline()) {
    return offlineFailure(false);
  }
  const db = getSupabaseClient(client);
  if (!db) {
    return offlineFailure(false);
  }

  const pid = normalizeProfileId(profileId);
  try {
    const [progRes, logsRes, writingRes, checkinsRes, harvestedRes] =
      await Promise.all([
        safeQuery(() =>
          db.from(TABLES.progress).delete().eq('profile_id', pid)
        ),
        safeQuery(() =>
          db.from(TABLES.dailyLogs).delete().eq('profile_id', pid)
        ),
        safeQuery(() =>
          db.from(TABLES.writing).delete().eq('profile_id', pid)
        ),
        safeQuery(() =>
          db.from(TABLES.checkins).delete().eq('profile_id', pid)
        ),
        safeQuery(() =>
          db.from(TABLES.harvestedWords).delete().eq('profile_id', pid)
        ),
      ]);

    const firstCoreError =
      progRes.error || logsRes.error || writingRes.error || checkinsRes.error;
    if (firstCoreError) {
      const classified = classifySyncError(firstCoreError);
      if (classified.missingSchema) {
        remoteSchemaUnavailable = true;
      }
      if (harvestedRes.error && classifySyncError(harvestedRes.error).missingSchema) {
        harvestedTableUnavailable = true;
      }
      return { ok: false, ...classified };
    }

    remoteSchemaUnavailable = false;

    if (harvestedRes.error) {
      const harvestedClassified = classifySyncError(harvestedRes.error);
      if (harvestedClassified.missingSchema) {
        harvestedTableUnavailable = true;
        return { ok: true, data: undefined };
      }
      return { ok: false, ...harvestedClassified };
    }

    harvestedTableUnavailable = false;
    return { ok: true, data: undefined };
  } catch (err) {
    const classified = classifySyncError(err);
    if (classified.missingSchema) {
      remoteSchemaUnavailable = true;
    }
    return { ok: false, ...classified };
  }
}

export function subscribeProfileRealtime(
  profileId: string,
  callbacks: RealtimeCallbacks,
  client?: SupabaseClient
): () => void {
  const db = getSupabaseClient(client);
  if (!db || isBrowserOffline() || remoteSchemaUnavailable) {
    return () => {};
  }

  const pid = normalizeProfileId(profileId);
  let channel: RealtimeChannel | null = null;

  try {
    const filter = `profile_id=eq.${pid}`;
    let builder = db
      .channel(`ielts8-profile-${pid}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLES.progress, filter },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Partial<ProgressRow> | null;
            if (oldRow?.profile_id && oldRow.profile_id !== pid) return;
            if (oldRow?.word_id) callbacks.onProgressDelete?.(oldRow.word_id);
            return;
          }
          const row = payload.new as ProgressRow | null;
          if (!row?.word_id || (row.profile_id && row.profile_id !== pid)) return;
          callbacks.onProgressUpsert?.(row.word_id, mapProgressRow(row));
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLES.dailyLogs, filter },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Partial<DailyLogRow> | null;
            if (oldRow?.profile_id && oldRow.profile_id !== pid) return;
            if (oldRow?.log_date) callbacks.onDailyLogDelete?.(oldRow.log_date);
            return;
          }
          const row = payload.new as DailyLogRow | null;
          if (!row?.log_date || (row.profile_id && row.profile_id !== pid)) return;
          callbacks.onDailyLogUpsert?.(mapDailyLogRow(row));
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLES.writing, filter },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Partial<WritingRow> | null;
            if (oldRow?.profile_id && oldRow.profile_id !== pid) return;
            if (oldRow?.id) callbacks.onWritingDelete?.(oldRow.id);
            return;
          }
          const row = payload.new as WritingRow | null;
          if (!row?.id || (row.profile_id && row.profile_id !== pid)) return;
          callbacks.onWritingUpsert?.(mapWritingRow(row));
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLES.checkins, filter },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Partial<CheckinRow> | null;
            if (oldRow?.profile_id && oldRow.profile_id !== pid) return;
            if (oldRow?.quarter) callbacks.onCheckinDelete?.(oldRow.quarter);
            return;
          }
          const row = payload.new as CheckinRow | null;
          if (!row?.quarter || (row.profile_id && row.profile_id !== pid)) return;
          callbacks.onCheckinUpsert?.(mapCheckinRow(row));
        }
      );

    if (!harvestedTableUnavailable) {
      builder = builder.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLES.harvestedWords, filter },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Partial<HarvestedWordRow> | null;
            if (oldRow?.profile_id && oldRow.profile_id !== pid) return;
            const lemma = oldRow?.lemma
              ? normalizeHarvestLemma(oldRow.lemma)
              : '';
            if (lemma) callbacks.onHarvestedWordDelete?.(lemma);
            return;
          }
          const row = payload.new as HarvestedWordRow | null;
          if (!row?.lemma || (row.profile_id && row.profile_id !== pid)) return;
          const mapped = mapHarvestedWordRow(row);
          if (mapped.lemma) callbacks.onHarvestedWordUpsert?.(mapped);
        }
      );
    }

    channel = builder.subscribe((status) => {
      callbacks.onStatusChange?.(status);
    });
  } catch {
    channel = null;
  }

  return () => {
    if (channel) {
      try {
        void db.removeChannel(channel);
      } catch {
        // Ignore teardown errors during unmount or offline transitions
      }
      channel = null;
    }
  };
}
