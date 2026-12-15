import {
  createClient,
  type RealtimeChannel,
  type SupabaseClient,
} from '@supabase/supabase-js';
import type { TripUserState } from '../types/trip';
import { normalizeRoomCode, sanitizeUserState } from './storage';

export const SUPABASE_URL = 'https://zwrnjqzagbepowsiwzyf.supabase.co';
export const SUPABASE_KEY =
  'sb_publishable_H29ZE872GW5lh5jo41_m3w_9uiX-Ah1';
export const JP_TRIP_TABLE = 'jp_trip_state';

export type PullRoomResult =
  | { ok: true; data: TripUserState | null }
  | { ok: false; offline?: boolean; missingSchema?: boolean };

export type PushRoomResult =
  | { ok: true }
  | { ok: false; offline?: boolean; missingSchema?: boolean };

export type RealtimeChannelStatus = 'synced' | 'offline' | 'missing_table';

interface TripStateRow {
  room_code: string;
  payload: unknown;
  updated_at?: string;
}

interface SupabaseLikeError {
  code?: string;
  status?: number;
  statusCode?: number;
  message?: string;
  details?: string;
  hint?: string;
}

let cachedClient: SupabaseClient | null = null;
let overrideClient: SupabaseClient | null = null;
let schemaUnavailable = false;
let channelSeq = 0;

export function isSchemaUnavailable(): boolean {
  return schemaUnavailable;
}

export function resetSchemaUnavailableCache(): void {
  schemaUnavailable = false;
}

export function setSupabaseClientOverride(client: SupabaseClient | null): void {
  overrideClient = client;
  schemaUnavailable = false;
}

function getClient(explicitClient?: SupabaseClient): SupabaseClient | null {
  if (explicitClient) return explicitClient;
  if (overrideClient) return overrideClient;
  if (!cachedClient) {
    try {
      cachedClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
        realtime: {
          params: {
            eventsPerSecond: 2,
          },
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

function classifyError(
  err: unknown,
  httpStatus?: number
): { missingSchema?: boolean; offline?: boolean } {
  if (isBrowserOffline()) {
    return { offline: true };
  }

  const e = (err && typeof err === 'object' ? err : {}) as SupabaseLikeError;
  const code = String(e.code ?? '').toUpperCase();
  const status =
    typeof httpStatus === 'number'
      ? httpStatus
      : typeof e.status === 'number'
        ? e.status
        : typeof e.statusCode === 'number'
          ? e.statusCode
          : undefined;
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
    return { missingSchema: true };
  }

  return { offline: true };
}

function parseRowToUserState(
  row: TripStateRow | null | undefined,
  normalizedRoom: string
): TripUserState | null {
  if (!row || !row.payload || typeof row.payload !== 'object') {
    return null;
  }
  const sanitized = sanitizeUserState({
    ...(row.payload as Record<string, unknown>),
    roomCode: normalizedRoom,
  });
  if (sanitized.updatedAt === 0 && typeof row.updated_at === 'string') {
    const parsedTs = Date.parse(row.updated_at);
    if (Number.isFinite(parsedTs) && parsedTs > 0) {
      sanitized.updatedAt = parsedTs;
    }
  }
  return sanitized;
}

/**
 * Pull shared trip state for a room code.
 * 100% graceful degradation: never throws and never spams console errors.
 */
export async function pullRoomState(
  roomCode: string,
  client?: SupabaseClient
): Promise<PullRoomResult> {
  const normalized = normalizeRoomCode(roomCode);
  if (!normalized) {
    return { ok: false, offline: false, missingSchema: false };
  }
  if (schemaUnavailable) {
    return { ok: false, missingSchema: true };
  }
  if (isBrowserOffline()) {
    return { ok: false, offline: true };
  }

  const db = getClient(client);
  if (!db) {
    return { ok: false, offline: true };
  }

  try {
    const { data, error, status } = await db
      .from(JP_TRIP_TABLE)
      .select('room_code, payload, updated_at')
      .eq('room_code', normalized)
      .maybeSingle<TripStateRow>();

    if (error) {
      const classified = classifyError(error, status);
      if (classified.missingSchema) {
        schemaUnavailable = true;
      }
      return { ok: false, ...classified };
    }

    schemaUnavailable = false;
    return {
      ok: true,
      data: parseRowToUserState(data, normalized),
    };
  } catch (err) {
    const classified = classifyError(err);
    if (classified.missingSchema) {
      schemaUnavailable = true;
    }
    return { ok: false, ...classified };
  }
}

/**
 * Push sanitized TripUserState (strictly excluding local-only email fields)
 * to public.jp_trip_state. Never throws or logs console errors.
 */
export async function pushRoomState(
  roomCode: string,
  state: TripUserState,
  client?: SupabaseClient
): Promise<PushRoomResult> {
  const normalized = normalizeRoomCode(roomCode);
  if (!normalized) {
    return { ok: false, offline: false, missingSchema: false };
  }
  if (schemaUnavailable) {
    return { ok: false, missingSchema: true };
  }
  if (isBrowserOffline()) {
    return { ok: false, offline: true };
  }

  const db = getClient(client);
  if (!db) {
    return { ok: false, offline: true };
  }

  // Strictly whitelist TripUserState keys so personal EmailFormValues never leave device
  const payload = sanitizeUserState({
    ...state,
    roomCode: normalized,
    updatedAt: state.updatedAt > 0 ? state.updatedAt : Date.now(),
  });

  try {
    const { error, status } = await db.from(JP_TRIP_TABLE).upsert(
      {
        room_code: normalized,
        payload,
        updated_at: new Date(payload.updatedAt).toISOString(),
      },
      { onConflict: 'room_code' }
    );

    if (error) {
      const classified = classifyError(error, status);
      if (classified.missingSchema) {
        schemaUnavailable = true;
      }
      return { ok: false, ...classified };
    }

    schemaUnavailable = false;
    return { ok: true };
  } catch (err) {
    const classified = classifyError(err);
    if (classified.missingSchema) {
      schemaUnavailable = true;
    }
    return { ok: false, ...classified };
  }
}

/**
 * Subscribe to live room updates over Supabase Realtime.
 * Returns an idempotent unsubscribe function and degrades silently when
 * roomCode is empty, offline, or table is absent.
 */
export function subscribeRoomState(
  roomCode: string,
  onRemoteState: (remoteState: TripUserState) => void,
  onStatus?: (status: RealtimeChannelStatus) => void,
  client?: SupabaseClient
): () => void {
  const normalized = normalizeRoomCode(roomCode);
  if (!normalized || isBrowserOffline() || schemaUnavailable) {
    return () => {};
  }

  const db = getClient(client);
  if (!db) {
    return () => {};
  }

  let channel: RealtimeChannel | null = null;
  let unsubscribed = false;

  try {
    channelSeq += 1;
    const channelName = `jp-trip-room-${normalized}-${channelSeq}`;
    channel = db
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: JP_TRIP_TABLE,
          filter: `room_code=eq.${normalized}`,
        },
        (change) => {
          if (unsubscribed || change.eventType === 'DELETE') return;
          const row = change.new as TripStateRow | null;
          if (!row || (row.room_code && row.room_code !== normalized)) return;
          const parsed = parseRowToUserState(row, normalized);
          if (!parsed) return;
          try {
            onRemoteState(parsed);
          } catch {
            // Protect realtime listener from consumer errors
          }
        }
      )
      .subscribe((status) => {
        if (unsubscribed) return;
        if (status === 'SUBSCRIBED') {
          onStatus?.('synced');
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          onStatus?.(schemaUnavailable ? 'missing_table' : 'offline');
        }
      });
  } catch {
    channel = null;
  }

  return () => {
    unsubscribed = true;
    if (channel) {
      const target = channel;
      channel = null;
      try {
        void db.removeChannel(target);
      } catch {
        // Ignore teardown errors during unmount or offline transitions
      }
    }
  };
}
