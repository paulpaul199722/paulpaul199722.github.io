import { ArrowRight } from 'lucide-react';
import {
  AnimatedNumber,
  IS_TEST_ENV,
  ProgressRing,
  SPRING_SNAPPY,
  TRANSITION_REDUCED,
  m,
  useReducedMotion,
} from '../../lib/motion';
import type { KpiMetrics } from '../../lib/srs';
import type { BoxLevel, SessionMode } from '../../types/ielts';
import { Button, Card, ProgressBar } from '../../components/ui';
import { BOX_TIERS, Q1_MATURE_TARGET } from './dashboardHelpers';

/** Non-linear 0..95ms cascade delays for Box 5 -> Box 0 ladder bars (total settle <= 280ms) */
const LADDER_STAGGER_DELAYS = [0, 0.025, 0.045, 0.065, 0.08, 0.095] as const;

export interface RetentionCardProps {
  kpi: KpiMetrics;
  boxCounts: Record<BoxLevel, number>;
  unseenCount: number;
  totalVocabCount: number;
  pendingHarvestedCount?: number;
  onStartStudy?: (mode: SessionMode) => void;
  className?: string;
}

export function RetentionCard({
  kpi,
  boxCounts,
  unseenCount,
  totalVocabCount,
  pendingHarvestedCount = 0,
  onStartStudy,
  className = '',
}: RetentionCardProps) {
  const reducedMotion = useReducedMotion();
  const safeTotalVocab = Math.max(1, totalVocabCount);
  const coreVocabCount =
    kpi.coreVocabCount > 0 ? kpi.coreVocabCount : totalVocabCount;
  const startedCount = Math.max(0, totalVocabCount - unseenCount);
  const q1Ratio =
    Q1_MATURE_TARGET > 0
      ? Math.min(1, Math.max(0, kpi.coreMatureCount / Q1_MATURE_TARGET))
      : 0;
  const q1Percent = Math.round(q1Ratio * 100);
  const q1Remaining = Math.max(0, Q1_MATURE_TARGET - kpi.coreMatureCount);
  const harvestSummaryParts: string[] = [];
  if (kpi.harvestedVocabCount > 0) {
    harvestSummaryParts.push(
      `+${kpi.harvestedVocabCount} 自收詞（熟字 ${kpi.harvestedMatureCount}）`,
    );
  }
  if (pendingHarvestedCount > 0) {
    harvestSummaryParts.push(`待生成 ${pendingHarvestedCount} 詞`);
  }
  const showHarvestSummary = harvestSummaryParts.length > 0;
  const maxBoxCount = Math.max(
    10,
    boxCounts[5],
    boxCounts[4],
    boxCounts[3],
    boxCounts[2],
    boxCounts[1],
    boxCounts[0],
  );

  return (
    <Card
      as="section"
      elevation="raised"
      padding="lg"
      className={['@container/ret min-w-0 flex flex-col', className]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="type-section">留存掌握</h2>
          <p className="mt-0.5 type-caption">Leitner Box 0–5 熟練度階梯</p>
        </div>
        <span className="type-caption tabular-nums-data">
          已開始 <AnimatedNumber value={startedCount} /> / {totalVocabCount}
        </span>
      </div>

      {/* Q1 Target ProgressRing & Full Corpus Progress */}
      <div className="mt-4 flex items-center gap-4 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-3.5">
        <ProgressRing
          progress={q1Ratio}
          size={68}
          strokeWidth={5}
          tone={kpi.coreMatureCount >= 200 ? 'ok' : 'pine'}
          ariaLabel="Q1 目標 250 進度"
        >
          <span className="flex flex-col items-center leading-none">
            <AnimatedNumber
              value={q1Percent}
              format={(n) => `${n}%`}
              className="font-ipa text-sm font-semibold text-ink-primary"
            />
            <span className="mt-0.5 text-[10px] font-medium text-ink-tertiary">
              Q1
            </span>
          </span>
        </ProgressRing>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-2 text-xs font-medium">
              <span className="truncate text-ink-secondary">Q1 目標 250</span>
              <span className="font-ipa shrink-0 text-ink-primary tabular-nums-data">
                <AnimatedNumber value={kpi.coreMatureCount} /> / {Q1_MATURE_TARGET}
              </span>
            </div>
            <p className="mt-0.5 type-caption truncate tabular-nums-data">
              {q1Remaining === 0
                ? '已達標 Q1 熟字里程碑'
                : `尚餘 ${q1Remaining} 詞進入 Box 5`}
            </p>
          </div>
          <div className="border-t border-hairline-subtle pt-2.5">
            <ProgressBar
              value={kpi.coreMatureCount}
              max={coreVocabCount}
              label={`詞庫 ${coreVocabCount}`}
              showPercent
              size="sm"
              tone={kpi.coreMatureCount >= coreVocabCount ? 'ok' : 'pine'}
            />
            {showHarvestSummary && (
              <p
                data-harvest-progress-summary="true"
                className="mt-1.5 type-caption text-pine-ink tabular-nums-data break-words"
              >
                {harvestSummaryParts.join(' · ')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Stacked Corpus Proportion Overview Bar (GPU single scaleX container unfold) */}
      <div className="mt-4">
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-hairline-default/80"
          role="img"
          aria-label={`詞彙分佈：Box 5 ${boxCounts[5]} 詞，Box 1 至 4 共 ${
            boxCounts[1] + boxCounts[2] + boxCounts[3] + boxCounts[4]
          } 詞，Box 0 ${boxCounts[0]} 詞，未學 ${unseenCount} 詞`}
        >
          <m.div
            initial={IS_TEST_ENV || reducedMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY}
            style={IS_TEST_ENV ? { transform: 'scaleX(1)' } : undefined}
            className="flex h-full w-full origin-left gap-0.5"
          >
            {BOX_TIERS.map((tier) => {
              const count = boxCounts[tier.box];
              if (count <= 0) return null;
              return (
                <div
                  key={tier.box}
                  className={`h-full ${tier.barCls}`}
                  style={{ width: `${(count / safeTotalVocab) * 100}%` }}
                />
              );
            })}
          </m.div>
        </div>
      </div>

      {/* Stepped Horizontal Box 5 -> Box 0 Ladder (Codecademy + Uxcel) */}
      <div className="mt-4 flex-1 space-y-2.5" aria-label="各層記憶箱字數分佈">
        {BOX_TIERS.map((tier, idx) => {
          const count = boxCounts[tier.box];
          const ratio = maxBoxCount > 0 ? count / maxBoxCount : 0;
          const targetScale = Math.max(0.05, ratio);
          const staggerDelay = LADDER_STAGGER_DELAYS[idx] ?? 0.095;
          return (
            <div
              key={tier.box}
              className="grid grid-cols-[minmax(0,6.25rem)_minmax(0,1fr)_2.25rem] items-center gap-2.5"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`size-2.5 shrink-0 rounded-full ${tier.barCls}`}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap text-xs font-medium text-ink-primary">
                  {tier.title}
                  <span className="ml-1 font-normal text-ink-tertiary">
                    {tier.intervalHint}
                  </span>
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-hairline-default/80">
                {count > 0 && (
                  <m.div
                    data-box-bar={tier.box}
                    initial={
                      IS_TEST_ENV
                        ? false
                        : reducedMotion
                          ? { opacity: 0, scaleX: targetScale }
                          : { scaleX: 0 }
                    }
                    animate={{ opacity: 1, scaleX: targetScale }}
                    transition={
                      reducedMotion
                        ? TRANSITION_REDUCED
                        : { ...SPRING_SNAPPY, delay: staggerDelay }
                    }
                    style={
                      IS_TEST_ENV
                        ? { transform: `scaleX(${targetScale})` }
                        : undefined
                    }
                    className={`relative h-full w-full origin-left overflow-hidden rounded-full ${tier.barCls} motion-reduce:transition-none`}
                  >
                    <span
                      aria-hidden="true"
                      data-box-shimmer={tier.box}
                      style={{ animationDelay: `${idx * 180}ms` }}
                      className="ui-progress-shimmer pointer-events-none absolute inset-0 rounded-full motion-reduce:animate-none"
                    />
                  </m.div>
                )}
              </div>

              <AnimatedNumber
                value={count}
                className="text-right font-ipa text-xs font-medium text-ink-primary tabular-nums-data"
              />
            </div>
          );
        })}
      </div>

      {/* Corpus Queue Summary Strip (preserves exact Box 0 count text & queue overview) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3.5 py-2.5 text-xs text-ink-secondary tabular-nums-data">
        <span>學習中 {kpi.learningCount}</span>
        <span>Box 0 {boxCounts[0]}</span>
        <span>未學 {unseenCount}</span>
      </div>

      {/* Calm Secondary Study Prompt */}
      {onStartStudy && (
        <div className="mt-4">
          <Button
            variant="pine"
            size="md"
            fullWidth
            onClick={() => onStartStudy('daily10')}
            rightIcon={<ArrowRight className="size-4" />}
          >
            開始今日溫習
          </Button>
        </div>
      )}
    </Card>
  );
}
