import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useTripStore, type SyncStatus } from '../../context/TripStore';
import { normalizeRoomCode } from '../../lib/storage';

const STATUS_DISPLAY: Record<
  SyncStatus,
  { label: string; dotColor: string; textColor: string; pulse?: boolean }
> = {
  local: {
    label: '純本機儲存',
    dotColor: 'var(--w-faint)',
    textColor: 'var(--w-sub)',
  },
  syncing: {
    label: '同步中',
    dotColor: 'var(--w-accent)',
    textColor: 'var(--w-accent)',
    pulse: true,
  },
  synced: {
    label: '已雲端同步',
    dotColor: 'var(--w-accent)',
    textColor: 'var(--w-ink)',
  },
  offline: {
    label: '離線中 · 本機已儲存',
    dotColor: 'var(--w-sub)',
    textColor: 'var(--w-sub)',
  },
  missing_table: {
    label: '未建雲端表 · 本機安全儲存',
    dotColor: 'var(--w-sub)',
    textColor: 'var(--w-sub)',
  },
};

export function SyncPanelSection() {
  const { state, syncStatus, setRoomCode, showToast } = useTripStore();
  const [draftCode, setDraftCode] = useState<string>(state.roomCode);

  useEffect(() => {
    setDraftCode(state.roomCode);
  }, [state.roomCode]);

  const statusMeta = STATUS_DISPLAY[syncStatus] ?? STATUS_DISPLAY.local;
  const isSyncActive = state.roomCode.trim().length > 0;

  const handleEnableSync = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const normalized = normalizeRoomCode(draftCode);
      if (!normalized) {
        showToast('請輸入英文或數字房間代碼，例如 sendai-2027-ab');
        return;
      }
      setDraftCode(normalized);
      setRoomCode(normalized);
      showToast(`已啟用雙人雲端同步：${normalized}`);
    },
    [draftCode, setRoomCode, showToast]
  );

  const handleSwitchLocal = useCallback(() => {
    setDraftCode('');
    setRoomCode('');
    showToast('已轉為純本機儲存');
  }, [setRoomCode, showToast]);

  return (
    <aside
      aria-labelledby="toolkit-sync-heading"
      className="mt-10 pt-6 pb-4 border-t border-[var(--w-line)]"
    >
      <div className="rounded-xl border border-[var(--w-line)] bg-[var(--w-paper)] px-4 py-4 sm:px-5 sm:py-4 space-y-3.5">
        {/* Top Header + Status Readout */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h2
              id="toolkit-sync-heading"
              className="font-serif text-sm font-semibold text-[var(--w-ink)]"
            >
              雙人雲端同步
            </h2>
            <span className="font-mono text-[10px] tracking-wider uppercase text-[var(--w-faint)]">
              選用
            </span>
          </div>

          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 font-mono text-xs tabular-nums"
            style={{ color: statusMeta.textColor }}
          >
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                statusMeta.pulse ? 'animate-pulse motion-reduce:animate-none' : ''
              }`}
              style={{ backgroundColor: statusMeta.dotColor }}
            />
            <span>{statusMeta.label}</span>
          </div>
        </div>

        {/* Room Code Input + Actions */}
        <form
          onSubmit={handleEnableSync}
          className="flex flex-col sm:flex-row sm:items-center gap-2.5"
        >
          <label htmlFor="sync-room-code" className="sr-only">
            共用房間代碼
          </label>
          <input
            id="sync-room-code"
            name="roomCode"
            type="text"
            value={draftCode}
            onChange={(event) => setDraftCode(event.target.value)}
            placeholder="輸入共用代碼，例如 sendai-2027-ab"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            maxLength={32}
            className="flex-1 min-w-0 min-h-[42px] bg-[var(--w-bg)] border border-[var(--w-line)] rounded-lg px-3 py-2 font-mono text-[16px] sm:text-xs text-[var(--w-ink)] placeholder:text-[var(--w-faint)] focus:border-[var(--w-accent)] focus:outline-none transition-colors"
          />

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              className="flex-1 sm:flex-none min-h-[42px] px-4 rounded-lg bg-[var(--w-ink)] text-xs font-medium text-[var(--w-paper)] cursor-pointer touch-manipulation active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--w-accent)]"
            >
              啟用同步
            </button>
            <button
              type="button"
              onClick={handleSwitchLocal}
              disabled={!isSyncActive && draftCode.trim().length === 0}
              className="flex-1 sm:flex-none min-h-[42px] px-3.5 rounded-lg border border-[var(--w-line)] bg-transparent text-xs font-medium text-[var(--w-sub)] disabled:opacity-45 disabled:cursor-default cursor-pointer touch-manipulation active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--w-accent)]"
            >
              轉為純本機
            </button>
          </div>
        </form>

        {/* Active Room Line + Privacy Clarification */}
        <div className="space-y-1 text-xs leading-relaxed text-[var(--w-sub)]">
          {isSyncActive ? (
            <p className="font-mono text-[11px] text-[var(--w-ink)]">
              目前房間：<span className="text-[var(--w-accent)]">{state.roomCode}</span>
              <span className="text-[var(--w-sub)] font-sans">
                {' '}
                · 兩人輸入相同代碼即可自動同步勾選進度
              </span>
            </p>
          ) : null}
          <p>
            僅同步行程勾選、收藏、搶票進度、防寒清單與匯率；個人日文電郵資料（姓名、電郵、預約編號）絕不離開你的裝置，亦不會上傳雲端。
          </p>
        </div>
      </div>
    </aside>
  );
}

export default SyncPanelSection;
