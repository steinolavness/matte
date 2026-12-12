/* Felles hjelparar for oppgåvegeneratorane. Alle tilfeldige val går gjennom tilf(),
 * som registeret set til ein rng med frø før kvar generator blir køyrd. */
let _rng = Math.random;
export function brukRng(r) { const gml = _rng; _rng = r || Math.random; return gml; }
export function tilf() { return _rng(); }
export const R = (a, b) => a + Math.floor(tilf() * (b - a + 1));
export const pick = (arr) => arr[R(0, arr.length - 1)];
export function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
export function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a; }
export function lcm(a, b) { return a / gcd(a, b) * b; }
export function rnd(x) { return Math.round(x * 1e6) / 1e6; }
export function n(x) { x = rnd(x); return (x < 0 ? "−" : "") + String(Math.abs(x)).replace(".", ","); }
export function ty(x) { return String(rnd(x)).replace(".", ","); }
export function nk(x) { x = rnd(x); const neg = x < 0, s = String(Math.abs(x)).split("."), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); return (neg ? "−" : "") + i + (s[1] ? "," + s[1] : ""); }
export function nr(x, d) { const p = Math.abs(x).toFixed(d).split("."); return (x < 0 && Math.abs(x).toFixed(d) !== (0).toFixed(d) ? "−" : "") + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + (p[1] ? "," + p[1] : ""); }
/** Kronebeløp: heile kroner utan desimalar, elles to desimalar. */
export function kr(x) { x = rnd(x); return x % 1 ? nr(x, 2) : nk(x); }
export function r1(x) { return Math.round(x * 10) / 10; }
export function r2(x) { return Math.round(x * 100) / 100; }
export function V(s) { return "<i>" + s + "</i>"; }
export const X = V("x"), Y = V("y");
export function fr(a, b) { return '<span class="ovf"><span>' + a + "</span><span>" + b + "</span></span>"; }
export function sup(b, e) { return b + "<sup>" + e + "</sup>"; }
export function sq(s) { return sup(s, 2); }
export function cu(s) { return sup(s, 3); }
export function red(p, q) { let g = gcd(p, q) || 1; if (q < 0) g = -g; return [p / g, q / g]; }
export function frv(p, q) { const r = red(p, q); return r[1] === 1 ? n(r[0]) : (r[0] < 0 ? "−" : "") + fr(Math.abs(r[0]), r[1]); }
export function fty(p, q) { const r = red(p, q); return r[1] === 1 ? String(r[0]) : r[0] + "/" + r[1]; }
export function num(x, extra) { const c = { t: "num", v: String(rnd(x)) }; for (const k in extra || {}) c[k] = extra[k]; return c; }
export function approx(x, dec) { dec = dec === undefined ? 1 : dec; return num(x, { tol: (0.5 * Math.pow(10, -dec) + 1e-6) / Math.max(1, Math.abs(x)) }); }
export function frac(p, q, reduced) { const r = red(p, q); if (r[1] === 1) return num(r[0]); return { t: "frac", v: r[0] + "/" + r[1], reduced: !!reduced }; }
export function mk(q, m, a, c, t, how, extra) { const o = { q: q, m: m, a: a, c: c, ty: t, how: how }; for (const k in extra || {}) o[k] = extra[k]; return o; }
export function choice(opts, correct, ans) {
  const right = opts[correct], oo = shuffle(opts.slice());
  return { c: { t: "choice", oh: oo, k: oo.indexOf(right) }, ty: oo.indexOf(right), a: ans || right };
}
export function term(c, v, first) {
  if (c === 0) return "";
  const a = Math.abs(c), s = (a === 1 && v ? "" : n(a)) + (v || "");
  return first ? (c < 0 ? "−" : "") + s : (c < 0 ? " − " : " + ") + s;
}
export function lin(a, b, v) { return term(a, v || X, true) + term(b, "", false); }
export function tyLin(a, b, v) { v = v || "x"; let s = (a === 1 ? "" : a === -1 ? "-" : a) + v; if (b) s += (b > 0 ? "+" : "") + b; return s; }
export function poly(cs) { let s = "", first = true; cs.forEach(p => { if (!p[0]) return; s += term(p[0], p[1], first); first = false; }); return s || "0"; }
export function tyPoly(cs) { let s = ""; cs.forEach(p => { const c = p[0], v = p[1] || ""; if (!c) return; const a = Math.abs(c); s += (c < 0 ? "-" : (s ? "+" : "")) + (a === 1 && v ? "" : a) + v; }); return s || "0"; }
export function dec(h) { return n(h / 100); }
export function sg(x) { return x < 0 ? " − " + n(-x) : " + " + n(x); }
export function par(x) { return x < 0 ? "(" + n(x) + ")" : n(x); }
export function nz(a, b) { let v; do { v = R(a, b); } while (!v); return v; }
export function tbl(head, rows) {
  return '<table class="t pt-t"><tr>' + head.map(h => "<th>" + h + "</th>").join("") + "</tr>" + rows.map(r => "<tr>" + r.map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</table>";
}
export function isPrime(p) { if (p < 2) return false; for (let i = 2; i * i <= p; i++) if (p % i === 0) return false; return true; }
export function grad(x) { return n(x) + "°"; }
export function xs(v) { return { t: "num", v: String(v), var: "x" }; }
export function data(k, lo, hi) { const a = []; for (let i = 0; i < k; i++) a.push(R(lo, hi)); return a; }
export const NAMN = ["Ida", "Ola", "Sara", "Jonas", "Emma", "Noah", "Ingrid", "Elias", "Nora", "Filip", "Maja", "Aksel", "Tiril", "Sander", "Ylva", "Mats"];
