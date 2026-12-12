// Offline-støtte for «Matematikk som gir meining».
// Auk VERSION ved kvar endring, slik at telefonane hentar ny versjon.
const VERSION = "matte-v2";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

// FIX v2: Vis teikntastane (−  ,  /  ·) også på reine taloppgåver.
// Samsung sitt talltastatur manglar minusteikn, så negative svar kunne ikkje skrivast.
const FIX_FROM = 'if(c.t!=="num"||c.var||/pi/.test(c.v))';

function isHtml(req) {
  const u = new URL(req.url);
  return req.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith(".html");
}

async function patch(resp) {
  if (!resp || !resp.ok) return resp;
  const ct = resp.headers.get("content-type") || "";
  if (!ct.includes("text/html")) return resp;
  const text = (await resp.text()).split(FIX_FROM).join("");
  return new Response(text, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
    // Last opne faner på nytt éin gong, slik at rettinga gjeld med ein gong.
    const wins = await self.clients.matchAll({ type: "window" });
    wins.forEach(w => w.navigate(w.url).catch(() => {}));
  })());
});

// Nettverk først (alltid nyaste versjon), lagra kopi når det ikkje er nett.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const html = isHtml(req);
    try {
      const r = await fetch(req);
      if (r.ok) { const c = await caches.open(VERSION); c.put(req, r.clone()); }
      return html ? patch(r) : r;
    } catch (err) {
      const r = (await caches.match(req, { ignoreSearch: true })) ||
                (html ? await caches.match("./index.html") : undefined);
      if (!r) return Response.error();
      return html ? patch(r) : r;
    }
  })());
});
