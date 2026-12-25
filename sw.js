const CACHE = 'reclog-v23';
const FILES = ['./', 'index.html', 'style.css', 'meta.js', 'tags.js', 'ucs.js', 'ai-worker.js', 'app.js', 'qrcode.js', 'sync.js', 'i18n.js', 'lang/fr.json', 'lang/de.json', 'lang/es.json', 'lang/pt.json', 'lang/ja.json', 'lang/zh.json', 'lang/ko.json', 'lang/ru.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('reclog-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => clients.claim())));
// Libreria del modello: resta in cache per funzionare senza rete (i pesi li conserva la libreria stessa).
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).hostname !== 'cdn.jsdelivr.net') return;
  e.respondWith(caches.open('ai-lib').then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
});
// Prima la rete (per gli aggiornamenti), poi la copia offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
