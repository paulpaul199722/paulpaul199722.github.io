import './styles/tokens.css';
import './styles/hud.css';

import * as THREE from 'three';
import type { AreaId } from './scene/cabinContract';
import { loadCabinAssets, type LoadedCabin } from './scene/cabinLoader';
import {
  loadJapanSanctuary,
  type JapanWorldFrameParams,
  type LoadedJapanWorld,
} from './scene/japanWorld';
import {
  createLightingRig,
  type LightingFrameParams,
  type LightingRig,
} from './scene/lighting';
import {
  createPostPipeline,
  type PostPipeline,
} from './scene/postprocessing';
import {
  applySeasonMaterials,
  type SeasonMaterialsController,
  type SeasonMaterialsUpdateParams,
} from './shaders/seasonMaterials';
import {
  createSeasonParticles,
  type ParticleFrameParams,
  type SeasonParticlesController,
} from './scene/particles';
import {
  createCabinStore,
  type CabinStore,
  type CinemaChapterId,
  type QualityMode,
} from './state/cabinStore';
import { startWeatherSync } from './state/weatherSync';
import {
  createCinemaFlightNavigation,
  type CinemaNavigationController,
} from './controls/navigation';
import { createCinemaHud, type CinemaHud } from './ui/hud';
import { t } from './i18n/strings';
import {
  createRuntimeLifecycle,
  showWebGLFallback,
  type PerfTier,
  type RuntimeLifecycle,
} from './runtime/lifecycle';

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

export interface CabinAppHandle {
  readonly store: CabinStore;
  readonly navigation: CinemaNavigationController;
  readonly lightingRig: LightingRig;
  readonly postPipeline: PostPipeline;
  readonly seasonMaterials: SeasonMaterialsController;
  readonly particles: SeasonParticlesController;
  readonly hud: CinemaHud;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly lifecycle: RuntimeLifecycle;
  readonly cabin: LoadedCabin;
  readonly loadedCabin: LoadedCabin;
  readonly japanWorld: LoadedJapanWorld | null;
  readonly whenJapanReady?: Promise<LoadedJapanWorld | null>;
  getPerfTier(): PerfTier;
  getQualityMode(): QualityMode;
  setQualityMode(mode: QualityMode): void;
  getAssetVariant(): 'mobile' | 'desktop';
  getActivePointLightCount(): number;
  isIdleThrottled(): boolean;
  getTargetFps(): 30 | 60;
  dispose(): void;
}

declare global {
  interface Window {
    __cabinApp?: CabinAppHandle;
  }
}

const EMPTY_CRANES: readonly number[] = [];
const ORIGIN_POS: readonly [number, number, number] = [0, 0, 0];
const JAPAN_DETAIL_CLOSE_DIST = 18;

const CHAPTER_BY_DIGIT_AREA: Readonly<Record<AreaId, CinemaChapterId>> = {
  living: 'panorama',
  study: 'torii_vending',
  loft: 'tea_zen',
  wellness: 'inari_shrine',
  deck: 'onsen_bamboo',
};

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/** Zero-allocation spring weight matching cabinStore.computeSeasonWeights().spring. */
function computeSpringWeight(seasonValue: number): number {
  const s = Number.isFinite(seasonValue) ? ((seasonValue % 4) + 4) % 4 : 2;
  const raw = (((0 - s) % 4) + 4) % 4;
  const delta = raw > 2 ? raw - 4 : raw;
  const w = 1 - Math.abs(delta);
  return w > 0 ? w : 0;
}

function isNoSyncQuery(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('nosync') === '1';
  } catch {
    return false;
  }
}

function createWebGL2Renderer(
  canvas: HTMLCanvasElement,
  enableNativeAntialias: boolean,
): THREE.WebGLRenderer {
  if (typeof WebGL2RenderingContext === 'undefined') {
    throw new Error('WebGL2RenderingContext is unavailable');
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: enableNativeAntialias,
    powerPreference: 'high-performance',
    alpha: false,
    stencil: false,
    depth: true,
  });

  if (!renderer.capabilities.isWebGL2) {
    renderer.dispose();
    throw new Error('WebGL2 context could not be created');
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  return renderer;
}

let activeDispose: (() => void) | null = null;
let bootStarted = false;

export async function initCabinEntry(): Promise<CabinAppHandle | null> {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return null;
  }
  if (bootStarted) {
    return window.__cabinApp ?? null;
  }
  bootStarted = true;

  const canvas = document.getElementById('cabin-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    showWebGLFallback();
    return null;
  }
  canvas.setAttribute('data-cabin-boot', 'loading');

  // 1. Store, optional passive HK weather sync (skipped on ?nosync=1) & adaptive runtime lifecycle
  const store = createCabinStore();
  const stopWeatherSync = isNoSyncQuery() ? () => {} : startWeatherSync(store);

  let navigation: CinemaNavigationController | null = null;
  let lightingRig: LightingRig | null = null;
  let seasonMaterials: SeasonMaterialsController | null = null;
  let postPipeline: PostPipeline | null = null;
  let lifecycleRef: RuntimeLifecycle | null = null;
  let disposed = false;

  let viewportWidth = Math.max(
    1,
    Math.round(canvas.clientWidth || window.innerWidth || 1280),
  );
  let viewportHeight = Math.max(
    1,
    Math.round(canvas.clientHeight || window.innerHeight || 720),
  );

  let lastCamPosX = Number.NaN;
  let lastCamPosY = 0;
  let lastCamPosZ = 0;
  let lastCamQuatX = 0;
  let lastCamQuatY = 0;
  let lastCamQuatZ = 0;
  let lastCamQuatW = 1;
  let lastFrameCamMoved = false;

  let applyQualityMode = (_mode: QualityMode): void => {};

  const notifySeasonMaterialsPerfTier = (_tier: PerfTier, isMobile: boolean): void => {
    if (!seasonMaterials) return;
    seasonMaterials.setQualityMode(store.getState().qualityMode, isMobile);
  };

  const handleToggleAutoFly = (): void => {
    lifecycleRef?.notifyActivity();
    const next = !store.getState().autoFly;
    if (navigation) {
      navigation.setAutoFly(next);
    } else {
      store.setAutoFly(next);
    }
  };

  const handleSelectChapter = (chapter: CinemaChapterId): void => {
    lifecycleRef?.notifyActivity();
    if (navigation) {
      navigation.flyToChapter(chapter);
    } else {
      store.setActiveChapter(chapter);
    }
  };

  const handleEscape = (): void => {
    lifecycleRef?.notifyActivity();
    if (store.getState().uiHidden) {
      store.setUiHidden(false);
    }
  };

  const lifecycle = createRuntimeLifecycle({
    store,
    canvas,
    autoStart: false,
    onFocusArea: (areaId) => {
      handleSelectChapter(CHAPTER_BY_DIGIT_AREA[areaId]);
    },
    onSetViewMode: () => {
      // Pure cinema showcase stays locked to closed-roof aerial viewing
    },
    onToggleAudio: () => {
      // Pure visual gallery: zero audio triggers
    },
    onEscapeInspect: handleEscape,
    onToggleCinemaTour: handleToggleAutoFly,
    onPerfTierChange: notifySeasonMaterialsPerfTier,
    onQualityModeChange: (mode) => {
      applyQualityMode(mode);
    },
    shouldStayAwake: () => {
      const state = store.getState();
      const activeMoving = Boolean(navigation?.isActivelyMoving());
      const navTransitioning = Boolean(navigation?.isTransitioning());
      const targetDay = state.timeOfDay === 'day' ? 1 : 0;
      const envTransitioning =
        Math.abs(state.seasonValue - state.targetSeasonValue) > 0.005 ||
        Math.abs(state.dayFactor - targetDay) > 0.005;
      return Boolean(
        activeMoving || navTransitioning || lastFrameCamMoved || envTransitioning,
      );
    },
    onContextRestored: () => {
      applyQualityMode(lifecycle.getQualityMode());
    },
  });
  lifecycleRef = lifecycle;

  // 2. Boot WebGL2 renderer with accessible fallback
  let renderer: THREE.WebGLRenderer;
  try {
    // Native hardware MSAA on single-pass Mobile Eco eliminates sub-pixel plank/chimney aliasing
    // at near-zero TBDR tile cost while Desktop Ultra uses EffectComposer MSAA.
    renderer = createWebGL2Renderer(canvas, store.getState().qualityMode === 'eco');
  } catch {
    stopWeatherSync();
    lifecycle.dispose();
    canvas.setAttribute('data-cabin-boot', 'fallback');
    lifecycle.showWebGLFallback(t('fallback.webglUnavailable', store.getState().lang));
    return null;
  }

  viewportWidth = Math.max(
    1,
    Math.round(canvas.clientWidth || window.innerWidth || 1280),
  );
  viewportHeight = Math.max(
    1,
    Math.round(canvas.clientHeight || window.innerHeight || 720),
  );

  renderer.setPixelRatio(lifecycle.getCurrentDpr());
  renderer.setSize(viewportWidth, viewportHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    38,
    viewportWidth / viewportHeight,
    0.1,
    180,
  );

  const initialQualityMode = store.getState().qualityMode;
  const initialIsMobile = lifecycle.isMobileViewport();

  // 3. 2-Stage Instant Boot: fire cabin & Japan fetches simultaneously at t=0,
  //    but only await cabinPromise for Stage 1 first-frame reveal.
  lifecycle.setPreloaderProgress(
    0.12,
    t('preloader.loadingModel', store.getState().lang),
  );

  let loadedCabin: LoadedCabin;
  let japanWorld: LoadedJapanWorld | null = null;

  const cabinPromise = loadCabinAssets(
    import.meta.env.BASE_URL,
    (ratio) => {
      lifecycle.setPreloaderProgress(0.12 + clamp01(ratio) * 0.68);
    },
    { isMobile: initialIsMobile, qualityMode: initialQualityMode },
  );
  const japanPromise: Promise<LoadedJapanWorld | null> = loadJapanSanctuary(
    import.meta.env.BASE_URL,
    {
      isMobile: initialIsMobile,
      qualityMode: initialQualityMode,
    },
  ).catch(() => null);

  const disposeUnmountedJapan = (): void => {
    void japanPromise.then((res) => {
      if (res && res !== japanWorld) {
        res.dispose();
      }
    });
  };

  try {
    loadedCabin = await cabinPromise;
  } catch {
    disposed = true;
    disposeUnmountedJapan();
    stopWeatherSync();
    lifecycle.dispose();
    renderer.dispose();
    canvas.setAttribute('data-cabin-boot', 'fallback');
    lifecycle.showWebGLFallback(t('fallback.webglUnavailable', store.getState().lang));
    return null;
  }

  lifecycle.setPreloaderProgress(
    0.84,
    t('preloader.compilingShaders', store.getState().lang),
  );

  // 4. Assemble passive visual masterpieces, natural flying camera & whisper-quiet dock
  let particles: SeasonParticlesController | null = null;
  let hud: CinemaHud | null = null;

  const onControlsDragStart = (): void => {
    document.body?.classList.add('is-dragging');
    lifecycle.notifyActivity();
  };

  const onControlsDragEnd = (): void => {
    document.body?.classList.remove('is-dragging');
  };

  try {
    // Keep Nordic cabin architectural roof permanently closed during aerial cinema flight
    loadedCabin.groups.Roof_Detachable.visible = true;
    loadedCabin.syncBlindSlats();

    scene.add(loadedCabin.root);

    lightingRig = createLightingRig(scene, renderer, loadedCabin, {
      isMobile: initialIsMobile,
      qualityMode: initialQualityMode,
      singlePass: initialQualityMode === 'eco',
    });

    seasonMaterials = applySeasonMaterials(
      loadedCabin.root,
      loadedCabin.lightmapTexture,
      {
        isMobile: initialIsMobile,
        perfTier: lifecycle.getPerfTier(),
        qualityMode: initialQualityMode,
      },
    );

    particles = createSeasonParticles({
      terraceTubWater: loadedCabin.propAnimNodes.terraceTubWater,
    });
    scene.add(particles.group);

    postPipeline = createPostPipeline(renderer, scene, camera, {
      isMobile: initialIsMobile,
      initialTier: lifecycle.getPerfTier(),
      singlePass: initialQualityMode === 'eco',
    });
    notifySeasonMaterialsPerfTier(lifecycle.getPerfTier(), initialIsMobile);

    lifecycle.attachRenderTargets({
      canvas,
      renderer,
      postPipeline,
      lightingRig,
      onResize: (width, height) => {
        viewportWidth = Math.max(1, width);
        viewportHeight = Math.max(1, height);
        if (navigation) {
          navigation.resize(viewportWidth, viewportHeight);
        } else {
          camera.aspect = viewportWidth / viewportHeight;
          camera.updateProjectionMatrix();
        }
      },
    });

    navigation = createCinemaFlightNavigation({
      camera,
      domElement: canvas,
      store,
      onUserInteraction: () => {
        lifecycle.notifyActivity();
      },
    });
    navigation.resize(viewportWidth, viewportHeight);
    navigation.controls.addEventListener('start', onControlsDragStart);
    navigation.controls.addEventListener('end', onControlsDragEnd);

    hud = createCinemaHud(store, {
      onToggleAutoFly: handleToggleAutoFly,
      onSelectChapter: handleSelectChapter,
      onSelectSeason: (season) => {
        lifecycle.notifyActivity();
        store.setSeason(season);
      },
      onToggleTimeOfDay: () => {
        lifecycle.notifyActivity();
        const cur = store.getState().timeOfDay;
        store.setTimeOfDay(cur === 'day' ? 'night' : 'day');
      },
      onToggleQualityMode: () => {
        lifecycle.notifyActivity();
        const nextMode: QualityMode =
          store.getState().qualityMode === 'ultra' ? 'eco' : 'ultra';
        lifecycle.setQualityMode(nextMode);
      },
      onToggleUiHidden: (nextHidden) => {
        lifecycle.notifyActivity();
        store.setUiHidden(nextHidden);
      },
    });
  } catch {
    disposed = true;
    disposeUnmountedJapan();
    stopWeatherSync();
    hud?.dispose();
    if (navigation) {
      navigation.controls.removeEventListener('start', onControlsDragStart);
      navigation.controls.removeEventListener('end', onControlsDragEnd);
      navigation.dispose();
    }
    particles?.dispose();
    seasonMaterials?.dispose();
    lightingRig?.dispose();
    postPipeline?.dispose();
    loadedCabin.dispose();
    lifecycle.dispose();
    renderer.dispose();
    document.body?.classList.remove('is-dragging');
    canvas.setAttribute('data-cabin-boot', 'fallback');
    lifecycle.showWebGLFallback(t('fallback.webglUnavailable', store.getState().lang));
    return null;
  }

  const activeLightingRig = lightingRig;
  const activeSeasonMaterials = seasonMaterials;
  const activeParticles = particles;
  const activePostPipeline = postPipeline;
  const activeNavigation = navigation;
  const activeHud = hud;

  // Smoothly damped passive shader scalars (zero pop on frame 0)
  const initialState = store.getState();
  const initialSinglePass = initialState.qualityMode === 'eco';
  const initialReducedQuality =
    initialIsMobile || initialSinglePass || lifecycle.getPerfTier() !== 'high';
  let hasInitializedShaderScalars = false;
  let smoothedInteriorWarmth = 1;
  let smoothedGardenGlow = 1;
  let smoothedStringLightsGlow = initialState.stringLightsOn ? 1 : 0;
  let smoothedBlindsOpen = initialState.loftBlindsOpen;
  let smoothedRainIntensity = 0;
  let hasRevealedFirstFrame = false;
  let latestElapsedSeconds = 0;

  // Pre-allocated mutable frame parameter objects (ZERO heap allocations per rAF frame)
  const lightingFrame: Mutable<LightingFrameParams> = {
    time: 0,
    seasonValue: initialState.seasonValue,
    dayFactor: initialState.dayFactor,
    fireplaceOn: initialState.fireplaceOn,
    hearthIntensity: initialState.hearthIntensity,
    mainLightDimmer: initialState.mainLightDimmer,
    deskLampOn: initialState.deskLampOn,
    bedsideLampOn: initialState.bedsideLampOn,
    gardenLightsOn: initialState.gardenLightsOn,
    blindsOpen: initialState.loftBlindsOpen,
    cutawayFactor: 0,
    isMobile: initialReducedQuality,
    qualityMode: initialState.qualityMode,
    singlePass: initialSinglePass,
    hearthStage: initialState.hearthStage,
    atriumPendantOn: initialState.atriumPendantOn,
    espressoBrewing: false,
    espressoCupReady: false,
    terraceTubOn: initialState.terraceTubOn,
    wellnessMirrorMode: initialState.wellnessMirrorMode,
    stringLightsOn: initialState.stringLightsOn,
    vinylPlaying: false,
    pillTakenToday: false,
    weatherCode: initialState.weather.weatherCode,
    viewMode: 'isometric',
    cameraDistance: 32,
    frontDoorOpen: false,
    patioDoorOpen: false,
    reducedMotion: initialState.reducedMotion,
  };

  const seasonFrame: Mutable<SeasonMaterialsUpdateParams> = {
    time: 0,
    seasonValue: initialState.seasonValue,
    dayFactor: initialState.dayFactor,
    interiorWarmth: smoothedInteriorWarmth,
    fireplaceGlow: 0,
    gardenGlow: smoothedGardenGlow,
    blindsOpen: smoothedBlindsOpen,
    windStrength: initialState.reducedMotion ? 0.18 : 1.0,
    rainIntensity: smoothedRainIntensity,
    cutawayFactor: 0,
    stringLightsGlow: smoothedStringLightsGlow,
    qualityMode: initialState.qualityMode,
    singleLightBoost: initialSinglePass ? 0.24 : 0.0,
  };

  const particlesFrame: Mutable<ParticleFrameParams> = {
    time: 0,
    dt: 0,
    seasonValue: initialState.seasonValue,
    dayFactor: initialState.dayFactor,
    fireplaceOn: initialState.fireplaceOn,
    hearthIntensity: initialState.hearthIntensity,
    chimneySmokeIntensity: initialState.chimneySmokeIntensity,
    reducedMotion: initialState.reducedMotion,
    hearthStage: initialState.hearthStage,
    terraceTubOn: initialState.terraceTubOn,
    espressoBrewing: false,
    espressoSteamLevel: 0,
    cutawayFactor: 0,
    isInterior: false,
    isMobile: initialReducedQuality,
    cameraDistance: 32,
  };

  const japanWorldFrame: Mutable<JapanWorldFrameParams> = {
    time: 0,
    dt: 0,
    seasonValue: initialState.seasonValue,
    dayFactor: initialState.dayFactor,
    lanternsLit: true,
    onsenSteaming: true,
    matsuriFestival: false,
    collectedCranes: EMPTY_CRANES,
    playerPos: ORIGIN_POS,
    viewMode: 'isometric',
    isMobile: initialReducedQuality,
    singlePass: initialSinglePass,
    reducedMotion: initialState.reducedMotion,
    skyMistColor: null,
  };

  applyQualityMode = (mode: QualityMode): void => {
    if (disposed) return;
    const isMobile = lifecycle.isMobileViewport();
    const singlePass = mode === 'eco';
    const activeTier = lifecycle.getPerfTier();

    activePostPipeline.setSinglePass(singlePass);
    if (!singlePass) {
      activePostPipeline.setBypass(false);
      activePostPipeline.setPerfTier(activeTier, isMobile);
      activePostPipeline.resize(viewportWidth, viewportHeight);
    }

    activeLightingRig.setRenderMode({
      qualityMode: mode,
      isMobile,
      singlePass,
    });

    activeSeasonMaterials.setQualityMode(mode, isMobile);

    const reducedQuality = isMobile || singlePass || activeTier !== 'high';
    lightingFrame.isMobile = reducedQuality;
    lightingFrame.qualityMode = mode;
    lightingFrame.singlePass = singlePass;
    seasonFrame.qualityMode = mode;
    particlesFrame.isMobile = reducedQuality;
    japanWorldFrame.isMobile = reducedQuality;
    japanWorldFrame.singlePass = singlePass;
  };

  const syncSceneSystems = (
    dt: number,
    elapsed: number,
    originDistance: number,
    orbitDistance: number,
  ): void => {
    const state = store.getState();
    const isMobile = lifecycle.isMobileViewport();
    const qualityMode = state.qualityMode;
    const singlePass = qualityMode === 'eco';
    const isReducedQuality =
      isMobile || singlePass || lifecycle.getPerfTier() !== 'high';
    const springWeight = computeSpringWeight(state.seasonValue);

    const targetInteriorWarmth = clamp01(
      state.mainLightDimmer * 0.72 +
        (state.atriumPendantOn ? 0.16 : 0) +
        (state.deskLampOn ? 0.10 : 0) +
        (state.bedsideLampOn ? 0.12 : 0) +
        (state.wellnessMirrorMode > 0 ? 0.05 : 0),
    );
    const targetGardenGlow = clamp01(
      (state.gardenLightsOn ? 0.78 : 0) + (state.stringLightsOn ? 0.22 : 0),
    );
    const targetStringLightsGlow = state.stringLightsOn ? 1 : 0;
    const targetBlindsOpen = clamp01(state.loftBlindsOpen);

    let targetRainIntensity = springWeight * 0.45;
    if (state.weather.weatherCode >= 51) {
      targetRainIntensity = Math.max(targetRainIntensity, 0.85);
    }
    targetRainIntensity = clamp01(targetRainIntensity);

    if (!hasInitializedShaderScalars) {
      hasInitializedShaderScalars = true;
      smoothedInteriorWarmth = targetInteriorWarmth;
      smoothedGardenGlow = targetGardenGlow;
      smoothedStringLightsGlow = targetStringLightsGlow;
      smoothedBlindsOpen = targetBlindsOpen;
      smoothedRainIntensity = targetRainIntensity;
    } else if (dt > 0) {
      const rate = state.reducedMotion ? 40 : 10;
      const alpha = 1 - Math.exp(-rate * dt);
      const rainRate = state.reducedMotion ? 40 : 4.5;
      const rainAlpha = 1 - Math.exp(-rainRate * dt);
      smoothedInteriorWarmth +=
        (targetInteriorWarmth - smoothedInteriorWarmth) * alpha;
      smoothedGardenGlow += (targetGardenGlow - smoothedGardenGlow) * alpha;
      smoothedStringLightsGlow +=
        (targetStringLightsGlow - smoothedStringLightsGlow) * alpha;
      smoothedBlindsOpen += (targetBlindsOpen - smoothedBlindsOpen) * alpha;
      smoothedRainIntensity +=
        (targetRainIntensity - smoothedRainIntensity) * rainAlpha;
    }

    const hearthFlicker = state.reducedMotion
      ? 1
      : 1 +
        0.05 * Math.sin(elapsed * 7.3) +
        0.03 * Math.sin(elapsed * 13.7 + 1.1);
    const fireplaceGlow = clamp01(state.hearthIntensity) * hearthFlicker;

    // 1) Lighting rig (key/rim/hemi, 3 Desktop / 1 Mobile PointLight, backdrop & emissives)
    lightingFrame.time = elapsed;
    lightingFrame.seasonValue = state.seasonValue;
    lightingFrame.dayFactor = state.dayFactor;
    lightingFrame.fireplaceOn = state.fireplaceOn;
    lightingFrame.hearthIntensity = state.hearthIntensity;
    lightingFrame.mainLightDimmer = state.mainLightDimmer;
    lightingFrame.deskLampOn = state.deskLampOn;
    lightingFrame.bedsideLampOn = state.bedsideLampOn;
    lightingFrame.gardenLightsOn = state.gardenLightsOn;
    lightingFrame.blindsOpen = state.loftBlindsOpen;
    lightingFrame.cutawayFactor = 0;
    lightingFrame.isMobile = isReducedQuality;
    lightingFrame.qualityMode = qualityMode;
    lightingFrame.singlePass = singlePass;
    lightingFrame.hearthStage = state.hearthStage;
    lightingFrame.atriumPendantOn = state.atriumPendantOn;
    lightingFrame.terraceTubOn = state.terraceTubOn;
    lightingFrame.wellnessMirrorMode = state.wellnessMirrorMode;
    lightingFrame.stringLightsOn = state.stringLightsOn;
    lightingFrame.weatherCode = state.weather.weatherCode;
    lightingFrame.viewMode = 'isometric';
    lightingFrame.cameraDistance = originDistance;
    lightingFrame.reducedMotion = state.reducedMotion;
    activeLightingRig.update(lightingFrame);

    // 2) 4-season Oklab foliage, Cycles RGB lightmap blending, snow & glass shaders
    const activePointLights = activeLightingRig.getActivePointLightCount();
    seasonFrame.time = elapsed;
    seasonFrame.seasonValue = state.seasonValue;
    seasonFrame.dayFactor = state.dayFactor;
    seasonFrame.interiorWarmth = smoothedInteriorWarmth;
    seasonFrame.fireplaceGlow = fireplaceGlow;
    seasonFrame.gardenGlow = smoothedGardenGlow;
    seasonFrame.blindsOpen = smoothedBlindsOpen;
    seasonFrame.windStrength = state.reducedMotion ? 0.18 : 1.0;
    seasonFrame.rainIntensity = smoothedRainIntensity;
    seasonFrame.cutawayFactor = 0;
    seasonFrame.stringLightsGlow = smoothedStringLightsGlow;
    seasonFrame.qualityMode = qualityMode;
    seasonFrame.singleLightBoost =
      singlePass || activePointLights <= 1 ? 0.24 : 0.0;
    activeSeasonMaterials.update(seasonFrame);

    // 3) Seasonal GPU particles, chimney smoke, hearth embers & Hinoki terrace tub steam
    particlesFrame.time = elapsed;
    particlesFrame.dt = dt;
    particlesFrame.seasonValue = state.seasonValue;
    particlesFrame.dayFactor = state.dayFactor;
    particlesFrame.fireplaceOn = state.fireplaceOn;
    particlesFrame.hearthIntensity = state.hearthIntensity;
    particlesFrame.chimneySmokeIntensity = state.chimneySmokeIntensity;
    particlesFrame.reducedMotion = state.reducedMotion;
    particlesFrame.hearthStage = state.hearthStage;
    particlesFrame.terraceTubOn = state.terraceTubOn;
    particlesFrame.cutawayFactor = 0;
    particlesFrame.isInterior = false;
    particlesFrame.isMobile = isReducedQuality;
    particlesFrame.cameraDistance = originDistance;
    activeParticles.update(particlesFrame);

    // 4) Japanese Sanctuary world: Koi swimming, Shishi-odoshi 9s clack, Onsen steam & lanterns.
    //    Use 'cutaway' on close low-altitude flybys (< 18m) so tiny art details (Koi, Shishi-odoshi,
    //    Vending glass, Onsen glow) appear crisply without triggering indoor-cabin LOD culling,
    //    and 'isometric' on wide aerial overview (>= 18m) to save draw calls.
    if (japanWorld) {
      syncJapanWorldUniforms(japanWorld, dt, elapsed, orbitDistance);
    }
  };

  const syncJapanWorldUniforms = (
    targetJapan: LoadedJapanWorld,
    dt: number,
    elapsed: number,
    orbitDistance: number,
  ): void => {
    const state = store.getState();
    const isMobile = lifecycle.isMobileViewport();
    const qualityMode = state.qualityMode;
    const singlePass = qualityMode === 'eco';
    const isReducedQuality =
      isMobile || singlePass || lifecycle.getPerfTier() !== 'high';
    const sceneFog = scene.fog;

    japanWorldFrame.time = elapsed;
    japanWorldFrame.dt = dt;
    japanWorldFrame.seasonValue = state.seasonValue;
    japanWorldFrame.dayFactor = state.dayFactor;
    japanWorldFrame.lanternsLit = true;
    japanWorldFrame.onsenSteaming = true;
    japanWorldFrame.matsuriFestival = false;
    japanWorldFrame.collectedCranes = EMPTY_CRANES;
    japanWorldFrame.playerPos = ORIGIN_POS;
    japanWorldFrame.viewMode =
      orbitDistance < JAPAN_DETAIL_CLOSE_DIST ? 'cutaway' : 'isometric';
    japanWorldFrame.isMobile = isReducedQuality;
    japanWorldFrame.singlePass = singlePass;
    japanWorldFrame.reducedMotion = state.reducedMotion;
    japanWorldFrame.skyMistColor =
      sceneFog instanceof THREE.Fog || sceneFog instanceof THREE.FogExp2
        ? sceneFog.color
        : null;
    targetJapan.update(japanWorldFrame);
  };

  // 5. Pure Cinema Frame Loop (silky 60fps flight, 30fps paused idle, zero per-frame allocations)
  const onFrame = (dt: number, elapsed: number): void => {
    latestElapsedSeconds = elapsed;
    store.stepSimulation(dt);
    activeNavigation.update(dt, elapsed);

    const camMoved =
      !Number.isNaN(lastCamPosX) &&
      (Math.abs(camera.position.x - lastCamPosX) > 1e-4 ||
        Math.abs(camera.position.y - lastCamPosY) > 1e-4 ||
        Math.abs(camera.position.z - lastCamPosZ) > 1e-4 ||
        Math.abs(camera.quaternion.x - lastCamQuatX) > 1e-4 ||
        Math.abs(camera.quaternion.y - lastCamQuatY) > 1e-4 ||
        Math.abs(camera.quaternion.z - lastCamQuatZ) > 1e-4 ||
        Math.abs(camera.quaternion.w - lastCamQuatW) > 1e-4);
    lastCamPosX = camera.position.x;
    lastCamPosY = camera.position.y;
    lastCamPosZ = camera.position.z;
    lastCamQuatX = camera.quaternion.x;
    lastCamQuatY = camera.quaternion.y;
    lastCamQuatZ = camera.quaternion.z;
    lastCamQuatW = camera.quaternion.w;
    lastFrameCamMoved = camMoved;

    const originDistance = Math.hypot(
      camera.position.x,
      camera.position.y,
      camera.position.z,
    );
    const orbitDistance = activeNavigation.getCameraDistance();

    // Far-view Nordic cabin interior micro-prop LOD culling
    loadedCabin.updateLod('isometric', originDistance, null);

    // Subtle passive outdoor anemometer spin
    const anemometer = loadedCabin.propAnimNodes.weatherAnemometer;
    if (anemometer && !store.getState().reducedMotion) {
      anemometer.rotation.y += dt * 1.4;
    }

    syncSceneSystems(dt, elapsed, originDistance, orbitDistance);

    camera.updateMatrixWorld(true);
    activePostPipeline.render(dt);
    activeHud.update();

    if (!hasRevealedFirstFrame) {
      hasRevealedFirstFrame = true;
      lifecycle.setPreloaderProgress(1);
      canvas.setAttribute('data-cabin-boot', 'ready');
      lifecycle.revealCanvas();
    }
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    bootStarted = false;
    activeDispose = null;

    document.body?.classList.remove('is-dragging');
    lifecycle.dispose();
    stopWeatherSync();
    activeHud.dispose();
    activeNavigation.controls.removeEventListener('start', onControlsDragStart);
    activeNavigation.controls.removeEventListener('end', onControlsDragEnd);
    activeNavigation.dispose();
    activeParticles.dispose();
    activeSeasonMaterials.dispose();
    activeLightingRig.dispose();
    activePostPipeline.dispose();
    if (japanWorld) {
      scene.remove(japanWorld.root);
      japanWorld.dispose();
      japanWorld = null;
    }
    loadedCabin.dispose();
    renderer.dispose();

    if (window.__cabinApp?.dispose === dispose) {
      delete window.__cabinApp;
    }
  };

  activeDispose = dispose;

  // Position camera on frame 0 and pre-warm WebGL2 shaders behind the dark preloader
  lifecycle.setPreloaderProgress(
    0.88,
    t('preloader.compilingShaders', store.getState().lang),
  );
  activeNavigation.update(0, 0);
  const bootOriginDist = Math.hypot(
    camera.position.x,
    camera.position.y,
    camera.position.z,
  );
  const bootOrbitDist = activeNavigation.getCameraDistance();
  loadedCabin.updateLod('isometric', bootOriginDist, null);
  syncSceneSystems(0, 0, bootOriginDist, bootOrbitDist);
  camera.updateMatrixWorld(true);

  const postReadyPromise = activePostPipeline.ensureReady();
  if (typeof renderer.compileAsync === 'function') {
    try {
      await Promise.all([renderer.compileAsync(scene, camera), postReadyPromise]);
    } catch {
      renderer.compile(scene, camera);
      await postReadyPromise;
    }
  } else {
    renderer.compile(scene, camera);
    await postReadyPromise;
  }
  if (disposed) {
    disposeUnmountedJapan();
    return null;
  }

  // Stage 2: non-blocking background Kyoto Sanctuary shader pre-compile & seamless mount
  const whenJapanReady: Promise<LoadedJapanWorld | null> = (async () => {
    const japanResult = await japanPromise;
    if (!japanResult) {
      return null;
    }
    if (disposed) {
      japanResult.dispose();
      return null;
    }

    syncJapanWorldUniforms(
      japanResult,
      0,
      latestElapsedSeconds,
      activeNavigation.getCameraDistance(),
    );
    japanResult.root.updateMatrixWorld(true);

    if (typeof renderer.compileAsync === 'function') {
      try {
        await renderer.compileAsync(japanResult.root, camera, scene);
      } catch {
        if (!disposed) {
          try {
            renderer.compile(japanResult.root, camera, scene);
          } catch {
            // Ignore compile fallback error on context loss.
          }
        }
      }
    } else {
      try {
        renderer.compile(japanResult.root, camera, scene);
      } catch {
        // Ignore compile fallback error on context loss.
      }
    }

    if (disposed) {
      japanResult.dispose();
      return null;
    }

    japanWorld = japanResult;
    scene.add(japanWorld.root);
    syncJapanWorldUniforms(
      japanWorld,
      0,
      latestElapsedSeconds,
      activeNavigation.getCameraDistance(),
    );
    activeLightingRig.requestShadowUpdate?.();
    lifecycle.notifyActivity();

    if (
      typeof requestAnimationFrame === 'function' &&
      (typeof document === 'undefined' || !document.hidden)
    ) {
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });
    }
    return disposed ? null : japanWorld;
  })();

  // 6. Expose clean deterministic cinema showcase handle & reveal Cabin Stage 1 immediately
  const appHandle: CabinAppHandle = {
    store,
    navigation: activeNavigation,
    lightingRig: activeLightingRig,
    postPipeline: activePostPipeline,
    seasonMaterials: activeSeasonMaterials,
    particles: activeParticles,
    hud: activeHud,
    scene,
    camera,
    renderer,
    lifecycle,
    cabin: loadedCabin,
    loadedCabin,
    get japanWorld(): LoadedJapanWorld | null {
      return japanWorld;
    },
    whenJapanReady,
    getPerfTier: () => lifecycle.getPerfTier(),
    getQualityMode: () => store.getState().qualityMode,
    setQualityMode: (mode: QualityMode) => {
      lifecycle.notifyActivity();
      lifecycle.setQualityMode(mode);
    },
    getAssetVariant: () => loadedCabin.assetVariant,
    getActivePointLightCount: () => activeLightingRig.getActivePointLightCount(),
    isIdleThrottled: () => lifecycle.isIdleThrottled(),
    getTargetFps: () => lifecycle.getTargetFps(),
    dispose,
  };
  window.__cabinApp = appHandle;

  lifecycle.start(onFrame);
  activePostPipeline.render(0);
  activeHud.update();
  if (!hasRevealedFirstFrame) {
    hasRevealedFirstFrame = true;
    lifecycle.setPreloaderProgress(1, t('preloader.ready', store.getState().lang));
    canvas.setAttribute('data-cabin-boot', 'ready');
    lifecycle.revealCanvas();
  }

  return appHandle;
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    activeDispose?.();
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        void initCabinEntry();
      },
      { once: true },
    );
  } else {
    void initCabinEntry();
  }
}
