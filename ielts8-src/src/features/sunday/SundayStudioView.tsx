import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  RotateCcw,
  Shuffle,
  Volume2,
  X,
} from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { TOPIC_LIST, TOPIC_META, VOCAB_LIST } from '../../data/vocab';
import { useRecorder } from '../../hooks/useRecorder';
import { useSpeech, type SpeechAudioKey } from '../../hooks/useSpeech';
import {
  buildIeltsExaminerPrompt,
  requestByokAiReview,
} from '../../lib/aiReview';
import {
  handoffToGemini,
  isOutgoingExaminerPrompt,
  normalizeGeminiSkillName,
  parseGeminiFeedbackScores,
  stripTrailingScoreBlock,
} from '../../lib/geminiHandoff';
import {
  AnimatePresence,
  AudioWaveform,
  DUR_FAST,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  MOTION_INTERACTION_TAP,
  MotionCollapse,
  ProgressRing,
  SPRING_DELIGHT,
  SPRING_SNAPPY,
  SparkleBurst,
  TRANSITION_FAST,
  TRANSITION_REDUCED,
  getViewSwapVariants,
  m,
  useIsPresent,
  useReducedMotion,
  type ViewDirection,
} from '../../lib/motion';
import {
  playComplete,
  playSparkle,
  playSwitch,
  playTap,
} from '../../lib/soundFx';
import { formatLocalDate, pickSundayWords } from '../../lib/srs';
import { analyzeUsedTargetWords, countEnglishWords } from '../../lib/textMatch';
import type { TopicId, VocabEntry, WritingEntry } from '../../types/ielts';
import {
  Badge,
  Button,
  Card,
  POS_LABELS,
  Tabs,
} from '../../components/ui';
import { InteractiveText } from '../../components/vocab';
import {
  ExaminerReviewPanel,
  type AiErrorState,
  type StudioNotice,
} from './ExaminerReviewPanel';
import { SpeakingPracticeSection } from './SpeakingPracticeSection';
import { SundayHistoryList, formatBandScore } from './SundayHistoryList';
import {
  SPEAKING_TITLE_PREFIX,
  WRITING_WORD_GOAL,
  clearSundayDraft,
  copyTextSafely,
  formatTimerClock,
  getTargetWordSelection,
  loadSundayDraft,
  saveSundayDraft,
  stripSpeakingTitlePrefix,
  type StudioMode,
} from './sundayHelpers';

export interface SundayStudioViewProps {
  onOpenSyncModal: (section?: 'sync' | 'ai' | 'data') => void;
}

const STUDIO_MODE_TABS: ReadonlyArray<{ id: StudioMode; label: string }> = [
  { id: 'writing', label: '寫作 (80 字)' },
  { id: 'speaking', label: '口說 (1 分鐘)' },
];

const TOPIC_SHORT_EN_LABELS: Record<TopicId, string> = {
  argument: 'Argument',
  environment: 'Environment',
  education: 'Education',
  technology: 'Technology',
  health: 'Health',
  economy: 'Economy',
  urban: 'Urban',
  society: 'Society',
};

type PendingConfirmAction =
  | { type: 'topic'; topic: TopicId }
  | { type: 'prompt'; promptIdx: number }
  | { type: 'reroll' }
  | { type: 'reset_words' }
  | { type: 'new_draft' }
  | { type: 'load_entry'; entry: WritingEntry };

interface StudioModePaneProps {
  direction: ViewDirection;
  children: ReactNode;
}

const StudioModePane = forwardRef<HTMLDivElement, StudioModePaneProps>(
  function StudioModePane({ direction, children }, ref) {
    const isPresent = useIsPresent();
    const reducedMotion = useReducedMotion();

    return (
      <m.div
        ref={ref}
        custom={direction}
        variants={getViewSwapVariants(reducedMotion)}
        initial="initial"
        animate="animate"
        exit="exit"
        aria-hidden={!isPresent || undefined}
        className={isPresent ? 'w-full' : 'w-full pointer-events-none'}
      >
        {children}
      </m.div>
    );
  },
);

interface TargetWordChipProps {
  entry: VocabEntry;
  isUsed: boolean;
  isExpanded: boolean;
  isRecent: boolean;
  celebrateSeq: number;
  buttonRef?: (el: HTMLButtonElement | null) => void;
  onToggle: () => void;
}

function TargetWordChip({
  entry,
  isUsed,
  isExpanded,
  isRecent,
  celebrateSeq,
  buttonRef,
  onToggle,
}: TargetWordChipProps) {
  const reducedMotion = useReducedMotion();
  const [isPeaking, setIsPeaking] = useState(false);
  const [sparkleKey, setSparkleKey] = useState(0);
  const lastCelebratedSeqRef = useRef(celebrateSeq);
  const peakTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (peakTimerRef.current !== null) {
        window.clearTimeout(peakTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isUsed) {
      if (peakTimerRef.current !== null) {
        window.clearTimeout(peakTimerRef.current);
        peakTimerRef.current = null;
      }
      setIsPeaking(false);
      setSparkleKey(0);
      lastCelebratedSeqRef.current = celebrateSeq;
      return;
    }

    if (celebrateSeq > lastCelebratedSeqRef.current) {
      lastCelebratedSeqRef.current = celebrateSeq;
      setSparkleKey(celebrateSeq);
      if (IS_TEST_ENV || reducedMotion) return;

      if (peakTimerRef.current !== null) {
        window.clearTimeout(peakTimerRef.current);
      }
      setIsPeaking(true);
      peakTimerRef.current = window.setTimeout(() => {
        setIsPeaking(false);
        peakTimerRef.current = null;
      }, 90);
    }
  }, [celebrateSeq, isUsed, reducedMotion]);

  return (
    <m.button
      ref={buttonRef}
      type="button"
      aria-expanded={isExpanded}
      data-word-used={isUsed ? 'true' : 'false'}
      data-hit-count={celebrateSeq}
      onClick={onToggle}
      whileTap={
        IS_TEST_ENV || reducedMotion ? undefined : MOTION_INTERACTION_TAP
      }
      animate={
        IS_TEST_ENV || reducedMotion
          ? undefined
          : { scale: isPeaking ? 1.09 : 1 }
      }
      transition={
        reducedMotion
          ? TRANSITION_REDUCED
          : isPeaking
            ? { duration: 0.085, ease: EASE_OUT_EXPO }
            : isUsed
              ? SPRING_DELIGHT
              : TRANSITION_FAST
      }
      className={[
        'relative inline-flex min-h-11 max-w-full min-w-0 items-center gap-1.5 overflow-visible rounded-full border px-3.5 py-2 text-sm font-medium cursor-pointer',
        'transition-[background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-out)] motion-reduce:transition-none',
        isUsed
          ? 'bg-status-ok-bg text-status-ok-text border-status-ok-border'
          : isExpanded
            ? 'bg-pine-tint text-pine-ink border-pine-tint-border'
            : 'bg-paper-recessed text-ink-primary border-hairline-default ui-hover-control',
        isExpanded
          ? isUsed
            ? 'ring-2 ring-status-ok-text/40'
            : 'ring-2 ring-pine-solid/40'
          : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <SparkleBurst burstKey={sparkleKey} tone="pine" size={44} />
      {IS_TEST_ENV ? (
        isUsed && <Check className="size-4 shrink-0" aria-hidden="true" />
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          {isUsed && (
            <m.span
              key="target-word-check"
              aria-hidden="true"
              className="inline-flex items-center justify-center shrink-0"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.85 }
              }
              animate={{ opacity: 1, scale: 1 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: 0.85,
                      transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
                    }
              }
              transition={reducedMotion ? TRANSITION_REDUCED : SPRING_DELIGHT}
            >
              <Check className="size-4" />
            </m.span>
          )}
        </AnimatePresence>
      )}
      <span lang="en" className="font-sans text-sm sm:text-base font-medium break-words">
        {entry.word}
      </span>
      {isRecent && !isUsed && (
        <span className="rounded-full bg-paper-surface px-1.5 py-0.5 text-xs leading-none text-pine-ink">
          新
        </span>
      )}
    </m.button>
  );
}

export function SundayStudioView({ onOpenSyncModal }: SundayStudioViewProps) {
  const reducedMotion = useReducedMotion();
  const { state, saveWriting, deleteWriting } = useAppStore();
  const {
    isSupported: speechSupported,
    isSpeaking,
    speak,
    stop: stopSpeech,
  } = useSpeech({
    accent: state.settings.accent,
    rate: state.settings.speechRate,
  });
  const recorder = useRecorder(60);

  const initialDraftRef = useRef<ReturnType<typeof loadSundayDraft> | undefined>(undefined);
  if (initialDraftRef.current === undefined) {
    initialDraftRef.current = loadSundayDraft(state.settings.profileId);
  }
  const initialDraft = initialDraftRef.current;

  const [selectedTopic, setSelectedTopic] = useState<TopicId>(
    () => initialDraft?.topic ?? pickSundayWords(VOCAB_LIST, state.progress).topic,
  );
  const [rerollCount, setRerollCount] = useState(() => initialDraft?.rerollCount ?? 0);
  const [promptIdx, setPromptIdx] = useState(() => initialDraft?.promptIdx ?? 0);
  const [mode, setMode] = useState<StudioMode>(() => initialDraft?.mode ?? 'writing');
  const [modeDirection, setModeDirection] = useState<ViewDirection>(0);
  const [hitCelebrateSeq, setHitCelebrateSeq] = useState<Record<string, number>>({});
  const [celebrateResetNonce, setCelebrateResetNonce] = useState(0);
  const [wordGoalBurstKey, setWordGoalBurstKey] = useState(0);
  const [reviewBurstKey, setReviewBurstKey] = useState(0);

  const [expandedChipId, setExpandedChipId] = useState<string | null>(null);
  const [showAngleHint, setShowAngleHint] = useState(false);
  const [content, setContent] = useState(() => initialDraft?.content ?? '');
  const [activeEntryId, setActiveEntryId] = useState<string | null>(
    () => initialDraft?.activeEntryId ?? null,
  );
  const [activeCreatedAt, setActiveCreatedAt] = useState<string | null>(
    () => initialDraft?.activeCreatedAt ?? null,
  );
  const [savedBaseline, setSavedBaseline] = useState(
    () => initialDraft?.savedBaseline ?? '',
  );
  const [loadedTargetWordIds, setLoadedTargetWordIds] = useState<string[] | null>(
    () => initialDraft?.loadedTargetWordIds ?? null,
  );

  const [studioNotice, setStudioNotice] = useState<StudioNotice | null>(null);
  const [copyJustSucceeded, setCopyJustSucceeded] = useState(false);
  const [copiedAiFeedback, setCopiedAiFeedback] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(
    () => initialDraft?.aiFeedback ?? null,
  );
  const [aiError, setAiError] = useState<AiErrorState | null>(null);
  const [pastePanelOpen, setPastePanelOpen] = useState(false);
  const [pasteDraft, setPasteDraft] = useState('');

  const [spokenCueIds, setSpokenCueIds] = useState<string[]>(
    () => initialDraft?.spokenCueIds ?? [],
  );
  const [speakingTargetId, setSpeakingTargetId] = useState<string | null>(null);

  // Fallback 1-minute silent practice timer when mic is unavailable/denied
  const [fallbackRunning, setFallbackRunning] = useState(false);
  const [fallbackRemaining, setFallbackRemaining] = useState(60);
  const [fallbackCompleted, setFallbackCompleted] = useState(false);
  const [dismissedRecorderError, setDismissedRecorderError] = useState(false);
  const [speakingSavedNotice, setSpeakingSavedNotice] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingConfirmAction | null>(null);
  const [scrollToEditorSeq, setScrollToEditorSeq] = useState(0);

  const fallbackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const copyBtnTimerRef = useRef<number | null>(null);
  const copiedFeedbackTimerRef = useRef<number | null>(null);
  const profileRef = useRef(state.settings.profileId);
  const editorSectionRef = useRef<HTMLDivElement | null>(null);
  const expandedWordRef = useRef<HTMLDivElement | null>(null);
  const chipButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const pasteTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const aiFeedbackRef = useRef<HTMLDivElement | null>(null);
  const confirmBarRef = useRef<HTMLDivElement | null>(null);
  const lastPendingActionRef = useRef<PendingConfirmAction | null>(null);
  const lastExpandedWordRef = useRef<VocabEntry | null>(null);
  const recorderRef = useRef(recorder);
  recorderRef.current = recorder;

  const isDirty = useMemo(() => {
    const trimmed = content.trim();
    const baseline = savedBaseline.trim();
    if (!activeEntryId) {
      return trimmed.length > 0;
    }
    return trimmed.length > 0 && trimmed !== baseline;
  }, [activeEntryId, content, savedBaseline]);

  const stopActiveMicAndTimer = useCallback(() => {
    if (recorderRef.current.status === 'recording') {
      recorderRef.current.stopRecording();
    }
    setFallbackRunning(false);
  }, []);

  // Unmount cleanup for timers and active speech/recording
  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current !== null) {
        clearInterval(fallbackTimerRef.current);
      }
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      if (copyBtnTimerRef.current !== null) {
        window.clearTimeout(copyBtnTimerRef.current);
      }
      if (copiedFeedbackTimerRef.current !== null) {
        window.clearTimeout(copiedFeedbackTimerRef.current);
      }
    };
  }, []);

  // Ensure switching away from Speaking mode immediately halts mic capture and timer
  useEffect(() => {
    if (mode !== 'speaking') {
      stopActiveMicAndTimer();
    }
  }, [mode, stopActiveMicAndTimer]);

  // Clear speaking indicator when Web Speech utterance finishes
  useEffect(() => {
    if (!isSpeaking) {
      setSpeakingTargetId(null);
    }
  }, [isSpeaking]);

  // Auto-clear stale missing-key alert once a local API key is saved
  useEffect(() => {
    if (state.settings.aiApiKeyLocalOnly.trim() && aiError?.missingKey) {
      setAiError(null);
    }
  }, [aiError?.missingKey, state.settings.aiApiKeyLocalOnly]);

  // Dismiss expanded chip panel with Escape key and keep it gently scrolled into view
  useEffect(() => {
    if (!expandedChipId) return;
    const activeId = expandedChipId;
    const frameId = requestAnimationFrame(() => {
      expandedWordRef.current?.scrollIntoView?.({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const focusWasInsideDetail = Boolean(
          expandedWordRef.current?.contains(document.activeElement),
        );
        setExpandedChipId(null);
        if (focusWasInsideDetail) {
          chipButtonRefs.current[activeId]?.focus?.();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [expandedChipId]);

  // Scroll smoothly back to the editor whenever a saved history entry is loaded
  useEffect(() => {
    if (scrollToEditorSeq === 0) return;
    const frameId = requestAnimationFrame(() => {
      const target = textareaRef.current ?? editorSectionRef.current;
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      textareaRef.current?.focus?.({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frameId);
  }, [scrollToEditorSeq]);

  // Reload profile-scoped working draft when active profile changes
  useEffect(() => {
    if (profileRef.current === state.settings.profileId) return;
    profileRef.current = state.settings.profileId;
    const nextDraft = loadSundayDraft(state.settings.profileId);

    stopActiveMicAndTimer();
    setCelebrateResetNonce((n) => n + 1);
    setReviewBurstKey(0);
    setModeDirection(0);
    setPendingAction(null);
    setConfirmDeleteId(null);
    setExpandedChipId(null);
    setStudioNotice(null);
    setAiError(null);
    setPastePanelOpen(false);
    setPasteDraft('');
    setSpeakingSavedNotice(null);

    if (nextDraft) {
      setSelectedTopic(nextDraft.topic);
      setPromptIdx(nextDraft.promptIdx);
      setRerollCount(nextDraft.rerollCount);
      setMode(nextDraft.mode);
      setContent(nextDraft.content);
      setActiveEntryId(nextDraft.activeEntryId);
      setActiveCreatedAt(nextDraft.activeCreatedAt);
      setSavedBaseline(nextDraft.savedBaseline);
      setLoadedTargetWordIds(nextDraft.loadedTargetWordIds);
      setAiFeedback(nextDraft.aiFeedback);
      setSpokenCueIds(nextDraft.spokenCueIds);
    } else {
      setSelectedTopic(pickSundayWords(VOCAB_LIST, state.progress).topic);
      setPromptIdx(0);
      setRerollCount(0);
      setMode('writing');
      setContent('');
      setActiveEntryId(null);
      setActiveCreatedAt(null);
      setSavedBaseline('');
      setLoadedTargetWordIds(null);
      setAiFeedback(null);
      setSpokenCueIds([]);
    }
  }, [state.progress, state.settings.profileId, stopActiveMicAndTimer]);

  // Auto-save working draft while dirty (or while speaking cue progress exists); clear once saved/discarded
  useEffect(() => {
    const profileId = state.settings.profileId;
    if (isDirty || spokenCueIds.length > 0) {
      saveSundayDraft(profileId, {
        topic: selectedTopic,
        promptIdx,
        rerollCount,
        mode,
        content,
        activeEntryId,
        activeCreatedAt,
        savedBaseline,
        loadedTargetWordIds,
        aiFeedback,
        spokenCueIds,
        updatedAt: new Date().toISOString(),
      });
    } else {
      clearSundayDraft(profileId);
    }
  }, [
    activeCreatedAt,
    activeEntryId,
    aiFeedback,
    content,
    isDirty,
    loadedTargetWordIds,
    mode,
    promptIdx,
    rerollCount,
    savedBaseline,
    selectedTopic,
    spokenCueIds,
    state.settings.profileId,
  ]);

  // Warn browser tab reload/navigation when an unsaved writing draft is open
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  // 1-minute silent countdown timer
  useEffect(() => {
    if (!fallbackRunning) {
      if (fallbackTimerRef.current !== null) {
        clearInterval(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      return;
    }

    fallbackTimerRef.current = setInterval(() => {
      setFallbackRemaining((prev) => {
        if (prev <= 1) {
          setFallbackRunning(false);
          setFallbackCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (fallbackTimerRef.current !== null) {
        clearInterval(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };
  }, [fallbackRunning]);

  const topicMeta = TOPIC_META[selectedTopic];
  const prompts = topicMeta.prompts;
  const activePrompt = prompts[promptIdx % prompts.length] ?? prompts[0];

  const baseSundaySelection = useMemo(
    () => pickSundayWords(VOCAB_LIST, state.progress, selectedTopic),
    [selectedTopic, state.progress],
  );

  const wordBatch = useMemo(
    () =>
      getTargetWordSelection({
        topic: selectedTopic,
        defaultSelection: baseSundaySelection.words,
        rerollCount,
        progress: state.progress,
        loadedTargetWordIds,
      }),
    [baseSundaySelection.words, loadedTargetWordIds, rerollCount, selectedTopic, state.progress],
  );
  const targetWords = wordBatch.words;

  const recentSet = useMemo(
    () => new Set(baseSundaySelection.recentLearnedIds),
    [baseSundaySelection.recentLearnedIds],
  );

  const matchAnalysis = useMemo(
    () => analyzeUsedTargetWords(content, targetWords),
    [content, targetWords],
  );
  const usedWordSet = useMemo(
    () => new Set(matchAnalysis.usedWordIds),
    [matchAnalysis.usedWordIds],
  );
  const wordCount = useMemo(() => countEnglishWords(content), [content]);

  const targetBatchKey = useMemo(
    () => targetWords.map((w) => w.id).join(','),
    [targetWords],
  );
  const prevTargetBatchKeyRef = useRef(targetBatchKey);
  const prevCelebrateResetNonceRef = useRef(celebrateResetNonce);
  const prevUsedWordIdsRef = useRef<Set<string>>(
    new Set(matchAnalysis.usedWordIds),
  );

  // Trigger SPRING_DELIGHT micro-pop strictly on live unused -> used transitions within the active batch
  useEffect(() => {
    const nextUsedSet = new Set(matchAnalysis.usedWordIds);
    if (
      prevTargetBatchKeyRef.current !== targetBatchKey ||
      prevCelebrateResetNonceRef.current !== celebrateResetNonce
    ) {
      prevTargetBatchKeyRef.current = targetBatchKey;
      prevCelebrateResetNonceRef.current = celebrateResetNonce;
      prevUsedWordIdsRef.current = nextUsedSet;
      return;
    }

    const newlyHitIds: string[] = [];
    for (const id of nextUsedSet) {
      if (!prevUsedWordIdsRef.current.has(id)) {
        newlyHitIds.push(id);
      }
    }
    prevUsedWordIdsRef.current = nextUsedSet;

    if (newlyHitIds.length > 0) {
      setHitCelebrateSeq((prev) => {
        const next = { ...prev };
        for (const id of newlyHitIds) {
          next[id] = (next[id] ?? 0) + 1;
        }
        return next;
      });
      playSparkle();
    }
  }, [celebrateResetNonce, matchAnalysis.usedWordIds, targetBatchKey]);

  const prevWordGoalResetNonceRef = useRef(celebrateResetNonce);
  const prevWordCountRef = useRef(wordCount);
  const wordGoalCelebratedRef = useRef(wordCount >= WRITING_WORD_GOAL);

  // Celebrate the first time an active draft crosses the 80-word goal threshold
  useEffect(() => {
    if (prevWordGoalResetNonceRef.current !== celebrateResetNonce) {
      prevWordGoalResetNonceRef.current = celebrateResetNonce;
      prevWordCountRef.current = wordCount;
      wordGoalCelebratedRef.current = wordCount >= WRITING_WORD_GOAL;
      setWordGoalBurstKey(0);
      return;
    }

    const crossedThreshold =
      !wordGoalCelebratedRef.current &&
      prevWordCountRef.current < WRITING_WORD_GOAL &&
      wordCount >= WRITING_WORD_GOAL;

    prevWordCountRef.current = wordCount;

    if (crossedThreshold) {
      wordGoalCelebratedRef.current = true;
      setWordGoalBurstKey((k) => k + 1);
      playSparkle();
    }
  }, [celebrateResetNonce, wordCount]);

  const expandedWord = useMemo(
    () => targetWords.find((w) => w.id === expandedChipId) ?? null,
    [expandedChipId, targetWords],
  );
  if (expandedWord) {
    lastExpandedWordRef.current = expandedWord;
  }
  const displayedExpandedWord = expandedWord ?? lastExpandedWordRef.current;

  if (pendingAction) {
    lastPendingActionRef.current = pendingAction;
  }
  const displayedPendingAction = pendingAction ?? lastPendingActionRef.current;

  const showTimedNotice = useCallback((notice: StudioNotice, durationMs?: number) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    setStudioNotice(notice);
    if (durationMs) {
      noticeTimerRef.current = window.setTimeout(() => {
        setStudioNotice(null);
        noticeTimerRef.current = null;
      }, durationMs);
    }
  }, []);

  const persistWritingEntry = useCallback(
    (feedbackOverride?: string): WritingEntry => {
      const nowIso = new Date().toISOString();
      const id =
        activeEntryId ??
        `w-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const createdAt = activeCreatedAt ?? nowIso;
      const resolvedFeedback =
        feedbackOverride !== undefined ? feedbackOverride : aiFeedback ?? undefined;
      const trimmedContent = content.trim();

      const entry: WritingEntry = {
        id,
        date: formatLocalDate(),
        topic: selectedTopic,
        promptTitle: activePrompt.title,
        targetWordIds: targetWords.map((w) => w.id),
        usedWordIds: matchAnalysis.usedWordIds,
        content: trimmedContent,
        wordCount,
        ...(resolvedFeedback ? { aiFeedback: resolvedFeedback } : {}),
        createdAt,
        updatedAt: nowIso,
      };

      saveWriting(entry);
      setActiveEntryId(id);
      setActiveCreatedAt(createdAt);
      setSavedBaseline(trimmedContent);
      clearSundayDraft(state.settings.profileId);
      return entry;
    },
    [
      activeCreatedAt,
      activeEntryId,
      activePrompt.title,
      aiFeedback,
      content,
      matchAnalysis.usedWordIds,
      saveWriting,
      selectedTopic,
      state.settings.profileId,
      targetWords,
      wordCount,
    ],
  );

  const executeAction = useCallback(
    (action: PendingConfirmAction) => {
      setCelebrateResetNonce((n) => n + 1);
      setReviewBurstKey(0);
      setPendingAction(null);
      setExpandedChipId(null);
      setShowAngleHint(false);
      setAiError(null);
      setPastePanelOpen(false);
      setPasteDraft('');
      setStudioNotice(null);
      setSpeakingSavedNotice(null);

      if (action.type === 'load_entry') {
        const { entry } = action;
        stopActiveMicAndTimer();
        setSelectedTopic(entry.topic);
        const normalizedTitle = stripSpeakingTitlePrefix(entry.promptTitle);
        const matchingIdx = TOPIC_META[entry.topic].prompts.findIndex(
          (p) => p.title === normalizedTitle,
        );
        setPromptIdx(matchingIdx >= 0 ? matchingIdx : 0);
        setRerollCount(0);
        setLoadedTargetWordIds(
          entry.targetWordIds.length > 0 ? [...entry.targetWordIds] : null,
        );

        const isSpeakingRecord =
          entry.promptTitle.startsWith(SPEAKING_TITLE_PREFIX) && entry.wordCount === 0;

        if (isSpeakingRecord) {
          setContent('');
          setSavedBaseline('');
          setActiveEntryId(null);
          setActiveCreatedAt(null);
          setAiFeedback(null);
          setSpokenCueIds([]);
          showTimedNotice({
            tone: 'pine',
            message: '已載入 5 個目標詞',
          });
        } else {
          setContent(entry.content);
          setSavedBaseline(entry.content.trim());
          setActiveEntryId(entry.id);
          setActiveCreatedAt(entry.createdAt);
          setAiFeedback(entry.aiFeedback ?? null);
          setSpokenCueIds([]);
          showTimedNotice({
            tone: 'ok',
            message: '已載入草稿',
          });
        }
        setModeDirection((prevDir) => (mode === 'speaking' ? -1 : prevDir));
        setMode('writing');
        setScrollToEditorSeq((n) => n + 1);
        return;
      }

      // Clear active saved entry & stale AI feedback when resetting or changing topic/prompt/word-set
      setActiveEntryId(null);
      setActiveCreatedAt(null);
      setAiFeedback(null);
      setContent('');
      setSavedBaseline('');
      setSpokenCueIds([]);
      clearSundayDraft(state.settings.profileId);

      switch (action.type) {
        case 'topic':
          setSelectedTopic(action.topic);
          setRerollCount(0);
          setPromptIdx(0);
          setLoadedTargetWordIds(null);
          break;
        case 'prompt':
          setPromptIdx(action.promptIdx);
          break;
        case 'reroll':
          setRerollCount((prev) => (loadedTargetWordIds ? 1 : prev + 1));
          setLoadedTargetWordIds(null);
          break;
        case 'reset_words':
          setRerollCount(0);
          setLoadedTargetWordIds(null);
          break;
        case 'new_draft':
          stopActiveMicAndTimer();
          break;
      }
    },
    [
      loadedTargetWordIds,
      mode,
      showTimedNotice,
      state.settings.profileId,
      stopActiveMicAndTimer,
    ],
  );

  const requestGuardedAction = useCallback(
    (action: PendingConfirmAction) => {
      if (action.type === 'topic' && action.topic === selectedTopic && !loadedTargetWordIds) {
        return;
      }
      if (action.type === 'prompt' && action.promptIdx === promptIdx % prompts.length) {
        return;
      }
      if (isDirty) {
        setPendingAction(action);
        requestAnimationFrame(() => {
          confirmBarRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
        });
        return;
      }
      executeAction(action);
    },
    [executeAction, isDirty, loadedTargetWordIds, promptIdx, prompts.length, selectedTopic],
  );

  const handleModeChange = (nextMode: StudioMode) => {
    if (nextMode === mode) return;
    playSwitch();
    if (nextMode !== 'speaking') {
      stopActiveMicAndTimer();
    }
    stopSpeech();
    setSpeakingTargetId(null);
    setPendingAction(null);
    setModeDirection(nextMode === 'speaking' ? 1 : -1);
    setMode(nextMode);
  };

  const handleSpeakText = (
    targetId: string,
    text: string,
    audioKey?: SpeechAudioKey,
  ) => {
    if (!speechSupported) return;
    if (isSpeaking && speakingTargetId === targetId) {
      stopSpeech();
      setSpeakingTargetId(null);
      return;
    }
    setSpeakingTargetId(targetId);
    speak(text, audioKey ? { audioKey } : undefined);
  };

  const handleSaveWriting = () => {
    if (!content.trim()) return;
    persistWritingEntry();
    playSparkle();
    showTimedNotice({
      tone: 'ok',
      message: '已保存',
    });
  };

  const resolvedSkillName = normalizeGeminiSkillName(
    state.settings.geminiSkillName,
  );

  const buildCurrentPromptText = () =>
    buildIeltsExaminerPrompt({
      topicLabel: `${topicMeta.label} (${topicMeta.enLabel})`,
      promptTitle: `${activePrompt.title} — ${activePrompt.question}`,
      angleHint: activePrompt.angleHint,
      targetWords,
      usedWords: matchAnalysis.usedWordIds,
      content,
      wordCount,
      skillName: state.settings.geminiSkillName,
    });

  const handleCopyPrompt = async () => {
    if (!content.trim()) {
      showTimedNotice({
        tone: 'warn',
        message: '請先輸入短文',
      });
      textareaRef.current?.focus();
      return;
    }

    const promptText = buildCurrentPromptText();
    const result = await handoffToGemini(promptText, {
      title: `IELTS 寫作批改：${activePrompt.title}`,
      preferShare: false,
    });
    if (result.copied || result.shared) {
      playTap();
      setCopyJustSucceeded(true);
      showTimedNotice(
        {
          tone: 'pine',
          message: result.opened
            ? '已複製批改 Prompt 並開啟 Gemini，批改完成後再貼回自動記分。'
            : '已複製批改 Prompt，請於 Gemini App 貼上批改後再貼回自動記分。',
        },
        4000,
      );
      if (copyBtnTimerRef.current !== null) {
        window.clearTimeout(copyBtnTimerRef.current);
      }
      copyBtnTimerRef.current = window.setTimeout(() => {
        setCopyJustSucceeded(false);
        copyBtnTimerRef.current = null;
      }, 2500);
    } else {
      showTimedNotice({
        tone: 'warn',
        message: '無法存取剪貼簿，請手動複製。',
      });
    }
  };

  const openManualPastePanel = useCallback(
    (notice?: StudioNotice) => {
      setPastePanelOpen(true);
      if (notice) {
        showTimedNotice(notice);
      }
      requestAnimationFrame(() => {
        pasteTextareaRef.current?.focus();
        pasteTextareaRef.current?.scrollIntoView?.({
          behavior: 'smooth',
          block: 'center',
        });
      });
    },
    [showTimedNotice],
  );

  const applyGeminiFeedback = useCallback(
    (rawFeedbackInput: string) => {
      const trimmedRaw = rawFeedbackInput.trim();
      if (!trimmedRaw) {
        showTimedNotice({
          tone: 'warn',
          message: '請先貼上 Gemini 評語內容。',
        });
        return;
      }

      if (isOutgoingExaminerPrompt(trimmedRaw)) {
        openManualPastePanel({
          tone: 'warn',
          message:
            '剪貼簿仍是剛複製的批改 Prompt，請先到 Gemini 貼上並複製考官回覆，再回來貼上。',
        });
        return;
      }

      setAiError(null);
      setAiFeedback(trimmedRaw);
      persistWritingEntry(trimmedRaw);
      setPasteDraft('');
      setPastePanelOpen(false);

      const parsed = parseGeminiFeedbackScores(trimmedRaw);
      if (parsed) {
        setReviewBurstKey((k) => k + 1);
        playComplete();
      } else {
        playSparkle();
      }
      showTimedNotice({
        tone: 'ok',
        message: parsed
          ? `已套用 Gemini 評語並記分（Overall ${formatBandScore(parsed.overall)}），已保存。`
          : '已保存 Gemini 評語。',
      });

      requestAnimationFrame(() => {
        aiFeedbackRef.current?.scrollIntoView?.({
          behavior: 'smooth',
          block: 'start',
        });
      });
    },
    [openManualPastePanel, persistWritingEntry, showTimedNotice],
  );

  const handlePasteGeminiFeedback = async () => {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.clipboard?.readText === 'function'
    ) {
      try {
        const clipText = await navigator.clipboard.readText();
        if (clipText && clipText.trim()) {
          applyGeminiFeedback(clipText);
          return;
        }
        openManualPastePanel({
          tone: 'warn',
          message: '剪貼簿為空，請直接於下方欄位貼上 Gemini 評語。',
        });
        return;
      } catch {
        // Clipboard read denied or unavailable (e.g. iOS Safari) -> fall through to manual paste box
      }
    }

    openManualPastePanel({
      tone: 'pine',
      message: '請於下方欄位貼上 Gemini 完整評語，再按「套用評語並記分」。',
    });
  };

  const handleByokReview = async () => {
    setAiError(null);
    const trimmedKey = state.settings.aiApiKeyLocalOnly.trim();
    if (!trimmedKey) {
      setAiError({
        message: '未設定本機 AI Key，可使用「複製 Prompt 去 Gemini 批改」或先設定 Key。',
        code: 'missing_key',
        missingKey: true,
      });
      return;
    }

    if (!content.trim()) {
      setAiError({ message: '請先輸入短文' });
      textareaRef.current?.focus();
      return;
    }

    setAiLoading(true);
    const promptText = buildCurrentPromptText();

    const result = await requestByokAiReview({
      provider: state.settings.aiProvider,
      apiKey: trimmedKey,
      model: state.settings.aiModel,
      customBaseUrl: state.settings.aiCustomBaseUrl,
      prompt: promptText,
    });

    setAiLoading(false);

    if (!result.ok) {
      setAiError({
        message: result.error,
        code: result.code,
        missingKey: result.code === 'missing_key' || result.code === 'invalid_key',
      });
      return;
    }

    setAiFeedback(result.feedback);
    persistWritingEntry(result.feedback);
    setReviewBurstKey((k) => k + 1);
    playComplete();
    showTimedNotice({
      tone: 'ok',
      message: '批改完成，已保存',
    });
    requestAnimationFrame(() => {
      aiFeedbackRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSaveSpeakingLog = () => {
    const nowIso = new Date().toISOString();
    const id = `w-spk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const usedIds = targetWords
      .filter((w) => spokenCueIds.includes(w.id))
      .map((w) => w.id);

    const practicedSec =
      recorder.status === 'recorded' || recorder.status === 'recording'
        ? recorder.elapsedSec
        : fallbackCompleted
          ? 60
          : Math.max(0, 60 - fallbackRemaining);

    const durationSummary =
      practicedSec > 0
        ? `練習時長 ${formatTimerClock(practicedSec)}（${practicedSec}s）`
        : '完成 1 分鐘開口練習';

    const usedSummary =
      usedIds.length > 0
        ? `，已開口運用 ${usedIds.length} / ${targetWords.length} 個目標詞`
        : '';

    const entry: WritingEntry = {
      id,
      date: formatLocalDate(),
      topic: selectedTopic,
      promptTitle: `${SPEAKING_TITLE_PREFIX}${activePrompt.title}`,
      targetWordIds: targetWords.map((w) => w.id),
      usedWordIds: usedIds,
      content: `【屋企 1 分鐘口說練習】題目：${activePrompt.title}（${durationSummary}${usedSummary}）。`,
      wordCount: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    saveWriting(entry);
    playSparkle();
    setFallbackRunning(false);
    setFallbackRemaining(60);
    setFallbackCompleted(false);
    if (recorder.status === 'recording' || recorder.status === 'recorded') {
      recorder.resetRecording();
    }
    setSpokenCueIds([]);
    clearSundayDraft(state.settings.profileId);
    setSpeakingSavedNotice('已記錄');
  };

  const handleCopyAiFeedback = () => {
    if (!aiFeedback) return;
    void copyTextSafely(aiFeedback).then((ok) => {
      if (ok) {
        playTap();
        setCopiedAiFeedback(true);
        if (copiedFeedbackTimerRef.current !== null) {
          window.clearTimeout(copiedFeedbackTimerRef.current);
        }
        copiedFeedbackTimerRef.current = window.setTimeout(() => {
          setCopiedAiFeedback(false);
          copiedFeedbackTimerRef.current = null;
        }, 2000);
      }
    });
  };

  const hasLocalAiKey = state.settings.aiApiKeyLocalOnly.trim().length > 0;
  const providerLabel = state.settings.aiProvider === 'gemini' ? 'Gemini' : 'OpenAI';
  const parsedFeedbackScores = useMemo(
    () => (aiFeedback ? parseGeminiFeedbackScores(aiFeedback) : null),
    [aiFeedback],
  );
  const renderedFeedbackContent = useMemo(
    () => (aiFeedback ? stripTrailingScoreBlock(aiFeedback) : ''),
    [aiFeedback],
  );

  // Shared top topic & prompt header inside both Writing Card and Speaking Top Card
  const promptHeaderContent = (
    <>
      {/* Compact Topic Selector & Low-Key Word Batch Swap */}
      <div className="flex flex-col gap-3 border-b border-hairline-subtle px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 sm:py-4">
        <div className="flex items-center gap-2.5 min-w-0 w-full sm:flex-1 sm:min-w-[15rem] sm:max-w-sm">
          <label htmlFor="sunday-topic-select" className="type-label shrink-0">
            主題
          </label>
          <div className="relative min-w-0 flex-1">
            <select
              id="sunday-topic-select"
              value={selectedTopic}
              onChange={(e) =>
                requestGuardedAction({
                  type: 'topic',
                  topic: e.target.value as TopicId,
                })
              }
              className="w-full min-h-11 appearance-none rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-default focus:border-pine-solid pl-3.5 pr-9 py-2 text-base text-ink-primary cursor-pointer"
            >
              {TOPIC_LIST.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.label} · {TOPIC_SHORT_EN_LABELS[topic.id]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-ink-tertiary"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Shuffle className="size-3.5" />}
            onClick={() => requestGuardedAction({ type: 'reroll' })}
          >
            換一組
          </Button>

          {wordBatch.isCustomLoaded ? (
            <Badge tone="pine" size="sm">
              原詞組
            </Badge>
          ) : wordBatch.totalBatches > 1 ? (
            <span className="font-sans text-xs font-medium text-ink-tertiary tabular-nums-data px-1">
              {wordBatch.batchIndex} / {wordBatch.totalBatches} 組
            </span>
          ) : null}

          {(wordBatch.isRerolled || wordBatch.isCustomLoaded) && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="size-3.5" />}
              onClick={() => requestGuardedAction({ type: 'reset_words' })}
            >
              重設
            </Button>
          )}
        </div>
      </div>

      {/* Inline Dirty-Draft Protection Bar */}
      <MotionCollapse open={Boolean(pendingAction)}>
        {displayedPendingAction && (
          <div className="px-4 pt-3.5 sm:px-6">
            <div
              ref={confirmBarRef}
              role={pendingAction ? 'alertdialog' : undefined}
              aria-label={pendingAction ? '草稿尚未保存確認' : undefined}
              className={[
                'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-[var(--radius-inner)] bg-status-warn-bg border border-status-warn-border px-4 py-3 text-sm text-status-warn-text',
                pendingAction ? '' : 'pointer-events-none',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="flex items-start gap-2 min-w-0 sm:flex-1">
                <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {displayedPendingAction.type === 'new_draft'
                    ? '草稿未保存，確定開新草稿？'
                    : '草稿未保存，確定切換？'}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPendingAction(null)}
                >
                  繼續編輯
                </Button>
                {content.trim() && displayedPendingAction.type !== 'new_draft' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      if (!pendingAction) return;
                      persistWritingEntry();
                      playSparkle();
                      executeAction(pendingAction);
                    }}
                  >
                    先保存
                  </Button>
                )}
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    if (!pendingAction) return;
                    executeAction(pendingAction);
                  }}
                >
                  捨棄
                </Button>
              </div>
            </div>
          </div>
        )}
      </MotionCollapse>

      {/* IELTS Prompt Band (Topic Badge + Title + 1/2/3 Switcher + Collapsible Angle Hint) */}
      <div className="border-b last:border-b-0 border-hairline-subtle bg-paper-canvas/45 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <Badge tone="pine" size="sm">
              {topicMeta.label}
            </Badge>
            <h2 className="type-section">{activePrompt.title}</h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 max-w-full min-w-0"
            role="group"
            aria-label="切換題目"
          >
            {prompts.map((p, idx) => {
              const selected = idx === promptIdx % prompts.length;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    requestGuardedAction({ type: 'prompt', promptIdx: idx })
                  }
                  aria-label={`題目 ${idx + 1}：${p.title}`}
                  aria-pressed={selected}
                  className={[
                    'min-h-11 min-w-11 pointer-fine:min-h-9 pointer-fine:min-w-9 rounded-[var(--radius-control)] border px-2.5 text-sm font-medium cursor-pointer ui-pressable font-sans tabular-nums-data',
                    selected
                      ? 'bg-pine-tint text-pine-ink border-pine-tint-border'
                      : 'bg-paper-surface text-ink-secondary border-hairline-default ui-hover-control',
                  ].join(' ')}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        <p
          lang="en"
          className="mt-2.5 type-body font-medium text-ink-primary max-w-[68ch]"
        >
          <InteractiveText
            text={activePrompt.question}
            sourceSentence={activePrompt.question}
          />
        </p>

        <div className="mt-1.5">
          <button
            type="button"
            aria-expanded={showAngleHint}
            onClick={() => setShowAngleHint((prev) => !prev)}
            className="inline-flex min-h-11 min-w-11 items-center gap-1 rounded-[var(--radius-control)] px-2 -ml-2 text-xs font-medium text-ink-tertiary ui-hover-surface cursor-pointer transition-colors duration-150 motion-reduce:transition-none"
          >
            <span>思路</span>
            <m.span
              aria-hidden="true"
              className="inline-flex items-center justify-center"
              animate={{ rotate: showAngleHint ? 180 : 0 }}
              transition={reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY}
            >
              <ChevronDown className="size-3.5" />
            </m.span>
          </button>
          <MotionCollapse open={showAngleHint}>
            <div className="pt-1">
              <p className="rounded-[var(--radius-inner)] bg-paper-recessed/70 px-3.5 py-2.5 text-sm leading-relaxed text-ink-secondary max-w-[68ch]">
                <InteractiveText
                  text={activePrompt.angleHint}
                  sourceSentence={activePrompt.angleHint}
                />
              </p>
            </div>
          </MotionCollapse>
        </div>
      </div>
    </>
  );

  const wordsRemaining = Math.max(0, WRITING_WORD_GOAL - wordCount);

  const writingWorkspace = (
    /* Desktop Two-Pane Writing Studio (7/12 Paper Editor + 5/12 AI Examiner Rail) */
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Main Column: Warm Paper Writing Studio Card */}
      <Card
        as="section"
        elevation="raised"
        padding="none"
        className="lg:col-span-7 overflow-hidden"
      >
        {promptHeaderContent}

        {/* 5 Live Inflection Target Word Capsules */}
        <div className="border-b border-hairline-subtle px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="type-label">目標詞彙</span>
            <span
              className={[
                'font-sans text-xs font-medium tabular-nums-data',
                matchAnalysis.usedWordIds.length >= targetWords.length &&
                targetWords.length > 0
                  ? 'text-status-ok-text'
                  : 'text-ink-tertiary',
              ].join(' ')}
            >
              已用 {matchAnalysis.usedWordIds.length} / {targetWords.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {targetWords.map((entry) => (
              <TargetWordChip
                key={entry.id}
                entry={entry}
                isUsed={usedWordSet.has(entry.id)}
                isExpanded={expandedChipId === entry.id}
                isRecent={recentSet.has(entry.id)}
                celebrateSeq={hitCelebrateSeq[entry.id] ?? 0}
                buttonRef={(el) => {
                  chipButtonRefs.current[entry.id] = el;
                }}
                onToggle={() =>
                  setExpandedChipId((prev) => (prev === entry.id ? null : entry.id))
                }
              />
            ))}
          </div>

          {/* Expanded Chip Detail inline right below chips (BEFORE textarea) */}
          <MotionCollapse open={Boolean(expandedWord)}>
            {displayedExpandedWord && (
              <div className="pt-3">
                <div
                  ref={expandedWordRef}
                  aria-label={
                    expandedWord
                      ? `${displayedExpandedWord.word} 詞彙詳情`
                      : undefined
                  }
                  className={[
                    'rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-default p-4 sm:p-5',
                    expandedWord ? '' : 'pointer-events-none',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <m.div
                    key={displayedExpandedWord.id}
                    initial={IS_TEST_ENV ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={
                      reducedMotion
                        ? TRANSITION_REDUCED
                        : { duration: 0.14, ease: EASE_OUT_EXPO }
                    }
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                          <span
                            lang="en"
                            className="type-ledger-word text-xl text-ink-primary break-words"
                          >
                            {displayedExpandedWord.word}
                          </span>
                          <span className="font-ipa text-xs text-ink-tertiary">
                            {displayedExpandedWord.ipa}
                          </span>
                          <Badge tone="neutral" size="sm">
                            {POS_LABELS[displayedExpandedWord.pos]}
                          </Badge>
                          <Badge tone="pine" size="sm">
                            Band {displayedExpandedWord.band}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
                        <Button
                          variant={
                            isSpeaking &&
                            speakingTargetId === `chip:${displayedExpandedWord.id}`
                              ? 'pine'
                              : 'secondary'
                          }
                          size="sm"
                          disabled={!speechSupported}
                          leftIcon={
                            isSpeaking &&
                            speakingTargetId === `chip:${displayedExpandedWord.id}` ? (
                              <AudioWaveform active bars={3} className="h-3.5" />
                            ) : (
                              <Volume2 className="size-4" />
                            )
                          }
                          aria-label={
                            isSpeaking &&
                            speakingTargetId === `chip:${displayedExpandedWord.id}`
                              ? `停止朗讀 ${displayedExpandedWord.word}`
                              : `朗讀 ${displayedExpandedWord.word}`
                          }
                          onClick={() =>
                            handleSpeakText(
                              `chip:${displayedExpandedWord.id}`,
                              displayedExpandedWord.word,
                              { wordId: displayedExpandedWord.id, kind: 'word' },
                            )
                          }
                        >
                          {isSpeaking &&
                          speakingTargetId === `chip:${displayedExpandedWord.id}`
                            ? '播放中'
                            : '朗讀'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="關閉詞彙詳情"
                          onClick={() => setExpandedChipId(null)}
                        >
                          <X className="size-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>

                    <p className="mt-2 type-body text-ink-primary">
                      {displayedExpandedWord.zhMeaning}
                    </p>

                    <p
                      lang="en"
                      className="mt-2.5 border-l-2 border-pine-tint-border pl-3 text-sm leading-relaxed text-ink-secondary max-w-[65ch]"
                    >
                      <InteractiveText
                        text={displayedExpandedWord.exampleSentence}
                        sourceWordId={displayedExpandedWord.id}
                      />
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {displayedExpandedWord.collocations.map((col, idx) => {
                        const colId = `col:${displayedExpandedWord.id}:${idx}`;
                        const colActive = isSpeaking && speakingTargetId === colId;
                        return (
                          <div
                            key={col}
                            className={[
                              'inline-flex min-h-11 max-w-full min-w-0 pointer-fine:min-h-9 items-center gap-1 rounded-full border pl-1 pr-3 py-0.5 text-sm text-left',
                              colActive
                                ? 'bg-pine-tint text-pine-ink border-pine-tint-border'
                                : 'bg-paper-surface text-ink-secondary border-hairline-default',
                            ].join(' ')}
                          >
                            <button
                              type="button"
                              disabled={!speechSupported}
                              aria-label={`朗讀搭配 ${col}`}
                              onClick={() => handleSpeakText(colId, col)}
                              className={[
                                'inline-flex size-9 pointer-fine:size-7 shrink-0 items-center justify-center rounded-full cursor-pointer ui-pressable disabled:opacity-40 disabled:cursor-not-allowed',
                                colActive
                                  ? 'text-pine-ink'
                                  : 'text-ink-tertiary ui-hover-control',
                              ].join(' ')}
                            >
                              {colActive ? (
                                <AudioWaveform
                                  active
                                  bars={3}
                                  className="h-3.5 shrink-0"
                                />
                              ) : (
                                <Volume2
                                  className="size-3.5 shrink-0 opacity-75"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                            <span
                              lang="en"
                              className="min-w-0 whitespace-normal break-words leading-snug"
                            >
                              <InteractiveText
                                text={col}
                                sourceWordId={displayedExpandedWord.id}
                              />
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-hairline-subtle pt-2.5">
                      <p className="font-ipa type-caption break-words">
                        {displayedExpandedWord.acceptedForms.join(' / ')}
                      </p>
                      {!speechSupported && (
                        <span className="type-caption">不支援語音</span>
                      )}
                    </div>
                  </m.div>
                </div>
              </div>
            )}
          </MotionCollapse>
        </div>

        {/* Distraction-Free 80-Word Essay Paper */}
        <div ref={editorSectionRef} className="scroll-mt-24 px-4 pt-4 pb-3 sm:px-6 sm:pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label htmlFor="sunday-essay-textarea" className="type-label">
              短文
            </label>
            <span className="type-caption">
              {isDirty
                ? '草稿自動暫存中'
                : activeEntryId
                  ? '已同步至紀錄'
                  : '單段聚焦論述'}
            </span>
          </div>

          <textarea
            ref={textareaRef}
            id="sunday-essay-textarea"
            name="sundayEssay"
            data-editor-focused="true"
            autoComplete="off"
            rows={9}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setStudioNotice(null);
              setPendingAction(null);
            }}
            placeholder="用以上 5 個詞寫約 80 字段落…"
            className="w-full min-h-[240px] sm:min-h-[280px] resize-none sm:resize-y rounded-[var(--radius-inner)] bg-paper-canvas/60 border border-hairline-default focus:border-pine-solid p-4 sm:p-5 text-base leading-[1.8] text-ink-primary"
          />
        </div>

        {/* Integrated Word-Count Progress & Single Primary Save Action */}
        <div className="border-t border-hairline-subtle bg-paper-canvas/40 px-4 py-3.5 sm:px-6 sm:py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                data-word-goal-ring-wrap="true"
                className="relative inline-flex items-center justify-center shrink-0"
              >
                <ProgressRing
                  size={32}
                  strokeWidth={3}
                  progress={Math.min(1, wordCount / WRITING_WORD_GOAL)}
                  tone={wordCount >= WRITING_WORD_GOAL ? 'ok' : 'pine'}
                  ariaLabel={`寫作字數目標進度 ${Math.min(wordCount, WRITING_WORD_GOAL)} / ${WRITING_WORD_GOAL} 字`}
                >
                  {wordCount >= WRITING_WORD_GOAL ? (
                    <m.span
                      initial={
                        IS_TEST_ENV || reducedMotion
                          ? false
                          : { opacity: 0, scale: 0.78 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      transition={
                        reducedMotion ? TRANSITION_REDUCED : SPRING_DELIGHT
                      }
                      className="inline-flex items-center justify-center text-status-ok-text"
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                    </m.span>
                  ) : null}
                </ProgressRing>
                <SparkleBurst burstKey={wordGoalBurstKey} tone="gold" size={44} />
              </span>
              <span className="font-sans text-sm font-medium text-ink-secondary tabular-nums-data">
                {wordCount} / {WRITING_WORD_GOAL} 字
              </span>
            </div>
            <span
              className={[
                'font-sans text-xs font-medium tabular-nums-data',
                wordCount >= WRITING_WORD_GOAL
                  ? 'text-status-ok-text'
                  : 'text-ink-tertiary',
              ].join(' ')}
            >
              {wordCount >= WRITING_WORD_GOAL
                ? '已達 80 字目標'
                : `尚差 ${wordsRemaining} 字`}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
            <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2.5">
              {(content.trim() || activeEntryId) ? (
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => requestGuardedAction({ type: 'new_draft' })}
                >
                  新草稿
                </Button>
              ) : (
                <span className="type-caption">離開分頁會自動暫存本機草稿</span>
              )}
              {!isDirty && activeEntryId && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-status-ok-text">
                  <Check className="size-3.5 shrink-0" aria-hidden="true" />
                  已保存至紀錄
                </span>
              )}
            </div>

            <Button
              variant="primary"
              size="md"
              disabled={!content.trim()}
              onClick={handleSaveWriting}
            >
              保存
            </Button>
          </div>
        </div>
      </Card>

      {/* Right Examiner Rail: AI Examiner Review Desk */}
      <aside
        aria-label="AI 考官批改室"
        className="lg:col-span-5 lg:sticky lg:top-20"
      >
        <ExaminerReviewPanel
          resolvedSkillName={resolvedSkillName}
          hasLocalAiKey={hasLocalAiKey}
          providerLabel={providerLabel}
          aiModel={state.settings.aiModel}
          aiCustomBaseUrl={state.settings.aiCustomBaseUrl}
          wordCount={wordCount}
          wordGoal={WRITING_WORD_GOAL}
          usedWordCount={matchAnalysis.usedWordIds.length}
          targetWordCount={targetWords.length}
          copyJustSucceeded={copyJustSucceeded}
          pastePanelOpen={pastePanelOpen}
          pasteDraft={pasteDraft}
          pasteTextareaRef={pasteTextareaRef}
          studioNotice={studioNotice}
          aiLoading={aiLoading}
          aiError={aiError}
          aiFeedback={aiFeedback}
          parsedFeedbackScores={parsedFeedbackScores}
          reviewBurstKey={reviewBurstKey}
          renderedFeedbackContent={renderedFeedbackContent}
          copiedAiFeedback={copiedAiFeedback}
          aiFeedbackRef={aiFeedbackRef}
          onOpenSyncModal={onOpenSyncModal}
          onCopyPrompt={() => void handleCopyPrompt()}
          onPasteGeminiFeedback={() => void handlePasteGeminiFeedback()}
          onTogglePastePanel={() => {
            if (pastePanelOpen) {
              setPastePanelOpen(false);
            } else {
              openManualPastePanel();
            }
          }}
          onPasteDraftChange={setPasteDraft}
          onApplyGeminiFeedback={applyGeminiFeedback}
          onByokReview={() => void handleByokReview()}
          onCopyAiFeedback={handleCopyAiFeedback}
        />
      </aside>
    </div>
  );

  const speakingWorkspace = (
    /* Centered 1-Minute Speaking Studio Flow */
    <div className="mx-auto max-w-3xl space-y-5">
      <Card as="section" elevation="raised" padding="none" className="overflow-hidden">
        {promptHeaderContent}
      </Card>

      <SpeakingPracticeSection
        topic={selectedTopic}
        topicLabel={`${topicMeta.label} (${topicMeta.enLabel})`}
        promptTitle={activePrompt.title}
        promptQuestion={activePrompt.question}
        geminiSkillName={state.settings.geminiSkillName}
        userNotes={content.trim() || undefined}
        accent={state.settings.accent}
        speechRate={state.settings.speechRate}
        targetWords={targetWords}
        spokenCueIds={spokenCueIds}
        onToggleCueWord={(wordId) => {
          setSpeakingSavedNotice(null);
          setSpokenCueIds((prev) =>
            prev.includes(wordId)
              ? prev.filter((id) => id !== wordId)
              : [...prev, wordId],
          );
        }}
        recorder={recorder}
        fallbackRunning={fallbackRunning}
        fallbackRemaining={fallbackRemaining}
        fallbackCompleted={fallbackCompleted}
        dismissedRecorderError={dismissedRecorderError}
        onStartRecording={() => {
          setDismissedRecorderError(false);
          setFallbackRunning(false);
          setFallbackRemaining(60);
          setFallbackCompleted(false);
          setSpeakingSavedNotice(null);
          void recorder.startRecording();
        }}
        onStopRecording={recorder.stopRecording}
        onResetRecording={() => {
          setSpeakingSavedNotice(null);
          recorder.resetRecording();
        }}
        onToggleFallbackTimer={() => {
          setSpeakingSavedNotice(null);
          if (fallbackRunning) {
            setFallbackRunning(false);
          } else {
            setDismissedRecorderError(true);
            setFallbackCompleted(false);
            if (fallbackRemaining === 0) setFallbackRemaining(60);
            setFallbackRunning(true);
          }
        }}
        onResetFallbackTimer={() => {
          setFallbackRemaining(60);
          setFallbackCompleted(false);
          setSpeakingSavedNotice(null);
        }}
        onSaveSpeakingLog={handleSaveSpeakingLog}
        speakingSavedNotice={speakingSavedNotice}
        onClearSpeakingSavedNotice={() => setSpeakingSavedNotice(null)}
      />
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10 sm:pb-6">
      {/* Single-Row Top Header + Capsule Mode Switcher */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="type-title">週日產出</h1>
        </div>

        <Tabs
          items={STUDIO_MODE_TABS}
          value={mode}
          onChange={handleModeChange}
          ariaLabel="選擇練習模式"
          variant="segmented"
          fullWidth
          className="w-full sm:w-auto sm:min-w-[17rem]"
        />
      </header>

      <div className="relative overflow-x-clip">
        {IS_TEST_ENV ? (
          mode === 'writing' ? writingWorkspace : speakingWorkspace
        ) : (
          <AnimatePresence
            mode="popLayout"
            initial={false}
            custom={modeDirection}
          >
            <StudioModePane key={mode} direction={modeDirection}>
              {mode === 'writing' ? writingWorkspace : speakingWorkspace}
            </StudioModePane>
          </AnimatePresence>
        )}
      </div>

      {/* Saved Output History Library */}
      <SundayHistoryList
        writings={state.writings}
        confirmDeleteId={confirmDeleteId}
        onRequestDelete={setConfirmDeleteId}
        onConfirmDelete={(id) => {
          deleteWriting(id);
          setConfirmDeleteId(null);
          if (activeEntryId === id) {
            setActiveEntryId(null);
            setActiveCreatedAt(null);
            setSavedBaseline('');
          }
        }}
        onLoadEntry={(entry) => requestGuardedAction({ type: 'load_entry', entry })}
      />
    </div>
  );
}
