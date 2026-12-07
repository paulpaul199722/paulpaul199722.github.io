import { useMemo } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  PenLine,
  Play,
  Plus,
} from 'lucide-react';
import type { SessionMode, TopicId } from '../../types/ielts';
import { useAppStore } from '../../context/AppStore';
import { TOPIC_META, VOCAB_LIST } from '../../data/vocab';
import {
  DAILY_NEW_WORD_LIMIT,
  buildSessionQueue,
  computeKpiMetrics,
  formatLocalDate,
  type AccuracyHealthStatus,
} from '../../lib/srs';
import { Badge, Button, Card, type BadgeTone } from '../../components/ui';
import type { AppTab } from '../../components/layout/AppShell';

export interface StartStudyOptions {
  allowExtraNew?: boolean;
}

export interface HomeViewProps {
  onStartStudy: (mode: SessionMode, options?: StartStudyOptions) => void;
  onNavigateTab: (tab: AppTab) => void;
}

const HEALTH_BADGE_MAP: Record<
  AccuracyHealthStatus,
  { label: string; tone: BadgeTone }
> = {
  insufficient: { label: '樣本累積中', tone: 'neutral' },
  low: { label: '<80% 建議減速', tone: 'warn' },
  optimal: { label: '80–90% 最佳區間', tone: 'ok' },
  good: { label: '90–95% 表現穩定', tone: 'ok' },
  high: { label: '>95% 掌握穩固', tone: 'info' },
};

function formatDurationLabel(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins <= 0) return `${secs} 秒`;
  if (secs === 0) return `${mins} 分鐘`;
  return `${mins} 分 ${secs} 秒`;
}

export function HomeView({ onStartStudy, onNavigateTab }: HomeViewProps) {
  const { state } = useAppStore();

  const {
    todayDisplay,
    isSunday,
    todayLog,
    kpi,
    dailyQueue,
    floorQueue,
    dueInDaily,
    learnedTodayCount,
    topicSummaryItems,
    previewItems,
  } = useMemo(() => {
    const now = new Date();
    const todayStr = formatLocalDate(now);
    const datePart = new Intl.DateTimeFormat('zh-HK', {
      month: 'long',
      day: 'numeric',
    }).format(now);
    const weekdayPart = new Intl.DateTimeFormat('zh-HK', {
      weekday: 'long',
    }).format(now);
    const formattedDate = `${datePart} · ${weekdayPart}`;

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
    const learnedToday = Object.values(state.progress).filter(
      (p) => p.learnedDate === todayStr
    ).length;

    const topicCounts = new Map<TopicId, number>();
    for (const item of dQueue.items) {
      topicCounts.set(
        item.entry.topic,
        (topicCounts.get(item.entry.topic) ?? 0) + 1
      );
    }
    const topicsList = Array.from(topicCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([topicId, count]) => ({
        topicId,
        label: `${TOPIC_META[topicId].label} ${count}`,
      }));

    return {
      todayDisplay: formattedDate,
      isSunday: now.getDay() === 0,
      todayLog: state.dailyLogs[todayStr],
      kpi: computedKpi,
      dailyQueue: dQueue,
      floorQueue: fQueue,
      dueInDaily: dueCountInDaily,
      learnedTodayCount: learnedToday,
      topicSummaryItems: topicsList,
      previewItems: dQueue.items.slice(0, 5),
    };
  }, [state.dailyLogs, state.progress, state.writings]);

  const healthBadge = HEALTH_BADGE_MAP[kpi.accuracyHealth];
  const todayAccPercent =
    todayLog && todayLog.totalAttempts > 0
      ? Math.round((todayLog.correctCount / todayLog.totalAttempts) * 100)
      : null;

  const isFirstDay =
    kpi.checkedInDaysTotal === 0 && kpi.unseenCount === kpi.totalVocabCount;
  const hasDailyItems = dailyQueue.items.length > 0;
  const hasFloorItems = floorQueue.items.length > 0;
  const remainingNewQuota = dailyQueue.backlogPausedNew
    ? 0
    : Math.max(0, DAILY_NEW_WORD_LIMIT - learnedTodayCount);
  const extraNewCount = Math.min(DAILY_NEW_WORD_LIMIT, kpi.unseenCount);
  const canBonusNew =
    !hasDailyItems && extraNewCount > 0 && !dailyQueue.backlogPausedNew;

  let launchpadHeading: string;
  if (todayLog?.mode === 'floor2') {
    launchpadHeading = hasDailyItems
      ? '今日保底打卡已完成，隨時可升級 10 分鐘'
      : '今日保底打卡已完成';
  } else if (todayLog?.mode === 'daily10') {
    launchpadHeading = hasDailyItems
      ? '今日目標已完成，仍有待溫習詞卡'
      : '今日目標已完成';
  } else if (!hasDailyItems) {
    launchpadHeading = '今日目標已完成';
  } else if (dueInDaily === 0 && dailyQueue.newCount > 0) {
    launchpadHeading = `今日任務 · ${dailyQueue.newCount} 個新詞`;
  } else {
    launchpadHeading = '今日訓練隊列';
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 sm:space-y-6">
      {/* Page Title Row (zero eyebrow above heading) */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 className="type-title">今日詞彙訓練</h1>
        <span className="inline-flex items-center gap-1.5 text-sm text-ink-tertiary whitespace-nowrap">
          <Calendar className="size-4 shrink-0" aria-hidden="true" />
          <span>{todayDisplay}</span>
        </span>
      </div>

      {/* Day-1 Calm Welcome Strip vs Returning Compact 4-Metric Strip */}
      {isFirstDay ? (
        <section
          aria-label="今日學習概況"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-[var(--radius-inner)] bg-paper-surface border border-hairline-default px-4 py-3 text-sm"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-primary">
            <Badge tone="pine" size="sm">
              Day 1
            </Badge>
            <span className="font-medium">
              目標 {dailyQueue.newCount || DAILY_NEW_WORD_LIMIT} 個 B2→C1 核心詞
            </span>
          </div>
          <span className="text-ink-tertiary whitespace-nowrap tabular-nums-data">
            約 3–5 分鐘 · 共 {kpi.totalVocabCount} 詞庫
          </span>
        </section>
      ) : (
        <section
          aria-label="今日學習概況"
          className="grid grid-cols-2 md:grid-cols-4 gap-px overflow-hidden rounded-[var(--radius-card)] bg-hairline-subtle border border-hairline-default"
        >
          <div className="bg-paper-surface px-3.5 py-3 min-w-0">
            <p className="text-sm font-medium text-ink-secondary truncate">連續打卡</p>
            <p className="mt-1 type-kpi tabular-nums-data">
              {kpi.currentStreak}
              <span className="ml-1 text-sm font-normal text-ink-tertiary">日</span>
            </p>
            <p className="mt-1 text-xs text-ink-tertiary truncate tabular-nums-data">
              最長 {kpi.longestStreak} 日
            </p>
          </div>

          <div className="bg-paper-surface px-3.5 py-3 min-w-0">
            <p className="text-sm font-medium text-ink-secondary truncate">今日到期</p>
            <p className="mt-1 type-kpi tabular-nums-data">
              {dailyQueue.dueCount}
              <span className="ml-1 text-sm font-normal text-ink-tertiary">詞</span>
            </p>
            <p className="mt-1 text-xs text-ink-tertiary truncate tabular-nums-data">
              {dailyQueue.backlogPausedNew
                ? '新字上限 0（已暫緩）'
                : learnedTodayCount > 0 && remainingNewQuota === 0
                  ? `今日已學 ${learnedTodayCount} 新詞`
                  : learnedTodayCount > 0
                    ? `剩餘新字額度 ${remainingNewQuota} 詞`
                    : `新字上限 ${DAILY_NEW_WORD_LIMIT} 詞`}
            </p>
          </div>

          <div className="bg-paper-surface px-3.5 py-3 min-w-0">
            <p className="text-sm font-medium text-ink-secondary truncate">已掌握熟字</p>
            <p className="mt-1 type-kpi tabular-nums-data">
              {kpi.matureCount}
              <span className="ml-1 text-sm font-normal text-ink-tertiary">
                {' '}/ {kpi.totalVocabCount}
              </span>
            </p>
            <p className="mt-1 text-xs text-ink-tertiary truncate tabular-nums-data">
              學習中 {kpi.learningCount} 詞
            </p>
          </div>

          <div className="bg-paper-surface px-3.5 py-3 min-w-0">
            <p className="text-sm font-medium text-ink-secondary truncate">7 日答對率</p>
            <p className="mt-1 type-kpi tabular-nums-data">
              {kpi.rolling7dAccuracyPercent !== null
                ? `${kpi.rolling7dAccuracyPercent}%`
                : '—'}
            </p>
            <div className="mt-1">
              <Badge tone={healthBadge.tone} size="sm">
                {healthBadge.label}
              </Badge>
            </div>
          </div>
        </section>
      )}

      {/* Primary Launchpad Card (Operate mode focal surface) */}
      <Card elevation="raised" padding="lg" aria-labelledby="launchpad-heading">
        {todayLog && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-hairline-subtle">
            <Badge tone="ok" size="md">
              <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
              <span>
                今日已完成打卡 ·{' '}
                {todayLog.mode === 'daily10' ? '10 分鐘完整' : '2 分鐘保底'}
              </span>
            </Badge>
            <span className="text-sm text-ink-secondary tabular-nums-data">
              溫習 {todayLog.cardsReviewed} 張 · 新學 {todayLog.newWordsLearned} 詞
              {todayAccPercent !== null ? ` · 準確率 ${todayAccPercent}%` : ''} ·{' '}
              {formatDurationLabel(todayLog.durationSec)}
            </span>
          </div>
        )}

        <div className="space-y-2">
          <h2 id="launchpad-heading" className="type-section">
            {launchpadHeading}
          </h2>

          <p className="type-body text-ink-secondary max-w-[65ch]">
            {hasDailyItems ? (
              <>
                今日組合：
                {dueInDaily === 0 && dailyQueue.newCount > 0 ? (
                  <span className="font-medium text-ink-primary tabular-nums-data whitespace-nowrap">
                    {dailyQueue.newCount} 個精選新詞
                  </span>
                ) : (
                  <span className="font-medium text-ink-primary tabular-nums-data whitespace-nowrap">
                    {dueInDaily} 舊字 + {dailyQueue.newCount} 新字
                  </span>
                )}
                （共{' '}
                <span className="tabular-nums-data">{dailyQueue.items.length}</span>{' '}
                張卡
                {topicSummaryItems.map((item) => (
                  <span key={item.topicId}>
                    {' · '}
                    <span className="whitespace-nowrap">{item.label}</span>
                  </span>
                ))}
                ）。
              </>
            ) : todayLog?.mode === 'daily10' ? (
              '今日到期溫習同每日新詞額度已經完成，明日系統會自動安排下一輪複習。'
            ) : (
              '今日所有到期舊字同現有新字已經清晒，進度維持得非常穩陣。'
            )}
          </p>
        </div>

        {dailyQueue.backlogPausedNew && dailyQueue.backlogMessage && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-[var(--radius-inner)] bg-status-warn-bg border border-status-warn-border px-3.5 py-2.5 text-sm text-status-warn-text"
          >
            <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="min-w-0 leading-relaxed">{dailyQueue.backlogMessage}</p>
          </div>
        )}

        {/* Primary & Secondary Launch Actions */}
        <div className="mt-5 flex flex-col gap-3">
          {hasDailyItems ? (
            <Button
              variant="primary"
              size="md"
              fullWidth
              leftIcon={<Play className="size-4" />}
              onClick={() => onStartStudy('daily10')}
              className="py-3 text-base"
            >
              {todayLog?.mode === 'floor2'
                ? '升級完成今日 10 分鐘'
                : todayLog?.mode === 'daily10'
                  ? '繼續溫習餘下詞卡'
                  : '開始今日 10 分鐘'}
            </Button>
          ) : canBonusNew ? (
            <>
              <Button
                variant="primary"
                size="md"
                fullWidth
                leftIcon={<Plus className="size-4" />}
                onClick={() => onStartStudy('daily10', { allowExtraNew: true })}
                className="py-3 text-base"
              >
                加碼學多 {extraNewCount} 個新詞（自由進度）
              </Button>
              {hasFloorItems && (
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  leftIcon={<Play className="size-4" />}
                  onClick={() => onStartStudy('floor2')}
                >
                  再做 3 詞鞏固重溫
                </Button>
              )}
            </>
          ) : (
            <Button
              variant="primary"
              size="md"
              fullWidth
              leftIcon={<Play className="size-4" />}
              onClick={() =>
                hasFloorItems
                  ? onStartStudy('floor2')
                  : onNavigateTab('vocab')
              }
              className="py-3 text-base"
            >
              {hasFloorItems ? '再做 3 詞鞏固重溫' : '前往詞庫複習'}
            </Button>
          )}

          {hasDailyItems && hasFloorItems && !todayLog && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1">
              <Button
                variant="secondary"
                size="md"
                leftIcon={<Clock className="size-4" />}
                onClick={() => onStartStudy('floor2')}
              >
                今日好忙 · 2 分鐘保底
              </Button>
              <p className="text-sm text-ink-tertiary">
                {isFirstDay
                  ? '3 張速溫卡 · 忙到冇時間都可完成今日保底打卡'
                  : '3 張速溫卡 · 照留淺色熱力圖打卡，守住連續紀錄'}
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Sunday Output Prompt (emphasized calmly on Sundays, compact shortcut on weekdays) */}
      {isSunday ? (
        <Card elevation="flat" padding="md">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="pine" size="sm">
                  週日實戰日
                </Badge>
                <span className="text-sm font-medium text-ink-primary">
                  把本週學過嘅字真正用出嚟
                </span>
              </div>
              <p className="text-sm text-ink-secondary">
                同主題 5 詞實戰：寫約 80 字短評，或者屋企 1 分鐘開口講。本週已產出{' '}
                <span className="font-medium text-ink-primary tabular-nums-data whitespace-nowrap">
                  {kpi.weeklyUsedWordsCount} / {kpi.weeklyUsedWordsGoal}
                </span>{' '}
                詞。
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<PenLine className="size-4" />}
              onClick={() => onNavigateTab('sunday')}
              className="shrink-0"
            >
              進入週日產出
            </Button>
          </div>
        </Card>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-4 py-3">
          <div className="min-w-0 text-sm text-ink-secondary leading-snug">
            <span>週日產出進度：本週已實戰 </span>
            <span className="font-medium text-ink-primary tabular-nums-data whitespace-nowrap">
              {kpi.weeklyUsedWordsCount} / {kpi.weeklyUsedWordsGoal}
            </span>
            <span> 個同主題目標詞</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            rightIcon={<ChevronRight className="size-4" />}
            onClick={() => onNavigateTab('sunday')}
            className="shrink-0"
          >
            週日產出
          </Button>
        </div>
      )}

      {/* Subtle Queue Preview (badges sit cleanly on headword line so zhMeaning gets full width) */}
      {previewItems.length > 0 && (
        <section aria-labelledby="preview-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="preview-heading" className="text-sm font-medium text-ink-secondary">
              即將訓練詞彙預覽（前 {previewItems.length} 個）
            </h2>
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ChevronRight className="size-4" />}
              onClick={() => onNavigateTab('vocab')}
            >
              全部詞庫
            </Button>
          </div>

          <div className="overflow-hidden rounded-[var(--radius-card)] bg-paper-surface border border-hairline-default divide-y divide-hairline-subtle">
            {previewItems.map((item) => (
              <div
                key={item.entry.id}
                className="px-4 py-3 space-y-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <span lang="en" className="font-editorial text-lg font-semibold text-ink-primary">
                      {item.entry.word}
                    </span>
                    <span className="font-ipa text-xs text-ink-tertiary">
                      {item.entry.ipa}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                    <Badge tone="neutral" size="sm">
                      {TOPIC_META[item.entry.topic].label}
                    </Badge>
                    <Badge tone={item.isNew ? 'pine' : 'neutral'} size="sm">
                      {item.isNew ? '新詞' : `Box ${item.progress?.box ?? 0}`}
                    </Badge>
                  </div>
                </div>

                <p className="text-sm text-ink-secondary leading-snug">
                  {item.entry.zhMeaning}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
