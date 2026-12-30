// Macht die App offline nutzbar: zuerst Netz (für Updates), sonst gespeicherte Fassung.
const CACHE = 'kamera-monitor';
const WAIT = 2500;   // WLAN ohne Internet: nicht ewig auf das Netz warten
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.png', 'jsqr.js', 'qr.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const net = fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  });
  const slow = new Promise(r => setTimeout(r, WAIT)).then(saved).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(saved));
});
