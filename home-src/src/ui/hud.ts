import '../styles/tokens.css';
import '../styles/hud.css';
import {
  TIME_PRESETS,
  formatStationCode,
  formatTimePhaseClock,
  formatWeatherPill,
  getStrings,
  getThemeColorForTimePhase,
  getTimeStopKey,
} from '../i18n/strings';
import type {
  AudioState,
  InteractionMode,
  LandmarkId,
  LangCode,
  QualityTier,
  SeasonIndex,
  WorldContract,
  WorldState,
} from '../types/world';
import { createPortalSheet } from './portalSheet';

export interface HudCallbacks {
  onSelectStation(station: number): void;
  onCloseFocus(): void;
  onReplayMechanic(id: LandmarkId): void;
  onTimePhaseChange(phase: number): void;
  onSeasonSelect(season: SeasonIndex): void;
  onToggleWeatherSync(): void;
  onToggleQuality(): void;
  onToggleLang(): void;
  onToggleAudio(): void;
}

export interface HudController {
  railElement: HTMLElement;
  sync(state: WorldState): void;
  hidePreloader(): void;
  setPreloaderProgress(pct: number): void;
  dispose(): void;
}

interface HudSnapshot {
  station: number;
  mode: InteractionMode;
  focusedLandmark: LandmarkId | null;
  lang: LangCode;
  targetSeason: SeasonIndex;
  timeBucket: number;
  weatherSyncEnabled: boolean;
  weatherKey: string;
  audioState: AudioState;
  quality: QualityTier;
  themeColor: string;
  reducedMotion: boolean;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const SEASONS: readonly SeasonIndex[] = [0, 1, 2, 3];

function createIcon(paths: readonly string[], extraClass = ''): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', extraClass ? `hud-icon ${extraClass}` : 'hud-icon');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < paths.length; i += 1) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', paths[i]);
    svg.appendChild(path);
  }
  return svg;
}

function clampPhase(value: number): number {
  if (!Number.isFinite(value)) return 0.86;
  return value < 0 ? 0 : value > 0.99 ? 0.99 : value;
}

export function mountIslandHud(
  root: HTMLElement,
  contract: WorldContract,
  callbacks: HudCallbacks,
): HudController {
  root.replaceChildren();

  // --- 1. Top Floating Bar ---
  const topBar = document.createElement('header');
  topBar.className = 'hud-topbar';

  const brandPill = document.createElement('div');
  brandPill.className = 'hud-brand-pill';

  const brandBtn = document.createElement('button');
  brandBtn.type = 'button';
  brandBtn.className = 'hud-brand-btn';
  brandBtn.append(
    createIcon([
      'M2 12.5H14',
      'M3.5 11L6 8.5H10.5L12.5 11',
      'M6.5 8.5V4H8.5V8.5',
      'M8.5 6.5H12',
    ]),
  );
  const brandName = document.createElement('span');
  brandName.className = 'hud-brand-name';
  brandName.textContent = 'ChillPark';
  const brandSub = document.createElement('span');
  brandSub.className = 'hud-brand-sub';
  brandBtn.append(brandName, brandSub);

  const brandDiv = document.createElement('span');
  brandDiv.className = 'hud-divider';
  brandDiv.setAttribute('aria-hidden', 'true');

  const weatherBadge = document.createElement('div');
  weatherBadge.className = 'hud-weather-badge';
  weatherBadge.setAttribute('data-live', 'false');
  const weatherDot = document.createElement('span');
  weatherDot.className = 'hud-weather-dot';
  weatherDot.setAttribute('aria-hidden', 'true');
  const weatherText = document.createElement('span');
  weatherText.className = 'hud-weather-text tnum';
  weatherBadge.append(weatherDot, weatherText);

  brandPill.append(brandBtn, brandDiv, weatherBadge);

  const utilityPill = document.createElement('div');
  utilityPill.className = 'hud-utility-pill';

  const qualityBtn = document.createElement('button');
  qualityBtn.type = 'button';
  qualityBtn.className = 'hud-util-btn';
  qualityBtn.setAttribute('data-quality-toggle', '');
  qualityBtn.setAttribute('aria-pressed', 'false');
  qualityBtn.appendChild(
    createIcon(
      ['M8 2.2L13.2 5.2L8 8.2L2.8 5.2Z', 'M2.8 8.2L8 11.2L13.2 8.2', 'M2.8 11L8 14L13.2 11'],
      'hud-quality-icon',
    ),
  );
  const qualityLabel = document.createElement('span');
  qualityBtn.appendChild(qualityLabel);

  const audioBtn = document.createElement('button');
  audioBtn.type = 'button';
  audioBtn.className = 'hud-util-btn';
  audioBtn.setAttribute('data-audio-toggle', '');
  audioBtn.setAttribute('aria-pressed', 'false');
  audioBtn.setAttribute('data-audio-state', 'idle');
  audioBtn.append(
    createIcon(
      ['M3 6.2H5.6L9 3.5V12.5L5.6 9.8H3Z', 'M11.2 5.6A3.2 3.2 0 0 1 11.2 10.4', 'M12.9 3.8A5.6 5.6 0 0 1 12.9 12.2'],
      'hud-audio-icon-on',
    ),
    createIcon(
      ['M3 6.2H5.6L9 3.5V12.5L5.6 9.8H3Z', 'M11.2 6.2L14 9', 'M14 6.2L11.2 9'],
      'hud-audio-icon-off',
    ),
  );
  const audioLabel = document.createElement('span');
  audioBtn.appendChild(audioLabel);

  const langBtn = document.createElement('button');
  langBtn.type = 'button';
  langBtn.className = 'hud-util-btn';
  langBtn.setAttribute('data-lang-toggle', '');
  const langSeg = document.createElement('span');
  langSeg.className = 'hud-lang-seg';
  const langZhCode = document.createElement('span');
  langZhCode.className = 'hud-lang-code';
  langZhCode.textContent = '繁';
  const langSep = document.createElement('span');
  langSep.className = 'hud-lang-sep';
  langSep.textContent = '/';
  langSep.setAttribute('aria-hidden', 'true');
  const langEnCode = document.createElement('span');
  langEnCode.className = 'hud-lang-code';
  langEnCode.textContent = 'EN';
  langSeg.append(langZhCode, langSep, langEnCode);
  langBtn.appendChild(langSeg);

  utilityPill.append(qualityBtn, audioBtn, langBtn);
  topBar.append(brandPill, utilityPill);

  // --- 2. Unified Dock Wrapper (Atmosphere Bar + 7-Station Rail) ---
  const dock = document.createElement('div');
  dock.className = 'hud-dock';

  const atmosphere = document.createElement('section');
  atmosphere.className = 'hud-atmosphere';

  const seasonsGroup = document.createElement('div');
  seasonsGroup.className = 'hud-seasons';
  seasonsGroup.setAttribute('role', 'group');

  const seasonBtns: HTMLButtonElement[] = [];
  for (let i = 0; i < SEASONS.length; i += 1) {
    const seasonIdx = SEASONS[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hud-season-btn';
    btn.setAttribute('data-season', String(seasonIdx));
    btn.setAttribute('aria-pressed', 'false');
    seasonsGroup.appendChild(btn);
    seasonBtns.push(btn);
  }

  const atmoDiv1 = document.createElement('span');
  atmoDiv1.className = 'hud-divider';
  atmoDiv1.setAttribute('aria-hidden', 'true');

  const timeGroup = document.createElement('div');
  timeGroup.className = 'hud-time-group';

  const timeReadout = document.createElement('span');
  timeReadout.className = 'hud-time-readout';
  const timeStopLabel = document.createElement('span');
  const timeClockLabel = document.createElement('span');
  timeClockLabel.className = 'hud-time-clock tnum';
  timeReadout.append(timeStopLabel, timeClockLabel);

  const timeSlider = document.createElement('input');
  timeSlider.type = 'range';
  timeSlider.className = 'hud-time-slider';
  timeSlider.min = '0';
  timeSlider.max = '0.99';
  timeSlider.step = '0.01';
  timeSlider.value = '0.86';
  timeSlider.setAttribute('data-time-slider', '');

  const timePresets = document.createElement('div');
  timePresets.className = 'hud-time-presets';
  const presetBtns: HTMLButtonElement[] = [];
  for (let i = 0; i < TIME_PRESETS.length; i += 1) {
    const preset = TIME_PRESETS[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hud-preset-btn';
    btn.setAttribute('data-time-preset', preset.phase.toFixed(2));
    timePresets.appendChild(btn);
    presetBtns.push(btn);
  }

  timeGroup.append(timeReadout, timeSlider, timePresets);

  const atmoDiv2 = document.createElement('span');
  atmoDiv2.className = 'hud-divider';
  atmoDiv2.setAttribute('aria-hidden', 'true');

  const weatherToggleBtn = document.createElement('button');
  weatherToggleBtn.type = 'button';
  weatherToggleBtn.className = 'hud-weather-toggle';
  weatherToggleBtn.setAttribute('data-weather-toggle', '');
  weatherToggleBtn.setAttribute('aria-pressed', 'false');
  weatherToggleBtn.appendChild(
    createIcon([
      'M4.5 11.5H11.8A2.4 2.4 0 0 0 12 6.7A3.6 3.6 0 0 0 5.1 5.6A2.9 2.9 0 0 0 4.5 11.5Z',
    ]),
  );
  const weatherToggleLabel = document.createElement('span');
  weatherToggleLabel.className = 'hud-weather-toggle-label';
  weatherToggleBtn.appendChild(weatherToggleLabel);

  atmosphere.append(seasonsGroup, atmoDiv1, timeGroup, atmoDiv2, weatherToggleBtn);

  // Landscape inline atmosphere popover trigger
  const atmoTriggerBtn = document.createElement('button');
  atmoTriggerBtn.type = 'button';
  atmoTriggerBtn.className = 'hud-atmo-trigger';
  atmoTriggerBtn.setAttribute('data-atmo-popover-toggle', '');
  atmoTriggerBtn.setAttribute('aria-expanded', 'false');
  atmoTriggerBtn.appendChild(
    createIcon([
      'M8 2.5V4M8 12V13.5M2.5 8H4M12 8H13.5',
      'M4.1 4.1L5.2 5.2M10.8 10.8L11.9 11.9M11.9 4.1L10.8 5.2M5.2 10.8L4.1 11.9',
      'M8 5.5A2.5 2.5 0 1 0 8 10.5A2.5 2.5 0 1 0 8 5.5Z',
    ]),
  );

  // 7-Station Chapter Rail (00 Overview + 01..06 Landmarks)
  const railElement = document.createElement('nav');
  railElement.className = 'hud-rail';

  const stationBtns: HTMLButtonElement[] = [];
  const stationLabelEls: HTMLSpanElement[] = [];
  const totalStations = 1 + contract.landmarks.length;

  for (let idx = 0; idx < totalStations; idx += 1) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hud-station-btn';
    btn.setAttribute('data-station', String(idx));

    const code = document.createElement('span');
    code.className = 'hud-station-code tnum';
    code.textContent = formatStationCode(idx);

    const label = document.createElement('span');
    label.className = 'hud-station-label';

    btn.append(code, label);
    railElement.appendChild(btn);
    stationBtns.push(btn);
    stationLabelEls.push(label);
  }

  dock.append(atmosphere, railElement, atmoTriggerBtn);

  const liveRegion = document.createElement('div');
  liveRegion.className = 'sr-only';
  liveRegion.setAttribute('role', 'status');
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.setAttribute('aria-atomic', 'true');

  root.append(topBar, dock, liveRegion);

  const portalSheet = createPortalSheet(root, contract, {
    onClose: callbacks.onCloseFocus,
    onReplayMechanic: callbacks.onReplayMechanic,
  });

  // --- 3. Preloader & Meta References ---
  const preloaderEl = document.getElementById('lcp-preloader');
  const progressFillEl = document.getElementById('lcp-progress-fill');
  const progressTrackEl = preloaderEl?.querySelector('.lcp-track') ?? null;
  const themeColorMeta = document.getElementById('meta-theme-color');

  let prev: HudSnapshot | null = null;
  let lastPreloaderPct = -1;
  let preloaderHidden = false;
  let preloaderTimer: ReturnType<typeof setTimeout> | null = null;
  let atmoPopoverOpen = false;
  let disposed = false;

  function setAtmoPopoverOpen(next: boolean): void {
    if (atmoPopoverOpen === next) return;
    atmoPopoverOpen = next;
    atmosphere.classList.toggle('is-popover-open', next);
    atmoTriggerBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
  }

  // --- 4. Event Listeners (bound once, cleaned in dispose) ---
  const onBrandClick = (): void => callbacks.onSelectStation(0);
  const onQualityClick = (): void => callbacks.onToggleQuality();
  const onAudioClick = (): void => callbacks.onToggleAudio();
  const onLangClick = (): void => callbacks.onToggleLang();
  const onWeatherClick = (): void => callbacks.onToggleWeatherSync();
  const onAtmoTriggerClick = (): void => setAtmoPopoverOpen(!atmoPopoverOpen);

  const onTimeSliderInput = (): void => {
    const parsed = Number.parseFloat(timeSlider.value);
    if (Number.isFinite(parsed)) {
      callbacks.onTimePhaseChange(clampPhase(parsed));
    }
  };

  const onRailClick = (e: MouseEvent): void => {
    const target = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
      '[data-station]',
    );
    if (!target) return;
    const idx = Number.parseInt(target.getAttribute('data-station') ?? '', 10);
    if (Number.isFinite(idx) && idx >= 0 && idx < totalStations) {
      callbacks.onSelectStation(idx);
    }
  };

  const onSeasonsClick = (e: MouseEvent): void => {
    const target = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
      '[data-season]',
    );
    if (!target) return;
    const idx = Number.parseInt(target.getAttribute('data-season') ?? '', 10);
    if (idx === 0 || idx === 1 || idx === 2 || idx === 3) {
      callbacks.onSeasonSelect(idx);
    }
  };

  const onPresetsClick = (e: MouseEvent): void => {
    const target = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
      '[data-time-preset]',
    );
    if (!target) return;
    const phase = Number.parseFloat(target.getAttribute('data-time-preset') ?? '');
    if (Number.isFinite(phase)) {
      callbacks.onTimePhaseChange(clampPhase(phase));
    }
  };

  brandBtn.addEventListener('click', onBrandClick);
  qualityBtn.addEventListener('click', onQualityClick);
  audioBtn.addEventListener('click', onAudioClick);
  langBtn.addEventListener('click', onLangClick);
  weatherToggleBtn.addEventListener('click', onWeatherClick);
  atmoTriggerBtn.addEventListener('click', onAtmoTriggerClick);
  timeSlider.addEventListener('input', onTimeSliderInput);
  railElement.addEventListener('click', onRailClick);
  seasonsGroup.addEventListener('click', onSeasonsClick);
  timePresets.addEventListener('click', onPresetsClick);

  function setPreloaderProgress(pct: number): void {
    if (disposed || preloaderHidden) return;
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (clamped === lastPreloaderPct) return;
    lastPreloaderPct = clamped;
    if (progressFillEl) {
      progressFillEl.style.setProperty('--p', (clamped / 100).toFixed(2));
    }
    if (progressTrackEl) {
      progressTrackEl.setAttribute('aria-valuenow', String(clamped));
    }
  }

  function hidePreloader(): void {
    if (disposed || preloaderHidden) return;
    setPreloaderProgress(100);
    preloaderHidden = true;
    if (!preloaderEl) return;
    preloaderEl.classList.add('is-hidden');
    const instant =
      prev?.reducedMotion === true ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const finishHide = (): void => {
      preloaderTimer = null;
      preloaderEl.style.display = 'none';
      preloaderEl.setAttribute('aria-hidden', 'true');
    };
    if (instant) {
      finishHide();
    } else {
      preloaderTimer = setTimeout(finishHide, 280);
    }
  }

  function getStationTitle(station: number, lang: LangCode): string {
    if (station <= 0) return contract.overview.copy[lang].title;
    const lm = contract.landmarks[station - 1];
    return lm ? lm.copy[lang].title : contract.overview.copy[lang].title;
  }

  // --- 5. Zero-Thrash Dirty-Check Sync (0/s Idle DOM Mutations) ---
  function sync(state: WorldState): void {
    if (disposed) return;

    const clampedPhase = clampPhase(state.timePhase);
    const timeBucket = Math.round(clampedPhase * 100);
    const weatherKey = `${state.weather.source}|${state.weather.tempC ?? ''}|${state.weather.weatherCode}|${state.weather.labelZh}|${state.weather.labelEn}`;
    const themeColor = getThemeColorForTimePhase(clampedPhase);

    if (
      prev !== null &&
      prev.station === state.station &&
      prev.mode === state.mode &&
      prev.focusedLandmark === state.focusedLandmark &&
      prev.lang === state.lang &&
      prev.targetSeason === state.targetSeason &&
      prev.timeBucket === timeBucket &&
      prev.weatherSyncEnabled === state.weatherSyncEnabled &&
      prev.weatherKey === weatherKey &&
      prev.audioState === state.audioState &&
      prev.quality === state.quality &&
      prev.themeColor === themeColor &&
      prev.reducedMotion === state.reducedMotion
    ) {
      return;
    }

    const strings = getStrings(state.lang);
    const langChanged = prev === null || prev.lang !== state.lang;
    const stationChanged = prev === null || prev.station !== state.station;
    const seasonChanged = prev === null || prev.targetSeason !== state.targetSeason;
    const timeChanged = prev === null || prev.timeBucket !== timeBucket;
    const weatherSyncChanged =
      prev === null || prev.weatherSyncEnabled !== state.weatherSyncEnabled;
    const weatherChanged = prev === null || prev.weatherKey !== weatherKey;
    const qualityChanged = prev === null || prev.quality !== state.quality;
    const audioChanged = prev === null || prev.audioState !== state.audioState;
    const modeChanged = prev === null || prev.mode !== state.mode;
    const focusChanged =
      prev === null || prev.focusedLandmark !== state.focusedLandmark;
    const themeChanged = prev === null || prev.themeColor !== themeColor;

    if (langChanged) {
      const htmlLang = state.lang === 'zh' ? 'zh-Hant' : 'en';
      if (document.documentElement.lang !== htmlLang) {
        document.documentElement.lang = htmlLang;
      }
      topBar.setAttribute('aria-label', strings.aria.topBar);
      brandBtn.setAttribute('aria-label', strings.aria.brandHome);
      brandSub.textContent = strings.brandSub;
      railElement.setAttribute('aria-label', strings.aria.chapterRail);
      atmosphere.setAttribute('aria-label', strings.aria.atmosphereBar);
      atmoTriggerBtn.setAttribute('aria-label', strings.aria.atmosphereToggle);
      timeSlider.setAttribute('aria-label', strings.aria.timeSlider);
      qualityBtn.setAttribute('aria-label', strings.aria.qualityToggle);
      audioBtn.setAttribute('aria-label', strings.aria.audioToggle);
      langBtn.setAttribute('aria-label', strings.aria.langToggle);
      weatherToggleBtn.setAttribute('aria-label', strings.aria.weatherToggle);
      weatherToggleLabel.textContent = strings.weatherSync;
      langZhCode.classList.toggle('is-current', state.lang === 'zh');
      langEnCode.classList.toggle('is-current', state.lang === 'en');

      stationLabelEls[0].textContent = contract.overview.copy[state.lang].shortLabel;
      for (let i = 0; i < contract.landmarks.length; i += 1) {
        stationLabelEls[i + 1].textContent =
          contract.landmarks[i].copy[state.lang].shortLabel;
      }
      for (let i = 0; i < SEASONS.length; i += 1) {
        const s = SEASONS[i];
        seasonBtns[i].textContent = strings.seasons[s];
        seasonBtns[i].setAttribute('aria-label', strings.seasonFull[s]);
      }
      for (let i = 0; i < TIME_PRESETS.length; i += 1) {
        presetBtns[i].textContent = strings.timeStops[TIME_PRESETS[i].key];
      }
    }

    if (stationChanged) {
      if (prev !== null && stationBtns[prev.station]) {
        stationBtns[prev.station].classList.remove('is-active');
        stationBtns[prev.station].removeAttribute('aria-current');
      }
      const nextBtn = stationBtns[state.station];
      if (nextBtn) {
        nextBtn.classList.add('is-active');
        nextBtn.setAttribute('aria-current', 'true');
        if (prev !== null && state.isMobileViewport) {
          nextBtn.scrollIntoView({
            behavior: state.reducedMotion ? 'auto' : 'smooth',
            inline: 'center',
            block: 'nearest',
          });
        }
      }
    }

    if (seasonChanged) {
      if (prev !== null && seasonBtns[prev.targetSeason]) {
        seasonBtns[prev.targetSeason].classList.remove('is-active');
        seasonBtns[prev.targetSeason].setAttribute('aria-pressed', 'false');
      }
      const nextSeasonBtn = seasonBtns[state.targetSeason];
      if (nextSeasonBtn) {
        nextSeasonBtn.classList.add('is-active');
        nextSeasonBtn.setAttribute('aria-pressed', 'true');
      }
    }

    if (timeChanged || langChanged) {
      const stopKey = getTimeStopKey(clampedPhase);
      timeStopLabel.textContent = strings.timeStops[stopKey];
      timeClockLabel.textContent = formatTimePhaseClock(clampedPhase);
      const valStr = (timeBucket / 100).toFixed(2);
      if (timeSlider.value !== valStr) {
        timeSlider.value = valStr;
      }
      for (let i = 0; i < TIME_PRESETS.length; i += 1) {
        const preset = TIME_PRESETS[i];
        const isMatch =
          preset.key === 'night'
            ? clampedPhase >= 0.8 || clampedPhase < 0.14
            : Math.abs(preset.phase - clampedPhase) < 0.05;
        presetBtns[i].classList.toggle('is-active', isMatch);
      }
    }

    if (weatherSyncChanged) {
      const on = state.weatherSyncEnabled;
      weatherToggleBtn.classList.toggle('is-active', on);
      weatherToggleBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      weatherBadge.setAttribute('data-live', on ? 'true' : 'false');
    }

    if (weatherChanged || langChanged) {
      weatherText.textContent = formatWeatherPill(state.weather, state.lang);
    }

    if (qualityChanged || langChanged) {
      qualityLabel.textContent = strings.quality[state.quality];
      qualityBtn.setAttribute(
        'aria-pressed',
        state.quality === 'ultra' ? 'true' : 'false',
      );
    }

    if (audioChanged || langChanged) {
      audioLabel.textContent = strings.audio[state.audioState];
      audioBtn.setAttribute('data-audio-state', state.audioState);
      audioBtn.setAttribute(
        'aria-pressed',
        state.audioState === 'on' ? 'true' : 'false',
      );
    }

    if (modeChanged || focusChanged || langChanged) {
      const activeLandmark = state.mode === 'focus' ? state.focusedLandmark : null;
      if (activeLandmark !== null && atmoPopoverOpen) {
        setAtmoPopoverOpen(false);
      }
      portalSheet.sync(activeLandmark, state.lang);
    }

    if (themeChanged && themeColorMeta) {
      if (themeColorMeta.getAttribute('content') !== themeColor) {
        themeColorMeta.setAttribute('content', themeColor);
      }
    }

    if (prev !== null && (stationChanged || focusChanged)) {
      liveRegion.textContent = strings.aria.announceStation(
        state.station,
        getStationTitle(state.station, state.lang),
      );
    }

    prev = {
      station: state.station,
      mode: state.mode,
      focusedLandmark: state.focusedLandmark,
      lang: state.lang,
      targetSeason: state.targetSeason,
      timeBucket,
      weatherSyncEnabled: state.weatherSyncEnabled,
      weatherKey,
      audioState: state.audioState,
      quality: state.quality,
      themeColor,
      reducedMotion: state.reducedMotion,
    };
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    if (preloaderTimer !== null) {
      clearTimeout(preloaderTimer);
      preloaderTimer = null;
    }
    brandBtn.removeEventListener('click', onBrandClick);
    qualityBtn.removeEventListener('click', onQualityClick);
    audioBtn.removeEventListener('click', onAudioClick);
    langBtn.removeEventListener('click', onLangClick);
    weatherToggleBtn.removeEventListener('click', onWeatherClick);
    atmoTriggerBtn.removeEventListener('click', onAtmoTriggerClick);
    timeSlider.removeEventListener('input', onTimeSliderInput);
    railElement.removeEventListener('click', onRailClick);
    seasonsGroup.removeEventListener('click', onSeasonsClick);
    timePresets.removeEventListener('click', onPresetsClick);
    portalSheet.dispose();
    root.replaceChildren();
  }

  return {
    railElement,
    sync,
    hidePreloader,
    setPreloaderProgress,
    dispose,
  };
}
