#!/usr/bin/env node
/**
 * Playwright QA & visual verification harness for `/sleepless/index.html`.
 *
 * Verifies:
 *   1. Zero console errors, zero uncaught page errors, zero failed/404 requests.
 *   2. Static & live copy/compliance audit:
 *      - 0 Simplified Chinese characters, 0 emojis
 *      - 0 internal trip notes (`MCC`, `find one more hotel`, `甘溜溜`, `vv`)
 *      - 0 OSM copyright/attribution text
 *      - 0 minimap, zoom controls, loading screen, or logo elements
 *      - Single-file self-containment (no local sibling .js/.css/.json loaded)
 *   3. Desktop 1440x900 layout, z-order, build-up, label collision & framing:
 *      - 0px horizontal & vertical overflow
 *      - `SLEEPLESS` title sits BEHIND `<canvas>` (zIndex title < canvas), top near 2%
 *      - Build-up completes (+ hurry-on-click), labels clear top 8% & never overlap
 *      - `window.__sleepless.getDebugState()` across all 5 islands:
 *        yamagata, ginzan, sendai, matsushima, fox
 *      - Draw calls & real rAF FPS/frame-timing benchmark
 *   4. Time-of-day (12:00 / 18:35 / 21:00), ink switch, night readability,
 *      canvas drag, ruler drag, keyboard nav, label hover (#F7B21A + one-liner),
 *      click dive -> landing card (3 facts + Next/Back) -> Next hop -> Back & Escape,
 *      all 5 island transitions, and `prefers-reduced-motion: reduce`.
 *   5. Mobile 375x812 smoke test (0 errors, 0px overflow, readable non-overlapping HUD).
 *   6. Full-window 1440x900 screenshots saved to `--out-dir` + `qa-report.json`.
 *   7. Protected-site isolation (`git diff --stat -- . ':!sleepless' ':!MEMORY.md'`).
 *
 * Usage:
 *   node sleepless/tools/verify_sleepless.mjs \
 *     [--url http://127.0.0.1:8080/sleepless/index.html] \
 *     [--out-dir /path/to/screenshots] \
 *     [--software-gl] [--timeout 30000]
 */

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_OUT_DIR = '/Users/paul/.gemini/antigravity/brain/66a0106e-afda-49ef-a2a1-760e7c1430d1';

const ISLAND_CONFIGS = [
  { id: 'sendai', name: '仙台站西口', tall: true, shotHour: 20.0, shotFile: '01_sendai_night.png', label: 'Sendai 8PM night' },
  { id: 'yamagata', name: '山形站東口', tall: true, shotHour: 18.583, shotFile: '02_yamagata_dusk.png', label: 'Yamagata dusk' },
  { id: 'ginzan', name: '銀山溫泉', tall: false, shotHour: 18.583, shotFile: '03_ginzan_dusk.png', label: 'Ginzan Onsen dusk' },
  { id: 'matsushima', name: '松島海岸', tall: false, shotHour: 12.0, shotFile: '04_matsushima_day.png', label: 'Matsushima day' },
  { id: 'fox', name: '藏王狐狸村', tall: false, shotHour: 12.0, shotFile: '05_fox_day.png', label: 'Zao Fox Village day' },
];

const KNOWN_PLACE_NAMES = [
  '站東口', '藏王巴士站', '山牛街',
  '溫泉街', '大正浪漫館',
  '站西口', '一番町', '早餐街',
  '遊覽船碼頭', '五大堂',
  '抱狐狸', '下午場',
];

// Strictly Simplified-only Chinese characters (never valid in Hong Kong Traditional Chinese).
// Deliberately excludes valid HK Traditional/Cantonese characters such as 台/着/面/里/后/准/咗/喺/嘅/啲/曬.
const SIMPLIFIED_CHAR_SET = new Set([
  ...'简体门车马长东见贝风气书电发开关时实这还进过为与从对会说请让给经结维导览图线铁场广灯节饭点离选视飞飘环绕区园湾铜锣启兰压轴欢备暂继续设缩针显隐详轨迹总网错误无载热乐圣诞楼层厅号钟桥边么个们来国际岛龙庙馆观赏历艺术质标识页签链败试闭换调态录据数归复转动滤镜昼雾云声频剧饮买单约订队齐满爱恋亲庆礼赠纪奖贺愿梦银蚝烧树叶红蓝绿黄汤鸡凭证现钱币围带记湿冻锅卖间机鸟樱栈',
]);

const FORBIDDEN_NOTE_PATTERNS = [
  { label: 'MCC', re: /\bMCC\b/i },
  { label: 'find one more hotel', re: /find\s+one\s+more\s+hotel/i },
  { label: '甘溜溜', re: /甘溜溜/ },
  { label: 'vv', re: /\bvv\b/i },
];

const FORBIDDEN_OSM_PATTERNS = [
  { label: 'OpenStreetMap', re: /OpenStreetMap/i },
  { label: 'openstreetmap.org', re: /openstreetmap\.org/i },
  { label: 'ODbL', re: /\bODbL\b/i },
  { label: '© OSM', re: /©\s*OSM\b/i },
  { label: 'OSM contributors', re: /OSM\s+contributors/i },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function parseArgs(argv) {
  const opts = {
    url: null,
    outDir: DEFAULT_OUT_DIR,
    timeoutMs: 30000,
    softwareGl: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--url' && argv[i + 1]) opts.url = argv[++i];
    else if (arg === '--out-dir' && argv[i + 1]) opts.outDir = argv[++i];
    else if (arg === '--timeout' && argv[i + 1]) opts.timeoutMs = Number(argv[++i]) || 30000;
    else if (arg === '--software-gl') opts.softwareGl = true;
    else throw new Error(`Unknown CLI argument: ${arg}`);
  }
  return opts;
}

async function loadPlaywright() {
  for (const mod of ['playwright', 'playwright-core']) {
    try {
      const m = await import(mod);
      return m.default || m;
    } catch (_) {
      // continue
    }
  }
  const candidateAnchors = [
    process.env.PLAYWRIGHT_MODULE_PATH,
    '/opt/homebrew/lib/node_modules/@playwright/cli/package.json',
    '/usr/local/lib/node_modules/@playwright/cli/package.json',
    '/opt/homebrew/lib/node_modules/playwright/package.json',
    '/usr/local/lib/node_modules/playwright/package.json',
    path.join(REPO_ROOT, 'jp-src/package.json'),
    path.join(REPO_ROOT, 'home-src/package.json'),
  ].filter(Boolean);

  for (const anchor of candidateAnchors) {
    if (!fs.existsSync(anchor)) continue;
    try {
      const req = createRequire(anchor);
      try {
        return req('playwright');
      } catch (_) {
        return req('playwright-core');
      }
    } catch (_) {
      // continue
    }
  }
  throw new Error('Unable to locate Playwright (`playwright` or `playwright-core`).');
}

async function launchWebGLBrowser(pw, { softwareGl = false } = {}) {
  const baseArgs = ['--enable-webgl', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'];
  const attempts = softwareGl
    ? [
        {
          label: 'chromium + swiftshader',
          opts: {
            headless: true,
            args: [...baseArgs, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
          },
        },
      ]
    : [
        {
          label: 'chrome + metal ANGLE',
          opts: {
            channel: 'chrome',
            headless: true,
            args: [...baseArgs, '--use-gl=angle', '--use-angle=metal'],
          },
        },
        {
          label: 'chromium + metal ANGLE',
          opts: {
            headless: true,
            args: [...baseArgs, '--use-gl=angle', '--use-angle=metal'],
          },
        },
        {
          label: 'chromium + swiftshader fallback',
          opts: {
            headless: true,
            args: [...baseArgs, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
          },
        },
      ];

  const errors = [];
  for (const attempt of attempts) {
    try {
      const browser = await pw.chromium.launch(attempt.opts);
      return { browser, launchMode: attempt.label };
    } catch (err) {
      errors.push(`${attempt.label}: ${err.message}`);
    }
  }
  throw new Error(`Failed to launch WebGL Chromium:\n${errors.join('\n')}`);
}

function startStaticServer(rootDir) {
  const requestedPaths = [];
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }
        const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
        let relPath = decodeURIComponent(urlObj.pathname);
        requestedPaths.push(relPath);
        if (relPath.endsWith('/')) relPath += 'index.html';
        const fullPath = path.resolve(rootDir, '.' + relPath);
        if (!fullPath.startsWith(rootDir)) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }
        let stat;
        try {
          stat = await fsp.stat(fullPath);
          if (stat.isDirectory()) {
            const idxPath = path.join(fullPath, 'index.html');
            stat = await fsp.stat(idxPath);
            return streamFile(idxPath, stat, req, res);
          }
        } catch (_) {
          res.statusCode = 404;
          res.end('Not Found');
          return;
        }
        streamFile(fullPath, stat, req, res);
      } catch (err) {
        res.statusCode = 500;
        res.end(String(err.message || err));
      }
    });
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        origin: `http://127.0.0.1:${addr.port}`,
        requestedPaths,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

function streamFile(filePath, stat, req, res) {
  const ext = path.extname(filePath).toLowerCase();
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  res.setHeader('Content-Length', String(stat.size));
  res.setHeader('Cache-Control', 'no-cache');
  res.statusCode = 200;
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  const rs = fs.createReadStream(filePath);
  rs.on('error', () => {
    if (!res.headersSent) res.statusCode = 500;
    res.end();
  });
  rs.pipe(res);
}

function auditTextCompliance(text) {
  const simplified = new Set();
  for (const ch of text) {
    if (SIMPLIFIED_CHAR_SET.has(ch)) simplified.add(ch);
  }
  const emojis = new Set();
  const emojiRe = /(?![©®™])\p{Extended_Pictographic}/gu;
  let m;
  while ((m = emojiRe.exec(text)) !== null) {
    emojis.add(m[0]);
  }
  const forbiddenNotes = FORBIDDEN_NOTE_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.label);
  const osmAttribution = FORBIDDEN_OSM_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.label);
  return {
    simplified: [...simplified],
    emojis: [...emojis],
    forbiddenNotes,
    osmAttribution,
  };
}

function parseRgb(str) {
  if (!str) return null;
  const m = String(str).match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!m) return null;
  return {
    r: Number(m[1]),
    g: Number(m[2]),
    b: Number(m[3]),
    a: m[4] === undefined ? 1 : Number(m[4]),
  };
}

function rgbLuminance(rgb) {
  if (!rgb) return 0;
  return (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
}

function rgbDistance(a, b) {
  if (!a || !b) return Infinity;
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

function rectsOverlap(a, b, pad = 0) {
  return !(
    a.right - pad <= b.left ||
    b.right - pad <= a.left ||
    a.bottom - pad <= b.top ||
    b.bottom - pad <= a.top
  );
}

function auditStaticHtml(htmlPath) {
  const raw = fs.readFileSync(htmlPath, 'utf8');
  const sizeBytes = Buffer.byteLength(raw, 'utf8');

  // Detect any local sibling .js/.css/.json references
  const localRefRe = /(?:src|href)\s*=\s*["']([^"']+\.(?:js|mjs|css|json)(?:\?[^"']*)?)["']/gi;
  const localSiblingRefs = [];
  let m;
  while ((m = localRefRe.exec(raw)) !== null) {
    const ref = m[1];
    if (!/^https?:\/\//i.test(ref) && !ref.startsWith('data:')) {
      localSiblingRefs.push(ref);
    }
  }
  const fetchLocalRe = /fetch\(\s*['"`]([^'"`]+\.(?:json|js|css)[^'"`]*)['"`]/gi;
  while ((m = fetchLocalRe.exec(raw)) !== null) {
    const ref = m[1];
    if (!/^https?:\/\//i.test(ref)) {
      localSiblingRefs.push(`fetch(${ref})`);
    }
  }

  // Extract COPY object region (best-effort slice from `const COPY` to the next top-level `const`/`function`/`class`)
  let copyBlock = '';
  const copyIdx = raw.search(/\b(?:const|let|var)\s+COPY\s*=/);
  if (copyIdx !== -1) {
    // Scan balanced braces for COPY object
    const openIdx = raw.indexOf('{', copyIdx);
    if (openIdx !== -1) {
      let depth = 0;
      let inStr = null;
      let escaped = false;
      for (let i = openIdx; i < raw.length; i++) {
        const ch = raw[i];
        if (escaped) {
          escaped = false;
          continue;
        }
        if (inStr) {
          if (ch === '\\') escaped = true;
          else if (ch === inStr) inStr = null;
          continue;
        }
        if (ch === '"' || ch === "'" || ch === '`') {
          inStr = ch;
        } else if (ch === '{') {
          depth++;
        } else if (ch === '}') {
          depth--;
          if (depth === 0) {
            copyBlock = raw.slice(copyIdx, i + 1);
            break;
          }
        }
      }
    }
  }

  // Check COPY block compliance
  const copyCompliance = auditTextCompliance(copyBlock || raw);
  // Check raw HTML for OSM copyright/attribution text
  const rawOsm = FORBIDDEN_OSM_PATTERNS.filter((p) => p.re.test(raw)).map((p) => p.label);

  return {
    exists: true,
    sizeBytes,
    sizeKB: Number((sizeBytes / 1024).toFixed(1)),
    localSiblingRefs,
    copyFound: copyBlock.length > 50,
    copyLength: copyBlock.length,
    copyCompliance,
    rawOsm,
  };
}

/**
 * Measure pixel luminance stats on a PNG buffer using Chromium's 2D canvas
 * (no native image dependencies required).
 */
async function analyzePngRegion(page, pngBuffer, region = { x0: 0.25, y0: 0.22, x1: 0.75, y1: 0.85 }) {
  const b64 = pngBuffer.toString('base64');
  return page.evaluate(async ({ b64, region }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
    });
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);

    // Sample corner pixel for page background color reference
    const bgPx = ctx.getImageData(8, Math.round(img.height * 0.5), 1, 1).data;
    const xStart = Math.floor(img.width * region.x0);
    const yStart = Math.floor(img.height * region.y0);
    const w = Math.max(1, Math.floor(img.width * (region.x1 - region.x0)));
    const h = Math.max(1, Math.floor(img.height * (region.y1 - region.y0)));
    const data = ctx.getImageData(xStart, yStart, w, h).data;

    let count = 0;
    let nonBgCount = 0;
    let sumLuma = 0;
    let nonBgSumLuma = 0;
    let warmLitCount = 0;
    let darkPitchBlackNonBg = 0;
    const step = 4; // sample every 4th pixel for speed
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const idx = (y * w + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        count++;
        sumLuma += luma;
        const distFromBg = Math.hypot(r - bgPx[0], g - bgPx[1], b - bgPx[2]);
        if (distFromBg > 12) {
          nonBgCount++;
          nonBgSumLuma += luma;
          if (luma < 10) darkPitchBlackNonBg++;
          // Warm amber lit window / lantern / billboard heuristic
          if (r > 180 && g > 130 && r - b > 35) warmLitCount++;
        }
      }
    }
    return {
      width: img.width,
      height: img.height,
      bgSampleRgb: [bgPx[0], bgPx[1], bgPx[2]],
      sampledPixels: count,
      nonBgRatio: Number((nonBgCount / Math.max(1, count)).toFixed(3)),
      meanLuma: Number((sumLuma / Math.max(1, count)).toFixed(1)),
      nonBgMeanLuma: Number((nonBgSumLuma / Math.max(1, nonBgCount)).toFixed(1)),
      pitchBlackRatio: Number((darkPitchBlackNonBg / Math.max(1, nonBgCount)).toFixed(3)),
      warmLitPixels: warmLitCount,
    };
  }, { b64, region });
}

/**
 * Inspect visible floating district labels inside the page (tolerant of class/DOM structure).
 */
async function collectDistrictLabels(page) {
  return page.evaluate((knownNames) => {
    const results = [];
    const seen = new Set();
    const candidates = [
      ...document.querySelectorAll('[data-place-id], .district-label, .place-label, .label-item, .city-label'),
    ];

    // Fallback: match any leaf/small container whose text starts with one of the 12 known place names
    if (candidates.length === 0) {
      for (const el of document.querySelectorAll('button, div, span, a')) {
        const txt = (el.textContent || '').trim();
        if (!txt || txt.length > 80) continue;
        if (knownNames.some((n) => txt.includes(n))) {
          const rect = el.getBoundingClientRect();
          if (rect.width >= 30 && rect.width <= 320 && rect.height >= 18 && rect.height <= 120) {
            candidates.push(el);
          }
        }
      }
    }

    for (const el of candidates) {
      if (seen.has(el)) continue;
      // Skip if an ancestor is already in candidates (prefer container)
      let p = el.parentElement;
      let ancestorFound = false;
      while (p) {
        if (candidates.includes(p)) {
          ancestorFound = true;
          break;
        }
        p = p.parentElement;
      }
      if (ancestorFound) continue;
      seen.add(el);

      const st = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const visible =
        st.display !== 'none' &&
        st.visibility !== 'hidden' &&
        parseFloat(st.opacity) > 0.15 &&
        rect.width > 10 &&
        rect.height > 10;
      if (!visible) continue;

      // Skip landing card or island switcher buttons
      if (rect.width > 280 || rect.height > 150) continue;

      results.push({
        placeId: el.dataset.placeId || el.dataset.id || el.getAttribute('data-place') || null,
        text: (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim(),
        bg: st.backgroundColor,
        color: st.color,
        opacity: parseFloat(st.opacity),
        rect: {
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height / 2,
        },
      });
    }
    return results;
  }, KNOWN_PLACE_NAMES);
}

/**
 * Inspect key HUD elements (title, canvas, clock, hint, island switcher, ruler, landing card).
 */
async function inspectHudElements(page) {
  return page.evaluate((islandNames) => {
    const parseZ = (el) => {
      if (!el) return null;
      let cur = el;
      while (cur && cur !== document.documentElement) {
        const z = getComputedStyle(cur).zIndex;
        if (z && z !== 'auto' && !Number.isNaN(Number(z))) return Number(z);
        cur = cur.parentElement;
      }
      return 0;
    };

    const rectOf = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const st = getComputedStyle(el);
      let effectiveOpacity = parseFloat(st.opacity);
      let effectiveHidden = st.display === 'none' || st.visibility === 'hidden';
      let cur = el.parentElement;
      while (cur && cur !== document.documentElement) {
        const pst = getComputedStyle(cur);
        effectiveOpacity *= parseFloat(pst.opacity);
        if (pst.display === 'none' || pst.visibility === 'hidden') effectiveHidden = true;
        cur = cur.parentElement;
      }
      return {
        left: Number(r.left.toFixed(1)),
        top: Number(r.top.toFixed(1)),
        right: Number(r.right.toFixed(1)),
        bottom: Number(r.bottom.toFixed(1)),
        width: Number(r.width.toFixed(1)),
        height: Number(r.height.toFixed(1)),
        opacity: Number(effectiveOpacity.toFixed(3)),
        effectiveHidden,
        display: st.display,
        visibility: st.visibility,
        color: st.color,
        bg: st.backgroundColor,
        zIndex: parseZ(el),
      };
    };

    // Canvas
    const canvas = document.querySelector('canvas');

    // Title: element whose text equals SLEEPLESS
    let titleEl =
      document.querySelector('#hero-title, #title, .title, .hero-title, .sleepless-title, h1') || null;
    if (!titleEl || (titleEl.textContent || '').replace(/\s+/g, '') !== 'SLEEPLESS') {
      for (const el of document.querySelectorAll('h1, div, header, p, span')) {
        if ((el.textContent || '').replace(/\s+/g, '') === 'SLEEPLESS') {
          const r = el.getBoundingClientRect();
          if (r.width > 200) {
            titleEl = el;
            break;
          }
        }
      }
    }

    // Clock (explicitly exclude landing place-card)
    let clockEl = document.querySelector('#clock-panel, #clock, .clock-panel, .clock, [data-clock]') || null;
    if (!clockEl) {
      for (const el of document.querySelectorAll('div, section')) {
        if (el.closest('#place-card, .place-card')) continue;
        const t = (el.innerText || '').trim();
        if (/\b\d{1,2}:\d{2}\s*(?:AM|PM)\b/i.test(t) && t.length < 90) {
          const r = el.getBoundingClientRect();
          if (r.top > window.innerHeight * 0.5 && r.left < window.innerWidth * 0.5) {
            clockEl = el;
            break;
          }
        }
      }
    }

    // Hint
    let hintEl = document.querySelector('#hint-text, #hint, .hint-text, .hint, [data-hint]') || null;
    if (!hintEl) {
      for (const el of document.querySelectorAll('div, p, span')) {
        const t = (el.innerText || '').trim();
        if (t.includes('拖曳') && t.length < 45) {
          hintEl = el;
          break;
        }
      }
    }

    // Ruler (bottom strip)
    let rulerEl = document.querySelector('#time-ruler, #ruler, .time-ruler, .ruler, [data-ruler]') || null;
    if (!rulerEl) {
      for (const el of document.querySelectorAll('div, footer, nav, canvas')) {
        if (el === canvas) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom >= window.innerHeight - 4 && r.height >= 20 && r.height <= 64 && r.width >= window.innerWidth * 0.8) {
          rulerEl = el;
          break;
        }
      }
    }

    // Island switcher & its buttons
    let switcherEl = document.querySelector('#island-switcher, .island-switcher, .switcher, [data-island-switcher]') || null;
    const islandButtons = [];
    for (const el of document.querySelectorAll('button, [role="tab"], [data-island-id], [data-island]')) {
      const txt = (el.innerText || el.textContent || '').trim();
      const dataId = el.dataset.islandId || el.dataset.island || null;
      if (dataId || islandNames.some((n) => txt.includes(n))) {
        const r = el.getBoundingClientRect();
        const st = getComputedStyle(el);
        islandButtons.push({
          id: dataId,
          text: txt,
          bg: st.backgroundColor,
          color: st.color,
          active:
            el.classList.contains('active') ||
            el.classList.contains('is-active') ||
            el.getAttribute('aria-selected') === 'true' ||
            el.getAttribute('aria-pressed') === 'true' ||
            el.getAttribute('aria-current') === 'true',
          rect: {
            left: Number(r.left.toFixed(1)),
            top: Number(r.top.toFixed(1)),
            right: Number(r.right.toFixed(1)),
            bottom: Number(r.bottom.toFixed(1)),
            width: Number(r.width.toFixed(1)),
            height: Number(r.height.toFixed(1)),
            cx: Number((r.left + r.width / 2).toFixed(1)),
            cy: Number((r.top + r.height / 2).toFixed(1)),
          },
        });
        if (!switcherEl && el.parentElement) switcherEl = el.parentElement;
      }
    }

    // Landing card
    let cardEl = document.querySelector('#place-card, #card, .place-card, .landing-card, .district-card, [data-card]') || null;
    if (!cardEl) {
      for (const el of document.querySelectorAll('article, section, div, aside')) {
        const t = (el.innerText || '');
        if (t.includes('返回城市') && (t.includes('為咗') || t.includes('下一站'))) {
          const r = el.getBoundingClientRect();
          if (r.width >= 200 && r.width <= 520) {
            cardEl = el;
            break;
          }
        }
      }
    }

    // Prohibited UI element check (minimap, zoom controls, loading screen, logo)
    const prohibited = [];
    for (const sel of [
      '[id*="minimap" i]', '[class*="minimap" i]',
      '[id*="zoom" i]', '[class*="zoom" i]',
      '[id*="loading" i]', '[class*="loading" i]', '[id*="preloader" i]', '[class*="preloader" i]',
      '[id*="logo" i]', '[class*="logo" i]',
      '[id*="attribution" i]', '[class*="attribution" i]', '[class*="copyright" i]',
    ]) {
      for (const el of document.querySelectorAll(sel)) {
        const st = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0) {
          prohibited.push({ selector: sel, id: el.id, className: String(el.className || ''), text: (el.innerText || '').slice(0, 40) });
        }
      }
    }

    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const htmlBg = getComputedStyle(document.documentElement).backgroundColor;
    const pageBg = bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' ? bodyBg : htmlBg;

    return {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      pageBg,
      title: rectOf(titleEl),
      titleText: titleEl ? (titleEl.textContent || '').replace(/\s+/g, '') : '',
      canvas: rectOf(canvas),
      clock: rectOf(clockEl),
      clockText: clockEl ? (clockEl.innerText || '').replace(/\s+/g, ' ').trim() : '',
      hint: rectOf(hintEl),
      ruler: rectOf(rulerEl),
      switcher: rectOf(switcherEl),
      islandButtons,
      card: rectOf(cardEl),
      cardText: cardEl ? (cardEl.innerText || '').trim() : '',
      prohibited,
      loadedFonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family}:${f.weight}`),
    };
  }, ISLAND_CONFIGS.map((i) => i.name));
}

async function waitForIslandSettled(page, expectedIslandId, { hurry = true, timeoutMs = 8000 } = {}) {
  const start = Date.now();
  let hurried = false;
  while (Date.now() - start < timeoutMs) {
    const st = await page.evaluate(() => window.__sleepless?.getDebugState?.() || null);
    if (st && (!expectedIslandId || st.islandId === expectedIslandId)) {
      if (hurry && !hurried && st.mode !== 'orbit') {
        await page.evaluate(() => window.__sleepless?.hurryBuild?.());
        hurried = true;
      }
      if (st.mode === 'orbit') {
        const labels = await collectDistrictLabels(page);
        if (labels.length >= 2) {
          await page.waitForTimeout(350);
          return { settled: true, state: await page.evaluate(() => window.__sleepless.getDebugState()), labels };
        }
      }
    }
    await page.waitForTimeout(150);
  }
  return {
    settled: false,
    state: await page.evaluate(() => window.__sleepless?.getDebugState?.() || null),
    labels: await collectDistrictLabels(page),
  };
}

async function benchmarkFrames(page, durationMs = 1200) {
  return page.evaluate((ms) => {
    return new Promise((resolve) => {
      const deltas = [];
      let last = performance.now();
      const end = last + ms;
      function tick(now) {
        deltas.push(now - last);
        last = now;
        if (now < end) {
          requestAnimationFrame(tick);
        } else {
          const sorted = [...deltas].sort((a, b) => a - b);
          const sum = deltas.reduce((acc, v) => acc + v, 0);
          const avgMs = sum / Math.max(1, deltas.length);
          const p50 = sorted[Math.floor(sorted.length * 0.5)] || 0;
          const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
          resolve({
            frames: deltas.length,
            avgMs: Number(avgMs.toFixed(2)),
            p50Ms: Number(p50.toFixed(2)),
            p95Ms: Number(p95.toFixed(2)),
            avgFps: Number((1000 / Math.max(0.1, avgMs)).toFixed(1)),
          });
        }
      }
      requestAnimationFrame(tick);
    });
  }, durationMs);
}

async function runDesktopSuite(browser, { baseUrl, pageOrigin, outDir, timeoutMs, serverRequestedPaths }) {
  const checks = [];
  const record = (name, pass, detail = '') => {
    checks.push({ name, pass: Boolean(pass), detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
  };

  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const failedRequests = [];
  const localLoadedUrls = [];
  const screenshots = [];
  const islandMetrics = {};

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(timeoutMs);

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
    else if (msg.type() === 'warning') consoleWarnings.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message || String(err)));
  page.on('response', (res) => {
    const urlStr = res.url();
    const status = res.status();
    try {
      const u = new URL(urlStr);
      if (u.origin === pageOrigin) localLoadedUrls.push({ path: u.pathname, status });
    } catch (_) {
      // ignore
    }
    if (status >= 400) {
      failedRequests.push({ url: urlStr, status });
    }
  });
  page.on('requestfailed', (req) => {
    const reason = req.failure()?.errorText || 'failed';
    if (/ERR_ABORTED/i.test(reason)) return;
    failedRequests.push({ url: req.url(), status: reason });
  });

  // 1. Navigate & test build-up + hurry-on-click
  const tLoadStart = Date.now();
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: timeoutMs });
  await page.waitForFunction(
    () => Boolean(window.__sleepless && typeof window.__sleepless.getDebugState === 'function' && document.querySelector('canvas')),
    null,
    { timeout: timeoutMs }
  );
  await page.waitForTimeout(450);

  const earlyState = await page.evaluate(() => window.__sleepless.getDebugState());
  // Click neutral canvas spot to exercise hurry-on-click during build-up
  await page.mouse.click(720, 450);
  const initialSettled = await waitForIslandSettled(page, null, { hurry: false, timeoutMs: 8000 });
  const buildElapsedMs = Date.now() - tLoadStart;
  record(
    'desktop_buildup_and_hurry',
    initialSettled.settled && initialSettled.state?.mode === 'orbit' && initialSettled.labels.length >= 2,
    { earlyMode: earlyState?.mode, settledMode: initialSettled.state?.mode, buildElapsedMs, labelCount: initialSettled.labels.length }
  );

  // Wait for fonts
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);

  // 2. Single-file runtime network check
  const disallowedLocal = localLoadedUrls.filter((r) => /\.(?:js|mjs|css|json)$/i.test(r.path));
  record(
    'single_file_no_local_siblings',
    disallowedLocal.length === 0,
    { localLoadedUrls, disallowedLocal, serverCount: serverRequestedPaths.length }
  );

  // 3. Layout, overflow, title z-order & font check
  const hud = await inspectHudElements(page);
  record(
    'desktop_zero_overflow',
    hud.scrollWidth <= hud.innerWidth && hud.scrollHeight <= hud.innerHeight,
    { innerWidth: hud.innerWidth, scrollWidth: hud.scrollWidth, innerHeight: hud.innerHeight, scrollHeight: hud.scrollHeight }
  );

  const titleTopRatio = hud.title ? hud.title.top / hud.innerHeight : -1;
  const titleWidthRatio = hud.title ? hud.title.width / hud.innerWidth : 0;
  const titleBehindCanvas =
    Boolean(hud.title && hud.canvas) &&
    hud.title.zIndex !== null &&
    hud.canvas.zIndex !== null &&
    hud.title.zIndex < hud.canvas.zIndex;

  record(
    'desktop_title_behind_canvas_and_top_2pct',
    hud.titleText === 'SLEEPLESS' &&
      titleBehindCanvas &&
      titleTopRatio >= -0.01 &&
      titleTopRatio <= 0.065 &&
      titleWidthRatio >= 0.7 &&
      titleWidthRatio <= 1.02,
    {
      titleText: hud.titleText,
      titleZ: hud.title?.zIndex,
      canvasZ: hud.canvas?.zIndex,
      titleTopRatio: Number(titleTopRatio.toFixed(4)),
      titleWidthRatio: Number(titleWidthRatio.toFixed(3)),
    }
  );

  const hasAnybodyFont = hud.loadedFonts.some((f) => /Anybody/i.test(f));
  record('desktop_fonts_loaded', hasAnybodyFont, { loadedFonts: [...new Set(hud.loadedFonts)] });

  record('zero_prohibited_ui_elements', hud.prohibited.length === 0, { prohibited: hud.prohibited });

  // 4. All 5 islands framing, labels, screenshots & FPS benchmark
  let allIslandComplianceIssues = [];
  let allLabelIssues = [];
  let nightPixelStats = null;
  let foxDayPixelStats = null;
  let ginzanDuskPixelStats = null;
  let fpsBench = null;

  for (const isl of ISLAND_CONFIGS) {
    // Switch island via clicking switcher button if present, else engine API
    const curHud = await inspectHudElements(page);
    const btn = curHud.islandButtons.find((b) => b.id === isl.id || b.text.includes(isl.name));
    let switchedViaUi = false;
    if (btn && btn.rect.width > 0) {
      await page.mouse.click(btn.rect.cx, btn.rect.cy);
      switchedViaUi = true;
    } else {
      await page.evaluate((id) => window.__sleepless.selectIsland(id), isl.id);
    }

    // Give sink (0.6s) + build start a moment, then hurry build so we settle cleanly
    await page.waitForTimeout(850);
    const settled = await waitForIslandSettled(page, isl.id, { hurry: true, timeoutMs: 8500 });

    // Set showcase hour cleanly
    await page.evaluate((h) => window.__sleepless.setHour(h), isl.shotHour);
    await page.waitForTimeout(550);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

    const dbg = await page.evaluate(() => window.__sleepless.getDebugState());
    const labels = await collectDistrictLabels(page);

    // Label top-8% clearance & non-overlap check
    const topViolations = labels.filter((l) => l.rect.top < 900 * 0.075);
    const overlaps = [];
    for (let i = 0; i < labels.length; i++) {
      for (let j = i + 1; j < labels.length; j++) {
        if (rectsOverlap(labels[i].rect, labels[j].rect, 1)) {
          overlaps.push([labels[i].text, labels[j].text]);
        }
      }
    }
    if (topViolations.length > 0 || overlaps.length > 0 || labels.length < 2) {
      allLabelIssues.push({ island: isl.id, labelCount: labels.length, topViolations: topViolations.map((l) => ({ text: l.text, top: l.rect.top })), overlaps });
    }

    // Check active island switcher styling (#F7B21A)
    const afterHud = await inspectHudElements(page);
    const activeBtn = afterHud.islandButtons.find((b) => b.id === isl.id || b.text.includes(isl.name));
    const activeBtnRgb = parseRgb(activeBtn?.bg);
    const activeBtnYellow = activeBtnRgb ? rgbDistance(activeBtnRgb, { r: 247, g: 178, b: 26 }) < 24 : false;

    // Live DOM text compliance on this island
    const bodyText = await page.evaluate(() => document.body.innerText || '');
    const comp = auditTextCompliance(bodyText);
    if (comp.simplified.length || comp.emojis.length || comp.forbiddenNotes.length || comp.osmAttribution.length) {
      allIslandComplianceIssues.push({ island: isl.id, ...comp });
    }

    // Framing checks
    const bbr = Number(dbg?.blockBottomRatio);
    const str = Number(dbg?.spireTopRatio);
    const bbrOk = Number.isFinite(bbr) && bbr >= 0.80 && bbr <= 0.92;
    const spireOk = isl.tall
      ? Number.isFinite(str) && str <= 0.16 && str >= -0.06
      : Number.isFinite(str) && str >= 0.10 && str <= 0.72;

    // Benchmark FPS on Sendai night
    if (isl.id === 'sendai') {
      fpsBench = await benchmarkFrames(page, 1200);
    }

    // Capture full-window 1440x900 screenshot
    const shotPath = path.join(outDir, isl.shotFile);
    const pngBuf = await page.screenshot({ path: shotPath, fullPage: false });
    screenshots.push({ file: shotPath, label: isl.label });

    if (isl.id === 'sendai') {
      nightPixelStats = await analyzePngRegion(page, pngBuf);
    } else if (isl.id === 'fox') {
      foxDayPixelStats = await analyzePngRegion(page, pngBuf);
    } else if (isl.id === 'ginzan') {
      ginzanDuskPixelStats = await analyzePngRegion(page, pngBuf);
    }

    islandMetrics[isl.id] = {
      switchedViaUi,
      activeBtnYellow,
      settled: settled.settled,
      mode: dbg?.mode,
      hour: dbg?.hour != null ? Number(dbg.hour.toFixed(2)) : null,
      buildingCount: dbg?.buildingCount,
      drawCalls: dbg?.drawCalls,
      triangles: dbg?.triangles,
      fps: dbg?.fps != null ? Number(dbg.fps.toFixed(1)) : null,
      blockBottomRatio: Number.isFinite(bbr) ? Number(bbr.toFixed(3)) : null,
      spireTopRatio: Number.isFinite(str) ? Number(str.toFixed(3)) : null,
      bbrOk,
      spireOk,
      labelCount: labels.length,
    };

    record(
      `island_${isl.id}_framing_and_render`,
      dbg?.islandId === isl.id && Number(dbg?.buildingCount) > 0 && bbrOk && spireOk && switchedViaUi,
      islandMetrics[isl.id]
    );
  }

  record(
    'desktop_labels_clearance_and_non_overlap',
    allLabelIssues.length === 0,
    allLabelIssues.length === 0 ? 'All 5 islands clear top 8% with 0 label overlaps' : allLabelIssues
  );

  record(
    'desktop_fps_and_drawcalls',
    Boolean(fpsBench && fpsBench.frames >= 10 && islandMetrics.sendai?.drawCalls > 0),
    { fpsBench, sendaiDrawCalls: islandMetrics.sendai?.drawCalls, sendaiTriangles: islandMetrics.sendai?.triangles }
  );

  record(
    'forest_green_not_pitch_black_fox_and_ginzan',
    Boolean(foxDayPixelStats && ginzanDuskPixelStats) &&
      foxDayPixelStats.pitchBlackRatio < 0.08 &&
      ginzanDuskPixelStats.pitchBlackRatio < 0.12,
    { foxDay: foxDayPixelStats, ginzanDusk: ginzanDuskPixelStats }
  );

  // 5. Switch back to Sendai for Time-of-Day, Drag, Hover, and Dive tests
  await page.evaluate(() => window.__sleepless.selectIsland('sendai'));
  await page.waitForTimeout(850);
  await waitForIslandSettled(page, 'sendai', { hurry: true, timeoutMs: 8500 });

  // Time-of-Day test: 12:00 day, 18:35 dusk, 21:00 night
  const todSamples = {};
  for (const [key, hourVal] of [['day', 12.0], ['dusk', 18.583], ['night', 21.0]]) {
    await page.evaluate((h) => window.__sleepless.setHour(h), hourVal);
    await page.waitForTimeout(350);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const hSnap = await inspectHudElements(page);
    const bgRgb = parseRgb(hSnap.pageBg);
    const inkRgb = parseRgb(hSnap.clock?.color);
    let pxStats = null;
    if (key === 'night') {
      const buf = await page.screenshot({ fullPage: false });
      pxStats = await analyzePngRegion(page, buf);
    }
    todSamples[key] = {
      hourVal,
      pageBg: hSnap.pageBg,
      bgLuma: Number(rgbLuminance(bgRgb).toFixed(3)),
      clockInk: hSnap.clock?.color,
      inkLuma: Number(rgbLuminance(inkRgb).toFixed(3)),
      clockText: hSnap.clockText,
      pxStats,
    };
  }

  const bgChangesDistinctly =
    rgbDistance(parseRgb(todSamples.day.pageBg), parseRgb(todSamples.dusk.pageBg)) > 25 &&
    rgbDistance(parseRgb(todSamples.dusk.pageBg), parseRgb(todSamples.night.pageBg)) > 40 &&
    rgbDistance(parseRgb(todSamples.day.pageBg), parseRgb(todSamples.night.pageBg)) > 80;
  const inkSwitchesCleanly = todSamples.day.inkLuma < 0.35 && todSamples.night.inkLuma > 0.72;
  const nightReadable =
    Boolean(todSamples.night.pxStats) &&
    todSamples.night.pxStats.nonBgRatio > 0.12 &&
    todSamples.night.pxStats.nonBgMeanLuma >= 32 &&
    todSamples.night.pxStats.pitchBlackRatio < 0.25 &&
    todSamples.night.pxStats.warmLitPixels > 20;

  record('time_of_day_bg_and_ink_switch', bgChangesDistinctly && inkSwitchesCleanly, todSamples);
  record('night_buildings_readable_not_pitch_black', nightReadable, {
    night21: todSamples.night.pxStats,
    sendai20: nightPixelStats,
  });

  // 6. Canvas drag, Ruler drag & Keyboard arrow step
  await page.evaluate(() => window.__sleepless.setHour(20.0));
  await page.waitForTimeout(200);
  const beforeDrag = await page.evaluate(() => window.__sleepless.getDebugState());
  await page.mouse.move(600, 480);
  await page.mouse.down();
  await page.mouse.move(860, 480, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const afterCanvasDrag = await page.evaluate(() => window.__sleepless.getDebugState());
  const canvasDragDelta = Math.abs((afterCanvasDrag?.angleDeg ?? 0) - (beforeDrag?.angleDeg ?? 0));
  record('canvas_drag_turns_city', canvasDragDelta >= 12, {
    beforeAngle: Number((beforeDrag?.angleDeg ?? 0).toFixed(2)),
    afterAngle: Number((afterCanvasDrag?.angleDeg ?? 0).toFixed(2)),
    deltaDeg: Number(canvasDragDelta.toFixed(2)),
  });

  // Ruler drag
  const hudForRuler = await inspectHudElements(page);
  let rulerDragDelta = 0;
  if (hudForRuler.ruler && hudForRuler.ruler.height > 8) {
    const ry = hudForRuler.ruler.top + hudForRuler.ruler.height / 2;
    const beforeRuler = await page.evaluate(() => window.__sleepless.getDebugState());
    await page.mouse.move(760, ry);
    await page.mouse.down();
    await page.mouse.move(540, ry, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    const afterRuler = await page.evaluate(() => window.__sleepless.getDebugState());
    rulerDragDelta = Math.abs((afterRuler?.angleDeg ?? 0) - (beforeRuler?.angleDeg ?? 0));
  }
  record('ruler_drag_turns_city', rulerDragDelta >= 8, {
    rulerRect: hudForRuler.ruler,
    deltaDeg: Number(rulerDragDelta.toFixed(2)),
  });

  // Keyboard ArrowRight step
  await page.evaluate(() => window.__sleepless.setHour(20.0));
  await page.waitForTimeout(200);
  const beforeKey = await page.evaluate(() => window.__sleepless.getDebugState());
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(450);
  const afterKey = await page.evaluate(() => window.__sleepless.getDebugState());
  const keyDelta = Math.abs((afterKey?.angleDeg ?? 0) - (beforeKey?.angleDeg ?? 0));
  record('keyboard_arrow_steps_hour', keyDelta >= 8, {
    beforeHour: Number((beforeKey?.hour ?? 0).toFixed(2)),
    afterHour: Number((afterKey?.hour ?? 0).toFixed(2)),
    deltaDeg: Number(keyDelta.toFixed(2)),
  });

  // 7. Hover test on a district label
  await page.evaluate(() => window.__sleepless.setHour(20.0));
  await page.waitForTimeout(350);
  const sendaiLabels = await collectDistrictLabels(page);
  const targetLabel =
    sendaiLabels.find((l) => l.placeId === 'sendai-ichibancho' || l.text.includes('一番町')) || sendaiLabels[0];

  let hoverResult = { found: false };
  if (targetLabel) {
    const preTextLen = targetLabel.text.length;
    await page.mouse.move(targetLabel.rect.cx, targetLabel.rect.cy);
    await page.waitForTimeout(320);
    const postLabels = await collectDistrictLabels(page);
    const hoveredLbl =
      postLabels.find((l) => (targetLabel.placeId && l.placeId === targetLabel.placeId) || l.text.includes(targetLabel.text.slice(0, 3))) ||
      postLabels[0];
    const dbgHover = await page.evaluate(() => window.__sleepless.getDebugState());
    const bgRgb = parseRgb(hoveredLbl?.bg);
    const isCabYellow = bgRgb ? rgbDistance(bgRgb, { r: 247, g: 178, b: 26 }) < 24 : false;
    const oneLinerOpened = Boolean(hoveredLbl && (hoveredLbl.text.length > preTextLen + 3 || hoveredLbl.rect.height > targetLabel.rect.height + 6));

    // Move away to clear hover
    await page.mouse.move(16, 16);
    await page.waitForTimeout(250);
    const dbgAfterUnhover = await page.evaluate(() => window.__sleepless.getDebugState());

    hoverResult = {
      found: true,
      labelTextBefore: targetLabel.text,
      labelTextAfter: hoveredLbl?.text,
      bgAfter: hoveredLbl?.bg,
      isCabYellow,
      oneLinerOpened,
      hoveredPlaceId: dbgHover?.hoveredPlaceId,
      clearedAfterUnhover: !dbgAfterUnhover?.hoveredPlaceId,
    };
  }
  record(
    'district_label_hover_yellow_and_oneliner',
    hoverResult.found && hoverResult.isCabYellow && hoverResult.oneLinerOpened && Boolean(hoverResult.hoveredPlaceId) && hoverResult.clearedAfterUnhover,
    hoverResult
  );

  // 8. Click Dive -> HUD fades -> Landing Card -> Screenshot 06 -> Next hop -> Back & Escape
  const freshLabels = await collectDistrictLabels(page);
  const diveTarget =
    freshLabels.find((l) => l.placeId === 'sendai-ichibancho' || l.text.includes('一番町')) || freshLabels[0];

  let diveInfo = { clicked: false };
  if (diveTarget) {
    await page.mouse.click(diveTarget.rect.cx, diveTarget.rect.cy);
    // Poll until landed (up to 6s)
    const t0 = Date.now();
    let landedState = null;
    while (Date.now() - t0 < 6500) {
      const st = await page.evaluate(() => window.__sleepless.getDebugState());
      if (st?.mode === 'landed') {
        landedState = st;
        break;
      }
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(450);

    const landedHud = await inspectHudElements(page);
    const hudFaded =
      (!landedHud.clock || landedHud.clock.opacity <= 0.1 || landedHud.clock.effectiveHidden) &&
      (!landedHud.ruler || landedHud.ruler.opacity <= 0.1 || landedHud.ruler.effectiveHidden);
    const cardVisible = Boolean(landedHud.card && landedHud.card.opacity > 0.85 && landedHud.card.width >= 240);
    const cardText = landedHud.cardText || '';
    const has3Facts = cardText.includes('為咗') && cardText.includes('留低睇') && cardText.includes('記得帶');
    const hasButtons = cardText.includes('下一站') && cardText.includes('返回城市');
    const cardCompliance = auditTextCompliance(cardText);
    if (cardCompliance.simplified.length || cardCompliance.emojis.length || cardCompliance.forbiddenNotes.length) {
      allIslandComplianceIssues.push({ island: 'dive-card', ...cardCompliance });
    }

    // Capture 06_dive_card.png!
    const diveShotPath = path.join(outDir, '06_dive_card.png');
    await page.screenshot({ path: diveShotPath, fullPage: false });
    screenshots.push({ file: diveShotPath, label: 'Landed drone view with card' });

    const firstActiveId = landedState?.activePlaceId;

    // Test clicking Next button (`下一站`)
    const nextBtnClicked = await page.evaluate(() => {
      for (const b of document.querySelectorAll('button')) {
        if ((b.innerText || '').includes('下一站')) {
          b.click();
          return true;
        }
      }
      return false;
    });
    let secondActiveId = firstActiveId;
    if (nextBtnClicked) {
      const tNext = Date.now();
      while (Date.now() - tNext < 5500) {
        const st = await page.evaluate(() => window.__sleepless.getDebugState());
        if (st?.mode === 'landed' && st?.activePlaceId && st.activePlaceId !== firstActiveId) {
          secondActiveId = st.activePlaceId;
          break;
        }
        await page.waitForTimeout(180);
      }
    }
    const nextHopWorked = Boolean(nextBtnClicked && secondActiveId && secondActiveId !== firstActiveId);

    // Test clicking Back button (`返回城市`)
    const backBtnClicked = await page.evaluate(() => {
      for (const b of document.querySelectorAll('button')) {
        if ((b.innerText || '').includes('返回城市')) {
          b.click();
          return true;
        }
      }
      return false;
    });
    let returnedViaBack = false;
    if (backBtnClicked) {
      const tBack = Date.now();
      while (Date.now() - tBack < 5000) {
        const st = await page.evaluate(() => window.__sleepless.getDebugState());
        if (st?.mode === 'orbit') {
          returnedViaBack = true;
          break;
        }
        await page.waitForTimeout(150);
      }
    }
    await page.waitForTimeout(450);
    const postBackHud = await inspectHudElements(page);
    const hudRestored = Boolean(postBackHud.clock && postBackHud.clock.opacity >= 0.85);

    // Also test Escape key to exit landed view
    let escapedToOrbit = false;
    await page.evaluate((pid) => window.__sleepless.diveToPlace(pid), firstActiveId || 'sendai-ichibancho');
    const tDive2 = Date.now();
    while (Date.now() - tDive2 < 5500) {
      const st = await page.evaluate(() => window.__sleepless.getDebugState());
      if (st?.mode === 'landed') break;
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    const tEsc = Date.now();
    while (Date.now() - tEsc < 5000) {
      const st = await page.evaluate(() => window.__sleepless.getDebugState());
      if (st?.mode === 'orbit') {
        escapedToOrbit = true;
        break;
      }
      await page.waitForTimeout(150);
    }

    diveInfo = {
      clicked: true,
      landedMode: landedState?.mode,
      firstActiveId,
      hudFaded,
      cardVisible,
      has3Facts,
      hasButtons,
      nextHopWorked,
      secondActiveId,
      returnedViaBack,
      hudRestored,
      escapedToOrbit,
    };
  }

  record(
    'dive_card_next_back_and_escape',
    diveInfo.clicked &&
      diveInfo.landedMode === 'landed' &&
      diveInfo.hudFaded &&
      diveInfo.cardVisible &&
      diveInfo.has3Facts &&
      diveInfo.hasButtons &&
      diveInfo.nextHopWorked &&
      diveInfo.returnedViaBack &&
      diveInfo.hudRestored &&
      diveInfo.escapedToOrbit,
    diveInfo
  );

  record(
    'live_dom_copy_compliance_all_islands',
    allIslandComplianceIssues.length === 0,
    allIslandComplianceIssues.length === 0 ? '0 Simplified, 0 emojis, 0 internal notes, 0 OSM attribution' : allIslandComplianceIssues
  );

  record('desktop_zero_console_errors', consoleErrors.length === 0, consoleErrors.slice(0, 8));
  record('desktop_zero_page_errors', pageErrors.length === 0, pageErrors.slice(0, 8));
  record('desktop_zero_failed_requests', failedRequests.length === 0, failedRequests.slice(0, 8));

  await context.close();
  return {
    checks,
    allPassed: checks.every((c) => c.pass),
    islandMetrics,
    fpsBench,
    consoleErrors,
    consoleWarnings,
    pageErrors,
    failedRequests,
    screenshots,
  };
}

async function runReducedMotionSuite(browser, { baseUrl, timeoutMs }) {
  const checks = [];
  const record = (name, pass, detail = '') => {
    checks.push({ name, pass: Boolean(pass), detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
  };
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(timeoutMs);

  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message || String(e)));

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: timeoutMs });
  await page.waitForFunction(() => Boolean(window.__sleepless?.getDebugState), null, { timeout: timeoutMs });
  await page.waitForTimeout(700);

  const stEarly = await page.evaluate(() => window.__sleepless.getDebugState());
  const labelsEarly = await collectDistrictLabels(page);

  // Wait past the 3.5s idle drift threshold to confirm NO drift in reduced motion
  await page.waitForTimeout(4200);
  const stLate = await page.evaluate(() => window.__sleepless.getDebugState());

  const skippedBuild = stEarly?.mode === 'orbit' && labelsEarly.length >= 2;
  const startsAt8pm = stEarly?.hour != null && Math.abs(stEarly.hour - 20.0) <= 0.35;
  const noDrift =
    stEarly?.angleDeg != null &&
    stLate?.angleDeg != null &&
    Math.abs(stLate.angleDeg - stEarly.angleDeg) < 0.25;

  record(
    'reduced_motion_skips_buildup_8pm_no_drift',
    skippedBuild && startsAt8pm && noDrift && errors.length === 0,
    {
      earlyMode: stEarly?.mode,
      earlyHour: stEarly?.hour != null ? Number(stEarly.hour.toFixed(2)) : null,
      earlyLabels: labelsEarly.length,
      angleBefore: stEarly?.angleDeg != null ? Number(stEarly.angleDeg.toFixed(3)) : null,
      angleAfter4_2s: stLate?.angleDeg != null ? Number(stLate.angleDeg.toFixed(3)) : null,
      errors,
    }
  );

  await context.close();
  return { checks, allPassed: checks.every((c) => c.pass) };
}

async function runMobileSuite(browser, { baseUrl, outDir, timeoutMs }) {
  const checks = [];
  const record = (name, pass, detail = '') => {
    checks.push({ name, pass: Boolean(pass), detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
  };
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(timeoutMs);

  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => pageErrors.push(e.message || String(e)));
  page.on('response', (res) => { if (res.status() >= 400) failedRequests.push({ url: res.url(), status: res.status() }); });
  page.on('requestfailed', (req) => {
    const r = req.failure()?.errorText || 'failed';
    if (!/ERR_ABORTED/i.test(r)) failedRequests.push({ url: req.url(), status: r });
  });

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: timeoutMs });
  await page.waitForFunction(() => Boolean(window.__sleepless?.getDebugState), null, { timeout: timeoutMs });
  await page.waitForTimeout(400);
  await waitForIslandSettled(page, null, { hurry: true, timeoutMs: 8000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);

  const hud = await inspectHudElements(page);
  const overflowOk = hud.scrollWidth <= hud.innerWidth && hud.scrollHeight <= hud.innerHeight;
  record('mobile_zero_overflow', overflowOk, {
    innerWidth: hud.innerWidth,
    scrollWidth: hud.scrollWidth,
    innerHeight: hud.innerHeight,
    scrollHeight: hud.scrollHeight,
  });

  const switcherClockOverlap =
    hud.switcher && hud.clock ? rectsOverlap(hud.switcher, hud.clock, 2) : false;
  const switcherHintOverlap =
    hud.switcher && hud.hint ? rectsOverlap(hud.switcher, hud.hint, 2) : false;
  const switcherTitleOverlap =
    hud.switcher && hud.title ? rectsOverlap(hud.switcher, hud.title, 2) : false;
  const clockHintOverlap =
    hud.clock && hud.hint ? rectsOverlap(hud.clock, hud.hint, 2) : false;
  const switcherRulerOverlap =
    hud.switcher && hud.ruler ? rectsOverlap(hud.switcher, hud.ruler, 2) : false;
  const clockRulerOverlap =
    hud.clock && hud.ruler ? rectsOverlap(hud.clock, hud.ruler, 2) : false;
  const switcherWithinViewport =
    hud.switcher ? hud.switcher.left >= -2 && hud.switcher.right <= hud.innerWidth + 2 : false;

  record(
    'mobile_hud_readable_no_overlap',
    Boolean(hud.clock && hud.switcher && hud.ruler) &&
      switcherWithinViewport &&
      !switcherClockOverlap &&
      !switcherHintOverlap &&
      !switcherTitleOverlap &&
      !clockHintOverlap &&
      !switcherRulerOverlap &&
      !clockRulerOverlap,
    {
      title: hud.title,
      switcher: hud.switcher,
      clock: hud.clock,
      hint: hud.hint,
      ruler: hud.ruler,
      switcherWithinViewport,
      switcherClockOverlap,
      switcherHintOverlap,
      switcherTitleOverlap,
      clockHintOverlap,
      switcherRulerOverlap,
      clockRulerOverlap,
    }
  );

  const mobileShotPath = path.join(outDir, '07_mobile_375x812.png');
  await page.screenshot({ path: mobileShotPath, fullPage: false });

  record('mobile_zero_errors', consoleErrors.length === 0 && pageErrors.length === 0 && failedRequests.length === 0, {
    consoleErrors,
    pageErrors,
    failedRequests,
  });

  await context.close();
  return {
    checks,
    allPassed: checks.every((c) => c.pass),
    screenshot: mobileShotPath,
  };
}

function checkProtectedSiteIsolation() {
  try {
    const out = execSync("git diff --stat -- . ':!sleepless' ':!MEMORY.md'", {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    }).trim();
    return { clean: out.length === 0, diffStat: out };
  } catch (err) {
    return { clean: false, diffStat: String(err.message || err) };
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log('Usage: node sleepless/tools/verify_sleepless.mjs [--url URL] [--out-dir DIR] [--software-gl] [--timeout MS]');
    process.exit(0);
  }

  await fsp.mkdir(opts.outDir, { recursive: true });

  const htmlPath = path.join(REPO_ROOT, 'sleepless', 'index.html');
  if (!opts.url && !fs.existsSync(htmlPath)) {
    console.error(`ERROR: ${htmlPath} does not exist yet.`);
    process.exit(2);
  }

  const staticChecks = [];
  const recordStatic = (name, pass, detail = '') => {
    staticChecks.push({ name, pass: Boolean(pass), detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
  };

  let staticAudit = null;
  if (fs.existsSync(htmlPath)) {
    staticAudit = auditStaticHtml(htmlPath);
    recordStatic('static_single_file_no_local_refs', staticAudit.localSiblingRefs.length === 0, {
      sizeKB: staticAudit.sizeKB,
      localSiblingRefs: staticAudit.localSiblingRefs,
    });
    recordStatic(
      'static_copy_zero_simplified_emoji_notes_osm',
      staticAudit.copyFound &&
        staticAudit.copyCompliance.simplified.length === 0 &&
        staticAudit.copyCompliance.emojis.length === 0 &&
        staticAudit.copyCompliance.forbiddenNotes.length === 0 &&
        staticAudit.copyCompliance.osmAttribution.length === 0 &&
        staticAudit.rawOsm.length === 0,
      {
        copyFound: staticAudit.copyFound,
        copyLength: staticAudit.copyLength,
        copyCompliance: staticAudit.copyCompliance,
        rawOsm: staticAudit.rawOsm,
      }
    );
  }

  const isolation = checkProtectedSiteIsolation();
  recordStatic('protected_site_isolation_git_diff', isolation.clean, isolation);

  let staticServer = null;
  let baseUrl = opts.url;
  if (!baseUrl) {
    staticServer = await startStaticServer(REPO_ROOT);
    baseUrl = `${staticServer.origin}/sleepless/index.html`;
  }
  const pageOrigin = new URL(baseUrl).origin;

  const pw = await loadPlaywright();
  const { browser, launchMode } = await launchWebGLBrowser(pw, { softwareGl: opts.softwareGl });

  try {
    const desktop = await runDesktopSuite(browser, {
      baseUrl,
      pageOrigin,
      outDir: opts.outDir,
      timeoutMs: opts.timeoutMs,
      serverRequestedPaths: staticServer ? staticServer.requestedPaths : [],
    });
    const reducedMotion = await runReducedMotionSuite(browser, { baseUrl, timeoutMs: opts.timeoutMs });
    const mobile = await runMobileSuite(browser, { baseUrl, outDir: opts.outDir, timeoutMs: opts.timeoutMs });

    const allChecks = [...staticChecks, ...desktop.checks, ...reducedMotion.checks, ...mobile.checks];
    const passedCount = allChecks.filter((c) => c.pass).length;
    const totalCount = allChecks.length;
    const allPassed = passedCount === totalCount;

    const report = {
      timestamp: new Date().toISOString(),
      baseUrl,
      launchMode,
      outDir: opts.outDir,
      htmlSizeKB: staticAudit?.sizeKB ?? null,
      summary: { passed: passedCount, total: totalCount, allPassed },
      staticChecks,
      desktop,
      reducedMotion,
      mobile,
      isolation,
    };

    const reportPath = path.join(opts.outDir, 'qa-report.json');
    await fsp.writeFile(reportPath, JSON.stringify(report, null, 2), 'utf8');

    console.log(`\n=== SLEEPLESS QA REPORT (${launchMode}) ===`);
    console.log(`HTML Size: ${staticAudit?.sizeKB ?? 'N/A'} KB | Passed: ${passedCount}/${totalCount}`);
    for (const c of allChecks) {
      const tag = c.pass ? 'PASS' : 'FAIL';
      console.log(`[${tag}] ${c.name} :: ${c.detail.slice(0, 220)}`);
    }
    console.log(`\nReport saved to: ${reportPath}`);
    console.log(`Screenshots saved in: ${opts.outDir}`);

    if (!allPassed) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    if (staticServer) await staticServer.close();
  }
}

main().catch((err) => {
  console.error('FATAL:', err);
  process.exit(1);
});
