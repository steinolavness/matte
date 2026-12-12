import { gruppa, test, sann, lik } from "./rammeverk.js";
import { last, lagre, migrer, importer, eksport, NOKKEL, GRENSER, lastSett, lagreSett } from "../js/state/lagring.js";

function lager(init) { const m = Object.assign({}, init || {}); return { m, getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
/* Realistisk tilstand slik v5.1 (app v8) lagra han. */
export const V8_DATA = { profile: "var", dagens: "fritt", theme: "dark", fs: 1.1, log: [{ t: 1765000000000, g: "1.1", c: "h1", r: 2, s: "o" }, { t: 1765000100000, g: "p.geo.pyt", c: "v1", r: 0, s: "t" }, { t: 1765000200000, g: "11.5", c: "v5", r: 1, s: "d" }],
  days: ["2026-12-10", "2026-12-11"], tests: [{ type: "haust", date: "2026-12-11", ts: 1765400000000, ok: 9, n: 12, grade: 5, lo: 4, hi: 5, sec: 900, items: [] }] };
export function kjor() {
  gruppa("Lagring og migrering", () => {
    test("les v8-data utan tap", () => {
      const L = lager({ [NOKKEL]: JSON.stringify(V8_DATA) }), S = last(L);
      lik(S.profile, "var"); lik(S.dagens, "fritt"); lik(S.theme, "dark"); lik(S.fs, 1.1); lik(S.log.length, 3); lik(S.days.length, 2); lik(S.tests.length, 1); lik(S.tests[0].grade, 5); lik(S.schema, 9);
      lik(JSON.stringify(S.log), JSON.stringify(V8_DATA.log), "loggen er uendra");
    });
    test("lagring brukar same nøkkel og kan lesast att", () => { const L = lager({ [NOKKEL]: JSON.stringify(V8_DATA) }), S = last(L); lagre(L, S); const S2 = last(L); lik(JSON.stringify(S2), JSON.stringify(S)); });
    test("v8-format er bakoverkompatibelt (v5.1 kan lese det)", () => { const L = lager({ [NOKKEL]: JSON.stringify(V8_DATA) }), S = last(L); lagre(L, S); const raw = JSON.parse(L.m[NOKKEL]); ["profile", "dagens", "theme", "fs", "log", "days", "tests"].forEach(k => sann(k in raw, k)); });
    test("ugyldige loggpostar blir fjerna", () => { const S = migrer({ log: [{ t: 1, g: "1.1", c: "h1", r: 2 }, { t: "x" }, null, { t: 2, g: "1.2", r: 5 }] }); lik(S.log.length, 1); });
    test("loggpost utan kapittel får kapittel", () => { const S = migrer({ log: [{ t: 1, g: "p.geo.pyt", r: 2 }] }); lik(S.log[0].c, "v1"); });
    test("ugyldige innstillingar blir retta", () => { const S = migrer({ profile: "x", theme: "rosa", fs: 9 }); lik(S.profile, "haust"); lik(S.theme, "auto"); lik(S.fs, 1.3); });
    test("tom lagring gir standardverdiar", () => { const S = last(lager()); lik(S.log.length, 0); lik(S.profile, "haust"); });
    test("hentar streak frå gammal v1-lagring", () => { const S = last(lager({ "matte.oving.v1": JSON.stringify({ days: ["2026-01-01"] }) })); lik(S.days.length, 1); });
    test("øvre grense for logg", () => { const S = migrer({ log: Array.from({ length: GRENSER.logg + 50 }, (_, i) => ({ t: i, g: "1.1", c: "h1", r: 2 })) }); lik(S.log.length, GRENSER.logg); });
    test("fullt lager: kuttar logg og prøver igjen", () => { let n = 0; const L = { getItem: () => null, removeItem: () => {}, setItem: () => { n++; if (n === 1) throw new Error("QuotaExceeded"); } }; const S = migrer(V8_DATA); sann(lagre(L, S)); });
    test("sett med fingeravtrykk har grense", () => { const L = lager(), s = new Set(Array.from({ length: GRENSER.sett + 100 }, (_, i) => "h" + i)); lagreSett(L, s); lik(lastSett(L).size, GRENSER.sett); });
  });
  gruppa("Sikkerheitskopi", () => {
    test("importerer v8-kopi", () => { const r = importer(JSON.stringify({ app: "matte", v: 8, dato: "2026-12-11", data: V8_DATA })); sann(r.ok); lik(r.data.log.length, 3); lik(r.data.profile, "var"); });
    test("eksport v9 kan importerast att", () => { const S = migrer(V8_DATA), r = importer(eksport(S, "2027-01-01")); sann(r.ok); lik(JSON.stringify(r.data), JSON.stringify(S)); });
    test("avviser framande filer", () => { sann(!importer("{}").ok); sann(!importer("ikkje json").ok); sann(!importer(JSON.stringify({ app: "matte", v: 1, data: {} })).ok); });
  });
}
