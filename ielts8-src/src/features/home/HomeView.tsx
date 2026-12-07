import { useMemo } from 'react';
import {
  AlertCircle,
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
import { Badge, Button, type BadgeTone } from '../../components/ui';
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
    <div className="max-w-3xl space-y-7 sm:space-y-8">
      {/* Architectural Poster Header Row (zero eyebrow kicker above h1) */}
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 border-b border-hairline-strong pb-4">
        <h1 className="type-title min-w-0 break-words">今日詞彙訓練</h1>
        <p className="min-w-0 text-xs sm:text-sm text-ink-tertiary tabular-nums-data">
          {todayDisplay} · 365 日進度
        </p>
      </header>

      {/* Day-1 Calm Hairline Band vs Returning Open 4-Column Architectural Numeral Strip */}
      {isFirstDay ? (
        <section
          aria-label="今日學習概況"
          className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-hairline-default pb-5"
        >
          <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1 min-w-0">
            <span
              lang="en"
              className="type-display-num text-[1.75rem] sm:text-[2.125rem] text-ink-primary"
            >
              Day 1
            </span>
            <span className="min-w-0 text-base font-medium text-ink-primary break-words">
              目標 {dailyQueue.newCount || DAILY_NEW_WORD_LIMIT} 個 B2→C1 核心詞
            </span>
          </div>
          <span className="min-w-0 text-xs sm:text-sm text-ink-tertiary tabular-nums-data">
            約 3–5 分鐘 · 共 {kpi.totalVocabCount} 詞庫
          </span>
        </section>
      ) : (
        <section
          aria-label="今日學習概況"
          className="grid grid-cols-2 lg:grid-cols-4 border-b border-hairline-default"
        >
          <div className="min-w-0 py-3.5 pr-2.5 sm:pr-4">
            <p className="type-label text-ink-secondary break-words">連續打卡</p>
            <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span
                lang="en"
                className="type-display-num text-[clamp(1.375rem,3.4vw,3rem)] text-ink-primary"
              >
                {kpi.currentStreak}
              </span>
              <span className="text-xs text-ink-tertiary">日</span>
            </p>
            <p className="mt-1 text-xs text-ink-tertiary tabular-nums-data break-words">
              最長 {kpi.longestStreak} 日
            </p>
          </div>

          <div className="min-w-0 py-3.5 pl-2.5 sm:pl-4 border-l border-hairline-default lg:px-5">
            <p className="type-label text-ink-secondary break-words">今日到期</p>
            <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span
                lang="en"
                className="type-display-num text-[clamp(1.375rem,3.4vw,3rem)] text-ink-primary"
              >
                {dailyQueue.dueCount}
              </span>
              <span className="text-xs text-ink-tertiary">詞</span>
            </p>
            <p className="mt-1 text-xs text-ink-tertiary leading-snug tabular-nums-data break-words">
              {dailyQueue.backlogPausedNew
                ? '新字上限 0（已暫緩）'
                : learnedTodayCount > 0 && remainingNewQuota === 0
                  ? `今日已學 ${learnedTodayCount} 新詞`
                  : learnedTodayCount > 0
                    ? `剩餘新字額度 ${remainingNewQuota} 詞`
                    : `新字上限 ${DAILY_NEW_WORD_LIMIT} 詞`}
            </p>
          </div>

          <div className="min-w-0 py-3.5 pr-2.5 sm:pr-4 border-t border-hairline-default lg:border-t-0 lg:border-l lg:px-5">
            <p className="type-label text-ink-secondary break-words">已掌握熟字</p>
            <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span
                lang="en"
                className="type-display-num text-[clamp(1.375rem,3.4vw,3rem)] text-ink-primary"
              >
                {kpi.matureCount}
              </span>
              <span className="font-ipa text-xs text-ink-tertiary tabular-nums-data">
                / {kpi.totalVocabCount}
              </span>
            </p>
            <p className="mt-1 text-xs text-ink-tertiary tabular-nums-data break-words">
              學習中 {kpi.learningCount} 詞
            </p>
          </div>

          <div className="min-w-0 py-3.5 pl-2.5 sm:pl-4 border-t border-l border-hairline-default lg:border-t-0 lg:pl-5">
            <p className="type-label text-ink-secondary break-words">7 日答對率</p>
            <p className="mt-1.5 flex flex-wrap items-baseline">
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
            <div className="mt-1.5 min-w-0">
              <Badge tone={healthBadge.tone} size="sm" className="rounded-[2px]">
                {healthBadge.label}
              </Badge>
            </div>
          </div>
        </section>
      )}

      {/* Primary Study Focal Sheet (single flat architectural paper plane, zero nested cards) */}
      <section
        aria-labelledby="launchpad-heading"
        className="arch-sheet bg-paper-surface border border-hairline-default rounded-none px-4 py-5 sm:p-7 space-y-5"
      >
        {todayLog && (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-hairline-default">
            <Badge tone="ok" size="md" className="rounded-[2px]">
              <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
              <span>
                今日已完成打卡 ·{' '}
                {todayLog.mode === 'daily10' ? '10 分鐘完整' : '2 分鐘保底'}
              </span>
            </Badge>
            <span className="min-w-0 text-xs sm:text-sm text-ink-secondary tabular-nums-data">
              溫習 {todayLog.cardsReviewed} 張 · 新學 {todayLog.newWordsLearned} 詞
              {todayAccPercent !== null ? ` · 準確率 ${todayAccPercent}%` : ''} ·{' '}
              {formatDurationLabel(todayLog.durationSec)}
            </span>
          </div>
        )}

        <div className="space-y-2 min-w-0">
          <h2 id="launchpad-heading" className="type-section break-words">
            {launchpadHeading}
          </h2>

          <p className="type-body text-ink-secondary max-w-[65ch] break-words">
            {hasDailyItems ? (
              <>
                今日組合：
                {dueInDaily === 0 && dailyQueue.newCount > 0 ? (
                  <span className="font-medium text-ink-primary tabular-nums-data sm:whitespace-nowrap">
                    {dailyQueue.newCount} 個精選新詞
                  </span>
                ) : (
                  <span className="font-medium text-ink-primary tabular-nums-data sm:whitespace-nowrap">
                    {dueInDaily} 舊字 + {dailyQueue.newCount} 新字
                  </span>
                )}
                （共{' '}
                <span className="font-ipa tabular-nums-data">
                  {dailyQueue.items.length}
                </span>{' '}
                張卡
                {topicSummaryItems.map((item) => (
                  <span key={item.topicId}>
                    {' · '}
                    <span className="sm:whitespace-nowrap">{item.label}</span>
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
            className="flex items-start gap-2.5 border-l-2 border-status-warn-border bg-status-warn-bg px-3.5 py-2.5 text-sm text-status-warn-text"
          >
            <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="min-w-0 leading-relaxed">{dailyQueue.backlogMessage}</p>
          </div>
        )}

        {/* Monumental Primary CTA & Understated Hairline Secondary Rescue Action */}
        <div className="space-y-3 pt-1">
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
                multiline
                leftIcon={<Plus className="size-4" />}
                onClick={() => onStartStudy('daily10', { allowExtraNew: true })}
                className="min-h-12 rounded-[2px] bg-ink-primary text-on-accent border border-ink-primary py-3.5 text-base"
              >
                加碼學多 {extraNewCount} 個新詞（自由進度）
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
                  再做 3 詞鞏固重溫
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
              {hasFloorItems ? '再做 3 詞鞏固重溫' : '前往詞庫複習'}
            </Button>
          )}

          {hasDailyItems && hasFloorItems && !todayLog && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-1">
              <Button
                variant="secondary"
                size="md"
                multiline
                leftIcon={<Clock className="size-4" />}
                onClick={() => onStartStudy('floor2')}
                className="min-h-11 w-full sm:w-auto rounded-[2px] border-hairline-strong"
              >
                今日好忙 · 2 分鐘保底
              </Button>
              <p className="min-w-0 text-sm text-ink-tertiary leading-snug">
                {isFirstDay
                  ? '3 張速溫卡 · 忙到冇時間都可完成今日保底打卡'
                  : '3 張速溫卡 · 照留淺色熱力圖打卡，守住連續紀錄'}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Open Hairline Sunday Output Shortcut (border-t only so no twin rule above .arch-section) */}
      {isSunday ? (
        <section
          aria-label="週日產出實戰"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 border-t border-hairline-default pt-4"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="pine" size="sm" className="rounded-[2px]">
                週日實戰日
              </Badge>
              <span className="text-sm font-medium text-ink-primary">
                把本週學過嘅字真正用出嚟
              </span>
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed">
              同主題 5 詞實戰：寫約 80 字短評，或者屋企 1 分鐘開口講。本週已產出{' '}
              <span className="font-ipa font-medium text-ink-primary tabular-nums-data whitespace-nowrap">
                {kpi.weeklyUsedWordsCount} / {kpi.weeklyUsedWordsGoal}
              </span>{' '}
              詞。
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            multiline
            leftIcon={<PenLine className="size-4" />}
            onClick={() => onNavigateTab('sunday')}
            className="min-h-11 pointer-fine:min-h-11 w-full sm:w-auto shrink-0 rounded-[2px] border-hairline-strong"
          >
            進入週日產出
          </Button>
        </section>
      ) : (
        <section
          aria-label="週日產出進度"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-t border-hairline-default pt-3.5"
        >
          <div className="min-w-0 text-sm text-ink-secondary leading-relaxed">
            <span>週日產出進度：本週已實戰 </span>
            <span className="font-ipa font-medium text-ink-primary tabular-nums-data whitespace-nowrap">
              {kpi.weeklyUsedWordsCount} / {kpi.weeklyUsedWordsGoal}
            </span>
            <span> 個同主題目標詞</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            rightIcon={<ChevronRight className="size-4" />}
            onClick={() => onNavigateTab('sunday')}
            className="min-h-11 pointer-fine:min-h-11 self-start sm:self-auto shrink-0 rounded-[2px] -ml-3 sm:ml-0"
          >
            週日產出
          </Button>
        </section>
      )}

      {/* Architectural Hairline Word Preview Ledger (zero outer card box) */}
      {previewItems.length > 0 && (
        <section
          aria-labelledby="preview-heading"
          className="arch-section border-t border-hairline-strong pt-6 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="preview-heading" className="type-label text-ink-secondary min-w-0">
              即將訓練詞彙預覽（前 {previewItems.length} 個）
            </h2>
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ChevronRight className="size-4" />}
              onClick={() => onNavigateTab('vocab')}
              className="min-h-11 pointer-fine:min-h-11 rounded-[2px] -mr-2.5"
            >
              全部詞庫
            </Button>
          </div>

          <ol className="arch-ledger divide-y divide-hairline-default border-y border-hairline-default bg-paper-surface">
            {previewItems.map((item, idx) => (
              <li
                key={item.entry.id}
                className="px-4 sm:px-5 py-3.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <div className="min-w-0 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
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
                      {item.entry.word}
                    </span>
                    <span className="font-ipa text-xs text-ink-tertiary break-all">
                      {item.entry.ipa}
                    </span>
                  </div>

                  <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
                    <Badge tone="neutral" size="sm" className="rounded-[2px]">
                      {TOPIC_META[item.entry.topic].label}
                    </Badge>
                    <Badge
                      tone={item.isNew ? 'pine' : 'neutral'}
                      size="sm"
                      className="rounded-[2px]"
                    >
                      {item.isNew ? '新詞' : `Box ${item.progress?.box ?? 0}`}
                    </Badge>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                  {item.entry.zhMeaning}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
