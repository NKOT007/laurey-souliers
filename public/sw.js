const V = 'gs-v8';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(['/offline.html', '/icons/icon-192.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/admin') || (url.pathname.startsWith('/api/') && !url.pathname.startsWith('/api/images/'))) return;
  const put = (res) => { if (res.ok) { const copy = res.clone(); caches.open(V).then((c) => c.put(req, copy)); } return res; };
  // Photos et fichiers versionnés : cache d'abord. Pages : réseau d'abord.
  if (url.pathname.startsWith('/api/images/') || url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(put)));
  } else if (req.mode === 'navigate') {
    const net = fetch(req).then(put);
    // Réseau lent : après 3 s on montre la dernière version connue.
    const slow = new Promise((ok) => setTimeout(() => caches.match(req).then((hit) => hit && ok(hit)), 3000));
    e.respondWith(Promise.race([net, slow]).catch(() => caches.match(req).then((hit) => hit || caches.match('/offline.html'))));
  }
});
