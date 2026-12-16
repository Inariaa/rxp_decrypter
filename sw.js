/*
  Service worker for the RXP Guide Generator.

  Strategy:
  - App shell (index.html, vendor/pako.min.js): cache-first, then network,
    then cache (offline fallback). Updated in the background on every load.
  - Guide files (guide.txt, guide_de.txt) and the GitHub API "last updated"
    endpoint: stale-while-revalidate. The cached copy is served immediately
    and a background fetch refreshes the cache when the user is online.
    Offline, the last cached copy is used.

  Bump CACHE_VERSION to invalidate old caches after a deploy.
*/

const CACHE_VERSION = 'rxp-v1';
const CACHE_NAME = `rxp-cache-${CACHE_VERSION}`;

// Files that make up the app shell (same origin).
const APP_SHELL = [
  './',
  './index.html',
  './vendor/pako.min.js'
];

// Cross-origin URLs the page fetches at runtime.
const GUIDE_HOST = 'https://raw.githubusercontent.com/Inariaa/rxp_decrypter/main/';
const GUIDE_FILES = ['guide.txt', 'guide_de.txt'];
const API_HOST = 'https://api.github.com/repos/Inariaa/rxp_decrypter/';

// --- Install: pre-cache the app shell --------------------------------------
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

// --- Activate: drop old caches ---------------------------------------------
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith('rxp-cache-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// --- Helpers ----------------------------------------------------------------
function isGuideUrl(url) {
  return url.startsWith(GUIDE_HOST) && GUIDE_FILES.some((f) => url.endsWith('/' + f));
}

function isApiUrl(url) {
  return url.startsWith(API_HOST) && url.includes('/commits');
}

// Stale-while-revalidate: serve cache immediately, refresh in the background.
async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: false });

  const networkFetch = (async () => {
    try {
      const resp = await fetch(request);
      // Only cache successful, non-redirected responses.
      if (resp && resp.ok) {
        await cache.put(request, resp.clone());
      }
      return resp;
    } catch (e) {
      return null;
    }
  })();

  if (cached) return cached;
  // No cache yet: wait for network (first visit).
  const resp = await networkFetch;
  if (resp) return resp;
  return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
}

// Cache-first for same-origin app files, with a background refresh.
async function cacheFirstWithRefresh(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) {
    // Background refresh so the shell stays current across visits.
    fetch(request).then((resp) => {
      if (resp && resp.ok) cache.put(request, resp);
    }).catch(() => {});
    return cached;
  }
  const resp = await fetch(request);
  if (resp && resp.ok) cache.put(request, resp.clone());
  return resp;
}

// --- Fetch handler ----------------------------------------------------------
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = request.url;

  // Same-origin app shell files.
  if (url.startsWith(self.location.origin)) {
    event.respondWith(cacheFirstWithRefresh(request));
    return;
  }

  // Cross-origin guide files and GitHub API calls.
  if (isGuideUrl(url) || isApiUrl(url)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }
  // Everything else: default browser behavior.
});
