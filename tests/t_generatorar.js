import { gruppa, test, sann, lik, merknad } from "./rammeverk.js";
import { OPPGAVETYPAR, lagMedFro, fingeravtrykk, harGenerator } from "../js/tasks/register.js";
import { META } from "../js/content/oppgavemeta.js";
import { KAPITTEL } from "../js/content/kapittel.js";
import { rett } from "../js/core/retting.js";
import { diagnoser } from "../js/core/diagnose.js";
import { verdi, normaliser } from "../js/core/uttrykk.js";

/* Lagar svar som skal vere feil, ut frå fasit og rettetype. */
export function feilSvar(c, fasit) {
  const ut = [];
  const tal = x => { const v = verdi(normaliser(String(x).replace(/[a-zæøå=]+/gi, ""))); return v; };
  switch (c.t) {
    case "num": { const v = verdi(normaliser(c.v)); const d = Math.max(1, Math.abs(v) * 0.1) + 0.37; ut.push(String(v + d).replace(".", ","), String(-v - 1.11).replace(".", ","), String(v * 3 + 7)); break; }
    case "frac": { const [p, q] = c.v.split("/").map(Number); ut.push((p + 1) + "/" + q, (p + 2) + "/" + q); break; }
    case "expr": case "fakt": ut.push(String(fasit) + "+1", "2*(" + String(fasit) + ")"); break;
    case "ineq": { const m = /^([a-z])([<>])(.+)$/.exec(c.v); ut.push(m[1] + (m[2] === "<" ? ">" : "<") + m[3], m[1] + m[2] + (tal(m[3]) + 1)); break; }
    case "assign": { const k = Object.keys(c.v); ut.push(k.map((x, i) => x + "=" + (verdi(String(c.v[x])) + (i === 0 ? 1 : 0))).join(", ")); break; }
    case "list": ut.push(c.v.map((x, i) => String(verdi(String(x)) + (i === 0 ? 1 : 0)))); break;
    case "prim": ut.push("2·" + fasit, "3·" + fasit); break;
    case "std": ut.push(String(fasit).replace(/\^(-?\d+)$/, (m, e) => "^" + (+e + 1))); break;
    case "pow": ut.push(c.b + "^" + (c.e + 1)); break;
    case "any": ut.push(...feilSvar(c.a[0], c.a[0].v)); break;
    case "choice": for (let j = 0; j < c.oh.length; j++) if (j !== c.k) ut.push(j); break;
  }
  return ut;
}
const UGYLDIG = /undefined|NaN|Infinity|\[object|null(?![a-zæøå])/;
const strip = s => String(s || "").replace(/<[^>]+>/g, " ");

export function kjor(N) {
  N = N || 1000;
  const stat = [];
  gruppa("Register", () => {
    test("alle typar i metadata har generator", () => { const mangl = Object.keys(META).filter(id => !harGenerator(id)); lik(mangl.length, 0, mangl.join(",")); });
    test("alle kapittel har minst 4 oppgåvetypar", () => KAPITTEL.forEach(c => sann(c.g.length >= 4, c.id)));
    test("formatet er komplett", () => { const v = lagMedFro("1.1", 42); ["id", "sporsmal", "svar", "retting", "fasit", "metode"].forEach(k => sann(v[k] !== undefined && v[k] !== null, k)); });
    test("ein generator som kastar, gir null og stoppar ikkje appen", () => lik(lagMedFro("finst.ikkje", 1), null));
  });
  gruppa("Generatorar (" + N + " per type, " + OPPGAVETYPAR.length + " typar)", () => {
    OPPGAVETYPAR.forEach(t => {
      test(t.id + " – " + t.namn, () => {
        const u = new Set(); let feilTekst = null, avvist = null, godteke = null, typiskRett = null;
        for (let k = 1; k <= N; k++) {
          const fro = (k * 2654435761) >>> 0 || 1, v = lagMedFro(t.id, fro);
          if (!v) throw new Error("generatoren feila for frø " + fro);
          const txt = [v.sporsmal, v.uttrykk, v.svar, v.metode, v.kode, v.tabell, v.figur, v.hint].map(strip).join("|");
          if (!feilTekst && UGYLDIG.test(txt)) feilTekst = fro + ": " + txt.slice(0, 160);
          u.add(fingeravtrykk(v));
          if (!rett(v.retting, v.fasit).ok && !avvist) avvist = fro + ": fasit " + JSON.stringify(v.fasit) + " " + JSON.stringify(v.retting);
          if (k <= 300) {
            for (const w of feilSvar(v.retting, v.fasit)) if (rett(v.retting, w).ok && !godteke) godteke = fro + ": feil svar " + JSON.stringify(w) + " godteke for " + JSON.stringify(v.retting);
            for (const [wv, tekst] of v.typiskeFeil) if (!typiskRett && (v.retting.t === "num" || v.retting.t === "frac") && rett(v.retting, String(wv)).ok) typiskRett = fro + ": typisk feil " + wv + " er eigentleg rett (" + tekst + ")";
          }
          if (k <= 3) { const v2 = lagMedFro(t.id, fro); if (fingeravtrykk(v2) !== fingeravtrykk(v) || v2.fasit + "" !== v.fasit + "") throw new Error("same frø gav ulik oppgåve"); }
        }
        stat.push([t.id, u.size]);
        if (feilTekst) throw new Error("ugyldig verdi i tekst: " + feilTekst);
        if (avvist) throw new Error("rett svar avvist: " + avvist);
        if (godteke) throw new Error(godteke);
        if (typiskRett) throw new Error(typiskRett);
      });
    });
  });
  const lag = stat.filter(s => s[1] < Math.min(100, N / 10));
  merknad("Variasjon: " + stat.length + " typar, median " + stat.map(s => s[1]).sort((a, b) => a - b)[Math.floor(stat.length / 2)] + " unike oppgåver per " + N + ". Under " + Math.min(100, N / 10) + ": " + (lag.length ? lag.map(s => s[0] + " (" + s[1] + ")").join(", ") : "ingen"));
  return stat;
}
