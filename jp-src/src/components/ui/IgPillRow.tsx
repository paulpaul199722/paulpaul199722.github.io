import { useEffect, useMemo, useState } from 'react';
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

function isHkTwRegion(region?: IgLink['region']): region is 'HK' | 'TW' {
  return region === 'HK' || region === 'TW';
}

function getLinkPriority(link: IgLink): number {
  const hkTw = isHkTwRegion(link.region);
  if (link.type === 'reel' && hkTw) return 0;
  if (link.type === 'reel') return 1;
  if (hkTw) return 2;
  return 3;
}

function ReelPlayIcon() {
  return (
    <svg
      width="8"
      height="8"
      viewBox="0 0 8 8"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M1.75 1.1L6.95 4L1.75 6.9V1.1Z" />
    </svg>
  );
}

export function IgPillRow({
  links,
  maxInitial = 3,
  className = '',
}: IgPillRowProps) {
  const { state, markLinkWatched } = useTripStore();
  const [expanded, setExpanded] = useState(false);

  const sortedLinks = useMemo(() => {
    if (!links || links.length === 0) return [];
    return [...links].sort((a, b) => getLinkPriority(a) - getLinkPriority(b));
  }, [links]);

  const linksSignature = sortedLinks
    .map((link) => link.id || link.url)
    .join('|');

  useEffect(() => {
    setExpanded(false);
  }, [linksSignature]);

  if (sortedLinks.length === 0) {
    return null;
  }

  const initialLimit = Math.max(1, maxInitial);
  const hasMore = sortedLinks.length > initialLimit;
  const visibleLinks =
    expanded || !hasMore ? sortedLinks : sortedLinks.slice(0, initialLimit);
  const remainingCount = sortedLinks.length - visibleLinks.length;

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 ${className}`.trim()}
      data-ig-pill-row=""
    >
      {visibleLinks.map((link) => {
        const watched = Boolean(state.watchedLinks[link.url]);
        const handleLabel = formatHandle(link.handle);
        const isReel = link.type === 'reel';
        const regionMicroTag =
          link.region === 'HK' ? '港' : link.region === 'TW' ? '台' : null;
        const regionAriaLabel =
          link.region === 'HK' ? '香港 ' : link.region === 'TW' ? '台灣 ' : '';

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
            data-ig-type={link.type}
            data-ig-region={link.region ?? ''}
            data-watched={watched ? 'true' : 'false'}
            aria-label={`${regionAriaLabel}${isReel ? '影片 ' : ''}${link.shortTag}${handleLabel ? ` ${handleLabel}` : ''}${watched ? '（已看）' : ''}`}
            className={`inline-flex min-h-[32px] max-w-full items-center gap-1.5 rounded-full border border-[var(--w-line)] bg-[var(--w-paper)] px-2.5 py-1 text-xs text-[var(--w-ink)] no-underline touch-manipulation select-none transition-[opacity,transform,border-color] duration-150 motion-reduce:transition-none motion-reduce:transform-none active:scale-[0.98] active:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] ${
              watched
                ? 'opacity-[0.58] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-[0.84]'
                : 'opacity-100 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-accent)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85'
            }`}
          >
            {isReel && (
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-center justify-center text-[var(--w-accent)]"
              >
                <ReelPlayIcon />
              </span>
            )}
            <span className="shrink-0 leading-none text-[var(--w-ink)]">
              {link.shortTag}
            </span>
            {regionMicroTag && (
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-center justify-center rounded bg-[var(--w-accent-soft)] px-1 py-[1px] text-[10px] font-medium leading-none text-[var(--w-accent)]"
              >
                {regionMicroTag}
              </span>
            )}
            {handleLabel && (
              <span className="min-w-0 truncate font-mono text-[11px] leading-none text-[var(--w-faint)]">
                {handleLabel}
              </span>
            )}
            <span
              aria-hidden="true"
              className="shrink-0 leading-none text-[var(--w-accent)]"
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
          className="inline-flex min-h-[36px] min-w-[44px] items-center justify-center rounded-full px-2 py-1 font-mono text-xs tabular-nums text-[var(--w-sub)] cursor-pointer touch-manipulation select-none transition-[opacity,transform] duration-150 motion-reduce:transition-none motion-reduce:transform-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75 active:scale-[0.96] active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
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
          className="inline-flex min-h-[36px] min-w-[44px] items-center justify-center rounded-full px-2 py-1 text-xs text-[var(--w-faint)] cursor-pointer touch-manipulation select-none transition-[opacity,transform] duration-150 motion-reduce:transition-none motion-reduce:transform-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75 active:scale-[0.96] active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
        >
          收起
        </button>
      )}
    </div>
  );
}

export default IgPillRow;
