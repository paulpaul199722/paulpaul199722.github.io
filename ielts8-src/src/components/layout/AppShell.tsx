import { useEffect, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  CloudOff,
  Library,
  PenLine,
  RefreshCw,
  Settings2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { SyncStatus, ThemePreference } from '../../types/ielts';
import {
  AnimatePresence,
  DUR_SWAP,
  EASE_DRAWER,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  SPRING_PILL,
  SPRING_SNAPPY,
  TRANSITION_FAST,
  TRANSITION_REDUCED,
  m,
  useIsPresent,
  useReducedMotion,
  type Transition,
} from '../../lib/motion';
import { playSwitch, playTap, useSfxMuted } from '../../lib/soundFx';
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
const HEADER_SCROLL_THRESHOLD_PX = 8;

const NAV_DRAWER_TRANSITION: Transition = {
  duration: DUR_SWAP,
  ease: EASE_DRAWER,
};

const SFX_ICON_MORPH_TRANSITION: Transition = {
  duration: 0.18,
  ease: EASE_OUT_EXPO,
};

const MOBILE_NAV_ICON_ACTIVE_SPRING: Transition = {
  type: 'spring',
  stiffness: 480,
  damping: 24,
  mass: 0.72,
};

function readIsHeaderScrolled(): boolean {
  if (typeof window === 'undefined') return false;
  return (window.scrollY ?? window.pageYOffset ?? 0) > HEADER_SCROLL_THRESHOLD_PX;
}

interface AppShellHeaderProps {
  scrolled: boolean;
  reducedMotion: boolean | null;
  navDrawerTransition: Transition;
  children: ReactNode;
}

function AppShellHeader({
  scrolled,
  reducedMotion,
  navDrawerTransition,
  children,
}: AppShellHeaderProps) {
  const isPresent = useIsPresent();

  return (
    <m.header
      initial={
        IS_TEST_ENV
          ? false
          : reducedMotion
            ? { opacity: 0 }
            : { y: -12, opacity: 0 }
      }
      animate={{ y: 0, opacity: 1 }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: TRANSITION_REDUCED }
          : {
              y: -12,
              opacity: 0,
              transition: NAV_DRAWER_TRANSITION,
            }
      }
      transition={navDrawerTransition}
      data-scrolled={scrolled ? 'true' : 'false'}
      aria-hidden={!isPresent || undefined}
      className={[
        isPresent ? 'sticky top-0' : 'fixed inset-x-0 top-0 pointer-events-none',
        'z-30 safe-top border-b @container',
        'transition-[background-color,border-color,box-shadow,backdrop-filter] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none',
        scrolled
          ? 'bg-paper-surface/94 backdrop-blur-xl border-hairline-default shadow-[var(--shadow-popover)] dark:bg-paper-surface/92 dark:border-hairline-default dark:shadow-none'
          : 'bg-paper-canvas/92 backdrop-blur-md border-hairline-subtle shadow-none',
      ].join(' ')}
    >
      {children}
    </m.header>
  );
}

interface AppShellMobileNavProps {
  reducedMotion: boolean | null;
  navDrawerTransition: Transition;
  children: ReactNode;
}

function AppShellMobileNav({
  reducedMotion,
  navDrawerTransition,
  children,
}: AppShellMobileNavProps) {
  const isPresent = useIsPresent();

  return (
    <m.nav
      aria-label="行動版底部導覽"
      initial={
        IS_TEST_ENV
          ? false
          : reducedMotion
            ? { opacity: 0 }
            : { y: '100%', opacity: 0 }
      }
      animate={{ y: 0, opacity: 1 }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: TRANSITION_REDUCED }
          : {
              y: '100%',
              opacity: 0,
              transition: NAV_DRAWER_TRANSITION,
            }
      }
      transition={navDrawerTransition}
      aria-hidden={!isPresent || undefined}
      className={[
        isPresent ? '' : 'pointer-events-none',
        'md:hidden fixed inset-x-0 bottom-0 z-30 bg-paper-surface/95 backdrop-blur-md border-t border-hairline-default pb-[env(safe-area-inset-bottom,0px)]',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </m.nav>
  );
}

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
        toneClass:
          'text-ink-secondary border-hairline-default bg-paper-surface ui-btn-secondary',
        Icon: RefreshCw,
        spinning: true,
      };
    case 'synced':
      return {
        shortLabel: pending > 0 ? `待同步 ${pending}` : '已同步',
        toneClass:
          'text-ink-secondary border-hairline-default bg-paper-surface ui-btn-secondary',
        dotClass: pending > 0 ? 'bg-status-warn-text' : 'bg-status-ok-text',
        spinning: false,
      };
    case 'offline':
      return {
        shortLabel: pending > 0 ? `離線 · ${pending}` : '離線已存',
        toneClass:
          'text-ink-secondary border-hairline-default bg-paper-surface ui-btn-secondary',
        Icon: CloudOff,
        spinning: false,
      };
    case 'error':
      return {
        shortLabel: pending > 0 ? `同步受阻 · ${pending}` : '同步受阻',
        toneClass:
          'text-status-warn-text border-status-warn-border bg-status-warn-bg',
        Icon: AlertCircle,
        spinning: false,
      };
    case 'idle':
    default:
      return {
        shortLabel: pending > 0 ? `待同步 ${pending}` : '本機已存',
        toneClass:
          'text-ink-secondary border-hairline-default bg-paper-surface ui-btn-secondary',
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
  const [isScrolled, setIsScrolled] = useState<boolean>(readIsHeaderScrolled);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    resolveTheme(theme)
  );
  const [sfxMuted, toggleSfxMuted] = useSfxMuted();

  useEffect(() => {
    setResolvedTheme(resolveTheme(theme));
    if (theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => setResolvedTheme(media.matches ? 'dark' : 'light');
    media.addEventListener?.('change', handleChange);
    return () => media.removeEventListener?.('change', handleChange);
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId: number | null = null;

    const syncScrolled = () => {
      rafId = null;
      const next = readIsHeaderScrolled();
      setIsScrolled((prev) => (prev === next ? prev : next));
    };

    const handleScroll = () => {
      if (IS_TEST_ENV) {
        syncScrolled();
        return;
      }
      if (rafId !== null) return;
      if (typeof window.requestAnimationFrame === 'function') {
        rafId = window.requestAnimationFrame(syncScrolled);
      } else {
        syncScrolled();
      }
    };

    syncScrolled();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  useEffect(() => {
    const next = readIsHeaderScrolled();
    setIsScrolled((prev) => (prev === next ? prev : next));
  }, [hideNavigation]);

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

  const reducedMotion = useReducedMotion();
  const navPillTransition = reducedMotion ? TRANSITION_REDUCED : SPRING_PILL;
  const navDrawerTransition = reducedMotion ? TRANSITION_REDUCED : NAV_DRAWER_TRANSITION;
  const syncIndicatorTransition = reducedMotion ? TRANSITION_REDUCED : TRANSITION_FAST;

  const syncDisplay = getCompactSyncDisplay(syncStatus);
  const SyncIcon = syncDisplay.Icon;
  const keyboardHidden = editorFocused && isCompactViewport;
  const hideMobileBottomNav = hideNavigation || keyboardHidden;
  const resolvedChapter: GalleryChapter =
    chapter ?? (activeTab === 'today' ? 'home' : activeTab);

  const handleNavSelect = (tab: AppTab) => {
    playSwitch();
    onTabChange(tab);
  };

  const handleBrandClick = () => {
    if (activeTab !== 'today') {
      playSwitch();
    } else {
      playTap();
    }
    onTabChange('today');
  };

  const handleOpenSync = () => {
    playTap();
    onOpenSyncModal();
  };

  const handleToggleSfx = () => {
    const wasMuted = sfxMuted;
    toggleSfxMuted();
    if (wasMuted) {
      playTap();
    }
  };

  const sfxIcon = sfxMuted ? (
    <VolumeX className="size-[18px]" strokeWidth={1.65} aria-hidden="true" />
  ) : (
    <Volume2 className="size-[18px]" strokeWidth={1.65} aria-hidden="true" />
  );

  const syncIndicatorNode = (
    <m.span
      key={syncStatus.state}
      data-sync-indicator={syncStatus.state}
      initial={
        IS_TEST_ENV
          ? false
          : reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.9 }
      }
      animate={{ opacity: 1, scale: 1 }}
      exit={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.9 }
      }
      transition={syncIndicatorTransition}
      className="pointer-events-none col-start-1 row-start-1 inline-flex items-center justify-center"
      aria-hidden="true"
    >
      {SyncIcon ? (
        <SyncIcon
          className={[
            'size-3.5 shrink-0',
            syncDisplay.spinning
              ? 'text-pine-ink animate-spin motion-reduce:animate-none'
              : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden="true"
        />
      ) : (
        <span
          className={[
            'size-2 shrink-0 rounded-full transition-colors duration-150 motion-reduce:transition-none',
            syncDisplay.dotClass ?? 'bg-ink-muted',
          ].join(' ')}
          aria-hidden="true"
        />
      )}
    </m.span>
  );

  const headerElement = !hideNavigation ? (
    <AppShellHeader
      key="app-shell-header"
      scrolled={isScrolled}
      reducedMotion={reducedMotion}
      navDrawerTransition={navDrawerTransition}
    >
      <div className="mx-auto flex min-h-14 sm:min-h-16 py-1.5 flex-wrap w-full max-w-5xl items-center justify-between gap-x-1.5 sm:gap-x-4 gap-y-1.5 px-3.5 sm:px-6 lg:px-8">
        {/* Left: Quiet /home/ portal backlink + Oxford Pine folio colophon & IELTS 8.0 wordmark */}
        <div className="order-1 flex items-center gap-0.5 sm:gap-2 min-w-0 max-w-full md:shrink-0 @min-[54em]:flex-1">
          <a
            href="/home/"
            aria-label="返回 Paul 首頁"
            title="返回 Paul 首頁"
            className="inline-flex size-11 -ml-2.5 sm:-ml-2 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-transparent text-ink-tertiary ui-pressable ui-hover-control"
          >
            <ArrowLeft
              className="size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>
          <button
            type="button"
            onClick={handleBrandClick}
            className="relative inline-flex min-h-11 min-w-0 md:shrink-0 items-center gap-2 sm:gap-2.5 rounded-[var(--radius-control)] px-1 sm:px-1.5 py-1 text-left cursor-pointer ui-pressable ui-hover-surface"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-badge)] bg-pine-solid text-on-accent font-editorial text-[0.8125rem] font-semibold leading-none tracking-tight tabular-nums-data select-none"
            >
              8.0
            </span>
            <span className="flex flex-col min-w-0 leading-none">
              <span
                translate="no"
                className="type-masthead text-[0.9375rem] sm:text-[1.0625rem] text-ink-primary whitespace-nowrap"
              >
                IELTS 8.0
              </span>
              <span className="hidden lg:block mt-1 text-[11px] font-medium leading-none text-ink-tertiary whitespace-nowrap">
                每日 10 分鐘
              </span>
            </span>
          </button>
        </div>

        {/* Center: Desktop horizontal capsule navigation (spring layoutId pill, zero font-weight shift) */}
        <nav
          aria-label="主要導覽"
          className="order-3 hidden md:flex w-full flex-wrap items-center justify-center gap-1 border-t border-hairline-subtle pt-1.5 @min-[54em]:order-2 @min-[54em]:w-auto @min-[54em]:shrink-0 @min-[54em]:border-t-0 @min-[54em]:pt-0"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavSelect(item.id)}
                className={[
                  'relative inline-flex min-h-11 items-center justify-center rounded-full border border-transparent',
                  'px-4 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ui-pressable',
                  isActive
                    ? 'text-pine-ink'
                    : 'bg-transparent text-ink-secondary ui-btn-ghost',
                ].join(' ')}
              >
                {isActive && (
                  <m.span
                    layoutId={IS_TEST_ENV ? undefined : 'desktop-nav-pill'}
                    aria-hidden="true"
                    data-nav-pill="desktop"
                    style={{ borderRadius: 9999 }}
                    className="pointer-events-none absolute -inset-px rounded-full bg-pine-tint border border-pine-tint-border shadow-[0_1px_10px_-2px_color-mix(in_oklch,var(--pine-solid)_24%,transparent),inset_0_1px_0_rgba(255,254,251,0.7)] dark:shadow-none dark:ring-1 dark:ring-inset dark:ring-pine-ink/20"
                    transition={navPillTransition}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Calm rounded sync capsule + tactile SFX toggle + compact ThemeToggle */}
        <div className="order-2 ml-auto flex items-center justify-end gap-0.5 sm:gap-1.5 shrink-0 max-w-full @min-[54em]:order-3 @min-[54em]:ml-0 @min-[54em]:flex-1">
          <button
            type="button"
            onClick={handleOpenSync}
            aria-label={`雲端同步與設定（${syncStatus.label}）`}
            title={syncStatus.label}
            className={[
              'relative inline-flex min-h-11 max-w-[6.75rem] sm:max-w-[11.5rem] items-center gap-1 sm:gap-2 rounded-full border',
              'px-2 sm:px-3.5 text-xs font-medium whitespace-nowrap cursor-pointer ui-pressable',
              syncDisplay.toneClass,
            ].join(' ')}
          >
            <span
              className="inline-grid size-3.5 shrink-0 place-items-center"
              aria-hidden="true"
            >
              {IS_TEST_ENV ? (
                syncIndicatorNode
              ) : (
                <AnimatePresence initial={false}>{syncIndicatorNode}</AnimatePresence>
              )}
            </span>
            <span className="min-w-0 truncate tabular-nums-data">
              {syncDisplay.shortLabel}
            </span>
            <Settings2
              className="size-3.5 shrink-0 text-ink-tertiary"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={handleToggleSfx}
            aria-pressed={!sfxMuted}
            aria-label={
              sfxMuted
                ? '觸感微音效（目前靜音，點擊開啟）'
                : '觸感微音效（目前開啟，點擊靜音）'
            }
            title={
              sfxMuted
                ? '觸感微音效：已靜音（點擊開啟）'
                : '觸感微音效：已開啟（點擊靜音）'
            }
            data-sfx-toggle="true"
            data-sfx-muted={sfxMuted ? 'true' : 'false'}
            className={[
              'relative inline-grid place-items-center shrink-0 min-h-11 min-w-11 size-11 p-0',
              'rounded-[var(--radius-control)] border border-transparent bg-transparent',
              sfxMuted ? 'text-ink-tertiary' : 'text-ink-primary',
              'cursor-pointer ui-pressable ui-hover-control motion-reduce:transition-none',
            ].join(' ')}
          >
            <span className="inline-grid size-5 place-items-center" aria-hidden="true">
              {IS_TEST_ENV ? (
                <span
                  data-sfx-icon={sfxMuted ? 'muted' : 'active'}
                  className="col-start-1 row-start-1 inline-flex items-center justify-center"
                >
                  {sfxIcon}
                </span>
              ) : (
                <AnimatePresence initial={false}>
                  <m.span
                    key={sfxMuted ? 'muted' : 'active'}
                    data-sfx-icon={sfxMuted ? 'muted' : 'active'}
                    initial={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.82, rotate: -24 }
                    }
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.82, rotate: 24 }
                    }
                    transition={
                      reducedMotion ? TRANSITION_REDUCED : SFX_ICON_MORPH_TRANSITION
                    }
                    className="pointer-events-none col-start-1 row-start-1 inline-flex items-center justify-center"
                  >
                    {sfxIcon}
                  </m.span>
                </AnimatePresence>
              )}
            </span>
          </button>

          <ThemeToggle
            value={theme}
            onChange={onThemeChange}
            compact
            className="-mr-2 sm:-mr-1.5"
          />
        </div>
      </div>
    </AppShellHeader>
  ) : null;

  const mobileBottomNavElement = !hideNavigation ? (
    <AppShellMobileNav
      key="app-shell-mobile-nav"
      reducedMotion={reducedMotion}
      navDrawerTransition={navDrawerTransition}
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-4 gap-1 px-2 py-1.5">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleNavSelect(id)}
              className={[
                'relative flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-inner)]',
                'px-1 py-0.5 text-xs font-medium whitespace-nowrap cursor-pointer ui-pressable',
                isActive
                  ? 'text-pine-ink'
                  : 'text-ink-tertiary ui-tab-inactive',
              ].join(' ')}
            >
              <span
                aria-hidden="true"
                className={[
                  'relative inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150 motion-reduce:transition-none',
                  isActive ? 'text-pine-ink' : 'text-current',
                ].join(' ')}
              >
                {isActive && (
                  <m.span
                    layoutId={IS_TEST_ENV ? undefined : 'mobile-nav-pill'}
                    aria-hidden="true"
                    data-nav-pill="mobile"
                    style={{ borderRadius: 9999 }}
                    className="pointer-events-none absolute inset-0 rounded-full bg-pine-tint border border-pine-tint-border shadow-[0_1px_8px_-2px_color-mix(in_oklch,var(--pine-solid)_22%,transparent),inset_0_1px_0_rgba(255,254,251,0.65)] dark:shadow-none dark:ring-1 dark:ring-inset dark:ring-pine-ink/20"
                    transition={navPillTransition}
                  />
                )}
                <m.span
                  data-nav-icon={id}
                  data-nav-icon-active={isActive ? 'true' : 'false'}
                  className="relative z-10 inline-flex items-center justify-center"
                  initial={false}
                  animate={{
                    scale: IS_TEST_ENV || reducedMotion ? 1 : isActive ? 1.12 : 1,
                  }}
                  transition={
                    reducedMotion
                      ? TRANSITION_REDUCED
                      : isActive
                        ? MOBILE_NAV_ICON_ACTIVE_SPRING
                        : SPRING_SNAPPY
                  }
                >
                  <Icon
                    className="size-[19px] shrink-0"
                    strokeWidth={isActive ? 2 : 1.65}
                    aria-hidden="true"
                  />
                </m.span>
              </span>
              <span className="truncate max-w-full leading-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </AppShellMobileNav>
  ) : null;

  return (
    <>
      <GalleryBackdrop chapter={resolvedChapter} theme={resolvedTheme} />

      <div className="app-shell" data-chapter={resolvedChapter}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-paper-surface focus:border focus:border-pine-solid focus:px-3.5 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-primary focus:shadow-[var(--shadow-popover)] dark:focus:shadow-none"
        >
          跳至主要內容
        </a>

        {IS_TEST_ENV ? (
          headerElement
        ) : (
          <AnimatePresence initial={false}>{headerElement}</AnimatePresence>
        )}

        <main
          id="main-content"
          tabIndex={-1}
          className={[
            'relative z-10 flex-1 w-full mx-auto overflow-x-clip focus:outline-none [&>*]:mx-auto',
            hideNavigation
              ? 'max-w-3xl px-4 sm:px-6 lg:px-8 pt-0 pb-[calc(2rem+env(safe-area-inset-bottom,0px))]'
              : hideMobileBottomNav
                ? 'max-w-5xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-6 md:pb-12'
                : 'max-w-5xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:pb-12',
          ].join(' ')}
        >
          {children}
        </main>

        {/* Keyboard-triggered hiding bypasses AnimatePresence to stay instant (never fights virtual keyboard) */}
        {!keyboardHidden &&
          (IS_TEST_ENV ? (
            mobileBottomNavElement
          ) : (
            <AnimatePresence initial={false}>{mobileBottomNavElement}</AnimatePresence>
          ))}
      </div>
    </>
  );
}
