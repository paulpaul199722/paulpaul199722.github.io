import { forwardRef, useMemo, useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { VOCAB_LIST } from '../../data/vocab';
import {
  AnimatePresence,
  AnimatedNumber,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  TRANSITION_REDUCED,
  m,
  useIsPresent,
  useReducedMotion,
} from '../../lib/motion';
import { playSwitch } from '../../lib/soundFx';
import {
  computeKpiMetrics,
  formatLocalDate,
  type HeatmapView,
} from '../../lib/srs';
import type { BoxLevel, SessionMode } from '../../types/ielts';
import { Badge, Button, Card, ProgressBar, Tabs } from '../../components/ui';
import {
  DASHBOARD_SECTION_TABS,
  Q1_MATURE_TARGET,
  QUARTERS,
  calculateIeltsOverall,
  formatBand,
  getAccuracyHealthMeta,
  type DashboardSectionFilter,
} from './dashboardHelpers';
import { HeatmapCard } from './HeatmapCard';
import {
  ActiveProductionCard,
  WritingTrendCard,
} from './ProductionAndTrendBento';
import { QuarterlyCheckinsCard } from './QuarterlyCheckinsCard';
import { RetentionCard } from './RetentionCard';
import { WeakWordsRadioCard } from './WeakWordsRadioCard';

export interface DashboardViewProps {
  onStartStudy?: (mode: SessionMode) => void;
  onNavigateTab?: (tab: 'today' | 'dashboard' | 'sunday' | 'vocab') => void;
}

interface DashboardSectionPanelProps {
  children: ReactNode;
  reducedMotion: boolean | null;
}

const DashboardSectionPanel = forwardRef<HTMLDivElement, DashboardSectionPanelProps>(
  function DashboardSectionPanel({ children, reducedMotion }, ref) {
    const isPresent = useIsPresent();

    return (
      <m.div
        ref={ref}
        initial={
          IS_TEST_ENV
            ? false
            : reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 6 }
        }
        animate={{ opacity: 1, y: 0 }}
        exit={{
          opacity: 0,
          transition: {
            duration: reducedMotion ? 0.12 : 0.14,
            ease: EASE_OUT_EXPO,
          },
        }}
        transition={
          reducedMotion
            ? TRANSITION_REDUCED
            : { duration: 0.18, ease: EASE_OUT_EXPO }
        }
        className={!isPresent ? 'pointer-events-none' : undefined}
      >
        {children}
      </m.div>
    );
  },
);

export function DashboardView({
  onStartStudy,
  onNavigateTab,
}: DashboardViewProps) {
  const { state, saveCheckin } = useAppStore();
  const reducedMotion = useReducedMotion();
  const numberFormatter = useMemo(() => new Intl.NumberFormat('zh-HK'), []);
  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat('zh-HK', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'short',
      }),
    [],
  );

  const now = new Date();
  const currentYear = now.getFullYear();
  const todayStr = formatLocalDate(now);
  const formattedToday = dateFormatter.format(now);
  const hasCheckedInToday = Boolean(state.dailyLogs[todayStr]);

  const [heatmapView, setHeatmapView] = useState<HeatmapView>(() =>
    currentYear <= 2026 ? '2026-12' : '2027',
  );
  const [sectionFilter, setSectionFilter] =
    useState<DashboardSectionFilter>('all');

  const kpi = useMemo(
    () =>
      computeKpiMetrics({
        vocab: VOCAB_LIST,
        progress: state.progress,
        dailyLogs: state.dailyLogs,
        writings: state.writings,
      }),
    [state.dailyLogs, state.progress, state.writings],
  );

  const boxDistribution = useMemo(() => {
    const counts: Record<BoxLevel, number> = {
      0: 0,
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };
    let unseen = 0;
    for (const entry of VOCAB_LIST) {
      const p = state.progress[entry.id];
      if (!p) {
        unseen += 1;
      } else {
        counts[p.box] += 1;
      }
    }
    return { counts, unseen };
  }, [state.progress]);

  const accuracyMeta = getAccuracyHealthMeta(kpi.accuracyHealth);

  const latestEstimatedBand = useMemo(() => {
    for (let i = QUARTERS.length - 1; i >= 0; i -= 1) {
      const q = QUARTERS[i];
      const record = state.checkins[q.id];
      if (!record) continue;
      const score = calculateIeltsOverall(
        record.listening,
        record.reading,
        record.writing,
        record.speaking,
      );
      if (score !== null) {
        return { score, label: q.label };
      }
    }
    return null;
  }, [state.checkins]);

  const q1ProgressPct = Math.min(
    100,
    Math.round((kpi.matureCount / Q1_MATURE_TARGET) * 100),
  );
  const startedVocabCount = VOCAB_LIST.length - boxDistribution.unseen;
  const isPanoramicYear = heatmapView === '2027';

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      {/* Page Header */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="type-title">儀表板</h1>
          <p className="mt-1 type-caption tabular-nums-data">
            {formattedToday} · {hasCheckedInToday ? '今日已完成打卡' : '今日尚未打卡'}
          </p>
        </div>
        {onStartStudy && (
          <Button
            variant={hasCheckedInToday ? 'secondary' : 'primary'}
            size="md"
            onClick={() => onStartStudy('daily10')}
            rightIcon={<ArrowRight className="size-4" />}
          >
            {hasCheckedInToday ? '自由溫習' : '開始 10 分鐘'}
          </Button>
        )}
      </header>

      {/* Top 4 Independent Warm Rounded KPI Cards (Uxcel & Codecademy Web) */}
      <section
        aria-label="核心學習指標總覽"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <Card as="div" elevation="raised" padding="sm" sheen className="min-w-0 flex flex-col justify-between">
          <p className="type-label truncate text-ink-tertiary">連續天數</p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
            <span translate="no" className="type-kpi text-ink-primary">
              <AnimatedNumber
                value={kpi.currentStreak}
                format={(n) => numberFormatter.format(n)}
              />
            </span>
            <span className="text-sm text-ink-tertiary">日</span>
          </div>
          <p className="mt-2 type-caption truncate tabular-nums-data">
            歷史最長 {numberFormatter.format(kpi.longestStreak)} 日
          </p>
        </Card>

        <Card as="div" elevation="raised" padding="sm" sheen className="min-w-0 flex flex-col justify-between">
          <p className="type-label truncate text-ink-tertiary">Box 5 熟字</p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
            <span translate="no" className="type-kpi text-ink-primary">
              <AnimatedNumber
                value={kpi.matureCount}
                format={(n) => numberFormatter.format(n)}
              />
            </span>
            <span className="text-sm text-ink-tertiary tabular-nums-data">
              / {numberFormatter.format(kpi.totalVocabCount)}
            </span>
          </div>
          <div className="mt-2 space-y-1">
            <ProgressBar
              value={kpi.matureCount}
              max={Q1_MATURE_TARGET}
              size="sm"
              tone={kpi.matureCount >= 200 ? 'ok' : 'pine'}
            />
            <p className="type-caption truncate tabular-nums-data">
              Q1 進度 {q1ProgressPct}% · 250 詞
            </p>
          </div>
        </Card>

        <Card as="div" elevation="raised" padding="sm" sheen className="min-w-0 flex flex-col justify-between">
          <p className="type-label truncate text-ink-tertiary">累積活躍</p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
            <span translate="no" className="type-kpi text-ink-primary">
              <AnimatedNumber
                value={kpi.checkedInDaysTotal}
                format={(n) => numberFormatter.format(n)}
              />
            </span>
            <span className="text-sm text-ink-tertiary">日</span>
          </div>
          <p className="mt-2 type-caption truncate tabular-nums-data">
            {latestEstimatedBand
              ? `最新估計 Band ${formatBand(latestEstimatedBand.score)}`
              : `已開始 ${numberFormatter.format(startedVocabCount)} 詞`}
          </p>
        </Card>

        <Card as="div" elevation="raised" padding="sm" sheen className="min-w-0 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <p className="type-label truncate text-ink-tertiary">7 日正確率</p>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {kpi.rolling7dAccuracyPercent !== null ? (
              <span translate="no" className="type-kpi text-ink-primary">
                <AnimatedNumber
                  value={kpi.rolling7dAccuracyPercent}
                  format={(n) => `${n}%`}
                />
              </span>
            ) : (
              <span className="type-kpi text-ink-muted">—</span>
            )}
            <Badge tone={accuracyMeta.tone} size="sm">
              {accuracyMeta.label}
            </Badge>
          </div>
          <p className="mt-2 type-caption truncate tabular-nums-data">
            {kpi.rolling7dCorrect} / {kpi.rolling7dAttempts} 次作答
          </p>
        </Card>
      </section>

      {/* Soft Segmented Section Focus Switcher */}
      <div className="flex items-center justify-between gap-3">
        <Tabs
          items={DASHBOARD_SECTION_TABS}
          value={sectionFilter}
          onChange={(next) => {
            if (next !== sectionFilter) {
              playSwitch();
              setSectionFilter(next);
            }
          }}
          ariaLabel="儀表板分區檢視"
          variant="segmented"
          fullWidth
          className="sm:w-auto"
        />
      </div>

      {/* Active Section Panel with Interruptible popLayout Transition */}
      <div className="relative">
        {(() => {
          const activePanel = (
            <DashboardSectionPanel
              key={sectionFilter}
              reducedMotion={reducedMotion}
            >
              {sectionFilter === 'all' && (
                <div className="space-y-6">
                  {/* Stable Bento Grid keeps HeatmapCard/RetentionCard mounted across 2026-12 <-> 2027 switches */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <HeatmapCard
                      dailyLogs={state.dailyLogs}
                      kpi={kpi}
                      todayStr={todayStr}
                      heatmapView={heatmapView}
                      onHeatmapViewChange={setHeatmapView}
                      numberFormatter={numberFormatter}
                      className={
                        isPanoramicYear
                          ? 'order-1 lg:col-span-12'
                          : 'order-1 lg:col-span-7'
                      }
                    />
                    <RetentionCard
                      kpi={kpi}
                      boxCounts={boxDistribution.counts}
                      unseenCount={boxDistribution.unseen}
                      totalVocabCount={VOCAB_LIST.length}
                      onStartStudy={onStartStudy}
                      className={
                        isPanoramicYear
                          ? 'order-2 lg:col-span-7'
                          : 'order-2 lg:col-span-5'
                      }
                    />
                    <WritingTrendCard
                      writings={state.writings}
                      className={
                        isPanoramicYear
                          ? 'order-4 lg:col-span-12'
                          : 'order-3 lg:col-span-8'
                      }
                    />
                    <ActiveProductionCard
                      kpi={kpi}
                      writingsCount={state.writings.length}
                      currentYear={currentYear}
                      numberFormatter={numberFormatter}
                      onNavigateTab={onNavigateTab}
                      className={
                        isPanoramicYear
                          ? 'order-3 lg:col-span-5'
                          : 'order-4 lg:col-span-4'
                      }
                    />
                  </div>

                  {/* Weak Words BBC Radio Monologue Card */}
                  <WeakWordsRadioCard
                    progress={state.progress}
                    geminiSkillName={state.settings.geminiSkillName}
                    numberFormatter={numberFormatter}
                  />

                  {/* Quarterly IELTS Check-ins Workspace */}
                  <QuarterlyCheckinsCard
                    checkins={state.checkins}
                    saveCheckin={saveCheckin}
                    numberFormatter={numberFormatter}
                  />
                </div>
              )}

              {sectionFilter === 'retention' && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <HeatmapCard
                    dailyLogs={state.dailyLogs}
                    kpi={kpi}
                    todayStr={todayStr}
                    heatmapView={heatmapView}
                    onHeatmapViewChange={setHeatmapView}
                    numberFormatter={numberFormatter}
                    className={
                      isPanoramicYear ? 'lg:col-span-12' : 'lg:col-span-7'
                    }
                  />
                  <RetentionCard
                    kpi={kpi}
                    boxCounts={boxDistribution.counts}
                    unseenCount={boxDistribution.unseen}
                    totalVocabCount={VOCAB_LIST.length}
                    onStartStudy={onStartStudy}
                    className={
                      isPanoramicYear ? 'lg:col-span-12' : 'lg:col-span-5'
                    }
                  />
                </div>
              )}

              {sectionFilter === 'output' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <WritingTrendCard
                      writings={state.writings}
                      className="lg:col-span-8"
                    />
                    <ActiveProductionCard
                      kpi={kpi}
                      writingsCount={state.writings.length}
                      currentYear={currentYear}
                      numberFormatter={numberFormatter}
                      onNavigateTab={onNavigateTab}
                      className="lg:col-span-4"
                    />
                  </div>
                  <WeakWordsRadioCard
                    progress={state.progress}
                    geminiSkillName={state.settings.geminiSkillName}
                    numberFormatter={numberFormatter}
                  />
                </div>
              )}

              {sectionFilter === 'checkins' && (
                <QuarterlyCheckinsCard
                  checkins={state.checkins}
                  saveCheckin={saveCheckin}
                  numberFormatter={numberFormatter}
                />
              )}
            </DashboardSectionPanel>
          );

          if (IS_TEST_ENV) return activePanel;

          return (
            <AnimatePresence mode="popLayout" initial={false}>
              {activePanel}
            </AnimatePresence>
          );
        })()}
      </div>
    </div>
  );
}
