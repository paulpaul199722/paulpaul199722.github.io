import { calculateIeltsOverall, parseWritingScores, type ParsedWritingScores } from './scoreParser.ts';
import type {
  CheckinRow,
  DailyLogRow,
  ProgressRow,
  QuarterId,
  SupabaseStore,
  WritingRow,
} from './supabaseRest.ts';
import {
  MCP_VOCAB_BY_ID,
  MCP_VOCAB_BY_TOPIC,
  MCP_VOCAB_CATALOG,
  MCP_VOCAB_TOPICS,
  type McpVocabEntry,
  type McpVocabTopic,
} from './vocabCatalog.ts';

const MS_PER_DAY = 86_400_000;
const HKT_TIMEZONE = 'Asia/Hong_Kong';
const DEFAULT_PROFILE_ID = 'default';
const SPEAKING_TITLE_PREFIX = '【1 分鐘口說】';
const LEGACY_SPEAKING_PREFIX = '【口說】';
const SPECIFIC_TOPICS: readonly McpVocabTopic[] = [
  'environment',
  'education',
  'technology',
  'health',
  'economy',
  'urban',
  'society',
];
const QUARTER_ORDER_DESC: readonly QuarterId[] = [
  '2027-Q4',
  '2027-Q3',
  '2027-Q2',
  '2027-Q1',
  '2026-12',
];
const VALID_TOPIC_SET = new Set<string>(MCP_VOCAB_TOPICS);

export class ToolInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ToolInputError';
  }
}

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export const MCP_TOOL_DEFINITIONS: readonly McpToolDefinition[] = [
  {
    name: 'get_ielts8_summary',
    description:
      'Get the learner’s IELTS 8.0 overall progress summary from Supabase: learned word count, Leitner box distribution (Box 0–5 / mastered), due-today count in Hong Kong time (Asia/Hong_Kong), current & longest streak days, last 7 daily logs, and latest quarterly IELTS band check-in.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        profile_id: {
          type: 'string',
          description:
            "Optional IELTS 8.0 profile identifier (alphanumeric, '_' or '-', 1–48 chars). Defaults to 'default'.",
          pattern: '^[a-zA-Z0-9_-]{1,48}$',
        },
      },
    },
  },
  {
    name: 'get_weak_words',
    description:
      'Get the learner’s weakest vocabulary words prioritized by box <= 2, highest wrong/lapse count, and due/overdue status. If the profile has no progress rows yet (or no learned words in the requested topic), returns first-round recommended starter words from the 300-word IELTS 8.0 catalog with zhMeaning, B1->C1 upgradeFrom, collocations, and exampleSentence.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          default: 10,
          description: 'Maximum number of words to return (1–50, default 10).',
        },
        topic: {
          type: 'string',
          enum: [...MCP_VOCAB_TOPICS],
          description: 'Optional topic filter across the 8 IELTS 8.0 domains.',
        },
        profile_id: {
          type: 'string',
          description:
            "Optional profile identifier (alphanumeric, '_' or '-', 1–48 chars). Defaults to 'default'.",
          pattern: '^[a-zA-Z0-9_-]{1,48}$',
        },
      },
    },
  },
  {
    name: 'get_today_reviewed_words',
    description:
      'List all vocabulary words newly learned or reviewed on a specific YYYY-MM-DD date in Hong Kong time (Asia/Hong_Kong, defaulting to today HKT), enriched with zhMeaning, upgradeFrom, collocations, exampleSentence, and SRS stats.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        date: {
          type: 'string',
          pattern: '^\\d{4}-\\d{2}-\\d{2}$',
          description:
            'Optional calendar date in YYYY-MM-DD (Asia/Hong_Kong). Defaults to today in HKT.',
        },
        profile_id: {
          type: 'string',
          description:
            "Optional profile identifier (alphanumeric, '_' or '-', 1–48 chars). Defaults to 'default'.",
          pattern: '^[a-zA-Z0-9_-]{1,48}$',
        },
      },
    },
  },
  {
    name: 'get_writing_history',
    description:
      'Fetch recent Sunday writing essays and 1-minute speaking practice logs from ielts8_writing, including raw content, ai_feedback, target/used word IDs, word_count, and automatically parsed 4-criterion IELTS Band scores (TR/TA, CC, LR, GRA, overall).',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          default: 10,
          description: 'Maximum number of recent records to return (1–50, default 10).',
        },
        profile_id: {
          type: 'string',
          description:
            "Optional profile identifier (alphanumeric, '_' or '-', 1–48 chars). Defaults to 'default'.",
          pattern: '^[a-zA-Z0-9_-]{1,48}$',
        },
      },
    },
  },
  {
    name: 'save_writing_review',
    description:
      'Save or update a Sunday writing paragraph and IELTS examiner AI feedback (optionally including a ```ielts8-score JSON block) directly into ielts8_writing so it syncs cleanly to the IELTS 8.0 web app.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['topic', 'prompt_title', 'content', 'ai_feedback'],
      properties: {
        topic: {
          type: 'string',
          enum: [...MCP_VOCAB_TOPICS],
          description: 'IELTS topic category matching one of the 8 app topics.',
        },
        prompt_title: {
          type: 'string',
          minLength: 1,
          maxLength: 300,
          description: 'Prompt title for the writing task.',
        },
        content: {
          type: 'string',
          minLength: 1,
          description: 'The learner’s English paragraph or essay content.',
        },
        target_word_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of target vocabulary IDs (e.g. ["v001", "v012"]).',
        },
        used_word_ids: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Optional list of target vocabulary IDs actually used in the essay. Auto-detected from target_word_ids if omitted.',
        },
        ai_feedback: {
          type: 'string',
          minLength: 1,
          description:
            'Structured Markdown examiner feedback (optionally ending with a ```ielts8-score JSON block containing tr, cc, lr, gra, overall).',
        },
        writing_id: {
          type: 'string',
          pattern: '^[a-zA-Z0-9_-]{1,128}$',
          description:
            'Optional existing writing ID to update in-place for the same profile. Generates a new w-... ID if omitted.',
        },
        entry_date: {
          type: 'string',
          pattern: '^\\d{4}-\\d{2}-\\d{2}$',
          description: 'Optional YYYY-MM-DD date (defaults to today in Asia/Hong_Kong).',
        },
        profile_id: {
          type: 'string',
          description:
            "Optional profile identifier (alphanumeric, '_' or '-', 1–48 chars). Defaults to 'default'.",
          pattern: '^[a-zA-Z0-9_-]{1,48}$',
        },
      },
    },
  },
  {
    name: 'log_speaking_practice',
    description:
      'Log a 1-minute IELTS speaking practice session into ielts8_writing using the exact format expected by the IELTS 8.0 app (prompt_title prefixed with 【1 分鐘口說】 and word_count: 0), recording spoken summary notes, target/used words, and duration.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['topic', 'prompt_title', 'summary_notes'],
      properties: {
        topic: {
          type: 'string',
          enum: [...MCP_VOCAB_TOPICS],
          description: 'IELTS topic category matching one of the 8 app topics.',
        },
        prompt_title: {
          type: 'string',
          minLength: 1,
          maxLength: 300,
          description:
            'Speaking prompt title. Automatically normalized to start with 【1 分鐘口說】.',
        },
        target_word_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of target cue-card word IDs.',
        },
        used_word_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of cue-card word IDs spoken during practice.',
        },
        summary_notes: {
          type: 'string',
          minLength: 1,
          description: 'Summary notes or self-reflection from the speaking practice.',
        },
        duration_sec: {
          type: 'integer',
          minimum: 0,
          maximum: 7200,
          description: 'Optional practice duration in seconds (0–7200).',
        },
        writing_id: {
          type: 'string',
          pattern: '^[a-zA-Z0-9_-]{1,128}$',
          description: 'Optional speaking record ID to update in-place for the same profile.',
        },
        entry_date: {
          type: 'string',
          pattern: '^\\d{4}-\\d{2}-\\d{2}$',
          description: 'Optional YYYY-MM-DD date (defaults to today in Asia/Hong_Kong).',
        },
        profile_id: {
          type: 'string',
          description:
            "Optional profile identifier (alphanumeric, '_' or '-', 1–48 chars). Defaults to 'default'.",
          pattern: '^[a-zA-Z0-9_-]{1,48}$',
        },
      },
    },
  },
];

export function getHktDateString(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: HKT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '';
  const month = parts.find((p) => p.type === 'month')?.value ?? '';
  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  return `${year}-${month}-${day}`;
}

function parseCalendarDateUtc(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

function shiftDateStr(dateStr: string, deltaDays: number): string {
  const dt = parseCalendarDateUtc(dateStr);
  if (!dt) return '';
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function diffCalendarDays(fromDateStr: string, toDateStr: string): number {
  const from = parseCalendarDateUtc(fromDateStr);
  const to = parseCalendarDateUtc(toDateStr);
  if (!from || !to) return NaN;
  return Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);
}

function validateProfileId(raw: unknown): string {
  if (raw === undefined) return DEFAULT_PROFILE_ID;
  if (typeof raw !== 'string') {
    throw new ToolInputError('profile_id must be a string.');
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new ToolInputError('profile_id must be a non-empty string.');
  }
  if (!/^[a-zA-Z0-9_-]{1,48}$/.test(trimmed)) {
    throw new ToolInputError(
      'profile_id must contain only letters, digits, underscores, or hyphens (max 48 chars).',
    );
  }
  return trimmed;
}

function validateLimit(raw: unknown, defaultLimit = 10): number {
  if (raw === undefined) return defaultLimit;
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 1 || raw > 50) {
    throw new ToolInputError('limit must be an integer between 1 and 50.');
  }
  return raw;
}

function validateOptionalTopic(raw: unknown): McpVocabTopic | undefined {
  if (raw === undefined) return undefined;
  if (typeof raw !== 'string' || !VALID_TOPIC_SET.has(raw.trim())) {
    throw new ToolInputError(
      `topic must be one of: ${MCP_VOCAB_TOPICS.join(', ')}.`,
    );
  }
  return raw.trim() as McpVocabTopic;
}

function validateRequiredTopic(raw: unknown): McpVocabTopic {
  const topic = validateOptionalTopic(raw);
  if (!topic) {
    throw new ToolInputError(
      `topic is required and must be one of: ${MCP_VOCAB_TOPICS.join(', ')}.`,
    );
  }
  return topic;
}

function validateDateInput(raw: unknown, now: Date): string {
  if (raw === undefined) return getHktDateString(now);
  if (typeof raw !== 'string') {
    throw new ToolInputError('date must be a YYYY-MM-DD string.');
  }
  const trimmed = raw.trim();
  if (!parseCalendarDateUtc(trimmed)) {
    throw new ToolInputError('date must be a valid YYYY-MM-DD calendar date.');
  }
  return trimmed;
}

function validateRequiredString(
  raw: unknown,
  field: string,
  maxLength?: number,
): string {
  if (typeof raw !== 'string') {
    throw new ToolInputError(`${field} is required and must be a string.`);
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new ToolInputError(`${field} must not be empty.`);
  }
  if (maxLength !== undefined && trimmed.length > maxLength) {
    throw new ToolInputError(
      `${field} must not exceed ${maxLength} characters.`,
    );
  }
  return trimmed;
}

function validateStringArray(raw: unknown, field: string): string[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) {
    throw new ToolInputError(`${field} must be an array of strings.`);
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') {
      throw new ToolInputError(`${field} items must all be strings.`);
    }
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

function validateOptionalWritingId(raw: unknown): string | undefined {
  if (raw === undefined) return undefined;
  if (typeof raw !== 'string') {
    throw new ToolInputError('writing_id must be a string.');
  }
  const trimmed = raw.trim();
  if (!trimmed || !/^[a-zA-Z0-9_-]{1,128}$/.test(trimmed)) {
    throw new ToolInputError(
      'writing_id must match ^[a-zA-Z0-9_-]{1,128}$.',
    );
  }
  return trimmed;
}

function clampBox(box: number): number {
  if (!Number.isFinite(box)) return 0;
  return Math.max(0, Math.min(5, Math.round(box)));
}

function parseIsoMs(iso: string | null | undefined): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function computeStreaks(
  logs: readonly DailyLogRow[],
  todayHkt: string,
): { currentStreak: number; longestStreak: number } {
  const validDates = Array.from(
    new Set(
      logs
        .map((l) => l.log_date)
        .filter((d) => Boolean(parseCalendarDateUtc(d))),
    ),
  ).sort();

  if (validDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const dateSet = new Set(validDates);
  let currentStreak = 0;
  let cursor = dateSet.has(todayHkt)
    ? todayHkt
    : shiftDateStr(todayHkt, -1);

  while (cursor && dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = shiftDateStr(cursor, -1);
  }

  let longestStreak = 0;
  let run = 0;
  let prev = '';
  for (const dateStr of validDates) {
    if (prev && diffCalendarDays(prev, dateStr) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prev = dateStr;
  }

  return { currentStreak, longestStreak };
}

function hasCheckinData(row: CheckinRow): boolean {
  return (
    row.vocab_estimate !== null ||
    row.unknown_per_300 !== null ||
    row.listening !== null ||
    row.reading !== null ||
    row.writing !== null ||
    row.speaking !== null ||
    (row.notes ?? '').trim().length > 0
  );
}

function pickLatestCheckin(checkins: readonly CheckinRow[]) {
  if (checkins.length === 0) return null;
  const byQuarter = new Map<QuarterId, CheckinRow>();
  for (const c of checkins) {
    byQuarter.set(c.quarter, c);
  }

  let chosen: CheckinRow | undefined;
  for (const q of QUARTER_ORDER_DESC) {
    const candidate = byQuarter.get(q);
    if (candidate && hasCheckinData(candidate)) {
      chosen = candidate;
      break;
    }
  }
  if (!chosen) {
    chosen = [...checkins].sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at),
    )[0];
  }
  if (!chosen) return null;

  const overallBand = calculateIeltsOverall(
    chosen.listening,
    chosen.reading,
    chosen.writing,
    chosen.speaking,
  );

  return {
    quarter: chosen.quarter,
    vocab_estimate: chosen.vocab_estimate,
    unknown_per_300: chosen.unknown_per_300,
    listening: chosen.listening,
    reading: chosen.reading,
    writing: chosen.writing,
    speaking: chosen.speaking,
    overall_band: overallBand,
    notes: chosen.notes ?? '',
    updated_at: chosen.updated_at,
  };
}

/** Replicates srs.ts pickNewWords (60% universal argument + 40% round-robin topics). */
function pickStarterWords(
  limit: number,
  topic?: McpVocabTopic,
): McpVocabEntry[] {
  if (topic) {
    return (MCP_VOCAB_BY_TOPIC.get(topic) ?? []).slice(0, limit);
  }

  const universalPool = MCP_VOCAB_CATALOG.filter(
    (entry) => entry.topic === 'argument',
  );
  const topicBuckets = new Map<McpVocabTopic, McpVocabEntry[]>();
  for (const t of SPECIFIC_TOPICS) {
    topicBuckets.set(t, []);
  }
  for (const entry of MCP_VOCAB_CATALOG) {
    if (entry.topic === 'argument') continue;
    topicBuckets.get(entry.topic)?.push(entry);
  }

  const topicPool: McpVocabEntry[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const t of SPECIFIC_TOPICS) {
      const next = topicBuckets.get(t)?.shift();
      if (next) {
        topicPool.push(next);
        added = true;
      }
    }
  }

  const pattern: Array<'universal' | 'topic'> = [
    'universal',
    'universal',
    'topic',
    'universal',
    'topic',
  ];
  const picked: McpVocabEntry[] = [];
  let phase = 0;
  let uIdx = 0;
  let tIdx = 0;

  while (
    picked.length < limit &&
    (uIdx < universalPool.length || tIdx < topicPool.length)
  ) {
    const slot = pattern[phase % pattern.length];
    phase += 1;
    if (slot === 'universal') {
      if (uIdx < universalPool.length) picked.push(universalPool[uIdx++]);
      else if (tIdx < topicPool.length) picked.push(topicPool[tIdx++]);
    } else {
      if (tIdx < topicPool.length) picked.push(topicPool[tIdx++]);
      else if (uIdx < universalPool.length) picked.push(universalPool[uIdx++]);
    }
  }

  return picked;
}

/** Matches textMatch.ts countEnglishWords exactly. */
export function countEnglishWords(text: string): number {
  const normalized = text
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/‐/g, '-')
    .trim()
    .toLowerCase()
    .replace(/—/g, ' ')
    .replace(/\s+/g, ' ');
  if (!normalized) return 0;
  const tokens = normalized.match(/[a-z0-9]+(?:['-][a-z0-9]+|\.[0-9]+)*/g);
  return tokens ? tokens.length : 0;
}

function detectUsedTargetIdsFromContent(
  content: string,
  targetWordIds: readonly string[],
): string[] {
  if (!content.trim() || targetWordIds.length === 0) return [];
  const lower = content
    .replace(/[’‘`]/g, "'")
    .replace(/‐/g, '-')
    .toLowerCase();
  const used: string[] = [];
  for (const id of targetWordIds) {
    const entry = MCP_VOCAB_BY_ID.get(id);
    if (!entry) continue;
    const raw = entry.word.toLowerCase().trim();
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let pattern: string;
    if (!raw.includes(' ') && raw.length >= 5 && raw.endsWith('e')) {
      pattern = `${escape(raw.slice(0, -1))}(?:e|es|ed|ing|ion|ions)?`;
    } else if (!raw.includes(' ') && raw.length >= 5 && raw.endsWith('y')) {
      pattern = `${escape(raw.slice(0, -1))}(?:y|ies|ied|ying)`;
    } else if (!raw.includes(' ')) {
      pattern = `${escape(raw)}(?:[a-z]{0,4})?`;
    } else {
      pattern = escape(raw).replace(/\s+/g, '\\s+');
    }
    const re = new RegExp(`(?<![a-z0-9-])${pattern}(?![a-z0-9-])`, 'i');
    if (re.test(lower)) {
      used.push(id);
    }
  }
  return used;
}

function normalizeSpeakingPromptTitle(rawTitle: string): {
  storedTitle: string;
  cleanTitle: string;
} {
  const trimmed = rawTitle.trim();
  let storedTitle: string;
  let cleanTitle: string;
  if (trimmed.startsWith(SPEAKING_TITLE_PREFIX)) {
    storedTitle = trimmed;
    cleanTitle = trimmed.slice(SPEAKING_TITLE_PREFIX.length).trim();
  } else if (trimmed.startsWith(LEGACY_SPEAKING_PREFIX)) {
    cleanTitle = trimmed.slice(LEGACY_SPEAKING_PREFIX.length).trim();
    storedTitle = `${SPEAKING_TITLE_PREFIX}${cleanTitle}`;
  } else {
    cleanTitle = trimmed;
    storedTitle = `${SPEAKING_TITLE_PREFIX}${trimmed}`;
  }
  if (!cleanTitle) {
    throw new ToolInputError(
      'prompt_title must include a non-empty title.',
    );
  }
  return { storedTitle, cleanTitle };
}

function isSpeakingWritingRow(row: WritingRow): boolean {
  return (
    row.word_count === 0 &&
    (row.prompt_title.startsWith(SPEAKING_TITLE_PREFIX) ||
      row.prompt_title.startsWith(LEGACY_SPEAKING_PREFIX))
  );
}

function stripSpeakingTitle(title: string): string {
  if (title.startsWith(SPEAKING_TITLE_PREFIX)) {
    return title.slice(SPEAKING_TITLE_PREFIX.length).trim();
  }
  if (title.startsWith(LEGACY_SPEAKING_PREFIX)) {
    return title.slice(LEGACY_SPEAKING_PREFIX.length).trim();
  }
  return title;
}

function formatTimerClock(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const mins = String(Math.floor(clamped / 60)).padStart(2, '0');
  const rem = String(clamped % 60).padStart(2, '0');
  return `${mins}:${rem}`;
}

function extractDurationSec(content: string): number | null {
  const match = /（(\d+)s）/.exec(content);
  if (!match) return null;
  const val = Number(match[1]);
  return Number.isFinite(val) ? val : null;
}

function makeWritingId(prefix: 'w' | 'w-spk'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface ToolContext {
  store: SupabaseStore;
  now?: () => Date;
}

function formatProgressStats(
  row: ProgressRow,
  nowMs: number,
) {
  const nextMs = parseIsoMs(row.next_review_at);
  const isDue = nextMs <= nowMs;
  const overdueDays = isDue
    ? Math.max(0, Math.floor((nowMs - nextMs) / MS_PER_DAY))
    : 0;
  return {
    box: clampBox(row.box),
    attempts: row.attempts ?? 0,
    correct_count: row.correct_count ?? 0,
    wrong_count: row.wrong_count ?? 0,
    streak: row.streak ?? 0,
    is_due: isDue,
    overdue_days: overdueDays,
    next_review_at: row.next_review_at,
    last_reviewed_at: row.last_reviewed_at,
    learned_date: row.learned_date,
  };
}

function serializeVocabWord(
  entry: McpVocabEntry,
  progress: ReturnType<typeof formatProgressStats> | null,
) {
  return {
    id: entry.id,
    word: entry.word,
    pos: entry.pos,
    band: entry.band,
    topic: entry.topic,
    zhMeaning: entry.zhMeaning,
    upgradeFrom: entry.upgradeFrom,
    collocations: entry.collocations,
    exampleSentence: entry.exampleSentence,
    progress,
  };
}

export async function executeTool(
  toolName: string,
  rawArgs: Record<string, unknown>,
  ctx: ToolContext,
): Promise<unknown> {
  const now = ctx.now ? ctx.now() : new Date();
  const nowMs = now.getTime();
  const nowIso = now.toISOString();
  const todayHkt = getHktDateString(now);

  switch (toolName) {
    case 'get_ielts8_summary': {
      const profileId = validateProfileId(rawArgs.profile_id);
      const [progressRows, dailyLogs, checkins] = await Promise.all([
        ctx.store.getProgress(profileId),
        ctx.store.getDailyLogs(profileId),
        ctx.store.getCheckins(profileId),
      ]);

      const endOfTodayHktMs =
        Date.parse(`${todayHkt}T00:00:00+08:00`) + MS_PER_DAY;
      const boxCounts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<
        number,
        number
      >;
      let dueNowCount = 0;
      let dueTodayCount = 0;
      let catalogLearnedCount = 0;

      for (const row of progressRows) {
        const box = clampBox(row.box);
        boxCounts[box] += 1;
        if (MCP_VOCAB_BY_ID.has(row.word_id)) {
          catalogLearnedCount += 1;
        }
        const nextMs = parseIsoMs(row.next_review_at);
        if (nextMs <= nowMs) dueNowCount += 1;
        if (nextMs < endOfTodayHktMs) dueTodayCount += 1;
      }

      const { currentStreak, longestStreak } = computeStreaks(
        dailyLogs,
        todayHkt,
      );

      let rolling7dCorrect = 0;
      let rolling7dAttempts = 0;
      let checkedInTodayHkt = false;

      for (const log of dailyLogs) {
        if (log.log_date === todayHkt) checkedInTodayHkt = true;
        const ageDays = diffCalendarDays(log.log_date, todayHkt);
        if (Number.isFinite(ageDays) && ageDays >= 0 && ageDays <= 6) {
          rolling7dCorrect += log.correct_count ?? 0;
          rolling7dAttempts += log.total_attempts ?? 0;
        }
      }

      const sortedLogs = [...dailyLogs]
        .sort((a, b) => b.log_date.localeCompare(a.log_date))
        .slice(0, 7)
        .map((log) => ({
          log_date: log.log_date,
          mode: log.mode,
          cards_reviewed: log.cards_reviewed ?? 0,
          new_words_learned: log.new_words_learned ?? 0,
          correct_count: log.correct_count ?? 0,
          total_attempts: log.total_attempts ?? 0,
          accuracy_percent:
            log.total_attempts > 0
              ? Math.round((log.correct_count / log.total_attempts) * 1000) / 10
              : null,
          duration_sec: log.duration_sec ?? 0,
          updated_at: log.updated_at,
        }));

      return {
        profile_id: profileId,
        today_hkt: todayHkt,
        timezone: HKT_TIMEZONE,
        total_vocab_count: MCP_VOCAB_CATALOG.length,
        learned_word_count: progressRows.length,
        unseen_word_count: Math.max(
          0,
          MCP_VOCAB_CATALOG.length - catalogLearnedCount,
        ),
        box_distribution: {
          box_0: boxCounts[0],
          box_1: boxCounts[1],
          box_2: boxCounts[2],
          box_3: boxCounts[3],
          box_4: boxCounts[4],
          box_5: boxCounts[5],
          requeued: boxCounts[0],
          learning: boxCounts[1] + boxCounts[2] + boxCounts[3] + boxCounts[4],
          mastered: boxCounts[5],
        },
        due_today_count: dueTodayCount,
        due_now_count: dueNowCount,
        checked_in_today_hkt: checkedInTodayHkt,
        current_streak_days: currentStreak,
        longest_streak_days: longestStreak,
        total_checkin_days: dailyLogs.length,
        rolling_7d_accuracy_percent:
          rolling7dAttempts > 0
            ? Math.round((rolling7dCorrect / rolling7dAttempts) * 1000) / 10
            : null,
        last_7_daily_logs: sortedLogs,
        latest_quarterly_checkin: pickLatestCheckin(checkins),
      };
    }

    case 'get_weak_words': {
      const profileId = validateProfileId(rawArgs.profile_id);
      const limit = validateLimit(rawArgs.limit, 10);
      const topic = validateOptionalTopic(rawArgs.topic);

      const progressRows = await ctx.store.getProgress(profileId);
      const progressById = new Map<string, ProgressRow>();
      for (const row of progressRows) {
        progressById.set(row.word_id, row);
      }

      const pool = topic
        ? (MCP_VOCAB_BY_TOPIC.get(topic) ?? [])
        : MCP_VOCAB_CATALOG;

      const learnedCandidates = pool
        .map((entry) => {
          const row = progressById.get(entry.id);
          return row ? { entry, row } : null;
        })
        .filter((item): item is { entry: McpVocabEntry; row: ProgressRow } =>
          Boolean(item),
        );

      if (progressRows.length === 0 || learnedCandidates.length === 0) {
        const starters = pickStarterWords(limit, topic);
        return {
          profile_id: profileId,
          mode: 'starter_recommended',
          topic: topic ?? null,
          count: starters.length,
          words: starters.map((entry) => serializeVocabWord(entry, null)),
        };
      }

      const ranked = learnedCandidates
        .map(({ entry, row }) => {
          const stats = formatProgressStats(row, nowMs);
          const nextMs = parseIsoMs(row.next_review_at);
          const accuracy =
            stats.attempts > 0 ? stats.correct_count / stats.attempts : 0;
          return { entry, stats, nextMs, accuracy };
        })
        .sort((a, b) => {
          const aWeakBox = a.stats.box <= 2 ? 0 : 1;
          const bWeakBox = b.stats.box <= 2 ? 0 : 1;
          if (aWeakBox !== bWeakBox) return aWeakBox - bWeakBox;

          if (a.stats.wrong_count !== b.stats.wrong_count) {
            return b.stats.wrong_count - a.stats.wrong_count;
          }

          if (a.stats.is_due !== b.stats.is_due) {
            return a.stats.is_due ? -1 : 1;
          }

          if (a.nextMs !== b.nextMs) {
            return a.nextMs - b.nextMs;
          }

          if (a.stats.box !== b.stats.box) {
            return a.stats.box - b.stats.box;
          }

          if (a.accuracy !== b.accuracy) {
            return a.accuracy - b.accuracy;
          }

          return a.entry.id.localeCompare(b.entry.id);
        })
        .slice(0, limit);

      return {
        profile_id: profileId,
        mode: 'weak_progress',
        topic: topic ?? null,
        count: ranked.length,
        words: ranked.map((item) => serializeVocabWord(item.entry, item.stats)),
      };
    }

    case 'get_today_reviewed_words': {
      const profileId = validateProfileId(rawArgs.profile_id);
      const targetDate = validateDateInput(rawArgs.date, now);

      const [progressRows, dailyLog] = await Promise.all([
        ctx.store.getProgress(profileId),
        ctx.store.getDailyLogByDate(profileId, targetDate),
      ]);

      const matched = progressRows
        .filter((row) => {
          if (row.learned_date === targetDate) return true;
          const reviewedMs = Date.parse(row.last_reviewed_at);
          if (!Number.isFinite(reviewedMs)) return false;
          return getHktDateString(new Date(reviewedMs)) === targetDate;
        })
        .sort((a, b) => {
          const tsDiff =
            parseIsoMs(b.last_reviewed_at) - parseIsoMs(a.last_reviewed_at);
          if (tsDiff !== 0) return tsDiff;
          return a.word_id.localeCompare(b.word_id);
        })
        .map((row) => {
          const entry = MCP_VOCAB_BY_ID.get(row.word_id);
          const stats = formatProgressStats(row, nowMs);
          if (!entry) {
            return {
              id: row.word_id,
              word: row.word_id,
              pos: null,
              band: null,
              topic: null,
              zhMeaning: null,
              upgradeFrom: null,
              collocations: [],
              exampleSentence: null,
              is_newly_learned_on_date: row.learned_date === targetDate,
              progress: stats,
            };
          }
          return {
            ...serializeVocabWord(entry, stats),
            is_newly_learned_on_date: row.learned_date === targetDate,
          };
        });

      return {
        profile_id: profileId,
        date: targetDate,
        timezone: HKT_TIMEZONE,
        count: matched.length,
        daily_log: dailyLog
          ? {
              log_date: dailyLog.log_date,
              mode: dailyLog.mode,
              cards_reviewed: dailyLog.cards_reviewed,
              new_words_learned: dailyLog.new_words_learned,
              correct_count: dailyLog.correct_count,
              total_attempts: dailyLog.total_attempts,
              duration_sec: dailyLog.duration_sec,
              updated_at: dailyLog.updated_at,
            }
          : null,
        words: matched,
      };
    }

    case 'get_writing_history': {
      const profileId = validateProfileId(rawArgs.profile_id);
      const limit = validateLimit(rawArgs.limit, 10);

      const rows = await ctx.store.getWritingHistory(profileId, limit);
      const entries = rows.map((row) => {
        const isSpeaking = isSpeakingWritingRow(row);
        const parsedScores: ParsedWritingScores | null = row.ai_feedback
          ? parseWritingScores(row.ai_feedback)
          : null;
        return {
          id: row.id,
          profile_id: row.profile_id,
          entry_date: row.entry_date,
          entry_type: isSpeaking ? 'speaking' : 'writing',
          is_speaking: isSpeaking,
          topic: row.topic,
          prompt_title: row.prompt_title,
          display_title: isSpeaking
            ? stripSpeakingTitle(row.prompt_title)
            : row.prompt_title,
          target_word_ids: Array.isArray(row.target_word_ids)
            ? row.target_word_ids
            : [],
          used_word_ids: Array.isArray(row.used_word_ids)
            ? row.used_word_ids
            : [],
          content: row.content ?? '',
          word_count: row.word_count ?? 0,
          duration_sec: isSpeaking ? extractDurationSec(row.content ?? '') : null,
          ai_feedback: row.ai_feedback ?? null,
          parsed_scores: parsedScores,
          created_at: row.created_at,
          updated_at: row.updated_at,
        };
      });

      return {
        profile_id: profileId,
        count: entries.length,
        entries,
      };
    }

    case 'save_writing_review': {
      const profileId = validateProfileId(rawArgs.profile_id);
      const topic = validateRequiredTopic(rawArgs.topic);
      const promptTitle = validateRequiredString(
        rawArgs.prompt_title,
        'prompt_title',
        300,
      );
      const content = validateRequiredString(rawArgs.content, 'content');
      const aiFeedback = validateRequiredString(
        rawArgs.ai_feedback,
        'ai_feedback',
      );
      const targetWordIds = validateStringArray(
        rawArgs.target_word_ids,
        'target_word_ids',
      );
      const usedWordIds =
        rawArgs.used_word_ids !== undefined
          ? validateStringArray(rawArgs.used_word_ids, 'used_word_ids')
          : detectUsedTargetIdsFromContent(content, targetWordIds);
      const entryDate = validateDateInput(rawArgs.entry_date, now);
      const requestedId = validateOptionalWritingId(rawArgs.writing_id);

      let writingId = requestedId ?? makeWritingId('w');
      let createdAt = nowIso;

      if (requestedId) {
        const existing = await ctx.store.getWritingMetaById(requestedId);
        if (existing) {
          if (existing.profile_id !== profileId) {
            throw new ToolInputError(
              `writing_id "${requestedId}" belongs to another profile.`,
            );
          }
          createdAt = existing.created_at || nowIso;
        }
        writingId = requestedId;
      }

      const row: WritingRow = {
        id: writingId,
        profile_id: profileId,
        entry_date: entryDate,
        topic,
        prompt_title: promptTitle,
        target_word_ids: targetWordIds,
        used_word_ids: usedWordIds,
        content,
        word_count: countEnglishWords(content),
        ai_feedback: aiFeedback,
        created_at: createdAt,
        updated_at: nowIso,
      };

      const saved = await ctx.store.upsertWriting(row);
      const parsedScores = parseWritingScores(saved.ai_feedback);

      return {
        saved: true,
        profile_id: profileId,
        entry: {
          ...saved,
          parsed_scores: parsedScores,
        },
      };
    }

    case 'log_speaking_practice': {
      const profileId = validateProfileId(rawArgs.profile_id);
      const topic = validateRequiredTopic(rawArgs.topic);
      const rawPromptTitle = validateRequiredString(
        rawArgs.prompt_title,
        'prompt_title',
        300,
      );
      const summaryNotes = validateRequiredString(
        rawArgs.summary_notes,
        'summary_notes',
      );
      const targetWordIds = validateStringArray(
        rawArgs.target_word_ids,
        'target_word_ids',
      );
      const usedWordIds = validateStringArray(
        rawArgs.used_word_ids,
        'used_word_ids',
      );

      let durationSec: number | undefined;
      if (rawArgs.duration_sec !== undefined) {
        if (
          typeof rawArgs.duration_sec !== 'number' ||
          !Number.isInteger(rawArgs.duration_sec) ||
          rawArgs.duration_sec < 0 ||
          rawArgs.duration_sec > 7200
        ) {
          throw new ToolInputError(
            'duration_sec must be an integer between 0 and 7200.',
          );
        }
        durationSec = rawArgs.duration_sec;
      }

      const entryDate = validateDateInput(rawArgs.entry_date, now);
      const requestedId = validateOptionalWritingId(rawArgs.writing_id);

      let writingId = requestedId ?? makeWritingId('w-spk');
      let createdAt = nowIso;

      if (requestedId) {
        const existing = await ctx.store.getWritingMetaById(requestedId);
        if (existing) {
          if (existing.profile_id !== profileId) {
            throw new ToolInputError(
              `writing_id "${requestedId}" belongs to another profile.`,
            );
          }
          createdAt = existing.created_at || nowIso;
        }
        writingId = requestedId;
      }

      const { storedTitle, cleanTitle } =
        normalizeSpeakingPromptTitle(rawPromptTitle);

      const durationSummary =
        durationSec !== undefined && durationSec > 0
          ? `練習時長 ${formatTimerClock(durationSec)}（${durationSec}s）`
          : '完成 1 分鐘開口練習';
      const usedSummary =
        usedWordIds.length > 0
          ? `，已開口運用 ${usedWordIds.length} / ${Math.max(targetWordIds.length, usedWordIds.length)} 個目標詞`
          : '';
      const content = `【屋企 1 分鐘口說練習】題目：${cleanTitle}（${durationSummary}${usedSummary}）。\n練習筆記：${summaryNotes}`;

      const row: WritingRow = {
        id: writingId,
        profile_id: profileId,
        entry_date: entryDate,
        topic,
        prompt_title: storedTitle,
        target_word_ids: targetWordIds,
        used_word_ids: usedWordIds,
        content,
        word_count: 0,
        ai_feedback: null,
        created_at: createdAt,
        updated_at: nowIso,
      };

      const saved = await ctx.store.upsertWriting(row);

      return {
        saved: true,
        profile_id: profileId,
        is_speaking: true,
        duration_sec: durationSec ?? null,
        entry: saved,
      };
    }

    default:
      throw new ToolInputError(`Unknown tool: ${toolName}`);
  }
}
