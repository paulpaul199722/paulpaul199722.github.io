import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mic, RotateCcw, Square, Volume2 } from 'lucide-react';
import { Badge, Button, POS_LABELS, ProgressBar } from '../../components/ui';
import type { UseRecorderReturn } from '../../hooks/useRecorder';
import { useSpeech } from '../../hooks/useSpeech';
import {
  buildGeminiLiveSpeakingPrompt,
  handoffToGemini,
  normalizeGeminiSkillName,
} from '../../lib/geminiHandoff';
import type {
  AccentLocale,
  SpeechRate,
  TopicId,
  VocabEntry,
} from '../../types/ielts';
import { formatTimerClock } from './sundayHelpers';

export interface SpeakingPracticeSectionProps {
  topic: TopicId;
  topicLabel: string;
  promptTitle: string;
  promptQuestion: string;
  geminiSkillName?: string;
  userNotes?: string;
  accent: AccentLocale;
  speechRate: SpeechRate;
  targetWords: VocabEntry[];
  spokenCueIds: string[];
  onToggleCueWord: (wordId: string) => void;
  recorder: UseRecorderReturn;
  fallbackRunning: boolean;
  fallbackRemaining: number;
  fallbackCompleted: boolean;
  dismissedRecorderError: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onResetRecording: () => void;
  onToggleFallbackTimer: () => void;
  onResetFallbackTimer: () => void;
  onSaveSpeakingLog: () => void;
  speakingSavedNotice: string | null;
  onClearSpeakingSavedNotice?: () => void;
}

interface LiveHandoffNotice {
  tone: 'pine' | 'warn';
  message: string;
}

/**
 * 1-Minute At-Home Speaking practice view with above-the-fold timer/recording bar,
 * Gemini Live speaking prompt handoff, Kokoro British pronunciation cue cards,
 * and KPI completion logging.
 */
export function SpeakingPracticeSection({
  topic,
  topicLabel,
  promptTitle,
  promptQuestion,
  geminiSkillName,
  userNotes,
  accent,
  speechRate,
  targetWords,
  spokenCueIds,
  onToggleCueWord,
  recorder,
  fallbackRunning,
  fallbackRemaining,
  fallbackCompleted,
  dismissedRecorderError,
  onStartRecording,
  onStopRecording,
  onResetRecording,
  onToggleFallbackTimer,
  onResetFallbackTimer,
  onSaveSpeakingLog,
  speakingSavedNotice,
  onClearSpeakingSavedNotice,
}: SpeakingPracticeSectionProps) {
  const {
    isSupported: speechSupported,
    isSpeaking,
    activeAudioKey,
    speak,
    stop: stopSpeech,
  } = useSpeech({
    accent,
    rate: speechRate,
  });

  const [liveHandoffCopied, setLiveHandoffCopied] = useState(false);
  const [liveHandoffNotice, setLiveHandoffNotice] =
    useState<LiveHandoffNotice | null>(null);
  const liveCopyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (speakingSavedNotice) {
      setLiveHandoffNotice(null);
    }
  }, [speakingSavedNotice]);

  useEffect(() => {
    return () => {
      if (liveCopyTimerRef.current !== null) {
        window.clearTimeout(liveCopyTimerRef.current);
      }
    };
  }, []);

  const spokenSet = new Set(spokenCueIds);
  const isRecorded = recorder.status === 'recorded';
  const isRecording = recorder.status === 'recording';
  const canHighlightSave = isRecorded || fallbackCompleted || spokenCueIds.length > 0;
  const resolvedSkillName = normalizeGeminiSkillName(geminiSkillName);

  const clockDisplay = isRecorded
    ? formatTimerClock(recorder.elapsedSec)
    : isRecording
      ? recorder.formattedRemaining
      : formatTimerClock(fallbackRemaining);

  const progressValue =
    isRecording || isRecorded ? recorder.elapsedSec : 60 - fallbackRemaining;

  const showRecorderNotice =
    (Boolean(recorder.errorMessage) || recorder.status === 'unsupported') &&
    !dismissedRecorderError &&
    !fallbackRunning;

  const handleSpeakCueWord = (entry: VocabEntry) => {
    if (!speechSupported) return;
    const isPlayingThis =
      isSpeaking &&
      activeAudioKey?.wordId === entry.id &&
      activeAudioKey?.kind === 'word';
    if (isPlayingThis) {
      stopSpeech();
      return;
    }
    speak(entry.word, {
      accent,
      rate: speechRate,
      audioKey: { wordId: entry.id, kind: 'word' },
    });
  };

  const handleCopyGeminiLivePrompt = async () => {
    const promptText = buildGeminiLiveSpeakingPrompt({
      skillName: geminiSkillName,
      topic,
      topicLabel,
      promptTitle,
      promptQuestion,
      targetWords,
      ...(userNotes?.trim() ? { userNotes } : {}),
    });

    const result = await handoffToGemini(promptText, {
      title: `IELTS 口試練習：${promptTitle}`,
      preferShare: false,
    });

    if (result.copied || result.shared) {
      onClearSpeakingSavedNotice?.();
      setLiveHandoffCopied(true);
      setLiveHandoffNotice({
        tone: 'pine',
        message: result.opened
          ? '已複製口試 Prompt 並開啟 Gemini，貼上即可開始 Live 練口試。'
          : '已複製口試 Prompt，請於 Gemini App 貼上開始 Live 練口試。',
      });
      if (liveCopyTimerRef.current !== null) {
        window.clearTimeout(liveCopyTimerRef.current);
      }
      liveCopyTimerRef.current = window.setTimeout(() => {
        setLiveHandoffCopied(false);
        liveCopyTimerRef.current = null;
      }, 2500);
    } else {
      onClearSpeakingSavedNotice?.();
      setLiveHandoffNotice({
        tone: 'warn',
        message: '無法存取剪貼簿，請手動複製。',
      });
    }
  };

  const activeStatusNotice = speakingSavedNotice
    ? { tone: 'ok' as const, message: speakingSavedNotice }
    : liveHandoffNotice;

  return (
    <div className="space-y-5">
      {/* 1-Minute Control Bar placed ABOVE cue cards so Question + Timer + Cue Cards stay visible */}
      <div className="bg-paper-surface border border-hairline-default rounded-none p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p translate="no" className="type-display-num text-ink-primary">
            {clockDisplay}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {isRecording ? (
              <Badge tone="err" size="md">
                錄音中 {recorder.elapsedSec}s
              </Badge>
            ) : isRecorded ? (
              <Badge tone="ok" size="md">
                已錄 {recorder.elapsedSec}s
              </Badge>
            ) : fallbackRunning ? (
              <Badge tone="pine" size="md">
                計時中
              </Badge>
            ) : fallbackCompleted ? (
              <Badge tone="ok" size="md">
                計時完成
              </Badge>
            ) : null}

            <span className="font-sans text-xs font-medium text-ink-tertiary tabular-nums-data">
              {spokenCueIds.length} / {targetWords.length} 詞
            </span>
          </div>
        </div>

        <ProgressBar
          value={progressValue}
          max={60}
          tone={isRecorded || fallbackCompleted ? 'ok' : 'pine'}
          size="sm"
        />

        <div className="flex flex-wrap items-center justify-between gap-2.5 min-w-0 max-w-full">
          <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
            {(recorder.status === 'idle' || recorder.status === 'denied') && (
              <Button
                variant="primary"
                size="md"
                leftIcon={<Mic className="size-4" />}
                onClick={onStartRecording}
              >
                開始錄音
              </Button>
            )}

            {isRecording && (
              <Button
                variant="danger"
                size="md"
                leftIcon={<Square className="size-4" />}
                onClick={onStopRecording}
              >
                停止
              </Button>
            )}

            {isRecorded && (
              <Button
                variant="secondary"
                size="md"
                leftIcon={<RotateCcw className="size-4" />}
                onClick={onResetRecording}
              >
                重錄
              </Button>
            )}

            {!isRecording && !isRecorded && (
              <Button
                variant="secondary"
                size="md"
                multiline
                className="max-w-full text-left"
                onClick={onToggleFallbackTimer}
              >
                {fallbackRunning
                  ? '暫停'
                  : fallbackRemaining < 60 && fallbackRemaining > 0
                    ? '繼續'
                    : '純計時'}
              </Button>
            )}

            {!fallbackRunning && fallbackRemaining !== 60 && !isRecording && (
              <Button variant="ghost" size="sm" onClick={onResetFallbackTimer}>
                重設
              </Button>
            )}
          </div>

          <Button
            variant={canHighlightSave ? 'primary' : 'secondary'}
            size="md"
            leftIcon={<Check className="size-4" />}
            onClick={() => {
              setLiveHandoffNotice(null);
              onSaveSpeakingLog();
            }}
          >
            完成
          </Button>
        </div>

        {/* Architectural Hairline Gemini Live Speaking Handoff Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-hairline-default pt-3">
          <Button
            variant="secondary"
            size="md"
            multiline
            className="rounded-none border-hairline-strong text-left"
            leftIcon={
              liveHandoffCopied ? (
                <Check className="size-4" />
              ) : (
                <Copy className="size-4" />
              )
            }
            onClick={() => void handleCopyGeminiLivePrompt()}
          >
            複製去 Gemini Live 練口試
          </Button>
          <span className="font-ipa text-xs text-ink-tertiary">
            /{resolvedSkillName}
          </span>
        </div>

        {showRecorderNotice && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-[2px] bg-status-warn-bg border border-status-warn-border px-3.5 py-2.5 text-sm text-status-warn-text"
          >
            {recorder.errorMessage ?? '不支援錄音，請用「純計時」。'}
          </div>
        )}

        {isRecorded && recorder.audioUrl && (
          <div className="space-y-2 border-t border-hairline-default pt-3">
            <audio controls src={recorder.audioUrl} className="w-full" />
            <p className="type-caption">僅暫存於本機記憶體，關閉分頁即釋放。</p>
          </div>
        )}

        {activeStatusNotice && (
          <p
            role={activeStatusNotice.tone === 'warn' ? 'alert' : 'status'}
            aria-live="polite"
            className={[
              'rounded-none border px-3.5 py-2 text-sm',
              activeStatusNotice.tone === 'ok'
                ? 'bg-status-ok-bg border-status-ok-border text-status-ok-text'
                : activeStatusNotice.tone === 'pine'
                  ? 'bg-pine-tint border-pine-tint-border text-pine-ink'
                  : 'bg-status-warn-bg border-status-warn-border text-status-warn-text',
            ].join(' ')}
          >
            {activeStatusNotice.message}
          </p>
        )}
      </div>

      {/* 5 Target Collocation Cue Ledger (5th cell spans 2 cols on sm+ so grid stays balanced) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-hairline-default bg-paper-surface">
        {targetWords.map((entry, idx) => {
          const isSpoken = spokenSet.has(entry.id);
          const isSpeakingThis =
            isSpeaking &&
            activeAudioKey?.wordId === entry.id &&
            activeAudioKey?.kind === 'word';
          const spanClass =
            idx === 4 && targetWords.length === 5 ? 'sm:col-span-2' : '';

          return (
            <div
              key={entry.id}
              className={[
                'border-r border-b border-hairline-default p-4 transition-colors duration-150 motion-reduce:transition-none',
                isSpoken ? 'bg-status-ok-bg' : 'bg-paper-surface',
                spanClass,
              ].join(' ')}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span lang="en" className="type-ledger-word text-lg text-ink-primary break-words">
                      {entry.word}
                    </span>
                    <span className="font-ipa text-xs text-ink-tertiary">
                      {entry.ipa}
                    </span>
                    <span className="text-xs text-ink-tertiary">
                      {POS_LABELS[entry.pos]}
                    </span>
                  </div>
                  <p className="mt-1 font-ipa text-xs font-medium text-pine-ink break-words">
                    {entry.upgradeFrom}
                  </p>
                  <p className="mt-1 text-sm text-ink-secondary break-words">{entry.zhMeaning}</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
                  <button
                    type="button"
                    aria-pressed={isSpoken}
                    onClick={() => onToggleCueWord(entry.id)}
                    className={[
                      'inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs font-medium cursor-pointer ui-pressable',
                      isSpoken
                        ? 'bg-paper-surface text-status-ok-text border-status-ok-border'
                        : 'bg-paper-canvas text-ink-secondary border-hairline-default hover:border-ink-primary hover:text-ink-primary',
                    ].join(' ')}
                  >
                    {isSpoken && <Check className="size-3.5 shrink-0" aria-hidden="true" />}
                    <span>{isSpoken ? '已用' : '標記'}</span>
                  </button>

                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={!speechSupported}
                    aria-pressed={isSpeakingThis}
                    aria-label={isSpeakingThis ? `停止朗讀 ${entry.word}` : `朗讀 ${entry.word}`}
                    onClick={() => handleSpeakCueWord(entry)}
                    className={[
                      'min-h-11 min-w-11 pointer-fine:min-h-11 pointer-fine:min-w-11',
                      isSpeakingThis ? 'text-pine-ink bg-pine-tint' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <Volume2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <ul className="mt-3 flex flex-wrap gap-1.5">
                {entry.collocations.slice(0, 3).map((col) => (
                  <li
                    key={col}
                    className="max-w-full break-words rounded-[2px] bg-paper-canvas border border-hairline-subtle px-2 py-0.5 text-xs font-medium text-ink-primary"
                  >
                    {col}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
