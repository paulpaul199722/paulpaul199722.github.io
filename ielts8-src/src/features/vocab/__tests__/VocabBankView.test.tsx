import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import { VOCAB_BY_ID, VOCAB_LIST } from '../../../data/vocab';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { VocabBankView } from '../VocabBankView';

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

describe('VocabBankView & 300-word bank regressions', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    setSupabaseClientOverride(createOfflineSupabaseMock());
  });

  afterEach(() => {
    cleanup();
    setSupabaseClientOverride(null);
    vi.unstubAllGlobals();
  });

  it('filters 300 entries, toggles brass star, elevates headword in modal, and handles empty state reset', async () => {
    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { level: 1, name: '詞庫' })).toBeTruthy();
    expect(screen.getByText('300 / 300')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: '載入更多 (270)' }),
    ).toBeTruthy();

    const searchInput = screen.getByLabelText('搜尋單字或釋義') as HTMLInputElement;
    expect(searchInput.placeholder).toBe('搜尋單字或釋義…');

    fireEvent.change(searchInput, { target: { value: 'mitigate' } });
    expect(screen.getByText('1 / 300')).toBeTruthy();

    // Clear button sits inside a dedicated .absolute wrapper on the right
    const clearBtn = screen.getByRole('button', { name: '清除搜尋內容' });
    expect(clearBtn.parentElement?.className).toContain('absolute');
    expect(clearBtn.parentElement?.className).toContain('right-1');

    // Star uses Milled Brass semantic token
    const starBtn = screen.getByRole('button', { name: '收藏 mitigate' });
    fireEvent.click(starBtn);
    const unstarBtn = screen.getByRole('button', { name: '取消收藏 mitigate' });
    expect(unstarBtn.className).toContain('text-status-warn-text');

    // Localized POS in row metadata
    expect(screen.getByText(/動詞 · Band 7\.0 · 萬用論證/)).toBeTruthy();

    // Open word detail modal — headword is elevated into modal header + concise labels
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'mitigate' })).toBeTruthy();
    expect(within(dialog).getByText('reduce / lessen → mitigate')).toBeTruthy();
    expect(within(dialog).getByText('Band 8')).toBeTruthy();
    expect(within(dialog).getByText('用法')).toBeTruthy();

    fireEvent.click(within(dialog).getByRole('button', { name: '關閉' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    // Empty state + reset
    fireEvent.change(searchInput, { target: { value: 'nonexistentxyzword' } });
    expect(screen.getByText('無符合詞條')).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: '重設' })[1]);
    expect(screen.getByText('300 / 300')).toBeTruthy();
  });

  it('searches acceptedForms inflections, US spellings, wordFamily derivatives, and hyphen-free queries', async () => {
    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const searchInput = screen.getByLabelText('搜尋單字或釋義');

    const cases: Array<[string, string]> = [
      ['mitigated', 'mitigate'],
      ['prioritized', 'prioritise'],
      ['jeopardize', 'jeopardise'],
      ['subsidized', 'subsidise'],
      ['urbanization', 'urbanisation'],
      ['pedestrianizes', 'pedestrianise'],
      ['perpetual', 'perpetuate'],
      ['cost effective', 'cost-effective'],
    ];

    for (const [query, expectedHeadword] of cases) {
      fireEvent.change(searchInput, { target: { value: query } });
      expect(screen.queryByText('無符合詞條')).toBeNull();
      expect(screen.getByText(expectedHeadword)).toBeTruthy();
    }
  });

  it('merges Topic and Scope without duplicate 萬用論證 or contradictory 0-result traps, and supports manual Box 5 / Box 0 mastery actions', async () => {
    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const topicGroup = screen.getByRole('group', { name: '按主題篩選' });
    // 萬用論證 appears once in the filter bar (no duplicate Scope tab)
    expect(within(topicGroup).getAllByRole('button', { name: '萬用論證' })).toHaveLength(1);
    expect(screen.queryByRole('tablist', { name: '按詞彙分類篩選' })).toBeNull();

    // Universal 180 -> Thematic 120 -> Urban 17 -> Universal 180 never contradicts into 0
    fireEvent.click(within(topicGroup).getByRole('button', { name: '萬用論證' }));
    expect(screen.getByText('180 / 300')).toBeTruthy();

    fireEvent.click(within(topicGroup).getByRole('button', { name: '七大主題' }));
    expect(screen.getByText('120 / 300')).toBeTruthy();

    fireEvent.click(within(topicGroup).getByRole('button', { name: '城市規劃' }));
    expect(screen.getByText('17 / 300')).toBeTruthy();

    fireEvent.click(within(topicGroup).getByRole('button', { name: '全部主題' }));
    expect(screen.getByText('300 / 300')).toBeTruthy();

    // Open mitigate modal -> mark Box 5 -> verify 熟字 count = 1 -> reset Box 0 -> verify 學習中 count = 1
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const dialog = screen.getByRole('dialog');
    await act(async () => {
      fireEvent.click(
        within(dialog).getByRole('button', { name: '標記 Box 5' }),
      );
      await Promise.resolve();
    });
    expect(within(dialog).getByText('Box 5')).toBeTruthy();

    const masteryGroup = screen.getByRole('group', { name: '按掌握程度篩選' });
    fireEvent.click(within(dialog).getByRole('button', { name: '關閉' }));

    fireEvent.click(within(masteryGroup).getByRole('button', { name: '熟字' }));
    expect(screen.getByText('1 / 300')).toBeTruthy();

    // Reopen and reset back to Box 0
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const reopened = screen.getByRole('dialog');
    await act(async () => {
      fireEvent.click(
        within(reopened).getByRole('button', { name: '重設 Box 0' }),
      );
      await Promise.resolve();
    });
    expect(within(reopened).getByText('Box 0')).toBeTruthy();
    fireEvent.click(within(reopened).getByRole('button', { name: '關閉' }));

    fireEvent.click(within(masteryGroup).getByRole('button', { name: '學習中' }));
    expect(screen.getByText('1 / 300')).toBeTruthy();
  });

  it('enforces linguistic quality across all 300 entries (US inflections, no opposite-polarity antonyms, no a/an giveaways, clean ellipses)', () => {
    expect(VOCAB_BY_ID.v011.acceptedForms).toEqual(
      expect.arrayContaining(['jeopardizes', 'jeopardized', 'jeopardizing']),
    );
    expect(VOCAB_BY_ID.v029.acceptedForms).toEqual(
      expect.arrayContaining(['prioritizes', 'prioritized', 'prioritizing']),
    );
    expect(VOCAB_BY_ID.v030.acceptedForms).toEqual(
      expect.arrayContaining(['subsidizes', 'subsidized', 'subsidizing']),
    );
    expect(VOCAB_BY_ID.v280.acceptedForms).toEqual(
      expect.arrayContaining([
        'pedestrianises',
        'pedestrianizes',
        'pedestrianized',
        'pedestrianizing',
        'pedestrianization',
      ]),
    );
    expect(VOCAB_BY_ID.v291.acceptedForms).toEqual(
      expect.arrayContaining([
        'marginalizes',
        'marginalized',
        'marginalizing',
        'marginalization',
      ]),
    );

    // Antonyms removed & v109 aligned to positive "sustainable"
    expect(VOCAB_BY_ID.v032.acceptedForms).not.toContain('unwarranted');
    expect(VOCAB_BY_ID.v065.acceptedForms).not.toContain('intangible');
    expect(VOCAB_BY_ID.v109.acceptedForms).not.toContain('unsustainable');
    expect(VOCAB_BY_ID.v109.clozeAnswer).toBe('sustainable');
    expect(VOCAB_BY_ID.v113.acceptedForms).not.toContain('non-renewable');
    expect(VOCAB_BY_ID.v122.acceptedForms).not.toContain('illiteracy');
    expect(VOCAB_BY_ID.v122.acceptedForms).not.toContain('illiterate');

    const startsWithVowelSound = (word: string) => {
      const w = word.trim().split(/\s+/)[0].toLowerCase();
      if (
        /^(unanimous|universal|unique|uniform|unit|united|union|utility|utilitarian|ubiquitous|usurp|user|useful|useless|usual|usually|european|euphemism|one|once)/.test(
          w,
        )
      ) {
        return false;
      }
      if (/^(hour|honest|honour|honor|heir)/.test(w)) return true;
      return /^[aeiou]/.test(w);
    };

    for (const entry of VOCAB_LIST) {
      // No ASCII "..." or double "……"
      expect(entry.zhMeaning).not.toContain('...');
      expect(entry.zhMeaning).not.toContain('……');
      expect(entry.ieltsTip).not.toContain('...');
      expect(entry.ieltsTip).not.toContain('……');

      // No a/an article giveaway in Cloze MCQ
      const before = entry.clozeSentence.split('______')[0];
      const artMatch = before.match(/\b(a|an)\s+$/i);
      if (artMatch) {
        const expectVowel = artMatch[1].toLowerCase() === 'an';
        for (const opt of [entry.clozeAnswer, ...entry.distractors]) {
          expect(startsWithVowelSound(opt)).toBe(expectVowel);
        }
      }
    }

    expect(VOCAB_BY_ID.v270.ieltsTip).toContain('用法係 infrastructure is…');
    expect(VOCAB_BY_ID.v270.ieltsTip).not.toContain('爲');
  });
});
