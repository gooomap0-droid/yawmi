/* يومي — offline shell */
var CACHE = 'yawmi-v13';
var ASSETS = [
  './',
  './index.html',
  './styles.css',
  './content.js',
  './core.js',
  './screens.js',
  './deck.js',
  './features.js',
  './prayers.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './quran/surahs.js',
  './fonts/AmiriQuran.ttf'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        return res;
      }).catch(function () {
        if (req.url.indexOf('/quran/') !== -1) return new Response('', { status: 504, statusText: 'offline' });
        return caches.match('./index.html');
      });
    })
  );
});
