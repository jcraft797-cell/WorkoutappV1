// Updates: try the network first so a new version shows up the next time you open the app.
// Offline (or a slow gym connection, over 3 seconds): fall back to the saved copy.
const CACHE = 'rptlog-v2';
const FILES = ['./', './index.html', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url), mine = url.origin === location.origin;
  if (!mine && !url.hostname.startsWith('fonts.g')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(e.request, mine ? { cache: 'no-cache' } : {}).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!mine) return (await cache.match(e.request)) || net;
    const timeout = new Promise(res => setTimeout(res, 3000));
    try { const r = await Promise.race([net, timeout]); if (r) return r; } catch (err) {}
    return (await cache.match(e.request, { ignoreSearch: true })) || net;
  })());
});
