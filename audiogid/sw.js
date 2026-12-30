/* Аудіогид (сайт): офлайн-кеш карти, звуку й фото своєї теки.
   Тільки GET свого походження; запити до Supabase та будь-яких інших доменів не кешуються й не переписуються. */
const CACHE = 'audiogid-site-v1';
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
  await self.clients.claim();
})()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  const file = u.pathname.split('/').pop() || '';
  const asset = /\.(mp3|webp|png|jpg|pmtiles|js|css|webmanifest)$/.test(file);
  const page = !file || /\.html$/.test(file);
  if (!asset && !page) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (page) {
      try {
        const r = await fetch(e.request);
        if (r.ok) cache.put(e.request, r.clone());
        return r;
      } catch (err) {
        const hit = await cache.match(e.request, { ignoreSearch: true });
        if (hit) return hit;
        throw err;
      }
    }
    const hit = await cache.match(e.request);
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok) cache.put(e.request, r.clone());
    return r;
  })());
});
