import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { Badge, Button, Card, POS_LABELS, ProgressBar } from '../../components/ui';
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

function getRecordingExtension(mimeType?: string): string {
  if (!mimeType) return 'webm';
  const normalized = mimeType.toLowerCase();
  if (normalized.includes('mp4') || normalized.includes('m4a')) return 'm4a';
  if (normalized.includes('ogg')) return 'ogg';
  if (normalized.includes('wav')) return 'wav';
  return 'webm';
}

/**
 * 1-Minute Speaking Practice Studio (Babbel & Speak iOS pattern):
 * 5 tappable cue cards with British/US audio pronunciation sit above a centered
 * tactile circular record button, large tabular countdown clock, local playback/download,
 * silent fallback timer, and Gemini Live speaking handoff.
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
  const isUnsupported = recorder.status === 'unsupported';
  const canHighlightSave =
    isRecorded || fallbackCompleted || spokenCueIds.length > 0;
  const resolvedSkillName = normalizeGeminiSkillName(geminiSkillName);

  const clockDisplay = isRecorded
    ? formatTimerClock(recorder.elapsedSec)
    : isRecording
      ? recorder.formattedRemaining
      : formatTimerClock(fallbackRemaining);

  const progressValue =
    isRecording || isRecorded ? recorder.elapsedSec : 60 - fallbackRemaining;

  const fallbackButtonLabel = fallbackRunning
    ? '暫停'
    : fallbackRemaining < 60 && fallbackRemaining > 0
      ? '繼續'
      : '純計時';

  const showRecorderNotice =
    (Boolean(recorder.errorMessage) || isUnsupported) &&
    !dismissedRecorderError &&
    !fallbackRunning;

  const downloadFilename = `ielts8-speaking-${topic}.${getRecordingExtension(
    recorder.audioBlob?.type,
  )}`;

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

  const saveButtonVariant =
    isRecorded || fallbackCompleted
      ? 'primary'
      : canHighlightSave
        ? 'pine'
        : 'secondary';

  return (
    <div className="space-y-5">
      {/* Upper Stage: 5 Tappable Speaking Cue Cards */}
      <Card as="section" elevation="raised" padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="type-section">口說提示詞</h3>
          </div>
          <span
            className={[
              'font-sans text-xs font-medium tabular-nums-data',
              spokenCueIds.length >= targetWords.length && targetWords.length > 0
                ? 'text-status-ok-text'
                : 'text-ink-tertiary',
            ].join(' ')}
          >
            {spokenCueIds.length} / {targetWords.length} 詞
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  'rounded-[var(--radius-inner)] border p-4 transition-colors duration-150 motion-reduce:transition-none',
                  isSpoken
                    ? 'bg-status-ok-bg border-status-ok-border'
                    : 'bg-paper-recessed/65 border-hairline-subtle',
                  spanClass,
                ].join(' ')}
              >
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span
                        lang="en"
                        className="type-ledger-word text-lg text-ink-primary break-words"
                      >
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
                    <p className="mt-1 text-sm text-ink-secondary break-words">
                      {entry.zhMeaning}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
                    <button
                      type="button"
                      aria-pressed={isSpoken}
                      onClick={() => onToggleCueWord(entry.id)}
                      className={[
                        'inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer ui-pressable',
                        isSpoken
                          ? 'bg-paper-surface text-status-ok-text border-status-ok-border'
                          : 'bg-paper-surface text-ink-secondary border-hairline-default ui-hover-control',
                      ].join(' ')}
                    >
                      {isSpoken && (
                        <Check className="size-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{isSpoken ? '已用' : '標記'}</span>
                    </button>

                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={!speechSupported}
                      aria-pressed={isSpeakingThis}
                      aria-label={
                        isSpeakingThis
                          ? `停止朗讀 ${entry.word}`
                          : `朗讀 ${entry.word}`
                      }
                      onClick={() => handleSpeakCueWord(entry)}
                      className={[
                        'min-h-11 min-w-11 pointer-fine:min-h-11 pointer-fine:min-w-11 rounded-full',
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
                      className="max-w-full break-words rounded-full bg-paper-surface border border-hairline-subtle px-2.5 py-0.5 text-xs font-medium text-ink-primary"
                    >
                      {col}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Centerpiece Stage: Tactile Circular Recording Console & 1-Min Countdown */}
      <Card as="section" elevation="raised" padding="lg" className="space-y-5">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="min-h-7 flex items-center justify-center">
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
            ) : (
              <span className="type-label text-ink-tertiary">
                1 分鐘口說倒數計時
              </span>
            )}
          </div>

          <p
            translate="no"
            className="font-sans text-5xl sm:text-6xl font-semibold tracking-[-0.03em] leading-none tabular-nums-data text-ink-primary"
          >
            {clockDisplay}
          </p>

          <ProgressBar
            value={progressValue}
            max={60}
            tone={isRecorded || fallbackCompleted ? 'ok' : 'pine'}
            size="sm"
            className="max-w-sm"
          />

          {/* Centered Large Tactile Circular Action Button */}
          <div className="pt-2 flex flex-col items-center gap-2.5">
            {(recorder.status === 'idle' || recorder.status === 'denied') && (
              <>
                <button
                  type="button"
                  aria-label="開始錄音"
                  onClick={onStartRecording}
                  className="relative inline-flex size-[5.5rem] items-center justify-center rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] shadow-[var(--shadow-card)] dark:shadow-none ui-btn-primary ui-pressable cursor-pointer"
                >
                  <Mic className="size-8" aria-hidden="true" />
                </button>
                <span aria-hidden="true" className="text-sm font-medium text-ink-secondary">
                  點擊開始錄音
                </span>
              </>
            )}

            {isRecording && (
              <>
                <div className="relative inline-flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full bg-[var(--status-err-solid)] opacity-25 animate-ping motion-reduce:animate-none"
                  />
                  <button
                    type="button"
                    aria-label="停止"
                    onClick={onStopRecording}
                    className="relative inline-flex size-[5.5rem] items-center justify-center rounded-full bg-[var(--status-err-solid)] text-[#FFFEFB] dark:text-[#0B1A14] ring-4 ring-status-err-border ui-pressable cursor-pointer"
                  >
                    <Square className="size-7 fill-current" aria-hidden="true" />
                  </button>
                </div>
                <span aria-hidden="true" className="text-sm font-medium text-status-err-text">
                  錄音中 · 點擊停止
                </span>
              </>
            )}

            {isRecorded && (
              <>
                <button
                  type="button"
                  aria-label="重錄"
                  onClick={onResetRecording}
                  className="inline-flex size-[5rem] items-center justify-center rounded-full border border-hairline-strong bg-paper-recessed text-ink-primary ui-hover-control ui-pressable cursor-pointer"
                >
                  <RotateCcw className="size-7" aria-hidden="true" />
                </button>
                <span aria-hidden="true" className="text-sm font-medium text-ink-secondary">
                  重新錄音
                </span>
              </>
            )}

            {isUnsupported && (
              <>
                <button
                  type="button"
                  aria-label={fallbackButtonLabel}
                  onClick={onToggleFallbackTimer}
                  className={[
                    'inline-flex size-[5.5rem] items-center justify-center rounded-full ui-pressable cursor-pointer',
                    fallbackRunning
                      ? 'bg-pine-tint text-pine-ink border border-pine-tint-border ui-btn-pine'
                      : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] shadow-[var(--shadow-card)] dark:shadow-none ui-btn-primary',
                  ].join(' ')}
                >
                  {fallbackRunning ? (
                    <Pause className="size-8" aria-hidden="true" />
                  ) : (
                    <Play className="size-8 translate-x-0.5" aria-hidden="true" />
                  )}
                </button>
                <span aria-hidden="true" className="text-sm font-medium text-ink-secondary">
                  {fallbackButtonLabel}（靜音倒數）
                </span>
              </>
            )}
          </div>

          {/* Secondary Action Strip */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {!isRecording && !isRecorded && !isUnsupported && (
              <Button
                variant="secondary"
                size="md"
                multiline
                className="max-w-full text-left"
                onClick={onToggleFallbackTimer}
              >
                {fallbackButtonLabel}
              </Button>
            )}

            {!fallbackRunning && fallbackRemaining !== 60 && !isRecording && (
              <Button variant="ghost" size="sm" onClick={onResetFallbackTimer}>
                重設
              </Button>
            )}

            <Button
              variant={saveButtonVariant}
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
        </div>

        {/* Recorded Audio Playback & Local Download */}
        {isRecorded && recorder.audioUrl && (
          <div className="rounded-[var(--radius-inner)] border border-hairline-subtle bg-paper-recessed/75 p-4 space-y-3">
            <audio controls src={recorder.audioUrl} className="w-full" />
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <p className="type-caption">僅暫存於本機記憶體，關閉分頁即釋放。</p>
              <a
                href={recorder.audioUrl}
                download={downloadFilename}
                className="inline-flex min-h-11 pointer-fine:min-h-9 items-center gap-1.5 rounded-[var(--radius-control)] border border-hairline-strong bg-paper-surface px-3.5 py-1.5 text-sm font-medium text-ink-primary ui-hover-control ui-pressable"
              >
                <Download className="size-4 shrink-0" aria-hidden="true" />
                <span>下載錄音</span>
              </a>
            </div>
          </div>
        )}

        {/* Microphone Permission / Unsupported Notice */}
        {showRecorderNotice && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-[var(--radius-inner)] bg-status-warn-bg border border-status-warn-border px-4 py-3 text-sm text-status-warn-text"
          >
            {recorder.errorMessage ?? '不支援錄音，請用「純計時」。'}
          </div>
        )}

        {/* Unified Transient Status Notice (never stacks save + live handoff banners) */}
        {activeStatusNotice && (
          <p
            role={activeStatusNotice.tone === 'warn' ? 'alert' : 'status'}
            aria-live="polite"
            className={[
              'rounded-[var(--radius-inner)] border px-4 py-2.5 text-sm',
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

        {/* Gemini Live Speaking Handoff Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-hairline-subtle pt-4">
          <Button
            variant="secondary"
            size="md"
            multiline
            className="text-left"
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
      </Card>
    </div>
  );
}
