// Call Diary: offline support. App files are served network-first (so updates show
// up straight away) and fall back to the cached copy when there is no internet.
const C = 'call-diary-v23';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './lib/jspdf.umd.min.js', './lib/firebase.js', './firebase-config.js', './lib/inv.js', './lib/qrcode.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('call-diary-v') && k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const keep = res => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(C).then(c => c.put(req, copy)); } return res; };
  if (url.origin === location.origin) {
    if (url.pathname.endsWith('/version.txt')) return;
    // no-cache: always ask the server, so a new version shows at once (not after the 10 minute browser cache)
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(keep).catch(() =>
      caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(keep)));
  }
});
