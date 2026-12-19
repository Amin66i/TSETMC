/* myTSE Service Worker (Web Push + Minimal Lifecycle) */
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', event => {
  let payload = {
    title: 'هشدار جدید myTSE',
    body: 'رویداد جدید در بازار ثبت شد.',
    url: './',
    tag: 'mytse-alert',
  };

  if (event.data) {
    try {
      const data = event.data.json();
      if (data && typeof data === 'object') {
        payload = {
          title: String(data.title || payload.title),
          body: String(data.body || payload.body),
          url: String(data.url || payload.url),
          tag: String(data.tag || payload.tag),
        };
      }
    } catch {
      try {
        payload.body = event.data.text() || payload.body;
      } catch {}
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: './icon.JPEG',
      badge: './icon.JPEG',
      dir: 'rtl',
      lang: 'fa',
      tag: payload.tag,
      renotify: true,
      data: { url: payload.url || './' },
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const rawUrl = (event.notification.data && event.notification.data.url) || './';
  const targetUrl = new URL(rawUrl, self.registration.scope).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client && client.url.startsWith(self.registration.scope)) {
          return client.navigate(targetUrl).then(() => client.focus()).catch(() => client.focus());
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});