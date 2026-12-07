import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AccentLocale, SpeechRate } from '../types/ielts';

export interface UseSpeechOptions {
  accent?: AccentLocale;
  rate?: SpeechRate;
}

export interface SpeakCallOptions {
  accent?: AccentLocale;
  rate?: SpeechRate;
}

export interface UseSpeechReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  speak: (text: string, override?: SpeakCallOptions) => void;
  stop: () => void;
  availableAccent: AccentLocale | null;
}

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

function normalizeLangTag(lang: string): string {
  return lang.replace(/_/g, '-').toLowerCase();
}

function findBestVoice(
  voices: SpeechSynthesisVoice[],
  targetAccent: AccentLocale,
): { voice: SpeechSynthesisVoice | null; resolvedAccent: AccentLocale } {
  const targetPrefix = targetAccent.toLowerCase();
  const fallbackAccent: AccentLocale =
    targetAccent === 'en-GB' ? 'en-US' : 'en-GB';
  const fallbackPrefix = fallbackAccent.toLowerCase();

  const scoreVoice = (voice: SpeechSynthesisVoice): number => {
    let score = 0;
    const name = voice.name.toLowerCase();
    if (voice.localService) score += 2;
    if (name.includes('natural') || name.includes('enhanced') || name.includes('neural')) {
      score += 3;
    }
    if (name.includes('google') || name.includes('daniel') || name.includes('kate') || name.includes('samantha')) {
      score += 1;
    }
    return score;
  };

  const exactMatches = voices
    .filter((v) => normalizeLangTag(v.lang) === targetPrefix)
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));

  if (exactMatches.length > 0) {
    return { voice: exactMatches[0], resolvedAccent: targetAccent };
  }

  const prefixMatches = voices
    .filter((v) => normalizeLangTag(v.lang).startsWith(targetPrefix))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));

  if (prefixMatches.length > 0) {
    return { voice: prefixMatches[0], resolvedAccent: targetAccent };
  }

  const fallbackMatches = voices
    .filter((v) => normalizeLangTag(v.lang).startsWith(fallbackPrefix))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));

  if (fallbackMatches.length > 0) {
    return { voice: fallbackMatches[0], resolvedAccent: fallbackAccent };
  }

  const anyEnglish = voices
    .filter((v) => normalizeLangTag(v.lang).startsWith('en'))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));

  if (anyEnglish.length > 0) {
    return {
      voice: anyEnglish[0],
      resolvedAccent: normalizeLangTag(anyEnglish[0].lang).startsWith('en-us')
        ? 'en-US'
        : targetAccent,
    };
  }

  return { voice: null, resolvedAccent: targetAccent };
}

/**
 * Manual-playback Web Speech API hook supporting `en-GB` (default) and `en-US`
 * accents at `1x` or `0.85x` speed, with iOS Safari `voiceschanged` handling.
 */
export function useSpeech(options: UseSpeechOptions = {}): UseSpeechReturn {
  const defaultAccent: AccentLocale = options.accent ?? 'en-GB';
  const defaultRate: SpeechRate = options.rate ?? 1;

  const isSupported = getSpeechSynthesis() !== null;
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => {
    const synth = getSpeechSynthesis();
    return synth?.getVoices?.() ?? [];
  });

  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const synth = getSpeechSynthesis();
    if (!synth) {
      return () => {
        mountedRef.current = false;
      };
    }

    const refreshVoices = () => {
      if (!mountedRef.current) return;
      const list = synth.getVoices();
      setVoices(list);
    };

    refreshVoices();

    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refreshVoices);
    } else {
      synth.onvoiceschanged = refreshVoices;
    }

    return () => {
      mountedRef.current = false;
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', refreshVoices);
      } else if (synth.onvoiceschanged === refreshVoices) {
        synth.onvoiceschanged = null;
      }
      activeUtteranceRef.current = null;
      synth.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    const synth = getSpeechSynthesis();
    activeUtteranceRef.current = null;
    if (synth) {
      synth.cancel();
    }
    if (mountedRef.current) {
      setIsSpeaking(false);
    }
  }, []);

  const speak = useCallback(
    (text: string, override?: SpeakCallOptions) => {
      const synth = getSpeechSynthesis();
      const trimmed = text.trim();
      if (!synth || !trimmed) return;

      const targetAccent = override?.accent ?? defaultAccent;
      const targetRate = override?.rate ?? defaultRate;

      // Clear any previous utterance before queuing the new one.
      activeUtteranceRef.current = null;
      synth.cancel();
      if (typeof synth.resume === 'function') {
        synth.resume();
      }

      // Re-query voices lazily because iOS Safari often populates them after first user gesture.
      const currentVoices = synth.getVoices();
      if (currentVoices.length > 0 && mountedRef.current) {
        setVoices(currentVoices);
      }

      const { voice } = findBestVoice(
        currentVoices.length > 0 ? currentVoices : voices,
        targetAccent,
      );

      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.lang = voice?.lang || targetAccent;
      utterance.rate = targetRate;
      if (voice) {
        utterance.voice = voice;
      }

      activeUtteranceRef.current = utterance;
      if (mountedRef.current) {
        setIsSpeaking(true);
      }

      const handleDone = () => {
        if (activeUtteranceRef.current !== utterance) return;
        activeUtteranceRef.current = null;
        if (mountedRef.current) {
          setIsSpeaking(false);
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
    [defaultAccent, defaultRate, voices],
  );

  const availableAccent = useMemo<AccentLocale | null>(() => {
    if (!isSupported) return null;
    if (voices.length === 0) return defaultAccent;
    return findBestVoice(voices, defaultAccent).resolvedAccent;
  }, [defaultAccent, isSupported, voices]);

  return {
    isSupported,
    isSpeaking,
    speak,
    stop,
    availableAccent,
  };
}
