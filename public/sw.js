// NOCTISAK47: OVERDRIVE RAMPAGE — Service Worker
const APP_VERSION = '__APP_VERSION__-oca-inventory-tap-commit-20261225.2';
const CACHE_NAME = 'noctisak47-' + APP_VERSION;

// Precache = first-run / default-offline experience only. Heavy progressive
// content (purchasable boss skins, alt fight tracks) is intentionally NOT
// precached: the fetch handler below caches images/audio cache-first on first
// use, so they persist offline after being seen once without forcing a ~70MB
// download on the very first visit. Card artwork (public/cards/*) was never in
// this list and likewise streams in on demand.
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  // Minimal first-launch shell. Heavy art, alternate skins and audio are
  // cached on demand by the fetch handler after the player actually uses them.
  './assets/backgrounds/default_bg.webp',
  './assets/backgrounds/title_bg.png',
  './assets/backgrounds/collect_bg.png',
  './assets/ui/logo.png',
  './assets/ui/icon-192.png',
  './assets/ui/icon-512.png',
  './assets/ui/icon-maskable-192.png',
  './assets/ui/icon-maskable-512.png',
  './assets/ui/play.png',
  './assets/ui/shop.png',
  './assets/ui/transfer.png',
  './assets/misc/boss.png',
  './assets/misc/arena.png',
  './assets/ui/pause.png',
  './assets/weapons/ak47.png',
  './assets/weapons/noobak47.png',
  './assets/effects/wp5.png',
  './assets/ui/card_back.png',
  './assets/ui/card.png',
  './assets/ui/card_hidden.png',
  './assets/effects/weak.webp',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.allSettled(PRECACHE_ASSETS.map(asset => cache.add(asset))).then(results => {
        const failed = results.filter(r => r.status === 'rejected');
        if (failed.length) console.warn('[SW] precache partial fail:', failed);
      });
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.startsWith('chrome-extension://')) return;

  const url = new URL(event.request.url);
  const isHTML = event.request.destination === 'document' ||
                 url.pathname.endsWith('.html') ||
                 url.pathname === '/' ||
                 url.pathname === '';
  const isCodeAsset = event.request.destination === 'script' ||
                      event.request.destination === 'style' ||
                      /\.(?:js|css|json)$/i.test(url.pathname) ||
                      url.pathname.endsWith('/manifest.json') ||
                      url.pathname.endsWith('/sw.js');

  if (isHTML || isCodeAsset) {
    // Network-first for HTML/code/manifest so deploys cannot be pinned forever by old cache.
    event.respondWith(
      fetch(event.request, { cache: 'no-store' }).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match(event.request).then(c => c || (isHTML ? caches.match('./index.html') : undefined)))
    );
    return;
  }

  // Cache-first for heavy immutable-ish media assets (images/audio).
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (!response || response.status !== 200 || response.type === 'opaque') return response;
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      }).catch(() => {
        if (event.request.destination === 'document') return caches.match('./index.html');
      });
    })
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
