import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  RefreshCw,
  Upload,
  Volume2,
} from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { useSpeech } from '../../hooks/useSpeech';
import {
  DEFAULT_AI_MODELS,
  formatLocalDate,
  sanitizeProfileInput,
} from '../../lib/storage';
import type { AccentLocale, AiProvider, SpeechRate, SyncState } from '../../types/ielts';
import { Badge, Button, Modal, Tabs, ThemeToggle, type BadgeTone } from '../ui';

export type SyncModalSection = 'sync' | 'ai' | 'data';

export interface SyncSettingsModalProps {
  open: boolean;
  onClose: () => void;
  initialSection?: SyncModalSection;
  onToast?: (
    msg: string,
    tone?: 'info' | 'success' | 'warning' | 'error',
  ) => void;
}

const SETTINGS_TABS: ReadonlyArray<{ id: SyncModalSection; label: string }> = [
  { id: 'sync', label: '雲端同步' },
  { id: 'ai', label: '發音與 AI' },
  { id: 'data', label: '備份與重設' },
];

const ACCENT_OPTIONS: ReadonlyArray<[AccentLocale, string]> = [
  ['en-GB', '英式 en-GB'],
  ['en-US', '美式 en-US'],
];

const SPEECH_RATE_OPTIONS: ReadonlyArray<[SpeechRate, string]> = [
  [1, '1.0x 標準'],
  [0.85, '0.85x 慢速'],
];

const AI_PROVIDER_OPTIONS: ReadonlyArray<[AiProvider, string]> = [
  ['gemini', 'Gemini'],
  ['openai', 'OpenAI'],
];

function getSyncBadgeTone(state: SyncState): BadgeTone {
  switch (state) {
    case 'synced':
      return 'ok';
    case 'syncing':
      return 'info';
    case 'offline':
      return 'warn';
    case 'error':
      return 'err';
    case 'idle':
    default:
      return 'neutral';
  }
}

function handleRadioGroupKeyDown<T>(
  event: ReactKeyboardEvent<HTMLButtonElement>,
  options: ReadonlyArray<[T, string]>,
  currentIndex: number,
  onSelect: (value: T) => void,
) {
  let nextIndex: number | null = null;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    nextIndex = (currentIndex + 1) % options.length;
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    nextIndex = (currentIndex - 1 + options.length) % options.length;
  } else if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = options.length - 1;
  }
  if (nextIndex === null) return;

  event.preventDefault();
  onSelect(options[nextIndex][0]);
  const group = event.currentTarget.closest('[role="radiogroup"]');
  const radios = group?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
  radios?.[nextIndex]?.focus();
}

async function copyText(value: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fallback below
  }
  if (typeof document === 'undefined') return false;
  try {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function SyncSettingsModal({
  open,
  onClose,
  initialSection = 'sync',
  onToast,
}: SyncSettingsModalProps) {
  const {
    state,
    syncStatus,
    updateSettings,
    switchProfile,
    syncNow,
    exportJson,
    importJson,
    resetActiveProfile,
  } = useAppStore();

  const { speak } = useSpeech({
    accent: state.settings.accent,
    rate: state.settings.speechRate,
  });

  const [activeTab, setActiveTab] = useState<SyncModalSection>(initialSection);

  // Tab 1: Sync state
  const [profileInput, setProfileInput] = useState(state.settings.profileId);
  const [isSwitchingProfile, setIsSwitchingProfile] = useState(false);
  const [isSyncingNow, setIsSyncingNow] = useState(false);
  const [copiedProfile, setCopiedProfile] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{
    text: string;
    tone: 'ok' | 'warn' | 'err';
  } | null>(null);

  // Tab 2: Audio & AI state
  const [aiProvider, setAiProvider] = useState<AiProvider>(state.settings.aiProvider);
  const [aiModel, setAiModel] = useState(
    state.settings.aiModel || DEFAULT_AI_MODELS[state.settings.aiProvider],
  );
  const [aiApiKey, setAiApiKey] = useState(state.settings.aiApiKeyLocalOnly);
  const [showKey, setShowKey] = useState(false);
  const [aiSavedNotice, setAiSavedNotice] = useState(false);

  // Tab 3: Backup & Reset state
  const [importText, setImportText] = useState('');
  const [dataMessage, setDataMessage] = useState<{
    text: string;
    tone: 'ok' | 'err' | 'warn';
  } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [clearAiKeyOnReset, setClearAiKeyOnReset] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Refs to prevent tab-bounce on settings updates, flush unsaved AI draft on Escape, and scroll key elements
  const wasOpenRef = useRef(false);
  const lastProfileIdRef = useRef(state.settings.profileId);
  const aiDirtyRef = useRef(false);
  const aiApiKeyInputRef = useRef<HTMLInputElement | null>(null);
  const resetConfirmRef = useRef<HTMLDivElement | null>(null);

  // Only reset active tab, draft fields, and inline banners when modal transitions closed -> open
  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    wasOpenRef.current = open;
    if (!justOpened) return;

    lastProfileIdRef.current = state.settings.profileId;
    aiDirtyRef.current = false;

    setActiveTab(initialSection);
    setProfileInput(state.settings.profileId);
    setAiProvider(state.settings.aiProvider);
    setAiModel(state.settings.aiModel || DEFAULT_AI_MODELS[state.settings.aiProvider]);
    setAiApiKey(state.settings.aiApiKeyLocalOnly);
    setShowKey(false);
    setAiSavedNotice(false);
    setSyncMessage(null);
    setDataMessage(null);
    setConfirmResetOpen(false);
    setClearAiKeyOnReset(false);

    if (initialSection === 'ai') {
      const frameId = requestAnimationFrame(() => {
        const input = aiApiKeyInputRef.current;
        if (!input) return;
        if (typeof input.scrollIntoView === 'function') {
          input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        input.focus();
      });
      return () => cancelAnimationFrame(frameId);
    }
    return undefined;
  }, [
    open,
    initialSection,
    state.settings.profileId,
    state.settings.aiProvider,
    state.settings.aiModel,
    state.settings.aiApiKeyLocalOnly,
  ]);

  // Keep draft inputs aligned if the active profile ID changes while open, WITHOUT bouncing activeTab or clearing notices
  useEffect(() => {
    if (!open) {
      lastProfileIdRef.current = state.settings.profileId;
      return;
    }
    if (lastProfileIdRef.current !== state.settings.profileId) {
      lastProfileIdRef.current = state.settings.profileId;
      aiDirtyRef.current = false;
      setProfileInput(state.settings.profileId);
      setAiProvider(state.settings.aiProvider);
      setAiModel(state.settings.aiModel || DEFAULT_AI_MODELS[state.settings.aiProvider]);
      setAiApiKey(state.settings.aiApiKeyLocalOnly);
    }
  }, [
    open,
    state.settings.profileId,
    state.settings.aiProvider,
    state.settings.aiModel,
    state.settings.aiApiKeyLocalOnly,
  ]);

  // Smoothly scroll the two-step inline danger confirmation into view when expanded
  useEffect(() => {
    if (!confirmResetOpen) return;
    const frameId = requestAnimationFrame(() => {
      const el = resetConfirmRef.current;
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
    return () => cancelAnimationFrame(frameId);
  }, [confirmResetOpen]);

  const dateTimeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat('zh-HK', {
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    [],
  );

  const formattedLastSynced = useMemo(() => {
    if (!syncStatus.lastSyncedAt) return null;
    const parsed = Date.parse(syncStatus.lastSyncedAt);
    if (Number.isNaN(parsed)) return null;
    return dateTimeFormatter.format(new Date(parsed));
  }, [dateTimeFormatter, syncStatus.lastSyncedAt]);

  const sanitizedProfileInput = sanitizeProfileInput(profileInput);
  const isSameActiveProfile =
    sanitizedProfileInput.length > 0 &&
    sanitizedProfileInput === state.settings.profileId;

  const commitAiDraft = (showFeedback: boolean) => {
    const resolvedModel = aiModel.trim() || DEFAULT_AI_MODELS[aiProvider];
    const trimmedKey = aiApiKey.trim();
    setAiModel(resolvedModel);
    setAiApiKey(trimmedKey);
    updateSettings({
      aiProvider,
      aiModel: resolvedModel,
      aiApiKeyLocalOnly: trimmedKey,
    });
    aiDirtyRef.current = false;
    if (showFeedback) {
      setAiSavedNotice(true);
      onToast?.('已儲存本機發音與 AI 設定', 'success');
    }
  };

  const handleModalClose = () => {
    // Flush unsaved AI edits (e.g. pasted API key followed by Escape) so key input is never silently lost
    if (aiDirtyRef.current) {
      commitAiDraft(false);
    }
    onClose();
  };

  const handleCopyProfile = async () => {
    const ok = await copyText(state.settings.profileId);
    if (ok) {
      setCopiedProfile(true);
      onToast?.('已複製同步 Profile 代號', 'success');
      window.setTimeout(() => setCopiedProfile(false), 2000);
    }
  };

  const handleSwitchProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (isSameActiveProfile) {
      setSyncMessage({
        text: `目前已位於 Profile「${state.settings.profileId}」，按「立即同步」即可更新進度。`,
        tone: 'ok',
      });
      return;
    }

    setSyncMessage(null);
    setIsSwitchingProfile(true);
    const result = await switchProfile(profileInput);
    setIsSwitchingProfile(false);

    if (!result.ok) {
      const msg = result.error ?? '無法切換 Profile，請檢查輸入格式。';
      setSyncMessage({ text: msg, tone: 'err' });
      onToast?.(msg, 'warning');
      return;
    }

    setProfileInput(result.profileId);
    const okMsg = `已切換至 Profile「${result.profileId}」並載入進度。`;
    setSyncMessage({ text: okMsg, tone: 'ok' });
    onToast?.(okMsg, 'success');
  };

  const handleSyncNow = async () => {
    setSyncMessage(null);
    setIsSyncingNow(true);
    const ok = await syncNow();
    setIsSyncingNow(false);

    if (ok) {
      const msg = '雲端雙向同步完成。';
      setSyncMessage({ text: msg, tone: 'ok' });
      onToast?.(msg, 'success');
    } else {
      const msg = '暫時未能連接雲端同步（可能離線或未建立資料表），所有進度已安全保留於本機。';
      setSyncMessage({ text: msg, tone: 'warn' });
      onToast?.(msg, 'warning');
    }
  };

  const handleProviderChange = (nextProvider: AiProvider) => {
    const currentDefault = DEFAULT_AI_MODELS[aiProvider];
    const nextModel =
      !aiModel.trim() || aiModel.trim() === currentDefault
        ? DEFAULT_AI_MODELS[nextProvider]
        : aiModel;
    setAiProvider(nextProvider);
    setAiModel(nextModel);
    aiDirtyRef.current = true;
    setAiSavedNotice(false);
  };

  const handleSaveAiSettings = (event?: FormEvent) => {
    event?.preventDefault();
    commitAiDraft(true);
  };

  const handleExportJson = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `ielts8-${state.settings.profileId}-${formatLocalDate()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setDataMessage({
      text: '已下載 JSON 備份（不含本機 AI Key）。',
      tone: 'ok',
    });
    onToast?.('已匯出 JSON 備份檔案', 'success');
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const raw = await file.text();
      const res = importJson(raw);
      if (!res.ok) {
        const msg = res.error ?? '匯入失敗，請確認檔案格式。';
        setDataMessage({ text: msg, tone: 'err' });
        onToast?.(msg, 'error');
        return;
      }
      aiDirtyRef.current = false;
      const msg = '已成功從 JSON 檔案還原學習進度與紀錄。';
      setDataMessage({ text: msg, tone: 'ok' });
      onToast?.(msg, 'success');
    } catch {
      const msg = '無法讀取所選檔案，請重試。';
      setDataMessage({ text: msg, tone: 'err' });
      onToast?.(msg, 'error');
    }
  };

  const handleImportPaste = () => {
    const res = importJson(importText);
    if (!res.ok) {
      const msg = res.error ?? '匯入失敗，請檢查 JSON 內容。';
      setDataMessage({ text: msg, tone: 'err' });
      onToast?.(msg, 'error');
      return;
    }
    aiDirtyRef.current = false;
    setImportText('');
    const msg = '已成功匯入並還原貼上嘅 JSON 備份。';
    setDataMessage({ text: msg, tone: 'ok' });
    onToast?.(msg, 'success');
  };

  const handleConfirmReset = async () => {
    setIsResetting(true);
    const shouldClearKey = clearAiKeyOnReset;
    const res = await resetActiveProfile({ clearAiKey: shouldClearKey });
    setIsResetting(false);
    setConfirmResetOpen(false);
    setClearAiKeyOnReset(false);

    if (!res.ok) {
      const msg = res.error ?? '重設失敗，請稍後再試。';
      setDataMessage({ text: msg, tone: 'err' });
      onToast?.(msg, 'error');
      return;
    }

    aiDirtyRef.current = false;
    setAiProvider('gemini');
    setAiModel(DEFAULT_AI_MODELS.gemini);
    if (shouldClearKey) {
      setAiApiKey('');
    }

    const keySuffix = shouldClearKey ? '（並已清除本機 AI Key）' : '（本機 AI Key 已保留）';
    const msg = res.cloudCleared
      ? `已永久清除本機及雲端嘅目前 Profile 進度${keySuffix}。`
      : `已清除本機進度${keySuffix}（雲端離線或未建表，本機已重設為空白）。`;
    setDataMessage({ text: msg, tone: res.cloudCleared ? 'ok' : 'warn' });
    onToast?.(msg, res.cloudCleared ? 'success' : 'info');
  };

  const modalFooter =
    activeTab === 'ai' ? (
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <div className="min-h-5">
          {aiSavedNotice && (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1 text-sm font-medium text-status-ok-text"
            >
              <Check className="size-4" aria-hidden="true" />
              已儲存
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => handleSaveAiSettings()}
        >
          儲存發音與 AI 設定
        </Button>
      </div>
    ) : undefined;

  const isSynced = syncStatus.state === 'synced';

  return (
    <Modal
      open={open}
      onClose={handleModalClose}
      title="同步、發音與資料設定"
      description="本機優先儲存；Profile 代號用於跨裝置同步，API Key 絕不上傳雲端。"
      size="lg"
      footer={modalFooter}
      initialFocusRef={initialSection === 'ai' ? aiApiKeyInputRef : undefined}
    >
      <div className="space-y-5">
        <Tabs
          items={SETTINGS_TABS}
          value={activeTab}
          onChange={(next) => {
            setActiveTab(next);
            setConfirmResetOpen(false);
          }}
          ariaLabel="設定分頁"
          variant="underline"
          fullWidth
        />

        {activeTab === 'sync' && (
          <div className="space-y-5">
            {/* Live Sync Status Strip */}
            <div className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Cloud className="size-4 text-pine-ink" aria-hidden="true" />
                  <span className="type-label text-ink-primary">目前同步狀態</span>
                </div>
                <Badge tone={getSyncBadgeTone(syncStatus.state)} size="md">
                  {syncStatus.label}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 type-caption tabular-nums-data">
                <span>目前 Profile：{state.settings.profileId}</span>
                {formattedLastSynced && <span>上次同步：{formattedLastSynced}</span>}
                {(syncStatus.pendingCount ?? 0) > 0 && (
                  <span>待上傳變更：{syncStatus.pendingCount} 項</span>
                )}
              </div>

              {syncStatus.errorMessage && (
                <p className="text-xs text-status-err-text">{syncStatus.errorMessage}</p>
              )}
            </div>

            {/* Profile Switch & Manual Sync */}
            <form onSubmit={handleSwitchProfile} className="space-y-3">
              <div>
                <label htmlFor="sync-profile-id-input" className="block type-label mb-1.5">
                  同步 Profile 代號（多裝置共用同一代號即可合併進度）
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="sync-profile-id-input"
                    name="profileId"
                    type="text"
                    value={profileInput}
                    onChange={(e) => setProfileInput(e.target.value)}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="例如 paul-ielts2027…"
                    className="min-w-0 flex-1 min-h-11 rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-default px-3 py-2 font-ipa text-base text-ink-primary"
                  />
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label="複製目前同步代號"
                    onClick={handleCopyProfile}
                  >
                    {copiedProfile ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : (
                      <Copy className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                </div>
                <p className="mt-1 type-caption">
                  只限英文字母、數字、底線（_）或連字號（-），最多 48 字元。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="submit"
                  variant="secondary"
                  size="md"
                  loading={isSwitchingProfile}
                  disabled={isSameActiveProfile || !sanitizedProfileInput}
                >
                  切換 Profile
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  loading={isSyncingNow}
                  leftIcon={<RefreshCw className="size-4" />}
                  onClick={handleSyncNow}
                >
                  立即同步
                </Button>
              </div>
            </form>

            {syncMessage && (
              <p
                role="status"
                aria-live="polite"
                className={[
                  'rounded-[var(--radius-control)] border px-3.5 py-2.5 text-sm',
                  syncMessage.tone === 'ok'
                    ? 'bg-status-ok-bg border-status-ok-border text-status-ok-text'
                    : syncMessage.tone === 'warn'
                      ? 'bg-status-warn-bg border-status-warn-border text-status-warn-text'
                      : 'bg-status-err-bg border-status-err-border text-status-err-text',
                ].join(' ')}
              >
                {syncMessage.text}
              </p>
            )}

            {/* Collapsible Supabase Schema Guide (softened once cloud sync is active) */}
            <details
              className={
                isSynced
                  ? 'group border-t border-hairline-subtle pt-2.5'
                  : 'group rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-4 py-2.5'
              }
            >
              <summary
                className={[
                  'flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm',
                  isSynced
                    ? 'font-normal text-ink-tertiary hover:text-ink-secondary'
                    : 'font-medium text-ink-primary',
                ].join(' ')}
              >
                <span>
                  {isSynced
                    ? '查看 Supabase 建表 SQL 參考（進階）'
                    : '如何於 Supabase Dashboard 建立雲端同步資料表？（首次設定用）'}
                </span>
                <ChevronDown
                  className="size-4 shrink-0 text-ink-tertiary transition-transform duration-150 motion-reduce:transition-none group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                <p>
                  本應用共用現有 Supabase 專案，但使用獨立前綴{' '}
                  <span className="font-ipa text-xs text-ink-primary">ielts8_*</span>{' '}
                  資料表，完全唔會影響現有記錄。
                </p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>打開下方 SQL 檔案並全選複製內容。</li>
                  <li>登入 Supabase Dashboard，進入 SQL Editor 新增查詢並貼上執行。</li>
                  <li>返回此處按「立即同步」，即可喺電腦與手機之間即時雙向同步。</li>
                </ol>
                <div className="pt-1">
                  <a
                    href="/ielts8/supabase-schema.sql"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-paper-surface border border-hairline-default px-3.5 py-2 text-sm font-medium text-ink-primary hover:bg-paper-hover ui-pressable"
                  >
                    <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
                    <span>開啟 supabase-schema.sql</span>
                  </a>
                </div>
              </div>
            </details>
          </div>
        )}

        {activeTab === 'ai' && (
          <form
            id="sync-ai-settings-form"
            onSubmit={handleSaveAiSettings}
            className="space-y-5"
          >
            {/* Appearance Theme */}
            <div className="space-y-2">
              <span className="block type-label">外觀主題</span>
              <ThemeToggle
                value={state.settings.theme}
                onChange={(theme) => updateSettings({ theme })}
                compact={false}
              />
            </div>

            {/* Speech Accent & Rate */}
            <div className="grid grid-cols-1 gap-4 border-t border-hairline-subtle pt-4 sm:grid-cols-2">
              <div className="space-y-2">
                <span className="block type-label">英文發音口音</span>
                <div className="flex gap-2" role="radiogroup" aria-label="英文發音口音">
                  {ACCENT_OPTIONS.map(([val, label], idx) => {
                    const selected = state.settings.accent === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => updateSettings({ accent: val })}
                        onKeyDown={(e) =>
                          handleRadioGroupKeyDown(e, ACCENT_OPTIONS, idx, (next) =>
                            updateSettings({ accent: next }),
                          )
                        }
                        className={[
                          'flex-1 min-h-11 rounded-[var(--radius-control)] border px-3 py-2 text-sm font-medium cursor-pointer ui-pressable',
                          selected
                            ? 'bg-pine-tint text-pine-ink border-pine-tint-border'
                            : 'bg-paper-surface text-ink-secondary border-hairline-default hover:bg-paper-hover',
                        ].join(' ')}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block type-label">語音朗讀速度</span>
                <div className="flex gap-2" role="radiogroup" aria-label="語音朗讀速度">
                  {SPEECH_RATE_OPTIONS.map(([val, label], idx) => {
                    const selected = state.settings.speechRate === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => updateSettings({ speechRate: val })}
                        onKeyDown={(e) =>
                          handleRadioGroupKeyDown(e, SPEECH_RATE_OPTIONS, idx, (next) =>
                            updateSettings({ speechRate: next }),
                          )
                        }
                        className={[
                          'flex-1 min-h-11 rounded-[var(--radius-control)] border px-3 py-2 text-sm font-medium cursor-pointer ui-pressable tabular-nums-data',
                          selected
                            ? 'bg-pine-tint text-pine-ink border-pine-tint-border'
                            : 'bg-paper-surface text-ink-secondary border-hairline-default hover:bg-paper-hover',
                        ].join(' ')}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Volume2 className="size-4" />}
                onClick={() =>
                  speak('Consistent daily mitigation builds lasting lexical precision.')
                }
              >
                試聽目前語音效果
              </Button>
            </div>

            {/* BYOK AI Provider, Model & Key */}
            <div className="space-y-4 border-t border-hairline-subtle pt-4">
              <div className="space-y-2">
                <span className="block type-label">週日短文 AI 批改服務（BYOK 自備金鑰）</span>
                <div className="flex gap-2" role="radiogroup" aria-label="AI 服務供應商">
                  {AI_PROVIDER_OPTIONS.map(([val, label], idx) => {
                    const selected = aiProvider === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => handleProviderChange(val)}
                        onKeyDown={(e) =>
                          handleRadioGroupKeyDown(
                            e,
                            AI_PROVIDER_OPTIONS,
                            idx,
                            handleProviderChange,
                          )
                        }
                        className={[
                          'flex-1 min-h-11 rounded-[var(--radius-control)] border px-3 py-2 text-sm font-medium cursor-pointer ui-pressable',
                          selected
                            ? 'bg-pine-tint text-pine-ink border-pine-tint-border'
                            : 'bg-paper-surface text-ink-secondary border-hairline-default hover:bg-paper-hover',
                        ].join(' ')}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="ai-model-input" className="block type-label mb-1.5">
                  模型名稱（Model）
                </label>
                <input
                  id="ai-model-input"
                  name="aiModel"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={aiModel}
                  onChange={(e) => {
                    setAiModel(e.target.value);
                    aiDirtyRef.current = true;
                    setAiSavedNotice(false);
                  }}
                  placeholder={DEFAULT_AI_MODELS[aiProvider]}
                  className="w-full min-h-11 rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-default px-3 py-2 font-ipa text-base text-ink-primary"
                />
              </div>

              <div>
                <label htmlFor="ai-apikey-input" className="block type-label mb-1.5">
                  本機 API Key（選填）
                </label>
                <div className="flex items-center gap-2">
                  <input
                    ref={aiApiKeyInputRef}
                    id="ai-apikey-input"
                    name="aiApiKeyLocalOnly"
                    type={showKey ? 'text' : 'password'}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={aiApiKey}
                    onChange={(e) => {
                      setAiApiKey(e.target.value);
                      aiDirtyRef.current = true;
                      setAiSavedNotice(false);
                    }}
                    placeholder={
                      aiProvider === 'gemini' ? '貼上 AIza… Gemini Key' : '貼上 sk-… OpenAI Key'
                    }
                    className="min-w-0 flex-1 min-h-11 rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-default px-3 py-2 font-ipa text-base text-ink-primary"
                  />
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={showKey ? '隱藏 API Key' : '顯示 API Key'}
                    onClick={() => setShowKey((prev) => !prev)}
                  >
                    {showKey ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  此 Key 僅儲存於本機 localStorage，絕不上傳雲端或匯出至 JSON。
                </p>
              </div>
            </div>
          </form>
        )}

        {activeTab === 'data' && (
          <div className="space-y-5">
            {/* Export JSON */}
            <div className="space-y-2">
              <h3 className="type-label text-ink-primary">匯出學習資料備份</h3>
              <p className="text-sm text-ink-secondary">
                下載包含詞彙 Boxes、每日打卡熱力圖、週日短文及季度基線嘅 JSON 檔案（自動排除本機 API Key）。
              </p>
              <Button
                variant="secondary"
                size="md"
                leftIcon={<Download className="size-4" />}
                onClick={handleExportJson}
              >
                下載 JSON 備份
              </Button>
            </div>

            {/* Import JSON */}
            <div className="space-y-3 border-t border-hairline-subtle pt-4">
              <h3 className="type-label text-ink-primary">匯入 JSON 備份還原</h3>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] bg-paper-surface border border-hairline-default px-4 py-2 text-sm font-medium text-ink-primary hover:bg-paper-hover ui-pressable focus-within:outline-2 focus-within:outline-[var(--focus-ring)] focus-within:outline-offset-2">
                  <Upload className="size-4 shrink-0" aria-hidden="true" />
                  <span>選擇 JSON 備份檔</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportFile}
                    className="sr-only"
                  />
                </label>
              </div>

              <div>
                <label htmlFor="import-json-paste" className="block type-caption mb-1.5">
                  或直接貼上備份 JSON 內容：
                </label>
                <textarea
                  id="import-json-paste"
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='貼上 {"schema": "ielts8-backup-v1", …} JSON 內容…'
                  className="w-full rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-default p-3 font-ipa text-base text-ink-primary"
                />
                <div className="mt-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!importText.trim()}
                    onClick={handleImportPaste}
                  >
                    匯入貼上內容
                  </Button>
                </div>
              </div>
            </div>

            {dataMessage && (
              <p
                role="status"
                aria-live="polite"
                className={[
                  'rounded-[var(--radius-control)] border px-3.5 py-2.5 text-sm',
                  dataMessage.tone === 'ok'
                    ? 'bg-status-ok-bg border-status-ok-border text-status-ok-text'
                    : dataMessage.tone === 'warn'
                      ? 'bg-status-warn-bg border-status-warn-border text-status-warn-text'
                      : 'bg-status-err-bg border-status-err-border text-status-err-text',
                ].join(' ')}
              >
                {dataMessage.text}
              </p>
            )}

            {/* Two-step inline danger confirmation (ZERO nested modal!) */}
            <div className="border-t border-hairline-subtle pt-4 space-y-3">
              <div>
                <h3 className="type-label text-status-err-text">危險操作區域</h3>
                <p className="mt-0.5 text-sm text-ink-secondary">
                  清除目前 Profile（{state.settings.profileId}）嘅全部學習進度與紀錄。
                </p>
              </div>

              {!confirmResetOpen ? (
                <Button
                  variant="danger"
                  size="md"
                  leftIcon={<AlertTriangle className="size-4" />}
                  onClick={() => setConfirmResetOpen(true)}
                >
                  重設個人進度
                </Button>
              ) : (
                <div
                  ref={resetConfirmRef}
                  role="alert"
                  className="rounded-[var(--radius-inner)] bg-status-err-bg border border-status-err-border p-4 space-y-3"
                >
                  <p className="text-sm font-medium text-status-err-text">
                    確定要永久清除 Profile「{state.settings.profileId}」嘅所有詞彙進度、打卡熱力圖、週日短文同季度基線？此動作無法復原。
                  </p>
                  <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-ink-primary">
                    <input
                      type="checkbox"
                      checked={clearAiKeyOnReset}
                      onChange={(e) => setClearAiKeyOnReset(e.target.checked)}
                      className="size-4 shrink-0 accent-[var(--pine-solid)]"
                    />
                    <span>同時清除本機 AI Key（預設保留，方便共用或切換 Profile）</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="danger"
                      size="sm"
                      loading={isResetting}
                      onClick={handleConfirmReset}
                    >
                      確認永久清除
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isResetting}
                      onClick={() => {
                        setConfirmResetOpen(false);
                        setClearAiKeyOnReset(false);
                      }}
                    >
                      取消
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
