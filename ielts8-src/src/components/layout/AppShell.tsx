import { useEffect, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  CloudOff,
  Library,
  PenLine,
  RefreshCw,
} from 'lucide-react';
import type { SyncStatus, ThemePreference } from '../../types/ielts';
import { Badge, ThemeToggle } from '../ui';

export type AppTab = 'today' | 'dashboard' | 'sunday' | 'vocab';

export interface AppShellProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  syncStatus: SyncStatus;
  onOpenSyncModal: () => void;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  hideNavigation?: boolean;
  children: ReactNode;
}

interface NavItemConfig {
  id: AppTab;
  label: string;
  Icon: typeof BookOpen;
}

const NAV_ITEMS: readonly NavItemConfig[] = [
  { id: 'today', label: '今日', Icon: BookOpen },
  { id: 'dashboard', label: '儀表板', Icon: BarChart3 },
  { id: 'sunday', label: '週日產出', Icon: PenLine },
  { id: 'vocab', label: '詞庫', Icon: Library },
];

const COMPACT_KEYBOARD_HEIGHT_PX = 520;

function readIsCompactViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const vvHeight = window.visualViewport?.height;
  const effectiveHeight =
    typeof vvHeight === 'number' && vvHeight > 0
      ? Math.min(window.innerHeight, vvHeight)
      : window.innerHeight;
  return effectiveHeight < COMPACT_KEYBOARD_HEIGHT_PX;
}

function isEditorElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'TEXTAREA' ||
    target.dataset.editorFocused === 'true' ||
    Boolean(target.closest('[data-editor-focused="true"]'))
  );
}

interface CompactSyncDisplay {
  shortLabel: string;
  toneClass: string;
  dotClass?: string;
  Icon?: typeof RefreshCw;
  spinning: boolean;
}

function getCompactSyncDisplay(syncStatus: SyncStatus): CompactSyncDisplay {
  const pending = syncStatus.pendingCount ?? 0;

  switch (syncStatus.state) {
    case 'syncing':
      return {
        shortLabel: '同步中…',
        toneClass: 'text-ink-secondary border-hairline-default bg-paper-canvas hover:bg-paper-hover',
        Icon: RefreshCw,
        spinning: true,
      };
    case 'synced':
      return {
        shortLabel: pending > 0 ? `待同步 ${pending}` : '已同步',
        toneClass: 'text-ink-secondary border-hairline-default bg-paper-canvas hover:bg-paper-hover',
        dotClass: pending > 0 ? 'bg-status-warn-text' : 'bg-status-ok-text',
        spinning: false,
      };
    case 'offline':
      return {
        shortLabel: pending > 0 ? `離線 · ${pending}` : '離線已存',
        toneClass: 'text-ink-secondary border-hairline-default bg-paper-canvas hover:bg-paper-hover',
        Icon: CloudOff,
        spinning: false,
      };
    case 'error':
      return {
        shortLabel: pending > 0 ? `同步受阻 · ${pending}` : '同步受阻',
        toneClass: 'text-status-warn-text border-status-warn-border bg-status-warn-bg',
        Icon: AlertCircle,
        spinning: false,
      };
    case 'idle':
    default:
      return {
        shortLabel: pending > 0 ? `待同步 ${pending}` : '本機已存',
        toneClass: 'text-ink-secondary border-hairline-default bg-paper-canvas hover:bg-paper-hover',
        dotClass: pending > 0 ? 'bg-status-warn-text' : 'bg-ink-muted',
        spinning: false,
      };
  }
}

export function AppShell({
  activeTab,
  onTabChange,
  syncStatus,
  onOpenSyncModal,
  theme,
  onThemeChange,
  hideNavigation = false,
  children,
}: AppShellProps) {
  const [editorFocused, setEditorFocused] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(readIsCompactViewport);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const handleResize = () => {
      setIsCompactViewport(readIsCompactViewport());
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (isEditorElement(event.target)) {
        setEditorFocused(true);
        setIsCompactViewport(readIsCompactViewport());
      }
    };

    const handleFocusOut = (event: FocusEvent) => {
      if (!isEditorElement(event.target)) return;
      if (isEditorElement(event.relatedTarget)) return;
      window.setTimeout(() => {
        setEditorFocused(isEditorElement(document.activeElement));
      }, 0);
    };

    window.addEventListener('resize', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  const syncDisplay = getCompactSyncDisplay(syncStatus);
  const SyncIcon = syncDisplay.Icon;
  const hideMobileBottomNav = hideNavigation || (editorFocused && isCompactViewport);

  return (
    <div className="min-h-dvh flex flex-col bg-paper-canvas text-ink-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-paper-surface focus:px-3.5 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-primary focus:shadow-[var(--shadow-popover)]"
      >
        跳至主要內容
      </a>

      {!hideNavigation && (
        <header className="sticky top-0 z-30 safe-top bg-paper-surface border-b border-hairline-subtle">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
            {/* Left: Editorial app mark (flex-1 gutter pairs with right gutter for true-center desktop nav) */}
            <div className="flex flex-1 items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => onTabChange('today')}
                className="relative inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] px-1.5 -ml-1.5 text-left cursor-pointer ui-pressable"
              >
                <span className="font-semibold text-base tracking-tight text-ink-primary whitespace-nowrap">
                  IELTS 8.0
                </span>
                <Badge tone="pine" size="sm">
                  2027
                </Badge>
              </button>
            </div>

            {/* Center: Desktop text-only navigation (zero icons, zero font-weight shift, touch-safe >=44px on iPad) */}
            <nav
              aria-label="主要導覽"
              className="hidden md:flex items-center gap-1 shrink-0"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onTabChange(item.id)}
                    className={[
                      'relative inline-flex min-h-11 pointer-fine:min-h-10 items-center justify-center rounded-[var(--radius-control)]',
                      'px-3.5 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ui-pressable',
                      isActive
                        ? 'bg-pine-tint text-pine-ink'
                        : 'text-ink-secondary hover:bg-paper-hover hover:text-ink-primary',
                    ].join(' ')}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Right: Slim neutral sync pill (32px visual height + 48px touch extender) + Theme toggle */}
            <div className="flex flex-1 items-center justify-end gap-2 min-w-0">
              <button
                type="button"
                onClick={onOpenSyncModal}
                aria-label={`雲端同步與設定（${syncStatus.label}）`}
                title={syncStatus.label}
                className={[
                  'relative inline-flex h-8 max-w-[9.5rem] items-center gap-1.5 rounded-full border',
                  'px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer ui-pressable',
                  syncDisplay.toneClass,
                ].join(' ')}
              >
                <span
                  className="pointer-fine:hidden absolute top-1/2 left-1/2 h-[max(100%,3rem)] w-[max(100%,3rem)] -translate-x-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                {SyncIcon ? (
                  <SyncIcon
                    className={[
                      'size-3.5 shrink-0',
                      syncDisplay.spinning ? 'text-pine-ink animate-spin motion-reduce:animate-none' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className={[
                      'size-2 shrink-0 rounded-full',
                      syncDisplay.dotClass ?? 'bg-ink-muted',
                    ].join(' ')}
                    aria-hidden="true"
                  />
                )}
                <span className="min-w-0 truncate tabular-nums-data">
                  {syncDisplay.shortLabel}
                </span>
              </button>

              <ThemeToggle value={theme} onChange={onThemeChange} compact />
            </div>
          </div>
        </header>
      )}

      <main
        id="main-content"
        tabIndex={-1}
        className={[
          'flex-1 w-full mx-auto focus:outline-none',
          hideNavigation
            ? 'max-w-3xl px-4 sm:px-6 pt-0 pb-[calc(2rem+env(safe-area-inset-bottom,0px))]'
            : hideMobileBottomNav
              ? 'max-w-5xl px-4 sm:px-6 pt-5 sm:pt-7 pb-6 md:pb-12'
              : 'max-w-5xl px-4 sm:px-6 pt-5 sm:pt-7 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] md:pb-12',
        ].join(' ')}
      >
        {children}
      </main>

      {!hideMobileBottomNav && (
        <nav
          aria-label="行動版底部導覽"
          className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-paper-surface border-t border-hairline-default safe-bottom"
        >
          <div className="mx-auto grid h-16 max-w-lg grid-cols-4 gap-1 px-2 py-1">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onTabChange(id)}
                  className={[
                    'relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)]',
                    'px-1 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ui-pressable',
                    isActive
                      ? 'bg-pine-tint text-pine-ink'
                      : 'text-ink-secondary hover:text-ink-primary',
                  ].join(' ')}
                >
                  <span
                    aria-hidden="true"
                    className={[
                      'absolute top-0.5 h-0.5 w-6 rounded-full transition-opacity duration-150 motion-reduce:transition-none',
                      isActive ? 'bg-pine-solid opacity-100' : 'opacity-0',
                    ].join(' ')}
                  />
                  <Icon className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="truncate max-w-full leading-tight">{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
