import { TOPIC_META, VOCAB_BY_ID, VOCAB_BY_TOPIC } from '../../data/vocab';
import { normalizeProfileId, safeGetItem, safeSetItem } from '../../lib/storage';
import type { TopicId, VocabEntry, WordProgress } from '../../types/ielts';

export type StudioMode = 'writing' | 'speaking';

export const WRITING_WORD_GOAL = 80;
export const TARGET_WORD_COUNT = 5;
export const SPEAKING_TITLE_PREFIX = '【1 分鐘口說】';

const DRAFT_STORAGE_PREFIX = 'ielts8:sundayDraft:';

export interface SundayDraftSnapshot {
  topic: TopicId;
  promptIdx: number;
  rerollCount: number;
  mode: StudioMode;
  content: string;
  activeEntryId: string | null;
  activeCreatedAt: string | null;
  savedBaseline: string;
  loadedTargetWordIds: string[] | null;
  aiFeedback: string | null;
  spokenCueIds: string[];
  updatedAt: string;
}

export interface TargetWordBatchResult {
  words: VocabEntry[];
  batchIndex: number;
  totalBatches: number;
  isCustomLoaded: boolean;
  isRerolled: boolean;
}

function getDraftKey(profileId: string): string {
  return `${DRAFT_STORAGE_PREFIX}${normalizeProfileId(profileId)}`;
}

/**
 * Loads the persisted Sunday Studio working draft for a profile, returning null
 * if no valid draft exists or storage is inaccessible.
 */
export function loadSundayDraft(profileId: string): SundayDraftSnapshot | null {
  const raw = safeGetItem(getDraftKey(profileId));
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<SundayDraftSnapshot>;
    if (!parsed || typeof parsed !== 'object') return null;
    const topic =
      typeof parsed.topic === 'string' && parsed.topic in TOPIC_META
        ? (parsed.topic as TopicId)
        : null;
    if (!topic) return null;

    const mode: StudioMode = parsed.mode === 'speaking' ? 'speaking' : 'writing';
    const content = typeof parsed.content === 'string' ? parsed.content : '';
    const promptIdx =
      typeof parsed.promptIdx === 'number' && Number.isFinite(parsed.promptIdx)
        ? Math.max(0, Math.floor(parsed.promptIdx))
        : 0;
    const rerollCount =
      typeof parsed.rerollCount === 'number' && Number.isFinite(parsed.rerollCount)
        ? Math.max(0, Math.floor(parsed.rerollCount))
        : 0;

    return {
      topic,
      promptIdx,
      rerollCount,
      mode,
      content,
      activeEntryId: typeof parsed.activeEntryId === 'string' ? parsed.activeEntryId : null,
      activeCreatedAt: typeof parsed.activeCreatedAt === 'string' ? parsed.activeCreatedAt : null,
      savedBaseline: typeof parsed.savedBaseline === 'string' ? parsed.savedBaseline : '',
      loadedTargetWordIds: Array.isArray(parsed.loadedTargetWordIds)
        ? parsed.loadedTargetWordIds.filter((id): id is string => typeof id === 'string')
        : null,
      aiFeedback: typeof parsed.aiFeedback === 'string' ? parsed.aiFeedback : null,
      spokenCueIds: Array.isArray(parsed.spokenCueIds)
        ? parsed.spokenCueIds.filter((id): id is string => typeof id === 'string')
        : [],
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return null;
  }
}

/** Persists the current working draft in localStorage under the active profile. */
export function saveSundayDraft(profileId: string, draft: SundayDraftSnapshot): void {
  try {
    safeSetItem(getDraftKey(profileId), JSON.stringify(draft));
  } catch {
    // Ignore serialization or quota errors.
  }
}

/** Clears the temporary working draft for a profile once saved or discarded. */
export function clearSundayDraft(profileId: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(getDraftKey(profileId));
    }
  } catch {
    // Ignore storage access errors.
  }
}

/**
 * Copies text to the system clipboard with an execCommand fallback for
 * browsers without async Clipboard permissions.
 */
export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  if (typeof document === 'undefined') return false;
  try {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.left = '-9999px';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    return ok;
  } catch {
    return false;
  }
}

/** Formats integer seconds into `MM:SS` for the 1-minute speaking clock. */
export function formatTimerClock(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const mins = String(Math.floor(clamped / 60)).padStart(2, '0');
  const rem = String(clamped % 60).padStart(2, '0');
  return `${mins}:${rem}`;
}

/**
 * Resolves the active 5 target words, preserving saved history entries' exact
 * `targetWordIds` when loaded, weekly recency order on Batch 1, and clean
 * non-overlapping topic batches when rotating with `換一組 5 個詞`.
 */
export function getTargetWordSelection({
  topic,
  defaultSelection,
  rerollCount,
  progress,
  loadedTargetWordIds,
}: {
  topic: TopicId;
  defaultSelection: VocabEntry[];
  rerollCount: number;
  progress: Record<string, WordProgress>;
  loadedTargetWordIds: string[] | null;
}): TargetWordBatchResult {
  if (loadedTargetWordIds && loadedTargetWordIds.length > 0) {
    const resolved = loadedTargetWordIds
      .map((id) => VOCAB_BY_ID[id])
      .filter((entry): entry is VocabEntry => Boolean(entry));
    if (resolved.length > 0) {
      return {
        words: resolved,
        batchIndex: 1,
        totalBatches: 1,
        isCustomLoaded: true,
        isRerolled: false,
      };
    }
  }

  const pool = VOCAB_BY_TOPIC[topic] ?? [];
  if (pool.length <= TARGET_WORD_COUNT) {
    return {
      words: defaultSelection.length > 0 ? defaultSelection : pool,
      batchIndex: 1,
      totalBatches: 1,
      isCustomLoaded: false,
      isRerolled: false,
    };
  }

  // Keep weekly-recommended words as Batch 1, then learned words by recency, then remaining pool.
  const baseIds = new Set(defaultSelection.map((w) => w.id));
  const remaining = pool.filter((entry) => !baseIds.has(entry.id));
  remaining.sort((a, b) => {
    const pa = progress[a.id];
    const pb = progress[b.id];
    if (Boolean(pa) !== Boolean(pb)) return pa ? -1 : 1;
    if (pa && pb) {
      if (pa.learnedDate !== pb.learnedDate) {
        return pb.learnedDate.localeCompare(pa.learnedDate);
      }
      if (pa.box !== pb.box) return pa.box - pb.box;
    }
    return a.id.localeCompare(b.id);
  });

  const ordered = [...defaultSelection, ...remaining];
  const totalBatches = Math.max(1, Math.ceil(ordered.length / TARGET_WORD_COUNT));
  const normalizedBatch = ((rerollCount % totalBatches) + totalBatches) % totalBatches;

  if (normalizedBatch === 0) {
    return {
      words: defaultSelection,
      batchIndex: 1,
      totalBatches,
      isCustomLoaded: false,
      isRerolled: false,
    };
  }

  const start = Math.min(
    normalizedBatch * TARGET_WORD_COUNT,
    Math.max(0, ordered.length - TARGET_WORD_COUNT),
  );
  return {
    words: ordered.slice(start, start + TARGET_WORD_COUNT),
    batchIndex: normalizedBatch + 1,
    totalBatches,
    isCustomLoaded: false,
    isRerolled: true,
  };
}

/** Strips the speaking prefix when matching or rendering saved history titles. */
export function stripSpeakingTitlePrefix(title: string): string {
  return title.startsWith(SPEAKING_TITLE_PREFIX)
    ? title.slice(SPEAKING_TITLE_PREFIX.length).trim()
    : title;
}
