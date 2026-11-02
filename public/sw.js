/* OpenLingo: explicit, atomic offline download. Personal data remains in IndexedDB. */
const VERSION = 'openlingo-v1';
const META = `${VERSION}-meta`;
const MARKER = '/__openlingo_offline_active__';
const ROUTES = [
  '/',
  '/courses/czech-a1',
  '/courses/czech-a1/lessons/seznameni',
  '/vocabulary',
  '/notebook',
  '/settings',
  '/about',
];
const ASSETS = [
  '/audio/seznameni.mp3',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/maskable-512.png',
];
let downloading = null;
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});
async function activeCache() {
  const meta = await caches.open(META);
  const marker = await meta.match(MARKER);
  return marker ? marker.text() : null;
}
async function download() {
  const name = `${VERSION}-lesson-${Date.now()}`;
  const cache = await caches.open(name);
  const seen = new Set();
  async function save(url) {
    const absolute = new URL(url, self.location.origin);
    if (absolute.origin !== self.location.origin || seen.has(absolute.href)) return;
    seen.add(absolute.href);
    const response = await fetch(absolute.href, { cache: 'reload' });
    if (!response.ok || response.type === 'opaque')
      throw new Error('Не вдалося завантажити всі матеріали. Попередня офлайн-копія збережена.');
    await cache.put(absolute.href, response.clone());
    const type = response.headers.get('content-type') || '';
    if (type.includes('text/html')) {
      const html = await response.text();
      const assets = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)]
        .map((m) => m[1])
        .filter((u) => u.startsWith('/_next/static/') || u.startsWith('/icons/'));
      await Promise.all([...new Set(assets)].map(save));
    } else if (type.includes('text/css')) {
      const css = await response.text();
      await Promise.all(
        [...css.matchAll(/url\(["']?([^\s"')]+)["']?\)/g)]
          .map((m) => m[1])
          .filter((u) => !u.startsWith('data:'))
          .map((u) => save(new URL(u, absolute.href).href)),
      );
    }
  }
  try {
    // Sequential documents, parallel dependencies: keeps memory bounded on mobile.
    for (const url of [...ROUTES, ...ASSETS]) await save(url);
    const previous = await activeCache();
    const meta = await caches.open(META);
    await meta.put(MARKER, new Response(name));
    if (previous && previous !== name) await caches.delete(previous);
  } catch (error) {
    await caches.delete(name);
    throw error;
  }
}
self.addEventListener('message', (event) => {
  event.waitUntil(
    (async () => {
      try {
        if (event.data.type === 'DOWNLOAD') {
          if (!downloading)
            downloading = download().finally(() => {
              downloading = null;
            });
          await downloading;
        } else if (event.data.type === 'REMOVE') {
          if (downloading) await downloading;
          for (const key of await caches.keys())
            if (key.startsWith('openlingo-')) await caches.delete(key);
        }
        const name = await activeCache();
        event.ports[0]?.postMessage({ ok: true, saved: !!name && (await caches.has(name)) });
      } catch (error) {
        event.ports[0]?.postMessage({
          ok: false,
          message: error.message || 'Помилка збереження. Перевірте вільне місце та підключення.',
        });
      }
    })(),
  );
});
async function cachedResponse(request) {
  const name = await activeCache();
  if (!name) return null;
  const cache = await caches.open(name);
  return cache.match(request.url, { ignoreSearch: true });
}
async function ranged(request, response) {
  const range = request.headers.get('range');
  if (!range) return response;
  const buffer = await response.arrayBuffer();
  const length = buffer.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2]))
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${length}` } });
  const start = match[1] ? Number(match[1]) : Math.max(0, length - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), length - 1) : length - 1;
  if (start > end || start >= length)
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${length}` } });
  return new Response(buffer.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Length': String(end - start + 1),
      'Content-Range': `bytes ${start}-${end}/${length}`,
      'Accept-Ranges': 'bytes',
    },
  });
}
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          return await fetch(req);
        } catch {
          return (
            (await cachedResponse(req)) ||
            new Response(
              '<!doctype html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>OpenLingo — офлайн</title><body style="font:16px Arial;padding:40px;background:#fafaf8;color:#5c4c71"><h1>Цю сторінку не збережено</h1><p>Підключіться до інтернету та завантажте урок офлайн.</p><a href="/">До бібліотеки</a></body></html>',
              { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
            )
          );
        }
      })(),
    );
  } else if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/audio/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(
      (async () => {
        const cached = await cachedResponse(req);
        return cached ? ranged(req, cached) : fetch(req);
      })(),
    );
  }
});
