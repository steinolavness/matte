// SPDX-License-Identifier: MIT
import { PROFIL, LAGRING, TRINN, KOMPETANSE, ADAPTIV, TIPS, MILEPAEL, OPPGAVEMENGD, INNSIKT, OPPGAVEBANK, JURIDISK, STREAK } from "./config.js";
import * as __lp from "./lareplan.js";
import * as __m from "./motor.js";
import { KOPLING, KOMPETANSEMAAL } from "./lareplan.js";
import * as __kapittel from "./lareplan.js";
import * as __oppgavemeta from "./lareplan.js";
// Innhald: js/state/tid.js, js/state/lagring.js, js/state/analyse.js (v6.1), js/state/kalender.js, js/state/robustlager.js, js/state/profil.js, js/state/trinn.js (v9.0: aktivtTrinn, per-trinn-tilstand, byttTrinn), js/state/migrering.js (schema 12 i v9.0), js/state/sikkerheitskopi.js, js/ui/personleg.js (DOM-fri namnemodul), js/state/kompetanse.js, js/state/okt.js, js/state/adaptiv.js, js/state/tipsval.js, js/state/milepael.js, js/state/tilbakemelding.js, js/state/anbefaling.js, js/state/minefeil.js, js/state/innsikt.js, js/state/maaloppnaaing.js, js/state/kunnskap.js, js/state/rapport.js
// v8.0 (A1): prøver, karakterar, datoar, plan, førebuing, øvingsark, dagsmål og eigenvurdering er fjerna.
// ===== MODUL: js/state/tid.js =====
const __tid = (() => {
/* Datohjelparar. Alle datoar som tekst «ÅÅÅÅ-MM-DD» i lokal tid. */
function dstr(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
let _no = () => new Date();
function setNo(f) { _no = f || (() => new Date()); }
function no() { return _no(); }
function idag() { return dstr(_no()); }
function leggTilDagar(k, fra) { const d = fra ? new Date(fra + "T12:00:00") : new Date(_no().getTime()); d.setDate(d.getDate() + k); return dstr(d); }
function dagarMellom(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5); }
function nnDato(s) { const x = String(s).split("-"); return (+x[2]) + "." + (+x[1]) + "."; }
function sidan(ts) { const d = dagarMellom(dstr(new Date(ts)), idag()); return d <= 0 ? "i dag" : d === 1 ? "i går" : d + " dagar sidan"; }
function mmss(sek) { sek = Math.max(0, Math.round(sek)); return Math.floor(sek / 60) + ":" + ("0" + sek % 60).slice(-2); }

return {dstr, setNo, no, idag, leggTilDagar, dagarMellom, nnDato, sidan, mmss};
})();
// ===== MODUL: js/state/lagring.js =====
const __lagring = (() => {
/* Lagring i localStorage med versjonert migrering.
 * Nøkkelen «matte.v8» blir behalden, slik at ein eventuell tilbakerulling til v5.x
 * framleis kan lese data. Nye felt er berre tillegg (schema 9). */
const { KAPITTEL } = __kapittel;
const { META } = __oppgavemeta;

const NOKKEL = "matte.v8", SETT = "matte.v8.sett", SCHEMA = 9;
const GRENSER = { logg: 6000, sett: 4000, testar: 200, dagar: 1000 };

function standard() { return { schema: SCHEMA, profile: "haust", dagens: "malretta", theme: "auto", fs: 1, log: [], days: [], tests: [] }; }

/** Migrerer eit lagra objekt (v8 eller nyare) til gjeldande schema. Endrar ikkje innhaldet i logg og testar. */
function migrer(s) {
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
function avgrens(s) {
  if (s.log.length > GRENSER.logg) s.log = s.log.slice(-GRENSER.logg);
  if (s.tests.length > GRENSER.testar) s.tests = s.tests.slice(-GRENSER.testar);
  if (s.days.length > GRENSER.dagar) s.days = s.days.slice(-GRENSER.dagar);
  return s;
}
function lesJson(lager, k) { try { const v = lager.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }

function last(lager) {
  let s = lesJson(lager, NOKKEL);
  if (!s) {
    s = {};
    const o = lesJson(lager, "matte.oving.v1"); if (o && Array.isArray(o.days)) s.days = o.days.slice();
    const m = lesJson(lager, "matte.v1"); if (m && m.set) { s.theme = m.set.theme; s.fs = m.set.fs; }
  }
  return migrer(s);
}
function lagre(lager, s) {
  avgrens(s);
  try { lager.setItem(NOKKEL, JSON.stringify(s)); return true; }
  catch (e) { // fullt lager: kutt eldste logg og prøv igjen
    try { s.log = s.log.slice(-Math.floor(s.log.length / 2)); lager.removeItem(SETT); lager.setItem(NOKKEL, JSON.stringify(s)); return true; } catch (e2) { return false; }
  }
}
function lastSett(lager) { const a = lesJson(lager, SETT); return new Set(Array.isArray(a) ? a.slice(-GRENSER.sett) : []); }
function lagreSett(lager, sett) { const a = Array.from(sett).slice(-GRENSER.sett); try { lager.setItem(SETT, JSON.stringify(a)); } catch (e) { /* ikkje kritisk */ } }

function eksport(s, dato) { return JSON.stringify({ app: "matte", v: 9, dato: dato, data: s }); }
/** Les ein sikkerheitskopi. Godtek format v8 og v9. Returnerer { ok, data, dato, feil }. */
function importer(tekst) {
  let o; try { o = JSON.parse(tekst); } catch (e) { return { ok: false, feil: "Fila er ikkje ein gyldig sikkerheitskopi." }; }
  if (!o || o.app !== "matte" || !o.data || (o.v !== 8 && o.v !== 9)) return { ok: false, feil: "Fila er ikkje ein sikkerheitskopi frå denne appen (versjon 8 eller nyare)." };
  return { ok: true, data: migrer(o.data), dato: o.dato };
}


return {NOKKEL, GRENSER, standard, migrer, avgrens, last, lagre, lastSett, lagreSett, eksport, importer};
})();
// ===== MODUL: js/state/analyse.js =====
const __analyse = (() => {
/* Analyse av framgang. Reine funksjonar – lett å teste. */
const { KAP, namnAv } = __kapittel;
const { idag, leggTilDagar, dagarMellom, dstr, no } = __tid;

function kapLogg(S, c) { return S.log.filter(e => e.c === c); }
function rekkje(list) { let k = 0; for (let i = list.length - 1; i >= 0 && list[i].r === 2; i--) k++; return k; }
function besteRekkje(list) { let b = 0, k = 0; list.forEach(e => { k = e.r === 2 ? k + 1 : 0; b = Math.max(b, k); }); return b; }
/** Kunnskapsnivå 0–1 frå dei siste svara. Nyaste tel mest (vekt 0,85 per steg bakover). */
function score(list, nmax) {
  const L = list.slice(-(nmax || 12)); let sw = 0, sv = 0, w = 1;
  for (let i = L.length - 1; i >= 0; i--, w *= 0.85) { sw += w; sv += w * L[i].r / 2; }
  return L.length ? (sv + 0.5) / (sw + 1) : null;
}
function niva(s) {
  if (s === null || s === undefined) return { k: "none", t: "Ikkje starta", c: "var(--mut)" };
  if (s >= 0.85) return { k: "sikker", t: "Sikker", c: "var(--ok)" };
  if (s >= 0.65) return { k: "god", t: "God på veg", c: "var(--pri)" };
  if (s >= 0.4) return { k: "arbeid", t: "Under arbeid", c: "var(--warn)" };
  return { k: "treng", t: "Treng øving", c: "var(--bad)" };
}
function kapInfo(S, c) {
  const L = kapLogg(S, c), l5 = L.slice(-5), prev = L.slice(-10, -5);
  return { L, l5, ok5: l5.filter(e => e.r === 2).length, prev5: prev.length === 5 ? prev.filter(e => e.r === 2).length : null, streak: rekkje(L), best: besteRekkje(L), score: score(L), last: L.length ? L[L.length - 1].t : null };
}
function typeInfo(S, g) { const L = S.log.filter(e => e.g === g); return { n: L.length, score: score(L, 6), ok: L.filter(e => e.r === 2).length, last: L.length ? L[L.length - 1] : null }; }
function dagRekkje(S) {
  const set = {}; S.days.forEach(d => { set[d] = 1; });
  const t = idag(); let d = set[t] ? t : leggTilDagar(-1), cur = 0; while (set[d]) { cur++; d = leggTilDagar(-1, d); }
  let best = 0, run = 0, prev = null; S.days.slice().sort().forEach(x => { run = prev && dagarMellom(prev, x) === 1 ? run + 1 : (prev === x ? run : 1); best = Math.max(best, run); prev = x; });
  return { cur, best: Math.max(best, cur), today: !!set[t] };
}
return {kapLogg, rekkje, besteRekkje, score, niva, kapInfo, typeInfo, dagRekkje};
})();
export const dstr = __tid.dstr;
export const setNo = __tid.setNo;
export const no = __tid.no;
export const idag = __tid.idag;
export const leggTilDagar = __tid.leggTilDagar;
export const dagarMellom = __tid.dagarMellom;
export const nnDato = __tid.nnDato;
export const sidan = __tid.sidan;
export const mmss = __tid.mmss;
export const NOKKEL = __lagring.NOKKEL;
export const GRENSER = __lagring.GRENSER;
export const standard = __lagring.standard;
export const migrer = __lagring.migrer;
export const avgrens = __lagring.avgrens;
export const last = __lagring.last;
export const lagre = __lagring.lagre;
export const lastSett = __lagring.lastSett;
export const lagreSett = __lagring.lagreSett;
export const eksport = __lagring.eksport;
export const importer = __lagring.importer;
export const kapLogg = __analyse.kapLogg;
export const rekkje = __analyse.rekkje;
export const besteRekkje = __analyse.besteRekkje;
export const score = __analyse.score;
export const niva = __analyse.niva;
export const kapInfo = __analyse.kapInfo;
export const typeInfo = __analyse.typeInfo;
export const dagRekkje = __analyse.dagRekkje;

// ===== MODUL: js/state/kalender.js =====
// Kalenderdatoar som «ÅÅÅÅ-MM-DD». Dagsdifferanse via UTC-komponentar, så sommar-/vintertid aldri gir feil.
export function isoAvLokal(d) { return dstr(d); }
export function erIso(s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && tolkDato(s) === s; }
/** Tek imot «ÅÅÅÅ-MM-DD» eller «dd.mm.åååå» (også d.m.åååå). Returnerer gyldig ISO-dato eller null. */
export function tolkDato(s) {
  s = String(s == null ? "" : s).trim(); let y, m, d, mt;
  if ((mt = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s))) { y = +mt[1]; m = +mt[2]; d = +mt[3]; }
  else if ((mt = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s))) { d = +mt[1]; m = +mt[2]; y = +mt[3]; }
  else return null;
  if (y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1) return null;
  const dim = new Date(Date.UTC(y, m, 0)).getUTCDate(); if (d > dim) return null;
  return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
}
export function dagDiff(a, b) { const p = x => x.split("-").map(Number), A = p(a), B = p(b); return Math.round((Date.UTC(B[0], B[1] - 1, B[2]) - Date.UTC(A[0], A[1] - 1, A[2])) / 864e5); }
export function visDato(iso) { const x = String(iso).split("-"); return x.length === 3 ? x[2] + "." + x[1] + "." + x[0] : ""; }

// ===== MODUL: js/state/robustlager.js =====
// Lager med minnemodus når localStorage er avslått, og trygg skriving ved full kvote.
export function minneLager() { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, key: i => Array.from(m.keys())[i] ?? null, get length() { return m.size; }, _minne: true }; }
export function lagLager(kandidat) {
  try { const ls = kandidat; ls.setItem("matte.test", "1"); ls.removeItem("matte.test"); return { lager: ls, modus: "lokal" }; }
  catch (e) { return { lager: minneLager(), modus: "minne" }; }
}
export const MINNEMODUS_MELDING = "Nettlesaren tillèt ikkje lagring no (til dømes i privat modus). Framgangen blir verande til du lukkar sida.";
export function lesJsonTrygt(lager, k) { try { const v = lager.getItem(k); if (v == null) return null; return JSON.parse(v); } catch (e) { return null; } }
/** Skriv JSON. Returnerer { ok, feil } og kastar aldri. */
export function skrivJson(lager, k, v) {
  try { lager.setItem(k, JSON.stringify(v)); return { ok: true }; }
  catch (e) { return { ok: false, feil: e && (e.name === "QuotaExceededError" || e.code === 22) ? "kvote" : "ukjend" }; }
}
export function allLagring(lager) { const o = {}; for (let i = 0; i < lager.length; i++) { const k = lager.key(i); if (k != null) o[k] = lager.getItem(k); } return o; }

// ===== MODUL: js/state/profil.js =====
export const NOKKEL_PROFIL = "matte.v8.profil", NOKKEL_UTKAST = "matte.v8.utkast", NOKKEL_MILEPAEL = "matte.v8.milepael";
const KJENDE_PROFILFELT = ["namn", "trinn", "velkomstFerdig", "oppretta", "sistEndra", "kortLukka", "oppgradert"];
/** Namn: NFC, fjern HTML og kontrollteikn, berre bokstavar/merke/mellomrom/bindestrek/apostrof/punktum, kollaps mellomrom, maks 40 teikn. */
export function normaliserNamn(raa) {
  const inn = String(raa == null ? "" : raa);
  let s = inn.normalize("NFC").replace(/<[^>]*>/g, "").replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2066-\u2069\uFEFF]/g, "");
  s = s.replace(/[\u2019\u02BC]/g, "'").replace(/[^\p{L}\p{M} \-'.]/gu, "").replace(/\s+/g, " ").trim();
  const t = Array.from(s); if (t.length > PROFIL.namnMaks) s = t.slice(0, PROFIL.namnMaks).join("").trim();
  return { namn: s, endra: s !== inn.normalize("NFC").trim() };
}
export function standardProfil(iDag) { return { namn: "", trinn: null, velkomstFerdig: false, oppretta: iDag || null, sistEndra: iDag || null, kortLukka: 0 }; }
/** Reinsar ei profil ved lasting. Ukjende felt blir bevarte. Øydelagde verdiar får trygge standardverdiar. */
export function reinsProfil(raa) {
  if (!raa || typeof raa !== "object" || Array.isArray(raa)) return null;
  const p = Object.assign({}, raa);
  p.namn = normaliserNamn(typeof p.namn === "string" ? p.namn : "").namn;
  p.trinn = TRINN.gyldige.indexOf(+p.trinn) >= 0 ? +p.trinn : null;
  delete p.tentamen; delete p.eksamen; delete p.visDatoTilbod; /* v8.0 (A2): datoar for tentamen og eksamen er personopplysningar utan formål og blir sletta */
  p.velkomstFerdig = p.velkomstFerdig === true;
  p.kortLukka = Math.max(0, Math.min(2, +p.kortLukka || 0));
  ["oppretta", "sistEndra"].forEach(k => { if (!erIso(p[k])) p[k] = null; });
  return p;
}
export function hentProfil(lager) { return reinsProfil(lesJsonTrygt(lager, NOKKEL_PROFIL)); }
/** Lagrar profil atomisk etter validering. Ugyldig verdi blir ikkje lagra. */
export function lagreProfil(lager, p, iDag) {
  const r = reinsProfil(p); if (!r) return { ok: false, feil: [{ felt: "profil", tekst: "Profilen er ugyldig." }] };
  if (p.trinn != null && r.trinn === null) return { ok: false, feil: [{ felt: "trinn", tekst: "Vel 7., 8., 9. eller 10. trinn." }] };
  r.sistEndra = iDag; if (!r.oppretta) r.oppretta = iDag;
  const w = skrivJson(lager, NOKKEL_PROFIL, r); return w.ok ? { ok: true, profil: r } : { ok: false, feil: [{ felt: "lagring", tekst: "Klarte ikkje å lagre. Lagringsplassen kan vere full." }] };
}
/** Fullfører velkomstflyten. Overskriv ikkje ei profil som ei anna fane alt har fullført. */
export function fullforVelkomst(lager, utkast, iDag) {
  const fins = hentProfil(lager); if (fins && fins.velkomstFerdig) return { ok: false, alt: true, profil: fins };
  const p = Object.assign(standardProfil(iDag), { namn: normaliserNamn(utkast.namn).namn, trinn: +utkast.trinn, velkomstFerdig: true });
  const r = lagreProfil(lager, p, iDag); if (r.ok) try { lager.removeItem(NOKKEL_UTKAST); } catch (e) { /* ikkje kritisk */ }
  return r;
}
export function trengVelkomst(lager, S) { const p = hentProfil(lager); return !(p && p.velkomstFerdig) && !(S && S.log && S.log.length); }
export function visProfilkort(p) { return !!(p && p.oppgradert && p.kortLukka < 2 && !p.namn); }
export function fjernNamn(lager) { const p = hentProfil(lager); if (!p) return true; p.namn = ""; const tkst = lesJsonTrygt(lager, NOKKEL_UTKAST); if (tkst) { tkst.namn = ""; skrivJson(lager, NOKKEL_UTKAST, tkst); } return skrivJson(lager, NOKKEL_PROFIL, p).ok; }
/** Slettar alle nøklar som tilhøyrer appen (prefiks «matte.»). Async-delen (cache) blir gjort i UI-laget. */
export function nullstillAlt(lager) { const k = []; for (let i = 0; i < lager.length; i++) { const x = lager.key(i); if (x && x.indexOf("matte.") === 0) k.push(x); } k.forEach(x => lager.removeItem(x)); return k.length; }

// ===== MODUL: js/state/trinn.js (v9.0 A1/A3) =====
// Styrande prinsipp: eitt lager, to trinnvisningar. Alle data blir lagra éin gong med trinnmerke; visningar og avleidde tal
// (streak, kompetanse, status, anbefalingar, måloppnåing) blir rekna frå loggen filtrert på k. Data blir aldri kopierte eller flytte mellom trinn.
// Felles tilstand: namn og valt trinn (profilen), tema (theme), tekststorleik (fs), visningsval inkl. streakbrytaren (vis.rekkje). Redusert rørsle
// og høgkontrast følgjer systeminnstillingane (CSS) og er dermed felles. Per trinn (S.trinn["7"], S.trinn["10"]): days[], milepael, parkert
// (parkert økt med kapittelval og fokus), feilSkjult (Mine feil), sisteTips. Repetisjonsminnet (sett/LRU) ligg per trinn i matte.v8.sett.
export const TRINNFELT = ["days", "milepael", "parkert", "feilSkjult", "sisteTips", "vanske"];
export const FELLESFELT = ["namn", "trinn", "theme", "fs", "vis"];
export function gyldigK(k) { return TRINN.gyldige.indexOf(k) >= 0; }
/** Trinnet til ein loggpost. «ukjend» (og manglande k i eldre data) blir lese som 10 og blir aldri skrive om. */
export function kAv(e) { return e && gyldigK(e.k) && e.k !== 10 ? e.k : 10; }
/** Einaste kjelde for aktivt trinn. Tek profilen (eller lageret). Ingen annan modul les profil.trinn direkte. */
export function aktivtTrinn(kjelde) {
  const p = kjelde && typeof kjelde.getItem === "function" ? hentProfil(kjelde) : kjelde;
  const t = p && typeof p === "object" ? +p.trinn : NaN;
  return gyldigK(t) ? t : TRINN.standard;
}
export function tomTrinnTilstand() { return { days: [], milepael: reinsMilepael({}), parkert: null, feilSkjult: {}, sisteTips: [], vanske: __m.VANSKE_STANDARD }; }
/** v9.0 (2c): vanskegrada til ein loggpost. Postar utan v (eldre enn 2c) blir lesne som B og blir aldri skrivne om. */
export function vAv(e) { return e && (e.v === "A" || e.v === "B" || e.v === "C") ? e.v : __m.VANSKE_STANDARD; }
/** v9.0 (2c): vald vanskegrad for trinnet (standard B). Les berre. */
export function vanskeFor(S, trinn) { const t = S && S.trinn && S.trinn[tk(trinn)]; return t && __m.VANSKAR.indexOf(t.vanske) >= 0 ? t.vanske : __m.VANSKE_STANDARD; }
/** v9.0 (2c, AK15): set vanskegrad for eitt trinn og lagrar. Slettar og endrar ingen andre data. Same vanskegrad gjer ingenting. */
export function settVanske(lager, S, trinn, v) {
  if (__m.VANSKAR.indexOf(v) < 0) return { ok: false, endra: false, S };
  if (vanskeFor(S, trinn) === v) return { ok: true, endra: false, S };
  trinnTilstand(S, trinn).vanske = v; const w = lagreV7(lager, S); return { ok: w.ok, endra: w.ok, S: w.S };
}
/** Reinsar per-trinn-tilstand. Idempotent. Ukjende felt blir bevarte. */
export function reinsTrinnTilstand(o) {
  o = o && typeof o === "object" && !Array.isArray(o) ? o : {};
  const fs = {}; if (o.feilSkjult && typeof o.feilSkjult === "object") Object.keys(o.feilSkjult).forEach(k => { if (Number.isFinite(o.feilSkjult[k])) fs[k] = o.feilSkjult[k]; });
  return Object.assign({}, o, {
    days: Array.from(new Set((Array.isArray(o.days) ? o.days : []).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)))).sort().slice(-1000),
    milepael: reinsMilepael(o.milepael && typeof o.milepael === "object" ? o.milepael : {}),
    parkert: o.parkert && typeof o.parkert === "object" && !Array.isArray(o.parkert) ? o.parkert : null,
    feilSkjult: fs, sisteTips: (Array.isArray(o.sisteTips) ? o.sisteTips : []).filter(x => typeof x === "string").slice(-40),
    vanske: __m.VANSKAR.indexOf(o.vanske) >= 0 ? o.vanske : __m.VANSKE_STANDARD /* v9.0 (2c): standard B, også ved migrering frå v8 */
  });
}
function tk(trinn) { return String(gyldigK(+trinn) ? +trinn : TRINN.standard); }
/** Per-trinn-tilstand for skriving. Lagar tom tilstand når ho manglar (gamle objekt i testar og minne). */
export function trinnTilstand(S, trinn) {
  if (!S.trinn || typeof S.trinn !== "object" || Array.isArray(S.trinn)) S.trinn = {};
  const k = tk(trinn); if (!S.trinn[k] || typeof S.trinn[k] !== "object") S.trinn[k] = tomTrinnTilstand();
  return S.trinn[k];
}
/** Loggen for eitt trinn (filtrert på k). */
export function loggFor(S, trinn) { const k = +tk(trinn); return (S && Array.isArray(S.log) ? S.log : []).filter(e => kAv(e) === k); }
/** Aktive dagar for eitt trinn. Objekt utan S.trinn (eldre form) bruker S.days. */
export function dagarFor(S, trinn) { const t = S && S.trinn && S.trinn[tk(trinn)]; return t && Array.isArray(t.days) ? t.days : (S && Array.isArray(S.days) ? S.days : []); }
/** Lesevising for eitt trinn: same form som S, men logg, days, feilSkjult, sisteTips og feilFro gjeld berre trinnet. Skriv ingenting. */
export function trinnVising(S, trinn) {
  const k = +tk(trinn), t = S && S.trinn && S.trinn[String(k)];
  return Object.assign({}, S, { log: loggFor(S, k), days: dagarFor(S, k).slice(), feilSkjult: t ? t.feilSkjult : (S.feilSkjult || {}), sisteTips: t ? t.sisteTips : (S.sisteTips || []),
    feilFro: (Array.isArray(S.feilFro) ? S.feilFro : []).filter(x => kAv(x) === k), trinn: t ? { [String(k)]: t } : undefined, visTrinn: k }); /* det andre trinnet er ikkje med i visinga */
}
/** Felt på eit kort som blir parkerte (A3). Oppgåva sjølv blir laga på nytt frå type, frø og trinn (deterministisk). */
export const KORTFELT = ["fmt", "fv", "status", "forsok", "r", "valt", "hint", "logga", "losning", "delsvar", "delLogga", "svartekst", "fb"];
/** Serialiserbar skildring av eit kort, eller null når kortet ikkje kan lagast på nytt (komprimert eller utan frø). */
export function kortSkildring(k) {
  const o = k && k.oppgave; if (!o || k.komprimert || !Number.isFinite(o.fro) || !gyldigK(k.k)) return null;
  const s = { g: o.typeId, fro: o.fro, k: k.k }; if (o.vanske) s.v = o.vanske; /* v9.0 (2c): kortet blir laga att på same vanskegrad */ KORTFELT.forEach(f => { if (k[f] !== undefined) s[f] = JSON.parse(JSON.stringify(k[f])); }); return s;
}
/** Kort frå skildring. oppgave: resultatet av motor.lag(s.g, s.fro, s.k, s.v). Kortet får same trinn (k) og same loggstatus som då det vart parkert. */
export function kortFraSkildring(s, oppgave) {
  if (!s || !oppgave) return null; oppgave.typeId = s.g;
  const k = nyttKort(oppgave, s.fmt, s.fv, s.k); KORTFELT.forEach(f => { if (s[f] !== undefined) k[f] = JSON.parse(JSON.stringify(s[f])); }); k.vist = true; return k;
}
/** Oppstart av lageret (same rekkjefølgje som i v8.0, utvida med schema 12). Kallast éin gong frå ui.start. Returnerer { S, ok }. */
export function oppstartLager(lager, iDag) {
  migrerLager(lager); // v8.0 (A2): slettar datoar i profilen og gjer milepælane stille første gong
  let S = lastV7(lager); // v9.0 (A2): schema 12 i minnet; skrive i éin operasjon under
  oppgraderProfil(lager, S, iDag);
  migrerSett(lager, aktivtTrinn(lager)); // v9.0 (A2): repetisjonsminnet per trinn (eigen nøkkel, eigen atomisk skriving)
  let ok = true; if (lesJsonTrygt(lager, NOKKEL) || S.log.length) { const w = lagreV7(lager, S); ok = w.ok; if (w.ok) S = w.S; }
  return { S, ok };
}
/** Trinnbyte (A3). Parkerer pågåande arbeid på det gamle trinnet, lagrar tilstand og profil og set nytt trinn.
 *  parkert: serialiserbar skildring av pågåande arbeid (eller null). Slettar aldri noko. Byte til same trinn gjer ingenting.
 *  Returnerer { endra, fra, til, S, parkert } der parkert er det som låg parkert på det nye trinnet (blir teke opp att og fjerna frå lageret). */
export function byttTrinn(lager, S, nytt, parkert, iDag) {
  const p = hentProfil(lager) || standardProfil(iDag || null), fra = aktivtTrinn(p), til = +nytt;
  if (!gyldigK(til)) return { endra: false, feil: "ugyldig", fra, til: fra, S, parkert: null };
  if (til === fra) return { endra: false, fra, til, S, parkert: null };
  if (parkert) trinnTilstand(S, fra).parkert = parkert;
  const tilT = trinnTilstand(S, til), tilbake = tilT.parkert || null; tilT.parkert = null;
  const w = lagreV7(lager, S); if (!w.ok) return { endra: false, feil: "lagring", fra, til: fra, S, parkert: null };
  const r = lagreProfil(lager, Object.assign({}, p, { trinn: til }), iDag || idag());
  if (!r.ok) return { endra: false, feil: "lagring", fra, til: fra, S: w.S, parkert: null };
  return { endra: true, fra, til, S: w.S, parkert: tilbake };
}

// ===== MODUL: js/state/migrering.js =====
export const SCHEMA_V7 = 13; /* v9.2: schema 13 (fire trinn). Schema 12 (v9.0 og v9.1) har per-trinn-tilstand for 7 og 10 og blir oppgradert utan tap. Namnet SCHEMA_V7 er behalde for kompatibilitet med kallarane. */
export const STANDARD_VIS = { rekkje: true, framgang: true, namn: true };
/** Aktive dagar rekonstruerte frå loggen: lokal kalenderdato med minst «terskel» ferdige svar (delspørsmål tel ikkje). */
export function aktiveDagarFraLogg(logg, terskel) {
  const n = {}; (logg || []).forEach(e => { if (!e || e.del || e.losning || !Number.isFinite(e.t)) return; const d = dstr(new Date(e.t)); n[d] = (n[d] || 0) + 1; });
  return Object.keys(n).filter(d => n[d] >= (terskel || STREAK.svarPerDag)).sort();
}
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
function dagUnion(a, b) { return Array.from(new Set([].concat(Array.isArray(a) ? a : [], Array.isArray(b) ? b : []).filter(d => ISO_RE.test(d)))).sort(); }
/** v8/v9/v10/v11 → schema 12. Deterministisk og idempotent. Gamle loggpostar får k = «ukjend» (blir lesne som 10, aldri skrivne om).
 *  opts: { trinn: trinnet i profilen (7 eller 10), milepael: registeret frå matte.v8.milepael (berre ved migrering frå schema < 12) }.
 *  v9.0 (A2): days[], milepælar, feilSkjult og sisteTips blir flytte til S.trinn["10"], eller til S.trinn["7"] når profilen står på 7.
 *  Det andre trinnet startar tomt. Alt blir skrive i éin operasjon av kallaren (lagreV7), så eit avbrot gir anten gammal eller ny tilstand. */
export function migrerV7(raa, opts) {
  opts = opts || {};
  const ukjendFramtid = raa && typeof raa === "object" && +raa.schema > SCHEMA_V7;
  const alt12 = !!(raa && typeof raa === "object" && +raa.schema >= 12 && raa.trinn && typeof raa.trinn === "object" && !Array.isArray(raa.trinn)); /* v9.2: schema 12 (v9.1) og 13 har per-trinn-tilstand */
  const s = migrer(raa && typeof raa === "object" ? Object.assign({}, raa, ukjendFramtid ? { schema: 9 } : {}) : raa);
  s.log = (Array.isArray(s.log) ? s.log : []).filter(e => e && typeof e.g === "string" && typeof e.t === "number" && isFinite(e.t) && (e.r === 0 || e.r === 1 || e.r === 2))
    .map(e => (gyldigK(e.k) || e.k === "ukjend") ? e : Object.assign({}, e, { k: "ukjend" }));
  s.vis = Object.assign({}, STANDARD_VIS, s.vis && typeof s.vis === "object" ? s.vis : {});
  Object.keys(STANDARD_VIS).forEach(k => { if (typeof s.vis[k] !== "boolean") s.vis[k] = STANDARD_VIS[k]; });
  delete s.vis.nedteljing; /* v8.0 (A2): brytaren for nedteljing og plan finst ikkje lenger */
  // tests[], eigen, kladd og ark blir liggjande urørte i lagringa, men blir ikkje lesne av appen.
  s.rev = Number.isInteger(s.rev) && s.rev >= 0 ? s.rev : 0;
  if (ukjendFramtid) { s.schema = +raa.schema; return s; }
  if (!alt12) {
    // v9.0 (A2): éingongsflytting av per-brukar-tilstand til trinnet i profilen. v8.0-regelen for days[] gjeld framleis:
    // dagar som ikkje kan rekonstruerast frå loggen (avkorta logg), blir bevarte.
    const maal = gyldigK(opts.trinn) ? String(opts.trinn) : "10", t = {}; TRINN.gyldige.forEach(k => { t[String(k)] = tomTrinnTilstand(); });
    t[maal].days = dagUnion(s.days, aktiveDagarFraLogg(s.log, STREAK.svarPerDag));
    if (opts.milepael && typeof opts.milepael === "object") t[maal].milepael = Object.assign({}, opts.milepael, { stille: true }); /* stille ved første oppstart etter migreringa */
    if (s.feilSkjult && typeof s.feilSkjult === "object") t[maal].feilSkjult = s.feilSkjult;
    if (Array.isArray(s.sisteTips)) t[maal].sisteTips = s.sisteTips;
    delete s.feilSkjult; delete s.sisteTips;
    s.trinn = t;
  }
  const inn = s.trinn;
  /* v9.2: nye trinntilstandar (8 og 9) blir opprette tomme. Eksisterande tilstand (7 og 10, eller alt som alt finst) blir berre reinsa og aldri overskriven. */
  s.trinn = {}; TRINN.gyldige.forEach(k => { s.trinn[String(k)] = reinsTrinnTilstand(inn[String(k)]); });
  // Per trinn: dagar frå loggen filtrert på k blir lagde til (idempotent union). Ingenting blir flytt mellom trinna.
  TRINN.gyldige.forEach(k => { s.trinn[String(k)].days = dagUnion(s.trinn[String(k)].days, aktiveDagarFraLogg(loggFor(s, k), STREAK.svarPerDag)); });
  s.days = []; /* v9.0: days[] ligg per trinn. Feltet på toppnivå er tomt og blir ikkje lese. */
  s.schema = SCHEMA_V7;
  return s;
}
/** Oppretta profil for oppgraderte brukarar (logg finst, ingen profil): trinn 10 utan spørsmål, profilkort i staden for velkomst. */
export function oppgraderProfil(lager, S, iDag) {
  if (hentProfil(lager) || !(S.log && S.log.length || S.tests && S.tests.length || S.days && S.days.length)) return null;
  const p = Object.assign(standardProfil(iDag), { trinn: 10, velkomstFerdig: true, oppgradert: true });
  skrivJson(lager, NOKKEL_PROFIL, p); return p;
}
/** v8.0 (A2): migrering av lageret utanom hovudtilstanden. Idempotent. Kallast ved oppstart før lastV7.
 *  Slettar datoar frå profilen og gjer milepælsregisteret stille første gong etter migrering til schema 11. */
export function migrerLager(lager) {
  const raa = lesJsonTrygt(lager, NOKKEL), gammal = !!(raa && typeof raa === "object" && !(+raa.schema >= 11));
  const p = lesJsonTrygt(lager, NOKKEL_PROFIL);
  if (p && typeof p === "object" && ("tentamen" in p || "eksamen" in p || "visDatoTilbod" in p)) { const q = Object.assign({}, p); delete q.tentamen; delete q.eksamen; delete q.visDatoTilbod; skrivJson(lager, NOKKEL_PROFIL, q); }
  const u = lesJsonTrygt(lager, NOKKEL_UTKAST);
  if (u && typeof u === "object" && ("tentamen" in u || "eksamen" in u || "veitIkkje" in u)) { const q = Object.assign({}, u); delete q.tentamen; delete q.eksamen; delete q.veitIkkje; skrivJson(lager, NOKKEL_UTKAST, q); }
  if (gammal) { const m = lesJsonTrygt(lager, NOKKEL_MILEPAEL); if (m) skrivJson(lager, NOKKEL_MILEPAEL, Object.assign({}, m, { stille: true })); }
  return { gammal };
}
/** Milepælsregister frå gjeldande statusar utan meldingar. */
export function startMilepael(lager) { if (lesJsonTrygt(lager, NOKKEL_MILEPAEL)) return; skrivJson(lager, NOKKEL_MILEPAEL, { v: 1, sett: [], meldingarVist: 0 }); }
/** Historikk (matte.v8.sett). v6.1: array av fingeravtrykk. v8.0: { v: 2, h }. v9.0: { v: 3, t: { "10": {v:2,…}, "7": {v:2,…} } }.
 *  Gamal historikk blir flytt til trinnet i profilen (7) eller 10. Ugyldige verdiar blir forkasta utan feil. Idempotent, éin skriveoperasjon. */
export function migrerSett(lager, trinn) {
  const a = lesJsonTrygt(lager, SETT_NOKKEL), maal = tk(trinn);
  if (a && a.v === 3 && a.t && typeof a.t === "object") return a;
  if (a === null) return { v: 3, t: {} };
  let v2;
  if (a && a.v === 2 && a.h && typeof a.h === "object") v2 = a;
  else { const gamle = Array.isArray(a) ? a.filter(x => typeof x === "string" && /^[0-9a-z]{1,8}$/.test(x)).slice(-6000) : []; v2 = { v: 2, h: Array.isArray(a) ? { "v61": gamle } : {} }; }
  const ny = { v: 3, t: { [maal]: v2 } }; skrivJson(lager, SETT_NOKKEL, ny); return ny;
}
let _settBuffer = null; /* { lager, o }: siste lesne/skrivne sett, slik at skriving per kort ikkje må parse heile historikken */
/** Repetisjonsminne (sett/LRU) for eitt trinn i v2-form, eller null. */
export function lesSett(lager, trinn) {
  const a = lesJsonTrygt(lager, SETT_NOKKEL); const o = a && a.v === 3 && a.t && typeof a.t === "object" ? a : { v: 3, t: {} };
  _settBuffer = { lager, o }; const t = o.t[tk(trinn)]; return t && t.v === 2 ? t : null;
}
/** Skriv repetisjonsminnet for eitt trinn. Det andre trinnet blir ikkje endra. */
export function skrivSett(lager, trinn, v2) {
  const o = _settBuffer && _settBuffer.lager === lager ? _settBuffer.o : (() => { const a = lesJsonTrygt(lager, SETT_NOKKEL); return a && a.v === 3 && a.t ? a : { v: 3, t: {} }; })();
  o.t = Object.assign({}, o.t, { [tk(trinn)]: v2 }); _settBuffer = { lager, o };
  return skrivJson(lager, SETT_NOKKEL, o);
}
const SETT_NOKKEL = "matte.v8.sett";
/** Last hovudtilstand, migrer og lagre éin gong. */
export function lastV7(lager) {
  const raa = lesJsonTrygt(lager, NOKKEL), ny = !(raa && +raa.schema >= 12);
  return migrerV7(raa || {}, { trinn: aktivtTrinn(hentProfil(lager)), milepael: ny ? lesJsonTrygt(lager, NOKKEL_MILEPAEL) : null });
}
/** Fletting når to faner har skrive: union av logg (t,g,del), days per trinn og tests. Anna per-trinn-tilstand kjem frå a (fana som skriv). */
export function flett(a, b) {
  const nk = e => e.t + "|" + e.g + "|" + (e.del || ""), m = new Map();
  [].concat(a.log || [], b.log || []).forEach(e => { if (!m.has(nk(e))) m.set(nk(e), e); });
  const ut = Object.assign({}, a, { log: Array.from(m.values()).sort((x, y) => x.t - y.t) });
  ut.days = Array.from(new Set([].concat(a.days || [], b.days || []))).sort();
  if (a.trinn || b.trinn) { ut.trinn = {}; TRINN.gyldige.map(String).forEach(k => { const ta = a.trinn && a.trinn[k], tb = b.trinn && b.trinn[k]; ut.trinn[k] = reinsTrinnTilstand(Object.assign({}, tb || {}, ta || {}, { days: dagUnion(ta && ta.days, tb && tb.days) })); }); }
  const tk2 = new Map(); [].concat(a.tests || [], b.tests || []).forEach(x => tk2.set(x.ts + "|" + x.type, x)); ut.tests = Array.from(tk2.values()).sort((x, y) => (x.ts || 0) - (y.ts || 0));
  ut.rev = Math.max(a.rev || 0, b.rev || 0) + 1; return avgrens(ut);
}
/** Lagrar med versjonssjekk: har ei anna fane skrive (høgare rev), blir loggane fletta, ingenting går tapt. */
export function lagreV7(lager, S) {
  const paaDisk = lesJsonTrygt(lager, NOKKEL); let ut = S;
  if (paaDisk && (paaDisk.rev || 0) >= (S.rev || 0) && JSON.stringify(paaDisk.log || []) !== JSON.stringify(S.log || [])) ut = flett(S, migrerV7(paaDisk));
  else ut = Object.assign({}, S, { rev: (S.rev || 0) + 1 });
  let r = skrivJson(lager, NOKKEL, ut);
  if (!r.ok && r.feil === "kvote") { try { lager.removeItem(SETT_NOKKEL); } catch (e) { /* */ } r = skrivJson(lager, NOKKEL, ut); }
  return { ok: r.ok, feil: r.feil, S: ut };
}

// ===== MODUL: js/state/sikkerheitskopi.js =====
export const KOPI_VERSJON = 14; /* v9.2: format 14 inneheld alle fire trinn. Format 8–13 (inkl. v9.1) blir lesne og oppgraderte. */
/** Lagar sikkerheitskopi (format 14). Inneheld alle fire trinn: felles logg med trinnmerke og S.trinn["7"], ["8"], ["9"] og ["10"] (milepælar inkludert).
 *  Namn er ikkje med som standard. Oppgåvehistorikken (sett) er ikkje med. */
export function lagKopi(S, profil, opts) {
  opts = opts || {}; const p = profil ? Object.assign({}, profil) : null;
  if (p && !opts.medNamn) delete p.namn;
  const data = Object.assign({}, S); delete data.sett;
  return JSON.stringify({ app: "matte", v: KOPI_VERSJON, dato: opts.dato || null, data, profil: p });
}
export function kopiFilnamn(iDag) { return "matte-sikkerheitskopi-" + iDag + ".json"; }
/** Les kopi (v8–v13). Tolererer BOM, tekst rundt JSON og innliming. Skriv ingenting. Datoar i importerte kopiar blir ignorerte (v8.0).
 *  v8–v12: data og milepælsregister blir migrerte til schema 12 og lagde på trinnet i kopien (7) eller 10, som ved oppgradering. */
export function lesKopi(tekst) {
  let t = String(tekst == null ? "" : tekst).replace(/^\uFEFF/, "");
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b <= a) return { ok: false, feil: "Fann ingen sikkerheitskopi i teksten. Vel fila du lagra frå appen, eller lim inn heile innhaldet." };
  let o; try { o = JSON.parse(t.slice(a, b + 1)); } catch (e) { return { ok: false, feil: "Fila ser ut til å vere øydelagd eller ufullstendig. Prøv å lagre ein ny kopi." }; }
  if (!o || o.app !== "matte" || !o.data || typeof o.data !== "object") return { ok: false, feil: "Fila er ikkje ein sikkerheitskopi frå denne appen." };
  if ([8, 9, 10, 11, 12, 13, 14].indexOf(o.v) < 0) return { ok: false, feil: o.v > 14 ? "Kopien er laga i ein nyare versjon av appen. Oppdater appen og prøv igjen." : "Kopien er frå ein for gammal versjon." };
  const profil = reinsProfil(o.profil), kt = aktivtTrinn(profil);
  const gml = o.v < 13 || !(+o.data.schema >= 12);
  const data = migrerV7(o.data, { trinn: kt, milepael: gml && o.milepael && typeof o.milepael === "object" ? o.milepael : null });
  const harNamn = !!(profil && profil.namn);
  return { ok: true, data, profil,
    info: { dato: tolkDato(o.dato) || null, svar: data.log.length, dagar: dagarFor(data, kt).length, trinn: profil ? profil.trinn : null, harNamn,
      svarPerTrinn: { 7: loggFor(data, 7).length, 8: loggFor(data, 8).length, 9: loggFor(data, 9).length, 10: loggFor(data, 10).length } } };
}
/** Bruk ein lesen kopi. erstattNamn styrer om namnet i kopien skal erstatte namnet på eininga. Kopien erstattar framgangen for alle trinn. */
export function brukKopi(lager, kopi, iDag, erstattNamn) {
  const notid = hentProfil(lager);
  let p = kopi.profil ? Object.assign({}, kopi.profil) : (notid || Object.assign(standardProfil(iDag), { trinn: 10, oppgradert: true }));
  if (!erstattNamn || !kopi.info.harNamn) p.namn = notid ? notid.namn : "";
  p.velkomstFerdig = true; if (!p.trinn) p.trinn = 10;
  const w1 = lagreV7(lager, Object.assign({}, kopi.data, { rev: 0 }));
  if (!w1.ok) return { ok: false, feil: "Klarte ikkje å lagre kopien. Det som var på eininga frå før, er urørt." };
  skrivJson(lager, NOKKEL_PROFIL, reinsProfil(p));
  return { ok: true };
}

// ===== MODUL: js/ui/personleg.js =====
// Éin modul set inn namnet. Berre positive eller nøytrale kontekstar får namn.
export const NAMN_KONTEKST_OK = ["helsing", "ovmeir", "status", "milepael", "rapportforside"];
export function medNamn(tekst, kontekst, profil, vis) {
  const ok = NAMN_KONTEKST_OK.indexOf(kontekst) >= 0 && profil && profil.namn && (!vis || vis.namn !== false);
  if (ok) return String(tekst).split("{namn}").join(profil.namn);
  return String(tekst).replace(/,\s*\{namn\}/g, "").replace(/\s*\{namn\}\s*/g, " ").replace(/\s+([!?.,])/g, "$1").replace(/\s{2,}/g, " ").trim();
}
/** Helsinga på Heim: «Hei, {namn}! 👋» eller «Hei, 10.‑klassing! 👋». */
export function helsing(profil, vis, klassing) {
  return profil && profil.namn && (!vis || vis.namn !== false) ? medNamn("Hei, {namn}! 👋", "helsing", profil, vis) : "Hei, " + klassing + "! 👋";
}

// ===== MODUL: js/state/kompetanse.js =====
// Éin kompetansemodell for Sveip, Øv meir, Min kunnskap, milepælar og rapport. Reine funksjonar utan DOM.
// Skåren er ein intern indikator, ikkje ei vurdering. Alle tal kjem frå KOMPETANSE i config.js (ikkje kalibrerte).
// Loggpost: { t, g (type), c (kapittel), r (0 feil, 1 rett på 2. forsøk, 2 rett første forsøk), fmt? ("mc" | "ft"), alt? (tal alternativ), k (trinn ved svar), f? (feilkategori), del?, prove? (gamle prøvesvar frå v7, tel som kompetansedata), hint? }.
// PROMPT 3: talet på alternativ ligg i «alt». «k» er trinnet (sjå migrering) og blir aldri tolka som alternativ.
export const STATUS = { IKKJE: "Ikkje prøvd", LITE: "Lite grunnlag", UTVIKLING: "Under utvikling", GOD_VEG: "På god veg", GODT: "Godt dokumentert", IKKJE_VURDERBART: "Ikkje vurderbart i appen", IKKJE_DEKT: "Ingen oppgåver i appen" };
export function erFleirval(e) { return e.fmt === "mc"; }
/** Dokumentasjonsvekt for eitt svar: fritekst dokumenterer meir enn fleirval, første forsøk meir enn andre. */
export function dokVekt(e) { const v = KOMPETANSE.vekt; if (e.losning) return KOMPETANSE.meistring.losningVekt; if (erFleirval(e)) return e.r === 1 ? v.fleirval2 : v.fleirval1; return e.r === 1 ? v.fritekst2 : v.fritekst1; }
/** Verdien av eitt svar (0–1). Fleirval: gjettekorrigert per svar, max(0, (R·k − 1)/(k − 1)) med R = r/2. */
export function svarVerdi(e) { const R = e.r / 2; if (!erFleirval(e)) return R; const k = Math.max(2, +e.alt || 4); return Math.max(0, (R * k - 1) / (k - 1)); }
/** Skår for ei svarliste (eldst først). Siste «vindauge» svar, vekt halvert per «halveringPerSvar» svar bakover. */
export function skaar(liste) {
  const L = liste.slice(-KOMPETANSE.vindauge); if (!L.length) return null;
  let sw = 0, sv = 0;
  for (let i = L.length - 1, alder = 0; i >= 0; i--, alder++) { const w = Math.pow(0.5, alder / KOMPETANSE.halveringPerSvar) * dokVekt(L[i]); sw += w; sv += w * svarVerdi(L[i]); }
  return sw ? sv / sw : null;
}
function dagSett(liste) { const s = new Set(); liste.forEach(e => s.add(dstr(new Date(e.t)))); return s; }
/** Status ut frå ei svarliste. «Ikkje prøvd» blir aldri tolka som låg skår. Berre fleirval gir aldri «Godt dokumentert». */
export function statusFor(liste) {
  const L = liste || [], n = L.length, K = KOMPETANSE.status;
  if (!n) return { status: STATUS.IKKJE, skaar: null, n: 0, vekt: 0, usikker: true };
  const vekt = L.slice(-KOMPETANSE.vindauge).reduce((a, e) => a + dokVekt(e), 0);
  return statusFraTal({ n, vekt, skaar: skaar(L), dagar: dagSett(L).size, fritekst: L.filter(e => !e.losning && (!erFleirval(e) || e.prove)).length }); // «Vis løysinga» er aldri fritekstdokumentasjon
}
/** Terskellogikken åleine (testbar på eksakte grenser). */
export function statusFraTal(x) {
  const K = KOMPETANSE.status, base = { skaar: x.skaar, n: x.n, vekt: x.vekt, usikker: true };
  if (!x.n) return Object.assign(base, { status: STATUS.IKKJE, skaar: null });
  if (x.n < K.liteGrunnlagSvar || x.vekt < K.liteGrunnlagVekt) return Object.assign(base, { status: STATUS.LITE });
  if (x.skaar < K.underUtvikling) return Object.assign(base, { status: STATUS.UTVIKLING });
  if (x.skaar >= K.godtDokumentert && x.n >= K.godtDokSvar && x.dagar >= K.godtDokDagar && x.fritekst >= K.godtDokFritekst) return Object.assign(base, { status: STATUS.GODT, usikker: false });
  return Object.assign(base, { status: STATUS.GOD_VEG, usikker: x.n < K.godtDokSvar });
}
/** Trend: siste 4–6 svar mot dei 4–6 før. Krev minst 8 svar. Returnerer differansen i skår eller null. */
export function trend(liste) {
  const L = liste || []; if (L.length < 8) return null; const m = Math.min(6, Math.floor(L.length / 2));
  const a = skaar(L.slice(-2 * m, -m)), b = skaar(L.slice(-m)); return a == null || b == null ? null : b - a;
}
/** «På veg opp»: tydeleg betre i det siste. «Repeter snart»: sidan siste svar er lengre enn repetisjonsintervallet for statusen. */
export function paaVegOpp(liste) { const t = trend(liste); return t != null && t >= 0.15; }
export function repeterSnart(liste, iDag, intervall) {
  if (!liste || !liste.length) return false; intervall = intervall || [1, 3, 7, 14, 30];
  const st = statusFor(liste).status, i = st === STATUS.GODT ? 4 : st === STATUS.GOD_VEG ? 3 : st === STATUS.UTVIKLING ? 1 : 0;
  return dagDiff(dstr(new Date(liste[liste.length - 1].t)), iDag) >= intervall[i];
}
/** Tynt grensesnitt: hentStatus("type" | "kapittel" | "maal", id, logg). */
export function hentStatus(niva, id, logg) {
  logg = logg || [];
  if (niva === "type") return statusFor(logg.filter(e => e.g === id));
  if (niva === "kapittel") return statusFor(logg.filter(e => e.c === id));
  if (niva === "maal") {
    const m = __lp.koplingAv(id);
    if (!m) return __lp.maalAv(id) ? { status: STATUS.IKKJE_DEKT, skaar: null, n: 0 } : null;
    if (m.vurderbar === "nei") return { status: STATUS.IKKJE_VURDERBART, skaar: null, n: 0, grunngjeving: m.grunngjeving };
    if (!m.oppgavetypar.length) return { status: STATUS.IKKJE_DEKT, skaar: null, n: 0 };
    const vekt = {}; m.oppgavetypar.forEach(t => { vekt[t.id] = t.vekt; });
    // Delvis kopla typar tel halvt: kvart svar på ein delvis type får halv dokumentasjonsvekt (vekta blir lagd inn som eigen faktor).
    const svar = logg.filter(e => vekt[e.g] != null);
    const r = Object.assign({}, statusFor(svar));
    if (r.status === STATUS.GODT && !svar.some(e => !e.losning && e.r >= 1 && vAv(e) !== "A")) r.status = STATUS.GOD_VEG; /* v9.0 (2c, AK18) */
    const delvis = svar.filter(e => vekt[e.g] < 1).length;
    return Object.assign(r, { vurderbar: m.vurderbar, delvisDel: svar.length ? delvis / svar.length : 0 });
  }
  return null;
}

// ===== MODUL: js/state/okt.js =====
// Felles hjelparar for sveipemotoren (DOM-frie). Kortstatus: «ny», «svart» (r frå svaret), «hoppa», «fasit» (fasit opna utan svar).
/** Typar som berre fungerer som fritekst (fleirvalsunntak dokumenterte i PROMPT 1–2). */
export const KREV_FRITEKST = new Set(["1.4", "2.1", "3.3", "7.2", "8.5", "8.8", "p.likn.sett", "p.geo.pyt", "14.7", "p.sanns.enkel", "p.sanns.forventa", "p.oko.lan", "p.oko.einingspris", "p.funk.eksp"]);
/** Typar der retteverket berre har fleirval (choice): fritekst finst ikkje for desse. */
const _berreValg = {};
export function berreFleirval(id) { if (!(id in _berreValg)) { const o = __m.lag(id, 12345, 10); _berreValg[id] = !!(o && o.retting && o.retting.t === "choice"); } return _berreValg[id]; }
/** Ny kortstatus. */
export function nyttKort(oppgave, fmt, fv, trinn) {
  /* v9.0 (A1): k blir sett frå trinnet i augneblinken kortet blir laga (parameter eller oppgåva sitt trinn), ikkje når det blir svart. */
  const k = gyldigK(+trinn) ? +trinn : (oppgave && gyldigK(+oppgave.trinn) ? +oppgave.trinn : undefined);
  return { oppgave, fmt, fv: fv || null, k, status: "ny", forsok: 0, r: null, valt: [], hint: false, logga: false, delsvar: {}, delLogga: {} };
}
/** Registrerer eit svar på eit kort. Returnerer { ferdig, r, logg } der logg er true første gong kortet blir ferdig (berre éin logging). */
export function svarKort(kort, rett, maksForsok) {
  if (kort.status === "svart" || kort.status === "fasit") return { ferdig: true, r: kort.r, logg: false };
  kort.forsok++;
  if (rett) { kort.r = rFraForsok(kort.forsok, kort.hint); kort.status = "svart"; }
  else if (kort.forsok >= (maksForsok || 2)) { kort.r = 0; kort.status = "svart"; }
  if (kort.status !== "svart") return { ferdig: false, r: null, logg: false };
  const logg = !kort.logga; kort.logga = true; return { ferdig: true, r: kort.r, logg };
}
/** v8.0 (C2): r for eit rett svar. Med hint tel svaret som rett på forsøk KOMPETANSE.meistring.hintSomForsok (standard: andre forsøk). */
export function rFraForsok(forsok, hint) { return Math.max(forsok, hint ? KOMPETANSE.meistring.hintSomForsok : 1) <= 1 ? 2 : 1; }
/** Opne løysinga før svar: kortet er ikkje løyst. v8.0 (C2): kortet blir logga éin gong som feil (r = 0, losning). Returnerer status. */
export function opneFasit(kort) { if (kort.status === "ny") { kort.status = "fasit"; if (!kort.logga) { kort.logga = true; kort.r = 0; kort.losning = true; } } return kort.status; }
/** Loggpost for eit ferdig kort (rein funksjon). x: { t, fmt, trinn, alt, f, del, losning }. Hint blir alltid med når kortet har opna hint. */
export function loggPost(kort, r, x) {
  x = x || {}; const o = kort.oppgave, k = gyldigK(kort.k) ? kort.k : (gyldigK(+x.trinn) ? +x.trinn : TRINN.standard), e = { t: x.t, g: o.typeId, c: __lp.kapittelAv(o.typeId), r, fmt: x.fmt, k };
  if (o.vanske) e.v = o.vanske; /* v9.0 (2c): vanskegrada kortet vart laga med */
  else if (erKladdtype(k, o.typeId)) e.kl = 1; /* v9.1 (4c2, A7.6): kladdtype i Øv meir: kl: 1 og ingen v (vAv les han som B) */
  if (x.alt) e.alt = x.alt; if (x.f) e.f = x.f; if (x.del) e.del = x.del; if (kort.hint) e.hint = true; if (x.losning) e.losning = true; return e;
}
/** v8.0: registrerer dagen som aktiv når det er minst STREAK.svarPerDag ferdige svar (erstattar registrerAktivDag med dagsmål). */
export function oppdaterAktivDag(S, iDag, trinn) {
  const k = gyldigK(+trinn) ? +trinn : TRINN.standard, d = S.trinn ? trinnTilstand(S, k).days : (S.days || (S.days = [])); /* v9.0 (A1): per trinn */
  if (svarIDag(loggFor(S, k), iDag) >= STREAK.svarPerDag && d.indexOf(iDag) < 0) { d.push(iDag); d.sort(); return true; } return false;
}
/** Talet på fullførte svar ein kalenderdag (delspørsmål tel ikkje). */
export function svarIDag(logg, iDag) { return logg.filter(e => !e.del && !e.losning && dstr(new Date(e.t)) === iDag).length; }
/** v8.0 (C1): visinga av dagar på rad. null når brytaren er av eller rekkja er 0. Aldri «x av 3», aldri melding når rekkja er broten. */
export function rekkjeVising(S, vis, trinn) {
  if (vis && vis.rekkje === false) return null; const n = dagRekkje({ days: dagarFor(S, trinn) }).cur; /* v9.0 (A1): streak for trinnet */ if (!(n >= 1)) return null;
  return { n, tekst: "\uD83D\uDD25 " + n, etikett: n === 1 ? "1 dag på rad" : n + " dagar på rad" };
}

// ===== MODUL: js/state/feilkategori.js =====
/** Feilkategori frå ei feilforklaring eller ein diagnose (same kategoriar som tipsbanken). */
export function feilKategori(tekst) {
  const s = String(tekst || "").toLowerCase(); if (!s) return null;
  if (/forteikn|minusteikn|minus framfor/.test(s)) return "forteikn";
  if (/komma|overslag/.test(s)) return "komma";
  if (/avrund/.test(s)) return "avrunding";
  if (/parentes/.test(s)) return "parentes";
  if (/brøk|nemnar|teljar/.test(s)) return "brok";
  if (/prosent|vekstfaktor|startverdi/.test(s)) return "prosent";
  if (/eining|minutt|timar|time|liter|cm³|cm²/.test(s)) return "eining";
  if (/rekkjefølgj|gonging kjem|kjem først|rekn .* først/.test(s)) return "rekkjefolgje";
  if (/midtledd|kvadr|k²|k³|formel|deler på 2|del på 2/.test(s)) return "formel";
  return "anna";
}

// ===== MODUL: js/state/adaptiv.js =====
// Transparent, regelbasert oppgåveval (ingen maskinlæring). Vekter og fordeling kjem frå ADAPTIV i config.js.
export function indeks(logg) { const ix = {}; (logg || []).forEach(e => { if (e.del) return; (ix[e.g] || (ix[e.g] = [])).push(e); }); return ix; }
/** Typar som er tilgjengelege på trinnet. opts: { kapittel, samansett, fleirval, typar }. */
export function typePool(trinn, opts) {
  opts = opts || {}; const ok = new Set(__lp.oppgavetyparFor(trinn));
  /* v9.1 (4c2, A7): opts.kladd = kladdtypar er med (berre Øv meir); opts.berreKladd = berre kladdtypar. Utan desse er kladdtypar aldri med i utval som blir filtrerte på vanskegrad. */
  const kl = id => (opts.kladd || opts.berreKladd) && erKladdtype(trinn, id);
  return __m.OPPGAVETYPAR.filter(t => ok.has(t.id) && (opts.samansett || !t.samansett || kl(t.id)) && (!opts.kapittel || t.kapittel === opts.kapittel)
    && (!opts.fleirval || (!KREV_FRITEKST.has(t.id))) && (!opts.typar || opts.typar.indexOf(t.id) >= 0)
    && (!opts.vanske || vanskeIOkt(trinn, t.id, opts.vanske, !!opts.typar) != null || kl(t.id)) /* v9.0 (2c, AK16): berre typar på vald vanskegrad */
    && (!opts.tilgjengeleg || __m.harVanske(trinn, t.id) || kl(t.id))
    && (!opts.berreKladd || erKladdtype(trinn, t.id)));
}
/** v9.1 (4c2, A7): ein kladdtype er ein type som er i poolen for trinnet, men ikkje har nokon vanskegrad i VANSKEKART for trinnet. Rekna ut frå VANSKEKART, ingen eigen liste. */
const _kladd = {};
function kladdSett(trinn) { const k = String(trinn); return _kladd[k] || (_kladd[k] = new Set(__lp.oppgavetyparFor(trinn).filter(id => __m.TYPE[id] && !__m.harVanske(trinn, id)))); }
export function erKladdtype(trinn, id) { return kladdSett(trinn).has(id); }
/** Alle kladdtypar for trinnet (ev. berre eitt kapittel), i poolrekkjefølgje. */
export function kladdtyparFor(trinn, kapittel) { return __lp.oppgavetyparFor(trinn).filter(id => kladdSett(trinn).has(id) && (!kapittel || __m.TYPE[id].kapittel === kapittel)); }
/** Kortet er laga frå ein kladdtype (utan vanskegrad) på trinnet til kortet. */
export function kortKrevKladd(k) { const o = k && k.oppgave; return !!(o && !o.vanske && o.typeId && erKladdtype(gyldigK(k.k) ? k.k : (+o.trinn || TRINN.standard), o.typeId)); }
export const KLADD_INFO = "Denne oppgåva kan krevje kladdeark. Bruk papir og blyant til mellomrekning.";
/** v9.0 (2c, AK16): vanskegrada ein type blir laga på i ei økt med vald vanskegrad v. Utvalde typar (eksplisitt) bruker næraste vanskegrad typen har. */
export function vanskeIOkt(trinn, id, v, eksplisitt) { return eksplisitt ? __m.vanskeEksplisitt(trinn, id, v) : __m.vanskeForType(trinn, id, v); }
function gjentekneFeil(L) { return L.filter(e => !e.ubesvart).slice(-ADAPTIV.gjentekneFeil.av).filter(e => e.r === 0).length; }
/** Klassifiserer typar i dei fire kategoriane med vekter. kapasitet: { typeId: "V1"|"V2"|"V3" } (variasjonsklasse, ikkje vanskegrad). */
export function klassifiser(logg, pool, ctx) {
  ctx = ctx || {}; const ix = indeks(logg), V = ADAPTIV.vekt;
  const kat = { meistring: [], utfordring: [], kunnskapshol: [], nye: [] };
  pool.forEach(t => {
    const L = ix[t.id] || [], st = statusFor(L).status, gf = gjentekneFeil(L), stabil = L.length >= 5 && L.slice(-5).filter(e => e.r >= 1).length >= 4;
    let k, w;
    if (gf >= ADAPTIV.gjentekneFeil.min) { k = "kunnskapshol"; w = 1 + gf; }
    else if (!L.length) { k = "nye"; w = t.niva === 1 ? 1.5 : t.niva === 2 ? 1 : 0.5; }
    else if (st === STATUS.GOD_VEG || st === STATUS.GODT) { k = "meistring"; w = repeterSnart(L, ctx.iDag || idag(), ADAPTIV.repetisjonsintervallDagar) ? V.repetisjon : (stabil ? V.stabil : 1); }
    else { k = "utfordring"; w = L.length && L[L.length - 1].r === 0 ? 1.2 : 1; }
    if (ctx.kapasitet && ctx.kapasitet[t.id] === "V3") w *= V.nivaC; /* variasjonsklasse V3 (tidlegare nivå C) */
    kat[k].push({ id: t.id, w, kapittel: t.kapittel, niva: t.niva });
  });
  return kat;
}
/** Dynamisk fordeling: mange rette på rad → meir utfordring og nye, strev → meir meistring, lite historikk → fleire nye. */
export function fordeling(logg) {
  const f = Object.assign({}, ADAPTIV.fordeling), J = ADAPTIV.juster, L = (logg || []).filter(e => !e.del);
  const siste = n => L.slice(-n);
  if (L.length >= J.mangeRette && siste(J.mangeRette).every(e => e.r === 2)) { f.utfordring += J.steg * 0.67; f.nye += J.steg * 0.33; f.meistring -= J.steg; }
  else if (L.length >= J.strev && siste(J.strev).every(e => e.r === 0)) { f.meistring += J.steg; f.utfordring -= J.steg * 0.67; f.nye -= J.steg * 0.33; }
  if (L.length < J.litHistorikk) { f.nye += J.steg; f.meistring -= J.steg; }
  Object.keys(f).forEach(k => { if (f[k] < 0) f[k] = 0; });
  return f;
}
function trekk(arr, rng) { const tot = arr.reduce((a, x) => a + x.w, 0); if (!(tot > 0)) return null; let u = rng() * tot; for (const x of arr) { u -= x.w; if (u <= 0) return x; } return arr[arr.length - 1]; }
/** Vel neste type. ctx: { trinn, rng, okt: [nylege typeId], oktNiva: [nylege nivå], oktKapittel: [], kapasitet, utan: Set, iDag, fleirval }. */
export function velType(logg, ctx) {
  ctx = ctx || {}; const rng = ctx.rng || Math.random, V = ADAPTIV.vekt;
  const pool = typePool(ctx.trinn || TRINN.standard, { fleirval: ctx.fleirval !== false, kapittel: ctx.kapittel, typar: ctx.typar, vanske: ctx.vanske, kladd: !!ctx.kladd }).filter(t => !(ctx.utan && ctx.utan.has(t.id))); /* v9.1 (4c2): ctx.kladd = økta tillèt kladdtypar (Øv meir). Utan vanskegrad og utan ctx.kladd er utvalet uendra (AK9-sekvenshash). Sveip og kapittelvising sender alltid vanskegrad, og då er kladdtypar utelukka av typePool. */
  if (!pool.length) return null;
  const kat = klassifiser(logg, pool, ctx), f = fordeling(logg), siste = (ctx.okt || []).slice(-V.ikkjeSisteTypar), sisteKap = (ctx.oktKapittel || []).slice(-2), sisteNiva = (ctx.oktNiva || []).slice(-V.lettSerie);
  const lettSerie = sisteNiva.length === V.lettSerie && sisteNiva.every(n => n === 1), tungSerie = sisteNiva.length === V.lettSerie && sisteNiva.every(n => n === 3);
  Object.keys(kat).forEach(k => { kat[k] = kat[k].filter(x => siste.indexOf(x.id) < 0).map(x => Object.assign({}, x, { w: x.w * (sisteKap.indexOf(x.kapittel) >= 0 ? V.sameKapittel : 1) * (lettSerie && x.niva === 1 ? 0.3 : 1) * (tungSerie && x.niva === 3 ? 0.3 : 1) })); });
  const kandidat = Object.keys(f).filter(k => kat[k].length && f[k] > 0).map(k => ({ id: k, w: f[k] }));
  const k = (trekk(kandidat, rng) || { id: Object.keys(kat).find(x => kat[x].length) }).id; if (!k) return null;
  const t = trekk(kat[k], rng) || kat[k][0]; return t ? { id: t.id, kategori: k } : null;
}

// ===== MODUL: js/state/tipsval.js =====
/** Vel eit tips. ctx: { trinn, kortSidanTips (berre nye oppgåvekort), siste: [tips-id], typeId, kapittel, logg, rng }. Returnerer tips eller null. */
export function velTips(bank, ctx) {
  ctx = ctx || {}; if (!bank || !bank.length || (ctx.kortSidanTips || 0) < TIPS.minKortMellom) return null;
  const kap7 = ctx.trinn === 7 || ctx.trinn === 8 || ctx.trinn === 9 ? new Set(__lp.kapittelFor(ctx.trinn).map(c => c.id)) : null; /* v9.2: òg 8. og 9. trinn */ /* v9.0 (B4): på 7. trinn berre tips frå kapittel som finst på 7. trinn (10. trinn er uendra) */
  const tilg = bank.filter(t => ctx.trinn >= t.trinnFra && ctx.trinn <= t.trinnTil && (!kap7 || kap7.has(t.kapittel)));
  const N = Math.min(TIPS.ikkjeGjentaSiste, Math.floor(TIPS.ikkjeGjentaDel * tilg.length)), unnga = new Set((ctx.siste || []).slice(-N));
  // Berre feilkategoriar som faktisk er observerte minst to gonger i dei siste 20 svara (ingen påstått misoppfatning).
  const obs = {}; (ctx.logg || []).filter(e => !e.del).slice(-20).forEach(e => { if (e.r === 0 && e.f && e.f !== "anna") obs[e.f] = (obs[e.f] || 0) + 1; });
  let best = [], bs = 0;
  tilg.forEach(t => {
    if (unnga.has(t.id)) return; let sc = 0;
    if (t.feilkategori) { if ((obs[t.feilkategori] || 0) < 2) return; sc = 3 + (t.oppgavetypar.indexOf(ctx.typeId) >= 0 ? 1 : 0); }
    else if (t.oppgavetypar.indexOf(ctx.typeId) >= 0) sc = 2;
    else if (t.kapittel === ctx.kapittel && !t.oppgavetypar.length) sc = 1;
    if (sc > bs) { bs = sc; best = [t]; } else if (sc && sc === bs) best.push(t);
  });
  if (!best.length) return null;
  const t = best[Math.floor((ctx.rng || Math.random)() * best.length)];
  return Object.assign({}, t, { tekst: medNamn(t.tekst, "tips", null, null) }); // tips får aldri namn
}

// ===== MODUL: js/state/milepael.js =====
export const RANG = { [STATUS.IKKJE]: 0, [STATUS.LITE]: 1, [STATUS.UTVIKLING]: 2, [STATUS.GOD_VEG]: 3, [STATUS.GODT]: 4 };
/** v9.0 (4a): milepælsregisteret lagrar status per mål-ID. Måla etter 10. trinn fekk nye ID-ar (MAT01-06, 11 mål).
 *  Register utan mv (målversjon) har gamle ID-ar og blir mappa éin gong (MAALMAPPING10; høgaste rang vinn ved samanslåing).
 *  Idempotent: register med mv = MAALVERSJON blir ikkje endra. Rein funksjon: tolerer avbrot, sidan resultatet først blir lagra saman med resten av tilstanden. */
export function migrerMaalStatus(status, mv) {
  const st = status && typeof status === "object" ? status : {};
  if (mv === __lp.MAALVERSJON) return st;
  const ut = {}, M = __lp.MAALMAPPING10;
  Object.keys(st).forEach(k => { if (!M[k]) ut[k] = st[k]; });
  Object.keys(st).forEach(k => { if (M[k]) M[k].forEach(n => { ut[n] = Math.max(ut[n] || 0, +st[k] || 0); }); });
  return ut;
}
/** v9.2 (B1): fjernar ukjende mål-ID-ar frå køyring A (ID-ar av forma bokstav, to siffer, bindestrek og to siffer som ikkje finst i mållista). Rein og idempotent; rører ingen andre nøklar (kapittel, M-mål). MAALVERSJON er uendra. */
export function fjernPMaal(status) {
  const ut = {}; Object.keys(status && typeof status === "object" ? status : {}).forEach(k => { if (!/^P\d\d-\d\d$/.test(k)) ut[k] = status[k]; }); return ut;
}
export function reinsMilepael(raa) {
  const o = raa && typeof raa === "object" ? raa : {};
  return { v: 1, mv: __lp.MAALVERSJON, status: fjernPMaal(migrerMaalStatus(o.status, o.mv)), utforska: o.utforska && typeof o.utforska === "object" ? o.utforska : {}, hol: o.hol && typeof o.hol === "object" ? o.hol : {},
    meldingarVist: +o.meldingarVist || 0, stille: o.stille !== false || !!o.importert };
}
/** Gjer registeret stille: neste vurdering lagrar gjeldande statusar utan melding (migrering, import, trinnbyte, velkomst). */
export function stillMilepael(reg) { reg.stille = true; return reg; }
/** «Under utvikling» kan òg kome av meir data med svake svar. Meldinga krev difor at minst MILEPAEL.framgangDel av dei siste 10 svara er rette (framgang, ikkje berre aktivitet). */
function framgang(r, L) { if (r !== 2) return true; const s = L.slice(-10); return s.length > 0 && s.filter(e => e.r >= 1).length >= MILEPAEL.framgangDel * s.length; }
function rettTekst(L) { const S = L.slice(-20), rett = S.filter(e => e.r >= 1).length, ft = S.some(e => e.fmt !== "mc"); return rett + " av " + S.length + " rette dei siste gongene" + (ft ? ", òg med fritekst" : ""); }
/** Kandidatar til melding (berre høgare status enn registeret, aldri lågare). */
export function milepaelKandidatar(logg, reg, trinn) {
  const ut = [], ix = indeks(logg), L0 = (logg || []).filter(e => !e.del);
  __lp.kapittelFor(trinn).forEach(c => {
    const L = L0.filter(e => e.c === c.id), st = statusFor(L).status, r = RANG[st] || 0;
    if (r >= 2 && r > (reg.status[c.id] || 0) && framgang(r, L)) ut.push({ id: c.id, art: "kapittel", rang: r, tekst: c.n + " er no " + st + ": " + rettTekst(L) + "." });
    const prova = c.typar.filter(id => ix[id] && ix[id].length).length;
    if (!reg.utforska[c.id] && c.typar.length && prova * 2 >= c.typar.length) ut.push({ id: "u:" + c.id, art: "utforska", rang: 1, tekst: "Du har prøvd " + prova + " av " + c.typar.length + " oppgåvetypar i " + c.n + "." });
  });
  __lp.koplingTrinn(trinn).filter(m => m.vurderbar !== "nei").forEach(m => {
    const st = hentStatus("maal", m.id, L0), r = RANG[st.status] || 0;
    if (r >= 2 && r > (reg.status[m.id] || 0)) { const vekt = {}; m.oppgavetypar.forEach(t => { vekt[t.id] = 1; }); if (!framgang(r, L0.filter(e => vekt[e.g]))) return; ut.push({ id: m.id, art: "maal", rang: r, tekst: "Kompetansemålet «" + m.tema + "» er no " + st.status + ": " + rettTekst(L0.filter(e => vekt[e.g])) + "." }); }
  });
  Object.keys(reg.hol).forEach(id => {
    if (reg.hol[id] !== false) return; const L = ix[id] || [], s5 = L.slice(-5);
    const ft = berreFleirval(id) || s5.some(e => e.fmt !== "mc");
    if (s5.length === 5 && s5.filter(e => e.r >= 1).length >= MILEPAEL.holLukka.rette && ft) ut.push({ id: "h:" + id, art: "hol", rang: 2, typeId: id, tekst: "«" + __lp.namnAv(id) + "» sit betre no: " + s5.filter(e => e.r >= 1).length + " av dei siste 5 rette." });
  });
  return ut.sort((a, b) => ({ maal: 0, kapittel: 1, hol: 2, utforska: 3 }[a.art] - { maal: 0, kapittel: 1, hol: 2, utforska: 3 }[b.art]) || b.rang - a.rang);
}
function merk(reg, k) { if (k.art === "kapittel" || k.art === "maal") reg.status[k.id] = Math.max(reg.status[k.id] || 0, k.rang); else if (k.art === "utforska") reg.utforska[k.id.slice(2)] = true; else if (k.art === "hol") reg.hol[k.typeId] = true; }
function trimReg(reg) { const n = () => Object.keys(reg.status).length + Object.keys(reg.utforska).length + Object.keys(reg.hol).length; while (n() > MILEPAEL.registerTak) { const k = Object.keys(reg.hol).find(x => reg.hol[x] === true) || Object.keys(reg.utforska)[0] || Object.keys(reg.status)[0]; if (k in reg.hol) delete reg.hol[k]; else if (k in reg.utforska) delete reg.utforska[k]; else delete reg.status[k]; } }
/** Oppdaterer registeret etter eit svar. ctx: { trinn, sisteRett, hint, kortSidanMelding, oktMeldingar, kortSidanTips, vis, forsteOkt }.
 *  Returnerer { reg, melding } der melding er null eller { tekst, id }. Ingen melding ved feil svar, etter hint eller når meldingar er av. */
export function oppdaterMilepael(reg, logg, ctx) {
  ctx = ctx || {}; reg = reinsMilepael(reg); const ix = indeks(logg);
  Object.keys(ix).forEach(id => { if (reg.hol[id] === undefined && gjentekneFeil(ix[id]) >= ADAPTIV.gjentekneFeil.min) reg.hol[id] = false; });
  const kand = milepaelKandidatar(logg, reg, ctx.trinn || 10);
  if (reg.stille || ctx.forsteOkt) { kand.forEach(k => merk(reg, k)); reg.stille = false; trimReg(reg); return { reg, melding: null }; } // første økt for ein ny elev: ingen meldingar
  if (!kand.length || ctx.vis === false || !ctx.sisteRett || ctx.hint) return { reg, melding: null };
  if ((ctx.kortSidanMelding ?? 99) < MILEPAEL.kortPerMelding || (ctx.oktMeldingar || 0) >= MILEPAEL.maksPerOkt || (ctx.kortSidanTips ?? 99) < MILEPAEL.minKortTilTips) return { reg, melding: null };
  const k = kand[0]; merk(reg, k); reg.meldingarVist++; trimReg(reg);
  return { reg, melding: { id: k.id, tekst: k.tekst, art: k.art } };
}

// ===== MODUL: js/state/tilbakemelding.js =====
// Deterministisk tilbakemelding frå svaret. Ingen namn, ingen ros for fart, ingen sjølvvurderingar om eleven.
const KAT_TEKST = { forteikn: "Feilen ser ut til å vere forteiknet. Skriv ut kvart steg og sjekk minusteikna.", komma: "Kommaet ser ut til å ha hamna feil stad. Gjer eit overslag.", avrunding: "Sjekk avrundinga. Behald fleire desimalar til siste steg.",
  parentes: "Sjekk parentesen. Talet framfor skal gongast med kvart ledd inni.", brok: "Sjekk brøken. Er nemnarane like før du legg saman?", prosent: "Sjekk kva prosenten skal reknast av.", eining: "Sjekk eininga. Ein time har 60 minutt.",
  rekkjefolgje: "Sjekk rekkjefølgja: parentes, potens, gonging og deling, så pluss og minus.", formel: "Sjekk formelen du har brukt." };
/** v9.0 (B4): tekstar som blir viste på 7. trinn. Same tekst som på 10. trinn der han allereie passar 7. trinn (korte setningar, omgrep frå mål etter 7. trinn).
 *  Rekkjefølgja nemner ikkje potens (ingen oppgåvetype på 7. trinn har potensar), og «formel» blir «reknemåte». */
const KAT_TEKST7 = { rekkjefolgje: "Sjekk rekkjefølgja: parentes først, så gonging og deling, og til slutt pluss og minus.", formel: "Sjekk reknemåten du har brukt." };
/** Tekst for ein feilkategori på eit trinn. 10. trinn (og manglande trinn) får uendra v8-tekst. */
export function katTekst(kategori, trinn) { return (trinn === 7 && KAT_TEKST7[kategori]) || KAT_TEKST[kategori]; }
export function tilbakemelding(x) {
  x = x || {};
  if (x.rett) { if (x.forsok > 1) return "Rett på andre forsøk. Du retta opp sjølv."; if (x.hint) return "Rett. Du brukte hint og fann svaret sjølv."; return "Rett."; }
  const base = x.forklaring || katTekst(x.kategori, x.trinn) || "Ikkje heilt. Sjå på framgangsmåten.";
  return x.kanProve ? base + " Prøv ein gong til." : base;
}

// ===== MODUL: js/state/anbefaling.js =====
const PRIO_TEKST = { gjentekneFeil: "Gjentekne feil", hjelp: "Brukte hint eller løysing ofte", usikker: "Usikker kunnskap", repetisjon: "Tid for repetisjon", uprovd: "Ikkje prøvd enno", positiv: "På veg opp" };
/** v8.0 (C2): hint eller løysing på minst hjelpMin og minst delen hjelpDel av dei siste svara. */
export function hjelpOfte(siste) { const K = KOMPETANSE.meistring, n = (siste || []).filter(e => e.hint || e.losning).length; return n >= K.hjelpMin && n >= K.hjelpDel * siste.length; }
/** «Dette bør du øve på no». Reine data. Kvar anbefaling: { typeId, kategori, tittel, kvifor, observert, maal, laereplan, vekt }. «Ikkje prøvd» er aldri «kan ikkje». */
export function anbefalingar(logg, trinn, iDag, maks, opts) {
  const P = ADAPTIV.prioritering, ix = indeks(logg), ut = [], medKladd = !!(opts && opts.kladd); /* v9.1 (4c2, A7.7): opts.kladd = kladdtypar kan inngå (berre Øv meir) */
  typePool(trinn, { tilgjengeleg: true, kladd: medKladd }).forEach(t => { /* v9.0 (2c): berre typar som finst på minst éi vanskegrad */
    const L = ix[t.id] || [], st = statusFor(L), gf = gjentekneFeil(L), siste = L.slice(-ADAPTIV.gjentekneFeil.av);
    let kat = null, kvifor = "", obs = "";
    if (gf >= 3 || (gf >= ADAPTIV.gjentekneFeil.min && siste.length >= 4 && gf * 2 >= siste.length)) { kat = "gjentekneFeil"; obs = "Du har svart feil på " + gf + " av dei siste " + siste.length + " oppgåvene."; const f = {}; siste.filter(e => e.r === 0 && e.f).forEach(e => { f[e.f] = (f[e.f] || 0) + 1; }); const fk = Object.keys(f).sort((a, b) => f[b] - f[a])[0], kt = fk && katTekst(fk, trinn); kvifor = fk && f[fk] >= 2 && kt ? "Det kan tyde på at dette er vanskeleg: " + kt.charAt(0).toLowerCase() + kt.slice(1) : "Det kan vere nyttig å sjå på framgangsmåten på nytt."; }
    else if (hjelpOfte(siste)) { kat = "hjelp"; obs = "Du brukte hint eller såg løysinga på " + siste.filter(e => e.hint || e.losning).length + " av dei siste " + siste.length + " oppgåvene."; kvifor = "Prøv å starte sjølv først, og opne hintet når du står fast."; }
    else if (paaVegOpp(L) && st.status !== STATUS.GODT) { kat = "positiv"; obs = "Svara dine i det siste er betre enn før."; kvifor = "Litt meir øving kan gjere det sikkert."; }
    else if (L.length >= 3 && (st.status === STATUS.LITE || st.status === STATUS.UTVIKLING)) { kat = "usikker"; obs = L.slice(-6).filter(e => e.r >= 1).length + " av dei siste " + Math.min(6, L.length) + " svara er rette."; kvifor = "Grunnlaget er usikkert, så litt meir øving gir eit tydelegare bilete."; }
    else if (L.length && repeterSnart(L, iDag, ADAPTIV.repetisjonsintervallDagar) && (st.status === STATUS.GOD_VEG || st.status === STATUS.GODT)) { kat = "repetisjon"; obs = "Det er ei stund sidan du øvde på dette."; kvifor = "Repetisjon med mellomrom hjelper deg å hugse."; }
    else if (!L.length && !erKladdtype(trinn, t.id)) { kat = "uprovd"; obs = "Du har ikkje prøvd dette enno."; kvifor = "Prøv nokre oppgåver for å sjå kor du står."; } /* v9.1 (4c2): ein kladdtype blir ikkje anbefalt som «uprøvd»; han kan inngå når det finst svar på han */
    if (!kat) return;
    const kop = __lp.koplingEllerTidlegare(t.id, trinn), maal = kop.length ? __lp.maalAv(kop[0].maal) : null; /* v9.2 (B1): 8. og 9. trinn: næraste lågare trinn når typen ikkje har mål etter trinnet */
    ut.push({ typeId: t.id, kapittel: t.kapittel, kategori: kat, merke: PRIO_TEKST[kat], tittel: __lp.namnAv(t.id), kvifor, observert: obs,
      maal: "Mål: kunne " + __lp.namnAv(t.id).toLowerCase() + " sikkert og forklare framgangsmåten.",
      laereplan: maal ? "Kompetansemål: " + maal.tekst + " (" + maal.id + ")" : (__lp.stotteFor(t.id, trinn) || ""), vekt: P[kat] * (kat === "gjentekneFeil" ? 1 + gf / 6 : 1) * (kat === "uprovd" ? (t.niva === 1 ? 1 : 0.8) : 1) });
  });
  // Variasjon: maks to anbefalingar per kapittel. Uprøvde berre når det finst lite anna.
  ut.sort((a, b) => b.vekt - a.vekt || (a.typeId < b.typeId ? -1 : 1));
  const per = {}, val = []; for (const a of ut) { if ((per[a.kapittel] || 0) >= 2) continue; per[a.kapittel] = (per[a.kapittel] || 0) + 1; val.push(a); if (val.length >= (maks || ADAPTIV.anbefalingarMaks)) break; }
  return val;
}

// ===== MODUL: js/state/kapittelformat.js =====
const FMT_STATUS = { [STATUS.IKKJE]: "uprovd", [STATUS.LITE]: "liteGrunnlag", [STATUS.UTVIKLING]: "underUtvikling", [STATUS.GOD_VEG]: "paaGodVeg", [STATUS.GODT]: "godtDokumentert" };
/** Vel format i kapitteløving: fleirvalsdel etter status, maks 3 på rad med same format, 3–7 fleirval per 10 kort. */
export function velFormat(status, siste, rng, kanFleirval, kanFritekst) {
  const K = OPPGAVEMENGD.kapittel; if (kanFleirval === false) return "ft"; if (kanFritekst === false) return "mc";
  const s = (siste || []).slice(-K.maksPaaRadSameFormat), s10 = (siste || []).slice(-9), mc10 = s10.filter(x => x === "mc").length;
  if (s.length === K.maksPaaRadSameFormat && s.every(x => x === s[0])) return s[0] === "mc" ? "ft" : "mc";
  if (s10.length === 9) { if (mc10 < K.per10Min) return "mc"; if (mc10 >= K.per10Maks) return "ft"; }
  const p = K.perStatus[FMT_STATUS[status] || "liteGrunnlag"] ?? K.snittFleirval;
  // Reglane over trekkjer mot 50 %. Kompenser med avviket i dei siste korta, slik at delen over tid treffer målet.
  const andel = s10.length >= 5 ? mc10 / s10.length : p, p2 = Math.max(0.05, Math.min(0.95, p + 1.5 * (p - andel)));
  return (rng || Math.random)() < p2 ? "mc" : "ft";
}

// ===== MODUL: js/state/minefeil.js =====
/** Mine feil: typar med feil, gruppert etter kapittel. «Dette sit no»: ≥ 4 av 5 siste rette (og fritekst der typen støttar det). skjult: { typeId: t }. */
export function mineFeil(logg, skjult) {
  skjult = skjult || {}; const ix = indeks(logg), grupper = {}, sit = [];
  Object.keys(ix).forEach(id => {
    const L = ix[id], feil = L.filter(e => e.r === 0 && !e.ubesvart); if (!feil.length) return; // ikkje svart på prøve er ikkje ein observert feil
    const siste = feil[feil.length - 1]; if (skjult[id] && skjult[id] >= siste.t) return;
    const s5 = L.slice(-5), stabil = s5.length === 5 && s5.filter(e => e.r >= 1).length >= MILEPAEL.holLukka.rette && (berreFleirval(id) || s5.some(e => e.fmt !== "mc"));
    const f = {}; feil.forEach(e => { if (e.f) f[e.f] = (f[e.f] || 0) + 1; }); const kat = Object.keys(f).sort((a, b) => f[b] - f[a])[0] || null;
    const post = { typeId: id, namn: __lp.namnAv(id), kapittel: __lp.kapittelAv(id), tal: feil.length, sist: siste.t, kategori: kat, losning: feil.filter(e => e.losning).length };
    if (stabil) sit.push(post); else (grupper[post.kapittel] || (grupper[post.kapittel] = [])).push(post);
  });
  Object.keys(grupper).forEach(k => grupper[k].sort((a, b) => b.sist - a.sist));
  return { grupper, sit };
}
/** Lagra frø for dei siste feila (maks 200) slik at «Prøv same oppgåve att» kan lage nøyaktig same oppgåve. */
export function lagreFeilFro(liste, post) { const l = (Array.isArray(liste) ? liste : []).filter(x => x && x.g && Number.isFinite(x.fro)); const n = { g: post.g, fro: post.fro, t: post.t }; if (gyldigK(post.k)) n.k = post.k; if (__m.VANSKAR.indexOf(post.v) >= 0) n.v = post.v; /* v9.0 (2c): Mine feil bruker vanskegrada oppgåva hadde */ l.push(n); return l.slice(-200); }

// ===== MODUL: js/state/innsikt.js =====
const PRO = x => Math.round(100 * x) + " %";
/** Opptil tre innsikter frå reglar med terskel og grunnlag. ctx: { iDag, trinn }. Kvar: { id, tekst, grunnlag, tryggleik, handling, positiv }. */
export function innsikter(logg, ctx) {
  ctx = ctx || {}; const L = (logg || []).filter(e => !e.del && !e.prove), I = INNSIKT, ut = [], iDag = ctx.iDag || idag();
  const nyleg = L.slice(-60), mc = nyleg.filter(e => e.fmt === "mc"), ft = nyleg.filter(e => e.fmt !== "mc"), rate = a => a.filter(e => e.r === 2).length / a.length;
  if (mc.length >= I.minSvarPerFormat && ft.length >= I.minSvarPerFormat && rate(mc) - rate(ft) >= I.formatskilnad)
    ut.push({ id: "format", tekst: "Du får oftare rett på fleirval (" + PRO(rate(mc)) + ") enn når du skriv svaret sjølv (" + PRO(rate(ft)) + "). Fritekst viser best kva du kan.", grunnlag: "basert på " + (mc.length + ft.length) + " svar", tryggleik: "middels", handling: { tekst: "Øv med fritekst", skjerm: "ovmeir" }, positiv: false });
  const ix = indeks(L), gl = []; Object.keys(ix).forEach(id => { const s = ix[id].slice(-(I.gloyming.rette + I.gloyming.feil)); if (s.length === I.gloyming.rette + I.gloyming.feil && s.slice(0, I.gloyming.rette).every(e => e.r === 2) && s.slice(-I.gloyming.feil).every(e => e.r === 0)) gl.push(id); });
  if (gl.length) ut.push({ id: "gloyming", tekst: "«" + __lp.namnAv(gl[0]) + "» gjekk bra før, men dei to siste svara var feil. Ein kort repetisjon hjelper ofte.", grunnlag: "basert på dei siste " + (I.gloyming.rette + I.gloyming.feil) + " svara på typen", tryggleik: "middels", handling: { tekst: "Repeter", typeId: gl[0] }, positiv: false });
  const no14 = L.filter(e => dagDiff(dstr(new Date(e.t)), iDag) <= 14), for14 = L.filter(e => dagDiff(dstr(new Date(e.t)), iDag) > 14), opp = [];
  __lp.KAPITTEL.forEach(c => { const a = RANG[statusFor(for14.filter(e => e.c === c.id)).status] || 0, b = RANG[statusFor(L.filter(e => e.c === c.id)).status] || 0; if (b > a && b >= 2 && no14.some(e => e.c === c.id)) opp.push(c); });
  if (opp.length) ut.push({ id: "framgang", tekst: opp[0].n + " har gått frå " + Object.keys(RANG).find(k => RANG[k] === (RANG[statusFor(for14.filter(e => e.c === opp[0].id)).status] || 0)) + " til " + statusFor(L.filter(e => e.c === opp[0].id)).status + " dei siste 14 dagane.", grunnlag: "basert på " + L.filter(e => e.c === opp[0].id).length + " svar", tryggleik: "middels", handling: { tekst: "Sjå kapittelet", kapittel: opp[0].id }, positiv: true });
  const f20 = L.filter(e => e.r === 0).slice(-I.feilmonster.av), fk = {}; f20.forEach(e => { if (e.f && e.f !== "anna") fk[e.f] = (fk[e.f] || 0) + 1; });
  const topp = Object.keys(fk).sort((a, b) => fk[b] - fk[a])[0];
  if (topp && fk[topp] >= I.feilmonster.same) ut.push({ id: "feilmonster", tekst: "Mange av feila dine i det siste handlar om " + ({ forteikn: "forteikn", komma: "plassering av komma", avrunding: "avrunding", parentes: "parentesar", brok: "brøk", prosent: "kva prosenten blir rekna av", eining: "einingar", rekkjefolgje: "rekkjefølgje", formel: "formlar" }[topp] || topp) + ".", grunnlag: fk[topp] + " av dei siste " + f20.length + " feila", tryggleik: fk[topp] >= 5 ? "høg" : "middels", handling: { tekst: "Sjå Mine feil", skjerm: "minefeil" }, positiv: false });
  const h20 = L.slice(-I.hint.av); if (h20.length >= I.hint.av && h20.filter(e => e.hint).length / h20.length >= I.hint.del) ut.push({ id: "hint", tekst: "Du bruker hint på mange oppgåver. Prøv å starte sjølv først, og opne hintet når du står fast.", grunnlag: h20.filter(e => e.hint).length + " av dei siste " + h20.length + " svara", tryggleik: "middels", handling: null, positiv: false });
  const dagar = new Set(L.filter(e => dagDiff(dstr(new Date(e.t)), iDag) < 14).map(e => dstr(new Date(e.t))));
  if (dagar.size >= 3) { const perDag = Math.round(L.filter(e => dagDiff(dstr(new Date(e.t)), iDag) < 14).length / dagar.size); ut.push({ id: "rytme", tekst: "Du har øvd " + dagar.size + " dagar dei siste to vekene, med om lag " + perDag + " oppgåver per gong.", grunnlag: "basert på " + dagar.size + " aktive dagar", tryggleik: "høg", handling: null, positiv: true }); }
  const tom = __lp.kapittelFor(ctx.trinn || 10).filter(c => !L.some(e => e.c === c.id));
  if (L.length >= 20 && tom.length) ut.push({ id: "dekning", tekst: tom.length + (tom.length === 1 ? " kapittel" : " kapittel") + " har ingen svar enno, til dømes " + tom[0].n + ".", grunnlag: "basert på " + L.length + " svar", tryggleik: "høg", handling: { tekst: "Prøv " + tom[0].n, kapittel: tom[0].id }, positiv: false });
  return ut.slice(0, 3);
}

// ===== MODUL: js/state/maaloppnaaing.js =====
/** v9.2 (B1): kva trinn sine kompetansemål som blir viste som repetisjon på eit trinn (Min kunnskap og rapport). 8. trinn: 7. trinn. 9. trinn: 7. og 8. trinn.
 *  7. trinn: ingen. 10. trinn: berre 7. trinn (uendra frå v9.1; utviding er føreslått for v9.3). */
export function repetisjonTrinn(trinn) { return trinn === 8 ? [7] : trinn === 9 ? [7, 8] : trinn === 10 ? [7] : []; }
/** Måloppnåing per kompetansemål. Skår berre ved nok grunnlag, vekta etter koplingsvekt (direkte 1,0, delvis 0,5) og evidens. Mål med vurderbar «nei» får aldri talskår. */
export function maaloppnaaing(logg, trinn) {
  const L0 = (logg || []).filter(e => !e.del), tilg = new Set(__lp.oppgavetyparFor(trinn)), ix = indeks(L0);
  const ein = m => {
    const k = __lp.koplingAv(m.id), base = { id: m.id, tekst: m.tekst, etterTrinn: m.etterTrinn, tema: k ? k.tema : "", vurderbar: k ? k.vurderbar : null };
    if (!k) return Object.assign(base, { status: STATUS.IKKJE_DEKT, skaar: null, spenn: null, typar: [], kapittel: [], n: 0 });
    if (k.vurderbar === "nei") return Object.assign(base, { status: STATUS.IKKJE_VURDERBART, skaar: null, spenn: null, grunngjeving: k.grunngjeving, typar: [], kapittel: [], n: 0 });
    const typar = k.oppgavetypar.filter(t => tilg.has(t.id)); if (!typar.length) return Object.assign(base, { status: STATUS.IKKJE_DEKT, skaar: null, spenn: null, typar: [], kapittel: [], n: 0 });
    const vekt = {}; typar.forEach(t => { vekt[t.id] = t.vekt; }); const L = L0.filter(e => vekt[e.g] != null), st = Object.assign({}, statusFor(L));
    /* v9.0 (2c, AK18): alle svar på trinnet tel, uansett vanskegrad. Høgaste status krev rette svar på B eller C innan målet. */
    const rettBC = L.some(e => !e.losning && e.r >= 1 && vAv(e) !== "A"); if (st.status === STATUS.GODT && !rettBC) st.status = STATUS.GOD_VEG;
    const vTal = { A: 0, B: 0, C: 0 }; L.forEach(e => { vTal[vAv(e)]++; }); const mestOvd = L.length ? __m.VANSKAR.slice().sort((a, b) => vTal[b] - vTal[a] || (a < b ? 1 : -1))[0] : null;
    let sw = 0, sv = 0; typar.forEach(t => { const Lt = ix[t.id] || [], s = skaar(Lt); if (s == null) return; const w = t.vekt * Math.min(Lt.length, KOMPETANSE.vindauge); sw += w; sv += w * s; });
    const nok = st.status !== STATUS.IKKJE && st.status !== STATUS.LITE, sk = nok && sw ? sv / sw : null, halv = sk == null ? null : Math.min(0.25, 0.5 / Math.sqrt(L.length));
    const dagar = new Set(L.map(e => dstr(new Date(e.t)))).size;
    return Object.assign(base, { status: st.status, skaar: sk, spenn: sk == null ? null : [Math.max(0, sk - halv), Math.min(1, sk + halv)], trend: trend(L), n: L.length, dagar, fleirval: L.filter(e => erFleirval(e) && !e.losning).length, fritekst: L.filter(e => !erFleirval(e) && !e.losning).length, hjelp: L.filter(e => e.hint || e.losning).length,
      sist: L.length ? L[L.length - 1].t : null, mestOvd, vanskeTal: vTal, typar: typar.map(t => ({ id: t.id, vekt: t.vekt, namn: __lp.namnAv(t.id) })), kapittel: Array.from(new Set(typar.map(t => __lp.kapittelAv(t.id)))),
      neste: L.length ? (st.status === STATUS.GODT ? "Repeter av og til." : "Øv vidare med fritekst på typane under.") : "Prøv nokre oppgåver for å sjå kor du står." });
  };
  const hovud = __lp.maalFor(trinn).map(ein), rep = repetisjonTrinn(trinn).reduce((a, t) => a.concat(__lp.maalFor(t).map(ein)), []); /* v9.2 (B1): repetisjon frå tidlegare trinn (repetisjonTrinn). Berre svar på aktivt trinn tel (loggen er alt filtrert) */
  const vurd = hovud.filter(m => m.vurderbar !== "nei" && m.status !== STATUS.IKKJE_DEKT);
  const samla = { vurderbare: vurd.length, minstUtvikling: vurd.filter(m => (RANG[m.status] || 0) >= 2).length, uprovd: vurd.filter(m => m.status === STATUS.IKKJE).length };
  const tema = {}; hovud.forEach(m => { const t = m.tema || "Utan kopling"; (tema[t] || (tema[t] = [])).push(m.id); });
  return { maal: hovud, repetisjon: rep, samla, tema, kjelde: { kode: __lp.LAEREPLAN_META.kode, hentaDato: __lp.kontrollDato(trinn), verifisert: __lp.LAEREPLAN_META.verifisert },
    avgrensing: "Dette viser kva du har dokumentert i denne appen. Det er ikkje ei offisiell vurdering, og mange kompetansemål handlar om meir enn det appen kan måle." };
}

// ===== MODUL: js/state/kunnskap.js =====
/** Kvantitativt og kvalitativt grunnlag for Min kunnskap og rapporten. Alt blir rekna mot trinnet. */
export function kunnskap(S, trinn, iDag) {
  S = trinnVising(S, trinn); /* v9.0 (A1): berre data for trinnet */
  const L = (S.log || []).filter(e => !e.del), ov0 = L.filter(e => !e.prove), ov = ov0.filter(e => !e.losning), ix = indeks(L);
  const typar = typePool(trinn, { samansett: true }).filter(t => __m.harVanske(trinn, t.id) || erKladdtype(trinn, t.id) || (ix[t.id] || []).length); /* v9.0 (2c): typar som blir tilbodne, og typar med svar */
  const prova = typar.filter(t => (ix[t.id] || []).length), svarPerType = id => ix[id] || [];
  const r2 = ov.filter(e => e.r === 2).length, r1 = ov.filter(e => e.r === 1).length, mc = ov.filter(erFleirval), ft = ov.filter(e => !erFleirval(e));
  const s = skaar(ov0);
  const kategori = { sit: [], oppover: [], ovMeir: [], repeter: [], uprovd: [] };
  typar.forEach(t => { const Lt = svarPerType(t.id), st = statusFor(Lt).status, post = { id: t.id, namn: t.namn, kapittel: t.kapittel, status: st };
    if (!Lt.length) { kategori.uprovd.push(post); return; }
    if (st === STATUS.GODT || (st === STATUS.GOD_VEG && Lt.slice(-5).filter(e => e.r >= 1).length >= 4)) { if (repeterSnart(Lt, iDag, ADAPTIV.repetisjonsintervallDagar)) kategori.repeter.push(post); else kategori.sit.push(post); }
    else if (paaVegOpp(Lt)) kategori.oppover.push(post);
    else if (Lt.length >= 3 && (st === STATUS.UTVIKLING || st === STATUS.LITE)) kategori.ovMeir.push(post);
  });
  const kap = __lp.kapittelFor(trinn).map(c => ({ id: c.id, n: c.n, status: hentStatus("kapittel", c.id, L).status, svar: L.filter(e => e.c === c.id).length }));
  const vekeUt = []; for (let w = 7; w >= 0; w--) { const v = ov.filter(e => { const d = dagDiff(dstr(new Date(e.t)), iDag); return d >= w * 7 && d < (w + 1) * 7; }); vekeUt.push({ veke: -w, svar: v.length, rett: v.filter(e => e.r === 2).length }); }
  return {
    mengd: { svar: ov.length, aktiveDagar: (S.days || []).length, hjelp: ov0.filter(e => e.hint || e.losning).length },
    treff: { forste: ov.length ? r2 / ov.length : null, andre: ov.length ? r1 / ov.length : null, fleirval: mc.length ? mc.filter(e => e.r === 2).length / mc.length : null, fritekst: ft.length ? ft.filter(e => e.r === 2).length / ft.length : null, nFleirval: mc.length, nFritekst: ft.length },
    indeks: s, dekning: { prova: prova.length, typar: typar.length, del: typar.length ? prova.length / typar.length : 0 },
    usikker: ov.length < KOMPETANSE.status.godtDokSvar, kapittel: kap, kategori, utvikling: vekeUt
  };
}
/** Samandrag i ord. Namn berre når innhaldet er positivt eller nøytralt (kontekst «status»). */
export function samandragTekst(k, profil, vis) {
  const del = k.dekning.del, pos = k.mengd.svar === 0 || k.kategori.sit.length + k.kategori.oppover.length >= k.kategori.ovMeir.length;
  const hovud = k.mengd.svar === 0 ? "Her kjem oversikta når du har øvd litt." : "Du har svart på " + k.mengd.svar + " oppgåver og prøvd " + k.dekning.prova + " av " + k.dekning.typar + " oppgåvetypar (" + Math.round(100 * del) + " %).";
  const tittel = pos ? medNamn("Status for {namn}", "status", profil, vis) : "Status";
  return { tittel: tittel.trim() === "Status for" ? "Status" : tittel, tekst: hovud };
}

// ===== MODUL: js/state/rapport.js =====
/** v9.0 (B3): tittelen på rapporten og namnet på utskrifta (blir filnamnet på PDF-en) har trinnet, aldri namn. */
export function rapportTittel(trinn) { const t = gyldigK(+trinn) ? +trinn : TRINN.standard; return "Mattesveip – Status i matematikk, " + t + ". trinn"; }
export function utskriftTittel(trinn) { const t = gyldigK(+trinn) ? +trinn : TRINN.standard; return "Mattesveip – status – " + t + ". trinn"; }
/** Éin datakjelde for skjerm, tekst og PDF. namn: berre når eleven har valt det i eksportdialogen. */
export function rapportObjekt(S, profil, trinn, iDag, opts) {
  opts = opts || {}; S = trinnVising(S, trinn); /* v9.0 (A1): rapporten gjeld berre trinnet */ const k = kunnskap(S, trinn, iDag), mo = maaloppnaaing(S.log, trinn), L = (S.log || []).filter(e => !e.del && !e.prove);
  const namn = opts.medNamn ? normaliserNamn(opts.namn || "").namn : "";
  const feil = mineFeil(S.log, S.feilSkjult), feilListe = Object.values(feil.grupper).flat();
  const fkTal = {}; L.filter(e => e.r === 0 && e.f && e.f !== "anna").forEach(e => { fkTal[e.f] = (fkTal[e.f] || 0) + 1; });
  return {
    forside: { tittel: rapportTittel(trinn), trinn, namn, dato: iDag, versjon: JURIDISK.versjon, laereplan: mo.kjelde, grunnlag: { svar: k.mengd.svar, aktiveDagar: k.mengd.aktiveDagar } },
    samandrag: { tekst: samandragTekst(k, namn ? { namn } : null, { namn: !!namn }).tekst, nokkeltal: k },
    innsikt: innsikter(S.log, { iDag, trinn }),
    maal: mo, kapittel: k.kapittel, typar: k.kategori, mineFeil: feilListe.slice(0, 20),
    format: k.treff, typiskeFeil: Object.keys(fkTal).sort((a, b) => fkTal[b] - fkTal[a]).map(f => ({ kategori: f, tal: fkTal[f] })),
    utvikling: k.utvikling,
    nesteSteg: anbefalingar(S.log, trinn, iDag, 5).map(a => a.tittel + ": " + a.kvifor)
  };
}
