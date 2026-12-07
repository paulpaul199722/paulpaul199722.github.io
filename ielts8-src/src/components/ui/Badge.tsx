import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'pine' | 'ok' | 'warn' | 'err' | 'info';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: BadgeSize;
  children: ReactNode;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-transparent text-ink-secondary border border-hairline-default',
  pine: 'bg-pine-tint text-pine-ink border border-pine-tint-border',
  ok: 'bg-status-ok-bg text-status-ok-text border border-status-ok-border',
  warn: 'bg-status-warn-bg text-status-warn-text border border-status-warn-border',
  err: 'bg-status-err-bg text-status-err-text border border-status-err-border',
  info: 'bg-status-info-bg text-status-info-text border border-status-info-border',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
};

export function Badge({
  tone = 'neutral',
  size = 'sm',
  className = '',
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex max-w-full min-w-0 items-center gap-1 rounded-[2px] font-medium leading-tight whitespace-normal break-words text-left tabular-nums-data',
        TONE_CLASSES[tone],
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </span>
  );
}
