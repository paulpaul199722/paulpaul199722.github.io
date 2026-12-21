import { useTripStore } from '../../context/TripStore';
import { IgPillRow } from '../../components/ui/IgPillRow';
import { formatPlaceName } from '../../lib/formatters';
import type { HotelPickerItem } from '../../types/trip';
import { HotelPhotoCarousel } from './HotelPhotoCarousel';

export interface HotelPickerCardProps {
  item: HotelPickerItem;
  featured?: boolean;
  eagerPhotos?: boolean;
  halfBoardMode?: boolean;
}

function getPrimaryTitle(item: HotelPickerItem): string {
  return formatPlaceName(item.nameZh) || item.id;
}

export function formatShortCheckIn(checkIn: string): string {
  const parts = checkIn.split('-');
  if (parts.length !== 3) return checkIn;
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!Number.isFinite(month) || !Number.isFinite(day)) return checkIn;
  return `${month}/${day}`;
}

export function formatHkdRange(min: number, max: number): string {
  const safeMin = Number.isFinite(min) ? Math.round(min) : 0;
  const safeMax = Number.isFinite(max) ? Math.round(max) : safeMin;
  const low = Math.min(safeMin, safeMax);
  const high = Math.max(safeMin, safeMax);

  if (low === high) {
    return `HK$${low}`;
  }
  return `HK$${low}–$${high}`;
}

function buildCompactSpecs(
  item: HotelPickerItem,
  halfBoardMode = false,
): {
  accentTag: string | null;
  specs: string[];
} {
  const accentTag = item.badge?.trim() || null;
  const specs: string[] = [];

  const pushUnique = (raw?: string) => {
    const clean = raw?.trim();
    if (!clean) return;
    if (accentTag && clean === accentTag) return;
    if (specs.includes(clean)) return;
    specs.push(clean);
  };

  pushUnique(item.ropewayDistance);

  if (item.region === 'zao' || item.region === 'kaminoyama') {
    const onsenText =
      item.privateOnsenLabel?.trim() || (item.hasPrivateOnsen ? '有私湯' : '無私湯');
    pushUnique(onsenText);
  }

  if (item.region === 'kaminoyama') {
    if (item.halfBoardNote) {
      pushUnique(item.halfBoardNote);
    }
  } else if (halfBoardMode && item.hasHalfBoard) {
    pushUnique(item.halfBoardNote ? `一泊二食（${item.halfBoardNote}）` : '一泊二食');
  } else {
    pushUnique(item.mealPlan);
  }

  return { accentTag, specs };
}

function HeartIcon({ filled }: { filled: boolean }) {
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

function DismissIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

export function HotelPickerCard({
  item,
  featured = false,
  eagerPhotos = false,
  halfBoardMode = false,
}: HotelPickerCardProps) {
  const { state, toggleStar, toggleDismissed } = useTripStore();
  const starred = Boolean(state.starredItems[item.id]);
  const dismissed = Boolean(state.dismissedItems[item.id]);

  const primary = getPrimaryTitle(item);
  const { accentTag, specs } = buildCompactSpecs(item, halfBoardMode);
  const isKaminoyama = item.region === 'kaminoyama';
  const shortCheckIn = formatShortCheckIn(item.checkIn);
  const highlightText = item.highlights[0]?.trim() || '';
  const hasIgReels = Boolean(item.igReels && item.igReels.length > 0);

  const showHalfBoardPrice =
    item.region === 'zao' &&
    halfBoardMode &&
    Boolean(item.hasHalfBoard) &&
    typeof item.halfBoardTotalHkd === 'number';
  const displayTotalMin = showHalfBoardPrice
    ? (item.halfBoardTotalHkd as number)
    : item.totalHkdMin;
  const displayTotalMax = showHalfBoardPrice
    ? (item.halfBoardTotalHkd as number)
    : item.totalHkdMax;
  const displayPppnMin = showHalfBoardPrice
    ? Math.round((item.halfBoardTotalHkd as number) / item.guests / item.nights)
    : item.perPersonPerNightHkdMin;
  const displayPppnMax = showHalfBoardPrice
    ? displayPppnMin
    : item.perPersonPerNightHkdMax;

  const pppnText = formatHkdRange(displayPppnMin, displayPppnMax);
  const totalText = formatHkdRange(displayTotalMin, displayTotalMax);

  const infoBlock = (
    <div className="flex min-w-0 flex-1 flex-col">
      {/* Line 1: Hotel Name + Compact Heart & Dismiss Toggles */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1 pt-0.5">
          <h3
            className={`font-serif text-[18px] font-semibold leading-snug tracking-[0.01em] break-words transition-colors duration-150 motion-reduce:transition-none ${
              dismissed
                ? 'text-[var(--w-sub)] line-through decoration-[var(--w-faint)]'
                : 'text-[var(--w-ink)]'
            }`}
          >
            {primary}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleStar(item.id)}
            aria-pressed={starred}
            aria-label={`${starred ? '取消心水' : '加入心水'} ${primary}`}
            data-hotel-star={item.id}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:px-3"
            style={
              starred
                ? {
                    borderColor: 'var(--w-accent)',
                    backgroundColor: 'var(--w-accent)',
                    color: 'var(--w-accent-ink)',
                  }
                : {
                    borderColor: 'var(--w-line)',
                    backgroundColor: 'var(--w-paper)',
                    color: 'var(--w-sub)',
                  }
            }
          >
            <HeartIcon filled={starred} />
            <span>{starred ? '已選' : '心水'}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleDismissed(item.id)}
            aria-pressed={dismissed}
            aria-label={`${dismissed ? '還原' : '唔要'} ${primary}`}
            data-hotel-dismiss={item.id}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-85 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] sm:px-3"
            style={
              dismissed
                ? {
                    borderColor: 'var(--w-ink)',
                    backgroundColor: 'var(--w-ink)',
                    color: 'var(--w-bg)',
                  }
                : {
                    borderColor: 'var(--w-line)',
                    backgroundColor: 'var(--w-paper)',
                    color: 'var(--w-sub)',
                  }
            }
          >
            <DismissIcon />
            <span>{dismissed ? '已唔要' : '唔要'}</span>
          </button>
        </div>
      </div>

      {/* Kaminoyama Check-In Date & 1N Half-Board Badge Strip */}
      {isKaminoyama && (
        <div
          data-hotel-kaminoyama-badges={item.id}
          className="mt-2 flex flex-wrap items-center gap-1.5"
        >
          <span
            data-hotel-checkin-badge={item.id}
            className="inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold leading-5 tabular-nums tracking-[0.02em]"
            style={{
              backgroundColor: 'var(--w-accent-soft)',
              color: 'var(--w-accent)',
            }}
          >
            {shortCheckIn} 入住
          </span>
          <span
            data-hotel-meal-badge={item.id}
            className="inline-flex items-center rounded-full border border-[var(--w-line)] bg-[var(--w-paper)] px-2.5 py-0.5 text-[11px] font-medium leading-5 text-[var(--w-ink)]"
          >
            1 晚一泊二食
          </span>
          {item.availabilityLabel && item.availabilityLabel !== '有房' && (
            <span className="inline-flex items-center rounded-full border border-[var(--w-line)] bg-[var(--w-paper)] px-2 py-0.5 text-[11px] leading-5 text-[var(--w-sub)]">
              {item.availabilityLabel}
            </span>
          )}
        </div>
      )}

      {/* Line 2: Single Dot-Separated Spec Line */}
      {(accentTag || specs.length > 0) && (
        <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px] leading-snug text-[var(--w-sub)]">
          {accentTag && (
            <span className="font-medium" style={{ color: 'var(--w-accent)' }}>
              {accentTag}
            </span>
          )}
          {specs.map((part, idx) => (
            <span
              key={`${item.id}-spec-${idx}`}
              className="inline-flex items-center gap-1.5"
            >
              {(accentTag || idx > 0) && (
                <span aria-hidden="true" className="text-[var(--w-faint)]">
                  ·
                </span>
              )}
              <span>{part}</span>
            </span>
          ))}
        </p>
      )}

      {/* Optional Concise Highlight Line */}
      {highlightText && (
        <p
          data-hotel-highlight={item.id}
          className="mt-1.5 text-xs leading-relaxed text-[var(--w-sub)]"
        >
          {highlightText}
        </p>
      )}

      {/* Curated HK/TW IG Reels Row */}
      {hasIgReels && item.igReels && (
        <div data-hotel-ig-reels={item.id} className="mt-2.5">
          <IgPillRow links={item.igReels} maxInitial={3} />
        </div>
      )}

      {/* Line 3: Pure HKD Price Row */}
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        {isKaminoyama ? (
          <>
            <div className="flex min-w-0 items-baseline gap-1.5">
              <span
                data-hotel-total-price={item.id}
                className="font-mono text-[20px] font-bold leading-none tabular-nums tracking-tight sm:text-[21px]"
                style={{ color: 'var(--w-accent)' }}
              >
                {totalText}
              </span>
              <span className="text-xs whitespace-nowrap text-[var(--w-sub)]">
                1 晚總價
              </span>
            </div>

            <span
              data-hotel-pppn-price={item.id}
              className="font-mono text-xs tabular-nums whitespace-nowrap text-[var(--w-sub)]"
            >
              每人每晚 {pppnText}
            </span>
          </>
        ) : (
          <>
            <div className="flex min-w-0 items-baseline gap-1">
              <span
                data-hotel-pppn-price={item.id}
                className="font-mono text-[20px] font-bold leading-none tabular-nums tracking-tight sm:text-[21px]"
                style={{ color: 'var(--w-accent)' }}
              >
                {pppnText}
              </span>
              <span className="text-xs whitespace-nowrap text-[var(--w-sub)]">
                / 人 / 晚
              </span>
            </div>

            <span
              data-hotel-total-price={item.id}
              className="font-mono text-xs tabular-nums whitespace-nowrap text-[var(--w-sub)]"
            >
              {item.nights} 晚總價 {totalText}
            </span>
          </>
        )}
      </div>

      {/* Line 4: Minimal Dual Live Booking Actions */}
      <div className="mt-auto flex items-center gap-2.5 pt-4">
        <a
          href={item.primaryBooking.url}
          target="_blank"
          rel="noopener noreferrer"
          data-hotel-trip-link={item.id}
          data-hotel-primary-link={item.id}
          aria-label={`於 ${item.primaryBooking.label} 查看 ${primary}`}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-full px-5 text-[13px] font-medium tracking-[0.02em] whitespace-nowrap no-underline touch-manipulation select-none transition-[transform,opacity] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-88 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
          style={{
            backgroundColor: 'var(--w-ink)',
            color: 'var(--w-bg)',
          }}
        >
          <span>{item.primaryBooking.label}</span>
          <span aria-hidden="true">↗</span>
        </a>

        {item.secondaryBooking && (
          <a
            href={item.secondaryBooking.url}
            target="_blank"
            rel="noopener noreferrer"
            data-hotel-secondary-link={item.id}
            aria-label={`於 ${item.secondaryBooking.label} 查看 ${primary}`}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-full border border-[var(--w-line)] bg-[var(--w-paper)] px-4 text-[13px] font-medium whitespace-nowrap text-[var(--w-sub)] no-underline touch-manipulation select-none transition-[transform,color,border-color] duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--w-sub)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
          >
            <span>{item.secondaryBooking.label}</span>
            <span aria-hidden="true" style={{ color: 'var(--w-accent)' }}>
              ↗
            </span>
          </a>
        )}
      </div>
    </div>
  );

  if (featured) {
    return (
      <article
        data-hotel-card={item.id}
        data-hotel-region={item.region}
        data-hotel-starred={starred ? 'true' : 'false'}
        data-hotel-dismissed={dismissed ? 'true' : 'false'}
        className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:items-start lg:gap-8"
      >
        <div
          className={`transition-opacity duration-200 motion-reduce:transition-none ${
            dismissed ? 'opacity-50 grayscale-[35%]' : ''
          }`}
        >
          <HotelPhotoCarousel
            hotelId={item.id}
            hotelName={primary}
            photos={item.photos}
            eager={eagerPhotos}
          />
        </div>
        <div className="flex min-w-0 flex-col lg:pt-1">{infoBlock}</div>
      </article>
    );
  }

  return (
    <article
      data-hotel-card={item.id}
      data-hotel-region={item.region}
      data-hotel-starred={starred ? 'true' : 'false'}
      data-hotel-dismissed={dismissed ? 'true' : 'false'}
      className="flex h-full min-w-0 flex-col border-b border-[var(--w-line)] pb-7 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0"
    >
      <div
        className={`transition-opacity duration-200 motion-reduce:transition-none ${
          dismissed ? 'opacity-50 grayscale-[35%]' : ''
        }`}
      >
        <HotelPhotoCarousel
          hotelId={item.id}
          hotelName={primary}
          photos={item.photos}
          eager={eagerPhotos}
        />
      </div>
      <div className="mt-3 flex flex-1 flex-col">{infoBlock}</div>
    </article>
  );
}

export default HotelPickerCard;
