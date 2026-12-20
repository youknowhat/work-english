/* 설치한 앱용: 화면과 학습 내용은 새 것을 먼저 받고(안 되면 저장본), 음성은 한 번 받으면 폰에 남긴다. */
const SHELL = 'shell-v1', MEDIA = 'media-v1';
self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(['./', 'data/days.json', 'data/pods.json', 'data/reads.json', 'manifest.webmanifest', 'icon-192.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (/\.(mp3|png)$/.test(url.pathname)) {
    e.respondWith(caches.open(MEDIA).then(async c => { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r.status === 200) c.put(req, r.clone()); return r; }));
  } else {
    e.respondWith(fetch(req).then(r => { if (r.status === 200) { const copy = r.clone(); caches.open(SHELL).then(c => c.put(req, copy)); } return r; }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./'))));
  }
});
