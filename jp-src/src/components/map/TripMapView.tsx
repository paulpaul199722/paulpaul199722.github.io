import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  CSSProperties,
  MouseEvent,
  PointerEvent,
  TouchEvent,
} from 'react';
import type { MapMode, TripDay } from '../../types/trip';
import { useTripStore } from '../../context/TripStore';
import { LeafletTripMap } from './LeafletTripMap';
import { WashiTopoMap } from './WashiTopoMap';

export interface TripMapViewProps {
  day: TripDay;
  activeStopIdx: number;
  onSelectStop: (idx: number) => void;
  className?: string;
  controlsOffsetTop?: string;
}

const MIN_TOPO_ZOOM = 0.72;
const MAX_TOPO_ZOOM = 2.4;

const FROSTED_SURFACE_STYLE: CSSProperties = {
  backgroundColor: 'var(--w-glass)',
  border: '1px solid var(--w-line)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  boxShadow: '0 4px 16px rgba(28, 27, 25, 0.06)',
};

function clampTopoZoom(next: number): number {
  const rounded = Math.round(next * 100) / 100;
  return Math.max(MIN_TOPO_ZOOM, Math.min(MAX_TOPO_ZOOM, rounded));
}

function stopMapEventPropagation(
  event: PointerEvent<HTMLElement> | MouseEvent<HTMLElement> | TouchEvent<HTMLElement>
): void {
  event.stopPropagation();
}

export function TripMapView({
  day,
  activeStopIdx,
  onSelectStop,
  className,
  controlsOffsetTop = 'top-4',
}: TripMapViewProps) {
  const { state, setMapMode, showToast } = useTripStore();

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [tileFailed, setTileFailed] = useState<boolean>(false);
  const [zoomCmd, setZoomCmd] = useState<{ seq: number; delta: number } | undefined>(
    undefined
  );
  const [fitCmd, setFitCmd] = useState<number>(0);
  const [topoZoomScale, setTopoZoomScale] = useState<number>(1);
  const [topoResetKey, setTopoResetKey] = useState<number>(0);

  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const tileErrorNotifiedRef = useRef<boolean>(false);

  // Monitor browser online/offline transitions cleanly.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      setTileFailed(false);
      tileErrorNotifiedRef.current = false;
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Reset topographic zoom when switching itinerary days.
  useEffect(() => {
    setTopoZoomScale(1);
  }, [day.id]);

  // Stable callback so LeafletTripMap effects never re-initialize on re-renders.
  const handleTileError = useCallback(() => {
    setTileFailed(true);
    if (!tileErrorNotifiedRef.current) {
      tileErrorNotifiedRef.current = true;
      showToastRef.current('街道圖磚暫無法載入，已切換離線拓樸地圖');
    }
  }, []);

  const preferredMode: MapMode = state.mapMode;
  const autoOfflineFallback =
    preferredMode === 'street' && (!isOnline || tileFailed);
  const effectiveMode: MapMode =
    preferredMode === 'topo' || autoOfflineFallback ? 'topo' : 'street';

  const handleToggleMode = useCallback(() => {
    if (effectiveMode === 'street') {
      setMapMode('topo');
      return;
    }

    if (!isOnline) {
      showToastRef.current('目前離線中，連線後可切換街道地圖');
      return;
    }

    // Retry street tiles cleanly when switching back to street mode.
    setTileFailed(false);
    tileErrorNotifiedRef.current = false;
    setMapMode('street');
  }, [effectiveMode, isOnline, setMapMode]);

  const handleZoomIn = useCallback(() => {
    if (effectiveMode === 'street') {
      setZoomCmd((prev) => ({ seq: (prev?.seq ?? 0) + 1, delta: 1 }));
    } else {
      setTopoZoomScale((prev) => clampTopoZoom(prev * 1.25));
    }
  }, [effectiveMode]);

  const handleZoomOut = useCallback(() => {
    if (effectiveMode === 'street') {
      setZoomCmd((prev) => ({ seq: (prev?.seq ?? 0) + 1, delta: -1 }));
    } else {
      setTopoZoomScale((prev) => clampTopoZoom(prev * 0.8));
    }
  }, [effectiveMode]);

  const handleFitAll = useCallback(() => {
    if (effectiveMode === 'street') {
      setFitCmd((prev) => prev + 1);
      return;
    }

    if (topoZoomScale === 1) {
      setTopoResetKey((prev) => prev + 1);
    } else {
      setTopoZoomScale(1);
    }
  }, [effectiveMode, topoZoomScale]);

  const hasWidthClass = Boolean(className && /\bw-/.test(className));
  const hasHeightClass = Boolean(className && /\bh-/.test(className));
  const rootClassName = [
    'relative isolate overflow-hidden select-none',
    hasWidthClass ? '' : 'w-full',
    hasHeightClass ? '' : 'h-full',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const isTailwindTopClass = controlsOffsetTop.startsWith('top-');
  const offsetTopClass = isTailwindTopClass ? controlsOffsetTop : '';
  const offsetTopStyle: CSSProperties | undefined = isTailwindTopClass
    ? undefined
    : { top: controlsOffsetTop };

  const controlBtnFocusClass =
    'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--w-accent)]';

  return (
    <div
      className={rootClassName}
      style={{ backgroundColor: 'var(--w-map)' }}
      data-map-mode={effectiveMode}
      data-map-offline-fallback={autoOfflineFallback ? 'true' : 'false'}
    >
      {effectiveMode === 'street' ? (
        <LeafletTripMap
          day={day}
          activeStopIdx={activeStopIdx}
          theme={state.theme}
          onSelectStop={onSelectStop}
          onTileError={handleTileError}
          zoomCmd={zoomCmd}
          fitCmd={fitCmd}
        />
      ) : (
        <WashiTopoMap
          key={topoResetKey}
          day={day}
          activeStopIdx={activeStopIdx}
          onSelectStop={onSelectStop}
          zoomScale={topoZoomScale}
        />
      )}

      {/* Whisper-quiet pill shown ONLY when auto-switched due to offline or tile error */}
      {autoOfflineFallback && (
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none absolute left-3.5 sm:left-4 ${offsetTopClass} z-[1050]`}
          style={offsetTopStyle}
        >
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium tracking-[0.02em]"
            style={{
              ...FROSTED_SURFACE_STYLE,
              color: 'var(--w-sub)',
            }}
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: 'var(--w-sub)' }}
            />
            <span>離線拓樸模式</span>
          </div>
        </div>
      )}

      {/* Whisper-quiet floating frosted-washi controls on right side */}
      <div
        className={`pointer-events-none absolute right-3.5 sm:right-4 ${offsetTopClass} z-[1050] flex flex-col items-end gap-2`}
        style={offsetTopStyle}
        onPointerDown={stopMapEventPropagation}
        onMouseDown={stopMapEventPropagation}
        onTouchStart={stopMapEventPropagation}
        onDoubleClick={stopMapEventPropagation}
      >
        {/* 1-tap mode toggle: 拓樸 (in street mode) / 街道 (in topo mode) */}
        <button
          type="button"
          onClick={handleToggleMode}
          aria-label={
            effectiveMode === 'street' ? '切換至拓樸地圖' : '切換至街道地圖'
          }
          title={effectiveMode === 'street' ? '切換拓樸地圖' : '切換街道地圖'}
          data-map-mode-toggle={effectiveMode === 'street' ? 'topo' : 'street'}
          className={`pointer-events-auto inline-flex min-h-[38px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border px-3.5 text-xs font-medium tracking-[0.04em] touch-manipulation transition-transform duration-100 active:scale-95 ${controlBtnFocusClass}`}
          style={{
            ...FROSTED_SURFACE_STYLE,
            color: 'var(--w-ink)',
          }}
        >
          {effectiveMode === 'street' ? '拓樸' : '街道'}
        </button>

        {/* Minimal vertical pill: ＋ (zoom in), − (zoom out), 全景 (fit all) */}
        <div
          role="group"
          aria-label="地圖縮放與全景控制"
          className="pointer-events-auto inline-flex flex-col overflow-hidden rounded-full border"
          style={FROSTED_SURFACE_STYLE}
        >
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="放大地圖"
            title="放大"
            className={`flex h-[38px] w-10 cursor-pointer items-center justify-center border-b text-sm font-medium leading-none touch-manipulation transition-opacity duration-100 active:opacity-55 ${controlBtnFocusClass}`}
            style={{
              borderColor: 'var(--w-line)',
              color: 'var(--w-ink)',
            }}
          >
            ＋
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="縮小地圖"
            title="縮小"
            className={`flex h-[38px] w-10 cursor-pointer items-center justify-center border-b text-sm font-medium leading-none touch-manipulation transition-opacity duration-100 active:opacity-55 ${controlBtnFocusClass}`}
            style={{
              borderColor: 'var(--w-line)',
              color: 'var(--w-ink)',
            }}
          >
            −
          </button>
          <button
            type="button"
            onClick={handleFitAll}
            aria-label="顯示全日所有景點"
            title="全景"
            className={`flex h-[38px] w-10 cursor-pointer items-center justify-center text-[11px] font-medium leading-none tracking-tight touch-manipulation transition-opacity duration-100 active:opacity-55 ${controlBtnFocusClass}`}
            style={{
              color: 'var(--w-ink)',
            }}
          >
            全景
          </button>
        </div>
      </div>
    </div>
  );
}

export default TripMapView;
