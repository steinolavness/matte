import { gruppa, test, sann, lik } from "./rammeverk.js";
import { diagnoser } from "../js/core/diagnose.js";
const N = v => ({ t: "num", v: String(v) });
export function kjor() {
  gruppa("Diagnose", () => {
    test("forteiknsfeil", () => sann(/forteiknet/.test(diagnoser(N(-7), "7"))));
    test("komma flytta", () => sann(/kommaet/.test(diagnoser(N(0.35), "3,5"))));
    test("snudd brøk", () => sann(/snudd/.test(diagnoser({ t: "frac", v: "2/5" }, "5/2"))));
    test("prosent i staden for desimaltal", () => sann(/prosent/.test(diagnoser({ t: "num", v: "0.12", nopct: true }, "12"))));
    test("desimaltal i staden for prosent", () => sann(/desimaltal/.test(diagnoser(N(40), "0,4", null, null, true))));
    test("avrunda for tidleg", () => sann(/runda/.test(diagnoser(N(100), "101"))));
    test("typisk feil frå generator", () => lik(diagnoser(N(10), "14", [[14, "Melding A"]]), "Melding A"));
    test("rett svar gir ingen melding", () => lik(diagnoser(N(10), "10"), ""));
    test("ulikskap feil veg", () => sann(/ulikskapsteiknet/.test(diagnoser({ t: "ineq", v: "x<3" }, "x>3"))));
    test("bytta x og y", () => sann(/bytt/.test(diagnoser({ t: "assign", v: { x: "2", y: "5" } }, "x=5, y=2"))));
    test("eitt av to rett", () => sann(/x er rett/.test(diagnoser({ t: "assign", v: { x: "2", y: "5" } }, "x=2, y=7"))));
    test("feil forteikn på eitt ledd", () => sann(/forteikn/.test(diagnoser({ t: "expr", v: "x^2-6x+9" }, "x^2+6x+9"))));
    test("manglar midtledd", () => sann(/midtledd/.test(diagnoser({ t: "expr", v: "x^2+6x+9" }, "x^2+9"))));
    test("alle forteikn snudde", () => sann(/Alle forteikna/.test(diagnoser({ t: "expr", v: "2x-3" }, "-2x+3"))));
    test("parentes i algebra", () => sann(/tal-leddet/.test(diagnoser({ t: "expr", v: "3x+6" }, "3x+2", null, "alg"))));
    test("liste: peikar på feil felt", () => sann(/x = 1/.test(diagnoser({ t: "list", v: ["2", "3"], labels: ["x = 0", "x = 1"] }, ["2", "4"]))));
    test("kastar aldri", () => { [null, "", "abc", "((", "1/0"].forEach(a => diagnoser(N(1), a)); diagnoser({ t: "expr", v: "x" }, "(("); sann(true); });
  });
}
