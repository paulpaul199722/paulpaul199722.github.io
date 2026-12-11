import './styles/tokens.css';
import './styles/hud.css';

import * as THREE from 'three';
import {
  CAMERA_PRESETS,
  type AreaId,
  type PropNodeName,
} from './scene/cabinContract';
import {
  resolveJapanZoneAtPoint,
  type JapanPropNodeName,
  type JapanZoneId,
} from './scene/japanContract';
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
  type PostPipelineOptions,
} from './scene/postprocessing';
import {
  applySeasonMaterials,
  type ApplySeasonMaterialsOptions,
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
  type CameraPerspective,
  type HearthStage,
  type Lang,
  type QualityMode,
  type ViewMode,
  type VinylMood,
} from './state/cabinStore';
import { createGameStore, type GameStore } from './state/gameStore';
import { fetchHKWeather, startWeatherSync } from './state/weatherSync';
import {
  createSeasonAudio,
  type AudioFrameParams,
  type SeasonAudioEngine,
  type SfxKind,
} from './audio/seasonAudio';
import {
  createCabinNavigation,
  type CabinNavigation,
} from './controls/navigation';
import {
  createCabinInteractions,
  type CabinInteractions,
} from './controls/interactions';
import {
  createHotspotsOverlay,
  type HotspotsController,
} from './ui/hotspots';
import { createCabinHud, type CabinHud } from './ui/hud';
import { createGtaMinimap, type GtaMinimapController } from './ui/minimap';
import { STRINGS, t, type I18nKey } from './i18n/strings';
import {
  createRuntimeLifecycle,
  showWebGLFallback,
  type PerfTier,
  type RuntimeLifecycle,
} from './runtime/lifecycle';

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

type LoadedCabinCompat = LoadedCabin & {
  readonly assetVariant?: 'mobile' | 'desktop';
  readonly lightmapVariant?: 'mobile-webp' | 'webp' | 'png';
  updateLod?: (
    viewMode: ViewMode,
    cameraDistance: number,
    inspectingProp: PropNodeName | null,
  ) => number;
  getLodCulledCount?: () => number;
  syncBlindSlats?: () => void;
};

type LightingRigCompat = LightingRig & {
  setRenderMode?: (opts: {
    qualityMode: QualityMode;
    isMobile: boolean;
    singlePass: boolean;
  }) => void;
  getActivePointLightCount?: () => number;
};

type PostPipelineCompat = Omit<PostPipeline, 'composer'> & {
  readonly composer: PostPipeline['composer'] | null;
  setSinglePass?: (enabled: boolean) => void;
  isSinglePass?: () => boolean;
};

type SeasonMaterialsCompat = SeasonMaterialsController & {
  setQualityMode?: (mode: QualityMode, isMobile?: boolean) => void;
};

type LoadCabinAssetsFn = (
  baseUrl?: string,
  onProgress?: (ratio: number) => void,
  options?: { isMobile?: boolean; qualityMode?: QualityMode },
) => Promise<LoadedCabinCompat>;

type CreateLightingRigFn = (
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  loadedCabin: LoadedCabin,
  options?: {
    isMobile?: boolean;
    qualityMode?: QualityMode;
    singlePass?: boolean;
  },
) => LightingRigCompat;

type CreatePostPipelineFn = (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  options?: PostPipelineOptions & { singlePass?: boolean },
) => PostPipelineCompat;

type ApplySeasonMaterialsFn = (
  root: THREE.Group,
  lightmapTexture: THREE.Texture,
  options?: ApplySeasonMaterialsOptions & { qualityMode?: QualityMode },
) => SeasonMaterialsCompat;

type CabinNavigationCompat = CabinNavigation & {
  flyToJapanZone?: (zoneId: JapanZoneId, enterPlay?: boolean) => void;
  startGamePlay?: () => void;
  triggerHop?: () => void;
  isGrounded?: () => boolean;
  isSprinting?: () => boolean;
};

type CreateCabinNavigationFn = (
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
  loadedCabin: LoadedCabin,
  store: CabinStore,
  extras?: {
    readonly japanWorld?: LoadedJapanWorld | null;
    readonly onHop?: () => void;
  },
) => CabinNavigationCompat;

type HudCallbacksCompat = Parameters<typeof createCabinHud>[1] & {
  readonly onStartGame?: () => void;
  readonly onDismissTitleToDiorama?: () => void;
  readonly onFlyToJapanZone?: (zoneId: JapanZoneId, enterPlay?: boolean) => void;
  readonly onTriggerJapanProp?: (propName: JapanPropNodeName) => void;
  readonly onTriggerNearby?: () => void;
  readonly onHop?: () => void;
  readonly onPlaySfx?: (kind: string) => void;
};

type HudOptionsCompat = NonNullable<Parameters<typeof createCabinHud>[2]> & {
  readonly gameStore?: GameStore | null;
  readonly getNearbyJapanProp?: () => JapanPropNodeName | null;
};

type CreateCabinHudFn = (
  store: CabinStore,
  callbacks: HudCallbacksCompat,
  options?: HudOptionsCompat,
) => CabinHud;

type GtaMinimapOptionsCompat = {
  readonly gameStore?: GameStore | null;
  readonly onSelectJapanZone?: (zoneId: JapanZoneId, enterPlay?: boolean) => void;
};

type CreateGtaMinimapFn = (
  store: CabinStore,
  onSelectArea: (areaId: AreaId, enter?: boolean) => void,
  options?: GtaMinimapOptionsCompat,
) => GtaMinimapController;

type MutableLightingFrameParams = Mutable<LightingFrameParams> & {
  viewMode: ViewMode;
  cameraDistance: number;
  frontDoorOpen: boolean;
  patioDoorOpen: boolean;
  reducedMotion: boolean;
  qualityMode?: QualityMode;
  singlePass?: boolean;
};

type MutableSeasonFrameParams = SeasonMaterialsUpdateParams & {
  qualityMode?: QualityMode;
  singleLightBoost?: number;
};

export interface CabinAppHandle {
  readonly store: CabinStore;
  readonly gameStore: GameStore;
  readonly navigation: CabinNavigationCompat;
  readonly interactions: CabinInteractions;
  readonly lightingRig: LightingRigCompat;
  readonly postPipeline: PostPipelineCompat;
  readonly seasonMaterials: SeasonMaterialsCompat;
  readonly particles: SeasonParticlesController;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly loadedCabin: LoadedCabinCompat;
  readonly japanWorld: LoadedJapanWorld | null;
  readonly scene: THREE.Scene;
  readonly audio: SeasonAudioEngine;
  readonly hotspots: HotspotsController;
  readonly hud: CabinHud;
  readonly minimap: GtaMinimapController;
  readonly lifecycle: RuntimeLifecycle;
  getPerfTier(): PerfTier;
  getQualityMode(): QualityMode;
  setQualityMode(mode: QualityMode): void;
  getCameraPerspective(): CameraPerspective;
  setCameraPerspective(perspective: CameraPerspective): void;
  getAssetVariant(): 'mobile' | 'desktop';
  getActivePointLightCount(): number;
  isIdleThrottled(): boolean;
  getTargetFps(): 30 | 60;
  triggerHop(): void;
  triggerNearbyAction(): boolean;
  capturePostcard(triggerDownload?: boolean): string;
  dispose(): void;
}

declare global {
  interface Window {
    __cabinApp?: CabinAppHandle;
  }
}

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

function countScenePointLights(scene: THREE.Scene): number {
  let count = 0;
  scene.traverse((obj) => {
    if ((obj as THREE.PointLight).isPointLight) {
      count += 1;
    }
  });
  return count;
}

function resolveOptionalString(key: string, lang: Lang): string {
  if (Object.prototype.hasOwnProperty.call(STRINGS, key)) {
    return t(key as I18nKey, lang);
  }
  return key;
}

function createWebGL2Renderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer {
  if (typeof WebGL2RenderingContext === 'undefined') {
    throw new Error('WebGL2RenderingContext is unavailable');
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false, // postprocessing EffectComposer handles MSAA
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

  // 1. Stores, live HK Open-Meteo telemetry sync (preserves Autumn Dusk hero mood), audio & lifecycle
  const store = createCabinStore();
  const gameStore = createGameStore();
  const stopWeatherSync = startWeatherSync(store);
  const audio = createSeasonAudio();

  let navigation: CabinNavigationCompat | null = null;
  let lightingRig: LightingRigCompat | null = null;
  let seasonMaterials: SeasonMaterialsCompat | null = null;
  let postPipeline: PostPipelineCompat | null = null;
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
  let lastFrameNavMoving = false;
  let lastFrameCutaway = store.getState().viewMode === 'cutaway' ? 1 : 0;
  let virtualMoveActive = false;

  const notifySeasonMaterialsPerfTier = (tier: PerfTier, isMobile: boolean): void => {
    if (!seasonMaterials) return;
    const ctrl = seasonMaterials as SeasonMaterialsCompat & {
      setPerfTier?: (nextTier: PerfTier, mobile?: boolean) => void;
      setQuality?: (isLowQuality: boolean, nextTier?: PerfTier) => void;
    };
    const qualityMode = store.getState().qualityMode;
    if (typeof ctrl.setQualityMode === 'function') {
      ctrl.setQualityMode(qualityMode, isMobile);
    } else if (typeof ctrl.setPerfTier === 'function') {
      ctrl.setPerfTier(tier, isMobile);
    } else if (typeof ctrl.setQuality === 'function') {
      ctrl.setQuality(isMobile || qualityMode === 'eco' || tier !== 'high', tier);
    }
  };

  let applyQualityMode = (_mode: QualityMode): void => {};

  const setAudioFromGesture = (nextEnabled: boolean): void => {
    lifecycleRef?.notifyActivity();
    store.setState({ audioEnabled: nextEnabled, vinylPlaying: nextEnabled });
    void audio.setEnabled(nextEnabled);
  };

  const handleSetViewMode = (mode: ViewMode): void => {
    lifecycleRef?.notifyActivity();
    if (navigation) {
      navigation.setViewMode(mode);
    } else {
      store.setViewMode(mode);
    }
    if (mode === 'interior') {
      store.setState({ openCardAreaId: null });
    }
  };

  const handleFocusAreaShortcut = (areaId: AreaId): void => {
    lifecycleRef?.notifyActivity();
    const inInterior = store.getState().viewMode === 'interior';
    if (inInterior) {
      navigation?.flyToArea(areaId, true);
      store.setState({ openCardAreaId: null });
    } else {
      store.setState({ activeAreaId: areaId, openCardAreaId: areaId });
      navigation?.flyToArea(areaId, false);
    }
  };

  const handleToggleCinemaTour = (): void => {
    lifecycleRef?.notifyActivity();
    if (!navigation) return;
    if (navigation.isCinemaTourActive()) {
      navigation.stopCinemaTour();
    } else {
      store.setState({ openCardAreaId: null });
      navigation.startCinemaTour();
    }
    audio.playSfx('click');
  };

  const handleEscapeInspect = (): void => {
    lifecycleRef?.notifyActivity();
    const gameState = gameStore.getState();
    if (gameState.omikujiModalOpen) {
      gameStore.closeOmikuji();
      return;
    }
    if (gameState.passportOpen) {
      gameStore.setPassportOpen(false);
      return;
    }
    if (store.getState().inspectingProp) {
      navigation?.exitPropInspect();
      return;
    }
    if (navigation?.isCinemaTourActive()) {
      navigation.stopCinemaTour();
    }
  };

  const lifecycle = createRuntimeLifecycle({
    store,
    canvas,
    autoStart: false,
    onFocusArea: handleFocusAreaShortcut,
    onSetViewMode: handleSetViewMode,
    onToggleAudio: setAudioFromGesture,
    onEscapeInspect: handleEscapeInspect,
    onToggleCinemaTour: handleToggleCinemaTour,
    onPerfTierChange: notifySeasonMaterialsPerfTier,
    onQualityModeChange: (mode) => {
      applyQualityMode(mode);
    },
    shouldStayAwake: () => {
      const state = store.getState();
      const navAny = navigation as
        | (CabinNavigationCompat & { isTransitioning?: () => boolean })
        | null;
      const navTransitioning = Boolean(navAny?.isTransitioning?.());
      const navHopping =
        typeof navAny?.isGrounded === 'function' ? !navAny.isGrounded() : false;
      const targetDay = state.timeOfDay === 'day' ? 1 : 0;
      const targetCutaway = state.viewMode === 'cutaway' ? 1 : 0;
      const envTransitioning =
        Math.abs(state.seasonValue - state.targetSeasonValue) > 0.005 ||
        Math.abs(state.dayFactor - targetDay) > 0.005 ||
        Math.abs(lastFrameCutaway - targetCutaway) > 0.005;
      return Boolean(
        state.cinemaTourActive ||
          state.espressoBrewing ||
          navTransitioning ||
          navHopping ||
          lastFrameNavMoving ||
          virtualMoveActive ||
          envTransitioning,
      );
    },
    onContextRestored: () => {
      applyQualityMode(lifecycle.getQualityMode());
    },
  });
  lifecycleRef = lifecycle;

  // 2. Boot WebGL2 renderer cleanly with zero-error accessible fallback
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createWebGL2Renderer(canvas);
  } catch {
    stopWeatherSync();
    gameStore.dispose();
    audio.dispose();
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
    CAMERA_PRESETS.isometric.fov,
    viewportWidth / viewportHeight,
    0.1,
    150,
  );

  const initialQualityMode = store.getState().qualityMode;
  const initialIsMobile = lifecycle.isMobileViewport();

  // 3. Stream nordic_cabin[_mobile].glb + cabin_lightmap[_mobile].webp AND japan_sanctuary[_mobile].glb in parallel
  lifecycle.setPreloaderProgress(
    0.12,
    t('preloader.loadingModel', store.getState().lang),
  );

  let loadedCabin: LoadedCabinCompat;
  let japanWorld: LoadedJapanWorld | null = null;
  try {
    const loadCabinAssetsCompat = loadCabinAssets as LoadCabinAssetsFn;
    const [cabinResult, japanResult] = await Promise.all([
      loadCabinAssetsCompat(
        import.meta.env.BASE_URL,
        (ratio) => {
          lifecycle.setPreloaderProgress(0.12 + clamp01(ratio) * 0.68);
        },
        { isMobile: initialIsMobile, qualityMode: initialQualityMode },
      ),
      loadJapanSanctuary(import.meta.env.BASE_URL, {
        isMobile: initialIsMobile,
        qualityMode: initialQualityMode,
      }).catch(() => null),
    ]);
    loadedCabin = cabinResult;
    japanWorld = japanResult;
  } catch {
    stopWeatherSync();
    gameStore.dispose();
    audio.dispose();
    renderer.dispose();
    canvas.setAttribute('data-cabin-boot', 'fallback');
    lifecycle.showWebGLFallback(t('fallback.webglUnavailable', store.getState().lang));
    return null;
  }

  lifecycle.setPreloaderProgress(
    0.84,
    t('preloader.compilingShaders', store.getState().lang),
  );

  // 4. Assemble 3D scene, lighting, seasonal PBR/lightmap shaders, GPU particles & post-processing
  let particles: SeasonParticlesController | null = null;
  let interactions: CabinInteractions | null = null;
  let hotspots: HotspotsController | null = null;
  let hud: CabinHud | null = null;
  let minimap: GtaMinimapController | null = null;

  const capturePostcard = (triggerDownload = true): string => {
    if (disposed || !postPipeline) return '';
    camera.updateMatrixWorld(true);
    postPipeline.render(0);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    audio.playSfx('shutter');
    if (
      triggerDownload &&
      typeof document !== 'undefined' &&
      dataUrl.startsWith('data:image/png')
    ) {
      const link = document.createElement('a');
      link.download = `nordic-cabin-${store.getState().season}.png`;
      link.href = dataUrl;
      link.rel = 'noopener';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    return dataUrl;
  };

  try {
    scene.add(loadedCabin.root);
    if (japanWorld) {
      scene.add(japanWorld.root);
    }

    const createLightingRigCompat = createLightingRig as CreateLightingRigFn;
    lightingRig = createLightingRigCompat(scene, renderer, loadedCabin, {
      isMobile: initialIsMobile,
      qualityMode: initialQualityMode,
      singlePass: initialQualityMode === 'eco',
    });

    const applySeasonMaterialsCompat =
      applySeasonMaterials as ApplySeasonMaterialsFn;
    seasonMaterials = applySeasonMaterialsCompat(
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

    const createPostPipelineCompat = createPostPipeline as CreatePostPipelineFn;
    postPipeline = createPostPipelineCompat(renderer, scene, camera, {
      isMobile: initialIsMobile,
      initialTier: lifecycle.getPerfTier(),
      singlePass: initialQualityMode === 'eco',
    });
    if (
      initialQualityMode === 'eco' &&
      typeof postPipeline.setSinglePass !== 'function'
    ) {
      postPipeline.setBypass(true);
    }
    notifySeasonMaterialsPerfTier(lifecycle.getPerfTier(), initialIsMobile);

    // Attach render targets & resize hook after postPipeline and lightingRig exist
    lifecycle.attachRenderTargets({
      canvas,
      renderer,
      postPipeline,
      lightingRig,
      onResize: (width, height) => {
        viewportWidth = Math.max(1, width);
        viewportHeight = Math.max(1, height);
        camera.aspect = viewportWidth / viewportHeight;
        camera.updateProjectionMatrix();
      },
    });

    // Navigation & Interactions MUST be created after lightingRig & seasonMaterials
    // so material isolation clones preserve custom UV1 lightmap & snow shader hooks.
    const createCabinNavigationCompat =
      createCabinNavigation as CreateCabinNavigationFn;
    navigation = createCabinNavigationCompat(
      camera,
      canvas,
      loadedCabin,
      store,
      {
        japanWorld,
        onHop: () => {
          lifecycle.notifyActivity();
          audio.playSfx('hop');
        },
      },
    );
    const activeNav = navigation;
    scene.add(activeNav.avatarGroup);

    interactions = createCabinInteractions(
      camera,
      canvas,
      loadedCabin,
      store,
      {
        onEnterArea: (areaId) => {
          lifecycle.notifyActivity();
          activeNav.enterCabin(areaId);
          store.setState({ openCardAreaId: null });
        },
        onToggleAudio: (enabled) => {
          lifecycle.notifyActivity();
          void audio.setEnabled(enabled);
        },
        onTapFloor: (worldPoint) => {
          lifecycle.notifyActivity();
          activeNav.moveToPoint(worldPoint);
        },
        onPlaySfx: (kind) => {
          audio.playSfx(kind as SfxKind);
        },
        onInspectProp: (propName) => {
          lifecycle.notifyActivity();
          store.setState({ openCardAreaId: null });
          activeNav.focusProp(propName);
        },
      },
      {
        japanWorld,
        gameStore,
      },
    );
    const activeInteractions = interactions;

    const handleFlyToJapanZone = (
      zoneId: JapanZoneId,
      enterPlay = true,
    ): void => {
      lifecycle.notifyActivity();
      gameStore.dismissTitle();
      gameStore.setActiveZone(zoneId);
      if (enterPlay) {
        store.setState({ openCardAreaId: null });
      }
      if (typeof activeNav.flyToJapanZone === 'function') {
        activeNav.flyToJapanZone(zoneId, enterPlay);
      } else {
        activeNav.flyToArea('deck', enterPlay);
      }
      audio.playSfx('click');
    };

    // 5. Mount 3D-projected hotspots, frosted glassmorphism HUD & GTA 2-level minimap
    hotspots = createHotspotsOverlay(
      store,
      (areaId) => {
        lifecycle.notifyActivity();
        const state = store.getState();
        if (state.openCardAreaId === areaId) {
          store.setState({ openCardAreaId: null });
          return;
        }
        store.setState({ activeAreaId: areaId, openCardAreaId: areaId });
        activeNav.flyToArea(areaId, false);
      },
      { t: resolveOptionalString },
    );

    const createCabinHudCompat = createCabinHud as CreateCabinHudFn;
    hud = createCabinHudCompat(
      store,
      {
        onViewModeChange: handleSetViewMode,
        onSelectArea: (areaId, enter) => {
          lifecycle.notifyActivity();
          if (enter) {
            activeNav.flyToArea(areaId, true);
            store.setState({ openCardAreaId: null });
          } else {
            store.setState({ activeAreaId: areaId, openCardAreaId: areaId });
            activeNav.flyToArea(areaId, false);
          }
        },
        onExitExterior: () => {
          lifecycle.notifyActivity();
          activeNav.exitToExterior();
          store.setState({ activeAreaId: null, openCardAreaId: null });
        },
        onSeasonSelect: (season) => {
          lifecycle.notifyActivity();
          store.setSeason(season);
        },
        onSeasonSlider: (value) => {
          lifecycle.notifyActivity();
          store.setSeasonContinuous(value);
        },
        onTimeOfDayToggle: () => {
          lifecycle.notifyActivity();
          const cur = store.getState().timeOfDay;
          store.setTimeOfDay(cur === 'day' ? 'night' : 'day');
        },
        onAudioToggle: () => {
          setAudioFromGesture(!store.getState().audioEnabled);
        },
        onSyncLiveWeather: () => {
          lifecycle.notifyActivity();
          void fetchHKWeather(store, { syncSeason: true, syncDayNight: false });
        },
        onTriggerProp: (propName: PropNodeName) => {
          lifecycle.notifyActivity();
          activeInteractions.triggerProp(propName);
        },
        onSetPropValue: (propName: PropNodeName, value: number | boolean) => {
          lifecycle.notifyActivity();
          store.setPropValue(propName, value);
          if (propName === 'Prop_Vinyl_Player') {
            void audio.setEnabled(store.getState().audioEnabled);
          } else if (propName === 'Prop_Wellness_Mirror') {
            audio.playSfx('mirror_touch');
          } else if (propName === 'Prop_Fireplace') {
            audio.playSfx(Number(value) > 0 ? 'hearth_ignite' : 'hearth_damp');
          } else if (propName === 'Prop_Wall_Clock') {
            audio.playSfx('click');
          } else if (propName === 'Prop_Pill_Box' || propName === 'Prop_Dumbbells') {
            audio.playSfx('chime');
          }
        },
        onInspectProp: (propName: PropNodeName | null) => {
          lifecycle.notifyActivity();
          if (propName) {
            store.setState({ openCardAreaId: null });
            store.markPropDiscovered(propName);
            activeNav.focusProp(propName);
          } else {
            activeNav.exitPropInspect();
          }
          audio.playSfx('click');
        },
        onSetHearthStage: (stage: HearthStage) => {
          lifecycle.notifyActivity();
          store.setHearthStage(stage);
          audio.playSfx(stage > 0 ? 'hearth_ignite' : 'hearth_damp');
        },
        onSetVinylMood: (mood: VinylMood) => {
          lifecycle.notifyActivity();
          store.setVinylMood(mood);
          if (!store.getState().audioEnabled) {
            setAudioFromGesture(true);
          }
          audio.playSfx('vinyl_drop');
        },
        onToggleCinemaTour: handleToggleCinemaTour,
        onCapturePostcard: () => {
          lifecycle.notifyActivity();
          capturePostcard(true);
        },
        onVirtualMove: (strafeX, forwardY) => {
          virtualMoveActive = strafeX !== 0 || forwardY !== 0;
          lifecycle.notifyActivity();
          activeNav.setVirtualMove(strafeX, forwardY);
        },
        onQualityModeToggle: () => {
          lifecycle.notifyActivity();
          const nextMode: QualityMode =
            store.getState().qualityMode === 'ultra' ? 'eco' : 'ultra';
          lifecycle.setQualityMode(nextMode);
        },
        onQualityModeChange: (mode: QualityMode) => {
          lifecycle.notifyActivity();
          lifecycle.setQualityMode(mode);
        },
        onStartGame: () => {
          lifecycle.notifyActivity();
          gameStore.dismissTitle();
          store.setState({ openCardAreaId: null });
          if (typeof activeNav.startGamePlay === 'function') {
            activeNav.startGamePlay();
          } else {
            activeNav.enterCabin('deck');
          }
          audio.playSfx('click');
        },
        onDismissTitleToDiorama: () => {
          lifecycle.notifyActivity();
          gameStore.dismissTitle();
          if (store.getState().viewMode !== 'isometric') {
            activeNav.exitToExterior();
          }
          audio.playSfx('click');
        },
        onFlyToJapanZone: handleFlyToJapanZone,
        onTriggerJapanProp: (propName: JapanPropNodeName) => {
          lifecycle.notifyActivity();
          activeInteractions.triggerJapanProp(propName);
        },
        onTriggerNearby: () => {
          lifecycle.notifyActivity();
          activeInteractions.triggerNearby();
        },
        onHop: () => {
          lifecycle.notifyActivity();
          activeNav.triggerHop?.();
        },
        onPlaySfx: (kind: string) => {
          audio.playSfx(kind as SfxKind);
        },
      },
      {
        t: resolveOptionalString,
        gameStore,
        getNearbyJapanProp: () => activeInteractions.getNearbyJapanProp(),
      },
    );

    const createGtaMinimapCompat = createGtaMinimap as CreateGtaMinimapFn;
    minimap = createGtaMinimapCompat(
      store,
      (areaId, enter) => {
        lifecycle.notifyActivity();
        activeNav.flyToArea(areaId, enter);
        if (enter) {
          store.setState({ openCardAreaId: null });
        }
      },
      {
        gameStore,
        onSelectJapanZone: handleFlyToJapanZone,
      },
    );
  } catch {
    stopWeatherSync();
    minimap?.dispose();
    hud?.dispose();
    hotspots?.dispose();
    interactions?.dispose();
    navigation?.dispose();
    particles?.dispose();
    seasonMaterials?.dispose();
    lightingRig?.dispose();
    postPipeline?.dispose();
    audio.dispose();
    if (japanWorld) {
      scene.remove(japanWorld.root);
      japanWorld.dispose();
    }
    gameStore.dispose();
    loadedCabin.dispose();
    renderer.dispose();
    canvas.setAttribute('data-cabin-boot', 'fallback');
    lifecycle.showWebGLFallback(t('fallback.webglUnavailable', store.getState().lang));
    return null;
  }

  // Smoothly damped lightmap spill & weather scalars (initialized on frame 0 with zero pop)
  const initialState = store.getState();
  const initialIsMobileFlag = lifecycle.isMobileViewport();
  const initialSinglePass = initialState.qualityMode === 'eco';
  const initialReducedQuality =
    initialIsMobileFlag || initialSinglePass || lifecycle.getPerfTier() !== 'high';
  let hasInitializedShaderScalars = false;
  let smoothedInteriorWarmth = 1;
  let smoothedGardenGlow = 1;
  let smoothedStringLightsGlow = initialState.stringLightsOn ? 1 : 0;
  let smoothedBlindsOpen = initialState.loftBlindsOpen;
  let smoothedRainIntensity = 0;
  let hasRevealedFirstFrame = false;

  const activeLightingRig = lightingRig;
  const activeSeasonMaterials = seasonMaterials;
  const activeParticles = particles;
  const activePostPipeline = postPipeline;
  const activeNavigation = navigation;
  const activeInteractions = interactions;
  const activeHotspots = hotspots;
  const activeHud = hud;
  const activeMinimap = minimap;

  // Pre-allocated mutable frame parameter objects (ZERO heap allocations per rAF frame)
  const lightingFrame: MutableLightingFrameParams = {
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
    espressoBrewing: initialState.espressoBrewing,
    espressoCupReady: initialState.espressoCupReady,
    terraceTubOn: initialState.terraceTubOn,
    wellnessMirrorMode: initialState.wellnessMirrorMode,
    stringLightsOn: initialState.stringLightsOn,
    vinylPlaying: initialState.vinylPlaying,
    pillTakenToday: initialState.pillTakenToday,
    weatherCode: initialState.weather.weatherCode,
    viewMode: initialState.viewMode,
    cameraDistance: 14,
    frontDoorOpen: initialState.frontDoorOpen,
    patioDoorOpen: initialState.patioDoorOpen,
    reducedMotion: initialState.reducedMotion,
  };

  const seasonFrame: MutableSeasonFrameParams = {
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
    espressoBrewing: initialState.espressoBrewing,
    espressoSteamLevel: initialState.espressoSteamLevel,
    cutawayFactor: 0,
    isInterior: initialState.viewMode === 'interior',
    isMobile: initialReducedQuality,
  };

  const initialGameState = gameStore.getState();
  const japanWorldFrame: Mutable<JapanWorldFrameParams> = {
    time: 0,
    dt: 0,
    seasonValue: initialState.seasonValue,
    dayFactor: initialState.dayFactor,
    lanternsLit: initialGameState.lanternsLit,
    onsenSteaming: initialGameState.onsenSteaming,
    matsuriFestival: initialGameState.matsuriFestivalActive,
    collectedCranes: initialGameState.collectedCranes,
    playerPos: initialState.playerPos,
    viewMode: initialState.viewMode,
    isMobile: initialReducedQuality,
    singlePass: initialSinglePass,
    reducedMotion: initialState.reducedMotion,
  };

  const audioFrame: AudioFrameParams = {
    enabled: initialState.audioEnabled,
    seasonValue: initialState.seasonValue,
    fireplaceOn: initialState.fireplaceOn,
    hearthIntensity: initialState.hearthIntensity,
    isInterior: initialState.viewMode === 'interior',
    dayFactor: initialState.dayFactor,
    vinylMood: initialState.vinylMood,
    espressoBrewing: initialState.espressoBrewing,
    terraceTubOn: initialState.terraceTubOn,
  };

  applyQualityMode = (mode: QualityMode): void => {
    if (disposed) return;
    const isMobile = lifecycle.isMobileViewport();
    const singlePass = mode === 'eco';
    const activeTier = lifecycle.getPerfTier();

    if (typeof activePostPipeline.setSinglePass === 'function') {
      activePostPipeline.setSinglePass(singlePass);
      if (!singlePass) {
        activePostPipeline.setBypass(false);
        activePostPipeline.setPerfTier(activeTier, isMobile);
        activePostPipeline.resize(viewportWidth, viewportHeight);
      }
    } else {
      activePostPipeline.setBypass(singlePass);
      if (!singlePass) {
        activePostPipeline.setPerfTier(activeTier, isMobile);
        activePostPipeline.resize(viewportWidth, viewportHeight);
      }
    }

    if (typeof activeLightingRig.setRenderMode === 'function') {
      activeLightingRig.setRenderMode({
        qualityMode: mode,
        isMobile,
        singlePass,
      });
    } else {
      activeLightingRig.setQuality(
        isMobile || singlePass || activeTier !== 'high',
        activeTier,
      );
    }

    if (typeof activeSeasonMaterials.setQualityMode === 'function') {
      activeSeasonMaterials.setQualityMode(mode, isMobile);
    } else {
      notifySeasonMaterialsPerfTier(activeTier, isMobile || singlePass);
    }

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
    cutawayFactor: number,
    cameraDistance: number,
  ): void => {
    const state = store.getState();
    const isMobile = lifecycle.isMobileViewport();
    const qualityMode = state.qualityMode;
    const singlePass = qualityMode === 'eco';
    const isReducedQuality =
      isMobile || singlePass || lifecycle.getPerfTier() !== 'high';
    const isInterior = state.viewMode === 'interior';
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
    if (state.vinylMood === 'rain') {
      targetRainIntensity = Math.max(targetRainIntensity, 0.78);
    }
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
      const blindsRate = state.reducedMotion ? 40 : 6.4;
      const blindsAlpha = 1 - Math.exp(-blindsRate * dt);
      const rainRate = state.reducedMotion ? 40 : 4.5;
      const rainAlpha = 1 - Math.exp(-rainRate * dt);
      smoothedInteriorWarmth +=
        (targetInteriorWarmth - smoothedInteriorWarmth) * alpha;
      smoothedGardenGlow += (targetGardenGlow - smoothedGardenGlow) * alpha;
      smoothedStringLightsGlow +=
        (targetStringLightsGlow - smoothedStringLightsGlow) * alpha;
      smoothedBlindsOpen += (targetBlindsOpen - smoothedBlindsOpen) * blindsAlpha;
      smoothedRainIntensity +=
        (targetRainIntensity - smoothedRainIntensity) * rainAlpha;
    }

    const hearthFlicker = state.reducedMotion
      ? 1
      : 1 +
        0.05 * Math.sin(elapsed * 7.3) +
        0.03 * Math.sin(elapsed * 13.7 + 1.1);
    const fireplaceGlow = clamp01(state.hearthIntensity) * hearthFlicker;

    // 4) Update backdrop, key/rim/hemi/interior point lights, bollard pools, PC screens & HDR emissives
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
    lightingFrame.cutawayFactor = cutawayFactor;
    lightingFrame.isMobile = isReducedQuality;
    lightingFrame.qualityMode = qualityMode;
    lightingFrame.singlePass = singlePass;
    lightingFrame.hearthStage = state.hearthStage;
    lightingFrame.atriumPendantOn = state.atriumPendantOn;
    lightingFrame.espressoBrewing = state.espressoBrewing;
    lightingFrame.espressoCupReady = state.espressoCupReady;
    lightingFrame.terraceTubOn = state.terraceTubOn;
    lightingFrame.wellnessMirrorMode = state.wellnessMirrorMode;
    lightingFrame.stringLightsOn = state.stringLightsOn;
    lightingFrame.vinylPlaying = state.vinylPlaying;
    lightingFrame.pillTakenToday = state.pillTakenToday;
    lightingFrame.weatherCode = state.weather.weatherCode;
    lightingFrame.viewMode = state.viewMode;
    lightingFrame.cameraDistance = cameraDistance;
    lightingFrame.frontDoorOpen = state.frontDoorOpen;
    lightingFrame.patioDoorOpen = state.patioDoorOpen;
    lightingFrame.reducedMotion = state.reducedMotion;
    activeLightingRig.update(lightingFrame);

    // 5) Update 4-season Oklab foliage, Cycles RGB lightmap blending, winter snow & frost/rain glass
    const activePointLights =
      typeof activeLightingRig.getActivePointLightCount === 'function'
        ? activeLightingRig.getActivePointLightCount()
        : singlePass
          ? 1
          : 3;
    seasonFrame.time = elapsed;
    seasonFrame.seasonValue = state.seasonValue;
    seasonFrame.dayFactor = state.dayFactor;
    seasonFrame.interiorWarmth = smoothedInteriorWarmth;
    seasonFrame.fireplaceGlow = fireplaceGlow;
    seasonFrame.gardenGlow = smoothedGardenGlow;
    seasonFrame.blindsOpen = smoothedBlindsOpen;
    seasonFrame.windStrength = state.reducedMotion ? 0.18 : 1.0;
    seasonFrame.rainIntensity = smoothedRainIntensity;
    seasonFrame.cutawayFactor = cutawayFactor;
    seasonFrame.stringLightsGlow = smoothedStringLightsGlow;
    seasonFrame.qualityMode = qualityMode;
    seasonFrame.singleLightBoost =
      singlePass || activePointLights <= 1 ? 0.24 : 0.0;
    activeSeasonMaterials.update(seasonFrame);

    // 6) Update GPU particle systems & Hinoki terrace tub water shader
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
    particlesFrame.espressoBrewing = state.espressoBrewing;
    particlesFrame.espressoSteamLevel = state.espressoSteamLevel;
    particlesFrame.cutawayFactor = cutawayFactor;
    particlesFrame.isInterior = isInterior;
    particlesFrame.isMobile = isReducedQuality;
    activeParticles.update(particlesFrame);

    // 6b) Update 36m×34m Japanese Sanctuary world (glow halos, Koi/Onsen water, steam, Koi, Shishi, Suzu, Cranes)
    if (japanWorld) {
      const gameState = gameStore.getState();
      japanWorldFrame.time = elapsed;
      japanWorldFrame.dt = dt;
      japanWorldFrame.seasonValue = state.seasonValue;
      japanWorldFrame.dayFactor = state.dayFactor;
      japanWorldFrame.lanternsLit = gameState.lanternsLit;
      japanWorldFrame.onsenSteaming = gameState.onsenSteaming;
      japanWorldFrame.matsuriFestival = gameState.matsuriFestivalActive;
      japanWorldFrame.collectedCranes = gameState.collectedCranes;
      japanWorldFrame.playerPos = state.playerPos;
      japanWorldFrame.viewMode = state.viewMode;
      japanWorldFrame.isMobile = isReducedQuality;
      japanWorldFrame.singlePass = singlePass;
      japanWorldFrame.reducedMotion = state.reducedMotion;
      japanWorld.update(japanWorldFrame);
    }
  };

  // 6. Strict 12-Step Frame-Sync rAF Loop (ZERO pin/tether lag, ZERO per-frame heap churn)
  const onFrame = (dt: number, elapsed: number): void => {
    // 1) Step physical simulation (seasons, day/night, hearth, smoke, room telemetry)
    store.stepSimulation(dt);

    // 2) Step navigation (OrbitControls / GTA walk + BVH collision + roof cutaway)
    const navStep = activeNavigation.update(dt);
    const cutawayFactor = navStep.cutawayFactor;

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
    lastFrameNavMoving = navStep.isDragging || camMoved;
    lastFrameCutaway = cutawayFactor;

    // 3) Step 3D prop animations, GTA proximity detection, crane auto-collect & highlights
    activeInteractions.update(dt, elapsed);

    // 3b) Sync active Japanese biome zone, instanced blind slats & far-view LOD (zero alloc)
    const state = store.getState();
    if (japanWorld && state.viewMode === 'interior') {
      const liveZone = resolveJapanZoneAtPoint(
        state.playerPos[0],
        state.playerPos[2],
      );
      if (gameStore.getState().activeZoneId !== liveZone) {
        gameStore.setActiveZone(liveZone);
      }
    }
    const cameraDistance = Math.hypot(
      camera.position.x,
      camera.position.y,
      camera.position.z,
    );
    loadedCabin.syncBlindSlats?.();
    loadedCabin.updateLod?.(state.viewMode, cameraDistance, state.inspectingProp);

    // 4-6) Sync lighting, seasonal shaders & GPU particles in-place
    syncSceneSystems(dt, elapsed, cutawayFactor, cameraDistance);

    // 7) Update procedural Web Audio soundscape (strictly silent until user gesture)
    audioFrame.enabled = state.audioEnabled;
    audioFrame.seasonValue = state.seasonValue;
    audioFrame.fireplaceOn = state.fireplaceOn;
    audioFrame.hearthIntensity = state.hearthIntensity;
    audioFrame.isInterior = state.viewMode === 'interior';
    audioFrame.dayFactor = state.dayFactor;
    audioFrame.vinylMood = state.vinylMood;
    audioFrame.espressoBrewing = state.espressoBrewing;
    audioFrame.terraceTubOn = state.terraceTubOn;
    audio.update(audioFrame);

    // 8) Lock camera world matrix right before rendering & projection
    camera.updateMatrixWorld(true);

    // 9) Render through selective HDR Bloom + AgX Tone Mapping + Vignette pipeline
    activePostPipeline.render(dt);

    // 10) Project 3D pins & SVG Bezier tethers STRICTLY AFTER updateMatrixWorld + render
    activeHotspots.update(camera, viewportWidth, viewportHeight);

    // 11) Sync glassmorphism HUD, telemetry card, prop inspector, proximity prompt & portal modal
    activeHud.update();

    // 12) Sync corner GTA 2-level mini-floorplan radar
    activeMinimap.update();

    // Reveal WebGL canvas & fade out instant-LCP preloader right after first rendered frame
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

    lifecycle.dispose();
    stopWeatherSync();
    activeMinimap.dispose();
    activeHud.dispose();
    activeHotspots.dispose();
    activeInteractions.dispose();
    activeNavigation.dispose();
    activeParticles.dispose();
    activeSeasonMaterials.dispose();
    activeLightingRig.dispose();
    activePostPipeline.dispose();
    audio.dispose();
    if (japanWorld) {
      scene.remove(japanWorld.root);
      japanWorld.dispose();
    }
    gameStore.dispose();
    loadedCabin.dispose();
    renderer.dispose();

    if (window.__cabinApp?.dispose === dispose) {
      delete window.__cabinApp;
    }
  };

  activeDispose = dispose;

  // Pre-warm all WebGL2 scene, shadow-depth & post-processing shaders behind the dark preloader
  // so the very first rAF frame runs smoothly at 60fps with ZERO shader-compile freeze.
  lifecycle.setPreloaderProgress(
    0.88,
    t('preloader.compilingShaders', store.getState().lang),
  );
  syncSceneSystems(
    0,
    0,
    0,
    Math.hypot(camera.position.x, camera.position.y, camera.position.z),
  );
  camera.updateMatrixWorld(true);
  const postReadyPromise =
    typeof activePostPipeline.ensureReady === 'function'
      ? activePostPipeline.ensureReady()
      : Promise.resolve();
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
    return null;
  }
  activePostPipeline.render(0);
  if (typeof requestAnimationFrame === 'function') {
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
  }
  if (disposed) {
    return null;
  }

  lifecycle.setPreloaderProgress(
    0.96,
    t('preloader.ready', store.getState().lang),
  );

  // 7. Expose deterministic read/debug handle for Playwright verification & perf inspection
  const appHandle: CabinAppHandle = {
    store,
    gameStore,
    navigation: activeNavigation,
    interactions: activeInteractions,
    lightingRig: activeLightingRig,
    postPipeline: activePostPipeline,
    seasonMaterials: activeSeasonMaterials,
    particles: activeParticles,
    camera,
    renderer,
    loadedCabin,
    japanWorld,
    scene,
    audio,
    hotspots: activeHotspots,
    hud: activeHud,
    minimap: activeMinimap,
    lifecycle,
    getPerfTier: () => lifecycle.getPerfTier(),
    getQualityMode: () => store.getState().qualityMode,
    setQualityMode: (mode: QualityMode) => {
      lifecycle.notifyActivity();
      lifecycle.setQualityMode(mode);
    },
    getCameraPerspective: () => activeNavigation.getCameraPerspective(),
    setCameraPerspective: (perspective: CameraPerspective) => {
      lifecycle.notifyActivity();
      activeNavigation.setCameraPerspective(perspective);
    },
    getAssetVariant: () =>
      loadedCabin.assetVariant ?? (initialIsMobile ? 'mobile' : 'desktop'),
    getActivePointLightCount: () =>
      typeof activeLightingRig.getActivePointLightCount === 'function'
        ? activeLightingRig.getActivePointLightCount()
        : countScenePointLights(scene),
    isIdleThrottled: () => lifecycle.isIdleThrottled(),
    getTargetFps: () => lifecycle.getTargetFps(),
    triggerHop: () => {
      lifecycle.notifyActivity();
      activeNavigation.triggerHop?.();
    },
    triggerNearbyAction: () => {
      lifecycle.notifyActivity();
      return activeInteractions.triggerNearby();
    },
    capturePostcard,
    dispose,
  };
  window.__cabinApp = appHandle;

  // Start adaptive-DPR / visibility-aware rAF loop
  lifecycle.start(onFrame);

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
