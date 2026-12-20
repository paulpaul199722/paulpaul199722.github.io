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
import { createWeatherSync } from './scene/weatherSync';
import { loadIslandWorld } from './scene/worldLoader';
import {
  createSharedEnvUniforms,
  updateDiurnalUniforms,
  updateSeasonUniforms,
} from './shaders/envUniforms';
import { patchIslandMaterials } from './shaders/seasonMaterial';
import { createSkyDome } from './shaders/skyDome';
import { createOceanWater } from './shaders/waterShader';
import { createWorldStore, type CodexDiscoveryResult } from './state/worldStore';
import type {
  CodexPropSpec,
  LandmarkId,
  LangCode,
  LoadedIslandWorld,
  QualityTier,
  SeasonIndex,
  VinylMood,
  WeatherSnapshot,
  WorldContract,
  WorldState,
} from './types/world';
import type { CodexDrawerController } from './ui/codexDrawer';
import { mountIslandHud } from './ui/hud';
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
const TOTAL_CODEX = CONTRACT.codexProps?.length ?? 16;

const CODEX_PROP_MAP = new Map<string, CodexPropSpec>();
for (const prop of CONTRACT.codexProps ?? []) {
  CODEX_PROP_MAP.set(prop.id, prop);
}

const VALID_SFX = new Set<string>([
  'tap', 'rail', 'fly', 'dismiss', 'mechanic', 'bell', 'omikuji',
  'correct', 'wrong', 'shutter', 'glass_chime', 'chime', 'page', 'chime_done',
]);

function toMicroSfx(sfx: string): MicroSfxKind {
  return (VALID_SFX.has(sfx) ? sfx : 'tap') as MicroSfxKind;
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
  const lighting = createIslandLighting(engine.scene, resolvedBootTier);
  const skyDome = createSkyDome(envUniforms);
  engine.scene.add(skyDome);

  const qualityGovernor = createQualityGovernor(
    resolvedBootTier === 'ultra' ? ULTRA_DPR_CAP : ECO_DPR_CAP,
    (nextDpr) => {
      engine.setDpr(nextDpr);
    },
  );

  let loadedWorld: LoadedIslandWorld | null = null;
  let particles: ParticleSystemController | null = null;
  let landmarkAnimator: LandmarkAnimator | null = null;
  let ecology: EcologyController | null = null;
  let trafficAndCutaway: TrafficAndCutawayController | null = null;
  let liveScreens: LiveScreensController | null = null;
  let codexSystem: CodexSystemController | null = null;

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
  const effectiveWeatherScratch = { rain: 0, mist: 0.08, wind: 0.25 };

  let isCanvasDragging = false;
  let mechanicBusyUntil = 0;
  let lastBusy = false;
  let lastCutawayProgress = 0;
  let lastCutawayShadowAt = -Infinity;
  let cutawayShadowPending = false;
  let lastTourCancelByEscAt = -Infinity;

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

    if (
      force ||
      Math.abs(state.timePhase - lastDiurnalPhase) > 1e-5 ||
      state.quality !== lastDiurnalTier ||
      Math.abs(mist - lastMistVal) > 1e-4
    ) {
      updateDiurnalUniforms(envUniforms, state.timePhase, isEco);
      lighting.update(state.timePhase, mist, state.quality, engine.markShadowDirty);
      lastDiurnalPhase = state.timePhase;
      lastDiurnalTier = state.quality;
      lastMistVal = mist;
    }

    if (
      force ||
      Math.abs(state.season - lastSeasonVal) > 1e-5 ||
      Math.abs(rain - lastRainVal) > 1e-4 ||
      Math.abs(wind - lastWindVal) > 1e-4
    ) {
      updateSeasonUniforms(envUniforms, state.season, rain, wind);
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
      const result = await capturePostcard({
        renderer: engine.renderer,
        renderFrame: () => engine.renderOnce(0),
        state,
        discoveredCount: state.discoveredIds?.length ?? 0,
        totalCodex: TOTAL_CODEX,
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
    if (codexDrawer?.isOpen()) {
      codexDrawer.close();
      audioBridge.playSfx('dismiss');
      return;
    }
    const toolsEl = document.getElementById('hud-tools-popover');
    if (toolsEl?.classList.contains('is-open')) {
      hud.closeToolsPopover();
      audioBridge.playSfx('dismiss');
      return;
    }
    const st = store.getState();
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
      audioBridge.playSfx('tap');
      setCutawayState(!store.getState().cutaway);
    },
    onToggleCinemaTour() {
      audioBridge.playSfx('tap');
      setCinemaTourState(!store.getState().cinemaTour);
    },
    onCapturePostcard() {
      void runCapturePostcard();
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
    },
  );

  cinemaTour.attachCancelListeners(
    () => {
      if (store.getState().cinemaTour) {
        store.setCinemaTour(false);
      }
    },
    (ev) => {
      if (ev.type === 'keydown' && (ev as KeyboardEvent).key === 'Escape') {
        const st = store.getState();
        const toolsOpen =
          document.getElementById('hud-tools-popover')?.classList.contains('is-open') ?? false;
        if (codexDrawer?.isOpen() || toolsOpen || st.activeCodexId !== null) {
          return true;
        }
        lastTourCancelByEscAt = performance.now();
        return false;
      }
      const target = ev.target instanceof Element ? ev.target : null;
      return Boolean(target && target.closest('#cinema-tour-banner'));
    },
  );

  function syncCinemaTourFromState(next: WorldState): void {
    const wantTour = Boolean(next.cinemaTour);
    if (wantTour && !cinemaTour.isActive()) {
      hud.closeToolsPopover();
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
    if (next.musicMood !== prev.musicMood) {
      microHost?.setMusicMood(next.musicMood ?? null);
    }
    if (next.lang !== prev.lang) {
      microHost?.setLang(next.lang);
    }
    hud.sync(next);
    codexDrawer?.update(next);
    syncAudioFromState(next);
    syncSceneFromState(next);
  });

  // Initial HUD, audio & uniform sync before first frame
  const initialState = store.getState();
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

    landmarkAnimator = createLandmarkAnimator(CONTRACT, world);
    ecology = createEcologySystem(engine.scene, world, isEco);
    trafficAndCutaway = createTrafficAndCutaway(world, CONTRACT);
    liveScreens = createLiveScreens(engine.scene, world);
    // Attach Codex rings + fireworks BEFORE prewarm() so all V2 shaders compile at boot (delta_progs == 0)
    codexSystem = createCodexSystem(engine.scene, world, CONTRACT, isEco);

    // Apply initial ?station= and ?cutaway= framing behind preloader before shader pre-warm
    const bootState = store.getState();
    trafficAndCutaway.setCutaway(Boolean(bootState.cutaway));
    if (bootState.cutaway) {
      for (let i = 0; i < 20; i += 1) {
        trafficAndCutaway.update(0.05, 0, true);
      }
      lastCutawayProgress = trafficAndCutaway.getCutawayProgress();
    }
    if (bootState.station > 0) {
      cameraRig.flyToStation(bootState.station, 'focus', true);
    }
    syncSceneFromState(bootState, true);
    fillEffectiveWeather(bootState, effectiveWeatherScratch);
    particles.update(0.016, 0, bootState.focusedLandmark);
    landmarkAnimator.update(0.016, 0, bootState.timePhase);
    trafficAndCutaway.update(0.016, 0, landmarkAnimator.isSignalGreen());
    ecology.update(0.016, 0, bootState.timePhase, effectiveWeatherScratch, bootState.season);
    liveScreens.update(0.016, 0, bootState, false);
    codexSystem.update(
      0.016,
      0,
      discoveredSet,
      bootState.activeCodexId ?? null,
      trafficAndCutaway.getCutawayProgress(),
    );

    hud.setPreloaderProgress(94);
    await engine.prewarm(engine.scene, engine.camera);
    // Warmup frame before dismissing preloader
    engine.renderOnce(0);

    hud.hidePreloader();
    store.setReady(true);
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

      const nowMs = performance.now();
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
        fwActive ||
        nowMs < mechanicBusyUntil;
      if (nextBusy !== lastBusy) {
        lastBusy = nextBusy;
        engine.setBusy(nextBusy);
      }

      cameraRig.update(frame.dt, frame.elapsed, frame.isIdle);
      poiRaycast.updateHover();
      syncSceneFromState(state);
      particles?.update(animDt, frame.elapsed, state.focusedLandmark);
      landmarkAnimator?.update(animDt, animElapsed, state.timePhase);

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

      fillEffectiveWeather(state, effectiveWeatherScratch);
      ecology?.update(animDt, animElapsed, state.timePhase, effectiveWeatherScratch, state.season);
      liveScreens?.update(frame.dt, frame.elapsed, state, frame.isIdle);
      codexSystem?.update(
        fwActive ? frame.dt : animDt,
        animElapsed,
        discoveredSet,
        state.activeCodexId ?? null,
        nextCutP,
      );
      qualityGovernor.sample(frame.frameMs, frame.isIdle);
    });
  }

  void initWorld().catch(() => {
    hud.hidePreloader();
    store.setReady(true);
  });
}

bootstrap();
