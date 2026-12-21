import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTripStore } from '../../context/TripStore';
import { EASE_OUT_EXPO } from '../../lib/motion';
import type { HotelPickerItem } from '../../types/trip';
import { formatHkdRange, formatShortCheckIn } from './HotelPickerCard';

export interface HotelCompareTableProps {
  kaminoyamaHotels?: HotelPickerItem[];
  zaoHotels: HotelPickerItem[];
  starredHotels: HotelPickerItem[];
}

type CompareRegion = 'kaminoyama' | 'zao';
type CompareSortKey = 'rank' | 'price' | 'ropeway';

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

function DismissMiniIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

function getShortHotelName(nameZh: string): string {
  return nameZh
    .replace(/^(?:藏王溫泉|上山溫泉)\s*/, '')
    .replace(/\s*瓦爾德貝爾格$/, '')
    .trim();
}

function formatCompareBookingLabel(label: string): string {
  return label === 'Trip.com' ? 'Trip' : label;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

interface ComparePhotoSheetProps {
  hotel: HotelPickerItem;
  starred: boolean;
  dismissed: boolean;
  onToggleStar: () => void;
  onDismiss: () => void;
  onClose: () => void;
}

function ComparePhotoSheet({
  hotel,
  starred,
  dismissed,
  onToggleStar,
  onDismiss,
  onClose,
}: ComparePhotoSheetProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const count = hotel.photos.length;
  const safeIdx = count > 0 ? Math.min(activeIdx, count - 1) : 0;
  const current = hotel.photos[safeIdx];

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIdx((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIdx((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    setActiveIdx(0);
  }, [hotel.id]);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, goPrev, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartX.current;
    const dy = t.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const pppn = formatHkdRange(
    hotel.perPersonPerNightHkdMin,
    hotel.perPersonPerNightHkdMax,
  );
  const total = formatHkdRange(hotel.totalHkdMin, hotel.totalHkdMax);
  const isKaminoyama = hotel.region === 'kaminoyama';
  const shortCheckIn = formatShortCheckIn(hotel.checkIn);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${hotel.nameZh} 全部相片`}
      data-compare-photo-sheet={hotel.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[850] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
    >
      <motion.div
        initial={{ y: '100%', opacity: 0.96 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '100%', opacity: 0.96 }}
        transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
        className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[24px] border border-[var(--w-line)] bg-[var(--w-paper)] sm:max-h-[86dvh] sm:rounded-2xl"
        style={{ boxShadow: 'var(--w-shadow)' }}
      >
        {/* Drag Handle Pill (Mobile) */}
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 mb-1 h-1 w-9 shrink-0 rounded-full bg-[var(--w-line)] sm:hidden"
        />

        {/* Sheet Header */}
        <div className="shrink-0 space-y-2 border-b border-[var(--w-line)] px-4 pt-2 pb-3 sm:px-5 sm:pt-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 flex-1 pt-1.5 font-serif text-[17px] font-semibold leading-snug text-[var(--w-ink)] break-words">
              {hotel.nameZh}
            </h3>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              data-sheet-close=""
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--w-line)] bg-[var(--w-bg)] px-3.5 text-xs font-medium text-[var(--w-ink)] whitespace-nowrap touch-manipulation select-none transition-opacity duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-80 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            >
              關閉
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 font-mono text-xs tabular-nums text-[var(--w-sub)]">
              <div
                className="font-semibold whitespace-nowrap"
                style={{ color: 'var(--w-accent)' }}
              >
                {isKaminoyama
                  ? `${total}（1 晚總價）`
                  : `${pppn} / 人 / 晚`}
              </div>
              <div className="mt-0.5 text-[11px] whitespace-nowrap text-[var(--w-sub)]">
                {isKaminoyama
                  ? `${shortCheckIn} 入住 · 每人每晚 ${pppn} · 全 ${count} 張`
                  : `${hotel.nights} 晚 ${total} · 全 ${count} 張`}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleStar}
                aria-pressed={starred}
                data-sheet-star={hotel.id}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-full border px-3 text-xs font-medium whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                style={
                  starred
                    ? {
                        borderColor: 'var(--w-accent)',
                        backgroundColor: 'var(--w-accent)',
                        color: 'var(--w-accent-ink)',
                      }
                    : {
                        borderColor: 'var(--w-line)',
                        backgroundColor: 'var(--w-bg)',
                        color: 'var(--w-sub)',
                      }
                }
              >
                <HeartMiniIcon filled={starred} />
                <span>{starred ? '已選' : '心水'}</span>
              </button>

              <button
                type="button"
                onClick={onDismiss}
                aria-pressed={dismissed}
                aria-label={`${dismissed ? '還原' : '唔要'} ${hotel.nameZh}`}
                data-sheet-dismiss={hotel.id}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-full border px-3 text-xs font-medium whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                style={
                  dismissed
                    ? {
                        borderColor: 'var(--w-ink)',
                        backgroundColor: 'var(--w-ink)',
                        color: 'var(--w-bg)',
                      }
                    : {
                        borderColor: 'var(--w-line)',
                        backgroundColor: 'var(--w-bg)',
                        color: 'var(--w-sub)',
                      }
                }
              >
                <DismissMiniIcon />
                <span>{dismissed ? '已唔要' : '唔要'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sheet Body: Large Hero Carousel + 3-Col Thumbnail Grid */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 sm:px-5 sm:py-4">
          {current && (
            <div
              className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--w-line)] bg-[var(--w-bg)]"
              style={{ touchAction: 'pan-y' }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <img
                src={current.src}
                alt={`${hotel.nameZh} ${current.caption}`}
                data-sheet-hero-img=""
                className="h-full w-full object-cover"
              />

              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="上一張相片"
                    data-sheet-prev=""
                    className="absolute top-1/2 left-2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-sm text-white backdrop-blur-sm touch-manipulation select-none transition-[transform,background-color] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-black/75 active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="下一張相片"
                    data-sheet-next=""
                    className="absolute top-1/2 right-2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-sm text-white backdrop-blur-sm touch-manipulation select-none transition-[transform,background-color] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-black/75 active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                  >
                    →
                  </button>
                </>
              )}

              <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-full bg-black/65 px-2.5 py-1 font-mono text-[11px] tabular-nums text-white backdrop-blur-sm">
                {pad2(safeIdx + 1)} / {pad2(count)} · {current.caption}
              </div>
            </div>
          )}

          {/* 3-Column (Mobile) / 4-Column (Desktop) Thumbnail Grid */}
          <div
            data-sheet-thumb-grid=""
            className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-2.5"
          >
            {hotel.photos.map((photo, idx) => {
              const isSelected = idx === safeIdx;
              return (
                <button
                  key={`${hotel.id}-sheet-thumb-${idx}`}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`檢視第 ${idx + 1} 張：${photo.caption}`}
                  aria-current={isSelected ? 'true' : undefined}
                  data-sheet-thumb={idx}
                  className="group flex min-h-[44px] cursor-pointer flex-col overflow-hidden rounded-lg border text-left touch-manipulation select-none transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                  style={{
                    borderColor: isSelected
                      ? 'var(--w-accent)'
                      : 'var(--w-line)',
                    borderWidth: isSelected ? '1.5px' : '1px',
                    backgroundColor: 'var(--w-bg)',
                  }}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-200 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                    />
                  </div>
                  <span
                    className="truncate px-1.5 py-1 text-[10px] leading-tight"
                    style={{
                      color: isSelected ? 'var(--w-accent)' : 'var(--w-sub)',
                      fontWeight: isSelected ? 600 : 400,
                    }}
                  >
                    {pad2(idx + 1)} {photo.caption}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Sheet Footer */}
        <div className="flex shrink-0 items-center gap-2.5 border-t border-[var(--w-line)] bg-[var(--w-paper)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:px-5">
          <a
            href={hotel.primaryBooking.url}
            target="_blank"
            rel="noopener noreferrer"
            data-sheet-primary-link={hotel.id}
            aria-label={`於 ${hotel.primaryBooking.label} 查看 ${hotel.nameZh}`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-full px-5 text-[13px] font-medium whitespace-nowrap no-underline touch-manipulation select-none transition-[transform,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-88 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            style={{
              backgroundColor: 'var(--w-ink)',
              color: 'var(--w-bg)',
            }}
          >
            <span>{hotel.primaryBooking.label}</span>
            <span aria-hidden="true">↗</span>
          </a>
          {hotel.secondaryBooking && (
            <a
              href={hotel.secondaryBooking.url}
              target="_blank"
              rel="noopener noreferrer"
              data-sheet-secondary-link={hotel.id}
              aria-label={`於 ${hotel.secondaryBooking.label} 查看 ${hotel.nameZh}`}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-full border border-[var(--w-line)] bg-[var(--w-bg)] px-4 text-[13px] font-medium whitespace-nowrap text-[var(--w-sub)] no-underline touch-manipulation select-none transition-[transform,color,border-color] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-sub)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            >
              <span>{hotel.secondaryBooking.label}</span>
              <span aria-hidden="true" style={{ color: 'var(--w-accent)' }}>
                ↗
              </span>
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function HotelCompareTable({
  kaminoyamaHotels = [],
  zaoHotels,
  starredHotels,
}: HotelCompareTableProps) {
  const { state, toggleStar, toggleDismissed, clearDismissed, showToast } =
    useTripStore();
  const [compareRegion, setCompareRegion] = useState<CompareRegion>(() =>
    kaminoyamaHotels.length > 0 ? 'kaminoyama' : 'zao',
  );
  const [sortKey, setSortKey] = useState<CompareSortKey>('rank');
  const [starredOnly, setStarredOnly] = useState(false);
  const [halfBoardOnly, setHalfBoardOnly] = useState(false);
  const [privateOnsenOnly, setPrivateOnsenOnly] = useState(false);
  const [sheetHotelId, setSheetHotelId] = useState<string | null>(null);
  const [showDismissedList, setShowDismissedList] = useState(false);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const activeKaminoyamaCount = useMemo(
    () => kaminoyamaHotels.filter((h) => !state.dismissedItems[h.id]).length,
    [kaminoyamaHotels, state.dismissedItems],
  );

  const activeZaoCount = useMemo(
    () => zaoHotels.filter((h) => !state.dismissedItems[h.id]).length,
    [zaoHotels, state.dismissedItems],
  );

  const regionHotels = useMemo(
    () => (compareRegion === 'kaminoyama' ? kaminoyamaHotels : zaoHotels),
    [compareRegion, kaminoyamaHotels, zaoHotels],
  );

  const allCompareHotels = useMemo(
    () => [...kaminoyamaHotels, ...zaoHotels],
    [kaminoyamaHotels, zaoHotels],
  );

  const activeRegionHotels = useMemo(
    () => regionHotels.filter((h) => !state.dismissedItems[h.id]),
    [regionHotels, state.dismissedItems],
  );

  const dismissedRegionHotels = useMemo(
    () => regionHotels.filter((h) => Boolean(state.dismissedItems[h.id])),
    [regionHotels, state.dismissedItems],
  );

  const starredRegionHotels = useMemo(
    () =>
      starredHotels.filter(
        (h) => h.region === compareRegion && !state.dismissedItems[h.id],
      ),
    [starredHotels, compareRegion, state.dismissedItems],
  );

  const isKaminoyama = compareRegion === 'kaminoyama';
  const regionNoun = isKaminoyama ? '上山旅館' : '藏王酒店';

  const handleSelectRegion = useCallback((nextRegion: CompareRegion) => {
    setCompareRegion(nextRegion);
    setShowDismissedList(false);
  }, []);

  const rows = useMemo(() => {
    let filtered = starredOnly ? starredRegionHotels : activeRegionHotels;
    if (halfBoardOnly) {
      filtered = filtered.filter((h) => Boolean(h.hasHalfBoard));
    }
    if (privateOnsenOnly) {
      filtered = filtered.filter((h) => h.hasPrivateOnsen);
    }

    const copy = [...filtered];

    const effTotal = (h: HotelPickerItem) =>
      h.region === 'zao' &&
      halfBoardOnly &&
      typeof h.halfBoardTotalHkd === 'number'
        ? h.halfBoardTotalHkd
        : h.totalHkdMin;
    const effPppn = (h: HotelPickerItem) =>
      h.region === 'zao' &&
      halfBoardOnly &&
      typeof h.halfBoardTotalHkd === 'number'
        ? Math.round(h.halfBoardTotalHkd / h.guests / h.nights)
        : h.perPersonPerNightHkdMin;

    if (sortKey === 'price') {
      copy.sort(
        (a, b) =>
          effPppn(a) - effPppn(b) ||
          effTotal(a) - effTotal(b) ||
          (a.rank ?? 99) - (b.rank ?? 99),
      );
    } else if (sortKey === 'ropeway') {
      copy.sort(
        (a, b) =>
          a.ropewayMinutes - b.ropewayMinutes ||
          effPppn(a) - effPppn(b) ||
          (a.rank ?? 99) - (b.rank ?? 99),
      );
    } else {
      copy.sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
    }
    return copy;
  }, [
    starredOnly,
    starredRegionHotels,
    activeRegionHotels,
    halfBoardOnly,
    privateOnsenOnly,
    sortKey,
  ]);

  const lowestPppn = useMemo(() => {
    if (rows.length === 0) return Infinity;
    return Math.min(
      ...rows.map((r) =>
        r.region === 'zao' &&
        halfBoardOnly &&
        typeof r.halfBoardTotalHkd === 'number'
          ? Math.round(r.halfBoardTotalHkd / r.guests / r.nights)
          : r.perPersonPerNightHkdMin,
      ),
    );
  }, [rows, halfBoardOnly]);

  const activeSheetHotel = useMemo(
    () =>
      sheetHotelId
        ? allCompareHotels.find((h) => h.id === sheetHotelId) ?? null
        : null,
    [sheetHotelId, allCompareHotels],
  );

  const handleOpenSheet = useCallback(
    (hotelId: string, triggerEl: HTMLButtonElement | null) => {
      lastTriggerRef.current = triggerEl;
      setSheetHotelId(hotelId);
    },
    [],
  );

  const handleCloseSheet = useCallback(() => {
    setSheetHotelId(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const handleDismissHotel = useCallback(
    (hotel: HotelPickerItem, closeSheet = false) => {
      const wasDismissed = Boolean(state.dismissedItems[hotel.id]);
      toggleDismissed(hotel.id);
      if (closeSheet) {
        setSheetHotelId(null);
      }
      if (!wasDismissed) {
        showToast(`已唔要「${getShortHotelName(hotel.nameZh)}」，對比表已隱藏`);
      } else {
        showToast(`已還原「${getShortHotelName(hotel.nameZh)}」`);
      }
    },
    [state.dismissedItems, toggleDismissed, showToast],
  );

  const handleRestoreAllDismissed = useCallback(() => {
    if (dismissedRegionHotels.length === 0) return;
    clearDismissed(dismissedRegionHotels.map((h) => h.id));
    setShowDismissedList(false);
    showToast(`已還原全部${regionNoun}`);
  }, [dismissedRegionHotels, clearDismissed, showToast, regionNoun]);

  const handleResetFilters = useCallback(() => {
    setStarredOnly(false);
    setHalfBoardOnly(false);
    setPrivateOnsenOnly(false);
  }, []);

  const sortOptions: ReadonlyArray<{ id: CompareSortKey; label: string }> = [
    { id: 'rank', label: '推薦' },
    { id: 'price', label: '平至貴' },
    { id: 'ropeway', label: isKaminoyama ? '近車站' : '近纜車' },
  ];

  const hasActiveFilters = starredOnly || halfBoardOnly || privateOnsenOnly;

  return (
    <div data-hotel-compare-table="" className="min-w-0">
      {/* Region Switcher Row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="對比地區"
          className="flex flex-wrap items-center gap-1.5"
        >
          {kaminoyamaHotels.length > 0 && (
            <button
              type="button"
              onClick={() => handleSelectRegion('kaminoyama')}
              aria-pressed={compareRegion === 'kaminoyama'}
              data-compare-region="kaminoyama"
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3.5 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              style={
                compareRegion === 'kaminoyama'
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
              上山 1 晚一泊二食 ({activeKaminoyamaCount})
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSelectRegion('zao')}
            aria-pressed={compareRegion === 'zao'}
            data-compare-region="zao"
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3.5 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            style={
              compareRegion === 'zao'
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
            藏王 2 晚 ({activeZaoCount})
          </button>
        </div>

        <div
          role="group"
          aria-label="對比排序"
          className="flex flex-wrap items-center gap-1.5"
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
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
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

      {/* Filter Pills Row */}
      <div
        role="group"
        aria-label="對比篩選"
        className="mb-3 flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          onClick={() => setStarredOnly((prev) => !prev)}
          aria-pressed={starredOnly}
          data-compare-scope={starredOnly ? 'starred' : 'all'}
          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3.5 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
          style={
            starredOnly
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
          {starredRegionHotels.length > 0
            ? `只看心水 (${starredRegionHotels.length})`
            : '只看心水'}
        </button>

        <button
          type="button"
          onClick={() => setHalfBoardOnly((prev) => !prev)}
          aria-pressed={halfBoardOnly}
          data-compare-halfboard=""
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
                }
          }
        >
          只看一泊二食
        </button>

        <button
          type="button"
          onClick={() => setPrivateOnsenOnly((prev) => !prev)}
          aria-pressed={privateOnsenOnly}
          data-compare-private-onsen=""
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
                }
          }
        >
          只看私湯
        </button>
      </div>

      {/* Fixed-Left-Column Washi Table (iOS Safari border-separate solid mask) */}
      {rows.length === 0 ? (
        <div
          data-compare-empty=""
          className="rounded-2xl border border-[var(--w-line)] bg-[var(--w-paper)] px-6 py-14 text-center"
        >
          <p className="font-serif text-base text-[var(--w-sub)]">
            {activeRegionHotels.length === 0 && dismissedRegionHotels.length > 0
              ? `全部${regionNoun}已標為「唔要」`
              : starredOnly && starredRegionHotels.length === 0
                ? `尚未選擇${regionNoun}心水`
                : `目前篩選未有相符${regionNoun}`}
          </p>
          {activeRegionHotels.length === 0 && dismissedRegionHotels.length > 0 ? (
            <button
              type="button"
              onClick={handleRestoreAllDismissed}
              data-compare-restore-all=""
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--w-ink)] px-5 text-xs font-medium text-[var(--w-ink)] touch-manipulation select-none transition-[transform,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            >
              還原全部{regionNoun} ({dismissedRegionHotels.length})
            </button>
          ) : hasActiveFilters ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--w-ink)] px-5 text-xs font-medium text-[var(--w-ink)] touch-manipulation select-none transition-[transform,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            >
              顯示全部{regionNoun}
            </button>
          ) : null}
        </div>
      ) : (
        <div
          data-compare-scroll=""
          className="overflow-x-auto rounded-2xl border border-[var(--w-line)] bg-[var(--w-paper)] [-webkit-overflow-scrolling:touch]"
        >
          <table className="w-full min-w-[740px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[11px] font-medium tracking-[0.04em] text-[var(--w-faint)]">
                <th
                  scope="col"
                  className="sticky left-0 z-20 w-[108px] min-w-[108px] max-w-[108px] border-r border-b border-[var(--w-line)] bg-[var(--w-paper)] px-2.5 py-2.5 font-medium sm:w-[120px] sm:min-w-[120px] sm:max-w-[120px]"
                  style={{
                    boxShadow: '6px 0 12px -8px rgba(28, 27, 25, 0.22)',
                  }}
                >
                  {regionNoun}
                </th>
                {isKaminoyama && (
                  <th
                    scope="col"
                    className="border-b border-[var(--w-line)] bg-[var(--w-paper)] px-2 py-2.5 font-medium whitespace-nowrap"
                  >
                    入住
                  </th>
                )}
                <th
                  scope="col"
                  className="border-b border-[var(--w-line)] bg-[var(--w-paper)] px-2.5 py-2.5 text-right font-medium whitespace-nowrap"
                >
                  每人每晚
                </th>
                <th
                  scope="col"
                  className="border-b border-[var(--w-line)] bg-[var(--w-paper)] px-2.5 py-2.5 text-right font-medium whitespace-nowrap"
                >
                  {isKaminoyama ? '1 晚總價' : '2 晚總價'}
                </th>
                <th
                  scope="col"
                  className="border-b border-[var(--w-line)] bg-[var(--w-paper)] px-2.5 py-2.5 font-medium whitespace-nowrap"
                >
                  私湯
                </th>
                <th
                  scope="col"
                  className="border-b border-[var(--w-line)] bg-[var(--w-paper)] px-2.5 py-2.5 font-medium whitespace-nowrap"
                >
                  {isKaminoyama ? '交通' : '纜車'}
                </th>
                <th
                  scope="col"
                  className="border-b border-[var(--w-line)] bg-[var(--w-paper)] px-2.5 py-2.5 font-medium whitespace-nowrap"
                >
                  {isKaminoyama ? '餐食（一泊二食）' : '餐食'}
                </th>
                <th
                  scope="col"
                  className="border-b border-[var(--w-line)] bg-[var(--w-paper)] py-2.5 pr-3 pl-2.5 text-right font-medium whitespace-nowrap"
                >
                  心水 · 唔要 · 連結
                </th>
              </tr>
            </thead>

            <tbody className="text-[13px]">
              {rows.map((hotel, rowIdx) => {
                const isLast = rowIdx === rows.length - 1;
                const rowBorder = isLast
                  ? ''
                  : 'border-b border-[var(--w-line)]';
                const starred = Boolean(state.starredItems[hotel.id]);
                const useHbPrice =
                  hotel.region === 'zao' &&
                  halfBoardOnly &&
                  typeof hotel.halfBoardTotalHkd === 'number';
                const rowPppnMin = useHbPrice
                  ? Math.round(
                      (hotel.halfBoardTotalHkd as number) /
                        hotel.guests /
                        hotel.nights,
                    )
                  : hotel.perPersonPerNightHkdMin;
                const rowPppnMax = useHbPrice
                  ? rowPppnMin
                  : hotel.perPersonPerNightHkdMax;
                const rowTotalMin = useHbPrice
                  ? (hotel.halfBoardTotalHkd as number)
                  : hotel.totalHkdMin;
                const rowTotalMax = useHbPrice
                  ? (hotel.halfBoardTotalHkd as number)
                  : hotel.totalHkdMax;
                const isCheapest = rowPppnMin === lowestPppn;
                const thumb = hotel.photos[0];
                const shortName = getShortHotelName(hotel.nameZh);
                const pppn = formatHkdRange(rowPppnMin, rowPppnMax);
                const total = formatHkdRange(rowTotalMin, rowTotalMax);
                const mealCellText =
                  hotel.region === 'kaminoyama'
                    ? hotel.halfBoardNote || hotel.mealPlan
                    : useHbPrice && hotel.halfBoardNote
                      ? `一泊二食 · ${hotel.halfBoardNote}`
                      : hotel.mealPlan;

                return (
                  <tr key={hotel.id} data-compare-row={hotel.id}>
                    {/* Solid-Masked Sticky Column: Thumbnail on Top + Hotel Name Underneath */}
                    <th
                      scope="row"
                      className={`sticky left-0 z-20 w-[108px] min-w-[108px] max-w-[108px] overflow-hidden border-r border-[var(--w-line)] bg-[var(--w-paper)] px-2.5 py-2.5 align-top font-normal sm:w-[120px] sm:min-w-[120px] sm:max-w-[120px] ${rowBorder}`}
                      style={{
                        boxShadow: '6px 0 12px -8px rgba(28, 27, 25, 0.22)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={(e) =>
                          handleOpenSheet(hotel.id, e.currentTarget)
                        }
                        aria-label={`查看 ${hotel.nameZh} 全 ${hotel.photos.length} 張相片`}
                        data-compare-photo-trigger={hotel.id}
                        className="group flex min-h-[44px] w-full cursor-pointer flex-col items-start text-left touch-manipulation select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                      >
                        {thumb && (
                          <div className="relative h-[52px] w-full overflow-hidden rounded-lg border border-[var(--w-line)] bg-[var(--w-bg)] sm:h-[60px]">
                            <img
                              src={thumb.src}
                              alt={hotel.nameZh}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-200 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.04]"
                            />
                            <span className="pointer-events-none absolute right-1 bottom-1 rounded-full bg-black/70 px-1.5 py-[1px] font-mono text-[9.5px] leading-tight tabular-nums text-white">
                              {hotel.photos.length}圖
                            </span>
                          </div>
                        )}
                        <span className="mt-1.5 block w-full font-serif text-[12px] font-semibold leading-snug text-[var(--w-ink)] break-words transition-colors duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[var(--w-accent)]">
                          {shortName}
                        </span>
                      </button>
                    </th>

                    {/* Kaminoyama Check-in Date */}
                    {isKaminoyama && (
                      <td className={`px-2 py-3 whitespace-nowrap ${rowBorder}`}>
                        <span
                          className="inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums"
                          style={{
                            backgroundColor: 'var(--w-accent-soft)',
                            color: 'var(--w-accent)',
                          }}
                        >
                          {formatShortCheckIn(hotel.checkIn)}
                        </span>
                      </td>
                    )}

                    {/* Per Person Per Night */}
                    <td
                      data-compare-pppn={hotel.id}
                      className={`px-2.5 py-3 text-right font-mono text-[12.5px] font-semibold tabular-nums whitespace-nowrap ${rowBorder}`}
                      style={{
                        color: isCheapest ? 'var(--w-accent)' : 'var(--w-ink)',
                      }}
                    >
                      {pppn}
                    </td>

                    {/* Stay Total (2 Adults) */}
                    <td
                      data-compare-total={hotel.id}
                      className={`px-2.5 py-3 text-right font-mono text-xs tabular-nums whitespace-nowrap text-[var(--w-sub)] ${rowBorder}`}
                    >
                      {total}
                    </td>

                    {/* Private Onsen */}
                    <td
                      className={`px-2.5 py-3 text-xs whitespace-nowrap ${rowBorder}`}
                    >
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

                    {/* Station / Ropeway Access */}
                    <td
                      className={`px-2.5 py-3 text-xs whitespace-nowrap text-[var(--w-sub)] ${rowBorder}`}
                    >
                      {hotel.ropewayDistance.replace(/^纜車\s*/, '')}
                    </td>

                    {/* Meal Plan */}
                    <td
                      className={`px-2.5 py-3 text-xs whitespace-nowrap ${
                        hotel.hasHalfBoard
                          ? 'font-medium text-[var(--w-ink)]'
                          : 'text-[var(--w-sub)]'
                      } ${rowBorder}`}
                    >
                      {mealCellText}
                    </td>

                    {/* Heart + Dismiss + Links */}
                    <td
                      className={`py-2.5 pr-3 pl-2.5 text-right whitespace-nowrap ${rowBorder}`}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleStar(hotel.id)}
                          aria-pressed={starred}
                          aria-label={`${starred ? '取消心水' : '加入心水'} ${hotel.nameZh}`}
                          data-compare-star={hotel.id}
                          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border px-2 text-xs touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                          style={
                            starred
                              ? {
                                  borderColor: 'var(--w-accent)',
                                  backgroundColor: 'var(--w-accent)',
                                  color: 'var(--w-accent-ink)',
                                }
                              : {
                                  borderColor: 'var(--w-line)',
                                  backgroundColor: 'var(--w-bg)',
                                  color: 'var(--w-sub)',
                                }
                          }
                        >
                          <HeartMiniIcon filled={starred} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDismissHotel(hotel)}
                          aria-label={`唔要 ${hotel.nameZh}`}
                          data-compare-dismiss={hotel.id}
                          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-full border border-[var(--w-line)] bg-[var(--w-bg)] px-2.5 text-xs text-[var(--w-sub)] touch-manipulation select-none transition-[transform,color,border-color] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-sub)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                        >
                          <DismissMiniIcon />
                          <span>唔要</span>
                        </button>

                        <a
                          href={hotel.primaryBooking.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-compare-trip-link={hotel.id}
                          data-compare-primary-link={hotel.id}
                          aria-label={`於 ${hotel.primaryBooking.label} 查看 ${hotel.nameZh}`}
                          className="inline-flex min-h-[44px] items-center rounded-full px-2.5 text-xs font-medium whitespace-nowrap no-underline touch-manipulation select-none transition-[transform,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                          style={{
                            backgroundColor: 'var(--w-ink)',
                            color: 'var(--w-bg)',
                          }}
                        >
                          {formatCompareBookingLabel(
                            hotel.primaryBooking.label,
                          )}{' '}
                          ↗
                        </a>

                        {hotel.secondaryBooking && (
                          <a
                            href={hotel.secondaryBooking.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-compare-secondary-link={hotel.id}
                            aria-label={`於 ${hotel.secondaryBooking.label} 查看 ${hotel.nameZh}`}
                            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--w-line)] px-2.5 text-xs whitespace-nowrap text-[var(--w-sub)] no-underline touch-manipulation select-none transition-[transform,color,border-color] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-sub)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                          >
                            {formatCompareBookingLabel(
                              hotel.secondaryBooking.label,
                            )}{' '}
                            ↗
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {rows.length > 0 && (
        <p className="mt-2.5 text-[11px] text-[var(--w-faint)] sm:hidden">
          點酒店縮圖彈出全部相片 · 左右滑動對比
        </p>
      )}

      {/* Quiet Collapsible Restore Bar for Dismissed Hotels */}
      {dismissedRegionHotels.length > 0 && rows.length > 0 && (
        <div
          data-compare-dismissed-bar=""
          className="mt-4 rounded-xl border border-[var(--w-line)] bg-[var(--w-paper)] px-3.5 py-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowDismissedList((prev) => !prev)}
              aria-expanded={showDismissedList}
              data-compare-dismissed-toggle=""
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-xs text-[var(--w-sub)] touch-manipulation select-none transition-colors motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            >
              <span>
                已隱藏 {dismissedRegionHotels.length} 間「唔要」的{regionNoun}
              </span>
              <span aria-hidden="true" className="text-[10px]">
                {showDismissedList ? '▴' : '▾'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRestoreAllDismissed}
              data-compare-restore-all=""
              className="inline-flex min-h-[44px] cursor-pointer items-center text-xs font-medium text-[var(--w-ink)] underline underline-offset-4 decoration-[var(--w-line)] touch-manipulation select-none transition-opacity motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            >
              全部還原
            </button>
          </div>

          {showDismissedList && (
            <div
              data-compare-dismissed-list=""
              className="mt-2 flex flex-wrap gap-1.5 border-t border-[var(--w-line)] pt-2.5"
            >
              {dismissedRegionHotels.map((hotel) => (
                <button
                  key={hotel.id}
                  type="button"
                  onClick={() => handleDismissHotel(hotel)}
                  data-restore-hotel={hotel.id}
                  aria-label={`還原 ${hotel.nameZh}`}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--w-line)] bg-[var(--w-bg)] px-3 text-xs text-[var(--w-sub)] touch-manipulation select-none transition-colors motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                >
                  <span>{getShortHotelName(hotel.nameZh)}</span>
                  <span aria-hidden="true" className="text-[var(--w-accent)]">
                    ↺
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bottom Photo Sheet (Hero Carousel + 3-Col Thumbnail Grid) */}
      <AnimatePresence>
        {activeSheetHotel && (
          <ComparePhotoSheet
            key={activeSheetHotel.id}
            hotel={activeSheetHotel}
            starred={Boolean(state.starredItems[activeSheetHotel.id])}
            dismissed={Boolean(state.dismissedItems[activeSheetHotel.id])}
            onToggleStar={() => toggleStar(activeSheetHotel.id)}
            onDismiss={() => handleDismissHotel(activeSheetHotel, true)}
            onClose={handleCloseSheet}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default HotelCompareTable;
