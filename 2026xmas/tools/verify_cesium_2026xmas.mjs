#!/usr/bin/env node
/**
 * Reusable Playwright QA verification harness for `/2026xmas/` (CesiumJS + Open3Dhk 3D Tiles).
 *
 * Verifies Desktop (1440x900), Mobile (375x812), and Small Mobile (320x812) with WebGL enabled:
 *   - 0 console errors, 0 uncaught page errors, 0 HTTP 4xx/5xx on `/2026xmas/` assets & local tileset
 *   - 0px horizontal overflow (document.documentElement.scrollWidth <= window.innerWidth)
 *   - 0 Simplified Chinese characters in visible text & 0 UI emojis
 *   - LandsD Open3Dhk attribution visible in `.map-credit`
 *   - `window.__hkRouteMetrics` & `window.__hkRouteMapping.mapped === 14`
 *   - `行程` drawer opens/closes cleanly & `視角` controls toggle cleanly
 *   - `?simTime=2026-12-24T21:00` activates `#7` live badge (`進行中 · 剩 15 分鐘`)
 *   - Clicking `#play-btn` starts Cesium Fly-Through playback and moves the camera smoothly
 *     (`progress-slider` advances > 0, no NaN camera coordinates)
 *   - When `--tileset` has ready tiles, asserts `tileset.json` HTTP 200 and `.b3dm` requests > 0 with HTTP 200
 *   - Captures screenshots & writes `qa-report.json` into `--out-dir`
 *
 * Usage:
 *   node 2026xmas/tools/verify_cesium_2026xmas.mjs \
 *     [--url http://127.0.0.1:8080/2026xmas/index.html] \
 *     [--tileset http://127.0.0.1:8788/tileset.json] \
 *     [--out-dir /path/to/screenshots] \
 *     [--sim-time 2026-12-24T21:00] \
 *     [--software-gl]
 */

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop 1440x900', width: 1440, height: 900, isMobile: false, hasTouch: false },
  { id: 'mobile', label: 'Mobile 375x812', width: 375, height: 812, isMobile: true, hasTouch: true },
  { id: 'small-mobile', label: 'Small Mobile 320x812', width: 320, height: 812, isMobile: true, hasTouch: true },
];

// Strictly Simplified-only characters (never valid in Hong Kong Traditional Chinese copy).
const SIMPLIFIED_CHAR_SET = new Set([
  ...'简体门车马长东见贝风气书电发开关时实这还进过为与从对会说请让给经结维导览图线铁场广灯节饭点离选视飞飘环绕区园湾铜锣启兰压轴欢准备暂继续设缩针显隐详轨迹总网错误无载热乐圣诞楼层厅号钟桥边么个们来国际岛龙庙馆观赏历艺术质标识页签链败试闭换调态录据数归复转动滤镜昼雾云声频剧饮买单约订队齐满爱恋亲庆礼赠纪奖贺愿梦',
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.geojson': 'application/geo+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json; charset=utf-8',
  '.b3dm': 'application/octet-stream',
  '.ktx2': 'image/ktx2',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
};

function parseArgs(argv) {
  const opts = {
    url: null,
    tileset: null,
    outDir: null,
    simTime: '2026-12-24T21:00',
    timeoutMs: 30000,
    softwareGl: false,
    strictExternal: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--url' && argv[i + 1]) opts.url = argv[++i];
    else if (arg === '--tileset' && argv[i + 1]) opts.tileset = argv[++i];
    else if (arg === '--out-dir' && argv[i + 1]) opts.outDir = argv[++i];
    else if (arg === '--sim-time' && argv[i + 1]) opts.simTime = argv[++i];
    else if (arg === '--timeout' && argv[i + 1]) opts.timeoutMs = Number(argv[++i]) || 30000;
    else if (arg === '--software-gl') opts.softwareGl = true;
    else if (arg === '--strict-external') opts.strictExternal = true;
    else {
      throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }
  if (!opts.outDir) {
    opts.outDir = path.join(os.tmpdir(), 'verify-cesium-2026xmas');
  }
  return opts;
}

async function loadPlaywright() {
  // 1. Direct ESM import (local or NODE_PATH)
  for (const mod of ['playwright', 'playwright-core']) {
    try {
      const m = await import(mod);
      return m.default || m;
    } catch (_) {
      // continue
    }
  }
  // 2. Explicit env override or Homebrew global @playwright/cli installation on macOS
  const candidateAnchors = [
    process.env.PLAYWRIGHT_MODULE_PATH,
    '/opt/homebrew/lib/node_modules/@playwright/cli/package.json',
    '/usr/local/lib/node_modules/@playwright/cli/package.json',
    '/opt/homebrew/lib/node_modules/playwright/package.json',
    '/usr/local/lib/node_modules/playwright/package.json',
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

  throw new Error(
    'Unable to locate Playwright (`playwright` or `playwright-core`). Install @playwright/cli or set PLAYWRIGHT_MODULE_PATH.'
  );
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

async function probeTilesetReadiness(tilesetUrl) {
  if (!tilesetUrl) {
    return { configured: false, reachable: false, readyCount: 0, hasReadyTiles: false, url: null, origin: null };
  }
  const parsed = new URL(tilesetUrl);
  const origin = parsed.origin;
  const base = tilesetUrl.replace(/\/[^/]*$/, '');

  let readyCount = 0;
  let reachable = false;
  let rootChildren = 0;
  let statusJson = null;

  try {
    const statusRes = await fetch(`${base}/status.json`, { signal: AbortSignal.timeout(5000) });
    if (statusRes.ok) {
      statusJson = await statusRes.json();
      if (typeof statusJson.readyCount === 'number') readyCount = statusJson.readyCount;
      else if (Array.isArray(statusJson.readyTiles)) readyCount = statusJson.readyTiles.length;
      else if (Array.isArray(statusJson.tiles)) {
        readyCount = statusJson.tiles.filter((t) => t.ready || t.status === 'ready').length;
      }
    }
  } catch (_) {
    // status.json is optional
  }

  try {
    const tsRes = await fetch(tilesetUrl, { signal: AbortSignal.timeout(5000) });
    if (tsRes.ok) {
      reachable = true;
      const tsJson = await tsRes.json();
      rootChildren = Array.isArray(tsJson?.root?.children) ? tsJson.root.children.length : 0;
      if (readyCount === 0 && rootChildren > 0) readyCount = rootChildren;
    }
  } catch (_) {
    reachable = false;
  }

  return {
    configured: true,
    reachable,
    readyCount,
    rootChildren,
    hasReadyTiles: reachable && (readyCount > 0 || rootChildren > 0),
    url: tilesetUrl,
    origin,
    statusSummary: statusJson ? { readyCount, totalCount: statusJson.totalCount ?? null } : null,
  };
}

function buildTargetUrl(baseUrl, { tilesetUrl, simTime } = {}) {
  const u = new URL(baseUrl);
  if (tilesetUrl) u.searchParams.set('tileset', tilesetUrl);
  if (simTime) u.searchParams.set('simTime', simTime);
  return u.toString();
}

function inspectTextForSimplifiedAndEmoji(text) {
  const simplifiedMatches = new Set();
  for (const ch of text) {
    if (SIMPLIFIED_CHAR_SET.has(ch)) simplifiedMatches.add(ch);
  }
  const emojiMatches = new Set();
  const emojiRe = /(?![©®™])\p{Extended_Pictographic}/gu;
  let m;
  while ((m = emojiRe.exec(text)) !== null) {
    emojiMatches.add(m[0]);
  }
  return {
    simplified: [...simplifiedMatches],
    emojis: [...emojiMatches],
  };
}

function isCameraStateValid(cam) {
  if (!cam || typeof cam !== 'object') return false;
  const { lat, lng, altitudeM, headingDeg, pitchDeg } = cam;
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Number.isFinite(altitudeM) &&
    Number.isFinite(headingDeg) &&
    Number.isFinite(pitchDeg) &&
    lat > 21.8 &&
    lat < 22.8 &&
    lng > 113.5 &&
    lng < 114.8 &&
    altitudeM > -500 &&
    altitudeM < 100000
  );
}

function cameraDeltaScore(a, b) {
  if (!a || !b) return 0;
  const dLatM = (b.lat - a.lat) * 111320;
  const dLngM = (b.lng - a.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180);
  const dAltM = Math.abs(b.altitudeM - a.altitudeM);
  const dHead = Math.min(Math.abs(b.headingDeg - a.headingDeg), 360 - Math.abs(b.headingDeg - a.headingDeg));
  const dPitch = Math.abs(b.pitchDeg - a.pitchDeg);
  return Math.hypot(dLatM, dLngM) + dAltM * 0.25 + dHead * 0.5 + dPitch * 0.5;
}

async function runViewportSuite(browser, vp, { baseUrl, pageOrigin, tilesetInfo, outDir, simTime, timeoutMs, strictExternal }) {
  const results = {
    viewport: vp.id,
    width: vp.width,
    height: vp.height,
    checks: [],
    consoleErrors: [],
    pageErrors: [],
    failedAppRequests: [],
    failedExternalRequests: [],
    tilesetStats: { tilesetJson200: 0, b3dm200: 0, tilesetErrors: [] },
    screenshots: [],
  };

  const record = (name, pass, detail = '') => {
    results.checks.push({ name, pass: Boolean(pass), detail });
  };

  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    isMobile: vp.isMobile,
    hasTouch: vp.hasTouch,
    deviceScaleFactor: vp.isMobile ? 2 : 1,
  });

  const page = await context.newPage();
  page.setDefaultTimeout(timeoutMs);

  const isLocalOrAppUrl = (urlStr) => {
    try {
      const u = new URL(urlStr);
      if (u.origin === pageOrigin && u.pathname.startsWith('/2026xmas/')) return 'app';
      if (tilesetInfo.origin && u.origin === tilesetInfo.origin) return 'tileset';
      if (/cesium/i.test(u.href)) return 'cesium-cdn';
      return 'external';
    } catch (_) {
      return 'external';
    }
  };

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      results.consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    results.pageErrors.push(err.message || String(err));
  });
  page.on('response', (res) => {
    const urlStr = res.url();
    const status = res.status();
    const bucket = isLocalOrAppUrl(urlStr);

    if (tilesetInfo.configured && bucket === 'tileset') {
      if (status >= 200 && status < 400) {
        if (/tileset\.json(\?|$)/i.test(urlStr)) results.tilesetStats.tilesetJson200++;
        if (/\.b3dm(\?|$)/i.test(urlStr)) results.tilesetStats.b3dm200++;
      } else if (status >= 400) {
        results.tilesetStats.tilesetErrors.push({ url: urlStr, status });
        results.failedAppRequests.push({ url: urlStr, status, bucket });
      }
      return;
    }

    if (status >= 400) {
      if (bucket === 'app' || bucket === 'cesium-cdn' || strictExternal) {
        results.failedAppRequests.push({ url: urlStr, status, bucket });
      } else {
        results.failedExternalRequests.push({ url: urlStr, status, bucket });
      }
    }
  });
  page.on('requestfailed', (req) => {
    const urlStr = req.url();
    const reason = req.failure()?.errorText || 'failed';
    // Ignore benign aborted fetches triggered by Cesium tile cancellation during rapid camera flight
    if (/ERR_ABORTED/i.test(reason)) return;
    const bucket = isLocalOrAppUrl(urlStr);
    if (bucket === 'app' || (bucket === 'tileset' && tilesetInfo.reachable) || bucket === 'cesium-cdn' || strictExternal) {
      results.failedAppRequests.push({ url: urlStr, status: reason, bucket });
    } else {
      results.failedExternalRequests.push({ url: urlStr, status: reason, bucket });
    }
  });

  // 1. Load main URL (with optional --tileset)
  const mainUrl = buildTargetUrl(baseUrl, { tilesetUrl: tilesetInfo.url });
  await page.goto(mainUrl, { waitUntil: 'domcontentloaded', timeout: timeoutMs });

  // Wait for Cesium engine & shared route asset to finish initializing
  await page.waitForFunction(
    () =>
      Boolean(window.__hkRouteMapping) &&
      Boolean(window.__hkRouteMetrics) &&
      (Boolean(window.__xmasCesium && window.__xmasCesium.viewer) ||
        Boolean(document.querySelector('#map canvas'))),
    null,
    { timeout: timeoutMs }
  );

  // Allow initial frame & canvas render to settle
  await page.waitForTimeout(1200);

  // Verify WebGL canvas exists and rendered
  const canvasInfo = await page.evaluate(() => {
    const c = document.querySelector('#map canvas');
    const r = c ? c.getBoundingClientRect() : null;
    const fallback = document.getElementById('webgl-fallback');
    return {
      hasCanvas: Boolean(c),
      width: r ? Math.round(r.width) : 0,
      height: r ? Math.round(r.height) : 0,
      fallbackHidden: fallback ? fallback.hidden : true,
      hasCesiumHandle: Boolean(window.__xmasCesium),
    };
  });
  record(
    'webgl_cesium_canvas',
    canvasInfo.hasCanvas && canvasInfo.width > 200 && canvasInfo.height > 200 && canvasInfo.fallbackHidden && canvasInfo.hasCesiumHandle,
    JSON.stringify(canvasInfo)
  );

  // 2. Horizontal overflow check (0px)
  const overflowInfo = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
  }));
  record('zero_horizontal_overflow', overflowInfo.scrollWidth <= overflowInfo.innerWidth, JSON.stringify(overflowInfo));

  // 3. Route metrics & 14/14 leg mapping
  const routeCheck = await page.evaluate(() => ({
    metrics: window.__hkRouteMetrics || null,
    mapping: window.__hkRouteMapping || null,
  }));
  const metricsOk =
    Boolean(routeCheck.metrics) &&
    Number(routeCheck.metrics.horizontalDistanceM) > 1000 &&
    Number(routeCheck.metrics.coordinateCount) > 1000;
  const mappingOk =
    Boolean(routeCheck.mapping) &&
    routeCheck.mapping.mapped === 14 &&
    (routeCheck.mapping.failures?.length ?? 0) === 0;
  record('route_metrics_present', metricsOk, JSON.stringify(routeCheck.metrics));
  record('route_mapping_14_of_14', mappingOk, JSON.stringify(routeCheck.mapping));

  // 4. LandsD Open3Dhk attribution visible in `.map-credit`
  const creditInfo = await page.evaluate(() => {
    const el = document.querySelector('.map-credit');
    if (!el) return { found: false };
    const st = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    return {
      found: true,
      visible: st.display !== 'none' && st.visibility !== 'hidden' && Number(st.opacity) > 0 && rect.width > 20 && rect.height > 8,
      text,
      hasLandsD: /地政總署|Lands\s*Department/i.test(text),
      hasOpen3Dhk: /Open3Dhk/i.test(text),
      rect: { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) },
    };
  });
  record(
    'landsd_open3dhk_attribution',
    creditInfo.found && creditInfo.visible && creditInfo.hasLandsD && creditInfo.hasOpen3Dhk,
    JSON.stringify(creditInfo)
  );

  // Capture initial overview screenshot (pause first if auto-opening started)
  const overviewShot = path.join(outDir, `${vp.id}-${vp.width}x${vp.height}-overview.png`);
  await page.screenshot({ path: overviewShot, fullPage: false });
  results.screenshots.push(overviewShot);

  // 5. `行程` drawer opens & closes cleanly
  await page.click('#route-toggle-btn');
  await page.waitForTimeout(340);
  const drawerOpenState = await page.evaluate(() => {
    const btn = document.getElementById('route-toggle-btn');
    const pane = document.getElementById('timeline-pane');
    const st = pane ? getComputedStyle(pane) : null;
    const rect = pane ? pane.getBoundingClientRect() : null;
    return {
      bodyHasClass: document.body.classList.contains('route-sheet-open'),
      ariaExpanded: btn?.getAttribute('aria-expanded'),
      paneVisible: Boolean(st && st.visibility === 'visible' && Number(st.opacity) > 0.9 && rect && rect.width > 200 && rect.height > 200),
      overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      ticketCount: document.querySelectorAll('#timeline-list > li').length,
    };
  });
  record(
    'itinerary_drawer_open',
    drawerOpenState.bodyHasClass &&
      drawerOpenState.ariaExpanded === 'true' &&
      drawerOpenState.paneVisible &&
      drawerOpenState.overflowPx === 0 &&
      drawerOpenState.ticketCount === 8,
    JSON.stringify(drawerOpenState)
  );

  // Visible text audit while drawer is OPEN (covers header, map HUD, credit, AND all 8 tickets!)
  const visibleText = await page.evaluate(() => document.body.innerText || '');
  const textAudit = inspectTextForSimplifiedAndEmoji(visibleText);
  record('zero_simplified_chinese', textAudit.simplified.length === 0, `found=${JSON.stringify(textAudit.simplified)}`);
  record('zero_ui_emojis', textAudit.emojis.length === 0, `found=${JSON.stringify(textAudit.emojis)}`);

  if (vp.id === 'mobile') {
    const drawerShot = path.join(outDir, `${vp.id}-${vp.width}x${vp.height}-drawer.png`);
    await page.screenshot({ path: drawerShot, fullPage: false });
    results.screenshots.push(drawerShot);
  }

  let closeClickErr = null;
  try {
    await page.click('#route-close-btn', { timeout: 3000 });
  } catch (err) {
    closeClickErr = (err.message || String(err)).split('\n').slice(0, 6).join(' | ');
    // Fall back to Escape so the remaining checks & viewports still run
    await page.keyboard.press('Escape');
  }
  await page.waitForTimeout(320);
  const drawerCloseState = await page.evaluate(() => ({
    bodyHasClass: document.body.classList.contains('route-sheet-open'),
    ariaExpanded: document.getElementById('route-toggle-btn')?.getAttribute('aria-expanded'),
  }));
  record(
    'itinerary_drawer_close',
    !closeClickErr && !drawerCloseState.bodyHasClass && drawerCloseState.ariaExpanded === 'false',
    closeClickErr ? `closeClickError=${closeClickErr}; afterEsc=${JSON.stringify(drawerCloseState)}` : JSON.stringify(drawerCloseState)
  );

  // 6. `視角` controls toggle cleanly
  await page.click('#controls-toggle-btn');
  await page.waitForTimeout(260);
  const controlsOpenState = await page.evaluate(() => {
    const btn = document.getElementById('controls-toggle-btn');
    const camBar = document.querySelector('.map-camera-bar');
    const st = camBar ? getComputedStyle(camBar) : null;
    return {
      bodyHasClass: document.body.classList.contains('controls-open'),
      ariaExpanded: btn?.getAttribute('aria-expanded'),
      camBarInteractive: Boolean(st && Number(st.opacity) > 0.9 && st.pointerEvents !== 'none'),
      overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    };
  });
  record(
    'view_controls_open',
    controlsOpenState.bodyHasClass &&
      controlsOpenState.ariaExpanded === 'true' &&
      controlsOpenState.camBarInteractive &&
      controlsOpenState.overflowPx === 0,
    JSON.stringify(controlsOpenState)
  );

  if (vp.id === 'mobile') {
    const ctrlShot = path.join(outDir, `${vp.id}-${vp.width}x${vp.height}-controls.png`);
    await page.screenshot({ path: ctrlShot, fullPage: false });
    results.screenshots.push(ctrlShot);
  }

  await page.click('#controls-toggle-btn');
  await page.waitForTimeout(260);
  const controlsCloseState = await page.evaluate(() => ({
    bodyHasClass: document.body.classList.contains('controls-open'),
    ariaExpanded: document.getElementById('controls-toggle-btn')?.getAttribute('aria-expanded'),
  }));
  record(
    'view_controls_close',
    !controlsCloseState.bodyHasClass && controlsCloseState.ariaExpanded === 'false',
    JSON.stringify(controlsCloseState)
  );

  // 7. Cesium Fly-Through playback via `#play-btn`
  // Reset cleanly first so we deterministically verify clicking `#play-btn` from idle
  await page.click('#reset-btn');
  await page.waitForTimeout(250);
  const prePlay = await page.evaluate(() => ({
    slider: Number(document.getElementById('progress-slider')?.value ?? NaN),
    isPlaying: document.getElementById('play-btn')?.classList.contains('is-playing') ?? false,
    cam: window.__xmasCesium?.getCameraState?.() || null,
  }));

  await page.click('#play-btn');
  const samples = [];
  for (const delayMs of [450, 850, 1000]) {
    await page.waitForTimeout(delayMs);
    const snap = await page.evaluate(() => ({
      slider: Number(document.getElementById('progress-slider')?.value ?? NaN),
      isPlaying: document.getElementById('play-btn')?.classList.contains('is-playing') ?? false,
      cam: window.__xmasCesium?.getCameraState?.() || null,
    }));
    samples.push(snap);
  }

  const allCamsValid =
    isCameraStateValid(prePlay.cam) && samples.every((s) => isCameraStateValid(s.cam));
  const sliderAdvanced =
    samples.length >= 2 &&
    Number.isFinite(samples[samples.length - 1].slider) &&
    samples[samples.length - 1].slider > prePlay.slider &&
    samples[samples.length - 1].slider > 0;
  const totalCamMotion =
    samples.length >= 2
      ? cameraDeltaScore(prePlay.cam, samples[0].cam) +
        cameraDeltaScore(samples[0].cam, samples[samples.length - 1].cam)
      : 0;
  const playbackActive = samples.some((s) => s.isPlaying);

  record(
    'cesium_flythrough_playback',
    allCamsValid && sliderAdvanced && totalCamMotion > 1.0 && playbackActive,
    JSON.stringify({
      preSlider: prePlay.slider,
      sliders: samples.map((s) => s.slider),
      allCamsValid,
      totalCamMotion: Number(totalCamMotion.toFixed(2)),
      lastCam: samples[samples.length - 1]?.cam,
    })
  );

  if (vp.id === 'desktop') {
    const playShot = path.join(outDir, `${vp.id}-${vp.width}x${vp.height}-playing.png`);
    await page.screenshot({ path: playShot, fullPage: false });
    results.screenshots.push(playShot);
  }

  // Pause playback cleanly
  const stillPlaying = await page.evaluate(() =>
    document.getElementById('play-btn')?.classList.contains('is-playing')
  );
  if (stillPlaying) {
    await page.click('#play-btn');
    await page.waitForTimeout(150);
  }

  // 8. If `--tileset` has ready tiles, verify `tileset.json` 200 and `.b3dm` > 0 with HTTP 200
  if (tilesetInfo.hasReadyTiles) {
    // Allow extra streaming settle time if b3dm count is still 0 (fly close to Exhibition / Wan Chai North)
    if (results.tilesetStats.b3dm200 === 0) {
      await page.evaluate(() => {
        window.__xmasCesium?.flyToStreetscape?.([22.2812, 114.1748], {
          animate: false,
          headingDeg: 205,
          pitchDeg: -26,
          heightM: 120,
        });
      });
      await page.waitForTimeout(2500);
    }
    record(
      'open3dhk_tileset_json_200',
      results.tilesetStats.tilesetJson200 > 0,
      JSON.stringify(results.tilesetStats)
    );
    record(
      'open3dhk_b3dm_streamed_200',
      results.tilesetStats.b3dm200 > 0 && results.tilesetStats.tilesetErrors.length === 0,
      JSON.stringify(results.tilesetStats)
    );
  }

  // 9. `?simTime=2026-12-24T21:00` activates `#7` live badge (`進行中 · 剩 15 分鐘`)
  const simUrl = buildTargetUrl(baseUrl, { tilesetUrl: tilesetInfo.url, simTime });
  await page.goto(simUrl, { waitUntil: 'domcontentloaded', timeout: timeoutMs });
  await page.waitForFunction(() => Boolean(document.querySelector('#timeline-list li[data-step-id="7"]')), null, {
    timeout: timeoutMs,
  });
  await page.waitForTimeout(500);

  const simCheck = await page.evaluate(() => {
    const li7 = document.querySelector('#timeline-list li[data-step-id="7"]');
    const badge = li7?.querySelector('[data-live-badge]');
    const pill = document.getElementById('live-status-text')?.textContent?.trim() || '';
    return {
      found: Boolean(li7 && badge),
      isLive: li7?.classList.contains('is-live') ?? false,
      badgeHidden: badge ? badge.hidden : true,
      badgeText: badge ? badge.textContent.trim() : '',
      pillText: pill,
      overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    };
  });
  const expectedBadge = '進行中 · 剩 15 分鐘';
  record(
    'simtime_2100_step7_live_badge',
    simCheck.found &&
      simCheck.isLive &&
      !simCheck.badgeHidden &&
      simCheck.badgeText === expectedBadge &&
      simCheck.overflowPx === 0,
    JSON.stringify(simCheck)
  );

  if (vp.id === 'desktop') {
    // Open drawer so screenshot clearly displays #7 live badge
    await page.click('#route-toggle-btn');
    await page.waitForTimeout(320);
    const simShot = path.join(outDir, `${vp.id}-${vp.width}x${vp.height}-sim2100.png`);
    await page.screenshot({ path: simShot, fullPage: false });
    results.screenshots.push(simShot);
  }

  // 10. Runtime error & HTTP status assertions
  record('zero_console_errors', results.consoleErrors.length === 0, JSON.stringify(results.consoleErrors.slice(0, 5)));
  record('zero_page_errors', results.pageErrors.length === 0, JSON.stringify(results.pageErrors.slice(0, 5)));
  record(
    'zero_http_4xx_5xx_app_and_tileset',
    results.failedAppRequests.length === 0,
    JSON.stringify(results.failedAppRequests.slice(0, 8))
  );

  await context.close();
  results.allPassed = results.checks.every((c) => c.pass);
  return results;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(
      'Usage: node 2026xmas/tools/verify_cesium_2026xmas.mjs [--url URL] [--tileset TILESET_URL] [--out-dir DIR] [--sim-time 2026-12-24T21:00] [--software-gl] [--strict-external]'
    );
    process.exit(0);
  }

  await fsp.mkdir(opts.outDir, { recursive: true });

  let staticServer = null;
  let baseUrl = opts.url;
  if (!baseUrl) {
    staticServer = await startStaticServer(REPO_ROOT);
    baseUrl = `${staticServer.origin}/2026xmas/index.html`;
  }
  const pageOrigin = new URL(baseUrl).origin;
  const tilesetInfo = await probeTilesetReadiness(opts.tileset);

  const pw = await loadPlaywright();
  const { browser, launchMode } = await launchWebGLBrowser(pw, { softwareGl: opts.softwareGl });

  const report = {
    startedAt: new Date().toISOString(),
    baseUrl,
    launchMode,
    tileset: tilesetInfo,
    outDir: opts.outDir,
    viewports: [],
    allPassed: false,
  };

  try {
    console.log(`[verify_cesium_2026xmas] URL=${baseUrl} | WebGL=${launchMode}`);
    if (tilesetInfo.configured) {
      console.log(
        `[verify_cesium_2026xmas] Tileset=${tilesetInfo.url} (reachable=${tilesetInfo.reachable}, readyCount=${tilesetInfo.readyCount}, hasReadyTiles=${tilesetInfo.hasReadyTiles})`
      );
    }

    for (const vp of VIEWPORTS) {
      console.log(`\n--- Running ${vp.label} ---`);
      const vpRes = await runViewportSuite(browser, vp, {
        baseUrl,
        pageOrigin,
        tilesetInfo,
        outDir: opts.outDir,
        simTime: opts.simTime,
        timeoutMs: opts.timeoutMs,
        strictExternal: opts.strictExternal,
      });
      report.viewports.push(vpRes);
      for (const chk of vpRes.checks) {
        console.log(`  [${chk.pass ? 'PASS' : 'FAIL'}] ${chk.name}${chk.pass ? '' : ` :: ${chk.detail}`}`);
      }
      if (vpRes.failedExternalRequests.length > 0) {
        console.log(`  [INFO] ${vpRes.failedExternalRequests.length} non-blocking external request issue(s)`);
      }
    }

    report.finishedAt = new Date().toISOString();
    report.allPassed = report.viewports.every((v) => v.allPassed);

    const reportPath = path.join(opts.outDir, 'qa-report.json');
    await fsp.writeFile(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
    console.log(`\n[verify_cesium_2026xmas] Report written to ${reportPath}`);
    console.log(`[verify_cesium_2026xmas] OVERALL: ${report.allPassed ? 'ALL PASS' : 'FAILED'}`);

    if (!report.allPassed) process.exitCode = 1;
  } finally {
    await browser.close();
    if (staticServer) await staticServer.close();
  }
}

main().catch((err) => {
  console.error('[verify_cesium_2026xmas] Fatal error:', err);
  process.exit(1);
});
