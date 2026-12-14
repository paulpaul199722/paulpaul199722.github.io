import * as THREE from 'three';
import type {
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  VignetteEffect,
} from 'postprocessing';

type PostprocessingModule = typeof import('./postprocessingVendor');

let cachedPostModule: PostprocessingModule | null = null;
let postModulePromise: Promise<PostprocessingModule> | null = null;

function loadPostprocessingModule(): Promise<PostprocessingModule> {
  if (cachedPostModule) {
    return Promise.resolve(cachedPostModule);
  }
  if (!postModulePromise) {
    postModulePromise = import('./postprocessingVendor').then((mod) => {
      cachedPostModule = mod;
      return mod;
    });
  }
  return postModulePromise;
}

export type PostQualityTier = 'high' | 'balanced' | 'low';

export interface PostPipelineOptions {
  readonly isMobile?: boolean;
  readonly initialTier?: PostQualityTier;
  readonly singlePass?: boolean;
  readonly exposure?: number;
  readonly bloomIntensity?: number;
  readonly bloomThreshold?: number;
  readonly bloomSmoothing?: number;
  readonly bloomRadius?: number;
  readonly vignetteOffset?: number;
  readonly vignetteDarkness?: number;
}

export interface PostTuningParams {
  readonly exposure?: number;
  readonly bloomIntensity?: number;
  readonly bloomThreshold?: number;
  readonly bloomSmoothing?: number;
  readonly bloomRadius?: number;
  readonly vignetteOffset?: number;
  readonly vignetteDarkness?: number;
}

export interface PostPipeline {
  readonly composer: EffectComposer | null;
  readonly bloomEffect: BloomEffect | null;
  readonly toneMappingEffect: ToneMappingEffect | null;
  readonly vignetteEffect: VignetteEffect | null;
  ensureReady(): Promise<void>;
  render(dt?: number): void;
  resize(width: number, height: number): void;
  setTuning(tuning: PostTuningParams): void;
  setQuality(tier: PostQualityTier, isMobile?: boolean): void;
  setPerfTier(tier: PostQualityTier, isMobile?: boolean): void;
  getQuality(): PostQualityTier;
  getPerfTier(): PostQualityTier;
  getBloomLevels(): number;
  isBloomEnabled(): boolean;
  setSinglePass(enabled: boolean): void;
  isSinglePass(): boolean;
  setBypass(bypass: boolean): void;
  isBypassed(): boolean;
  dispose(): void;
}

const DEFAULT_EXPOSURE = 1.00;
const DEFAULT_BLOOM_INTENSITY = 0.76;
const DEFAULT_BLOOM_THRESHOLD = 1.02;
const DEFAULT_BLOOM_SMOOTHING = 0.28;
const DEFAULT_BLOOM_RADIUS = 0.68;
const DEFAULT_VIGNETTE_OFFSET = 0.32;
const DEFAULT_VIGNETTE_DARKNESS = 0.44;

interface TierConfig {
  readonly multisampling: number;
  readonly bloomEnabled: boolean;
  readonly bloomLevels: number;
  readonly bloomResolutionScale: number;
  readonly luminanceResolutionScale: number;
}

function isHiDpiDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  const dpr = window.devicePixelRatio;
  return Number.isFinite(dpr) && dpr >= 1.5;
}

function resolveTierConfig(
  tier: PostQualityTier,
  isMobile: boolean,
  supportsWebGL2: boolean,
): TierConfig {
  if (tier === 'high') {
    const hiDpi = isHiDpiDisplay();
    return {
      multisampling: !isMobile && supportsWebGL2 && !hiDpi ? 2 : 0,
      bloomEnabled: true,
      bloomLevels: 4,
      bloomResolutionScale: 0.35,
      luminanceResolutionScale: 0.35,
    };
  }
  if (tier === 'balanced') {
    return {
      multisampling: 0,
      bloomEnabled: true,
      bloomLevels: 4,
      bloomResolutionScale: 0.25,
      luminanceResolutionScale: 0.35,
    };
  }
  return {
    multisampling: 0,
    bloomEnabled: false,
    bloomLevels: 0,
    bloomResolutionScale: 0.25,
    luminanceResolutionScale: 0.25,
  };
}

export function createPostPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  opts?: PostPipelineOptions,
): PostPipeline {
  const supportsWebGL2 = renderer.capabilities.isWebGL2;
  let currentIsMobile = opts?.isMobile ?? false;
  let currentTier: PostQualityTier =
    opts?.initialTier ?? (currentIsMobile ? 'balanced' : 'high');
  let singlePass = opts?.singlePass ?? false;
  let bypassed = false;
  let disposed = false;

  let currentExposure = opts?.exposure ?? DEFAULT_EXPOSURE;
  let currentBloomIntensity = opts?.bloomIntensity ?? DEFAULT_BLOOM_INTENSITY;
  let currentBloomThreshold = opts?.bloomThreshold ?? DEFAULT_BLOOM_THRESHOLD;
  let currentBloomSmoothing = opts?.bloomSmoothing ?? DEFAULT_BLOOM_SMOOTHING;
  let currentBloomRadius = opts?.bloomRadius ?? DEFAULT_BLOOM_RADIUS;
  let currentVignetteOffset = opts?.vignetteOffset ?? DEFAULT_VIGNETTE_OFFSET;
  let currentVignetteDarkness = opts?.vignetteDarkness ?? DEFAULT_VIGNETTE_DARKNESS;

  let lastWidth = 0;
  let lastHeight = 0;
  const tmpSize = new THREE.Vector2();

  // Lazily loaded post-processing resources: ZERO static import & ZERO FBO allocation in Eco single-pass!
  let postMod: PostprocessingModule | null = cachedPostModule;
  let composer: EffectComposer | null = null;
  let renderPass: RenderPass | null = null;
  let bloomEffect: BloomEffect | null = null;
  let toneMappingEffect: ToneMappingEffect | null = null;
  let vignetteEffect: VignetteEffect | null = null;
  let effectPass: EffectPass | null = null;
  let lowToneMappingEffect: ToneMappingEffect | null = null;
  let lowVignetteEffect: VignetteEffect | null = null;
  let lowEffectPass: EffectPass | null = null;
  let bloomEnabled = false;
  let composerInitPromise: Promise<void> | null = null;

  const syncRendererToneMapping = (): void => {
    const directSinglePass = singlePass || bypassed || composer === null;
    renderer.toneMapping = directSinglePass
      ? THREE.AgXToneMapping
      : THREE.NoToneMapping;
    renderer.toneMappingExposure = currentExposure;
  };

  const ensureLowEffectPass = (): EffectPass | null => {
    if (!composer || !postMod) return null;
    if (lowEffectPass) return lowEffectPass;
    lowToneMappingEffect = new postMod.ToneMappingEffect({
      mode: postMod.ToneMappingMode.AGX,
    });
    lowVignetteEffect = new postMod.VignetteEffect({
      offset: currentVignetteOffset,
      darkness: currentVignetteDarkness,
    });
    lowEffectPass = new postMod.EffectPass(
      camera,
      lowToneMappingEffect,
      lowVignetteEffect,
    );
    lowEffectPass.renderToScreen = true;
    lowEffectPass.enabled = false;
    composer.addPass(lowEffectPass);
    return lowEffectPass;
  };

  const applyTierToComposer = (): void => {
    if (!composer || !bloomEffect || !effectPass) return;
    const cfg = resolveTierConfig(currentTier, currentIsMobile, supportsWebGL2);
    if (composer.multisampling !== cfg.multisampling) {
      composer.multisampling = cfg.multisampling;
    }

    bloomEnabled = cfg.bloomEnabled;
    if (cfg.bloomEnabled) {
      if (bloomEffect.mipmapBlurPass.levels !== cfg.bloomLevels) {
        bloomEffect.mipmapBlurPass.levels = cfg.bloomLevels;
      }
      if (Math.abs(bloomEffect.resolution.scale - cfg.bloomResolutionScale) > 1e-3) {
        bloomEffect.resolution.scale = cfg.bloomResolutionScale;
      }
      if (
        Math.abs(
          bloomEffect.luminancePass.resolution.scale - cfg.luminanceResolutionScale,
        ) > 1e-3
      ) {
        bloomEffect.luminancePass.resolution.scale = cfg.luminanceResolutionScale;
      }
      effectPass.enabled = true;
      if (lowEffectPass) {
        lowEffectPass.enabled = false;
      }
    } else {
      const lowPass = ensureLowEffectPass();
      effectPass.enabled = false;
      if (lowPass) {
        lowPass.enabled = true;
      }
    }
  };

  const buildComposerFromModule = (mod: PostprocessingModule): void => {
    if (disposed || composer) return;
    postMod = mod;

    const initialConfig = resolveTierConfig(
      currentTier,
      currentIsMobile,
      supportsWebGL2,
    );

    composer = new mod.EffectComposer(renderer, {
      frameBufferType: THREE.HalfFloatType,
      multisampling: initialConfig.multisampling,
    });
    composer.autoRenderToScreen = false;

    renderPass = new mod.RenderPass(scene, camera);
    renderPass.renderToScreen = false;

    bloomEffect = new mod.BloomEffect({
      mipmapBlur: true,
      luminanceThreshold: currentBloomThreshold,
      luminanceSmoothing: currentBloomSmoothing,
      intensity: currentBloomIntensity,
      radius: currentBloomRadius,
      levels: initialConfig.bloomLevels > 0 ? initialConfig.bloomLevels : 4,
      resolutionScale: initialConfig.bloomResolutionScale,
    });
    // Scale luminance extraction down before mipmap blur to cut fill-rate 4x-8x cleanly.
    bloomEffect.luminancePass.resolution.scale =
      initialConfig.luminanceResolutionScale;

    toneMappingEffect = new mod.ToneMappingEffect({
      mode: mod.ToneMappingMode.AGX,
    });

    vignetteEffect = new mod.VignetteEffect({
      offset: currentVignetteOffset,
      darkness: currentVignetteDarkness,
    });

    // Single merged EffectPass: linear HDR Bloom -> AgX Tone Mapping -> subtle Vignette.
    effectPass = new mod.EffectPass(
      camera,
      bloomEffect,
      toneMappingEffect,
      vignetteEffect,
    );
    effectPass.renderToScreen = true;

    composer.addPass(renderPass);
    composer.addPass(effectPass);

    applyTierToComposer();

    if (lastWidth > 0 && lastHeight > 0) {
      composer.setSize(lastWidth, lastHeight, false);
    } else {
      renderer.getSize(tmpSize);
      if (tmpSize.x > 0 && tmpSize.y > 0) {
        composer.setSize(Math.floor(tmpSize.x), Math.floor(tmpSize.y), false);
      }
    }

    syncRendererToneMapping();
  };

  const ensureComposerAsync = (): Promise<void> => {
    if (disposed || singlePass || bypassed) {
      return Promise.resolve();
    }
    if (composer) {
      applyTierToComposer();
      syncRendererToneMapping();
      return Promise.resolve();
    }
    if (cachedPostModule) {
      buildComposerFromModule(cachedPostModule);
      return Promise.resolve();
    }
    if (!composerInitPromise) {
      composerInitPromise = loadPostprocessingModule()
        .then((mod) => {
          composerInitPromise = null;
          if (disposed || singlePass || bypassed) {
            syncRendererToneMapping();
            return;
          }
          buildComposerFromModule(mod);
        })
        .catch((err) => {
          composerInitPromise = null;
          console.warn('[postprocessing] Failed to lazy-load postprocessing module:', err);
          syncRendererToneMapping();
        });
    }
    return composerInitPromise;
  };

  // Initial sync: native AgX until composer is loaded (or permanently in singlePass mode).
  syncRendererToneMapping();
  if (!singlePass) {
    void ensureComposerAsync();
  }

  const ensureReady = (): Promise<void> => {
    if (disposed || singlePass || bypassed) {
      return Promise.resolve();
    }
    return ensureComposerAsync();
  };

  const setQuality = (tier: PostQualityTier, isMobile?: boolean): void => {
    if (disposed) return;
    const nextIsMobile = isMobile ?? currentIsMobile;
    currentTier = tier;
    currentIsMobile = nextIsMobile;

    // Do NOT download or allocate composer when running in true 0-offscreen single-pass mode.
    if (!composer) return;
    applyTierToComposer();
  };

  const setTuning = (tuning: PostTuningParams): void => {
    if (tuning.exposure !== undefined) {
      currentExposure = tuning.exposure;
      renderer.toneMappingExposure = currentExposure;
    }
    if (tuning.bloomIntensity !== undefined) {
      currentBloomIntensity = tuning.bloomIntensity;
      if (bloomEffect) bloomEffect.intensity = currentBloomIntensity;
    }
    if (tuning.bloomThreshold !== undefined) {
      currentBloomThreshold = tuning.bloomThreshold;
      if (bloomEffect) {
        bloomEffect.luminanceMaterial.threshold = currentBloomThreshold;
      }
    }
    if (tuning.bloomSmoothing !== undefined) {
      currentBloomSmoothing = tuning.bloomSmoothing;
      if (bloomEffect) {
        bloomEffect.luminanceMaterial.smoothing = currentBloomSmoothing;
      }
    }
    if (tuning.bloomRadius !== undefined) {
      currentBloomRadius = tuning.bloomRadius;
      if (bloomEffect) {
        bloomEffect.mipmapBlurPass.radius = currentBloomRadius;
      }
    }
    if (tuning.vignetteOffset !== undefined) {
      currentVignetteOffset = tuning.vignetteOffset;
      if (vignetteEffect) vignetteEffect.offset = currentVignetteOffset;
      if (lowVignetteEffect) lowVignetteEffect.offset = currentVignetteOffset;
    }
    if (tuning.vignetteDarkness !== undefined) {
      currentVignetteDarkness = tuning.vignetteDarkness;
      if (vignetteEffect) vignetteEffect.darkness = currentVignetteDarkness;
      if (lowVignetteEffect) {
        lowVignetteEffect.darkness = currentVignetteDarkness;
      }
    }
  };

  const setSinglePass = (enabled: boolean): void => {
    if (disposed) return;
    singlePass = enabled;
    if (!singlePass && !bypassed) {
      void ensureComposerAsync();
    }
    syncRendererToneMapping();
  };

  const setBypass = (bypass: boolean): void => {
    if (disposed) return;
    bypassed = bypass;
    if (!singlePass && !bypassed) {
      void ensureComposerAsync();
    }
    syncRendererToneMapping();
  };

  const render = (dt?: number): void => {
    if (disposed) return;
    if (singlePass || bypassed || !composer) {
      renderer.render(scene, camera);
    } else {
      composer.render(dt);
    }
  };

  const resize = (width: number, height: number): void => {
    if (disposed) return;
    const safeWidth = Math.max(1, Math.floor(width));
    const safeHeight = Math.max(1, Math.floor(height));
    lastWidth = safeWidth;
    lastHeight = safeHeight;
    if (!composer) return;
    const cfg = resolveTierConfig(currentTier, currentIsMobile, supportsWebGL2);
    if (composer.multisampling !== cfg.multisampling) {
      composer.multisampling = cfg.multisampling;
    }
    composer.setSize(safeWidth, safeHeight, false);
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    bloomEffect?.dispose();
    toneMappingEffect?.dispose();
    vignetteEffect?.dispose();
    effectPass?.dispose();
    lowToneMappingEffect?.dispose();
    lowVignetteEffect?.dispose();
    lowEffectPass?.dispose();
    renderPass?.dispose();
    composer?.dispose();
    bloomEffect = null;
    toneMappingEffect = null;
    vignetteEffect = null;
    effectPass = null;
    lowToneMappingEffect = null;
    lowVignetteEffect = null;
    lowEffectPass = null;
    renderPass = null;
    composer = null;
  };

  return {
    get composer() {
      return composer;
    },
    get bloomEffect() {
      return bloomEffect;
    },
    get toneMappingEffect() {
      return toneMappingEffect;
    },
    get vignetteEffect() {
      return vignetteEffect;
    },
    ensureReady,
    render,
    resize,
    setTuning,
    setQuality,
    setPerfTier: setQuality,
    getQuality: () => currentTier,
    getPerfTier: () => currentTier,
    getBloomLevels: () =>
      singlePass || bypassed || !composer || !bloomEnabled || !bloomEffect
        ? 0
        : bloomEffect.mipmapBlurPass.levels,
    isBloomEnabled: () =>
      !singlePass && !bypassed && composer !== null && bloomEnabled,
    setSinglePass,
    isSinglePass: () => singlePass,
    setBypass,
    isBypassed: () => singlePass || bypassed,
    dispose,
  };
}
