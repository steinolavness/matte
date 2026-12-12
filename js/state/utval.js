/* Val av oppgåver til øving, dagens fem og testar. Tar ein rng som parameter. */
import { KAP, PROF, nivaAv, kalkAv } from "../content/kapittel.js";
import { kapInfo, typeInfo, profilKap } from "./analyse.js";
import { blandMed } from "../core/rng.js";
import { no } from "./tid.js";

/** Ønskt nivå ut frå kunnskap: svak → nivå 1, sterk → nivå 3. */
export function maalNiva(sc) { return sc === null || sc === undefined ? 1.6 : 1 + 2 * sc; }

/** Vektar oppgåvetypane i eit kapittel etter feilrate og vanskenivå. */
export function vektaVal(S, ids, unnga, rng, kapScore) {
  const mn = maalNiva(kapScore);
  const w = ids.map(g => {
    const si = typeInfo(S, g); let s = si.n ? 0.4 + 2 * (1 - si.score) : 1.1;
    s *= Math.exp(-0.8 * Math.abs(nivaAv(g) - mn));
    if (g === unnga && ids.length > 1) s = 0;
    return { g, s: s * (0.6 + rng()) };
  }).sort((a, b) => b.s - a.s);
  return w[0].g;
}

export function dagensFem(S, rng) {
  const chs = profilKap(S), out = [];
  if (S.dagens === "fritt") {
    const order = blandMed(rng, chs);
    for (let i = 0; out.length < 5 && i < 60; i++) { const ch = order[i % order.length], g = ch.g[Math.floor(rng() * ch.g.length)]; if (out.indexOf(g) < 0) out.push(g); }
    return out;
  }
  const nu = no().getTime(), cand = [];
  chs.forEach(ch => {
    const I = kapInfo(S, ch.id), cs = I.score === null ? 0.55 : I.score, mn = maalNiva(I.score);
    ch.g.forEach(g => {
      const si = typeInfo(S, g); let s = si.n ? 2.2 * (1 - si.score) : 0.8;
      s += 1.6 * (1 - cs);
      if (si.last && si.last.r < 2 && nu - si.last.t < 7 * 864e5) s += 1.2;
      if (si.last && si.last.r === 2 && nu - si.last.t < 864e5) s -= 1;
      s -= 0.5 * Math.abs(nivaAv(g) - mn);
      cand.push({ g, c: ch.id, s: s + rng() * 1.3 });
    });
  });
  cand.sort((a, b) => b.s - a.s);
  const per = {};
  for (let lim = 2; lim <= 5 && out.length < 5; lim++) cand.forEach(x => { if (out.length < 5 && out.indexOf(x.g) < 0 && (per[x.c] || 0) < lim) { out.push(x.g); per[x.c] = (per[x.c] || 0) + 1; } });
  return blandMed(rng, out);
}

export function testUtval(S, type, rng) {
  const used = {};
  function ein(ch, utanKalk, helstKalk) {
    let ids = ch.g.filter(g => (utanKalk ? !kalkAv(g) : true) && !used[g]);
    if (!ids.length) ids = ch.g.filter(g => !used[g]); if (!ids.length) ids = ch.g;
    if (helstKalk) { const k = ids.filter(kalkAv); if (k.length && rng() < 0.7) ids = k; }
    const g = ids[Math.floor(rng() * ids.length)]; used[g] = 1; return g;
  }
  function svakast(chs, k) { return chs.map(c => { const I = kapInfo(S, c.id); return { c, s: (I.score === null ? 0.55 : I.score) + rng() * 0.15 }; }).sort((a, b) => a.s - b.s).slice(0, k).map(x => x.c); }
  const hs = PROF.haust.ch.map(i => KAP[i]), vs = PROF["var"].ch.map(i => KAP[i]);
  const items = chs => blandMed(rng, chs).map(c => ({ g: ein(c), part: 0 }));
  if (type === "haust") return items(hs.concat(svakast(hs, 4)));
  if (type === "var") return items(vs.concat(svakast(vs, 1), blandMed(rng, hs).slice(0, 3)));
  const all = hs.concat(vs), medK = blandMed(rng, all.filter(c => c.g.some(kalkAv))), rest = blandMed(rng, all.filter(c => !c.g.some(kalkAv)));
  let d2 = medK.slice(0, 8); const pool = medK.slice(8).concat(rest); d2 = d2.concat(pool.slice(0, 8 - d2.length));
  const d1 = all.filter(c => d2.indexOf(c) < 0);
  return blandMed(rng, d1).map(c => ({ g: ein(c, true), part: 1 })).concat(blandMed(rng, d2).map(c => ({ g: ein(c, false, true), part: 2 })));
}
