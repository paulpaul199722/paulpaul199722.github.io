import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { EffectComposer } from 'postprocessing';
import type { QualityTier } from '../types/world';

export interface EngineTelemetry {
  calls: number;
  triangles: number;
  programs: number;
  fps: number;
  isIdle: boolean;
  tier: QualityTier;
  dpr: number;
}

export interface EngineFrameContext {
  dt: number;
  elapsed: number;
  frameMs: number;
  isIdle: boolean;
  tier: QualityTier;
}

export interface IslandEngine {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly timer: THREE.Timer;
  getQualityTier: () => QualityTier;
  setQualityTier: (tier: QualityTier) => Promise<QualityTier>;
  resize: (width: number, height: number) => void;
  setDpr: (dpr: number) => void;
  markActive: () => void;
  setBusy: (busy: boolean) => void;
  markShadowDirty: () => void;
  prewarm: (targetScene?: THREE.Scene, targetCamera?: THREE.Camera) => Promise<void>;
  start: (onTick: (frame: EngineFrameContext) => void) => void;
  stop: () => void;
  renderOnce: (dt?: number) => void;
  getTelemetry: () => EngineTelemetry;
  dispose: () => void;
}

const EXPOSURE = 1.05;
const ENV_INTENSITY = 0.68;
const IDLE_MS = 2500;
const IDLE_STEP = 1 / 30;
const ULTRA_DPR_CAP = 2.0;
const ECO_DPR_CAP = 1.5;

function getTierDprCap(tier: QualityTier): number {
  return tier === 'ultra' ? ULTRA_DPR_CAP : ECO_DPR_CAP;
}

function getSafeDeviceDpr(): number {
  if (typeof window === 'undefined' || !Number.isFinite(window.devicePixelRatio)) {
    return 1;
  }
  return Math.max(1, window.devicePixelRatio);
}

/**
 * Detects the default quality tier at boot based on pointer modality, UA, viewport,
 * and optional `?quality=eco|ultra` override.
 */
export function detectDefaultQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'eco';

  const params = new URLSearchParams(window.location.search);
  const override = params.get('quality');
  if (override === 'eco' || override === 'ultra') {
    return override;
  }

  const isCoarse =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const isMobileUa = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  const isCompactTouch = navigator.maxTouchPoints > 1 && window.innerWidth < 1024;

  return isCoarse || isMobileUa || isCompactTouch ? 'eco' : 'ultra';
}

export function createIslandEngine(
  canvas: HTMLCanvasElement,
  initialQuality: QualityTier,
): IslandEngine {
  const deviceDpr = getSafeDeviceDpr();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    powerPreference: initialQuality === 'ultra' ? 'high-performance' : 'default',
    antialias: initialQuality === 'eco' && deviceDpr <= 1.25,
    alpha: false,
    depth: true,
    stencil: false,
    preserveDrawingBuffer: false,
  });

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.info.autoReset = false;

  const gl = renderer.getContext();
  const maxRenderbuffer = (gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number) || 0;
  const hasHalfFloat = Boolean(
    renderer.extensions.get('EXT_color_buffer_half_float'),
  );
  const supportsUltra = maxRenderbuffer >= 4096 && hasHalfFloat;

  let currentTier: QualityTier =
    initialQuality === 'ultra' && supportsUltra ? 'ultra' : 'eco';

  const scene = new THREE.Scene();
  let viewportW = Math.max(1, canvas.clientWidth || window.innerWidth || 1);
  let viewportH = Math.max(1, canvas.clientHeight || window.innerHeight || 1);
  const camera = new THREE.PerspectiveCamera(34, viewportW / viewportH, 0.25, 420);

  const timer = new THREE.Timer();
  if (typeof document !== 'undefined') {
    timer.connect(document);
  }

  let envRenderTarget: THREE.WebGLRenderTarget | null = null;
  let composer: EffectComposer | null = null;
  let tierSwitchEpoch = 0;
  let currentDpr = Math.min(deviceDpr, getTierDprCap(currentTier));
  let shadowDirty = true;
  let contextLost = false;
  let disposed = false;
  let isBusy = false;
  let isIdle = false;
  let lastInputAt = performance.now();
  let lastRenderedAt = performance.now();
  let idleAccum = 0;
  let smoothedFps = 60;
  let lastCalls = 0;
  let lastTriangles = 0;
  let lastPrograms = 0;
  let tickCallback: ((frame: EngineFrameContext) => void) | null = null;

  const frameCtx: EngineFrameContext = {
    dt: 0,
    elapsed: 0,
    frameMs: 16.67,
    isIdle: false,
    tier: currentTier,
  };

  function rebuildEnvironment(): void {
    if (envRenderTarget) {
      envRenderTarget.dispose();
      envRenderTarget = null;
    }
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    envRenderTarget = pmrem.fromScene(room, 0.04);
    scene.environment = envRenderTarget.texture;
    scene.environmentIntensity = ENV_INTENSITY;
    room.dispose();
    pmrem.dispose();
  }

  function disposeComposer(): void {
    if (composer) {
      composer.dispose();
      composer = null;
    }
  }

  function applySurfaceSize(): void {
    camera.aspect = viewportW / viewportH;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(currentDpr);
    if (composer) {
      composer.setSize(viewportW, viewportH, false);
    } else {
      renderer.setSize(viewportW, viewportH, false);
    }
  }

  function resize(width: number, height: number): void {
    viewportW = Math.max(1, Math.round(width));
    viewportH = Math.max(1, Math.round(height));
    const cap = getTierDprCap(currentTier);
    currentDpr = Math.max(1, Math.min(currentDpr, getSafeDeviceDpr(), cap));
    applySurfaceSize();
  }

  function setDpr(dpr: number): void {
    if (!Number.isFinite(dpr)) return;
    const cap = Math.min(getSafeDeviceDpr(), getTierDprCap(currentTier));
    const clamped = Math.max(1, Math.min(dpr, cap));
    if (Math.abs(clamped - currentDpr) < 0.01) return;
    currentDpr = clamped;
    applySurfaceSize();
  }

  async function mountDesktopComposer(epoch: number): Promise<void> {
    const { createDesktopComposer } = await import('./postprocessingVendor');
    if (disposed || contextLost || epoch !== tierSwitchEpoch) return;
    disposeComposer();
    composer = createDesktopComposer(renderer, scene, camera);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.toneMappingExposure = EXPOSURE;
    applySurfaceSize();
  }

  async function setQualityTier(tier: QualityTier): Promise<QualityTier> {
    const resolved: QualityTier =
      tier === 'ultra' && supportsUltra ? 'ultra' : 'eco';
    const epoch = ++tierSwitchEpoch;
    currentTier = resolved;
    currentDpr = Math.min(getSafeDeviceDpr(), getTierDprCap(resolved));

    if (resolved === 'ultra') {
      await mountDesktopComposer(epoch);
    } else {
      disposeComposer();
      renderer.toneMapping = THREE.AgXToneMapping;
      renderer.toneMappingExposure = EXPOSURE;
      applySurfaceSize();
    }

    markShadowDirty();
    markActive();
    return currentTier;
  }

  function markActive(): void {
    lastInputAt = performance.now();
    idleAccum = 0;
    isIdle = false;
  }

  function setBusy(busy: boolean): void {
    isBusy = busy;
    if (busy) {
      markActive();
    }
  }

  function markShadowDirty(): void {
    shadowDirty = true;
    renderer.shadowMap.needsUpdate = true;
  }

  function renderOnce(dt = 0): void {
    if (disposed || contextLost) return;
    if (shadowDirty) {
      renderer.shadowMap.needsUpdate = true;
      shadowDirty = false;
    }
    renderer.info.reset();
    if (composer) {
      composer.render(dt);
    } else {
      renderer.render(scene, camera);
    }
    lastCalls = renderer.info.render.calls;
    lastTriangles = renderer.info.render.triangles;
    lastPrograms = renderer.info.programs?.length ?? 0;
  }

  async function prewarm(
    targetScene: THREE.Scene = scene,
    targetCamera: THREE.Camera = camera,
  ): Promise<void> {
    if (disposed || contextLost) return;
    if (currentTier === 'ultra' && !composer) {
      await mountDesktopComposer(++tierSwitchEpoch);
      if (disposed || contextLost) return;
    }

    await renderer.compileAsync(targetScene, targetCamera);
    if (disposed || contextLost) return;

    renderer.shadowMap.needsUpdate = true;
    shadowDirty = false;
    renderer.info.reset();
    if (composer && targetScene === scene && targetCamera === camera) {
      composer.render(0);
    } else {
      renderer.render(targetScene, targetCamera);
    }
    lastCalls = renderer.info.render.calls;
    lastTriangles = renderer.info.render.triangles;
    lastPrograms = renderer.info.programs?.length ?? 0;
  }

  function handleAnimationFrame(timestamp: number): void {
    if (disposed || contextLost) return;
    if (typeof document !== 'undefined' && document.hidden) return;

    timer.update(timestamp);
    const rawDt = Math.min(Math.max(timer.getDelta(), 0), 0.1);
    const now = performance.now();
    const nextIdle = !isBusy && now - lastInputAt > IDLE_MS;
    isIdle = nextIdle;

    let stepDt = rawDt;
    if (nextIdle) {
      idleAccum += rawDt;
      if (idleAccum < IDLE_STEP) return;
      idleAccum = Math.min(idleAccum - IDLE_STEP, IDLE_STEP * 0.5);
      stepDt = Math.min(Math.max((now - lastRenderedAt) / 1000, 0.004), 0.1);
    }
    lastRenderedAt = now;

    const frameMs = stepDt * 1000;
    const instFps = stepDt > 0.001 ? Math.min(120, 1 / stepDt) : 60;
    smoothedFps += (instFps - smoothedFps) * 0.12;

    frameCtx.dt = stepDt;
    frameCtx.elapsed = timer.getElapsed();
    frameCtx.frameMs = frameMs;
    frameCtx.isIdle = nextIdle;
    frameCtx.tier = currentTier;

    if (tickCallback) {
      tickCallback(frameCtx);
    }
    renderOnce(stepDt);
  }

  function start(onTick: (frame: EngineFrameContext) => void): void {
    if (disposed) return;
    tickCallback = onTick;
    if (currentTier === 'ultra' && !composer && !contextLost) {
      void mountDesktopComposer(++tierSwitchEpoch);
    }
    markActive();
    renderer.setAnimationLoop(handleAnimationFrame);
  }

  function stop(): void {
    tickCallback = null;
    renderer.setAnimationLoop(null);
  }

  function onContextLost(event: Event): void {
    event.preventDefault();
    contextLost = true;
    try {
      disposeComposer();
    } catch {
      composer = null;
    }
  }

  function onContextRestored(): void {
    if (disposed) return;
    contextLost = false;
    rebuildEnvironment();
    applySurfaceSize();
    if (currentTier === 'ultra') {
      void mountDesktopComposer(++tierSwitchEpoch);
    }
    markShadowDirty();
    markActive();
  }

  function getTelemetry(): EngineTelemetry {
    return {
      calls: lastCalls,
      triangles: lastTriangles,
      programs: lastPrograms,
      fps: Math.round(smoothedFps * 10) / 10,
      isIdle,
      tier: currentTier,
      dpr: currentDpr,
    };
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    tierSwitchEpoch += 1;
    stop();
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);
    disposeComposer();
    if (envRenderTarget) {
      envRenderTarget.dispose();
      envRenderTarget = null;
    }
    scene.environment = null;
    timer.disconnect();
    timer.dispose();
    renderer.dispose();
  }

  rebuildEnvironment();
  applySurfaceSize();
  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);

  return {
    renderer,
    scene,
    camera,
    timer,
    getQualityTier: () => currentTier,
    setQualityTier,
    resize,
    setDpr,
    markActive,
    setBusy,
    markShadowDirty,
    prewarm,
    start,
    stop,
    renderOnce,
    getTelemetry,
    dispose,
  };
}
