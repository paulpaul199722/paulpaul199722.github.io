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
import type {
  ActiveTab,
  DayId,
  EmailFormValues,
  MapMode,
  PlanMode,
  SyncStatus,
  ThemeMode,
  TripDay,
  TripUserState,
} from '../types/trip';
import { getTripDays } from '../data/tripDays';
import {
  loadEmailForm,
  loadUserState,
  mergeTripStates,
  normalizeRoomCode,
  sanitizePlanMode,
  saveEmailForm,
  saveUserState,
} from '../lib/storage';
import {
  pullRoomState,
  pushRoomState,
  resetSchemaUnavailableCache,
  subscribeRoomState,
} from '../lib/supabaseSync';

export type { SyncStatus };

export interface TripStoreContextValue {
  state: TripUserState;
  planMode: PlanMode;
  setPlanMode: (mode: PlanMode) => void;
  activeTripDays: TripDay[];
  emailForm: EmailFormValues;
  syncStatus: SyncStatus;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedDayId: DayId;
  selectedStopIdx: number;
  selectDay: (dayId: DayId) => void;
  selectStop: (idx: number) => void;
  jumpToPlace: (dayId: DayId, placeId?: string, stopId?: string) => void;
  toggleStopChecked: (stopId: string) => void;
  toggleStar: (id: string) => void;
  toggleDismissed: (id: string) => void;
  clearDismissed: (ids: string[]) => void;
  markLinkWatched: (url: string) => void;
  toggleDeadline: (id: string) => void;
  toggleGear: (id: string) => void;
  setJpyRate: (rate: number) => void;
  setTheme: (t: ThemeMode) => void;
  setMapMode: (m: MapMode) => void;
  setRoomCode: (code: string) => void;
  updateEmailForm: (patch: Partial<EmailFormValues>) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const SYNC_DEBOUNCE_MS = 600;
const TOAST_DURATION_MS = 2400;

const THEME_META_COLOR: Record<ThemeMode, string> = {
  washi: '#F8F6F1',
  nocturne: '#0D1117',
};

const TripStoreContext = createContext<TripStoreContextValue | null>(null);

function parseTabFromHash(hash: string): ActiveTab {
  const normalized = hash.replace(/^#/, '').trim().toLowerCase();
  if (normalized === 'hotels') return 'hotels';
  if (normalized === 'index') return 'index';
  if (normalized === 'toolkit') return 'toolkit';
  if (normalized === 'itinerary') return 'itinerary';
  return 'itinerary';
}

function getInitialActiveTab(): ActiveTab {
  if (typeof window === 'undefined' || !window.location) {
    return 'itinerary';
  }
  return parseTabFromHash(window.location.hash ?? '');
}

function syncTabToUrlHash(tab: ActiveTab): void {
  if (typeof window === 'undefined' || !window.location) return;
  const targetUrl =
    tab === 'itinerary'
      ? `${window.location.pathname}${window.location.search}`
      : `#${tab}`;
  try {
    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(null, '', targetUrl);
    }
  } catch {
    // Safe fallback in jsdom/SSR/sandboxed environments where history is restricted
  }
}

function recordsEqual(
  a: Record<string, boolean>,
  b: Record<string, boolean>
): boolean {
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  for (const key of aKeys) {
    if (a[key] !== b[key]) return false;
  }
  return true;
}

function statesEqual(a: TripUserState, b: TripUserState): boolean {
  return (
    a.jpyPer100Hkd === b.jpyPer100Hkd &&
    a.theme === b.theme &&
    a.mapMode === b.mapMode &&
    a.planMode === b.planMode &&
    a.roomCode === b.roomCode &&
    a.updatedAt === b.updatedAt &&
    recordsEqual(a.checkedStops, b.checkedStops) &&
    recordsEqual(a.starredItems, b.starredItems) &&
    recordsEqual(a.dismissedItems, b.dismissedItems) &&
    recordsEqual(a.watchedLinks, b.watchedLinks) &&
    recordsEqual(a.doneDeadlines, b.doneDeadlines) &&
    recordsEqual(a.checkedGear, b.checkedGear)
  );
}

function resolveDayAndStop(
  days: TripDay[],
  dayId: DayId,
  placeId?: string,
  stopId?: string
): { dayId: DayId; stopIdx: number } {
  const targetDay = days.find((d) => d.id === dayId);

  const matchInDay = (
    stops: { id: string; placeId?: string; foodIds?: string[] }[]
  ): number => {
    if (stopId) {
      const byStopId = stops.findIndex((s) => s.id === stopId);
      if (byStopId >= 0) return byStopId;
    }
    if (placeId) {
      const byPlaceId = stops.findIndex(
        (s) => s.placeId === placeId || s.id === placeId
      );
      if (byPlaceId >= 0) return byPlaceId;
      const byFoodId = stops.findIndex(
        (s) => Array.isArray(s.foodIds) && s.foodIds.includes(placeId)
      );
      if (byFoodId >= 0) return byFoodId;
    }
    return -1;
  };

  if (targetDay) {
    const idx = matchInDay(targetDay.stops);
    if (idx >= 0) {
      return { dayId: targetDay.id, stopIdx: idx };
    }
  }

  if (stopId || placeId) {
    for (const day of days) {
      if (day.id === dayId) continue;
      const idx = matchInDay(day.stops);
      if (idx >= 0) {
        return { dayId: day.id, stopIdx: idx };
      }
    }
  }

  return {
    dayId: targetDay ? targetDay.id : days[0]?.id ?? 'D1',
    stopIdx: 0,
  };
}

export function TripProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TripUserState>(() => loadUserState());
  const [emailForm, setEmailForm] = useState<EmailFormValues>(() =>
    loadEmailForm()
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    loadUserState().roomCode ? 'syncing' : 'local'
  );
  const [activeTab, setActiveTabState] = useState<ActiveTab>(() =>
    getInitialActiveTab()
  );
  const [selectedDayId, setSelectedDayId] = useState<DayId>('D1');
  const [selectedStopIdx, setSelectedStopIdx] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Incremented only for local user mutations (never for remote pulls/events)
  const [localMutationSeq, setLocalMutationSeq] = useState<number>(0);
  // Incremented on explicit room reconnect or browser online recovery
  const [syncEpoch, setSyncEpoch] = useState<number>(0);

  const stateRef = useRef<TripUserState>(state);
  stateRef.current = state;

  const planMode = state.planMode;
  const activeTripDays = useMemo(() => getTripDays(planMode), [planMode]);

  const prevPlanModeRef = useRef<PlanMode>(planMode);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset selected stop cleanly when planMode changes (local switch or remote sync)
  useEffect(() => {
    if (prevPlanModeRef.current !== planMode) {
      prevPlanModeRef.current = planMode;
      setSelectedStopIdx(0);
    }
  }, [planMode]);

  // Sync activeTab with browser URL hashchange (Back/Forward & direct #hotels links)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleHashChange = () => {
      setActiveTabState(parseTabFromHash(window.location.hash ?? ''));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Persist TripUserState locally whenever it changes
  useEffect(() => {
    saveUserState(state);
  }, [state]);

  // Sync theme to <html data-theme="..."> and <meta id="meta-theme-color">
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.theme = state.theme;
    const meta =
      document.getElementById('meta-theme-color') ??
      document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_META_COLOR[state.theme]);
    }
  }, [state.theme]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        clearTimeout(toastTimerRef.current);
      }
      if (pushTimerRef.current !== null) {
        clearTimeout(pushTimerRef.current);
      }
    };
  }, []);

  // Room connect: initial pull + merge + optional push + Realtime subscription
  useEffect(() => {
    const room = normalizeRoomCode(state.roomCode);
    if (!room) {
      setSyncStatus('local');
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    const handleOnline = () => {
      if (!cancelled) {
        setSyncEpoch((n) => n + 1);
      }
    };
    const handleOffline = () => {
      if (!cancelled) {
        setSyncStatus('offline');
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    const connect = async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setSyncStatus('offline');
        return;
      }

      setSyncStatus('syncing');
      const pullRes = await pullRoomState(room);
      if (cancelled) return;

      if (!pullRes.ok) {
        setSyncStatus(pullRes.missingSchema ? 'missing_table' : 'offline');
        return;
      }

      const currentLocal = stateRef.current;
      if (pullRes.data) {
        const merged = mergeTripStates(currentLocal, pullRes.data);
        if (!statesEqual(currentLocal, merged)) {
          stateRef.current = merged;
          setState(merged);
        }
        if (!statesEqual(merged, pullRes.data)) {
          const pushRes = await pushRoomState(room, merged);
          if (cancelled) return;
          if (!pushRes.ok) {
            setSyncStatus(pushRes.missingSchema ? 'missing_table' : 'offline');
            return;
          }
        }
      } else {
        const seedState: TripUserState =
          currentLocal.updatedAt > 0
            ? currentLocal
            : { ...currentLocal, updatedAt: Date.now() };
        const pushRes = await pushRoomState(room, seedState);
        if (cancelled) return;
        if (!pushRes.ok) {
          setSyncStatus(pushRes.missingSchema ? 'missing_table' : 'offline');
          return;
        }
      }

      if (cancelled) return;
      setSyncStatus('synced');

      unsubscribe = subscribeRoomState(
        room,
        (remoteState) => {
          if (cancelled) return;
          setState((prev) => {
            const merged = mergeTripStates(prev, remoteState);
            return statesEqual(prev, merged) ? prev : merged;
          });
        },
        (channelStatus) => {
          if (cancelled) return;
          setSyncStatus(channelStatus);
        }
      );
    };

    void connect();

    return () => {
      cancelled = true;
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, [state.roomCode, syncEpoch]);

  // Debounced (600ms) auto-sync push after local user edits
  useEffect(() => {
    const room = normalizeRoomCode(stateRef.current.roomCode);
    if (!room || localMutationSeq === 0) {
      return;
    }

    if (pushTimerRef.current !== null) {
      clearTimeout(pushTimerRef.current);
    }

    let cancelled = false;
    pushTimerRef.current = setTimeout(() => {
      pushTimerRef.current = null;
      if (cancelled) return;
      const activeRoom = normalizeRoomCode(stateRef.current.roomCode);
      if (!activeRoom) return;

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setSyncStatus('offline');
        return;
      }

      setSyncStatus('syncing');
      void pushRoomState(activeRoom, stateRef.current).then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setSyncStatus('synced');
        } else {
          setSyncStatus(res.missingSchema ? 'missing_table' : 'offline');
        }
      });
    }, SYNC_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      if (pushTimerRef.current !== null) {
        clearTimeout(pushTimerRef.current);
        pushTimerRef.current = null;
      }
    };
  }, [localMutationSeq]);

  const commitLocalMutation = useCallback(
    (updater: (prev: TripUserState) => TripUserState) => {
      setState((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        return {
          ...next,
          updatedAt: Date.now(),
        };
      });
      setLocalMutationSeq((n) => n + 1);
    },
    []
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null;
      setToastMessage(null);
    }, TOAST_DURATION_MS);
  }, []);

  const setActiveTab = useCallback((tab: ActiveTab) => {
    setActiveTabState(tab);
    syncTabToUrlHash(tab);
  }, []);

  const selectDay = useCallback((dayId: DayId) => {
    setSelectedDayId(dayId);
    setSelectedStopIdx(0);
  }, []);

  const selectStop = useCallback(
    (idx: number) => {
      const day = activeTripDays.find((d) => d.id === selectedDayId);
      const maxIdx = day && day.stops.length > 0 ? day.stops.length - 1 : 0;
      const clamped = Math.max(0, Math.min(maxIdx, Math.floor(idx)));
      setSelectedStopIdx(clamped);
    },
    [activeTripDays, selectedDayId]
  );

  const jumpToPlace = useCallback(
    (dayId: DayId, placeId?: string, stopId?: string) => {
      const resolved = resolveDayAndStop(activeTripDays, dayId, placeId, stopId);
      setActiveTabState('itinerary');
      syncTabToUrlHash('itinerary');
      setSelectedDayId(resolved.dayId);
      setSelectedStopIdx(resolved.stopIdx);
    },
    [activeTripDays]
  );

  const setPlanMode = useCallback(
    (mode: PlanMode) => {
      const nextMode = sanitizePlanMode(mode);
      if (stateRef.current.planMode === nextMode) return;
      commitLocalMutation((prev) =>
        prev.planMode === nextMode ? prev : { ...prev, planMode: nextMode }
      );
      setSelectedStopIdx(0);
    },
    [commitLocalMutation]
  );

  const toggleStopChecked = useCallback(
    (stopId: string) => {
      if (!stopId) return;
      commitLocalMutation((prev) => ({
        ...prev,
        checkedStops: {
          ...prev.checkedStops,
          [stopId]: !prev.checkedStops[stopId],
        },
      }));
    },
    [commitLocalMutation]
  );

  const toggleStar = useCallback(
    (id: string) => {
      if (!id) return;
      commitLocalMutation((prev) => {
        const nextStarred = !prev.starredItems[id];
        return {
          ...prev,
          starredItems: {
            ...prev.starredItems,
            [id]: nextStarred,
          },
          dismissedItems:
            nextStarred && prev.dismissedItems[id]
              ? {
                  ...prev.dismissedItems,
                  [id]: false,
                }
              : prev.dismissedItems,
        };
      });
    },
    [commitLocalMutation]
  );

  const toggleDismissed = useCallback(
    (id: string) => {
      if (!id) return;
      commitLocalMutation((prev) => {
        const nextDismissed = !prev.dismissedItems[id];
        return {
          ...prev,
          dismissedItems: {
            ...prev.dismissedItems,
            [id]: nextDismissed,
          },
          starredItems:
            nextDismissed && prev.starredItems[id]
              ? {
                  ...prev.starredItems,
                  [id]: false,
                }
              : prev.starredItems,
        };
      });
    },
    [commitLocalMutation]
  );

  const clearDismissed = useCallback(
    (ids: string[]) => {
      if (!ids || ids.length === 0) return;
      commitLocalMutation((prev) => {
        let changed = false;
        const nextDismissed = { ...prev.dismissedItems };
        for (const id of ids) {
          if (nextDismissed[id]) {
            nextDismissed[id] = false;
            changed = true;
          }
        }
        return changed ? { ...prev, dismissedItems: nextDismissed } : prev;
      });
    },
    [commitLocalMutation]
  );

  const markLinkWatched = useCallback(
    (url: string) => {
      if (!url) return;
      if (stateRef.current.watchedLinks[url]) return;
      commitLocalMutation((prev) => {
        if (prev.watchedLinks[url]) return prev;
        return {
          ...prev,
          watchedLinks: {
            ...prev.watchedLinks,
            [url]: true,
          },
        };
      });
    },
    [commitLocalMutation]
  );

  const toggleDeadline = useCallback(
    (id: string) => {
      if (!id) return;
      commitLocalMutation((prev) => ({
        ...prev,
        doneDeadlines: {
          ...prev.doneDeadlines,
          [id]: !prev.doneDeadlines[id],
        },
      }));
    },
    [commitLocalMutation]
  );

  const toggleGear = useCallback(
    (id: string) => {
      if (!id) return;
      commitLocalMutation((prev) => ({
        ...prev,
        checkedGear: {
          ...prev.checkedGear,
          [id]: !prev.checkedGear[id],
        },
      }));
    },
    [commitLocalMutation]
  );

  const setJpyRate = useCallback(
    (rate: number) => {
      if (!Number.isFinite(rate) || rate <= 0 || rate >= 1000) return;
      const rounded = Math.round(rate * 10000) / 10000;
      commitLocalMutation((prev) =>
        prev.jpyPer100Hkd === rounded ? prev : { ...prev, jpyPer100Hkd: rounded }
      );
    },
    [commitLocalMutation]
  );

  const setTheme = useCallback(
    (t: ThemeMode) => {
      const nextTheme: ThemeMode = t === 'nocturne' ? 'nocturne' : 'washi';
      commitLocalMutation((prev) =>
        prev.theme === nextTheme ? prev : { ...prev, theme: nextTheme }
      );
    },
    [commitLocalMutation]
  );

  const setMapMode = useCallback(
    (m: MapMode) => {
      const nextMode: MapMode = m === 'topo' ? 'topo' : 'street';
      commitLocalMutation((prev) =>
        prev.mapMode === nextMode ? prev : { ...prev, mapMode: nextMode }
      );
    },
    [commitLocalMutation]
  );

  const setRoomCode = useCallback((code: string) => {
    const normalized = normalizeRoomCode(code);
    if (pushTimerRef.current !== null) {
      clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }

    if (!normalized) {
      setState((prev) =>
        prev.roomCode === '' ? prev : { ...prev, roomCode: '' }
      );
      setSyncStatus('local');
      return;
    }

    resetSchemaUnavailableCache();
    setState((prev) =>
      prev.roomCode === normalized ? prev : { ...prev, roomCode: normalized }
    );
    setSyncEpoch((n) => n + 1);
  }, []);

  // STRICTLY LOCAL ONLY — persists only to jp_sendai_2027_email_local_v1, never triggers Supabase sync
  const updateEmailForm = useCallback((patch: Partial<EmailFormValues>) => {
    setEmailForm((prev) => {
      const next: EmailFormValues = { ...prev, ...patch };
      saveEmailForm(next);
      return next;
    });
  }, []);

  const value = useMemo<TripStoreContextValue>(
    () => ({
      state,
      planMode,
      setPlanMode,
      activeTripDays,
      emailForm,
      syncStatus,
      activeTab,
      setActiveTab,
      selectedDayId,
      selectedStopIdx,
      selectDay,
      selectStop,
      jumpToPlace,
      toggleStopChecked,
      toggleStar,
      toggleDismissed,
      clearDismissed,
      markLinkWatched,
      toggleDeadline,
      toggleGear,
      setJpyRate,
      setTheme,
      setMapMode,
      setRoomCode,
      updateEmailForm,
      toastMessage,
      showToast,
    }),
    [
      state,
      planMode,
      setPlanMode,
      activeTripDays,
      emailForm,
      syncStatus,
      activeTab,
      setActiveTab,
      selectedDayId,
      selectedStopIdx,
      selectDay,
      selectStop,
      jumpToPlace,
      toggleStopChecked,
      toggleStar,
      toggleDismissed,
      clearDismissed,
      markLinkWatched,
      toggleDeadline,
      toggleGear,
      setJpyRate,
      setTheme,
      setMapMode,
      setRoomCode,
      updateEmailForm,
      toastMessage,
      showToast,
    ]
  );

  return (
    <TripStoreContext.Provider value={value}>
      {children}
    </TripStoreContext.Provider>
  );
}

export function useTripStore(): TripStoreContextValue {
  const ctx = useContext(TripStoreContext);
  if (!ctx) {
    throw new Error('useTripStore must be used within a TripProvider');
  }
  return ctx;
}
