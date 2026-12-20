export interface QualityGovernor {
  /** Feed active frame duration in ms. Automatically pauses EMA & stepping when isIdle is true. */
  sample: (frameMs: number, isIdle: boolean) => number;
  /** Update the maximum DPR cap (e.g. when switching between Ultra <= 2.0 and Eco <= 1.5). */
  setDprCap: (newCap: number) => void;
  /** Reset EMA and cooldown counters without changing current DPR. */
  reset: () => void;
  /** Current governor-selected DPR value. */
  getCurrentDpr: () => number;
  /** Current 45-frame EMA active frame time in milliseconds. */
  getEmaMs: () => number;
}

const EMA_WINDOW = 45;
const EMA_ALPHA = 2 / (EMA_WINDOW + 1);
const STEP_DOWN_THRESHOLD_MS = 19.5;
const STEP_UP_THRESHOLD_MS = 14.0;
const STEP_DOWN_COOLDOWN_FRAMES = 45;
const STEP_UP_COOLDOWN_FRAMES = 90;
const WARMUP_ACTIVE_FRAMES = 45;
const DPR_MIN = 1.0;
const DPR_STEP = 0.25;
const MAX_VALID_FRAME_MS = 120;

function clampDpr(dpr: number, maxCap: number): number {
  const safeCap = Math.max(DPR_MIN, maxCap);
  if (dpr < DPR_MIN) return DPR_MIN;
  if (dpr > safeCap) return safeCap;
  return dpr;
}

function snapDpr(dpr: number): number {
  return Math.round(dpr * 100) / 100;
}

/**
 * 45-frame EMA active frame-time governor that gently steps DPR down when sustained
 * active frame time exceeds 19.5ms and recovers when below 14ms.
 * Pauses automatically while `isIdle === true` and performs zero heap allocations.
 */
export function createQualityGovernor(
  initialDprCap: number,
  onDprChange: (dpr: number) => void,
): QualityGovernor {
  const deviceDpr =
    typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio)
      ? Math.max(DPR_MIN, window.devicePixelRatio)
      : DPR_MIN;

  let maxDpr = clampDpr(Math.min(deviceDpr, initialDprCap), initialDprCap);
  let currentDpr = snapDpr(maxDpr);
  let emaMs = 16.67;
  let activeSampleCount = 0;
  let framesSinceStep = 0;

  function applyDpr(next: number): void {
    const clamped = snapDpr(clampDpr(next, maxDpr));
    if (Math.abs(clamped - currentDpr) < 0.01) return;
    currentDpr = clamped;
    framesSinceStep = 0;
    onDprChange(currentDpr);
  }

  function sample(frameMs: number, isIdle: boolean): number {
    if (isIdle) {
      return currentDpr;
    }
    if (!Number.isFinite(frameMs) || frameMs <= 0 || frameMs > MAX_VALID_FRAME_MS) {
      return currentDpr;
    }

    activeSampleCount += 1;
    framesSinceStep += 1;
    emaMs += (frameMs - emaMs) * EMA_ALPHA;

    if (activeSampleCount < WARMUP_ACTIVE_FRAMES) {
      return currentDpr;
    }

    if (
      emaMs > STEP_DOWN_THRESHOLD_MS &&
      framesSinceStep >= STEP_DOWN_COOLDOWN_FRAMES &&
      currentDpr > DPR_MIN
    ) {
      applyDpr(currentDpr - DPR_STEP);
      // Re-center EMA slightly so consecutive stepdowns wait for fresh evidence.
      emaMs = 17.0;
    } else if (
      emaMs < STEP_UP_THRESHOLD_MS &&
      framesSinceStep >= STEP_UP_COOLDOWN_FRAMES &&
      currentDpr < maxDpr
    ) {
      applyDpr(currentDpr + DPR_STEP);
      emaMs = 16.0;
    }

    return currentDpr;
  }

  function setDprCap(newCap: number): void {
    const liveDeviceDpr =
      typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio)
        ? Math.max(DPR_MIN, window.devicePixelRatio)
        : DPR_MIN;
    maxDpr = clampDpr(Math.min(liveDeviceDpr, newCap), newCap);
    emaMs = 16.67;
    activeSampleCount = 0;
    framesSinceStep = 0;
    const next = snapDpr(maxDpr);
    if (Math.abs(next - currentDpr) >= 0.01) {
      currentDpr = next;
      onDprChange(currentDpr);
    }
  }

  function reset(): void {
    emaMs = 16.67;
    activeSampleCount = 0;
    framesSinceStep = 0;
  }

  function getCurrentDpr(): number {
    return currentDpr;
  }

  function getEmaMs(): number {
    return emaMs;
  }

  return {
    sample,
    setDprCap,
    reset,
    getCurrentDpr,
    getEmaMs,
  };
}
