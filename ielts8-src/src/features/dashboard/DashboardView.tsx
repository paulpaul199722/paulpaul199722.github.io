import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Share2,
} from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { VOCAB_LIST } from '../../data/vocab';
import {
  buildWeakWordsDialoguePrompt,
  handoffToGemini,
  normalizeGeminiSkillName,
  parseGeminiFeedbackScores,
  selectWeakWordsForRadio,
  supportsMobileNativeShare,
  type ParsedGeminiScores,
} from '../../lib/geminiHandoff';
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
  WritingEntry,
} from '../../types/ielts';
import {
  Badge,
  Button,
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
  { id: '2027', label: '2027 全年' },
];

const QUARTERS: ReadonlyArray<{ id: QuarterId; label: string; targetHint: string }> = [
  { id: '2026-12', label: '2026-12', targetHint: 'Beta 基線' },
  { id: '2027-Q1', label: '2027 Q1', targetHint: '目標 200–250' },
  { id: '2027-Q2', label: '2027 Q2', targetHint: '中段鞏固' },
  { id: '2027-Q3', label: '2027 Q3', targetHint: '高階產出' },
  { id: '2027-Q4', label: '2027 Q4', targetHint: '衝刺 8.0' },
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
} {
  switch (status) {
    case 'optimal':
      return { tone: 'ok', label: '80–90% 黃金區' };
    case 'good':
      return { tone: 'ok', label: '90–95% 穩定' };
    case 'low':
      return { tone: 'warn', label: '<80% 建議減速' };
    case 'high':
      return { tone: 'info', label: '>95% 輕鬆' };
    case 'insufficient':
    default:
      return { tone: 'neutral', label: '樣本累積中' };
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
  { box: 5, label: 'Box 5 (21日+)', barCls: 'bg-box-bar-5' },
  { box: 4, label: 'Box 4 (14日)', barCls: 'bg-box-bar-4' },
  { box: 3, label: 'Box 3 (7日)', barCls: 'bg-box-bar-3' },
  { box: 2, label: 'Box 2 (3日)', barCls: 'bg-box-bar-2' },
  { box: 1, label: 'Box 1 (1日)', barCls: 'bg-box-bar-1' },
  { box: 0, label: 'Box 0', barCls: 'bg-box-bar-0' },
];

const TREND_DEFAULT_SVG_WIDTH = 520;
const TREND_PAD_LEFT = 40;
const TREND_PAD_RIGHT = 22;
const TREND_PAD_TOP = 22;
const TREND_PAD_BOTTOM = 30;
const TREND_GRID_BANDS = [5, 6, 7, 8, 9] as const;
const RADIO_HANDOFF_TITLE = 'IELTS8 本週弱詞英式電台獨白';
const RADIO_SHARE_TIMEOUT_MS = 3500;

const WRITING_CRITERIA_FIELDS: ReadonlyArray<{
  key: 'tr' | 'cc' | 'lr' | 'gra';
  label: string;
}> = [
  { key: 'tr', label: 'TR' },
  { key: 'cc', label: 'CC' },
  { key: 'lr', label: 'LR' },
  { key: 'gra', label: 'GRA' },
];

interface ScoredWritingEntry {
  entry: WritingEntry;
  scores: ParsedGeminiScores;
}

interface TrendChartPoint {
  id: string;
  date: string;
  shortDate: string;
  x: number;
  y: number;
  scores: ParsedGeminiScores;
}

interface WritingTrendChartModel {
  svgWidth: number;
  svgHeight: number;
  plotHeight: number;
  points: TrendChartPoint[];
  gridLines: Array<{ band: number; y: number; isTarget: boolean }>;
  visibleDateIndices: Set<number>;
  polylinePoints: string;
  minOverall: number;
  maxOverall: number;
}

interface RadioNotice {
  tone: 'ok' | 'warn' | 'neutral';
  text: string;
}

/**
 * Sorts scored writing entries chronologically by calendar `date` ascending,
 * breaking same-day ties by `createdAt` timestamp and entry `id`.
 */
function compareWritingChronological(a: WritingEntry, b: WritingEntry): number {
  const dateCmp = a.date.localeCompare(b.date);
  if (dateCmp !== 0) return dateCmp;

  const aCreatedMs = Date.parse(a.createdAt);
  const bCreatedMs = Date.parse(b.createdAt);
  if (
    Number.isFinite(aCreatedMs) &&
    Number.isFinite(bCreatedMs) &&
    aCreatedMs !== bCreatedMs
  ) {
    return aCreatedMs - bCreatedMs;
  }

  const createdStrCmp = a.createdAt.localeCompare(b.createdAt);
  if (createdStrCmp !== 0) return createdStrCmp;
  return a.id.localeCompare(b.id);
}

function formatShortChartDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (match) return `${match[2]}/${match[3]}`;
  return dateStr.slice(0, 10);
}

function formatBandDelta(delta: number): string {
  const rounded = Math.round(delta * 10) / 10;
  if (rounded > 0) return `+${rounded.toFixed(1)}`;
  if (rounded < 0) return rounded.toFixed(1);
  return '±0.0';
}

/**
 * Builds finite architectural SVG coordinates at 1:1 CSS pixel scale for the
 * container width so axis typography stays crisp (>= 12px on 390px mobile and
 * desktop alike), hairline gridlines span 5.0–9.0, and X-axis dates never overlap.
 */
function buildWritingTrendChartModel(
  scoredWritings: readonly ScoredWritingEntry[],
  rawSvgWidth = TREND_DEFAULT_SVG_WIDTH,
): WritingTrendChartModel {
  const svgWidth =
    Number.isFinite(rawSvgWidth) && rawSvgWidth >= 220
      ? Math.round(Math.min(1000, rawSvgWidth))
      : TREND_DEFAULT_SVG_WIDTH;
  const svgHeight = svgWidth < 460 ? 184 : 200;
  const plotWidth = Math.max(120, svgWidth - TREND_PAD_LEFT - TREND_PAD_RIGHT);
  const plotHeight = svgHeight - TREND_PAD_TOP - TREND_PAD_BOTTOM;
  const minLabelGapX = svgWidth < 460 ? 78 : 92;

  const overalls = scoredWritings.map((item) => item.scores.overall);
  const minOverall = overalls.length > 0 ? Math.min(...overalls) : 5;
  const maxOverall = overalls.length > 0 ? Math.max(...overalls) : 9;
  const yMin = minOverall < 5 ? Math.max(0, Math.floor(minOverall)) : 5;
  const yMax = 9;
  const ySpan = yMax - yMin || 1;

  const yForBand = (band: number): number => {
    const clamped = Math.min(yMax, Math.max(yMin, band));
    const ratio = (yMax - clamped) / ySpan;
    return Number((TREND_PAD_TOP + ratio * plotHeight).toFixed(2));
  };

  const count = scoredWritings.length;
  const points: TrendChartPoint[] = scoredWritings.map((item, idx) => {
    const rawX =
      count === 1
        ? TREND_PAD_LEFT + plotWidth / 2
        : TREND_PAD_LEFT + (idx / (count - 1)) * plotWidth;
    return {
      id: item.entry.id,
      date: item.entry.date,
      shortDate: formatShortChartDate(item.entry.date),
      x: Number(rawX.toFixed(2)),
      y: yForBand(item.scores.overall),
      scores: item.scores,
    };
  });

  const gridLines = TREND_GRID_BANDS.map((band) => ({
    band,
    y: yForBand(band),
    isTarget: band === 8,
  }));

  const visibleDateIndices = new Set<number>();
  if (points.length === 1) {
    visibleDateIndices.add(0);
  } else if (points.length >= 2) {
    visibleDateIndices.add(0);
    let lastShownX = points[0].x;
    const endIdx = points.length - 1;
    const endX = points[endIdx].x;

    for (let i = 1; i < endIdx; i += 1) {
      const currX = points[i].x;
      if (
        currX - lastShownX >= minLabelGapX &&
        endX - currX >= minLabelGapX
      ) {
        visibleDateIndices.add(i);
        lastShownX = currX;
      }
    }
    visibleDateIndices.add(endIdx);
  }

  const polylinePoints =
    points.length >= 2 ? points.map((pt) => `${pt.x},${pt.y}`).join(' ') : '';

  return {
    svgWidth,
    svgHeight,
    plotHeight,
    points,
    gridLines,
    visibleDateIndices,
    polylinePoints,
    minOverall,
    maxOverall,
  };
}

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
  const [confirmClearQuarter, setConfirmClearQuarter] = useState<QuarterId | null>(null);
  const [draft, setDraft] = useState<CheckinDraft>(() => toDraft());
  const [checkinError, setCheckinError] = useState<string | null>(null);
  const [savedQuarterNotice, setSavedQuarterNotice] = useState<QuarterId | null>(null);

  const heatmapScrollRef = useRef<HTMLDivElement | null>(null);
  const [heatmapCanScrollRight, setHeatmapCanScrollRight] = useState(false);
  const cellRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const trendChartWrapRef = useRef<HTMLDivElement | null>(null);
  const [trendSvgWidth, setTrendSvgWidth] = useState(TREND_DEFAULT_SVG_WIDTH);
  const [selectedWritingId, setSelectedWritingId] = useState<string | null>(null);
  const trendChartTitleId = useId();

  const [radioNotice, setRadioNotice] = useState<RadioNotice | null>(null);
  const [radioAction, setRadioAction] = useState<'copy' | 'share' | null>(null);
  const [radioCopied, setRadioCopied] = useState(false);
  const radioAttemptRef = useRef(0);
  const radioCopyTimerRef = useRef<number | null>(null);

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

  const updateHeatmapScrollFade = useCallback(() => {
    const container = heatmapScrollRef.current;
    if (!container) return;
    const remainingRight =
      container.scrollWidth - container.clientWidth - container.scrollLeft;
    setHeatmapCanScrollRight(remainingRight > 4);
  }, []);

  useEffect(() => {
    return () => {
      if (radioCopyTimerRef.current !== null) {
        window.clearTimeout(radioCopyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const container = heatmapScrollRef.current;
    if (!container) return;
    if (heatmapView !== '2027') {
      container.scrollLeft = 0;
      updateHeatmapScrollFade();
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

  const openEditorForQuarter = (quarter: QuarterId) => {
    setEditingQuarter(quarter);
    setConfirmClearQuarter(null);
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
    setConfirmClearQuarter(null);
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
      setCheckinError('詞量請填 0 以上整數。');
      return;
    }
    if (!unknownRes.valid) {
      setCheckinError('生字數請填 0 至 300 整數。');
      return;
    }
    if (!lRes.valid || !rRes.valid || !wRes.valid || !sRes.valid) {
      setCheckinError('分數需介乎 0.0 至 9.0（0.5 一級）。');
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
    setConfirmClearQuarter(null);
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

  const scoredWritings = useMemo<ScoredWritingEntry[]>(() => {
    const parsed: ScoredWritingEntry[] = [];
    for (const entry of state.writings) {
      if (!entry.aiFeedback?.trim()) continue;
      const scores = parseGeminiFeedbackScores(entry.aiFeedback);
      if (!scores || !Number.isFinite(scores.overall)) continue;
      parsed.push({ entry, scores });
    }
    parsed.sort((a, b) => compareWritingChronological(a.entry, b.entry));
    return parsed;
  }, [state.writings]);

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

  const latestScored =
    scoredWritings.length > 0 ? scoredWritings[scoredWritings.length - 1] : null;
  const selectedScoredIndex = useMemo(() => {
    if (scoredWritings.length === 0) return -1;
    if (selectedWritingId) {
      const matchIdx = scoredWritings.findIndex((item) => item.entry.id === selectedWritingId);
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
      ? Math.round((inspectedScored.scores.overall - inspectedPreviousScored.scores.overall) * 10) /
        10
      : null;

  const trendChartAriaLabel = useMemo(() => {
    if (!latestScored) return '寫作 Band 趨勢圖';
    if (scoredWritings.length === 1) {
      return `寫作 Band 趨勢圖：共 1 篇評分，${latestScored.entry.date} Overall ${latestScored.scores.overall.toFixed(1)}`;
    }
    const first = scoredWritings[0];
    return `寫作 Band 趨勢圖：共 ${scoredWritings.length} 篇評分，由 ${first.entry.date} Band ${first.scores.overall.toFixed(1)} 至 ${latestScored.entry.date} Band ${latestScored.scores.overall.toFixed(1)}`;
  }, [latestScored, scoredWritings]);

  const radioSelection = useMemo(
    () => selectWeakWordsForRadio(state.progress, VOCAB_LIST),
    [state.progress],
  );

  const resolvedSkillName = normalizeGeminiSkillName(state.settings.geminiSkillName);
  const canShowNativeShare = supportsMobileNativeShare();

  const handleRadioHandoff = useCallback(
    async (preferShare: boolean) => {
      const requestedAction: 'copy' | 'share' = preferShare ? 'share' : 'copy';
      if (radioAction === requestedAction) return;

      const attemptId = ++radioAttemptRef.current;
      setRadioAction(requestedAction);
      try {
        const prompt = buildWeakWordsDialoguePrompt({
          skillName: resolvedSkillName,
          words: radioSelection.words,
          progress: state.progress,
        });
        const result = await handoffToGemini(prompt, {
          title: RADIO_HANDOFF_TITLE,
          preferShare,
          ...(preferShare ? { shareTimeoutMs: RADIO_SHARE_TIMEOUT_MS } : {}),
        });

        if (attemptId !== radioAttemptRef.current) return;

        if (result.shared) {
          setRadioNotice({
            tone: 'ok',
            text: '已開啟分享選單，可將電台獨白 Prompt 傳送至 Gemini 朗讀。',
          });
        } else if (result.copied && result.opened) {
          setRadioCopied(true);
          if (radioCopyTimerRef.current !== null) {
            window.clearTimeout(radioCopyTimerRef.current);
          }
          radioCopyTimerRef.current = window.setTimeout(() => {
            setRadioCopied(false);
            radioCopyTimerRef.current = null;
          }, 2500);
          setRadioNotice({
            tone: 'ok',
            text: '已複製電台獨白 Prompt 並開啟 Gemini，貼上執行後即可點選「朗讀」。',
          });
        } else if (result.copied) {
          setRadioCopied(true);
          if (radioCopyTimerRef.current !== null) {
            window.clearTimeout(radioCopyTimerRef.current);
          }
          radioCopyTimerRef.current = window.setTimeout(() => {
            setRadioCopied(false);
            radioCopyTimerRef.current = null;
          }, 2500);
          setRadioNotice({
            tone: 'ok',
            text: '已複製電台獨白 Prompt，請前往 Gemini 貼上並點選「朗讀」。',
          });
        } else if (result.timedOut) {
          setRadioNotice({
            tone: 'neutral',
            text: '系統分享視窗未回應，請改按「複製電台獨白 Prompt 去 Gemini」。',
          });
        } else if (preferShare) {
          setRadioNotice({
            tone: 'neutral',
            text: '已取消分享，可改按「複製電台獨白 Prompt 去 Gemini」。',
          });
        } else {
          setRadioNotice({
            tone: 'warn',
            text: '未能自動複製 Prompt，請確認瀏覽器剪貼簿權限後再試。',
          });
        }
      } finally {
        if (attemptId === radioAttemptRef.current) {
          setRadioAction(null);
        }
      }
    },
    [radioAction, radioSelection.words, resolvedSkillName, state.progress],
  );

  return (
    <div className="max-w-5xl space-y-9">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="type-title">儀表板</h1>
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

      {/* Hero Architectural Typographic KPI Strip (1px hairlines, zero helper clutter) */}
      <section
        aria-label="核心學習指標總覽"
        className="grid grid-cols-2 border-t border-hairline-strong md:grid-cols-4"
      >
        <div className="min-w-0 border-b border-r border-hairline-default py-4 pr-3 md:border-b-0 md:pr-5">
          <p className="type-label truncate text-ink-tertiary">連續</p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
            <span translate="no" className="type-display-num text-ink-primary">
              {numberFormatter.format(kpi.currentStreak)}
            </span>
            <span className="text-sm text-ink-tertiary">日</span>
          </div>
        </div>

        <div className="min-w-0 border-b border-hairline-default py-4 pl-3 md:border-b-0 md:border-r md:px-5">
          <p className="type-label truncate text-ink-tertiary">熟字</p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
            <span translate="no" className="type-display-num text-ink-primary">
              {numberFormatter.format(kpi.matureCount)}
            </span>
            <span className="font-ipa text-sm text-ink-tertiary tabular-nums-data">
              / {numberFormatter.format(kpi.totalVocabCount)}
            </span>
          </div>
        </div>

        <div className="min-w-0 border-r border-hairline-default py-4 pr-3 md:px-5">
          <p className="type-label truncate text-ink-tertiary">活躍</p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
            <span translate="no" className="type-display-num text-ink-primary">
              {numberFormatter.format(kpi.checkedInDaysTotal)}
            </span>
            <span className="text-sm text-ink-tertiary">日</span>
          </div>
        </div>

        <div className="min-w-0 py-4 pl-3 md:pl-5">
          <p className="type-label truncate text-ink-tertiary">Band</p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
            {latestEstimatedBand ? (
              <span translate="no" className="type-display-num text-ink-primary">
                {formatBand(latestEstimatedBand.score)}
              </span>
            ) : (
              <span className="font-sans text-3xl font-light leading-none text-ink-muted">
                —
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Layer 1: Execution KPI & 365-Day Heatmap */}
      <section className="arch-section @container/exec min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="type-section flex flex-wrap items-baseline gap-2">
            <span>執行紀錄</span>
            <span className="font-ipa text-xs font-medium text-ink-tertiary">Execution</span>
          </h2>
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

        {/* Hairline-divided 2-col KPI row (no duplicate 目前連續 so Heatmap rises into mobile first screen) */}
        <div className="mt-4 grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] border-y border-hairline-default">
          <div className="min-w-0 border-r border-hairline-default py-3.5 pr-3 sm:py-4 sm:pr-5">
            <p className="type-label truncate text-ink-tertiary">
              {heatmapView === '2026-12' ? 'Beta 打卡' : '2027 目標'}
            </p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
              <span translate="no" className="type-display-num text-ink-primary">
                {numberFormatter.format(
                  heatmapView === '2026-12' ? kpi.checkedInDays2026Beta : kpi.checkedInDays2027,
                )}
              </span>
              <span className="font-sans text-sm text-ink-tertiary tabular-nums-data">
                / {numberFormatter.format(heatmapView === '2026-12' ? BETA_DEC_DAYS : kpi.year2027Goal)} 日
              </span>
            </div>
            <ProgressBar
              value={heatmapView === '2026-12' ? kpi.checkedInDays2026Beta : kpi.checkedInDays2027}
              max={heatmapView === '2026-12' ? BETA_DEC_DAYS : kpi.year2027Goal}
              size="sm"
              className="mt-2.5"
            />
            <p className="mt-2 font-sans type-caption tabular-nums-data break-words">
              10分 {heatmapGrid.daily10Days} · 2分 {heatmapGrid.floor2Days}
            </p>
          </div>

          <div className="min-w-0 py-3.5 pl-3 sm:py-4 sm:pl-5">
            <p className="type-label truncate text-ink-tertiary">最長連續</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
              <span translate="no" className="type-display-num text-ink-primary">
                {numberFormatter.format(kpi.longestStreak)}
              </span>
              <span className="text-sm text-ink-tertiary">日</span>
            </div>
          </div>
        </div>

        {/* 365-Day Architectural Heatmap Sheet */}
        <div className="mt-4 sm:mt-5 min-w-0 max-w-full bg-paper-surface border border-hairline-default rounded-none p-4 sm:p-5">
          <div className="relative">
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
                      className="font-sans type-caption tabular-nums-data whitespace-nowrap leading-none text-ink-tertiary overflow-visible"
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
                              'size-[14px] rounded-[1px] cursor-pointer transition-transform duration-100 motion-reduce:transition-none',
                              'border border-hairline-subtle',
                              levelColor,
                              cell.isFuture && cell.level === 0 ? 'opacity-70' : '',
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
            {heatmapCanScrollRight && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[var(--paper-surface)] to-transparent"
              />
            )}
          </div>

          {/* Legend & Selected-Day Inspector Hairline Bar with >=44px Day Stepper */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-hairline-default pt-3.5">
            <div className="flex flex-wrap items-center gap-3.5 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-3 rounded-[1px] bg-[var(--heatmap-empty)] border border-hairline-subtle"
                  aria-hidden="true"
                />
                <span>未打卡</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-3 rounded-[1px] bg-[var(--heatmap-floor2)] border border-hairline-subtle"
                  aria-hidden="true"
                />
                <span>2 分鐘</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-3 rounded-[1px] bg-[var(--heatmap-daily10)] border border-hairline-subtle"
                  aria-hidden="true"
                />
                <span>10 分鐘</span>
              </span>
            </div>

            {activeDetailCell && (
              <div className="flex max-w-full min-w-0 items-center gap-1.5">
                <button
                  type="button"
                  aria-label="上一日"
                  disabled={activeDayIndex <= 0}
                  onClick={() => handleStepDay(-1)}
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[2px] border border-hairline-default bg-paper-canvas text-ink-secondary hover:border-hairline-strong hover:text-ink-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ui-pressable"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
                <div
                  aria-live="polite"
                  className="flex min-h-11 max-w-full min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1 border-l-2 border-ink-primary border-y border-r border-hairline-default bg-paper-canvas px-3 py-1.5 text-sm rounded-none"
                >
                  <span className="font-ipa font-medium text-ink-primary tabular-nums-data">
                    {activeDetailCell.date}
                  </span>
                  {activeDetailCell.log ? (
                    <>
                      <Badge tone={activeDetailCell.log.mode === 'daily10' ? 'ok' : 'pine'}>
                        {activeDetailCell.log.mode === 'daily10' ? '10 分鐘' : '2 分鐘'}
                      </Badge>
                      <span className="font-sans text-ink-secondary tabular-nums-data">
                        {activeDetailCell.log.cardsReviewed} 詞
                      </span>
                      <span className="font-sans text-ink-tertiary tabular-nums-data">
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
                      {activeDetailCell.isFuture ? '未到日期' : '未打卡'}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="下一日"
                  disabled={
                    activeDayIndex < 0 || activeDayIndex >= heatmapGrid.days.length - 1
                  }
                  onClick={() => handleStepDay(1)}
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[2px] border border-hairline-default bg-paper-canvas text-ink-secondary hover:border-hairline-strong hover:text-ink-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ui-pressable"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Layer 2: Retention KPI + Layer 3: Production KPI */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        {/* Layer 2 */}
        <section className="arch-section @container/ret min-w-0 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="type-section flex flex-wrap items-baseline gap-2">
              <span>留存掌握</span>
              <span className="font-ipa text-xs font-medium text-ink-tertiary">Retention</span>
            </h2>
            <Badge tone={accuracyMeta.tone} size="md">
              {accuracyMeta.label}
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-2 border-y border-hairline-default @md/ret:grid-cols-3">
            <div className="col-span-2 min-w-0 border-b border-hairline-default py-4 @md/ret:col-span-1 @md/ret:border-b-0 @md/ret:border-r @md/ret:pr-5">
              <p className="type-label truncate text-ink-tertiary">Box 5 熟字</p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                <span translate="no" className="type-display-num text-ink-primary">
                  {numberFormatter.format(kpi.matureCount)}
                </span>
                <span className="font-sans text-sm text-ink-tertiary tabular-nums-data">
                  / {numberFormatter.format(kpi.totalVocabCount)}
                </span>
              </div>
              <div className="mt-3 space-y-2.5">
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
                  max={VOCAB_LIST.length}
                  label="詞庫 300"
                  showPercent
                  size="sm"
                  tone={kpi.matureCount >= VOCAB_LIST.length ? 'ok' : 'pine'}
                />
              </div>
            </div>

            <div className="min-w-0 border-r border-hairline-default py-4 pr-3 @md/ret:px-5">
              <p className="type-label truncate text-ink-tertiary">7 日正確率</p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                {kpi.rolling7dAccuracyPercent !== null ? (
                  <span translate="no" className="type-display-num text-ink-primary">
                    {kpi.rolling7dAccuracyPercent}%
                  </span>
                ) : (
                  <span className="font-sans text-3xl font-light leading-none text-ink-muted">
                    —
                  </span>
                )}
              </div>
              <p className="mt-2 font-sans type-caption tabular-nums-data break-words">
                {kpi.rolling7dCorrect} / {kpi.rolling7dAttempts}
              </p>
            </div>

            <div className="min-w-0 py-4 pl-3 @md/ret:pl-5">
              <p className="type-label truncate text-ink-tertiary">學習中</p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                <span translate="no" className="type-display-num text-ink-primary">
                  {numberFormatter.format(kpi.learningCount)}
                </span>
              </div>
              <p className="mt-2 font-sans type-caption tabular-nums-data break-words">
                Box 0: {kpi.requeuedCount} · 未學: {kpi.unseenCount}
              </p>
            </div>
          </div>

          {/* Crisp Leitner Box 0-5 Distribution Bar */}
          <div className="mt-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="type-label">Box 0–5 分佈</span>
              <span className="font-sans type-caption tabular-nums-data">
                {VOCAB_LIST.length - boxDistribution.unseen} / {VOCAB_LIST.length}
              </span>
            </div>
            <div
              className="flex h-2 w-full gap-px overflow-hidden rounded-none bg-paper-recessed border border-hairline-subtle"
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
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-secondary tabular-nums-data">
              {BOX_TIERS.map((tier) => (
                <span key={tier.box} className="inline-flex items-center gap-1.5">
                  <span className={`size-2 rounded-none ${tier.barCls}`} aria-hidden="true" />
                  <span>
                    {tier.label} {boxDistribution.counts[tier.box]}
                  </span>
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-2 rounded-none bg-paper-recessed border border-hairline-default"
                  aria-hidden="true"
                />
                <span>未學 {boxDistribution.unseen}</span>
              </span>
            </div>
          </div>
        </section>

        {/* Layer 3: Production KPI */}
        <section className="arch-section @container/prod min-w-0 flex flex-col">
          <div className="flex items-start justify-between gap-2">
            <h2 className="type-section flex flex-wrap items-baseline gap-2">
              <span>主動產出</span>
              <span className="font-ipa text-xs font-medium text-ink-tertiary">Production</span>
            </h2>
          </div>

          <div className="mt-4 flex-1 grid grid-cols-2 divide-x divide-hairline-default border-y border-hairline-default lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
            <div className="min-w-0 py-4 pr-3 lg:pr-0">
              <p className="type-label truncate text-ink-tertiary">本週活用</p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                <span translate="no" className="type-display-num text-ink-primary">
                  {kpi.weeklyUsedWordsCount}
                </span>
                <span className="font-sans text-sm text-ink-tertiary tabular-nums-data">
                  / {kpi.weeklyUsedWordsGoal} 詞
                </span>
              </div>
              <ProgressBar
                value={kpi.weeklyUsedWordsCount}
                max={kpi.weeklyUsedWordsGoal}
                size="sm"
                tone={kpi.weeklyUsedWordsCount >= kpi.weeklyUsedWordsGoal ? 'ok' : 'pine'}
                className="mt-3"
              />
            </div>

            <div className="min-w-0 py-4 pl-3 lg:pl-0">
              <p className="type-label truncate text-ink-tertiary">全年累計</p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                <span translate="no" className="type-display-num text-ink-primary">
                  {numberFormatter.format(kpi.yearlyUsedWordsCount)}
                </span>
                <span className="font-sans text-sm text-ink-tertiary tabular-nums-data">
                  / {numberFormatter.format(kpi.yearlyUsedWordsGoal)} 詞
                </span>
              </div>
              <ProgressBar
                value={kpi.yearlyUsedWordsCount}
                max={kpi.yearlyUsedWordsGoal}
                size="sm"
                className="mt-3"
              />
              <p className="mt-2 font-sans type-caption tabular-nums-data break-words">
                {state.writings.length} 篇
                {currentYear < 2027 && kpi.usedWords2027Count > 0
                  ? ` · 2027 ${kpi.usedWords2027Count} 詞`
                  : ''}
              </p>
            </div>
          </div>

          {onNavigateTab && (
            <div className="mt-5">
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
        </section>
      </div>

      {/* Writing Band Trend (Architectural Hairline SVG) */}
      <section className="arch-section min-w-0" aria-label="寫作 Band 趨勢">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="type-section flex flex-wrap items-baseline gap-2">
            <span>寫作 Band 趨勢</span>
            <span className="font-ipa text-xs font-medium text-ink-tertiary">Writing Trend</span>
          </h2>
          {scoredWritings.length > 0 && (
            <span className="font-ipa text-xs text-ink-tertiary tabular-nums-data">
              {scoredWritings.length} 篇已評分
            </span>
          )}
        </div>

        {!inspectedScored || !trendChart ? (
          <div className="mt-4 border border-hairline-default bg-paper-surface p-4 sm:p-5 rounded-none">
            <p className="type-body text-sm text-ink-secondary">
              尚無寫作評分紀錄。於「週日產出」貼上 Gemini 批改結果，或經由 Supabase MCP 寫入評分後，此處將自動繪製 Overall 與四項指標趨勢。
            </p>
            {state.writings.length > 0 && (
              <p className="mt-2 font-ipa text-xs text-ink-tertiary tabular-nums-data">
                目前已儲存 {state.writings.length} 篇產出草稿，待補上 Gemini 評分後即會納入趨勢。
              </p>
            )}
          </div>
        ) : (
          <div className="mt-4 min-w-0 max-w-full bg-paper-surface border border-hairline-default rounded-none p-4 sm:p-5">
            {/* Inspected / Latest Band & 4-Criterion Breakdown */}
            <div className="flex flex-col gap-4 border-b border-hairline-default pb-4 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="type-label text-ink-tertiary">
                    {isInspectingLatest ? '最新寫作 Overall' : '檢視寫作 Overall'} ·{' '}
                    <span className="font-ipa tabular-nums-data">{inspectedScored.entry.date}</span>
                  </p>
                  {!isInspectingLatest && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedWritingId(null)}
                    >
                      回到最新
                    </Button>
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span translate="no" className="type-display-num text-ink-primary">
                    {inspectedScored.scores.overall.toFixed(1)}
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
              </div>

              <div className="grid grid-cols-4 divide-x divide-hairline-default border-y border-hairline-default md:min-w-[18rem]">
                {WRITING_CRITERIA_FIELDS.map((item) => (
                  <div key={item.key} className="min-w-0 px-2.5 py-2 text-center sm:px-3.5 sm:text-left">
                    <span className="block font-ipa text-xs font-medium text-ink-tertiary">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block font-ipa text-base font-medium text-ink-primary tabular-nums-data">
                      {inspectedScored.scores[item.key].toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Responsive 1:1 Pixel-Scaled Architectural Hairline SVG Line Chart */}
            <div ref={trendChartWrapRef} className="mt-4 w-full min-w-0">
              <svg
                role="img"
                viewBox={`0 0 ${trendChart.svgWidth} ${trendChart.svgHeight}`}
                aria-label={trendChartAriaLabel}
                aria-labelledby={trendChartTitleId}
                className="block w-full h-auto"
              >
                <title id={trendChartTitleId}>{trendChartAriaLabel}</title>

                {/* Horizontal Band Gridlines (5.0–9.0, dashed 8.0 target) */}
                {trendChart.gridLines.map((line) => (
                  <g key={line.band}>
                    <line
                      x1={TREND_PAD_LEFT}
                      y1={line.y}
                      x2={trendChart.svgWidth - TREND_PAD_RIGHT}
                      y2={line.y}
                      stroke={line.isTarget ? 'var(--pine-ink)' : 'var(--hairline-default)'}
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
                      fill={line.isTarget ? 'var(--pine-ink)' : 'var(--ink-tertiary)'}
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

                {/* Single-Point Datum Guide or Multi-Point Architectural Polyline */}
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
                  <polyline
                    fill="none"
                    stroke="var(--ink-primary)"
                    strokeWidth={1.75}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={trendChart.polylinePoints}
                  />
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

                {/* Interactive Data Point Nodes with Large Touch/Keyboard Hit Targets */}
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
                      onClick={() => setSelectedWritingId(pt.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedWritingId(pt.id);
                        } else if (e.key === 'ArrowLeft' && idx > 0) {
                          e.preventDefault();
                          setSelectedWritingId(trendChart.points[idx - 1].id);
                        } else if (
                          e.key === 'ArrowRight' &&
                          idx < trendChart.points.length - 1
                        ) {
                          e.preventDefault();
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
                            cx={pt.x}
                            cy={pt.y}
                            r={8}
                            fill="none"
                            stroke="var(--pine-ink)"
                            strokeOpacity={0.45}
                            strokeWidth={1.25}
                          />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={4.25}
                            fill="var(--pine-ink)"
                            stroke="var(--paper-surface)"
                            strokeWidth={1.5}
                          />
                        </>
                      ) : (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={3.5}
                          fill="var(--paper-surface)"
                          stroke={isLatest ? 'var(--pine-ink)' : 'var(--ink-primary)'}
                          strokeWidth={1.5}
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Quiet Legend & Selected Top Fix */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-hairline-default pt-3 text-xs text-ink-tertiary">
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
                  區間 {trendChart.minOverall.toFixed(1)}–{trendChart.maxOverall.toFixed(1)}
                </span>
              )}
            </div>

            {inspectedScored.scores.topFix && (
              <div className="mt-3 border-t border-hairline-default pt-3">
                <p className="text-xs font-medium text-ink-tertiary">首要改進重點</p>
                <p className="mt-1 type-body text-sm text-ink-secondary break-words max-w-[68ch]">
                  {inspectedScored.scores.topFix}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Weekly Weak Words 3-Min BBC Solo British Radio Monologue */}
      <section className="arch-section min-w-0" aria-label="本週弱詞 3 分鐘英式電台獨白">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="type-section flex flex-wrap items-baseline gap-2">
            <span>本週弱詞 3 分鐘英式電台獨白（去 Gemini 朗讀）</span>
            <span className="font-ipa text-xs font-medium text-ink-tertiary">BBC Solo Radio</span>
          </h2>
          <span className="font-ipa text-xs text-ink-tertiary tabular-nums-data">
            /{resolvedSkillName}
          </span>
        </div>

        <p className="mt-2 type-body text-sm text-ink-secondary max-w-[68ch]">
          優先抽取 Box 0–2 與較易答錯的弱項詞彙，請 Gemini 以單一 BBC 英國電台主持口吻串連成約 3 分鐘獨白，直接語音朗讀通勤重聽。
        </p>

        <div className="mt-4 grid grid-cols-1 border-y border-hairline-default sm:grid-cols-2">
          <div className="min-w-0 border-b border-hairline-default py-4 sm:border-b-0 sm:border-r sm:pr-5">
            <p className="type-label text-ink-tertiary">待鞏固弱詞</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
              <span translate="no" className="type-display-num text-ink-primary">
                {numberFormatter.format(radioSelection.weakLearnedCount)}
              </span>
              <span className="text-sm text-ink-tertiary">詞</span>
            </div>
            <p className="mt-2 font-ipa text-xs text-ink-tertiary tabular-nums-data break-words">
              {radioSelection.usedStarterFallback
                ? `本次選取 ${radioSelection.words.length} 詞（含精選 Starter 補齊 10 詞）`
                : `本次選取 ${radioSelection.words.length} 詞 · 已學共 ${radioSelection.totalLearnedCount} 詞`}
            </p>
          </div>

          <div className="min-w-0 py-4 sm:pl-5">
            <p className="type-label text-ink-tertiary">獨白規格</p>
            <p className="mt-1.5 font-ipa text-base font-medium text-ink-primary tabular-nums-data">
              3 分鐘 · 單人英式電台主持
            </p>
            <p className="mt-2 font-sans text-xs text-ink-tertiary">
              純英文連續獨白（無雙人對話標籤），附香港繁體中文搭配速覽
            </p>
          </div>
        </div>

        <ul
          aria-label="本次電台獨白詞彙清單"
          className="mt-4 flex flex-wrap gap-2"
        >
          {radioSelection.items.map((item) => (
            <li
              key={item.entry.id}
              className="inline-flex max-w-full items-baseline gap-2 border border-hairline-default bg-paper-surface px-2.5 py-1.5 rounded-none text-sm"
            >
              <span lang="en" className="font-sans font-medium text-ink-primary break-words">
                {item.entry.word}
              </span>
              <span className="font-ipa text-xs text-ink-tertiary tabular-nums-data shrink-0">
                {item.progress ? `Box ${item.progress.box}` : 'Starter'}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="md"
            multiline
            loading={radioAction === 'copy'}
            disabled={radioSelection.words.length === 0}
            leftIcon={
              radioCopied ? <Check className="size-4" /> : <Copy className="size-4" />
            }
            onClick={() => void handleRadioHandoff(false)}
          >
            複製電台獨白 Prompt 去 Gemini
          </Button>
          {canShowNativeShare && (
            <Button
              variant="secondary"
              size="md"
              loading={radioAction === 'share'}
              disabled={radioAction === 'copy' || radioSelection.words.length === 0}
              leftIcon={<Share2 className="size-4" />}
              onClick={() => void handleRadioHandoff(true)}
            >
              分享 Prompt
            </Button>
          )}
        </div>

        {radioNotice && (
          <p
            role={radioNotice.tone === 'warn' ? 'alert' : 'status'}
            aria-live="polite"
            className={[
              'mt-3 rounded-none border px-3.5 py-2.5 text-sm',
              radioNotice.tone === 'ok'
                ? 'bg-status-ok-bg border-status-ok-border text-status-ok-text'
                : radioNotice.tone === 'warn'
                  ? 'bg-status-warn-bg border-status-warn-border text-status-warn-text'
                  : 'bg-paper-surface border-hairline-default text-ink-secondary',
            ].join(' ')}
          >
            {radioNotice.text}
          </p>
        )}
      </section>

      {/* Quarterly Baseline Check-in Ledger */}
      <section className="arch-section">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="type-section">每季檢視（2026-12 → 2027-Q4）</h2>
          <Badge tone="pine" size="sm">
            目標 ≥ 8.0
          </Badge>
        </div>

        <div className="mt-4 divide-y divide-hairline-default border-y border-hairline-default">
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
              <div key={q.id} className="py-4 scroll-mt-16">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-ipa text-base font-medium text-ink-primary tabular-nums-data">
                        {q.label}
                      </span>
                      <span className="type-caption">{q.targetHint}</span>
                      {overall !== null && (
                        <Badge tone={isBand8 ? 'ok' : 'pine'} size="sm">
                          {isBand8
                            ? `Overall ${overall.toFixed(1)} · 達標`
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
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-sans text-sm text-ink-secondary tabular-nums-data break-words">
                        <span>
                          詞量{' '}
                          {record.vocabEstimate !== undefined
                            ? `${numberFormatter.format(record.vocabEstimate)}`
                            : '—'}
                        </span>
                        <span>
                          生字{' '}
                          {record.unknownPer300 !== undefined
                            ? `${record.unknownPer300}/300`
                            : '—'}
                        </span>
                        <span>
                          L {formatBand(record.listening)} · R {formatBand(record.reading)} · W{' '}
                          {formatBand(record.writing)} · S {formatBand(record.speaking)}
                        </span>
                      </div>
                    ) : (
                      <p className="mt-1 text-sm text-ink-tertiary">未記錄</p>
                    )}

                    {hasContent && record?.notes && !isEditing && (
                      <p className="mt-1.5 type-body text-ink-secondary line-clamp-2">
                        {record.notes}
                      </p>
                    )}
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Edit3 className="size-3.5" />}
                    onClick={() => {
                      if (isEditing) {
                        setEditingQuarter(null);
                        setConfirmClearQuarter(null);
                      } else {
                        openEditorForQuarter(q.id);
                      }
                    }}
                    aria-expanded={isEditing}
                  >
                    {isEditing ? '收起' : hasContent ? '編輯' : '記錄'}
                  </Button>
                </div>

                {isEditing && (
                  <form
                    noValidate
                    onSubmit={(e) => handleSaveCheckin(e, q.id)}
                    className="mt-4 border-t border-hairline-default bg-paper-surface p-4 sm:p-5 space-y-4 rounded-none"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`vocab-est-${q.id}`}
                          className="block type-label mb-1"
                        >
                          詞量估計
                        </label>
                        <input
                          id={`vocab-est-${q.id}`}
                          name="vocabEstimate"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          placeholder="7500"
                          value={draft.vocabEstimate}
                          onChange={(e) =>
                            setDraft((prev) => ({ ...prev, vocabEstimate: e.target.value }))
                          }
                          className="w-full min-h-11 rounded-[2px] bg-paper-canvas border border-hairline-strong focus:border-ink-primary px-3 py-2 text-base text-ink-primary tabular-nums-data"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`unknown-300-${q.id}`}
                          className="block type-label mb-1"
                        >
                          生字數 / 300
                        </label>
                        <input
                          id={`unknown-300-${q.id}`}
                          name="unknownPer300"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={300}
                          placeholder="8"
                          value={draft.unknownPer300}
                          onChange={(e) =>
                            setDraft((prev) => ({ ...prev, unknownPer300: e.target.value }))
                          }
                          className="w-full min-h-11 rounded-[2px] bg-paper-canvas border border-hairline-strong focus:border-ink-primary px-3 py-2 text-base text-ink-primary tabular-nums-data"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 mt-1 mb-2.5">
                        <span className="type-label">分項成績（0.5 級距）</span>
                        {draftOverall !== null ? (
                          <Badge tone={draftOverall >= 8.0 ? 'ok' : 'pine'} size="sm">
                            Overall {draftOverall.toFixed(1)}
                            {draftOverall >= 8.0 ? ' · 達標' : ''}
                          </Badge>
                        ) : (
                          filledSkillsCount > 0 && (
                            <span className="text-xs text-ink-tertiary">
                              填齊 4 科自動計算 Overall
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
                              className="w-full min-h-11 rounded-[2px] bg-paper-canvas border border-hairline-strong focus:border-ink-primary px-3 py-2 text-base text-ink-primary font-ipa tabular-nums-data"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor={`notes-${q.id}`} className="block type-label mb-1">
                        筆記
                      </label>
                      <textarea
                        id={`notes-${q.id}`}
                        name="notes"
                        rows={2}
                        placeholder="弱項或下季重點…"
                        value={draft.notes}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, notes: e.target.value }))
                        }
                        className="w-full rounded-[2px] bg-paper-canvas border border-hairline-strong focus:border-ink-primary px-3 py-2 text-base text-ink-primary"
                      />
                    </div>

                    {checkinError && (
                      <p
                        role="alert"
                        className="rounded-[2px] bg-status-err-bg border border-status-err-border px-3 py-2 text-sm text-status-err-text"
                      >
                        {checkinError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        {hasContent && confirmClearQuarter !== q.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmClearQuarter(q.id)}
                            className="text-status-err-text"
                          >
                            清除
                          </Button>
                        )}
                        {hasContent && confirmClearQuarter === q.id && (
                          <div
                            role="alert"
                            className="flex flex-wrap items-center gap-2 rounded-[2px] border border-status-err-border bg-status-err-bg px-3 py-1.5"
                          >
                            <span className="text-xs font-medium text-status-err-text">
                              確定清除此季紀錄？
                            </span>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleClearCheckin(q.id)}
                            >
                              確認清除
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setConfirmClearQuarter(null)}
                            >
                              取消清除
                            </Button>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingQuarter(null);
                            setConfirmClearQuarter(null);
                            setCheckinError(null);
                          }}
                        >
                          取消
                        </Button>
                        <Button type="submit" variant="primary" size="sm">
                          儲存
                        </Button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
