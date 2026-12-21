import { useEffect, useState } from 'react';
import { useTripStore } from '../../context/TripStore';
import { BOOKING_DEADLINES } from '../../data/toolkitData';
import type { BookingDeadline } from '../../types/trip';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

interface CountdownDisplay {
  text: string;
  isUrgent: boolean;
  isPast: boolean;
}

function computeCountdown(targetIso: string | undefined, nowMs: number): CountdownDisplay | null {
  if (!targetIso) return null;
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) return null;

  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return { text: '已開放', isUrgent: true, isPast: true };
  }

  const totalMinutes = Math.floor(diffMs / MINUTE_MS);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  const text =
    days >= 1
      ? `倒數 ${days} 日 ${hours} 小時`
      : totalMinutes >= 1
        ? `${hours} 小時 ${minutes} 分`
        : '0 小時 1 分';

  return {
    text,
    isUrgent: diffMs <= SEVEN_DAYS_MS,
    isPast: false,
  };
}

function formatLinkLabel(rawLabel: string | undefined): string {
  const cleaned = (rawLabel ?? '').replace(/\s*↗\s*$/, '').trim();
  return cleaned || '官方預訂';
}

export function CountdownSection() {
  const { state, toggleDeadline } = useTripStore();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const intervalId = window.setInterval(tick, MINUTE_MS);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const totalCount = BOOKING_DEADLINES.length;
  const doneCount = BOOKING_DEADLINES.reduce(
    (acc, item) => acc + (state.doneDeadlines[item.id] ? 1 : 0),
    0
  );

  return (
    <section aria-labelledby="countdown-section-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="min-w-0">
          <h2
            id="countdown-section-heading"
            className="font-serif text-lg font-semibold tracking-tight text-[var(--w-ink)]"
          >
            搶票與預訂倒數
          </h2>
          <p className="mt-0.5 text-xs text-[var(--w-sub)]">
            以香港時間（HKT）每分鐘自動更新 · 7 日內重點標示
          </p>
        </div>
        <div className="font-mono text-xs tabular-nums text-[var(--w-sub)] shrink-0">
          已完成 <span className="font-semibold text-[var(--w-ink)]">{doneCount}</span> / {totalCount}
        </div>
      </div>

      <div
        role="list"
        className="divide-y divide-[var(--w-line)] border-y border-[var(--w-line)]"
      >
        {BOOKING_DEADLINES.map((deadline: BookingDeadline) => {
          const done = Boolean(state.doneDeadlines[deadline.id]);
          const countdown = computeCountdown(deadline.targetIso, nowMs);
          const highlightUrgent = Boolean(countdown?.isUrgent && !done);
          const hasOfficialLink = Boolean(
            deadline.officialUrl && /^https?:\/\//i.test(deadline.officialUrl)
          );
          const isImmediate = deadline.phaseLabel.startsWith('即訂');
          const linkLabel = formatLinkLabel(deadline.officialLabel);

          return (
            <div
              key={deadline.id}
              role="listitem"
              className={`py-3.5 transition-opacity duration-200 ${done ? 'opacity-55' : 'opacity-100'}`}
            >
              <div className="flex items-start gap-2.5 sm:gap-3.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  aria-label={`標記「${deadline.title}」為${done ? '未完成' : '已完成'}`}
                  onClick={() => toggleDeadline(deadline.id)}
                  className="-ml-2 -mt-1.5 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center touch-manipulation select-none transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--w-accent)]"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 items-center justify-center rounded-[4px] border font-mono text-xs leading-none transition-colors duration-150"
                    style={{
                      backgroundColor: done ? 'var(--w-accent)' : 'var(--w-paper)',
                      borderColor: done ? 'var(--w-accent)' : 'var(--w-faint)',
                      color: done ? 'var(--w-accent-ink)' : 'transparent',
                    }}
                  >
                    ✓
                  </span>
                </button>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <span
                      className="font-mono text-xs tabular-nums tracking-tight"
                      style={{
                        color: highlightUrgent
                          ? 'var(--w-accent)'
                          : done
                            ? 'var(--w-faint)'
                            : isImmediate
                              ? 'var(--w-ink)'
                              : 'var(--w-sub)',
                        fontWeight: highlightUrgent || (!done && isImmediate) ? 600 : 500,
                      }}
                    >
                      {deadline.phaseLabel}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      {countdown ? (
                        <span
                          className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] tabular-nums leading-tight"
                          style={
                            highlightUrgent
                              ? {
                                  backgroundColor: 'var(--w-accent-soft)',
                                  borderColor: 'var(--w-accent)',
                                  color: 'var(--w-accent)',
                                  fontWeight: 600,
                                }
                              : {
                                  backgroundColor: 'var(--w-paper)',
                                  borderColor: 'var(--w-line)',
                                  color: done ? 'var(--w-faint)' : 'var(--w-sub)',
                                }
                          }
                        >
                          {done ? `已完成 · ${countdown.text}` : countdown.text}
                        </span>
                      ) : done ? (
                        <span className="font-mono text-[11px] tabular-nums text-[var(--w-faint)]">
                          已完成
                        </span>
                      ) : null}

                      {hasOfficialLink ? (
                        <a
                          href={deadline.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="washi-link inline-flex min-h-[32px] items-center gap-1 border-b border-[var(--w-ink)] pb-0.5 text-xs font-medium text-[var(--w-ink)] no-underline touch-manipulation select-none transition-opacity duration-150 active:opacity-55"
                        >
                          <span>{linkLabel}</span>
                          <span aria-hidden="true" className="text-[var(--w-accent)]">
                            ↗
                          </span>
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleDeadline(deadline.id)}
                    className="block w-full cursor-pointer text-left touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                  >
                    <div
                      className={`font-serif text-[15px] font-semibold leading-snug text-[var(--w-ink)] break-words ${
                        done ? 'line-through decoration-[var(--w-faint)]' : ''
                      }`}
                    >
                      {deadline.title}
                    </div>
                    {deadline.cue ? (
                      <p className="mt-1 text-xs leading-relaxed text-[var(--w-sub)] break-words">
                        {deadline.cue}
                      </p>
                    ) : null}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default CountdownSection;
