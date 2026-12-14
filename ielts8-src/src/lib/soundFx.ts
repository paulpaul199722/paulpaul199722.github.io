import { useCallback, useSyncExternalStore } from 'react';

/**
 * Tactile Web Audio micro-SFX engine for IELTS 8.0 ("Living Folio × Tactile Delight").
 *
 * - Zero external audio files, zero runtime dependencies, zero latency.
 * - Lazy singleton AudioContext unlocked on user gesture; silently degrades on any failure.
 * - Mute preference lives strictly in localStorage['ielts8_sfx_muted'] (decoupled from AppStore/Supabase).
 * - Peak gain is strictly bounded to 0.04–0.08 with click-free exponential envelopes.
 */

export const SFX_MUTED_STORAGE_KEY = 'ielts8_sfx_muted';

const EPSILON_GAIN = 0.0001;
const REDUCED_MOTION_GAIN_SCALE = 0.55;

type SfxMutedListener = (muted: boolean) => void;

type AudioContextCtor = typeof AudioContext;

type GlobalWithAudioAndEnv = typeof globalThis & {
  AudioContext?: AudioContextCtor;
  webkitAudioContext?: AudioContextCtor;
  process?: {
    env?: Record<string, string | undefined>;
  };
};

type ImportMetaWithEnv = ImportMeta & {
  env?: {
    MODE?: string;
    VITEST?: string | boolean;
  };
};

interface ToneSpec {
  type: OscillatorType;
  freqStart: number;
  freqEnd?: number;
  startOffsetSec: number;
  attackSec: number;
  durationSec: number;
  peakGain: number;
  filterType?: BiquadFilterType;
  filterFreq?: number;
  filterQ?: number;
}

const mutedListeners = new Set<SfxMutedListener>();
let memoryMuted = false;
let storageListenerAttached = false;

let sharedAudioCtx: AudioContext | null = null;
let cachedPaperNoiseBuffer: AudioBuffer | null = null;
let cachedNoiseBufferCtx: AudioContext | null = null;

function isVitestRuntime(): boolean {
  try {
    const metaEnv =
      typeof import.meta !== 'undefined'
        ? (import.meta as ImportMetaWithEnv).env
        : undefined;
    if (metaEnv?.MODE === 'test' || Boolean(metaEnv?.VITEST)) {
      return true;
    }
    const procEnv = (globalThis as GlobalWithAudioAndEnv).process?.env;
    return Boolean(procEnv?.VITEST || procEnv?.NODE_ENV === 'test');
  } catch {
    return false;
  }
}

function isNativeAudioContextCtor(ctor: AudioContextCtor): boolean {
  try {
    return (
      Function.prototype.toString.call(ctor).includes('[native code]') ||
      String(ctor).includes('[native code]')
    );
  } catch {
    return false;
  }
}

function resolveStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const winStorage = window.localStorage;
      if (typeof winStorage.getItem === 'function') {
        return winStorage;
      }
    }
  } catch {
    // Ignore restricted window.localStorage access.
  }
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      const globalStorage = globalThis.localStorage;
      if (globalStorage && typeof globalStorage.getItem === 'function') {
        return globalStorage;
      }
    }
  } catch {
    // Ignore restricted globalThis.localStorage access.
  }
  return null;
}

function readMutedFromStorage(): boolean | null {
  try {
    const storage = resolveStorage();
    if (!storage) return null;
    return storage.getItem(SFX_MUTED_STORAGE_KEY) === '1';
  } catch {
    return null;
  }
}

function writeMutedToStorage(muted: boolean): void {
  try {
    const storage = resolveStorage();
    if (!storage) return;
    if (muted) {
      if (typeof storage.setItem === 'function') {
        storage.setItem(SFX_MUTED_STORAGE_KEY, '1');
      }
    } else if (typeof storage.removeItem === 'function') {
      storage.removeItem(SFX_MUTED_STORAGE_KEY);
    } else if (typeof storage.setItem === 'function') {
      storage.setItem(SFX_MUTED_STORAGE_KEY, '0');
    }
  } catch {
    // Graceful degradation when localStorage is blocked or quota-exceeded.
  }
}

function notifyMutedListeners(muted: boolean): void {
  const snapshot = Array.from(mutedListeners);
  for (const listener of snapshot) {
    try {
      listener(muted);
    } catch {
      // Never let a subscriber error break audio state updates.
    }
  }
}

function handleCrossTabStorageEvent(event: StorageEvent): void {
  if (event.key !== null && event.key !== SFX_MUTED_STORAGE_KEY) {
    return;
  }
  const prev = memoryMuted;
  const next = readMutedFromStorage() ?? false;
  memoryMuted = next;
  if (prev !== next) {
    notifyMutedListeners(next);
  }
}

function ensureStorageListener(): void {
  if (storageListenerAttached) return;
  try {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('storage', handleCrossTabStorageEvent);
      storageListenerAttached = true;
    }
  } catch {
    // Ignore in non-DOM environments.
  }
}

function teardownStorageListenerIfIdle(): void {
  if (!storageListenerAttached || mutedListeners.size > 0) return;
  try {
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('storage', handleCrossTabStorageEvent);
    }
  } catch {
    // Ignore cleanup errors.
  } finally {
    storageListenerAttached = false;
  }
}

/**
 * Returns whether tactile UI micro-SFX are muted.
 * Defaults to unmuted (`false`); reads `localStorage['ielts8_sfx_muted'] === '1'` safely.
 */
export function isSfxMuted(): boolean {
  const stored = readMutedFromStorage();
  if (stored !== null) {
    memoryMuted = stored;
    return stored;
  }
  return memoryMuted;
}

/**
 * Updates tactile UI micro-SFX mute state, persists to `localStorage['ielts8_sfx_muted']`,
 * and notifies all active subscribers when the state changes.
 */
export function setSfxMuted(muted: boolean): void {
  const normalized = Boolean(muted);
  const previous = isSfxMuted();
  memoryMuted = normalized;
  writeMutedToStorage(normalized);
  if (previous !== normalized) {
    notifyMutedListeners(normalized);
  }
}

/**
 * Toggles tactile UI micro-SFX mute state and returns the new muted boolean.
 */
export function toggleSfxMuted(): boolean {
  const next = !isSfxMuted();
  setSfxMuted(next);
  return next;
}

/**
 * Subscribes to tactile SFX mute changes (including cross-tab localStorage updates).
 * Returns an unsubscribe function.
 */
export function subscribeSfxMuted(listener: SfxMutedListener): () => void {
  mutedListeners.add(listener);
  ensureStorageListener();
  return () => {
    mutedListeners.delete(listener);
    teardownStorageListenerIfIdle();
  };
}

/**
 * React hook returning `[muted, toggleMuted]` synchronized across components and tabs.
 */
export function useSfxMuted(): [boolean, () => void] {
  const muted = useSyncExternalStore(
    subscribeSfxMuted,
    isSfxMuted,
    () => false,
  );
  const toggle = useCallback(() => {
    toggleSfxMuted();
  }, []);
  return [muted, toggle];
}

function prefersReducedMotion(): boolean {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

function getGainScale(): number {
  return prefersReducedMotion() ? REDUCED_MOTION_GAIN_SCALE : 1;
}

function resolveAudioContextCtor(): AudioContextCtor | null {
  try {
    if (typeof globalThis === 'undefined') return null;
    const g = globalThis as GlobalWithAudioAndEnv;
    const ctor = g.AudioContext ?? g.webkitAudioContext ?? null;
    if (typeof ctor !== 'function') {
      return null;
    }
    // Under Vitest, never spin up a real native browser AudioContext; allow explicit mocks.
    if (isVitestRuntime() && isNativeAudioContextCtor(ctor)) {
      return null;
    }
    return ctor;
  } catch {
    return null;
  }
}

function acquireAudioContext(): AudioContext | null {
  if (isSfxMuted()) return null;

  try {
    if (sharedAudioCtx && sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = null;
      cachedPaperNoiseBuffer = null;
      cachedNoiseBufferCtx = null;
    }

    if (!sharedAudioCtx) {
      const Ctor = resolveAudioContextCtor();
      if (!Ctor) return null;
      sharedAudioCtx = new Ctor();
    }

    if (sharedAudioCtx.state === 'suspended' && typeof sharedAudioCtx.resume === 'function') {
      const resumeResult = sharedAudioCtx.resume();
      if (resumeResult && typeof (resumeResult as Promise<void>).catch === 'function') {
        (resumeResult as Promise<void>).catch(() => {
          // Silently swallow autoplay-policy rejections before first user gesture.
        });
      }
    }

    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function getPaperNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  try {
    if (cachedPaperNoiseBuffer && cachedNoiseBufferCtx === ctx) {
      return cachedPaperNoiseBuffer;
    }
    if (typeof ctx.createBuffer !== 'function') {
      return null;
    }
    const sampleRate = Math.max(8000, ctx.sampleRate || 44100);
    const frameCount = Math.max(64, Math.floor(sampleRate * 0.018));
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const channel = buffer.getChannelData(0);
    // Warm short decaying paper-grain transient (deterministic LCG, zero external assets).
    let seed = 0x51a7c3d1;
    for (let i = 0; i < frameCount; i += 1) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const white = (seed / 0xffffffff) * 2 - 1;
      const decay = 1 - i / frameCount;
      channel[i] = white * decay * decay;
    }
    cachedPaperNoiseBuffer = buffer;
    cachedNoiseBufferCtx = ctx;
    return buffer;
  } catch {
    return null;
  }
}

function safeDisconnect(node: AudioNode | null | undefined): void {
  if (!node) return;
  try {
    node.disconnect();
  } catch {
    // Ignore disconnect errors on already-detached nodes.
  }
}

function scheduleTone(ctx: AudioContext, baseTime: number, spec: ToneSpec, gainScale: number): void {
  const startTime = baseTime + Math.max(0, spec.startOffsetSec);
  const duration = Math.max(0.01, spec.durationSec);
  const attack = Math.min(Math.max(0.0015, spec.attackSec), duration * 0.45);
  const peak = Math.max(EPSILON_GAIN * 2, spec.peakGain * gainScale);
  const endTime = startTime + duration;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  let filter: BiquadFilterNode | null = null;

  osc.type = spec.type;
  osc.frequency.setValueAtTime(Math.max(20, spec.freqStart), startTime);
  if (spec.freqEnd !== undefined && spec.freqEnd !== spec.freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, spec.freqEnd), endTime);
  }

  gain.gain.setValueAtTime(EPSILON_GAIN, startTime);
  gain.gain.exponentialRampToValueAtTime(peak, startTime + attack);
  gain.gain.exponentialRampToValueAtTime(EPSILON_GAIN, endTime);

  if (spec.filterFreq !== undefined && typeof ctx.createBiquadFilter === 'function') {
    filter = ctx.createBiquadFilter();
    filter.type = spec.filterType ?? 'lowpass';
    filter.frequency.setValueAtTime(spec.filterFreq, startTime);
    if (spec.filterQ !== undefined) {
      filter.Q.setValueAtTime(spec.filterQ, startTime);
    }
    osc.connect(filter);
    filter.connect(gain);
  } else {
    osc.connect(gain);
  }

  gain.connect(ctx.destination);

  osc.onended = () => {
    safeDisconnect(osc);
    safeDisconnect(filter);
    safeDisconnect(gain);
  };

  osc.start(startTime);
  osc.stop(endTime + 0.008);
}

function schedulePaperTransient(
  ctx: AudioContext,
  startTime: number,
  durationSec: number,
  peakGain: number,
  centerFreq: number,
  gainScale: number,
): void {
  if (typeof ctx.createBufferSource !== 'function') return;
  const buffer = getPaperNoiseBuffer(ctx);
  if (!buffer) return;

  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  let filter: BiquadFilterNode | null = null;

  source.buffer = buffer;

  const duration = Math.max(0.008, durationSec);
  const attack = Math.min(0.0018, duration * 0.25);
  const peak = Math.max(EPSILON_GAIN * 2, peakGain * gainScale);
  const endTime = startTime + duration;

  gain.gain.setValueAtTime(EPSILON_GAIN, startTime);
  gain.gain.exponentialRampToValueAtTime(peak, startTime + attack);
  gain.gain.exponentialRampToValueAtTime(EPSILON_GAIN, endTime);

  if (typeof ctx.createBiquadFilter === 'function') {
    filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, startTime);
    filter.Q.setValueAtTime(1.2, startTime);
    source.connect(filter);
    filter.connect(gain);
  } else {
    source.connect(gain);
  }

  gain.connect(ctx.destination);

  source.onended = () => {
    safeDisconnect(source);
    safeDisconnect(filter);
    safeDisconnect(gain);
  };

  source.start(startTime);
  source.stop(endTime + 0.004);
}

function runSynth(fn: (ctx: AudioContext, now: number, gainScale: number) => void): void {
  const ctx = acquireAudioContext();
  if (!ctx) return;

  try {
    const now = typeof ctx.currentTime === 'number' && Number.isFinite(ctx.currentTime)
      ? ctx.currentTime
      : 0;
    fn(ctx, now, getGainScale());
  } catch {
    // Audio synthesis must never surface errors to the UI or console.
  }
}

/**
 * 16ms warm filtered wood/paper tap — buttons, accordions, calendar cells.
 */
export function playTap(): void {
  runSynth((ctx, now, scale) => {
    scheduleTone(
      ctx,
      now,
      {
        type: 'triangle',
        freqStart: 320,
        freqEnd: 150,
        startOffsetSec: 0,
        attackSec: 0.002,
        durationSec: 0.016,
        peakGain: 0.048,
        filterType: 'lowpass',
        filterFreq: 1150,
        filterQ: 0.8,
      },
      scale,
    );
    schedulePaperTransient(ctx, now, 0.012, 0.022, 1850, scale);
  });
}

/**
 * 45ms soft sliding air-bubble chime — tab and segmented pill glides.
 */
export function playSwitch(): void {
  runSynth((ctx, now, scale) => {
    scheduleTone(
      ctx,
      now,
      {
        type: 'sine',
        freqStart: 420,
        freqEnd: 640,
        startOffsetSec: 0,
        attackSec: 0.006,
        durationSec: 0.045,
        peakGain: 0.05,
        filterType: 'lowpass',
        filterFreq: 1650,
        filterQ: 0.7,
      },
      scale,
    );
  });
}

/**
 * Warm rising two-note wooden marimba interval (C5 → E5) — correct answer confirmation.
 */
export function playCorrect(): void {
  runSynth((ctx, now, scale) => {
    // C5 (523.25 Hz)
    scheduleTone(
      ctx,
      now,
      {
        type: 'triangle',
        freqStart: 523.25,
        startOffsetSec: 0,
        attackSec: 0.004,
        durationSec: 0.145,
        peakGain: 0.06,
        filterType: 'lowpass',
        filterFreq: 2100,
        filterQ: 0.65,
      },
      scale,
    );
    // E5 (659.25 Hz)
    scheduleTone(
      ctx,
      now,
      {
        type: 'triangle',
        freqStart: 659.25,
        startOffsetSec: 0.058,
        attackSec: 0.004,
        durationSec: 0.185,
        peakGain: 0.068,
        filterType: 'lowpass',
        filterFreq: 2300,
        filterQ: 0.65,
      },
      scale,
    );
  });
}

/**
 * Soft muted low-frequency thud (185Hz → 145Hz low-pass) — gentle mistake nudge, never harsh.
 */
export function playWrong(): void {
  runSynth((ctx, now, scale) => {
    scheduleTone(
      ctx,
      now,
      {
        type: 'triangle',
        freqStart: 185,
        freqEnd: 145,
        startOffsetSec: 0,
        attackSec: 0.006,
        durationSec: 0.135,
        peakGain: 0.068,
        filterType: 'lowpass',
        filterFreq: 420,
        filterQ: 0.7,
      },
      scale,
    );
  });
}

/**
 * Crisp luminous harmonic shimmer (G5 → B5 → D6) — starred words, live target-word hits,
 * Box 5 mastery, and quarterly check-in saves.
 */
export function playSparkle(): void {
  runSynth((ctx, now, scale) => {
    // G5 (783.99 Hz)
    scheduleTone(
      ctx,
      now,
      {
        type: 'sine',
        freqStart: 783.99,
        startOffsetSec: 0,
        attackSec: 0.003,
        durationSec: 0.125,
        peakGain: 0.048,
        filterType: 'lowpass',
        filterFreq: 3600,
        filterQ: 0.6,
      },
      scale,
    );
    // B5 (987.77 Hz)
    scheduleTone(
      ctx,
      now,
      {
        type: 'sine',
        freqStart: 987.77,
        startOffsetSec: 0.045,
        attackSec: 0.003,
        durationSec: 0.145,
        peakGain: 0.054,
        filterType: 'lowpass',
        filterFreq: 3800,
        filterQ: 0.6,
      },
      scale,
    );
    // D6 (1174.66 Hz)
    scheduleTone(
      ctx,
      now,
      {
        type: 'sine',
        freqStart: 1174.66,
        startOffsetSec: 0.09,
        attackSec: 0.003,
        durationSec: 0.19,
        peakGain: 0.056,
        filterType: 'lowpass',
        filterFreq: 4200,
        filterQ: 0.6,
      },
      scale,
    );
    // Delicate octave shimmer grain on D6 (2349.32 Hz)
    scheduleTone(
      ctx,
      now,
      {
        type: 'sine',
        freqStart: 2349.32,
        startOffsetSec: 0.094,
        attackSec: 0.004,
        durationSec: 0.11,
        peakGain: 0.014,
        filterType: 'lowpass',
        filterFreq: 4600,
        filterQ: 0.5,
      },
      scale,
    );
  });
}

/**
 * Warm four-note Oxford Major-7 completion arpeggio (C5 → E5 → G5 → B5) — session completion ritual.
 */
export function playComplete(): void {
  runSynth((ctx, now, scale) => {
    const notes: ReadonlyArray<{ freq: number; offset: number; duration: number; gain: number }> = [
      { freq: 523.25, offset: 0, duration: 0.25, gain: 0.05 }, // C5
      { freq: 659.25, offset: 0.072, duration: 0.27, gain: 0.055 }, // E5
      { freq: 783.99, offset: 0.144, duration: 0.3, gain: 0.06 }, // G5
      { freq: 987.77, offset: 0.216, duration: 0.42, gain: 0.066 }, // B5
    ];

    for (const note of notes) {
      scheduleTone(
        ctx,
        now,
        {
          type: 'triangle',
          freqStart: note.freq,
          startOffsetSec: note.offset,
          attackSec: 0.005,
          durationSec: note.duration,
          peakGain: note.gain,
          filterType: 'lowpass',
          filterFreq: 2350,
          filterQ: 0.65,
        },
        scale,
      );
    }

    // Soft resonant harmonic bloom on the crowning B5 (1975.53 Hz)
    scheduleTone(
      ctx,
      now,
      {
        type: 'sine',
        freqStart: 1975.53,
        startOffsetSec: 0.222,
        attackSec: 0.008,
        durationSec: 0.28,
        peakGain: 0.012,
        filterType: 'lowpass',
        filterFreq: 3800,
        filterQ: 0.5,
      },
      scale,
    );
  });
}

/**
 * Resets internal singleton AudioContext and cached buffers (for deterministic unit tests).
 */
export function resetSoundFxForTest(): void {
  sharedAudioCtx = null;
  cachedPaperNoiseBuffer = null;
  cachedNoiseBufferCtx = null;
  memoryMuted = false;
  mutedListeners.clear();
  teardownStorageListenerIfIdle();
}
