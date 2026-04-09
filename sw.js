const CACHE_NAME = 'poster-gen-v1';
const ASSETS = [
  './index.html',
  './manifest.json',
  './icon.svg'
];

// Install: cache local assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: local assets from cache, CDN/network requests pass through
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Only cache-first for same-origin assets
  if (url.origin === location.origin) {
    e.respondWith(
      caches.match(e.request).then(r => r || fetch(e.request).then(res => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
        return res;
      }))
    );
  }
  // CDN (Tesseract.js) goes straight to network
});
