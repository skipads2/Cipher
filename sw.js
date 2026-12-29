/* Offline copy. The network is asked first, so updates appear at once; the cache answers when there is no connection. */
const NAME = 'cipher-academy-4';
self.addEventListener('install', e =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(NAME),
        html = await (await fetch('index.html')).text();
      const files = [
          ...html.matchAll(/(?:src|href)="((?:js|css|vendor)\/[^"]+|icon\.svg|manifest\.webmanifest)"/g),
        ].map(m => m[1]),
        fonts = [];
      for (const f of files.filter(f => f.endsWith('.css')))
        for (const m of (await (await fetch(f)).text()).matchAll(/url\(["']?([^"')]+\.woff2)/g))
          fonts.push(new URL(m[1], new URL(f, location.href)).href);
      await c.addAll(['./', 'index.html', ...files, ...new Set(fonts)]);
      self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', e =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k !== NAME && k.startsWith('cipher-academy')) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) {
          const k = r.clone();
          caches.open(NAME).then(c => c.put(e.request, k));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))),
  );
});
