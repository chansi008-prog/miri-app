// 앱 파일을 저장해 인터넷 없이도 열리게 한다. 같은 주소의 다른 앱 저장본은 건드리지 않는다.
const VERSION = 'miri-v5';
const CORE = ['./', 'index.html', 'style.css', 'data.js', 'art.js', 'scan.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const isFont = u => u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com';
const OCR = 'miri-ocr-1';   // 날짜 읽는 도구(몇 MB). 앱을 업데이트해도 다시 받지 않게 따로 둔다
const isOcr = u => u.host === 'cdn.jsdelivr.net' && u.pathname.includes('tesseract');

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION);
  await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('miri-v') && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method === 'GET' && isOcr(url)) {
    e.respondWith(caches.open(OCR).then(async c => {
      const hit = await c.match(url.href); if (hit) return hit;
      const r = await fetch(req); if (r.ok) c.put(url.href, r.clone()).catch(() => {}); return r;
    }));
    return;
  }
  if (req.method !== 'GET' || (url.origin !== location.origin && !isFont(url))) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    if (isFont(url)) {   // 글꼴: 저장본 먼저
      const hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r;
    }
    // 앱 파일: 네트워크 먼저(업데이트 바로 반영). 재난 때처럼 신호가 약하면 3초 뒤 저장본을 쓴다
    const key = req.mode === 'navigate' ? 'index.html' : req, hit = await c.match(key);
    const net = fetch(req).then(r => { if (r.ok) c.put(key, r.clone()); return r.ok ? r : hit || r; });
    if (!hit) return net;
    net.catch(() => {});
    return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(ok, 3000, hit))]);
  }));
});
