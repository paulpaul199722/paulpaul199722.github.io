import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  animate,
  motion,
  useMotionValue,
} from 'motion/react';
import { useTripStore } from '../../context/TripStore';
import { PLAN_MODES } from '../../data/tripDays';
import { getStopIgLinks } from '../../data/igData';
import { getPlacePhotos } from '../../data/placeMediaData';
import { buildGoogleMapsUrl, formatPlaceName } from '../../lib/formatters';
import { TripMapView } from '../../components/map/TripMapView';
import { IgPillRow } from '../../components/ui/IgPillRow';
import { PlaceMediaStrip } from '../../components/ui/PlaceMediaStrip';
import { EASE_OUT_EXPO, SPRING_PILL } from '../../lib/motion';
import type { PlanModeMeta } from '../../types/trip';

const SWIPE_THRESHOLD_PX = 44;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatPlanTabLabel(plan: PlanModeMeta): string {
  const primary = plan.label.split(' · ')[0]?.trim();
  return primary || plan.shortLabel;
}

export function MobileMapFirstView() {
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

  const [listOpen, setListOpen] = useState(false);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);

  const dayStripRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const isHorizontalSwipeRef = useRef(false);
  const swipeX = useMotionValue(0);

  const day =
    activeTripDays.find((d) => d.id === selectedDayId) ?? activeTripDays[0];
  const activePlan =
    PLAN_MODES.find((item) => item.id === planMode) ?? PLAN_MODES[0];
  const stopCount = day?.stops.length ?? 0;
  const safeStopIdx =
    stopCount > 0 ? Math.min(Math.max(0, selectedStopIdx), stopCount - 1) : 0;
  const activeStop = stopCount > 0 ? day.stops[safeStopIdx] : undefined;

  // Keep the active day pill smoothly visible in the floating strip
  useEffect(() => {
    const strip = dayStripRef.current;
    if (!strip) return;
    const activeBtn = strip.querySelector<HTMLButtonElement>(
      `[data-day-id="${selectedDayId}"]`
    );
    if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
      activeBtn.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [selectedDayId]);

  // Close list overlay on Escape for keyboard/tablet users
  useEffect(() => {
    if (!listOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setListOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [listOpen]);

  const stepStop = useCallback(
    (delta: 1 | -1) => {
      if (stopCount <= 1) return;
      setSlideDir(delta);
      const nextIdx = (safeStopIdx + delta + stopCount) % stopCount;
      selectStop(nextIdx);
    },
    [safeStopIdx, selectStop, stopCount]
  );

  const handleMapSelectStop = useCallback(
    (idx: number) => {
      setSlideDir(idx >= safeStopIdx ? 1 : -1);
      selectStop(idx);
      setListOpen(false);
    },
    [safeStopIdx, selectStop]
  );

  const handleListSelectStop = useCallback(
    (idx: number) => {
      setSlideDir(idx >= safeStopIdx ? 1 : -1);
      selectStop(idx);
      setListOpen(false);
    },
    [safeStopIdx, selectStop]
  );

  const handleTouchStart = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      if (
        e.touches.length !== 1 ||
        (e.target instanceof Element &&
          e.target.closest('[data-place-media-strip]'))
      ) {
        touchStartRef.current = null;
        return;
      }
      swipeX.stop();
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
      isHorizontalSwipeRef.current = false;
    },
    [swipeX]
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      if (!touchStartRef.current || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchStartRef.current.x;
      const dy = e.touches[0].clientY - touchStartRef.current.y;

      if (!isHorizontalSwipeRef.current) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          touchStartRef.current = null;
          return;
        }
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          isHorizontalSwipeRef.current = true;
        }
      }

      if (isHorizontalSwipeRef.current) {
        const clamped = Math.max(-52, Math.min(52, dx * 0.4));
        swipeX.set(clamped);
      }
    },
    [swipeX]
  );

  const resetSwipeOffset = useCallback(() => {
    animate(swipeX, 0, {
      type: 'spring',
      stiffness: 440,
      damping: 34,
    });
  }, [swipeX]);

  const handleTouchEnd = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      isHorizontalSwipeRef.current = false;
      resetSwipeOffset();

      if (!start || e.changedTouches.length === 0) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;

      if (Math.abs(dx) > SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
        if (dx < -SWIPE_THRESHOLD_PX) {
          stepStop(1);
        } else if (dx > SWIPE_THRESHOLD_PX) {
          stepStop(-1);
        }
      }
    },
    [resetSwipeOffset, stepStop]
  );

  const handleTouchCancel = useCallback(() => {
    touchStartRef.current = null;
    isHorizontalSwipeRef.current = false;
    resetSwipeOffset();
  }, [resetSwipeOffset]);

  if (!day || !activeStop) {
    return null;
  }

  const displayName = formatPlaceName(activeStop.name, activeStop.jpName);
  const mapsUrl = buildGoogleMapsUrl(
    activeStop.jpName || activeStop.name,
    activeStop.lat,
    activeStop.lon
  );
  const isChecked = Boolean(state.checkedStops[activeStop.id]);
  const igLinks = getStopIgLinks(activeStop);
  const placePhotos = getPlacePhotos(activeStop.placeId);
  const hasMediaOrIg = placePhotos.length > 0 || igLinks.length > 0;

  const dayOverlayHeading =
    day.id === 'BACKUP'
      ? `備用方案 · ${day.area}`
      : `DAY ${day.num} · ${day.dateLabel} (${day.weekday}) ${day.area}`;

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ background: 'var(--w-map)', color: 'var(--w-ink)' }}
    >
      {/* Isolated map layer so Leaflet internal panes stay strictly beneath floating UI */}
      <div className="relative z-0 isolate h-full w-full">
        <TripMapView
          day={day}
          activeStopIdx={safeStopIdx}
          onSelectStop={handleMapSelectStop}
          className="h-full w-full"
          controlsOffsetTop="146px"
        />
      </div>

      {/* Floating Frosted-Washi Top Chrome: Day Bar + Compact 3-Plan Switcher (z-[500] strictly above Leaflet z-400) */}
      <div className="pointer-events-none absolute top-2.5 left-3 right-3 z-[500] flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div
            ref={dayStripRef}
            role="tablist"
            aria-label="行程日期"
            className="pointer-events-auto flex min-w-0 max-w-[calc(100%-64px)] items-center gap-0.5 overflow-x-auto overscroll-x-contain rounded-full border px-1 py-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{
              background: 'var(--w-glass)',
              borderColor: 'var(--w-line)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              boxShadow: 'var(--w-shadow-sm)',
            }}
          >
            {activeTripDays.map((d) => {
              const active = d.id === day.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  data-day-id={d.id}
                  aria-selected={active}
                  aria-label={`${d.dateLabel} ${d.area}`}
                  onClick={() => selectDay(d.id)}
                  className="font-mono flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer select-none items-center justify-center px-0.5 text-xs transition-transform duration-100 active:scale-[0.96] touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--w-accent)]"
                >
                  <span
                    className="inline-flex h-8 items-center justify-center rounded-full px-2.5 transition-colors duration-150"
                    style={{
                      background: active ? 'var(--w-ink)' : 'transparent',
                      color: active ? 'var(--w-paper)' : 'var(--w-sub)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    {d.dateLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setListOpen((prev) => !prev)}
            aria-expanded={listOpen}
            aria-controls="mobile-day-list-overlay"
            aria-label={listOpen ? '返回地圖' : '展開全日清單'}
            className="pointer-events-auto flex h-[44px] min-h-[44px] min-w-[54px] shrink-0 cursor-pointer select-none items-center justify-center rounded-full border px-3.5 text-xs font-medium transition-transform duration-100 active:scale-[0.96] touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            style={{
              background: listOpen ? 'var(--w-ink)' : 'var(--w-glass)',
              borderColor: listOpen ? 'var(--w-ink)' : 'var(--w-line)',
              color: listOpen ? 'var(--w-paper)' : 'var(--w-ink)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              boxShadow: 'var(--w-shadow-sm)',
            }}
          >
            {listOpen ? '地圖' : '清單'}
          </button>
        </div>

        {/* Compact Frosted-Washi 3-Plan Switcher Pill Row + Concise Cost/Risk Line */}
        <div
          data-plan-switcher=""
          className="pointer-events-auto w-full overflow-hidden rounded-2xl border"
          style={{
            background: 'var(--w-glass)',
            borderColor: 'var(--w-line)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            boxShadow: 'var(--w-shadow-sm)',
          }}
        >
          <LayoutGroup id="mobile-plan-switcher">
            <div
              role="group"
              aria-label="交通方案切換"
              className="grid grid-cols-3 px-1"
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
                      'relative flex min-h-[44px] min-w-0 cursor-pointer select-none items-center justify-center px-1 text-xs whitespace-nowrap transition-colors duration-150 active:scale-[0.97] touch-manipulation',
                      'focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--w-accent)]',
                      isCurrent
                        ? 'font-semibold text-[var(--w-accent)]'
                        : 'font-normal text-[var(--w-sub)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--w-ink)]',
                    ].join(' ')}
                  >
                    {isCurrent && (
                      <motion.span
                        layoutId="mobile-plan-pill"
                        aria-hidden="true"
                        transition={SPRING_PILL}
                        className="pointer-events-none absolute inset-x-0.5 inset-y-1.5 rounded-xl border"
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
            className="flex items-center justify-between gap-2 border-t px-3 py-1"
            style={{ borderColor: 'var(--w-line)' }}
          >
            <span
              className="shrink-0 font-mono text-[11px] font-medium tabular-nums"
              style={{ color: 'var(--w-accent)' }}
            >
              {activePlan.costHkd}
            </span>
            <span
              className="min-w-0 truncate text-[11px]"
              style={{ color: 'var(--w-sub)' }}
            >
              {activePlan.riskLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Serene Full-Day Overlay (z-[520]) OR Floating Bottom Single Focus Card (z-[500]) */}
      <AnimatePresence mode="wait" initial={false}>
        {listOpen ? (
          <motion.section
            key="mobile-list-overlay"
            id="mobile-day-list-overlay"
            aria-label="全日行程清單"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="absolute inset-x-3 top-[146px] z-[520] overflow-x-hidden overflow-y-auto overscroll-contain rounded-2xl border p-3.5 sm:p-5"
            style={{
              bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
              background: 'var(--w-glass)',
              borderColor: 'var(--w-line)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              boxShadow: 'var(--w-shadow)',
            }}
          >
            <div
              className="flex items-baseline justify-between gap-3 border-b px-2 pb-3"
              style={{ borderColor: 'var(--w-line)' }}
            >
              <div className="min-w-0">
                <div
                  className="font-mono text-xs font-semibold tracking-wide"
                  style={{ color: 'var(--w-accent)' }}
                >
                  {dayOverlayHeading}
                </div>
                {day.subtitle ? (
                  <p
                    className="mt-0.5 text-xs"
                    style={{ color: 'var(--w-sub)' }}
                  >
                    {day.subtitle}
                  </p>
                ) : null}
              </div>
              <span
                className="font-mono shrink-0 text-xs"
                style={{ color: 'var(--w-faint)' }}
              >
                {pad2(stopCount)} 站
              </span>
            </div>

            <div className="pt-1">
              {day.stops.map((st, idx) => {
                const isSelected = idx === safeStopIdx;
                const stopChecked = Boolean(state.checkedStops[st.id]);
                const stopDisplayName = formatPlaceName(st.name, st.jpName);
                const isLast = idx === day.stops.length - 1;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleListSelectStop(idx)}
                    aria-current={isSelected ? 'location' : undefined}
                    className={`flex min-h-[56px] w-full cursor-pointer items-baseline gap-3.5 rounded-xl px-2.5 py-3.5 text-left transition-opacity duration-100 active:opacity-70 touch-manipulation ${
                      isLast ? '' : 'border-b'
                    }`}
                    style={{
                      borderColor: isSelected
                        ? 'transparent'
                        : 'var(--w-line)',
                      background: isSelected
                        ? 'var(--w-accent-soft)'
                        : 'transparent',
                    }}
                  >
                    <span
                      className="font-mono w-11 shrink-0 text-xs"
                      style={{
                        color: isSelected ? 'var(--w-accent)' : 'var(--w-faint)',
                        fontWeight: isSelected ? 600 : 400,
                      }}
                    >
                      {st.time}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div
                        className="font-serif text-[15px] font-semibold leading-snug"
                        style={{ color: 'var(--w-ink)' }}
                      >
                        {stopDisplayName}
                      </div>
                      <div
                        className="mt-0.5 text-xs leading-relaxed"
                        style={{ color: 'var(--w-sub)' }}
                      >
                        {st.cue}
                        {st.nextLabel ? ` · → ${st.nextLabel}` : ''}
                      </div>
                      {st.driveNote ? (
                        <div
                          className="mt-1 text-[11px] leading-snug"
                          style={{ color: 'var(--w-accent)' }}
                        >
                          自駕 · {st.driveNote}
                        </div>
                      ) : null}
                    </div>

                    <div className="font-mono flex shrink-0 items-center gap-1.5 text-xs">
                      {stopChecked ? (
                        <span
                          aria-label="已到"
                          style={{ color: 'var(--w-accent)' }}
                        >
                          ✓
                        </span>
                      ) : null}
                      <span
                        style={{
                          color: isSelected
                            ? 'var(--w-accent)'
                            : 'var(--w-faint)',
                        }}
                      >
                        {pad2(idx + 1)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.section>
        ) : (
          <motion.div
            key="mobile-focus-card-wrap"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="pointer-events-none absolute left-3 right-3 z-[500] flex justify-center"
            style={{
              bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
            }}
          >
            <motion.section
              aria-label="當前景點焦點卡"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchCancel}
              className="pointer-events-auto max-h-[min(58dvh,440px)] w-full max-w-xl overflow-x-hidden overflow-y-auto overscroll-contain rounded-2xl border px-3.5 pt-2.5 pb-3.5 sm:p-5"
              style={{
                x: swipeX,
                touchAction: 'pan-y',
                background: 'var(--w-glass)',
                borderColor: 'var(--w-line)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                boxShadow: 'var(--w-shadow)',
              }}
            >
              {/* Top Row: Vermilion mono time + crisp ← 02 / 05 → stepper (44px touch targets) */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-baseline gap-2">
                  <span
                    className="font-mono shrink-0 text-xs font-semibold tracking-wide"
                    style={{ color: 'var(--w-accent)' }}
                  >
                    {activeStop.time}
                  </span>
                  <span
                    className="truncate text-xs"
                    style={{ color: 'var(--w-faint)' }}
                  >
                    · {day.area}
                  </span>
                </div>

                <div className="font-mono flex shrink-0 items-center gap-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => stepStop(-1)}
                    disabled={stopCount <= 1}
                    aria-label="上一站"
                    className="flex h-11 w-11 cursor-pointer select-none items-center justify-center rounded-full transition-transform duration-100 active:scale-95 disabled:opacity-40 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--w-accent)]"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 items-center justify-center rounded-full border text-xs"
                      style={{
                        borderColor: 'var(--w-line)',
                        color: 'var(--w-ink)',
                        background: 'var(--w-paper)',
                      }}
                    >
                      ←
                    </span>
                  </button>
                  <span
                    className="min-w-[44px] select-none text-center tabular-nums"
                    style={{ color: 'var(--w-sub)' }}
                  >
                    {pad2(safeStopIdx + 1)} / {pad2(stopCount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepStop(1)}
                    disabled={stopCount <= 1}
                    aria-label="下一站"
                    className="flex h-11 w-11 cursor-pointer select-none items-center justify-center rounded-full transition-transform duration-100 active:scale-95 disabled:opacity-40 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--w-accent)]"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 items-center justify-center rounded-full border text-xs"
                      style={{
                        borderColor: 'var(--w-line)',
                        color: 'var(--w-ink)',
                        background: 'var(--w-paper)',
                      }}
                    >
                      →
                    </span>
                  </button>
                </div>
              </div>

              {/* Stop Content with subtle directional transition */}
              <motion.div
                key={activeStop.id}
                initial={{ opacity: 0, x: slideDir * 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="mt-1 space-y-2"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <h2
                      className="min-w-0 font-serif text-[17px] font-semibold leading-snug sm:text-lg"
                      style={{ color: 'var(--w-ink)' }}
                    >
                      {displayName}
                    </h2>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleStopChecked(activeStop.id)}
                        aria-pressed={isChecked}
                        aria-label={isChecked ? '取消已到標記' : '標記已到'}
                        className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer select-none items-center justify-center text-xs transition-transform duration-100 active:scale-95 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--w-accent)]"
                      >
                        <span
                          className="inline-flex items-center rounded-full border px-2.5 py-1"
                          style={{
                            background: isChecked
                              ? 'var(--w-accent-soft)'
                              : 'transparent',
                            borderColor: isChecked
                              ? 'var(--w-accent)'
                              : 'var(--w-line)',
                            color: isChecked
                              ? 'var(--w-accent)'
                              : 'var(--w-sub)',
                            fontWeight: isChecked ? 600 : 400,
                          }}
                        >
                          {isChecked ? '已到 ✓' : '已到'}
                        </span>
                      </button>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center text-xs font-medium no-underline transition-opacity duration-100 active:opacity-65 touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--w-accent)]"
                        style={{ color: 'var(--w-ink)' }}
                      >
                        <span
                          className="border-b pb-0.5"
                          style={{ borderColor: 'var(--w-ink)' }}
                        >
                          導航 ↗
                        </span>
                      </a>
                    </div>
                  </div>

                  <p
                    className="mt-0.5 text-xs leading-relaxed"
                    style={{ color: 'var(--w-sub)' }}
                  >
                    {activeStop.cue}
                    {activeStop.nextLabel
                      ? ` · → ${activeStop.nextLabel}`
                      : ''}
                  </p>

                  {activeStop.driveNote ? (
                    <p
                      data-drive-note=""
                      className="mt-1.5 flex items-baseline gap-1.5 rounded-r-md border-l-2 py-1 pr-2 pl-2 text-[11.5px] leading-snug"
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
                      <span className="min-w-0">{activeStop.driveNote}</span>
                    </p>
                  ) : null}
                </div>

                {hasMediaOrIg ? (
                  <div
                    className="space-y-2 border-t pt-2.5"
                    style={{ borderColor: 'var(--w-line)' }}
                  >
                    {placePhotos.length > 0 ? (
                      <div
                        onTouchStart={(event) => event.stopPropagation()}
                        onTouchMove={(event) => event.stopPropagation()}
                        onTouchEnd={(event) => event.stopPropagation()}
                        onTouchCancel={(event) => event.stopPropagation()}
                      >
                        <PlaceMediaStrip
                          placeName={displayName}
                          photos={placePhotos}
                          compact={true}
                        />
                      </div>
                    ) : null}

                    {igLinks.length > 0 ? (
                      <IgPillRow
                        key={activeStop.id}
                        links={igLinks}
                        maxInitial={3}
                      />
                    ) : null}
                  </div>
                ) : null}
              </motion.div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MobileMapFirstView;
