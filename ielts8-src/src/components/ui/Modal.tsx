import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from './Button';

export type ModalSize = 'md' | 'lg';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: ModalSize;
  footer?: ReactNode;
  children: ReactNode;
  closeLabel?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
};

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function isVisibleFocusable(el: HTMLElement): boolean {
  if (el.tabIndex < 0) return false;
  const closedDetails = el.closest('details:not([open])');
  if (closedDetails && !el.matches('summary')) return false;
  const maybeCheckVisibility = (
    el as HTMLElement & { checkVisibility?: () => boolean }
  ).checkVisibility;
  return typeof maybeCheckVisibility === 'function'
    ? maybeCheckVisibility.call(el)
    : el.offsetParent !== null;
}

function getVisibleFocusables(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    isVisibleFocusable
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  footer,
  children,
  closeLabel = '關閉',
  initialFocusRef,
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusInitial = () => {
      const target = initialFocusRef?.current;
      if (target && panelRef.current?.contains(target)) {
        target.focus();
        return;
      }
      const focusables = getVisibleFocusables(panelRef.current);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        const fallbackFocusables =
          panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
        if (fallbackFocusables && fallbackFocusables.length > 0) {
          fallbackFocusables[0].focus();
        } else {
          panelRef.current?.focus();
        }
      }
    };

    const frameId = requestAnimationFrame(focusInitial);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusables = getVisibleFocusables(panelRef.current);

      if (focusables.length === 0) {
        event.preventDefault();
        panelRef.current.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !panelRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panelRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      const prev = previousFocusRef.current;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    };
  }, [open, initialFocusRef]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="ui-modal-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[var(--paper-backdrop)] backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCloseRef.current();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={[
          'ui-modal-panel relative flex flex-col w-full max-h-[90dvh] overflow-hidden',
          'bg-paper-surface text-ink-primary',
          'border-t border-x border-b-0 sm:border border-hairline-default',
          'rounded-t-[var(--radius-sheet)] rounded-b-none sm:rounded-[var(--radius-card)]',
          'shadow-[var(--shadow-modal)] dark:shadow-none',
          SIZE_CLASSES[size],
        ].join(' ')}
      >
        <div
          className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0"
          aria-hidden="true"
        >
          <span className="h-1 w-9 rounded-full bg-hairline-strong" />
        </div>

        <header className="flex items-start justify-between gap-3 px-5 pt-2 sm:pt-4 pb-3 border-b border-hairline-subtle shrink-0">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="type-section truncate">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm text-ink-secondary">
                {description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={closeLabel}
            onClick={() => onCloseRef.current()}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </header>

        <div
          className={[
            'flex-1 overflow-y-auto scroll-contain px-5 py-4',
            footer ? '' : 'pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-5',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {children}
        </div>

        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2 px-5 pt-3 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] sm:pb-4 border-t border-hairline-subtle bg-paper-surface shrink-0">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body
  );
}
