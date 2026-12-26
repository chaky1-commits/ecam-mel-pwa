// 앱 파일(코드)을 바꿔 올릴 때는 버전을 올리세요 (옛 캐시 정리)
const V = "ecam-mel-v13";
const CORE = ["./", "index.html", "ecam-mel.js", "pdf-parse.js", "xlsx-lite.js", "mel-app.js", "mel-data.json", "cdl-data.json", "nef-data.json", "work-data.json", "pdf.min.js", "pdf.worker.min.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
const PDFS = ["ops.pdf", "cdl.pdf"];  // 큰 파일은 따로 (실패해도 설치는 진행)
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(async c => {
    await c.addAll(CORE);
    await Promise.allSettled(PDFS.map(u => c.add(u)));
  }).then(() => self.skipWaiting()));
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
    const net = fetch(r).then(res => { if (res.ok && res.status === 200) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || (r.mode === "navigate" ? c.match("index.html") : Response.error());
  }));
});
