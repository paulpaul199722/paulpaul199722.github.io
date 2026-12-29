import { COPY } from './copy.js';
import { createCityEngine } from './scene.js';

function normalizeHour(hour) {
  return ((hour % 24) + 24) % 24;
}

function formatHourParts(hour) {
  const h = normalizeHour(hour);
  const totalMin = Math.round(h * 60) % 1440;
  const hh24 = Math.floor(totalMin / 60);
  const mm = totalMin % 60;
  const meridiem = hh24 >= 12 ? 'PM' : 'AM';
  const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
  const digits = `${hh12}:${String(mm).padStart(2, '0')}`;
  return { digits, meridiem, full: `${digits} ${meridiem}` };
}

function formatRulerMajorHour(hour24) {
  const h = ((hour24 % 24) + 24) % 24;
  const meridiem = h >= 12 ? 'PM' : 'AM';
  const hh12 = h % 12 === 0 ? 12 : h % 12;
  return `${hh12} ${meridiem}`;
}

function pickClockLine(hour) {
  const h = normalizeHour(hour);
  const lines = COPY.CLOCK_LINES;
  let picked = lines[0]?.text || '';
  for (let i = 0; i < lines.length; i += 1) {
    if (h >= lines[i].hour) {
      picked = lines[i].text;
    } else {
      break;
    }
  }
  return picked;
}

function getIslandById(id) {
  return COPY.ISLANDS.find((item) => item.id === id) || COPY.ISLANDS[0];
}

function getPlaceInfo(islandId, placeId) {
  const island = getIslandById(islandId);
  const places = island.places;
  const idx = places.findIndex((p) => p.id === placeId);
  if (idx === -1) return null;
  const next = places[(idx + 1) % places.length];
  return { island, place: places[idx], nextPlace: next, index: idx };
}

function bootSleepless() {
  const root = document.documentElement;
  const metaTheme = document.getElementById('meta-theme-color');
  const heroTitle = document.getElementById('hero-title');
  const canvas = document.getElementById('city-canvas');
  const labelsLayer = document.getElementById('labels-layer');
  const hud = document.getElementById('hud');
  const clockDigits = document.getElementById('clock-digits');
  const clockMeridiem = document.getElementById('clock-meridiem');
  const clockLine = document.getElementById('clock-line');
  const islandSwitcher = document.getElementById('island-switcher');
  const hintText = document.getElementById('hint-text');
  const timeRuler = document.getElementById('time-ruler');
  const timeRulerTrack = document.getElementById('time-ruler-track');

  const placeCard = document.getElementById('place-card');
  const cardHour = document.getElementById('card-hour');
  const cardName = document.getElementById('card-name');
  const cardLine = document.getElementById('card-line');
  const factLabelGoFor = document.getElementById('fact-label-gofor');
  const factLabelStayFor = document.getElementById('fact-label-stayfor');
  const factLabelBring = document.getElementById('fact-label-bring');
  const cardGoFor = document.getElementById('card-gofor');
  const cardStayFor = document.getElementById('card-stayfor');
  const cardBring = document.getElementById('card-bring');
  const btnNextPlace = document.getElementById('btn-next-place');
  const btnBackCity = document.getElementById('btn-back-city');

  const dataScript = document.getElementById('island-data');
  const islandsData = dataScript ? JSON.parse(dataScript.textContent || '{}') : {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Static copy hydration
  hintText.textContent = COPY.HINT;
  factLabelGoFor.textContent = COPY.FACT_LABELS.goFor;
  factLabelStayFor.textContent = COPY.FACT_LABELS.stayFor;
  factLabelBring.textContent = COPY.FACT_LABELS.bring;
  btnBackCity.textContent = COPY.BUTTONS.backToCity;

  // Build hero title letters
  heroTitle.setAttribute('aria-label', COPY.TITLE);
  const titleInner = document.createElement('span');
  titleInner.className = 'hero-title__inner';
  titleInner.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < COPY.TITLE.length; i += 1) {
    const slot = document.createElement('span');
    slot.className = 'hero-title__slot';
    const ch = document.createElement('span');
    ch.className = 'hero-title__char';
    ch.style.setProperty('--i', String(i));
    ch.textContent = COPY.TITLE[i];
    slot.appendChild(ch);
    titleInner.appendChild(slot);
  }
  heroTitle.replaceChildren(titleInner);

  let cachedTitleBottom = window.innerHeight * 0.085;
  let cachedMobileLabelTop = window.innerHeight * 0.16;
  function fitHeroTitle() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const probeSize = 100;
    root.style.setProperty('--title-size', `${probeSize}px`);
    const measuredW = titleInner.getBoundingClientRect().width;
    if (measuredW > 0) {
      const targetW = vw * 0.96;
      const byWidth = probeSize * (targetW / measuredW);
      const maxByHeight = vh * 0.24;
      const fitted = Math.max(28, Math.min(byWidth, maxByHeight));
      root.style.setProperty('--title-size', `${fitted.toFixed(2)}px`);
    }
    const titleRect = heroTitle.getBoundingClientRect();
    cachedTitleBottom = Math.max(vh * 0.085, titleRect.bottom + 8);
    const switcherTop = Math.max(vh * 0.095, titleRect.bottom + 10);
    root.style.setProperty('--mobile-switcher-top', `${Math.ceil(switcherTop)}px`);
    if (vw <= 640) {
      const swRect = islandSwitcher.getBoundingClientRect();
      cachedMobileLabelTop = Math.max(cachedTitleBottom + 44, swRect.bottom + 10);
    } else {
      cachedMobileLabelTop = cachedTitleBottom;
    }
  }

  // Build island switcher buttons
  const switcherButtons = new Map();
  for (const island of COPY.ISLANDS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'island-pill';
    btn.dataset.islandId = island.id;
    btn.textContent = island.name;
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => {
      if (latestState.islandId === island.id && latestState.mode === 'orbit') return;
      engine.selectIsland(island.id);
    });
    islandSwitcher.appendChild(btn);
    switcherButtons.set(island.id, btn);
  }

  // Ruler rendering (seamless -24..+48 hour strip)
  let rulerPxPerHour = 68;
  let rulerIslandId = '';
  function getRulerPxPerHour() {
    return window.innerWidth <= 640 ? 50 : 68;
  }

  function rebuildRulerTrack(islandId) {
    rulerPxPerHour = getRulerPxPerHour();
    rulerIslandId = islandId;
    const frag = document.createDocumentFragment();
    for (let h = -24; h <= 48; h += 1) {
      const x = h * rulerPxPerHour;
      const isMajor = h % 2 === 0;
      const tick = document.createElement('span');
      tick.className = isMajor ? 'time-ruler__tick time-ruler__tick--major' : 'time-ruler__tick';
      tick.style.insetInlineStart = `${x}px`;
      frag.appendChild(tick);

      if (isMajor) {
        const lbl = document.createElement('span');
        lbl.className = 'time-ruler__label';
        lbl.style.insetInlineStart = `${x}px`;
        lbl.textContent = formatRulerMajorHour(h);
        frag.appendChild(lbl);
      }
    }

    const island = getIslandById(islandId);
    for (const place of island.places) {
      for (const offset of [-24, 0, 24]) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'time-ruler__dot';
        dot.style.insetInlineStart = `${(place.hour + offset) * rulerPxPerHour}px`;
        dot.dataset.placeId = place.id;
        dot.dataset.hour = String(place.hour);
        dot.title = `${place.name} · ${formatHourParts(place.hour).full}`;
        dot.setAttribute('aria-label', `${place.name} ${formatHourParts(place.hour).full}`);
        frag.appendChild(dot);
      }
    }
    timeRulerTrack.replaceChildren(frag);
  }

  // District labels pool (rebuilt only on island change)
  let labelIslandId = '';
  const labelNodes = new Map();
  let labelsRevealTriggered = false;
  let labelRevealTimeouts = [];

  function clearLabelRevealTimeouts() {
    for (const id of labelRevealTimeouts) {
      clearTimeout(id);
    }
    labelRevealTimeouts = [];
  }

  function measureLabelNode(entry) {
    const rect = entry.el.getBoundingClientRect();
    entry.w = Math.max(64, Math.ceil(rect.width || 88));
    entry.h = Math.max(36, Math.ceil(rect.height || 40));
  }

  function rebuildLabels(islandId) {
    clearLabelRevealTimeouts();
    labelsRevealTriggered = false;
    labelIslandId = islandId;
    labelNodes.clear();

    const island = getIslandById(islandId);
    const frag = document.createDocumentFragment();
    island.places.forEach((place, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'district-label';
      btn.dataset.placeId = place.id;

      const nameEl = document.createElement('span');
      nameEl.className = 'district-label__name';
      nameEl.textContent = place.name;

      const hourEl = document.createElement('span');
      hourEl.className = 'district-label__hour';
      hourEl.textContent = formatHourParts(place.hour).full;

      const lineEl = document.createElement('span');
      lineEl.className = 'district-label__line';
      lineEl.textContent = place.line;

      btn.append(nameEl, hourEl, lineEl);

      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
          engine.setHoveredPlace(place.id);
        }
      });
      btn.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
          if (latestState.hoveredPlaceId === place.id) {
            engine.setHoveredPlace(null);
          }
        }
      });
      btn.addEventListener('focus', () => {
        engine.setHoveredPlace(place.id);
      });
      btn.addEventListener('blur', () => {
        if (latestState.hoveredPlaceId === place.id) {
          engine.setHoveredPlace(null);
        }
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        engine.diveToPlace(place.id);
      });

      frag.appendChild(btn);
      labelNodes.set(place.id, {
        id: place.id,
        index: idx,
        el: btn,
        w: 88,
        h: 40,
        revealed: false,
        hovered: false,
        hiddenFrame: true,
        lastTx: '',
      });
    });

    labelsLayer.replaceChildren(frag);
    for (const entry of labelNodes.values()) {
      measureLabelNode(entry);
    }
  }

  function triggerStaggeredLabelReveal(immediate) {
    if (immediate) {
      labelsRevealTriggered = true;
      clearLabelRevealTimeouts();
      for (const entry of labelNodes.values()) {
        if (!entry.revealed) {
          entry.revealed = true;
          entry.el.classList.add('is-revealed');
        }
      }
      return;
    }
    if (labelsRevealTriggered) return;
    labelsRevealTriggered = true;
    clearLabelRevealTimeouts();

    for (const entry of labelNodes.values()) {
      const showNow = () => {
        entry.revealed = true;
        entry.el.classList.add('is-revealed');
      };
      if (reducedMotion) {
        showNow();
      } else {
        const t = setTimeout(showNow, entry.index * 120 + 16);
        labelRevealTimeouts.push(t);
      }
    }
  }

  // Cached DOM state to eliminate per-frame layout thrashing
  const domCache = {
    bgHex: '',
    inkMode: '',
    titleColor: '',
    digits: '',
    meridiem: '',
    clockLine: '',
    uiFade: '',
    hudHidden: false,
    rulerTx: '',
    rulerAria: '',
    islandId: '',
    hoveredPlaceId: undefined,
    cardVisible: false,
    cardPlaceKey: '',
    canvasHoverClass: false,
  };

  let latestState = {
    hour: 20,
    angleDeg: -135,
    bgHex: '#5F7F9C',
    bgBrightness: 0.45,
    nightFactor: 0.5,
    mode: 'building',
    islandId: COPY.ISLANDS[0].id,
    hoveredPlaceId: null,
    activePlaceId: null,
    uiFade: 1,
    cardVisible: false,
    labelBuildProgress: 0,
    labels: [],
  };

  function resolveAndPositionLabels(labels, hoveredId, uiFade) {
    if (!labels || labels.length === 0) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw <= 640;
    const isTablet = vw <= 1100;
    const topMin = isMobile
      ? Math.max(vh * 0.14, cachedMobileLabelTop)
      : Math.max(vh * 0.09, cachedTitleBottom);
    const bottomSafe = isMobile ? 128 : isTablet ? 180 : 158;
    const bottomMax = Math.max(topMin + 60, vh - bottomSafe);
    const edgePad = 12;

    const active = [];
    for (let i = 0; i < labels.length; i += 1) {
      const item = labels[i];
      const entry = labelNodes.get(item.id);
      if (!entry) continue;

      const isHovered = hoveredId === item.id;
      if (entry.hovered !== isHovered) {
        entry.hovered = isHovered;
        entry.el.classList.toggle('is-hovered', isHovered);
        measureLabelNode(entry);
      }

      const show = Boolean(item.visible) && uiFade > 0.02;
      if (entry.hiddenFrame !== !show) {
        entry.hiddenFrame = !show;
        entry.el.classList.toggle('is-hidden-frame', !show);
      }

      if (!show) continue;

      const halfW = entry.w * 0.5;
      const halfH = entry.h * 0.5;
      const minX = edgePad + halfW;
      const maxX = Math.max(minX, vw - edgePad - halfW);
      const minY = topMin + halfH;
      const maxY = Math.max(minY, bottomMax - halfH);

      active.push({
        entry,
        x: Math.min(maxX, Math.max(minX, item.x)),
        y: Math.min(maxY, Math.max(minY, item.y)),
        w: entry.w,
        h: entry.h,
        minX,
        maxX,
        minY,
        maxY,
      });
    }

    // Iterative AABB collision avoidance so labels never overlap each other
    const padX = 10;
    const padY = 8;
    for (let iter = 0; iter < 10; iter += 1) {
      let moved = false;
      for (let i = 0; i < active.length; i += 1) {
        for (let j = i + 1; j < active.length; j += 1) {
          const a = active[i];
          const b = active[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const overlapX = (a.w + b.w) * 0.5 + padX - Math.abs(dx);
          const overlapY = (a.h + b.h) * 0.5 + padY - Math.abs(dy);

          if (overlapX > 0 && overlapY > 0) {
            moved = true;
            if (overlapY <= overlapX * 1.15) {
              const dirY = dy === 0 ? (i < j ? 1 : -1) : Math.sign(dy);
              const shift = overlapY * 0.5 + 0.5;
              a.y -= dirY * shift;
              b.y += dirY * shift;
            } else {
              const dirX = dx === 0 ? (i < j ? 1 : -1) : Math.sign(dx);
              const shift = overlapX * 0.5 + 0.5;
              a.x -= dirX * shift;
              b.x += dirX * shift;
            }

            a.x = Math.min(a.maxX, Math.max(a.minX, a.x));
            a.y = Math.min(a.maxY, Math.max(a.minY, a.y));
            b.x = Math.min(b.maxX, Math.max(b.minX, b.x));
            b.y = Math.min(b.maxY, Math.max(b.minY, b.y));
          }
        }
      }
      if (!moved) break;
    }

    // Final boundary-stuck safety pass: push one item cleanly aside if clamping re-created overlap
    for (let i = 0; i < active.length; i += 1) {
      for (let j = i + 1; j < active.length; j += 1) {
        const a = active[i];
        const b = active[j];
        const overlapX = (a.w + b.w) * 0.5 + padX - Math.abs(b.x - a.x);
        const overlapY = (a.h + b.h) * 0.5 + padY - Math.abs(b.y - a.y);
        if (overlapX > 0 && overlapY > 0) {
          const roomBelow = b.maxY - b.y;
          const roomRight = b.maxX - b.x;
          if (roomBelow >= overlapY) {
            b.y += overlapY;
          } else if (roomRight >= overlapX) {
            b.x += overlapX;
          } else {
            b.x = Math.max(b.minX, b.x - overlapX);
          }
        }
      }
    }

    for (let i = 0; i < active.length; i += 1) {
      const box = active[i];
      const left = Math.round(box.x - box.w * 0.5);
      const top = Math.round(box.y - box.h * 0.5);
      const tx = `translate3d(${left}px, ${top}px, 0)`;
      if (box.entry.lastTx !== tx) {
        box.entry.lastTx = tx;
        box.entry.el.style.transform = tx;
      }
    }
  }

  function updateCard(islandId, activePlaceId, visible) {
    if (domCache.cardVisible !== visible) {
      domCache.cardVisible = visible;
      placeCard.classList.toggle('is-visible', visible);
      placeCard.setAttribute('aria-hidden', visible ? 'false' : 'true');
    }

    if (!activePlaceId) return;
    const key = `${islandId}:${activePlaceId}`;
    if (domCache.cardPlaceKey === key) return;
    domCache.cardPlaceKey = key;

    const info = getPlaceInfo(islandId, activePlaceId);
    if (!info) return;

    const { place, nextPlace } = info;
    cardHour.textContent = formatHourParts(place.hour).full;
    cardName.textContent = place.name;
    cardLine.textContent = place.line;
    cardGoFor.textContent = place.facts.goFor;
    cardStayFor.textContent = place.facts.stayFor;
    cardBring.textContent = place.facts.bring;
    btnNextPlace.textContent = `${COPY.BUTTONS.nextPrefix}${nextPlace.name}`;
  }

  function onStateChange(state) {
    latestState = state;

    // 1. Page background color & theme-color meta
    if (state.bgHex && domCache.bgHex !== state.bgHex) {
      domCache.bgHex = state.bgHex;
      root.style.setProperty('--bg', state.bgHex);
      if (metaTheme) metaTheme.setAttribute('content', state.bgHex);
    }

    // 2. Ink polarity (dark ink on light backgrounds, white ink on dark backgrounds)
    const inkMode = state.bgBrightness < 0.48 ? 'light' : 'dark';
    if (domCache.inkMode !== inkMode) {
      domCache.inkMode = inkMode;
      root.dataset.ink = inkMode;
    }

    // 3. Giant title warming (#FFFFFF -> #FFD692 with nightFactor)
    const nf = Math.min(1, Math.max(0, state.nightFactor || 0));
    const g = Math.round(255 + (214 - 255) * nf);
    const b = Math.round(255 + (146 - 255) * nf);
    const titleColor = `rgb(255, ${g}, ${b})`;
    if (domCache.titleColor !== titleColor) {
      domCache.titleColor = titleColor;
      root.style.setProperty('--title-color', titleColor);
    }

    // 4. HUD fade (dive transitions)
    const fadeVal = Math.min(1, Math.max(0, state.uiFade ?? 1));
    const fadeStr = fadeVal.toFixed(3);
    if (domCache.uiFade !== fadeStr) {
      domCache.uiFade = fadeStr;
      root.style.setProperty('--hud-opacity', fadeStr);
    }
    const hudHidden = fadeVal <= 0.005;
    if (domCache.hudHidden !== hudHidden) {
      domCache.hudHidden = hudHidden;
      hud.classList.toggle('is-hidden', hudHidden);
    }

    // 5. Island change -> switcher, ruler dots, district labels
    if (state.islandId && domCache.islandId !== state.islandId) {
      domCache.islandId = state.islandId;
      for (const [id, btn] of switcherButtons) {
        const active = id === state.islandId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      if (rulerIslandId !== state.islandId) {
        rebuildRulerTrack(state.islandId);
      }
      if (labelIslandId !== state.islandId) {
        rebuildLabels(state.islandId);
      }
    }

    // 6. Clock digits, meridiem & poetic line
    const normHour = normalizeHour(state.hour);
    const parts = formatHourParts(normHour);
    if (domCache.digits !== parts.digits) {
      domCache.digits = parts.digits;
      clockDigits.textContent = parts.digits;
    }
    if (domCache.meridiem !== parts.meridiem) {
      domCache.meridiem = parts.meridiem;
      clockMeridiem.textContent = parts.meridiem;
    }
    const nextLine = pickClockLine(normHour);
    if (domCache.clockLine !== nextLine) {
      domCache.clockLine = nextLine;
      clockLine.textContent = nextLine;
    }

    // 7. Bottom ruler scroll position
    const rulerX = -(normHour * rulerPxPerHour);
    const rulerTx = `translate3d(${rulerX.toFixed(1)}px, 0, 0)`;
    if (domCache.rulerTx !== rulerTx) {
      domCache.rulerTx = rulerTx;
      timeRulerTrack.style.transform = rulerTx;
    }
    const ariaHour = normHour.toFixed(1);
    if (domCache.rulerAria !== ariaHour) {
      domCache.rulerAria = ariaHour;
      timeRuler.setAttribute('aria-valuenow', ariaHour);
      timeRuler.setAttribute('aria-valuetext', parts.full);
    }

    // 8. Canvas pointer cursor when hovering a 3D district
    const hoveringCanvasPlace = Boolean(state.hoveredPlaceId) && state.mode === 'orbit';
    if (domCache.canvasHoverClass !== hoveringCanvasPlace) {
      domCache.canvasHoverClass = hoveringCanvasPlace;
      canvas.classList.toggle('is-hovering-place', hoveringCanvasPlace);
    }

    // 9. District labels staggered pop-in & collision-free positioning
    if (state.labelBuildProgress > 0.005) {
      triggerStaggeredLabelReveal(state.labelBuildProgress >= 0.999);
    }
    resolveAndPositionLabels(state.labels, state.hoveredPlaceId, fadeVal);

    // 10. Landing place card
    updateCard(state.islandId, state.activePlaceId, Boolean(state.cardVisible));
  }

  // Initialize ruler & labels for first island before engine boots
  rebuildRulerTrack(COPY.ISLANDS[0].id);
  rebuildLabels(COPY.ISLANDS[0].id);

  // Create 3D city engine
  const engine = createCityEngine({
    canvas,
    islandsData,
    copy: COPY,
    reducedMotion,
    callbacks: { onStateChange },
  });

  // Expose engine for verification & inspection
  window.__sleepless = engine;

  // === Canvas Pointer Drag & Click ===
  let canvasPointerId = null;
  let canvasLastX = 0;
  let canvasLastY = 0;
  let canvasLastT = 0;
  let canvasMoved = 0;
  let canvasVelPxPerSec = 0;

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    canvasPointerId = e.pointerId;
    canvasLastX = e.clientX;
    canvasLastY = e.clientY;
    canvasLastT = performance.now();
    canvasMoved = 0;
    canvasVelPxPerSec = 0;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {
      // ignore synthetic events without capture support
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (canvasPointerId !== e.pointerId) return;
    const now = performance.now();
    const dx = e.clientX - canvasLastX;
    const dy = e.clientY - canvasLastY;
    const dtSec = Math.max(0.001, (now - canvasLastT) / 1000);
    canvasLastX = e.clientX;
    canvasLastY = e.clientY;
    canvasLastT = now;
    canvasMoved += Math.hypot(dx, dy);

    const instVel = dx / dtSec;
    canvasVelPxPerSec = canvasVelPxPerSec * 0.55 + instVel * 0.45;

    if (canvasMoved >= 3 && (latestState.mode === 'orbit' || latestState.mode === 'building')) {
      if (!canvas.classList.contains('is-dragging')) {
        canvas.classList.add('is-dragging');
      }
      engine.dragByDeltaPx(dx);
    }
  });

  function finishCanvasPointer(e) {
    if (canvasPointerId !== e.pointerId) return;
    canvasPointerId = null;
    canvas.classList.remove('is-dragging');
    try {
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch (_) {
      // ignore
    }

    if (canvasMoved < 5) {
      if (latestState.mode === 'building') {
        engine.hurryBuild();
      } else if (latestState.mode === 'orbit' && latestState.hoveredPlaceId) {
        engine.diveToPlace(latestState.hoveredPlaceId);
      }
    } else if (latestState.mode === 'orbit' || latestState.mode === 'building') {
      const stale = performance.now() - canvasLastT > 80;
      engine.endDrag(stale ? 0 : canvasVelPxPerSec);
    }
  }

  canvas.addEventListener('pointerup', finishCanvasPointer);
  canvas.addEventListener('pointercancel', finishCanvasPointer);

  // === Ruler Pointer Drag & Place Dot Tap ===
  let rulerPointerId = null;
  let rulerStartX = 0;
  let rulerStartHour = 20;
  let rulerMoved = 0;
  let rulerClickedDotHour = null;

  timeRuler.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    rulerPointerId = e.pointerId;
    rulerStartX = e.clientX;
    rulerStartHour = normalizeHour(latestState.hour);
    rulerMoved = 0;

    const dot = e.target instanceof Element ? e.target.closest('.time-ruler__dot') : null;
    rulerClickedDotHour = dot && dot.dataset.hour !== undefined ? Number(dot.dataset.hour) : null;

    if (latestState.mode === 'building') {
      engine.hurryBuild();
    }
    try {
      timeRuler.setPointerCapture(e.pointerId);
    } catch (_) {
      // ignore
    }
  });

  timeRuler.addEventListener('pointermove', (e) => {
    if (rulerPointerId !== e.pointerId) return;
    const totalDx = e.clientX - rulerStartX;
    rulerMoved = Math.max(rulerMoved, Math.abs(totalDx));
    if (rulerMoved >= 3) {
      const targetHour = normalizeHour(rulerStartHour - totalDx / rulerPxPerHour);
      engine.setHour(targetHour);
    }
  });

  function finishRulerPointer(e) {
    if (rulerPointerId !== e.pointerId) return;
    rulerPointerId = null;
    try {
      if (timeRuler.hasPointerCapture(e.pointerId)) {
        timeRuler.releasePointerCapture(e.pointerId);
      }
    } catch (_) {
      // ignore
    }

    if (rulerMoved < 5 && rulerClickedDotHour !== null && !Number.isNaN(rulerClickedDotHour)) {
      engine.setHour(rulerClickedDotHour);
    } else if (rulerMoved >= 3) {
      engine.endDrag(0);
    }
    rulerClickedDotHour = null;
  }

  timeRuler.addEventListener('pointerup', finishRulerPointer);
  timeRuler.addEventListener('pointercancel', finishRulerPointer);

  // === Mouse Wheel (15° / 1h step; scroll-up while landed -> backToCity) ===
  let wheelAccum = 0;
  let wheelDecayTimer = null;

  window.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (latestState.mode === 'building') {
        engine.hurryBuild();
        return;
      }
      if (latestState.mode === 'landed') {
        if (e.deltaY < -4) {
          engine.backToCity();
        }
        return;
      }
      if (latestState.mode !== 'orbit') return;

      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta === 0) return;

      wheelAccum += delta;
      clearTimeout(wheelDecayTimer);
      wheelDecayTimer = setTimeout(() => {
        wheelAccum = 0;
      }, 140);

      if (Math.abs(wheelAccum) >= 32) {
        const dir = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        engine.stepHour(dir);
      }
    },
    { passive: false }
  );

  // === Keyboard Controls ===
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'Escape') {
      if (latestState.mode === 'landed' || latestState.mode === 'diving' || latestState.mode === 'hopping') {
        e.preventDefault();
        engine.backToCity();
      }
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      if (latestState.mode === 'building') {
        engine.hurryBuild();
      } else if (latestState.mode === 'orbit') {
        engine.stepHour(e.key === 'ArrowRight' ? 1 : -1);
      }
      return;
    }

    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const idx = COPY.ISLANDS.findIndex((item) => item.id === latestState.islandId);
      const safeIdx = idx === -1 ? 0 : idx;
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      const nextIdx = (safeIdx + delta + COPY.ISLANDS.length) % COPY.ISLANDS.length;
      engine.selectIsland(COPY.ISLANDS[nextIdx].id);
    }
  });

  // === Place Card Buttons ===
  btnNextPlace.addEventListener('click', () => {
    engine.nextPlace();
  });

  btnBackCity.addEventListener('click', () => {
    engine.backToCity();
  });

  // === Fit Title & Resize Handling ===
  fitHeroTitle();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      fitHeroTitle();
      for (const entry of labelNodes.values()) {
        measureLabelNode(entry);
      }
    });
  }

  let resizeRaf = 0;
  window.addEventListener('resize', () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      fitHeroTitle();
      if (getRulerPxPerHour() !== rulerPxPerHour) {
        rebuildRulerTrack(latestState.islandId);
        domCache.rulerTx = '';
      }
      for (const entry of labelNodes.values()) {
        measureLabelNode(entry);
      }
      engine.resize();
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootSleepless, { once: true });
} else {
  bootSleepless();
}
