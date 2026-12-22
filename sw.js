// Com internet: sempre a versão mais nova. Sem internet (ou lenta demais): a última guardada.
// O endereço github.io é dividido com os outros apps: só mexe nos próprios arquivos (wsd-).
const C = 'wsd-46d9111ac9', A = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(A.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('wsd-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const page = r.mode === 'navigate', saved = () => caches.open(C).then(c => c.match(page ? './' : r, { ignoreSearch: true }));
  e.respondWith((async () => {
    const net = fetch(page ? new Request('./', { cache: 'no-cache' }) : r).then(async x => { if (x.ok) (await caches.open(C)).put(page ? './' : r, x.clone()); return x; });
    net.catch(() => {}); const slow = new Promise(k => setTimeout(k, 5000)).then(saved);
    try { return (await Promise.race([net, slow])) || await net; } catch (x) { return (await saved()) || Response.error(); }
  })());
});
