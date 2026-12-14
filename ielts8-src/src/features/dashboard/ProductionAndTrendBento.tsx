import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { parseGeminiFeedbackScores } from '../../lib/geminiHandoff';
import {
  AnimatedNumber,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  SPRING_SNAPPY,
  TRANSITION_REDUCED,
  m,
  useReducedMotion,
} from '../../lib/motion';
import { playTap } from '../../lib/soundFx';
import type { KpiMetrics } from '../../lib/srs';
import type { WritingEntry } from '../../types/ielts';
import { Badge, Button, Card, ProgressBar } from '../../components/ui';
import {
  TREND_DEFAULT_SVG_WIDTH,
  TREND_PAD_LEFT,
  TREND_PAD_RIGHT,
  TREND_PAD_TOP,
  WRITING_CRITERIA_FIELDS,
  buildWritingTrendChartModel,
  compareWritingChronological,
  formatBandDelta,
  type ScoredWritingEntry,
} from './dashboardHelpers';

export interface ActiveProductionCardProps {
  kpi: KpiMetrics;
  writingsCount: number;
  currentYear: number;
  numberFormatter: Intl.NumberFormat;
  onNavigateTab?: (tab: 'today' | 'dashboard' | 'sunday' | 'vocab') => void;
  className?: string;
}

export function ActiveProductionCard({
  kpi,
  writingsCount,
  currentYear,
  numberFormatter,
  onNavigateTab,
  className = '',
}: ActiveProductionCardProps) {
  return (
    <Card
      as="section"
      elevation="raised"
      padding="lg"
      className={['@container/prod min-w-0 flex flex-col', className]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h2 className="type-section">主動產出</h2>
          <p className="mt-0.5 type-caption">週日寫作與口說詞彙活用</p>
        </div>
        <span className="type-caption tabular-nums-data">
          {writingsCount} 篇
          {currentYear < 2027 && kpi.usedWords2027Count > 0
            ? ` · 2027 ${kpi.usedWords2027Count} 詞`
            : ''}
        </span>
      </div>

      <div className="mt-4 flex-1 flex flex-col justify-between gap-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div className="min-w-0 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-3.5">
            <p className="type-label truncate text-ink-tertiary">本週活用</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
              <span translate="no" className="type-kpi text-ink-primary">
                <AnimatedNumber value={kpi.weeklyUsedWordsCount} />
              </span>
              <span className="text-sm text-ink-tertiary tabular-nums-data">
                / {kpi.weeklyUsedWordsGoal} 詞
              </span>
            </div>
            <ProgressBar
              value={kpi.weeklyUsedWordsCount}
              max={kpi.weeklyUsedWordsGoal}
              size="sm"
              tone={
                kpi.weeklyUsedWordsCount >= kpi.weeklyUsedWordsGoal
                  ? 'ok'
                  : 'pine'
              }
              className="mt-3"
            />
          </div>

          <div className="min-w-0 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-3.5">
            <p className="type-label truncate text-ink-tertiary">全年累計</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
              <span translate="no" className="type-kpi text-ink-primary">
                <AnimatedNumber
                  value={kpi.yearlyUsedWordsCount}
                  format={(n) => numberFormatter.format(n)}
                />
              </span>
              <span className="text-sm text-ink-tertiary tabular-nums-data">
                / {numberFormatter.format(kpi.yearlyUsedWordsGoal)} 詞
              </span>
            </div>
            <ProgressBar
              value={kpi.yearlyUsedWordsCount}
              max={kpi.yearlyUsedWordsGoal}
              size="sm"
              className="mt-3"
            />
          </div>
        </div>

        <p className="type-caption leading-relaxed">
          每週日以 5 個目標詞撰寫約 80 字論述或口說錄音，將被動字庫轉化為主動 Band 8.0 產出。
        </p>
      </div>

      {onNavigateTab && (
        <div className="mt-4">
          <Button
            variant="secondary"
            size="md"
            fullWidth
            onClick={() => onNavigateTab('sunday')}
            rightIcon={<ArrowRight className="size-4" />}
          >
            前往週日產出
          </Button>
        </div>
      )}
    </Card>
  );
}

export interface WritingTrendCardProps {
  writings: WritingEntry[];
  className?: string;
}

export function WritingTrendCard({
  writings,
  className = '',
}: WritingTrendCardProps) {
  const reducedMotion = useReducedMotion();
  const trendChartWrapRef = useRef<HTMLDivElement | null>(null);
  const [trendSvgWidth, setTrendSvgWidth] = useState(TREND_DEFAULT_SVG_WIDTH);
  const [selectedWritingId, setSelectedWritingId] = useState<string | null>(null);
  const trendChartTitleId = useId();
  const trendGradientId = useId();

  const scoredWritings = useMemo<ScoredWritingEntry[]>(() => {
    const parsed: ScoredWritingEntry[] = [];
    for (const entry of writings) {
      if (!entry.aiFeedback?.trim()) continue;
      const scores = parseGeminiFeedbackScores(entry.aiFeedback);
      if (!scores || !Number.isFinite(scores.overall)) continue;
      parsed.push({ entry, scores });
    }
    parsed.sort((a, b) => compareWritingChronological(a.entry, b.entry));
    return parsed;
  }, [writings]);

  useEffect(() => {
    const el = trendChartWrapRef.current;
    if (!el) return;
    const measure = () => {
      const width = Math.round(el.clientWidth);
      if (Number.isFinite(width) && width >= 220) {
        setTrendSvgWidth(Math.min(1000, width));
      }
    };
    measure();
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [scoredWritings.length]);

  const trendChart = useMemo(
    () =>
      scoredWritings.length > 0
        ? buildWritingTrendChartModel(scoredWritings, trendSvgWidth)
        : null,
    [scoredWritings, trendSvgWidth],
  );

  const trendPathD = useMemo(() => {
    if (!trendChart || trendChart.points.length < 2) return '';
    return trendChart.points
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
      .join(' ');
  }, [trendChart]);

  const latestScored =
    scoredWritings.length > 0 ? scoredWritings[scoredWritings.length - 1] : null;
  const selectedScoredIndex = useMemo(() => {
    if (scoredWritings.length === 0) return -1;
    if (selectedWritingId) {
      const matchIdx = scoredWritings.findIndex(
        (item) => item.entry.id === selectedWritingId,
      );
      if (matchIdx >= 0) return matchIdx;
    }
    return scoredWritings.length - 1;
  }, [scoredWritings, selectedWritingId]);

  const inspectedScored =
    selectedScoredIndex >= 0 ? scoredWritings[selectedScoredIndex] : null;
  const isInspectingLatest =
    selectedScoredIndex >= 0 && selectedScoredIndex === scoredWritings.length - 1;
  const inspectedPreviousScored =
    selectedScoredIndex > 0 ? scoredWritings[selectedScoredIndex - 1] : null;
  const inspectedBandDelta =
    inspectedScored && inspectedPreviousScored
      ? Math.round(
          (inspectedScored.scores.overall -
            inspectedPreviousScored.scores.overall) *
            10,
        ) / 10
      : null;

  const trendChartAriaLabel = useMemo(() => {
    if (!latestScored) return '寫作 Band 趨勢圖';
    if (scoredWritings.length === 1) {
      return `寫作 Band 趨勢圖：共 1 篇評分，${latestScored.entry.date} Overall ${latestScored.scores.overall.toFixed(1)}`;
    }
    const first = scoredWritings[0];
    return `寫作 Band 趨勢圖：共 ${scoredWritings.length} 篇評分，由 ${first.entry.date} Band ${first.scores.overall.toFixed(1)} 至 ${latestScored.entry.date} Band ${latestScored.scores.overall.toFixed(1)}`;
  }, [latestScored, scoredWritings]);

  return (
    <Card
      as="section"
      elevation="raised"
      padding="lg"
      aria-label="寫作 Band 趨勢"
      className={['min-w-0 flex flex-col', className].filter(Boolean).join(' ')}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="type-section">寫作 Band 趨勢</h2>
          <p className="mt-0.5 type-caption">
            Gemini 批改自動解析 Overall 與 TR / CC / LR / GRA
          </p>
        </div>
        {scoredWritings.length > 0 && (
          <Badge tone="neutral" size="sm">
            {scoredWritings.length} 篇已評分
          </Badge>
        )}
      </div>

      {!inspectedScored || !trendChart ? (
        <div className="mt-4 flex-1 flex flex-col justify-center rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-4 sm:p-5">
          <p className="type-body text-ink-secondary">
            尚無寫作評分紀錄。於「週日產出」貼上 Gemini 批改結果，或經由 Supabase
            MCP 寫入評分後，此處將自動繪製 Overall 與四項指標趨勢。
          </p>
          {writings.length > 0 && (
            <p className="mt-2.5 type-caption tabular-nums-data">
              目前已儲存 {writings.length} 篇產出草稿，待補上 Gemini
              評分後即會納入趨勢。
            </p>
          )}
        </div>
      ) : (
        <div className="mt-4 min-w-0 flex-1 flex flex-col">
          {/* Inspected / Latest Band & Single-Layer Hairline 4-Criterion Breakdown */}
          <div className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-3.5 sm:p-4">
            <div className="flex min-h-11 pointer-fine:min-h-9 items-center justify-between gap-2">
              <p className="type-label truncate text-ink-tertiary">
                {isInspectingLatest ? '最新寫作 Overall' : '檢視寫作 Overall'} ·{' '}
                <span className="font-ipa tabular-nums-data">
                  {inspectedScored.entry.date}
                </span>
              </p>
              {!isInspectingLatest && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    playTap();
                    setSelectedWritingId(null);
                  }}
                  className="shrink-0"
                >
                  回到最新
                </Button>
              )}
            </div>

            <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-baseline gap-x-2 whitespace-nowrap">
                <span translate="no" className="type-kpi text-ink-primary">
                  <AnimatedNumber
                    value={inspectedScored.scores.overall}
                    decimals={1}
                    duration={0.38}
                  />
                </span>
                <span className="font-ipa text-xs text-ink-tertiary tabular-nums-data">
                  / 9.0
                </span>
                {inspectedBandDelta !== null && (
                  <span
                    className={[
                      'font-ipa text-sm font-medium tabular-nums-data',
                      inspectedBandDelta > 0
                        ? 'text-pine-ink'
                        : inspectedBandDelta < 0
                          ? 'text-status-warn-text'
                          : 'text-ink-tertiary',
                    ].join(' ')}
                  >
                    較上篇 {formatBandDelta(inspectedBandDelta)}
                  </span>
                )}
              </div>

              <div
                data-writing-criteria-strip="true"
                className="grid grid-cols-4 divide-x divide-hairline-default border-t border-hairline-subtle pt-2.5 md:min-w-[16rem] md:border-t-0 md:border-l md:border-hairline-subtle md:pt-0 md:pl-3"
              >
                {WRITING_CRITERIA_FIELDS.map((item) => (
                  <div
                    key={item.key}
                    className="min-w-0 px-2 py-0.5 text-center first:pl-0 md:first:pl-2 last:pr-0"
                  >
                    <span className="block font-ipa text-xs font-medium text-ink-tertiary">
                      {item.label}
                    </span>
                    <AnimatedNumber
                      value={inspectedScored.scores[item.key]}
                      decimals={1}
                      duration={0.34}
                      className="mt-0.5 block font-ipa text-base font-medium text-ink-primary tabular-nums-data"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Responsive 1:1 Pixel-Scaled Hairline SVG Line Chart */}
          <div ref={trendChartWrapRef} className="mt-4 w-full min-w-0">
            <svg
              role="img"
              viewBox={`0 0 ${trendChart.svgWidth} ${trendChart.svgHeight}`}
              aria-label={trendChartAriaLabel}
              aria-labelledby={trendChartTitleId}
              className="block w-full h-auto"
            >
              <title id={trendChartTitleId}>{trendChartAriaLabel}</title>
              <defs>
                <linearGradient
                  id={trendGradientId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--pine-solid)"
                    stopOpacity={0.14}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--pine-solid)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              {/* Horizontal Band Gridlines (5.0–9.0, dashed 8.0 target) */}
              {trendChart.gridLines.map((line) => (
                <g key={line.band}>
                  <line
                    x1={TREND_PAD_LEFT}
                    y1={line.y}
                    x2={trendChart.svgWidth - TREND_PAD_RIGHT}
                    y2={line.y}
                    stroke={
                      line.isTarget ? 'var(--pine-ink)' : 'var(--hairline-default)'
                    }
                    strokeOpacity={line.isTarget ? 0.65 : 1}
                    strokeWidth={1}
                    strokeDasharray={line.isTarget ? '4 4' : undefined}
                    vectorEffect="non-scaling-stroke"
                  />
                  <text
                    x={TREND_PAD_LEFT - 8}
                    y={line.y}
                    dominantBaseline="central"
                    textAnchor="end"
                    fill={
                      line.isTarget ? 'var(--pine-ink)' : 'var(--ink-tertiary)'
                    }
                    fontSize={12}
                    fontFamily="var(--font-mono)"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {line.band.toFixed(1)}
                  </text>
                </g>
              ))}

              {/* Left Vertical Axis Spine */}
              <line
                x1={TREND_PAD_LEFT}
                y1={TREND_PAD_TOP}
                x2={TREND_PAD_LEFT}
                y2={TREND_PAD_TOP + trendChart.plotHeight}
                stroke="var(--hairline-default)"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />

              {/* Single-Point Datum Guide or Multi-Point Area + Animated Path */}
              {trendChart.points.length === 1 ? (
                <line
                  x1={trendChart.points[0].x}
                  y1={trendChart.points[0].y}
                  x2={trendChart.points[0].x}
                  y2={TREND_PAD_TOP + trendChart.plotHeight}
                  stroke="var(--hairline-strong)"
                  strokeWidth={1}
                  strokeDasharray="2 3"
                  vectorEffect="non-scaling-stroke"
                />
              ) : (
                <>
                  {trendChart.areaPolygonPoints && (
                    <m.polygon
                      points={trendChart.areaPolygonPoints}
                      fill={`url(#${trendGradientId})`}
                      initial={
                        IS_TEST_ENV || reducedMotion ? false : { opacity: 0 }
                      }
                      animate={{ opacity: 1 }}
                      transition={
                        reducedMotion
                          ? TRANSITION_REDUCED
                          : { duration: 0.32, delay: 0.18, ease: EASE_OUT_EXPO }
                      }
                    />
                  )}
                  {trendPathD && (
                    <m.path
                      data-trend-path="true"
                      d={trendPathD}
                      fill="none"
                      stroke="var(--pine-solid)"
                      strokeWidth={2}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      initial={
                        IS_TEST_ENV || reducedMotion
                          ? false
                          : { pathLength: 0, opacity: 0.45 }
                      }
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={
                        reducedMotion
                          ? TRANSITION_REDUCED
                          : {
                              pathLength: {
                                duration: 0.55,
                                ease: EASE_OUT_EXPO,
                              },
                              opacity: {
                                duration: 0.18,
                                ease: EASE_OUT_EXPO,
                              },
                            }
                      }
                    />
                  )}
                </>
              )}

              {/* Thinned X-Axis Date Ticks */}
              {trendChart.points.map((pt, idx) => {
                const showDateLabel = trendChart.visibleDateIndices.has(idx);
                if (!showDateLabel) return null;
                const textAnchor =
                  trendChart.points.length === 1
                    ? 'middle'
                    : idx === 0
                      ? 'start'
                      : idx === trendChart.points.length - 1
                        ? 'end'
                        : 'middle';
                return (
                  <g key={`tick-${pt.id}`}>
                    <line
                      x1={pt.x}
                      y1={TREND_PAD_TOP + trendChart.plotHeight}
                      x2={pt.x}
                      y2={TREND_PAD_TOP + trendChart.plotHeight + 4}
                      stroke="var(--hairline-strong)"
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                    />
                    <text
                      x={pt.x}
                      y={TREND_PAD_TOP + trendChart.plotHeight + 18}
                      textAnchor={textAnchor}
                      fill="var(--ink-tertiary)"
                      fontSize={12}
                      fontFamily="var(--font-mono)"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {pt.shortDate}
                    </text>
                  </g>
                );
              })}

              {/* Interactive Data Point Nodes with >=44px Touch/Keyboard Targets */}
              {trendChart.points.map((pt, idx) => {
                const isLatest = idx === trendChart.points.length - 1;
                const isSelected = pt.id === inspectedScored.entry.id;

                return (
                  <g
                    key={pt.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${pt.date} Overall ${pt.scores.overall.toFixed(1)}（TR ${pt.scores.tr.toFixed(1)}、CC ${pt.scores.cc.toFixed(1)}、LR ${pt.scores.lr.toFixed(1)}、GRA ${pt.scores.gra.toFixed(1)}）`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      playTap();
                      setSelectedWritingId(pt.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        playTap();
                        setSelectedWritingId(pt.id);
                      } else if (e.key === 'ArrowLeft' && idx > 0) {
                        e.preventDefault();
                        playTap();
                        setSelectedWritingId(trendChart.points[idx - 1].id);
                      } else if (
                        e.key === 'ArrowRight' &&
                        idx < trendChart.points.length - 1
                      ) {
                        e.preventDefault();
                        playTap();
                        setSelectedWritingId(trendChart.points[idx + 1].id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
                  >
                    <title>
                      {`${pt.date}: Overall ${pt.scores.overall.toFixed(1)} (TR ${pt.scores.tr.toFixed(1)}, CC ${pt.scores.cc.toFixed(1)}, LR ${pt.scores.lr.toFixed(1)}, GRA ${pt.scores.gra.toFixed(1)})`}
                    </title>
                    <circle cx={pt.x} cy={pt.y} r={22} fill="transparent" />
                    {isSelected ? (
                      <>
                        <circle
                          data-trend-halo="true"
                          cx={pt.x}
                          cy={pt.y}
                          r={10.5}
                          fill="var(--pine-solid)"
                          fillOpacity={0.14}
                          stroke="var(--pine-ink)"
                          strokeOpacity={0.45}
                          strokeWidth={1.25}
                          style={{
                            transformBox: 'fill-box',
                            transformOrigin: 'center',
                            animationDuration: '2s',
                          }}
                          className={[
                            'pointer-events-none motion-reduce:animate-none',
                            reducedMotion ? 'opacity-30' : 'ui-audio-ripple',
                          ].join(' ')}
                        />
                        <m.circle
                          cx={pt.x}
                          cy={pt.y}
                          r={8}
                          fill="none"
                          stroke="var(--pine-ink)"
                          strokeOpacity={0.45}
                          strokeWidth={1.25}
                          style={{
                            transformBox: 'fill-box',
                            transformOrigin: 'center',
                          }}
                          initial={
                            IS_TEST_ENV
                              ? false
                              : reducedMotion
                                ? { opacity: 0 }
                                : { scale: 0.9, opacity: 0 }
                          }
                          animate={{ scale: 1, opacity: 1 }}
                          transition={
                            reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY
                          }
                        />
                        <m.circle
                          cx={pt.x}
                          cy={pt.y}
                          r={4.25}
                          fill="var(--pine-ink)"
                          stroke="var(--paper-surface)"
                          strokeWidth={1.5}
                          style={{
                            transformBox: 'fill-box',
                            transformOrigin: 'center',
                          }}
                          initial={
                            IS_TEST_ENV || reducedMotion
                              ? false
                              : { scale: 0.9 }
                          }
                          animate={{ scale: 1 }}
                          transition={
                            reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY
                          }
                        />
                      </>
                    ) : (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={3.5}
                        fill="var(--paper-surface)"
                        stroke={
                          isLatest ? 'var(--pine-ink)' : 'var(--ink-primary)'
                        }
                        strokeWidth={1.5}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Quiet Legend & Selected Top Fix */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-hairline-subtle pt-3 text-xs text-ink-tertiary">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-4 border-t border-dashed border-pine-ink"
                  aria-hidden="true"
                />
                <span>Band 8.0 目標線</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  className="shrink-0"
                  aria-hidden="true"
                >
                  <circle
                    cx="7"
                    cy="7"
                    r="5.5"
                    fill="none"
                    stroke="var(--pine-ink)"
                    strokeOpacity={0.4}
                    strokeWidth={1}
                  />
                  <circle cx="7" cy="7" r="3" fill="var(--pine-ink)" />
                </svg>
                <span>點選節點檢視分項</span>
              </span>
            </div>
            {trendChart.points.length >= 2 && (
              <span className="font-ipa tabular-nums-data">
                區間 {trendChart.minOverall.toFixed(1)}–
                {trendChart.maxOverall.toFixed(1)}
              </span>
            )}
          </div>

          {inspectedScored.scores.topFix && (
            <div className="mt-3 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3.5 py-3">
              <p className="text-xs font-medium text-ink-tertiary">
                首要改進重點
              </p>
              <p className="mt-1 type-body text-ink-primary break-words max-w-[68ch]">
                {inspectedScored.scores.topFix}
              </p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
