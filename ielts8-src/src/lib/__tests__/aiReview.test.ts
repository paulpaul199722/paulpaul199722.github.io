import { describe, it, expect, vi } from 'vitest';
import {
  buildIeltsExaminerPrompt,
  requestByokAiReview,
  validateCustomBaseUrl,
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
  it('builds a structured Band 8.0 Examiner prompt with /<skillName> header, used vs unused target words, angleHint, upgradeFrom, 80-110 word guardrail, and ielts8-score JSON footer', () => {
    const prompt = buildIeltsExaminerPrompt({
      topicLabel: '環境與氣候政策',
      promptTitle: 'Should governments impose stricter regulations on industrial emissions?',
      angleHint: '從碳稅誘因與規管執法兩面論證。',
      targetWords: SAMPLE_TARGETS,
      usedWords: ['v001'],
      content: 'Governments must mitigate pollution through clearer policies.',
      wordCount: 8,
    });

    expect(prompt.split('\n')[0]).toBe('/ielts8-examiner');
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
    expect(prompt).toContain('```ielts8-score');
    expect(prompt).toContain('"topFix"');

    const customSkillPrompt = buildIeltsExaminerPrompt({
      topicLabel: '萬用論證',
      promptTitle: 'Test prompt',
      targetWords: ['mitigate'],
      usedWords: [],
      content: 'Sample paragraph.',
      wordCount: 2,
      skillName: '  /my-ielts-skill  ',
    });
    expect(customSkillPrompt.split('\n')[0]).toBe('/my-ielts-skill');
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

  it('calls Gemini generateContent endpoint and extracts feedback cleanly (including blank customBaseUrl fallback)', async () => {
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
      customBaseUrl: '   ',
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

  it('validates and routes customBaseUrl for https://, http://localhost, and http://127.0.0.1 while blocking insecure or invalid URLs', async () => {
    expect(validateCustomBaseUrl('').ok).toBe(true);
    expect(validateCustomBaseUrl('https://openrouter.ai/api/v1').ok).toBe(true);
    expect(validateCustomBaseUrl('http://localhost:11434/v1').ok).toBe(true);
    expect(validateCustomBaseUrl('http://127.0.0.1:1234').ok).toBe(true);
    expect(validateCustomBaseUrl('http://insecure.example.com/v1').ok).toBe(false);
    expect(validateCustomBaseUrl('ftp://example.com/v1').ok).toBe(false);
    expect(validateCustomBaseUrl('https://user:pass@example.com/v1').ok).toBe(false);
    expect(validateCustomBaseUrl('not-a-valid-url').ok).toBe(false);

    // 1. OpenAI-compatible https:// customBaseUrl with path
    const openRouterFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: 'OpenRouter feedback' } }],
      }),
    });
    const resOpenRouter = await requestByokAiReview({
      provider: 'openai',
      apiKey: 'sk-or-test',
      model: 'openai/gpt-4o-mini',
      customBaseUrl: 'https://openrouter.ai/api/v1/',
      prompt: 'Review',
      fetchImpl: openRouterFetch as unknown as typeof fetch,
    });
    expect(resOpenRouter.ok).toBe(true);
    expect(openRouterFetch.mock.calls[0][0]).toBe(
      'https://openrouter.ai/api/v1/chat/completions',
    );

    // 2. Localhost http://127.0.0.1 without /v1 path auto-appends /v1/chat/completions
    const localFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: 'Local LLM feedback' } }],
      }),
    });
    const resLocal = await requestByokAiReview({
      provider: 'openai',
      apiKey: 'local-key',
      model: 'qwen2.5',
      customBaseUrl: 'http://127.0.0.1:11434',
      prompt: 'Review',
      fetchImpl: localFetch as unknown as typeof fetch,
    });
    expect(resLocal.ok).toBe(true);
    expect(localFetch.mock.calls[0][0]).toBe(
      'http://127.0.0.1:11434/v1/chat/completions',
    );

    // 3. Gemini custom proxy https:// base URL
    const geminiProxyFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Proxied Gemini feedback' }] } }],
      }),
    });
    const resGeminiProxy = await requestByokAiReview({
      provider: 'gemini',
      apiKey: 'gm-proxy-key',
      model: 'gemini-2.5-flash',
      customBaseUrl: 'https://gemini-gateway.example.com/v1beta/',
      prompt: 'Review',
      fetchImpl: geminiProxyFetch as unknown as typeof fetch,
    });
    expect(resGeminiProxy.ok).toBe(true);
    expect(geminiProxyFetch.mock.calls[0][0]).toBe(
      'https://gemini-gateway.example.com/v1beta/models/gemini-2.5-flash:generateContent',
    );

    // 4. Remote plain-HTTP customBaseUrl is rejected before any fetch call (protects API key)
    const blockedFetch = vi.fn();
    const resBlocked = await requestByokAiReview({
      provider: 'openai',
      apiKey: 'sk-secret',
      customBaseUrl: 'http://remote-proxy.example.com/v1',
      prompt: 'Review',
      fetchImpl: blockedFetch as unknown as typeof fetch,
    });
    expect(resBlocked.ok).toBe(false);
    if (!resBlocked.ok) {
      expect(resBlocked.code).toBe('api_error');
      expect(resBlocked.error).toContain('https://');
    }
    expect(blockedFetch).not.toHaveBeenCalled();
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
