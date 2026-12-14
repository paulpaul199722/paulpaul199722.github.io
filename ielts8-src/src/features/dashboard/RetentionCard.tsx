import { ArrowRight } from 'lucide-react';
import type { KpiMetrics } from '../../lib/srs';
import type { BoxLevel, SessionMode } from '../../types/ielts';
import { Button, Card, ProgressBar } from '../../components/ui';
import { BOX_TIERS, Q1_MATURE_TARGET } from './dashboardHelpers';

export interface RetentionCardProps {
  kpi: KpiMetrics;
  boxCounts: Record<BoxLevel, number>;
  unseenCount: number;
  totalVocabCount: number;
  onStartStudy?: (mode: SessionMode) => void;
  className?: string;
}

export function RetentionCard({
  kpi,
  boxCounts,
  unseenCount,
  totalVocabCount,
  onStartStudy,
  className = '',
}: RetentionCardProps) {
  const startedCount = totalVocabCount - unseenCount;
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
          已開始 {startedCount} / {totalVocabCount}
        </span>
      </div>

      {/* Q1 Target & Full Corpus Progress */}
      <div className="mt-4 space-y-3 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-3.5">
        <ProgressBar
          value={kpi.matureCount}
          max={Q1_MATURE_TARGET}
          label="Q1 目標 250"
          showPercent
          size="sm"
          tone={kpi.matureCount >= 200 ? 'ok' : 'pine'}
        />
        <ProgressBar
          value={kpi.matureCount}
          max={totalVocabCount}
          label="詞庫 300"
          showPercent
          size="sm"
          tone={kpi.matureCount >= totalVocabCount ? 'ok' : 'pine'}
        />
      </div>

      {/* Stacked Corpus Proportion Overview Bar (Uxcel style) */}
      <div className="mt-4">
        <div
          className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-paper-recessed"
          role="img"
          aria-label={`詞彙分佈：Box 5 ${boxCounts[5]} 詞，Box 1 至 4 共 ${
            boxCounts[1] + boxCounts[2] + boxCounts[3] + boxCounts[4]
          } 詞，Box 0 ${boxCounts[0]} 詞，未學 ${unseenCount} 詞`}
        >
          {BOX_TIERS.map((tier) => {
            const count = boxCounts[tier.box];
            if (count <= 0) return null;
            return (
              <div
                key={tier.box}
                className={`h-full ${tier.barCls}`}
                style={{ width: `${(count / totalVocabCount) * 100}%` }}
              />
            );
          })}
        </div>
      </div>

      {/* Stepped Horizontal Box 5 -> Box 0 Ladder (Codecademy + Uxcel) */}
      <div className="mt-4 flex-1 space-y-2.5" aria-label="各層記憶箱字數分佈">
        {BOX_TIERS.map((tier) => {
          const count = boxCounts[tier.box];
          const ratio = maxBoxCount > 0 ? count / maxBoxCount : 0;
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

              <div className="h-2 w-full overflow-hidden rounded-full bg-paper-recessed">
                {count > 0 && (
                  <div
                    className={`h-full w-full origin-left rounded-full ${tier.barCls} transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none`}
                    style={{
                      transform: `scaleX(${Math.max(0.05, ratio)})`,
                    }}
                  />
                )}
              </div>

              <span className="text-right font-ipa text-xs font-medium text-ink-primary tabular-nums-data">
                {count}
              </span>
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
