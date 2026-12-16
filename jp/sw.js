const CACHE_NAME = 'jp-shell-b0bcc3ac';
const TILES_CACHE_NAME = 'jp-tiles-v1';
const FONTS_CACHE_NAME = 'jp-fonts-v1';
const MAX_TILE_ENTRIES = 320;
const APP_SCOPE = '/jp/';
const PRECACHE_URLS = [
  '/jp/',
  '/jp/index.html',
  '/jp/manifest.json',
  '/jp/icon.svg',
  '/jp/icon-192.png',
  '/jp/icon-512.png',
  '/jp/apple-touch-icon.png',
  '/jp/assets/index-CpWIAnHD.css',
  '/jp/assets/index-DGm9a99k.js',
  '/jp/assets/leaflet-D4YAKVZ2.js',
  '/jp/assets/motion-Q4eW23ky.js',
  '/jp/assets/supabase-BrMsc3Or.js',
  '/jp/assets/trip-data-D59_mJqN.js',
  '/jp/assets/vendor-C_JW_Gx2.js',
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
  return url.pathname.startsWith('/jp/assets/');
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
  if (url.origin === self.location.origin && url.pathname === '/jp/sw.js') {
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
                caches.match('/jp/index.html') ||
                caches.match('/jp/')
            )
        )
    );
    return;
  }

  // Cache-first for Vite content-hashed assets and precached static files
  if (
    isHashedStaticAsset(url) ||
    /\.(?:js|css|svg|png|jpg|jpeg|webp|woff2|json)$/i.test(url.pathname)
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
