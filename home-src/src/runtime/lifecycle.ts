import type * as THREE from 'three';
import type { AreaId } from '../scene/cabinContract';
import type { LightingRig } from '../scene/lighting';
import type { PostPipeline, PostQualityTier } from '../scene/postprocessing';
import type { CabinState, CabinStore, Lang, ViewMode } from '../state/cabinStore';
import { t } from '../i18n/strings';

export type PerfTier = PostQualityTier;

export interface RenderTargetsPatch {
  readonly canvas?: HTMLCanvasElement | null;
  readonly renderer?: THREE.WebGLRenderer | null;
  readonly postPipeline?: PostPipeline | null;
  readonly lightingRig?: LightingRig | null;
  readonly onResize?: (width: number, height: number, dpr: number) => void;
}

export interface RuntimeLifecycleOptions {
  readonly store: CabinStore;
  readonly canvas?: HTMLCanvasElement | null;
  readonly renderer?: THREE.WebGLRenderer | null;
  readonly postPipeline?: PostPipeline | null;
  readonly lightingRig?: LightingRig | null;
  readonly onFrame?: (dt: number, elapsedSeconds: number) => void;
  readonly onResize?: (width: number, height: number, dpr: number) => void;
  readonly onContextLost?: () => void;
  readonly onContextRestored?: () => void;
  readonly onFocusArea?: (areaId: AreaId) => void;
  readonly onSetViewMode?: (mode: ViewMode) => void;
  readonly onToggleAudio?: (nextEnabled: boolean) => void;
  readonly onEscapeInspect?: () => void;
  readonly onToggleCinemaTour?: () => void;
  readonly onPerfTierChange?: (tier: PerfTier, isMobile: boolean) => void;
  readonly mobileBreakpointPx?: number;
  readonly fpsThreshold?: number;
  readonly enablePostBypassFallback?: boolean;
  readonly autoStart?: boolean;
}

export interface RuntimeLifecycle {
  attachRenderTargets(targets: RenderTargetsPatch): void;
  start(onFrameOverride?: (dt: number, elapsedSeconds: number) => void): void;
  stop(): void;
  pause(): void;
  resume(): void;
  setPreloaderProgress(ratio: number, statusText?: string): void;
  revealCanvas(): void;
  showWebGLFallback(reason?: string): void;
  hideWebGLFallback(): void;
  toggleSkipLinks(open?: boolean): void;
  updateSize(): void;
  getCurrentDpr(): number;
  getAverageFps(): number;
  getEmaFrameMs(): number;
  getPerfTier(): PerfTier;
  setPerfTier(tier: PerfTier): void;
  isMobileViewport(): boolean;
  isPaused(): boolean;
  isContextLost(): boolean;
  isPostBypassed(): boolean;
  dispose(): void;
}

const AREA_BY_DIGIT_KEY: Readonly<Record<string, AreaId>> = {
  '1': 'living',
  '2': 'study',
  '3': 'loft',
  '4': 'wellness',
  '5': 'deck',
};

const VIEW_MODE_CYCLE: readonly ViewMode[] = ['isometric', 'cutaway', 'interior'];

const EMA_WINDOW_FRAMES = 45;
const EMA_ALPHA = 2 / (EMA_WINDOW_FRAMES + 1);
const DEFAULT_MOBILE_BREAKPOINT_PX = 768;
const MAX_DT_SECONDS = 0.05;
const MAX_EMA_SAMPLE_MS = 150;
const MIN_EMA_SAMPLE_MS = 1;
const INITIAL_WARMUP_FRAMES = 24;
const RESUME_WARMUP_FRAMES = 18;
const DOWNGRADE_FRAME_MS = 23.0;
const DOWNGRADE_SUSTAIN_MS = 1500;
const HEAVY_PRESSURE_FRAME_MS = 32.0;
const HEAVY_PRESSURE_SUSTAIN_MS = 1000;
const UPGRADE_FRAME_MS = 17.5;
const UPGRADE_SUSTAIN_MS = 8000;
const MAX_UPGRADE_ATTEMPTS = 2;
const TIER_CHANGE_COOLDOWN_MS = 4000;
const BYPASS_FALLBACK_FRAME_MS = 45.0;
const BYPASS_FALLBACK_SUSTAIN_MS = 3000;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * Computes capped devicePixelRatio for the active performance tier:
 * - Desktop: `1.5` ('high'), `1.25` ('balanced'), `1.0` ('low')
 * - Mobile: `1.35` ('balanced' default / 'high'), `1.0` ('low')
 */
export function computeCappedDpr(
  isMobile: boolean,
  devicePixelRatio = typeof window !== 'undefined' ? window.devicePixelRatio : 1,
  tier?: PerfTier,
): number {
  const safeDpr =
    Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const resolvedTier: PerfTier = tier ?? (isMobile ? 'balanced' : 'high');
  if (resolvedTier === 'low') {
    return 1.0;
  }
  const maxAllowed = isMobile ? 1.35 : resolvedTier === 'high' ? 1.5 : 1.25;
  return Math.max(1, Math.min(safeDpr, maxAllowed));
}

function resolveLangFromDom(): Lang {
  if (typeof document === 'undefined') return 'zh';
  const attr = document.documentElement.dataset.lang;
  return attr === 'en' ? 'en' : 'zh';
}

function getPreloaderElements(): {
  preloader: HTMLElement | null;
  progressBar: HTMLElement | null;
  statusEl: HTMLElement | null;
  fallbackCopy: HTMLElement | null;
} {
  if (typeof document === 'undefined') {
    return { preloader: null, progressBar: null, statusEl: null, fallbackCopy: null };
  }
  const preloader = document.getElementById('lcp-preloader');
  return {
    preloader,
    progressBar: document.getElementById('preloader-progress'),
    statusEl: document.getElementById('preloader-status'),
    fallbackCopy: preloader?.querySelector<HTMLElement>('.lcp-fallback-copy') ?? null,
  };
}

function setSkipTo3dVisible(visible: boolean): void {
  if (typeof document === 'undefined') return;
  const skipTo3d = document.querySelector<HTMLElement>('[data-skip-to-3d]');
  if (!skipTo3d) return;
  skipTo3d.hidden = !visible;
  const parentLi = skipTo3d.closest('li');
  if (parentLi) {
    parentLi.hidden = !visible;
  }
}

/**
 * Updates `#preloader-progress` bar width and optional `#preloader-status` caption.
 */
export function setPreloaderProgress(ratio: number, statusText?: string): void {
  const { preloader, progressBar, statusEl } = getPreloaderElements();
  const clamped = clamp01(ratio);
  const pct = Math.round(clamped * 1000) / 10;

  if (progressBar) {
    progressBar.style.width = `${pct}%`;
  }
  if (preloader) {
    preloader.dataset.progress = String(Math.round(clamped * 100));
  }
  if (statusText !== undefined && statusEl) {
    statusEl.textContent = statusText;
  }
}

/**
 * Reveals the WebGL canvas (`.canvas-ready`) and triggers the 800ms `#lcp-preloader` fade-out
 * (`.preloader-hidden`).
 */
export function revealCanvas(canvasEl?: HTMLCanvasElement | null): void {
  if (typeof document === 'undefined') return;

  const canvas = canvasEl ?? document.getElementById('cabin-canvas');
  const { preloader } = getPreloaderElements();

  document.body?.classList.remove('webgl-fallback');
  if (preloader) {
    preloader.classList.remove('webgl-fallback');
    preloader.classList.add('preloader-hidden');
    preloader.setAttribute('aria-hidden', 'true');
  }
  if (canvas) {
    canvas.classList.add('canvas-ready');
  }

  setSkipTo3dVisible(true);
}

/**
 * Displays the accessible SVG cabin + Quick Links fallback inside `#lcp-preloader`
 * when WebGL2 fails to initialize or loses context.
 */
export function showWebGLFallback(reason?: string, lang?: Lang): void {
  if (typeof document === 'undefined') return;

  const resolvedLang = lang ?? resolveLangFromDom();
  const { preloader, fallbackCopy } = getPreloaderElements();
  const canvas = document.getElementById('cabin-canvas');

  document.body?.classList.add('webgl-fallback');
  if (preloader) {
    preloader.classList.add('webgl-fallback');
    preloader.classList.remove('preloader-hidden');
    preloader.setAttribute('aria-hidden', 'false');
  }
  if (canvas) {
    canvas.classList.remove('canvas-ready');
  }
  if (fallbackCopy) {
    const baseMsg = t('fallback.webglUnavailable', resolvedLang);
    fallbackCopy.textContent =
      reason && reason.trim().length > 0 ? reason.trim() : baseMsg;
  }

  setSkipTo3dVisible(false);
}

/**
 * Hides `.webgl-fallback` mode once WebGL context is restored.
 */
export function hideWebGLFallback(restoreRevealedState = true): void {
  if (typeof document === 'undefined') return;

  const { preloader } = getPreloaderElements();
  const canvas = document.getElementById('cabin-canvas');

  document.body?.classList.remove('webgl-fallback');
  if (preloader) {
    preloader.classList.remove('webgl-fallback');
    if (restoreRevealedState) {
      preloader.classList.add('preloader-hidden');
      preloader.setAttribute('aria-hidden', 'true');
    }
  }
  if (canvas && restoreRevealedState) {
    canvas.classList.add('canvas-ready');
  }

  setSkipTo3dVisible(true);
}

function isTypingElement(target: EventTarget | null): boolean {
  if (!target || typeof HTMLElement === 'undefined') return false;
  if (!(target instanceof HTMLElement)) return false;

  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  if (target.isContentEditable) {
    return true;
  }
  return Boolean(target.closest('[contenteditable="true"]'));
}

/**
 * Creates the runtime lifecycle controller managing:
 * - Instant-LCP preloader progress & 800ms canvas reveal
 * - WebGL2 context loss / restore & inaccessible device fallback
 * - `visibilitychange` battery-saving rAF pause & zero-spike `dt` reset
 * - Adaptive DPR cap (`1.35` mobile / `1.5` desktop) + rolling 45-frame EMA performance governor (`high` / `balanced` / `low`)
 * - Live `prefers-reduced-motion` sync into `CabinStore`
 * - Global keyboard shortcuts (`Escape`, `1`–`5`, `V`, `T`, `M`) & `#skip-links-nav` A11y wiring
 */
export function createRuntimeLifecycle(
  options: RuntimeLifecycleOptions,
): RuntimeLifecycle {
  const {
    store,
    mobileBreakpointPx = DEFAULT_MOBILE_BREAKPOINT_PX,
    enablePostBypassFallback = true,
  } = options;
  const downgradeThresholdMs =
    options.fpsThreshold !== undefined &&
    Number.isFinite(options.fpsThreshold) &&
    options.fpsThreshold > 0
      ? Math.max(18, Math.min(30, 1000 / options.fpsThreshold))
      : DOWNGRADE_FRAME_MS;

  let canvas: HTMLCanvasElement | null =
    options.canvas ??
    (typeof document !== 'undefined'
      ? (document.getElementById('cabin-canvas') as HTMLCanvasElement | null)
      : null);
  let renderer: THREE.WebGLRenderer | null = options.renderer ?? null;
  let postPipeline: PostPipeline | null = options.postPipeline ?? null;
  let lightingRig: LightingRig | null = options.lightingRig ?? null;
  let onFrame = options.onFrame ?? null;
  let onResize = options.onResize ?? null;

  let disposed = false;
  let running = false;
  let manuallyPaused = false;
  let contextLost = false;
  let hasRevealedCanvas = false;
  let hasCustomPreloaderStatus = false;
  let rafId: number | null = null;
  let lastTimeMs: number | null = null;
  let elapsedSeconds = 0;

  // Viewport & Adaptive DPR state
  const detectIsMobile = (): boolean => {
    if (typeof window === 'undefined') return false;
    const narrow = window.innerWidth <= mobileBreakpointPx;
    let coarse = false;
    if (typeof window.matchMedia === 'function') {
      try {
        coarse = window.matchMedia('(pointer: coarse)').matches;
      } catch {
        coarse = false;
      }
    }
    return narrow || (coarse && window.innerWidth <= 1024);
  };

  let isMobile = detectIsMobile();
  let perfTier: PerfTier = isMobile ? 'balanced' : 'high';
  let hasPerfDowngraded = false;
  let currentDpr = computeCappedDpr(isMobile, undefined, perfTier);
  let resizeQueued = false;

  // Rolling 45-frame Exponential Moving Average (EMA) frame-time governor (zero allocation)
  let emaFrameMs = 1000 / 60;
  let emaInitialized = false;
  let warmupRemaining = INITIAL_WARMUP_FRAMES;
  let highPressureMs = 0;
  let heavyPressureMs = 0;
  let recoveryMs = 0;
  let bypassPressureMs = 0;
  let cooldownRemainingMs = 0;
  let upgradeAttempts = 0;

  const resetFpsTracker = (warmup = RESUME_WARMUP_FRAMES): void => {
    emaFrameMs = 1000 / 60;
    emaInitialized = false;
    warmupRemaining = warmup;
    highPressureMs = 0;
    heavyPressureMs = 0;
    recoveryMs = 0;
    bypassPressureMs = 0;
  };

  const getAverageFps = (): number => {
    if (!emaInitialized || emaFrameMs <= 0) return 60;
    return 1000 / emaFrameMs;
  };

  const getEmaFrameMs = (): number => (emaInitialized ? emaFrameMs : 1000 / 60);

  const syncRenderQuality = (): void => {
    postPipeline?.setPerfTier(perfTier, isMobile);
    lightingRig?.setQuality(isMobile || perfTier !== 'high');
    options.onPerfTierChange?.(perfTier, isMobile);
  };

  const applyRendererSize = (): void => {
    if (disposed || typeof window === 'undefined') return;

    const targetCanvas =
      canvas ?? (document.getElementById('cabin-canvas') as HTMLCanvasElement | null);
    const width = Math.max(
      1,
      Math.round(targetCanvas?.clientWidth || window.innerWidth || 1),
    );
    const height = Math.max(
      1,
      Math.round(targetCanvas?.clientHeight || window.innerHeight || 1),
    );

    const nextMobile = detectIsMobile();
    let tierOrDeviceChanged = false;
    if (nextMobile !== isMobile) {
      isMobile = nextMobile;
      if (isMobile && perfTier === 'high') {
        perfTier = 'balanced';
      } else if (!isMobile && !hasPerfDowngraded && perfTier === 'balanced') {
        perfTier = 'high';
      }
      tierOrDeviceChanged = true;
    }

    currentDpr = computeCappedDpr(isMobile, undefined, perfTier);
    if (tierOrDeviceChanged) {
      syncRenderQuality();
    }

    if (renderer) {
      renderer.setPixelRatio(currentDpr);
      renderer.setSize(width, height, false);
    }
    if (postPipeline) {
      postPipeline.resize(width, height);
    }
    onResize?.(width, height, currentDpr);
  };

  const setPerfTierInternal = (
    nextTier: PerfTier,
    fromGovernor: boolean,
    isDowngrade: boolean,
  ): void => {
    if (disposed) return;
    const clampedTier: PerfTier =
      fromGovernor && isMobile && nextTier === 'high' ? 'balanced' : nextTier;
    const changed = clampedTier !== perfTier;
    perfTier = clampedTier;
    if (isDowngrade) {
      hasPerfDowngraded = true;
    }
    if (perfTier !== 'low' && postPipeline?.isBypassed()) {
      postPipeline.setBypass(false);
    }
    currentDpr = computeCappedDpr(isMobile, undefined, perfTier);
    if (changed || !fromGovernor) {
      syncRenderQuality();
      applyRendererSize();
    }
    resetFpsTracker(RESUME_WARMUP_FRAMES);
    cooldownRemainingMs = TIER_CHANGE_COOLDOWN_MS;
  };

  const setPerfTier = (tier: PerfTier): void => {
    setPerfTierInternal(tier, false, false);
  };

  const recordFramePerformance = (rawDtMs: number): void => {
    if (rawDtMs > MAX_EMA_SAMPLE_MS || rawDtMs < MIN_EMA_SAMPLE_MS) {
      // Ignore tab-hidden / GC / debugger pause jumps (> 150ms).
      return;
    }

    if (warmupRemaining > 0) {
      warmupRemaining -= 1;
      return;
    }

    if (!emaInitialized) {
      emaFrameMs = rawDtMs;
      emaInitialized = true;
    } else {
      emaFrameMs += (rawDtMs - emaFrameMs) * EMA_ALPHA;
    }

    if (cooldownRemainingMs > 0) {
      cooldownRemainingMs = Math.max(0, cooldownRemainingMs - rawDtMs);
      return;
    }

    // Step-down pressure checks
    if (emaFrameMs > downgradeThresholdMs) {
      highPressureMs += rawDtMs;
      recoveryMs = 0;
    } else {
      highPressureMs = Math.max(0, highPressureMs - rawDtMs * 2);
    }

    if (emaFrameMs > HEAVY_PRESSURE_FRAME_MS) {
      heavyPressureMs += rawDtMs;
    } else {
      heavyPressureMs = Math.max(0, heavyPressureMs - rawDtMs * 2);
    }

    if (perfTier === 'high') {
      if (highPressureMs >= DOWNGRADE_SUSTAIN_MS) {
        setPerfTierInternal('balanced', true, true);
        return;
      }
      return;
    }

    if (perfTier === 'balanced') {
      if (
        heavyPressureMs >= HEAVY_PRESSURE_SUSTAIN_MS ||
        highPressureMs >= DOWNGRADE_SUSTAIN_MS
      ) {
        setPerfTierInternal('low', true, true);
        return;
      }
      // Conservative step-up on Desktop with wide hysteresis & hard cap (never oscillates)
      if (!isMobile && upgradeAttempts < MAX_UPGRADE_ATTEMPTS) {
        if (emaFrameMs < UPGRADE_FRAME_MS) {
          recoveryMs += rawDtMs;
          if (recoveryMs >= UPGRADE_SUSTAIN_MS) {
            upgradeAttempts += 1;
            setPerfTierInternal('high', true, false);
          }
        } else {
          recoveryMs = 0;
        }
      }
      return;
    }

    // perfTier === 'low': preserve AgX + Vignette; only full-bypass under extreme choke
    if (enablePostBypassFallback && postPipeline && !postPipeline.isBypassed()) {
      if (emaFrameMs > BYPASS_FALLBACK_FRAME_MS) {
        bypassPressureMs += rawDtMs;
        if (bypassPressureMs >= BYPASS_FALLBACK_SUSTAIN_MS) {
          postPipeline.setBypass(true);
          lightingRig?.setQuality(true);
          resetFpsTracker(RESUME_WARMUP_FRAMES);
          cooldownRemainingMs = TIER_CHANGE_COOLDOWN_MS;
          return;
        }
      } else {
        bypassPressureMs = Math.max(0, bypassPressureMs - rawDtMs * 2);
      }
    }

    if (upgradeAttempts < MAX_UPGRADE_ATTEMPTS) {
      if (emaFrameMs < UPGRADE_FRAME_MS) {
        recoveryMs += rawDtMs;
        if (recoveryMs >= UPGRADE_SUSTAIN_MS) {
          upgradeAttempts += 1;
          setPerfTierInternal('balanced', true, false);
        }
      } else {
        recoveryMs = 0;
      }
    }
  };

  // rAF loop control
  const cancelLoop = (): void => {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTimeMs = null;
  };

  const canRunLoop = (): boolean => {
    if (disposed || !running || manuallyPaused || contextLost) return false;
    if (typeof document !== 'undefined' && document.hidden) return false;
    return true;
  };

  const tick = (nowMs: number): void => {
    rafId = null;
    if (!canRunLoop()) return;

    const rawDtMs =
      lastTimeMs === null ? 1000 / 60 : Math.max(0.1, nowMs - lastTimeMs);
    lastTimeMs = nowMs;

    const dt = Math.min(rawDtMs / 1000, MAX_DT_SECONDS);
    elapsedSeconds += dt;

    recordFramePerformance(rawDtMs);
    onFrame?.(dt, elapsedSeconds);

    if (canRunLoop() && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick);
    }
  };

  const scheduleLoop = (): void => {
    if (!canRunLoop() || rafId !== null) return;
    if (typeof requestAnimationFrame !== 'function') return;
    lastTimeMs = null;
    rafId = requestAnimationFrame(tick);
  };

  // WebGL context loss / restore handlers
  let boundCanvas: HTMLCanvasElement | null = null;

  const onWebGLContextLost = (event: Event): void => {
    event.preventDefault();
    contextLost = true;
    cancelLoop();
    const lang = store.getState().lang;
    showWebGLFallback(t('fallback.webglContextLost', lang), lang);
    options.onContextLost?.();
  };

  const onWebGLContextRestored = (): void => {
    contextLost = false;
    hideWebGLFallback(hasRevealedCanvas);
    resetFpsTracker(RESUME_WARMUP_FRAMES);
    syncRenderQuality();
    applyRendererSize();
    options.onContextRestored?.();
    scheduleLoop();
  };

  const bindCanvasListeners = (target: HTMLCanvasElement | null): void => {
    if (boundCanvas === target) return;
    if (boundCanvas) {
      boundCanvas.removeEventListener('webglcontextlost', onWebGLContextLost);
      boundCanvas.removeEventListener('webglcontextrestored', onWebGLContextRestored);
    }
    boundCanvas = target;
    if (boundCanvas) {
      boundCanvas.addEventListener('webglcontextlost', onWebGLContextLost, false);
      boundCanvas.addEventListener(
        'webglcontextrestored',
        onWebGLContextRestored,
        false,
      );
      if (!boundCanvas.hasAttribute('tabindex')) {
        boundCanvas.setAttribute('tabindex', '-1');
      }
    }
  };

  bindCanvasListeners(canvas);

  // Visibility / battery pause handler
  const onVisibilityChange = (): void => {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      cancelLoop();
    } else {
      lastTimeMs = null;
      resetFpsTracker(RESUME_WARMUP_FRAMES);
      scheduleLoop();
    }
  };

  const onPageHide = (): void => {
    cancelLoop();
  };

  const onPageShow = (): void => {
    lastTimeMs = null;
    resetFpsTracker(RESUME_WARMUP_FRAMES);
    scheduleLoop();
  };

  // Viewport resize handling (coalesced cleanly)
  const queueResize = (): void => {
    if (disposed || resizeQueued) return;
    resizeQueued = true;
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        resizeQueued = false;
        applyRendererSize();
      });
    } else {
      resizeQueued = false;
      applyRendererSize();
    }
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver === 'function' && canvas) {
    resizeObserver = new ResizeObserver(queueResize);
    resizeObserver.observe(canvas);
  }

  // Reduced motion live matchMedia sync
  let reducedMotionMq: MediaQueryList | null = null;
  const onReducedMotionChange = (event: MediaQueryListEvent): void => {
    if (disposed) return;
    if (store.getState().reducedMotion !== event.matches) {
      store.setState({ reducedMotion: event.matches });
    }
  };

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (store.getState().reducedMotion !== reducedMotionMq.matches) {
        store.setState({ reducedMotion: reducedMotionMq.matches });
      }
      if (typeof reducedMotionMq.addEventListener === 'function') {
        reducedMotionMq.addEventListener('change', onReducedMotionChange);
      } else if (typeof reducedMotionMq.addListener === 'function') {
        reducedMotionMq.addListener(onReducedMotionChange);
      }
    } catch {
      reducedMotionMq = null;
    }
  }

  // Skip-links A11y wiring & DOM language/theme synchronization
  const skipLinksNav =
    typeof document !== 'undefined'
      ? document.getElementById('skip-links-nav')
      : null;
  const skipLinksTitle =
    skipLinksNav?.querySelector<HTMLElement>('.skip-links-nav__title') ?? null;
  const skipLinksList =
    skipLinksNav?.querySelector<HTMLUListElement>('.skip-links-nav__list') ?? null;

  let injectedSkipLi: HTMLLIElement | null = null;
  let injectedSkipLink: HTMLAnchorElement | null = null;

  const focusCabinStage = (): void => {
    const target =
      canvas ??
      (typeof document !== 'undefined'
        ? (document.getElementById('cabin-canvas') as HTMLCanvasElement | null)
        : null);
    target?.focus({ preventScroll: true });
  };

  const toggleSkipLinks = (open?: boolean): void => {
    if (!skipLinksNav) return;
    const next = open ?? !skipLinksNav.classList.contains('is-open');
    skipLinksNav.classList.toggle('is-open', next);
    if (next) {
      const firstLink = skipLinksNav.querySelector<HTMLElement>(
        '.skip-links-nav__link:not([hidden])',
      );
      firstLink?.focus({ preventScroll: true });
    }
  };

  const onSkipTo3dClick = (event: MouseEvent): void => {
    event.preventDefault();
    skipLinksNav?.classList.remove('is-open');
    focusCabinStage();
  };

  if (skipLinksList) {
    const existing = skipLinksList.querySelector<HTMLAnchorElement>('[data-skip-to-3d]');
    if (existing) {
      injectedSkipLink = existing;
    } else if (typeof document !== 'undefined') {
      injectedSkipLi = document.createElement('li');
      injectedSkipLink = document.createElement('a');
      injectedSkipLink.className = 'skip-links-nav__link';
      injectedSkipLink.href = '#cabin-canvas';
      injectedSkipLink.setAttribute('data-skip-to-3d', 'true');
      injectedSkipLink.hidden = contextLost;
      injectedSkipLi.hidden = contextLost;
      injectedSkipLi.appendChild(injectedSkipLink);
      skipLinksList.insertBefore(injectedSkipLi, skipLinksList.firstChild);
    }
    injectedSkipLink?.addEventListener('click', onSkipTo3dClick);
  }

  const onSkipNavKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    skipLinksNav?.classList.remove('is-open');
    event.preventDefault();
    event.stopPropagation();
    focusCabinStage();
  };

  const onSkipNavFocusOut = (event: FocusEvent): void => {
    if (!skipLinksNav) return;
    const nextFocus = event.relatedTarget as Node | null;
    if (!nextFocus || !skipLinksNav.contains(nextFocus)) {
      skipLinksNav.classList.remove('is-open');
    }
  };

  skipLinksNav?.addEventListener('keydown', onSkipNavKeyDown);
  skipLinksNav?.addEventListener('focusout', onSkipNavFocusOut);

  let lastDomLang: Lang | null = null;
  let lastDomSeason: CabinState['season'] | null = null;
  let lastDomTimeOfDay: CabinState['timeOfDay'] | null = null;
  let lastHasOpenCard: boolean | null = null;
  let lastCanvasEl: HTMLCanvasElement | null = null;
  let lastCanvasLang: Lang | null = null;
  let lastFallbackLang: Lang | null = null;
  let lastFallbackContextLost: boolean | null = null;

  const syncDomFromState = (): void => {
    if (typeof document === 'undefined') return;
    const state = store.getState();
    const html = document.documentElement;

    if (lastDomSeason !== state.season) {
      lastDomSeason = state.season;
      html.dataset.season = state.season;
    }
    if (lastDomTimeOfDay !== state.timeOfDay) {
      lastDomTimeOfDay = state.timeOfDay;
      html.dataset.time = state.timeOfDay;
    }
    const hasOpenCard = state.openCardAreaId !== null;
    if (lastHasOpenCard !== hasOpenCard) {
      lastHasOpenCard = hasOpenCard;
      document.body?.classList.toggle('has-open-card', hasOpenCard);
    }

    const targetCanvas =
      canvas ?? (document.getElementById('cabin-canvas') as HTMLCanvasElement | null);
    if (targetCanvas && (lastCanvasEl !== targetCanvas || lastCanvasLang !== state.lang)) {
      lastCanvasEl = targetCanvas;
      lastCanvasLang = state.lang;
      targetCanvas.setAttribute('aria-label', t('hud.canvasAria', state.lang));
    }

    if (lastDomLang !== state.lang) {
      lastDomLang = state.lang;
      html.lang = state.lang === 'zh' ? 'zh-Hant-HK' : 'en';
      html.dataset.lang = state.lang;

      if (skipLinksNav) {
        skipLinksNav.setAttribute('aria-label', t('skipLinks.ariaLabel', state.lang));
        if (skipLinksTitle) {
          skipLinksTitle.textContent = t('skipLinks.title', state.lang);
        }
        if (injectedSkipLink) {
          injectedSkipLink.textContent = t('skipLinks.skipTo3d', state.lang);
        }
        const supportLink = skipLinksNav.querySelector<HTMLAnchorElement>(
          'a[href="/support/"]',
        );
        if (supportLink) {
          supportLink.textContent = t('skipLinks.support', state.lang);
        }
      }

      const { preloader, statusEl } = getPreloaderElements();
      if (preloader) {
        preloader.setAttribute('aria-label', t('preloader.ariaLabel', state.lang));
      }
      if (statusEl && !hasCustomPreloaderStatus && !hasRevealedCanvas) {
        statusEl.textContent = t('preloader.preparing', state.lang);
      }
    }

    const isFallbackVisible =
      contextLost || Boolean(document.body?.classList.contains('webgl-fallback'));
    if (
      isFallbackVisible &&
      (lastFallbackLang !== state.lang || lastFallbackContextLost !== contextLost)
    ) {
      const { fallbackCopy } = getPreloaderElements();
      if (fallbackCopy) {
        lastFallbackLang = state.lang;
        lastFallbackContextLost = contextLost;
        fallbackCopy.textContent = contextLost
          ? t('fallback.webglContextLost', state.lang)
          : t('fallback.webglUnavailable', state.lang);
      }
    }
  };

  syncDomFromState();
  const unsubscribeStore = store.subscribe(syncDomFromState);

  // Global keyboard shortcuts (Escape, 1-5, V, M)
  const onWindowKeyDown = (event: KeyboardEvent): void => {
    if (disposed || event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const state = store.getState();
    const portalModalRoot =
      typeof document !== 'undefined'
        ? document.getElementById('portal-modal-root')
        : null;
    const isPortalModalOpen =
      state.portalModalProp !== null ||
      Boolean(portalModalRoot?.classList.contains('is-open'));

    if (event.key === 'Escape') {
      if (event.repeat) return;

      if (skipLinksNav?.classList.contains('is-open')) {
        skipLinksNav.classList.remove('is-open');
        focusCabinStage();
        event.preventDefault();
        return;
      }

      if (isPortalModalOpen) {
        store.setState({ portalModalProp: null });
        if (
          typeof document !== 'undefined' &&
          (!document.activeElement ||
            document.activeElement === document.body ||
            portalModalRoot?.contains(document.activeElement))
        ) {
          focusCabinStage();
        }
        event.preventDefault();
        return;
      }

      // v2 priority: exit close-up prop inspector or stop cinema tour before card/interior fallback
      const v2State = state as CabinState & {
        readonly inspectingProp?: unknown;
        readonly cinemaTourActive?: boolean;
      };
      const isInspecting =
        v2State.inspectingProp !== null && v2State.inspectingProp !== undefined;
      const isTourActive = Boolean(v2State.cinemaTourActive);

      if (isInspecting) {
        if (options.onEscapeInspect) {
          options.onEscapeInspect();
        } else {
          (store.setState as (patch: Record<string, unknown>) => void)({
            inspectingProp: null,
          });
        }
        event.preventDefault();
        return;
      }

      if (isTourActive) {
        if (options.onToggleCinemaTour) {
          options.onToggleCinemaTour();
        } else if (options.onEscapeInspect) {
          options.onEscapeInspect();
        } else {
          (store.setState as (patch: Record<string, unknown>) => void)({
            cinemaTourActive: false,
          });
        }
        event.preventDefault();
        return;
      }

      if (state.openCardAreaId !== null) {
        const closedArea = state.openCardAreaId;
        const activeInsideCard =
          typeof document !== 'undefined' &&
          document.activeElement instanceof Node &&
          Boolean(document.getElementById('card-root')?.contains(document.activeElement));

        store.setState({ openCardAreaId: null });

        if (activeInsideCard && typeof document !== 'undefined') {
          const pin =
            document.querySelector<HTMLElement>(
              `#hotspots-root [data-area-id="${closedArea}"]:not(.is-hidden)`,
            ) ??
            document.querySelector<HTMLElement>(
              '#hotspots-root button:not(.is-hidden)',
            );
          if (pin) {
            pin.focus({ preventScroll: true });
          } else {
            focusCabinStage();
          }
        }
        event.preventDefault();
        return;
      }

      if (state.viewMode === 'interior') {
        if (options.onSetViewMode) {
          options.onSetViewMode('isometric');
        } else {
          store.setViewMode('isometric');
        }
        event.preventDefault();
      }
      return;
    }

    if (event.repeat || isPortalModalOpen || isTypingElement(event.target)) {
      return;
    }

    // 1..5 -> Quick-focus areas (living, study, loft, wellness, deck)
    const areaId = AREA_BY_DIGIT_KEY[event.key];
    if (areaId) {
      event.preventDefault();
      if (options.onFocusArea) {
        options.onFocusArea(areaId);
      } else {
        store.setState({
          activeAreaId: areaId,
          openCardAreaId: areaId,
        });
      }
      return;
    }

    const lower = event.key.toLowerCase();

    // V -> Cycle view modes (isometric -> cutaway -> interior)
    if (lower === 'v') {
      event.preventDefault();
      const currentIdx = VIEW_MODE_CYCLE.indexOf(state.viewMode);
      const nextMode =
        VIEW_MODE_CYCLE[(currentIdx + 1) % VIEW_MODE_CYCLE.length] ?? 'isometric';
      if (options.onSetViewMode) {
        options.onSetViewMode(nextMode);
      } else {
        store.setViewMode(nextMode);
      }
      return;
    }

    // T -> Toggle 4-Season Cinema Tour
    if (lower === 't') {
      event.preventDefault();
      if (options.onToggleCinemaTour) {
        options.onToggleCinemaTour();
      } else {
        const v2State = state as CabinState & {
          readonly cinemaTourActive?: boolean;
        };
        (store.setState as (patch: Record<string, unknown>) => void)({
          cinemaTourActive: !v2State.cinemaTourActive,
        });
      }
      return;
    }

    // M -> Toggle Web Audio seasonal soundscape (counts as a valid user gesture)
    if (lower === 'm') {
      event.preventDefault();
      const nextAudio = !state.audioEnabled;
      if (options.onToggleAudio) {
        options.onToggleAudio(nextAudio);
      } else {
        store.setState({ audioEnabled: nextAudio, vinylPlaying: nextAudio });
      }
    }
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('resize', queueResize, { passive: true });
    window.visualViewport?.addEventListener('resize', queueResize, { passive: true });
    window.addEventListener('keydown', onWindowKeyDown);
  }

  // Public API implementation
  const attachRenderTargets = (targets: RenderTargetsPatch): void => {
    if (disposed) return;

    if (targets.canvas !== undefined) {
      canvas = targets.canvas;
      bindCanvasListeners(canvas);
      if (resizeObserver && canvas) {
        resizeObserver.disconnect();
        resizeObserver.observe(canvas);
      }
    }
    if (targets.renderer !== undefined) {
      renderer = targets.renderer;
    }
    if (targets.postPipeline !== undefined) {
      postPipeline = targets.postPipeline;
    }
    if (targets.lightingRig !== undefined) {
      lightingRig = targets.lightingRig;
    }
    if (targets.onResize !== undefined) {
      onResize = targets.onResize;
    }

    syncRenderQuality();
    applyRendererSize();
  };

  const start = (
    onFrameOverride?: (dt: number, elapsedSeconds: number) => void,
  ): void => {
    if (disposed) return;
    if (onFrameOverride) {
      onFrame = onFrameOverride;
    }
    running = true;
    manuallyPaused = false;
    applyRendererSize();
    scheduleLoop();
  };

  const stop = (): void => {
    running = false;
    manuallyPaused = false;
    cancelLoop();
  };

  const pause = (): void => {
    manuallyPaused = true;
    cancelLoop();
  };

  const resume = (): void => {
    if (disposed) return;
    manuallyPaused = false;
    resetFpsTracker(RESUME_WARMUP_FRAMES);
    scheduleLoop();
  };

  const instanceSetPreloaderProgress = (ratio: number, statusText?: string): void => {
    if (statusText !== undefined) {
      hasCustomPreloaderStatus = true;
    }
    setPreloaderProgress(ratio, statusText);
  };

  const instanceRevealCanvas = (): void => {
    hasRevealedCanvas = true;
    revealCanvas(canvas);
  };

  const instanceShowWebGLFallback = (reason?: string): void => {
    showWebGLFallback(reason, store.getState().lang);
  };

  const instanceHideWebGLFallback = (): void => {
    hideWebGLFallback(hasRevealedCanvas);
  };

  // Apply initial DPR/sizing if renderer was supplied upfront
  if (renderer) {
    syncRenderQuality();
    applyRendererSize();
  }

  // Auto-start loop when `onFrame` is passed directly unless `autoStart: false`
  if (onFrame && options.autoStart !== false) {
    start();
  }

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    running = false;
    cancelLoop();

    unsubscribeStore();
    bindCanvasListeners(null);
    resizeObserver?.disconnect();
    resizeObserver = null;

    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('resize', queueResize);
      window.visualViewport?.removeEventListener('resize', queueResize);
      window.removeEventListener('keydown', onWindowKeyDown);
    }

    if (reducedMotionMq) {
      if (typeof reducedMotionMq.removeEventListener === 'function') {
        reducedMotionMq.removeEventListener('change', onReducedMotionChange);
      } else if (typeof reducedMotionMq.removeListener === 'function') {
        reducedMotionMq.removeListener(onReducedMotionChange);
      }
      reducedMotionMq = null;
    }

    skipLinksNav?.removeEventListener('keydown', onSkipNavKeyDown);
    skipLinksNav?.removeEventListener('focusout', onSkipNavFocusOut);
    injectedSkipLink?.removeEventListener('click', onSkipTo3dClick);
    injectedSkipLi?.remove();
  };

  return {
    attachRenderTargets,
    start,
    stop,
    pause,
    resume,
    setPreloaderProgress: instanceSetPreloaderProgress,
    revealCanvas: instanceRevealCanvas,
    showWebGLFallback: instanceShowWebGLFallback,
    hideWebGLFallback: instanceHideWebGLFallback,
    toggleSkipLinks,
    updateSize: applyRendererSize,
    getCurrentDpr: () => currentDpr,
    getAverageFps,
    getEmaFrameMs,
    getPerfTier: () => perfTier,
    setPerfTier,
    isMobileViewport: () => isMobile,
    isPaused: () => manuallyPaused || contextLost || (typeof document !== 'undefined' && document.hidden),
    isContextLost: () => contextLost,
    isPostBypassed: () => postPipeline?.isBypassed() ?? false,
    dispose,
  };
}
