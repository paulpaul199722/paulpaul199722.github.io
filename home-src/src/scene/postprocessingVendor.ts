import {
  BlendFunction,
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
} from 'postprocessing';
import * as THREE from 'three';

export type { EffectComposer } from 'postprocessing';

const DESKTOP_EXPOSURE = 1.05;

/**
 * Creates the Desktop Ultra post-processing pipeline (`postprocessing` 6.39.6).
 * Lazily imported ONLY on Desktop Ultra so Mobile Eco downloads 0 B of this chunk.
 * Uses HDR luminance-threshold BloomEffect (never SelectiveBloomEffect).
 */
export function createDesktopComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
): EffectComposer {
  // Disable renderer-side tone mapping to avoid double tone mapping;
  // ToneMappingEffect(AGX) automatically reads renderer.toneMappingExposure.
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = DESKTOP_EXPOSURE;

  const hasHalfFloat = Boolean(
    renderer.extensions.get('EXT_color_buffer_half_float'),
  );
  const maxSamples = renderer.capabilities.maxSamples ?? 0;

  const composer = new EffectComposer(renderer, {
    frameBufferType: hasHalfFloat
      ? THREE.HalfFloatType
      : THREE.UnsignedByteType,
    multisampling: Math.min(4, maxSamples),
    stencilBuffer: false,
  });

  const bloom = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.03,
    mipmapBlur: true,
    intensity: 0.42,
    radius: 0.62,
    levels: 6,
  });

  const toneMapping = new ToneMappingEffect({
    mode: ToneMappingMode.AGX,
  });

  const effectPass = new EffectPass(camera, bloom, toneMapping);
  effectPass.dithering = true;

  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(effectPass);

  return composer;
}
