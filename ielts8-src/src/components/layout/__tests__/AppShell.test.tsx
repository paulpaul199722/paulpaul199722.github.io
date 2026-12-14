import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  App,
  AppViewStage,
  DEPTH_RECESS_TRANSITION,
  buildAppViewVariants,
  computeTabDirection,
  getDepthRecessState,
} from '../../../App';
import {
  AnimatePresence,
  DUR_BASE,
  DUR_FAST,
  EASE_OUT_EXPO,
  LazyMotion,
  SPRING_SNAPPY,
  domMax,
} from '../../../lib/motion';
import {
  SFX_MUTED_STORAGE_KEY,
  isSfxMuted,
  resetSoundFxForTest,
  setSfxMuted,
} from '../../../lib/soundFx';
import { AppStoreProvider } from '../../../context/AppStore';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { ToastViewport } from '../../ui/Toast';
import { AppShell } from '../AppShell';

interface RecordedOscillator {
  type: OscillatorType;
  startFreq: number | null;
  endFreq: number | null;
}

function installMockAudioContext() {
  const oscillators: RecordedOscillator[] = [];
  const origAudioContext = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;

  const createParam = (onSet?: (val: number) => void, onRamp?: (val: number) => void) => ({
    value: 0,
    setValueAtTime: vi.fn((val: number) => onSet?.(val)),
    exponentialRampToValueAtTime: vi.fn((val: number) => onRamp?.(val)),
  });

  class TestAudioContext {
    state: AudioContextState = 'running';
    currentTime = 1;
    sampleRate = 44100;
    destination = {};
    resume = vi.fn(() => Promise.resolve());
    createOscillator = vi.fn(() => {
      const rec: RecordedOscillator = { type: 'sine', startFreq: null, endFreq: null };
      oscillators.push(rec);
      return {
        get type() {
          return rec.type;
        },
        set type(next: OscillatorType) {
          rec.type = next;
        },
        frequency: createParam(
          (val) => {
            rec.startFreq = val;
          },
          (val) => {
            rec.endFreq = val;
          }
        ),
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        onended: null,
      };
    });
    createGain = vi.fn(() => ({
      gain: createParam(),
      connect: vi.fn(),
      disconnect: vi.fn(),
    }));
    createBiquadFilter = vi.fn(() => ({
      type: 'lowpass',
      frequency: createParam(),
      Q: createParam(),
      connect: vi.fn(),
      disconnect: vi.fn(),
    }));
    createBuffer = vi.fn((_channels: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    }));
    createBufferSource = vi.fn(() => ({
      buffer: null,
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      onended: null,
    }));
  }

  (globalThis as { AudioContext?: unknown }).AudioContext = TestAudioContext;

  return {
    oscillators,
    restore() {
      if (origAudioContext === undefined) {
        delete (globalThis as { AudioContext?: unknown }).AudioContext;
      } else {
        (globalThis as { AudioContext?: typeof AudioContext }).AudioContext = origAudioContext;
      }
    },
  };
}

function installMemoryStorage() {
  const store = new Map<string, string>();
  const memoryStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };

  const origGlobalDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const origWindowDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    writable: true,
    value: memoryStorage,
  });
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    writable: true,
    value: memoryStorage,
  });

  return {
    storage: memoryStorage,
    restore() {
      if (origGlobalDescriptor) {
        Object.defineProperty(globalThis, 'localStorage', origGlobalDescriptor);
      }
      if (origWindowDescriptor) {
        Object.defineProperty(window, 'localStorage', origWindowDescriptor);
      }
    },
  };
}

function setWindowScrollY(value: number): void {
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    writable: true,
    value,
  });
}

function createOfflineSupabaseMock(): SupabaseClient {
  return {
    from() {
      return {
        select() {
          const chain = {
            eq: () => chain,
            order: () => chain,
            then: (resolve: (val: { data: unknown[]; error: null }) => void) =>
              Promise.resolve({ data: [], error: null }).then(resolve),
          };
          return chain;
        },
        upsert: async () => ({ error: null }),
        delete: () => ({
          eq: () => ({
            then: (r: (v: { error: null }) => void) =>
              Promise.resolve({ error: null }).then(r),
          }),
        }),
      };
    },
    channel() {
      const ch = {
        on: () => ch,
        subscribe: () => ch,
      };
      return ch;
    },
    removeChannel: vi.fn(),
  } as unknown as SupabaseClient;
}

describe('AppShell', () => {
  afterEach(() => {
    cleanup();
    setSupabaseClientOverride(null);
    window.history.replaceState(null, '', '/');
    setWindowScrollY(0);
    resetSoundFxForTest();
    vi.restoreAllMocks();
  });

  it('renders centered max-w-5xl shell, rounded pine nav capsules without font-weight shift, and >=44px sync capsule', () => {
    const onTabChange = vi.fn();
    const onOpenSyncModal = vi.fn();

    render(
      <AppShell
        activeTab="today"
        onTabChange={onTabChange}
        syncStatus={{ state: 'syncing', label: '同步中…', pendingCount: 0 }}
        onOpenSyncModal={onOpenSyncModal}
        theme="light"
        onThemeChange={vi.fn()}
      >
        <div>Body</div>
      </AppShell>
    );

    const header = screen.getByRole('banner');
    expect(header.className).toContain('sticky');
    expect(header.className).toContain('bg-paper-canvas/92');
    expect(header.className).toContain('backdrop-blur-md');
    expect(header.className).toContain('@container');

    const headerInner = header.firstElementChild as HTMLElement;
    expect(headerInner.className).toContain('mx-auto');
    expect(headerInner.className).toContain('max-w-5xl');
    expect(headerInner.className).toContain('lg:px-8');
    expect(headerInner.className).not.toContain('flex-wrap');

    const brandBtn = screen.getByRole('button', { name: /IELTS 8\.0/ });
    expect(brandBtn.className).toContain('min-h-11');
    expect(brandBtn.className).toContain('md:shrink-0');
    expect(brandBtn.parentElement?.className).toContain('md:shrink-0');
    expect(brandBtn.parentElement?.className).toContain('md:flex-1');
    expect(brandBtn.textContent).toContain('每日 10 分鐘');

    const syncBtn = screen.getByRole('button', { name: /雲端同步與設定/ });
    expect(syncBtn.className).toContain('min-h-11');
    expect(syncBtn.className).toContain('max-w-[7.75rem]');
    expect(syncBtn.className).toContain('rounded-full');
    expect(syncBtn.className).toContain('bg-paper-surface');
    expect(syncBtn.className).not.toContain('bg-pine-tint');
    expect(syncBtn.className).not.toMatch(/\bhover:/);
    expect(syncBtn.querySelector('.pointer-fine\\:hidden')).toBeNull();
    expect(syncBtn.parentElement?.className).toContain('shrink-0');
    expect(syncBtn.parentElement?.className).toContain('md:flex-1');

    const syncIndicator = syncBtn.querySelector('[data-sync-indicator="syncing"]');
    expect(syncIndicator).not.toBeNull();
    const svgs = syncBtn.querySelectorAll('svg');
    expect(svgs.length).toBeGreaterThanOrEqual(2);
    expect(svgs[0]?.getAttribute('class') ?? '').toContain('animate-spin');
    expect(svgs[0]?.getAttribute('class') ?? '').toContain('motion-reduce:animate-none');
    // B-05: trailing Settings2 icon is hidden on <sm mobile viewports
    const settingsSvgClass = svgs[svgs.length - 1]?.getAttribute('class') ?? '';
    expect(settingsSvgClass).toContain('hidden');
    expect(settingsSvgClass).toContain('sm:block');

    fireEvent.click(syncBtn);
    expect(onOpenSyncModal).toHaveBeenCalledTimes(1);

    // B-06: Single-row header navigation starting directly at md: (768px+), never wrapping onto 2 rows
    const desktopNav = screen.getByRole('navigation', { name: '主要導覽' });
    expect(desktopNav.className).toContain('hidden');
    expect(desktopNav.className).toContain('md:flex');
    expect(desktopNav.className).toContain('md:w-auto');
    expect(desktopNav.className).toContain('md:shrink-0');
    expect(desktopNav.className).not.toContain('w-full');
    expect(desktopNav.className).not.toContain('flex-wrap');
    expect(desktopNav.className).not.toContain('border-t');
    expect(desktopNav.className).not.toContain('@min-[54em]');

    const navButtons = desktopNav.querySelectorAll('button');
    expect(navButtons.length).toBe(4);
    navButtons.forEach((btn) => {
      expect(btn.className).toContain('min-h-11');
      expect(btn.className).toContain('px-3');
      expect(btn.className).toContain('lg:px-4');
      expect(btn.className).toContain('font-medium');
      expect(btn.className).not.toContain('font-semibold');
      expect(btn.className).not.toContain('font-bold');
      expect(btn.className).not.toMatch(/\bhover:/);
    });

    const activeDesktopBtn = navButtons[0];
    expect(activeDesktopBtn.getAttribute('aria-current')).toBe('page');
    expect(activeDesktopBtn.className).toContain('text-pine-ink');
    expect(activeDesktopBtn.className).toContain('rounded-full');
    const desktopPill = activeDesktopBtn.querySelector('[data-nav-pill="desktop"]') as HTMLElement;
    expect(desktopPill).not.toBeNull();
    expect(desktopPill.className).toContain('bg-pine-tint');
    expect(desktopPill.className).toContain('border-pine-tint-border');
    expect(desktopPill.className).toContain('rounded-full');
    expect(desktopPill.className).toContain('pointer-events-none');
    expect(desktopNav.querySelectorAll('[data-nav-pill="desktop"]').length).toBe(1);
    expect(activeDesktopBtn.querySelector('span.relative.z-10')?.textContent).toBe('今日');

    fireEvent.click(navButtons[1]);
    expect(onTabChange).toHaveBeenCalledWith('dashboard');

    const main = screen.getByRole('main');
    expect(main.className).toContain('relative');
    expect(main.className).toContain('overflow-x-clip');
    expect(main.className).toContain('mx-auto');
    expect(main.className).toContain('w-full');
    expect(main.className).toContain('max-w-5xl');
    expect(main.className).toContain('lg:px-8');
    expect(main.className).toContain('pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))]');
  });

  it('renders native mobile bottom tab bar with soft pine active indicator and zero font-weight shift', () => {
    const onTabChange = vi.fn();

    render(
      <AppShell
        activeTab="vocab"
        onTabChange={onTabChange}
        syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
      >
        <div>Vocab</div>
      </AppShell>
    );

    const mobileNav = screen.getByRole('navigation', { name: '行動版底部導覽' });
    expect(mobileNav.className).toContain('fixed');
    expect(mobileNav.className).toContain('bottom-0');
    expect(mobileNav.className).toContain('bg-paper-surface/95');
    expect(mobileNav.className).toContain('backdrop-blur-md');
    expect(mobileNav.className).toContain('pb-[env(safe-area-inset-bottom,0px)]');

    const mobileButtons = mobileNav.querySelectorAll('button');
    expect(mobileButtons.length).toBe(4);
    mobileButtons.forEach((btn) => {
      expect(btn.className).toContain('min-h-12');
      expect(btn.className).toContain('font-medium');
      expect(btn.className).not.toContain('font-semibold');
      expect(btn.className).not.toContain('font-bold');
      expect(btn.className).not.toMatch(/\bhover:/);
    });

    const activeMobileBtn = mobileButtons[3];
    expect(activeMobileBtn.getAttribute('aria-current')).toBe('page');
    expect(activeMobileBtn.className).toContain('text-pine-ink');
    expect(activeMobileBtn.className).not.toContain('overflow-hidden');
    expect(activeMobileBtn.querySelector('.bg-pine-tint')).not.toBeNull();
    expect(activeMobileBtn.querySelector('[data-nav-pill="mobile"]')).not.toBeNull();
    expect(mobileNav.querySelectorAll('[data-nav-pill="mobile"]').length).toBe(1);

    fireEvent.click(mobileButtons[2]);
    expect(onTabChange).toHaveBeenCalledWith('sunday');
  });

  it('moves desktop and mobile nav pills independently and transitions sync status indicators cleanly across states', () => {
    const { rerender } = render(
      <AppShell
        activeTab="today"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'idle', label: '本機已存', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
      >
        <div>Today</div>
      </AppShell>
    );

    const desktopNav = screen.getByRole('navigation', { name: '主要導覽' });
    const mobileNav = screen.getByRole('navigation', { name: '行動版底部導覽' });

    expect(desktopNav.querySelectorAll('[data-nav-pill="desktop"]').length).toBe(1);
    expect(mobileNav.querySelectorAll('[data-nav-pill="mobile"]').length).toBe(1);
    expect(screen.getByRole('button', { name: /雲端同步與設定/ }).querySelector('[data-sync-indicator="idle"]')).not.toBeNull();

    rerender(
      <AppShell
        activeTab="sunday"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'syncing', label: '同步中…', pendingCount: 1 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
      >
        <div>Sunday</div>
      </AppShell>
    );

    const desktopButtons = desktopNav.querySelectorAll('button');
    const mobileButtons = mobileNav.querySelectorAll('button');
    expect(desktopButtons[0].querySelector('[data-nav-pill="desktop"]')).toBeNull();
    expect(desktopButtons[2].querySelector('[data-nav-pill="desktop"]')).not.toBeNull();
    expect(mobileButtons[0].querySelector('[data-nav-pill="mobile"]')).toBeNull();
    expect(mobileButtons[2].querySelector('[data-nav-pill="mobile"]')).not.toBeNull();

    const syncBtn = screen.getByRole('button', { name: /雲端同步與設定/ });
    const syncingIndicator = syncBtn.querySelector('[data-sync-indicator="syncing"]');
    expect(syncingIndicator).not.toBeNull();
    expect(syncBtn.querySelectorAll('[data-sync-indicator]').length).toBe(1);
    expect(syncingIndicator?.querySelector('svg')?.getAttribute('class') ?? '').toContain('animate-spin');

    rerender(
      <AppShell
        activeTab="sunday"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'error', label: '同步受阻', pendingCount: 2 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
      >
        <div>Sunday</div>
      </AppShell>
    );

    expect(syncBtn.querySelector('[data-sync-indicator="error"]')).not.toBeNull();
    expect(syncBtn.querySelector('[data-sync-indicator="syncing"]')).toBeNull();
    expect(syncBtn.querySelectorAll('[data-sync-indicator]').length).toBe(1);
  });

  it('computes directional view swap vectors, avoids sticky inline pointerEvents on revival, and preserves reduced-motion fallbacks', () => {
    expect(computeTabDirection('today', 'dashboard')).toBe(1);
    expect(computeTabDirection('today', 'vocab')).toBe(1);
    expect(computeTabDirection('vocab', 'sunday')).toBe(-1);
    expect(computeTabDirection('dashboard', 'today')).toBe(-1);
    expect(computeTabDirection('sunday', 'sunday')).toBe(0);

    const normalVariants = buildAppViewVariants(false);
    const initialFn = normalVariants.initial as (dir: -1 | 0 | 1) => Record<string, unknown>;
    const exitFn = normalVariants.exit as (dir: -1 | 0 | 1) => Record<string, unknown>;
    const animateObj = normalVariants.animate as Record<string, unknown>;

    expect(initialFn(1)).toEqual({ opacity: 0, x: 26, y: 0, scale: 0.985 });
    expect(initialFn(-1)).toEqual({ opacity: 0, x: -26, y: 0, scale: 0.985 });
    expect(initialFn(0)).toEqual({ opacity: 0, x: 0, y: 12, scale: 0.975 });
    expect(animateObj).toMatchObject({
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: SPRING_SNAPPY,
    });
    expect(exitFn(1)).toMatchObject({
      opacity: 0,
      x: -18,
      y: 0,
      scale: 0.985,
      transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
    });
    expect(exitFn(-1)).toMatchObject({
      opacity: 0,
      x: 18,
      y: 0,
      scale: 0.985,
      transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
    });
    expect(exitFn(0)).toMatchObject({
      opacity: 0,
      x: 0,
      y: 12,
      scale: 0.975,
      transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
    });
    // Never write inline pointerEvents in exit variants (revived views must stay clickable via useIsPresent class)
    expect(exitFn(1)).not.toHaveProperty('pointerEvents');
    expect(exitFn(-1)).not.toHaveProperty('pointerEvents');
    expect(exitFn(0)).not.toHaveProperty('pointerEvents');

    const reducedVariants = buildAppViewVariants(true);
    expect(reducedVariants.initial).toEqual({ opacity: 0, x: 0 });
    expect(reducedVariants.exit).toMatchObject({ opacity: 0, x: 0 });
    expect(reducedVariants.exit).not.toHaveProperty('pointerEvents');

    // Verify AppViewStage toggles pointer-events-none purely via useIsPresent() and clears it cleanly on rapid revival
    const { rerender, container } = render(
      <LazyMotion features={domMax}>
        <AnimatePresence mode="popLayout" initial={false} custom={1}>
          <AppViewStage key="today" viewKey="today" direction={1} variants={normalVariants}>
            <button type="button">今日按鈕</button>
          </AppViewStage>
        </AnimatePresence>
      </LazyMotion>
    );

    const todayStage = container.querySelector('[data-view-key="today"]') as HTMLElement;
    expect(todayStage.className).not.toContain('pointer-events-none');
    expect(todayStage.style.pointerEvents).toBe('');

    // Interrupt: swap to dashboard, then immediately revive today before exit completes
    rerender(
      <LazyMotion features={domMax}>
        <AnimatePresence mode="popLayout" initial={false} custom={1}>
          <AppViewStage key="dashboard" viewKey="dashboard" direction={1} variants={normalVariants}>
            <button type="button">儀表板按鈕</button>
          </AppViewStage>
        </AnimatePresence>
      </LazyMotion>
    );

    const exitingToday = container.querySelector('[data-view-key="today"]') as HTMLElement | null;
    if (exitingToday) {
      expect(exitingToday.className).toContain('pointer-events-none');
      expect(exitingToday.dataset.viewExiting).toBe('true');
      expect(exitingToday.style.pointerEvents).toBe('');
    }

    rerender(
      <LazyMotion features={domMax}>
        <AnimatePresence mode="popLayout" initial={false} custom={-1}>
          <AppViewStage key="today" viewKey="today" direction={-1} variants={normalVariants}>
            <button type="button">今日按鈕</button>
          </AppViewStage>
        </AnimatePresence>
      </LazyMotion>
    );

    const revivedToday = container.querySelector('[data-view-key="today"]') as HTMLElement;
    expect(revivedToday.className).not.toContain('pointer-events-none');
    expect(revivedToday.dataset.viewExiting).toBeUndefined();
    expect(revivedToday.style.pointerEvents).toBe('');
  });

  it('switches App views rapidly across tabs and StudySession with directional metadata and zero stale duplicate DOM', async () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    setSupabaseClientOverride(createOfflineSupabaseMock());

    render(
      <AppStoreProvider>
        <App />
      </AppStoreProvider>
    );

    await act(async () => {
      await Promise.resolve();
    });

    const main = screen.getByRole('main');
    expect(main.className).toContain('overflow-x-clip');

    const getStage = () => main.querySelector('[data-view-key]') as HTMLElement;
    expect(getStage().dataset.viewKey).toBe('today');
    expect(getStage().dataset.viewDirection).toBe('0');

    const desktopNav = screen.getByRole('navigation', { name: '主要導覽' });
    const [todayBtn, dashboardBtn, sundayBtn, vocabBtn] = Array.from(
      desktopNav.querySelectorAll('button')
    );

    // Rapid forward and backward tab clicks never leave duplicate views
    fireEvent.click(dashboardBtn);
    expect(main.querySelectorAll('[data-view-key]').length).toBe(1);
    expect(getStage().dataset.viewKey).toBe('dashboard');
    expect(getStage().dataset.viewDirection).toBe('1');

    fireEvent.click(vocabBtn);
    expect(main.querySelectorAll('[data-view-key]').length).toBe(1);
    expect(getStage().dataset.viewKey).toBe('vocab');
    expect(getStage().dataset.viewDirection).toBe('1');

    fireEvent.click(sundayBtn);
    expect(main.querySelectorAll('[data-view-key]').length).toBe(1);
    expect(getStage().dataset.viewKey).toBe('sunday');
    expect(getStage().dataset.viewDirection).toBe('-1');

    fireEvent.click(todayBtn);
    expect(main.querySelectorAll('[data-view-key]').length).toBe(1);
    expect(getStage().dataset.viewKey).toBe('today');
    expect(getStage().dataset.viewDirection).toBe('-1');

    // Re-clicking active tab smoothly scrolls to top without changing view or remounting stage
    const stageBeforeRepeatClick = getStage();
    scrollToSpy.mockClear();
    fireEvent.click(todayBtn);
    expect(getStage()).toBe(stageBeforeRepeatClick);
    expect(scrollToSpy).toHaveBeenCalledTimes(1);

    // Entering StudySession uses direction 0 and hides shell navigation synchronously in test env
    const startBtn = screen.getByRole('button', { name: /開始今日 10 分鐘/ });
    fireEvent.click(startBtn);
    expect(main.querySelectorAll('[data-view-key]').length).toBe(1);
    expect(getStage().dataset.viewKey).toBe('study');
    expect(getStage().dataset.viewDirection).toBe('0');
    expect(screen.queryByRole('navigation', { name: '主要導覽' })).toBeNull();
    expect(screen.queryByRole('navigation', { name: '行動版底部導覽' })).toBeNull();
  });

  it('uses zero-GPU CSS paper backdrop with compatible __IELTS8_BG_DIAG__ diagnostics', () => {
    const { container, rerender, unmount } = render(
      <AppShell
        activeTab="today"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
      >
        <div>Home</div>
      </AppShell>
    );

    expect(container.querySelector('canvas')).toBeNull();
    expect(container.querySelector('.gallery-fallback-flutes')).toBeNull();
    expect(typeof window.__IELTS8_BG_DIAG__).toBe('function');
    expect(window.__IELTS8_BG_DIAG__?.()).toEqual({
      chapter: 'home',
      theme: 'light',
      mode: 'fallback',
      isSleeping: true,
      calls: 0,
      triangles: 0,
      dpr: 0,
      renderCount: 0,
    });

    rerender(
      <AppShell
        activeTab="sunday"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="dark"
        onThemeChange={vi.fn()}
      >
        <div>Sunday</div>
      </AppShell>
    );

    expect(window.__IELTS8_BG_DIAG__?.()).toEqual({
      chapter: 'sunday',
      theme: 'dark',
      mode: 'fallback',
      isSleeping: true,
      calls: 0,
      triangles: 0,
      dpr: 0,
      renderCount: 0,
    });

    unmount();
    expect(window.__IELTS8_BG_DIAG__).toBeUndefined();
  });

  it('removes top padding on main when hideNavigation is true so study header never jumps', () => {
    const { rerender } = render(
      <AppShell
        activeTab="today"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
        hideNavigation
      >
        <div>Study</div>
      </AppShell>
    );

    const main = screen.getByRole('main');
    expect(main.className).toContain('pt-0');
    expect(main.className).not.toContain('pt-3');
    expect(screen.queryByRole('banner')).toBeNull();
    expect(screen.queryByRole('navigation', { name: '行動版底部導覽' })).toBeNull();

    rerender(
      <AppShell
        activeTab="dashboard"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
        hideNavigation={false}
      >
        <div>Dashboard</div>
      </AppShell>
    );

    expect(screen.getByRole('banner')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: '行動版底部導覽' })).toBeTruthy();
    expect(screen.getByRole('main').className).toContain('pt-6');
  });

  it('hides fixed mobile bottom nav while a textarea is focused on short keyboard viewports (<520px)', async () => {
    const origInnerHeight = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      writable: true,
      value: 460,
    });

    try {
      render(
        <AppShell
          activeTab="sunday"
          onTabChange={vi.fn()}
          syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
          onOpenSyncModal={vi.fn()}
          theme="light"
          onThemeChange={vi.fn()}
        >
          <textarea aria-label="寫作草稿" />
        </AppShell>
      );

      expect(screen.getByRole('navigation', { name: '行動版底部導覽' })).toBeTruthy();

      const textarea = screen.getByLabelText('寫作草稿');
      fireEvent.focusIn(textarea);

      expect(screen.queryByRole('navigation', { name: '行動版底部導覽' })).toBeNull();

      await act(async () => {
        fireEvent.focusOut(textarea);
        await new Promise((r) => setTimeout(r, 10));
      });

      expect(screen.getByRole('navigation', { name: '行動版底部導覽' })).toBeTruthy();
    } finally {
      Object.defineProperty(window, 'innerHeight', {
        configurable: true,
        writable: true,
        value: origInnerHeight,
      });
    }
  });

  it('layers ToastViewport above modals (z-[60]) and moves compactBottom study toasts below top bar on mobile', () => {
    const { rerender } = render(
      <ToastViewport
        toasts={[{ id: 't1', message: '已儲存設定', tone: 'ok' }]}
        compactBottom={false}
      />
    );

    const status = screen.getByRole('status');
    const viewport = status.parentElement!;
    expect(viewport.className).toContain('z-[60]');
    expect(viewport.className).toContain('bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))]');

    rerender(
      <ToastViewport
        toasts={[{ id: 't2', message: 'mitigate · 今輪再溫', tone: 'info' }]}
        compactBottom
      />
    );

    expect(viewport.className).toContain('z-[60]');
    expect(viewport.className).toContain('top-[calc(4.75rem+env(safe-area-inset-top,0px))]');
    expect(viewport.className).toContain('bottom-auto');
    expect(viewport.className).toContain('sm:top-auto');
    expect(viewport.className).toContain('sm:bottom-6');
  });

  it('transitions header from flat canvas surface to elevated frosted paper when scrolling past 8px via passive listener', () => {
    const addListenerSpy = vi.spyOn(window, 'addEventListener');
    setWindowScrollY(0);

    render(
      <AppShell
        activeTab="today"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
      >
        <div>Body</div>
      </AppShell>
    );

    const scrollCall = addListenerSpy.mock.calls.find(([type]) => type === 'scroll');
    expect(scrollCall).toBeDefined();
    expect(scrollCall?.[2]).toEqual({ passive: true });

    const header = screen.getByRole('banner');
    expect(header.dataset.scrolled).toBe('false');
    expect(header.className).toContain('bg-paper-canvas/92');
    expect(header.className).toContain('backdrop-blur-md');
    expect(header.className).toContain('border-hairline-subtle');

    // Boundary check: 8px stays flat
    setWindowScrollY(8);
    fireEvent.scroll(window);
    expect(header.dataset.scrolled).toBe('false');

    // Past threshold (>8px): elevated frosted surface + crisp hairline + light-only soft shadow
    setWindowScrollY(24);
    fireEvent.scroll(window);
    expect(header.dataset.scrolled).toBe('true');
    expect(header.className).toContain('bg-paper-surface/94');
    expect(header.className).toContain('backdrop-blur-xl');
    expect(header.className).toContain('border-hairline-default');
    expect(header.className).toContain('shadow-[var(--shadow-popover)]');
    expect(header.className).toContain('dark:shadow-none');

    // Scrolling back to top restores flat merged header
    setWindowScrollY(0);
    fireEvent.scroll(window);
    expect(header.dataset.scrolled).toBe('false');
    expect(header.className).toContain('bg-paper-canvas/92');
  });

  it('provides an accessible header SFX mute toggle that morphs icons, persists mute state, and plays a confirmation tap on unmute', () => {
    const audioMock = installMockAudioContext();
    const storageMock = installMemoryStorage();

    try {
      setSfxMuted(false);

      render(
        <AppShell
          activeTab="today"
          onTabChange={vi.fn()}
          syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
          onOpenSyncModal={vi.fn()}
          theme="light"
          onThemeChange={vi.fn()}
        >
          <div>Body</div>
        </AppShell>
      );

      const sfxBtn = screen.getByRole('button', { name: /觸感微音效/ });
      expect(sfxBtn.dataset.sfxToggle).toBe('true');
      expect(sfxBtn.dataset.sfxMuted).toBe('false');
      expect(sfxBtn.getAttribute('aria-pressed')).toBe('true');
      expect(sfxBtn.className).toContain('min-h-11');
      expect(sfxBtn.className).toContain('min-w-11');
      expect(sfxBtn.className).not.toMatch(/\bhover:/);
      expect(sfxBtn.querySelector('[data-sfx-icon="active"]')).not.toBeNull();

      // Clicking while active mutes silently (no confirmation tap)
      fireEvent.click(sfxBtn);
      expect(sfxBtn.dataset.sfxMuted).toBe('true');
      expect(sfxBtn.getAttribute('aria-pressed')).toBe('false');
      expect(sfxBtn.getAttribute('aria-label')).toContain('靜音');
      expect(sfxBtn.querySelector('[data-sfx-icon="muted"]')).not.toBeNull();
      expect(isSfxMuted()).toBe(true);
      expect(storageMock.storage.getItem(SFX_MUTED_STORAGE_KEY)).toBe('1');
      expect(audioMock.oscillators.length).toBe(0);

      // Clicking while muted unmutes and plays a single tactile playTap() confirmation
      fireEvent.click(sfxBtn);
      expect(sfxBtn.dataset.sfxMuted).toBe('false');
      expect(sfxBtn.getAttribute('aria-pressed')).toBe('true');
      expect(sfxBtn.getAttribute('aria-label')).toContain('開啟');
      expect(sfxBtn.querySelector('[data-sfx-icon="active"]')).not.toBeNull();
      expect(isSfxMuted()).toBe(false);
      expect(storageMock.storage.getItem(SFX_MUTED_STORAGE_KEY)).toBeNull();
      expect(audioMock.oscillators.length).toBe(1);
      expect(audioMock.oscillators[0]).toMatchObject({
        type: 'triangle',
        startFreq: 320,
        endFreq: 150,
      });
    } finally {
      audioMock.restore();
      storageMock.restore();
    }
  });

  it('triggers playSwitch micro-SFX on desktop and mobile nav tab clicks and renders pine glow borders on both nav pills', () => {
    const audioMock = installMockAudioContext();
    const onTabChange = vi.fn();

    try {
      setSfxMuted(false);

      render(
        <AppShell
          activeTab="today"
          onTabChange={onTabChange}
          syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
          onOpenSyncModal={vi.fn()}
          theme="light"
          onThemeChange={vi.fn()}
        >
          <div>Body</div>
        </AppShell>
      );

      const desktopNav = screen.getByRole('navigation', { name: '主要導覽' });
      const mobileNav = screen.getByRole('navigation', { name: '行動版底部導覽' });

      const desktopPill = desktopNav.querySelector('[data-nav-pill="desktop"]') as HTMLElement;
      const mobilePill = mobileNav.querySelector('[data-nav-pill="mobile"]') as HTMLElement;
      expect(desktopPill.className).toContain('border-pine-tint-border');
      expect(desktopPill.className).toContain('dark:shadow-none');
      expect(mobilePill.className).toContain('border-pine-tint-border');
      expect(mobilePill.className).toContain('dark:shadow-none');

      expect(mobileNav.querySelector('[data-nav-icon="today"]')?.getAttribute('data-nav-icon-active')).toBe('true');
      expect(mobileNav.querySelector('[data-nav-icon="vocab"]')?.getAttribute('data-nav-icon-active')).toBe('false');

      // Desktop tab click plays sliding switch chime (420Hz -> 640Hz sine)
      fireEvent.click(desktopNav.querySelectorAll('button')[1]);
      expect(onTabChange).toHaveBeenCalledWith('dashboard');
      expect(audioMock.oscillators.length).toBe(1);
      expect(audioMock.oscillators[0]).toMatchObject({
        type: 'sine',
        startFreq: 420,
        endFreq: 640,
      });

      // Mobile tab click plays sliding switch chime as well
      fireEvent.click(mobileNav.querySelectorAll('button')[3]);
      expect(onTabChange).toHaveBeenCalledWith('vocab');
      expect(audioMock.oscillators.length).toBe(2);
      expect(audioMock.oscillators[1]).toMatchObject({
        type: 'sine',
        startFreq: 420,
        endFreq: 640,
      });
    } finally {
      audioMock.restore();
    }
  });

  it('recesses background main content depth when sync settings modal opens and stays still under reduced motion', async () => {
    expect(DEPTH_RECESS_TRANSITION).toEqual({ duration: DUR_BASE, ease: EASE_OUT_EXPO });
    expect(getDepthRecessState(false, false)).toEqual({ scale: 1, opacity: 1 });
    expect(getDepthRecessState(true, false)).toEqual({ scale: 0.988, opacity: 0.92 });
    expect(getDepthRecessState(true, true)).toEqual({ scale: 1, opacity: 1 });

    setSupabaseClientOverride(createOfflineSupabaseMock());

    const { unmount } = render(
      <AppStoreProvider>
        <App />
      </AppStoreProvider>
    );

    await act(async () => {
      await Promise.resolve();
    });

    const main = screen.getByRole('main');
    const recessWrapper = main.querySelector('[data-depth-recess]') as HTMLElement;
    expect(recessWrapper).not.toBeNull();
    expect(recessWrapper.dataset.depthRecess).toBe('false');

    // Open sync settings modal -> background main content recesses
    fireEvent.click(screen.getByRole('button', { name: /雲端同步與設定/ }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(recessWrapper.dataset.depthRecess).toBe('true');

    // Close modal -> background depth restores
    fireEvent.click(screen.getByRole('button', { name: '關閉' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(recessWrapper.dataset.depthRecess).toBe('false');

    unmount();

    // Under prefers-reduced-motion: reduce, opening sync modal keeps depth wrapper completely still
    const origMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(() => false),
      })),
    });

    try {
      render(
        <AppStoreProvider>
          <App />
        </AppStoreProvider>
      );

      await act(async () => {
        await Promise.resolve();
      });

      const reducedRecessWrapper = screen
        .getByRole('main')
        .querySelector('[data-depth-recess]') as HTMLElement;
      fireEvent.click(screen.getByRole('button', { name: /雲端同步與設定/ }));
      expect(screen.getByRole('dialog')).toBeTruthy();
      expect(reducedRecessWrapper.dataset.depthRecess).toBe('false');
    } finally {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: origMatchMedia,
      });
    }
  });

  it('crossfades zero-GPU pure CSS daylight aura layers cleanly across chapters with transition-opacity duration-500', () => {
    const { container, rerender } = render(
      <AppShell
        activeTab="today"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
        chapter="home"
      >
        <div>Home</div>
      </AppShell>
    );

    expect(container.querySelector('canvas')).toBeNull();
    const layers = Array.from(container.querySelectorAll<HTMLElement>('[data-aura-chapter]'));
    expect(layers.length).toBe(6);
    layers.forEach((layer) => {
      expect(layer.className).toContain('transition-opacity');
      expect(layer.className).toContain('duration-500');
      expect(layer.className).toContain('motion-reduce:transition-none');
    });

    expect(container.querySelector('[data-aura-chapter="home"]')?.className).toContain('opacity-100');
    expect(container.querySelector('[data-aura-chapter="complete"]')?.className).toContain('opacity-0');
    expect(container.querySelector('[data-aura-chapter="sunday"]')?.className).toContain('opacity-0');

    rerender(
      <AppShell
        activeTab="today"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
        chapter="complete"
      >
        <div>Complete</div>
      </AppShell>
    );

    expect(container.querySelector('[data-aura-chapter="home"]')?.className).toContain('opacity-0');
    expect(container.querySelector('[data-aura-chapter="complete"]')?.className).toContain('opacity-100');
    expect(container.querySelector('[data-aura-chapter="complete"]')?.getAttribute('data-aura-active')).toBe('true');

    rerender(
      <AppShell
        activeTab="sunday"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'synced', label: '已同步', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="dark"
        onThemeChange={vi.fn()}
        chapter="sunday"
      >
        <div>Sunday</div>
      </AppShell>
    );

    expect(container.querySelector('[data-aura-chapter="complete"]')?.className).toContain('opacity-0');
    expect(container.querySelector('[data-aura-chapter="sunday"]')?.className).toContain('opacity-100');
  });

  it('renders concise non-truncating mobile sync capsule labels across all 5 states with hidden mobile Settings2 icon', () => {
    const cases: Array<{
      syncStatus: { state: 'syncing' | 'synced' | 'offline' | 'error' | 'idle'; label: string; pendingCount: number };
      expectedShortLabel: string;
    }> = [
      {
        syncStatus: { state: 'syncing', label: '同步中…', pendingCount: 0 },
        expectedShortLabel: '同步中…',
      },
      {
        syncStatus: { state: 'synced', label: '已同步', pendingCount: 0 },
        expectedShortLabel: '已同步',
      },
      {
        syncStatus: { state: 'synced', label: '待同步 13 筆', pendingCount: 13 },
        expectedShortLabel: '待同步 13',
      },
      {
        syncStatus: { state: 'offline', label: '離線已存', pendingCount: 0 },
        expectedShortLabel: '離線已存',
      },
      {
        syncStatus: { state: 'offline', label: '離線待同步 13 筆', pendingCount: 13 },
        expectedShortLabel: '離線 · 13',
      },
      {
        syncStatus: { state: 'error', label: '同步受阻', pendingCount: 0 },
        expectedShortLabel: '同步受阻',
      },
      {
        syncStatus: { state: 'error', label: '同步受阻 · 待同步 13 筆', pendingCount: 13 },
        expectedShortLabel: '受阻 · 13',
      },
      {
        syncStatus: { state: 'idle', label: '本機已儲存', pendingCount: 0 },
        expectedShortLabel: '本機已存',
      },
      {
        syncStatus: { state: 'idle', label: '待同步 · 本機已儲存', pendingCount: 13 },
        expectedShortLabel: '待同步 13',
      },
    ];

    const { rerender } = render(
      <AppShell
        activeTab="today"
        onTabChange={vi.fn()}
        syncStatus={cases[0].syncStatus}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
      >
        <div>Body</div>
      </AppShell>
    );

    for (const testCase of cases) {
      rerender(
        <AppShell
          activeTab="today"
          onTabChange={vi.fn()}
          syncStatus={testCase.syncStatus}
          onOpenSyncModal={vi.fn()}
          theme="light"
          onThemeChange={vi.fn()}
        >
          <div>Body</div>
        </AppShell>
      );

      const syncBtn = screen.getByRole('button', {
        name: `雲端同步與設定（${testCase.syncStatus.label}）`,
      });
      expect(syncBtn.getAttribute('title')).toBe(testCase.syncStatus.label);
      expect(syncBtn.className).toContain('min-w-[5.5rem]');
      expect(syncBtn.className).toContain('max-w-[7.75rem]');
      expect(syncBtn.className).toContain('sm:max-w-[11.5rem]');
      expect(syncBtn.className).toContain('whitespace-nowrap');
      expect(syncBtn.textContent).toBe(testCase.expectedShortLabel);
      expect(syncBtn.querySelector(`[data-sync-indicator="${testCase.syncStatus.state}"]`)).not.toBeNull();

      const svgs = syncBtn.querySelectorAll('svg');
      const settingsSvg = svgs[svgs.length - 1];
      expect(settingsSvg?.getAttribute('class') ?? '').toContain('hidden');
      expect(settingsSvg?.getAttribute('class') ?? '').toContain('sm:block');
    }
  });
});
