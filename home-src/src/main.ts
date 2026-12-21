import './styles/tokens.css';
import './styles/hud.css';
import * as THREE from 'three';
import worldContractJson from '../world_contract.json';
import { createAudioBridge, type MicroSfxKind } from './audio/audioBridge';
import { createCameraRig } from './controls/cameraRig';
import { computePropFocusPose, createCinemaTour } from './controls/cinemaPostcard';
import { createPoiRaycast } from './controls/poiRaycast';
import { createStoryRail } from './controls/storyRail';
import { getStrings } from './i18n/strings';
import { createCodexSystem, type CodexSystemController } from './scene/codexSystem';
import {
  createTrafficAndCutaway,
  type TrafficAndCutawayController,
} from './scene/cutawayAndTraffic';
import { createEcologySystem, type EcologyController } from './scene/ecologyAnim';
import {
  createIslandEngine,
  detectDefaultQualityTier,
  type EngineTelemetry,
} from './scene/engine';
import { createLandmarkAnimator, type LandmarkAnimator } from './scene/landmarkAnim';
import { createIslandLighting } from './scene/lighting';
import { createLiveScreens, type LiveScreensController } from './scene/liveScreens';
import { createParticleSystem, type ParticleSystemController } from './scene/particles';
import type { PostcardResult } from './scene/postcard';
import { createQualityGovernor } from './scene/qualityGovernor';
import {
  createSkyLanterns,
  type SkyLanternsController,
} from './scene/skyLanterns';
import {
  createV3AtmosphereVfx,
  type V3AtmosphereVfxController,
} from './scene/v3AtmosphereVfx';
import { createWeatherSync } from './scene/weatherSync';
import { loadIslandWorld, type LoadedWorld } from './scene/worldLoader';
import {
  computeTideOffset,
  createSharedEnvUniforms,
  FILM_GRADE_INDEX,
  FILM_GRADE_ORDER,
  spawnOceanRipple,
  stepLightningFlash,
  updateDiurnalUniforms,
  updateSeasonUniforms,
} from './shaders/envUniforms';
import { patchIslandMaterials } from './shaders/seasonMaterial';
import { createSkyDome } from './shaders/skyDome';
import { createOceanWater } from './shaders/waterShader';
import { createWorldStore, type CodexDiscoveryResult } from './state/worldStore';
import type {
  CodexPropSpec,
  FilmGrade,
  HarborVesselId,
  HoverTarget,
  LandmarkId,
  LandmarkSpec,
  LangCode,
  QualityTier,
  SeasonIndex,
  VinylMood,
  WeatherSnapshot,
  WorldContract,
  WorldState,
} from './types/world';
import type { CodexDrawerController } from './ui/codexDrawer';
import { mountIslandHud, type HoverBeaconPayload } from './ui/hud';
import type { MicroWidgetHost } from './ui/microWidgets';

export interface ChillParkDebugTelemetry extends EngineTelemetry {
  emaMs: number;
}

export interface ChillParkV2Stats {
  cutaway: boolean;
  cutawayProgress: number;
  cinemaTour: boolean;
  discoveredCount: number;
  activeCodexId: string | null;
  musicMood: VinylMood | null;
  fireworksActive: boolean;
  drawCalls: number;
  programs: number;
  triangles: number;
  isIdle: boolean;
}

export interface ChillParkV3Stats {
  blueprintMode: boolean;
  blueprintMix: number;
  rainWetness: number;
  cloudCover: number;
  nightWeight: number;
  zenMode: boolean;
  openingGliding: boolean;
  vesselCount: number;
  drawCalls: number;
  programs: number;
  triangles: number;
  isIdle: boolean;
}

export interface ChillParkV4Stats {
  filmGrade: FilmGrade;
  lanternsActive: boolean;
  lanternCount: number;
  lightningFlash: number;
  tideOffset: number;
  drawCalls: number;
  programs: number;
  isIdle: boolean;
}

export interface ChillParkDebugHandle {
  getTelemetry(): ChillParkDebugTelemetry;
  getState(): WorldState;
  selectStation(station: number, immediate?: boolean): void;
  closeFocus(immediate?: boolean): void;
  setTimePhase(phase: number): void;
  setSeason(season: SeasonIndex, immediate?: boolean): void;
  setQuality(tier: QualityTier): Promise<QualityTier>;
  setLang(lang: LangCode): void;
  triggerMechanic(id: LandmarkId): void;
  setCutaway(v: boolean): void;
  setCinemaTour(v: boolean): void;
  discoverCodex(id: string): CodexDiscoveryResult;
  inspectCodex(id: string): void;
  openCodexDrawer(): Promise<void>;
  launchFireworks(): void;
  capturePostcard(): Promise<PostcardResult | null>;
  setVinylMood(mood: VinylMood | null): void;
  getV2Stats(): ChillParkV2Stats;
  setBlueprintMode(v: boolean, immediate?: boolean): void;
  setZenMode(v: boolean): void;
  spawnOceanRipple(x: number, z: number, strength?: number): void;
  triggerVesselTap(id: HarborVesselId): void;
  cancelOpeningGlide(): void;
  getV3Stats(): ChillParkV3Stats;
  releaseLanterns(): void;
  setFilmGrade(g: FilmGrade | number): void;
  cycleFilmGrade(): FilmGrade;
  triggerLightning(): void;
  toggleShortcutsModal(): boolean;
  getV4Stats(): ChillParkV4Stats;
}

declare global {
  interface Window {
    __CHILLPARK_DEBUG__?: ChillParkDebugHandle;
  }
}

const CONTRACT = worldContractJson as unknown as WorldContract;
const ULTRA_DPR_CAP = 2.0;
const ECO_DPR_CAP = 1.5;
const MECHANIC_ACTIVE_MS = 5200;
const BLUEPRINT_MORPH_SEC = 0.75;
const RAIN_WET_TAU_SEC = 1.6;
const RAIN_DRY_TAU_SEC = 4.2;
const SPATIAL_AUDIO_INTERVAL_MS = 100; // <= 10 Hz
const SPATIAL_AUDIO_DELTA_EPS = 0.15;
const WATERFALL_ANCHOR: readonly [number, number, number] =
  CONTRACT.waterfallAnchor ?? [-13.85, 0.78, -0.35];
const TOTAL_CODEX = CONTRACT.codexProps?.length ?? 16;

const LANDMARK_MAP = new Map<LandmarkId, LandmarkSpec>();
for (const lm of CONTRACT.landmarks) {
  LANDMARK_MAP.set(lm.id, lm);
}

const CODEX_PROP_MAP = new Map<string, CodexPropSpec>();
for (const prop of CONTRACT.codexProps ?? []) {
  CODEX_PROP_MAP.set(prop.id, prop);
}

const VALID_SFX = new Set<string>([
  'tap', 'rail', 'fly', 'dismiss', 'mechanic', 'bell', 'omikuji',
  'correct', 'wrong', 'shutter', 'glass_chime', 'chime', 'page', 'chime_done',
  'ferry_horn', 'water_plink', 'gull_call', 'blueprint_toggle',
  'lantern_chime', 'thunder_distant', 'camera_film',
]);

function normalizeFilmGradeInput(input: FilmGrade | number): FilmGrade | null {
  if (typeof input === 'number') {
    const idx = Math.trunc(input);
    return FILM_GRADE_ORDER[idx] ?? null;
  }
  const key = String(input).trim().toLowerCase();
  if (key === 'classic' || key === 'noir' || key === 'fuji' || key === 'kodak') {
    return key;
  }
  const num = Number(key);
  if (Number.isInteger(num) && num >= 0 && num < FILM_GRADE_ORDER.length) {
    return FILM_GRADE_ORDER[num];
  }
  return null;
}

function toMicroSfx(sfx: string): MicroSfxKind {
  return (VALID_SFX.has(sfx) ? sfx : 'tap') as MicroSfxKind;
}

function cubicInOut01(p: number): number {
  const c = p <= 0 ? 0 : p >= 1 ? 1 : p;
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

const MANUAL_CLEAR_WEATHER: WeatherSnapshot = {
  source: 'fallback',
  tempC: null,
  weatherCode: 0,
  windKmh: 9,
  rainWeight: 0,
  mistWeight: 0.08,
  windNorm: 0.25,
  isDay: true,
  labelZh: '晴朗',
  labelEn: 'Clear',
  updatedAt: 0,
};

function findLandmarkIdByStation(station: number): LandmarkId | null {
  if (station <= 0) return null;
  const spec = CONTRACT.landmarks.find((lm) => lm.stationIndex === station);
  return spec ? spec.id : (CONTRACT.landmarks[station - 1]?.id ?? null);
}

function findStationByLandmarkId(id: LandmarkId): number {
  const spec = CONTRACT.landmarks.find((lm) => lm.id === id);
  return spec ? spec.stationIndex : 0;
}

function resolveEffectiveWeather(state: WorldState): {
  rain: number;
  mist: number;
  wind: number;
} {
  if (!state.weatherSyncEnabled) {
    return { rain: 0, mist: 0.08, wind: 0.25 };
  }
  return {
    rain: state.weather.rainWeight,
    mist: state.weather.mistWeight,
    wind: state.weather.windNorm,
  };
}

function bootstrap(): void {
  const canvas = document.getElementById('island-canvas') as HTMLCanvasElement | null;
  const hudRoot = document.getElementById('hud-root');
  const appShell = document.getElementById('app-shell') ?? canvas?.parentElement ?? document.body;
  if (!canvas || !hudRoot) return;

  const detectedTier = detectDefaultQualityTier();
  let storeRef: ReturnType<typeof createWorldStore> | null = null;
  const weatherSync = createWeatherSync((snap) => {
    storeRef?.setWeather(snap);
  });
  const store = createWorldStore(detectedTier, weatherSync.getFallbackSnapshot());
  storeRef = store;

  const audioBridge = createAudioBridge((audioState) => {
    store.setAudioState(audioState);
  });

  const engine = createIslandEngine(canvas, store.getState().quality);
  const resolvedBootTier = engine.getQualityTier();
  if (resolvedBootTier !== store.getState().quality) {
    store.setQuality(resolvedBootTier);
  }

  const envUniforms = createSharedEnvUniforms(CONTRACT);
  const lighting = createIslandLighting(engine.scene, resolvedBootTier, envUniforms);
  const skyDome = createSkyDome(envUniforms);
  engine.scene.add(skyDome);

  const qualityGovernor = createQualityGovernor(
    resolvedBootTier === 'ultra' ? ULTRA_DPR_CAP : ECO_DPR_CAP,
    (nextDpr) => {
      engine.setDpr(nextDpr);
    },
  );

  let loadedWorld: LoadedWorld | null = null;
  let particles: ParticleSystemController | null = null;
  let landmarkAnimator: LandmarkAnimator | null = null;
  let ecology: EcologyController | null = null;
  let trafficAndCutaway: TrafficAndCutawayController | null = null;
  let liveScreens: LiveScreensController | null = null;
  let codexSystem: CodexSystemController | null = null;
  let v3Vfx: V3AtmosphereVfxController | null = null;
  let skyLanterns: SkyLanternsController | null = null;

  let codexDrawer: CodexDrawerController | null = null;
  let codexDrawerPromise: Promise<CodexDrawerController> | null = null;
  let microHost: MicroWidgetHost | null = null;
  let microHostPromise: Promise<MicroWidgetHost> | null = null;
  let microMountEpoch = 0;
  let postcardBusy = false;

  const discoveredSet = new Set<string>(store.getState().discoveredIds ?? []);
  const cinemaTour = createCinemaTour(CONTRACT);
  const tourPos = new THREE.Vector3();
  const tourTarget = new THREE.Vector3();
  const vesselPosScratch = new THREE.Vector3();
  const effectiveWeatherScratch = { rain: 0, mist: 0.08, wind: 0.25 };

  let isCanvasDragging = false;
  let mechanicBusyUntil = 0;
  let lastBusy = false;
  let lastCutawayProgress = 0;
  let lastCutawayShadowAt = -Infinity;
  let cutawayShadowPending = false;
  let lastTourCancelByEscAt = -Infinity;
  let blueprintProg = store.getState().blueprintMode ? 1 : 0;
  let lastSpatialSentAt = -Infinity;
  let lastSpatialDist = Number.NaN;
  let lastSpatialY = Number.NaN;
  let pendingForcedLightning = false;
  let thunderTimer: number | null = null;

  function syncFilmGradeUniform(grade: FilmGrade | undefined): void {
    envUniforms.uFilmGrade.value = FILM_GRADE_INDEX[grade ?? 'classic'] ?? 0;
  }

  function scheduleDistantThunder(): void {
    if (audioBridge.getState() !== 'on') return;
    if (thunderTimer !== null) {
      window.clearTimeout(thunderTimer);
    }
    thunderTimer = window.setTimeout(() => {
      thunderTimer = null;
      if (audioBridge.getState() === 'on') {
        audioBridge.playSfx('thunder_distant');
      }
    }, 220);
  }

  // Dirty-tracked scene uniform cache (avoids redundant trig/shadow work when idle)
  let lastDiurnalPhase = -1;
  let lastDiurnalTier: QualityTier | null = null;
  let lastSeasonVal = -1;
  let lastRainVal = -1;
  let lastWindVal = -1;
  let lastMistVal = -1;

  function syncSceneFromState(state: WorldState, force = false): void {
    const isEco = state.quality === 'eco';
    const { rain, mist, wind } = resolveEffectiveWeather(state);
    const mistChanged = Math.abs(mist - lastMistVal) > 1e-4;
    syncFilmGradeUniform(state.filmGrade);

    if (
      force ||
      Math.abs(state.timePhase - lastDiurnalPhase) > 1e-5 ||
      state.quality !== lastDiurnalTier ||
      mistChanged
    ) {
      updateDiurnalUniforms(envUniforms, state.timePhase, isEco);
      lighting.update(
        state.timePhase,
        mist,
        state.quality,
        engine.markShadowDirty,
        envUniforms.uBlueprintMix.value,
      );
      lastDiurnalPhase = state.timePhase;
      lastDiurnalTier = state.quality;
      lastMistVal = mist;
    }

    if (
      force ||
      Math.abs(state.season - lastSeasonVal) > 1e-5 ||
      Math.abs(rain - lastRainVal) > 1e-4 ||
      Math.abs(wind - lastWindVal) > 1e-4 ||
      mistChanged
    ) {
      updateSeasonUniforms(envUniforms, state.season, rain, wind, mist);
      lastSeasonVal = state.season;
      lastRainVal = rain;
      lastWindVal = wind;
    }
  }

  function syncAudioFromState(state: WorldState): void {
    if (state.weatherSyncEnabled) {
      audioBridge.sync(state);
    } else {
      audioBridge.sync({ ...state, weather: MANUAL_CLEAR_WEATHER });
    }
  }

  function triggerLandmarkMechanic(id: LandmarkId): void {
    engine.markActive();
    mechanicBusyUntil = performance.now() + MECHANIC_ACTIVE_MS;
    store.triggerMechanic(id);
    landmarkAnimator?.trigger(id);
    if (id === '1takepass') {
      trafficAndCutaway?.pulseTrafficGreen();
    }
    audioBridge.playSfx('mechanic');
  }

  function setVinylMood(mood: VinylMood | null): void {
    engine.markActive();
    store.setMusicMood(mood);
    audioBridge.setVinylMood(mood);
    liveScreens?.triggerVinylNudge();
  }

  function setCutawayState(open: boolean): void {
    engine.markActive();
    store.setCutaway(open);
    trafficAndCutaway?.setCutaway(open);
    engine.markShadowDirty();
  }

  function setCinemaTourState(active: boolean): void {
    engine.markActive();
    if (active) {
      hud.closeToolsPopover();
      hud.closeShortcutsModal();
      codexDrawer?.close();
      const s = store.getState();
      if (s.activeCodexId !== null) store.setActiveCodex(null);
      if (s.focusedLandmark !== null || s.station !== 0) store.focusLandmark(null);
    }
    store.setCinemaTour(active);
  }

  function triggerGrandFireworks(): void {
    engine.markActive();
    codexSystem?.launchFireworks();
    audioBridge.playFireworksFinale();
    store.setFireworksActive(true);
    hud.showToast(getStrings(store.getState().lang).codexAllUnlockedToast);
  }

  function applyBlueprintImmediate(enabled: boolean): void {
    blueprintProg = enabled ? 1 : 0;
    envUniforms.uBlueprintMix.value = blueprintProg;
    lighting.setBlueprintMix(blueprintProg);
  }

  function setBlueprintState(enabled: boolean, immediate = false): void {
    engine.markActive();
    store.setBlueprintMode(enabled);
    if (immediate || store.getState().reducedMotion) {
      applyBlueprintImmediate(enabled);
    }
  }

  function clearOverlaysForZen(): void {
    hud.setHoverBeacon(null, 0, 0);
    hud.closeToolsPopover();
    hud.closeShortcutsModal();
    codexDrawer?.close();
    if (store.getState().activeCodexId !== null) {
      store.setActiveCodex(null);
    }
  }

  function setZenState(enabled: boolean): void {
    engine.markActive();
    if (enabled) clearOverlaysForZen();
    store.setZenMode(enabled);
  }

  function toggleZenState(): void {
    const next = store.toggleZenMode();
    engine.markActive();
    audioBridge.playSfx(next ? 'tap' : 'dismiss');
    if (next) clearOverlaysForZen();
  }

  function handleToggleCutaway(): void {
    audioBridge.playSfx('tap');
    setCutawayState(!store.getState().cutaway);
  }

  function handleToggleBlueprint(): void {
    store.toggleBlueprintMode();
    audioBridge.playSfx('blueprint_toggle');
    engine.markActive();
  }

  function handleToggleCinemaTour(): void {
    audioBridge.playSfx('tap');
    setCinemaTourState(!store.getState().cinemaTour);
  }

  function handleReleaseLanterns(): void {
    hud.closeToolsPopover();
    skyLanterns?.releaseLanterns();
    engine.markActive();
    audioBridge.playSfx('lantern_chime');
    hud.showToast(getStrings(store.getState().lang).lanternsToast);
  }

  function handleCycleFilmGrade(): FilmGrade {
    const next = store.cycleFilmGrade();
    syncFilmGradeUniform(next);
    engine.markActive();
    audioBridge.playSfx('camera_film');
    const s = getStrings(store.getState().lang);
    hud.showToast(`${s.filmLabel} · ${s.filmGrades[next]}`);
    return next;
  }

  function setFilmGradeState(gradeInput: FilmGrade | number): void {
    const resolved = normalizeFilmGradeInput(gradeInput);
    if (!resolved) return;
    store.setFilmGrade(resolved);
    syncFilmGradeUniform(resolved);
    engine.markActive();
  }

  function handleToggleShortcutsModal(): boolean {
    engine.markActive();
    if (!hud.isShortcutsModalOpen() && store.getState().zenMode) {
      store.setZenMode(false);
    }
    const isOpen = hud.toggleShortcutsModal();
    audioBridge.playSfx(isOpen ? 'tap' : 'dismiss');
    return isOpen;
  }

  function triggerLightningStrike(): void {
    pendingForcedLightning = true;
    const strike = stepLightningFlash(0, true, true);
    envUniforms.uLightningFlash.value = strike.flash;
    lighting.setLightningFlash(strike.flash);
    if (strike.strikeStarted && audioBridge.getState() === 'on') {
      scheduleDistantThunder();
    }
    engine.markActive();
    engine.renderOnce(0);
  }

  function formatHoverBeacon(target: HoverTarget | null, lang: LangCode): HoverBeaconPayload {
    if (target === null) return null;
    const strings = getStrings(lang);
    if (target.kind === 'landmark') {
      const lm = LANDMARK_MAP.get(target.id);
      if (!lm) return null;
      return {
        key: `lm:${target.id}:${lang}`,
        title: lm.copy[lang].shortLabel || lm.copy[lang].title,
        hint: strings.hoverLandmarkHint,
      };
    }
    if (target.kind === 'codex') {
      const prop = CODEX_PROP_MAP.get(target.id);
      if (!prop) return null;
      return {
        key: `codex:${target.id}:${lang}`,
        title: lang === 'zh' ? prop.titleZh : prop.titleEn,
        hint: strings.hoverCodexHint,
      };
    }
    if (target.id === 'star_ferry') {
      return {
        key: `vessel:star_ferry:${lang}`,
        title: strings.vesselFerryName,
        hint: strings.vesselFerryHint,
      };
    }
    if (target.id === 'hk_junk') {
      return {
        key: `vessel:hk_junk:${lang}`,
        title: strings.vesselJunkName,
        hint: strings.vesselJunkHint,
      };
    }
    return {
      key: `vessel:harbor_sailboat:${lang}`,
      title: strings.vesselSailName,
      hint: strings.vesselSailHint,
    };
  }

  function handlePickVessel(id: HarborVesselId, worldX?: number, worldZ?: number): void {
    engine.markActive();
    let wx = worldX;
    let wz = worldZ;
    if ((wx === undefined || wz === undefined) && ecology) {
      const targets = ecology.getVesselTargets();
      for (let i = 0; i < targets.length; i += 1) {
        if (targets[i].id === id) {
          targets[i].object.updateWorldMatrix(true, false);
          targets[i].object.getWorldPosition(vesselPosScratch);
          wx = vesselPosScratch.x;
          wz = vesselPosScratch.z;
          break;
        }
      }
    }
    if (wx !== undefined && wz !== undefined && Number.isFinite(wx) && Number.isFinite(wz)) {
      spawnOceanRipple(envUniforms, wx, wz, 0.65);
    }
    audioBridge.playSfx(id === 'star_ferry' ? 'ferry_horn' : 'bell');
    const strings = getStrings(store.getState().lang);
    const toast =
      id === 'star_ferry'
        ? strings.vesselFerryToast
        : id === 'hk_junk'
          ? strings.vesselJunkToast
          : strings.vesselSailToast;
    hud.showToast(toast);
  }

  async function applyQualityTier(nextTier: QualityTier): Promise<QualityTier> {
    engine.markActive();
    store.setQuality(nextTier);
    const actualTier = await engine.setQualityTier(nextTier);
    if (actualTier !== store.getState().quality) {
      store.setQuality(actualTier);
    }
    const isEco = actualTier === 'eco';
    particles?.setTier(isEco);
    ecology?.setTier(isEco);
    skyLanterns?.setQuality(isEco);
    if (ecology) {
      poiRaycast.registerVessels(ecology.getVesselTargets());
    }
    if (loadedWorld) {
      for (let i = 0; i < loadedWorld.foliageMeshes.length; i += 1) {
        const mesh = loadedWorld.foliageMeshes[i];
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (let j = 0; j < mats.length; j += 1) {
          const mat = mats[j];
          if (mat instanceof THREE.MeshStandardMaterial) {
            mat.alphaToCoverage = !isEco;
          }
        }
      }
    }
    qualityGovernor.setDprCap(isEco ? ECO_DPR_CAP : ULTRA_DPR_CAP);
    syncSceneFromState(store.getState(), true);
    return actualTier;
  }

  const cameraRig = createCameraRig(
    engine.camera,
    canvas,
    CONTRACT,
    () => {
      engine.markActive();
      const mode = store.getState().mode;
      if (mode === 'flying' || mode === 'rail_scrub') {
        store.setMode('overview');
      }
    },
    (arrivedStation, arrivedMode) => {
      if (arrivedMode === 'focus' && arrivedStation > 0) {
        store.setStation(arrivedStation, true);
        const lmId = findLandmarkIdByStation(arrivedStation);
        if (lmId) triggerLandmarkMechanic(lmId);
      } else {
        store.setMode('overview');
      }
    },
  );

  cameraRig.controls.addEventListener('start', () => {
    isCanvasDragging = true;
    engine.markActive();
  });
  cameraRig.controls.addEventListener('end', () => {
    isCanvasDragging = false;
  });

  function selectStation(station: number, immediate = false): void {
    const clamped = Math.max(0, Math.min(CONTRACT.landmarks.length, Math.round(station)));
    engine.markActive();
    if (store.getState().cinemaTour) store.setCinemaTour(false);
    if (store.getState().activeCodexId !== null) store.setActiveCodex(null);

    if (clamped === 0) {
      store.setStation(0, false);
      cameraRig.flyToStation(0, 'overview', immediate);
      if (cameraRig.isFlying()) store.setMode('flying');
      return;
    }

    store.setStation(clamped, false);
    cameraRig.flyToStation(clamped, 'focus', immediate);
    if (cameraRig.isFlying()) {
      store.setMode('flying');
      audioBridge.playSfx('fly');
    }
  }

  function closeFocus(immediate = false): void {
    const s = store.getState();
    if (s.activeCodexId !== null) store.setActiveCodex(null);
    if (s.focusedLandmark === null && s.station === 0 && s.mode === 'overview') return;
    engine.markActive();
    audioBridge.playSfx('dismiss');
    store.focusLandmark(null);
    cameraRig.returnFromFocus(immediate);
    if (cameraRig.isFlying()) store.setMode('flying');
  }

  function inspectCodexProp(propId: string): void {
    const prop = CODEX_PROP_MAP.get(propId);
    if (!prop) return;
    engine.markActive();
    hud.closeToolsPopover();
    hud.closeShortcutsModal();
    if (store.getState().cinemaTour) store.setCinemaTour(false);
    if (prop.requiresCutaway && !store.getState().cutaway) {
      setCutawayState(true);
    }
    if (store.getState().focusedLandmark !== null || store.getState().station !== prop.stationIndex) {
      store.setStation(prop.stationIndex, false);
    }

    const res = store.discoverCodex(prop.id);
    store.setActiveCodex(prop.id);
    codexSystem?.triggerPropMotion(prop.id);
    if (prop.id === 'hq_vinyl') {
      liveScreens?.triggerVinylNudge();
    } else if (prop.id === 'jp_shishi') {
      landmarkAnimator?.trigger('jp');
    } else if (prop.id === 'otp_gantry') {
      landmarkAnimator?.trigger('1takepass');
      trafficAndCutaway?.pulseTrafficGreen();
    } else if (prop.id === 'ielts_armillary') {
      landmarkAnimator?.trigger('ielts8');
    }

    audioBridge.playSfx(toMicroSfx(prop.sfx));
    const aspect =
      (lastViewportW || window.innerWidth || 1) / Math.max(1, lastViewportH || window.innerHeight || 1);
    const pose = computePropFocusPose(prop, store.getState().isMobileViewport, aspect);
    cameraRig.flyToPose(pose.pos, pose.target);

    if (res.completedNow) {
      triggerGrandFireworks();
    } else if (res.isNew) {
      const lang = store.getState().lang;
      const title = lang === 'zh' ? prop.titleZh : prop.titleEn;
      hud.showToast(`${getStrings(lang).codexNewToast} · ${title} (${res.total}/${TOTAL_CODEX})`);
    }
  }

  async function ensureCodexDrawer(): Promise<CodexDrawerController> {
    if (codexDrawer) return codexDrawer;
    if (!codexDrawerPromise) {
      codexDrawerPromise = import('./ui/codexDrawer').then((mod) => {
        const ctrl = mod.createCodexDrawer(
          CONTRACT,
          {
            onSelectProp(propId) {
              inspectCodexProp(propId);
            },
            onReplayFireworks() {
              triggerGrandFireworks();
            },
            onResetCodex() {
              audioBridge.playSfx('dismiss');
              store.resetCodex();
              store.setActiveCodex(null);
              store.setFireworksActive(false);
            },
            onClose() {
              audioBridge.playSfx('dismiss');
            },
          },
          hudRoot ?? undefined,
        );
        codexDrawer = ctrl;
        return ctrl;
      });
    }
    return codexDrawerPromise;
  }

  async function openCodexDrawer(): Promise<void> {
    engine.markActive();
    audioBridge.playSfx('tap');
    hud.closeToolsPopover();
    hud.closeShortcutsModal();
    if (store.getState().cinemaTour) store.setCinemaTour(false);
    const drawer = await ensureCodexDrawer();
    drawer.open(store.getState());
  }

  function handlePortalLandmarkChange(
    landmarkId: LandmarkId | null,
    slot: HTMLElement,
    lang: LangCode,
  ): void {
    const epoch = ++microMountEpoch;
    if (landmarkId !== 'workout') {
      landmarkAnimator?.setWorkoutStretchProgress(null);
    }
    if (landmarkId !== 'pillsreminder') {
      landmarkAnimator?.setPillsBreathPhase('idle');
    }
    if (landmarkId === null) {
      microHost?.unmount();
      return;
    }

    const mountIntoHost = (host: MicroWidgetHost): void => {
      if (epoch !== microMountEpoch) return;
      const st = store.getState();
      if (st.mode !== 'focus' || st.focusedLandmark !== landmarkId) return;
      host.mount(landmarkId, lang, st.musicMood ?? null);
    };

    if (microHost) {
      mountIntoHost(microHost);
      return;
    }
    if (!microHostPromise) {
      microHostPromise = import('./ui/microWidgets').then((mod) => {
        const host = mod.createMicroWidgetHost(slot, {
          onSetVinylMood(mood) {
            setVinylMood(mood);
          },
          onPlaySfx(kind) {
            audioBridge.playSfx(kind);
          },
          onWorkoutDialProgress(progress01) {
            engine.markActive();
            landmarkAnimator?.setWorkoutStretchProgress(progress01);
          },
          onBreathPhase(phase) {
            engine.markActive();
            landmarkAnimator?.setPillsBreathPhase(phase);
          },
        });
        microHost = host;
        return host;
      });
    }
    void microHostPromise.then(mountIntoHost);
  }

  async function runCapturePostcard(): Promise<PostcardResult | null> {
    if (postcardBusy) return null;
    postcardBusy = true;
    engine.markActive();
    audioBridge.playSfx('shutter');
    hud.showToast(getStrings(store.getState().lang).postcardSaving);
    try {
      const { capturePostcard } = await import('./scene/postcard');
      const state = store.getState();
      syncFilmGradeUniform(state.filmGrade);
      const result = await capturePostcard({
        renderer: engine.renderer,
        renderFrame: () => engine.renderOnce(0),
        state,
        discoveredCount: state.discoveredIds?.length ?? 0,
        totalCodex: TOTAL_CODEX,
        filmGrade: state.filmGrade ?? 'classic',
        blueprintMode: Boolean(state.blueprintMode),
      });
      hud.showToast(getStrings(store.getState().lang).postcardSaved);
      return result;
    } catch {
      hud.showToast(getStrings(store.getState().lang).postcardFailed);
      return null;
    } finally {
      postcardBusy = false;
    }
  }

  function handleEscape(): void {
    if (hud.isShortcutsModalOpen()) {
      hud.closeShortcutsModal();
      audioBridge.playSfx('dismiss');
      return;
    }
    const st = store.getState();
    if (st.zenMode) {
      setZenState(false);
      audioBridge.playSfx('dismiss');
      return;
    }
    if (codexDrawer?.isOpen()) {
      codexDrawer.close();
      audioBridge.playSfx('dismiss');
      return;
    }
    if (hud.isToolsPopoverOpen()) {
      hud.closeToolsPopover();
      audioBridge.playSfx('dismiss');
      return;
    }
    if (st.activeCodexId !== null) {
      store.setActiveCodex(null);
      audioBridge.playSfx('dismiss');
      return;
    }
    if (st.cinemaTour) {
      setCinemaTourState(false);
      audioBridge.playSfx('dismiss');
      return;
    }
    if (performance.now() - lastTourCancelByEscAt < 80) {
      return;
    }
    closeFocus(false);
  }

  const hud = mountIslandHud(hudRoot, CONTRACT, {
    onSelectStation(station) {
      audioBridge.playSfx(station === 0 ? 'dismiss' : 'rail');
      selectStation(station, false);
    },
    onCloseFocus() {
      closeFocus(false);
    },
    onReplayMechanic(id) {
      triggerLandmarkMechanic(id);
    },
    onTimePhaseChange(phase) {
      engine.markActive();
      store.setTimePhase(phase);
    },
    onSeasonSelect(season) {
      engine.markActive();
      audioBridge.playSfx('tap');
      store.setSeasonTarget(season);
    },
    onToggleWeatherSync() {
      engine.markActive();
      audioBridge.playSfx('tap');
      store.setWeatherSyncEnabled(!store.getState().weatherSyncEnabled);
    },
    onToggleQuality() {
      audioBridge.playSfx('tap');
      const next: QualityTier = store.getState().quality === 'ultra' ? 'eco' : 'ultra';
      void applyQualityTier(next);
    },
    onToggleLang() {
      engine.markActive();
      audioBridge.playSfx('tap');
      store.setLang(store.getState().lang === 'zh' ? 'en' : 'zh');
    },
    onToggleAudio() {
      engine.markActive();
      // Synchronous call preserves iOS Safari user-activation stack
      void audioBridge.toggle();
    },
    onOpenCodex() {
      void openCodexDrawer();
    },
    onToggleCutaway() {
      handleToggleCutaway();
    },
    onToggleCinemaTour() {
      handleToggleCinemaTour();
    },
    onCapturePostcard() {
      void runCapturePostcard();
    },
    onToggleBlueprint() {
      handleToggleBlueprint();
    },
    onToggleZen() {
      toggleZenState();
    },
    onReleaseLanterns() {
      handleReleaseLanterns();
    },
    onCycleFilmGrade() {
      handleCycleFilmGrade();
    },
    onCloseCodexStory() {
      engine.markActive();
      audioBridge.playSfx('dismiss');
      store.setActiveCodex(null);
    },
    onJumpCodexLandmark(stationIndex) {
      store.setActiveCodex(null);
      if (stationIndex > 0) {
        audioBridge.playSfx('rail');
        selectStation(stationIndex, false);
      }
    },
    onPortalLandmarkChange: handlePortalLandmarkChange,
  });

  createStoryRail(
    hud.railElement,
    () => store.getState().station,
    (station) => {
      audioBridge.playSfx(station === 0 ? 'dismiss' : 'rail');
      selectStation(station, false);
    },
    handleEscape,
    () => {
      engine.markActive();
      void audioBridge.toggle();
    },
    {
      onToggleCutaway: handleToggleCutaway,
      onToggleBlueprint: handleToggleBlueprint,
      onToggleCinemaTour: handleToggleCinemaTour,
      onReleaseLanterns: handleReleaseLanterns,
      onCycleFilmGrade: handleCycleFilmGrade,
      onToggleZen: toggleZenState,
      onCapturePostcard: () => {
        void runCapturePostcard();
      },
      onToggleShortcutsModal: handleToggleShortcutsModal,
    },
  );

  const poiRaycast = createPoiRaycast(
    canvas,
    engine.camera,
    engine.scene,
    CONTRACT,
    () => isCanvasDragging,
    (id) => {
      engine.markActive();
      audioBridge.playSfx('tap');
      const cur = store.getState();
      if (cur.mode === 'focus' && cur.focusedLandmark === id) {
        triggerLandmarkMechanic(id);
        return;
      }
      const st = findStationByLandmarkId(id);
      if (st > 0) selectStation(st, false);
    },
    undefined,
    {
      isCutawayOpen: () => Boolean(store.getState().cutaway),
      onPickCodexProp: (propId) => inspectCodexProp(propId),
      isHoverSuppressed: () => {
        const s = store.getState();
        return Boolean(
          hud.isShortcutsModalOpen() ||
            codexDrawer?.isOpen() ||
            s.mode === 'focus' ||
            s.focusedLandmark !== null ||
            hud.isToolsPopoverOpen() ||
            s.activeCodexId !== null ||
            s.zenMode,
        );
      },
      onHoverTarget: (target, clientX, clientY) => {
        hud.setHoverBeacon(formatHoverBeacon(target, store.getState().lang), clientX, clientY);
      },
      onPickVessel: (id, wx, wz) => handlePickVessel(id, wx, wz),
      onPickOcean: (wx, wz) => {
        if (hud.isShortcutsModalOpen() || codexDrawer?.isOpen() || hud.isToolsPopoverOpen()) return;
        spawnOceanRipple(envUniforms, wx, wz, 1.0);
        audioBridge.playSfx('water_plink');
        engine.markActive();
      },
    },
  );

  cinemaTour.attachCancelListeners(
    () => {
      if (store.getState().cinemaTour) {
        store.setCinemaTour(false);
      }
    },
    (ev) => {
      if (ev.type === 'keydown') {
        const ke = ev as KeyboardEvent;
        if (ke.key === 'Escape') {
          const st = store.getState();
          if (
            hud.isShortcutsModalOpen() ||
            st.zenMode ||
            codexDrawer?.isOpen() ||
            hud.isToolsPopoverOpen() ||
            st.activeCodexId !== null
          ) {
            return true;
          }
          lastTourCancelByEscAt = performance.now();
          return false;
        }
        if (!ke.ctrlKey && !ke.metaKey && !ke.altKey) {
          const lower = ke.key.toLowerCase();
          if (
            lower === 't' ||
            lower === 'l' ||
            lower === 'f' ||
            lower === 'h' ||
            lower === 'p' ||
            lower === 'm' ||
            lower === 'b' ||
            lower === 'c' ||
            ke.key === '?' ||
            (ke.key === '/' && ke.shiftKey)
          ) {
            return true;
          }
        }
      }
      const target = ev.target instanceof Element ? ev.target : null;
      return Boolean(
        target &&
          (target.closest('#cinema-tour-banner') ||
            target.closest('#hud-shortcuts-modal') ||
            target.closest('#hud-shortcuts-backdrop')),
      );
    },
  );

  function syncCinemaTourFromState(next: WorldState): void {
    const wantTour = Boolean(next.cinemaTour);
    if (wantTour && !cinemaTour.isActive()) {
      hud.closeToolsPopover();
      hud.closeShortcutsModal();
      codexDrawer?.close();
      cinemaTour.start(next.timePhase * 24);
      engine.markActive();
    } else if (!wantTour && cinemaTour.isActive()) {
      cinemaTour.stop();
    }
  }

  // Zero-thrash reactive sync: DOM & audio update ONLY when store state actually changes
  store.subscribe((next, prev) => {
    if (next.discoveredIds !== prev.discoveredIds) {
      discoveredSet.clear();
      const ids = next.discoveredIds ?? [];
      for (let i = 0; i < ids.length; i += 1) discoveredSet.add(ids[i]);
    }
    if (Boolean(next.cutaway) !== Boolean(prev.cutaway)) {
      trafficAndCutaway?.setCutaway(Boolean(next.cutaway));
    }
    if (Boolean(next.cinemaTour) !== Boolean(prev.cinemaTour)) {
      syncCinemaTourFromState(next);
    }
    if (Boolean(next.zenMode) && !Boolean(prev.zenMode)) {
      clearOverlaysForZen();
    }
    if (
      next.reducedMotion &&
      (Boolean(next.blueprintMode) !== Boolean(prev.blueprintMode) || !prev.reducedMotion)
    ) {
      applyBlueprintImmediate(Boolean(next.blueprintMode));
    }
    if (next.musicMood !== prev.musicMood) {
      microHost?.setMusicMood(next.musicMood ?? null);
    }
    if (next.lang !== prev.lang) {
      microHost?.setLang(next.lang);
    }
    if (next.filmGrade !== prev.filmGrade) {
      syncFilmGradeUniform(next.filmGrade);
    }
    hud.sync(next);
    codexDrawer?.update(next);
    syncAudioFromState(next);
    syncSceneFromState(next);
  });

  // Initial HUD, audio & uniform sync before first frame
  const initialState = store.getState();
  applyBlueprintImmediate(Boolean(initialState.blueprintMode));
  syncFilmGradeUniform(initialState.filmGrade);
  envUniforms.uTideOffset.value = computeTideOffset(0, initialState.reducedMotion);
  envUniforms.uRainWetness.value = resolveEffectiveWeather(initialState).rain;
  hud.sync(initialState);
  syncAudioFromState(initialState);
  syncSceneFromState(initialState, true);

  // Debounced ResizeObserver (|dw| > 2 || |dh| > 2, 120ms debounce) for iOS Safari URL bar stability
  let lastViewportW = 0;
  let lastViewportH = 0;
  let resizeTimer: ReturnType<typeof setTimeout> | null = null;

  function applyViewportSize(width: number, height: number): void {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    lastViewportW = w;
    lastViewportH = h;
    const isMobile = w < 768;
    store.setMobileViewport(isMobile);
    engine.resize(w, h);
    const s = store.getState();
    cameraRig.handleResize(w, h, isMobile, s.mode === 'focus' && s.focusedLandmark !== null);
  }

  applyViewportSize(
    appShell.clientWidth || window.innerWidth,
    appShell.clientHeight || window.innerHeight,
  );

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver((entries) => {
      const rect = entries[entries.length - 1]?.contentRect;
      if (!rect) return;
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (Math.abs(w - lastViewportW) <= 2 && Math.abs(h - lastViewportH) <= 2) return;
      if (resizeTimer !== null) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeTimer = null;
        applyViewportSize(w, h);
      }, 120);
    });
    ro.observe(appShell);
  }

  // Desktop fine-pointer parallax + instant 60fps wake from 30fps thermal idle
  const finePointerQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: hover) and (pointer: fine)')
      : null;

  const wakeActive = (): void => engine.markActive();
  window.addEventListener('pointerdown', wakeActive, { passive: true });
  window.addEventListener('wheel', wakeActive, { passive: true });
  window.addEventListener('touchstart', wakeActive, { passive: true });
  window.addEventListener('keydown', wakeActive, { passive: true });

  canvas.addEventListener(
    'pointermove',
    (e) => {
      engine.markActive();
      if (e.pointerType !== 'mouse' || (finePointerQuery && !finePointerQuery.matches)) return;
      const w = lastViewportW || window.innerWidth || 1;
      const h = lastViewportH || window.innerHeight || 1;
      cameraRig.setPointerParallax((e.clientX / w) * 2 - 1, -(e.clientY / h) * 2 + 1);
    },
    { passive: true },
  );
  canvas.addEventListener('pointerleave', () => {
    cameraRig.setPointerParallax(0, 0);
  });

  // Expose deterministic read-only & QA control handle for Wave 4/7 Playwright verification
  window.__CHILLPARK_DEBUG__ = {
    getTelemetry: () => ({
      ...engine.getTelemetry(),
      emaMs: Math.round(qualityGovernor.getEmaMs() * 100) / 100,
    }),
    getState: () => store.getState(),
    selectStation: (station, immediate = false) => selectStation(station, immediate),
    closeFocus: (immediate = false) => closeFocus(immediate),
    setTimePhase: (phase) => {
      engine.markActive();
      store.setTimePhase(phase);
      syncSceneFromState(store.getState(), true);
      engine.markShadowDirty();
    },
    setSeason: (season, immediate = false) => {
      engine.markActive();
      store.setSeasonTarget(season);
      if (immediate) {
        for (let i = 0; i < 60 && store.getState().season !== season; i += 1) {
          store.stepSeasonContinuous(0.1);
        }
        syncSceneFromState(store.getState(), true);
      }
    },
    setQuality: (tier) => applyQualityTier(tier),
    setLang: (lang) => {
      engine.markActive();
      store.setLang(lang);
    },
    triggerMechanic: (id) => triggerLandmarkMechanic(id),
    setCutaway: (v) => setCutawayState(v),
    setCinemaTour: (v) => setCinemaTourState(v),
    discoverCodex: (id) => {
      engine.markActive();
      const res = store.discoverCodex(id);
      if (res.completedNow) triggerGrandFireworks();
      return res;
    },
    inspectCodex: (id) => inspectCodexProp(id),
    openCodexDrawer: () => openCodexDrawer(),
    launchFireworks: () => triggerGrandFireworks(),
    capturePostcard: () => runCapturePostcard(),
    setVinylMood: (mood) => setVinylMood(mood),
    getV2Stats: () => {
      const s = store.getState();
      const telem = engine.getTelemetry();
      return {
        cutaway: Boolean(s.cutaway),
        cutawayProgress: trafficAndCutaway?.getCutawayProgress() ?? 0,
        cinemaTour: Boolean(s.cinemaTour),
        discoveredCount: s.discoveredIds?.length ?? 0,
        activeCodexId: s.activeCodexId ?? null,
        musicMood: s.musicMood ?? null,
        fireworksActive: Boolean(s.fireworksActive || codexSystem?.isFireworksActive()),
        drawCalls: telem.calls,
        programs: telem.programs,
        triangles: telem.triangles,
        isIdle: telem.isIdle,
      };
    },
    setBlueprintMode: (v, immediate = false) => setBlueprintState(v, immediate),
    setZenMode: (v) => setZenState(v),
    spawnOceanRipple: (x, z, strength = 1.0) => {
      spawnOceanRipple(envUniforms, x, z, strength);
      engine.markActive();
    },
    triggerVesselTap: (id) => handlePickVessel(id),
    cancelOpeningGlide: () => cameraRig.cancelOpeningGlide(),
    getV3Stats: () => {
      const s = store.getState();
      const telem = engine.getTelemetry();
      return {
        blueprintMode: Boolean(s.blueprintMode),
        blueprintMix: envUniforms.uBlueprintMix.value,
        rainWetness: envUniforms.uRainWetness.value,
        cloudCover: envUniforms.uCloudCover.value,
        nightWeight: envUniforms.uNightWeight.value,
        zenMode: Boolean(s.zenMode),
        openingGliding: cameraRig.isOpeningGliding(),
        vesselCount: ecology?.getVesselTargets().length ?? 0,
        drawCalls: telem.calls,
        programs: telem.programs,
        triangles: telem.triangles,
        isIdle: telem.isIdle,
      };
    },
    releaseLanterns: () => handleReleaseLanterns(),
    setFilmGrade: (g) => setFilmGradeState(g),
    cycleFilmGrade: () => handleCycleFilmGrade(),
    triggerLightning: () => triggerLightningStrike(),
    toggleShortcutsModal: () => handleToggleShortcutsModal(),
    getV4Stats: () => {
      const s = store.getState();
      const telem = engine.getTelemetry();
      return {
        filmGrade: s.filmGrade ?? 'classic',
        lanternsActive: skyLanterns?.isWaveActive() ?? false,
        lanternCount: skyLanterns?.getActiveCount() ?? 0,
        lightningFlash: envUniforms.uLightningFlash.value,
        tideOffset: envUniforms.uTideOffset.value,
        drawCalls: telem.calls,
        programs: telem.programs,
        isIdle: telem.isIdle,
      };
    },
  };

  function fillEffectiveWeather(
    state: WorldState,
    out: { rain: number; mist: number; wind: number },
  ): void {
    if (!state.weatherSyncEnabled) {
      out.rain = 0;
      out.mist = 0.08;
      out.wind = 0.25;
      return;
    }
    out.rain = state.weather.rainWeight;
    out.mist = state.weather.mistWeight;
    out.wind = state.weather.windNorm;
  }

  async function initWorld(): Promise<void> {
    const bootTier = store.getState().quality;
    const { world, lightmapTex, waterNormalTex } = await loadIslandWorld(
      CONTRACT,
      bootTier,
      (p) => hud.setPreloaderProgress(8 + p * 80),
      envUniforms,
    );
    loadedWorld = world;
    engine.scene.add(world.root);

    const isEco = bootTier === 'eco';
    patchIslandMaterials(world, lightmapTex, envUniforms, isEco);
    lighting.setEmissiveMaterials(world.emissiveMaterials);

    const oceanWater = createOceanWater(CONTRACT, envUniforms, waterNormalTex);
    engine.scene.add(oceanWater);

    particles = createParticleSystem(CONTRACT, envUniforms, isEco);
    engine.scene.add(particles.group);

    landmarkAnimator = createLandmarkAnimator(CONTRACT, world, envUniforms);
    ecology = createEcologySystem(engine.scene, world, isEco, envUniforms);
    poiRaycast.registerVessels(ecology.getVesselTargets());
    trafficAndCutaway = createTrafficAndCutaway(world, CONTRACT);
    liveScreens = createLiveScreens(engine.scene, world);
    // Attach Codex rings + fireworks, V3 VFX & V4 Sky Lanterns BEFORE prewarm() so all shaders compile at boot (delta_progs == 0)
    codexSystem = createCodexSystem(engine.scene, world, CONTRACT, isEco);
    v3Vfx?.dispose();
    v3Vfx = createV3AtmosphereVfx(engine.scene, world, envUniforms);
    skyLanterns?.dispose();
    skyLanterns = createSkyLanterns(engine.scene, envUniforms, isEco);

    // Apply initial ?station=, ?cutaway=, ?blueprint=, ?zen=, ?film= framing behind preloader before shader pre-warm
    const bootState = store.getState();
    trafficAndCutaway.setCutaway(Boolean(bootState.cutaway));
    if (bootState.cutaway) {
      for (let i = 0; i < 20; i += 1) {
        trafficAndCutaway.update(0.05, 0, true);
      }
      lastCutawayProgress = trafficAndCutaway.getCutawayProgress();
    }
    applyBlueprintImmediate(Boolean(bootState.blueprintMode));
    syncFilmGradeUniform(bootState.filmGrade);
    const bootTideOffset = computeTideOffset(0, bootState.reducedMotion);
    envUniforms.uTideOffset.value = bootTideOffset;
    fillEffectiveWeather(bootState, effectiveWeatherScratch);
    envUniforms.uRainWetness.value = effectiveWeatherScratch.rain;
    if (bootState.station > 0) {
      cameraRig.flyToStation(bootState.station, 'focus', true);
    }
    syncSceneFromState(bootState, true);
    particles.update(0.016, 0, bootState.focusedLandmark);
    landmarkAnimator.update(0.016, 0, bootState.timePhase, bootTideOffset);
    trafficAndCutaway.update(0.016, 0, landmarkAnimator.isSignalGreen());
    ecology.update(0.016, 0, bootState.timePhase, effectiveWeatherScratch, bootState.season, bootTideOffset);
    liveScreens.update(0.016, 0, bootState, false);
    const bootCutP = trafficAndCutaway.getCutawayProgress();
    codexSystem.update(
      0.016,
      0,
      discoveredSet,
      bootState.activeCodexId ?? null,
      bootCutP,
    );
    v3Vfx.update(0.016, 0, bootCutP);
    skyLanterns.update(0.016, 0);

    hud.setPreloaderProgress(94);
    await engine.prewarm(engine.scene, engine.camera);

    const revealState = store.getState();
    syncFilmGradeUniform(revealState.filmGrade);
    const shouldOpeningGlide =
      !revealState.cutaway &&
      !revealState.cinemaTour &&
      revealState.station === 0 &&
      !revealState.zenMode &&
      !revealState.reducedMotion;
    const openingGlideReady = shouldOpeningGlide ? cameraRig.prepareOpeningGlide() : false;

    // Warmup frame before dismissing preloader (already positioned at crane start anchor if gliding)
    engine.renderOnce(0);

    hud.hidePreloader();
    store.setReady(true);
    if (openingGlideReady) {
      cameraRig.startOpeningGlide();
      engine.markActive();
    }
    weatherSync.start();
    if (store.getState().cinemaTour) {
      syncCinemaTourFromState(store.getState());
    }

    engine.start((frame) => {
      store.stepSeasonContinuous(frame.dt);
      const preState = store.getState();

      const tourRunning = Boolean(preState.cinemaTour && cinemaTour.isActive());
      if (tourRunning) {
        const sample = cinemaTour.sample(frame.dt, tourPos, tourTarget, preState.isMobileViewport);
        cameraRig.applyExternalPose(tourPos, tourTarget);
        store.setTimePhase(sample.timeOfDay / 24);
      }

      const state = store.getState();
      const animDt = state.reducedMotion ? 0 : frame.dt;
      const animElapsed = state.reducedMotion ? 0 : frame.elapsed;

      if (!state.reducedMotion) {
        envUniforms.uTime.value = frame.elapsed;
      }

      const tideOffset = computeTideOffset(frame.elapsed, state.reducedMotion);
      envUniforms.uTideOffset.value = tideOffset;

      const nowMs = performance.now();
      fillEffectiveWeather(state, effectiveWeatherScratch);

      // Smooth uRainWetness (tau = 1.6s wetting / 4.2s drying; instant on reducedMotion)
      const targetRainWet = effectiveWeatherScratch.rain;
      const curRainWet = envUniforms.uRainWetness.value;
      if (Math.abs(targetRainWet - curRainWet) > 0.0005) {
        if (state.reducedMotion) {
          envUniforms.uRainWetness.value = targetRainWet;
        } else {
          const tau = targetRainWet > curRainWet ? RAIN_WET_TAU_SEC : RAIN_DRY_TAU_SEC;
          const nextWet =
            curRainWet + (targetRainWet - curRainWet) * (1 - Math.exp(-frame.dt / tau));
          envUniforms.uRainWetness.value =
            Math.abs(targetRainWet - nextWet) <= 0.0005 ? targetRainWet : nextWet;
        }
      } else if (curRainWet !== targetRainWet) {
        envUniforms.uRainWetness.value = targetRainWet;
      }
      const rainWetMoving =
        !state.reducedMotion && Math.abs(envUniforms.uRainWetness.value - targetRainWet) > 0.002;

      // Smooth uBlueprintMix (0.75s cubic ease-in-out; instant on reducedMotion) + FogExp2 sync
      const wantBp = Boolean(state.blueprintMode);
      const targetBpProg = wantBp ? 1 : 0;
      if (state.reducedMotion) {
        blueprintProg = targetBpProg;
      } else if (blueprintProg !== targetBpProg) {
        const dir = wantBp ? 1 : -1;
        blueprintProg = Math.max(
          0,
          Math.min(1, blueprintProg + (dir * frame.dt) / BLUEPRINT_MORPH_SEC),
        );
      }
      const nextBpMix = cubicInOut01(blueprintProg);
      if (Math.abs(nextBpMix - envUniforms.uBlueprintMix.value) > 1e-5) {
        envUniforms.uBlueprintMix.value = nextBpMix;
        lighting.setBlueprintMix(nextBpMix);
      }
      const blueprintMoving =
        !state.reducedMotion && Math.abs(blueprintProg - targetBpProg) > 0.0005;

      // V4 Storm sheet lightning (0 shadow dirtying; 220ms light-to-sound distant thunder when audio 'on')
      const forceLightning = pendingForcedLightning;
      pendingForcedLightning = false;
      const rainActive = effectiveWeatherScratch.rain >= 0.45;
      const strike = stepLightningFlash(
        frame.dt,
        rainActive && envUniforms.uBlueprintMix.value < 0.2 && !state.reducedMotion,
        forceLightning,
      );
      envUniforms.uLightningFlash.value = strike.flash;
      lighting.setLightningFlash(strike.flash);
      if (strike.strikeStarted && audioBridge.getState() === 'on') {
        scheduleDistantThunder();
      }

      // V4 Sky Lanterns (holds active 60fps during 14s grand release, returns to 30fps idle after)
      const lanternsWavePre = skyLanterns?.isWaveActive() ?? false;
      skyLanterns?.update(lanternsWavePre ? frame.dt : animDt, animElapsed);
      const lanternsActive = skyLanterns?.isWaveActive() ?? false;
      if (lanternsActive) {
        engine.markActive();
      }

      const seasonMorphing = Math.abs(state.season - state.targetSeason) > 0.001;
      const curCutP = trafficAndCutaway?.getCutawayProgress() ?? 0;
      const cutawayMoving = Math.abs(curCutP - (state.cutaway ? 1 : 0)) > 0.001;
      const fwActive = codexSystem?.isFireworksActive() ?? false;
      if (state.fireworksActive && !fwActive) {
        store.setFireworksActive(false);
      }

      const nextBusy =
        cameraRig.isFlying() ||
        tourRunning ||
        seasonMorphing ||
        cutawayMoving ||
        blueprintMoving ||
        rainWetMoving ||
        fwActive ||
        lanternsActive ||
        nowMs < mechanicBusyUntil;
      if (nextBusy !== lastBusy) {
        lastBusy = nextBusy;
        engine.setBusy(nextBusy);
      }

      cameraRig.update(frame.dt, frame.elapsed, frame.isIdle);

      const camPos = engine.camera.position;
      const wfDist = Math.hypot(
        camPos.x - WATERFALL_ANCHOR[0],
        camPos.y - WATERFALL_ANCHOR[1],
        camPos.z - WATERFALL_ANCHOR[2],
      );
      const camY = camPos.y;
      const spatialChanged =
        !Number.isFinite(lastSpatialDist) ||
        Math.abs(wfDist - lastSpatialDist) > SPATIAL_AUDIO_DELTA_EPS ||
        Math.abs(camY - lastSpatialY) > SPATIAL_AUDIO_DELTA_EPS;
      if (spatialChanged && nowMs - lastSpatialSentAt >= SPATIAL_AUDIO_INTERVAL_MS) {
        lastSpatialSentAt = nowMs;
        lastSpatialDist = wfDist;
        lastSpatialY = camY;
        audioBridge.updateSpatial(wfDist, camY);
      }

      poiRaycast.updateHover();
      syncSceneFromState(state);
      particles?.update(animDt, frame.elapsed, state.focusedLandmark);
      landmarkAnimator?.update(animDt, animElapsed, state.timePhase, tideOffset);

      const prevCutP = lastCutawayProgress;
      const trafficDt = state.reducedMotion ? (cutawayMoving ? frame.dt : 0) : frame.dt;
      trafficAndCutaway?.update(trafficDt, animElapsed, landmarkAnimator?.isSignalGreen());
      const nextCutP = trafficAndCutaway?.getCutawayProgress() ?? 0;
      if (Math.abs(nextCutP - prevCutP) > 1e-4) {
        lastCutawayProgress = nextCutP;
        cutawayShadowPending = true;
        if (nowMs - lastCutawayShadowAt >= 66) {
          lastCutawayShadowAt = nowMs;
          engine.markShadowDirty();
        }
      } else if (cutawayShadowPending) {
        cutawayShadowPending = false;
        engine.markShadowDirty();
      }

      ecology?.update(
        animDt,
        animElapsed,
        state.timePhase,
        effectiveWeatherScratch,
        state.season,
        tideOffset,
      );
      liveScreens?.update(frame.dt, frame.elapsed, state, frame.isIdle);
      codexSystem?.update(
        fwActive ? frame.dt : animDt,
        animElapsed,
        discoveredSet,
        state.activeCodexId ?? null,
        nextCutP,
      );
      v3Vfx?.update(animDt, animElapsed, nextCutP);
      qualityGovernor.sample(frame.frameMs, frame.isIdle);
    });
  }

  window.addEventListener('pagehide', (ev) => {
    if (ev.persisted) return;
    if (thunderTimer !== null) {
      window.clearTimeout(thunderTimer);
      thunderTimer = null;
    }
    v3Vfx?.dispose();
    v3Vfx = null;
    skyLanterns?.dispose();
    skyLanterns = null;
  });

  void initWorld().catch(() => {
    hud.hidePreloader();
    store.setReady(true);
  });
}

bootstrap();
