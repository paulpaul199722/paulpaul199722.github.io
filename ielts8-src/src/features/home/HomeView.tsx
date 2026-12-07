import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Play,
  Plus,
  Volume2,
} from 'lucide-react';
import type { SessionMode } from '../../types/ielts';
import { useAppStore } from '../../context/AppStore';
import { VOCAB_LIST } from '../../data/vocab';
import { useSpeech } from '../../hooks/useSpeech';
import {
  DAILY_NEW_WORD_LIMIT,
  buildSessionQueue,
  computeKpiMetrics,
  formatLocalDate,
} from '../../lib/srs';
import { Button } from '../../components/ui';
import type { AppTab } from '../../components/layout/AppShell';

export interface StartStudyOptions {
  allowExtraNew?: boolean;
}

export interface HomeViewProps {
  onStartStudy: (mode: SessionMode, options?: StartStudyOptions) => void;
  onNavigateTab: (tab: AppTab) => void;
}

function formatDurationLabel(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins <= 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
}

export function HomeView({ onStartStudy, onNavigateTab }: HomeViewProps) {
  const { state } = useAppStore();
  const [expandedWordId, setExpandedWordId] = useState<string | null>(null);
  const speech = useSpeech({
    accent: state.settings.accent,
    rate: state.settings.speechRate,
  });

  const {
    todayDateShort,
    todayLog,
    kpi,
    dailyQueue,
    floorQueue,
    dueInDaily,
    previewItems,
  } = useMemo(() => {
    const now = new Date();
    const todayStr = formatLocalDate(now);
    const datePart = new Intl.DateTimeFormat('zh-HK', {
      month: 'long',
      day: 'numeric',
    }).format(now);

    const computedKpi = computeKpiMetrics({
      vocab: VOCAB_LIST,
      progress: state.progress,
      dailyLogs: state.dailyLogs,
      writings: state.writings,
      now,
    });

    const dQueue = buildSessionQueue(VOCAB_LIST, state.progress, 'daily10', now);
    const fQueue = buildSessionQueue(VOCAB_LIST, state.progress, 'floor2', now);
    const dueCountInDaily = dQueue.items.filter((item) => !item.isNew).length;

    return {
      todayDateShort: datePart,
      todayLog: state.dailyLogs[todayStr],
      kpi: computedKpi,
      dailyQueue: dQueue,
      floorQueue: fQueue,
      dueInDaily: dueCountInDaily,
      previewItems: dQueue.items.slice(0, 5),
    };
  }, [state.dailyLogs, state.progress, state.writings]);

  const todayAccPercent =
    todayLog && todayLog.totalAttempts > 0
      ? Math.round((todayLog.correctCount / todayLog.totalAttempts) * 100)
      : null;

  const isFirstDay =
    kpi.checkedInDaysTotal === 0 && kpi.unseenCount === kpi.totalVocabCount;
  const hasDailyItems = dailyQueue.items.length > 0;
  const hasFloorItems = floorQueue.items.length > 0;
  const extraNewCount = Math.min(DAILY_NEW_WORD_LIMIT, kpi.unseenCount);
  const canBonusNew =
    !hasDailyItems && extraNewCount > 0 && !dailyQueue.backlogPausedNew;

  const queueBriefParts: string[] = [];
  if (dueInDaily > 0) queueBriefParts.push(`${dueInDaily} 複習`);
  if (dailyQueue.newCount > 0) queueBriefParts.push(`${dailyQueue.newCount} 新詞`);
  const headerMeta =
    queueBriefParts.length > 0
      ? `${todayDateShort} · ${queueBriefParts.join(' + ')}`
      : todayDateShort;

  return (
    <div className="max-w-3xl space-y-6 sm:space-y-7">
      {/* Ultra-Clean Architectural Poster Top Bar */}
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 border-b border-hairline-strong pb-3.5">
        {isFirstDay ? (
          <h1
            lang="en"
            className="min-w-0 type-display-num text-[1.875rem] sm:text-[2.25rem] text-ink-primary"
          >
            Day 1
          </h1>
        ) : (
          <h1 className="type-title min-w-0 break-words">今日訓練</h1>
        )}
        <p className="min-w-0 text-xs sm:text-sm text-ink-tertiary tabular-nums-data">
          {isFirstDay
            ? `${todayDateShort} · ${dailyQueue.newCount || DAILY_NEW_WORD_LIMIT} 新詞`
            : headerMeta}
        </p>
      </header>

      {/* Returning 4-Column Stark Numeral Strip (zero helper captions underneath) */}
      {!isFirstDay && (
        <section
          aria-label="學習指標"
          className="grid grid-cols-2 lg:grid-cols-4 border-b border-hairline-default"
        >
          <div className="min-w-0 py-3 pr-2.5 sm:pr-4">
            <p className="type-label text-ink-secondary">連續</p>
            <p className="mt-1 flex items-baseline">
              <span
                lang="en"
                className="type-display-num text-[clamp(1.375rem,3.4vw,3rem)] text-ink-primary"
              >
                {kpi.currentStreak}
              </span>
            </p>
          </div>

          <div className="min-w-0 py-3 pl-2.5 sm:pl-4 border-l border-hairline-default lg:px-5">
            <p className="type-label text-ink-secondary">熟字</p>
            <p className="mt-1 flex items-baseline">
              <span
                lang="en"
                className="type-display-num text-[clamp(1.375rem,3.4vw,3rem)] text-ink-primary"
              >
                {kpi.matureCount}
              </span>
            </p>
          </div>

          <div className="min-w-0 py-3 pr-2.5 sm:pr-4 border-t border-hairline-default lg:border-t-0 lg:border-l lg:px-5">
            <p className="type-label text-ink-secondary">活躍</p>
            <p className="mt-1 flex items-baseline">
              <span
                lang="en"
                className="type-display-num text-[clamp(1.375rem,3.4vw,3rem)] text-ink-primary"
              >
                {kpi.checkedInDaysTotal}
              </span>
            </p>
          </div>

          <div className="min-w-0 py-3 pl-2.5 sm:pl-4 border-t border-l border-hairline-default lg:border-t-0 lg:pl-5">
            <p className="type-label text-ink-secondary">正確率</p>
            <p className="mt-1 flex items-baseline">
              {kpi.rolling7dAccuracyPercent !== null ? (
                <span
                  lang="en"
                  className="type-display-num text-[clamp(1.375rem,3.4vw,3rem)] text-ink-primary"
                >
                  {`${kpi.rolling7dAccuracyPercent}%`}
                </span>
              ) : (
                <span className="font-sans text-2xl font-light text-ink-muted">
                  —
                </span>
              )}
            </p>
          </div>
        </section>
      )}

      {/* Calm Study Launchpad Sheet */}
      <section
        aria-label="今日訓練入口"
        className="arch-sheet bg-paper-surface border border-hairline-default rounded-none px-4 py-5 sm:p-6 space-y-4"
      >
        {(todayLog || !hasDailyItems) && (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-hairline-default">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-status-ok-text">
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              <span>
                {todayLog?.mode === 'floor2' ? '保底已完成' : '今日已完成'}
              </span>
            </h2>
            {todayLog && (
              <span className="min-w-0 text-xs sm:text-sm text-ink-tertiary tabular-nums-data">
                {todayLog.cardsReviewed} 卡
                {todayAccPercent !== null ? ` · ${todayAccPercent}%` : ''} ·{' '}
                {formatDurationLabel(todayLog.durationSec)}
              </span>
            )}
          </div>
        )}

        {dailyQueue.backlogPausedNew && (
          <div
            role="status"
            className="flex items-center gap-2 border-l-2 border-status-warn-border bg-status-warn-bg px-3 py-2 text-xs sm:text-sm text-status-warn-text tabular-nums-data"
          >
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              待複習 {dailyQueue.dueCount} 詞 · 暫緩新詞
            </span>
          </div>
        )}

        <div className="space-y-2.5">
          {hasDailyItems ? (
            <Button
              variant="primary"
              size="md"
              fullWidth
              multiline
              leftIcon={<Play className="size-4" />}
              onClick={() => onStartStudy('daily10')}
              className="min-h-12 rounded-[2px] bg-ink-primary text-on-accent border border-ink-primary py-3.5 text-base"
            >
              {todayLog?.mode === 'floor2'
                ? '升級 10 分鐘'
                : todayLog?.mode === 'daily10'
                  ? '繼續複習'
                  : '開始 10 分鐘'}
            </Button>
          ) : canBonusNew ? (
            <>
              <Button
                variant="primary"
                size="md"
                fullWidth
                multiline
                leftIcon={<Plus className="size-4" />}
                onClick={() => onStartStudy('daily10', { allowExtraNew: true })}
                className="min-h-12 rounded-[2px] bg-ink-primary text-on-accent border border-ink-primary py-3.5 text-base"
              >
                加學 {extraNewCount} 新詞
              </Button>
              {hasFloorItems && (
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  multiline
                  leftIcon={<Play className="size-4" />}
                  onClick={() => onStartStudy('floor2')}
                  className="min-h-11 rounded-[2px] border-hairline-strong"
                >
                  3 詞重溫
                </Button>
              )}
            </>
          ) : (
            <Button
              variant="primary"
              size="md"
              fullWidth
              multiline
              leftIcon={<Play className="size-4" />}
              onClick={() =>
                hasFloorItems
                  ? onStartStudy('floor2')
                  : onNavigateTab('vocab')
              }
              className="min-h-12 rounded-[2px] bg-ink-primary text-on-accent border border-ink-primary py-3.5 text-base"
            >
              {hasFloorItems ? '3 詞重溫' : '瀏覽詞庫'}
            </Button>
          )}

          {hasDailyItems && hasFloorItems && !todayLog && (
            <Button
              variant="secondary"
              size="md"
              fullWidth
              multiline
              leftIcon={<Clock className="size-4" />}
              onClick={() => onStartStudy('floor2')}
              className="min-h-11 rounded-[2px] border-hairline-strong"
            >
              2 分鐘保底
            </Button>
          )}
        </div>
      </section>

      {/* Single Quiet Hairline Sunday Output Row */}
      <div className="border-t border-hairline-default pt-2.5">
        <button
          type="button"
          onClick={() => onNavigateTab('sunday')}
          className="flex min-h-11 w-full flex-wrap items-center justify-between gap-3 rounded-[2px] px-1 py-2 text-left cursor-pointer ui-pressable ui-hover-surface motion-reduce:transition-none"
        >
          <span className="text-sm font-medium text-ink-primary">週日產出</span>
          <span className="inline-flex items-center gap-1.5 text-ink-tertiary">
            <span className="font-ipa text-sm font-medium text-ink-primary tabular-nums-data whitespace-nowrap">
              {kpi.weeklyUsedWordsCount} / {kpi.weeklyUsedWordsGoal}
            </span>
            <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
          </span>
        </button>
      </div>

      {/* Crisp Numbered Word Preview Ledger (zero decorative topic badges) */}
      {previewItems.length > 0 && (
        <section
          aria-labelledby="preview-heading"
          className="arch-section border-t border-hairline-strong pt-5 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="preview-heading" className="type-label text-ink-secondary">
              今日生字
            </h2>
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ChevronRight className="size-4" />}
              onClick={() => onNavigateTab('vocab')}
              className="min-h-11 pointer-fine:min-h-11 rounded-[2px] -mr-2.5"
            >
              全部
            </Button>
          </div>

          <ol className="arch-ledger divide-y divide-hairline-default border-y border-hairline-default bg-paper-surface">
            {previewItems.map((item, idx) => {
              const { entry } = item;
              const isExpanded = expandedWordId === entry.id;
              const drawerId = `home-preview-drawer-${entry.id}`;
              const isSpeakingWord =
                speech.isSpeaking &&
                speech.activeAudioKey?.wordId === entry.id &&
                speech.activeAudioKey?.kind === 'word';

              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={drawerId}
                    onClick={() => {
                      if (isExpanded && speech.activeAudioKey?.wordId === entry.id) {
                        speech.stop();
                      }
                      setExpandedWordId((prev) => (prev === entry.id ? null : entry.id));
                    }}
                    className="w-full min-h-11 px-4 sm:px-5 py-3 flex items-start justify-between gap-3 text-left cursor-pointer ui-pressable ui-hover-surface motion-reduce:transition-none"
                  >
                    <span className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-4 gap-y-1">
                      <span className="min-w-0 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 shrink-0">
                        <span
                          aria-hidden="true"
                          className="font-ipa text-xs text-ink-tertiary tabular-nums-data"
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          lang="en"
                          translate="no"
                          className="type-ledger-word text-ink-primary break-words [overflow-wrap:anywhere]"
                        >
                          {entry.word}
                        </span>
                      </span>

                      <span className="min-w-0 text-sm text-ink-secondary leading-relaxed">
                        {entry.zhMeaning}
                      </span>
                    </span>

                    <ChevronDown
                      className={[
                        'size-4 shrink-0 mt-1 text-ink-tertiary transition-transform duration-150 motion-reduce:transition-none',
                        isExpanded ? 'rotate-180 text-ink-primary' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>

                  {isExpanded && (
                    <div
                      id={drawerId}
                      className="border-t border-hairline-default bg-paper-canvas px-4 sm:px-5 py-3.5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="min-w-0 space-y-0.5">
                          <p className="font-ipa text-xs text-ink-tertiary">{entry.ipa}</p>
                          <p className="text-sm text-ink-secondary">
                            <span className="text-xs font-medium text-ink-tertiary mr-1.5">
                              Band 8
                            </span>
                            <span lang="en" className="font-medium text-pine-ink">
                              {entry.upgradeFrom}
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={!speech.isSupported}
                          aria-label={`朗讀單字 ${entry.word}`}
                          onClick={() =>
                            speech.speak(entry.word, {
                              audioKey: { wordId: entry.id, kind: 'word' },
                            })
                          }
                          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-[2px] border border-hairline-strong bg-paper-surface px-3 py-2 text-sm font-medium text-ink-primary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Volume2
                            className="size-4 shrink-0"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                          <span>{isSpeakingWord ? '播放中…' : '朗讀'}</span>
                        </button>
                      </div>

                      <div className="border-t border-hairline-default pt-2.5">
                        <p className="type-caption text-ink-tertiary">搭配</p>
                        <ul className="mt-1 space-y-1">
                          {entry.collocations.slice(0, 2).map((collocation) => (
                            <li
                              key={collocation}
                              lang="en"
                              className="text-sm text-ink-primary leading-snug"
                            >
                              {collocation}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}
