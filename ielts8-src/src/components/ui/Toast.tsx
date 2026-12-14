import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { Button } from './Button';

export type ToastTone = 'neutral' | 'ok' | 'warn' | 'err' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  tone?: ToastTone;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface ToastProps {
  toast: ToastItem;
  onDismiss?: (id: string) => void;
}

const TONE_STYLES: Record<ToastTone, string> = {
  neutral: 'bg-paper-surface text-ink-primary border-hairline-default',
  ok: 'bg-status-ok-bg text-status-ok-text border-status-ok-border',
  warn: 'bg-status-warn-bg text-status-warn-text border-status-warn-border',
  err: 'bg-status-err-bg text-status-err-text border-status-err-border',
  info: 'bg-status-info-bg text-status-info-text border-status-info-border',
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  switch (tone) {
    case 'ok':
      return <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />;
    case 'warn':
      return <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />;
    case 'err':
      return <AlertCircle className="size-4 shrink-0" aria-hidden="true" />;
    case 'info':
    case 'neutral':
    default:
      return <Info className="size-4 shrink-0" aria-hidden="true" />;
  }
}

export function Toast({ toast, onDismiss }: ToastProps) {
  const tone = toast.tone ?? 'neutral';

  return (
    <div
      role="status"
      className={[
        'ui-toast-item pointer-events-auto flex items-center gap-2.5 w-full max-w-md',
        'rounded-[var(--radius-inner)] border px-3.5 py-2.5 shadow-[var(--shadow-popover)] dark:shadow-none',
        TONE_STYLES[tone],
      ].join(' ')}
    >
      <ToastIcon tone={tone} />
      <p className="min-w-0 flex-1 text-sm font-medium leading-snug">{toast.message}</p>
      {toast.action && (
        <Button
          variant="ghost"
          size="sm"
          onClick={toast.action.onClick}
          className="shrink-0"
        >
          {toast.action.label}
        </Button>
      )}
      {onDismiss && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="關閉通知"
          onClick={() => onDismiss(toast.id)}
          className="shrink-0 -mr-1"
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  );
}

export interface ToastViewportProps {
  toasts: readonly ToastItem[];
  onDismiss?: (id: string) => void;
  compactBottom?: boolean;
}

export function ToastViewport({
  toasts,
  onDismiss,
  compactBottom = false,
}: ToastViewportProps) {
  const visibleToasts = toasts.slice(-2);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className={[
        'pointer-events-none fixed inset-x-0 z-[60] flex flex-col items-center gap-2 px-4',
        'sm:left-auto sm:right-6 sm:top-auto sm:bottom-6 sm:w-auto sm:items-end sm:px-0',
        compactBottom
          ? 'top-[calc(4.75rem+env(safe-area-inset-top,0px))] bottom-auto'
          : 'bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))]',
      ].join(' ')}
    >
      {visibleToasts.map((item) => (
        <Toast key={item.id} toast={item} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
