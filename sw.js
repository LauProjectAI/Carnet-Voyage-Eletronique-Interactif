const CACHE_NAME = 'carnet-girardot-v44';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './admin.html',
  './conducteur.html',
  './qrcode.html',
  './style.css',
  './storage_service.js',
  './auth_service.js',
  './admin_access.js',
  './qr_local.js',
  './app.js',
  './carnet_export.js',
  './admin.js',
  './conducteur.js',
  './data.js',
  './cruise_fleet.js',
  './gemini_service.js',
  './voyages/index_voyages.js',
  './voyages/access_registry.json',
  './manifest.json',
  './icon-girardot.svg',
  './logo-groupe-girardot.svg',
  './icon-192.png',
  './icon-512.png',
  './assets/vendor/fonts/archivo.css',
  './assets/vendor/fonts/archivo-1.woff2',
  './assets/vendor/fonts/archivo-2.woff2',
  './assets/vendor/fonts/archivo-3.woff2',
  './assets/vendor/leaflet/leaflet.css',
  './assets/vendor/leaflet/leaflet.js',
  './assets/vendor/leaflet/images/marker-icon.png',
  './assets/vendor/leaflet/images/marker-icon-2x.png',
  './assets/vendor/leaflet/images/marker-shadow.png',
  './assets/vendor/leaflet/images/layers.png',
  './assets/vendor/leaflet/images/layers-2x.png',
  './assets/vendor/fontawesome/css/all.min.css',
  './assets/vendor/fontawesome/webfonts/fa-solid-900.woff2',
  './assets/vendor/fontawesome/webfonts/fa-regular-400.woff2',
  './assets/vendor/fontawesome/webfonts/fa-brands-400.woff2',
  './assets/vendor/fontawesome/webfonts/fa-v4compatibility.woff2',
  './assets/vendor/qrcode.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.warn('Cache addAll warning:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = event.request.url;
  if (!url.startsWith('http')) return;

  // Let GitHub API, map tiles and cross-origin services fetch naturally without service worker interference
  if (url.includes('api.github.com') ||
      url.includes('tile.openstreetmap.org') ||
      url.includes('basemaps.cartocdn.com') ||
      url.includes('openstreetmap.fr')) {
    return;
  }

  // Same-origin application files: Network-First with cache fallback so updates appear immediately when online
  const isSameOrigin = new URL(url).origin === self.location.origin;
  if (isSameOrigin) {
    event.respondWith(
      fetch(event.request.url, { cache: 'no-cache' }).then((fetchRes) => {
        if (fetchRes && fetchRes.status === 200) {
          const resClone = fetchRes.clone();
          caches.open(CACHE_NAME).then((cache) => {
            try {
              cache.put(event.request, resClone);
            } catch(e) {}
          });
        }
        return fetchRes;
      }).catch(() => {
        return caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.destination === 'document' || event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
    );
    return;
  }

  // External CDN assets (fonts, Leaflet, Font Awesome): Cache-First
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).then((fetchRes) => {
        return caches.open(CACHE_NAME).then((cache) => {
          if (fetchRes && fetchRes.status === 200) {
            try {
              cache.put(event.request, fetchRes.clone());
            } catch(e) {}
          }
          return fetchRes;
        });
      });
    })
  );
});
