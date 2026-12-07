import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  Button,
  MarkdownView,
  Modal,
  POS_LABELS,
  ProgressBar,
  Tabs,
  ThemeToggle,
  ToastViewport,
} from '../index';

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-theme-preference');
  document.documentElement.classList.remove('dark');
});

describe('UI primitives Wave 2 contracts', () => {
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

  it('Modal focus trap skips hidden links in closed details and tabindex=-1 buttons, wrapping cleanly on summary', () => {
    render(
      <Modal open onClose={() => {}} title="設定">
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

    // Simulate layout engine visibility (even if hiddenLink had offsetParent, closed details guard must exclude it)
    Object.defineProperty(closeBtn, 'offsetParent', { configurable: true, value: dialog });
    Object.defineProperty(skippedBtn, 'offsetParent', { configurable: true, value: dialog });
    Object.defineProperty(summaryEl, 'offsetParent', { configurable: true, value: dialog });
    Object.defineProperty(hiddenLink, 'offsetParent', { configurable: true, value: dialog });

    // Mobile sheet grabber pill is present
    expect(dialog.querySelector('.h-1.w-9')).not.toBeNull();

    // Summary must be treated as last focusable, wrapping Tab straight back to closeBtn (never hiddenLink or skippedBtn)
    summaryEl.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(summaryEl);
  });

  it('ToastViewport caps visible stack to 2, layers above modals (z-[60]), and top-docks compactBottom on mobile with desktop right dock', () => {
    const { container } = render(
      <ToastViewport
        compactBottom
        toasts={[
          { id: 't1', message: '第一則' },
          { id: 't2', message: '第二則' },
          { id: 't3', message: '第三則' },
        ]}
      />
    );

    expect(screen.queryByText('第一則')).toBeNull();
    expect(screen.getByText('第二則')).toBeTruthy();
    expect(screen.getByText('第三則')).toBeTruthy();
    const viewport = container.firstElementChild as HTMLElement;
    expect(viewport.className).toContain('z-[60]');
    expect(viewport.className).toContain('top-[calc(4.75rem+env(safe-area-inset-top,0px))]');
    expect(viewport.className).toContain('bottom-auto');
    expect(viewport.className).toContain('sm:top-auto');
    expect(viewport.className).toContain('sm:bottom-6');
    expect(viewport.className).toContain('sm:right-6');
  });

  it('ThemeToggle compact flips immediately from system to opposite theme, and radiogroup supports arrows', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        matches: false, // system resolves to light
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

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

  it('Tabs wires optional aria-controls and ProgressBar includes motion-reduce class', () => {
    const { container } = render(
      <>
        <Tabs
          ariaLabel="檢視"
          value="a"
          onChange={() => {}}
          items={[
            { id: 'a', label: '分頁 A', controls: 'panel-a' },
            { id: 'b', label: '分頁 B', controls: 'panel-b' },
          ]}
        />
        <ProgressBar value={40} max={100} label="進度" />
      </>
    );

    expect(screen.getByRole('tab', { name: '分頁 A' }).getAttribute('aria-controls')).toBe('panel-a');
    expect(container.querySelector('[role="progressbar"] > div')?.className).toContain(
      'motion-reduce:transition-none'
    );
  });
});
