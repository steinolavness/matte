/* Lite testrammeverk utan avhengigheiter. Køyrer både i nettlesar (tests.html) og i Node. */
export const RESULTAT = [];
let gruppe = "";
export function gruppa(namn, fn) { const g = gruppe; gruppe = namn; try { fn(); } finally { gruppe = g; } }
export function test(namn, fn) {
  try { fn(); RESULTAT.push({ gruppe, namn, ok: true }); }
  catch (e) { RESULTAT.push({ gruppe, namn, ok: false, feil: String(e && e.message || e) }); }
}
export function sann(v, m) { if (!v) throw new Error(m || "venta sann"); }
export function lik(a, b, m) { if (a !== b) throw new Error((m ? m + ": " : "") + "venta " + JSON.stringify(b) + ", fekk " + JSON.stringify(a)); }
export function samandrag() { const ok = RESULTAT.filter(r => r.ok).length; return { tal: RESULTAT.length, ok, feil: RESULTAT.length - ok, feilliste: RESULTAT.filter(r => !r.ok) }; }
export const MERKNADER = [];
export function merknad(m) { MERKNADER.push(m); }
