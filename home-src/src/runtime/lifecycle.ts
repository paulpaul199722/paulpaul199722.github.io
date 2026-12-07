import type * as THREE from 'three';
import type { AreaId } from '../scene/cabinContract';
import type { LightingRig } from '../scene/lighting';
import type { PostPipeline } from '../scene/postprocessing';
import type { CabinState, CabinStore, Lang, ViewMode } from '../state/cabinStore';
import { t } from '../i18n/strings';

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

const FPS_WINDOW_SIZE = 60;
const DEFAULT_FPS_THRESHOLD = 38;
const DEFAULT_MOBILE_BREAKPOINT_PX = 768;
const MAX_DT_SECONDS = 0.05;
const MAX_FPS_SAMPLE_MS = 250;
const INITIAL_WARMUP_FRAMES = 20;
const RESUME_WARMUP_FRAMES = 18;
const DOWNGRADE_COOLDOWN_FRAMES = 90;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * Computes capped devicePixelRatio: `min(dpr, 1.5)` on mobile, `min(dpr, 2.0)` on desktop.
 */
export function computeCappedDpr(
  isMobile: boolean,
  devicePixelRatio = typeof window !== 'undefined' ? window.devicePixelRatio : 1,
): number {
  const safeDpr =
    Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const maxAllowed = isMobile ? 1.5 : 2.0;
  return Math.max(1, Math.min(safeDpr, maxAllowed));
}

function buildDprLadder(maxDpr: number): number[] {
  const ladder: number[] = [Math.round(maxDpr * 100) / 100];
  for (const step of [1.25, 1.0]) {
    const top = ladder[ladder.length - 1]!;
    if (top - step >= 0.05) {
      ladder.push(step);
    }
  }
  if (ladder[ladder.length - 1]! > 1.0) {
    ladder.push(1.0);
  }
  return ladder;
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
 * - Adaptive DPR cap (`1.5` mobile / `2.0` desktop) + rolling 60-frame GPU guard
 * - Live `prefers-reduced-motion` sync into `CabinStore`
 * - Global keyboard shortcuts (`Escape`, `1`–`5`, `V`, `T`, `M`) & `#skip-links-nav` A11y wiring
 */
export function createRuntimeLifecycle(
  options: RuntimeLifecycleOptions,
): RuntimeLifecycle {
  const {
    store,
    mobileBreakpointPx = DEFAULT_MOBILE_BREAKPOINT_PX,
    fpsThreshold = DEFAULT_FPS_THRESHOLD,
    enablePostBypassFallback = true,
  } = options;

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
  let dprLadder = buildDprLadder(computeCappedDpr(isMobile));
  let dprIndex = 0;
  let currentDpr = dprLadder[0]!;
  let resizeQueued = false;

  // Rolling 60-frame FPS circular buffer
  const frameWindow = new Float64Array(FPS_WINDOW_SIZE);
  let windowIdx = 0;
  let windowCount = 0;
  let windowSumMs = 0;
  let warmupRemaining = INITIAL_WARMUP_FRAMES;
  let cooldownFrames = 0;

  const resetFpsTracker = (warmup = RESUME_WARMUP_FRAMES): void => {
    frameWindow.fill(0);
    windowIdx = 0;
    windowCount = 0;
    windowSumMs = 0;
    warmupRemaining = warmup;
  };

  const getAverageFps = (): number => {
    if (windowCount === 0 || windowSumMs <= 0) return 60;
    return (windowCount * 1000) / windowSumMs;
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
    const nextMaxDpr = computeCappedDpr(nextMobile);
    if (nextMobile !== isMobile || Math.abs(nextMaxDpr - dprLadder[0]!) > 0.02) {
      isMobile = nextMobile;
      dprLadder = buildDprLadder(nextMaxDpr);
      dprIndex = Math.min(dprIndex, dprLadder.length - 1);
      currentDpr = dprLadder[dprIndex]!;
      lightingRig?.setQuality(isMobile);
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

  const recordFramePerformance = (rawDtMs: number): void => {
    if (warmupRemaining > 0) {
      warmupRemaining -= 1;
      return;
    }
    if (rawDtMs > MAX_FPS_SAMPLE_MS) {
      // Ignore single GC / shader compile / debugger pause spikes.
      return;
    }

    if (windowCount === FPS_WINDOW_SIZE) {
      windowSumMs -= frameWindow[windowIdx]!;
    } else {
      windowCount += 1;
    }
    frameWindow[windowIdx] = rawDtMs;
    windowSumMs += rawDtMs;
    windowIdx = (windowIdx + 1) % FPS_WINDOW_SIZE;

    if (cooldownFrames > 0) {
      cooldownFrames -= 1;
      return;
    }
    if (windowCount < FPS_WINDOW_SIZE) {
      return;
    }

    const avgFps = getAverageFps();
    if (avgFps >= fpsThreshold) {
      return;
    }

    if (dprIndex < dprLadder.length - 1) {
      dprIndex += 1;
      currentDpr = dprLadder[dprIndex]!;
      applyRendererSize();
      resetFpsTracker(RESUME_WARMUP_FRAMES);
      cooldownFrames = DOWNGRADE_COOLDOWN_FRAMES;
      return;
    }

    if (enablePostBypassFallback && postPipeline && !postPipeline.isBypassed()) {
      postPipeline.setBypass(true);
      lightingRig?.setQuality(true);
      resetFpsTracker(RESUME_WARMUP_FRAMES);
      cooldownFrames = DOWNGRADE_COOLDOWN_FRAMES;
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

  const syncDomFromState = (): void => {
    if (typeof document === 'undefined') return;
    const state = store.getState();
    const html = document.documentElement;

    html.lang = state.lang === 'zh' ? 'zh-Hant-HK' : 'en';
    html.dataset.lang = state.lang;
    html.dataset.season = state.season;
    html.dataset.time = state.timeOfDay;
    document.body?.classList.toggle('has-open-card', state.openCardAreaId !== null);

    const targetCanvas =
      canvas ?? (document.getElementById('cabin-canvas') as HTMLCanvasElement | null);
    targetCanvas?.setAttribute('aria-label', t('hud.canvasAria', state.lang));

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

    const { preloader, statusEl, fallbackCopy } = getPreloaderElements();
    if (preloader) {
      preloader.setAttribute('aria-label', t('preloader.ariaLabel', state.lang));
    }
    if (statusEl && !hasCustomPreloaderStatus && !hasRevealedCanvas) {
      statusEl.textContent = t('preloader.preparing', state.lang);
    }
    if (fallbackCopy && (contextLost || document.body?.classList.contains('webgl-fallback'))) {
      fallbackCopy.textContent = contextLost
        ? t('fallback.webglContextLost', state.lang)
        : t('fallback.webglUnavailable', state.lang);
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

    lightingRig?.setQuality(isMobile);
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
    lightingRig?.setQuality(isMobile);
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
    isMobileViewport: () => isMobile,
    isPaused: () => manuallyPaused || contextLost || (typeof document !== 'undefined' && document.hidden),
    isContextLost: () => contextLost,
    isPostBypassed: () => postPipeline?.isBypassed() ?? false,
    dispose,
  };
}
