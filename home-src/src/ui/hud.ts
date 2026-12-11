import {
  SEASON_ORDER,
  type CabinStore,
  type CinemaChapterId,
  type Lang,
  type QualityMode,
  type SeasonName,
  type TimeOfDay,
} from '../state/cabinStore';
import {
  getCinemaChapterAriaLabel,
  getCinemaChapterLabel,
  getSeasonLabel,
  t,
} from '../i18n/strings';

export interface CinemaHudCallbacks {
  readonly onToggleAutoFly: () => void;
  readonly onSelectChapter: (chapter: CinemaChapterId) => void;
  readonly onSelectSeason: (season: SeasonName) => void;
  readonly onToggleTimeOfDay: () => void;
  readonly onToggleQualityMode: () => void;
  readonly onToggleUiHidden: (nextHidden: boolean) => void;
}

export interface CinemaHud {
  update(): void;
  dispose(): void;
}

const CHAPTER_ORDER: readonly CinemaChapterId[] = [
  'panorama',
  'torii_vending',
  'tea_zen',
  'inari_shrine',
  'onsen_bamboo',
  'nordic_cabin',
] as const;

// Crisp minimalist inline SVG icons (matching 1.85-2px optical stroke, currentColor)
const SVG_PAUSE =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2"/></svg>';

const SVG_PLAY =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.6 5.2a1.1 1.1 0 0 1 1.65-.95l10.2 6.8a1.1 1.1 0 0 1 0 1.9l-10.2 6.8a1.1 1.1 0 0 1-1.65-.95V5.2Z"/></svg>';

const SVG_SUN =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>';

const SVG_MOON =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>';

const SVG_QUALITY_ECO =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4.5 13.5h6.8L10 22l9.5-11.5h-6.8L13 2Z"/></svg>';

const SVG_QUALITY_ULTRA =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 14.3 9.7 21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z"/></svg>';

const SVG_EYE_OFF =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c5.2 0 9.2 4.2 10 8-.35 1.65-1.36 3.44-2.88 4.86"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-5.2 0-9.2-4.2-10-8a11.77 11.77 0 0 1 4.06-5.94"/><path d="M2 2 22 22"/></svg>';

const SVG_EYE_ON =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.8-7.5 10-7.5S22 12 22 12s-3.8 7.5-10 7.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!target || typeof HTMLElement === 'undefined') return false;
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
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

/**
 * Whisper-quiet floating bottom Pure Cinema Viewing Dock.
 *
 * Mounts inside `#cinema-hud-root` with:
 * - Flight pause/resume toggle (`[data-action="toggle-fly"]`)
 * - 6 curated camera glide chapters (`[data-chapter]`)
 * - 4 tiny 12px seasonal ambiance dots (`[data-season]`)
 * - Day/Night toggle (`[data-action="toggle-time"]`)
 * - Eco/Ultra Quality toggle (`[data-quality-toggle]`)
 * - Pure Borderless Hide-UI toggle (`[data-action="toggle-ui"]`, hotkey `H`)
 *   and subtle corner `#cinema-restore-btn`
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
  hudRoot.textContent = '';

  // Floating bottom cinema dock
  const dock = document.createElement('nav');
  dock.id = 'cinema-dock';
  dock.className = 'cinema-dock';

  // 1. Flight toggle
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

  // 2. 6 Chapter glide pills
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

  // 3. Ambiance & utility cluster (4 season dots + Day/Night + Quality + Hide UI)
  const ambianceCluster = document.createElement('div');
  ambianceCluster.className = 'cinema-dock__ambiance';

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

  const dividerBeforeUtils = document.createElement('span');
  dividerBeforeUtils.className = 'cinema-dock__divider';
  dividerBeforeUtils.setAttribute('aria-hidden', 'true');

  const utilsGroup = document.createElement('div');
  utilsGroup.className = 'cinema-utilities';

  // Day/Night toggle
  const timeBtn = document.createElement('button');
  timeBtn.type = 'button';
  timeBtn.className = 'cinema-icon-btn cinema-time-btn';
  timeBtn.setAttribute('data-action', 'toggle-time');
  const timeIconEl = document.createElement('span');
  timeIconEl.className = 'cinema-btn__icon';
  timeBtn.appendChild(timeIconEl);

  // Eco/Ultra Quality toggle
  const qualityBtn = document.createElement('button');
  qualityBtn.type = 'button';
  qualityBtn.className = 'cinema-btn cinema-quality-btn';
  qualityBtn.setAttribute('data-quality-toggle', '');
  const qualityIconEl = document.createElement('span');
  qualityIconEl.className = 'cinema-btn__icon';
  const qualityLabelEl = document.createElement('span');
  qualityLabelEl.className = 'cinema-btn__label';
  qualityBtn.append(qualityIconEl, qualityLabelEl);

  // Hide-UI toggle
  const hideBtn = document.createElement('button');
  hideBtn.type = 'button';
  hideBtn.className = 'cinema-icon-btn cinema-hide-btn';
  hideBtn.setAttribute('data-action', 'toggle-ui');
  hideBtn.innerHTML = SVG_EYE_OFF;

  utilsGroup.append(timeBtn, qualityBtn, hideBtn);
  ambianceCluster.append(seasonsGroup, dividerBeforeUtils, utilsGroup);

  dock.append(
    flyWrap,
    dividerAfterFly,
    chaptersGroup,
    dividerAfterChapters,
    ambianceCluster,
  );

  // Subtle corner restore button shown ONLY when UI is hidden
  const restoreBtn = document.createElement('button');
  restoreBtn.id = 'cinema-restore-btn';
  restoreBtn.type = 'button';
  restoreBtn.className = 'cinema-restore-btn';
  restoreBtn.setAttribute('data-action', 'restore-ui');
  restoreBtn.hidden = true;
  restoreBtn.setAttribute('aria-hidden', 'true');
  restoreBtn.tabIndex = -1;
  restoreBtn.innerHTML = SVG_EYE_ON;

  hudRoot.append(dock, restoreBtn);

  // Event handlers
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

  const onTimeClick = (): void => {
    callbacks.onToggleTimeOfDay();
  };

  const onQualityClick = (): void => {
    callbacks.onToggleQualityMode();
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
    if (event.key === 'Escape' && store.getState().uiHidden) {
      event.preventDefault();
      callbacks.onToggleUiHidden(false);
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
  timeBtn.addEventListener('click', onTimeClick);
  qualityBtn.addEventListener('click', onQualityClick);
  hideBtn.addEventListener('click', onHideClick);
  restoreBtn.addEventListener('click', onRestoreClick);
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onWindowKeyDown);
  }

  // Dirty-check caches for strict 0/s idle DOM mutations
  let lastAutoFly: boolean | null = null;
  let lastChapter: CinemaChapterId | null = null;
  let lastSeason: SeasonName | null = null;
  let lastTimeOfDay: TimeOfDay | null = null;
  let lastQualityMode: QualityMode | null = null;
  let lastUiHidden: boolean | null = null;
  let lastLang: Lang | null = null;

  const update = (): void => {
    const state = store.getState();
    const lang = state.lang;
    const langChanged = lastLang !== lang;

    if (langChanged) {
      lastLang = lang;
      const dockAria = t('cinema.dockAria', lang);
      setAttrIfChanged(dock, 'aria-label', dockAria);
      setAttrIfChanged(hudRoot, 'aria-label', dockAria);

      const hideAria = t('cinema.ui.hideAria', lang);
      setAttrIfChanged(hideBtn, 'aria-label', hideAria);
      setAttrIfChanged(hideBtn, 'title', `${t('cinema.ui.hide', lang)} (H)`);

      const restoreAria = t('cinema.ui.restoreAria', lang);
      setAttrIfChanged(restoreBtn, 'aria-label', restoreAria);
      setAttrIfChanged(restoreBtn, 'title', `${t('cinema.ui.restore', lang)} (H)`);

      const timeAria = t('hud.time.toggle', lang);
      setAttrIfChanged(timeBtn, 'aria-label', timeAria);
      setAttrIfChanged(timeBtn, 'title', timeAria);

      const qualityAria = t('hud.qualityAria', lang);
      setAttrIfChanged(qualityBtn, 'aria-label', qualityAria);
      setAttrIfChanged(qualityBtn, 'title', qualityAria);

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

    if (lastTimeOfDay !== state.timeOfDay) {
      const isDay = state.timeOfDay === 'day';
      lastTimeOfDay = state.timeOfDay;
      timeIconEl.innerHTML = isDay ? SVG_SUN : SVG_MOON;
      timeBtn.classList.toggle('is-day', isDay);
      setAttrIfChanged(timeBtn, 'aria-pressed', isDay ? 'true' : 'false');

      const metaTheme =
        document.getElementById('meta-theme-color') ??
        document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        const nextThemeColor = isDay ? '#1a2230' : '#08090d';
        setAttrIfChanged(metaTheme, 'content', nextThemeColor);
      }
    }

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

    if (lastUiHidden !== state.uiHidden) {
      const hidden = Boolean(state.uiHidden);
      lastUiHidden = hidden;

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
    flyBtn.removeEventListener('click', onFlyClick);
    chaptersGroup.removeEventListener('click', onChaptersClick);
    seasonsGroup.removeEventListener('click', onSeasonsClick);
    timeBtn.removeEventListener('click', onTimeClick);
    qualityBtn.removeEventListener('click', onQualityClick);
    hideBtn.removeEventListener('click', onHideClick);
    restoreBtn.removeEventListener('click', onRestoreClick);
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onWindowKeyDown);
    }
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
