/* يحفظ المنظومة على الجهاز لتعمل دون إنترنت. غيّر رقم الإصدار عند كل تحديث.
   لا يحذف إلا ذاكرته هو (mansoomati-)، فلا يمس منظومة مودة في مجلد manzuma. */
const CACHE = "mansoomati-v14";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.indexOf("mansoomati-") === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  { const pn = new URL(e.request.url).pathname; if (pn.indexOf("/manzuma/") !== -1 || pn.indexOf("/bayt/") !== -1) return; } /* مجلدا «منظومتي» و«بيتنا» لهما عاملهما الخاص */
  const isPage = e.request.mode === "navigate";
  if (isPage) {
    /* الصفحة: من الشبكة أولًا لتصل التحديثات، ومن الجهاز عند انقطاع الإنترنت */
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put("./index.html", c)); return r; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
