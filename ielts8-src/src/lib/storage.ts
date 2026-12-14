import type {
  AccentLocale,
  AiProvider,
  AppSettings,
  AppState,
  BoxLevel,
  DailyLog,
  HarvestedWord,
  HarvestedWordStatus,
  QuarterId,
  QuarterlyCheckin,
  SessionMode,
  SpeechRate,
  ThemePreference,
  TopicId,
  WordProgress,
  WritingEntry,
} from '../types/ielts';

export const DEFAULT_PROFILE_ID = 'default';
export const ACTIVE_PROFILE_STORAGE_KEY = 'ielts8:activeProfile';
export const AI_KEY_STORAGE_KEY = 'ielts8:aiKeyLocal';
export const THEME_STORAGE_KEY = 'ielts8_theme';

const VALID_TOPICS = new Set<TopicId>([
  'argument',
  'environment',
  'education',
  'technology',
  'health',
  'economy',
  'urban',
  'society',
]);

const VALID_QUARTERS = new Set<QuarterId>([
  '2026-12',
  '2027-Q1',
  '2027-Q2',
  '2027-Q3',
  '2027-Q4',
]);

const VALID_THEMES = new Set<ThemePreference>(['light', 'dark', 'system']);
const VALID_ACCENTS = new Set<AccentLocale>(['en-GB', 'en-US']);
const VALID_PROVIDERS = new Set<AiProvider>(['gemini', 'openai']);
const VALID_MODES = new Set<SessionMode>(['floor2', 'daily10']);
const VALID_HARVEST_STATUSES = new Set<HarvestedWordStatus>([
  'pending',
  'published',
  'dismissed',
]);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const DEFAULT_AI_MODELS: Record<AiProvider, string> = {
  gemini: 'gemini-2.5-flash',
  openai: 'gpt-4o-mini',
};

export const DEFAULT_GEMINI_SKILL_NAME = 'ielts8-examiner';

/** Normalize Gemini skill command name by stripping leading slashes and falling back when blank. */
export function normalizeGeminiSkillName(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_GEMINI_SKILL_NAME;
  const cleaned = raw.trim().replace(/^\/+/, '').trim();
  return cleaned || DEFAULT_GEMINI_SKILL_NAME;
}

/** Normalize optional BYOK custom API base URL to a trimmed string (empty when blank). */
export function normalizeAiCustomBaseUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim();
}

export interface PendingSyncQueue {
  progressIds: string[];
  dailyLogDates: string[];
  writingIds: string[];
  deletedWritingIds: string[];
  checkinQuarters: QuarterId[];
  harvestedLemmas: string[];
}

export type ParseImportResult =
  | { ok: true; state: AppState }
  | { ok: false; error: string };

/**
 * Normalize a harvested word lemma: lowercase + trim, fold smart quotes/dashes,
 * strip leading/trailing non-letter chars, retain internal hyphens/apostrophes,
 * and return empty string when no valid letters remain.
 */
export function normalizeHarvestLemma(raw: string): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/[’‘]/g, "'")
    .replace(/[‐‑–—]/g, '-')
    .trim()
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z]+$/g, '')
    .replace(/[^a-z'-]+/g, '')
    .replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (!cleaned || !/[a-z]/.test(cleaned)) return '';
  return cleaned.slice(0, 64);
}

/** Sanitize user-entered profile text to safe URL/storage identifier characters. */
export function sanitizeProfileInput(raw: string | null | undefined): string {
  return String(raw ?? '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 48);
}

/** Normalize any profile ID, falling back to 'default' when empty or invalid. */
export function normalizeProfileId(raw: string | null | undefined): string {
  return sanitizeProfileInput(raw) || DEFAULT_PROFILE_ID;
}

export function stateStorageKey(profileId: string): string {
  return `ielts8:state:${normalizeProfileId(profileId)}`;
}

export function pendingSyncStorageKey(profileId: string): string {
  return `ielts8:pending:${normalizeProfileId(profileId)}`;
}

export function hadCloudSyncStorageKey(profileId: string): string {
  return `ielts8:hadCloud:${normalizeProfileId(profileId)}`;
}

/** Format a Date using the user's local calendar date (YYYY-MM-DD). */
export function formatLocalDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidStorage(candidate: unknown): candidate is Storage {
  if (!candidate || typeof candidate !== 'object') return false;
  const s = candidate as Partial<Storage>;
  return (
    typeof s.getItem === 'function' &&
    typeof s.setItem === 'function' &&
    typeof s.removeItem === 'function'
  );
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && isValidStorage(window.localStorage)) {
      return window.localStorage;
    }
    if (
      typeof globalThis !== 'undefined' &&
      'localStorage' in globalThis &&
      isValidStorage(globalThis.localStorage)
    ) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function safeGetItem(key: string): string | null {
  try {
    return getStorage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function safeSetItem(key: string, value: string): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveItem(key: string): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function getActiveProfileId(): string {
  return normalizeProfileId(safeGetItem(ACTIVE_PROFILE_STORAGE_KEY));
}

export function setActiveProfileId(profileId: string): string {
  const normalized = normalizeProfileId(profileId);
  safeSetItem(ACTIVE_PROFILE_STORAGE_KEY, normalized);
  return normalized;
}

export function loadLocalAiKey(): string {
  return safeGetItem(AI_KEY_STORAGE_KEY) ?? '';
}

export function saveLocalAiKey(apiKey: string): boolean {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    return safeRemoveItem(AI_KEY_STORAGE_KEY);
  }
  return safeSetItem(AI_KEY_STORAGE_KEY, trimmed);
}

/** Sync the pre-React zero-FOUC theme key (`ielts8_theme`) with the active profile's theme. */
export function syncThemeStorageKey(theme: ThemePreference): boolean {
  const safeTheme: ThemePreference = VALID_THEMES.has(theme) ? theme : 'system';
  return safeSetItem(THEME_STORAGE_KEY, safeTheme);
}

export function createDefaultSettings(profileId: string = DEFAULT_PROFILE_ID): AppSettings {
  return {
    profileId: normalizeProfileId(profileId),
    theme: 'system',
    accent: 'en-GB',
    speechRate: 1,
    aiProvider: 'gemini',
    aiApiKeyLocalOnly: '',
    aiModel: DEFAULT_AI_MODELS.gemini,
    geminiSkillName: DEFAULT_GEMINI_SKILL_NAME,
    aiCustomBaseUrl: '',
  };
}

export function createDefaultAppState(profileId: string = DEFAULT_PROFILE_ID): AppState {
  return {
    progress: {},
    dailyLogs: {},
    writings: [],
    checkins: {},
    harvestedWords: {},
    settings: createDefaultSettings(profileId),
    starredIds: [],
  };
}

export function createEmptyPendingQueue(): PendingSyncQueue {
  return {
    progressIds: [],
    dailyLogDates: [],
    writingIds: [],
    deletedWritingIds: [],
    checkinQuarters: [],
    harvestedLemmas: [],
  };
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function toNonNegInt(val: unknown, fallback = 0): number {
  if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) return fallback;
  return Math.floor(val);
}

function toOptionalNum(val: unknown): number | undefined {
  if (typeof val !== 'number' || !Number.isFinite(val)) return undefined;
  return val;
}

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return Array.from(
    new Set(val.filter((item): item is string => typeof item === 'string' && item.trim().length > 0))
  );
}

function sanitizeIso(val: unknown, fallback: string): string {
  if (typeof val === 'string' && val.trim().length > 0 && !Number.isNaN(Date.parse(val))) {
    return val;
  }
  return fallback;
}

function sanitizeWordProgress(raw: unknown): WordProgress | null {
  if (!isPlainObject(raw)) return null;
  const rawBox = raw.box;
  if (typeof rawBox !== 'number' || !Number.isInteger(rawBox) || rawBox < 0 || rawBox > 5) {
    return null;
  }
  const nowIso = new Date(0).toISOString();
  const updatedAt = sanitizeIso(raw.updatedAt, '');
  const nextReviewAt = sanitizeIso(raw.nextReviewAt, '');
  if (!updatedAt || !nextReviewAt) return null;

  return {
    box: rawBox as BoxLevel,
    nextReviewAt,
    lastReviewedAt: sanitizeIso(raw.lastReviewedAt, updatedAt || nowIso),
    attempts: toNonNegInt(raw.attempts, 0),
    correctCount: toNonNegInt(raw.correctCount, 0),
    wrongCount: toNonNegInt(raw.wrongCount, 0),
    streak: toNonNegInt(raw.streak, 0),
    learnedDate:
      typeof raw.learnedDate === 'string' && DATE_RE.test(raw.learnedDate)
        ? raw.learnedDate
        : formatLocalDate(new Date(updatedAt)),
    updatedAt,
  };
}

function sanitizeDailyLog(raw: unknown, keyDate?: string): DailyLog | null {
  if (!isPlainObject(raw)) return null;
  const date = typeof raw.date === 'string' && DATE_RE.test(raw.date) ? raw.date : keyDate;
  if (!date || !DATE_RE.test(date)) return null;
  const mode = VALID_MODES.has(raw.mode as SessionMode) ? (raw.mode as SessionMode) : null;
  if (!mode) return null;
  const updatedAt = sanitizeIso(raw.updatedAt, '');
  if (!updatedAt) return null;

  return {
    date,
    mode,
    cardsReviewed: toNonNegInt(raw.cardsReviewed, 0),
    newWordsLearned: toNonNegInt(raw.newWordsLearned, 0),
    correctCount: toNonNegInt(raw.correctCount, 0),
    totalAttempts: toNonNegInt(raw.totalAttempts, 0),
    durationSec: toNonNegInt(raw.durationSec, 0),
    updatedAt,
  };
}

function sanitizeWritingEntry(raw: unknown): WritingEntry | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (typeof raw.date !== 'string' || !DATE_RE.test(raw.date)) return null;
  if (!VALID_TOPICS.has(raw.topic as TopicId)) return null;
  if (typeof raw.promptTitle !== 'string' || typeof raw.content !== 'string') return null;

  const updatedAt = sanitizeIso(raw.updatedAt, '');
  if (!updatedAt) return null;

  const entry: WritingEntry = {
    id: raw.id,
    date: raw.date,
    topic: raw.topic as TopicId,
    promptTitle: raw.promptTitle,
    targetWordIds: toStringArray(raw.targetWordIds),
    usedWordIds: toStringArray(raw.usedWordIds),
    content: raw.content,
    wordCount: toNonNegInt(raw.wordCount, 0),
    createdAt: sanitizeIso(raw.createdAt, updatedAt),
    updatedAt,
  };

  if (typeof raw.aiFeedback === 'string' && raw.aiFeedback.length > 0) {
    entry.aiFeedback = raw.aiFeedback;
  }

  return entry;
}

function sanitizeCheckin(raw: unknown, keyQuarter?: string): QuarterlyCheckin | null {
  if (!isPlainObject(raw)) return null;
  const quarter = VALID_QUARTERS.has(raw.quarter as QuarterId)
    ? (raw.quarter as QuarterId)
    : VALID_QUARTERS.has(keyQuarter as QuarterId)
      ? (keyQuarter as QuarterId)
      : null;
  if (!quarter) return null;
  const updatedAt = sanitizeIso(raw.updatedAt, '');
  if (!updatedAt) return null;

  const checkin: QuarterlyCheckin = {
    quarter,
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    updatedAt,
  };

  const vocabEstimate = toOptionalNum(raw.vocabEstimate);
  const unknownPer300 = toOptionalNum(raw.unknownPer300);
  const listening = toOptionalNum(raw.listening);
  const reading = toOptionalNum(raw.reading);
  const writing = toOptionalNum(raw.writing);
  const speaking = toOptionalNum(raw.speaking);

  if (vocabEstimate !== undefined) checkin.vocabEstimate = vocabEstimate;
  if (unknownPer300 !== undefined) checkin.unknownPer300 = unknownPer300;
  if (listening !== undefined) checkin.listening = listening;
  if (reading !== undefined) checkin.reading = reading;
  if (writing !== undefined) checkin.writing = writing;
  if (speaking !== undefined) checkin.speaking = speaking;

  return checkin;
}

function sanitizeHarvestedWord(
  raw: unknown,
  keyLemma?: string
): HarvestedWord | null {
  if (!isPlainObject(raw)) return null;
  const lemma =
    normalizeHarvestLemma(typeof raw.lemma === 'string' ? raw.lemma : '') ||
    normalizeHarvestLemma(keyLemma ?? '');
  if (!lemma) return null;

  const status = VALID_HARVEST_STATUSES.has(raw.status as HarvestedWordStatus)
    ? (raw.status as HarvestedWordStatus)
    : null;
  if (!status) return null;

  const updatedAt = sanitizeIso(raw.updatedAt, '');
  if (!updatedAt) return null;

  const surfaceWord =
    typeof raw.surfaceWord === 'string' && raw.surfaceWord.trim()
      ? raw.surfaceWord.trim()
      : lemma;
  const sourceSentence =
    typeof raw.sourceSentence === 'string' ? raw.sourceSentence.trim() : '';

  const word: HarvestedWord = {
    lemma,
    surfaceWord,
    sourceSentence,
    status,
    createdAt: sanitizeIso(raw.createdAt, updatedAt),
    updatedAt,
  };

  if (typeof raw.sourceWordId === 'string' && raw.sourceWordId.trim()) {
    word.sourceWordId = raw.sourceWordId.trim();
  }
  if (typeof raw.publishedWordId === 'string' && raw.publishedWordId.trim()) {
    word.publishedWordId = raw.publishedWordId.trim();
  }

  return word;
}

function sanitizeHarvestedWordsMap(
  raw: unknown
): Record<string, HarvestedWord> {
  const harvestedWords: Record<string, HarvestedWord> = {};
  if (!isPlainObject(raw)) return harvestedWords;
  for (const [lemmaKey, item] of Object.entries(raw)) {
    const clean = sanitizeHarvestedWord(item, lemmaKey);
    if (clean) harvestedWords[clean.lemma] = clean;
  }
  return harvestedWords;
}

function sanitizeSettings(
  raw: unknown,
  profileId: string,
  localAiKey: string
): AppSettings {
  const defaults = createDefaultSettings(profileId);
  if (!isPlainObject(raw)) {
    return { ...defaults, aiApiKeyLocalOnly: localAiKey };
  }

  const aiProvider: AiProvider = VALID_PROVIDERS.has(raw.aiProvider as AiProvider)
    ? (raw.aiProvider as AiProvider)
    : defaults.aiProvider;
  const speechRate: SpeechRate = raw.speechRate === 0.85 ? 0.85 : 1;
  const aiModel =
    typeof raw.aiModel === 'string' && raw.aiModel.trim()
      ? raw.aiModel.trim()
      : DEFAULT_AI_MODELS[aiProvider];

  return {
    profileId: normalizeProfileId(profileId),
    theme: VALID_THEMES.has(raw.theme as ThemePreference)
      ? (raw.theme as ThemePreference)
      : defaults.theme,
    accent: VALID_ACCENTS.has(raw.accent as AccentLocale)
      ? (raw.accent as AccentLocale)
      : defaults.accent,
    speechRate,
    aiProvider,
    aiApiKeyLocalOnly: localAiKey,
    aiModel,
    geminiSkillName: normalizeGeminiSkillName(raw.geminiSkillName),
    aiCustomBaseUrl: normalizeAiCustomBaseUrl(raw.aiCustomBaseUrl),
  };
}

export type PublicAppSettings = Omit<AppSettings, 'aiApiKeyLocalOnly'>;
export type PublicAppState = Omit<AppState, 'settings'> & {
  settings: PublicAppSettings;
};

/** Return a state snapshot with the secret API key blanked (preserves AppState shape). */
export function stripLocalOnlySecrets(state: AppState): AppState {
  const normalizedProfile = normalizeProfileId(state.settings?.profileId);
  return {
    ...state,
    settings: {
      ...sanitizeSettings(state.settings, normalizedProfile, ''),
      aiApiKeyLocalOnly: '',
    },
  };
}

/** Omit `aiApiKeyLocalOnly` completely so persisted state and JSON exports never include the field. */
export function omitLocalOnlySecrets(state: AppState): PublicAppState {
  const normalizedProfile = normalizeProfileId(state.settings?.profileId);
  const { aiApiKeyLocalOnly: _omitted, ...safeSettings } = sanitizeSettings(
    state.settings,
    normalizedProfile,
    ''
  );
  return {
    ...state,
    harvestedWords: sanitizeHarvestedWordsMap(state.harvestedWords),
    settings: safeSettings,
  };
}

export function loadLocalState(profileId: string): AppState {
  const pid = normalizeProfileId(profileId);
  const localAiKey = loadLocalAiKey();
  const rawJson = safeGetItem(stateStorageKey(pid));

  if (!rawJson) {
    const empty = createDefaultAppState(pid);
    empty.settings.aiApiKeyLocalOnly = localAiKey;
    return empty;
  }

  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!isPlainObject(parsed)) {
      const empty = createDefaultAppState(pid);
      empty.settings.aiApiKeyLocalOnly = localAiKey;
      return empty;
    }

    const progress: Record<string, WordProgress> = {};
    if (isPlainObject(parsed.progress)) {
      for (const [wordId, entry] of Object.entries(parsed.progress)) {
        const clean = sanitizeWordProgress(entry);
        if (clean) progress[wordId] = clean;
      }
    }

    const dailyLogs: Record<string, DailyLog> = {};
    if (isPlainObject(parsed.dailyLogs)) {
      for (const [dateKey, entry] of Object.entries(parsed.dailyLogs)) {
        const clean = sanitizeDailyLog(entry, dateKey);
        if (clean) dailyLogs[clean.date] = clean;
      }
    }

    const writings: WritingEntry[] = [];
    if (Array.isArray(parsed.writings)) {
      const seen = new Set<string>();
      for (const item of parsed.writings) {
        const clean = sanitizeWritingEntry(item);
        if (clean && !seen.has(clean.id)) {
          seen.add(clean.id);
          writings.push(clean);
        }
      }
    }

    const checkins: Partial<Record<QuarterId, QuarterlyCheckin>> = {};
    if (isPlainObject(parsed.checkins)) {
      for (const [quarterKey, item] of Object.entries(parsed.checkins)) {
        const clean = sanitizeCheckin(item, quarterKey);
        if (clean) checkins[clean.quarter] = clean;
      }
    }

    const harvestedWords = sanitizeHarvestedWordsMap(parsed.harvestedWords);
    const settings = sanitizeSettings(parsed.settings, pid, localAiKey);
    const starredIds = toStringArray(parsed.starredIds);
    const updatedAt = sanitizeIso(parsed.updatedAt, '');

    return {
      progress,
      dailyLogs,
      writings,
      checkins,
      harvestedWords,
      settings,
      starredIds,
      ...(updatedAt ? { updatedAt } : {}),
    };
  } catch {
    const empty = createDefaultAppState(pid);
    empty.settings.aiApiKeyLocalOnly = localAiKey;
    return empty;
  }
}

export function saveLocalState(state: AppState): boolean {
  const pid = normalizeProfileId(state.settings?.profileId);
  if (typeof state.settings?.aiApiKeyLocalOnly === 'string') {
    saveLocalAiKey(state.settings.aiApiKeyLocalOnly);
  }
  const sanitized = omitLocalOnlySecrets(state);
  syncThemeStorageKey(sanitized.settings.theme);
  return safeSetItem(stateStorageKey(pid), JSON.stringify(sanitized));
}

export function exportStateJson(state: AppState): string {
  const sanitized = omitLocalOnlySecrets(state);
  const payload = {
    schema: 'ielts8-backup-v1',
    version: 1,
    exportedAt: new Date().toISOString(),
    ...sanitized,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedStateJson(rawJson: string): ParseImportResult {
  if (typeof rawJson !== 'string' || !rawJson.trim()) {
    return { ok: false, error: '請先貼上或選擇 JSON 備份檔案。' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'JSON 格式不正確，請確認檔案內容完整無缺。' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: '備份格式錯誤：最外層必須是 JSON 物件。' };
  }

  const candidate = isPlainObject(parsed.state)
    ? parsed.state
    : isPlainObject(parsed.data)
      ? parsed.data
      : parsed;

  if (
    !isPlainObject(candidate.progress) ||
    !isPlainObject(candidate.dailyLogs) ||
    !Array.isArray(candidate.writings) ||
    !isPlainObject(candidate.checkins)
  ) {
    return {
      ok: false,
      error: '備份內容缺少必要欄位（progress / dailyLogs / writings / checkins），請確認這是 IELTS 8.0 的備份檔。',
    };
  }

  const progress: Record<string, WordProgress> = {};
  for (const [wordId, entry] of Object.entries(candidate.progress)) {
    if (!wordId.trim()) {
      return { ok: false, error: '詞彙進度資料包含無效的詞彙編號。' };
    }
    const clean = sanitizeWordProgress(entry);
    if (!clean) {
      return { ok: false, error: `詞彙進度「${wordId}」格式不完整或欄位無效。` };
    }
    progress[wordId] = clean;
  }

  const dailyLogs: Record<string, DailyLog> = {};
  for (const [dateKey, entry] of Object.entries(candidate.dailyLogs)) {
    const clean = sanitizeDailyLog(entry, dateKey);
    if (!clean) {
      return { ok: false, error: `每日紀錄「${dateKey}」格式不完整或日期無效。` };
    }
    dailyLogs[clean.date] = clean;
  }

  const writings: WritingEntry[] = [];
  const seenWritingIds = new Set<string>();
  for (const item of candidate.writings) {
    const clean = sanitizeWritingEntry(item);
    if (!clean) {
      return { ok: false, error: '週日產出紀錄格式不完整或包含無效主題。' };
    }
    if (!seenWritingIds.has(clean.id)) {
      seenWritingIds.add(clean.id);
      writings.push(clean);
    }
  }

  const checkins: Partial<Record<QuarterId, QuarterlyCheckin>> = {};
  for (const [quarterKey, item] of Object.entries(candidate.checkins)) {
    const clean = sanitizeCheckin(item, quarterKey);
    if (!clean) {
      return { ok: false, error: `季度檢查點「${quarterKey}」格式無效。` };
    }
    checkins[clean.quarter] = clean;
  }

  const harvestedWords: Record<string, HarvestedWord> = {};
  if (candidate.harvestedWords !== undefined) {
    if (!isPlainObject(candidate.harvestedWords)) {
      return { ok: false, error: '自收生詞資料格式無效，必須為物件。' };
    }
    for (const [lemmaKey, item] of Object.entries(candidate.harvestedWords)) {
      const clean = sanitizeHarvestedWord(item, lemmaKey);
      if (!clean) {
        return { ok: false, error: `自收生詞「${lemmaKey}」格式不完整或欄位無效。` };
      }
      harvestedWords[clean.lemma] = clean;
    }
  }

  const rawProfileId = isPlainObject(candidate.settings)
    ? (candidate.settings.profileId as string | undefined)
    : undefined;
  const profileId = normalizeProfileId(rawProfileId);
  const settings = sanitizeSettings(candidate.settings, profileId, '');
  const starredIds = toStringArray(candidate.starredIds);
  const updatedAt = sanitizeIso(candidate.updatedAt, '');

  return {
    ok: true,
    state: {
      progress,
      dailyLogs,
      writings,
      checkins,
      harvestedWords,
      settings,
      starredIds,
      ...(updatedAt ? { updatedAt } : {}),
    },
  };
}

export function clearLocalProfile(
  profileId: string,
  options?: { clearAiKey?: boolean }
): void {
  const pid = normalizeProfileId(profileId);
  safeRemoveItem(stateStorageKey(pid));
  safeRemoveItem(pendingSyncStorageKey(pid));
  safeRemoveItem(hadCloudSyncStorageKey(pid));
  if (options?.clearAiKey) {
    safeRemoveItem(AI_KEY_STORAGE_KEY);
  }
}

export function loadPendingSyncQueue(profileId: string): PendingSyncQueue {
  const raw = safeGetItem(pendingSyncStorageKey(profileId));
  if (!raw) return createEmptyPendingQueue();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return createEmptyPendingQueue();
    const quarters = toStringArray(parsed.checkinQuarters).filter((q): q is QuarterId =>
      VALID_QUARTERS.has(q as QuarterId)
    );
    const harvestedLemmas = Array.from(
      new Set(
        toStringArray(parsed.harvestedLemmas)
          .map((item) => normalizeHarvestLemma(item))
          .filter(Boolean)
      )
    );
    return {
      progressIds: toStringArray(parsed.progressIds),
      dailyLogDates: toStringArray(parsed.dailyLogDates),
      writingIds: toStringArray(parsed.writingIds),
      deletedWritingIds: toStringArray(parsed.deletedWritingIds),
      checkinQuarters: quarters,
      harvestedLemmas,
    };
  } catch {
    return createEmptyPendingQueue();
  }
}

export function savePendingSyncQueue(
  profileId: string,
  queue: PendingSyncQueue
): boolean {
  const hasAny =
    queue.progressIds.length > 0 ||
    queue.dailyLogDates.length > 0 ||
    queue.writingIds.length > 0 ||
    queue.deletedWritingIds.length > 0 ||
    queue.checkinQuarters.length > 0 ||
    (queue.harvestedLemmas?.length ?? 0) > 0;
  const key = pendingSyncStorageKey(profileId);
  if (!hasAny) {
    return safeRemoveItem(key);
  }
  return safeSetItem(key, JSON.stringify(queue));
}

export function getHadCloudSync(profileId: string): boolean {
  return safeGetItem(hadCloudSyncStorageKey(profileId)) === 'true';
}

export function setHadCloudSync(profileId: string, hadSync: boolean): boolean {
  const key = hadCloudSyncStorageKey(profileId);
  return hadSync ? safeSetItem(key, 'true') : safeRemoveItem(key);
}
