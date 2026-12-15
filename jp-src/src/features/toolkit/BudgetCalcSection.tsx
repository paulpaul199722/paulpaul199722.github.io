import { useEffect, useMemo, useRef, useState } from 'react';
import { useTripStore } from '../../context/TripStore';
import { BUDGET_ROWS } from '../../data/toolkitData';

const DEFAULT_RATE = 4.9;
const INITIAL_JPY = 10000;
const JPY_PRESETS = [500, 1100, 1420, 2800, 5500, 8000] as const;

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
  return `¥${Math.round(value).toLocaleString('en-US')}`;
}

function formatHkdDisplay(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return 'HK$0';
  const rounded = Math.round(value * 10) / 10;
  return `HK$${rounded.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 1,
    maximumFractionDigits: 1,
  })}`;
}

export function BudgetCalcSection() {
  const { state, setJpyRate } = useTripStore();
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

  const budgetTotals = useMemo(() => {
    return BUDGET_ROWS.reduce(
      (acc, row) => ({
        min: acc.min + (Number.isFinite(row.minHkd) ? row.minHkd : 0),
        max: acc.max + (Number.isFinite(row.maxHkd) ? row.maxHkd : 0),
      }),
      { min: 0, max: 0 }
    );
  }, []);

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
                  placeholder="86900"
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
                  placeholder="4258.1"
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
                  ¥{amount.toLocaleString('en-US')}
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

      {/* V3 Public Budget Reference Table */}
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
            <div
              key={row.id}
              className="flex items-baseline justify-between gap-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="font-serif text-sm font-semibold text-[var(--w-ink)]">
                  {row.category}
                </div>
                {row.detail ? (
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--w-sub)]">
                    {row.detail}
                  </p>
                ) : null}
              </div>
              <div className="shrink-0 text-right font-mono text-sm tabular-nums text-[var(--w-ink)]">
                {row.perPersonHkd}
              </div>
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
              約 HK$13,700 / 人 · 兩人約 HK$27,400
            </span>
          </div>
          {budgetTotals.min > 0 && budgetTotals.max > 0 ? (
            <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] tabular-nums text-[var(--w-sub)]">
              <span>
                每位區間 HK${budgetTotals.min.toLocaleString('en-US')} – $
                {budgetTotals.max.toLocaleString('en-US')}
              </span>
              <span>
                兩人區間 HK${(budgetTotals.min * 2).toLocaleString('en-US')} – $
                {(budgetTotals.max * 2).toLocaleString('en-US')}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default BudgetCalcSection;
