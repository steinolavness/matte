import { gruppa, test, sann, lik } from "./rammeverk.js";
import { normaliser, tolk, rekn, verdi, reinTal } from "../js/core/uttrykk.js";
import { rett } from "../js/core/retting.js";

const N = v => ({ t: "num", v: String(v) });
// [retting, svar, forventa, forklaring]
export const KANTILFELLE = [
  [N(5), "5", true, "heiltal"], [N(5), " 5 ", true, "mellomrom"], [N(-13), "−13", true, "unicode-minus"], [N(-13), "-13", true, "vanleg minus"], [N(-13), "– 13", true, "tankestrek og mellomrom"],
  [N(-13), "13", false, "manglar minus"], [N(2.5), "2,5", true, "desimalkomma"], [N(2.5), "2.5", true, "desimalpunktum"], [N(2.5), "2,50", true, "ekstra null"], [N(2.5), "5/2", true, "brøk som tal"],
  [N(2.5), "2 1/2", true, "blanda tal"], [N(-2.5), "-2 1/2", true, "negativt blanda tal"], [N(0.75), ",75", false, "berre komma framme"], [N(0.75), "0,75", true, "null framme"], [N(0.75), ".75", true, "punktum framme"],
  [N(12), "12 kr", true, "eining kr"], [N(12), "kr 12", true, "eining framme"], [N(12), "12kr", true, "eining utan mellomrom"], [N(12), "12 cm²", true, "eining cm²"], [N(12), "12 m³", true, "eining m³"],
  [N(12), "12 km/t", true, "eining km/t"], [N(12), "12 min", true, "eining min"], [N(12), "12 %", true, "prosent"], [N(12), "12%", true, "prosent utan mellomrom"], [N(12), "12 prosentpoeng", true, "prosentpoeng"],
  [N(12), "12°", true, "gradeteikn"], [N(12), "12 grader", true, "grader"], [N(12), "12 L", true, "liter"], [N(12), "x = 12", true, "x = framme"], [N(12), "y=12", true, "y= framme"],
  [N(1000), "1 000", true, "mellomrom som tusenskilje"], [N(1000), "1000", true, "utan tusenskilje"], [N(12), "", false, "tomt svar"], [N(12), "tolv", false, "ord"], [N(12), "1 2", true, "mellomrom mellom siffer blir ignorert"],
  [{ t: "num", v: "0.15", nopct: true }, "15 %", false, "prosent når desimaltal blir kravd"], [{ t: "num", v: "0.15", nopct: true }, "0,15", true, "desimaltal"], [{ t: "num", v: "0.25", nofrac: true }, "1/4", false, "brøk når desimaltal blir kravd"],
  [{ t: "num", v: "16*pi", tol: 0.02 }, "16π", true, "π-teikn"], [{ t: "num", v: "16*pi", tol: 0.02 }, "16pi", true, "skrive pi"], [{ t: "num", v: "16*pi", tol: 0.02 }, "16 · π", true, "gongeprikk"], [{ t: "num", v: "16*pi", tol: 0.02 }, "50,27", true, "avrunda verdi"],
  [{ t: "num", v: "3.14159", tol: 0.02 }, "3,14", true, "toleranse"], [{ t: "num", v: "100", tol: 0.001 }, "100,2", false, "utanfor toleranse"],
  [{ t: "frac", v: "3/4", reduced: true }, "3/4", true, "brøk"], [{ t: "frac", v: "3/4", reduced: true }, "6/8", false, "ikkje forkorta"], [{ t: "frac", v: "3/4", reduced: true }, "0,75", false, "desimaltal når brøk blir kravd"], [{ t: "frac", v: "3/4" }, "0,75", true, "desimaltal godteke"],
  [{ t: "frac", v: "-3/4" }, "−3/4", true, "negativ brøk"], [{ t: "frac", v: "7/4", reduced: true }, "1 3/4", true, "blanda tal i brøk"], [{ t: "frac", v: "7/4", reduced: true }, "1 6/8", false, "blanda tal ikkje forkorta"], [{ t: "frac", v: "3/4" }, "4/3", false, "snudd brøk"],
  [{ t: "expr", v: "2x+6", noParen: true }, "2x+6", true, "uttrykk"], [{ t: "expr", v: "2x+6", noParen: true }, "6 + 2x", true, "byte rekkjefølgje"], [{ t: "expr", v: "2x+6", noParen: true }, "2·x + 6", true, "gongeprikk"], [{ t: "expr", v: "2x+6", noParen: true }, "2(x+3)", false, "parentes ikkje lov"],
  [{ t: "expr", v: "2x+6" }, "y = 2x + 6", true, "y = framme"], [{ t: "expr", v: "2x+6" }, "f(x)=2x+6", true, "f(x) = framme"], [{ t: "expr", v: "x^2+10x+25", noParen: true }, "x²+10x+25", true, "opphøgd-teikn ²"], [{ t: "expr", v: "x^2+10x+25", noParen: true }, "x^2+10x+25", true, "^2"],
  [{ t: "expr", v: "x^2+10x+25", noParen: true }, "x**2+10*x+25", true, "**"], [{ t: "expr", v: "x^2+10x+25", noParen: true }, "x²+25", false, "manglar midtledd"], [{ t: "expr", v: "(x-3)(x+3)", needParen: true }, "(x+3)(x−3)", true, "faktorar i anna rekkjefølgje"], [{ t: "expr", v: "(x-3)(x+3)", needParen: true }, "x²−9", false, "ikkje faktorisert"],
  [{ t: "expr", v: "3a", vars: "ab", forbid: "b|/" }, "3a", true, "anna variabel"], [{ t: "expr", v: "x+1" }, "z+1", false, "ukjend bokstav"], [{ t: "expr", v: "5x", maxVar: 1 }, "2x+3x", false, "ikkje samla"], [{ t: "expr", v: "x+1" }, "x+(1", false, "manglar parentes"],
  [{ t: "ineq", v: "x<6" }, "x<6", true, "ulikskap"], [{ t: "ineq", v: "x<6" }, "x < 6", true, "mellomrom"], [{ t: "ineq", v: "x<6" }, "6 > x", true, "snudd skrivemåte"], [{ t: "ineq", v: "x<6" }, "x>6", false, "feil teikn"], [{ t: "ineq", v: "x<6" }, "x<6,0", true, "desimal"],
  [{ t: "ineq", v: "x<-2" }, "x < −2", true, "negativt tal"], [{ t: "ineq", v: "x<6" }, "6", false, "berre tal"],
  [{ t: "assign", v: { x: "3", y: "4" } }, "x=3, y=4", true, "to verdiar"], [{ t: "assign", v: { x: "3", y: "4" } }, "y = 4 og x = 3", true, "anna rekkjefølgje"], [{ t: "assign", v: { x: "3", y: "4" } }, "(3, 4)", true, "koordinatpar"], [{ t: "assign", v: { x: "1.5", y: "2" } }, "(1,5; 2)", true, "koordinatpar med desimalkomma"],
  [{ t: "assign", v: { x: "3", y: "4" } }, "x=4, y=3", false, "bytt om"], [{ t: "assign", v: { x: "3", y: "4" } }, "x=3", false, "manglar y"], [{ t: "assign", v: { x: "-3", y: "4" } }, "x = −3, y = 4", true, "unicode-minus"],
  [{ t: "list", v: ["-3", "3"], labels: ["a", "b"] }, ["−3", "3"], true, "liste"], [{ t: "list", v: ["-3", "3"], labels: ["a", "b"] }, ["3", "−3"], false, "liste i feil rekkjefølgje"], [{ t: "list", v: ["-3", "3"], labels: ["a", "b"], unordered: true }, ["3", "−3"], true, "uordna liste"], [{ t: "list", v: ["1", "2"], labels: ["a", "b"] }, ["1", ""], false, "tomt felt"],
  [{ t: "prim", v: 60 }, "2·2·3·5", true, "primfaktorar"], [{ t: "prim", v: 60 }, "2²·3·5", true, "potens"], [{ t: "prim", v: 60 }, "2^2*3*5", true, "^ og *"], [{ t: "prim", v: 60 }, "4·3·5", false, "4 er ikkje primtal"], [{ t: "prim", v: 60 }, "2x2x3x5", true, "x som gongeteikn"],
  [{ t: "std", v: 35000 }, "3,5·10^4", true, "standardform"], [{ t: "std", v: 35000 }, "3,5 · 10⁴", true, "hevd eksponent"], [{ t: "std", v: 35000 }, "35·10^3", false, "talet framfor er ikkje mellom 1 og 10"], [{ t: "std", v: 35000 }, "35000", false, "ikkje standardform"], [{ t: "std", v: 0.0042 }, "4,2·10^-3", true, "negativ eksponent"], [{ t: "std", v: 0.0042 }, "4,2 x 10^(-3)", true, "x og parentes"],
  [{ t: "pow", b: "2", e: 7 }, "2^7", true, "potens"], [{ t: "pow", b: "2", e: 7 }, "2⁷", true, "hevd 7"], [{ t: "pow", b: "2", e: 7 }, "128", false, "verdi i staden for potens"], [{ t: "pow", b: "a", e: 5 }, "a^5", true, "bokstavgrunntal"],
  [{ t: "fakt", v: "4(2x+3)" }, "4(2x+3)", true, "faktorisert"], [{ t: "fakt", v: "4(2x+3)" }, "2(4x+6)", false, "ikkje heilt faktorisert"], [{ t: "fakt", v: "4(2x+3)" }, "8x+12", false, "ikkje faktorisert"], [{ t: "fakt", v: "x(x+3)" }, "x(x+3)", true, "x utanfor"],
  [{ t: "any", a: [N(6), { t: "frac", v: "6/8", exact: true }] }, "6", true, "anten tal"], [{ t: "any", a: [N(6), { t: "frac", v: "6/8", exact: true }] }, "6/8", true, "eller brøk"], [{ t: "any", a: [N(6), { t: "frac", v: "6/8", exact: true }] }, "3/4", false, "feil nemnar"],
  [{ t: "choice", oh: ["A", "B"], k: 1 }, 1, true, "fleirval rett"], [{ t: "choice", oh: ["A", "B"], k: 1 }, 0, false, "fleirval feil"]
];

export function kjor() {
  gruppa("Tolkar", () => {
    test("normaliserer teikn", () => { lik(normaliser("−3 · 4 ÷ 2"), "-3*4/2"); lik(normaliser("2,5"), "2.5"); lik(normaliser("x²"), "x^2"); lik(normaliser("2⁻³"), "2^(-3)"); lik(normaliser("1 1/2"), "(1+1/2)"); });
    test("reknar ut", () => { lik(verdi("2+3*4"), 14); lik(verdi("2^3^2"), 512); lik(verdi("-2^2"), -4); lik(verdi("(1+1/2)"), 1.5); sann(isNaN(verdi("2+"))); });
    test("implisitt gonging", () => { lik(rekn(tolk("2x(x+1)", ["x"]), { x: 3 }), 24); lik(rekn(tolk("2π", []), {}), 2 * Math.PI); });
    test("ukjend bokstav gir feil", () => { let f = false; try { tolk("2z", ["x"]); } catch (e) { f = e.bokstav === "z"; } sann(f); });
    test("fjernar einingar", () => { lik(reinTal("12 km/t").s, "12"); lik(reinTal("x = 5 kr").s, "5"); lik(reinTal("40 %").pct, true); });
  });
  gruppa("Retting – kantilfelle (" + KANTILFELLE.length + ")", () => {
    KANTILFELLE.forEach(([c, svar, forventa, kva]) => {
      test(kva + ": " + JSON.stringify(svar), () => { const r = rett(c, svar); lik(r.ok, forventa, JSON.stringify(c)); if (!r.ok) sann(typeof r.msg === "string", "melding skal vere tekst"); });
    });
  });
}
