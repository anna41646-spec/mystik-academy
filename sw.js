
"use strict";

const CACHE_PREFIX = "mystic-academy-";
const CACHE_NAME = CACHE_PREFIX + "v0.9.12";

const GAME_FILES = [
  "./",
  "./index.html",
  "./style.css?v=082",
  "./data.js?v=082",
  "./game.js?v=082",
  "./campus-v05.jpg",
  "./library.svg",
  "./live-library.js?v=0912",
  "./manifest.json",
  "./library-new.png",
  "./hero-idle.png",
  "./hero-walk.png",
  "./furniture-01.png",
  "./furniture-02.png",
  "./furniture-03.png",
  "./furniture-04.png",
  "./furniture-05.png",
  "./furniture-06.png",
  "./furniture-07.png",
  "./furniture-08.png",
  "./furniture-09.png",
  "./furniture-10.png",
  "./furniture-11.png"
];

self.addEventListener("install", event => {

  event.waitUntil(

    caches.open(CACHE_NAME)
      .then(cache => {

        return cache.addAll(GAME_FILES.map(path => new Request(path, {cache: "reload"})));

      })
      .then(() => self.skipWaiting())

  );

});

self.addEventListener("activate", event => {

  event.waitUntil(

    caches.keys()
      .then(keys => {

        return Promise.all(

          keys
            .filter(key =>

              key.startsWith(CACHE_PREFIX) &&
              key !== CACHE_NAME

            )
            .map(key => caches.delete(key))

        );

      })
      .then(() => self.clients.claim())

  );

});

self.addEventListener("fetch", event => {

  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET") return;

  if (url.origin !== self.location.origin) return;

  if (!url.href.startsWith(
    self.registration.scope
  )) return;

  event.respondWith(

    (async () => {
      if (/shelf-[1-6]\.webp$/.test(url.pathname) || ["live-library-hd.png", "hero-idle.png", "hero-walk.png"].includes(url.pathname.split("/").pop())) {
        const cached = await (await caches.open(CACHE_NAME)).match(request);
        if (cached) return cached;
      }
      return fetch(request, {cache: "no-cache"});
    })()

      .then(async response => {

        if (response.ok) {

          const cache = await caches.open(
            CACHE_NAME
          );

          try {

            await cache.put(
              request,
              response.clone()
            );

          } catch (error) {

            console.warn(
              "Cache update failed:",
              error
            );

          }

        }

        return response;

      })

      .catch(async () => {

        const cache = await caches.open(
          CACHE_NAME
        );

        const cached = await cache.match(request);

        if (cached) return cached;

        if (request.mode === "navigate") {

          const fallback = await cache.match(
            "./index.html"
          );

          if (fallback) return fallback;

        }

        return new Response(
          "Ресурс недоступний без інтернету.",
          {
            status: 503,
            headers: {
              "Content-Type":
                "text/plain; charset=utf-8"
            }
          }
        );

      })

  );

});
