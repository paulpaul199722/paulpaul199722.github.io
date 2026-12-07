import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import {
  AI_KEY_STORAGE_KEY,
  createDefaultAppState,
  saveLocalState,
} from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { SyncSettingsModal } from '../SyncSettingsModal';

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

    // Opens directly to AI tab
    const keyInput = screen.getByLabelText('本機 API Key（選填）') as HTMLInputElement;
    expect(keyInput.type).toBe('password');
    expect(
      screen.getByText('此 Key 僅儲存於本機 localStorage，絕不上傳雲端或匯出至 JSON。'),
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
    expect(screen.getByText('已切換至 Profile「ipad-2027」並載入進度。')).toBeTruthy();

    // Switch to AI tab, select OpenAI, type key, blur, click pinned footer Save -> MUST stay on AI tab with 已儲存 visible!
    const aiTab = screen.getByRole('tab', { name: '發音與 AI' });
    fireEvent.click(aiTab);
    expect(aiTab.getAttribute('aria-selected')).toBe('true');

    fireEvent.click(screen.getByRole('radio', { name: 'OpenAI' }));
    expect(aiTab.getAttribute('aria-selected')).toBe('true');

    const keyInput = screen.getByLabelText('本機 API Key（選填）') as HTMLInputElement;
    fireEvent.change(keyInput, { target: { value: 'sk-test-secret-12345' } });
    fireEvent.blur(keyInput);
    expect(aiTab.getAttribute('aria-selected')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: '儲存發音與 AI 設定' }));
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
});
