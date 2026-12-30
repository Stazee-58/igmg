const CACHE = 'loi-tien-doan-v3';

const STATIC_ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'config.js',
  'css/style.css',
  'css/ig.css',
  'js/app.js',
  'js/logic.js',
  'img/avatar.svg',
  'icons/logo.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

const CARD_ASSETS = [];
for (let r = 1; r <= 13; r++) {
  for (let s = 1; s <= 4; s++) {
    CARD_ASSETS.push(`cards/${r}-${s}.svg`);
  }
}

const PRECACHE = [...STATIC_ASSETS, ...CARD_ASSETS];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('index.html', { ignoreSearch: true });
          }
          return undefined;
        });
    })
  );
});
