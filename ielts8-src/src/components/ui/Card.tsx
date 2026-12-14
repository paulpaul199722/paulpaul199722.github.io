import type { HTMLAttributes, ReactNode } from 'react';

export type CardElevation = 'flat' | 'raised' | 'recessed';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article';
  elevation?: CardElevation;
  padding?: CardPadding;
  interactive?: boolean;
  children: ReactNode;
}

const ELEVATION_CLASSES: Record<CardElevation, string> = {
  raised:
    'bg-paper-surface border border-hairline-default rounded-[var(--radius-card)] shadow-[var(--shadow-card)] dark:shadow-none',
  flat:
    'bg-paper-surface border border-hairline-subtle rounded-[var(--radius-card)]',
  recessed:
    'bg-paper-recessed border border-hairline-subtle rounded-[var(--radius-inner)]',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3.5 sm:p-4',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
};

export function Card({
  as: Tag = 'section',
  elevation = 'raised',
  padding = 'md',
  interactive = false,
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <Tag
      className={[
        ELEVATION_CLASSES[elevation],
        PADDING_CLASSES[padding],
        interactive
          ? 'ui-card-interactive transition-[background-color,border-color] duration-150 ease-[var(--ease-out)] motion-reduce:transition-none'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </Tag>
  );
}
