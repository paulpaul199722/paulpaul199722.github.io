import type { CSSProperties, ReactNode } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { useTripStore } from '../../context/TripStore';
import { SPRING_PILL } from '../../lib/motion';
import type { ActiveTab, SyncStatus } from '../../types/trip';
import { ThemeToggle } from '../ui/ThemeToggle';

export interface AppShellProps {
  children: ReactNode;
}

const NAV_TABS: ReadonlyArray<{ id: ActiveTab; label: string }> = [
  { id: 'itinerary', label: '行程' },
  { id: 'hotels', label: '選宿' },
  { id: 'index', label: '索引' },
  { id: 'toolkit', label: '工具' },
];

function getSyncIndicator(status: SyncStatus): {
  label: string;
  pulse: boolean;
  style: CSSProperties;
} {
  switch (status) {
    case 'synced':
      return {
        label: '已雲端同步',
        pulse: false,
        style: {
          backgroundColor: 'var(--w-accent)',
          opacity: 0.85,
        },
      };
    case 'syncing':
      return {
        label: '雲端同步中',
        pulse: true,
        style: {
          backgroundColor: 'var(--w-accent)',
        },
      };
    case 'offline':
      return {
        label: '離線模式 · 本機已儲存',
        pulse: false,
        style: {
          backgroundColor: 'transparent',
          border: '1px solid var(--w-faint)',
        },
      };
    case 'missing_table':
      return {
        label: '本機安全儲存',
        pulse: false,
        style: {
          backgroundColor: 'var(--w-faint)',
          opacity: 0.48,
        },
      };
    case 'local':
    default:
      return {
        label: '純本機儲存',
        pulse: false,
        style: {
          backgroundColor: 'var(--w-faint)',
          opacity: 0.45,
        },
      };
  }
}

export function AppShell({ children }: AppShellProps) {
  const { activeTab, setActiveTab, syncStatus } = useTripStore();
  const isItinerary = activeTab === 'itinerary';
  const syncIndicator = getSyncIndicator(syncStatus);

  return (
    <div
      className={
        isItinerary
          ? 'flex h-[100dvh] w-full flex-col overflow-hidden'
          : 'flex min-h-[100dvh] w-full flex-col'
      }
      style={{
        backgroundColor: 'var(--w-bg)',
        color: 'var(--w-ink)',
      }}
    >
      <header
        className="sticky top-0 z-[600] h-12 w-full shrink-0 border-b"
        style={{
          backgroundColor: 'var(--w-paper)',
          borderColor: 'var(--w-line)',
        }}
      >
        <div className="mx-auto grid h-full w-full grid-cols-[auto_1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-2 px-2.5 sm:px-5">
          <button
            type="button"
            onClick={() => setActiveTab('itinerary')}
            aria-label="返回東北 2027 行程"
            className="justify-self-start flex h-full items-center min-w-0 font-serif text-[12.5px] sm:text-sm font-semibold tracking-[0.03em] sm:tracking-[0.04em] whitespace-nowrap cursor-pointer transition-opacity duration-150 select-none hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            style={{ color: 'var(--w-ink)' }}
          >
            東北 · 2027
          </button>

          <LayoutGroup id="jp-top-nav">
            <nav
              aria-label="主導覽"
              className="justify-self-center flex h-full items-center gap-0.5 sm:gap-2"
            >
              {NAV_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    data-nav-tab={tab.id}
                    className={`relative flex h-full min-w-[44px] items-center justify-center px-1.5 sm:px-4 text-[13px] sm:text-sm tracking-[0.03em] sm:tracking-[0.04em] whitespace-nowrap cursor-pointer transition-colors duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--w-accent)] ${
                      isActive
                        ? 'font-medium text-[var(--w-ink)]'
                        : 'font-normal text-[var(--w-sub)] hover:text-[var(--w-ink)]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="jp-nav-active-underline"
                        transition={SPRING_PILL}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-1.5 sm:inset-x-3 bottom-0 h-[1.5px] rounded-full"
                        style={{ backgroundColor: 'var(--w-accent)' }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </LayoutGroup>

          <div className="justify-self-end flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <span
              role="status"
              aria-label={syncIndicator.label}
              title={syncIndicator.label}
              data-sync-status={syncStatus}
              className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${
                syncIndicator.pulse
                  ? 'animate-pulse motion-reduce:animate-none'
                  : ''
              }`}
              style={syncIndicator.style}
            />
          </div>
        </div>
      </header>

      <main
        className={
          isItinerary
            ? 'relative h-[calc(100dvh-48px)] min-h-0 w-full overflow-hidden'
            : 'flex-1 w-full pb-[env(safe-area-inset-bottom,0px)]'
        }
      >
        {children}
      </main>
    </div>
  );
}

export default AppShell;
