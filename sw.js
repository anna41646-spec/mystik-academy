
"use strict";

const CACHE_PREFIX = "mystic-academy-";
const CACHE_NAME = CACHE_PREFIX + "v0.9.126-resume.1";

const GAME_FILES = [
  "./elemental-art/book-1.webp", "./elemental-art/book-2.webp", "./elemental-art/book-3.webp",
  "./elemental-classroom.css?v=elem2",
  "./elemental-lessons.js?v=elem2",
  "./elemental-store.js?v=elem2",
  "./elemental-effects.js?v=elem2",
  "./elemental-art/professor-gestures.webp", "./elemental-art/professor-walk.webp",
  "./elemental-art/detail-water.webp", "./elemental-art/detail-fire.webp",
  "./elemental-art/detail-earth.webp", "./elemental-art/detail-air.webp",
  "./elemental-minigames.js?v=elem2",
  "./elemental-classroom.js?v=elem2",
  "./elemental-art/ELEM-A03-approved.png",
  "./elemental-art/masks.json",
  "./elemental-art/professor-eight-directions.png",
  "./elemental-art/professor-front.png",
  "./elemental-art/fire.png",
  "./elemental-art/earth.png",
  "./elemental-art/air.png",
  "./elemental-art/water.png",
  "./elemental-art/prof-desk.png",
  "./elemental-art/book-table.png",
  "./elemental-art/desk-l1.png",
  "./elemental-art/chair-l1.png",
  "./elemental-art/desk-l2.png",
  "./elemental-art/chair-l2.png",
  "./elemental-art/desk-r1.png",
  "./elemental-art/chair-r1.png",
  "./elemental-art/desk-r2.png",
  "./elemental-art/chair-r2.png",
  "./elemental-art/center-base.png",
  "./elemental-art/center-magic.png",
  "./gh2/bench.webp", "./garden-class.js?v=bot1", "./garden-stations.css?v=resume1", "./garden-store.js?v=09126", "./garden-stations.js?v=bot1",
  "./lab/teaching.js?v=09126", "./lab/teaching.css?v=09126",
  "./gh2/basket.webp",
  "./gh2/case.webp",
  "./gh2/leaf.webp",
  "./gh2/leftSheet.webp",
  "./gh2/plants1.webp",
  "./gh2/plants2.webp",
  "./gh2/pot.webp",
  "./gh2/rareSheet.webp",
  "./gh2/room.webp",
  "./gh2/scoop.webp",
  "./gh2/seats.webp",
  "./gh2/seed.webp",
  "./gh2/shoot.webp",
  "./gh2/sink1.webp",
  "./gh2/sink2.webp",
  "./gh2/table1.webp",
  "./gh2/table2.webp",
  "./gh2/table3.webp",
  "./gh2/table4.webp",
  "./gh2/table5.webp",
  "./gh2/table6.webp",
  "./gh2/table7.webp",
  "./gh2/teacher.webp",
  "./gh2/tools.webp",
  "./gh2/tray.webp",
  "./gh2/water.webp",
  "./index.html?v=resume1",
  "./lab/index.html?v=veren1", "./lab/veren.js?v=1", "./lab/veren.css?v=1", "./lab/art/veren.webp",
  "./lab/course.js?v=0993",
  "./lab/engine.js?v=09126",
  "./lab/workshop.js?v=09126",
  "./lab/materials.js?v=09110",
  "./lab/hearth.js?v=veren1",
  "./lab/ui.js?v=veren1",
  "./lab/style.css?v=09113",
  "./lab/art/base.png",
  "./lab/art/tables.png?v=0993",
  "./lab/art/encyclopedia.png",
  "./lab/art/recipes.png",
  "./lab/art/codex.webp", "./lab/art/miniatures.webp", "./lab/art/atlas.webp",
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
  "./data.js?v=elem2",
  "./game.js?v=resume1",
  "./greenhouse.js?v=bot1",
  "./main-dining.js?v=09123",
  "./main-dining-art/mainMap-00.bin?v=09118",
  "./main-dining-art/mainMap-01.bin?v=09118",
  "./main-dining-art/mainMap-02.bin?v=09118",
  "./main-dining-art/mainMap-03.bin?v=09118",
  "./main-dining-art/mainMap-04.bin?v=09118",
  "./main-dining-art/mainMap-05.bin?v=09118",
  "./main-dining-art/mainMap-06.bin?v=09118",
  "./main-dining-art/mainMap-07.bin?v=09118",
  "./main-dining-art/mainMap-08.bin?v=09118",
  "./main-dining-art/mainMap-09.bin?v=09118",
  "./main-dining-art/mainMap-10.bin?v=09118",
  "./main-dining-art/mainMap-11.bin?v=09118",
  "./main-dining-art/mainMap-12.bin?v=09118",
  "./main-dining-art/background-00.bin?v=09118",
  "./main-dining-art/background-01.bin?v=09118",
  "./main-dining-art/background-02.bin?v=09118",
  "./main-dining-art/background-03.bin?v=09118",
  "./main-dining-art/background-04.bin?v=09118",
  "./main-dining-art/background-05.bin?v=09118",
  "./main-dining-art/background-06.bin?v=09118",
  "./main-dining-art/background-07.bin?v=09118",
  "./main-dining-art/background-08.bin?v=09118",
  "./main-dining-art/background-09.bin?v=09118",
  "./main-dining-art/buffet.png?v=09118",
  "./main-dining-art/table1.png?v=09118",
  "./main-dining-art/table2.png?v=09118",
  "./main-dining-art/table3.png?v=09118",
  "./main-dining-art/table4.png?v=09118",
  "./main-dining-art/table5.png?v=09118",
  "./main-dining-art/table6.png?v=09118",
  "./campus-v05.jpg",
  "./library.svg",
  "./academy-walk.js?v=0936",
  "./live-library.js?v=09118",
  "./manifest.json",
  "./professor-npc.js?v=09126", "./professor-pack.json?v=115",
  "./live-potions.js?v=09126",
  "./alchemy-ingredients.js?v=0972","./cauldron-renderer.js?v=09112","./brewing.js?v=09115","./brewing.css?v=09110",
  "./crystal-dew.webp","./moon-flower.webp","./light-essence.webp","./mist-crystal.webp","./vial.webp","./stopper.webp","./SPLASH-009-approved.png?v=31",
  "./library-room-v0924.png",
  "./hero-idle-v0923.png",
  "./library-furniture-v0924.png",
  "./potions-room.png", "./potions-furniture.png", "./campus.svg",
  "./book-basics.png", "./book-art-095.svg",
  ...Array.from({length:6}, (_, i) => "./shelf-" + (i+1) + ".webp"),
  ...[1,2,3,4,5,6,8].map(i => "./cauldron-art-00" + i + ".json?v=0973"),
  "./encyclopedia-v2.2.html"
];

const scope = new URL(self.registration.scope);
const files = new Map(GAME_FILES.map(path => {
  const url = new URL(path, scope);
  return [url.pathname, url.href];
}));

const bookURL = new URL("./encyclopedia-v2.2.html", scope).href;
// Only reuse exact versioned asset URLs.
// Keep the active cache intact while installing the new menu under its own key.
const compatible = [CACHE_NAME];
let selected;
function gameCache() {
  if (!selected) selected = (async () => {
    const keys = await caches.keys();
    const active = self.registration.active;
    let best = CACHE_NAME, score = -1;
    for (const key of compatible) {
      if (!keys.includes(key)) continue;
      const cache = await caches.open(key);
      const size = (await cache.keys()).length;
      if (size > score) { score = size; best = key; }
    }
    if (!active) {
      for (const key of compatible) {
        if (key !== best && keys.includes(key)) await caches.delete(key);
      }
    }
    return {name:best, cache:await caches.open(best)};
  })().catch(error => { selected = null; throw error; });
  return selected;
}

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

let pending, bookFailure;
function prepare(installing = false) {
  if (pending) return pending;
  pending = (async () => {
    const {cache} = await gameCache();
    const queue = (await missing(cache)).filter(url => url !== bookURL);
    let bookSaved = !!(await cache.match(bookURL));
    let count = files.size - queue.length - Number(!bookSaved);
    if (queue.length) {
      await report("loading", count);
      let failure;
      async function next() {
        while (queue.length) {
          try {
            const url = queue.shift();
            try {
              await download(cache, url);
            } catch (error) {
              if (error.name !== "QuotaExceededError" || !bookSaved || self.registration.active) throw error;
              bookSaved = false;
              await cache.delete(bookURL);
              count--;
              await download(cache, url);
            }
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
      if ((await missing(cache)).some(url => url !== bookURL)) throw new Error("Incomplete game cache");
    }
    if (!bookSaved) {
      if (bookFailure) {
        if (!installing) await report("partial", count, bookFailure);
        return;
      }
      await report("loading", count);
      try {
        await download(cache, bookURL);
      } catch (error) {
        bookFailure = error.name === "QuotaExceededError" ? "quota" : "book";
        if (!installing) await report("partial", count, bookFailure);
        return;
      }
    }
    if (!installing) await report("ready", files.size);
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
    const {name, cache} = await gameCache();
    await self.clients.claim();
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) &&
      key !== name).map(key => caches.delete(key)));
    const needed = new Set(files.values());
    for(const entry of await cache.keys()) {
      if(files.has(new URL(entry.url).pathname) && !needed.has(entry.url)) await cache.delete(entry);
    }
    await prepare().catch(console.warn);
  })());
});

self.addEventListener("message", event => {
  if (event.data === "retry-offline") bookFailure = null;
  if (event.data === "retry-offline" || event.data === "check-offline") event.waitUntil(prepare().catch(console.warn));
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
      const {cache} = await gameCache();
      let response = await cache.match(key);
      if (!response && key === bookURL && bookFailure) return fetch(request);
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

