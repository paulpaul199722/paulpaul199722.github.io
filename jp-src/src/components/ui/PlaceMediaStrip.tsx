import { useCallback, useEffect, useState } from 'react';
import type { PlacePhoto } from '../../types/trip';
import { PlacePhotoSheet } from './PlacePhotoSheet';

export interface PlaceMediaStripProps {
  placeName: string;
  photos: PlacePhoto[];
  compact?: boolean;
  className?: string;
}

export function PlaceMediaStrip({
  placeName,
  photos,
  compact = false,
  className = '',
}: PlaceMediaStripProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetIndex, setSheetIndex] = useState(0);

  const safePhotos = photos ?? [];
  const total = safePhotos.length;
  const photosSignature = `${placeName}|${safePhotos
    .map((photo) => photo.src)
    .join('|')}`;

  useEffect(() => {
    setSheetOpen(false);
    setSheetIndex(0);
  }, [photosSignature]);

  const openAt = useCallback((index: number) => {
    setSheetIndex(index);
    setSheetOpen(true);
  }, []);

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
  }, []);

  if (total === 0) {
    return null;
  }

  const maxVisible = compact ? 4 : 5;
  const visiblePhotos = safePhotos.slice(0, maxVisible);
  const remainingCount = Math.max(0, total - visiblePhotos.length);

  const thumbSizeClass = compact
    ? 'h-14 aspect-[4/3]'
    : 'h-[62px] aspect-[4/3] sm:h-[68px]';
  const pillHeightClass = compact ? 'h-14 px-2.5' : 'h-[62px] px-3 sm:h-[68px]';

  return (
    <div
      data-place-media-strip=""
      data-photo-count={total}
      data-compact={compact ? 'true' : 'false'}
      className={`w-full min-w-0 ${className}`.trim()}
    >
      <div
        role="group"
        aria-label={`${placeName} 實景相片（共 ${total} 張）`}
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5"
        style={{
          overscrollBehaviorX: 'contain',
          scrollSnapType: 'x proximity',
        }}
      >
        {visiblePhotos.map((photo, idx) => {
          const isLastVisible = idx === visiblePhotos.length - 1;
          const showCompactOverflow =
            compact && isLastVisible && remainingCount > 0;

          return (
            <button
              key={`place-strip-${idx}-${photo.src}`}
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                openAt(idx);
              }}
              data-media-strip-thumb={idx}
              aria-label={`檢視 ${placeName} 第 ${idx + 1} 張相片：${photo.caption}（共 ${total} 張）`}
              className={`group/thumb relative ${thumbSizeClass} shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[var(--w-line)] bg-[var(--w-map)] p-0 touch-manipulation select-none transition-[transform,border-color,opacity] duration-150 motion-reduce:transition-none motion-reduce:transform-none active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]`}
              style={{ scrollSnapAlign: 'start' }}
            >
              <img
                src={photo.src}
                alt={`${placeName} — ${photo.caption}`}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none [@media(hover:hover)_and_(pointer:fine)]:group-hover/thumb:scale-[1.04]"
              />

              {showCompactOverflow && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-end justify-end p-1"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(20, 19, 17, 0) 35%, rgba(20, 19, 17, 0.58) 100%)',
                  }}
                >
                  <span className="rounded bg-black/55 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none tabular-nums text-[#FDFBF7]">
                    +{remainingCount}
                  </span>
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openAt(0);
          }}
          data-media-strip-open-all=""
          aria-label={`開啟 ${placeName} 全部 ${total} 張相片`}
          className={`inline-flex ${pillHeightClass} min-w-[78px] shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg border border-[var(--w-line)] bg-[var(--w-paper)] text-center text-[var(--w-ink)] touch-manipulation select-none transition-[transform,background-color,border-color] duration-150 motion-reduce:transition-none motion-reduce:transform-none active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-accent)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--w-hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]`}
          style={{ scrollSnapAlign: 'end' }}
        >
          {!compact && remainingCount > 0 && (
            <span className="font-mono text-[11px] font-semibold leading-none tabular-nums text-[var(--w-accent)]">
              +{remainingCount}
            </span>
          )}
          <span className="whitespace-nowrap font-mono text-[11px] leading-tight tabular-nums">
            全部 {total} 張相{' '}
            <span aria-hidden="true" className="text-[var(--w-accent)]">
              ↗
            </span>
          </span>
        </button>
      </div>

      <PlacePhotoSheet
        placeName={placeName}
        photos={safePhotos}
        initialIndex={sheetIndex}
        open={sheetOpen}
        onClose={closeSheet}
      />
    </div>
  );
}

export default PlaceMediaStrip;
