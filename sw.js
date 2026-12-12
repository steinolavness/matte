// Offline-støtte for «Matematikk som gir meining».
// Auk VERSION ved kvar endring, slik at telefonane hentar ny versjon.
const VERSION = "matte-v7";
const FILES = ["./", "./index.html", "./figurar.js", "./pensum.js", "./oving.js", "./meir.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

// Rettingar som blir lagde inn i index.html før sida blir vist.
// Kvar retting er [frå, til]. Finst ikkje «frå»-teksten, skjer ingenting.
const FIXES = [
  // v2: Vis teikntastane (−  ,  /  ·) også på reine taloppgåver.
  // Samsung sitt talltastatur manglar minusteikn.
  ['if(c.t!=="num"||c.var||/pi/.test(c.v))', ''],

  // v3: Læringsloggen – vis kort kva kvar oppgåve handlar om i lista
  // «Ei oppgåve eg vil prøve igjen», ikkje berre oppgåvenummeret.
  [`'<option '+(L.retry===x.id?"selected":"")+'>'+x.id+'</option>'`,
   `'<option value="'+x.id+'" '+(L.retry===x.id?"selected":"")+'>'+x.id+' – '+taskLabel(x)+'</option>'`],
  ['function tLog(t,c){',
   `function plainText(h){var d=document.createElement("div");d.innerHTML=h;return d;}
function mathText(n){if(n.nodeType===3)return n.nodeValue;if(n.nodeType!==1)return "";
  var k=n.getAttribute("data-mml-node"),c=Array.prototype.filter.call(n.children,function(e){return e.tagName.toLowerCase()!=="rect";});
  if(n.hasAttribute("data-c")){var cp=parseInt(n.getAttribute("data-c"),16);
    if(cp>=0x1D434&&cp<=0x1D44D)return String.fromCharCode(65+cp-0x1D434);
    if(cp>=0x1D44E&&cp<=0x1D467)return String.fromCharCode(97+cp-0x1D44E);
    if(cp>=0x1D670&&cp<=0x1D689)return String.fromCharCode(65+cp-0x1D670);
    if(cp>=0x1D68A&&cp<=0x1D6A3)return String.fromCharCode(97+cp-0x1D68A);
    if(cp>=0x1D7F6&&cp<=0x1D7FF)return String.fromCharCode(48+cp-0x1D7F6);
    if(cp===0x210E)return "h";if(cp===0x1D70B)return "π";if(cp===0x2062)return "";
    if(cp===0xA0||cp===0x20)return " ";if(cp===0x22C5)return "·";return String.fromCodePoint(cp);}
  if(k==="mfrac"&&c.length>=2){var a=mathText(c[0]),b=mathText(c[1]);
    var w=function(s){return /^[\\w,.π]+$/.test(s)?s:"("+s+")";};return w(a)+"/"+w(b);}
  if((k==="msup"||k==="msubsup")&&c.length>=2){var e=mathText(c[c.length-1]),s=mathText(c[0]);
    return s+({"2":"²","3":"³"}[e]||"^"+e);}
  if(k==="mspace")return " ";
  var r="";for(var i=0;i<n.childNodes.length;i++)r+=mathText(n.childNodes[i]);return r;}
function taskLabel(x){var q=plainText(x.q).textContent.replace(/\\s+/g," ").trim();
  var ss=q.match(/[^.?!]+[.?!]?/g)||[q];ss=ss.map(function(z){return z.trim();}).filter(Boolean);
  var f=ss[0];if(ss.length>1&&(f.length>40||/\\d/.test(f)))f=ss[ss.length-1];
  var m="";if(x.tex){var svg=plainText(x.tex).querySelector("svg");if(svg)m=mathText(svg).replace(/\\s+/g," ").trim();}
  if(f.length>48)f=f.slice(0,46).replace(/\\s+\\S*$/,"")+" …";
  if(!m||m.length>32)return f.replace(/\\.$/,"");
  return /\\?$/.test(f)?f+" "+m:f.replace(/\\.$/,"")+": "+m;}
function tLog(t,c){`],

  // v4: Figurar i «Lær»-fana («Sjå det for deg»). Sjå figurar.js.
  // v5: «Dagens fem» og nye variantar av oppgåvene. Sjå oving.js.
  // v6: Konkret tilbakemelding, «Kan du dette alt?», prøvemodus, stjerneoppgåver,
  //     steg for steg og sikkerheitskopi. Sjå meir.js.
  // v7: Pensumval (haustsemesteret / eksamen 10. klasse), dynamiske oppgåver frå heile
  //     ungdomstrinnet, målretta eller fri «Dagens fem», streak og emneøving. Sjå pensum.js.
  ['</body>', '<script src="figurar.js"></script><script src="pensum.js"></script><script src="oving.js"></script><script src="meir.js"></script></body>'],
];

function isHtml(req) {
  const u = new URL(req.url);
  return req.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith(".html");
}

async function patch(resp) {
  if (!resp || !resp.ok) return resp;
  const ct = resp.headers.get("content-type") || "";
  if (!ct.includes("text/html")) return resp;
  let text = await resp.text();
  for (const [from, to] of FIXES) {
    if (to && text.includes(to)) continue;   // allereie retta i index.html
    text = text.split(from).join(to);
  }
  return new Response(text, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

self.addEventListener("install", e => {
  // Kvar fil for seg: manglar éi fil, blir resten likevel lagra.
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
    // Last opne faner på nytt éin gong, slik at rettingane gjeld med ein gong.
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
