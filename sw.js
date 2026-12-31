const CACHE = 'ilquotidiano-v6';
const FILES = ['./', 'index.html', 'css/style.css', 'js/config.js', 'js/app.js', 'content/articles.json',
  'assets/logo.png', 'assets/logo-completo.png', 'assets/icons/icon-192.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))));
  self.clients.claim();
});
// Rete prima, cache come riserva: notizie sempre fresche, funziona anche offline
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Mai in cache: login, pannello admin e siti esterni
  if (e.request.method !== 'GET' || url.origin !== location.origin || /\/(admin|\.netlify)(\/|$)/.test(url.pathname)) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.status === 200) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
// Notifiche push (richiedono un servizio push esterno: vedi README)
self.addEventListener('push', e => {
  const d = e.data ? e.data.json() : { title: 'Il Quotidiano', body: 'Nuova notizia disponibile', url: './' };
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: 'assets/icons/icon-192.png', data: d.url }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data || './'));
});
