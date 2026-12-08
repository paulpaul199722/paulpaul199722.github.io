import * as THREE from 'three';
import {
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from 'postprocessing';

export type PostQualityTier = 'high' | 'balanced' | 'low';

export interface PostPipelineOptions {
  readonly isMobile?: boolean;
  readonly initialTier?: PostQualityTier;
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
  readonly composer: EffectComposer;
  readonly bloomEffect: BloomEffect;
  readonly toneMappingEffect: ToneMappingEffect;
  readonly vignetteEffect: VignetteEffect;
  render(dt?: number): void;
  resize(width: number, height: number): void;
  setTuning(tuning: PostTuningParams): void;
  setQuality(tier: PostQualityTier, isMobile?: boolean): void;
  setPerfTier(tier: PostQualityTier, isMobile?: boolean): void;
  getQuality(): PostQualityTier;
  getPerfTier(): PostQualityTier;
  getBloomLevels(): number;
  isBloomEnabled(): boolean;
  setBypass(bypass: boolean): void;
  isBypassed(): boolean;
  dispose(): void;
}

const DEFAULT_EXPOSURE = 1.08;
const DEFAULT_BLOOM_INTENSITY = 0.78;
const DEFAULT_BLOOM_THRESHOLD = 1.05;
const DEFAULT_BLOOM_SMOOTHING = 0.26;
const DEFAULT_BLOOM_RADIUS = 0.62;
const DEFAULT_VIGNETTE_OFFSET = 0.30;
const DEFAULT_VIGNETTE_DARKNESS = 0.48;

interface TierConfig {
  readonly multisampling: number;
  readonly bloomEnabled: boolean;
  readonly bloomLevels: number;
  readonly bloomResolutionScale: number;
  readonly luminanceResolutionScale: number;
}

function resolveTierConfig(
  tier: PostQualityTier,
  isMobile: boolean,
  supportsWebGL2: boolean,
): TierConfig {
  if (tier === 'high') {
    return {
      multisampling: !isMobile && supportsWebGL2 ? 2 : 0,
      bloomEnabled: true,
      bloomLevels: 5,
      bloomResolutionScale: 0.35,
      luminanceResolutionScale: 0.5,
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
  const initialConfig = resolveTierConfig(
    currentTier,
    currentIsMobile,
    supportsWebGL2,
  );

  // Post-processing handles AgX tone mapping after selective HDR bloom.
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = opts?.exposure ?? DEFAULT_EXPOSURE;

  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
    multisampling: initialConfig.multisampling,
  });
  composer.autoRenderToScreen = false;

  const renderPass = new RenderPass(scene, camera);
  renderPass.renderToScreen = false;

  const bloomEffect = new BloomEffect({
    mipmapBlur: true,
    luminanceThreshold: opts?.bloomThreshold ?? DEFAULT_BLOOM_THRESHOLD,
    luminanceSmoothing: opts?.bloomSmoothing ?? DEFAULT_BLOOM_SMOOTHING,
    intensity: opts?.bloomIntensity ?? DEFAULT_BLOOM_INTENSITY,
    radius: opts?.bloomRadius ?? DEFAULT_BLOOM_RADIUS,
    levels: initialConfig.bloomLevels > 0 ? initialConfig.bloomLevels : 4,
    resolutionScale: initialConfig.bloomResolutionScale,
  });
  // Scale luminance extraction down before mipmap blur to cut fill-rate 4x-8x cleanly.
  bloomEffect.luminancePass.resolution.scale =
    initialConfig.luminanceResolutionScale;

  const toneMappingEffect = new ToneMappingEffect({
    mode: ToneMappingMode.AGX,
  });

  const vignetteEffect = new VignetteEffect({
    offset: opts?.vignetteOffset ?? DEFAULT_VIGNETTE_OFFSET,
    darkness: opts?.vignetteDarkness ?? DEFAULT_VIGNETTE_DARKNESS,
  });

  // Single merged EffectPass: linear HDR Bloom -> AgX Tone Mapping -> subtle Vignette.
  const effectPass = new EffectPass(
    camera,
    bloomEffect,
    toneMappingEffect,
    vignetteEffect,
  );
  effectPass.renderToScreen = true;

  composer.addPass(renderPass);
  composer.addPass(effectPass);

  // Lazily allocated bloom-free pass for 'low' tier: preserves AgX Tone Mapping + Vignette with 0 bloom passes.
  let lowToneMappingEffect: ToneMappingEffect | null = null;
  let lowVignetteEffect: VignetteEffect | null = null;
  let lowEffectPass: EffectPass | null = null;

  const ensureLowEffectPass = (): EffectPass => {
    if (lowEffectPass) return lowEffectPass;
    lowToneMappingEffect = new ToneMappingEffect({
      mode: ToneMappingMode.AGX,
    });
    lowVignetteEffect = new VignetteEffect({
      offset: vignetteEffect.offset,
      darkness: vignetteEffect.darkness,
    });
    lowEffectPass = new EffectPass(
      camera,
      lowToneMappingEffect,
      lowVignetteEffect,
    );
    lowEffectPass.renderToScreen = true;
    lowEffectPass.enabled = false;
    composer.addPass(lowEffectPass);
    return lowEffectPass;
  };

  let bloomEnabled = initialConfig.bloomEnabled;
  if (!bloomEnabled) {
    const lowPass = ensureLowEffectPass();
    effectPass.enabled = false;
    lowPass.enabled = true;
  }

  let bypassed = false;
  let disposed = false;

  const setQuality = (tier: PostQualityTier, isMobile?: boolean): void => {
    if (disposed) return;
    const nextIsMobile = isMobile ?? currentIsMobile;
    currentTier = tier;
    currentIsMobile = nextIsMobile;

    const cfg = resolveTierConfig(tier, nextIsMobile, supportsWebGL2);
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
      lowPass.enabled = true;
    }
  };

  const setTuning = (tuning: PostTuningParams): void => {
    if (tuning.exposure !== undefined) {
      renderer.toneMappingExposure = tuning.exposure;
    }
    if (tuning.bloomIntensity !== undefined) {
      bloomEffect.intensity = tuning.bloomIntensity;
    }
    if (tuning.bloomThreshold !== undefined) {
      bloomEffect.luminanceMaterial.threshold = tuning.bloomThreshold;
    }
    if (tuning.bloomSmoothing !== undefined) {
      bloomEffect.luminanceMaterial.smoothing = tuning.bloomSmoothing;
    }
    if (tuning.bloomRadius !== undefined) {
      bloomEffect.mipmapBlurPass.radius = tuning.bloomRadius;
    }
    if (tuning.vignetteOffset !== undefined) {
      vignetteEffect.offset = tuning.vignetteOffset;
      if (lowVignetteEffect) {
        lowVignetteEffect.offset = tuning.vignetteOffset;
      }
    }
    if (tuning.vignetteDarkness !== undefined) {
      vignetteEffect.darkness = tuning.vignetteDarkness;
      if (lowVignetteEffect) {
        lowVignetteEffect.darkness = tuning.vignetteDarkness;
      }
    }
  };

  const setBypass = (bypass: boolean): void => {
    bypassed = bypass;
    renderer.toneMapping = bypass
      ? THREE.AgXToneMapping
      : THREE.NoToneMapping;
  };

  const render = (dt?: number): void => {
    if (disposed) return;
    if (bypassed) {
      renderer.render(scene, camera);
    } else {
      composer.render(dt);
    }
  };

  const resize = (width: number, height: number): void => {
    if (disposed) return;
    const safeWidth = Math.max(1, Math.floor(width));
    const safeHeight = Math.max(1, Math.floor(height));
    composer.setSize(safeWidth, safeHeight, false);
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    bloomEffect.dispose();
    toneMappingEffect.dispose();
    vignetteEffect.dispose();
    effectPass.dispose();
    lowToneMappingEffect?.dispose();
    lowVignetteEffect?.dispose();
    lowEffectPass?.dispose();
    renderPass.dispose();
    composer.dispose();
  };

  return {
    composer,
    bloomEffect,
    toneMappingEffect,
    vignetteEffect,
    render,
    resize,
    setTuning,
    setQuality,
    setPerfTier: setQuality,
    getQuality: () => currentTier,
    getPerfTier: () => currentTier,
    getBloomLevels: () =>
      bypassed || !bloomEnabled ? 0 : bloomEffect.mipmapBlurPass.levels,
    isBloomEnabled: () => !bypassed && bloomEnabled,
    setBypass,
    isBypassed: () => bypassed,
    dispose,
  };
}
