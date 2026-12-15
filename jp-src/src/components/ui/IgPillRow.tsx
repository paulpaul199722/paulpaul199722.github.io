import { useEffect, useState } from 'react';
import { useTripStore } from '../../context/TripStore';
import type { IgLink } from '../../types/trip';

export interface IgPillRowProps {
  links: IgLink[];
  maxInitial?: number;
  className?: string;
}

function formatHandle(handle: string): string {
  const trimmed = handle.trim();
  if (!trimmed) return '';
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

export function IgPillRow({
  links,
  maxInitial = 3,
  className = '',
}: IgPillRowProps) {
  const { state, markLinkWatched } = useTripStore();
  const [expanded, setExpanded] = useState(false);

  const linksSignature = links.map((link) => link.id || link.url).join('|');

  useEffect(() => {
    setExpanded(false);
  }, [linksSignature]);

  if (!links || links.length === 0) {
    return null;
  }

  const initialLimit = Math.max(1, maxInitial);
  const hasMore = links.length > initialLimit;
  const visibleLinks =
    expanded || !hasMore ? links : links.slice(0, initialLimit);
  const remainingCount = links.length - visibleLinks.length;

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 ${className}`.trim()}
      data-ig-pill-row=""
    >
      {visibleLinks.map((link) => {
        const watched = Boolean(state.watchedLinks[link.url]);
        const handleLabel = formatHandle(link.handle);

        return (
          <a
            key={link.id || link.url}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => {
              event.stopPropagation();
              markLinkWatched(link.url);
            }}
            data-ig-pill=""
            data-watched={watched ? 'true' : 'false'}
            aria-label={`${link.shortTag} ${handleLabel}${watched ? '（已看）' : ''}`}
            className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs no-underline transition-opacity duration-150 select-none active:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] ${
              watched
                ? 'opacity-[0.58] hover:opacity-[0.82]'
                : 'opacity-100 hover:opacity-75'
            }`}
            style={{
              backgroundColor: 'var(--w-paper)',
              borderColor: 'var(--w-line)',
              color: 'var(--w-ink)',
            }}
          >
            <span className="leading-none" style={{ color: 'var(--w-sub)' }}>
              {link.shortTag}
            </span>
            {handleLabel && (
              <span
                className="font-mono text-[11px] leading-none"
                style={{ color: 'var(--w-faint)' }}
              >
                {handleLabel}
              </span>
            )}
            <span
              aria-hidden="true"
              className="leading-none"
              style={{ color: 'var(--w-accent)' }}
            >
              ↗
            </span>
          </a>
        );
      })}

      {hasMore && !expanded && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            setExpanded(true);
          }}
          aria-expanded={false}
          aria-label={`展開其餘 ${remainingCount} 則連結`}
          className="inline-flex min-h-[30px] items-center rounded-full px-2 py-1 font-mono text-xs tabular-nums cursor-pointer transition-opacity duration-150 select-none hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
          style={{ color: 'var(--w-sub)' }}
        >
          +{remainingCount}
        </button>
      )}

      {hasMore && expanded && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            setExpanded(false);
          }}
          aria-expanded={true}
          aria-label="收起其餘連結"
          className="inline-flex min-h-[30px] items-center rounded-full px-2 py-1 text-xs cursor-pointer transition-opacity duration-150 select-none hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
          style={{ color: 'var(--w-faint)' }}
        >
          收起
        </button>
      )}
    </div>
  );
}

export default IgPillRow;
