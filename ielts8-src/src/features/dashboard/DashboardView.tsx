import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { ArrowRight, Check, Edit3 } from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { VOCAB_LIST } from '../../data/vocab';
import {
  buildHeatmapGrid,
  computeKpiMetrics,
  formatLocalDate,
  type AccuracyHealthStatus,
  type HeatmapDayCell,
  type HeatmapView,
} from '../../lib/srs';
import type {
  BoxLevel,
  QuarterId,
  QuarterlyCheckin,
  SessionMode,
} from '../../types/ielts';
import {
  Badge,
  Button,
  Card,
  ProgressBar,
  Tabs,
  type BadgeTone,
} from '../../components/ui';

export interface DashboardViewProps {
  onStartStudy?: (mode: SessionMode) => void;
  onNavigateTab?: (tab: 'today' | 'dashboard' | 'sunday' | 'vocab') => void;
}

const HEATMAP_TABS: ReadonlyArray<{ id: HeatmapView; label: string }> = [
  { id: '2026-12', label: '2026-12 Beta' },
  { id: '2027', label: '2027 全年 365 日' },
];

const QUARTERS: ReadonlyArray<{ id: QuarterId; label: string; targetHint: string }> = [
  { id: '2026-12', label: '2026-12', targetHint: 'Beta 起點基線' },
  { id: '2027-Q1', label: '2027 Q1', targetHint: '目標熟字 200–250' },
  { id: '2027-Q2', label: '2027 Q2', targetHint: '鞏固中段推進' },
  { id: '2027-Q3', label: '2027 Q3', targetHint: '衝刺高階產出' },
  { id: '2027-Q4', label: '2027 Q4', targetHint: '年終衝刺 8.0' },
];

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'] as const;

const Q1_MATURE_TARGET = 250;
const BETA_DEC_DAYS = 31;

interface CheckinDraft {
  vocabEstimate: string;
  unknownPer300: string;
  listening: string;
  reading: string;
  writing: string;
  speaking: string;
  notes: string;
}

function getAccuracyHealthMeta(status: AccuracyHealthStatus): {
  tone: BadgeTone;
  label: string;
  hint: string;
} {
  switch (status) {
    case 'optimal':
      return {
        tone: 'ok',
        label: '80–90% 黃金區',
        hint: '難度同記憶提取剛剛好，保持每日節奏。',
      };
    case 'good':
      return {
        tone: 'ok',
        label: '90–95% 穩定',
        hint: '穩固吸收中，維持每日 10 分鐘步調即可。',
      };
    case 'low':
      return {
        tone: 'warn',
        label: '<80% 建議減速',
        hint: '近期錯誤稍多，建議改用 2 分鐘保底或先清舊詞。',
      };
    case 'high':
      return {
        tone: 'info',
        label: '>95% 輕鬆',
        hint: '掌握非常輕鬆，可喺週日多練主動產出。',
      };
    case 'insufficient':
    default:
      return {
        tone: 'neutral',
        label: '樣本累積中',
        hint: '近 7 日累積滿 5 次作答後會自動顯示健康區間。',
      };
  }
}

function calculateIeltsOverall(
  listening?: number,
  reading?: number,
  writing?: number,
  speaking?: number,
): number | null {
  if (
    listening === undefined ||
    reading === undefined ||
    writing === undefined ||
    speaking === undefined
  ) {
    return null;
  }
  if (
    !Number.isFinite(listening) ||
    !Number.isFinite(reading) ||
    !Number.isFinite(writing) ||
    !Number.isFinite(speaking)
  ) {
    return null;
  }
  const avg = (listening + reading + writing + speaking) / 4;
  // Official IELTS rounding: .25 rounds up to .5, .75 rounds up to next whole band.
  return Math.round(avg * 2 + 1e-9) / 2;
}

function parseOptionalBand(raw: string): { valid: boolean; value?: number } {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, value: undefined };
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0 || num > 9) {
    return { valid: false };
  }
  // Allow 0.5 increments in IELTS band scores
  if (Math.abs(num * 2 - Math.round(num * 2)) > 1e-6) {
    return { valid: false };
  }
  return { valid: true, value: Math.round(num * 2) / 2 };
}

function parseOptionalCount(raw: string, max?: number): { valid: boolean; value?: number } {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, value: undefined };
  const num = Number(trimmed);
  if (
    !Number.isFinite(num) ||
    !Number.isInteger(num) ||
    num < 0 ||
    (max !== undefined && num > max)
  ) {
    return { valid: false };
  }
  return { valid: true, value: num };
}

function hasCheckinContent(checkin?: QuarterlyCheckin): boolean {
  if (!checkin) return false;
  return (
    checkin.vocabEstimate !== undefined ||
    checkin.unknownPer300 !== undefined ||
    checkin.listening !== undefined ||
    checkin.reading !== undefined ||
    checkin.writing !== undefined ||
    checkin.speaking !== undefined ||
    checkin.notes.trim().length > 0
  );
}

function toDraft(checkin?: QuarterlyCheckin): CheckinDraft {
  return {
    vocabEstimate:
      checkin?.vocabEstimate !== undefined ? String(checkin.vocabEstimate) : '',
    unknownPer300:
      checkin?.unknownPer300 !== undefined ? String(checkin.unknownPer300) : '',
    listening: checkin?.listening !== undefined ? String(checkin.listening) : '',
    reading: checkin?.reading !== undefined ? String(checkin.reading) : '',
    writing: checkin?.writing !== undefined ? String(checkin.writing) : '',
    speaking: checkin?.speaking !== undefined ? String(checkin.speaking) : '',
    notes: checkin?.notes ?? '',
  };
}

function formatBand(score?: number | null): string {
  if (score === undefined || score === null || !Number.isFinite(score)) return '—';
  return score.toFixed(1);
}

function getHeatmapCellAriaLabel(cell: HeatmapDayCell): string {
  if (!cell.log) {
    return `${cell.date}：未打卡`;
  }
  const modeLabel = cell.log.mode === 'daily10' ? '10 分鐘完整' : '2 分鐘保底';
  const acc =
    cell.log.totalAttempts > 0
      ? `，答對率 ${Math.round((cell.log.correctCount / cell.log.totalAttempts) * 100)}%`
      : '';
  return `${cell.date}：${modeLabel}，溫習 ${cell.log.cardsReviewed} 詞${acc}`;
}

const BOX_TIERS: ReadonlyArray<{
  box: BoxLevel;
  label: string;
  barCls: string;
}> = [
  { box: 5, label: 'Box 5 (21日+)', barCls: 'bg-pine-solid dark:bg-pine-ink' },
  { box: 4, label: 'Box 4 (14日)', barCls: 'bg-pine-solid/80 dark:bg-pine-ink/78' },
  { box: 3, label: 'Box 3 (7日)', barCls: 'bg-pine-solid/60 dark:bg-pine-ink/58' },
  { box: 2, label: 'Box 2 (3日)', barCls: 'bg-pine-solid/40 dark:bg-pine-ink/40' },
  { box: 1, label: 'Box 1 (1日)', barCls: 'bg-pine-solid/25 dark:bg-pine-ink/25' },
  { box: 0, label: 'Box 0（待重溫）', barCls: 'bg-status-warn-border dark:bg-status-warn-text/80' },
];

export function DashboardView({ onStartStudy, onNavigateTab }: DashboardViewProps) {
  const { state, saveCheckin } = useAppStore();
  const numberFormatter = useMemo(() => new Intl.NumberFormat('zh-HK'), []);
  const currentYear = new Date().getFullYear();

  const [heatmapView, setHeatmapView] = useState<HeatmapView>(() =>
    currentYear <= 2026 ? '2026-12' : '2027',
  );
  const [pinnedDate, setPinnedDate] = useState<string | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const [editingQuarter, setEditingQuarter] = useState<QuarterId | null>(null);
  const [draft, setDraft] = useState<CheckinDraft>(() => toDraft());
  const [checkinError, setCheckinError] = useState<string | null>(null);
  const [savedQuarterNotice, setSavedQuarterNotice] = useState<QuarterId | null>(null);

  const heatmapScrollRef = useRef<HTMLDivElement | null>(null);
  const cellRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const todayStr = formatLocalDate();
  const hasCheckedInToday = Boolean(state.dailyLogs[todayStr]);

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

  const heatmapGrid = useMemo(
    () => buildHeatmapGrid(state.dailyLogs, heatmapView),
    [state.dailyLogs, heatmapView],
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

  useEffect(() => {
    const container = heatmapScrollRef.current;
    if (!container) return;
    if (heatmapView !== '2027') {
      container.scrollLeft = 0;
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
      return;
    }

    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    if (maxScroll <= 0) return;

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
  }, [heatmapGrid.weeks, heatmapView, todayStr]);

  const handleHeatmapKeyDown = useCallback(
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
      setPinnedDate(nextCell.date);
      setHoveredDate(null);
      const nextBtn = cellRefs.current[nextCell.date];
      nextBtn?.focus();
    },
    [dayLocationMap, heatmapGrid.days, heatmapGrid.weeks],
  );

  const boxDistribution = useMemo(() => {
    const counts: Record<BoxLevel, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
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
  const totalCheckinDaysAllTime = Object.keys(state.dailyLogs).length;

  const openEditorForQuarter = (quarter: QuarterId) => {
    setEditingQuarter(quarter);
    setDraft(toDraft(state.checkins[quarter]));
    setCheckinError(null);
    setSavedQuarterNotice(null);
  };

  const handleClearCheckin = (quarter: QuarterId) => {
    saveCheckin({
      quarter,
      notes: '',
      updatedAt: new Date().toISOString(),
    });
    setCheckinError(null);
    setEditingQuarter(null);
    setSavedQuarterNotice(null);
  };

  const handleSaveCheckin = (event: FormEvent, quarter: QuarterId) => {
    event.preventDefault();
    const vocabRes = parseOptionalCount(draft.vocabEstimate);
    const unknownRes = parseOptionalCount(draft.unknownPer300, 300);
    const lRes = parseOptionalBand(draft.listening);
    const rRes = parseOptionalBand(draft.reading);
    const wRes = parseOptionalBand(draft.writing);
    const sRes = parseOptionalBand(draft.speaking);

    if (!vocabRes.valid) {
      setCheckinError('TestYourVocab 詞量請填寫 0 或以上整數。');
      return;
    }
    if (!unknownRes.valid) {
      setCheckinError('每 300 字生字率請填寫 0 至 300 之間嘅整數。');
      return;
    }
    if (!lRes.valid || !rRes.valid || !wRes.valid || !sRes.valid) {
      setCheckinError('Listening / Reading / Writing / Speaking 分數需介乎 0.0 至 9.0（每 0.5 分一級）。');
      return;
    }

    const nextCheckin: QuarterlyCheckin = {
      quarter,
      notes: draft.notes.trim(),
      updatedAt: new Date().toISOString(),
      ...(vocabRes.value !== undefined ? { vocabEstimate: vocabRes.value } : {}),
      ...(unknownRes.value !== undefined ? { unknownPer300: unknownRes.value } : {}),
      ...(lRes.value !== undefined ? { listening: lRes.value } : {}),
      ...(rRes.value !== undefined ? { reading: rRes.value } : {}),
      ...(wRes.value !== undefined ? { writing: wRes.value } : {}),
      ...(sRes.value !== undefined ? { speaking: sRes.value } : {}),
    };

    saveCheckin(nextCheckin);
    setCheckinError(null);
    setEditingQuarter(null);
    setSavedQuarterNotice(hasCheckinContent(nextCheckin) ? quarter : null);
  };

  const { draftOverall, filledSkillsCount } = useMemo(() => {
    const l = parseOptionalBand(draft.listening);
    const r = parseOptionalBand(draft.reading);
    const w = parseOptionalBand(draft.writing);
    const s = parseOptionalBand(draft.speaking);
    const filled = [l, r, w, s].filter((res) => res.valid && res.value !== undefined).length;
    if (!l.valid || !r.valid || !w.valid || !s.valid) {
      return { draftOverall: null, filledSkillsCount: filled };
    }
    return {
      draftOverall: calculateIeltsOverall(l.value, r.value, w.value, s.value),
      filledSkillsCount: filled,
    };
  }, [draft.listening, draft.reading, draft.speaking, draft.writing]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="type-title">三層學習儀表板</h1>
          <p className="mt-1 type-body text-ink-secondary">
            追蹤執行習慣、Box 5 熟字留存與每週主動產出進度。
          </p>
        </div>
        {onStartStudy && (
          <Button
            variant={hasCheckedInToday ? 'secondary' : 'primary'}
            size="md"
            onClick={() => onStartStudy('daily10')}
            rightIcon={<ArrowRight className="size-4" />}
          >
            {hasCheckedInToday ? '再練一輪（自由溫習）' : '開始今日 10 分鐘'}
          </Button>
        )}
      </header>

      {/* Layer 1: Execution KPI & 365-Day Heatmap */}
      <Card as="section" elevation="raised" padding="md" className="@container/exec">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="type-section flex flex-wrap items-baseline gap-2">
              <span>執行紀錄</span>
              <span className="text-xs font-medium text-ink-tertiary">Execution</span>
            </h2>
            <p className="mt-0.5 text-sm text-ink-secondary">
              2 分鐘保底維持連續習慣，10 分鐘完成標準新詞與複習。
            </p>
          </div>
          <Tabs
            items={HEATMAP_TABS}
            value={heatmapView}
            onChange={(next) => {
              setHeatmapView(next);
              setPinnedDate(null);
              setHoveredDate(null);
            }}
            ariaLabel="切換熱力圖年份檢視"
            variant="segmented"
          />
        </div>

        {/* Hairline-divided KPI row (2-col compact on mobile, 3-col on @md/exec) */}
        <div className="mt-4 grid grid-cols-2 border-y border-hairline-subtle @md/exec:grid-cols-3">
          <div className="col-span-2 border-b border-hairline-subtle py-3 @md/exec:col-span-1 @md/exec:border-b-0 @md/exec:border-r @md/exec:pr-4">
            <p className="type-label truncate text-ink-tertiary">
              {heatmapView === '2026-12' ? '2026-12 Beta 熱身打卡' : '2027 全年打卡目標'}
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="type-kpi">
                {numberFormatter.format(
                  heatmapView === '2026-12' ? kpi.checkedInDays2026Beta : kpi.checkedInDays2027,
                )}
              </span>
              <span className="text-sm text-ink-tertiary tabular-nums-data">
                / {numberFormatter.format(heatmapView === '2026-12' ? BETA_DEC_DAYS : kpi.year2027Goal)} 日
              </span>
            </div>
            <ProgressBar
              value={heatmapView === '2026-12' ? kpi.checkedInDays2026Beta : kpi.checkedInDays2027}
              max={heatmapView === '2026-12' ? BETA_DEC_DAYS : kpi.year2027Goal}
              label={heatmapView === '2026-12' ? '12 月 Beta 進度' : '2027 打卡達成度'}
              size="sm"
              className="mt-2.5"
            />
            <p className="mt-1.5 type-caption tabular-nums-data">
              10 分鐘 {heatmapGrid.daily10Days} 日 · 2 分鐘保底 {heatmapGrid.floor2Days} 日
              {heatmapView === '2026-12' && kpi.checkedInDays2027 > 0
                ? ` · 2027 已累 ${kpi.checkedInDays2027} 日`
                : ''}
            </p>
          </div>

          <div className="border-r border-hairline-subtle py-3 pr-3 @md/exec:px-4">
            <p className="type-label truncate text-ink-tertiary">目前連續打卡</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="type-kpi">{numberFormatter.format(kpi.currentStreak)}</span>
              <span className="text-sm text-ink-tertiary">日</span>
            </div>
            <p className="mt-2 type-caption">
              {hasCheckedInToday
                ? '今日已打卡，連續紀錄安全延續。'
                : kpi.currentStreak > 0
                  ? '今日完成 2 分鐘保底即可延續連續紀錄。'
                  : '完成一輪 2 分鐘或 10 分鐘即可起跑。'}
            </p>
          </div>

          <div className="py-3 pl-3 @md/exec:pl-4">
            <p className="type-label truncate text-ink-tertiary">最長連續紀錄</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="type-kpi">{numberFormatter.format(kpi.longestStreak)}</span>
              <span className="text-sm text-ink-tertiary">日</span>
            </div>
            <p className="mt-2 type-caption tabular-nums-data">
              累計總打卡 {numberFormatter.format(kpi.checkedInDaysTotal)} 日
            </p>
          </div>
        </div>

        {/* 365-Day GitHub-Style Heatmap */}
        <div className="mt-4">
          <div
            ref={heatmapScrollRef}
            className="overflow-x-auto px-1 pt-1 pb-2"
            onMouseLeave={() => setHoveredDate(null)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setHoveredDate(null);
              }
            }}
          >
            <div className="inline-block min-w-max">
              {/* Month labels row (aligned to w-4 rail + gap-1.5 = 22px) */}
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
                      className="type-caption whitespace-nowrap leading-none text-ink-tertiary overflow-visible"
                    >
                      {label ?? ''}
                    </span>
                  ))}
                </div>
              </div>

              {/* Weekday rail + columns */}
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
                  aria-label={`${heatmapView} 每日溫習打卡熱力圖`}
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
                            onClick={() => {
                              setPinnedDate(cell.date);
                              setHoveredDate(null);
                            }}
                            onMouseEnter={() => setHoveredDate(cell.date)}
                            onFocus={() => setHoveredDate(cell.date)}
                            onKeyDown={(e) => handleHeatmapKeyDown(e, cell)}
                            className={[
                              'size-[14px] rounded-[3px] cursor-pointer transition-transform duration-100 motion-reduce:transition-none',
                              'border border-hairline-subtle',
                              levelColor,
                              cell.isFuture && cell.level === 0 ? 'opacity-60' : '',
                              cell.isToday
                                ? 'ring-1 ring-[var(--heatmap-today-ring)] ring-offset-1 ring-offset-paper-surface'
                                : '',
                              isSelected
                                ? 'ring-2 ring-[var(--focus-ring)] ring-offset-1 ring-offset-paper-surface'
                                : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Legend & Interactive Day Detail Readout */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-hairline-subtle pt-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-3 rounded-[3px] bg-[var(--heatmap-empty)] border border-hairline-subtle"
                  aria-hidden="true"
                />
                <span>未打卡</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-3 rounded-[3px] bg-[var(--heatmap-floor2)] border border-hairline-subtle"
                  aria-hidden="true"
                />
                <span>2 分鐘保底（淺）</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-3 rounded-[3px] bg-[var(--heatmap-daily10)] border border-hairline-subtle"
                  aria-hidden="true"
                />
                <span>10 分鐘完整（深）</span>
              </span>
            </div>

            {activeDetailCell && (
              <div
                aria-live="polite"
                className="flex flex-wrap items-center gap-2 rounded-[var(--radius-control)] bg-paper-recessed px-3 py-1.5 text-sm border border-hairline-subtle"
              >
                <span className="font-medium text-ink-primary tabular-nums-data">
                  {activeDetailCell.date}
                </span>
                {activeDetailCell.log ? (
                  <>
                    <Badge tone={activeDetailCell.log.mode === 'daily10' ? 'ok' : 'pine'}>
                      {activeDetailCell.log.mode === 'daily10' ? '10 分鐘完整' : '2 分鐘保底'}
                    </Badge>
                    <span className="text-ink-secondary tabular-nums-data">
                      溫習 {activeDetailCell.log.cardsReviewed} 詞
                    </span>
                    <span className="text-ink-tertiary tabular-nums-data">
                      答對率{' '}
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
                  <span className="text-ink-tertiary">
                    {activeDetailCell.isFuture ? '尚未到該日期' : '當日未打卡'}
                  </span>
                )}
              </div>
            )}
          </div>

          {totalCheckinDaysAllTime === 0 && (
            <p className="mt-3 rounded-[var(--radius-control)] bg-paper-recessed px-3.5 py-2.5 text-sm text-ink-secondary border border-hairline-subtle">
              暫未有每日打卡紀錄 — 完成今日首輪訓練即可點亮第一格熱力圖。
            </p>
          )}
        </div>
      </Card>

      {/* Layer 2: Retention KPI + Layer 3: Production KPI */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Layer 2 */}
        <Card
          as="section"
          elevation="raised"
          padding="md"
          className="@container/ret min-w-0 lg:col-span-2"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="type-section flex flex-wrap items-baseline gap-2">
                <span>留存掌握</span>
                <span className="text-xs font-medium text-ink-tertiary">Retention</span>
              </h2>
              <p className="mt-0.5 text-sm text-ink-secondary">
                Box 5（間隔 ≥ 21 日）代表已進入長期主動記憶。
              </p>
            </div>
            <Badge tone={accuracyMeta.tone} size="md">
              {accuracyMeta.label}
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-2 border-y border-hairline-subtle @md/ret:grid-cols-3">
            <div className="col-span-2 border-b border-hairline-subtle py-3 @md/ret:col-span-1 @md/ret:border-b-0 @md/ret:border-r @md/ret:pr-4">
              <p className="type-label truncate text-ink-tertiary">已掌握熟字（Box 5）</p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="type-kpi">{numberFormatter.format(kpi.matureCount)}</span>
                <span className="text-sm text-ink-tertiary tabular-nums-data">
                  / {numberFormatter.format(kpi.totalVocabCount)} 核心詞
                </span>
              </div>
              <div className="mt-2.5 space-y-2">
                <ProgressBar
                  value={kpi.matureCount}
                  max={Q1_MATURE_TARGET}
                  label="Q1 熟字目標（250 詞）"
                  showPercent
                  size="sm"
                  tone={kpi.matureCount >= 200 ? 'ok' : 'pine'}
                />
                <ProgressBar
                  value={kpi.matureCount}
                  max={VOCAB_LIST.length}
                  label="核心詞庫覆蓋（300 詞）"
                  showPercent
                  size="sm"
                  tone={kpi.matureCount >= VOCAB_LIST.length ? 'ok' : 'pine'}
                />
              </div>
              <p className="mt-2 type-caption">
                全年 800–1,000 熟字目標含 Q2–Q4 擴充詞庫
              </p>
            </div>

            <div className="border-r border-hairline-subtle py-3 pr-3 @md/ret:px-4">
              <p className="type-label truncate text-ink-tertiary">近 7 日滾動答對率</p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="type-kpi">
                  {kpi.rolling7dAccuracyPercent !== null
                    ? `${kpi.rolling7dAccuracyPercent}%`
                    : '—'}
                </span>
              </div>
              <p className="mt-2 type-caption tabular-nums-data">
                近 7 日作答 {kpi.rolling7dCorrect} / {kpi.rolling7dAttempts} 次
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                {accuracyMeta.hint}
              </p>
            </div>

            <div className="py-3 pl-3 @md/ret:pl-4">
              <p className="type-label truncate text-ink-tertiary">學習中與待重溫</p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="type-kpi">{numberFormatter.format(kpi.learningCount)}</span>
                <span className="text-sm text-ink-tertiary">學習中</span>
              </div>
              <p className="mt-2 type-caption tabular-nums-data">
                待重溫（Box 0）{kpi.requeuedCount} 詞 · 未學 {kpi.unseenCount} 詞
              </p>
            </div>
          </div>

          {/* Compact Box 0-5 Distribution Bar */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="type-label">Leitner Box 0–5 詞彙分佈</span>
              <span className="type-caption tabular-nums-data">
                已啟動 {VOCAB_LIST.length - boxDistribution.unseen} / {VOCAB_LIST.length} 詞
              </span>
            </div>
            <div
              className="flex h-2.5 w-full gap-px overflow-hidden rounded-full bg-paper-recessed border border-hairline-subtle"
              role="img"
              aria-label={`詞彙分佈：Box 5 ${boxDistribution.counts[5]} 詞，Box 1 至 4 共 ${
                boxDistribution.counts[1] +
                boxDistribution.counts[2] +
                boxDistribution.counts[3] +
                boxDistribution.counts[4]
              } 詞，Box 0 ${boxDistribution.counts[0]} 詞，未學 ${boxDistribution.unseen} 詞`}
            >
              {BOX_TIERS.map((tier) => {
                const count = boxDistribution.counts[tier.box];
                if (count <= 0) return null;
                return (
                  <div
                    key={tier.box}
                    className={`h-full ${tier.barCls}`}
                    style={{ width: `${(count / VOCAB_LIST.length) * 100}%` }}
                  />
                );
              })}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-secondary tabular-nums-data">
              {BOX_TIERS.map((tier) => (
                <span key={tier.box} className="inline-flex items-center gap-1.5">
                  <span className={`size-2.5 rounded-full ${tier.barCls}`} aria-hidden="true" />
                  <span>
                    {tier.label} {boxDistribution.counts[tier.box]}
                  </span>
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-2.5 rounded-full bg-paper-recessed border border-hairline-default"
                  aria-hidden="true"
                />
                <span>未學 {boxDistribution.unseen}</span>
              </span>
            </div>
          </div>
        </Card>

        {/* Layer 3: Production KPI */}
        <Card as="section" elevation="raised" padding="md" className="@container/prod min-w-0 flex flex-col">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="type-section flex flex-wrap items-baseline gap-2">
                <span>主動產出</span>
                <span className="text-xs font-medium text-ink-tertiary">Production</span>
              </h2>
              <p className="mt-0.5 text-sm text-ink-secondary">
                每週活用 5 個同主題高階詞，將被動識字轉為寫作得分。
              </p>
            </div>
          </div>

          <div className="mt-4 flex-1 grid grid-cols-2 divide-x divide-hairline-subtle border-y border-hairline-subtle lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
            <div className="py-3 pr-3 lg:pr-0">
              <p className="type-label truncate text-ink-tertiary">本週目標詞活用數</p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="type-kpi">{kpi.weeklyUsedWordsCount}</span>
                <span className="text-sm text-ink-tertiary tabular-nums-data">
                  / {kpi.weeklyUsedWordsGoal} 詞
                </span>
              </div>
              <ProgressBar
                value={kpi.weeklyUsedWordsCount}
                max={kpi.weeklyUsedWordsGoal}
                label="本週目標進度"
                size="sm"
                tone={kpi.weeklyUsedWordsCount >= kpi.weeklyUsedWordsGoal ? 'ok' : 'pine'}
                className="mt-2.5"
              />
            </div>

            <div className="py-3 pl-3 lg:pl-0">
              <p className="type-label truncate text-ink-tertiary">全年累計活用目標詞</p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="type-kpi">{numberFormatter.format(kpi.yearlyUsedWordsCount)}</span>
                <span className="text-sm text-ink-tertiary tabular-nums-data">
                  / {numberFormatter.format(kpi.yearlyUsedWordsGoal)} 詞
                </span>
              </div>
              <ProgressBar
                value={kpi.yearlyUsedWordsCount}
                max={kpi.yearlyUsedWordsGoal}
                label="全年 250 詞活用目標"
                size="sm"
                className="mt-2.5"
              />
              <p className="mt-2 type-caption tabular-nums-data">
                已保存 {state.writings.length} 篇週日產出
                {currentYear < 2027 && kpi.usedWords2027Count > 0
                  ? ` · 2027 活用 ${kpi.usedWords2027Count} 詞`
                  : ''}
              </p>
            </div>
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
                前往週日產出區
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Quarterly Baseline Check-in Ledger */}
      <Card as="section" elevation="raised" padding="md">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="type-section">每季 Baseline 檢視記錄（2026-12 → 2027-Q4）</h2>
            <p className="mt-0.5 text-sm text-ink-secondary">
              記錄 TestYourVocab 估計詞量、每 300 字生字率及模擬考 L / R / W / S 分數（自動按官方規則四捨五入至 0.5 級）。
            </p>
          </div>
          <Badge tone="pine" size="sm">
            目標 Overall ≥ 8.0
          </Badge>
        </div>

        <div className="mt-4 divide-y divide-hairline-subtle border-t border-hairline-subtle">
          {QUARTERS.map((q) => {
            const record = state.checkins[q.id];
            const hasContent = hasCheckinContent(record);
            const isEditing = editingQuarter === q.id;
            const overall = calculateIeltsOverall(
              record?.listening,
              record?.reading,
              record?.writing,
              record?.speaking,
            );
            const isBand8 = overall !== null && overall >= 8.0;

            return (
              <div key={q.id} className="py-3.5 scroll-mt-16">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-medium text-ink-primary tabular-nums-data">
                        {q.label}
                      </span>
                      <span className="type-caption">{q.targetHint}</span>
                      {overall !== null && (
                        <Badge tone={isBand8 ? 'ok' : 'pine'} size="sm">
                          {isBand8
                            ? `Overall ${overall.toFixed(1)} · 達標 8.0`
                            : `Overall ${overall.toFixed(1)}`}
                        </Badge>
                      )}
                      {savedQuarterNotice === q.id && !isEditing && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-status-ok-text">
                          <Check className="size-3.5" aria-hidden="true" />
                          已儲存
                        </span>
                      )}
                    </div>

                    {hasContent && record ? (
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-secondary tabular-nums-data">
                        <span>
                          詞量估計：
                          {record.vocabEstimate !== undefined
                            ? `${numberFormatter.format(record.vocabEstimate)}`
                            : '—'}
                        </span>
                        <span>
                          每 300 字生字：
                          {record.unknownPer300 !== undefined
                            ? `${record.unknownPer300} 詞`
                            : '—'}
                        </span>
                        <span>
                          L {formatBand(record.listening)} · R {formatBand(record.reading)} · W{' '}
                          {formatBand(record.writing)} · S {formatBand(record.speaking)}
                        </span>
                      </div>
                    ) : (
                      <p className="mt-1 text-sm text-ink-tertiary">尚未記錄此季度測試結果</p>
                    )}

                    {hasContent && record?.notes && !isEditing && (
                      <p className="mt-1.5 type-body text-ink-secondary line-clamp-2">
                        筆記：{record.notes}
                      </p>
                    )}
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Edit3 className="size-3.5" />}
                    onClick={() =>
                      isEditing ? setEditingQuarter(null) : openEditorForQuarter(q.id)
                    }
                    aria-expanded={isEditing}
                  >
                    {isEditing ? '收起' : hasContent ? '編輯' : '記錄'}
                  </Button>
                </div>

                {isEditing && (
                  <form
                    noValidate
                    onSubmit={(e) => handleSaveCheckin(e, q.id)}
                    className="mt-3 border-t border-hairline-subtle pt-4 space-y-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`vocab-est-${q.id}`}
                          className="block type-label mb-1"
                        >
                          TestYourVocab 詞量估計
                        </label>
                        <input
                          id={`vocab-est-${q.id}`}
                          name="vocabEstimate"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          placeholder="例如 7500…"
                          value={draft.vocabEstimate}
                          onChange={(e) =>
                            setDraft((prev) => ({ ...prev, vocabEstimate: e.target.value }))
                          }
                          className="w-full min-h-11 rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-default px-3 py-2 text-base text-ink-primary tabular-nums-data"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`unknown-300-${q.id}`}
                          className="block type-label mb-1"
                        >
                          每 300 字生字數（閱讀抽檢）
                        </label>
                        <input
                          id={`unknown-300-${q.id}`}
                          name="unknownPer300"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={300}
                          placeholder="例如 8…"
                          value={draft.unknownPer300}
                          onChange={(e) =>
                            setDraft((prev) => ({ ...prev, unknownPer300: e.target.value }))
                          }
                          className="w-full min-h-11 rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-default px-3 py-2 text-base text-ink-primary tabular-nums-data"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 mt-1 mb-2.5">
                        <span className="type-label">模擬 / 實戰分項成績（0.5 級距）</span>
                        {draftOverall !== null ? (
                          <Badge tone={draftOverall >= 8.0 ? 'ok' : 'pine'} size="sm">
                            預算 Overall：{draftOverall.toFixed(1)}
                            {draftOverall >= 8.0 ? '（達標 8.0）' : ''}
                          </Badge>
                        ) : (
                          filledSkillsCount > 0 && (
                            <span className="text-xs text-ink-tertiary">
                              填齊聽說讀寫 4 科自動計算 IELTS Overall
                            </span>
                          )
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {(
                          [
                            ['listening', 'Listening'],
                            ['reading', 'Reading'],
                            ['writing', 'Writing'],
                            ['speaking', 'Speaking'],
                          ] as const
                        ).map(([field, label]) => (
                          <div key={field}>
                            <label
                              htmlFor={`${field}-${q.id}`}
                              className="block text-xs font-medium text-ink-secondary mb-1"
                            >
                              {label}
                            </label>
                            <input
                              id={`${field}-${q.id}`}
                              name={field}
                              type="number"
                              inputMode="decimal"
                              min={0}
                              max={9}
                              step={0.5}
                              placeholder="7.5"
                              value={draft[field]}
                              onChange={(e) =>
                                setDraft((prev) => ({ ...prev, [field]: e.target.value }))
                              }
                              className="w-full min-h-11 rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-default px-3 py-2 text-base text-ink-primary tabular-nums-data"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor={`notes-${q.id}`} className="block type-label mb-1">
                        季度筆記與調整重點
                      </label>
                      <textarea
                        id={`notes-${q.id}`}
                        name="notes"
                        rows={2}
                        placeholder="記錄弱項題型、寫作常見錯誤或下季焦點…"
                        value={draft.notes}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, notes: e.target.value }))
                        }
                        className="w-full rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-default px-3 py-2 text-base text-ink-primary"
                      />
                    </div>

                    {checkinError && (
                      <p
                        role="alert"
                        className="rounded-[var(--radius-control)] bg-status-err-bg border border-status-err-border px-3 py-2 text-sm text-status-err-text"
                      >
                        {checkinError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        {hasContent && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleClearCheckin(q.id)}
                            className="text-status-err-text"
                          >
                            清除紀錄
                          </Button>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingQuarter(null);
                            setCheckinError(null);
                          }}
                        >
                          取消
                        </Button>
                        <Button type="submit" variant="primary" size="sm">
                          儲存季度紀錄
                        </Button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
