import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import type { TripDay } from '../../types/trip';
import { formatPlaceName } from '../../lib/formatters';

export interface WashiTopoMapProps {
  day: TripDay;
  activeStopIdx: number;
  onSelectStop: (idx: number) => void;
  zoomScale?: number;
}

interface Point {
  x: number;
  y: number;
}

interface ViewportSize {
  width: number;
  height: number;
}

interface DragState {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startPanX: number;
  startPanY: number;
  moved: boolean;
}

const SVG_WIDTH = 800;
const SVG_HEIGHT = 500;

// Real Tohoku geographic bounds mapped accurately into the 800x500 SVG frame.
const LON_MIN = 140.12;
const LON_MAX = 141.14;
const LAT_MIN = 37.98;
const LAT_MAX = 38.64;

const PAD_X = 60;
const PAD_Y = 38;
const INNER_WIDTH = SVG_WIDTH - PAD_X * 2;
const INNER_HEIGHT = SVG_HEIGHT - PAD_Y * 2;

const FALLBACK_LAT = 38.260278;
const FALLBACK_LON = 140.882222;

const DRAG_THRESHOLD_PX = 5;
const MAX_PAN_SVG_UNITS = 520;
const MIN_CAM_SCALE = 0.44;
const MAX_CAM_SCALE = 26;
const CLUSTER_RADIUS_SVG = 22;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function projectCoord(lat: number, lon: number): Point {
  const safeLat = Number.isFinite(lat) ? lat : FALLBACK_LAT;
  const safeLon = Number.isFinite(lon) ? lon : FALLBACK_LON;
  const x = PAD_X + ((safeLon - LON_MIN) / (LON_MAX - LON_MIN)) * INNER_WIDTH;
  const y =
    SVG_HEIGHT - PAD_Y - ((safeLat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * INNER_HEIGHT;

  return {
    x: Math.round(x * 100) / 100,
    y: Math.round(y * 100) / 100,
  };
}

/**
 * Deterministic screen-space relaxation so tightly clustered real-world stops
 * (e.g. Matsushima piers, Zao Onsen street, Sendai Station area) never stack
 * unreadable numbers on top of each other, while distant stops keep 0.00px drift.
 */
function declusterPoints(
  rawPoints: Point[],
  minDistSvg: number,
  maxShiftSvg: number
): Point[] {
  const count = rawPoints.length;
  if (count <= 1 || minDistSvg <= 0) {
    return rawPoints;
  }

  const pts = rawPoints.map((pt) => ({ x: pt.x, y: pt.y }));

  for (let iter = 0; iter < 8; iter++) {
    let anyMoved = false;

    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        let dx = pts[j].x - pts[i].x;
        let dy = pts[j].y - pts[i].y;
        let dist = Math.hypot(dx, dy);

        if (dist >= minDistSvg) continue;

        if (dist < 1e-4) {
          const angle = ((i + j) * 2.399963) % (Math.PI * 2);
          dx = Math.cos(angle);
          dy = Math.sin(angle);
          dist = 1;
        }

        const push = (minDistSvg - dist) * 0.52;
        const ux = dx / dist;
        const uy = dy / dist;

        pts[i].x -= ux * push;
        pts[i].y -= uy * push;
        pts[j].x += ux * push;
        pts[j].y += uy * push;
        anyMoved = true;
      }
    }

    for (let i = 0; i < count; i++) {
      const ox = pts[i].x - rawPoints[i].x;
      const oy = pts[i].y - rawPoints[i].y;
      const shift = Math.hypot(ox, oy);
      if (shift > maxShiftSvg && shift > 0) {
        const ratio = maxShiftSvg / shift;
        pts[i].x = rawPoints[i].x + ox * ratio;
        pts[i].y = rawPoints[i].y + oy * ratio;
      }
    }

    if (!anyMoved) break;
  }

  return pts.map((pt) => ({
    x: Math.round(pt.x * 100) / 100,
    y: Math.round(pt.y * 100) / 100,
  }));
}

function buildQuadraticSegment(p1: Point, p2: Point): string {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 0.05) {
    return `L ${p2.x} ${p2.y}`;
  }

  // Subtle calligraphic bow curving gently northward/westward.
  let nx = -dy / dist;
  let ny = dx / dist;
  if (ny > 0.05 || (Math.abs(ny) <= 0.05 && nx > 0)) {
    nx = -nx;
    ny = -ny;
  }

  const bend = Math.min(dist * 0.11, 42);
  const mx = Math.round(((p1.x + p2.x) / 2 + nx * bend) * 100) / 100;
  const my = Math.round(((p1.y + p2.y) / 2 + ny * bend) * 100) / 100;
  return `Q ${mx} ${my} ${p2.x} ${p2.y}`;
}

function estimateLabelWidthPx(label: string): number {
  let width = 18;
  for (const ch of label) {
    const code = ch.codePointAt(0) ?? 0;
    width += code > 0x2e80 ? 13.5 : 8;
  }
  return width;
}

// Miyagi Pacific coastline & Matsushima Bay polygon calibrated to our exact lon/lat projection.
const PACIFIC_SEA_PATH =
  'M 860 -420 L 1800 -420 L 1800 1200 L 560 1200 L 584 560 ' +
  'L 596 468 Q 604 415 614 360 Q 628 312 656 272 ' +
  'Q 674 260 678 253 Q 664 242 668 232 Q 679 220 694 211 ' +
  'Q 714 202 736 205 Q 752 186 766 168 Q 786 150 812 118 ' +
  'Q 838 72 860 -420 Z';

const COASTLINE_EDGE_PATH =
  'M 584 560 L 596 468 Q 604 415 614 360 Q 628 312 656 272 ' +
  'Q 674 260 678 253 Q 664 242 668 232 Q 679 220 694 211 ' +
  'Q 714 202 736 205 Q 752 186 766 168 Q 786 150 812 118';

const OFFSHORE_RIPPLE_PATH =
  'M 616 540 Q 624 446 636 368 Q 652 316 684 276 ' +
  'Q 708 258 730 236 Q 758 212 784 180';

// Subtle Hirose River curve grounding Sendai city center and Zuihoden.
const HIROSE_RIVER_PATH =
  'M 446 276 Q 492 282 528 282 Q 546 282 553 287 ' +
  'Q 559 294 569 300 Q 586 309 616 322';

// Whisper-thin JR corridors aligned with actual projected stations:
// Sendai (568.3, 282.4), Airport (600.0, 360.4), Matsushima (689.5, 211.7),
// Yamadera (271.7, 248.4), Yamagata (198.3, 290.0), Oishida (230.1, 66.5).
const RAIL_TOHOKU_COAST =
  'M 538 485 Q 564 418 574 374 L 575 334 L 568.3 282.4 ' +
  'Q 618 254 662 228 L 689.5 211.7 L 732 162';
const RAIL_AIRPORT_ACCESS = 'M 575 344 Q 589 351 600.0 360.4';
const RAIL_SENZAN_LINE =
  'M 568.3 282.4 Q 498 273 398 252 Q 332 246 271.7 248.4 ' +
  'Q 234 264 198.3 290.0';
const RAIL_YAMAGATA_SHINKANSEN =
  'M 172 448 Q 186 364 198.3 290.0 Q 218 224 234 148 ' +
  'L 230.1 66.5 L 220 8';

const MATSUSHIMA_ISLETS = [
  { cx: 704, cy: 221, rx: 4.2, ry: 2.3, rot: -18 },
  { cx: 715, cy: 217, rx: 5.2, ry: 2.6, rot: 12 },
  { cx: 701, cy: 230, rx: 3.1, ry: 1.9, rot: 8 },
  { cx: 723, cy: 226, rx: 4.5, ry: 2.2, rot: -10 },
  { cx: 712, cy: 234, rx: 3.4, ry: 1.8, rot: 22 },
];

export function WashiTopoMap({
  day,
  activeStopIdx,
  onSelectStop,
  zoomScale = 1,
}: WashiTopoMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const didDragRef = useRef<boolean>(false);
  const prevZoomScaleRef = useRef<number>(zoomScale);

  const [viewport, setViewport] = useState<ViewportSize>({
    width: SVG_WIDTH,
    height: SVG_HEIGHT,
  });
  const [isMeasured, setIsMeasured] = useState<boolean>(false);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Measure actual container box synchronously so first paint frames cleanly with zero jump.
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = (width: number, height: number) => {
      if (width > 0 && height > 0) {
        setViewport((prev) =>
          Math.abs(prev.width - width) < 0.5 && Math.abs(prev.height - height) < 0.5
            ? prev
            : { width, height }
        );
      }
      setIsMeasured(true);
    };

    const rect = el.getBoundingClientRect();
    updateSize(rect.width, rect.height);

    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      updateSize(entry.contentRect.width, entry.contentRect.height);
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Reset user pan smoothly whenever day or active stop changes.
  useEffect(() => {
    setPan({ x: 0, y: 0 });
  }, [day.id, activeStopIdx]);

  // Also reset pan cleanly when TripMapView's "全景" returns zoomScale back to 1.
  useEffect(() => {
    if (prevZoomScaleRef.current !== 1 && zoomScale === 1) {
      setPan({ x: 0, y: 0 });
    }
    prevZoomScaleRef.current = zoomScale;
  }, [zoomScale]);

  const stops = day.stops;
  const safeActiveIdx =
    stops.length > 0 ? clamp(activeStopIdx, 0, stops.length - 1) : 0;

  const rawPoints = useMemo(
    () => stops.map((stop) => projectCoord(stop.lat, stop.lon)),
    [stops]
  );

  // Under preserveAspectRatio="xMidYMid slice", 1 SVG unit renders as svgPxPerUnit CSS px.
  const svgPxPerUnit = Math.max(
    viewport.width / SVG_WIDTH,
    viewport.height / SVG_HEIGHT,
    0.001
  );
  const visW = viewport.width / svgPxPerUnit;
  const visH = viewport.height / svgPxPerUnit;
  const isNarrowPortrait =
    viewport.width < 520 && viewport.height > viewport.width * 1.1;

  // Compute adaptive camera scale & focal center for both wide Tohoku days and Sendai city zoom days.
  const camera = useMemo(() => {
    const safeZoom = clamp(Number.isFinite(zoomScale) ? zoomScale : 1, 0.5, 3.5);
    const targetViewX = SVG_WIDTH / 2;
    // On mobile UX 1 portrait, lift the focal point slightly above the bottom Focus Card.
    const targetViewY = isNarrowPortrait ? SVG_HEIGHT * 0.415 : SVG_HEIGHT / 2;

    if (rawPoints.length === 0) {
      const camScale = clamp(1 * safeZoom, MIN_CAM_SCALE, MAX_CAM_SCALE);
      return {
        camScale,
        tx: targetViewX - 420 * camScale,
        ty: targetViewY - 260 * camScale,
      };
    }

    const activePt = rawPoints[safeActiveIdx] ?? rawPoints[0];

    const xs = rawPoints.map((p) => p.x);
    const ys = rawPoints.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = maxX - minX;
    const spanY = maxY - minY;
    const cxDay = (minX + maxX) / 2;
    const cyDay = (minY + maxY) / 2;

    // Restrict local-cluster zoom strictly to Sendai city days (D1/D6) so wide
    // regional Tohoku days (D2/D3/D4/D5/BACKUP) always preserve full regional context.
    const localNeighbors = rawPoints.filter(
      (pt) => Math.hypot(pt.x - activePt.x, pt.y - activePt.y) <= CLUSTER_RADIUS_SVG
    );
    const useLocalCluster =
      day.scope === 'city' && localNeighbors.length >= 2;

    const usableW = visW * 0.74;
    const usableH = isNarrowPortrait ? visH * 0.52 : visH * 0.72;

    let baseScale: number;
    let focusX: number;
    let focusY: number;

    if (useLocalCluster) {
      const cxs = localNeighbors.map((p) => p.x);
      const cys = localNeighbors.map((p) => p.y);
      const cMinX = Math.min(...cxs);
      const cMaxX = Math.max(...cxs);
      const cMinY = Math.min(...cys);
      const cMaxY = Math.max(...cys);
      const cSpanX = cMaxX - cMinX;
      const cSpanY = cMaxY - cMinY;
      const cxCluster = (cMinX + cMaxX) / 2;
      const cyCluster = (cMinY + cMaxY) / 2;

      const fitCity = Math.min(
        usableW / Math.max(cSpanX + 10, 18),
        usableH / Math.max(cSpanY + 10, 16)
      );
      baseScale = clamp(fitCity, 3.2, isNarrowPortrait ? 9.5 : 13.5);
      focusX = cxCluster * 0.45 + activePt.x * 0.55;
      focusY = cyCluster * 0.45 + activePt.y * 0.55;
    } else {
      const fitWhole = Math.min(
        usableW / Math.max(spanX + 34, 44),
        usableH / Math.max(spanY + 34, 44)
      );
      const focusBoost = day.scope === 'city' ? 1.08 : 1.03;
      const maxWhole = day.scope === 'city' ? 5.2 : 3.2;
      baseScale = clamp(fitWhole * focusBoost, MIN_CAM_SCALE, maxWhole);

      const activeWeight = day.scope === 'city' ? 0.35 : 0.16;
      focusX = cxDay * (1 - activeWeight) + activePt.x * activeWeight;
      focusY = cyDay * (1 - activeWeight) + activePt.y * activeWeight;
    }

    const camScale = clamp(
      Math.round(baseScale * safeZoom * 1000) / 1000,
      MIN_CAM_SCALE,
      MAX_CAM_SCALE
    );

    const tx = Math.round((targetViewX - focusX * camScale) * 100) / 100;
    const ty = Math.round((targetViewY - focusY * camScale) * 100) / 100;

    return { camScale, tx, ty };
  }, [day.id, day.scope, isNarrowPortrait, rawPoints, safeActiveIdx, visH, visW, zoomScale]);

  // Inverse scale keeps pins, strokes, and serif typography razor-crisp in exact CSS pixels at every zoom.
  const pinScale = 1 / (camera.camScale * svgPxPerUnit);

  const displayPoints = useMemo(() => {
    const minDistSvg = 30 * pinScale;
    const maxShiftSvg = 48 * pinScale;
    return declusterPoints(rawPoints, minDistSvg, maxShiftSvg);
  }, [pinScale, rawPoints]);

  const showRoute = day.id !== 'BACKUP' && displayPoints.length >= 2;

  const fullRoutePath = useMemo(() => {
    if (!showRoute) return '';
    let d = `M ${displayPoints[0].x} ${displayPoints[0].y}`;
    for (let i = 0; i < displayPoints.length - 1; i++) {
      d += ` ${buildQuadraticSegment(displayPoints[i], displayPoints[i + 1])}`;
    }
    return d;
  }, [displayPoints, showRoute]);

  const activeLegPath = useMemo(() => {
    if (!showRoute || safeActiveIdx <= 0) return '';
    const prev = displayPoints[safeActiveIdx - 1];
    const curr = displayPoints[safeActiveIdx];
    if (!prev || !curr) return '';
    return `M ${prev.x} ${prev.y} ${buildQuadraticSegment(prev, curr)}`;
  }, [displayPoints, safeActiveIdx, showRoute]);

  // Render inactive pins first and the active pin last so its vermilion stamp & serif label stay unobstructed.
  const orderedPinIndices = useMemo(() => {
    const indices: number[] = [];
    for (let i = 0; i < stops.length; i++) {
      if (i !== safeActiveIdx) indices.push(i);
    }
    if (stops.length > 0) {
      indices.push(safeActiveIdx);
    }
    return indices;
  }, [safeActiveIdx, stops.length]);

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (dragRef.current !== null) return;

    didDragRef.current = false;
    dragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dxCss = e.clientX - drag.startClientX;
    const dyCss = e.clientY - drag.startClientY;

    if (!drag.moved) {
      if (Math.hypot(dxCss, dyCss) < DRAG_THRESHOLD_PX) return;
      drag.moved = true;
      didDragRef.current = true;
      setIsDragging(true);
      try {
        svgRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture errors on synthetic or detached pointers.
      }
    }

    const nextPanX = clamp(
      drag.startPanX + dxCss / svgPxPerUnit,
      -MAX_PAN_SVG_UNITS,
      MAX_PAN_SVG_UNITS
    );
    const nextPanY = clamp(
      drag.startPanY + dyCss / svgPxPerUnit,
      -MAX_PAN_SVG_UNITS,
      MAX_PAN_SVG_UNITS
    );

    setPan({
      x: Math.round(nextPanX * 100) / 100,
      y: Math.round(nextPanY * 100) / 100,
    });
  };

  const finishPointerDrag = (e: PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const wasMoved = drag.moved;
    dragRef.current = null;
    setIsDragging(false);

    if (wasMoved) {
      try {
        if (svgRef.current?.hasPointerCapture(e.pointerId)) {
          svgRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors when pointer was already released.
      }
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    }
  };

  const handlePinClick = (idx: number, e: MouseEvent<SVGGElement>) => {
    e.stopPropagation();
    if (didDragRef.current) return;
    onSelectStop(idx);
  };

  const handlePinKeyDown = (idx: number, e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      onSelectStop(idx);
    }
  };

  const totalTx = Math.round((camera.tx + pan.x) * 100) / 100;
  const totalTy = Math.round((camera.ty + pan.y) * 100) / 100;
  const animateCamera = isMeasured && !isDragging;

  const cameraStyle: CSSProperties = {
    transform: `translate(${totalTx}px, ${totalTy}px) scale(${camera.camScale})`,
    transformOrigin: '0 0',
    transition: animateCamera
      ? 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none',
  };

  const showCityDetail = camera.camScale >= 4.2;
  const regionalWatermarkOpacity = showCityDetail ? 0.16 : 0.52;

  return (
    <div
      ref={containerRef}
      data-washi-topo-map="true"
      data-day-id={day.id}
      data-active-stop={safeActiveIdx}
      className="relative h-full w-full overflow-hidden select-none"
      style={{ backgroundColor: 'var(--w-map)', touchAction: 'none' }}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`${day.area} 和紙拓樸等高線地圖`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerDrag}
        onPointerCancel={finishPointerDrag}
        className={`block h-full w-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{ touchAction: 'none' }}
      >
        {/* Oversized warm washi base prevents any seam during deep zoom-out or panning */}
        <rect
          x={-1400}
          y={-900}
          width={3600}
          height={2400}
          fill="var(--w-map)"
        />

        <g className={animateCamera ? 'map-cam' : undefined} style={cameraStyle}>
          {/* 1. Miyagi Pacific Coastline & Matsushima Bay */}
          <path d={PACIFIC_SEA_PATH} fill="var(--w-sea)" />
          <path
            d={COASTLINE_EDGE_PATH}
            fill="none"
            stroke="var(--w-contour)"
            strokeWidth={1.1 * pinScale}
            strokeLinejoin="round"
          />
          <path
            d={OFFSHORE_RIPPLE_PATH}
            fill="none"
            stroke="var(--w-contour)"
            strokeWidth={0.85 * pinScale}
            strokeDasharray={`${6 * pinScale} ${8 * pinScale}`}
            opacity={0.75}
          />

          {/* Matsushima Bay pine islets */}
          <g fill="var(--w-map)" stroke="var(--w-contour)" strokeWidth={0.7 * pinScale}>
            {MATSUSHIMA_ISLETS.map((isle, idx) => (
              <ellipse
                key={idx}
                cx={isle.cx}
                cy={isle.cy}
                rx={isle.rx}
                ry={isle.ry}
                transform={`rotate(${isle.rot} ${isle.cx} ${isle.cy})`}
              />
            ))}
          </g>

          {/* Subtle Hirose River curve anchoring Sendai city & Zuihoden */}
          <path
            d={HIROSE_RIVER_PATH}
            fill="none"
            stroke="var(--w-sea)"
            strokeWidth={(showCityDetail ? 7.5 : 3.2) * pinScale}
            strokeLinecap="round"
            opacity={showCityDetail ? 0.95 : 0.72}
          />

          {/* 2. Delicate Ou Mountain Topographic Contour Ellipses */}
          <g
            fill="none"
            stroke="var(--w-contour)"
            strokeWidth={1.15 * pinScale}
            pointerEvents="none"
          >
            {/* Main Ou Mountain Range spine */}
            <ellipse cx={318} cy={252} rx={126} ry={216} transform="rotate(-10 318 252)" />
            <ellipse cx={314} cy={258} rx={92} ry={166} transform="rotate(-10 314 258)" />
            <ellipse cx={310} cy={264} rx={58} ry={118} transform="rotate(-10 310 264)" />
            <ellipse cx={307} cy={268} rx={28} ry={66} transform="rotate(-10 307 268)" />

            {/* Mount Zao massif contours */}
            <ellipse cx={278} cy={358} rx={76} ry={54} transform="rotate(15 278 358)" />
            <ellipse cx={278} cy={358} rx={48} ry={34} transform="rotate(15 278 358)" />
            <ellipse cx={278} cy={358} rx={23} ry={16} transform="rotate(15 278 358)" />

            {/* Ginzan / Obanazawa mountain valley contours */}
            <ellipse cx={344} cy={92} rx={76} ry={48} transform="rotate(-14 344 92)" />
            <ellipse cx={344} cy={92} rx={44} ry={27} transform="rotate(-14 344 92)" />

            {/* Subtle Aobayama hill contours when zoomed into Sendai city */}
            {showCityDetail && (
              <g opacity={0.85}>
                <ellipse cx={542} cy={282} rx={18} ry={13} transform="rotate(-12 542 282)" />
                <ellipse cx={542} cy={282} rx={11.5} ry={8.2} transform="rotate(-12 542 282)" />
                <ellipse cx={542} cy={282} rx={5.8} ry={4.2} transform="rotate(-12 542 282)" />
              </g>
            )}
          </g>

          {/* 3. Whisper-thin JR Railway Dashed Hairlines */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
            <g stroke="var(--w-line)" strokeWidth={1.6 * pinScale}>
              <path d={RAIL_TOHOKU_COAST} />
              <path d={RAIL_AIRPORT_ACCESS} />
              <path d={RAIL_SENZAN_LINE} />
              <path d={RAIL_YAMAGATA_SHINKANSEN} />
            </g>
            <g
              stroke="var(--w-rail, var(--w-line))"
              strokeWidth={1.0 * pinScale}
              strokeDasharray={`${3.5 * pinScale} ${4.5 * pinScale}`}
            >
              <path d={RAIL_TOHOKU_COAST} />
              <path d={RAIL_AIRPORT_ACCESS} />
              <path d={RAIL_SENZAN_LINE} />
              <path d={RAIL_YAMAGATA_SHINKANSEN} />
            </g>
          </g>

          {/* 4. Subtle Kanji Watermarks */}
          <g
            aria-hidden="true"
            pointerEvents="none"
            fill="var(--w-faint)"
            className="font-serif"
          >
            <text
              x={692}
              y={374}
              fontSize={11 * pinScale}
              letterSpacing={4.5 * pinScale}
              opacity={0.56}
            >
              太平洋
            </text>
            <text
              x={318}
              y={192}
              textAnchor="middle"
              fontSize={10.5 * pinScale}
              letterSpacing={3.5 * pinScale}
              opacity={0.46}
            >
              奧羽山脈
            </text>
            <text
              x={586}
              y={296}
              fontSize={10.5 * pinScale}
              letterSpacing={3 * pinScale}
              opacity={regionalWatermarkOpacity}
            >
              仙台
            </text>
            {showCityDetail && (
              <>
                <text
                  x={551}
                  y={294.5}
                  fontSize={9.5 * pinScale}
                  letterSpacing={2.5 * pinScale}
                  opacity={0.5}
                >
                  廣瀨川
                </text>
                <text
                  x={563}
                  y={274.2}
                  textAnchor="middle"
                  fontSize={9.5 * pinScale}
                  letterSpacing={3 * pinScale}
                  opacity={0.44}
                >
                  青葉區
                </text>
              </>
            )}
          </g>

          {/* 5. Smooth Quadratic Bezier Route Curve & Highlighted Active Leg (omitted on BACKUP) */}
          {showRoute && (
            <g fill="none" strokeLinecap="round" pointerEvents="none">
              <path
                d={fullRoutePath}
                stroke="var(--w-ink)"
                strokeOpacity={0.32}
                strokeWidth={1.65 * pinScale}
                strokeDasharray={`${5.5 * pinScale} ${5.5 * pinScale}`}
              />
              {activeLegPath && (
                <path
                  d={activeLegPath}
                  stroke="var(--w-accent)"
                  strokeWidth={2.6 * pinScale}
                />
              )}
            </g>
          )}

          {/* 6. Clickable Numbered Pins (1..N) with Inverse Scaling */}
          <g>
            {orderedPinIndices.map((idx) => {
              const stop = stops[idx];
              const pt = displayPoints[idx];
              if (!stop || !pt) return null;

              const isActive = idx === safeActiveIdx;
              const displayName = formatPlaceName(stop.name, stop.jpName);

              // Keep the active serif label completely inside the viewport with zero clipping.
              let labelX = 0;
              let labelY = -22;
              if (isActive) {
                const pinScreenX =
                  viewport.width / 2 +
                  (totalTx + pt.x * camera.camScale - SVG_WIDTH / 2) * svgPxPerUnit;
                const pinScreenY =
                  viewport.height / 2 +
                  (totalTy + pt.y * camera.camScale - SVG_HEIGHT / 2) * svgPxPerUnit;

                const estWidth = estimateLabelWidthPx(displayName);
                const pad = 16;
                if (estWidth < viewport.width - pad * 2) {
                  const clampedCenter = clamp(
                    pinScreenX,
                    pad + estWidth / 2,
                    viewport.width - pad - estWidth / 2
                  );
                  labelX = Math.round((clampedCenter - pinScreenX) * 10) / 10;
                } else {
                  labelX = Math.round((viewport.width / 2 - pinScreenX) * 10) / 10;
                }

                const hasPinAbove = displayPoints.some((other, otherIdx) => {
                  if (otherIdx === idx) return false;
                  const dxCss = (other.x - pt.x) / pinScale - labelX;
                  const dyCss = (other.y - pt.y) / pinScale;
                  return (
                    dyCss >= -38 &&
                    dyCss <= -8 &&
                    Math.abs(dxCss) < estWidth * 0.52 + 12
                  );
                });
                const hasPinBelow = displayPoints.some((other, otherIdx) => {
                  if (otherIdx === idx) return false;
                  const dxCss = (other.x - pt.x) / pinScale - labelX;
                  const dyCss = (other.y - pt.y) / pinScale;
                  return (
                    dyCss >= 12 &&
                    dyCss <= 42 &&
                    Math.abs(dxCss) < estWidth * 0.52 + 12
                  );
                });

                if (pinScreenY < 72 || (hasPinAbove && !hasPinBelow)) {
                  labelY = 30;
                }
              }

              return (
                <g
                  key={stop.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`第 ${idx + 1} 站：${displayName}`}
                  aria-pressed={isActive}
                  data-topo-pin={idx}
                  data-topo-pin-active={isActive ? 'true' : 'false'}
                  transform={`translate(${pt.x}, ${pt.y}) scale(${pinScale})`}
                  onClick={(e) => handlePinClick(idx, e)}
                  onKeyDown={(e) => handlePinKeyDown(idx, e)}
                  className="cursor-pointer"
                  style={{ touchAction: 'none' }}
                >
                  {/* Generous invisible hit area for effortless mobile tapping */}
                  <circle r={21} fill="transparent" />

                  {isActive && (
                    <circle
                      r={17}
                      fill="var(--w-accent)"
                      className="pin-ring"
                      pointerEvents="none"
                    />
                  )}

                  <circle
                    r={isActive ? 13.5 : 9.5}
                    fill={isActive ? 'var(--w-accent)' : 'var(--w-paper)'}
                    stroke={isActive ? 'var(--w-accent)' : 'var(--w-ink)'}
                    strokeWidth={isActive ? 1.8 : 1.3}
                  />

                  <text
                    x={0}
                    y={isActive ? 4.2 : 3.5}
                    textAnchor="middle"
                    fontSize={isActive ? 11.5 : 10}
                    fontWeight={600}
                    fill={isActive ? 'var(--w-accent-ink)' : 'var(--w-ink)'}
                    className="font-mono"
                    pointerEvents="none"
                  >
                    {idx + 1}
                  </text>

                  {isActive && (
                    <text
                      x={labelX}
                      y={labelY}
                      textAnchor="middle"
                      fontSize={13}
                      fontWeight={600}
                      fill="var(--w-ink)"
                      stroke="var(--w-map)"
                      strokeWidth={4.8}
                      strokeLinejoin="round"
                      paintOrder="stroke"
                      className="font-serif"
                      pointerEvents="none"
                    >
                      {displayName}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </g>
      </svg>
    </div>
  );
}

export default WashiTopoMap;
