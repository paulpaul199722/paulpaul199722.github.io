import type { McpVocabTopic } from './vocabCatalog.ts';

export type QuarterId = '2026-12' | '2027-Q1' | '2027-Q2' | '2027-Q3' | '2027-Q4';
export type SessionMode = 'floor2' | 'daily10';

export interface ProgressRow {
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

export interface DailyLogRow {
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

export interface WritingRow {
  id: string;
  profile_id: string;
  entry_date: string;
  topic: McpVocabTopic;
  prompt_title: string;
  target_word_ids: string[];
  used_word_ids: string[];
  content: string;
  word_count: number;
  ai_feedback: string | null;
  created_at: string;
  updated_at: string;
}

export interface CheckinRow {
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

export interface SupabaseRestConfig {
  supabaseUrl: string;
  serviceRoleKey: string;
  fetchImpl?: typeof fetch;
}

export interface SupabaseStore {
  getProgress(profileId: string): Promise<ProgressRow[]>;
  getDailyLogs(profileId: string): Promise<DailyLogRow[]>;
  getDailyLogByDate(profileId: string, logDate: string): Promise<DailyLogRow | null>;
  getCheckins(profileId: string): Promise<CheckinRow[]>;
  getWritingHistory(profileId: string, limit: number): Promise<WritingRow[]>;
  getWritingMetaById(
    writingId: string,
  ): Promise<{ id: string; profile_id: string; created_at: string } | null>;
  upsertWriting(row: WritingRow): Promise<WritingRow>;
}

const TABLES = {
  progress: 'ielts8_progress',
  dailyLogs: 'ielts8_daily_logs',
  writing: 'ielts8_writing',
  checkins: 'ielts8_checkins',
} as const;

async function parseErrorMessage(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as {
      message?: string;
      hint?: string;
      code?: string;
    };
    const parts = [body.code, body.message, body.hint].filter(
      (v): v is string => typeof v === 'string' && v.trim().length > 0,
    );
    if (parts.length > 0) return parts.join(' - ');
  } catch {
    // Ignore non-JSON error body
  }
  return `Supabase REST error (HTTP ${res.status})`;
}

/**
 * Creates a stateless PostgREST client using Supabase Edge Function runtime
 * service-role credentials without external npm bundler dependencies.
 */
export function createSupabaseStore(config: SupabaseRestConfig): SupabaseStore {
  const baseUrl = config.supabaseUrl.replace(/\/+$/, '');
  const fetchFn = config.fetchImpl ?? globalThis.fetch;

  if (!baseUrl || !config.serviceRoleKey) {
    throw new Error('Supabase runtime configuration is missing.');
  }

  const baseHeaders = {
    apikey: config.serviceRoleKey,
    Authorization: `Bearer ${config.serviceRoleKey}`,
    'Content-Type': 'application/json',
  };

  async function requestJson<T>(
    pathAndQuery: string,
    init?: RequestInit,
  ): Promise<T> {
    const res = await fetchFn(`${baseUrl}/rest/v1/${pathAndQuery}`, {
      ...init,
      headers: {
        ...baseHeaders,
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res));
    }
    return (await res.json()) as T;
  }

  return {
    async getProgress(profileId: string): Promise<ProgressRow[]> {
      const pid = encodeURIComponent(profileId);
      return await requestJson<ProgressRow[]>(
        `${TABLES.progress}?profile_id=eq.${pid}&select=*&limit=1000`,
      );
    },

    async getDailyLogs(profileId: string): Promise<DailyLogRow[]> {
      const pid = encodeURIComponent(profileId);
      return await requestJson<DailyLogRow[]>(
        `${TABLES.dailyLogs}?profile_id=eq.${pid}&select=*&order=log_date.desc&limit=2000`,
      );
    },

    async getDailyLogByDate(
      profileId: string,
      logDate: string,
    ): Promise<DailyLogRow | null> {
      const pid = encodeURIComponent(profileId);
      const dt = encodeURIComponent(logDate);
      const rows = await requestJson<DailyLogRow[]>(
        `${TABLES.dailyLogs}?profile_id=eq.${pid}&log_date=eq.${dt}&select=*&limit=1`,
      );
      return rows[0] ?? null;
    },

    async getCheckins(profileId: string): Promise<CheckinRow[]> {
      const pid = encodeURIComponent(profileId);
      return await requestJson<CheckinRow[]>(
        `${TABLES.checkins}?profile_id=eq.${pid}&select=*&limit=50`,
      );
    },

    async getWritingHistory(
      profileId: string,
      limit: number,
    ): Promise<WritingRow[]> {
      const pid = encodeURIComponent(profileId);
      return await requestJson<WritingRow[]>(
        `${TABLES.writing}?profile_id=eq.${pid}&select=*&order=entry_date.desc,updated_at.desc,id.asc&limit=${limit}`,
      );
    },

    async getWritingMetaById(
      writingId: string,
    ): Promise<{ id: string; profile_id: string; created_at: string } | null> {
      const wid = encodeURIComponent(writingId);
      const rows = await requestJson<
        Array<{ id: string; profile_id: string; created_at: string }>
      >(
        `${TABLES.writing}?id=eq.${wid}&select=id,profile_id,created_at&limit=1`,
      );
      return rows[0] ?? null;
    },

    async upsertWriting(row: WritingRow): Promise<WritingRow> {
      const rows = await requestJson<WritingRow[]>(
        `${TABLES.writing}?on_conflict=id`,
        {
          method: 'POST',
          headers: {
            Prefer: 'resolution=merge-duplicates,return=representation',
          },
          body: JSON.stringify([row]),
        },
      );
      return rows[0] ?? row;
    },
  };
}
