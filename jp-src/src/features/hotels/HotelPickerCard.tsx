import { useTripStore } from '../../context/TripStore';
import { formatPlaceName } from '../../lib/formatters';
import type { HotelPickerItem } from '../../types/trip';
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

function getCardTitles(item: HotelPickerItem): {
  primary: string;
  secondary: string | null;
} {
  const cleanZh = formatPlaceName(item.nameZh);
  const cleanJp = formatPlaceName(item.nameJp);

  if (!cleanZh && !cleanJp) {
    return { primary: item.id, secondary: null };
  }
  if (!cleanZh) {
    return { primary: cleanJp, secondary: null };
  }
  if (!cleanJp) {
    return { primary: cleanZh, secondary: null };
  }

  const normZh = normalizeTitle(cleanZh);
  const normJp = normalizeTitle(cleanJp);
  if (!normJp || normZh === normJp) {
    return { primary: cleanZh, secondary: null };
  }

  return { primary: cleanZh, secondary: cleanJp };
}

export function formatHkdRange(min: number, max: number): string {
  const safeMin = Number.isFinite(min) ? Math.round(min) : 0;
  const safeMax = Number.isFinite(max) ? Math.round(max) : safeMin;
  const low = Math.min(safeMin, safeMax);
  const high = Math.max(safeMin, safeMax);

  if (low === high) {
    return `HK$${low.toLocaleString('en-US')}`;
  }
  return `HK$${low.toLocaleString('en-US')}–$${high.toLocaleString('en-US')}`;
}

function buildCompactSpecs(item: HotelPickerItem): {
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

  if (item.region === 'zao') {
    const onsenText =
      item.privateOnsenLabel?.trim() || (item.hasPrivateOnsen ? '有私湯' : '無私湯');
    pushUnique(onsenText);
  }

  pushUnique(item.mealPlan);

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

export function HotelPickerCard({
  item,
  featured = false,
  eagerPhotos = false,
}: HotelPickerCardProps) {
  const { state, toggleStar } = useTripStore();
  const starred = Boolean(state.starredItems[item.id]);

  const { primary, secondary } = getCardTitles(item);
  const { accentTag, specs } = buildCompactSpecs(item);

  const pppnText = formatHkdRange(
    item.perPersonPerNightHkdMin,
    item.perPersonPerNightHkdMax,
  );
  const totalText = formatHkdRange(item.totalHkdMin, item.totalHkdMax);

  const infoBlock = (
    <div className="flex min-w-0 flex-1 flex-col">
      {/* Line 1: Hotel Name + Compact Heart Toggle */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 pt-0.5">
          <h3 className="font-serif text-[18px] font-semibold leading-snug tracking-[0.01em] text-[var(--w-ink)] break-words">
            {primary}
          </h3>
          {secondary && (
            <p className="mt-0.5 text-xs leading-snug text-[var(--w-faint)] break-words">
              {secondary}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleStar(item.id)}
          aria-pressed={starred}
          aria-label={`${starred ? '取消心水' : '加入心水'} ${primary}`}
          data-hotel-star={item.id}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-medium touch-manipulation select-none transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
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
      </div>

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

      {/* Line 3: Pure HKD Price Row */}
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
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
      </div>

      {/* Line 4: Minimal Dual Actions */}
      <div className="mt-auto flex items-center gap-2.5 pt-4">
        <a
          href={item.tripComUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-hotel-trip-link={item.id}
          aria-label={`於 Trip.com 查看 ${primary}`}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-full px-5 text-[13px] font-medium tracking-[0.02em] no-underline touch-manipulation select-none transition-[transform,opacity] duration-150 hover:opacity-88 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
          style={{
            backgroundColor: 'var(--w-ink)',
            color: 'var(--w-bg)',
          }}
        >
          <span>Trip.com</span>
          <span aria-hidden="true">↗</span>
        </a>

        <a
          href={item.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-hotel-official-link={item.id}
          aria-label={`開啟 ${primary} 官方網站`}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-full border border-[var(--w-line)] bg-[var(--w-paper)] px-4 text-[13px] font-medium text-[var(--w-sub)] no-underline touch-manipulation select-none transition-[transform,color,border-color] duration-150 hover:border-[var(--w-sub)] hover:text-[var(--w-ink)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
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
        className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:items-start lg:gap-8"
      >
        <HotelPhotoCarousel
          hotelId={item.id}
          hotelName={primary}
          photos={item.photos}
          eager={eagerPhotos}
        />
        <div className="flex min-w-0 flex-col lg:pt-1">{infoBlock}</div>
      </article>
    );
  }

  return (
    <article
      data-hotel-card={item.id}
      data-hotel-region={item.region}
      data-hotel-starred={starred ? 'true' : 'false'}
      className="flex h-full min-w-0 flex-col border-b border-[var(--w-line)] pb-7 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0"
    >
      <HotelPhotoCarousel
        hotelId={item.id}
        hotelName={primary}
        photos={item.photos}
        eager={eagerPhotos}
      />
      <div className="mt-3 flex flex-1 flex-col">{infoBlock}</div>
    </article>
  );
}

export default HotelPickerCard;
