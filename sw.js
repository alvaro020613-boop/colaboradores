// Guarda la app en el teléfono para que abra SIN internet.
// La página se pide primero a internet (si hay) para tener siempre la última versión;
// si no hay internet, se usa la copia guardada.
const C = 'colaboradores-v10';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
const fromNet = req => fetch(req, { cache: 'no-store' }).then(res => {
  if (res.ok) { const copy = res.clone(); caches.open(C).then(c => c.put(req, copy)); }
  return res;
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const page = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (page) {
    // Internet primero (máx. 4 s); si no hay, la copia guardada.
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fallback = () => caches.match(req, { ignoreSearch: true })
        .then(r => r || caches.match('index.html'))
        .then(r => { if (!done && r) { done = true; resolve(r); } });
      const t = setTimeout(fallback, 4000);
      fromNet(req).then(r => { clearTimeout(t); if (!done) { done = true; resolve(r); } })
        .catch(() => { clearTimeout(t); fallback().then(() => { if (!done) { done = true; resolve(Response.error()); } }); });
    }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit ||
    fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(C).then(c => c.put(req, copy)); }
      return res;
    })));
});
