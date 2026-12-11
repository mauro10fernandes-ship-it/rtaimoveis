/* Service worker do site RTA — instalação como app (PWA).
   Cache versionado: troque CACHE_NAME ao mudar os arquivos do shell. */
"use strict";

var CACHE_NAME = "rta-pwa-v3";
var CORE_ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/css/style.css",
  "assets/js/app.js?v=3",
  "data/config.json",
  "assets/img/hero-fachada.webp",
  "assets/img/hero-vitrine.webp",
  "assets/img/hero-interior.webp",
  "assets/img/escritorio.webp",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) { return cache.addAll(CORE_ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // só arquivos do próprio site

  // Dados dos pontos: sempre tenta a rede primeiro (lista atualizada),
  // e usa o cache se estiver sem internet.
  if (url.pathname.indexOf("data/pontos.json") !== -1) {
    event.respondWith(
      fetch(req).then(function (res) {
        var copia = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copia); });
        return res;
      }).catch(function () { return caches.match(req); })
    );
    return;
  }

  // Demais arquivos do site: cache primeiro, rede como reserva.
  event.respondWith(
    caches.match(req).then(function (hit) {
      var rede = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copia = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copia); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || rede;
    })
  );
});
