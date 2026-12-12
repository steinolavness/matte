/* Analyse av framgang. Reine funksjonar – lett å teste. */
import { KAP, PROF, TESTS, KARAKTERGRENSER, namnAv } from "../content/kapittel.js";
import { idag, leggTilDagar, dagarMellom, dstr, no } from "./tid.js";

export function kapLogg(S, c) { return S.log.filter(e => e.c === c); }
export function rekkje(list) { let k = 0; for (let i = list.length - 1; i >= 0 && list[i].r === 2; i--) k++; return k; }
export function besteRekkje(list) { let b = 0, k = 0; list.forEach(e => { k = e.r === 2 ? k + 1 : 0; b = Math.max(b, k); }); return b; }
/** Kunnskapsnivå 0–1 frå dei siste svara. Nyaste tel mest (vekt 0,85 per steg bakover). */
export function score(list, nmax) {
  const L = list.slice(-(nmax || 12)); let sw = 0, sv = 0, w = 1;
  for (let i = L.length - 1; i >= 0; i--, w *= 0.85) { sw += w; sv += w * L[i].r / 2; }
  return L.length ? (sv + 0.5) / (sw + 1) : null;
}
export function niva(s) {
  if (s === null || s === undefined) return { k: "none", t: "Ikkje starta", c: "var(--mut)" };
  if (s >= 0.85) return { k: "sikker", t: "Sikker", c: "var(--ok)" };
  if (s >= 0.65) return { k: "god", t: "God på veg", c: "var(--pri)" };
  if (s >= 0.4) return { k: "arbeid", t: "Under arbeid", c: "var(--warn)" };
  return { k: "treng", t: "Treng øving", c: "var(--bad)" };
}
export function kapInfo(S, c) {
  const L = kapLogg(S, c), l5 = L.slice(-5), prev = L.slice(-10, -5);
  return { L, l5, ok5: l5.filter(e => e.r === 2).length, prev5: prev.length === 5 ? prev.filter(e => e.r === 2).length : null, streak: rekkje(L), best: besteRekkje(L), score: score(L), last: L.length ? L[L.length - 1].t : null };
}
export function typeInfo(S, g) { const L = S.log.filter(e => e.g === g); return { n: L.length, score: score(L, 6), ok: L.filter(e => e.r === 2).length, last: L.length ? L[L.length - 1] : null }; }
export function dagRekkje(S) {
  const set = {}; S.days.forEach(d => { set[d] = 1; });
  const t = idag(); let d = set[t] ? t : leggTilDagar(-1), cur = 0; while (set[d]) { cur++; d = leggTilDagar(-1, d); }
  let best = 0, run = 0, prev = null; S.days.slice().sort().forEach(x => { run = prev && dagarMellom(prev, x) === 1 ? run + 1 : (prev === x ? run : 1); best = Math.max(best, run); prev = x; });
  return { cur, best: Math.max(best, cur), today: !!set[t] };
}
export function profilKap(S) { return PROF[S.profile].ch.map(id => KAP[id]); }

export function karakter(frac) { let g = 1; for (let k = 2; k <= 6; k++) if (frac >= KARAKTERGRENSER[k] - 1e-9) g = k; return g; }
/** Sannsynleg karakterspenn: ±1 standardfeil rundt delen rette (med litt utjamning for små tal). */
export function karakterSpenn(ok, n) {
  const p = (ok + 1) / (n + 2), se = Math.sqrt(p * (1 - p) / n), f = ok / n, g = karakter(f);
  return { lo: Math.min(karakter(Math.max(0, f - se)), g), hi: Math.max(karakter(Math.min(1, f + se)), g) };
}

export function hoydepunkt(S) {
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
export function forslag(S, tilf) {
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
export function tittelTekst(S, ds, time) {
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
