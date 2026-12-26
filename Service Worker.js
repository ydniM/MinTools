// Always loads the newest files, and keeps a copy of each one for when there's no connection.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const saved = await caches.open('mintools');
    try {
      // Asks GitHub whether the file changed, instead of reusing a copy up to 10 minutes old.
      const fresh = await fetch(request.url, { cache: 'no-cache', redirect: request.redirect });
      if (fresh.ok) {
        const copy = fresh.clone();
        event.waitUntil(saved.put(request.url, copy).catch(() => {}));
      }
      return fresh;
    } catch (error) {
      const copy = await saved.match(request.url, { ignoreSearch: true });
      if (copy) return copy;
      throw error;
    }
  })());
});
