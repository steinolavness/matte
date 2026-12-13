// SPDX-License-Identifier: MIT
import { PROFIL, LAGRING, TRINN, KOMPETANSE, ADAPTIV, TIPS, MILEPAEL, OPPGAVEMENGD, PLAN, FOREBUING, INNSIKT, OPPGAVEBANK, JURIDISK } from "./config.js";
import * as __lp from "./lareplan.js";
import * as __m from "./motor.js";
import { KOPLING, KOMPETANSEMAAL } from "./lareplan.js";
import * as __kapittel from "./lareplan.js";
import * as __oppgavemeta from "./lareplan.js";
// Innhald: js/state/tid.js, js/state/lagring.js, js/state/analyse.js (v6.1), js/state/kalender.js, js/state/robustlager.js, js/state/profil.js, js/state/migrering.js, js/state/sikkerheitskopi.js, js/ui/personleg.js (DOM-fri namnemodul), js/state/kompetanse.js (PROMPT 2), js/state/okt.js, js/state/adaptiv.js, js/state/tipsval.js, js/state/milepael.js, js/state/tilbakemelding.js, js/state/anbefaling.js, js/state/prove.js, js/state/minefeil.js, js/state/ovingsark.js (PROMPT 3), js/state/plan.js, js/state/forebuing.js, js/state/innsikt.js, js/state/maaloppnaaing.js, js/state/kunnskap.js, js/state/rapport.js (PROMPT 4)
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
const { KAP, PROF, TESTS, KARAKTERGRENSER, namnAv } = __kapittel;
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
function profilKap(S) { return PROF[S.profile].ch.map(id => KAP[id]); }

function karakter(frac) { let g = 1; for (let k = 2; k <= 6; k++) if (frac >= KARAKTERGRENSER[k] - 1e-9) g = k; return g; }
/** Sannsynleg karakterspenn: ±1 standardfeil rundt delen rette (med litt utjamning for små tal). */
function karakterSpenn(ok, n) {
  const p = (ok + 1) / (n + 2), se = Math.sqrt(p * (1 - p) / n), f = ok / n, g = karakter(f);
  return { lo: Math.min(karakter(Math.max(0, f - se)), g), hi: Math.max(karakter(Math.min(1, f + se)), g) };
}

function hoydepunkt(S) {
  const c = [], ds = dagRekkje(S), nu = no().getTime(), wk = S.log.filter(e => nu - e.t < 7 * 864e5);
  if (ds.cur >= 2) c.push({ s: 50 + ds.cur, i: "🔥", t: ds.cur + " dagar på rad", d: ds.today ? "med dagens fem. Dagens økt er gjort – sterkt!" : "med dagens fem. Ta dagens fem for å halde rekkja." + (ds.best > ds.cur ? " Rekorden er " + ds.best + "." : "") });
  profilKap(S).forEach(ch => {
    const I = kapInfo(S, ch.id);
    if (I.streak >= 3) c.push({ s: 40 + 2 * I.streak, i: "🎯", t: I.streak + " rette på rad", d: "i " + ch.n + (I.streak >= I.best && I.best >= 4 ? ". Det er ny rekord i kapittelet!" : "."), c: ch.id });
    if (I.prev5 !== null && I.ok5 - I.prev5 >= 2) c.push({ s: 45 + 5 * (I.ok5 - I.prev5), i: "📈", t: "Frå " + I.prev5 + "/5 til " + I.ok5 + "/5", d: "i " + ch.n + ". Det du øver på, sit betre no.", c: ch.id });
    if (I.score !== null && I.score >= 0.85 && I.L.length >= 8) c.push({ s: 34 + I.score * 4, i: "⭐", t: "Sikker i " + ch.n, d: "Kunnskapsnivå " + Math.round(I.score * 100) + " % ut frå dei siste svara.", c: ch.id });
  });
  if (wk.length >= 10) c.push({ s: 30 + wk.length / 5, i: "💪", t: wk.length + " oppgåver denne veka", d: wk.filter(e => e.r === 2).length + " av dei var rette på første forsøk." });
  Object.keys(TESTS).forEach(k => {
    const T = S.tests.filter(x => x.type === k); if (T.length < 2) return;
    const a = T[T.length - 1], b = T[T.length - 2]; if (a.grade > b.grade) c.push({ s: 62 + a.grade, i: "🏅", t: "Karakter " + a.grade + " på " + TESTS[k].n.toLowerCase(), d: "Opp frå " + b.grade + " sist gong." });
  });
  return c.sort((x, y) => y.s - x.s);
}
function forslag(S, tilf) {
  tilf = tilf || Math.random; const out = [];
  profilKap(S).forEach(ch => {
    const I = kapInfo(S, ch.id); let svakast = null;
    ch.g.forEach(g => { const si = typeInfo(S, g); if (si.n && (svakast === null || si.score < svakast.s)) svakast = { g, s: si.score }; });
    if (!I.L.length) { out.push({ s: 0.42 + tilf() * 0.05, ch, why: "Ikkje starta enno" }); return; }
    if (I.L.length < 3) { out.push({ s: 0.5, ch, why: "Berre " + I.L.length + " oppgåve" + (I.L.length > 1 ? "r" : "") + " så langt" }); return; }
    let s = 1 - I.score, why = I.ok5 + " av dei siste 5 rett";
    const stale = dagarMellom(dstr(new Date(I.last)), idag()); if (stale >= 7 && I.score < 0.85) { s += 0.2; why = "Ikkje øvd på " + stale + " dagar"; }
    if (svakast && svakast.s < 0.6) why += " · mest å hente i «" + namnAv(svakast.g).toLowerCase() + "»";
    out.push({ s, ch, why, g: svakast && svakast.s < 0.6 ? svakast.g : null });
  });
  return out.sort((a, b) => b.s - a.s).slice(0, 3);
}

/* Dynamisk tittel på framsida. Kvar variant nemner både «10.-klassing» og «matematikk».
 * Rekkjefølgja avgjer kva som vinn: gjort i dag > lang rekkje > første gong > eksamen > tid på døgnet. */
function tittelTekst(S, ds, time) {
  return tittelRaa(S, ds, time).map((x, i) => (i === 0 ? x.replace("10.-klassing", "10.\u2011klassing") : x));
}
function tittelRaa(S, ds, time) {
  if (ds.today) return ["Bra jobba, 10.-klassing!", "✅", "Dagens matematikk er gjort" + (ds.cur > 1 ? " – " + ds.cur + " dagar på rad." : ".")];
  if (ds.cur >= 3) return [ds.cur + " dagar på rad, 10.-klassing!", "🔥", "Ta dagens fem i matematikk og hald rekkja."];
  if (!S.log.length) return ["Velkomen, 10.-klassing!", "👋", "Klar for å øve på matematikk?"];
  if (S.profile === "eksamen") return ["Eksamenstrening, 10.-klassing!", "🎓", "Kvar økt i matematikk gjer deg betre budd."];
  if (time >= 5 && time < 10) return ["God morgon, 10.-klassing!", "☀️", "Klar for litt matematikk?"];
  if (time >= 10 && time < 17) return ["Hei, 10.-klassing!", "👋", "Klar for å øve på matematikk?"];
  if (time >= 17 && time < 23) return ["God kveld, 10.-klassing!", "🌙", "Litt matematikk før dagen er over?"];
  return ["Seint oppe, 10.-klassing?", "🦉", "Éi kort økt matematikk, så er det sengetid."];
}

return {kapLogg, rekkje, besteRekkje, score, niva, kapInfo, typeInfo, dagRekkje, profilKap, karakter, karakterSpenn, hoydepunkt, forslag, tittelTekst};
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
export const profilKap = __analyse.profilKap;
export const karakter = __analyse.karakter;
export const karakterSpenn = __analyse.karakterSpenn;
export const hoydepunkt = __analyse.hoydepunkt;
export const forslag = __analyse.forslag;
export const tittelTekst = __analyse.tittelTekst;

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
const KJENDE_PROFILFELT = ["namn", "trinn", "tentamen", "eksamen", "velkomstFerdig", "oppretta", "sistEndra", "kortLukka", "oppgradert", "visDatoTilbod"];
/** Namn: NFC, fjern HTML og kontrollteikn, berre bokstavar/merke/mellomrom/bindestrek/apostrof/punktum, kollaps mellomrom, maks 40 teikn. */
export function normaliserNamn(raa) {
  const inn = String(raa == null ? "" : raa);
  let s = inn.normalize("NFC").replace(/<[^>]*>/g, "").replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2066-\u2069\uFEFF]/g, "");
  s = s.replace(/[\u2019\u02BC]/g, "'").replace(/[^\p{L}\p{M} \-'.]/gu, "").replace(/\s+/g, " ").trim();
  const t = Array.from(s); if (t.length > PROFIL.namnMaks) s = t.slice(0, PROFIL.namnMaks).join("").trim();
  return { namn: s, endra: s !== inn.normalize("NFC").trim() };
}
let _id = 0;
export function nyDatoId(no) { _id = (_id + 1) % 1e6; return "d" + (no || Date.now()).toString(36) + _id.toString(36); }
export function standardProfil(iDag) { return { namn: "", trinn: null, tentamen: [], eksamen: null, velkomstFerdig: false, oppretta: iDag || null, sistEndra: iDag || null, kortLukka: 0 }; }
/** Validerer datopostar. Returnerer liste med feil { felt, id?, tekst }. Passerte tentamenar i vindauget er lov. */
export function validerDatoar(p, iDag) {
  const feil = [], sett = new Set();
  const tent = Array.isArray(p.tentamen) ? p.tentamen : [];
  if (tent.length > PROFIL.tentamenMaks) feil.push({ felt: "tentamen", tekst: "Du kan leggje inn høgst " + PROFIL.tentamenMaks + " tentamenar." });
  tent.forEach(t => {
    const d = tolkDato(t && t.dato); if (!d) { feil.push({ felt: "tentamen", id: t && t.id, tekst: "Datoen finst ikkje. Skriv til dømes 14.11.2026." }); return; }
    const diff = dagDiff(iDag, d);
    if (diff < PROFIL.tentamenFra || diff > PROFIL.tentamenTil) feil.push({ felt: "tentamen", id: t.id, tekst: "Datoen må vere mellom " + (-PROFIL.tentamenFra) + " dagar sidan og " + PROFIL.tentamenTil + " dagar fram." });
    const k = (t.type || "anna") + "|" + d; if (sett.has(k)) feil.push({ felt: "tentamen", id: t.id, tekst: "Denne tentamenen er alt lagd inn." }); sett.add(k);
  });
  if (p.eksamen != null && p.eksamen !== "") {
    const e = tolkDato(p.eksamen);
    if (!e) feil.push({ felt: "eksamen", tekst: "Datoen finst ikkje. Skriv til dømes 02.06.2027." });
    else { const diff = dagDiff(iDag, e); if (diff < PROFIL.eksamenFra || diff > PROFIL.eksamenTil) feil.push({ felt: "eksamen", tekst: "Eksamensdatoen må vere frå i dag og inntil " + PROFIL.eksamenTil + " dagar fram." }); }
  }
  return feil;
}
/** Vennlege merknader som ikkje stoppar lagring. */
export function datoMerknader(p, iDag) {
  const m = []; const e = tolkDato(p.eksamen);
  if (e) (p.tentamen || []).forEach(t => { const d = tolkDato(t.dato); if (d && d > e) m.push("Ein tentamen ligg etter eksamensdatoen. Sjekk gjerne datoane."); });
  return Array.from(new Set(m));
}
/** Reinsar ei profil ved lasting. Ukjende felt blir bevarte. Øydelagde verdiar får trygge standardverdiar. */
export function reinsProfil(raa) {
  if (!raa || typeof raa !== "object" || Array.isArray(raa)) return null;
  const p = Object.assign({}, raa);
  p.namn = normaliserNamn(typeof p.namn === "string" ? p.namn : "").namn;
  p.trinn = TRINN.gyldige.indexOf(+p.trinn) >= 0 ? +p.trinn : null;
  p.tentamen = (Array.isArray(p.tentamen) ? p.tentamen : []).filter(t => t && typeof t === "object" && tolkDato(t.dato)).slice(0, PROFIL.tentamenMaks)
    .map(t => ({ id: typeof t.id === "string" && t.id ? t.id : nyDatoId(), type: ["haust", "var", "anna"].indexOf(t.type) >= 0 ? t.type : "anna", dato: tolkDato(t.dato) }));
  p.eksamen = tolkDato(p.eksamen) || null;
  p.velkomstFerdig = p.velkomstFerdig === true;
  p.kortLukka = Math.max(0, Math.min(2, +p.kortLukka || 0));
  ["oppretta", "sistEndra"].forEach(k => { if (!erIso(p[k])) p[k] = null; });
  return p;
}
export function hentProfil(lager) { return reinsProfil(lesJsonTrygt(lager, NOKKEL_PROFIL)); }
/** Lagrar profil atomisk etter validering. Ugyldig verdi blir ikkje lagra. */
export function lagreProfil(lager, p, iDag) {
  const r = reinsProfil(p); if (!r) return { ok: false, feil: [{ felt: "profil", tekst: "Profilen er ugyldig." }] };
  if (p.trinn != null && r.trinn === null) return { ok: false, feil: [{ felt: "trinn", tekst: "Vel 7. eller 10. trinn." }] };
  const f = validerDatoar(p, iDag); if (f.length) return { ok: false, feil: f };
  r.sistEndra = iDag; if (!r.oppretta) r.oppretta = iDag;
  const w = skrivJson(lager, NOKKEL_PROFIL, r); return w.ok ? { ok: true, profil: r } : { ok: false, feil: [{ felt: "lagring", tekst: "Klarte ikkje å lagre. Lagringsplassen kan vere full." }] };
}
/** Fullfører velkomstflyten. Overskriv ikkje ei profil som ei anna fane alt har fullført. */
export function fullforVelkomst(lager, utkast, iDag) {
  const fins = hentProfil(lager); if (fins && fins.velkomstFerdig) return { ok: false, alt: true, profil: fins };
  const p = Object.assign(standardProfil(iDag), { namn: normaliserNamn(utkast.namn).namn, trinn: +utkast.trinn, tentamen: +utkast.trinn === 10 ? (utkast.tentamen || []) : [], eksamen: +utkast.trinn === 10 ? (utkast.eksamen || null) : null, velkomstFerdig: true });
  const r = lagreProfil(lager, p, iDag); if (r.ok) try { lager.removeItem(NOKKEL_UTKAST); } catch (e) { /* ikkje kritisk */ }
  return r;
}
export function trengVelkomst(lager, S) { const p = hentProfil(lager); return !(p && p.velkomstFerdig) && !(S && S.log && S.log.length); }
export function visProfilkort(p) { return !!(p && p.oppgradert && p.kortLukka < 2 && !p.namn && !p.tentamen.length && !p.eksamen); }
export function aktiveDatoar(p, iDag) {
  if (!p || p.trinn !== 10) return { tentamen: [], eksamen: null };
  return { tentamen: p.tentamen.map(t => Object.assign({}, t, { passert: dagDiff(iDag, t.dato) < 0, dagar: dagDiff(iDag, t.dato) })).sort((a, b) => (a.dato < b.dato ? -1 : 1)), eksamen: p.eksamen ? { dato: p.eksamen, dagar: dagDiff(iDag, p.eksamen) } : null };
}
export function fjernNamn(lager) { const p = hentProfil(lager); if (!p) return true; p.namn = ""; const tkst = lesJsonTrygt(lager, NOKKEL_UTKAST); if (tkst) { tkst.namn = ""; skrivJson(lager, NOKKEL_UTKAST, tkst); } return skrivJson(lager, NOKKEL_PROFIL, p).ok; }
export function fjernAlleDatoar(lager) { const p = hentProfil(lager); if (!p) return true; p.tentamen = []; p.eksamen = null; const tkst = lesJsonTrygt(lager, NOKKEL_UTKAST); if (tkst) { tkst.tentamen = []; tkst.eksamen = null; skrivJson(lager, NOKKEL_UTKAST, tkst); } return skrivJson(lager, NOKKEL_PROFIL, p).ok; }
/** Slettar alle nøklar som tilhøyrer appen (prefiks «matte.»). Async-delen (cache) blir gjort i UI-laget. */
export function nullstillAlt(lager) { const k = []; for (let i = 0; i < lager.length; i++) { const x = lager.key(i); if (x && x.indexOf("matte.") === 0) k.push(x); } k.forEach(x => lager.removeItem(x)); return k.length; }

// ===== MODUL: js/state/migrering.js =====
export const SCHEMA_V7 = 10;
export const STANDARD_VIS = { rekkje: true, framgang: true, nedteljing: true, namn: true };
/** v8/v9 → v10. Deterministisk og idempotent. Gamle loggpostar får k = «ukjend». */
export function migrerV7(raa) {
  const ukjendFramtid = raa && typeof raa === "object" && +raa.schema > SCHEMA_V7;
  const s = migrer(raa && typeof raa === "object" ? Object.assign({}, raa, ukjendFramtid ? { schema: 9 } : {}) : raa);
  s.log = (Array.isArray(s.log) ? s.log : []).filter(e => e && typeof e.g === "string" && typeof e.t === "number" && isFinite(e.t) && (e.r === 0 || e.r === 1 || e.r === 2))
    .map(e => (e.k === 7 || e.k === 10 || e.k === "ukjend") ? e : Object.assign({}, e, { k: "ukjend" }));
  s.vis = Object.assign({}, STANDARD_VIS, s.vis && typeof s.vis === "object" ? s.vis : {});
  Object.keys(STANDARD_VIS).forEach(k => { if (typeof s.vis[k] !== "boolean") s.vis[k] = STANDARD_VIS[k]; });
  s.rev = Number.isInteger(s.rev) && s.rev >= 0 ? s.rev : 0;
  s.schema = ukjendFramtid ? +raa.schema : SCHEMA_V7;
  return s;
}
/** Oppretta profil for oppgraderte brukarar (logg finst, ingen profil): trinn 10 utan spørsmål, profilkort i staden for velkomst. */
export function oppgraderProfil(lager, S, iDag) {
  if (hentProfil(lager) || !(S.log && S.log.length || S.tests && S.tests.length || S.days && S.days.length)) return null;
  const p = Object.assign(standardProfil(iDag), { trinn: 10, velkomstFerdig: true, oppgradert: true });
  skrivJson(lager, NOKKEL_PROFIL, p); return p;
}
/** Milepælsregister frå gjeldande statusar utan meldingar. */
export function startMilepael(lager) { if (lesJsonTrygt(lager, NOKKEL_MILEPAEL)) return; skrivJson(lager, NOKKEL_MILEPAEL, { v: 1, sett: [], meldingarVist: 0 }); }
/** Historikk (matte.v8.sett): v6.1 lagra ein array av base36-fingeravtrykk. Behald gyldige, forkast resten utan feil. */
export function migrerSett(lager) {
  const a = lesJsonTrygt(lager, SETT_NOKKEL);
  if (a === null) return { v: 2, h: {} };
  if (a && a.v === 2 && a.h && typeof a.h === "object") return a;
  const gamle = Array.isArray(a) ? a.filter(x => typeof x === "string" && /^[0-9a-z]{1,8}$/.test(x)).slice(-6000) : [];
  const ny = { v: 2, h: { "v61": gamle } }; skrivJson(lager, SETT_NOKKEL, ny); return ny;
}
const SETT_NOKKEL = "matte.v8.sett";
/** Last hovudtilstand, migrer og lagre éin gong. */
export function lastV7(lager) { const raa = lesJsonTrygt(lager, NOKKEL); const s = migrerV7(raa || {}); return s; }
/** Fletting når to faner har skrive: union av logg (t,g), days og tests. */
export function flett(a, b) {
  const nk = e => e.t + "|" + e.g + "|" + (e.del || ""), m = new Map();
  [].concat(a.log || [], b.log || []).forEach(e => { if (!m.has(nk(e))) m.set(nk(e), e); });
  const ut = Object.assign({}, a, { log: Array.from(m.values()).sort((x, y) => x.t - y.t) });
  ut.days = Array.from(new Set([].concat(a.days || [], b.days || []))).sort();
  const tk = new Map(); [].concat(a.tests || [], b.tests || []).forEach(x => tk.set(x.ts + "|" + x.type, x)); ut.tests = Array.from(tk.values()).sort((x, y) => (x.ts || 0) - (y.ts || 0));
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
export const KOPI_VERSJON = 11;
/** Lagar sikkerheitskopi. Namn er ikkje med som standard. Oppgåvehistorikken er ikkje med. */
export function lagKopi(S, profil, opts) {
  opts = opts || {}; const p = profil ? Object.assign({}, profil) : null;
  if (p && !opts.medNamn) delete p.namn;
  const data = Object.assign({}, S); delete data.sett;
  return JSON.stringify({ app: "matte", v: KOPI_VERSJON, dato: opts.dato || null, data, profil: p, milepael: opts.milepael || null });
}
export function kopiFilnamn(iDag) { return "matte-sikkerheitskopi-" + iDag + ".json"; }
/** Les kopi (v8, v9, v10, v11). Tolererer BOM, tekst rundt JSON og innliming. Skriv ingenting. */
export function lesKopi(tekst) {
  let t = String(tekst == null ? "" : tekst).replace(/^\uFEFF/, "");
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b <= a) return { ok: false, feil: "Fann ingen sikkerheitskopi i teksten. Vel fila du lagra frå appen, eller lim inn heile innhaldet." };
  let o; try { o = JSON.parse(t.slice(a, b + 1)); } catch (e) { return { ok: false, feil: "Fila ser ut til å vere øydelagd eller ufullstendig. Prøv å lagre ein ny kopi." }; }
  if (!o || o.app !== "matte" || !o.data || typeof o.data !== "object") return { ok: false, feil: "Fila er ikkje ein sikkerheitskopi frå denne appen." };
  if ([8, 9, 10, 11].indexOf(o.v) < 0) return { ok: false, feil: o.v > 11 ? "Kopien er laga i ein nyare versjon av appen. Oppdater appen og prøv igjen." : "Kopien er frå ein for gammal versjon." };
  const data = migrerV7(o.data), profil = reinsProfil(o.profil);
  const harNamn = !!(profil && profil.namn);
  return { ok: true, data, profil, milepael: o.milepael && typeof o.milepael === "object" ? o.milepael : null,
    info: { dato: tolkDato(o.dato) || null, svar: data.log.length, prover: data.tests.length, dagar: data.days.length, trinn: profil ? profil.trinn : null, datoar: profil ? profil.tentamen.length + (profil.eksamen ? 1 : 0) : 0, harNamn } };
}
/** Bruk ein lesen kopi. erstattNamn styrer om namnet i kopien skal erstatte namnet på eininga. */
export function brukKopi(lager, kopi, iDag, erstattNamn) {
  const notid = hentProfil(lager);
  let p = kopi.profil ? Object.assign({}, kopi.profil) : (notid || Object.assign(standardProfil(iDag), { trinn: 10, oppgradert: true }));
  if (!erstattNamn || !kopi.info.harNamn) p.namn = notid ? notid.namn : "";
  p.velkomstFerdig = true; if (!p.trinn) p.trinn = 10;
  const w1 = lagreV7(lager, Object.assign({}, kopi.data, { rev: 0 }));
  if (!w1.ok) return { ok: false, feil: "Klarte ikkje å lagre kopien. Det som var på eininga frå før, er urørt." };
  skrivJson(lager, NOKKEL_PROFIL, reinsProfil(p));
  if (kopi.milepael) skrivJson(lager, NOKKEL_MILEPAEL, Object.assign({}, kopi.milepael, { importert: true }));
  return { ok: true };
}

// ===== MODUL: js/ui/personleg.js =====
// Éin modul set inn namnet. Berre positive eller nøytrale kontekstar får namn.
export const NAMN_KONTEKST_OK = ["helsing", "ovmeir", "status", "milepael", "plan", "rapportforside"];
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
// Éin kompetansemodell for Mattesveip, Øv meir, Min kunnskap, milepælar, plan og rapport. Reine funksjonar utan DOM.
// Skåren er ein intern indikator, ikkje ei vurdering. Alle tal kjem frå KOMPETANSE i config.js (ikkje kalibrerte).
// Loggpost: { t, g (type), c (kapittel), r (0 feil, 1 rett på 2. forsøk, 2 rett første forsøk), fmt? ("mc" | "ft"), alt? (tal alternativ), k (trinn ved svar), f? (feilkategori), del?, prove?, hint? }.
// PROMPT 3: talet på alternativ ligg i «alt». «k» er trinnet (sjå migrering) og blir aldri tolka som alternativ.
export const STATUS = { IKKJE: "Ikkje prøvd", LITE: "Lite grunnlag", UTVIKLING: "Under utvikling", GOD_VEG: "På god veg", GODT: "Godt dokumentert", IKKJE_VURDERBART: "Ikkje vurderbart i appen", IKKJE_DEKT: "Ikkje dekt i appen enno" };
export function erFleirval(e) { return e.fmt === "mc"; }
/** Dokumentasjonsvekt for eitt svar: fritekst dokumenterer meir enn fleirval, første forsøk meir enn andre. */
export function dokVekt(e) { const v = KOMPETANSE.vekt; if (erFleirval(e)) return e.r === 1 ? v.fleirval2 : v.fleirval1; return e.r === 1 ? v.fritekst2 : v.fritekst1; }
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
  return statusFraTal({ n, vekt, skaar: skaar(L), dagar: dagSett(L).size, fritekst: L.filter(e => !erFleirval(e) || e.prove).length });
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
/** Karakterestimat (berre 10. trinn): prosent rett og spenn. Øvre grense reknar fleirval utan korreksjon, nedre med gjettekorreksjon. Alltid anslag. */
export function karakterFor(p) { const g = KOMPETANSE.karaktergrenser; let k = 1; [2, 3, 4, 5, 6].forEach(x => { if (p >= g[x] - 1e-9) k = x; }); return k; }
export function karakterestimat(liste, trinn) {
  if (trinn !== 10 || !liste || !liste.length) return null;
  const n = liste.length, rette = liste.filter(e => e.r === 2).length, mc = liste.filter(erFleirval), mcRette = mc.filter(e => e.r === 2).length;
  const k = mc.length ? mc.reduce((a, e) => a + (+e.alt || 4), 0) / mc.length : 4;
  const korr = mc.length ? Math.max(0, (mcRette * k - mc.length) / (k - 1)) : 0;
  const ovre = rette / n, nedre = (rette - mcRette + korr) / n;
  return { prosent: Math.round(100 * ovre), lo: karakterFor(nedre), hi: karakterFor(ovre), anslag: true, n };
}
/** Tynt grensesnitt: hentStatus("type" | "kapittel" | "maal", id, logg). */
export function hentStatus(niva, id, logg) {
  logg = logg || [];
  if (niva === "type") return statusFor(logg.filter(e => e.g === id));
  if (niva === "kapittel") return statusFor(logg.filter(e => e.c === id));
  if (niva === "maal") {
    const m = KOPLING.find(x => x.id === id);
    if (!m) return KOMPETANSEMAAL.some(x => x.id === id) ? { status: STATUS.IKKJE_DEKT, skaar: null, n: 0 } : null;
    if (m.vurderbar === "nei") return { status: STATUS.IKKJE_VURDERBART, skaar: null, n: 0, grunngjeving: m.grunngjeving };
    if (!m.oppgavetypar.length) return { status: STATUS.IKKJE_DEKT, skaar: null, n: 0 };
    const vekt = {}; m.oppgavetypar.forEach(t => { vekt[t.id] = t.vekt; });
    // Delvis kopla typar tel halvt: kvart svar på ein delvis type får halv dokumentasjonsvekt (vekta blir lagd inn som eigen faktor).
    const svar = logg.filter(e => vekt[e.g] != null);
    const r = statusFor(svar);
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
export function nyttKort(oppgave, fmt, fv) { return { oppgave, fmt, fv: fv || null, status: "ny", forsok: 0, r: null, valt: [], hint: false, logga: false, delsvar: {}, delLogga: {} }; }
/** Registrerer eit svar på eit kort. Returnerer { ferdig, r, logg } der logg er true første gong kortet blir ferdig (berre éin logging). */
export function svarKort(kort, rett, maksForsok) {
  if (kort.status === "svart" || kort.status === "fasit") return { ferdig: true, r: kort.r, logg: false };
  kort.forsok++;
  if (rett) { kort.r = kort.forsok === 1 ? 2 : 1; kort.status = "svart"; }
  else if (kort.forsok >= (maksForsok || 2)) { kort.r = 0; kort.status = "svart"; }
  if (kort.status !== "svart") return { ferdig: false, r: null, logg: false };
  const logg = !kort.logga; kort.logga = true; return { ferdig: true, r: kort.r, logg };
}
/** Opne fasit utan svar: kortet er ikkje løyst og blir ikkje logga som svar. */
export function opneFasit(kort) { if (kort.status === "ny") kort.status = "fasit"; return kort.status; }
/** Talet på fullførte svar i dag (aktiv dag = minst dagsmål fullførte svar). */
export function svarIDag(logg, iDag) { return logg.filter(e => !e.del && dstr(new Date(e.t)) === iDag).length; }
export function registrerAktivDag(S, iDag) { if (svarIDag(S.log, iDag) >= OPPGAVEMENGD.dagsmaal && S.days.indexOf(iDag) < 0) { S.days.push(iDag); return true; } return false; }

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
  return __m.OPPGAVETYPAR.filter(t => ok.has(t.id) && (opts.samansett || !t.samansett) && (!opts.kapittel || t.kapittel === opts.kapittel)
    && (!opts.fleirval || (!KREV_FRITEKST.has(t.id))) && (!opts.typar || opts.typar.indexOf(t.id) >= 0));
}
function gjentekneFeil(L) { return L.filter(e => !e.ubesvart).slice(-ADAPTIV.gjentekneFeil.av).filter(e => e.r === 0).length; }
/** Klassifiserer typar i dei fire kategoriane med vekter. eigen: { typeId: { aktiv } }. kapasitet: { typeId: "A"|"B"|"C" }. */
export function klassifiser(logg, pool, ctx) {
  ctx = ctx || {}; const ix = indeks(logg), eigen = ctx.eigen || {}, V = ADAPTIV.vekt, df0 = ctx.datoFaktor || 1, dk = ctx.datoKart || null; // PROMPT 4: datoKart = { typeId: faktor } frå datoFaktorKart
  const kat = { meistring: [], utfordring: [], kunnskapshol: [], nye: [] };
  pool.forEach(t => {
    const L = ix[t.id] || [], st = statusFor(L).status, gf = gjentekneFeil(L), stabil = L.length >= 5 && L.slice(-5).filter(e => e.r >= 1).length >= 4, df = dk ? (dk[t.id] || 1) : df0;
    let k, w;
    if (eigen[t.id] && eigen[t.id].aktiv) { k = "kunnskapshol"; w = (stabil ? V.stabil : V.eigenvurdert) * df; }
    else if (gf >= ADAPTIV.gjentekneFeil.min) { k = "kunnskapshol"; w = (1 + gf) * df; }
    else if (!L.length) { k = "nye"; w = t.niva === 1 ? 1.5 : t.niva === 2 ? 1 : 0.5; }
    else if (st === STATUS.GOD_VEG || st === STATUS.GODT) { k = "meistring"; w = repeterSnart(L, ctx.iDag || idag(), ADAPTIV.repetisjonsintervallDagar) ? V.repetisjon : (stabil ? V.stabil : 1); }
    else { k = "utfordring"; w = L.length && L[L.length - 1].r === 0 ? 1.2 : 1; }
    if (ctx.kapasitet && ctx.kapasitet[t.id] === "C") w *= V.nivaC;
    if (dk && k !== "kunnskapshol") w *= df; // datovekting gjeld alle kategoriar for typar i relevante kapittel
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
/** Vel neste type. ctx: { trinn, rng, okt: [nylege typeId], oktNiva: [nylege nivå], oktKapittel: [], eigen, kapasitet, utan: Set, iDag, fleirval }. */
export function velType(logg, ctx) {
  ctx = ctx || {}; const rng = ctx.rng || Math.random, V = ADAPTIV.vekt;
  const pool = typePool(ctx.trinn || TRINN.standard, { fleirval: ctx.fleirval !== false, kapittel: ctx.kapittel, typar: ctx.typar }).filter(t => !(ctx.utan && ctx.utan.has(t.id)));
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
  const tilg = bank.filter(t => ctx.trinn >= t.trinnFra && ctx.trinn <= t.trinnTil);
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
export function reinsMilepael(raa) {
  const o = raa && typeof raa === "object" ? raa : {};
  return { v: 1, status: o.status && typeof o.status === "object" ? o.status : {}, utforska: o.utforska && typeof o.utforska === "object" ? o.utforska : {}, hol: o.hol && typeof o.hol === "object" ? o.hol : {},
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
/** Oppdaterer registeret etter eit svar. ctx: { trinn, eigen, sisteRett, hint, kortSidanMelding, oktMeldingar, kortSidanTips, prove, vis, forsteOkt }.
 *  Returnerer { reg, melding } der melding er null eller { tekst, id }. Ingen melding i prøvemodus, ved feil svar, etter hint eller når meldingar er av. */
export function oppdaterMilepael(reg, logg, ctx) {
  ctx = ctx || {}; reg = reinsMilepael(reg); const ix = indeks(logg);
  Object.keys(ix).forEach(id => { if (reg.hol[id] === undefined && gjentekneFeil(ix[id]) >= ADAPTIV.gjentekneFeil.min) reg.hol[id] = false; });
  Object.keys(ctx.eigen || {}).forEach(id => { if (ctx.eigen[id] && ctx.eigen[id].aktiv && reg.hol[id] === undefined) reg.hol[id] = false; });
  const kand = milepaelKandidatar(logg, reg, ctx.trinn || 10);
  if (reg.stille || ctx.forsteOkt) { kand.forEach(k => merk(reg, k)); reg.stille = false; trimReg(reg); return { reg, melding: null }; } // første økt for ein ny elev: ingen meldingar
  if (!kand.length || ctx.prove || ctx.vis === false || !ctx.sisteRett || ctx.hint) return { reg, melding: null };
  if ((ctx.kortSidanMelding ?? 99) < MILEPAEL.kortPerMelding || (ctx.oktMeldingar || 0) >= MILEPAEL.maksPerOkt || (ctx.kortSidanTips ?? 99) < MILEPAEL.minKortTilTips) return { reg, melding: null };
  const k = kand[0]; merk(reg, k); reg.meldingarVist++; trimReg(reg);
  return { reg, melding: { id: k.id, tekst: k.tekst, art: k.art } };
}

// ===== MODUL: js/state/tilbakemelding.js =====
// Deterministisk tilbakemelding frå svaret. Ingen namn, ingen ros for fart, ingen sjølvvurderingar om eleven.
const KAT_TEKST = { forteikn: "Feilen ser ut til å vere forteiknet. Skriv ut kvart steg og sjekk minusteikna.", komma: "Kommaet ser ut til å ha hamna feil stad. Gjer eit overslag.", avrunding: "Sjekk avrundinga. Behald fleire desimalar til siste steg.",
  parentes: "Sjekk parentesen. Talet framfor skal gongast med kvart ledd inni.", brok: "Sjekk brøken. Er nemnarane like før du legg saman?", prosent: "Sjekk kva prosenten skal reknast av.", eining: "Sjekk eininga. Ein time har 60 minutt.",
  rekkjefolgje: "Sjekk rekkjefølgja: parentes, potens, gonging og deling, så pluss og minus.", formel: "Sjekk formelen du har brukt." };
export function tilbakemelding(x) {
  x = x || {};
  if (x.rett) { if (x.forsok > 1) return "Rett på andre forsøk. Du retta opp sjølv."; if (x.hint) return "Rett. Du brukte hint og fann svaret sjølv."; return "Rett."; }
  const base = x.forklaring || KAT_TEKST[x.kategori] || "Ikkje heilt. Sjå på framgangsmåten.";
  return x.kanProve ? base + " Prøv ein gong til." : base;
}

// ===== MODUL: js/state/anbefaling.js =====
const PRIO_TEKST = { gjentekneFeil: "Gjentekne feil", eigenvurdert: "Du har markert dette", usikker: "Usikker kunnskap", repetisjon: "Tid for repetisjon", uprovd: "Ikkje prøvd enno", positiv: "På veg opp" };
/** «Dette bør du øve på no». Reine data. Kvar anbefaling: { typeId, kategori, tittel, kvifor, observert, maal, laereplan, vekt }. «Ikkje prøvd» er aldri «kan ikkje». */
export function anbefalingar(logg, eigen, trinn, iDag, maks) {
  const P = ADAPTIV.prioritering, ix = indeks(logg), ut = []; eigen = eigen || {};
  typePool(trinn, {}).forEach(t => {
    const L = ix[t.id] || [], st = statusFor(L), gf = gjentekneFeil(L), siste = L.slice(-ADAPTIV.gjentekneFeil.av);
    let kat = null, kvifor = "", obs = "";
    if (gf >= 3 || (gf >= ADAPTIV.gjentekneFeil.min && siste.length >= 4 && gf * 2 >= siste.length)) { kat = "gjentekneFeil"; obs = "Du har svart feil på " + gf + " av dei siste " + siste.length + " oppgåvene."; const f = {}; siste.filter(e => e.r === 0 && e.f).forEach(e => { f[e.f] = (f[e.f] || 0) + 1; }); const fk = Object.keys(f).sort((a, b) => f[b] - f[a])[0]; kvifor = fk && f[fk] >= 2 && KAT_TEKST[fk] ? "Det kan tyde på at dette er vanskeleg: " + KAT_TEKST[fk].charAt(0).toLowerCase() + KAT_TEKST[fk].slice(1) : "Det kan vere nyttig å sjå på framgangsmåten på nytt."; }
    else if (eigen[t.id] && eigen[t.id].aktiv) { kat = "eigenvurdert"; obs = "Du har sjølv markert at du ikkje kan dette enno."; kvifor = "Litt øving med hint kan hjelpe."; }
    else if (paaVegOpp(L) && st.status !== STATUS.GODT) { kat = "positiv"; obs = "Svara dine i det siste er betre enn før."; kvifor = "Litt meir øving kan gjere det sikkert."; }
    else if (L.length >= 3 && (st.status === STATUS.LITE || st.status === STATUS.UTVIKLING)) { kat = "usikker"; obs = L.slice(-6).filter(e => e.r >= 1).length + " av dei siste " + Math.min(6, L.length) + " svara er rette."; kvifor = "Grunnlaget er usikkert, så litt meir øving gir eit tydelegare bilete."; }
    else if (L.length && repeterSnart(L, iDag, ADAPTIV.repetisjonsintervallDagar) && (st.status === STATUS.GOD_VEG || st.status === STATUS.GODT)) { kat = "repetisjon"; obs = "Det er ei stund sidan du øvde på dette."; kvifor = "Repetisjon med mellomrom hjelper deg å hugse."; }
    else if (!L.length) { kat = "uprovd"; obs = "Du har ikkje prøvd dette enno."; kvifor = "Prøv nokre oppgåver for å sjå kor du står."; }
    if (!kat) return;
    const kop = __lp.koplingFor(t.id, trinn), maal = kop.length ? __lp.KOMPETANSEMAAL.find(m => m.id === kop[0].maal) : null;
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

// ===== MODUL: js/state/prove.js =====
// Tentamen og mini-eksamen. lagOppg(typeId) → oppgåve eller null (bruker same historikk som resten av appen).
function bland(a, rng) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const TENTAMEN_KAPITTEL = { haust: ["h1", "h2", "h3", "h4", "h5", "h6", "h7", "h8"], var: ["v1", "v2", "v3", "v4", "v5", "v6", "v7", "v8"] };
/** Tentamen: 16 oppgåver, 2 per kapittel (ulike typar), vanskegrad 4/6/4 + 2 fritt (stigande), 6 fleirval og 10 fritekst, minst éi fritekst per kapittel. */
export function lagTentamen(art, trinn, lagOppg, rng) {
  const T = OPPGAVEMENGD.tentamen, kap = TENTAMEN_KAPITTEL[art]; rng = rng || Math.random; if (!kap || trinn !== 10) return null;
  for (let forsok = 0; forsok < 300; forsok++) {
    const behov = Object.assign({}, T.vanskegrad); let fritt = T.fritt; const val = [];
    let ok = true;
    for (const c of kap) {
      const typar = bland(typePool(trinn, { kapittel: c, samansett: true }), rng); const valt = [];
      for (const t of typar) { if (valt.length === 2) break; if (valt.some(v => v.id === t.id)) continue; if (behov[t.niva] > 0) { behov[t.niva]--; valt.push(t); } }
      for (const t of typar) { if (valt.length === 2) break; if (valt.some(v => v.id === t.id) || fritt <= 0) continue; fritt--; valt.push(t); }
      if (valt.length < 2) { ok = false; break; } val.push(...valt.map(t => ({ t, c })));
    }
    if (!ok || Object.values(behov).some(x => x > 0)) continue;
    // Format: høgst eitt fleirval per kapittel → minst éi fritekst per kapittel. Samansette er alltid fritekst.
    const mcKand = bland(kap, rng); let mc = 0; const fmt = new Map();
    for (const c of mcKand) { if (mc >= T.fleirval) break; const k = val.filter(v => v.c === c && !v.t.samansett && !KREV_FRITEKST.has(v.t.id)); if (k.length) { fmt.set(k[Math.floor(rng() * k.length)].t.id, "mc"); mc++; } }
    if (mc < T.fleirval) continue;
    const items = val.map(v => ({ typeId: v.t.id, kapittel: v.c, niva: v.t.niva, fmt: fmt.get(v.t.id) || "ft", samansett: v.t.samansett }));
    items.sort((a, b) => a.niva - b.niva || (a.typeId < b.typeId ? -1 : 1));
    let alle = true; for (const it of items) { it.oppgave = lagOppg(it.typeId); if (!it.oppgave) { alle = false; break; } if (it.fmt === "mc") { it.fv = __m.fleirval(it.oppgave, rng); if (!it.fv) { alle = false; break; } } }
    if (alle) return { art, n: items.length, items };
  }
  return null;
}
/** Mini-eksamen: 16 oppgåver, éi per kapittel. Del 1 (utan hjelpemiddel): 8, 3 fleirval + 5 fritekst, ingen kalkulatortypar.
 *  Del 2 (med hjelpemiddel): 8, 1 fleirval + 7 fritekst, minst 4 samansette eller fleirstegs (nivå 3) så langt dei finst. */
export function lagEksamen(trinn, lagOppg, rng) {
  const E = OPPGAVEMENGD.eksamen; rng = rng || Math.random; if (trinn !== 10) return null;
  const alleKap = __lp.KAPITTEL.map(c => c.id);
  for (let forsok = 0; forsok < 300; forsok++) {
    const kap = bland(alleKap, rng), d1 = [], d2 = [];
    for (const c of kap) {
      const pool = typePool(trinn, { kapittel: c, samansett: true });
      const utanKalk = pool.filter(t => !t.kalkulator && !t.samansett), fleir = pool.filter(t => t.samansett || t.niva === 3);
      if (d2.length < E.del2.n && fleir.length && (d2.filter(x => x.fleir).length < E.minSamansette || d1.length >= E.del1.n)) { const t = fleir[Math.floor(rng() * fleir.length)]; d2.push({ t, c, fleir: true }); }
      else if (d1.length < E.del1.n && utanKalk.length) { const t = utanKalk[Math.floor(rng() * utanKalk.length)]; d1.push({ t, c }); }
      else if (d2.length < E.del2.n && pool.length) { const t = pool[Math.floor(rng() * pool.length)]; d2.push({ t, c, fleir: t.samansett || t.niva === 3 }); }
    }
    if (d1.length !== E.del1.n || d2.length !== E.del2.n) continue;
    const setFmt = (del, nMc) => { const k = bland(del.filter(x => !x.t.samansett && !KREV_FRITEKST.has(x.t.id)), rng).slice(0, nMc); return del.map(x => ({ typeId: x.t.id, kapittel: x.c, niva: x.t.niva, samansett: x.t.samansett, kalkulator: x.t.kalkulator, fleirsteg: !!x.fleir, fmt: k.indexOf(x) >= 0 ? "mc" : "ft" })); };
    const del1 = setFmt(d1, E.del1.fleirval), del2 = setFmt(d2, E.del2.fleirval);
    if (del1.filter(x => x.fmt === "mc").length !== E.del1.fleirval || del2.filter(x => x.fmt === "mc").length !== E.del2.fleirval) continue;
    del1.sort((a, b) => a.niva - b.niva); del2.sort((a, b) => a.niva - b.niva);
    const items = del1.map(x => Object.assign(x, { del: 1 })).concat(del2.map(x => Object.assign(x, { del: 2 })));
    let alle = true; for (const it of items) { it.oppgave = lagOppg(it.typeId); if (!it.oppgave) { alle = false; break; } if (it.fmt === "mc") { it.fv = __m.fleirval(it.oppgave, rng); if (!it.fv) { alle = false; break; } } }
    if (alle) return { art: "eksamen", n: items.length, items, fleirsteg: del2.filter(x => x.fleirsteg).length };
  }
  return null;
}
/** Rettar ei prøve. svar[i]: tal (fleirval-indeks), streng, array (liste) eller { a: …, b: … } for delspørsmål. Ikkje svart ≠ feil svar i øving. */
export function rettProve(prove, svar, rett, erTomt) {
  let poeng = 0, maks = 0; const res = prove.items.map((it, i) => {
    const s = svar[i], o = it.oppgave;
    if (o.delsporsmal) { const ds = o.delsporsmal.map(d => { const sv = s && s[d.del]; const tom = sv == null || erTomt(sv); return { del: d.del, tom, ok: !tom && rett(d.retting, sv).ok }; }); maks += ds.length; poeng += ds.filter(d => d.ok).length; return { i, typeId: it.typeId, kapittel: it.kapittel, fmt: "ft", delar: ds, ok: ds.every(d => d.ok), tom: ds.every(d => d.tom) }; }
    maks++; const tom = s == null || (it.fmt === "mc" ? false : erTomt(s)); let ok = false;
    if (!tom) ok = it.fmt === "mc" ? s === it.fv.k : rett(o.retting, s).ok; if (ok) poeng++;
    return { i, typeId: it.typeId, kapittel: it.kapittel, fmt: it.fmt, alt: it.fv ? it.fv.alternativ.length : null, ok, tom };
  });
  return { poeng, maks, res };
}
/** Rapport og loggpostar for ei retta prøve (kallaren skriv loggen éin gong). */
export function proveRapport(prove, retting, trinn, ts) {
  const logg = retting.res.map(r => ({ t: ts + r.i, g: r.typeId, c: r.kapittel, r: r.ok ? 2 : 0, fmt: r.fmt, alt: r.alt || undefined, k: trinn, prove: true, ubesvart: r.tom || undefined }));
  const perKap = {}; retting.res.forEach(r => { const k = perKap[r.kapittel] || (perKap[r.kapittel] = { n: 0, ok: 0 }); k.n++; if (r.ok) k.ok++; });
  const styrkar = Object.keys(perKap).filter(k => perKap[k].ok === perKap[k].n), hol = Array.from(new Set(retting.res.filter(r => !r.ok).map(r => r.typeId)));
  const maal = new Set(); retting.res.forEach(r => __lp.koplingFor(r.typeId).forEach(k => maal.add(k.maal)));
  const est = karakterestimat(logg, trinn);
  return { logg, perKap, styrkar, hol, maal: Array.from(maal).sort(), estimat: est, ubesvart: retting.res.filter(r => r.tom).length };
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
    const post = { typeId: id, namn: __lp.namnAv(id), kapittel: __lp.kapittelAv(id), tal: feil.length, sist: siste.t, kategori: kat };
    if (stabil) sit.push(post); else (grupper[post.kapittel] || (grupper[post.kapittel] = [])).push(post);
  });
  Object.keys(grupper).forEach(k => grupper[k].sort((a, b) => b.sist - a.sist));
  return { grupper, sit };
}
/** Lagra frø for dei siste feila (maks 200) slik at «Prøv same oppgåve att» kan lage nøyaktig same oppgåve. */
export function lagreFeilFro(liste, post) { const l = (Array.isArray(liste) ? liste : []).filter(x => x && x.g && Number.isFinite(x.fro)); l.push({ g: post.g, fro: post.fro, t: post.t }); return l.slice(-200); }

// ===== MODUL: js/state/ovingsark.js =====
/** Øvingsark: n oppgåver frå eitt kapittel eller frå Mine feil. Frø blir lagra slik at fasiten stemmer. lagOppg(typeId) som i prøvene. */
export function lagOvingsark(kjelde, trinn, lagOppg, rng, n, feilTypar) {
  rng = rng || Math.random; n = n || 20;
  const pool = kjelde === "feil" ? (feilTypar || []).filter(id => __m.TYPE[id] && !__m.TYPE[id].samansett) : typePool(trinn, { kapittel: kjelde }).map(t => t.id);
  if (!pool.length) return null;
  const items = []; let i = 0, tomme = 0;
  while (items.length < n && tomme < n * 4) { const id = pool[i++ % pool.length]; const o = lagOppg(id); if (!o) { tomme++; continue; } items.push({ typeId: id, fro: o.fro, oppgave: o }); }
  return items.length ? { kjelde, items } : null;
}

// ===== MODUL: js/state/plan.js =====
// Datoar, nedteljing og plan (berre 10. trinn). Reine funksjonar. Haust/vår-fordelinga er eit forslag til lokal planlegging og kjem ikkje frå læreplanen.
export const DATO_NAMN = { haust: "Hausttentamen", var: "Vårtentamen", anna: "Tentamen", eksamen: "Eksamen" };
/** Relevante kapittel for ein dato: haust → haustkapitla, vår → vårkapitla, anna og eksamen → alle. */
export function relevanteKapittel(type) { return type === "haust" || type === "var" ? TENTAMEN_KAPITTEL[type].slice() : __lp.KAPITTEL.map(c => c.id); }
/** Næraste kommande dato (i dag tel som 0 dagar). null om ingen eller ikkje 10. trinn. */
export function nesteDato(profil, iDag) {
  if (!profil || profil.trinn !== 10) return null;
  const a = [].concat((profil.tentamen || []).map(t => ({ id: t.id, type: t.type, dato: t.dato })), profil.eksamen ? [{ id: "eksamen", type: "eksamen", dato: profil.eksamen }] : [])
    .map(x => Object.assign(x, { dagar: dagDiff(iDag, x.dato), namn: DATO_NAMN[x.type] || "Tentamen" })).filter(x => x.dagar >= 0).sort((x, y) => x.dagar - y.dagar || (x.type === "eksamen" ? 1 : -1));
  return a[0] || null;
}
/** Nedteljingslinje på Heim. Aldri frykt: berre fakta. */
export function nedteljingTekst(d) { if (!d) return null; return d.dagar === 0 ? d.namn + " er i dag" : d.namn + " om " + d.dagar + (d.dagar === 1 ? " dag" : " dagar"); }
/** Datovekting i oppgåvevalet: faktor for typar i relevante kapittel. Utan dato eller passert dato: 1. */
export function datoFaktor(dagar) {
  const F = PLAN.datoFaktor; if (dagar == null || !Number.isFinite(dagar) || dagar < 0) return 1;
  if (dagar >= F.langt) return 1; if (dagar >= F.mellom) return F.verdi.mellom; if (dagar >= F.naer) return F.verdi.naer; return F.verdi.sist;
}
/** Datofaktor per type for adaptivt val: berre typar i relevante kapittel får faktoren. */
export function datoFaktorKart(profil, iDag, vis) {
  const d = nesteDato(profil, iDag); if (!d || (vis && vis.nedteljing === false)) return null;
  const f = datoFaktor(d.dagar); if (f === 1) return null; const kap = new Set(relevanteKapittel(d.type)), ut = {};
  __m.OPPGAVETYPAR.forEach(t => { if (kap.has(t.kapittel)) ut[t.id] = f; }); return ut;
}
/** Kapasitet: snitt fullførte kort per aktiv dag dei siste PLAN.kapasitet.dagar, klamma. */
export function kapasitet(logg, iDag) {
  const K = PLAN.kapasitet, per = {}; (logg || []).forEach(e => { if (e.del || e.prove) return; const d = dstr(new Date(e.t)), k = dagDiff(d, iDag); if (k >= 0 && k < K.dagar) per[d] = (per[d] || 0) + 1; });
  const v = Object.values(per); if (!v.length) return K.min; return Math.max(K.min, Math.min(K.maks, Math.round(v.reduce((a, b) => a + b, 0) / v.length)));
}
/** Manglande evidens for ein type: PLAN.maalVekt − samla dokumentasjonsvekt (aldri negativ). Eigenvurdert hol tel PLAN.eigenvurdertFaktor gonger. */
export function manglandeEvidens(L, eigenvurdert) { const v = (L || []).slice(-KOMPETANSE.vindauge).reduce((a, e) => a + dokVekt(e) * svarVerdi(e), 0); return Math.max(0, PLAN.maalVekt - v) * (eigenvurdert ? PLAN.eigenvurdertFaktor : 1); }
/** lagPlan(iDag, dato, relevanteTypar, logg, kapasitet, eigen). Returnerer null for passert dato. */
export function lagPlan(iDag, dato, relevanteTypar, logg, kap, eigen) {
  const D = dagDiff(iDag, dato); if (!(D >= 0)) return null; eigen = eigen || {};
  const E = Math.max(1, D * PLAN.aktivDel), ix = indeks(logg), perKap = {};
  let M = 0, R = 0;
  relevanteTypar.forEach(id => {
    const L = ix[id] || [], m = manglandeEvidens(L, eigen[id] && eigen[id].aktiv), st = statusFor(L).status;
    const r = L.length && (st === STATUS.GOD_VEG || st === STATUS.GODT) && repeterSnart(L, iDag, ADAPTIV.repetisjonsintervallDagar) ? 1 : 0;
    M += m; R += r; const k = __lp.kapittelAv(id); (perKap[k] || (perKap[k] = { id: k, M: 0, R: 0, typar: [] })).M += m; perKap[k].R += r; if (m > 0 || r) perKap[k].typar.push(id);
  });
  M = Math.round(M); const perDag = Math.max(PLAN.kortPerDag.min, Math.min(PLAN.kortPerDag.maks, Math.ceil((M + R) / E)));
  const k = kap || PLAN.kapasitet.min, prioritert = perDag > PLAN.prioriterOver * k;
  const kapittel = Object.values(perKap).map(x => Object.assign(x, { M: Math.round(x.M), n: (__lp.KAP[x.id] || {}).n || x.id, status: hentStatus("kapittel", x.id, logg).status }));
  kapittel.sort((a, b) => prioritert ? b.M - a.M || (a.id < b.id ? -1 : 1) : (a.id < b.id ? -1 : 1));
  return { dagar: D, aktiveDagar: E, M, R, perDag, kapasitet: k, prioritert, kapittel,
    tekst: "Om lag " + perDag + " kort per dag gir mest framgang mot datoen.", merknad: prioritert ? "Mykje å ta før datoen. Vi har prioritert det viktigaste." : null };
}

// ===== MODUL: js/state/forebuing.js =====
/** Førebuingsstatus i ord (ikkje tal og ikkje karakterprediksjon). typar/kapittel: dei relevante for datoen. */
export function forebuing(logg, typar, kapittel, iDag) {
  const ix = indeks(logg), L0 = (logg || []).filter(e => !e.del), rel = new Set(typar), Lrel = L0.filter(e => rel.has(e.g));
  const dek = typar.length ? typar.filter(id => (ix[id] || []).length >= 3).length / typar.length : 0;
  const tryggN = kapittel.filter(c => { const s = hentStatus("kapittel", c, L0).status; return s === STATUS.GOD_VEG || s === STATUS.GODT; }).length, trygg = kapittel.length ? tryggN / kapittel.length : 0;
  const prova = typar.filter(id => (ix[id] || []).length), repN = prova.filter(id => repeterSnart(ix[id], iDag, ADAPTIV.repetisjonsintervallDagar)).length, rep = prova.length ? repN / prova.length : 0;
  const ftN = kapittel.filter(c => L0.filter(e => e.c === c && e.fmt !== "mc").length >= 4).length;
  const F = FOREBUING; let kat;
  if (Lrel.length < F.minSvar) kat = "For lite grunnlag enno";
  else if (dek >= F.godtPaaVeg.dekning && trygg >= F.godtPaaVeg.tryggleik && rep <= F.godtPaaVeg.repGjeld) kat = "Godt på veg";
  else if (dek >= F.komIGang.dekning && trygg >= F.komIGang.tryggleik) kat = "På veg";
  else kat = "Kom i gang";
  return { kategori: kat, grunnlag: { svar: Lrel.length, dekning: dek, tryggleik: trygg, repetisjonsgjeld: rep, fritekstKapittel: ftN, kapittel: kapittel.length, typar: typar.length },
    merknad: "Dette er ein intern indikator frå appen. Det er ikkje ei vurdering av karakter." };
}

// ===== MODUL: js/state/innsikt.js =====
const PRO = x => Math.round(100 * x) + " %";
/** Opptil tre innsikter frå reglar med terskel og grunnlag. ctx: { iDag, profil, vis, trinn }. Kvar: { id, tekst, grunnlag, tryggleik, handling, positiv }. */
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
  const nd = nesteDato(ctx.profil, iDag);
  if (nd && ctx.trinn === 10 && !(ctx.vis && ctx.vis.nedteljing === false)) { const kap = relevanteKapittel(nd.type), typar = typePool(10, {}).filter(t => kap.indexOf(t.kapittel) >= 0).map(t => t.id), fb = forebuing(L, typar, kap, iDag);
    if (fb.kategori !== "For lite grunnlag enno") ut.push({ id: "forebuing", tekst: nd.namn + ": førebuinga er «" + fb.kategori + "». " + Math.round(100 * fb.grunnlag.dekning) + " % av oppgåvetypane har minst tre svar.", grunnlag: "basert på " + fb.grunnlag.svar + " svar", tryggleik: "middels", handling: { tekst: "Opne planen", skjerm: "motprove" }, positiv: fb.kategori === "Godt på veg" }); }
  const tom = __lp.kapittelFor(ctx.trinn || 10).filter(c => !L.some(e => e.c === c.id));
  if (L.length >= 20 && tom.length) ut.push({ id: "dekning", tekst: tom.length + (tom.length === 1 ? " kapittel" : " kapittel") + " har ingen svar enno, til dømes " + tom[0].n + ".", grunnlag: "basert på " + L.length + " svar", tryggleik: "høg", handling: { tekst: "Prøv " + tom[0].n, kapittel: tom[0].id }, positiv: false });
  return ut.slice(0, 3);
}

// ===== MODUL: js/state/maaloppnaaing.js =====
/** Måloppnåing per kompetansemål. Skår berre ved nok grunnlag, vekta etter koplingsvekt (direkte 1,0, delvis 0,5) og evidens. Mål med vurderbar «nei» får aldri talskår. */
export function maaloppnaaing(logg, trinn) {
  const L0 = (logg || []).filter(e => !e.del), tilg = new Set(__lp.oppgavetyparFor(trinn)), ix = indeks(L0);
  const ein = m => {
    const k = __lp.KOPLING.find(x => x.id === m.id), base = { id: m.id, tekst: m.tekst, etterTrinn: m.etterTrinn, tema: k ? k.tema : "", vurderbar: k ? k.vurderbar : null };
    if (!k) return Object.assign(base, { status: STATUS.IKKJE_DEKT, skaar: null, spenn: null, typar: [], kapittel: [], n: 0 });
    if (k.vurderbar === "nei") return Object.assign(base, { status: STATUS.IKKJE_VURDERBART, skaar: null, spenn: null, grunngjeving: k.grunngjeving, typar: [], kapittel: [], n: 0 });
    const typar = k.oppgavetypar.filter(t => tilg.has(t.id)); if (!typar.length) return Object.assign(base, { status: STATUS.IKKJE_DEKT, skaar: null, spenn: null, typar: [], kapittel: [], n: 0 });
    const vekt = {}; typar.forEach(t => { vekt[t.id] = t.vekt; }); const L = L0.filter(e => vekt[e.g] != null), st = statusFor(L);
    let sw = 0, sv = 0; typar.forEach(t => { const Lt = ix[t.id] || [], s = skaar(Lt); if (s == null) return; const w = t.vekt * Math.min(Lt.length, KOMPETANSE.vindauge); sw += w; sv += w * s; });
    const nok = st.status !== STATUS.IKKJE && st.status !== STATUS.LITE, sk = nok && sw ? sv / sw : null, halv = sk == null ? null : Math.min(0.25, 0.5 / Math.sqrt(L.length));
    const dagar = new Set(L.map(e => dstr(new Date(e.t)))).size;
    return Object.assign(base, { status: st.status, skaar: sk, spenn: sk == null ? null : [Math.max(0, sk - halv), Math.min(1, sk + halv)], trend: trend(L), n: L.length, dagar, fleirval: L.filter(erFleirval).length, fritekst: L.filter(e => !erFleirval(e)).length,
      sist: L.length ? L[L.length - 1].t : null, typar: typar.map(t => ({ id: t.id, vekt: t.vekt, namn: __lp.namnAv(t.id) })), kapittel: Array.from(new Set(typar.map(t => __lp.kapittelAv(t.id)))),
      neste: L.length ? (st.status === STATUS.GODT ? "Repeter av og til." : "Øv vidare med fritekst på typane under.") : "Prøv nokre oppgåver for å sjå kor du står." });
  };
  const hovud = __lp.maalFor(trinn).map(ein), rep = trinn === 10 ? __lp.maalFor(7).map(ein) : [];
  const vurd = hovud.filter(m => m.vurderbar !== "nei" && m.status !== STATUS.IKKJE_DEKT);
  const samla = { vurderbare: vurd.length, minstUtvikling: vurd.filter(m => (RANG[m.status] || 0) >= 2).length, uprovd: vurd.filter(m => m.status === STATUS.IKKJE).length };
  const tema = {}; hovud.forEach(m => { const t = m.tema || "Utan kopling"; (tema[t] || (tema[t] = [])).push(m.id); });
  return { maal: hovud, repetisjon: rep, samla, tema, kjelde: { kode: __lp.LAEREPLAN_META.kode, hentaDato: __lp.LAEREPLAN_META.hentaDato, verifisert: __lp.LAEREPLAN_META.verifisert },
    avgrensing: "Dette viser kva du har dokumentert i denne appen. Det er ikkje ei offisiell vurdering, og mange kompetansemål handlar om meir enn det appen kan måle." };
}

// ===== MODUL: js/state/kunnskap.js =====
/** Kvantitativt og kvalitativt grunnlag for Min kunnskap og rapporten. Alt blir rekna mot trinnet. */
export function kunnskap(S, trinn, iDag, eigen, kladd) {
  const L = (S.log || []).filter(e => !e.del), ov = L.filter(e => !e.prove), typar = typePool(trinn, { samansett: true }), ix = indeks(L);
  const prova = typar.filter(t => (ix[t.id] || []).length), svarPerType = id => ix[id] || [];
  const r2 = ov.filter(e => e.r === 2).length, r1 = ov.filter(e => e.r === 1).length, mc = ov.filter(erFleirval), ft = ov.filter(e => !erFleirval(e));
  const s = skaar(ov);
  const kategori = { sit: [], oppover: [], ovMeir: [], repeter: [], eigen: [], uprovd: [] };
  typar.forEach(t => { const Lt = svarPerType(t.id), st = statusFor(Lt).status, post = { id: t.id, namn: t.namn, kapittel: t.kapittel, status: st };
    if (eigen && eigen[t.id] && eigen[t.id].aktiv) kategori.eigen.push(Object.assign(post, { anbefaling: "Start med eitt løyst døme og bruk hint. Prøv deretter tre oppgåver på rad utan hint." }));
    if (!Lt.length) { kategori.uprovd.push(post); return; }
    if (st === STATUS.GODT || (st === STATUS.GOD_VEG && Lt.slice(-5).filter(e => e.r >= 1).length >= 4)) { if (repeterSnart(Lt, iDag, ADAPTIV.repetisjonsintervallDagar)) kategori.repeter.push(post); else kategori.sit.push(post); }
    else if (paaVegOpp(Lt)) kategori.oppover.push(post);
    else if (Lt.length >= 3 && (st === STATUS.UTVIKLING || st === STATUS.LITE)) kategori.ovMeir.push(post);
  });
  const kap = __lp.kapittelFor(trinn).map(c => ({ id: c.id, n: c.n, status: hentStatus("kapittel", c.id, L).status, svar: L.filter(e => e.c === c.id).length }));
  const vekeUt = []; for (let w = 7; w >= 0; w--) { const v = ov.filter(e => { const d = dagDiff(dstr(new Date(e.t)), iDag); return d >= w * 7 && d < (w + 1) * 7; }); vekeUt.push({ veke: -w, svar: v.length, rett: v.filter(e => e.r === 2).length }); }
  return {
    mengd: { svar: ov.length, aktiveDagar: (S.days || []).length, prover: (S.tests || []).length },
    treff: { forste: ov.length ? r2 / ov.length : null, andre: ov.length ? r1 / ov.length : null, fleirval: mc.length ? mc.filter(e => e.r === 2).length / mc.length : null, fritekst: ft.length ? ft.filter(e => e.r === 2).length / ft.length : null, nFleirval: mc.length, nFritekst: ft.length },
    indeks: s, dekning: { prova: prova.length, typar: typar.length, del: typar.length ? prova.length / typar.length : 0 },
    usikker: ov.length < KOMPETANSE.status.godtDokSvar, kapittel: kap, kategori, utvikling: vekeUt,
    prover: (S.tests || []).slice(-10).map(x => ({ type: x.type, dato: x.date, ok: x.ok, n: x.n, lo: x.lo, hi: x.hi })), kladd: Object.keys(kladd || {}).filter(id => __m.TYPE[id]).map(id => __lp.namnAv(id))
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
/** Éin datakjelde for skjerm, tekst og PDF. namn: berre når eleven har valt det i eksportdialogen. */
export function rapportObjekt(S, profil, trinn, iDag, opts) {
  opts = opts || {}; const k = kunnskap(S, trinn, iDag, S.eigen, S.kladd), mo = maaloppnaaing(S.log, trinn), L = (S.log || []).filter(e => !e.del && !e.prove);
  const namn = opts.medNamn ? normaliserNamn(opts.namn || "").namn : "";
  const nd = trinn === 10 ? nesteDato(profil, iDag) : null;
  let plan = null, fb = null;
  if (nd) { const kap = relevanteKapittel(nd.type), typar = typePool(10, {}).filter(t => kap.indexOf(t.kapittel) >= 0).map(t => t.id); plan = lagPlan(iDag, nd.dato, typar, S.log, kapasitet(S.log, iDag), S.eigen); fb = forebuing(S.log, typar, kap, iDag); }
  const feil = mineFeil(S.log, S.feilSkjult), feilListe = Object.values(feil.grupper).flat();
  const fkTal = {}; L.filter(e => e.r === 0 && e.f && e.f !== "anna").forEach(e => { fkTal[e.f] = (fkTal[e.f] || 0) + 1; });
  return {
    forside: { tittel: "Matematikk som gir meining – Status i matematikk", trinn, namn, dato: iDag, versjon: JURIDISK.versjon, laereplan: mo.kjelde, grunnlag: { svar: k.mengd.svar, aktiveDagar: k.mengd.aktiveDagar, prover: k.mengd.prover } },
    samandrag: { tekst: samandragTekst(k, namn ? { namn } : null, { namn: !!namn }).tekst, nokkeltal: k },
    datoar: trinn === 10 ? { neste: nd, plan, forebuing: fb } : null,
    innsikt: innsikter(S.log, { iDag, profil: trinn === 10 ? profil : null, trinn, vis: { nedteljing: true } }),
    maal: mo, kapittel: k.kapittel, typar: k.kategori, mineFeil: feilListe.slice(0, 20),
    format: k.treff, typiskeFeil: Object.keys(fkTal).sort((a, b) => fkTal[b] - fkTal[a]).map(f => ({ kategori: f, tal: fkTal[f] })),
    utvikling: k.utvikling, prover: trinn === 10 ? k.prover : null, eigenvurdering: k.kategori.eigen.map(x => x.namn), kladd: k.kladd,
    nesteSteg: anbefalingar(S.log, S.eigen, trinn, iDag, 5).map(a => a.tittel + ": " + a.kvifor)
  };
}
