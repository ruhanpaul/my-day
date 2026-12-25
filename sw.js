// Opens My Day instantly from the phone's cache and works without internet.
// Each open also fetches the newest version in the background; it shows the next time.
const CACHE = 'my-day-v9';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  const isApp = page && (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html'));
  if (page && !isApp) return;
  const key = isApp ? './index.html' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(key, {ignoreSearch: true});
    const fresh = fetch(e.request, {cache: 'no-cache'}).then(r => {
      const html = (r.headers.get('content-type') || '').includes('text/html');
      if (r.ok && (!isApp || html)) c.put(key, r.clone());
      return r;
    }).catch(() => hit);
    if (hit) { e.waitUntil(fresh); return hit; }
    return fresh;
  }));
});
