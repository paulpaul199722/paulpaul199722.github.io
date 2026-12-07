import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Pause, Play } from 'lucide-react';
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
  FLOOR2_CARD_COUNT,
  MATURE_BOX_LEVEL,
  buildSessionQueue,
  computeKpiMetrics,
  formatLocalDate,
  getCardStage,
  gradeWord,
} from '../../lib/srs';
import { Button, ProgressBar, ThemeToggle } from '../../components/ui';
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

export function StudySession({
  mode,
  allowExtraNew = false,
  onExit,
  onNavigateDashboard,
  onSessionComplete,
  onToast,
}: StudySessionProps) {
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

  // Scroll cleanly to top whenever card index or completion state changes
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [currentIndex, isComplete]);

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
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentCard = queue[currentIndex];
  const todayStr = formatLocalDate();
  const existingTodayLog = state.dailyLogs[todayStr];

  const handleToggleAccent = () => {
    const nextAccent: AccentLocale =
      state.settings.accent === 'en-GB' ? 'en-US' : 'en-GB';
    updateSettings({ accent: nextAccent });
  };

  const handleToggleRate = () => {
    const nextRate: SpeechRate = state.settings.speechRate === 1 ? 0.85 : 1;
    updateSettings({ speechRate: nextRate });
  };

  const handleRequestExit = () => {
    if (cardsReviewed === 0 && !hasUnsavedDraft) {
      speech.stop();
      onExit();
      return;
    }
    setConfirmExitOpen(true);
  };

  const handleConfirmSaveAndExit = () => {
    speech.stop();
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
      <div className="mx-auto max-w-xl py-8">
        <section className="arch-sheet bg-paper-surface border border-hairline-default rounded-none p-6 sm:p-8">
          <div className="space-y-4">
            <h1 className="type-title">未有到期詞彙</h1>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button variant="primary" size="md" onClick={onExit} className="rounded-[2px]">
                返回
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={onNavigateDashboard}
                className="rounded-[2px]"
              >
                儀表板
              </Button>
            </div>
          </div>
        </section>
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

  return (
    <div className="mx-auto max-w-3xl space-y-5 overscroll-y-contain">
      <h1 className="sr-only">詞彙學習訓練</h1>

      {/* Slim Opaque Sticky Architectural Top Bar (zero text bleed on scroll) */}
      <header className="sticky top-0 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 pt-2 pb-2.5 safe-top bg-paper-canvas border-b border-hairline-default">
        <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 sm:gap-2">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="size-4" strokeWidth={1.5} />}
            onClick={handleRequestExit}
            className="-ml-1 sm:-ml-2 shrink-0 rounded-[2px]"
          >
            離開
          </Button>

          {/* Timer + Pause/Resume */}
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <span
              aria-live="off"
              className={[
                'font-ipa text-xs sm:text-sm font-medium tabular-nums-data px-1 sm:px-2',
                remainingSec === 0 ? 'text-pine-ink' : 'text-ink-primary',
              ].join(' ')}
            >
              {formatTimer(remainingSec)}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={isPaused ? '繼續計時' : '暫停計時'}
              title={isPaused ? '繼續計時' : '暫停計時'}
              onClick={() => setIsPaused((p) => !p)}
              className="rounded-[2px]"
            >
              {isPaused ? (
                <Play className="size-4" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Pause className="size-4" strokeWidth={1.5} aria-hidden="true" />
              )}
            </Button>
          </div>

          {/* Accent, Speed & Theme Controls */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 max-w-full">
            <button
              type="button"
              onClick={handleToggleAccent}
              aria-label={`切換發音口音（目前：${state.settings.accent === 'en-GB' ? '英式 UK' : '美式 US'}）`}
              className="relative inline-flex min-h-11 min-w-11 pointer-fine:min-h-9 pointer-fine:min-w-9 items-center justify-center rounded-[2px] border border-hairline-default bg-paper-surface px-2 sm:px-2.5 py-1 font-ipa text-xs font-medium text-ink-primary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover hover:border-hairline-strong"
            >
              <span
                className="pointer-fine:hidden absolute top-1/2 left-1/2 size-[max(100%,2.75rem)] -translate-x-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              {state.settings.accent === 'en-GB' ? 'UK' : 'US'}
            </button>

            <button
              type="button"
              onClick={handleToggleRate}
              aria-label={`切換語速（目前：${state.settings.speechRate}x）`}
              className="relative inline-flex min-h-11 min-w-11 pointer-fine:min-h-9 pointer-fine:min-w-9 items-center justify-center rounded-[2px] border border-hairline-default bg-paper-surface px-2 sm:px-2.5 py-1 font-ipa text-xs font-medium text-ink-primary tabular-nums-data cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover hover:border-hairline-strong"
            >
              <span
                className="pointer-fine:hidden absolute top-1/2 left-1/2 size-[max(100%,2.75rem)] -translate-x-1/2 -translate-y-1/2"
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

        {/* Hairline 2px Progress Rule + Quiet Mono Counter */}
        <div className="mt-2 flex items-center gap-3">
          <ProgressBar
            value={progressValue}
            max={queue.length}
            size="sm"
            className="flex-1"
          />
          <span className="font-ipa text-xs font-medium text-ink-secondary tabular-nums-data shrink-0">
            {progressValue} / {queue.length}
          </span>
        </div>

        {remainingSec === 0 && (
          <p className="mt-1.5 text-xs text-pine-ink text-center">時間到</p>
        )}

        {/* Inline 2-Step Early Exit Confirmation Bar (protects MTR commute progress & streak) */}
        {confirmExitOpen && (
          <div
            role="region"
            aria-label="確認離開訓練"
            className="mt-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-[2px] bg-status-warn-bg border border-status-warn-border px-3.5 py-2.5 text-sm text-status-warn-text"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="font-medium leading-snug">
                {cardsReviewed > 0 ? `已完成 ${cardsReviewed} 張，確定離開？` : '確定離開？'}
              </p>
              {cardsReviewed > 0 && !existingTodayLog && (
                <p className="text-xs opacity-90">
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
                className="rounded-[2px]"
              >
                繼續
              </Button>
              <Button
                variant={cardsReviewed > 0 ? 'primary' : 'danger'}
                size="sm"
                onClick={handleConfirmSaveAndExit}
                className="rounded-[2px]"
              >
                {cardsReviewed > 0 ? '儲存離開' : '離開'}
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Active Card */}
      {currentCard && (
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
      )}
    </div>
  );
}
