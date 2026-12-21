import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { ThemeMode, TripDay, TripStop } from '../../types/trip';
import { formatPlaceName } from '../../lib/formatters';

export interface LeafletTripMapProps {
  day: TripDay;
  activeStopIdx: number;
  theme: ThemeMode;
  onSelectStop: (idx: number) => void;
  onTileError?: () => void;
  zoomCmd?: { seq: number; delta: number };
  fitCmd?: number;
}

const ESRI_NOLABEL_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_ATTRIBUTION =
  '<a href="https://www.esri.com/" target="_blank" rel="noopener noreferrer">Esri 地圖底圖</a>';
const FALLBACK_CENTER: L.LatLngTuple = [38.2601, 140.8824];
const NARROW_BREAKPOINT_PX = 1024;
const MOBILE_FOCUS_OFFSET_Y_PX = 82;
const CLUSTER_THRESHOLD_DEG = 0.008;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidCoord(stop: TripStop | undefined): stop is TripStop {
  return Boolean(
    stop &&
      Number.isFinite(stop.lat) &&
      Number.isFinite(stop.lon) &&
      Math.abs(stop.lat) <= 90 &&
      Math.abs(stop.lon) <= 180
  );
}

function isNarrowViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < NARROW_BREAKPOINT_PX;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function hasNearbyStop(day: TripDay, activeIdx: number): boolean {
  const active = day.stops[activeIdx];
  if (!isValidCoord(active)) return false;

  return day.stops.some((other, idx) => {
    if (idx === activeIdx || !isValidCoord(other)) return false;
    return Math.hypot(other.lat - active.lat, other.lon - active.lon) <= CLUSTER_THRESHOLD_DEG;
  });
}

function createStopDivIcon(stop: TripStop, idx: number, isActive: boolean): L.DivIcon {
  const displayName = formatPlaceName(stop.name);
  const safeName = escapeHtml(displayName);
  const stopNumber = idx + 1;

  if (isActive) {
    return L.divIcon({
      className: 'leaflet-div-icon washi-pin-wrapper',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      html: `<div style="position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:visible;cursor:pointer;" role="button" aria-current="location" aria-label="${stopNumber}. ${safeName}" data-stop-idx="${idx}" data-active="true"><span class="washi-pin washi-pin--active"><span class="washi-pin-halo" aria-hidden="true"></span><span style="position:relative;z-index:1;">${stopNumber}</span></span><span class="washi-pin-label" style="inset-block-end:calc(100% + 4px);z-index:2;">${safeName}</span></div>`,
    });
  }

  return L.divIcon({
    className: 'leaflet-div-icon washi-pin-wrapper',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;cursor:pointer;" role="button" aria-label="${stopNumber}. ${safeName}" data-stop-idx="${idx}" data-active="false"><span class="washi-pin">${stopNumber}</span></div>`,
  });
}

function fitDayBounds(map: L.Map, day: TripDay, animate: boolean): void {
  const validPoints: L.LatLngTuple[] = day.stops
    .filter(isValidCoord)
    .map((stop) => [stop.lat, stop.lon]);

  if (validPoints.length === 0) return;

  const maxZoom = day.scope === 'city' ? 15 : 12;
  const shouldAnimate = animate && !prefersReducedMotion();

  map.stop();

  if (validPoints.length === 1) {
    map.setView(validPoints[0], maxZoom, { animate: shouldAnimate });
    return;
  }

  const bounds = L.latLngBounds(validPoints);
  if (bounds.getNorthEast().equals(bounds.getSouthWest())) {
    map.setView(validPoints[0], maxZoom, { animate: shouldAnimate });
    return;
  }

  const bottomPad = isNarrowViewport() ? 205 : 110;
  map.fitBounds(bounds, {
    paddingTopLeft: [48, 72],
    paddingBottomRight: [48, bottomPad],
    maxZoom,
    animate: shouldAnimate,
  });
}

function flyToActiveStop(map: L.Map, day: TripDay, activeIdx: number): void {
  const stop = day.stops[activeIdx];
  if (!isValidCoord(stop)) return;

  const isClusteredRegion = day.scope === 'region' && hasNearbyStop(day, activeIdx);
  const baseZoom = day.scope === 'city' || isClusteredRegion ? 15.5 : 13;
  const maxFocusZoom =
    day.scope === 'city' ? 17 : isClusteredRegion ? 16.5 : 15;
  const currentZoom = map.getZoom();
  const targetZoom = Math.min(Math.max(currentZoom, baseZoom), maxFocusZoom);

  let targetCenter: L.LatLngExpression = [stop.lat, stop.lon];
  if (isNarrowViewport()) {
    // Shift map center southward so the active pin and floated serif label sit centered above the mobile focus card.
    const projected = map.project([stop.lat, stop.lon], targetZoom);
    targetCenter = map.unproject(
      L.point(projected.x, projected.y + MOBILE_FOCUS_OFFSET_Y_PX),
      targetZoom
    );
  }

  map.stop();

  if (prefersReducedMotion()) {
    map.setView(targetCenter, targetZoom, { animate: false });
    return;
  }

  map.flyTo(targetCenter, targetZoom, {
    duration: 0.65,
    easeLinearity: 0.25,
  });
}

export function LeafletTripMap({
  day,
  activeStopIdx,
  theme,
  onSelectStop,
  onTileError,
  zoomCmd,
  fitCmd,
}: LeafletTripMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const onSelectStopRef = useRef(onSelectStop);
  const onTileErrorRef = useRef(onTileError);
  const latestDayRef = useRef(day);

  const prevDaySigRef = useRef<string | null>(null);
  const prevStopIdxRef = useRef<number>(-1);
  const lastZoomSeqRef = useRef<number>(zoomCmd?.seq ?? 0);
  const lastFitCmdRef = useRef<number>(fitCmd ?? 0);
  const needsInitialFitOnResizeRef = useRef<boolean>(false);

  onSelectStopRef.current = onSelectStop;
  onTileErrorRef.current = onTileError;
  latestDayRef.current = day;

  const safeActiveIdx =
    day.stops.length > 0 ? Math.max(0, Math.min(activeStopIdx, day.stops.length - 1)) : -1;

  // 1. Mount / unmount Leaflet map instance, single GSI Pale tileLayer + ResizeObserver (React 19 StrictMode safe)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const firstValid = latestDayRef.current.stops.find(isValidCoord);
    const initialCenter: L.LatLngTuple = firstValid
      ? [firstValid.lat, firstValid.lon]
      : FALLBACK_CENTER;
    const initialZoom = latestDayRef.current.scope === 'city' ? 14 : 11;

    const map = L.map(el, {
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 5,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: false,
      zoomSnap: 0.5,
      zoomDelta: 1,
      wheelDebounceTime: 60,
      preferCanvas: false,
    });

    L.control
      .attribution({
        prefix: false,
        position: 'bottomright',
      })
      .addTo(map);

    // Mount zero-key Esri no-label light-gray canvas base tiles once so theme switches incur 0ms reload and 0 Japanese kana clutter.
    let hasLoadedAnyTile = false;
    let consecutiveErrors = 0;
    let initialLoadErrors = 0;
    let errorReported = false;

    const tileLayer = L.tileLayer(ESRI_NOLABEL_TILE_URL, {
      minZoom: 5,
      maxNativeZoom: 16,
      maxZoom: 18,
      crossOrigin: true,
      attribution: ESRI_ATTRIBUTION,
      keepBuffer: 2,
    });

    const handleTileLoad = () => {
      hasLoadedAnyTile = true;
      consecutiveErrors = 0;
    };

    const handleTileError = () => {
      if (errorReported) return;

      consecutiveErrors += 1;
      if (!hasLoadedAnyTile) {
        initialLoadErrors += 1;
      }

      const offlineNow =
        typeof navigator !== 'undefined' && navigator.onLine === false;

      if (
        (offlineNow && consecutiveErrors >= 2) ||
        (!hasLoadedAnyTile && initialLoadErrors > 4) ||
        consecutiveErrors >= 6
      ) {
        errorReported = true;
        onTileErrorRef.current?.();
      }
    };

    tileLayer.on('tileload', handleTileLoad);
    tileLayer.on('tileerror', handleTileError);
    tileLayer.addTo(map);

    const routeLayer = L.layerGroup().addTo(map);
    const markersLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    routeLayerRef.current = routeLayer;
    markersLayerRef.current = markersLayer;
    needsInitialFitOnResizeRef.current = el.clientWidth === 0 || el.clientHeight === 0;

    let rafId: number | null = null;
    const scheduleInvalidate = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const currentMap = mapRef.current;
        if (!currentMap) return;
        currentMap.invalidateSize({ animate: false });
        if (
          needsInitialFitOnResizeRef.current &&
          el.clientWidth > 0 &&
          el.clientHeight > 0
        ) {
          needsInitialFitOnResizeRef.current = false;
          fitDayBounds(currentMap, latestDayRef.current, false);
        }
      });
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        scheduleInvalidate();
      });
      resizeObserver.observe(el);
    }

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      resizeObserver?.disconnect();

      tileLayer.off('tileload', handleTileLoad);
      tileLayer.off('tileerror', handleTileError);

      routeLayer.clearLayers();
      markersLayer.clearLayers();
      routeLayerRef.current = null;
      markersLayerRef.current = null;

      // Stop any in-flight flyTo/pan animation and clear Leaflet 1.9's _animatingZoom flag
      // so any pending 250ms _onZoomTransitionEnd timer becomes a safe no-op after map.remove().
      map.stop();
      (map as unknown as { _animatingZoom?: boolean })._animatingZoom = false;

      map.off();
      map.remove();
      mapRef.current = null;

      prevDaySigRef.current = null;
      prevStopIdxRef.current = -1;
      needsInitialFitOnResizeRef.current = false;
    };
  }, []);

  // 2. Render routes (skip on BACKUP day) and numbered Washi markers
  useEffect(() => {
    const routeLayer = routeLayerRef.current;
    const markersLayer = markersLayerRef.current;
    if (!routeLayer || !markersLayer) return;

    routeLayer.clearLayers();
    markersLayer.clearLayers();

    if (day.id !== 'BACKUP') {
      const validPoints: L.LatLngTuple[] = day.stops
        .filter(isValidCoord)
        .map((stop) => [stop.lat, stop.lon]);

      if (validPoints.length >= 2) {
        L.polyline(validPoints, {
          color: 'var(--w-ink)',
          weight: 2,
          dashArray: '5 6',
          opacity: 0.42,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false,
        }).addTo(routeLayer);
      }

      if (safeActiveIdx > 0 && safeActiveIdx < day.stops.length) {
        const prevStop = day.stops[safeActiveIdx - 1];
        const currStop = day.stops[safeActiveIdx];
        if (isValidCoord(prevStop) && isValidCoord(currStop)) {
          L.polyline(
            [
              [prevStop.lat, prevStop.lon],
              [currStop.lat, currStop.lon],
            ],
            {
              color: 'var(--w-accent)',
              weight: 3,
              opacity: 0.92,
              lineCap: 'round',
              lineJoin: 'round',
              interactive: false,
            }
          ).addTo(routeLayer);
        }
      }
    }

    day.stops.forEach((stop, idx) => {
      if (!isValidCoord(stop)) return;
      const isActive = idx === safeActiveIdx;
      const displayName = formatPlaceName(stop.name, stop.jpName);
      const marker = L.marker([stop.lat, stop.lon], {
        icon: createStopDivIcon(stop, idx, isActive),
        zIndexOffset: isActive ? 1000 : idx * 10,
        keyboard: true,
        riseOnHover: true,
        alt: displayName,
      });

      marker.on('click', () => {
        onSelectStopRef.current(idx);
      });

      marker.addTo(markersLayer);
    });
  }, [day, safeActiveIdx]);

  // 3. Camera choreography: fitBounds on day or plan-stops change, flyTo on same-day stop change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const daySig = `${day.id}:${day.stops.map((s) => s.id).join(',')}`;
    const isFirstMount = prevDaySigRef.current === null;
    const dayChanged = prevDaySigRef.current !== daySig;

    if (dayChanged) {
      prevDaySigRef.current = daySig;
      prevStopIdxRef.current = safeActiveIdx;
      fitDayBounds(map, day, !isFirstMount);
      return;
    }

    if (safeActiveIdx !== prevStopIdxRef.current) {
      prevStopIdxRef.current = safeActiveIdx;
      if (safeActiveIdx >= 0) {
        flyToActiveStop(map, day, safeActiveIdx);
      }
    }
  }, [day, safeActiveIdx]);

  // 4. External zoom command (+ / -) from TripMapView controls
  useEffect(() => {
    if (!zoomCmd || zoomCmd.seq === lastZoomSeqRef.current) return;
    lastZoomSeqRef.current = zoomCmd.seq;

    const map = mapRef.current;
    if (!map) return;

    const nextZoom = Math.max(
      map.getMinZoom(),
      Math.min(map.getMaxZoom(), map.getZoom() + zoomCmd.delta)
    );
    map.setZoom(nextZoom, { animate: !prefersReducedMotion() });
  }, [zoomCmd]);

  // 5. External fit-all command (全景) from TripMapView controls
  useEffect(() => {
    if (fitCmd === undefined || fitCmd === lastFitCmdRef.current) return;
    lastFitCmdRef.current = fitCmd;

    const map = mapRef.current;
    if (!map) return;

    fitDayBounds(map, latestDayRef.current, true);
  }, [fitCmd]);

  const tileThemeClass =
    theme === 'nocturne' ? 'leaflet-nocturne-tiles' : 'leaflet-washi-tiles';

  return (
    <div
      className={`${tileThemeClass} h-full w-full`}
      style={{ backgroundColor: 'var(--w-map)' }}
      data-map-engine="leaflet"
      data-map-theme={theme}
      aria-label={`${day.area} 街道地圖`}
    >
      {/* Static className keeps React from overwriting Leaflet's imperative .leaflet-container classes on theme toggle */}
      <div ref={containerRef} className="h-full w-full select-none" />
    </div>
  );
}

export default LeafletTripMap;
