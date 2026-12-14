import { forwardRef, useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import {
  AnimatePresence,
  DUR_FAST,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  SPRING_SNAPPY,
  TRANSITION_REDUCED,
  m,
  useReducedMotion,
  type PanInfo,
} from '../../lib/motion';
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
  placement?: 'top' | 'bottom';
}

const TONE_STYLES: Record<ToastTone, string> = {
  neutral: 'bg-paper-surface text-ink-primary border-hairline-default',
  ok: 'bg-status-ok-bg text-status-ok-text border-status-ok-border',
  warn: 'bg-status-warn-bg text-status-warn-text border-status-warn-border',
  err: 'bg-status-err-bg text-status-err-text border-status-err-border',
  info: 'bg-status-info-bg text-status-info-text border-status-info-border',
};

const SWIPE_X_OFFSET_PX = 72;
const SWIPE_X_VELOCITY_PX = 380;
const SWIPE_Y_OFFSET_PX = 48;
const SWIPE_Y_VELOCITY_PX = 320;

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

export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  { toast, onDismiss, placement = 'bottom' },
  ref
) {
  const tone = toast.tone ?? 'neutral';
  const reducedMotion = useReducedMotion();
  const enterY = placement === 'top' ? -12 : 16;
  const exitY = placement === 'top' ? -12 : 12;

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!onDismiss) return;
    const dismissedHorizontally =
      Math.abs(info.offset.x) > SWIPE_X_OFFSET_PX ||
      Math.abs(info.velocity.x) > SWIPE_X_VELOCITY_PX;
    const dismissedVertically =
      placement === 'top'
        ? info.offset.y < -SWIPE_Y_OFFSET_PX || info.velocity.y < -SWIPE_Y_VELOCITY_PX
        : info.offset.y > SWIPE_Y_OFFSET_PX || info.velocity.y > SWIPE_Y_VELOCITY_PX;

    if (dismissedHorizontally || dismissedVertically) {
      onDismiss(toast.id);
    }
  };

  return (
    <m.div
      ref={ref}
      role="status"
      layout={IS_TEST_ENV ? undefined : 'position'}
      initial={
        IS_TEST_ENV
          ? false
          : reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: enterY, scale: 0.96 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: 0.12, ease: EASE_OUT_EXPO } }
          : {
              opacity: 0,
              y: exitY,
              scale: 0.96,
              transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
            }
      }
      transition={
        reducedMotion
          ? TRANSITION_REDUCED
          : {
              ...SPRING_SNAPPY,
              opacity: { duration: 0.18, ease: EASE_OUT_EXPO },
            }
      }
      drag={!IS_TEST_ENV && Boolean(onDismiss)}
      dragDirectionLock
      dragConstraints={placement === 'top' ? { bottom: 0 } : { top: 0 }}
      dragElastic={0.18}
      dragSnapToOrigin
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      style={{ touchAction: onDismiss ? 'none' : undefined }}
      className={[
        'pointer-events-auto flex items-center gap-2.5 w-full max-w-md',
        'rounded-[var(--radius-inner)] border px-3.5 py-2.5 shadow-[var(--shadow-popover)] dark:shadow-none',
        onDismiss ? 'cursor-grab active:cursor-grabbing' : '',
        TONE_STYLES[tone],
      ]
        .filter(Boolean)
        .join(' ')}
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
    </m.div>
  );
});

export interface ToastViewportProps {
  toasts: readonly ToastItem[];
  onDismiss?: (id: string) => void;
  compactBottom?: boolean;
}

function useIsMobileToastViewport(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return Boolean(window.matchMedia('(max-width: 639px)')?.matches);
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia('(max-width: 639px)');
    if (!media) return;
    setIsMobile(Boolean(media.matches));
    const onChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);

  return isMobile;
}

export function ToastViewport({
  toasts,
  onDismiss,
  compactBottom = false,
}: ToastViewportProps) {
  const visibleToasts = toasts.slice(-2);
  const isMobileViewport = useIsMobileToastViewport();
  const placement = compactBottom && isMobileViewport ? 'top' : 'bottom';

  const items = visibleToasts.map((item) => (
    <Toast
      key={item.id}
      toast={item}
      onDismiss={onDismiss}
      placement={placement}
    />
  ));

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
      {IS_TEST_ENV ? (
        items
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          {items}
        </AnimatePresence>
      )}
    </div>
  );
}
