// Numja service worker: lets the installed app start instantly and work offline.
// Strategy: network first (so a new version of the game is picked up as soon as you are online),
// falling back to the cached copy when offline. Bump CACHE if you ever need to force-clear old files.
const CACHE = 'numja-v12';
const FILES = [
  './', './index.html', './style.css', './client.js', './art.js', './i18n.js', './levels.js', './chunks.js', './quiz.js', './parent.js',
  './kits/SafeAudioKit.js', './manifest.webmanifest',
  './assets/icon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable-512.png', './assets/apple-touch-icon.png',
  './assets/fonts/lilitaone-latin.woff2', './assets/fonts/fredoka-latin.woff2',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
