import { useEffect, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  CloudOff,
  Library,
  PenLine,
  RefreshCw,
  Settings2,
} from 'lucide-react';
import type { SyncStatus, ThemePreference } from '../../types/ielts';
import { ThemeToggle, resolveTheme } from '../ui';
import { GalleryBackdrop, type GalleryChapter } from './GalleryBackdrop';

export type AppTab = 'today' | 'dashboard' | 'sunday' | 'vocab';
export type { GalleryChapter };

export interface AppShellProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  syncStatus: SyncStatus;
  onOpenSyncModal: () => void;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  hideNavigation?: boolean;
  chapter?: GalleryChapter;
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
  chapter,
  children,
}: AppShellProps) {
  const [editorFocused, setEditorFocused] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(readIsCompactViewport);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() => resolveTheme(theme));

  useEffect(() => {
    setResolvedTheme(resolveTheme(theme));
    if (theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => setResolvedTheme(media.matches ? 'dark' : 'light');
    media.addEventListener?.('change', handleChange);
    return () => media.removeEventListener?.('change', handleChange);
  }, [theme]);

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
  const resolvedChapter: GalleryChapter =
    chapter ?? (activeTab === 'today' ? 'home' : activeTab);

  return (
    <>
      <GalleryBackdrop chapter={resolvedChapter} theme={resolvedTheme} />

      <div className="app-shell" data-chapter={resolvedChapter}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[2px] focus:bg-paper-surface focus:border focus:border-ink-primary focus:px-3.5 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-primary"
        >
          跳至主要內容
        </a>

        {!hideNavigation && (
          <header className="sticky top-0 z-30 safe-top bg-[var(--bg)] border-b border-hairline-default @container">
            <div className="mx-auto flex min-h-14 py-1 flex-wrap max-w-5xl items-center justify-between gap-x-2 gap-y-1.5 px-2.5 sm:px-6">
              {/* Left: Quiet /home/ backlink + Bodoni Moda masthead (never collapses at md+) */}
              <div className="order-1 flex flex-wrap md:flex-nowrap items-center gap-1 sm:gap-2.5 min-w-0 max-w-full md:shrink-0 @min-[54em]:flex-1">
                <a
                  href="/home/"
                  aria-label="返回 Paul 首頁"
                  className="inline-flex min-h-11 shrink-0 items-center gap-1 -ml-1.5 px-1.5 rounded-[2px] text-xs font-medium tracking-[0.16em] sm:tracking-[0.22em] text-ink-muted hover:text-ink-primary whitespace-nowrap ui-pressable"
                >
                  <span aria-hidden="true">←</span>
                  <span translate="no">PAUL</span>
                </a>
                <span aria-hidden="true" className="text-hairline-strong select-none shrink-0">
                  /
                </span>
                <button
                  type="button"
                  onClick={() => onTabChange('today')}
                  className="relative inline-flex min-h-11 min-w-0 md:shrink-0 items-center px-1 rounded-[2px] text-left cursor-pointer ui-pressable"
                >
                  <span className="inline-flex items-baseline gap-1.5 min-w-0">
                    <span
                      translate="no"
                      className="type-masthead text-base sm:text-[1.125rem] text-ink-primary whitespace-nowrap"
                    >
                      IELTS 8.0
                    </span>
                    <span className="hidden lg:inline font-ipa text-[11px] text-ink-muted whitespace-nowrap">
                      2027
                    </span>
                  </span>
                </button>
              </div>

              {/* Center: Desktop hairline chapter navigation (wraps cleanly onto row 2 when width is tight or text-zoomed) */}
              <nav
                aria-label="主要導覽"
                className="order-3 hidden md:flex w-full flex-wrap items-stretch justify-center gap-1 border-t border-hairline-default pt-1 @min-[54em]:order-2 @min-[54em]:w-auto @min-[54em]:shrink-0 @min-[54em]:border-t-0 @min-[54em]:pt-0"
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
                        'relative inline-flex min-h-11 pointer-fine:min-h-10 items-center justify-center gap-1.5 rounded-none border-0 bg-transparent',
                        'px-3.5 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ui-pressable',
                        isActive
                          ? 'text-ink-primary'
                          : 'text-ink-muted hover:text-ink-primary',
                      ].join(' ')}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="size-1 rounded-full bg-ink-primary shrink-0"
                        />
                      )}
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-2 -bottom-px h-[1.5px] bg-ink-primary"
                        />
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Right: Clean >=44px neutral sync button (zero overlapping hit-extender) + 44px ThemeToggle */}
              <div className="order-2 ml-auto flex items-center justify-end gap-1.5 sm:gap-2 shrink-0 max-w-full @min-[54em]:order-3 @min-[54em]:ml-0 @min-[54em]:flex-1">
                <button
                  type="button"
                  onClick={onOpenSyncModal}
                  aria-label={`雲端同步與設定（${syncStatus.label}）`}
                  title={syncStatus.label}
                  className={[
                    'relative inline-flex min-h-11 max-w-[8.25rem] sm:max-w-[10.5rem] items-center gap-1.5 rounded-[2px] border',
                    'px-2 sm:px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer ui-pressable',
                    syncDisplay.toneClass,
                  ].join(' ')}
                >
                  {SyncIcon ? (
                    <SyncIcon
                      className={[
                        'size-3.5 shrink-0',
                        syncDisplay.spinning ? 'text-ink-primary animate-spin motion-reduce:animate-none' : '',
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
                  <span className="min-w-0 truncate font-ipa tabular-nums-data">
                    {syncDisplay.shortLabel}
                  </span>
                  <Settings2
                    className="size-3.5 shrink-0 text-ink-tertiary"
                    aria-hidden="true"
                  />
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
            'relative z-10 flex-1 w-full mx-auto focus:outline-none',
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
            className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-[var(--bg)] border-t border-hairline-default safe-bottom"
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
                      'relative flex min-h-12 min-w-0 overflow-hidden flex-col items-center justify-center gap-0.5 rounded-none',
                      'px-1 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ui-pressable',
                      isActive
                        ? 'text-ink-primary'
                        : 'text-ink-muted hover:text-ink-primary',
                    ].join(' ')}
                  >
                    <span
                      aria-hidden="true"
                      className={[
                        'absolute inset-x-3 top-0 h-[1.5px] transition-opacity duration-150 motion-reduce:transition-none',
                        isActive ? 'bg-ink-primary opacity-100' : 'opacity-0',
                      ].join(' ')}
                    />
                    <Icon className="size-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span className="truncate max-w-full leading-tight">{label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </>
  );
}
