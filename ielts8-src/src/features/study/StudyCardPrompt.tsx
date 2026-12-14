import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  BoxLevel,
  GradeRating,
  VocabEntry,
  WordProgress,
} from '../../types/ielts';
import type { SpeechAudioKey, UseSpeechReturn } from '../../hooks/useSpeech';
import { TOPIC_META, isHarvestedVocabEntry } from '../../data/vocab';
import {
  buildStudyWrongExplainPrompt,
  handoffToGemini,
} from '../../lib/geminiHandoff';
import {
  AnimatePresence,
  AudioWaveform,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  MotionCollapse,
  MotionPop,
  SPRING_DELIGHT,
  SPRING_SNAPPY,
  SparkleBurst,
  TRANSITION_REDUCED,
  animate,
  getViewSwapVariants,
  m,
  useIsPresent,
  useReducedMotion,
  type Variants,
  type ViewDirection,
} from '../../lib/motion';
import {
  playCorrect,
  playSparkle,
  playSwitch,
  playTap,
  playWrong,
} from '../../lib/soundFx';
import { gradeWord, type CardStage } from '../../lib/srs';
import {
  buildGuidedMask,
  buildSpellingDiff,
  evaluateClozeAnswer,
  type ClozeEvaluation,
} from '../../lib/textMatch';
import {
  Badge,
  Button,
  Card,
  POS_LABELS,
  type BadgeTone,
} from '../../components/ui';
import { InteractiveText, useWordLookup } from '../../components/vocab';
import { ClozeSentenceText, type ClozeBlankState } from './ClozeSentenceText';

export interface StudySessionCard {
  entry: VocabEntry;
  progress?: WordProgress;
  stage: CardStage;
  isNew: boolean;
  isDue: boolean;
  overdueDays: number;
  attemptKey: number;
  requeuedThisSession: boolean;
}

export interface StudyCardPromptProps {
  item: StudySessionCard;
  isStarred: boolean;
  onToggleStar: (wordId: string) => void;
  speech: UseSpeechReturn;
  geminiSkillName?: string;
  onGrade: (rating: GradeRating, objectiveCorrect: boolean) => void;
  onDraftChange?: (hasDraft: boolean) => void;
}

type SpeakTarget = 'word' | 'example' | 'cloze' | null;

const STAGE_LABELS: Record<CardStage, string> = {
  learn_mcq: '學習',
  cloze_guided: '填空',
  cloze_audio_type: '聽寫',
};

const CLOZE_INPUT_CLASS =
  'w-full min-h-12 scroll-mt-24 rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-default px-4 py-3 font-sans text-base text-ink-primary transition-[border-color,background-color] duration-150 ease-[var(--ease-out)] motion-reduce:transition-none focus:bg-paper-surface focus:border-pine-solid';

function deterministicShuffle(values: readonly string[], seedStr: string): string[] {
  const arr = [...values];
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const j = (seed >>> 0) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function previewIntervalLabel(
  progress: WordProgress | undefined,
  rating: GradeRating,
  requeuedThisSession: boolean
): string {
  const currentBox: BoxLevel = progress?.box ?? 0;

  if (rating === 'again') {
    if (!requeuedThisSession) {
      return '今輪';
    }
    if (currentBox <= 1) {
      return 'Box 1';
    }
  }

  if (rating === 'hard') {
    if (currentBox === 0) {
      return '明日';
    }
    if (requeuedThisSession && currentBox === 1) {
      return '1 日';
    }
  }

  const now = new Date();
  const simulated = gradeWord(progress, rating, now);
  const diffDays = Math.max(
    0,
    Math.round((Date.parse(simulated.nextReviewAt) - now.getTime()) / 86_400_000)
  );
  if (rating === 'good' && currentBox === 0) {
    return '1 日';
  }
  if (diffDays === 0) return '今日';
  if (simulated.box >= 5 && diffDays >= 21) return `${diffDays} 日 · 熟字`;
  return `${diffDays} 日`;
}

function formatWordFamily(entry: VocabEntry): Array<{ label: string; value: string }> {
  const parts: Array<{ label: string; value: string }> = [];
  if (entry.wordFamily.noun) parts.push({ label: '名詞', value: entry.wordFamily.noun });
  if (entry.wordFamily.verb) parts.push({ label: '動詞', value: entry.wordFamily.verb });
  if (entry.wordFamily.adj) parts.push({ label: '形容詞', value: entry.wordFamily.adj });
  if (entry.wordFamily.adv) parts.push({ label: '副詞', value: entry.wordFamily.adv });
  return parts;
}

function isFinePointer(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(pointer: fine)').matches)
  );
}

function AudioSpeakerIcon({ active }: { active: boolean }) {
  return (
    <span className="relative inline-flex size-4 items-center justify-center shrink-0">
      {active && (
        <span
          className="pointer-events-none absolute -inset-1 rounded-full border border-current/55 ui-audio-ripple motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
      {active ? (
        <AudioWaveform active bars={3} className="h-3.5" />
      ) : (
        <Volume2 className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      )}
    </span>
  );
}

interface PhaseSwapSlotProps {
  direction: ViewDirection;
  variants: Variants;
  children: ReactNode;
}

const PhaseSwapSlot = forwardRef<HTMLDivElement, PhaseSwapSlotProps>(
  function PhaseSwapSlot({ direction, variants, children }, ref) {
    const isPresent = useIsPresent();
    return (
      <m.div
        ref={ref}
        custom={direction}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        aria-hidden={!isPresent || undefined}
        className={isPresent ? 'w-full' : 'w-full pointer-events-none select-none'}
      >
        {children}
      </m.div>
    );
  }
);

interface McqOptionButtonProps {
  option: string;
  index: number;
  showAnswerPanel: boolean;
  isCorrectOption: boolean;
  isSelectedOption: boolean;
  reducedMotion: boolean;
  onSelect: (option: string) => void;
}

function McqOptionButton({
  option,
  index,
  showAnswerPanel,
  isCorrectOption,
  isSelectedOption,
  reducedMotion,
  onSelect,
}: McqOptionButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const isCorrectRevealed = showAnswerPanel && isCorrectOption;
  const isCorrectSelected = isCorrectRevealed && isSelectedOption;
  const isWrongSelected = showAnswerPanel && isSelectedOption && !isCorrectOption;
  const isUnpickedDistractor = showAnswerPanel && !isCorrectOption && !isSelectedOption;

  useEffect(() => {
    if (!isCorrectSelected || IS_TEST_ENV || reducedMotion || !buttonRef.current) {
      return;
    }
    const target = buttonRef.current;
    let cancelled = false;
    let settleControls: { stop: () => void } | null = null;
    const riseControls = animate(
      target,
      { scale: 1.02 },
      { duration: 0.075, ease: EASE_OUT_EXPO }
    );
    void riseControls.finished.then(() => {
      if (cancelled) return;
      settleControls = animate(target, { scale: 1 }, SPRING_DELIGHT);
    });

    return () => {
      cancelled = true;
      riseControls.stop();
      settleControls?.stop();
    };
  }, [isCorrectSelected, reducedMotion]);

  const optionStateClass = !showAnswerPanel
    ? 'border-hairline-default bg-paper-surface text-ink-primary shadow-[var(--shadow-card)] dark:shadow-none cursor-pointer ui-pressable ui-hover-control'
    : isCorrectRevealed
      ? 'border-status-ok-border bg-status-ok-bg text-status-ok-text cursor-default transition-[opacity,background-color,border-color,color] duration-150 ease-[var(--ease-out)]'
      : isWrongSelected
        ? 'border-status-err-border bg-status-err-bg text-status-err-text cursor-default transition-[opacity,background-color,border-color,color] duration-150 ease-[var(--ease-out)] ui-wrong-shake motion-reduce:animate-none'
        : 'border-hairline-subtle bg-paper-recessed/50 text-ink-secondary opacity-45 cursor-default transition-[opacity,background-color,border-color,color] duration-150 ease-[var(--ease-out)]';

  const keycapClass = !showAnswerPanel
    ? 'border-hairline-default bg-paper-recessed text-ink-secondary'
    : isCorrectRevealed
      ? 'border-status-ok-border bg-paper-surface text-status-ok-text'
      : isWrongSelected
        ? 'border-status-err-border bg-paper-surface text-status-err-text'
        : 'border-hairline-subtle bg-paper-surface text-ink-tertiary';

  const mcqStateAttr = !showAnswerPanel
    ? 'idle'
    : isCorrectRevealed
      ? 'correct'
      : isWrongSelected
        ? 'wrong'
        : 'muted';

  return (
    <button
      ref={buttonRef}
      type="button"
      lang="en"
      disabled={showAnswerPanel}
      data-mcq-state={mcqStateAttr}
      onClick={() => onSelect(option)}
      className={[
        'flex min-h-[52px] items-center gap-3 rounded-[var(--radius-inner)] border px-4 py-3 text-left text-base font-medium motion-reduce:transition-none',
        optionStateClass,
      ].join(' ')}
    >
      <span
        className={[
          'inline-flex size-7 shrink-0 items-center justify-center rounded-[8px] border font-ipa text-xs font-medium tabular-nums-data',
          keycapClass,
        ].join(' ')}
      >
        {index + 1}
      </span>
      <span className="min-w-0 flex-1 break-words">{option}</span>
      {isCorrectRevealed && (
        <m.span
          initial={
            IS_TEST_ENV
              ? false
              : reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.9 }
          }
          animate={{ opacity: 1, scale: 1 }}
          transition={
            reducedMotion
              ? TRANSITION_REDUCED
              : isCorrectSelected
                ? SPRING_DELIGHT
                : SPRING_SNAPPY
          }
          className="relative inline-flex shrink-0 items-center justify-center"
        >
          {isCorrectSelected && (
            <SparkleBurst burstKey={`mcq-${option}`} tone="pine" size={28} />
          )}
          <CheckCircle2
            className="size-4 shrink-0 text-status-ok-text"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </m.span>
      )}
      {isWrongSelected && (
        <m.span
          initial={IS_TEST_ENV ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={
            reducedMotion
              ? TRANSITION_REDUCED
              : { duration: 0.15, ease: EASE_OUT_EXPO }
          }
          className="inline-flex shrink-0"
        >
          <XCircle
            className="size-4 shrink-0 text-status-err-text"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </m.span>
      )}
      {isUnpickedDistractor && <span className="sr-only">未選干擾項</span>}
    </button>
  );
}

export function StudyCardPrompt({
  item,
  isStarred,
  onToggleStar,
  speech,
  geminiSkillName,
  onGrade,
  onDraftChange,
}: StudyCardPromptProps) {
  const { entry, progress, stage, isNew, requeuedThisSession, attemptKey } = item;
  const currentBox: BoxLevel = progress?.box ?? 0;
  const isPresent = useIsPresent();
  const isPresentRef = useRef(isPresent);
  isPresentRef.current = isPresent;
  const reducedMotion = useReducedMotion();
  const wordLookup = useWordLookup();
  const closeLookup = wordLookup?.closeLookup;

  const [learnPhase, setLearnPhase] = useState<'learn' | 'mcq'>('learn');
  const [learnPhaseDir, setLearnPhaseDir] = useState<ViewDirection>(1);
  const [selectedMcq, setSelectedMcq] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [revealedLetters, setRevealedLetters] = useState(1);
  const [showAudioZhHint, setShowAudioZhHint] = useState(false);
  const [clozeEval, setClozeEval] = useState<ClozeEvaluation | null>(null);
  const [revealedByGiveUp, setRevealedByGiveUp] = useState(false);
  const [speakingTarget, setSpeakingTarget] = useState<SpeakTarget>(null);
  const [showMobileLearnParaphrases, setShowMobileLearnParaphrases] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [starBurstKey, setStarBurstKey] = useState(0);
  const [answerBurstKey, setAnswerBurstKey] = useState(0);
  const [geminiStatus, setGeminiStatus] = useState<'idle' | 'copying' | 'copied' | 'failed'>('idle');
  const [geminiStatusMessage, setGeminiStatusMessage] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const statusRef = useRef<HTMLDivElement | null>(null);
  const starIconRef = useRef<HTMLSpanElement | null>(null);
  const prevStarStateRef = useRef<{ wordId: string; starred: boolean }>({
    wordId: entry.id,
    starred: isStarred,
  });
  const lastInputEnterEventRef = useRef<KeyboardEvent | null>(null);
  const didMountPhaseRef = useRef(false);
  const mountedRef = useRef(true);
  const { stop: stopSpeech } = speech;

  const handleSafeGrade = useCallback(
    (rating: GradeRating, objectiveCorrect: boolean) => {
      if (!isPresentRef.current) return;
      if (rating === 'good') {
        playSparkle();
      } else {
        playTap();
      }
      onGrade(rating, objectiveCorrect);
    },
    [onGrade]
  );

  const handleToggleStarClick = useCallback(() => {
    if (!isPresentRef.current) return;
    if (!isStarred) {
      playSparkle();
      setStarBurstKey((prev) => prev + 1);
    } else {
      playTap();
    }
    onToggleStar(entry.id);
  }, [entry.id, isStarred, onToggleStar]);

  // Delight bounce strictly on starring (false -> true on same word); unstarring settles cleanly with no bounce
  useEffect(() => {
    const prev = prevStarStateRef.current;
    prevStarStateRef.current = { wordId: entry.id, starred: isStarred };

    if (prev.wordId !== entry.id || IS_TEST_ENV || !starIconRef.current) {
      return;
    }

    const iconEl = starIconRef.current;
    if (!prev.starred && isStarred) {
      if (reducedMotion) return;
      let cancelled = false;
      let settleControls: { stop: () => void } | null = null;
      const riseControls = animate(
        iconEl,
        { scale: 1.24 },
        { duration: 0.085, ease: EASE_OUT_EXPO }
      );
      void riseControls.finished.then(() => {
        if (cancelled) return;
        settleControls = animate(iconEl, { scale: 1 }, SPRING_DELIGHT);
      });
      return () => {
        cancelled = true;
        riseControls.stop();
        settleControls?.stop();
      };
    }

    if (prev.starred && !isStarred) {
      const resetControls = animate(
        iconEl,
        { scale: 1 },
        { duration: 0.14, ease: EASE_OUT_EXPO }
      );
      return () => {
        resetControls.stop();
      };
    }
  }, [entry.id, isStarred, reducedMotion]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const showAnswerPanel =
    stage === 'learn_mcq'
      ? learnPhase === 'mcq' && selectedMcq !== null
      : clozeEval !== null || revealedByGiveUp;

  const resolvedClozeSentence = useMemo(
    () => entry.clozeSentence.replace('______', entry.clozeAnswer),
    [entry.clozeSentence, entry.clozeAnswer]
  );

  const antiSpoilerDisabledTokens = useMemo(
    () => [entry.word, entry.clozeAnswer, ...entry.acceptedForms],
    [entry.acceptedForms, entry.clozeAnswer, entry.word]
  );

  const mcqOptions = useMemo(
    () =>
      deterministicShuffle(
        [entry.clozeAnswer, ...entry.distractors],
        `${entry.id}:${attemptKey}`
      ),
    [entry.clozeAnswer, entry.distractors, entry.id, attemptKey]
  );

  const cleanAnswerLetterCount = entry.clozeAnswer.replace(/[^a-z0-9]/gi, '').length;
  const usedHeavyHints =
    stage === 'cloze_guided' &&
    cleanAnswerLetterCount > 2 &&
    revealedLetters > 1 &&
    revealedLetters / cleanAnswerLetterCount >= 0.5;

  // Clear per-button speaking indicator once speech ends
  useEffect(() => {
    if (!speech.isSpeaking) {
      setSpeakingTarget(null);
    }
  }, [speech.isSpeaking]);

  // Report unsaved typing draft to StudySession for guarded exit
  useEffect(() => {
    onDraftChange?.(!showAnswerPanel && typedAnswer.trim().length > 0);
  }, [onDraftChange, showAnswerPanel, typedAnswer]);

  // Reset collapsible reference drawer, transient sparkle triggers & stale lookup popover on card change
  const cardKey = `${entry.id}:${attemptKey}`;
  const prevCardKeyRef = useRef(cardKey);
  useEffect(() => {
    setShowDetails(false);
    setStarBurstKey(0);
    setAnswerBurstKey(0);
    if (prevCardKeyRef.current !== cardKey) {
      prevCardKeyRef.current = cardKey;
      closeLookup?.();
    }
  }, [cardKey, closeLookup]);

  const switchLearnPhase = useCallback(
    (nextPhase: 'learn' | 'mcq') => {
      if (!isPresentRef.current) return;
      stopSpeech();
      closeLookup?.();
      setSpeakingTarget(null);
      playSwitch();
      setLearnPhaseDir(nextPhase === 'mcq' ? 1 : -1);
      setLearnPhase(nextPhase);
    },
    [closeLookup, stopSpeech]
  );

  // Reset scroll to top on Learn <-> MCQ phase switch
  useEffect(() => {
    if (!didMountPhaseRef.current) {
      didMountPhaseRef.current = true;
      return;
    }
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [learnPhase]);

  // Desktop-only autofocus on typing prompts (never force keyboard open on coarse mobile screens)
  useEffect(() => {
    if (
      (stage === 'cloze_guided' || stage === 'cloze_audio_type') &&
      !showAnswerPanel &&
      isFinePointer()
    ) {
      inputRef.current?.focus();
    }
  }, [stage, showAnswerPanel]);

  // Move focus cleanly onto answer status banner on Cloze submission / reveal
  useEffect(() => {
    if (showAnswerPanel && stage !== 'learn_mcq') {
      statusRef.current?.focus({ preventScroll: true });
    }
  }, [showAnswerPanel, stage]);

  const speakForTarget = useCallback(
    (target: Exclude<SpeakTarget, null>, text: string, override?: { rate?: 1 | 0.85 }) => {
      setSpeakingTarget(target);
      const audioKey: SpeechAudioKey | undefined =
        target === 'word'
          ? { wordId: entry.id, kind: 'word' }
          : target === 'example'
            ? { wordId: entry.id, kind: 'example' }
            : text.trim() === entry.exampleSentence.trim()
              ? { wordId: entry.id, kind: 'example' }
              : undefined;

      speech.speak(text, audioKey ? { ...override, audioKey } : override);
    },
    [entry.exampleSentence, entry.id, speech]
  );

  const refocusInputOnDesktop = useCallback(() => {
    if (!isFinePointer()) return;
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, []);

  const wasObjectiveCorrect: boolean = useMemo(() => {
    if (stage === 'learn_mcq') {
      return selectedMcq === entry.clozeAnswer;
    }
    if (revealedByGiveUp || !clozeEval) return false;
    return clozeEval.isUnderstood;
  }, [stage, selectedMcq, entry.clozeAnswer, revealedByGiveUp, clozeEval]);

  const isWrongAnswerRevealed = showAnswerPanel && !wasObjectiveCorrect;

  const submittedUserAnswer = useMemo(() => {
    if (stage === 'learn_mcq') {
      return selectedMcq ?? undefined;
    }
    const trimmed = typedAnswer.trim();
    return trimmed || undefined;
  }, [selectedMcq, stage, typedAnswer]);

  const handleAskGeminiWrong = useCallback(async () => {
    if (!isWrongAnswerRevealed || geminiStatus === 'copying') return;
    setGeminiStatus('copying');
    const prompt = buildStudyWrongExplainPrompt({
      skillName: geminiSkillName,
      word: entry.word,
      pos: entry.pos,
      band: entry.band,
      zhMeaning: entry.zhMeaning,
      upgradeFrom: entry.upgradeFrom,
      collocations: entry.collocations,
      exampleSentence: entry.exampleSentence,
      clozeSentence: entry.clozeSentence,
      userAnswer: submittedUserAnswer,
      questionMode: stage,
    });

    const result = await handoffToGemini(prompt, {
      title: `IELTS8 錯題解析：${entry.word}`,
    });

    if (!mountedRef.current) return;

    if (result.shared) {
      setGeminiStatus('copied');
      setGeminiStatusMessage('已開啟分享，貼入 Gemini 即可查看解析');
    } else if (result.copied) {
      setGeminiStatus('copied');
      setGeminiStatusMessage(
        result.opened
          ? '已複製 Prompt，正開啟 Gemini…'
          : '已複製 Prompt，可直接貼到 Gemini'
      );
    } else {
      setGeminiStatus('failed');
      setGeminiStatusMessage('未能自動複製，請檢查瀏覽器剪貼簿權限');
    }
  }, [
    entry.band,
    entry.clozeSentence,
    entry.collocations,
    entry.exampleSentence,
    entry.pos,
    entry.upgradeFrom,
    entry.word,
    entry.zhMeaning,
    geminiSkillName,
    geminiStatus,
    isWrongAnswerRevealed,
    stage,
    submittedUserAnswer,
  ]);

  const recommendedRating: GradeRating = useMemo(() => {
    if (clozeEval?.status === 'close_typo') return 'hard';
    if (wasObjectiveCorrect) {
      return usedHeavyHints ? 'hard' : 'good';
    }
    return 'again';
  }, [clozeEval?.status, usedHeavyHints, wasObjectiveCorrect]);

  const handleSelectMcq = (option: string) => {
    if (!isPresentRef.current || selectedMcq !== null) return;
    if (option === entry.clozeAnswer) {
      playCorrect();
    } else {
      playWrong();
    }
    setSelectedMcq(option);
  };

  const handleSubmitCloze = (event: FormEvent) => {
    event.preventDefault();
    if (!isPresentRef.current || showAnswerPanel) return;
    const evaluation = evaluateClozeAnswer(typedAnswer, entry);
    if (evaluation.isUnderstood) {
      playCorrect();
      setAnswerBurstKey((prev) => prev + 1);
    } else {
      playWrong();
    }
    setClozeEval(evaluation);
  };

  const handleRevealGiveUp = () => {
    if (!isPresentRef.current || showAnswerPanel) return;
    playTap();
    setRevealedByGiveUp(true);
  };

  const handleRevealMoreLetter = useCallback(() => {
    if (!isPresentRef.current || showAnswerPanel) return;
    playTap();
    setRevealedLetters((prev) => Math.min(cleanAnswerLetterCount, prev + 1));
    refocusInputOnDesktop();
  }, [cleanAnswerLetterCount, refocusInputOnDesktop, showAnswerPanel]);

  // Keyboard shortcuts (including Alt+R, Alt+H, and Escape while focused in Cloze inputs)
  useEffect(() => {
    if (!isPresent) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (!isPresentRef.current || event.repeat || event.isComposing) return;
      if (lastInputEnterEventRef.current === event) {
        lastInputEnterEventRef.current = null;
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;

      const activeEl = document.activeElement as HTMLElement | null;
      const targetEl = event.target instanceof HTMLElement ? event.target : null;
      const tag = activeEl?.tagName;
      const targetTag = targetEl?.tagName;
      const inTextInput =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(activeEl?.isContentEditable) ||
        targetTag === 'INPUT' ||
        targetTag === 'TEXTAREA' ||
        targetTag === 'SELECT' ||
        Boolean(targetEl?.isContentEditable);

      const key = event.key;
      const code = event.code;

      // Alt+R replays dictation audio even while focused inside Cloze input (supports macOS Option+R via event.code)
      if (
        event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        (key === 'r' || key === 'R' || code === 'KeyR')
      ) {
        event.preventDefault();
        if (stage === 'cloze_audio_type' && !showAnswerPanel) {
          speakForTarget('cloze', resolvedClozeSentence);
        } else if (stage === 'learn_mcq' && learnPhase === 'learn' && !showAnswerPanel) {
          speakForTarget('word', entry.word);
        } else {
          speakForTarget('example', entry.exampleSentence);
        }
        return;
      }

      // Alt+H reveals one more letter in guided Cloze while focused inside input
      if (
        event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        stage === 'cloze_guided' &&
        !showAnswerPanel &&
        (key === 'h' || key === 'H' || code === 'KeyH')
      ) {
        event.preventDefault();
        handleRevealMoreLetter();
        return;
      }

      if (inTextInput) {
        if (key === 'Escape') {
          event.preventDefault();
          inputRef.current?.blur();
        }
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (key === 'r' || key === 'R') {
        event.preventDefault();
        if (stage === 'learn_mcq' && learnPhase === 'learn' && !showAnswerPanel) {
          speakForTarget('word', entry.word);
        } else if (stage === 'cloze_audio_type' && !showAnswerPanel) {
          speakForTarget('cloze', resolvedClozeSentence);
        } else {
          speakForTarget('example', entry.exampleSentence);
        }
        return;
      }

      if (stage === 'learn_mcq' && learnPhase === 'mcq' && !showAnswerPanel) {
        if (key >= '1' && key <= '4') {
          const idx = Number(key) - 1;
          if (mcqOptions[idx]) {
            event.preventDefault();
            handleSelectMcq(mcqOptions[idx]);
          }
          return;
        }
      }

      if (showAnswerPanel) {
        if (key === '1') {
          event.preventDefault();
          handleSafeGrade('again', wasObjectiveCorrect);
          return;
        }
        if (key === '2') {
          event.preventDefault();
          handleSafeGrade('hard', wasObjectiveCorrect);
          return;
        }
        if (key === '3') {
          event.preventDefault();
          handleSafeGrade('good', wasObjectiveCorrect);
          return;
        }
      }

      if (key === 'Enter' || key === ' ' || code === 'Space') {
        const isNativeInteractive =
          tag === 'BUTTON' ||
          tag === 'A' ||
          activeEl?.getAttribute('role') === 'button' ||
          Boolean(targetEl?.closest('button, a, [role="button"]'));
        if (isNativeInteractive) return;

        if (stage === 'learn_mcq' && learnPhase === 'learn') {
          event.preventDefault();
          switchLearnPhase('mcq');
        } else if (showAnswerPanel) {
          event.preventDefault();
          handleSafeGrade(recommendedRating, wasObjectiveCorrect);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    entry.exampleSentence,
    entry.word,
    handleRevealMoreLetter,
    handleSafeGrade,
    isPresent,
    learnPhase,
    mcqOptions,
    recommendedRating,
    resolvedClozeSentence,
    showAnswerPanel,
    speakForTarget,
    stage,
    switchLearnPhase,
    wasObjectiveCorrect,
  ]);

  const wordFamilyItems = useMemo(() => formatWordFamily(entry), [entry]);
  const guidedMask = useMemo(
    () => buildGuidedMask(entry.clozeAnswer, revealedLetters),
    [entry.clozeAnswer, revealedLetters]
  );
  const guidedMaskWords = useMemo(
    () => guidedMask.split('   ').filter(Boolean),
    [guidedMask]
  );

  const spellingDiff = useMemo(() => {
    if (
      !showAnswerPanel ||
      !clozeEval ||
      (clozeEval.status !== 'close_typo' && clozeEval.status !== 'wrong') ||
      !typedAnswer.trim()
    ) {
      return null;
    }
    return buildSpellingDiff(typedAnswer, entry.clozeAnswer);
  }, [clozeEval, entry.clozeAnswer, showAnswerPanel, typedAnswer]);

  let blankWord = '';
  let blankState: ClozeBlankState = 'empty';
  if (stage === 'learn_mcq') {
    if (selectedMcq) {
      blankWord = entry.clozeAnswer;
      blankState = selectedMcq === entry.clozeAnswer ? 'correct' : 'wrong';
    }
  } else if (showAnswerPanel) {
    blankWord = entry.clozeAnswer;
    if (clozeEval?.status === 'close_typo') {
      blankState = 'warn';
    } else {
      blankState = wasObjectiveCorrect ? 'correct' : 'wrong';
    }
  } else if (typedAnswer.trim()) {
    blankWord = typedAnswer.trim();
    blankState = 'filled';
  }

  // Concise verdict summary for Babbel-style unified feedback banner
  let feedbackTone: BadgeTone = 'ok';
  let feedbackText = '';
  if (showAnswerPanel) {
    if (stage === 'learn_mcq') {
      if (selectedMcq === entry.clozeAnswer) {
        feedbackTone = 'ok';
        feedbackText = '正確';
      } else {
        feedbackTone = 'err';
        feedbackText = `答案：${entry.clozeAnswer}`;
      }
    } else if (revealedByGiveUp) {
      feedbackTone = 'warn';
      feedbackText = `答案：${entry.clozeAnswer}`;
    } else if (clozeEval) {
      if (clozeEval.status === 'exact') {
        feedbackTone = 'ok';
        feedbackText = '正確';
      } else if (clozeEval.status === 'accepted_form') {
        feedbackTone = 'info';
        feedbackText = `詞形建議：${entry.clozeAnswer}`;
      } else if (clozeEval.status === 'close_typo') {
        feedbackTone = 'warn';
        feedbackText = '再核對拼法';
      } else {
        feedbackTone = 'err';
        feedbackText = `答案：${entry.clozeAnswer}`;
      }
    }
  }

  const bannerToneClass: Record<BadgeTone, string> = {
    neutral: 'bg-paper-recessed border-hairline-default text-ink-primary',
    pine: 'bg-pine-tint border-pine-tint-border text-pine-ink',
    ok: 'bg-status-ok-bg border-status-ok-border text-status-ok-text',
    warn: 'bg-status-warn-bg border-status-warn-border text-status-warn-text',
    err: 'bg-status-err-bg border-status-err-border text-status-err-text',
    info: 'bg-status-info-bg border-status-info-border text-status-info-text',
  };

  const showMeaningInAnalysis =
    stage !== 'learn_mcq' && !(stage === 'cloze_audio_type' && showAudioZhHint);

  const detailsPanelId = `study-details-${entry.id}-${attemptKey}`;
  const isSpeakingWord = speech.isSpeaking && speakingTarget === 'word';
  const isSpeakingExample = speech.isSpeaking && speakingTarget === 'example';
  const isSpeakingCloze = speech.isSpeaking && speakingTarget === 'cloze';
  const phaseSwapVariants = useMemo(
    () => getViewSwapVariants(reducedMotion),
    [reducedMotion]
  );

  const renderLearnPhaseContent = () => (
    <div className="pt-6 space-y-5">
      {/* Centered Editorial Headword + Tightly Paired IPA Audio Capsule */}
      <div className="text-center space-y-3.5">
        <h2
          lang="en"
          className="type-headword sm:text-[2.375rem] text-ink-primary [overflow-wrap:anywhere] hyphens-auto"
        >
          {entry.word}
        </h2>

        <div className="flex justify-center">
          <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full bg-paper-recessed border border-hairline-subtle pl-4 pr-1.5 py-1">
            <span className="font-ipa text-sm text-ink-secondary">
              {entry.ipa}
            </span>
            <button
              type="button"
              onClick={() => speakForTarget('word', entry.word)}
              disabled={!speech.isSupported}
              aria-label={`朗讀單字 ${entry.word}`}
              data-playing={isSpeakingWord ? 'true' : undefined}
              className="relative inline-flex max-w-full min-h-11 pointer-fine:min-h-9 items-center justify-center gap-1.5 rounded-full border border-hairline-default bg-paper-surface px-3.5 py-1.5 text-sm font-medium text-pine-ink shadow-[var(--shadow-card)] dark:shadow-none cursor-pointer ui-pressable ui-hover-control motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <AudioSpeakerIcon active={isSpeakingWord} />
              <span>{isSpeakingWord ? '播放中…' : '朗讀'}</span>
            </button>
          </div>
        </div>

        <p className="mx-auto max-w-[44ch] pt-1 text-base sm:text-lg font-medium text-ink-primary leading-relaxed">
          {entry.zhMeaning}
        </p>
      </div>

      {/* Band 8 Upgrade Anchor (soft recessed bar, zero nested cards) */}
      <div className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
        <div className="inline-flex items-center gap-2 shrink-0">
          <Badge tone="pine" size="sm">
            Band 8
          </Badge>
          <span className="type-caption text-ink-tertiary">Upgrade From</span>
        </div>
        <p lang="en" className="text-base font-medium text-pine-ink leading-snug">
          <InteractiveText
            text={entry.upgradeFrom}
            sourceSentence={entry.upgradeFrom}
            sourceWordId={entry.id}
          />
        </p>
      </div>

      {/* Collocations Pills & Paraphrases */}
      <div className="border-t border-hairline-subtle pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <h3 className="type-caption text-ink-tertiary">高頻搭配</h3>
          <ul className="flex flex-wrap gap-1.5">
            {entry.collocations.slice(0, 2).map((collocation) => (
              <li
                key={collocation}
                lang="en"
                className="inline-flex items-center rounded-full bg-paper-recessed border border-hairline-subtle px-3 py-1 text-sm font-medium text-ink-primary leading-snug"
              >
                <InteractiveText
                  text={collocation}
                  sourceSentence={collocation}
                  sourceWordId={entry.id}
                />
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden sm:block space-y-2">
          <h3 className="type-caption text-ink-tertiary">同義替換</h3>
          <ul className="space-y-1">
            {entry.paraphrases.slice(0, 2).map((para) => (
              <li
                key={para}
                lang="en"
                className="text-base text-ink-secondary leading-snug"
              >
                <InteractiveText
                  text={para}
                  sourceSentence={para}
                  sourceWordId={entry.id}
                />
              </li>
            ))}
          </ul>
        </div>

        <div className="sm:hidden">
          <button
            type="button"
            aria-expanded={showMobileLearnParaphrases}
            onClick={() => {
              playTap();
              setShowMobileLearnParaphrases((v) => !v);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-1 text-sm font-medium text-ink-secondary cursor-pointer ui-pressable"
          >
            <span>同義替換 ({entry.paraphrases.length})</span>
            <m.span
              animate={{ rotate: showMobileLearnParaphrases ? 180 : 0 }}
              transition={reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY}
              className="inline-flex shrink-0"
            >
              <ChevronDown className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </m.span>
          </button>
          <MotionCollapse open={showMobileLearnParaphrases}>
            <ul className="pt-1.5 space-y-1">
              {entry.paraphrases.map((para) => (
                <li
                  key={para}
                  lang="en"
                  className="text-base text-ink-secondary leading-snug"
                >
                  <InteractiveText
                    text={para}
                    sourceSentence={para}
                    sourceWordId={entry.id}
                  />
                </li>
              ))}
            </ul>
          </MotionCollapse>
        </div>
      </div>

      {/* IELTS Example Sentence */}
      <div className="border-t border-hairline-subtle pt-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="type-caption text-ink-tertiary">IELTS 例句</h3>
          <button
            type="button"
            aria-label="朗讀例句"
            data-playing={isSpeakingExample ? 'true' : undefined}
            onClick={() => speakForTarget('example', entry.exampleSentence)}
            disabled={!speech.isSupported}
            className="relative inline-flex max-w-full min-h-11 pointer-fine:min-h-9 items-center justify-center gap-1.5 rounded-full border border-hairline-default bg-paper-surface px-3 py-1.5 text-sm font-medium text-ink-secondary cursor-pointer ui-pressable ui-hover-control motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <AudioSpeakerIcon active={isSpeakingExample} />
            <span>{isSpeakingExample ? '播放中…' : '朗讀'}</span>
          </button>
        </div>
        <p lang="en" className="type-body font-sans text-ink-primary max-w-[65ch]">
          <InteractiveText
            text={entry.exampleSentence}
            sourceSentence={entry.exampleSentence}
            sourceWordId={entry.id}
          />
        </p>
      </div>

      <div className="pt-2">
        <Button
          variant="primary"
          size="md"
          fullWidth
          onClick={() => switchLearnPhase('mcq')}
          className="min-h-12 text-base"
        >
          開始測試
        </Button>
      </div>
    </div>
  );

  const renderMcqPhaseContent = () => (
    <div className="pt-5 space-y-5">
      <div className="space-y-3">
        <p className="text-base font-medium text-ink-secondary leading-relaxed">
          {entry.zhMeaning}
        </p>

        <ClozeSentenceText
          sentence={entry.clozeSentence}
          filledWord={blankWord}
          state={blankState}
          sourceWordId={entry.id}
          disabledTokens={antiSpoilerDisabledTokens}
          revealedSentence={showAnswerPanel ? resolvedClozeSentence : undefined}
        />
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        role="group"
        aria-label="選擇填入空格嘅詞彙"
      >
        {mcqOptions.map((option, idx) => (
          <McqOptionButton
            key={option}
            option={option}
            index={idx}
            showAnswerPanel={showAnswerPanel}
            isCorrectOption={option === entry.clozeAnswer}
            isSelectedOption={selectedMcq === option}
            reducedMotion={Boolean(reducedMotion)}
            onSelect={handleSelectMcq}
          />
        ))}
      </div>
    </div>
  );

  return (
    <Card
      as="section"
      elevation="raised"
      padding="none"
      className="min-w-0 overflow-hidden"
    >
      {/* Main Oxford Paper Card Body */}
      <div className="px-5 pt-4 pb-5 sm:px-8 sm:pt-5 sm:pb-7">
        {/* Top Meta & Star Rail: strictly single-row min-h-11 so reveal never shifts card height */}
        <div className="flex flex-nowrap items-center justify-between gap-2 min-h-11 pb-3 border-b border-hairline-subtle">
          <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 min-w-0 flex-1 overflow-hidden">
            <Badge
              tone={isNew ? 'pine' : 'neutral'}
              size="sm"
              className="shrink-0 whitespace-nowrap"
            >
              {isNew ? '新詞' : `Box ${currentBox}`}
            </Badge>
            {requeuedThisSession && (
              <Badge tone="warn" size="sm" className="shrink-0 whitespace-nowrap">
                重溫
              </Badge>
            )}
            {isHarvestedVocabEntry(entry) && (
              <Badge
                tone="pine"
                size="sm"
                data-harvested-badge="true"
                className="shrink-0 whitespace-nowrap"
              >
                自收詞
              </Badge>
            )}
            <span className="min-w-0 truncate text-xs text-ink-tertiary">
              {POS_LABELS[entry.pos]} · <span className="font-ipa">Band {entry.band}</span> ·{' '}
              {TOPIC_META[entry.topic].label}
            </span>
            {stage !== 'learn_mcq' && (
              <span className="shrink-0 whitespace-nowrap rounded-full bg-paper-recessed px-2 py-0.5 text-xs font-medium text-ink-secondary">
                {STAGE_LABELS[stage]}
              </span>
            )}
          </div>

          <div className="flex flex-nowrap items-center gap-1 shrink-0">
            {stage === 'learn_mcq' && learnPhase === 'mcq' && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="size-3.5" strokeWidth={1.75} />}
                onClick={() => switchLearnPhase('learn')}
                disabled={showAnswerPanel}
                aria-hidden={showAnswerPanel || undefined}
                tabIndex={showAnswerPanel ? -1 : undefined}
                className={[
                  'shrink-0',
                  showAnswerPanel ? 'invisible pointer-events-none' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                重睇
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              aria-pressed={isStarred}
              aria-label={isStarred ? `取消收藏 ${entry.word}` : `收藏 ${entry.word}`}
              onClick={handleToggleStarClick}
              className={[
                'shrink-0',
                isStarred ? 'text-status-warn-text' : 'text-ink-tertiary',
              ].join(' ')}
            >
              <span className="relative inline-flex items-center justify-center">
                <SparkleBurst burstKey={starBurstKey} tone="gold" size={32} />
                <span
                  ref={starIconRef}
                  className="inline-flex items-center justify-center"
                >
                  <Star
                    className="size-4"
                    strokeWidth={1.75}
                    fill={isStarred ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </span>
              </span>
            </Button>
          </div>
        </div>

        {/* STAGE 1A / 1B: Learn <-> MCQ Directional Swap (Top Meta & Star Rail stays stationary) */}
        {stage === 'learn_mcq' && (
          <div className="relative -mx-1 px-1 overflow-x-clip">
            {IS_TEST_ENV ? (
              learnPhase === 'learn' ? renderLearnPhaseContent() : renderMcqPhaseContent()
            ) : (
              <AnimatePresence mode="popLayout" initial={false} custom={learnPhaseDir}>
                <PhaseSwapSlot
                  key={learnPhase}
                  direction={learnPhaseDir}
                  variants={phaseSwapVariants}
                >
                  {learnPhase === 'learn' ? renderLearnPhaseContent() : renderMcqPhaseContent()}
                </PhaseSwapSlot>
              </AnimatePresence>
            )}
          </div>
        )}

        {/* STAGE 2: Box 1-2 Guided Cloze */}
        {stage === 'cloze_guided' && (
          <div className="pt-5">
            <ClozeSentenceText
              sentence={entry.clozeSentence}
              filledWord={blankWord}
              state={blankState}
              sourceWordId={entry.id}
              disabledTokens={antiSpoilerDisabledTokens}
              revealedSentence={showAnswerPanel ? resolvedClozeSentence : undefined}
            />

            <MotionCollapse open={!showAnswerPanel} className="-mx-1">
              <div className="px-1 pt-5 pb-1 space-y-5">
                <div className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-4 space-y-2.5">
                  <div className="space-y-1">
                    <p className="text-base font-medium text-ink-primary leading-relaxed">
                      {entry.zhMeaning}
                    </p>
                    <p lang="en" className="text-sm text-ink-tertiary">
                      <InteractiveText
                        text={entry.paraphrases.slice(0, 2).join(' / ')}
                        sourceSentence={entry.paraphrases.slice(0, 2).join(' / ')}
                        sourceWordId={entry.id}
                        disabledTokens={antiSpoilerDisabledTokens}
                      />
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-hairline-subtle">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-sm text-ink-secondary">
                      <span
                        lang="en"
                        data-testid="guided-mask"
                        className="inline-flex flex-wrap items-baseline gap-x-3.5 gap-y-1 font-ipa text-base font-medium tracking-wide text-pine-ink whitespace-pre-wrap max-w-full"
                      >
                        {guidedMaskWords.map((wordMask, idx) => (
                          <span key={idx} className="whitespace-pre-wrap break-all">
                            {wordMask}
                          </span>
                        ))}
                      </span>
                      <span className="font-ipa text-xs text-ink-muted tabular-nums-data">
                        {revealedLetters}/{cleanAnswerLetterCount}
                      </span>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<HelpCircle className="size-4" strokeWidth={1.75} />}
                      onClick={handleRevealMoreLetter}
                      disabled={revealedLetters >= cleanAnswerLetterCount}
                    >
                      提示
                    </Button>
                  </div>
                </div>

                <form onSubmit={handleSubmitCloze} className="space-y-3.5">
                  <div>
                    <label htmlFor="guided-cloze-input" className="sr-only">
                      輸入空格詞彙
                    </label>
                    <input
                      ref={inputRef}
                      id="guided-cloze-input"
                      name="clozeAnswer"
                      type="text"
                      lang="en"
                      value={typedAnswer}
                      onChange={(e) => setTypedAnswer(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          lastInputEnterEventRef.current = e.nativeEvent;
                        }
                      }}
                      spellCheck={false}
                      autoComplete="off"
                      autoCapitalize="none"
                      autoCorrect="off"
                      enterKeyHint="done"
                      placeholder="輸入空格詞彙…"
                      className={CLOZE_INPUT_CLASS}
                    />
                  </div>

                  {/* Duolingo Web split footer: secondary reveal left, primary check right */}
                  <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      leftIcon={<Eye className="size-4" strokeWidth={1.75} />}
                      onClick={handleRevealGiveUp}
                      className="min-h-12 sm:min-w-36"
                    >
                      顯示答案
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={!typedAnswer.trim()}
                      className="min-h-12 sm:min-w-44 text-base"
                    >
                      檢查
                    </Button>
                  </div>

                  <p className="hidden sm:block text-center font-ipa text-xs text-ink-muted">
                    Enter 檢查 · Alt+H 提示 · Esc 離開輸入
                  </p>
                </form>
              </div>
            </MotionCollapse>
          </div>
        )}

        {/* STAGE 3: Box 3-5 Audio + Active Typing Cloze (audio bar stays mounted after reveal -> 0px sentence jump) */}
        {stage === 'cloze_audio_type' && (
          <div className="pt-5">
            <div className="space-y-5">
              <div className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3.5 py-3">
                {speech.isSupported ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 min-h-11">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="pine"
                        size="md"
                        aria-label="播放例句語音"
                        data-playing={isSpeakingCloze ? 'true' : undefined}
                        leftIcon={<AudioSpeakerIcon active={isSpeakingCloze} />}
                        onClick={() => {
                          speakForTarget('cloze', resolvedClozeSentence);
                          if (!showAnswerPanel) refocusInputOnDesktop();
                        }}
                        className="min-h-12 rounded-full px-5"
                      >
                        {isSpeakingCloze ? '播放中…' : '播放語音'}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        aria-label="0.85x 慢速重播"
                        onClick={() => {
                          speakForTarget('cloze', resolvedClozeSentence, { rate: 0.85 });
                          if (!showAnswerPanel) refocusInputOnDesktop();
                        }}
                        className="min-h-11 pointer-fine:min-h-10 rounded-full font-ipa tabular-nums-data"
                      >
                        0.85x
                      </Button>
                    </div>

                    {!showAnswerPanel && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          playTap();
                          setShowAudioZhHint((v) => !v);
                          refocusInputOnDesktop();
                        }}
                        className="shrink-0"
                      >
                        {showAudioZhHint ? '隱藏' : '提示'}
                      </Button>
                    )}
                  </div>
                ) : (
                  <p className="text-base text-ink-primary font-medium leading-relaxed">
                    {entry.zhMeaning}
                  </p>
                )}

                <MotionCollapse open={showAudioZhHint && speech.isSupported}>
                  <div className="pt-2.5">
                    <p className="text-base font-medium text-ink-primary pt-2.5 border-t border-hairline-subtle leading-relaxed">
                      {entry.zhMeaning}
                    </p>
                  </div>
                </MotionCollapse>
              </div>

              <ClozeSentenceText
                sentence={entry.clozeSentence}
                filledWord={blankWord}
                state={blankState}
                sourceWordId={entry.id}
                disabledTokens={antiSpoilerDisabledTokens}
                revealedSentence={showAnswerPanel ? resolvedClozeSentence : undefined}
              />
            </div>

            <MotionCollapse open={!showAnswerPanel} className="-mx-1">
              <div className="px-1 pt-5 pb-1">
                <form onSubmit={handleSubmitCloze} className="space-y-3.5">
                  <div>
                    <label htmlFor="audio-cloze-input" className="sr-only">
                      主動串字輸入
                    </label>
                    <input
                      ref={inputRef}
                      id="audio-cloze-input"
                      name="audioClozeAnswer"
                      type="text"
                      lang="en"
                      value={typedAnswer}
                      onChange={(e) => setTypedAnswer(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          lastInputEnterEventRef.current = e.nativeEvent;
                        }
                      }}
                      spellCheck={false}
                      autoComplete="off"
                      autoCapitalize="none"
                      autoCorrect="off"
                      enterKeyHint="done"
                      placeholder="聽音輸入完整拼寫…"
                      className={CLOZE_INPUT_CLASS}
                    />
                  </div>

                  {/* Duolingo Web split footer: secondary reveal left, primary check right */}
                  <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      leftIcon={<Eye className="size-4" strokeWidth={1.75} />}
                      onClick={handleRevealGiveUp}
                      className="min-h-12 sm:min-w-36"
                    >
                      顯示答案
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={!typedAnswer.trim()}
                      className="min-h-12 sm:min-w-44 text-base"
                    >
                      檢查
                    </Button>
                  </div>

                  <p className="hidden sm:block text-center font-ipa text-xs text-ink-muted">
                    Enter 檢查 · Alt+R 重播 · Esc 離開輸入
                  </p>
                </form>
              </div>
            </MotionCollapse>
          </div>
        )}
      </div>

      {/* UNIFIED POST-ANSWER FEEDBACK BANNER + CALM ANALYSIS + ZERO-BOUNCE LEITNER GRADING RAIL */}
      <MotionCollapse open={showAnswerPanel}>
        <div>
          {/* 1. Babbel-Style Full-Bleed Soft Semantic Verdict Banner */}
          <div
            className={[
              'border-t px-5 py-4 sm:px-8 space-y-3',
              bannerToneClass[feedbackTone],
            ].join(' ')}
          >
            <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div
                ref={statusRef}
                tabIndex={-1}
                role="status"
                className="min-w-0 sm:flex-1 flex items-start gap-2 text-sm sm:text-base font-medium focus:outline-none"
              >
                <span
                  className={[
                    'relative inline-flex shrink-0 mt-0.5 items-center justify-center',
                    !wasObjectiveCorrect && !revealedByGiveUp
                      ? 'ui-wrong-shake motion-reduce:animate-none'
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {wasObjectiveCorrect && (
                    <SparkleBurst burstKey={answerBurstKey} tone="pine" size={30} />
                  )}
                  <MotionPop
                    y={0}
                    initialScale={0.9}
                    delight={wasObjectiveCorrect}
                    className="inline-flex shrink-0"
                  >
                    {wasObjectiveCorrect ? (
                      <CheckCircle2
                        className="size-5 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : feedbackTone === 'warn' ? (
                      <AlertCircle
                        className="size-5 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="size-5 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                  </MotionPop>
                </span>
                <div className="min-w-0 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="leading-snug">{feedbackText}</span>
                  {usedHeavyHints && (
                    <span className="text-xs opacity-85 tabular-nums-data">
                      已提示 {revealedLetters}/{cleanAnswerLetterCount} 字母
                    </span>
                  )}
                </div>
              </div>

              {/* Compact Speech & Wrong-Answer Gemini Handoff Strip */}
              <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                <button
                  type="button"
                  data-playing={isSpeakingWord ? 'true' : undefined}
                  onClick={() => speakForTarget('word', entry.word)}
                  disabled={!speech.isSupported}
                  className="relative inline-flex max-w-full min-h-11 pointer-fine:min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] border border-hairline-default bg-paper-surface px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-ink-primary cursor-pointer ui-pressable ui-hover-control motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <AudioSpeakerIcon active={isSpeakingWord} />
                  <span>{isSpeakingWord ? '播放中…' : '單字'}</span>
                </button>
                <button
                  type="button"
                  data-playing={isSpeakingExample ? 'true' : undefined}
                  onClick={() => speakForTarget('example', entry.exampleSentence)}
                  disabled={!speech.isSupported}
                  className="relative inline-flex max-w-full min-h-11 pointer-fine:min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] border border-hairline-default bg-paper-surface/80 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-ink-secondary cursor-pointer ui-pressable ui-hover-control motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <AudioSpeakerIcon active={isSpeakingExample} />
                  <span>{isSpeakingExample ? '播放中…' : '例句'}</span>
                </button>
                {isWrongAnswerRevealed && (
                  <button
                    type="button"
                    aria-label="問 Gemini 點解錯"
                    title="問 Gemini 點解錯"
                    onClick={() => void handleAskGeminiWrong()}
                    disabled={geminiStatus === 'copying'}
                    className="inline-flex max-w-full min-h-11 pointer-fine:min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] border border-hairline-default bg-paper-surface px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-ink-primary cursor-pointer ui-pressable ui-hover-control motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ArrowUpRight
                      className="size-4 shrink-0 text-pine-ink"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>問 Gemini</span>
                  </button>
                )}
              </div>
            </div>

            {/* Monospace character-level spelling diff for close_typo & wrong */}
            {spellingDiff && (
              <div
                data-testid="spelling-diff"
                className="rounded-[var(--radius-control)] bg-paper-surface border border-hairline-default px-3.5 py-2.5 text-xs text-ink-primary space-y-1.5"
              >
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="w-10 shrink-0 text-ink-tertiary font-sans font-medium">
                    輸入
                  </span>
                  <span lang="en" className="font-ipa text-sm tracking-wide break-all">
                    {spellingDiff.typedSegments.map((seg, idx) => (
                      <span
                        key={idx}
                        className={
                          seg.kind === 'same'
                            ? 'text-ink-primary'
                            : 'bg-status-err-bg text-status-err-text rounded-[4px] px-0.5 line-through decoration-1'
                        }
                      >
                        {seg.text}
                      </span>
                    ))}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="w-10 shrink-0 text-ink-tertiary font-sans font-medium">
                    答案
                  </span>
                  <span lang="en" className="font-ipa text-sm tracking-wide break-all">
                    {spellingDiff.expectedSegments.map((seg, idx) => (
                      <span
                        key={idx}
                        className={
                          seg.kind === 'same'
                            ? 'text-ink-primary'
                            : 'bg-status-ok-bg text-status-ok-text font-semibold rounded-[4px] px-0.5 underline decoration-2'
                        }
                      >
                        {seg.text}
                      </span>
                    ))}
                  </span>
                </div>
              </div>
            )}

            <MotionCollapse open={Boolean(geminiStatusMessage)}>
              <p
                aria-live="polite"
                className="text-xs leading-snug font-medium"
              >
                {geminiStatusMessage}
              </p>
            </MotionCollapse>
          </div>

          {/* 2. Single Calm Integrated Explanation Section (Upgrade From + Collocations + IELTS Tip) */}
          <div className="border-t border-hairline-subtle bg-paper-surface px-5 py-4 sm:px-8 space-y-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span
                  lang="en"
                  className="font-editorial text-xl text-ink-primary leading-tight [overflow-wrap:anywhere]"
                >
                  {entry.word}
                </span>
                <span className="font-ipa text-xs text-ink-tertiary">{entry.ipa}</span>
                <span className="inline-flex items-baseline gap-1.5 text-xs text-ink-tertiary">
                  <span>Upgrade From</span>
                  <span lang="en" className="text-sm font-medium text-pine-ink">
                    <InteractiveText
                      text={entry.upgradeFrom}
                      sourceSentence={entry.upgradeFrom}
                      sourceWordId={entry.id}
                    />
                  </span>
                </span>
              </div>

              {showMeaningInAnalysis && (
                <p className="text-base text-ink-secondary leading-relaxed">
                  {entry.zhMeaning}
                </p>
              )}
            </div>

            {/* Collocations Pills */}
            {entry.collocations.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="type-caption text-ink-tertiary mr-0.5">搭配</span>
                {entry.collocations.map((collocation) => (
                  <span
                    key={collocation}
                    lang="en"
                    className="inline-flex items-center rounded-full bg-paper-recessed border border-hairline-subtle px-2.5 py-0.5 text-xs sm:text-sm text-ink-primary"
                  >
                    <InteractiveText
                      text={collocation}
                      sourceSentence={collocation}
                      sourceWordId={entry.id}
                    />
                  </span>
                ))}
              </div>
            )}

            {/* IELTS Practical Tip */}
            <div className="flex items-start gap-2 text-sm text-ink-secondary leading-relaxed">
              <Lightbulb
                className="size-4 shrink-0 mt-0.5 text-pine-ink"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <p className="min-w-0 text-ink-primary">
                <InteractiveText
                  text={entry.ieltsTip}
                  sourceSentence={entry.ieltsTip}
                  sourceWordId={entry.id}
                />
              </p>
            </div>

            {/* Progressive Disclosure Reference Drawer (Example / Paraphrases / Word Family) */}
            <div className="border-t border-hairline-subtle pt-1">
              <button
                type="button"
                aria-expanded={showDetails}
                aria-controls={detailsPanelId}
                onClick={() => {
                  playTap();
                  setShowDetails((prev) => !prev);
                }}
                className="flex min-h-11 pointer-fine:min-h-9 w-full items-center justify-between gap-2 rounded-[var(--radius-control)] px-1.5 py-1.5 text-left text-xs sm:text-sm font-medium text-ink-secondary cursor-pointer ui-pressable ui-hover-surface motion-reduce:transition-none"
              >
                <span className="min-w-0 truncate">
                  {showDetails ? '收起詳情' : '展開詳情 · 例句／同義／詞族'}
                </span>
                <m.span
                  animate={{ rotate: showDetails ? 180 : 0 }}
                  transition={reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY}
                  className={[
                    'inline-flex shrink-0',
                    showDetails ? 'text-ink-primary' : 'text-ink-tertiary',
                  ].join(' ')}
                >
                  <ChevronDown className="size-4" strokeWidth={1.75} aria-hidden="true" />
                </m.span>
              </button>

              <MotionCollapse open={showDetails}>
                <div className="pt-2">
                  <div
                    id={detailsPanelId}
                    className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-3.5 space-y-3 text-sm"
                  >
                    <div className="space-y-1">
                      <p className="type-caption text-ink-tertiary">IELTS 例句</p>
                      <p
                        lang="en"
                        className="font-sans text-base leading-relaxed text-ink-primary max-w-[65ch]"
                      >
                        <InteractiveText
                          text={entry.exampleSentence}
                          sourceSentence={entry.exampleSentence}
                          sourceWordId={entry.id}
                        />
                      </p>
                    </div>

                    {entry.paraphrases.length > 0 && (
                      <div className="border-t border-hairline-subtle pt-2.5 flex flex-col sm:flex-row sm:gap-4">
                        <span className="w-16 shrink-0 type-caption text-ink-tertiary">
                          同義
                        </span>
                        <p lang="en" className="text-sm text-ink-secondary leading-snug">
                          <InteractiveText
                            text={entry.paraphrases.join(' · ')}
                            sourceSentence={entry.paraphrases.join(' · ')}
                            sourceWordId={entry.id}
                          />
                        </p>
                      </div>
                    )}

                    {wordFamilyItems.length > 0 && (
                      <div className="border-t border-hairline-subtle pt-2.5 flex flex-col sm:flex-row sm:gap-4">
                        <span className="w-16 shrink-0 type-caption text-ink-tertiary">
                          詞族
                        </span>
                        <p className="text-sm text-ink-secondary leading-snug">
                          {wordFamilyItems.map((wf, idx) => (
                            <span key={wf.label}>
                              {idx > 0 ? ' · ' : ''}
                              <span>{wf.label} </span>
                              <span lang="en">
                                <InteractiveText
                                  text={wf.value}
                                  sourceSentence={wf.value}
                                  sourceWordId={entry.id}
                                />
                              </span>
                            </span>
                          ))}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </MotionCollapse>
            </div>
          </div>

          {/* 3. Zero-Bounce 3-Level Leitner Grading Rail (tactile >=48px rounded buttons, calm semantic tints) */}
          <div className="border-t border-hairline-default bg-paper-recessed/60 px-5 py-4 sm:px-8 space-y-2.5">
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => handleSafeGrade('again', wasObjectiveCorrect)}
                className={[
                  'min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-[56px] rounded-[var(--radius-inner)] border px-2 py-2.5',
                  'cursor-pointer ui-pressable motion-reduce:transition-none',
                  recommendedRating === 'again'
                    ? 'bg-status-err-bg border-status-err-text/55 text-status-err-text ring-1 ring-status-err-text/25'
                    : 'bg-paper-surface border-hairline-default text-status-err-text shadow-[var(--shadow-card)] dark:shadow-none pointer-fine:hover:bg-status-err-bg pointer-fine:hover:border-status-err-border',
                ].join(' ')}
              >
                <span className="inline-flex items-center gap-1.5 text-sm font-medium leading-tight">
                  <span>重溫</span>
                  <kbd className="hidden sm:inline-flex size-5 items-center justify-center rounded-[5px] border border-current/25 font-ipa text-[11px] leading-none opacity-80">
                    1
                  </kbd>
                </span>
                <span className="max-w-full whitespace-normal break-words font-sans text-xs tabular-nums-data leading-tight text-center opacity-85">
                  {previewIntervalLabel(progress, 'again', requeuedThisSession)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSafeGrade('hard', wasObjectiveCorrect)}
                className={[
                  'min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-[56px] rounded-[var(--radius-inner)] border px-2 py-2.5',
                  'cursor-pointer ui-pressable motion-reduce:transition-none',
                  recommendedRating === 'hard'
                    ? 'bg-status-warn-bg border-status-warn-text/55 text-status-warn-text ring-1 ring-status-warn-text/25'
                    : 'bg-paper-surface border-hairline-default text-status-warn-text shadow-[var(--shadow-card)] dark:shadow-none pointer-fine:hover:bg-status-warn-bg pointer-fine:hover:border-status-warn-border',
                ].join(' ')}
              >
                <span className="inline-flex items-center gap-1.5 text-sm font-medium leading-tight">
                  <span>有啲難</span>
                  <kbd className="hidden sm:inline-flex size-5 items-center justify-center rounded-[5px] border border-current/25 font-ipa text-[11px] leading-none opacity-80">
                    2
                  </kbd>
                </span>
                <span className="max-w-full whitespace-normal break-words font-sans text-xs tabular-nums-data leading-tight text-center opacity-85">
                  {previewIntervalLabel(progress, 'hard', requeuedThisSession)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSafeGrade('good', wasObjectiveCorrect)}
                className={[
                  'min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-[56px] rounded-[var(--radius-inner)] border px-2 py-2.5',
                  'cursor-pointer ui-pressable motion-reduce:transition-none',
                  recommendedRating === 'good'
                    ? 'bg-pine-solid border-pine-solid text-on-accent ui-btn-primary'
                    : 'bg-paper-surface border-hairline-default text-pine-ink shadow-[var(--shadow-card)] dark:shadow-none pointer-fine:hover:bg-pine-tint pointer-fine:hover:border-pine-tint-border',
                ].join(' ')}
              >
                <span className="inline-flex items-center gap-1.5 text-sm font-medium leading-tight">
                  <span>識晒</span>
                  <kbd className="hidden sm:inline-flex size-5 items-center justify-center rounded-[5px] border border-current/25 font-ipa text-[11px] leading-none opacity-85">
                    3
                  </kbd>
                </span>
                <span className="max-w-full whitespace-normal break-words font-sans text-xs tabular-nums-data leading-tight text-center opacity-85">
                  {previewIntervalLabel(progress, 'good', requeuedThisSession)}
                </span>
              </button>
            </div>

            <p className="hidden sm:block text-center font-ipa text-xs text-ink-muted">
              1–3 評分 · R 重播 · Space 採用建議
            </p>
          </div>
        </div>
      </MotionCollapse>
    </Card>
  );
}
