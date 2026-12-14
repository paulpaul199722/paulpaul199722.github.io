import { useCallback, useEffect, useRef, useState } from 'react';
import type { SessionMode, ThemePreference } from './types/ielts';
import { useAppStore } from './context/AppStore';
import {
  ToastViewport,
  applyThemePreference,
  type ToastItem,
  type ToastTone,
} from './components/ui';
import { AppShell, type AppTab, type GalleryChapter } from './components/layout/AppShell';
import { SyncSettingsModal } from './components/sync/SyncSettingsModal';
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
  const [activeSession, setActiveSession] = useState<ActiveSessionState | null>(null);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const [syncSection, setSyncSection] = useState<SyncModalSection>('sync');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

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

  const handleTabChange = useCallback((tab: AppTab) => {
    if (tab === activeTabRef.current) {
      scrollToTopSmooth();
      return;
    }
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
  }, []);

  const startStudy = useCallback(
    (mode: SessionMode, options?: { allowExtraNew?: boolean }) => {
      clearToasts();
      setSessionComplete(false);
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
      setActiveSession(null);
      if (nextTab) {
        handleTabChange(nextTab);
      }
    },
    [clearToasts, handleTabChange]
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

  return (
    <>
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
        {renderContent()}
      </AppShell>

      <SyncSettingsModal
        open={syncOpen}
        onClose={() => setSyncOpen(false)}
        initialSection={syncSection}
        onToast={pushToast}
      />

      <ToastViewport
        toasts={toasts}
        onDismiss={dismissToast}
        compactBottom={Boolean(activeSession)}
      />
    </>
  );
}

export default App;
