import { describe, it, expect, vi } from 'vitest';
import {
  buildIeltsExaminerPrompt,
  requestByokAiReview,
} from '../aiReview';
import type { VocabEntry } from '../../types/ielts';

const SAMPLE_TARGETS: Array<
  Pick<VocabEntry, 'id' | 'word' | 'zhMeaning' | 'collocations'> & {
    upgradeFrom?: string;
  }
> = [
  {
    id: 'v001',
    word: 'mitigate',
    zhMeaning: '緩和、減輕（負面影響）',
    upgradeFrom: 'reduce → mitigate',
    collocations: ['mitigate the impact', 'mitigate risks'],
  },
  {
    id: 'v002',
    word: 'stringent',
    zhMeaning: '嚴格的、嚴厲的',
    collocations: ['stringent regulations', 'impose stringent controls'],
  },
];

describe('aiReview', () => {
  it('builds a structured Band 8.0 Examiner prompt highlighting used vs unused target words, angleHint, upgradeFrom, and 80-110 word guardrail', () => {
    const prompt = buildIeltsExaminerPrompt({
      topicLabel: '環境與氣候政策',
      promptTitle: 'Should governments impose stricter regulations on industrial emissions?',
      angleHint: '從碳稅誘因與規管執法兩面論證。',
      targetWords: SAMPLE_TARGETS,
      usedWords: ['v001'],
      content: 'Governments must mitigate pollution through clearer policies.',
      wordCount: 8,
    });

    expect(prompt).toContain('環境與氣候政策');
    expect(prompt).toContain('Should governments impose stricter regulations on industrial emissions?');
    expect(prompt).toContain('從碳稅誘因與規管執法兩面論證。');
    expect(prompt).toContain('B1→C1 升級：reduce → mitigate');
    expect(prompt).toContain('切勿因單段練習未達 250 字');
    expect(prompt).toContain('8 words');
    expect(prompt).toContain('**mitigate**');
    expect(prompt).toContain('[已使用]');
    expect(prompt).toContain('**stringent**');
    expect(prompt).toContain('[未使用]');
    expect(prompt).toContain('Governments must mitigate pollution through clearer policies.');
    expect(prompt).toContain('Band 8.0 示範改寫');
  });

  it('returns clear HK Chinese error without network call when API key is missing', async () => {
    const fetchMock = vi.fn();
    const res = await requestByokAiReview({
      provider: 'gemini',
      apiKey: '   ',
      prompt: 'Review this essay.',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe('missing_key');
      expect(res.error).toContain('API Key');
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('calls Gemini generateContent endpoint and extracts feedback cleanly', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [{ text: '## 評分估算\nLexical Resource: 7.5' }],
            },
          },
        ],
      }),
    });

    const res = await requestByokAiReview({
      provider: 'gemini',
      apiKey: 'gm-test-key',
      model: 'gemini-2.5-flash',
      prompt: 'Grade my IELTS paragraph',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
    );
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('gm-test-key');
    expect(init.method).toBe('POST');
    expect(res).toEqual({
      ok: true,
      feedback: '## 評分估算\nLexical Resource: 7.5',
      provider: 'gemini',
      model: 'gemini-2.5-flash',
    });
  });

  it('calls OpenAI chat completions endpoint and extracts feedback cleanly', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [
          {
            message: {
              content: 'Band 8.0 Model Rewrite: Stringent regulations mitigate harm.',
            },
          },
        ],
      }),
    });

    const res = await requestByokAiReview({
      provider: 'openai',
      apiKey: 'sk-test-openai',
      model: 'gpt-4o-mini',
      prompt: 'Grade my IELTS paragraph',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect(init.headers.Authorization).toBe('Bearer sk-test-openai');
    expect(res).toEqual({
      ok: true,
      feedback: 'Band 8.0 Model Rewrite: Stringent regulations mitigate harm.',
      provider: 'openai',
      model: 'gpt-4o-mini',
    });
  });

  it('maps 401 invalid key, 429 rate limit, timeout, and network failures to clear HK Chinese errors', async () => {
    const mock401 = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: { message: 'Incorrect API key' } }),
    });
    const res401 = await requestByokAiReview({
      provider: 'openai',
      apiKey: 'bad-key',
      prompt: 'Test',
      fetchImpl: mock401 as unknown as typeof fetch,
    });
    expect(res401.ok).toBe(false);
    if (!res401.ok) {
      expect(res401.code).toBe('invalid_key');
      expect(res401.error).toContain('無效');
    }

    const mock429 = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({ error: { message: 'Rate limit exceeded' } }),
    });
    const res429 = await requestByokAiReview({
      provider: 'gemini',
      apiKey: 'gm-key',
      prompt: 'Test',
      fetchImpl: mock429 as unknown as typeof fetch,
    });
    expect(res429.ok).toBe(false);
    if (!res429.ok) {
      expect(res429.code).toBe('rate_limit');
      expect(res429.error).toContain('429');
      expect(res429.error).toContain('一鍵複製 IELTS 批改 Prompt');
    }

    const mockNet = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    const resNet = await requestByokAiReview({
      provider: 'gemini',
      apiKey: 'gm-key',
      prompt: 'Test',
      fetchImpl: mockNet as unknown as typeof fetch,
    });
    expect(resNet.ok).toBe(false);
    if (!resNet.ok) {
      expect(resNet.code).toBe('network');
      expect(resNet.error).toContain('網絡連線失敗');
      expect(resNet.error).toContain('一鍵複製 IELTS 批改 Prompt');
    }

    const abortErr = new Error('The operation was aborted.');
    abortErr.name = 'AbortError';
    const mockAbort = vi.fn().mockRejectedValue(abortErr);
    const resTimeout = await requestByokAiReview({
      provider: 'openai',
      apiKey: 'sk-key',
      prompt: 'Test',
      fetchImpl: mockAbort as unknown as typeof fetch,
    });
    expect(resTimeout.ok).toBe(false);
    if (!resTimeout.ok) {
      expect(resTimeout.code).toBe('timeout');
      expect(resTimeout.error).toContain('逾時');
    }
  });
});
