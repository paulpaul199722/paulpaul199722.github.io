# IELTS 8.0 每日生詞飛輪自動化 SOP（`FLYWHEEL_AUTOMATION.md`）

本文件定義 **IELTS 8.0 每日 10 分鐘詞彙系統（`/ielts8/`）** 的自動化內容飛輪標準作業程序（SOP）。
系統每日於 **`04:00`（`Asia/Hong_Kong`，UTC+8）** 由 Antigravity 背景排程觸發，將使用者透過「點字查詞 → 加入生詞飛輪」收集到 Supabase 的 `pending` 候選詞，自動升級為 IELTS 8.0 級正式學習卡、生成英式 RP（`en-GB`）神經語音、維持離線字典 100.0% 覆蓋率、通過完整測試與建置後推送上線並回寫發布狀態。

---

## 0. 架構總覽與基本約束

| 項目 | 設定值 |
| --- | --- |
| 排程時間 | 每日 `04:00`（`Asia/Hong_Kong` / Cron: `0 4 * * *`） |
| Supabase 專案 ID | `zwrnjqzagbepowsiwzyf`（`https://zwrnjqzagbepowsiwzyf.supabase.co`） |
| 佇列資料表 | `public.ielts8_harvested_words`（PK: `(profile_id, lemma)`） |
| 單次處理上限 | **最多 15 個新詞 / 次**（避免單輪編譯與語音合成超時） |
| 允許改動範圍 | **僅限 `ielts8-src/` 與建置輸出 `ielts8/`** |
| 受保護路徑（零改動） | `index.html`, `styles.css`, `app-ads.txt`, `home/`, `home-src/`, `1takepass/`, `workout/`, `pillsreminder/`, `support/`, `privacy-policy/`, `ad-report/`, `supabase/` |
| 語音模型快取 | `~/.cache/ielts8-kokoro`（嚴禁放入 git repository 內） |

---

## 1. 端到端 7 步自動化流程

### 步驟 1：查詢 Supabase 待處理佇列（無資料即靜默結束）

透過 `supabase_mcp`（或具權限之 SQL 執行通道）對專案 `zwrnjqzagbepowsiwzyf` 執行查詢，按 `created_at ASC` 取出所有 `status = 'pending'` 紀錄：

```sql
select
  profile_id,
  lemma,
  surface_word,
  source_sentence,
  source_word_id,
  created_at,
  updated_at
from public.ielts8_harvested_words
where status = 'pending'
order by created_at asc;
```

- **零浪費短回路（Early Exit）**：若回傳 `0` 筆紀錄，立即靜默結束本次排程；**不得**修改任何檔案、不得執行建置或提交空 commit。

---

### 步驟 2：原形歸併、去重與既有詞庫比對（上限 15 詞）

1. **原形歸併（Lemma Normalization）**：
   - 將 `lemma` 轉為小寫並去除前後空白與標點（與 `ielts8-src/src/lib/wordLookup.ts` 的 `normalizeLookupToken` 一致），將同一原形跨多筆 `profile_id` 的紀錄歸併為同一候選詞。
   - 保留最早一筆非空的 `source_sentence` 作為 `harvestedFromSentence` 來源句脈絡。
2. **比對現有詞庫（`VOCAB_LIST`）**：
   - 讀取 `ielts8-src/src/data/vocabBatchA.ts`、`vocabBatchB.ts` 與 `vocabHarvested.ts` 組成之完整 `VOCAB_LIST`。
   - 若候選 `lemma` 已存在於任一既有條目的 `word`（大小寫無關）或 `acceptedForms` 內：
     - **跳過生成新卡**（避免重複條目）。
     - 直接將 Supabase 內對應 `lemma` 的所有 `pending` 列更新為 `status = 'published'` 並回填既有條目的 `published_word_id`（例如 `'v042'` 或 `'h003'`）：

```sql
update public.ielts8_harvested_words
set
  status = 'published',
  published_word_id = '<existing_word_id>',
  updated_at = now()
where status = 'pending'
  and lower(trim(lemma)) = '<normalized_lemma>';
```

3. **單次批次上限（Cap = 15）**：
   - 過濾掉已存在詞彙及明顯無效字元／純功能停用詞（如無教學價值可標記 `status = 'dismissed'`）後，按最早 `created_at` 排序，**最多截取前 15 個新詞**進入本輪發布；其餘保持 `status = 'pending'` 留待翌日 04:00 處理。

---

### 步驟 3：生成 IELTS 8.0 級 `HarvestedVocabEntry` 並寫入 `vocabHarvested.ts`

讀取 `ielts8-src/src/data/vocabHarvested.ts` 現有最大 ID（若為空則從 `'h001'` 開始），依序遞增指派 `'h001'`, `'h002'`, `'h003'`… 並追加至 `VOCAB_HARVESTED` 陣列末端。

每個新條目**必須嚴格符合 `HarvestedVocabEntry` 介面及 `scripts/validate-vocab.mjs` 全部規則**：

```ts
{
  id: 'h001',                              // 遞增 h001, h002... 不可與 core/harvested 重複
  word: 'ubiquitous',                      // 乾淨英式拼寫原形（優先 en-GB，如 -ise / -our / -re）
  acceptedForms: [                         // 非空陣列；必須同時包含 word 與 clozeAnswer
    'ubiquitous',
    'ubiquitously',
    'ubiquity',
  ],
  ipa: '/juːˈbɪk.wɪ.təs/',                 // 標準英式 RP IPA（含前後斜線 /.../）
  pos: 'adj',                              // 限 'verb' | 'noun' | 'adj' | 'adv' | 'phrase'
  band: '7.5',                             // 限 '7.0' | '7.5' | '8.0'
  topic: 'argument',                       // 限 8 大主題之一（見下表）
  isUniversal: true,                       // 規則：topic === 'argument' 必為 true；其餘 7 主題必為 false
  zhMeaning: '無處不在、隨處可見（形容某現象或科技已滲透日常生活）', // 地道香港繁體中文／廣東話語感，嚴禁簡體字
  upgradeFrom: 'everywhere / very common → ubiquitous',
  collocations: [                          // 嚴格 2–3 個高分學術搭配
    'become increasingly ubiquitous',
    'ubiquitous presence of smartphones',
    'ubiquitous surveillance networks',
  ],
  paraphrases: [                           // 嚴格 2–3 個 IELTS 閱讀／寫作同義替換
    'present everywhere',
    'pervasive across modern society',
    'omnipresent in daily life',
  ],
  wordFamily: {                            // 鍵限 noun / verb / adj / adv，僅填真實存在詞形
    noun: 'ubiquity',
    adj: 'ubiquitous',
    adv: 'ubiquitously',
  },
  exampleSentence:                         // 全新原創 IELTS Band 8.0 學術例句（英式拼寫）
    'Contactless payment terminals have become virtually ubiquitous across urban retail districts.',
  clozeSentence:                           // 必須獨立於 exampleSentence，且含「唯一一個」6 底線 `______`
    'Algorithmic recommendation feeds are now so ______ that few teenagers notice how their tastes are shaped.',
  clozeAnswer: 'ubiquitous',               // 必須存在於 acceptedForms 且語法完美吻合 clozeSentence 空格
  distractors: [                           // 嚴格 3 個；同詞性、同形態、不重複、不可與 clozeAnswer 或 acceptedForms 碰撞
    'scarce',
    'obsolete',
    'sporadic',
  ],
  ieltsTip:                                // 實用考場寫作／閱讀提醒（香港繁中／粵語口吻）
    '寫作描述科技或城市趨勢極好用；留意拼寫係 u-b-i-q-u-i-t-o-u-s，後面唔使再加 everywhere 以免語意重複。',
  source: 'harvested',                     // 必填固定字面值
  harvestedFromSentence:                   // 可選：保留原收集句，協助回顧首次遇見語境
    'Original sentence captured from reading or examiner feedback.',
}
```

#### 主題與 `isUniversal` 對應規則（`validate-vocab.mjs` 強制校驗）

| `topic` | `isUniversal` | 範疇說明 |
| --- | --- | --- |
| `argument` | `true` | 萬用論證、學術評述、邏輯連接與跨題型核心詞 |
| `environment` | `false` | 氣候變化、生態保育、減排與資源 |
| `education` | `false` | 課程設計、批判思考、教育制度與培訓 |
| `technology` | `false` | AI、自動化、演算法、私隱與數碼轉型 |
| `health` | `false` | 公共醫療、心理健康、預防醫學與生活方式 |
| `economy` | `false` | 財政、通脹、職場、收入不均與消費 |
| `urban` | `false` | 城市規劃、房屋、交通與社區活化 |
| `society` | `false` | 人口結構、媒體素養、文化與社會凝聚力 |

---

### 步驟 4：僅為缺失新詞生成 Kokoro `en-GB` 神經語音 MP3

執行 `generate_audio.py --only-missing`（會自動掃描 `vocabBatchA.ts` + `vocabBatchB.ts` + `vocabHarvested.ts`，只為缺少 `{id}-w.mp3` 或 `{id}-ex.mp3` 的條目呼叫 Kokoro-82M 合成，並以 FFmpeg EBU R128 `-16 LUFS / -1.5 dBTP` 標準化輸出至 `ielts8-src/public/audio/en-GB/`）：

```bash
# 優先使用 uv（自動管理 PEP 723 依賴：kokoro / misaki[en] / spacy en_core_web_sm）
uv run ielts8-src/scripts/generate_audio.py --only-missing

# 或於已預裝 kokoro 環境下直接使用 python3
python3 ielts8-src/scripts/generate_audio.py --only-missing
```

- **語音規格**：
  - 單字音檔 `{id}-w.mp3`：`bf_emma`（英式 RP 女聲，`word-speed = 1.00`）
  - 例句音檔 `{id}-ex.mp3`：全域索引偶數 `bf_emma`、奇數 `bm_george`（`example-speed = 1.24`）
  - 編碼：Mono `24 kHz`、`48 kbps` CBR MP3，無 ID3 metadata。
- **快取安全**：模型與 HuggingFace 權重存放於 `~/.cache/ielts8-kokoro`；腳本內建保護，若 `--cache-dir` 指向 repo 內會直接報錯中止。

---

### 步驟 5：離線點字字典 100.0% 覆蓋審計與自動補詞

新增的 `exampleSentence`、`clozeSentence`、`collocations`、`paraphrases`、`wordFamily`、`ieltsTip` 或 `upgradeFrom` 可能會引入 `ielts8-src/src/data/clickLexicon.json` 尚未收錄的英文單字。執行 JSON 模式審計：

```bash
node ielts8-src/scripts/audit-click-lexicon.mjs --json
```

回傳結構：
```json
{
  "totalTokens": 4512,
  "coveredTokens": 4509,
  "missingTokens": ["algorithmic", "contactless", "omnipresent"],
  "lemmaCount": 4033,
  "formCount": 2172
}
```

- 若 `missingTokens` 非空：
  1. 對每個缺失 token 判斷其標準原形（lemma）：
     - 若為新原形，於 `clickLexicon.json` 的 `"e"` 物件新增鍵值對：
       ```json
       "<lemma>": ["<pos>", "/<uk_rp_ipa>/", "<地道香港繁中釋義>"]
       ```
       其中 `<pos>` 必須屬於 `n | v | adj | adv | prep | conj | pron | det | aux | interj | num | phr`，`<uk_rp_ipa>` 必須符合 `/.../`，釋義**嚴禁任何簡體字**或 `TODO/TBD` 佔位符。
     - 若為不規則屈折或規則詞形還原無法覆蓋之變體，同時於 `"f"` 物件補上映射 `"<surface_form>": "<lemma>"`。
  2. 保持 `"e"` 與 `"f"` 按字母序排序並以精簡 JSON 格式寫回 `ielts8-src/src/data/clickLexicon.json`。
  3. 重新執行 `node ielts8-src/scripts/audit-click-lexicon.mjs --json`，**直至 `missingTokens` 為 `[]` 且退出碼為 `0`（100.0% PASS）**。

---

### 步驟 6：全套嚴格驗證與正式建置輸出

依序於 `ielts8-src/` 執行所有門檻檢查，任一關卡失敗即**中止發布**（不 commit、不 push、不改寫 Supabase 狀態）：

```bash
cd ielts8-src
npm run audit:lexicon     # 必須 100.0% PASS（0 missing, 0 quality errors, 0 Simplified Chinese）
npm run validate:vocab    # 必須 PASS（core 300 分布不變 + harvested 格式/碰撞全通過）
npm run typecheck         # 必須 0 TypeScript errors
npm test                  # 必須全數測試檔 0 失敗
npm run build             # 必須 0 warnings；輸出至 ../ielts8/ 並更新 sw.js precache manifest
```

建置完成後額外確認 4 項產物紅線：
1. **Lazy Chunk 獨立分包**：`ielts8/assets/click-lexicon-*.js` 獨立產出，且 `ielts8/index.html` **不含**任何 `click-lexicon` 之 `<script>` 或 `<link rel="modulepreload">`（僅由 `ielts8/sw.js` 在背景 precache）。
2. **MP3 音檔完整性**：`ielts8/audio/en-GB/` 內每個條目均有非空 `{id}-w.mp3` 與 `{id}-ex.mp3`（總數 `=== VOCAB_LIST.length * 2`）。
3. **Service Worker 更新**：`ielts8/sw.js` 的 `CACHE_NAME` 已依新 build hash 更新，且 `PRECACHE_URLS` 包含所有新 `assets/*`。
4. **受保護網站路徑 0-byte 隔離**：
   ```bash
   git diff --stat -- \
     index.html styles.css app-ads.txt \
     home/ home-src/ 1takepass/ workout/ pillsreminder/ \
     support/ privacy-policy/ ad-report/ supabase/
   ```
   輸出必須為空（`0 bytes` 變更）。

---

### 步驟 7：Git 提交推送與回寫 Supabase `published` 狀態

**先推送成功，再更新資料庫狀態**（避免 push 失敗卻誤標 `published`）：

```bash
# 1. 僅暫存 ielts8-src/ 與 ielts8/
git add ielts8-src/ ielts8/

# 2. 提交並推送至 origin main（觸發 GitHub Pages 部署）
git commit -m "feat(ielts8): publish <N> harvested words (<first_id>..<last_id>)"
git push origin main
```

確認 `git push origin main` 成功後，將本輪發布的所有對應列回寫至 Supabase `public.ielts8_harvested_words`：

```sql
update public.ielts8_harvested_words as t
set
  status = 'published',
  published_word_id = v.word_id,
  updated_at = now()
from (
  values
    ('ubiquitous', 'h001')
    -- 依本輪發布清單逐一填入 (lemma, published_word_id)
) as v(lemma, word_id)
where t.status = 'pending'
  and lower(trim(t.lemma)) = v.lemma;
```

- 使用者端 PWA 透過 Supabase Realtime 或下次同步收到 `status = 'published'` 後，生詞飛輪佇列會自動呈現「已入庫」狀態，並於 PWA 更新後立即在每日學習／詞庫中啟用該新詞卡與英式神經語音。

---

## 2. 手動觸發指令

### 情境 A：向 Antigravity 下達手動立即執行飛輪指令

直接於對話輸入：
> 請依照 `ielts8-src/scripts/FLYWHEEL_AUTOMATION.md` 執行一次 IELTS 8.0 生詞飛輪同步：查詢 Supabase `zwrnjqzagbepowsiwzyf` 的 `public.ielts8_harvested_words` pending 詞（上限 15 個），補齊 `vocabHarvested.ts`、生成缺失 `en-GB` MP3、跑 `audit:lexicon` 補詞至 100%、跑全套驗證與 build，確認受保護路徑 0 bytes 改動後 push `origin main` 並回寫 Supabase `published`。

### 情境 B：本地手動驗證與增量建置指令集

```bash
# 1. 確認語音腳本語法 & 僅補齊缺失 MP3（0 缺失時會於載入 torch 前秒退）
python3 -m py_compile ielts8-src/scripts/generate_audio.py
uv run ielts8-src/scripts/generate_audio.py --only-missing

# 2. 若需單獨重製指定詞 ID 的語音（例如修正發音）
uv run ielts8-src/scripts/generate_audio.py --only-ids h001,h002 --overwrite

# 3. 離線字典覆蓋率檢查（人類可讀 / JSON 機器可讀）
cd ielts8-src
npm run audit:lexicon
node scripts/audit-click-lexicon.mjs --json

# 4. 詞庫契約、型別、單元測試與正式 PWA 建置
npm run validate:vocab
npm run typecheck
npm test
npm run build

# 5. 檢查 lazy chunk 與受保護路徑紅線
ls -lh ../ielts8/assets/click-lexicon-*.js
grep -n "click-lexicon" ../ielts8/index.html || echo "OK: click-lexicon not eagerly preloaded"
grep -n "CACHE_NAME" ../ielts8/sw.js
find ../ielts8/audio/en-GB -name '*.mp3' | wc -l
cd .. && git diff --stat -- index.html styles.css app-ads.txt home/ home-src/ 1takepass/ workout/ pillsreminder/ support/ privacy-policy/ ad-report/ supabase/
```

---

## 3. 故障排查清單（Troubleshooting）

| 異常現象 | 常見原因 | 修復方式 |
| --- | --- | --- |
| `audit:lexicon` 報 `Missing N token(s)` | 新寫入的 `exampleSentence` / `clozeSentence` / `collocations` / `paraphrases` / `ieltsTip` 含未收錄英文詞 | 執行 `node scripts/audit-click-lexicon.mjs --json` 取得 `missingTokens`，補入 `src/data/clickLexicon.json` 的 `e`（或 `f`）後重跑至 100.0% PASS |
| `audit:lexicon` 報 `contains Simplified Chinese` | 釋義混入簡體字（例如 `影响`、`个`、`为`、`发`） | 依報錯字元清單逐一改為正確香港繁體中文（如 `影響`、`個`、`為`、`發`） |
| `validate:vocab` 報 `topic "..." expects isUniversal=...` | `argument` 主題誤設 `isUniversal: false`，或專題詞誤設 `isUniversal: true` | 依第 1.3 節對照表修正 `isUniversal` |
| `validate:vocab` 報 `clozeSentence must contain EXACTLY ONE "______"` | 漏寫底線、底線數量非 6 個（例如 `_____` 或 `_______`），或同句出現兩個空格 | 確保 `clozeSentence` 有且僅有一個 6 底線 `______`，且與 `exampleSentence` 不同 |
| `validate:vocab` 報 `distractor collides with clozeAnswer or acceptedForms` | 干擾項與正解或同族詞形碰撞／重複 | 更換為 3 個互異、同詞性同形態但不合句意的干擾項 |
| `generate_audio.py` 報 `ffmpeg not found` | 環境未安裝 FFmpeg 或 PATH 未包含 `/opt/homebrew/bin` | 安裝 `brew install ffmpeg` 或確認 `/opt/homebrew/bin/ffmpeg` 存在 |
| `generate_audio.py` 報 `--cache-dir must live outside the git repository` | 傳入位於 repo 內的快取路徑 | 改用預設 `~/.cache/ielts8-kokoro` 或 repo 外路徑 |
| `generate_audio.py` 於 Python 3.13+ 找不到 `kokoro` / `spacy` | Kokoro-82M / spaCy 依賴限定 Python `>=3.11,<3.13` | 改用 `uv run ielts8-src/scripts/generate_audio.py --only-missing` 自動啟用相容 Python 版本與獨立虛擬環境 |
| `index.html` 意外出現 `click-lexicon` preload | 有程式改用靜態 `import clickLexicon from '.../clickLexicon.json'`，或 `vite.config.ts` 中 `clickLexicon.json` 規則被移至 `/src/data/` 之後 | 確保僅由 `src/lib/wordLookup.ts` 透過動態 `import('../data/clickLexicon.json')` 載入，且 `vite.config.ts` 的 `clickLexicon.json` 分支位於 `/src/data/` 之前 |
| Supabase 報 `relation "public.ielts8_harvested_words" does not exist` | 尚未於專案 `zwrnjqzagbepowsiwzyf` 執行建表遷移 | 於 Supabase SQL Editor 或 MCP 執行 `ielts8-src/supabase-schema.sql` 內 `ielts8_harvested_words` 建表、RLS、索引與 Realtime 段落 |
| `git push origin main` 被遠端拒絕（non-fast-forward） | 遠端 `main` 在排程期間已有新提交 | 先 `git pull --rebase origin main`，重跑步驟 6 全套驗證確認無衝突後再 `git push origin main`，**最後才更新 Supabase 狀態** |
