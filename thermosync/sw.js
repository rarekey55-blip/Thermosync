const STATIC_CACHE = 'thermosync-static-v4';
const RUNTIME_CACHE = 'thermosync-runtime-v4';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json'
];

const API_HOSTS = [
  'api.open-meteo.com',
  'geocoding-api.open-meteo.com',
  'overpass-api.de'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(APP_SHELL);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Never intercept non-GET requests (e.g. Overpass POST)
  if (req.method !== 'GET') {
    return;
  }

  const url = new URL(req.url);

  // Network-first for live weather / geocoding / map tile APIs
  const isApi = API_HOSTS.some((host) => url.hostname.includes(host));
  const isTile = url.hostname.includes('tile.openstreetmap.org') || url.hostname.includes('basemaps.cartocdn.com');

  if (isApi || isTile) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(req, copy));
          }
          return networkRes;
        })
        .catch(() => {
          return caches.match(req).then((cached) => {
            if (cached) return cached;
            return new Response(
              JSON.stringify({ offline: true, error: 'Network unavailable' }),
              {
                status: 503,
                headers: { 'Content-Type': 'application/json' }
              }
            );
          });
        })
    );
    return;
  }

  // Cache-first for app shell and static CDN assets (Leaflet CSS/JS)
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(req)
        .then((networkRes) => {
          if (networkRes && (networkRes.ok || networkRes.type === 'opaque')) {
            const copy = networkRes.clone();
            const targetCache = url.origin === self.location.origin ? STATIC_CACHE : RUNTIME_CACHE;
            caches.open(targetCache).then((cache) => cache.put(req, copy));
          }
          return networkRes;
        })
        .catch(() => {
          if (req.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('', { status: 504, statusText: 'Offline' });
        });
    })
  );
});
