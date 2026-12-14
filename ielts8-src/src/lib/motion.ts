import {
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  LazyMotion,
  MotionConfig,
  animate,
  domAnimation,
  domMax,
  m,
  useDragControls,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type MotionProps,
  type MotionStyle,
  type MotionValue,
  type PanInfo,
  type Transition,
  type Variants,
} from 'motion/react';

export {
  AnimatePresence,
  LayoutGroup,
  LazyMotion,
  MotionConfig,
  animate,
  domAnimation,
  domMax,
  m,
  useDragControls,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type MotionProps,
  type MotionStyle,
  type MotionValue,
  type PanInfo,
  type Transition,
  type Variants,
};

type ImportMetaWithEnv = ImportMeta & {
  env?: {
    MODE?: string;
    VITEST?: string | boolean;
  };
};

type GlobalWithProcess = typeof globalThis & {
  process?: {
    env?: Record<string, string | undefined>;
  };
};

const runtimeProcessEnv = (globalThis as GlobalWithProcess).process?.env;

/**
 * True inside Vitest / jsdom test runs so AnimatePresence exit retention
 * never leaves stale dialogs/toasts/collapses in the DOM during synchronous assertions.
 */
export const IS_TEST_ENV: boolean =
  (typeof import.meta !== 'undefined' &&
    ((import.meta as ImportMetaWithEnv).env?.MODE === 'test' ||
      Boolean((import.meta as ImportMetaWithEnv).env?.VITEST))) ||
  Boolean(runtimeProcessEnv?.VITEST || runtimeProcessEnv?.NODE_ENV === 'test');

/** Emil Kowalski × Apple fluid curves (never ease-in on UI, never weak built-in ease-out) */
export const EASE_OUT_EXPO = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

/** Shared duration scale (seconds) — UI controls stay 140–240ms */
export const DUR_PRESS = 0.12;
export const DUR_FAST = 0.16;
export const DUR_BASE = 0.22;
export const DUR_SWAP = 0.2;
export const DUR_SHEET = 0.36;

const SPRING_SNAPPY_CONFIG = {
  stiffness: 420,
  damping: 32,
  mass: 0.8,
} as const;

/** Verified Motion v15 spring presets */
export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  ...SPRING_SNAPPY_CONFIG,
};

/** Shared-layout pill & underline indicator glide (Tabs / Nav / Filters) */
export const SPRING_PILL: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 34,
  mass: 0.85,
};

/** Native iOS bottom sheet spring — brisk initial lift, velvety critically-damped settle */
export const SPRING_SHEET: Transition = {
  type: 'spring',
  stiffness: 410,
  damping: 36,
  mass: 0.85,
};

/** Crisp macOS-style desktop dialog spring — swift arrival, zero wobble */
export const SPRING_DIALOG: Transition = {
  type: 'spring',
  stiffness: 480,
  damping: 34,
  mass: 0.78,
};

/** Rare delight spring — completion stamp, target-word hit, star bounce */
export const SPRING_DELIGHT: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 20,
  mass: 0.9,
};

/** Reduced-motion fallback — gentle opacity transition, no vestibular travel */
export const TRANSITION_REDUCED: Transition = {
  duration: 0.14,
  ease: EASE_OUT_EXPO,
};

export const TRANSITION_FAST: Transition = {
  duration: DUR_FAST,
  ease: EASE_OUT_EXPO,
};

export const TRANSITION_BASE: Transition = {
  duration: DUR_BASE,
  ease: EASE_OUT_EXPO,
};

/** Standard tactile press feedback (scale 0.97) */
export const MOTION_INTERACTION_TAP = {
  scale: 0.97,
} as const;

export type ViewDirection = -1 | 0 | 1;

/**
 * Directional view swap variants for chapter / card / tab-panel transitions.
 * Pass `custom={direction}` (`-1 | 0 | 1`) on both AnimatePresence and the motion element.
 */
export const VIEW_SWAP_VARIANTS: Variants = {
  initial: (direction: ViewDirection = 0) => ({
    opacity: 0,
    x: direction === 0 ? 0 : direction > 0 ? 16 : -16,
  }),
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: DUR_SWAP,
      ease: EASE_OUT_EXPO,
    },
  },
  exit: (direction: ViewDirection = 0) => ({
    opacity: 0,
    x: direction === 0 ? 0 : direction > 0 ? -12 : 12,
    transition: {
      duration: DUR_FAST,
      ease: EASE_OUT_EXPO,
    },
  }),
};

export const VIEW_SWAP_REDUCED_VARIANTS: Variants = {
  initial: { opacity: 0, x: 0 },
  animate: {
    opacity: 1,
    x: 0,
    transition: TRANSITION_REDUCED,
  },
  exit: {
    opacity: 0,
    x: 0,
    transition: { duration: 0.12, ease: EASE_OUT_EXPO },
  },
};

export function getViewSwapVariants(reducedMotion: boolean | null): Variants {
  return reducedMotion ? VIEW_SWAP_REDUCED_VARIANTS : VIEW_SWAP_VARIANTS;
}

/** Capped micro-stagger helper (40ms step, capped at 240ms so long lists never feel sluggish) */
export const STAGGER_STEP = 0.04;
export const STAGGER_MAX_DELAY = 0.24;

export function getStaggerDelay(
  index: number,
  step = STAGGER_STEP,
  maxDelay = STAGGER_MAX_DELAY
): number {
  if (index <= 0) return 0;
  return Math.min(index * step, maxDelay);
}

export interface MotionCollapseProps {
  open: boolean;
  children: ReactNode;
  className?: string;
  initial?: boolean;
}

/**
 * Smooth, interruptible disclosure / collapse primitive.
 * Keeps duration short (200ms) since height animates layout, drops height travel under reduced-motion,
 * and unmounts synchronously inside Vitest so DOM assertions stay deterministic.
 */
export function MotionCollapse({
  open,
  children,
  className,
  initial = false,
}: MotionCollapseProps) {
  const reducedMotion = useReducedMotion();

  if (IS_TEST_ENV) {
    if (!open) return null;
    return createElement('div', { className }, children);
  }

  const content = open
    ? createElement(
        m.div,
        {
          key: 'motion-collapse-body',
          initial: reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 },
          animate: reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 },
          exit: reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 },
          transition: reducedMotion
            ? TRANSITION_REDUCED
            : { duration: DUR_SWAP, ease: EASE_OUT_EXPO },
          style: { overflow: 'hidden' },
          className,
        },
        children
      )
    : null;

  return createElement(AnimatePresence, { initial }, content);
}

export interface MotionPopProps
  extends Omit<HTMLMotionProps<'div'>, 'children' | 'initial' | 'animate' | 'exit' | 'transition'> {
  children: ReactNode;
  /** Optional stagger delay in seconds */
  delay?: number;
  /** Use playful SPRING_DELIGHT (for rare success/celebration moments) */
  delight?: boolean;
  /** Subtle vertical travel on entrance in px (default 6) */
  y?: number;
  /** Starting scale — clamped to >= 0.90 (never scale(0)) */
  initialScale?: number;
}

/**
 * Warm tactile pop-in entrance starting from scale(0.95) + opacity: 0 (never scale(0)).
 */
export function MotionPop({
  children,
  delay = 0,
  delight = false,
  y = 6,
  initialScale = 0.95,
  className,
  ...rest
}: MotionPopProps) {
  const reducedMotion = useReducedMotion();
  const safeScale = Math.min(Math.max(initialScale, 0.9), 1);

  if (IS_TEST_ENV) {
    return createElement(
      m.div,
      {
        initial: false,
        className,
        ...rest,
      },
      children
    );
  }

  const transition: Transition = reducedMotion
    ? { ...TRANSITION_REDUCED, delay }
    : delight
      ? { ...SPRING_DELIGHT, delay }
      : { duration: DUR_BASE, ease: EASE_OUT_EXPO, delay };

  return createElement(
    m.div,
    {
      initial: reducedMotion ? { opacity: 0 } : { opacity: 0, scale: safeScale, y },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: reducedMotion
        ? { opacity: 0, transition: { duration: 0.12, ease: EASE_OUT_EXPO } }
        : {
            opacity: 0,
            scale: 0.97,
            transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
          },
      transition,
      className,
      ...rest,
    },
    children
  );
}

/* ==========================================================================
   Living Folio × Tactile Delight v2 Primitives
   ========================================================================== */

export interface AnimatedNumberProps {
  /** Target numeric value */
  value: number;
  /** Optional formatter receiving the quantized animated value */
  format?: (n: number) => string;
  /** Explicit fixed decimal places; when omitted, inferred from `value` */
  decimals?: number;
  /** Animation duration in seconds (default 0.48) */
  duration?: number;
  className?: string;
}

function inferNumberDecimals(n: number): number {
  if (!Number.isFinite(n) || Number.isInteger(n)) return 0;
  const text = String(n);
  const dotIndex = text.indexOf('.');
  if (dotIndex === -1) return 0;
  return Math.min(text.length - dotIndex - 1, 4);
}

function formatNumericDisplay(
  raw: number,
  decimals: number,
  format?: (n: number) => string
): string {
  const safe = Number.isFinite(raw) ? raw : 0;
  const quantizedRaw =
    decimals > 0 ? Number(safe.toFixed(decimals)) : Math.round(safe);
  const quantized = quantizedRaw === 0 ? 0 : quantizedRaw;
  if (format) {
    return format(quantized);
  }
  return decimals > 0 ? quantized.toFixed(decimals) : String(quantized);
}

/**
 * Smooth, zero-re-render rolling number primitive (480ms EASE_OUT_EXPO).
 * Writes directly to DOM textContent via `motion/react` `animate` + `useMotionValue`,
 * forces `tabular-nums`, and renders the exact final value synchronously under
 * `IS_TEST_ENV` or `prefers-reduced-motion: reduce`.
 */
export function AnimatedNumber({
  value,
  format,
  decimals,
  duration = 0.48,
  className,
}: AnimatedNumberProps) {
  const reducedMotion = useReducedMotion();
  const safeValue = Number.isFinite(value) ? value : 0;
  const effectiveDecimals =
    decimals !== undefined
      ? Math.max(0, Math.min(Math.floor(decimals), 6))
      : inferNumberDecimals(safeValue);
  const instant = IS_TEST_ENV || Boolean(reducedMotion);

  const motionValue = useMotionValue(instant ? safeValue : 0);
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const formatRef = useRef(format);
  formatRef.current = format;

  const initialAnimatedTextRef = useRef<string | null>(null);
  if (initialAnimatedTextRef.current === null) {
    initialAnimatedTextRef.current = formatNumericDisplay(
      instant ? safeValue : 0,
      effectiveDecimals,
      format
    );
  }

  useEffect(() => {
    if (instant) {
      motionValue.set(safeValue);
      return;
    }

    const from = motionValue.get();
    if (from === safeValue) {
      const finalText = formatNumericDisplay(
        safeValue,
        effectiveDecimals,
        formatRef.current
      );
      if (spanRef.current && spanRef.current.textContent !== finalText) {
        spanRef.current.textContent = finalText;
      }
      return;
    }

    const controls = animate(motionValue, safeValue, {
      duration: Math.max(0.12, duration),
      ease: EASE_OUT_EXPO,
      onUpdate(latest) {
        const nextText = formatNumericDisplay(
          latest,
          effectiveDecimals,
          formatRef.current
        );
        if (spanRef.current && spanRef.current.textContent !== nextText) {
          spanRef.current.textContent = nextText;
        }
      },
      onComplete() {
        const finalText = formatNumericDisplay(
          safeValue,
          effectiveDecimals,
          formatRef.current
        );
        if (spanRef.current) {
          spanRef.current.textContent = finalText;
        }
      },
    });

    return () => {
      controls.stop();
    };
  }, [instant, safeValue, effectiveDecimals, duration, motionValue]);

  const displayText = instant
    ? formatNumericDisplay(safeValue, effectiveDecimals, format)
    : initialAnimatedTextRef.current;

  return createElement(
    'span',
    {
      ref: spanRef,
      'data-animated-number': 'true',
      className: ['tabular-nums', className].filter(Boolean).join(' '),
    },
    displayText
  );
}

export type ProgressRingTone = 'pine' | 'ok' | 'warn';

export interface ProgressRingProps {
  /** Progress ratio in 0..1 (values outside are clamped) */
  progress: number;
  /** Outer diameter in px (default 56) */
  size?: number;
  /** Ring stroke thickness in px (default 4.5) */
  strokeWidth?: number;
  /** Semantic accent tone (default 'pine') */
  tone?: ProgressRingTone;
  /** Optional custom class for the background track circle */
  trackClassName?: string;
  /** Centered content (e.g. word count, percentage, seconds) */
  children?: ReactNode;
  /** Optional accessible label; attaches role="progressbar" when provided */
  ariaLabel?: string;
  className?: string;
}

const PROGRESS_RING_TONE_CLASSES: Record<ProgressRingTone, string> = {
  pine: 'stroke-pine-solid',
  ok: 'stroke-status-ok-text',
  warn: 'stroke-status-warn-text',
};

/**
 * Tactile circular SVG progress ring driven by `m.circle` `pathLength` + `SPRING_SNAPPY`.
 * Clamps progress to [0, 1] and gracefully centers optional children.
 */
export function ProgressRing({
  progress,
  size = 56,
  strokeWidth = 4.5,
  tone = 'pine',
  trackClassName,
  children,
  ariaLabel,
  className,
}: ProgressRingProps) {
  const reducedMotion = useReducedMotion();
  const safeProgress = Number.isFinite(progress)
    ? Math.min(Math.max(progress, 0), 1)
    : 0;
  const safeSize = Math.max(size, 16);
  const safeStroke = Math.min(Math.max(strokeWidth, 1), safeSize / 2 - 1);
  const center = safeSize / 2;
  const radius = (safeSize - safeStroke) / 2;
  const percent = Math.round(safeProgress * 100);

  const wrapperProps: Record<string, unknown> = {
    'data-progress-ring': 'true',
    'data-progress': String(percent),
    'data-tone': tone,
    style: { width: safeSize, height: safeSize },
    className: ['relative inline-flex shrink-0 items-center justify-center', className]
      .filter(Boolean)
      .join(' '),
  };

  if (ariaLabel) {
    wrapperProps.role = 'progressbar';
    wrapperProps['aria-label'] = ariaLabel;
    wrapperProps['aria-valuemin'] = 0;
    wrapperProps['aria-valuemax'] = 100;
    wrapperProps['aria-valuenow'] = percent;
  }

  const svgElement = createElement(
    'svg',
    {
      width: safeSize,
      height: safeSize,
      viewBox: `0 0 ${safeSize} ${safeSize}`,
      className: 'block -rotate-90 overflow-visible',
      'aria-hidden': 'true',
    },
    createElement('circle', {
      cx: center,
      cy: center,
      r: radius,
      fill: 'none',
      strokeWidth: safeStroke,
      className: trackClassName || 'stroke-hairline-default',
    }),
    createElement(m.circle, {
      cx: center,
      cy: center,
      r: radius,
      fill: 'none',
      strokeWidth: safeStroke,
      strokeLinecap: 'round',
      initial: IS_TEST_ENV ? false : { pathLength: 0, opacity: 0 },
      animate: {
        pathLength: safeProgress,
        opacity: safeProgress > 0.001 ? 1 : 0,
      },
      transition: reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY,
      className: PROGRESS_RING_TONE_CLASSES[tone],
      ...({ 'data-progress-ring-indicator': 'true' } as Record<string, string>),
    })
  );

  const centerSlot =
    children != null
      ? createElement(
          'span',
          {
            className:
              'pointer-events-none absolute inset-0 flex items-center justify-center tabular-nums',
          },
          children
        )
      : null;

  return createElement('span', wrapperProps, svgElement, centerSlot);
}

export interface AudioWaveformProps {
  /** Whether audio playback / recording is currently active */
  active: boolean;
  /** Number of rounded bars (typically 3 or 5; clamped 3..7, default 3) */
  bars?: number;
  className?: string;
}

const WAVEFORM_REST_SCALES: Record<number, readonly number[]> = {
  3: [0.42, 0.72, 0.48],
  4: [0.36, 0.68, 0.82, 0.44],
  5: [0.34, 0.62, 0.86, 0.58, 0.36],
  6: [0.32, 0.56, 0.82, 0.68, 0.48, 0.34],
  7: [0.3, 0.5, 0.76, 0.9, 0.7, 0.48, 0.32],
};

const WAVEFORM_DELAYS_MS = [-120, -340, -210, -470, -165, -390, -260] as const;

/**
 * Pure-CSS GPU `scaleY()` organic audio equalizer (3 or 5 rounded bars).
 * Runs off the main thread on the compositor and respects `motion-reduce:animate-none`.
 */
export function AudioWaveform({
  active,
  bars = 3,
  className,
}: AudioWaveformProps) {
  const barCount = Math.min(Math.max(Math.round(bars), 3), 7);
  const restScales = WAVEFORM_REST_SCALES[barCount] ?? WAVEFORM_REST_SCALES[3];

  const barElements = Array.from({ length: barCount }, (_, index) => {
    const variantClass = `ui-waveform-bar--v${index % 3}`;
    const restScale = restScales[index] ?? 0.5;
    const delayMs = WAVEFORM_DELAYS_MS[index % WAVEFORM_DELAYS_MS.length];

    return createElement('span', {
      key: index,
      'data-waveform-bar': String(index),
      style: active
        ? {
            animationDelay: `${delayMs}ms`,
            transform: `scaleY(${Math.min(1, restScale + 0.16)})`,
          }
        : { transform: `scaleY(${restScale})` },
      className: [
        'block h-full w-[2.5px] rounded-full bg-current ui-waveform-bar motion-reduce:animate-none',
        active ? `ui-waveform-bar--active ${variantClass}` : 'opacity-60',
      ].join(' '),
    });
  });

  return createElement(
    'span',
    {
      'aria-hidden': 'true',
      'data-audio-waveform': 'true',
      'data-active': active ? 'true' : 'false',
      className: [
        'inline-flex h-4 items-center justify-center gap-[2.5px]',
        className,
      ]
        .filter(Boolean)
        .join(' '),
    },
    ...barElements
  );
}

export type SparkleBurstTone = 'pine' | 'gold' | 'crimson';

export interface SparkleBurstProps {
  /** Incrementing / non-zero trigger key; `0` or empty string stays silent */
  burstKey: number | string;
  /** Semantic editorial color tone (default 'pine') */
  tone?: SparkleBurstTone;
  /** Burst span diameter in px (default 36) */
  size?: number;
  className?: string;
}

interface SparkleRaySpec {
  readonly angle: number;
  readonly length: number;
  readonly delay: number;
  readonly reach: number;
}

/**
 * 6 asymmetrical radial rays: 3 lead rays fire at 0ms, 3 support rays 35ms behind
 * (Emil Kowalski `choreograph` Step 3). Never uses `scale(0)`.
 */
const SPARKLE_RAYS: readonly SparkleRaySpec[] = [
  { angle: -90, length: 7, delay: 0, reach: 1.05 },
  { angle: 30, length: 7, delay: 0, reach: 1.02 },
  { angle: 150, length: 7, delay: 0, reach: 1.04 },
  { angle: -30, length: 5, delay: 0.035, reach: 0.92 },
  { angle: 90, length: 5, delay: 0.035, reach: 0.94 },
  { angle: 210, length: 5, delay: 0.035, reach: 0.92 },
];

const SPARKLE_TONE_CLASSES: Record<SparkleBurstTone, string> = {
  pine: 'text-[var(--sparkle-pine)]',
  gold: 'text-[var(--sparkle-gold)]',
  crimson: 'text-[var(--sparkle-crimson)]',
};

function isActiveBurstKey(key: number | string): boolean {
  if (typeof key === 'number') {
    return Number.isFinite(key) && key !== 0;
  }
  return key.trim().length > 0 && key !== '0';
}

/**
 * Short, crisp 6-ray radial sparkle accent (340ms GPU transform + opacity, pointer-events-none).
 * Auto-clears on completion; silent under `burstKey = 0` or `prefers-reduced-motion: reduce`.
 */
export function SparkleBurst({
  burstKey,
  tone = 'pine',
  size = 36,
  className,
}: SparkleBurstProps) {
  const reducedMotion = useReducedMotion();
  const active = isActiveBurstKey(burstKey);
  const [visibleKey, setVisibleKey] = useState<string | null>(() =>
    active ? String(burstKey) : null
  );

  useEffect(() => {
    if (!active || reducedMotion) {
      setVisibleKey(null);
      return;
    }

    const token = String(burstKey);
    setVisibleKey(token);

    if (typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      setVisibleKey((prev) => (prev === token ? null : prev));
    }, 390);

    return () => {
      window.clearTimeout(timer);
    };
  }, [active, burstKey, reducedMotion]);

  if (!visibleKey || reducedMotion) {
    return null;
  }

  const safeSize = Math.max(size, 20);
  const radius = safeSize / 2;

  const rayNodes = SPARKLE_RAYS.map((ray, index) => {
    const startY = -(radius * 0.42);
    const midY = -(radius * 0.86 * ray.reach);
    const endY = -(radius * 1.12 * ray.reach);

    return createElement(
      'span',
      {
        key: index,
        style: { transform: `rotate(${ray.angle}deg)` },
        className:
          'pointer-events-none absolute left-1/2 top-1/2 h-0 w-0',
      },
      createElement(m.span, {
        initial: IS_TEST_ENV
          ? false
          : { y: startY, scaleY: 0.45, opacity: 0 },
        animate: IS_TEST_ENV
          ? { y: midY, scaleY: 1, opacity: 1 }
          : {
              y: [startY, midY, endY],
              scaleY: [0.45, 1.15, 0.35],
              opacity: [0, 1, 0],
            },
        transition: {
          duration: 0.34,
          delay: ray.delay,
          times: [0, 0.36, 1],
          ease: EASE_OUT_EXPO,
        },
        style: {
          width: 2,
          height: ray.length,
          marginLeft: -1,
          marginTop: -(ray.length / 2),
        },
        className:
          'pointer-events-none block rounded-full bg-current origin-bottom',
        ...({ 'data-sparkle-ray': String(index) } as Record<string, string>),
      })
    );
  });

  return createElement(
    'span',
    {
      key: visibleKey,
      'aria-hidden': 'true',
      'data-sparkle-burst': 'true',
      'data-tone': tone,
      style: { width: safeSize, height: safeSize },
      className: [
        'pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible',
        SPARKLE_TONE_CLASSES[tone],
        className,
      ]
        .filter(Boolean)
        .join(' '),
    },
    ...rayNodes
  );
}

export interface CelebrationConfettiProps {
  /** Activates a single 850ms editorial confetti burst when true */
  active: boolean;
  className?: string;
}

interface ConfettiParticleSpec {
  readonly peakX: number;
  readonly peakY: number;
  readonly endX: number;
  readonly endY: number;
  readonly rotate: number;
  readonly delay: number;
  readonly width: number;
  readonly height: number;
  readonly radius: string;
  readonly colorVar: string;
}

/**
 * 16 deterministic Warm Editorial Folio micro-particles (Oxford Pine, Spruce Mint,
 * Brushed Brass, Warm Parchment) fanning outward from seal center over 850ms.
 */
export const CELEBRATION_CONFETTI_SPECS: readonly ConfettiParticleSpec[] = [
  { peakX: -72, peakY: -54, endX: -88, endY: -16, rotate: -145, delay: 0.0, width: 7, height: 3.5, radius: '1.5px', colorVar: 'var(--pine-solid)' },
  { peakX: -54, peakY: -78, endX: -66, endY: -38, rotate: 120, delay: 0.015, width: 5, height: 5, radius: '1px', colorVar: 'var(--confetti-brass)' },
  { peakX: -32, peakY: -86, endX: -40, endY: -44, rotate: -95, delay: 0.025, width: 6.5, height: 3, radius: '1.5px', colorVar: 'var(--heatmap-floor2)' },
  { peakX: -12, peakY: -92, endX: -16, endY: -52, rotate: 155, delay: 0.01, width: 4.5, height: 4.5, radius: '999px', colorVar: 'var(--confetti-brass)' },
  { peakX: 14, peakY: -90, endX: 18, endY: -50, rotate: -130, delay: 0.02, width: 7, height: 3.5, radius: '1.5px', colorVar: 'var(--pine-solid)' },
  { peakX: 36, peakY: -84, endX: 44, endY: -42, rotate: 110, delay: 0.035, width: 5, height: 5, radius: '1px', colorVar: 'var(--confetti-parchment)' },
  { peakX: 58, peakY: -74, endX: 70, endY: -32, rotate: -160, delay: 0.01, width: 6.5, height: 3, radius: '1.5px', colorVar: 'var(--confetti-brass)' },
  { peakX: 76, peakY: -50, endX: 92, endY: -12, rotate: 135, delay: 0.03, width: 4.5, height: 4.5, radius: '999px', colorVar: 'var(--pine-solid)' },
  { peakX: -84, peakY: -22, endX: -98, endY: 16, rotate: 115, delay: 0.04, width: 6, height: 3, radius: '1.5px', colorVar: 'var(--confetti-parchment)' },
  { peakX: 86, peakY: -18, endX: 100, endY: 20, rotate: -120, delay: 0.045, width: 6, height: 3, radius: '1.5px', colorVar: 'var(--heatmap-floor2)' },
  { peakX: -66, peakY: 12, endX: -78, endY: 46, rotate: -105, delay: 0.05, width: 5, height: 5, radius: '1px', colorVar: 'var(--confetti-brass)' },
  { peakX: 68, peakY: 14, endX: 80, endY: 48, rotate: 125, delay: 0.05, width: 5, height: 5, radius: '1px', colorVar: 'var(--pine-solid)' },
  { peakX: -44, peakY: -42, endX: -54, endY: -4, rotate: 90, delay: 0.03, width: 4, height: 4, radius: '999px', colorVar: 'var(--heatmap-floor2)' },
  { peakX: 46, peakY: -40, endX: 56, endY: -2, rotate: -85, delay: 0.035, width: 4, height: 4, radius: '999px', colorVar: 'var(--confetti-brass)' },
  { peakX: -24, peakY: -58, endX: -28, endY: -18, rotate: 140, delay: 0.055, width: 6, height: 3, radius: '1.5px', colorVar: 'var(--pine-solid)' },
  { peakX: 24, peakY: -56, endX: 30, endY: -16, rotate: -140, delay: 0.055, width: 6, height: 3, radius: '1.5px', colorVar: 'var(--confetti-parchment)' },
];

/**
 * Rare delight-budget celebration burst (16 lightweight GPU particles, 850ms auto-clear).
 * Silently renders nothing in `IS_TEST_ENV`, `prefers-reduced-motion: reduce`, or when inactive.
 */
export function CelebrationConfetti({
  active,
  className,
}: CelebrationConfettiProps) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (IS_TEST_ENV || reducedMotion || !active) {
      setVisible(false);
      return;
    }

    setCycle((c) => c + 1);
    setVisible(true);

    if (typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 860);

    return () => {
      window.clearTimeout(timer);
    };
  }, [active, reducedMotion]);

  if (IS_TEST_ENV || reducedMotion || !active || !visible) {
    return null;
  }

  const particles = CELEBRATION_CONFETTI_SPECS.map((spec, index) => {
    const particleDuration = Math.max(0.72, 0.85 - spec.delay);

    return createElement(m.span, {
      key: `${cycle}-${index}`,
      initial: {
        x: 0,
        y: 0,
        scale: 0.72,
        rotate: 0,
        opacity: 0,
      },
      animate: {
        x: [0, spec.peakX, spec.endX],
        y: [0, spec.peakY, spec.endY],
        scale: [0.72, 1, 0.82],
        rotate: [0, spec.rotate * 0.55, spec.rotate],
        opacity: [0, 1, 0],
      },
      transition: {
        duration: particleDuration,
        delay: spec.delay,
        times: [0, 0.42, 1],
        ease: EASE_OUT_EXPO,
      },
      style: {
        width: spec.width,
        height: spec.height,
        borderRadius: spec.radius,
        backgroundColor: spec.colorVar,
      },
      className: 'pointer-events-none absolute block',
      ...({ 'data-confetti-particle': String(index) } as Record<string, string>),
    });
  });

  return createElement(
    'span',
    {
      'aria-hidden': 'true',
      'data-celebration-confetti': 'true',
      className: [
        'pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible',
        className,
      ]
        .filter(Boolean)
        .join(' '),
    },
    ...particles
  );
}

export interface MagneticHoverHandlers {
  onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  onPointerCancel: () => void;
}

export interface MagneticHoverResult {
  x: MotionValue<number>;
  y: MotionValue<number>;
  style: MotionStyle | undefined;
  onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  onPointerCancel: () => void;
  handlers: MagneticHoverHandlers;
}

function isFineHoverPointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia('(hover: hover) and (pointer: fine)')?.matches);
}

/**
 * Lightweight desktop magnetic hover hook (±3px default) driven by `SPRING_SNAPPY`.
 * Strictly gated to `(hover: hover) and (pointer: fine)` mouse pointers and disabled under
 * `prefers-reduced-motion: reduce` or `IS_TEST_ENV`.
 */
export function useMagneticHover(strength = 3): MagneticHoverResult {
  const reducedMotion = useReducedMotion();
  const safeStrength = Number.isFinite(strength)
    ? Math.min(Math.max(strength, 0), 12)
    : 3;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_SNAPPY_CONFIG);
  const y = useSpring(rawY, SPRING_SNAPPY_CONFIG);

  const finePointerRef = useRef<boolean>(false);

  useEffect(() => {
    if (IS_TEST_ENV || reducedMotion) {
      finePointerRef.current = false;
      rawX.set(0);
      rawY.set(0);
      return;
    }

    finePointerRef.current = isFineHoverPointer();
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!media) return;
    const onChange = (event: MediaQueryListEvent) => {
      finePointerRef.current = event.matches;
      if (!event.matches) {
        rawX.set(0);
        rawY.set(0);
      }
    };
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, [reducedMotion, rawX, rawY]);

  const reset = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (IS_TEST_ENV || reducedMotion || safeStrength === 0) return;
      if (!finePointerRef.current && !isFineHoverPointer()) return;
      if (event.pointerType && event.pointerType !== 'mouse') return;

      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const normX = Math.max(
        -1,
        Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2)
      );
      const normY = Math.max(
        -1,
        Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2)
      );
      rawX.set(normX * safeStrength);
      rawY.set(normY * safeStrength);
    },
    [reducedMotion, safeStrength, rawX, rawY]
  );

  const handlers = useMemo<MagneticHoverHandlers>(
    () => ({
      onPointerMove,
      onPointerLeave: reset,
      onPointerCancel: reset,
    }),
    [onPointerMove, reset]
  );

  const style = useMemo<MotionStyle | undefined>(
    () => (IS_TEST_ENV || reducedMotion ? undefined : { x, y }),
    [reducedMotion, x, y]
  );

  return {
    x,
    y,
    style,
    onPointerMove,
    onPointerLeave: reset,
    onPointerCancel: reset,
    handlers,
  };
}
