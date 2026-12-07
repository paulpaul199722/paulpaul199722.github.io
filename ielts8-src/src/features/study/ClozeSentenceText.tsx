export type ClozeBlankState = 'empty' | 'filled' | 'correct' | 'warn' | 'wrong';

export interface ClozeSentenceTextProps {
  sentence: string;
  filledWord?: string;
  state?: ClozeBlankState;
  className?: string;
}

const BLANK_TOKEN = '______';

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
        className={[
          'text-lg sm:text-xl leading-[1.8] text-ink-primary max-w-[68ch]',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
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
      className={[
        'text-lg sm:text-xl leading-[1.8] text-ink-primary max-w-[68ch]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span>{before}</span>
      <span
        className="cloze-blank"
        data-state={resolvedState}
        aria-label={trimmedFill ? `已填：${trimmedFill}` : '待填空格'}
      >
        {displayText}
      </span>
      <span>{after}</span>
    </p>
  );
}
