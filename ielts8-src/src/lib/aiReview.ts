import type { AiProvider, VocabEntry } from '../types/ielts';
import { normalizeGeminiSkillName } from './geminiHandoff';
import { DEFAULT_AI_MODELS } from './storage';

export type TargetWordInput =
  | (Pick<VocabEntry, 'id' | 'word' | 'zhMeaning' | 'collocations'> & {
      upgradeFrom?: string;
    })
  | string;

export interface ExaminerPromptInput {
  topicLabel: string;
  promptTitle: string;
  angleHint?: string;
  targetWords: readonly TargetWordInput[];
  usedWords: readonly string[];
  content: string;
  wordCount: number;
  skillName?: string;
}

export interface ByokReviewParams {
  provider: AiProvider;
  apiKey: string;
  model?: string;
  customBaseUrl?: string;
  prompt: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export type AiReviewErrorCode =
  | 'missing_key'
  | 'invalid_key'
  | 'rate_limit'
  | 'timeout'
  | 'network'
  | 'empty_response'
  | 'api_error';

export type ByokReviewResult =
  | {
      ok: true;
      feedback: string;
      provider: AiProvider;
      model: string;
    }
  | {
      ok: false;
      code: AiReviewErrorCode;
      error: string;
      status?: number;
    };

export type CustomBaseUrlValidation =
  | {
      ok: true;
      /** `null` when blank/omitted (caller should use default provider endpoint). */
      originAndPath: string | null;
      origin: string | null;
      pathname: string;
    }
  | {
      ok: false;
      error: string;
    };

const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_GEMINI_ORIGIN = 'https://generativelanguage.googleapis.com';
const DEFAULT_OPENAI_ENDPOINT = 'https://api.openai.com/v1/chat/completions';

export function buildIeltsExaminerPrompt({
  topicLabel,
  promptTitle,
  angleHint,
  targetWords,
  usedWords,
  content,
  wordCount,
  skillName,
}: ExaminerPromptInput): string {
  const normalizedSkill = normalizeGeminiSkillName(skillName);
  const usedSet = new Set(usedWords.map((item) => item.trim().toLowerCase()));

  const targetLines = targetWords.map((item, idx) => {
    if (typeof item === 'string') {
      const isUsed = usedSet.has(item.trim().toLowerCase());
      return `${idx + 1}. **${item}** [${isUsed ? '已使用' : '未使用'}]`;
    }
    const isUsed =
      usedSet.has(item.id.trim().toLowerCase()) ||
      usedSet.has(item.word.trim().toLowerCase());
    const upgradeHint = item.upgradeFrom?.trim()
      ? `｜B1→C1 升級：${item.upgradeFrom.trim()}`
      : '';
    const collocationHint =
      item.collocations.length > 0
        ? `｜常用搭配：${item.collocations.slice(0, 2).join(', ')}`
        : '';
    return `${idx + 1}. **${item.word}**（${item.zhMeaning}${upgradeHint}${collocationHint}）[${isUsed ? '已使用' : '未使用'}]`;
  });

  const cleanDraft = content.trim() || '(學生尚未輸入內容)';
  const cleanAngleHint = angleHint?.trim();

  return [
    `/${normalizedSkill}`,
    '你是一位資深 IELTS Academic Writing 考官（熟悉 Band 7.0–9.0 評分準則），專門指導香港母語為粵語的進階學習者衝刺 IELTS Band 8.0。',
    '請以**香港書面繁體中文**撰寫評語與解釋，並以**地道學術英文**提供搭配示範、句式修改及 Band 8.0 示範改寫。',
    '',
    '## 寫作任務資料',
    `- 主題範疇：${topicLabel}`,
    `- 題目：${promptTitle}`,
    ...(cleanAngleHint ? [`- 破題思路參考：${cleanAngleHint}`] : []),
    `- 字數：${wordCount} words（週日 80–110 字單段論證練習）`,
    '- 本次 5 個目標詞彙：',
    ...(targetLines.length > 0 ? targetLines : ['（未指定目標詞彙）']),
    '',
    '## 學生段落原文',
    '```text',
    cleanDraft,
    '```',
    '',
    '## 請嚴格按以下 5 部分批改',
    '1. **IELTS 四項指標估算評分**：分別評估 Task Response、Coherence & Cohesion、Lexical Resource、Grammatical Range & Accuracy（0.5 分為一級），並各用 1 句點出最關鍵失分位或亮點。⚠️ 評分準則提醒：本練習為 80–110 字單段論證（Single Body Paragraph Drill），切勿因單段練習未達 250 字或缺少引言／結論而扣 Task Response 分，請聚焦評估單段內的論點推進、例證貼合度與學術詞彙精準度。',
    '2. **5 個目標詞彙逐一核查**：逐個檢查「搭配（collocation）是否地道、詞性／文法形態是否準確、語氣（register）是否符合學術寫作」；若未用上或誤用，請直接示範 1 句能套入本題的自然英文例句。',
    '3. **逐句精修（Line-by-Line Fixes）**：挑出有中式英語、搭配生硬、冠詞／時態／單複數或邏輯銜接問題的句子，按「原句 → 建議改寫（簡明解釋）」列出。',
    '4. **Band 8.0 示範改寫（Model Rewrite）**：保留學生原本論點，寫一段約 85–110 字、流暢自然並融入全部 5 個目標詞彙的 Band 8.0 學術段落（以 **粗體** 標示目標詞）。',
    '5. **下次寫作 1 個即時改進重點**：濃縮成 1 句具體、可立即執行的行動建議。',
    '',
    '## 結構化評分區塊（請務必置於回覆最末端）',
    '請在完成上述 5 部分評語後，於回覆最後附上以下 `ielts8-score` 結構化 JSON 區塊（分數以 0.5 為一級，介乎 0.0–9.0，請勿省略）：',
    '```ielts8-score',
    '{"tr": 7.0, "cc": 7.0, "lr": 7.0, "gra": 7.0, "overall": 7.0, "topFix": "1 句具體可執行的即時改進重點"}',
    '```',
  ].join('\n');
}

/**
 * Validates an optional custom BYOK API base URL:
 * - Omitted or blank strings return `{ ok: true, originAndPath: null }` (use provider default).
 * - Non-empty strings must parse as a valid URL using `https://` OR local `http://localhost` / `http://127.0.0.1`
 *   without embedded credentials, query strings, or hash fragments.
 */
export function validateCustomBaseUrl(customBaseUrl?: string): CustomBaseUrlValidation {
  const trimmed = customBaseUrl?.trim() ?? '';
  if (!trimmed) {
    return {
      ok: true,
      originAndPath: null,
      origin: null,
      pathname: '',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      error:
        '自訂 Base URL 格式無效（請填寫完整 https:// 網址，或本機 http://localhost / http://127.0.0.1）。',
    };
  }

  if (parsed.username || parsed.password) {
    return {
      ok: false,
      error: '自訂 Base URL 不可包含帳號或密碼資訊。',
    };
  }

  if (parsed.search || parsed.hash) {
    return {
      ok: false,
      error: '自訂 Base URL 請勿包含查詢參數（?）或錨點（#）。',
    };
  }

  const isHttps = parsed.protocol === 'https:';
  const isLocalHttp =
    parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');

  if (!isHttps && !isLocalHttp) {
    return {
      ok: false,
      error:
        '自訂 Base URL 必須使用 https:// 安全連線（僅本機測試可使用 http://localhost 或 http://127.0.0.1）。',
    };
  }

  const cleanPathname = parsed.pathname.replace(/\/+$/, '');
  return {
    ok: true,
    originAndPath: `${parsed.origin}${cleanPathname}`,
    origin: parsed.origin,
    pathname: cleanPathname,
  };
}

function resolveProviderEndpoint(
  provider: AiProvider,
  resolvedModel: string,
  customBaseUrl?: string,
): { ok: true; endpoint: string } | { ok: false; error: string } {
  const validated = validateCustomBaseUrl(customBaseUrl);
  if (!validated.ok) {
    return validated;
  }

  const encodedModel = encodeURIComponent(resolvedModel);

  if (provider === 'gemini') {
    if (!validated.originAndPath) {
      return {
        ok: true,
        endpoint: `${DEFAULT_GEMINI_ORIGIN}/v1beta/models/${encodedModel}:generateContent`,
      };
    }

    const base = validated.originAndPath;
    const path = validated.pathname;
    if (path.endsWith(':generateContent')) {
      return { ok: true, endpoint: base };
    }
    if (path.endsWith('/models')) {
      return { ok: true, endpoint: `${base}/${encodedModel}:generateContent` };
    }
    if (path.endsWith('/v1beta') || path.endsWith('/v1')) {
      return { ok: true, endpoint: `${base}/models/${encodedModel}:generateContent` };
    }
    return { ok: true, endpoint: `${base}/v1beta/models/${encodedModel}:generateContent` };
  }

  // OpenAI / OpenAI-compatible provider
  if (!validated.originAndPath) {
    return {
      ok: true,
      endpoint: DEFAULT_OPENAI_ENDPOINT,
    };
  }

  const base = validated.originAndPath;
  const path = validated.pathname;
  if (path.endsWith('/chat/completions')) {
    return { ok: true, endpoint: base };
  }
  if (!path) {
    return { ok: true, endpoint: `${base}/v1/chat/completions` };
  }
  return { ok: true, endpoint: `${base}/chat/completions` };
}

function resolveModel(provider: AiProvider, model?: string): string {
  const trimmed = model?.trim();
  return trimmed || DEFAULT_AI_MODELS[provider];
}

function extractGeminiText(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return '';
  const data = payload as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };
  const parts = data.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .map((p) => (typeof p?.text === 'string' ? p.text : ''))
    .join('')
    .trim();
}

function extractOpenAiText(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return '';
  const data = payload as {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  };
  const content = data.choices?.[0]?.message?.content;
  return typeof content === 'string' ? content.trim() : '';
}

function parseApiErrorDetail(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return '';
  const record = payload as { error?: { message?: string; status?: string } };
  const msg = record.error?.message ?? '';
  const status = record.error?.status ?? '';
  return `${status} ${msg}`.trim();
}

function mapHttpError(status: number, detail: string): ByokReviewResult {
  const lower = detail.toLowerCase();
  if (
    status === 401 ||
    status === 403 ||
    (status === 400 &&
      (lower.includes('api_key') || lower.includes('api key')))
  ) {
    return {
      ok: false,
      code: 'invalid_key',
      status,
      error: `API Key 無效或未獲授權（HTTP ${status}），請檢查設定內的金鑰是否正確。`,
    };
  }

  if (status === 429) {
    return {
      ok: false,
      code: 'rate_limit',
      status,
      error:
        'API 請求次數已達上限（429），請稍候片刻再試，或改用「一鍵複製 IELTS 批改 Prompt」。',
    };
  }

  return {
    ok: false,
    code: 'api_error',
    status,
    error: `AI 服務未能完成批改（HTTP ${status}），請稍後重試或檢查模型名稱設定。`,
  };
}

export async function requestByokAiReview({
  provider,
  apiKey,
  model,
  customBaseUrl,
  prompt,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  fetchImpl = globalThis.fetch,
}: ByokReviewParams): Promise<ByokReviewResult> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    return {
      ok: false,
      code: 'missing_key',
      error:
        '請先於設定輸入你的 Gemini 或 OpenAI API Key（僅儲存於本機，不會上傳雲端）。',
    };
  }

  const trimmedPrompt = prompt.trim();
  if (!trimmedPrompt) {
    return {
      ok: false,
      code: 'api_error',
      error: '請先輸入短文內容再送出 AI 批改。',
    };
  }

  const resolvedModel = resolveModel(provider, model);
  const endpointResult = resolveProviderEndpoint(provider, resolvedModel, customBaseUrl);
  if (!endpointResult.ok) {
    return {
      ok: false,
      code: 'api_error',
      error: endpointResult.error,
    };
  }

  if (typeof fetchImpl !== 'function') {
    return {
      ok: false,
      code: 'network',
      error: '此瀏覽器環境不支援網絡請求，請改用「一鍵複製 IELTS 批改 Prompt」。',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let response: Response;

    if (provider === 'gemini') {
      response = await fetchImpl(endpointResult.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': trimmedKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: trimmedPrompt }] }],
          generationConfig: { temperature: 0.4 },
        }),
      });
    } else {
      response = await fetchImpl(endpointResult.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${trimmedKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: resolvedModel,
          temperature: 0.4,
          messages: [
            {
              role: 'system',
              content:
                'You are an experienced IELTS Band 8.0–9.0 Writing Examiner coaching a Hong Kong Cantonese-speaking learner in Traditional Chinese (Hong Kong) with authentic academic English examples.',
            },
            { role: 'user', content: trimmedPrompt },
          ],
        }),
      });
    }

    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      return mapHttpError(response.status, parseApiErrorDetail(payload));
    }

    const feedback =
      provider === 'gemini'
        ? extractGeminiText(payload)
        : extractOpenAiText(payload);

    if (!feedback) {
      return {
        ok: false,
        code: 'empty_response',
        error: 'AI 未有回傳批改內容，請稍後再試或改用複製提示詞。',
      };
    }

    return {
      ok: true,
      feedback,
      provider,
      model: resolvedModel,
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        ok: false,
        code: 'timeout',
        error: 'AI 批改逾時（超過 30 秒），請檢查網絡連線或稍後重試。',
      };
    }
    return {
      ok: false,
      code: 'network',
      error:
        '網絡連線失敗，未能連接 AI 服務。你仍可一鍵複製 IELTS 批改 Prompt 到其他 AI 工具批改。',
    };
  } finally {
    clearTimeout(timer);
  }
}
