import { useTripStore } from '../../context/TripStore';
import { formatPlaceName } from '../../lib/formatters';
import type { HotelAvailability, HotelPickerItem } from '../../types/trip';
import { HotelPhotoCarousel } from './HotelPhotoCarousel';

export interface HotelPickerCardProps {
  item: HotelPickerItem;
  featured?: boolean;
  eagerPhotos?: boolean;
}

const KANJI_EQUIV: Record<string, string> = {
  溫: '温',
  藏: '蔵',
  莊: '荘',
  國: '国',
  驛: '駅',
  站: '駅',
  館: '館',
  櫻: '桜',
  廣: '広',
  澤: '沢',
  瀧: '滝',
  寶: '宝',
  萬: '万',
  壽: '寿',
};

function normalizeTitle(raw: string): string {
  return Array.from(raw.toLowerCase())
    .map((ch) => KANJI_EQUIV[ch] ?? ch)
    .join('')
    .replace(/[\s\u3000・·/／\-—–()（）\[\]【】「」『』,，.。]+/g, '');
}

function getDeduplicatedTitles(item: HotelPickerItem): {
  primary: string;
  secondary: string | null;
} {
  const cleanJp = formatPlaceName(item.nameJp);
  const cleanZh = formatPlaceName(item.nameZh);

  if (!cleanJp && !cleanZh) {
    return { primary: item.id, secondary: null };
  }
  if (!cleanJp) {
    return { primary: cleanZh, secondary: null };
  }
  if (!cleanZh) {
    return { primary: cleanJp, secondary: null };
  }

  const normJp = normalizeTitle(cleanJp);
  const normZh = normalizeTitle(cleanZh);
  if (!normZh || normJp === normZh) {
    return { primary: cleanJp, secondary: null };
  }

  return { primary: cleanJp, secondary: cleanZh };
}

export function formatHkdRange(min: number, max: number): string {
  const safeMin = Number.isFinite(min) ? Math.round(min) : 0;
  const safeMax = Number.isFinite(max) ? Math.round(max) : safeMin;
  const low = Math.min(safeMin, safeMax);
  const high = Math.max(safeMin, safeMax);

  if (low === high) {
    return `HK$${low.toLocaleString('en-US')}`;
  }
  return `HK$${low.toLocaleString('en-US')} – $${high.toLocaleString('en-US')}`;
}

function formatRank(rank: number): string {
  return String(rank).padStart(2, '0');
}

function formatStayRange(checkIn: string, checkOut: string): string {
  const shortDate = (iso: string): string => {
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    return `${Number(parts[1])}/${Number(parts[2])}`;
  };
  return `${shortDate(checkIn)}–${shortDate(checkOut)}`;
}

function getAvailabilityBadgeStyle(availability: HotelAvailability): {
  borderColor: string;
  backgroundColor: string;
  color: string;
  dotStyle: 'solid-accent' | 'solid-ink' | 'hollow-faint' | 'solid-sub';
} {
  switch (availability) {
    case 'available':
      return {
        borderColor: 'var(--w-accent)',
        backgroundColor: 'var(--w-accent-soft)',
        color: 'var(--w-accent)',
        dotStyle: 'solid-accent',
      };
    case 'official_only':
      return {
        borderColor: 'var(--w-line)',
        backgroundColor: 'var(--w-bg)',
        color: 'var(--w-ink)',
        dotStyle: 'solid-ink',
      };
    case 'sold_out_watch':
      return {
        borderColor: 'var(--w-line)',
        backgroundColor: 'var(--w-map)',
        color: 'var(--w-sub)',
        dotStyle: 'hollow-faint',
      };
    case 'check_live':
    default:
      return {
        borderColor: 'var(--w-line)',
        backgroundColor: 'var(--w-bg)',
        color: 'var(--w-sub)',
        dotStyle: 'solid-sub',
      };
  }
}

function HeartMark({ filled }: { filled: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M8 13.7S2.2 10.1 2.2 5.7A3.2 3.2 0 0 1 8 3.85 3.2 3.2 0 0 1 13.8 5.7C13.8 10.1 8 13.7 8 13.7Z" />
    </svg>
  );
}

export function HotelPickerCard({
  item,
  featured = false,
  eagerPhotos = false,
}: HotelPickerCardProps) {
  const { state, toggleStar } = useTripStore();
  const starred = Boolean(state.starredItems[item.id]);
  const { primary, secondary } = getDeduplicatedTitles(item);
  const availStyle = getAvailabilityBadgeStyle(item.availability);
  const stayRange = formatStayRange(item.checkIn, item.checkOut);

  const isHighlightedBadge =
    item.badge === '已初選' ||
    item.badge === '首選推薦' ||
    item.rank === 1;

  const totalPriceLabel = formatHkdRange(item.totalHkdMin, item.totalHkdMax);
  const pppnPriceLabel = formatHkdRange(
    item.perPersonPerNightHkdMin,
    item.perPersonPerNightHkdMax,
  );

  const isSendai = item.region === 'sendai';
  const distanceHeading = isSendai ? '車站位置' : '纜車距離';
  const onsenHeading = isSendai ? '房型設施' : '情侶私湯';

  const detailsContent = (
    <div className="flex min-w-0 flex-1 flex-col">
      {/* Top Meta Strip: Rank + Editorial Badge + Availability */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {typeof item.rank === 'number' ? (
            <span
              className="font-mono text-xs font-semibold tabular-nums tracking-[0.04em]"
              style={{
                color: item.rank === 1 ? 'var(--w-accent)' : 'var(--w-sub)',
              }}
            >
              {formatRank(item.rank)}
            </span>
          ) : (
            <span className="font-mono text-[11px] font-medium tabular-nums tracking-[0.04em] text-[var(--w-sub)]">
              {stayRange} · {item.nights} 晚
            </span>
          )}

          {item.badge && (
            <span
              className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-tight tracking-[0.02em]"
              style={
                isHighlightedBadge
                  ? {
                      borderColor: 'var(--w-accent)',
                      backgroundColor: 'var(--w-accent-soft)',
                      color: 'var(--w-accent)',
                    }
                  : {
                      borderColor: 'var(--w-line)',
                      backgroundColor: 'var(--w-bg)',
                      color: 'var(--w-ink)',
                    }
              }
            >
              {item.badge}
            </span>
          )}
        </div>

        <span
          data-hotel-availability={item.availability}
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-tight tabular-nums"
          style={{
            borderColor: availStyle.borderColor,
            backgroundColor: availStyle.backgroundColor,
            color: availStyle.color,
          }}
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={
              availStyle.dotStyle === 'solid-accent'
                ? { backgroundColor: 'var(--w-accent)' }
                : availStyle.dotStyle === 'solid-ink'
                  ? { backgroundColor: 'var(--w-ink)' }
                  : availStyle.dotStyle === 'hollow-faint'
                    ? { border: '1px solid var(--w-faint)' }
                    : { backgroundColor: 'var(--w-faint)' }
            }
          />
          <span>{item.availabilityLabel}</span>
        </span>
      </div>

      {/* Full Deduplicated Hotel Title (Never Truncated) */}
      <div className="mt-2.5">
        <h3 className="font-serif text-[19px] font-semibold leading-snug tracking-[0.01em] text-[var(--w-ink)] break-words sm:text-[20px]">
          {primary}
        </h3>
        {secondary && (
          <p className="mt-0.5 text-[13px] font-medium leading-snug text-[var(--w-sub)] break-words">
            {secondary}
          </p>
        )}
      </div>

      {/* Star of the Card: 2-Column Hairline Price Readout Band */}
      <div className="mt-3.5 overflow-hidden rounded-xl border border-[var(--w-line)] bg-[var(--w-bg)]">
        <div className="grid grid-cols-2 divide-x divide-[var(--w-line)]">
          {/* Total N Nights for 2 Guests */}
          <div className="min-w-0 px-3 py-2.5 sm:px-3.5 sm:py-3">
            <div className="text-[11px] font-medium tracking-[0.02em] text-[var(--w-sub)]">
              {item.nights} 晚總價（{item.guests}人）
            </div>
            <div
              data-hotel-total-price={item.id}
              className="mt-1 font-mono text-[16px] font-semibold leading-tight tabular-nums tracking-tight text-[var(--w-ink)] break-words sm:text-[18px]"
            >
              {totalPriceLabel}
            </div>
          </div>

          {/* Per Person Per Night Highlight */}
          <div
            className="min-w-0 px-3 py-2.5 sm:px-3.5 sm:py-3"
            style={{ backgroundColor: 'var(--w-accent-soft)' }}
          >
            <div
              className="text-[11px] font-medium tracking-[0.02em]"
              style={{ color: 'var(--w-accent)' }}
            >
              每人每晚
            </div>
            <div
              data-hotel-pppn-price={item.id}
              className="mt-0.5 font-serif text-[19px] font-bold leading-tight tabular-nums tracking-tight break-words sm:text-[22px]"
              style={{ color: 'var(--w-accent)' }}
            >
              {pppnPriceLabel}
            </div>
          </div>
        </div>

        {/* Meal Plan & Price Provenance Sub-line */}
        <div className="border-t border-[var(--w-line)] px-3 py-2 text-xs leading-relaxed text-[var(--w-sub)] sm:px-3.5">
          <span className="font-medium text-[var(--w-ink)]">{item.mealPlan}</span>
          <span aria-hidden="true" className="mx-1.5 text-[var(--w-faint)]">
            ·
          </span>
          <span className="tabular-nums">{item.priceNote}</span>
        </div>
      </div>

      {/* Compact Key Facts Grid */}
      <dl className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-[var(--w-line)] bg-[var(--w-bg)] px-3 py-2">
          <dt className="font-mono text-[11px] tracking-[0.03em] text-[var(--w-faint)]">
            {distanceHeading}
          </dt>
          <dd className="mt-0.5 text-[13px] font-medium leading-snug text-[var(--w-ink)] break-words">
            {item.ropewayDistance}
          </dd>
        </div>

        <div className="min-w-0 rounded-xl border border-[var(--w-line)] bg-[var(--w-bg)] px-3 py-2">
          <dt className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.03em] text-[var(--w-faint)]">
            <span>{onsenHeading}</span>
            {item.hasPrivateOnsen && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: 'var(--w-accent)' }}
              />
            )}
          </dt>
          <dd className="mt-0.5 text-[13px] font-medium leading-snug text-[var(--w-ink)] break-words">
            {item.privateOnsenLabel}
          </dd>
        </div>
      </dl>

      {/* 2–3 Concise Highlights */}
      {item.highlights.length > 0 && (
        <ul className="mt-3.5 space-y-1.5">
          {item.highlights.map((point, idx) => (
            <li
              key={`${item.id}-hl-${idx}`}
              className="flex items-start gap-2 text-[13px] leading-relaxed text-[var(--w-sub)]"
            >
              <span
                aria-hidden="true"
                className="mt-[2px] shrink-0 font-mono text-xs"
                style={{ color: 'var(--w-accent)' }}
              >
                ·
              </span>
              <span className="min-w-0 break-words">{point}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Quiet Verified Japanese Address */}
      {item.addressJp ? (
        <p className="mt-2.5 pb-4 font-mono text-[11px] leading-relaxed text-[var(--w-faint)] break-words">
          {item.addressJp}
        </p>
      ) : (
        <div aria-hidden="true" className="h-4 shrink-0" />
      )}

      {/* Action Footer (44px min touch targets) */}
      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[var(--w-line)] pt-4">
        <button
          type="button"
          onClick={() => toggleStar(item.id)}
          aria-pressed={starred}
          aria-label={`${starred ? '取消心水' : '加入心水'} ${secondary ?? primary}`}
          data-hotel-star={item.id}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-[13px] font-medium touch-manipulation select-none transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
          style={
            starred
              ? {
                  borderColor: 'var(--w-accent)',
                  backgroundColor: 'var(--w-accent-soft)',
                  color: 'var(--w-accent)',
                }
              : {
                  borderColor: 'var(--w-line)',
                  backgroundColor: 'transparent',
                  color: 'var(--w-ink)',
                }
          }
        >
          <HeartMark filled={starred} />
          <span>{starred ? '已選心水' : '加入心水'}</span>
        </button>

        <a
          href={item.tripComUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-hotel-trip-link={item.id}
          aria-label={`於 Trip.com 查看 ${secondary ?? primary}（${stayRange}，2 位成人）`}
          className="inline-flex min-h-[44px] min-w-[126px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 text-[13px] font-medium tracking-[0.02em] no-underline touch-manipulation select-none transition-[transform,opacity] duration-150 hover:opacity-88 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
          style={{
            backgroundColor: 'var(--w-ink)',
            color: 'var(--w-bg)',
          }}
        >
          <span>Trip.com 睇房</span>
          <span aria-hidden="true">↗</span>
        </a>

        <a
          href={item.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-hotel-official-link={item.id}
          aria-label={`開啟 ${secondary ?? primary} 官方網站`}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[var(--w-line)] bg-transparent px-3 text-[13px] font-medium text-[var(--w-sub)] no-underline touch-manipulation select-none transition-[transform,color,border-color] duration-150 hover:border-[var(--w-sub)] hover:text-[var(--w-ink)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
        >
          <span>官網</span>
          <span aria-hidden="true" style={{ color: 'var(--w-accent)' }}>
            ↗
          </span>
        </a>
      </div>
    </div>
  );

  if (featured) {
    return (
      <article
        data-hotel-card={item.id}
        data-hotel-region={item.region}
        data-hotel-starred={starred ? 'true' : 'false'}
        className="overflow-hidden rounded-2xl border bg-[var(--w-paper)] p-4 sm:p-5 lg:p-6 transition-colors duration-150"
        style={{
          borderColor: starred ? 'var(--w-accent)' : 'var(--w-line)',
          boxShadow: 'var(--w-shadow-sm)',
        }}
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,52fr)_minmax(0,48fr)] lg:items-stretch lg:gap-7">
          <HotelPhotoCarousel
            hotelId={item.id}
            hotelName={secondary ? `${primary}（${secondary}）` : primary}
            photos={item.photos}
            eager={eagerPhotos}
          />
          {detailsContent}
        </div>
      </article>
    );
  }

  return (
    <article
      data-hotel-card={item.id}
      data-hotel-region={item.region}
      data-hotel-starred={starred ? 'true' : 'false'}
      className="flex h-full flex-col overflow-hidden rounded-2xl border bg-[var(--w-paper)] p-4 sm:p-5 transition-colors duration-150"
      style={{
        borderColor: starred ? 'var(--w-accent)' : 'var(--w-line)',
        boxShadow: 'var(--w-shadow-sm)',
      }}
    >
      <HotelPhotoCarousel
        hotelId={item.id}
        hotelName={secondary ? `${primary}（${secondary}）` : primary}
        photos={item.photos}
        eager={eagerPhotos}
      />
      <div className="mt-4 flex flex-1 flex-col">{detailsContent}</div>
    </article>
  );
}

export default HotelPickerCard;
