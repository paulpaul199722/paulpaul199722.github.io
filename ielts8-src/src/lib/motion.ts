import { createElement, type ReactNode } from 'react';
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
  useTransform,
  type HTMLMotionProps,
  type MotionProps,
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
  useTransform,
  type HTMLMotionProps,
  type MotionProps,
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

/** Verified Motion v15 spring presets */
export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

/** Shared-layout pill & underline indicator glide (Tabs / Nav / Filters) */
export const SPRING_PILL: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 34,
  mass: 0.85,
};

/** Critically damped sheet/modal spring — smooth settle, zero jittery wobble */
export const SPRING_SHEET: Transition = {
  type: 'spring',
  stiffness: 360,
  damping: 34,
  mass: 0.9,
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
