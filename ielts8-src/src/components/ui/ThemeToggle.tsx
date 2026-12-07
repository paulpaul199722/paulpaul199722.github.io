import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '../../types/ielts';
import { Button } from './Button';

const LIGHT_CHROME_HEX = '#FAF7F3';
const DARK_CHROME_HEX = '#101714';
const THEME_STORAGE_KEY = 'ielts8_theme';

export interface ThemeToggleProps {
  value: ThemePreference;
  onChange: (theme: ThemePreference) => void;
  compact?: boolean;
  className?: string;
}

const THEME_LABELS: Record<ThemePreference, string> = {
  light: '淺色',
  dark: '深色',
  system: '跟隨系統',
};

const RADIO_OPTIONS: readonly ThemePreference[] = ['light', 'dark', 'system'];

export function resolveTheme(pref: ThemePreference): 'light' | 'dark' {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function applyThemePreference(pref: ThemePreference, suppressTransition = true): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const resolved = resolveTheme(pref);

  if (suppressTransition) {
    root.setAttribute('data-theme-switching', 'true');
    void document.body?.offsetHeight;
  }

  root.dataset.theme = resolved;
  root.dataset.themePreference = pref;
  root.classList.toggle('dark', resolved === 'dark');
  root.style.colorScheme = resolved;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    // Ignore storage restriction errors
  }

  const metas = document.querySelectorAll('meta[name="theme-color"]');
  if (pref === 'system') {
    if (metas[0]) metas[0].setAttribute('content', LIGHT_CHROME_HEX);
    if (metas[1]) metas[1].setAttribute('content', DARK_CHROME_HEX);
  } else {
    const activeHex = resolved === 'dark' ? DARK_CHROME_HEX : LIGHT_CHROME_HEX;
    metas.forEach((meta) => meta.setAttribute('content', activeHex));
  }

  const appleStatusMeta = document.querySelector(
    'meta[name="apple-mobile-web-app-status-bar-style"]'
  );
  if (appleStatusMeta) {
    appleStatusMeta.setAttribute(
      'content',
      resolved === 'dark' ? 'black-translucent' : 'default'
    );
  }

  if (suppressTransition && typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.removeAttribute('data-theme-switching');
      });
    });
  } else {
    root.removeAttribute('data-theme-switching');
  }
}

export function ThemeToggle({
  value,
  onChange,
  compact = true,
  className = '',
}: ThemeToggleProps) {
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    applyThemePreference(value, false);

    if (value !== 'system' || typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => applyThemePreference('system', true);

    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [value]);

  const handleSelect = (next: ThemePreference) => {
    applyThemePreference(next, true);
    onChange(next);
  };

  if (compact) {
    const resolved = resolveTheme(value);
    const nextTheme: ThemePreference =
      value === 'system'
        ? resolved === 'light'
          ? 'dark'
          : 'light'
        : value === 'light'
          ? 'dark'
          : 'light';

    const resolvedIcon =
      resolved === 'dark' ? (
        <Moon className="size-4" aria-hidden="true" />
      ) : (
        <Sun className="size-4" aria-hidden="true" />
      );

    const icon =
      value === 'system' ? (
        <>
          <span className="sm:hidden inline-flex items-center justify-center">
            {resolvedIcon}
          </span>
          <span className="hidden sm:inline-flex items-center justify-center">
            <Monitor className="size-4" aria-hidden="true" />
          </span>
        </>
      ) : (
        resolvedIcon
      );

    return (
      <Button
        variant="ghost"
        size="icon"
        aria-label={`切換外觀模式（目前：${THEME_LABELS[value]}，點擊轉為${THEME_LABELS[nextTheme]}）`}
        title={`外觀：${THEME_LABELS[value]}（點擊切換為${THEME_LABELS[nextTheme]}）`}
        onClick={() => handleSelect(nextTheme)}
        className={className}
      >
        {icon}
      </Button>
    );
  }

  const handleRadioKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | undefined;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIdx = (idx + 1) % RADIO_OPTIONS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIdx = (idx - 1 + RADIO_OPTIONS.length) % RADIO_OPTIONS.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = RADIO_OPTIONS.length - 1;
    }

    if (nextIdx !== undefined) {
      event.preventDefault();
      handleSelect(RADIO_OPTIONS[nextIdx]);
      radioRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="外觀模式"
      className={[
        'inline-flex items-center gap-1 p-1 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {RADIO_OPTIONS.map((option, idx) => {
        const selected = value === option;
        const Icon = option === 'light' ? Sun : option === 'dark' ? Moon : Monitor;
        return (
          <button
            key={option}
            ref={(el) => {
              radioRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => handleSelect(option)}
            onKeyDown={(e) => handleRadioKeyDown(e, idx)}
            className={[
              'relative inline-flex min-h-11 pointer-fine:min-h-9 items-center justify-center gap-1.5 px-3 py-1.5',
              'rounded-[calc(var(--radius-inner)-4px)] text-sm font-medium cursor-pointer ui-pressable motion-reduce:transition-none',
              selected
                ? 'bg-paper-surface text-ink-primary shadow-[var(--shadow-card)]'
                : 'text-ink-secondary hover:text-ink-primary',
            ].join(' ')}
          >
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{THEME_LABELS[option]}</span>
          </button>
        );
      })}
    </div>
  );
}
