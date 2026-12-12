/* meir.js – «Matematikk som gir meining», versjon 6
 *
 *  1. Tilbakemelding som peikar på den konkrete feilen (window.__diagnose)
 *  2. «Kan du dette alt?» – tre oppgåver som kan merkje eit kapittel som meistra
 *  3. Prøvemodus med del 1 (utan hjelpemiddel) og del 2 (fleire steg, poeng)
 *  4. Stjerneoppgåver – éi frivillig, vanskeleg oppgåve per kapittel
 *  5. Steg for steg – kvar linje i utrekninga blir kontrollert
 *  6. Sikkerheitskopi – eksport og import av framgang
 *
 * Versjon 7: prøvemodus følgjer valt pensum (haust eller eksamen 10. klasse).
 * Bruker DATA og window.__check frå index.html og generatorane i oving.js.
 * Eigne data blir lagra lokalt i «matte.meir.v1».
 */
(function () {
  "use strict";
  if (typeof DATA === "undefined") return;
  var app = document.getElementById("app");
  if (!app) return;

  var TASK = {}, CHN = {};
  DATA.ch.forEach(function (c) { CHN[c.n] = c; c.tasks.forEach(function (t) { TASK[t.id] = t; t._ch = c.n; }); });
  function G() { return (window.__oving && window.__oving.G) || {}; }
  function MK(id) { var o = window.__oving; if (o && o.make) return o.make(id); return G()[id](); }
  function codeHtml(v) { return v && v.code ? '<pre class="code">' + esc(v.code) + "</pre>" : ""; }
  function mathHtml(v, st) { return v.m ? '<div class="mathbox mxm"' + (st ? ' style="' + st + '"' : "") + ">" + v.m + "</div>" : ""; }
  function chk(c, a) { return typeof window.__check === "function" ? window.__check(c, a) : { ok: false, msg: "" }; }

  /* ================================================================ hjelparar */
  var R = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var pick = function (a) { return a[R(0, a.length - 1)]; };
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function rnd(x) { return Math.round(x * 1e6) / 1e6; }
  function n(x) { x = rnd(x); return (x < 0 ? "−" : "") + String(Math.abs(x)).replace(".", ","); }
  function ty(x) { return String(rnd(x)).replace(".", ","); }
  function V(s) { return "<i>" + s + "</i>"; }
  var X = V("x");
  function fr(a, b) { return '<span class="ovf"><span>' + a + "</span><span>" + b + "</span></span>"; }
  function sq(s) { return s + "<sup>2</sup>"; }
  function red(p, q) { var g = gcd(p, q) || 1; if (q < 0) g = -g; return [p / g, q / g]; }
  function frv(p, q) { var r = red(p, q); return r[1] === 1 ? n(r[0]) : (r[0] < 0 ? "−" : "") + fr(Math.abs(r[0]), r[1]); }
  function fty(p, q) { var r = red(p, q); return r[1] === 1 ? String(r[0]) : r[0] + "/" + r[1]; }
  function cnum(x, extra) { var c = { t: "num", v: String(rnd(x)) }; for (var k in extra || {}) c[k] = extra[k]; return c; }
  function cfrac(p, q) { var r = red(p, q); return r[1] === 1 ? cnum(r[0]) : { t: "frac", v: r[0] + "/" + r[1] }; }
  function cchoice(opts, k) { return { t: "choice", oh: opts, k: k }; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function nnDate(s) { var p = String(s).split("-"); return p.length === 3 ? (+p[2]) + "." + (+p[1]) + "." + p[0] : s; }

  var KEY = "matte.meir.v1", MAIN = "matte.v1";
  function load() { var s; try { s = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { s = {}; } s.mastered = s.mastered || {}; s.stars = s.stars || {}; s.prover = s.prover || []; return s; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function mainState() { try { return JSON.parse(localStorage.getItem(MAIN) || "{}"); } catch (e) { return {}; } }

  /* ================================================================ uttrykkstolkar (same reglar som appen) */
  var M = {};
  M.norm = function (s) {
    s = String(s).toLowerCase();
    s = s.replace(/[−–—]/g, "-").replace(/[·×∙•⋅]/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/³/g, "^3").replace(/pi/g, "π").replace(/\s+/g, "");
    return s.replace(/(\d),(?=\d)/g, "$1.");
  };
  M.parse = function (src, vars) {
    var i = 0, s = src;
    function num() { var m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i)); if (!m) throw "num"; i += m[0].length; return { t: "n", v: parseFloat(m[0]) }; }
    function atom() {
      var c = s[i]; if (c === undefined) throw "end";
      if (c === "(" || c === "[") { i++; var e = expr(); if (s[i] === ")" || s[i] === "]") i++; else throw "paren"; return e; }
      if (/[\d.]/.test(c)) return num();
      if (c === "π") { i++; return { t: "n", v: Math.PI }; }
      if (/[a-zæøå]/.test(c)) { if (vars.indexOf(c) < 0) throw "var:" + c; i++; return { t: "v", v: c }; }
      throw "tok:" + c;
    }
    function power() { var b = atom(); if (s[i] === "^") { i++; return { t: "^", a: b, b: unary() }; } return b; }
    function unary() { if (s[i] === "-") { i++; return { t: "neg", a: unary() }; } if (s[i] === "+") { i++; return unary(); } return power(); }
    function term() {
      var a = unary();
      for (;;) {
        var c = s[i];
        if (c === "*" || c === "/" || c === ":") { i++; a = { t: c === ":" ? "/" : c, a: a, b: unary() }; }
        else if (c !== undefined && (c === "(" || c === "π" || /[\d.a-zæøå]/.test(c))) a = { t: "*", a: a, b: power() };
        else return a;
      }
    }
    function expr() { var a = term(); for (;;) { var c = s[i]; if (c === "+" || c === "-") { i++; a = { t: c, a: a, b: term() }; } else return a; } }
    var r = expr(); if (i < s.length) throw "rest"; return r;
  };
  M.ev = function (t, env) {
    switch (t.t) {
      case "n": return t.v; case "v": return env[t.v]; case "neg": return -M.ev(t.a, env);
      case "+": return M.ev(t.a, env) + M.ev(t.b, env); case "-": return M.ev(t.a, env) - M.ev(t.b, env);
      case "*": return M.ev(t.a, env) * M.ev(t.b, env); case "/": return M.ev(t.a, env) / M.ev(t.b, env);
      case "^": return Math.pow(M.ev(t.a, env), M.ev(t.b, env));
    }
  };
  M.val = function (s) { try { return M.ev(M.parse(M.norm(s), []), {}); } catch (e) { return NaN; } };
  M.close = function (a, b, tol) { if (!isFinite(a) || !isFinite(b)) return false; return Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b)); };
  function stripNum(raw) {
    var s = M.norm(raw); s = s.replace(/^[a-zæøå]\(?[a-z0-9]*\)?=/, "");
    var pct = s.indexOf("%") >= 0; s = s.replace(/%/g, "");
    s = s.replace(/(prosentpoeng|prosent|grader|km\/t|min\/km|kr|cm\^?[23]|m\^?[23]|cm|mm|km|dl|ml|min|°c|°)/g, "");
    s = s.replace(/[a-zæøå]+$/, "").replace(/=$/, "");
    return { s: s, pct: pct };
  }

  /* SVG frå MathJax til lineær tekst, t.d. «x/3+2=7» */
  function mathText(nd) {
    if (nd.nodeType === 3) return nd.nodeValue; if (nd.nodeType !== 1) return "";
    var k = nd.getAttribute("data-mml-node"), c = Array.prototype.filter.call(nd.children, function (e) { return e.tagName.toLowerCase() !== "rect"; });
    if (nd.hasAttribute("data-c")) {
      var cp = parseInt(nd.getAttribute("data-c"), 16);
      if (cp >= 0x1D434 && cp <= 0x1D44D) return String.fromCharCode(65 + cp - 0x1D434);
      if (cp >= 0x1D44E && cp <= 0x1D467) return String.fromCharCode(97 + cp - 0x1D44E);
      if (cp >= 0x1D670 && cp <= 0x1D689) return String.fromCharCode(65 + cp - 0x1D670);
      if (cp >= 0x1D68A && cp <= 0x1D6A3) return String.fromCharCode(97 + cp - 0x1D68A);
      if (cp >= 0x1D7F6 && cp <= 0x1D7FF) return String.fromCharCode(48 + cp - 0x1D7F6);
      if (cp === 0x210E) return "h"; if (cp === 0x1D70B) return "π"; if (cp === 0x2062) return "";
      if (cp === 0xA0 || cp === 0x20) return " "; if (cp === 0x22C5) return "·"; return String.fromCodePoint(cp);
    }
    if (k === "mfrac" && c.length >= 2) { var a = mathText(c[0]), b = mathText(c[1]); var w = function (s) { return /^[\w,.π]+$/.test(s) ? s : "(" + s + ")"; }; return w(a) + "/" + w(b); }
    if ((k === "msup" || k === "msubsup") && c.length >= 2) { var e = mathText(c[c.length - 1]), s0 = mathText(c[0]); return s0 + ({ "2": "²", "3": "³" }[e] || "^" + e); }
    if (k === "mspace") return " ";
    var r = ""; for (var i = 0; i < nd.childNodes.length; i++) r += mathText(nd.childNodes[i]); return r;
  }
  function htmlMath(html) { if (!html) return ""; var d = document.createElement("div"); d.innerHTML = html; var svg = d.querySelector("svg"); return svg ? mathText(svg).replace(/\s+/g, " ").trim() : d.textContent.trim(); }
  function pretty(s) { return esc(String(s).replace(/\*/g, " · ").replace(/\^2/g, "²").replace(/\^3/g, "³").replace(/-/g, "−").replace(/\+/g, " + ").replace(/=/g, " = ").replace(/\s+/g, " ")); }

  /* ================================================================ 1. DIAGNOSE AV TYPISKE FEIL */
  // Typiske feilsvar i dei originale oppgåvene: [svar, forklaring]
  var W = {
    "1.1": [["-19", "Du har lagt saman 7 og 12 og behalde minus. Start på −7 og gå 12 steg mot høgre."]],
    "1.2": [["5", "Du har rekna −4 + 9. Både −4 og «− 9» flyttar deg mot venstre."]],
    "1.3": [["1", "To minusteikn etter kvarandre gir pluss: 6 − (−5) = 6 + 5."]],
    "1.5": [["60", "Du har rekna minus før gonging. Gonging kjem først: 3 · 4 = 12."]],
    "1.6": [["6", "Her står 18 − 3 i parentes, og parentesen skal reknast først."]],
    "1.7": [["-17", "Temperaturen stig, så du skal gå mot høgre frå −6."]],
    "2.2": [["3.53", "Du har stilt 8 under 5. Skriv 0,8 som 0,80 og still komma under komma."]],
    "2.6": [["17.8", "Hundredelen er 6, som er 5 eller meir. Då skal tidelen rundast opp."]],
    "3.6": [["8", "8 er éin femdel. Du skal ha tre femdelar."], ["66.6667", "Du har delt på teljaren og gonga med nemnaren. Del 40 på 5 og gong med 3."]],
    "4.2": [["1/3", "Du har lagt saman teljarane og nemnarane kvar for seg. Delane må vere like store først: skriv 1/2 som 2/4."]],
    "4.3": [["4/3", "Du har trekt frå teljarar og nemnarar kvar for seg. Skriv 1/3 som 2/6 først."]],
    "4.5": [["3/8", "Du har gonga i staden for å dele. Snu den andre brøken og gong."]],
    "4.7": [["7/12", "7/12 er det de åt. Spørsmålet er kor mykje som er att."], ["2/7", "Du har lagt saman nemnarane. Finn felles nemnar først."]],
    "4.8": [["2/5", "Det er det same feilsvaret som i oppgåva. Delane må vere like store før du legg saman."]],
    "5.4": [["200", "200 kr er rabatten. Spørsmålet er kva vara kostar etter rabatten."], ["1000", "Rabatt skal trekkjast frå, ikkje leggjast til."]],
    "5.5": [["2.5", "Du har delt heilskapen på delen. Del 12 på 30."]],
    "5.6": [["50", "50 % er prosentvis auke. Prosentpoeng er berre differansen 18 − 12."]],
    "5.7": [["16.6667", "Du har delt på den nye prisen. Prosentvis endring skal reknast av startverdien 100."]],
    "6.1": [["10", "10 er gutane. Jentene er 3 av dei 5 delane."]],
    "6.3": [["1.3", "Ein time har 60 minutt, ikkje 100. 90 min er 1 time og 30 minutt."], ["5400", "Du har gonga med 60. Del på 60 for å gå frå minutt til timar."]],
    "6.5": [["0.2", "0,2 er kilometer per minutt. Gjer om tida til timar: 25 min = 25/60 t."], ["5", "5 er tempo i minutt per kilometer, ikkje fart i km/t."]],
    "6.7": [["360", "Du har gonga med minutt. 20 minutt er 1/3 time."]],
    "8.1": [["26", "Du har lagt til 9. For å få x åleine må du trekkje frå 9 på begge sider."]],
    "8.2": [["112", "Du har gonga med 4. Del begge sider på 4."]],
    "8.3": [["9", "Du har lagt til 3 i staden for å trekkje frå."], ["7.5", "Du gløymde å trekkje frå 3 før du delte."]],
    "8.5": [["5/3", "Du har delt på 3. For å fjerne nemnaren 3 må du gonge med 3."], ["27", "Du har lagt til 2 i staden for å trekkje frå."]],
    "8.7": [["9.5", "Du gløymde den faste prisen på 50 kr."], ["12", "Den faste prisen skal trekkjast frå, ikkje leggjast til."]],
    "9.6": [["570", "Startprisen skal berre leggjast til éin gong."]],
    "9.7": [["0.5", "Du har delt endringa i x på endringa i y. Det skal vere omvendt."]],
    "10.1": [["22", "22 cm er omkrinsen. Areal er lengd gonger breidd."]],
    "10.2": [["28", "28 er arealet. Omkrins er lengda rundt: alle fire sidene."], ["11", "Du har berre teke to av sidene. Omkrinsen er alle fire."]],
    "10.3": [["60", "Hugs å dele på 2: ein trekant er halvparten av eit rektangel."]],
    "10.5": [["14", "Du har lagt saman katetane. Bruk Pytagoras: 6² + 8² = c²."], ["100", "100 er c². Ta kvadratrota."]],
    "10.6": [["13.9284", "Du har lagt saman kvadrata. Når du skal finne ein katet, trekkjer du frå: 13² − 5²."], ["144", "144 er a². Ta kvadratrota."], ["8", "Du har trekt frå sidene direkte. Bruk kvadrata: 13² − 5²."]],
    "10.7": [["3000", "3000 er centimeter. Gjer om til meter."]],
    "11.2": [["3", "Du har teke det midtarste talet utan å sortere først."], ["5", "5 er gjennomsnittet. Medianen er det midtarste talet etter sortering."]],
    "12.3": [["60", "60 kr er auken. Spørsmålet er den nye verdien."]],
    "12.4": [["180", "180 kr er nedgangen. Spørsmålet er den nye verdien."]],
    "12.5": [["2200", "Du har lagt til 5 % av 2000 to gonger. Andre året blir rekna av 2100."]],
    "12.6": [["33.3333", "Du har delt på den nye prisen. Del på startprisen 400."]],
    "12.8": [["1", "Endringane nullar ikkje ut kvarandre. Gong faktorane: 1,20 · 0,80."]],
    "14.1": [["2", "Både lengda og breidda blir dobla, så arealet blir 2 · 2 gonger så stort."]],
    "14.2": [["3", "Alle tre lengdene blir tredobla: 3 · 3 · 3."], ["9", "9 er arealfaktoren. Volum har tre dimensjonar."]],
    "14.3": [["64", "64 cm² er éi sideflate. Ein kube har seks."], ["512", "512 er volumet. Overflata er 6 · 8²."]],
    "14.7": [["16*pi", "Du har rekna (8 − 4)². Finn arealet av kvar sirkel og trekk frå."]],
    "15.5": [["2/5", "Du har lagt saman. Sannsynet for at to ting skjer, finn du ved å gonge."]],
    "15.6": [["4/25", "Det er svaret med tilbakelegging. Etter første svarte kule er det 3 svarte att av 9."]],
    "15.8": [["4/25", "Det er svaret med tilbakelegging. Etter første blå kule er det 1 blå att av 4."]],
    "16.1": [["150", "Les tilbodet: du betaler berre for tre flasker."]],
    "16.3": [["168", "«Ta 3, betal for 2»: av seks flasker betaler du for fire."]],
    "16.4": [["74.25", "45 % er rabatten. Du skal betale resten, altså 55 %."]]
  };

  function matchW(v, w) {
    if (!w || !isFinite(v)) return null;
    for (var i = 0; i < w.length; i++) {
      var wv = typeof w[i][0] === "number" ? w[i][0] : M.val(w[i][0]);
      if (isFinite(wv) && Math.abs(v - wv) <= Math.max(0.006, 0.004 * Math.abs(wv))) return w[i][1];
    }
    return null;
  }
  function diagNum(c, ans, w, pct) {
    var p = stripNum(ans), v = M.val(p.s), e = M.val(c.v);
    if (!isFinite(v) || !isFinite(e)) return null;
    var m = matchW(v, w); if (m) return m;
    if (M.close(v, e, 1e-6)) return null;
    if (e !== 0 && M.close(v, -e, 1e-6)) return "Talet er rett, men forteiknet er feil. Sjekk minusteikna.";
    if (c.nopct && M.close(v, e * 100, 1e-6)) return "Det ser ut som du har svart i prosent. Her skal svaret vere eit desimaltal.";
    if (pct && M.close(v, e / 100, 1e-6)) return "Det ser ut som du har svart med desimaltal. Svaret skal vere i prosent: gong med 100.";
    if (e !== 0 && Math.abs(e) !== 1 && (c.t === "frac" || Math.abs(e) < 1) && M.close(v, 1 / e, 1e-6)) return "Du har snudd brøken: teljar og nemnar har bytt plass.";
    if (rnd(v) % 1 || rnd(e) % 1) for (var k = -3; k <= 3; k++) if (k && e !== 0 && M.close(v, e * Math.pow(10, k), 1e-6)) return "Sifra ser rette ut, men kommaet står feil. Gjer eit overslag.";
    if (e !== 0 && Math.abs(v - e) / Math.abs(e) < 0.02) return "Nesten! Har du runda av for tidleg? Behald fleire desimalar til siste steg.";
    return null;
  }
  function polyFit(f) {
    var xs = [0, 1, 2, 3], A = xs.map(function (x) { return [1, x, x * x, x * x * x, f(x)]; });
    if (A.some(function (r) { return !isFinite(r[4]); })) return null;
    for (var i = 0; i < 4; i++) {
      var p = i; for (var r = i + 1; r < 4; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      var t = A[i]; A[i] = A[p]; A[p] = t;
      for (r = 0; r < 4; r++) if (r !== i) { var q = A[r][i] / A[i][i]; for (var j = i; j < 5; j++) A[r][j] -= q * A[i][j]; }
    }
    var co = A.map(function (r, i) { var v = r[4] / r[i]; return Math.abs(v) < 1e-7 ? 0 : v; });
    var ok = [4, -1.5, 0.7].every(function (x) { var y = co[0] + co[1] * x + co[2] * x * x + co[3] * x * x * x; return M.close(y, f(x), 1e-6); });
    return ok ? co : null;
  }
  function diagExpr(c, ans, ch) {
    var vars = (c.vars || "xyab").toLowerCase().split(""), s, e;
    try { s = M.parse(M.norm(ans).replace(/^(y|k\(x\)|a|v|o)=/, ""), vars); e = M.parse(M.norm(c.v), vars); } catch (x) { return null; }
    function at(t, x, o) { var env = {}; vars.forEach(function (v, j) { env[v] = v === "x" ? x : (o || 1.3) + 0.7 * j; }); return M.ev(t, env); }
    var pts = [0.37, 1.21, 2.6, -0.8], neg = pts.every(function (x) { var a = at(s, x), b = at(e, x); return Math.abs(b) > 1e-9 && M.close(a, -b, 1e-7); });
    if (neg) return "Alle forteikna er snudde. Sjekk minusteikna, særleg framfor parentesar.";
    var multi = [0.5, 1.7].some(function (x) { return !M.close(at(e, x, 1.3), at(e, x, 2.9), 1e-9) || !M.close(at(s, x, 1.3), at(s, x, 2.9), 1e-9); });
    if (multi) return null;
    var D = polyFit(function (x) { return at(s, x) - at(e, x); }), E = polyFit(function (x) { return at(e, x); });
    if (!D || !E) return null;
    var nzI = []; D.forEach(function (v, i) { if (v) nzI.push(i); });
    if (nzI.length !== 1) return null;
    var i = nzI[0], d = D[i], ei = E[i];
    var navn = ["Tal-leddet", "x-leddet", "x²-leddet", "x³-leddet"][i];
    if (ei && M.close(d, -2 * ei, 1e-7)) return navn + " har feil forteikn. Resten stemmer.";
    if (i === 1 && ch === 13 && E[2]) return "Du manglar eller har feil midtledd. (a + b)² = a² + 2ab + b²: kvadratet har to like rektangel.";
    if (i === 0 && ch === 7) return "x-ledda stemmer, men tal-leddet gjer det ikkje. Har du gonga talet framfor parentesen med kvart ledd inni?";
    if (i === 1 && ch === 7) return "Tal-leddet stemmer, men x-leddet gjer det ikkje. Tel x-ledda på nytt.";
    return navn + " stemmer ikkje. Resten av uttrykket er rett.";
  }
  function diagnose(c, ans, w, ch, pct) {
    if (!c || ans == null) return null;
    try {
      if (c.t === "any") { for (var i = 0; i < c.a.length; i++) { var m = diagnose(c.a[i], ans, i ? null : w, ch, pct); if (m) return m; } return null; }
      if (c.t === "num" || c.t === "frac") return diagNum(c, ans, w, pct);
      if (c.t === "expr") return diagExpr(c, ans, ch);
      if (c.t === "ineq") {
        var s = M.norm(ans), mm = /^x([<>])(-?[\d.]+)$/.exec(s), me = /^x([<>])(-?[\d.]+)$/.exec(c.v);
        if (mm && me && mm[2] === me[2] && mm[1] !== me[1]) return "Talet er rett, men ulikskapsteiknet peikar feil veg.";
        return null;
      }
      if (c.t === "assign") {
        var got = {}, re = /([a-z])=(-?[\d.\/]+)/g, mt, s2 = M.norm(ans); while ((mt = re.exec(s2))) got[mt[1]] = M.val(mt[2]);
        var ks = Object.keys(c.v); if (ks.length !== 2 || ks.some(function (k) { return got[k] === undefined; })) return null;
        var a0 = M.val(c.v[ks[0]]), a1 = M.val(c.v[ks[1]]);
        if (M.close(got[ks[0]], a1) && M.close(got[ks[1]], a0)) return "Du har bytt om verdiane for " + ks[0] + " og " + ks[1] + ".";
        if (M.close(got[ks[0]], a0)) return ks[0] + " er rett, men " + ks[1] + " er feil. Set " + ks[0] + " inn i ei av likningane.";
        if (M.close(got[ks[1]], a1)) return ks[1] + " er rett, men " + ks[0] + " er feil. Set " + ks[1] + " inn i ei av likningane.";
        return null;
      }
      if (c.t === "list" && Array.isArray(ans)) {
        for (var j = 0; j < c.v.length; j++) if (!M.close(M.val(stripNum(ans[j] || "").s), M.val(c.v[j]), 1e-6)) return "Sjekk verdien for " + c.labels[j] + ".";
        return null;
      }
    } catch (e) { return null; }
    return null;
  }
  window.__diagnose = diagnose;

  /* ================================================================ CSS og overlegg */
  var CSS = [
    ".ovf{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 .15em;font-size:.9em;line-height:1.15}",
    ".ovf>span:first-child{border-bottom:1.5px solid currentColor;padding:0 .2em}",
    ".mxm{font-family:'Times New Roman',Georgia,serif;font-size:1.4rem}.mxm i,.mxa i{font-family:'Times New Roman',Georgia,serif}",
    "#mx{position:fixed;inset:0;z-index:31;background:var(--bg);overflow-y:auto;-webkit-overflow-scrolling:touch}",
    "#mx .in{max-width:760px;margin:0 auto;padding:calc(env(safe-area-inset-top) + 8px) 16px calc(40px + env(safe-area-inset-bottom))}",
    "#mx .hd{display:flex;align-items:center;gap:10px;min-height:56px;position:sticky;top:0;background:var(--bg);z-index:2}",
    "#mx .hd h1{flex:1;font-size:1.1rem;margin:0}#mx .x{width:44px;height:44px;border-radius:50%;border:0;background:var(--card);font-size:1.2rem;font-weight:800;color:var(--ink)}",
    "#mx .tm{font-variant-numeric:tabular-nums;color:var(--mut);font-weight:700}",
    "#mx .bar{height:8px;border-radius:8px;background:var(--line);overflow:hidden;margin:0 0 6px}#mx .bar i{display:block;height:100%;background:var(--pri)}",
    "#mx .res{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);gap:10px}",
    "#mx .part{border-top:1px solid var(--line);padding-top:10px;margin-top:10px}#mx .part:first-of-type{border-top:0}",
    "#mx .pt{float:right;font-size:.75rem;font-weight:800;color:var(--mut)}",
    "#mx .ln{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px dashed var(--line);font-size:1.15rem}",
    "#mx .ln .ic{flex:none;width:26px}#mx .ln .tx{flex:1;overflow-x:auto}#mx .ln .ms{display:block;font-size:.85rem;font-weight:600}",
    "#mx .ln.ok .ms{color:var(--ok)}#mx .ln.no .ms{color:var(--bad)}",
    "#mx .choice button.sel{border-color:var(--pri);background:var(--pril)}",
    "#mx pre.code{background:#10232b;color:#d7f2f3;border-radius:14px;padding:14px;overflow-x:auto;font-size:.95rem;margin:10px 0}",
    ".mxcard .btn{margin-top:8px}.mxcard p{margin:4px 0}.mxok{color:var(--ok);font-weight:800}",
    ".mxflash{border-radius:16px;padding:14px 16px;margin:10px 0;background:var(--okl);color:var(--ok);font-weight:700}"
  ].join("");
  function css() { if (document.getElementById("mx-css")) return; var s = document.createElement("style"); s.id = "mx-css"; s.textContent = CSS; document.head.appendChild(s); }

  var ov = null, ovTimer = null, lastInp = null;
  function openOv(title, extra) {
    css();
    if (!ov) {
      ov = document.createElement("div"); ov.id = "mx"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      document.body.appendChild(ov); document.body.style.overflow = "hidden";
      ov.addEventListener("focusin", function (e) { if (e.target.tagName === "INPUT") lastInp = e.target; });
      try { history.pushState(Object.assign({}, history.state || {}, { _mx: 1 }), ""); } catch (e) {}
    }
    ov.innerHTML = '<div class="in"><div class="hd"><h1>' + title + "</h1>" + (extra || "") + '<button type="button" class="x" data-mx="close" aria-label="Lukk">✕</button></div><div id="mxb"></div></div>';
    ov.querySelector("[data-mx=close]").addEventListener("click", function () { closeOv(false); });
    return ov.querySelector("#mxb");
  }
  function closeOv(fromPop) {
    if (!ov) return; clearInterval(ovTimer); ovTimer = null;
    ov.remove(); ov = null; document.body.style.overflow = "";
    if (!fromPop) history.back();
    setTimeout(run, 0);
  }
  window.addEventListener("popstate", function () { if (ov) closeOv(true); });
  function top0() { if (ov) ov.scrollTop = 0; }

  /* felles svarfelt */
  function keys(c) {
    var pk = window.__pensum && window.__pensum.keys ? window.__pensum.keys(c) : null; if (pk) return pk;
    if (c.t === "expr") return c.vars === "R" ? ["R", "π", "²", "/", "(", ")", "·", "−", "+"] : ["x", "a", "b", "²", "³", "(", ")", "/", "·", "−", "+"];
    if (c.t === "frac") return ["/", "−", ","];
    if (c.t === "assign") return Object.keys(c.v).concat(["=", ",", "−"]);
    if (c.t === "ineq") return ["x", "<", ">", "−"];
    if (c.t === "num" && /pi/.test(c.v)) return ["π", "·", ",", "−"];
    if (c.t === "num" && c.var) return [c.var, "=", "−", ","];
    return ["−", ",", "/"];
  }
  function kp(list) { return '<div class="keys">' + list.map(function (k) { return '<button type="button" data-k="' + esc(k) + '">' + esc(k) + "</button>"; }).join("") + "</div>"; }
  function inputHtml(c, key) {
    if (c.t === "choice") return '<div class="choice" data-q="' + key + '">' + c.oh.map(function (o, j) { return '<button type="button" data-ch="' + j + '">' + o + "</button>"; }).join("") + "</div>";
    if (c.t === "list") return c.labels.map(function (l, j) { return '<div class="row" style="margin:6px 0"><span style="width:80px;font-weight:700">' + l + '</span><input class="inp" data-q="' + key + '" data-l="' + j + '" inputmode="decimal" autocomplete="off"></div>'; }).join("") + kp(["−", ","]);
    var mode = c.t === "num" && !c.var && !/pi/.test(c.v) ? "decimal" : "text";
    return '<input class="inp" data-q="' + key + '" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="' + mode + '" placeholder="Svaret ditt">' + kp(keys(c));
  }
  function bindInputs(root) {
    root.querySelectorAll("[data-k]").forEach(function (b) {
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        var card = b.closest(".part") || b.closest(".card") || root, i = lastInp && card.contains(lastInp) ? lastInp : card.querySelector("input.inp");
        if (!i || i.disabled) return;
        var v = b.getAttribute("data-k"), p = i.selectionStart == null ? i.value.length : i.selectionStart, q = i.selectionEnd == null ? p : i.selectionEnd;
        i.value = i.value.slice(0, p) + v + i.value.slice(q); i.focus(); try { i.setSelectionRange(p + v.length, p + v.length); } catch (e) {}
      });
    });
    root.querySelectorAll(".choice[data-q] button").forEach(function (b) {
      b.addEventListener("click", function () { if (b.disabled) return; b.parentNode.querySelectorAll("button").forEach(function (x) { x.classList.toggle("sel", x === b); }); });
    });
  }
  function readAns(root, key, c) {
    if (c.t === "choice") { var s = root.querySelector('.choice[data-q="' + key + '"] button.sel'); return s ? +s.getAttribute("data-ch") : null; }
    if (c.t === "list") return Array.prototype.map.call(root.querySelectorAll('input[data-q="' + key + '"]'), function (i) { return i.value; });
    var i = root.querySelector('input[data-q="' + key + '"]'); return i ? i.value : "";
  }
  function empty(a) { return a === null || a === undefined || (Array.isArray(a) ? a.every(function (x) { return !String(x).trim(); }) : !String(a).trim()); }
  function grade(c, a) { if (empty(a)) return false; if (c.t === "choice") return a === c.k; return chk(c, a).ok; }
  function shown(c, a) { if (empty(a)) return "–"; if (c.t === "choice") return c.oh[a]; return esc(Array.isArray(a) ? a.join(", ") : a); }
  function lock(root, key) { root.querySelectorAll('[data-q="' + key + '"], [data-q="' + key + '"] button').forEach(function (x) { x.disabled = true; }); }
  function shopTable() { var sh = (CHN[16] || {}).shops || []; return '<table class="t"><tr><th>Butikk</th><th>Pris</th><th>Tilbod</th></tr>' + sh.map(function (s) { return "<tr><td><b>" + s[0] + "</b></td><td>" + s[1] + "</td><td>" + s[2] + "</td></tr>"; }).join("") + "</table>"; }

  /* ================================================================ 2. KAN DU DETTE ALT? */
  function genIds(ch) { var g = G(); return CHN[ch].tasks.map(function (t) { return t.id; }).filter(function (id) { return g[id]; }); }
  function testIds(ch) {
    var ids = genIds(ch); if (ids.length < 3) return null;
    var k = ids.length / 3, out = [];
    for (var i = 0; i < 3; i++) out.push(ids[Math.floor(i * k) + R(0, Math.max(0, Math.floor(k) - 1))]);
    return out.filter(function (v, i, a) { return a.indexOf(v) === i; }).length === 3 ? out : ids.slice(0, 1).concat(ids.slice(Math.floor(ids.length / 2), Math.floor(ids.length / 2) + 1), ids.slice(-1));
  }
  function startTest(ch) {
    var ids = testIds(ch); if (!ids) return;
    var T = { ch: ch, items: ids.map(function (id) { return { id: id, v: MK(id) }; }), i: 0 };
    drawTest(T);
  }
  function drawTest(T) {
    var b = openOv("Kan du dette alt?"), it = T.items[T.i];
    if (!it) return testResult(T, b);
    var v = it.v, h = '<div class="bar"><i style="width:' + (T.i / 3 * 100) + '%"></i></div>';
    h += '<div class="card"><span class="badge">' + (T.i + 1) + " av 3 · Kapittel " + T.ch + "</span>";
    h += '<p class="tq">' + v.q + "</p>" + (v.shops ? shopTable() : "") + codeHtml(v) + mathHtml(v) + inputHtml(v.c, "t");
    h += '<p class="small mut">Ingen hint her. Svar så godt du kan – det er heilt greitt å bomme.</p>';
    h += '<button type="button" class="btn full" id="mxnext">' + (T.i === 2 ? "Sjå resultatet" : "Neste →") + "</button></div>";
    b.innerHTML = h; bindInputs(b); top0();
    var inp = b.querySelector("input.inp"); if (inp) inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); b.querySelector("#mxnext").click(); } });
    b.querySelector("#mxnext").addEventListener("click", function () {
      var a = readAns(b, "t", v.c); if (empty(a)) { inp && inp.focus(); return; }
      it.a = a; it.ok = grade(v.c, a); T.i++; drawTest(T);
    });
  }
  function testResult(T, b) {
    var ok = T.items.filter(function (x) { return x.ok; }).length, all = ok === 3;
    var h = '<div class="card"><h2>' + (all ? "Alle tre rette! 🎉" : ok + " av 3 rette") + "</h2><p>" +
      (all ? "Du kan dette alt. Kapittelet blir merkt som meistra, og du kan gå vidare til neste. Oppgåvene kjem likevel tilbake i «Dagens fem» av og til, så kunnskapen sit." :
        "Bra at du testa! No veit du kva du bør bruke tid på. Gå gjennom kapittelet, og ta testen igjen seinare om du vil.") + "</p></div>";
    T.items.forEach(function (x) {
      var dm = x.ok ? "" : diagnose(x.v.c, x.a, x.v.w, T.ch, /%/.test(x.v.a));
      h += '<div class="card"><div class="res" style="border:0;padding:0"><span>' + (x.ok ? "✅" : "🔁") + " Som oppgåve " + x.id + '</span><span class="small mut">Ditt svar: ' + shown(x.v.c, x.a) + "</span></div>";
      h += codeHtml(x.v) + mathHtml(x.v, "font-size:1.15rem") + (dm ? '<div class="fb bad">' + dm + "</div>" : "");
      h += '<div class="fasit"><div class="big mxa">' + x.v.a + '</div><p class="small"><b>Metode:</b> ' + x.v.how + "</p></div></div>";
    });
    h += all ? '<button type="button" class="btn full" id="mxdone">Merk kapittelet som meistra</button>' : '<button type="button" class="btn full" id="mxdone">Gå til kapittelet</button>';
    b.innerHTML = h; top0();
    b.querySelector("#mxdone").addEventListener("click", function () {
      if (!all) return closeOv(false);
      var st = load(); st.mastered[T.ch] = today(); save(st);
      var m = mainState(); m.tasks = m.tasks || {};
      CHN[T.ch].tasks.forEach(function (t) { var s = m.tasks[t.id] || {}; if (s.s !== "ok" && s.s !== "self-ok") { s.s = "ok"; s.skip = true; s.t = Date.now(); m.tasks[t.id] = s; } });
      try { localStorage.setItem(MAIN, JSON.stringify(m)); sessionStorage.setItem("matte.flash", "Kapittel " + T.ch + " er merkt som meistra. Godt jobba! 🎉"); } catch (e) {}
      location.reload();
    });
  }

  /* ================================================================ 3. STJERNEOPPGÅVER */
  var STAR = {
    1: { q: "Rekn ut.", m: "(−2)<sup>3</sup> − (−3)<sup>2</sup> + 4 · (−1)<sup>5</sup>", c: cnum(-21), ty: "-21", hint: "Rekn potensane først. Kva forteikn får ein negativ base opphøgd i eit oddetal?", sol: "(−2)³ = −8, (−3)² = 9 og (−1)⁵ = −1. Då blir det −8 − 9 + 4 · (−1) = −8 − 9 − 4 = −21." },
    2: { q: "Rekn ut utan kalkulator.", m: "0,25 · 0,4 · 12,5 · 8", c: cnum(10), ty: "10", hint: "Finn par som gir enkle tal. Kva blir 12,5 · 8?", sol: "0,25 · 0,4 = 0,1 og 12,5 · 8 = 100. Då blir svaret 0,1 · 100 = 10." },
    3: { q: "Finn brøken som ligg nøyaktig midt mellom dei to brøkane. Skriv svaret i enklaste form.", m: fr(2, 5) + " og " + fr(3, 4), c: { t: "frac", v: "23/40", reduced: true }, ty: "23/40", hint: "Midt mellom to tal er gjennomsnittet. Gi brøkane felles nemnar først.", sol: "2/5 = 8/20 og 3/4 = 15/20. Summen er 23/20, og halvparten er 23/40." },
    4: { q: "Rekn ut produktet.", m: "(1 − " + fr(1, 2) + ")(1 − " + fr(1, 3) + ")(1 − " + fr(1, 4) + ") ··· (1 − " + fr(1, 10) + ")", c: cfrac(1, 10), ty: "1/10", hint: "Skriv kvar parentes som éin brøk. Kva skjer når du gongar 1/2 · 2/3 · 3/4 …?", sol: "Produktet er 1/2 · 2/3 · 3/4 · … · 9/10. Kvar teljar strykast mot nemnaren i brøken før, og att står 1/10." },
    5: { q: "Ein pris aukar med 25 %. Kor mange prosent må den nye prisen setjast ned for å kome tilbake til startprisen?", m: "+25 %  →  −? %", c: cnum(20), ty: "20", hint: "Prøv med ein startpris på 100 kr.", sol: "100 kr blir 125 kr. Prisen må ned 25 kr, og 25 av 125 er 20 %." },
    6: { q: "To syklistar startar samtidig 60 km frå kvarandre og syklar mot kvarandre. Den eine syklar i 18 km/t, den andre i 12 km/t. Kor mange minutt tek det før dei møtest?", m: "60 km,  18 km/t,  12 km/t", c: cnum(120), ty: "120", hint: "Kor mykje minkar avstanden mellom dei per time?", sol: "Avstanden minkar med 18 + 12 = 30 km per time. 60 km tek 2 timar, altså 120 minutt." },
    7: { q: "Forenkle uttrykket.", m: "3(2" + X + " − 4) − 2(3" + X + " − 7) + " + X, c: { t: "expr", v: "x+2", noParen: true, maxVar: 1 }, ty: "x+2", hint: "Pass på: −2 skal gongast med begge ledda i den andre parentesen.", sol: "6x − 12 − 6x + 14 + x = x + 2." },
    8: { q: "Summen av tre heile tal som kjem rett etter kvarandre, er 126. Kva er det største av tala?", m: V("n") + " + (" + V("n") + " + 1) + (" + V("n") + " + 2) = 126", c: cnum(43), ty: "43", hint: "Kall det minste talet n. Løys likninga.", sol: "3n + 3 = 126 gir n = 41. Tala er 41, 42 og 43." },
    9: { q: "Ei rett linje går gjennom punkta (2, 7) og (5, 1). Kvar skjer linja x-aksen? Oppgi x-verdien.", m: "(2, 7)  og  (5, 1)", c: cnum(5.5), ty: "5,5", hint: "Finn stigingstalet først. På x-aksen er y = 0.", sol: "a = (1 − 7)/(5 − 2) = −2. Frå 7 = −2 · 2 + b får du b = 11. Når 0 = −2x + 11, er x = 5,5." },
    10: { q: "I ein rettvinkla trekant er den eine kateten 7 cm lengre enn den andre. Hypotenusen er 13 cm. Finn arealet av trekanten i cm².", m: V("a") + ",  " + V("a") + " + 7,  13", c: cnum(30), ty: "30", hint: "Prøv deg fram med heile tal for den korte kateten.", sol: "Katetane 5 og 12 passar: 5² + 12² = 25 + 144 = 169 = 13². Arealet er 5 · 12 / 2 = 30 cm²." },
    11: { q: "Gjennomsnittet av fem tal er 8. Når eit sjette tal kjem til, blir gjennomsnittet 9. Kva er det sjette talet?", m: "5 tal: snitt 8   →   6 tal: snitt 9", c: cnum(14), ty: "14", hint: "Kva er summen av tala før og etter?", sol: "Summen av fem tal er 5 · 8 = 40, og summen av seks tal er 6 · 9 = 54. Det sjette talet er 54 − 40 = 14." },
    12: { q: "Du set inn 10 000 kr med 7 % rente per år. Kor mange heile år tek det før beløpet er meir enn dobla?", m: "10 000 · 1,07<sup><i>n</i></sup> > 20 000", c: cnum(11), ty: "11", hint: "Rekn 1,07 opphøgd i fleire år. Når blir faktoren større enn 2?", sol: "1,07¹⁰ ≈ 1,967 og 1,07¹¹ ≈ 2,105. Etter 11 år er beløpet over 20 000 kr." },
    13: { q: "Rekn ut utan kalkulator.", m: "101<sup>2</sup> − 99<sup>2</sup>", c: cnum(400), ty: "400", hint: "Bruk konjugatsetninga: a² − b² = (a − b)(a + b).", sol: "(101 − 99)(101 + 99) = 2 · 200 = 400." },
    14: { q: "Ein kube har volum 216 cm³. Kor stor blir overflata i cm² dersom sida blir dobla?", m: "V = 216 cm<sup>3</sup>", c: cnum(864), ty: "864", hint: "Finn først sida i den opphavlege kuben.", sol: "Sida er 6 cm fordi 6³ = 216. Den nye sida er 12 cm, og overflata er 6 · 12² = 864 cm²." },
    15: { q: "Du kastar to vanlege terningar. Kva er sannsynet for å få minst éin sekser?", m: "P(minst éin 6)", c: { t: "frac", v: "11/36" }, ty: "11/36", hint: "Det er ofte lettare å rekne ut sannsynet for at det motsette skjer.", sol: "Sannsynet for ingen seksarar er 5/6 · 5/6 = 25/36. Då er sannsynet for minst éin sekser 1 − 25/36 = 11/36." },
    16: { q: "Kva skriv programmet ut?", code: "s = 0\nfor i in range(1, 6):\n    s = s + i * i\nprint(s)", m: "range(1, 6)", c: cnum(55), ty: "55", hint: "range(1, 6) gir 1, 2, 3, 4 og 5. Skriv opp verdien av s etter kvar runde.", sol: "s blir 1, 5, 14, 30 og til slutt 55. Programmet skriv ut 55." }
  };
  window.__stars = STAR;
  function openStar(ch) {
    var S = STAR[ch]; if (!S) return; var tries = 0, done = false;
    var b = openOv("⭐ Stjerneoppgåve");
    var h = '<div class="card"><span class="badge">Kapittel ' + ch + " · frivillig utfordring</span>";
    h += '<p class="tq">' + S.q + "</p>" + (S.code ? '<pre class="code">' + esc(S.code) + "</pre>" : '<div class="mathbox mxm">' + S.m + "</div>");
    h += inputHtml(S.c, "s") + '<div id="mxh"></div><div id="mxf"></div><div id="mxs"></div>';
    h += '<div class="actions"><button type="button" class="btn ghost" id="mxhint">💡 Hint</button><button type="button" class="btn" id="mxchk">Sjekk svaret</button></div></div>';
    h += '<p class="small mut">Stjerneoppgåver er meint å vere vanskelege. Bruk god tid, teikn og prøv deg fram. Det er lov å gi opp og kome tilbake.</p>';
    b.innerHTML = h; bindInputs(b);
    b.querySelector("#mxhint").addEventListener("click", function () { b.querySelector("#mxh").innerHTML = '<div class="callout tip"><b>Hint</b>' + S.hint + "</div>"; });
    function sol() { b.querySelector("#mxs").innerHTML = '<div class="fasit"><b style="display:block">Løysing</b><p>' + S.sol + "</p></div>"; }
    b.querySelector("#mxchk").addEventListener("click", function () {
      if (done) return;
      var a = readAns(b, "s", S.c); if (empty(a)) return;
      if (grade(S.c, a)) {
        done = true; var st = load(); st.stars[ch] = today(); save(st);
        b.querySelector("#mxf").innerHTML = '<div class="fb ok">⭐ Rett! Det var ei vanskeleg oppgåve.</div>'; sol();
        lock(b, "s"); return;
      }
      tries++;
      var dm = diagnose(S.c, a, null, ch, false);
      b.querySelector("#mxf").innerHTML = '<div class="fb bad">' + (dm || "Ikkje heilt. Prøv ein annan veg inn i oppgåva.") + "</div>" +
        (tries >= 2 && !b.querySelector("#mxsol") ? '<button type="button" class="btn ghost full" id="mxsol">Vis løysinga</button>' : "");
      var sb = b.querySelector("#mxsol"); if (sb) sb.addEventListener("click", function () { sol(); sb.remove(); });
    });
  }

  /* ================================================================ 4. PRØVEMODUS */
  var D2 = [
    function () { // taxi
      var S = pick([50, 60, 70, 80, 90]), p = pick([12, 14, 15, 16, 18, 20]), d = R(4, 15), k = R(5, 20), B = S + p * k;
      return { t: "Taxi", ctx: "Ein taxi kostar " + S + " kr i startpris og " + p + " kr per kilometer.", parts: [
        { q: "Skriv ein funksjon for prisen y når du køyrer x kilometer.", c: { t: "expr", v: p + "x+" + S }, ty: p + "x+" + S, a: V("y") + " = " + p + X + " + " + S, how: "Startprisen " + S + " er fast, og " + p + " kr kjem til for kvar kilometer.", p: 1 },
        { q: "Kva kostar ein tur på " + d + " km?", c: cnum(S + p * d), ty: String(S + p * d), a: (S + p * d) + " kr", how: S + " + " + p + " · " + d + " = " + (S + p * d) + ".", p: 1 },
        { q: "Ein tur kosta " + B + " kr. Kor mange kilometer var turen?", c: cnum(k), ty: String(k), a: k + " km", how: "Løys " + S + " + " + p + "x = " + B + ": " + p + "x = " + (B - S) + ", x = " + k + ".", p: 2 }] };
    },
    function () { // abonnement
      var x0, F1, F2, p1, p2; do { p1 = R(4, 9); p2 = R(1, p1 - 1); x0 = R(5, 20); F1 = 10 * R(5, 15); F2 = F1 + (p1 - p2) * x0; } while (F2 > 400);
      var g = R(2, 8), big = x0 + R(5, 15), A = F1 + p1 * big, B = F2 + p2 * big;
      return { t: "Mobilabonnement", ctx: "Abonnement A kostar " + F1 + " kr i månaden pluss " + p1 + " kr per GB. Abonnement B kostar " + F2 + " kr i månaden pluss " + p2 + " kr per GB.", parts: [
        { q: "Kva kostar abonnement A ein månad du brukar " + g + " GB?", c: cnum(F1 + p1 * g), ty: String(F1 + p1 * g), a: (F1 + p1 * g) + " kr", how: F1 + " + " + p1 + " · " + g + " = " + (F1 + p1 * g) + ".", p: 1 },
        { q: "Ved kor mange GB kostar abonnementa like mykje?", c: cnum(x0), ty: String(x0), a: x0 + " GB", how: "Løys " + F1 + " + " + p1 + "x = " + F2 + " + " + p2 + "x: " + (p1 - p2) + "x = " + (F2 - F1) + ", x = " + x0 + ".", p: 2 },
        { q: "Kva abonnement er billegast ein månad du brukar " + big + " GB?", c: cchoice(["A", "B"], A < B ? 0 : 1), ty: A < B ? 0 : 1, a: A < B ? "A" : "B", how: "A kostar " + A + " kr og B kostar " + B + " kr.", p: 1 }] };
    },
    function () { // prisendring
      var N = 100 * R(2, 12), p = pick([10, 20, 25]), q = pick([10, 20, 25, 30]), a1 = N * (100 + p) / 100, a2 = a1 * (100 - q) / 100, f = (100 + p) * (100 - q) / 10000;
      return { t: "Prisendring", ctx: "Ei jakke kostar " + N + " kr. Prisen blir først auka med " + p + " %. Seinare blir den nye prisen sett ned med " + q + " %.", parts: [
        { q: "Kva kostar jakka etter auken?", c: cnum(a1), ty: ty(a1), a: n(a1) + " kr", how: N + " · " + n(1 + p / 100) + " = " + n(a1) + ".", p: 1 },
        { q: "Kva kostar jakka etter nedsetjinga?", c: cnum(a2), ty: ty(a2), a: n(a2) + " kr", how: n(a1) + " · " + n(1 - q / 100) + " = " + n(a2) + ". Nedsetjinga blir rekna av den nye prisen.", p: 1 },
        { q: "Finn den samla vekstfaktoren for dei to endringane.", c: cnum(f, { nopct: true }), ty: ty(f), a: n(f), how: n(1 + p / 100) + " · " + n(1 - q / 100) + " = " + n(f) + ".", p: 2 }] };
    },
    function () { // kube
      var s = R(2, 9), k = R(2, 4);
      return { t: "Kube", ctx: "Ein kube har sider på " + s + " cm.", parts: [
        { q: "Finn volumet i cm³.", c: cnum(s * s * s), ty: String(s * s * s), a: s * s * s + " cm³", how: s + "³ = " + s * s * s + ".", p: 1 },
        { q: "Finn overflatearealet i cm².", c: cnum(6 * s * s), ty: String(6 * s * s), a: 6 * s * s + " cm²", how: "Seks sideflater: 6 · " + s + "² = " + 6 * s * s + ".", p: 1 },
        { q: "Alle sidene blir gonga med " + k + ". Kor mange gonger større blir volumet?", c: cnum(k * k * k), ty: String(k * k * k), a: String(k * k * k), how: "Tre lengder blir skalerte: " + k + "³ = " + k * k * k + ".", p: 2 }] };
    },
    function () { // sannsyn
      var t = R(6, 10), k = R(2, t - 3);
      return { t: "Kuler i ei eske", ctx: "Ei eske inneheld " + t + " kuler. " + k + " av dei er svarte, resten er kvite.", parts: [
        { q: "Finn sannsynet for å trekkje ei svart kule.", c: cfrac(k, t), ty: fty(k, t), a: frv(k, t), how: k + " gunstige av " + t + " moglege.", p: 1 },
        { q: "Du trekkjer ei kule, legg ho tilbake og trekkjer igjen. Finn sannsynet for to svarte.", c: cfrac(k * k, t * t), ty: fty(k * k, t * t), a: frv(k * k, t * t), how: fr(k, t) + " · " + fr(k, t) + " = " + frv(k * k, t * t) + ".", p: 1 },
        { q: "No trekkjer du to kuler utan å leggje tilbake. Finn sannsynet for to svarte.", c: cfrac(k * (k - 1), t * (t - 1)), ty: fty(k * (k - 1), t * (t - 1)), a: frv(k * (k - 1), t * (t - 1)), how: fr(k, t) + " · " + fr(k - 1, t - 1) + " = " + frv(k * (k - 1), t * (t - 1)) + ". Etter første trekk er det éi svart og éi kule mindre.", p: 2 }] };
    },
    function () { // stige
      var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]]), d = tr[0], h = tr[1], L = tr[2], A = d * h / 2;
      return { t: "Stige", ctx: "Ein stige som er " + L + " m lang, står mot ein vegg. Foten av stigen står " + d + " m frå veggen. Golvet er vassrett, og veggen er loddrett.", parts: [
        { q: "Kor høgt opp på veggen når stigen?", c: cnum(h), ty: String(h), a: h + " m", how: "Pytagoras: h² = " + L + "² − " + d + "² = " + h * h + ", h = " + h + ".", p: 2 },
        { q: "Finn arealet av trekanten mellom stigen, veggen og golvet.", c: cnum(A), ty: ty(A), a: n(A) + " m²", how: d + " · " + h + " / 2 = " + n(A) + ".", p: 1 }] };
    },
    function () { // statistikk
      var a = [], i; for (i = 0; i < 5; i++) a.push(R(2, 15));
      var s = a.reduce(function (x, y) { return x + y; }, 0); a[4] += (5 - s % 5) % 5; s = a.reduce(function (x, y) { return x + y; }, 0);
      var mean = s / 5, sorted = a.slice().sort(function (x, y) { return x - y; }), M2 = mean + R(1, 3), six = 6 * M2 - s;
      return { t: "Statistikk", ctx: "Anne har fått desse poengsummane på fem små prøver: " + a.join(", ") + ".", parts: [
        { q: "Finn gjennomsnittet.", c: cnum(mean), ty: ty(mean), a: n(mean), how: "Summen er " + s + ". " + s + " : 5 = " + n(mean) + ".", p: 1 },
        { q: "Finn medianen.", c: cnum(sorted[2]), ty: String(sorted[2]), a: String(sorted[2]), how: "Sortert: " + sorted.join(", ") + ". Midten er " + sorted[2] + ".", p: 1 },
        { q: "Kor mange poeng må ho få på ei sjette prøve for at gjennomsnittet skal bli " + n(M2) + "?", c: cnum(six), ty: ty(six), a: n(six), how: "Summen av seks prøver må vere 6 · " + n(M2) + " = " + n(6 * M2) + ". " + n(6 * M2) + " − " + s + " = " + n(six) + ".", p: 2 }] };
    },
    function () { // algebra
      var a = R(2, 6), x = R(2, 5);
      return { t: "Algebra", ctx: "Gitt uttrykket " + sq("(" + X + " + " + a + ")") + " − " + sq("(" + X + " − " + a + ")") + ".", parts: [
        { q: "Forenkle uttrykket.", c: { t: "expr", v: 4 * a + "x", noParen: true, forbid: "\\^" }, ty: 4 * a + "x", a: 4 * a + X, how: "x² + " + 2 * a + "x + " + a * a + " − (x² − " + 2 * a + "x + " + a * a + ") = " + 4 * a + "x.", p: 2 },
        { q: "Finn verdien av uttrykket når x = " + x + ".", c: cnum(4 * a * x), ty: String(4 * a * x), a: String(4 * a * x), how: 4 * a + " · " + x + " = " + 4 * a * x + ". Kontroll: " + sq("(" + (x + a) + ")") + " − " + sq("(" + (x - a) + ")") + ".", p: 1 }] };
    },
    function () { // likningssett
      var a = R(2, 4), c = R(2, 4), d = R(1, c - 1), b = 10 * R(5, 15), v = 10 * R(8, 20), S1 = a * b + c * v, S2 = a * b + d * v;
      return { t: "Billettar", ctx: a + " barnebillettar og " + c + " vaksenbillettar kostar " + S1 + " kr. " + a + " barnebillettar og " + d + " vaksen" + (d === 1 ? "billett" : "billettar") + " kostar " + S2 + " kr.", parts: [
        { q: "Finn prisen på ein barnebillett (b) og ein vaksenbillett (v). Skriv til dømes b = …, v = …", c: { t: "assign", v: { b: String(b), v: String(v) } }, ty: "b=" + b + ", v=" + v, a: V("b") + " = " + b + ",  " + V("v") + " = " + v, how: "Trekk likningane frå kvarandre: " + (c - d) + "v = " + (S1 - S2) + ", v = " + v + ". Set inn att for å finne b.", p: 3 }] };
    },
    function () { // tilbod
      var P = function (k) { return [k >= 5 ? (Math.floor(k / 5) * 3 + k % 5) * 30 : k * 30, k * 25, (Math.floor(k / 3) * 2 + k % 3) * 28, k >= 5 ? rnd(k * 33 * 0.55) : k * 33]; };
      var k = R(5, 6), p = P(k), m = Math.min.apply(null, p);
      return { t: "Tilbod", shops: true, ctx: "Fire butikkar sel same flaske med ulike tilbod (sjå tabellen).", parts: [
        { q: "Kva kostar " + k + " flasker i butikk A?", c: cnum(p[0]), ty: String(p[0]), a: p[0] + " kr", how: "Kjøp 5, betal for 3: du betaler for " + (p[0] / 30) + " flasker.", p: 1 },
        { q: "Kva kostar " + k + " flasker i butikk D?", c: cnum(p[3]), ty: ty(p[3]), a: n(p[3]) + " kr", how: "55 % av " + k + " · 33 = " + n(p[3]) + ".", p: 1 },
        { q: "Kva butikk er billegast for " + k + " flasker?", c: cchoice(["A", "B", "C", "D"], p.indexOf(m)), ty: p.indexOf(m), a: "ABCD"[p.indexOf(m)], how: "A: " + n(p[0]) + ", B: " + n(p[1]) + ", C: " + n(p[2]) + ", D: " + n(p[3]) + " kr.", p: 2 }] };
    }
  ];
  window.__d2 = D2;
  function touchedChapters() {
    var m = mainState(), T = m.tasks || {}, set = {};
    Object.keys(T).forEach(function (id) { if (T[id] && T[id].s && TASK[id]) set[TASK[id]._ch] = 1; });
    return Object.keys(set).map(Number);
  }
  function makeProve() {
    var O = window.__oving, P0 = window.__pensum, eks = O && O.mode && O.mode().pensum === "eksamen" && P0;
    if (eks) {
      var ids = O.pool("eksamen").filter(function (id) { var inf = O.info(id); return !inf.kalk && !/^16\./.test(id); }), groups = O.byEmne(ids), es = shuffle(Object.keys(groups)), d1x = [];
      for (var i = 0; d1x.length < 10 && i < 40; i++) { var e = es[i % es.length], c = groups[e].filter(function (x) { return d1x.indexOf(x) < 0; }); if (c.length) d1x.push(c[R(0, c.length - 1)]); }
      var d2s = shuffle(D2.concat(P0.d2 || [])).slice(0, 4).map(function (f) { return f(); });
      return { start: Date.now(), eks: true, d1: d1x.map(function (id) { return { id: id, v: MK(id), p: 1 }; }), d2: d2s, stage: 1 };
    }
    var g = G(), all = Object.keys(g).filter(function (id) { return TASK[id] && !/^16\./.test(id); });
    var tc = touchedChapters(), prio = shuffle(all.filter(function (id) { return tc.indexOf(TASK[id]._ch) >= 0; })), rest = shuffle(all.filter(function (id) { return tc.indexOf(TASK[id]._ch) < 0; }));
    var d1 = [], per = {};
    prio.concat(rest).forEach(function (id) { var c = TASK[id]._ch; if (d1.length < 6 && !per[c]) { d1.push(id); per[c] = 1; } });
    return { start: Date.now(), d1: d1.map(function (id) { return { id: id, v: MK(id), p: 1 }; }), d2: shuffle(D2.slice()).slice(0, 3).map(function (f) { return f(); }), stage: 1 };
  }
  function fmtTime(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function drawProve(P) {
    var b = openOv(P.stage === 1 ? "Prøve – del 1" : P.stage === 2 ? "Prøve – del 2" : "Resultat", P.stage < 3 ? '<span class="tm" id="mxtm">0:00</span>' : "");
    clearInterval(ovTimer);
    if (P.stage < 3) { var tm = b.parentNode.querySelector("#mxtm"); var tick = function () { if (tm) tm.textContent = "⏱ " + fmtTime(Date.now() - P.start); }; tick(); ovTimer = setInterval(tick, 1000); }
    var h = "";
    if (P.stage === 1) {
      h += '<div class="callout warn"><b>Del 1 – utan hjelpemiddel</b>Rekn i hovudet eller på papir. Du får ikkje vite om svara er rette før du leverer. 1 poeng per oppgåve.</div>';
      P.d1.forEach(function (it, i) {
        h += '<div class="card"><span class="badge">' + (i + 1) + '</span><span class="pt">1 p</span><p class="tq">' + it.v.q + "</p>" + (it.v.shops ? shopTable() : "") + codeHtml(it.v) + mathHtml(it.v) + inputHtml(it.v.c, "a" + i) + "</div>";
      });
      h += '<button type="button" class="btn full" id="mxgo">Gå til del 2 →</button>';
    } else if (P.stage === 2) {
      h += '<div class="callout tip"><b>Del 2 – med hjelpemiddel</b>Bruk kalkulator, og skriv utrekningane på papir slik du gjer på eksamen. Oppgåvene har fleire steg. Les heile teksten før du startar.</div>';
      P.d2.forEach(function (o, i) {
        h += '<div class="card"><span class="badge">Oppgåve ' + (i + 1) + " · " + o.t + '</span><span class="pt">' + o.parts.reduce(function (s, p) { return s + p.p; }, 0) + " p</span><p>" + o.ctx + "</p>" + (o.code ? '<pre class="code">' + esc(o.code) + "</pre>" : "") + (o.shops ? shopTable() : "");
        o.parts.forEach(function (pt, j) { h += '<div class="part"><span class="pt">' + pt.p + " p</span><p class=\"tq\">" + "abcd"[j] + ") " + pt.q + "</p>" + inputHtml(pt.c, "b" + i + "_" + j) + "</div>"; });
        h += "</div>";
      });
      h += '<button type="button" class="btn full" id="mxgo">Lever prøva</button>';
    }
    b.innerHTML = h; bindInputs(b); top0();
    var go = b.querySelector("#mxgo");
    if (go) go.addEventListener("click", function () {
      if (P.stage === 1) { P.d1.forEach(function (it, i) { it.a = readAns(b, "a" + i, it.v.c); }); P.stage = 2; return drawProve(P); }
      var miss = 0; P.d2.forEach(function (o, i) { o.parts.forEach(function (pt, j) { pt.ans = readAns(b, "b" + i + "_" + j, pt.c); if (empty(pt.ans)) miss++; }); });
      if (miss && !go.dataset.arm) { go.dataset.arm = "1"; go.textContent = miss + " svar manglar – trykk igjen for å levere"; return; }
      P.stage = 3; P.end = Date.now(); proveResult(P, openOv("Resultat"));
    });
  }
  function proveResult(P, b) {
    var p1 = 0, m1 = 0, p2 = 0, m2 = 0;
    P.d1.forEach(function (it) { it.ok = grade(it.v.c, it.a); m1 += 1; if (it.ok) p1 += 1; });
    P.d2.forEach(function (o) { o.parts.forEach(function (pt) { pt.ok = grade(pt.c, pt.ans); m2 += pt.p; if (pt.ok) p2 += pt.p; }); });
    var tot = p1 + p2, max = m1 + m2, st = load();
    st.prover.push({ date: today(), d1: p1 + "/" + m1, d2: p2 + "/" + m2, p: tot, max: max, min: Math.round((P.end - P.start) / 60000) }); if (st.prover.length > 30) st.prover.shift(); save(st);
    var h = '<div class="card row">' + ring(tot / max, tot + "/" + max) + '<div class="grow"><h2>' + Math.round(tot / max * 100) + " % av poenga</h2><p class='small mut'>Del 1: " + p1 + " av " + m1 + " · Del 2: " + p2 + " av " + m2 + " · Tid: " + fmtTime(P.end - P.start) + "</p><p class='small mut'>Sjå gjennom kvar oppgåve under. Feila viser kva du bør øve meir på.</p></div></div>";
    h += "<h3 style='margin:16px 4px 4px'>Del 1</h3>";
    P.d1.forEach(function (it, i) {
      var dm = it.ok || empty(it.a) ? "" : diagnose(it.v.c, it.a, it.v.w, TASK[it.id] ? TASK[it.id]._ch : 0, /%/.test(it.v.a));
      h += '<div class="card"><div class="res" style="border:0;padding:0"><span>' + (it.ok ? "✅" : "❌") + " " + (i + 1) + ". " + it.v.q + '</span><span class="small mut">' + (it.ok ? 1 : 0) + "/1 p</span></div>";
      h += codeHtml(it.v) + mathHtml(it.v, "font-size:1.1rem") + '<p class="small">Ditt svar: <b>' + shown(it.v.c, it.a) + "</b></p>" + (dm ? '<div class="fb bad">' + dm + "</div>" : "");
      h += '<div class="fasit"><div class="big mxa">' + it.v.a + '</div><p class="small"><b>Metode:</b> ' + it.v.how + "</p></div></div>";
    });
    h += "<h3 style='margin:16px 4px 4px'>Del 2</h3>";
    P.d2.forEach(function (o, i) {
      h += '<div class="card"><span class="badge">Oppgåve ' + (i + 1) + " · " + o.t + "</span><p>" + o.ctx + "</p>";
      o.parts.forEach(function (pt, j) {
        var dm = pt.ok || empty(pt.ans) ? "" : diagnose(pt.c, pt.ans, null, 0, false);
        h += '<div class="part"><span class="pt">' + (pt.ok ? pt.p : 0) + "/" + pt.p + " p</span><p><b>" + "abcd"[j] + ")</b> " + (pt.ok ? "✅ " : "❌ ") + pt.q + '</p><p class="small">Ditt svar: <b>' + shown(pt.c, pt.ans) + "</b></p>" + (dm ? '<div class="fb bad">' + dm + "</div>" : "");
        h += '<div class="fasit"><div class="big mxa">' + pt.a + '</div><p class="small"><b>Metode:</b> ' + pt.how + "</p></div></div>";
      });
      h += "</div>";
    });
    h += '<button type="button" class="btn full" id="mxend">Ferdig</button>';
    b.innerHTML = h; top0();
    b.querySelector("#mxend").addEventListener("click", function () { closeOv(false); });
  }
  function ring(p, label) { var r = 38, c = 2 * Math.PI * r; return '<svg class="ring" viewBox="0 0 92 92" width="92" height="92"><circle cx="46" cy="46" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="9"/><circle cx="46" cy="46" r="' + r + '" fill="none" stroke="var(--pri)" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (c * p) + " " + c + '" transform="rotate(-90 46 46)"/><text x="46" y="51" text-anchor="middle" font-size="17" font-weight="800" fill="currentColor">' + label + "</text></svg>"; }

  /* ================================================================ 5. STEG FOR STEG */
  function stepSpec(t) {
    if (!t || !t.c) return null;
    var c = t.c, eq = c.t === "num" && c.var === "x", ex = c.t === "expr";
    if (!eq && !ex) return null;
    var o = htmlMath(t.tex); if (!o || /[,?]/.test(o)) return null;
    var vars = eq ? ["x"] : (c.vars || "xyab").toLowerCase().split("");
    try {
      if (eq) { var p = M.norm(o).split("="); if (p.length !== 2) return null; return { eq: true, orig: o, L: M.parse(p[0], vars), R: M.parse(p[1], vars), vars: vars }; }
      if (/=/.test(o)) return null;
      return { eq: false, orig: o, E: M.parse(M.norm(o), vars), src: M.norm(o), vars: vars };
    } catch (e) { return null; }
  }
  var SX = [0.31, 1.7, 2.9, -1.3, 4.4, 0.83];
  function envX(vars, x, j) { var e = {}; vars.forEach(function (v, k) { e[v] = v === "x" ? x : 1.1 + 0.6 * k + 0.37 * j; }); return e; }
  function same(a, b, vars) { return SX.every(function (x, j) { var e = envX(vars, x, j), p = M.ev(a, e), q = M.ev(b, e); return (!isFinite(p) && !isFinite(q)) || M.close(p, q, 1e-7); }); }
  function eqEquiv(L1, R1, L0, R0) {
    var r = null, ok = true;
    SX.forEach(function (x) {
      var e = { x: x }, f0 = M.ev(L0, e) - M.ev(R0, e), f1 = M.ev(L1, e) - M.ev(R1, e);
      if (!isFinite(f0) || !isFinite(f1)) return;
      if (Math.abs(f0) < 1e-9) { if (Math.abs(f1) > 1e-7) ok = false; return; }
      var q = f1 / f0; if (r === null) r = q; else if (!M.close(q, r, 1e-7)) ok = false;
    });
    return ok && r !== null && Math.abs(r) > 1e-9;
  }
  function openSteps(t) {
    var sp = stepSpec(t); if (!sp) return;
    var lines = [], prev = sp.eq ? { L: sp.L, R: sp.R } : { E: sp.E, src: sp.src }, done = false, finalAns = "";
    var b = openOv("🪜 Steg for steg");
    function draw() {
      var h = '<div class="card"><span class="badge">Oppgåve ' + t.id + "</span><p class=\"small mut\">" +
        (sp.eq ? "Skriv éi ny linje om gongen. Gjer det same på begge sider av likskapsteiknet, til du har x åleine, til dømes x = 4." : "Skriv uttrykket éi linje om gongen. Kvar linje må vere lik den førre. Hald fram til uttrykket er så enkelt som oppgåva ber om.") + "</p>";
      h += '<div class="ln"><span class="ic">▶</span><span class="tx mxm" style="font-size:1.2rem">' + (t.tex || pretty(sp.orig)) + "</span></div>";
      lines.forEach(function (l) { h += '<div class="ln ' + (l.ok ? "ok" : "no") + '"><span class="ic">' + (l.ok ? "✅" : "❌") + '</span><span class="tx">' + pretty(l.s) + '<span class="ms">' + l.msg + "</span></span></div>"; });
      if (done) {
        h += '<div class="fb ok">Ferdig! Du kom fram til svaret steg for steg.</div><div class="actions"><button type="button" class="btn" id="mxuse">Bruk svaret i oppgåva</button></div>';
      } else {
        h += '<input class="inp" id="mxln" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + (sp.eq ? "Neste linje, t.d. 2x = 12" : "Neste linje") + '" style="margin-top:10px">' + kp(sp.eq ? ["x", "=", "(", ")", "/", "·", "−", "+"] : ["x", "a", "b", "²", "(", ")", "/", "·", "−", "+"]);
        h += '<div class="actions">' + (lines.length ? '<button type="button" class="btn ghost" id="mxundo">↩ Fjern siste linje</button>' : "") + '<button type="button" class="btn" id="mxchkl">Sjekk linja</button></div>';
      }
      h += "</div>"; b.innerHTML = h; bindInputs(b);
      var i = b.querySelector("#mxln"); if (i) { i.focus(); i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); check(); } }); }
      var c1 = b.querySelector("#mxchkl"); if (c1) c1.addEventListener("click", check);
      var u = b.querySelector("#mxundo"); if (u) u.addEventListener("click", function () { var l = lines.pop(); if (l && l.ok) { var lastOk = null; for (var k = lines.length - 1; k >= 0; k--) if (lines[k].ok) { lastOk = lines[k]; break; } prev = lastOk ? lastOk.state : (sp.eq ? { L: sp.L, R: sp.R } : { E: sp.E, src: sp.src }); } draw(); });
      var us = b.querySelector("#mxuse"); if (us) us.addEventListener("click", function () { var a = document.querySelector("#ans"); if (a && a.tagName === "INPUT") a.value = finalAns; closeOv(false); setTimeout(function () { var x = document.querySelector("#ans"); if (x) { x.value = finalAns; x.focus(); } }, 50); });
    }
    function check() {
      var raw = (b.querySelector("#mxln") || {}).value || ""; if (!raw.trim()) return;
      var s = M.norm(raw), line = { s: raw, ok: false, msg: "" };
      try {
        if (sp.eq) {
          var p = s.split("="); if (p.length !== 2) { line.msg = "Ei linje i ei likning må ha nøyaktig eitt likskapsteikn."; lines.push(line); return draw(); }
          var L = M.parse(p[0], sp.vars), Rr = M.parse(p[1], sp.vars);
          if (eqEquiv(L, Rr, prev.L, prev.R)) {
            line.ok = true; line.state = { L: L, R: Rr };
            var fin = /^x=(-?[\d.]+(\/\d+)?)$/.exec(s) || /^(-?[\d.]+(\/\d+)?)=x$/.exec(s);
            if (fin) { done = true; finalAns = "x = " + fin[1].replace(".", ","); line.msg = "Rett! x er åleine."; } else line.msg = "Rett steg.";
            prev = line.state;
          } else {
            var lSame = same(L, prev.L, sp.vars), rSame = same(Rr, prev.R, sp.vars);
            line.msg = (lSame && !rSame) ? "Du har endra berre høgre side. Det du gjer på den eine sida, må du gjere på den andre." :
              (!lSame && rSame) ? "Du har endra berre venstre side. Det du gjer på den eine sida, må du gjere på den andre." :
              "Denne linja har ikkje same løysing som den førre. Sjekk reknesteget, særleg forteikn.";
          }
        } else {
          var E = M.parse(s, sp.vars);
          if (same(E, prev.E, sp.vars)) {
            line.ok = true; line.state = { E: E, src: s }; prev = line.state;
            if (chk(t.c, raw).ok) { done = true; finalAns = raw; line.msg = "Rett! Uttrykket er ferdig forenkla."; }
            else line.msg = "Rett steg. Kan det forenklast meir?";
          } else line.msg = diagExpr({ v: prev.src, vars: sp.vars.join("") }, raw, t._ch) || "Denne linja er ikkje lik den førre. Sjekk eitt ledd om gongen.";
        }
      } catch (e) { line.msg = "Eg klarer ikkje å lese linja. Sjekk parentesar og teikn."; }
      lines.push(line); draw();
    }
    draw();
  }

  /* ================================================================ 6. SIKKERHEITSKOPI */
  function exportData() {
    var d = {}; try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("matte.") === 0) d[k] = localStorage.getItem(k); }); } catch (e) {}
    return JSON.stringify({ app: "matte", v: 1, dato: today(), data: d });
  }
  function download() {
    var txt = exportData(), name = "matte-framgang-" + today() + ".json", blob = new Blob([txt], { type: "application/json" });
    if (navigator.canShare && typeof File !== "undefined") {
      try { var f = new File([blob], name, { type: "application/json" }); if (navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: "Matte – framgang" }).catch(function () {}); return; } } catch (e) {}
    }
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function importFile(file, msgEl) {
    var r = new FileReader();
    r.onload = function () {
      var o; try { o = JSON.parse(r.result); } catch (e) { o = null; }
      if (!o || o.app !== "matte" || !o.data) { msgEl.innerHTML = '<div class="fb bad">Fila er ikkje ein sikkerheitskopi frå denne appen.</div>'; return; }
      msgEl.innerHTML = '<div class="fb info">Kopien er frå ' + nnDate(o.dato) + '. Han erstattar all framgang på denne eininga.</div><button type="button" class="btn full" id="mximp">Hent inn kopien</button>';
      msgEl.querySelector("#mximp").addEventListener("click", function () {
        try {
          Object.keys(localStorage).forEach(function (k) { if (k.indexOf("matte.") === 0) localStorage.removeItem(k); });
          Object.keys(o.data).forEach(function (k) { if (k.indexOf("matte.") === 0) localStorage.setItem(k, o.data[k]); });
          sessionStorage.setItem("matte.flash", "Framgangen er henta inn frå kopien.");
        } catch (e) { msgEl.innerHTML = '<div class="fb bad">Klarte ikkje å lagre. Er lagringsplassen full?</div>'; return; }
        location.reload();
      });
    };
    r.readAsText(file);
  }

  /* ================================================================ innfelling i appen */
  function chapterNo() { var s = app.querySelector(".top .sub"); var m = s && /Kapittel\s+(\d+)/.exec(s.textContent); return m ? +m[1] : 0; }
  function tab() { var on = app.querySelector(".tabs button.on"); return on ? on.getAttribute("data-tab") : ""; }
  function h1() { var h = app.querySelector(".top h1"); return h ? h.textContent.trim() : ""; }

  function inFlash() {
    var hero = app.querySelector(".hero"); if (!hero || app.querySelector(".mxflash")) return;
    var f = null; try { f = sessionStorage.getItem("matte.flash"); sessionStorage.removeItem("matte.flash"); } catch (e) {}
    if (f) { css(); hero.insertAdjacentHTML("afterend", '<div class="mxflash" role="status">' + esc(f) + "</div>"); }
  }
  function inStart() {
    var n = chapterNo(); if (!n || tab() !== "start" || app.querySelector(".mxtest")) return;
    var tc = app.querySelector("#tabc"); if (!tc || !testIds(n)) return;
    css(); var st = load(), m = st.mastered[n];
    tc.insertAdjacentHTML("afterbegin", '<div class="card mxcard mxtest"><h2>🎯 Kan du dette alt?</h2><p class="small mut">' +
      (m ? '<span class="mxok">✓ Meistra med test ' + nnDate(m) + ".</span> Du kan ta testen igjen når du vil." : "Tre oppgåver frå kapittelet. Klarer du alle, blir kapittelet merkt som meistra, og du kan gå rett vidare.") +
      '</p><button type="button" class="btn ' + (m ? "sec" : "acc") + ' full" id="mxtest">Ta testen</button></div>');
    app.querySelector("#mxtest").addEventListener("click", function () { startTest(n); });
  }
  function inLog() {
    var n = chapterNo(); if (!n || tab() !== "log" || app.querySelector(".mxstar") || !STAR[n]) return;
    var tc = app.querySelector("#tabc"); if (!tc) return;
    css(); var s = load().stars[n];
    tc.insertAdjacentHTML("afterbegin", '<div class="card mxcard mxstar"><h2>⭐ Stjerneoppgåve</h2><p class="small mut">' +
      (s ? '<span class="mxok">⭐ Løyst ' + nnDate(s) + ".</span>" : "Éi frivillig og verkeleg vanskeleg oppgåve. Ingen poeng – berre utfordringa.") +
      '</p><button type="button" class="btn ' + (s ? "sec" : "") + ' full" id="mxstar">' + (s ? "Sjå oppgåva igjen" : "Prøv stjerneoppgåva") + "</button></div>");
    app.querySelector("#mxstar").addEventListener("click", function () { openStar(n); });
  }
  function currentTask() { var b = app.querySelector("#tabc .card .badge"); var m = b && /(\d+\.\d+)/.exec(b.textContent); return m ? TASK[m[1]] : null; }
  function inTask() {
    if (tab() !== "tasks") return;
    var t = currentTask(), act = app.querySelector("#tabc .card .actions"); if (!t || !act) return;
    if (!act.querySelector("[data-mxs]") && stepSpec(t)) {
      act.insertAdjacentHTML("beforeend", '<button type="button" class="btn ghost" data-mxs="1">🪜 Steg for steg</button>');
      act.querySelector("[data-mxs]").addEventListener("click", function () { openSteps(t); });
    }
    var fb = app.querySelector("#fbk .fb.bad:not([data-dx])");
    if (fb) {
      fb.setAttribute("data-dx", "1");
      if (!/^Ikkje heilt/.test(fb.textContent)) return;
      var ans;
      if (t.c.t === "list") ans = Array.prototype.map.call(app.querySelectorAll("#ansarea [data-l]"), function (i) { return i.value; });
      else { var i = app.querySelector("#ans"); if (!i || i.tagName !== "INPUT") return; ans = i.value; }
      var msg = diagnose(t.c, ans, W[t.id], t._ch, /%/.test(htmlMath(t.ans)));
      if (msg) fb.textContent = msg;
      if (stepSpec(t)) fb.insertAdjacentHTML("beforeend", '<span class="small" style="display:block;font-weight:600;margin-top:4px">Står du fast? Prøv «🪜 Steg for steg».</span>');
    }
  }
  function inMixed() {
    var go = app.querySelector("#startMT"); if (!go || app.querySelector(".mxprove")) return;
    css(); var st = load(), last = st.prover.slice(-3).reverse();
    var h = '<div class="card mxcard mxprove"><h2>📝 Prøvemodus</h2><p class="small mut">' + (window.__oving && window.__oving.mode && window.__oving.mode().pensum === "eksamen" ? "Eksamenstrening frå heile pensumet: del 1 utan hjelpemiddel (10 oppgåver) og del 2 med kalkulator (4 samansette oppgåver med poeng). Ingen fasit før du leverer. Om lag 60–90 minutt." : "Som på ei prøve: del 1 utan hjelpemiddel og del 2 med oppgåver i fleire steg og poeng. Ingen fasit før du leverer. Om lag 30–45 minutt.") + '</p>';
    if (last.length) h += last.map(function (p) { return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span class="small">' + nnDate(p.date) + " · " + p.min + ' min</span><b>' + p.p + " / " + p.max + " p</b></div>"; }).join("");
    h += '<button type="button" class="btn full" id="mxprove">Start prøva</button></div>';
    go.closest(".card").insertAdjacentHTML("beforebegin", h);
    app.querySelector("#mxprove").addEventListener("click", function () { drawProve(makeProve()); });
  }
  function inSettings() {
    if (h1() !== "Innstillingar" || app.querySelector(".mxbak")) return;
    var rst = app.querySelector("#rst"); if (!rst) return;
    css();
    rst.closest(".card").insertAdjacentHTML("beforebegin", '<div class="card mxcard mxbak"><h2>Sikkerheitskopi</h2><p class="small mut">Lagre all framgang som ei fil, til dømes i Google Drive eller på e-post. Fila kan hentast inn att på same eller ei anna eining.</p>' +
      '<button type="button" class="btn full" id="mxexp">⬇ Lagre sikkerheitskopi</button><label class="btn ghost full" style="margin-top:8px;cursor:pointer">⬆ Hent inn frå fil<input type="file" id="mxfile" accept=".json,application/json" style="display:none"></label><div id="mxim"></div></div>');
    app.querySelector("#mxexp").addEventListener("click", download);
    app.querySelector("#mxfile").addEventListener("change", function () { if (this.files && this.files[0]) importFile(this.files[0], app.querySelector("#mxim")); });
  }
  function inChapters() {
    var items = app.querySelectorAll('.item[data-go="chapter"][data-n]'); if (!items.length) return;
    var st = load();
    items.forEach(function (it) {
      if (it.querySelector(".mxmark")) return; var n0 = +it.getAttribute("data-n"), t = it.querySelector(".t"); if (!t) return;
      var mk = (st.mastered[n0] ? " ✓" : "") + (st.stars[n0] ? " ⭐" : "");
      t.insertAdjacentHTML("beforeend", '<span class="mxmark" title="' + (st.mastered[n0] ? "Meistra med test" : "") + '">' + mk + "</span>");
    });
  }
  var busy = false;
  function run() {
    if (busy) return; busy = true;
    try { inFlash(); inStart(); inLog(); inTask(); inMixed(); inSettings(); inChapters(); } catch (e) {}
    busy = false;
  }
  new MutationObserver(run).observe(app, { childList: true, subtree: true });
  run();
})();
