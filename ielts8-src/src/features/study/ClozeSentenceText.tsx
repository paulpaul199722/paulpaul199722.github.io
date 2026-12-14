import {
  IS_TEST_ENV,
  SPRING_DELIGHT,
  SPRING_SNAPPY,
  TRANSITION_REDUCED,
  m,
  useReducedMotion,
} from '../../lib/motion';

export type ClozeBlankState = 'empty' | 'filled' | 'correct' | 'warn' | 'wrong';

export interface ClozeSentenceTextProps {
  sentence: string;
  filledWord?: string;
  state?: ClozeBlankState;
  className?: string;
}

const BLANK_TOKEN = '______';

const BLANK_STATE_EXTRA: Record<ClozeBlankState, string> = {
  empty: 'bg-paper-recessed/75 text-ink-muted',
  filled: 'font-medium',
  correct: 'font-semibold',
  warn: 'font-semibold',
  wrong: 'font-semibold',
};

export function ClozeSentenceText({
  sentence,
  filledWord,
  state = 'empty',
  className = '',
}: ClozeSentenceTextProps) {
  const reducedMotion = useReducedMotion();
  const index = sentence.indexOf(BLANK_TOKEN);

  if (index === -1) {
    return (
      <p
        lang="en"
        className={['type-sentence', className].filter(Boolean).join(' ')}
      >
        {sentence}
      </p>
    );
  }

  const before = sentence.slice(0, index);
  const after = sentence.slice(index + BLANK_TOKEN.length);
  const trimmedFill = filledWord?.trim();
  const displayText = trimmedFill ? trimmedFill : '\u00A0';
  const resolvedState: ClozeBlankState =
    state !== 'empty' ? state : trimmedFill ? 'filled' : 'empty';
  const isRevealed =
    resolvedState === 'correct' ||
    resolvedState === 'warn' ||
    resolvedState === 'wrong';

  return (
    <p
      lang="en"
      className={['type-sentence', className].filter(Boolean).join(' ')}
    >
      <span>{before}</span>
      <span
        className={[
          'cloze-blank max-w-full break-words [min-width:min(100%,6.5rem)] motion-reduce:transition-none',
          BLANK_STATE_EXTRA[resolvedState],
          resolvedState === 'wrong' ? 'ui-wrong-shake motion-reduce:animate-none' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        data-state={resolvedState}
        aria-label={trimmedFill ? `已填：${trimmedFill}` : '待填空格'}
      >
        {isRevealed ? (
          <m.span
            key={`cloze-reveal-${resolvedState}-${displayText}`}
            initial={
              IS_TEST_ENV
                ? false
                : reducedMotion
                  ? { opacity: 0.72 }
                  : { opacity: 0.65, scale: 0.96 }
            }
            animate={{ opacity: 1, scale: 1 }}
            transition={
              reducedMotion
                ? TRANSITION_REDUCED
                : resolvedState === 'correct'
                  ? SPRING_DELIGHT
                  : SPRING_SNAPPY
            }
            className="inline-block max-w-full"
          >
            {displayText}
          </m.span>
        ) : (
          displayText
        )}
      </span>
      <span>{after}</span>
    </p>
  );
}
