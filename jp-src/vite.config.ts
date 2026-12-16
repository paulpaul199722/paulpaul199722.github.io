/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const APP_BASE_PATH = '/jp/';
const BASE_PRECACHE_URLS = [
  '/jp/',
  '/jp/index.html',
  '/jp/manifest.json',
  '/jp/icon.svg',
  '/jp/icon-192.png',
  '/jp/icon-512.png',
  '/jp/apple-touch-icon.png',
];

interface NodeDirEntry {
  name: string;
  isDirectory(): boolean;
  isFile(): boolean;
}

interface NodeFsModule {
  existsSync(filePath: string): boolean;
  readdirSync(dirPath: string, options: { withFileTypes: true }): NodeDirEntry[];
  readFileSync(filePath: string, encoding: 'utf8'): string;
  writeFileSync(filePath: string, data: string, encoding: 'utf8'): void;
}

interface NodePathModule {
  join(...paths: string[]): string;
  resolve(...paths: string[]): string;
}

function collectRelativeFiles(
  fs: NodeFsModule,
  path: NodePathModule,
  dirPath: string,
  prefix = ''
): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectRelativeFiles(fs, path, full, rel));
    } else if (entry.isFile()) {
      files.push(rel);
    }
  }
  return files.sort();
}

async function computeShortSha256(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 4)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateServiceWorkerSource(cacheName: string, precacheUrls: string[]): string {
  const serializedUrls = precacheUrls.map((u) => `  '${u}',`).join('\n');

  return `const CACHE_NAME = '${cacheName}';
const TILES_CACHE_NAME = 'jp-tiles-v1';
const FONTS_CACHE_NAME = 'jp-fonts-v1';
const MAX_TILE_ENTRIES = 320;
const APP_SCOPE = '${APP_BASE_PATH}';
const PRECACHE_URLS = [
${serializedUrls}
];

const TILE_HOSTS = [
  'server.arcgisonline.com',
  'basemaps.cartocdn.com',
  'tile.openstreetmap.org',
  'tile.opentopomap.org',
  'cyberjapandata.gsi.go.jp',
  'tiles.stadiamaps.com',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith('jp-') &&
                key !== CACHE_NAME &&
                key !== TILES_CACHE_NAME &&
                key !== FONTS_CACHE_NAME
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isMapTileRequest(url) {
  return TILE_HOSTS.some(
    (host) => url.hostname === host || url.hostname.endsWith('.' + host)
  );
}

function isFontRequest(url) {
  return (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  );
}

function isHtmlRequest(request, url) {
  if (request.mode === 'navigate') return true;
  const accept = request.headers.get('accept') || '';
  if (accept.includes('text/html')) return true;
  return url.pathname === APP_SCOPE || url.pathname.endsWith('.html');
}

function isHashedStaticAsset(url) {
  return url.pathname.startsWith('${APP_BASE_PATH}assets/');
}

async function trimTileCache(cache) {
  try {
    const keys = await cache.keys();
    if (keys.length <= MAX_TILE_ENTRIES) return;
    const excess = keys.length - MAX_TILE_ENTRIES;
    await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
  } catch (_err) {
    // Ignore cache pruning errors
  }
}

async function handleTileRequest(request) {
  const cache = await caches.open(TILES_CACHE_NAME);
  const cached = await cache.match(request);

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return cached || Response.error();
  }

  const TIMEOUT_TOKEN = Symbol('tile-timeout');
  const networkPromise = fetch(request)
    .then((response) => {
      if (response && (response.ok || response.type === 'opaque')) {
        const copy = response.clone();
        cache
          .put(request, copy)
          .then(() => trimTileCache(cache))
          .catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  const timeoutPromise = new Promise((resolve) => {
    setTimeout(() => resolve(TIMEOUT_TOKEN), 4000);
  });

  const winner = await Promise.race([networkPromise, timeoutPromise]);
  if (winner && winner !== TIMEOUT_TOKEN && (winner.ok || winner.type === 'opaque')) {
    return winner;
  }
  return cached || Response.error();
}

async function handleFontRequest(request) {
  const cache = await caches.open(FONTS_CACHE_NAME);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response && (response.ok || response.type === 'opaque')) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }
  const networkResponse = await networkPromise;
  return networkResponse || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never intercept Supabase sync calls or the service worker script itself
  if (url.hostname.includes('supabase')) return;
  if (url.origin === self.location.origin && url.pathname === '${APP_BASE_PATH}sw.js') {
    return;
  }

  // Runtime caching for Leaflet map tiles: network-first without blocking offline
  if (isMapTileRequest(url)) {
    event.respondWith(handleTileRequest(request));
    return;
  }

  // Stale-while-revalidate for Google Fonts stylesheets & font files
  if (isFontRequest(url)) {
    event.respondWith(handleFontRequest(request));
    return;
  }

  // Only handle same-origin /jp/ application assets below
  if (url.origin !== self.location.origin || !url.pathname.startsWith(APP_SCOPE)) {
    return;
  }

  // Network-first for HTML / navigation with offline fallback to /jp/index.html
  if (isHtmlRequest(request, url)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then(
              (cached) =>
                cached ||
                caches.match('${APP_BASE_PATH}index.html') ||
                caches.match('${APP_BASE_PATH}')
            )
        )
    );
    return;
  }

  // Cache-first for Vite content-hashed assets and precached static files
  if (
    isHashedStaticAsset(url) ||
    /\\.(?:js|css|svg|png|jpg|jpeg|webp|woff2|json)$/i.test(url.pathname)
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});
`;
}

function jpPwaServiceWorkerPlugin(): Plugin {
  let rootDir = '';
  let configuredOutDir = '../jp';
  let resolvedOutDir: string | null = null;

  return {
    name: 'jp-pwa-service-worker',
    apply: 'build',
    configResolved(config) {
      rootDir = config.root;
      configuredOutDir = config.build.outDir;
    },
    writeBundle(outputOptions) {
      if (outputOptions.dir) {
        resolvedOutDir = outputOptions.dir;
      }
    },
    async closeBundle() {
      const fsModuleId = ['node', 'fs'].join(':');
      const pathModuleId = ['node', 'path'].join(':');
      const fs = (await import(/* @vite-ignore */ fsModuleId)) as NodeFsModule;
      const path = (await import(/* @vite-ignore */ pathModuleId)) as NodePathModule;

      const outDir = resolvedOutDir
        ? path.resolve(resolvedOutDir)
        : path.resolve(rootDir, configuredOutDir);
      if (!fs.existsSync(outDir)) return;

      const assetFiles = collectRelativeFiles(fs, path, path.join(outDir, 'assets'));
      const assetUrls = assetFiles.map((file) => `${APP_BASE_PATH}assets/${file}`);
      const precacheUrls = Array.from(new Set([...BASE_PRECACHE_URLS, ...assetUrls]));

      const indexPath = path.join(outDir, 'index.html');
      const indexHtml = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
      const buildHash = await computeShortSha256(`${precacheUrls.join('\n')}\n${indexHtml}`);
      const cacheName = `jp-shell-${buildHash}`;

      const swSource = generateServiceWorkerSource(cacheName, precacheUrls);
      const swPath = path.join(outDir, 'sw.js');
      fs.writeFileSync(swPath, swSource, 'utf8');
    },
  };
}

export default defineConfig({
  base: APP_BASE_PATH,
  plugins: [react(), tailwindcss(), jpPwaServiceWorkerPlugin()],
  build: {
    outDir: '../jp',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@supabase/')) {
            return 'supabase';
          }
          if (id.includes('node_modules/leaflet/')) {
            return 'leaflet';
          }
          if (
            id.includes('node_modules/motion/') ||
            id.includes('node_modules/framer-motion/') ||
            id.includes('node_modules/motion-dom/') ||
            id.includes('node_modules/motion-utils/')
          ) {
            return 'motion';
          }
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'vendor';
          }
          if (id.includes('/src/data/')) {
            return 'trip-data';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    passWithNoTests: true,
  },
});
