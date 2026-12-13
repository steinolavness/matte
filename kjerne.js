// SPDX-License-Identifier: MIT
// Innhald: uttrykk, rng, retting, diagnose, hjelp, figurar, js/tasks/format.js (skuleformat), js/content/kontekstbank.js
// ===== MODUL: js/core/uttrykk.js =====
const __uttrykk = (() => {
/* Éin felles tolkar for matematiske uttrykk. Blir brukt av retting, diagnose og
 * faktorisering. Ingen eval/Function – berre ein liten rekursiv parser. */

const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

/** Normaliserer eit svar: små bokstavar, felles teikn, desimalkomma → punktum, blanda tal. */
function normaliser(s) {
  s = String(s == null ? "" : s).toLowerCase();
  s = s.replace(/[\u2212\u2013\u2014\u2012]/g, "-").replace(/[·×∙•⋅]/g, "*").replace(/÷/g, "/").replace(/\*\*/g, "^");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => "^" + (m.length > 1 ? "(" : "") + m.split("").map(c => SUP[c]).join("") + (m.length > 1 ? ")" : ""));
  s = s.replace(/\bpi\b|pi/g, "π");
  // blanda tal: «1 1/2» → «(1+1/2)», «-2 3/4» → «-(2+3/4)»
  s = s.replace(/(^|[^\d.,])(\d+)\s+(\d+)\s*\/\s*(\d+)/g, (m, p, h, t, n) => p + "(" + h + "+" + t + "/" + n + ")");
  s = s.replace(/\s+/g, "");
  s = s.replace(/(\d),(?=\d)/g, "$1.");
  return s;
}

/** Tolkar ein normalisert streng til eit tre. vars: tillatne variabelnamn (einskildbokstavar). */
function tolk(src, vars) {
  vars = vars || [];
  let i = 0; const s = src;
  function num() {
    const m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i));
    if (!m) throw new Error("tal");
    i += m[0].length; return { t: "n", v: parseFloat(m[0]) };
  }
  function atom() {
    const c = s[i]; if (c === undefined) throw new Error("slutt");
    if (c === "(" || c === "[") { i++; const e = expr(); if (s[i] === ")" || s[i] === "]") i++; else throw new Error("parentes"); return e; }
    if (/[\d.]/.test(c)) return num();
    if (c === "π") { i++; return { t: "n", v: Math.PI }; }
    if (/[a-zæøå]/.test(c)) { if (vars.indexOf(c) < 0) { const e = new Error("var:" + c); e.bokstav = c; throw e; } i++; return { t: "v", v: c }; }
    throw new Error("teikn:" + c);
  }
  function power() { const b = atom(); if (s[i] === "^") { i++; return { t: "^", a: b, b: unary() }; } return b; }
  function unary() { if (s[i] === "-") { i++; return { t: "neg", a: unary() }; } if (s[i] === "+") { i++; return unary(); } return power(); }
  function term() {
    let a = unary();
    for (;;) {
      const c = s[i];
      if (c === "*" || c === "/" || c === ":") { i++; a = { t: c === ":" ? "/" : c, a: a, b: unary() }; }
      else if (c !== undefined && (c === "(" || c === "π" || /[\d.a-zæøå]/.test(c))) a = { t: "*", a: a, b: power() };
      else return a;
    }
  }
  function expr() { let a = term(); for (;;) { const c = s[i]; if (c === "+" || c === "-") { i++; a = { t: c, a: a, b: term() }; } else return a; } }
  if (!s) throw new Error("tom");
  const r = expr(); if (i < s.length) throw new Error("rest"); return r;
}

function rekn(t, env) {
  switch (t.t) {
    case "n": return t.v;
    case "v": return env[t.v];
    case "neg": return -rekn(t.a, env);
    case "+": return rekn(t.a, env) + rekn(t.b, env);
    case "-": return rekn(t.a, env) - rekn(t.b, env);
    case "*": return rekn(t.a, env) * rekn(t.b, env);
    case "/": return rekn(t.a, env) / rekn(t.b, env);
    case "^": return Math.pow(rekn(t.a, env), rekn(t.b, env));
  }
  return NaN;
}

/** Talverdien av ein (allereie normalisert) streng utan variablar, eller NaN. */
function verdi(s) { try { return rekn(tolk(s, []), {}); } catch (e) { return NaN; } }
function nær(a, b, tol) { if (!isFinite(a) || !isFinite(b)) return false; return Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b)); }

const EININGAR = /(prosentpoeng|prosent|grader|km\/t|km\/h|m\/s|min\/km|kr\/kg|g\/cm\^3|kroner|kr|cm\^[23]|dm\^[23]|m\^[23]|mm|cm|dm|km|dl|ml|cl|min|°c|°|timar|time|t|h|sek|s|år|liter|l|kg|g|m)$/;

/** Fjernar «x =», prosentteikn og einingar frå eit talsvar. */
function reinTal(raw) {
  let s = normaliser(raw);
  s = s.replace(/^[a-zæøå](\([a-z0-9]*\))?=/, "");
  const pct = s.indexOf("%") >= 0; s = s.replace(/%/g, "");
  let prev;
  do { prev = s; s = s.replace(EININGAR, ""); } while (s !== prev && s.length);
  s = s.replace(/^(kr)/, "").replace(/[a-zæøå]+$/, "").replace(/=$/, "");
  return { s: s, pct: pct };
}

/** Polynomkoeffisientar (grad ≤ 3) for ein funksjon av x, eller null. */
function polyKoeff(f) {
  const A = [0, 1, 2, 3].map(x => [1, x, x * x, x * x * x, f(x)]);
  if (A.some(r => !isFinite(r[4]))) return null;
  for (let i = 0; i < 4; i++) {
    let p = i; for (let r = i + 1; r < 4; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    const t = A[i]; A[i] = A[p]; A[p] = t;
    for (let r = 0; r < 4; r++) if (r !== i) { const q = A[r][i] / A[i][i]; for (let j = i; j < 5; j++) A[r][j] -= q * A[i][j]; }
  }
  const co = A.map((r, i) => { const v = r[4] / r[i]; return Math.abs(v) < 1e-7 ? 0 : Math.round(v * 1e7) / 1e7; });
  const ok = [4, -1.5, 0.7].every(x => nær(co[0] + co[1] * x + co[2] * x * x + co[3] * x * x * x, f(x), 1e-6));
  return ok ? co : null;
}

return {normaliser, tolk, rekn, verdi, nær, reinTal, polyKoeff};
})();
// ===== MODUL: js/core/rng.js =====
const __rng = (() => {
/* Tilfeldige tal med frø (seed). Same frø gir alltid same talrekkje. */
function lagRng(seed) {
  let a = (seed >>> 0) || 1;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function nyttFro() { return (Math.floor(Math.random() * 4294967296) >>> 0) || 1; }
function blandMed(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

return {lagRng, nyttFro, blandMed};
})();
// ===== MODUL: js/core/retting.js =====
const __retting = (() => {
/* Retteverket. Alle svartypar går gjennom den felles tolkaren i uttrykk.js.
 * rett(retting, svar) → { ok: boolean, msg: string } */
const { normaliser, tolk, rekn, verdi, nær, reinTal, polyKoeff } = __uttrykk;

function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a; }
function isPrime(p) { if (p < 2) return false; for (let i = 2; i * i <= p; i++) if (p % i === 0) return false; return true; }
const OK = { ok: true, msg: "" }, NEI = { ok: false, msg: "" };
function tom(msg) { return { ok: false, msg: msg || "Skriv eit svar først." }; }

function num(c, ans) {
  const p = reinTal(ans); if (!p.s) return tom();
  if (c.nopct && p.pct) return { ok: false, msg: "Skriv svaret som desimaltal, ikkje i prosent." };
  if (c.nofrac && p.s.indexOf("/") >= 0) return { ok: false, msg: "Skriv svaret som desimaltal." };
  const v = verdi(p.s), e = verdi(normaliser(c.v));
  if (isNaN(v)) return { ok: false, msg: "Eg skjønar ikkje svaret. Skriv berre talet, gjerne med eining." };
  return { ok: nær(v, e, c.tol || 1e-6), msg: "" };
}
function frac(c, ans) {
  const s = reinTal(ans).s; if (!s) return tom();
  const v = verdi(s), e = verdi(c.v);
  if (isNaN(v)) return { ok: false, msg: "Skriv brøken som til dømes 3/4." };
  if (!nær(v, e, 1e-6)) return NEI;
  const m = /^(-?\d+)\/(\d+)$/.exec(s) || /^\((-?\d+)\/(\d+)\)$/.exec(s);
  const blanda = /^-?\((\d+)\+(\d+)\/(\d+)\)$/.exec(s);
  if (c.exact) { const em = c.v.split("/"); if (!m || m[1] !== em[0] || m[2] !== em[1]) return { ok: false, msg: "Verdien stemmer, men skriv brøken med nemnaren " + em[1] + "." }; }
  if (c.reduced) {
    if (blanda) return gcd(+blanda[2], +blanda[3]) === 1 ? OK : { ok: false, msg: "Verdien stemmer, men brøken kan forkortast meir." };
    if (!m) return { ok: false, msg: "Verdien stemmer! Skriv svaret som ein brøk, til dømes a/b." };
    if (gcd(+m[1], +m[2]) !== 1) return { ok: false, msg: "Verdien stemmer, men brøken kan forkortast meir." };
  }
  return OK;
}
function stripPrefix(s) { return s.replace(/^[a-zæøå](\([a-zæøå]\))?=/, ""); }
function expr(c, ans) {
  const vars = (c.vars || "xyab").toLowerCase().split("");
  const s = stripPrefix(normaliser(ans));
  if (!s) return tom("Skriv eit uttrykk først.");
  if (c.noParen && /[()]/.test(s)) return { ok: false, msg: "Skriv svaret utan parentes." };
  if (c.needParen && !/\(/.test(s)) return { ok: false, msg: "Her skal svaret skrivast som eit produkt med parentesar." };
  if (c.forbid && new RegExp(c.forbid).test(s)) return { ok: false, msg: "Forenkle meir – uttrykket kan skrivast enklare." };
  let tree;
  try { tree = tolk(s, vars); } catch (e) { return { ok: false, msg: e.bokstav ? "Bokstaven «" + e.bokstav + "» høyrer ikkje heime her." : "Eg klarer ikkje å lese uttrykket. Sjekk parentesar og teikn." }; }
  const ex = tolk(normaliser(c.v), vars);
  for (let k = 0; k < 6; k++) {
    const env = {}; vars.forEach((x, j) => { env[x] = 1.37 + 0.71 * k + 0.53 * j + 0.11 * k * j; });
    if (!nær(rekn(tree, env), rekn(ex, env), 1e-7)) return NEI;
  }
  if (c.maxVar) { const cnt = {}; (s.match(/[a-z]/g) || []).forEach(x => { cnt[x] = (cnt[x] || 0) + 1; }); for (const x in cnt) if (cnt[x] > c.maxVar) return { ok: false, msg: "Rett verdi, men samle like ledd heilt." }; }
  return OK;
}
function ineq(c, ans) {
  const s = normaliser(ans).replace(/≤/g, "<=").replace(/≥/g, ">=");
  const p = (str) => { let m = /^([a-z])(<=|>=|<|>)(.+)$/.exec(str); if (m) return { v: m[1], op: m[2], n: verdi(m[3]) }; m = /^(.+?)(<=|>=|<|>)([a-z])$/.exec(str); if (m) { const f = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" }; return { v: m[3], op: f[m[2]], n: verdi(m[1]) }; } return null; };
  const a = p(s), e = p(c.v);
  if (!a) return { ok: false, msg: /[<>]/.test(s) ? "Eg klarer ikkje å lese ulikskapen. Skriv til dømes x < 3." : "Svaret skal vere ein ulikskap, til dømes x < 3." };
  return { ok: a.v === e.v && a.op === e.op && nær(a.n, e.n, 1e-9), msg: "" };
}
function assign(c, ans) {
  const ks = Object.keys(c.v), s = normaliser(ans), got = {};
  const re = /([a-z])=(-?[\d.]+(?:\/\d+)?)/g; let mt;
  while ((mt = re.exec(s))) got[mt[1]] = verdi(mt[2]);
  if (!Object.keys(got).length && ks.length === 2) { // «(3, 4)», «(1,5; 2)» eller «3 og 4»
    let r = String(ans).replace(/[\u2212\u2013\u2014]/g, "-").replace(/\s+/g, "").replace(/og/gi, ";").replace(/^\(|\)$/g, "");
    let parts = null;
    if (r.indexOf(";") >= 0) parts = r.split(";");
    else if ((r.match(/,/g) || []).length === 1) parts = r.split(",");
    if (parts && parts.length === 2) { got[ks[0]] = verdi(normaliser(parts[0])); got[ks[1]] = verdi(normaliser(parts[1])); if (isNaN(got[ks[0]]) || isNaN(got[ks[1]])) { delete got[ks[0]]; delete got[ks[1]]; } }
  }
  if (ks.some(k => got[k] === undefined)) return { ok: false, msg: "Skriv begge svara, til dømes " + ks[0] + " = …, " + ks[1] + " = …" };
  return { ok: ks.every(k => nær(got[k], verdi(String(c.v[k])), 1e-6)), msg: "" };
}
function list(c, ans) {
  if (!Array.isArray(ans)) return tom();
  if (ans.every(a => !String(a).trim())) return tom();
  const got = ans.map(a => verdi(reinTal(a).s)), exp = c.v.map(x => verdi(String(x)));
  if (got.some(isNaN)) return { ok: false, msg: "Fyll ut alle felta med tal." };
  if (got.every((g, j) => nær(g, exp[j], 1e-6))) return OK;
  if (c.unordered) { const a = got.slice().sort((x, y) => x - y), b = exp.slice().sort((x, y) => x - y); if (a.every((g, j) => nær(g, b[j], 1e-6))) return OK; }
  return NEI;
}
function prim(c, ans) {
  const s = normaliser(ans).replace(/x/g, "*").replace(/^\d+=/, ""); if (!s) return tom();
  const parts = s.split("*"); let prod = 1, allPrime = true;
  for (const part of parts) {
    const m = /^(\d+)(?:\^\(?(\d+)\)?)?$/.exec(part); if (!m) return { ok: false, msg: "Skriv svaret som eit produkt, til dømes 2 · 2 · 3." };
    const b = +m[1], e = m[2] ? +m[2] : 1; prod *= Math.pow(b, e); if (!isPrime(b)) allPrime = false;
  }
  if (prod !== c.v) return { ok: false, msg: "Produktet blir " + prod + ", ikkje " + c.v + "." };
  if (!allPrime) return { ok: false, msg: "Produktet stemmer, men alle faktorane må vere primtal. Del vidare." };
  return OK;
}
function std(c, ans) {
  const s = normaliser(ans).replace(/x10/g, "*10"); if (!s) return tom();
  const m = /^(-?\d+(?:\.\d+)?)\*10\^\(?(-?\d+)\)?$/.exec(s);
  if (!m) {
    const v = verdi(s);
    if (isFinite(v) && Math.abs(v - c.v) <= 1e-9 * Math.max(1, Math.abs(c.v))) return { ok: false, msg: "Verdien stemmer, men skriv svaret på standardform: a · 10^n." };
    return { ok: false, msg: "Skriv svaret som a · 10^n, til dømes 3,5 · 10^4." };
  }
  const k = parseFloat(m[1]), e = +m[2], val = k * Math.pow(10, e);
  if (Math.abs(val - c.v) > 1e-9 * Math.max(Math.abs(c.v), 1e-12)) return NEI;
  if (Math.abs(k) < 1 || Math.abs(k) >= 10) return { ok: false, msg: "Verdien stemmer, men talet framfor 10-potensen må vere mellom 1 og 10." };
  return OK;
}
function pow(c, ans) {
  const s = normaliser(ans); if (!s) return tom();
  const m = /^\(?(-?\d+|[a-z])\)?\^\(?(-?\d+)\)?$/.exec(s);
  if (m && m[1] === String(c.b) && +m[2] === c.e) return OK;
  if (m && m[1] === String(c.b)) return { ok: false, msg: "Grunntalet er rett, men eksponenten stemmer ikkje." };
  if (/^-?\d+(\.\d+)?$/.test(s) && /^\d+$/.test(String(c.b)) && Math.abs(parseFloat(s) - Math.pow(+c.b, c.e)) < 1e-9) return { ok: false, msg: "Verdien stemmer, men skriv svaret som éin potens, til dømes " + c.b + "^" + c.e + "." };
  return { ok: false, msg: m ? "" : "Skriv svaret som éin potens, til dømes " + c.b + "^5." };
}
function fakt(c, ans) {
  const s = normaliser(ans); if (!s) return tom();
  let t, e;
  try { t = tolk(s, ["x"]); } catch (er) { return { ok: false, msg: "Eg klarer ikkje å lese uttrykket. Sjekk parentesar og teikn." }; }
  e = tolk(normaliser(c.v), ["x"]);
  for (let i = 0; i < 5; i++) { const x = 0.37 + i * 0.91; if (!nær(rekn(t, { x }), rekn(e, { x }), 1e-7)) return NEI; }
  const m = /\(([^()]+)\)/.exec(s);
  if (!m) return { ok: false, msg: "Verdien stemmer, men du skal faktorisere: set ein felles faktor utanfor ein parentes." };
  let inner; try { inner = tolk(m[1], ["x"]); } catch (er) { return OK; }
  const cs = polyKoeff(x => rekn(inner, { x })); if (!cs) return OK;
  let g = 0; cs.forEach(v => { if (Math.round(v) === v && v) g = gcd(g, v); });
  if (g > 1 || (cs[0] === 0 && cs.some(v => v))) return { ok: false, msg: "Rett verdi, men du kan setje endå meir utanfor parentesen." };
  return OK;
}

function rett(c, ans) {
  if (!c) return NEI;
  try {
    switch (c.t) {
      case "any": { for (const a of c.a) { const r = rett(a, ans); if (r.ok) return r; } return NEI; }
      case "num": return num(c, ans);
      case "frac": return frac(c, ans);
      case "expr": return expr(c, ans);
      case "ineq": return ineq(c, ans);
      case "assign": return assign(c, ans);
      case "list": return list(c, ans);
      case "prim": return prim(c, ans);
      case "std": return std(c, ans);
      case "pow": return pow(c, ans);
      case "fakt": return fakt(c, ans);
      case "choice": return { ok: ans === c.k, msg: "" };
    }
  } catch (e) { return { ok: false, msg: "Eg klarer ikkje å lese svaret." }; }
  return NEI;
}
function erTomt(a) { return a === null || a === undefined || (Array.isArray(a) ? a.every(x => !String(x).trim()) : !String(a).trim()); }

return {rett, erTomt};
})();
// ===== MODUL: js/core/diagnose.js =====
const __diagnose = (() => {
/* Diagnose av typiske feil. Bruker same tolkar som retteverket.
 * diagnoser(retting, svar, typiskeFeil, tema, prosentsvar) → tekst eller "" */
const { normaliser, tolk, rekn, verdi, nær, reinTal, polyKoeff } = __uttrykk;

function rund6(x) { return Math.round(x * 1e6) / 1e6; }

function matchTypisk(v, w) {
  if (!w || !isFinite(v)) return "";
  for (const [fv, tekst] of w) {
    const wv = typeof fv === "number" ? fv : verdi(normaliser(fv));
    if (isFinite(wv) && Math.abs(v - wv) <= Math.max(0.006, 0.004 * Math.abs(wv))) return tekst;
  }
  return "";
}
function tal(c, ans, w, pct) {
  const p = reinTal(ans), v = verdi(p.s), e = verdi(normaliser(c.v));
  if (!isFinite(v) || !isFinite(e)) return "";
  const m = matchTypisk(v, w); if (m) return m;
  if (nær(v, e, 1e-6)) return "";
  if (e !== 0 && nær(v, -e, 1e-6)) return "Talet er rett, men forteiknet er feil. Sjekk minusteikna.";
  if (c.nopct && nær(v, e * 100, 1e-6)) return "Det ser ut som du har svart i prosent. Her skal svaret vere eit desimaltal.";
  if (pct && nær(v, e / 100, 1e-6)) return "Det ser ut som du har svart med desimaltal. Svaret skal vere i prosent: gong med 100.";
  if (e !== 0 && Math.abs(e) !== 1 && (c.t === "frac" || Math.abs(e) < 1) && nær(v, 1 / e, 1e-6)) return "Du har snudd brøken: teljar og nemnar har bytt plass.";
  if (rund6(v) % 1 || rund6(e) % 1) for (let k = -3; k <= 3; k++) if (k && e !== 0 && nær(v, e * Math.pow(10, k), 1e-6)) return "Sifra ser rette ut, men kommaet står feil. Gjer eit overslag.";
  if (e !== 0 && Math.abs(v - e) / Math.abs(e) < 0.02) return "Nesten! Har du runda av for tidleg? Behald fleire desimalar til siste steg.";
  if (Math.round(v) === v && Math.round(e) === e && Math.abs(v - e) === 1) return "Du er berre éin unna. Sjekk siste reknesteg.";
  return "";
}
function uttrykk(c, ans, tema) {
  const vars = (c.vars || "xyab").toLowerCase().split("");
  let s, e;
  try { s = tolk(normaliser(ans).replace(/^[a-zæøå](\([a-zæøå]\))?=/, ""), vars); e = tolk(normaliser(c.v), vars); } catch (x) { return ""; }
  const at = (t, x, o) => { const env = {}; vars.forEach((v, j) => { env[v] = v === "x" ? x : (o || 1.3) + 0.7 * j; }); return rekn(t, env); };
  const neg = [0.37, 1.21, 2.6, -0.8].every(x => { const a = at(s, x), b = at(e, x); return Math.abs(b) > 1e-9 && nær(a, -b, 1e-7); });
  if (neg) return "Alle forteikna er snudde. Sjekk minusteikna, særleg framfor parentesar.";
  const fleire = [0.5, 1.7].some(x => !nær(at(e, x, 1.3), at(e, x, 2.9), 1e-9) || !nær(at(s, x, 1.3), at(s, x, 2.9), 1e-9));
  if (fleire) return "";
  const D = polyKoeff(x => at(s, x) - at(e, x)), E = polyKoeff(x => at(e, x));
  if (!D || !E) return "";
  const nz = []; D.forEach((v, i) => { if (v) nz.push(i); });
  if (nz.length !== 1) return "";
  const i = nz[0], d = D[i], ei = E[i];
  const navn = ["Tal-leddet", "x-leddet", "x²-leddet", "x³-leddet"][i];
  if (ei && nær(d, -2 * ei, 1e-7)) return navn + " har feil forteikn. Resten stemmer.";
  if (i === 1 && E[2] && E[0]) return "Du manglar eller har feil midtledd. (a + b)² = a² + 2ab + b²: kvadratet har to like rektangel.";
  if (i === 0 && tema === "alg" && E[1]) return "x-ledda stemmer, men tal-leddet gjer det ikkje. Har du gonga talet framfor parentesen med kvart ledd inni?";
  if (i === 1 && tema === "alg") return "Tal-leddet stemmer, men x-leddet gjer det ikkje. Tel x-ledda på nytt.";
  return navn + " stemmer ikkje. Resten av uttrykket er rett.";
}

function diagnoser(c, ans, w, tema, pct) {
  if (!c || ans == null) return "";
  try {
    if (c.t === "any") { for (let i = 0; i < c.a.length; i++) { const m = diagnoser(c.a[i], ans, i ? null : w, tema, pct); if (m) return m; } return ""; }
    if (c.t === "num" || c.t === "frac") return tal(c, ans, w, pct);
    if (c.t === "expr") return uttrykk(c, ans, tema);
    if (c.t === "ineq") {
      const s = normaliser(ans), mm = /^x([<>])(-?[\d.]+)$/.exec(s), me = /^x([<>])(-?[\d.]+)$/.exec(c.v);
      if (mm && me && nær(+mm[2], +me[2]) && mm[1] !== me[1]) return "Talet er rett, men ulikskapsteiknet peikar feil veg. Hugs: deler du på eit negativt tal, snur teiknet.";
      return "";
    }
    if (c.t === "assign") {
      const got = {}, re = /([a-z])=(-?[\d.\/]+)/g, s2 = normaliser(ans); let mt;
      while ((mt = re.exec(s2))) got[mt[1]] = verdi(mt[2]);
      const ks = Object.keys(c.v); if (ks.length !== 2 || ks.some(k => got[k] === undefined)) return "";
      const a0 = verdi(String(c.v[ks[0]])), a1 = verdi(String(c.v[ks[1]]));
      if (nær(got[ks[0]], a1) && nær(got[ks[1]], a0)) return "Du har bytt om verdiane for " + ks[0] + " og " + ks[1] + ".";
      if (nær(got[ks[0]], a0)) return ks[0] + " er rett, men " + ks[1] + " er feil. Set " + ks[0] + " inn i ei av likningane.";
      if (nær(got[ks[1]], a1)) return ks[1] + " er rett, men " + ks[0] + " er feil. Set " + ks[1] + " inn i ei av likningane.";
      return "";
    }
    if (c.t === "list" && Array.isArray(ans)) {
      for (let j = 0; j < c.v.length; j++) if (!nær(verdi(reinTal(ans[j] || "").s), verdi(String(c.v[j])), 1e-6)) return "Sjekk verdien for " + c.labels[j] + ".";
      return "";
    }
  } catch (e) { return ""; }
  return "";
}

return {diagnoser};
})();
// ===== MODUL: js/tasks/hjelp.js =====
const __hjelp = (() => {
/* Felles hjelparar for oppgåvegeneratorane. Alle tilfeldige val går gjennom tilf(),
 * som registeret set til ein rng med frø før kvar generator blir køyrd. */
let _rng = Math.random, _kall = 0;
/** Vern mot heng: ei generering får maks GRENSE_TREKK tilfeldige trekk. Ved brot blir det kasta ein feil,
 *  som lagMedFro fangar (oppgåva blir null og motoren vel ny). Påverkar ikkje utdata for normale frø. */
const GRENSE_TREKK = 200000;
function brukRng(r) { const gml = _rng; _rng = r || Math.random; _kall = 0; return gml; }
function tilf() { if (++_kall > GRENSE_TREKK) throw new Error("generator: for mange trekk"); return _rng(); }
const R = (a, b) => a + Math.floor(tilf() * (b - a + 1));
const pick = (arr) => arr[R(0, arr.length - 1)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a; }
function lcm(a, b) { return a / gcd(a, b) * b; }
function rnd(x) { return Math.round(x * 1e6) / 1e6; }
function n(x) { x = rnd(x); return (x < 0 ? "−" : "") + String(Math.abs(x)).replace(".", ","); }
function ty(x) { return String(rnd(x)).replace(".", ","); }
function nk(x) { x = rnd(x); const neg = x < 0, s = String(Math.abs(x)).split("."), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); return (neg ? "−" : "") + i + (s[1] ? "," + s[1] : ""); }
function nr(x, d) { const p = Math.abs(x).toFixed(d).split("."); return (x < 0 && Math.abs(x).toFixed(d) !== (0).toFixed(d) ? "−" : "") + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + (p[1] ? "," + p[1] : ""); }
/** Kronebeløp: heile kroner utan desimalar, elles to desimalar. */
function kr(x) { x = rnd(x); return x % 1 ? nr(x, 2) : nk(x); }
function r1(x) { return Math.round(x * 10) / 10; }
function r2(x) { return Math.round(x * 100) / 100; }
function V(s) { return "<i>" + s + "</i>"; }
const X = V("x"), Y = V("y");
function fr(a, b) { return '<span class="ovf"><span>' + a + "</span><span>" + b + "</span></span>"; }
function sup(b, e) { return b + "<sup>" + e + "</sup>"; }
function sq(s) { return sup(s, 2); }
function cu(s) { return sup(s, 3); }
function red(p, q) { let g = gcd(p, q) || 1; if (q < 0) g = -g; return [p / g, q / g]; }
function frv(p, q) { const r = red(p, q); return r[1] === 1 ? n(r[0]) : (r[0] < 0 ? "−" : "") + fr(Math.abs(r[0]), r[1]); }
function fty(p, q) { const r = red(p, q); return r[1] === 1 ? String(r[0]) : r[0] + "/" + r[1]; }
function num(x, extra) { const c = { t: "num", v: String(rnd(x)) }; for (const k in extra || {}) c[k] = extra[k]; return c; }
function approx(x, dec) { dec = dec === undefined ? 1 : dec; return num(x, { tol: (0.5 * Math.pow(10, -dec) + 1e-6) / Math.max(1, Math.abs(x)) }); }
function frac(p, q, reduced) { const r = red(p, q); if (r[1] === 1) return num(r[0]); return { t: "frac", v: r[0] + "/" + r[1], reduced: !!reduced }; }
function mk(q, m, a, c, t, how, extra) { const o = { q: q, m: m, a: a, c: c, ty: t, how: how }; for (const k in extra || {}) o[k] = extra[k]; return o; }
function choice(opts, correct, ans) {
  const right = opts[correct], oo = shuffle(opts.slice());
  return { c: { t: "choice", oh: oo, k: oo.indexOf(right) }, ty: oo.indexOf(right), a: ans || right };
}
function term(c, v, first) {
  if (c === 0) return "";
  const a = Math.abs(c), s = (a === 1 && v ? "" : n(a)) + (v || "");
  return first ? (c < 0 ? "−" : "") + s : (c < 0 ? " − " : " + ") + s;
}
function lin(a, b, v) { return term(a, v || X, true) + term(b, "", false); }
function tyLin(a, b, v) { v = v || "x"; let s = (a === 1 ? "" : a === -1 ? "-" : a) + v; if (b) s += (b > 0 ? "+" : "") + b; return s; }
function poly(cs) { let s = "", first = true; cs.forEach(p => { if (!p[0]) return; s += term(p[0], p[1], first); first = false; }); return s || "0"; }
function tyPoly(cs) { let s = ""; cs.forEach(p => { const c = p[0], v = p[1] || ""; if (!c) return; const a = Math.abs(c); s += (c < 0 ? "-" : (s ? "+" : "")) + (a === 1 && v ? "" : a) + v; }); return s || "0"; }
function dec(h) { return n(h / 100); }
function sg(x) { return x < 0 ? " − " + n(-x) : " + " + n(x); }
function par(x) { return x < 0 ? "(" + n(x) + ")" : n(x); }
function nz(a, b) { let v; do { v = R(a, b); } while (!v); return v; }
function tbl(head, rows) {
  return '<table class="t pt-t"><tr>' + head.map(h => "<th>" + h + "</th>").join("") + "</tr>" + rows.map(r => "<tr>" + r.map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</table>";
}
function isPrime(p) { if (p < 2) return false; for (let i = 2; i * i <= p; i++) if (p % i === 0) return false; return true; }
function grad(x) { return n(x) + "°"; }
function xs(v) { return { t: "num", v: String(v), var: "x" }; }
function data(k, lo, hi) { const a = []; for (let i = 0; i < k; i++) a.push(R(lo, hi)); return a; }
const NAMN = ["Ida", "Ola", "Sara", "Jonas", "Emma", "Noah", "Ingrid", "Elias", "Nora", "Filip", "Maja", "Aksel", "Tiril", "Sander", "Ylva", "Mats"];

return {brukRng, tilf, R, pick, shuffle, gcd, lcm, rnd, n, ty, nk, nr, kr, r1, r2, V, X, fr, sup, sq, cu, red, frv, fty, num, approx, frac, mk, choice, term, lin, tyLin, poly, tyPoly, dec, sg, par, nz, tbl, isPrime, grad, xs, data, NAMN, Y};
})();
// ===== MODUL: js/content/figurar.js =====
const __figurar = (() => {
/* Forklaringsfigurar til «Kort forklart» i kapitla. Viser idéen, ikkje svaret på ei oppgåve. */
var P = 'fill="var(--pril)" stroke="var(--pri)" stroke-width="2"';
var A = 'fill="var(--accl)" stroke="var(--acc)" stroke-width="2"';
function t(x, y, s, size, extra) {
  extra = extra || "";
  var fill = /(^|\s)fill=/.test(extra) ? "" : 'fill="currentColor" ';
  return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 14) + '" ' + fill + 'font-family="inherit" ' + extra + '>' + s + '</text>';
}
function c(x, y, s, size, extra) { return t(x, y, s, size, 'text-anchor="middle" ' + (extra || "")); }
function svg(w, h, body, label) {
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" role="img" aria-label="' + label + '">' + body + '</svg>';
}
function bar(x, y, w, h, parts, fills) {
  var s = "", pw = w / parts;
  for (var i = 0; i < parts; i++) {
    var f = fills[i] || "none";
    s += '<rect x="' + (x + i * pw) + '" y="' + y + '" width="' + pw + '" height="' + h + '" fill="' + f + '" stroke="var(--pri)" stroke-width="1.5"/>';
  }
  return s;
}

var F = {};

/* 1 – Reknerekkjefølgje */
F[1] = {
  cap: "Rekn ovanfrå og ned. I døme 3 kjem gonginga før plusset, difor blir svaret 13 og ikkje 25.",
  svg: (function () {
    var rows = [["Parentesar", "( )"], ["Potensar", "x²"], ["Gonging og deling", "·  :"], ["Pluss og minus", "+  −"]], s = "";
    rows.forEach(function (r, i) {
      var x = 10 + i * 22, y = 8 + i * 38;
      s += '<rect x="' + x + '" y="' + y + '" width="250" height="30" rx="9" ' + P + '/>';
      s += '<circle cx="' + (x + 17) + '" cy="' + (y + 15) + '" r="11" fill="var(--pri)"/>' + c(x + 17, y + 20, i + 1, 13, 'fill="var(--card)" font-weight="800"');
      s += t(x + 36, y + 20, r[0], 14, 'font-weight="600"') + t(x + 200, y + 20, r[1], 15, 'font-weight="700"');
    });
    s += t(16, 190, '3 + <tspan fill="var(--acc)" font-weight="800">2 · 5</tspan>  =  3 + <tspan fill="var(--acc)" font-weight="800">10</tspan>  =  13', 17);
    s += t(64, 210, "↑ først", 12, 'fill="var(--acc)"');
    return svg(340, 218, s, "Reknerekkjefølgje i fire steg");
  })()
};

/* 2 – Plassverdi */
F[2] = {
  cap: "Skriv 0,7 som 0,70. Då har begge tala hundredelar, og du ser at 7 tidelar er meir enn 6 tidelar.",
  svg: (function () {
    var cols = [[10, 100, "Einarar"], [110, 30, ","], [140, 95, "Tidelar"], [235, 100, "Hundredelar"]], s = "";
    s += '<rect x="140" y="10" width="95" height="114" fill="var(--warnl)"/>';
    cols.forEach(function (k) { s += c(k[0] + k[1] / 2, 31, k[2], 13, 'font-weight="700"'); });
    s += '<path d="M10 42H335M10 83H335" stroke="var(--line)" stroke-width="1.5"/>';
    s += '<path d="M110 10V124M140 10V124M235 10V124" stroke="var(--line)" stroke-width="1.5"/>';
    s += '<rect x="10" y="10" width="325" height="114" rx="8" fill="none" stroke="var(--pri)" stroke-width="2"/>';
    var r1 = ["0", ",", "7", "0"], r2 = ["0", ",", "6", "8"];
    [r1, r2].forEach(function (r, j) {
      var y = 70 + j * 41;
      r.forEach(function (v, i) {
        var ex = (j === 0 && i === 3) ? 'fill="var(--acc)" font-weight="800"' : 'font-weight="600"';
        s += c(cols[i][0] + cols[i][1] / 2, y, v, 22, ex);
      });
    });
    s += t(240, 142, "← skriv på null", 12, 'fill="var(--acc)"');
    return svg(340, 150, s, "Plassverditabell for 0,70 og 0,68");
  })()
};

/* 4 – Felles nemnar */
F[4] = {
  cap: "Halvdelar og tredjedelar er ulike store bitar. Del begge i sjettedelar, så kan du telje bitane saman.",
  svg: (function () {
    var x = 70, w = 250, h = 24, pr = "var(--pri)", ac = "var(--acc)", s = "";
    var rows = [
      ["1/2", 2, [pr]], ["1/3", 3, [ac]], "↓ del i sjettedelar (felles nemnar)",
      ["3/6", 6, [pr, pr, pr]], ["2/6", 6, [ac, ac]], "↓ legg saman bitane",
      ["5/6", 6, [pr, pr, pr, ac, ac]]];
    var y = 6;
    rows.forEach(function (r) {
      if (typeof r === "string") { s += t(x, y + 14, r, 12, 'fill="var(--mut)"'); y += 22; return; }
      s += t(10, y + 18, r[0], 17, 'font-weight="800"') + bar(x, y, w, h, r[1], r[2]); y += 32;
    });
    return svg(340, y + 2, s, "Brøkstavar som viser 1/2 + 1/3 = 5/6");
  })()
};

/* 5 – Prosent som del av heilskapen */
F[5] = {
  cap: "Heile stripa er 100 %. Kvar tidel er 10 %, altså 35 kr når heilskapen er 350 kr. To tidelar blir 20 % = 70 kr.",
  svg: (function () {
    var x = 20, w = 300, s = "", seg = w / 10, fills = ["var(--acc)", "var(--acc)"];
    s += bar(x, 50, w, 34, 10, fills);
    s += t(x, 42, "0 kr", 12) + t(x + w, 42, "350 kr", 12, 'text-anchor="end"');
    s += c(x + seg / 2, 72, "35", 12, 'fill="var(--card)" font-weight="700"') + c(x + seg * 1.5, 72, "35", 12, 'fill="var(--card)" font-weight="700"');
    s += t(x, 102, "0 %", 12) + t(x + w, 102, "100 %", 12, 'text-anchor="end"');
    s += '<path d="M' + x + ' 128v8h' + (2 * seg) + 'v-8" fill="none" stroke="var(--acc)" stroke-width="2"/>';
    s += t(x, 154, "20 % av 350 kr = 70 kr", 14, 'fill="var(--acc)" font-weight="800"');
    s += '<path d="M' + x + ' 22v-8h' + (2 * seg) + 'v8" fill="none" stroke="var(--acc)" stroke-width="2"/>' + t(x + 2 * seg + 6, 20, "70 kr", 12, 'fill="var(--acc)" font-weight="700"');
    return svg(340, 162, s, "Prosentstripe for 20 prosent av 350 kroner");
  })()
};

/* 6 – Forholdsboksar og fartstrekant */
F[6] = {
  cap: "Til venstre: 3 : 2 betyr fem like delar til saman. Til høgre: dekk til det du skal finne. s står over streken, v og t står ved sida av kvarandre.",
  svg: (function () {
    var s = c(80, 18, "Forhold 3 : 2", 14, 'font-weight="800"');
    for (var i = 0; i < 5; i++) {
      var j = i < 3;
      s += '<rect x="' + (2 + i * 32) + '" y="34" width="28" height="28" rx="5" ' + (j ? P : A) + '/>' + c(16 + i * 32, 53, j ? "J" : "G", 13, 'font-weight="700"');
    }
    s += '<path d="M2 72v6h156v-6" fill="none" stroke="var(--mut)" stroke-width="1.5"/>' + c(80, 96, "5 like delar", 13) + c(80, 113, "= heile gruppa", 13);
    s += c(262, 18, "Fart", 14, 'font-weight="800"');
    s += '<path d="M262 30L195 150H329Z" ' + P + ' stroke-linejoin="round"/><path d="M228 92H296M262 92V150" stroke="var(--pri)" stroke-width="2"/>';
    s += c(262, 80, "s", 20, 'font-weight="800"') + c(242, 133, "v", 20, 'font-weight="800"') + c(282, 133, "t", 20, 'font-weight="800"');
    s += c(262, 172, "s = v · t", 13, 'font-weight="700"');
    s += c(228, 191, "v = s / t", 13, 'font-weight="700"') + c(298, 191, "t = s / v", 13, 'font-weight="700"');
    s += c(255, 211, "Tid i timar: 30 min = 0,5 t", 11, 'fill="var(--mut)"');
    return svg(340, 218, s, "Forholdsboksar og fartstrekant");
  })()
};

/* 7 – Distributiv lov som areal */
F[7] = {
  cap: "Talet framfor parentesen gongar heile breidda, både x-delen og tal-delen. Difor blir 2(x + 3) = 2x + 6 og ikkje 2x + 3.",
  svg: (function () {
    var s = "", X = 140, U = 30;
    s += c(40 + X / 2, 20, "x", 16, 'font-weight="800"') + c(40 + X + 1.5 * U, 20, "3", 16, 'font-weight="800"');
    s += t(14, 66, "2", 16, 'font-weight="800"');
    for (var r = 0; r < 2; r++) {
      s += '<rect x="40" y="' + (30 + r * U) + '" width="' + X + '" height="' + U + '" ' + P + '/>' + c(40 + X / 2, 50 + r * U, "x", 14);
      for (var k = 0; k < 3; k++) s += '<rect x="' + (40 + X + k * U) + '" y="' + (30 + r * U) + '" width="' + U + '" height="' + U + '" ' + A + '/>' + c(55 + X + k * U, 50 + r * U, "1", 12);
    }
    s += c(40 + X / 2, 112, "2 · x = 2x", 14, 'fill="var(--pri)" font-weight="700"') + c(40 + X + 1.5 * U, 112, "2 · 3 = 6", 14, 'fill="var(--acc)" font-weight="700"');
    s += c(170, 144, "2(x + 3) = 2x + 6", 18, 'font-weight="800"');
    return svg(340, 152, s, "Areal som viser at 2(x+3) er 2x+6");
  })()
};

/* 8 – Likning som vekt */
F[8] = {
  cap: "Vekta er i balanse. Fjernar du tre einarar på den eine sida, må du fjerne tre på den andre òg. Del så begge sider på 2.",
  svg: (function () {
    var s = '<path d="M30 96H310" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><path d="M170 98L154 128H186Z" fill="var(--mut)"/>';
    s += '<rect x="36" y="62" width="32" height="32" rx="5" ' + P + '/>' + c(52, 84, "x", 15, 'font-weight="800"');
    s += '<rect x="72" y="62" width="32" height="32" rx="5" ' + P + '/>' + c(88, 84, "x", 15, 'font-weight="800"');
    for (var i = 0; i < 3; i++) s += '<circle cx="' + (120 + i * 20) + '" cy="85" r="9" ' + A + '/>' + c(120 + i * 20, 89, "1", 11);
    s += '<rect x="224" y="54" width="70" height="40" rx="6" ' + A + '/>' + c(259, 80, "15", 17, 'font-weight="800"');
    s += c(170, 22, "2x + 3 = 15", 17, 'font-weight="800"');
    var st = [["2x = 12", "−3 på begge sider"], ["x = 6", ":2 på begge sider"]];
    st.forEach(function (v, k) {
      var y = 160 + k * 26;
      s += t(40, y, v[0], 15, 'font-weight="700"');
      if (v[1]) s += t(150, y, v[1], 13, 'fill="var(--acc)"');
    });
    s += t(40, 214, "Kontroll: 2 · 6 + 3 = 15 ✓", 13, 'fill="var(--ok)" font-weight="700"');
    return svg(340, 222, s, "Vekt som viser likninga 2x + 3 = 15");
  })()
};

/* 10 – Omkrins, areal, volum */
F[10] = {
  cap: "Omkrins er ei lengd (cm), areal er ei flate av ruter (cm²), og volum er eit rom av kubar (cm³). Eininga fortel kva du har rekna ut.",
  svg: (function () {
    var s = "";
    s += c(57, 20, "Omkrins", 14, 'font-weight="800"') + '<rect x="17" y="40" width="80" height="48" fill="none" stroke="var(--acc)" stroke-width="5" stroke-dasharray="1 0"/>';
    s += c(57, 112, "lengda rundt", 12) + c(57, 130, "cm", 14, 'font-weight="800" fill="var(--acc)"');
    s += c(170, 20, "Areal", 14, 'font-weight="800"') + '<rect x="130" y="40" width="80" height="48" fill="var(--pril)" stroke="var(--pri)" stroke-width="2"/>';
    for (var i = 1; i < 5; i++) s += '<path d="M' + (130 + i * 16) + ' 40V88" stroke="var(--pri)" stroke-width="1"/>';
    for (var j = 1; j < 3; j++) s += '<path d="M130 ' + (40 + j * 16) + 'H210" stroke="var(--pri)" stroke-width="1"/>';
    s += c(170, 112, "ruter inni", 12) + c(170, 130, "cm²", 14, 'font-weight="800" fill="var(--pri)"');
    s += c(283, 20, "Volum", 14, 'font-weight="800"');
    var x = 250, y = 50, a = 48, d = 16;
    s += '<path d="M' + x + ' ' + y + 'l' + d + ' -' + d + 'h' + a + 'l-' + d + ' ' + d + 'z" fill="var(--accl)" stroke="var(--pri)" stroke-width="2"/>';
    s += '<path d="M' + (x + a) + ' ' + y + 'l' + d + ' -' + d + 'v' + a + 'l-' + d + ' ' + d + 'z" fill="var(--pril)" stroke="var(--pri)" stroke-width="2"/>';
    s += '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + a + '" fill="var(--card)" stroke="var(--pri)" stroke-width="2"/>';
    for (var k = 1; k < 3; k++) s += '<path d="M' + (x + k * 16) + ' ' + y + 'v' + a + 'M' + x + ' ' + (y + k * 16) + 'h' + a + '" stroke="var(--pri)" stroke-width="1"/>';
    s += c(283, 122, "kubar inni", 12) + c(283, 140, "cm³", 14, 'font-weight="800" fill="var(--pri)"');
    return svg(340, 146, s, "Omkrins, areal og volum");
  })()
};

/* 11 – Sentralmål på ei tallinje */
F[11] = {
  cap: "Dataa 2, 3, 3 og 8. Medianen og typetalet er 3. Gjennomsnittet er 4, der tallinja ville balansert. Den store verdien 8 dreg gjennomsnittet opp.",
  svg: (function () {
    var X = function (v) { return 24 + v * 32; }, s = "";
    s += '<path d="M' + X(2) + ' 34v-8H' + X(8) + 'v8" fill="none" stroke="var(--mut)" stroke-width="1.5"/>' + c(X(5), 20, "variasjonsbreidd 8 − 2 = 6", 12, 'fill="var(--mut)"');
    s += '<path d="M14 120H326" stroke="currentColor" stroke-width="2"/>';
    for (var v = 0; v <= 9; v++) s += '<path d="M' + X(v) + ' 115v10" stroke="currentColor"/>' + c(X(v), 150, v, 12);
    [[2, 0], [3, 0], [3, 1], [8, 0]].forEach(function (d) { s += '<circle cx="' + X(d[0]) + '" cy="' + (106 - d[1] * 20) + '" r="9" fill="var(--pri)"/>'; });
    s += '<path d="M' + X(3) + ' 48V70" stroke="var(--pri)" stroke-width="2" marker-end=""/>' + t(X(3) - 30, 46, "median og typetal = 3", 12, 'fill="var(--pri)" font-weight="700"');
    s += '<path d="M' + X(3) + ' 72l-5 -8h10z" fill="var(--pri)"/>';
    s += '<path d="M' + X(4) + ' 122l-9 15h18z" fill="var(--acc)"/>' + c(X(4) + 4, 170, "gjennomsnitt = 4 (balansepunktet)", 12, 'fill="var(--acc)" font-weight="700"');
    return svg(340, 178, s, "Prikkdiagram med median, typetal og gjennomsnitt");
  })()
};

/* 12 – Vekstfaktor: ny verdi blir nytt grunnlag */
F[12] = {
  cap: "Nedgangen på 10 % blir rekna av 1100 kr, ikkje av 1000 kr. Difor endar du på 990 kr og ikkje tilbake på 1000 kr.",
  svg: (function () {
    var base = 206, k = 0.12, s = "", B = [[30, 1000, "Start"], [140, 1100, "+10 %"], [250, 990, "−10 %"]];
    s += '<path d="M20 ' + (base - 1000 * k) + 'H320" stroke="var(--mut)" stroke-dasharray="5 4"/>';
    B.forEach(function (b, i) {
      var h = b[1] * k;
      s += '<rect x="' + b[0] + '" y="' + (base - h) + '" width="60" height="' + h + '" rx="4" ' + (i === 1 ? A : P) + '/>';
      s += c(b[0] + 30, base - h - 7, b[1] + " kr", 13, 'font-weight="800"') + c(b[0] + 30, base + 18, b[2], 12);
    });
    s += '<path d="M66 50Q115 30 164 50" fill="none" stroke="var(--acc)" stroke-width="2"/>' + c(115, 18, "· 1,10", 13, 'fill="var(--acc)" font-weight="800"') + c(115, 33, "+100 kr", 11, 'fill="var(--acc)"');
    s += '<path d="M176 50Q225 30 274 50" fill="none" stroke="var(--pri)" stroke-width="2"/>' + c(225, 18, "· 0,90", 13, 'fill="var(--pri)" font-weight="800"') + c(225, 33, "−110 kr", 11, 'fill="var(--pri)"');
    s += c(170, 248, "1000 · 1,10 · 0,90 = 990", 14, 'font-weight="800"');
    return svg(340, 256, s, "Søyler som viser 10 prosent opp og 10 prosent ned");
  })()
};

/* 15 – Sannsynstre utan tilbakelegging */
F[15] = {
  cap: "Eit døme med 3 svarte og 4 kvite kuler, der du trekkjer to utan å leggje tilbake. Etter første trekk er det éi kule mindre i eska, og difor endrar nemnaren seg frå 7 til 6. Gong brøkane langs greina.",
  svg: (function () {
    var s = "", hi = 'stroke="var(--acc)" stroke-width="3.5"', no = 'stroke="var(--mut)" stroke-width="1.5"';
    function node(x, y, black) { return '<circle cx="' + x + '" cy="' + y + '" r="12" fill="' + (black ? "#16232a" : "#ffffff") + '" stroke="' + (black ? "#7d8f97" : "#16232a") + '" stroke-width="2"/>' + (black === 2 ? "" : c(x, y + 4, black ? "S" : "K", 11, 'font-weight="800" fill="' + (black ? "#ffffff" : "#16232a") + '"')); }
    var R = [24, 104], L1 = [[130, 54, 1, "3/7"], [130, 154, 0, "4/7"]];
    var L2 = [[[250, 24, 1, "2/6"], [250, 84, 0, "4/6"]], [[250, 124, 1, "3/6"], [250, 184, 0, "3/6"]]];
    L1.forEach(function (a, i) {
      s += '<path d="M' + R[0] + ' ' + R[1] + 'L' + a[0] + ' ' + a[1] + '" ' + (i === 0 ? hi : no) + '/>';
      s += c((R[0] + a[0]) / 2 - 4, (R[1] + a[1]) / 2 + (i ? 18 : -8), a[3], 14, 'font-weight="800"' + (i === 0 ? ' fill="var(--acc)"' : ""));
      L2[i].forEach(function (b, j) {
        var h = i === 0 && j === 0;
        s += '<path d="M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1] + '" ' + (h ? hi : no) + '/>';
        s += c((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (j ? 16 : -6), b[3], 13, 'font-weight="700"' + (h ? ' fill="var(--acc)"' : ""));
      });
    });
    s += '<circle cx="' + R[0] + '" cy="' + R[1] + '" r="12" fill="var(--pril)" stroke="var(--pri)" stroke-width="2"/>';
    L1.forEach(function (a) { s += node(a[0], a[1], a[2]); });
    L2.forEach(function (g) { g.forEach(function (b) { s += node(b[0], b[1], b[2]); }); });
    s += t(4, 196, "S = svart kule   K = kvit kule", 11, 'fill="var(--mut)"') + t(268, 20, "svart, svart", 11, 'font-weight="700" fill="var(--acc)"') + t(268, 34, "3/7 · 2/6", 12, 'font-weight="800" fill="var(--acc)"');
    return svg(340, 200, s, "Sannsynstre for to trekk utan tilbakelegging");
  })()
};


const FIGURAR = F;

return {FIGURAR};
})();
export const normaliser = __uttrykk.normaliser;
export const tolk = __uttrykk.tolk;
export const rekn = __uttrykk.rekn;
export const verdi = __uttrykk.verdi;
export const nær = __uttrykk.nær;
export const reinTal = __uttrykk.reinTal;
export const polyKoeff = __uttrykk.polyKoeff;
export const lagRng = __rng.lagRng;
export const nyttFro = __rng.nyttFro;
export const blandMed = __rng.blandMed;
export const rett = __retting.rett;
export const erTomt = __retting.erTomt;
export const diagnoser = __diagnose.diagnoser;
export const brukRng = __hjelp.brukRng;
export const tilf = __hjelp.tilf;
export const R = __hjelp.R;
export const pick = __hjelp.pick;
export const shuffle = __hjelp.shuffle;
export const gcd = __hjelp.gcd;
export const lcm = __hjelp.lcm;
export const rnd = __hjelp.rnd;
export const n = __hjelp.n;
export const ty = __hjelp.ty;
export const nk = __hjelp.nk;
export const nr = __hjelp.nr;
export const kr = __hjelp.kr;
export const r1 = __hjelp.r1;
export const r2 = __hjelp.r2;
export const V = __hjelp.V;
export const X = __hjelp.X;
export const fr = __hjelp.fr;
export const sup = __hjelp.sup;
export const sq = __hjelp.sq;
export const cu = __hjelp.cu;
export const red = __hjelp.red;
export const frv = __hjelp.frv;
export const fty = __hjelp.fty;
export const num = __hjelp.num;
export const approx = __hjelp.approx;
export const frac = __hjelp.frac;
export const mk = __hjelp.mk;
export const choice = __hjelp.choice;
export const term = __hjelp.term;
export const lin = __hjelp.lin;
export const tyLin = __hjelp.tyLin;
export const poly = __hjelp.poly;
export const tyPoly = __hjelp.tyPoly;
export const dec = __hjelp.dec;
export const sg = __hjelp.sg;
export const par = __hjelp.par;
export const nz = __hjelp.nz;
export const tbl = __hjelp.tbl;
export const isPrime = __hjelp.isPrime;
export const grad = __hjelp.grad;
export const xs = __hjelp.xs;
export const data = __hjelp.data;
export const NAMN = __hjelp.NAMN;
export const Y = __hjelp.Y;
export const FIGURAR = __figurar.FIGURAR;

// ===== MODUL: js/tasks/format.js (skuleformat) =====
// Eitt formateringslag for tal i skuleformat: desimalkomma, mellomrom (hardt) som tusenskilje frå fem siffer,
// ekte minusteikn, «·» og «:», eining etter mellomrom. Rører ikkje matematikken.
const MINUS = "\u2212", HARDT = "\u00a0";
/** Tal med valfritt fast tal desimalar. */
export function fmtTal(x, des) {
  if (typeof x !== "number" || !Number.isFinite(x)) return "";
  const v = des == null ? Math.round(x * 1e9) / 1e9 : +x.toFixed(des), abs = Math.abs(v);
  const [hel, frac] = (des == null ? String(abs) : abs.toFixed(des)).split(".");
  const h = hel.length > 4 ? hel.replace(/\B(?=(\d{3})+(?!\d))/g, HARDT) : hel;
  return (v < 0 && (Number(abs) !== 0) ? MINUS : "") + h + (frac ? "," + frac : "");
}
/** Kronebeløp: heile kroner utan desimalar, elles alltid to desimalar. */
export function fmtKr(x) { if (!Number.isFinite(x)) return ""; const r = Math.round(x * 100) / 100; return (Number.isInteger(r) ? fmtTal(r) : fmtTal(r, 2)) + HARDT + "kr"; }
/** Prosent med eining etter (hardt) mellomrom. */
export function fmtProsent(x, des) { return fmtTal(x, des) + HARDT + "%"; }
/** Sannsyn som brøk «a/b» (forkorta) eller desimaltal; aldri utanfor [0, 1]. */
export function fmtSannsyn(p, q) { if (!(q > 0) || p < 0 || p > q) return ""; let a = p, b = q; while (b) { const t = b; b = a % b; a = t; } return q / a === 1 ? String(p / a) : (p / a) + "/" + (q / a); }
/** Avrunding til d desimalar (halv opp, symmetrisk), utan flyttalsfeil som 1,005 → 1,00. */
export function avrund(x, d) { const f = 10 ** d; return Math.sign(x) * Math.round(Math.abs(x) * f + 1e-9) / f; }
/** Uttrykk i skuleformat: «*» → « · », «/» som deling → « : », minus → «−». */
export function fmtUttrykk(s) { return String(s).replace(/\s*\*\s*/g, " · ").replace(/(\d)\s*\/\s*(\d)(?![^<]*>)/g, "$1 : $2").replace(/(^|[\s(=])-(?=[\d(a-zæøå])/g, "$1" + MINUS).replace(/ - /g, " " + MINUS + " "); }

// ===== MODUL: js/content/kontekstbank.js =====
// Skriven frå grunnen for appen. Kontekst påverkar aldri oppgåvenøkkelen.
export const KONTEKST = {
  namn: ["Aisha", "Aksel", "Alva", "Amir", "Ane", "Anton", "Aria", "Arne", "Astrid", "Ayla", "Bao", "Benjamin", "Birk", "Bjørk", "Carmen", "Daniel", "Dina", "Ebba", "Edvard", "Eira", "Elias", "Ella", "Emil", "Emma", "Erle", "Eskil", "Fatima", "Filip", "Frida", "Gabriel", "Hanna", "Hassan", "Hedda", "Helin", "Henrik", "Ida", "Ingrid", "Isak", "Jakob", "Jenny", "Jo", "Johanne", "Jonas", "Josefine", "Kaja", "Karim", "Kasper", "Kristian", "Lara", "Leah", "Leon", "Liam", "Linnea", "Live", "Lucas", "Luna", "Magnus", "Maja", "Malak", "Marius", "Martine", "Mats", "Mia", "Mikkel", "Milan", "Mina", "Mohammed", "Nathaniel", "Nikolai", "Noah", "Nora", "Olav", "Oliver", "Olivia", "Omar", "Oskar", "Petra", "Rahel", "Ronja", "Sander", "Sara", "Selma", "Sigrid", "Simen", "Sina", "Siri", "Sofie", "Sondre", "Stine", "Sunniva", "Tea", "Theo", "Tiril", "Tobias", "Tuva", "Ulrik", "Vilde", "Viktor", "Yasmin", "Ylva", "Yusuf", "Zainab", "Åsmund", "Øystein"],
  gjenstandar: ["notatbok", "fotball", "vassflaske", "sekk", "lommelykt", "hovudtelefonar", "skisko", "sykkelhjelm", "brettspel", "teikneblokk", "regnjakke", "termos", "kortstokk", "skrivebordlampe", "plante", "matboks", "linjal", "kalkulator", "puslespel", "fiskestong"],
  stader: ["biblioteket", "symjehallen", "fjellhytta", "torget", "kaia", "stadion", "skulegarden", "parken", "bygdetunet", "fjøra", "skisenteret", "kjøpesenteret", "campingplassen", "museet", "ungdomsklubben"],
  yrke: ["snikkar", "sjukepleiar", "elektrikar", "bonde", "fiskar", "kokk", "frisør", "programmerar", "bussjåfør", "lærar", "rørleggjar", "ingeniør", "butikkmedarbeidar", "veterinær", "arkitekt"],
  aktivitetar: ["sykkeltur", "fjelltur", "loppemarknad", "klassetur", "basar", "kakesal", "dugnad", "konsert", "skirenn", "bading", "fisketur", "teaterframsyning", "kinokveld", "turnstemne", "orienteringsløp"],
  einingar: [["meter", "m"], ["centimeter", "cm"], ["kilometer", "km"], ["liter", "L"], ["desiliter", "dL"], ["kilogram", "kg"], ["gram", "g"], ["minutt", "min"], ["timar", "t"], ["kroner", "kr"]],
  butikkar: ["daglegvarebutikken", "sportsbutikken", "bokhandelen", "bakeriet", "jarnvarehandelen", "elektronikkbutikken", "blomsterbutikken", "kiosken", "bruktbutikken", "fiskebutikken"],
  sport: ["fotball", "handball", "langrenn", "symjing", "friidrett", "klatring", "basketball", "volleyball", "orientering", "bandy", "turn", "padling"],
  situasjonar: ["planlegg ei bursdagsfeiring", "skal pusse opp rommet sitt", "skal bake til kakesal", "sparer til ein ny sykkel", "skal på tur med klassen", "lagar middag til familien", "dyrkar grønsaker i hagen", "skal male gjerdet", "arrangerer ein turnering", "samanliknar mobilabonnement", "skal handle til hytteturen", "steller akvariet sitt"]
};
/** Vel ein kontekst seedbart. Talet på moglege kontekstar for ein tekstoppgåve er produktet av listene som blir brukte. */
export function kontekst(rng) { const p = a => a[Math.floor(rng() * a.length)]; return { namn: p(KONTEKST.namn), ting: p(KONTEKST.gjenstandar), stad: p(KONTEKST.stader), yrke: p(KONTEKST.yrke), aktivitet: p(KONTEKST.aktivitetar), butikk: p(KONTEKST.butikkar), sport: p(KONTEKST.sport), situasjon: p(KONTEKST.situasjonar) }; }

