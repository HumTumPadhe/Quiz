/* हम तुम पढ़े — ऑफ़लाइन कैश (service worker)
   पेज और उसकी फ़ाइलें कैश करता है ताकि साइट ऑफ़लाइन भी खुले
   और धीमे नेट पर तेज़ लोड हो। */
var CACHE = "htp-cache-v12";
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(["../index.html", "../", "manifest.webmanifest", "icon-192.png", "icon-512.png", "hero-champion.jpg"]).catch(function () {});
    })
  );
});
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && new URL(req.url).origin === self.location.origin) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
