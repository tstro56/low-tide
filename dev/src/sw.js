// keeps the whole game on the phone. A new version is fetched in the background and used the next time the game opens
const V = 'low-tide-VERSION',
  FILES = ['FILES'];
addEventListener('install', e =>
  e.waitUntil(
    caches
      .open(V)
      .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => skipWaiting()),
  ),
);
addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      .then(k => Promise.all(k.filter(n => n !== V && n.startsWith('low-tide-')).map(n => caches.delete(n))))
      .then(() => clients.claim()),
  ),
);
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/dev/')) return;
  e.respondWith(
    caches
      .open(V)
      .then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }))
      .then(r => r || fetch(e.request)),
  );
});
