/*
 * How much is the cart? Offline play, by hand, with no libraries.
 *
 * On install it keeps every file the site ships (the page, script, styles,
 * fonts, drawings and price lists), so once the game has loaded, any cart
 * in any country plays without a connection. The build writes the list and a
 * version below (scripts/precache.ts); a new version means a new deploy, and
 * the old files are dropped once it takes over.
 *
 * The page and the price lists come from the network first, so a deploy or a
 * price refresh shows at once, and from the stored copy when offline or when
 * the network is too slow. Everything else is served from the stored copy.
 */
const VERSION = '__VERSION__';
const FILES = [/* __FILES__ */];
const CACHE = `cart-${VERSION}`;
/** How long the page waits on the network before taking the stored copy. */
const PATIENCE = 3000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // Past the browser's HTTP cache, so a file kept for this version is this version's file.
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('cart-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', self.location).pathname)) return;
  if (request.mode === 'navigate') event.respondWith(fresh(request, './'));
  else if (/\/data\/[^/]+\.json$/.test(url.pathname)) event.respondWith(fresh(request));
  else event.respondWith(stored(request));
});

/** Network first, keeping what it gets; the stored copy if the network fails or keeps us waiting. */
async function fresh(request, key = request) {
  const cache = await caches.open(CACHE);
  const network = fetch(request).then((response) => {
    if (response.ok) void cache.put(key, response.clone());
    return response;
  });
  network.catch(() => {}); // answered from the store below; nothing left to report
  const slow = new Promise((_, reject) => setTimeout(reject, PATIENCE));
  try {
    return await Promise.race([network, slow]);
  } catch {
    return (await cache.match(key, { ignoreSearch: true })) ?? network;
  }
}

/** The stored copy, else the network (kept for next time). */
async function stored(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) void cache.put(request, response.clone());
  return response;
}
