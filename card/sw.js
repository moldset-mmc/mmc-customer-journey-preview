const cacheName = 'mmc-card-customer-journey-v4';
const scope = new URL(self.registration.scope);
const cardPage = new URL('index.html', scope);
const files = [
  'index.html', 'manifest.webmanifest', 'assets/onest.woff', 'assets/mmc-logo.png', 'assets/qrcode.min.js',
  'assets/paint-crease.webp', 'assets/dent-light.webp', 'assets/direction-accident.webp',
  'assets/direction-paint.webp', 'assets/direction-body.webp', 'assets/direction-bumpers.webp',
  'assets/direction-detailing.webp', 'assets/icon-192.png', 'assets/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files.map(file => new Request(file, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('mmc-card-customer-journey-') && key !== cacheName)
      .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const isCard = request.mode === 'navigate' && [scope.pathname, cardPage.pathname].includes(url.pathname);
  if (isCard) {
    event.respondWith(fetch(request).catch(() => caches.match(cardPage, { cacheName })));
    return;
  }
  if (!files.includes(url.pathname.slice(scope.pathname.length))) return;
  event.respondWith(caches.match(request, { cacheName }).then(cached => cached || fetch(request)));
});
