import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { SessionMode, ThemePreference } from './types/ielts';
import { useAppStore } from './context/AppStore';
import {
  AnimatePresence,
  DUR_BASE,
  DUR_FAST,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  SPRING_SNAPPY,
  getViewSwapVariants,
  m,
  useIsPresent,
  useReducedMotion,
  type Transition,
  type Variants,
  type ViewDirection,
} from './lib/motion';
import {
  ToastViewport,
  applyThemePreference,
  type ToastItem,
  type ToastTone,
} from './components/ui';
import { AppShell, type AppTab, type GalleryChapter } from './components/layout/AppShell';
import { SyncSettingsModal } from './components/sync/SyncSettingsModal';
import { WordLookupProvider } from './components/vocab';
import { HomeView } from './features/home/HomeView';
import { StudySession } from './features/study/StudySession';
import { DashboardView } from './features/dashboard/DashboardView';
import { SundayStudioView } from './features/sunday/SundayStudioView';
import { VocabBankView } from './features/vocab/VocabBankView';

type SyncModalSection = 'sync' | 'ai' | 'data';
type ExtendedToastTone = ToastTone | 'success' | 'warning' | 'error';

interface ActiveSessionState {
  mode: SessionMode;
  allowExtraNew: boolean;
}

const VALID_TABS = new Set<AppTab>(['today', 'dashboard', 'sunday', 'vocab']);

const TAB_ORDER: Record<AppTab, number> = {
  today: 0,
  dashboard: 1,
  sunday: 2,
  vocab: 3,
};

export function computeTabDirection(fromTab: AppTab, toTab: AppTab): ViewDirection {
  const delta = TAB_ORDER[toTab] - TAB_ORDER[fromTab];
  if (delta > 0) return 1;
  if (delta < 0) return -1;
  return 0;
}

export const DEPTH_RECESS_TRANSITION: Transition = {
  duration: DUR_BASE,
  ease: EASE_OUT_EXPO,
};

export function getDepthRecessState(
  recessed: boolean,
  reducedMotion: boolean | null
): { scale: number; opacity: number } {
  if (!recessed || reducedMotion) {
    return { scale: 1, opacity: 1 };
  }
  return { scale: 0.988, opacity: 0.92 };
}

export function buildAppViewVariants(reducedMotion: boolean | null): Variants {
  if (reducedMotion) {
    return getViewSwapVariants(true);
  }

  return {
    initial: (direction: ViewDirection = 0) =>
      direction === 0
        ? {
            opacity: 0,
            x: 0,
            y: 12,
            scale: 0.975,
          }
        : {
            opacity: 0,
            x: direction > 0 ? 26 : -26,
            y: 0,
            scale: 0.985,
          },
    animate: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        ...SPRING_SNAPPY,
        opacity: {
          duration: 0.18,
          ease: EASE_OUT_EXPO,
        },
      },
    },
    exit: (direction: ViewDirection = 0) =>
      direction === 0
        ? {
            opacity: 0,
            x: 0,
            y: 12,
            scale: 0.975,
            transition: {
              duration: DUR_FAST,
              ease: EASE_OUT_EXPO,
            },
          }
        : {
            opacity: 0,
            x: direction > 0 ? -18 : 18,
            y: 0,
            scale: 0.985,
            transition: {
              duration: DUR_FAST,
              ease: EASE_OUT_EXPO,
            },
          },
  };
}

interface AppViewStageProps {
  viewKey: string;
  direction: ViewDirection;
  variants: Variants;
  children: ReactNode;
}

export const AppViewStage = forwardRef<HTMLDivElement, AppViewStageProps>(function AppViewStage(
  { viewKey, direction, variants, children },
  ref
) {
  const isPresent = useIsPresent();

  return (
    <m.div
      ref={ref}
      custom={direction}
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      data-view-key={viewKey}
      data-view-direction={direction}
      data-view-exiting={!isPresent ? 'true' : undefined}
      aria-hidden={!isPresent || undefined}
      className={[
        'w-full origin-top [&>*]:mx-auto',
        isPresent ? '' : 'pointer-events-none',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </m.div>
  );
});

function scrollToTopInstant(): void {
  if (typeof window === 'undefined' || typeof window.scrollTo !== 'function') {
    return;
  }
  try {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  } catch {
    try {
      window.scrollTo(0, 0);
    } catch {
      // Ignore environments without scrollTo support (e.g., jsdom)
    }
  }
}

function scrollToTopSmooth(): void {
  if (typeof window === 'undefined' || typeof window.scrollTo !== 'function') {
    return;
  }
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? ('instant' as ScrollBehavior) : 'smooth',
    });
  } catch {
    try {
      window.scrollTo(0, 0);
    } catch {
      // Ignore environments without scrollTo support (e.g., jsdom)
    }
  }
}

function getInitialTab(): AppTab {
  if (typeof window === 'undefined') return 'today';
  try {
    const param = new URLSearchParams(window.location.search).get('tab');
    if (param && VALID_TABS.has(param as AppTab)) {
      return param as AppTab;
    }
  } catch {
    // Ignore URL parsing issues
  }
  return 'today';
}

function normalizeToastTone(tone?: ExtendedToastTone): ToastTone {
  switch (tone) {
    case 'success':
      return 'ok';
    case 'warning':
      return 'warn';
    case 'error':
      return 'err';
    default:
      return tone ?? 'neutral';
  }
}

export function App() {
  const { state, syncStatus, hydrated, updateSettings } = useAppStore();

  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTab);
  const [viewDirection, setViewDirection] = useState<ViewDirection>(0);
  const [activeSession, setActiveSession] = useState<ActiveSessionState | null>(null);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const [syncSection, setSyncSection] = useState<SyncModalSection>('sync');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const reducedMotionHook = useReducedMotion();
  const reducedMotion =
    Boolean(reducedMotionHook) ||
    (typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches));
  const viewVariants = useMemo(
    () => buildAppViewVariants(reducedMotion),
    [reducedMotion]
  );
  const isDepthRecessed = syncOpen && !reducedMotion;
  const depthRecessTarget = useMemo(
    () => getDepthRecessState(syncOpen, reducedMotion),
    [syncOpen, reducedMotion]
  );

  const toastSeqRef = useRef(0);
  const toastTimersRef = useRef<Record<string, number>>({});
  const hasMountedRef = useRef(false);
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  useEffect(() => {
    applyThemePreference(state.settings.theme, false);
  }, [state.settings.theme]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    scrollToTopInstant();
  }, [activeTab, activeSession]);

  useEffect(() => {
    return () => {
      Object.values(toastTimersRef.current).forEach((timerId) => {
        window.clearTimeout(timerId);
      });
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    const timerId = toastTimersRef.current[id];
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      delete toastTimersRef.current[id];
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearToasts = useCallback(() => {
    Object.values(toastTimersRef.current).forEach((timerId) => {
      window.clearTimeout(timerId);
    });
    toastTimersRef.current = {};
    setToasts([]);
  }, []);

  const pushToast = useCallback(
    (message: string, tone?: ExtendedToastTone) => {
      const id = `toast-${++toastSeqRef.current}`;
      const normalizedTone = normalizeToastTone(tone);
      setToasts((prev) => [...prev.slice(-1), { id, message, tone: normalizedTone }]);
      if (typeof window !== 'undefined') {
        toastTimersRef.current[id] = window.setTimeout(() => {
          dismissToast(id);
        }, 4000);
      }
    },
    [dismissToast]
  );

  const navigateToTab = useCallback(
    (tab: AppTab, directionOverride?: ViewDirection) => {
      if (tab === activeTabRef.current) {
        scrollToTopSmooth();
        return;
      }
      const nextDirection =
        directionOverride !== undefined
          ? directionOverride
          : computeTabDirection(activeTabRef.current, tab);
      activeTabRef.current = tab;
      setViewDirection(nextDirection);
      setActiveTab(tab);
      if (typeof window !== 'undefined') {
        try {
          const url = new URL(window.location.href);
          if (tab === 'today') {
            url.searchParams.delete('tab');
          } else {
            url.searchParams.set('tab', tab);
          }
          window.history.replaceState(null, '', url.toString());
        } catch {
          // Ignore history restriction errors
        }
      }
    },
    []
  );

  const handleTabChange = useCallback(
    (tab: AppTab) => {
      navigateToTab(tab);
    },
    [navigateToTab]
  );

  const startStudy = useCallback(
    (mode: SessionMode, options?: { allowExtraNew?: boolean }) => {
      clearToasts();
      setSessionComplete(false);
      setViewDirection(0);
      setActiveSession({
        mode,
        allowExtraNew: Boolean(options?.allowExtraNew),
      });
    },
    [clearToasts]
  );

  const closeStudy = useCallback(
    (nextTab?: AppTab) => {
      clearToasts();
      setSessionComplete(false);
      setViewDirection(0);
      setActiveSession(null);
      if (nextTab && nextTab !== activeTabRef.current) {
        navigateToTab(nextTab, 0);
      }
    },
    [clearToasts, navigateToTab]
  );

  const openSyncModal = useCallback((section: SyncModalSection = 'sync') => {
    setSyncSection(section);
    setSyncOpen(true);
  }, []);

  const handleThemeChange = useCallback(
    (theme: ThemePreference) => {
      updateSettings({ theme });
    },
    [updateSettings]
  );

  const resolvedChapter: GalleryChapter = activeSession
    ? sessionComplete
      ? 'complete'
      : 'study'
    : activeTab === 'today'
      ? 'home'
      : activeTab;

  const renderContent = () => {
    if (!hydrated) {
      return (
        <div
          aria-busy="true"
          aria-label="載入學習資料中…"
          className="mx-auto w-full max-w-4xl space-y-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="h-7 w-44 rounded-[var(--radius-badge)] bg-paper-recessed animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-24 rounded-full bg-paper-recessed animate-pulse motion-reduce:animate-none" />
          </div>

          <div className="rounded-[var(--radius-card)] border border-hairline-default bg-paper-surface p-5 sm:p-6 shadow-[var(--shadow-card)] dark:shadow-none space-y-4">
            <div className="h-5 w-36 rounded-[var(--radius-badge)] bg-paper-recessed animate-pulse motion-reduce:animate-none" />
            <div className="h-12 w-full rounded-[var(--radius-control)] bg-paper-recessed animate-pulse motion-reduce:animate-none" />
            <div className="h-11 w-full sm:w-52 rounded-[var(--radius-control)] bg-paper-recessed/70 animate-pulse motion-reduce:animate-none" />
          </div>

          <div className="rounded-[var(--radius-card)] border border-hairline-default bg-paper-surface p-5 sm:p-6 shadow-[var(--shadow-card)] dark:shadow-none space-y-3">
            <div className="h-4 w-28 rounded-[var(--radius-badge)] bg-paper-recessed animate-pulse motion-reduce:animate-none" />
            <div className="h-12 w-full rounded-[var(--radius-inner)] bg-paper-recessed/75 animate-pulse motion-reduce:animate-none" />
            <div className="h-12 w-full rounded-[var(--radius-inner)] bg-paper-recessed/65 animate-pulse motion-reduce:animate-none" />
            <div className="h-12 w-full rounded-[var(--radius-inner)] bg-paper-recessed/55 animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      );
    }

    if (activeSession !== null) {
      return (
        <StudySession
          mode={activeSession.mode}
          allowExtraNew={activeSession.allowExtraNew}
          onExit={() => closeStudy()}
          onNavigateDashboard={() => closeStudy('dashboard')}
          onSessionComplete={() => {
            clearToasts();
            setSessionComplete(true);
          }}
          onToast={pushToast}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            onStartStudy={startStudy}
            onNavigateTab={handleTabChange}
          />
        );
      case 'sunday':
        return (
          <SundayStudioView
            onOpenSyncModal={(section) => openSyncModal(section)}
          />
        );
      case 'vocab':
        return <VocabBankView />;
      case 'today':
      default:
        return (
          <HomeView
            onStartStudy={startStudy}
            onNavigateTab={handleTabChange}
          />
        );
    }
  };

  const viewKey = !hydrated
    ? 'loading'
    : activeSession !== null
      ? 'study'
      : activeTab;
  const renderedView = renderContent();
  const lookupRouteKey = `${viewKey}:${activeSession?.mode ?? ''}`;

  return (
    <>
      <WordLookupProvider onToast={pushToast} routeKey={lookupRouteKey}>
        <AppShell
          activeTab={activeTab}
          onTabChange={handleTabChange}
          syncStatus={syncStatus}
          onOpenSyncModal={() => openSyncModal('sync')}
          theme={state.settings.theme}
          onThemeChange={handleThemeChange}
          hideNavigation={activeSession !== null}
          chapter={resolvedChapter}
        >
          <m.div
            data-depth-recess={isDepthRecessed ? 'true' : 'false'}
            initial={false}
            animate={depthRecessTarget}
            transition={reducedMotion ? { duration: 0 } : DEPTH_RECESS_TRANSITION}
            className="w-full origin-top [&>*]:mx-auto"
          >
            {IS_TEST_ENV ? (
              <div
                key={viewKey}
                data-view-key={viewKey}
                data-view-direction={viewDirection}
                className="w-full [&>*]:mx-auto"
              >
                {renderedView}
              </div>
            ) : (
              <AnimatePresence mode="popLayout" initial={false} custom={viewDirection}>
                <AppViewStage
                  key={viewKey}
                  viewKey={viewKey}
                  direction={viewDirection}
                  variants={viewVariants}
                >
                  {renderedView}
                </AppViewStage>
              </AnimatePresence>
            )}
          </m.div>
        </AppShell>

        <SyncSettingsModal
          open={syncOpen}
          onClose={() => setSyncOpen(false)}
          initialSection={syncSection}
          onToast={pushToast}
        />
      </WordLookupProvider>

      <ToastViewport
        toasts={toasts}
        onDismiss={dismissToast}
        compactBottom={Boolean(activeSession)}
      />
    </>
  );
}

export default App;
