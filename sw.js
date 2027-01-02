// Offline-Cache. Strategie: erst Netz (immer neueste Version), ohne Netz aus dem Cache.
// Bei jeder Änderung an der App die Versionsnummer erhöhen.
const CACHE = "fitplan-v1.7.0";
const FILES = ["./", "index.html", "app.css", "manifest.webmanifest", "js/app.js", "js/diary.js", "js/scan.js", "js/geraet.js", "js/data-training.js", "js/data-food.js", "js/data-recipes.js", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 4000); // schlechter Empfang: nach 4 s Cache nehmen
    try {
      const res = await fetch(e.request, { cache: "no-cache", signal: ctrl.signal }); clearTimeout(t);
      if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); }
      return res;
    } catch (err) {
      clearTimeout(t);
      return (await caches.match(e.request, { ignoreSearch: true })) || (await caches.match("index.html"));
    }
  })());
});
