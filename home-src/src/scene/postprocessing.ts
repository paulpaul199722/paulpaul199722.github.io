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

export interface PostPipelineOptions {
  readonly isMobile?: boolean;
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
  setBypass(bypass: boolean): void;
  isBypassed(): boolean;
  dispose(): void;
}

const DEFAULT_EXPOSURE = 1.08;
const DEFAULT_BLOOM_INTENSITY = 0.78;
const DEFAULT_BLOOM_THRESHOLD = 1.08;
const DEFAULT_BLOOM_SMOOTHING = 0.26;
const DEFAULT_BLOOM_RADIUS = 0.62;
const DEFAULT_VIGNETTE_OFFSET = 0.30;
const DEFAULT_VIGNETTE_DARKNESS = 0.48;

export function createPostPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  opts?: PostPipelineOptions,
): PostPipeline {
  const isMobile = opts?.isMobile ?? false;
  const supportsWebGL2 = renderer.capabilities.isWebGL2;
  const multisampling = isMobile || !supportsWebGL2 ? 0 : 4;

  // Post-processing handles AgX tone mapping after selective HDR bloom.
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = opts?.exposure ?? DEFAULT_EXPOSURE;

  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
    multisampling,
  });

  const renderPass = new RenderPass(scene, camera);

  const bloomEffect = new BloomEffect({
    mipmapBlur: true,
    luminanceThreshold: opts?.bloomThreshold ?? DEFAULT_BLOOM_THRESHOLD,
    luminanceSmoothing: opts?.bloomSmoothing ?? DEFAULT_BLOOM_SMOOTHING,
    intensity: opts?.bloomIntensity ?? DEFAULT_BLOOM_INTENSITY,
    radius: opts?.bloomRadius ?? DEFAULT_BLOOM_RADIUS,
    resolutionScale: 0.5,
  });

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

  composer.addPass(renderPass);
  composer.addPass(effectPass);

  let bypassed = false;
  let disposed = false;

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
    }
    if (tuning.vignetteDarkness !== undefined) {
      vignetteEffect.darkness = tuning.vignetteDarkness;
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
    setBypass,
    isBypassed: () => bypassed,
    dispose,
  };
}
