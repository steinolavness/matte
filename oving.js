/* «Dagens fem», emneøving og nye variantar av oppgåvene – «Matematikk som gir meining», versjon 7.
 *
 * - Kvar oppgåvetype har ein generator som lagar nye tal kvar gong. Ei oppgåve som er
 *   vist før, blir ikkje vist att (eit fingeravtrykk av dei siste 3000 blir lagra).
 * - Pensum: «Haustsemesteret» (dei 16 kapitla) eller «Eksamen 10. klasse» (heile
 *   ungdomstrinnet, frå pensum.js).
 * - «Dagens fem»: målretta mot det eleven slit med, eller fritt frå heile pensumet.
 *   Streak: tal på dagar på rad med fullført dagens fem.
 * - «Øv på emne»: uendeleg øving i eitt emne.
 *
 * Lagring (berre lokalt): matte.oving.v1 (repetisjon og streak), matte.modus.v1
 * (innstillingar), matte.sett.v1 (fingeravtrykk av viste oppgåver).
 */
(function () {
  "use strict";
  if (typeof window.__check !== "function" || typeof DATA === "undefined") return;

  /* ------------------------------------------------------------ hjelparar */
  var R = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var pick = function (arr) { return arr[R(0, arr.length - 1)]; };
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function rnd(x) { return Math.round(x * 1e6) / 1e6; }
  function n(x) { x = rnd(x); return (x < 0 ? "−" : "") + String(Math.abs(x)).replace(".", ","); }
  function ty(x) { return String(rnd(x)).replace(".", ","); }
  function V(s) { return "<i>" + s + "</i>"; }
  var X = V("x");
  function fr(a, b) { return '<span class="ovf"><span>' + a + "</span><span>" + b + "</span></span>"; }
  function sq(s) { return s + "<sup>2</sup>"; }
  function cu(s) { return s + "<sup>3</sup>"; }
  function red(p, q) { var g = gcd(p, q) || 1; if (q < 0) g = -g; return [p / g, q / g]; }
  function frv(p, q) { var r = red(p, q); return r[1] === 1 ? n(r[0]) : (r[0] < 0 ? "−" : "") + fr(Math.abs(r[0]), r[1]); }
  function num(x, extra) { var c = { t: "num", v: String(rnd(x)) }; for (var k in extra || {}) c[k] = extra[k]; return c; }
  function frac(p, q, reduced) { var r = red(p, q); if (r[1] === 1) return num(r[0]); return { t: "frac", v: r[0] + "/" + r[1], reduced: !!reduced }; }
  function fty(p, q) { var r = red(p, q); return r[1] === 1 ? String(r[0]) : r[0] + "/" + r[1]; }
  function term(c, v, first) {
    if (c === 0) return "";
    var a = Math.abs(c), s = (a === 1 && v ? "" : n(a)) + (v || "");
    return first ? (c < 0 ? "−" : "") + s : (c < 0 ? " − " : " + ") + s;
  }
  function lin(a, b, v) { return term(a, v || X, true) + term(b, "", false); }
  function tyLin(a, b, v) { v = v || "x"; var s = (a === 1 ? "" : a === -1 ? "-" : a) + v; if (b) s += (b > 0 ? "+" : "") + b; return s; }
  function dec(h) { return n(h / 100); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function choice(opts, correct, ans) {
    var o = opts.slice(), right = o[correct], s = shuffle(o.map(function (x, i) { return i; }));
    var oo = s.map(function (i) { return o[i]; });
    return { c: { t: "choice", oh: oo, k: oo.indexOf(right) }, ty: oo.indexOf(right), a: ans || right };
  }
  function mk(q, m, a, c, t, how, extra) { var o = { q: q, m: m, a: a, c: c, ty: t, how: how }; for (var k in extra || {}) o[k] = extra[k]; return o; }

  /* ------------------------------------------------------------ generatorar */
  var G = {};

  // Kapittel 1 – Talforståing og negative tal
  G["1.1"] = function () { var a = R(3, 14), b = R(2, 16); return mk("Rekn ut uttrykket.", "−" + a + " + " + b, n(b - a), num(b - a), ty(b - a), "Start på −" + a + " og gå " + b + " steg mot høgre."); };
  G["1.2"] = function () { var a = R(2, 12), b = R(2, 12); return mk("Rekn ut uttrykket.", "−" + a + " − " + b, n(-a - b), num(-a - b), ty(-a - b), "Start på −" + a + " og gå " + b + " steg mot venstre."); };
  G["1.3"] = function () { var a = R(2, 12), b = R(2, 12); return mk("Rekn ut uttrykket.", a + " − (−" + b + ")", n(a + b), num(a + b), ty(a + b), "Å trekkje frå −" + b + " er det same som å leggje til " + b + ".", { w: [[a - b, "To minusteikn etter kvarandre gir pluss: å trekkje frå eit negativt tal er det same som å leggje til."]] }); };
  G["1.4"] = function () { var a = R(1, 8), b = a + R(1, 7), ch = choice(["−" + a, "−" + b], 0);
    return mk("Kva tal er størst?", "−" + a + "  eller  −" + b, ch.a, ch.c, ch.ty, "−" + a + " ligg lengre til høgre på tallinja enn −" + b + "."); };
  G["1.5"] = function () { var a = R(8, 30), b = R(2, 6), c = R(2, 6), r = a - b * c;
    return mk("Bruk reknerekkjefølgja.", a + " − " + b + " · " + c, n(r), num(r), ty(r), "Rekn " + b + " · " + c + " = " + b * c + " først, deretter " + a + " − " + b * c + ".", { w: [[(a - b) * c, "Du har rekna minus før gonging. Gonging kjem først."]] }); };
  G["1.6"] = function () { var a = R(8, 20), b = R(2, 7), c = R(2, 6), r = (a - b) * c;
    return mk("Bruk reknerekkjefølgja.", "(" + a + " − " + b + ") · " + c, n(r), num(r), ty(r), "Rekn parentesen først: " + a + " − " + b + " = " + (a - b) + ", og gong med " + c + ".", { w: [[a - b * c, "Parentesen skal reknast først."]] }); };
  G["1.7"] = function () { var a = R(2, 14), b = R(3, 18), r = b - a;
    return mk("Temperaturen er −" + a + " °C og stig med " + b + " gradar. Finn ny temperatur.", "−" + a + " + " + b, n(r) + " °C", num(r), ty(r), "Temperaturen aukar: −" + a + " + " + b + " = " + n(r) + "."); };

  // Kapittel 2 – Desimaltal og overslag
  G["2.1"] = function () { var d = R(3, 9), h = (d - 1) * 10 + R(1, 9), ch = choice(["0," + d, "0," + h], 0);
    return mk("Kva tal er størst?", "0," + d + "  eller  0," + h, ch.a, ch.c, ch.ty, "Skriv 0," + d + " som 0," + d + "0 og samanlikn hundredelane."); };
  G["2.2"] = function () { var x; do { x = R(101, 999); } while (x % 10 === 0); var y = R(1, 9) * 10;
    return mk("Legg saman.", dec(x) + " + " + dec(y), dec(x + y), num((x + y) / 100), ty((x + y) / 100), "Skriv " + dec(y) + " som " + n(y / 100).replace(/,(\d)$/, ",$10") + " og still komma under komma."); };
  G["2.3"] = function () { var N = R(3, 9), y; do { y = R(101, N * 100 - 1); } while (y % 10 === 0);
    return mk("Trekk frå.", N + " − " + dec(y), dec(N * 100 - y), num(N - y / 100), ty(N - y / 100), "Skriv " + N + " som " + N + ",00 og trekk frå " + dec(y) + "."); };
  G["2.4"] = function () { var a = R(2, 9), b = R(2, 9);
    return mk("Gong saman.", "0," + a + " · 0," + b, dec(a * b), num(a * b / 100), ty(a * b / 100), "Tidelar gonger tidelar gir hundredelar: " + a + " · " + b + " = " + a * b + " hundredelar."); };
  G["2.5"] = function () { var c = R(2, 9), r = R(2, 9);
    return mk("Del.", n(r * c / 10) + " : 0," + c, n(r), num(r), ty(r), "Gong begge tala med 10: " + r * c + " : " + c + " = " + r + "."); };
  G["2.6"] = function () { var h; do { h = R(1001, 9999); } while (h % 10 === 0); var r = Math.floor((h + 5) / 10) / 10;
    return mk("Rund av til éin desimal.", dec(h), n(r), num(r), ty(r), "Sjå på hundredelen (" + (h % 10) + "): " + (h % 10 >= 5 ? "rund tidelen opp." : "tidelen blir ståande.")); };
  G["2.7"] = function () { var p = R(9, 49), k = R(2, 5), r = k * (p * 100 + 90) / 100;
    return mk("Ei vare kostar " + p + ",90 kr. Finn totalprisen for " + k + " varer.", k + " · " + p + ",90", n(r) + " kr", num(r), ty(r), "Gong " + p + ",90 med " + k + ". Overslag: " + k + " · " + (p + 1) + " = " + k * (p + 1) + "."); };

  // Kapittel 3 – Brøk
  G["3.1"] = function () { var q = R(3, 9), p; do { p = R(1, q - 1); } while (gcd(p, q) !== 1); var k = R(2, 6);
    return mk("Forkort brøken så langt det går.", fr(k * p, k * q), fr(p, q), frac(p, q, true), p + "/" + q, "Del teljar og nemnar på " + k + "."); };
  G["3.2"] = function () { var b = R(2, 8), a = R(1, b - 1), k = R(2, 6);
    return mk("Kva skal stå i staden for spørsmålsteiknet?", fr(a, b) + " = " + fr("?", b * k), fr(a * k, b * k),
      { t: "any", a: [num(a * k), { t: "frac", v: a * k + "/" + b * k, exact: true }] }, String(a * k), "Nemnaren blir gonga med " + k + ". Gjer det same med teljaren: " + a + " · " + k + " = " + a * k + "."); };
  G["3.3"] = function () { var a, b, c, d; do { b = R(2, 9); a = R(1, b - 1); d = R(2, 9); c = R(1, d - 1); } while (a * d === b * c || b === d);
    var big = a / b > c / d, ch = choice([fr(a, b), fr(c, d)], big ? 0 : 1); var L = b * d / gcd(b, d);
    return mk("Kva brøk er størst?", fr(a, b) + "  eller  " + fr(c, d), ch.a, ch.c, ch.ty, "Bruk felles nemnar " + L + ": " + fr(a * L / b, L) + " og " + fr(c * L / d, L) + "."); };
  G["3.4"] = function () { var h = pick([5, 10, 20, 25, 40, 50, 60, 75, 80]), r = red(h, 100);
    return mk("Skriv som brøk i enklaste form.", dec(h), fr(r[0], r[1]), frac(h, 100, true), r[0] + "/" + r[1], dec(h) + " = " + fr(h, 100) + ". Forkort med " + gcd(h, 100) + "."); };
  G["3.5"] = function () { var hund = Math.random() < 0.4, k = hund ? R(1, 99) : R(1, 9); if (hund && k % 10 === 0) k += 1; var d = hund ? 100 : 10;
    return mk("Skriv som desimaltal.", fr(k, d), n(k / d), num(k / d, { nofrac: true }), ty(k / d), hund ? "Hundredelar: to sifre etter komma." : "Tidelar: eitt siffer etter komma."); };
  G["3.6"] = function () { var b = R(3, 8), a = R(1, b - 1), N = b * R(3, 12), r = a * N / b;
    return mk("Finn delen av heilskapen.", fr(a, b) + " · " + N, n(r), num(r), ty(r), "Del " + N + " i " + b + " like delar (" + N / b + ") og ta " + a + " av dei."); };
  G["3.8"] = function () { var p = pick([[1, 2], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10]]), r = 10 * p[0] / p[1];
    return mk("Ei flaske inneheld " + p[0] + "/" + p[1] + " liter. Gjer om til desiliter.", fr(p[0], p[1]) + " L", n(r) + " dl", num(r), ty(r), "Ein liter er 10 dl. " + fr(p[0], p[1]) + " av 10 er " + n(r) + "."); };

  // Kapittel 4 – Brøkrekning
  G["4.1"] = function () { var d = R(5, 12), a = R(1, d - 2), b = R(1, d - 1 - a);
    return mk("Legg saman brøkane.", fr(a, d) + " + " + fr(b, d), frv(a + b, d), frac(a + b, d), fty(a + b, d), "Nemnarane er like, så legg saman teljarane: " + fr(a + b, d) + "."); };
  G["4.2"] = function () { var p = pick([[2, 4], [2, 6], [3, 6], [2, 8], [4, 8], [3, 9], [2, 10], [5, 10], [3, 12], [4, 12]]), a = p[0], b = p[1];
    return mk("Legg saman med felles nemnar.", fr(1, a) + " + " + fr(1, b), frv(a + b, a * b), frac(a + b, a * b), fty(a + b, a * b), "Skriv " + fr(1, a) + " som " + fr(b / a, b) + " og legg saman: " + fr(b / a + 1, b) + "."); };
  G["4.3"] = function () { var b = R(2, 5), k = R(2, 3), d = b * k, a, c; do { a = R(1, d - 1); c = R(1, b - 1); } while (a * b <= c * d);
    var p = a - c * k; return mk("Trekk frå.", fr(a, d) + " − " + fr(c, b), frv(p, d), frac(p, d), fty(p, d), "Skriv " + fr(c, b) + " som " + fr(c * k, d) + " og trekk frå: " + fr(p, d) + "."); };
  G["4.4"] = function () { var b = R(2, 7), a = R(1, b - 1), d = R(2, 7), c = R(1, d - 1);
    return mk("Gong brøkane.", fr(a, b) + " · " + fr(c, d), frv(a * c, b * d), frac(a * c, b * d), fty(a * c, b * d), "Teljar · teljar og nemnar · nemnar: " + fr(a * c, b * d) + ". Forkort om du kan."); };
  G["4.5"] = function () { var b = R(2, 7), a = R(1, b - 1), d = R(2, 7), c = R(1, d - 1);
    return mk("Del brøkane.", fr(a, b) + " : " + fr(c, d), frv(a * d, b * c), frac(a * d, b * c), fty(a * d, b * c), "Snu den andre brøken og gong: " + fr(a, b) + " · " + fr(d, c) + " = " + fr(a * d, b * c) + "."); };
  G["4.6"] = function () { return G["3.6"](); };
  G["4.7"] = function () { var a = R(3, 8), b; do { b = R(3, 8); } while (b === a); var L = a * b, p = L - b - a;
    return mk("Du et 1/" + a + " av ein pizza, og ein venn et 1/" + b + ". Kor mykje av pizzaen er att?", "1 − " + fr(1, a) + " − " + fr(1, b), frv(p, L), frac(p, L), fty(p, L),
      "Felles nemnar " + L + ": de åt " + fr(b + a, L) + ". Att: " + fr(p, L) + "."); };
  G["4.8"] = function () { var a = R(1, 3), b = R(a + 1, 6), c = R(1, 3), d; do { d = R(c + 1, 7); } while (d === b);
    return mk("Nokon har rekna slik. Finn rett svar.", fr(a, b) + " + " + fr(c, d) + " ≠ " + fr(a + c, b + d), frv(a * d + b * c, b * d), frac(a * d + b * c, b * d), fty(a * d + b * c, b * d),
      "Nemnarane må vere like før teljarane kan leggjast saman. Felles nemnar " + b * d + "."); };

  // Kapittel 5 – Prosent
  G["5.1"] = function () { var p = R(1, 99); return mk("Skriv som desimaltal.", p + " %", dec(p), num(p / 100, { nopct: true }), ty(p / 100), "Del prosenttalet på 100."); };
  G["5.2"] = function () { var p = R(2, 95); return mk("Skriv som prosent.", dec(p), p + " %", num(p), String(p), "Gong desimaltalet med 100."); };
  G["5.3"] = function () { var p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), N = 20 * R(2, 30), r = p * N / 100;
    return mk("Finn " + p + " % av " + N + ".", p + " % · " + N, n(r), num(r), ty(r), "Rekn " + dec(p) + " · " + N + ". Kontroll: 10 % av " + N + " er " + n(N / 10) + "."); };
  G["5.4"] = function () { var N = 100 * R(2, 15), p = pick([10, 15, 20, 25, 30, 40, 50]), r = N * (100 - p) / 100;
    return mk("Ei vare kostar " + N + " kr. Finn ny pris etter " + p + " % rabatt.", N + " kr,  −" + p + " %", n(r) + " kr", num(r), ty(r), "Rabatten er " + n(N * p / 100) + " kr. " + N + " − " + n(N * p / 100) + " = " + n(r) + ".", { w: [[N * p / 100, "Det du fann, er rabatten. Spørsmålet er kva vara kostar etter rabatten."], [N * (100 + p) / 100, "Rabatt skal trekkjast frå, ikkje leggjast til."]] }); };
  G["5.5"] = function () { var b, a, r; do { b = pick([20, 25, 40, 50]); a = R(1, b - 1); r = a * 100 / b; } while (r % 1);
    return mk(a + " av " + b + " elevar. Finn delen som prosent.", fr(a, b) + " · 100 %", r + " %", num(r), String(r), "Del " + a + " på " + b + " og gong med 100."); };
  G["5.6"] = function () { var p1 = R(5, 40), p2 = p1 + R(2, 15);
    return mk("Ein del auka frå " + p1 + " % til " + p2 + " %. Finn endringa i prosentpoeng.", p2 + " % − " + p1 + " %", (p2 - p1) + " prosentpoeng", num(p2 - p1), String(p2 - p1), "Prosentpoeng er differansen mellom prosenttala.", { w: [[(p2 - p1) * 100 / p1, "Det er prosentvis auke. Prosentpoeng er berre differansen mellom prosenttala."]] }); };
  G["5.7"] = function () { var A, q; do { A = pick([50, 80, 100, 200, 250, 400, 500]); q = pick([5, 10, 20, 25, 40, 50]); } while ((A * q) % 100);
    var B = A * (100 + q) / 100; return mk("Prisen auka frå " + A + " kr til " + B + " kr. Finn prosentvis auke.", fr(B + " − " + A, A) + " · 100 %", q + " %", num(q), String(q), "Auken er " + (B - A) + " kr. Del på startverdien " + A + ".", { w: [[(B - A) * 100 / B, "Du har delt på den nye prisen. Prosentvis endring skal reknast av startverdien."]] }); };

  // Kapittel 6 – Forhold, fart og einingar
  G["6.1"] = function () { var a = R(1, 5), b; do { b = R(1, 5); } while (b === a); var k = R(2, 8), T = (a + b) * k;
    return mk("Forholdet mellom jenter og gutar i ein klasse er " + a + " : " + b + ". Det er " + T + " elevar. Finn talet på jenter.", a + " : " + b + ",  " + T, String(a * k), num(a * k), String(a * k), (a + b) + " forholdsdelar gir " + k + " per del. Jentene er " + a + " delar."); };
  G["6.2"] = function () { var v = 5 * R(8, 22), t = R(2, 4);
    return mk("Ein bil køyrer " + v * t + " km på " + t + " timar. Finn gjennomsnittsfarten.", fr(v * t + " km", t + " t"), v + " km/t", num(v), String(v), "Fart er strekning delt på tid."); };
  G["6.3"] = function () { var m = pick([15, 30, 45, 75, 90, 105, 120, 135, 150]);
    return mk("Gjer om til timar.", m + " min", n(m / 60) + " t", num(m / 60), ty(m / 60), "Del på 60, sidan ein time har 60 minutt."); };
  G["6.4"] = function () { var h = R(11, 99); return mk("Gjer om til meter.", n(h / 10) + " km", h * 100 + " m", num(h * 100), String(h * 100), "Gong med 1000."); };
  G["6.5"] = function () { var v, m; do { v = pick([6, 8, 9, 10, 12, 15, 18]); m = pick([10, 20, 30, 40, 60]); } while ((v * m) % 60 || v * m / 60 < 2);
    var d = v * m / 60; return mk("Du spring " + d + " km på " + m + " minutt. Finn farten i km/t.", fr(d + " km", m + " min"), v + " km/t", num(v), String(v), m + " minutt er " + fr(m, 60) + " time. " + d + " : " + fr(m, 60) + " = " + v + ".", { w: [[d / m, "Det er kilometer per minutt. Gjer om tida til timar før du deler."], [m / d, "Det er tempo i minutt per kilometer, ikkje fart i km/t."]] }); };
  G["6.6"] = function () { var p = pick([2, 4, 5]), q; do { q = pick([3, 6, 8, 10]); } while (q === p); var per = 5 * R(5, 20);
    return mk("Ei oppskrift for " + p + " personar brukar " + per * p + " g mjøl. Kor mykje treng du til " + q + " personar?", per * p + " g · " + fr(q, p), per * q + " g", num(per * q), String(per * q), "Éin person treng " + per + " g. Gong med " + q + "."); };
  G["6.7"] = function () { var v, m; do { v = pick([12, 15, 18, 20, 24, 30]); m = pick([10, 15, 20, 30, 40, 45]); } while ((v * m) % 60);
    var d = v * m / 60; return mk("Du syklar i " + v + " km/t i " + m + " minutt. Finn strekninga.", v + " km/t,  " + m + " min", d + " km", num(d), String(d), m + " minutt er " + fr(m, 60) + " time. " + v + " · " + fr(m, 60) + " = " + d + "."); };

  // Kapittel 7 – Algebra
  G["7.1"] = function () { var a = R(2, 9), b = R(1, 12), x = R(2, 6), r = a * x + b;
    return mk("Set inn variabelverdien og rekn ut.", lin(a, b) + ",  " + X + " = " + x, String(r), num(r), String(r), "Set inn " + x + " for x: " + a + " · " + x + " + " + b + "."); };
  G["7.2"] = function () { var a = R(2, 9), b = R(2, 9);
    return mk("Samle like ledd.", a + X + " + " + b + X, (a + b) + X, { t: "expr", v: (a + b) + "x", maxVar: 1 }, (a + b) + "x", "Legg saman koeffisientane " + a + " og " + b + "."); };
  G["7.3"] = function () { var a = R(4, 9), b = R(1, a - 1), c = R(1, 9), A = V("a");
    return mk("Samle like ledd.", a + A + " − " + b + A + " + " + c, lin(a - b, c, A), { t: "expr", v: tyLin(a - b, c, "a"), maxVar: 1 }, tyLin(a - b, c, "a"), "Trekk saman a-ledda. Konstanten blir ståande."); };
  G["7.4"] = function () { var k = R(2, 9), m = R(1, 9);
    return mk("Opne parentesen.", k + "(" + X + " + " + m + ")", lin(k, k * m), { t: "expr", v: tyLin(k, k * m), noParen: true }, tyLin(k, k * m), "Gong " + k + " med både x og " + m + "."); };
  G["7.5"] = function () { var k = R(2, 6), a = R(2, 5), m = R(1, 9);
    return mk("Opne parentesen.", k + "(" + a + X + " − " + m + ")", lin(k * a, -k * m), { t: "expr", v: tyLin(k * a, -k * m), noParen: true }, tyLin(k * a, -k * m), "Gong " + k + " med begge ledda, også det negative."); };
  G["7.6"] = function () { var a = R(3, 9), c = R(1, a - 1), b = R(1, 9), d = R(1, 9);
    return mk("Forenkle uttrykket.", a + X + " + " + b + " − " + term(c, X, true) + " + " + d, lin(a - c, b + d), { t: "expr", v: tyLin(a - c, b + d), maxVar: 1 }, tyLin(a - c, b + d), "Samle x-ledda og tala kvar for seg."); };
  G["7.7"] = function () { var k = R(2, 6), g = 10 * R(2, 9);
    return mk("Ein billett kostar x kr, og det kjem eit fast gebyr på " + g + " kr. Skriv eit uttrykk for prisen på " + k + " billettar med gebyr.", k + " billettar + gebyr", lin(k, g), { t: "expr", v: tyLin(k, g) }, tyLin(k, g), k + " billettar kostar " + k + "x. Legg til gebyret."); };
  G["7.8"] = function () { var k = R(2, 9), m = R(2, 9);
    return mk("Nokon har rekna slik. Skriv rett svar.", k + "(" + X + " + " + m + ") ≠ " + k + X + " + " + m, lin(k, k * m), { t: "expr", v: tyLin(k, k * m), noParen: true }, tyLin(k, k * m), "Talet " + k + " må gongast med både x og " + m + "."); };

  // Kapittel 8 – Likningar og ulikskapar
  function xs(v) { return { t: "num", v: String(v), var: "x" }; }
  G["8.1"] = function () { var x = R(2, 20), a = R(2, 15); return mk("Løys likninga.", X + " + " + a + " = " + (x + a), X + " = " + x, xs(x), "x=" + x, "Trekk frå " + a + " på begge sider."); };
  G["8.2"] = function () { var a = R(2, 9), x = R(2, 12); return mk("Løys likninga.", a + X + " = " + a * x, X + " = " + x, xs(x), "x=" + x, "Del begge sider på " + a + "."); };
  G["8.3"] = function () { var a = R(2, 9), x = R(1, 10), b = R(1, 15);
    return mk("Løys likninga.", a + X + " + " + b + " = " + (a * x + b), X + " = " + x, xs(x), "x=" + x, "Trekk frå " + b + ", og del deretter på " + a + "."); };
  G["8.4"] = function () { var x, c, a, b, d; do { x = R(1, 8); c = R(1, 4); a = c + R(1, 5); b = R(1, 9); d = a * x - b - c * x; } while (d <= 0);
    return mk("Løys likninga.", a + X + " − " + b + " = " + term(c, X, true) + " + " + d, X + " = " + x, xs(x), "x=" + x, "Samle x-ledda på venstre side og tala på høgre: " + (a - c) + "x = " + (d + b) + "."); };
  G["8.5"] = function () { var a = R(2, 6), x = a * R(1, 8), b = R(1, 9), c = x / a + b;
    return mk("Løys likninga.", fr(X, a) + " + " + b + " = " + c, X + " = " + x, xs(x), "x=" + x, "Trekk frå " + b + " og gong med " + a + "."); };
  G["8.6"] = function () { var a = R(2, 9), b = a + R(1, 12), op = pick(["<", ">"]), s = op === "<" ? "&lt;" : "&gt;";
    return mk("Løys ulikskapen.", X + " + " + a + " " + s + " " + b, X + " " + s + " " + (b - a), { t: "ineq", v: "x" + op + (b - a) }, "x" + op + (b - a), "Trekk frå " + a + " på begge sider."); };
  G["8.7"] = function () { var F = 10 * R(2, 10), p = 10 * R(1, 5), x = R(3, 12), T = F + p * x;
    return mk("Ei ordning kostar " + F + " kr i fast pris og " + p + " kr per tur. Du betalte " + T + " kr. Finn talet på turar.", F + " + " + p + X + " = " + T, X + " = " + x, xs(x), "x=" + x, "Trekk frå " + F + " og del på " + p + "."); };
  G["8.8"] = function () { var a = R(2, 6), b = R(1, 9), c = R(1, 6), yes = Math.random() < 0.5, d = a * c + b + (yes ? 0 : pick([-2, -1, 1, 2]));
    var ch = choice(["Ja, det er ei løysing", "Nei, det er ikkje ei løysing"], yes ? 0 : 1);
    return mk("Kontroller om " + X + " = " + c + " er ei løysing av likninga.", a + X + " + " + b + " = " + d + ",  " + X + " = " + c, ch.a, ch.c, ch.ty,
      "Venstre side blir " + a + " · " + c + " + " + b + " = " + (a * c + b) + (yes ? ", som er lik høgre side." : ", ikkje " + d + ".")); };

  // Kapittel 9 – Funksjonar
  function nz(a, b) { var v; do { v = R(a, b); } while (!v); return v; }
  G["9.1"] = function () { var a = R(2, 6), b = nz(-5, 9), x = R(1, 6), r = a * x + b;
    return mk("Finn funksjonsverdien.", V("y") + " = " + lin(a, b) + ",  " + X + " = " + x, String(r), { t: "num", v: String(r), var: "y" }, String(r), "Set inn x = " + x + ": " + a + " · " + x + (b < 0 ? " − " + -b : " + " + b) + "."); };
  G["9.2"] = function () { var a = nz(-6, 6), b = nz(-9, 12);
    return mk("Finn startverdien.", V("y") + " = " + lin(a, b), n(b), { t: "num", v: String(b), var: "y" }, String(b), "Startverdien er verdien når x = 0: konstantleddet."); };
  G["9.3"] = function () { var a = nz(-6, 6), b = nz(-9, 12);
    return mk("Finn stigingstalet.", V("y") + " = " + lin(a, b), n(a), { t: "num", v: String(a), var: "a" }, String(a), "Koeffisienten framfor x viser endringa per x-eining."); };
  G["9.4"] = function () { var a = R(1, 4), b = nz(-3, 6), v = [b, a + b, 2 * a + b];
    return mk("Lag verditabell: finn y for x = 0, 1 og 2.", V("y") + " = " + lin(a, b) + ",  " + X + " = 0, 1, 2", v.map(n).join(",  "),
      { t: "list", v: v.map(String), labels: ["x = 0", "x = 1", "x = 2"] }, v.map(String), "Set inn x = 0, 1 og 2 i tur og orden."); };
  G["9.5"] = function () { var S = pick([50, 60, 70, 80, 90, 100]), p = pick([10, 12, 14, 15, 16, 18, 20]);
    return mk("Ein taxi kostar " + S + " kr i startpris og " + p + " kr per kilometer. Skriv kostnadsfunksjonen.", V("y") + " = ?", V("y") + " = " + lin(p, S), { t: "expr", v: tyLin(p, S) }, "y=" + tyLin(p, S), S + " er startverdien og " + p + " er stigingstalet."); };
  G["9.6"] = function () { var S = pick([50, 60, 70, 80, 90, 100]), p = pick([10, 12, 14, 15, 16, 18, 20]), d = R(3, 15), r = S + p * d;
    return mk("Ein taxi kostar " + S + " kr i startpris og " + p + " kr per kilometer. Finn prisen for " + d + " km.", V("y") + " = " + lin(p, S) + ",  " + X + " = " + d, r + " kr", num(r), String(r), "Set inn x = " + d + ": " + S + " + " + p + " · " + d + "."); };
  G["9.7"] = function () { var a = nz(-4, 4), x1 = R(0, 3), dx = R(1, 3), y1 = R(-2, 6), x2 = x1 + dx, y2 = y1 + a * dx;
    return mk("Finn stigingstalet mellom punkta.", "(" + x1 + ", " + n(y1) + ")  og  (" + x2 + ", " + n(y2) + ")", n(a), num(a), String(a), "Endring i y (" + n(y2 - y1) + ") delt på endring i x (" + dx + ")."); };

  // Kapittel 10 – Geometri
  G["10.1"] = function () { var l = R(3, 12), b = R(2, l); return mk("Eit rektangel er " + l + " cm langt og " + b + " cm breitt. Finn arealet.", "l = " + l + " cm,  b = " + b + " cm", l * b + " cm²", num(l * b), String(l * b), "Areal = lengd · breidd.", { w: [[2 * (l + b), "Det er omkrinsen. Areal er lengd gonger breidd."]] }); };
  G["10.2"] = function () { var l = R(3, 12), b = R(2, l); return mk("Eit rektangel er " + l + " cm langt og " + b + " cm breitt. Finn omkrinsen.", "l = " + l + " cm,  b = " + b + " cm", 2 * (l + b) + " cm", num(2 * (l + b)), String(2 * (l + b)), "Legg saman alle fire sidene: 2 · (" + l + " + " + b + ").", { w: [[l * b, "Det er arealet. Omkrins er lengda rundt: alle fire sidene."], [l + b, "Du har berre teke to av sidene. Omkrinsen er alle fire."]] }); };
  G["10.3"] = function () { var g, h; do { g = R(3, 14); h = R(2, 12); } while ((g * h) % 2);
    return mk("Ein trekant har grunnlinje " + g + " cm og høgd " + h + " cm. Finn arealet.", "g = " + g + " cm,  h = " + h + " cm", g * h / 2 + " cm²", num(g * h / 2), String(g * h / 2), "Gong grunnlinje med høgd og del på 2.", { w: [[g * h, "Hugs å dele på 2: ein trekant er halvparten av eit rektangel."]] }); };
  G["10.4"] = function () { var a = R(2, 9), b = R(2, 9), c = R(2, 9); return mk("Eit rett prisme er " + a + " cm × " + b + " cm × " + c + " cm. Finn volumet.", a + " cm,  " + b + " cm,  " + c + " cm", a * b * c + " cm³", num(a * b * c), String(a * b * c), "Gong alle tre dimensjonane."); };
  function triple() { var t = pick([[3, 4, 5], [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = t[0] === 3 ? R(1, 4) : 1; return [t[0] * k, t[1] * k, t[2] * k]; }
  G["10.5"] = function () { var t = triple(); return mk("Ein rettvinkla trekant har katetar " + t[0] + " cm og " + t[1] + " cm. Finn hypotenusen.", sq(t[0]) + " + " + sq(t[1]) + " = " + sq(V("c")), t[2] + " cm", num(t[2]), String(t[2]),
    sq(t[0]) + " + " + sq(t[1]) + " = " + (t[0] * t[0] + t[1] * t[1]) + ". Kvadratrota er " + t[2] + ".", { w: [[t[0] + t[1], "Du har lagt saman katetane. Bruk Pytagoras: kvadrer sidene først."], [t[2] * t[2], "Det er c². Ta kvadratrota."]] }); };
  G["10.6"] = function () { var t = triple(), i = R(0, 1), known = t[1 - i], miss = t[i];
    return mk("Hypotenusen er " + t[2] + " cm og den eine kateten " + known + " cm. Finn den manglande kateten.", sq(V("a")) + " + " + sq(known) + " = " + sq(t[2]), miss + " cm", num(miss), String(miss),
      sq(t[2]) + " − " + sq(known) + " = " + miss * miss + ". Kvadratrota er " + miss + "."); };
  G["10.7"] = function () { var N = pick([500, 1000, 2000, 5000]), c = R(2, 9), m = c * N / 100;
    return mk("Kartet har målestokk 1 : " + N + ". Avstanden på kartet er " + c + " cm. Finn verkeleg avstand i meter.", "1 : " + N + ",  " + c + " cm", n(m) + " m", num(m), ty(m), c + " cm på kartet er " + c * N + " cm i røynda, altså " + n(m) + " m."); };

  // Kapittel 11 – Statistikk og sannsyn
  G["11.1"] = function () { var k = R(3, 5), a = [], s = 0; for (var i = 0; i < k; i++) { a.push(R(1, 15)); s += a[i]; } a[k - 1] += (k - s % k) % k; s = a.reduce(function (x, y) { return x + y; }, 0);
    return mk("Finn gjennomsnittet.", a.join(",  "), String(s / k), num(s / k), String(s / k), "Summen er " + s + ". Del på " + k + "."); };
  G["11.2"] = function () { var a = []; for (var i = 0; i < 5; i++) a.push(R(1, 20)); var s = a.slice().sort(function (x, y) { return x - y; });
    return mk("Finn medianen.", a.join(",  "), String(s[2]), num(s[2]), String(s[2]), "Sorter: " + s.join(", ") + ". Midten er " + s[2] + ".", { w: [[a[2], "Du har teke det midtarste talet utan å sortere først."]] }); };
  G["11.3"] = function () { var v = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), a = shuffle([v[0], v[0], v[0], v[1], v[1], v[2]]);
    return mk("Finn typetalet.", a.join(",  "), String(v[0]), num(v[0]), String(v[0]), v[0] + " kjem tre gonger og er vanlegast."); };
  G["11.4"] = function () { var a = []; for (var i = 0; i < R(4, 6); i++) a.push(R(1, 25)); var mx = Math.max.apply(null, a), mn = Math.min.apply(null, a);
    return mk("Finn variasjonsbreidda.", a.join(",  "), String(mx - mn), num(mx - mn), String(mx - mn), "Største minus minste: " + mx + " − " + mn + "."); };
  G["11.5"] = function () { var k = R(2, 6); return mk("Du kastar ein vanleg terning. Finn sannsynet for å få " + k + " eller meir.", "P(" + k + " eller meir)", frv(7 - k, 6), frac(7 - k, 6), fty(7 - k, 6),
    (7 - k) + " av 6 sider er gunstige.", { h: "Skriv opp dei gunstige utfalla og tel dei." }); };
  G["11.6"] = function () { var e = pick([["oddetal", 3, "1, 3 og 5"], ["eit tal som er deleleg med 3", 2, "3 og 6"], ["eit tal mindre enn 3", 2, "1 og 2"], ["eit primtal", 3, "2, 3 og 5"], ["partal", 3, "2, 4 og 6"]]);
    return mk("Finn sannsynet for å få " + e[0] + " på ein terning.", "P(" + e[0] + ")", frv(e[1], 6), frac(e[1], 6), fty(e[1], 6), "Gunstige utfall: " + e[2] + ". " + e[1] + " av 6.", { h: "Skriv opp dei gunstige utfalla og tel dei." }); };
  G["11.7"] = function () { var t = R(4, 12), b = R(1, t - 1);
    return mk("I ein pose er det " + t + " kuler. " + b + " av dei er blå. Finn sannsynet for å trekkje ei blå kule.", "P(blå)", frv(b, t), frac(b, t), fty(b, t), b + " gunstige av " + t + " moglege.", { h: "Kor mange er blå, og kor mange er det totalt?" }); };

  // Kapittel 12 – Vekstfaktor
  G["12.1"] = function () { var p = R(2, 30); return mk("Finn vekstfaktoren ved " + p + " % auke.", "1 + " + dec(p), n(1 + p / 100), num(1 + p / 100, { nopct: true }), ty(1 + p / 100), "Ved auke legg du prosenten (som desimaltal) til 1."); };
  G["12.2"] = function () { var p = R(2, 40); return mk("Finn vekstfaktoren ved " + p + " % nedgang.", "1 − " + dec(p), n(1 - p / 100), num(1 - p / 100, { nopct: true }), ty(1 - p / 100), "Ved nedgang trekkjer du prosenten frå 1."); };
  G["12.3"] = function () { var N = 100 * R(2, 20), p = R(2, 25), r = N * (100 + p) / 100;
    return mk(N + " kr aukar med " + p + " %. Finn ny verdi.", N + " · " + n(1 + p / 100), n(r) + " kr", num(r), ty(r), "Gong " + N + " med vekstfaktoren " + n(1 + p / 100) + "."); };
  G["12.4"] = function () { var N = 100 * R(2, 20), p = R(5, 40), r = N * (100 - p) / 100;
    return mk(N + " kr minkar med " + p + " %. Finn ny verdi.", N + " · " + n(1 - p / 100), n(r) + " kr", num(r), ty(r), "Gong " + N + " med vekstfaktoren " + n(1 - p / 100) + "."); };
  G["12.5"] = function () { var N = 1000 * R(1, 5), p = pick([5, 10, 20]), r = N * (100 + p) * (100 + p) / 10000;
    return mk(N + " kr aukar med " + p + " % to år på rad. Finn ny verdi.", N + " · " + sq(n(1 + p / 100)), n(r) + " kr", num(r), ty(r), "Gong med " + n(1 + p / 100) + " to gonger. Andre auke blir rekna av den nye verdien.", { w: [[N * (100 + 2 * p) / 100, "Du har lagt til " + p + " % av startverdien to gonger. Andre året blir rekna av den nye verdien."]] }); };
  G["12.6"] = function () { var A = pick([200, 400, 500, 800, 1000]), q = pick([10, 20, 25, 40, 50]), B = A * (100 - q) / 100;
    return mk("Ein pris går frå " + A + " kr til " + B + " kr. Finn prosentvis nedgang.", fr(A + " − " + B, A) + " · 100 %", q + " %", num(q), String(q), "Fallet er " + (A - B) + " kr. Del på opphavleg pris " + A + "."); };
  G["12.8"] = function () { var p = pick([10, 20, 25, 30, 40, 50]), r = (100 + p) * (100 - p) / 10000;
    return mk("Ein pris aukar med " + p + " % og minkar så med " + p + " %. Finn samla vekstfaktor.", "+" + p + " %,  −" + p + " %", n(r), num(r, { nopct: true }), ty(r),
      n(1 + p / 100) + " · " + n(1 - p / 100) + " = " + n(r) + ". Prisen endar " + n(p * p / 100) + " % lågare.", { w: [[1, "Endringane nullar ikkje ut kvarandre. Gong faktorane saman."]] }); };

  // Kapittel 13 – Kvadratsetningar og faktorisering
  G["13.1"] = function () { var a = R(1, 9); return mk("Utvid kvadratet.", sq("(" + X + " + " + a + ")"), sq(X) + " + " + 2 * a + X + " + " + a * a,
    { t: "expr", v: "x^2+" + 2 * a + "x+" + a * a, noParen: true }, "x²+" + 2 * a + "x+" + a * a, "Første kvadratsetning: x² + 2 · " + a + " · x + " + a + "²."); };
  G["13.2"] = function () { var a = R(1, 9); return mk("Utvid kvadratet.", sq("(" + X + " − " + a + ")"), sq(X) + " − " + 2 * a + X + " + " + a * a,
    { t: "expr", v: "x^2-" + 2 * a + "x+" + a * a, noParen: true }, "x²-" + 2 * a + "x+" + a * a, "Andre kvadratsetning: midtleddet får minus."); };
  G["13.3"] = function () { var a = R(2, 9); return mk("Faktoriser uttrykket.", sq(X) + " − " + a * a, "(" + X + " − " + a + ")(" + X + " + " + a + ")",
    { t: "expr", v: "(x-" + a + ")(x+" + a + ")", needParen: true }, "(x-" + a + ")(x+" + a + ")", "Konjugatsetninga: " + a * a + " = " + a + "²."); };
  G["13.4"] = function () { var a = R(2, 9); return mk("Forkort uttrykket.", fr(X + " + " + a, sq(X) + " − " + a * a), fr(1, X + " − " + a),
    { t: "expr", v: "1/(x-" + a + ")", forbid: "\\^" }, "1/(x-" + a + ")", "Faktoriser nemnaren til (x − " + a + ")(x + " + a + ") og stryk den felles faktoren. x kan ikkje vere ±" + a + "."); };
  G["13.5"] = function () { var k, m, q, p, C; do { k = R(2, 4); m = R(1, 3); q = R(1, 3); p = R(1, k * (m + q) - 1); C = k * (m + q) - p; } while (C === 1);
    return mk("Forenkle.", k + X + "(" + term(m, X, true) + " + " + term(q, X, true) + ") − " + p + sq(X), C + sq(X), { t: "expr", v: C + "x^2", noParen: true, maxVar: 1 }, C + "x²",
      "Inni parentesen: " + (m + q) + "x. Så " + k + "x · " + (m + q) + "x = " + k * (m + q) + "x², og trekk frå " + p + "x²."); };
  G["13.6"] = function () { var a = R(2, 9);
    return mk("Forenkle uttrykket.", sq("(" + X + " − " + a + ")") + " + " + a * a + " − " + sq(X), "−" + 2 * a + X + " + " + 2 * a * a, { t: "expr", v: "-" + 2 * a + "x+" + 2 * a * a, forbid: "\\^" }, "-" + 2 * a + "x+" + 2 * a * a,
      "Utvid: x² − " + 2 * a + "x + " + a * a + ". Legg til " + a * a + " og trekk frå x²."); };
  G["13.8"] = function () { var mm = R(2, 9), q = R(2, 6), K = mm * q, A = V("a"), B = V("b");
    return mk("Forenkle.", fr(K + A + sq(B), mm + sq(B)), q + A, { t: "expr", v: q + "a", forbid: "b|/" }, q + "a", "Del " + K + " på " + mm + " og stryk b² (b ≠ 0)."); };

  // Kapittel 14 – Skalering
  G["14.1"] = function () { var k = R(2, 5); return mk("Alle lengdene i eit kvadrat blir gonga med " + k + ". Kor mange gonger større blir arealet?", "k = " + k, String(k * k), num(k * k), String(k * k), "To lengder blir skalerte: " + k + " · " + k + " = " + k * k + "."); };
  G["14.2"] = function () { var k = R(2, 5); return mk("Alle lengdene i ein kube blir gonga med " + k + ". Kor mange gonger større blir volumet?", "k = " + k, String(k * k * k), num(k * k * k), String(k * k * k), "Tre lengder blir skalerte: " + k + "³ = " + k * k * k + ".", { w: [[k, "Volumet blir ikkje berre " + k + " gonger større. Alle tre lengdene blir skalerte."], [k * k, "Det er arealfaktoren. Volum har tre dimensjonar: k³."]] }); };
  G["14.3"] = function () { var s = R(2, 12); return mk("Ein kube har side " + s + " cm. Finn overflatearealet.", "s = " + s + " cm", 6 * s * s + " cm²", num(6 * s * s), String(6 * s * s), "Seks sideflater, kvar med areal " + s + "² = " + s * s + "."); };
  G["14.5"] = function () { var a = R(1, 6), b = R(1, 6), s = a + b;
    return mk("Ein kube har side a + b. Bruk a = " + a + " cm og b = " + b + " cm. Finn overflatearealet.", "6" + sq("(" + V("a") + " + " + V("b") + ")"), 6 * s * s + " cm²", num(6 * s * s), String(6 * s * s), "Sida er " + s + " cm. 6 · " + s + "² = " + 6 * s * s + "."); };
  G["14.7"] = function () { var Rr = R(5, 10), r = R(2, Rr - 2), d = Rr * Rr - r * r;
    return mk("Den store sirkelen har radius " + Rr + " cm, den vesle " + r + " cm. Finn det farga arealet mellom dei. Du kan skrive π som «pi».", "R = " + Rr + ",  r = " + r, d + "π cm²", { t: "num", v: d + "*pi", tol: 0.02 }, d + "π",
      "π · " + Rr + "² − π · " + r + "² = " + d + "π ≈ " + n(Math.round(d * Math.PI * 10) / 10) + "."); };
  G["14.8"] = function () { var k = R(2, 5), Rv = V("R"), K = k * k;
    return mk("Uttrykk det farga arealet ved R når den vesle radiusen er R/" + k + ".", "R,  r = " + fr(Rv, k), fr((K - 1) + "π" + sq(Rv), K), { t: "expr", v: (K - 1) + "*pi*R^2/" + K, vars: "R" }, (K - 1) + "πR²/" + K,
      "πR² − π" + sq("(R/" + k + ")") + " = πR² − " + fr("π" + sq(Rv), K) + "."); };

  // Kapittel 15 – Likningssett og samansette sannsyn
  G["15.2"] = function () { var x = R(20, 200), y = R(20, 200), p = R(6, 15), q = R(2, p - 1), T = x + y, S = p * x + q * y;
    return mk("Det vart selt " + T + " varer av to typar. Den eine kostar " + p + " kr, den andre " + q + " kr. Til saman kom det inn " + S + " kr. Finn x (varer til " + p + " kr) og y (varer til " + q + " kr).",
      X + " + " + V("y") + " = " + T + ",  " + p + X + " + " + q + V("y") + " = " + S, X + " = " + x + ",  " + V("y") + " = " + y, { t: "assign", v: { x: String(x), y: String(y) } }, "x=" + x + ", y=" + y,
      "Set y = " + T + " − x inn i prislikninga: " + p + "x + " + q + "(" + T + " − x) = " + S + "."); };
  G["15.3"] = function () { var a = R(2, 4), c = R(2, 4), d = R(1, c - 1), b = 10 * R(5, 20), v = 10 * R(8, 25), S1 = a * b + c * v, S2 = a * b + d * v, Bb = V("b"), Vv = V("v");
    return mk(a + " barnebillettar og " + c + " vaksenbillettar kostar " + S1 + " kr. " + a + " barnebillettar og " + d + " vaksen" + (d === 1 ? "billett" : "billettar") + " kostar " + S2 + " kr. Finn prisane (b = barn, v = vaksen).",
      a + Bb + " + " + c + Vv + " = " + S1 + ",  " + a + Bb + " + " + term(d, Vv, true) + " = " + S2, Bb + " = " + b + ",  " + Vv + " = " + v, { t: "assign", v: { b: String(b), v: String(v) } }, "b=" + b + ", v=" + v,
      "Trekk likningane frå kvarandre: " + (c - d) + "v = " + (S1 - S2) + ". Set inn att for å finne b."); };
  G["15.4"] = function () { var t = R(6, 12), k = R(2, t - 2); return mk("Ei eske har " + t + " kuler, og " + k + " av dei er svarte. Finn sannsynet for å trekkje ei svart kule.", "P(svart)", frv(k, t), frac(k, t), fty(k, t), k + " av " + t + " kuler er svarte."); };
  G["15.5"] = function () { var t = R(5, 10), k = R(2, t - 2); return mk("Du har to esker, kvar med " + t + " kuler der " + k + " er svarte. Du trekkjer éi kule frå kvar. Finn sannsynet for to svarte.", fr(k, t) + " · " + fr(k, t), frv(k * k, t * t), frac(k * k, t * t), fty(k * k, t * t), "Trekka er uavhengige: " + fr(k, t) + " · " + fr(k, t) + "."); };
  G["15.6"] = function () { var t = R(5, 10), k = R(2, t - 2); return mk("Ei eske har " + t + " kuler, og " + k + " er svarte. Du trekkjer to kuler utan tilbakelegging. Finn sannsynet for to svarte.", "P(svart, svart)", frv(k * (k - 1), t * (t - 1)), frac(k * (k - 1), t * (t - 1)), fty(k * (k - 1), t * (t - 1)),
    "Først " + fr(k, t) + ", deretter " + fr(k - 1, t - 1) + ". Gong saman.", { w: [[k * k / (t * t), "Det er svaret med tilbakelegging. Etter første svarte kule er det éi svart og éi kule mindre i eska."]] }); };
  G["15.8"] = function () { var t = R(4, 8), b = R(2, t - 1); return mk("Ein pose har " + t + " kuler, og " + b + " er blå. Du trekkjer to kuler utan tilbakelegging. Finn sannsynet for to blå.", "P(blå, blå)", frv(b * (b - 1), t * (t - 1)), frac(b * (b - 1), t * (t - 1)), fty(b * (b - 1), t * (t - 1)),
    "Først " + fr(b, t) + ", så " + fr(b - 1, t - 1) + ". Gong saman."); };

  // Kapittel 16 – Tilbod
  function shopP(n) { return [n >= 5 ? (Math.floor(n / 5) * 3 + n % 5) * 30 : n * 30, n * 25, (Math.floor(n / 3) * 2 + n % 3) * 28, n >= 5 ? rnd(n * 33 * 0.55) : n * 33]; }
  var SH = ["A", "B", "C", "D"];
  function shopPrice() { var k = R(1, 6), s = R(0, 3), p = shopP(k)[s];
    var how = ["Kjøp 5, betal for 3. Gjeld berre for kvar heile femmar.", "Ingen rabatt: " + k + " · 25.", "Ta 3, betal for 2: kvar gruppe på tre kostar 2 · 28.", k >= 5 ? "Rabatten gjeld: 55 % av " + k + " · 33." : "Rabatten gjeld ikkje under 5 flasker: " + k + " · 33."][s];
    return mk("Finn prisen for " + k + " flask" + (k === 1 ? "e" : "er") + " i butikk " + SH[s] + ".", "Butikk " + SH[s] + ",  " + k + " stk.", n(p) + " kr", num(p), ty(p), how, { shops: true, h: "Les rabattvilkåret. Gjeld det for akkurat dette talet?" }); }
  function shopBest() { var k = R(1, 6), p = shopP(k), mn = Math.min.apply(null, p), best = p.indexOf(mn), ch = choice(SH.slice(), best);
    return mk("Kva butikk er billegast når du skal kjøpe " + k + " flask" + (k === 1 ? "e" : "er") + "?", k + " flask" + (k === 1 ? "e" : "er"), ch.a, ch.c, ch.ty,
      SH.map(function (s, i) { return s + ": " + n(p[i]) + " kr"; }).join(", ") + ".", { shops: true, h: "Rekn prisen i alle fire butikkane for akkurat dette talet." }); }
  G["16.1"] = G["16.2"] = G["16.3"] = G["16.4"] = shopPrice;
  G["16.5"] = G["16.6"] = shopBest;

  /* ================================================================ register og lagring */
  var TASK = {}, CHN = {};
  DATA.ch.forEach(function (c) { CHN[c.n] = c; c.tasks.forEach(function (t) { TASK[t.id] = t; t._ch = c.n; }); });
  var HAUST = Object.keys(G).filter(function (id) { return TASK[id]; });
  function PN() { return window.__pensum || null; }
  function gen(id) { if (G[id]) return G[id]; var p = PN(); return p && p.byId[id] ? p.byId[id].gen : null; }
  function info(id) {
    var p = PN(), s = p && p.byId[id];
    if (s) return { emne: s.emne, namn: s.namn, hint: s.hint, kalk: s.kalk, ch: 0 };
    var t = TASK[id];
    return { emne: p ? p.emneForTask(id) : "k" + (t ? t._ch : 0), namn: "Som oppgåve " + id, hint: t && t.hint, kalk: false, ch: t ? t._ch : 0 };
  }
  function emneObj(e) { var p = PN(); return (p && p.emneById[e]) || { id: e, namn: "Kapittel " + String(e).replace(/^k/, ""), ikon: "📘" }; }

  var KEY = "matte.oving.v1", MAIN = "matte.v1", MODE = "matte.modus.v1", SEEN = "matte.sett.v1", INT = [1, 2, 4, 7, 14, 30];
  function dstr(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function today() { return dstr(new Date()); }
  function addDays(k, from) { var d = from ? new Date(from + "T12:00:00") : new Date(); d.setDate(d.getDate() + k); return dstr(d); }
  function daysBetween(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5); }
  function load() { var s; try { s = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { s = {}; } s.items = s.items || {}; s.days = s.days || []; return s; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function mainState() { try { return JSON.parse(localStorage.getItem(MAIN) || "{}"); } catch (e) { return {}; } }
  function mode() {
    var m; try { m = JSON.parse(localStorage.getItem(MODE) || "{}"); } catch (e) { m = {}; }
    m.pensum = m.pensum === "eksamen" && PN() ? "eksamen" : "haust"; m.dagens = m.dagens === "fritt" ? "fritt" : "malretta"; return m;
  }
  function setMode(k, v) { var m = mode(); m[k] = v; try { localStorage.setItem(MODE, JSON.stringify(m)); } catch (e) {} }

  /* ------------------------------------------------------------ utval */
  function pool(pensum) {
    var ids = HAUST.slice(), p = PN();
    if ((pensum || mode().pensum) === "eksamen" && p) ids = ids.concat(p.skills.map(function (s) { return s.id; }));
    return ids;
  }
  function byEmne(ids) { var o = {}; ids.forEach(function (id) { var e = info(id).emne; (o[e] = o[e] || []).push(id); }); return o; }
  function emneOrder(keys) { var p = PN(), ord = p ? p.emne.map(function (e) { return e.id; }) : [], ix = function (k) { var i = ord.indexOf(k); return i < 0 ? 999 : i; }; return keys.sort(function (a, b) { return ix(a) - ix(b); }); }
  function emneStats(st) {
    var o = {};
    Object.keys(st.items).forEach(function (id) { var it = st.items[id], e = info(id).emne; o[e] = o[e] || { n: 0, ok: 0 }; o[e].n += it.n || 0; o[e].ok += it.ok || 0; });
    return o;
  }
  function chooseFive(kind) {
    var ids = pool(), groups = byEmne(ids), st = load(), M = mainState().tasks || {}, t = today(), out = [], per = {};
    if (kind === "fritt") {
      var es = shuffle(Object.keys(groups));
      for (var i = 0; out.length < 5 && i < 60; i++) {
        var e = es[i % es.length], cand = groups[e].filter(function (id) { return out.indexOf(id) < 0; });
        if (cand.length) out.push(pick(cand));
      }
      return shuffle(out);
    }
    var ew = emneStats(st);
    var sc = ids.map(function (id) {
      var it = st.items[id], m = M[id] || {}, s = 0, e = info(id).emne, a = ew[e];
      if (it) {
        var wr = it.n ? (it.n - it.ok) / it.n : 0; s += 3 * wr;
        if (it.due <= t) s += 2 + (it.box === 0 ? 1 : 0);
        if (it.lw && daysBetween(it.lw, t) <= 7) s += 1.5;
        if (it.box >= 3 && it.due > t) s -= 2;
      } else if (m.s === "self-no" || m.s === "shown" || m.first === false) s += 3;
      else if (m.s === "ok" || m.s === "self-ok") s += 0.3;
      else s += 0.9;
      if (a && a.n >= 3) s += 2.5 * (a.n - a.ok) / a.n;
      return { id: id, e: e, s: s + Math.random() * 1.2 };
    }).sort(function (x, y) { return y.s - x.s; });
    for (var lim = 2; lim <= 5 && out.length < 5; lim++)
      sc.forEach(function (x) { if (out.length < 5 && out.indexOf(x.id) < 0 && (per[x.e] || 0) < lim) { out.push(x.id); per[x.e] = (per[x.e] || 0) + 1; } });
    return shuffle(out);
  }
  function weakest(n0) {
    var st = load(), ew = emneStats(st), list = Object.keys(ew).filter(function (e) { return ew[e].n >= 3 && ew[e].ok < ew[e].n; })
      .sort(function (a, b) { return (ew[b].n - ew[b].ok) / ew[b].n - (ew[a].n - ew[a].ok) / ew[a].n; });
    return list.slice(0, n0 || 2);
  }

  /* ------------------------------------------------------------ nye oppgåver utan gjentaking */
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function plain(s) { return String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, ""); }
  function make(id) {
    var g = gen(id); if (!g) return null;
    var seen; try { seen = JSON.parse(localStorage.getItem(SEEN) || "[]"); } catch (e) { seen = []; }
    var set = {}; seen.forEach(function (x) { set[x] = 1; });
    var v, h;
    for (var i = 0; i < 40; i++) { v = g(); h = hash(id + "|" + plain(v.q) + "|" + plain(v.m) + "|" + (v.code || "")); if (!set[h]) break; }
    seen.push(h); if (seen.length > 3000) seen = seen.slice(-3000);
    try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {}
    return v;
  }
  function record(id, firstTry, ok) {
    var st = load(), it = st.items[id] || { box: 0, n: 0, ok: 0 };
    it.n++; if (ok) it.ok++;
    if (ok && firstTry) it.box = Math.min(it.box + 1, INT.length - 1); else if (!ok) { it.box = 0; it.lw = today(); }
    it.due = addDays(ok ? INT[it.box] : 1); it.last = today();
    st.items[id] = it; save(st);
  }

  /* ------------------------------------------------------------ streak */
  function streakInfo() {
    var st = load(), set = {}; st.days.forEach(function (d) { set[d] = 1; });
    var t = today(), d = set[t] ? t : addDays(-1), cur = 0;
    while (set[d]) { cur++; d = addDays(-1, d); }
    var sorted = st.days.slice().sort(), best = 0, run = 0, prev = null;
    sorted.forEach(function (x) { run = prev && daysBetween(prev, x) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = x; });
    return { cur: cur, best: Math.max(best, cur), today: !!set[t] };
  }
  function markDay() { var st = load(), t = today(); if (st.days.indexOf(t) < 0) st.days.push(t); if (st.days.length > 800) st.days = st.days.slice(-800); save(st); }

  /* ------------------------------------------------------------ CSS */
  var CSS = [
    ".ovf{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 .15em;font-size:.9em;line-height:1.15}",
    ".ovf>span:first-child{border-bottom:1.5px solid currentColor;padding:0 .2em}",
    ".ovm{font-family:'Times New Roman',Georgia,serif;font-size:1.45rem}.ovm i,.ova i{font-family:'Times New Roman',Georgia,serif}",
    ".ovm table.pt-t,.ovm table.t{font-family:inherit;font-size:1rem;margin:0 auto;width:auto;min-width:60%}.ovm table td,.ovm table th{text-align:center}",
    "#ov{position:fixed;inset:0;z-index:30;background:var(--bg);overflow-y:auto;-webkit-overflow-scrolling:touch}",
    "#ov .in{max-width:760px;margin:0 auto;padding:calc(env(safe-area-inset-top) + 8px) 16px calc(32px + env(safe-area-inset-bottom))}",
    "#ov .hd{display:flex;align-items:center;gap:10px;min-height:56px}#ov .hd h1{flex:1;font-size:1.1rem;margin:0}",
    "#ov .x{width:44px;height:44px;border-radius:50%;border:0;background:var(--card);font-size:1.2rem;font-weight:800;color:var(--ink)}",
    "#ov .bar{height:8px;border-radius:8px;background:var(--line);overflow:hidden;margin:0 0 6px}#ov .bar i{display:block;height:100%;background:var(--pri)}",
    "#ov .res{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);gap:10px}",
    "#ov pre.code,.ovcode{background:#10232b;color:#d7f2f3;border-radius:14px;padding:14px;overflow-x:auto;font-size:.95rem;margin:10px 0;text-align:left;font-family:ui-monospace,Menlo,Consolas,monospace}",
    ".ovchip{display:inline-block;margin-left:6px;font-size:.72rem;font-weight:800;color:var(--acc)}",
    ".ovcard .btn{margin-top:8px}.ovcard p{margin:4px 0}",
    ".ovtop{display:flex;align-items:center;gap:10px}.ovtop h2{flex:1;margin:0}",
    ".ovfire{display:flex;align-items:center;gap:6px;font-weight:800;font-size:1.05rem;padding:6px 12px;border-radius:999px;background:var(--accl);color:var(--acc)}",
    ".ovfire.off{background:var(--line);color:var(--mut)}",
    ".ovseg{display:flex;background:var(--bg);border-radius:999px;padding:4px;margin:10px 0 4px;box-shadow:inset 0 0 0 1.5px var(--line)}",
    ".ovseg button{flex:1;border:0;background:transparent;border-radius:999px;padding:9px 6px;font-weight:700;font-size:.9rem;color:var(--mut);min-height:42px}",
    ".ovseg button.on{background:var(--pri);color:#fff}[data-theme=dark] .ovseg button.on{color:#06262a}",
    ".ovgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:8px}",
    ".ovem{border:0;background:var(--bg);border-radius:14px;padding:10px 12px;text-align:left;box-shadow:inset 0 0 0 1.5px var(--line);min-height:64px}",
    ".ovem b{display:block;font-size:.88rem;line-height:1.25}.ovem small{color:var(--mut);font-size:.75rem}",
    ".ovem .bar{height:5px;border-radius:5px;background:var(--line);overflow:hidden;margin-top:6px}.ovem .bar i{display:block;height:100%;background:var(--ok)}",
    ".ovmode{display:grid;gap:10px}.ovmode label{display:flex;gap:12px;align-items:flex-start;border:2px solid var(--line);border-radius:16px;padding:12px 14px;cursor:pointer}",
    ".ovmode label.on{border-color:var(--pri);background:var(--pril)}.ovmode input{width:22px;height:22px;margin-top:2px;accent-color:var(--pri);flex:none}",
    ".ovmode b{display:block}.ovmode small{color:var(--mut)}",
    ".ovpill{display:inline-block;font-size:.75rem;font-weight:800;padding:3px 10px;border-radius:999px;background:var(--pril);color:var(--pri2)}"
  ].join("");
  function css() { if (document.getElementById("ov-css")) return; var s = document.createElement("style"); s.id = "ov-css"; s.textContent = CSS; document.head.appendChild(s); }

  /* ------------------------------------------------------------ økt-UI */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shopTable() { var sh = (CHN[16] || {}).shops || []; return '<table class="t"><tr><th>Butikk</th><th>Pris</th><th>Tilbod</th></tr>' + sh.map(function (s) { return "<tr><td><b>" + s[0] + "</b></td><td>" + s[1] + "</td><td>" + s[2] + "</td></tr>"; }).join("") + "</table>"; }
  function keys(c) {
    var p = PN(); if (p && p.keys) { var k = p.keys(c); if (k) return k; }
    if (c.t === "expr") return c.vars === "R" ? ["R", "π", "²", "/", "(", ")", "·", "−", "+"] : c.vars === "n" ? ["n", "−", "+", "·"] : ["x", "a", "b", "²", "(", ")", "/", "·", "−", "+"];
    if (c.t === "frac") return ["/", "−", ","];
    if (c.t === "assign") return Object.keys(c.v).concat(["=", ",", "−"]);
    if (c.t === "ineq") return ["x", "<", ">", "−"];
    if (c.t === "num" && /pi/.test(c.v)) return ["π", "·", ",", "−"];
    if (c.t === "num" && c.var) return [c.var, "=", "−", ","];
    return ["−", ",", "/"];
  }
  var SES = null, ov = null;
  var PRAISE = ["Rett! 🎉", "Heilt rett! 💪", "Ja, det stemmer! ⭐", "Rett – godt jobba!", "Rett! Du har metoden."];

  function item(id) { return { id: id, v: make(id), tries: 0, hint: false, done: false, ok: false }; }
  function open(ids, opt) {
    css(); opt = opt || {};
    SES = { items: ids.map(item).filter(function (x) { return x.v; }), i: 0, kind: opt.kind || "dagens", emne: opt.emne, sub: opt.sub };
    if (!SES.items.length) { SES = null; return; }
    if (!ov) {
      ov = document.createElement("div"); ov.id = "ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      document.body.appendChild(ov); document.body.style.overflow = "hidden";
      try { history.pushState(Object.assign({}, history.state || {}, { _ov: 1 }), ""); } catch (e) {}
    }
    draw();
  }
  function close(fromPop) {
    if (!ov) return; ov.remove(); ov = null; SES = null; document.body.style.overflow = "";
    if (!fromPop) history.back();
    setTimeout(run, 0);
  }
  window.addEventListener("popstate", function () { if (ov) close(true); });

  function badge(it) {
    var S = SES, inf = info(it.id), e = emneObj(inf.emne), parts = [];
    if (S.kind === "dagens") parts.push((S.i + 1) + " av " + S.items.length);
    if (S.kind === "emne") parts.push("Oppgåve " + (S.i + 1));
    parts.push(e.ikon ? e.ikon + " " + e.namn : e.namn);
    if (TASK[it.id]) parts.push("som oppgåve " + it.id);
    return parts.join(" · ") + (inf.kalk ? '<span class="ovchip">🖩 kalkulator er lov</span>' : "");
  }
  function draw() {
    var S = SES, it = S.items[S.i];
    var title = S.kind === "single" ? "Ny variant" : S.kind === "emne" ? emneObj(S.emne).namn : "Dagens fem";
    var right = S.kind === "emne" ? '<span class="ovpill">✅ ' + S.items.filter(function (x) { return x.ok && !x.tries && !x.hint; }).length + " / " + S.items.filter(function (x) { return x.done; }).length + "</span>" : "";
    var h = '<div class="in"><div class="hd"><h1>' + title + "</h1>" + right + '<button type="button" class="x" data-ov="close" aria-label="Lukk">✕</button></div>';
    if (!it) { ov.innerHTML = h + summary() + "</div>"; bind(); return; }
    var v = it.v, c = v.c;
    if (S.kind === "dagens") h += '<div class="bar"><i style="width:' + (S.i / S.items.length * 100) + '%"></i></div>';
    h += '<div class="card"><span class="badge">' + badge(it) + "</span>";
    h += '<p class="tq">' + v.q + "</p>" + (v.shops ? shopTable() : "") + (v.code ? '<pre class="code">' + esc(v.code) + "</pre>" : "") + (v.m ? '<div class="mathbox ovm">' + v.m + "</div>" : "");
    h += '<div id="ovh"></div><div id="ova">';
    if (c.t === "choice") h += '<div class="choice">' + c.oh.map(function (o, j) { return '<button type="button" data-c="' + j + '">' + o + "</button>"; }).join("") + "</div>";
    else if (c.t === "list") h += c.labels.map(function (l, j) { return '<div class="row" style="margin:6px 0"><span style="width:110px;font-weight:700">' + l + '</span><input class="inp" data-l="' + j + '" inputmode="decimal" autocomplete="off"></div>'; }).join("") + '<div class="keys">' + ["−", ","].map(kb).join("") + "</div>";
    else h += '<input class="inp" id="ovi" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="' + (c.t === "num" && !c.var && !/pi/.test(c.v) ? "decimal" : "text") + '" placeholder="Skriv svaret"><div class="keys">' + keys(c).map(kb).join("") + "</div>";
    h += '</div><div id="ovf"></div><div id="ovs"></div>';
    h += '<div class="actions"><button type="button" class="btn ghost" data-ov="hint">💡 Hint</button>' + (c.t !== "choice" ? '<button type="button" class="btn" data-ov="check">Sjekk svaret</button>' : "") + "</div></div>";
    ov.innerHTML = h + "</div>"; ov.scrollTop = 0; bind();
  }
  function kb(k) { return '<button type="button" data-k="' + esc(k) + '">' + esc(k) + "</button>"; }
  var lastInp = null;
  function bind() {
    ov.querySelectorAll("input").forEach(function (i) { i.addEventListener("focus", function () { lastInp = i; }); });
    ov.querySelectorAll("[data-k]").forEach(function (b) {
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        var i = ov.querySelector("#ovi") || (lastInp && ov.contains(lastInp) ? lastInp : ov.querySelector("[data-l]"));
        if (!i || i.disabled) return; var v = b.getAttribute("data-k"), p = i.selectionStart == null ? i.value.length : i.selectionStart, q = i.selectionEnd == null ? p : i.selectionEnd;
        i.value = i.value.slice(0, p) + v + i.value.slice(q); i.focus(); try { i.setSelectionRange(p + v.length, p + v.length); } catch (e) {}
      });
    });
    ov.querySelectorAll("[data-ov]").forEach(function (b) { b.addEventListener("click", function () { act(b.getAttribute("data-ov")); }); });
    ov.querySelectorAll("[data-c]").forEach(function (b) { b.addEventListener("click", function () { choose(+b.getAttribute("data-c"), b); }); });
    var i = ov.querySelector("#ovi"); if (i) i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); act("check"); } });
  }
  function fb(cls, msg) { ov.querySelector("#ovf").innerHTML = '<div class="fb ' + cls + '" aria-live="polite">' + msg + "</div>"; }
  function nextInEmne() {
    var S = SES, ids = byEmne(pool())[S.emne] || [], last = S.items[S.items.length - 1].id, cand = ids.filter(function (x) { return x !== last; });
    if (!cand.length) cand = ids;
    var st = load(), w = cand.map(function (id) { var it = st.items[id]; return { id: id, s: (it ? (it.n - it.ok) / Math.max(1, it.n) * 2 + (it.box === 0 ? 0.5 : 0) : 1) + Math.random() * 1.5 }; }).sort(function (a, b) { return b.s - a.s; });
    return w[0].id;
  }
  function act(a) {
    var S = SES, it = S && S.items[S.i];
    if (a === "close") return close(false);
    if (a === "again") return open([S.items[0].id], { kind: "single" });
    if (a === "more") return open(chooseFive(mode().dagens), { kind: "dagens" });
    if (a === "next") { if (S.kind === "emne") { S.items.push(item(nextInEmne())); } S.i++; return draw(); }
    if (a === "reveal") return finish(false, true);
    if (!it) return;
    if (a === "hint") { it.hint = true; var inf = info(it.id); ov.querySelector("#ovh").innerHTML = '<div class="callout tip"><b>Hint</b>' + (it.v.h || inf.hint || "Skriv opp kva du veit og kva du skal finne. Kva for metode passar?") + "</div>"; return; }
    if (a === "check") {
      if (it.done) return;
      var c = it.v.c, ans = c.t === "list" ? Array.prototype.map.call(ov.querySelectorAll("[data-l]"), function (i) { return i.value; }) : ov.querySelector("#ovi").value;
      if (c.t !== "list" && !String(ans).trim()) return fb("info", "Skriv eit svar først.");
      var r = window.__check(c, ans);
      if (r.ok) return finish(true);
      var dm = r.msg ? "" : (typeof window.__diagnose === "function" ? window.__diagnose(c, ans, it.v.w, info(it.id).ch, /%/.test(it.v.a)) || "" : "");
      it.tries++;
      if (it.tries >= 2) return finish(false, false, dm || r.msg);
      fb("bad", (r.msg || dm || "Ikkje heilt. Sjekk eitt steg om gongen og prøv igjen.") + (it.hint ? "" : " Du kan få eit hint."));
      if (!ov.querySelector("[data-ov=reveal]")) { ov.querySelector(".actions").insertAdjacentHTML("beforeend", '<button type="button" class="btn ghost" data-ov="reveal">Vis svaret</button>'); ov.querySelector("[data-ov=reveal]").addEventListener("click", function () { act("reveal"); }); }
    }
  }
  function choose(j, btn) {
    var it = SES.items[SES.i]; if (it.done) return;
    var ok = j === it.v.c.k; btn.classList.add(ok ? "right" : "wrong");
    if (ok) return finish(true);
    it.tries++; if (it.tries >= 2) return finish(false);
    fb("bad", "Ikkje heilt. Rekn etter og prøv ein gong til.");
  }
  function finish(ok, gaveUp, dm) {
    var S = SES, it = S.items[S.i]; it.done = true; it.ok = ok;
    var first = ok && it.tries === 0 && !it.hint;
    record(it.id, first, ok);
    fb(ok ? "ok" : "bad", ok ? PRAISE[R(0, PRAISE.length - 1)] + (first ? " Første forsøk, utan hint." : "") : (gaveUp ? "Her er svaret." : (dm ? dm + " " : "") + "Sjå korleis det kan gjerast:"));
    ov.querySelector("#ovs").innerHTML = '<div class="fasit"><b style="display:block">Fasit</b><div class="big ova">' + it.v.a + '</div><p class="small"><b>Metode:</b> ' + it.v.how + "</p></div>";
    var last = S.i === S.items.length - 1, acts;
    if (S.kind === "single") acts = '<button type="button" class="btn sec" data-ov="close">Ferdig</button><button type="button" class="btn" data-ov="again">🔁 Ein variant til</button>';
    else if (S.kind === "emne") acts = '<button type="button" class="btn sec" data-ov="close">Ferdig</button><button type="button" class="btn" data-ov="next">Neste oppgåve →</button>';
    else acts = '<button type="button" class="btn full" data-ov="next">' + (last ? "Sjå resultatet" : "Neste →") + "</button>";
    ov.querySelector(".actions").innerHTML = acts;
    ov.querySelectorAll(".actions [data-ov]").forEach(function (b) { b.addEventListener("click", function () { act(b.getAttribute("data-ov")); }); });
    ov.querySelectorAll("input").forEach(function (i) { i.disabled = true; });
    if (S.kind === "emne") { var pill = ov.querySelector(".hd .ovpill"); if (pill) pill.textContent = "✅ " + S.items.filter(function (x) { return x.ok && !x.tries && !x.hint; }).length + " / " + S.items.filter(function (x) { return x.done; }).length; }
  }
  function summary() {
    var S = SES, ok = S.items.filter(function (x) { return x.ok && x.tries === 0 && !x.hint; }).length;
    var before = streakInfo(); markDay(); var si = streakInfo();
    var st = load(); st.last = today(); st.lastScore = ok + "/" + S.items.length; save(st);
    var msg = ok === S.items.length ? "Alt rett på første forsøk. Desse kjem tilbake om ei stund." : ok >= 3 ? "Godt jobba! Det som var vanskeleg, kjem tilbake i morgon." : "Bra at du øvde. Det som var vanskeleg, kjem tilbake i morgon – det er slik det sit.";
    var h = '<div class="card" style="text-align:center"><div style="font-size:2.6rem;line-height:1">🔥</div><h2 style="margin:6px 0 2px">' + si.cur + (si.cur === 1 ? " dag" : " dagar") + " på rad</h2>" +
      '<p class="small mut">' + (si.cur > before.cur ? "Streaken auka i dag! " : "Dagens fem er allereie gjort i dag – ekstra øving tel like mykje for læringa. ") + (si.best > si.cur ? "Rekorden din er " + si.best + " dagar." : si.cur > 1 ? "Det er ny rekord!" : "") + "</p></div>";
    h += '<div class="card"><h2>' + ok + " av " + S.items.length + " rett på første forsøk</h2><p class='small mut'>" + msg + "</p>";
    S.items.forEach(function (x) { var it = st.items[x.id] || {}, e = emneObj(info(x.id).emne); h += '<div class="res"><span>' + (x.ok ? (x.tries === 0 && !x.hint ? "✅" : "🟡") : "🔁") + " " + e.namn + '</span><span class="small mut">' + (it.due ? "neste gong " + when(it.due) : "") + "</span></div>"; });
    h += '</div><div class="actions"><button type="button" class="btn sec" data-ov="close">Ferdig for i dag</button><button type="button" class="btn" data-ov="more">Ta fem til</button></div>';
    return h;
  }
  function when(d) { var k = daysBetween(today(), d); return k <= 0 ? "i dag" : k === 1 ? "i morgon" : "om " + k + " dagar"; }

  /* ------------------------------------------------------------ framsida */
  var app = document.getElementById("app");
  if (!app) return;
  function modeLabel(m) { return m.pensum === "eksamen" ? "Eksamen 10. klasse" : "Haustsemesteret"; }
  function homeCard() {
    var hero = app.querySelector(".hero"); if (!hero || app.querySelector(".ovcard")) return;
    css(); var m = mode(), si = streakInfo(), st = load(), wk = weakest(2);
    var fire = '<span class="ovfire' + (si.cur ? "" : " off") + '" title="Dagar på rad med dagens fem">🔥 ' + si.cur + "</span>";
    var stxt = si.today ? "Dagens fem er gjort ✓ (" + (st.lastScore || "") + " på første forsøk). " + (si.cur > 1 ? si.cur + " dagar på rad!" : "Kom tilbake i morgon for å byggje streak.") :
      si.cur ? "Du har " + si.cur + (si.cur === 1 ? " dag" : " dagar") + " på rad. Gjer dagens fem for å halde streaken." : "Gjer dagens fem kvar dag og byggj ein streak.";
    var desc = m.dagens === "fritt" ? "Fem oppgåver plukka fritt frå heile pensumet (" + modeLabel(m).toLowerCase() + "), éi frå kvart emne." :
      "Fem oppgåver retta mot det du slit med" + (wk.length ? ": mest " + wk.map(function (e) { return emneObj(e).namn.toLowerCase(); }).join(" og ") : "") + ". Det du kan godt, kjem sjeldnare.";
    var h = '<div class="card ovcard"><div class="ovtop"><h2>🔁 Dagens fem</h2>' + fire + '</div><p class="small">' + stxt + "</p>" +
      '<div class="ovseg" role="radiogroup" aria-label="Type oppgåver"><button type="button" data-dm="malretta" class="' + (m.dagens === "malretta" ? "on" : "") + '" aria-pressed="' + (m.dagens === "malretta") + '">🎯 Målretta</button><button type="button" data-dm="fritt" class="' + (m.dagens === "fritt" ? "on" : "") + '" aria-pressed="' + (m.dagens === "fritt") + '">🎲 Fritt frå pensum</button></div>' +
      '<p class="small mut">' + desc + '</p><button type="button" class="btn full' + (si.today ? " sec" : " acc") + '" id="ovstart">' + (si.today ? "Ta fem til" : "Start dagens fem") + "</button>" +
      '<p class="small mut" style="margin-top:10px">Pensum: <b>' + modeLabel(m) + '</b> · <a href="#" id="ovswap" style="color:var(--pri);font-weight:700">byt til ' + (m.pensum === "eksamen" ? "haustsemesteret" : "eksamen") + "</a></p></div>";
    h += emneCard(m);
    hero.insertAdjacentHTML("afterend", h);
    app.querySelector("#ovstart").addEventListener("click", function () { open(chooseFive(mode().dagens), { kind: "dagens" }); });
    app.querySelectorAll("[data-dm]").forEach(function (b) { b.addEventListener("click", function () { setMode("dagens", b.getAttribute("data-dm")); refresh(); }); });
    var sw = app.querySelector("#ovswap"); if (sw) sw.addEventListener("click", function (e) { e.preventDefault(); setMode("pensum", mode().pensum === "eksamen" ? "haust" : "eksamen"); refresh(); });
    bindEmne(app);
  }
  function refresh() { app.querySelectorAll(".ovcard, .ovemcard").forEach(function (x) { x.remove(); }); homeCard(); }
  function emneCard(m) {
    var groups = byEmne(pool()), st = load(), keys0 = emneOrder(Object.keys(groups));
    var h = '<div class="card ovemcard"><h2>📚 Øv på emne</h2><p class="small mut">' + (m.pensum === "eksamen" ? "Heile pensumet til eksamen i 10. klasse. " : "Emna frå haustsemesteret. ") + "Vel eit emne og øv så lenge du vil – det kjem alltid nye oppgåver.</p><div class=\"ovgrid\">";
    keys0.forEach(function (e) {
      var ids = groups[e], n0 = 0, ok = 0; ids.forEach(function (id) { var it = st.items[id]; if (it) { n0 += it.n; ok += it.ok; } });
      var eo = emneObj(e), pct = n0 ? Math.round(ok / n0 * 100) : 0;
      h += '<button type="button" class="ovem" data-em="' + e + '"><b>' + (eo.ikon || "") + " " + eo.namn + "</b><small>" + (n0 ? pct + " % rett av " + n0 : ids.length + " oppgåvetypar") + '</small><div class="bar"><i style="width:' + pct + '%"></i></div></button>';
    });
    return h + "</div></div>";
  }
  function bindEmne(root) {
    root.querySelectorAll("[data-em]").forEach(function (b) { b.addEventListener("click", function () { var e = b.getAttribute("data-em"), ids = byEmne(pool())[e]; if (ids && ids.length) open([pick(ids)], { kind: "emne", emne: e }); }); });
  }
  function taskButton() {
    var on = app.querySelector(".tabs button.on"); if (!on || on.getAttribute("data-tab") !== "tasks") return;
    var b = app.querySelector("#tabc .card .badge"), actEl = app.querySelector("#tabc .actions"); if (!b || !actEl || actEl.querySelector("[data-ovv]")) return;
    var m0 = /(\d+\.\d+)/.exec(b.textContent); if (!m0 || !G[m0[1]]) return;
    css(); actEl.insertAdjacentHTML("beforeend", '<button type="button" class="btn ghost" data-ovv="' + m0[1] + '">🔁 Ny variant</button>');
    actEl.querySelector("[data-ovv]").addEventListener("click", function () { open([m0[1]], { kind: "single" }); });
  }
  function settingsCard() {
    var hh = app.querySelector(".top h1"); if (!hh || hh.textContent.trim() !== "Innstillingar" || app.querySelector(".ovset")) return;
    var first = app.querySelector(".card"); if (!first) return;
    css(); var m = mode(), p = PN();
    var opt = function (k, v, title, sub) { var on = m[k] === v; return '<label class="' + (on ? "on" : "") + '"><input type="radio" name="ov-' + k + '" value="' + v + '"' + (on ? " checked" : "") + "><span><b>" + title + "</b><small>" + sub + "</small></span></label>"; };
    var h = '<div class="card ovset"><h2>Kva skal appen øve på?</h2><div class="ovmode">' +
      opt("pensum", "haust", "Haustsemesteret", "Kunnskapshola frå tentamen: dei 16 kapitla i læreverket, med nye variantar av kvar oppgåvetype.") +
      (p ? opt("pensum", "eksamen", "Eksamen 10. klasse", "Heile pensumet på ungdomssteget etter læreplanen (LK20): " + p.emne.length + " emne og " + (p.skills.length + HAUST.length) + " oppgåvetypar. Prøvemodusen blir som eksamen med del 1 og del 2.") : "") +
      '</div><h2 style="margin-top:16px">Dagens fem</h2><div class="ovmode">' +
      opt("dagens", "malretta", "🎯 Målretta", "Mest oppgåver frå emne og oppgåvetypar du har svart feil på, og repetisjon av det som snart gløymest.") +
      opt("dagens", "fritt", "🎲 Fritt frå heile pensumet", "Tilfeldige oppgåver frå ulike emne i pensumet du har valt.") + "</div></div>";
    first.insertAdjacentHTML("afterend", h);
    app.querySelectorAll(".ovset input[type=radio]").forEach(function (i) {
      i.addEventListener("change", function () {
        setMode(i.name.replace("ov-", ""), i.value);
        app.querySelectorAll('.ovset input[name="' + i.name + '"]').forEach(function (x) { x.closest("label").classList.toggle("on", x.checked); });
      });
    });
  }
  window.__oving = { G: G, gen: gen, make: make, open: open, info: info, mode: mode, setMode: setMode, pool: pool, byEmne: byEmne, chooseFive: chooseFive, streak: streakInfo, record: record };
  function run() { homeCard(); taskButton(); settingsCard(); }
  new MutationObserver(run).observe(app, { childList: true, subtree: true });
  run();
})();
