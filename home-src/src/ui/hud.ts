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
  CodexPropSpec,
  FilmGrade,
  InteractionMode,
  LandmarkId,
  LangCode,
  QualityTier,
  SeasonIndex,
  WorldContract,
  WorldState,
} from '../types/world';
import { createPortalSheet } from './portalSheet';

export type HoverBeaconPayload = {
  key: string;
  title: string;
  hint: string;
} | null;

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
  onOpenCodex?: () => void;
  onToggleCutaway?: () => void;
  onToggleCinemaTour?: () => void;
  onCapturePostcard?: () => void;
  onToggleBlueprint?: () => void;
  onToggleZen?: () => void;
  onReleaseLanterns?: () => void;
  onCycleFilmGrade?: () => void;
  onCloseCodexStory?: () => void;
  onJumpCodexLandmark?: (stationIndex: number, landmarkId: LandmarkId | null) => void;
  onPortalLandmarkChange?: (id: LandmarkId | null, slot: HTMLElement, lang: LangCode) => void;
}

export interface HudController {
  railElement: HTMLElement;
  sync(state: WorldState): void;
  hidePreloader(): void;
  setPreloaderProgress(pct: number): void;
  showToast(text: string): void;
  setHoverBeacon(payload: HoverBeaconPayload, clientX: number, clientY: number): void;
  isToolsPopoverOpen(): boolean;
  getPortalMicroSlot(): HTMLElement;
  closeToolsPopover(): void;
  isShortcutsModalOpen(): boolean;
  toggleShortcutsModal(): boolean;
  closeShortcutsModal(): void;
  dispose(): void;
}

export type IslandHud = HudController;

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
  cutaway: boolean;
  cinemaTour: boolean;
  blueprintMode: boolean;
  zenMode: boolean;
  filmGrade: FilmGrade;
  discoveredCount: number;
  activeCodexId: string | null;
}

function resolveFilmGrade(grade: FilmGrade | undefined): FilmGrade {
  if (grade === 'noir' || grade === 'fuji' || grade === 'kodak') return grade;
  return 'classic';
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const SEASONS: readonly SeasonIndex[] = [0, 1, 2, 3];
const TOAST_DURATION_MS = 2600;

function readV2Str(
  lang: LangCode,
  key: string,
  zhFallback: string,
  enFallback: string,
): string {
  const dict = getStrings(lang) as unknown as Record<string, unknown>;
  const val = dict[key];
  if (typeof val === 'string' && val.length > 0) return val;
  return lang === 'zh' ? zhFallback : enFallback;
}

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

  const codexBtn = document.createElement('button');
  codexBtn.id = 'hud-codex-btn';
  codexBtn.type = 'button';
  codexBtn.className = 'hud-util-btn hud-codex-btn';
  codexBtn.setAttribute('aria-haspopup', 'dialog');
  const codexLabel = document.createElement('span');
  codexLabel.className = 'hud-codex-label';
  const codexSep = document.createTextNode(' ');
  const codexCount = document.createElement('span');
  codexCount.className = 'hud-codex-count tnum';
  codexCount.textContent = `0/${contract.codexProps?.length || 16}`;
  codexBtn.append(codexLabel, codexSep, codexCount);

  const toolsBtn = document.createElement('button');
  toolsBtn.id = 'hud-tools-btn';
  toolsBtn.type = 'button';
  toolsBtn.className = 'hud-util-btn hud-tools-btn';
  toolsBtn.setAttribute('aria-haspopup', 'menu');
  toolsBtn.setAttribute('aria-expanded', 'false');
  toolsBtn.setAttribute('aria-controls', 'hud-tools-popover');
  const toolsLabel = document.createElement('span');
  toolsLabel.className = 'hud-tools-label';
  const toolsChevron = createIcon(['M4.5 6.2L8 9.8L11.5 6.2'], 'hud-tools-chevron');
  toolsBtn.append(toolsLabel, toolsChevron);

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
  audioBtn.className = 'hud-util-btn hud-audio-btn';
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
  audioLabel.className = 'hud-audio-label';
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

  utilityPill.append(codexBtn, toolsBtn, qualityBtn, audioBtn, langBtn);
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

  // --- 2B. V2 Tools Popover (mounted on root to avoid contain:paint clipping) ---
  const toolsPopover = document.createElement('div');
  toolsPopover.id = 'hud-tools-popover';
  toolsPopover.className = 'hud-tools-popover';
  toolsPopover.setAttribute('role', 'menu');
  toolsPopover.setAttribute('aria-hidden', 'true');

  const toolCutawayBtn = document.createElement('button');
  toolCutawayBtn.id = 'tool-cutaway-btn';
  toolCutawayBtn.type = 'button';
  toolCutawayBtn.className = 'hud-tool-row';
  toolCutawayBtn.setAttribute('role', 'menuitemcheckbox');
  toolCutawayBtn.setAttribute('aria-checked', 'false');
  toolCutawayBtn.appendChild(
    createIcon(['M2.5 6.8L8 3L13.5 6.8', 'M4 8V13H12V8', 'M6.5 13V9.5H9.5V13']),
  );
  const toolCutawayLabel = document.createElement('span');
  toolCutawayLabel.className = 'hud-tool-label';
  const toolCutawayState = document.createElement('span');
  toolCutawayState.className = 'hud-tool-state';
  toolCutawayBtn.append(toolCutawayLabel, toolCutawayState);

  const toolTourBtn = document.createElement('button');
  toolTourBtn.id = 'tool-tour-btn';
  toolTourBtn.type = 'button';
  toolTourBtn.className = 'hud-tool-row';
  toolTourBtn.setAttribute('role', 'menuitemcheckbox');
  toolTourBtn.setAttribute('aria-checked', 'false');
  toolTourBtn.appendChild(
    createIcon(['M3 5.2H10.5V10.8H3Z', 'M10.5 7L13.5 5.4V10.6L10.5 9']),
  );
  const toolTourLabel = document.createElement('span');
  toolTourLabel.className = 'hud-tool-label';
  const toolTourState = document.createElement('span');
  toolTourState.className = 'hud-tool-state';
  toolTourBtn.append(toolTourLabel, toolTourState);

  const toolPostcardBtn = document.createElement('button');
  toolPostcardBtn.id = 'tool-postcard-btn';
  toolPostcardBtn.type = 'button';
  toolPostcardBtn.className = 'hud-tool-row';
  toolPostcardBtn.setAttribute('role', 'menuitem');
  toolPostcardBtn.appendChild(
    createIcon(['M2.5 4.8H5.4L6.5 3.4H9.5L10.6 4.8H13.5V12.2H2.5Z', 'M8 6.4A2.1 2.1 0 1 0 8 10.6A2.1 2.1 0 1 0 8 6.4Z']),
  );
  const toolPostcardLabel = document.createElement('span');
  toolPostcardLabel.className = 'hud-tool-label';
  const toolPostcardTag = document.createElement('span');
  toolPostcardTag.className = 'hud-tool-state tnum';
  toolPostcardTag.textContent = '2x PNG';
  toolPostcardBtn.append(toolPostcardLabel, toolPostcardTag);

  const toolBlueprintBtn = document.createElement('button');
  toolBlueprintBtn.id = 'tool-blueprint-btn';
  toolBlueprintBtn.type = 'button';
  toolBlueprintBtn.className = 'hud-tool-row';
  toolBlueprintBtn.setAttribute('role', 'menuitemcheckbox');
  toolBlueprintBtn.setAttribute('aria-checked', 'false');
  toolBlueprintBtn.appendChild(
    createIcon([
      'M2.5 3H11.5V13H2.5Z',
      'M11.5 5H13.5V13H11.5',
      'M4.8 8.2L7 6L9.2 8.2',
      'M5.4 8.2V10.6H8.6V8.2',
    ]),
  );
  const toolBlueprintLabel = document.createElement('span');
  toolBlueprintLabel.className = 'hud-tool-label';
  const toolBlueprintState = document.createElement('span');
  toolBlueprintState.className = 'hud-tool-state';
  toolBlueprintBtn.append(toolBlueprintLabel, toolBlueprintState);

  const toolZenBtn = document.createElement('button');
  toolZenBtn.id = 'tool-zen-btn';
  toolZenBtn.type = 'button';
  toolZenBtn.className = 'hud-tool-row';
  toolZenBtn.setAttribute('role', 'menuitem');
  toolZenBtn.appendChild(
    createIcon([
      'M3 6V3.5A0.5 0.5 0 0 1 3.5 3H6',
      'M10 3H12.5A0.5 0.5 0 0 1 13 3.5V6',
      'M13 10V12.5A0.5 0.5 0 0 1 12.5 13H10',
      'M6 13H3.5A0.5 0.5 0 0 1 3 12.5V10',
    ]),
  );
  const toolZenLabel = document.createElement('span');
  toolZenLabel.className = 'hud-tool-label';
  const toolZenKbd = document.createElement('span');
  toolZenKbd.className = 'hud-tool-kbd tnum';
  toolZenKbd.setAttribute('aria-hidden', 'true');
  toolZenKbd.textContent = 'H';
  toolZenBtn.append(toolZenLabel, toolZenKbd);

  const toolLanternsBtn = document.createElement('button');
  toolLanternsBtn.id = 'tool-lanterns-btn';
  toolLanternsBtn.type = 'button';
  toolLanternsBtn.className = 'hud-tool-row';
  toolLanternsBtn.setAttribute('role', 'menuitem');
  toolLanternsBtn.appendChild(
    createIcon([
      'M5.3 11.4L4.1 6.6C4.1 4.3 5.8 2.6 8 2.6C10.2 2.6 11.9 4.3 11.9 6.6L10.7 11.4Z',
      'M8 7.8V9.8',
      'M6.4 13.4H9.6',
    ]),
  );
  const toolLanternsLabel = document.createElement('span');
  toolLanternsLabel.className = 'hud-tool-label';
  const toolLanternsKbd = document.createElement('span');
  toolLanternsKbd.className = 'hud-tool-kbd tnum';
  toolLanternsKbd.setAttribute('aria-hidden', 'true');
  toolLanternsKbd.textContent = 'L';
  toolLanternsBtn.append(toolLanternsLabel, toolLanternsKbd);

  const toolFilmBtn = document.createElement('button');
  toolFilmBtn.id = 'tool-film-btn';
  toolFilmBtn.type = 'button';
  toolFilmBtn.className = 'hud-tool-row';
  toolFilmBtn.setAttribute('role', 'menuitem');
  toolFilmBtn.appendChild(
    createIcon([
      'M2.5 3.5H13.5V12.5H2.5Z',
      'M5 3.5V12.5',
      'M11 3.5V12.5',
      'M2.5 6.5H5',
      'M2.5 9.5H5',
      'M11 6.5H13.5',
      'M11 9.5H13.5',
    ]),
  );
  const toolFilmLabel = document.createElement('span');
  toolFilmLabel.className = 'hud-tool-label';
  const toolFilmState = document.createElement('span');
  toolFilmState.className = 'hud-tool-state hud-tool-film-state';
  const toolFilmKbd = document.createElement('span');
  toolFilmKbd.className = 'hud-tool-kbd tnum';
  toolFilmKbd.setAttribute('aria-hidden', 'true');
  toolFilmKbd.textContent = 'F';
  toolFilmBtn.append(toolFilmLabel, toolFilmState, toolFilmKbd);

  toolsPopover.append(
    toolCutawayBtn,
    toolTourBtn,
    toolPostcardBtn,
    toolBlueprintBtn,
    toolZenBtn,
    toolLanternsBtn,
    toolFilmBtn,
  );

  // --- 2C. Cinema Tour Floating Whisper Banner ---
  const cinemaBanner = document.createElement('button');
  cinemaBanner.id = 'cinema-tour-banner';
  cinemaBanner.type = 'button';
  cinemaBanner.className = 'cinema-tour-banner';
  cinemaBanner.setAttribute('aria-hidden', 'true');
  cinemaBanner.tabIndex = -1;
  const cinemaDot = document.createElement('span');
  cinemaDot.className = 'cinema-tour-dot';
  cinemaDot.setAttribute('aria-hidden', 'true');
  const cinemaLabel = document.createElement('span');
  cinemaBanner.append(cinemaDot, cinemaLabel);

  // --- 2D. Codex Discovery Story Pill ---
  const codexStoryPill = document.createElement('aside');
  codexStoryPill.id = 'codex-story-pill';
  codexStoryPill.className = 'codex-story-pill';
  codexStoryPill.setAttribute('role', 'region');
  codexStoryPill.setAttribute('aria-hidden', 'true');

  const storyHead = document.createElement('div');
  storyHead.className = 'codex-story-head';
  const storyMeta = document.createElement('div');
  storyMeta.className = 'codex-story-meta';
  const storyBadge = document.createElement('span');
  storyBadge.className = 'codex-story-badge tnum';
  const storyTitle = document.createElement('h3');
  storyTitle.className = 'codex-story-title';
  storyMeta.append(storyBadge, storyTitle);

  const storyCloseBtn = document.createElement('button');
  storyCloseBtn.type = 'button';
  storyCloseBtn.className = 'codex-story-close';
  storyCloseBtn.appendChild(createIcon(['M4 4L12 12', 'M12 4L4 12']));
  storyHead.append(storyMeta, storyCloseBtn);

  const storyText = document.createElement('p');
  storyText.className = 'codex-story-text';

  const storyFoot = document.createElement('div');
  storyFoot.className = 'codex-story-foot';
  const storyLandmarkTag = document.createElement('span');
  storyLandmarkTag.className = 'codex-story-landmark';
  const storyJumpBtn = document.createElement('button');
  storyJumpBtn.type = 'button';
  storyJumpBtn.className = 'codex-story-jump';
  storyFoot.append(storyLandmarkTag, storyJumpBtn);

  codexStoryPill.append(storyHead, storyText, storyFoot);

  // --- 2E. Transient Obsidian-Amber Toast ---
  const toastEl = document.createElement('div');
  toastEl.id = 'hud-toast';
  toastEl.className = 'hud-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  toastEl.setAttribute('aria-hidden', 'true');

  // --- 2F. V3 Whisper-Quiet Zen Restore Pill ---
  const zenRestoreBtn = document.createElement('button');
  zenRestoreBtn.id = 'hud-zen-restore';
  zenRestoreBtn.type = 'button';
  zenRestoreBtn.className = 'hud-zen-restore';
  zenRestoreBtn.hidden = true;
  zenRestoreBtn.tabIndex = -1;
  zenRestoreBtn.setAttribute('aria-hidden', 'true');
  zenRestoreBtn.appendChild(
    createIcon([
      'M1.8 8C3.2 5.2 5.4 3.8 8 3.8C10.6 3.8 12.8 5.2 14.2 8C12.8 10.8 10.6 12.2 8 12.2C5.4 12.2 3.2 10.8 1.8 8Z',
      'M8 6.1A1.9 1.9 0 1 0 8 9.9A1.9 1.9 0 1 0 8 6.1Z',
    ]),
  );

  // --- 2G. V3 Desktop-Only Museum Hover Plaque (#hover-beacon) ---
  const hoverBeaconEl = document.createElement('div');
  hoverBeaconEl.id = 'hover-beacon';
  hoverBeaconEl.className = 'hover-beacon';
  hoverBeaconEl.setAttribute('aria-hidden', 'true');
  const hoverBeaconDot = document.createElement('span');
  hoverBeaconDot.className = 'hover-beacon-dot';
  hoverBeaconDot.setAttribute('aria-hidden', 'true');
  const hoverBeaconTitle = document.createElement('span');
  hoverBeaconTitle.className = 'hover-beacon-title';
  const hoverBeaconSep = document.createElement('span');
  hoverBeaconSep.className = 'hover-beacon-sep';
  hoverBeaconSep.setAttribute('aria-hidden', 'true');
  hoverBeaconSep.textContent = '·';
  const hoverBeaconHint = document.createElement('span');
  hoverBeaconHint.className = 'hover-beacon-hint';
  hoverBeaconEl.append(hoverBeaconDot, hoverBeaconTitle, hoverBeaconSep, hoverBeaconHint);

  // --- 2H. V4 Whisper-Quiet Keyboard Shortcuts Modal (#hud-shortcuts-modal) ---
  const shortcutsBackdrop = document.createElement('div');
  shortcutsBackdrop.id = 'hud-shortcuts-backdrop';
  shortcutsBackdrop.className = 'hud-shortcuts-backdrop';
  shortcutsBackdrop.setAttribute('aria-hidden', 'true');
  shortcutsBackdrop.hidden = true;

  const shortcutsModal = document.createElement('section');
  shortcutsModal.id = 'hud-shortcuts-modal';
  shortcutsModal.className = 'hud-shortcuts-modal';
  shortcutsModal.setAttribute('role', 'dialog');
  shortcutsModal.setAttribute('aria-modal', 'true');
  shortcutsModal.setAttribute('aria-labelledby', 'hud-shortcuts-title');
  shortcutsModal.setAttribute('aria-describedby', 'hud-shortcuts-subtitle');
  shortcutsModal.setAttribute('aria-hidden', 'true');
  shortcutsModal.tabIndex = -1;
  shortcutsModal.hidden = true;

  const shortcutsHeader = document.createElement('header');
  shortcutsHeader.className = 'hud-shortcuts-header';
  const shortcutsHeading = document.createElement('div');
  shortcutsHeading.className = 'hud-shortcuts-heading';
  const shortcutsTitleEl = document.createElement('h2');
  shortcutsTitleEl.id = 'hud-shortcuts-title';
  shortcutsTitleEl.className = 'hud-shortcuts-title';
  const shortcutsSubtitleEl = document.createElement('p');
  shortcutsSubtitleEl.id = 'hud-shortcuts-subtitle';
  shortcutsSubtitleEl.className = 'hud-shortcuts-subtitle';
  shortcutsHeading.append(shortcutsTitleEl, shortcutsSubtitleEl);

  const shortcutsCloseBtn = document.createElement('button');
  shortcutsCloseBtn.id = 'hud-shortcuts-close';
  shortcutsCloseBtn.type = 'button';
  shortcutsCloseBtn.className = 'hud-shortcuts-close';
  shortcutsCloseBtn.appendChild(createIcon(['M4 4L12 12', 'M12 4L4 12']));
  shortcutsHeader.append(shortcutsHeading, shortcutsCloseBtn);

  const shortcutsListEl = document.createElement('ul');
  shortcutsListEl.className = 'hud-shortcuts-grid';
  const shortcutRowRefs: Array<{ kbd: HTMLElement; label: HTMLSpanElement }> = [];

  shortcutsModal.append(shortcutsHeader, shortcutsListEl);

  const liveRegion = document.createElement('div');
  liveRegion.className = 'sr-only';
  liveRegion.setAttribute('role', 'status');
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.setAttribute('aria-atomic', 'true');

  root.append(
    topBar,
    toolsPopover,
    cinemaBanner,
    codexStoryPill,
    toastEl,
    hoverBeaconEl,
    zenRestoreBtn,
    shortcutsBackdrop,
    shortcutsModal,
    dock,
    liveRegion,
  );

  const portalSheet = createPortalSheet(root, contract, {
    onClose: callbacks.onCloseFocus,
    onReplayMechanic: callbacks.onReplayMechanic,
    onLandmarkChange: callbacks.onPortalLandmarkChange,
  });

  const codexPropMap = new Map<string, CodexPropSpec>();
  const contractProps = contract.codexProps ?? [];
  const totalCodex = contractProps.length > 0 ? contractProps.length : 16;
  for (let i = 0; i < contractProps.length; i += 1) {
    codexPropMap.set(contractProps[i].id, contractProps[i]);
  }

  // --- 3. Preloader & Meta References ---
  const preloaderEl = document.getElementById('lcp-preloader');
  const progressFillEl = document.getElementById('lcp-progress-fill');
  const progressTrackEl = preloaderEl?.querySelector('.lcp-track') ?? null;
  const themeColorMeta = document.getElementById('meta-theme-color');

  let prev: HudSnapshot | null = null;
  let lastPreloaderPct = -1;
  let preloaderHidden = false;
  let preloaderTimer: ReturnType<typeof setTimeout> | null = null;
  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  let atmoPopoverOpen = false;
  let toolsPopoverOpen = false;
  let shortcutsModalOpen = false;
  let shortcutsRestoreFocusEl: HTMLElement | null = null;
  let activeStoryStation = 0;
  let activeStoryLandmarkId: LandmarkId | null = null;
  let disposed = false;

  const hoverFineMedia =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: hover) and (pointer: fine)')
      : null;
  let hoverVisible = false;
  let hoverKey = '';
  let hoverTitle = '';
  let hoverHint = '';
  let hoverCachedW = 0;
  let hoverCachedH = 0;
  let hoverLastX = Number.NaN;
  let hoverLastY = Number.NaN;

  function hideHoverBeacon(): void {
    if (!hoverVisible) return;
    hoverVisible = false;
    hoverBeaconEl.classList.remove('is-visible');
  }

  function setHoverBeacon(
    payload: HoverBeaconPayload,
    clientX: number,
    clientY: number,
  ): void {
    if (disposed) return;
    if (
      payload === null ||
      prev?.zenMode === true ||
      shortcutsModalOpen ||
      (hoverFineMedia !== null && !hoverFineMedia.matches) ||
      window.innerWidth < 768 ||
      window.innerHeight < 500
    ) {
      hideHoverBeacon();
      return;
    }

    const contentChanged =
      payload.key !== hoverKey ||
      payload.title !== hoverTitle ||
      payload.hint !== hoverHint;
    if (contentChanged) {
      hoverKey = payload.key;
      hoverTitle = payload.title;
      hoverHint = payload.hint;
      hoverBeaconTitle.textContent = payload.title;
      hoverBeaconHint.textContent = payload.hint;
      const hideHint = payload.hint.length === 0;
      if (hoverBeaconSep.hidden !== hideHint) hoverBeaconSep.hidden = hideHint;
      if (hoverBeaconHint.hidden !== hideHint) hoverBeaconHint.hidden = hideHint;
      const rect = hoverBeaconEl.getBoundingClientRect();
      hoverCachedW = Math.ceil(rect.width) || hoverBeaconEl.offsetWidth || 168;
      hoverCachedH = Math.ceil(rect.height) || hoverBeaconEl.offsetHeight || 30;
    }

    if (!hoverVisible) {
      hoverVisible = true;
      hoverBeaconEl.classList.add('is-visible');
      if (hoverCachedW <= 0 || hoverCachedH <= 0) {
        const rect = hoverBeaconEl.getBoundingClientRect();
        hoverCachedW = Math.ceil(rect.width) || hoverBeaconEl.offsetWidth || 168;
        hoverCachedH = Math.ceil(rect.height) || hoverBeaconEl.offsetHeight || 30;
      }
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bw = hoverCachedW > 0 ? hoverCachedW : 168;
    const bh = hoverCachedH > 0 ? hoverCachedH : 30;
    const minY = 72;
    const maxX = Math.max(12, vw - bw - 12);
    const maxY = Math.max(minY, vh - bh - 76);
    const rawX = Math.round(clientX + 16);
    const rawY = Math.round(clientY - 22);
    const nextX = rawX < 12 ? 12 : rawX > maxX ? maxX : rawX;
    const nextY = rawY < minY ? minY : rawY > maxY ? maxY : rawY;
    if (nextX !== hoverLastX || nextY !== hoverLastY) {
      hoverLastX = nextX;
      hoverLastY = nextY;
      hoverBeaconEl.style.transform = `translate3d(${nextX}px, ${nextY}px, 0)`;
    }
  }

  function setAtmoPopoverOpen(next: boolean): void {
    if (atmoPopoverOpen === next) return;
    atmoPopoverOpen = next;
    atmosphere.classList.toggle('is-popover-open', next);
    atmoTriggerBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
  }

  function setToolsPopoverOpen(next: boolean): void {
    if (toolsPopoverOpen === next) return;
    toolsPopoverOpen = next;
    toolsPopover.classList.toggle('is-open', next);
    toolsPopover.setAttribute('aria-hidden', next ? 'false' : 'true');
    toolsBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
    if (next) {
      document.addEventListener('pointerdown', onOutsideToolsPointerDown, true);
      document.addEventListener('keydown', onToolsKeyDown);
    } else {
      document.removeEventListener('pointerdown', onOutsideToolsPointerDown, true);
      document.removeEventListener('keydown', onToolsKeyDown);
    }
  }

  function closeToolsPopover(): void {
    setToolsPopoverOpen(false);
  }

  function isToolsPopoverOpen(): boolean {
    return toolsPopoverOpen;
  }

  function onShortcutsKeyDown(e: KeyboardEvent): void {
    if (!shortcutsModalOpen || e.isComposing) return;
    if (e.key === 'Escape') {
      if (e.repeat) return;
      e.preventDefault();
      e.stopPropagation();
      closeShortcutsModal();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      shortcutsCloseBtn.focus({ preventScroll: true });
    }
  }

  function setShortcutsModalOpen(next: boolean): boolean {
    if (disposed && next) return false;
    if (shortcutsModalOpen === next) return shortcutsModalOpen;
    shortcutsModalOpen = next;
    if (next) {
      if (toolsPopoverOpen) setToolsPopoverOpen(false);
      if (atmoPopoverOpen) setAtmoPopoverOpen(false);
      hideHoverBeacon();
      const activeEl = document.activeElement;
      shortcutsRestoreFocusEl =
        activeEl instanceof HTMLElement && !shortcutsModal.contains(activeEl)
          ? activeEl
          : null;
      shortcutsBackdrop.hidden = false;
      shortcutsBackdrop.classList.add('is-open');
      shortcutsModal.hidden = false;
      shortcutsModal.classList.add('is-open');
      shortcutsModal.setAttribute('aria-hidden', 'false');
      document.addEventListener('keydown', onShortcutsKeyDown, true);
      queueMicrotask(() => {
        if (!disposed && shortcutsModalOpen) {
          shortcutsCloseBtn.focus({ preventScroll: true });
        }
      });
    } else {
      shortcutsBackdrop.classList.remove('is-open');
      shortcutsBackdrop.hidden = true;
      shortcutsModal.classList.remove('is-open');
      shortcutsModal.setAttribute('aria-hidden', 'true');
      shortcutsModal.hidden = true;
      document.removeEventListener('keydown', onShortcutsKeyDown, true);
      const target = shortcutsRestoreFocusEl;
      shortcutsRestoreFocusEl = null;
      if (!disposed && target && target.isConnected) {
        target.focus({ preventScroll: true });
      }
    }
    return shortcutsModalOpen;
  }

  function isShortcutsModalOpen(): boolean {
    return shortcutsModalOpen;
  }

  function toggleShortcutsModal(): boolean {
    return setShortcutsModalOpen(!shortcutsModalOpen);
  }

  function closeShortcutsModal(): void {
    setShortcutsModalOpen(false);
  }

  function showToast(text: string): void {
    if (disposed || !text) return;
    toastEl.textContent = text;
    toastEl.classList.add('is-visible');
    toastEl.setAttribute('aria-hidden', 'false');
    if (toastTimer !== null) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastTimer = null;
      if (disposed) return;
      toastEl.classList.remove('is-visible');
      toastEl.setAttribute('aria-hidden', 'true');
    }, TOAST_DURATION_MS);
  }

  function onOutsideToolsPointerDown(e: PointerEvent): void {
    if (!toolsPopoverOpen) return;
    const node = e.target as Node | null;
    if (node && (toolsPopover.contains(node) || toolsBtn.contains(node))) return;
    setToolsPopoverOpen(false);
  }

  function onToolsKeyDown(e: KeyboardEvent): void {
    if (!toolsPopoverOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setToolsPopoverOpen(false);
      toolsBtn.focus({ preventScroll: true });
    }
  }

  // --- 4. Event Listeners (bound once, cleaned in dispose) ---
  const onBrandClick = (): void => callbacks.onSelectStation(0);
  const onCodexClick = (): void => {
    setToolsPopoverOpen(false);
    callbacks.onOpenCodex?.();
  };
  const onToolsToggleClick = (): void => setToolsPopoverOpen(!toolsPopoverOpen);
  const onToolCutawayClick = (): void => {
    setToolsPopoverOpen(false);
    callbacks.onToggleCutaway?.();
  };
  const onToolTourClick = (): void => {
    setToolsPopoverOpen(false);
    callbacks.onToggleCinemaTour?.();
  };
  const onToolPostcardClick = (): void => {
    setToolsPopoverOpen(false);
    callbacks.onCapturePostcard?.();
  };
  const onToolBlueprintClick = (): void => {
    setToolsPopoverOpen(false);
    callbacks.onToggleBlueprint?.();
  };
  const onToolZenClick = (): void => {
    setToolsPopoverOpen(false);
    callbacks.onToggleZen?.();
  };
  const onToolLanternsClick = (): void => {
    setToolsPopoverOpen(false);
    callbacks.onReleaseLanterns?.();
  };
  const onToolFilmClick = (): void => {
    callbacks.onCycleFilmGrade?.();
  };
  const onShortcutsDismissClick = (): void => {
    closeShortcutsModal();
  };
  const onZenRestoreClick = (): void => {
    callbacks.onToggleZen?.();
  };
  const onCinemaBannerClick = (): void => {
    callbacks.onToggleCinemaTour?.();
  };
  const onStoryCloseClick = (): void => {
    callbacks.onCloseCodexStory?.();
  };
  const onStoryJumpClick = (): void => {
    if (callbacks.onJumpCodexLandmark) {
      callbacks.onJumpCodexLandmark(activeStoryStation, activeStoryLandmarkId);
    } else if (activeStoryStation > 0) {
      callbacks.onSelectStation(activeStoryStation);
    }
  };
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
  codexBtn.addEventListener('click', onCodexClick);
  toolsBtn.addEventListener('click', onToolsToggleClick);
  toolCutawayBtn.addEventListener('click', onToolCutawayClick);
  toolTourBtn.addEventListener('click', onToolTourClick);
  toolPostcardBtn.addEventListener('click', onToolPostcardClick);
  toolBlueprintBtn.addEventListener('click', onToolBlueprintClick);
  toolZenBtn.addEventListener('click', onToolZenClick);
  toolLanternsBtn.addEventListener('click', onToolLanternsClick);
  toolFilmBtn.addEventListener('click', onToolFilmClick);
  shortcutsBackdrop.addEventListener('click', onShortcutsDismissClick);
  shortcutsCloseBtn.addEventListener('click', onShortcutsDismissClick);
  zenRestoreBtn.addEventListener('click', onZenRestoreClick);
  cinemaBanner.addEventListener('click', onCinemaBannerClick);
  storyCloseBtn.addEventListener('click', onStoryCloseClick);
  storyJumpBtn.addEventListener('click', onStoryJumpClick);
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
    const cutaway = state.cutaway ?? false;
    const cinemaTour = state.cinemaTour ?? false;
    const blueprintMode = Boolean(state.blueprintMode);
    const zenMode = Boolean(state.zenMode);
    const filmGrade = resolveFilmGrade(state.filmGrade);
    const discoveredCount = state.discoveredIds?.length ?? 0;
    const activeCodexId = state.activeCodexId ?? null;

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
      prev.reducedMotion === state.reducedMotion &&
      prev.cutaway === cutaway &&
      prev.cinemaTour === cinemaTour &&
      prev.blueprintMode === blueprintMode &&
      prev.zenMode === zenMode &&
      prev.filmGrade === filmGrade &&
      prev.discoveredCount === discoveredCount &&
      prev.activeCodexId === activeCodexId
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
    const cutawayChanged = prev === null || prev.cutaway !== cutaway;
    const tourChanged = prev === null || prev.cinemaTour !== cinemaTour;
    const blueprintChanged = prev === null || prev.blueprintMode !== blueprintMode;
    const zenChanged = prev === null || prev.zenMode !== zenMode;
    const filmGradeChanged = prev === null || prev.filmGrade !== filmGrade;
    const codexCountChanged = prev === null || prev.discoveredCount !== discoveredCount;
    const codexStoryChanged = prev === null || prev.activeCodexId !== activeCodexId;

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

      const codexTitle = readV2Str(state.lang, 'codexTitle', '島嶼探索圖鑑', 'Island Codex');
      codexLabel.textContent = readV2Str(state.lang, 'codexBtn', '圖鑑', 'Codex');
      codexBtn.setAttribute('aria-label', codexTitle);
      toolsLabel.textContent = readV2Str(state.lang, 'toolsBtn', '工具', 'Tools');
      toolsBtn.setAttribute('aria-label', toolsLabel.textContent);
      toolCutawayLabel.textContent = readV2Str(state.lang, 'cutawayLabel', '建築剖面', 'Cutaway');
      toolTourLabel.textContent = readV2Str(state.lang, 'cinemaTourLabel', '電影巡航', 'Cinema Tour');
      toolPostcardLabel.textContent = readV2Str(state.lang, 'postcardLabel', '明信片', 'Postcard');
      toolBlueprintLabel.textContent = readV2Str(state.lang, 'blueprintLabel', '建築藍圖', 'Blueprint');
      toolZenLabel.textContent = readV2Str(state.lang, 'zenLabel', '純淨畫幅', 'Zen View');
      toolLanternsLabel.textContent = strings.lanternsLabel;
      toolFilmLabel.textContent = strings.filmLabel;
      shortcutsTitleEl.textContent = strings.shortcutsTitle;
      shortcutsSubtitleEl.textContent = strings.shortcutsSubtitle;
      shortcutsCloseBtn.setAttribute('aria-label', strings.closeLabel);
      const rows = strings.shortcutsRows;
      if (shortcutRowRefs.length !== rows.length) {
        shortcutsListEl.replaceChildren();
        shortcutRowRefs.length = 0;
        for (let i = 0; i < rows.length; i += 1) {
          const li = document.createElement('li');
          li.className = 'hud-shortcut-row';
          const label = document.createElement('span');
          label.className = 'hud-shortcut-label';
          const kbd = document.createElement('kbd');
          kbd.className = 'hud-shortcut-key tnum';
          li.append(label, kbd);
          shortcutsListEl.appendChild(li);
          shortcutRowRefs.push({ kbd, label });
        }
      }
      for (let i = 0; i < rows.length; i += 1) {
        shortcutRowRefs[i].label.textContent = rows[i].label;
        shortcutRowRefs[i].kbd.textContent = rows[i].key;
      }
      const zenRestoreText = readV2Str(state.lang, 'zenRestoreLabel', '顯示介面', 'Show Interface');
      zenRestoreBtn.setAttribute('aria-label', zenRestoreText);
      zenRestoreBtn.setAttribute('title', zenRestoreText);
      cinemaLabel.textContent = readV2Str(
        state.lang,
        'cinemaTourActiveBanner',
        '巡航中·點擊任意處結束',
        'Touring · Tap anywhere to exit',
      );
      storyCloseBtn.setAttribute(
        'aria-label',
        readV2Str(state.lang, 'closeLabel', '關閉', 'Close'),
      );
      storyJumpBtn.textContent = readV2Str(
        state.lang,
        'codexJumpLandmark',
        '前往地標',
        'Open Landmark',
      );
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

    if (codexCountChanged || langChanged) {
      const clampedFound = Math.max(0, Math.min(totalCodex, discoveredCount));
      codexCount.textContent = `${clampedFound}/${totalCodex}`;
      codexBtn.classList.toggle('is-complete', clampedFound >= totalCodex);
    }

    if (cutawayChanged || langChanged) {
      toolCutawayBtn.classList.toggle('is-active', cutaway);
      toolCutawayBtn.setAttribute('aria-checked', cutaway ? 'true' : 'false');
      toolCutawayState.textContent = cutaway
        ? readV2Str(state.lang, 'cutawayOn', '已開', 'On')
        : readV2Str(state.lang, 'cutawayOff', '關閉', 'Off');
    }

    if (tourChanged || langChanged) {
      toolTourBtn.classList.toggle('is-active', cinemaTour);
      toolTourBtn.setAttribute('aria-checked', cinemaTour ? 'true' : 'false');
      toolTourState.textContent = cinemaTour
        ? state.lang === 'zh'
          ? '巡航中'
          : 'Active'
        : state.lang === 'zh'
          ? '啟動'
          : 'Start';
      cinemaBanner.classList.toggle('is-visible', cinemaTour);
      cinemaBanner.setAttribute('aria-hidden', cinemaTour ? 'false' : 'true');
      cinemaBanner.tabIndex = cinemaTour ? 0 : -1;
    }

    if (blueprintChanged || langChanged) {
      toolBlueprintBtn.classList.toggle('is-active', blueprintMode);
      toolBlueprintBtn.setAttribute('aria-checked', blueprintMode ? 'true' : 'false');
      toolBlueprintState.textContent = blueprintMode
        ? readV2Str(state.lang, 'blueprintOn', '已開', 'On')
        : readV2Str(state.lang, 'blueprintOff', '關閉', 'Off');
    }

    if (filmGradeChanged || langChanged) {
      toolFilmBtn.classList.toggle('is-active', filmGrade !== 'classic');
      toolFilmState.textContent = strings.filmGrades[filmGrade];
    }

    if (cutawayChanged || tourChanged || blueprintChanged || filmGradeChanged) {
      toolsBtn.classList.toggle(
        'has-active',
        cutaway || cinemaTour || blueprintMode || filmGrade !== 'classic',
      );
    }

    if (zenChanged) {
      document.body.classList.toggle('is-zen-mode', zenMode);
      zenRestoreBtn.hidden = !zenMode;
      zenRestoreBtn.tabIndex = zenMode ? 0 : -1;
      zenRestoreBtn.setAttribute('aria-hidden', zenMode ? 'false' : 'true');
      if (zenMode) {
        if (toolsPopoverOpen) setToolsPopoverOpen(false);
        if (atmoPopoverOpen) setAtmoPopoverOpen(false);
        if (shortcutsModalOpen) closeShortcutsModal();
        hideHoverBeacon();
      }
    }

    if (codexStoryChanged || codexCountChanged || langChanged) {
      const prop = activeCodexId ? codexPropMap.get(activeCodexId) ?? null : null;
      if (prop) {
        const clampedFound = Math.max(0, Math.min(totalCodex, discoveredCount));
        storyBadge.textContent = `${clampedFound} / ${totalCodex}`;
        storyTitle.textContent = state.lang === 'zh' ? prop.titleZh : prop.titleEn;
        storyText.textContent = state.lang === 'zh' ? prop.storyZh : prop.storyEn;
        const lm =
          prop.stationIndex > 0
            ? contract.landmarks.find((item) => item.stationIndex === prop.stationIndex) ?? null
            : null;
        activeStoryStation = prop.stationIndex;
        activeStoryLandmarkId = lm ? lm.id : null;
        storyLandmarkTag.textContent = lm
          ? lm.copy[state.lang].shortLabel
          : state.lang === 'zh'
            ? '南岸海港'
            : 'Harbor Quay';
        storyJumpBtn.hidden = prop.stationIndex <= 0;
        codexStoryPill.classList.add('is-open');
        codexStoryPill.setAttribute('aria-hidden', 'false');
      } else {
        activeStoryStation = 0;
        activeStoryLandmarkId = null;
        codexStoryPill.classList.remove('is-open');
        codexStoryPill.setAttribute('aria-hidden', 'true');
      }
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
      cutaway,
      cinemaTour,
      blueprintMode,
      zenMode,
      filmGrade,
      discoveredCount,
      activeCodexId,
    };
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    if (preloaderTimer !== null) {
      clearTimeout(preloaderTimer);
      preloaderTimer = null;
    }
    if (toastTimer !== null) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    setToolsPopoverOpen(false);
    shortcutsRestoreFocusEl = null;
    setShortcutsModalOpen(false);
    hideHoverBeacon();
    document.body.classList.remove('is-zen-mode');
    brandBtn.removeEventListener('click', onBrandClick);
    codexBtn.removeEventListener('click', onCodexClick);
    toolsBtn.removeEventListener('click', onToolsToggleClick);
    toolCutawayBtn.removeEventListener('click', onToolCutawayClick);
    toolTourBtn.removeEventListener('click', onToolTourClick);
    toolPostcardBtn.removeEventListener('click', onToolPostcardClick);
    toolBlueprintBtn.removeEventListener('click', onToolBlueprintClick);
    toolZenBtn.removeEventListener('click', onToolZenClick);
    toolLanternsBtn.removeEventListener('click', onToolLanternsClick);
    toolFilmBtn.removeEventListener('click', onToolFilmClick);
    shortcutsBackdrop.removeEventListener('click', onShortcutsDismissClick);
    shortcutsCloseBtn.removeEventListener('click', onShortcutsDismissClick);
    zenRestoreBtn.removeEventListener('click', onZenRestoreClick);
    cinemaBanner.removeEventListener('click', onCinemaBannerClick);
    storyCloseBtn.removeEventListener('click', onStoryCloseClick);
    storyJumpBtn.removeEventListener('click', onStoryJumpClick);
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
    showToast,
    setHoverBeacon,
    isToolsPopoverOpen,
    getPortalMicroSlot: portalSheet.getMicroSlot,
    closeToolsPopover,
    isShortcutsModalOpen,
    toggleShortcutsModal,
    closeShortcutsModal,
    dispose,
  };
}
