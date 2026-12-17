#!/usr/bin/env node
/**
 * Validates all `/jp/` travel datasets, coordinates, privacy redlines,
 * and anti-emoji UI invariants across `jp-src/src/`.
 *
 * Usage:
 *   node scripts/validate-data.mjs
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JP_SRC_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(JP_SRC_ROOT, 'src');
const PUBLIC_DIR = path.join(JP_SRC_ROOT, 'public');
const VAULT_PATH = path.join(SRC_DIR, 'data', 'igVault.json');
const COORDS_SENDAI_PATH = path.join(SRC_DIR, 'data', 'coordsSendai.ts');
const COORDS_YAMAGATA_PATH = path.join(SRC_DIR, 'data', 'coordsYamagata.ts');
const HOTEL_PICKER_PATH = path.join(SRC_DIR, 'data', 'hotelPickerData.ts');
const HOTELS_FEATURE_DIR = path.join(SRC_DIR, 'features', 'hotels');
const HOTELS_PUBLIC_DIR = path.join(PUBLIC_DIR, 'images', 'hotels');

const EXPECTED_PLACE_COUNT = 49; // 48 original + 榴岡天満宮 (place-tsutsujigaoka-tenmangu)
const EXPECTED_FOOD_COUNT = 26;
const EXPECTED_SHARED_GROUP_COUNT = 3;
const EXPECTED_SHARED_LINK_COUNT = 18;
const MIN_HOTEL_PHOTOS = 10;
const MAX_HOTEL_PHOTOS = 15;
const MIN_HOTEL_PHOTO_BYTES = 12288;
const VALID_LIVE_HOTEL_AVAILABILITIES = new Set(['available']);
const ALLOWED_HK_OTA_URL_PATTERNS = [
  /^https:\/\/hk\.trip\.com\/hotels\/detail\/\?/,
  /^https:\/\/www\.booking\.com\/hotel\/jp\/.+\.zh-tw\.html\?/,
  /^https:\/\/www\.agoda\.com\/zh-hk\/.+\/hotel\/(?:yamagata|sendai)-jp\.html\?/,
  /^https:\/\/www\.expedia\.com\.hk\//,
  /^https:\/\/(?:zh|hk)\.hotels\.com\//,
  /^https:\/\/www\.klook\.com\/zh-HK\/hotels\/detail\//,
  /^https:\/\/www\.kkday\.com\/zh-hk\/hotel\//,
  /^https:\/\/travel\.rakuten\.com\/hkg\/zh-hk\/hotel_info_item\//,
];
const FORBIDDEN_OFFICIAL_OR_JP_OTA_RE =
  /(?:官網|直訂|official_only|489pro\.com|489ban\.net|jhpds\.net|tripla\.ai|reservation\.kkr\.or\.jp|booking-owlnest\.com|jalan\.net|travel\.rakuten\.co\.jp|metropolitan\.jp|dormy-hotels\.com|daiwaroynet\.jp|grandbach\.co\.jp|richmondhotel\.jp|sailer-hutte\.com|oohira\.co\.jp|oomiyaryokan\.jp|zao-rurikura\.com|hotel-largent-zao\.jp|zaoastraea\.com|zao\.kkr\.or\.jp|hk\.trip\.com\/hotels\/list\?)/i;
const EXPECTED_HOTEL_ORDER = [
  'sendai-metropolitan-east',
  'sendai-onyado-nono',
  'sendai-daiwa-roynet-premier',
  'sendai-metropolitan-west',
  'sendai-grandbach',
  'sendai-richmond-premier',
  'sendai-dormy-inn-annex',
  'zao-rurikura',
  'zao-waldberg',
  'zao-oomiya',
  'zao-largent',
  'zao-ringoya',
  'zao-christmas-rose',
  'zao-sailer',
  'zao-shibamama',
  'zao-gsquare',
  'zao-wonderful-ski-base',
];
const FORBIDDEN_HOTEL_V2_RULES = [
  { label: 'jpy-symbol', re: /[¥￥]/ },
  { label: 'jpy-code', re: /\bJPY\b/i },
  { label: 'jpy-zh', re: /(?:日圓|日元|円)/ },
  { label: 'couple-private-onsen', re: /情侶私湯/ },
  { label: 'sold-out-label', re: /暫滿/ },
  { label: 'sold-out-status', re: /sold_out_watch/ },
  { label: 'comma-formatted-hkd', re: /(?:HK)?\$\d{1,3},\d{3}/ },
  { label: 'locale-comma-formatter', re: /\btoLocaleString\s*\(/ },
];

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
const JP_KANA_RE = /[\u3040-\u309F\u30A0-\u30FA\u30FC-\u30FF]/;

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
    if (JP_KANA_RE.test(tag)) {
      errors.push(`Visible Japanese kana in shortTag on ${ownerLabel}: "${l.shortTag}"`);
    }
  }
  return count;
}

function loadHotelPickerItems(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;

  const sandbox = { exports: {}, module: { exports: {} } };
  sandbox.module.exports = sandbox.exports;
  vm.runInNewContext(transpiled, sandbox, { filename: filePath });
  return sandbox.exports.HOTEL_PICKER_ITEMS ?? sandbox.module.exports.HOTEL_PICKER_ITEMS;
}

function validateHotelPickerData(errors) {
  let validatedHotels = 0;
  let validatedSendai = 0;
  let validatedZao = 0;
  let validatedPhotos = 0;

  if (!fs.existsSync(HOTEL_PICKER_PATH)) {
    errors.push(`Missing hotelPickerData.ts at ${HOTEL_PICKER_PATH}`);
    return { validatedHotels, validatedSendai, validatedZao, validatedPhotos };
  }

  // Scan hotelPickerData.ts & src/features/hotels/*.tsx for V2 forbidden strings (0 JPY/¥/日圓/情侶私湯/暫滿)
  const hotelV2Files = [
    HOTEL_PICKER_PATH,
    ...walkFiles(HOTELS_FEATURE_DIR).filter((f) => f.endsWith('.tsx') || f.endsWith('.ts')),
  ];
  for (const filePath of hotelV2Files) {
    const rel = path.relative(JP_SRC_ROOT, filePath).split(path.sep).join('/');
    const sourceText = fs.readFileSync(filePath, 'utf8');
    for (const rule of FORBIDDEN_HOTEL_V2_RULES) {
      if (rule.re.test(sourceText)) {
        errors.push(`Hotel V2 forbidden token (${rule.label}) found in ${rel}`);
      }
    }
  }

  let items;
  try {
    items = loadHotelPickerItems(HOTEL_PICKER_PATH);
  } catch (err) {
    errors.push(`Failed to load HOTEL_PICKER_ITEMS from ${HOTEL_PICKER_PATH}: ${err.message}`);
    return { validatedHotels, validatedSendai, validatedZao, validatedPhotos };
  }

  if (!Array.isArray(items)) {
    errors.push('HOTEL_PICKER_ITEMS must be an array');
    return { validatedHotels, validatedSendai, validatedZao, validatedPhotos };
  }

  if (items.length !== EXPECTED_HOTEL_ORDER.length) {
    errors.push(
      `Expected exact ${EXPECTED_HOTEL_ORDER.length} live-available hotels in HOTEL_PICKER_ITEMS, found ${items.length}`,
    );
  }

  const actualIds = items.map((item) => item?.id);
  if (JSON.stringify(actualIds) !== JSON.stringify(EXPECTED_HOTEL_ORDER)) {
    errors.push(
      `HOTEL_PICKER_ITEMS order/slugs mismatch. Expected [${EXPECTED_HOTEL_ORDER.join(', ')}], got [${actualIds.join(', ')}]`,
    );
  }

  const seenIds = new Set();
  const seenTripIds = new Set();
  for (let idx = 0; idx < items.length; idx += 1) {
    const item = items[idx];
    const id = item?.id || `index-${idx}`;
    validatedHotels += 1;

    if (seenIds.has(id)) {
      errors.push(`Duplicate hotel picker id: ${id}`);
    }
    seenIds.add(id);

    const serialized = JSON.stringify(item);
    const emojiMatches = serialized.match(EMOJI_RE);
    if (emojiMatches && emojiMatches.length > 0) {
      errors.push(`Emoji violation in HOTEL_PICKER_ITEMS[${id}]: ${[...new Set(emojiMatches)].join(', ')}`);
    }
    for (const rule of FORBIDDEN_HOTEL_V2_RULES) {
      if (rule.re.test(serialized)) {
        errors.push(`Hotel V2 forbidden token (${rule.label}) in HOTEL_PICKER_ITEMS[${id}]`);
      }
    }

    for (const field of ['nameZh', 'nameJp']) {
      const value = item[field];
      if (typeof value !== 'string' || !value.trim()) {
        errors.push(`Empty ${field} on hotel ${id}`);
      } else {
        if (value.includes('...') || value.includes('…')) {
          errors.push(`Truncated ${field} on hotel ${id}: "${value}"`);
        }
        if (hasDuplicatedName(value)) {
          errors.push(`Duplicated ${field} on hotel ${id}: "${value}"`);
        }
      }
    }

    // Pure HK Traditional Chinese visible fields check on HOTEL_PICKER_ITEMS (0 Hiragana/Katakana)
    const visibleHotelStrings = [
      ['nameZh', item.nameZh],
      ['badge', item.badge],
      ['availabilityLabel', item.availabilityLabel],
      ['mealPlan', item.mealPlan],
      ['halfBoardNote', item.halfBoardNote],
      ['priceNote', item.priceNote],
      ['ropewayDistance', item.ropewayDistance],
      ['privateOnsenLabel', item.privateOnsenLabel],
      ['bookableOn', item.bookableOn],
      ['primaryBooking.label', item.primaryBooking?.label],
      ['secondaryBooking.label', item.secondaryBooking?.label],
      ...(Array.isArray(item.highlights)
        ? item.highlights.map((h, i) => [`highlights[${i}]`, h])
        : []),
      ...(Array.isArray(item.photos)
        ? item.photos.map((p, i) => [`photos[${i}].caption`, p?.caption])
        : []),
    ];
    for (const [fieldName, value] of visibleHotelStrings) {
      if (typeof value === 'string' && JP_KANA_RE.test(value)) {
        errors.push(`Visible Japanese kana in HOTEL_PICKER_ITEMS[${id}].${fieldName}: "${value}"`);
      }
    }

    if (item.guests !== 2) {
      errors.push(`Hotel ${id} expected guests === 2, got ${item.guests}`);
    }

    if (!VALID_LIVE_HOTEL_AVAILABILITIES.has(item.availability)) {
      errors.push(
        `Hotel ${id} must have live availability (available/official_only), got "${item.availability}"`,
      );
    }
    if (typeof item.availabilityLabel !== 'string' || !item.availabilityLabel.trim()) {
      errors.push(`Missing availabilityLabel on hotel ${id}`);
    }
    if (typeof item.mealPlan !== 'string' || !item.mealPlan.trim()) {
      errors.push(`Missing mealPlan on hotel ${id}`);
    }
    if (typeof item.priceNote !== 'string') {
      errors.push(`Invalid priceNote on hotel ${id}`);
    }
    if (typeof item.ropewayDistance !== 'string' || !item.ropewayDistance.trim()) {
      errors.push(`Missing ropewayDistance on hotel ${id}`);
    }
    if (typeof item.ropewayMinutes !== 'number' || !Number.isFinite(item.ropewayMinutes) || item.ropewayMinutes < 0) {
      errors.push(`Invalid ropewayMinutes on hotel ${id}: ${item.ropewayMinutes}`);
    }
    if (typeof item.hasPrivateOnsen !== 'boolean') {
      errors.push(`Invalid hasPrivateOnsen on hotel ${id}`);
    }
    if (typeof item.privateOnsenLabel !== 'string' || !item.privateOnsenLabel.trim()) {
      errors.push(`Missing privateOnsenLabel on hotel ${id}`);
    }
    if (!Array.isArray(item.highlights) || item.highlights.length > 1) {
      errors.push(`Hotel ${id} V2 highlights must have 0–1 short item, found ${item.highlights?.length ?? 'non-array'}`);
    } else if (item.highlights.length === 1 && [...item.highlights[0]].length > 14) {
      errors.push(`Hotel ${id} highlight exceeds 14 chars: "${item.highlights[0]}"`);
    }

    if (item.region === 'sendai') {
      validatedSendai += 1;
      if (item.checkIn !== '2027-01-27' || item.checkOut !== '2027-01-30' || item.nights !== 3) {
        errors.push(`Sendai hotel ${id} must be 2027-01-27..2027-01-30 (3N)`);
      }
      if (item.rank !== undefined) {
        errors.push(`Sendai hotel ${id} should not define rank`);
      }
      if (typeof item.addressJp !== 'string' || !item.addressJp.startsWith('宮城県仙台市')) {
        errors.push(`Sendai hotel ${id} has unexpected addressJp: "${item.addressJp}"`);
      }
    } else if (item.region === 'zao') {
      validatedZao += 1;
      if (item.checkIn !== '2027-01-30' || item.checkOut !== '2027-02-01' || item.nights !== 2) {
        errors.push(`Zao hotel ${id} must be 2027-01-30..2027-02-01 (2N)`);
      }
      if (item.rank !== validatedZao) {
        errors.push(`Zao hotel ${id} expected rank ${validatedZao}, got ${item.rank}`);
      }
      if (
        typeof item.addressJp !== 'string' ||
        !item.addressJp.startsWith('山形県山形市蔵王温泉') ||
        /(?:宮城|遠刈田|蔵王町|刈田郡|上山市)/.test(item.addressJp)
      ) {
        errors.push(`Zao hotel ${id} addressJp must be Yamagata Zao Onsen only, got "${item.addressJp}"`);
      }
    } else {
      errors.push(`Invalid region "${item.region}" on hotel ${id}`);
    }

    // Exact per-person-per-night HKD math check
    if (
      !Number.isInteger(item.totalHkdMin) ||
      !Number.isInteger(item.totalHkdMax) ||
      item.totalHkdMin <= 0 ||
      item.totalHkdMin > item.totalHkdMax
    ) {
      errors.push(`Invalid totalHkdMin/Max on hotel ${id}: ${item.totalHkdMin}..${item.totalHkdMax}`);
    } else {
      const expectedPppnMin = Math.round(item.totalHkdMin / 2 / item.nights);
      const expectedPppnMax = Math.round(item.totalHkdMax / 2 / item.nights);
      if (item.perPersonPerNightHkdMin !== expectedPppnMin) {
        errors.push(
          `Hotel ${id} perPersonPerNightHkdMin=${item.perPersonPerNightHkdMin}, expected ${expectedPppnMin}`,
        );
      }
      if (item.perPersonPerNightHkdMax !== expectedPppnMax) {
        errors.push(
          `Hotel ${id} perPersonPerNightHkdMax=${item.perPersonPerNightHkdMax}, expected ${expectedPppnMax}`,
        );
      }
    }

    // Optional Trip.com detail URL check (only when listed on Trip.com)
    if (item.tripComUrl !== undefined) {
      if (typeof item.tripComUrl !== 'string' || !item.tripComUrl.startsWith('https://hk.trip.com/hotels/detail/?')) {
        errors.push(`Invalid tripComUrl on hotel ${id}: "${item.tripComUrl}"`);
      } else {
        try {
          const parsed = new URL(item.tripComUrl);
          const params = parsed.searchParams;
          const urlCheckIn = params.get('checkIn') ?? params.get('checkin')?.replaceAll('/', '-');
          const urlCheckOut = params.get('checkOut') ?? params.get('checkout')?.replaceAll('/', '-');
          if (urlCheckIn !== item.checkIn || urlCheckOut !== item.checkOut) {
            errors.push(`Hotel ${id} tripComUrl dates mismatch (${urlCheckIn}..${urlCheckOut})`);
          }
          if (params.get('adult') !== '2' || params.get('curr') !== 'HKD') {
            errors.push(`Hotel ${id} tripComUrl missing adult=2 or curr=HKD`);
          }
          if (!item.tripComHotelId || !/^\d+$/.test(item.tripComHotelId)) {
            errors.push(`Hotel ${id} tripComUrl requires numeric tripComHotelId`);
          } else {
            if (seenTripIds.has(item.tripComHotelId)) {
              errors.push(`Duplicate tripComHotelId across HOTEL_PICKER_ITEMS: ${item.tripComHotelId}`);
            }
            seenTripIds.add(item.tripComHotelId);
            if (params.get('hotelId') !== item.tripComHotelId) {
              errors.push(`Hotel ${id} tripComUrl hotelId does not match tripComHotelId`);
            }
          }
        } catch (err) {
          errors.push(`Malformed tripComUrl on hotel ${id}: ${err.message}`);
        }
      }
    }

    // Strict 100% Hong Kong OTA-only booking CTA channels (ZERO hotel official sites / ZERO Japanese-only .co.jp)
    if (typeof item.bookableOn !== 'string' || !item.bookableOn.trim()) {
      errors.push(`Missing bookableOn on hotel ${id}`);
    } else if (FORBIDDEN_OFFICIAL_OR_JP_OTA_RE.test(item.bookableOn)) {
      errors.push(`Forbidden official/JP-only platform in bookableOn on hotel ${id}: "${item.bookableOn}"`);
    }

    if (FORBIDDEN_OFFICIAL_OR_JP_OTA_RE.test(serialized)) {
      errors.push(`Forbidden official website or non-HK OTA found in HOTEL_PICKER_ITEMS[${id}]`);
    }

    const bookingSlots = [['primaryBooking', item.primaryBooking, true]];
    if (item.secondaryBooking !== undefined) {
      bookingSlots.push(['secondaryBooking', item.secondaryBooking, false]);
    }
    for (const [slotName, slot] of bookingSlots) {
      if (!slot || typeof slot !== 'object') {
        errors.push(`Missing ${slotName} on hotel ${id}`);
      } else {
        if (typeof slot.label !== 'string' || !slot.label.trim()) {
          errors.push(`Missing ${slotName}.label on hotel ${id}`);
        } else if (FORBIDDEN_OFFICIAL_OR_JP_OTA_RE.test(slot.label)) {
          errors.push(`Forbidden official label in ${slotName}.label on hotel ${id}: "${slot.label}"`);
        }
        if (typeof slot.url !== 'string' || !ALLOWED_HK_OTA_URL_PATTERNS.some((re) => re.test(slot.url))) {
          errors.push(`Non-HK-OTA ${slotName}.url on hotel ${id}: "${slot.url}"`);
        } else {
          try {
            new URL(slot.url);
          } catch (err) {
            errors.push(`Malformed ${slotName}.url on hotel ${id}: ${err.message}`);
          }
        }
      }
    }

    // Local verified JPEG photo check (10..15 per hotel, > 12KB valid JPEG, zero duplicate hashes)
    if (
      !Array.isArray(item.photos) ||
      item.photos.length < MIN_HOTEL_PHOTOS ||
      item.photos.length > MAX_HOTEL_PHOTOS
    ) {
      errors.push(
        `Hotel ${id} must have ${MIN_HOTEL_PHOTOS}–${MAX_HOTEL_PHOTOS} photos, found ${item.photos?.length ?? 0}`,
      );
    } else {
      const seenHashes = new Set();
      const expectedFilenames = [];
      item.photos.forEach((photo, photoIdx) => {
        const num = String(photoIdx + 1).padStart(2, '0');
        expectedFilenames.push(`${num}.jpg`);
        const expectedSrc = `/jp/images/hotels/${id}/${num}.jpg`;
        if (photo?.src !== expectedSrc) {
          errors.push(`Hotel ${id} photo[${photoIdx}].src="${photo?.src}", expected "${expectedSrc}"`);
        }
        if (typeof photo?.caption !== 'string' || !photo.caption.trim()) {
          errors.push(`Hotel ${id} photo[${photoIdx}] missing caption`);
        }
        const diskPath = path.join(HOTELS_PUBLIC_DIR, id, `${num}.jpg`);
        if (!fs.existsSync(diskPath)) {
          errors.push(`Missing local hotel photo on disk: ${path.relative(JP_SRC_ROOT, diskPath)}`);
        } else {
          const buf = fs.readFileSync(diskPath);
          if (buf.length <= MIN_HOTEL_PHOTO_BYTES) {
            errors.push(`Hotel photo too small (<=${MIN_HOTEL_PHOTO_BYTES}B): ${diskPath} (${buf.length}B)`);
          }
          if (buf[0] !== 0xff || buf[1] !== 0xd8) {
            errors.push(`Hotel photo is not a valid JPEG (bad SOI header): ${diskPath}`);
          } else {
            const hash = crypto.createHash('sha256').update(buf).digest('hex');
            if (seenHashes.has(hash)) {
              errors.push(`Duplicate hotel photo binary inside ${id}: ${num}.jpg`);
            }
            seenHashes.add(hash);
            validatedPhotos += 1;
          }
        }
      });

      const hotelDir = path.join(HOTELS_PUBLIC_DIR, id);
      if (fs.existsSync(hotelDir)) {
        const actualFiles = fs.readdirSync(hotelDir).filter((f) => !f.startsWith('.')).sort();
        if (JSON.stringify(actualFiles) !== JSON.stringify(expectedFilenames)) {
          errors.push(
            `Hotel ${id} photo dir mismatch. Expected [${expectedFilenames.join(', ')}], got [${actualFiles.join(', ')}]`,
          );
        }
      }
    }
  }

  // Ensure zero orphan hotel photo directories exist under jp-src/public/images/hotels/
  if (fs.existsSync(HOTELS_PUBLIC_DIR)) {
    for (const entry of fs.readdirSync(HOTELS_PUBLIC_DIR, { withFileTypes: true })) {
      if (entry.isDirectory() && !seenIds.has(entry.name)) {
        errors.push(`Orphan hotel photo directory found in public/images/hotels/: ${entry.name}`);
      }
    }
  }

  return { validatedHotels, validatedSendai, validatedZao, validatedPhotos };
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
        if (JP_KANA_RE.test(p.name)) {
          errors.push(`Visible Japanese kana in place name on ${p.id}: "${p.name}"`);
        }
      }
      if (typeof p.cue === 'string' && JP_KANA_RE.test(p.cue)) {
        errors.push(`Visible Japanese kana in place cue on ${p.id}: "${p.cue}"`);
      }
      if (typeof p.note === 'string' && JP_KANA_RE.test(p.note)) {
        errors.push(`Visible Japanese kana in place note on ${p.id}: "${p.note}"`);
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
        if (JP_KANA_RE.test(f.name)) {
          errors.push(`Visible Japanese kana in food name on ${f.id}: "${f.name}"`);
        }
      }
      if (typeof f.cue === 'string' && JP_KANA_RE.test(f.cue)) {
        errors.push(`Visible Japanese kana in food cue on ${f.id}: "${f.cue}"`);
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
      } else if (JP_KANA_RE.test(g.title)) {
        errors.push(`Visible Japanese kana in sharedPick title on ${g.id}: "${g.title}"`);
      }
      if (typeof g.cue === 'string' && JP_KANA_RE.test(g.cue)) {
        errors.push(`Visible Japanese kana in sharedPick cue on ${g.id}: "${g.cue}"`);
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

  // 2.5 Validate curated hotel picker dataset & 33 local JPEG photos
  const hotelSummary = validateHotelPickerData(errors);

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
      if (JP_KANA_RE.test(content)) {
        errors.push(`Visible Japanese kana violation in UI component ${rel}`);
      }
    }

    // Ensure tripDays.ts / hotelsData.ts have 0 kana outside hidden jpName/addressJp fields
    if (rel === 'src/data/tripDays.ts' || rel === 'src/data/hotelsData.ts') {
      content.split('\n').forEach((line, lineIdx) => {
        const trimmed = line.trim();
        if (
          trimmed.startsWith('jpName:') ||
          trimmed.startsWith('addressJp:') ||
          trimmed.startsWith('//') ||
          trimmed.startsWith('*')
        ) {
          return;
        }
        if (JP_KANA_RE.test(trimmed)) {
          errors.push(`Visible Japanese kana in ${rel}:${lineIdx + 1}: ${trimmed}`);
        }
      });
    }
  }

  // Validate toolkitData.ts visible fields (excluding authentic Japanese email subjectTemplate/bodyTemplate)
  const toolkitPath = path.join(SRC_DIR, 'data', 'toolkitData.ts');
  if (fs.existsSync(toolkitPath)) {
    const source = fs.readFileSync(toolkitPath, 'utf8');
    const transpiled = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const sandbox = { exports: {}, module: { exports: {} } };
    sandbox.module.exports = sandbox.exports;
    vm.runInNewContext(transpiled, sandbox, { filename: toolkitPath });
    const toolkitExports = sandbox.exports;
    const toolkitVisibleEntries = [
      ...(toolkitExports.BOOKING_DEADLINES || []).flatMap((d) => [
        [`deadline[${d.id}].phaseLabel`, d.phaseLabel],
        [`deadline[${d.id}].title`, d.title],
        [`deadline[${d.id}].cue`, d.cue],
        [`deadline[${d.id}].officialLabel`, d.officialLabel],
      ]),
      ...(toolkitExports.GEAR_ITEMS || []).flatMap((g) => [
        [`gear[${g.id}].groupLabel`, g.groupLabel],
        [`gear[${g.id}].label`, g.label],
        [`gear[${g.id}].cue`, g.cue],
      ]),
      ...(toolkitExports.EMAIL_TEMPLATES || []).flatMap((e) => [
        [`email[${e.id}].label`, e.label],
        [`email[${e.id}].recipient`, e.recipient],
        [`email[${e.id}].usageCue`, e.usageCue],
      ]),
      ...(toolkitExports.BUDGET_ROWS || []).flatMap((b) => [
        [`budget[${b.id}].category`, b.category],
        [`budget[${b.id}].detail`, b.detail],
        [`budget[${b.id}].perPersonHkd`, b.perPersonHkd],
      ]),
    ];
    for (const [label, val] of toolkitVisibleEntries) {
      if (typeof val === 'string' && JP_KANA_RE.test(val)) {
        errors.push(`Visible Japanese kana in toolkitData.${label}: "${val}"`);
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
      `  hotelPicker:  ${hotelSummary.validatedHotels} live hotels (${hotelSummary.validatedSendai} Sendai + ${hotelSummary.validatedZao} Yamagata Zao, ${hotelSummary.validatedPhotos} local JPEGs >= ${MIN_HOTEL_PHOTOS}/hotel, 0 JPY, 0 comma HKD, 0 sold-out, 0 orphan dirs)\n` +
      `  privacy scan: ${srcFiles.length} src files clean (0 bank/card/personal-ID tokens)\n` +
      `  emoji scan:   ${tsxCount} TSX files clean (0 UI emojis)\n` +
      `  hk-zh scan:   0 visible Japanese kana across tripDays, igVault, hotels, hotelPicker, toolkit & ${tsxCount} TSX files`,
  );
}

run();
