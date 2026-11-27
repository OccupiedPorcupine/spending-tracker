/* Service worker. The version and file list are filled in at build time (see vite.config.ts).
 *
 *  - Only the app shell is cached (index.html, JS, CSS, fonts). /api is never cached.
 *  - Icons and the manifest are never cached here: they always go to the network, so a new icon
 *    shows up as soon as it is deployed (iOS reads them when the app is added to the Home Screen).
 *  - Pages are served from the cache first, so the installed app opens instantly and offline,
 *    even when the tailnet is unreachable and a network request would hang.
 *  - A new build installs in the background and waits. The page shows "Update ready, tap to
 *    reload"; the tap sends SKIP_WAITING, the new worker takes over and the page reloads.
 */
// v2: icons and the manifest left the cache. Any cache with another name is deleted on activate.
const CACHE = 'spend-v2-__VERSION__';
const FILES = __FILES__;
const NETWORK_ONLY = __NETWORK_ONLY__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});

self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (NETWORK_ONLY.test(url.pathname)) return; // straight to the network, never from a cache
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then((c) => c.match('/index.html')).then((hit) => hit || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
