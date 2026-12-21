import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EASE_OUT_EXPO } from '../../lib/motion';
import type { PlacePhoto } from '../../types/trip';

export interface PlacePhotoSheetProps {
  placeName: string;
  photos: PlacePhoto[];
  initialIndex?: number;
  open: boolean;
  onClose: () => void;
}

const SWIPE_THRESHOLD_PX = 36;
const DRAG_CLAMP_PX = 48;
const DISMISS_SWIPE_PX = 64;

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

function clampIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(total - 1, Math.trunc(index)));
}

function CloseIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" />
    </svg>
  );
}

export function PlacePhotoSheet({
  placeName,
  photos,
  initialIndex = 0,
  open,
  onClose,
}: PlacePhotoSheetProps) {
  const prefersReducedMotion = useReducedMotion();
  const safePhotos = photos ?? [];
  const total = safePhotos.length;
  const isVisible = open && total > 0;

  const [activeIndex, setActiveIndex] = useState(() =>
    clampIndex(initialIndex, total),
  );
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [sheetDragY, setSheetDragY] = useState(0);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const filmstripRef = useRef<HTMLDivElement>(null);
  const stageTouchRef = useRef<{ x: number; y: number } | null>(null);
  const headerTouchRef = useRef<{ x: number; y: number } | null>(null);
  const initialIndexRef = useRef(initialIndex);
  initialIndexRef.current = initialIndex;

  const clampedIndex = clampIndex(activeIndex, total);
  const currentPhoto = total > 0 ? safePhotos[clampedIndex] : null;

  const centerThumbInStrip = useCallback(
    (strip: HTMLDivElement | null, idx: number, instant = false) => {
      if (!strip) return;
      const track =
        strip.firstElementChild instanceof HTMLElement &&
        strip.firstElementChild.dataset.stripTrack === 'true'
          ? strip.firstElementChild
          : strip;
      const target = track.children[idx] as HTMLElement | undefined;
      if (!target) return;
      const stripWidth = strip.clientWidth;
      if (stripWidth <= 0) return;
      const stripRect = strip.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const targetLeftInStrip =
        targetRect.left - stripRect.left + strip.scrollLeft;
      const nextLeft = Math.max(
        0,
        targetLeftInStrip - (stripWidth - targetRect.width) / 2,
      );
      if (typeof strip.scrollTo === 'function') {
        strip.scrollTo({
          left: nextLeft,
          behavior: instant || prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [prefersReducedMotion],
  );

  // Sync active index whenever the sheet opens or initialIndex updates.
  useEffect(() => {
    if (!isVisible) return;
    setActiveIndex(clampIndex(initialIndex, total));
    setDragOffsetX(0);
    setSheetDragY(0);
  }, [isVisible, initialIndex, total]);

  const goTo = useCallback(
    (nextIndex: number) => {
      if (total <= 1) return;
      const wrapped = ((nextIndex % total) + total) % total;
      setActiveIndex(wrapped);
    },
    [total],
  );

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (((prev - 1) % total) + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  // Keep active thumbnail centered inside the bottom filmstrip.
  useEffect(() => {
    if (!isVisible || total <= 1) return;
    centerThumbInStrip(filmstripRef.current, clampedIndex);
  }, [isVisible, total, clampedIndex, centerThumbInStrip]);

  // Body scroll lock & focus management strictly scoped to open/close transitions.
  useEffect(() => {
    if (!isVisible || typeof document === 'undefined') return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const startIdx = clampIndex(initialIndexRef.current, total);
    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
      centerThumbInStrip(filmstripRef.current, startIdx, true);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      const returnFocusTo = previousFocusRef.current;
      previousFocusRef.current = null;
      if (returnFocusTo && document.contains(returnFocusTo)) {
        window.requestAnimationFrame(() => {
          returnFocusTo.focus();
        });
      }
    };
  }, [isVisible, total, centerThumbInStrip]);

  // Keyboard navigation while sheet is open.
  useEffect(() => {
    if (!isVisible || typeof window === 'undefined') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'Home' && total > 1) {
        event.preventDefault();
        setActiveIndex(0);
      } else if (event.key === 'End' && total > 1) {
        event.preventDefault();
        setActiveIndex(total - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVisible, onClose, goPrev, goNext, total]);

  const handleStageTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (total <= 1 || event.touches.length !== 1) return;
    const touch = event.touches[0];
    stageTouchRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleStageTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const start = stageTouchRef.current;
    if (!start || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (
      !prefersReducedMotion &&
      Math.abs(dx) > 10 &&
      Math.abs(dx) > Math.abs(dy) * 1.15
    ) {
      setDragOffsetX(
        Math.max(-DRAG_CLAMP_PX, Math.min(DRAG_CLAMP_PX, dx * 0.45)),
      );
    }
  };

  const handleStageTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = stageTouchRef.current;
    stageTouchRef.current = null;
    setDragOffsetX(0);

    if (!start || event.changedTouches.length === 0) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (
      Math.abs(dx) >= SWIPE_THRESHOLD_PX &&
      Math.abs(dx) > Math.abs(dy) * 1.15
    ) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handleStageTouchCancel = () => {
    stageTouchRef.current = null;
    setDragOffsetX(0);
  };

  const handleHeaderTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    headerTouchRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleHeaderTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const start = headerTouchRef.current;
    if (!start || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (!prefersReducedMotion && dy > 8 && dy > Math.abs(dx) * 1.2) {
      setSheetDragY(Math.min(120, dy * 0.55));
    }
  };

  const handleHeaderTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = headerTouchRef.current;
    headerTouchRef.current = null;
    setSheetDragY(0);
    if (!start || event.changedTouches.length === 0) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (dy >= DISMISS_SWIPE_PX && dy > Math.abs(dx) * 1.3) {
      onClose();
    }
  };

  const handleHeaderTouchCancel = () => {
    headerTouchRef.current = null;
    setSheetDragY(0);
  };

  if (typeof document === 'undefined') {
    return null;
  }

  const counterIndex = padTwo(clampedIndex + 1);
  const counterTotal = padTwo(total);

  return createPortal(
    <AnimatePresence initial={false}>
      {isVisible && currentPhoto && (
        <motion.div
          key="place-photo-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${placeName} 相片集`}
          data-place-photo-sheet=""
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.08 : 0.18,
            ease: EASE_OUT_EXPO,
          }}
          onClick={(event) => {
            event.stopPropagation();
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
          className="fixed inset-0 z-[1200] flex items-end justify-center sm:items-center sm:p-5"
          style={{ backgroundColor: 'rgba(13, 17, 23, 0.68)' }}
        >
          <motion.div
            key="place-photo-sheet-panel"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0.96, y: '100%' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: sheetDragY }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0.96, y: '100%' }
            }
            transition={
              sheetDragY > 0
                ? { duration: 0 }
                : {
                    duration: prefersReducedMotion ? 0.08 : 0.24,
                    ease: EASE_OUT_EXPO,
                  }
            }
            onClick={(event) => event.stopPropagation()}
            className="flex h-[94dvh] max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[20px] border border-[var(--w-line)] bg-[var(--w-paper)] text-[var(--w-ink)] sm:h-[min(90dvh,820px)] sm:max-h-[90dvh] sm:rounded-2xl"
            style={{ boxShadow: 'var(--w-shadow)' }}
          >
            {/* Mobile Drag Handle & Washi Editorial Header */}
            <div
              onTouchStart={handleHeaderTouchStart}
              onTouchMove={handleHeaderTouchMove}
              onTouchEnd={handleHeaderTouchEnd}
              onTouchCancel={handleHeaderTouchCancel}
              className="shrink-0 border-b border-[var(--w-line)] px-4 pt-2 pb-2.5 sm:px-6 sm:pt-3.5 sm:pb-3"
            >
              <div
                aria-hidden="true"
                className="mx-auto mb-2 h-1 w-9 rounded-full bg-[var(--w-line)] sm:hidden"
              />

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-serif text-[16px] font-semibold leading-snug text-[var(--w-ink)] sm:text-lg">
                    {placeName}
                  </h2>
                  <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[var(--w-sub)]">
                    <span>全部 {total} 張實景相片</span>
                  </div>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onClose();
                  }}
                  data-place-photo-sheet-close=""
                  aria-label="關閉相片檢視"
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--w-line)] bg-[var(--w-bg)] px-3.5 text-xs font-medium tracking-[0.03em] text-[var(--w-ink)] touch-manipulation select-none transition-[transform,background-color,border-color] duration-150 motion-reduce:transition-none motion-reduce:transform-none active:scale-[0.96] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--w-hover-bg)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-sub)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                >
                  <CloseIcon />
                  <span>關閉</span>
                </button>
              </div>
            </div>

            {/* Hero Photo Stage (aspect-[4/3] + object-contain + swipe + prev/next) */}
            <div
              data-place-photo-sheet-stage=""
              className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[var(--w-map)] px-3 py-3 sm:px-16 sm:py-5"
              style={{ touchAction: 'pan-y' }}
              onTouchStart={handleStageTouchStart}
              onTouchMove={handleStageTouchMove}
              onTouchEnd={handleStageTouchEnd}
              onTouchCancel={handleStageTouchCancel}
            >
              {total > 1 && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    goPrev();
                  }}
                  data-place-photo-sheet-prev=""
                  aria-label="上一張相片"
                  className="absolute top-1/2 left-2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--w-line)] bg-[var(--w-glass)] font-mono text-sm leading-none text-[var(--w-ink)] touch-manipulation select-none transition-[transform,background-color,border-color] duration-150 motion-reduce:transition-none motion-reduce:transform-none active:scale-[0.94] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--w-paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:left-3.5"
                  style={{ boxShadow: 'var(--w-shadow-sm)' }}
                >
                  ←
                </button>
              )}

              <motion.div
                key={`place-photo-${clampedIndex}-${currentPhoto.src}`}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0.72 }
                }
                animate={{ opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.16,
                  ease: EASE_OUT_EXPO,
                }}
                className="relative flex aspect-[4/3] max-h-full w-full max-w-[min(100%,calc(56dvh*4/3))] items-center justify-center overflow-hidden rounded-xl border border-[var(--w-line)] bg-[var(--w-bg)]"
                style={{ boxShadow: 'var(--w-shadow-sm)' }}
              >
                <img
                  src={currentPhoto.src}
                  alt={`${placeName} — ${currentPhoto.caption}`}
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-contain select-none transition-transform duration-150 ease-out motion-reduce:transition-none"
                  style={
                    dragOffsetX !== 0
                      ? {
                          transform: `translate3d(${dragOffsetX}px, 0, 0)`,
                          transitionDuration: '0ms',
                        }
                      : undefined
                  }
                />
              </motion.div>

              {total > 1 && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    goNext();
                  }}
                  data-place-photo-sheet-next=""
                  aria-label="下一張相片"
                  className="absolute top-1/2 right-2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--w-line)] bg-[var(--w-glass)] font-mono text-sm leading-none text-[var(--w-ink)] touch-manipulation select-none transition-[transform,background-color,border-color] duration-150 motion-reduce:transition-none motion-reduce:transform-none active:scale-[0.94] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--w-paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:right-3.5"
                  style={{ boxShadow: 'var(--w-shadow-sm)' }}
                >
                  →
                </button>
              )}
            </div>

            {/* Editorial Caption & Mono Tabular Counter */}
            <div
              aria-live="polite"
              className="flex shrink-0 items-baseline justify-between gap-3 border-t border-[var(--w-line)] bg-[var(--w-paper)] px-4 py-2.5 sm:px-6 sm:py-3"
            >
              <div className="flex min-w-0 items-baseline gap-2.5">
                <span
                  data-place-photo-sheet-counter=""
                  className="shrink-0 font-mono text-xs font-medium tabular-nums tracking-[0.04em] text-[var(--w-sub)]"
                >
                  <span className="text-[var(--w-accent)]">{counterIndex}</span>
                  <span className="text-[var(--w-faint)]">
                    {' '}
                    / {counterTotal}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xs text-[var(--w-line)]"
                >
                  ·
                </span>
                <p className="min-w-0 font-serif text-sm font-medium leading-snug text-[var(--w-ink)] break-words sm:text-[15px]">
                  {currentPhoto.caption}
                </p>
              </div>
            </div>

            {/* Clickable Bottom Thumbnail Filmstrip (All 10+ Photos) */}
            {total > 1 && (
              <div className="shrink-0 border-t border-[var(--w-line)] bg-[var(--w-bg)] px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:px-6 sm:pt-3">
                <div
                  ref={filmstripRef}
                  role="group"
                  aria-label={`${placeName} 全部 ${total} 張相片縮圖`}
                  data-place-photo-sheet-strip=""
                  className="no-scrollbar mx-auto max-w-full overflow-x-auto"
                  style={{ overscrollBehaviorX: 'contain' }}
                >
                  <div
                    data-strip-track="true"
                    className="mx-auto flex w-max items-center gap-2 py-0.5"
                  >
                    {safePhotos.map((photo, idx) => {
                      const isActive = idx === clampedIndex;
                      return (
                        <button
                          key={`sheet-thumb-${idx}-${photo.src}`}
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            goTo(idx);
                          }}
                          aria-pressed={isActive}
                          aria-label={`切換至第 ${idx + 1} 張相片：${photo.caption}`}
                          data-place-photo-sheet-thumb={idx}
                          className={`relative h-[52px] w-[69px] shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-[var(--w-map)] p-0 touch-manipulation select-none transition-[transform,opacity,border-color] duration-150 motion-reduce:transition-none motion-reduce:transform-none active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:h-[58px] sm:w-[77px] ${
                            isActive
                              ? 'border-[var(--w-accent)] opacity-100'
                              : 'border-[var(--w-line)] opacity-55 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-95 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-sub)]'
                          }`}
                          style={
                            isActive
                              ? { boxShadow: '0 0 0 1px var(--w-accent)' }
                              : undefined
                          }
                        >
                          <img
                            src={photo.src}
                            alt={`${placeName} ${photo.caption}`}
                            loading={idx < 6 || isActive ? 'eager' : 'lazy'}
                            decoding="async"
                            draggable={false}
                            className="h-full w-full object-cover"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-1 bottom-1 rounded px-1 py-px font-mono text-[9px] leading-tight tabular-nums"
                            style={{
                              backgroundColor: isActive
                                ? 'var(--w-accent)'
                                : 'rgba(20, 19, 17, 0.65)',
                              color: isActive
                                ? 'var(--w-accent-ink)'
                                : '#FDFBF7',
                            }}
                          >
                            {padTwo(idx + 1)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default PlacePhotoSheet;
