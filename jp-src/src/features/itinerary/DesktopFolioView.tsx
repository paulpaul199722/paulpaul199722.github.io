import { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useTripStore } from '../../context/TripStore';
import { PLAN_MODES } from '../../data/tripDays';
import { getStopIgLinks } from '../../data/igData';
import { getPlacePhotos } from '../../data/placeMediaData';
import { buildGoogleMapsUrl, formatPlaceName } from '../../lib/formatters';
import { EASE_OUT_EXPO, SPRING_PILL } from '../../lib/motion';
import { IgPillRow } from '../../components/ui/IgPillRow';
import { PlaceMediaStrip } from '../../components/ui/PlaceMediaStrip';
import { TripMapView } from '../../components/map/TripMapView';
import type { DayId, PlanModeMeta, TripDay } from '../../types/trip';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function formatDayBadge(day: TripDay): string {
  if (day.id === 'BACKUP') {
    return `${day.dateLabel} · ${day.weekday}`;
  }
  return `DAY ${day.num} · ${day.dateLabel} (${day.weekday})`;
}

function formatPlanTabLabel(plan: PlanModeMeta): string {
  const primary = plan.label.split(' · ')[0]?.trim();
  return primary || plan.shortLabel;
}

export function DesktopFolioView() {
  const {
    state,
    planMode,
    setPlanMode,
    activeTripDays,
    selectedDayId,
    selectedStopIdx,
    selectDay,
    selectStop,
    toggleStopChecked,
  } = useTripStore();

  const day =
    activeTripDays.find((item) => item.id === selectedDayId) ??
    activeTripDays[0];
  const activePlan =
    PLAN_MODES.find((item) => item.id === planMode) ?? PLAN_MODES[0];

  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Array<HTMLLIElement | null>>([]);
  const dayBtnRefs = useRef<Partial<Record<DayId, HTMLButtonElement | null>>>(
    {}
  );
  const prevViewKeyRef = useRef<string | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const clampedStopIdx =
    day && day.stops.length > 0
      ? Math.min(Math.max(selectedStopIdx, 0), day.stops.length - 1)
      : 0;

  // Keep rowRefs bounded to the current day's stops count.
  if (day && rowRefs.current.length !== day.stops.length) {
    rowRefs.current.length = day.stops.length;
  }

  const scrollRowIntoView = useCallback((idx: number) => {
    const el = rowRefs.current[idx];
    if (!el || typeof el.scrollIntoView !== 'function') return;
    el.scrollIntoView({
      block: 'nearest',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, []);

  const scheduleRevealStop = useCallback(
    (idx: number) => {
      if (typeof window === 'undefined') return;
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }

      const rafId = window.requestAnimationFrame(() => {
        scrollRowIntoView(idx);
      });

      // Second gentle nearest-check once the 220ms Motion height expansion settles,
      // so the expanded IG pills of a bottom stop are never clipped below the fold.
      settleTimerRef.current = window.setTimeout(() => {
        scrollRowIntoView(idx);
        settleTimerRef.current = null;
      }, 240);

      return () => {
        window.cancelAnimationFrame(rafId);
      };
    },
    [scrollRowIntoView]
  );

  // Clean up any pending scroll timer on unmount.
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };
  }, []);

  // Keep the active day pill visible in the horizontal strip on external day jumps.
  useEffect(() => {
    if (!day) return;
    const btn = dayBtnRefs.current[day.id];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({
        inline: 'nearest',
        block: 'nearest',
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  }, [day?.id]);

  // Synchronize list scroll position when plan, day, or active stop changes (including map pin clicks & index jumps).
  useEffect(() => {
    if (!day) return;
    const viewKey = `${planMode}:${day.id}`;
    const isContextChange = prevViewKeyRef.current !== viewKey;
    prevViewKeyRef.current = viewKey;

    if (isContextChange && clampedStopIdx === 0) {
      if (
        listScrollRef.current &&
        typeof listScrollRef.current.scrollTo === 'function'
      ) {
        listScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }

    const cancelRaf = scheduleRevealStop(clampedStopIdx);
    return () => {
      cancelRaf?.();
    };
  }, [planMode, day?.id, clampedStopIdx, scheduleRevealStop]);

  // Real-time bidirectional sync: clicking a map pin updates state AND guarantees row visibility
  // even if the user clicked the already-active pin after manually scrolling the list away.
  const handleMapSelectStop = useCallback(
    (idx: number) => {
      selectStop(idx);
      scheduleRevealStop(idx);
    },
    [selectStop, scheduleRevealStop]
  );

  if (!day) {
    return null;
  }

  const dayBadgeLabel = formatDayBadge(day);

  return (
    <section
      aria-label="行程攤開手冊對照"
      data-desktop-folio=""
      className="flex h-full w-full overflow-hidden"
      style={{
        backgroundColor: 'var(--w-bg)',
        color: 'var(--w-ink)',
      }}
    >
      {/* Left 42% Open Folio Schedule Column */}
      <aside
        aria-label={`${day.area} 每日行程手冊`}
        className="flex h-full w-[42%] min-w-[380px] max-w-[540px] shrink-0 flex-col border-r"
        style={{
          backgroundColor: 'var(--w-paper)',
          borderColor: 'var(--w-line)',
        }}
      >
        {/* Folio Header: Washi 3-Plan Switcher + Serif Area + Mono Day Stamp + Subtitle + Clean Day Strip */}
        <header
          className="shrink-0 border-b px-6 pt-4 pb-3.5"
          style={{ borderColor: 'var(--w-line)' }}
        >
          {/* Sleek Washi 3-Plan Switcher */}
          <LayoutGroup id="desktop-folio-plans">
            <div
              role="group"
              aria-label="交通方案切換"
              data-plan-switcher=""
              className="grid grid-cols-3 rounded-full border p-0.5"
              style={{
                borderColor: 'var(--w-line)',
                backgroundColor: 'var(--w-bg)',
              }}
            >
              {PLAN_MODES.map((plan) => {
                const isCurrent = plan.id === activePlan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    aria-pressed={isCurrent}
                    data-plan-mode={plan.id}
                    onClick={() => setPlanMode(plan.id)}
                    className={[
                      'relative flex min-h-[32px] min-w-0 cursor-pointer items-center justify-center rounded-full px-2 py-1 text-xs whitespace-nowrap transition-colors duration-150 select-none touch-manipulation',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]',
                      isCurrent
                        ? 'font-semibold text-[var(--w-accent)]'
                        : 'font-normal text-[var(--w-sub)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)]',
                    ].join(' ')}
                  >
                    {isCurrent && (
                      <motion.span
                        layoutId="desktop-folio-plan-pill"
                        aria-hidden="true"
                        transition={SPRING_PILL}
                        className="pointer-events-none absolute inset-0 rounded-full border"
                        style={{
                          backgroundColor: 'var(--w-accent-soft)',
                          borderColor: 'var(--w-accent)',
                        }}
                      />
                    )}
                    <span className="relative z-10">
                      {formatPlanTabLabel(plan)}
                    </span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <div
            data-plan-summary=""
            className="mt-2.5 mb-3 border-b pb-3"
            style={{ borderColor: 'var(--w-line)' }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <span
                className="font-mono text-[11px] font-semibold tracking-[0.02em] tabular-nums"
                style={{ color: 'var(--w-accent)' }}
              >
                {activePlan.costHkd}
              </span>
              <span
                className="text-[11px]"
                style={{ color: 'var(--w-sub)' }}
              >
                {activePlan.riskLabel}
              </span>
            </div>
            <p
              className="mt-0.5 text-[11.5px] leading-relaxed"
              style={{ color: 'var(--w-sub)' }}
            >
              {activePlan.summary}
            </p>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <h1
              className="font-serif text-[20px] font-semibold leading-snug tracking-[0.01em]"
              style={{ color: 'var(--w-ink)' }}
            >
              {day.area}
            </h1>
            <span
              className="shrink-0 font-mono text-xs font-medium tracking-[0.04em] tabular-nums"
              style={{ color: 'var(--w-accent)' }}
            >
              {dayBadgeLabel}
            </span>
          </div>

          {day.subtitle && (
            <p
              className="mt-1 text-xs leading-relaxed"
              style={{ color: 'var(--w-sub)' }}
            >
              {day.subtitle}
            </p>
          )}

          <LayoutGroup id="desktop-folio-days">
            <div
              role="tablist"
              aria-label="行程日期切換"
              className="no-scrollbar mt-3 flex items-center gap-0.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {activeTripDays.map((item) => {
                const isCurrent = item.id === day.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      dayBtnRefs.current[item.id] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-controls="desktop-folio-schedule"
                    data-day-id={item.id}
                    onClick={() => selectDay(item.id)}
                    className={[
                      'relative shrink-0 cursor-pointer rounded-full px-2.5 py-1.5 font-mono text-xs tabular-nums transition-colors duration-150 select-none',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]',
                      isCurrent
                        ? 'font-semibold text-[var(--w-paper)]'
                        : 'font-normal text-[var(--w-sub)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)]',
                    ].join(' ')}
                  >
                    {isCurrent && (
                      <motion.span
                        layoutId="desktop-folio-day-pill"
                        aria-hidden="true"
                        transition={SPRING_PILL}
                        className="pointer-events-none absolute inset-0 rounded-full"
                        style={{ backgroundColor: 'var(--w-ink)' }}
                      />
                    )}
                    <span className="relative z-10">{item.dateLabel}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </header>

        {/* Scrollable Hairline-Divided Vertical Schedule List */}
        <div
          ref={listScrollRef}
          id="desktop-folio-schedule"
          role="tabpanel"
          aria-label={`${day.area} 行程清單`}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 pt-1 pb-10"
        >
          <ol
            className="divide-y divide-[var(--w-line)]"
            style={{ borderColor: 'var(--w-line)' }}
          >
            {day.stops.map((stop, idx) => {
              const isActive = idx === clampedStopIdx;
              const isChecked = Boolean(state.checkedStops[stop.id]);
              const displayName = formatPlaceName(stop.name, stop.jpName);
              const seqLabel = String(idx + 1).padStart(2, '0');
              const igLinks = isActive ? getStopIgLinks(stop) : [];
              const placePhotos = isActive ? getPlacePhotos(stop.placeId) : [];
              const mapsUrl = isActive
                ? buildGoogleMapsUrl(stop.jpName || stop.name, stop.lat, stop.lon)
                : '';

              return (
                <li
                  key={stop.id}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  data-stop-id={stop.id}
                  data-stop-idx={idx}
                  data-active={isActive ? 'true' : 'false'}
                  className="py-3.5"
                  style={{ borderColor: 'var(--w-line)' }}
                >
                  <button
                    type="button"
                    onClick={() => selectStop(idx)}
                    aria-expanded={isActive}
                    aria-controls={`folio-stop-detail-${stop.id}`}
                    className="group flex w-full cursor-pointer items-baseline gap-3.5 rounded-sm text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--w-accent)]"
                  >
                    <span
                      className={[
                        'w-11 shrink-0 font-mono text-xs tabular-nums transition-colors duration-150',
                        isActive
                          ? 'font-semibold text-[var(--w-accent)]'
                          : 'font-normal text-[var(--w-faint)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[var(--w-sub)]',
                      ].join(' ')}
                    >
                      {stop.time}
                    </span>

                    <span
                      className={[
                        'min-w-0 flex-1 break-words leading-snug transition-colors duration-150',
                        isActive
                          ? 'font-serif text-[16px] font-semibold text-[var(--w-ink)]'
                          : 'font-sans text-[14px] font-normal text-[var(--w-sub)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[var(--w-ink)]',
                      ].join(' ')}
                    >
                      {displayName}
                    </span>

                    <span className="flex shrink-0 items-center gap-2 font-mono text-xs tabular-nums">
                      {isChecked && (
                        <span
                          aria-label="已到"
                          title="已到"
                          style={{ color: 'var(--w-accent)' }}
                        >
                          ✓
                        </span>
                      )}
                      <span
                        className="text-[11px]"
                        style={{ color: 'var(--w-faint)' }}
                      >
                        {seqLabel}
                      </span>
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        id={`folio-stop-detail-${stop.id}`}
                        key={`detail-${stop.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: { duration: 0.22, ease: EASE_OUT_EXPO },
                          opacity: { duration: 0.18, ease: EASE_OUT_EXPO },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-2.5 pl-[calc(2.75rem+0.875rem)] pt-2.5 pb-0.5">
                          {stop.cue && (
                            <p
                              className="text-[13px] leading-relaxed"
                              style={{ color: 'var(--w-sub)' }}
                            >
                              {stop.cue}
                            </p>
                          )}

                          {stop.driveNote && (
                            <p
                              data-drive-note=""
                              className="flex items-baseline gap-2 rounded-r-md border-l-2 py-1.5 pr-2.5 pl-2.5 text-xs leading-relaxed"
                              style={{
                                borderColor: 'var(--w-accent)',
                                backgroundColor: 'var(--w-accent-soft)',
                                color: 'var(--w-ink)',
                              }}
                            >
                              <span
                                className="shrink-0 font-mono text-[10px] font-semibold tracking-[0.04em]"
                                style={{ color: 'var(--w-accent)' }}
                              >
                                自駕
                              </span>
                              <span className="min-w-0">{stop.driveNote}</span>
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center border-b pb-0.5 font-medium no-underline transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
                              style={{
                                color: 'var(--w-ink)',
                                borderColor: 'var(--w-ink)',
                              }}
                            >
                              導航 ↗
                            </a>

                            <button
                              type="button"
                              onClick={() => toggleStopChecked(stop.id)}
                              aria-pressed={isChecked}
                              className={[
                                'inline-flex cursor-pointer items-center pb-0.5 transition-[transform,color,opacity] duration-150 active:scale-[0.97]',
                                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]',
                                isChecked
                                  ? 'font-medium text-[var(--w-accent)]'
                                  : 'text-[var(--w-sub)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)]',
                              ].join(' ')}
                            >
                              {isChecked ? '已到 ✓' : '打卡'}
                            </button>

                            {stop.nextLabel && (
                              <span
                                className="ml-auto font-mono text-[11px] tabular-nums"
                                style={{ color: 'var(--w-faint)' }}
                              >
                                → {stop.nextLabel}
                              </span>
                            )}
                          </div>

                          {placePhotos.length > 0 && (
                            <div className="pt-0.5">
                              <PlaceMediaStrip
                                placeName={displayName}
                                photos={placePhotos}
                                compact={true}
                              />
                            </div>
                          )}

                          {igLinks.length > 0 && (
                            <div className="pt-0.5">
                              <IgPillRow links={igLinks} maxInitial={3} />
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>

      {/* Right ~58% Full-Height Bidirectional Live Map */}
      <div
        className="relative z-0 isolate h-full min-w-0 flex-1"
        style={{ backgroundColor: 'var(--w-map)' }}
      >
        <TripMapView
          day={day}
          activeStopIdx={clampedStopIdx}
          onSelectStop={handleMapSelectStop}
          className="h-full w-full"
          controlsOffsetTop="top-4"
        />
      </div>
    </section>
  );
}

export default DesktopFolioView;
