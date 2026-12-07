import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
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
import { TOPIC_META } from '../../data/vocab';
import {
  buildStudyWrongExplainPrompt,
  handoffToGemini,
} from '../../lib/geminiHandoff';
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
  POS_LABELS,
  type BadgeTone,
} from '../../components/ui';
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

  const [learnPhase, setLearnPhase] = useState<'learn' | 'mcq'>('learn');
  const [selectedMcq, setSelectedMcq] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [revealedLetters, setRevealedLetters] = useState(1);
  const [showAudioZhHint, setShowAudioZhHint] = useState(false);
  const [clozeEval, setClozeEval] = useState<ClozeEvaluation | null>(null);
  const [revealedByGiveUp, setRevealedByGiveUp] = useState(false);
  const [speakingTarget, setSpeakingTarget] = useState<SpeakTarget>(null);
  const [showMobileLearnParaphrases, setShowMobileLearnParaphrases] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [geminiStatus, setGeminiStatus] = useState<'idle' | 'copying' | 'copied' | 'failed'>('idle');
  const [geminiStatusMessage, setGeminiStatusMessage] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const statusRef = useRef<HTMLDivElement | null>(null);
  const lastInputEnterEventRef = useRef<KeyboardEvent | null>(null);
  const didMountPhaseRef = useRef(false);
  const mountedRef = useRef(true);
  const { stop: stopSpeech } = speech;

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

  // Reset collapsible reference drawer on card change
  useEffect(() => {
    setShowDetails(false);
  }, [entry.id, attemptKey]);

  const switchLearnPhase = useCallback(
    (nextPhase: 'learn' | 'mcq') => {
      stopSpeech();
      setSpeakingTarget(null);
      setLearnPhase(nextPhase);
    },
    [stopSpeech]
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
    if (selectedMcq !== null) return;
    setSelectedMcq(option);
  };

  const handleSubmitCloze = (event: FormEvent) => {
    event.preventDefault();
    if (showAnswerPanel) return;
    const evaluation = evaluateClozeAnswer(typedAnswer, entry);
    setClozeEval(evaluation);
  };

  const handleRevealGiveUp = () => {
    if (showAnswerPanel) return;
    setRevealedByGiveUp(true);
  };

  const handleRevealMoreLetter = useCallback(() => {
    setRevealedLetters((prev) => Math.min(cleanAnswerLetterCount, prev + 1));
    refocusInputOnDesktop();
  }, [cleanAnswerLetterCount, refocusInputOnDesktop]);

  // Keyboard shortcuts (including Alt+R, Alt+H, and Escape while focused in Cloze inputs)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing) return;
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
          onGrade('again', wasObjectiveCorrect);
          return;
        }
        if (key === '2') {
          event.preventDefault();
          onGrade('hard', wasObjectiveCorrect);
          return;
        }
        if (key === '3') {
          event.preventDefault();
          onGrade('good', wasObjectiveCorrect);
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
          onGrade(recommendedRating, wasObjectiveCorrect);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    entry.exampleSentence,
    entry.word,
    handleRevealMoreLetter,
    learnPhase,
    mcqOptions,
    onGrade,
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

  // Concise verdict summary for Unified Answer Block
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

  const statusBoxClass: Record<BadgeTone, string> = {
    neutral: 'bg-paper-recessed border-hairline-default text-ink-primary',
    pine: 'bg-pine-tint border-pine-tint-border text-pine-ink',
    ok: 'bg-status-ok-bg border-status-ok-border text-status-ok-text',
    warn: 'bg-status-warn-bg border-status-warn-border text-status-warn-text',
    err: 'bg-status-err-bg border-status-err-border text-status-err-text',
    info: 'bg-status-info-bg border-status-info-border text-status-info-text',
  };

  const detailsPanelId = `study-details-${entry.id}-${attemptKey}`;

  return (
    <section className="arch-sheet min-w-0 bg-paper-surface border border-hairline-default rounded-none px-5 py-5 sm:px-8 sm:py-7">
      {/* Top Meta & Star Rail: strictly single-row min-h-11 so reveal never shifts card height */}
      <div className="flex flex-nowrap items-center justify-between gap-2 min-h-11 pb-3 border-b border-hairline-default">
        <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 min-w-0 flex-1 overflow-hidden">
          <Badge
            tone={isNew ? 'pine' : 'neutral'}
            size="sm"
            className="rounded-[2px] shrink-0 whitespace-nowrap"
          >
            {isNew ? '新詞' : `Box ${currentBox}`}
          </Badge>
          {requeuedThisSession && (
            <Badge tone="warn" size="sm" className="rounded-[2px] shrink-0 whitespace-nowrap">
              重溫
            </Badge>
          )}
          <span className="min-w-0 truncate text-xs text-ink-tertiary">
            {POS_LABELS[entry.pos]} · <span className="font-ipa">Band {entry.band}</span> ·{' '}
            {TOPIC_META[entry.topic].label}
          </span>
          {stage !== 'learn_mcq' && (
            <span className="shrink-0 whitespace-nowrap text-xs text-ink-muted">
              {STAGE_LABELS[stage]}
            </span>
          )}
        </div>

        <div className="flex flex-nowrap items-center gap-1 shrink-0">
          {stage === 'learn_mcq' && learnPhase === 'mcq' && !showAnswerPanel && (
            <button
              type="button"
              onClick={() => switchLearnPhase('learn')}
              className="relative inline-flex min-h-11 pointer-fine:min-h-9 items-center justify-center gap-1 rounded-[2px] border border-transparent px-2 py-1.5 text-sm font-medium text-ink-secondary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover hover:text-ink-primary whitespace-nowrap shrink-0"
            >
              <span
                className="pointer-fine:hidden absolute top-1/2 left-1/2 size-[max(100%,2.75rem)] -translate-x-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <RotateCcw className="size-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>重睇</span>
            </button>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-pressed={isStarred}
            aria-label={isStarred ? `取消收藏 ${entry.word}` : `收藏 ${entry.word}`}
            onClick={() => onToggleStar(entry.id)}
            className={[
              'rounded-[2px] shrink-0',
              isStarred ? 'text-status-warn-text' : 'text-ink-tertiary',
            ].join(' ')}
          >
            <Star
              className="size-4"
              strokeWidth={1.5}
              fill={isStarred ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>

      {/* STAGE 1A: Box 0 Learn Card — Monumental Bodoni Moda Headword Hero */}
      {stage === 'learn_mcq' && learnPhase === 'learn' && (
        <div className="pt-5 space-y-5">
          <div>
            <h2
              lang="en"
              className="type-display-word text-ink-primary [overflow-wrap:anywhere] hyphens-auto"
            >
              {entry.word}
            </h2>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
              <p className="font-ipa text-sm text-ink-tertiary">
                {entry.ipa}
              </p>
              <button
                type="button"
                onClick={() => speakForTarget('word', entry.word)}
                disabled={!speech.isSupported}
                aria-label={`朗讀單字 ${entry.word}`}
                className="inline-flex max-w-full min-h-11 min-w-11 items-center justify-center gap-2 rounded-[2px] border border-hairline-strong bg-paper-canvas px-3.5 py-2 text-sm font-medium text-ink-primary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Volume2 className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {speech.isSpeaking && speakingTarget === 'word'
                    ? '播放中…'
                    : '朗讀'}
                </span>
              </button>
            </div>

            <p className="mt-4 text-base sm:text-lg text-ink-primary leading-relaxed">
              {entry.zhMeaning}
            </p>
          </div>

          {/* Band 8 Upgrade Anchor (hairline-ruled, zero nested cards) */}
          <div className="border-t border-hairline-default pt-3.5 space-y-1">
            <p className="type-caption text-ink-tertiary">Band 8</p>
            <p lang="en" className="text-base font-medium text-pine-ink leading-snug">
              {entry.upgradeFrom}
            </p>
          </div>

          {/* Collocations & Paraphrases (hairline-divided 2-col ledger; collapsible on mobile) */}
          <div className="border-t border-hairline-default pt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="type-caption text-ink-tertiary">搭配</h3>
              <ul className="mt-1.5 space-y-1">
                {entry.collocations.slice(0, 2).map((collocation) => (
                  <li
                    key={collocation}
                    lang="en"
                    className="text-base text-ink-primary leading-snug"
                  >
                    {collocation}
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden sm:block">
              <h3 className="type-caption text-ink-tertiary">同義</h3>
              <ul className="mt-1.5 space-y-1">
                {entry.paraphrases.slice(0, 2).map((para) => (
                  <li
                    key={para}
                    lang="en"
                    className="text-base text-ink-secondary leading-snug"
                  >
                    {para}
                  </li>
                ))}
              </ul>
            </div>

            <div className="sm:hidden">
              <button
                type="button"
                aria-expanded={showMobileLearnParaphrases}
                onClick={() => setShowMobileLearnParaphrases((v) => !v)}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink-secondary cursor-pointer"
              >
                <span>同義 ({entry.paraphrases.length})</span>
                <ChevronDown
                  className={[
                    'size-4 transition-transform duration-150 motion-reduce:transition-none',
                    showMobileLearnParaphrases ? 'rotate-180' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
              {showMobileLearnParaphrases && (
                <ul className="mt-1.5 space-y-1">
                  {entry.paraphrases.map((para) => (
                    <li
                      key={para}
                      lang="en"
                      className="text-base text-ink-secondary leading-snug"
                    >
                      {para}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* IELTS Example Sentence (strictly sans-serif, never Bodoni Moda) */}
          <div className="border-t border-hairline-default pt-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="type-caption text-ink-tertiary">例句</h3>
              <button
                type="button"
                aria-label="朗讀例句"
                onClick={() => speakForTarget('example', entry.exampleSentence)}
                disabled={!speech.isSupported}
                className="inline-flex max-w-full min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[2px] border border-transparent px-2.5 py-1.5 text-sm font-medium text-ink-secondary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover hover:text-ink-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Volume2 className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {speech.isSpeaking && speakingTarget === 'example'
                    ? '播放中…'
                    : '朗讀'}
                </span>
              </button>
            </div>
            <p lang="en" className="type-body font-sans text-ink-primary max-w-[65ch]">
              {entry.exampleSentence}
            </p>
          </div>

          <div className="pt-1">
            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={() => switchLearnPhase('mcq')}
              className="min-h-12 py-3 text-base rounded-[2px]"
            >
              開始測試
            </Button>
          </div>
        </div>
      )}

      {/* STAGE 1B: Box 0 Immediate 4-Choice MCQ (zero layout jump: meaning + 4 options stay in place) */}
      {stage === 'learn_mcq' && learnPhase === 'mcq' && (
        <div className="pt-4 space-y-4">
          <p className="text-sm font-medium text-ink-secondary">{entry.zhMeaning}</p>

          <ClozeSentenceText
            sentence={entry.clozeSentence}
            filledWord={blankWord}
            state={blankState}
          />

          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2"
            role="group"
            aria-label="選擇填入空格嘅詞彙"
          >
            {mcqOptions.map((option, idx) => {
              const isCorrectOption = option === entry.clozeAnswer;
              const isSelectedOption = selectedMcq === option;
              const isCorrectRevealed = showAnswerPanel && isCorrectOption;
              const isWrongSelected = showAnswerPanel && isSelectedOption && !isCorrectOption;
              const isUnpickedDistractor =
                showAnswerPanel && !isCorrectOption && !isSelectedOption;

              const optionStateClass = !showAnswerPanel
                ? 'border-hairline-default bg-paper-canvas text-ink-primary cursor-pointer ui-pressable hover:bg-paper-hover hover:border-hairline-strong'
                : isCorrectRevealed
                  ? 'border-status-ok-border bg-status-ok-bg text-status-ok-text cursor-default'
                  : isWrongSelected
                    ? 'border-status-err-border bg-status-err-bg text-status-err-text cursor-default'
                    : 'border-hairline-subtle bg-paper-canvas text-ink-secondary opacity-45 cursor-default';

              const keycapClass = !showAnswerPanel
                ? 'border-hairline-default bg-paper-surface text-ink-secondary'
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
                  key={option}
                  type="button"
                  lang="en"
                  disabled={showAnswerPanel}
                  data-mcq-state={mcqStateAttr}
                  onClick={() => handleSelectMcq(option)}
                  className={[
                    'flex min-h-11 items-center gap-3 rounded-[2px] border px-3.5 py-2.5 text-left text-base font-medium motion-reduce:transition-none',
                    optionStateClass,
                  ].join(' ')}
                >
                  <span
                    className={[
                      'inline-flex size-6 shrink-0 items-center justify-center rounded-[2px] border font-ipa text-xs font-medium tabular-nums-data',
                      keycapClass,
                    ].join(' ')}
                  >
                    {idx + 1}
                  </span>
                  <span className="min-w-0 flex-1 break-words">{option}</span>
                  {isCorrectRevealed && (
                    <CheckCircle2
                      className="size-4 shrink-0 text-status-ok-text"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                  {isWrongSelected && (
                    <XCircle
                      className="size-4 shrink-0 text-status-err-text"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                  {isUnpickedDistractor && <span className="sr-only">未選干擾項</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STAGE 2: Box 1-2 Guided Cloze */}
      {stage === 'cloze_guided' && (
        <div className="pt-5 space-y-5">
          <ClozeSentenceText
            sentence={entry.clozeSentence}
            filledWord={blankWord}
            state={blankState}
          />

          {!showAnswerPanel && (
            <>
              <div className="border-y border-hairline-default py-3.5 space-y-2">
                <p className="text-base font-medium text-ink-primary">{entry.zhMeaning}</p>
                <p lang="en" className="text-sm text-ink-tertiary">
                  {entry.paraphrases.slice(0, 2).join(' / ')}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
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
                    leftIcon={<HelpCircle className="size-4" strokeWidth={1.5} />}
                    onClick={handleRevealMoreLetter}
                    disabled={revealedLetters >= cleanAnswerLetterCount}
                    className="min-h-11 rounded-[2px]"
                  >
                    提示
                  </Button>
                </div>
              </div>

              <form onSubmit={handleSubmitCloze} className="space-y-3">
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
                    placeholder="輸入答案…"
                    className="w-full min-h-12 scroll-mt-24 rounded-none bg-paper-canvas border border-hairline-default border-b-2 border-b-hairline-strong px-3.5 py-2.5 font-sans text-base text-ink-primary focus:border-ink-primary focus:border-b-ink-primary"
                  />
                </div>

                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2.5">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={!typedAnswer.trim()}
                    className="min-h-12 rounded-[2px]"
                  >
                    檢查
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    leftIcon={<Eye className="size-4" strokeWidth={1.5} />}
                    onClick={handleRevealGiveUp}
                    className="min-h-12 rounded-[2px]"
                  >
                    顯示答案
                  </Button>
                </div>

                <p className="hidden sm:block text-center font-ipa text-xs text-ink-muted">
                  Enter · Alt+H · Esc
                </p>
              </form>
            </>
          )}
        </div>
      )}

      {/* STAGE 3: Box 3-5 Audio + Active Typing Cloze (audio bar stays mounted after reveal -> 0px sentence jump) */}
      {stage === 'cloze_audio_type' && (
        <div className="pt-5 space-y-5">
          <div className="border-b border-hairline-default pb-3.5 space-y-2.5">
            {speech.isSupported ? (
              <div className="flex flex-nowrap items-center justify-between gap-2 min-h-11">
                <div className="flex flex-nowrap items-center gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="md"
                    aria-label="播放例句語音"
                    leftIcon={<Volume2 className="size-4" strokeWidth={1.5} />}
                    onClick={() => {
                      speakForTarget('cloze', resolvedClozeSentence);
                      if (!showAnswerPanel) refocusInputOnDesktop();
                    }}
                    className="min-h-11 rounded-[2px]"
                  >
                    {speech.isSpeaking && speakingTarget === 'cloze'
                      ? '播放中…'
                      : '播放'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="0.85x 慢速重播"
                    onClick={() => {
                      speakForTarget('cloze', resolvedClozeSentence, { rate: 0.85 });
                      if (!showAnswerPanel) refocusInputOnDesktop();
                    }}
                    className="min-h-11 rounded-[2px] font-ipa tabular-nums-data"
                  >
                    0.85x
                  </Button>
                </div>

                {!showAnswerPanel && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowAudioZhHint((v) => !v);
                      refocusInputOnDesktop();
                    }}
                    className="rounded-[2px] shrink-0"
                  >
                    {showAudioZhHint ? '隱藏' : '提示'}
                  </Button>
                )}
              </div>
            ) : (
              <p className="text-base text-ink-primary font-medium">
                {entry.zhMeaning}
              </p>
            )}

            {showAudioZhHint && speech.isSupported && (
              <p className="text-base font-medium text-ink-primary pt-2 border-t border-hairline-default">
                {entry.zhMeaning}
              </p>
            )}
          </div>

          <ClozeSentenceText
            sentence={entry.clozeSentence}
            filledWord={blankWord}
            state={blankState}
          />

          {!showAnswerPanel && (
            <form onSubmit={handleSubmitCloze} className="space-y-3">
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
                  placeholder="輸入答案…"
                  className="w-full min-h-12 scroll-mt-24 rounded-none bg-paper-canvas border border-hairline-default border-b-2 border-b-hairline-strong px-3.5 py-2.5 font-sans text-base text-ink-primary focus:border-ink-primary focus:border-b-ink-primary"
                />
              </div>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2.5">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={!typedAnswer.trim()}
                  className="min-h-12 rounded-[2px]"
                >
                  檢查
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  leftIcon={<Eye className="size-4" strokeWidth={1.5} />}
                  onClick={handleRevealGiveUp}
                  className="min-h-12 rounded-[2px]"
                >
                  顯示答案
                </Button>
              </div>

              <p className="hidden sm:block text-center font-ipa text-xs text-ink-muted">
                Enter · Alt+R · Esc
              </p>
            </form>
          )}
        </div>
      )}

      {/* COMPACT CALM ANSWER FOOTER + NORMAL-FLOW LEITNER RATING STRIP + PROGRESSIVE REFERENCE DRAWER */}
      {showAnswerPanel && (
        <div className="mt-4 pt-4 border-t border-hairline-default space-y-3.5 ui-answer-reveal">
          {/* 1. Compact Verdict + Utility Action Row */}
          {wasObjectiveCorrect ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                ref={statusRef}
                tabIndex={-1}
                role="status"
                className={[
                  'flex-1 min-w-0 flex items-center gap-2 rounded-[2px] border px-3 py-2 min-h-11 text-sm font-medium focus:outline-none',
                  statusBoxClass[feedbackTone],
                ].join(' ')}
              >
                <CheckCircle2
                  className="size-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="leading-snug">{feedbackText}</span>
                  {stage !== 'learn_mcq' && (
                    <span className="inline-flex flex-wrap items-baseline gap-x-1.5 text-ink-primary">
                      <span lang="en" className="font-semibold">
                        {entry.word}
                      </span>
                      <span className="font-ipa text-xs text-ink-secondary">
                        {entry.ipa}
                      </span>
                    </span>
                  )}
                  {usedHeavyHints && (
                    <span className="text-xs text-ink-secondary tabular-nums-data">
                      已提示 {revealedLetters}/{cleanAnswerLetterCount} 字母
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => speakForTarget('word', entry.word)}
                  disabled={!speech.isSupported}
                  className="inline-flex max-w-full min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[2px] border border-hairline-strong bg-paper-canvas px-3 py-2 text-sm font-medium text-ink-primary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Volume2 className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{speech.isSpeaking && speakingTarget === 'word' ? '播放中…' : '單字'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakForTarget('example', entry.exampleSentence)}
                  disabled={!speech.isSupported}
                  className="inline-flex max-w-full min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[2px] border border-hairline-default bg-transparent px-3 py-2 text-sm font-medium text-ink-secondary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover hover:text-ink-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Volume2 className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{speech.isSpeaking && speakingTarget === 'example' ? '播放中…' : '例句'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div
                ref={statusRef}
                tabIndex={-1}
                role="status"
                className={[
                  'rounded-[2px] border px-3.5 py-2.5 text-sm font-medium focus:outline-none space-y-2',
                  statusBoxClass[feedbackTone],
                ].join(' ')}
              >
                <div className="flex items-start gap-2">
                  {feedbackTone === 'warn' ? (
                    <AlertCircle
                      className="size-4 shrink-0 mt-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="size-4 shrink-0 mt-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                  <p className="min-w-0 leading-snug">{feedbackText}</p>
                </div>

                {/* Monospace character-level spelling diff for close_typo & wrong */}
                {spellingDiff && (
                  <div
                    data-testid="spelling-diff"
                    className="rounded-[2px] bg-paper-surface border border-hairline-default px-3 py-2 text-xs text-ink-primary space-y-1"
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
                                : 'bg-status-err-bg text-status-err-text rounded-[2px] px-0.5 line-through decoration-1'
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
                                : 'bg-status-ok-bg text-status-ok-text font-semibold rounded-[2px] px-0.5 underline decoration-2'
                            }
                          >
                            {seg.text}
                          </span>
                        ))}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Concise lexical refresher (omit duplicate zhMeaning on Stage 1B MCQ where it stays mounted above) */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span
                    lang="en"
                    className="text-xl font-semibold text-ink-primary leading-tight [overflow-wrap:anywhere]"
                  >
                    {entry.word}
                  </span>
                  <span className="font-ipa text-xs text-ink-tertiary">{entry.ipa}</span>
                  <span className="text-xs text-ink-tertiary">
                    Band 8 ·{' '}
                    <span lang="en" className="font-medium text-pine-ink">
                      {entry.upgradeFrom}
                    </span>
                  </span>
                </div>
                {stage !== 'learn_mcq' && (
                  <p className="text-sm text-ink-secondary leading-snug">
                    {entry.zhMeaning}
                  </p>
                )}
              </div>

              {/* Grouped inline action strip: 單字 + 例句 + 問 Gemini 點解錯 */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => speakForTarget('word', entry.word)}
                  disabled={!speech.isSupported}
                  className="inline-flex max-w-full min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[2px] border border-hairline-strong bg-paper-canvas px-2.5 sm:px-3 py-2 text-sm font-medium text-ink-primary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Volume2 className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{speech.isSpeaking && speakingTarget === 'word' ? '播放中…' : '單字'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakForTarget('example', entry.exampleSentence)}
                  disabled={!speech.isSupported}
                  className="inline-flex max-w-full min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[2px] border border-hairline-default bg-transparent px-2.5 sm:px-3 py-2 text-sm font-medium text-ink-secondary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover hover:text-ink-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Volume2 className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{speech.isSpeaking && speakingTarget === 'example' ? '播放中…' : '例句'}</span>
                </button>
                {isWrongAnswerRevealed && (
                  <button
                    type="button"
                    onClick={() => void handleAskGeminiWrong()}
                    disabled={geminiStatus === 'copying'}
                    className="inline-flex max-w-full min-h-11 items-center justify-center gap-1.5 rounded-none border border-hairline-default bg-paper-canvas px-2.5 sm:px-3 py-2 text-sm font-medium text-ink-primary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover hover:border-hairline-strong disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ArrowUpRight
                      className="size-4 shrink-0 text-ink-secondary"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>問 Gemini 點解錯</span>
                  </button>
                )}
                {geminiStatusMessage && (
                  <p
                    aria-live="polite"
                    className={[
                      'w-full text-xs leading-snug',
                      geminiStatus === 'failed'
                        ? 'text-status-err-text'
                        : 'text-ink-secondary',
                    ].join(' ')}
                  >
                    {geminiStatusMessage}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 2. Normal-Flow 3-Button Architectural Leitner Rating Strip (zero sticky clipping) */}
          <div className="border-t border-hairline-strong pt-3.5 space-y-2">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,4.5rem),1fr))] gap-2">
              <button
                type="button"
                onClick={() => onGrade('again', wasObjectiveCorrect)}
                className={[
                  'min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-14 rounded-[2px] border px-1.5 sm:px-2 py-2.5',
                  'cursor-pointer ui-pressable motion-reduce:transition-none',
                  recommendedRating === 'again'
                    ? 'bg-status-err-solid border-status-err-solid text-on-accent font-semibold hover:opacity-90'
                    : 'bg-paper-surface border-hairline-default text-status-err-text hover:bg-status-err-bg hover:border-status-err-border',
                ].join(' ')}
              >
                <span
                  className={[
                    'text-sm leading-tight',
                    recommendedRating === 'again' ? 'font-semibold' : 'font-medium',
                  ].join(' ')}
                >
                  重溫{' '}
                  <kbd className="hidden sm:inline font-ipa text-[11px]">
                    [1]
                  </kbd>
                </span>
                <span className="max-w-full whitespace-normal break-words font-sans text-[11px] sm:text-xs tabular-nums-data leading-tight text-center">
                  {previewIntervalLabel(progress, 'again', requeuedThisSession)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onGrade('hard', wasObjectiveCorrect)}
                className={[
                  'min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-14 rounded-[2px] border px-1.5 sm:px-2 py-2.5',
                  'cursor-pointer ui-pressable motion-reduce:transition-none',
                  recommendedRating === 'hard'
                    ? 'bg-status-warn-bg border-status-warn-text text-status-warn-text ring-1 ring-status-warn-text font-semibold'
                    : 'bg-paper-surface border-hairline-default text-status-warn-text hover:bg-status-warn-bg hover:border-status-warn-border',
                ].join(' ')}
              >
                <span
                  className={[
                    'text-sm leading-tight',
                    recommendedRating === 'hard' ? 'font-semibold' : 'font-medium',
                  ].join(' ')}
                >
                  有啲難{' '}
                  <kbd className="hidden sm:inline font-ipa text-[11px]">
                    [2]
                  </kbd>
                </span>
                <span className="max-w-full whitespace-normal break-words font-sans text-[11px] sm:text-xs tabular-nums-data leading-tight text-center">
                  {previewIntervalLabel(progress, 'hard', requeuedThisSession)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onGrade('good', wasObjectiveCorrect)}
                className={[
                  'min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-14 rounded-[2px] border px-1.5 sm:px-2 py-2.5',
                  'cursor-pointer ui-pressable motion-reduce:transition-none',
                  recommendedRating === 'good'
                    ? 'bg-pine-solid border-pine-solid text-on-accent font-semibold hover:bg-pine-hover'
                    : 'bg-paper-surface border-hairline-default text-pine-ink hover:bg-pine-tint hover:border-pine-tint-border',
                ].join(' ')}
              >
                <span
                  className={[
                    'text-sm leading-tight',
                    recommendedRating === 'good' ? 'font-semibold' : 'font-medium',
                  ].join(' ')}
                >
                  識晒{' '}
                  <kbd className="hidden sm:inline font-ipa text-[11px]">
                    [3]
                  </kbd>
                </span>
                <span className="max-w-full whitespace-normal break-words font-sans text-[11px] sm:text-xs tabular-nums-data leading-tight text-center">
                  {previewIntervalLabel(progress, 'good', requeuedThisSession)}
                </span>
              </button>
            </div>

            <p className="hidden sm:block text-center font-ipa text-xs text-ink-muted">
              1–3 · R · Space
            </p>
          </div>

          {/* 3. Progressive Disclosure Reference Drawer (collapsed by default, expands cleanly downward) */}
          <div className="border-t border-hairline-default pt-1.5">
            <button
              type="button"
              aria-expanded={showDetails}
              aria-controls={detailsPanelId}
              onClick={() => setShowDetails((prev) => !prev)}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[2px] px-1 py-2 text-left text-xs sm:text-sm font-medium text-ink-secondary cursor-pointer ui-pressable ui-hover-surface motion-reduce:transition-none hover:text-ink-primary"
            >
              <span className="min-w-0 truncate">
                {showDetails ? '收起詳情' : '展開詳情 · 例句／搭配／詞族／貼士'}
              </span>
              <ChevronDown
                className={[
                  'size-4 shrink-0 text-ink-tertiary transition-transform duration-150 motion-reduce:transition-none',
                  showDetails ? 'rotate-180 text-ink-primary' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>

            {showDetails && (
              <div
                id={detailsPanelId}
                className="mt-2 border-t border-hairline-default pt-3 space-y-3 text-sm"
              >
                {wasObjectiveCorrect && (
                  <div className="space-y-1.5">
                    {stage === 'learn_mcq' && (
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <span lang="en" className="text-lg font-semibold text-ink-primary">
                          {entry.word}
                        </span>
                        <span className="font-ipa text-xs text-ink-tertiary">
                          {entry.ipa}
                        </span>
                      </div>
                    )}
                    {stage !== 'learn_mcq' && (
                      <p className="text-sm text-ink-primary leading-relaxed">
                        {entry.zhMeaning}
                      </p>
                    )}
                    <p className="text-sm text-ink-secondary">
                      <span className="text-xs font-medium text-ink-tertiary mr-2">Band 8</span>
                      <span lang="en" className="font-medium text-pine-ink">
                        {entry.upgradeFrom}
                      </span>
                    </p>
                  </div>
                )}

                <div
                  className={[
                    'space-y-1',
                    wasObjectiveCorrect ? 'border-t border-hairline-default pt-3' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <p className="type-caption text-ink-tertiary">例句</p>
                  <p
                    lang="en"
                    className="font-sans text-sm sm:text-base leading-relaxed text-ink-primary max-w-[65ch]"
                  >
                    {entry.exampleSentence}
                  </p>
                </div>

                <div className="arch-ledger divide-y divide-hairline-default border-y border-hairline-default">
                  <div className="py-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="min-w-0">
                      <p className="type-caption text-ink-tertiary">搭配</p>
                      <p lang="en" className="mt-1 text-sm text-ink-primary leading-snug">
                        {entry.collocations.join(' · ')}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="type-caption text-ink-tertiary">同義</p>
                      <p lang="en" className="mt-1 text-sm text-ink-secondary leading-snug">
                        {entry.paraphrases.join(' · ')}
                      </p>
                    </div>
                  </div>

                  {wordFamilyItems.length > 0 && (
                    <div className="py-2.5 flex flex-col sm:flex-row sm:gap-4">
                      <span className="w-16 shrink-0 text-xs font-medium text-ink-tertiary">
                        詞族
                      </span>
                      <p className="text-sm text-ink-secondary">
                        {wordFamilyItems.map((wf, idx) => (
                          <span key={wf.label}>
                            {idx > 0 ? ' · ' : ''}
                            <span>{wf.label} </span>
                            <span lang="en">{wf.value}</span>
                          </span>
                        ))}
                      </p>
                    </div>
                  )}

                  <div className="py-2.5 flex flex-col sm:flex-row sm:gap-4">
                    <span className="w-16 shrink-0 text-xs font-medium text-ink-tertiary inline-flex items-center gap-1.5">
                      <Lightbulb
                        className="size-3.5 shrink-0 text-pine-ink"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>貼士</span>
                    </span>
                    <p className="text-sm text-ink-primary leading-relaxed">
                      {entry.ieltsTip}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
