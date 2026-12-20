import { getStrings, stripTrailingArrow } from '../i18n/strings';
import type { LandmarkId, LandmarkSpec, LangCode, WorldContract } from '../types/world';

export interface PortalSheetCallbacks {
  onClose: () => void;
  onReplayMechanic: (id: LandmarkId) => void;
  onLandmarkChange?: (id: LandmarkId | null, slot: HTMLElement, lang: LangCode) => void;
}

export interface PortalSheetController {
  sync(landmarkId: LandmarkId | null, lang: LangCode): void;
  getMicroSlot(): HTMLElement;
  dispose(): void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const DISMISS_DISTANCE_PX = 64;
const DISMISS_VELOCITY_PX_MS = 0.45;
const RUBBER_BAND_FACTOR = 0.22;

function createSvgIcon(paths: readonly string[]): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'hud-icon');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < paths.length; i += 1) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', paths[i]);
    svg.appendChild(path);
  }
  return svg;
}

export function createPortalSheet(
  container: HTMLElement,
  contract: WorldContract,
  callbacks: PortalSheetCallbacks,
): PortalSheetController {
  const landmarkMap = new Map<LandmarkId, LandmarkSpec>();
  for (let i = 0; i < contract.landmarks.length; i += 1) {
    const spec = contract.landmarks[i];
    landmarkMap.set(spec.id, spec);
  }

  const backdrop = document.createElement('div');
  backdrop.className = 'mobile-sheet-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');

  const sheet = document.createElement('aside');
  sheet.className = 'portal-sheet';
  sheet.setAttribute('data-portal-sheet', '');
  sheet.setAttribute('role', 'region');
  sheet.setAttribute('aria-modal', 'false');
  sheet.setAttribute('aria-hidden', 'true');
  sheet.setAttribute('aria-labelledby', 'portal-sheet-title');
  sheet.tabIndex = -1;

  const dragHandle = document.createElement('div');
  dragHandle.className = 'sheet-drag-handle';
  dragHandle.setAttribute('aria-hidden', 'true');
  const dragPill = document.createElement('span');
  dragPill.className = 'sheet-drag-pill';
  dragHandle.appendChild(dragPill);

  const body = document.createElement('div');
  body.className = 'portal-body portal-sheet-body';

  // 1. Editorial Header: Title + route pill + close button
  const header = document.createElement('div');
  header.className = 'portal-header';

  const titleGroup = document.createElement('div');
  titleGroup.className = 'portal-title-group';

  const titleEl = document.createElement('h2');
  titleEl.className = 'portal-title';
  titleEl.id = 'portal-sheet-title';

  const routeEl = document.createElement('span');
  routeEl.className = 'portal-route tnum';

  titleGroup.append(titleEl, routeEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'portal-close';
  closeBtn.setAttribute('data-sheet-close', '');
  closeBtn.appendChild(createSvgIcon(['M4 4L12 12', 'M12 4L4 12']));

  header.append(titleGroup, closeBtn);

  // 2. Editorial 1-2 line summary
  const summaryEl = document.createElement('p');
  summaryEl.className = 'portal-summary';

  // 3. Replay mechanic button + 4. Primary warm-amber CTA link
  const actions = document.createElement('div');
  actions.className = 'portal-actions';

  const replayBtn = document.createElement('button');
  replayBtn.type = 'button';
  replayBtn.className = 'portal-replay';
  replayBtn.setAttribute('data-replay-mechanic', '');
  replayBtn.appendChild(
    createSvgIcon(['M13 8a5 5 0 1 1-1.4-3.46', 'M13 3v3.5H9.5']),
  );
  const replayLabelEl = document.createElement('span');
  replayBtn.appendChild(replayLabelEl);

  const microSlot = document.createElement('div');
  microSlot.className = 'portal-micro';
  microSlot.setAttribute('data-portal-micro', '');

  const ctaLink = document.createElement('a');
  ctaLink.className = 'portal-cta';
  ctaLink.setAttribute('data-portal-cta', '');
  ctaLink.href = '/';
  const ctaLabelEl = document.createElement('span');
  ctaLink.append(
    ctaLabelEl,
    createSvgIcon(['M4.5 11.5L11.5 4.5', 'M6 4.5H11.5V10']),
  );

  actions.append(replayBtn, microSlot, ctaLink);
  body.append(header, summaryEl, actions);
  sheet.append(dragHandle, body);
  container.append(backdrop, sheet);

  let activeLandmark: LandmarkId | null = null;
  let lastLang: LangCode | null = null;
  let isOpen = false;
  let restoreFocusEl: HTMLElement | null = null;
  let disposed = false;

  // Swipe-down gesture state
  let activePointerId: number | null = null;
  let startY = 0;
  let lastY = 0;
  let lastTime = 0;
  let currentDy = 0;
  let velocityY = 0;

  function resetDragOffset(): void {
    currentDy = 0;
    velocityY = 0;
    sheet.classList.remove('is-dragging');
    sheet.style.setProperty('--dy', '0px');
  }

  function onBackdropClick(): void {
    if (isOpen) {
      callbacks.onClose();
    }
  }

  function onCloseClick(): void {
    if (isOpen) {
      callbacks.onClose();
    }
  }

  function onReplayClick(): void {
    if (activeLandmark !== null) {
      callbacks.onReplayMechanic(activeLandmark);
    }
  }

  function onHandlePointerDown(e: PointerEvent): void {
    if (!isOpen || activePointerId !== null) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerId = e.pointerId;
    startY = e.clientY;
    lastY = e.clientY;
    lastTime = e.timeStamp;
    currentDy = 0;
    velocityY = 0;
    sheet.classList.add('is-dragging');
    try {
      dragHandle.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic pointer events in headless tests may not own an active capture ID
    }
  }

  function onHandlePointerMove(e: PointerEvent): void {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    const rawDy = e.clientY - startY;
    const dt = Math.max(1, e.timeStamp - lastTime);
    velocityY = (e.clientY - lastY) / dt;
    lastY = e.clientY;
    lastTime = e.timeStamp;
    currentDy = rawDy < 0 ? rawDy * RUBBER_BAND_FACTOR : rawDy;
    sheet.style.setProperty('--dy', `${currentDy.toFixed(1)}px`);
  }

  function finishDrag(e: PointerEvent, cancelled: boolean): void {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    const capturedId = activePointerId;
    activePointerId = null;
    try {
      if (dragHandle.hasPointerCapture(capturedId)) {
        dragHandle.releasePointerCapture(capturedId);
      }
    } catch {
      // Ignore synthetic pointer release errors
    }
    const shouldDismiss =
      !cancelled &&
      (currentDy > DISMISS_DISTANCE_PX || velocityY > DISMISS_VELOCITY_PX_MS);
    resetDragOffset();
    if (shouldDismiss && isOpen) {
      callbacks.onClose();
    }
  }

  function onHandlePointerUp(e: PointerEvent): void {
    finishDrag(e, false);
  }

  function onHandlePointerCancel(e: PointerEvent): void {
    finishDrag(e, true);
  }

  function onSheetKeyDown(e: KeyboardEvent): void {
    if (!isOpen || e.key !== 'Tab') return;
    const nodes = sheet.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const focusables: HTMLElement[] = [];
    for (let i = 0; i < nodes.length; i += 1) {
      if (nodes[i].offsetParent !== null) {
        focusables.push(nodes[i]);
      }
    }
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const current = document.activeElement;
    if (e.shiftKey && (current === first || current === sheet)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && current === last) {
      e.preventDefault();
      first.focus();
    }
  }

  backdrop.addEventListener('click', onBackdropClick);
  closeBtn.addEventListener('click', onCloseClick);
  replayBtn.addEventListener('click', onReplayClick);
  dragHandle.addEventListener('pointerdown', onHandlePointerDown);
  dragHandle.addEventListener('pointermove', onHandlePointerMove);
  dragHandle.addEventListener('pointerup', onHandlePointerUp);
  dragHandle.addEventListener('pointercancel', onHandlePointerCancel);
  sheet.addEventListener('keydown', onSheetKeyDown);

  function sync(landmarkId: LandmarkId | null, lang: LangCode): void {
    if (disposed) return;
    if (landmarkId === activeLandmark && lang === lastLang) return;

    const strings = getStrings(lang);
    const nextOpen = landmarkId !== null && landmarkMap.has(landmarkId);
    const langChanged = lang !== lastLang;
    const landmarkChanged = landmarkId !== activeLandmark;

    if (langChanged) {
      closeBtn.setAttribute('aria-label', strings.portal.close);
      replayLabelEl.textContent = strings.portal.replayMechanic;
      sheet.setAttribute('aria-label', strings.aria.portalRegion);
      dragHandle.setAttribute('title', strings.portal.dragToClose);
    }

    if (nextOpen && landmarkId !== null && (landmarkChanged || langChanged)) {
      const spec = landmarkMap.get(landmarkId);
      if (spec) {
        const copy = spec.copy[lang];
        titleEl.textContent = copy.title;
        routeEl.textContent = spec.route;
        summaryEl.textContent = copy.summary;
        replayLabelEl.textContent = copy.mechanicLabel || strings.portal.replayMechanic;
        replayBtn.setAttribute('title', copy.mechanicLabel);
        replayBtn.setAttribute(
          'aria-label',
          `${strings.portal.replayMechanic}${lang === 'zh' ? '：' : ': '}${copy.mechanicLabel}`,
        );
        ctaLink.setAttribute('href', spec.route);
        ctaLabelEl.textContent = stripTrailingArrow(copy.cta);
      }
    }

    const prevEffective = isOpen ? activeLandmark : null;
    const nextEffective = nextOpen ? landmarkId : null;

    if (nextOpen !== isOpen) {
      isOpen = nextOpen;
      if (nextOpen) {
        const currentFocus = document.activeElement;
        restoreFocusEl =
          currentFocus instanceof HTMLElement && !sheet.contains(currentFocus)
            ? currentFocus
            : null;
        resetDragOffset();
        body.scrollTop = 0;
        backdrop.classList.add('is-open');
        sheet.classList.add('is-open');
        sheet.setAttribute('aria-hidden', 'false');
        queueMicrotask(() => {
          if (!disposed && isOpen) {
            sheet.focus({ preventScroll: true });
          }
        });
      } else {
        activePointerId = null;
        resetDragOffset();
        backdrop.classList.remove('is-open');
        sheet.classList.remove('is-open');
        sheet.setAttribute('aria-hidden', 'true');
        const target = restoreFocusEl;
        restoreFocusEl = null;
        if (target && target.isConnected) {
          target.focus({ preventScroll: true });
        }
      }
    } else if (nextOpen && landmarkChanged) {
      body.scrollTop = 0;
    }

    activeLandmark = landmarkId;
    lastLang = lang;

    if (
      callbacks.onLandmarkChange &&
      (nextEffective !== prevEffective || (nextEffective !== null && langChanged))
    ) {
      callbacks.onLandmarkChange(nextEffective, microSlot, lang);
    }
  }

  function getMicroSlot(): HTMLElement {
    return microSlot;
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    if (isOpen && callbacks.onLandmarkChange) {
      callbacks.onLandmarkChange(null, microSlot, lastLang ?? 'zh');
    }
    backdrop.removeEventListener('click', onBackdropClick);
    closeBtn.removeEventListener('click', onCloseClick);
    replayBtn.removeEventListener('click', onReplayClick);
    dragHandle.removeEventListener('pointerdown', onHandlePointerDown);
    dragHandle.removeEventListener('pointermove', onHandlePointerMove);
    dragHandle.removeEventListener('pointerup', onHandlePointerUp);
    dragHandle.removeEventListener('pointercancel', onHandlePointerCancel);
    sheet.removeEventListener('keydown', onSheetKeyDown);
    backdrop.remove();
    sheet.remove();
  }

  return { sync, getMicroSlot, dispose };
}
