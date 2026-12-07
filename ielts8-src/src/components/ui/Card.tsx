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
  raised: 'bg-paper-surface rounded-[var(--radius-card)] shadow-[var(--shadow-card)]',
  flat: 'bg-paper-surface rounded-[var(--radius-card)] border border-hairline-default',
  recessed: 'bg-paper-recessed rounded-[var(--radius-inner)] border border-hairline-subtle',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3 sm:p-4',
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
          ? 'transition-colors duration-150 ease-[var(--ease-out)] motion-reduce:transition-none hover:bg-paper-hover'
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
