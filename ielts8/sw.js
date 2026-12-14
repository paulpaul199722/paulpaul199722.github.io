const CACHE_NAME = 'ielts8-shell-1bbb5007';
const AUDIO_CACHE_NAME = 'ielts8-audio-v1';
const APP_SCOPE = '/ielts8/';
const AUDIO_PATH_PREFIX = '/ielts8/audio/';
const PRECACHE_URLS = [
  '/ielts8/',
  '/ielts8/index.html',
  '/ielts8/manifest.json',
  '/ielts8/icon.svg',
  '/ielts8/icon-192.png',
  '/ielts8/icon-512.png',
  '/ielts8/apple-touch-icon.png',
  '/ielts8/assets/click-lexicon-DoX4bRS3.js',
  '/ielts8/assets/index-Bw1Qc-N7.css',
  '/ielts8/assets/index-DKAzkIZU.js',
  '/ielts8/assets/motion-jb75mVow.js',
  '/ielts8/assets/supabase-ptLrTJHV.js',
  '/ielts8/assets/vendor-D1qRkNcH.js',
  '/ielts8/assets/vocab-data-By-5NxCl.js',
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
                key.startsWith('ielts8-') &&
                key !== CACHE_NAME &&
                key !== AUDIO_CACHE_NAME
            )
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

function isAudioRequest(url) {
  return url.pathname.startsWith(AUDIO_PATH_PREFIX);
}

function parseByteRange(rangeHeader, totalLength) {
  if (!rangeHeader || totalLength <= 0) return null;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;

  const rawStart = match[1];
  const rawEnd = match[2];
  if (rawStart === '' && rawEnd === '') return null;

  let start;
  let end;

  if (rawStart === '') {
    const suffixLength = Number(rawEnd);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
      return { unsatisfiable: true };
    }
    start = Math.max(0, totalLength - suffixLength);
    end = totalLength - 1;
  } else {
    start = Number(rawStart);
    end =
      rawEnd === '' ? totalLength - 1 : Math.min(Number(rawEnd), totalLength - 1);
    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      start >= totalLength ||
      start > end
    ) {
      return { unsatisfiable: true };
    }
  }

  return { start, end };
}

async function buildAudioRangeResponse(fullResponse, rangeHeader) {
  const buffer = await fullResponse.arrayBuffer();
  const totalLength = buffer.byteLength;
  const range = parseByteRange(rangeHeader, totalLength);

  if (!range) {
    const fallbackHeaders = new Headers(fullResponse.headers);
    fallbackHeaders.delete('content-encoding');
    if (!fallbackHeaders.get('content-type')) {
      fallbackHeaders.set('content-type', 'audio/mpeg');
    }
    fallbackHeaders.set('accept-ranges', 'bytes');
    fallbackHeaders.set('content-length', String(totalLength));
    return new Response(buffer, {
      status: 200,
      statusText: 'OK',
      headers: fallbackHeaders,
    });
  }

  if (range.unsatisfiable) {
    return new Response(null, {
      status: 416,
      statusText: 'Range Not Satisfiable',
      headers: {
        'content-range': `bytes */${totalLength}`,
      },
    });
  }

  const slicedBuffer = buffer.slice(range.start, range.end + 1);
  const headers = new Headers(fullResponse.headers);
  headers.delete('content-encoding');
  if (!headers.get('content-type')) {
    headers.set('content-type', 'audio/mpeg');
  }
  headers.set('accept-ranges', 'bytes');
  headers.set(
    'content-range',
    `bytes ${range.start}-${range.end}/${totalLength}`
  );
  headers.set('content-length', String(slicedBuffer.byteLength));

  return new Response(slicedBuffer, {
    status: 206,
    statusText: 'Partial Content',
    headers,
  });
}

async function handleAudioRequest(request, url) {
  const cache = await caches.open(AUDIO_CACHE_NAME);
  const cacheKey = url.href;

  let fullResponse = await cache.match(cacheKey);

  if (!fullResponse) {
    const networkResponse = await fetch(cacheKey, {
      method: 'GET',
      credentials: 'same-origin',
    });
    if (
      !networkResponse ||
      !networkResponse.ok ||
      networkResponse.status !== 200
    ) {
      return networkResponse;
    }
    const contentType = (
      networkResponse.headers.get('content-type') || ''
    ).toLowerCase();
    if (contentType.includes('text/html')) {
      return networkResponse;
    }
    if (
      networkResponse.type === 'basic' ||
      networkResponse.type === 'default'
    ) {
      try {
        await cache.put(cacheKey, networkResponse.clone());
      } catch (_err) {
        // Ignore storage quota errors so playback still succeeds.
      }
    }
    fullResponse = networkResponse;
  }

  const rangeHeader = request.headers.get('range');
  if (!rangeHeader) {
    return fullResponse;
  }

  return buildAudioRangeResponse(fullResponse, rangeHeader);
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

  // Dedicated Cache-First on-demand audio cache (supports HTTP Range 206 for Chromium/Safari)
  if (isAudioRequest(url)) {
    event.respondWith(handleAudioRequest(request, url));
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
