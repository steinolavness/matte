// SPDX-License-Identifier: MIT
import * as __hjelp from "./kjerne.js";
// Innhald: haust
// ===== MODUL: js/tasks/haust.js =====
const __haust = (() => {
/* Oppgåvetypar frå haustkapitla (ID-ane «1.1» … «16.5» er dei same som før, slik at
 * lagra framgang framleis høyrer til rett oppgåvetype). Versjon 6: større variasjon. */
const {
  R, pick, shuffle, tilf, gcd, lcm, rnd, n, ty, nk, nr, r1, r2, V, X, Y, fr, sup, sq, red, frv, fty, num, approx, frac, mk, choice,
  term, lin, tyLin, poly, tyPoly, dec, sg, par, nz, tbl, xs, NAMN, kr
} = __hjelp;

const G = {};

/* ---------------------------------------------------------------- 1 Negative tal og rekkjefølgje */
G["1.1"] = () => { const a = R(3, 30), b = R(2, 40); return mk("Rekn ut.", "−" + a + " + " + b, n(b - a), num(b - a), ty(b - a), "Start på −" + a + " på tallinja og gå " + b + " steg mot høgre.", { w: [[-(a + b), "Du har lagt saman tala og behalde minus. Start på −" + a + " og gå " + b + " steg mot høgre."]] }); };
G["1.2"] = () => { const a = R(2, 25), b = R(2, 25); return mk("Rekn ut.", "−" + a + " − " + b, n(-a - b), num(-a - b), ty(-a - b), "Start på −" + a + " og gå " + b + " steg mot venstre.", { w: [[b - a, "Både −" + a + " og «− " + b + "» flyttar deg mot venstre på tallinja."]] }); };
G["1.3"] = () => { const a = R(-12, 20), b = R(2, 20); return mk("Rekn ut.", n(a) + " − (−" + b + ")", n(a + b), num(a + b), ty(a + b), "Å trekkje frå −" + b + " er det same som å leggje til " + b + ".", { w: [[a - b, "To minusteikn etter kvarandre gir pluss: å trekkje frå eit negativt tal er det same som å leggje til."]] }); };
G["1.4"] = () => {
  const k = R(2, 3), set = new Set(); while (set.size < k) set.add(R(1, 25) * (tilf() < 0.25 ? 1 : -1));
  const vals = Array.from(set), big = tilf() < 0.6, best = big ? Math.max(...vals) : Math.min(...vals);
  const ch = choice(vals.map(n), vals.indexOf(best));
  return mk("Kva tal er " + (big ? "størst" : "minst") + "?", vals.map(n).join("   "), ch.a, ch.c, ch.ty, (big ? "Det største talet" : "Det minste talet") + " ligg lengst til " + (big ? "høgre" : "venstre") + " på tallinja. −10 er mindre enn −2.");
};
G["1.5"] = () => { const a = R(8, 50), b = R(2, 9), c = R(2, 9), r = a - b * c; return mk("Bruk reknerekkjefølgja.", a + " − " + b + " · " + c, n(r), num(r), ty(r), "Rekn " + b + " · " + c + " = " + b * c + " først, deretter " + a + " − " + b * c + ".", { w: [[(a - b) * c, "Du har rekna minus før gonging. Gonging kjem først."]] }); };
G["1.6"] = () => { const a = R(8, 30), b = R(2, 9), c = R(2, 8), r = (a - b) * c; return mk("Bruk reknerekkjefølgja.", "(" + a + " − " + b + ") · " + c, n(r), num(r), ty(r), "Rekn parentesen først: " + a + " − " + b + " = " + (a - b) + ", og gong med " + c + ".", { w: [[a - b * c, "Parentesen skal reknast først."]] }); };
G["1.7"] = () => { const a = R(2, 20), b = R(3, 30), opp = tilf() < 0.7, r = opp ? b - a : -a - b, stad = pick(["Kautokeino", "Røros", "Finse", "Tromsø", "Jondal", "Hamar"]);
  return mk("I " + stad + " var temperaturen −" + a + " °C. Han " + (opp ? "steig" : "fall") + " med " + b + " gradar. Kva er temperaturen no?", "−" + a + (opp ? " + " : " − ") + b, n(r) + " °C", num(r), ty(r), opp ? "Temperaturen aukar: gå " + b + " steg mot høgre frå −" + a + "." : "Temperaturen søkk: gå " + b + " steg mot venstre frå −" + a + ".", { w: [[opp ? -(a + b) : b - a, opp ? "Temperaturen stig, så du skal gå mot høgre frå −" + a + "." : "Temperaturen søkk, så du skal gå mot venstre."]] }); };

/* ---------------------------------------------------------------- 2 Desimaltal */
G["2.1"] = () => {
  const h = R(0, 9), d = R(2, 9), e = R(10 * (d - 1) + 1, 10 * d - 1);
  const A = h + d / 10, B = h + e / 100, big = tilf() < 0.6, opts = [n(A), n(B)], ri = big ? 0 : 1;
  const ch = choice(opts, ri);
  return mk("Kva tal er " + (big ? "størst" : "minst") + "?", n(A) + "   eller   " + n(B), ch.a, ch.c, ch.ty, "Skriv " + n(A) + " som " + nr(A, 2) + " og samanlikn hundredelane: " + nr(A, 2) + " og " + nr(B, 2) + ".");
};
G["2.2"] = () => { let x; do { x = R(101, 2999); } while (x % 10 === 0); const y = R(1, 9) * 10 + (tilf() < 0.3 ? 100 * R(1, 5) : 0);
  return mk("Legg saman.", dec(x) + " + " + dec(y), dec(x + y), num((x + y) / 100), ty((x + y) / 100), "Skriv " + dec(y) + " som " + nr(y / 100, 2) + " og still komma under komma.", { w: [[x / 100 + y / 1000, "Du har stilt sifra feil under kvarandre. Skriv " + dec(y) + " som " + nr(y / 100, 2) + "."]] }); };
G["2.3"] = () => { const N = R(3, 20); let y; do { y = R(101, N * 100 - 1); } while (y % 10 === 0);
  return mk("Trekk frå.", N + " − " + dec(y), dec(N * 100 - y), num(N - y / 100), ty(N - y / 100), "Skriv " + N + " som " + N + ",00 og trekk frå " + dec(y) + "."); };
G["2.4"] = () => {
  const t = R(1, 3);
  if (t === 1) { const a = R(2, 9), b = R(2, 9); return mk("Gong saman.", "0," + a + " · 0," + b, dec(a * b), num(a * b / 100), ty(a * b / 100), "Tidelar gonger tidelar gir hundredelar: " + a + " · " + b + " = " + a * b + " hundredelar.", { w: [[a * b / 10, "Tidelar gonger tidelar blir hundredelar: to siffer etter komma."]] }); }
  if (t === 2) { const a = R(11, 49), b = R(2, 9), v = a * b / 100; return mk("Gong saman.", n(a / 10) + " · 0," + b, n(v), num(v), ty(v), "Rekn " + a + " · " + b + " = " + a * b + ". Til saman to siffer etter komma: " + n(v) + "."); }
  const a = R(2, 12), b = R(12, 95) / 10; return mk("Gong saman.", a + " · " + n(b), n(a * b), num(a * b), ty(a * b), "Rekn " + a + " · " + Math.round(b * 10) + " = " + Math.round(a * b * 10) + " og set inn eitt siffer etter komma.");
};
G["2.5"] = () => { const c = R(2, 9), r = R(2, 25), stor = tilf() < 0.4, dv = stor ? c / 100 : c / 10, top = r * dv;
  return mk("Del.", n(top) + " : " + n(dv), n(r), num(r), ty(r), "Gong begge tala med " + (stor ? 100 : 10) + " slik at du deler på eit heilt tal: " + n(top * (stor ? 100 : 10)) + " : " + c + " = " + r + ".", { w: [[top / c, "Du har delt på " + c + " i staden for " + n(dv) + ". Gong begge tala med " + (stor ? 100 : 10) + " først."]] }); };
G["2.6"] = () => { const d = R(1, 2); let h; do { h = R(1001, 99999); } while (h % 10 === 0); const v = h / 1000, f = Math.pow(10, d), r = Math.floor(v * f + 0.5 + 1e-9) / f;
  return mk("Rund av til " + (d === 1 ? "éin desimal" : "to desimalar") + ".", n(v), nr(r, d), num(r), ty(r), "Sjå på sifferet etter den " + (d === 1 ? "første" : "andre") + " desimalen. Er det 5 eller meir, rundar du opp."); };
G["2.7"] = () => { const V0 = pick([["brus", 12, 35], ["notatbøker", 15, 60], ["billettar", 40, 150], ["kinobillettar", 99, 160], ["sokkepar", 19, 89], ["pizzaer", 89, 189]]), p = R(V0[1], V0[2]), ore = pick([90, 50, 95, 49]), k = R(2, 8), vare = V0[0], r = k * (p * 100 + ore) / 100;
  return mk("Du kjøper " + k + " " + vare + " til " + p + "," + ore + " kr stykket. Kva kostar det til saman?", k + " · " + p + "," + ore, kr(r) + " kr", num(r), ty(r), "Gong " + p + "," + ore + " med " + k + ". Overslag: " + k + " · " + (p + 1) + " = " + k * (p + 1) + "."); };

/* ---------------------------------------------------------------- 3 Brøk */
G["3.1"] = () => { const q = R(3, 15); let p; do { p = R(1, q - 1); } while (gcd(p, q) !== 1); const k = R(2, 9);
  return mk("Forkort brøken så langt det går.", fr(k * p, k * q), fr(p, q), frac(p, q, true), p + "/" + q, "Del teljar og nemnar på " + k + "."); };
G["3.2"] = () => { const b = R(2, 12), a = R(1, b - 1), k = R(2, 9);
  return mk("Kva skal stå i staden for spørsmålsteiknet?", fr(a, b) + " = " + fr("?", b * k), fr(a * k, b * k), { t: "any", a: [num(a * k), { t: "frac", v: a * k + "/" + b * k, exact: true }] }, String(a * k), "Nemnaren blir gonga med " + k + ". Gjer det same med teljaren: " + a + " · " + k + " = " + a * k + "."); };
G["3.3"] = () => { let a, b, c, d; do { b = R(2, 12); a = R(1, b - 1); d = R(2, 12); c = R(1, d - 1); } while (a * d === b * c || b === d);
  const big = tilf() < 0.6, aStorre = a / b > c / d, ch = choice([fr(a, b), fr(c, d)], (big === aStorre) ? 0 : 1), L = lcm(b, d);
  return mk("Kva brøk er " + (big ? "størst" : "minst") + "?", fr(a, b) + "   eller   " + fr(c, d), ch.a, ch.c, ch.ty, "Bruk felles nemnar " + L + ": " + fr(a * L / b, L) + " og " + fr(c * L / d, L) + "."); };
G["3.4"] = () => { let h; do { h = R(2, 98); } while (gcd(h, 100) === 1); const tus = tilf() < 0.3, H = tus ? h * 10 + pick([0, 5]) : h, base = tus ? 1000 : 100; const r = red(H, base);
  return mk("Skriv som brøk i enklaste form.", n(H / base), fr(r[0], r[1]), frac(H, base, true), r[0] + "/" + r[1], n(H / base) + " = " + fr(H, base) + ". Forkort med " + gcd(H, base) + "."); };
G["3.5"] = () => { const t = R(1, 3), d = t === 1 ? 10 : t === 2 ? 100 : 1000; let k; do { k = R(1, d - 1); } while (k % 10 === 0 && d > 10);
  return mk("Skriv som desimaltal.", fr(k, d), n(k / d), num(k / d, { nofrac: true }), ty(k / d), ["Tidelar: eitt siffer etter komma.", "Hundredelar: to siffer etter komma.", "Tusendelar: tre siffer etter komma."][t - 1]); };
G["3.6"] = () => { const b = R(3, 12), a = R(1, b - 1), N = b * R(2, 25), r = a * N / b;
  return mk("Finn brøkdelen av talet.", fr(a, b) + " av " + N, n(r), num(r), ty(r), "Del " + N + " i " + b + " like delar (" + N / b + ") og ta " + a + " av dei.", { w: [[N / b, "Det er éin " + b + "-del. Du skal ha " + a + " av dei."]] }); };
G["3.8"] = () => {
  const E = pick([["liter", "dL", 10], ["liter", "cL", 100], ["time", "minutt", 60], ["kilometer", "meter", 1000], ["kilogram", "gram", 1000], ["meter", "centimeter", 100]]);
  let a, b; do { b = pick([2, 3, 4, 5, 6, 8, 10, 12, 20, 25]); a = R(1, b - 1); } while (gcd(a, b) !== 1 || (E[2] * a) % b !== 0);
  const r = E[2] * a / b;
  return mk("Gjer om " + fr(a, b) + " " + E[0] + " til " + E[1] + ".", fr(a, b) + " " + E[0], n(r) + " " + E[1], num(r), ty(r), "Éin " + E[0] + " er " + E[2] + " " + E[1] + ". " + fr(a, b) + " av " + E[2] + " er " + n(r) + ".");
};

/* ---------------------------------------------------------------- 4 Brøkrekning */
G["4.1"] = () => { const d = R(3, 15), a = R(1, d - 1), b = R(1, d), minus = tilf() < 0.35 && a > 1;
  if (minus) { const bb = R(1, a - 1); return mk("Rekn ut.", fr(a, d) + " − " + fr(bb, d), frv(a - bb, d), frac(a - bb, d), fty(a - bb, d), "Nemnarane er like, så trekk frå teljarane: " + fr(a - bb, d) + "."); }
  return mk("Rekn ut.", fr(a, d) + " + " + fr(b, d), frv(a + b, d), frac(a + b, d), fty(a + b, d), "Nemnarane er like, så legg saman teljarane: " + fr(a + b, d) + ".", { w: [[(a + b) / (2 * d), "Nemnaren skal ikkje leggjast saman. Delane er like store, så berre teljarane blir lagde saman."]] }); };
G["4.2"] = () => { const a = R(2, 8), k = R(2, 4), b = a * k, c = R(1, a - 1), d = R(1, b - 1), p = c * k + d;
  return mk("Legg saman med felles nemnar.", fr(c, a) + " + " + fr(d, b), frv(p, b), frac(p, b), fty(p, b), "Skriv " + fr(c, a) + " som " + fr(c * k, b) + " og legg saman: " + fr(p, b) + ".", { w: [[(c + d) / (a + b), "Du har lagt saman teljarane og nemnarane kvar for seg. Delane må vere like store først."]] }); };
G["4.3"] = () => { const b = R(2, 7), k = R(2, 4), d = b * k; let a, c; do { a = R(1, d - 1); c = R(1, b - 1); } while (a * b <= c * d);
  const p = a - c * k; return mk("Trekk frå.", fr(a, d) + " − " + fr(c, b), frv(p, d), frac(p, d), fty(p, d), "Skriv " + fr(c, b) + " som " + fr(c * k, d) + " og trekk frå: " + fr(p, d) + "."); };
G["4.4"] = () => { const b = R(2, 9), a = R(1, b + 2), d = R(2, 9), c = R(1, d + 2);
  return mk("Gong brøkane. Forkort om du kan.", fr(a, b) + " · " + fr(c, d), frv(a * c, b * d), frac(a * c, b * d), fty(a * c, b * d), "Teljar · teljar og nemnar · nemnar: " + fr(a * c, b * d) + ".", { w: [[(a * d + b * c) / (b * d), "Du har lagt saman. Ved gonging gongar du teljarane og nemnarane."]] }); };
G["4.5"] = () => { const b = R(2, 9), a = R(1, b + 2), d = R(2, 9), c = R(1, d + 2);
  return mk("Del brøkane. Forkort om du kan.", fr(a, b) + " : " + fr(c, d), frv(a * d, b * c), frac(a * d, b * c), fty(a * d, b * c), "Snu den andre brøken og gong: " + fr(a, b) + " · " + fr(d, c) + " = " + fr(a * d, b * c) + ".", { w: [[a * c / (b * d), "Du har gonga i staden for å dele. Snu den andre brøken og gong."]] }); };
G["4.7"] = () => { const ting = pick(["pizza", "kake", "sjokoladeplate", "tur", "bok"]), verb = { pizza: "et", kake: "et", sjokoladeplate: "et", tur: "går", bok: "les" }[ting];
  let a, b, c, d; do { b = R(2, 10); d = R(2, 10); a = R(1, Math.min(3, b - 1)); c = R(1, Math.min(3, d - 1)); } while (b === d || a / b + c / d >= 1);
  const L = lcm(b, d), p = L - a * L / b - c * L / d, nm = shuffle(NAMN.slice()).slice(0, 2);
  return mk(nm[0] + " " + verb + " " + fr(a, b) + " av " + (ting === "tur" ? "turen" : ting === "bok" ? "boka" : ting + "a") + ", og " + nm[1] + " " + verb + " " + fr(c, d) + ". Kor stor del er att?", "1 − " + fr(a, b) + " − " + fr(c, d), frv(p, L), frac(p, L), fty(p, L), "Felles nemnar " + L + ": dei har teke " + fr(a * L / b + c * L / d, L) + ". Att: " + fr(p, L) + ".", { w: [[(a * L / b + c * L / d) / L, "Det er delen som er brukt. Spørsmålet er kor mykje som er att."]] }); };
G["4.8"] = () => { const a = R(1, 4), b = R(a + 1, 9), c = R(1, 4); let d; do { d = R(c + 1, 9); } while (d === b);
  return mk("Nokon har rekna slik. Finn rett svar.", fr(a, b) + " + " + fr(c, d) + " ≠ " + fr(a + c, b + d), frv(a * d + b * c, b * d), frac(a * d + b * c, b * d), fty(a * d + b * c, b * d), "Nemnarane må vere like før teljarane kan leggjast saman. Felles nemnar " + lcm(b, d) + ".", { w: [[(a + c) / (b + d), "Det er det same feilsvaret. Delane må vere like store før du legg saman."]] }); };

/* ---------------------------------------------------------------- 5 Prosent */
G["5.1"] = () => { const p = tilf() < 0.8 ? R(1, 150) : R(1, 99) + 0.5; return mk("Skriv som desimaltal.", n(p) + " %", n(p / 100), num(p / 100, { nopct: true }), ty(p / 100), "Del prosenttalet på 100: flytt kommaet to plassar mot venstre."); };
G["5.2"] = () => { const p = tilf() < 0.8 ? R(2, 150) : R(1, 99) + 0.5; return mk("Skriv som prosent.", n(p / 100), n(p) + " %", num(p), ty(p), "Gong desimaltalet med 100: flytt kommaet to plassar mot høgre."); };
G["5.3"] = () => { const p = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80]), N = 20 * R(2, 60), r = p * N / 100;
  return mk("Finn " + p + " % av " + nk(N) + ".", p + " % · " + nk(N), n(r), num(r), ty(r), "Rekn " + dec(p) + " · " + nk(N) + ". Kontroll: 10 % av " + nk(N) + " er " + n(N / 10) + "."); };
G["5.4"] = () => { const N = 10 * R(10, 300), p = pick([10, 15, 20, 25, 30, 35, 40, 50, 60, 70]), r = N * (100 - p) / 100, vare = pick(["Ei jakke", "Ei seng", "Ein sykkel", "Eit par sko", "Ein mobil", "Ein lampe"]);
  return mk(vare + " kostar " + nk(N) + " kr. Finn ny pris etter " + p + " % rabatt.", nk(N) + " kr,  −" + p + " %", nk(r) + " kr", num(r), ty(r), "Rabatten er " + n(N * p / 100) + " kr. " + nk(N) + " − " + n(N * p / 100) + " = " + nk(r) + ". Eller: " + nk(N) + " · " + n(1 - p / 100) + ".", { w: [[N * p / 100, "Det du fann, er rabatten. Spørsmålet er kva vara kostar etter rabatten."], [N * (100 + p) / 100, "Rabatt skal trekkjast frå, ikkje leggjast til."]] }); };
G["5.5"] = () => { let b, a, r; do { b = pick([4, 5, 8, 10, 20, 25, 40, 50, 80, 200]); a = R(1, b - 1); r = a * 100 / b; } while (r % 0.5);
  const ctx = pick(["elevar har sykkel", "personar svarte ja", "kamper vart vunne", "frø spirte", "oppgåver var rette"]);
  return mk(a + " av " + b + " " + ctx + ". Kor mange prosent er det?", fr(a, b) + " · 100 %", n(r) + " %", num(r), ty(r), "Del " + a + " på " + b + " og gong med 100.", { w: [[b / a * 100, "Du har delt heilskapen på delen. Del " + a + " på " + b + "."]] }); };
G["5.6"] = () => { const p1 = R(5, 60), p2 = p1 + nz(-12, 15);
  return mk("Ein del endra seg frå " + p1 + " % til " + p2 + " %. Kor mange prosentpoeng endra han seg? (Bruk minus om han gjekk ned.)", p2 + " % − " + p1 + " %", n(p2 - p1) + " prosentpoeng", num(p2 - p1), String(p2 - p1), "Prosentpoeng er differansen mellom prosenttala.", { w: [[(p2 - p1) * 100 / p1, "Det er prosentvis endring. Prosentpoeng er berre differansen mellom prosenttala."]] }); };
G["5.7"] = () => { let A, q; do { A = 10 * R(5, 100); q = pick([5, 10, 15, 20, 25, 30, 40, 50, 60]); } while ((A * q) % 100);
  const B = A * (100 + q) / 100; return mk("Prisen auka frå " + nk(A) + " kr til " + nk(B) + " kr. Kor mange prosent auka prisen?", fr(nk(B) + " − " + nk(A), nk(A)) + " · 100 %", q + " %", num(q), String(q), "Auken er " + nk(B - A) + " kr. Del på startverdien " + nk(A) + ".", { w: [[(B - A) * 100 / B, "Du har delt på den nye prisen. Prosentvis endring skal reknast av startverdien."]] }); };

/* ---------------------------------------------------------------- 6 Forhold, fart og einingar */
G["6.1"] = () => { const a = R(1, 7); let b; do { b = R(1, 7); } while (b === a || gcd(a, b) > 1); const k = R(2, 12), T = (a + b) * k, g = pick([["jenter", "gutar"], ["raude", "blå"], ["vaksne", "barn"], ["hundar", "kattar"]]);
  return mk("Forholdet mellom " + g[0] + " og " + g[1] + " er " + a + " : " + b + ". Til saman er det " + T + ". Kor mange " + g[0] + " er det?", a + " : " + b + ",   " + T + " til saman", String(a * k), num(a * k), String(a * k), (a + b) + " delar til saman gir " + k + " per del. " + g[0][0].toUpperCase() + g[0].slice(1) + " er " + a + " delar.", { w: [[b * k, "Det er talet på " + g[1] + ". Spørsmålet gjeld " + g[0] + "."], [T * a / b, "Det er " + (a + b) + " delar til saman, ikkje " + b + "."]] }); };
G["6.2"] = () => { const v = 5 * R(6, 24), t = pick([1.5, 2, 2.5, 3, 4, 0.5]), s = v * t, ki = pick(["Ein bil", "Eit tog", "Ein buss", "Ein båt"]);
  return mk(ki + " køyrer " + n(s) + " km på " + n(t) + " timar. Finn gjennomsnittsfarten.", fr(n(s) + " km", n(t) + " t"), v + " km/t", num(v), String(v), "Fart er strekning delt på tid: " + n(s) + " : " + n(t) + " = " + v + "."); };
G["6.3"] = () => { const m = 3 * R(5, 100); return mk("Gjer om til timar (desimaltal).", m + " min", n(m / 60) + " t", num(m / 60), ty(m / 60), "Del på 60, sidan ein time har 60 minutt.", { w: [[m / 100, "Ein time har 60 minutt, ikkje 100."], [m * 60, "Du har gonga med 60. Del på 60 for å gå frå minutt til timar."]] }); };
G["6.4"] = () => { const t = R(1, 3); if (t === 1) { const h = R(11, 999); return mk("Gjer om til meter.", n(h / 100) + " km", nk(h * 10) + " m", num(h * 10), String(h * 10), "1 km = 1000 m. Gong med 1000."); }
  if (t === 2) { const m = R(150, 9900); return mk("Gjer om til kilometer.", nk(m) + " m", n(m / 1000) + " km", num(m / 1000), ty(m / 1000), "Del på 1000."); }
  const c = R(15, 999); return mk("Gjer om til meter.", c + " cm", n(c / 100) + " m", num(c / 100), ty(c / 100), "1 m = 100 cm. Del på 100."); };
G["6.5"] = () => { let v, m; do { v = R(5, 30); m = pick([10, 12, 15, 20, 24, 30, 36, 40, 45, 48, 50, 90]); } while ((v * m) % 60 || v * m / 60 < 2);
  const d = v * m / 60, ak = pick(["spring", "syklar", "går på ski", "padlar", "rullar på rulleski"]);
  return mk("Du " + ak + " " + d + " km på " + m + " minutt. Finn farten i km/t.", fr(d + " km", m + " min"), v + " km/t", num(v), String(v), m + " minutt er " + fr(m, 60) + " time. " + d + " : " + fr(m, 60) + " = " + v + ".", { w: [[d / m, "Det er kilometer per minutt. Gjer om tida til timar før du deler."], [m / d, "Det er tempo i minutt per kilometer, ikkje fart i km/t."]] }); };
G["6.6"] = () => { const p = pick([2, 3, 4, 5, 6]); let q; do { q = R(2, 12); } while (q === p); const ing = pick([["mjøl", "g", 50], ["mjølk", "dL", 1], ["sukker", "g", 25], ["egg", "stk.", 1]]), per = ing[2] * R(1, 6);
  return mk("Ei oppskrift for " + p + " personar treng " + n(per * p) + " " + ing[1] + " " + ing[0] + ". Kor mykje treng du til " + q + " personar?", n(per * p) + " " + ing[1] + " · " + fr(q, p), n(per * q) + " " + ing[1], num(per * q), ty(per * q), "Éin person treng " + n(per) + " " + ing[1] + ". Gong med " + q + "."); };
G["6.7"] = () => { let v, m; do { v = R(8, 40); m = pick([10, 12, 15, 20, 24, 30, 36, 40, 45, 48, 50, 90]); } while ((v * m) % 60);
  const d = v * m / 60; return mk("Du syklar i " + v + " km/t i " + m + " minutt. Kor langt syklar du?", v + " km/t,   " + m + " min", n(d) + " km", num(d), ty(d), m + " minutt er " + fr(m, 60) + " time. " + v + " · " + fr(m, 60) + " = " + n(d) + ".", { w: [[v * m, "Du har gonga med minutt. Gjer om til timar først."]] }); };

/* ---------------------------------------------------------------- 7 Algebra */
G["7.1"] = () => { const a = R(2, 9), b = nz(-12, 12), x = nz(-6, 8), r = a * x + b;
  return mk("Set inn verdien og rekn ut.", lin(a, b) + ",   " + X + " = " + n(x), n(r), num(r), String(r), "Set inn " + par(x) + " for x: " + a + " · " + par(x) + sg(b) + " = " + n(r) + "."); };
G["7.2"] = () => { const k = R(2, 3), cs = []; for (let i = 0; i < k; i++) cs.push(nz(-9, 12)); const s = cs.reduce((p, q) => p + q, 0); if (!s) cs[0]++; const S = cs.reduce((p, q) => p + q, 0);
  return mk("Samle like ledd.", cs.map((c, i) => term(c, X, i === 0)).join(""), term(S, X, true), { t: "expr", v: tyLin(S, 0), maxVar: 1 }, tyLin(S, 0), "Legg saman koeffisientane: " + cs.map(par).join(" + ") + " = " + S + "."); };
G["7.3"] = () => { const L = pick(["a", "b", "y", "t"]), A = V(L), a = R(3, 12), b = R(1, a + 4), c = nz(-12, 12), r = a - b; if (!r) return G["7.3"]();
  return mk("Samle like ledd.", a + A + " − " + term(b, A, true) + sg(c), lin(r, c, A), { t: "expr", v: tyLin(r, c, L), maxVar: 1, vars: L }, tyLin(r, c, L), "Trekk saman " + L + "-ledda. Talet blir ståande."); };
G["7.4"] = () => { const k = R(2, 12), a = R(1, 4), m = nz(-10, 12);
  return mk("Opne parentesen.", k + "(" + lin(a, m) + ")", lin(k * a, k * m), { t: "expr", v: tyLin(k * a, k * m), noParen: true }, tyLin(k * a, k * m), "Gong " + k + " med begge ledda: " + k + " · " + (a === 1 ? "x" : a + "x") + " og " + k + " · " + par(m) + ".", { w: [] }); };
G["7.5"] = () => { const k = R(2, 9), a = R(1, 6), m = R(1, 12), neg = tilf() < 0.4;
  if (neg) return mk("Opne parentesen.", "−" + k + "(" + lin(a, -m) + ")", lin(-k * a, k * m), { t: "expr", v: tyLin(-k * a, k * m), noParen: true }, tyLin(-k * a, k * m), "Minus framfor talet: alle forteikna inni snur. −" + k + " · " + (a === 1 ? "" : a) + "x = " + (-k * a) + "x og −" + k + " · (−" + m + ") = " + k * m + ".");
  return mk("Opne parentesen.", k + "(" + lin(a, -m) + ")", lin(k * a, -k * m), { t: "expr", v: tyLin(k * a, -k * m), noParen: true }, tyLin(k * a, -k * m), "Gong " + k + " med begge ledda, også det negative."); };
G["7.6"] = () => { const a = R(3, 12), c = R(1, a + 3), b = nz(-12, 12), d = nz(-12, 12); if (a === c) return G["7.6"]();
  return mk("Forenkle uttrykket.", a + X + sg(b) + " − " + term(c, X, true) + sg(d), lin(a - c, b + d), { t: "expr", v: tyLin(a - c, b + d), maxVar: 1 }, tyLin(a - c, b + d), "Samle x-ledda og tala kvar for seg."); };
G["7.7"] = () => { const k = R(2, 9), g = 5 * R(2, 30), C = pick([["Ein billett kostar x kr, og det kjem eit fast gebyr på " + g + " kr.", k + " billettar med gebyr"], ["Ein time sykkelleige kostar x kr, og det er eit startgebyr på " + g + " kr.", k + " timar med startgebyr"], ["Ei bok kostar x kr, og frakta kostar " + g + " kr.", k + " bøker med frakt"]]);
  return mk(C[0] + " Skriv eit uttrykk for prisen for " + C[1] + ".", C[1], lin(k, g), { t: "expr", v: tyLin(k, g) }, tyLin(k, g), k + " stykk kostar " + k + "x. Legg til " + g + " kr."); };
G["7.8"] = () => { const k = R(2, 12), m = R(2, 12), a = R(1, 3);
  return mk("Nokon har rekna slik. Skriv rett svar.", k + "(" + lin(a, m) + ") ≠ " + lin(k * a, m), lin(k * a, k * m), { t: "expr", v: tyLin(k * a, k * m), noParen: true }, tyLin(k * a, k * m), "Talet " + k + " må gongast med begge ledda, også " + m + "."); };

/* ---------------------------------------------------------------- 8 Likningar */
G["8.1"] = () => { const x = nz(-15, 30), a = R(2, 25), minus = tilf() < 0.4; if (minus) return mk("Løys likninga.", X + " − " + a + " = " + n(x - a), X + " = " + n(x), xs(x), "x=" + x, "Legg til " + a + " på begge sider.", { w: [[x - 2 * a, "For å få x åleine må du leggje til " + a + " på begge sider."]] });
  return mk("Løys likninga.", X + " + " + a + " = " + n(x + a), X + " = " + n(x), xs(x), "x=" + x, "Trekk frå " + a + " på begge sider.", { w: [[x + 2 * a, "Du har lagt til " + a + ". For å få x åleine må du trekkje frå."]] }); };
G["8.2"] = () => { const a = R(2, 15), x = nz(-12, 20); return mk("Løys likninga.", a + X + " = " + n(a * x), X + " = " + n(x), xs(x), "x=" + x, "Del begge sider på " + a + ".", { w: [[a * a * x, "Du har gonga med " + a + ". Del begge sider på " + a + "."]] }); };
G["8.3"] = () => { const a = R(2, 12), x = nz(-8, 15), b = nz(-20, 20);
  return mk("Løys likninga.", a + X + sg(b) + " = " + n(a * x + b), X + " = " + n(x), xs(x), "x=" + x, (b > 0 ? "Trekk frå " + b : "Legg til " + (-b)) + ", og del deretter på " + a + ".", { w: [[(a * x + 2 * b) / a, b > 0 ? "Du har lagt til " + b + " i staden for å trekkje frå." : "Du har trekt frå i staden for å leggje til."], [x + b / a - b, "Ta pluss/minus-leddet først, og del til slutt."]] }); };
G["8.4"] = () => { let x, c, a, b, d; do { x = nz(-6, 10); c = R(1, 6); a = c + nz(-4, 6); b = R(1, 12); d = a * x - b - c * x; } while (a <= 0 || a === c || !d);
  return mk("Løys likninga.", a + X + " − " + b + " = " + term(c, X, true) + sg(d), X + " = " + n(x), xs(x), "x=" + x, "Samle x-ledda på éi side og tala på den andre: " + (a - c) + "x = " + (d + b) + "."); };
G["8.5"] = () => { const a = R(2, 8), x = a * nz(-6, 10), b = nz(-9, 12), c = x / a + b;
  return mk("Løys likninga.", fr(X, a) + sg(b) + " = " + n(c), X + " = " + n(x), xs(x), "x=" + x, (b > 0 ? "Trekk frå " + b : "Legg til " + (-b)) + " og gong med " + a + ".", { w: [[(c - b) / a, "Du har delt på " + a + ". For å fjerne nemnaren må du gonge med " + a + "."]] }); };
G["8.6"] = () => { const a = R(2, 15), b = R(-10, 25), op = pick(["<", ">"]), s = op === "<" ? "&lt;" : "&gt;";
  return mk("Løys ulikskapen.", X + " + " + a + " " + s + " " + n(b), X + " " + s + " " + n(b - a), { t: "ineq", v: "x" + op + (b - a) }, "x" + op + (b - a), "Trekk frå " + a + " på begge sider. Teiknet blir ståande."); };
G["8.7"] = () => { const F = 10 * R(2, 15), p = 5 * R(2, 12), x = R(3, 15), T = F + p * x, C = pick([["Ei treningsavgift", "trening"], ["Eit busskort", "tur"], ["Ei leige av kajakk", "time"]]);
  return mk(C[0] + " kostar " + F + " kr i fast pris og " + p + " kr per " + C[1] + ". Du betalte " + T + " kr. Kor mange gonger (" + X + ")?", F + " + " + p + X + " = " + T, X + " = " + x, xs(x), "x=" + x, "Trekk frå " + F + " og del på " + p + ".", { w: [[T / p, "Du gløymde den faste prisen på " + F + " kr."], [(T + F) / p, "Den faste prisen skal trekkjast frå, ikkje leggjast til."]] }); };
G["8.8"] = () => { const a = R(2, 9), b = nz(-9, 12), c = nz(-6, 8), yes = tilf() < 0.5, d = a * c + b + (yes ? 0 : pick([-2, -1, 1, 2]));
  const ch = choice(["Ja, det er ei løysing", "Nei, det er ikkje ei løysing"], yes ? 0 : 1);
  return mk("Er " + X + " = " + n(c) + " ei løysing av likninga?", a + X + sg(b) + " = " + n(d), ch.a, ch.c, ch.ty, "Set inn: " + a + " · " + par(c) + sg(b) + " = " + n(a * c + b) + (yes ? ", som er lik høgre side." : ", ikkje " + n(d) + ".")); };

/* ---------------------------------------------------------------- 9 Lineære funksjonar */
G["9.1"] = () => { const a = nz(-6, 8), b = nz(-9, 12), x = nz(-5, 8), r = a * x + b;
  return mk("Finn funksjonsverdien " + V("f") + "(" + n(x) + ").", V("f") + "(" + X + ") = " + lin(a, b), n(r), { t: "num", v: String(r), var: "y" }, String(r), "Set inn x = " + n(x) + ": " + a + " · " + par(x) + sg(b) + " = " + n(r) + "."); };
G["9.2"] = () => { const a = nz(-8, 8), b = nz(-15, 20), skr = tilf() < 0.5;
  return mk("Finn konstantleddet (der grafen skjer y-aksen).", Y + " = " + (skr ? n(b) + " " + (a < 0 ? "− " + term(-a, X, true) : "+ " + term(a, X, true)) : lin(a, b)), n(b), { t: "num", v: String(b), var: "y" }, String(b), "Konstantleddet er verdien når x = 0. Grafen skjer y-aksen i (0, " + n(b) + ")."); };
G["9.3"] = () => { const a = nz(-8, 8), b = nz(-15, 20), skr = tilf() < 0.5;
  return mk("Finn stigingstalet.", Y + " = " + (skr ? n(b) + " " + (a < 0 ? "− " + term(-a, X, true) : "+ " + term(a, X, true)) : lin(a, b)), n(a), { t: "num", v: String(a), var: "a" }, String(a), "Stigingstalet er talet framfor x. Det fortel kor mykje y endrar seg når x aukar med 1.", { w: [[b, "Det er konstantleddet. Stigingstalet er talet framfor x."]] }); };
G["9.4"] = () => { const a = nz(-4, 5), b = nz(-6, 9), x0 = R(-3, 2), st = R(1, 2), xs0 = [x0, x0 + st, x0 + 2 * st], v = xs0.map(x => a * x + b);
  return mk("Lag verditabell: finn y for dei tre x-verdiane.", Y + " = " + lin(a, b) + ",   " + X + " = " + xs0.map(n).join(", "), v.map(n).join(",  "), { t: "list", v: v.map(String), labels: xs0.map(x => "x = " + n(x)) }, v.map(String), "Set inn x-verdiane éin og éin."); };
G["9.5"] = () => { const S = 5 * R(6, 30), p = R(5, 25), C = pick([["Ein taxi", "kilometer", "kostar", "kilometer"], ["Ein sykkel", "time", "kostar å leige", "timar"], ["Eit mobilabonnement", "GB", "kostar", "GB"], ["Ei straumrekning", "kWh", "er på", "kWh"]]);
  return mk(C[0] + " " + C[2] + " " + S + " kr i fast pris og " + p + " kr per " + C[1] + ". Skriv ein funksjon for prisen y når x er tal på " + C[3] + ".", Y + " = ?", Y + " = " + lin(p, S), { t: "expr", v: tyLin(p, S), vars: "x" }, "y=" + tyLin(p, S), S + " er konstantleddet (fast pris), og " + p + " er stigingstalet (pris per " + C[1] + ")."); };
G["9.6"] = () => { const S = 5 * R(6, 30), p = R(5, 25), d = R(2, 30), r = S + p * d;
  return mk("Ein taxi kostar " + S + " kr i startpris og " + p + " kr per kilometer. Kva kostar ein tur på " + d + " km?", Y + " = " + lin(p, S) + ",   " + X + " = " + d, r + " kr", num(r), String(r), "Set inn x = " + d + ": " + S + " + " + p + " · " + d + " = " + r + ".", { w: [[(S + p) * d, "Startprisen skal berre leggjast til éin gong."]] }); };
G["9.7"] = () => { const a = nz(-5, 5), x1 = R(-4, 4), dx = R(1, 4), y1 = R(-6, 8), x2 = x1 + dx, y2 = y1 + a * dx;
  return mk("Finn stigingstalet til linja gjennom punkta.", "(" + n(x1) + ", " + n(y1) + ")   og   (" + n(x2) + ", " + n(y2) + ")", n(a), num(a), String(a), "Endring i y (" + n(y2 - y1) + ") delt på endring i x (" + dx + ").", { w: [[dx / (a * dx), "Du har delt endringa i x på endringa i y. Det skal vere omvendt."]] }); };

/* ---------------------------------------------------------------- 10 Areal og Pytagoras */
function trippel() { let m, k, nn; do { m = R(2, 7); nn = R(1, m - 1); } while (gcd(m, nn) !== 1 || (m - nn) % 2 === 0); const a = m * m - nn * nn, b = 2 * m * nn, c = m * m + nn * nn; k = R(1, Math.max(1, Math.floor(65 / c))); const t = [a * k, b * k, c * k]; return tilf() < 0.5 ? [t[1], t[0], t[2]] : t; }
G["10.1"] = () => { const dsm = tilf() < 0.3, l = dsm ? R(25, 150) / 10 : R(3, 40), b = dsm ? R(10, 90) / 10 : R(2, 30), A = l * b;
  return mk("Eit rektangel er " + n(l) + " cm langt og " + n(b) + " cm breitt. Finn arealet.", "l = " + n(l) + " cm,   b = " + n(b) + " cm", n(A) + " cm²", num(A), ty(A), "Areal = lengd · breidd = " + n(l) + " · " + n(b) + ".", { w: [[2 * (l + b), "Det er omkrinsen. Areal er lengd gonger breidd."]] }); };
G["10.2"] = () => { const dsm = tilf() < 0.3, l = dsm ? R(25, 150) / 10 : R(3, 40), b = dsm ? R(10, 90) / 10 : R(2, 30), O = 2 * (l + b);
  return mk("Eit rektangel er " + n(l) + " cm langt og " + n(b) + " cm breitt. Finn omkrinsen.", "l = " + n(l) + " cm,   b = " + n(b) + " cm", n(O) + " cm", num(O), ty(O), "Legg saman alle fire sidene: 2 · (" + n(l) + " + " + n(b) + ").", { w: [[l * b, "Det er arealet. Omkrins er lengda rundt: alle fire sidene."], [l + b, "Du har berre teke med to av sidene. Omkrinsen har fire."]] }); };
G["10.3"] = () => { let g, h; do { g = R(3, 30); h = R(2, 24); } while ((g * h) % 2);
  return mk("Ein trekant har grunnlinje " + g + " cm og høgd " + h + " cm. Finn arealet.", "g = " + g + " cm,   h = " + h + " cm", g * h / 2 + " cm²", num(g * h / 2), String(g * h / 2), "A = g · h / 2 = " + g + " · " + h + " / 2.", { w: [[g * h, "Hugs å dele på 2: ein trekant er halvparten av eit rektangel."]] }); };
G["10.4"] = () => { const a = R(2, 20), b = R(2, 15), c = R(2, 12); return mk("Ei eske er " + a + " cm lang, " + b + " cm brei og " + c + " cm høg. Finn volumet.", a + " cm × " + b + " cm × " + c + " cm", a * b * c + " cm³", num(a * b * c), String(a * b * c), "V = l · b · h. Gong alle tre måla.", { w: [[2 * (a * b + a * c + b * c), "Det er overflata. Volumet er lengd · breidd · høgd."]] }); };
G["10.5"] = () => { const t = trippel(), e = pick(["cm", "m", "dm"]), ctx = pick(["Ein rettvinkla trekant har katetar " + t[0] + " " + e + " og " + t[1] + " " + e + ". Finn hypotenusen.", "Eit rektangel er " + t[0] + " " + e + " langt og " + t[1] + " " + e + " breitt. Kor lang er diagonalen?", "Ei rampe er " + t[0] + " " + e + " høg og " + t[1] + " " + e + " lang langs bakken. Kor lang er sjølve rampa?"]); return mk(ctx, sq(t[0]) + " + " + sq(t[1]) + " = " + sq(V("c")), t[2] + " " + e, num(t[2]), String(t[2]), sq(t[0]) + " + " + sq(t[1]) + " = " + (t[0] * t[0] + t[1] * t[1]) + ". √" + (t[2] * t[2]) + " = " + t[2] + ".", { w: [[t[0] + t[1], "Du har lagt saman katetane. Kvadrer sidene først."], [t[2] * t[2], "Det er c². Ta kvadratrota."]] }); };
G["10.6"] = () => { const t = trippel(), i = R(0, 1), known = t[1 - i], miss = t[i], e = pick(["cm", "m", "dm"]), stige = tilf() < 0.4;
  return mk(stige ? "Ein stige som er " + t[2] + " " + e + " lang, står mot ein vegg. Foten står " + known + " " + e + " frå veggen. Kor høgt opp når stigen?" : "Hypotenusen i ein rettvinkla trekant er " + t[2] + " " + e + " og den eine kateten " + known + " " + e + ". Finn den andre kateten.", sq(V("a")) + " + " + sq(known) + " = " + sq(t[2]), miss + " " + e, num(miss), String(miss), sq(t[2]) + " − " + sq(known) + " = " + miss * miss + ". √" + miss * miss + " = " + miss + ".", { w: [[Math.sqrt(t[2] * t[2] + known * known), "Når du skal finne ein katet, skal du trekkje frå, ikkje leggje saman."], [miss * miss, "Det er a². Ta kvadratrota."], [t[2] - known, "Du har trekt frå sidene direkte. Bruk kvadrata."]] }); };
G["10.7"] = () => { const N = pick([200, 500, 1000, 2000, 2500, 5000, 10000]), c = R(15, 120) / 10, m = c * N / 100;
  return mk("Ei teikning har målestokk 1 : " + nk(N) + ". Ein avstand er " + n(c) + " cm på teikninga. Kor lang er han i røynda, i meter?", "1 : " + nk(N) + ",   " + n(c) + " cm", n(m) + " m", num(m), ty(m), n(c) + " cm · " + nk(N) + " = " + nk(c * N) + " cm = " + n(m) + " m.", { w: [[c * N, "Det er centimeter. Del på 100 for å få meter."]] }); };

/* ---------------------------------------------------------------- 11 Statistikk og sannsyn */
G["11.1"] = () => { const k = R(3, 8), a = []; let s = 0; for (let i = 0; i < k; i++) { a.push(R(1, 30)); s += a[i]; } a[k - 1] += (k - s % k) % k; s = a.reduce((x, y) => x + y, 0);
  return mk("Finn gjennomsnittet.", a.join(",  "), String(s / k), num(s / k), String(s / k), "Summen er " + s + ". Del på " + k + "."); };
G["11.2"] = () => { const k = pick([5, 7, 9]), a = []; for (let i = 0; i < k; i++) a.push(R(1, 40)); const s = a.slice().sort((x, y) => x - y), md = s[(k - 1) / 2];
  return mk("Finn medianen.", a.join(",  "), String(md), num(md), String(md), "Sorter: " + s.join(", ") + ". Midtarste tal: " + md + ".", { w: [[a[(k - 1) / 2], "Du har teke det midtarste talet utan å sortere først."]] }); };
G["11.3"] = () => { const v = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).slice(0, 4), a = shuffle([v[0], v[0], v[0], v[1], v[1], v[2], v[3]].concat(tilf() < 0.5 ? [v[2]] : []));
  return mk("Finn typetalet.", a.join(",  "), String(v[0]), num(v[0]), String(v[0]), v[0] + " kjem flest gonger (3)."); };
G["11.4"] = () => { const a = [], k = R(4, 8); for (let i = 0; i < k; i++) a.push(R(-5, 40)); const mx = Math.max(...a), mn = Math.min(...a);
  return mk("Finn variasjonsbreidda.", a.map(n).join(",  "), String(mx - mn), num(mx - mn), String(mx - mn), "Største minus minste: " + n(mx) + " − " + par(mn) + " = " + (mx - mn) + "."); };
function terningHending(s) {
  const H = [
    () => { const k = R(2, s); return ["minst " + k, x => x >= k]; }, () => { const k = R(2, s); return ["mindre enn " + k, x => x < k]; },
    () => ["eit partal", x => x % 2 === 0], () => ["eit oddetal", x => x % 2 === 1], () => ["eit primtal", x => [2, 3, 5, 7, 11, 13, 17, 19].indexOf(x) >= 0],
    () => { const k = pick([3, 4, 5]); return ["eit tal som er deleleg med " + k, x => x % k === 0]; }, () => { const k = R(1, s); return ["ikkje " + k, x => x !== k]; },
    () => { const k = R(1, s - 1), l = R(k + 1, s); return [k + " eller " + l, x => x === k || x === l]; }];
  let h, c; do { h = pick(H)(); c = 0; for (let x = 1; x <= s; x++) if (h[1](x)) c++; } while (!c || c === s);
  return [h[0], c];
}
G["11.5"] = () => { const s = pick([6, 6, 6, 4, 8, 10, 12, 20]), h = terningHending(s);
  return mk("Du kastar ein terning med " + s + " sider (1–" + s + "). Kva er sannsynet for å få " + h[0] + "?", "P(" + h[0] + ")", frv(h[1], s), frac(h[1], s), fty(h[1], s), h[1] + " av dei " + s + " sidene er gunstige.", { h: "Skriv opp dei gunstige utfalla og tel dei." }); };
G["11.6"] = () => { const s = pick([6, 8, 10, 12]), h = terningHending(s), N = s * R(5, 50), f = h[1] * N / s;
  return mk("Du kastar ein terning med " + s + " sider " + N + " gonger. Kor mange gonger kan du forvente å få " + h[0] + "?", "P · " + N, n(f), num(f), ty(f), "Sannsynet er " + frv(h[1], s) + ". Forventa tal: " + frv(h[1], s) + " · " + N + " = " + n(f) + "."); };
G["11.7"] = () => { const F = shuffle(["raude", "blå", "grøne", "gule", "kvite", "svarte"]).slice(0, R(2, 3)), k = F.map(() => R(1, 9)), T = k.reduce((a, b) => a + b, 0), j = R(0, F.length - 1);
  return mk("I ein pose er det " + F.map((f, i) => k[i] + " " + f).join(", ").replace(/, ([^,]*)$/, " og $1") + " kuler. Kva er sannsynet for å trekkje ei " + F[j].replace(/e$/, "") + " kule?", "P(" + F[j] + ")", frv(k[j], T), frac(k[j], T), fty(k[j], T), k[j] + " gunstige av " + T + " moglege.", { h: "Kor mange har den fargen, og kor mange kuler er det totalt?" }); };

/* ---------------------------------------------------------------- 12 Vekstfaktor */
G["12.1"] = () => { const p = tilf() < 0.75 ? R(1, 80) : R(1, 29) + 0.5; return mk("Finn vekstfaktoren ved " + n(p) + " % auke.", "1 + " + n(p / 100), n(1 + p / 100), num(1 + p / 100, { nopct: true }), ty(1 + p / 100), "Ved auke legg du prosenten (som desimaltal) til 1.", { w: [[p / 100, "Det er berre prosenten. Vekstfaktoren er 1 + " + n(p / 100) + "."], [1 - p / 100, "Det er vekstfaktoren ved nedgang. Ved auke legg du til."]] }); };
G["12.2"] = () => { const p = tilf() < 0.75 ? R(1, 80) : R(1, 29) + 0.5; return mk("Finn vekstfaktoren ved " + n(p) + " % nedgang.", "1 − " + n(p / 100), n(1 - p / 100), num(1 - p / 100, { nopct: true }), ty(1 - p / 100), "Ved nedgang trekkjer du prosenten (som desimaltal) frå 1.", { w: [[1 + p / 100, "Det er vekstfaktoren ved auke. Ved nedgang trekkjer du frå."]] }); };
G["12.3"] = () => { const N = 50 * R(4, 200), p = R(2, 40), r = N * (100 + p) / 100;
  return mk(nk(N) + " kr aukar med " + p + " %. Finn ny verdi.", nk(N) + " · " + n(1 + p / 100), nk(r) + " kr", num(r), ty(r), "Gong " + nk(N) + " med vekstfaktoren " + n(1 + p / 100) + ".", { w: [[N * p / 100, "Det er auken. Spørsmålet er den nye verdien."]] }); };
G["12.4"] = () => { const N = 50 * R(4, 200), p = R(2, 60), r = N * (100 - p) / 100;
  return mk(nk(N) + " kr minkar med " + p + " %. Finn ny verdi.", nk(N) + " · " + n(1 - p / 100), nk(r) + " kr", num(r), ty(r), "Gong " + nk(N) + " med vekstfaktoren " + n(1 - p / 100) + ".", { w: [[N * p / 100, "Det er nedgangen. Spørsmålet er den nye verdien."]] }); };
G["12.5"] = () => { const N = 500 * R(2, 20), p = pick([2, 3, 4, 5, 10, 20, 25]), y = R(2, 3), r = N * Math.pow(1 + p / 100, y);
  return mk(nk(N) + " kr aukar med " + p + " % kvart år i " + y + " år. Kva er verdien då? Rund av til to desimalar.", nk(N) + " · " + sup(n(1 + p / 100), y), nr(r, 2) + " kr", approx(r, 2), ty(r2(r)), "Vekstfaktoren er " + n(1 + p / 100) + ". Etter " + y + " år: " + nk(N) + " · " + n(1 + p / 100) + "^" + y + " ≈ " + nr(r, 2) + ". Kvar auke blir rekna av den nye verdien.", { w: [[N * (1 + y * p / 100), "Du har lagt til " + p + " % av startverdien kvart år. Auken skal reknast av den nye verdien."]] }); };
G["12.6"] = () => { let A, q; do { A = 10 * R(10, 200); q = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]); } while ((A * q) % 100);
  const B = A * (100 - q) / 100; return mk("Ein pris går ned frå " + nk(A) + " kr til " + nk(B) + " kr. Kor mange prosent gjekk prisen ned?", fr(nk(A) + " − " + nk(B), nk(A)) + " · 100 %", q + " %", num(q), String(q), "Nedgangen er " + nk(A - B) + " kr. Del på den opphavlege prisen " + nk(A) + ".", { w: [[(A - B) * 100 / B, "Du har delt på den nye prisen. Del på startprisen."]] }); };
G["12.8"] = () => { const p = pick([5, 10, 20, 25, 30, 40, 50]), q = pick([5, 10, 20, 25, 30, 40, 50]), forst = tilf() < 0.5, r = (100 + p) * (100 - q) / 10000;
  return mk("Ein pris " + (forst ? "aukar med " + p + " % og minkar så med " + q + " %" : "minkar med " + q + " % og aukar så med " + p + " %") + ". Finn samla vekstfaktor.", (forst ? "+" + p + " %,  −" + q + " %" : "−" + q + " %,  +" + p + " %"), n(r), num(r, { nopct: true }), ty(r), n(1 + p / 100) + " · " + n(1 - q / 100) + " = " + n(r) + ". Rekkjefølgja spelar inga rolle.", { w: [[1 + (p - q) / 100, "Du har lagt saman prosentane. Vekstfaktorane skal gongast."]] }); };

/* ---------------------------------------------------------------- 13 Kvadratsetningar */
function lead(a) { return a === 1 ? "" : String(a); }
const BOKST = ["x", "a", "y", "t", "n", "b"];
G["13.1"] = () => { const L = pick(BOKST), Lv = V(L), a = R(1, 5), b = R(1, 12); return mk("Gong ut.", sq("(" + lead(a) + Lv + " + " + b + ")"), poly([[a * a, sq(Lv)], [2 * a * b, Lv], [b * b, ""]]), { t: "expr", v: tyPoly([[a * a, L + "^2"], [2 * a * b, L], [b * b, ""]]), noParen: true, vars: L }, tyPoly([[a * a, L + "²"], [2 * a * b, L], [b * b, ""]]), "Første kvadratsetning: (a + b)² = a² + 2ab + b². Midtleddet er 2 · " + lead(a) + L + " · " + b + " = " + 2 * a * b + L + "."); };
G["13.2"] = () => { const L = pick(BOKST), Lv = V(L), a = R(1, 5), b = R(1, 12); return mk("Gong ut.", sq("(" + lead(a) + Lv + " − " + b + ")"), poly([[a * a, sq(Lv)], [-2 * a * b, Lv], [b * b, ""]]), { t: "expr", v: tyPoly([[a * a, L + "^2"], [-2 * a * b, L], [b * b, ""]]), noParen: true, vars: L }, tyPoly([[a * a, L + "²"], [-2 * a * b, L], [b * b, ""]]), "Andre kvadratsetning: (a − b)² = a² − 2ab + b². Midtleddet får minus."); };
G["13.3"] = () => { const L = pick(BOKST), Lv = V(L); let a, b; do { a = R(1, 5); b = R(1, 15); } while (gcd(a, b) > 1);
  return mk("Faktoriser uttrykket.", poly([[a * a, sq(Lv)], [-b * b, ""]]), "(" + lead(a) + Lv + " + " + b + ")(" + lead(a) + Lv + " − " + b + ")", { t: "expr", v: "(" + lead(a) + L + "+" + b + ")(" + lead(a) + L + "-" + b + ")", needParen: true, vars: L }, "(" + lead(a) + L + "+" + b + ")(" + lead(a) + L + "-" + b + ")", "Konjugatsetninga baklengs: a² − b² = (a + b)(a − b), med a = " + lead(a) + L + " og b = " + b + "."); };
G["13.4"] = () => { const L = pick(["x", "a", "t", "y"]), Lv = V(L), a = R(2, 15), k = R(1, 5), pl = tilf() < 0.5;
  const tel = k === 1 ? Lv + (pl ? " + " : " − ") + a : k + Lv + (pl ? " + " : " − ") + k * a;
  const svar = pl ? fr(k, Lv + " − " + a) : fr(k, Lv + " + " + a), sv = k + "/(" + L + (pl ? "-" : "+") + a + ")";
  return mk("Forkort uttrykket.", fr(tel, sq(Lv) + " − " + a * a), svar, { t: "expr", v: sv, forbid: "\\^", vars: L }, sv, "Faktoriser nemnaren: " + L + "² − " + a * a + " = (" + L + " + " + a + ")(" + L + " − " + a + "). Stryk den felles faktoren. " + L + " kan ikkje vere ±" + a + "."); };
G["13.5"] = () => { let k, m, q, p, C; do { k = R(2, 5); m = R(1, 4); q = R(1, 4); p = R(1, k * (m + q) + 3); C = k * (m + q) - p; } while (C === 1 || C === 0);
  return mk("Forenkle.", k + X + "(" + term(m, X, true) + " + " + term(q, X, true) + ") − " + p + sq(X), term(C, sq(X), true), { t: "expr", v: C + "x^2", noParen: true, maxVar: 1 }, C + "x²", "Inni parentesen: " + (m + q) + "x. Så " + k + "x · " + (m + q) + "x = " + k * (m + q) + "x², og trekk frå " + p + "x²."); };
G["13.6"] = () => { const L = pick(BOKST), Lv = V(L), a = R(2, 15), minus = tilf() < 0.5;
  if (minus) return mk("Forenkle uttrykket.", sq("(" + Lv + " − " + a + ")") + " − " + sq(Lv), poly([[-2 * a, Lv], [a * a, ""]]), { t: "expr", v: tyPoly([[-2 * a, L], [a * a, ""]]), forbid: "\\^", vars: L }, tyPoly([[-2 * a, L], [a * a, ""]]), "Utvid: " + L + "² − " + 2 * a + L + " + " + a * a + ". Trekk frå " + L + "².");
  return mk("Forenkle uttrykket.", sq("(" + Lv + " + " + a + ")") + " − " + a * a, poly([[1, sq(Lv)], [2 * a, Lv]]), { t: "expr", v: tyPoly([[1, L + "^2"], [2 * a, L]]), noParen: true, vars: L }, tyPoly([[1, L + "²"], [2 * a, L]]), "Utvid: " + L + "² + " + 2 * a + L + " + " + a * a + ". Trekk frå " + a * a + "."); };
G["13.8"] = () => { const L = pick([["a", "b"], ["x", "y"], ["p", "q"]]), mm = R(2, 12), q = R(2, 9), K = mm * q, e = R(1, 3), A = V(L[0]), B = V(L[1]);
  return mk("Forenkle. (Rekn med at " + L[1] + " ≠ 0.)", fr(K + A + (e === 1 ? B : sup(B, e)), mm + (e === 1 ? B : sup(B, e))), q + A, { t: "expr", v: q + L[0], forbid: L[1] + "|/", vars: L.join("") }, q + L[0], "Del " + K + " på " + mm + " og stryk " + L[1] + ["", "", "²", "³"][e] + " oppe og nede."); };

/* ---------------------------------------------------------------- 14 Skalering og volum */
G["14.1"] = () => { const k = pick([2, 3, 4, 5, 1.5, 2.5, 10, 0.5]), F = pick([["eit", "kvadrat"], ["eit", "rektangel"], ["ein", "trekant"], ["ein", "sirkel"], ["ein", "trapes"]]), f = F[1], art = F[0], Art = art[0].toUpperCase() + art.slice(1), t = R(1, 2);
  if (t === 1) return mk("Alle lengdene i " + art + " " + f + " blir gonga med " + n(k) + ". Kor mange gonger så stort blir arealet?", "k = " + n(k), n(k * k), num(k * k), ty(k * k), "Areal har to dimensjonar: " + n(k) + " · " + n(k) + " = " + n(k * k) + ".", { w: [[k, "Arealet blir ikkje berre " + n(k) + " gonger så stort. Både lengde og breidde blir skalerte."]] });
  const A = R(3, 40), ny = A * k * k; return mk(Art + " " + f + " har areal " + A + " cm². Alle lengdene blir gonga med " + n(k) + ". Kva blir det nye arealet?", A + " cm² · " + sq(n(k)), n(ny) + " cm²", num(ny), ty(ny), "Arealet blir gonga med " + n(k) + "² = " + n(k * k) + ".", { w: [[A * k, "Arealet blir gonga med k², ikkje berre k."]] }); };
G["14.2"] = () => { const k = pick([2, 3, 4, 5, 1.5, 0.5, 10]), F = pick([["ein", "kube"], ["ei", "eske"], ["ein", "sylinder"], ["ei", "kule"], ["ein", "pyramide"], ["ei", "kjegle"]]), f = F[1], art = F[0], Art = art[0].toUpperCase() + art.slice(1), t = R(1, 2);
  if (t === 1) return mk("Alle lengdene i " + art + " " + f + " blir gonga med " + n(k) + ". Kor mange gonger så stort blir volumet?", "k = " + n(k), n(k * k * k), num(k * k * k), ty(k * k * k), "Volum har tre dimensjonar: " + n(k) + "³ = " + n(k * k * k) + ".", { w: [[k, "Volumet blir ikkje berre " + n(k) + " gonger så stort. Alle tre lengdene blir skalerte."], [k * k, "Det er arealfaktoren. Volum har tre dimensjonar: k³."]] });
  const Vo = R(2, 50), ny = Vo * k * k * k; return mk(Art + " " + f + " har volum " + Vo + " dm³. Alle lengdene blir gonga med " + n(k) + ". Kva blir det nye volumet?", Vo + " dm³ · " + sup(n(k), 3), n(ny) + " dm³", num(ny), ty(ny), "Volumet blir gonga med " + n(k) + "³ = " + n(k * k * k) + ".", { w: [[Vo * k, "Volumet blir gonga med k³, ikkje berre k."], [Vo * k * k, "Volumet blir gonga med k³, ikkje k²."]] }); };
G["14.3"] = () => { const s = tilf() < 0.3 ? R(15, 95) / 10 : R(2, 30); return mk("Ein kube har side " + n(s) + " cm. Finn overflata.", "s = " + n(s) + " cm", n(6 * s * s) + " cm²", num(6 * s * s), ty(6 * s * s), "Seks sideflater, kvar med areal " + n(s) + "² = " + n(s * s) + ".", { w: [[s * s, "Det er éi sideflate. Ein kube har seks."], [s * s * s, "Det er volumet. Overflata er 6 · s²."]] }); };
G["14.5"] = () => { const a = R(1, 12), b = R(1, 12), s = a + b;
  return mk("Ein kube har side " + V("a") + " + " + V("b") + ". Finn overflata når a = " + a + " cm og b = " + b + " cm.", "6" + sq("(" + V("a") + " + " + V("b") + ")"), 6 * s * s + " cm²", num(6 * s * s), String(6 * s * s), "Sida er " + s + " cm. 6 · " + s + "² = " + 6 * s * s + ".", { w: [[6 * (a * a + b * b), "(a + b)² er ikkje a² + b². Rekn ut a + b først."]] }); };
G["14.7"] = () => { const Rr = R(4, 15), r = R(1, Rr - 1), d = Rr * Rr - r * r;
  return mk("Den store sirkelen har radius " + Rr + " cm, den vesle " + r + " cm. Finn arealet av ringen mellom dei. Svar med π, til dømes 9π.", "R = " + Rr + ",   r = " + r, d + "π cm²", { t: "num", v: d + "*pi", tol: 0.02 }, d + "π", "π · " + Rr + "² − π · " + r + "² = " + d + "π ≈ " + nr(d * Math.PI, 1) + ".", { w: [[Math.PI * (Rr - r) * (Rr - r), "Du har rekna (R − r)². Finn arealet av kvar sirkel og trekk frå."]] }); };
G["14.8"] = () => { const k = R(2, 8); let j; do { j = R(1, k - 1); } while (gcd(j, k) > 1); const L = pick(["R", "a", "s"]), Rv = V(L), K = k * k, D = K - j * j, t = R(1, 2);
  const indre = j === 1 ? fr(Rv, k) : fr(j + Rv, k);
  if (t === 2) return mk("Ein ring har ytre radius " + L + " og indre radius " + (j === 1 ? L + "/" + k : j + L + "/" + k) + ". Kor stor del av den store sirkelen er ringen?", "r = " + indre, frv(D, K), frac(D, K, true), fty(D, K), "Ringen er π" + L + "² − π(" + (j === 1 ? "" : j) + L + "/" + k + ")² = " + fr(D + "π" + sq(Rv), K) + ". Del på π" + L + "²: " + frv(D, K) + ".", { w: [[(k - j) / k, "Arealet følgjer kvadratet av radien. Rekn med (" + j + "/" + k + ")²."]] });
  return mk("Ein ring har ytre radius " + L + " og indre radius " + (j === 1 ? L + "/" + k : j + L + "/" + k) + ". Uttrykk arealet av ringen ved " + L + ".", "r = " + indre, fr(D + "π" + sq(Rv), K), { t: "expr", v: D + "*pi*" + L.toLowerCase() + "^2/" + K, vars: L.toLowerCase() }, D + "π" + L + "²/" + K, "π" + L + "² − π" + sq("(" + (j === 1 ? "" : j) + L + "/" + k + ")") + " = π" + L + "² − " + fr(j * j + "π" + sq(Rv), K) + " = " + fr(D + "π" + sq(Rv), K) + "."); };
G["15.2"] = () => { const x = R(20, 300), y = R(20, 300), p = R(6, 40), q = R(2, p - 1), T = x + y, S = p * x + q * y, ting = pick(["billettar", "bollar", "lodd", "kaffikoppar"]);
  return mk("Det vart selt " + T + " " + ting + " av to typar. Den eine kostar " + p + " kr, den andre " + q + " kr. Til saman kom det inn " + S + " kr. Finn x (tal på dei til " + p + " kr) og y (tal på dei til " + q + " kr).", X + " + " + Y + " = " + T + ",   " + p + X + " + " + q + Y + " = " + S, X + " = " + x + ",  " + Y + " = " + y, { t: "assign", v: { x: String(x), y: String(y) } }, "x=" + x + ", y=" + y, "Set y = " + T + " − x inn i den andre likninga: " + p + "x + " + q + "(" + T + " − x) = " + S + "."); };
G["15.3"] = () => { const a = R(1, 5), c = R(2, 5), d = R(1, c - 1), b = 10 * R(3, 25), v = 10 * R(6, 30), S1 = a * b + c * v, S2 = a * b + d * v, Bb = V("b"), Vv = V("v");
  const bb = k => k === 1 ? "barnebillett" : "barnebillettar", vb = k => k === 1 ? "vaksenbillett" : "vaksenbillettar";
  return mk(a + " " + bb(a) + " og " + c + " " + vb(c) + " kostar " + S1 + " kr. " + a + " " + bb(a) + " og " + d + " " + vb(d) + " kostar " + S2 + " kr. Finn prisane (b = barn, v = vaksen).", term(a, Bb, true) + " + " + term(c, Vv, true) + " = " + S1 + ",   " + term(a, Bb, true) + " + " + term(d, Vv, true) + " = " + S2, Bb + " = " + b + ",  " + Vv + " = " + v, { t: "assign", v: { b: String(b), v: String(v) } }, "b=" + b + ", v=" + v, "Trekk likningane frå kvarandre: " + (c - d) + "v = " + (S1 - S2) + ". Set inn att for å finne b."); };
function farge() { return pick([["svarte", "svart"], ["raude", "raud"], ["blå", "blå"], ["grøne", "grøn"], ["kvite", "kvit"]]); }
G["15.4"] = () => { const t = R(5, 25), k = R(1, t - 1), f = farge(), T = pick([["kuler", "ei", "kule"], ["lappar", "ein", "lapp"], ["klinkekuler", "ei", "klinkekule"], ["drops", "eit", "drops"]]), ting = T[0];
  return mk("Ei eske har " + t + " " + ting + ", og " + k + " av dei er " + (k === 1 ? f[1] : f[0]) + ". Kva er sannsynet for å trekkje " + T[1] + " " + (T[1] === "eit" ? f[1].replace(/^(raud|grøn|kvit)$/, "$1t").replace("svart", "svart") : f[1]) + " " + T[2] + "?", "P(" + f[1] + ")", frv(k, t), frac(k, t), fty(k, t), k + " av " + t + " er " + (k === 1 ? f[1] : f[0]) + "."); };
G["15.5"] = () => { const t = R(4, 15), k = R(1, t - 1), t2 = R(4, 15), k2 = R(1, t2 - 1), f = farge();
  return mk("Eske A har " + t + " kuler, og " + k + " er " + f[0] + ". Eske B har " + t2 + " kuler, og " + k2 + " er " + f[0] + ". Du trekkjer éi kule frå kvar eske. Kva er sannsynet for at begge er " + f[0] + "?", fr(k, t) + " · " + fr(k2, t2), frv(k * k2, t * t2), frac(k * k2, t * t2), fty(k * k2, t * t2), "Trekka er uavhengige, så du gongar: " + fr(k, t) + " · " + fr(k2, t2) + ".", { w: [[(k * t2 + k2 * t) / (t * t2), "Du har lagt saman. Når begge skal skje, gongar du sannsyna."]] }); };
G["15.6"] = () => { const t = R(5, 20), k = R(2, t - 1), f = farge();
  return mk("Ei eske har " + t + " kuler, og " + k + " er " + f[0] + ". Du trekkjer to kuler utan å leggje tilbake. Kva er sannsynet for at begge er " + f[0] + "?", fr(k, t) + " · " + fr(k - 1, t - 1), frv(k * (k - 1), t * (t - 1)), frac(k * (k - 1), t * (t - 1)), fty(k * (k - 1), t * (t - 1)), "Først " + fr(k, t) + ", deretter " + fr(k - 1, t - 1) + ". Gong saman.", { w: [[k * k / (t * t), "Det er svaret med tilbakelegging. Etter første trekk er det éi " + f[1] + " og éi kule mindre."]] }); };
G["15.8"] = () => { const t = R(5, 20), k = R(1, t - 2), f = farge(), m = t - k;
  return mk("Ein pose har " + t + " kuler, og " + k + " er " + f[0] + ". Du trekkjer to kuler utan å leggje tilbake. Kva er sannsynet for at ingen av dei er " + f[0] + "?", fr(m, t) + " · " + fr(m - 1, t - 1), frv(m * (m - 1), t * (t - 1)), frac(m * (m - 1), t * (t - 1)), fty(m * (m - 1), t * (t - 1)), "Det er " + m + " kuler som ikkje er " + f[0] + ". Først " + fr(m, t) + ", så " + fr(m - 1, t - 1) + ".", { w: [[m * m / (t * t), "Det er svaret med tilbakelegging."], [1 - k * (k - 1) / (t * (t - 1)), "Det er sannsynet for at ikkje begge er " + f[0] + ". Spørsmålet er at ingen er " + f[0] + "."]] }); };

/* ---------------------------------------------------------------- 16 Tilbod (tilfeldige butikkar) */
function butikkar() {
  const p = [R(20, 40), R(18, 35), R(20, 38), R(25, 45)], kj = R(4, 6), bt = kj - R(1, 2), ta = R(3, 4), rab = pick([30, 40, 45, 50]), min = R(4, 6);
  const tilbod = [
    { nm: "A", p: p[0], t: "Kjøp " + kj + ", betal for " + bt, f: k => (Math.floor(k / kj) * bt + k % kj) * p[0] },
    { nm: "B", p: p[1], t: "Ingen mengderabatt", f: k => k * p[1] },
    { nm: "C", p: p[2], t: "Ta " + ta + ", betal for " + (ta - 1), f: k => (Math.floor(k / ta) * (ta - 1) + k % ta) * p[2] },
    { nm: "D", p: p[3], t: rab + " % rabatt når du kjøper " + min + " eller fleire", f: k => rnd(k >= min ? k * p[3] * (1 - rab / 100) : k * p[3]) }];
  const html = tbl(["Butikk", "Pris", "Tilbod"], tilbod.map(b => ["<b>" + b.nm + "</b>", b.p + " kr", b.t]));
  return { tilbod, html };
}
G["16.1"] = () => { const B = butikkar(), k = R(2, 12), b = pick(B.tilbod), p = b.f(k);
  return mk("Kva kostar " + k + " flasker i butikk " + b.nm + "?", "", kr(p) + " kr", num(p), ty(p), b.nm + ": " + b.t + ". " + k + " flasker kostar " + kr(p) + " kr.", { tabell: B.html, h: "Les tilbodet nøye. Gjeld det for akkurat dette talet?" }); };
G["16.5"] = () => { let B, k, ps, mn; do { B = butikkar(); k = R(2, 12); ps = B.tilbod.map(b => b.f(k)); mn = Math.min(...ps); } while (ps.filter(x => Math.abs(x - mn) < 1e-9).length > 1);
  const ch = choice(["A", "B", "C", "D"], ps.indexOf(mn));
  return mk("Kva butikk er billegast når du skal kjøpe " + k + " flasker?", "", ch.a, ch.c, ch.ty, B.tilbod.map((b, i) => b.nm + ": " + kr(ps[i]) + " kr").join(", ") + ".", { tabell: B.html, h: "Rekn prisen i alle fire butikkane for akkurat dette talet." }); };

return {G};
})();
export const G = __haust.G;
