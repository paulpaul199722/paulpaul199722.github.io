import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  RotateCcw,
  Settings2,
  Shuffle,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { TOPIC_LIST, TOPIC_META, VOCAB_LIST } from '../../data/vocab';
import { useRecorder } from '../../hooks/useRecorder';
import { useSpeech } from '../../hooks/useSpeech';
import {
  buildIeltsExaminerPrompt,
  requestByokAiReview,
  type AiReviewErrorCode,
} from '../../lib/aiReview';
import { formatLocalDate, pickSundayWords } from '../../lib/srs';
import { analyzeUsedTargetWords, countEnglishWords } from '../../lib/textMatch';
import type { TopicId, WritingEntry } from '../../types/ielts';
import {
  Badge,
  Button,
  MarkdownView,
  POS_LABELS,
  ProgressBar,
  Tabs,
} from '../../components/ui';
import { SpeakingPracticeSection } from './SpeakingPracticeSection';
import { SundayHistoryList } from './SundayHistoryList';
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
  { id: 'writing', label: '寫作練習（80 字）' },
  { id: 'speaking', label: '屋企開口練（1 分鐘）' },
];

type PendingConfirmAction =
  | { type: 'topic'; topic: TopicId }
  | { type: 'prompt'; promptIdx: number }
  | { type: 'reroll' }
  | { type: 'reset_words' }
  | { type: 'new_draft' }
  | { type: 'load_entry'; entry: WritingEntry };

interface StudioNotice {
  tone: 'ok' | 'pine' | 'warn';
  message: string;
}

interface AiErrorState {
  message: string;
  code?: AiReviewErrorCode;
  missingKey?: boolean;
}

export function SundayStudioView({ onOpenSyncModal }: SundayStudioViewProps) {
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

  const [expandedChipId, setExpandedChipId] = useState<string | null>(null);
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

  const fallbackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const copyBtnTimerRef = useRef<number | null>(null);
  const copiedFeedbackTimerRef = useRef<number | null>(null);
  const profileRef = useRef(state.settings.profileId);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const aiFeedbackRef = useRef<HTMLDivElement | null>(null);
  const confirmBarRef = useRef<HTMLDivElement | null>(null);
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

  // Dismiss expanded chip panel with Escape key
  useEffect(() => {
    if (!expandedChipId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExpandedChipId(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [expandedChipId]);

  // Reload profile-scoped working draft when active profile changes
  useEffect(() => {
    if (profileRef.current === state.settings.profileId) return;
    profileRef.current = state.settings.profileId;
    const nextDraft = loadSundayDraft(state.settings.profileId);

    stopActiveMicAndTimer();
    setPendingAction(null);
    setConfirmDeleteId(null);
    setExpandedChipId(null);
    setStudioNotice(null);
    setAiError(null);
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

  const expandedWord = useMemo(
    () => targetWords.find((w) => w.id === expandedChipId) ?? null,
    [expandedChipId, targetWords],
  );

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
      setPendingAction(null);
      setExpandedChipId(null);
      setAiError(null);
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
            message: '已載入該口說紀錄嘅 5 個目標詞，可直接寫成約 80 字短文。',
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
            message: '已載入過往草稿，你可以繼續修訂再保存。',
          });
        }
        setMode('writing');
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
    [loadedTargetWordIds, showTimedNotice, state.settings.profileId, stopActiveMicAndTimer],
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
    if (nextMode !== 'speaking') {
      stopActiveMicAndTimer();
    }
    setPendingAction(null);
    setMode(nextMode);
  };

  const handleSpeakText = (targetId: string, text: string) => {
    if (!speechSupported) return;
    if (isSpeaking && speakingTargetId === targetId) {
      stopSpeech();
      setSpeakingTargetId(null);
      return;
    }
    setSpeakingTargetId(targetId);
    speak(text);
  };

  const handleSaveWriting = () => {
    if (!content.trim()) return;
    persistWritingEntry();
    showTimedNotice({
      tone: 'ok',
      message: '已保存至本週紀錄並納入產出 KPI。',
    });
  };

  const buildCurrentPromptText = () =>
    buildIeltsExaminerPrompt({
      topicLabel: `${topicMeta.label} (${topicMeta.enLabel})`,
      promptTitle: `${activePrompt.title} — ${activePrompt.question}`,
      angleHint: activePrompt.angleHint,
      targetWords,
      usedWords: matchAnalysis.usedWordIds,
      content,
      wordCount,
    });

  const handleCopyPrompt = async () => {
    if (!content.trim()) {
      showTimedNotice({
        tone: 'warn',
        message: '請先輸入短文內容，再複製 IELTS 批改 Prompt。',
      });
      textareaRef.current?.focus();
      return;
    }

    const promptText = buildCurrentPromptText();
    const ok = await copyTextSafely(promptText);
    if (ok) {
      setCopyJustSucceeded(true);
      showTimedNotice(
        {
          tone: 'pine',
          message:
            '已複製完整考官批改 Prompt（含題目、思路、5 個目標詞及你嘅草稿），可直接貼入 ChatGPT / Gemini / Claude 批改。',
        },
        3000,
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
        message: '無法自動寫入剪貼簿，請檢查瀏覽器權限或手動複製短文內容。',
      });
    }
  };

  const handleByokReview = async () => {
    setAiError(null);
    const trimmedKey = state.settings.aiApiKeyLocalOnly.trim();
    if (!trimmedKey) {
      setAiError({
        message:
          '未設定本機 AI API Key。你可以直接使用「一鍵複製 IELTS 批改 Prompt」，或者先填入本機專用 Key。',
        code: 'missing_key',
        missingKey: true,
      });
      return;
    }

    if (!content.trim()) {
      setAiError({ message: '請先輸入短文內容，再送出 AI 即場批改。' });
      textareaRef.current?.focus();
      return;
    }

    setAiLoading(true);
    const promptText = buildCurrentPromptText();

    const result = await requestByokAiReview({
      provider: state.settings.aiProvider,
      apiKey: trimmedKey,
      model: state.settings.aiModel,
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
    showTimedNotice({
      tone: 'ok',
      message: 'AI 批改完成，評語已一併保存至紀錄。',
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
    setSpokenCueIds([]);
    clearSundayDraft(state.settings.profileId);
    setSpeakingSavedNotice('已記錄今輪口說練習至產出紀錄及本週 KPI。');
  };

  const hasLocalAiKey = state.settings.aiApiKeyLocalOnly.trim().length > 0;
  const providerLabel = state.settings.aiProvider === 'gemini' ? 'Gemini' : 'OpenAI';

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="type-title">週日 5 詞主動產出 Studio</h1>
          <p className="mt-1.5 type-body text-ink-secondary max-w-[65ch]">
            將今個星期見過嘅同主題詞彙，寫成約 80 字 IELTS 論證段落再開口練 1 分鐘。
          </p>
        </div>
      </header>

      {/* Topic, Re-roll & Prompt Controls */}
      <section className="arch-section space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="w-full min-w-0 sm:w-auto sm:flex-1 sm:min-w-[14rem] sm:max-w-xs">
            <label htmlFor="sunday-topic-select" className="block type-label mb-1.5">
              主題範疇（同主題 5 詞配對）
            </label>
            <div className="relative">
              <select
                id="sunday-topic-select"
                value={selectedTopic}
                onChange={(e) =>
                  requestGuardedAction({
                    type: 'topic',
                    topic: e.target.value as TopicId,
                  })
                }
                className="w-full min-h-11 appearance-none rounded-[2px] bg-paper-surface border border-hairline-strong focus:border-ink-primary pl-3 pr-9 py-2 text-base text-ink-primary cursor-pointer"
              >
                {TOPIC_LIST.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.label}（{topic.enLabel}）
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
              variant="secondary"
              size="md"
              leftIcon={<Shuffle className="size-4" />}
              onClick={() => requestGuardedAction({ type: 'reroll' })}
            >
              換一組 5 個詞
            </Button>

            {wordBatch.isCustomLoaded ? (
              <Badge tone="pine" size="md">
                已載入紀錄原詞組
              </Badge>
            ) : wordBatch.totalBatches > 1 ? (
              <span className="font-sans text-xs font-medium text-ink-tertiary tabular-nums-data px-1">
                第 {wordBatch.batchIndex} / {wordBatch.totalBatches} 組
              </span>
            ) : null}

            {(wordBatch.isRerolled || wordBatch.isCustomLoaded) && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="size-3.5" />}
                onClick={() => requestGuardedAction({ type: 'reset_words' })}
              >
                重設本週推薦
              </Button>
            )}
          </div>
        </div>

        {/* Inline Dirty-Draft Protection Bar */}
        {pendingAction && (
          <div
            ref={confirmBarRef}
            role="alertdialog"
            aria-label="草稿尚未保存確認"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] bg-status-warn-bg border border-status-warn-border px-4 py-3 text-sm text-status-warn-text"
          >
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {pendingAction.type === 'new_draft'
                  ? '草稿尚未保存，確定開新草稿？'
                  : '草稿尚未保存，確定切換／開新草稿？'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPendingAction(null)}
              >
                繼續編輯
              </Button>
              {content.trim() && pendingAction.type !== 'new_draft' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    persistWritingEntry();
                    executeAction(pendingAction);
                  }}
                >
                  先保存再切換
                </Button>
              )}
              <Button
                variant="danger"
                size="sm"
                onClick={() => executeAction(pendingAction)}
              >
                {pendingAction.type === 'new_draft' ? '捨棄並開新草稿' : '捨棄並切換'}
              </Button>
            </div>
          </div>
        )}

        {/* Mini IELTS Task 2 Prompt (single clean 1/2/3 switcher) */}
        <div className="border-y border-hairline-default bg-paper-surface px-4 py-4 sm:px-5 sm:py-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <Badge tone="pine" size="sm">
                {topicMeta.label}
              </Badge>
              <h2 className="type-section">{activePrompt.title}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 max-w-full min-w-0" role="group" aria-label="切換同主題題目">
              <span className="text-xs text-ink-tertiary mr-0.5 hidden sm:inline">題目</span>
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
                      'min-h-11 min-w-11 rounded-[2px] border px-2.5 text-sm font-medium cursor-pointer ui-pressable font-ipa tabular-nums-data',
                      selected
                        ? 'bg-ink-primary text-on-accent border-ink-primary'
                        : 'bg-paper-canvas text-ink-secondary border-hairline-default hover:border-ink-primary hover:text-ink-primary',
                    ].join(' ')}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-3 type-body font-medium text-ink-primary max-w-[68ch]">
            {activePrompt.question}
          </p>
          <p className="mt-2 type-body text-ink-secondary max-w-[68ch]">
            思路提示：{activePrompt.angleHint}
          </p>
        </div>

        {/* Mode Toggle */}
        <Tabs
          items={STUDIO_MODE_TABS}
          value={mode}
          onChange={handleModeChange}
          ariaLabel="選擇週日練習模式"
          variant="underline"
          fullWidth
        />

        {mode === 'writing' ? (
          <div className="space-y-5">
            {/* 5 Live Inflection Target Word Chips (always right above the writing textarea) */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="type-label">
                  目標詞彙（自動偵測詞形變化，點擊睇搭配與讀音）
                </span>
                <span className="font-sans text-xs text-ink-tertiary tabular-nums-data">
                  已用 {matchAnalysis.usedWordIds.length} / {targetWords.length} 詞
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {targetWords.map((entry) => {
                  const isUsed = usedWordSet.has(entry.id);
                  const isExpanded = expandedChipId === entry.id;
                  const isRecent = recentSet.has(entry.id);
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedChipId((prev) => (prev === entry.id ? null : entry.id))
                      }
                      className={[
                        'inline-flex min-h-11 max-w-full min-w-0 items-center gap-2 rounded-[2px] border px-3.5 py-2 text-sm font-medium cursor-pointer ui-pressable',
                        isUsed
                          ? 'bg-status-ok-bg text-status-ok-text border-status-ok-border'
                          : isExpanded
                            ? 'bg-paper-recessed text-ink-primary border-ink-primary'
                            : 'bg-paper-surface text-ink-primary border-hairline-strong hover:bg-paper-hover',
                        isExpanded
                          ? isUsed
                            ? 'ring-1 ring-status-ok-text'
                            : 'ring-1 ring-ink-primary'
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {isUsed && <Check className="size-4 shrink-0" aria-hidden="true" />}
                      <span lang="en" className="font-sans text-base font-medium break-words">
                        {entry.word}
                      </span>
                      {isRecent && !isUsed && (
                        <span className="text-xs text-ink-tertiary">新學</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Essay Editor */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label htmlFor="sunday-essay-textarea" className="type-label">
                  短文輸入（目標約 80 字）
                </label>
                <span className="font-sans text-sm font-medium text-ink-secondary tabular-nums-data">
                  {wordCount} / {WRITING_WORD_GOAL} 字
                </span>
              </div>

              <textarea
                ref={textareaRef}
                id="sunday-essay-textarea"
                name="sundayEssay"
                data-editor-focused="true"
                autoComplete="off"
                rows={8}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  setStudioNotice(null);
                  setPendingAction(null);
                }}
                placeholder="嘗試用上面 5 個同主題詞彙，針對題目寫一段約 80 字嘅學術論證段落…"
                className="w-full min-h-[210px] resize-none sm:resize-y rounded-[2px] bg-paper-surface border border-hairline-strong focus:border-ink-primary p-4 sm:p-5 text-base leading-[1.75] text-ink-primary"
              />

              <ProgressBar
                value={wordCount}
                max={WRITING_WORD_GOAL}
                label="80 字短文進度"
                tone={wordCount >= WRITING_WORD_GOAL ? 'ok' : 'pine'}
                size="sm"
                className="mt-2.5"
              />
            </div>

            {/* Expanded Chip Detail placed BELOW textarea so mobile editor stays visible */}
            {expandedWord && (
              <div
                aria-label={`${expandedWord.word} 詞彙詳情`}
                className="rounded-[2px] bg-paper-surface border border-hairline-strong p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <span lang="en" className="type-ledger-word text-xl text-ink-primary break-words">
                        {expandedWord.word}
                      </span>
                      <span className="font-ipa text-xs text-ink-tertiary">
                        {expandedWord.ipa}
                      </span>
                      <Badge tone="neutral" size="sm">
                        {POS_LABELS[expandedWord.pos]}
                      </Badge>
                      <Badge tone="pine" size="sm">
                        Band {expandedWord.band}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={!speechSupported}
                      leftIcon={<Volume2 className="size-4" />}
                      aria-label={
                        isSpeaking && speakingTargetId === `chip:${expandedWord.id}`
                          ? `停止朗讀 ${expandedWord.word}`
                          : `朗讀 ${expandedWord.word}`
                      }
                      onClick={() =>
                        handleSpeakText(`chip:${expandedWord.id}`, expandedWord.word)
                      }
                      className={
                        isSpeaking && speakingTargetId === `chip:${expandedWord.id}`
                          ? 'bg-pine-tint text-pine-ink border-pine-tint-border'
                          : ''
                      }
                    >
                      {isSpeaking && speakingTargetId === `chip:${expandedWord.id}`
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
                  {expandedWord.zhMeaning}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {expandedWord.collocations.map((col, idx) => {
                    const colId = `col:${expandedWord.id}:${idx}`;
                    const colActive = isSpeaking && speakingTargetId === colId;
                    return (
                      <button
                        key={col}
                        type="button"
                        disabled={!speechSupported}
                        aria-label={`朗讀搭配 ${col}`}
                        onClick={() => handleSpeakText(colId, col)}
                        className={[
                          'inline-flex min-h-11 max-w-full min-w-0 pointer-fine:min-h-9 items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-sm text-left whitespace-normal break-words cursor-pointer ui-pressable',
                          colActive
                            ? 'bg-pine-tint text-pine-ink border-pine-tint-border'
                            : 'bg-paper-canvas text-ink-secondary border-hairline-default hover:bg-paper-hover hover:text-ink-primary',
                        ].join(' ')}
                      >
                        <Volume2 className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
                        <span>{col}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-hairline-default pt-2.5">
                  <p className="type-caption">
                    可自動配對詞形：<span className="font-ipa">{expandedWord.acceptedForms.join(' / ')}</span>
                  </p>
                  {!speechSupported && (
                    <span className="type-caption">此瀏覽器不支援語音朗讀</span>
                  )}
                </div>
              </div>
            )}

            {/* Primary Save & Dual-Track AI Review Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline-default pt-4">
              <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  size="md"
                  disabled={!content.trim()}
                  onClick={handleSaveWriting}
                >
                  保存短文
                </Button>
                {(content.trim() || activeEntryId) && (
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => requestGuardedAction({ type: 'new_draft' })}
                  >
                    開新草稿
                  </Button>
                )}
              </div>

              <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="md"
                  leftIcon={
                    copyJustSucceeded ? (
                      <Check className="size-4" />
                    ) : (
                      <Copy className="size-4" />
                    )
                  }
                  onClick={handleCopyPrompt}
                >
                  {copyJustSucceeded ? '已複製 Prompt' : '一鍵複製 IELTS 批改 Prompt'}
                </Button>

                <Button
                  variant="secondary"
                  size="md"
                  loading={aiLoading}
                  leftIcon={<Sparkles className="size-4" />}
                  onClick={handleByokReview}
                >
                  {aiLoading ? '批改中…' : 'AI 即場批改（BYOK）'}
                </Button>

                {hasLocalAiKey && (
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Settings2 className="size-3.5" />}
                    onClick={() => onOpenSyncModal('ai')}
                  >
                    AI 設定（{providerLabel} · {state.settings.aiModel}）
                  </Button>
                )}
              </div>
            </div>

            {/* Quiet inline key setup link when no local key exists */}
            {!hasLocalAiKey && !aiError && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-tertiary">
                <span>無需 API Key 亦可用「一鍵複製 IELTS 批改 Prompt」；</span>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<KeyRound className="size-3.5" />}
                  onClick={() => onOpenSyncModal('ai')}
                  className="text-pine-ink"
                >
                  設定本機 AI Key（僅存於此裝置）
                </Button>
              </div>
            )}

            {/* Unified Transient Status Notice (never stacks save + copy alerts) */}
            {studioNotice && (
              <p
                role={studioNotice.tone === 'warn' ? 'alert' : 'status'}
                aria-live="polite"
                className={[
                  'rounded-[2px] border px-3.5 py-2.5 text-sm',
                  studioNotice.tone === 'ok'
                    ? 'bg-status-ok-bg border-status-ok-border text-status-ok-text'
                    : studioNotice.tone === 'pine'
                      ? 'bg-pine-tint border-pine-tint-border text-pine-ink'
                      : 'bg-status-warn-bg border-status-warn-border text-status-warn-text',
                ].join(' ')}
              >
                {studioNotice.message}
              </p>
            )}

            {aiError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] bg-status-warn-bg border border-status-warn-border px-3.5 py-3 text-sm text-status-warn-text"
              >
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{aiError.message}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                  {(aiError.code === 'rate_limit' ||
                    aiError.code === 'network' ||
                    aiError.code === 'timeout' ||
                    aiError.code === 'empty_response') && (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Copy className="size-3.5" />}
                      onClick={handleCopyPrompt}
                    >
                      一鍵複製 IELTS 批改 Prompt
                    </Button>
                  )}
                  {(aiError.missingKey || aiError.code === 'api_error') && (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<KeyRound className="size-4" />}
                      onClick={() => onOpenSyncModal('ai')}
                    >
                      前往 AI 設定
                    </Button>
                  )}
                </div>
              </div>
            )}

            {aiFeedback && (
              <div
                ref={aiFeedbackRef}
                className="scroll-mt-20 min-w-0 border-t border-ink-primary border-x border-b border-x-hairline-default border-b-hairline-default bg-paper-surface p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline-default pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="ok" size="sm">
                      AI 考官批改結果
                    </Badge>
                    <span className="font-ipa text-xs text-ink-tertiary">
                      {providerLabel} · {state.settings.aiModel}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={
                      copiedAiFeedback ? (
                        <Check className="size-3.5" />
                      ) : (
                        <Copy className="size-3.5" />
                      )
                    }
                    onClick={() => {
                      void copyTextSafely(aiFeedback).then((ok) => {
                        if (ok) {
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
                    }}
                  >
                    {copiedAiFeedback ? '已複製評語' : '複製評語'}
                  </Button>
                </div>

                <MarkdownView content={aiFeedback} />
              </div>
            )}
          </div>
        ) : (
          <SpeakingPracticeSection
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
            speakingTargetId={isSpeaking ? speakingTargetId : null}
            speechSupported={speechSupported}
            onSpeakWord={(entry) =>
              handleSpeakText(`spk:${entry.id}`, entry.word)
            }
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
          />
        )}
      </section>

      {/* Saved Output History */}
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
