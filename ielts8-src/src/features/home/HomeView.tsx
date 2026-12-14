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
  MAX_DAILY_CARDS,
  buildSessionQueue,
  computeKpiMetrics,
  formatLocalDate,
} from '../../lib/srs';
import { Badge, Button, Card, POS_LABELS } from '../../components/ui';
import { InteractiveText, useWordLookup } from '../../components/vocab';
import type { AppTab } from '../../components/layout/AppShell';
import {
  AnimatePresence,
  AnimatedNumber,
  AudioWaveform,
  DUR_FAST,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  MotionCollapse,
  MotionPop,
  ProgressRing,
  SPRING_SNAPPY,
  SparkleBurst,
  TRANSITION_FAST,
  TRANSITION_REDUCED,
  m,
  useMagneticHover,
  useReducedMotion,
  type ProgressRingTone,
} from '../../lib/motion';
import { playTap } from '../../lib/soundFx';

const HOME_SUPPORT_DURATION = 0.18;
const HOME_DELAY_ACTIVITY = 0.035;
const HOME_DELAY_LOWER = 0.065;
const PREVIEW_ROW_DELAYS_SEC = [0, 0.03, 0.055, 0.075, 0.09] as const;
const CHEVRON_NUDGE_CLASS =
  'size-4 shrink-0 transition-transform duration-150 ease-[var(--ease-out)] motion-reduce:transition-none pointer-fine:group-hover:translate-x-0.5';

const formatPercentValue = (n: number): string => `${n}%`;
const formatCountValue = (n: number): string => String(n);
const formatCardsCountValue = (n: number): string => `${n} 張`;

interface AudioStateIconProps {
  playing: boolean;
  slotClassName: string;
  iconClassName: string;
  waveClassName: string;
}

function AudioStateIcon({
  playing,
  slotClassName,
  iconClassName,
  waveClassName,
}: AudioStateIconProps) {
  const reducedMotion = useReducedMotion();

  if (IS_TEST_ENV) {
    return playing ? (
      <AudioWaveform active bars={3} className={`relative z-10 ${waveClassName}`} />
    ) : (
      <Volume2
        className={`relative z-10 shrink-0 ${iconClassName}`}
        strokeWidth={1.75}
        aria-hidden="true"
      />
    );
  }

  const transition = reducedMotion ? TRANSITION_REDUCED : TRANSITION_FAST;

  return (
    <span
      className={`pointer-events-none relative z-10 inline-flex shrink-0 items-center justify-center ${slotClassName}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {playing ? (
          <m.span
            key="waveform"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            transition={transition}
            className="inline-flex items-center justify-center"
          >
            <AudioWaveform active bars={3} className={waveClassName} />
          </m.span>
        ) : (
          <m.span
            key="speaker"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            transition={transition}
            className="inline-flex items-center justify-center"
          >
            <Volume2
              className={`shrink-0 ${iconClassName}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </m.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export interface StartStudyOptions {
  allowExtraNew?: boolean;
}

export interface HomeViewProps {
  onStartStudy: (mode: SessionMode, options?: StartStudyOptions) => void;
  onNavigateTab: (tab: AppTab) => void;
}

function formatDurationLabel(seconds: number): string {
  const safeSeconds = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  if (mins <= 0) return `${secs} 秒`;
  if (secs === 0) return `${mins} 分鐘`;
  return `${mins} 分 ${secs} 秒`;
}

function formatQueueBadge(total: number, dueCount: number, newCount: number): string {
  if (dueCount > 0 && newCount > 0) {
    return `共 ${total} 張 · ${dueCount} 複習 ＋ ${newCount} 新詞`;
  }
  if (dueCount > 0) {
    return `共 ${dueCount} 張到期複習`;
  }
  return `共 ${newCount} 張新詞`;
}

export function HomeView({ onStartStudy, onNavigateTab }: HomeViewProps) {
  const { state } = useAppStore();
  const wordLookup = useWordLookup();
  const reducedMotion = useReducedMotion();
  const primaryCtaMagnetic = useMagneticHover(3);
  const [expandedWordId, setExpandedWordId] = useState<string | null>(null);
  const speech = useSpeech({
    accent: state.settings.accent,
    rate: state.settings.speechRate,
  });

  const decorationTransition = reducedMotion
    ? TRANSITION_REDUCED
    : { duration: DUR_FAST, ease: EASE_OUT_EXPO };
  const leadTransition = reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY;
  const activitySupportTransition = reducedMotion
    ? TRANSITION_REDUCED
    : {
        duration: HOME_SUPPORT_DURATION,
        ease: EASE_OUT_EXPO,
        delay: HOME_DELAY_ACTIVITY,
      };
  const lowerSupportTransition = reducedMotion
    ? TRANSITION_REDUCED
    : {
        duration: HOME_SUPPORT_DURATION,
        ease: EASE_OUT_EXPO,
        delay: HOME_DELAY_LOWER,
      };

  const {
    todayDateLabel,
    todayLog,
    kpi,
    dailyQueue,
    floorQueue,
    dueInDaily,
    previewItems,
  } = useMemo(() => {
    const now = new Date();
    const todayStr = formatLocalDate(now);
    const monthDay = new Intl.DateTimeFormat('zh-HK', {
      month: 'long',
      day: 'numeric',
    }).format(now);
    const weekday = new Intl.DateTimeFormat('zh-HK', {
      weekday: 'short',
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
      todayDateLabel: `${monthDay} · ${weekday}`,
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

  const queueBreakdown = [
    dueInDaily > 0 ? `${dueInDaily} 複習` : '',
    dailyQueue.newCount > 0 ? `${dailyQueue.newCount} 新詞` : '',
  ]
    .filter(Boolean)
    .join(' ＋ ');
  const queueBadgeLabel = formatQueueBadge(
    dailyQueue.items.length,
    dueInDaily,
    dailyQueue.newCount,
  );
  const sundayGoalReached = kpi.weeklyUsedWordsCount >= kpi.weeklyUsedWordsGoal;

  const pendingRing = useMemo((): {
    progress: number;
    tone: ProgressRingTone;
    displayValue: number;
    formatValue: (n: number) => string;
    caption: string;
    ariaLabel: string;
  } => {
    const tone: ProgressRingTone = dailyQueue.backlogPausedNew ? 'warn' : 'pine';
    if (kpi.matureCount > 0 && kpi.totalVocabCount > 0) {
      const ratio = kpi.matureCount / kpi.totalVocabCount;
      const percent = Math.max(1, Math.round(ratio * 100));
      return {
        progress: ratio,
        tone,
        displayValue: percent,
        formatValue: formatPercentValue,
        caption: '熟練',
        ariaLabel: `詞庫熟練度 ${percent}%`,
      };
    }
    const readinessRatio =
      MAX_DAILY_CARDS > 0
        ? Math.min(1, dailyQueue.items.length / MAX_DAILY_CARDS)
        : 0;
    return {
      progress: readinessRatio,
      tone,
      displayValue: dailyQueue.items.length,
      formatValue: formatCountValue,
      caption: '待溫',
      ariaLabel: `今日待溫準備 ${dailyQueue.items.length} 張`,
    };
  }, [
    dailyQueue.backlogPausedNew,
    dailyQueue.items.length,
    kpi.matureCount,
    kpi.totalVocabCount,
  ]);

  const completedSparkleKey = todayLog
    ? `${todayLog.date}:${todayLog.mode}:${todayLog.cardsReviewed}:${todayLog.updatedAt}`
    : !hasDailyItems
      ? 'today-complete'
      : 0;

  const primaryPendingDescription = useMemo(() => {
    if (isFirstDay) {
      return `先從 ${dailyQueue.newCount || DAILY_NEW_WORD_LIMIT} 個高頻核心新詞開始，配合英式發音與語境例句，約 10 分鐘建立第一步節奏。`;
    }
    if (dueInDaily > 0 && dailyQueue.newCount > 0) {
      return `包含 ${dueInDaily} 張到期複習與 ${dailyQueue.newCount} 個新詞，循序完成回憶與拼寫練習。`;
    }
    if (dueInDaily > 0) {
      return `專注鞏固 ${dueInDaily} 張到期複習詞卡，把記憶曲線穩穩推進下一個 Box。`;
    }
    return `今日先學習 ${dailyQueue.newCount} 個全新 Band 8.0 學術詞彙，輕鬆推進進度。`;
  }, [dailyQueue.newCount, dueInDaily, isFirstDay]);

  const isCompletedHero = Boolean(todayLog || !hasDailyItems);

  const heroDescription = useMemo(() => {
    if (isCompletedHero) {
      if (todayLog?.mode === 'floor2' && hasDailyItems) {
        return `今日習慣已成功打卡；如仍有餘力，可升級完成餘下 ${dailyQueue.items.length} 張卡片（${queueBreakdown}）。`;
      }
      if (hasDailyItems) {
        return `今日已打卡，尚餘 ${dailyQueue.items.length} 張到期詞卡（${queueBreakdown}）可繼續溫習。`;
      }
      return '今日份量已全部清空，可以放鬆收工，或視精神狀態加碼新詞。';
    }
    return primaryPendingDescription;
  }, [
    dailyQueue.items.length,
    hasDailyItems,
    isCompletedHero,
    primaryPendingDescription,
    queueBreakdown,
    todayLog?.mode,
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Warm Editorial Page Header (Decoration layer: 0ms opacity-only, 160ms EASE_OUT_EXPO) */}
      <m.header
        data-motion-role="decoration"
        initial={IS_TEST_ENV ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={decorationTransition}
        className="space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="type-label text-ink-tertiary tabular-nums-data">
            {todayDateLabel}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            {isFirstDay ? (
              <Badge tone="neutral" size="sm">
                每日 10 分鐘計畫
              </Badge>
            ) : hasDailyItems ? (
              <>
                {dueInDaily > 0 && (
                  <Badge tone="neutral" size="sm">
                    待複習 {dueInDaily}
                  </Badge>
                )}
                {dailyQueue.newCount > 0 && (
                  <Badge tone="pine" size="sm">
                    新詞 {dailyQueue.newCount}
                  </Badge>
                )}
              </>
            ) : (
              <Badge tone="ok" size="sm">
                今日已打卡
              </Badge>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          {isFirstDay ? (
            <>
              <h1 className="type-title text-ink-primary">
                Day 1 · 展開你的 IELTS 8.0 習慣
              </h1>
              <p className="type-body text-ink-secondary">
                每日 10 分鐘不趕進度，把日常 B2 職場用字逐步升級成精準 Band 8.0 表達。
              </p>
            </>
          ) : (
            <h1 className="type-title text-ink-primary">今日訓練</h1>
          )}
        </div>
      </m.header>

      {/* Returning Activity Tracker Strip (Support layer 1: 35ms, y: 6 -> 0, zero per-cell stagger) */}
      {!isFirstDay && (
        <m.section
          aria-label="學習指標"
          data-motion-role="support"
          initial={
            IS_TEST_ENV
              ? false
              : reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6 }
          }
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={activitySupportTransition}
          className="space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="type-label text-ink-secondary">學習節奏</h2>
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ChevronRight className={CHEVRON_NUDGE_CLASS} />}
              onClick={() => {
                playTap();
                onNavigateTab('dashboard');
              }}
              className="group -mr-2 text-ink-secondary"
            >
              365 日熱力圖
            </Button>
          </div>

          <div className="overflow-hidden rounded-[var(--radius-card)] border border-hairline-subtle bg-paper-recessed">
            <dl className="grid grid-cols-2 sm:grid-cols-4">
              <div className="min-w-0 px-4 py-3.5">
                <dt className="type-caption truncate text-ink-tertiary">連續天數</dt>
                <dd className="mt-1 flex items-baseline gap-1">
                  <AnimatedNumber
                    value={kpi.currentStreak}
                    className="type-kpi text-ink-primary"
                  />
                  <span className="type-caption text-ink-tertiary">天</span>
                </dd>
              </div>

              <div className="min-w-0 border-l border-hairline-subtle px-4 py-3.5">
                <dt className="type-caption truncate text-ink-tertiary">Box 5 熟字</dt>
                <dd className="mt-1 flex items-baseline gap-1">
                  <AnimatedNumber
                    value={kpi.matureCount}
                    className="type-kpi text-ink-primary"
                  />
                  <span className="type-caption text-ink-tertiary">詞</span>
                </dd>
              </div>

              <div className="min-w-0 border-t border-hairline-subtle px-4 py-3.5 sm:border-t-0 sm:border-l">
                <dt className="type-caption truncate text-ink-tertiary">累積打卡</dt>
                <dd className="mt-1 flex items-baseline gap-1">
                  <AnimatedNumber
                    value={kpi.checkedInDaysTotal}
                    className="type-kpi text-ink-primary"
                  />
                  <span className="type-caption text-ink-tertiary">日</span>
                </dd>
              </div>

              <div className="min-w-0 border-t border-l border-hairline-subtle px-4 py-3.5 sm:border-t-0">
                <dt className="type-caption truncate text-ink-tertiary">7 日正確率</dt>
                <dd className="mt-1 flex items-baseline gap-1">
                  {kpi.rolling7dAccuracyPercent !== null ? (
                    <AnimatedNumber
                      value={Math.round(kpi.rolling7dAccuracyPercent)}
                      decimals={0}
                      format={formatPercentValue}
                      className="type-kpi text-ink-primary"
                    />
                  ) : (
                    <span className="type-kpi font-normal text-ink-muted">—</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </m.section>
      )}

      {/* Single-Focus Hero Today Launchpad Card (Lead layer: 0ms, y: 10 -> 0, SPRING_SNAPPY) */}
      <m.div
        data-motion-role="lead"
        initial={
          IS_TEST_ENV
            ? false
            : reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 10 }
        }
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={leadTransition}
      >
        <Card as="section" elevation="raised" padding="lg" sheen aria-label="今日訓練入口">
          <div className="space-y-5">
            {/* Unified 4-State Hero Header: Title + Status Badge (left), Fixed 56px ProgressRing (right), Full-Width Description */}
            <div className="space-y-4">
              <div className="space-y-2.5" data-hero-header="unified">
                <div className="flex items-start justify-between gap-3.5">
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="type-section text-ink-primary">
                        {isCompletedHero
                          ? todayLog?.mode === 'floor2'
                            ? '保底已完成'
                            : '今日已完成'
                          : isFirstDay
                            ? '今日首課任務'
                            : '今日 10 分鐘任務'}
                      </h2>
                      {isCompletedHero ? (
                        <Badge tone="ok" size="sm">
                          {todayLog?.mode === 'floor2'
                            ? '2 分鐘保底已打卡'
                            : '10 分鐘達標'}
                        </Badge>
                      ) : (
                        <Badge tone="pine" size="md">
                          {queueBadgeLabel}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div
                    data-hero-ring-slot="right"
                    className="relative inline-flex shrink-0 items-center justify-center"
                  >
                    <ProgressRing
                      progress={isCompletedHero ? 1 : pendingRing.progress}
                      size={56}
                      strokeWidth={4}
                      tone={isCompletedHero ? 'ok' : pendingRing.tone}
                      ariaLabel={
                        isCompletedHero
                          ? todayLog?.mode === 'floor2'
                            ? '今日保底已完成 100%'
                            : '今日訓練已完成 100%'
                          : pendingRing.ariaLabel
                      }
                    >
                      {isCompletedHero ? (
                        <MotionPop
                          delight
                          y={0}
                          initialScale={0.9}
                          aria-hidden="true"
                          data-motion-seal="completed"
                          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-pine-tint-border bg-pine-tint text-pine-ink"
                        >
                          <CheckCircle2 className="size-5" strokeWidth={1.75} />
                        </MotionPop>
                      ) : (
                        <span className="flex flex-col items-center justify-center leading-none">
                          <span className="text-xs font-semibold text-ink-primary tabular-nums-data">
                            <AnimatedNumber
                              value={pendingRing.displayValue}
                              format={pendingRing.formatValue}
                            />
                          </span>
                          <span className="mt-0.5 text-[10px] font-medium text-ink-tertiary">
                            {pendingRing.caption}
                          </span>
                        </span>
                      )}
                    </ProgressRing>
                    {isCompletedHero && (
                      <SparkleBurst
                        burstKey={completedSparkleKey}
                        tone="gold"
                        size={62}
                      />
                    )}
                  </div>
                </div>

                <p
                  data-hero-description="true"
                  className="type-body text-ink-secondary"
                >
                  {heroDescription}
                </p>
              </div>

              {todayLog && (
                <dl className="grid grid-cols-3 divide-x divide-hairline-subtle rounded-[var(--radius-inner)] border border-hairline-subtle bg-paper-recessed py-3">
                  <div className="min-w-0 px-2 text-center sm:px-3">
                    <dt className="type-caption truncate text-ink-tertiary">今日張數</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-ink-primary tabular-nums-data sm:text-base">
                      <AnimatedNumber
                        value={todayLog.cardsReviewed}
                        format={formatCardsCountValue}
                      />
                    </dd>
                  </div>
                  <div className="min-w-0 px-2 text-center sm:px-3">
                    <dt className="type-caption truncate text-ink-tertiary">準確率</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-ink-primary tabular-nums-data sm:text-base">
                      {todayAccPercent !== null ? (
                        <AnimatedNumber
                          value={todayAccPercent}
                          format={formatPercentValue}
                        />
                      ) : (
                        '—'
                      )}
                    </dd>
                  </div>
                  <div className="min-w-0 px-2 text-center sm:px-3">
                    <dt className="type-caption truncate text-ink-tertiary">專注時長</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-ink-primary tabular-nums-data sm:text-base">
                      {formatDurationLabel(todayLog.durationSec)}
                    </dd>
                  </div>
                </dl>
              )}
            </div>

            {/* State ③ Gentle Backlog Protection Callout (full hairline inset, zero border-l stripes) */}
            {dailyQueue.backlogPausedNew && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-[var(--radius-inner)] border border-status-warn-border bg-status-warn-bg px-3.5 py-3 text-sm leading-relaxed text-status-warn-text tabular-nums-data"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="min-w-0">
                  待複習 {dailyQueue.dueCount} 詞，已暫緩派發新詞。先輕鬆清空待複習詞彙，再迎接下一批新詞。
                </p>
              </div>
            )}

            {/* Action Rail: Strictly ONE Oxford Pine Primary CTA + Calm Secondary Controls */}
            <div className="space-y-2.5 pt-0.5">
              {hasDailyItems ? (
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <m.div
                    data-magnetic-cta="true"
                    style={primaryCtaMagnetic.style}
                    {...primaryCtaMagnetic.handlers}
                    className="w-full sm:flex-1"
                  >
                    <Button
                      variant="primary"
                      size="md"
                      multiline
                      leftIcon={<Play className="size-4" />}
                      onClick={() => {
                        playTap();
                        onStartStudy('daily10');
                      }}
                      className="min-h-12 w-full py-3 text-base"
                    >
                      {todayLog?.mode === 'floor2'
                        ? '升級今日 10 分鐘'
                        : todayLog?.mode === 'daily10'
                          ? '繼續今日複習'
                          : '開始今日 10 分鐘'}
                    </Button>
                  </m.div>

                  {hasFloorItems && !todayLog && (
                    <Button
                      variant="secondary"
                      size="md"
                      multiline
                      leftIcon={<Clock className="size-4" />}
                      onClick={() => {
                        playTap();
                        onStartStudy('floor2');
                      }}
                      className="min-h-12 w-full py-3 text-sm sm:w-auto sm:min-w-[9.5rem]"
                    >
                      2 分鐘保底
                    </Button>
                  )}

                  {todayLog && (
                    <Button
                      variant="secondary"
                      size="md"
                      rightIcon={<ChevronRight className={CHEVRON_NUDGE_CLASS} />}
                      onClick={() => {
                        playTap();
                        onNavigateTab('dashboard');
                      }}
                      className="group min-h-12 w-full py-3 text-sm sm:w-auto"
                    >
                      前往儀表板
                    </Button>
                  )}
                </div>
              ) : canBonusNew ? (
                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                  <m.div
                    data-magnetic-cta="true"
                    style={primaryCtaMagnetic.style}
                    {...primaryCtaMagnetic.handlers}
                    className="w-full sm:flex-1"
                  >
                    <Button
                      variant="primary"
                      size="md"
                      multiline
                      leftIcon={<Plus className="size-4" />}
                      onClick={() => {
                        playTap();
                        onStartStudy('daily10', { allowExtraNew: true });
                      }}
                      className="min-h-12 w-full py-3 text-base"
                    >
                      加碼學 {extraNewCount} 個新詞
                    </Button>
                  </m.div>

                  <div
                    data-bonus-secondary-actions="true"
                    className={[
                      'grid gap-2.5 sm:flex sm:w-auto sm:items-center',
                      hasFloorItems ? 'grid-cols-2' : 'grid-cols-1',
                    ].join(' ')}
                  >
                    {hasFloorItems && (
                      <Button
                        variant="secondary"
                        size="md"
                        multiline
                        leftIcon={<Play className="size-4" />}
                        onClick={() => {
                          playTap();
                          onStartStudy('floor2');
                        }}
                        className="min-h-12 w-full py-3 text-sm sm:w-auto"
                      >
                        3 詞快速重溫
                      </Button>
                    )}

                    <Button
                      variant="secondary"
                      size="md"
                      multiline
                      rightIcon={<ChevronRight className={CHEVRON_NUDGE_CLASS} />}
                      onClick={() => {
                        playTap();
                        onNavigateTab('dashboard');
                      }}
                      className="group min-h-12 w-full py-3 text-sm sm:w-auto"
                    >
                      查看儀表板
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <m.div
                    data-magnetic-cta="true"
                    style={primaryCtaMagnetic.style}
                    {...primaryCtaMagnetic.handlers}
                    className="w-full sm:flex-1"
                  >
                    <Button
                      variant="primary"
                      size="md"
                      multiline
                      leftIcon={<Play className="size-4" />}
                      onClick={() => {
                        playTap();
                        if (hasFloorItems) {
                          onStartStudy('floor2');
                        } else {
                          onNavigateTab('vocab');
                        }
                      }}
                      className="min-h-12 w-full py-3 text-base"
                    >
                      {hasFloorItems ? '3 詞快速重溫' : '瀏覽雙語詞庫'}
                    </Button>
                  </m.div>

                  <Button
                    variant="secondary"
                    size="md"
                    rightIcon={<ChevronRight className={CHEVRON_NUDGE_CLASS} />}
                    onClick={() => {
                      playTap();
                      onNavigateTab('sunday');
                    }}
                    className="group min-h-12 w-full py-3 text-sm sm:w-auto"
                  >
                    前往週日產出
                  </Button>
                </div>
              )}

              {hasDailyItems && hasFloorItems && !todayLog && (
                <p className="type-caption text-ink-tertiary">
                  忙碌日可點「2 分鐘保底」，只溫 3 張卡也能輕鬆守住連續習慣。
                </p>
              )}
            </div>
          </div>
        </Card>
      </m.div>

      {/* Quiet Secondary Workout Strip: Sunday Output Shortcut (Support layer 2: 65ms, y: 6 -> 0) */}
      <m.div
        data-motion-role="support"
        initial={
          IS_TEST_ENV
            ? false
            : reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 6 }
        }
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={lowerSupportTransition}
      >
        <button
          type="button"
          onClick={() => {
            playTap();
            onNavigateTab('sunday');
          }}
          className="group flex min-h-14 w-full items-center justify-between gap-4 rounded-[var(--radius-card)] border border-hairline-default bg-paper-surface px-4 py-3.5 text-left shadow-[var(--shadow-card)] dark:shadow-none cursor-pointer ui-pressable ui-card-interactive ui-vellum-sheen motion-reduce:transition-none sm:px-5"
        >
          <span className="min-w-0 space-y-0.5">
            <span className="block text-sm font-medium text-ink-primary">
              週日產出
            </span>
            <span className="block type-caption text-ink-tertiary">
              用本週所學詞彙寫 80 字短文或 60 秒口說練習
            </span>
          </span>

          <span className="inline-flex shrink-0 items-center gap-2 text-ink-tertiary">
            <span
              className={[
                'inline-flex items-center rounded-full border px-2.5 py-0.5 font-ipa text-xs font-medium whitespace-nowrap tabular-nums-data',
                sundayGoalReached
                  ? 'border-status-ok-border bg-status-ok-bg text-status-ok-text'
                  : 'border-hairline-default bg-paper-recessed text-ink-secondary',
              ].join(' ')}
            >
              {kpi.weeklyUsedWordsCount} / {kpi.weeklyUsedWordsGoal}
            </span>
            <ChevronRight className={CHEVRON_NUDGE_CLASS} aria-hidden="true" />
          </span>
        </button>
      </m.div>

      {/* Expandable Today's Preview Word List (Support layer 2: quick non-blocking 0/30/55/75/90ms row micro-wave) */}
      {previewItems.length > 0 && (
        <m.section
          aria-labelledby="preview-heading"
          data-motion-role="support"
          initial={IS_TEST_ENV ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={decorationTransition}
          className="space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <h2 id="preview-heading" className="type-section text-ink-primary">
                今日待溫詞預覽
              </h2>
              <span className="type-caption text-ink-tertiary tabular-nums-data">
                前 {previewItems.length} 詞
              </span>
            </div>

            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ChevronRight className={CHEVRON_NUDGE_CLASS} />}
              onClick={() => {
                playTap();
                onNavigateTab('vocab');
              }}
              className="group -mr-2 text-ink-secondary"
            >
              全部詞庫
            </Button>
          </div>

          <Card as="div" elevation="raised" padding="none" className="overflow-hidden">
            <ul className="divide-y divide-hairline-subtle">
              {previewItems.map((item, rowIndex) => {
                const { entry, isNew, progress } = item;
                const isExpanded = expandedWordId === entry.id;
                const drawerId = `home-preview-drawer-${entry.id}`;
                const rowDelaySec =
                  PREVIEW_ROW_DELAYS_SEC[rowIndex] ??
                  PREVIEW_ROW_DELAYS_SEC[PREVIEW_ROW_DELAYS_SEC.length - 1];
                const isSpeakingWord =
                  speech.isSpeaking &&
                  speech.activeAudioKey?.wordId === entry.id &&
                  speech.activeAudioKey?.kind === 'word';
                const isSpeakingExample =
                  speech.isSpeaking &&
                  speech.activeAudioKey?.wordId === entry.id &&
                  speech.activeAudioKey?.kind === 'example';

                const statusBadge = isNew
                  ? { label: '新詞', tone: 'pine' as const }
                  : progress && progress.box === 0
                    ? { label: '重溫', tone: 'warn' as const }
                    : {
                        label: `Box ${progress?.box ?? 1}`,
                        tone: (progress && progress.box >= 5 ? 'ok' : 'neutral') as
                          | 'ok'
                          | 'neutral',
                      };

                const toggleExpand = () => {
                  playTap();
                  wordLookup?.closeLookup();
                  if (isExpanded && speech.activeAudioKey?.wordId === entry.id) {
                    speech.stop();
                  }
                  setExpandedWordId((prev) => (prev === entry.id ? null : entry.id));
                };

                return (
                  <m.li
                    key={entry.id}
                    data-preview-row-delay-ms={String(Math.round(rowDelaySec * 1000))}
                    initial={
                      IS_TEST_ENV
                        ? false
                        : reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 8 }
                    }
                    animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    transition={
                      reducedMotion
                        ? TRANSITION_REDUCED
                        : {
                            duration: HOME_SUPPORT_DURATION,
                            ease: EASE_OUT_EXPO,
                            delay: rowDelaySec,
                          }
                    }
                  >
                    <div className="relative flex items-center justify-between gap-3 px-4 py-3 transition-colors duration-150 ease-[var(--ease-out)] ui-hover-surface motion-reduce:transition-none sm:px-5 sm:py-3.5">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={drawerId}
                        onClick={toggleExpand}
                        className="min-w-0 flex-1 min-h-11 py-1 text-left cursor-pointer focus-visible:outline-none after:content-[''] after:absolute after:inset-0 after:z-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-pine-solid dark:focus-visible:after:ring-pine-ink"
                      >
                        <span
                          data-preview-row-stack="true"
                          className="flex flex-col items-start gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-2.5 sm:gap-y-1"
                        >
                          <span
                            lang="en"
                            translate="no"
                            className="type-headword text-[1.375rem] leading-[1.2] text-ink-primary break-words [overflow-wrap:anywhere] sm:text-[1.5rem]"
                          >
                            {entry.word}
                          </span>
                          <span
                            data-preview-row-meta="true"
                            className="inline-flex flex-wrap items-center gap-2 sm:items-baseline sm:gap-2.5"
                          >
                            <span className="type-caption text-ink-tertiary">
                              {POS_LABELS[entry.pos]}
                            </span>
                            <Badge tone={statusBadge.tone} size="sm">
                              {statusBadge.label}
                            </Badge>
                          </span>
                        </span>
                      </button>

                      <div className="relative z-10 flex shrink-0 items-center gap-1 pointer-events-none">
                        <button
                          type="button"
                          disabled={!speech.isSupported}
                          aria-label={`朗讀單字 ${entry.word}`}
                          aria-pressed={isSpeakingWord}
                          data-playing={isSpeakingWord ? 'true' : 'false'}
                          onClick={() =>
                            speech.speak(entry.word, {
                              audioKey: { wordId: entry.id, kind: 'word' },
                            })
                          }
                          className={[
                            'pointer-events-auto relative z-10 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border cursor-pointer ui-pressable motion-reduce:transition-none disabled:opacity-45 disabled:cursor-not-allowed',
                            isSpeakingWord
                              ? 'border-pine-tint-border bg-pine-tint text-pine-ink'
                              : 'border-hairline-default bg-paper-recessed text-ink-secondary ui-hover-control',
                          ].join(' ')}
                        >
                          {isSpeakingWord && (
                            <span
                              aria-hidden="true"
                              data-audio-ripple="word"
                              className="pointer-events-none absolute inset-0 rounded-full border border-pine-solid/60 dark:border-pine-ink/60 ui-audio-ripple motion-reduce:animate-none motion-reduce:opacity-0"
                            />
                          )}
                          <AudioStateIcon
                            playing={isSpeakingWord}
                            slotClassName="size-4"
                            iconClassName="size-4"
                            waveClassName="h-3.5"
                          />
                        </button>

                        <m.span
                          aria-hidden="true"
                          initial={false}
                          animate={
                            IS_TEST_ENV
                              ? undefined
                              : { rotate: isExpanded ? 180 : 0 }
                          }
                          transition={
                            reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY
                          }
                          style={
                            IS_TEST_ENV
                              ? {
                                  transform: isExpanded
                                    ? 'rotate(180deg)'
                                    : 'rotate(0deg)',
                                }
                              : undefined
                          }
                          data-chevron-expanded={isExpanded ? 'true' : 'false'}
                          className={[
                            'inline-flex size-9 items-center justify-center transition-colors duration-150 ease-[var(--ease-out)] motion-reduce:transition-none',
                            isExpanded ? 'text-ink-primary' : 'text-ink-tertiary',
                          ].join(' ')}
                        >
                          <ChevronDown
                            className="size-4 shrink-0"
                            strokeWidth={1.75}
                          />
                        </m.span>
                      </div>
                    </div>

                    <MotionCollapse open={isExpanded}>
                      <div
                        id={drawerId}
                        className="space-y-3.5 border-t border-hairline-subtle bg-paper-recessed px-4 py-4 sm:px-5"
                      >
                        {/* Vocabulary iOS IPA Capsule & Band Meta */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center rounded-full border border-hairline-default bg-paper-surface px-3 py-1 font-ipa text-xs text-ink-secondary">
                            {entry.ipa}
                          </span>
                          <span className="type-caption text-ink-tertiary tabular-nums-data">
                            Band {entry.band}
                          </span>
                        </div>

                        {/* Cantonese / Traditional Chinese Meaning (16px floor, zero truncation) */}
                        <p className="type-body text-ink-primary">
                          {entry.zhMeaning}
                        </p>

                        {/* Upgrade From Callout */}
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 rounded-[var(--radius-control)] border border-pine-tint-border bg-pine-tint px-3 py-2">
                          <span
                            lang="en"
                            className="type-caption shrink-0 font-semibold text-pine-ink"
                          >
                            Upgrade From
                          </span>
                          <span
                            lang="en"
                            className="min-w-0 text-sm font-medium text-pine-ink"
                          >
                            {entry.upgradeFrom}
                          </span>
                        </div>

                        {/* Classic Example Sentence with Optional Audio Playback */}
                        <div className="space-y-1.5 border-t border-hairline-subtle pt-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="type-caption text-ink-tertiary">
                              經典例句
                            </span>
                            {speech.isSupported && (
                              <button
                                type="button"
                                aria-label={`朗讀例句 ${entry.word}`}
                                aria-pressed={isSpeakingExample}
                                data-playing={isSpeakingExample ? 'true' : 'false'}
                                onClick={() =>
                                  speech.speak(entry.exampleSentence, {
                                    audioKey: { wordId: entry.id, kind: 'example' },
                                  })
                                }
                                className={[
                                  'inline-flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium cursor-pointer ui-pressable motion-reduce:transition-none -my-2 -mr-2',
                                  isSpeakingExample
                                    ? 'text-pine-ink'
                                    : 'text-ink-tertiary ui-hover-surface',
                                ].join(' ')}
                              >
                                <span
                                  aria-hidden="true"
                                  className={[
                                    'relative inline-flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-150 ease-[var(--ease-out)] motion-reduce:transition-none',
                                    isSpeakingExample
                                      ? 'border border-pine-tint-border bg-pine-tint text-pine-ink'
                                      : '',
                                  ]
                                    .filter(Boolean)
                                    .join(' ')}
                                >
                                  {isSpeakingExample && (
                                    <span
                                      aria-hidden="true"
                                      data-audio-ripple="example"
                                      className="pointer-events-none absolute inset-0 rounded-full border border-pine-solid/60 dark:border-pine-ink/60 ui-audio-ripple motion-reduce:animate-none motion-reduce:opacity-0"
                                    />
                                  )}
                                  <AudioStateIcon
                                    playing={isSpeakingExample}
                                    slotClassName="size-3.5"
                                    iconClassName="size-3.5"
                                    waveClassName="h-3"
                                  />
                                </span>
                                <span>{isSpeakingExample ? '播放中…' : '聽例句'}</span>
                              </button>
                            )}
                          </div>
                          <p lang="en" className="type-body text-ink-primary">
                            <InteractiveText
                              text={entry.exampleSentence}
                              sourceSentence={entry.exampleSentence}
                              sourceWordId={entry.id}
                            />
                          </p>
                        </div>

                        {/* Top 2 Collocations */}
                        {entry.collocations.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <span className="type-caption mr-1 text-ink-tertiary">
                              常用搭配
                            </span>
                            {entry.collocations.slice(0, 2).map((collocation) => (
                              <span
                                key={collocation}
                                lang="en"
                                className="rounded-[var(--radius-badge)] border border-hairline-subtle bg-paper-surface px-2.5 py-1 text-xs font-medium text-ink-secondary"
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
                      </div>
                    </MotionCollapse>
                  </m.li>
                );
              })}
            </ul>
          </Card>
        </m.section>
      )}
    </div>
  );
}
