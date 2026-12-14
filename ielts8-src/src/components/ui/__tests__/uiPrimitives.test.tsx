import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  EASE_DRAWER,
  EASE_IN_OUT,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  LazyMotion,
  MOTION_INTERACTION_TAP,
  MotionCollapse,
  MotionConfig,
  MotionPop,
  SPRING_DELIGHT,
  SPRING_PILL,
  SPRING_SHEET,
  SPRING_SNAPPY,
  VIEW_SWAP_VARIANTS,
  domAnimation,
  domMax,
  getStaggerDelay,
  getViewSwapVariants,
} from '../../../lib/motion';
import {
  Badge,
  Button,
  Card,
  MarkdownView,
  Modal,
  POS_LABELS,
  ProgressBar,
  Tabs,
  ThemeToggle,
  Toast,
  ToastViewport,
  applyThemePreference,
} from '../index';

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-theme-preference');
  document.documentElement.classList.remove('dark');
  document.head.querySelectorAll('meta[name="theme-color"]').forEach((el) => el.remove());
});

describe('UI primitives Warm Editorial Study Folio contracts', () => {
  it('Button supports all variants (including pine), concentric radius, 44px floor, and capability-gated hover', () => {
    render(
      <>
        <Button variant="primary">開始今日 10 分鐘</Button>
        <Button variant="pine">已標記詞彙</Button>
        <Button variant="secondary">今日好忙</Button>
        <Button variant="ghost">跳過</Button>
        <Button variant="danger">重設進度</Button>
      </>
    );

    const primary = screen.getByRole('button', { name: '開始今日 10 分鐘' });
    expect(primary.className).toContain('rounded-[var(--radius-control)]');
    expect(primary.className).toContain('min-h-11');
    expect(primary.className).toContain('bg-[var(--btn-primary-bg)]');
    expect(primary.className).toContain('text-[var(--btn-primary-fg)]');
    expect(primary.className).toContain('ui-pressable');
    expect(primary.className).toContain('ui-btn-primary');
    expect(primary.className).not.toMatch(/\bhover:/);

    const pine = screen.getByRole('button', { name: '已標記詞彙' });
    expect(pine.className).toContain('bg-pine-tint');
    expect(pine.className).toContain('text-pine-ink');
    expect(pine.className).toContain('ui-btn-pine');
    expect(pine.className).not.toMatch(/\bhover:/);

    const secondary = screen.getByRole('button', { name: '今日好忙' });
    expect(secondary.className).toContain('shadow-[var(--shadow-card)]');
    expect(secondary.className).toContain('dark:shadow-none');
    expect(secondary.className).not.toMatch(/\bhover:/);

    expect(screen.getByRole('button', { name: '跳過' }).className).toContain('ui-btn-ghost');
    expect(screen.getByRole('button', { name: '重設進度' }).className).toContain('ui-btn-danger');
  });

  it('Button multiline skips truncate wrapper and respects explicit positioning', () => {
    render(
      <>
        <Button multiline className="flex-col gap-0.5">
          <span>重溫</span>
          <span>今輪再溫</span>
        </Button>
        <Button size="icon" aria-label="清除" className="absolute right-1 top-1/2">
          ×
        </Button>
      </>
    );

    const gradeBtn = screen.getByRole('button', { name: /重溫/ });
    expect(gradeBtn.querySelector('.truncate')).toBeNull();
    expect(gradeBtn.className).not.toContain('whitespace-nowrap');
    expect(gradeBtn.className).toContain('motion-reduce:transition-none');

    const clearBtn = screen.getByRole('button', { name: '清除' });
    expect(clearBtn.className).toContain('absolute');
    expect(clearBtn.className).not.toMatch(/\brelative\b/);
  });

  it('Card applies warm rounded geometry, light shadow, dark zero-shadow, and gated interactive hover', () => {
    const { container } = render(
      <>
        <Card elevation="raised" interactive data-testid="card-raised">
          標準卡片
        </Card>
        <Card elevation="recessed" padding="sm" data-testid="card-recessed">
          凹槽容器
        </Card>
      </>
    );

    const raised = screen.getByTestId('card-raised');
    expect(raised.className).toContain('rounded-[var(--radius-card)]');
    expect(raised.className).toContain('bg-paper-surface');
    expect(raised.className).toContain('shadow-[var(--shadow-card)]');
    expect(raised.className).toContain('dark:shadow-none');
    expect(raised.className).toContain('ui-card-interactive');
    expect(raised.className).not.toMatch(/\bhover:/);

    const recessed = screen.getByTestId('card-recessed');
    expect(recessed.className).toContain('rounded-[var(--radius-inner)]');
    expect(recessed.className).toContain('bg-paper-recessed');
    expect(container.querySelectorAll('section').length).toBe(2);
  });

  it('Badge renders soft capsule pills across semantic tones', () => {
    render(
      <>
        <Badge tone="neutral">Band 7.5</Badge>
        <Badge tone="pine">Box 3</Badge>
        <Badge tone="ok" size="md">
          識晒
        </Badge>
      </>
    );

    const neutral = screen.getByText('Band 7.5');
    expect(neutral.className).toContain('rounded-full');
    expect(neutral.className).toContain('bg-paper-recessed');

    const pine = screen.getByText('Box 3');
    expect(pine.className).toContain('bg-pine-tint');
    expect(pine.className).toContain('text-pine-ink');

    const ok = screen.getByText('識晒');
    expect(ok.className).toContain('bg-status-ok-bg');
    expect(ok.className).toContain('text-status-ok-text');
  });

  it('MarkdownView safely renders structured IELTS feedback without raw HTML execution', () => {
    const sample = [
      '## 1. IELTS 四項指標估算評分',
      '### Lexical Resource: **Band 8.0**',
      '- 正確運用 **mitigate** 與 `exacerbate`',
      '- 建議改寫：make worse → **exacerbate**',
      '1. 保留首句主題句',
      '2. 補充具體數據',
      '',
      '原始標籤 <script>alert(1)</script> 應顯示為純文字。',
    ].join('\n');

    const { container } = render(<MarkdownView content={sample} />);
    expect(container.querySelector('script')).toBeNull();
    expect(screen.getByRole('heading', { level: 3, name: /IELTS 四項指標估算評分/ })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 4, name: /Lexical Resource/ })).toBeTruthy();
    expect(container.querySelector('strong')?.textContent).toBe('Band 8.0');
    expect(container.querySelector('code')?.textContent).toBe('exacerbate');
    expect(container.querySelectorAll('ul li').length).toBe(2);
    expect(container.querySelectorAll('ol li').length).toBe(2);
    expect(container.textContent).toContain('<script>alert(1)</script>');
  });

  it('MarkdownView supports nested **bold** inside *italic* without stray asterisks', () => {
    const { container } = render(
      <MarkdownView content="*Please revise **mitigate** carefully* and *use **exacerbate*** (keep 2 * 3 * 4 literal)." />
    );

    const ems = container.querySelectorAll('em');
    expect(ems.length).toBe(2);
    expect(ems[0].querySelector('strong')?.textContent).toBe('mitigate');
    expect(ems[0].textContent).toBe('Please revise mitigate carefully');
    expect(ems[1].querySelector('strong')?.textContent).toBe('exacerbate');
    expect(ems[1].textContent).toBe('use exacerbate');
    expect(container.textContent).toContain('2 * 3 * 4');
    expect(container.textContent).not.toContain('*Please');
  });

  it('exports localized POS_LABELS for all five parts of speech', () => {
    expect(POS_LABELS).toEqual({
      verb: '動詞',
      noun: '名詞',
      adj: '形容詞',
      adv: '副詞',
      phrase: '詞組',
    });
  });

  it('Modal renders responsive bottom sheet / dialog, closes on Escape/backdrop, and traps focus cleanly', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="設定">
        <button type="button" tabIndex={-1}>
          隱藏分頁按鈕
        </button>
        <details>
          <summary>Open</summary>
          <a href="#x">Hidden</a>
        </details>
      </Modal>
    );

    const dialog = screen.getByRole('dialog');
    const closeBtn = screen.getByRole('button', { name: '關閉' });
    const skippedBtn = screen.getByRole('button', { name: '隱藏分頁按鈕' });
    const summaryEl = screen.getByText('Open');
    const hiddenLink = screen.getByText('Hidden');

    // Responsive Bottom Sheet (mobile) -> Centered Dialog (desktop) geometry & zero dark shadow
    expect(dialog.className).toContain('rounded-t-[var(--radius-sheet)]');
    expect(dialog.className).toContain('sm:rounded-[var(--radius-card)]');
    expect(dialog.className).toContain('shadow-[var(--shadow-modal)]');
    expect(dialog.className).toContain('dark:shadow-none');
    expect(dialog.querySelector('.scroll-contain')).not.toBeNull();

    // Mobile sheet grabber pill is present
    expect(dialog.querySelector('.h-1.w-9')).not.toBeNull();

    // Simulate layout engine visibility (even if hiddenLink had offsetParent, closed details guard must exclude it)
    Object.defineProperty(closeBtn, 'offsetParent', { configurable: true, value: dialog });
    Object.defineProperty(skippedBtn, 'offsetParent', { configurable: true, value: dialog });
    Object.defineProperty(summaryEl, 'offsetParent', { configurable: true, value: dialog });
    Object.defineProperty(hiddenLink, 'offsetParent', { configurable: true, value: dialog });

    // Summary must be treated as last focusable, wrapping Tab straight back to closeBtn (never hiddenLink or skippedBtn)
    summaryEl.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(summaryEl);

    // Escape closes modal
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ToastViewport caps visible stack to 2, layers above modals (z-[60]), and docks cleanly with soft radius', () => {
    const { container } = render(
      <>
        <Toast toast={{ id: 'single', message: '單則通知', tone: 'ok' }} />
        <ToastViewport
          compactBottom
          toasts={[
            { id: 't1', message: '第一則' },
            { id: 't2', message: '第二則' },
            { id: 't3', message: '第三則' },
          ]}
        />
      </>
    );

    const singleToast = screen.getByText('單則通知').closest('[role="status"]') as HTMLElement;
    expect(singleToast.className).toContain('rounded-[var(--radius-inner)]');
    expect(singleToast.className).toContain('shadow-[var(--shadow-popover)]');
    expect(singleToast.className).toContain('dark:shadow-none');

    expect(screen.queryByText('第一則')).toBeNull();
    expect(screen.getByText('第二則')).toBeTruthy();
    expect(screen.getByText('第三則')).toBeTruthy();
    const viewport = container.querySelector('[aria-live="polite"]') as HTMLElement;
    expect(viewport.className).toContain('z-[60]');
    expect(viewport.className).toContain('top-[calc(4.75rem+env(safe-area-inset-top,0px))]');
    expect(viewport.className).toContain('bottom-auto');
    expect(viewport.className).toContain('sm:top-auto');
    expect(viewport.className).toContain('sm:bottom-6');
    expect(viewport.className).toContain('sm:right-6');
  });

  it('ThemeToggle syncs dual theme-color meta tags (#FAF7F3 / #0F1513), flips compact mode, and supports radiogroup arrows', () => {
    const metaLight = document.createElement('meta');
    metaLight.name = 'theme-color';
    metaLight.media = '(prefers-color-scheme: light)';
    metaLight.content = '#FAF7F3';
    const metaDark = document.createElement('meta');
    metaDark.name = 'theme-color';
    metaDark.media = '(prefers-color-scheme: dark)';
    metaDark.content = '#0F1513';
    document.head.append(metaLight, metaDark);

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        matches: false, // system resolves to light
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    applyThemePreference('dark', false);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(metaLight.getAttribute('content')).toBe('#0F1513');
    expect(metaDark.getAttribute('content')).toBe('#0F1513');

    applyThemePreference('light', false);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(metaLight.getAttribute('content')).toBe('#FAF7F3');
    expect(metaDark.getAttribute('content')).toBe('#FAF7F3');

    applyThemePreference('system', false);
    expect(metaLight.getAttribute('content')).toBe('#FAF7F3');
    expect(metaDark.getAttribute('content')).toBe('#0F1513');

    const onChangeCompact = vi.fn();
    render(<ThemeToggle value="system" onChange={onChangeCompact} compact />);
    fireEvent.click(screen.getByRole('button', { name: /切換外觀模式/ }));
    expect(onChangeCompact).toHaveBeenCalledWith('dark');

    cleanup();

    const onChangeRadio = vi.fn();
    render(<ThemeToggle value="light" onChange={onChangeRadio} compact={false} />);
    const radios = screen.getAllByRole('radio');
    expect(radios[0].tabIndex).toBe(0);
    expect(radios[1].tabIndex).toBe(-1);
    fireEvent.keyDown(radios[0], { key: 'ArrowRight' });
    expect(onChangeRadio).toHaveBeenCalledWith('dark');
  });

  it('Tabs uses concentric capsule track with zero weight shift, keyboard navigation, and pill ProgressBar', () => {
    const onTabChange = vi.fn();
    const { container } = render(
      <>
        <Tabs
          ariaLabel="檢視"
          value="a"
          onChange={onTabChange}
          items={[
            { id: 'a', label: '分頁 A', controls: 'panel-a' },
            { id: 'b', label: '分頁 B', controls: 'panel-b' },
          ]}
        />
        <ProgressBar value={40} max={100} label="進度" />
      </>
    );

    const tablist = screen.getByRole('tablist', { name: '檢視' });
    expect(tablist.className).toContain('rounded-[var(--radius-inner)]');
    expect(tablist.className).toContain('bg-paper-recessed');

    const tabA = screen.getByRole('tab', { name: '分頁 A' });
    const tabB = screen.getByRole('tab', { name: '分頁 B' });
    expect(tabA.getAttribute('aria-controls')).toBe('panel-a');
    expect(tabA.className).toContain('font-medium');
    expect(tabB.className).toContain('font-medium');

    const activePill = tabA.querySelector('[data-tab-indicator="segmented"]') as HTMLElement;
    expect(activePill).not.toBeNull();
    expect(activePill.className).toContain('bg-paper-surface');
    expect(activePill.className).toContain('shadow-[var(--shadow-card)]');
    expect(activePill.className).toContain('dark:border-hairline-default');
    expect(activePill.className).toContain('dark:shadow-none');
    expect(tabB.querySelector('[data-tab-indicator="segmented"]')).toBeNull();
    expect(tabB.className).not.toMatch(/\bhover:/);

    fireEvent.keyDown(tabA, { key: 'ArrowRight' });
    expect(onTabChange).toHaveBeenCalledWith('b');

    const progressTrack = container.querySelector('[role="progressbar"]') as HTMLElement;
    const progressFill = progressTrack.firstElementChild as HTMLElement;
    expect(progressTrack.className).toContain('rounded-full');
    expect(progressFill.className).toContain('rounded-full');
    expect(progressFill.className).toContain('bg-pine-solid');
    expect(progressFill.className).toContain('motion-reduce:transition-none');
    expect(progressFill.style.transform).toBe('scaleX(0.4)');
  });

  it('Tabs underline variant moves active indicator and Modal unmounts synchronously on close in test env', () => {
    const onTabChange = vi.fn();
    const { rerender } = render(
      <Tabs
        variant="underline"
        ariaLabel="分類"
        value="first"
        onChange={onTabChange}
        items={[
          { id: 'first', label: '第一項' },
          { id: 'second', label: '第二項' },
        ]}
      />
    );

    const firstTab = screen.getByRole('tab', { name: '第一項' });
    const secondTab = screen.getByRole('tab', { name: '第二項' });
    expect(firstTab.querySelector('[data-tab-indicator="underline"]')).not.toBeNull();
    expect(secondTab.querySelector('[data-tab-indicator="underline"]')).toBeNull();

    rerender(
      <Tabs
        variant="underline"
        ariaLabel="分類"
        value="second"
        onChange={onTabChange}
        items={[
          { id: 'first', label: '第一項' },
          { id: 'second', label: '第二項' },
        ]}
      />
    );

    expect(firstTab.querySelector('[data-tab-indicator="underline"]')).toBeNull();
    expect(secondTab.querySelector('[data-tab-indicator="underline"]')).not.toBeNull();

    cleanup();

    const onClose = vi.fn();
    const modalRender = render(
      <Modal open onClose={onClose} title="詞彙詳情">
        <p>內容</p>
      </Modal>
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog.querySelector('[data-sheet-drag-handle="true"]')).not.toBeNull();

    modalRender.rerender(
      <Modal open={false} onClose={onClose} title="詞彙詳情">
        <p>內容</p>
      </Modal>
    );
    expect(screen.queryByRole('dialog')).toBeNull();

    // Rapid reopen must never leave backdrop stuck with pointer-events: none
    modalRender.rerender(
      <Modal open onClose={onClose} title="詞彙詳情">
        <p>內容</p>
      </Modal>
    );
    const reopenedDialog = screen.getByRole('dialog');
    const reopenedBackdrop = reopenedDialog.parentElement as HTMLElement;
    expect(reopenedBackdrop.className).not.toContain('pointer-events-none');
    expect(reopenedBackdrop.style.pointerEvents).not.toBe('none');
    fireEvent.mouseDown(reopenedBackdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('exports shared motion foundation constants, directional variants, and primitives cleanly', () => {
    expect(IS_TEST_ENV).toBe(true);
    expect(EASE_OUT_EXPO).toEqual([0.23, 1, 0.32, 1]);
    expect(EASE_IN_OUT).toEqual([0.77, 0, 0.175, 1]);
    expect(EASE_DRAWER).toEqual([0.32, 0.72, 0, 1]);
    expect(SPRING_SNAPPY).toMatchObject({ type: 'spring' });
    expect(SPRING_PILL).toMatchObject({ type: 'spring' });
    expect(SPRING_SHEET).toMatchObject({ type: 'spring' });
    expect(SPRING_DELIGHT).toMatchObject({ type: 'spring' });
    expect(MOTION_INTERACTION_TAP).toEqual({ scale: 0.97 });
    expect(domAnimation).toBeTruthy();
    expect(domMax).toBeTruthy();

    const forwardInitial = VIEW_SWAP_VARIANTS.initial as (dir: number) => { x: number; opacity: number };
    const forwardExit = VIEW_SWAP_VARIANTS.exit as (dir: number) => { x: number; opacity: number };
    expect(forwardInitial(1)).toEqual({ opacity: 0, x: 16 });
    expect(forwardInitial(-1)).toEqual({ opacity: 0, x: -16 });
    expect(forwardInitial(0)).toEqual({ opacity: 0, x: 0 });
    expect(forwardExit(1)).toEqual({ opacity: 0, x: -12, transition: expect.any(Object) });
    expect(forwardExit(-1)).toEqual({ opacity: 0, x: 12, transition: expect.any(Object) });
    expect(getViewSwapVariants(true).initial).toEqual({ opacity: 0, x: 0 });
    expect(getStaggerDelay(0)).toBe(0);
    expect(getStaggerDelay(2)).toBeCloseTo(0.08);
    expect(getStaggerDelay(20)).toBeLessThanOrEqual(0.24);

    const { rerender } = render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <MotionCollapse open={false}>
            <span>折疊內容</span>
          </MotionCollapse>
          <MotionPop data-testid="motion-pop-box">彈現內容</MotionPop>
        </MotionConfig>
      </LazyMotion>
    );

    expect(screen.queryByText('折疊內容')).toBeNull();
    expect(screen.getByTestId('motion-pop-box').textContent).toBe('彈現內容');

    rerender(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <MotionCollapse open>
            <span>折疊內容</span>
          </MotionCollapse>
          <MotionPop data-testid="motion-pop-box">彈現內容</MotionPop>
        </MotionConfig>
      </LazyMotion>
    );

    expect(screen.getByText('折疊內容')).toBeTruthy();
  });
});
