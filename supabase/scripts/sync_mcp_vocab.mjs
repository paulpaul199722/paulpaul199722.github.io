#!/usr/bin/env node
/**
 * Read-only parses the canonical 300 IELTS 8.0 vocabulary entries from
 * ielts8-src/src/data/vocabBatchA.ts and vocabBatchB.ts and deterministically
 * generates supabase/functions/ielts8-mcp/vocabCatalog.ts using Node built-ins only.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');

const BATCH_SOURCES = [
  {
    filePath: path.join(REPO_ROOT, 'ielts8-src', 'src', 'data', 'vocabBatchA.ts'),
    exportName: 'VOCAB_BATCH_A',
  },
  {
    filePath: path.join(REPO_ROOT, 'ielts8-src', 'src', 'data', 'vocabBatchB.ts'),
    exportName: 'VOCAB_BATCH_B',
  },
];

const OUTPUT_PATH = path.join(
  REPO_ROOT,
  'supabase',
  'functions',
  'ielts8-mcp',
  'vocabCatalog.ts',
);

const EXPECTED_COUNT = 300;

const VALID_TOPICS = [
  'argument',
  'environment',
  'education',
  'technology',
  'health',
  'economy',
  'urban',
  'society',
];
const VALID_TOPIC_SET = new Set(VALID_TOPICS);

const VALID_POS = ['verb', 'noun', 'adj', 'adv', 'phrase'];
const VALID_POS_SET = new Set(VALID_POS);

const VALID_BANDS = ['7.0', '7.5', '8.0'];
const VALID_BAND_SET = new Set(VALID_BANDS);

/**
 * Lightweight recursive-descent parser for TypeScript object/array literal exports.
 * Avoids code execution (no eval/vm) and handles comments, trailing commas, and escapes.
 */
class LiteralParser {
  constructor(source, startIndex, fileLabel) {
    this.source = source;
    this.pos = startIndex;
    this.fileLabel = fileLabel;
  }

  fail(message) {
    const snippet = this.source.slice(this.pos, this.pos + 40).replace(/\s+/g, ' ');
    throw new Error(`${this.fileLabel} (offset ${this.pos}): ${message} near "${snippet}"`);
  }

  skipWhitespaceAndComments() {
    const len = this.source.length;
    while (this.pos < len) {
      const ch = this.source[this.pos];
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
        this.pos += 1;
        continue;
      }
      if (ch === '/' && this.source[this.pos + 1] === '/') {
        this.pos += 2;
        while (this.pos < len && this.source[this.pos] !== '\n') {
          this.pos += 1;
        }
        continue;
      }
      if (ch === '/' && this.source[this.pos + 1] === '*') {
        const end = this.source.indexOf('*/', this.pos + 2);
        if (end === -1) {
          this.fail('Unterminated block comment');
        }
        this.pos = end + 2;
        continue;
      }
      break;
    }
  }

  parseValue() {
    this.skipWhitespaceAndComments();
    if (this.pos >= this.source.length) {
      this.fail('Unexpected end of input');
    }

    const ch = this.source[this.pos];
    if (ch === '[') return this.parseArray();
    if (ch === '{') return this.parseObject();
    if (ch === "'" || ch === '"' || ch === '`') return this.parseString(ch);
    if (ch === '-' || (ch >= '0' && ch <= '9')) return this.parseNumber();

    const ident = this.readIdentifier();
    if (ident === 'true') return true;
    if (ident === 'false') return false;
    if (ident === 'null') return null;

    this.fail(`Unexpected token "${ident || ch}"`);
  }

  parseArray() {
    this.expectChar('[');
    const items = [];
    while (true) {
      this.skipWhitespaceAndComments();
      if (this.source[this.pos] === ']') {
        this.pos += 1;
        return items;
      }
      items.push(this.parseValue());
      this.skipWhitespaceAndComments();
      if (this.source[this.pos] === ',') {
        this.pos += 1;
      } else if (this.source[this.pos] !== ']') {
        this.fail('Expected "," or "]" in array literal');
      }
    }
  }

  parseObject() {
    this.expectChar('{');
    const obj = {};
    while (true) {
      this.skipWhitespaceAndComments();
      if (this.source[this.pos] === '}') {
        this.pos += 1;
        return obj;
      }
      const key = this.parseObjectKey();
      this.skipWhitespaceAndComments();
      this.expectChar(':');
      const value = this.parseValue();
      obj[key] = value;
      this.skipWhitespaceAndComments();
      if (this.source[this.pos] === ',') {
        this.pos += 1;
      } else if (this.source[this.pos] !== '}') {
        this.fail('Expected "," or "}" in object literal');
      }
    }
  }

  parseObjectKey() {
    this.skipWhitespaceAndComments();
    const ch = this.source[this.pos];
    if (ch === "'" || ch === '"' || ch === '`') {
      return this.parseString(ch);
    }
    const ident = this.readIdentifier();
    if (!ident) {
      this.fail('Expected object property key');
    }
    return ident;
  }

  readIdentifier() {
    const match = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(this.source.slice(this.pos));
    if (!match) return '';
    this.pos += match[0].length;
    return match[0];
  }

  parseNumber() {
    const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(
      this.source.slice(this.pos),
    );
    if (!match) {
      this.fail('Invalid number literal');
    }
    this.pos += match[0].length;
    return Number(match[0]);
  }

  parseString(quote) {
    this.expectChar(quote);
    let out = '';
    const len = this.source.length;

    while (this.pos < len) {
      const ch = this.source[this.pos];
      if (ch === quote) {
        this.pos += 1;
        return out;
      }
      if (quote === '`' && ch === '$' && this.source[this.pos + 1] === '{') {
        this.fail('Template literal interpolation is not supported');
      }
      if (ch === '\\') {
        out += this.parseEscapeSequence();
        continue;
      }
      if ((ch === '\n' || ch === '\r') && quote !== '`') {
        this.fail('Unterminated string literal before newline');
      }
      out += ch;
      this.pos += 1;
    }

    this.fail('Unterminated string literal');
  }

  parseEscapeSequence() {
    this.pos += 1; // consume backslash
    if (this.pos >= this.source.length) {
      this.fail('Unterminated escape sequence');
    }
    const esc = this.source[this.pos];
    this.pos += 1;

    switch (esc) {
      case "'":
      case '"':
      case '`':
      case '\\':
        return esc;
      case 'n':
        return '\n';
      case 'r':
        return '\r';
      case 't':
        return '\t';
      case 'b':
        return '\b';
      case 'f':
        return '\f';
      case 'v':
        return '\v';
      case '0':
        if (this.source[this.pos] >= '0' && this.source[this.pos] <= '9') {
          this.fail('Octal escape sequences are not supported');
        }
        return '\0';
      case '\r':
        if (this.source[this.pos] === '\n') this.pos += 1;
        return '';
      case '\n':
        return '';
      case 'x': {
        const hex = this.source.slice(this.pos, this.pos + 2);
        if (!/^[0-9a-fA-F]{2}$/.test(hex)) {
          this.fail('Invalid \\x escape sequence');
        }
        this.pos += 2;
        return String.fromCharCode(Number.parseInt(hex, 16));
      }
      case 'u': {
        if (this.source[this.pos] === '{') {
          const closeIdx = this.source.indexOf('}', this.pos + 1);
          if (closeIdx === -1) this.fail('Invalid \\u{} escape sequence');
          const hex = this.source.slice(this.pos + 1, closeIdx);
          if (!/^[0-9a-fA-F]+$/.test(hex)) {
            this.fail('Invalid \\u{} code point');
          }
          this.pos = closeIdx + 1;
          return String.fromCodePoint(Number.parseInt(hex, 16));
        }
        const hex = this.source.slice(this.pos, this.pos + 4);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
          this.fail('Invalid \\u escape sequence');
        }
        this.pos += 4;
        return String.fromCharCode(Number.parseInt(hex, 16));
      }
      default:
        return esc;
    }
  }

  expectChar(expected) {
    if (this.source[this.pos] !== expected) {
      this.fail(`Expected "${expected}"`);
    }
    this.pos += 1;
  }
}

/**
 * Finds `export const <exportName> ... = [...]` in a TypeScript file and parses the array.
 */
function parseExportedVocabArray(filePath, exportName) {
  const source = fs.readFileSync(filePath, 'utf8');
  const exportPattern = new RegExp(`\\bexport\\s+const\\s+${exportName}\\b`);
  const match = exportPattern.exec(source);
  if (!match) {
    throw new Error(`Could not find export "${exportName}" in ${filePath}`);
  }

  // Locate the assignment '=' following optional TypeScript type annotation.
  let idx = match.index + match[0].length;
  let angleDepth = 0;
  let parenDepth = 0;
  let braceDepth = 0;
  let bracketDepth = 0;
  let eqIndex = -1;

  while (idx < source.length) {
    const ch = source[idx];
    if (ch === '<') angleDepth += 1;
    else if (ch === '>' && angleDepth > 0) angleDepth -= 1;
    else if (ch === '(') parenDepth += 1;
    else if (ch === ')' && parenDepth > 0) parenDepth -= 1;
    else if (ch === '{') braceDepth += 1;
    else if (ch === '}' && braceDepth > 0) braceDepth -= 1;
    else if (ch === '[') bracketDepth += 1;
    else if (ch === ']' && bracketDepth > 0) bracketDepth -= 1;
    else if (
      ch === '=' &&
      angleDepth === 0 &&
      parenDepth === 0 &&
      braceDepth === 0 &&
      bracketDepth === 0
    ) {
      eqIndex = idx;
      break;
    }
    idx += 1;
  }

  if (eqIndex === -1) {
    throw new Error(`Could not find initializer "=" for "${exportName}" in ${filePath}`);
  }

  const parser = new LiteralParser(source, eqIndex + 1, path.relative(REPO_ROOT, filePath));
  const value = parser.parseValue();
  if (!Array.isArray(value)) {
    throw new Error(`Expected array initializer for "${exportName}" in ${filePath}`);
  }
  return value;
}

function assertNonEmptyString(entry, field, index) {
  const value = entry?.[field];
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(
      `Entry #${index} (${entry?.id ?? 'unknown'}): field "${field}" must be a non-empty string`,
    );
  }
  return value;
}

function assertNonEmptyStringArray(entry, field, index) {
  const value = entry?.[field];
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(
      `Entry #${index} (${entry?.id ?? 'unknown'}): field "${field}" must be a non-empty array`,
    );
  }
  return value.map((item, itemIdx) => {
    if (typeof item !== 'string' || item.trim().length === 0) {
      throw new Error(
        `Entry #${index} (${entry?.id ?? 'unknown'}): ${field}[${itemIdx}] must be a non-empty string`,
      );
    }
    return item;
  });
}

/**
 * Validates and projects one raw VocabEntry into the compact MCP catalog shape.
 */
function normalizeEntry(raw, index, seenIds) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`Entry #${index}: expected object`);
  }

  const id = assertNonEmptyString(raw, 'id', index);
  if (seenIds.has(id)) {
    throw new Error(`Duplicate vocab id detected: "${id}"`);
  }
  seenIds.add(id);

  const word = assertNonEmptyString(raw, 'word', index);
  const pos = assertNonEmptyString(raw, 'pos', index);
  if (!VALID_POS_SET.has(pos)) {
    throw new Error(`Entry ${id}: unexpected pos "${pos}"`);
  }

  const band = assertNonEmptyString(raw, 'band', index);
  if (!VALID_BAND_SET.has(band)) {
    throw new Error(`Entry ${id}: unexpected band "${band}"`);
  }

  const topic = assertNonEmptyString(raw, 'topic', index);
  if (!VALID_TOPIC_SET.has(topic)) {
    throw new Error(`Entry ${id}: unexpected topic "${topic}"`);
  }

  const zhMeaning = assertNonEmptyString(raw, 'zhMeaning', index);
  const upgradeFrom = assertNonEmptyString(raw, 'upgradeFrom', index);
  const collocations = assertNonEmptyStringArray(raw, 'collocations', index);
  const exampleSentence = assertNonEmptyString(raw, 'exampleSentence', index);

  return {
    id,
    word,
    pos,
    band,
    topic,
    zhMeaning,
    upgradeFrom,
    collocations,
    exampleSentence,
  };
}

function renderCatalogTs(entries) {
  const serializedTopics = JSON.stringify(VALID_TOPICS, null, 2);
  const serializedEntries = JSON.stringify(entries, null, 2);

  return [
    '// Auto-generated by supabase/scripts/sync_mcp_vocab.mjs.',
    '// Source of truth: ielts8-src/src/data/vocabBatchA.ts & vocabBatchB.ts.',
    '// Do not edit manually; re-run `node supabase/scripts/sync_mcp_vocab.mjs` to update.',
    '',
    "export type McpVocabTopic =",
    "  | 'argument'",
    "  | 'environment'",
    "  | 'education'",
    "  | 'technology'",
    "  | 'health'",
    "  | 'economy'",
    "  | 'urban'",
    "  | 'society';",
    '',
    "export type McpVocabPos = 'verb' | 'noun' | 'adj' | 'adv' | 'phrase';",
    '',
    "export type McpVocabBand = '7.0' | '7.5' | '8.0';",
    '',
    'export interface McpVocabEntry {',
    '  id: string;',
    '  word: string;',
    '  pos: McpVocabPos;',
    '  band: McpVocabBand;',
    '  topic: McpVocabTopic;',
    '  zhMeaning: string;',
    '  upgradeFrom: string;',
    '  collocations: string[];',
    '  exampleSentence: string;',
    '}',
    '',
    `export const MCP_VOCAB_TOPICS: readonly McpVocabTopic[] = ${serializedTopics};`,
    '',
    `export const MCP_VOCAB_CATALOG: readonly McpVocabEntry[] = ${serializedEntries};`,
    '',
    'export const MCP_VOCAB_BY_ID: ReadonlyMap<string, McpVocabEntry> = new Map<string, McpVocabEntry>(',
    '  MCP_VOCAB_CATALOG.map((v): [string, McpVocabEntry] => [v.id, v]),',
    ');',
    '',
    'function buildVocabByTopic(',
    '  entries: readonly McpVocabEntry[],',
    '): ReadonlyMap<McpVocabTopic, readonly McpVocabEntry[]> {',
    '  const grouped = new Map<McpVocabTopic, McpVocabEntry[]>(',
    '    MCP_VOCAB_TOPICS.map((topic): [McpVocabTopic, McpVocabEntry[]] => [topic, []]),',
    '  );',
    '  for (const entry of entries) {',
    '    grouped.get(entry.topic)?.push(entry);',
    '  }',
    '  return grouped;',
    '}',
    '',
    'export const MCP_VOCAB_BY_TOPIC: ReadonlyMap<McpVocabTopic, readonly McpVocabEntry[]> =',
    '  buildVocabByTopic(MCP_VOCAB_CATALOG);',
    '',
  ].join('\n');
}

function main() {
  const batchResults = BATCH_SOURCES.map(({ filePath, exportName }) => {
    const entries = parseExportedVocabArray(filePath, exportName);
    if (entries.length === 0) {
      throw new Error(`Parsed 0 entries from ${filePath}`);
    }
    return { exportName, entries };
  });

  const rawCombined = batchResults.flatMap((batch) => batch.entries);
  const seenIds = new Set();
  const normalized = rawCombined.map((raw, index) => normalizeEntry(raw, index, seenIds));

  if (normalized.length !== EXPECTED_COUNT || seenIds.size !== EXPECTED_COUNT) {
    throw new Error(
      `Expected ${EXPECTED_COUNT} unique entries, got ${normalized.length} entries (${seenIds.size} unique IDs)`,
    );
  }

  const output = renderCatalogTs(normalized);
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, output, 'utf8');

  const topicCounts = Object.fromEntries(VALID_TOPICS.map((t) => [t, 0]));
  for (const item of normalized) {
    topicCounts[item.topic] += 1;
  }

  const splitSummary = batchResults.map((b) => `${b.exportName}=${b.entries.length}`).join(', ');
  console.log(
    `Synced ${normalized.length} unique vocab entries (${splitSummary}) -> ${path.relative(REPO_ROOT, OUTPUT_PATH)}`,
  );
  console.log(`Topics: ${JSON.stringify(topicCounts)}`);
}

main();
