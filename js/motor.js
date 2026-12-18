// SPDX-License-Identifier: MIT
import * as __oppgavemeta from "./lareplan.js";
import * as __nye from "./oppgaver-3.js";
import * as __pensum from "./oppgaver-2.js";
import * as __haust from "./oppgaver-1.js";
import * as __hjelp from "./kjerne.js";
import * as __retting from "./kjerne.js";
import * as __rng from "./kjerne.js";
// Innhald: js/tasks/register.js (v6.1), js/tasks/nokkel.js, js/tasks/historikk.js, js/tasks/fleirval.js, js/tasks/motor.js (generatorkontrakt), js/content/kontekstbank.js
import { OPPGAVEBANK, OPPGAVEMENGD, TRINN, VANSKE } from "./config.js";
import { rett, lagRng, normaliser, tolk, rekn, verdi, fmtTal } from "./kjerne.js";
// ===== MODUL: js/tasks/register.js =====
const __register = (() => {
/* Register over alle oppgåvetypar i felles format.
 * Kvar type: { id, kapittel, namn, kalkulator, niva, lag(rng) }.
 * lag(rng) returnerer { sporsmal, uttrykk, kode, tabell, figur, svar, retting, fasit, metode, hint, typiskeFeil }. */
const { G } = __haust;
const { SK } = __pensum;
const { NYE, NY7, GEN7 } = __nye;
const { brukRng } = __hjelp;
const { lagRng, nyttFro } = __rng;
const { META } = __oppgavemeta;
const { rett } = __retting;

const GEN = {};
Object.keys(G).forEach(id => { GEN[id] = G[id]; });
SK.forEach(s => { GEN[s.id] = s.gen; });
NYE.forEach(s => { GEN[s.id] = s.gen; });
NY7.forEach(s => { GEN[s.id] = s.gen; });

/* Typografi i tekst som blir vist: ekte minusteikn og «x» i staden for «1x». Rører ikkje kode. */
function typo(s) {
  if (s == null) return s;
  return String(s).replace(/(^|[\s(=:,>])-(?=\d|[a-zæøå<])/g, "$1−").replace(/([−+]\s)1(?=[a-zæøå](?![a-zæøå]))/g, "$1");
}
function tilFormat(id, v, fro) {
  return {
    id, fro, sporsmal: typo(v.q), uttrykk: typo(v.m || ""), kode: v.code || null, tabell: v.tabell || null, figur: v.fig || null,
    svar: typo(v.a), retting: v.c, fasit: v.ty, metode: typo(v.how), hint: typo(v.h || null), prosentsvar: /%/.test(String(v.a)),
    // Typiske feil som tilfeldigvis er lik det rette svaret, blir fjerna (elles kunne ei feil forklaring dukke opp).
    typiskeFeil: (v.w || []).filter(w => isFinite(w[0]) && !rett(v.c, String(w[0])).ok),
    steg: Array.isArray(v.steg) ? v.steg : null, delsporsmal: Array.isArray(v.del) ? v.del : null, samansett: Array.isArray(v.del)
  };
}
/** PROMPT 5: trinn 7 bruker trinnvarianten (GEN7) når han finst. For alle andre trinn blir GEN brukt som før (10. trinn uendra). */
function kjor(id, rng, trinn) {
  /* v9.2: 8. trinn bruker trinnvarianten (GEN7, med PARAM8) for typar som har han. 9. og 10. trinn bruker GEN (uendra). */
  const gml = brukRng(rng), g = (trinn === 7 || trinn === 8) && GEN7[id] ? GEN7[id] : GEN[id];
  if (trinn === 8 && GEN7[id]) __nye.settParamTrinn(8);
  try { return g(); } finally { brukRng(gml); __nye.settParamTrinn(7); }
}
const OPPGAVETYPAR = Object.keys(META).filter(id => GEN[id]).map(id => {
  const m = META[id];
  return { id, kapittel: m[1], namn: m[0], niva: m[2], kalkulator: !!m[3], samansett: m[4] === "s", lag: rng => tilFormat(id, kjor(id, rng), null) };
});
const TYPE = {}; OPPGAVETYPAR.forEach(t => { TYPE[t.id] = t; });
function harGenerator(id) { return !!GEN[id]; }
function alleGeneratorId() { return Object.keys(GEN); }

/** Lagar oppgåva for eit gitt frø. Same frø gir same oppgåve. Kastar ikkje: returnerer null ved feil. */
/** Typar som har ein eigen trinnvariant for 7. trinn. */
function harTrinnvariant(id) { return !!GEN7[id]; }
function lagMedFro(id, fro, trinn) {
  if (!GEN[id]) return null;
  try { const v = kjor(id, lagRng(fro), trinn); if (!v || !v.c) return null; return tilFormat(id, v, fro); } catch (e) { return null; }
}
/** Lagar ei ny oppgåve. «unngå» er eit sett med fingeravtrykk som ikkje skal kome att. */
function lagNy(id, unnga) {
  let siste = null;
  for (let k = 0; k < 40; k++) {
    const fro = nyttFro(), v = lagMedFro(id, fro); if (!v) continue;
    siste = v; v.fingeravtrykk = fingeravtrykk(v);
    if (!unnga || !unnga.has(v.fingeravtrykk)) return v;
  }
  return siste;
}
function fingeravtrykk(v) {
  const s = v.id + "|" + String(v.sporsmal).replace(/<[^>]+>/g, "") + "|" + String(v.uttrykk).replace(/<[^>]+>/g, "") + "|" + (v.kode || "") + "|" + (v.tabell || "") + "|" + (v.figur || "");
  let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36);
}

return {OPPGAVETYPAR, TYPE, harGenerator, alleGeneratorId, lagMedFro, lagNy, fingeravtrykk, harTrinnvariant};
})();
export const OPPGAVETYPAR = __register.OPPGAVETYPAR;
export const TYPE = __register.TYPE;
export const harGenerator = __register.harGenerator;
export const alleGeneratorId = __register.alleGeneratorId;
export const lagMedFro = __register.lagMedFro;
export const lagNy = __register.lagNy;
export const fingeravtrykk = __register.fingeravtrykk;
export const harTrinnvariant = __register.harTrinnvariant;

// ===== MODUL: js/tasks/nokkel.js =====
// Kanonisk oppgåvenøkkel: hash av (type-ID, mal-ID, trinn, normaliserte tal, rett svar).
// Ikkje med: namn, kontekstord, rekkjefølgje på alternativ eller formuleringsvariant.
// Tala blir sorterte (multimengd), så kommutative omskrivingar (3 + 5 og 5 + 3) får same nøkkel.
// Svaret er med, så «8 − 3» og «3 − 8» får ulik nøkkel. Mal-ID kjem frå skjelettet av det matematiske uttrykket.
export function h32(s) { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }
function reinTekst(s) { return String(s == null ? "" : s).replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\u2212/g, "-").replace(/\u00a0/g, ""); }
export function talAv(s) { return (reinTekst(s).replace(/(\d)\s(?=\d{3}\b)/g, "$1").match(/-?\d+(?:[.,]\d+)?/g) || []).map(x => String(+x.replace(",", "."))); }
export function malIdAv(o) { const sk = reinTekst(o.uttrykk).replace(/-?\d+(?:[.,]\d+)?/g, "#").replace(/\s+/g, "").replace(/[a-zæøå]{3,}/gi, "w"); return h32((o.retting && o.retting.t || "") + "|" + sk); }
export function svarNokkel(o) { const f = Array.isArray(o.fasit) ? o.fasit.join(";") : o.fasit; return String(f == null ? "" : f).replace(/\s+/g, "").toLowerCase(); }
/** Figurgeometri og tal i etikettar inngår (deterministisk frå parametrane). Ord og mellomrom (kontekst) i figuren inngår ikkje. */
export function figurHash(fig) { if (!fig) return ""; return h32(String(fig).replace(/aria-label="[^"]*"/g, "").replace(/>[^<]*</g, m => m.replace(/[^\d.,\-\u2212<>]/g, ""))); }
export function figurEtikettTal(fig) { return (String(fig || "").match(/<text[^>]*>([^<]*)<\/text>/g) || []).map(t => t.replace(/<[^>]+>/g, "")).join(" "); }
export function nokkelgrunnlag(o, trinn) { return { malId: malIdAv(o), tal: talAv(o.sporsmal + " " + o.uttrykk + " " + (o.kode || "") + " " + (o.tabell || "") + " " + figurEtikettTal(o.figur)).sort(), fig: figurHash(o.figur), svar: svarNokkel(o), trinn: trinn || 10 }; }
export function nokkel(o, trinn) { const g = o.nokkelgrunnlag || nokkelgrunnlag(o, trinn); return h32(o.id + "|" + g.malId + "|" + g.trinn + "|" + g.tal.join(",") + "|" + (g.fig || "") + "|" + g.svar); }
/** Nær-duplikat: same tal-multimengd i same type, uavhengig av svar og mal. */
export function naerNokkel(o, trinn) { const g = o.nokkelgrunnlag || nokkelgrunnlag(o, trinn); return h32(o.id + "|n|" + g.tal.join(",") + "|" + (g.fig || "")); }

// ===== MODUL: js/tasks/motor.js =====
/** Frø per trinn: trinn inngår i determinismen. */
export const FROSALT = { 7: 0x9e3779b9, 8: 0x7f4a7c15, 9: 0x3c6ef372 }; /* v9.2: eige frørom per trinn; 10. trinn har ingen salt (uendra) */
export function froFor(fro, trinn) { return (Math.imul((fro >>> 0) ^ (FROSALT[trinn] || 0), 2246822519) >>> 0) || 1; }
/** Generatorkontrakt: lag(frø, trinn) → oppgåve eller null. Feil i ein generator stoppar aldri økta. */
export function lag(id, fro, trinn, vanske) {
  trinn = trinn || TRINN.standard;
  if (vanske !== undefined && vanske !== null) return lagVanske(id, fro, trinn, vanske); /* v9.0 (2c): vanskegrad er ei eiga grein; utan vanske er alt uendra (AK9) */
  const t = TYPE[id]; if (!t) return null;
  if (t.niva > (TRINN.maksNivaPerTrinn[trinn] || 3)) return null;
  const o = lagMedFro(id, froFor(fro, trinn), trinn); if (!o) return null;
  if (/NaN|undefined|Infinity/.test(String(o.sporsmal) + o.uttrykk + o.svar + o.metode)) return null;
  o.fro = fro; o.trinn = trinn; o.malId = malIdAv(o); o.kladdAnbefalt = !!(t.kalkulator || t.niva >= 2);
  o.nokkelgrunnlag = nokkelgrunnlag(o, trinn); o.nokkel = nokkel(o, trinn); o.naer = naerNokkel(o, trinn);
  return o;
}

// ===== MODUL: js/tasks/vanskegrad.js (v9.0 økt 2c) =====
// Vanskegrad A (grunnleggjande), B (middels) og C (krevjande). Alle oppgåver på A, B og C skal kunne løysast i hovudet (AK17).
// Kvar vanskegrad er ei eiga grein med eigne frø: lag(id, frø, trinn, vanske) prøver frø i greina til generatoren gir ei oppgåve
// som (1) har reknemetadata (kladd: reknesteg og mellomresultat), (2) oppfyller kladdefri-kriteriet og (3) ligg i bandet for vanskegrada.
// Kallet utan vanske er uendra (AK9). Metadata blir laga av skjemaet for typen (KLADDSKJEMA) eller frå uttrykket i oppgåva.
export const VANSKAR = ["A", "B", "C"];
export const VANSKE_STANDARD = VANSKE.standard;
export const VANSKE_NAMN = { A: "grunnleggjande", B: "middels", C: "krevjande" };
const VSALT = { A: 0x41a7c3e1, B: 0x5b2e9d47, C: 0x6c3f1a29 };
export const VANSKE_FORSOK = VANSKE.forsok;
/** Grenser for kladdefri (AK17), frå config (VANSKE.hovudrekning). Runde tal: eitt gjeldande siffer (7, 20, 0,5, 300) eller rundeEkstra. */
export const KLADDFRI = VANSKE.hovudrekning;
/** Band for vanskegrad (startverdiar i config, kalibrerte mot generatorane i 2c, ikkje mot elevdata).
 *  Poeng = (nivå i META − 1) + (steg − 1) + storleik (2 siffer 0,5, 3 siffer 1) + 0,5 for negative tal, desimaltal, brøk og omgjering. */
export const VANSKEBAND = { A: [-1, VANSKE.band.A], B: [VANSKE.band.A, VANSKE.band.B], C: [VANSKE.band.B, 99] };
export function bandAv(poeng) { return poeng <= VANSKEBAND.A[1] ? "A" : poeng <= VANSKEBAND.B[1] ? "B" : "C"; }

/* ---- rasjonale tal [p, q], q > 0, forkorta ---- */
function gcdQ(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; }
function Q(p, q) { q = q === undefined ? 1 : q; if (!Number.isFinite(p) || !Number.isFinite(q) || q === 0) return null; if (q < 0) { p = -p; q = -q; } const g = gcdQ(p, q); return [p / g, q / g]; }
function Qdes(s) { s = String(s).replace(",", "."); const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(s); if (!m) return null; const d = m[3] || ""; return Q((m[1] ? -1 : 1) * +(m[2] + d), 10 ** d.length); }
const Qadd = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), Qsub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const Qmul = (a, b) => Q(a[0] * b[0], a[1] * b[1]), Qdiv = (a, b) => b[0] === 0 ? null : Q(a[0] * b[1], a[1] * b[0]);
const Qeq = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
function Qpow(a, e) { if (!Number.isInteger(e) || Math.abs(e) > 12) return null; let r = [1, 1]; for (let i = 0; i < Math.abs(e); i++) r = Qmul(r, a); return e < 0 ? Qdiv([1, 1], r) : r; }
/** Avrunding til plassverdien b (0,1, 1, 10, 1000 …), halvparten opp (bort frå 0). */
function Qrund(a, b) { const v = a[0] / a[1], p = b[0] / b[1]; if (!(p > 0)) return null; const k = Math.sign(v) * Math.floor(Math.abs(v) / p + 0.5 + 1e-9); return Qinn(+(k * p).toPrecision(12)); }
function Qsqrt(a) { if (a[0] < 0) return null; const p = Math.round(Math.sqrt(a[0])), q = Math.round(Math.sqrt(a[1])); return p * p === a[0] && q * q === a[1] ? Q(p, q) : null; }
function terminerer(a) { let q = a[1]; while (q % 2 === 0) q /= 2; while (q % 5 === 0) q /= 5; return q === 1; }
/** Talet som tekst for metadata: desimaltal når det terminerer, elles «p/q». */
function Qut(a, brok) { if (!a) throw new Error("tal"); if (brok || !terminerer(a)) return a[0] + "/" + a[1]; return +(a[0] / a[1]).toPrecision(12); }
const erBrok = x => typeof x === "string" && x.indexOf("/") > 0;
function Qinn(x) { if (Array.isArray(x)) return Q(x[0], x[1]); if (typeof x === "number") return Qdes(String(+x.toPrecision(12)).indexOf("e") >= 0 ? x.toFixed(10) : String(+x.toPrecision(12))); const m = /^(-?\d+)\/(\d+)$/.exec(String(x)); return m ? Q(+m[1], +m[2]) : Qdes(x); }
/** Gjeldande siffer i eit desimaltal (runde heile tal som 1 200 har 2). Brøkar: største av teljar og nemnar. */
function siffer(a, somBrok) {
  if (somBrok || !terminerer(a)) return Math.max(siffer([Math.abs(a[0]), 1]), siffer([a[1], 1]));
  let s = String(Math.abs(a[0] / a[1]).toFixed(10)).replace(/0+$/, "").replace(/\.$/, "");
  if (s.indexOf(".") >= 0) s = s.replace(".", "").replace(/^0+/, ""); else s = s.replace(/^0+/, "").replace(/0+$/, "");
  return Math.max(1, s.length);
}
function lettFaktor(a, somBrok) {
  const v = Math.abs(a[0] / a[1]);
  if (!somBrok && terminerer(a)) return siffer(a) === 1 || KLADDFRI.rundeEkstra.some(r => Math.abs(r - v) < 1e-9);
  return Math.abs(a[0]) <= 9 && a[1] <= 12; /* brøk med eittsifra teljar og nemnar ≤ 12, til dømes 3/4 */
}

/* ---- uttrykk i oppgåveteksten → tre → reknesteg ---- */
/** Gjer HTML-uttrykket om til rein tekst. Brøkstrek med heile tal blir brøkliteral [p|q], blanda tal {h|p|q}. */
export function reintUttrykk(html) {
  let s = String(html == null ? "" : html).replace(/<\/?(i|b|em|strong)>/g, "").replace(/°/g, "");
  for (let i = 0; i < 4; i++) s = s.replace(/<span class="ovf"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, (m, a, b) => /^\s*\d+\s*$/.test(a) && /^\s*\d+\s*$/.test(b) ? "[" + a.trim() + "|" + b.trim() + "]" : "((" + a + ")/(" + b + "))");
  s = s.replace(/<sup>([^<]*)<\/sup>/g, "^($1)").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&thinsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  s = s.replace(/[\u2212\u2013]/g, "-").replace(/[·×]/g, "*").replace(/:/g, "/").replace(/(\d)[\s\u00a0\u202f\u2009](?=\d{3}(?!\d))/g, "$1");
  s = s.replace(/(\d+)\s+\[(\d+)\|(\d+)\]/g, "{$1|$2|$3}");
  s = s.replace(/(\d),(\d)/g, "$1.$2").replace(/(\d+(?:\.\d+)?)\s*%/g, "($1%)");
  return s.replace(/\s+/g, " ").trim();
}
/** Tolkar eit reint uttrykk (berre tal, + − · : ^ √ og parentesar). Returnerer tre eller null. */
function tolkUttrykk(s) {
  const t = []; let i = 0; s = String(s).replace(/\s+/g, "");
  while (i < s.length) {
    const c = s[i]; let m;
    if ((m = /^\{(\d+)\|(\d+)\|(\d+)\}/.exec(s.slice(i)))) { t.push({ k: "tal", v: Q(+m[1] * +m[3] + +m[2], +m[3]), blanda: true, tekst: [+m[1], +m[2], +m[3]] }); i += m[0].length; continue; }
    if ((m = /^\[(\d+)\|(\d+)\]/.exec(s.slice(i)))) { t.push({ k: "tal", v: Q(+m[1], +m[2]), brok: [+m[1], +m[2]] }); i += m[0].length; continue; }
    if ((m = /^\d+(?:\.\d+)?%/.exec(s.slice(i)))) { t.push({ k: "tal", v: Qdiv(Qdes(m[0].slice(0, -1)), [100, 1]), prosent: true }); i += m[0].length; continue; }
    if ((m = /^\d+(?:\.\d+)?/.exec(s.slice(i)))) { t.push({ k: "tal", v: Qdes(m[0]) }); i += m[0].length; continue; }
    if ("+-*/^()√".indexOf(c) >= 0) { t.push({ k: c }); i++; continue; }
    return null;
  }
  let p = 0; const se = () => t[p], ta = k => (t[p] && t[p].k === k ? t[p++] : null);
  function uttr() { let a = ledd(); if (!a) return null; for (;;) { const o = ta("+") || ta("-"); if (!o) return a; const b = ledd(); if (!b) return null; a = { k: o.k, a, b }; } }
  function ledd() { let a = unaer(); if (!a) return null; for (;;) { const o = ta("*") || ta("/"); if (!o) return a; const b = unaer(); if (!b) return null; a = { k: o.k, a, b }; } }
  function unaer() { if (ta("-")) { const a = unaer(); return a ? { k: "neg", a } : null; } if (ta("√")) { const a = unaer(); return a ? { k: "√", a } : null; } return pot(); }
  function pot() { const a = atom(); if (!a) return null; if (ta("^")) { const b = unaer(); return b ? { k: "^", a, b } : null; } return a; }
  function atom() { if (ta("(")) { const a = uttr(); return a && ta(")") ? a : null; } const x = se(); if (x && x.k === "tal") { p++; return x; } return null; }
  const tre = uttr(); return tre && p === t.length ? tre : null;
}
/** Reknesteg frå eit tre (post-order). Forteikn på eit tal er ikkje eit steg. Returnerer { ops, verdi, omgj, brok } eller null. */
function stegFraTre(tre) {
  const ops = []; let omgj = 0, brok = false;
  function ev(n) {
    if (n.k === "tal") { if (n.blanda) omgj++; if (n.brok || n.blanda) brok = true; return { v: n.v, b: !!(n.brok || n.blanda) }; }
    if (n.k === "neg") { const a = ev(n.a); return a && { v: Q(-a.v[0], a.v[1]), b: a.b }; }
    if (n.k === "√") { const a = ev(n.a); const r = a && Qsqrt(a.v); if (!r) return null; ops.push({ o: "√", a: Qut(a.v, a.b), r: Qut(r, a.b) }); return { v: r, b: a.b }; }
    const A = ev(n.a), B = ev(n.b); if (!A || !B) return null; const a = A.v, b = B.v;
    let r = null, o = n.k;
    if (o === "+") r = Qadd(a, b); else if (o === "-") { r = Qsub(a, b); o = "−"; } else if (o === "*") { r = Qmul(a, b); o = "·"; } else if (o === "/") { r = Qdiv(a, b); o = ":"; } else if (o === "^") { if (b[1] !== 1) return null; r = Qpow(a, b[0]); }
    if (!r) return null; const rb = (A.b || B.b) && o !== "^" ? true : A.b && o === "^";
    ops.push({ o, a: Qut(a, A.b), b: Qut(b, B.b), r: Qut(r, rb) }); return { v: r, b: rb };
  }
  const v = ev(tre); return v ? { ops, verdi: v.v, omgj, brok } : null;
}
/** Reknesteg for eit reint uttrykk (tekst). */
export function stegForUttrykk(s) { const t = tolkUttrykk(reintUttrykk(s)); return t ? stegFraTre(t) : null; }

/** Fasiten som rasjonalt tal (num, frac, any, «x = 13»), eller null når svaret ikkje er eitt tal. */
export function fasitVerdi(o) {
  const c = o && o.retting; if (!c) return null;
  const fra = c => c.t === "num" ? Qinn(String(c.v)) : c.t === "frac" ? Qinn(String(c.v)) : c.t === "any" && Array.isArray(c.a) ? fra(c.a[0]) : null;
  const v = fra(c); if (v) return v;
  const m = /^[a-z]\s*=\s*(-?[\d.,]+(?:\/\d+)?)$/i.exec(String(o.fasit || "").replace(/\s+/g, "")); return m ? Qinn(m[1].replace(",", ".")) : null;
}
/** Alle tal i oppgåveteksten (spørsmål, uttrykk, tabell, figuretikettar, kode). Brøkar som p/q blir både brøk og teljar/nemnar. */
export function tekstTal(o) {
  const s = reintUttrykk([o.sporsmal, o.uttrykk, o.tabell, o.kode, figurEtikettTal(o.figur)].filter(Boolean).join(" ; "));
  const ut = []; (s.match(/\{\d+\|\d+\|\d+\}|\[\d+\|\d+\]|\d+(?:\.\d+)?/g) || []).forEach(x => {
    let m; if ((m = /^\{(\d+)\|(\d+)\|(\d+)\}$/.exec(x))) { ut.push(Q(+m[1] * +m[3] + +m[2], +m[3]), Q(+m[1]), Q(+m[2], +m[3]), Q(+m[2]), Q(+m[3])); return; }
    if ((m = /^\[(\d+)\|(\d+)\]$/.exec(x))) { ut.push(Q(+m[1], +m[2]), Q(+m[1]), Q(+m[2])); return; } ut.push(Qdes(x));
  });
  return ut.filter(Boolean);
}

/** Tala i fasiten når svaret ikkje er eitt tal (uttrykk, lister, koordinatar, potensar). Eksponentar (², ³) er ikkje med. */
export function svarTal(o) {
  const c = o.retting; if (c && c.t === "choice" && Array.isArray(c.oh)) return (reintUttrykk(String(c.oh[c.k])).replace(/\[(\d+)\|(\d+)\]/g, "$1 $2").match(/\d+(?:\.\d+)?/g) || []).map(Qdes).filter(Boolean);
  const f = Array.isArray(o.fasit) ? o.fasit.join(" ; ") : String(o.fasit == null ? "" : o.fasit);
  return (f.replace(/[²³]/g, "").replace(/\^\(?-?\d+\)?/g, "").replace(/,(\d)/g, ".$1").match(/\d+(?:\.\d+)?/g) || []).map(Qdes).filter(Boolean);
}
/** Vurderer metadata mot kladdefri-kriteriet (AK17) og gir poeng for vanskegrad. Same reglar som den uavhengige testen.
 *  m: { ops: [{o, a, b, r, valt}], omgj, ingenRekning, svar }. o: oppgåva. niva: META-nivået til typen.
 *  Operasjonar: + − · : ^ √, «/» (set opp ein brøk) og «≈» (avrund til plassverdien b). valt: divisor eleven vel sjølv (2–12, går opp). */
export function vurderKladd(m, o, niva) {
  if (!m || !Array.isArray(m.ops)) return { ok: false, grunn: "manglar metadata" };
  const ops = m.ops; if (ops.length > KLADDFRI.maksSteg) return { ok: false, grunn: "for mange steg" };
  if (!ops.length && !m.ingenRekning) return { ok: false, grunn: "ingen steg" };
  if (/\bteikn(a|e)?\s+(opp|ein|eit|inn|grafen|figuren)|oppstilling|still opp/i.test(String(o.sporsmal || ""))) return { ok: false, grunn: "må teiknast" };
  const abs = v => [Math.abs(v[0]), v[1]], kjende = tekstTal(o).map(abs), brukte = [];
  const har = v => { const a = abs(v); return kjende.some(k => Qeq(k, a)) || KLADDFRI.konstantar.some(c => Qeq([c, 1], a)) || kjende.some(k => Qeq(Qdiv(k, [100, 1]), a) || Qeq(Qmul(k, [100, 1]), a)); };
  let omgj = m.omgj || 0, neg = false, des = false, brok = !!m.brok, maks = 1;
  for (const op of ops) {
    const a = Qinn(op.a), b = op.b === undefined || op.b === null ? null : Qinn(op.b), r = Qinn(op.r), ab = erBrok(op.a), bb = erBrok(op.b), rb = erBrok(op.r);
    if (!a || !r || (op.o !== "√" && !b)) return { ok: false, grunn: "ugyldig tal" };
    const fasit = op.o === "+" ? Qadd(a, b) : op.o === "−" ? Qsub(a, b) : op.o === "·" ? Qmul(a, b) : op.o === ":" || op.o === "/" ? Qdiv(a, b) : op.o === "^" ? (b[1] === 1 ? Qpow(a, b[0]) : null) : op.o === "√" ? Qsqrt(a) : op.o === "≈" ? Qrund(a, b) : null;
    if (!Qeq(fasit, r)) return { ok: false, grunn: "feil mellomresultat" };
    const valt = op.valt && op.o === ":" && b[1] === 1 && b[0] >= 2 && b[0] <= 12, valtA = op.valt && op.o === "/" && a[1] === 1 && a[0] >= 1 && a[0] <= 12;
    if ((!har(a) && !valtA) || (b && op.o !== "^" && op.o !== "≈" && !valt && !har(b))) return { ok: false, grunn: "tal utan opphav" };
    kjende.push(abs(r)); if (b) brukte.push(abs(b)); brukte.push(abs(a));
    const s = siffer(r, rb); if (s > KLADDFRI.maksSiffer) return { ok: false, grunn: "for mange siffer" }; maks = Math.max(maks, s);
    if (op.o === "·" && !lettFaktor(a, ab) && !lettFaktor(b, bb)) return { ok: false, grunn: "tung gonging" };
    if (op.o === ":" && !lettFaktor(b, bb) && !valt) return { ok: false, grunn: "tung deling" };
    if (op.o === "/" && (a[1] !== 1 || b[1] !== 1)) return { ok: false, grunn: "brøk av desimaltal" };
    if (op.o === "^" && !(Math.abs(a[0]) === 10 && a[1] === 1 || Math.abs(b[0]) <= 3 && (Math.abs(a[0]) <= 12 && a[1] <= 12 || lettFaktor(a, ab)) || Math.abs(a[0]) <= 3 && a[1] <= 3 && Math.abs(b[0]) <= 5)) return { ok: false, grunn: "tung potens" };
    if (op.o === "√" && !(Math.abs(r[0]) <= 15 && r[1] <= 15 || lettFaktor(r, rb))) return { ok: false, grunn: "tung rot" };
    if ((op.o === "+" || op.o === "−") && (ab || bb)) {
      const qa = ab ? a[1] : 1, qb = bb ? b[1] : 1, L = qa / gcdQ(qa, qb) * qb;
      if (L > KLADDFRI.maksFellesnemnar) return { ok: false, grunn: "stor fellesnemnar" };
      omgj += (qa !== L && qa !== 1 ? 1 : 0) + (qb !== L && qb !== 1 ? 1 : 0);
    }
    if (ab || bb || rb || op.o === "/") brok = true;
    [a, b, r].forEach(x => { if (!x) return; if (x[0] < 0) neg = true; if (terminerer(x) && x[1] > 1 && !(ab || bb || rb)) des = true; });
  }
  if (omgj > KLADDFRI.maksOmgjering) return { ok: false, grunn: "for mange omgjeringar" };
  const fv = fasitVerdi(o), siste = ops.length ? Qinn(ops[ops.length - 1].r) : null;
  if (fv && siste && !Qeq(siste, fv) && !(m.svar !== undefined && Qeq(Qinn(m.svar), fv))) return { ok: false, grunn: "endar ikkje i fasit" };
  if (m.svar !== undefined && !(Qeq(siste, Qinn(m.svar)) || String(m.svar).split("/").every(x => kjende.some(k => Qeq(k, abs(Qinn(x))))))) return { ok: false, grunn: "svar utan opphav" };
  if (fv && !ops.length && !har(fv)) return { ok: false, grunn: "svaret står ikkje i oppgåva" };
  if (!fv) { const kj = kjende.concat(brukte); if (!svarTal(o).every(x => kj.some(k => Qeq(k, x)) || KLADDFRI.konstantar.some(c => Qeq([c, 1], x)))) return { ok: false, grunn: "svartal utan opphav" }; }
  if (fv && siffer(fv) > KLADDFRI.maksSiffer) return { ok: false, grunn: "svaret har for mange siffer" };
  if (fv) { maks = Math.max(maks, siffer(fv)); if (fv[0] < 0) neg = true; }
  const poeng = Math.max(0, (niva || 1) - 1) + Math.max(0, ops.length - 1) + (maks >= 3 ? 1 : maks === 2 ? 0.5 : 0) + (neg ? 0.5 : 0) + (des ? 0.5 : 0) + (brok ? 0.5 : 0) + (omgj ? 0.5 : 0);
  return { ok: true, poeng, steg: ops.length };
}

/* ---- metadata (kladd) for ei oppgåve ---- */
const erTalSeg = s => /^-?\d+(?:\.\d+)?$/.test(s) || /^\[\d+\|\d+\]$/.test(s) || /^-?\(?\[\d+\|\d+\]\)?$/.test(s);
/** Reknesteg frå løysingsstega til generatoren (lina «uttrykk = tal»). Brukt når typen ikkje har eige skjema. */
function stegFraLosning(steg) {
  if (!Array.isArray(steg)) return null;
  const linjer = []; steg.forEach(l => { l = String(l); if (/^Svar:/.test(l)) return; if (/^\s*=/.test(l) && linjer.length) linjer[linjer.length - 1] += " " + l; else linjer.push(l); });
  const ops = []; let omgj = 0, brok = false;
  for (let i = 0; i < linjer.length; i++) {
    let l = reintUttrykk(linjer[i]).replace(/^[a-z]\s*[=<>]\s*/i, "");
    if (i + 1 < linjer.length && !/=/.test(l) && /[-+*/]/.test(l)) { const nx = reintUttrykk(linjer[i + 1]).replace(/^[a-z]\s*[=<>]\s*/i, ""); if (erTalSeg(nx.replace(/\s/g, ""))) { l = l + " = " + nx; i++; } }
    const seg = l.split(/=|≈/).map(x => x.trim());
    for (let j = 1; j < seg.length; j++) {
      if (!erTalSeg(seg[j].replace(/\s/g, "")) || !/[-+*/^√]/.test(seg[j - 1].replace(/^-/, ""))) continue;
      const t = tolkUttrykk(seg[j - 1]); if (!t) continue; const s = stegFraTre(t); if (!s) continue;
      const v = tolkUttrykk(seg[j]); const vv = v && stegFraTre(v); if (!vv || !Qeq(vv.verdi, s.verdi)) return null;
      s.ops.forEach(op => ops.push(op)); omgj += s.omgj; brok = brok || s.brok;
    }
  }
  return ops.length ? { ops, omgj, brok, kjelde: "losning" } : null;
}
/** Lineær side «ax + b» (berre éin variabel). Returnerer { a, b } som rasjonale tal, eller null. */
function linSide(s) {
  s = s.replace(/\s+/g, "").replace(/\(\(([a-z])\)\/\((\d+)\)\)/g, "[1|$2]$1").replace(/^\+/, "");
  if (!s) return null; const ledd = s.match(/[+-]?[^+-]+/g); if (!ledd) return null;
  let a = [0, 1], b = [0, 1], har = false;
  for (const l of ledd) {
    const m = /^([+-]?)(\[\d+\|\d+\]|\d+(?:\.\d+)?)?\*?([a-z])?$/.exec(l); if (!m || (!m[2] && !m[3])) return null;
    let v = m[2] ? (m[2][0] === "[" ? Q(+m[2].slice(1).split("|")[0], +m[2].slice(0, -1).split("|")[1]) : Qdes(m[2])) : [1, 1]; if (m[1] === "-") v = Q(-v[0], v[1]);
    if (m[3]) { a = Qadd(a, v); har = true; } else b = Qadd(b, v);
  }
  return { a, b, x: har };
}
/** Reknesteg for ei lineær likning eller ulikskap «ax + b = cx + d» slik ein løyser ho i hovudet. */
export function stegForLikning(uttrykk) {
  const s = reintUttrykk(uttrykk).replace(/&gt;|&lt;/g, ""), m = /^([^=<>≤≥]+)(=|<|>|≤|≥)([^=<>≤≥]+)$/.exec(s); if (!m) return null;
  const V = linSide(m[1]), H = linSide(m[3]); if (!V || !H || !(V.x || H.x)) return null;
  const ops = [], u = Qut, push = (o, a, b, r) => { ops.push({ o, a: u(a), b: u(b), r: u(r) }); return r; };
  let A = V.a, B = V.b, C = H.a, D = H.b;
  if (C[0] !== 0 && A[0] !== 0) { A = push("−", A, C, Qsub(A, C)); C = [0, 1]; }
  else if (A[0] === 0) { A = C; C = [0, 1]; const t = B; B = D; D = t; }
  let R = D; if (B[0] !== 0) R = B[0] > 0 ? push("−", D, B, Qsub(D, B)) : push("+", D, Q(-B[0], B[1]), Qsub(D, B));
  if (!(A[0] === 1 && A[1] === 1)) { if (A[0] === -1 && A[1] === 1) R = Q(-R[0], R[1]); else if (A[1] !== 1 && A[0] === 1) R = push("·", R, [A[1], 1], Qmul(R, [A[1], 1])); else R = push(":", R, A, Qdiv(R, A)); }
  return { ops, svar: u(R), kjelde: "likning" };
}
/* ---- skjema per oppgåvetype (v9.0 2c-2) ----
 * Kvart skjema skildrar korleis oppgåva kan løysast i hovudet: anten som eit uttrykk med tala frå oppgåva (som blir gjort om til
 * reknesteg), eller som ei liste med steg. Finst det fleire vegar, blir den første som endar i fasiten og er kladdefri, brukt.
 * Skjemaet les berre den viste oppgåva (tekst, uttrykk, tabell, figur) og fasiten. Typar utan skjema bruker uttrykket eller løysingsstega. */
const Ut = o => reintUttrykk(o.uttrykk || "");
const Sp = o => reintUttrykk(o.sporsmal || "");
const Tb = o => reintUttrykk((o.tabell || "") + " " + (o.kode || "") + " " + figurEtikettTal(o.figur));
const talI = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const brokI = s => (String(s).match(/\[\d+\|\d+\]/g) || []).map(x => x.slice(1, -1).split("|").map(Number));
const pa = x => (x < 0 ? "(" + x + ")" : String(x));
/** Eitt reknesteg. a og b: tal eller «p/q». Brøkdanning «/» og avrunding «≈» har eigne reglar. */
function St(op, a, b, ekstra) {
  const A = Qinn(a), B = b === undefined ? null : Qinn(b); let r = null;
  if (op === "+") r = Qadd(A, B); else if (op === "−") r = Qsub(A, B); else if (op === "·") r = Qmul(A, B); else if (op === ":" || op === "/") r = Qdiv(A, B);
  else if (op === "^") r = Qpow(A, B[0]); else if (op === "√") r = Qsqrt(A); else if (op === "≈") r = Qrund(A, B);
  if (!r) throw new Error("steg"); const br = op === "/" || ((erBrok(a) || erBrok(b)) && op !== "≈" && op !== "^") || (op === "^" && erBrok(a));
  const ut = { o: op, a, r: Qut(r, br) }; if (b !== undefined) ut.b = b; return Object.assign(ut, ekstra || {});
}
const Bq = (p, q) => p + "/" + q;
const meta = (ops, x) => Object.assign({ ops: ops.filter(Boolean), kjelde: "skjema" }, x || {});
const ingen = () => ({ ops: [], ingenRekning: true, kjelde: "skjema" });
/** Vel den første vegen som endar i fasiten og er kladdefri; elles den første som endar i fasiten. */
function velVeg(o, kand) {
  const fv = fasitVerdi(o), niva = TYPE[o.id] ? TYPE[o.id].niva : 1; let forste = null;
  for (const k of kand) {
    let m = null; try { m = typeof k === "function" ? k() : typeof k === "string" ? stegForUttrykk(k) : k; } catch (e) { m = null; }
    if (!m) continue; if (typeof k === "string") m.kjelde = "skjema";
    const siste = m.ops && m.ops.length ? Qinn(m.ops[m.ops.length - 1].r) : null;
    if (fv && siste && !Qeq(siste, fv) && !(m.svar !== undefined && Qeq(Qinn(m.svar), fv))) continue;
    if (!forste) forste = m; let v; try { v = vurderKladd(m, o, niva); } catch (e) { v = null; } if (v && v.ok) return m;
  }
  return forste;
}
function utanLikt(u) { return u.split("≠")[0].trim(); }
/** Innsetjing: «uttrykk i x» med x = v → reknesteg. */
function innset(uttr, x, v) { return stegForUttrykk(uttr.replace(/(\d)\s*([a-z])\b/g, "$1*$2").replace(new RegExp("\\b" + x + "\\b", "g"), "(" + v + ")").replace(/\*\*/g, "^")); }
/** Samle like ledd: koeffisientane per bokstav og konstantane blir lagde saman. */
function samle(u) {
  const ledd = u.replace(/\s+/g, "").replace(/^\+/, "").match(/[+-]?[^+-]+/g); if (!ledd) return null; const g = {};
  for (const l of ledd) { const m = /^([+-]?)(\d+(?:\.\d+)?)?([a-z](?:\^\(\d\))?)?$/.exec(l); if (!m || (!m[2] && !m[3])) return null; const v = (m[1] === "-" ? -1 : 1) * (m[2] ? +m[2] : 1); (g[m[3] || "_"] || (g[m[3] || "_"] = [])).push(v); }
  const ops = []; Object.keys(g).forEach(k => { const L = g[k]; let acc = L[0]; for (let i = 1; i < L.length; i++) { const nx = St(L[i] < 0 ? "−" : "+", acc, Math.abs(L[i])); ops.push(nx); acc = Qut(Qinn(nx.r)); } });
  return meta(ops);
}
/** Fordel k(ax ± b). */
function fordel(u) {
  const m = /^(-?\d*)\((-?\d*)\s*([a-z])\s*([+-])\s*(\d+)\)$/.exec(u.replace(/\s+/g, " ").replace(/\s*\(\s*/g, "(").replace(/\s*\)\s*/g, ")").trim()); if (!m) return null;
  const k = m[1] === "-" ? -1 : m[1] === "" ? 1 : +m[1], a = m[2] === "-" ? -1 : m[2] === "" ? 1 : +m[2], b = (m[4] === "-" ? -1 : 1) * +m[5];
  return meta([Math.abs(k) !== 1 && Math.abs(a) !== 1 ? St("·", k, a) : null, Math.abs(k) !== 1 ? St("·", k, b) : null], Math.abs(k) === 1 ? { ingenRekning: true } : {});
}
/** Kvadratsetningane (ax ± b)²: a², 2ab og b². */
function kvadrat(u) {
  const m = /^\((\d*)\s*[a-z]\s*([+-])\s*(\d+)\)\^\(2\)$/.exec(u.replace(/\s+/g, " ").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").trim()); if (!m) return null;
  const a = m[1] === "" ? 1 : +m[1], b = +m[3];
  return meta(a === 1 ? [St("·", 2, b), St("^", b, 2)] : [St("^", a, 2), St("·", 2, a), St("·", 2 * a, b), St("^", b, 2)]);
}
/** Enkel Python: tilordningar, if/else med samanlikning, éin funksjon med return, print. Løkker: null. */
function python(kode) {
  const L = String(kode || "").split("\n"), v = {}, f = {}, ops = []; if (/\b(for|while)\b/.test(kode)) return null;
  const ev = e => { let t = e.trim().replace(/\*\*/g, "^"); Object.keys(v).sort((a, b) => b.length - a.length).forEach(k => { t = t.replace(new RegExp("\\b" + k + "\\b", "g"), pa(v[k])); });
    const fk = /^([a-z]\w*)\((-?\d+(?:\.\d+)?)\)$/.exec(t); if (fk && f[fk[1]]) { const d = f[fk[1]]; t = d.uttr.replace(new RegExp("\\b" + d.p + "\\b", "g"), pa(+fk[2])); }
    if (/^-?\d+(\.\d+)?$/.test(t)) return +t; const s = stegForUttrykk(t.replace(/\*/g, "·")); if (!s) throw new Error("py"); s.ops.forEach(x => ops.push(x)); return +(s.verdi[0] / s.verdi[1]); };
  let hopp = null, ut = null;
  for (let i = 0; i < L.length; i++) {
    const l = L[i]; if (!l.trim()) continue; const inn = /^\s+/.test(l), t = l.trim();
    if (hopp !== null && inn) { if (hopp) continue; } else if (!inn) hopp = null;
    let m;
    if ((m = /^def ([a-z]\w*)\(([a-z]\w*)\):$/.exec(t))) { const r = /^\s+return (.+)$/.exec(L[i + 1] || ""); if (!r) return null; f[m[1]] = { p: m[2], uttr: r[1].replace(/\*\*/g, "^") }; i++; continue; }
    if ((m = /^if (.+?)\s*(<=|>=|<|>|==)\s*(.+):$/.exec(t))) { const a = ev(m[1]), b = ev(m[3]), ok = m[2] === "<" ? a < b : m[2] === ">" ? a > b : m[2] === "<=" ? a <= b : m[2] === ">=" ? a >= b : a === b; hopp = !ok; continue; }
    if (t === "else:") { hopp = hopp === null ? true : !hopp; continue; }
    if ((m = /^([a-z]\w*) = (.+)$/.exec(t))) { v[m[1]] = ev(m[2]); continue; }
    if ((m = /^print\((.+)\)$/.exec(t))) { ut = ev(m[1]); continue; }
    return null;
  }
  return ut === null ? null : meta(ops, { ingenRekning: !ops.length });
}
/** v9.1 (4b2): tolkar programmet i den viste koden (lister, for, if, print, + − *) og loggar reknestega eleven gjer. Trivielle steg (0 + x, 1 · x) er ikkje med. */
function progMeta(o) {
  const L = String(o.kode || "").split("\n").filter(l => l.trim()), env = {}, ops = []; let ut = null;
  const ev = e => { const t = e.match(/"[^"]*"|\d+(?:\.\d+)?|[^\W\d]\w*|<=|>=|==|!=|[-+*()<>\[\]]/g) || []; let p = 0;
    const prim = () => { const x = t[p++]; if (x === undefined) throw new Error("slutt"); if (x === "(") { const v = uttr(); p++; return v; } if (x === "-") return -prim(); if (/^\d/.test(x)) return +x; if (x[0] === '"') return x.slice(1, -1);
      let v = env[x]; if (v === undefined) throw new Error("ukjend"); while (t[p] === "[") { p++; const i = uttr(); p++; v = v[i]; } return v; };
    const ledd = () => { let v = prim(); while (t[p] === "*") { p++; const b = prim(); if (v !== 0 && b !== 0 && v !== 1 && b !== 1) ops.push(St("·", v, b)); v *= b; } return v; };
    const uttr = () => { let v = ledd(); while (t[p] === "+" || t[p] === "-") { const op = t[p++], b = ledd(); if (v !== 0 && b !== 0) ops.push(St(op === "+" ? "+" : "−", v, b)); v = op === "+" ? v + b : v - b; } return v; };
    const a = uttr(); if (/^(<=|>=|==|!=|<|>)$/.test(t[p] || "")) { const op = t[p++], b = uttr(); return op === "<" ? a < b : op === ">" ? a > b : op === "<=" ? a <= b : op === ">=" ? a >= b : op === "==" ? a === b : a !== b; } return a; };
  const ind = l => l.length - l.trimStart().length;
  const blokk = (a, b) => { for (let i = a; i < b; i++) { const l = L[i], t = l.trim(), n0 = ind(l); let m, j = i + 1; while (j < b && ind(L[j]) > n0) j++;
      if ((m = /^for (\w+) in (\w+):$/.exec(t))) { for (const v of env[m[2]]) { env[m[1]] = v; blokk(i + 1, j); } i = j - 1; }
      else if ((m = /^if (.+):$/.exec(t))) { if (ev(m[1])) blokk(i + 1, j); i = j - 1; }
      else if ((m = /^print\((.+)\)$/.exec(t))) ut = ev(m[1]);
      else if ((m = /^(\w+) = \[(.*)\]$/.exec(t))) env[m[1]] = JSON.parse("[" + m[2] + "]");
      else if ((m = /^(\w+) = (.+)$/.exec(t))) env[m[1]] = ev(m[2]);
      else throw new Error("ukjend linje"); } };
  blokk(0, L.length); if (typeof ut !== "number") return null;
  return meta(ops, { svar: ut, ingenRekning: !ops.length });
}
const NAER = (a, b) => Math.abs(a - b) < 1e-9;

export const KLADDSKJEMA = {
  /* ------------------------------------------------ h1 */
  "1.4": () => ingen(), "2.1": () => ingen(),
  "2.6": o => { const u = Ut(o), x = talI(u)[0], d = /to desimalar/.test(Sp(o)) ? 0.01 : /éin desimal/.test(Sp(o)) ? 0.1 : 1; return meta([St("≈", x, d)]); },
  "p.tal.avrund": o => { const u = Ut(o), sp = Sp(o);
    if (/overslag/i.test(sp)) { const [a, b] = talI(u); const ra = Math.abs(a) >= 10 ? Math.round(a / 10) * 10 : Math.round(a), rb = Math.abs(b) >= 10 ? Math.round(b / 10) * 10 : Math.round(b); return meta([St("≈", a, Math.abs(a) >= 10 ? 10 : 1), St("≈", b, Math.abs(b) >= 10 ? 10 : 1), St("·", ra, rb)]); }
    const x = talI(u)[0], m = /næraste\s*(\d+)/.exec(sp), d = m ? +m[1] : /to desimalar/.test(sp) ? 0.01 : /éin desimal/.test(sp) ? 0.1 : 1; return meta([St("≈", x, d)]); },
  "p.tal.prim": o => { let n = talI(Ut(o))[0]; const ops = []; for (let d = 2; d <= 12 && n > 1; ) { if (n % d === 0 && n / d > 1) { ops.push(St(":", n, d, { valt: true })); n /= d; } else d++; } return meta(ops); },
  "p.tal.sff": o => { const [a, b] = talI(Ut(o)).filter(x => x > 0), g = gcdQ(a, b), sp = Sp(o);
    if (/største felles faktor|størst/i.test(sp)) return meta([St(":", a, g, { valt: true }), St(":", b, g, { valt: true })], { svar: g });
    const l = a / g * b; return velVeg(o, [() => meta([St(":", a, g, { valt: true }), St("·", a / g, b)]), () => meta([St(":", b, g, { valt: true }), St("·", b / g, a)])]); },
  /* ------------------------------------------------ h2 */
  "3.1": o => { const sp = Sp(o) + " " + Ut(o), bk = brokI(sp), t = bk.length ? bk[0] : talI(sp).slice(0, 2); const [a, b] = t, g = gcdQ(a, b); return g === 1 ? ingen() : meta([St(":", a, g, { valt: g <= 12 }), St(":", b, g, { valt: g <= 12 })], { svar: Bq(a / g, b / g) }); },
  "3.2": o => { const u = Ut(o), bk = brokI(u), [a, b] = bk[0] || [], c = talI(u.split("=")[1] || "").filter(x => x > 0)[0]; if (!b || !c) return null;
    const qn = /\?\)\/\(/.test(u.replace(/\s/g, "")) || /\(\(\?\)/.test(u.replace(/\s/g, "")); const k = qn ? c / b : c / a; if (!Number.isInteger(k)) return null;
    return qn ? meta([St(":", c, b), St("·", a, k)]) : meta([St(":", c, a), St("·", b, k)]); },
  "3.3": o => { const bk = brokI(Ut(o)); if (bk.length < 2) return null; const [[a, b], [c, d]] = bk; return b === d ? ingen() : meta([St("·", a, d), St("·", c, b)], { ingenSvar: true }); },
  "3.4": o => { const x = talI(Ut(o))[0], des = (String(x).split(".")[1] || "").length, q = 10 ** des, p = Math.round(x * q), g = gcdQ(p, q); return g === 1 ? ingen() : meta([St(":", p, g, { valt: g <= 12 }), St(":", q, g, { valt: g <= 12 })], { svar: Bq(p / g, q / g) }); },
  "3.5": o => { const bk = brokI(Ut(o))[0]; return bk ? meta([St(":", bk[0], bk[1])]) : null; },
  "3.6": o => { const s = Sp(o) + " " + Ut(o), bk = brokI(s)[0], n = talI(s.replace(/\[\d+\|\d+\]/g, "")).filter(x => x > 0).pop(); if (!bk || !n) return null; return velVeg(o, [() => meta([St(":", n, bk[1]), St("·", n / bk[1], bk[0])]), () => meta([St("·", n, bk[0]), St(":", n * bk[0], bk[1])])]); },
  "3.8": o => { const bk = brokI(Ut(o))[0]; if (!bk) return null; const f = /centimeter|cm\b|cL/.test(Sp(o)) ? 100 : /mm|mL/.test(Sp(o)) ? 1000 : /dL|dm/.test(Sp(o)) ? 10 : 100; return velVeg(o, [() => meta([St(":", f, bk[1]), St("·", f / bk[1], bk[0])])]); },
  "4.7": o => stegForUttrykk(Ut(o)), "4.8": o => stegForUttrykk(utanLikt(Ut(o))),
  "p.brok.blanda": o => { const u = Ut(o), m = /^\{(\d+)\|(\d+)\|(\d+)\}$/.exec(u.trim()); if (m) return meta([St("·", +m[1], +m[3]), St("+", +m[1] * +m[3], +m[2])]); return stegForUttrykk(u); },
  "p.brok.del": o => { const s = Sp(o), bk = brokI(s)[0], n = talI(s.replace(/\[\d+\|\d+\]/g, "")).filter(x => x > 0); if (!bk || !n.length) return null; const N = n[n.length - 1];
    return velVeg(o, [() => meta([St(":", N, bk[1]), St("·", N / bk[1], bk[0])]), () => meta([St(":", N, bk[0]), St("·", N / bk[0], bk[1])]), () => meta([St(":", N, bk[1]), St("·", N / bk[1], bk[0]), St("−", N, N / bk[1] * bk[0])])]); },
  "p.brok.konv": o => { const u = Ut(o), sp = Sp(o), bk = brokI(u)[0], pr = /%/.test(u), x = talI(u)[0];
    if (bk) return velVeg(o, [() => meta([St(":", bk[0], bk[1])]), () => meta([St(":", bk[0], bk[1]), St("·", Qut(Qdiv([bk[0], 1], [bk[1], 1])), 100)]), () => meta([St(":", 100, bk[1]), St("·", 100 / bk[1], bk[0])])]);
    if (pr) { const P = Number.isInteger(x) ? [x, 100] : [Math.round(x * 10), 1000], g = gcdQ(P[0], P[1]); return velVeg(o, [() => meta([St(":", x, 100)]), () => g === 1 ? ingen() : meta([St(":", P[0], g, { valt: g <= 12 }), St(":", P[1], g, { valt: g <= 12 })], { svar: Bq(P[0] / g, P[1] / g) })]); }
    const des = (String(x).split(".")[1] || "").length, q = 10 ** des, p = Math.round(x * q), g = gcdQ(p, q); return velVeg(o, [() => meta([St("·", x, 100)]), () => g === 1 ? ingen() : meta([St(":", p, g, { valt: g <= 12 }), St(":", q, g, { valt: g <= 12 })], { svar: Bq(p / g, q / g) })]); },
  /* ------------------------------------------------ h3 */
  "5.1": o => meta([St(":", talI(Ut(o))[0], 100)]), "5.2": o => meta([St("·", talI(Ut(o))[0], 100)]),
  "5.3": o => { const t = talI(Sp(o) + " " + Ut(o)), p = t[0], N = t[1]; return velVeg(o, [() => meta([St("·", Qut(Qdiv([Math.round(p * 10), 1], [1000, 1])), N)]), () => meta([St(":", N, 100), St("·", N / 100, p)]), () => meta([St(":", N, 10), St("·", N / 10, p / 10)]), () => meta([St(":", p, 100), St("·", p / 100, N)])]); },
  "5.4": o => { const t = talI(Sp(o)), N = t[0], p = t[1], q = 100 - p; return velVeg(o, [() => meta([St("−", 100, p), St(":", N, 100), St("·", N / 100, q)]), () => meta([St("−", 100, p), St(":", q, 100), St("·", N, q / 100)]), () => meta([St(":", N, 100), St("·", N / 100, p), St("−", N, N / 100 * p)]), () => meta([St(":", N, 10), St("·", N / 10, p / 10), St("−", N, N / 10 * p / 10)])]); },
  "5.5": o => { const s = Sp(o) + " " + Ut(o), bk = brokI(s)[0], t = bk || talI(s).slice(0, 2), [a, b] = t; return velVeg(o, [() => meta([St(":", a, b), St("·", Qut(Qdiv([a, 1], [b, 1])), 100)]), () => meta([St(":", 100, b), St("·", 100 / b, a)]), () => meta([St("·", a, 100), St(":", a * 100, b)])]); },
  "5.6": o => { const t = talI(Sp(o)); return meta([St("−", t[1], t[0])]); },
  "12.1": o => { const p = talI(Sp(o))[0]; return meta([St(":", p, 100), St("+", 1, Qut(Qdiv(Qinn(p), [100, 1])))]); },
  "12.2": o => { const p = talI(Sp(o))[0]; return meta([St(":", p, 100), St("−", 1, Qut(Qdiv(Qinn(p), [100, 1])))]); },
  "12.3": o => stegForUttrykk(Ut(o)), "12.4": o => stegForUttrykk(Ut(o)),
  "12.8": o => { const t = talI(Sp(o)), [p1, p2] = t, a = /aukar med \(?\d/.test(Sp(o).split("og")[0]) ? 1 : -1, b = /minkar så|nedgang/.test(Sp(o).split("og")[1] || "") ? -1 : 1; const f1 = Qut(Qinn(+(1 + a * p1 / 100).toFixed(6))), f2 = Qut(Qinn(+(1 + b * p2 / 100).toFixed(6))); return meta([St(a > 0 ? "+" : "−", 1, p1 / 100), St(b > 0 ? "+" : "−", 1, p2 / 100), St("·", f1, f2)]); },
  "p.pros.del": o => { const s = Sp(o), t = talI(s); if (/Kor mange.*på skulen|Kor mange var|Kor mykje var|heile/i.test(s) || /=/.test(Ut(o))) { const [p, d] = t; return velVeg(o, [() => meta([St(":", d, p), St("·", d / p, 100)]), () => meta([St(":", 100, p), St("·", d, 100 / p)]), () => meta([St(":", d, p / 10), St("·", d / (p / 10), 10)])]); }
    if (/Kor mange prosent/i.test(s)) { const [a, b] = t; return velVeg(o, [() => meta([St(":", a, b), St("·", Qut(Qdiv(Qinn(a), Qinn(b))), 100)]), () => meta([St(":", 100, b), St("·", a, 100 / b)])]); }
    return KLADDSKJEMA["5.3"](o); },
  "p.pros.endring": o => { const u = Ut(o); if (/^\(\(/.test(u.trim())) { const t = talI(u), [ny, gml] = t; return velVeg(o, [() => meta([St("−", ny, gml), St(":", ny - gml, gml), St("·", Qut(Qdiv(Qinn(ny - gml), Qinn(gml))), 100)]), () => meta([St("−", ny, gml), St(":", 100, gml / 1), St("·", ny - gml, 100 / gml)])]); }
    const t = talI(Sp(o)); return velVeg(o, [u, () => { const [N, p] = t; return meta([St(":", N, 100), St("·", N / 100, p), St(/ned|minka|rabatt|lågare/.test(Sp(o)) ? "−" : "+", N, N / 100 * p)]); }]); },
  "p.oko.mva": o => { const u = Ut(o); return velVeg(o, [u, () => { const N = talI(u)[0]; return meta([St(":", N, 5), St("·", N / 5, 4)]); }, () => { const N = talI(u)[0]; return meta([St(":", N, 5)]); }, () => { const N = talI(u)[0]; return meta([St(":", N, 4), St("+", N, N / 4)]); }]); },
  /* ------------------------------------------------ h4 */
  "p.pot.reglar": o => { const t = talI(Ut(o).replace(/[a-z]/g, "")), u = Ut(o); if (/\)\^\(\d+\)\)?\^/.test(u.replace(/\s/g, "")) || /\)\)\^/.test(u.replace(/\s/g, ""))) { const e = talI(u).slice(-2); return meta([St("·", e[0], e[1])]); }
    const e = (u.match(/\^\((-?\d+)\)/g) || []).map(x => +x.slice(2, -1)); if (e.length !== 2) return null; return meta([St(/\/|:/.test(u.replace(/\^\(-?\d+\)/g, "")) ? "−" : "+", e[0], e[1])]); },
  "p.pot.std": o => { const u = Ut(o); if (/\^/.test(u)) return stegForUttrykk(u); return ingen(); },
  "n.pot.negeksp": o => { const m = /(\d+)\^\(-(\d+)\)/.exec(Ut(o).replace(/\s/g, "")); if (!m) return null; const p = (+m[1]) ** +m[2]; return meta([St("^", +m[1], +m[2]), St("/", 1, p)]); },
  "n.pot.stdsamanlikn": () => ingen(),
  "p.pot.stdrekn": o => stegForUttrykk(Ut(o)),
  /* ------------------------------------------------ h5 */
  "7.1": o => { const [e, x] = Ut(o).split(/,\s*[a-z]\s*=\s*/); return x === undefined ? null : innset(e, (Ut(o).match(/,\s*([a-z])\s*=/) || [])[1] || "x", +x); },
  "7.2": o => samle(Ut(o)), "7.3": o => samle(Ut(o)), "7.6": o => samle(Ut(o)),
  "7.4": o => fordel(Ut(o)), "7.5": o => fordel(Ut(o)), "7.8": o => fordel(utanLikt(Ut(o))),
  "7.7": () => ingen(),
  "13.1": o => kvadrat(Ut(o)), "13.2": o => kvadrat(Ut(o)), "p.alg.kvadset": o => { const u = Ut(o); return /\)\(/.test(u.replace(/\s/g, "")) ? KLADDSKJEMA["p.alg.polyprod"](o) : kvadrat(u); }, "n.alg.polyfeil": o => kvadrat(utanLikt(Ut(o))),
  "13.3": o => { const m = /^(\d*)\s*[a-z]\s*\^\(2\)\s*-\s*(\d+)$/.exec(Ut(o).trim()); if (!m) return null; const a = m[1] ? +m[1] : 1; return meta([a !== 1 ? St("√", a * a) : null, St("√", +m[2])]); },
  "13.5": o => { const t = talI(Ut(o).replace(/\^\(\d\)/g, "")); if (t.length !== 4) return null; return meta([St("+", t[1], t[2]), St("·", t[0], t[1] + t[2]), St("−", t[0] * (t[1] + t[2]), t[3])]); },
  "13.6": o => { const m = /\(\s*[a-z]\s*([+-])\s*(\d+)\s*\)\^\(2\)/.exec(Ut(o)); return m ? meta([St("·", 2, +m[2]), St("^", +m[2], 2)]) : null; },
  "13.8": o => { const t = talI(Ut(o).replace(/\^\(\d\)/g, "")); return t.length >= 2 ? meta([St(":", t[0], t[1])]) : null; },
  "p.alg.forenkle": o => { const u = Ut(o); if (/[+-]/.test(u.replace(/^\s*-/, "").replace(/\^\(-?\d\)/g, ""))) return samle(u); const t = talI(u.replace(/\^\(\d\)/g, "")); return t.length >= 2 ? meta([St(":", t[0], t[1])]) : null; },
  "p.alg.polyprod": o => { const m = /^\(\s*[a-z]\s*([+-])\s*(\d+)\s*\)\s*\(\s*[a-z]\s*([+-])\s*(\d+)\s*\)$/.exec(Ut(o).trim()); if (!m) return null; const p = (m[1] === "-" ? -1 : 1) * +m[2], q = (m[3] === "-" ? -1 : 1) * +m[4]; return meta([St("+", p, q), St("·", p, q)]); },
  "n.alg.arealpoly": o => { const m = /\(\s*[a-z]\s*\+\s*(\d+)\s*\)\s*og\s*\(\s*[a-z]\s*\+\s*(\d+)\s*\)/.exec(Sp(o)); return m ? meta([St("+", +m[1], +m[2]), St("·", +m[1], +m[2])]) : null; },
  "p.alg.fakt": o => { const u = Ut(o); if (/\^/.test(u)) return KLADDSKJEMA["13.3"](o); const t = talI(u), g = gcdQ(t[0], t[1]); return meta([St(":", Math.abs(t[0]), g, { valt: g <= 12 }), St(":", Math.abs(t[1]), g, { valt: g <= 12 })]); },
  "p.alg.formel": () => ingen(),
  "p.alg.innset": o => { const x = talI(Sp(o)).pop(); return innset(Ut(o), "x", x); },
  "p.alg.monster": o => { const t = talI(Ut(o)), d = t[1] - t[0]; if (/uttrykk/.test(Sp(o))) return meta([St("−", t[1], t[0]), St("−", t[0], d)]); const n = talI(Sp(o)).pop(); return meta([St("−", t[1], t[0]), St("−", n, 1), St("·", n - 1, d), St("+", t[0], (n - 1) * d)]); },
  /* ------------------------------------------------ h6 */
  "8.8": o => { const x = talI(Sp(o))[0], u = Ut(o), [v] = u.split("="); return innset(v, "x", x); },
  "p.likn.kvadr": o => { const u = Ut(o).replace(/\s/g, ""), m = /^(\d*)x\^\(2\)([+-]\d+)?=(\d+)$/.exec(u), k = /^\(x([+-])(\d+)\)\^\(2\)=(\d+)$/.exec(u);
    if (m) { const a = m[1] ? +m[1] : 1, b = m[2] ? +m[2] : 0, c = +m[3]; return meta([b ? St(b > 0 ? "−" : "+", c, Math.abs(b)) : null, a !== 1 ? St(":", c - b, a) : null, St("√", (c - b) / a)]); }
    if (k) { const s = (k[1] === "-" ? 1 : -1) * +k[2], r = Math.sqrt(+k[3]); return meta([St("√", +k[3]), St("+", s, r), St("−", s, r)]); } return null; },
  "n.likn.settlag": o => { const t = talI(Sp(o)); if (/differansen/.test(Sp(o))) { const [s, d] = t; return meta([St("+", s, d), St(":", s + d, 2), St("−", s, (s + d) / 2)]); }
    const [k, s] = t; return meta([St("+", k, 1), St(":", s, k + 1), St("·", s / (k + 1), k)]); },
  "p.likn.sett": o => { const u = Ut(o).replace(/\s/g, ""), m = /^x\+y=(-?\d+),x-y=(-?\d+)$/.exec(u); if (!m) return null; const s = +m[1], d = +m[2]; return meta([St("+", s, d), St(":", s + d, 2), St("−", s, (s + d) / 2)]); },
  /* ------------------------------------------------ h7 */
  "9.1": o => { const x = talI(Sp(o).replace(/^[^(]*\(/, ""))[0], u = Ut(o).split("=")[1]; return innset(u, "x", x); },
  "9.2": () => ingen(), "9.3": () => ingen(), "9.5": () => ingen(),
  "9.6": o => { const [e, x] = Ut(o).split(","); return innset(e.split("=")[1], "x", talI(x)[0]); },
  "9.7": o => { const t = talI(Ut(o)); if (t.length < 4) return null; const [x1, y1, x2, y2] = t; return meta([St("−", y2, y1), St("−", x2, x1), St(":", y2 - y1, x2 - x1)]); },
  "p.funk.stig": o => { const t = talI(Ut(o)); if (t.length < 4) return null; const [x1, y1, x2, y2] = t, dy = y2 - y1, dx = x2 - x1; return meta([St("−", y2, y1), St("−", x2, x1), Number.isInteger(dy / dx) ? St(":", dy, dx) : St("/", dy, dx)]); },
  "p.funk.tolke": o => { const sp = Sp(o), u = Ut(o), t = talI(u.split("=")[1] || u); if (/tømme|tom|null/.test(sp)) return meta([St(":", Math.abs(t[0]), Math.abs(t[1]))]); const x = talI(sp.replace(u, "")).filter(v => v > 0).pop(); return velVeg(o, [() => innset(u.split("=")[1], "x", x)]); },
  "p.funk.gjfart": o => stegForUttrykk(Ut(o)),
  "n.funk.samanlikn": o => { const d = Ut(o).split(","), f = (d[0] || "").split("=")[1], g = (d[1] || "").split("=")[1]; return f && g ? stegForLikning(f + " = " + g) : null; },
  "n.funk.eigenskap": () => ingen(), "n.funk.modellval": () => ingen(),
  "n.funk.tabelltype": o => { const t = talI(Tb(o) + " " + Ut(o)), y = t.filter((v, i) => i >= t.length / 2); const s = y.slice(-2); if (s.length < 2) return null; return meta([St("−", s[1], s[0]), St("+", s[1], s[1] - s[0])]); },
  "p.funk.eksp": o => { const p = talI(Sp(o))[0]; return meta([St(":", p, 100), St(/minkar|nedgang|tapar|går ned/.test(Sp(o)) ? "−" : "+", 1, Qut(Qdiv(Qinn(p), [100, 1])))]); },
  "p.funk.prop": o => { const t = talI(Sp(o)), [a, b, c] = t; return velVeg(o, [() => meta([St(":", b, a), St("·", b / a, c)]), () => meta([St(":", c, a), St("·", b, c / a)]), () => meta([St("·", b, c), St(":", b * c, a)])]); },
  /* ------------------------------------------------ h8 */
  "6.1": o => { const t = talI(Sp(o)), [a, b, N] = t; return velVeg(o, [() => meta([St("+", a, b), St(":", N, a + b), St("·", N / (a + b), a)]), () => meta([St("+", a, b), St(":", N, a + b), St("·", N / (a + b), b)])]); },
  "6.2": o => { const t = talI(Ut(o)); return meta([St(":", t[0], t[1])]); },
  "6.3": o => meta([St(":", talI(Ut(o))[0], 60)]),
  "6.4": o => { const x = talI(Ut(o))[0], u = Ut(o); return meta([/km/.test(u) ? St("·", x, 1000) : /cm/.test(u) ? St(":", x, 100) : /mm/.test(u) ? St(":", x, 1000) : St("·", x, 1)]); },
  "6.5": o => { const [s, m] = talI(Ut(o)); return velVeg(o, [() => meta([St(":", m, 60), St(":", s, Qut(Qdiv(Qinn(m), [60, 1])))]), () => meta([St(":", 60, m), St("·", s, 60 / m)]), () => meta([St("·", s, 60), St(":", s * 60, m)])]); },
  "6.6": o => { const s = Sp(o), t = talI(s), [p1, x, p2] = t; return velVeg(o, [() => meta([St(":", x, p1), St("·", x / p1, p2)]), () => meta([St(":", p2, p1), St("·", x, p2 / p1)]), () => meta([St("·", x, p2), St(":", x * p2, p1)])]); },
  "6.7": o => { const [v, m] = talI(Ut(o)); return velVeg(o, [() => meta([St(":", m, 60), St("·", v, Qut(Qdiv(Qinn(m), [60, 1])))]), () => meta([St(":", 60, m), St(":", v, 60 / m)]), () => meta([St(":", v, 60), St("·", v / 60, m)])]); },
  "p.forh.del": o => { const sp = Sp(o), r = (sp.match(/forholdet ([\d /]+)/) || [])[1]; if (!r) return null; const d = talI(r), N = talI(sp.replace(r, "")).filter(x => x >= 10).pop(); if (!N) return null; const S = d.reduce((a, b) => a + b, 0), ops = [St("+", d[0], d[1])]; if (d.length === 3) ops.push(St("+", d[0] + d[1], d[2])); ops.push(St(":", N, S));
    return velVeg(o, d.map(k => () => meta(ops.concat([k === 1 ? null : St("·", N / S, k)]), k === 1 ? { svar: N / S } : {}))); },
  "p.forh.fart": o => { const u = Ut(o), sp = Sp(o), t = talI(u); if (/m\/s/.test(u)) return meta([St("·", t[0], 3.6)]); if (/km\/t/.test(u) && /m\/s/.test(sp)) return meta([St(":", t[0], 3.6)]); const bk = brokI(u)[0]; if (bk) return velVeg(o, [() => meta([St(":", bk[0], bk[1]), St("·", Qut(Qdiv([bk[0], 1], [bk[1], 1])), 60)]), () => meta([St(":", 60, bk[1]), St("·", bk[0], 60 / bk[1])])]); return stegForUttrykk(u); },
  "p.forh.tempo": o => stegForUttrykk(Ut(o)),
  "p.forh.tettleik": o => stegForUttrykk(Ut(o)),
  "p.forh.blanding": o => { const sp = Sp(o), r = (sp.match(/forholdet (\d+) \/ (\d+)/) || []).slice(1).map(Number), N = talI(sp.replace(/forholdet \d+ \/ \d+/, ""))[0]; if (r.length < 2) return null; const [a, b] = r;
    return velVeg(o, [() => meta([St(":", N, a), St("·", N / a, b)]), () => meta([St(":", N, b), St("·", N / b, a)]), () => meta([St("+", a, b), St(":", N, a + b), St("·", N / (a + b), a)]), () => meta([St("+", a, b), St(":", N, a + b), St("·", N / (a + b), b)])]); },
  "p.tal.tid": o => { const u = Ut(o), t = talI(u); if (/h/.test(u) && t.length === 2) return meta([St(":", t[1], 60), St("+", t[0], Qut(Qdiv(Qinn(t[1]), [60, 1])))]); return null; },
  /* ------------------------------------------------ v1 */
  "10.1": o => { const [l, b] = talI(Ut(o)); return meta([St("·", l, b)]); },
  "10.2": o => { const [l, b] = talI(Ut(o)); return meta([St("+", l, b), St("·", 2, Qut(Qadd(Qinn(l), Qinn(b))))]); },
  "10.3": o => { const [g, h] = talI(Ut(o)); return velVeg(o, [() => meta([St("·", g, h), St(":", Qut(Qmul(Qinn(g), Qinn(h))), 2)]), () => meta([St(":", g, 2), St("·", g / 2, h)]), () => meta([St(":", h, 2), St("·", g, h / 2)])]); },
  "10.4": o => { const [a, b, c] = talI(Ut(o)); return velVeg(o, [() => meta([St("·", a, b), St("·", a * b, c)]), () => meta([St("·", a, c), St("·", a * c, b)]), () => meta([St("·", b, c), St("·", b * c, a)])]); },
  "10.7": o => { const t = talI(Ut(o)), n = t[1], x = t[2]; return velVeg(o, [() => meta([St("·", x, n), St(":", Qut(Qmul(Qinn(x), Qinn(n))), 100)]), () => meta([St(":", n, 100), St("·", x, n / 100)])]); },
  "p.geo.vinkel": o => { const u = Ut(o), sp = Sp(o); if (/\?/.test(u)) { const t = talI(u).filter(x => x !== 180); return meta(t.length === 2 ? [St("+", t[0], t[1]), St("−", 180, t[0] + t[1])] : [St("−", 180, t[0])]); } return velVeg(o, [u, () => { const t = talI(sp); return meta([St("−", 180, t[0]), St(":", 180 - t[0], 2)]); }]); },
  "p.geo.areal": o => stegForUttrykk(Ut(o)),
  "p.geo.koord": o => { const t = talI(Ut(o)); if (!/midtpunkt/.test(Sp(o)) || t.length < 4) return null; const [x1, y1, x2, y2] = t; return meta([St("+", x1, x2), St(":", x1 + x2, 2), St("+", y1, y2), St(":", y1 + y2, 2)]); },
  "n.geo.vinkelfig": o => { const t = talI(Tb(o)).filter(x => x > 0 && x < 180); const kand = []; if (t.length >= 1) kand.push(() => meta([St("−", 180, t[0])]), () => meta([St("−", 90, t[0])]), () => meta([St("−", 360, t[0])])); if (t.length >= 2) kand.push(() => meta([St("+", t[0], t[1]), St("−", 180, t[0] + t[1])]), () => meta([St("+", t[0], t[1]), St("−", 360, t[0] + t[1])])); kand.push(ingen); return velVeg(o, kand); },
  /* ------------------------------------------------ v2 */
  "14.1": o => { const k = talI(Ut(o))[0]; return meta([St("^", k, 2)]); }, "14.2": o => { const k = talI(Ut(o))[0]; return meta([St("^", k, 3)]); },
  "p.geo.formlik": o => { const t = talI(Sp(o)); return velVeg(o, [() => meta([St(":", t[2], t[0]), St("·", t[2] / t[0], t[1])]), () => meta([St(":", t[1], t[0]), St("·", t[1] / t[0], t[2])]), () => meta([St(":", t[2], t[1]), St("·", t[2] / t[1], t[0])]), () => meta([St(":", t[0], t[1]), St("·", t[0] / t[1], t[2])])]); },
  "p.geo.transform": o => { const sp = Sp(o), t = talI(Ut(o)), v = talI((sp.match(/\[([^\]]+)\]/) || [])[1] || ""); if (v.length === 2) return meta([St("+", t[0], v[0]), St("+", t[1], v[1])]); return ingen(); },
  "n.geo.likeformtrekant": o => { const t = talI(Sp(o)).filter(x => x > 1.5 && x < 180); if (/største|minste/.test(Sp(o))) return ingen(); return t.length >= 2 ? meta([St("+", t[0], t[1]), St("−", 180, t[0] + t[1])]) : null; },
  /* ------------------------------------------------ v3 */
  "14.3": o => { const s = talI(Ut(o))[0]; return meta([St("^", s, 2), St("·", Qut(Qpow(Qinn(s), 2)), 6)]); },
  "14.5": o => { const t = talI(Sp(o)).filter(x => x > 0); const [a, b] = t.slice(-2); return meta([St("+", a, b), St("^", a + b, 2), St("·", (a + b) ** 2, 6)]); },
  "14.7": () => null,
  "p.geo.eining": o => { const x = talI(Ut(o))[0]; return velVeg(o, [ingen].concat([10, 100, 1000, 10000, 1000000].flatMap(f => [() => meta([St("·", x, f)]), () => meta([St(":", x, f)])]))); },
  "p.geo.volum": o => stegForUttrykk(Ut(o)),
  /* ------------------------------------------------ v4 */
  "11.1": o => { const t = talI(Ut(o)); if (t.length > 3) return null; const ops = [St("+", t[0], t[1])]; let s = t[0] + t[1]; if (t.length === 3) { ops.push(St("+", s, t[2])); s += t[2]; } ops.push(St(":", s, t.length)); return meta(ops); },
  "11.2": o => { const t = talI(Ut(o)).sort((a, b) => a - b); if (t.length % 2) return ingen(); const a = t[t.length / 2 - 1], b = t[t.length / 2]; return a === b ? ingen() : meta([St("+", a, b), St(":", a + b, 2)]); },
  "11.3": () => ingen(),
  "11.4": o => { const t = talI(Ut(o)); return meta([St("−", Math.max(...t), Math.min(...t))]); },
  "p.stat.sentral": o => { const sp = Sp(o); if (/typetal/.test(sp)) return ingen(); if (/median/.test(sp)) return KLADDSKJEMA["11.2"](o); if (/variasjonsbreidd/.test(sp)) return KLADDSKJEMA["11.4"](o); return KLADDSKJEMA["11.1"](o); },
  "p.stat.sektor": o => { const s = Sp(o), t = talI(s), [a, n] = t; return velVeg(o, [() => meta([St(":", 360, n), St("·", 360 / n, a)]), () => meta([St(":", n, a), St(":", 360, n / a)])]); },
  "n.stat.sektorfig": o => { const N = talI(Sp(o))[0], p = talI(Tb(o)).filter(x => x > 0 && x <= 100); return velVeg(o, p.map(x => () => meta([St(":", N, 100), St("·", N / 100, x)])).concat(p.map(x => () => meta([St(":", N, 10), St("·", N / 10, x / 10)])))); },
  "n.stat.soyle": o => { const t = talI(Tb(o)); const kand = []; for (const a of t) for (const b of t) if (a > b) kand.push(() => meta([St("−", a, b)])); return velVeg(o, kand); },
  /* v9.1 (4b1): nye typar. Reknestega er det eleven gjer i hovudet for å velje svaret. Tal blir lesne frå den viste oppgåva. */
  "n.ulik.test": o => { const sp = Sp(o), u = Ut(o); let k, b, c;
    const les = t => { const m = /^(\d*)x(?: ([+-]) (\d+))? (?:<|>|≤|≥) (\d+)$/.exec(String(t).replace(/\u2212/g, "-").replace(/\s+/g, " ").trim()); return m ? { k: m[1] ? +m[1] : 1, b: m[2] ? (m[2] === "-" ? -1 : 1) * +m[3] : 0 } : null; };
    if (/^Er x = \d+ ei løysing/.test(sp)) { const f = les(u); if (!f) return null; ({ k, b } = f); c = talI(sp)[0]; }
    else if (/^Kva ulikskap har x = \d+ som løysing/.test(sp)) { const f = les(o.retting.oh[o.retting.k]); if (!f) return null; ({ k, b } = f); c = talI(sp)[0]; }
    else { const f = les(u); if (!f) return null; ({ k, b } = f); c = +String(o.retting.oh[o.retting.k]).replace(/\u2212/g, "-"); }
    const ops = []; let v = c; if (k !== 1) { ops.push(St("·", k, c)); v = k * c; } if (b) ops.push(St(b > 0 ? "+" : "−", v, Math.abs(b)));
    return ops.length ? meta(ops) : ingen(); },
  "n.ulik.tekst": o => { const t = talI(Sp(o)), sp = Sp(o);
    if (/rekk pengane til/.test(sp) && t.length === 2) return meta([St(":", t[0], t[1])]);
    if (/heis/.test(sp)) return meta([St("−", t[0], t[1]), St(":", t[0] - t[1], t[2])]);
    if (/Klassen/.test(sp)) return meta([St("−", t[0], t[1]), St("−", t[0] - t[1], t[2]), St(":", t[0] - t[1] - t[2], t[3])]);
    if (/taxi/.test(sp)) return meta([St("−", t[2], t[0]), St(":", t[2] - t[0], t[1])]);
    return null; },
  "n.stat.velsentral": o => { const d = talI(Ut(o)).sort((a, b) => b - a), rett = String(o.retting.oh[o.retting.k]);
    if (rett === "Median" && d.length >= 2) return meta([St("−", d[0], d[1])]); if (rett === "Gjennomsnitt" && d.length >= 2) return meta([St("−", d[0], d[d.length - 1])]); return ingen(); },
  "n.stat.sorter": o => { const sp = Sp(o), t = talI(Ut(o));
    if (/til saman/.test(sp)) { const ops = []; let s = t[0]; for (let i = 1; i < t.length; i++) { ops.push(St("+", s, t[i])); s += t[i]; } return meta(ops); }
    if (/fleire valde/.test(sp)) { const fv = fasitVerdi(o); for (const a of t) for (const b of t) if (a - b === (fv ? fv[0] : NaN)) return meta([St("−", a, b)]); return null; }
    return ingen(); },
  "n.stat.framstilling": o => { const u = Ut(o); if (/Prosent/.test(u)) { const t = talI(u); if (t.length >= 2 && t.length <= 4 && t.reduce((a, b) => a + b, 0) === 100) { const ops = []; let s = t[0]; for (let i = 1; i < t.length; i++) { ops.push(St("+", s, t[i])); s += t[i]; } return meta(ops); } } return ingen(); },
  /* v9.1 (4b2): overslag, vurdering og tilbod (M07-10) og programmering med data (M07-11). Tal blir lesne frå den viste oppgåva. */
  "n.oko.overslag": o => { const sp = Sp(o), t = talI(sp), E = x => Math.abs(x) >= 100 ? 100 : 10, Rn = (x, e) => Math.round(x / e + 1e-9) * e;
    if (/meir/.test(sp)) { const [a, b] = t, ea = E(a), eb = E(b); return meta([St("≈", a, ea), St("≈", b, eb), St("−", Rn(a, ea), Rn(b, eb))]); }
    if (/^Du har/.test(sp)) { const p = t[2], k = t[1]; return meta([St("≈", p, 10), St("·", Rn(p, 10), k)]); }
    if (/prisen på/.test(sp)) { const [p, k] = t; return meta([St("≈", p, 10), St("·", Rn(p, 10), k)]); }
    if (/til saman/.test(sp)) { const [a, b] = t; return meta([St("≈", a, 10), St("≈", b, 10), St("+", Rn(a, 10), Rn(b, 10))]); }
    const x = t[0]; return meta([St("≈", x, E(x))]); },
  "n.oko.vurder": o => { const sp = Sp(o), t = talI(sp), Rn = x => Math.round(x / 10 + 1e-9) * 10;
    if (/sannsynleg feilen/.test(sp)) { const [k, p, C] = t, X = k * p, ops = [St("·", k, p)]; if (C === k + p) ops.push(St("+", k, p)); else if (C === X - p) ops.push(St("−", X, p)); else if (C * 10 === X) ops.push(St(":", X, 10)); else ops.push(St("+", X, p)); return meta(ops); }
    if (/Stemmer det/.test(sp)) { if (t.length >= 5) { const [, k1, p1, k2, p2] = t; return meta([St("·", k1, p1), St("·", k2, p2), St("+", k1 * p1, k2 * p2)]); } return meta([St("·", t[1], t[2])]); }
    if (/rimelege totalprisen/.test(sp)) { const [k, p] = t; return meta([St("≈", p, 10), St("·", Rn(p), k)]); }
    const [k, p] = t; return meta([St("≈", p, 10), St("·", Rn(p), k)]); },
  "n.oko.tilbod7": o => { const rader = [...String(o.uttrykk).matchAll(/<td>([ABC])<\/td><td>([^<]*)<\/td>/g)].map(m => m[2]), ops = [], P = talI(Sp(o))[0];
    rader.forEach(r => { let m;
      if ((m = /^(\d+) for (\d+) kr$/.exec(r))) ops.push(St(":", +m[2], +m[1], { valt: true }));
      else if ((m = /^(\d+) (?:liter|kilo) til (\d+) kr$/.exec(r))) { if (+m[1] > 1) ops.push(St(":", +m[2], +m[1], { valt: true })); }
      else if ((m = /^(\d+) % rabatt$/.exec(r))) ops.push(St(":", P, 100 / +m[1], { valt: true })); });
    return ops.length ? meta(ops) : ingen(); },
  "n.prog7.sum": o => progMeta(o), "n.prog7.tel": o => progMeta(o), "n.prog7.storst": o => progMeta(o),
  /* v9.1 (4c1): brøkfunksjonar, kredittkjøp og utforskande økonomi (10. trinn). Tal blir lesne frå den viste oppgåva. */
  "n.funk.brokfunk": o => { const u = Ut(o), sp = Sp(o), m = /\(\((\d+)\)\/\(x\)\)(?: \+ (\d+))?/.exec(u); if (!m) return null; const k = +m[1], c = m[2] ? +m[2] : 0;
    let q;
    if ((q = /Kva er f\((\d+)\) ([+-]) f\((\d+)\)\?/.exec(sp))) { const a = +q[1], b = +q[3]; return meta([St(":", k, a), St(":", k, b), St(q[2] === "+" ? "+" : "−", k / a, k / b)]); }
    if ((q = /Kva er f\((\d+)\)\?/.exec(sp))) { const a = +q[1], ops = [St(":", k, a)]; if (c) ops.push(St("+", k / a, c)); return meta(ops); }
    if ((q = /verdi av x er f\(x\) = (\d+)\?/.exec(sp))) return meta([St(":", k, +q[1])]);
    return ingen(); },
  "n.funk.omvendt": o => { const sp = Sp(o), t = talI(sp);
    if (/^Når \d+ personar/.test(sp)) { const [p1, t1, z] = t, k = p1 * t1; return meta([St("·", p1, t1), St(":", k, z)]); }
    if (/^(Bilen|Bussen|Toget) bruker/.test(sp)) { const [t1, v1, z] = t, s = t1 * v1; return meta([St("·", v1, t1), St(":", s, z)]); }
    if (/^Tabellen viser to omvendt/.test(sp)) { const r = [...String(o.uttrykk).matchAll(/<td>(\d+)<\/td><td>(\d+|\?)<\/td>/g)].map(x => [+x[1], x[2] === "?" ? null : +x[2]]), f = r.find(x => x[1] !== null), mi = r.find(x => x[1] === null); if (!f || !mi) return null; return meta([St("·", f[0], f[1]), St(":", f[0] * f[1], mi[0])]); }
    return ingen(); },
  "n.funk.brokgraf": o => { const sp = Sp(o), t = talI(sp);
    if (/^Tabellen viser verdiar/.test(sp)) { const r = [...String(o.uttrykk).matchAll(/<td>(\d+)<\/td><td>(\d+)<\/td>/g)].map(x => [+x[1], +x[2]]); if (r.length < 4) return null; const x = r.map(a => a[0]), y = r.map(a => a[1]);
      if (r.every(a => a[0] * a[1] === r[0][0] * r[0][1])) return meta([St("·", x[0], y[0])]);
      const d = [y[1] - y[0], y[2] - y[1], y[3] - y[2]]; if (d[0] === d[1] && d[1] === d[2]) return meta([St("−", y[1], y[0])]);
      if (y[0] > 0 && y[1] / y[0] === y[2] / y[1] && y[2] / y[1] === y[3] / y[2]) return meta([St(":", y[1], y[0])]);
      return meta([St("−", y[1], y[0]), St("−", y[2], y[1]), St("−", d[1], d[0])]); }
    if (/Kva er k\?/.test(sp)) return meta([St("·", t[0], t[1])]);
    if (/Kva er f\(\d+\)\?/.test(sp) && t.length === 3) return meta([St("·", t[0], t[1]), St(":", t[0] * t[1], t[2])]);
    return ingen(); },
  "n.oko.avbetaling": o => { const sp = Sp(o), t = talI(sp);
    if (/Kor mykje dyrare er avbetalinga\?/.test(sp)) { const [P, x, m, g] = t, ops = [St("·", m, x)]; let tot = m * x; if (g !== undefined) { ops.push(St("+", tot, g)); tot += g; } ops.push(St("−", tot, P)); return meta(ops); }
    if (/Kor mange prosent dyrare/.test(sp)) { const [P, z] = t, ops = []; let D = z; if (!/kr meir\./.test(sp)) { ops.push(St("−", z, P)); D = z - P; } ops.push(St(":", D, P), St("·", D / P, 100)); return meta(ops); }
    if (/Kor mykje betaler du til saman\?/.test(sp)) { const [x, m, g] = t, ops = [St("·", m, x)]; if (g !== undefined) ops.push(St("+", m * x, g)); return meta(ops); }
    if (/10 % ekstra|\(10%\) ekstra/.test(sp)) { const [P, , m] = t; return meta([St(":", P, 10), St("+", P, P / 10), St(":", P + P / 10, m)]); }
    return null; },
  "n.oko.kreditt": o => { const sp = Sp(o), t = talI(sp);
    if (/Årsrenta er \(?10/.test(sp)) return meta([St(":", t[0], 10)]);
    if (/Kor mykje er renta første månaden/.test(sp)) return meta([St(":", t[0], 100), St("·", t[0] / 100, t[1])]);
    if (/Kor mykje skuldar du då/.test(sp)) { const [G, p] = t; return meta([St(":", G, 100), St("·", G / 100, p), St("+", G, G * p / 100)]); }
    if (/prosent rente er det per månad/.test(sp)) { const [D, r] = t; return meta([St(":", r, D), St("·", r / D, 100)]); }
    return ingen(); },
  "n.oko.konsekvens": o => { const sp = Sp(o), t = talI(sp);
    if (/går til å betale ned sjølve gjelda/.test(sp)) { const [G, p, b] = t, r = G * p / 100; return meta([St(":", G, 100), St("·", G / 100, p), St("−", b, r)]); }
    if (/Kva skjer med gjelda/.test(sp)) { const [G, p] = t; return meta([St(":", G, 100), St("·", G / 100, p)]); }
    return ingen(); },
  "n.oko.prosjektplan": o => { const sp = Sp(o), t = talI(sp); if (/Kor mykje blir det per år til saman/.test(sp)) return meta([St("+", t[0], t[1]), St("·", 12, t[0] + t[1])]); if (/Kor mykje blir det per år/.test(sp)) return meta([St("·", 12, t[0])]); return ingen(); },
  "n.oko.samanlikn": o => { const sp = Sp(o), t = talI(sp);
    if (/Kva er billegast/.test(sp)) { const [, bs, p, fri, g] = t; return meta([St("−", g, fri), St("·", g - fri, p), St("+", bs, p * (g - fri))]); }
    if (/Kor mykje sparer du per år/.test(sp)) { const [a, b, z] = t; return meta([St("−", a, b), St("·", a - b, z)]); }
    if (/Ved kor mange GB/.test(sp)) { const [A, bs, p, fri] = t; return meta([St("−", A, bs), St(":", A - bs, p), St("+", (A - bs) / p, fri)]); }
    if (/Kor mange gonger må du leige/.test(sp)) return meta([St(":", t[0], t[1])]);
    if (/éin gong med klippekortet/.test(sp)) return meta([St(":", t[2], t[1])]);
    return null; },
  "n.oko.konklusjon": o => { const sp = Sp(o), t = talI(sp);
    if (/Ola reknar ut gjennomsnittet/.test(sp)) { const [n3, a, b, c] = t; return meta([St("+", a, b), St("+", a + b, c), St(":", a + b + c, n3)]); }
    return ingen(); },
  "n.stat.modelldata": o => { const t = talI(Ut(o) + " " + Tb(o)), aar = t.filter(x => x >= 1900 && x <= 2100), y = t.filter(x => !(x >= 1900 && x <= 2100)); if (aar.length < 2 || y.length < 2) return null; const d = aar[aar.length - 1] - aar[0], e = y[y.length - 1] - y[0]; return meta([St("−", y[y.length - 1], y[0]), St("−", aar[aar.length - 1], aar[0]), St(":", e, d)]); },
  "n.stat.trend": o => { const t = talI(Ut(o) + " " + Tb(o)), aar = t.filter(x => x >= 1900 && x <= 2100), y = t.filter(x => !(x >= 1900 && x <= 2100)), maal = talI(Sp(o)).find(x => x >= 1900 && x <= 2100); if (!maal || y.length < 2) return null; const d = y[1] - y[0], sist = aar[aar.length - 1] || 0, n = maal - sist;
    return meta([St("−", y[1], y[0]), St("−", maal, sist), St("·", n, d), St("+", y[y.length - 1], n * d)]); },
  /* ------------------------------------------------ v5 */
  "11.5": o => { const n = talI(Sp(o))[0], kand = []; for (let k = 1; k < n && k <= 12; k++) kand.push(() => meta([St("/", k, n, { valt: true })])); return velVeg(o, kand); },
  "11.6": o => { const sp = Sp(o), [n, N] = talI(sp), g = (talI(sp.split("få")[1] || "").length) || 1; return velVeg(o, [() => meta([St(":", N, n), St("·", N / n, g)]), () => meta([St(":", N, n)])]); },
  "11.7": o => { const sp = Sp(o), t = talI(sp.split("Kva")[0]), farge = (sp.match(/trekkje ei (\w+) kule/) || [])[1]; if (t.length < 2) return null; const tot = t.reduce((a, b) => a + b, 0); const ops = [St("+", t[0], t[1])]; if (t.length === 3) ops.push(St("+", t[0] + t[1], t[2])); return velVeg(o, t.map(g => () => meta(ops.concat([St("/", g, tot)])))); },
  "15.4": o => { const [n, g] = talI(Sp(o)); return velVeg(o, [() => meta([St("/", g, n)]), () => meta([St("−", n, g), St("/", n - g, n)])]); },
  "15.5": o => { const t = talI(Sp(o)); if (t.length < 4) return null; const [n1, g1, n2, g2] = t; return meta([St("/", g1, n1), St("/", g2, n2), St("·", Bq(g1, n1), Bq(g2, n2))]); },
  "p.sanns.forventa": o => { const t = talI(Sp(o)), N = t.find(x => x > 12) || t[0]; return velVeg(o, [() => meta([St(":", N, 6)]), () => meta([St(":", N, 6), St("·", N / 6, 2)])]); },
  "p.sanns.komb": o => { const t = talI(Sp(o)); if (/gjentakast/.test(Sp(o))) return velVeg(o, [() => meta([St("^", t[1], t[0])]), () => meta([St("^", t[0], t[1])])]); return velVeg(o, [() => meta([St("·", t[0], t[1])]), () => t.length >= 3 ? meta([St("·", t[0], t[1]), St("·", t[0] * t[1], t[2])]) : null]); },
  /* ------------------------------------------------ v6 */
  "p.oko.rente": o => { const t = talI(Sp(o)), [K, p] = t; return velVeg(o, [() => meta([St(":", K, 100), St("·", K / 100, p)]), () => meta([St("·", K, Qut(Qdiv(Qinn(p), [100, 1])))])]); },
  "p.oko.lan": o => { const t = talI(Sp(o)), [K, n, p] = t; return velVeg(o, [() => meta([St(":", K, n)]), () => meta([St(":", K, 100), St("·", K / 100, p)])]); },
  /* ------------------------------------------------ v7 */
  "n.funk.parabel": () => ingen(),
  /* ------------------------------------------------ v8 */
  "p.prog.var": o => python(o.kode), "p.prog.if": o => python(o.kode), "p.prog.funk": o => python(o.kode),
  /* ------------------------------------------------ v9.2 (B1): nye typar for 8. og 9. trinn.
   * Reint konseptuelle fleirval: ingen() (kladdfri). Typar som krev papir: () => null (kladdtype, berre Øv meir). */
  "n.reg.eigenskap": () => ingen(), "n.reg.hovud": () => ingen(), "n.funk.lineartilbod": () => ingen(), "n.geo.kongruens": () => ingen(), "n.geo.figureigenskap": () => ingen(), "n.stat.synspunkt": () => ingen(),
  "n.geo.trekantulik": o => { const t = talI(Sp(o)); if (/lengste heiltalslengda/.test(Sp(o)) && t.length === 2) return meta([St("+", t[0], t[1]), St("−", t[0] + t[1], 1)]); if (/kortaste heiltalslengda/.test(Sp(o)) && t.length === 2) { const hi = Math.max(t[0], t[1]), lo = Math.min(t[0], t[1]); return meta([St("−", hi, lo), St("+", hi - lo, 1)]); } return ingen(); },
  "n.stat.misvisande": o => { const u = Ut(o); if (/Kategori/.test(o.uttrykk || "")) { const d = talI(u); return d.length === 3 ? meta([St("+", d[0], d[1]), St("+", d[0] + d[1], d[2])]) : null; } return ingen(); },
  "n.tal.primbrok": () => null, "n.alg.figurmonster": () => null, "n.alg.figuruttrykk": () => null, "n.funk.rep": () => null, "n.prog.forbetre": () => null, "n.geo.trekanttype": () => null, "n.geo.endreforut": () => null, "n.prog.sannsyn": () => null
};

function talListe(o) { return (reintUttrykk([o.sporsmal, o.uttrykk].filter(Boolean).join(" ; ")).match(/\{\d+\|\d+\|\d+\}|\[\d+\|\d+\]|\d+(?:\.\d+)?/g) || []); }
/** Metadata for ei oppgåve: skjema for typen, uttrykket i oppgåva, likning eller løysingsstega til generatoren. */
export function kladdMeta(o) { try { return kladdMeta1(o); } catch (e) { return null; } }
function kladdMeta1(o) {
  if (!o) return null; const id = o.id || o.typeId; let m = null;
  const sk = KLADDSKJEMA[id];
  if (sk) { const r = sk(o, talListe(o)); m = typeof r === "string" ? stegForUttrykk(r) : r; if (m && typeof r === "string") m.kjelde = "skjema"; return m || null; }
  if (o.uttrykk && !/[a-zæøå]{2,}|=|,\s/.test(reintUttrykk(o.uttrykk).replace(/\d+(\.\d+)?%/g, ""))) { m = stegForUttrykk(o.uttrykk); if (m) { m.kjelde = "uttrykk"; return m; } }
  if (o.uttrykk && /=|<|>|&gt;|&lt;/.test(o.uttrykk)) { m = stegForLikning(o.uttrykk); if (m) return m; }
  return stegFraLosning(o.steg);
}

/* ---- klassifisering: kva typar finst på kva vanskegrad (VANSKEKART) ---- */
// VANSKEKART blir generert med «node tests/tests.js vanskekart» frå generatorane (sjå OVERLEVERING.md) og kontrollert av dekningstesten (AK19).
// Ein type er med på ei vanskegrad når greina gir oppgåve for minst 95 % av frøa og minst 30 % unike oppgåver (100 frø).
// VANSKEKART:START (generert, sjå OVERLEVERING.md)
export const VANSKEKART = {
  7: { "1.1": "A", "1.2": "AB", "1.3": "BC", "1.4": "A", "1.5": "BC", "1.6": "BC", "1.7": "ABC", "2.2": "B", "2.3": "AB", "2.4": "B", "2.5": "B", "2.6": "B", "2.7": "ABC", "p.tal.hovud": "AB", "p.tal.neg": "AB", "p.tal.rekkje": "C", "p.tal.avrund": "ABC", "n.oko.overslag": "AB", "n.oko.vurder": "ABC", "n.oko.tilbod7": "ABC", "3.1": "AB", "3.2": "AB", "3.4": "BC", "3.5": "AB", "3.6": "BC", "4.1": "AB", "4.2": "BC", "4.3": "BC", "p.brok.pm": "BC", "p.brok.del": "BC", "p.brok.konv": "AB", "5.1": "AB", "5.2": "AB", "5.3": "AB", "5.4": "C", "5.5": "BC", "p.pros.del": "BC", "8.1": "A", "8.2": "A", "8.3": "BC", "8.6": "AB", "8.7": "BC", "8.8": "BC", "p.likn.tekst": "BC", "n.ulik.test": "AB", "n.ulik.tekst": "ABC", "11.1": "B", "11.2": "A", "11.3": "A", "p.stat.sentral": "AB", "p.stat.sektor": "BC", "n.stat.soyle": "A", "n.stat.velsentral": "AB", "n.stat.sorter": "AB", "n.stat.framstilling": "ABC", "n.prog7.sum": "ABC", "n.prog7.tel": "ABC", "n.prog7.storst": "ABC" },
  8: { "1.1": "A", "1.2": "AB", "1.3": "BC", "1.4": "A", "1.5": "BC", "1.6": "BC", "1.7": "ABC", "2.1": "A", "2.2": "B", "2.3": "AB", "2.4": "B", "2.5": "B", "2.6": "B", "2.7": "ABC", "p.tal.hovud": "AB", "p.tal.neg": "AB", "p.tal.rekkje": "C", "p.tal.avrund": "ABC", "p.tal.prim": "BC", "p.tal.sff": "BC", "n.oko.overslag": "AB", "n.oko.vurder": "ABC", "n.oko.tilbod7": "ABC", "n.reg.eigenskap": "A", "n.reg.hovud": "A", "3.1": "AB", "3.2": "AB", "3.3": "B", "3.4": "BC", "3.5": "AB", "3.6": "BC", "3.8": "B", "4.1": "AB", "4.2": "BC", "4.3": "BC", "4.4": "B", "4.5": "B", "p.brok.pm": "B", "p.brok.gd": "B", "p.brok.del": "BC", "p.brok.konv": "AB", "5.1": "AB", "5.2": "AB", "5.3": "AB", "5.4": "C", "5.5": "BC", "p.pros.del": "BC", "p.pros.endring": "BC", "p.pot.verdi": "AB", "p.pot.reglar": "AB", "p.pot.rot": "A", "7.1": "AB", "7.2": "AB", "7.3": "AB", "7.4": "ABC", "7.5": "BC", "7.6": "BC", "7.7": "A", "p.alg.forenkle": "ABC", "p.alg.innset": "C", "p.alg.monster": "BC", "8.1": "A", "8.2": "A", "8.3": "BC", "8.4": "BC", "8.5": "BC", "8.6": "AB", "8.7": "BC", "8.8": "BC", "p.likn.lin": "BC", "p.likn.ulik": "BC", "p.likn.tekst": "BC", "n.ulik.test": "AB", "n.ulik.tekst": "ABC", "9.1": "AB", "9.2": "A", "9.3": "A", "9.5": "A", "9.6": "BC", "p.funk.tolke": "ABC", "n.funk.lineartilbod": "A", "6.1": "C", "6.2": "AB", "6.3": "AB", "6.4": "AB", "6.6": "BC", "p.forh.del": "BC", "p.forh.fart": "B", "p.tal.tid": "B", "10.1": "AB", "10.2": "AB", "10.3": "AB", "10.4": "AB", "10.7": "BC", "p.geo.vinkel": "AB", "p.geo.areal": "ABC", "n.geo.vinkelfig": "AB", "p.geo.eining": "AB", "11.1": "B", "11.2": "A", "11.3": "A", "11.4": "A", "p.stat.sentral": "AB", "p.stat.sektor": "BC", "n.stat.soyle": "A", "n.stat.sektorfig": "BC", "n.stat.velsentral": "AB", "n.stat.sorter": "AB", "n.stat.framstilling": "ABC", "11.5": "AB", "11.6": "B", "11.7": "BC", "15.4": "AB", "p.oko.lonn": "AB", "p.oko.valuta": "B", "p.prog.var": "B", "p.prog.if": "AB", "n.prog7.sum": "ABC", "n.prog7.tel": "ABC", "n.prog7.storst": "ABC" },
  9: { "1.1": "A", "1.2": "A", "1.3": "B", "1.4": "A", "1.5": "BC", "1.6": "BC", "1.7": "B", "2.1": "A", "2.2": "B", "2.3": "AB", "2.4": "B", "2.5": "B", "2.6": "B", "2.7": "B", "p.tal.hovud": "AB", "p.tal.neg": "ABC", "p.tal.rekkje": "C", "p.tal.avrund": "ABC", "p.tal.prim": "BC", "p.tal.sff": "BC", "n.oko.overslag": "AB", "n.oko.vurder": "ABC", "n.oko.tilbod7": "ABC", "n.reg.eigenskap": "A", "n.reg.hovud": "A", "3.1": "AB", "3.2": "AB", "3.3": "B", "3.4": "B", "3.5": "AB", "3.6": "BC", "3.8": "B", "4.1": "AB", "4.2": "BC", "4.3": "BC", "4.4": "B", "4.5": "B", "4.7": "C", "4.8": "BC", "p.brok.pm": "BC", "p.brok.gd": "B", "p.brok.del": "BC", "p.brok.konv": "AB", "5.1": "AB", "5.2": "AB", "5.3": "AB", "5.4": "C", "5.5": "BC", "5.6": "AB", "12.1": "B", "12.2": "B", "12.3": "B", "12.4": "B", "p.pros.del": "BC", "p.pros.endring": "BC", "p.pot.verdi": "AB", "p.pot.reglar": "AB", "p.pot.std": "ABC", "p.pot.rot": "A", "n.pot.negeksp": "BC", "n.pot.rotrekn": "ABC", "7.1": "AB", "7.2": "AB", "7.3": "AB", "7.4": "ABC", "7.5": "BC", "7.6": "BC", "7.7": "A", "7.8": "AB", "p.alg.forenkle": "ABC", "p.alg.polyprod": "C", "p.alg.innset": "C", "p.alg.monster": "BC", "8.1": "A", "8.2": "A", "8.3": "BC", "8.4": "BC", "8.5": "BC", "8.6": "AB", "8.7": "BC", "8.8": "BC", "p.likn.lin": "BC", "p.likn.ulik": "BC", "p.likn.sett": "C", "p.likn.tekst": "BC", "n.ulik.test": "AB", "n.ulik.tekst": "ABC", "9.1": "AB", "9.2": "A", "9.3": "A", "9.5": "A", "9.6": "BC", "9.7": "C", "p.funk.stig": "C", "p.funk.tolke": "ABC", "p.funk.gjfart": "C", "n.funk.endringtabell": "AB", "n.funk.lineartilbod": "A", "6.1": "C", "6.2": "AB", "6.3": "AB", "6.4": "AB", "6.5": "BC", "6.6": "BC", "6.7": "BC", "p.forh.del": "BC", "p.forh.fart": "B", "p.forh.tettleik": "B", "p.forh.blanding": "BC", "p.tal.tid": "B", "10.1": "AB", "10.2": "AB", "10.3": "AB", "10.4": "AB", "10.7": "BC", "p.geo.vinkel": "AB", "p.geo.areal": "ABC", "n.geo.vinkelfig": "AB", "n.geo.figureigenskap": "A", "n.geo.trekantulik": "AB", "p.geo.formlik": "BC", "p.geo.transform": "ABC", "n.geo.formlikfig": "BC", "n.geo.skalafaktor": "AB", "n.geo.likeformtrekant": "AB", "n.geo.skyggefig": "BC", "n.geo.forstorring": "AB", "n.geo.kongruens": "AB", "p.geo.volum": "C", "p.geo.eining": "AB", "11.1": "B", "11.2": "A", "11.3": "A", "11.4": "A", "p.stat.sentral": "AB", "p.stat.sektor": "B", "n.stat.soyle": "A", "n.stat.sektorfig": "BC", "n.stat.modelldata": "C", "n.stat.velsentral": "AB", "n.stat.sorter": "AB", "n.stat.framstilling": "ABC", "n.stat.misvisande": "ABC", "n.stat.synspunkt": "A", "11.5": "AB", "11.6": "B", "11.7": "BC", "15.4": "AB", "15.5": "C", "p.sanns.komb": "BC", "p.sanns.forventa": "AB", "p.oko.rente": "C", "p.oko.lonn": "AB", "p.oko.valuta": "B", "p.funk.eksp": "C", "p.funk.prop": "BC", "n.funk.samanlikn": "BC", "n.funk.tabelltype": "BC", "p.prog.var": "B", "p.prog.if": "AB", "p.prog.funk": "BC", "n.prog7.sum": "ABC", "n.prog7.tel": "ABC", "n.prog7.storst": "ABC" },
  10: { "1.1": "A", "1.2": "A", "1.3": "B", "1.4": "A", "1.5": "BC", "1.6": "BC", "1.7": "B", "2.1": "A", "2.2": "B", "2.3": "AB", "2.4": "AB", "2.5": "B", "2.6": "B", "2.7": "B", "p.tal.hovud": "AB", "p.tal.neg": "ABC", "p.tal.rekkje": "C", "p.tal.avrund": "ABC", "p.tal.prim": "BC", "p.tal.sff": "BC", "n.oko.overslag": "AB", "n.oko.vurder": "ABC", "n.oko.tilbod7": "ABC", "n.reg.eigenskap": "A", "n.reg.hovud": "A", "3.1": "AB", "3.2": "AB", "3.3": "B", "3.4": "B", "3.5": "AB", "3.6": "BC", "3.8": "B", "4.1": "AB", "4.2": "BC", "4.3": "BC", "4.4": "B", "4.5": "B", "4.7": "C", "4.8": "BC", "p.brok.pm": "BC", "p.brok.gd": "B", "p.brok.del": "BC", "p.brok.konv": "AB", "5.1": "AB", "5.2": "AB", "5.3": "AB", "5.4": "C", "5.5": "BC", "5.6": "AB", "12.1": "B", "12.2": "B", "12.3": "B", "12.4": "B", "12.5": "C", "12.8": "C", "p.pros.del": "BC", "p.pros.endring": "BC", "p.pot.verdi": "AB", "p.pot.reglar": "AB", "p.pot.std": "ABC", "p.pot.rot": "A", "n.pot.negeksp": "BC", "n.pot.rotrekn": "ABC", "n.pot.stdsamanlikn": "A", "n.pot.stdtekst": "C", "n.pot.potensbrok": "BC", "7.1": "AB", "7.2": "AB", "7.3": "AB", "7.4": "ABC", "7.5": "BC", "7.6": "BC", "7.7": "A", "7.8": "AB", "13.1": "BC", "13.2": "BC", "13.3": "AB", "13.5": "C", "13.6": "C", "13.8": "B", "p.alg.forenkle": "ABC", "p.alg.polyprod": "C", "p.alg.kvadset": "B", "p.alg.fakt": "BC", "p.alg.innset": "C", "p.alg.formel": "B", "p.alg.monster": "BC", "n.alg.arealpoly": "BC", "n.alg.polyfeil": "BC", "8.1": "A", "8.2": "A", "8.3": "BC", "8.4": "BC", "8.5": "BC", "8.6": "AB", "8.7": "BC", "8.8": "BC", "p.likn.lin": "BC", "p.likn.ulik": "BC", "p.likn.kvadr": "BC", "p.likn.sett": "C", "p.likn.tekst": "BC", "n.likn.settlag": "C", "n.ulik.test": "AB", "n.ulik.tekst": "ABC", "9.1": "AB", "9.2": "A", "9.3": "A", "9.5": "A", "9.6": "BC", "9.7": "C", "p.funk.stig": "C", "p.funk.tolke": "ABC", "p.funk.gjfart": "C", "n.d2.abonnement": "C", "n.funk.endringtabell": "AB", "n.funk.lineartilbod": "A", "6.1": "C", "6.2": "AB", "6.3": "AB", "6.4": "AB", "6.5": "BC", "6.6": "BC", "6.7": "BC", "p.forh.del": "BC", "p.forh.fart": "B", "p.forh.tettleik": "B", "p.forh.blanding": "BC", "p.tal.tid": "B", "10.1": "AB", "10.2": "AB", "10.3": "AB", "10.4": "AB", "10.7": "BC", "p.geo.vinkel": "AB", "p.geo.areal": "ABC", "n.geo.vinkelfig": "AB", "n.geo.figureigenskap": "A", "n.geo.trekantulik": "AB", "p.geo.formlik": "BC", "p.geo.transform": "ABC", "n.geo.formlikfig": "BC", "n.geo.skalafaktor": "AB", "n.geo.kartareal": "BC", "n.geo.likeformtrekant": "AB", "n.geo.skyggefig": "BC", "n.geo.forstorring": "AB", "n.geo.kongruens": "AB", "14.5": "C", "p.geo.volum": "C", "p.geo.eining": "AB", "11.1": "B", "11.2": "A", "11.3": "A", "11.4": "A", "p.stat.sentral": "AB", "p.stat.sektor": "B", "n.stat.soyle": "A", "n.stat.sektorfig": "BC", "n.stat.modelldata": "C", "n.stat.velsentral": "AB", "n.stat.sorter": "AB", "n.stat.framstilling": "ABC", "n.stat.misvisande": "ABC", "n.stat.synspunkt": "A", "11.5": "AB", "11.6": "B", "11.7": "BC", "15.4": "AB", "15.5": "C", "15.6": "BC", "15.8": "BC", "p.sanns.trekk": "BC", "p.sanns.komb": "BC", "p.sanns.forventa": "AB", "p.oko.rente": "C", "p.oko.lan": "B", "p.oko.lonn": "AB", "p.oko.valuta": "B", "n.oko.avbetaling": "ABC", "n.oko.kreditt": "ABC", "n.oko.konsekvens": "ABC", "n.oko.prosjektplan": "AB", "n.oko.samanlikn": "ABC", "n.oko.konklusjon": "AC", "p.funk.eksp": "C", "p.funk.prop": "BC", "n.funk.parabel": "AB", "n.funk.samanlikn": "BC", "n.funk.eigenskap": "AB", "n.funk.tabelltype": "BC", "n.funk.eksptabell": "ABC", "n.funk.modellval": "A", "n.funk.brokfunk": "ABC", "n.funk.omvendt": "ABC", "n.funk.brokgraf": "ABC", "p.prog.var": "B", "p.prog.if": "AB", "p.prog.funk": "BC", "n.prog7.sum": "ABC", "n.prog7.tel": "ABC", "n.prog7.storst": "ABC" }
};
/** Typar som ikkje er med på nokon vanskegrad, med grunngjeving (AK17/AK19). */
export const VANSKE_UTEKNE = {
  7: { "n.s.brok": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.prosent": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.likning": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman" },
  8: { "p.brok.blanda": "under 5 % av oppgåvene kan løysast i hovudet (for mange omgjeringar; endar ikkje i fasit)", "5.7": "under 5 % av oppgåvene kan løysast i hovudet (tung deling; endar ikkje i fasit)", "12.6": "under 5 % av oppgåvene kan løysast i hovudet (tung deling; endar ikkje i fasit)", "p.oko.mva": "under 5 % av oppgåvene kan løysast i hovudet (tung deling; tung gonging)", "p.alg.parentes": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.funk.grafles": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.geo.omkrins": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.geo.lform": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "14.3": "under 5 % av oppgåvene kan løysast i hovudet (reknevegen bruker tal som ikkje står i oppgåva; tung potens)", "n.geo.sylfig": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.stat.frekvens": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.stat.manglande": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.sanns.enkel": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker); endar ikkje i fasit)", "16.1": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "16.5": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.oko.einingspris": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.oko.budsjett": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.prog.lokke": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.s.prosent": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.brok": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.likning": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.tal.primbrok": "krev papir: faktorisering og utrekning i fleire steg", "n.alg.figurmonster": "krev papir: figur, mønster og utrekning av figur nummer n", "n.alg.figuruttrykk": "krev papir: figur og eige uttrykk for mønsteret", "n.funk.rep": "krev papir: tabell, graf eller uttrykk som må reknast ut eller lesast av", "n.prog.forbetre": "krev papir: programmet må følgjast linje for linje for å finne feilen", "9.4": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.funk.grafuttrykk": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))" },
  9: { "p.brok.blanda": "under 5 % av oppgåvene kan løysast i hovudet (endar ikkje i fasit; for mange omgjeringar)", "5.7": "under 5 % av oppgåvene kan løysast i hovudet (tung deling; endar ikkje i fasit)", "12.6": "under 5 % av oppgåvene kan løysast i hovudet (tung deling; endar ikkje i fasit)", "p.oko.mva": "tung deling; tung gonging", "p.alg.parentes": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "15.2": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "15.3": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.likn.brok": "reknevegen bruker tal som ikkje står i oppgåva", "9.4": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.funk.likning": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.funk.grafles": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.funk.grafuttrykk": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.forh.tempo": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker); tung deling)", "10.5": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "10.6": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.geo.omkrins": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.geo.pyt": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.geo.koord": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker); krev meir enn 3 reknesteg)", "n.geo.pytfig": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.geo.lform": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "14.1": "tung potens; endar ikkje i fasit", "14.2": "mellomresultat med meir enn 3 gjeldande siffer; endar ikkje i fasit", "14.3": "tung potens; reknevegen bruker tal som ikkje står i oppgåva", "p.geo.overflate": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.geo.sylfig": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.stat.frekvens": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.stat.manglande": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.stat.kvartil": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.sanns.enkel": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker); endar ikkje i fasit)", "p.sanns.terningar": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "16.1": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "16.5": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.oko.einingspris": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.oko.budsjett": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.funk.type": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.prog.lokke": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "p.prog.liste": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.prog.feil": "under 5 % av oppgåvene kan løysast i hovudet (reknevegen bruker tal som ikkje står i oppgåva; ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.prog.simuler": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.prog.vekst": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "n.stat.trend": "under 5 % av oppgåvene kan løysast i hovudet (krev meir enn 3 reknesteg)", "n.s.datasett": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.prosent": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.geometri": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.sannsyn": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.volum": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.brok": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.likning": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.formlik": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.tal.primbrok": "krev papir: faktorisering og utrekning i fleire steg", "n.alg.figurmonster": "krev papir: figur, mønster og utrekning av figur nummer n", "n.alg.figuruttrykk": "krev papir: figur og eige uttrykk for mønsteret", "n.funk.rep": "krev papir: tabell, graf eller uttrykk som må reknast ut eller lesast av", "n.prog.forbetre": "krev papir: programmet må følgjast linje for linje for å finne feilen", "n.geo.trekanttype": "krev papir: kvadrering og samanlikning av tre sidelengder", "n.geo.endreforut": "krev papir: areal, omkrins og uttrykk må reknast ut", "n.prog.sannsyn": "krev papir: programmet må følgjast og sannsynet må reknast ut" },
  10: { "p.brok.blanda": "reknevegen i skjemaet dekkjer ikkje variantane; meir enn éi omgjering av brøk", "n.s.brok": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "5.7": "deling utan eittsifra eller rund divisor; reknevegen i skjemaet dekkjer ikkje variantane", "12.6": "deling utan eittsifra eller rund divisor; reknevegen i skjemaet dekkjer ikkje variantane", "p.oko.mva": "under 5 % av oppgåvene kan løysast i hovudet (deling utan eittsifra eller rund divisor; gonging utan eittsifra eller rund faktor)", "n.d2.prisvekst": "mellomresultat med meir enn 3 gjeldande siffer", "n.s.vekst": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.prosent": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "p.pot.stdrekn": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker); krev meir enn 3 reknesteg", "n.pot.kubikkrot": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.pot.prefiks": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.s.potens": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "13.4": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.alg.parentes": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.alg.kvadtal": "under 5 % av oppgåvene kan løysast i hovudet (mellomresultat med meir enn 3 gjeldande siffer; potensar som ikkje kan reknast i hovudet)", "n.s.polyareal": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "15.2": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "15.3": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.likn.brok": "reknevegen bruker tal som ikkje står i oppgåva; deling utan eittsifra eller rund divisor", "p.likn.setttekst": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.s.likningssett": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.likning": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "9.4": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.funk.likning": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.funk.skjering": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.funk.grafles": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.funk.grafuttrykk": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.s.gjfart": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "p.forh.tempo": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker); ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker))", "10.5": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "10.6": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.geo.omkrins": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.geo.pyt": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.geo.koord": "krev meir enn 3 reknesteg; ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.geo.pytfig": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.geo.lform": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.s.geometri": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.pyt": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "14.1": "potensar som ikkje kan reknast i hovudet; reknevegen i skjemaet dekkjer ikkje variantane", "14.2": "mellomresultat med meir enn 3 gjeldande siffer; reknevegen i skjemaet dekkjer ikkje variantane", "n.d2.modell": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.geo.modellvolum": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.s.formlik": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "14.3": "under 5 % av oppgåvene kan løysast i hovudet (potensar som ikkje kan reknast i hovudet; reknevegen bruker tal som ikkje står i oppgåva)", "14.7": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "14.8": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker); reknevegen bruker tal som ikkje står i oppgåva", "p.geo.overflate": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.geo.sylfig": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.d2.tank": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.s.volum": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "p.stat.frekvens": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.stat.manglande": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.stat.kvartil": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.d2.snitt": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.stat.trend": "krev meir enn 3 reknesteg; ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.s.datasett": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.statistikk": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "p.sanns.enkel": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker); reknevegen i skjemaet dekkjer ikkje variantane", "p.sanns.terningar": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.s.sannsyn": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "16.1": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "16.5": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.oko.einingspris": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.oko.budsjett": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.d2.lan": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.oko.annuitet": "mellomresultat med meir enn 3 gjeldande siffer", "n.s.laan": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.handel": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "p.funk.kvadr": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.funk.vekstkalk": "mellomresultat med meir enn 3 gjeldande siffer; gonging utan eittsifra eller rund faktor", "p.funk.type": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.funk.modellgyldig": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.s.funksamanlikn": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.s.modell": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "p.prog.lokke": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.prog.while": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "p.prog.liste": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.prog.feil": "under 5 % av oppgåvene kan løysast i hovudet (ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker); reknevegen bruker tal som ikkje står i oppgåva)", "n.prog.simuler": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.prog.algoritme": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.prog.vekst": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.prog.rekkje": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.prog.nestla": "ingen reknemetadata (til dømes π, avrunding av irrasjonale tal, tabellar eller løkker)", "n.s.program": "samansett oppgåve med fleire delsvar og meir enn 3 reknesteg til saman", "n.tal.primbrok": "krev papir: faktorisering og utrekning i fleire steg", "n.alg.figurmonster": "krev papir: figur, mønster og utrekning av figur nummer n", "n.alg.figuruttrykk": "krev papir: figur og eige uttrykk for mønsteret", "n.funk.rep": "krev papir: tabell, graf eller uttrykk som må reknast ut eller lesast av", "n.prog.forbetre": "krev papir: programmet må følgjast linje for linje for å finne feilen", "n.geo.trekanttype": "krev papir: kvadrering og samanlikning av tre sidelengder", "n.geo.endreforut": "krev papir: areal, omkrins og uttrykk må reknast ut", "n.prog.sannsyn": "krev papir: programmet må følgjast og sannsynet må reknast ut" }
};
/** Kapittel med færre enn 3 typar på ei vanskegrad: fallback med grunngjeving (AK16/AK19). */
/* v9.1 (4b2): kapittel v8 på 10. trinn har no 4 typar på A og C (dei nye programtypane har fraTrinn 7 og ligg òg i poolen for 10. trinn), så fallback er fjerna. v9.1 (4c1): kapittel v6 på 10. trinn har no minst 3 typar på A, B og C (dei seks nye økonomitypane), så fallback for v6 er fjerna. */
export const VANSKE_FALLBACK = { 7: {"v4": {"C": "Berre 2 oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}}, 8: {"h4": {"B": "Berre 2 oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad B. Næraste vanskegrad blir brukt.", "C": "Ingen oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}, "h7": {"C": "Berre 2 oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}, "v1": {"C": "Berre 2 oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}, "v3": {"A": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad A. Næraste vanskegrad blir brukt.", "B": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad B. Næraste vanskegrad blir brukt.", "C": "Ingen oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}, "v5": {"A": "Berre 2 oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad A. Næraste vanskegrad blir brukt.", "C": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}, "v6": {"A": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad A. Næraste vanskegrad blir brukt.", "B": "Berre 2 oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad B. Næraste vanskegrad blir brukt.", "C": "Ingen oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}}, 9: {"v1": {"C": "Berre 2 oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}, "v3": {"A": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad A. Næraste vanskegrad blir brukt.", "B": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad B. Næraste vanskegrad blir brukt.", "C": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}, "v6": {"A": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad A. Næraste vanskegrad blir brukt.", "B": "Berre 2 oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad B. Næraste vanskegrad blir brukt.", "C": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}, "v7": {"A": "Ingen oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad A. Næraste vanskegrad blir brukt."}}, 10: {"v1": {"C": "Berre 2 oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}, "v3": {"A": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad A. Næraste vanskegrad blir brukt.", "B": "Berre 1 oppgåvetype i kapittelet kan løysast i hovudet på vanskegrad B. Næraste vanskegrad blir brukt.", "C": "Berre 2 oppgåvetypar i kapittelet kan løysast i hovudet på vanskegrad C. Næraste vanskegrad blir brukt."}} };
// VANSKEKART:SLUTT
export const VANSKE_MIN_PER_KAPITTEL = VANSKE.minTyparPerKapittel;
export function vanskarForType(trinn, id) { const k = VANSKEKART[trinn] && VANSKEKART[trinn][id]; return k ? k.split("") : []; }
export function harVanske(trinn, id) { return vanskarForType(trinn, id).length > 0; }
/** Rekkjefølgja for fallback: vald vanskegrad, så næraste, lågare først. */
export function naboVanskar(v) { return v === "A" ? ["A", "B", "C"] : v === "C" ? ["C", "B", "A"] : ["B", "A", "C"]; }
const _kapV = {};
/** AK16: vanskegrada som blir brukt i eit kapittel. Har kapittelet færre enn 3 typar på vald vanskegrad, blir næraste brukt (lågare først). */
export function kapittelVanske(trinn, kap, v) {
  const nokkel = trinn + "|" + kap + "|" + v; if (_kapV[nokkel]) return _kapV[nokkel];
  const c = __oppgavemeta.kapittelFor(trinn).find(x => x.id === kap), typar = c ? c.typar.filter(id => TYPE[id] && !TYPE[id].samansett) : [];
  const tal = w => typar.filter(id => vanskarForType(trinn, id).indexOf(w) >= 0).length;
  let ut = null; for (const w of naboVanskar(v)) if (tal(w) >= VANSKE_MIN_PER_KAPITTEL) { ut = { v: w, fallback: w !== v, typar: tal(w) }; break; }
  /* Ingen vanskegrad har nok typar: kvar type blir laga på næraste vanskegrad han har (blanda). */
  if (!ut) ut = { v: null, fallback: true, blanda: true, typar: typar.filter(id => vanskarForType(trinn, id).length).length };
  return (_kapV[nokkel] = ut);
}
/** Vanskegrada ein type blir laga på i Sveip og Øv meir (kapittelvanskegrada), eller null når typen ikkje er med der. */
export function vanskeForType(trinn, id, v) { const t = TYPE[id]; if (!t) return null; const kv = kapittelVanske(trinn, t.kapittel, v); if (kv.blanda) return vanskeEksplisitt(trinn, id, v); return vanskarForType(trinn, id).indexOf(kv.v) >= 0 ? kv.v : null; }
/** Øving på utvalde typar (målretta, oppgåvetype): næraste vanskegrad typen har (lågare først), eller null. */
export function vanskeEksplisitt(trinn, id, v) { const har = vanskarForType(trinn, id); return naboVanskar(v).find(w => har.indexOf(w) >= 0) || null; }
/** Kapittel på trinnet der vald vanskegrad ikkje har nok typar (for den nøytrale teksten). */
export function vanskeFallbackKapittel(trinn, v) { return __oppgavemeta.kapittelFor(trinn).map(c => Object.assign({ id: c.id, n: c.n }, kapittelVanske(trinn, c.id, v))).filter(x => x.fallback); }

/** v9.0 (2c): oppgåve på vanskegrad v. Eigne frø per vanskegrad (VSALT). Same (id, frø, trinn, v) gir same oppgåve.
 *  Oppgåva får vanske, kladd (reknesteg og mellomresultat) og vanskepoeng. null når greina ikkje gir ei kladdefri oppgåve i bandet. */
function lagVanske(id, fro, trinn, v) {
  if (VANSKAR.indexOf(v) < 0) return null; const t = TYPE[id]; if (!t) return null;
  for (let i = 0; i < VANSKE_FORSOK; i++) {
    const f2 = ((Math.imul((fro >>> 0) ^ VSALT[v], 2654435761) + Math.imul(i + 1, 0x85ebca6b)) >>> 0) || 1;
    const o = lag(id, f2, trinn); if (!o) continue; o.id = id;
    const m = kladdMeta(o); if (!m) continue;
    let s; try { s = vurderKladd(m, o, t.niva); } catch (e) { continue; } if (!s.ok || bandAv(s.poeng) !== v) continue;
    o.fro = fro; o.vanske = v; o.kladd = { steg: m.ops.length, ops: m.ops, mellom: m.ops.map(x => x.r), omgj: m.omgj || 0, svar: m.svar, kjelde: m.kjelde || "skjema", ingenRekning: !!m.ingenRekning }; o.vanskePoeng = s.poeng;
    return o;
  }
  return null;
}

// ===== MODUL: js/tasks/historikk.js =====
export const SETT_NOKKEL = "matte.v8.sett";
/** Historikk i minnet: { v:2, h:{ typeId:[nøkkel…] }, n: tal kort sidan start, sist:{ nøkkel: kortnr } (berre for LRU) }. */
export function nyHistorikk(raa) {
  const o = raa && raa.v === 2 && raa.h && typeof raa.h === "object" ? raa : { v: 2, h: {} };
  const H = { v: 2, h: {}, n: +o.n || 0, sist: {}, naer: {} };
  for (const k in o.h) if (Array.isArray(o.h[k])) H.h[k] = o.h[k].filter(x => typeof x === "string" && x.length <= 8);
  if (o.sist && typeof o.sist === "object") for (const k in o.sist) if (Number.isFinite(o.sist[k])) H.sist[k] = o.sist[k];
  H._mengd = {}; for (const k in H.h) H._mengd[k] = new Set(H.h[k]);
  return H;
}
function tak(H, typeId, R) {
  const per = Math.min(Number.isFinite(R) ? Math.max(1, Math.floor(R / 2)) : OPPGAVEBANK.historikk.perTypeTak, OPPGAVEBANK.historikk.perTypeTak);
  const a = H.h[typeId]; while (a.length > per) H._mengd[typeId].delete(a.shift());
  let tot = 0; for (const k in H.h) tot += H.h[k].length;
  while (tot > OPPGAVEBANK.historikk.totaltTak) { let eldst = null; for (const k in H.h) if (H.h[k].length && (!eldst || H.h[k].length > H.h[eldst].length)) eldst = k; H._mengd[eldst].delete(H.h[eldst].shift()); tot--; }
}
export function registrer(H, o, R) {
  const k = o.typeId || o.id; if (!H.h[k]) { H.h[k] = []; H._mengd[k] = new Set(); }
  if (!H._mengd[k].has(o.nokkel)) { H.h[k].push(o.nokkel); H._mengd[k].add(o.nokkel); }
  H.n++; H.sist[o.nokkel] = H.n;
  const nv = H.naer[k] || (H.naer[k] = []); nv.push(o.naer); if (nv.length > OPPGAVEBANK.naerDuplikatVindauge) nv.shift();
  tak(H, k, R);
}
export function tilLagring(H) {
  const sist = {}; const lim = H.n - OPPGAVEBANK.lruMinKort * 2; for (const k in H.sist) if (H.sist[k] > lim) sist[k] = H.sist[k];
  return { v: 2, h: H.h, n: H.n, sist };
}
/** Felles inngang. Prøver nye frø, avviser kjende og nær-duplikat, skiftar mal etter 10 forsøk (nytt frø-rom),
 *  og som siste utveg: eldste nøkkel (LRU) med minst 500 kort sidan, berre for «begrensa» typar.
 *  ctx.begrensa skal berre vere sann når den globale kvoten tillèt det (maks éi gjentaking per 500 kort, F4).
 *  Returnerer { oppgave, forsok, kjelde: "ny" | "lru" } eller null (då vel kallaren annan type). */
export function nyOppgave(H, typeId, trinn, ctx) {
  ctx = ctx || {}; const rng = ctx.rng || Math.random, begrensa = !!ctx.begrensa;
  const kjende = H._mengd[typeId] || new Set(), naer = new Set(H.naer[typeId] || []);
  let lru = null, forsok = 0;
  for (let i = 0; i < OPPGAVEBANK.forsok; i++) {
    forsok++;
    const fro = ((rng() * 4294967296) >>> 0) ^ (i >= OPPGAVEBANK.malskifteEtter ? 0x5bd1e995 * (1 + Math.floor(i / OPPGAVEBANK.malskifteEtter)) : 0);
    const o = lag(typeId, fro >>> 0 || 1, trinn, ctx.vanske); if (!o) continue; /* v9.0 (2c): ctx.vanske = vanskegrad (A/B/C) eller ingen */
    o.typeId = typeId;
    if (!kjende.has(o.nokkel) && !naer.has(o.naer)) return { oppgave: o, forsok, kjelde: "ny" };
    if (begrensa && kjende.has(o.nokkel) && H.n - (H.sist[o.nokkel] || 0) >= OPPGAVEBANK.lruMinKort && (!lru || (H.sist[o.nokkel] || 0) < (H.sist[lru.nokkel] || 0))) lru = o;
  }
  return lru ? { oppgave: lru, forsok, kjelde: "lru" } : null;
}

// ===== MODUL: js/tasks/fleirval.js =====
// Lagar fleirval frå eksisterande generatorar utan å endre dei. Rett svar kjem frå fasit.
// Kvart feilalternativ blir kontrollert mot retteverket (felles tolkar) og skal bli avvist.
const FYLL = /ingen av (dei|desse)|alle (dei|desse)|kan ikkje avgjerast/i;
function visTal(x, des) { return Number.isFinite(x) ? fmtTal(x, des) : null; } // skuleformat frå kjerne.js
function desimalar(s) { const m = /[.,](\d+)/.exec(String(s)); return m ? m[1].length : 0; }
function gcd2(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a; }
/** Kandidatar til feilalternativ for talsvar, i prioritert rekkjefølgje (misoppfatningar først). */
function talKandidatar(v, o, des) {
  const ut = [];
  (o.typiskeFeil || []).forEach(w => ut.push(["typisk", +w[0], w[1]]));
  if (v !== 0) ut.push(["forteikn", -v, "Sjekk forteiknet."]);
  [10, 0.1, 100, 0.01].forEach(f => ut.push(["komma", v * f, "Kommaet står feil. Gjer eit overslag."]));
  if (des > 0) ut.push(["avrunding", +(Math.trunc(v * 10 ** des) / 10 ** des + (v > 0 ? -1 : 1) * 10 ** -des).toFixed(des), "Sjekk avrundinga."]);
  if (Number.isInteger(v)) { ut.push(["eitt-unna", v + 1, "Du er éin unna."], ["eitt-unna", v - 1, "Du er éin unna."], ["dobbel", v * 2, "Du har gonga med 2 for mykje."]); if (v % 2 === 0) ut.push(["halv", v / 2, "Du har delt på 2 for mykje."]); }
  else { const st = 10 ** -Math.max(des, 1); ut.push(["steg", v + st, "Sjekk siste siffer."], ["steg", v - st, "Sjekk siste siffer."], ["dobbel", v * 2, ""], ["halv", v / 2, ""]); }
  [3, 5, 9, 11, 2, 4, 7].forEach(d => ut.push(["reserve", v + d * (Number.isInteger(v) ? 1 : 10 ** -Math.max(des, 1)) * (d % 2 ? 1 : -1), ""]));
  return ut;
}
function kandidatar(o) {
  const c = o.retting, f = o.fasit;
  if (!c) return null;
  // Negative alternativ berre når negative tal er naturlege i oppgåva (elles avslører forma svaret).
  const tekst = String(o.sporsmal) + " " + String(o.uttrykk) + " " + String(o.kode || "") + " " + String(o.tabell || "");
  const negOK = /[\u2212-]\s*\d|[\u2212-]\s*\(|\(\s*[\u2212-]/.test(tekst.replace(/<[^>]+>/g, "").replace(/\d\s*[\u2212-]\s*\d/g, "")) || /^\s*[\u2212-]/.test(String(o.fasit));
  const sannsyn = /sannsyn/i.test(tekst) || (TYPE[o.id] && TYPE[o.id].kapittel === "v5" && c.t === "frac");
  const K = kandidatarRaa(o, c, f); if (!K) return null;
  const eiNeg = /\s(kr|cm²|cm³|m²|m³|dm³|cm|km|m|L|kg|g|min|h|t|km\/t|m\/s|GB)$/.test(String(K.rett)) && !/^\u2212/.test(String(K.rett));
  if ((!negOK || eiNeg) && !K.expr) K.feil = K.feil.filter(k => !/^\u2212|^-|= \u2212|og \u2212/.test(String(k[0])));
  if (sannsyn) K.feil = K.feil.filter(k => k[2] == null || (k[2] >= 0 && k[2] <= 1));
  // Kontaktark (PROMPT 2): heiltalssvar i oppgåver utan desimaltal skal ikkje få desimale feilalternativ (avslører svaret).
  if (c.t === "num" && Number.isInteger(+c.v) && !/\d[.,]\d/.test(tekst.replace(/<[^>]+>/g, "")) && !/[.,]/.test(String(o.fasit))) K.feil = K.feil.filter(k => k[2] == null || Number.isInteger(Math.round(k[2] * 1e9) / 1e9));
  return K;
}
function kandidatarRaa(o, c, f) {
  if (c.t === "num") {
    const v = +String(c.v).replace(",", "."), des = Math.min(4, desimalar(String(f).replace(",", ".")));
    if (!Number.isFinite(v)) return null; // t.d. «16*pi»: krev fritekst
    const eining = (String(o.svar).replace(/<[^>]+>/g, "").match(/\s(%|kr|cm³|cm²|m²|m³|dm³|cm|km\/t|km|m\/s|min\/km|min|°C|°|L|kg|g|m|h|t|dagar|år|GB|prosentpoeng)$/) || [""])[0];
    return { rett: visTal(v, des || null) + eining, feil: talKandidatar(v, o, des).filter(k => Number.isFinite(k[1])).map(k => [visTal(k[1], des || null) + eining, k[2], k[1]]) };
  }
  if (c.t === "frac") {
    const [p, q] = String(c.v).split("/").map(Number); if (!q) return null;
    const vis = (a, b) => { const g = gcd2(a, b) || 1; a /= g; b /= g; if (b < 0) { a = -a; b = -b; } return b === 1 ? visTal(a) : (a < 0 ? "\u2212" : "") + Math.abs(a) + "/" + b; };
    const w = (o.typiskeFeil || []).map(x => { const val = +x[0]; for (let d = 2; d <= 60; d++) { const n = Math.round(val * d); if (Math.abs(n / d - val) < 1e-9) return [vis(n, d), x[1], val]; } return null; }).filter(Boolean);
    const kand = w.concat([[vis(q, p), "Du har snudd brøken.", q / p], [vis(-p, q), "Sjekk forteiknet.", -p / q], [vis(p + 1, q), "", (p + 1) / q], [vis(p, q + 1), "", p / (q + 1)], [vis(p - 1, q), "", (p - 1) / q], [vis(p + q, q), "", (p + q) / q], [vis(p, 2 * q), "", p / (2 * q)], [vis(2 * p, q), "", 2 * p / q]]);
    return { rett: vis(p, q), feil: kand.filter(k => k[0] && k[2] !== 0 || k[0] === "0") };
  }
  if (c.t === "choice") {
    if (!Array.isArray(c.oh) || c.oh.length < 3) return null; // to-alternativ-variant: krev fritekst
    const rett = c.oh[c.k]; return { rett: String(rett), feil: c.oh.filter((x, i) => i !== c.k).map(x => [String(x), "", null]), choice: true };
  }
  if (c.t === "assign") {
    const ks = Object.keys(c.v); const v = ks.map(k => +c.v[k]); if (v.some(x => !Number.isFinite(x))) return null;
    const vis = arr => ks.map((k, i) => k + " = " + visTal(arr[i])).join(", ");
    const kand = [[vis(v.slice().reverse()), "Du har bytt om verdiane.", null], [vis([v[0], -v[1]]), "Sjekk forteiknet.", null], [vis([-v[0], v[1]]), "Sjekk forteiknet.", null], [vis([v[0] + 1, v[1]]), "", null], [vis([v[0], v[1] + 1]), "", null], [vis([v[0] - 1, v[1] - 1]), "", null], [vis([v[0] * 2, v[1]]), "", null]];
    return { rett: vis(v), feil: kand, assign: true };
  }
  if (c.t === "ineq") {
    const m = /^([a-z])(<=|>=|<|>)(-?[\d.]+)$/.exec(String(c.v)); if (!m) return null;
    const sym = { "<": "<", ">": ">", "<=": "≤", ">=": "≥" }, flip = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" }, n0 = +m[3];
    const vis = (op, n) => m[1] + " " + sym[op] + " " + visTal(n), rett = vis(m[2], n0);
    return { rett, feil: [[vis(flip[m[2]], n0), "Teiknet skal snu når du deler på eit negativt tal.", null], [vis(m[2], -n0), "Sjekk forteiknet.", null], [vis(flip[m[2]], -n0), "", null], [vis(m[2], n0 + 1), "", null], [vis(m[2], n0 - 1), "", null]], ineq: true };
  }
  if (c.t === "pow") {
    const e = +c.e; return { rett: c.b + "^" + e, feil: [[c.b + "^" + (e + 1), "", null], [c.b + "^" + (e - 1), "", null], [c.b + "^" + (2 * e), "", null], [c.b + "^" + Math.max(2, Math.round(e / 2)), "", null]].filter(x => x[0] !== c.b + "^" + e), pow: true };
  }
  if (c.t === "list" && Array.isArray(c.v)) {
    const v = c.v.map(Number); if (v.some(x => !Number.isFinite(x))) return null;
    const vis = a => a.map(x => visTal(x)).join(" og ");
    return { rett: vis(v), feil: [[vis(v.map(x => -x)), "Sjekk forteikna.", null], [vis(v.map(x => x + 1)), "", null], [vis(v.map((x, i) => i ? x : x - 1)), "", null], [vis(v.map((x, i) => i ? x + 2 : x)), "", null]], list: true };
  }
  if (c.t === "any" && Array.isArray(c.a)) { const sub = Object.assign({}, o, { retting: c.a[0] }); const K = kandidatarRaa(sub, c.a[0], f); return K ? Object.assign(K, { anyRot: true }) : null; }
  if (c.t === "expr" || c.t === "fakt") return uttrykkKandidatar(String(c.v), (c.vars || (c.t === "fakt" ? "x" : "xyab")).toLowerCase());
  if (c.t === "std") {
    const v = +c.v; if (!Number.isFinite(v) || v === 0) return null; const e = Math.floor(Math.log10(Math.abs(v))), m = +(v / 10 ** e).toPrecision(6);
    const vis = (mm, ee) => visTal(mm) + " · 10^" + (ee < 0 ? "\u2212" + -ee : ee);
    return { rett: vis(m, e), feil: [[vis(m, e + 1), "Tel kor mange plassar kommaet flyttar seg.", null], [vis(m, e - 1), "Tel kor mange plassar kommaet flyttar seg.", null], [vis(m, -e), "Sjekk forteiknet i eksponenten.", null], [vis(m, e + 2), "", null], [vis(+(m + 1 < 10 ? m + 1 : m - 1).toFixed(6), e), "", null]], std: true };
  }
  if (c.t === "prim") {
    const N = +c.v, f = []; let x = N; for (let d = 2; d * d <= x; d++) while (x % d === 0) { f.push(d); x /= d; } if (x > 1) f.push(x);
    if (f.length < 2) return null; const vis = a => a.slice().sort((p, q) => p - q).join(" · ");
    const k = [[vis(f.slice(1)), "Produktet må bli " + N + ".", null], [vis(f.concat([2])), "Produktet må bli " + N + ".", null], [vis([f[0] * f[1]].concat(f.slice(2))), "Alle faktorane må vere primtal.", null], [vis(f.slice(0, -1).concat([f[f.length - 1] + 2])), "", null], [vis([f[0]].concat(f.slice(2)).concat([3])), "", null]];
    return { rett: vis(f), feil: k.filter(z => z[0] !== vis(f)), prim: true };
  }
  return null;
}
/** Feilalternativ for algebra: symbolske perturbasjonar av fasit (forteikn, tal, manglande ledd, snudd brøk).
 *  Ekvivalens blir avgjord numerisk med den felles tolkaren. */
function uttrykkKandidatar(fasit, vars) {
  const V = vars.split(""), norm = s => normaliser(s).replace(/^[a-z](\([a-z]\))?=/, "");
  let tre; try { tre = tolk(norm(fasit), V); } catch (e) { return null; }
  const pkt = [0.37, 1.73, -2.41].map((a, i) => { const env = {}; V.forEach((x, j) => { env[x] = a + 0.29 * j + 0.13 * i * j; }); return env; });
  const sign = s => { try { const t = tolk(norm(s), V); return pkt.map(e => Math.round(rekn(t, e) * 1e7) / 1e7).join("|"); } catch (e) { return null; } };
  const ut = [], f = fasit.replace(/\s+/g, "");
  for (let i = 0; i < f.length; i++) if ((f[i] === "+" || f[i] === "-") && i > 0 && f[i - 1] !== "(" && f[i - 1] !== "^") ut.push([f.slice(0, i) + (f[i] === "+" ? "-" : "+") + f.slice(i + 1), "Sjekk forteiknet.", "forteikn"]);
  if (/^-/.test(f)) ut.push([f.slice(1), "Sjekk forteiknet.", "forteikn"]); else if (!/^\(/.test(f)) ut.push(["-" + f, "Sjekk forteiknet.", "forteikn"]);
  const ledd = f.match(/[+-]?[^+-]+/g) || []; if (ledd.length >= 2 && !/[()]/.test(f)) ledd.forEach((l, i) => { const r = ledd.filter((_, j) => j !== i).join("").replace(/^\+/, ""); if (r) ut.push([r, "Det manglar eit ledd.", "ledd"]); });
  const sl = /^(.+)\/(.+)$/.exec(f); if (sl && !/[+-]/.test(sl[1] + sl[2]) || sl && /^\(.*\)$/.test(sl[2])) ut.push([sl[2].replace(/^\((.*)\)$/, "$1") + "/" + (/[+-]/.test(sl[1]) ? "(" + sl[1] + ")" : sl[1]), "Du har snudd brøken.", "snudd"]);
  const tal = [...f.matchAll(/\d+(\.\d+)?/g)];
  tal.forEach(m => { const n = +m[0], st = m.index, en = st + m[0].length; [n + 1, n * 2, Math.max(0, n - 1), n + 2].forEach(z => { if (z !== n && z > 0 || (z === 0 && n > 1)) ut.push([f.slice(0, st) + String(z) + f.slice(en), "", "tal"]); }); });
  const rettSig = sign(f); if (!rettSig) return null;
  const vis = s => s.replace(/\*\*/g, "^").replace(/\^2(?!\d)/g, "²").replace(/\^3(?!\d)/g, "³").replace(/\*/g, " · ").replace(/(\d)\.(\d)/g, "$1,$2").replace(/([^\s(])([+-])/g, "$1 $2 ").replace(/^-/, "\u2212").replace(/ - /g, " \u2212 ").replace(/\(-/g, "(\u2212").replace(/\bpi\b/g, "π");
  const sett = new Set([rettSig]), feil = [];
  ut.forEach(([s, forkl]) => { const sg = sign(s); if (!sg || sett.has(sg) || /NaN|Infinity/.test(sg)) return; sett.add(sg); feil.push([vis(s), forkl, null, s]); });
  return { rett: vis(f), feil, expr: true, raa: f };
}
/** Svar slik retteverket ventar det (for kontroll av feilalternativ). */
function somSvar(tekst, c) {
  if (c.t === "std") return String(tekst).replace(/\u2212/g, "-").replace(/\u00a0/g, "").replace(/ · /g, "*");
  const s = String(tekst).replace(/\u2212/g, "-").replace(/\u00a0/g, "");
  if (c.t === "list") return s.split(" og ");
  if (c.t === "ineq") return s.replace("≤", "<=").replace("≥", ">=");
  return s;
}
/** Lagar eit fleirvalssett. rng = seedbar tilfeldigheit. Returnerer { alternativ[], rett, k, forklaring[] } eller null. */
export function fleirval(o, rng) {
  rng = rng || Math.random; if (!o || o.samansett) return null;
  const K = kandidatar(o); if (!K || !K.rett) return null;
  let c = o.retting; const u = rng();
  let n = u < 0.75 ? 4 : u < 0.96 ? 3 : 5; n = Math.max(OPPGAVEMENGD.alternativ.min, Math.min(OPPGAVEMENGD.alternativ.maks, n));
  const sett = new Set([K.rett]), verdiar = [], feil = [];
  if (K.anyRot) c = c.a[0];
  const verdiAv = t => { if (K.choice || K.assign || K.list || K.ineq || K.pow || K.expr || K.prim) return t; if (K.std) { const m = /^(.+) · 10\^(.+)$/.exec(String(t).replace(/\u2212/g, "-")); return m ? +(+m[1].replace(",", ".") * 10 ** +m[2]).toPrecision(10) : t; } /* revisjon P4: relativ presisjon (små tal vart rekna som like) */ const x = String(t).replace(/\u2212/g, "-").replace(/\u00a0/g, "").replace(/[^\d.,/\-]/g, "").replace(",", "."); const p = x.split("/"); const v = p.length === 2 ? +p[0] / +p[1] : +x; return Number.isFinite(v) ? Math.round(v * 1e9) / 1e9 : t; };
  verdiar.push(verdiAv(K.rett));
  for (const [tekst, forkl, , raa] of K.feil) {
    if (feil.length >= n - 1) break;
    if (!tekst || sett.has(tekst) || FYLL.test(tekst)) continue;
    const v = verdiAv(tekst); if (verdiar.some(x => x === v)) continue; // ingen ekvivalente duplikat (0,5 = 1/2 = 50 %)
    if (!K.choice && rett(c, raa != null ? raa : somSvar(tekst, c)).ok) continue; // retteverket må avvise feilalternativet
    sett.add(tekst); verdiar.push(v); feil.push([tekst, forkl || ""]);
  }
  if (feil.length < OPPGAVEMENGD.alternativ.min - 1) return null;
  if (!K.choice && !rett(c, K.raa != null ? K.raa : somSvar(K.rett, c)).ok) return null; // rett svar må godkjennast av retteverket
  const alle = [[K.rett, ""]].concat(feil);
  for (let i = alle.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = alle[i]; alle[i] = alle[j]; alle[j] = t; }
  const k = alle.findIndex(a => a[0] === K.rett);
  return { alternativ: alle.map(a => a[0]), forklaring: alle.map(a => a[1]), k, rett: K.rett };
}

// ===== MODUL: js/content/kontekstbank.js (flytta til kjerne.js i PROMPT 2, re-eksportert her) =====
export { KONTEKST, kontekst } from "./kjerne.js";

// ===== MODUL: js/tasks/samansett.js (infrastruktur, innhald i PROMPT 2) =====
/** Validerer ei samansett oppgåve { delsporsmal:[{del:"a", sporsmal, retting, fasit}] } og løysingssteg (siste steg lik fasit). */
export function validerSamansett(o) {
  if (!o || !Array.isArray(o.delsporsmal) || o.delsporsmal.length < 2) return false;
  const delar = o.delsporsmal.map(d => d.del); if (new Set(delar).size !== delar.length || delar.some(d => !/^[a-h]$/.test(d))) return false;
  return o.delsporsmal.every(d => d.retting && rett(d.retting, Array.isArray(d.fasit) ? d.fasit : String(d.fasit)).ok);
}
export function validerSteg(steg, fasit) { return Array.isArray(steg) && steg.length >= 1 && steg.every(s => typeof s === "string" && s.trim() && s.indexOf("\n") < 0) && String(steg[steg.length - 1]).replace(/\s/g, "").endsWith(String(fasit).replace(/\s/g, "")); }
