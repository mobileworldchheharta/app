// MW Billing — offline service worker
// Page files: pehle network (taaki update turant mile), net na ho / bahut slow ho to cache se.
// Bahari calls (sync server, API) hamesha network se.
const CACHE = 'mw-billing-v1';
const SHELL = ['./', './index.html', './manifest.json', './manifest-staff.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mw-billing-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/\.json$/.test(url.pathname) && !/manifest/.test(url.pathname)) return; // badi data files cache nahi
  const isPage = req.mode === 'navigate' || /\/billing\/(index\.html)?$/.test(url.pathname);
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const fromCache = async () => (await c.match(req, { ignoreSearch: true })) || (isPage ? (await c.match('./index.html')) || (await c.match('./')) : undefined);
    try {
      const net = fetch(req, { cache: 'no-cache' }).then((r) => {
        if (r && r.ok) c.put(isPage ? './index.html' : req, r.clone());
        return r;
      });
      // net slow ho (6 sec se zyada) to cache wala page turant khol do
      const timeout = new Promise((res) => setTimeout(() => res('slow'), 6000));
      const r = await Promise.race([net, timeout]);
      if (r === 'slow') { const cached = await fromCache(); if (cached) return cached; return await net; }
      return r;
    } catch (err) {
      const cached = await fromCache();
      if (cached) return cached;
      throw err;
    }
  })());
});
