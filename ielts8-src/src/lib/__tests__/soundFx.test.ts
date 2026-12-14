import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SFX_MUTED_STORAGE_KEY,
  isSfxMuted,
  playComplete,
  playCorrect,
  playSparkle,
  playSwitch,
  playTap,
  playWrong,
  resetSoundFxForTest,
  setSfxMuted,
  subscribeSfxMuted,
  toggleSfxMuted,
  useSfxMuted,
} from '../soundFx';

interface ParamRecord {
  setValueCalls: Array<{ value: number; time: number }>;
  expRampCalls: Array<{ value: number; time: number }>;
}

interface MockAudioParam extends ParamRecord {
  value: number;
  setValueAtTime: ReturnType<typeof vi.fn>;
  exponentialRampToValueAtTime: ReturnType<typeof vi.fn>;
}

interface MockOscillatorNode {
  type: OscillatorType;
  frequency: MockAudioParam;
  connect: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
  onended: (() => void) | null;
}

interface MockGainNode {
  gain: MockAudioParam;
  connect: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
}

interface MockBiquadFilterNode {
  type: BiquadFilterType;
  frequency: MockAudioParam;
  Q: MockAudioParam;
  connect: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
}

interface MockBufferSourceNode {
  buffer: AudioBuffer | null;
  connect: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
  onended: (() => void) | null;
}

function createMockAudioParam(initial = 0): MockAudioParam {
  const setValueCalls: Array<{ value: number; time: number }> = [];
  const expRampCalls: Array<{ value: number; time: number }> = [];

  return {
    value: initial,
    setValueCalls,
    expRampCalls,
    setValueAtTime: vi.fn((value: number, time: number) => {
      setValueCalls.push({ value, time });
    }),
    exponentialRampToValueAtTime: vi.fn((value: number, time: number) => {
      // Enforce the real Web Audio spec invariant: exponential ramp targets must be > 0.
      if (value <= 0) {
        throw new RangeError(`exponentialRampToValueAtTime received non-positive value: ${value}`);
      }
      expRampCalls.push({ value, time });
    }),
  };
}

class MockAudioContext {
  static instances: MockAudioContext[] = [];

  state: AudioContextState = 'running';
  currentTime = 1.0;
  sampleRate = 44100;
  destination = { maxChannelCount: 2 } as unknown as AudioDestinationNode;

  oscillators: MockOscillatorNode[] = [];
  gains: MockGainNode[] = [];
  filters: MockBiquadFilterNode[] = [];
  bufferSources: MockBufferSourceNode[] = [];
  buffersCreated = 0;

  resume = vi.fn(() => {
    this.state = 'running';
    return Promise.resolve();
  });

  createOscillator = vi.fn(() => {
    const osc: MockOscillatorNode = {
      type: 'sine',
      frequency: createMockAudioParam(440),
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      onended: null,
    };
    this.oscillators.push(osc);
    return osc as unknown as OscillatorNode;
  });

  createGain = vi.fn(() => {
    const gainNode: MockGainNode = {
      gain: createMockAudioParam(1),
      connect: vi.fn(),
      disconnect: vi.fn(),
    };
    this.gains.push(gainNode);
    return gainNode as unknown as GainNode;
  });

  createBiquadFilter = vi.fn(() => {
    const filter: MockBiquadFilterNode = {
      type: 'lowpass',
      frequency: createMockAudioParam(350),
      Q: createMockAudioParam(1),
      connect: vi.fn(),
      disconnect: vi.fn(),
    };
    this.filters.push(filter);
    return filter as unknown as BiquadFilterNode;
  });

  createBuffer = vi.fn((_channels: number, length: number, sampleRate: number) => {
    this.buffersCreated += 1;
    const data = new Float32Array(length);
    return {
      length,
      sampleRate,
      numberOfChannels: 1,
      duration: length / sampleRate,
      getChannelData: () => data,
    } as unknown as AudioBuffer;
  });

  createBufferSource = vi.fn(() => {
    const src: MockBufferSourceNode = {
      buffer: null,
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      onended: null,
    };
    this.bufferSources.push(src);
    return src as unknown as AudioBufferSourceNode;
  });

  constructor() {
    MockAudioContext.instances.push(this);
  }
}

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function installStorage(storage: Storage): void {
  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
    writable: true,
  });
  if (typeof window !== 'undefined') {
    Object.defineProperty(window, 'localStorage', {
      value: storage,
      configurable: true,
      writable: true,
    });
  }
}

function ensureWorkingLocalStorage(): Storage {
  const mem = createMemoryStorage();
  installStorage(mem);
  return mem;
}

function stubMatchMedia(reducedMotion: boolean): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  );
}

describe('soundFx — mute state, persistence, subscriptions & React hook', () => {
  beforeEach(() => {
    resetSoundFxForTest();
    ensureWorkingLocalStorage();
    MockAudioContext.instances = [];
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    resetSoundFxForTest();
    ensureWorkingLocalStorage();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('defaults to unmuted and persists mute state in localStorage["ielts8_sfx_muted"]', () => {
    expect(isSfxMuted()).toBe(false);
    expect(localStorage.getItem(SFX_MUTED_STORAGE_KEY)).toBeNull();

    setSfxMuted(true);
    expect(isSfxMuted()).toBe(true);
    expect(localStorage.getItem(SFX_MUTED_STORAGE_KEY)).toBe('1');

    setSfxMuted(false);
    expect(isSfxMuted()).toBe(false);
    expect(localStorage.getItem(SFX_MUTED_STORAGE_KEY)).not.toBe('1');
  });

  it('honors pre-existing localStorage mute value and toggles cleanly', () => {
    localStorage.setItem(SFX_MUTED_STORAGE_KEY, '1');
    expect(isSfxMuted()).toBe(true);

    expect(toggleSfxMuted()).toBe(false);
    expect(isSfxMuted()).toBe(false);

    expect(toggleSfxMuted()).toBe(true);
    expect(isSfxMuted()).toBe(true);
    expect(localStorage.getItem(SFX_MUTED_STORAGE_KEY)).toBe('1');
  });

  it('notifies subscribers only on state changes, isolates listener errors, and unsubscribes cleanly', () => {
    const events: boolean[] = [];
    const failingListener = vi.fn(() => {
      throw new Error('listener boom');
    });

    const unsubFail = subscribeSfxMuted(failingListener);
    const unsub = subscribeSfxMuted((muted) => events.push(muted));

    // Redundant set to current value (false) should not notify
    setSfxMuted(false);
    expect(events).toEqual([]);
    expect(failingListener).not.toHaveBeenCalled();

    // Flip to true: both listeners notified despite first throwing
    setSfxMuted(true);
    expect(events).toEqual([true]);
    expect(failingListener).toHaveBeenCalledTimes(1);

    // Toggle back to false
    toggleSfxMuted();
    expect(events).toEqual([true, false]);

    unsub();
    unsubFail();
    setSfxMuted(true);
    expect(events).toEqual([true, false]);
  });

  it('degrades gracefully to in-memory state when localStorage throws', () => {
    const throwingStorage: Storage = {
      length: 0,
      clear: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
      getItem: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
      key: () => null,
      removeItem: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
      setItem: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
    };
    installStorage(throwingStorage);

    expect(() => isSfxMuted()).not.toThrow();
    expect(isSfxMuted()).toBe(false);

    expect(() => setSfxMuted(true)).not.toThrow();
    expect(isSfxMuted()).toBe(true);

    expect(toggleSfxMuted()).toBe(false);
    expect(isSfxMuted()).toBe(false);
  });

  it('synchronizes React useSfxMuted() hook across toggles, external updates, and cross-tab storage events', () => {
    const { result, unmount } = renderHook(() => useSfxMuted());
    expect(result.current[0]).toBe(false);

    act(() => {
      result.current[1]();
    });
    expect(result.current[0]).toBe(true);
    expect(localStorage.getItem(SFX_MUTED_STORAGE_KEY)).toBe('1');

    act(() => {
      setSfxMuted(false);
    });
    expect(result.current[0]).toBe(false);

    // Simulate another browser tab writing localStorage['ielts8_sfx_muted'] = '1'
    act(() => {
      localStorage.setItem(SFX_MUTED_STORAGE_KEY, '1');
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: SFX_MUTED_STORAGE_KEY,
          newValue: '1',
        }),
      );
    });
    expect(result.current[0]).toBe(true);

    unmount();
  });
});

describe('soundFx — graceful degradation without or with broken AudioContext', () => {
  beforeEach(() => {
    resetSoundFxForTest();
    ensureWorkingLocalStorage();
    MockAudioContext.instances = [];
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    resetSoundFxForTest();
    ensureWorkingLocalStorage();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('safely no-ops across all 6 play functions when AudioContext is unavailable', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    vi.stubGlobal('AudioContext', undefined);
    vi.stubGlobal('webkitAudioContext', undefined);

    expect(() => {
      playTap();
      playSwitch();
      playCorrect();
      playWrong();
      playSparkle();
      playComplete();
    }).not.toThrow();

    expect(errorSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('silently swallows constructor failures, synthesis errors, and rejected resume() promises', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    // Case 1: AudioContext constructor throws
    vi.stubGlobal(
      'AudioContext',
      class BrokenCtor {
        constructor() {
          throw new Error('Hardware limit reached');
        }
      },
    );
    expect(() => playTap()).not.toThrow();

    // Case 2: AudioContext exists, resume() rejects asynchronously, and createOscillator throws
    resetSoundFxForTest();
    vi.stubGlobal(
      'AudioContext',
      class FailingRuntimeCtx {
        state: AudioContextState = 'suspended';
        currentTime = 0;
        resume = vi.fn(() => Promise.reject(new Error('NotAllowedError')));
        createOscillator = vi.fn(() => {
          throw new Error('InvalidStateError');
        });
      },
    );

    expect(() => {
      playTap();
      playSwitch();
      playCorrect();
      playWrong();
      playSparkle();
      playComplete();
    }).not.toThrow();

    // Flush microtask queue to ensure rejected resume() was caught without unhandled rejection
    await Promise.resolve();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('does not instantiate AudioContext or schedule nodes while muted', () => {
    vi.stubGlobal('AudioContext', MockAudioContext);
    setSfxMuted(true);

    playTap();
    playSwitch();
    playCorrect();
    playWrong();
    playSparkle();
    playComplete();

    expect(MockAudioContext.instances).toHaveLength(0);
  });

  it('skips native AudioContext constructors under Vitest while allowing explicit test mocks', () => {
    const nativeSpy = vi.fn();
    function FakeNativeAudioContext() {
      nativeSpy();
    }
    FakeNativeAudioContext.toString = () => 'function AudioContext() { [native code] }';

    vi.stubGlobal('AudioContext', FakeNativeAudioContext);
    expect(() => playTap()).not.toThrow();
    expect(nativeSpy).not.toHaveBeenCalled();
  });
});

describe('soundFx — Web Audio synthesis with mock AudioContext', () => {
  beforeEach(() => {
    resetSoundFxForTest();
    ensureWorkingLocalStorage();
    MockAudioContext.instances = [];
    vi.unstubAllGlobals();
    stubMatchMedia(false);
    vi.stubGlobal('AudioContext', MockAudioContext);
  });

  afterEach(() => {
    resetSoundFxForTest();
    ensureWorkingLocalStorage();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('lazily creates a single AudioContext, resumes suspended contexts, and recreates closed contexts', () => {
    expect(MockAudioContext.instances).toHaveLength(0);

    playTap();
    expect(MockAudioContext.instances).toHaveLength(1);
    const firstCtx = MockAudioContext.instances[0];

    firstCtx.state = 'suspended';
    playSwitch();
    expect(MockAudioContext.instances).toHaveLength(1);
    expect(firstCtx.resume).toHaveBeenCalledTimes(1);

    // Closed context is cleanly replaced on next play
    firstCtx.state = 'closed';
    playCorrect();
    expect(MockAudioContext.instances).toHaveLength(2);
  });

  it('supports webkitAudioContext fallback on Safari-like environments', () => {
    vi.stubGlobal('AudioContext', undefined);
    vi.stubGlobal('webkitAudioContext', MockAudioContext);

    playSwitch();
    expect(MockAudioContext.instances).toHaveLength(1);
    expect(MockAudioContext.instances[0].oscillators).toHaveLength(1);
  });

  it('synthesizes playTap() as a 16ms filtered wood/paper micro-tap and cleans up nodes onended', () => {
    playTap();
    const ctx = MockAudioContext.instances[0];

    expect(ctx.oscillators).toHaveLength(1);
    expect(ctx.bufferSources).toHaveLength(1);
    expect(ctx.buffersCreated).toBe(1);

    const osc = ctx.oscillators[0];
    expect(osc.type).toBe('triangle');
    expect(osc.frequency.setValueCalls[0].value).toBe(320);
    expect(osc.frequency.expRampCalls[0].value).toBe(150);
    expect(osc.frequency.expRampCalls[0].time - osc.frequency.setValueCalls[0].time).toBeCloseTo(
      0.016,
      4,
    );

    // Main body peak gain within [0.04, 0.08]
    const bodyPeak = ctx.gains[0].gain.expRampCalls[0].value;
    expect(bodyPeak).toBeGreaterThanOrEqual(0.04);
    expect(bodyPeak).toBeLessThanOrEqual(0.08);

    // Second tap reuses cached paper noise buffer
    playTap();
    expect(ctx.buffersCreated).toBe(1);

    // Trigger onended cleanup -> nodes disconnect cleanly
    osc.onended?.();
    expect(osc.disconnect).toHaveBeenCalledTimes(1);
    expect(ctx.filters[0].disconnect).toHaveBeenCalledTimes(1);
    expect(ctx.gains[0].disconnect).toHaveBeenCalledTimes(1);
  });

  it('synthesizes playSwitch() as a 45ms rising filtered sine bubble glide', () => {
    playSwitch();
    const ctx = MockAudioContext.instances[0];

    expect(ctx.oscillators).toHaveLength(1);
    const osc = ctx.oscillators[0];
    expect(osc.type).toBe('sine');
    expect(osc.frequency.setValueCalls[0].value).toBe(420);
    expect(osc.frequency.expRampCalls[0].value).toBe(640);
    expect(osc.frequency.expRampCalls[0].time - osc.frequency.setValueCalls[0].time).toBeCloseTo(
      0.045,
      4,
    );

    const peak = ctx.gains[0].gain.expRampCalls[0].value;
    expect(peak).toBeGreaterThanOrEqual(0.04);
    expect(peak).toBeLessThanOrEqual(0.08);
  });

  it('synthesizes playCorrect() as a warm C5 → E5 rising wooden marimba interval', () => {
    playCorrect();
    const ctx = MockAudioContext.instances[0];

    expect(ctx.oscillators).toHaveLength(2);
    expect(ctx.oscillators[0].frequency.setValueCalls[0].value).toBeCloseTo(523.25, 2);
    expect(ctx.oscillators[1].frequency.setValueCalls[0].value).toBeCloseTo(659.25, 2);
    expect(ctx.oscillators[1].frequency.setValueCalls[0].time).toBeGreaterThan(
      ctx.oscillators[0].frequency.setValueCalls[0].time,
    );

    for (const g of ctx.gains) {
      const peak = g.gain.expRampCalls[0].value;
      expect(peak).toBeGreaterThanOrEqual(0.04);
      expect(peak).toBeLessThanOrEqual(0.08);
    }
  });

  it('synthesizes playWrong() as a soft low-pass 185Hz → 145Hz muted thud', () => {
    playWrong();
    const ctx = MockAudioContext.instances[0];

    expect(ctx.oscillators).toHaveLength(1);
    expect(ctx.filters).toHaveLength(1);
    expect(ctx.filters[0].type).toBe('lowpass');
    expect(ctx.oscillators[0].frequency.setValueCalls[0].value).toBe(185);
    expect(ctx.oscillators[0].frequency.expRampCalls[0].value).toBe(145);

    const peak = ctx.gains[0].gain.expRampCalls[0].value;
    expect(peak).toBeGreaterThanOrEqual(0.04);
    expect(peak).toBeLessThanOrEqual(0.08);
  });

  it('synthesizes playSparkle() with luminous G5 → B5 → D6 notes', () => {
    playSparkle();
    const ctx = MockAudioContext.instances[0];

    const freqs = ctx.oscillators.map((osc) => osc.frequency.setValueCalls[0].value);
    expect(freqs[0]).toBeCloseTo(783.99, 2); // G5
    expect(freqs[1]).toBeCloseTo(987.77, 2); // B5
    expect(freqs[2]).toBeCloseTo(1174.66, 2); // D6

    // Primary three shimmer notes sit strictly inside 0.04–0.08
    for (let i = 0; i < 3; i += 1) {
      const peak = ctx.gains[i].gain.expRampCalls[0].value;
      expect(peak).toBeGreaterThanOrEqual(0.04);
      expect(peak).toBeLessThanOrEqual(0.08);
    }
  });

  it('synthesizes playComplete() as a warm Oxford Major-7 arpeggio (C5 → E5 → G5 → B5)', () => {
    playComplete();
    const ctx = MockAudioContext.instances[0];

    const freqs = ctx.oscillators.map((osc) => osc.frequency.setValueCalls[0].value);
    expect(freqs[0]).toBeCloseTo(523.25, 2); // C5
    expect(freqs[1]).toBeCloseTo(659.25, 2); // E5
    expect(freqs[2]).toBeCloseTo(783.99, 2); // G5
    expect(freqs[3]).toBeCloseTo(987.77, 2); // B5

    // Strictly ascending staggered onset times
    const starts = ctx.oscillators.slice(0, 4).map((o) => o.frequency.setValueCalls[0].time);
    expect(starts[1]).toBeGreaterThan(starts[0]);
    expect(starts[2]).toBeGreaterThan(starts[1]);
    expect(starts[3]).toBeGreaterThan(starts[2]);

    for (let i = 0; i < 4; i += 1) {
      const peak = ctx.gains[i].gain.expRampCalls[0].value;
      expect(peak).toBeGreaterThanOrEqual(0.04);
      expect(peak).toBeLessThanOrEqual(0.08);
    }
  });

  it('keeps every gain envelope strictly click-free (positive exponential ramps) and attenuates under prefers-reduced-motion', () => {
    playCorrect();
    const normalCtx = MockAudioContext.instances[0];
    const normalPeak = normalCtx.gains[0].gain.expRampCalls[0].value;

    // Every ramp value across all gains must be strictly > 0 and end back at whisper floor
    for (const g of normalCtx.gains) {
      expect(g.gain.setValueCalls[0].value).toBeGreaterThan(0);
      expect(g.gain.expRampCalls.length).toBeGreaterThanOrEqual(2);
      for (const ramp of g.gain.expRampCalls) {
        expect(ramp.value).toBeGreaterThan(0);
        expect(ramp.value).toBeLessThanOrEqual(0.08);
      }
      expect(g.gain.expRampCalls[g.gain.expRampCalls.length - 1].value).toBeLessThan(0.001);
    }

    // Reduced-motion mode still runs safely but at extra-low attenuated volume
    stubMatchMedia(true);
    playCorrect();
    const reducedPeak = normalCtx.gains[2].gain.expRampCalls[0].value;
    expect(reducedPeak).toBeGreaterThan(0);
    expect(reducedPeak).toBeLessThan(normalPeak);
    expect(reducedPeak).toBeCloseTo(normalPeak * 0.55, 4);
  });

  it('degrades gracefully on minimal AudioContext mocks lacking BiquadFilter or BufferSource', () => {
    resetSoundFxForTest();
    const minimalOscillators: MockOscillatorNode[] = [];
    vi.stubGlobal(
      'AudioContext',
      class MinimalAudioContext {
        state: AudioContextState = 'running';
        currentTime = 0;
        destination = {} as AudioDestinationNode;
        createOscillator = vi.fn(() => {
          const osc: MockOscillatorNode = {
            type: 'sine',
            frequency: createMockAudioParam(440),
            connect: vi.fn(),
            disconnect: vi.fn(),
            start: vi.fn(),
            stop: vi.fn(),
            onended: null,
          };
          minimalOscillators.push(osc);
          return osc as unknown as OscillatorNode;
        });
        createGain = vi.fn(() => ({
          gain: createMockAudioParam(1),
          connect: vi.fn(),
          disconnect: vi.fn(),
        }));
      },
    );

    expect(() => {
      playTap();
      playWrong();
      playComplete();
    }).not.toThrow();

    expect(minimalOscillators.length).toBeGreaterThanOrEqual(6);
  });
});
