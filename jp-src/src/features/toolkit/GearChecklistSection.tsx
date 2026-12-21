import { useMemo } from 'react';
import { useTripStore } from '../../context/TripStore';
import { GEAR_ITEMS } from '../../data/toolkitData';
import type { GearItem } from '../../types/trip';

interface GearGroupConfig {
  key: GearItem['group'];
  index: string;
  heading: string;
}

const GEAR_GROUPS: ReadonlyArray<GearGroupConfig> = [
  { key: 'footwear', index: '01', heading: '鞋具與防滑' },
  { key: 'clothing', index: '02', heading: '洋蔥穿搭' },
  { key: 'devices', index: '03', heading: '電力與聯絡' },
  { key: 'payments', index: '04', heading: '現金與票券' },
];

export function GearChecklistSection() {
  const { state, toggleGear } = useTripStore();

  const grouped = useMemo(() => {
    return GEAR_GROUPS.map((group) => {
      const items = GEAR_ITEMS.filter((item) => item.group === group.key);
      const checkedCount = items.reduce(
        (acc, item) => acc + (state.checkedGear[item.id] ? 1 : 0),
        0
      );
      return { ...group, items, checkedCount };
    }).filter((group) => group.items.length > 0);
  }, [state.checkedGear]);

  const totalCount = GEAR_ITEMS.length;
  const checkedCount = GEAR_ITEMS.reduce(
    (acc, item) => acc + (state.checkedGear[item.id] ? 1 : 0),
    0
  );
  const progressRatio = totalCount > 0 ? Math.min(1, checkedCount / totalCount) : 0;
  const progressPercent = Math.round(progressRatio * 100);

  return (
    <section aria-labelledby="gear-section-heading" className="space-y-6">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="min-w-0">
            <h2
              id="gear-section-heading"
              className="font-serif text-lg font-semibold tracking-tight text-[var(--w-ink)]"
            >
              冬日防寒與隨行清單
            </h2>
            <p className="mt-0.5 text-xs text-[var(--w-sub)]">
              藏王山頂體感低至 -20°C · 含狐狸村穿搭與自駕證件 · 勾選自動儲存在本機
            </p>
          </div>
          <div className="font-mono text-xs tabular-nums text-[var(--w-sub)] shrink-0">
            已完成 <span className="font-semibold text-[var(--w-ink)]">{checkedCount}</span> /{' '}
            {totalCount}
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="防寒裝備完成進度"
          aria-valuenow={checkedCount}
          aria-valuemin={0}
          aria-valuemax={totalCount}
          aria-valuetext={`已完成 ${checkedCount} / ${totalCount}（${progressPercent}%）`}
          className="h-[2px] w-full overflow-hidden bg-[var(--w-line)]"
        >
          <div
            className="h-full w-full origin-left bg-[var(--w-accent)] transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      </div>

      <div className="space-y-7">
        {grouped.map((group) => (
          <div key={group.key} className="space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-[11px] tabular-nums text-[var(--w-faint)]">
                  {group.index}
                </span>
                <h3 className="font-serif text-[15px] font-semibold text-[var(--w-ink)]">
                  {group.heading}
                </h3>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[var(--w-faint)]">
                {group.checkedCount} / {group.items.length}
              </span>
            </div>

            <div
              role="list"
              className="divide-y divide-[var(--w-line)] border-y border-[var(--w-line)]"
            >
              {group.items.map((item) => {
                const checked = Boolean(state.checkedGear[item.id]);
                return (
                  <div key={item.id} role="listitem">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleGear(item.id)}
                      className={`flex min-h-[44px] w-full cursor-pointer items-start gap-3 py-3 text-left touch-manipulation select-none transition-opacity duration-150 active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--w-accent)] ${
                        checked ? 'opacity-55' : 'opacity-100'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border font-mono text-[11px] leading-none transition-colors duration-150"
                        style={{
                          backgroundColor: checked ? 'var(--w-accent)' : 'var(--w-paper)',
                          borderColor: checked ? 'var(--w-accent)' : 'var(--w-faint)',
                          color: checked ? 'var(--w-accent-ink)' : 'transparent',
                        }}
                      >
                        ✓
                      </span>

                      <span className="min-w-0 flex-1 break-words">
                        <span
                          className={`block text-sm font-medium leading-snug text-[var(--w-ink)] ${
                            checked ? 'line-through decoration-[var(--w-faint)]' : ''
                          }`}
                        >
                          {item.label}
                        </span>
                        {item.cue ? (
                          <span className="mt-0.5 block text-xs leading-relaxed text-[var(--w-sub)]">
                            {item.cue}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default GearChecklistSection;
