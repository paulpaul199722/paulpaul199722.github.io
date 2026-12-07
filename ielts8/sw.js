const CACHE_NAME = 'ielts8-shell-94644712';
const APP_SCOPE = '/ielts8/';
const PRECACHE_URLS = [
  '/ielts8/',
  '/ielts8/index.html',
  '/ielts8/manifest.json',
  '/ielts8/icon.svg',
  '/ielts8/icon-192.png',
  '/ielts8/icon-512.png',
  '/ielts8/apple-touch-icon.png',
  '/ielts8/assets/index-CCrToyS-.js',
  '/ielts8/assets/index-r0PFl7Mz.css',
  '/ielts8/assets/supabase-ptLrTJHV.js',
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
            .filter((key) => key.startsWith('ielts8-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isSkippableRequest(request, url) {
  if (request.method !== 'GET') return true;
  if (url.origin !== self.location.origin) return true;
  if (!url.pathname.startsWith(APP_SCOPE)) return true;
  if (url.pathname === '/ielts8/sw.js') return true;
  if (
    url.hostname.includes('supabase') ||
    url.hostname.includes('openai') ||
    url.hostname.includes('generativelanguage')
  ) {
    return true;
  }
  return false;
}

function isHtmlRequest(request, url) {
  if (request.mode === 'navigate') return true;
  const accept = request.headers.get('accept') || '';
  if (accept.includes('text/html')) return true;
  return url.pathname === APP_SCOPE || url.pathname.endsWith('.html');
}

function isHashedStaticAsset(url) {
  return url.pathname.startsWith('/ielts8/assets/');
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (isSkippableRequest(request, url)) {
    return;
  }

  // Network-first for HTML / navigation so deployments update cleanly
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
                caches.match('/ielts8/index.html') ||
                caches.match('/ielts8/')
            )
        )
    );
    return;
  }

  // Cache-first for Vite content-hashed assets and precached static icons/manifest
  if (
    isHashedStaticAsset(url) ||
    /\.(?:js|css|svg|png|webp|woff2|json)$/i.test(url.pathname)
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
