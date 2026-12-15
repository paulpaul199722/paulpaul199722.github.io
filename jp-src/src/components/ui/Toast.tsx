import { AnimatePresence, motion } from 'motion/react';
import { useTripStore } from '../../context/TripStore';
import { TOAST_VARIANTS } from '../../lib/motion';

export function Toast() {
  const { toastMessage } = useTripStore();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[900] flex justify-center px-4 pb-[env(safe-area-inset-bottom,0px)]">
      <AnimatePresence mode="wait">
        {toastMessage && (
          <motion.div
            key={toastMessage}
            role="status"
            aria-live="polite"
            aria-atomic="true"
            variants={TOAST_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="max-w-[min(90vw,360px)] rounded-full border px-4 py-2 text-xs tracking-[0.02em] backdrop-blur-md"
            style={{
              backgroundColor: 'var(--w-glass)',
              borderColor: 'var(--w-line)',
              color: 'var(--w-ink)',
              boxShadow: 'var(--w-shadow)',
            }}
          >
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: 'var(--w-accent)' }}
              />
              <span className="leading-snug">{toastMessage}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Toast;
