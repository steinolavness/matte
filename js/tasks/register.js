/* Register over alle oppgåvetypar i felles format.
 * Kvar type: { id, kapittel, namn, kalkulator, niva, lag(rng) }.
 * lag(rng) returnerer { sporsmal, uttrykk, kode, tabell, figur, svar, retting, fasit, metode, hint, typiskeFeil }. */
import { G } from "./haust.js";
import { SK } from "./pensum.js";
import { NYE } from "./nye.js";
import { brukRng } from "./hjelp.js";
import { lagRng, nyttFro } from "../core/rng.js";
import { META } from "../content/oppgavemeta.js";
import { rett } from "../core/retting.js";

const GEN = {};
Object.keys(G).forEach(id => { GEN[id] = G[id]; });
SK.forEach(s => { GEN[s.id] = s.gen; });
NYE.forEach(s => { GEN[s.id] = s.gen; });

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
    typiskeFeil: (v.w || []).filter(w => isFinite(w[0]) && !rett(v.c, String(w[0])).ok)
  };
}
function kjor(id, rng) {
  const gml = brukRng(rng);
  try { return GEN[id](); } finally { brukRng(gml); }
}
export const OPPGAVETYPAR = Object.keys(META).filter(id => GEN[id]).map(id => {
  const m = META[id];
  return { id, kapittel: m[1], namn: m[0], niva: m[2], kalkulator: !!m[3], lag: rng => tilFormat(id, kjor(id, rng), null) };
});
export const TYPE = {}; OPPGAVETYPAR.forEach(t => { TYPE[t.id] = t; });
export function harGenerator(id) { return !!GEN[id]; }
export function alleGeneratorId() { return Object.keys(GEN); }

/** Lagar oppgåva for eit gitt frø. Same frø gir same oppgåve. Kastar ikkje: returnerer null ved feil. */
export function lagMedFro(id, fro) {
  if (!GEN[id]) return null;
  try { const v = kjor(id, lagRng(fro)); if (!v || !v.c) return null; return tilFormat(id, v, fro); } catch (e) { return null; }
}
/** Lagar ei ny oppgåve. «unngå» er eit sett med fingeravtrykk som ikkje skal kome att. */
export function lagNy(id, unnga) {
  let siste = null;
  for (let k = 0; k < 40; k++) {
    const fro = nyttFro(), v = lagMedFro(id, fro); if (!v) continue;
    siste = v; v.fingeravtrykk = fingeravtrykk(v);
    if (!unnga || !unnga.has(v.fingeravtrykk)) return v;
  }
  return siste;
}
export function fingeravtrykk(v) {
  const s = v.id + "|" + String(v.sporsmal).replace(/<[^>]+>/g, "") + "|" + String(v.uttrykk).replace(/<[^>]+>/g, "") + "|" + (v.kode || "") + "|" + (v.tabell || "") + "|" + (v.figur || "");
  let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36);
}
