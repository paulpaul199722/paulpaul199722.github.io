import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_OUT_EXPO } from '../../lib/motion';
import type { HotelPhoto } from '../../types/trip';

export interface HotelPhotoCarouselProps {
  hotelId: string;
  hotelName: string;
  photos: HotelPhoto[];
  eager?: boolean;
  className?: string;
}

const SWIPE_THRESHOLD_PX = 36;
const DRAG_CLAMP_PX = 36;

function CloseIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" />
    </svg>
  );
}

export function HotelPhotoCarousel({
  hotelId,
  hotelName,
  photos,
  eager = false,
  className = '',
}: HotelPhotoCarouselProps) {
  const safePhotos = photos.length > 0 ? photos : [];
  const total = safePhotos.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [lightboxDragX, setLightboxDragX] = useState(0);

  const stageTriggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const thumbStripRef = useRef<HTMLDivElement>(null);
  const lightboxStripRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipedRecentlyRef = useRef(false);
  const lightboxTouchStartRef = useRef<{ x: number; y: number } | null>(null);
  const hasInteractedRef = useRef(false);

  const clampedIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;
  const currentPhoto = total > 0 ? safePhotos[clampedIndex] : null;

  const centerThumbInStrip = useCallback(
    (strip: HTMLDivElement | null, idx: number) => {
      if (!strip) return;
      const target = strip.children[idx] as HTMLElement | undefined;
      if (!target) return;
      const targetLeft = target.offsetLeft;
      const targetWidth = target.offsetWidth;
      const stripWidth = strip.clientWidth;
      if (stripWidth <= 0) return;
      const nextLeft = Math.max(
        0,
        targetLeft - (stripWidth - targetWidth) / 2,
      );
      strip.scrollTo({ left: nextLeft, behavior: 'smooth' });
    },
    [],
  );

  const goTo = useCallback(
    (nextIndex: number) => {
      if (total <= 1) return;
      hasInteractedRef.current = true;
      const wrapped = ((nextIndex % total) + total) % total;
      setActiveIndex(wrapped);
    },
    [total],
  );

  const goPrev = useCallback(() => {
    goTo(clampedIndex - 1);
  }, [clampedIndex, goTo]);

  const goNext = useCallback(() => {
    goTo(clampedIndex + 1);
  }, [clampedIndex, goTo]);

  useEffect(() => {
    if (!hasInteractedRef.current) return;
    centerThumbInStrip(thumbStripRef.current, clampedIndex);
    if (lightboxOpen) {
      centerThumbInStrip(lightboxStripRef.current, clampedIndex);
    }
  }, [clampedIndex, lightboxOpen, centerThumbInStrip]);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    setLightboxDragX(0);
    window.requestAnimationFrame(() => {
      stageTriggerRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!lightboxOpen || typeof document === 'undefined') return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
      centerThumbInStrip(lightboxStripRef.current, clampedIndex);
    });

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen, clampedIndex, centerThumbInStrip, closeLightbox, goPrev, goNext]);

  const handleStageTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (total <= 1 || event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    swipedRecentlyRef.current = false;
  };

  const handleStageTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    if (!start || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      swipedRecentlyRef.current = true;
      setDragOffsetX(Math.max(-DRAG_CLAMP_PX, Math.min(DRAG_CLAMP_PX, dx * 0.45)));
    }
  };

  const handleStageTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    setDragOffsetX(0);

    if (!start || event.changedTouches.length === 0) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * 1.15) {
      swipedRecentlyRef.current = true;
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handleStageTouchCancel = () => {
    touchStartRef.current = null;
    setDragOffsetX(0);
  };

  const handleOpenLightbox = () => {
    if (swipedRecentlyRef.current) {
      swipedRecentlyRef.current = false;
      return;
    }
    if (currentPhoto) {
      setLightboxOpen(true);
    }
  };

  const handleStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    }
  };

  const handleLightboxTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (total <= 1 || event.touches.length !== 1) return;
    const touch = event.touches[0];
    lightboxTouchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLightboxTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const start = lightboxTouchStartRef.current;
    if (!start || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      setLightboxDragX(Math.max(-44, Math.min(44, dx * 0.45)));
    }
  };

  const handleLightboxTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = lightboxTouchStartRef.current;
    lightboxTouchStartRef.current = null;
    setLightboxDragX(0);
    if (!start || event.changedTouches.length === 0) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * 1.15) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  if (!currentPhoto) {
    return (
      <div
        className={`flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-[var(--w-line)] bg-[var(--w-map)] text-xs text-[var(--w-faint)] sm:aspect-[16/10] ${className}`}
      >
        暫無相片
      </div>
    );
  }

  const counterText = `${clampedIndex + 1} / ${total}`;

  return (
    <div
      className={`w-full min-w-0 ${className}`}
      data-hotel-carousel={hotelId}
      onKeyDown={handleStageKeyDown}
    >
      {/* Full-bleed Photo Hero (4:3 mobile, 16:10 desktop) */}
      <div
        className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[var(--w-line)] bg-[var(--w-map)] sm:aspect-[16/10]"
        style={{ touchAction: 'pan-y' }}
        onTouchStart={handleStageTouchStart}
        onTouchMove={handleStageTouchMove}
        onTouchEnd={handleStageTouchEnd}
        onTouchCancel={handleStageTouchCancel}
      >
        <button
          ref={stageTriggerRef}
          type="button"
          onClick={handleOpenLightbox}
          data-carousel-trigger={hotelId}
          aria-label={`放大檢視 ${hotelName} 相片：${currentPhoto.caption}（第 ${clampedIndex + 1} 張，共 ${total} 張）`}
          className="block h-full w-full cursor-zoom-in overflow-hidden bg-transparent p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--w-accent)]"
        >
          <img
            src={currentPhoto.src}
            alt={`${hotelName} — ${currentPhoto.caption}`}
            loading={eager || clampedIndex > 0 ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            className="h-full w-full object-cover select-none transition-transform duration-200 ease-out"
            style={
              dragOffsetX !== 0
                ? { transform: `translate3d(${dragOffsetX}px, 0, 0)` }
                : undefined
            }
          />
        </button>

        {/* Minimal Prev / Next Buttons (44px touch target) */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                goPrev();
              }}
              data-carousel-prev={hotelId}
              aria-label={`上一張 ${hotelName} 相片`}
              className="absolute top-1/2 left-1.5 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full touch-manipulation select-none transition-transform duration-100 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--w-accent)]"
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full border font-mono text-sm leading-none text-[#FDFBF7] transition-colors duration-150 hover:bg-black/80"
                style={{
                  backgroundColor: 'rgba(20, 19, 17, 0.58)',
                  borderColor: 'rgba(255, 255, 255, 0.22)',
                  backdropFilter: 'blur(4px)',
                  WebkitBackdropFilter: 'blur(4px)',
                }}
              >
                ←
              </span>
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                goNext();
              }}
              data-carousel-next={hotelId}
              aria-label={`下一張 ${hotelName} 相片`}
              className="absolute top-1/2 right-1.5 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full touch-manipulation select-none transition-transform duration-100 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--w-accent)]"
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full border font-mono text-sm leading-none text-[#FDFBF7] transition-colors duration-150 hover:bg-black/80"
                style={{
                  backgroundColor: 'rgba(20, 19, 17, 0.58)',
                  borderColor: 'rgba(255, 255, 255, 0.22)',
                  backdropFilter: 'blur(4px)',
                  WebkitBackdropFilter: 'blur(4px)',
                }}
              >
                →
              </span>
            </button>
          </>
        )}

        {/* Bottom-Right Subtle Counter & Caption Pill */}
        <div
          data-carousel-caption={hotelId}
          aria-live="polite"
          className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex max-w-[calc(100%-20px)] items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] leading-none text-[#FDFBF7]"
          style={{
            backgroundColor: 'rgba(20, 19, 17, 0.72)',
            borderColor: 'rgba(255, 255, 255, 0.16)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          }}
        >
          <span className="font-mono tabular-nums">{counterText}</span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span className="truncate font-sans tracking-[0.02em]">
            {currentPhoto.caption}
          </span>
        </div>
      </div>

      {/* Horizontal Scrollable 6–8 Photo Thumbnail Filmstrip */}
      {total > 1 && (
        <div
          ref={thumbStripRef}
          role="group"
          aria-label={`${hotelName} 全部 ${total} 張相片`}
          data-carousel-strip={hotelId}
          className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-0.5"
          style={{
            overscrollBehaviorX: 'contain',
            scrollSnapType: 'x proximity',
          }}
        >
          {safePhotos.map((photo, idx) => {
            const isActive = idx === clampedIndex;
            return (
              <button
                key={`${hotelId}-thumb-${idx}-${photo.src}`}
                type="button"
                onClick={() => goTo(idx)}
                aria-pressed={isActive}
                aria-label={`切換至第 ${idx + 1} 張相片：${photo.caption}`}
                data-carousel-thumb={`${hotelId}-${idx}`}
                className={`relative h-[46px] w-[70px] shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-[var(--w-map)] p-0 touch-manipulation select-none transition-[transform,opacity,border-color] duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--w-accent)] sm:h-[50px] sm:w-[76px] ${
                  isActive ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                }`}
                style={{
                  scrollSnapAlign: 'start',
                  borderColor: isActive ? 'var(--w-accent)' : 'var(--w-line)',
                  boxShadow: isActive ? '0 0 0 1px var(--w-accent)' : undefined,
                }}
              >
                <img
                  src={photo.src}
                  alt={`${hotelName} ${photo.caption}`}
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Full-Screen Gallery Lightbox */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence initial={false}>
            {lightboxOpen && (
              <motion.div
                key={`lightbox-${hotelId}`}
                role="dialog"
                aria-modal="true"
                aria-label={`${hotelName} 相片全螢幕檢視`}
                data-hotel-lightbox={hotelId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                onClick={closeLightbox}
                className="fixed inset-0 z-[900] flex flex-col text-[#F8F6F1]"
                style={{
                  backgroundColor: 'rgba(11, 13, 17, 0.95)',
                  backdropFilter: 'blur(8px)',
                  WebkitBackdropFilter: 'blur(8px)',
                }}
              >
                {/* Lightbox Top Bar */}
                <div
                  onClick={(event) => event.stopPropagation()}
                  className="safe-top flex shrink-0 items-center justify-between gap-4 border-b border-white/12 px-4 py-3 sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-serif text-sm font-semibold leading-snug text-[#F8F6F1] break-words sm:text-base">
                      {hotelName}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-xs tabular-nums text-white/70">
                      <span>{counterText}</span>
                      <span aria-hidden="true" className="opacity-40">
                        ·
                      </span>
                      <span className="font-sans">{currentPhoto.caption}</span>
                    </div>
                  </div>

                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={closeLightbox}
                    data-lightbox-close=""
                    aria-label="關閉相片檢視"
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-medium tracking-[0.03em] text-[#F8F6F1] touch-manipulation select-none transition-[transform,background-color] duration-150 hover:bg-white/18 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                  >
                    <CloseIcon />
                    <span>關閉</span>
                  </button>
                </div>

                {/* Lightbox Main Image Stage */}
                <div
                  className="relative flex min-h-0 flex-1 items-center justify-center p-4 sm:p-8"
                  style={{ touchAction: 'pan-y' }}
                  onTouchStart={handleLightboxTouchStart}
                  onTouchMove={handleLightboxTouchMove}
                  onTouchEnd={handleLightboxTouchEnd}
                >
                  {total > 1 && (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        goPrev();
                      }}
                      data-lightbox-prev=""
                      aria-label="上一張相片"
                      className="absolute top-1/2 left-2.5 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/55 font-mono text-base text-[#F8F6F1] touch-manipulation select-none transition-[transform,background-color] duration-150 hover:bg-black/80 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:left-5 sm:h-12 sm:w-12"
                    >
                      ←
                    </button>
                  )}

                  <motion.div
                    key={`lb-img-${clampedIndex}-${currentPhoto.src}`}
                    initial={{ opacity: 0.72, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                    onClick={(event) => event.stopPropagation()}
                    className="flex max-h-full max-w-5xl flex-col items-center justify-center"
                  >
                    <img
                      src={currentPhoto.src}
                      alt={`${hotelName} — ${currentPhoto.caption}`}
                      decoding="async"
                      draggable={false}
                      className="max-h-[66dvh] max-w-full rounded-xl border border-white/15 object-contain shadow-2xl select-none sm:max-h-[72dvh]"
                      style={
                        lightboxDragX !== 0
                          ? { transform: `translate3d(${lightboxDragX}px, 0, 0)` }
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
                      data-lightbox-next=""
                      aria-label="下一張相片"
                      className="absolute top-1/2 right-2.5 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/55 font-mono text-base text-[#F8F6F1] touch-manipulation select-none transition-[transform,background-color] duration-150 hover:bg-black/80 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:right-5 sm:h-12 sm:w-12"
                    >
                      →
                    </button>
                  )}
                </div>

                {/* Lightbox Scrollable Thumbnail Strip (6–8 Photos) */}
                {total > 1 && (
                  <div
                    onClick={(event) => event.stopPropagation()}
                    className="safe-bottom shrink-0 border-t border-white/12 px-4 py-3"
                  >
                    <div
                      ref={lightboxStripRef}
                      className="no-scrollbar mx-auto flex max-w-3xl items-center gap-2 overflow-x-auto sm:justify-center"
                      style={{ overscrollBehaviorX: 'contain' }}
                    >
                      {safePhotos.map((photo, idx) => {
                        const isActive = idx === clampedIndex;
                        return (
                          <button
                            key={`lb-thumb-${idx}-${photo.src}`}
                            type="button"
                            onClick={() => goTo(idx)}
                            aria-pressed={isActive}
                            aria-label={`切換至第 ${idx + 1} 張相片：${photo.caption}`}
                            className={`flex min-h-[44px] w-[76px] shrink-0 cursor-pointer flex-col items-center gap-1 rounded-lg p-0 touch-manipulation select-none transition-[transform,opacity] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:w-[88px] ${
                              isActive ? 'opacity-100' : 'opacity-55 hover:opacity-90'
                            }`}
                          >
                            <span
                              className="block aspect-[16/10] w-full overflow-hidden rounded-md border"
                              style={{
                                borderColor: isActive
                                  ? 'var(--w-accent)'
                                  : 'rgba(255, 255, 255, 0.22)',
                                boxShadow: isActive
                                  ? '0 0 0 1px var(--w-accent)'
                                  : undefined,
                              }}
                            >
                              <img
                                src={photo.src}
                                alt={`${hotelName} ${photo.caption}`}
                                decoding="async"
                                draggable={false}
                                className="h-full w-full object-cover"
                              />
                            </span>
                            <span className="max-w-full truncate text-[11px] leading-tight text-white/85">
                              {photo.caption}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

export default HotelPhotoCarousel;
