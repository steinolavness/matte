// SPDX-License-Identifier: MIT
// Innhald: sw.js (offline-støtte, cache matte-v14)
// ===== MODUL: sw.js =====
// Reglar: (1) alle filer blir mellomlagra atomisk – feil blir ikkje svelgde, då feilar installasjonen,
// (2) ny versjon tek ikkje over før sida ber om det (ingen omlasting midt i økt eller velkomst),
// (3) aktivering slettar berre eigne gamle cachar (prefiks «matte-»), (4) berre appfiler, aldri elevdata.
const VERSION = "matte-v14";
const FILES = [
  "./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "./js/main.js", "./js/config.js", "./js/kjerne.js", "./js/motor.js", "./js/lareplan.js",
  "./js/oppgaver-1.js", "./js/oppgaver-2.js", "./js/oppgaver-3.js", "./js/tekst.js", "./js/tilstand.js", "./js/ui.js"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});
self.addEventListener("message", e => { if (e.data === "aktiver") self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.indexOf("matte-") === 0 && k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url); if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const treff = await c.match(req, { ignoreSearch: true });
    if (treff) return treff; // same versjon for alle modular, ingen blanding
    try { return await fetch(req); }
    catch (err) { if (req.mode === "navigate") { const i = await c.match("./index.html"); if (i) return i; } return Response.error(); }
  })());
});
