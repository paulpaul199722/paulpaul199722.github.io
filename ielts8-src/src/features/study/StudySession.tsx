import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ArrowLeft, CheckCircle2, Pause, Play } from 'lucide-react';
import type {
  AccentLocale,
  GradeRating,
  SessionMode,
  SpeechRate,
  WordProgress,
} from '../../types/ielts';
import { useAppStore } from '../../context/AppStore';
import { VOCAB_LIST } from '../../data/vocab';
import { useSpeech, type UseSpeechReturn } from '../../hooks/useSpeech';
import {
  AnimatePresence,
  DUR_FAST,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  MotionCollapse,
  MotionPop,
  SPRING_SNAPPY,
  TRANSITION_REDUCED,
  m,
  useIsPresent,
  useReducedMotion,
  type Variants,
} from '../../lib/motion';
import { playSwitch, playTap } from '../../lib/soundFx';
import {
  FLOOR2_CARD_COUNT,
  MATURE_BOX_LEVEL,
  buildSessionQueue,
  computeKpiMetrics,
  formatLocalDate,
  getCardStage,
  gradeWord,
} from '../../lib/srs';
import { Button, Card, ProgressBar, ThemeToggle } from '../../components/ui';
import { useWordLookup } from '../../components/vocab';
import { StudyCardPrompt, type StudySessionCard } from './StudyCardPrompt';
import {
  StudyCompleteView,
  type ReviewOutcome,
  type ReviewedWordSummary,
} from './StudyCompleteView';

export interface StudySessionProps {
  mode: SessionMode;
  allowExtraNew?: boolean;
  onExit: () => void;
  onNavigateDashboard: () => void;
  onSessionComplete?: () => void;
  onToast?: (message: string, tone?: 'neutral' | 'ok' | 'warn' | 'err' | 'info') => void;
}

const MS_PER_DAY = 86_400_000;

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

type DeckExitDirection = -1 | 1;

const STUDY_DECK_CARD_VARIANTS: Variants = {
  initial: {
    y: 12,
    scale: 0.965,
    opacity: 0,
  },
  animate: {
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    opacity: 1,
    transition: {
      ...SPRING_SNAPPY,
      opacity: { duration: 0.18, ease: EASE_OUT_EXPO },
    },
  },
  exit: (direction: DeckExitDirection = -1) => ({
    x: direction > 0 ? 36 : -36,
    rotate: direction > 0 ? 2.2 : -2.2,
    scale: 0.97,
    opacity: 0,
    transition: {
      duration: DUR_FAST,
      ease: EASE_OUT_EXPO,
    },
  }),
};

const STUDY_DECK_CARD_REDUCED_VARIANTS: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: TRANSITION_REDUCED,
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.12, ease: EASE_OUT_EXPO },
  },
};

interface StudyCardTransitionSlotProps {
  reducedMotion: boolean;
  exitDirection: DeckExitDirection;
  children: ReactNode;
}

const StudyCardTransitionSlot = forwardRef<HTMLDivElement, StudyCardTransitionSlotProps>(
  function StudyCardTransitionSlot({ reducedMotion, exitDirection, children }, ref) {
    const isPresent = useIsPresent();

    return (
      <m.div
        ref={ref}
        custom={exitDirection}
        variants={
          reducedMotion ? STUDY_DECK_CARD_REDUCED_VARIANTS : STUDY_DECK_CARD_VARIANTS
        }
        initial="initial"
        animate="animate"
        exit="exit"
        aria-hidden={!isPresent || undefined}
        className={
          isPresent
            ? 'relative z-10 w-full'
            : 'relative z-20 w-full pointer-events-none select-none'
        }
      >
        {children}
      </m.div>
    );
  }
);

export function StudySession({
  mode,
  allowExtraNew = false,
  onExit,
  onNavigateDashboard,
  onSessionComplete,
  onToast,
}: StudySessionProps) {
  const reducedMotion = useReducedMotion();
  const wordLookup = useWordLookup();
  const closeLookup = wordLookup?.closeLookup;
  const closeLookupRef = useRef(closeLookup);
  closeLookupRef.current = closeLookup;
  const { state, recordWordReview, recordSessionComplete, toggleStarred, updateSettings } =
    useAppStore();

  const speech = useSpeech({
    accent: state.settings.accent,
    rate: state.settings.speechRate,
  });

  // Freeze initial queue snapshot for this session instance so mid-session state saves don't scramble cards
  const [queue, setQueue] = useState<StudySessionCard[]>(() => {
    const built = buildSessionQueue(VOCAB_LIST, state.progress, mode, new Date(), {
      allowExtraNew,
    });
    return built.items.map((item, idx) => ({
      ...item,
      attemptKey: idx + 1,
      requeuedThisSession: false,
    }));
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState<DeckExitDirection>(-1);
  const [isComplete, setIsComplete] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [hasUnsavedDraft, setHasUnsavedDraft] = useState(false);

  const targetSeconds = mode === 'daily10' ? 600 : 120;
  const [remainingSec, setRemainingSec] = useState(targetSeconds);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [cardsReviewed, setCardsReviewed] = useState(0);
  const [newWordsLearned, setNewWordsLearned] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [reviewedMap, setReviewedMap] = useState<Record<string, ReviewedWordSummary>>({});

  // Refs to ensure accurate final tally and single completion persistence
  const latestProgressRef = useRef<Record<string, WordProgress>>({ ...state.progress });
  const learnedNewIdsRef = useRef<Set<string>>(new Set());
  const nextAttemptKeyRef = useRef<number>(queue.length + 1);
  const completedSavedRef = useRef<boolean>(false);
  const gradedAttemptKeysRef = useRef<Set<number>>(new Set());
  const didMountLookupRef = useRef<boolean>(false);

  // Scroll cleanly to top whenever card index or completion state changes
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [currentIndex, isComplete]);

  // Dismiss any open lookup popover when advancing to another card or entering completion view
  useEffect(() => {
    if (!didMountLookupRef.current) {
      didMountLookupRef.current = true;
      return;
    }
    closeLookup?.();
  }, [closeLookup, currentIndex, isComplete]);

  // Reset unsaved draft flag when switching cards
  useEffect(() => {
    setHasUnsavedDraft(false);
  }, [currentIndex]);

  useEffect(() => {
    if (isPaused || confirmExitOpen || isComplete || queue.length === 0) return;
    const timerId = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setRemainingSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [confirmExitOpen, isPaused, isComplete, queue.length]);

  useEffect(() => {
    return () => {
      speech.stop();
      closeLookupRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentCard = queue[currentIndex];
  const todayStr = formatLocalDate();
  const existingTodayLog = state.dailyLogs[todayStr];

  const handleToggleAccent = () => {
    playTap();
    const nextAccent: AccentLocale =
      state.settings.accent === 'en-GB' ? 'en-US' : 'en-GB';
    updateSettings({ accent: nextAccent });
  };

  const handleToggleRate = () => {
    playTap();
    const nextRate: SpeechRate = state.settings.speechRate === 1 ? 0.85 : 1;
    updateSettings({ speechRate: nextRate });
  };

  const handleTogglePause = () => {
    playTap();
    setIsPaused((p) => !p);
  };

  const handleRequestExit = () => {
    if (cardsReviewed === 0 && !hasUnsavedDraft) {
      speech.stop();
      closeLookup?.();
      onExit();
      return;
    }
    setConfirmExitOpen(true);
  };

  const handleConfirmSaveAndExit = () => {
    speech.stop();
    closeLookup?.();
    if (!completedSavedRef.current && cardsReviewed > 0) {
      const shouldFlushDailyLog =
        cardsReviewed >= FLOOR2_CARD_COUNT || Boolean(existingTodayLog);
      if (shouldFlushDailyLog) {
        completedSavedRef.current = true;
        const bankedMode: SessionMode =
          existingTodayLog?.mode === 'daily10' ? 'daily10' : 'floor2';
        recordSessionComplete({
          mode: bankedMode,
          cardsReviewed,
          newWordsLearned,
          correctCount,
          totalAttempts,
          durationSec: Math.max(1, elapsedSec),
        });
        if (!existingTodayLog && cardsReviewed >= FLOOR2_CARD_COUNT) {
          onToast?.(`已儲存 ${cardsReviewed} 張 · 今日已打卡`, 'ok');
        } else {
          onToast?.(`已儲存 ${cardsReviewed} 張`, 'ok');
        }
      } else {
        onToast?.(`已儲存 ${cardsReviewed} 張`, 'info');
      }
    }
    setConfirmExitOpen(false);
    onExit();
  };

  const finalizeSession = useCallback(
    (finalStats: {
      cardsReviewed: number;
      newWordsLearned: number;
      correctCount: number;
      totalAttempts: number;
      durationSec: number;
    }) => {
      speech.stop();
      setIsComplete(true);
      onSessionComplete?.();
      if (!completedSavedRef.current && finalStats.cardsReviewed > 0) {
        completedSavedRef.current = true;
        recordSessionComplete({
          mode,
          cardsReviewed: finalStats.cardsReviewed,
          newWordsLearned: finalStats.newWordsLearned,
          correctCount: finalStats.correctCount,
          totalAttempts: finalStats.totalAttempts,
          durationSec: Math.max(1, finalStats.durationSec),
        });
      }
    },
    [mode, onSessionComplete, recordSessionComplete, speech]
  );

  const handleGrade = useCallback(
    (rating: GradeRating, objectiveCorrect: boolean) => {
      if (!currentCard || isComplete) return;
      if (gradedAttemptKeysRef.current.has(currentCard.attemptKey)) return;
      gradedAttemptKeysRef.current.add(currentCard.attemptKey);

      const now = new Date();
      const prevProgress = latestProgressRef.current[currentCard.entry.id];
      const wasUnseenBefore = prevProgress === undefined;
      const prevBox = prevProgress?.box ?? 0;
      const nextProgress = gradeWord(prevProgress, rating, now);

      latestProgressRef.current[currentCard.entry.id] = nextProgress;
      recordWordReview(currentCard.entry.id, nextProgress);

      const isTurnCorrect = rating !== 'again' && objectiveCorrect;
      const justMatured = prevBox < MATURE_BOX_LEVEL && nextProgress.box >= MATURE_BOX_LEVEL;

      if (justMatured) {
        onToast?.(`${currentCard.entry.word} · Box 5 熟字`, 'ok');
      }

      let nextNewLearned = newWordsLearned;
      if (wasUnseenBefore && !learnedNewIdsRef.current.has(currentCard.entry.id)) {
        learnedNewIdsRef.current.add(currentCard.entry.id);
        nextNewLearned += 1;
        setNewWordsLearned(nextNewLearned);
      }

      const nextCardsReviewed = cardsReviewed + 1;
      const nextTotalAttempts = totalAttempts + 1;
      const nextCorrectCount = correctCount + (isTurnCorrect ? 1 : 0);

      setCardsReviewed(nextCardsReviewed);
      setTotalAttempts(nextTotalAttempts);
      setCorrectCount(nextCorrectCount);
      setReviewedMap((prev) => {
        const previousEntry = prev[currentCard.entry.id];
        let outcome: ReviewOutcome;
        if (justMatured || previousEntry?.outcome === 'matured') {
          outcome = 'matured';
        } else if (rating === 'again') {
          outcome = 'again';
        } else if (
          (currentCard.requeuedThisSession || previousEntry?.outcome === 'again') &&
          isTurnCorrect
        ) {
          outcome = 'requeued_passed';
        } else if (rating === 'hard' || !objectiveCorrect) {
          outcome = 'hard';
        } else {
          outcome = 'solid';
        }

        return {
          ...prev,
          [currentCard.entry.id]: {
            entry: currentCard.entry,
            wasCorrect: isTurnCorrect,
            outcome,
          },
        };
      });

      // Re-queue 'again' once at the end of current session so learner practices it again today
      let nextQueue = queue;
      if (rating === 'again' && !currentCard.requeuedThisSession) {
        const retryCard: StudySessionCard = {
          entry: currentCard.entry,
          progress: nextProgress,
          stage: getCardStage(nextProgress.box),
          isNew: false,
          isDue: true,
          overdueDays: 0,
          attemptKey: nextAttemptKeyRef.current++,
          requeuedThisSession: true,
        };
        nextQueue = [...queue, retryCard];
        setQueue(nextQueue);
        onToast?.(`${currentCard.entry.word} · 今輪再溫`, 'info');
      }

      const nextIndex = currentIndex + 1;
      speech.stop();

      if (nextIndex >= nextQueue.length) {
        finalizeSession({
          cardsReviewed: nextCardsReviewed,
          newWordsLearned: nextNewLearned,
          correctCount: nextCorrectCount,
          totalAttempts: nextTotalAttempts,
          durationSec: elapsedSec,
        });
      } else {
        setExitDirection(rating === 'good' ? 1 : -1);
        playSwitch();
        setCurrentIndex(nextIndex);
      }
    },
    [
      cardsReviewed,
      correctCount,
      currentCard,
      currentIndex,
      elapsedSec,
      finalizeSession,
      isComplete,
      newWordsLearned,
      onToast,
      queue,
      recordWordReview,
      speech,
      totalAttempts,
    ]
  );

  const tomorrowDueCount = useMemo(() => {
    if (!isComplete) return 0;
    const tomorrow = new Date(Date.now() + MS_PER_DAY);
    const tomorrowQueue = buildSessionQueue(
      VOCAB_LIST,
      latestProgressRef.current,
      'daily10',
      tomorrow
    );
    return tomorrowQueue.dueCount;
  }, [isComplete]);

  const currentStreak = useMemo(() => {
    if (!isComplete) return 0;
    const kpi = computeKpiMetrics({
      vocab: VOCAB_LIST,
      progress: latestProgressRef.current,
      dailyLogs: state.dailyLogs,
      writings: state.writings,
    });
    return Math.max(cardsReviewed > 0 ? 1 : 0, kpi.currentStreak);
  }, [cardsReviewed, isComplete, state.dailyLogs, state.writings]);

  const completeViewSpeech = useMemo((): UseSpeechReturn => {
    const wordIdByWord = new Map<string, string>();
    for (const item of Object.values(reviewedMap)) {
      wordIdByWord.set(item.entry.word, item.entry.id);
    }

    return {
      ...speech,
      speak: (text, override) => {
        if (override?.audioKey) {
          speech.speak(text, override);
          return;
        }
        const matchedWordId = wordIdByWord.get(text.trim());
        speech.speak(
          text,
          matchedWordId
            ? { ...override, audioKey: { wordId: matchedWordId, kind: 'word' } }
            : override
        );
      },
    };
  }, [reviewedMap, speech]);

  // Empty queue graceful state
  if (queue.length === 0) {
    return (
      <div className="mx-auto max-w-2xl py-8 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
        <MotionPop y={8} initialScale={0.97}>
          <Card elevation="raised" padding="lg" className="text-center space-y-5">
            <div className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-pine-tint border border-pine-tint-border text-pine-ink">
              <CheckCircle2 className="size-6" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="type-title text-ink-primary">未有到期詞彙</h1>
              <p className="type-body text-ink-secondary">
                今日待溫詞單已全部完成，可返回首頁或查看進度儀表板。
              </p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-1">
              <Button variant="primary" size="md" onClick={onExit} className="sm:min-w-36 min-h-12">
                返回
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={onNavigateDashboard}
                className="sm:min-w-36 min-h-12"
              >
                儀表板
              </Button>
            </div>
          </Card>
        </MotionPop>
      </div>
    );
  }

  if (isComplete) {
    return (
      <StudyCompleteView
        mode={mode}
        cardsReviewed={cardsReviewed}
        newWordsLearned={newWordsLearned}
        correctCount={correctCount}
        totalAttempts={totalAttempts}
        durationSec={elapsedSec}
        currentStreak={currentStreak}
        reviewedEntries={Object.values(reviewedMap)}
        tomorrowDueCount={tomorrowDueCount}
        speech={completeViewSpeech}
        onReturnHome={onExit}
        onNavigateDashboard={onNavigateDashboard}
      />
    );
  }

  const starredSet = new Set(state.starredIds ?? []);
  const progressValue = Math.min(currentIndex + 1, queue.length);
  const remainingCards = Math.max(0, queue.length - currentIndex);

  return (
    <div className="mx-auto max-w-2xl space-y-5 overscroll-y-contain pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
      <h1 className="sr-only">詞彙學習訓練</h1>

      {/* Distraction-Free Sticky Top Focus Rail (Babbel & Duolingo Web cadence) */}
      <header className="sticky top-0 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-3.5 bg-paper-canvas/94 backdrop-blur-md border-b border-hairline-default">
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-2.5 sm:gap-3">
          {/* Left: Exit / Back with guard */}
          <div className="order-1 -ml-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="size-4" strokeWidth={1.75} />}
              onClick={handleRequestExit}
              className="shrink-0"
            >
              離開
            </Button>
          </div>

          {/* Center (Desktop single-row) / Row 2 (Mobile): Pine ProgressBar + Tabular Counter */}
          <div className="order-3 sm:order-2 flex w-full sm:w-auto sm:flex-1 min-w-0 items-center gap-2.5 sm:px-1.5">
            <ProgressBar
              value={progressValue}
              max={queue.length}
              size="sm"
              tone="pine"
              className="flex-1"
            />
            <span className="font-ipa text-xs font-medium text-ink-secondary tabular-nums-data shrink-0">
              {progressValue} / {queue.length}
            </span>
          </div>

          {/* Right: Compact Timer-Pause Pill, Accent/Speed Toggles & Theme */}
          <div className="order-2 sm:order-3 flex items-center gap-1.5 shrink-0">
            <div className="inline-flex items-center gap-0.5 rounded-full bg-paper-recessed border border-hairline-subtle pl-2.5 pr-1 py-0.5">
              <span
                aria-live="off"
                className={[
                  'font-ipa text-xs font-medium tabular-nums-data select-none',
                  remainingSec === 0 ? 'text-pine-ink' : 'text-ink-primary',
                ].join(' ')}
              >
                {formatTimer(remainingSec)}
              </span>
              <button
                type="button"
                aria-label={isPaused ? '繼續計時' : '暫停計時'}
                title={isPaused ? '繼續計時' : '暫停計時'}
                onClick={handleTogglePause}
                className="relative inline-flex size-8 pointer-fine:size-7 items-center justify-center rounded-full text-ink-secondary cursor-pointer ui-pressable ui-hover-surface motion-reduce:transition-none"
              >
                <span
                  className="pointer-fine:hidden absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-x-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                {isPaused ? (
                  <Play className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Pause className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleAccent}
              aria-label={`切換發音口音（目前：${state.settings.accent === 'en-GB' ? '英式 UK' : '美式 US'}）`}
              className="relative inline-flex min-h-11 min-w-10 pointer-fine:min-h-9 pointer-fine:min-w-9 items-center justify-center rounded-[var(--radius-control)] border border-hairline-default bg-paper-surface px-2 py-1 font-ipa text-xs font-medium text-ink-primary shadow-[var(--shadow-card)] dark:shadow-none cursor-pointer ui-pressable ui-hover-control motion-reduce:transition-none"
            >
              <span
                className="pointer-fine:hidden absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-x-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              {state.settings.accent === 'en-GB' ? 'UK' : 'US'}
            </button>

            <button
              type="button"
              onClick={handleToggleRate}
              aria-label={`切換語速（目前：${state.settings.speechRate}x）`}
              className="relative inline-flex min-h-11 min-w-11 pointer-fine:min-h-9 pointer-fine:min-w-10 items-center justify-center rounded-[var(--radius-control)] border border-hairline-default bg-paper-surface px-2 py-1 font-ipa text-xs font-medium text-ink-primary tabular-nums-data shadow-[var(--shadow-card)] dark:shadow-none cursor-pointer ui-pressable ui-hover-control motion-reduce:transition-none"
            >
              <span
                className="pointer-fine:hidden absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-x-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              {state.settings.speechRate === 1 ? '1.0x' : '0.85x'}
            </button>

            <ThemeToggle
              value={state.settings.theme}
              onChange={(theme) => updateSettings({ theme })}
              compact
            />
          </div>
        </div>

        <MotionCollapse open={remainingSec === 0}>
          <p className="pt-2 text-center text-xs font-medium text-pine-ink">時間到</p>
        </MotionCollapse>

        {/* Inline 2-Step Early Exit Confirmation Bar (protects commute progress & streak) */}
        <MotionCollapse open={confirmExitOpen}>
          <div className="pt-3">
            <div
              role="region"
              aria-label="確認離開訓練"
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-[var(--radius-inner)] bg-status-warn-bg border border-status-warn-border px-4 py-3 text-sm text-status-warn-text"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="font-medium leading-snug">
                  {cardsReviewed > 0 ? `已完成 ${cardsReviewed} 張，確定離開？` : '確定離開？'}
                </p>
                {cardsReviewed > 0 && !existingTodayLog && (
                  <p className="text-xs leading-snug opacity-90">
                    {cardsReviewed >= FLOOR2_CARD_COUNT
                      ? '將保留今日打卡'
                      : `再完成 ${FLOOR2_CARD_COUNT - cardsReviewed} 張即可打卡`}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmExitOpen(false)}
                >
                  繼續
                </Button>
                <Button
                  variant={cardsReviewed > 0 ? 'primary' : 'danger'}
                  size="sm"
                  onClick={handleConfirmSaveAndExit}
                >
                  {cardsReviewed > 0 ? '儲存離開' : '離開'}
                </Button>
              </div>
            </div>
          </div>
        </MotionCollapse>
      </header>

      {/* Active Study Card with 3D Stacked Paper Deck & Physical Flip Transition */}
      {currentCard && (
        <div
          data-deck-remaining={remainingCards}
          className={[
            'relative -mx-1 px-1 overflow-x-clip',
            remainingCards > 2 ? 'pb-6' : remainingCards > 1 ? 'pb-4' : 'pb-1',
          ].join(' ')}
        >
          <div className="relative">
            {remainingCards > 2 && (
              <m.div
                aria-hidden="true"
                data-deck-layer="2"
                initial={
                  IS_TEST_ENV || reducedMotion
                    ? false
                    : { opacity: 0, scale: 0.91, y: 22 }
                }
                animate={{ opacity: 0.35, scale: 0.93, y: 18 }}
                transition={reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY}
                className="pointer-events-none select-none absolute inset-0 z-[1] origin-bottom rounded-[var(--radius-card)] bg-paper-surface border border-hairline-default shadow-[var(--shadow-card)] dark:shadow-none"
              />
            )}
            {remainingCards > 1 && (
              <m.div
                aria-hidden="true"
                data-deck-layer="1"
                initial={
                  IS_TEST_ENV || reducedMotion
                    ? false
                    : { opacity: 0, scale: 0.94, y: 14 }
                }
                animate={{ opacity: 0.65, scale: 0.965, y: 10 }}
                transition={reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY}
                className="pointer-events-none select-none absolute inset-0 z-[2] origin-bottom rounded-[var(--radius-card)] bg-paper-surface border border-hairline-default shadow-[var(--shadow-card)] dark:shadow-none"
              />
            )}

            {IS_TEST_ENV ? (
              <div className="relative z-10 w-full">
                <StudyCardPrompt
                  key={`${currentCard.entry.id}-${currentCard.attemptKey}`}
                  item={currentCard}
                  isStarred={starredSet.has(currentCard.entry.id)}
                  onToggleStar={toggleStarred}
                  speech={speech}
                  geminiSkillName={state.settings.geminiSkillName}
                  onGrade={handleGrade}
                  onDraftChange={setHasUnsavedDraft}
                />
              </div>
            ) : (
              <AnimatePresence mode="popLayout" initial={false} custom={exitDirection}>
                <StudyCardTransitionSlot
                  key={`${currentCard.entry.id}-${currentCard.attemptKey}`}
                  reducedMotion={Boolean(reducedMotion)}
                  exitDirection={exitDirection}
                >
                  <StudyCardPrompt
                    item={currentCard}
                    isStarred={starredSet.has(currentCard.entry.id)}
                    onToggleStar={toggleStarred}
                    speech={speech}
                    geminiSkillName={state.settings.geminiSkillName}
                    onGrade={handleGrade}
                    onDraftChange={setHasUnsavedDraft}
                  />
                </StudyCardTransitionSlot>
              </AnimatePresence>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
