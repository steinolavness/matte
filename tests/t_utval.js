import { gruppa, test, sann, lik } from "./rammeverk.js";
import { testUtval, dagensFem, vektaVal } from "../js/state/utval.js";
import { KAP, PROF, kalkAv, kapittelAv, nivaAv } from "../js/content/kapittel.js";
import { standard } from "../js/state/lagring.js";
import { lagRng } from "../js/core/rng.js";

export function kjor() {
  gruppa("Utval til testar og dagens fem", () => {
    const S = standard(), R = 400;
    for (const type of ["haust", "var", "eksamen"]) {
      test(type + ": rett tal på oppgåver, ingen dobbel type, kapitteldekning (" + R + " trekningar)", () => {
        for (let k = 0; k < R; k++) {
          const L = testUtval(S, type, lagRng(k + 1)), ids = L.map(x => x.g), ch = new Set(ids.map(kapittelAv));
          lik(L.length, type === "eksamen" ? 16 : 12);
          lik(new Set(ids).size, ids.length, "dobbel oppgåvetype");
          if (type === "haust") PROF.haust.ch.forEach(c => sann(ch.has(c), "manglar " + c));
          if (type === "var") { PROF["var"].ch.forEach(c => sann(ch.has(c), "manglar " + c)); lik(ids.filter(g => kapittelAv(g)[0] === "h").length, 3, "tre frå hausten"); }
          if (type === "eksamen") {
            lik(ch.size, 16, "alle 16 kapittel");
            lik(L.filter(x => x.part === 1).length, 8); lik(L.filter(x => x.part === 2).length, 8);
            sann(L.filter(x => x.part === 1).every(x => !kalkAv(x.g)), "kalkulatoroppgåve i del 1");
          }
        }
      });
    }
    test("mini-hausttentamen: ekstra oppgåver kjem frå svake kapittel", () => {
      const S2 = standard(); S2.log = Array.from({ length: 12 }, (_, i) => ({ t: i, g: "3.1", c: "h2", r: 0 })).concat(Array.from({ length: 12 }, (_, i) => ({ t: i, g: "1.1", c: "h1", r: 2 })));
      let h2 = 0; for (let k = 0; k < 200; k++) h2 += testUtval(S2, "haust", lagRng(k + 7)).filter(x => kapittelAv(x.g) === "h2").length;
      sann(h2 / 200 >= 1.9, "brøk skal få ekstra oppgåver (snitt " + (h2 / 200).toFixed(2) + ")");
    });
    test("dagens fem målretta: vektar svakt kapittel", () => {
      const S2 = standard(); S2.dagens = "malretta"; S2.log = Array.from({ length: 12 }, (_, i) => ({ t: Date.now() - 2e9 + i, g: "8.3", c: "h6", r: 0 }));
      const c = {}; for (let k = 0; k < 300; k++) dagensFem(S2, lagRng(k + 3)).forEach(g => { c[kapittelAv(g)] = (c[kapittelAv(g)] || 0) + 1; });
      const andel = c.h6 / 1500; sann(andel > 0.25, "likningar skal dominere (" + (andel * 100).toFixed(0) + " %)"); sann(andel < 0.6, "men ikkje fylle alt (" + (andel * 100).toFixed(0) + " %)");
    });
    test("dagens fem fritt: jamn spreiing", () => {
      const S2 = standard(); S2.dagens = "fritt"; const c = {};
      for (let k = 0; k < 400; k++) { const L = dagensFem(S2, lagRng(k + 11)); lik(L.length, 5); lik(new Set(L).size, 5); L.forEach(g => { c[kapittelAv(g)] = (c[kapittelAv(g)] || 0) + 1; }); }
      const v = Object.values(c); lik(v.length, 8); sann(Math.max(...v) / Math.min(...v) < 1.6, "jamn fordeling " + JSON.stringify(c));
    });
    test("målretta øving: låg kunnskap gir lettare oppgåver", () => {
      const S2 = standard(), ids = KAP.h5.g; let lett = 0, tung = 0;
      for (let k = 0; k < 400; k++) { const r = lagRng(k + 5); lett += nivaAv(vektaVal(S2, ids, null, r, 0.1)); tung += nivaAv(vektaVal(S2, ids, null, r, 0.95)); }
      sann(lett / 400 < tung / 400 - 0.4, "snittnivå " + (lett / 400).toFixed(2) + " vs " + (tung / 400).toFixed(2));
    });
    test("målretta øving: same type kjem ikkje to gonger på rad", () => { const S2 = standard(), ids = KAP.h1.g; for (let k = 0; k < 200; k++) sann(vektaVal(S2, ids, ids[0], lagRng(k + 1), 0.5) !== ids[0]); });
  });
}
