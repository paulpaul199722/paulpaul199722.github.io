import { describe, expect, it } from 'vitest';
import type { DailyLog, TopicId, VocabEntry, WordProgress, WritingEntry } from '../../types/ielts';
import type { HarvestedVocabEntry } from '../../data/vocabHarvested';
import {
  VOCAB_CORE,
  VOCAB_CORE_COUNT,
  VOCAB_HARVESTED,
  VOCAB_LIST,
  isHarvestedVocabEntry,
} from '../../data/vocab';
import {
  BACKLOG_PAUSE_MESSAGE,
  BOX_INTERVAL_DAYS,
  DAILY_NEW_WORD_LIMIT,
  MAX_DAILY_CARDS,
  buildHeatmapGrid,
  buildSessionQueue,
  computeKpiMetrics,
  formatLocalDate,
  getCardStage,
  gradeWord,
  isMatureWord,
  pickSundayWords,
} from '../srs';

const MS_PER_DAY = 86_400_000;

function makeVocabEntry(
  id: string,
  topic: TopicId = 'argument',
  isUniversal = topic === 'argument',
): VocabEntry {
  return {
    id,
    word: `word-${id}`,
    acceptedForms: [`word-${id}`],
    ipa: '/wɜːd/',
    pos: 'verb',
    band: '7.5',
    topic,
    isUniversal,
    zhMeaning: '測試詞彙',
    upgradeFrom: 'basic → advanced',
    collocations: ['collocation one', 'collocation two'],
    paraphrases: ['paraphrase one', 'paraphrase two'],
    wordFamily: { verb: `word-${id}` },
    exampleSentence: `This example sentence uses word-${id} naturally.`,
    clozeSentence: `Policymakers should ______ this issue early.`,
    clozeAnswer: `word-${id}`,
    distractors: ['alpha', 'beta', 'gamma'],
    ieltsTip: '注意搭配用法。',
  };
}

function makeHarvestedVocabEntry(
  id: string,
  topic: TopicId = 'environment',
  isUniversal = topic === 'argument',
): HarvestedVocabEntry {
  return {
    ...makeVocabEntry(id, topic, isUniversal),
    source: 'harvested',
    harvestedFromSentence: `Harvested context sentence containing word-${id}.`,
  };
}

function makeSampleVocab(): VocabEntry[] {
  const entries: VocabEntry[] = [];
  for (let i = 1; i <= 20; i += 1) {
    entries.push(makeVocabEntry(`u${String(i).padStart(2, '0')}`, 'argument', true));
  }
  const topics: TopicId[] = [
    'environment',
    'education',
    'technology',
    'health',
    'economy',
    'urban',
    'society',
  ];
  for (const topic of topics) {
    for (let i = 1; i <= 6; i += 1) {
      entries.push(makeVocabEntry(`${topic}-${i}`, topic, false));
    }
  }
  return entries;
}

describe('formatLocalDate', () => {
  it('formats local calendar date without UTC shift around midnight', () => {
    const lateNight = new Date(2027, 0, 15, 23, 55, 0);
    const earlyMorning = new Date(2027, 0, 15, 0, 5, 0);
    expect(formatLocalDate(lateNight)).toBe('2027-01-15');
    expect(formatLocalDate(earlyMorning)).toBe('2027-01-15');
  });
});

describe('getCardStage', () => {
  it('maps Leitner boxes to progressive recall stages', () => {
    expect(getCardStage(0)).toBe('learn_mcq');
    expect(getCardStage(1)).toBe('cloze_guided');
    expect(getCardStage(2)).toBe('cloze_guided');
    expect(getCardStage(3)).toBe('cloze_audio_type');
    expect(getCardStage(4)).toBe('cloze_audio_type');
    expect(getCardStage(5)).toBe('cloze_audio_type');
  });
});

describe('gradeWord Leitner progression', () => {
  it('progresses Box 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 5 with expected intervals and Mature threshold', () => {
    let currentTime = new Date(2027, 0, 1, 9, 0, 0);
    let progress: WordProgress | undefined;
    const expectedBoxes = [1, 2, 3, 4, 5, 5] as const;
    const expectedMinIntervals = [1, 3, 7, 14, 21, 21];

    expectedBoxes.forEach((expectedBox, idx) => {
      const next = gradeWord(progress, 'good', currentTime);
      expect(next.box).toBe(expectedBox);
      const diffDays =
        (Date.parse(next.nextReviewAt) - currentTime.getTime()) / MS_PER_DAY;
      expect(diffDays).toBeGreaterThanOrEqual(expectedMinIntervals[idx]);
      if (idx < 5) {
        expect(diffDays).toBe(BOX_INTERVAL_DAYS[expectedBox]);
      }
      expect(next.streak).toBe(idx + 1);
      expect(next.correctCount).toBe(idx + 1);
      expect(next.wrongCount).toBe(0);
      expect(next.learnedDate).toBe('2027-01-01');
      expect(isMatureWord(next)).toBe(expectedBox >= 5);
      progress = next;
      currentTime = new Date(currentTime.getTime() + diffDays * MS_PER_DAY);
    });

    // Continued Box 5 review scales >= 21d
    const extraMature = gradeWord(progress, 'good', currentTime);
    const extraDiffDays =
      (Date.parse(extraMature.nextReviewAt) - currentTime.getTime()) / MS_PER_DAY;
    expect(extraMature.box).toBe(5);
    expect(extraDiffDays).toBeGreaterThanOrEqual(21);
  });

  it('handles hard conservatively and again resets streak/drops box', () => {
    const t0 = new Date(2027, 0, 1, 10, 0, 0);
    const unlearnedAgain = gradeWord(undefined, 'again', t0);
    expect(unlearnedAgain.box).toBe(0);
    expect(unlearnedAgain.streak).toBe(0);
    expect(unlearnedAgain.wrongCount).toBe(1);
    expect(Date.parse(unlearnedAgain.nextReviewAt)).toBe(t0.getTime());

    const hardFromZero = gradeWord(undefined, 'hard', t0);
    expect(hardFromZero.box).toBe(1);
    expect(
      (Date.parse(hardFromZero.nextReviewAt) - t0.getTime()) / MS_PER_DAY,
    ).toBe(1);

    const box3: WordProgress = {
      box: 3,
      nextReviewAt: t0.toISOString(),
      lastReviewedAt: new Date(t0.getTime() - 7 * MS_PER_DAY).toISOString(),
      attempts: 3,
      correctCount: 3,
      wrongCount: 0,
      streak: 3,
      learnedDate: '2026-12-20',
      updatedAt: t0.toISOString(),
    };

    const hardFrom3 = gradeWord(box3, 'hard', t0);
    expect(hardFrom3.box).toBe(3);
    expect(
      (Date.parse(hardFrom3.nextReviewAt) - t0.getTime()) / MS_PER_DAY,
    ).toBe(7);
    expect(hardFrom3.correctCount).toBe(4);
    expect(hardFrom3.streak).toBe(3);

    const againFrom3 = gradeWord(box3, 'again', t0);
    expect(againFrom3.box).toBe(1);
    expect(againFrom3.streak).toBe(0);
    expect(againFrom3.wrongCount).toBe(1);
    expect(againFrom3.learnedDate).toBe('2026-12-20');
    expect(
      (Date.parse(againFrom3.nextReviewAt) - t0.getTime()) / MS_PER_DAY,
    ).toBe(1);
  });
});

describe('buildSessionQueue', () => {
  const vocab = makeSampleVocab();

  it('queues up to 4 new words on Day 1 prioritizing universal interleaved with topic words', () => {
    const now = new Date(2027, 0, 2, 9, 0, 0);
    const queue = buildSessionQueue(vocab, {}, 'daily10', now);

    expect(queue.dueCount).toBe(0);
    expect(queue.newCount).toBe(4);
    expect(queue.backlogPausedNew).toBe(false);
    expect(queue.items).toHaveLength(4);
    expect(queue.items.every((item) => item.isNew && item.stage === 'learn_mcq')).toBe(
      true,
    );
    const universalInQueue = queue.items.filter((i) => i.entry.isUniversal).length;
    const topicInQueue = queue.items.filter((i) => !i.entry.isUniversal).length;
    expect(universalInQueue).toBe(3);
    expect(topicInQueue).toBe(1);
  });

  it('allows new words at dueCount === 12 and pauses new words when dueCount > 12', () => {
    const now = new Date(2027, 0, 10, 9, 0, 0);
    const progress12: Record<string, WordProgress> = {};
    for (let i = 0; i < 12; i += 1) {
      progress12[vocab[i].id] = {
        box: 1,
        nextReviewAt: new Date(now.getTime() - MS_PER_DAY).toISOString(),
        lastReviewedAt: new Date(now.getTime() - 2 * MS_PER_DAY).toISOString(),
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: '2027-01-08',
        updatedAt: now.toISOString(),
      };
    }

    const q12 = buildSessionQueue(vocab, progress12, 'daily10', now);
    expect(q12.dueCount).toBe(12);
    expect(q12.backlogPausedNew).toBe(false);
    expect(q12.newCount).toBe(4);
    expect(q12.items).toHaveLength(16);

    const progress13 = {
      ...progress12,
      [vocab[12].id]: {
        box: 2 as const,
        nextReviewAt: new Date(now.getTime() - MS_PER_DAY).toISOString(),
        lastReviewedAt: new Date(now.getTime() - 4 * MS_PER_DAY).toISOString(),
        attempts: 2,
        correctCount: 2,
        wrongCount: 0,
        streak: 2,
        learnedDate: '2027-01-06',
        updatedAt: now.toISOString(),
      },
    };

    const q13 = buildSessionQueue(vocab, progress13, 'daily10', now);
    expect(q13.dueCount).toBe(13);
    expect(q13.newCount).toBe(0);
    expect(q13.backlogPausedNew).toBe(true);
    expect(q13.backlogMessage).toBe(BACKLOG_PAUSE_MESSAGE);
    expect(q13.items).toHaveLength(13);
  });

  it('enforces hard cap MAX_DAILY_CARDS = 18 and sorts most-overdue / lowest-box first', () => {
    const now = new Date(2027, 0, 20, 12, 0, 0);
    const progress: Record<string, WordProgress> = {};
    for (let i = 0; i < 25; i += 1) {
      const box = ((i % 4) + 1) as 1 | 2 | 3 | 4;
      const overdueDays = (i % 5) + 1;
      progress[vocab[i].id] = {
        box,
        nextReviewAt: new Date(now.getTime() - overdueDays * MS_PER_DAY).toISOString(),
        lastReviewedAt: new Date(now.getTime() - (overdueDays + 2) * MS_PER_DAY).toISOString(),
        attempts: box,
        correctCount: box,
        wrongCount: 0,
        streak: box,
        learnedDate: '2027-01-01',
        updatedAt: now.toISOString(),
      };
    }

    const q = buildSessionQueue(vocab, progress, 'daily10', now);
    expect(q.dueCount).toBe(25);
    expect(q.newCount).toBe(0);
    expect(q.backlogPausedNew).toBe(true);
    expect(q.backlogMessage).toContain(BACKLOG_PAUSE_MESSAGE);
    expect(q.backlogMessage).toContain('每次上限 18 張，餘下 7 詞留待下次輕鬆處理');
    expect(q.items).toHaveLength(MAX_DAILY_CARDS);
    expect(q.items[0].overdueDays).toBe(5);
    expect(q.items[0].progress?.box).toBe(1);
  });

  it('respects daily 4-new-word cap across floor2 upgrade and completed sessions unless allowExtraNew is true', () => {
    const now = new Date(2027, 0, 12, 22, 30, 0);
    const todayStr = formatLocalDate(now);
    const tomorrowIso = new Date(now.getTime() + MS_PER_DAY).toISOString();

    // Simulate 3 new words learned earlier today in floor2
    const progressAfterFloor2: Record<string, WordProgress> = {};
    for (let i = 0; i < 3; i += 1) {
      progressAfterFloor2[vocab[i].id] = {
        box: 1,
        nextReviewAt: tomorrowIso,
        lastReviewedAt: now.toISOString(),
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: todayStr,
        updatedAt: now.toISOString(),
      };
    }

    const upgradeQueue = buildSessionQueue(vocab, progressAfterFloor2, 'daily10', now);
    expect(upgradeQueue.dueCount).toBe(0);
    expect(upgradeQueue.newCount).toBe(1);
    expect(upgradeQueue.items).toHaveLength(1);

    // Simulate 4th new word completed today -> standard daily10 deals 0 more new words
    const progressAfterDaily10: Record<string, WordProgress> = {
      ...progressAfterFloor2,
      [vocab[3].id]: {
        box: 1,
        nextReviewAt: tomorrowIso,
        lastReviewedAt: now.toISOString(),
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: todayStr,
        updatedAt: now.toISOString(),
      },
    };

    const caughtUpQueue = buildSessionQueue(vocab, progressAfterDaily10, 'daily10', now);
    expect(caughtUpQueue.newCount).toBe(0);
    expect(caughtUpQueue.items).toHaveLength(0);

    // Opt-in allowExtraNew deals 4 bonus new words
    const bonusQueue = buildSessionQueue(vocab, progressAfterDaily10, 'daily10', now, {
      allowExtraNew: true,
    });
    expect(bonusQueue.newCount).toBe(4);
    expect(bonusQueue.items).toHaveLength(4);
  });

  it('floor2 mode always returns exact 3 cards across empty, non-due, and urgent due states', () => {
    const now = new Date(2027, 0, 10, 9, 0, 0);

    // Day 1 empty progress
    const day1Floor = buildSessionQueue(vocab, {}, 'floor2', now);
    expect(day1Floor.items).toHaveLength(3);
    expect(day1Floor.newCount).toBe(3);

    // 1 due + 3 non-due learned -> picks 1 due + 2 lowest-box non-due
    const mixedProgress: Record<string, WordProgress> = {
      [vocab[0].id]: {
        box: 4,
        nextReviewAt: new Date(now.getTime() + 5 * MS_PER_DAY).toISOString(),
        lastReviewedAt: now.toISOString(),
        attempts: 4,
        correctCount: 4,
        wrongCount: 0,
        streak: 4,
        learnedDate: '2027-01-01',
        updatedAt: now.toISOString(),
      },
      [vocab[1].id]: {
        box: 1,
        nextReviewAt: new Date(now.getTime() + 1 * MS_PER_DAY).toISOString(),
        lastReviewedAt: now.toISOString(),
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: '2027-01-09',
        updatedAt: now.toISOString(),
      },
      [vocab[2].id]: {
        box: 2,
        nextReviewAt: new Date(now.getTime() - MS_PER_DAY).toISOString(),
        lastReviewedAt: new Date(now.getTime() - 4 * MS_PER_DAY).toISOString(),
        attempts: 2,
        correctCount: 2,
        wrongCount: 0,
        streak: 2,
        learnedDate: '2027-01-05',
        updatedAt: now.toISOString(),
      },
      [vocab[3].id]: {
        box: 2,
        nextReviewAt: new Date(now.getTime() + 2 * MS_PER_DAY).toISOString(),
        lastReviewedAt: now.toISOString(),
        attempts: 2,
        correctCount: 2,
        wrongCount: 0,
        streak: 2,
        learnedDate: '2027-01-07',
        updatedAt: now.toISOString(),
      },
    };

    const mixedFloor = buildSessionQueue(vocab, mixedProgress, 'floor2', now);
    expect(mixedFloor.items).toHaveLength(3);
    expect(mixedFloor.items[0].entry.id).toBe(vocab[2].id);
    expect(mixedFloor.items[1].entry.id).toBe(vocab[1].id);
    expect(mixedFloor.items[2].entry.id).toBe(vocab[3].id);
  });

  it('prioritises harvested unlearned words newest-first within daily 4-new-word cap and backfills core words', () => {
    const now = new Date(2027, 0, 15, 9, 0, 0);
    const harvested: HarvestedVocabEntry[] = [
      makeHarvestedVocabEntry('h001', 'environment', false),
      makeHarvestedVocabEntry('h002', 'technology', false),
    ];
    const combinedVocab: VocabEntry[] = [...vocab, ...harvested];

    const queue = buildSessionQueue(combinedVocab, {}, 'daily10', now);
    expect(queue.dueCount).toBe(0);
    expect(queue.newCount).toBe(DAILY_NEW_WORD_LIMIT);
    expect(queue.items.map((item) => item.entry.id)).toEqual([
      'h002',
      'h001',
      'u01',
      'u02',
    ]);
    expect(queue.items.every((item) => item.isNew && item.stage === 'learn_mcq')).toBe(true);

    // After h002 was learned yesterday (not due today), h001 goes first and core fills remaining 3 slots (2 universal + 1 topic)
    const progressWithOneHarvested: Record<string, WordProgress> = {
      h002: {
        box: 1,
        nextReviewAt: new Date(now.getTime() + MS_PER_DAY).toISOString(),
        lastReviewedAt: new Date(now.getTime() - MS_PER_DAY).toISOString(),
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: '2027-01-14',
        updatedAt: now.toISOString(),
      },
    };
    const nextQueue = buildSessionQueue(combinedVocab, progressWithOneHarvested, 'daily10', now);
    expect(nextQueue.newCount).toBe(4);
    expect(nextQueue.items.map((item) => item.entry.id)).toEqual([
      'h001',
      'u01',
      'u02',
      'environment-1',
    ]);
  });

  it('caps unlearned harvested words at DAILY_NEW_WORD_LIMIT (4) newest-first and respects learned-today count', () => {
    const now = new Date(2027, 0, 16, 9, 0, 0);
    const todayStr = formatLocalDate(now);
    const tomorrowIso = new Date(now.getTime() + MS_PER_DAY).toISOString();
    const harvested: HarvestedVocabEntry[] = [
      makeHarvestedVocabEntry('h001', 'environment', false),
      makeHarvestedVocabEntry('h002', 'education', false),
      makeHarvestedVocabEntry('h003', 'technology', false),
      makeHarvestedVocabEntry('h004', 'health', false),
      makeHarvestedVocabEntry('h005', 'economy', false),
      makeHarvestedVocabEntry('h006', 'urban', false),
    ];
    const combinedVocab: VocabEntry[] = [...vocab, ...harvested];

    const fullNewQueue = buildSessionQueue(combinedVocab, {}, 'daily10', now);
    expect(fullNewQueue.newCount).toBe(DAILY_NEW_WORD_LIMIT);
    expect(fullNewQueue.items).toHaveLength(DAILY_NEW_WORD_LIMIT);
    expect(fullNewQueue.items.map((item) => item.entry.id)).toEqual([
      'h006',
      'h005',
      'h004',
      'h003',
    ]);

    // If 2 words were already learned today, only 2 remaining slots are dealt (newest unlearned harvested)
    const partialTodayProgress: Record<string, WordProgress> = {
      h006: {
        box: 1,
        nextReviewAt: tomorrowIso,
        lastReviewedAt: now.toISOString(),
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: todayStr,
        updatedAt: now.toISOString(),
      },
      u01: {
        box: 1,
        nextReviewAt: tomorrowIso,
        lastReviewedAt: now.toISOString(),
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: todayStr,
        updatedAt: now.toISOString(),
      },
    };
    const partialQueue = buildSessionQueue(combinedVocab, partialTodayProgress, 'daily10', now);
    expect(partialQueue.newCount).toBe(2);
    expect(partialQueue.items.map((item) => item.entry.id)).toEqual(['h005', 'h004']);
  });

  it('keeps backlog protection (dueCount > 12) and MAX_DAILY_CARDS (18) intact even with unlearned harvested words', () => {
    const now = new Date(2027, 0, 18, 9, 0, 0);
    const harvested: HarvestedVocabEntry[] = [
      makeHarvestedVocabEntry('h001', 'environment', false),
      makeHarvestedVocabEntry('h002', 'education', false),
      makeHarvestedVocabEntry('h003', 'technology', false),
      makeHarvestedVocabEntry('h004', 'health', false),
      makeHarvestedVocabEntry('h005', 'economy', false),
    ];
    const combinedVocab: VocabEntry[] = [...vocab, ...harvested];

    const makeDueProgress = (count: number): Record<string, WordProgress> => {
      const progress: Record<string, WordProgress> = {};
      for (let i = 0; i < count; i += 1) {
        progress[vocab[i].id] = {
          box: 1,
          nextReviewAt: new Date(now.getTime() - MS_PER_DAY).toISOString(),
          lastReviewedAt: new Date(now.getTime() - 2 * MS_PER_DAY).toISOString(),
          attempts: 1,
          correctCount: 1,
          wrongCount: 0,
          streak: 1,
          learnedDate: '2027-01-10',
          updatedAt: now.toISOString(),
        };
      }
      return progress;
    };

    // At dueCount === 12: still deals 4 newest harvested words (total 16 <= 18)
    const q12 = buildSessionQueue(combinedVocab, makeDueProgress(12), 'daily10', now);
    expect(q12.backlogPausedNew).toBe(false);
    expect(q12.newCount).toBe(4);
    expect(q12.items).toHaveLength(16);
    expect(q12.items.slice(12).map((item) => item.entry.id)).toEqual([
      'h005',
      'h004',
      'h003',
      'h002',
    ]);

    // At dueCount === 13: pauses ALL new words including harvested
    const q13 = buildSessionQueue(combinedVocab, makeDueProgress(13), 'daily10', now);
    expect(q13.backlogPausedNew).toBe(true);
    expect(q13.newCount).toBe(0);
    expect(q13.backlogMessage).toBe(BACKLOG_PAUSE_MESSAGE);
    expect(q13.items).toHaveLength(13);

    // At dueCount === 20: strictly caps total cards at MAX_DAILY_CARDS = 18 with 0 new words
    const q20 = buildSessionQueue(combinedVocab, makeDueProgress(20), 'daily10', now);
    expect(q20.backlogPausedNew).toBe(true);
    expect(q20.newCount).toBe(0);
    expect(q20.items).toHaveLength(MAX_DAILY_CARDS);
  });
});

describe('pickSundayWords', () => {
  const vocab = makeSampleVocab();

  it('prefers 5 words learned in last 7 days from same non-argument topic when available', () => {
    const now = new Date(2027, 0, 10, 18, 0, 0); // 2027-01-10
    const progress: Record<string, WordProgress> = {};

    // Give argument 6 recent words, and environment 5 recent words
    for (let i = 1; i <= 6; i += 1) {
      const id = `u${String(i).padStart(2, '0')}`;
      progress[id] = {
        box: 1,
        nextReviewAt: now.toISOString(),
        lastReviewedAt: now.toISOString(),
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: '2027-01-08',
        updatedAt: now.toISOString(),
      };
    }
    for (let i = 1; i <= 5; i += 1) {
      progress[`environment-${i}`] = {
        box: 1,
        nextReviewAt: now.toISOString(),
        lastReviewedAt: now.toISOString(),
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: '2027-01-07',
        updatedAt: now.toISOString(),
      };
    }

    const picked = pickSundayWords(vocab, progress, undefined, now);
    expect(picked.topic).toBe('environment');
    expect(picked.words).toHaveLength(5);
    expect(picked.recentLearnedIds).toHaveLength(5);
    expect(picked.words.every((w) => w.topic === 'environment')).toBe(true);
  });

  it('backfills from older learned and curated words in same topic on Day 1 or thin weeks', () => {
    const now = new Date(2027, 0, 10, 18, 0, 0);
    const day1Pick = pickSundayWords(vocab, {}, undefined, now);
    expect(day1Pick.words).toHaveLength(5);
    expect(day1Pick.curatedFillIds).toHaveLength(5);
    expect(day1Pick.words.every((w) => w.topic === day1Pick.topic)).toBe(true);

    const progress: Record<string, WordProgress> = {
      'technology-1': {
        box: 2,
        nextReviewAt: now.toISOString(),
        lastReviewedAt: now.toISOString(),
        attempts: 2,
        correctCount: 2,
        wrongCount: 0,
        streak: 2,
        learnedDate: '2027-01-09',
        updatedAt: now.toISOString(),
      },
      'technology-2': {
        box: 3,
        nextReviewAt: now.toISOString(),
        lastReviewedAt: now.toISOString(),
        attempts: 3,
        correctCount: 3,
        wrongCount: 0,
        streak: 3,
        learnedDate: '2026-12-20',
        updatedAt: now.toISOString(),
      },
    };

    const techPick = pickSundayWords(vocab, progress, 'technology', now);
    expect(techPick.topic).toBe('technology');
    expect(techPick.words).toHaveLength(5);
    expect(techPick.recentLearnedIds).toEqual(['technology-1']);
    expect(techPick.topicLearnedIds).toEqual(['technology-2']);
    expect(techPick.curatedFillIds).toHaveLength(3);
  });
});

describe('computeKpiMetrics & buildHeatmapGrid', () => {
  const vocab = makeSampleVocab();

  it('calculates streaks, yearly check-ins, mastery tiers, 7d accuracy health zones, and heatmap levels', () => {
    const now = new Date(2027, 0, 10, 12, 0, 0); // 2027-01-10
    const dailyLogs: Record<string, DailyLog> = {
      '2026-12-30': {
        date: '2026-12-30',
        mode: 'floor2',
        cardsReviewed: 3,
        newWordsLearned: 0,
        correctCount: 3,
        totalAttempts: 3,
        durationSec: 90,
        updatedAt: now.toISOString(),
      },
      '2026-12-31': {
        date: '2026-12-31',
        mode: 'daily10',
        cardsReviewed: 8,
        newWordsLearned: 4,
        correctCount: 7,
        totalAttempts: 8,
        durationSec: 480,
        updatedAt: now.toISOString(),
      },
      '2027-01-01': {
        date: '2027-01-01',
        mode: 'daily10',
        cardsReviewed: 10,
        newWordsLearned: 4,
        correctCount: 9,
        totalAttempts: 10,
        durationSec: 520,
        updatedAt: now.toISOString(),
      },
      '2027-01-02': {
        date: '2027-01-02',
        mode: 'floor2',
        cardsReviewed: 3,
        newWordsLearned: 0,
        correctCount: 3,
        totalAttempts: 3,
        durationSec: 110,
        updatedAt: now.toISOString(),
      },
      // gap on Jan 3..7 -> longestStreak = 4
      '2027-01-08': {
        date: '2027-01-08',
        mode: 'daily10',
        cardsReviewed: 10,
        newWordsLearned: 4,
        correctCount: 9,
        totalAttempts: 10,
        durationSec: 540,
        updatedAt: now.toISOString(),
      },
      '2027-01-09': {
        date: '2027-01-09',
        mode: 'floor2',
        cardsReviewed: 3,
        newWordsLearned: 0,
        correctCount: 8,
        totalAttempts: 10,
        durationSec: 100,
        updatedAt: now.toISOString(),
      },
    };

    const progress: Record<string, WordProgress> = {
      u01: {
        box: 5,
        nextReviewAt: now.toISOString(),
        lastReviewedAt: now.toISOString(),
        attempts: 5,
        correctCount: 5,
        wrongCount: 0,
        streak: 5,
        learnedDate: '2026-12-10',
        updatedAt: now.toISOString(),
      },
      u02: {
        box: 2,
        nextReviewAt: now.toISOString(),
        lastReviewedAt: now.toISOString(),
        attempts: 2,
        correctCount: 2,
        wrongCount: 0,
        streak: 2,
        learnedDate: '2027-01-01',
        updatedAt: now.toISOString(),
      },
    };

    const writings: WritingEntry[] = [
      {
        id: 'w1',
        date: '2027-01-08',
        topic: 'environment',
        promptTitle: 'Carbon Tax',
        targetWordIds: ['u01', 'u02', 'environment-1'],
        usedWordIds: ['u01', 'u02', 'environment-1'],
        content: 'Sample text',
        wordCount: 120,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
      {
        id: 'w2',
        date: '2027-01-09',
        topic: 'environment',
        promptTitle: 'Follow-up',
        targetWordIds: ['u01', 'environment-2'],
        usedWordIds: ['u01', 'environment-2'],
        content: 'Sample text 2',
        wordCount: 130,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
    ];

    const metrics = computeKpiMetrics({
      vocab,
      progress,
      dailyLogs,
      writings,
      now,
    });

    // Today (Jan 10) not checked in yet, yesterday (Jan 9) + Jan 8 -> active streak 2
    expect(metrics.currentStreak).toBe(2);
    expect(metrics.longestStreak).toBe(4);
    expect(metrics.checkedInDays2027).toBe(4);
    expect(metrics.checkedInDays2026Beta).toBe(2);
    expect(metrics.matureCount).toBe(1);
    expect(metrics.learningCount).toBe(1);
    expect(metrics.unseenCount).toBe(vocab.length - 2);
    expect(metrics.coreVocabCount).toBe(vocab.length);
    expect(metrics.coreMatureCount).toBe(1);
    expect(metrics.harvestedVocabCount).toBe(0);
    expect(metrics.harvestedMatureCount).toBe(0);
    // 7d window (Jan 4..Jan 10): 17/20 = 85% -> optimal
    expect(metrics.rolling7dCorrect).toBe(17);
    expect(metrics.rolling7dAttempts).toBe(20);
    expect(metrics.rolling7dAccuracy).toBeCloseTo(0.85, 4);
    expect(metrics.accuracyHealth).toBe('optimal');
    // Unique used word IDs: u01, u02, environment-1, environment-2 = 4
    expect(metrics.weeklyUsedWordsCount).toBe(4);
    expect(metrics.usedWords2027Count).toBe(4);

    const betaGrid = buildHeatmapGrid(dailyLogs, '2026-12', now);
    expect(betaGrid.days).toHaveLength(31);
    expect(betaGrid.floor2Days).toBe(1);
    expect(betaGrid.daily10Days).toBe(1);

    const yearGrid = buildHeatmapGrid(dailyLogs, '2027', now);
    expect(yearGrid.days).toHaveLength(365);
    expect(yearGrid.days.find((d) => d.date === '2027-01-01')?.level).toBe(2);
    expect(yearGrid.days.find((d) => d.date === '2027-01-02')?.level).toBe(1);
    expect(yearGrid.days.find((d) => d.date === '2027-01-03')?.level).toBe(0);
  });

  it('classifies all 7-day accuracy health zones accurately', () => {
    const now = new Date(2027, 1, 10, 12, 0, 0);
    const makeSingleLog = (correct: number, attempts: number): Record<string, DailyLog> => ({
      '2027-02-10': {
        date: '2027-02-10',
        mode: 'daily10',
        cardsReviewed: attempts,
        newWordsLearned: 0,
        correctCount: correct,
        totalAttempts: attempts,
        durationSec: 300,
        updatedAt: now.toISOString(),
      },
    });

    expect(
      computeKpiMetrics({
        vocab: [],
        progress: {},
        dailyLogs: makeSingleLog(4, 4),
        writings: [],
        now,
      }).accuracyHealth,
    ).toBe('insufficient');

    expect(
      computeKpiMetrics({
        vocab: [],
        progress: {},
        dailyLogs: makeSingleLog(7, 10),
        writings: [],
        now,
      }).accuracyHealth,
    ).toBe('low');

    expect(
      computeKpiMetrics({
        vocab: [],
        progress: {},
        dailyLogs: makeSingleLog(8, 10),
        writings: [],
        now,
      }).accuracyHealth,
    ).toBe('optimal');

    expect(
      computeKpiMetrics({
        vocab: [],
        progress: {},
        dailyLogs: makeSingleLog(19, 20),
        writings: [],
        now,
      }).accuracyHealth,
    ).toBe('good');

    expect(
      computeKpiMetrics({
        vocab: [],
        progress: {},
        dailyLogs: makeSingleLog(20, 20),
        writings: [],
        now,
      }).accuracyHealth,
    ).toBe('high');
  });

  it('separates coreVocabCount/coreMatureCount from harvestedVocabCount/harvestedMatureCount', () => {
    const now = new Date(2027, 2, 1, 10, 0, 0);
    const harvested: HarvestedVocabEntry[] = [
      makeHarvestedVocabEntry('h001', 'environment', false),
      makeHarvestedVocabEntry('h002', 'technology', false),
      makeHarvestedVocabEntry('h003', 'argument', true),
    ];
    const combinedVocab: VocabEntry[] = [...vocab, ...harvested];

    const makeProg = (box: 0 | 1 | 2 | 3 | 4 | 5): WordProgress => ({
      box,
      nextReviewAt: now.toISOString(),
      lastReviewedAt: now.toISOString(),
      attempts: Math.max(1, box),
      correctCount: box,
      wrongCount: box === 0 ? 1 : 0,
      streak: box,
      learnedDate: '2027-02-15',
      updatedAt: now.toISOString(),
    });

    const progress: Record<string, WordProgress> = {
      u01: makeProg(5),
      'environment-1': makeProg(5),
      u02: makeProg(2),
      u03: makeProg(0),
      h001: makeProg(5),
      h002: makeProg(1),
      // h003 remains unseen
    };

    const metrics = computeKpiMetrics({
      vocab: combinedVocab,
      progress,
      dailyLogs: {},
      writings: [],
      now,
    });

    expect(metrics.totalVocabCount).toBe(vocab.length + 3);
    expect(metrics.coreVocabCount).toBe(vocab.length);
    expect(metrics.coreMatureCount).toBe(2);
    expect(metrics.harvestedVocabCount).toBe(3);
    expect(metrics.harvestedMatureCount).toBe(1);
    expect(metrics.matureCount).toBe(3);
    expect(metrics.learningCount).toBe(2);
    expect(metrics.requeuedCount).toBe(1);
    expect(metrics.unseenCount).toBe(vocab.length + 3 - 6);

    // Helper & canonical vocab exports sanity check
    expect(isHarvestedVocabEntry(harvested[0])).toBe(true);
    expect(isHarvestedVocabEntry(vocab[0])).toBe(false);
    expect(VOCAB_CORE_COUNT).toBe(300);
    expect(VOCAB_CORE).toHaveLength(300);
    expect(VOCAB_LIST).toHaveLength(VOCAB_CORE_COUNT + VOCAB_HARVESTED.length);
  });
});
