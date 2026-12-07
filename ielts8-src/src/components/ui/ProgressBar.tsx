export type ProgressTone = 'pine' | 'ok' | 'warn';
export type ProgressSize = 'sm' | 'md';

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  tone?: ProgressTone;
  size?: ProgressSize;
  showPercent?: boolean;
  className?: string;
}

const TONE_FILL: Record<ProgressTone, string> = {
  pine: 'bg-ink-primary',
  ok: 'bg-pine-solid',
  warn: 'bg-status-warn-text',
};

const SIZE_HEIGHT: Record<ProgressSize, string> = {
  sm: 'h-[2px]',
  md: 'h-1',
};

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = 'pine',
  size = 'sm',
  showPercent = false,
  className = '',
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const ratio = clamped / safeMax;
  const percent = Math.round(ratio * 100);

  return (
    <div className={['w-full', className].filter(Boolean).join(' ')}>
      {(label || showPercent) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-medium text-ink-secondary">
          {label && <span className="truncate">{label}</span>}
          {showPercent && <span className="font-ipa tabular-nums-data shrink-0">{percent}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label ?? '進度'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className={[
          'w-full overflow-hidden rounded-none bg-paper-recessed',
          SIZE_HEIGHT[size],
        ].join(' ')}
      >
        <div
          className={[
            'h-full w-full origin-left rounded-none',
            'transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none',
            TONE_FILL[tone],
          ].join(' ')}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  );
}
