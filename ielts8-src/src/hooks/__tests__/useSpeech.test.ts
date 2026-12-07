import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import {
  findBestVoice,
  getKokoroAudioUrl,
  useSpeech,
} from '../useSpeech';

const OriginalJsdomAudio = window.Audio;

class FakeUtterance {
  text: string;
  lang = '';
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

interface PlayControl {
  resolve: () => void;
  reject: (err: unknown) => void;
}

class FakeAudio extends EventTarget {
  static instances: FakeAudio[] = [];
  static nextPlayControllers: PlayControl[] = [];
  static autoResolvePlay = true;

  src = '';
  playbackRate = 1;
  defaultPlaybackRate = 1;
  currentTime = 0;
  paused = true;
  preservesPitch = false;
  mozPreservesPitch = false;
  webkitPreservesPitch = false;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onpause: (() => void) | null = null;

  playUrls: string[] = [];
  playRates: number[] = [];

  play = vi.fn(() => {
    this.paused = false;
    this.playUrls.push(this.src);
    this.playRates.push(this.playbackRate);
    if (FakeAudio.autoResolvePlay) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve, reject) => {
      FakeAudio.nextPlayControllers.push({ resolve, reject });
    });
  });

  pause = vi.fn(() => {
    this.paused = true;
  });

  constructor() {
    super();
    FakeAudio.instances.push(this);
  }
}

function makeVoice(
  overrides: Partial<SpeechSynthesisVoice> & { name: string; lang: string },
): SpeechSynthesisVoice {
  return {
    default: false,
    localService: true,
    voiceURI: overrides.name,
    ...overrides,
  };
}

function createMockSynth(initialVoices: SpeechSynthesisVoice[] = []) {
  let voices = initialVoices;
  const spoken: FakeUtterance[] = [];
  const listeners = new Map<string, Set<() => void>>();

  const synth = {
    getVoices: vi.fn(() => voices),
    setVoices(next: SpeechSynthesisVoice[]) {
      voices = next;
    },
    cancel: vi.fn(),
    resume: vi.fn(),
    speak: vi.fn((u: FakeUtterance) => {
      spoken.push(u);
    }),
    addEventListener: vi.fn((type: string, cb: () => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(cb);
    }),
    removeEventListener: vi.fn((type: string, cb: () => void) => {
      listeners.get(type)?.delete(cb);
    }),
    dispatchVoicesChanged() {
      listeners.get('voiceschanged')?.forEach((cb) => cb());
    },
    onvoiceschanged: null as (() => void) | null,
    spoken,
  };

  return synth;
}

describe('useSpeech', () => {
  beforeEach(() => {
    FakeAudio.instances = [];
    FakeAudio.nextPlayControllers = [];
    FakeAudio.autoResolvePlay = true;
    vi.stubEnv('BASE_URL', '/ielts8/');
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('resolves Kokoro MP3 URLs cleanly without double slashes for BASE_URL /ielts8/ and /', () => {
    expect(getKokoroAudioUrl({ wordId: 'v001', kind: 'word' })).toBe(
      '/ielts8/audio/en-GB/v001-w.mp3',
    );
    expect(getKokoroAudioUrl({ wordId: 'v001', kind: 'example' })).toBe(
      '/ielts8/audio/en-GB/v001-ex.mp3',
    );
    expect(getKokoroAudioUrl({ wordId: 'v042', kind: 'word' }, '/')).toBe(
      '/audio/en-GB/v042-w.mp3',
    );
    expect(getKokoroAudioUrl({ wordId: 'v042', kind: 'example' }, '/ielts8')).toBe(
      '/ielts8/audio/en-GB/v042-ex.mp3',
    );
    expect(getKokoroAudioUrl({ wordId: 'v042', kind: 'word' }, '')).toBe(
      '/audio/en-GB/v042-w.mp3',
    );
  });

  it('plays en-GB Kokoro MP3 on a single reused HTMLAudioElement with playbackRate 1.0 & 0.85 and preservesPitch = true', async () => {
    const synth = createMockSynth();
    vi.stubGlobal('speechSynthesis', synth);

    const { result } = renderHook(() =>
      useSpeech({ accent: 'en-GB', rate: 1 }),
    );

    await act(async () => {
      result.current.speak('mitigate', {
        audioKey: { wordId: 'v001', kind: 'word' },
      });
      await Promise.resolve();
    });

    expect(FakeAudio.instances).toHaveLength(1);
    const audio = FakeAudio.instances[0];
    expect(audio.src).toBe('/ielts8/audio/en-GB/v001-w.mp3');
    expect(audio.playbackRate).toBe(1);
    expect(audio.preservesPitch).toBe(true);
    expect(audio.mozPreservesPitch).toBe(true);
    expect(audio.webkitPreservesPitch).toBe(true);
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(synth.speak).not.toHaveBeenCalled();
    expect(result.current.isSpeaking).toBe(true);
    expect(result.current.activeAudioKey).toEqual({
      wordId: 'v001',
      kind: 'word',
    });

    // Natural end cleans up active playback state
    act(() => {
      audio.dispatchEvent(new Event('ended'));
    });
    expect(result.current.isSpeaking).toBe(false);
    expect(result.current.activeAudioKey).toBeNull();

    // Second call with kind='example' and 0.85x reuses the exact same HTMLAudioElement
    await act(async () => {
      result.current.speak(
        'Targeted subsidies help mitigate the impact of rising living costs.',
        {
          rate: 0.85,
          audioKey: { wordId: 'v001', kind: 'example' },
        },
      );
      await Promise.resolve();
    });

    expect(FakeAudio.instances).toHaveLength(1);
    expect(audio.src).toBe('/ielts8/audio/en-GB/v001-ex.mp3');
    expect(audio.playbackRate).toBe(0.85);
    expect(audio.preservesPitch).toBe(true);
    expect(audio.play).toHaveBeenCalledTimes(2);
    expect(synth.speak).not.toHaveBeenCalled();
    expect(result.current.isSpeaking).toBe(true);
    expect(result.current.activeAudioKey).toEqual({
      wordId: 'v001',
      kind: 'example',
    });

    // Pause event cleans up playback state when audio is paused
    act(() => {
      audio.paused = true;
      audio.dispatchEvent(new Event('pause'));
    });
    expect(result.current.isSpeaking).toBe(false);
    expect(result.current.activeAudioKey).toBeNull();
  });

  it('bypasses MP3 and uses speechSynthesis when accent is en-US even if audioKey is provided', () => {
    const usVoice = makeVoice({ name: 'Samantha (Enhanced)', lang: 'en-US' });
    const synth = createMockSynth([usVoice]);
    vi.stubGlobal('speechSynthesis', synth);

    const { result } = renderHook(() =>
      useSpeech({ accent: 'en-US', rate: 0.85 }),
    );

    act(() => {
      result.current.speak('mitigate', {
        audioKey: { wordId: 'v001', kind: 'word' },
      });
    });

    expect(FakeAudio.instances).toHaveLength(0);
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(synth.spoken[0].text).toBe('mitigate');
    expect(synth.spoken[0].rate).toBe(0.85);
    expect(synth.spoken[0].voice).toBe(usVoice);
    expect(result.current.isSpeaking).toBe(true);

    act(() => {
      synth.spoken[0].onend?.();
    });
    expect(result.current.isSpeaking).toBe(false);
  });

  it('uses speechSynthesis for free text when audioKey is omitted', () => {
    const serena = makeVoice({ name: 'Serena (Premium)', lang: 'en-GB' });
    const synth = createMockSynth([serena]);
    vi.stubGlobal('speechSynthesis', synth);

    const { result } = renderHook(() =>
      useSpeech({ accent: 'en-GB', rate: 1 }),
    );

    act(() => {
      result.current.speak('Consistent daily mitigation builds lexical precision.');
    });

    expect(FakeAudio.instances).toHaveLength(0);
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(synth.spoken[0].voice).toBe(serena);
    expect(result.current.isSpeaking).toBe(true);
    expect(result.current.activeAudioKey).toBeNull();
  });

  it('silently falls back to speechSynthesis on MP3 error event without console errors or duplicate utterances', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const daniel = makeVoice({ name: 'Daniel (Enhanced)', lang: 'en-GB' });
    const synth = createMockSynth([daniel]);
    vi.stubGlobal('speechSynthesis', synth);

    const { result } = renderHook(() =>
      useSpeech({ accent: 'en-GB', rate: 0.85 }),
    );

    await act(async () => {
      result.current.speak('mitigate', {
        audioKey: { wordId: 'v001', kind: 'word' },
      });
      await Promise.resolve();
    });

    const audio = FakeAudio.instances[0];
    act(() => {
      audio.dispatchEvent(new Event('error'));
    });

    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(synth.spoken[0].text).toBe('mitigate');
    expect(synth.spoken[0].rate).toBe(0.85);
    expect(synth.spoken[0].voice).toBe(daniel);
    expect(result.current.isSpeaking).toBe(true);
    expect(consoleErrorSpy).not.toHaveBeenCalled();

    act(() => {
      synth.spoken[0].onend?.();
    });
    expect(result.current.isSpeaking).toBe(false);
    expect(result.current.activeAudioKey).toBeNull();
  });

  it('silently falls back to speechSynthesis when audio.play() rejects with a non-AbortError and avoids double fallback if error also fires', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    FakeAudio.autoResolvePlay = false;

    const synth = createMockSynth([
      makeVoice({ name: 'Kate (Enhanced)', lang: 'en-GB' }),
    ]);
    vi.stubGlobal('speechSynthesis', synth);

    const { result } = renderHook(() =>
      useSpeech({ accent: 'en-GB', rate: 1 }),
    );

    act(() => {
      result.current.speak('exacerbate', {
        audioKey: { wordId: 'v002', kind: 'word' },
      });
    });

    await act(async () => {
      FakeAudio.nextPlayControllers[0].reject(
        new DOMException('404 Not Found', 'NotSupportedError'),
      );
      await Promise.resolve();
    });

    // If the browser also fires 'error' right after rejection, fallback must NOT speak twice.
    act(() => {
      FakeAudio.instances[0].dispatchEvent(new Event('error'));
    });

    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(synth.spoken[0].text).toBe('exacerbate');
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('does not fall back to speechSynthesis when audio.play() rejects with AbortError', async () => {
    FakeAudio.autoResolvePlay = false;
    const synth = createMockSynth();
    vi.stubGlobal('speechSynthesis', synth);

    const { result } = renderHook(() =>
      useSpeech({ accent: 'en-GB', rate: 1 }),
    );

    act(() => {
      result.current.speak('mitigate', {
        audioKey: { wordId: 'v001', kind: 'word' },
      });
    });

    await act(async () => {
      FakeAudio.nextPlayControllers[0].reject(
        new DOMException('Aborted', 'AbortError'),
      );
      await Promise.resolve();
    });

    expect(synth.speak).not.toHaveBeenCalled();
    expect(result.current.isSpeaking).toBe(false);
    expect(result.current.activeAudioKey).toBeNull();
  });

  it('prioritizes Premium > Enhanced > standard British voices across Serena, Daniel, Kate, Stephanie, Arthur, and Martha', () => {
    const marthaStd = makeVoice({ name: 'Martha', lang: 'en-GB' });
    const arthurEnhanced = makeVoice({ name: 'Arthur (Enhanced)', lang: 'en-GB' });
    const stephanieEnhanced = makeVoice({ name: 'Stephanie (Enhanced)', lang: 'en-GB' });
    const kateEnhanced = makeVoice({ name: 'Kate (Enhanced)', lang: 'en-GB' });
    const danielEnhanced = makeVoice({ name: 'Daniel (Enhanced)', lang: 'en-GB' });
    const serenaPremium = makeVoice({ name: 'Serena (Premium)', lang: 'en-GB' });
    const googleUk = makeVoice({ name: 'Google UK English Female', lang: 'en-GB', localService: false });
    const randomEnhanced = makeVoice({ name: 'Oliver (Enhanced)', lang: 'en-GB' });

    // 1. Premium beats Enhanced
    expect(
      findBestVoice([danielEnhanced, serenaPremium, googleUk], 'en-GB').voice,
    ).toBe(serenaPremium);

    // 2. Enhanced beats standard Serena / Martha even if standard is present
    const serenaStd = makeVoice({ name: 'Serena', lang: 'en-GB' });
    expect(
      findBestVoice([serenaStd, marthaStd, arthurEnhanced], 'en-GB').voice,
    ).toBe(arthurEnhanced);

    // 3. Within Enhanced tier: Daniel > Kate > Stephanie > Arthur > Oliver
    expect(
      findBestVoice(
        [randomEnhanced, arthurEnhanced, stephanieEnhanced, kateEnhanced, danielEnhanced],
        'en-GB',
      ).voice,
    ).toBe(danielEnhanced);
    expect(
      findBestVoice([arthurEnhanced, stephanieEnhanced, kateEnhanced], 'en-GB').voice,
    ).toBe(kateEnhanced);
    expect(
      findBestVoice([arthurEnhanced, stephanieEnhanced], 'en-GB').voice,
    ).toBe(stephanieEnhanced);

    // 4. iOS voiceURI-encoded Premium / Enhanced tags are recognized too
    const iosSerenaPremium = makeVoice({
      name: 'Serena',
      voiceURI: 'com.apple.voice.premium.en-GB.Serena',
      lang: 'en-GB',
    });
    const iosDanielEnhanced = makeVoice({
      name: 'Daniel',
      voiceURI: 'com.apple.voice.enhanced.en-GB.Daniel',
      lang: 'en-GB',
    });
    expect(
      findBestVoice([iosDanielEnhanced, iosSerenaPremium], 'en-GB').voice,
    ).toBe(iosSerenaPremium);

    // 5. Clean US voice preference for en-US
    const usGeneric = makeVoice({ name: 'Fred', lang: 'en-US' });
    const usSamanthaEnhanced = makeVoice({ name: 'Samantha (Enhanced)', lang: 'en-US' });
    const usAvaPremium = makeVoice({ name: 'Ava (Premium)', lang: 'en-US' });
    expect(
      findBestVoice([usGeneric, usSamanthaEnhanced, usAvaPremium], 'en-US').voice,
    ).toBe(usAvaPremium);
    expect(
      findBestVoice([usGeneric, usSamanthaEnhanced], 'en-US').voice,
    ).toBe(usSamanthaEnhanced);
  });

  it('stop() stops both the persistent HTMLAudioElement and speechSynthesis and ignores late callbacks', async () => {
    FakeAudio.autoResolvePlay = false;
    const synth = createMockSynth();
    vi.stubGlobal('speechSynthesis', synth);

    const { result } = renderHook(() =>
      useSpeech({ accent: 'en-GB', rate: 1 }),
    );

    act(() => {
      result.current.speak('mitigate', {
        audioKey: { wordId: 'v001', kind: 'word' },
      });
    });
    expect(result.current.isSpeaking).toBe(true);

    act(() => {
      result.current.stop();
    });

    const audio = FakeAudio.instances[0];
    expect(audio.pause).toHaveBeenCalled();
    expect(synth.cancel).toHaveBeenCalled();
    expect(result.current.isSpeaking).toBe(false);
    expect(result.current.activeAudioKey).toBeNull();

    // Late promise rejection after stop() must NOT resurrect speaking or trigger fallback
    await act(async () => {
      FakeAudio.nextPlayControllers[0].reject(new Error('network failed'));
      await Promise.resolve();
    });
    expect(synth.speak).not.toHaveBeenCalled();
    expect(result.current.isSpeaking).toBe(false);
  });

  it('cancels stale in-flight MP3 promises on rapid consecutive speak() calls', async () => {
    FakeAudio.autoResolvePlay = false;
    const synth = createMockSynth();
    vi.stubGlobal('speechSynthesis', synth);

    const { result } = renderHook(() =>
      useSpeech({ accent: 'en-GB', rate: 1 }),
    );

    act(() => {
      result.current.speak('mitigate', {
        audioKey: { wordId: 'v001', kind: 'word' },
      });
    });

    // Rapid second call supersedes the first before first play() promise settles
    act(() => {
      result.current.speak('exacerbate', {
        rate: 0.85,
        audioKey: { wordId: 'v002', kind: 'example' },
      });
    });

    const audio = FakeAudio.instances[0];
    expect(audio.playUrls).toEqual([
      '/ielts8/audio/en-GB/v001-w.mp3',
      '/ielts8/audio/en-GB/v002-ex.mp3',
    ]);
    expect(audio.playRates).toEqual([1, 0.85]);
    expect(result.current.activeAudioKey).toEqual({
      wordId: 'v002',
      kind: 'example',
    });

    // Stale first promise rejects -> MUST NOT fallback v001 or turn off isSpeaking for v002!
    await act(async () => {
      FakeAudio.nextPlayControllers[0].reject(new Error('stale failure'));
      await Promise.resolve();
    });
    expect(synth.speak).not.toHaveBeenCalled();
    expect(result.current.isSpeaking).toBe(true);
    expect(result.current.activeAudioKey).toEqual({
      wordId: 'v002',
      kind: 'example',
    });

    // Resolve second promise and complete it
    await act(async () => {
      FakeAudio.nextPlayControllers[1].resolve();
      await Promise.resolve();
    });
    act(() => {
      audio.dispatchEvent(new Event('ended'));
    });
    expect(result.current.isSpeaking).toBe(false);
    expect(result.current.activeAudioKey).toBeNull();
  });

  it('cleans up audio element and speechSynthesis on unmount and resets state if fallback has no speechSynthesis', async () => {
    FakeAudio.autoResolvePlay = false;
    vi.stubGlobal('speechSynthesis', undefined);

    const { result, unmount } = renderHook(() =>
      useSpeech({ accent: 'en-GB', rate: 1 }),
    );

    expect(result.current.isSupported).toBe(true);
    expect(result.current.availableAccent).toBe('en-GB');

    act(() => {
      result.current.speak('mitigate', {
        audioKey: { wordId: 'v001', kind: 'word' },
      });
    });
    expect(result.current.isSpeaking).toBe(true);

    await act(async () => {
      FakeAudio.nextPlayControllers[0].reject(new Error('offline 404'));
      await Promise.resolve();
    });

    // No speechSynthesis fallback available -> isSpeaking cleanly returns to false
    expect(result.current.isSpeaking).toBe(false);
    expect(result.current.activeAudioKey).toBeNull();

    // Unmount pauses persistent audio element
    const audio = FakeAudio.instances[0];
    unmount();
    expect(audio.pause).toHaveBeenCalled();
  });

  it('skips unmocked jsdom HTMLAudioElement and routes cleanly to speechSynthesis', () => {
    vi.stubGlobal('Audio', OriginalJsdomAudio);
    const synth = createMockSynth();
    vi.stubGlobal('speechSynthesis', synth);

    const { result } = renderHook(() =>
      useSpeech({ accent: 'en-GB', rate: 1 }),
    );

    act(() => {
      result.current.speak('undermine', {
        audioKey: { wordId: 'v003', kind: 'example' },
      });
    });

    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(synth.spoken[0].text).toBe('undermine');
    expect(result.current.isSpeaking).toBe(true);
  });

  it('uses jsdom HTMLAudioElement when HTMLMediaElement.prototype.play is spied on', async () => {
    vi.stubGlobal('Audio', OriginalJsdomAudio);
    const playSpy = vi
      .spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined);
    vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(
      () => {},
    );
    const synth = createMockSynth();
    vi.stubGlobal('speechSynthesis', synth);

    const { result, unmount } = renderHook(() =>
      useSpeech({ accent: 'en-GB', rate: 1 }),
    );

    await act(async () => {
      result.current.speak('mitigate', {
        audioKey: { wordId: 'v001', kind: 'word' },
      });
      await Promise.resolve();
    });

    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(synth.speak).not.toHaveBeenCalled();
    unmount();
  });
});
