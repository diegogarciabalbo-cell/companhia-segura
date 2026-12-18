// Companhia Segura: recebe as notificações mesmo com o app fechado.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const titulo = d.title || 'Companhia Segura';
  e.waitUntil(self.registration.showNotification(titulo, {
    body: d.body || '',
    icon: 'icone-192.png',
    badge: 'icone-192.png',
    tag: d.tag || 'cs',
    renotify: true,
    requireInteraction: !!d.alerta,
    vibrate: d.alerta ? [300, 120, 300, 120, 300] : [200, 100, 200],
    data: { url: d.url || 'app/' }
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || 'app/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((lista) => {
    for (const c of lista) { if ('focus' in c) { c.postMessage({ cs: 'push' }); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
