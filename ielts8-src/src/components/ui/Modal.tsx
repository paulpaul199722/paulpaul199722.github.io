import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import {
  AnimatePresence,
  DUR_BASE,
  DUR_FAST,
  EASE_DRAWER,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  SPRING_DIALOG,
  SPRING_SHEET,
  TRANSITION_REDUCED,
  animate,
  m,
  useDragControls,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  type PanInfo,
} from '../../lib/motion';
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

const SHEET_DISMISS_OFFSET_PX = 90;
const SHEET_DISMISS_VELOCITY_PX = 450;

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

const INTERACTIVE_DRAG_IGNORE_SELECTOR =
  'button, a, input, select, textarea, [role="button"], [data-drag-ignore]';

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

function readIsMobileSheetViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  const result = window.matchMedia('(max-width: 639px)');
  return Boolean(result?.matches);
}

function useIsMobileSheet(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(readIsMobileSheetViewport);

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

interface ModalBackdropFrameProps {
  reducedMotion: boolean | null;
  onBackdropClose: () => void;
  children: ReactNode;
}

function ModalBackdropFrame({
  reducedMotion,
  onBackdropClose,
  children,
}: ModalBackdropFrameProps) {
  const isPresent = useIsPresent();

  return (
    <m.div
      initial={IS_TEST_ENV ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
      }}
      transition={reducedMotion ? TRANSITION_REDUCED : { duration: DUR_BASE, ease: EASE_OUT_EXPO }}
      className={[
        'fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4',
        isPresent ? '' : 'pointer-events-none',
      ]
        .filter(Boolean)
        .join(' ')}
      onMouseDown={(event) => {
        if (isPresent && event.target === event.currentTarget) {
          onBackdropClose();
        }
      }}
    >
      {children}
    </m.div>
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

  const isMobileSheet = useIsMobileSheet();
  const reducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const dragBackdropOpacity = useMotionValue(1);

  useEffect(() => {
    if (!open) return;

    dragBackdropOpacity.set(1);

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
  }, [open, initialFocusRef, dragBackdropOpacity]);

  if (typeof document === 'undefined') return null;
  if (IS_TEST_ENV && !open) return null;

  const handleSheetPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (!isMobileSheet || IS_TEST_ENV) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest(INTERACTIVE_DRAG_IGNORE_SELECTOR)) return;
    dragControls.start(event);
  };

  const handleSheetDrag = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!isMobileSheet) return;
    const dy = Math.max(0, info.offset.y);
    dragBackdropOpacity.set(Math.max(0.18, 1 - dy / 280));
  };

  const handleSheetDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!isMobileSheet) return;
    const shouldDismiss =
      info.offset.y > SHEET_DISMISS_OFFSET_PX || info.velocity.y > SHEET_DISMISS_VELOCITY_PX;

    if (shouldDismiss) {
      onCloseRef.current();
    } else {
      animate(
        dragBackdropOpacity,
        1,
        reducedMotion
          ? TRANSITION_REDUCED
          : { duration: 0.2, ease: EASE_OUT_EXPO }
      );
    }
  };

  const panelInitial = reducedMotion
    ? { opacity: 0 }
    : isMobileSheet
      ? { y: '100%', opacity: 0.92 }
      : { opacity: 0, scale: 0.95, y: 10 };

  const panelAnimate = reducedMotion
    ? { opacity: 1 }
    : isMobileSheet
      ? { y: 0, opacity: 1 }
      : { opacity: 1, scale: 1, y: 0 };

  const panelExit = reducedMotion
    ? { opacity: 0, transition: { duration: 0.12, ease: EASE_OUT_EXPO } }
    : isMobileSheet
      ? { y: '100%', opacity: 0.96, transition: { duration: 0.22, ease: EASE_DRAWER } }
      : {
          opacity: 0,
          scale: 0.965,
          y: 6,
          transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
        };

  const panelTransition = reducedMotion
    ? TRANSITION_REDUCED
    : isMobileSheet
      ? SPRING_SHEET
      : SPRING_DIALOG;

  const modalContent = open ? (
    <ModalBackdropFrame
      key="ielts8-modal-backdrop"
      reducedMotion={reducedMotion}
      onBackdropClose={() => onCloseRef.current()}
    >
      <m.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[var(--paper-backdrop)] backdrop-blur-[3px]"
        style={isMobileSheet && !IS_TEST_ENV ? { opacity: dragBackdropOpacity } : undefined}
      />

      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        initial={IS_TEST_ENV ? false : panelInitial}
        animate={panelAnimate}
        exit={panelExit}
        transition={panelTransition}
        drag={!IS_TEST_ENV && isMobileSheet ? 'y' : false}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0 }}
        dragElastic={{ top: 0.14, bottom: 0 }}
        dragMomentum={false}
        dragSnapToOrigin
        dragTransition={{ bounceStiffness: 460, bounceDamping: 34 }}
        onDrag={handleSheetDrag}
        onDragEnd={handleSheetDragEnd}
        className={[
          'relative z-10 flex flex-col w-full max-h-[90dvh] overflow-hidden',
          'bg-paper-surface text-ink-primary',
          'border-t border-x border-b-0 sm:border border-hairline-default',
          'rounded-t-[var(--radius-sheet)] rounded-b-none sm:rounded-[var(--radius-card)]',
          'shadow-[var(--shadow-modal)] dark:shadow-none',
          SIZE_CLASSES[size],
        ].join(' ')}
      >
        <div
          data-sheet-drag-handle="true"
          onPointerDown={handleSheetPointerDown}
          style={{ touchAction: isMobileSheet ? 'none' : undefined }}
          className="sm:hidden flex justify-center pt-2.5 pb-1.5 shrink-0 cursor-grab active:cursor-grabbing"
          aria-hidden="true"
        >
          <span className="h-1 w-9 rounded-full bg-hairline-strong" />
        </div>

        <header
          onPointerDown={handleSheetPointerDown}
          style={{ touchAction: isMobileSheet ? 'pan-x' : undefined }}
          className="flex items-start justify-between gap-3 px-5 pt-2 sm:pt-4 pb-3 border-b border-hairline-subtle shrink-0"
        >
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
      </m.div>
    </ModalBackdropFrame>
  ) : null;

  return createPortal(
    IS_TEST_ENV ? modalContent : <AnimatePresence>{modalContent}</AnimatePresence>,
    document.body
  );
}
