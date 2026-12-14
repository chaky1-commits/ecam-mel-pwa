// 개정 때 버전을 올리면 기기의 옛 캐시가 정리됩니다.
const V = "ecam-mel-v3";
const FILES = ["./", "index.html", "ecam-mel.js", "pdf-parse.js", "mel-app.js", "mel-data.json", "pdf.min.js", "pdf.worker.min.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 캐시를 먼저 보여주고(오프라인 가능), 뒤에서 새 버전을 받아 다음 실행에 반영
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || (r.mode === "navigate" ? c.match("index.html") : Response.error());
  }));
});
