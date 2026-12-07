import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ToastViewport } from '../../ui/Toast';
import { AppShell } from '../AppShell';

describe('AppShell', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders >=44px neutral sync button without absolute hit-extender, responsive wrap nav, and motion-reduce spinner', () => {
    render(
      <AppShell
        activeTab="today"
        onTabChange={vi.fn()}
        syncStatus={{ state: 'syncing', label: '同步中…', pendingCount: 0 }}
        onOpenSyncModal={vi.fn()}
        theme="light"
        onThemeChange={vi.fn()}
      >
        <div>Body</div>
      </AppShell>
    );

    const header = screen.getByRole('banner');
    expect(header.className).toContain('@container');

    const brandBtn = screen.getByRole('button', { name: /IELTS 8\.0/ });
    expect(brandBtn.className).toContain('md:shrink-0');
    expect(brandBtn.parentElement?.className).toContain('md:shrink-0');

    const syncBtn = screen.getByRole('button', { name: /雲端同步與設定/ });
    expect(syncBtn.className).toContain('min-h-11');
    expect(syncBtn.className).toContain('bg-paper-canvas');
    expect(syncBtn.className).not.toContain('bg-pine-tint');
    expect(syncBtn.querySelector('.pointer-fine\\:hidden')).toBeNull();
    expect(syncBtn.parentElement?.className).toContain('shrink-0');

    const spinnerSvg = syncBtn.querySelector('svg');
    expect(spinnerSvg?.getAttribute('class') ?? '').toContain('motion-reduce:animate-none');
    // Includes quiet Settings2 affordance icon inside the header sync/settings button
    expect(syncBtn.querySelectorAll('svg').length).toBeGreaterThanOrEqual(2);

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
      expect(btn.className).toContain('pointer-fine:min-h-10');
    });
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
      />,
    );

    const status = screen.getByRole('status');
    const viewport = status.parentElement!;
    expect(viewport.className).toContain('z-[60]');
    expect(viewport.className).toContain('bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))]');

    rerender(
      <ToastViewport
        toasts={[{ id: 't2', message: 'mitigate · 今輪再溫', tone: 'info' }]}
        compactBottom
      />,
    );

    expect(viewport.className).toContain('z-[60]');
    expect(viewport.className).toContain('top-[calc(4.75rem+env(safe-area-inset-top,0px))]');
    expect(viewport.className).toContain('bottom-auto');
    expect(viewport.className).toContain('sm:top-auto');
    expect(viewport.className).toContain('sm:bottom-6');
  });
});
