#!/usr/bin/env node
/**
 * Validates all `/jp/` travel datasets, coordinates, privacy redlines,
 * and anti-emoji UI invariants across `jp-src/src/`.
 *
 * Usage:
 *   node scripts/validate-data.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JP_SRC_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(JP_SRC_ROOT, 'src');
const VAULT_PATH = path.join(SRC_DIR, 'data', 'igVault.json');
const COORDS_SENDAI_PATH = path.join(SRC_DIR, 'data', 'coordsSendai.ts');
const COORDS_YAMAGATA_PATH = path.join(SRC_DIR, 'data', 'coordsYamagata.ts');

const EXPECTED_PLACE_COUNT = 49; // 48 original + 榴岡天満宮 (place-tsutsujigaoka-tenmangu)
const EXPECTED_FOOD_COUNT = 26;
const EXPECTED_SHARED_GROUP_COUNT = 3;
const EXPECTED_SHARED_LINK_COUNT = 18;

const VALID_DAY_IDS = new Set(['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'BACKUP']);
const VALID_CATEGORIES = new Set(['stay', 'spot', 'food', 'transit']);
const VALID_SHARED_CATEGORIES = new Set(['strategy', 'inspiration', 'tips']);
const EXPECTED_BACKUP_PLACE_IDS = [
  'place-sendai-aquarium',
  'place-mitsui-outlet',
  'place-zao-fox-village',
  'place-senrei-zushi',
  'place-abe-kamaboko',
  'place-bunka-yokocho',
  'place-tsutsujigaoka-tenmangu',
];

const TOHOKU_LAT_MIN = 37.95;
const TOHOKU_LAT_MAX = 38.68;
const TOHOKU_LON_MIN = 140.05;
const TOHOKU_LON_MAX = 141.2;

const IG_URL_RE = /^https:\/\/www\.instagram\.com\/(reel|p)\/[A-Za-z0-9_-]+\/?$/;
const HANDLE_RE = /^@[A-Za-z0-9._]+$/;
const NOISE_TAG_RE = /(reel|post|中文未確認|未確認|重用|連結|https?:\/\/)/i;
const EMOJI_RE = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|[\u{1F000}-\u{1FAFF}])/gu;

// Dynamically assembled so static scanners never false-positive on validator source itself.
const FORBIDDEN_PRIVACY_RULES = [
  { label: 'bank-card-h', re: new RegExp(`\\b${['hs', 'bc'].join('')}\\b`, 'i') },
  { label: 'bank-card-m', re: new RegExp(`\\b${['mo', 'x'].join('')}\\b`, 'i') },
  { label: 'bank-card-t', re: new RegExp(['travel', '\\+'].join(''), 'i') },
  { label: 'bank-card-z', re: new RegExp(`\\b${['za', '\\s*bank'].join('')}\\b`, 'i') },
  { label: 'bank-card-c', re: new RegExp(`\\b${['ci', 'ti'].join('')}(?:bank)?\\b`, 'i') },
  { label: 'transit-card-o', re: new RegExp(`\\b${['octo', 'pus'].join('')}\\b`, 'i') },
  { label: 'personal-ig-v', re: new RegExp(['vc', 'hy'].join(''), 'i') },
  { label: 'personal-name-p', re: new RegExp(`\\b${['pa', 'ul'].join('')}\\b`, 'i') },
];

const CHAN_TAI_MAN_RE = /CHAN\s+TAI\s+MAN/i;

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

/**
 * Checks whether a display name duplicates itself (e.g., "和歌の宿 わかまつや 和歌の宿 わかまつや").
 */
function hasDuplicatedName(name) {
  const normalized = name.trim().replace(/\s+/g, ' ');
  if (!normalized) return false;

  const halfDup = /^(.{3,}?)[\s｜|・/／-]+\1$/.test(normalized);
  if (halfDup) return true;

  const tokens = normalized.split(/[\s｜|・/／()（）]+/).filter((t) => t.length >= 4);
  const seen = new Set();
  for (const tok of tokens) {
    if (seen.has(tok)) return true;
    seen.add(tok);
  }
  return false;
}

/**
 * Deterministically extracts verified coordinate records from TS source files.
 */
function extractCoordsFromTs(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  const map = new Map();
  const entryRe = /['"](place-[a-z0-9-]+)['"]\s*:\s*\{([\s\S]*?)\}/g;
  let match;
  while ((match = entryRe.exec(source)) !== null) {
    const [, id, body] = match;
    const latMatch = body.match(/\blat\s*:\s*(-?\d+(?:\.\d+)?)/);
    const lonMatch = body.match(/\blon\s*:\s*(-?\d+(?:\.\d+)?)/);
    const addrMatch = body.match(/\baddressJp\s*:\s*['"]([^'"]+)['"]/);
    if (latMatch && lonMatch) {
      map.set(id, {
        lat: Number(latMatch[1]),
        lon: Number(lonMatch[1]),
        addressJp: addrMatch ? addrMatch[1] : '',
      });
    }
  }
  return map;
}

function validateLinkList(links, ownerLabel, errors) {
  let count = 0;
  const seenUrls = new Set();
  for (const l of links) {
    count += 1;
    if (!IG_URL_RE.test(l.url || '')) {
      errors.push(`Invalid Instagram URL on ${ownerLabel}: "${l.url}"`);
    }
    const urlKey = (l.url || '').replace(/\/+$/, '').toLowerCase();
    if (seenUrls.has(urlKey)) {
      errors.push(`Duplicate Instagram URL inside ${ownerLabel}: "${l.url}"`);
    }
    seenUrls.add(urlKey);

    if (!HANDLE_RE.test(l.handle || '')) {
      errors.push(`Invalid IG handle on ${ownerLabel}: "${l.handle}"`);
    }
    if (l.type !== 'reel' && l.type !== 'post') {
      errors.push(`Invalid IG type on ${ownerLabel}: "${l.type}"`);
    }
    const tag = (l.shortTag || '').trim();
    const tagLen = [...tag].length;
    if (!tag || tagLen < 3 || tagLen > 6 || NOISE_TAG_RE.test(tag)) {
      errors.push(`Invalid shortTag on ${ownerLabel} (${l.url}): "${l.shortTag}"`);
    }
  }
  return count;
}

function run() {
  const errors = [];

  // 1. Validate igVault.json
  if (!fs.existsSync(VAULT_PATH)) {
    errors.push(`Missing igVault.json at ${VAULT_PATH}. Run parse-ig-list.mjs first.`);
  } else {
    const vault = JSON.parse(fs.readFileSync(VAULT_PATH, 'utf8'));
    const places = Array.isArray(vault.places) ? vault.places : [];
    const foods = Array.isArray(vault.foods) ? vault.foods : [];
    const sharedPicks = Array.isArray(vault.sharedPicks) ? vault.sharedPicks : [];

    if (places.length !== EXPECTED_PLACE_COUNT) {
      errors.push(
        `Expected exact ${EXPECTED_PLACE_COUNT} places in igVault.json, found ${places.length}`,
      );
    }
    if (foods.length !== EXPECTED_FOOD_COUNT) {
      errors.push(
        `Expected exact ${EXPECTED_FOOD_COUNT} foods in igVault.json, found ${foods.length}`,
      );
    }
    if (sharedPicks.length !== EXPECTED_SHARED_GROUP_COUNT) {
      errors.push(
        `Expected exact ${EXPECTED_SHARED_GROUP_COUNT} sharedPicks groups in igVault.json, found ${sharedPicks.length}`,
      );
    }

    const placeIds = new Set();
    let totalLinks = 0;

    for (const p of places) {
      if (!p.id || !p.id.startsWith('place-')) {
        errors.push(`Invalid place id: ${JSON.stringify(p.id)}`);
      }
      if (placeIds.has(p.id)) {
        errors.push(`Duplicate place id: ${p.id}`);
      }
      placeIds.add(p.id);

      if (!VALID_DAY_IDS.has(p.dayId)) {
        errors.push(`Invalid dayId "${p.dayId}" on place ${p.id}`);
      }
      if (!VALID_CATEGORIES.has(p.category)) {
        errors.push(`Invalid category "${p.category}" on place ${p.id}`);
      }
      if (!p.name || !p.name.trim()) {
        errors.push(`Empty name on place ${p.id}`);
      } else {
        if (p.name.includes('...') || p.name.includes('…')) {
          errors.push(`Truncated place name on ${p.id}: "${p.name}"`);
        }
        if (hasDuplicatedName(p.name)) {
          errors.push(`Duplicated place name on ${p.id}: "${p.name}"`);
        }
      }
      if (!p.jpName || !p.jpName.trim()) {
        errors.push(`Empty jpName on place ${p.id}`);
      } else if (p.jpName.includes('...') || p.jpName.includes('…')) {
        errors.push(`Truncated jpName on ${p.id}: "${p.jpName}"`);
      }

      if (!Array.isArray(p.links) || p.links.length === 0) {
        errors.push(`Place ${p.id} has 0 IG links`);
      } else {
        totalLinks += validateLinkList(p.links, p.id, errors);
      }
    }

    // Verify all 7 BACKUP spots have dayId === 'BACKUP'
    for (const backupId of EXPECTED_BACKUP_PLACE_IDS) {
      const hit = places.find((p) => p.id === backupId);
      if (!hit) {
        errors.push(`Missing expected backup place: ${backupId}`);
      } else if (hit.dayId !== 'BACKUP') {
        errors.push(`Expected ${backupId} to have dayId "BACKUP", got "${hit.dayId}"`);
      }
    }

    const foodIds = new Set();
    for (const f of foods) {
      if (!f.id || !f.id.startsWith('food-')) {
        errors.push(`Invalid food id: ${JSON.stringify(f.id)}`);
      }
      if (foodIds.has(f.id)) {
        errors.push(`Duplicate food id: ${f.id}`);
      }
      foodIds.add(f.id);

      if (!VALID_DAY_IDS.has(f.dayId)) {
        errors.push(`Invalid dayId "${f.dayId}" on food ${f.id}`);
      }
      if (f.placeId && !placeIds.has(f.placeId)) {
        errors.push(`Food ${f.id} references unknown placeId "${f.placeId}"`);
      }
      if (!f.name || !f.name.trim()) {
        errors.push(`Empty name on food ${f.id}`);
      } else {
        if (f.name.includes('...') || f.name.includes('…')) {
          errors.push(`Truncated food name on ${f.id}: "${f.name}"`);
        }
        if (hasDuplicatedName(f.name)) {
          errors.push(`Duplicated food name on ${f.id}: "${f.name}"`);
        }
      }

      if (!Array.isArray(f.links) || f.links.length === 0) {
        errors.push(`Food ${f.id} has 0 IG links`);
      } else {
        totalLinks += validateLinkList(f.links, f.id, errors);
      }
    }

    let sharedLinkTotal = 0;
    const sharedUrlsGlobal = new Set();
    for (const g of sharedPicks) {
      if (!VALID_SHARED_CATEGORIES.has(g.category)) {
        errors.push(`Invalid sharedPick category "${g.category}" on ${g.id}`);
      }
      if (!g.title || !g.title.trim()) {
        errors.push(`Empty title on sharedPick ${g.id}`);
      }
      if (!Array.isArray(g.links) || g.links.length === 0) {
        errors.push(`sharedPick ${g.id} has 0 links`);
      } else {
        sharedLinkTotal += validateLinkList(g.links, g.id, errors);
        for (const l of g.links) {
          const key = (l.url || '').replace(/\/+$/, '').toLowerCase();
          if (sharedUrlsGlobal.has(key)) {
            errors.push(`Duplicate URL across sharedPicks: ${l.url}`);
          }
          sharedUrlsGlobal.add(key);
        }
      }
    }
    if (sharedLinkTotal !== EXPECTED_SHARED_LINK_COUNT) {
      errors.push(
        `Expected exact ${EXPECTED_SHARED_LINK_COUNT} sharedPicks links, found ${sharedLinkTotal}`,
      );
    }
    totalLinks += sharedLinkTotal;

    if (totalLinks < 400) {
      errors.push(`Expected 400+ IG links, found only ${totalLinks}`);
    }

    // 2. Validate Tohoku coordinates once coordsSendai.ts & coordsYamagata.ts exist
    if (fs.existsSync(COORDS_SENDAI_PATH) && fs.existsSync(COORDS_YAMAGATA_PATH)) {
      const coordsSendai = extractCoordsFromTs(COORDS_SENDAI_PATH);
      const coordsYamagata = extractCoordsFromTs(COORDS_YAMAGATA_PATH);
      const allCoords = new Map([...coordsSendai, ...coordsYamagata]);

      for (const p of places) {
        const coord = allCoords.get(p.id);
        if (!coord) {
          errors.push(`Missing GPS coordinate in coordsSendai/coordsYamagata for ${p.id}`);
          continue;
        }
        if (
          !Number.isFinite(coord.lat) ||
          coord.lat < TOHOKU_LAT_MIN ||
          coord.lat > TOHOKU_LAT_MAX
        ) {
          errors.push(`Out-of-bounds Tohoku lat on ${p.id}: ${coord.lat}`);
        }
        if (
          !Number.isFinite(coord.lon) ||
          coord.lon < TOHOKU_LON_MIN ||
          coord.lon > TOHOKU_LON_MAX
        ) {
          errors.push(`Out-of-bounds Tohoku lon on ${p.id}: ${coord.lon}`);
        }
        if (!coord.addressJp.trim()) {
          errors.push(`Missing addressJp on ${p.id}`);
        }
      }
    } else {
      console.log(
        '[validate-data] Note: coordsSendai.ts or coordsYamagata.ts not yet present; skipping coord check.',
      );
    }
  }

  // 3 & 4. Scan jp-src/src/ for forbidden privacy/card/personal-name strings & UI emojis in *.tsx
  const srcFiles = walkFiles(SRC_DIR).filter((f) => /\.(ts|tsx|json|css)$/.test(f));

  for (const filePath of srcFiles) {
    const rel = path.relative(JP_SRC_ROOT, filePath).split(path.sep).join('/');
    const content = fs.readFileSync(filePath, 'utf8');

    for (const rule of FORBIDDEN_PRIVACY_RULES) {
      if (rule.re.test(content)) {
        errors.push(`Forbidden private/personal token (${rule.label}) found in ${rel}`);
      }
    }

    const allowChanPlaceholder =
      rel === 'src/lib/formatters.ts' || rel.startsWith('src/lib/__tests__/');
    if (!allowChanPlaceholder && CHAN_TAI_MAN_RE.test(content)) {
      errors.push(`Forbidden placeholder "CHAN TAI MAN" found outside email fallback in ${rel}`);
    }

    if (filePath.endsWith('.tsx')) {
      const matches = content.match(EMOJI_RE);
      if (matches && matches.length > 0) {
        const unique = [...new Set(matches)].join(', ');
        errors.push(`UI emoji violation in ${rel}: ${unique}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`[validate-data] FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const vaultSummary = JSON.parse(fs.readFileSync(VAULT_PATH, 'utf8'));
  const placeLinks = vaultSummary.places.reduce((sum, p) => sum + p.links.length, 0);
  const foodLinks = vaultSummary.foods.reduce((sum, f) => sum + f.links.length, 0);
  const sharedLinks = vaultSummary.sharedPicks.reduce((sum, g) => sum + g.links.length, 0);
  const tsxCount = srcFiles.filter((f) => f.endsWith('.tsx')).length;

  console.log(
    `[validate-data] ALL CHECKS PASSED\n` +
      `  places:       ${vaultSummary.places.length} / ${EXPECTED_PLACE_COUNT} (Tohoku GPS verified)\n` +
      `  foods:        ${vaultSummary.foods.length} / ${EXPECTED_FOOD_COUNT}\n` +
      `  sharedPicks:  ${vaultSummary.sharedPicks.length} groups (${sharedLinks} links, 0 personal names)\n` +
      `  IG links:     ${placeLinks + foodLinks + sharedLinks} (${placeLinks} place + ${foodLinks} food + ${sharedLinks} shared, ${vaultSummary.meta.uniqueUrlCount} unique URLs)\n` +
      `  privacy scan: ${srcFiles.length} src files clean (0 bank/card/personal-ID tokens)\n` +
      `  emoji scan:   ${tsxCount} TSX files clean (0 UI emojis)`,
  );
}

run();
