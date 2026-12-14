import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ToastViewport } from '../../ui/Toast';
import { AppShell } from '../AppShell';

describe('AppShell', () => {
  afterEach(() => {
    cleanup();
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

    const brandBtn = screen.getByRole('button', { name: /IELTS 8\.0/ });
    expect(brandBtn.className).toContain('min-h-11');
    expect(brandBtn.className).toContain('md:shrink-0');
    expect(brandBtn.parentElement?.className).toContain('md:shrink-0');
    expect(brandBtn.textContent).toContain('每日 10 分鐘');

    const syncBtn = screen.getByRole('button', { name: /雲端同步與設定/ });
    expect(syncBtn.className).toContain('min-h-11');
    expect(syncBtn.className).toContain('rounded-full');
    expect(syncBtn.className).toContain('bg-paper-surface');
    expect(syncBtn.className).not.toContain('bg-pine-tint');
    expect(syncBtn.className).not.toMatch(/\bhover:/);
    expect(syncBtn.querySelector('.pointer-fine\\:hidden')).toBeNull();
    expect(syncBtn.parentElement?.className).toContain('shrink-0');

    const spinnerSvg = syncBtn.querySelector('svg');
    expect(spinnerSvg?.getAttribute('class') ?? '').toContain('motion-reduce:animate-none');
    expect(syncBtn.querySelectorAll('svg').length).toBeGreaterThanOrEqual(2);

    fireEvent.click(syncBtn);
    expect(onOpenSyncModal).toHaveBeenCalledTimes(1);

    const desktopNav = screen.getByRole('navigation', { name: '主要導覽' });
    expect(desktopNav.className).toContain('order-3');
    expect(desktopNav.className).toContain('w-full');
    expect(desktopNav.className).toContain('flex-wrap');
    expect(desktopNav.className).toContain('@min-[54em]:order-2');
    expect(desktopNav.className).toContain('@min-[54em]:w-auto');

    const navButtons = desktopNav.querySelectorAll('button');
    expect(navButtons.length).toBe(4);
    navButtons.forEach((btn) => {
      expect(btn.className).toContain('min-h-11');
      expect(btn.className).toContain('font-medium');
      expect(btn.className).not.toContain('font-semibold');
      expect(btn.className).not.toContain('font-bold');
      expect(btn.className).not.toMatch(/\bhover:/);
    });

    const activeDesktopBtn = navButtons[0];
    expect(activeDesktopBtn.getAttribute('aria-current')).toBe('page');
    expect(activeDesktopBtn.className).toContain('bg-pine-tint');
    expect(activeDesktopBtn.className).toContain('text-pine-ink');
    expect(activeDesktopBtn.className).toContain('rounded-full');

    fireEvent.click(navButtons[1]);
    expect(onTabChange).toHaveBeenCalledWith('dashboard');

    const main = screen.getByRole('main');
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
    expect(activeMobileBtn.querySelector('.bg-pine-tint')).not.toBeNull();

    fireEvent.click(mobileButtons[2]);
    expect(onTabChange).toHaveBeenCalledWith('sunday');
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
    render(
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
});
