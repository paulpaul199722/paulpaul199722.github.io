import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const require = createRequire(path.join(projectRoot, 'package.json'));
const ts = require('typescript');

const EXPECTED_TOPICS = {
  argument: { isUniversal: true, min: 180, max: 180 },
  environment: { isUniversal: false, min: 17, max: 18 },
  education: { isUniversal: false, min: 17, max: 18 },
  technology: { isUniversal: false, min: 17, max: 18 },
  health: { isUniversal: false, min: 17, max: 18 },
  economy: { isUniversal: false, min: 17, max: 18 },
  urban: { isUniversal: false, min: 17, max: 18 },
  society: { isUniversal: false, min: 17, max: 18 },
};

const VALID_POS = new Set(['verb', 'noun', 'adj', 'adv', 'phrase']);
const VALID_BANDS = new Set(['7.0', '7.5', '8.0']);
const VALID_WF_KEYS = new Set(['noun', 'verb', 'adj', 'adv']);

function transpileFile(tsPath, outPath, rewriteRelative = false) {
  const source = fs.readFileSync(tsPath, 'utf8');
  let js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove,
    },
    fileName: tsPath,
  }).outputText;

  if (rewriteRelative) {
    js = js
      .replace(/from\s+(['"])\.\/vocabBatchA\1/g, "from './vocabBatchA.mjs'")
      .replace(/from\s+(['"])\.\/vocabBatchB\1/g, "from './vocabBatchB.mjs'");
  }

  fs.writeFileSync(outPath, js, 'utf8');
}

async function loadVocabModule() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ielts8-vocab-validate-'));
  try {
    const dataDir = path.join(projectRoot, 'src', 'data');
    transpileFile(path.join(dataDir, 'vocabBatchA.ts'), path.join(tmpDir, 'vocabBatchA.mjs'));
    transpileFile(path.join(dataDir, 'vocabBatchB.ts'), path.join(tmpDir, 'vocabBatchB.mjs'));
    transpileFile(path.join(dataDir, 'vocab.ts'), path.join(tmpDir, 'vocab.mjs'), true);
    return await import(pathToFileURL(path.join(tmpDir, 'vocab.mjs')).href);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validate() {
  return loadVocabModule().then((mod) => {
    const { VOCAB_BATCH_A, VOCAB_BATCH_B, VOCAB_LIST, VOCAB_BY_ID, VOCAB_BY_TOPIC, TOPIC_META } =
      mod;

    const errors = [];

    if (!Array.isArray(VOCAB_BATCH_A) || VOCAB_BATCH_A.length !== 150) {
      errors.push(`VOCAB_BATCH_A must contain 150 entries (got ${VOCAB_BATCH_A?.length ?? 'invalid'})`);
    }
    if (!Array.isArray(VOCAB_BATCH_B) || VOCAB_BATCH_B.length !== 150) {
      errors.push(`VOCAB_BATCH_B must contain 150 entries (got ${VOCAB_BATCH_B?.length ?? 'invalid'})`);
    }
    if (!Array.isArray(VOCAB_LIST) || VOCAB_LIST.length !== 300) {
      errors.push(`VOCAB_LIST must contain exactly 300 entries (got ${VOCAB_LIST?.length ?? 'invalid'})`);
    }

    const seenIds = new Set();
    const seenWords = new Set();
    const topicCounts = Object.fromEntries(Object.keys(EXPECTED_TOPICS).map((k) => [k, 0]));
    const bandCounts = { '7.0': 0, '7.5': 0, '8.0': 0 };
    const posCounts = { verb: 0, noun: 0, adj: 0, adv: 0, phrase: 0 };
    let universalCount = 0;
    let thematicCount = 0;

    for (const [index, entry] of (VOCAB_LIST || []).entries()) {
      const tag = entry?.id || `index:${index}`;

      if (!isNonEmptyString(entry?.id)) {
        errors.push(`${tag}: missing non-empty id`);
      } else if (seenIds.has(entry.id)) {
        errors.push(`${tag}: duplicate id "${entry.id}"`);
      } else {
        seenIds.add(entry.id);
      }

      if (!isNonEmptyString(entry?.word)) {
        errors.push(`${tag}: missing non-empty word`);
      } else {
        const normWord = entry.word.trim().toLowerCase();
        if (seenWords.has(normWord)) {
          errors.push(`${tag}: duplicate word "${entry.word}"`);
        } else {
          seenWords.add(normWord);
        }
      }

      const requiredStrings = [
        'ipa',
        'zhMeaning',
        'upgradeFrom',
        'exampleSentence',
        'clozeSentence',
        'clozeAnswer',
        'ieltsTip',
      ];
      for (const field of requiredStrings) {
        if (!isNonEmptyString(entry?.[field])) {
          errors.push(`${tag}: missing or empty "${field}"`);
        }
      }

      if (!VALID_POS.has(entry?.pos)) {
        errors.push(`${tag}: invalid pos "${entry?.pos}"`);
      } else {
        posCounts[entry.pos] += 1;
      }

      if (!VALID_BANDS.has(entry?.band)) {
        errors.push(`${tag}: invalid band "${entry?.band}"`);
      } else {
        bandCounts[entry.band] += 1;
      }

      const topicSpec = EXPECTED_TOPICS[entry?.topic];
      if (!topicSpec) {
        errors.push(`${tag}: unknown topic "${entry?.topic}"`);
      } else {
        topicCounts[entry.topic] += 1;
        if (typeof entry.isUniversal !== 'boolean') {
          errors.push(`${tag}: isUniversal must be boolean`);
        } else if (entry.isUniversal !== topicSpec.isUniversal) {
          errors.push(
            `${tag}: topic "${entry.topic}" expects isUniversal=${topicSpec.isUniversal}, got ${entry.isUniversal}`
          );
        }
      }

      if (entry?.isUniversal === true) universalCount += 1;
      else if (entry?.isUniversal === false) thematicCount += 1;

      if (!Array.isArray(entry?.collocations) || entry.collocations.length < 2 || entry.collocations.length > 3) {
        errors.push(`${tag}: collocations must have 2–3 items (got ${entry?.collocations?.length ?? 'invalid'})`);
      } else if (entry.collocations.some((c) => !isNonEmptyString(c))) {
        errors.push(`${tag}: collocations contains empty string`);
      }

      if (!Array.isArray(entry?.paraphrases) || entry.paraphrases.length < 2 || entry.paraphrases.length > 3) {
        errors.push(`${tag}: paraphrases must have 2–3 items (got ${entry?.paraphrases?.length ?? 'invalid'})`);
      } else if (entry.paraphrases.some((p) => !isNonEmptyString(p))) {
        errors.push(`${tag}: paraphrases contains empty string`);
      }

      if (!entry?.wordFamily || typeof entry.wordFamily !== 'object' || Array.isArray(entry.wordFamily)) {
        errors.push(`${tag}: wordFamily must be an object`);
      } else {
        for (const [wfKey, wfVal] of Object.entries(entry.wordFamily)) {
          if (!VALID_WF_KEYS.has(wfKey)) {
            errors.push(`${tag}: invalid wordFamily key "${wfKey}"`);
          } else if (wfVal !== undefined && !isNonEmptyString(wfVal)) {
            errors.push(`${tag}: wordFamily.${wfKey} must be non-empty string when defined`);
          }
        }
      }

      if (!Array.isArray(entry?.acceptedForms) || entry.acceptedForms.length === 0) {
        errors.push(`${tag}: acceptedForms must be a non-empty array`);
      } else if (entry.acceptedForms.some((f) => !isNonEmptyString(f))) {
        errors.push(`${tag}: acceptedForms contains empty string`);
      }

      const normAccepted = new Set((entry?.acceptedForms || []).map((f) => String(f).trim().toLowerCase()));
      if (isNonEmptyString(entry?.word) && !normAccepted.has(entry.word.trim().toLowerCase())) {
        errors.push(`${tag}: word "${entry.word}" must appear in acceptedForms`);
      }
      if (isNonEmptyString(entry?.clozeAnswer) && !normAccepted.has(entry.clozeAnswer.trim().toLowerCase())) {
        errors.push(`${tag}: clozeAnswer "${entry.clozeAnswer}" not found in acceptedForms`);
      }

      const blankCount = (String(entry?.clozeSentence || '').match(/______/g) || []).length;
      if (blankCount !== 1) {
        errors.push(`${tag}: clozeSentence must contain EXACTLY ONE "______" (found ${blankCount})`);
      }

      if (
        isNonEmptyString(entry?.exampleSentence) &&
        isNonEmptyString(entry?.clozeSentence) &&
        entry.exampleSentence.trim() === entry.clozeSentence.trim()
      ) {
        errors.push(`${tag}: clozeSentence must differ from exampleSentence`);
      }

      if (!Array.isArray(entry?.distractors) || entry.distractors.length !== 3) {
        errors.push(`${tag}: distractors must contain exactly 3 items`);
      } else {
        const normDistractors = new Set();
        for (const d of entry.distractors) {
          if (!isNonEmptyString(d)) {
            errors.push(`${tag}: distractor contains empty string`);
            continue;
          }
          const nd = d.trim().toLowerCase();
          if (normDistractors.has(nd)) {
            errors.push(`${tag}: duplicate distractor "${d}"`);
          }
          normDistractors.add(nd);
          if (nd === String(entry?.clozeAnswer || '').trim().toLowerCase() || normAccepted.has(nd)) {
            errors.push(`${tag}: distractor "${d}" collides with clozeAnswer or acceptedForms`);
          }
        }
      }
    }

    // Topic distribution checks
    if (universalCount !== 180) {
      errors.push(`Expected exactly 180 universal entries (isUniversal: true), got ${universalCount}`);
    }
    if (thematicCount !== 120) {
      errors.push(`Expected exactly 120 thematic entries (isUniversal: false), got ${thematicCount}`);
    }
    for (const [topic, spec] of Object.entries(EXPECTED_TOPICS)) {
      const count = topicCounts[topic];
      if (count < spec.min || count > spec.max) {
        errors.push(`Topic "${topic}" count ${count} outside expected range ${spec.min}–${spec.max}`);
      }
    }

    // Lookup maps & TOPIC_META checks
    if (!VOCAB_BY_ID || Object.keys(VOCAB_BY_ID).length !== 300) {
      errors.push(`VOCAB_BY_ID must have 300 keys (got ${Object.keys(VOCAB_BY_ID || {}).length})`);
    }
    for (const topic of Object.keys(EXPECTED_TOPICS)) {
      const list = VOCAB_BY_TOPIC?.[topic];
      if (!Array.isArray(list) || list.length !== topicCounts[topic]) {
        errors.push(`VOCAB_BY_TOPIC.${topic} length mismatch`);
      }
      const meta = TOPIC_META?.[topic];
      if (!meta || !isNonEmptyString(meta.label) || !isNonEmptyString(meta.shortDesc)) {
        errors.push(`TOPIC_META.${topic} missing label or shortDesc`);
      } else if (!Array.isArray(meta.prompts) || meta.prompts.length < 2 || meta.prompts.length > 3) {
        errors.push(`TOPIC_META.${topic}.prompts must contain 2–3 prompts`);
      } else {
        for (const p of meta.prompts) {
          if (!isNonEmptyString(p.id) || !isNonEmptyString(p.title) || !isNonEmptyString(p.question) || !isNonEmptyString(p.angleHint)) {
            errors.push(`TOPIC_META.${topic} prompt "${p?.id || '?'}" has empty fields`);
          }
        }
      }
    }

    // Breakdown Report
    console.log('\n=== IELTS 8.0 Vocabulary Bank Validation ===');
    console.log(`Batch A: ${VOCAB_BATCH_A?.length ?? 0} | Batch B: ${VOCAB_BATCH_B?.length ?? 0} | Total: ${VOCAB_LIST?.length ?? 0}`);
    console.log(`Universal (argument): ${universalCount}/180 (${((universalCount / 300) * 100).toFixed(1)}%)`);
    console.log(`Thematic (7 topics):  ${thematicCount}/120 (${((thematicCount / 300) * 100).toFixed(1)}%)\n`);

    console.log('Topic Breakdown:');
    console.log('  Topic         Type       Count  Prompts  HK Label');
    console.log('  ------------  ---------  -----  -------  ----------------');
    for (const [topic, count] of Object.entries(topicCounts)) {
      const kind = EXPECTED_TOPICS[topic].isUniversal ? 'Universal' : 'Thematic ';
      const promptCount = TOPIC_META?.[topic]?.prompts?.length ?? 0;
      const label = TOPIC_META?.[topic]?.label ?? '';
      console.log(
        `  ${topic.padEnd(12)}  ${kind}  ${String(count).padStart(5)}  ${String(promptCount).padStart(7)}  ${label}`
      );
    }

    console.log('\nBand Breakdown:', bandCounts);
    console.log('POS Breakdown: ', posCounts);

    if (errors.length > 0) {
      console.error(`\n[FAIL] Found ${errors.length} validation error(s):`);
      for (const err of errors.slice(0, 50)) {
        console.error(`  - ${err}`);
      }
      if (errors.length > 50) {
        console.error(`  ... and ${errors.length - 50} more.`);
      }
      process.exit(1);
    }

    console.log('\n[PASS] All 300/300 entries, TOPIC_META, and lookup maps passed strict validation.');
  });
}

validate().catch((err) => {
  console.error('[FAIL] Unexpected validator crash:', err);
  process.exit(1);
});
