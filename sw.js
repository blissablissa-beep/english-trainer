"use strict";

const CACHE_NAME =
  "english-trainer-v100";

const APP_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./styles.css?v=2026-12-30-etym2",
  "./app.js",
  "./app.js?v=2026-12-31-5",
  "./cards.json",
  "./manifest.webmanifest",
  "./manifest.webmanifest?v=3",
  "./icons/icon-192.svg",
  "./icons/icon-512.svg",
  "./icons/apple-touch-icon.svg",
  "./icons/apple-touch-icon.png?v=3"
];

self.addEventListener(
  "install",
  event => {
    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then(async cache => {
          await cache.addAll(APP_FILES);
          // Optional data must not make installation fail.
          for (const file of ["./data/etymology/trees.json", "./data/etymology/trees2.json"]) {
            try {
              await cache.add(file);
            } catch (error) {
              console.warn("Could not precache optional etymology data.", file, error);
            }
          }
        })
    );

    self.skipWaiting();
  }
);

self.addEventListener(
  "activate",
  event => {
    event.waitUntil(
      caches
        .keys()
        .then(cacheNames =>
          Promise.all(
            cacheNames
              .filter(
                name =>
                  name !== CACHE_NAME
              )
              .map(name =>
                caches.delete(name)
              )
          )
        )
        .then(() =>
          self.clients.claim()
        )
    );
  }
);

self.addEventListener(
  "fetch",
  event => {
    if (
      event.request.method !== "GET"
    ) {
      return;
    }

    const request = event.request;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) {
      return;
    }

    const response = fetch(request);
    const isCardFile = /\/cards\d*\.json$/.test(url.pathname) ||
      /\/data\/etymology\/trees\d*\.json$/.test(url.pathname);
    const cacheUpdate = response.then(async networkResponse => {
      if (networkResponse.ok) {
        const copy = networkResponse.clone();
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, copy);
      }
    }).catch(error => {
      console.warn("Could not refresh the offline cache.", error);
    });

    event.waitUntil(cacheUpdate);
    event.respondWith((async () => {
      try {
        const networkResponse = await response;
        if (!isCardFile || (networkResponse.status < 500 && networkResponse.status !== 429)) {
          return networkResponse;
        }
        const cached = await caches.match(request);
        return cached?.ok ? cached : networkResponse;
      } catch (error) {
        const cached = await caches.match(request);
        if (cached?.ok) return cached;
        return new Response("Network unavailable", { status: 503 });
      }
    })());
  }
);