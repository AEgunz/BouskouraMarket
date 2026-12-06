const CACHE_NAME = 'bouskoura-market-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/chat.html',
  '/ad-details.html',
  '/product-details.html',
  '/store.html',
  '/my-ads.html',
  '/post-ad.html',
  '/login.html',
  '/register.html',
  '/css/style.css',
  '/js/main.js',
  '/js/listing.js',
  '/js/store.js',
  '/js/chat.js',
  '/images/logo.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request).catch(() => {
      return caches.match(e.request).then((res) => {
        if (res) return res;
        if (e.request.mode === 'navigate') {
          return caches.match('/index.html');
        }
      });
    })
  );
});
