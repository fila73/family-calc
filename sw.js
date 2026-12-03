/**
 * Service Worker pro offline běh rodinné kalkulačky
 */

const CACHE_NAME = 'family-calc-v25';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/engine/kinship-engine.js',
  './js/engine/gedcom-parser.js',
  './js/utils/html.js',
  './js/i18n/index.js',
  './js/i18n/languages.js',
  './js/i18n/ui/index.js',
  './js/i18n/ui/cs.js',
  './js/i18n/ui/sk.js',
  './js/i18n/ui/en.js',
  './js/i18n/cs.js',
  './js/i18n/sk.js',
  './js/i18n/pl.js',
  './js/i18n/uk.js',
  './js/i18n/hr.js',
  './js/i18n/ru.js',
  './js/i18n/en.js',
  './js/i18n/de.js',
  './js/i18n/nl.js',
  './js/i18n/sv.js',
  './js/i18n/fr.js',
  './js/i18n/it.js',
  './js/i18n/es.js',
  './js/i18n/pt.js',
  './js/i18n/ro.js',
  './js/i18n/hu.js',
  './js/i18n/el.js',
  './js/i18n/tr.js',
  './js/i18n/hi.js',
  './js/i18n/ar.js',
  './js/i18n/zh.js',
  './js/i18n/ja.js',
  './js/i18n/ko.js',
  './js/i18n/vi.js',
  './js/i18n/id.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './img/qr-platba.svg',
  './img/qr-platba.png',
  './css/fonts.css',
  './fonts/inter-latin-400-normal.woff2',
  './fonts/inter-latin-500-normal.woff2',
  './fonts/inter-latin-600-normal.woff2',
  './fonts/inter-latin-ext-400-normal.woff2',
  './fonts/inter-latin-ext-500-normal.woff2',
  './fonts/inter-latin-ext-600-normal.woff2',
  './fonts/outfit-latin-400-normal.woff2',
  './fonts/outfit-latin-500-normal.woff2',
  './fonts/outfit-latin-600-normal.woff2',
  './fonts/outfit-latin-700-normal.woff2',
  './fonts/outfit-latin-ext-400-normal.woff2',
  './fonts/outfit-latin-ext-500-normal.woff2',
  './fonts/outfit-latin-ext-600-normal.woff2',
  './fonts/outfit-latin-ext-700-normal.woff2',
  './privacy.html',
  './testovani.html'
];

const CACHEABLE_ORIGINS = [self.location.origin];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) return caches.delete(k);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  // Cachujeme jen GET požadavky na vlastní soubory aplikace
  if (e.request.method !== 'GET' || !CACHEABLE_ORIGINS.includes(new URL(e.request.url).origin)) return;

  e.respondWith(
    fetch(e.request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const resClone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, resClone));
        }
        return networkRes;
      })
      .catch(() => caches.match(e.request))
  );
});
