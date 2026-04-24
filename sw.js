const CACHE_NAME = 'crypto-sniper-mobile-v1';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(event.request).then(cached => cached || caches.match('./index.html'))
    )
  );
});

// HUOM: Oikea taustapush tarvitsee palvelimen, joka lähettää Web Push -viestit.
// GitHub Pages voi hostata PWA:n, mutta se ei voi itse lähettää push-viestejä.
self.addEventListener('push', event => {
  let data = { title: 'Crypto Sniper', body: 'Uusi hälytys.' };
  try {
    if(event.data) data = event.data.json();
  } catch(e) {}
  event.waitUntil(
    self.registration.showNotification(data.title || 'Crypto Sniper', {
      body: data.body || 'Uusi hälytys.',
      icon: './icon.svg',
      badge: './icon.svg'
    })
  );
});
