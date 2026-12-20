/* myTSE Service Worker (Web Push + Silent/Loud Tiers + Deep Links) */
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
    silent: false,
    renotify: true,
  };

  if (event.data) {
    try {
      const data = event.data.json();
      if (data && typeof data === 'object') {
        const isSilent = Boolean(data.silent);
        payload = {
          title: String(data.title || payload.title),
          body: String(data.body || payload.body),
          url: String(data.url || payload.url),
          tag: String(data.tag || payload.tag),
          silent: isSilent,
          renotify: typeof data.renotify === 'boolean' ? data.renotify : !isSilent,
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
      silent: payload.silent,
      renotify: payload.renotify,
      data: { url: payload.url || './' },
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const rawUrl = (event.notification.data && event.notification.data.url) || './';
  const targetUrl = new URL(rawUrl, self.registration.scope);
  const symbol = targetUrl.searchParams.get('symbol') || '';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client && client.url.startsWith(self.registration.scope)) {
          if (symbol && typeof client.postMessage === 'function') {
            client.postMessage({ type: 'mytse:open-symbol', symbol, url: targetUrl.href });
            return client.focus();
          }
          if (typeof client.navigate === 'function') {
            return client.navigate(targetUrl.href).then(() => client.focus()).catch(() => client.focus());
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl.href);
      }
    })
  );
});