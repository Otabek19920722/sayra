/* Sayra service worker — avtomatik yaratilgan */
const CACHE = 'sayra-mxeumblo';
const FILES = ["./","index.html","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/apple-touch-icon.png","icons/favicon.svg","assets/index-B5R98KDQ.js","assets/index-CKJM1Fcy.css","assets/lexend-latin-400-normal-CwRJVcUA.woff2","assets/lexend-latin-500-normal-Dl-X5nog.woff2","assets/lexend-latin-600-normal-DdvlkEkX.woff2","assets/lexend-latin-700-normal-DqO8md6r.woff2","assets/lexend-latin-ext-400-normal-D38JI5AK.woff2","assets/lexend-latin-ext-500-normal-Bo17xs96.woff2","assets/lexend-latin-ext-600-normal-hDcqLAH9.woff2","assets/lexend-latin-ext-700-normal-CcWyeg4T.woff2","assets/noto-sans-greek-400-normal-DCESwnT1.woff2","assets/noto-sans-latin-400-normal-BTkUljjl.woff2","assets/noto-sans-latin-ext-400-normal-CVf-LbaS.woff2","assets/unbounded-latin-600-normal-oRSANpZr.woff2"];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new URL(f, self.registration.scope).href)))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sayra-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// Bir domendagi boshqa ilova keshni o‘chirib yuborsa ham, keyingi ochilishda o‘zini tiklaydi
async function heal() {
  try {
    const cache = await caches.open(CACHE);
    const have = new Set((await cache.keys()).map((r) => r.url));
    const missing = FILES.map((f) => new URL(f, self.registration.scope).href).filter((u) => !have.has(u));
    if (missing.length) await cache.addAll(missing);
  } catch (e) { /* internet yo‘q — keyingi safar */ }
}
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (!req.url.startsWith(self.registration.scope)) return;
  if (req.mode === 'navigate') {
    event.waitUntil(heal());
    event.respondWith(
      fetch(req).catch(() => caches.match(new URL('index.html', self.registration.scope).href, { ignoreVary: true }))
    );
    return;
  }
  event.respondWith(
    // ignoreVary: modul skriptlari "Origin" sarlavhasi bilan so‘raladi — keshdagi nusxa baribir mos kelishi kerak
    caches.match(req, { ignoreVary: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy));
      }
      return res;
    }))
  );
});
