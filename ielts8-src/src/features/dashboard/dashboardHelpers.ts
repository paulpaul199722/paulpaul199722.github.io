import type { ParsedGeminiScores } from '../../lib/geminiHandoff';
import type {
  AccuracyHealthStatus,
  HeatmapDayCell,
  HeatmapView,
} from '../../lib/srs';
import type {
  BoxLevel,
  QuarterId,
  QuarterlyCheckin,
  WritingEntry,
} from '../../types/ielts';
import type { BadgeTone } from '../../components/ui';

export type DashboardSectionFilter = 'all' | 'retention' | 'output' | 'checkins';

export const DASHBOARD_SECTION_TABS: ReadonlyArray<{
  id: DashboardSectionFilter;
  label: string;
}> = [
  { id: 'all', label: '總覽' },
  { id: 'retention', label: '進度' },
  { id: 'output', label: '寫作電台' },
  { id: 'checkins', label: '每季模考' },
];

export const HEATMAP_TABS: ReadonlyArray<{ id: HeatmapView; label: string }> = [
  { id: '2026-12', label: '2026-12 Beta' },
  { id: '2027', label: '2027 全年' },
];

export const QUARTERS: ReadonlyArray<{
  id: QuarterId;
  label: string;
  targetHint: string;
}> = [
  { id: '2026-12', label: '2026-12', targetHint: 'Beta 基線' },
  { id: '2027-Q1', label: '2027 Q1', targetHint: '目標 200–250' },
  { id: '2027-Q2', label: '2027 Q2', targetHint: '中段鞏固' },
  { id: '2027-Q3', label: '2027 Q3', targetHint: '高階產出' },
  { id: '2027-Q4', label: '2027 Q4', targetHint: '衝刺 8.0' },
];

export const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'] as const;

export const Q1_MATURE_TARGET = 250;
export const BETA_DEC_DAYS = 31;

export const BOX_TIERS: ReadonlyArray<{
  box: BoxLevel;
  title: string;
  intervalHint: string;
  label: string;
  barCls: string;
}> = [
  { box: 5, title: 'Box 5', intervalHint: '21日+', label: 'Box 5 (21日+)', barCls: 'bg-box-bar-5' },
  { box: 4, title: 'Box 4', intervalHint: '14日', label: 'Box 4 (14日)', barCls: 'bg-box-bar-4' },
  { box: 3, title: 'Box 3', intervalHint: '7日', label: 'Box 3 (7日)', barCls: 'bg-box-bar-3' },
  { box: 2, title: 'Box 2', intervalHint: '3日', label: 'Box 2 (3日)', barCls: 'bg-box-bar-2' },
  { box: 1, title: 'Box 1', intervalHint: '1日', label: 'Box 1 (1日)', barCls: 'bg-box-bar-1' },
  { box: 0, title: 'Box 0', intervalHint: '待重溫', label: 'Box 0', barCls: 'bg-box-bar-0' },
];

export const TREND_DEFAULT_SVG_WIDTH = 520;
export const TREND_PAD_LEFT = 40;
export const TREND_PAD_RIGHT = 22;
export const TREND_PAD_TOP = 22;
export const TREND_PAD_BOTTOM = 30;
export const TREND_GRID_BANDS = [5, 6, 7, 8, 9] as const;

export const RADIO_HANDOFF_TITLE = 'IELTS8 本週弱詞英式電台獨白';
export const RADIO_SHARE_TIMEOUT_MS = 3500;

export const WRITING_CRITERIA_FIELDS: ReadonlyArray<{
  key: 'tr' | 'cc' | 'lr' | 'gra';
  label: string;
}> = [
  { key: 'tr', label: 'TR' },
  { key: 'cc', label: 'CC' },
  { key: 'lr', label: 'LR' },
  { key: 'gra', label: 'GRA' },
];

export interface CheckinDraft {
  vocabEstimate: string;
  unknownPer300: string;
  listening: string;
  reading: string;
  writing: string;
  speaking: string;
  notes: string;
}

export interface ScoredWritingEntry {
  entry: WritingEntry;
  scores: ParsedGeminiScores;
}

export interface TrendChartPoint {
  id: string;
  date: string;
  shortDate: string;
  x: number;
  y: number;
  scores: ParsedGeminiScores;
}

export interface WritingTrendChartModel {
  svgWidth: number;
  svgHeight: number;
  plotHeight: number;
  points: TrendChartPoint[];
  gridLines: Array<{ band: number; y: number; isTarget: boolean }>;
  visibleDateIndices: Set<number>;
  polylinePoints: string;
  areaPolygonPoints: string;
  minOverall: number;
  maxOverall: number;
}

export interface RadioNotice {
  tone: 'ok' | 'warn' | 'neutral';
  text: string;
}

export function getAccuracyHealthMeta(status: AccuracyHealthStatus): {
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

export function calculateIeltsOverall(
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

export function parseOptionalBand(raw: string): { valid: boolean; value?: number } {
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

export function parseOptionalCount(
  raw: string,
  max?: number,
): { valid: boolean; value?: number } {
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

export function hasCheckinContent(checkin?: QuarterlyCheckin): boolean {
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

export function toDraft(checkin?: QuarterlyCheckin): CheckinDraft {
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

export function formatBand(score?: number | null): string {
  if (score === undefined || score === null || !Number.isFinite(score)) return '—';
  return score.toFixed(1);
}

export function getHeatmapCellAriaLabel(cell: HeatmapDayCell): string {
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

/**
 * Sorts scored writing entries chronologically by calendar `date` ascending,
 * breaking same-day ties by `createdAt` timestamp and entry `id`.
 */
export function compareWritingChronological(a: WritingEntry, b: WritingEntry): number {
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

export function formatShortChartDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (match) return `${match[2]}/${match[3]}`;
  return dateStr.slice(0, 10);
}

export function formatBandDelta(delta: number): string {
  const rounded = Math.round(delta * 10) / 10;
  if (rounded > 0) return `+${rounded.toFixed(1)}`;
  if (rounded < 0) return rounded.toFixed(1);
  return '±0.0';
}

/**
 * Builds finite SVG coordinates at 1:1 CSS pixel scale for the container width
 * so axis typography stays crisp (>= 12px on 375px mobile and desktop alike),
 * hairline gridlines span 5.0–9.0, and X-axis dates never overlap.
 */
export function buildWritingTrendChartModel(
  scoredWritings: readonly ScoredWritingEntry[],
  rawSvgWidth = TREND_DEFAULT_SVG_WIDTH,
): WritingTrendChartModel {
  const svgWidth =
    Number.isFinite(rawSvgWidth) && rawSvgWidth >= 220
      ? Math.round(Math.min(1000, rawSvgWidth))
      : TREND_DEFAULT_SVG_WIDTH;
  const svgHeight = svgWidth < 460 ? 184 : 204;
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
  const baselineY = Number((TREND_PAD_TOP + plotHeight).toFixed(2));
  const areaPolygonPoints =
    points.length >= 2
      ? `${points[0].x},${baselineY} ${polylinePoints} ${points[points.length - 1].x},${baselineY}`
      : '';

  return {
    svgWidth,
    svgHeight,
    plotHeight,
    points,
    gridLines,
    visibleDateIndices,
    polylinePoints,
    areaPolygonPoints,
    minOverall,
    maxOverall,
  };
}
