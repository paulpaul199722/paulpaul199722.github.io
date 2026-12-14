import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { VOCAB_LIST } from '../../data/vocab';
import {
  getLoadedClickLexicon,
  lookupWordAsync,
  normalizeLookupToken,
  preloadClickLexicon,
  resolveWordLookup,
  type WordLookupResult,
} from '../../lib/wordLookup';
import { WordLookupPopover } from './WordLookupPopover';

export type WordLookupToastTone = 'ok' | 'warn' | 'err' | 'neutral';

export interface WordLookupRequest {
  surfaceWord: string;
  sourceSentence: string;
  sourceWordId?: string;
  anchorRect?: DOMRect | null;
}

export interface WordLookupProviderProps {
  children: ReactNode;
  onToast?: (msg: string, tone?: WordLookupToastTone) => void;
  routeKey?: string;
}

export interface WordLookupContextValue {
  activeRequest: WordLookupRequest | null;
  activeResult: WordLookupResult | null;
  lexiconReady: boolean;
  isLoadingLexicon: boolean;
  isOpen: boolean;
  openLookup: (request: WordLookupRequest) => void;
  closeLookup: () => void;
  preloadLexicon: () => void;
  notifyToast: (msg: string, tone?: WordLookupToastTone) => void;
}

const WordLookupContext = createContext<WordLookupContextValue | null>(null);

type IdleCapableWindow = Window & {
  requestIdleCallback?: (
    cb: () => void,
    options?: { timeout?: number }
  ) => number;
  cancelIdleCallback?: (handle: number) => void;
};

export function WordLookupProvider({
  children,
  onToast,
  routeKey,
}: WordLookupProviderProps) {
  const [activeRequest, setActiveRequest] = useState<WordLookupRequest | null>(
    null
  );
  const [activeResult, setActiveResult] = useState<WordLookupResult | null>(
    null
  );
  const [lexiconReady, setLexiconReady] = useState<boolean>(
    () => getLoadedClickLexicon() !== null
  );
  const [isLoadingLexicon, setIsLoadingLexicon] = useState<boolean>(false);

  const mountedRef = useRef(true);
  const requestSeqRef = useRef(0);
  const prevRouteKeyRef = useRef(routeKey);
  const onToastRef = useRef(onToast);
  onToastRef.current = onToast;

  const triggerPreload = useCallback(() => {
    if (getLoadedClickLexicon()) {
      if (mountedRef.current) {
        setLexiconReady(true);
      }
      return;
    }
    void preloadClickLexicon()
      .then(() => {
        if (!mountedRef.current) return;
        setLexiconReady(true);
      })
      .catch(() => {
        // Offline lexicon load errors degrade gracefully without crashing UI
      });
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    if (getLoadedClickLexicon()) {
      setLexiconReady(true);
      return () => {
        mountedRef.current = false;
      };
    }

    if (typeof window === 'undefined') {
      return () => {
        mountedRef.current = false;
      };
    }

    const idleWin = window as IdleCapableWindow;
    let idleId: number | null = null;
    let timerId: number | null = null;

    if (typeof idleWin.requestIdleCallback === 'function') {
      idleId = idleWin.requestIdleCallback(
        () => {
          triggerPreload();
        },
        { timeout: 1500 }
      );
    } else {
      timerId = window.setTimeout(() => {
        triggerPreload();
      }, 500);
    }

    return () => {
      mountedRef.current = false;
      if (idleId !== null && typeof idleWin.cancelIdleCallback === 'function') {
        idleWin.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [triggerPreload]);

  const closeLookup = useCallback(() => {
    requestSeqRef.current += 1;
    setActiveRequest(null);
    setActiveResult(null);
    setIsLoadingLexicon(false);
  }, []);

  useEffect(() => {
    if (prevRouteKeyRef.current !== routeKey) {
      prevRouteKeyRef.current = routeKey;
      closeLookup();
    }
  }, [routeKey, closeLookup]);

  const openLookup = useCallback((request: WordLookupRequest) => {
    const cleanSurface = request.surfaceWord.trim();
    const normalized = normalizeLookupToken(cleanSurface);
    if (!normalized) return;

    const seq = ++requestSeqRef.current;
    const loadedLexicon = getLoadedClickLexicon();
    const immediateResult = resolveWordLookup(
      cleanSurface,
      VOCAB_LIST,
      loadedLexicon
    );

    const normalizedRequest: WordLookupRequest = {
      surfaceWord: cleanSurface,
      sourceSentence: request.sourceSentence.trim(),
      sourceWordId: request.sourceWordId?.trim() || undefined,
      anchorRect: request.anchorRect ?? null,
    };

    setActiveRequest(normalizedRequest);
    setActiveResult(immediateResult);

    if (loadedLexicon) {
      setLexiconReady(true);
      setIsLoadingLexicon(false);
      return;
    }

    setIsLoadingLexicon(true);
    void lookupWordAsync(cleanSurface, VOCAB_LIST)
      .then((resolved) => {
        if (!mountedRef.current) return;
        setLexiconReady(true);
        if (requestSeqRef.current !== seq) return;
        setActiveResult(resolved);
        setIsLoadingLexicon(false);
      })
      .catch(() => {
        if (!mountedRef.current || requestSeqRef.current !== seq) return;
        setIsLoadingLexicon(false);
      });
  }, []);

  const notifyToast = useCallback(
    (msg: string, tone?: WordLookupToastTone) => {
      onToastRef.current?.(msg, tone);
    },
    []
  );

  const value = useMemo<WordLookupContextValue>(
    () => ({
      activeRequest,
      activeResult,
      lexiconReady,
      isLoadingLexicon,
      isOpen: activeRequest !== null && activeResult !== null,
      openLookup,
      closeLookup,
      preloadLexicon: triggerPreload,
      notifyToast,
    }),
    [
      activeRequest,
      activeResult,
      lexiconReady,
      isLoadingLexicon,
      openLookup,
      closeLookup,
      triggerPreload,
      notifyToast,
    ]
  );

  return (
    <WordLookupContext.Provider value={value}>
      {children}
      <WordLookupPopover
        request={activeRequest}
        result={activeResult}
        isLoadingLexicon={isLoadingLexicon}
        onClose={closeLookup}
        onToast={notifyToast}
      />
    </WordLookupContext.Provider>
  );
}

/**
 * Returns the nearest WordLookupContext value, or `null` when rendered outside
 * `<WordLookupProvider>` so `<InteractiveText>` degrades gracefully in isolated tests.
 */
export function useWordLookup(): WordLookupContextValue | null {
  return useContext(WordLookupContext);
}
