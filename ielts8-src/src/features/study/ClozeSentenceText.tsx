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
        ].join(' ')}
        data-state={resolvedState}
        aria-label={trimmedFill ? `已填：${trimmedFill}` : '待填空格'}
      >
        {displayText}
      </span>
      <span>{after}</span>
    </p>
  );
}
