/* ArqueryVision — Service Worker
   Cachea el "shell" de la app (mismo origen) para que abra sin conexión.
   Los recursos externos (modelo de pose, MediaPipe por CDN) se dejan pasar
   directo a la red: solo están disponibles en línea, como indica la spec.
*/
const CACHE = 'av-shell-v1';
const SHELL = [
  './',
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Recursos de otros orígenes (CDN de MediaPipe, modelo .task): red directa.
  if (url.origin !== self.location.origin) return;

  // Navegación: red primero, con el shell cacheado como respaldo offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => { const cl = r.clone(); caches.open(CACHE).then((c) => c.put(req, cl)); return r; })
        .catch(() => caches.match('index.html').then((m) => m || caches.match('./')))
    );
    return;
  }

  // Resto del shell (iconos, manifest): cache primero, con relleno de red.
  e.respondWith(
    caches.match(req).then((cached) =>
      cached || fetch(req).then((r) => {
        if (r && r.ok) { const cl = r.clone(); caches.open(CACHE).then((c) => c.put(req, cl)); }
        return r;
      }).catch(() => cached)
    )
  );
});
