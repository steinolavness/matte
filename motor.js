// SPDX-License-Identifier: MIT
import * as __oppgavemeta from "./lareplan.js";
import * as __nye from "./oppgaver-3.js";
import * as __pensum from "./oppgaver-2.js";
import * as __haust from "./oppgaver-1.js";
import * as __hjelp from "./kjerne.js";
import * as __retting from "./kjerne.js";
import * as __rng from "./kjerne.js";
// Innhald: js/tasks/register.js (v6.1), js/tasks/nokkel.js, js/tasks/historikk.js, js/tasks/fleirval.js, js/tasks/motor.js (generatorkontrakt), js/content/kontekstbank.js
import { OPPGAVEBANK, OPPGAVEMENGD, TRINN } from "./config.js";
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
  const gml = brukRng(rng), g = trinn === 7 && GEN7[id] ? GEN7[id] : GEN[id];
  try { return g(); } finally { brukRng(gml); }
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
export function froFor(fro, trinn) { return (Math.imul((fro >>> 0) ^ (trinn === 7 ? 0x9e3779b9 : 0), 2246822519) >>> 0) || 1; }
/** Generatorkontrakt: lag(frø, trinn) → oppgåve eller null. Feil i ein generator stoppar aldri økta. */
export function lag(id, fro, trinn) {
  trinn = trinn || TRINN.standard;
  const t = TYPE[id]; if (!t) return null;
  if (t.niva > (TRINN.maksNivaPerTrinn[trinn] || 3)) return null;
  const o = lagMedFro(id, froFor(fro, trinn), trinn); if (!o) return null;
  if (/NaN|undefined|Infinity/.test(String(o.sporsmal) + o.uttrykk + o.svar + o.metode)) return null;
  o.fro = fro; o.trinn = trinn; o.malId = malIdAv(o); o.kladdAnbefalt = !!(t.kalkulator || t.niva >= 2);
  o.nokkelgrunnlag = nokkelgrunnlag(o, trinn); o.nokkel = nokkel(o, trinn); o.naer = naerNokkel(o, trinn);
  return o;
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
    const o = lag(typeId, fro >>> 0 || 1, trinn); if (!o) continue;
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
