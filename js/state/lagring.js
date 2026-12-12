/* Lagring i localStorage med versjonert migrering.
 * Nøkkelen «matte.v8» blir behalden, slik at ein eventuell tilbakerulling til v5.x
 * framleis kan lese data. Nye felt er berre tillegg (schema 9). */
import { KAPITTEL } from "../content/kapittel.js";
import { META } from "../content/oppgavemeta.js";

export const NOKKEL = "matte.v8", SETT = "matte.v8.sett", SCHEMA = 9;
export const GRENSER = { logg: 6000, sett: 4000, testar: 200, dagar: 1000 };

export function standard() { return { schema: SCHEMA, profile: "haust", dagens: "malretta", theme: "auto", fs: 1, log: [], days: [], tests: [] }; }

/** Migrerer eit lagra objekt (v8 eller nyare) til gjeldande schema. Endrar ikkje innhaldet i logg og testar. */
export function migrer(s) {
  if (!s || typeof s !== "object") return standard();
  const ut = Object.assign(standard(), s);
  if (!s.schema || s.schema < 9) {
    // v8 → v9: felt-validering og kapittel på loggpostar som manglar det
    ut.log = (Array.isArray(s.log) ? s.log : []).filter(e => e && typeof e.g === "string" && typeof e.t === "number" && (e.r === 0 || e.r === 1 || e.r === 2))
      .map(e => (e.c ? e : Object.assign({}, e, { c: META[e.g] ? META[e.g][1] : e.c })));
    ut.tests = (Array.isArray(s.tests) ? s.tests : []).filter(x => x && x.type && typeof x.grade === "number");
    ut.days = (Array.isArray(s.days) ? s.days : []).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d));
    ut.schema = 9;
  }
  if (["haust", "var", "eksamen"].indexOf(ut.profile) < 0) ut.profile = "haust";
  if (ut.dagens !== "fritt") ut.dagens = "malretta";
  if (["auto", "light", "dark"].indexOf(ut.theme) < 0) ut.theme = "auto";
  ut.fs = Math.min(1.3, Math.max(0.85, +ut.fs || 1));
  return avgrens(ut);
}
export function avgrens(s) {
  if (s.log.length > GRENSER.logg) s.log = s.log.slice(-GRENSER.logg);
  if (s.tests.length > GRENSER.testar) s.tests = s.tests.slice(-GRENSER.testar);
  if (s.days.length > GRENSER.dagar) s.days = s.days.slice(-GRENSER.dagar);
  return s;
}
function lesJson(lager, k) { try { const v = lager.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }

export function last(lager) {
  let s = lesJson(lager, NOKKEL);
  if (!s) {
    s = {};
    const o = lesJson(lager, "matte.oving.v1"); if (o && Array.isArray(o.days)) s.days = o.days.slice();
    const m = lesJson(lager, "matte.v1"); if (m && m.set) { s.theme = m.set.theme; s.fs = m.set.fs; }
  }
  return migrer(s);
}
export function lagre(lager, s) {
  avgrens(s);
  try { lager.setItem(NOKKEL, JSON.stringify(s)); return true; }
  catch (e) { // fullt lager: kutt eldste logg og prøv igjen
    try { s.log = s.log.slice(-Math.floor(s.log.length / 2)); lager.removeItem(SETT); lager.setItem(NOKKEL, JSON.stringify(s)); return true; } catch (e2) { return false; }
  }
}
export function lastSett(lager) { const a = lesJson(lager, SETT); return new Set(Array.isArray(a) ? a.slice(-GRENSER.sett) : []); }
export function lagreSett(lager, sett) { const a = Array.from(sett).slice(-GRENSER.sett); try { lager.setItem(SETT, JSON.stringify(a)); } catch (e) { /* ikkje kritisk */ } }

export function eksport(s, dato) { return JSON.stringify({ app: "matte", v: 9, dato: dato, data: s }); }
/** Les ein sikkerheitskopi. Godtek format v8 og v9. Returnerer { ok, data, dato, feil }. */
export function importer(tekst) {
  let o; try { o = JSON.parse(tekst); } catch (e) { return { ok: false, feil: "Fila er ikkje ein gyldig sikkerheitskopi." }; }
  if (!o || o.app !== "matte" || !o.data || (o.v !== 8 && o.v !== 9)) return { ok: false, feil: "Fila er ikkje ein sikkerheitskopi frå denne appen (versjon 8 eller nyare)." };
  return { ok: true, data: migrer(o.data), dato: o.dato };
}
export { KAPITTEL };
