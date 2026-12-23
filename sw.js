
"use strict";

const CACHE_PREFIX = "mystic-academy-";
const CACHE_NAME = CACHE_PREFIX + "v0.9.108";

const GAME_FILES = [
  "./index.html",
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
  "./library-furniture-v0924.png",
  "./potions-room.png", "./potions-furniture.png", "./campus.svg",
  "./book-basics.png", "./book-art-095.svg", "./encyclopedia-v2.2.html",
  ...Array.from({length:6}, (_, i) => "./shelf-" + (i+1) + ".webp"),
  ...[1,2,3,4,5,6,8].map(i => "./cauldron-art-00" + i + ".json?v=0973")
];

const scope = new URL(self.registration.scope);
const files = new Map(GAME_FILES.map(path => {
  const url = new URL(path, scope);
  return [url.pathname, url.href];
}));

async function report(state, count, detail) {
  const pages = await self.clients.matchAll({type:"window", includeUncontrolled:true});
  for (const page of pages) {
    if (page.url.startsWith(scope.href)) {
      page.postMessage({type:"offline-pack", version:CACHE_NAME, state, count, detail, total:files.size});
    }
  }
}

async function missing(cache) {
  const saved = new Set((await cache.keys()).map(key => key.url));
  return [...files.values()].filter(url => !saved.has(url));
}

async function download(cache, url) {
  const resource = new URL(url);
  const name = resource.pathname.slice(scope.pathname.length);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      // Only static game assets may use the plain URL as a fallback.
      const plain = attempt === 1 && /[.](json|png|jpg|webp|svg)$/i.test(name);
      const response = await fetch(plain ? resource.pathname : url, {cache:"reload"});
      if (response.status !== 200 || response.redirected ||
          (!name.endsWith(".html") && /text\/html/i.test(response.headers.get("content-type")))) {
        throw new Error("HTTP " + response.status);
      }
      await cache.put(url, response);
      return;
    } catch (error) {
      if (error.name === "QuotaExceededError") throw error;
      if (attempt === 2 || !self.navigator.onLine) {
        throw Object.assign(new Error("Cannot save " + name), {file:name});
      }
      await new Promise(resolve => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
}

let pending;
function prepare(installing = false) {
  if (pending) return pending;
  pending = (async () => {
    const cache = await caches.open(CACHE_NAME);
    const queue = await missing(cache);
    let count = files.size - queue.length;
    if (queue.length) {
      await report("loading", count);
      let failure;
      async function next() {
        while (queue.length) {
          try {
            await download(cache, queue.shift());
            await report("loading", ++count);
          } catch (error) {
            if (error.name === "QuotaExceededError" || !self.navigator.onLine) {
              queue.length = 0;
              failure = error;
            } else failure ||= error;
          }
        }
      }
      await Promise.all([next(), next(), next()]);
      if (failure) throw failure;
      if ((await missing(cache)).length) throw new Error("Incomplete game cache");
    }
    if (!installing) await report("ready", count);
  })().catch(async error => {
    await report("failed", 0, error.name === "QuotaExceededError" ? "quota" : error.file);
    throw error;
  }).finally(() => { pending = null; });
  return pending;
}

self.addEventListener("install", event => {
  event.waitUntil(prepare(true).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    await prepare();
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) &&
      key !== CACHE_NAME).map(key => caches.delete(key)));
  })());
});

self.addEventListener("message", event => {
  if (event.data === "check-offline") event.waitUntil(prepare().catch(console.warn));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (!["GET", "HEAD"].includes(request.method)) return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;
  const path = url.pathname === scope.pathname ? scope.pathname + "index.html" : url.pathname;
  const key = files.get(path);
  if (!key) return;
  event.respondWith((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      let response = await cache.match(key);
      if (!response) {
        await download(cache, key);
        response = await cache.match(key);
      }
      if (response) return request.method === "HEAD"
        ? new Response(null, {headers:response.headers}) : response;
    } catch (error) { console.warn(error); }
    return fetch(request);
  })());
});
