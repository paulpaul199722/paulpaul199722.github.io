import { useEffect } from 'react';
import { Award, BarChart3, Calendar, Home, Volume2 } from 'lucide-react';
import type { SessionMode, VocabEntry } from '../../types/ielts';
import type { UseSpeechReturn } from '../../hooks/useSpeech';
import {
  AnimatedNumber,
  AudioWaveform,
  CelebrationConfetti,
  DUR_FAST,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  MotionPop,
  SPRING_DELIGHT,
  SPRING_SNAPPY,
  SparkleBurst,
  TRANSITION_REDUCED,
  m,
  useReducedMotion,
} from '../../lib/motion';
import { playComplete } from '../../lib/soundFx';
import { Badge, Button, Card, type BadgeTone } from '../../components/ui';

export type ReviewOutcome =
  | 'matured'
  | 'solid'
  | 'requeued_passed'
  | 'hard'
  | 'again';

export interface ReviewedWordSummary {
  entry: VocabEntry;
  wasCorrect: boolean;
  outcome?: ReviewOutcome;
}

export interface StudyCompleteViewProps {
  mode: SessionMode;
  cardsReviewed: number;
  newWordsLearned: number;
  correctCount: number;
  totalAttempts: number;
  durationSec: number;
  currentStreak?: number;
  reviewedEntries: readonly ReviewedWordSummary[];
  tomorrowDueCount?: number;
  speech: UseSpeechReturn;
  onReturnHome: () => void;
  onNavigateDashboard: () => void;
}

const OUTCOME_BADGE: Record<ReviewOutcome, { label: string; tone: BadgeTone }> = {
  matured: { label: 'Box 5 熟字', tone: 'pine' },
  solid: { label: '穩固', tone: 'ok' },
  requeued_passed: { label: '重溫過關', tone: 'info' },
  hard: { label: '有啲難', tone: 'warn' },
  again: { label: '再溫', tone: 'err' },
};

function resolveOutcome(item: ReviewedWordSummary): ReviewOutcome {
  if (item.outcome) return item.outcome;
  return item.wasCorrect ? 'solid' : 'again';
}

function splitStudyDuration(seconds: number): { mins: number; secs: number } {
  const safe = Math.max(1, Math.round(seconds));
  return {
    mins: Math.floor(safe / 60),
    secs: safe % 60,
  };
}

const METRIC_TILE_DELAYS = [0.09, 0.125, 0.15, 0.17] as const;

const formatTwoDigits = (n: number): string => String(Math.round(n)).padStart(2, '0');

export function StudyCompleteView({
  mode,
  cardsReviewed,
  newWordsLearned,
  correctCount,
  totalAttempts,
  durationSec,
  currentStreak,
  reviewedEntries,
  tomorrowDueCount,
  speech,
  onReturnHome,
  onNavigateDashboard,
}: StudyCompleteViewProps) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    playComplete();
  }, []);

  const accuracyPercent =
    totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;

  const newlyMaturedEntries = reviewedEntries.filter(
    (item) => resolveOutcome(item) === 'matured'
  );

  const duration = splitStudyDuration(durationSec);
  const streakDisplay =
    typeof currentStreak === 'number' && currentStreak > 0 ? currentStreak : null;

  const metricTileInitial = IS_TEST_ENV
    ? false
    : reducedMotion
      ? { opacity: 0 }
      : { opacity: 0, y: 8, scale: 0.97 };

  const getMetricTileTransition = (idx: number) =>
    reducedMotion
      ? TRANSITION_REDUCED
      : {
          ...SPRING_SNAPPY,
          delay: METRIC_TILE_DELAYS[idx] ?? 0.17,
          opacity: {
            duration: DUR_FAST,
            ease: EASE_OUT_EXPO,
            delay: METRIC_TILE_DELAYS[idx] ?? 0.17,
          },
        };

  return (
    <m.div
      initial={IS_TEST_ENV ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reducedMotion ? TRANSITION_REDUCED : { duration: 0.18, ease: EASE_OUT_EXPO }}
      className="mx-auto max-w-2xl space-y-6 py-4 sm:py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
    >
      {/* Ceremonial Centered Completion Folio Card (Brilliant & stoic. iOS cadence) */}
      <Card
        as="section"
        elevation="raised"
        padding="lg"
        className="space-y-6 sm:p-8"
      >
        {/* Centered Oxford Pine Seal + Title + Focal Streak/Accuracy Number */}
        <div className="flex flex-col items-center text-center space-y-3">
          {/* Lead (0ms): Oxford Pine Seal with CelebrationConfetti + SVG pathLength checkmark + SPRING_DELIGHT */}
          <div className="relative inline-flex items-center justify-center">
            <CelebrationConfetti active />
            <m.div
              initial={
                IS_TEST_ENV
                  ? false
                  : reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.9, rotate: -8 }
              }
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={reducedMotion ? TRANSITION_REDUCED : SPRING_DELIGHT}
              className="relative z-10 inline-flex size-16 items-center justify-center rounded-full bg-pine-tint border border-pine-tint-border text-pine-ink"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-8"
                aria-hidden="true"
                data-motion-seal="true"
              >
                <m.circle
                  cx="12"
                  cy="12"
                  r="10"
                  initial={
                    IS_TEST_ENV || reducedMotion
                      ? false
                      : { pathLength: 0.15, opacity: 0 }
                  }
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={
                    reducedMotion
                      ? TRANSITION_REDUCED
                      : { duration: 0.24, ease: EASE_OUT_EXPO }
                  }
                />
                <m.path
                  d="m9 12 2 2 4-4"
                  initial={
                    IS_TEST_ENV || reducedMotion
                      ? false
                      : { pathLength: 0, opacity: 0 }
                  }
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={
                    reducedMotion
                      ? TRANSITION_REDUCED
                      : { delay: 0.11, duration: 0.26, ease: EASE_OUT_EXPO }
                  }
                />
              </svg>
            </m.div>
          </div>

          {/* Support 1 (60ms): Completion Badge + Heading + Focal Streak/Accuracy */}
          <m.div
            initial={
              IS_TEST_ENV
                ? false
                : reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 10 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={
              reducedMotion
                ? TRANSITION_REDUCED
                : {
                    ...SPRING_SNAPPY,
                    delay: 0.06,
                    opacity: { duration: 0.18, ease: EASE_OUT_EXPO, delay: 0.06 },
                  }
            }
            className="flex flex-col items-center space-y-3"
          >
            <Badge tone="ok" size="md">
              <span>{mode === 'daily10' ? '10 分鐘完成' : '2 分鐘完成'}</span>
            </Badge>

            <h1 className="type-title text-ink-primary">訓練完成</h1>

            {/* Calm Focal Metric (Streak or Accuracy with smooth rolling AnimatedNumber) */}
            <div className="pt-1 space-y-0.5">
              {streakDisplay !== null ? (
                <>
                  <p className="type-caption text-ink-tertiary">連續學習</p>
                  <p className="flex items-baseline justify-center gap-1.5">
                    <span
                      translate="no"
                      className="type-kpi text-4xl sm:text-[2.5rem] text-pine-ink"
                    >
                      <AnimatedNumber
                        value={streakDisplay}
                        format={formatTwoDigits}
                        duration={0.56}
                      />
                    </span>
                    <span className="font-sans text-base font-medium text-ink-secondary">
                      日
                    </span>
                  </p>
                  <p className="type-caption text-ink-tertiary tabular-nums-data">
                    本次準確率 <AnimatedNumber value={accuracyPercent} duration={0.48} />%
                  </p>
                </>
              ) : (
                <>
                  <p className="type-caption text-ink-tertiary">本次準確率</p>
                  <p className="flex items-baseline justify-center gap-0.5">
                    <span
                      translate="no"
                      className="type-kpi text-4xl sm:text-[2.5rem] text-pine-ink"
                    >
                      <AnimatedNumber value={accuracyPercent} duration={0.52} />
                    </span>
                    <span className="font-ipa text-lg font-medium text-ink-secondary">%</span>
                  </p>
                </>
              )}
            </div>
          </m.div>
        </div>

        {/* Box 5 Mature Graduation Callout with Golden SparkleBurst */}
        {newlyMaturedEntries.length > 0 && (
          <MotionPop delay={reducedMotion ? 0 : 0.11} delight initialScale={0.94} y={6}>
            <div
              role="status"
              className="relative flex items-start gap-2.5 rounded-[var(--radius-inner)] bg-pine-tint border border-pine-tint-border px-4 py-3 text-sm font-medium text-pine-ink"
            >
              <span className="relative inline-flex shrink-0 mt-0.5 items-center justify-center">
                <SparkleBurst
                  burstKey={`matured-${newlyMaturedEntries.length}`}
                  tone="gold"
                  size={32}
                />
                <Award className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <p className="min-w-0 leading-relaxed">
                晉升 Box 5 熟字（{newlyMaturedEntries.length}）：
                <span lang="en">
                  {newlyMaturedEntries.map((item) => item.entry.word).join(' · ')}
                </span>
              </p>
            </div>
          </MotionPop>
        )}

        {/* Symmetrical Recessed Metric Grid (warm tactile entrance + rolling AnimatedNumber) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <m.div
            initial={metricTileInitial}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={getMetricTileTransition(0)}
            className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3.5 py-3.5 min-w-0"
          >
            <p className="type-caption text-ink-tertiary truncate">複習張數</p>
            <p translate="no" className="mt-1.5 type-kpi text-ink-primary">
              <AnimatedNumber value={cardsReviewed} duration={0.46} />
            </p>
          </m.div>

          <m.div
            initial={metricTileInitial}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={getMetricTileTransition(1)}
            className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3.5 py-3.5 min-w-0"
          >
            <p className="type-caption text-ink-tertiary truncate">新詞數</p>
            <p translate="no" className="mt-1.5 type-kpi text-ink-primary">
              <AnimatedNumber value={newWordsLearned} duration={0.46} />
            </p>
          </m.div>

          <m.div
            initial={metricTileInitial}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={getMetricTileTransition(2)}
            className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3.5 py-3.5 min-w-0"
          >
            <p className="type-caption text-ink-tertiary truncate">準確率</p>
            <p className="mt-1.5 flex items-baseline gap-0.5">
              <span translate="no" className="type-kpi text-ink-primary">
                <AnimatedNumber value={accuracyPercent} duration={0.52} />
              </span>
              <span className="font-ipa text-sm text-ink-tertiary">%</span>
            </p>
          </m.div>

          <m.div
            initial={metricTileInitial}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={getMetricTileTransition(3)}
            className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3.5 py-3.5 min-w-0"
          >
            <p className="type-caption text-ink-tertiary truncate">用時</p>
            <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1">
              {duration.mins > 0 && (
                <>
                  <span translate="no" className="type-kpi text-ink-primary">
                    <AnimatedNumber value={duration.mins} duration={0.44} />
                  </span>
                  <span className="font-sans text-xs text-ink-tertiary">分</span>
                </>
              )}
              <span translate="no" className="type-kpi text-ink-primary">
                <AnimatedNumber
                  value={duration.secs}
                  format={duration.mins > 0 ? formatTwoDigits : undefined}
                  duration={0.48}
                />
              </span>
              <span className="font-sans text-xs text-ink-tertiary">秒</span>
            </p>
          </m.div>
        </div>

        {/* Tomorrow Due Preview Strip + Dual Return Actions (always immediately interactive) */}
        <m.div
          initial={
            IS_TEST_ENV
              ? false
              : reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={
            reducedMotion
              ? TRANSITION_REDUCED
              : { duration: 0.18, ease: EASE_OUT_EXPO, delay: 0.14 }
          }
          className="space-y-6"
        >
          {typeof tomorrowDueCount === 'number' && tomorrowDueCount > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-4 py-3 text-sm">
              <div className="flex items-center gap-2 text-ink-secondary min-w-0">
                <Calendar
                  className="size-4 shrink-0 text-pine-ink"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="truncate">明日待溫預告</span>
              </div>
              <span className="font-medium text-ink-primary tabular-nums-data shrink-0">
                <AnimatedNumber value={tomorrowDueCount} duration={0.44} /> 詞
              </span>
            </div>
          )}

          {/* Dual Return Actions: Primary CTA + Calm Secondary */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Button
              variant="primary"
              size="md"
              leftIcon={<Home className="size-4" strokeWidth={1.75} />}
              onClick={onReturnHome}
              className="sm:flex-1 min-h-12 text-base"
            >
              返回今日
            </Button>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<BarChart3 className="size-4" strokeWidth={1.75} />}
              onClick={onNavigateDashboard}
              className="sm:flex-1 min-h-12 text-base"
            >
              查看儀表板
            </Button>
          </div>
        </m.div>
      </Card>

      {/* Session Vocabulary Recap List (single container entrance, zero per-row stagger) */}
      {reviewedEntries.length > 0 && (
        <m.div
          initial={
            IS_TEST_ENV
              ? false
              : reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={
            reducedMotion
              ? TRANSITION_REDUCED
              : { duration: 0.2, ease: EASE_OUT_EXPO, delay: 0.16 }
          }
        >
          <Card
            as="section"
            elevation="raised"
            padding="none"
            aria-labelledby="session-reviewed-heading"
            className="overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 px-5 py-4 border-b border-hairline-subtle">
              <h2
                id="session-reviewed-heading"
                className="type-section text-ink-primary"
              >
                本輪詞彙回顧
              </h2>
              <Badge tone="neutral" size="sm">
                {reviewedEntries.length} 詞
              </Badge>
            </div>

            <ul className="divide-y divide-hairline-subtle">
              {reviewedEntries.map((item) => {
                const { entry } = item;
                const outcome = resolveOutcome(item);
                const badgeMeta = OUTCOME_BADGE[outcome];
                const isPlayingWord =
                  speech.isSpeaking &&
                  speech.activeAudioKey?.wordId === entry.id &&
                  speech.activeAudioKey?.kind === 'word';

                return (
                  <li
                    key={entry.id}
                    className="px-5 py-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <span
                          lang="en"
                          className="type-ledger-word text-ink-primary break-words [overflow-wrap:anywhere]"
                        >
                          {entry.word}
                        </span>
                        <span className="font-ipa text-xs text-ink-tertiary">
                          {entry.ipa}
                        </span>
                      </div>
                      <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                        {entry.zhMeaning}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pt-0.5">
                      <Badge
                        tone={badgeMeta.tone}
                        size="sm"
                        className="whitespace-nowrap"
                      >
                        {badgeMeta.label}
                      </Badge>
                      {speech.isSupported && (
                        <button
                          type="button"
                          aria-label={`朗讀 ${entry.word}`}
                          data-playing={isPlayingWord ? 'true' : undefined}
                          onClick={() => speech.speak(entry.word)}
                          className={[
                            'relative inline-flex min-h-11 min-w-11 pointer-fine:min-h-9 pointer-fine:min-w-9 items-center justify-center rounded-full border cursor-pointer ui-pressable ui-hover-control motion-reduce:transition-none',
                            isPlayingWord
                              ? 'border-pine-tint-border bg-pine-tint text-pine-ink'
                              : 'border-hairline-subtle bg-paper-recessed text-ink-secondary',
                          ].join(' ')}
                        >
                          <span
                            className="pointer-fine:hidden absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-x-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                          {isPlayingWord && (
                            <span
                              className="pointer-events-none absolute inset-0 rounded-full border border-pine-solid/55 ui-audio-ripple motion-reduce:animate-none"
                              aria-hidden="true"
                            />
                          )}
                          {isPlayingWord ? (
                            <AudioWaveform active bars={3} className="h-3.5" />
                          ) : (
                            <Volume2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        </m.div>
      )}
    </m.div>
  );
}
