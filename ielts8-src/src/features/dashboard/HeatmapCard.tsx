import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  AnimatePresence,
  AnimatedNumber,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  LayoutGroup,
  SPRING_SNAPPY,
  TRANSITION_REDUCED,
  m,
  useIsPresent,
  useReducedMotion,
} from '../../lib/motion';
import { playSwitch, playTap } from '../../lib/soundFx';
import {
  buildHeatmapGrid,
  type HeatmapDayCell,
  type HeatmapView,
  type KpiMetrics,
} from '../../lib/srs';
import type { DailyLog } from '../../types/ielts';
import { Badge, Card, ProgressBar, Tabs } from '../../components/ui';
import {
  BETA_DEC_DAYS,
  HEATMAP_TABS,
  WEEKDAY_LABELS,
  getHeatmapCellAriaLabel,
} from './dashboardHelpers';

export interface HeatmapCardProps {
  dailyLogs: Record<string, DailyLog>;
  kpi: KpiMetrics;
  todayStr: string;
  heatmapView: HeatmapView;
  onHeatmapViewChange: (view: HeatmapView) => void;
  numberFormatter: Intl.NumberFormat;
  className?: string;
}

interface HeatmapViewPanelProps {
  children: ReactNode;
  reducedMotion: boolean | null;
}

const HeatmapViewPanel = forwardRef<HTMLDivElement, HeatmapViewPanelProps>(
  function HeatmapViewPanel({ children, reducedMotion }, ref) {
    const isPresent = useIsPresent();

    return (
      <m.div
        ref={ref}
        initial={IS_TEST_ENV ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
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

export function HeatmapCard({
  dailyLogs,
  kpi,
  todayStr,
  heatmapView,
  onHeatmapViewChange,
  numberFormatter,
  className = '',
}: HeatmapCardProps) {
  const reducedMotion = useReducedMotion();
  const monthlyFocusGroupId = useId();
  const [pinnedDate, setPinnedDate] = useState<string | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [stepDirection, setStepDirection] = useState<-1 | 0 | 1>(0);

  const heatmapScrollRef = useRef<HTMLDivElement | null>(null);
  const [heatmapCanScrollRight, setHeatmapCanScrollRight] = useState(false);
  const cellRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const didMountInspectorRef = useRef(false);

  useEffect(() => {
    didMountInspectorRef.current = true;
  }, []);

  const heatmapGrid = useMemo(
    () => buildHeatmapGrid(dailyLogs, heatmapView),
    [dailyLogs, heatmapView],
  );

  const monthLabelsByWeek = useMemo(() => {
    const labels: Array<string | null> = [];
    let lastMonth: number | null = null;
    for (let wIdx = 0; wIdx < heatmapGrid.weeks.length; wIdx += 1) {
      const week = heatmapGrid.weeks[wIdx];
      const firstInMonth = week.find((c) => c && c.dayOfMonth === 1);
      const firstPresent = week.find((c): c is HeatmapDayCell => c !== null);
      const target = firstInMonth ?? (wIdx === 0 ? firstPresent : undefined);
      if (target && target.month !== lastMonth) {
        lastMonth = target.month;
        labels.push(`${target.month}月`);
      } else {
        labels.push(null);
      }
    }
    return labels;
  }, [heatmapGrid.weeks]);

  const defaultAnchorDate = useMemo<string | null>(() => {
    const todayCell = heatmapGrid.days.find((d) => d.isToday);
    if (todayCell) return todayCell.date;
    for (let i = heatmapGrid.days.length - 1; i >= 0; i -= 1) {
      if (heatmapGrid.days[i].level > 0) return heatmapGrid.days[i].date;
    }
    return heatmapGrid.days[0]?.date ?? null;
  }, [heatmapGrid.days]);

  const rovingDate = useMemo<string | null>(() => {
    if (pinnedDate && heatmapGrid.days.some((d) => d.date === pinnedDate)) {
      return pinnedDate;
    }
    return defaultAnchorDate;
  }, [defaultAnchorDate, heatmapGrid.days, pinnedDate]);

  const activeDetailCell = useMemo<HeatmapDayCell | null>(() => {
    const targetDate = hoveredDate ?? rovingDate;
    if (targetDate) {
      const found = heatmapGrid.days.find((d) => d.date === targetDate);
      if (found) return found;
    }
    return heatmapGrid.days[0] ?? null;
  }, [heatmapGrid.days, hoveredDate, rovingDate]);

  const dayLocationMap = useMemo(() => {
    const map = new Map<string, { wIdx: number; dIdx: number; flatIdx: number }>();
    const flatIdxByDate = new Map<string, number>();
    heatmapGrid.days.forEach((d, idx) => flatIdxByDate.set(d.date, idx));
    heatmapGrid.weeks.forEach((week, wIdx) => {
      week.forEach((cell, dIdx) => {
        if (cell) {
          map.set(cell.date, {
            wIdx,
            dIdx,
            flatIdx: flatIdxByDate.get(cell.date) ?? 0,
          });
        }
      });
    });
    return map;
  }, [heatmapGrid.days, heatmapGrid.weeks]);

  const updateHeatmapScrollFade = useCallback(() => {
    const container = heatmapScrollRef.current;
    if (!container) return;
    const remainingRight =
      container.scrollWidth - container.clientWidth - container.scrollLeft;
    setHeatmapCanScrollRight(remainingRight > 4);
  }, []);

  useEffect(() => {
    const container = heatmapScrollRef.current;
    if (!container) return;
    if (heatmapView !== '2027') {
      container.scrollLeft = 0;
      setHeatmapCanScrollRight(false);
      return;
    }

    let targetWIdx = -1;
    for (let w = 0; w < heatmapGrid.weeks.length; w += 1) {
      if (heatmapGrid.weeks[w].some((c) => c?.date === todayStr)) {
        targetWIdx = w;
        break;
      }
    }
    if (targetWIdx === -1) {
      for (let w = heatmapGrid.weeks.length - 1; w >= 0; w -= 1) {
        if (heatmapGrid.weeks[w].some((c) => c && c.level > 0)) {
          targetWIdx = w;
          break;
        }
      }
    }
    if (targetWIdx <= 0) {
      container.scrollLeft = 0;
      updateHeatmapScrollFade();
      return;
    }

    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    if (maxScroll <= 0) {
      updateHeatmapScrollFade();
      return;
    }

    const targetCell =
      heatmapGrid.weeks[targetWIdx].find((c) => c?.date === todayStr) ??
      heatmapGrid.weeks[targetWIdx].find((c): c is HeatmapDayCell => c !== null);
    const cellEl = targetCell ? cellRefs.current[targetCell.date] : null;

    let offsetInContainer = 26 + targetWIdx * 17;
    if (cellEl && container.clientWidth > 0) {
      const cRect = container.getBoundingClientRect();
      const elRect = cellEl.getBoundingClientRect();
      if (cRect.width > 0 && elRect.width > 0) {
        offsetInContainer = elRect.left - cRect.left + container.scrollLeft;
      }
    }

    const desired = Math.round(offsetInContainer - container.clientWidth * 0.65);
    container.scrollLeft = Math.max(0, Math.min(maxScroll, desired));
    updateHeatmapScrollFade();
  }, [heatmapGrid.weeks, heatmapView, todayStr, updateHeatmapScrollFade]);

  useEffect(() => {
    updateHeatmapScrollFade();
    if (typeof window === 'undefined') return;
    window.addEventListener('resize', updateHeatmapScrollFade);
    return () => window.removeEventListener('resize', updateHeatmapScrollFade);
  }, [updateHeatmapScrollFade]);

  const activeDayIndex = useMemo(() => {
    if (!activeDetailCell) return -1;
    return dayLocationMap.get(activeDetailCell.date)?.flatIdx ?? -1;
  }, [activeDetailCell, dayLocationMap]);

  const handleStepDay = useCallback(
    (delta: -1 | 1) => {
      if (activeDayIndex < 0) return;
      const nextCell = heatmapGrid.days[activeDayIndex + delta];
      if (!nextCell) return;
      playTap();
      setStepDirection(delta);
      setPinnedDate(nextCell.date);
      setHoveredDate(null);
      const nextBtn = cellRefs.current[nextCell.date];
      nextBtn?.scrollIntoView?.({
        behavior: 'smooth',
        inline: 'nearest',
        block: 'nearest',
      });
    },
    [activeDayIndex, heatmapGrid.days],
  );

  const handleYearlyKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, cell: HeatmapDayCell) => {
      const loc = dayLocationMap.get(cell.date);
      if (!loc) return;
      const days = heatmapGrid.days;
      const weeks = heatmapGrid.weeks;
      let nextCell: HeatmapDayCell | undefined;

      switch (event.key) {
        case 'ArrowRight': {
          const nextWeek = weeks[loc.wIdx + 1];
          if (nextWeek) {
            nextCell =
              nextWeek[loc.dIdx] ??
              nextWeek.find((c): c is HeatmapDayCell => c !== null);
          }
          break;
        }
        case 'ArrowLeft': {
          const prevWeek = weeks[loc.wIdx - 1];
          if (prevWeek) {
            nextCell =
              prevWeek[loc.dIdx] ??
              [...prevWeek].reverse().find((c): c is HeatmapDayCell => c !== null);
          }
          break;
        }
        case 'ArrowDown':
          nextCell = days[Math.min(days.length - 1, loc.flatIdx + 1)];
          break;
        case 'ArrowUp':
          nextCell = days[Math.max(0, loc.flatIdx - 1)];
          break;
        case 'Home':
          nextCell = days[0];
          break;
        case 'End':
          nextCell = days[days.length - 1];
          break;
        default:
          return;
      }

      if (!nextCell || nextCell.date === cell.date) return;
      event.preventDefault();
      playTap();
      setStepDirection(nextCell.date > cell.date ? 1 : -1);
      setPinnedDate(nextCell.date);
      setHoveredDate(null);
      cellRefs.current[nextCell.date]?.focus();
    },
    [dayLocationMap, heatmapGrid.days, heatmapGrid.weeks],
  );

  const handleMonthlyKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, cell: HeatmapDayCell) => {
      const loc = dayLocationMap.get(cell.date);
      if (!loc) return;
      const days = heatmapGrid.days;
      const weeks = heatmapGrid.weeks;
      let nextCell: HeatmapDayCell | undefined;

      switch (event.key) {
        case 'ArrowRight':
          nextCell = days[Math.min(days.length - 1, loc.flatIdx + 1)];
          break;
        case 'ArrowLeft':
          nextCell = days[Math.max(0, loc.flatIdx - 1)];
          break;
        case 'ArrowDown': {
          const nextWeek = weeks[loc.wIdx + 1];
          if (nextWeek) {
            nextCell =
              nextWeek[loc.dIdx] ??
              [...nextWeek].reverse().find((c): c is HeatmapDayCell => c !== null);
          }
          break;
        }
        case 'ArrowUp': {
          const prevWeek = weeks[loc.wIdx - 1];
          if (prevWeek) {
            nextCell =
              prevWeek[loc.dIdx] ??
              prevWeek.find((c): c is HeatmapDayCell => c !== null);
          }
          break;
        }
        case 'Home':
          nextCell = days[0];
          break;
        case 'End':
          nextCell = days[days.length - 1];
          break;
        default:
          return;
      }

      if (!nextCell || nextCell.date === cell.date) return;
      event.preventDefault();
      playTap();
      setStepDirection(nextCell.date > cell.date ? 1 : -1);
      setPinnedDate(nextCell.date);
      setHoveredDate(null);
      cellRefs.current[nextCell.date]?.focus();
    },
    [dayLocationMap, heatmapGrid.days, heatmapGrid.weeks],
  );

  const goalCheckedIn =
    heatmapView === '2026-12' ? kpi.checkedInDays2026Beta : kpi.checkedInDays2027;
  const goalTarget =
    heatmapView === '2026-12' ? BETA_DEC_DAYS : kpi.year2027Goal;

  return (
    <Card
      as="section"
      elevation="raised"
      padding="lg"
      className={['@container/exec min-w-0 flex flex-col', className]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Header + Year Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="type-section">執行紀錄</h2>
          <p className="mt-0.5 type-caption">
            {heatmapView === '2026-12'
              ? '2026 年 12 月 Beta 習慣月曆'
              : '2027 全年 365 日打卡軌跡'}
          </p>
        </div>
        <Tabs
          items={HEATMAP_TABS}
          value={heatmapView}
          onChange={(next) => {
            if (next !== heatmapView) {
              playSwitch();
            }
            onHeatmapViewChange(next);
            setStepDirection(0);
            setPinnedDate(null);
            setHoveredDate(null);
          }}
          ariaLabel="切換熱力圖年份檢視"
          variant="segmented"
        />
      </div>

      {/* Recessed Summary Well: Goal Progress & Longest Streak */}
      <div className="mt-4 grid grid-cols-1 gap-3 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-3.5 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] sm:gap-4 sm:p-4">
        <div className="min-w-0 flex flex-col justify-start">
          <div className="flex min-h-5 items-baseline justify-between gap-2">
            <p className="type-label truncate text-ink-tertiary">
              {heatmapView === '2026-12' ? 'Beta 打卡' : '2027 目標'}
            </p>
            <p className="type-caption tabular-nums-data shrink-0">
              10分 {heatmapGrid.daily10Days} · 2分 {heatmapGrid.floor2Days}
            </p>
          </div>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
            <span translate="no" className="type-kpi text-ink-primary">
              <AnimatedNumber
                value={goalCheckedIn}
                format={(n) => numberFormatter.format(n)}
              />
            </span>
            <span className="text-sm text-ink-tertiary tabular-nums-data">
              / {numberFormatter.format(goalTarget)} 日
            </span>
          </div>
          <ProgressBar
            value={goalCheckedIn}
            max={goalTarget}
            size="sm"
            className="mt-auto pt-2.5"
          />
        </div>

        <div className="min-w-0 border-t border-hairline-subtle pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4 flex flex-col justify-start">
          <div className="flex min-h-5 items-baseline">
            <p className="type-label truncate text-ink-tertiary">最長連續</p>
          </div>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
            <span translate="no" className="type-kpi text-ink-primary">
              <AnimatedNumber
                value={kpi.longestStreak}
                format={(n) => numberFormatter.format(n)}
              />
            </span>
            <span className="text-sm text-ink-tertiary">日</span>
          </div>
          <p className="mt-auto pt-2 type-caption tabular-nums-data">
            本檢視活躍{' '}
            <AnimatedNumber
              value={heatmapGrid.activeDays}
              format={(n) => numberFormatter.format(n)}
            />{' '}
            日
          </p>
        </div>
      </div>

      {/* Adaptive Visualization: CapWords Compact Monthly Calendar (2026-12) vs 53-Week Scrollable Ledger (2027) */}
      <div className="relative mt-4 flex-1 min-w-0 -m-1 p-1 overflow-hidden">
        {(() => {
          const activeVisualization = (
            <HeatmapViewPanel key={heatmapView} reducedMotion={reducedMotion}>
              {heatmapView === '2026-12' ? (
                <div
                  className="mx-auto w-full max-w-lg"
                  onMouseLeave={() => setHoveredDate(null)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setHoveredDate(null);
                    }
                  }}
                >
                  {/* Weekday Headers */}
                  <div
                    className="mb-2 grid grid-cols-7 gap-1.5 sm:gap-2 text-center"
                    aria-hidden="true"
                  >
                    {WEEKDAY_LABELS.map((dayLabel) => (
                      <span key={dayLabel} className="type-caption text-ink-tertiary">
                        {dayLabel}
                      </span>
                    ))}
                  </div>

                  {/* Compact 7-Column Calendar Tiles */}
                  <LayoutGroup id={monthlyFocusGroupId}>
                    <div
                      role="region"
                      aria-label="2026-12 每日溫習打卡熱力圖"
                      className="grid grid-cols-7 gap-1.5 p-1 sm:gap-2"
                    >
                      {heatmapGrid.weeks.map((week, wIdx) =>
                        week.map((cell, dIdx) => {
                          if (!cell) {
                            return (
                              <span
                                key={`empty-${wIdx}-${dIdx}`}
                                className="min-h-11 rounded-[var(--radius-control)]"
                                aria-hidden="true"
                              />
                            );
                          }
                          const isSelected = activeDetailCell?.date === cell.date;
                          const isRovingFocus = rovingDate === cell.date;
                          const tileTone =
                            cell.level === 2
                              ? 'bg-[var(--heatmap-daily10)] text-[var(--on-accent)] border-transparent font-semibold'
                              : cell.level === 1
                                ? 'bg-[var(--heatmap-floor2)] text-ink-primary border-transparent font-medium'
                                : cell.isToday
                                  ? 'bg-[var(--heatmap-empty)] text-pine-ink border-hairline-subtle font-semibold'
                                  : 'bg-[var(--heatmap-empty)] text-ink-secondary border-hairline-subtle';

                          return (
                            <button
                              key={cell.date}
                              ref={(el) => {
                                cellRefs.current[cell.date] = el;
                              }}
                              type="button"
                              tabIndex={isRovingFocus ? 0 : -1}
                              aria-label={getHeatmapCellAriaLabel(cell)}
                              aria-pressed={isSelected}
                              data-heatmap-today={cell.isToday ? 'true' : undefined}
                              onClick={() => {
                                playTap();
                                setStepDirection(0);
                                setPinnedDate(cell.date);
                                setHoveredDate(null);
                              }}
                              onMouseEnter={() => {
                                setStepDirection(0);
                                setHoveredDate(cell.date);
                              }}
                              onFocus={() => setHoveredDate(cell.date)}
                              onKeyDown={(e) => handleMonthlyKeyDown(e, cell)}
                              className={[
                                'relative flex min-h-11 flex-col items-center justify-center rounded-[var(--radius-control)] border text-sm tabular-nums-data cursor-pointer ui-pressable motion-reduce:transition-none',
                                tileTone,
                                cell.isFuture && cell.level === 0 ? 'opacity-60' : '',
                                isSelected ? 'z-10' : '',
                              ]
                                .filter(Boolean)
                                .join(' ')}
                            >
                              {isSelected && (
                                <m.span
                                  layoutId={
                                    IS_TEST_ENV || reducedMotion
                                      ? undefined
                                      : 'heatmap-monthly-focus-ring'
                                  }
                                  aria-hidden="true"
                                  data-heatmap-focus-ring="true"
                                  transition={
                                    reducedMotion
                                      ? TRANSITION_REDUCED
                                      : SPRING_SNAPPY
                                  }
                                  className="pointer-events-none absolute -inset-[3px] rounded-[calc(var(--radius-control)+2px)] border-2 border-pine-solid dark:border-pine-ink"
                                />
                              )}
                              <span>{cell.dayOfMonth}</span>
                              {cell.isToday && (
                                <span
                                  aria-hidden="true"
                                  data-heatmap-today-dot="true"
                                  className={[
                                    'pointer-events-none absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full',
                                    cell.level === 2
                                      ? 'bg-[var(--on-accent)]'
                                      : 'bg-[var(--heatmap-today-ring)]',
                                  ].join(' ')}
                                />
                              )}
                            </button>
                          );
                        }),
                      )}
                    </div>
                  </LayoutGroup>
                </div>
              ) : (
                <div className="relative rounded-[var(--radius-inner)] bg-paper-canvas/60 border border-hairline-subtle p-3 sm:p-4">
                  <div
                    ref={heatmapScrollRef}
                    onScroll={updateHeatmapScrollFade}
                    className="overflow-x-auto px-1 pt-1 pb-2"
                    onMouseLeave={() => setHoveredDate(null)}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        setHoveredDate(null);
                      }
                    }}
                  >
                    <div className="inline-block min-w-max pr-4">
                      {/* Month labels row */}
                      <div className="mb-1.5 flex items-center pl-[22px]">
                        <div
                          className="grid gap-[3px]"
                          style={{
                            gridTemplateColumns: `repeat(${heatmapGrid.weeks.length}, 14px)`,
                          }}
                        >
                          {monthLabelsByWeek.map((label, idx) => (
                            <span
                              key={idx}
                              className="type-caption tabular-nums-data whitespace-nowrap leading-none text-ink-tertiary overflow-visible"
                            >
                              {label ?? ''}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Weekday rail + 53-week columns */}
                      <div className="flex items-start gap-1.5">
                        <div
                          className="grid w-4 shrink-0 gap-[3px] pr-1 text-right"
                          aria-hidden="true"
                          style={{ gridTemplateRows: 'repeat(7, 14px)' }}
                        >
                          {WEEKDAY_LABELS.map((dayLabel, rowIdx) => (
                            <span
                              key={dayLabel}
                              className="type-caption leading-[14px] text-ink-tertiary"
                            >
                              {rowIdx === 1 || rowIdx === 3 || rowIdx === 5 ? dayLabel : ''}
                            </span>
                          ))}
                        </div>

                        <div
                          role="region"
                          aria-label="2027 每日溫習打卡熱力圖"
                          className="flex gap-[3px]"
                        >
                          {heatmapGrid.weeks.map((week, wIdx) => (
                            <div
                              key={wIdx}
                              className="grid gap-[3px]"
                              style={{ gridTemplateRows: 'repeat(7, 14px)' }}
                            >
                              {week.map((cell, dIdx) => {
                                if (!cell) {
                                  return (
                                    <span
                                      key={`empty-${wIdx}-${dIdx}`}
                                      className="size-[14px]"
                                      aria-hidden="true"
                                    />
                                  );
                                }
                                const isSelected = activeDetailCell?.date === cell.date;
                                const isRovingFocus = rovingDate === cell.date;
                                const levelColor =
                                  cell.level === 2
                                    ? 'bg-[var(--heatmap-daily10)]'
                                    : cell.level === 1
                                      ? 'bg-[var(--heatmap-floor2)]'
                                      : 'bg-[var(--heatmap-empty)]';

                                return (
                                  <button
                                    key={cell.date}
                                    ref={(el) => {
                                      cellRefs.current[cell.date] = el;
                                    }}
                                    type="button"
                                    tabIndex={isRovingFocus ? 0 : -1}
                                    aria-label={getHeatmapCellAriaLabel(cell)}
                                    aria-pressed={isSelected}
                                    data-heatmap-today={cell.isToday ? 'true' : undefined}
                                    onClick={() => {
                                      playTap();
                                      setStepDirection(0);
                                      setPinnedDate(cell.date);
                                      setHoveredDate(null);
                                    }}
                                    onMouseEnter={() => {
                                      setStepDirection(0);
                                      setHoveredDate(cell.date);
                                    }}
                                    onFocus={() => setHoveredDate(cell.date)}
                                    onKeyDown={(e) => handleYearlyKeyDown(e, cell)}
                                    className={[
                                      'relative size-[14px] rounded-[3px] cursor-pointer motion-reduce:transition-none',
                                      'border border-hairline-subtle',
                                      levelColor,
                                      cell.isFuture && cell.level === 0 ? 'opacity-65' : '',
                                      isSelected ? 'z-10' : '',
                                    ]
                                      .filter(Boolean)
                                      .join(' ')}
                                  >
                                    {cell.isToday && (
                                      <span
                                        aria-hidden="true"
                                        data-heatmap-today-dot="true"
                                        className={[
                                          'pointer-events-none absolute inset-0 m-auto size-1.5 rounded-full',
                                          cell.level === 2
                                            ? 'bg-[var(--on-accent)]'
                                            : 'bg-[var(--heatmap-today-ring)]',
                                        ].join(' ')}
                                      />
                                    )}
                                    {isSelected && (
                                      <m.span
                                        aria-hidden="true"
                                        data-heatmap-focus-ring="true"
                                        initial={
                                          IS_TEST_ENV || reducedMotion
                                            ? false
                                            : { scale: 0.9, opacity: 0 }
                                        }
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={
                                          reducedMotion
                                            ? TRANSITION_REDUCED
                                            : SPRING_SNAPPY
                                        }
                                        className="pointer-events-none absolute -inset-[2.5px] rounded-[5px] border-2 border-pine-solid dark:border-pine-ink"
                                      />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  {heatmapCanScrollRight && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-[var(--radius-inner)] bg-gradient-to-l from-[var(--paper-surface)] to-transparent"
                    />
                  )}
                </div>
              )}
            </HeatmapViewPanel>
          );

          if (IS_TEST_ENV) return activeVisualization;

          return (
            <AnimatePresence mode="popLayout" initial={false}>
              {activeVisualization}
            </AnimatePresence>
          );
        })()}
      </div>

      {/* Legend + Fixed Full-Width Day Stepper (two independent stacked rows: dx=0, dy=0, dh=0) */}
      <div className="mt-4 space-y-3 border-t border-hairline-subtle pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-ink-secondary">
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="size-3 rounded-[4px] bg-[var(--heatmap-empty)] border border-hairline-subtle"
                aria-hidden="true"
              />
              <span>未打卡</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="size-3 rounded-[4px] bg-[var(--heatmap-floor2)] border border-hairline-subtle"
                aria-hidden="true"
              />
              <span>2 分鐘</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="size-3 rounded-[4px] bg-[var(--heatmap-daily10)] border border-hairline-subtle"
                aria-hidden="true"
              />
              <span>10 分鐘</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-ink-tertiary">
            <span
              className="size-1.5 rounded-full bg-[var(--heatmap-today-ring)]"
              aria-hidden="true"
            />
            <span>今日</span>
          </span>
        </div>

        {activeDetailCell && (
          <div
            data-heatmap-stepper="true"
            className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2"
          >
            <button
              type="button"
              aria-label="上一日"
              disabled={activeDayIndex <= 0}
              onClick={() => handleStepDay(-1)}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-hairline-default bg-paper-surface text-ink-secondary ui-hover-control disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ui-pressable"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <div
              aria-live="polite"
              className="flex h-11 min-h-11 w-full min-w-0 items-center justify-center gap-2 rounded-[var(--radius-inner)] border border-hairline-subtle bg-paper-recessed px-2 sm:px-3 text-xs sm:text-sm overflow-hidden"
            >
              <m.div
                key={activeDetailCell.date}
                initial={
                  IS_TEST_ENV || !didMountInspectorRef.current
                    ? false
                    : reducedMotion
                      ? { opacity: 0.7 }
                      : stepDirection !== 0
                        ? { opacity: 0, x: stepDirection * 8 }
                        : { opacity: 0, y: 4 }
                }
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={
                  reducedMotion
                    ? TRANSITION_REDUCED
                    : { duration: 0.16, ease: EASE_OUT_EXPO }
                }
                className="flex max-w-full min-w-0 items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap truncate"
              >
                <span className="font-ipa shrink-0 font-medium text-ink-primary tabular-nums-data tracking-tight sm:tracking-normal">
                  {activeDetailCell.date}
                </span>
                {activeDetailCell.log ? (
                  <>
                    <Badge
                      tone={activeDetailCell.log.mode === 'daily10' ? 'ok' : 'pine'}
                      size="sm"
                      className="shrink-0 whitespace-nowrap px-1.5 sm:px-2.5 text-[11px] sm:text-xs"
                    >
                      {activeDetailCell.log.mode === 'daily10' ? '10 分鐘' : '2 分鐘'}
                    </Badge>
                    <AnimatedNumber
                      value={activeDetailCell.log.cardsReviewed}
                      format={(n) => `${n} 詞`}
                      duration={0.28}
                      className="shrink-0 text-ink-secondary tabular-nums-data"
                    />
                    <span className="truncate text-ink-tertiary tabular-nums-data">
                      {activeDetailCell.log.totalAttempts > 0
                        ? `${Math.round(
                            (activeDetailCell.log.correctCount /
                              activeDetailCell.log.totalAttempts) *
                              100,
                          )}%`
                        : '—'}
                    </span>
                  </>
                ) : (
                  <span className="truncate text-ink-tertiary">
                    {activeDetailCell.isFuture ? '未到日期' : '未打卡'}
                  </span>
                )}
              </m.div>
            </div>
            <button
              type="button"
              aria-label="下一日"
              disabled={
                activeDayIndex < 0 || activeDayIndex >= heatmapGrid.days.length - 1
              }
              onClick={() => handleStepDay(1)}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-hairline-default bg-paper-surface text-ink-secondary ui-hover-control disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ui-pressable"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </Card>
  );
}
