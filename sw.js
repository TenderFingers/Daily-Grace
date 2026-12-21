// Network first, so testers always get the newest version when online; cache is the offline fallback.
var CACHE = 'morning-light-v10';
var FILES = ['./', 'index.html', 'styles.css', 'app.js', 'config.js', 'content.js', 'scripture.js', 'lent.js',
  'advent.js', 'christmas.js', 'easter.js', 'eastertide.js', 'still.js', 'abide.js', 'whole.js', 'sermon.js', 'fruit.js', 'lords.js', 'grace.js', 'psalms.js', 'night.js', 'country.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
    return r;
  }).catch(function () { return caches.match(e.request); }));
});

// Daily reminder: the server sends an empty push at the chosen time; we show a gentle notice.
self.addEventListener('push', function (e) {
  e.waitUntil(self.registration.showNotification('Morning Light', {
    body: 'A quiet moment for prayer is ready whenever you are.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'daily-prayer'
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) { list[i].navigate('./#today'); return list[i].focus(); } }
    return self.clients.openWindow('./#today');
  }));
});
