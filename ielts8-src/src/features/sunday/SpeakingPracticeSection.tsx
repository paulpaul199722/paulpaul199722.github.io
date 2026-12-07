import { Check, Mic, RotateCcw, Square, Volume2 } from 'lucide-react';
import { Badge, Button, POS_LABELS, ProgressBar } from '../../components/ui';
import type { UseRecorderReturn } from '../../hooks/useRecorder';
import type { VocabEntry } from '../../types/ielts';
import { formatTimerClock } from './sundayHelpers';

export interface SpeakingPracticeSectionProps {
  targetWords: VocabEntry[];
  spokenCueIds: string[];
  onToggleCueWord: (wordId: string) => void;
  speakingTargetId: string | null;
  speechSupported: boolean;
  onSpeakWord: (entry: VocabEntry) => void;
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
}

/**
 * 1-Minute At-Home Speaking practice view with above-the-fold timer/recording bar,
 * interactive cue cards (with upgrade anchors), and KPI completion logging.
 */
export function SpeakingPracticeSection({
  targetWords,
  spokenCueIds,
  onToggleCueWord,
  speakingTargetId,
  speechSupported,
  onSpeakWord,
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
}: SpeakingPracticeSectionProps) {
  const spokenSet = new Set(spokenCueIds);
  const isRecorded = recorder.status === 'recorded';
  const isRecording = recorder.status === 'recording';
  const canHighlightSave = isRecorded || fallbackCompleted || spokenCueIds.length > 0;

  const timerLabel = isRecorded
    ? `錄音時長（共 ${recorder.elapsedSec}s）`
    : '1 分鐘口說倒數計時';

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

  return (
    <div className="space-y-5">
      <div className="border border-hairline-default border-l-2 border-l-pine-solid bg-paper-surface px-4 py-3 text-sm leading-relaxed text-ink-primary">
        已隱藏文字草稿，只保留以下 5 個目標詞搭配提示。請用 1 分鐘自然講出你嘅立場、原因同例子，講到邊個詞可以順手點選「✓ 已開口用」。
      </div>

      {/* 1-Minute Control Bar placed ABOVE cue cards so Question + Timer + Cue Cards stay visible */}
      <div className="bg-paper-surface border border-hairline-default rounded-none p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="type-label text-ink-secondary">{timerLabel}</p>
            <p
              translate="no"
              className="mt-1 type-display-num text-ink-primary"
            >
              {clockDisplay}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isRecording ? (
              <Badge tone="err" size="md">
                錄音進行中（{recorder.elapsedSec}s）
              </Badge>
            ) : isRecorded ? (
              <Badge tone="ok" size="md">
                錄音完成（{recorder.elapsedSec}s）· 僅存於本機
              </Badge>
            ) : fallbackRunning ? (
              <Badge tone="pine" size="md">
                純計時練習中
              </Badge>
            ) : fallbackCompleted ? (
              <Badge tone="ok" size="md">
                1 分鐘計時練習完成！
              </Badge>
            ) : null}

            <span className="font-sans text-xs font-medium text-ink-tertiary tabular-nums-data">
              已開口用 {spokenCueIds.length} / {targetWords.length} 詞
            </span>
          </div>
        </div>

        <ProgressBar
          value={progressValue}
          max={60}
          label="1 分鐘口說進度"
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
                開始 1 分鐘錄音
              </Button>
            )}

            {isRecording && (
              <Button
                variant="danger"
                size="md"
                leftIcon={<Square className="size-4" />}
                onClick={onStopRecording}
              >
                停止錄音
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
                  ? '暫停計時'
                  : fallbackRemaining < 60 && fallbackRemaining > 0
                    ? '繼續純計時練習'
                    : '純計時 1 分鐘練習（不錄音）'}
              </Button>
            )}

            {!fallbackRunning && fallbackRemaining !== 60 && !isRecording && (
              <Button variant="ghost" size="sm" onClick={onResetFallbackTimer}>
                重設計時
              </Button>
            )}
          </div>

          <Button
            variant={canHighlightSave ? 'primary' : 'secondary'}
            size="md"
            leftIcon={<Check className="size-4" />}
            onClick={onSaveSpeakingLog}
          >
            記錄今輪口說完成
          </Button>
        </div>

        {showRecorderNotice && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-[2px] bg-status-warn-bg border border-status-warn-border px-3.5 py-2.5 text-sm text-status-warn-text"
          >
            {recorder.errorMessage ??
              '此瀏覽器不支援 MediaRecorder 錄音，你仍然可以用上方「純計時 1 分鐘練習」訓練開口速度。'}
          </div>
        )}

        {isRecorded && recorder.audioUrl && (
          <div className="space-y-2 border-t border-hairline-default pt-3">
            <audio controls src={recorder.audioUrl} className="w-full" />
            <p className="type-caption">
              錄音僅暫存於目前裝置記憶體供即時自我檢查，關閉分頁即自動釋放，絕不會上傳至雲端。
            </p>
          </div>
        )}

        {speakingSavedNotice && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-[2px] bg-status-ok-bg border border-status-ok-border px-3.5 py-2 text-sm text-status-ok-text"
          >
            {speakingSavedNotice}
          </p>
        )}
      </div>

      {/* 5 Target Collocation Cue Ledger (5th cell spans 2 cols on sm+ so grid stays balanced) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-hairline-default bg-paper-surface">
        {targetWords.map((entry, idx) => {
          const isSpoken = spokenSet.has(entry.id);
          const isSpeakingThis = speakingTargetId === entry.id;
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
                    <span>{isSpoken ? '已開口用' : '標記已用'}</span>
                  </button>

                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={!speechSupported}
                    aria-label={isSpeakingThis ? `停止朗讀 ${entry.word}` : `朗讀 ${entry.word}`}
                    onClick={() => onSpeakWord(entry)}
                    className={isSpeakingThis ? 'text-pine-ink bg-pine-tint' : ''}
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
