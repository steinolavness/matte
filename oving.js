/* «Dagens fem» og nye variantar av oppgåvene – «Matematikk som gir meining».
 *
 * - Kvar oppgåve med tal får ein generator som lagar same type oppgåve med nye tal.
 * - «Dagens fem» vel fem variantar frå kapittel eleven har jobba med. Oppgåver som
 *   var vanskelege, kjem fort tilbake; det som sit, kjem sjeldnare (Leitner-boksar).
 * - Knappen «Ny variant» i kvar oppgåve gir ekstra øving på akkurat den oppgåvetypen.
 *
 * Fila bruker retteverket i appen (window.__check) og les framgangen i «matte.v1».
 * Repetisjonsdata blir lagra i «matte.oving.v1». Ingenting blir sendt nokon stad.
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

  window.__oving = { G: G };   // for testing

  /* ------------------------------------------------------------ data og lagring */
  var TASK = {}, CHN = {};
  DATA.ch.forEach(function (c) { CHN[c.n] = c; c.tasks.forEach(function (t) { TASK[t.id] = t; t._ch = c.n; }); });
  var IDS = Object.keys(G).filter(function (id) { return TASK[id]; });
  var KEY = "matte.oving.v1", MAIN = "matte.v1", INT = [1, 2, 4, 7, 14, 30];
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function addDays(k) { var d = new Date(); d.setDate(d.getDate() + k); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { s = {}; } s.items = s.items || {}; return s; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function mainState() { try { return JSON.parse(localStorage.getItem(MAIN) || "{}"); } catch (e) { return {}; } }

  function pool() {
    var M = mainState(), T = M.tasks || {}, st = load(), chs = {};
    Object.keys(T).forEach(function (id) { if (T[id] && T[id].s && TASK[id]) chs[TASK[id]._ch] = 1; });
    Object.keys(st.items).forEach(function (id) { if (TASK[id]) chs[TASK[id]._ch] = 1; });
    if (!Object.keys(chs).length) {
      var w = 1; if (M.start) { var d = Math.floor((Date.now() - new Date(M.start + "T00:00:00").getTime()) / 864e5); w = Math.max(1, Math.min(6, Math.floor(d / 7) + 1)); }
      (DATA.front.weeks || []).forEach(function (wk) { if (wk.n <= w) wk.ch.forEach(function (c) { chs[c] = 1; }); });
    }
    return { ids: IDS.filter(function (id) { return chs[TASK[id]._ch]; }), main: T, st: st };
  }
  function dueCount() { var p = pool(), t = today(); return p.ids.filter(function (id) { var it = p.st.items[id]; return it && it.due <= t; }).length; }

  function chooseFive() {
    var p = pool(), t = today(), sc = p.ids.map(function (id) {
      var it = p.st.items[id], m = p.main[id] || {}, s;
      if (it) s = it.due <= t ? 4 + (it.box === 0 ? 1 : 0) : 0;
      else if (m.s === "self-no" || m.s === "shown" || m.first === false) s = 3;
      else if (m.s) s = 2; else s = 1;
      return { id: id, s: s + Math.random() * 0.9 };
    }).sort(function (a, b) { return b.s - a.s; });
    var out = [], per = {};
    for (var lim = 2; lim <= 5 && out.length < 5; lim++)
      sc.forEach(function (x) { var c = TASK[x.id]._ch; if (out.length < 5 && out.indexOf(x.id) < 0 && (per[c] || 0) < lim) { out.push(x.id); per[c] = (per[c] || 0) + 1; } });
    return shuffle(out);
  }
  function record(id, firstTry, ok) {
    var st = load(), it = st.items[id] || { box: 0, n: 0, ok: 0 };
    it.n++; if (ok) it.ok++;
    if (ok && firstTry) it.box = Math.min(it.box + 1, INT.length - 1); else if (!ok) it.box = 0;
    it.due = addDays(ok ? INT[it.box] : 1); it.last = today();
    st.items[id] = it; save(st);
  }

  /* ------------------------------------------------------------ CSS */
  var CSS = [
    ".ovf{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 .15em;font-size:.9em;line-height:1.15}",
    ".ovf>span:first-child{border-bottom:1.5px solid currentColor;padding:0 .2em}",
    ".ovm{font-family:'Times New Roman',Georgia,serif;font-size:1.45rem}.ovm i,.ova i{font-family:'Times New Roman',Georgia,serif}",
    "#ov{position:fixed;inset:0;z-index:30;background:var(--bg);overflow-y:auto;-webkit-overflow-scrolling:touch}",
    "#ov .in{max-width:760px;margin:0 auto;padding:calc(env(safe-area-inset-top) + 8px) 16px calc(32px + env(safe-area-inset-bottom))}",
    "#ov .hd{display:flex;align-items:center;gap:10px;min-height:56px}#ov .hd h1{flex:1;font-size:1.1rem;margin:0}",
    "#ov .x{width:44px;height:44px;border-radius:50%;border:0;background:var(--card);font-size:1.2rem;font-weight:800;color:var(--ink)}",
    "#ov .bar{height:8px;border-radius:8px;background:var(--line);overflow:hidden;margin:0 0 6px}#ov .bar i{display:block;height:100%;background:var(--pri)}",
    "#ov .res{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);gap:10px}",
    ".ovcard .btn{margin-top:8px}.ovcard p{margin:4px 0}"
  ].join("");
  function css() { if (document.getElementById("ov-css")) return; var s = document.createElement("style"); s.id = "ov-css"; s.textContent = CSS; document.head.appendChild(s); }

  /* ------------------------------------------------------------ økt-UI */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shopTable() { var sh = (CHN[16] || {}).shops || []; return '<table class="t"><tr><th>Butikk</th><th>Pris</th><th>Tilbod</th></tr>' + sh.map(function (s) { return "<tr><td><b>" + s[0] + "</b></td><td>" + s[1] + "</td><td>" + s[2] + "</td></tr>"; }).join("") + "</table>"; }
  function keys(c) {
    if (c.t === "expr") return c.vars === "R" ? ["R", "π", "²", "/", "(", ")", "·", "−", "+"] : ["x", "a", "b", "²", "(", ")", "/", "·", "−", "+"];
    if (c.t === "frac") return ["/", "−", ","];
    if (c.t === "assign") return Object.keys(c.v).concat(["=", ",", "−"]);
    if (c.t === "ineq") return ["x", "<", ">", "−"];
    if (c.t === "num" && /pi/.test(c.v)) return ["π", "·", ",", "−"];
    if (c.t === "num" && c.var) return [c.var, "=", "−", ","];
    return ["−", ",", "/"];
  }
  var SES = null, ov = null;
  var PRAISE = ["Rett! 🎉", "Heilt rett! 💪", "Ja, det stemmer! ⭐", "Rett – godt jobba!", "Rett! Du har metoden."];

  function open(ids, single) {
    css();
    SES = { items: ids.map(function (id) { return { id: id, v: G[id](), tries: 0, hint: false, done: false, ok: false }; }), i: 0, single: single };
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
    run();
  }
  window.addEventListener("popstate", function () { if (ov) close(true); });

  function draw() {
    var S = SES, it = S.items[S.i];
    var title = S.single ? "Ny variant" : "Dagens fem";
    var h = '<div class="in"><div class="hd"><h1>' + title + '</h1><button type="button" class="x" data-ov="close" aria-label="Lukk">✕</button></div>';
    if (!it) { ov.innerHTML = h + summary() + "</div>"; bind(); return; }
    var v = it.v, c = v.c, t = TASK[it.id];
    if (!S.single) h += '<div class="bar"><i style="width:' + (S.i / S.items.length * 100) + '%"></i></div>';
    h += '<div class="card"><span class="badge">' + (S.single ? "" : (S.i + 1) + " av " + S.items.length + " · ") + "Kapittel " + t._ch + " · som oppgåve " + it.id + "</span>";
    h += '<p class="tq">' + v.q + "</p>" + (v.shops ? shopTable() : "") + '<div class="mathbox ovm">' + v.m + "</div>";
    h += '<div id="ovh"></div><div id="ova">';
    if (c.t === "choice") h += '<div class="choice">' + c.oh.map(function (o, j) { return '<button type="button" data-c="' + j + '">' + o + "</button>"; }).join("") + "</div>";
    else if (c.t === "list") h += c.labels.map(function (l, j) { return '<div class="row" style="margin:6px 0"><span style="width:80px;font-weight:700">' + l + '</span><input class="inp" data-l="' + j + '" inputmode="decimal" autocomplete="off"></div>'; }).join("") + '<div class="keys">' + ["−", ","].map(kb).join("") + "</div>";
    else h += '<input class="inp" id="ovi" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="' + (c.t === "num" && !c.var && !/pi/.test(c.v) ? "decimal" : "text") + '" placeholder="Skriv svaret"><div class="keys">' + keys(c).map(kb).join("") + "</div>";
    h += '</div><div id="ovf"></div><div id="ovs"></div>';
    h += '<div class="actions"><button type="button" class="btn ghost" data-ov="hint">💡 Hint</button>' + (c.t !== "choice" ? '<button type="button" class="btn" data-ov="check">Sjekk svaret</button>' : "") + "</div></div>";
    ov.innerHTML = h + "</div>"; ov.scrollTop = 0; bind();
  }
  function kb(k) { return '<button type="button" data-k="' + k + '">' + k + "</button>"; }
  function bind() {
    ov.querySelectorAll("[data-k]").forEach(function (b) {
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        var i = ov.querySelector("#ovi") || (document.activeElement && document.activeElement.getAttribute && document.activeElement.hasAttribute("data-l") ? document.activeElement : ov.querySelector("[data-l]"));
        if (!i) return; var v = b.getAttribute("data-k"), p = i.selectionStart == null ? i.value.length : i.selectionStart, q = i.selectionEnd == null ? p : i.selectionEnd;
        i.value = i.value.slice(0, p) + v + i.value.slice(q); i.focus(); try { i.setSelectionRange(p + v.length, p + v.length); } catch (e) {}
      });
    });
    ov.querySelectorAll("[data-ov]").forEach(function (b) { b.addEventListener("click", function () { act(b.getAttribute("data-ov")); }); });
    ov.querySelectorAll("[data-c]").forEach(function (b) { b.addEventListener("click", function () { choose(+b.getAttribute("data-c"), b); }); });
    var i = ov.querySelector("#ovi"); if (i) i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); act("check"); } });
  }
  function fb(cls, msg) { ov.querySelector("#ovf").innerHTML = '<div class="fb ' + cls + '" aria-live="polite">' + msg + "</div>"; }
  function act(a) {
    var S = SES, it = S && S.items[S.i];
    if (a === "close") return close(false);
    if (a === "again") return open(S.items.map(function (x) { return x.id; }), S.single);
    if (a === "more") return open(chooseFive(), false);
    if (a === "next") { S.i++; return draw(); }
    if (a === "reveal") return finish(false, true);
    if (!it) return;
    if (a === "hint") { it.hint = true; var t = TASK[it.id]; ov.querySelector("#ovh").innerHTML = '<div class="callout tip"><b>Hint</b>' + (it.v.h || t.hint) + "</div>"; return; }
    if (a === "check") {
      if (it.done) return;
      var c = it.v.c, ans = c.t === "list" ? Array.prototype.map.call(ov.querySelectorAll("[data-l]"), function (i) { return i.value; }) : ov.querySelector("#ovi").value;
      if (c.t !== "list" && !String(ans).trim()) return fb("info", "Skriv eit svar først.");
      var r = window.__check(c, ans);
      if (r.ok) return finish(true);
      var dm = r.msg ? "" : (typeof window.__diagnose === "function" ? window.__diagnose(c, ans, it.v.w, TASK[it.id]._ch, /%/.test(it.v.a)) || "" : "");
      it.tries++;
      if (it.tries >= 2) return finish(false, false, dm);
      fb("bad", (r.msg || dm || "Ikkje heilt. Sjekk eitt steg om gongen og prøv igjen.") + (it.hint ? "" : " Du kan få eit hint."));
      if (!ov.querySelector("[data-ov=reveal]")) ov.querySelector(".actions").insertAdjacentHTML("beforeend", '<button type="button" class="btn ghost" data-ov="reveal">Vis svaret</button>'), bind2("reveal");
    }
  }
  function bind2(k) { var b = ov.querySelector("[data-ov=" + k + "]"); if (b) b.addEventListener("click", function () { act(k); }); }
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
    var last = S.i === S.items.length - 1;
    ov.querySelector(".actions").innerHTML = S.single
      ? '<button type="button" class="btn sec" data-ov="close">Ferdig</button><button type="button" class="btn" data-ov="again">🔁 Ein variant til</button>'
      : '<button type="button" class="btn full" data-ov="next">' + (last ? "Sjå resultatet" : "Neste →") + "</button>";
    ov.querySelectorAll(".actions [data-ov]").forEach(function (b) { b.addEventListener("click", function () { act(b.getAttribute("data-ov")); }); });
    ov.querySelectorAll("input").forEach(function (i) { i.disabled = true; });
  }
  function summary() {
    var S = SES, ok = S.items.filter(function (x) { return x.ok && x.tries === 0 && !x.hint; }).length, any = S.items.filter(function (x) { return x.ok; }).length;
    var st = load(); st.last = today(); st.lastScore = ok + "/" + S.items.length; save(st);
    var msg = ok === S.items.length ? "Alt rett på første forsøk. Desse kjem tilbake om ei stund." : ok >= 3 ? "Godt jobba! Det som var vanskeleg, kjem tilbake i morgon." : "Bra at du øvde. Det som var vanskeleg, kjem tilbake i morgon – det er slik det sit.";
    var h = '<div class="card"><h2>' + ok + " av " + S.items.length + " rett på første forsøk</h2><p class='small mut'>" + msg + "</p>";
    S.items.forEach(function (x) { var it = st.items[x.id] || {}; h += '<div class="res"><span>' + (x.ok ? (x.tries === 0 && !x.hint ? "✅" : "🟡") : "🔁") + " Kapittel " + TASK[x.id]._ch + " · " + x.id + '</span><span class="small mut">' + (it.due ? "neste gong " + when(it.due) : "") + "</span></div>"; });
    h += '</div><div class="actions"><button type="button" class="btn sec" data-ov="close">Ferdig for i dag</button><button type="button" class="btn" data-ov="more">Ta fem til</button></div>';
    return h;
  }
  function when(d) { var a = new Date(today() + "T00:00:00"), b = new Date(d + "T00:00:00"), k = Math.round((b - a) / 864e5); return k <= 0 ? "i dag" : k === 1 ? "i morgon" : "om " + k + " dagar"; }

  /* ------------------------------------------------------------ inngangar i appen */
  var app = document.getElementById("app");
  if (!app) return;
  function homeCard() {
    var hero = app.querySelector(".hero"); if (!hero || app.querySelector(".ovcard")) return;
    css(); var st = load(), done = st.last === today(), due = dueCount();
    var txt = done ? "Ferdig for i dag ✓ (" + st.lastScore + " på første forsøk). Vil du ta fem til?" :
      due ? due + " oppgåve" + (due === 1 ? "" : "r") + " er klar" + (due === 1 ? "" : "e") + " for repetisjon." : "Fem korte oppgåver med nye tal frå kapittel du har jobba med. Om lag 5–10 minutt.";
    hero.insertAdjacentHTML("afterend", '<div class="card ovcard"><h2>🔁 Dagens fem</h2><p class="small mut">' + txt + '</p><button type="button" class="btn full' + (done ? " sec" : " acc") + '" id="ovstart">' + (done ? "Ta fem til" : "Start dagens fem") + "</button></div>");
    app.querySelector("#ovstart").addEventListener("click", function () { open(chooseFive(), false); });
  }
  function taskButton() {
    var on = app.querySelector(".tabs button.on"); if (!on || on.getAttribute("data-tab") !== "tasks") return;
    var b = app.querySelector("#tabc .card .badge"), act = app.querySelector("#tabc .actions"); if (!b || !act || act.querySelector("[data-ovv]")) return;
    var m = /(\d+\.\d+)/.exec(b.textContent); if (!m || !G[m[1]]) return;
    css(); act.insertAdjacentHTML("beforeend", '<button type="button" class="btn ghost" data-ovv="' + m[1] + '">🔁 Ny variant</button>');
    act.querySelector("[data-ovv]").addEventListener("click", function () { open([m[1]], true); });
  }
  function run() { homeCard(); taskButton(); }
  new MutationObserver(run).observe(app, { childList: true, subtree: true });
  run();
})();
