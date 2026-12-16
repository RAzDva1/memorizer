// Vite fills in the revision and the hashed JS/CSS names at build time.
const CACHE_NAME = 'memorizer-__REVISION__';
const ASSETS = [
  ...__BUILD_ASSETS__,
  './manifest.webmanifest',
  './favicon-32.png',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

// Let the previous app finish using its matching assets before switching versions.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('memorizer-') && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const key = request.mode === 'navigate' ? './index.html' : request;
  event.respondWith(caches.open(CACHE_NAME).then(async (cache) =>
    (await cache.match(key)) || fetch(request)));
});
