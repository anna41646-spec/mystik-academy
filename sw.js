
"use strict";

const CACHE_PREFIX = "mystic-academy-";
const CACHE_NAME = CACHE_PREFIX + "v0.9.106";

const GAME_FILES = [
  "./",
  "./index.html",
  "./lab/index.html",
  "./lab/index.html?v=09106",
  "./lab/course.js?v=0993",
  "./lab/engine.js?v=0993",
  "./lab/workshop.js?v=09106",
  "./lab/ui.js?v=09106",
  "./lab/style.css?v=0988",
  "./lab/art/base.png",
  "./lab/art/tables.png?v=0993",
  "./lab/art/encyclopedia.png",
  "./lab/art/recipes.png",
  "./lab/art/closed-book.png",
  "./lab/art/book-stack.png",
  "./lab/art/flask-round.png",
  "./lab/art/flask-conical.png",
  "./lab/art/flask-tall.png",
  "./lab/art/tube-rack.png",
  "./lab/art/vials.png",
  "./lab/art/bronze-pot.png",
  "./lab/art/copper-pot.png",
  "./lab/art/beam.png",
  "./lab/art/board.png",
  "./lab/art/cork.png",
  "./lab/art/cup.png",
  "./lab/art/diamond.png",
  "./lab/art/dropper.png",
  "./lab/art/filter.png",
  "./lab/art/A-06.png",
  "./lab/art/cutting.png",
  "./lab/art/grinding.png",
  "./lab/art/label.png",
  "./lab/art/leaf.png",
  "./lab/art/mortar.png",
  "./lab/art/pan.png",
  "./lab/art/pestle.png",
  "./lab/art/pieces.png",
  "./lab/art/powder.png",
  "./lab/art/press.png",
  "./lab/art/round.png",
  "./lab/art/sieve.png",
  "./lab/art/still.png",
  "./lab/art/tear.png",
  "./lab/art/weight.png",
  "./style.css?v=082",
  "./data.js?v=0972",
  "./game.js?v=09106",
  "./campus-v05.jpg",
  "./library.svg",
  "./academy-walk.js?v=0936",
  "./live-library.js?v=0956",
  "./manifest.json",
  "./live-potions.js?v=09105",
  "./alchemy-ingredients.js?v=0972","./cauldron-renderer.js?v=0989","./brewing.js?v=0987","./brewing.css?v=0984",
  "./crystal-dew.webp","./moon-flower.webp","./light-essence.webp","./mist-crystal.webp","./vial.webp","./stopper.webp","./SPLASH-009-approved.png?v=31",
  "./library-room-v0924.png",
  "./hero-idle-v0923.png",
  "./library-furniture-v0924.png"
];

self.addEventListener("install", event => {

  event.waitUntil(

    caches.open(CACHE_NAME)
      .then(cache => {

        return cache.addAll(GAME_FILES.map(path => new Request(path, {cache: "reload"})))
          .then(() => Promise.allSettled(["./potions-room.png","./potions-furniture.png"].map(path => cache.add(new Request(path,{cache:"reload"})))));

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
      if (/cauldron-art-0[0-9]+\.json$/.test(url.pathname) || /shelf-[1-6]\.webp$/.test(url.pathname) || ["live-library-hd.png", "hero-idle-v0923.png", "hero-walk-v0923.png"].includes(url.pathname.split("/").pop())) {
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

