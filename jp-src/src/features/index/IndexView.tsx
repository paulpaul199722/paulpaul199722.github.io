import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import {
  IG_FOODS,
  IG_PLACES,
  IG_PLACE_BY_ID,
  IG_SHARED_PICKS,
  type IgSharedPickGroup,
} from '../../data/igData';
import { STAY_HOTELS } from '../../data/hotelsData';
import { getPlacePhotos } from '../../data/placeMediaData';
import { useTripStore } from '../../context/TripStore';
import { buildGoogleMapsUrl, formatPlaceName } from '../../lib/formatters';
import { IgPillRow } from '../../components/ui/IgPillRow';
import { PlaceMediaStrip } from '../../components/ui/PlaceMediaStrip';
import type {
  DayId,
  IgFoodItem,
  IgLink,
  IgPlaceItem,
  StayHotel,
} from '../../types/trip';

type IndexTab = 'all' | 'places' | 'foods' | 'stays';

const TAB_UNDERLINE_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 36,
  mass: 0.85,
};

function formatDayTag(dayId: DayId): string {
  return dayId === 'BACKUP' ? '備用' : dayId;
}

function formatSeq(num: number): string {
  return String(num).padStart(2, '0');
}

function buildLinksHaystack(links: IgLink[]): string {
  return links
    .map((link) => {
      const cleanHandle = link.handle.trim().replace(/^@/, '');
      return `${link.shortTag} ${link.handle} @${cleanHandle}`;
    })
    .join(' ');
}

function matchesTokens(haystack: string, tokens: string[]): boolean {
  if (tokens.length === 0) return true;
  return tokens.every((token) => haystack.includes(token));
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted or non-HTTPS contexts.
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    textarea.style.fontSize = '16px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

function StarMark({ filled }: { filled: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 16 16"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M8 1.5l1.95 3.95 4.35.63-3.15 3.07.74 4.35L8 11.45 4.11 13.5l.74-4.35L1.7 6.08l4.35-.63L8 1.5z" />
    </svg>
  );
}

function SearchMark() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="7" cy="7" r="4.75" />
      <path d="M10.6 10.6L14 14" />
    </svg>
  );
}

interface SectionHeadingProps {
  title: string;
  count: number;
  total: number;
  filtered: boolean;
  unit?: string;
  isFirst?: boolean;
}

function SectionHeading({
  title,
  count,
  total,
  filtered,
  unit = '',
  isFirst = false,
}: SectionHeadingProps) {
  const suffix = unit ? ` ${unit}` : '';
  return (
    <div
      className={`flex items-baseline justify-between pb-2.5 border-b ${
        isFirst ? 'mt-5' : 'mt-10'
      }`}
      style={{ borderColor: 'var(--w-line)' }}
    >
      <h2
        className="font-serif text-[15px] font-semibold tracking-[0.04em]"
        style={{ color: 'var(--w-ink)' }}
      >
        {title}
      </h2>
      <span
        className="font-mono text-xs tabular-nums"
        style={{ color: 'var(--w-faint)' }}
      >
        {filtered ? `${count} / ${total}${suffix}` : `${count}${suffix}`}
      </span>
    </div>
  );
}

interface SharedPickRowProps {
  group: IgSharedPickGroup;
  indexNum: number;
  starred: boolean;
  onToggleStar: (id: string) => void;
}

function SharedPickRow({
  group,
  indexNum,
  starred,
  onToggleStar,
}: SharedPickRowProps) {
  return (
    <article
      data-index-shared={group.id}
      className="py-4 border-b"
      style={{ borderColor: 'var(--w-line)' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="font-mono text-[11px] tabular-nums"
              style={{ color: 'var(--w-faint)' }}
            >
              {formatSeq(indexNum)}
            </span>
            <span
              aria-hidden="true"
              className="text-[11px]"
              style={{ color: 'var(--w-line)' }}
            >
              ·
            </span>
            <span
              className="font-mono text-[11px] tabular-nums tracking-[0.03em]"
              style={{ color: 'var(--w-sub)' }}
            >
              {group.links.length} 則
            </span>
          </div>

          <h3
            className="font-serif text-[16px] sm:text-[17px] font-semibold leading-snug break-words"
            style={{ color: 'var(--w-ink)' }}
          >
            {group.title}
          </h3>

          {group.cue && (
            <p
              className="text-xs sm:text-[13px] leading-relaxed mt-1 break-words"
              style={{ color: 'var(--w-sub)' }}
            >
              {group.cue}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3.5 shrink-0 sm:pt-5">
          <button
            type="button"
            onClick={() => onToggleStar(group.id)}
            aria-pressed={starred}
            aria-label={`${starred ? '取消收藏' : '收藏'} ${group.title}`}
            className="inline-flex min-h-[34px] items-center gap-1 text-xs cursor-pointer select-none transition-opacity duration-150 hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            style={{
              color: starred ? 'var(--w-accent)' : 'var(--w-sub)',
              fontWeight: starred ? 500 : 400,
            }}
          >
            <StarMark filled={starred} />
            <span>{starred ? '已藏' : '收藏'}</span>
          </button>
        </div>
      </div>

      {group.links.length > 0 && (
        <div className="mt-2.5">
          <IgPillRow links={group.links} maxInitial={3} />
        </div>
      )}
    </article>
  );
}

interface PlaceRowProps {
  item: IgPlaceItem;
  starred: boolean;
  onToggleStar: (id: string) => void;
  onJumpMap: (dayId: DayId, placeId: string) => void;
}

function PlaceRow({
  item,
  starred,
  onToggleStar,
  onJumpMap,
}: PlaceRowProps) {
  const displayName = formatPlaceName(item.name, item.jpName);
  const photos = getPlacePhotos(item.id);
  const mapsUrl = buildGoogleMapsUrl(
    item.jpName || item.name,
    item.lat,
    item.lon,
  );
  const dayTag = formatDayTag(item.dayId);

  return (
    <article
      data-index-place={item.id}
      className="py-4 border-b"
      style={{ borderColor: 'var(--w-line)' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="font-mono text-[11px] tabular-nums"
              style={{ color: 'var(--w-faint)' }}
            >
              {formatSeq(item.indexNum)}
            </span>
            <span
              aria-hidden="true"
              className="text-[11px]"
              style={{ color: 'var(--w-line)' }}
            >
              ·
            </span>
            <span
              className="font-mono text-[11px] tabular-nums tracking-[0.03em]"
              style={{
                color:
                  item.dayId === 'BACKUP' ? 'var(--w-faint)' : 'var(--w-sub)',
              }}
            >
              {dayTag}
            </span>
          </div>

          <h3
            className="font-serif text-[16px] sm:text-[17px] font-semibold leading-snug break-words"
            style={{ color: 'var(--w-ink)' }}
          >
            {displayName}
          </h3>

          {item.note && (
            <p
              className="text-xs sm:text-[13px] leading-relaxed mt-1 break-words"
              style={{ color: 'var(--w-sub)' }}
            >
              {item.note}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3.5 shrink-0 sm:pt-5">
          <button
            type="button"
            onClick={() => onToggleStar(item.id)}
            aria-pressed={starred}
            aria-label={`${starred ? '取消收藏' : '收藏'} ${displayName}`}
            className="inline-flex min-h-[34px] items-center gap-1 text-xs cursor-pointer select-none transition-opacity duration-150 hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            style={{
              color: starred ? 'var(--w-accent)' : 'var(--w-sub)',
              fontWeight: starred ? 500 : 400,
            }}
          >
            <StarMark filled={starred} />
            <span>{starred ? '已藏' : '收藏'}</span>
          </button>

          <button
            type="button"
            onClick={() => onJumpMap(item.dayId, item.id)}
            aria-label={`在地圖檢視 ${displayName}`}
            className="inline-flex min-h-[34px] items-center text-xs cursor-pointer select-none transition-colors duration-150 text-[var(--w-sub)] hover:text-[var(--w-ink)] active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
          >
            地圖
          </button>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`開啟 Google Maps 導航至 ${displayName}`}
            className="inline-flex min-h-[34px] items-center gap-0.5 text-xs font-medium no-underline select-none transition-opacity duration-150 hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            style={{ color: 'var(--w-ink)' }}
          >
            <span
              className="pb-px border-b"
              style={{ borderColor: 'var(--w-ink)' }}
            >
              導航
            </span>
            <span aria-hidden="true" style={{ color: 'var(--w-accent)' }}>
              ↗
            </span>
          </a>
        </div>
      </div>

      {photos.length > 0 && (
        <PlaceMediaStrip
          placeName={displayName}
          photos={photos}
          compact={false}
          className="mt-2.5"
        />
      )}

      {item.links.length > 0 && (
        <div className="mt-2.5">
          <IgPillRow links={item.links} maxInitial={3} />
        </div>
      )}
    </article>
  );
}

interface FoodRowProps {
  item: IgFoodItem;
  starred: boolean;
  onToggleStar: (id: string) => void;
}

function FoodRow({ item, starred, onToggleStar }: FoodRowProps) {
  const displayName = formatPlaceName(item.name, item.jpName);
  const linkedPlace = item.placeId ? IG_PLACE_BY_ID[item.placeId] : undefined;
  const mapsUrl = buildGoogleMapsUrl(
    item.jpName || linkedPlace?.jpName || item.name,
    linkedPlace?.lat,
    linkedPlace?.lon,
  );
  const dayTag = formatDayTag(item.dayId);

  return (
    <article
      data-index-food={item.id}
      className="py-4 border-b"
      style={{ borderColor: 'var(--w-line)' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="font-mono text-[11px] tabular-nums"
              style={{ color: 'var(--w-faint)' }}
            >
              {formatSeq(item.indexNum)}
            </span>
            <span
              aria-hidden="true"
              className="text-[11px]"
              style={{ color: 'var(--w-line)' }}
            >
              ·
            </span>
            <span
              className="font-mono text-[11px] tabular-nums tracking-[0.03em]"
              style={{
                color:
                  item.dayId === 'BACKUP' ? 'var(--w-faint)' : 'var(--w-sub)',
              }}
            >
              {dayTag}
            </span>
          </div>

          <h3
            className="font-serif text-[16px] sm:text-[17px] font-semibold leading-snug break-words"
            style={{ color: 'var(--w-ink)' }}
          >
            {displayName}
          </h3>

          {item.cue && (
            <p
              className="text-xs sm:text-[13px] leading-relaxed mt-1 break-words"
              style={{ color: 'var(--w-sub)' }}
            >
              {item.cue}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3.5 shrink-0 sm:pt-5">
          <button
            type="button"
            onClick={() => onToggleStar(item.id)}
            aria-pressed={starred}
            aria-label={`${starred ? '取消收藏' : '收藏'} ${displayName}`}
            className="inline-flex min-h-[34px] items-center gap-1 text-xs cursor-pointer select-none transition-opacity duration-150 hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            style={{
              color: starred ? 'var(--w-accent)' : 'var(--w-sub)',
              fontWeight: starred ? 500 : 400,
            }}
          >
            <StarMark filled={starred} />
            <span>{starred ? '已藏' : '收藏'}</span>
          </button>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`開啟 Google Maps 導航至 ${displayName}`}
            className="inline-flex min-h-[34px] items-center gap-0.5 text-xs font-medium no-underline select-none transition-opacity duration-150 hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            style={{ color: 'var(--w-ink)' }}
          >
            <span
              className="pb-px border-b"
              style={{ borderColor: 'var(--w-ink)' }}
            >
              導航
            </span>
            <span aria-hidden="true" style={{ color: 'var(--w-accent)' }}>
              ↗
            </span>
          </a>
        </div>
      </div>

      {item.links.length > 0 && (
        <div className="mt-2.5">
          <IgPillRow links={item.links} maxInitial={3} />
        </div>
      )}
    </article>
  );
}

interface HotelRowProps {
  hotel: StayHotel;
  starred: boolean;
  copiedKey: string | null;
  onToggleStar: (id: string) => void;
  onJumpMap: (dayId: DayId, placeId: string) => void;
  onCopy: (key: string, value: string, toastText: string) => void;
}

function HotelRow({
  hotel,
  starred,
  copiedKey,
  onToggleStar,
  onJumpMap,
  onCopy,
}: HotelRowProps) {
  const [showAddressJp, setShowAddressJp] = useState(false);
  const displayName = formatPlaceName(hotel.name);
  const linkedPlace = hotel.placeId ? IG_PLACE_BY_ID[hotel.placeId] : undefined;
  const hotelLinks = linkedPlace?.links ?? [];
  const hotelPhotos = getPlacePhotos(linkedPlace?.id ?? hotel.placeId);
  const mapsUrl = buildGoogleMapsUrl(
    hotel.jpName || hotel.name,
    hotel.lat,
    hotel.lon,
  );
  const isPrimary = hotel.role === 'primary';
  const addrKey = `${hotel.id}:address`;
  const telKey = `${hotel.id}:tel`;
  const addrCopied = copiedKey === addrKey;
  const telCopied = copiedKey === telKey;

  return (
    <article
      data-index-hotel={hotel.id}
      data-hotel-role={hotel.role}
      className="py-5 border-b"
      style={{ borderColor: 'var(--w-line)' }}
    >
      <div
        className={isPrimary ? 'pl-3.5 border-l-2' : ''}
        style={isPrimary ? { borderColor: 'var(--w-accent)' } : undefined}
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1 font-mono text-[11px] tabular-nums">
              <span
                style={{
                  color: isPrimary ? 'var(--w-accent)' : 'var(--w-faint)',
                  fontWeight: isPrimary ? 600 : 400,
                }}
              >
                {isPrimary ? '主宿' : '備選'}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--w-line)' }}>
                ·
              </span>
              <span style={{ color: 'var(--w-sub)' }}>
                {hotel.nightsLabel}
              </span>
              {hotel.rateNote && (
                <>
                  <span aria-hidden="true" style={{ color: 'var(--w-line)' }}>
                    ·
                  </span>
                  <span style={{ color: 'var(--w-faint)' }}>
                    {hotel.rateNote}
                  </span>
                </>
              )}
            </div>

            <h3
              className="font-serif text-[17px] sm:text-[18px] font-semibold leading-snug break-words"
              style={{ color: 'var(--w-ink)' }}
            >
              {displayName}
            </h3>

            {hotel.cue && (
              <p
                className="text-xs sm:text-[13px] leading-relaxed mt-1.5 break-words"
                style={{ color: 'var(--w-sub)' }}
              >
                {hotel.cue}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0 sm:pt-5">
            <button
              type="button"
              onClick={() => onToggleStar(hotel.id)}
              aria-pressed={starred}
              aria-label={`${starred ? '取消收藏' : '收藏'} ${displayName}`}
              className="inline-flex min-h-[34px] items-center gap-1 text-xs cursor-pointer select-none transition-opacity duration-150 hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              style={{
                color: starred ? 'var(--w-accent)' : 'var(--w-sub)',
                fontWeight: starred ? 500 : 400,
              }}
            >
              <StarMark filled={starred} />
              <span>{starred ? '已藏' : '收藏'}</span>
            </button>

            {isPrimary && linkedPlace && (
              <button
                type="button"
                onClick={() => onJumpMap(linkedPlace.dayId, linkedPlace.id)}
                aria-label={`在地圖檢視 ${displayName}`}
                className="inline-flex min-h-[34px] items-center text-xs cursor-pointer select-none transition-colors duration-150 text-[var(--w-sub)] hover:text-[var(--w-ink)] active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              >
                地圖
              </button>
            )}

            {hotel.officialUrl && (
              <a
                href={hotel.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`於 Booking.com 查看 ${displayName}`}
                className="inline-flex min-h-[34px] items-center gap-0.5 text-xs no-underline select-none transition-colors duration-150 text-[var(--w-sub)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)] active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              >
                <span>訂房</span>
                <span aria-hidden="true" style={{ color: 'var(--w-accent)' }}>
                  ↗
                </span>
              </a>
            )}

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`開啟 Google Maps 導航至 ${displayName}`}
              className="inline-flex min-h-[34px] items-center gap-0.5 text-xs font-medium no-underline select-none transition-opacity duration-150 hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              style={{ color: 'var(--w-ink)' }}
            >
              <span
                className="pb-px border-b"
                style={{ borderColor: 'var(--w-ink)' }}
              >
                導航
              </span>
              <span aria-hidden="true" style={{ color: 'var(--w-accent)' }}>
                ↗
              </span>
            </a>
          </div>
        </div>

        <div
          className="mt-3 rounded-lg border border-[var(--w-line)] px-3.5 py-2 divide-y divide-[var(--w-line)]"
          style={{
            backgroundColor: 'var(--w-paper)',
          }}
        >
          <div className="py-1.5">
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
              <div className="min-w-0 flex items-baseline gap-2.5">
                <span
                  className="font-mono text-[11px] shrink-0 w-8"
                  style={{ color: 'var(--w-faint)' }}
                >
                  地址
                </span>
                <span
                  className="text-xs sm:text-[13px] leading-relaxed break-words"
                  style={{ color: 'var(--w-sub)' }}
                >
                  給司機或填表用日文地址
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-hotel-addr-toggle={hotel.id}
                  aria-expanded={showAddressJp}
                  aria-controls={`hotel-addr-jp-${hotel.id}`}
                  onClick={() => setShowAddressJp((prev) => !prev)}
                  className="inline-flex min-h-[30px] items-center gap-1 px-2 py-1 rounded text-xs cursor-pointer select-none transition-colors duration-150 text-[var(--w-sub)] hover:text-[var(--w-ink)] active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                >
                  <span>{showAddressJp ? '收起' : '展開'}</span>
                  <span aria-hidden="true" className="text-[10px]">
                    {showAddressJp ? '▴' : '▾'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onCopy(addrKey, hotel.addressJp, '已複製日本地址')
                  }
                  aria-label={`複製 ${displayName} 日文地址`}
                  className="inline-flex min-h-[30px] items-center px-2.5 py-1 rounded border text-xs shrink-0 cursor-pointer select-none transition-colors duration-150 hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                  style={{
                    borderColor: addrCopied ? 'var(--w-accent)' : 'var(--w-line)',
                    color: addrCopied ? 'var(--w-accent)' : 'var(--w-sub)',
                    backgroundColor: addrCopied
                      ? 'var(--w-accent-soft)'
                      : 'transparent',
                  }}
                >
                  {addrCopied ? '已複製 ✓' : '複製地址'}
                </button>
              </div>
            </div>
            {showAddressJp && (
              <p
                id={`hotel-addr-jp-${hotel.id}`}
                data-hotel-addr-jp={hotel.id}
                className="mt-1.5 pl-[2.625rem] text-xs sm:text-[13px] leading-relaxed select-all break-words"
                style={{ color: 'var(--w-ink)' }}
              >
                {hotel.addressJp}
              </p>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 py-1.5">
            <div className="min-w-0 flex items-baseline gap-2.5">
              <span
                className="font-mono text-[11px] shrink-0 w-8"
                style={{ color: 'var(--w-faint)' }}
              >
                電話
              </span>
              <span
                className="font-mono text-xs sm:text-[13px] tabular-nums select-all"
                style={{ color: 'var(--w-ink)' }}
              >
                {hotel.tel}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onCopy(telKey, hotel.tel, '已複製住宿電話')}
              aria-label={`複製 ${displayName} 電話`}
              className="inline-flex min-h-[30px] items-center px-2.5 py-1 rounded border text-xs shrink-0 cursor-pointer select-none transition-colors duration-150 hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
              style={{
                borderColor: telCopied ? 'var(--w-accent)' : 'var(--w-line)',
                color: telCopied ? 'var(--w-accent)' : 'var(--w-sub)',
                backgroundColor: telCopied
                  ? 'var(--w-accent-soft)'
                  : 'transparent',
              }}
            >
              {telCopied ? '已複製 ✓' : '複製電話'}
            </button>
          </div>
        </div>

        {hotelPhotos.length > 0 && (
          <PlaceMediaStrip
            placeName={displayName}
            photos={hotelPhotos}
            compact={false}
            className="mt-3"
          />
        )}

        {hotelLinks.length > 0 && (
          <div className="mt-3">
            <IgPillRow links={hotelLinks} maxInitial={3} />
          </div>
        )}
      </div>
    </article>
  );
}

export function IndexView() {
  const { state, toggleStar, jumpToPlace, showToast } = useTripStore();
  const [activeTab, setActiveTab] = useState<IndexTab>('all');
  const [query, setQuery] = useState('');
  const [starredOnly, setStarredOnly] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const starredTotal = useMemo(() => {
    const ids = new Set<string>();
    for (const g of IG_SHARED_PICKS) {
      if (state.starredItems[g.id]) ids.add(g.id);
    }
    for (const p of IG_PLACES) {
      if (state.starredItems[p.id]) ids.add(p.id);
    }
    for (const f of IG_FOODS) {
      if (state.starredItems[f.id]) ids.add(f.id);
    }
    for (const h of STAY_HOTELS) {
      if (state.starredItems[h.id]) ids.add(h.id);
    }
    return ids.size;
  }, [state.starredItems]);

  useEffect(() => {
    if (starredOnly && starredTotal === 0) {
      setStarredOnly(false);
    }
  }, [starredOnly, starredTotal]);

  const queryTokens = useMemo(
    () =>
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [query],
  );

  const isFiltering = queryTokens.length > 0 || starredOnly;

  const totalSharedLinks = useMemo(
    () => IG_SHARED_PICKS.reduce((sum, group) => sum + group.links.length, 0),
    [],
  );

  const sharedSearchIndex = useMemo(
    () =>
      IG_SHARED_PICKS.map((group) => {
        const headerHaystack = `${group.title} ${group.cue} 攻略 貼士 靈感`.toLowerCase();
        const fullHaystack = `${headerHaystack} ${buildLinksHaystack(group.links)}`.toLowerCase();
        return {
          group,
          headerHaystack,
          fullHaystack,
        };
      }),
    [],
  );

  const placeSearchIndex = useMemo(
    () =>
      IG_PLACES.map((item) => ({
        item,
        haystack: [
          item.name,
          item.jpName,
          formatPlaceName(item.name, item.jpName),
          item.dayId,
          formatDayTag(item.dayId),
          item.addressJp,
          item.note ?? '',
          buildLinksHaystack(item.links),
        ]
          .join(' ')
          .toLowerCase(),
      })),
    [],
  );

  const foodSearchIndex = useMemo(
    () =>
      IG_FOODS.map((item) => {
        const linked = item.placeId ? IG_PLACE_BY_ID[item.placeId] : undefined;
        return {
          item,
          haystack: [
            item.name,
            item.jpName,
            formatPlaceName(item.name, item.jpName),
            item.dayId,
            formatDayTag(item.dayId),
            item.cue ?? '',
            linked?.name ?? '',
            linked?.jpName ?? '',
            buildLinksHaystack(item.links),
          ]
            .join(' ')
            .toLowerCase(),
        };
      }),
    [],
  );

  const hotelSearchIndex = useMemo(
    () =>
      STAY_HOTELS.map((hotel) => {
        const linked = hotel.placeId ? IG_PLACE_BY_ID[hotel.placeId] : undefined;
        return {
          hotel,
          haystack: [
            hotel.name,
            hotel.jpName,
            formatPlaceName(hotel.name, hotel.jpName),
            hotel.nightsLabel,
            hotel.rateNote,
            hotel.cue,
            hotel.addressJp,
            hotel.tel,
            hotel.role === 'primary' ? '主宿 主要 預訂' : '備選 備用',
            linked ? buildLinksHaystack(linked.links) : '',
          ]
            .join(' ')
            .toLowerCase(),
        };
      }),
    [],
  );

  const filteredSharedPicks = useMemo(
    () =>
      sharedSearchIndex
        .map(({ group, headerHaystack, fullHaystack }) => {
          if (starredOnly && !state.starredItems[group.id]) return null;
          if (queryTokens.length === 0) return group;
          if (!matchesTokens(fullHaystack, queryTokens)) return null;
          if (matchesTokens(headerHaystack, queryTokens)) return group;
          const matchedLinks = group.links.filter((link) => {
            const linkHaystack = `${headerHaystack} ${buildLinksHaystack([link])}`.toLowerCase();
            return matchesTokens(linkHaystack, queryTokens);
          });
          return matchedLinks.length > 0
            ? { ...group, links: matchedLinks }
            : group;
        })
        .filter((group): group is IgSharedPickGroup => group !== null),
    [sharedSearchIndex, queryTokens, starredOnly, state.starredItems],
  );

  const filteredSharedLinkCount = useMemo(
    () =>
      filteredSharedPicks.reduce((sum, group) => sum + group.links.length, 0),
    [filteredSharedPicks],
  );

  const filteredPlaces = useMemo(
    () =>
      placeSearchIndex
        .filter(({ item, haystack }) => {
          if (starredOnly && !state.starredItems[item.id]) return false;
          return matchesTokens(haystack, queryTokens);
        })
        .map(({ item }) => item),
    [placeSearchIndex, queryTokens, starredOnly, state.starredItems],
  );

  const filteredFoods = useMemo(
    () =>
      foodSearchIndex
        .filter(({ item, haystack }) => {
          if (starredOnly && !state.starredItems[item.id]) return false;
          return matchesTokens(haystack, queryTokens);
        })
        .map(({ item }) => item),
    [foodSearchIndex, queryTokens, starredOnly, state.starredItems],
  );

  const filteredHotels = useMemo(
    () =>
      hotelSearchIndex
        .filter(({ hotel, haystack }) => {
          if (starredOnly && !state.starredItems[hotel.id]) return false;
          return matchesTokens(haystack, queryTokens);
        })
        .map(({ hotel }) => hotel),
    [hotelSearchIndex, queryTokens, starredOnly, state.starredItems],
  );

  const primaryHotels = useMemo(
    () => filteredHotels.filter((h) => h.role === 'primary'),
    [filteredHotels],
  );

  const backupHotels = useMemo(
    () => filteredHotels.filter((h) => h.role === 'backup'),
    [filteredHotels],
  );

  const totalMatchedAll =
    filteredSharedPicks.length +
    filteredPlaces.length +
    filteredFoods.length +
    filteredHotels.length;

  const tabs: ReadonlyArray<{ id: IndexTab; label: string; count: number }> = [
    { id: 'all', label: '全部', count: totalMatchedAll },
    { id: 'places', label: '地方', count: filteredPlaces.length },
    { id: 'foods', label: '食物', count: filteredFoods.length },
    { id: 'stays', label: '住宿', count: filteredHotels.length },
  ];

  const handleCopy = useCallback(
    async (key: string, value: string, toastText: string) => {
      const ok = await copyTextWithFallback(value);
      if (!ok) {
        showToast('無法複製，請長按文字手動選取');
        return;
      }
      setCopiedKey(key);
      showToast(toastText);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
        copyTimerRef.current = null;
      }, 1800);
    },
    [showToast],
  );

  const handleClearSearch = useCallback(() => {
    setQuery('');
    searchInputRef.current?.focus();
  }, []);

  const handleJumpMap = useCallback(
    (dayId: DayId, placeId: string) => {
      jumpToPlace(dayId, placeId);
    },
    [jumpToPlace],
  );

  const showSharedPicks =
    activeTab === 'all' && filteredSharedPicks.length > 0;
  const showPlaces =
    (activeTab === 'all' && filteredPlaces.length > 0) ||
    activeTab === 'places';
  const showFoods =
    (activeTab === 'all' && filteredFoods.length > 0) || activeTab === 'foods';
  const showStays =
    (activeTab === 'all' && filteredHotels.length > 0) || activeTab === 'stays';

  const activeEmpty =
    (activeTab === 'all' && totalMatchedAll === 0) ||
    (activeTab === 'places' && filteredPlaces.length === 0) ||
    (activeTab === 'foods' && filteredFoods.length === 0) ||
    (activeTab === 'stays' && filteredHotels.length === 0);

  return (
    <section
      aria-label="旅程索引"
      className="max-w-3xl mx-auto px-4 sm:px-6 py-6 pb-16 sm:pb-20"
    >
      {/* Single Hairline Bottom-Bordered Search Input */}
      <div className="flex items-center gap-2.5 border-b border-[var(--w-line)] pb-1 transition-colors duration-150 focus-within:border-[var(--w-ink)]">
        <span style={{ color: 'var(--w-faint)' }}>
          <SearchMark />
        </span>
        <input
          ref={searchInputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && query.length > 0) {
              event.preventDefault();
              setQuery('');
            }
          }}
          placeholder={`搜尋 ${IG_PLACES.length} 個地點、${IG_FOODS.length} 樣食物、攻略與 IG 帳號…`}
          aria-label="搜尋地點、食物、住宿或 IG 帳號"
          data-index-search=""
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full min-w-0 bg-transparent py-2 text-base sm:text-sm font-sans outline-none text-[var(--w-ink)] placeholder:text-[var(--w-faint)] [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="清除搜尋"
            data-index-search-clear=""
            className="inline-flex min-w-[34px] min-h-[34px] items-center justify-center rounded-full text-xs shrink-0 cursor-pointer select-none transition-colors duration-150 text-[var(--w-sub)] hover:text-[var(--w-ink)] active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
          >
            ✕
          </button>
        )}
      </div>

      {/* 4 Quiet Text Tabs with Vermilion Underline & Count Readout */}
      <LayoutGroup id="jp-index-tabs">
        <div
          role="tablist"
          aria-label="索引分類"
          className="mt-2 flex items-center gap-5 sm:gap-7 border-b overflow-x-auto no-scrollbar"
          style={{ borderColor: 'var(--w-line)' }}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`index-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls="index-tabpanel"
                data-index-tab={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex min-h-[42px] items-baseline gap-1.5 py-2.5 text-sm whitespace-nowrap shrink-0 cursor-pointer select-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--w-accent)] ${
                  isActive
                    ? 'font-medium text-[var(--w-ink)]'
                    : 'font-normal text-[var(--w-sub)] hover:text-[var(--w-ink)]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className="font-mono text-[11px] tabular-nums"
                  style={{
                    color: isActive ? 'var(--w-accent)' : 'var(--w-faint)',
                  }}
                >
                  {tab.count}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="jp-index-tab-underline"
                    transition={TAB_UNDERLINE_SPRING}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] rounded-full"
                    style={{ backgroundColor: 'var(--w-accent)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Whisper-quiet saved filter bar — appears only once user stars an item */}
      {starredTotal > 0 && (
        <div
          className="flex items-center justify-between py-2.5 border-b text-xs"
          style={{ borderColor: 'var(--w-line)' }}
        >
          <span
            className="font-mono tabular-nums"
            style={{ color: 'var(--w-faint)' }}
          >
            已收藏 {starredTotal} 項
          </span>
          <button
            type="button"
            onClick={() => setStarredOnly((prev) => !prev)}
            aria-pressed={starredOnly}
            className="inline-flex min-h-[30px] items-center gap-1 cursor-pointer select-none transition-opacity duration-150 hover:opacity-75 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            style={{
              color: starredOnly ? 'var(--w-accent)' : 'var(--w-sub)',
              fontWeight: starredOnly ? 500 : 400,
            }}
          >
            <StarMark filled={starredOnly} />
            <span>{starredOnly ? '顯示全部' : '只看已藏'}</span>
          </button>
        </div>
      )}

      {/* Results Panel */}
      <div
        id="index-tabpanel"
        role="tabpanel"
        aria-labelledby={`index-tab-${activeTab}`}
      >
        {activeEmpty ? (
          <div className="py-16 text-center space-y-3">
            <p className="font-serif text-base" style={{ color: 'var(--w-sub)' }}>
              {query.trim()
                ? `找不到與「${query.trim()}」相符的項目`
                : '目前沒有符合條件的項目'}
            </p>
            <div className="flex items-center justify-center gap-4 text-xs">
              {query.trim().length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="pb-0.5 border-b cursor-pointer select-none transition-opacity duration-150 hover:opacity-75"
                  style={{
                    color: 'var(--w-ink)',
                    borderColor: 'var(--w-ink)',
                  }}
                >
                  清除搜尋
                </button>
              )}
              {starredOnly && (
                <button
                  type="button"
                  onClick={() => setStarredOnly(false)}
                  className="pb-0.5 border-b cursor-pointer select-none transition-opacity duration-150 hover:opacity-75"
                  style={{
                    color: 'var(--w-accent)',
                    borderColor: 'var(--w-accent)',
                  }}
                >
                  顯示全部項目
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Curated Strategy, Inspiration & Tips Section */}
            {showSharedPicks && (
              <div>
                <SectionHeading
                  title="攻略與貼士"
                  count={filteredSharedLinkCount}
                  total={totalSharedLinks}
                  filtered={isFiltering}
                  unit="則"
                  isFirst
                />
                <div>
                  {filteredSharedPicks.map((group, idx) => (
                    <SharedPickRow
                      key={group.id}
                      group={group}
                      indexNum={idx + 1}
                      starred={Boolean(state.starredItems[group.id])}
                      onToggleStar={toggleStar}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Places Section */}
            {showPlaces && (
              <div>
                {activeTab === 'all' && (
                  <SectionHeading
                    title="地方"
                    count={filteredPlaces.length}
                    total={IG_PLACES.length}
                    filtered={isFiltering}
                    isFirst={!showSharedPicks}
                  />
                )}
                <div>
                  {filteredPlaces.map((item) => (
                    <PlaceRow
                      key={item.id}
                      item={item}
                      starred={Boolean(state.starredItems[item.id])}
                      onToggleStar={toggleStar}
                      onJumpMap={handleJumpMap}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Foods Section */}
            {showFoods && (
              <div>
                {activeTab === 'all' && (
                  <SectionHeading
                    title="食物"
                    count={filteredFoods.length}
                    total={IG_FOODS.length}
                    filtered={isFiltering}
                    isFirst={!showSharedPicks && !showPlaces}
                  />
                )}
                <div>
                  {filteredFoods.map((item) => (
                    <FoodRow
                      key={item.id}
                      item={item}
                      starred={Boolean(state.starredItems[item.id])}
                      onToggleStar={toggleStar}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Stays Section */}
            {showStays && (
              <div>
                {activeTab === 'all' && (
                  <SectionHeading
                    title="住宿"
                    count={filteredHotels.length}
                    total={STAY_HOTELS.length}
                    filtered={isFiltering}
                    isFirst={!showSharedPicks && !showPlaces && !showFoods}
                  />
                )}

                {primaryHotels.length > 0 && (
                  <div>
                    {primaryHotels.map((hotel) => (
                      <HotelRow
                        key={hotel.id}
                        hotel={hotel}
                        starred={Boolean(state.starredItems[hotel.id])}
                        copiedKey={copiedKey}
                        onToggleStar={toggleStar}
                        onJumpMap={handleJumpMap}
                        onCopy={handleCopy}
                      />
                    ))}
                  </div>
                )}

                {backupHotels.length > 0 && (
                  <div>
                    <div
                      className={`flex items-baseline justify-between pb-2 border-b ${
                        primaryHotels.length > 0 ? 'mt-8' : 'mt-4'
                      }`}
                      style={{ borderColor: 'var(--w-line)' }}
                    >
                      <h3
                        className="font-serif text-sm font-medium tracking-[0.04em]"
                        style={{ color: 'var(--w-sub)' }}
                      >
                        備選住宿
                      </h3>
                      <span
                        className="font-mono text-[11px] tabular-nums"
                        style={{ color: 'var(--w-faint)' }}
                      >
                        {backupHotels.length}
                      </span>
                    </div>
                    <div>
                      {backupHotels.map((hotel) => (
                        <HotelRow
                          key={hotel.id}
                          hotel={hotel}
                          starred={Boolean(state.starredItems[hotel.id])}
                          copiedKey={copiedKey}
                          onToggleStar={toggleStar}
                          onJumpMap={handleJumpMap}
                          onCopy={handleCopy}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default IndexView;
