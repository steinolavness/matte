// Offline-støtte for «Matematikk som gir meining», versjon 8.
// Auk VERSION ved kvar oppdatering, slik at telefonane hentar ny versjon.
const VERSION = "matte-v8";
const FILES = ["./", "./index.html", "./app.js", "./oppgaver.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
    const wins = await self.clients.matchAll({ type: "window" });
    wins.forEach(w => w.navigate(w.url).catch(() => {}));
  })());
});

// Nettverk først (alltid nyaste versjon), lagra kopi når det ikkje er nett.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const r = await fetch(req);
      if (r.ok) { const c = await caches.open(VERSION); c.put(req, r.clone()); }
      return r;
    } catch (err) {
      const r = await caches.match(req, { ignoreSearch: true });
      if (r) return r;
      if (req.mode === "navigate") { const i = await caches.match("./index.html"); if (i) return i; }
      return Response.error();
    }
  })());
});
