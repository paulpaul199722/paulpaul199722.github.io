import type { Transition, Variants } from 'motion/react';

/**
 * Shared GPU-only motion presets (transform and opacity only).
 * Calibrated for calm Washi Editorial pacing — snappy, quiet, interruptible.
 */
export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export const SPRING_GENTLE: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 32,
  mass: 0.9,
};

export const SPRING_PILL: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 36,
  mass: 0.75,
};

export const FADE_UP_VARIANTS: Variants = {
  initial: {
    opacity: 0,
    y: 6,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: EASE_OUT_EXPO,
    },
  },
  exit: {
    opacity: 0,
    y: 4,
    transition: {
      duration: 0.16,
      ease: EASE_OUT_EXPO,
    },
  },
};

export const TOAST_VARIANTS: Variants = {
  initial: {
    opacity: 0,
    y: 10,
    scale: 0.97,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.2,
      ease: EASE_OUT_EXPO,
    },
  },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.98,
    transition: {
      duration: 0.15,
      ease: EASE_OUT_EXPO,
    },
  },
};
