import {
  CINEMA_CHAPTER_ORDER,
  SEASON_ORDER,
  evaluateTimePhaseAtmosphere,
  wrapTimePhase,
  type CabinStore,
  type CinemaChapterId,
  type Lang,
  type QualityMode,
  type SeasonName,
} from '../state/cabinStore';
import {
  TIME_PHASE_STOPS,
  type TimePhaseStopKey,
} from '../scene/japanContract';
import {
  getCinemaChapterAriaLabel,
  getCinemaChapterLabel,
  getSeasonLabel,
  getStoryChapterCopy,
  getTimeStopLabel,
  t,
} from '../i18n/strings';

export interface CinemaHudCallbacks {
  readonly onToggleAutoFly: () => void;
  readonly onSelectChapter: (chapter: CinemaChapterId) => void;
  readonly onSelectSeason: (season: SeasonName) => void;
  /** Continuous Kyoto diurnal phase scrubber (`0..1`). Falls back to `store.setTimePhase(phase)`. */
  readonly onSetTimePhase?: (phase: number) => void;
  /** Legacy binary day/night toggle retained optional for Wave 1 integration compatibility. */
  readonly onToggleTimeOfDay?: () => void;
  /** Kyoto ambient soundscape & tactile SFX toggle (`🔇 / 🎐`). Falls back to `store.toggleAudioMuted()`. */
  readonly onToggleAudio?: () => void;
  readonly onToggleQualityMode: () => void;
  /** Bilingual `中 / EN` toggle. Falls back to toggling `store.lang`. */
  readonly onToggleLang?: () => void;
  readonly onToggleUiHidden: (nextHidden: boolean) => void;
}

export interface CinemaHud {
  update(): void;
  dispose(): void;
}

const CHAPTER_ORDER: readonly CinemaChapterId[] = CINEMA_CHAPTER_ORDER;

// Crisp minimalist inline SVG icons (matching 1.85-2px optical stroke, currentColor)
const SVG_PAUSE =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2"/></svg>';

const SVG_PLAY =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.6 5.2a1.1 1.1 0 0 1 1.65-.95l10.2 6.8a1.1 1.1 0 0 1 0 1.9l-10.2 6.8a1.1 1.1 0 0 1-1.65-.95V5.2Z"/></svg>';

const SVG_QUALITY_ECO =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4.5 13.5h6.8L10 22l9.5-11.5h-6.8L13 2Z"/></svg>';

const SVG_QUALITY_ULTRA =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 14.3 9.7 21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z"/></svg>';

const SVG_EYE_OFF =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c5.2 0 9.2 4.2 10 8-.35 1.65-1.36 3.44-2.88 4.86"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-5.2 0-9.2-4.2-10-8a11.77 11.77 0 0 1 4.06-5.94"/><path d="M2 2 22 22"/></svg>';

const SVG_EYE_ON =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.8-7.5 10-7.5S22 12 22 12s-3.8 7.5-10 7.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';

const SCRUB_DRAG_THRESHOLD_PX = 5;
const SCRUB_KEY_STEP = 0.04;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!target || typeof HTMLElement === 'undefined') return false;
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function setAttrIfChanged(el: Element, name: string, value: string): void {
  if (el.getAttribute(name) !== value) {
    el.setAttribute(name, value);
  }
}

function setTextIfChanged(el: Node, value: string): void {
  if (el.textContent !== value) {
    el.textContent = value;
  }
}

function formatChapterIndex(chapter: CinemaChapterId): string {
  const idx = CHAPTER_ORDER.indexOf(chapter);
  const oneBased = idx >= 0 ? idx + 1 : 1;
  const total = CHAPTER_ORDER.length;
  return `${String(oneBased).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
}

/**
 * Editorial Cinema HUD & Whisper-Quiet Floating Viewing Dock.
 *
 * Mounts inside `#cinema-hud-root` without clobbering sibling overlays (`#diorama-card`, `#poi-hover-pill`):
 * - Whispered top-left editorial story caption (`#story-caption`, `pointer-events: none`)
 * - Flight pause/resume toggle (`[data-action="toggle-fly"]`)
 * - 6 curated camera glide chapters (`[data-chapter]`)
 * - 4 seasonal ambiance dots (`[data-season]`)
 * - 4-stop continuous diurnal scrubber pill (`[data-time-scrubber]`: 宵·夜·曉·夕 + horizontal pointer scrub)
 * - Soundscape toggle (`[data-audio-toggle]`: `🔇 / 🎐`)
 * - Eco/Ultra Quality toggle (`[data-quality-toggle]`)
 * - Compact bilingual `中/EN` toggle (`[data-lang-toggle]`)
 * - Borderless Cinema Hide/Restore toggle (`[data-action="toggle-ui"]`, hotkey `H`) & `#cinema-restore-btn`
 *
 * Strictly dirty-checked so idle frames emit 0 DOM mutations per second.
 */
export function createCinemaHud(
  store: CabinStore,
  callbacks: CinemaHudCallbacks,
): CinemaHud {
  if (typeof document === 'undefined') {
    return {
      update: () => {},
      dispose: () => {},
    };
  }

  let hudRoot = document.getElementById('cinema-hud-root');
  let createdRoot = false;
  if (!hudRoot) {
    hudRoot = document.createElement('div');
    hudRoot.id = 'cinema-hud-root';
    const host = document.getElementById('cabin-main') ?? document.body;
    host.appendChild(hudRoot);
    createdRoot = true;
  }

  // Remove only stale HUD-owned elements so sibling diorama card stays intact regardless of mount order.
  document.getElementById('story-caption')?.remove();
  document.getElementById('cinema-dock')?.remove();
  document.getElementById('cinema-restore-btn')?.remove();

  // --------------------------------------------------------------------------
  // 1. Whispered Top-Left Editorial Story Caption (#story-caption)
  // --------------------------------------------------------------------------
  const storyCaption = document.createElement('aside');
  storyCaption.id = 'story-caption';
  storyCaption.className = 'story-caption';
  storyCaption.setAttribute('aria-live', 'polite');
  storyCaption.setAttribute('aria-atomic', 'true');

  const storyInner = document.createElement('div');
  storyInner.className = 'story-caption__inner';

  const storyMeta = document.createElement('div');
  storyMeta.className = 'story-caption__meta';

  const storyIndexEl = document.createElement('span');
  storyIndexEl.className = 'story-caption__index';

  const storySepEl = document.createElement('span');
  storySepEl.className = 'story-caption__sep';
  storySepEl.setAttribute('aria-hidden', 'true');
  storySepEl.textContent = '·';

  const storyEyebrowEl = document.createElement('span');
  storyEyebrowEl.className = 'story-caption__eyebrow';

  storyMeta.append(storyIndexEl, storySepEl, storyEyebrowEl);

  const storyTitleEl = document.createElement('h1');
  storyTitleEl.className = 'story-caption__title';

  const storyLineEl = document.createElement('p');
  storyLineEl.className = 'story-caption__line';

  storyInner.append(storyMeta, storyTitleEl, storyLineEl);
  storyCaption.appendChild(storyInner);

  // --------------------------------------------------------------------------
  // 2. Whisper-Quiet Floating Bottom Cinema Dock (#cinema-dock)
  // --------------------------------------------------------------------------
  const dock = document.createElement('nav');
  dock.id = 'cinema-dock';
  dock.className = 'cinema-dock';

  // 2a. Flight toggle
  const flyWrap = document.createElement('div');
  flyWrap.className = 'cinema-dock__fly';

  const flyBtn = document.createElement('button');
  flyBtn.type = 'button';
  flyBtn.className = 'cinema-btn cinema-fly-btn';
  flyBtn.setAttribute('data-action', 'toggle-fly');

  const flyIconEl = document.createElement('span');
  flyIconEl.className = 'cinema-btn__icon';
  const flyLabelEl = document.createElement('span');
  flyLabelEl.className = 'cinema-btn__label';
  flyBtn.append(flyIconEl, flyLabelEl);
  flyWrap.appendChild(flyBtn);

  const dividerAfterFly = document.createElement('span');
  dividerAfterFly.className = 'cinema-dock__divider cinema-dock__divider--desktop';
  dividerAfterFly.setAttribute('aria-hidden', 'true');

  // 2b. 6 Chapter glide pills
  const chaptersGroup = document.createElement('div');
  chaptersGroup.className = 'cinema-dock__chapters';
  chaptersGroup.setAttribute('role', 'group');

  const chapterButtons = new Map<CinemaChapterId, HTMLButtonElement>();
  for (const chapterId of CHAPTER_ORDER) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cinema-chapter-btn';
    btn.setAttribute('data-chapter', chapterId);
    chaptersGroup.appendChild(btn);
    chapterButtons.set(chapterId, btn);
  }

  const dividerAfterChapters = document.createElement('span');
  dividerAfterChapters.className = 'cinema-dock__divider cinema-dock__divider--desktop';
  dividerAfterChapters.setAttribute('aria-hidden', 'true');

  // 2c. Ambiance row: 4-stop Continuous Time Scrubber + 4 Season Dots
  const ambianceGroup = document.createElement('div');
  ambianceGroup.className = 'cinema-dock__ambiance';

  // 4-stop Continuous Time-of-Day Scrubber Pill (`宵 · 夜 · 曉 · 夕`, 0..1 drag scrub)
  const timeScrubber = document.createElement('div');
  timeScrubber.className = 'cinema-time-scrubber';
  timeScrubber.setAttribute('data-time-scrubber', '');
  timeScrubber.setAttribute('role', 'group');

  const timeTrack = document.createElement('div');
  timeTrack.className = 'cinema-time-scrubber__track';
  timeTrack.setAttribute('aria-hidden', 'true');

  const timeThumb = document.createElement('span');
  timeThumb.className = 'cinema-time-scrubber__thumb';
  timeTrack.appendChild(timeThumb);

  const timeStopsRow = document.createElement('div');
  timeStopsRow.className = 'cinema-time-scrubber__stops';

  const timeStopButtons = new Map<TimePhaseStopKey, HTMLButtonElement>();
  for (const stop of TIME_PHASE_STOPS) {
    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'cinema-time-stop';
    stopBtn.setAttribute('data-time-stop', stop.key);
    stopBtn.setAttribute('data-phase', String(stop.phase));
    timeStopsRow.appendChild(stopBtn);
    timeStopButtons.set(stop.key, stopBtn);
  }

  timeScrubber.append(timeTrack, timeStopsRow);

  const dividerAfterTime = document.createElement('span');
  dividerAfterTime.className = 'cinema-dock__divider cinema-dock__divider--compact';
  dividerAfterTime.setAttribute('aria-hidden', 'true');

  // 4 Tiny Seasonal Ambiance Dots
  const seasonsGroup = document.createElement('div');
  seasonsGroup.className = 'cinema-seasons';
  seasonsGroup.setAttribute('role', 'group');

  const seasonButtons = new Map<SeasonName, HTMLButtonElement>();
  for (const season of SEASON_ORDER) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cinema-season-btn cinema-season-btn--${season}`;
    btn.setAttribute('data-season', season);

    const dot = document.createElement('span');
    dot.className = 'cinema-season-dot';
    dot.setAttribute('aria-hidden', 'true');
    btn.appendChild(dot);

    seasonsGroup.appendChild(btn);
    seasonButtons.set(season, btn);
  }

  ambianceGroup.append(timeScrubber, dividerAfterTime, seasonsGroup);

  const dividerBeforeUtils = document.createElement('span');
  dividerBeforeUtils.className = 'cinema-dock__divider cinema-dock__divider--desktop';
  dividerBeforeUtils.setAttribute('aria-hidden', 'true');

  // 2d. Utilities cluster: Audio (`🔇/🎐`) + Quality (`Eco/Ultra`) + Lang (`中/EN`) + Hide UI (`H`)
  const utilsGroup = document.createElement('div');
  utilsGroup.className = 'cinema-utilities';

  const audioBtn = document.createElement('button');
  audioBtn.type = 'button';
  audioBtn.className = 'cinema-icon-btn cinema-audio-btn';
  audioBtn.setAttribute('data-audio-toggle', '');
  const audioGlyphEl = document.createElement('span');
  audioGlyphEl.className = 'cinema-audio-btn__glyph';
  audioGlyphEl.setAttribute('aria-hidden', 'true');
  audioBtn.appendChild(audioGlyphEl);

  const qualityBtn = document.createElement('button');
  qualityBtn.type = 'button';
  qualityBtn.className = 'cinema-btn cinema-quality-btn';
  qualityBtn.setAttribute('data-quality-toggle', '');
  const qualityIconEl = document.createElement('span');
  qualityIconEl.className = 'cinema-btn__icon';
  const qualityLabelEl = document.createElement('span');
  qualityLabelEl.className = 'cinema-btn__label';
  qualityBtn.append(qualityIconEl, qualityLabelEl);

  const langBtn = document.createElement('button');
  langBtn.type = 'button';
  langBtn.className = 'cinema-icon-btn cinema-lang-btn';
  langBtn.setAttribute('data-lang-toggle', '');

  const hideBtn = document.createElement('button');
  hideBtn.type = 'button';
  hideBtn.className = 'cinema-icon-btn cinema-hide-btn';
  hideBtn.setAttribute('data-action', 'toggle-ui');
  hideBtn.innerHTML = SVG_EYE_OFF;

  utilsGroup.append(audioBtn, qualityBtn, langBtn, hideBtn);

  dock.append(
    flyWrap,
    dividerAfterFly,
    chaptersGroup,
    dividerAfterChapters,
    ambianceGroup,
    dividerBeforeUtils,
    utilsGroup,
  );

  // --------------------------------------------------------------------------
  // 3. Subtle Corner Restore Button (#cinema-restore-btn)
  // --------------------------------------------------------------------------
  const restoreBtn = document.createElement('button');
  restoreBtn.id = 'cinema-restore-btn';
  restoreBtn.type = 'button';
  restoreBtn.className = 'cinema-restore-btn';
  restoreBtn.setAttribute('data-action', 'restore-ui');
  restoreBtn.hidden = true;
  restoreBtn.setAttribute('aria-hidden', 'true');
  restoreBtn.tabIndex = -1;
  restoreBtn.innerHTML = SVG_EYE_ON;

  hudRoot.append(storyCaption, dock, restoreBtn);

  // --------------------------------------------------------------------------
  // Callback dispatchers with store fallbacks
  // --------------------------------------------------------------------------
  const emitTimePhase = (rawPhase: number): void => {
    const phase = wrapTimePhase(rawPhase);
    if (callbacks.onSetTimePhase) {
      callbacks.onSetTimePhase(phase);
    } else {
      store.setTimePhase(phase);
    }
  };

  const emitToggleAudio = (): void => {
    if (callbacks.onToggleAudio) {
      callbacks.onToggleAudio();
    } else {
      store.toggleAudioMuted();
    }
  };

  const emitToggleLang = (): void => {
    if (callbacks.onToggleLang) {
      callbacks.onToggleLang();
    } else {
      const nextLang: Lang = store.getState().lang === 'zh' ? 'en' : 'zh';
      store.setState({ lang: nextLang });
    }
  };

  // --------------------------------------------------------------------------
  // Event handlers
  // --------------------------------------------------------------------------
  const onFlyClick = (): void => {
    callbacks.onToggleAutoFly();
  };

  const onChaptersClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLButtonElement>('[data-chapter]');
    const chapter = btn?.getAttribute('data-chapter') as CinemaChapterId | null;
    if (!chapter || !chapterButtons.has(chapter)) return;
    callbacks.onSelectChapter(chapter);
  };

  const onSeasonsClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLButtonElement>('[data-season]');
    const season = btn?.getAttribute('data-season') as SeasonName | null;
    if (!season || !seasonButtons.has(season)) return;
    callbacks.onSelectSeason(season);
  };

  // Continuous horizontal pointer scrubber across 0..1 + discrete stop clicks
  let scrubPointerId: number | null = null;
  let scrubDownX = 0;
  let scrubDidDrag = false;
  let scrubListenersAttached = false;
  let suppressNextStopClick = false;
  let lastScrubEmittedStep = -1;

  const computePhaseFromClientX = (clientX: number): number => {
    const rect = timeScrubber.getBoundingClientRect();
    if (rect.width <= 1) return store.getState().timePhase;
    // Map full scrubber width [0..1] smoothly across the diurnal cycle [0..0.999]
    const ratio = clamp01((clientX - rect.left) / rect.width);
    return ratio >= 1 ? 0.999 : ratio;
  };

  const emitScrubClientX = (clientX: number): void => {
    const phase = computePhaseFromClientX(clientX);
    const quantized = Math.round(phase * 250);
    if (quantized === lastScrubEmittedStep) return;
    lastScrubEmittedStep = quantized;
    emitTimePhase(Math.round(phase * 1000) / 1000);
  };

  const cancelActiveScrub = (): void => {
    const activeId = scrubPointerId;
    scrubPointerId = null;
    scrubDidDrag = false;
    lastScrubEmittedStep = -1;
    timeScrubber.classList.remove('is-scrubbing');
    if (activeId !== null) {
      try {
        if (timeScrubber.hasPointerCapture(activeId)) {
          timeScrubber.releasePointerCapture(activeId);
        }
      } catch {
        // Ignore synthetic events without active pointer capture.
      }
    }
    if (scrubListenersAttached && typeof window !== 'undefined') {
      window.removeEventListener('pointermove', onScrubPointerMove);
      window.removeEventListener('pointerup', onScrubPointerUp);
      window.removeEventListener('pointercancel', onScrubPointerUp);
      scrubListenersAttached = false;
    }
  };

  const endScrubPointer = (event: PointerEvent): void => {
    if (scrubPointerId === null || event.pointerId !== scrubPointerId) return;
    const wasDrag = scrubDidDrag;
    cancelActiveScrub();
    if (wasDrag) {
      suppressNextStopClick = true;
      queueMicrotask(() => {
        suppressNextStopClick = false;
      });
    }
  };

  const onScrubPointerMove = (event: PointerEvent): void => {
    if (scrubPointerId === null || event.pointerId !== scrubPointerId) return;
    if (!scrubDidDrag && Math.abs(event.clientX - scrubDownX) >= SCRUB_DRAG_THRESHOLD_PX) {
      scrubDidDrag = true;
      timeScrubber.classList.add('is-scrubbing');
      try {
        timeScrubber.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable.
      }
    }
    if (scrubDidDrag) {
      event.preventDefault();
      emitScrubClientX(event.clientX);
    }
  };

  const onScrubPointerUp = (event: PointerEvent): void => {
    endScrubPointer(event);
  };

  const onScrubPointerDown = (event: PointerEvent): void => {
    if (!event.isPrimary) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    cancelActiveScrub();
    scrubPointerId = event.pointerId;
    scrubDownX = event.clientX;
    scrubDidDrag = false;
    lastScrubEmittedStep = -1;
    if (typeof window !== 'undefined') {
      window.addEventListener('pointermove', onScrubPointerMove, { passive: false });
      window.addEventListener('pointerup', onScrubPointerUp);
      window.addEventListener('pointercancel', onScrubPointerUp);
      scrubListenersAttached = true;
    }
  };

  const onWindowBlur = (): void => {
    cancelActiveScrub();
  };

  const onTimeScrubberClick = (event: MouseEvent): void => {
    if (suppressNextStopClick) {
      suppressNextStopClick = false;
      return;
    }
    const target = event.target as HTMLElement | null;
    const stopBtn = target?.closest<HTMLButtonElement>('[data-time-stop]');
    if (stopBtn) {
      const raw = Number.parseFloat(stopBtn.getAttribute('data-phase') ?? '');
      if (Number.isFinite(raw)) {
        emitTimePhase(raw);
      }
      return;
    }
    // Clicked on scrubber track padding directly -> jump smoothly to clicked phase
    emitTimePhase(computePhaseFromClientX(event.clientX));
  };

  const onTimeScrubberKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      emitTimePhase(store.getState().timePhase - SCRUB_KEY_STEP);
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      emitTimePhase(store.getState().timePhase + SCRUB_KEY_STEP);
    }
  };

  const onAudioClick = (): void => {
    emitToggleAudio();
  };

  const onQualityClick = (): void => {
    callbacks.onToggleQualityMode();
  };

  const onLangClick = (): void => {
    emitToggleLang();
  };

  const onHideClick = (): void => {
    callbacks.onToggleUiHidden(true);
  };

  const onRestoreClick = (): void => {
    callbacks.onToggleUiHidden(false);
  };

  const onWindowKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.repeat) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isTypingTarget(event.target)) return;

    const lower = event.key.toLowerCase();
    if (lower === 'h') {
      event.preventDefault();
      callbacks.onToggleUiHidden(!store.getState().uiHidden);
      return;
    }
    if (event.key === 'Escape') {
      const state = store.getState();
      if (state.activePoiId !== null) {
        // Let dioramaCard handle Escape first when inspecting a landmark.
        return;
      }
      if (state.uiHidden) {
        event.preventDefault();
        callbacks.onToggleUiHidden(false);
      }
      return;
    }
    if (event.key === '6') {
      event.preventDefault();
      callbacks.onSelectChapter('nordic_cabin');
    }
  };

  flyBtn.addEventListener('click', onFlyClick);
  chaptersGroup.addEventListener('click', onChaptersClick);
  seasonsGroup.addEventListener('click', onSeasonsClick);
  timeScrubber.addEventListener('pointerdown', onScrubPointerDown);
  timeScrubber.addEventListener('click', onTimeScrubberClick);
  timeScrubber.addEventListener('keydown', onTimeScrubberKeyDown);
  audioBtn.addEventListener('click', onAudioClick);
  qualityBtn.addEventListener('click', onQualityClick);
  langBtn.addEventListener('click', onLangClick);
  hideBtn.addEventListener('click', onHideClick);
  restoreBtn.addEventListener('click', onRestoreClick);
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onWindowKeyDown);
    window.addEventListener('blur', onWindowBlur);
  }

  // --------------------------------------------------------------------------
  // Strictly Dirty-Checked State Caches (0/s idle DOM mutations)
  // --------------------------------------------------------------------------
  let lastAutoFly: boolean | null = null;
  let lastChapter: CinemaChapterId | null = null;
  let lastStoryChapter: CinemaChapterId | null = null;
  let lastSeason: SeasonName | null = null;
  let lastTimePhaseQuantized: number | null = null;
  let lastTimeStopKey: TimePhaseStopKey | null = null;
  let lastThemeDayBucket: boolean | null = null;
  let lastAudioMuted: boolean | null = null;
  let lastQualityMode: QualityMode | null = null;
  let lastUiHidden: boolean | null = null;
  let lastHasActivePoi: boolean | null = null;
  let lastLang: Lang | null = null;
  let revealFlip = false;

  const update = (): void => {
    const state = store.getState();
    const lang = state.lang;
    const langChanged = lastLang !== lang;

    if (langChanged) {
      lastLang = lang;
      const dockAria = t('cinema.dockAria', lang);
      setAttrIfChanged(dock, 'aria-label', dockAria);
      setAttrIfChanged(hudRoot, 'aria-label', dockAria);

      const scrubberAria = t('time.scrubber.aria', lang);
      setAttrIfChanged(timeScrubber, 'aria-label', scrubberAria);
      setAttrIfChanged(timeScrubber, 'title', scrubberAria);

      for (const stop of TIME_PHASE_STOPS) {
        const stopBtn = timeStopButtons.get(stop.key)!;
        setTextIfChanged(stopBtn, getTimeStopLabel(stop.key, lang, 'short'));
        const fullLabel = getTimeStopLabel(stop.key, lang, 'full');
        setAttrIfChanged(stopBtn, 'aria-label', fullLabel);
        setAttrIfChanged(stopBtn, 'title', fullLabel);
      }

      const hideAria = t('cinema.ui.hideAria', lang);
      setAttrIfChanged(hideBtn, 'aria-label', hideAria);
      setAttrIfChanged(hideBtn, 'title', `${t('cinema.ui.hide', lang)} (H)`);

      const restoreAria = t('cinema.ui.restoreAria', lang);
      setAttrIfChanged(restoreBtn, 'aria-label', restoreAria);
      setAttrIfChanged(restoreBtn, 'title', `${t('cinema.ui.restore', lang)} (H)`);

      const qualityAria = t('hud.qualityAria', lang);
      setAttrIfChanged(qualityBtn, 'aria-label', qualityAria);
      setAttrIfChanged(qualityBtn, 'title', qualityAria);

      const nextLangLabel = lang === 'zh' ? 'EN' : '中';
      const nextLangAria = lang === 'zh' ? 'Switch to English' : '切換為繁體中文';
      setTextIfChanged(langBtn, nextLangLabel);
      setAttrIfChanged(langBtn, 'aria-label', nextLangAria);
      setAttrIfChanged(langBtn, 'title', nextLangAria);

      for (const chapterId of CHAPTER_ORDER) {
        const btn = chapterButtons.get(chapterId)!;
        setTextIfChanged(btn, getCinemaChapterLabel(chapterId, lang));
        const fullLabel = getCinemaChapterAriaLabel(chapterId, lang);
        setAttrIfChanged(btn, 'aria-label', fullLabel);
        setAttrIfChanged(btn, 'title', fullLabel);
      }

      for (const season of SEASON_ORDER) {
        const btn = seasonButtons.get(season)!;
        const fullLabel = getSeasonLabel(season, lang, 'full');
        setAttrIfChanged(btn, 'aria-label', fullLabel);
        setAttrIfChanged(btn, 'title', fullLabel);
      }
    }

    // Whispered Top-Left Editorial Story Caption
    if (lastStoryChapter !== state.activeChapter || langChanged) {
      const chapterChanged =
        lastStoryChapter !== null && lastStoryChapter !== state.activeChapter;
      lastStoryChapter = state.activeChapter;

      const copy = getStoryChapterCopy(state.activeChapter, lang);
      setTextIfChanged(storyIndexEl, formatChapterIndex(state.activeChapter));
      setTextIfChanged(storyEyebrowEl, copy.eyebrow);
      setTextIfChanged(storyTitleEl, copy.title);
      setTextIfChanged(storyLineEl, copy.caption);
      setAttrIfChanged(storyCaption, 'data-chapter', state.activeChapter);

      // Smooth fade+rise on chapter change using alternating animation classes (0 timers, 0 reflows)
      if (chapterChanged && !state.reducedMotion) {
        revealFlip = !revealFlip;
        storyInner.classList.toggle('is-reveal-a', revealFlip);
        storyInner.classList.toggle('is-reveal-b', !revealFlip);
      }
    }

    // Auto-hide story caption on small viewports when POI inspect card is open
    const hasActivePoi = state.activePoiId !== null;
    if (lastHasActivePoi !== hasActivePoi) {
      lastHasActivePoi = hasActivePoi;
      storyCaption.classList.toggle('has-active-poi', hasActivePoi);
    }

    // Flight toggle
    if (lastAutoFly !== state.autoFly || langChanged) {
      const flying = Boolean(state.autoFly);
      if (lastAutoFly !== flying) {
        flyIconEl.innerHTML = flying ? SVG_PAUSE : SVG_PLAY;
        flyBtn.classList.toggle('is-active', flying);
        setAttrIfChanged(flyBtn, 'aria-pressed', flying ? 'true' : 'false');
      }
      lastAutoFly = flying;
      const label = t(flying ? 'cinema.fly.active' : 'cinema.fly.paused', lang);
      const aria = t(
        flying ? 'cinema.fly.pauseAria' : 'cinema.fly.resumeAria',
        lang,
      );
      setTextIfChanged(flyLabelEl, label);
      setAttrIfChanged(flyBtn, 'aria-label', aria);
      setAttrIfChanged(flyBtn, 'title', aria);
    }

    // 6 Chapter pills
    if (lastChapter !== state.activeChapter) {
      const activeChapter = state.activeChapter;
      if (lastChapter !== null) {
        const prevBtn = chapterButtons.get(lastChapter);
        if (prevBtn) {
          prevBtn.classList.remove('is-active');
          setAttrIfChanged(prevBtn, 'aria-pressed', 'false');
        }
      }
      for (const [id, btn] of chapterButtons) {
        const isActive = id === activeChapter;
        if (lastChapter === null || isActive) {
          btn.classList.toggle('is-active', isActive);
          setAttrIfChanged(btn, 'aria-pressed', isActive ? 'true' : 'false');
        }
      }
      lastChapter = activeChapter;
    }

    // 4 Season dots
    if (lastSeason !== state.season) {
      const activeSeason = state.season;
      if (lastSeason !== null) {
        const prevBtn = seasonButtons.get(lastSeason);
        if (prevBtn) {
          prevBtn.classList.remove('is-active');
          setAttrIfChanged(prevBtn, 'aria-pressed', 'false');
        }
      }
      for (const [season, btn] of seasonButtons) {
        const isActive = season === activeSeason;
        if (lastSeason === null || isActive) {
          btn.classList.toggle('is-active', isActive);
          setAttrIfChanged(btn, 'aria-pressed', isActive ? 'true' : 'false');
        }
      }
      lastSeason = activeSeason;
    }

    // 4-stop Continuous Time-of-Day Scrubber (quantized dirty-check: 0/s idle writes)
    const phase = wrapTimePhase(state.timePhase);
    const quantizedPhase = Math.round(phase * 200);
    if (lastTimePhaseQuantized !== quantizedPhase) {
      lastTimePhaseQuantized = quantizedPhase;
      const pct = `${(phase * 100).toFixed(2)}%`;
      timeScrubber.style.setProperty('--time-phase-pct', pct);

      const atm = evaluateTimePhaseAtmosphere(phase);
      if (lastTimeStopKey !== atm.stopKey) {
        if (lastTimeStopKey !== null) {
          const prevStopBtn = timeStopButtons.get(lastTimeStopKey);
          if (prevStopBtn) {
            prevStopBtn.classList.remove('is-active');
            setAttrIfChanged(prevStopBtn, 'aria-pressed', 'false');
          }
        }
        for (const [key, stopBtn] of timeStopButtons) {
          const isActive = key === atm.stopKey;
          if (lastTimeStopKey === null || isActive) {
            stopBtn.classList.toggle('is-active', isActive);
            setAttrIfChanged(stopBtn, 'aria-pressed', isActive ? 'true' : 'false');
          }
        }
        lastTimeStopKey = atm.stopKey;
        setAttrIfChanged(timeScrubber, 'data-time-stop-active', atm.stopKey);
      }

      const isDayBucket = atm.dayFactor >= 0.5;
      if (lastThemeDayBucket !== isDayBucket) {
        lastThemeDayBucket = isDayBucket;
        const metaTheme =
          document.getElementById('meta-theme-color') ??
          document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
          setAttrIfChanged(metaTheme, 'content', isDayBucket ? '#1a2230' : '#08090d');
        }
      }
    }

    // Audio soundscape toggle (`🔇 / 🎐`)
    const audioMuted = Boolean(state.audioMuted);
    if (lastAudioMuted !== audioMuted || langChanged) {
      if (lastAudioMuted !== audioMuted) {
        setTextIfChanged(audioGlyphEl, audioMuted ? '🔇' : '🎐');
        audioBtn.classList.toggle('is-active', !audioMuted);
        setAttrIfChanged(audioBtn, 'aria-pressed', audioMuted ? 'false' : 'true');
      }
      lastAudioMuted = audioMuted;
      const statusLabel = t(audioMuted ? 'audio.muted' : 'audio.unmuted', lang);
      const toggleAria = `${t('audio.toggleAria', lang)} (${statusLabel})`;
      setAttrIfChanged(audioBtn, 'aria-label', toggleAria);
      setAttrIfChanged(audioBtn, 'title', `${statusLabel} · ${t('audio.toggleAria', lang)}`);
    }

    // Quality mode toggle (Eco / Ultra)
    if (lastQualityMode !== state.qualityMode || langChanged) {
      const isEco = state.qualityMode === 'eco';
      if (lastQualityMode !== state.qualityMode) {
        qualityIconEl.innerHTML = isEco ? SVG_QUALITY_ECO : SVG_QUALITY_ULTRA;
        qualityBtn.classList.toggle('is-eco', isEco);
        qualityBtn.classList.toggle('is-ultra', !isEco);
        setAttrIfChanged(qualityBtn, 'aria-pressed', isEco ? 'false' : 'true');
      }
      lastQualityMode = state.qualityMode;
      setTextIfChanged(
        qualityLabelEl,
        t(isEco ? 'hud.qualityEco' : 'hud.qualityUltra', lang),
      );
    }

    // Borderless Cinema UI Hide/Restore
    if (lastUiHidden !== state.uiHidden) {
      const hidden = Boolean(state.uiHidden);
      lastUiHidden = hidden;

      storyCaption.classList.toggle('is-hidden', hidden);
      setAttrIfChanged(storyCaption, 'aria-hidden', hidden ? 'true' : 'false');

      dock.classList.toggle('is-hidden', hidden);
      setAttrIfChanged(dock, 'aria-hidden', hidden ? 'true' : 'false');
      if ('inert' in dock) {
        (dock as HTMLElement & { inert: boolean }).inert = hidden;
      }

      if (hidden) {
        restoreBtn.hidden = false;
        setAttrIfChanged(restoreBtn, 'aria-hidden', 'false');
        restoreBtn.tabIndex = 0;
      } else {
        restoreBtn.hidden = true;
        setAttrIfChanged(restoreBtn, 'aria-hidden', 'true');
        restoreBtn.tabIndex = -1;
      }
    }
  };

  update();
  const unsubscribe = store.subscribe(update);

  const dispose = (): void => {
    unsubscribe();
    cancelActiveScrub();
    flyBtn.removeEventListener('click', onFlyClick);
    chaptersGroup.removeEventListener('click', onChaptersClick);
    seasonsGroup.removeEventListener('click', onSeasonsClick);
    timeScrubber.removeEventListener('pointerdown', onScrubPointerDown);
    timeScrubber.removeEventListener('click', onTimeScrubberClick);
    timeScrubber.removeEventListener('keydown', onTimeScrubberKeyDown);
    audioBtn.removeEventListener('click', onAudioClick);
    qualityBtn.removeEventListener('click', onQualityClick);
    langBtn.removeEventListener('click', onLangClick);
    hideBtn.removeEventListener('click', onHideClick);
    restoreBtn.removeEventListener('click', onRestoreClick);
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onWindowKeyDown);
      window.removeEventListener('blur', onWindowBlur);
    }
    storyCaption.remove();
    dock.remove();
    restoreBtn.remove();
    if (createdRoot) {
      hudRoot.remove();
    }
  };

  return {
    update,
    dispose,
  };
}
