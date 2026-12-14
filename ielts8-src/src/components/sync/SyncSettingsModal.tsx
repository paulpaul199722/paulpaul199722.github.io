import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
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
  AnimatePresence,
  AudioWaveform,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  MotionCollapse,
  SPRING_PILL,
  SparkleBurst,
  TRANSITION_REDUCED,
  VIEW_SWAP_REDUCED_VARIANTS,
  m,
  useIsPresent,
  useReducedMotion,
  type Variants,
  type ViewDirection,
} from '../../lib/motion';
import { playSparkle, playSwitch, playTap } from '../../lib/soundFx';
import {
  DEFAULT_AI_MODELS,
  DEFAULT_GEMINI_SKILL_NAME,
  formatLocalDate,
  normalizeAiCustomBaseUrl,
  normalizeGeminiSkillName,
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

const SETTINGS_TAB_ORDER: Record<SyncModalSection, number> = {
  sync: 0,
  ai: 1,
  data: 2,
};

export const SETTINGS_TAB_SWAP_VARIANTS: Variants = {
  initial: (direction: ViewDirection = 0) => ({
    opacity: 0,
    x: direction === 0 ? 0 : direction > 0 ? 12 : -12,
  }),
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.17,
      ease: EASE_OUT_EXPO,
    },
  },
  exit: (direction: ViewDirection = 0) => ({
    opacity: 0,
    x: direction === 0 ? 0 : direction > 0 ? -12 : 12,
    transition: {
      duration: 0.14,
      ease: EASE_OUT_EXPO,
    },
  }),
};

const COPY_ICON_TRANSITION = {
  duration: 0.15,
  ease: EASE_OUT_EXPO,
} as const;

interface SettingsTabPanelProps {
  section: SyncModalSection;
  direction: ViewDirection;
  variants: Variants;
  children: ReactNode;
}

const SettingsTabPanel = forwardRef<HTMLDivElement, SettingsTabPanelProps>(
  function SettingsTabPanel({ section, direction, variants, children }, ref) {
    const isPresent = useIsPresent();

    return (
      <m.div
        ref={ref}
        custom={direction}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        data-settings-panel={section}
        className={isPresent ? 'w-full' : 'w-full pointer-events-none'}
      >
        {children}
      </m.div>
    );
  },
);

const RADIO_PILL_CLASS =
  'pointer-events-none absolute inset-0 rounded-[calc(var(--radius-inner)-4px)] bg-paper-surface border border-transparent shadow-[var(--shadow-card)] dark:bg-paper-hover dark:border-hairline-default dark:shadow-none';

const ACCENT_OPTIONS: ReadonlyArray<[AccentLocale, string]> = [
  ['en-GB', '英式 en-GB'],
  ['en-US', '美式 en-US'],
];

const SPEECH_RATE_OPTIONS: ReadonlyArray<[SpeechRate, string]> = [
  [1, '1.0x'],
  [0.85, '0.85x'],
];

const AI_PROVIDER_OPTIONS: ReadonlyArray<[AiProvider, string]> = [
  ['gemini', 'Gemini'],
  ['openai', 'OpenAI'],
];

const INPUT_CLASS =
  'min-h-11 rounded-[var(--radius-control)] bg-paper-canvas border border-hairline-default px-3.5 py-2 font-ipa text-base text-ink-primary';

const SEGMENTED_TRACK_CLASS =
  'inline-flex max-w-full items-center gap-1 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-1';

function segmentedOptionClass(selected: boolean, extra = ''): string {
  return [
    'relative inline-flex min-h-11 pointer-fine:min-h-9 items-center justify-center px-3 py-1.5',
    'rounded-[calc(var(--radius-inner)-4px)] border border-transparent bg-transparent text-sm font-medium whitespace-nowrap cursor-pointer ui-pressable transition-colors duration-150 motion-reduce:transition-none',
    selected ? 'text-ink-primary' : 'text-ink-secondary ui-tab-inactive',
    extra,
  ]
    .filter(Boolean)
    .join(' ');
}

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

  const { speak, stop, isSpeaking } = useSpeech({
    accent: state.settings.accent,
    rate: state.settings.speechRate,
  });

  const reducedMotion = useReducedMotion();
  const radioPillTransition = reducedMotion ? TRANSITION_REDUCED : SPRING_PILL;

  const [activeTab, setActiveTab] = useState<SyncModalSection>(initialSection);
  const [tabDirection, setTabDirection] = useState<ViewDirection>(0);

  // Tab 1: Sync state
  const [profileInput, setProfileInput] = useState(state.settings.profileId);
  const [isSwitchingProfile, setIsSwitchingProfile] = useState(false);
  const [isSyncingNow, setIsSyncingNow] = useState(false);
  const [syncBurstKey, setSyncBurstKey] = useState(0);
  const [copiedProfile, setCopiedProfile] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{
    text: string;
    tone: 'ok' | 'warn' | 'err';
  } | null>(null);

  // Tab 2: Audio & AI state
  const [geminiSkillName, setGeminiSkillName] = useState(
    normalizeGeminiSkillName(state.settings.geminiSkillName),
  );
  const [aiProvider, setAiProvider] = useState<AiProvider>(state.settings.aiProvider);
  const [aiModel, setAiModel] = useState(
    state.settings.aiModel || DEFAULT_AI_MODELS[state.settings.aiProvider],
  );
  const [aiCustomBaseUrl, setAiCustomBaseUrl] = useState(
    normalizeAiCustomBaseUrl(state.settings.aiCustomBaseUrl),
  );
  const [aiApiKey, setAiApiKey] = useState(state.settings.aiApiKeyLocalOnly);
  const [showKey, setShowKey] = useState(false);
  const [aiDirty, setAiDirty] = useState(false);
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
  const pendingSyncCelebrateRef = useRef(false);
  const syncStatusRef = useRef(syncStatus);
  syncStatusRef.current = syncStatus;
  const copiedTimerRef = useRef<number | null>(null);
  const lastSyncMessageRef = useRef<typeof syncMessage>(null);
  const lastDataMessageRef = useRef<typeof dataMessage>(null);
  const geminiSkillInputRef = useRef<HTMLInputElement | null>(null);
  const byokContentRef = useRef<HTMLDivElement | null>(null);
  const resetConfirmRef = useRef<HTMLDivElement | null>(null);

  if (syncMessage) {
    lastSyncMessageRef.current = syncMessage;
  }
  if (dataMessage) {
    lastDataMessageRef.current = dataMessage;
  }

  const visibleSyncMessage =
    syncMessage ?? (IS_TEST_ENV ? null : lastSyncMessageRef.current);
  const visibleDataMessage =
    dataMessage ?? (IS_TEST_ENV ? null : lastDataMessageRef.current);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const setAiDirtyState = (dirty: boolean) => {
    aiDirtyRef.current = dirty;
    setAiDirty(dirty);
  };

  // Only reset active tab, draft fields, and inline banners when modal transitions closed -> open
  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    const justClosed = !open && wasOpenRef.current;
    wasOpenRef.current = open;
    if (justClosed) {
      pendingSyncCelebrateRef.current = false;
      setSyncBurstKey(0);
      stop();
      return undefined;
    }
    if (!justOpened) return undefined;

    lastProfileIdRef.current = state.settings.profileId;
    pendingSyncCelebrateRef.current = false;
    setSyncBurstKey(0);
    setAiDirtyState(false);

    setActiveTab(initialSection);
    setTabDirection(0);
    setCopiedProfile(false);
    setProfileInput(state.settings.profileId);
    setGeminiSkillName(normalizeGeminiSkillName(state.settings.geminiSkillName));
    setAiProvider(state.settings.aiProvider);
    setAiModel(state.settings.aiModel || DEFAULT_AI_MODELS[state.settings.aiProvider]);
    setAiCustomBaseUrl(normalizeAiCustomBaseUrl(state.settings.aiCustomBaseUrl));
    setAiApiKey(state.settings.aiApiKeyLocalOnly);
    setShowKey(false);
    setAiSavedNotice(false);
    setSyncMessage(null);
    setDataMessage(null);
    setConfirmResetOpen(false);
    setClearAiKeyOnReset(false);

    if (initialSection === 'ai') {
      const frameId = requestAnimationFrame(() => {
        const input = geminiSkillInputRef.current;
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
    state.settings.geminiSkillName,
    state.settings.aiProvider,
    state.settings.aiModel,
    state.settings.aiCustomBaseUrl,
    state.settings.aiApiKeyLocalOnly,
    stop,
  ]);

  // Trigger subtle pine sparkle + chime when manual "立即同步" settles into synced state
  useEffect(() => {
    if (
      open &&
      pendingSyncCelebrateRef.current &&
      !isSyncingNow &&
      syncStatus.state === 'synced'
    ) {
      pendingSyncCelebrateRef.current = false;
      setSyncBurstKey((prev) => prev + 1);
      playSparkle();
    }
  }, [open, isSyncingNow, syncStatus.state]);

  // Keep draft inputs aligned if the active profile ID changes while open, WITHOUT bouncing activeTab or clearing notices
  useEffect(() => {
    if (!open) {
      lastProfileIdRef.current = state.settings.profileId;
      return;
    }
    if (lastProfileIdRef.current !== state.settings.profileId) {
      lastProfileIdRef.current = state.settings.profileId;
      setAiDirtyState(false);
      setProfileInput(state.settings.profileId);
      setGeminiSkillName(normalizeGeminiSkillName(state.settings.geminiSkillName));
      setAiProvider(state.settings.aiProvider);
      setAiModel(state.settings.aiModel || DEFAULT_AI_MODELS[state.settings.aiProvider]);
      setAiCustomBaseUrl(normalizeAiCustomBaseUrl(state.settings.aiCustomBaseUrl));
      setAiApiKey(state.settings.aiApiKeyLocalOnly);
    }
  }, [
    open,
    state.settings.profileId,
    state.settings.geminiSkillName,
    state.settings.aiProvider,
    state.settings.aiModel,
    state.settings.aiCustomBaseUrl,
    state.settings.aiApiKeyLocalOnly,
    stop,
  ]);

  // Trigger subtle pine sparkle + chime when manual "立即同步" settles into synced state
  useEffect(() => {
    if (
      open &&
      pendingSyncCelebrateRef.current &&
      !isSyncingNow &&
      syncStatus.state === 'synced'
    ) {
      pendingSyncCelebrateRef.current = false;
      setSyncBurstKey((prev) => prev + 1);
      playSparkle();
    }
  }, [open, isSyncingNow, syncStatus.state]);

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

  const resolvedGeminiSkillPreview = normalizeGeminiSkillName(geminiSkillName);
  const hasLocalApiKey = aiApiKey.trim().length > 0;

  const commitAiDraft = (mode: 'manual' | 'auto') => {
    const resolvedModel = aiModel.trim() || DEFAULT_AI_MODELS[aiProvider];
    const trimmedKey = aiApiKey.trim();
    const normalizedSkill = normalizeGeminiSkillName(geminiSkillName);
    const normalizedBaseUrl = normalizeAiCustomBaseUrl(aiCustomBaseUrl);
    setAiModel(resolvedModel);
    setAiApiKey(trimmedKey);
    setGeminiSkillName(normalizedSkill);
    setAiCustomBaseUrl(normalizedBaseUrl);
    updateSettings({
      aiProvider,
      aiModel: resolvedModel,
      aiApiKeyLocalOnly: trimmedKey,
      geminiSkillName: normalizedSkill,
      aiCustomBaseUrl: normalizedBaseUrl,
    });
    setAiDirtyState(false);
    if (mode === 'manual') {
      setAiSavedNotice(true);
      onToast?.('已儲存設定', 'success');
    } else {
      onToast?.('已自動儲存 AI 設定', 'info');
    }
  };

  const handleModalClose = () => {
    stop();
    // Flush unsaved AI edits (e.g. pasted API key followed by Escape) with explicit feedback
    if (aiDirtyRef.current) {
      commitAiDraft('auto');
    }
    onClose();
  };

  const handleCopyProfile = async () => {
    playTap();
    const ok = await copyText(state.settings.profileId);
    if (ok) {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      setCopiedProfile(true);
      onToast?.('已複製 Profile', 'success');
      copiedTimerRef.current = window.setTimeout(() => {
        setCopiedProfile(false);
        copiedTimerRef.current = null;
      }, 2000);
    }
  };

  const handleSwitchProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (isSameActiveProfile) {
      setSyncMessage({
        text: `已使用「${state.settings.profileId}」。`,
        tone: 'ok',
      });
      return;
    }

    setSyncMessage(null);
    setIsSwitchingProfile(true);
    const result = await switchProfile(profileInput);
    setIsSwitchingProfile(false);

    if (!result.ok) {
      const msg = result.error ?? 'Profile 格式無效';
      setSyncMessage({ text: msg, tone: 'err' });
      onToast?.(msg, 'warning');
      return;
    }

    setProfileInput(result.profileId);
    const okMsg = `已切換至「${result.profileId}」`;
    setSyncMessage({ text: okMsg, tone: 'ok' });
    onToast?.(okMsg, 'success');
  };

  const handleSyncNow = async () => {
    setSyncMessage(null);
    setIsSyncingNow(true);
    pendingSyncCelebrateRef.current = true;
    const ok = await syncNow();
    setIsSyncingNow(false);

    if (ok) {
      const msg = '同步完成';
      setSyncMessage({ text: msg, tone: 'ok' });
      onToast?.(msg, 'success');
      if (
        pendingSyncCelebrateRef.current &&
        syncStatusRef.current.state === 'synced'
      ) {
        pendingSyncCelebrateRef.current = false;
        setSyncBurstKey((prev) => prev + 1);
        playSparkle();
      }
    } else {
      pendingSyncCelebrateRef.current = false;
      const msg = '未能連接雲端，進度已保留於本機。';
      setSyncMessage({ text: msg, tone: 'warn' });
      onToast?.(msg, 'warning');
    }
  };

  const handleAccentChange = (nextAccent: AccentLocale) => {
    if (nextAccent === state.settings.accent) return;
    playSwitch();
    updateSettings({ accent: nextAccent });
  };

  const handleSpeechRateChange = (nextRate: SpeechRate) => {
    if (nextRate === state.settings.speechRate) return;
    playSwitch();
    updateSettings({ speechRate: nextRate });
  };

  const handleProviderChange = (nextProvider: AiProvider) => {
    if (nextProvider === aiProvider) return;
    playSwitch();
    const currentDefault = DEFAULT_AI_MODELS[aiProvider];
    const nextModel =
      !aiModel.trim() || aiModel.trim() === currentDefault
        ? DEFAULT_AI_MODELS[nextProvider]
        : aiModel;
    setAiProvider(nextProvider);
    setAiModel(nextModel);
    setAiDirtyState(true);
    setAiSavedNotice(false);
  };

  const handleSaveAiSettings = (event?: FormEvent) => {
    event?.preventDefault();
    if (!aiDirtyRef.current) return;
    playTap();
    commitAiDraft('manual');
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
      text: '已匯出 JSON（不含 API Key）',
      tone: 'ok',
    });
    onToast?.('已匯出 JSON', 'success');
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const raw = await file.text();
      const res = importJson(raw);
      if (!res.ok) {
        const msg = res.error ?? '匯入失敗，請確認格式';
        setDataMessage({ text: msg, tone: 'err' });
        onToast?.(msg, 'error');
        return;
      }
      setAiDirtyState(false);
      const msg = '已還原備份';
      setDataMessage({ text: msg, tone: 'ok' });
      onToast?.(msg, 'success');
    } catch {
      const msg = '無法讀取檔案';
      setDataMessage({ text: msg, tone: 'err' });
      onToast?.(msg, 'error');
    }
  };

  const handleImportPaste = () => {
    const res = importJson(importText);
    if (!res.ok) {
      const msg = res.error ?? '匯入失敗，請檢查 JSON';
      setDataMessage({ text: msg, tone: 'err' });
      onToast?.(msg, 'error');
      return;
    }
    setAiDirtyState(false);
    setImportText('');
    const msg = '已匯入 JSON 備份';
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
      const msg = res.error ?? '重設失敗';
      setDataMessage({ text: msg, tone: 'err' });
      onToast?.(msg, 'error');
      return;
    }

    setAiDirtyState(false);
    setGeminiSkillName(DEFAULT_GEMINI_SKILL_NAME);
    setAiProvider('gemini');
    setAiModel(DEFAULT_AI_MODELS.gemini);
    setAiCustomBaseUrl('');
    if (shouldClearKey) {
      setAiApiKey('');
    }

    const keySuffix = shouldClearKey ? '（含 AI Key）' : '';
    const msg = res.cloudCleared
      ? `已清除本機及雲端進度${keySuffix}`
      : `已清除本機進度${keySuffix}`;
    setDataMessage({ text: msg, tone: res.cloudCleared ? 'ok' : 'warn' });
    onToast?.(msg, res.cloudCleared ? 'success' : 'info');
  };

  const modalFooter =
    activeTab === 'ai' ? (
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <div className="min-h-5">
          {aiDirty ? (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-status-warn-text"
            >
              未儲存變更
            </span>
          ) : aiSavedNotice ? (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1 text-sm font-medium text-status-ok-text"
            >
              <Check className="size-4" aria-hidden="true" />
              已儲存
            </span>
          ) : (
            <span className="text-xs text-ink-tertiary">已儲存</span>
          )}
        </div>
        <Button
          type="button"
          variant="primary"
          size="md"
          disabled={!aiDirty}
          onClick={() => handleSaveAiSettings()}
        >
          儲存設定
        </Button>
      </div>
    ) : undefined;

  const isSynced = syncStatus.state === 'synced';

  const handleTabChange = (next: SyncModalSection) => {
    if (next === activeTab) return;
    playSwitch();
    setSyncBurstKey(0);
    setTabDirection(
      SETTINGS_TAB_ORDER[next] > SETTINGS_TAB_ORDER[activeTab] ? 1 : -1,
    );
    setActiveTab(next);
    setConfirmResetOpen(false);
    setClearAiKeyOnReset(false);
  };

  const renderSyncTab = () => (
    <div className="rounded-[var(--radius-card)] bg-paper-recessed border border-hairline-subtle p-2.5 sm:p-3 space-y-2.5">
      {/* Grouped Card 1: Cloud Sync Status + Profile ID Switch */}
      <div className="rounded-[var(--radius-inner)] bg-paper-surface border border-hairline-subtle divide-y divide-hairline-subtle">
        <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Cloud
                className="size-4 shrink-0 text-ink-secondary"
                aria-hidden="true"
              />
              <span className="type-label text-ink-primary">同步狀態</span>
              <span
                className="relative inline-flex items-center"
                data-sync-badge="true"
              >
                <SparkleBurst
                  burstKey={isSynced ? syncBurstKey : 0}
                  tone="pine"
                  size={34}
                />
                <Badge tone={getSyncBadgeTone(syncStatus.state)} size="sm">
                  {syncStatus.label}
                </Badge>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 type-caption tabular-nums-data">
              <span>Profile：{state.settings.profileId}</span>
              {formattedLastSynced && <span>上次：{formattedLastSynced}</span>}
              {(syncStatus.pendingCount ?? 0) > 0 && (
                <span>待同步：{syncStatus.pendingCount}</span>
              )}
            </div>

            {syncStatus.errorMessage && (
              <p className="text-xs text-status-err-text">
                {syncStatus.errorMessage}
              </p>
            )}
          </div>

          <div className="shrink-0">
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
        </div>

        <form onSubmit={handleSwitchProfile} className="px-4 py-3.5 space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label
              htmlFor="sync-profile-id-input"
              className="block type-label text-ink-primary"
            >
              同步 Profile 代號
            </label>
            <span className="type-caption">英數字、_、-（≤48 字）</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              id="sync-profile-id-input"
              name="profileId"
              type="text"
              value={profileInput}
              onChange={(e) => setProfileInput(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="paul-ielts2027"
              className={`min-w-[10rem] flex-1 ${INPUT_CLASS}`}
            />
            <Button
              variant="secondary"
              size="icon"
              aria-label="複製目前同步代號"
              data-copy-state={copiedProfile ? 'copied' : 'idle'}
              onClick={handleCopyProfile}
            >
              <span className="relative inline-flex size-4 items-center justify-center">
                {IS_TEST_ENV ? (
                  copiedProfile ? (
                    <Check className="size-4 text-status-ok-text" aria-hidden="true" />
                  ) : (
                    <Copy className="size-4" aria-hidden="true" />
                  )
                ) : (
                  <AnimatePresence mode="popLayout" initial={false}>
                    <m.span
                      key={copiedProfile ? 'copied' : 'copy'}
                      initial={
                        reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }
                      }
                      transition={
                        reducedMotion ? TRANSITION_REDUCED : COPY_ICON_TRANSITION
                      }
                      className="inline-flex items-center justify-center"
                    >
                      {copiedProfile ? (
                        <Check
                          className="size-4 text-status-ok-text"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="size-4" aria-hidden="true" />
                      )}
                    </m.span>
                  </AnimatePresence>
                )}
              </span>
            </Button>
            <Button
              type="submit"
              variant="secondary"
              size="md"
              loading={isSwitchingProfile}
              disabled={isSameActiveProfile || !sanitizedProfileInput}
            >
              切換 Profile
            </Button>
          </div>
        </form>
      </div>

      <MotionCollapse open={Boolean(syncMessage)}>
        {visibleSyncMessage && (
          <p
            role="status"
            aria-live="polite"
            className={[
              'rounded-[var(--radius-inner)] border px-3.5 py-2.5 text-sm',
              visibleSyncMessage.tone === 'ok'
                ? 'bg-status-ok-bg border-status-ok-border text-status-ok-text'
                : visibleSyncMessage.tone === 'warn'
                  ? 'bg-status-warn-bg border-status-warn-border text-status-warn-text'
                  : 'bg-status-err-bg border-status-err-border text-status-err-text',
            ].join(' ')}
          >
            {visibleSyncMessage.text}
          </p>
        )}
      </MotionCollapse>

      {/* Grouped Card 2: Three-State Appearance Theme Switcher */}
      <div className="rounded-[var(--radius-inner)] bg-paper-surface border border-hairline-subtle px-4 py-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <span className="block type-label text-ink-primary">外觀主題</span>
            <p className="type-caption">
              切換溫潤淺色紙面、深色護眼或跟隨系統。
            </p>
          </div>
          <ThemeToggle
            value={state.settings.theme}
            onChange={(theme) => updateSettings({ theme })}
            compact={false}
          />
        </div>
      </div>

      {/* Grouped Card 3: Collapsible Supabase Schema Guide */}
      <details className="group rounded-[var(--radius-inner)] bg-paper-surface border border-hairline-subtle overflow-hidden">
        <summary
          className={[
            'ui-control flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm ui-hover-surface',
            isSynced
              ? 'font-medium text-ink-secondary'
              : 'font-medium text-ink-primary',
          ].join(' ')}
        >
          <span>
            {isSynced ? 'Supabase SQL' : 'Supabase 建表 SQL（首次設定）'}
          </span>
          <ChevronDown
            className="size-4 shrink-0 text-ink-muted transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="border-t border-hairline-subtle px-4 py-3.5 space-y-3 text-sm leading-relaxed text-ink-secondary">
          <p>
            貼上至 Supabase SQL Editor 執行（僅用{' '}
            <code className="rounded-[6px] bg-paper-recessed px-1.5 py-0.5 font-ipa text-xs text-ink-primary">
              ielts8_*
            </code>{' '}
            資料表）。
          </p>
          <div>
            <a
              href="/ielts8/supabase-schema.sql"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-paper-surface border border-hairline-strong shadow-[var(--shadow-card)] dark:shadow-none px-3.5 py-2 text-sm font-medium text-ink-primary ui-btn-secondary ui-pressable"
            >
              <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
              <span>開啟 supabase-schema.sql</span>
            </a>
          </div>
        </div>
      </details>
    </div>
  );

  const renderAiTab = () => (
    <form
      id="sync-ai-settings-form"
      noValidate
      onSubmit={handleSaveAiSettings}
      className="rounded-[var(--radius-card)] bg-paper-recessed border border-hairline-subtle p-2.5 sm:p-3 space-y-2.5"
    >
      {/* Grouped Card 1: Pronunciation Accent, Speech Rate & Audio Preview */}
      <div className="rounded-[var(--radius-inner)] bg-paper-surface border border-hairline-subtle divide-y divide-hairline-subtle">
        <div className="flex flex-col gap-2.5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <span className="block type-label text-ink-primary">口音</span>
            <p className="type-caption">英式優先播放高品質語音錄音。</p>
          </div>
          <div
            className={SEGMENTED_TRACK_CLASS}
            role="radiogroup"
            aria-label="英文發音口音"
          >
            {ACCENT_OPTIONS.map(([val, label], idx) => {
              const selected = state.settings.accent === val;
              return (
                <button
                  key={val}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => handleAccentChange(val)}
                  onKeyDown={(e) =>
                    handleRadioGroupKeyDown(
                      e,
                      ACCENT_OPTIONS,
                      idx,
                      handleAccentChange,
                    )
                  }
                  className={segmentedOptionClass(selected, 'flex-1 sm:flex-none')}
                >
                  {selected && (
                    <m.span
                      layoutId={IS_TEST_ENV ? undefined : 'settings-accent-pill'}
                      aria-hidden="true"
                      data-radio-pill="settings-accent-pill"
                      className={RADIO_PILL_CLASS}
                      transition={radioPillTransition}
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <span className="block type-label text-ink-primary">語速</span>
            <p className="type-caption">選擇常速或 0.85x 慢速聽寫練習。</p>
          </div>
          <div
            className={SEGMENTED_TRACK_CLASS}
            role="radiogroup"
            aria-label="語音朗讀速度"
          >
            {SPEECH_RATE_OPTIONS.map(([val, label], idx) => {
              const selected = state.settings.speechRate === val;
              return (
                <button
                  key={val}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => handleSpeechRateChange(val)}
                  onKeyDown={(e) =>
                    handleRadioGroupKeyDown(
                      e,
                      SPEECH_RATE_OPTIONS,
                      idx,
                      handleSpeechRateChange,
                    )
                  }
                  className={segmentedOptionClass(
                    selected,
                    'flex-1 sm:flex-none tabular-nums-data',
                  )}
                >
                  {selected && (
                    <m.span
                      layoutId={IS_TEST_ENV ? undefined : 'settings-rate-pill'}
                      aria-hidden="true"
                      data-radio-pill="settings-rate-pill"
                      className={RADIO_PILL_CLASS}
                      transition={radioPillTransition}
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <span className="block type-label text-ink-primary">試聽發音</span>
            <p className="type-caption">即時測試目前口音與語速設定。</p>
          </div>
          <div className="shrink-0">
            <span className="relative inline-flex">
              {isSpeaking && (
                <span
                  aria-hidden="true"
                  data-audio-ripple="true"
                  className="pointer-events-none absolute inset-0 rounded-[var(--radius-control)] border border-pine-solid/55 ui-audio-ripple motion-reduce:animate-none"
                />
              )}
              <Button
                variant={isSpeaking ? 'pine' : 'secondary'}
                size="sm"
                data-playing={isSpeaking ? 'true' : undefined}
                leftIcon={
                  isSpeaking ? (
                    <AudioWaveform
                      active
                      bars={3}
                      className="h-4 w-4 shrink-0"
                    />
                  ) : (
                    <Volume2 className="size-4" />
                  )
                }
                onClick={() =>
                  speak('Consistent daily mitigation builds lasting lexical precision.')
                }
              >
                試聽語音
              </Button>
            </span>
          </div>
        </div>
      </div>

      {/* Grouped Card 2: Keyless Mobile Gemini Skill & Remote MCP */}
      <div className="rounded-[var(--radius-inner)] bg-paper-surface border border-hairline-subtle p-4 space-y-4">
        <div className="space-y-1">
          <h3 className="type-label text-ink-primary">
            手機免費 Gemini 技能連動
          </h3>
          <p className="text-sm leading-relaxed text-ink-secondary">
            免 API Key 搭配手機 Gemini App 專屬技能與遠端 MCP，自動讀取學習進度並回寫批改紀錄。
          </p>
        </div>

        <div>
          <label
            htmlFor="gemini-skill-name-input"
            className="block type-label text-ink-primary mb-1.5"
          >
            Gemini 技能指令名稱
          </label>
          <input
            ref={geminiSkillInputRef}
            id="gemini-skill-name-input"
            name="geminiSkillName"
            type="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={geminiSkillName}
            onChange={(e) => {
              setGeminiSkillName(e.target.value);
              setAiDirtyState(true);
              setAiSavedNotice(false);
            }}
            placeholder={DEFAULT_GEMINI_SKILL_NAME}
            className={`w-full ${INPUT_CLASS}`}
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 type-caption">
            <span className="inline-flex items-center gap-1.5">
              <span>指令預覽：</span>
              <code className="rounded-full bg-pine-tint border border-pine-tint-border px-2 py-0.5 font-ipa text-xs text-pine-ink">
                /{resolvedGeminiSkillPreview}
              </code>
            </span>
            <span>會自動移除前導斜線（預設 {DEFAULT_GEMINI_SKILL_NAME}）</span>
          </div>
        </div>

        <div className="rounded-[var(--radius-control)] border border-hairline-subtle bg-paper-recessed px-3.5 py-3 space-y-2.5">
          <h4 className="type-label text-ink-primary">MCP 遠端直連說明</h4>
          <p className="text-sm leading-relaxed text-ink-secondary">
            於 Gemini App（
            <code className="rounded-[6px] bg-paper-surface px-1.5 py-0.5 font-ipa text-xs text-ink-primary">
              gemini.google.com/customize/connectors
            </code>
            ）連接{' '}
            <code className="rounded-[6px] bg-paper-surface px-1.5 py-0.5 font-ipa text-xs text-ink-primary">
              ielts8-mcp
            </code>{' '}
            遠端伺服器後，即可直接讀取個人學習進度與弱項詞彙，並自動寫回作文批改評語及口說練習紀錄。
          </p>
          <p className="type-caption">
            安全規範：請自行貼上個人專用 MCP 連接網址，本設定頁不會內建或儲存任何密鑰。
          </p>
          <div>
            <a
              href="https://gemini.google.com/customize/connectors"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-paper-surface border border-hairline-strong shadow-[var(--shadow-card)] dark:shadow-none px-3.5 py-2 text-sm font-medium text-ink-primary ui-btn-secondary ui-pressable"
            >
              <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
              <span>開啟 Gemini 連接器</span>
            </a>
          </div>
        </div>
      </div>

      {/* Grouped Card 3: Collapsed Advanced BYOK API Key Disclosure */}
      <details
        className="group rounded-[var(--radius-inner)] bg-paper-surface border border-hairline-subtle overflow-hidden"
        onToggle={(e) => {
          if (e.currentTarget.open) {
            requestAnimationFrame(() => {
              byokContentRef.current?.scrollIntoView?.({
                behavior: 'smooth',
                block: 'nearest',
              });
            });
          }
        }}
      >
        <summary className="ui-control flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-medium text-ink-primary ui-hover-surface">
          <span className="inline-flex min-w-0 flex-wrap items-center gap-2">
            <span>進階：自備 API Key 直連</span>
            {hasLocalApiKey && (
              <Badge tone="pine" size="sm">
                已設定
              </Badge>
            )}
          </span>
          <ChevronDown
            className="size-4 shrink-0 text-ink-muted transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div
          ref={byokContentRef}
          className="space-y-4 border-t border-hairline-subtle px-4 py-4"
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-0.5">
              <span className="block type-label text-ink-primary">
                AI 服務供應商
              </span>
              <p className="type-caption">週日產出頁一鍵直連批改。</p>
            </div>
            <div
              className={SEGMENTED_TRACK_CLASS}
              role="radiogroup"
              aria-label="AI 服務供應商"
            >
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
                    className={segmentedOptionClass(selected, 'flex-1 sm:flex-none')}
                  >
                    {selected && (
                      <m.span
                        layoutId={IS_TEST_ENV ? undefined : 'settings-provider-pill'}
                        aria-hidden="true"
                        data-radio-pill="settings-provider-pill"
                        className={RADIO_PILL_CLASS}
                        transition={radioPillTransition}
                      />
                    )}
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="ai-apikey-input"
              className="block type-label text-ink-primary mb-1.5"
            >
              本機 API Key（選填）
            </label>
            <div className="flex items-center gap-2">
              <input
                id="ai-apikey-input"
                name="aiApiKeyLocalOnly"
                type={showKey ? 'text' : 'password'}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={aiApiKey}
                onChange={(e) => {
                  setAiApiKey(e.target.value);
                  setAiDirtyState(true);
                  setAiSavedNotice(false);
                }}
                placeholder={aiProvider === 'gemini' ? 'AIza…' : 'sk-…'}
                className={`min-w-0 flex-1 ${INPUT_CLASS}`}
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
            <p className="mt-1.5 type-caption">僅存於本機，絕不上傳。</p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 border-t border-hairline-subtle pt-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ai-model-input"
                className="block type-label text-ink-primary mb-1.5"
              >
                模型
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
                  setAiDirtyState(true);
                  setAiSavedNotice(false);
                }}
                placeholder={DEFAULT_AI_MODELS[aiProvider]}
                className={`w-full ${INPUT_CLASS}`}
              />
            </div>

            <div>
              <label
                htmlFor="ai-custom-base-url-input"
                className="block type-label text-ink-primary mb-1.5"
              >
                自訂 Base URL（選填）
              </label>
              <input
                id="ai-custom-base-url-input"
                name="aiCustomBaseUrl"
                type="url"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={aiCustomBaseUrl}
                onChange={(e) => {
                  setAiCustomBaseUrl(e.target.value);
                  setAiDirtyState(true);
                  setAiSavedNotice(false);
                }}
                placeholder={
                  aiProvider === 'gemini'
                    ? 'https://generativelanguage.googleapis.com'
                    : 'https://api.openai.com/v1'
                }
                className={`w-full ${INPUT_CLASS}`}
              />
              <p className="mt-1.5 type-caption">留空則使用官方預設端點。</p>
            </div>
          </div>
        </div>
      </details>
    </form>
  );

  const renderDataTab = () => (
    <div className="rounded-[var(--radius-card)] bg-paper-recessed border border-hairline-subtle p-2.5 sm:p-3 space-y-2.5">
      {/* Grouped Card 1: Export & Import JSON Backup */}
      <div className="rounded-[var(--radius-inner)] bg-paper-surface border border-hairline-subtle divide-y divide-hairline-subtle">
        <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <h3 className="type-label text-ink-primary">匯出備份</h3>
            <p className="type-caption">
              下載學習進度、紀錄與作文草稿 JSON（不含 API Key）。
            </p>
          </div>
          <div className="shrink-0">
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Download className="size-4" />}
              onClick={handleExportJson}
            >
              下載 JSON 備份
            </Button>
          </div>
        </div>

        <div className="px-4 py-3.5 space-y-3.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-0.5">
              <h3 className="type-label text-ink-primary">匯入備份</h3>
              <p className="type-caption">
                選擇 JSON 備份檔，或直接於下方貼上備份內容還原。
              </p>
            </div>
            <div className="shrink-0">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] bg-paper-surface border border-hairline-strong shadow-[var(--shadow-card)] dark:shadow-none px-4 py-2 text-sm font-medium text-ink-primary ui-btn-secondary ui-pressable focus-within:outline-2 focus-within:outline-[var(--focus-ring)] focus-within:outline-offset-2">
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
          </div>

          <div>
            <label
              htmlFor="import-json-paste"
              className="block type-caption mb-1.5"
            >
              貼上 JSON
            </label>
            <textarea
              id="import-json-paste"
              rows={3}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"schema": "ielts8-backup-v1", …}'
              className="w-full rounded-[var(--radius-control)] bg-paper-canvas border border-hairline-default p-3 font-ipa text-base text-ink-primary"
            />
            <div className="mt-2 flex justify-end">
              <Button
                variant="secondary"
                size="sm"
                disabled={!importText.trim()}
                onClick={handleImportPaste}
              >
                匯入
              </Button>
            </div>
          </div>
        </div>
      </div>

      <MotionCollapse open={Boolean(dataMessage)}>
        {visibleDataMessage && (
          <p
            role="status"
            aria-live="polite"
            className={[
              'rounded-[var(--radius-inner)] border px-3.5 py-2.5 text-sm',
              visibleDataMessage.tone === 'ok'
                ? 'bg-status-ok-bg border-status-ok-border text-status-ok-text'
                : visibleDataMessage.tone === 'warn'
                  ? 'bg-status-warn-bg border-status-warn-border text-status-warn-text'
                  : 'bg-status-err-bg border-status-err-border text-status-err-text',
            ].join(' ')}
          >
            {visibleDataMessage.text}
          </p>
        )}
      </MotionCollapse>

      {/* Independent High-Alert Danger Card: Two-Step Inline Confirmation (ZERO nested modal!) */}
      <div className="rounded-[var(--radius-inner)] bg-paper-surface border border-status-err-border p-4 space-y-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <h3 className="type-label text-status-err-text">清空全部資料</h3>
            <p className="text-sm text-ink-secondary">
              清除「{state.settings.profileId}」本機及雲端所有學習進度與紀錄。
            </p>
          </div>

          {!confirmResetOpen && (
            <div className="shrink-0">
              <Button
                variant="danger"
                size="md"
                leftIcon={<AlertTriangle className="size-4" />}
                onClick={() => setConfirmResetOpen(true)}
              >
                重設個人進度
              </Button>
            </div>
          )}
        </div>

        <MotionCollapse open={confirmResetOpen}>
          <div
            ref={resetConfirmRef}
            role="alert"
            className="rounded-[var(--radius-control)] bg-status-err-bg border border-status-err-border p-3.5 space-y-3"
          >
            <p className="text-sm font-medium text-status-err-text">
              永久清除「{state.settings.profileId}」所有進度與紀錄？此動作無法復原。
            </p>
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-ink-primary">
              <input
                type="checkbox"
                checked={clearAiKeyOnReset}
                onChange={(e) => setClearAiKeyOnReset(e.target.checked)}
                className="size-4 shrink-0 accent-[var(--status-err-solid)]"
              />
              <span>同時清除本機 AI Key</span>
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
        </MotionCollapse>
      </div>
    </div>
  );

  const activePanelContent =
    activeTab === 'sync'
      ? renderSyncTab()
      : activeTab === 'ai'
        ? renderAiTab()
        : renderDataTab();

  return (
    <Modal
      open={open}
      onClose={handleModalClose}
      title="設定"
      size="lg"
      footer={modalFooter}
      initialFocusRef={initialSection === 'ai' ? geminiSkillInputRef : undefined}
    >
      <div className="space-y-4">
        <Tabs
          items={SETTINGS_TABS}
          value={activeTab}
          onChange={handleTabChange}
          ariaLabel="設定分頁"
          variant="segmented"
          fullWidth
        />

        {IS_TEST_ENV ? (
          <div data-settings-panel={activeTab}>{activePanelContent}</div>
        ) : (
          <div className="relative overflow-x-clip">
            <AnimatePresence mode="popLayout" initial={false} custom={tabDirection}>
              <SettingsTabPanel
                key={activeTab}
                section={activeTab}
                direction={tabDirection}
                variants={
                  reducedMotion
                    ? VIEW_SWAP_REDUCED_VARIANTS
                    : SETTINGS_TAB_SWAP_VARIANTS
                }
              >
                {activePanelContent}
              </SettingsTabPanel>
            </AnimatePresence>
          </div>
        )}
      </div>
    </Modal>
  );
}
