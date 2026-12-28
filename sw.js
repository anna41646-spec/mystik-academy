
"use strict";

const CACHE_PREFIX = "mystic-academy-";
const CACHE_NAME = CACHE_PREFIX + "v0.9.128";

const GAME_FILES = [
  "./elemental-art/book-1.webp", "./elemental-art/book-2.webp", "./elemental-art/book-3.webp",
  "./elemental-classroom.css?v=09128",
  "./elemental-lessons.js?v=09128",
  "./elemental-store.js?v=09128",
  "./elemental-effects.js?v=09128",
  "./elemental-art/professor-gestures.webp", "./elemental-art/professor-walk.webp",
  "./elemental-art/detail-water.webp", "./elemental-art/detail-fire.webp",
  "./elemental-art/detail-earth.webp", "./elemental-art/detail-air.webp",
  "./elemental-minigames.js?v=09128",
  "./elemental-classroom.js?v=09128",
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
  "./garden-stations.css?v=09128", "./garden-store.js?v=09128", "./garden-stations.js?v=09128",
  "./lab/teaching.js?v=09128", "./lab/teaching.css?v=09128",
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
  "./index.html?v=09128",
  "./lab/index.html?v=09128", "./lab/veren.js?v=1", "./lab/veren.css?v=1", "./lab/art/veren.webp",
  "./lab/course.js?v=0993",
  "./lab/engine.js?v=09128",
  "./lab/workshop.js?v=09128",
  "./lab/materials.js?v=09110",
  "./lab/hearth.js?v=09128",
  "./lab/ui.js?v=09128",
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
  "./data.js?v=09128",
  "./game.js?v=09128",
  "./greenhouse.js?v=09128",
  "./main-dining.js?v=09128",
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
  "./academy-walk.js?v=09128",
  "./live-library.js?v=09128",
  "./manifest.json",
  "./professor-npc.js?v=09128", "./professor-pack.json?v=115",
  "./live-potions.js?v=09128",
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

// GENERATED_PACK_IMPORT
const scope = new URL(self.registration.scope);
const files = new Map((self.PACK ? Object.values(self.PACK) : GAME_FILES).map(path => {
  const url = new URL(path, scope);
  return [url.pathname, url.href];
}));

// Treat versioned URLs as immutable. Reuse prior responses in place, never
// duplicating an entire installation or touching localStorage / IndexedDB.
const needed = new Set(files.values());
const bookURL = files.get(new URL("./encyclopedia-v2.2.html", scope).pathname);
const optional = new Set([bookURL, ...(self.BOOK_ASSETS || []).map(p => files.get(new URL(p,scope).pathname))].filter(Boolean));
const owners = new Map(), writes = new Map();
let inventory, pending, failure;
const activeCache = () => caches.open(CACHE_NAME);
const ownVersion = key => key.startsWith(CACHE_PREFIX) &&
  /^v\d+\.\d+\.\d+(?:-(?:veren|elem)\.\d+)?$/.test(key.slice(CACHE_PREFIX.length));

async function populate() {
  const names = [CACHE_NAME, ...(await caches.keys()).reverse()
    .filter(n => n !== CACHE_NAME && ownVersion(n))];
  const found = new Map();
  for (const name of names) {
    const cache = await caches.open(name);
    for (const {url} of await cache.keys()) {
      if (needed.has(url) && !found.has(url)) found.set(url, {cache,name});
    }
  }
  owners.clear();
  for (const [url,cache] of found) owners.set(url,cache);
}
function scan() {
  if (!inventory) inventory = populate().catch(error => { inventory = null; throw error; });
  return inventory;
}
async function report(state, detail) {
  const clients = await self.clients.matchAll({type:"window", includeUncontrolled:true});
  for (const p of clients) if (p.url.startsWith(scope.href)) {
    p.postMessage({type:"offline-pack", version:CACHE_NAME, state, detail,
      count:owners.size, total:needed.size});
  }
}
function quota(error) { return error.name === "QuotaExceededError"; }
async function verify(response,name) {
  const expected = self.HASHES?.["./"+decodeURIComponent(name)];
  if (!expected) return;
  const bytes = await response.clone().arrayBuffer();
  const hash = new Uint8Array(await self.crypto.subtle.digest("SHA-256",bytes));
  const hex = Array.from(hash,b=>b.toString(16).padStart(2,"0")).join("");
  if (hex !== expected) throw Object.assign(Error("Incorrect SHA-256"),{file:name,integrity:true});
}
async function save(url) {
  const name = new URL(url).pathname.slice(scope.pathname.length);
  for (let attempt=0; attempt<3; attempt++) {
    try {
      const response = await fetch(url,{cache:"reload"});
      if (response.status !== 200 || response.redirected ||
          (!name.endsWith(".html") && /text\/html/i.test(response.headers.get("content-type"))))
        throw Error("HTTP " + response.status);
      await verify(response,name);
      const cache = await activeCache();
      await cache.put(url,response);
      owners.set(url,{cache,name:CACHE_NAME});
      return;
    } catch (error) {
      if (quota(error) || error.integrity) throw error;
      if (attempt === 2 || self.navigator.onLine === false)
        throw Object.assign(Error("Cannot save " + name),{file:name});
      await new Promise(resolve => setTimeout(resolve,500*(1+attempt)));
    }
  }
}
function download(url) {
  if (owners.has(url)) return;
  if (!writes.has(url)) writes.set(url,save(url).finally(() => writes.delete(url)));
  return writes.get(url);
}

// Only discard stale entries after a complete installation and only in scope.
// Never prune another worker's staging cache during an update.
async function prune() {
  if (owners.size !== needed.size || self.registration.installing || self.registration.waiting) return;
  for (const name of await caches.keys()) {
    if (!ownVersion(name) || name === CACHE_NAME) continue;
    const cache = await caches.open(name);
    for (const key of await cache.keys()) {
      if (key.url.startsWith(scope.href) && owners.get(key.url)?.name !== name) await cache.delete(key);
    }
    if (!(await cache.keys()).length) await caches.delete(name);
  }
}
async function fill(installing) {
  inventory = null;
  await scan();
  const queue = [...needed].filter(u => !owners.has(u) && !optional.has(u));
  if (queue.length || owners.size !== needed.size) await report("loading");
  // A quota estimate is advisory. Cache.put is the authoritative capacity check.
  let workers = 3;
  try {
    const stats = await self.navigator.storage?.estimate?.();
    if (stats && stats.quota - stats.usage < 32*1024*1024) workers = 1;
  } catch {}
  let error;
  async function next() {
    while (queue.length && !error) {
      try {
        await download(queue.shift());
        await report("loading");
      } catch (e) { error ||= e; }
    }
  }
  await Promise.all(Array.from({length:workers},next));
  if (error) throw error;
  for (const url of optional) if (!owners.has(url)) {
    await download(url);
    await report("loading");
  }
  if (owners.size !== needed.size) throw Error("Incomplete game cache");
  if (!installing) await report("ready");
}
function prepare(installing=false) {
  if (pending) return pending;
  pending = fill(installing).catch(async error => {
    const partial = [...needed].some(u => !owners.has(u)) &&
      [...needed].every(u => owners.has(u) || optional.has(u));
    failure = {state:partial?"partial":"failed", detail:quota(error)?"quota":error.file};
    await report(failure.state,failure.detail);
    // Keep an installed version intact on any failed upgrade. A first
    // installation may still serve online and resume without a full reload.
    if (installing && (self.registration.active || error.integrity)) throw error;
  }).finally(() => { pending = null; });
  return pending;
}

self.addEventListener("install",event => {
  event.waitUntil(prepare(true).then(() => self.skipWaiting()));
});
self.addEventListener("activate",event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    if (failure) return report(failure.state,failure.detail);
    await prepare();
    if (!failure) await prune().catch(console.warn);
  })());
});
self.addEventListener("message",event => {
  if (event.data === "retry-offline") failure = null;
  if (event.data === "retry-offline" || event.data === "check-offline")
    event.waitUntil(failure ? report(failure.state,failure.detail) : prepare());
});

self.addEventListener("fetch",event => {
  const request = event.request;
  if (!["GET","HEAD"].includes(request.method) || request.headers.has("range")) return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;
  const key = files.get(url.pathname === scope.pathname ? scope.pathname+"index.html" : url.pathname);
  if (!key) return;
  event.respondWith((async () => {
    try {
      await scan();
      let response = await owners.get(key)?.cache.match(key,{ignoreVary:true});
      if (!response && !failure) {
        owners.delete(key);
        await download(key);
        response = await owners.get(key)?.cache.match(key,{ignoreVary:true});
      }
      if (response) return request.method === "HEAD"
        ? new Response(null,{headers:response.headers}) : response;
    } catch (error) {
      if (error.integrity) return Response.error();
      console.warn(error);
    }
    return fetch(request);
  })());
});
