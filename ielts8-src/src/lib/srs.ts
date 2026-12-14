import type {
  BoxLevel,
  DailyLog,
  GradeRating,
  SessionMode,
  TopicId,
  VocabEntry,
  WordProgress,
  WritingEntry,
} from '../types/ielts';

const MS_PER_DAY = 86_400_000;

export const BOX_INTERVAL_DAYS: Record<BoxLevel, number> = {
  0: 0,
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 21,
};

export const MATURE_BOX_LEVEL: BoxLevel = 5;
export const MAX_DAILY_CARDS = 18;
export const DAILY_NEW_WORD_LIMIT = 4;
export const BACKLOG_DUE_THRESHOLD = 12;
export const FLOOR2_CARD_COUNT = 3;
export const YEAR_2027_CHECKIN_GOAL = 300;
export const WEEKLY_WRITING_WORD_GOAL = 5;
export const YEARLY_WRITING_WORD_GOAL = 250;

export const BACKLOG_PAUSE_MESSAGE =
  '今日到期複習較多，已自動暫停派發新字，先輕鬆清完舊帳！';

export type CardStage = 'learn_mcq' | 'cloze_guided' | 'cloze_audio_type';

export interface SessionQueueItem {
  entry: VocabEntry;
  progress?: WordProgress;
  stage: CardStage;
  isNew: boolean;
  isDue: boolean;
  overdueDays: number;
}

export interface BuildSessionQueueOptions {
  /** When true, bypasses the remaining daily new-word cap (still respects backlog protection & MAX_DAILY_CARDS). */
  allowExtraNew?: boolean;
}

export interface SessionQueue {
  mode: SessionMode;
  items: SessionQueueItem[];
  dueCount: number;
  newCount: number;
  backlogPausedNew: boolean;
  backlogMessage?: string;
}

export interface SundayWordSelection {
  topic: TopicId;
  words: VocabEntry[];
  recentLearnedIds: string[];
  topicLearnedIds: string[];
  curatedFillIds: string[];
}

export type AccuracyHealthStatus =
  | 'insufficient'
  | 'low'
  | 'optimal'
  | 'good'
  | 'high';

export interface KpiInput {
  vocab: VocabEntry[];
  progress: Record<string, WordProgress>;
  dailyLogs: Record<string, DailyLog>;
  writings: WritingEntry[];
  now?: Date;
}

export interface KpiMetrics {
  currentStreak: number;
  longestStreak: number;
  checkedInDays2027: number;
  checkedInDays2026Beta: number;
  checkedInDaysTotal: number;
  year2027Goal: number;
  matureCount: number;
  learningCount: number;
  requeuedCount: number;
  unseenCount: number;
  totalVocabCount: number;
  coreVocabCount: number;
  coreMatureCount: number;
  harvestedVocabCount: number;
  harvestedMatureCount: number;
  rolling7dCorrect: number;
  rolling7dAttempts: number;
  rolling7dAccuracy: number | null;
  rolling7dAccuracyPercent: number | null;
  accuracyHealth: AccuracyHealthStatus;
  weeklyUsedWordsCount: number;
  weeklyUsedWordsGoal: number;
  yearlyUsedWordsCount: number;
  usedWords2027Count: number;
  yearlyUsedWordsGoal: number;
}

export type HeatmapView = '2026-12' | '2027';
export type HeatmapLevel = 0 | 1 | 2;

export interface HeatmapDayCell {
  date: string;
  month: number;
  dayOfMonth: number;
  weekday: number;
  level: HeatmapLevel;
  log?: DailyLog;
  isFuture: boolean;
  isToday: boolean;
}

export interface HeatmapGrid {
  view: HeatmapView;
  days: HeatmapDayCell[];
  weeks: (HeatmapDayCell | null)[][];
  activeDays: number;
  floor2Days: number;
  daily10Days: number;
}

const SPECIFIC_TOPICS: TopicId[] = [
  'environment',
  'education',
  'technology',
  'health',
  'economy',
  'urban',
  'society',
];

/** Formats a Date into local calendar YYYY-MM-DD without UTC day-shift bugs. */
export function formatLocalDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parses YYYY-MM-DD into a local-noon Date safe from DST midnight jumps. */
export function parseLocalDate(dateStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    return new Date(NaN);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day, 12, 0, 0, 0);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return new Date(NaN);
  }
  return parsed;
}

function shiftLocalDateStr(dateStr: string, deltaDays: number): string {
  const base = parseLocalDate(dateStr);
  if (Number.isNaN(base.getTime())) {
    return '';
  }
  base.setDate(base.getDate() + deltaDays);
  return formatLocalDate(base);
}

function diffLocalCalendarDays(fromDateStr: string, toDateStr: string): number {
  const from = parseLocalDate(fromDateStr);
  const to = parseLocalDate(toDateStr);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    return NaN;
  }
  return Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);
}

/** Maps a Leitner box level to the active study card interaction stage. */
export function getCardStage(box: BoxLevel): CardStage {
  if (box === 0) return 'learn_mcq';
  if (box <= 2) return 'cloze_guided';
  return 'cloze_audio_type';
}

/** Returns true once a word reaches Box 5 (21d+ Mature / 熟字). */
export function isMatureWord(progress?: WordProgress): boolean {
  return Boolean(progress && progress.box >= MATURE_BOX_LEVEL);
}

/** Computes scheduled interval days for a box, scaling gently at Box 5 (21d+). */
export function getIntervalDaysForBox(box: BoxLevel, streak = 0): number {
  const base = BOX_INTERVAL_DAYS[box];
  if (box < 5) {
    return base;
  }
  const bonusWeeks = Math.max(0, streak - 5);
  return base + Math.min(21, bonusWeeks * 7);
}

/**
 * Applies a Leitner grading transition and returns the updated WordProgress.
 */
export function gradeWord(
  prev: WordProgress | undefined,
  rating: GradeRating,
  now: Date = new Date(),
): WordProgress {
  const nowIso = now.toISOString();
  const todayStr = formatLocalDate(now);
  const prevBox: BoxLevel = prev?.box ?? 0;
  const attempts = (prev?.attempts ?? 0) + 1;
  const learnedDate = prev?.learnedDate || todayStr;

  let nextBox: BoxLevel;
  let intervalDays: number;
  let correctCount = prev?.correctCount ?? 0;
  let wrongCount = prev?.wrongCount ?? 0;
  let streak = prev?.streak ?? 0;

  if (rating === 'again') {
    // Box 0 words stay at Box 0 for immediate same-day retry; learned words reset to Box 1.
    nextBox = prevBox === 0 ? 0 : 1;
    intervalDays = nextBox === 0 ? 0 : BOX_INTERVAL_DAYS[1];
    wrongCount += 1;
    streak = 0;
  } else if (rating === 'hard') {
    nextBox = prevBox === 0 ? 1 : prevBox;
    const prevInterval = BOX_INTERVAL_DAYS[prevBox];
    intervalDays = Math.max(1, prevInterval);
    correctCount += 1;
  } else {
    nextBox = Math.min(5, prevBox + 1) as BoxLevel;
    streak += 1;
    intervalDays = getIntervalDaysForBox(nextBox, streak);
    correctCount += 1;
  }

  const nextReviewAt = new Date(
    now.getTime() + intervalDays * MS_PER_DAY,
  ).toISOString();

  return {
    box: nextBox,
    nextReviewAt,
    lastReviewedAt: nowIso,
    attempts,
    correctCount,
    wrongCount,
    streak,
    learnedDate,
    updatedAt: nowIso,
  };
}

function getNextReviewMs(progress: WordProgress): number {
  const ms = Date.parse(progress.nextReviewAt);
  return Number.isFinite(ms) ? ms : 0;
}

function compareDueEntries(
  a: { entry: VocabEntry; progress: WordProgress; nextMs: number },
  b: { entry: VocabEntry; progress: WordProgress; nextMs: number },
  nowMs: number,
): number {
  const aOverdueDays = Math.max(0, Math.floor((nowMs - a.nextMs) / MS_PER_DAY));
  const bOverdueDays = Math.max(0, Math.floor((nowMs - b.nextMs) / MS_PER_DAY));
  if (aOverdueDays !== bOverdueDays) {
    return bOverdueDays - aOverdueDays;
  }
  if (a.progress.box !== b.progress.box) {
    return a.progress.box - b.progress.box;
  }
  if (a.nextMs !== b.nextMs) {
    return a.nextMs - b.nextMs;
  }
  return a.entry.id.localeCompare(b.entry.id);
}

function isHarvestedEntry(entry: VocabEntry): boolean {
  return (entry as { source?: string }).source === 'harvested';
}

/**
 * Prioritises newly harvested unlearned words (newest-first) inside the daily
 * new-word cap, then backfills remaining slots by interleaving core universal
 * words (60%) with round-robin core topic words (40%).
 */
function pickNewWords(
  vocab: VocabEntry[],
  progress: Record<string, WordProgress>,
  maxCount: number,
): VocabEntry[] {
  if (maxCount <= 0) return [];

  const unlearned = vocab.filter((entry) => !progress[entry.id]);
  if (unlearned.length === 0) return [];

  const harvestedUnlearned = unlearned.filter(isHarvestedEntry).reverse();
  const coreUnlearned = unlearned.filter((entry) => !isHarvestedEntry(entry));

  const picked: VocabEntry[] = harvestedUnlearned.slice(0, maxCount);
  if (picked.length >= maxCount || coreUnlearned.length === 0) {
    return picked;
  }

  const universalPool = coreUnlearned.filter((e) => e.isUniversal);
  const topicBuckets = new Map<TopicId, VocabEntry[]>();
  for (const topic of SPECIFIC_TOPICS) {
    topicBuckets.set(topic, []);
  }
  const extraTopics: VocabEntry[] = [];
  for (const entry of coreUnlearned) {
    if (entry.isUniversal) continue;
    const bucket = topicBuckets.get(entry.topic);
    if (bucket) {
      bucket.push(entry);
    } else {
      extraTopics.push(entry);
    }
  }

  const topicPool: VocabEntry[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const topic of SPECIFIC_TOPICS) {
      const bucket = topicBuckets.get(topic);
      const next = bucket?.shift();
      if (next) {
        topicPool.push(next);
        added = true;
      }
    }
  }
  topicPool.push(...extraTopics);

  const pattern: Array<'universal' | 'topic'> = [
    'universal',
    'universal',
    'topic',
    'universal',
    'topic',
  ];
  const coreVocabCount = vocab.reduce(
    (count, entry) => count + (isHarvestedEntry(entry) ? 0 : 1),
    0,
  );
  const coreLearnedCount = coreVocabCount - coreUnlearned.length;
  let phase = coreLearnedCount % pattern.length;

  let uIdx = 0;
  let tIdx = 0;

  while (
    picked.length < maxCount &&
    (uIdx < universalPool.length || tIdx < topicPool.length)
  ) {
    const slot = pattern[phase % pattern.length];
    phase += 1;

    if (slot === 'universal') {
      if (uIdx < universalPool.length) {
        picked.push(universalPool[uIdx++]);
      } else if (tIdx < topicPool.length) {
        picked.push(topicPool[tIdx++]);
      }
    } else {
      if (tIdx < topicPool.length) {
        picked.push(topicPool[tIdx++]);
      } else if (uIdx < universalPool.length) {
        picked.push(universalPool[uIdx++]);
      }
    }
  }

  return picked;
}

/**
 * Builds the deterministic session queue for either `daily10` or `floor2` mode.
 */
export function buildSessionQueue(
  vocab: VocabEntry[],
  progress: Record<string, WordProgress>,
  mode: SessionMode,
  now: Date = new Date(),
  options?: BuildSessionQueueOptions,
): SessionQueue {
  const nowMs = now.getTime();
  const dueCandidates: Array<{
    entry: VocabEntry;
    progress: WordProgress;
    nextMs: number;
  }> = [];

  for (const entry of vocab) {
    const p = progress[entry.id];
    if (!p) continue;
    const nextMs = getNextReviewMs(p);
    if (nextMs <= nowMs) {
      dueCandidates.push({ entry, progress: p, nextMs });
    }
  }

  dueCandidates.sort((a, b) => compareDueEntries(a, b, nowMs));
  const dueCount = dueCandidates.length;

  const toDueItem = (item: {
    entry: VocabEntry;
    progress: WordProgress;
    nextMs: number;
  }): SessionQueueItem => ({
    entry: item.entry,
    progress: item.progress,
    stage: getCardStage(item.progress.box),
    isNew: false,
    isDue: true,
    overdueDays: Math.max(0, Math.floor((nowMs - item.nextMs) / MS_PER_DAY)),
  });

  if (mode === 'floor2') {
    const items: SessionQueueItem[] = dueCandidates
      .slice(0, FLOOR2_CARD_COUNT)
      .map(toDueItem);

    if (items.length < FLOOR2_CARD_COUNT) {
      const selectedIds = new Set(items.map((item) => item.entry.id));
      const nonDueLearned = vocab
        .filter((entry) => progress[entry.id] && !selectedIds.has(entry.id))
        .map((entry) => {
          const p = progress[entry.id];
          return { entry, progress: p, nextMs: getNextReviewMs(p) };
        })
        .sort((a, b) => {
          if (a.progress.box !== b.progress.box) {
            return a.progress.box - b.progress.box;
          }
          if (a.nextMs !== b.nextMs) {
            return a.nextMs - b.nextMs;
          }
          return a.entry.id.localeCompare(b.entry.id);
        });

      for (const candidate of nonDueLearned) {
        if (items.length >= FLOOR2_CARD_COUNT) break;
        items.push({
          entry: candidate.entry,
          progress: candidate.progress,
          stage: getCardStage(candidate.progress.box),
          isNew: false,
          isDue: false,
          overdueDays: 0,
        });
      }
    }

    let newCount = 0;
    if (items.length < FLOOR2_CARD_COUNT) {
      const fillers = pickNewWords(
        vocab,
        progress,
        FLOOR2_CARD_COUNT - items.length,
      );
      for (const entry of fillers) {
        items.push({
          entry,
          progress: undefined,
          stage: 'learn_mcq',
          isNew: true,
          isDue: false,
          overdueDays: 0,
        });
        newCount += 1;
      }
    }

    return {
      mode,
      items,
      dueCount,
      newCount,
      backlogPausedNew: false,
    };
  }

  // daily10 mode with backlog protection, daily new-word quota, & hard cap
  const backlogPausedNew = dueCount > BACKLOG_DUE_THRESHOLD;
  const dueItems = dueCandidates.slice(0, MAX_DAILY_CARDS).map(toDueItem);
  const remainingSlots = Math.max(0, MAX_DAILY_CARDS - dueItems.length);
  const todayStr = formatLocalDate(now);
  const learnedTodayCount = Object.values(progress).filter(
    (entry) => entry && entry.learnedDate === todayStr,
  ).length;
  const dailyNewRemaining = options?.allowExtraNew
    ? DAILY_NEW_WORD_LIMIT
    : Math.max(0, DAILY_NEW_WORD_LIMIT - learnedTodayCount);
  const allowedNew = backlogPausedNew
    ? 0
    : Math.min(dailyNewRemaining, remainingSlots);

  const newEntries = pickNewWords(vocab, progress, allowedNew);
  const newItems: SessionQueueItem[] = newEntries.map((entry) => ({
    entry,
    progress: undefined,
    stage: 'learn_mcq',
    isNew: true,
    isDue: false,
    overdueDays: 0,
  }));

  const backlogMessage = backlogPausedNew
    ? dueCount > MAX_DAILY_CARDS
      ? `${BACKLOG_PAUSE_MESSAGE}每次上限 ${MAX_DAILY_CARDS} 張，餘下 ${dueCount - MAX_DAILY_CARDS} 詞留待下次輕鬆處理。`
      : BACKLOG_PAUSE_MESSAGE
    : undefined;

  return {
    mode,
    items: [...dueItems, ...newItems],
    dueCount,
    newCount: newItems.length,
    backlogPausedNew,
    ...(backlogMessage ? { backlogMessage } : {}),
  };
}

function isLearnedInLast7Days(progress: WordProgress, todayStr: string): boolean {
  const learnedStr = progress.learnedDate || formatLocalDate(new Date(progress.lastReviewedAt));
  const diff = diffLocalCalendarDays(learnedStr, todayStr);
  return Number.isFinite(diff) && diff >= 0 && diff <= 6;
}

/**
 * Selects 5 same-topic target words for Sunday Output Studio, preferring words
 * learned in the last 7 days and gracefully backfilling on Day 1 or thin weeks.
 */
export function pickSundayWords(
  vocab: VocabEntry[],
  progress: Record<string, WordProgress>,
  preferredTopic?: TopicId,
  now: Date = new Date(),
): SundayWordSelection {
  const todayStr = formatLocalDate(now);
  const byTopic = new Map<TopicId, VocabEntry[]>();
  for (const entry of vocab) {
    const list = byTopic.get(entry.topic);
    if (list) list.push(entry);
    else byTopic.set(entry.topic, [entry]);
  }

  let selectedTopic: TopicId;

  if (preferredTopic) {
    selectedTopic = preferredTopic;
  } else {
    const statsFor = (topic: TopicId) => {
      const entries = byTopic.get(topic) ?? [];
      let recent = 0;
      let learned = 0;
      for (const entry of entries) {
        const p = progress[entry.id];
        if (!p) continue;
        learned += 1;
        if (isLearnedInLast7Days(p, todayStr)) {
          recent += 1;
        }
      }
      return { topic, recent, learned, total: entries.length };
    };

    const specificStats = SPECIFIC_TOPICS.map(statsFor).filter(
      (s) => s.total > 0,
    );
    specificStats.sort((a, b) => {
      if (a.recent !== b.recent) return b.recent - a.recent;
      if (a.learned !== b.learned) return b.learned - a.learned;
      return SPECIFIC_TOPICS.indexOf(a.topic) - SPECIFIC_TOPICS.indexOf(b.topic);
    });

    const bestSpecific = specificStats[0];
    const argumentStats = statsFor('argument');

    if (bestSpecific && bestSpecific.recent >= WEEKLY_WRITING_WORD_GOAL) {
      selectedTopic = bestSpecific.topic;
    } else if (
      argumentStats.total >= WEEKLY_WRITING_WORD_GOAL &&
      argumentStats.recent >= WEEKLY_WRITING_WORD_GOAL
    ) {
      selectedTopic = 'argument';
    } else if (bestSpecific && (bestSpecific.recent > 0 || bestSpecific.learned > 0)) {
      selectedTopic = bestSpecific.topic;
    } else if (argumentStats.recent > 0 || argumentStats.learned > 0) {
      selectedTopic = 'argument';
    } else if (bestSpecific) {
      selectedTopic = bestSpecific.topic;
    } else {
      selectedTopic = 'argument';
    }
  }

  const topicEntries = byTopic.get(selectedTopic) ?? [];
  const sortByRecencyAndBox = (a: VocabEntry, b: VocabEntry): number => {
    const pa = progress[a.id];
    const pb = progress[b.id];
    if (pa.learnedDate !== pb.learnedDate) {
      return pb.learnedDate.localeCompare(pa.learnedDate);
    }
    if (pa.box !== pb.box) {
      return pa.box - pb.box;
    }
    return a.id.localeCompare(b.id);
  };

  const recentLearned = topicEntries
    .filter((entry) => {
      const p = progress[entry.id];
      return Boolean(p && isLearnedInLast7Days(p, todayStr));
    })
    .sort(sortByRecencyAndBox);

  const olderLearned = topicEntries
    .filter((entry) => {
      const p = progress[entry.id];
      return Boolean(p && !isLearnedInLast7Days(p, todayStr));
    })
    .sort(sortByRecencyAndBox);

  const unlearned = topicEntries.filter((entry) => !progress[entry.id]);

  const picked: VocabEntry[] = [];
  const recentLearnedIds: string[] = [];
  const topicLearnedIds: string[] = [];
  const curatedFillIds: string[] = [];

  for (const entry of recentLearned) {
    if (picked.length >= WEEKLY_WRITING_WORD_GOAL) break;
    picked.push(entry);
    recentLearnedIds.push(entry.id);
  }

  for (const entry of olderLearned) {
    if (picked.length >= WEEKLY_WRITING_WORD_GOAL) break;
    picked.push(entry);
    topicLearnedIds.push(entry.id);
  }

  for (const entry of unlearned) {
    if (picked.length >= WEEKLY_WRITING_WORD_GOAL) break;
    picked.push(entry);
    curatedFillIds.push(entry.id);
  }

  return {
    topic: selectedTopic,
    words: picked,
    recentLearnedIds,
    topicLearnedIds,
    curatedFillIds,
  };
}

function classifyAccuracyHealth(
  correct: number,
  attempts: number,
): AccuracyHealthStatus {
  if (attempts < 5) return 'insufficient';
  const ratio = correct / attempts;
  if (ratio < 0.8) return 'low';
  if (ratio <= 0.9) return 'optimal';
  if (ratio <= 0.95) return 'good';
  return 'high';
}

function computeStreaks(
  dailyLogs: Record<string, DailyLog>,
  todayStr: string,
): { currentStreak: number; longestStreak: number } {
  const validDates = Object.keys(dailyLogs)
    .filter((dateStr) => {
      const parsed = parseLocalDate(dateStr);
      return !Number.isNaN(parsed.getTime()) && Boolean(dailyLogs[dateStr]);
    })
    .sort();

  if (validDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const dateSet = new Set(validDates);

  // Current streak remains alive today before today's check-in as long as yesterday is checked in.
  let currentStreak = 0;
  let cursor = dateSet.has(todayStr)
    ? todayStr
    : shiftLocalDateStr(todayStr, -1);

  while (cursor && dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = shiftLocalDateStr(cursor, -1);
  }

  let longestStreak = 0;
  let run = 0;
  let prevDate = '';

  for (const dateStr of validDates) {
    if (prevDate && diffLocalCalendarDays(prevDate, dateStr) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) {
      longestStreak = run;
    }
    prevDate = dateStr;
  }

  return { currentStreak, longestStreak };
}

/**
 * Computes the 3-layer IELTS KPI metrics: check-in streaks, Box 5 maturity,
 * 7-day accuracy health zone, and weekly/yearly active writing output.
 */
export function computeKpiMetrics({
  vocab,
  progress,
  dailyLogs,
  writings,
  now = new Date(),
}: KpiInput): KpiMetrics {
  const todayStr = formatLocalDate(now);
  const currentYearPrefix = `${now.getFullYear()}-`;

  const { currentStreak, longestStreak } = computeStreaks(dailyLogs, todayStr);

  let checkedInDays2027 = 0;
  let checkedInDays2026Beta = 0;
  let checkedInDaysTotal = 0;
  let rolling7dCorrect = 0;
  let rolling7dAttempts = 0;

  for (const [dateStr, log] of Object.entries(dailyLogs)) {
    if (!log) continue;
    checkedInDaysTotal += 1;
    if (dateStr.startsWith('2027-')) {
      checkedInDays2027 += 1;
    } else if (dateStr.startsWith('2026-12-')) {
      checkedInDays2026Beta += 1;
    }

    const ageDays = diffLocalCalendarDays(dateStr, todayStr);
    if (Number.isFinite(ageDays) && ageDays >= 0 && ageDays <= 6) {
      rolling7dCorrect += log.correctCount ?? 0;
      rolling7dAttempts += log.totalAttempts ?? 0;
    }
  }

  let matureCount = 0;
  let learningCount = 0;
  let requeuedCount = 0;
  let unseenCount = 0;
  let coreVocabCount = 0;
  let coreMatureCount = 0;
  let harvestedVocabCount = 0;
  let harvestedMatureCount = 0;

  for (const entry of vocab) {
    const harvested = isHarvestedEntry(entry);
    if (harvested) {
      harvestedVocabCount += 1;
    } else {
      coreVocabCount += 1;
    }

    const p = progress[entry.id];
    if (!p) {
      unseenCount += 1;
    } else if (p.box >= MATURE_BOX_LEVEL) {
      matureCount += 1;
      if (harvested) {
        harvestedMatureCount += 1;
      } else {
        coreMatureCount += 1;
      }
    } else if (p.box >= 1) {
      learningCount += 1;
    } else {
      requeuedCount += 1;
    }
  }

  const rolling7dAccuracy =
    rolling7dAttempts > 0 ? rolling7dCorrect / rolling7dAttempts : null;
  const rolling7dAccuracyPercent =
    rolling7dAccuracy !== null
      ? Math.round(rolling7dAccuracy * 1000) / 10
      : null;

  const weeklyUsedSet = new Set<string>();
  const yearlyUsedSet = new Set<string>();
  const used2027Set = new Set<string>();

  for (const writing of writings) {
    const ageDays = diffLocalCalendarDays(writing.date, todayStr);
    const inLast7Days = Number.isFinite(ageDays) && ageDays >= 0 && ageDays <= 6;
    const inCurrentYear = writing.date.startsWith(currentYearPrefix);
    const in2027 = writing.date.startsWith('2027-');

    for (const wordId of writing.usedWordIds) {
      if (!wordId) continue;
      if (inLast7Days) weeklyUsedSet.add(wordId);
      if (inCurrentYear) yearlyUsedSet.add(wordId);
      if (in2027) used2027Set.add(wordId);
    }
  }

  return {
    currentStreak,
    longestStreak,
    checkedInDays2027,
    checkedInDays2026Beta,
    checkedInDaysTotal,
    year2027Goal: YEAR_2027_CHECKIN_GOAL,
    matureCount,
    learningCount,
    requeuedCount,
    unseenCount,
    totalVocabCount: vocab.length,
    coreVocabCount,
    coreMatureCount,
    harvestedVocabCount,
    harvestedMatureCount,
    rolling7dCorrect,
    rolling7dAttempts,
    rolling7dAccuracy,
    rolling7dAccuracyPercent,
    accuracyHealth: classifyAccuracyHealth(rolling7dCorrect, rolling7dAttempts),
    weeklyUsedWordsCount: weeklyUsedSet.size,
    weeklyUsedWordsGoal: WEEKLY_WRITING_WORD_GOAL,
    yearlyUsedWordsCount: yearlyUsedSet.size,
    usedWords2027Count: used2027Set.size,
    yearlyUsedWordsGoal: YEARLY_WRITING_WORD_GOAL,
  };
}

/**
 * Generates ordered calendar day cells for either the 2026-12 Beta month or full 2027.
 */
export function buildHeatmapDays(
  dailyLogs: Record<string, DailyLog>,
  view: HeatmapView,
  now: Date = new Date(),
): HeatmapDayCell[] {
  const todayStr = formatLocalDate(now);
  const startDate =
    view === '2026-12' ? new Date(2026, 11, 1, 12, 0, 0) : new Date(2027, 0, 1, 12, 0, 0);
  const endDate =
    view === '2026-12' ? new Date(2026, 11, 31, 12, 0, 0) : new Date(2027, 11, 31, 12, 0, 0);

  const days: HeatmapDayCell[] = [];
  const cursor = new Date(startDate.getTime());

  while (cursor.getTime() <= endDate.getTime()) {
    const date = formatLocalDate(cursor);
    const log = dailyLogs[date];
    const level: HeatmapLevel = !log ? 0 : log.mode === 'daily10' ? 2 : 1;

    days.push({
      date,
      month: cursor.getMonth() + 1,
      dayOfMonth: cursor.getDate(),
      weekday: cursor.getDay(),
      level,
      ...(log ? { log } : {}),
      isFuture: date > todayStr,
      isToday: date === todayStr,
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

/**
 * Builds both flat day cells and week-aligned columns (Sun..Sat) for the heatmap UI.
 */
export function buildHeatmapGrid(
  dailyLogs: Record<string, DailyLog>,
  view: HeatmapView,
  now: Date = new Date(),
): HeatmapGrid {
  const days = buildHeatmapDays(dailyLogs, view, now);
  const weeks: (HeatmapDayCell | null)[][] = [];

  if (days.length > 0) {
    let currentWeek: (HeatmapDayCell | null)[] = Array.from(
      { length: 7 },
      () => null,
    );

    for (const cell of days) {
      currentWeek[cell.weekday] = cell;
      if (cell.weekday === 6) {
        weeks.push(currentWeek);
        currentWeek = Array.from({ length: 7 }, () => null);
      }
    }

    if (currentWeek.some((cell) => cell !== null)) {
      weeks.push(currentWeek);
    }
  }

  let floor2Days = 0;
  let daily10Days = 0;
  for (const day of days) {
    if (day.level === 1) floor2Days += 1;
    else if (day.level === 2) daily10Days += 1;
  }

  return {
    view,
    days,
    weeks,
    activeDays: floor2Days + daily10Days,
    floor2Days,
    daily10Days,
  };
}
