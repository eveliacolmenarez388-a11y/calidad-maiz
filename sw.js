const CACHE_NAME = "calidad-maiz-v1";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icono.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});
