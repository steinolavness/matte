/* Retteverket. Alle svartypar går gjennom den felles tolkaren i uttrykk.js.
 * rett(retting, svar) → { ok: boolean, msg: string } */
import { normaliser, tolk, rekn, verdi, nær, reinTal, polyKoeff } from "./uttrykk.js";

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

export function rett(c, ans) {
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
export function erTomt(a) { return a === null || a === undefined || (Array.isArray(a) ? a.every(x => !String(x).trim()) : !String(a).trim()); }
