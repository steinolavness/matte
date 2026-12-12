import { gruppa, test, sann, lik } from "./rammeverk.js";
import { kapInfo, rekkje, besteRekkje, score, dagRekkje, karakter, karakterSpenn, hoydepunkt, forslag, tittelTekst } from "../js/state/analyse.js";
import { setNo, leggTilDagar, idag } from "../js/state/tid.js";
import { standard } from "../js/state/lagring.js";

function logg(rs, c) { return rs.map((r, i) => ({ t: 1700000000000 + i * 1000, g: "1.1", c: c || "h1", r })); }
export function kjor() {
  gruppa("Analyse", () => {
    test("siste 5 og rette på rad", () => { const S = standard(); S.log = logg([0, 2, 2, 1, 2, 2, 2]); const I = kapInfo(S, "h1"); lik(I.l5.length, 5); lik(I.ok5, 4); lik(I.streak, 3); lik(I.best, 3); lik(I.prev5, null); });
    test("førre 5 blir rekna når det finst 10 svar", () => { const S = standard(); S.log = logg([0, 0, 0, 2, 2, 2, 2, 2, 2, 2]); const I = kapInfo(S, "h1"); lik(I.prev5, 2); lik(I.ok5, 5); });
    test("rekkje blir broten av rett på andre forsøk", () => lik(rekkje(logg([2, 2, 1])), 0));
    test("beste rekkje", () => lik(besteRekkje(logg([2, 2, 2, 0, 2])), 3));
    test("kunnskapsnivå", () => { lik(score([]), null); sann(score(logg([2, 2, 2, 2, 2, 2])) > 0.8); sann(score(logg([0, 0, 0, 0])) < 0.2); sann(score(logg([0, 0, 2, 2])) > score(logg([2, 2, 0, 0])), "nyaste tel mest"); });
    test("dagleg rekkje", () => {
      setNo(() => new Date("2027-03-10T12:00:00"));
      const S = standard(); S.days = [leggTilDagar(-3), leggTilDagar(-2), leggTilDagar(-1)]; let d = dagRekkje(S); lik(d.cur, 3); lik(d.today, false);
      S.days.push(idag()); d = dagRekkje(S); lik(d.cur, 4); lik(d.today, true);
      S.days = [leggTilDagar(-5), leggTilDagar(-4), leggTilDagar(-3), leggTilDagar(-1)]; d = dagRekkje(S); lik(d.cur, 1); lik(d.best, 3);
      S.days = [leggTilDagar(-2)]; d = dagRekkje(S); lik(d.cur, 0, "rekkja er broten når i går manglar");
      setNo(null);
    });
    test("karaktergrenser", () => { lik(karakter(0), 1); lik(karakter(0.2), 2); lik(karakter(0.35), 3); lik(karakter(0.55), 4); lik(karakter(0.75), 5); lik(karakter(0.9), 6); lik(karakter(7 / 12), 4); lik(karakter(1), 6); });
    test("karakterspenn", () => {
      const s = karakterSpenn(8, 12); lik(s.lo, 3); lik(s.hi, 5);
      const s2 = karakterSpenn(16, 16); lik(s2.lo, 6); lik(s2.hi, 6);
      for (let n of [12, 16]) for (let k = 0; k <= n; k++) { const sp = karakterSpenn(k, n), g = karakter(k / n); sann(sp.lo <= g && g <= sp.hi, "karakteren ligg i spennet " + k + "/" + n); sann(sp.hi - sp.lo <= 2, "spennet er høgst tre karakterar"); }
    });
    test("høgdepunkt og forslag kastar ikkje på tom tilstand", () => { const S = standard(); lik(hoydepunkt(S).length, 0); lik(forslag(S, () => 0.5).length, 3); });
    test("framsidetittel: alle variantar nemner 10.-klassing og matematikk", () => {
      const S = standard(), varianter = new Set();
      const tilstandar = [[[], "haust", { today: false, cur: 0 }], [[{ t: 1, g: "1.1", c: "h1", r: 2 }], "haust", { today: false, cur: 0 }], [[{ t: 1, g: "1.1", c: "h1", r: 2 }], "eksamen", { today: false, cur: 1 }], [[{ t: 1, g: "1.1", c: "h1", r: 2 }], "haust", { today: true, cur: 1 }], [[{ t: 1, g: "1.1", c: "h1", r: 2 }], "haust", { today: true, cur: 5 }], [[{ t: 1, g: "1.1", c: "h1", r: 2 }], "var", { today: false, cur: 4 }]];
      tilstandar.forEach(([log, prof, ds]) => { for (let h = 0; h < 24; h++) { S.log = log; S.profile = prof; const t = tittelTekst(S, ds, h), all = t.join(" "); sann(/10\.[-\u2011]klassing/.test(all), all); sann(/matematikk/.test(all), all); varianter.add(t[0]); } });
      sann(varianter.size >= 8, "minst 8 ulike titlar (" + varianter.size + ")");
    });
    test("framsidetittel: rett prioritet", () => {
      const S = standard(); S.log = [{ t: 1, g: "1.1", c: "h1", r: 2 }];
      sann(/Bra jobba/.test(tittelTekst(S, { today: true, cur: 9 }, 8)[0])); sann(/7 dagar på rad/.test(tittelTekst(S, { today: false, cur: 7 }, 8)[0]));
      sann(/God morgon/.test(tittelTekst(S, { today: false, cur: 0 }, 7)[0])); sann(/God kveld/.test(tittelTekst(S, { today: false, cur: 0 }, 20)[0])); sann(/Seint oppe/.test(tittelTekst(S, { today: false, cur: 0 }, 2)[0]));
      S.log = []; sann(/Velkomen/.test(tittelTekst(S, { today: false, cur: 0 }, 12)[0]));
    });
    test("forslag prioriterer svakt kapittel", () => { const S = standard(); S.log = logg([2, 2, 2, 2, 2, 2], "h1").concat(logg([0, 0, 0, 0, 0, 0], "h2")); const f = forslag(S, () => 0.5); lik(f[0].ch.id, "h2"); });
  });
}
