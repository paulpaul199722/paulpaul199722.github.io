import './styles/tokens.css';
import './styles/hud.css';

import * as THREE from 'three';
import type { AreaId } from './scene/cabinContract';
import { loadCabinAssets, type LoadedCabin } from './scene/cabinLoader';
import {
  loadJapanSanctuary,
  type JapanBlenderAnchors,
  type JapanWorldFrameParams,
  type LoadedJapanWorld,
} from './scene/japanWorld';
import { VENDING_DRINKS, type SanctuaryPoiId } from './scene/japanContract';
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
  evaluateTimePhaseAtmosphere,
  type CabinStore,
  type CinemaChapterId,
  type Lang,
  type QualityMode,
} from './state/cabinStore';
import { startWeatherSync } from './state/weatherSync';
import {
  createCinemaFlightNavigation,
  type CinemaNavigationController,
} from './controls/navigation';
import {
  createDioramaInspect,
  type DioramaInspectController,
} from './controls/dioramaInspect';
import { createCinemaHud, type CinemaHud } from './ui/hud';
import { createDioramaCard, type DioramaCard } from './ui/dioramaCard';
import { t } from './i18n/strings';
import {
  createRuntimeLifecycle,
  showWebGLFallback,
  type PerfTier,
  type RuntimeLifecycle,
} from './runtime/lifecycle';
import type {
  KyotoSfxId,
  KyotoSoundscapeController,
} from './audio/kyotoSoundscape';

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

export interface CabinAppHandle {
  readonly store: CabinStore;
  readonly navigation: CinemaNavigationController;
  readonly dioramaInspect: DioramaInspectController;
  readonly lightingRig: LightingRig;
  readonly postPipeline: PostPipeline;
  readonly seasonMaterials: SeasonMaterialsController;
  readonly particles: SeasonParticlesController;
  readonly hud: CinemaHud;
  readonly dioramaCard: DioramaCard;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly lifecycle: RuntimeLifecycle;
  readonly cabin: LoadedCabin;
  readonly loadedCabin: LoadedCabin;
  readonly japanWorld: LoadedJapanWorld | null;
  readonly whenJapanReady?: Promise<LoadedJapanWorld | null>;
  focusPoi(poiId: SanctuaryPoiId): void;
  clearPoiFocus(): void;
  triggerPoiReaction(poiId: SanctuaryPoiId): void;
  setTimePhase(phase: number): void;
  toggleAudio(forceMuted?: boolean): void;
  isAudioLoaded(): boolean;
  isAudioMuted(): boolean;
  getPerfTier(): PerfTier;
  getQualityMode(): QualityMode;
  setQualityMode(mode: QualityMode): void;
  getAssetVariant(): 'mobile' | 'desktop';
  getActivePointLightCount(): number;
  isIdleThrottled(): boolean;
  getTargetFps(): 30 | 60;
  dispose(): void;
}

export interface CabinDebugHandle {
  readonly blenderAnchors: JapanBlenderAnchors | null;
  readonly hasFurinPivot: boolean;
  readonly hasUkibunePivot: boolean;
  readonly hasLiveVendingDisplay: boolean;
  readonly activePoiId: SanctuaryPoiId | null;
  readonly timePhase: number;
  readonly roofCutaway: boolean;
  readonly audioLoaded: boolean;
  readonly audioMuted: boolean;
  readonly hydratedChapterCount: number;
  readonly hydratedPoiCount: number;
  readonly dioramaInspect: DioramaInspectController;
  readonly dioramaCard: DioramaCard;
  readonly app: CabinAppHandle;
  focusPoi(poiId: SanctuaryPoiId): void;
  clearPoiFocus(): void;
  triggerPoiReaction(poiId: SanctuaryPoiId): void;
  setTimePhase(phase: number): void;
  toggleAudio(forceMuted?: boolean): void;
}

declare global {
  interface Window {
    __cabinApp?: CabinAppHandle;
    __CABIN_DEBUG__?: CabinDebugHandle;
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
  let dioramaInspect: DioramaInspectController | null = null;
  let lightingRig: LightingRig | null = null;
  let seasonMaterials: SeasonMaterialsController | null = null;
  let postPipeline: PostPipeline | null = null;
  let lifecycleRef: RuntimeLifecycle | null = null;
  let japanWorld: LoadedJapanWorld | null = null;
  let disposed = false;

  // Lazy-loaded Kyoto Web Audio soundscape (strictly 0 B cold boot until first user unmute)
  let soundscape: KyotoSoundscapeController | null = null;
  let soundscapeLoadPromise: Promise<KyotoSoundscapeController | null> | null = null;
  let preUnlockedAudioCtx: AudioContext | null = null;
  let soundscapeLoaded = false;
  let lastSoundscapePaused: boolean | null = null;
  let lastSoundscapeMuted: boolean | null = null;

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

  const closePreUnlockedAudioCtx = (): void => {
    const ctx = preUnlockedAudioCtx;
    preUnlockedAudioCtx = null;
    if (ctx && ctx.state !== 'closed') {
      try {
        void ctx.close().catch(() => {});
      } catch {
        // Ignore AudioContext close errors during cleanup or abort.
      }
    }
  };

  const loadSoundscape = (): Promise<KyotoSoundscapeController | null> => {
    if (disposed) {
      closePreUnlockedAudioCtx();
      return Promise.resolve(null);
    }
    if (soundscape) {
      closePreUnlockedAudioCtx();
      return Promise.resolve(soundscape);
    }
    if (!soundscapeLoadPromise) {
      soundscapeLoadPromise = import('./audio/kyotoSoundscape')
        .then((mod) => {
          if (disposed) {
            closePreUnlockedAudioCtx();
            return null;
          }
          const handoffCtx = preUnlockedAudioCtx;
          preUnlockedAudioCtx = null;
          const createWithOptionalCtx = mod.createKyotoSoundscape as (
            preUnlockedCtx?: AudioContext | null,
          ) => KyotoSoundscapeController;
          let ctrl: KyotoSoundscapeController;
          try {
            ctrl = createWithOptionalCtx(handoffCtx);
          } catch (err) {
            if (handoffCtx && handoffCtx.state !== 'closed') {
              try {
                void handoffCtx.close().catch(() => {});
              } catch {
                // Ignore AudioContext close errors after factory failure.
              }
            }
            throw err;
          }
          soundscape = ctrl;
          soundscapeLoaded = true;
          const docHidden = typeof document !== 'undefined' && document.hidden;
          lastSoundscapePaused = docHidden;
          ctrl.setPaused(docHidden);
          const st = store.getState();
          ctrl.update(st.timePhase, st.seasonValue, st.hearthStage, st.reducedMotion);
          return ctrl;
        })
        .catch(() => {
          closePreUnlockedAudioCtx();
          soundscapeLoadPromise = null;
          return null;
        });
    }
    return soundscapeLoadPromise;
  };

  const syncSoundscapeMuteState = (muted: boolean): void => {
    if (disposed) return;
    if (muted) {
      if (soundscape && lastSoundscapeMuted !== true) {
        lastSoundscapeMuted = true;
        void soundscape.setMuted(true);
      } else if (!soundscape && !soundscapeLoadPromise) {
        closePreUnlockedAudioCtx();
      }
      return;
    }

    if (soundscape) {
      closePreUnlockedAudioCtx();
      const st = store.getState();
      const docHidden = typeof document !== 'undefined' && document.hidden;
      if (lastSoundscapePaused !== docHidden) {
        lastSoundscapePaused = docHidden;
        soundscape.setPaused(docHidden);
      }
      soundscape.update(
        st.timePhase,
        st.seasonValue,
        st.hearthStage,
        st.reducedMotion,
      );
      if (lastSoundscapeMuted !== false) {
        lastSoundscapeMuted = false;
        void soundscape.setMuted(false);
      }
      return;
    }

    void loadSoundscape().then((ctrl) => {
      if (!ctrl || disposed) return;
      const latest = store.getState();
      const docHidden = typeof document !== 'undefined' && document.hidden;
      lastSoundscapePaused = docHidden;
      ctrl.setPaused(docHidden);
      ctrl.update(
        latest.timePhase,
        latest.seasonValue,
        latest.hearthStage,
        latest.reducedMotion,
      );
      lastSoundscapeMuted = latest.audioMuted;
      void ctrl.setMuted(latest.audioMuted);
    });
  };

  const playSfx = (id: KyotoSfxId): void => {
    if (disposed || !soundscape || store.getState().audioMuted) return;
    soundscape.playSfx(id);
  };

  const handleToggleAudio = (forceMuted?: boolean): void => {
    lifecycleRef?.notifyActivity();
    const prevMuted = store.getState().audioMuted;
    const nextMuted =
      forceMuted !== undefined ? Boolean(forceMuted) : !prevMuted;

    // Synchronously construct & resume Web Audio inside the user gesture BEFORE lazy chunk import
    // so iOS Safari / WebKit first-tap audio unlock never expires across dynamic `import()` (0 B cold boot).
    if (!nextMuted && !soundscape && !preUnlockedAudioCtx && typeof window !== 'undefined') {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (typeof Ctor === 'function') {
        try {
          preUnlockedAudioCtx = new Ctor();
          void preUnlockedAudioCtx.resume().catch(() => {});
        } catch {
          preUnlockedAudioCtx = null;
        }
      }
    }

    if (nextMuted !== prevMuted) {
      // Store subscriber invokes `syncSoundscapeMuteState(nextMuted)` exactly once.
      store.setAudioMuted(nextMuted);
    } else {
      syncSoundscapeMuteState(nextMuted);
    }
  };

  const handleSetTimePhase = (phase: number): void => {
    lifecycleRef?.notifyActivity();
    store.setTimePhase(phase);
  };

  const triggerPoiReaction = (poiId: SanctuaryPoiId): void => {
    lifecycleRef?.notifyActivity();
    switch (poiId) {
      case 'torii':
        japanWorld?.triggerToriiLanternWave();
        playSfx('lantern');
        break;
      case 'vending':
        japanWorld?.selectVendingDrink(store.getState().vendingDrinkIndex);
        playSfx('vending');
        break;
      case 'tea_pavilion':
        japanWorld?.triggerFurinChime();
        playSfx('furin');
        break;
      case 'shishi_koi':
        japanWorld?.triggerShishiClack();
        playSfx('shishi');
        break;
      case 'inari_shrine':
        japanWorld?.triggerSuzuBell();
        playSfx('suzu');
        break;
      case 'onsen':
        japanWorld?.triggerOnsenSurge();
        playSfx('shishi');
        break;
      case 'nordic_cabin':
        playSfx('lantern');
        break;
    }
  };

  const handleFocusPoi = (poiId: SanctuaryPoiId): void => {
    lifecycleRef?.notifyActivity();
    if (navigation) {
      navigation.focusPoi(poiId);
    }
    if (store.getState().activePoiId !== poiId) {
      store.setActivePoi(poiId);
    }
    triggerPoiReaction(poiId);
  };

  const handleDismissPoi = (): void => {
    lifecycleRef?.notifyActivity();
    if (navigation) {
      navigation.clearPoiFocus();
    }
    if (store.getState().activePoiId !== null) {
      store.setActivePoi(null);
    }
    dioramaInspect?.clearHover();
  };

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
    dioramaInspect?.clearHover();
    if (navigation) {
      navigation.flyToChapter(chapter);
    } else {
      store.setActiveChapter(chapter);
    }
    if (store.getState().activePoiId !== null) {
      store.setActivePoi(null);
    }
  };

  const handleEscape = (): void => {
    lifecycleRef?.notifyActivity();
    if (store.getState().activePoiId !== null) {
      handleDismissPoi();
      return;
    }
    if (store.getState().uiHidden) {
      store.setUiHidden(false);
    }
  };

  // Wake 60fps loop cleanly on direct store mutations of Fusion fields & mirror programmatic unmute
  const initFusionState = store.getState();
  let lastSubTimePhase = initFusionState.timePhase;
  let lastSubActivePoi = initFusionState.activePoiId;
  let lastSubRoofCutaway = initFusionState.roofCutaway;
  let lastSubDrinkIndex = initFusionState.vendingDrinkIndex;
  let lastSubOmikujiIndex = initFusionState.activeOmikujiIndex;
  let lastSubAudioMuted = initFusionState.audioMuted;
  let lastSubAutoFly = initFusionState.autoFly;
  let lastSubChapter = initFusionState.activeChapter;
  let lastSubUiHidden = initFusionState.uiHidden;

  const unsubscribeFusionStore = store.subscribe((next) => {
    if (disposed) return;
    const changed =
      Math.abs(next.timePhase - lastSubTimePhase) > 1e-5 ||
      next.activePoiId !== lastSubActivePoi ||
      next.roofCutaway !== lastSubRoofCutaway ||
      next.vendingDrinkIndex !== lastSubDrinkIndex ||
      next.activeOmikujiIndex !== lastSubOmikujiIndex ||
      next.audioMuted !== lastSubAudioMuted ||
      next.autoFly !== lastSubAutoFly ||
      next.activeChapter !== lastSubChapter ||
      next.uiHidden !== lastSubUiHidden;

    const audioMutedChanged = next.audioMuted !== lastSubAudioMuted;

    lastSubTimePhase = next.timePhase;
    lastSubActivePoi = next.activePoiId;
    lastSubRoofCutaway = next.roofCutaway;
    lastSubDrinkIndex = next.vendingDrinkIndex;
    lastSubOmikujiIndex = next.activeOmikujiIndex;
    lastSubAudioMuted = next.audioMuted;
    lastSubAutoFly = next.autoFly;
    lastSubChapter = next.activeChapter;
    lastSubUiHidden = next.uiHidden;

    if (changed) {
      lifecycleRef?.notifyActivity();
    }
    if (audioMutedChanged) {
      syncSoundscapeMuteState(next.audioMuted);
    }
  });

  const lifecycle = createRuntimeLifecycle({
    store,
    canvas,
    autoStart: false,
    onFocusArea: (areaId) => {
      handleSelectChapter(CHAPTER_BY_DIGIT_AREA[areaId]);
    },
    onSetViewMode: () => {
      // Diorama showcase toggles roof cutaway via the Nordic Cabin POI inspect card
    },
    onToggleAudio: () => {
      handleToggleAudio();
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
      const targetDay = evaluateTimePhaseAtmosphere(state.timePhase).dayFactor;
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
    unsubscribeFusionStore();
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
    unsubscribeFusionStore();
    closePreUnlockedAudioCtx();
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

  // 4. Assemble visual systems, scroll-story rail camera, 7-box POI inspect & editorial HUD
  let particles: SeasonParticlesController | null = null;
  let hud: CinemaHud | null = null;
  let dioramaCard: DioramaCard | null = null;

  const onControlsDragStart = (): void => {
    document.body?.classList.add('is-dragging');
    lifecycle.notifyActivity();
  };

  const onControlsDragEnd = (): void => {
    document.body?.classList.remove('is-dragging');
  };

  try {
    // Nordic cabin roof starts closed and lifts smoothly when store.roofCutaway is toggled
    loadedCabin.groups.Roof_Detachable.visible = !store.getState().roofCutaway;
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
      isIdle: () => lifecycle.isIdleThrottled(),
    });
    navigation.resize(viewportWidth, viewportHeight);
    navigation.controls.addEventListener('start', onControlsDragStart);
    navigation.controls.addEventListener('end', onControlsDragEnd);

    dioramaInspect = createDioramaInspect({
      camera,
      domElement: canvas,
      onHoverPoi: (poiId) => {
        store.setHoveredPoi(poiId);
      },
      onSelectPoi: (poiId) => {
        handleFocusPoi(poiId);
      },
      onDismissPoi: () => {
        handleDismissPoi();
      },
      isCardOpen: () => store.getState().activePoiId !== null,
      isEnabled: () => !store.getState().uiHidden,
    });

    dioramaCard = createDioramaCard({
      store,
      onClose: () => {
        handleDismissPoi();
      },
      onTriggerPoiAction: (poiId) => {
        triggerPoiReaction(poiId);
      },
      onToggleRoofCutaway: () => {
        lifecycle.notifyActivity();
        store.toggleRoofCutaway();
        playSfx('cutaway');
      },
      onCycleHearth: () => {
        lifecycle.notifyActivity();
        store.cycleHearthStage();
        playSfx('lantern');
      },
      onSelectDrink: (drinkIndex) => {
        lifecycle.notifyActivity();
        const count = VENDING_DRINKS.length;
        const normalized =
          count > 0 ? ((Math.trunc(drinkIndex) % count) + count) % count : 0;
        if (store.getState().vendingDrinkIndex !== normalized) {
          store.setState({ vendingDrinkIndex: normalized });
        }
        japanWorld?.selectVendingDrink(normalized);
        playSfx('vending');
      },
      onDrawOmikuji: () => {
        lifecycle.notifyActivity();
        store.drawOmikuji();
        japanWorld?.triggerSuzuBell();
        playSfx('omikuji');
      },
    });

    // One-time semantic data attributes on mounted POI card controls (0/s idle DOM mutations)
    const mountedCardEl = document.getElementById('diorama-card');
    if (mountedCardEl) {
      mountedCardEl.setAttribute('data-poi-card', '');
      mountedCardEl
        .querySelector('[data-poi-close]')
        ?.setAttribute('data-action', 'close-poi');
      mountedCardEl
        .querySelector('[data-poi-roof-toggle]')
        ?.setAttribute('data-action', 'toggle-cutaway');
      mountedCardEl
        .querySelector('[data-poi-hearth-toggle]')
        ?.setAttribute('data-action', 'cycle-hearth');
      const primaryActionEl = mountedCardEl.querySelector('[data-poi-action]');
      if (primaryActionEl) {
        primaryActionEl.setAttribute('data-poi-primary-action', '');
        primaryActionEl.setAttribute('data-action', 'poi-primary');
      }
    }

    hud = createCinemaHud(store, {
      onToggleAutoFly: handleToggleAutoFly,
      onSelectChapter: handleSelectChapter,
      onSelectSeason: (season) => {
        lifecycle.notifyActivity();
        store.setSeason(season);
      },
      onSetTimePhase: handleSetTimePhase,
      onToggleTimeOfDay: () => {
        lifecycle.notifyActivity();
        store.toggleTimeOfDay();
      },
      onToggleAudio: () => {
        handleToggleAudio();
      },
      onToggleQualityMode: () => {
        lifecycle.notifyActivity();
        const nextMode: QualityMode =
          store.getState().qualityMode === 'ultra' ? 'eco' : 'ultra';
        lifecycle.setQualityMode(nextMode);
      },
      onToggleLang: () => {
        lifecycle.notifyActivity();
        const nextLang: Lang = store.getState().lang === 'zh' ? 'en' : 'zh';
        store.setState({ lang: nextLang });
      },
      onToggleUiHidden: (nextHidden) => {
        lifecycle.notifyActivity();
        if (nextHidden) {
          dioramaInspect?.clearHover();
          store.setHoveredPoi(null);
        }
        store.setUiHidden(nextHidden);
      },
    });
  } catch {
    disposed = true;
    unsubscribeFusionStore();
    closePreUnlockedAudioCtx();
    disposeUnmountedJapan();
    stopWeatherSync();
    dioramaInspect?.dispose();
    dioramaCard?.dispose();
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
  const activeDioramaInspect = dioramaInspect;
  const activeDioramaCard = dioramaCard;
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
  const cameraPosScratch: [number, number, number] = [
    camera.position.x,
    camera.position.y,
    camera.position.z,
  ];

  const lightingFrame: Mutable<LightingFrameParams> = {
    time: 0,
    seasonValue: initialState.seasonValue,
    dayFactor: initialState.dayFactor,
    timePhase: initialState.timePhase,
    fireplaceOn: initialState.fireplaceOn,
    hearthIntensity: initialState.hearthIntensity,
    mainLightDimmer: initialState.mainLightDimmer,
    deskLampOn: initialState.deskLampOn,
    bedsideLampOn: initialState.bedsideLampOn,
    gardenLightsOn: initialState.gardenLightsOn,
    blindsOpen: initialState.loftBlindsOpen,
    cutawayFactor: 0,
    roofCutaway: initialState.roofCutaway,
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
    viewMode: initialState.roofCutaway ? 'cutaway' : 'isometric',
    cameraDistance: 32,
    frontDoorOpen: false,
    patioDoorOpen: false,
    reducedMotion: initialState.reducedMotion,
  };

  const seasonFrame: Mutable<SeasonMaterialsUpdateParams> = {
    time: 0,
    seasonValue: initialState.seasonValue,
    dayFactor: initialState.dayFactor,
    timePhase: initialState.timePhase,
    interiorWarmth: smoothedInteriorWarmth,
    fireplaceGlow: 0,
    gardenGlow: smoothedGardenGlow,
    blindsOpen: smoothedBlindsOpen,
    windStrength: initialState.reducedMotion ? 0.18 : 1.0,
    rainIntensity: smoothedRainIntensity,
    cutawayFactor: 0,
    roofCutaway: initialState.roofCutaway,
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
    cutawayFactor: initialState.roofCutaway ? 1 : 0,
    isInterior: false,
    isMobile: initialReducedQuality,
    cameraDistance: 32,
  };

  const japanWorldFrame: Mutable<JapanWorldFrameParams> = {
    time: 0,
    dt: 0,
    seasonValue: initialState.seasonValue,
    dayFactor: initialState.dayFactor,
    timePhase: initialState.timePhase,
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
    cameraPos: cameraPosScratch,
    activeDrinkIndex: initialState.vendingDrinkIndex,
    vendingDrinkIndex: initialState.vendingDrinkIndex,
    isIdle: false,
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

  const syncJapanWorldUniforms = (
    targetJapan: LoadedJapanWorld,
    dt: number,
    elapsed: number,
    orbitDistance: number,
    isIdle: boolean,
  ): void => {
    const state = store.getState();
    const isMobile = lifecycle.isMobileViewport();
    const qualityMode = state.qualityMode;
    const singlePass = qualityMode === 'eco';
    const isReducedQuality =
      isMobile || singlePass || lifecycle.getPerfTier() !== 'high';
    const sceneFog = scene.fog;

    cameraPosScratch[0] = camera.position.x;
    cameraPosScratch[1] = camera.position.y;
    cameraPosScratch[2] = camera.position.z;

    japanWorldFrame.time = elapsed;
    japanWorldFrame.dt = dt;
    japanWorldFrame.seasonValue = state.seasonValue;
    japanWorldFrame.dayFactor = state.dayFactor;
    japanWorldFrame.timePhase = state.timePhase;
    japanWorldFrame.lanternsLit = true;
    japanWorldFrame.onsenSteaming = true;
    japanWorldFrame.matsuriFestival = false;
    japanWorldFrame.collectedCranes = EMPTY_CRANES;
    japanWorldFrame.playerPos = ORIGIN_POS;
    japanWorldFrame.viewMode =
      orbitDistance < JAPAN_DETAIL_CLOSE_DIST || state.activePoiId !== null
        ? 'cutaway'
        : 'isometric';
    japanWorldFrame.isMobile = isReducedQuality;
    japanWorldFrame.singlePass = singlePass;
    japanWorldFrame.reducedMotion = state.reducedMotion;
    japanWorldFrame.skyMistColor =
      sceneFog instanceof THREE.Fog || sceneFog instanceof THREE.FogExp2
        ? sceneFog.color
        : null;
    japanWorldFrame.cameraPos = cameraPosScratch;
    japanWorldFrame.activeDrinkIndex = state.vendingDrinkIndex;
    japanWorldFrame.vendingDrinkIndex = state.vendingDrinkIndex;
    japanWorldFrame.isIdle = isIdle;
    targetJapan.update(japanWorldFrame);
  };

  const syncSceneSystems = (
    dt: number,
    elapsed: number,
    originDistance: number,
    orbitDistance: number,
    isIdle: boolean,
  ): void => {
    const state = store.getState();
    const isMobile = lifecycle.isMobileViewport();
    const qualityMode = state.qualityMode;
    const singlePass = qualityMode === 'eco';
    const isReducedQuality =
      isMobile || singlePass || lifecycle.getPerfTier() !== 'high';
    const springWeight = computeSpringWeight(state.seasonValue);
    const roofCutaway = Boolean(state.roofCutaway);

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

    // 1) Lighting rig (continuous timePhase, smooth Roof_Detachable cutaway, 3 Desktop / 1 Mobile PointLight)
    lightingFrame.time = elapsed;
    lightingFrame.seasonValue = state.seasonValue;
    lightingFrame.dayFactor = state.dayFactor;
    lightingFrame.timePhase = state.timePhase;
    lightingFrame.fireplaceOn = state.fireplaceOn;
    lightingFrame.hearthIntensity = state.hearthIntensity;
    lightingFrame.mainLightDimmer = state.mainLightDimmer;
    lightingFrame.deskLampOn = state.deskLampOn;
    lightingFrame.bedsideLampOn = state.bedsideLampOn;
    lightingFrame.gardenLightsOn = state.gardenLightsOn;
    lightingFrame.blindsOpen = state.loftBlindsOpen;
    lightingFrame.cutawayFactor = 0;
    lightingFrame.roofCutaway = roofCutaway;
    lightingFrame.isMobile = isReducedQuality;
    lightingFrame.qualityMode = qualityMode;
    lightingFrame.singlePass = singlePass;
    lightingFrame.hearthStage = state.hearthStage;
    lightingFrame.atriumPendantOn = state.atriumPendantOn;
    lightingFrame.terraceTubOn = state.terraceTubOn;
    lightingFrame.wellnessMirrorMode = state.wellnessMirrorMode;
    lightingFrame.stringLightsOn = state.stringLightsOn;
    lightingFrame.weatherCode = state.weather.weatherCode;
    lightingFrame.viewMode = roofCutaway ? 'cutaway' : 'isometric';
    lightingFrame.cameraDistance = originDistance;
    lightingFrame.reducedMotion = state.reducedMotion;
    activeLightingRig.update(lightingFrame);

    // 2) 4-season Oklab foliage, Cycles RGB lightmap blending, roof snow hide & glass shaders
    const activePointLights = activeLightingRig.getActivePointLightCount();
    seasonFrame.time = elapsed;
    seasonFrame.seasonValue = state.seasonValue;
    seasonFrame.dayFactor = state.dayFactor;
    seasonFrame.timePhase = state.timePhase;
    seasonFrame.interiorWarmth = smoothedInteriorWarmth;
    seasonFrame.fireplaceGlow = fireplaceGlow;
    seasonFrame.gardenGlow = smoothedGardenGlow;
    seasonFrame.blindsOpen = smoothedBlindsOpen;
    seasonFrame.windStrength = state.reducedMotion ? 0.18 : 1.0;
    seasonFrame.rainIntensity = smoothedRainIntensity;
    seasonFrame.cutawayFactor = 0;
    seasonFrame.roofCutaway = roofCutaway;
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
    particlesFrame.cutawayFactor = roofCutaway ? 1 : 0;
    particlesFrame.isInterior = false;
    particlesFrame.isMobile = isReducedQuality;
    particlesFrame.cameraDistance = originDistance;
    activeParticles.update(particlesFrame);

    // 4) Japanese Sanctuary world: Koi swimming, Shishi-odoshi, Furin, Ukibune, 256px Jihanki & lanterns
    if (japanWorld) {
      syncJapanWorldUniforms(japanWorld, dt, elapsed, orbitDistance, isIdle);
    }
  };

  // 5. Fusion Frame Loop (silky 60fps active, 30fps idle, zero per-frame heap allocations)
  const onFrame = (dt: number, elapsed: number): void => {
    latestElapsedSeconds = elapsed;
    const isIdle = lifecycle.isIdleThrottled();
    activeNavigation.setIdle(isIdle);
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
    const state = store.getState();

    // Far-view Nordic cabin interior micro-prop LOD culling (un-culls during Roof Cutaway)
    loadedCabin.updateLod(
      state.roofCutaway ? 'cutaway' : 'isometric',
      originDistance,
      null,
    );

    // Subtle passive outdoor anemometer spin
    const anemometer = loadedCabin.propAnimNodes.weatherAnemometer;
    if (anemometer && !state.reducedMotion) {
      anemometer.rotation.y += dt * 1.4;
    }

    syncSceneSystems(dt, elapsed, originDistance, orbitDistance, isIdle);

    // Sync lazy Kyoto Web Audio soundscape ONLY after user has instantiated it
    if (soundscape) {
      const docHidden = typeof document !== 'undefined' && document.hidden;
      if (lastSoundscapePaused !== docHidden) {
        lastSoundscapePaused = docHidden;
        soundscape.setPaused(docHidden);
      }
      if (lastSoundscapeMuted !== state.audioMuted) {
        lastSoundscapeMuted = state.audioMuted;
        void soundscape.setMuted(state.audioMuted);
      }
      soundscape.update(
        state.timePhase,
        state.seasonValue,
        state.hearthStage,
        state.reducedMotion,
      );
    }

    camera.updateMatrixWorld(true);
    activePostPipeline.render(dt);
    activeHud.update();
    activeDioramaCard.update();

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
    unsubscribeFusionStore();
    closePreUnlockedAudioCtx();
    if (soundscape) {
      soundscape.dispose();
      soundscape = null;
    }
    soundscapeLoadPromise = null;
    soundscapeLoaded = false;
    lastSoundscapePaused = null;
    lastSoundscapeMuted = null;

    lifecycle.dispose();
    stopWeatherSync();
    activeDioramaInspect.dispose();
    activeDioramaCard.dispose();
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
    if (window.__CABIN_DEBUG__?.app.dispose === dispose) {
      delete window.__CABIN_DEBUG__;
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
  loadedCabin.updateLod(
    store.getState().roofCutaway ? 'cutaway' : 'isometric',
    bootOriginDist,
    null,
  );
  syncSceneSystems(0, 0, bootOriginDist, bootOrbitDist, false);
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

  // Stage 2: non-blocking background Kyoto Sanctuary shader pre-compile, Blender anchor hydration & seamless mount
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
      lifecycle.isIdleThrottled(),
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

    // Immediately hydrate Blender-authored Cam_Story_* & POI_* anchors into navigation & 7-box inspect
    activeNavigation.hydrateBlenderCameraAnchors(japanWorld.blenderAnchors);
    activeDioramaInspect.updatePoiBoxesFromBlender(japanWorld.blenderAnchors);

    syncJapanWorldUniforms(
      japanWorld,
      0,
      latestElapsedSeconds,
      activeNavigation.getCameraDistance(),
      lifecycle.isIdleThrottled(),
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

  // 6. Expose deterministic showcase & diagnostic handles & reveal Cabin Stage 1 immediately
  const appHandle: CabinAppHandle = {
    store,
    navigation: activeNavigation,
    dioramaInspect: activeDioramaInspect,
    lightingRig: activeLightingRig,
    postPipeline: activePostPipeline,
    seasonMaterials: activeSeasonMaterials,
    particles: activeParticles,
    hud: activeHud,
    dioramaCard: activeDioramaCard,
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
    focusPoi: handleFocusPoi,
    clearPoiFocus: handleDismissPoi,
    triggerPoiReaction,
    setTimePhase: handleSetTimePhase,
    toggleAudio: handleToggleAudio,
    isAudioLoaded: () => soundscapeLoaded,
    isAudioMuted: () => store.getState().audioMuted,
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

  const debugHandle: CabinDebugHandle = {
    get blenderAnchors(): JapanBlenderAnchors | null {
      return japanWorld?.blenderAnchors ?? null;
    },
    get hasFurinPivot(): boolean {
      return Boolean(japanWorld?.hasFurinPivot);
    },
    get hasUkibunePivot(): boolean {
      return Boolean(japanWorld?.hasUkibunePivot);
    },
    get hasLiveVendingDisplay(): boolean {
      return Boolean(japanWorld?.hasLiveVendingDisplay);
    },
    get activePoiId(): SanctuaryPoiId | null {
      return store.getState().activePoiId;
    },
    get timePhase(): number {
      return store.getState().timePhase;
    },
    get roofCutaway(): boolean {
      return store.getState().roofCutaway;
    },
    get audioLoaded(): boolean {
      return soundscapeLoaded;
    },
    get audioMuted(): boolean {
      return store.getState().audioMuted;
    },
    get hydratedChapterCount(): number {
      return activeNavigation.getHydratedChapterCount();
    },
    get hydratedPoiCount(): number {
      return activeDioramaInspect.getHydratedPoiCount();
    },
    dioramaInspect: activeDioramaInspect,
    dioramaCard: activeDioramaCard,
    app: appHandle,
    focusPoi: handleFocusPoi,
    clearPoiFocus: handleDismissPoi,
    triggerPoiReaction,
    setTimePhase: handleSetTimePhase,
    toggleAudio: handleToggleAudio,
  };

  window.__cabinApp = appHandle;
  window.__CABIN_DEBUG__ = debugHandle;

  lifecycle.start(onFrame);
  activePostPipeline.render(0);
  activeHud.update();
  activeDioramaCard.update();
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
