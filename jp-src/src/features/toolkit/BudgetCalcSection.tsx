import { useEffect, useMemo, useRef, useState } from 'react';
import { useTripStore } from '../../context/TripStore';
import { BUDGET_ROWS, PLAN_COST_COMPARISON } from '../../data/toolkitData';

const DEFAULT_RATE = 4.9;
const INITIAL_JPY = 10000;
const JPY_PRESETS = [500, 1000, 1420, 2800, 5500, 7700] as const;

function parseNumericInput(raw: string): number | null {
  const cleaned = raw.replace(/[^\d.]/g, '');
  if (!cleaned) return null;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatHkdInput(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '';
  return (Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, '');
}

function formatJpyInput(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '';
  return String(Math.round(value));
}

function formatJpyDisplay(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '¥0';
  return `¥${Math.round(value)}`;
}

function formatHkdDisplay(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return 'HK$0';
  const rounded = Math.round(value * 10) / 10;
  return `HK$${Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)}`;
}

export function BudgetCalcSection() {
  const { state, setJpyRate } = useTripStore();
  const activePlanMode = state.planMode ?? 'transit';
  const effectiveRate =
    Number.isFinite(state.jpyPer100Hkd) && state.jpyPer100Hkd > 0
      ? state.jpyPer100Hkd
      : DEFAULT_RATE;

  const [jpyText, setJpyText] = useState<string>(String(INITIAL_JPY));
  const [hkdText, setHkdText] = useState<string>(() =>
    formatHkdInput((INITIAL_JPY / 100) * effectiveRate)
  );
  const [lastEdited, setLastEdited] = useState<'jpy' | 'hkd'>('jpy');
  const [rateText, setRateText] = useState<string>(() => effectiveRate.toFixed(2));
  const [rateFocused, setRateFocused] = useState<boolean>(false);

  const calcSnapRef = useRef({ jpyText, hkdText, lastEdited });
  calcSnapRef.current = { jpyText, hkdText, lastEdited };

  useEffect(() => {
    if (!rateFocused) {
      setRateText(effectiveRate.toFixed(2));
    }
  }, [effectiveRate, rateFocused]);

  useEffect(() => {
    const snap = calcSnapRef.current;
    if (snap.lastEdited === 'jpy') {
      const jpyVal = parseNumericInput(snap.jpyText);
      setHkdText(
        jpyVal !== null && jpyVal > 0 ? formatHkdInput((jpyVal / 100) * effectiveRate) : ''
      );
    } else {
      const hkdVal = parseNumericInput(snap.hkdText);
      setJpyText(
        hkdVal !== null && hkdVal > 0 ? formatJpyInput((hkdVal / effectiveRate) * 100) : ''
      );
    }
  }, [effectiveRate]);

  const handleJpyChange = (nextRaw: string) => {
    const sanitized = nextRaw.replace(/[^\d.,]/g, '');
    setLastEdited('jpy');
    setJpyText(sanitized);
    const val = parseNumericInput(sanitized);
    setHkdText(val !== null && val > 0 ? formatHkdInput((val / 100) * effectiveRate) : '');
  };

  const handleHkdChange = (nextRaw: string) => {
    const sanitized = nextRaw.replace(/[^\d.,]/g, '');
    setLastEdited('hkd');
    setHkdText(sanitized);
    const val = parseNumericInput(sanitized);
    setJpyText(val !== null && val > 0 ? formatJpyInput((val / effectiveRate) * 100) : '');
  };

  const handlePresetClick = (amount: number) => {
    setLastEdited('jpy');
    setJpyText(String(amount));
    setHkdText(formatHkdInput((amount / 100) * effectiveRate));
  };

  const handleClear = () => {
    setLastEdited('jpy');
    setJpyText('');
    setHkdText('');
  };

  const handleRateChange = (nextRaw: string) => {
    const sanitized = nextRaw.replace(/[^\d.]/g, '');
    setRateText(sanitized);
    const parsed = parseNumericInput(sanitized);
    if (parsed !== null && parsed >= 1 && parsed <= 20) {
      setJpyRate(Math.round(parsed * 1000) / 1000);
    }
  };

  const handleRateBlur = () => {
    setRateFocused(false);
    const parsed = parseNumericInput(rateText);
    if (parsed !== null && parsed >= 1 && parsed <= 20) {
      const rounded = Math.round(parsed * 100) / 100;
      setJpyRate(rounded);
      setRateText(rounded.toFixed(2));
    } else {
      setRateText(effectiveRate.toFixed(2));
    }
  };

  const numericJpy = parseNumericInput(jpyText) ?? 0;
  const numericHkd =
    lastEdited === 'jpy'
      ? (numericJpy / 100) * effectiveRate
      : (parseNumericInput(hkdText) ?? 0);
  const splitJpy = numericJpy / 2;
  const splitHkd = numericHkd / 2;

  const { planRows, jrPassTrapRow, maxPlanCost } = useMemo(() => {
    const plans = PLAN_COST_COMPARISON.filter((row) => row.id !== 'jr-pass-trap');
    const trap = PLAN_COST_COMPARISON.find((row) => row.id === 'jr-pass-trap') ?? null;
    const maxCost = PLAN_COST_COMPARISON.reduce(
      (highest, row) => Math.max(highest, row.maxTwoAdultsHkd),
      1
    );
    return { planRows: plans, jrPassTrapRow: trap, maxPlanCost: maxCost };
  }, []);

  const budgetTotals = useMemo(() => {
    return BUDGET_ROWS.reduce(
      (acc, row) => ({
        min: acc.min + (Number.isFinite(row.minHkd) ? row.minHkd : 0),
        max: acc.max + (Number.isFinite(row.maxHkd) ? row.maxHkd : 0),
      }),
      { min: 0, max: 0 }
    );
  }, []);

  const midpointPerPerson = Math.round((budgetTotals.min + budgetTotals.max) / 2);
  const midpointTwoAdults = midpointPerPerson * 2;
  const rateChanged = Math.abs(effectiveRate - DEFAULT_RATE) > 0.005;

  return (
    <section aria-labelledby="budget-calc-heading" className="space-y-8">
      {/* Bidirectional JPY <-> HKD Converter */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <div>
            <h2
              id="budget-calc-heading"
              className="font-serif text-lg font-semibold tracking-tight text-[var(--w-ink)]"
            >
              JPY ⇄ HKD 快算機
            </h2>
            <p className="mt-0.5 text-xs text-[var(--w-sub)]">
              雙向即時換算 · 支援自訂匯率與二人平分
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums text-[var(--w-sub)]">
            <label htmlFor="jp-fx-rate-input" className="flex items-center gap-1.5">
              <span>100 JPY = HK$</span>
              <input
                id="jp-fx-rate-input"
                type="text"
                inputMode="decimal"
                enterKeyHint="done"
                aria-label="每 100 日圓兌換港幣匯率"
                value={rateText}
                onFocus={() => setRateFocused(true)}
                onBlur={handleRateBlur}
                onChange={(e) => handleRateChange(e.target.value)}
                className="w-16 border-b border-[var(--w-ink)] bg-transparent pb-0.5 text-right font-mono text-base font-semibold tabular-nums text-[var(--w-ink)] focus:border-[var(--w-accent)] focus:outline-none sm:text-sm"
              />
            </label>
            {rateChanged ? (
              <button
                type="button"
                onClick={() => {
                  setJpyRate(DEFAULT_RATE);
                  setRateText(DEFAULT_RATE.toFixed(2));
                }}
                className="cursor-pointer text-[11px] text-[var(--w-accent)] underline underline-offset-2 touch-manipulation select-none"
              >
                重設 {DEFAULT_RATE.toFixed(2)}
              </button>
            ) : null}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--w-line)] bg-[var(--w-paper)] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
            <div className="min-w-0 space-y-1">
              <label
                htmlFor="jp-calc-jpy-input"
                className="block font-mono text-[11px] uppercase tracking-wider text-[var(--w-faint)]"
              >
                日圓 JPY
              </label>
              <div className="flex items-center gap-1.5 border-b border-[var(--w-line)] pb-1.5 focus-within:border-[var(--w-accent)]">
                <span aria-hidden="true" className="font-mono text-base text-[var(--w-sub)]">
                  ¥
                </span>
                <input
                  id="jp-calc-jpy-input"
                  data-testid="jpy-input"
                  type="text"
                  inputMode="decimal"
                  enterKeyHint="done"
                  placeholder="10000"
                  aria-label="日圓金額 JPY"
                  value={jpyText}
                  onChange={(e) => handleJpyChange(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent font-mono text-base font-semibold tabular-nums text-[var(--w-ink)] placeholder:text-[var(--w-faint)] focus:outline-none sm:text-lg"
                />
                {jpyText ? (
                  <button
                    type="button"
                    aria-label="清除金額"
                    onClick={handleClear}
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full font-mono text-xs text-[var(--w-faint)] touch-manipulation select-none transition-colors hover:text-[var(--w-ink)] active:opacity-60"
                  >
                    ✕
                  </button>
                ) : null}
              </div>
            </div>

            <div
              aria-hidden="true"
              className="hidden pb-2 text-center font-mono text-sm text-[var(--w-faint)] sm:block"
            >
              ⇄
            </div>

            <div className="min-w-0 space-y-1">
              <label
                htmlFor="jp-calc-hkd-input"
                className="block font-mono text-[11px] uppercase tracking-wider text-[var(--w-faint)]"
              >
                港幣 HKD
              </label>
              <div className="flex items-center gap-1.5 border-b border-[var(--w-line)] pb-1.5 focus-within:border-[var(--w-accent)]">
                <span aria-hidden="true" className="font-mono text-sm text-[var(--w-sub)]">
                  HK$
                </span>
                <input
                  id="jp-calc-hkd-input"
                  data-testid="hkd-input"
                  type="text"
                  inputMode="decimal"
                  enterKeyHint="done"
                  placeholder="490"
                  aria-label="港幣金額 HKD"
                  value={hkdText}
                  onChange={(e) => handleHkdChange(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent font-mono text-base font-semibold tabular-nums text-[var(--w-ink)] placeholder:text-[var(--w-faint)] focus:outline-none sm:text-lg"
                />
              </div>
            </div>
          </div>

          {/* 1-tap Preset Chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {JPY_PRESETS.map((amount) => {
              const isSelected = lastEdited === 'jpy' && numericJpy === amount;
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => handlePresetClick(amount)}
                  className="min-h-[36px] cursor-pointer rounded-full border px-3 font-mono text-xs tabular-nums touch-manipulation select-none transition-opacity duration-150 active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--w-accent-soft)',
                          borderColor: 'var(--w-accent)',
                          color: 'var(--w-accent)',
                          fontWeight: 600,
                        }
                      : {
                          backgroundColor: 'var(--w-bg)',
                          borderColor: 'var(--w-line)',
                          color: 'var(--w-ink)',
                        }
                  }
                >
                  ¥{amount}
                </button>
              );
            })}
          </div>

          {/* Per-person Split Readout */}
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[var(--w-line)] pt-3">
            <span className="text-xs font-medium text-[var(--w-sub)]">每人分攤 (÷2)</span>
            <div className="flex flex-wrap items-baseline gap-2.5 font-mono tabular-nums">
              <span className="text-base font-semibold text-[var(--w-accent)]">
                {formatHkdDisplay(splitHkd)}
              </span>
              <span className="text-xs text-[var(--w-sub)]">
                {formatJpyDisplay(splitJpy)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Plan Transport Cost Comparison + JR East Pass Trap */}
      <div
        aria-labelledby="plan-comparison-heading"
        data-testid="plan-cost-comparison"
        className="space-y-3"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div className="min-w-0">
            <h3
              id="plan-comparison-heading"
              className="font-serif text-base font-semibold tracking-tight text-[var(--w-ink)]"
            >
              3 套交通方案對照（2 人 · 港幣）
            </h3>
            <p className="mt-0.5 text-xs text-[var(--w-sub)]">
              6 日仙台直飛進出交通總開支 · 附 JR East Pass 必蝕避雷
            </p>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[var(--w-faint)] shrink-0">
            2 位成人 · 純港幣
          </span>
        </div>

        <div
          role="list"
          aria-label="3 套交通方案費用對照"
          className="rounded-xl border border-[var(--w-line)] bg-[var(--w-paper)] divide-y divide-[var(--w-line)] overflow-hidden"
        >
          {planRows.map((row) => {
            const isActivePlan = row.id === activePlanMode;
            const barWidthPct = Math.max(
              14,
              Math.min(100, Math.round((row.maxTwoAdultsHkd / maxPlanCost) * 100))
            );
            return (
              <div
                key={row.id}
                role="listitem"
                data-plan-cost-row={row.id}
                className="px-4 py-4 sm:px-5 space-y-2.5"
                style={
                  isActivePlan
                    ? { boxShadow: 'inset 2px 0 0 var(--w-accent)' }
                    : undefined
                }
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <div className="min-w-0 flex flex-wrap items-center gap-1.5">
                    <span className="font-serif text-[15px] font-semibold leading-snug text-[var(--w-ink)]">
                      {row.planLabel}
                    </span>
                    <span
                      className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium leading-tight"
                      style={
                        row.recommended
                          ? {
                              backgroundColor: 'var(--w-accent-soft)',
                              borderColor: 'var(--w-accent)',
                              color: 'var(--w-accent)',
                            }
                          : {
                              backgroundColor: 'var(--w-bg)',
                              borderColor: 'var(--w-line)',
                              color: 'var(--w-sub)',
                            }
                      }
                    >
                      {row.badge}
                    </span>
                    {isActivePlan ? (
                      <span className="inline-flex items-center rounded-full border border-[var(--w-line)] bg-[var(--w-bg)] px-2 py-0.5 font-mono text-[10px] font-medium leading-tight text-[var(--w-ink)]">
                        行程檢視中
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 sm:block sm:shrink-0 sm:text-right font-mono tabular-nums">
                    <div
                      className="text-sm sm:text-[15px] font-semibold"
                      style={{
                        color: row.recommended ? 'var(--w-accent)' : 'var(--w-ink)',
                      }}
                    >
                      {row.totalTwoAdultsHkd}
                    </div>
                    <div className="text-[11px] text-[var(--w-sub)]">
                      每人 {row.perPersonHkd}
                    </div>
                  </div>
                </div>

                {/* Proportional Cost Bar */}
                <div
                  aria-hidden="true"
                  className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--w-line)]"
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${barWidthPct}%`,
                      backgroundColor: row.recommended ? 'var(--w-accent)' : 'var(--w-faint)',
                    }}
                  />
                </div>

                <div className="space-y-1 text-xs leading-relaxed break-words">
                  <p className="text-[var(--w-ink)]">{row.highlights}</p>
                  <p className="text-[var(--w-sub)]">
                    <span className="font-medium text-[var(--w-ink)]">留意：</span>
                    {row.caution}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* JR East Pass Trap Warning Card */}
        {jrPassTrapRow ? (
          <div
            role="note"
            data-plan-cost-row={jrPassTrapRow.id}
            className="rounded-xl border px-4 py-3.5 sm:px-5 sm:py-4 space-y-2"
            style={{
              backgroundColor: 'var(--w-accent-soft)',
              borderColor: 'var(--w-accent)',
            }}
          >
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <div className="min-w-0 flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium leading-tight"
                  style={{
                    backgroundColor: 'var(--w-accent)',
                    color: 'var(--w-accent-ink)',
                  }}
                >
                  {jrPassTrapRow.badge}
                </span>
                <span className="font-serif text-sm font-semibold text-[var(--w-ink)]">
                  {jrPassTrapRow.planLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 sm:block sm:shrink-0 sm:text-right font-mono tabular-nums">
                <div className="text-sm font-semibold text-[var(--w-accent)] line-through decoration-[var(--w-accent)]">
                  {jrPassTrapRow.totalTwoAdultsHkd}
                </div>
                <div className="text-[11px] text-[var(--w-sub)]">
                  每人 {jrPassTrapRow.perPersonHkd}
                </div>
              </div>
            </div>

            <div className="space-y-1 text-xs leading-relaxed break-words">
              <p className="text-[var(--w-ink)]">{jrPassTrapRow.highlights}</p>
              <p className="font-medium text-[var(--w-accent)]">{jrPassTrapRow.caution}</p>
            </div>
          </div>
        ) : null}
      </div>

      {/* Public Budget Reference Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-serif text-base font-semibold text-[var(--w-ink)]">
              公開預算參考表
            </h3>
            <p className="mt-0.5 text-xs text-[var(--w-sub)]">
              按公開票價與參考匯率估算 · 不含個人購物
            </p>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[var(--w-faint)]">
            每位參考（HKD）
          </span>
        </div>

        <div className="divide-y divide-[var(--w-line)] border-t border-[var(--w-line)]">
          {BUDGET_ROWS.map((row) => (
            <div key={row.id} className="py-3 space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <div className="font-serif text-sm font-semibold text-[var(--w-ink)] break-words">
                  {row.category}
                </div>
                <div className="shrink-0 text-right font-mono text-sm tabular-nums text-[var(--w-ink)]">
                  {row.perPersonHkd}
                </div>
              </div>
              {row.detail ? (
                <p className="text-xs leading-relaxed text-[var(--w-sub)] break-words">
                  {row.detail}
                </p>
              ) : null}
            </div>
          ))}
        </div>

        {/* Summary Ledger Footer */}
        <div className="border-y border-[var(--w-ink)] py-3.5 space-y-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-serif text-sm font-semibold text-[var(--w-ink)]">
              六日總計參考
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-[var(--w-accent)]">
              約 HK${midpointPerPerson} / 人 · 兩人約 HK${midpointTwoAdults}
            </span>
          </div>
          {budgetTotals.min > 0 && budgetTotals.max > 0 ? (
            <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] tabular-nums text-[var(--w-sub)]">
              <span>
                每位區間 HK${budgetTotals.min} – HK${budgetTotals.max}
              </span>
              <span>
                兩人區間 HK${budgetTotals.min * 2} – HK${budgetTotals.max * 2}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default BudgetCalcSection;
