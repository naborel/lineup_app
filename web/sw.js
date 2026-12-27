// Lineup's service worker (hosted build only; app.py fills in the version). It keeps a copy of the app on the
// device so it opens with no signal, and keeps the exercise photos you've seen.
//   - the app itself: served from the copy; a new version (a new sw.js) downloads every file before it takes over,
//     so a half-downloaded update never runs, and the old copy is removed after
//   - exercise photos: kept after the first look (up to 400), fetched with CORS so they're stored as real images
//   - nothing else goes through it, and it never sends anything anywhere
const VERSION = '__BUILD__';
const SHELL = 'lineup-shell-' + VERSION;
const PHOTOS = 'lineup-photos';
const PHOTO_HOST = 'https://raw.githubusercontent.com/';
const MAX_PHOTOS = 400;
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SHELL)
    .then(cache => cache.addAll(FILES.map(url => new Request(url, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('lineup-shell-') && key !== SHELL) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    // opening the app (any #page or ?query): the copy of index.html
    if (req.mode === 'navigate') { event.respondWith(fromShell('./index.html', req)); return; }
    event.respondWith(fromShell(req, req));
    return;
  }
  if (req.url.startsWith(PHOTO_HOST)) event.respondWith(photo(req));
});

async function fromShell(key, req) {
  const cache = await caches.open(SHELL);
  return (await cache.match(key, { ignoreSearch: true })) || fetch(req);
}

async function photo(req) {
  const cache = await caches.open(PHOTOS);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  try {
    const res = await fetch(req.url, { mode: 'cors', credentials: 'omit' });
    if (res.ok) { await cache.put(req.url, res.clone()); trim(cache); }
    return res;
  } catch (e) {
    return Response.error();   // offline and not seen before: the app shows its no-photo tile
  }
}

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_PHOTOS; i++) await cache.delete(keys[i]);
}
