/* يومي — offline shell */
var CACHE = 'yawmi-v100';
var ASSETS = [
  './',
  './index.html',
  './styles.css',
  './content.js',
  './duas.js',
  './adhkar.js',
  './core.js',
  './screens.js',
  './deck.js',
  './features.js',
  './prayers.js',
  './ramadan.js',
  './holidays.js',
  './tasbih.js',
  './hifz.js',
  './quran/index.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './arts-face.jpg',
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

function isShell(url) {
  var u = url.split('?')[0];
  return /\/(index\.html|styles\.css|core\.js|screens\.js|features\.js|deck\.js|content\.js|duas\.js|adhkar\.js|prayers\.js|ramadan\.js|holidays\.js|manifest\.webmanifest)$/.test(u);
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  // cross-origin requests (analytics beacon, third-party script) go straight
  // to the network: cache-first here would replay a cached beacon and lose hits
  var origin;
  try { origin = new URL(req.url).origin; } catch (e) { return; }
  if (origin !== self.location.origin) return;

  // shell + navigation: network first, so a new build lands on the next open
  if (req.mode === 'navigate' || isShell(req.url)) {
    event.respondWith(
      fetch(req, { cache: 'no-store' }).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match('./index.html');
        });
      })
    );
    return;
  }

  // quran chunks, font, icons: cache first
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
