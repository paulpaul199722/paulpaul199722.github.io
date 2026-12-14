import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'pine';
export type ButtonSize = 'sm' | 'md' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  multiline?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] border border-transparent ui-btn-primary ui-btn-sheen',
  pine:
    'bg-pine-tint text-pine-ink border border-pine-tint-border ui-btn-pine ui-btn-sheen',
  secondary:
    'bg-paper-surface text-ink-primary border border-hairline-strong shadow-[var(--shadow-card)] dark:shadow-none ui-btn-secondary',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent ui-btn-ghost',
  danger:
    'bg-status-err-bg text-status-err-text border border-status-err-border ui-btn-danger',
};

function getSizeClasses(size: ButtonSize, hasLeftIcon: boolean, hasRightIcon: boolean): string {
  if (size === 'icon') {
    return 'min-h-11 min-w-11 pointer-fine:min-h-9 pointer-fine:min-w-9 p-2 text-sm';
  }
  if (size === 'sm') {
    const pad = hasLeftIcon
      ? 'py-1.5 pl-2.5 pr-3.5'
      : hasRightIcon
        ? 'py-1.5 pl-3.5 pr-2.5'
        : 'px-3.5 py-1.5';
    return `min-h-11 pointer-fine:min-h-9 ${pad} text-sm`;
  }
  const pad = hasLeftIcon
    ? 'py-2.5 pl-3.5 pr-4'
    : hasRightIcon
      ? 'py-2.5 pl-4 pr-3.5'
      : 'px-4 py-2.5';
  return `min-h-11 ${pad} text-sm`;
}

const EXPLICIT_POSITION_RE = /\b(absolute|fixed|sticky)\b/;

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  multiline = false,
  disabled,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);
  const needsHitExtension = size === 'icon' || size === 'sm';
  const hasExplicitPosition = EXPLICIT_POSITION_RE.test(className);
  const resolvedLeftIcon = loading ? (
    <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
  ) : (
    leftIcon
  );

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        hasExplicitPosition ? '' : 'relative',
        'inline-flex max-w-full items-center justify-center gap-2 rounded-[var(--radius-control)]',
        'font-medium leading-tight cursor-pointer ui-pressable motion-reduce:transition-none',
        multiline ? '' : 'whitespace-nowrap',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        getSizeClasses(size, Boolean(resolvedLeftIcon), Boolean(rightIcon)),
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {needsHitExtension && (
        <span
          className="pointer-fine:hidden absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-x-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      )}
      {resolvedLeftIcon && (
        <span className="shrink-0 inline-flex items-center justify-center" aria-hidden="true">
          {resolvedLeftIcon}
        </span>
      )}
      {children != null &&
        (multiline ? children : <span className="min-w-0 truncate">{children}</span>)}
      {!loading && rightIcon && (
        <span className="shrink-0 inline-flex items-center justify-center" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  );
}
