import type { EmailFormValues } from '../types/trip';

/**
 * Map common Traditional Chinese <-> Japanese Shinjitai equivalents strictly for
 * duplicate detection (never mutating the returned display string).
 */
const KANJI_EQUIV_MAP: Record<string, string> = {
  溫: '温',
  藏: '蔵',
  站: '駅',
  寶: '宝',
  巖: '巌',
  瀧: '滝',
  澤: '沢',
  燒: '焼',
  廣: '広',
  櫻: '桜',
  氣: '気',
  點: '点',
  燈: '灯',
  冰: '氷',
  峽: '峡',
  禪: '禅',
  橫: '横',
  麵: '麺',
  壽: '寿',
  鐵: '鉄',
  雙: '双',
  條: '条',
  灣: '湾',
  國: '国',
  區: '区',
};

function collapseSpaces(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function normalizeForCompare(value: string): string {
  const mapped = Array.from(value.toLowerCase())
    .map((ch) => KANJI_EQUIV_MAP[ch] ?? ch)
    .join('');
  return mapped.replace(/[\s\u3000・·/／\-—–()（）\[\]【】「」『』,，.。]+/g, '');
}

/**
 * Removes accidental self-duplication inside a single place name string
 * (e.g. "和歌の宿 わかまつや 和歌の宿 わかまつや" or "銀山溫泉（銀山温泉）"),
 * without ever truncating or appending "...".
 */
function dedupeSingleName(raw: string): string {
  let clean = collapseSpaces(raw);
  if (!clean) return '';

  // 1. Space-separated doubled phrase (including minor spacing/kanji variants): "X X" -> "X"
  for (let i = 1; i < clean.length - 1; i++) {
    if (clean[i] !== ' ') continue;
    const left = clean.slice(0, i).trim();
    const right = clean.slice(i + 1).trim();
    const normLeft = normalizeForCompare(left);
    const normRight = normalizeForCompare(right);
    if (normLeft && normLeft === normRight) {
      clean = left;
      break;
    }
  }

  // 2. Separator-duplicated phrase: "X / X", "X／X", "X · X", "X — X"
  const sepMatch = clean.match(/^(.+?)\s*(?:\/|／|·|—|–|\|)\s*(.+)$/);
  if (sepMatch) {
    const left = sepMatch[1].trim();
    const right = sepMatch[2].trim();
    const normLeft = normalizeForCompare(left);
    const normRight = normalizeForCompare(right);
    if (normLeft && normRight) {
      if (normLeft === normRight || normLeft.includes(normRight)) {
        clean = left;
      } else if (normRight.includes(normLeft)) {
        clean = right;
      }
    }
  }

  // 3. Parenthetical duplicate: "X（X）" or "X (X)" (keeps distinct aliases like "宝珠山 立石寺（山寺）")
  const parenMatch = clean.match(/^(.+?)\s*[（(]([^（）()]+)[）)]$/);
  if (parenMatch) {
    const outer = parenMatch[1].trim();
    const inner = parenMatch[2].trim();
    const normOuter = normalizeForCompare(outer);
    const normInner = normalizeForCompare(inner);
    if (normOuter && normInner && (normOuter === normInner || normOuter.includes(normInner))) {
      clean = outer;
    } else if (normOuter && normInner && normInner.includes(normOuter)) {
      clean = inner;
    }
  }

  return clean;
}

/**
 * Returns a clean, full, deduplicated place display name.
 * Never duplicates identical or substring-contained names, and never truncates with "...".
 */
export function formatPlaceName(name: string, jpName?: string): string {
  const cleanName = dedupeSingleName(name ?? '');
  const cleanJp = dedupeSingleName(jpName ?? '');

  if (!cleanName) {
    return cleanJp;
  }

  if (!cleanJp) {
    return cleanName;
  }

  const normName = normalizeForCompare(cleanName);
  const normJp = normalizeForCompare(cleanJp);

  // If cleanName accidentally contains cleanJp appended at the end after whitespace, strip the redundant tail.
  if (cleanName.endsWith(cleanJp) && cleanName.length > cleanJp.length) {
    const prefix = cleanName.slice(0, cleanName.length - cleanJp.length).trim();
    if (prefix && normalizeForCompare(prefix) === normJp) {
      return prefix;
    }
  }

  // Identical or substring-contained names collapse cleanly to the primary display name.
  if (normName === normJp || normName.includes(normJp) || normJp.includes(normName)) {
    return cleanName;
  }

  return cleanName;
}

/**
 * Builds an official Google Maps search URL for a Japanese place name,
 * falling back to coordinates if jpName is blank.
 */
export function buildGoogleMapsUrl(jpName: string, lat?: number, lon?: number): string {
  const query = collapseSpaces(jpName ?? '');
  if (query) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  if (
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    typeof lon === 'number' &&
    Number.isFinite(lon)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lon}`)}`;
  }

  return 'https://www.google.com/maps/';
}

const EMAIL_FALLBACKS: Record<keyof EmailFormValues, string> = {
  guestName: '[你的英文姓名，如 CHAN TAI MAN]',
  guestEmail: '[你的電郵地址]',
  stayARef: '[填 Stay A 預約編號]',
  stayBRef: '[填 Stay B 預約編號]',
  wakamatsuyaRef: '[填預約編號]',
  bagCount: '2',
};

/**
 * Interpolates local-only guest booking fields into a Japanese hotel email template
 * using clean Traditional Chinese placeholders whenever a field is left blank.
 */
export function interpolateEmail(template: string, form: EmailFormValues): string {
  if (!template) return '';

  return template.replace(/\{\{(\w+)\}\}/g, (match, rawKey: string) => {
    if (!(rawKey in EMAIL_FALLBACKS)) {
      return match;
    }
    const key = rawKey as keyof EmailFormValues;
    const rawValue = form?.[key];
    const trimmed = typeof rawValue === 'string' ? rawValue.trim() : '';
    return trimmed || EMAIL_FALLBACKS[key];
  });
}
