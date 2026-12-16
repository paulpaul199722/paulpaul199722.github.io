import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HOTEL_PICKER_ITEMS } from '../../data/hotelPickerData';
import { useTripStore } from '../../context/TripStore';
import type { HotelPickerItem } from '../../types/trip';
import { HotelPickerCard, formatHkdRange } from './HotelPickerCard';

type ZaoFilterMode = 'all' | 'private_onsen' | 'near_ropeway' | 'starred';
type ZaoSortMode = 'recommended' | 'price_asc' | 'ropeway_asc';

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

function CopyIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5V3.75A1.25 1.25 0 0 0 9.25 2.5h-5.5A1.25 1.25 0 0 0 2.5 3.75v5.5A1.25 1.25 0 0 0 3.75 10.5H5.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M3.2 8.4L6.4 11.6L12.8 4.8" />
    </svg>
  );
}

function formatHotelLineName(item: HotelPickerItem): string {
  if (item.nameZh && item.nameJp && item.nameZh !== item.nameJp) {
    return `${item.nameZh}（${item.nameJp}）`;
  }
  return item.nameZh || item.nameJp;
}

function buildShortlistText(params: {
  sendaiHotel: HotelPickerItem | undefined;
  zaoList: HotelPickerItem[];
  usingFallbackTop: boolean;
  comboTotalMin: number;
  comboTotalMax: number;
  comboPppnMin: number;
  comboPppnMax: number;
}): string {
  const {
    sendaiHotel,
    zaoList,
    usingFallbackTop,
    comboTotalMin,
    comboTotalMax,
    comboPppnMin,
    comboPppnMax,
  } = params;

  const lines: string[] = [
    '【東北 2027 選宿心水清單｜2 人・5 晚】',
    '',
  ];

  if (sendaiHotel) {
    lines.push('［仙台 3 晚｜1/27–1/30｜已初選］');
    lines.push(`- ${formatHotelLineName(sendaiHotel)}`);
    lines.push(
      `  3 晚總價（2人）：${formatHkdRange(sendaiHotel.totalHkdMin, sendaiHotel.totalHkdMax)}｜每人每晚：${formatHkdRange(sendaiHotel.perPersonPerNightHkdMin, sendaiHotel.perPersonPerNightHkdMax)}`,
    );
    lines.push(`  方案：${sendaiHotel.mealPlan}（${sendaiHotel.priceNote}）`);
    lines.push(`  Trip.com：${sendaiHotel.tripComUrl}`);
    lines.push('');
  }

  if (zaoList.length > 0) {
    lines.push(
      usingFallbackTop
        ? `［山形藏王溫泉 2 晚｜1/30–2/1｜未標心水，附首 ${zaoList.length} 間參考］`
        : `［山形藏王溫泉 2 晚｜1/30–2/1｜已標心水 ${zaoList.length} 間］`,
    );
    zaoList.forEach((hotel, idx) => {
      lines.push(`${idx + 1}. ${formatHotelLineName(hotel)}`);
      lines.push(
        `   2 晚總價（2人）：${formatHkdRange(hotel.totalHkdMin, hotel.totalHkdMax)}｜每人每晚：${formatHkdRange(hotel.perPersonPerNightHkdMin, hotel.perPersonPerNightHkdMax)}`,
      );
      lines.push(
        `   ${hotel.mealPlan}｜纜車：${hotel.ropewayDistance}｜私湯：${hotel.privateOnsenLabel}`,
      );
      lines.push(`   Trip.com：${hotel.tripComUrl}`);
    });
    lines.push('');
  }

  if (comboTotalMin > 0) {
    lines.push('［5 晚組合預算試算（2 人）］');
    lines.push(
      `5 晚總價：${formatHkdRange(comboTotalMin, comboTotalMax)}｜每人每晚平均：${formatHkdRange(comboPppnMin, comboPppnMax)}`,
    );
  }

  return lines.join('\n').trim();
}

export function HotelPickerView() {
  const { state, showToast } = useTripStore();
  const [filterMode, setFilterMode] = useState<ZaoFilterMode>('all');
  const [sortMode, setSortMode] = useState<ZaoSortMode>('recommended');
  const [copiedShortlist, setCopiedShortlist] = useState(false);

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const sendaiHotel = useMemo(
    () =>
      HOTEL_PICKER_ITEMS.find((item) => item.id === 'sendai-metropolitan-east') ??
      HOTEL_PICKER_ITEMS.find((item) => item.region === 'sendai'),
    [],
  );

  const zaoHotels = useMemo(
    () =>
      HOTEL_PICKER_ITEMS.filter((item) => item.region === 'zao').sort(
        (a, b) => (a.rank ?? 99) - (b.rank ?? 99),
      ),
    [],
  );

  const starredZaoHotels = useMemo(
    () => zaoHotels.filter((item) => Boolean(state.starredItems[item.id])),
    [zaoHotels, state.starredItems],
  );

  const privateOnsenCount = useMemo(
    () => zaoHotels.filter((item) => item.hasPrivateOnsen).length,
    [zaoHotels],
  );

  const nearRopewayCount = useMemo(
    () => zaoHotels.filter((item) => item.ropewayMinutes <= 5).length,
    [zaoHotels],
  );

  const visibleZaoHotels = useMemo(() => {
    const filtered = zaoHotels.filter((item) => {
      switch (filterMode) {
        case 'private_onsen':
          return item.hasPrivateOnsen;
        case 'near_ropeway':
          return item.ropewayMinutes <= 5;
        case 'starred':
          return Boolean(state.starredItems[item.id]);
        case 'all':
        default:
          return true;
      }
    });

    const sorted = [...filtered];
    if (sortMode === 'price_asc') {
      sorted.sort(
        (a, b) =>
          a.perPersonPerNightHkdMin - b.perPersonPerNightHkdMin ||
          a.totalHkdMin - b.totalHkdMin ||
          (a.rank ?? 99) - (b.rank ?? 99),
      );
    } else if (sortMode === 'ropeway_asc') {
      sorted.sort(
        (a, b) =>
          a.ropewayMinutes - b.ropewayMinutes ||
          (a.rank ?? 99) - (b.rank ?? 99),
      );
    } else {
      sorted.sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
    }

    return sorted;
  }, [zaoHotels, filterMode, sortMode, state.starredItems]);

  const cheapestZaoHotel = useMemo(() => {
    if (zaoHotels.length === 0) return undefined;
    return zaoHotels.reduce((best, item) =>
      item.totalHkdMin < best.totalHkdMin ? item : best,
    );
  }, [zaoHotels]);

  // Live 5-night combo budget calculation (Sendai 3N + Starred Zao 2N, or cheapest Zao fallback)
  const comboSummary = useMemo(() => {
    const sendaiMin = sendaiHotel?.totalHkdMin ?? 0;
    const sendaiMax = sendaiHotel?.totalHkdMax ?? sendaiMin;
    const sendaiNights = sendaiHotel?.nights ?? 3;

    const targetZaoList =
      starredZaoHotels.length > 0
        ? starredZaoHotels
        : cheapestZaoHotel
          ? [cheapestZaoHotel]
          : [];

    if (targetZaoList.length === 0) {
      return null;
    }

    const zaoMin = Math.min(...targetZaoList.map((h) => h.totalHkdMin));
    const zaoMax = Math.max(...targetZaoList.map((h) => h.totalHkdMax));
    const totalNights = sendaiNights + (targetZaoList[0]?.nights ?? 2);
    const totalMin = sendaiMin + zaoMin;
    const totalMax = sendaiMax + zaoMax;
    const pppnMin = Math.round(totalMin / 2 / totalNights);
    const pppnMax = Math.round(totalMax / 2 / totalNights);

    const isCustomStarred = starredZaoHotels.length > 0;
    const label =
      starredZaoHotels.length === 1
        ? `仙台 3 晚 + ${starredZaoHotels[0].nameZh} 2 晚`
        : starredZaoHotels.length > 1
          ? `仙台 3 晚 + 已標 ${starredZaoHotels.length} 間心水藏王（2 晚）`
          : `參考最低組合：仙台 3 晚 + ${targetZaoList[0].nameZh} 2 晚`;

    return {
      totalNights,
      totalMin,
      totalMax,
      pppnMin,
      pppnMax,
      isCustomStarred,
      label,
      starredCount: starredZaoHotels.length,
    };
  }, [sendaiHotel, starredZaoHotels, cheapestZaoHotel]);

  const handleCopyShortlist = useCallback(async () => {
    const usingFallbackTop = starredZaoHotels.length === 0;
    const zaoList = usingFallbackTop ? zaoHotels.slice(0, 3) : starredZaoHotels;
    const text = buildShortlistText({
      sendaiHotel,
      zaoList,
      usingFallbackTop,
      comboTotalMin: comboSummary?.totalMin ?? 0,
      comboTotalMax: comboSummary?.totalMax ?? 0,
      comboPppnMin: comboSummary?.pppnMin ?? 0,
      comboPppnMax: comboSummary?.pppnMax ?? 0,
    });

    const ok = await copyTextWithFallback(text);
    if (!ok) {
      showToast('無法複製清單，請檢查瀏覽器剪貼簿權限');
      return;
    }

    setCopiedShortlist(true);
    showToast('已複製心水酒店清單');

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedShortlist(false);
      copyTimerRef.current = null;
    }, 1800);
  }, [sendaiHotel, zaoHotels, starredZaoHotels, comboSummary, showToast]);

  const filterOptions: ReadonlyArray<{
    id: ZaoFilterMode;
    label: string;
    count?: number;
  }> = [
    { id: 'all', label: `全部 ${zaoHotels.length} 間` },
    { id: 'private_onsen', label: '有情侶私湯', count: privateOnsenCount },
    { id: 'near_ropeway', label: '步 5 分內到纜車', count: nearRopewayCount },
    { id: 'starred', label: `已標心水 (${starredZaoHotels.length})` },
  ];

  const sortOptions: ReadonlyArray<{ id: ZaoSortMode; label: string }> = [
    { id: 'recommended', label: '推薦排序' },
    { id: 'price_asc', label: '每人每晚由平至貴' },
    { id: 'ropeway_asc', label: '最近纜車' },
  ];

  const isDefaultOrder = filterMode === 'all' && sortMode === 'recommended';

  return (
    <section
      aria-label="藏王・仙台 選宿一覽"
      data-hotel-picker-view=""
      className="mx-auto max-w-6xl px-4 py-6 pb-16 sm:px-6 sm:py-8 sm:pb-24 lg:px-8"
    >
      {/* Clean Editorial Page Header */}
      <header className="border-b border-[var(--w-line)] pb-5 sm:pb-6">
        <div className="font-mono text-[11px] tabular-nums tracking-[0.08em] text-[var(--w-faint)]">
          2027.01.27 – 02.01 · 2 位成人 · 共 5 晚住宿比較
        </div>
        <h1 className="mt-1.5 font-serif text-2xl font-semibold tracking-[0.03em] text-[var(--w-ink)] sm:text-[30px]">
          藏王・仙台 選宿一覽
        </h1>
        <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-[var(--w-sub)] sm:text-sm">
          1/27–30 仙台 3 晚（已初選）· 1/30–2/1 山形藏王溫泉 2 晚（10 間候選，搭纜車睇樹冰點燈）
        </p>
      </header>

      {/* Section 1: Sendai 3 Nights (Pre-Selected) */}
      {sendaiHotel && (
        <section aria-labelledby="section-sendai-heading" className="mt-7 sm:mt-9">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--w-line)] pb-2.5">
            <div className="flex items-baseline gap-2.5">
              <span
                className="font-mono text-xs font-semibold tabular-nums"
                style={{ color: 'var(--w-accent)' }}
              >
                01
              </span>
              <h2
                id="section-sendai-heading"
                className="font-serif text-[17px] font-semibold tracking-[0.02em] text-[var(--w-ink)] sm:text-[19px]"
              >
                仙台 3 晚（1/27–1/30）已初選
              </h2>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-[var(--w-faint)]">
              2027-01-27 – 01-30 · 3 晚 2 人
            </span>
          </div>

          <HotelPickerCard item={sendaiHotel} featured eagerPhotos />
        </section>
      )}

      {/* Section 2: Yamagata Zao Onsen 2 Nights (10 Curated Candidates) */}
      <section aria-labelledby="section-zao-heading" className="mt-11 sm:mt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--w-line)] pb-2.5">
          <div className="flex items-baseline gap-2.5">
            <span
              className="font-mono text-xs font-semibold tabular-nums"
              style={{ color: 'var(--w-accent)' }}
            >
              02
            </span>
            <h2
              id="section-zao-heading"
              className="font-serif text-[17px] font-semibold tracking-[0.02em] text-[var(--w-ink)] sm:text-[19px]"
            >
              山形藏王溫泉 2 晚（1/30–2/1）10 間精選比較
            </h2>
          </div>
          <span className="font-mono text-xs tabular-nums text-[var(--w-faint)]">
            顯示 {visibleZaoHotels.length} / {zaoHotels.length} 間
          </span>
        </div>

        {/* Live 5-Night Combo Budget Bar + Copy Shortlist */}
        {comboSummary && (
          <div
            data-hotel-combo-bar=""
            className="mt-4 rounded-2xl border border-[var(--w-line)] bg-[var(--w-paper)] p-4 sm:p-5"
            style={{ boxShadow: 'var(--w-shadow-sm)' }}
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="font-mono text-[11px] font-semibold tracking-[0.05em]"
                    style={{ color: 'var(--w-accent)' }}
                  >
                    5 晚住宿組合即時預算試算
                  </span>
                  {!comboSummary.isCustomStarred && (
                    <span className="text-[11px] text-[var(--w-faint)]">
                      點選下方「加入心水」即自動按所選旅館更新
                    </span>
                  )}
                </div>
                <p className="mt-1 font-serif text-[15px] font-semibold leading-snug text-[var(--w-ink)] break-words">
                  {comboSummary.label}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <div className="flex items-baseline gap-5 sm:gap-6">
                  <div>
                    <div className="text-[11px] text-[var(--w-sub)]">
                      {comboSummary.totalNights} 晚總價（2人）
                    </div>
                    <div
                      data-combo-total=""
                      className="mt-0.5 font-mono text-[16px] font-semibold tabular-nums text-[var(--w-ink)] sm:text-[17px]"
                    >
                      {formatHkdRange(comboSummary.totalMin, comboSummary.totalMax)}
                    </div>
                  </div>

                  <div className="border-l border-[var(--w-line)] pl-4 sm:pl-5">
                    <div
                      className="text-[11px] font-medium"
                      style={{ color: 'var(--w-accent)' }}
                    >
                      5 晚每人每晚平均
                    </div>
                    <div
                      data-combo-pppn=""
                      className="mt-0.5 font-serif text-[18px] font-bold tabular-nums sm:text-[20px]"
                      style={{ color: 'var(--w-accent)' }}
                    >
                      {formatHkdRange(comboSummary.pppnMin, comboSummary.pppnMax)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyShortlist}
                  data-copy-shortlist=""
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 text-[13px] font-medium touch-manipulation select-none transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                  style={
                    copiedShortlist
                      ? {
                          borderColor: 'var(--w-accent)',
                          backgroundColor: 'var(--w-accent-soft)',
                          color: 'var(--w-accent)',
                        }
                      : {
                          borderColor: 'var(--w-ink)',
                          backgroundColor: 'transparent',
                          color: 'var(--w-ink)',
                        }
                  }
                >
                  {copiedShortlist ? <CheckIcon /> : <CopyIcon />}
                  <span>{copiedShortlist ? '已複製清單' : '複製心水清單'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Single Clean Hairline Filter & Sort Bar */}
        <div
          className="mt-4 flex flex-col gap-3 border-y border-[var(--w-line)] py-3 lg:flex-row lg:items-center lg:justify-between"
          data-hotel-controls=""
        >
          {/* Filter Group */}
          <div
            role="group"
            aria-label="篩選藏王溫泉住宿"
            className="flex flex-wrap items-center gap-1.5"
          >
            {filterOptions.map((option) => {
              const isActive = filterMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFilterMode(option.id)}
                  aria-pressed={isActive}
                  data-hotel-filter={option.id}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                  style={
                    isActive
                      ? {
                          borderColor: 'var(--w-accent)',
                          backgroundColor: 'var(--w-accent-soft)',
                          color: 'var(--w-accent)',
                          fontWeight: 600,
                        }
                      : {
                          borderColor: 'var(--w-line)',
                          backgroundColor: 'var(--w-paper)',
                          color: 'var(--w-sub)',
                          fontWeight: 400,
                        }
                  }
                >
                  <span>{option.label}</span>
                  {typeof option.count === 'number' && (
                    <span
                      className="font-mono text-[11px] tabular-nums"
                      style={{
                        color: isActive ? 'var(--w-accent)' : 'var(--w-faint)',
                      }}
                    >
                      {option.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sort Group */}
          <div
            role="group"
            aria-label="排序藏王溫泉住宿"
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="mr-1 font-mono text-[11px] tracking-[0.04em] text-[var(--w-faint)]">
              排序
            </span>
            {sortOptions.map((option) => {
              const isActive = sortMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSortMode(option.id)}
                  aria-pressed={isActive}
                  data-hotel-sort={option.id}
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-3 text-xs tracking-[0.02em] whitespace-nowrap touch-manipulation select-none transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                  style={
                    isActive
                      ? {
                          borderColor: 'var(--w-ink)',
                          backgroundColor: 'var(--w-ink)',
                          color: 'var(--w-bg)',
                          fontWeight: 500,
                        }
                      : {
                          borderColor: 'var(--w-line)',
                          backgroundColor: 'transparent',
                          color: 'var(--w-sub)',
                          fontWeight: 400,
                        }
                  }
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Zao Hotel Grid */}
        {visibleZaoHotels.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[var(--w-line)] bg-[var(--w-paper)] px-6 py-14 text-center">
            <p className="font-serif text-base text-[var(--w-sub)]">
              {filterMode === 'starred'
                ? '尚未標記任何藏王心水旅館'
                : '目前篩選條件下沒有相符的旅館'}
            </p>
            <p className="mt-1.5 text-xs text-[var(--w-faint)]">
              可先瀏覽全部候選旅館，並點擊「加入心水」建立個人比較清單。
            </p>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-[var(--w-ink)] px-5 text-xs font-medium text-[var(--w-ink)] touch-manipulation select-none transition-[transform,opacity] duration-150 hover:opacity-75 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            >
              查看全部 {zaoHotels.length} 間
            </button>
          </div>
        ) : (
          <div
            data-hotel-zao-grid=""
            className="mt-6 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-6"
          >
            {visibleZaoHotels.map((hotel, idx) => (
              <HotelPickerCard
                key={hotel.id}
                item={hotel}
                eagerPhotos={isDefaultOrder && idx === 0}
              />
            ))}
          </div>
        )}
      </section>

      {/* Editorial Geography & FX Disclaimer Footer */}
      <footer className="mt-12 border-t border-[var(--w-line)] pt-5 text-xs leading-relaxed text-[var(--w-sub)]">
        <p>
          地理備註：全部 10 間候選住宿皆位於「山形藏王溫泉（山形縣山形市藏王溫泉・藏王纜車樹冰點燈側）」，並非宮城縣遠刈田溫泉側。
        </p>
        <p className="mt-1 tabular-nums text-[var(--w-faint)]">
          價格備註：港幣價錢按 100 JPY = HK$4.90 換算供快速比較，實際空房、餐食方案、入湯稅及最終結帳金額以 Trip.com 或旅館官網即時顯示為準。
        </p>
      </footer>
    </section>
  );
}

export default HotelPickerView;
