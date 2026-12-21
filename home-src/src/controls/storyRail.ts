export interface StoryRailController {
  step(delta: -1 | 1): void;
  dispose(): void;
}

export interface StoryRailOptions {
  onToggleZen?: () => void;
}

export type StoryRailCallbacks = StoryRailOptions;

const MIN_STATION = 0;
const MAX_STATION = 6;
const WHEEL_THRESHOLD_PX = 90;
const WHEEL_LOCKOUT_MS = 380;
const WHEEL_GESTURE_RESET_MS = 240;
const DELTA_LINE_PX = 16;
const DELTA_PAGE_PX = 400;

function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object' || !('tagName' in target)) {
    return false;
  }
  const el = target as HTMLElement;
  const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  return Boolean(el.isContentEditable);
}

function normalizeWheelDelta(delta: number, mode: number): number {
  if (mode === 1) return delta * DELTA_LINE_PX;
  if (mode === 2) return delta * DELTA_PAGE_PX;
  return delta;
}

export function createStoryRail(
  railElement: HTMLElement,
  getCurrentStation: () => number,
  onSelectStation: (station: number) => void,
  onEscape: () => void,
  onToggleAudio: () => void,
  options?: StoryRailOptions | (() => void),
): StoryRailController {
  const onToggleZen = typeof options === 'function' ? options : options?.onToggleZen;
  let disposed = false;
  let wheelAccum = 0;
  let lastStepAt = -Infinity;
  let lastWheelAt = 0;

  function step(delta: -1 | 1): void {
    if (disposed) return;
    const current = getCurrentStation();
    const next = Math.max(MIN_STATION, Math.min(MAX_STATION, current + delta));
    if (next !== current) {
      onSelectStation(next);
    }
  }

  function onWheel(e: WheelEvent): void {
    if (disposed) return;
    // Never hijack macOS trackpad pinch-zoom gestures
    if (e.ctrlKey) return;

    e.stopPropagation();
    e.preventDefault();

    const dx = normalizeWheelDelta(e.deltaX, e.deltaMode);
    const dy = normalizeWheelDelta(e.deltaY, e.deltaMode);
    const primary = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
    if (primary === 0) return;

    const now = performance.now();
    if (now - lastStepAt < WHEEL_LOCKOUT_MS) {
      wheelAccum = 0;
      lastWheelAt = now;
      return;
    }

    if (
      now - lastWheelAt > WHEEL_GESTURE_RESET_MS ||
      (wheelAccum !== 0 && Math.sign(primary) !== Math.sign(wheelAccum))
    ) {
      wheelAccum = 0;
    }

    lastWheelAt = now;
    wheelAccum += primary;

    if (Math.abs(wheelAccum) >= WHEEL_THRESHOLD_PX) {
      const dir: -1 | 1 = wheelAccum > 0 ? 1 : -1;
      wheelAccum = 0;
      lastStepAt = now;
      step(dir);
    }
  }

  function onKeyDown(e: KeyboardEvent): void {
    if (disposed) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isEditableTarget(e.target)) return;

    const key = e.key;
    if (key === '0') {
      e.preventDefault();
      onSelectStation(0);
      return;
    }

    if (key.length === 1 && key >= '1' && key <= '7') {
      e.preventDefault();
      onSelectStation(Number(key) - 1);
      return;
    }

    if (key === 'ArrowUp') {
      e.preventDefault();
      step(-1);
      return;
    }

    if (key === 'ArrowDown') {
      e.preventDefault();
      step(1);
      return;
    }

    if (key === 'Escape') {
      if (e.repeat) return;
      e.preventDefault();
      onEscape();
      return;
    }

    if (key === 'm' || key === 'M') {
      if (e.repeat) return;
      e.preventDefault();
      onToggleAudio();
      return;
    }

    if ((key === 'h' || key === 'H') && onToggleZen) {
      if (e.repeat) return;
      e.preventDefault();
      onToggleZen();
    }
  }

  railElement.addEventListener('wheel', onWheel, { passive: false });
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    railElement.removeEventListener('wheel', onWheel);
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onKeyDown);
    }
  }

  return { step, dispose };
}
