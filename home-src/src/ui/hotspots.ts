import * as THREE from 'three';
import {
  CABIN_AREAS,
  type AreaId,
  type CabinAreaSpec,
} from '../scene/cabinContract';
import type { CabinState, CabinStore, Lang } from '../state/cabinStore';

export interface HotspotScreenPosition {
  x: number;
  y: number;
  visible: boolean;
}

export interface HotspotsController {
  update(camera: THREE.PerspectiveCamera, width: number, height: number): void;
  getAnchorScreenPos(areaId: AreaId): HotspotScreenPosition | null;
  dispose(): void;
}

export interface HotspotsOptions {
  t?: (key: string, lang: Lang) => string;
}

interface AreaPinRecord {
  area: CabinAreaSpec;
  button: HTMLButtonElement;
  labelEl: HTMLSpanElement;
  screenX: number;
  screenY: number;
  visible: boolean;
  hasProjected: boolean;
  lastAppliedX: number;
  lastAppliedY: number;
  lastHidden: boolean;
  lastOccluded: boolean;
  lastActive: boolean;
}

interface ObstacleBounds {
  topSafeY: number;
  bottomSafeY: number;
  minimapLeft: number;
  minimapTop: number;
  minimapActive: boolean;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const DESKTOP_BREAKPOINT = 768;
const EDGE_MARGIN = 16;
const CARD_GAP_X = 78;
const DEFAULT_CARD_WIDTH = 332;
const DEFAULT_CARD_HEIGHT = 340;
const PIN_RING_OFFSET = 13;
const IDLE_DEADBAND_PX = 0.35;
const MIN_MUTATE_DELTA_PX = 0.25;

function matricesNearlyEqual(
  a: THREE.Matrix4,
  b: THREE.Matrix4,
  eps = 1e-5,
): boolean {
  const ae = a.elements;
  const be = b.elements;
  for (let i = 0; i < 16; i += 1) {
    if (Math.abs(ae[i]! - be[i]!) > eps) return false;
  }
  return true;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (max < min) return min;
  return Math.min(max, Math.max(min, value));
}

function snapHalfPx(value: number): number {
  return Math.round(value * 2) * 0.5;
}

function snapByDpr(value: number, dpr: number): number {
  const step = Math.max(1, Math.min(2, Math.round(dpr)));
  return Math.round(value * step) / step;
}

function fmtSvgNum(value: number): string {
  return (Math.round(value * 10) / 10).toString();
}

function resolveAreaLabel(
  area: CabinAreaSpec,
  lang: Lang,
  t?: (key: string, lang: Lang) => string,
): string {
  if (t) {
    const key = `area.${area.id}`;
    const resolved = t(key, lang);
    if (resolved && resolved !== key) {
      return resolved;
    }
  }
  return lang === 'zh' ? area.labelZh : area.labelEn;
}

function buildPinAriaLabel(
  area: CabinAreaSpec,
  state: CabinState,
  t?: (key: string, lang: Lang) => string,
): string {
  const live = state.areas[area.id];
  const label = resolveAreaLabel(area, state.lang, t);
  const temp = `${live.tempC.toFixed(1)}°C`;
  const hum = `${Math.round(live.humidityPct)}%`;
  if (state.lang === 'zh') {
    return `${label}（${area.labelEn}），溫度 ${temp}，濕度 ${hum}`;
  }
  return `${label}, ${temp}, ${hum} humidity`;
}

export function createHotspotsOverlay(
  store: CabinStore,
  onSelectArea: (areaId: AreaId) => void,
  options?: HotspotsOptions,
): HotspotsController {
  const t = options?.t;
  const hotspotsRoot =
    typeof document !== 'undefined'
      ? document.getElementById('hotspots-root')
      : null;
  const tethersSvg =
    typeof document !== 'undefined'
      ? (document.getElementById('tethers-svg') as SVGSVGElement | null)
      : null;
  const cardRoot =
    typeof document !== 'undefined' ? document.getElementById('card-root') : null;

  const projVec = new THREE.Vector3();
  const records = new Map<AreaId, AreaPinRecord>();
  const recordList: AreaPinRecord[] = [];
  const clickListeners: Array<{ el: HTMLButtonElement; fn: () => void }> = [];

  // Create semantic <button class="hotspot-pin"> for all 5 CABIN_AREAS
  if (hotspotsRoot && typeof document !== 'undefined') {
    const fragment = document.createDocumentFragment();
    const initialState = store.getState();

    for (const area of CABIN_AREAS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hotspot-pin is-hidden';
      btn.dataset.areaId = area.id;
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', `telemetry-card-${area.id}`);
      btn.setAttribute('aria-label', buildPinAriaLabel(area, initialState, t));

      const halo = document.createElement('span');
      halo.className = 'hotspot-pin__halo';
      halo.setAttribute('aria-hidden', 'true');

      const dot = document.createElement('span');
      dot.className = 'hotspot-pin__dot';
      dot.setAttribute('aria-hidden', 'true');

      const labelEl = document.createElement('span');
      labelEl.className = 'hotspot-pin__label';
      labelEl.setAttribute('aria-hidden', 'true');
      labelEl.textContent = resolveAreaLabel(area, initialState.lang, t);

      btn.append(halo, dot, labelEl);
      fragment.appendChild(btn);

      const handleClick = (): void => {
        onSelectArea(area.id);
      };
      btn.addEventListener('click', handleClick);
      clickListeners.push({ el: btn, fn: handleClick });

      const rec: AreaPinRecord = {
        area,
        button: btn,
        labelEl,
        screenX: 0,
        screenY: 0,
        visible: false,
        hasProjected: false,
        lastAppliedX: Number.NaN,
        lastAppliedY: Number.NaN,
        lastHidden: true,
        lastOccluded: false,
        lastActive: false,
      };
      records.set(area.id, rec);
      recordList.push(rec);
    }

    hotspotsRoot.appendChild(fragment);
  }

  // Create SVG tether primitives inside #tethers-svg while preserving <defs>
  let tetherGroup: SVGGElement | null = null;
  let tetherPath: SVGPathElement | null = null;
  let tetherCardRing: SVGCircleElement | null = null;
  let tetherCardCore: SVGCircleElement | null = null;
  let tetherPinDot: SVGCircleElement | null = null;

  if (tethersSvg && typeof document !== 'undefined') {
    tetherGroup = document.createElementNS(SVG_NS, 'g');
    tetherGroup.setAttribute('data-role', 'active-tether');
    tetherGroup.style.display = 'none';

    tetherPath = document.createElementNS(SVG_NS, 'path');
    tetherPath.setAttribute('class', 'tether-line tether-line--active');

    tetherPinDot = document.createElementNS(SVG_NS, 'circle');
    tetherPinDot.setAttribute('class', 'tether-anchor-dot');
    tetherPinDot.setAttribute('r', '2.2');

    // Iconic reference-style obsidian ring + crisp white pinpoint on card border
    tetherCardRing = document.createElementNS(SVG_NS, 'circle');
    tetherCardRing.setAttribute('class', 'tether-card-ring');
    tetherCardRing.setAttribute('r', '6.2');
    tetherCardRing.setAttribute('fill', '#0a0b0f');
    tetherCardRing.setAttribute('stroke', 'rgba(255,255,255,0.26)');
    tetherCardRing.setAttribute('stroke-width', '1.2');

    tetherCardCore = document.createElementNS(SVG_NS, 'circle');
    tetherCardCore.setAttribute('class', 'tether-card-core');
    tetherCardCore.setAttribute('r', '2.2');
    tetherCardCore.setAttribute('fill', '#ffffff');

    tetherGroup.append(tetherPath, tetherPinDot, tetherCardRing, tetherCardCore);
    tethersSvg.appendChild(tetherGroup);
  }

  // Cached layout measurements (updated ONLY on resize / card mount / ResizeObserver, NEVER inside 60fps loop)
  let viewportW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  let viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;
  let lastSvgViewBox = '';
  let lastPathD = '';
  let lastStartX = Number.NaN;
  let lastStartY = Number.NaN;
  let lastEndX = Number.NaN;
  let lastEndY = Number.NaN;
  let lastStartXStr = '';
  let lastStartYStr = '';
  let lastEndXStr = '';
  let lastEndYStr = '';
  let lastTetherVisible = false;
  let obstaclesMeasured = false;

  // Frame-to-frame camera & state cache so idle frames exit in < 0.002 ms with 0 DOM/SVG writes
  const lastCameraView = new THREE.Matrix4();
  const lastCameraProj = new THREE.Matrix4();
  let hasCameraCache = false;
  let lastUpdateWidth = 0;
  let lastUpdateHeight = 0;
  let lastUpdateViewMode: CabinState['viewMode'] | null = null;
  let lastUpdateOpenCardAreaId: AreaId | null = null;
  let layoutSyncDirty = true;

  let trackedCardEl: HTMLElement | null = null;
  let trackedCardAreaId: AreaId | null = null;
  let cachedCardW = DEFAULT_CARD_WIDTH;
  let cachedCardH = DEFAULT_CARD_HEIGHT;
  let cachedDividerY: number | null = null;
  let cardPreferredSide: 'left' | 'right' | null = null;
  let cardHovered = false;
  let lastCardX = Number.NaN;
  let lastCardY = Number.NaN;
  let cardHasDesktopPos = false;
  let cardMobileCleared = false;
  let disposed = false;

  const obstacles: ObstacleBounds = {
    topSafeY: 72,
    bottomSafeY: viewportH - 70,
    minimapLeft: viewportW - 180,
    minimapTop: viewportH - 180,
    minimapActive: false,
  };

  const onCardPointerEnter = (): void => {
    cardHovered = true;
    layoutSyncDirty = true;
  };
  const onCardPointerLeave = (): void => {
    cardHovered = false;
    layoutSyncDirty = true;
  };

  const detachCardListeners = (el: HTMLElement | null): void => {
    if (!el) return;
    el.removeEventListener('pointerenter', onCardPointerEnter);
    el.removeEventListener('pointerleave', onCardPointerLeave);
  };

  const measureObstacles = (): void => {
    if (typeof document === 'undefined') return;
    obstaclesMeasured = true;
    let topBottom = 56;
    let bottomLimit = viewportH - EDGE_MARGIN;
    const hudTop = document.getElementById('hud-top');
    if (hudTop) {
      const r = hudTop.getBoundingClientRect();
      if (r.height > 0) topBottom = Math.max(topBottom, r.bottom);
    }
    const hudControls = document.getElementById('hud-controls');
    if (hudControls) {
      const bar = hudControls.querySelector('.hud-season-bar');
      const r = (bar ?? hudControls).getBoundingClientRect();
      if (r.height > 4) {
        if (r.bottom < viewportH * 0.45) {
          topBottom = Math.max(topBottom, r.bottom);
        } else if (r.top > viewportH * 0.55) {
          bottomLimit = Math.min(bottomLimit, Math.floor(r.top - 14));
        }
      }
    }
    obstacles.topSafeY = Math.ceil(topBottom + 14);
    obstacles.bottomSafeY = Math.max(obstacles.topSafeY + 120, bottomLimit);

    const minimapRoot = document.getElementById('minimap-root');
    if (minimapRoot) {
      const box = minimapRoot.querySelector('.minimap-box') ?? minimapRoot;
      const r = box.getBoundingClientRect();
      if (r.width > 12 && r.height > 12) {
        obstacles.minimapLeft = r.left - 14;
        obstacles.minimapTop = r.top - 14;
        obstacles.minimapActive = true;
      } else {
        obstacles.minimapActive = false;
      }
    } else {
      obstacles.minimapActive = false;
    }
  };

  const measureTrackedCard = (): void => {
    if (!trackedCardEl || !trackedCardEl.isConnected) return;
    const w = trackedCardEl.offsetWidth;
    const h = trackedCardEl.offsetHeight;
    if (w > 40) cachedCardW = w;
    if (h > 40) cachedCardH = h;
    const tempRow = trackedCardEl.querySelector<HTMLElement>('.telemetry-row--temp');
    if (tempRow && tempRow.offsetHeight > 10) {
      let seamOffset: number;
      if (tempRow.offsetParent === trackedCardEl) {
        seamOffset = tempRow.offsetTop + tempRow.offsetHeight;
      } else {
        const cardRect = trackedCardEl.getBoundingClientRect();
        const rowRect = tempRow.getBoundingClientRect();
        seamOffset = rowRect.bottom - cardRect.top;
      }
      cachedDividerY = seamOffset > 28 && seamOffset < cachedCardH - 28 ? seamOffset : null;
    } else {
      cachedDividerY = null;
    }
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined' && typeof document !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      let obstacleChanged = false;
      let cardSizeChanged = false;
      for (const entry of entries) {
        if (entry.target === trackedCardEl) {
          const box = entry.borderBoxSize?.[0];
          const w = box ? box.inlineSize : trackedCardEl.offsetWidth;
          const h = box ? box.blockSize : trackedCardEl.offsetHeight;
          if (w > 40) cachedCardW = Math.ceil(w);
          if (h > 40) cachedCardH = Math.ceil(h);
          measureTrackedCard();
          cardSizeChanged = true;
        } else {
          obstacleChanged = true;
        }
      }
      if (obstacleChanged) {
        measureObstacles();
      }
      if (obstacleChanged || cardSizeChanged) {
        layoutSyncDirty = true;
        syncCardAndTether(store.getState(), viewportW, viewportH);
      }
    });

    for (const id of ['hud-top', 'hud-controls', 'minimap-root']) {
      const el = document.getElementById(id);
      if (el) resizeObserver.observe(el);
    }
  }

  const syncTrackedCardElement = (openAreaId: AreaId | null): HTMLElement | null => {
    if (!cardRoot || !openAreaId) {
      if (trackedCardEl) {
        detachCardListeners(trackedCardEl);
        resizeObserver?.unobserve(trackedCardEl);
        trackedCardEl = null;
      }
      trackedCardAreaId = null;
      cardPreferredSide = null;
      cardHovered = false;
      cardHasDesktopPos = false;
      lastCardX = Number.NaN;
      lastCardY = Number.NaN;
      return null;
    }

    if (
      trackedCardEl &&
      trackedCardEl.isConnected &&
      trackedCardAreaId === openAreaId
    ) {
      return trackedCardEl;
    }

    const currentEl = cardRoot.querySelector<HTMLElement>('.telemetry-card');
    if (currentEl !== trackedCardEl || trackedCardAreaId !== openAreaId) {
      if (trackedCardEl) {
        detachCardListeners(trackedCardEl);
        resizeObserver?.unobserve(trackedCardEl);
      }
      trackedCardEl = currentEl;
      if (trackedCardAreaId !== openAreaId) {
        trackedCardAreaId = openAreaId;
        cardPreferredSide = null;
        cardHovered = false;
        cardHasDesktopPos = false;
        lastCardX = Number.NaN;
        lastCardY = Number.NaN;
      }
      cardMobileCleared = false;
      if (trackedCardEl) {
        trackedCardEl.addEventListener('pointerenter', onCardPointerEnter);
        trackedCardEl.addEventListener('pointerleave', onCardPointerLeave);
        resizeObserver?.observe(trackedCardEl);
        if (!obstaclesMeasured) {
          measureObstacles();
        }
        measureTrackedCard();
      }
    }

    return trackedCardEl;
  };

  const hideTether = (): void => {
    if (tetherGroup && lastTetherVisible) {
      tetherGroup.style.display = 'none';
      lastTetherVisible = false;
    }
  };

  const showTether = (): void => {
    if (tetherGroup && !lastTetherVisible) {
      tetherGroup.style.display = '';
      lastTetherVisible = true;
    }
  };

  const syncCardAndTether = (state: CabinState, width: number, height: number): void => {
    const openAreaId = state.openCardAreaId;
    const cardEl = syncTrackedCardElement(openAreaId);

    if (!openAreaId || !cardEl) {
      if (openAreaId && !cardEl) {
        layoutSyncDirty = true;
      }
      hideTether();
      return;
    }

    // Mobile (< 768px): hide SVG tether and let hud.css bottom sheet dock cleanly
    if (width < DESKTOP_BREAKPOINT) {
      hideTether();
      if (!cardMobileCleared) {
        cardEl.style.left = '';
        cardEl.style.top = '';
        cardMobileCleared = true;
        cardHasDesktopPos = false;
        lastCardX = Number.NaN;
        lastCardY = Number.NaN;
      }
      return;
    }

    cardMobileCleared = false;

    const cardW = cachedCardW;
    const cardH = cachedCardH;
    const topSafeY = clamp(obstacles.topSafeY, 64, Math.max(64, height - cardH - EDGE_MARGIN));
    const bottomSafeY = clamp(obstacles.bottomSafeY, topSafeY + 120, height - EDGE_MARGIN);
    const maxCardX = Math.max(EDGE_MARGIN, width - EDGE_MARGIN - cardW);
    const maxCardY = Math.max(topSafeY, bottomSafeY - cardH);

    const rec = records.get(openAreaId);
    const pinVisible = Boolean(
      rec && rec.visible && state.viewMode !== 'interior',
    );

    if (!pinVisible || !rec) {
      // Interior mode or off-screen anchor: dock card safely on left without tether
      hideTether();
      const fallbackX = snapHalfPx(clamp(EDGE_MARGIN + 8, EDGE_MARGIN, maxCardX));
      const fallbackY = snapHalfPx(clamp(topSafeY + 8, topSafeY, maxCardY));
      if (fallbackX !== lastCardX || fallbackY !== lastCardY) {
        cardEl.style.left = `${fallbackX}px`;
        cardEl.style.top = `${fallbackY}px`;
        lastCardX = fallbackX;
        lastCardY = fallbackY;
        cardHasDesktopPos = true;
      }
      return;
    }

    const pinX = rec.screenX;
    const pinY = rec.screenY;

    let cardX = lastCardX;
    let cardY = lastCardY;

    // Keep card anchored still while user hovers/interacts with controls inside it
    const shouldFreezeCard = cardHovered && cardHasDesktopPos;

    if (!shouldFreezeCard) {
      const rightCandidateX = pinX + CARD_GAP_X;
      const leftCandidateX = pinX - CARD_GAP_X - cardW;
      const rightFits = rightCandidateX + cardW <= width - EDGE_MARGIN;
      const leftFits = leftCandidateX >= EDGE_MARGIN;

      // Choose preferred side away from cabin center with hysteresis
      let chosenSide: 'left' | 'right';
      if (cardPreferredSide === 'left' && leftFits && pinX - (leftCandidateX + cardW) >= 20) {
        chosenSide = 'left';
      } else if (cardPreferredSide === 'right' && rightFits && rightCandidateX - pinX >= 20) {
        chosenSide = 'right';
      } else if (pinX < width * 0.46) {
        chosenSide = leftFits ? 'left' : rightFits ? 'right' : 'left';
      } else {
        chosenSide = rightFits ? 'right' : leftFits ? 'left' : 'right';
      }

      cardPreferredSide = chosenSide;

      let targetX = chosenSide === 'right' ? rightCandidateX : leftCandidateX;
      let targetY = pinY - cardH * 0.44;

      targetX = clamp(targetX, EDGE_MARGIN, maxCardX);
      targetY = clamp(targetY, topSafeY, maxCardY);

      // Avoid overlapping #minimap-root in bottom-right corner
      if (obstacles.minimapActive) {
        const overlapsMinimap =
          targetX + cardW > obstacles.minimapLeft &&
          targetY + cardH > obstacles.minimapTop;
        if (overlapsMinimap) {
          const liftedY = obstacles.minimapTop - cardH;
          if (liftedY >= topSafeY) {
            targetY = liftedY;
          } else if (leftFits) {
            cardPreferredSide = 'left';
            targetX = clamp(leftCandidateX, EDGE_MARGIN, maxCardX);
          } else {
            targetX = clamp(obstacles.minimapLeft - cardW, EDGE_MARGIN, maxCardX);
          }
        }
      }

      // Final clamp guarantees card never clips viewport or HUD header
      targetX = snapHalfPx(clamp(targetX, EDGE_MARGIN, maxCardX));
      targetY = snapHalfPx(clamp(targetY, topSafeY, maxCardY));

      if (
        !cardHasDesktopPos ||
        Math.abs(targetX - lastCardX) >= 0.5 ||
        Math.abs(targetY - lastCardY) >= 0.5
      ) {
        cardX = targetX;
        cardY = targetY;
        cardEl.style.left = `${cardX}px`;
        cardEl.style.top = `${cardY}px`;
        lastCardX = cardX;
        lastCardY = cardY;
        cardHasDesktopPos = true;
      }
    }

    // Update crisp cubic Bezier SVG tether connecting card edge anchor node directly to 3D pin
    if (!tethersSvg || !tetherPath || !tetherCardRing || !tetherCardCore || !tetherPinDot) return;

    const desiredViewBox = `0 0 ${Math.round(width)} ${Math.round(height)}`;
    if (desiredViewBox !== lastSvgViewBox) {
      tethersSvg.setAttribute('viewBox', desiredViewBox);
      lastSvgViewBox = desiredViewBox;
    }

    let endX: number;
    let endY: number;
    let horizontalAttach = true;

    const seamYOffset = cachedDividerY ?? cardH * 0.44;
    if (pinX <= cardX) {
      endX = cardX;
      endY = clamp(cardY + seamYOffset, cardY + 28, cardY + cardH - 28);
    } else if (pinX >= cardX + cardW) {
      endX = cardX + cardW;
      endY = clamp(cardY + seamYOffset, cardY + 28, cardY + cardH - 28);
    } else {
      horizontalAttach = false;
      endX = clamp(pinX, cardX + 28, cardX + cardW - 28);
      endY = pinY < cardY + cardH * 0.5 ? cardY : cardY + cardH;
    }

    // Guarantee non-zero SVG bounding box height/width so objectBoundingBox linearGradient never degenerates
    if (horizontalAttach && Math.abs(endY - pinY) < 18) {
      const nudgedDown = endY + 22;
      const nudgedUp = endY - 22;
      if (nudgedDown <= cardY + cardH - 28) {
        endY = nudgedDown;
      } else if (nudgedUp >= cardY + 28) {
        endY = nudgedUp;
      }
    } else if (!horizontalAttach && Math.abs(endX - pinX) < 18) {
      const nudgedRight = endX + 22;
      const nudgedLeft = endX - 22;
      if (nudgedRight <= cardX + cardW - 28) {
        endX = nudgedRight;
      } else if (nudgedLeft >= cardX + 28) {
        endX = nudgedLeft;
      }
    }

    const dx = endX - pinX;
    const dy = endY - pinY;
    const dist = Math.hypot(dx, dy);

    if (dist < 14) {
      hideTether();
      return;
    }

    const startX = pinX + (dx / dist) * PIN_RING_OFFSET;
    const startY = pinY + (dy / dist) * PIN_RING_OFFSET;

    if (
      lastPathD !== '' &&
      Math.abs(startX - lastStartX) < MIN_MUTATE_DELTA_PX &&
      Math.abs(startY - lastStartY) < MIN_MUTATE_DELTA_PX &&
      Math.abs(endX - lastEndX) < MIN_MUTATE_DELTA_PX &&
      Math.abs(endY - lastEndY) < MIN_MUTATE_DELTA_PX
    ) {
      showTether();
      return;
    }

    let cx1: number;
    let cy1: number;
    let cx2: number;
    let cy2: number;

    if (horizontalAttach) {
      const bend = Math.min(Math.abs(endX - startX) * 0.52, 92);
      const dir = endX >= startX ? 1 : -1;
      cx1 = startX + dir * bend;
      cy1 = startY;
      cx2 = endX - dir * bend;
      cy2 = endY;
    } else {
      const bend = Math.min(Math.abs(endY - startY) * 0.52, 72);
      const dir = endY >= startY ? 1 : -1;
      cx1 = startX;
      cy1 = startY + dir * bend;
      cx2 = endX;
      cy2 = endY - dir * bend;
    }

    const startXStr = fmtSvgNum(startX);
    const startYStr = fmtSvgNum(startY);
    const endXStr = fmtSvgNum(endX);
    const endYStr = fmtSvgNum(endY);
    const d = `M ${startXStr} ${startYStr} C ${fmtSvgNum(cx1)} ${fmtSvgNum(cy1)}, ${fmtSvgNum(cx2)} ${fmtSvgNum(cy2)}, ${endXStr} ${endYStr}`;

    lastStartX = startX;
    lastStartY = startY;
    lastEndX = endX;
    lastEndY = endY;

    if (d !== lastPathD) {
      tetherPath.setAttribute('d', d);
      lastPathD = d;
      if (startXStr !== lastStartXStr) {
        tetherPinDot.setAttribute('cx', startXStr);
        lastStartXStr = startXStr;
      }
      if (startYStr !== lastStartYStr) {
        tetherPinDot.setAttribute('cy', startYStr);
        lastStartYStr = startYStr;
      }
      if (endXStr !== lastEndXStr) {
        tetherCardRing.setAttribute('cx', endXStr);
        tetherCardCore.setAttribute('cx', endXStr);
        lastEndXStr = endXStr;
      }
      if (endYStr !== lastEndYStr) {
        tetherCardRing.setAttribute('cy', endYStr);
        tetherCardCore.setAttribute('cy', endYStr);
        lastEndYStr = endYStr;
      }
    }

    showTether();
  };

  let lastRenderedLang: Lang | null = null;
  let lastOpenAreaId: AreaId | null = null;

  const syncStoreDrivenPinState = (state: CabinState): void => {
    const langChanged = state.lang !== lastRenderedLang;
    const openChanged = state.openCardAreaId !== lastOpenAreaId;
    const inInterior = state.viewMode === 'interior';

    for (const rec of records.values()) {
      const isActive = state.openCardAreaId === rec.area.id;
      if (isActive !== rec.lastActive) {
        rec.button.classList.toggle('is-active', isActive);
        rec.button.setAttribute('aria-expanded', isActive ? 'true' : 'false');
        rec.lastActive = isActive;
      }

      if (langChanged) {
        rec.labelEl.textContent = resolveAreaLabel(rec.area, state.lang, t);
      }

      if (langChanged || openChanged) {
        rec.button.setAttribute('aria-label', buildPinAriaLabel(rec.area, state, t));
      }

      if (inInterior && !rec.lastHidden) {
        rec.visible = false;
        rec.button.classList.add('is-hidden');
        rec.button.tabIndex = -1;
        rec.button.setAttribute('aria-hidden', 'true');
        rec.lastHidden = true;
      }
    }

    lastRenderedLang = state.lang;
    lastOpenAreaId = state.openCardAreaId;

    // Position a newly mounted telemetry card before first paint if pins are already projected
    if (openChanged || inInterior) {
      layoutSyncDirty = true;
      queueMicrotask(() => {
        if (disposed) return;
        syncCardAndTether(store.getState(), viewportW, viewportH);
      });
    }
  };

  const handleResize = (): void => {
    if (typeof window === 'undefined' || disposed) return;
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;
    layoutSyncDirty = true;
    measureObstacles();
    measureTrackedCard();
    syncCardAndTether(store.getState(), viewportW, viewportH);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', handleResize, { passive: true });
    measureObstacles();
  }

  const unsubscribe = store.subscribe(syncStoreDrivenPinState);
  syncStoreDrivenPinState(store.getState());

  const update = (
    camera: THREE.PerspectiveCamera,
    width: number,
    height: number,
  ): void => {
    if (disposed || width <= 0 || height <= 0) return;

    const state = store.getState();

    if (
      hasCameraCache &&
      !layoutSyncDirty &&
      width === lastUpdateWidth &&
      height === lastUpdateHeight &&
      state.viewMode === lastUpdateViewMode &&
      state.openCardAreaId === lastUpdateOpenCardAreaId &&
      matricesNearlyEqual(camera.matrixWorldInverse, lastCameraView) &&
      matricesNearlyEqual(camera.projectionMatrix, lastCameraProj)
    ) {
      return;
    }

    if (width !== viewportW || height !== viewportH) {
      viewportW = width;
      viewportH = height;
      measureObstacles();
    }

    lastCameraView.copy(camera.matrixWorldInverse);
    lastCameraProj.copy(camera.projectionMatrix);
    hasCameraCache = true;
    lastUpdateWidth = width;
    lastUpdateHeight = height;
    lastUpdateViewMode = state.viewMode;
    lastUpdateOpenCardAreaId = state.openCardAreaId;
    layoutSyncDirty = false;

    const inInterior = state.viewMode === 'interior';
    const isCutaway = state.viewMode === 'cutaway';
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

    for (let i = 0; i < recordList.length; i += 1) {
      const rec = recordList[i]!;
      if (inInterior) {
        rec.visible = false;
        if (!rec.lastHidden) {
          rec.button.classList.add('is-hidden');
          rec.button.tabIndex = -1;
          rec.button.setAttribute('aria-hidden', 'true');
          rec.lastHidden = true;
        }
        continue;
      }

      const anchor = isCutaway ? rec.area.cutawayAnchor : rec.area.hotspotAnchor;
      projVec.set(anchor[0], anchor[1], anchor[2]).project(camera);

      // Clip anchors behind camera or outside clip frustum
      if (projVec.z > 1 || projVec.z < -1) {
        rec.visible = false;
        if (!rec.lastHidden) {
          rec.button.classList.add('is-hidden');
          rec.button.tabIndex = -1;
          rec.button.setAttribute('aria-hidden', 'true');
          rec.lastHidden = true;
        }
        continue;
      }

      const rawX = (projVec.x * 0.5 + 0.5) * width;
      const rawY = (-projVec.y * 0.5 + 0.5) * height;
      const onScreen =
        rawX >= -44 && rawX <= width + 44 && rawY >= -44 && rawY <= height + 44;

      if (!onScreen) {
        rec.visible = false;
        if (!rec.lastHidden) {
          rec.button.classList.add('is-hidden');
          rec.button.tabIndex = -1;
          rec.button.setAttribute('aria-hidden', 'true');
          rec.lastHidden = true;
        }
        continue;
      }

      // Snap to 0.5px / DPR when near-idle to eliminate subpixel jitter
      let x: number;
      let y: number;
      if (!rec.hasProjected) {
        x = snapHalfPx(rawX);
        y = snapHalfPx(rawY);
      } else {
        const delta = Math.hypot(rawX - rec.lastAppliedX, rawY - rec.lastAppliedY);
        if (delta < IDLE_DEADBAND_PX) {
          x = rec.lastAppliedX;
          y = rec.lastAppliedY;
        } else if (delta < 2.5) {
          x = snapByDpr(rawX, dpr);
          y = snapByDpr(rawY, dpr);
        } else {
          x = snapHalfPx(rawX);
          y = snapHalfPx(rawY);
        }
      }

      const movedEnough =
        !Number.isFinite(rec.lastAppliedX) ||
        Math.abs(x - rec.lastAppliedX) >= MIN_MUTATE_DELTA_PX ||
        Math.abs(y - rec.lastAppliedY) >= MIN_MUTATE_DELTA_PX;

      if (!movedEnough) {
        x = rec.lastAppliedX;
        y = rec.lastAppliedY;
      }

      rec.screenX = x;
      rec.screenY = y;
      rec.visible = true;
      rec.hasProjected = true;

      // Zero-reflow GPU transform update ONLY when coordinates changed by >= 0.25px
      if (movedEnough) {
        rec.button.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        rec.lastAppliedX = x;
        rec.lastAppliedY = y;
      }

      if (rec.lastHidden) {
        rec.button.classList.remove('is-hidden');
        rec.button.tabIndex = 0;
        rec.button.setAttribute('aria-hidden', 'false');
        rec.lastHidden = false;
      }

      // Softly dim non-active pins only if they drift directly beneath the top HUD bar
      const occluded =
        state.openCardAreaId !== rec.area.id && y < obstacles.topSafeY - 18;
      if (occluded !== rec.lastOccluded) {
        rec.button.classList.toggle('is-occluded', occluded);
        rec.lastOccluded = occluded;
      }
    }

    syncCardAndTether(state, width, height);
  };

  const getAnchorScreenPos = (areaId: AreaId): HotspotScreenPosition | null => {
    const rec = records.get(areaId);
    if (!rec) return null;
    return {
      x: rec.screenX,
      y: rec.screenY,
      visible: rec.visible,
    };
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    unsubscribe();
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', handleResize);
    }
    resizeObserver?.disconnect();
    resizeObserver = null;
    detachCardListeners(trackedCardEl);
    trackedCardEl = null;

    for (const { el, fn } of clickListeners) {
      el.removeEventListener('click', fn);
      el.remove();
    }
    clickListeners.length = 0;
    recordList.length = 0;
    records.clear();

    if (tetherGroup) {
      tetherGroup.remove();
      tetherGroup = null;
      tetherPath = null;
      tetherCardRing = null;
      tetherCardCore = null;
      tetherPinDot = null;
    }
  };

  return {
    update,
    getAnchorScreenPos,
    dispose,
  };
}
