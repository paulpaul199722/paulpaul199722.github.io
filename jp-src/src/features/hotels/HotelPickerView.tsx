import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HOTEL_PICKER_ITEMS } from '../../data/hotelPickerData';
import { useTripStore } from '../../context/TripStore';
import { EASE_OUT_EXPO } from '../../lib/motion';
import type { HotelPickerItem } from '../../types/trip';
import { HotelPickerCard, formatHkdRange } from './HotelPickerCard';
import { HotelCompareTable } from './HotelCompareTable';

type PickerSegment = 'kaminoyama' | 'zao' | 'compare' | 'sendai' | 'starred';
type KaminoyamaDateFilter = 'all' | '2027-01-28' | '2027-01-29';

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted contexts.
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    textarea.style.fontSize = '16px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

function CopyIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5V3.75A1.25 1.25 0 0 0 9.25 2.5h-5.5A1.25 1.25 0 0 0 2.5 3.75v5.5A1.25 1.25 0 0 0 3.75 10.5H5.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M3.2 8.4L6.4 11.6L12.8 4.8" />
    </svg>
  );
}

function buildShortlistText(items: HotelPickerItem[]): string {
  const lines: string[] = ['【選宿心水清單｜2 人 · 港幣】', ''];

  items.forEach((hotel, idx) => {
    const regionLabel =
      hotel.region === 'kaminoyama'
        ? `上山 1 晚一泊二食（${hotel.checkIn.slice(5).replace('-', '/')} 入住）`
        : hotel.region === 'sendai'
          ? '仙台 3 晚'
          : '藏王 2 晚';
    const pppn = formatHkdRange(
      hotel.perPersonPerNightHkdMin,
      hotel.perPersonPerNightHkdMax,
    );
    const total = formatHkdRange(hotel.totalHkdMin, hotel.totalHkdMax);

    lines.push(`${idx + 1}. ${hotel.nameZh}（${regionLabel}）`);
    lines.push(`   每人每晚：${pppn}｜${hotel.nights} 晚總價：${total}`);
    lines.push(`   ${hotel.primaryBooking.label}：${hotel.primaryBooking.url}`);
    if (
      hotel.secondaryBooking &&
      hotel.secondaryBooking.url &&
      hotel.secondaryBooking.url !== hotel.primaryBooking.url
    ) {
      lines.push(
        `   ${hotel.secondaryBooking.label}：${hotel.secondaryBooking.url}`,
      );
    }
    if (idx < items.length - 1) {
      lines.push('');
    }
  });

  return lines.join('\n').trim();
}

const KAMINOYAMA_DATE_OPTIONS: ReadonlyArray<{
  id: KaminoyamaDateFilter;
  label: string;
}> = [
  { id: 'all', label: '全部日期' },
  { id: '2027-01-28', label: '1/28 入住' },
  { id: '2027-01-29', label: '1/29 入住' },
];

export function HotelPickerView() {
  const { state, showToast } = useTripStore();
  const [segment, setSegment] = useState<PickerSegment>('kaminoyama');
  const [kaminoyamaDate, setKaminoyamaDate] =
    useState<KaminoyamaDateFilter>('all');
  const [kaminoyamaPrivateOnsenOnly, setKaminoyamaPrivateOnsenOnly] =
    useState(false);
  const [kaminoyamaSortPriceAsc, setKaminoyamaSortPriceAsc] = useState(false);
  const [halfBoardOnly, setHalfBoardOnly] = useState(false);
  const [privateOnsenOnly, setPrivateOnsenOnly] = useState(false);
  const [sortPriceAsc, setSortPriceAsc] = useState(false);
  const [sendaiSortPriceAsc, setSendaiSortPriceAsc] = useState(false);
  const [copiedShortlist, setCopiedShortlist] = useState(false);

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const kaminoyamaHotels = useMemo(
    () =>
      HOTEL_PICKER_ITEMS.filter((item) => item.region === 'kaminoyama').sort(
        (a, b) => (a.rank ?? 99) - (b.rank ?? 99),
      ),
    [],
  );

  const sendaiHotels = useMemo(
    () => HOTEL_PICKER_ITEMS.filter((item) => item.region === 'sendai'),
    [],
  );

  const zaoHotels = useMemo(
    () =>
      HOTEL_PICKER_ITEMS.filter((item) => item.region === 'zao').sort(
        (a, b) => (a.rank ?? 99) - (b.rank ?? 99),
      ),
    [],
  );

  const starredHotels = useMemo(() => {
    const ordered = [...kaminoyamaHotels, ...zaoHotels, ...sendaiHotels];
    return ordered.filter(
      (item) =>
        Boolean(state.starredItems[item.id]) &&
        !state.dismissedItems[item.id],
    );
  }, [
    kaminoyamaHotels,
    zaoHotels,
    sendaiHotels,
    state.starredItems,
    state.dismissedItems,
  ]);

  const visibleKaminoyamaHotels = useMemo(() => {
    let filtered = kaminoyamaHotels;
    if (kaminoyamaDate !== 'all') {
      filtered = filtered.filter((item) => item.checkIn === kaminoyamaDate);
    }
    if (kaminoyamaPrivateOnsenOnly) {
      filtered = filtered.filter((item) => item.hasPrivateOnsen);
    }

    if (!kaminoyamaSortPriceAsc) {
      return filtered;
    }

    return [...filtered].sort(
      (a, b) =>
        a.totalHkdMin - b.totalHkdMin ||
        a.perPersonPerNightHkdMin - b.perPersonPerNightHkdMin ||
        (a.rank ?? 99) - (b.rank ?? 99),
    );
  }, [
    kaminoyamaHotels,
    kaminoyamaDate,
    kaminoyamaPrivateOnsenOnly,
    kaminoyamaSortPriceAsc,
  ]);

  const visibleZaoHotels = useMemo(() => {
    let filtered = zaoHotels;
    if (halfBoardOnly) {
      filtered = filtered.filter((item) => Boolean(item.hasHalfBoard));
    }
    if (privateOnsenOnly) {
      filtered = filtered.filter((item) => item.hasPrivateOnsen);
    }

    if (!sortPriceAsc) {
      return filtered;
    }

    const effectiveTotal = (item: HotelPickerItem) =>
      halfBoardOnly && typeof item.halfBoardTotalHkd === 'number'
        ? item.halfBoardTotalHkd
        : item.totalHkdMin;

    return [...filtered].sort(
      (a, b) =>
        effectiveTotal(a) - effectiveTotal(b) ||
        (a.rank ?? 99) - (b.rank ?? 99),
    );
  }, [zaoHotels, halfBoardOnly, privateOnsenOnly, sortPriceAsc]);

  const visibleSendaiHotels = useMemo(() => {
    if (!sendaiSortPriceAsc) {
      return sendaiHotels;
    }

    return [...sendaiHotels].sort(
      (a, b) =>
        a.perPersonPerNightHkdMin - b.perPersonPerNightHkdMin ||
        a.totalHkdMin - b.totalHkdMin,
    );
  }, [sendaiHotels, sendaiSortPriceAsc]);

  const handleCopyShortlist = useCallback(async () => {
    if (starredHotels.length === 0) return;

    const text = buildShortlistText(starredHotels);
    const ok = await copyTextWithFallback(text);
    if (!ok) {
      showToast('無法複製清單，請檢查剪貼簿權限');
      return;
    }

    setCopiedShortlist(true);
    showToast('已複製心水酒店清單');

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedShortlist(false);
      copyTimerRef.current = null;
    }, 1800);
  }, [starredHotels, showToast]);

  const segments: ReadonlyArray<{ id: PickerSegment; label: string }> = [
    { id: 'kaminoyama', label: `上山 (${kaminoyamaHotels.length})` },
    { id: 'zao', label: `藏王 (${zaoHotels.length})` },
    { id: 'compare', label: '對比' },
    { id: 'sendai', label: `仙台 (${sendaiHotels.length})` },
    { id: 'starred', label: `心水 (${starredHotels.length})` },
  ];

  const hasFloatingBar = starredHotels.length > 0;

  return (
    <section
      aria-label="選宿"
      data-hotel-picker-view=""
      className={`mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 ${
        hasFloatingBar ? 'pb-28 sm:pb-32' : 'pb-16 sm:pb-24'
      }`}
    >
      {/* Minimal Single-Line Header */}
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 className="font-serif text-[22px] font-semibold tracking-[0.04em] text-[var(--w-ink)] sm:text-2xl">
          選宿
        </h1>
        <p className="font-mono text-xs tabular-nums tracking-[0.02em] text-[var(--w-sub)]">
          1/28・1/29 上山 1 晚一泊二食 · 仙台 · 藏王（2 人 · 港幣）
        </p>
      </header>

      {/* Segment Switcher + Context Filters */}
      <div
        data-hotel-controls=""
        className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--w-line)] py-2.5"
      >
        <div
          role="tablist"
          aria-label="住宿分頁"
          className="flex flex-wrap items-center gap-1"
        >
          {segments.map((seg) => {
            const isActive = segment === seg.id;
            return (
              <button
                key={seg.id}
                type="button"
                role="tab"
                id={`hotel-seg-${seg.id}`}
                aria-selected={isActive}
                aria-controls="hotel-picker-panel"
                data-hotel-segment={seg.id}
                onClick={() => setSegment(seg.id)}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full px-2.5 text-[13px] tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:px-3"
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--w-ink)',
                        color: 'var(--w-bg)',
                        fontWeight: 500,
                      }
                    : {
                        backgroundColor: 'transparent',
                        color: 'var(--w-sub)',
                        fontWeight: 400,
                      }
                }
              >
                {seg.label}
              </button>
            );
          })}
        </div>

        {segment === 'kaminoyama' && (
          <div
            role="group"
            aria-label="上山日期篩選與排序"
            className="flex flex-wrap items-center gap-1.5"
          >
            {KAMINOYAMA_DATE_OPTIONS.map((opt) => {
              const isSelected = kaminoyamaDate === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setKaminoyamaDate(opt.id)}
                  aria-pressed={isSelected}
                  data-hotel-date-filter={opt.id}
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:px-3.5"
                  style={
                    isSelected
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
                          fontWeight: 400,
                        }
                  }
                >
                  {opt.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setKaminoyamaPrivateOnsenOnly((prev) => !prev)}
              aria-pressed={kaminoyamaPrivateOnsenOnly}
              data-hotel-filter="private_onsen"
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:px-3.5"
              style={
                kaminoyamaPrivateOnsenOnly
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
                      fontWeight: 400,
                    }
              }
            >
              只看私湯
            </button>

            <button
              type="button"
              onClick={() => setKaminoyamaSortPriceAsc((prev) => !prev)}
              aria-pressed={kaminoyamaSortPriceAsc}
              data-hotel-sort="price_asc"
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:px-3.5"
              style={
                kaminoyamaSortPriceAsc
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
                      fontWeight: 400,
                    }
              }
            >
              平至貴
            </button>
          </div>
        )}

        {segment === 'zao' && (
          <div
            role="group"
            aria-label="藏王篩選與排序"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => setHalfBoardOnly((prev) => !prev)}
              aria-pressed={halfBoardOnly}
              data-hotel-filter="half_board"
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3.5 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              style={
                halfBoardOnly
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
                      fontWeight: 400,
                    }
              }
            >
              一泊二食
            </button>

            <button
              type="button"
              onClick={() => setPrivateOnsenOnly((prev) => !prev)}
              aria-pressed={privateOnsenOnly}
              data-hotel-filter="private_onsen"
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3.5 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              style={
                privateOnsenOnly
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
                      fontWeight: 400,
                    }
              }
            >
              只看私湯
            </button>

            <button
              type="button"
              onClick={() => setSortPriceAsc((prev) => !prev)}
              aria-pressed={sortPriceAsc}
              data-hotel-sort="price_asc"
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3.5 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              style={
                sortPriceAsc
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
                      fontWeight: 400,
                    }
              }
            >
              平至貴
            </button>
          </div>
        )}

        {segment === 'sendai' && sendaiHotels.length > 1 && (
          <div
            role="group"
            aria-label="仙台排序"
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => setSendaiSortPriceAsc((prev) => !prev)}
              aria-pressed={sendaiSortPriceAsc}
              data-hotel-sort="price_asc"
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3.5 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              style={
                sendaiSortPriceAsc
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
                      fontWeight: 400,
                    }
              }
            >
              平至貴
            </button>
          </div>
        )}
      </div>

      {/* Active Segment Content */}
      <div
        id="hotel-picker-panel"
        role="tabpanel"
        aria-labelledby={`hotel-seg-${segment}`}
        className="mt-6"
      >
        {segment === 'kaminoyama' &&
          (visibleKaminoyamaHotels.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-base text-[var(--w-sub)]">
                目前篩選未有相符旅館
              </p>
              <button
                type="button"
                onClick={() => {
                  setKaminoyamaDate('all');
                  setKaminoyamaPrivateOnsenOnly(false);
                }}
                className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--w-ink)] px-5 text-xs font-medium text-[var(--w-ink)] touch-manipulation select-none transition-[transform,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              >
                查看全部上山住宿
              </button>
            </div>
          ) : (
            <div
              data-hotel-kaminoyama-grid=""
              className="grid grid-cols-1 gap-9 md:grid-cols-2 md:gap-x-7 md:gap-y-10"
            >
              {visibleKaminoyamaHotels.map((hotel, idx) => (
                <HotelPickerCard
                  key={hotel.id}
                  item={hotel}
                  eagerPhotos={idx < 2}
                />
              ))}
            </div>
          ))}

        {segment === 'zao' &&
          (visibleZaoHotels.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-base text-[var(--w-sub)]">
                目前篩選未有相符旅館
              </p>
              <button
                type="button"
                onClick={() => {
                  setHalfBoardOnly(false);
                  setPrivateOnsenOnly(false);
                }}
                className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--w-ink)] px-5 text-xs font-medium text-[var(--w-ink)] touch-manipulation select-none transition-[transform,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              >
                查看全部藏王住宿
              </button>
            </div>
          ) : (
            <div
              data-hotel-zao-grid=""
              className="grid grid-cols-1 gap-9 md:grid-cols-2 md:gap-x-7 md:gap-y-10"
            >
              {visibleZaoHotels.map((hotel, idx) => (
                <HotelPickerCard
                  key={hotel.id}
                  item={hotel}
                  eagerPhotos={idx < 2}
                  halfBoardMode={halfBoardOnly}
                />
              ))}
            </div>
          ))}

        {segment === 'compare' && (
          <HotelCompareTable
            kaminoyamaHotels={kaminoyamaHotels}
            zaoHotels={zaoHotels}
            starredHotels={starredHotels}
          />
        )}

        {segment === 'sendai' &&
          (visibleSendaiHotels.length > 1 ? (
            <div
              data-hotel-sendai-grid=""
              className="grid grid-cols-1 gap-9 md:grid-cols-2 md:gap-x-7 md:gap-y-10"
            >
              {visibleSendaiHotels.map((hotel, idx) => (
                <HotelPickerCard
                  key={hotel.id}
                  item={hotel}
                  eagerPhotos={idx < 2}
                />
              ))}
            </div>
          ) : (
            <div data-hotel-sendai-grid="" className="space-y-8">
              {visibleSendaiHotels.map((hotel) => (
                <HotelPickerCard
                  key={hotel.id}
                  item={hotel}
                  featured
                  eagerPhotos
                />
              ))}
            </div>
          ))}

        {segment === 'starred' &&
          (starredHotels.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-base text-[var(--w-sub)]">
                尚未選擇心水住宿
              </p>
              <button
                type="button"
                onClick={() => setSegment('kaminoyama')}
                className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--w-ink)] px-5 text-xs font-medium text-[var(--w-ink)] touch-manipulation select-none transition-[transform,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              >
                瀏覽上山住宿
              </button>
            </div>
          ) : (
            <div
              data-hotel-starred-grid=""
              className="grid grid-cols-1 gap-9 md:grid-cols-2 md:gap-x-7 md:gap-y-10"
            >
              {starredHotels.map((hotel, idx) => (
                <HotelPickerCard
                  key={hotel.id}
                  item={hotel}
                  eagerPhotos={idx < 2}
                />
              ))}
            </div>
          ))}
      </div>

      {/* Floating Starred Shortlist Bar — Only Shown When >= 1 Hotel Starred */}
      <AnimatePresence initial={false}>
        {hasFloatingBar && (
          <motion.div
            key="hotel-starred-bar"
            data-hotel-starred-bar=""
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="pointer-events-none fixed inset-x-0 bottom-4 z-[500] px-4 pb-[env(safe-area-inset-bottom,0px)]"
          >
            <div
              className="pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-3 rounded-full border border-[var(--w-line)] py-1.5 pr-1.5 pl-4"
              style={{
                backgroundColor: 'var(--w-glass)',
                boxShadow: 'var(--w-shadow)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: 'var(--w-accent)' }}
                />
                <span className="truncate text-[13px] font-medium tabular-nums text-[var(--w-ink)]">
                  已選 {starredHotels.length} 間心水
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyShortlist}
                data-copy-shortlist=""
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-medium tracking-[0.02em] touch-manipulation select-none transition-[transform,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                style={{
                  backgroundColor: 'var(--w-accent)',
                  color: 'var(--w-accent-ink)',
                }}
              >
                {copiedShortlist ? <CheckIcon /> : <CopyIcon />}
                <span>{copiedShortlist ? '已複製' : '複製心水清單'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default HotelPickerView;
