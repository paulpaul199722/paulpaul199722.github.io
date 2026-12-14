import {
  AnimatedNumber,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  SPRING_SNAPPY,
  m,
  useReducedMotion,
} from '../../lib/motion';

export type ProgressTone = 'pine' | 'ok' | 'warn';
export type ProgressSize = 'sm' | 'md';

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  tone?: ProgressTone;
  size?: ProgressSize;
  showPercent?: boolean;
  shimmer?: boolean;
  trackClassName?: string;
  className?: string;
}

const TONE_FILL: Record<ProgressTone, string> = {
  pine: 'bg-pine-solid',
  ok: 'bg-pine-solid',
  warn: 'bg-status-warn-text',
};

const SIZE_HEIGHT: Record<ProgressSize, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
};

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = 'pine',
  size = 'sm',
  showPercent = false,
  shimmer = true,
  trackClassName = 'bg-hairline-default',
  className = '',
}: ProgressBarProps) {
  const reducedMotion = useReducedMotion();
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const ratio = clamped / safeMax;
  const percent = Math.round(ratio * 100);
  const showShimmer = shimmer && ratio > 0;

  return (
    <div className={['w-full', className].filter(Boolean).join(' ')}>
      {(label || showPercent) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-medium text-ink-secondary">
          {label && <span className="truncate">{label}</span>}
          {showPercent && (
            <AnimatedNumber
              value={percent}
              format={(n) => `${n}%`}
              className="font-ipa tabular-nums-data shrink-0"
            />
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label ?? '進度'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className={[
          'w-full overflow-hidden rounded-full',
          trackClassName || 'bg-hairline-default',
          SIZE_HEIGHT[size],
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <m.div
          initial={false}
          animate={{ scaleX: ratio }}
          transition={
            reducedMotion
              ? { duration: 0.12, ease: EASE_OUT_EXPO }
              : SPRING_SNAPPY
          }
          style={IS_TEST_ENV ? { transform: `scaleX(${ratio})` } : undefined}
          className={[
            'relative h-full w-full origin-left overflow-hidden rounded-full',
            'motion-reduce:transition-none',
            TONE_FILL[tone],
          ].join(' ')}
        >
          {showShimmer && (
            <span
              aria-hidden="true"
              data-progress-shimmer="true"
              className="ui-progress-shimmer pointer-events-none absolute inset-0 rounded-full motion-reduce:animate-none"
            />
          )}
        </m.div>
      </div>
    </div>
  );
}
