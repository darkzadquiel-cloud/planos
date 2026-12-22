const CACHE_NAME = 'planos-qr-v1.3.9';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isHtml = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
  if (!isHtml) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cleanUrl = url.origin + url.pathname;
    try {
      const fresh = await fetch(new Request(cleanUrl, { cache: 'no-store' }));
      if (fresh && fresh.ok) {
        await cache.put(cleanUrl, fresh.clone());
        return fresh;
      }
    } catch (e) {}
    return (await cache.match(cleanUrl)) || (await cache.match(req)) || Response.error();
  })());
});