// Customer page: network first (always the latest), cached copy when there is no internet.
const C = 'call-diary-customer-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', '../lib/firebase-customer.js', '../firebase-config.js', '../icon.svg', '../icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('call-diary-customer-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const keep = res => { if (res && res.ok) { const copy = res.clone(); caches.open(C).then(c => c.put(req, copy)); } return res; };
  e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(keep).catch(() =>
    caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
