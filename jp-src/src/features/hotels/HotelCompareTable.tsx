import { useMemo, useState } from 'react';
import { useTripStore } from '../../context/TripStore';
import type { HotelPickerItem } from '../../types/trip';
import { formatHkdRange } from './HotelPickerCard';

export interface HotelCompareTableProps {
  zaoHotels: HotelPickerItem[];
  starredHotels: HotelPickerItem[];
}

type CompareSortKey = 'rank' | 'price' | 'ropeway';
type CompareScope = 'all' | 'starred';

function HeartMiniIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M8 13.7S2.2 10.1 2.2 5.7A3.2 3.2 0 0 1 8 3.85 3.2 3.2 0 0 1 13.8 5.7C13.8 10.1 8 13.7 8 13.7Z" />
    </svg>
  );
}

function getShortHotelName(nameZh: string): string {
  return nameZh
    .replace(/^藏王溫泉\s*/, '')
    .replace(/\s*瓦爾德貝爾格$/, '')
    .trim();
}

export function HotelCompareTable({
  zaoHotels,
  starredHotels,
}: HotelCompareTableProps) {
  const { state, toggleStar } = useTripStore();
  const [sortKey, setSortKey] = useState<CompareSortKey>('rank');
  const [scope, setScope] = useState<CompareScope>('all');

  const starredZaoHotels = useMemo(
    () => starredHotels.filter((h) => h.region === 'zao'),
    [starredHotels],
  );

  const effectiveScope: CompareScope =
    scope === 'starred' && starredZaoHotels.length > 0 ? 'starred' : 'all';

  const rows = useMemo(() => {
    const base = effectiveScope === 'starred' ? starredZaoHotels : zaoHotels;
    const copy = [...base];

    if (sortKey === 'price') {
      copy.sort(
        (a, b) =>
          a.perPersonPerNightHkdMin - b.perPersonPerNightHkdMin ||
          a.totalHkdMin - b.totalHkdMin ||
          (a.rank ?? 99) - (b.rank ?? 99),
      );
    } else if (sortKey === 'ropeway') {
      copy.sort(
        (a, b) =>
          a.ropewayMinutes - b.ropewayMinutes ||
          a.perPersonPerNightHkdMin - b.perPersonPerNightHkdMin,
      );
    } else {
      copy.sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
    }
    return copy;
  }, [effectiveScope, starredZaoHotels, zaoHotels, sortKey]);

  const lowestPppn = useMemo(() => {
    if (rows.length === 0) return Infinity;
    return Math.min(...rows.map((r) => r.perPersonPerNightHkdMin));
  }, [rows]);

  const sortOptions: ReadonlyArray<{ id: CompareSortKey; label: string }> = [
    { id: 'rank', label: '推薦' },
    { id: 'price', label: '平至貴' },
    { id: 'ropeway', label: '近纜車' },
  ];

  return (
    <div data-hotel-compare-table="" className="min-w-0">
      {/* Compact Table Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setScope('all')}
            aria-pressed={effectiveScope === 'all'}
            data-compare-scope="all"
            className="inline-flex min-h-[38px] cursor-pointer items-center rounded-full border px-3 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-colors duration-150"
            style={
              effectiveScope === 'all'
                ? {
                    borderColor: 'var(--w-ink)',
                    backgroundColor: 'var(--w-ink)',
                    color: 'var(--w-bg)',
                    fontWeight: 500,
                  }
                : {
                    borderColor: 'var(--w-line)',
                    backgroundColor: 'var(--w-paper)',
                    color: 'var(--w-sub)',
                  }
            }
          >
            全部藏王 ({zaoHotels.length})
          </button>

          {starredZaoHotels.length > 0 && (
            <button
              type="button"
              onClick={() => setScope('starred')}
              aria-pressed={effectiveScope === 'starred'}
              data-compare-scope="starred"
              className="inline-flex min-h-[38px] cursor-pointer items-center rounded-full border px-3 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-colors duration-150"
              style={
                effectiveScope === 'starred'
                  ? {
                      borderColor: 'var(--w-accent)',
                      backgroundColor: 'var(--w-accent)',
                      color: 'var(--w-accent-ink)',
                      fontWeight: 500,
                    }
                  : {
                      borderColor: 'var(--w-line)',
                      backgroundColor: 'var(--w-paper)',
                      color: 'var(--w-sub)',
                    }
              }
            >
              只對比心水 ({starredZaoHotels.length})
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="對比排序"
          className="flex items-center gap-1"
        >
          {sortOptions.map((opt) => {
            const active = sortKey === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortKey(opt.id)}
                aria-pressed={active}
                data-compare-sort={opt.id}
                className="inline-flex min-h-[38px] cursor-pointer items-center rounded-full border px-3 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-colors duration-150"
                style={
                  active
                    ? {
                        borderColor: 'var(--w-accent)',
                        backgroundColor: 'var(--w-accent-soft)',
                        color: 'var(--w-accent)',
                        fontWeight: 600,
                      }
                    : {
                        borderColor: 'var(--w-line)',
                        backgroundColor: 'var(--w-paper)',
                        color: 'var(--w-sub)',
                      }
                }
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Washi Hairline Comparison Table */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--w-line)] bg-[var(--w-paper)]">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--w-line)] text-[11px] font-medium tracking-[0.04em] text-[var(--w-faint)]">
              <th
                scope="col"
                className="sticky left-0 z-10 bg-[var(--w-paper)] py-3 pr-3 pl-4 font-medium"
              >
                藏王酒店（1/30–2/1）
              </th>
              <th scope="col" className="px-3 py-3 text-right font-medium">
                每人每晚
              </th>
              <th scope="col" className="px-3 py-3 text-right font-medium">
                2 晚總價
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                私湯
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                纜車
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                餐食
              </th>
              <th scope="col" className="py-3 pr-4 pl-3 text-right font-medium">
                連結
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--w-line)] text-[13px]">
            {rows.map((hotel) => {
              const starred = Boolean(state.starredItems[hotel.id]);
              const isCheapest = hotel.perPersonPerNightHkdMin === lowestPppn;
              const thumb = hotel.photos[0];
              const pppn = formatHkdRange(
                hotel.perPersonPerNightHkdMin,
                hotel.perPersonPerNightHkdMax,
              );
              const total = formatHkdRange(
                hotel.totalHkdMin,
                hotel.totalHkdMax,
              );

              return (
                <tr
                  key={hotel.id}
                  data-compare-row={hotel.id}
                  className="transition-colors duration-150 hover:bg-[var(--w-bg)]/60"
                >
                  {/* Sticky Hotel Cell */}
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-[var(--w-paper)] py-3 pr-3 pl-4 font-normal"
                  >
                    <div className="flex items-center gap-2.5">
                      {thumb && (
                        <img
                          src={thumb.src}
                          alt={hotel.nameZh}
                          loading="lazy"
                          decoding="async"
                          className="h-10 w-14 shrink-0 rounded-lg border border-[var(--w-line)] object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="font-serif text-[13px] font-semibold leading-snug text-[var(--w-ink)] whitespace-nowrap">
                          {getShortHotelName(hotel.nameZh)}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleStar(hotel.id)}
                          aria-pressed={starred}
                          data-compare-star={hotel.id}
                          className="mt-1 inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-full border px-2 text-[11px] touch-manipulation select-none transition-colors duration-150"
                          style={
                            starred
                              ? {
                                  borderColor: 'var(--w-accent)',
                                  backgroundColor: 'var(--w-accent)',
                                  color: 'var(--w-accent-ink)',
                                }
                              : {
                                  borderColor: 'var(--w-line)',
                                  backgroundColor: 'transparent',
                                  color: 'var(--w-sub)',
                                }
                          }
                        >
                          <HeartMiniIcon filled={starred} />
                          <span>{starred ? '已選' : '心水'}</span>
                        </button>
                      </div>
                    </div>
                  </th>

                  {/* Per Person Per Night */}
                  <td
                    data-compare-pppn={hotel.id}
                    className="px-3 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap"
                    style={{
                      color: isCheapest ? 'var(--w-accent)' : 'var(--w-ink)',
                    }}
                  >
                    {pppn}
                  </td>

                  {/* 2-Night Total (2 Adults) */}
                  <td
                    data-compare-total={hotel.id}
                    className="px-3 py-3 text-right font-mono text-xs tabular-nums whitespace-nowrap text-[var(--w-sub)]"
                  >
                    {total}
                  </td>

                  {/* Private Onsen */}
                  <td className="px-3 py-3 whitespace-nowrap">
                    {hotel.hasPrivateOnsen ? (
                      <span
                        className="font-medium"
                        style={{ color: 'var(--w-accent)' }}
                      >
                        {hotel.privateOnsenLabel}
                      </span>
                    ) : (
                      <span className="text-[var(--w-faint)]">—</span>
                    )}
                  </td>

                  {/* Ropeway Distance */}
                  <td className="px-3 py-3 whitespace-nowrap text-[var(--w-sub)]">
                    {hotel.ropewayDistance.replace(/^纜車\s*/, '')}
                  </td>

                  {/* Meal Plan */}
                  <td className="px-3 py-3 whitespace-nowrap text-[var(--w-sub)]">
                    {hotel.mealPlan}
                  </td>

                  {/* Links */}
                  <td className="py-3 pr-4 pl-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <a
                        href={hotel.tripComUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-compare-trip-link={hotel.id}
                        className="inline-flex min-h-[34px] items-center rounded-full px-3 text-xs font-medium no-underline transition-opacity duration-150 hover:opacity-85"
                        style={{
                          backgroundColor: 'var(--w-ink)',
                          color: 'var(--w-bg)',
                        }}
                      >
                        Trip ↗
                      </a>
                      <a
                        href={hotel.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[34px] items-center rounded-full border border-[var(--w-line)] px-2.5 text-xs text-[var(--w-sub)] no-underline transition-colors duration-150 hover:text-[var(--w-ink)]"
                      >
                        官網 ↗
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-2.5 text-[11px] text-[var(--w-faint)] sm:hidden">
        左右滑動查看完整對比
      </p>
    </div>
  );
}

export default HotelCompareTable;
