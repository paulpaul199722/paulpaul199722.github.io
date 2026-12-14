import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '../../types/ielts';
import {
  AnimatePresence,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  SPRING_PILL,
  TRANSITION_REDUCED,
  m,
  useReducedMotion,
} from '../../lib/motion';

const LIGHT_CHROME_HEX = '#FAF7F3';
const DARK_CHROME_HEX = '#0F1513';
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

const ICON_MORPH_TRANSITION = {
  duration: 0.18,
  ease: EASE_OUT_EXPO,
} as const;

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
  const pillLayoutId = `theme-pill-${useId()}`;
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme-ready', 'true');
    }
  }, []);

  useEffect(() => {
    applyThemePreference(value, false);

    if (value !== 'system' || typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => applyThemePreference('system', true);

    media.addEventListener?.('change', handleChange);
    return () => media.removeEventListener?.('change', handleChange);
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

    const compactIcon =
      resolved === 'dark' ? (
        <Sun className="size-[18px]" strokeWidth={1.65} aria-hidden="true" />
      ) : (
        <Moon className="size-[18px]" strokeWidth={1.65} aria-hidden="true" />
      );

    return (
      <button
        type="button"
        aria-label={`切換外觀模式（目前：${THEME_LABELS[value]}，點擊轉為${THEME_LABELS[nextTheme]}）`}
        title={`外觀：${THEME_LABELS[value]}（點擊切換為${THEME_LABELS[nextTheme]}）`}
        onClick={() => handleSelect(nextTheme)}
        className={[
          'relative inline-grid place-items-center shrink-0 size-11 p-0',
          'rounded-[var(--radius-control)] border border-transparent bg-transparent text-ink-primary',
          'cursor-pointer ui-pressable ui-hover-control motion-reduce:transition-none',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className="theme-toggle__icons" aria-hidden="true">
          {IS_TEST_ENV ? (
            <span className="theme-toggle__icon" data-theme-icon={resolved}>
              {compactIcon}
            </span>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <m.span
                key={resolved}
                className="theme-toggle__icon"
                data-theme-icon={resolved}
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.85, rotate: -25 }
                }
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.85, rotate: 25 }
                }
                transition={reducedMotion ? TRANSITION_REDUCED : ICON_MORPH_TRANSITION}
              >
                {compactIcon}
              </m.span>
            </AnimatePresence>
          )}
        </span>
      </button>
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
        'grid w-full grid-cols-3 sm:inline-flex sm:w-auto items-center gap-1 p-1 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle',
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
              'relative inline-flex min-w-0 min-h-11 pointer-fine:min-h-9 items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5',
              'rounded-[calc(var(--radius-inner)-4px)] border border-transparent text-sm font-medium whitespace-nowrap cursor-pointer',
              'transition-colors duration-150 motion-reduce:transition-none',
              selected ? 'text-ink-primary' : 'text-ink-secondary ui-tab-inactive',
            ].join(' ')}
          >
            {selected && (
              <m.span
                layoutId={IS_TEST_ENV ? undefined : pillLayoutId}
                aria-hidden="true"
                data-theme-pill="active"
                className="pointer-events-none absolute inset-0 rounded-[calc(var(--radius-inner)-4px)] bg-paper-surface border border-transparent shadow-[var(--shadow-card)] dark:bg-paper-hover dark:border-hairline-default dark:shadow-none"
                transition={reducedMotion ? TRANSITION_REDUCED : SPRING_PILL}
              />
            )}
            <m.span
              key={selected ? `${option}-on` : `${option}-off`}
              className="theme-toggle__icon relative z-10 inline-flex items-center justify-center shrink-0"
              initial={
                IS_TEST_ENV || !selected || reducedMotion
                  ? false
                  : { opacity: 0.5, scale: 0.85, rotate: -25 }
              }
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={reducedMotion ? TRANSITION_REDUCED : ICON_MORPH_TRANSITION}
              aria-hidden="true"
            >
              <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            </m.span>
            <span className="relative z-10">{THEME_LABELS[option]}</span>
          </button>
        );
      })}
    </div>
  );
}
