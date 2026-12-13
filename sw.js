const APP_VERSION = 'v3.2';
const CACHE_NAME = 'calidad-maiz-' + APP_VERSION;
const ASSETS = ['./', './index.html', './manifest.json', './icono.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        ASSETS.map((url) =>
          fetch(new Request(url, { cache: 'reload' }))
            .then((res) => cache.put(url, res))
            .catch(() => cache.add(url))
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
     .then(() =>
       self.clients.matchAll({ type: 'window' }).then((clients) => {
         clients.forEach((client) =>
           client.postMessage({ type: 'SW_UPDATED', version: APP_VERSION })
         );
       })
     )
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  const isDocument =
    e.request.mode === 'navigate' ||
    e.request.url.endsWith('.html') ||
    e.request.url.endsWith('.json') ||
    e.request.url.endsWith('/');

  if (isDocument) {
    e.respondWith(
      fetch(new Request(e.request.url, { cache: 'no-store' }))
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
