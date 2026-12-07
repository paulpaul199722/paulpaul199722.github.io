import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AccentLocale, SpeechRate } from '../types/ielts';

export interface UseSpeechOptions {
  accent?: AccentLocale;
  rate?: SpeechRate;
}

export interface SpeechAudioKey {
  wordId: string;
  kind: 'word' | 'example';
}

export interface SpeakCallOptions {
  accent?: AccentLocale;
  rate?: SpeechRate;
  audioKey?: SpeechAudioKey;
}

export interface UseSpeechReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  activeAudioKey: SpeechAudioKey | null;
  speak: (text: string, override?: SpeakCallOptions) => void;
  stop: () => void;
  availableAccent: AccentLocale | null;
}

type ExtendedAudioElement = HTMLAudioElement & {
  preservesPitch?: boolean;
  mozPreservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
};

const GB_PREFERRED_VOICES: ReadonlyArray<[string, number]> = [
  ['serena', 30],
  ['daniel', 28],
  ['kate', 26],
  ['stephanie', 24],
  ['arthur', 22],
  ['martha', 20],
  ['oliver', 14],
  ['libby', 12],
  ['ryan', 12],
  ['google uk', 10],
];

const US_PREFERRED_VOICES: ReadonlyArray<[string, number]> = [
  ['ava', 28],
  ['zoe', 26],
  ['samantha', 24],
  ['allison', 22],
  ['alex', 20],
  ['nicky', 18],
  ['google us', 12],
];

function getSpeechSynthesis(): SpeechSynthesis | null {
  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    return null;
  }
  return window.speechSynthesis;
}

function isAudioSupported(): boolean {
  if (typeof window === 'undefined' || typeof window.Audio !== 'function') {
    return false;
  }

  // Skip jsdom's unimplemented HTMLMediaElement.prototype.play unless mocked/spied in tests.
  const isNativeJsdomAudioCtor =
    typeof window.HTMLAudioElement === 'function' &&
    (window.Audio === window.HTMLAudioElement ||
      window.Audio.prototype === window.HTMLAudioElement.prototype) &&
    !('mock' in window.Audio);

  const isUnmockedJsdomAudio =
    typeof navigator !== 'undefined' &&
    /jsdom/i.test(navigator.userAgent) &&
    isNativeJsdomAudioCtor &&
    typeof window.HTMLMediaElement?.prototype?.play === 'function' &&
    !('mock' in window.HTMLMediaElement.prototype.play) &&
    window.HTMLMediaElement.prototype.play.toString().includes('implSymbol');

  return !isUnmockedJsdomAudio;
}

/**
 * Resolves the static Kokoro neural MP3 URL relative to Vite `BASE_URL`
 * without introducing double slashes whether `BASE_URL` is `/ielts8/` or `/`.
 */
export function getKokoroAudioUrl(
  audioKey: SpeechAudioKey,
  baseUrl?: string,
): string {
  const rawBase =
    baseUrl !== undefined ? baseUrl : (import.meta.env.BASE_URL ?? '/');
  const trimmedBase = rawBase.trim();
  const normalizedBase =
    trimmedBase === '' || trimmedBase === '/'
      ? ''
      : trimmedBase.replace(/\/+$/, '');
  const safeWordId = encodeURIComponent(audioKey.wordId.trim());
  const suffix = audioKey.kind === 'word' ? 'w' : 'ex';
  return `${normalizedBase}/audio/en-GB/${safeWordId}-${suffix}.mp3`;
}

function normalizeLangTag(lang: string): string {
  return lang.replace(/_/g, '-').toLowerCase();
}

function matchesVoiceToken(descriptor: string, token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z])${escaped}(?:$|[^a-z])`).test(descriptor);
}

function scoreVoice(
  voice: SpeechSynthesisVoice,
  targetAccent: AccentLocale,
): number {
  let score = 0;
  const descriptor = `${voice.name ?? ''} ${voice.voiceURI ?? ''}`.toLowerCase();

  if (matchesVoiceToken(descriptor, 'premium')) {
    score += 100;
  } else if (matchesVoiceToken(descriptor, 'enhanced')) {
    score += 65;
  } else if (
    matchesVoiceToken(descriptor, 'natural') ||
    matchesVoiceToken(descriptor, 'neural')
  ) {
    score += 55;
  }

  if (matchesVoiceToken(descriptor, 'compact')) {
    score -= 5;
  }

  const preferredList =
    targetAccent === 'en-GB' ? GB_PREFERRED_VOICES : US_PREFERRED_VOICES;
  for (const [token, bonus] of preferredList) {
    if (matchesVoiceToken(descriptor, token)) {
      score += bonus;
      break;
    }
  }

  if (voice.localService) {
    score += 4;
  }

  return score;
}

export function findBestVoice(
  voices: SpeechSynthesisVoice[],
  targetAccent: AccentLocale,
): { voice: SpeechSynthesisVoice | null; resolvedAccent: AccentLocale } {
  const targetPrefix = targetAccent.toLowerCase();
  const fallbackAccent: AccentLocale =
    targetAccent === 'en-GB' ? 'en-US' : 'en-GB';
  const fallbackPrefix = fallbackAccent.toLowerCase();

  const exactMatches = voices
    .filter((v) => normalizeLangTag(v.lang) === targetPrefix)
    .sort((a, b) => scoreVoice(b, targetAccent) - scoreVoice(a, targetAccent));

  if (exactMatches.length > 0) {
    return { voice: exactMatches[0], resolvedAccent: targetAccent };
  }

  const prefixMatches = voices
    .filter((v) => normalizeLangTag(v.lang).startsWith(targetPrefix))
    .sort((a, b) => scoreVoice(b, targetAccent) - scoreVoice(a, targetAccent));

  if (prefixMatches.length > 0) {
    return { voice: prefixMatches[0], resolvedAccent: targetAccent };
  }

  const fallbackMatches = voices
    .filter((v) => normalizeLangTag(v.lang).startsWith(fallbackPrefix))
    .sort((a, b) => scoreVoice(b, fallbackAccent) - scoreVoice(a, fallbackAccent));

  if (fallbackMatches.length > 0) {
    return { voice: fallbackMatches[0], resolvedAccent: fallbackAccent };
  }

  const anyEnglish = voices
    .filter((v) => normalizeLangTag(v.lang).startsWith('en'))
    .sort((a, b) => scoreVoice(b, targetAccent) - scoreVoice(a, targetAccent));

  if (anyEnglish.length > 0) {
    const resolved = normalizeLangTag(anyEnglish[0].lang).startsWith('en-us')
      ? 'en-US'
      : targetAccent;
    return {
      voice: anyEnglish[0],
      resolvedAccent: resolved,
    };
  }

  return { voice: null, resolvedAccent: targetAccent };
}

function applyPitchPreservation(audio: ExtendedAudioElement): void {
  try {
    audio.preservesPitch = true;
  } catch {
    // Ignore read-only environments
  }
  if ('mozPreservesPitch' in audio) {
    try {
      audio.mozPreservesPitch = true;
    } catch {
      // Ignore read-only environments
    }
  }
  if ('webkitPreservesPitch' in audio) {
    try {
      audio.webkitPreservesPitch = true;
    } catch {
      // Ignore read-only environments
    }
  }
}

function isAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  return (err as { name?: unknown }).name === 'AbortError';
}

/**
 * Manual-playback speech hook supporting Kokoro neural British MP3 clips
 * (`en-GB` + `audioKey`) via a single persistent `HTMLAudioElement`, with
 * silent automatic fallback to upgraded Web Speech API synthesis (`en-GB` / `en-US`)
 * at `1x` or `0.85x` speed.
 */
export function useSpeech(options: UseSpeechOptions = {}): UseSpeechReturn {
  const defaultAccent: AccentLocale = options.accent ?? 'en-GB';
  const defaultRate: SpeechRate = options.rate ?? 1;

  const synthSupported = getSpeechSynthesis() !== null;
  const audioSupported = isAudioSupported();
  const isSupported = synthSupported || audioSupported;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeAudioKey, setActiveAudioKey] = useState<SpeechAudioKey | null>(
    null,
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => {
    const synth = getSpeechSynthesis();
    return synth?.getVoices?.() ?? [];
  });

  const voicesRef = useRef<SpeechSynthesisVoice[]>(voices);
  voicesRef.current = voices;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cleanupAudioRef = useRef<(() => void) | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const playTokenRef = useRef(0);
  const mountedRef = useRef(true);

  const stopAudioElement = useCallback(() => {
    cleanupAudioRef.current?.();
    cleanupAudioRef.current = null;
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.pause();
      } catch {
        // Ignore pause errors in restricted environments
      }
      try {
        if (audio.currentTime !== 0) {
          audio.currentTime = 0;
        }
      } catch {
        // Ignore InvalidStateError before media metadata is loaded
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const synth = getSpeechSynthesis();

    const refreshVoices = () => {
      if (!mountedRef.current || !synth) return;
      const list = synth.getVoices();
      voicesRef.current = list;
      setVoices(list);
    };

    if (synth) {
      refreshVoices();
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', refreshVoices);
      } else {
        synth.onvoiceschanged = refreshVoices;
      }
    }

    return () => {
      mountedRef.current = false;
      playTokenRef.current += 1;
      stopAudioElement();
      activeUtteranceRef.current = null;
      if (synth) {
        if (typeof synth.removeEventListener === 'function') {
          synth.removeEventListener('voiceschanged', refreshVoices);
        } else if (synth.onvoiceschanged === refreshVoices) {
          synth.onvoiceschanged = null;
        }
        synth.cancel();
      }
    };
  }, [stopAudioElement]);

  const stop = useCallback(() => {
    playTokenRef.current += 1;
    stopAudioElement();

    const synth = getSpeechSynthesis();
    activeUtteranceRef.current = null;
    if (synth) {
      synth.cancel();
    }

    if (mountedRef.current) {
      setIsSpeaking(false);
      setActiveAudioKey(null);
    }
  }, [stopAudioElement]);

  const speakWithSynthesis = useCallback(
    (
      trimmedText: string,
      targetAccent: AccentLocale,
      targetRate: number,
      token: number,
      audioKey: SpeechAudioKey | null,
    ) => {
      const synth = getSpeechSynthesis();
      if (!synth || !trimmedText || playTokenRef.current !== token) {
        if (mountedRef.current && playTokenRef.current === token) {
          setIsSpeaking(false);
          setActiveAudioKey(null);
        }
        return;
      }

      activeUtteranceRef.current = null;
      synth.cancel();
      if (typeof synth.resume === 'function') {
        synth.resume();
      }

      // Re-query voices lazily because iOS Safari often populates them after first user gesture.
      const currentVoices = synth.getVoices();
      if (currentVoices.length > 0 && mountedRef.current) {
        voicesRef.current = currentVoices;
        setVoices(currentVoices);
      }

      const { voice } = findBestVoice(
        currentVoices.length > 0 ? currentVoices : voicesRef.current,
        targetAccent,
      );

      const utterance = new SpeechSynthesisUtterance(trimmedText);
      utterance.lang = voice?.lang || targetAccent;
      utterance.rate = targetRate;
      if (voice) {
        utterance.voice = voice;
      }

      activeUtteranceRef.current = utterance;
      if (mountedRef.current) {
        setIsSpeaking(true);
        setActiveAudioKey(audioKey);
      }

      const handleDone = () => {
        if (
          activeUtteranceRef.current !== utterance ||
          playTokenRef.current !== token
        ) {
          return;
        }
        activeUtteranceRef.current = null;
        if (mountedRef.current) {
          setIsSpeaking(false);
          setActiveAudioKey(null);
        }
      };

      utterance.onend = handleDone;
      utterance.onerror = handleDone;

      try {
        synth.speak(utterance);
      } catch {
        handleDone();
      }
    },
    [],
  );

  const speak = useCallback(
    (text: string, override?: SpeakCallOptions) => {
      const trimmed = text.trim();
      const rawAudioKey = override?.audioKey;
      const validAudioKey =
        rawAudioKey && rawAudioKey.wordId.trim() !== ''
          ? {
              wordId: rawAudioKey.wordId.trim(),
              kind: rawAudioKey.kind,
            }
          : null;

      if (!trimmed && !validAudioKey) return;

      const targetAccent = override?.accent ?? defaultAccent;
      const rawRate = override?.rate ?? defaultRate;
      const targetRate =
        Number.isFinite(rawRate) && rawRate > 0 ? rawRate : 1;

      const token = ++playTokenRef.current;

      // Cancel any ongoing audio element and speechSynthesis utterance before starting.
      stopAudioElement();
      const synth = getSpeechSynthesis();
      activeUtteranceRef.current = null;
      if (synth) {
        synth.cancel();
      }

      if (targetAccent === 'en-GB' && validAudioKey && isAudioSupported()) {
        try {
          if (!audioRef.current) {
            audioRef.current = new window.Audio();
          }
          const audio = audioRef.current as ExtendedAudioElement;
          const audioUrl = getKokoroAudioUrl(validAudioKey);

          let settled = false;
          const detachListeners = () => {
            if (typeof audio.removeEventListener === 'function') {
              audio.removeEventListener('ended', handleEnded);
              audio.removeEventListener('error', handleError);
              audio.removeEventListener('pause', handlePause);
            }
            if (audio.onended === handleEnded) audio.onended = null;
            if (audio.onerror === handleError) audio.onerror = null;
            if (audio.onpause === handlePause) audio.onpause = null;
            if (cleanupAudioRef.current === detachListeners) {
              cleanupAudioRef.current = null;
            }
          };

          const finishPlayback = () => {
            if (settled || playTokenRef.current !== token) return;
            settled = true;
            detachListeners();
            if (mountedRef.current) {
              setIsSpeaking(false);
              setActiveAudioKey(null);
            }
          };

          const fallbackToSynthesis = () => {
            if (settled || playTokenRef.current !== token) return;
            settled = true;
            detachListeners();
            speakWithSynthesis(
              trimmed,
              targetAccent,
              targetRate,
              token,
              validAudioKey,
            );
          };

          const handleEnded = () => finishPlayback();
          const handlePause = () => {
            // Ignore stale queued 'pause' events from a prior pause() immediately superseded by play().
            if (audio.paused === false) return;
            finishPlayback();
          };
          const handleError = () => fallbackToSynthesis();

          cleanupAudioRef.current = detachListeners;

          if (typeof audio.addEventListener === 'function') {
            audio.addEventListener('ended', handleEnded);
            audio.addEventListener('error', handleError);
            audio.addEventListener('pause', handlePause);
          }
          audio.onended = handleEnded;
          audio.onerror = handleError;
          audio.onpause = handlePause;

          audio.src = audioUrl;
          if ('defaultPlaybackRate' in audio) {
            try {
              audio.defaultPlaybackRate = targetRate;
            } catch {
              // Ignore read-only mocks
            }
          }
          audio.playbackRate = targetRate;
          applyPitchPreservation(audio);

          if (mountedRef.current) {
            setIsSpeaking(true);
            setActiveAudioKey(validAudioKey);
          }

          const playResult = audio.play();
          if (playResult && typeof playResult.catch === 'function') {
            playResult.catch((err: unknown) => {
              if (settled || playTokenRef.current !== token) return;
              if (isAbortError(err)) {
                finishPlayback();
                return;
              }
              fallbackToSynthesis();
            });
          }
          return;
        } catch (err) {
          if (isAbortError(err)) {
            if (mountedRef.current && playTokenRef.current === token) {
              setIsSpeaking(false);
              setActiveAudioKey(null);
            }
            return;
          }
          // Fall through silently to Web Speech API synthesis.
        }
      }

      speakWithSynthesis(
        trimmed,
        targetAccent,
        targetRate,
        token,
        validAudioKey,
      );
    },
    [defaultAccent, defaultRate, speakWithSynthesis, stopAudioElement],
  );

  const availableAccent = useMemo<AccentLocale | null>(() => {
    if (!isSupported) return null;
    if (defaultAccent === 'en-GB' && audioSupported) {
      return 'en-GB';
    }
    if (voices.length === 0) return defaultAccent;
    return findBestVoice(voices, defaultAccent).resolvedAccent;
  }, [audioSupported, defaultAccent, isSupported, voices]);

  return {
    isSupported,
    isSpeaking,
    activeAudioKey,
    speak,
    stop,
    availableAccent,
  };
}
