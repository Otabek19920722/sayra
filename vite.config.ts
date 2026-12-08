import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

// Fayllar ro‘yxatini oladigan va oflayn ishlash uchun service worker yaratadigan kichik plagin.
const PUBLIC_FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon.svg',
];

function serviceWorker(): Plugin {
  return {
    name: 'sayra-service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const built = Object.keys(bundle).filter((f) => !f.endsWith('.map') && f !== 'sw.js');
      const files = Array.from(new Set([...PUBLIC_FILES, ...built]));
      const version = Date.now().toString(36);
      const source = `/* Sayra service worker — avtomatik yaratilgan */
const CACHE = 'sayra-${version}';
const FILES = ${JSON.stringify(files)};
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
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: '/sayra/',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [preact(), serviceWorker()],
  build: { target: 'es2020', sourcemap: false, assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  test: { environment: 'jsdom', include: ['tests/**/*.test.ts'] },
} as any);
