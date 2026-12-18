/* ArqueryVision — Service Worker (PWA).
   - App shell: network-first (se ven las actualizaciones; cae a caché sin conexión).
   - Modelo de pose + WASM de MediaPipe (jsdelivr / storage.googleapis): cache-first
     (son pesados e inmutables), para que la app cargue rápido y funcione offline
     después de la primera vez. Esto corrige "no carga el modelo" en el celular. */
const CACHE = 'arqueryvision-v1';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const big = url.hostname.includes('jsdelivr.net') || url.hostname.includes('storage.googleapis.com');

  if (big) {
    // modelo + wasm: cache-first
    e.respondWith(
      caches.open(CACHE).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        try {
          const res = await fetch(req);
          if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
          return res;
        } catch (err) {
          const h = await c.match(req);
          if (h) return h;
          throw err;
        }
      })
    );
    return;
  }

  if (url.origin === location.origin) {
    // app shell: network-first con fallback a caché
    e.respondWith(
      fetch(req)
        .then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); return res; })
        .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
    );
  }
});
