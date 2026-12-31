/* يومي — offline shell + network-first for the app files */
var CACHE = 'yawmi-v303';

/* الملفات الأساسية: الصفحة، الستايل، السكربتات، الأيقونات، الخط */
var SHELL = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './core.js',
  './screens.js',
  './deck.js',
  './deck-work.js',
  './features.js',
  './content.js',
  './duas.js',
  './adhkar.js',
  './prayers.js',
  './ramadan.js',
  './holidays.js',
  './tasbih.js',
  './hifz.js',
  './quran/index.js',
  './quran/surahs.js',
  './quran/apages.js',
  './quran/tf01.js',
  './quran/tf02.js',
  './quran/tf03.js',
  './quran/tf04.js',
  './quran/tf05.js',
  './quran/tf06.js',
  './quran/tf07.js',
  './quran/tf08.js',
  './quran/tf09.js',
  './quran/tf10.js',
  './home-header-bg.webp',
 './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
 './ban-tools.webp',
 './ban-quran.webp',
 './ban-ramadan.webp',
 './ban-settings.webp',

 './ban-tools-800.webp',
 './ban-quran-800.webp',
 './ban-ramadan-800.webp',
 './ban-settings-800.webp',
 './ban-home-800.webp',
 './cairo-ar.woff2',
 './cairo-lat.woff2',
  './sheikh-avatar-512-11510be5.jpg',
  './dua-mosque.png',
  './dua-leaf.png',
  './fonts/AmiriQuran.ttf'
];

/* ملفات نص القرآن (٦١ جزء) عشان الحفظ يشتغل من غير نت */
var QURAN = [];
for (var qi = 1; qi <= 61; qi++) QURAN.push('./quran/p' + ('00' + qi).slice(-3) + '.js');

/* بنخزّن كل ملف لوحده، ولو واحد فشل التثبيت بيكمل عادي */
function putAll(cache, urls) {
  return Promise.all(urls.map(function (u) {
    return cache.add(new Request(u, { cache: 'reload' })).catch(function () {});
  }));
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return putAll(cache, SHELL).then(function () { return putAll(cache, QURAN); });
    }).then(function () { return self.skipWaiting(); })
  );
});


/* ---------- الإشعارات (Push) ---------- */
self.addEventListener('push', function (event) {
  var d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = {}; }
  var title = d.title || 'يومي';
  event.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: d.tag || 'yawmi',
    data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(self.registration.scope) === 0) {
        if (c.navigate) c.navigate(url);
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* ملفات التطبيق: الصفحة والجافاسكريبت والستايل — دي اللي لازم تيجي من الشبكة الأول
   عشان أي نشر جديد يبان على طول، والكاش بس لما مفيش نت */
function isAppFile(url) {
  var u = url.split('?')[0].split('#')[0];
  return /\.(html|css|js|webmanifest)$/.test(u) && u.indexOf('/quran/') === -1;
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var origin;
  try { origin = new URL(req.url).origin; } catch (e) { return; }
  if (origin !== self.location.origin) return;

  if (req.mode === 'navigate' || isAppFile(req.url)) {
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

  /* نص القرآن والخط والأيقونات والصور: من الكاش الأول (بيتحدّث مع كل نسخة) */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.url.indexOf('/quran/') !== -1) return new Response('', { status: 504, statusText: 'offline' });
        return caches.match('./index.html');
      });
    })
  );
});
