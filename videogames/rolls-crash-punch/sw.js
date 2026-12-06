// PWA service worker — réseau d'abord, cache de secours, jamais boutons bloqués.
const C = 'rolls-crash-punch-v2';
const PRECACHE = [
  './', './index.html', './styles.css', './manifest.json', './src/main.js',
  './game/engine.js', './game/hud.js', './game/cos-bridge.js',
  './assets/glb/stick-emoji-sample.glb',
  './data/libraries.json', './data/courses.json', './data/city-districts.json'
];
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C)
      .then(c => c.addAll(PRECACHE).catch(() => Promise.resolve())) // ne jamais rejeter l'install
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .catch(() => self.clients.claim())
  );
});
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        const copy = r.clone();
        if (r.ok) caches.open(C).then(cache => cache.put(e.request, copy)).catch(() => {});
        return r; // network first, pas bloquant
      })
      .catch(() => caches.match(e.request).then(m => m || new Response('', { status: 503 })))
  );
});
