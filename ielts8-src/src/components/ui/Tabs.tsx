import { useRef, type KeyboardEvent } from 'react';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  badge?: string | number;
  disabled?: boolean;
  controls?: string;
}

export interface TabsProps<T extends string = string> {
  items: readonly TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  variant?: 'segmented' | 'underline';
  fullWidth?: boolean;
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel,
  variant = 'segmented',
  fullWidth = false,
  className = '',
}: TabsProps<T>) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabledIndices = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx !== -1);
    if (enabledIndices.length === 0) return;

    const pos = enabledIndices.indexOf(index);
    let nextIndex: number | undefined;

    if (event.key === 'ArrowRight') {
      nextIndex = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (event.key === 'ArrowLeft') {
      nextIndex = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (event.key === 'Home') {
      nextIndex = enabledIndices[0];
    } else if (event.key === 'End') {
      nextIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      onChange(items[nextIndex].id);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={[
          'flex items-center gap-1 overflow-x-auto border-b border-hairline-default',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {items.map((item, idx) => {
          const selected = item.id === value;
          return (
            <button
              key={item.id}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={item.controls}
              disabled={item.disabled}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={[
                'relative inline-flex min-h-11 items-center justify-center gap-1.5 px-3.5 py-2 rounded-t-[8px]',
                'text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ui-pressable',
                'border-b-2 -mb-px transition-colors duration-150 motion-reduce:transition-none',
                selected
                  ? 'border-pine-solid text-pine-ink'
                  : 'border-transparent text-ink-tertiary ui-tab-inactive',
                fullWidth ? 'flex-1' : '',
                'disabled:opacity-45 disabled:cursor-not-allowed',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="font-ipa tabular-nums-data text-xs text-ink-tertiary">{item.badge}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'inline-flex max-w-full items-center gap-1 overflow-x-auto p-1',
        'rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle',
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {items.map((item, idx) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={item.controls}
            disabled={item.disabled}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={[
              'relative inline-flex min-h-11 pointer-fine:min-h-9 items-center justify-center gap-1.5 px-3.5 py-1.5',
              'rounded-[calc(var(--radius-inner)-4px)] border text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ui-pressable motion-reduce:transition-none',
              selected
                ? 'bg-paper-surface text-ink-primary border-transparent shadow-[var(--shadow-card)] dark:border-hairline-default dark:shadow-none'
                : 'border-transparent text-ink-secondary ui-tab-inactive',
              fullWidth ? 'flex-1' : '',
              'disabled:opacity-45 disabled:cursor-not-allowed',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={[
                  'font-ipa tabular-nums-data rounded-full px-1.5 py-0.5 text-xs leading-none',
                  selected ? 'bg-pine-tint text-pine-ink' : 'bg-paper-surface/70 text-ink-tertiary',
                ].join(' ')}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
