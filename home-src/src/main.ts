import './styles/tokens.css';
import './styles/hud.css';
import * as THREE from 'three';
import worldContractJson from '../world_contract.json';
import { createAudioBridge } from './audio/audioBridge';
import { createCameraRig } from './controls/cameraRig';
import { createPoiRaycast } from './controls/poiRaycast';
import { createStoryRail } from './controls/storyRail';
import {
  createIslandEngine,
  detectDefaultQualityTier,
  type EngineTelemetry,
} from './scene/engine';
import { createLandmarkAnimator, type LandmarkAnimator } from './scene/landmarkAnim';
import { createIslandLighting } from './scene/lighting';
import { createParticleSystem, type ParticleSystemController } from './scene/particles';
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
import { createWorldStore } from './state/worldStore';
import type {
  LandmarkId,
  LangCode,
  LoadedIslandWorld,
  QualityTier,
  SeasonIndex,
  WeatherSnapshot,
  WorldContract,
  WorldState,
} from './types/world';
import { mountIslandHud } from './ui/hud';

export interface ChillParkDebugTelemetry extends EngineTelemetry {
  emaMs: number;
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
  let isCanvasDragging = false;
  let mechanicBusyUntil = 0;
  let lastBusy = false;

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
    audioBridge.playSfx('mechanic');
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
    if (s.focusedLandmark === null && s.station === 0 && s.mode === 'overview') return;
    engine.markActive();
    audioBridge.playSfx('dismiss');
    store.focusLandmark(null);
    cameraRig.returnFromFocus(immediate);
    if (cameraRig.isFlying()) store.setMode('flying');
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
  });

  createStoryRail(
    hud.railElement,
    () => store.getState().station,
    (station) => {
      audioBridge.playSfx(station === 0 ? 'dismiss' : 'rail');
      selectStation(station, false);
    },
    () => closeFocus(false),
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
  );

  // Zero-thrash reactive sync: DOM & audio update ONLY when store state actually changes
  store.subscribe((next) => {
    hud.sync(next);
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

  // Expose deterministic read-only & QA control handle for Wave 4 Playwright verification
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
  };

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

    // Apply initial ?station= framing behind preloader before shader pre-warm
    const bootState = store.getState();
    if (bootState.station > 0) {
      cameraRig.flyToStation(bootState.station, 'focus', true);
    }
    syncSceneFromState(store.getState(), true);
    particles.update(0.016, 0, store.getState().focusedLandmark);
    landmarkAnimator.update(0.016, 0, store.getState().timePhase);

    hud.setPreloaderProgress(94);
    await engine.prewarm(engine.scene, engine.camera);
    // Warmup frame before dismissing preloader
    engine.renderOnce(0);

    hud.hidePreloader();
    store.setReady(true);
    weatherSync.start();

    engine.start((frame) => {
      store.stepSeasonContinuous(frame.dt);
      const state = store.getState();

      if (!state.reducedMotion) {
        envUniforms.uTime.value = frame.elapsed;
      }

      const seasonMorphing = Math.abs(state.season - state.targetSeason) > 0.001;
      const nextBusy =
        cameraRig.isFlying() || seasonMorphing || performance.now() < mechanicBusyUntil;
      if (nextBusy !== lastBusy) {
        lastBusy = nextBusy;
        engine.setBusy(nextBusy);
      }

      cameraRig.update(frame.dt, frame.elapsed, frame.isIdle);
      poiRaycast.updateHover();
      syncSceneFromState(state);
      particles?.update(state.reducedMotion ? 0 : frame.dt, frame.elapsed, state.focusedLandmark);
      landmarkAnimator?.update(
        state.reducedMotion ? 0 : frame.dt,
        state.reducedMotion ? 0 : frame.elapsed,
        state.timePhase,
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
