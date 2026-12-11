// Cache do "casco" do app para funcionar sem internet.
// Ao publicar uma nova versão, altere CACHE para forçar a atualização.
// Prefixo próprio: outros apps no mesmo domínio (ex.: TRCF Vistorias) dividem o armazenamento de cache;
// este app só cria, usa e apaga caches com este prefixo.
const PREFIX = 'vistorias-';
const CACHE = PREFIX + 'v0.9.1';
const SHELL = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'vendor/piexif.js',
  'vendor/docx.mjs', 'vendor/jszip.min.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))) /* ignora o cache HTTP do navegador */).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // APIs externas vão direto à rede
  // Navegação usa a rede e, sem internet, o index em cache.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => caches.open(CACHE).then(c => c.match('index.html'))));
    return;
  }
  // Procura só no cache deste app (não nos caches de outros apps do mesmo domínio).
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(r => r || fetch(e.request)));
});
