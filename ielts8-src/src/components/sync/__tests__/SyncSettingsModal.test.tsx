import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import * as soundFx from '../../../lib/soundFx';
import {
  AI_KEY_STORAGE_KEY,
  createDefaultAppState,
  createDefaultSettings,
  exportStateJson,
  loadLocalState,
  normalizeAiCustomBaseUrl,
  normalizeGeminiSkillName,
  parseImportedStateJson,
  saveLocalState,
  stateStorageKey,
} from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import {
  SETTINGS_TAB_SWAP_VARIANTS,
  SyncSettingsModal,
} from '../SyncSettingsModal';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function createOfflineSupabaseMock(): SupabaseClient {
  return {
    from() {
      return {
        select() {
          const chain = {
            eq: () => chain,
            order: () => chain,
            then: (resolve: (val: { data: unknown[]; error: null }) => void) =>
              Promise.resolve({ data: [], error: null }).then(resolve),
          };
          return chain;
        },
        upsert: async () => ({ error: null }),
        delete: () => ({
          eq: () => ({
            then: (r: (v: { error: null }) => void) =>
              Promise.resolve({ error: null }).then(r),
          }),
        }),
      };
    },
    channel() {
      const ch = { on: () => ch, subscribe: () => ch };
      return ch;
    },
    removeChannel: async () => 'ok',
  } as unknown as SupabaseClient;
}

describe('SyncSettingsModal', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    setSupabaseClientOverride(createOfflineSupabaseMock());
  });

  afterEach(() => {
    cleanup();
    setSupabaseClientOverride(null);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders single-layer modal tabs, toggles local API key visibility, and confirms reset inline without nested modals', async () => {
    const state = createDefaultAppState('default');
    state.settings.aiApiKeyLocalOnly = 'secret-key-123';
    state.starredIds = ['v001'];
    saveLocalState(state);

    const onToast = vi.fn();
    render(
      <AppStoreProvider>
        <SyncSettingsModal
          open
          onClose={vi.fn()}
          initialSection="ai"
          onToast={onToast}
        />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // Opens directly to AI tab; BYOK <details> is collapsed by default
    const summaryEl = screen.getByText('進階：自備 API Key 直連').closest('summary');
    const byokDetails = summaryEl?.closest('details') as HTMLDetailsElement | null;
    expect(byokDetails).toBeTruthy();
    expect(byokDetails?.open).toBe(false);

    fireEvent.click(summaryEl!);
    expect(byokDetails?.open).toBe(true);

    const keyInput = screen.getByLabelText('本機 API Key（選填）') as HTMLInputElement;
    expect(keyInput.type).toBe('password');
    expect(
      screen.getByText('僅存於本機，絕不上傳。'),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '顯示 API Key' }));
    expect(keyInput.type).toBe('text');

    // Switch to Sync tab and verify SQL link
    fireEvent.click(screen.getByRole('tab', { name: '雲端同步' }));
    const sqlLink = screen.getByRole('link', { name: '開啟 supabase-schema.sql' });
    expect(sqlLink.getAttribute('href')).toBe('/ielts8/supabase-schema.sql');

    // Switch to Data tab and verify two-step inline confirmation (strictly 1 dialog in DOM)
    fireEvent.click(screen.getByRole('tab', { name: '備份與重設' }));
    fireEvent.click(screen.getByRole('button', { name: '重設個人進度' }));

    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.getByRole('button', { name: '確認永久清除' })).toBeTruthy();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '確認永久清除' }));
      await Promise.resolve();
    });

    expect(onToast).toHaveBeenCalled();
    // By default local AI key is preserved unless opt-in checkbox is ticked
    expect(localStorage.getItem(AI_KEY_STORAGE_KEY)).toBe('secret-key-123');
  });

  it('never bounces back to Sync tab when saving AI key/provider or switching profiles, and flushes unsaved AI key on Escape', async () => {
    const state = createDefaultAppState('default');
    saveLocalState(state);

    const onClose = vi.fn();
    const onToast = vi.fn();

    render(
      <AppStoreProvider>
        <SyncSettingsModal
          open
          onClose={onClose}
          initialSection="sync"
          onToast={onToast}
        />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // Switch Profile button disabled when unchanged
    const switchBtn = screen.getByRole('button', { name: '切換 Profile' }) as HTMLButtonElement;
    expect(switchBtn.disabled).toBe(true);

    // Switch to a new profile and verify status banner stays visible (no useEffect wipe)
    const profileInput = screen.getByLabelText(/同步 Profile 代號/) as HTMLInputElement;
    fireEvent.change(profileInput, { target: { value: 'ipad-2027' } });
    expect(switchBtn.disabled).toBe(false);
    await act(async () => {
      fireEvent.click(switchBtn);
      await Promise.resolve();
    });
    expect(screen.getByText('已切換至「ipad-2027」')).toBeTruthy();

    // Switch to AI tab, expand BYOK disclosure, select OpenAI, type key, blur, click pinned footer Save -> MUST stay on AI tab with 已儲存 visible!
    const aiTab = screen.getByRole('tab', { name: '發音與 AI' });
    fireEvent.click(aiTab);
    expect(aiTab.getAttribute('aria-selected')).toBe('true');

    const byokSummary = screen.getByText('進階：自備 API Key 直連').closest('summary');
    expect((byokSummary?.closest('details') as HTMLDetailsElement | null)?.open).toBe(false);
    fireEvent.click(byokSummary!);

    fireEvent.click(screen.getByRole('radio', { name: 'OpenAI' }));
    expect(aiTab.getAttribute('aria-selected')).toBe('true');

    const keyInput = screen.getByLabelText('本機 API Key（選填）') as HTMLInputElement;
    fireEvent.change(keyInput, { target: { value: 'sk-test-secret-12345' } });
    fireEvent.blur(keyInput);
    expect(aiTab.getAttribute('aria-selected')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: '儲存設定' }));
    expect(aiTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('已儲存')).toBeTruthy();
    expect(localStorage.getItem(AI_KEY_STORAGE_KEY)).toBe('sk-test-secret-12345');

    // Radiogroup ArrowRight + roving tabindex works on Accent & Provider
    const ukRadio = screen.getByRole('radio', { name: '英式 en-GB' });
    const usRadio = screen.getByRole('radio', { name: '美式 en-US' });
    expect(ukRadio.getAttribute('tabindex')).toBe('0');
    expect(usRadio.getAttribute('tabindex')).toBe('-1');
    fireEvent.keyDown(ukRadio, { key: 'ArrowRight' });
    expect(usRadio.getAttribute('aria-checked')).toBe('true');
    expect(usRadio.getAttribute('tabindex')).toBe('0');

    // Typing a new key and pressing Escape flushes the draft on close instead of losing it
    fireEvent.change(keyInput, { target: { value: 'sk-escape-flushed-999' } });
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(AI_KEY_STORAGE_KEY)).toBe('sk-escape-flushed-999');
  });

  it('clears local AI key when opt-in checkbox is ticked during two-step inline reset', async () => {
    const state = createDefaultAppState('default');
    state.settings.aiApiKeyLocalOnly = 'sk-wipe-me-555';
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <SyncSettingsModal open onClose={vi.fn()} initialSection="data" />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole('button', { name: '重設個人進度' }));
    const clearKeyCheckbox = screen.getByRole('checkbox', {
      name: /同時清除本機 AI Key/,
    }) as HTMLInputElement;
    expect(clearKeyCheckbox.checked).toBe(false);
    fireEvent.click(clearKeyCheckbox);
    expect(clearKeyCheckbox.checked).toBe(true);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '確認永久清除' }));
      await Promise.resolve();
    });

    expect(localStorage.getItem(AI_KEY_STORAGE_KEY)).toBeNull();
  });

  it('renders Gemini Skill section with live slash preview & MCP guide, normalizes and persists geminiSkillName', async () => {
    const state = createDefaultAppState('default');
    saveLocalState(state);

    const onClose = vi.fn();
    const onToast = vi.fn();

    render(
      <AppStoreProvider>
        <SyncSettingsModal
          open
          onClose={onClose}
          initialSection="ai"
          onToast={onToast}
        />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // Primary section heading & MCP guidance visible without opening BYOK disclosure
    expect(screen.getByText('手機免費 Gemini 技能連動')).toBeTruthy();
    expect(screen.getByText('MCP 遠端直連說明')).toBeTruthy();
    expect(screen.getByText(/gemini\.google\.com\/customize\/connectors/)).toBeTruthy();
    expect(screen.getByText(/ielts8-mcp/)).toBeTruthy();

    const skillInput = screen.getByLabelText('Gemini 技能指令名稱') as HTMLInputElement;
    expect(skillInput.value).toBe('ielts8-examiner');
    expect(screen.getByText('/ielts8-examiner')).toBeTruthy();

    // Live preview strips leading slash & whitespace while editing
    fireEvent.change(skillInput, { target: { value: '  /ielts8-coach  ' } });
    expect(screen.getByText('/ielts8-coach')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '儲存設定' }));
    expect(screen.getByText('已儲存')).toBeTruthy();
    expect(skillInput.value).toBe('ielts8-coach');
    expect(loadLocalState('default').settings.geminiSkillName).toBe('ielts8-coach');

    // Clearing to whitespace/slashes falls back to ielts8-examiner and flushes on Escape
    fireEvent.change(skillInput, { target: { value: '  ///  ' } });
    expect(screen.getByText('/ielts8-examiner')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(loadLocalState('default').settings.geminiSkillName).toBe('ielts8-examiner');
  });

  it('keeps BYOK <details> collapsed by default even when configured and saves/flushes aiCustomBaseUrl', async () => {
    const state = createDefaultAppState('default');
    state.settings.aiApiKeyLocalOnly = 'sk-existing-key';
    state.settings.aiCustomBaseUrl = 'https://initial.proxy.example/v1';
    saveLocalState(state);

    const onClose = vi.fn();
    render(
      <AppStoreProvider>
        <SyncSettingsModal open onClose={onClose} initialSection="ai" />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const summaryEl = screen.getByText('進階：自備 API Key 直連').closest('summary');
    const detailsEl = summaryEl?.closest('details') as HTMLDetailsElement;
    expect(detailsEl.open).toBe(false);

    fireEvent.click(summaryEl!);
    expect(detailsEl.open).toBe(true);

    const baseUrlInput = screen.getByLabelText('自訂 Base URL（選填）') as HTMLInputElement;
    expect(baseUrlInput.value).toBe('https://initial.proxy.example/v1');

    fireEvent.change(baseUrlInput, {
      target: { value: '  https://openrouter.ai/api/v1  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: '儲存設定' }));

    expect(baseUrlInput.value).toBe('https://openrouter.ai/api/v1');
    expect(loadLocalState('default').settings.aiCustomBaseUrl).toBe(
      'https://openrouter.ai/api/v1',
    );

    // Edit base URL and close via Escape -> flushes trimmed value
    fireEvent.change(baseUrlInput, {
      target: { value: '  https://gateway.example.net/v2  ' },
    });
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(loadLocalState('default').settings.aiCustomBaseUrl).toBe(
      'https://gateway.example.net/v2',
    );
  });

  it('tracks explicit aiDirty footer state (未儲存變更 / 已儲存), disables save when clean, emits toast on close-flush, and scrolls BYOK fields on toggle', async () => {
    const state = createDefaultAppState('default');
    saveLocalState(state);

    const onClose = vi.fn();
    const onToast = vi.fn();
    const scrollSpy = vi.fn();
    const origScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollSpy;

    try {
      render(
        <AppStoreProvider>
          <SyncSettingsModal
            open
            onClose={onClose}
            initialSection="ai"
            onToast={onToast}
          />
        </AppStoreProvider>,
      );

      await act(async () => {
        await Promise.resolve();
      });

      const saveBtn = screen.getByRole('button', { name: '儲存設定' }) as HTMLButtonElement;
      expect(saveBtn.disabled).toBe(true);
      expect(screen.getByText('已儲存')).toBeTruthy();

      // Expanding BYOK <details> scrolls expanded fields gently into view
      const byokDetails = screen
        .getByText('進階：自備 API Key 直連')
        .closest('details') as HTMLDetailsElement;
      scrollSpy.mockClear();
      byokDetails.open = true;
      fireEvent(byokDetails, new Event('toggle'));
      await act(async () => {
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      });
      expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'smooth', block: 'nearest' });

      // Editing skill name marks dirty -> enables Save and shows 未儲存變更
      const skillInput = screen.getByLabelText('Gemini 技能指令名稱') as HTMLInputElement;
      fireEvent.change(skillInput, { target: { value: 'dirty-skill-esc' } });
      expect(saveBtn.disabled).toBe(false);
      expect(screen.getByText('未儲存變更')).toBeTruthy();

      // Closing via Escape flushes edit AND emits explicit toast
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onToast).toHaveBeenCalledWith('已自動儲存 AI 設定', 'info');
      expect(loadLocalState('default').settings.geminiSkillName).toBe('dirty-skill-esc');
    } finally {
      Element.prototype.scrollIntoView = origScrollIntoView;
    }
  });

  it('hydrates legacy localStorage snapshots safely and normalizes geminiSkillName and aiCustomBaseUrl', () => {
    expect(createDefaultSettings('p1')).toMatchObject({
      geminiSkillName: 'ielts8-examiner',
      aiCustomBaseUrl: '',
    });

    expect(normalizeGeminiSkillName(undefined)).toBe('ielts8-examiner');
    expect(normalizeGeminiSkillName('   ')).toBe('ielts8-examiner');
    expect(normalizeGeminiSkillName('///')).toBe('ielts8-examiner');
    expect(normalizeGeminiSkillName('  /my-examiner  ')).toBe('my-examiner');
    expect(normalizeGeminiSkillName(42)).toBe('ielts8-examiner');

    expect(normalizeAiCustomBaseUrl(undefined)).toBe('');
    expect(normalizeAiCustomBaseUrl('   ')).toBe('');
    expect(normalizeAiCustomBaseUrl('  https://api.proxy.test/v1  ')).toBe(
      'https://api.proxy.test/v1',
    );
    expect(normalizeAiCustomBaseUrl(null)).toBe('');

    // Simulate legacy snapshot written before geminiSkillName and aiCustomBaseUrl existed
    localStorage.setItem(
      stateStorageKey('legacy-user'),
      JSON.stringify({
        progress: {},
        dailyLogs: {},
        writings: [],
        checkins: {},
        settings: {
          profileId: 'legacy-user',
          theme: 'dark',
          accent: 'en-US',
          speechRate: 0.85,
          aiProvider: 'openai',
          aiModel: 'gpt-4o',
        },
        starredIds: ['v002'],
      }),
    );

    const hydrated = loadLocalState('legacy-user');
    expect(hydrated.settings.theme).toBe('dark');
    expect(hydrated.settings.accent).toBe('en-US');
    expect(hydrated.settings.speechRate).toBe(0.85);
    expect(hydrated.settings.aiProvider).toBe('openai');
    expect(hydrated.settings.aiModel).toBe('gpt-4o');
    expect(hydrated.settings.geminiSkillName).toBe('ielts8-examiner');
    expect(hydrated.settings.aiCustomBaseUrl).toBe('');

    // Save custom values and verify export/import round-trip preserves them without leaking API key
    hydrated.settings.geminiSkillName = '/custom-tutor ';
    hydrated.settings.aiCustomBaseUrl = '  https://custom.endpoint/v1  ';
    hydrated.settings.aiApiKeyLocalOnly = 'sk-never-export';
    saveLocalState(hydrated);

    const reloaded = loadLocalState('legacy-user');
    expect(reloaded.settings.geminiSkillName).toBe('custom-tutor');
    expect(reloaded.settings.aiCustomBaseUrl).toBe('https://custom.endpoint/v1');

    const exported = exportStateJson(reloaded);
    expect(exported).not.toContain('sk-never-export');
    const imported = parseImportedStateJson(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.settings.geminiSkillName).toBe('custom-tutor');
      expect(imported.state.settings.aiCustomBaseUrl).toBe('https://custom.endpoint/v1');
      expect(imported.state.settings.aiApiKeyLocalOnly).toBe('');
    }
  });

  it('uses soft capsule segmented tabs, hosts the 3-state ThemeToggle in Sync tab, and isolates Danger Zone reset in a high-alert card', async () => {
    const state = createDefaultAppState('default');
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <SyncSettingsModal open onClose={vi.fn()} initialSection="sync" />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // Segmented capsule tab track (not legacy underline border-b track)
    const tablist = screen.getByRole('tablist', { name: '設定分頁' });
    expect(tablist.className).toContain('bg-paper-recessed');
    expect(tablist.className).toContain('rounded-[var(--radius-inner)]');

    // Sync tab contains the 3-state appearance theme switcher and updates persisted theme
    const themeGroup = screen.getByRole('radiogroup', { name: '外觀模式' });
    expect(themeGroup).toBeTruthy();
    const darkRadio = screen.getByRole('radio', { name: '深色' });
    fireEvent.click(darkRadio);
    expect(darkRadio.getAttribute('aria-checked')).toBe('true');
    expect(loadLocalState('default').settings.theme).toBe('dark');

    // Data tab highlights 清空全部資料 inside an independent error-bordered card
    fireEvent.click(screen.getByRole('tab', { name: '備份與重設' }));
    const dangerHeading = screen.getByText('清空全部資料');
    expect(dangerHeading.closest('div.border-status-err-border')).toBeTruthy();
  });

  it('animates 3 independent segmented radio pills, collapses danger confirmation on tab switch, preserves initialFocusRef, and morphs copy icon', async () => {
    const state = createDefaultAppState('default');
    saveLocalState(state);

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const onToast = vi.fn();
    render(
      <AppStoreProvider>
        <SyncSettingsModal
          open
          onClose={vi.fn()}
          initialSection="ai"
          onToast={onToast}
        />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    });

    // 1. initialFocusRef focuses Gemini skill input cleanly without being blocked by tab transition
    const skillInput = screen.getByLabelText('Gemini 技能指令名稱');
    expect(document.activeElement).toBe(skillInput);
    expect(document.querySelectorAll('[data-settings-panel]')).toHaveLength(1);

    // 2. Three RadioGroups each own an independent sliding pill indicator
    const ukRadio = screen.getByRole('radio', { name: '英式 en-GB' });
    const usRadio = screen.getByRole('radio', { name: '美式 en-US' });
    expect(ukRadio.querySelector('[data-radio-pill="settings-accent-pill"]')).not.toBeNull();
    expect(usRadio.querySelector('[data-radio-pill="settings-accent-pill"]')).toBeNull();
    fireEvent.click(usRadio);
    expect(ukRadio.querySelector('[data-radio-pill="settings-accent-pill"]')).toBeNull();
    expect(usRadio.querySelector('[data-radio-pill="settings-accent-pill"]')).not.toBeNull();

    const rateNormal = screen.getByRole('radio', { name: '1.0x' });
    const rateSlow = screen.getByRole('radio', { name: '0.85x' });
    expect(rateNormal.querySelector('[data-radio-pill="settings-rate-pill"]')).not.toBeNull();
    fireEvent.click(rateSlow);
    expect(rateNormal.querySelector('[data-radio-pill="settings-rate-pill"]')).toBeNull();
    expect(rateSlow.querySelector('[data-radio-pill="settings-rate-pill"]')).not.toBeNull();

    fireEvent.click(screen.getByText('進階：自備 API Key 直連').closest('summary')!);
    const geminiRadio = screen.getByRole('radio', { name: 'Gemini' });
    const openaiRadio = screen.getByRole('radio', { name: 'OpenAI' });
    expect(geminiRadio.querySelector('[data-radio-pill="settings-provider-pill"]')).not.toBeNull();
    fireEvent.click(openaiRadio);
    expect(geminiRadio.querySelector('[data-radio-pill="settings-provider-pill"]')).toBeNull();
    expect(openaiRadio.querySelector('[data-radio-pill="settings-provider-pill"]')).not.toBeNull();

    // 3. Expanding danger confirmation then switching tabs collapses it immediately without duplicate panels
    fireEvent.click(screen.getByRole('tab', { name: '備份與重設' }));
    expect(document.querySelectorAll('[data-settings-panel]')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: '重設個人進度' }));
    expect(screen.getByRole('button', { name: '確認永久清除' })).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: '雲端同步' }));
    expect(document.querySelectorAll('[data-settings-panel]')).toHaveLength(1);
    fireEvent.click(screen.getByRole('tab', { name: '備份與重設' }));
    expect(screen.queryByRole('button', { name: '確認永久清除' })).toBeNull();

    // 4. Sync tab copy button morphs Copy -> Check state cleanly and emits toast
    fireEvent.click(screen.getByRole('tab', { name: '雲端同步' }));
    const copyBtn = screen.getByRole('button', { name: '複製目前同步代號' });
    expect(copyBtn.getAttribute('data-copy-state')).toBe('idle');
    await act(async () => {
      fireEvent.click(copyBtn);
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith('default');
    expect(copyBtn.getAttribute('data-copy-state')).toBe('copied');
    expect(onToast).toHaveBeenCalledWith('已複製 Profile', 'success');

    // 5. Interruptibility guard: exit variant never injects sticky inline pointerEvents: 'none'
    //    (exiting pointer-events are controlled purely via useIsPresent() className so rapid A -> B -> A stays clickable)
    const exitResolver = SETTINGS_TAB_SWAP_VARIANTS.exit as (dir: number) => Record<string, unknown>;
    expect(exitResolver(1)).not.toHaveProperty('pointerEvents');
    expect(exitResolver(-1)).not.toHaveProperty('pointerEvents');

    fireEvent.click(screen.getByRole('tab', { name: '發音與 AI' }));
    fireEvent.click(screen.getByRole('tab', { name: '雲端同步' }));
    const activePanel = document.querySelector('[data-settings-panel="sync"]') as HTMLElement;
    expect(activePanel).not.toBeNull();
    expect(activePanel.className).not.toContain('pointer-events-none');
    expect(activePanel.style.pointerEvents).not.toBe('none');
    expect(screen.getByRole('button', { name: '立即同步' })).toBeTruthy();
  });

  it('triggers soundFx on tabs, 3 segmented radio groups, copy & save, celebrates synced status with pine SparkleBurst, and renders 3-bar AudioWaveform during speech preview', async () => {
    const state = createDefaultAppState('default');
    saveLocalState(state);

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    class FakePreviewUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: SpeechSynthesisVoice | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    const spokenUtterances: FakePreviewUtterance[] = [];
    vi.stubGlobal('SpeechSynthesisUtterance', FakePreviewUtterance);
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [
        {
          name: 'Serena (Enhanced)',
          voiceURI: 'Serena (Enhanced)',
          lang: 'en-GB',
          default: true,
          localService: true,
        } satisfies SpeechSynthesisVoice,
      ],
      cancel: vi.fn(),
      resume: vi.fn(),
      speak: vi.fn((u: FakePreviewUtterance) => {
        spokenUtterances.push(u);
      }),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      onvoiceschanged: null,
    });

    const tapSpy = vi.spyOn(soundFx, 'playTap').mockImplementation(() => {});
    const switchSpy = vi.spyOn(soundFx, 'playSwitch').mockImplementation(() => {});
    const sparkleSpy = vi.spyOn(soundFx, 'playSparkle').mockImplementation(() => {});

    render(
      <AppStoreProvider>
        <SyncSettingsModal open onClose={vi.fn()} initialSection="sync" />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    // 1. Background mount sync settles to 已同步 without firing manual-sync sparkle or chime
    const syncBadgeSlot = document.querySelector('[data-sync-badge="true"]');
    expect(syncBadgeSlot).not.toBeNull();
    expect(syncBadgeSlot?.textContent).toContain('已同步');
    expect(syncBadgeSlot?.querySelector('[data-sparkle-burst="true"]')).toBeNull();
    expect(sparkleSpy).toHaveBeenCalledTimes(0);

    // 2. Clicking "立即同步" and completing into 已同步 blooms pine SparkleBurst + playSparkle()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '立即同步' }));
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(sparkleSpy).toHaveBeenCalledTimes(1);
    const syncPineBurst = document
      .querySelector('[data-sync-badge="true"]')
      ?.querySelector('[data-sparkle-burst="true"][data-tone="pine"]');
    expect(syncPineBurst).not.toBeNull();
    expect(syncPineBurst?.querySelectorAll('[data-sparkle-ray]')).toHaveLength(6);

    // 3. Copy profile button plays playTap()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '複製目前同步代號' }));
      await Promise.resolve();
    });
    expect(tapSpy).toHaveBeenCalledTimes(1);

    // 4. Switching between the 3 settings tabs triggers playSwitch() once per change
    fireEvent.click(screen.getByRole('tab', { name: '發音與 AI' }));
    expect(switchSpy).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('tab', { name: '發音與 AI' }));
    expect(switchSpy).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('tab', { name: '備份與重設' }));
    expect(switchSpy).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('tab', { name: '發音與 AI' }));
    expect(switchSpy).toHaveBeenCalledTimes(3);

    // 5. All 3 Segmented RadioGroups (Accent / Speech Rate / AI Provider) trigger playSwitch()
    fireEvent.click(screen.getByRole('radio', { name: '美式 en-US' }));
    expect(switchSpy).toHaveBeenCalledTimes(4);
    fireEvent.click(screen.getByRole('radio', { name: '美式 en-US' }));
    expect(switchSpy).toHaveBeenCalledTimes(4);

    fireEvent.click(screen.getByRole('radio', { name: '0.85x' }));
    expect(switchSpy).toHaveBeenCalledTimes(5);

    fireEvent.click(screen.getByText('進階：自備 API Key 直連').closest('summary')!);
    fireEvent.click(screen.getByRole('radio', { name: 'OpenAI' }));
    expect(switchSpy).toHaveBeenCalledTimes(6);

    // 6. Save AI settings button triggers playTap()
    fireEvent.click(screen.getByRole('button', { name: '儲存設定' }));
    expect(tapSpy).toHaveBeenCalledTimes(2);

    // 7. Audio preview button renders active 3-bar AudioWaveform + .ui-audio-ripple while speaking
    const previewBtn = screen.getByRole('button', { name: '試聽語音' });
    expect(previewBtn.querySelector('[data-audio-waveform="true"]')).toBeNull();
    expect(previewBtn.getAttribute('data-playing')).toBeNull();

    act(() => {
      fireEvent.click(previewBtn);
    });
    expect(spokenUtterances).toHaveLength(1);
    expect(previewBtn.getAttribute('data-playing')).toBe('true');
    const previewWave = previewBtn.querySelector(
      '[data-audio-waveform="true"][data-active="true"]',
    );
    expect(previewWave).not.toBeNull();
    expect(previewWave?.querySelectorAll('[data-waveform-bar]')).toHaveLength(3);
    expect(previewBtn.parentElement?.querySelector('.ui-audio-ripple')).not.toBeNull();

    act(() => {
      spokenUtterances[0].onend?.();
    });
    expect(previewBtn.getAttribute('data-playing')).toBeNull();
    expect(previewBtn.querySelector('[data-audio-waveform="true"]')).toBeNull();
    expect(previewBtn.parentElement?.querySelector('.ui-audio-ripple')).toBeNull();
  });

  it('does not trigger sync sparkle or chime when manual sync fails offline', async () => {
    const state = createDefaultAppState('default');
    saveLocalState(state);

    const failingClient = {
      from() {
        return {
          select() {
            const chain = {
              eq: () => chain,
              order: () => chain,
              then: (
                resolve: (val: {
                  data: null;
                  error: { message: string };
                }) => void,
              ) =>
                Promise.resolve({
                  data: null,
                  error: { message: 'Failed to fetch' },
                }).then(resolve),
            };
            return chain;
          },
          upsert: async () => ({ error: { message: 'Failed to fetch' } }),
          delete: () => ({
            eq: () => ({
              then: (r: (v: { error: { message: string } }) => void) =>
                Promise.resolve({ error: { message: 'Failed to fetch' } }).then(r),
            }),
          }),
        };
      },
      channel() {
        const ch = { on: () => ch, subscribe: () => ch };
        return ch;
      },
      removeChannel: async () => 'ok',
    } as unknown as SupabaseClient;

    setSupabaseClientOverride(failingClient);
    const sparkleSpy = vi.spyOn(soundFx, 'playSparkle').mockImplementation(() => {});

    render(
      <AppStoreProvider>
        <SyncSettingsModal open onClose={vi.fn()} initialSection="sync" />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '立即同步' }));
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(sparkleSpy).toHaveBeenCalledTimes(0);
    expect(
      document
        .querySelector('[data-sync-badge="true"]')
        ?.querySelector('[data-sparkle-burst="true"]'),
    ).toBeNull();
  });

  it('flattens all 3 tabs to 2 layers, aligns mobile action buttons & profile grid, and unifies dark segmented pills', async () => {
    const state = createDefaultAppState('default');
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <SyncSettingsModal open onClose={vi.fn()} initialSection="sync" />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // SH-2 / E-06: Settings Tabs active pill uses dark:bg-paper-hover + dark:border-hairline-default
    const syncTab = screen.getByRole('tab', { name: '雲端同步' });
    const tabPill = syncTab.querySelector('[data-tab-indicator="segmented"]') as HTMLElement;
    expect(tabPill.className).toContain('dark:bg-paper-hover');
    expect(tabPill.className).toContain('dark:border-hairline-default');

    // E-02: Sync tab removes legacy recessed outer card shell and stacks single-layer cards with space-y-3.5
    const syncPanel = document.querySelector('[data-settings-panel="sync"]') as HTMLElement;
    const syncRoot = syncPanel.firstElementChild as HTMLElement;
    expect(syncRoot.className).toContain('space-y-3.5');
    expect(syncRoot.className).not.toContain('bg-paper-recessed');

    // E-05: Sync now button is full-width on mobile; Profile input row uses grid + full-width switch button
    const syncNowBtn = screen.getByRole('button', { name: '立即同步' });
    expect(syncNowBtn.className).toContain('w-full');
    expect(syncNowBtn.className).toContain('sm:w-auto');

    const profileRow = syncPanel.querySelector('[data-profile-input-row="true"]') as HTMLElement;
    expect(profileRow.className).toContain('grid-cols-[minmax(0,1fr)_auto]');
    expect(profileRow.className).toContain('sm:flex');
    const switchProfileBtn = screen.getByRole('button', { name: '切換 Profile' });
    expect(switchProfileBtn.className).toContain('col-span-2');
    expect(switchProfileBtn.className).toContain('w-full');
    expect(switchProfileBtn.className).toContain('sm:w-auto');

    // E-05 + SH-2: Non-compact ThemeToggle spans 3 equal columns on mobile with whitespace-nowrap & dark:bg-paper-hover pill
    const themeGroup = screen.getByRole('radiogroup', { name: '外觀模式' });
    expect(themeGroup.className).toContain('grid-cols-3');
    expect(themeGroup.className).toContain('w-full');
    expect(themeGroup.className).toContain('sm:inline-flex');
    expect(themeGroup.className).toContain('sm:w-auto');
    for (const radio of themeGroup.querySelectorAll('[role="radio"]')) {
      expect(radio.className).toContain('whitespace-nowrap');
    }
    const themePill = themeGroup.querySelector('[data-theme-pill="active"]') as HTMLElement;
    expect(themePill.className).toContain('dark:bg-paper-hover');
    expect(themePill.className).toContain('dark:border-hairline-default');

    // E-02: AI tab removes outer recessed wrapper and integrates MCP guide with border-t instead of a 4th nested box
    fireEvent.click(screen.getByRole('tab', { name: '發音與 AI' }));
    const aiForm = document.getElementById('sync-ai-settings-form') as HTMLElement;
    expect(aiForm.className).toContain('space-y-3.5');
    expect(aiForm.className).not.toContain('bg-paper-recessed');

    const mcpHeading = screen.getByText('MCP 遠端直連說明');
    const mcpSection = mcpHeading.parentElement as HTMLElement;
    expect(mcpSection.className).toContain('border-t');
    expect(mcpSection.className).toContain('border-hairline-subtle');
    expect(mcpSection.className).not.toContain('bg-paper-recessed');

    // E-02 + E-05: Data tab removes outer recessed wrapper and uses full-width mobile export/import controls
    fireEvent.click(screen.getByRole('tab', { name: '備份與重設' }));
    const dataPanel = document.querySelector('[data-settings-panel="data"]') as HTMLElement;
    const dataRoot = dataPanel.firstElementChild as HTMLElement;
    expect(dataRoot.className).toContain('space-y-3.5');
    expect(dataRoot.className).not.toContain('bg-paper-recessed');

    const exportBtn = screen.getByRole('button', { name: '下載 JSON 備份' });
    expect(exportBtn.className).toContain('w-full');
    expect(exportBtn.className).toContain('sm:w-auto');

    const importLabel = screen.getByText('選擇 JSON 備份檔').closest('label') as HTMLElement;
    expect(importLabel.className).toContain('w-full');
    expect(importLabel.className).toContain('sm:w-auto');
  });
});
