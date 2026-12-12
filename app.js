/* app.js – «Matematikk som gir meining», versjon 8
 * Tre profilar, kapittel med uendeleg mange oppgåver, kunnskapsanalyse,
 * dagens fem med streak og mini-tentamenar med rapport og karakteranslag.
 * All lagring skjer lokalt i nettlesaren (localStorage «matte.v8»).
 */
(function () {
  "use strict";
  var H = window.MXH || {}, P = window.__pensum || { skills: [], byId: {}, keys: function () { return null; } }, FIG = window.MXFIG || {};
  var CHECK = window.__check, DIAG = window.__diagnose || function () { return null; };
  var ROOT = document.getElementById("root"), NAV = document.getElementById("nav");
  if (!ROOT || typeof CHECK !== "function") { if (ROOT) ROOT.innerHTML = "<p style='padding:20px'>Klarte ikkje å laste oppgåvene. Prøv å laste sida på nytt.</p>"; return; }

  /* ================================================================ innhald */
  var SHOPS = [["A", "30 kr", "Kjøp 5, betal for 3"], ["B", "25 kr", "Ingen mengderabatt"], ["C", "28 kr", "Ta 3, betal for 2"], ["D", "33 kr", "45 % rabatt når du kjøper 5 eller fleire"]];
  var NAMES = {
    "1.1": "Negative tal: pluss", "1.2": "Negative tal: minus", "1.3": "Minus eit negativt tal", "1.4": "Samanlikne negative tal", "1.5": "Gonging før minus", "1.6": "Parentes først", "1.7": "Temperatur og negative tal",
    "2.1": "Samanlikne desimaltal", "2.2": "Addere desimaltal", "2.3": "Subtrahere desimaltal", "2.4": "Gonge desimaltal", "2.5": "Dele med desimaltal", "2.6": "Avrunding", "2.7": "Pris for fleire varer",
    "3.1": "Forkorte brøk", "3.2": "Utvide brøk", "3.3": "Samanlikne brøkar", "3.4": "Desimaltal til brøk", "3.5": "Brøk til desimaltal", "3.6": "Brøkdel av eit tal", "3.8": "Brøk og einingar",
    "4.1": "Brøk med like nemnarar", "4.2": "Felles nemnar", "4.3": "Trekke frå brøk", "4.4": "Gonge brøkar", "4.5": "Dele brøkar", "4.7": "Brøk i praksis", "4.8": "Finn feilen i brøkrekning",
    "5.1": "Prosent til desimaltal", "5.2": "Desimaltal til prosent", "5.3": "Prosent av eit tal", "5.4": "Rabatt", "5.5": "Del som prosent", "5.6": "Prosentpoeng", "5.7": "Prosentvis auke",
    "6.1": "Dele i forhold", "6.2": "Gjennomsnittsfart", "6.3": "Minutt til timar", "6.4": "Kilometer til meter", "6.5": "Fart når tida er i minutt", "6.6": "Oppskrift og forhold", "6.7": "Strekning frå fart og tid",
    "7.1": "Setje inn verdi", "7.2": "Samle x-ledd", "7.3": "Samle like ledd", "7.4": "Opne parentes", "7.5": "Parentes med minus", "7.6": "Forenkle uttrykk", "7.7": "Lage uttrykk frå tekst", "7.8": "Finn feilen med parentes",
    "8.1": "Likning: trekk frå", "8.2": "Likning: del på begge sider", "8.3": "Likning i to steg", "8.4": "x på begge sider", "8.5": "Likning med brøk", "8.6": "Enkel ulikskap", "8.7": "Likning frå tekst", "8.8": "Kontrollere ei løysing",
    "9.1": "Funksjonsverdi", "9.2": "Startverdi", "9.3": "Stigingstal frå uttrykk", "9.4": "Verditabell", "9.5": "Lage funksjonsuttrykk", "9.6": "Bruke ein funksjon", "9.7": "Stigingstal frå to punkt",
    "10.1": "Areal av rektangel", "10.2": "Omkrins av rektangel", "10.3": "Areal av trekant", "10.4": "Volum av prisme", "10.5": "Pytagoras: hypotenus", "10.6": "Pytagoras: katet", "10.7": "Målestokk",
    "11.1": "Gjennomsnitt", "11.2": "Median", "11.3": "Typetal", "11.4": "Variasjonsbreidd", "11.5": "Sannsyn med terning", "11.6": "Terning og hendingar", "11.7": "Trekke éi kule",
    "12.1": "Vekstfaktor ved auke", "12.2": "Vekstfaktor ved nedgang", "12.3": "Ny verdi etter auke", "12.4": "Ny verdi etter nedgang", "12.5": "Auke over to år", "12.6": "Prosentvis nedgang", "12.8": "Opp og ned i prosent",
    "13.1": "Første kvadratsetning", "13.2": "Andre kvadratsetning", "13.3": "Konjugatsetninga", "13.4": "Forkorte rasjonale uttrykk", "13.5": "Forenkle med x²", "13.6": "Kvadratsetning og forenkling", "13.8": "Forkorte med bokstavar",
    "14.1": "Skalering av areal", "14.2": "Skalering av volum", "14.3": "Overflate av kube", "14.5": "Kube med side a + b", "14.7": "Areal mellom to sirklar", "14.8": "Areal uttrykt med R",
    "15.2": "Likningssett: varer", "15.3": "Likningssett: billettar", "15.4": "Sannsyn for svart kule", "15.5": "To uavhengige trekk", "15.6": "Utan tilbakelegging", "15.8": "To kuler utan tilbakelegging",
    "16.1": "Pris med tilbod", "16.5": "Kva tilbod er billegast?"
  };
  function p(ids) { return ids.split(" ").map(function (x) { return "p." + x; }); }
  function r(pre, list) { return list.split(" ").map(function (k) { return pre + "." + k; }); }
  var CH = [
    { id: "h1", n: "Tal og rekneregler", i: "🔢", g: r("1", "1 2 3 4 5 6 7").concat(r("2", "1 2 3 4 5 6 7"), p("tal.hovud tal.neg tal.rekkje tal.avrund tal.prim tal.sff")), fig: [1, 2],
      tips: ["Minus kan bety både eit negativt tal og «trekk frå». To minus etter kvarandre blir pluss: 6 − (−3) = 9.", "Rekkjefølgje: parentes, potens, gonging og deling, og til slutt pluss og minus.", "Gjer alltid eit overslag. Då oppdagar du fort om kommaet står feil."] },
    { id: "h2", n: "Brøk", i: "🍕", g: r("3", "1 2 3 4 5 6 8").concat(r("4", "1 2 3 4 5 7 8"), p("brok.pm brok.gd brok.blanda brok.del brok.konv")), fig: [4],
      tips: ["Pluss og minus: gjer nemnarane like først. Teljarane kan berre leggjast saman når delane er like store.", "Gonging: teljar · teljar og nemnar · nemnar. Deling: gong med den omvende brøken.", "Forkort til slutt ved å dele teljar og nemnar på same tal."] },
    { id: "h3", n: "Prosent og vekstfaktor", i: "💯", g: r("5", "1 2 3 4 5 6 7").concat(r("12", "1 2 3 4 5 6 8"), p("pros.del pros.endring oko.mva")), fig: [5, 12],
      tips: ["Prosent betyr hundredelar: 15 % = 0,15.", "Vekstfaktor: auke med p % gir 1 + p/100, nedgang gir 1 − p/100. Ny verdi = gammal verdi · vekstfaktor.", "Prosentvis endring blir alltid rekna av startverdien. Prosentpoeng er berre differansen mellom to prosenttal."] },
    { id: "h4", n: "Potensar, røter og standardform", i: "⚡", g: p("pot.verdi pot.reglar pot.std pot.stdrekn pot.rot"), fig: [],
      tips: ["aᵐ · aⁿ = aᵐ⁺ⁿ, aᵐ : aⁿ = aᵐ⁻ⁿ og (aᵐ)ⁿ = aᵐ·ⁿ. Alle tal (ikkje 0) opphøgd i 0 er 1.", "Standardform: a · 10ⁿ der 1 ≤ a < 10. Store tal gir positiv n, små tal gir negativ n.", "√49 = 7 fordi 7 · 7 = 49."] },
    { id: "h5", n: "Algebra og kvadratsetningar", i: "🔤", g: r("7", "1 2 3 4 5 6 7 8").concat(r("13", "1 2 3 4 5 6 8"), p("alg.forenkle alg.parentes alg.polyprod alg.kvadset alg.fakt alg.innset alg.formel alg.monster")), fig: [7],
      tips: ["Berre like ledd kan samlast: 3x + 5x = 8x, men 3x + 5 kan ikkje slåast saman.", "Talet framfor ein parentes skal gongast med kvart ledd inni. Minus framfor parentesen snur alle forteikna.", "(a + b)² = a² + 2ab + b², (a − b)² = a² − 2ab + b² og (a + b)(a − b) = a² − b²."] },
    { id: "h6", n: "Likningar og likningssett", i: "⚖️", g: r("8", "1 2 3 4 5 6 7 8").concat(r("15", "2 3"), p("likn.lin likn.brok likn.ulik likn.kvadr likn.sett likn.tekst likn.setttekst")), fig: [8],
      tips: ["Gjer det same på begge sider av likskapsteiknet til x står åleine.", "Ved ulikskapar: gongar eller deler du med eit negativt tal, må teiknet snu.", "Kontroller alltid ved å setje svaret inn i den opphavlege likninga."] },
    { id: "h7", n: "Lineære funksjonar", i: "📈", g: r("9", "1 2 3 4 5 6 7").concat(p("funk.stig funk.likning funk.tolke funk.gjfart funk.skjering")), fig: [],
      tips: ["y = ax + b: a er stigingstalet (endring per eining), b er startverdien (verdien når x = 0).", "Stigingstal mellom to punkt: a = (y₂ − y₁) / (x₂ − x₁).", "Gjennomsnittsfart er endring i strekning delt på endring i tid."] },
    { id: "h8", n: "Forhold, fart og einingar", i: "⏱️", g: r("6", "1 2 3 4 5 6 7").concat(p("forh.del forh.fart forh.tempo forh.tettleik forh.blanding tal.tid")), fig: [6],
      tips: ["Forholdet 3 : 2 betyr fem like delar til saman. Finn først kor mykje éin del er.", "s = v · t. Gjer minutt om til timar (del på 60) før du reknar med km/t.", "1 m/s = 3,6 km/t. Tempo (min/km) er noko anna enn fart (km/t)."] },
    { id: "v1", n: "Vinklar, areal og Pytagoras", i: "📐", g: r("10", "1 2 3 4 5 6 7").concat(p("geo.vinkel geo.areal geo.omkrins geo.pyt geo.koord")), fig: [10],
      tips: ["Vinkelsummen i ein trekant er 180°, i ein n-kant (n − 2) · 180°.", "Trekant: A = g · h / 2. Sirkel: A = πr² og O = 2πr.", "Pytagoras gjeld berre i rettvinkla trekantar: a² + b² = c², der c er den lengste sida."] },
    { id: "v2", n: "Formlikskap og skalering", i: "🔍", g: r("14", "1 2").concat(p("geo.formlik geo.transform")), fig: [],
      tips: ["I formlike figurar er alle sider gonga med same tal k.", "Blir lengdene gonga med k, blir arealet gonga med k² og volumet med k³.", "Målestokk 1 : 50 000 betyr at 1 cm på kartet er 50 000 cm = 500 m i røynda."] },
    { id: "v3", n: "Volum, overflate og einingar", i: "🧊", g: r("14", "3 5 7 8").concat(p("geo.volum geo.overflate geo.eining")), fig: [],
      tips: ["Prisme og sylinder: V = G · h. Pyramide og kjegle: V = G · h / 3. Kule: V = 4πr³/3.", "Overflate er summen av areala til alle sideflatene.", "1 dm³ = 1 L. 1 m² = 10 000 cm² fordi 1 m = 100 cm i begge retningar."] },
    { id: "v4", n: "Statistikk", i: "📊", g: r("11", "1 2 3 4").concat(p("stat.sentral stat.frekvens stat.manglande stat.kvartil stat.sektor")), fig: [11],
      tips: ["Gjennomsnitt: summen delt på talet på verdiar. Median: midtarste verdi når tala er sorterte.", "Typetal er den vanlegaste verdien. Variasjonsbreidd er største minus minste.", "Relativ frekvens = frekvens / total. I eit sektordiagram blir det · 360°."] },
    { id: "v5", n: "Sannsyn og kombinatorikk", i: "🎲", g: r("11", "5 6 7").concat(r("15", "4 5 6 8"), p("sanns.enkel sanns.terningar sanns.trekk sanns.komb sanns.forventa")), fig: [15],
      tips: ["P = gunstige utfall / moglege utfall, når alle utfalla er like sannsynlege.", "Sannsynet for at fleire ting skjer etter kvarandre: gong sannsyna. Utan tilbakelegging endrar teljar og nemnar seg.", "Tal på kombinasjonar: gong tala på val (multiplikasjonsprinsippet)."] },
    { id: "v6", n: "Økonomi", i: "💰", g: r("16", "1 5").concat(p("oko.rente oko.lan oko.lonn oko.valuta oko.einingspris oko.budsjett")), fig: [],
      tips: ["Renters rente: beløp · (1 + r/100)ⁿ.", "Serielån har like store avdrag. Annuitetslån har like store terminbeløp.", "Samanlikn pris per eining (kr per kg eller kr per stk.) når du vel mellom tilbod."] },
    { id: "v7", n: "Funksjonar og modellering", i: "📉", g: p("funk.kvadr funk.eksp funk.vekstkalk funk.type funk.prop"), fig: [],
      tips: ["Lineær: same tillegg kvart steg. Eksponentiell: same faktor kvart steg.", "Omvendt proporsjonal: x · y er konstant. Andregradsfunksjon: grafen er ei parabel.", "Ein modell gjeld berre så lenge føresetnadene held. Vurder alltid om svaret er rimeleg."] },
    { id: "v8", n: "Programmering", i: "💻", g: p("prog.var prog.lokke prog.while prog.if prog.funk prog.liste"), fig: [],
      tips: ["Les koden linje for linje og skriv opp verdien av variablane etter kvar linje.", "range(a, b) gir a, a + 1, …, b − 1. Løkka stoppar før b.", "x ** 2 betyr x², og i % 2 == 0 betyr at i er eit partal."] }
  ];
  CH.forEach(function (c) { c.g = c.g.filter(function (id) { return !!gen(id); }); });
  var CHB = {}, CHOF = {}; CH.forEach(function (c) { CHB[c.id] = c; c.g.forEach(function (g) { if (!CHOF[g]) CHOF[g] = c.id; }); });
  var PROF = {
    haust: { n: "10. klasse haust", k: "Haust", ch: ["h1", "h2", "h3", "h4", "h5", "h6", "h7", "h8"], d: "Tal, brøk, prosent, potensar, algebra, likningar og lineære funksjonar – det som typisk blir testa på hausttentamen." },
    var: { n: "10. klasse vår", k: "Vår", ch: ["v1", "v2", "v3", "v4", "v5", "v6", "v7", "v8"], d: "Geometri, statistikk, sannsyn, økonomi, modellering og programmering – stoffet frå våren." },
    eksamen: { n: "Eksamen i 10. klasse", k: "Eksamen", ch: ["h1", "h2", "h3", "h4", "h8", "h5", "h6", "h7", "v7", "v1", "v2", "v3", "v4", "v5", "v6", "v8"], d: "Heile pensumet på ungdomstrinnet etter læreplanen (LK20), samla til eksamen." }
  };
  var TESTS = {
    haust: { n: "Mini-hausttentamen", i: "🍂", d: "12 tilfeldige oppgåver frå haustpensumet: éi frå kvart kapittel og 4 ekstra frå kapittel der du står svakast." },
    var: { n: "Mini-vårtentamen", i: "🌱", d: "12 tilfeldige oppgåver: 9 frå vårpensumet (éi frå kvart kapittel og éi ekstra) og 3 frå hausten." },
    eksamen: { n: "Mini-eksamen", i: "🎓", d: "16 tilfeldige oppgåver, éi frå kvart kapittel. Del 1 (8 oppgåver) utan hjelpemiddel, del 2 (8 oppgåver) med kalkulator." }
  };

  /* ================================================================ generatorar */
  function gen(id) { return H[id] || (P.byId[id] && P.byId[id].gen) || null; }
  function sname(id) { return NAMES[id] || (P.byId[id] && P.byId[id].namn) || id; }
  function kalk(id) { return !!(P.byId[id] && P.byId[id].kalk); }
  function hashS(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function plain(s) { return String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, ""); }
  var SEENK = "matte.v8.sett", seen = null;
  function make(id) {
    var g = gen(id); if (!g) return null;
    if (!seen) { try { seen = JSON.parse(localStorage.getItem(SEENK) || "[]"); } catch (e) { seen = []; } }
    var set = {}; seen.forEach(function (x) { set[x] = 1; });
    var v, h;
    for (var k = 0; k < 40; k++) { try { v = g(); } catch (e) { v = null; continue; } h = hashS(id + "|" + plain(v.q) + "|" + plain(v.m) + "|" + (v.code || "")); if (!set[h]) break; }
    if (!v) return null;
    seen.push(h); if (seen.length > 4000) seen = seen.slice(-4000);
    try { localStorage.setItem(SEENK, JSON.stringify(seen)); } catch (e) {}
    return v;
  }

  /* ================================================================ lagring */
  var KEY = "matte.v8", S;
  function load() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s) {
      s = {};
      try { var o = JSON.parse(localStorage.getItem("matte.oving.v1") || "{}"); if (o.days) s.days = o.days.slice(); } catch (e) {}
      try { var m = JSON.parse(localStorage.getItem("matte.v1") || "{}"); if (m.set) { s.theme = m.set.theme; s.fs = m.set.fs; } } catch (e) {}
    }
    s.profile = PROF[s.profile] ? s.profile : "haust"; s.dagens = s.dagens === "fritt" ? "fritt" : "malretta";
    s.theme = s.theme || "auto"; s.fs = s.fs || 1; s.log = s.log || []; s.days = s.days || []; s.tests = s.tests || [];
    return s;
  }
  function save() { if (S.log.length > 6000) S.log = S.log.slice(-6000); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Klarte ikkje å lagre. Er lagringsplassen full?"); } }
  S = load();
  function logAnswer(g, rr, src) { S.log.push({ t: Date.now(), g: g, c: CHOF[g], r: rr, s: src }); save(); }

  /* ================================================================ tid */
  function dstr(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function today() { return dstr(new Date()); }
  function addDays(k, from) { var d = from ? new Date(from + "T12:00:00") : new Date(); d.setDate(d.getDate() + k); return dstr(d); }
  function daysBetween(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5); }
  function nnDate(s) { var x = String(s).split("-"); return (+x[2]) + "." + (+x[1]) + "."; }
  function ago(ts) { var d = daysBetween(dstr(new Date(ts)), today()); return d <= 0 ? "i dag" : d === 1 ? "i går" : d + " dagar sidan"; }
  function mmss(sec) { sec = Math.round(sec); return Math.floor(sec / 60) + ":" + ("0" + sec % 60).slice(-2); }

  /* ================================================================ analyse */
  function chLog(c) { return S.log.filter(function (e) { return e.c === c; }); }
  function streakOf(list) { var k = 0; for (var i = list.length - 1; i >= 0 && list[i].r === 2; i--) k++; return k; }
  function bestStreakOf(list) { var b = 0, k = 0; list.forEach(function (e) { k = e.r === 2 ? k + 1 : 0; b = Math.max(b, k); }); return b; }
  function scoreOf(list, nmax) {
    var L = list.slice(-(nmax || 12)), sw = 0, sv = 0;
    for (var i = L.length - 1, w = 1; i >= 0; i--, w *= 0.85) { sw += w; sv += w * L[i].r / 2; }
    return L.length ? (sv + 0.5) / (sw + 1) : null;
  }
  function level(s) {
    if (s === null || s === undefined) return { k: "none", t: "Ikkje starta", c: "var(--mut)" };
    if (s >= 0.85) return { k: "sikker", t: "Sikker", c: "var(--ok)" };
    if (s >= 0.65) return { k: "god", t: "God på veg", c: "var(--pri)" };
    if (s >= 0.4) return { k: "arbeid", t: "Under arbeid", c: "var(--warn)" };
    return { k: "treng", t: "Treng øving", c: "var(--bad)" };
  }
  function chInfo(c) {
    var L = chLog(c), l5 = L.slice(-5), prev = L.slice(-10, -5);
    return { L: L, l5: l5, ok5: l5.filter(function (e) { return e.r === 2; }).length, prev5: prev.length === 5 ? prev.filter(function (e) { return e.r === 2; }).length : null,
      streak: streakOf(L), best: bestStreakOf(L), score: scoreOf(L), last: L.length ? L[L.length - 1].t : null };
  }
  function skillInfo(g) { var L = S.log.filter(function (e) { return e.g === g; }); return { n: L.length, score: scoreOf(L, 6), ok: L.filter(function (e) { return e.r === 2; }).length }; }
  function dayStreak() {
    var set = {}; S.days.forEach(function (d) { set[d] = 1; });
    var t = today(), d = set[t] ? t : addDays(-1), cur = 0; while (set[d]) { cur++; d = addDays(-1, d); }
    var best = 0, run = 0, prev = null; S.days.slice().sort().forEach(function (x) { run = prev && daysBetween(prev, x) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = x; });
    return { cur: cur, best: Math.max(best, cur), today: !!set[t] };
  }
  function profCh() { return PROF[S.profile].ch.map(function (id) { return CHB[id]; }); }

  /* ================================================================ små UI-delar */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(q, el) { return (el || document).querySelector(q); }
  function $$(q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); }
  function toast(m) { var t = $("#toast"); if (!t) return; t.textContent = m; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2400); }
  function win(c, big) {
    var I = chInfo(c), dots = "";
    for (var k = 0; k < 5; k++) { var e = I.l5[k]; dots += '<i class="d ' + (e ? (e.r === 2 ? "ok" : e.r === 1 ? "half" : "no") : "") + '" title="' + (e ? (e.r === 2 ? "Rett" : e.r === 1 ? "Rett etter nytt forsøk" : "Feil") : "Ikkje gjort") + '"></i>'; }
    return '<span class="win' + (big ? " big" : "") + '" aria-label="' + I.ok5 + " av dei siste 5 rett, " + I.streak + ' rette på rad"><span class="dots">' + dots + '</span><b>' + I.ok5 + "/5</b>" +
      '<span class="str' + (I.streak ? "" : " off") + '">🔥 ' + I.streak + "</span></span>";
  }
  function pill(lv) { return '<span class="lv" style="--lc:' + lv.c + '">' + lv.t + "</span>"; }
  function gauge(s, size) {
    size = size || 92; var rr = size / 2 - 7, C = 2 * Math.PI * rr, v = s === null ? 0 : s, lv = level(s);
    return '<svg class="gauge" viewBox="0 0 ' + size + " " + size + '" width="' + size + '" height="' + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + rr + '" fill="none" stroke="var(--line)" stroke-width="9"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + rr + '" fill="none" stroke="' + lv.c + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + C * v + " " + C + '" transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/>' +
      '<text x="50%" y="54%" text-anchor="middle" font-size="' + size / 4.6 + '" font-weight="800" fill="currentColor">' + (s === null ? "–" : Math.round(v * 100) + "%") + "</text></svg>";
  }
  function spark(L) {
    if (L.length < 4) return "";
    var pts = [], k = 5; for (var i = 0; i < L.length; i++) { var a = L.slice(Math.max(0, i - k + 1), i + 1); pts.push(a.reduce(function (s, e) { return s + e.r / 2; }, 0) / a.length); }
    pts = pts.slice(-40); var W = 300, Hh = 60, d = pts.map(function (v, i) { return (i ? "L" : "M") + (i / (pts.length - 1) * W).toFixed(1) + " " + (Hh - 4 - v * (Hh - 8)).toFixed(1); }).join(" ");
    return '<svg viewBox="0 0 ' + W + " " + Hh + '" class="spark" preserveAspectRatio="none"><path d="M0 ' + (Hh - 4 - 0.5 * (Hh - 8)) + "H" + W + '" stroke="var(--line)" stroke-dasharray="4 4"/><path d="' + d + '" fill="none" stroke="var(--pri)" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  }
  var IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 21V5"/></svg>',
    test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2h9"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'
  };
  function applyTheme() {
    var dark = S.theme === "dark" || (S.theme === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    document.documentElement.style.setProperty("--fs", S.fs);
  }
  applyTheme();
  if (window.matchMedia) { var mq = matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", applyTheme); }

  /* ================================================================ navigasjon */
  var view = { v: "home" };
  function go(v, replace) { view = v; try { if (replace) history.replaceState(v, ""); else history.pushState(v, ""); } catch (e) {} render(); window.scrollTo(0, 0); }
  window.addEventListener("popstate", function (e) {
    if (OV) { closeOv(true); return; }
    view = (e.state && e.state.v) ? e.state : { v: "home" }; render();
  });
  try { history.replaceState(view, ""); } catch (e) {}
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go]"); if (!b) return;
    var v = b.getAttribute("data-go"); if (v === "back") { history.back(); return; }
    var o = { v: v }; if (b.dataset.c) o.c = b.dataset.c; go(o);
  });
  function top(title, sub, back) {
    return '<div class="top">' + (back ? '<button type="button" class="ib" data-go="back" aria-label="Tilbake">' + IC.back + "</button>" : "") +
      "<h1>" + (sub ? '<span class="sub">' + sub + "</span>" : "") + title + '</h1><button type="button" class="ib" data-go="settings" aria-label="Innstillingar">' + IC.gear + "</button></div>";
  }
  function navBar() {
    var cur = view.v === "chapter" ? "chapters" : view.v === "settings" ? "" : view.v;
    NAV.innerHTML = '<div>' + [["home", "Heim", IC.home], ["chapters", "Kapittel", IC.book], ["tests", "Test deg", IC.test]].map(function (x) {
      return '<button type="button" data-go="' + x[0] + '" class="' + (cur === x[0] ? "on" : "") + '">' + x[2] + "<span>" + x[1] + "</span></button>";
    }).join("") + "</div>";
  }
  function render() {
    navBar();
    ({ home: vHome, chapters: vChapters, chapter: vChapter, tests: vTests, settings: vSettings }[view.v] || vHome)();
  }
  function profSeg() {
    return '<div class="seg" role="radiogroup" aria-label="Profil">' + Object.keys(PROF).map(function (k) {
      return '<button type="button" data-prof="' + k + '" class="' + (S.profile === k ? "on" : "") + '" aria-pressed="' + (S.profile === k) + '">' + PROF[k].k + "</button>";
    }).join("") + "</div>";
  }
  function bindProf() { $$("[data-prof]").forEach(function (b) { b.addEventListener("click", function () { S.profile = b.dataset.prof; save(); render(); toast("Profil: " + PROF[S.profile].n); }); }); }

  /* ================================================================ HEIM */
  function highlights() {
    var c = [], ds = dayStreak(), wk = S.log.filter(function (e) { return Date.now() - e.t < 7 * 864e5; });
    if (ds.cur >= 2) c.push({ s: 50 + ds.cur, i: "🔥", t: ds.cur + " dagar på rad", d: ds.today ? "med dagens fem. Dagens økt er gjort – sterkt!" : "med dagens fem. Ta dagens fem for å halde rekkja." + (ds.best > ds.cur ? " Rekorden er " + ds.best + "." : "") });
    profCh().forEach(function (ch) {
      var I = chInfo(ch.id);
      if (I.streak >= 3) c.push({ s: 40 + 2 * I.streak, i: "🎯", t: I.streak + " rette på rad", d: "i " + ch.n + (I.streak >= I.best && I.best >= 4 ? ". Det er ny rekord i kapittelet!" : "."), c: ch.id });
      if (I.prev5 !== null && I.ok5 - I.prev5 >= 2) c.push({ s: 45 + 5 * (I.ok5 - I.prev5), i: "📈", t: "Frå " + I.prev5 + "/5 til " + I.ok5 + "/5", d: "i " + ch.n + ". Det du øver på, sit betre no.", c: ch.id });
      if (I.score !== null && I.score >= 0.85 && I.L.length >= 8) c.push({ s: 34 + I.score * 4, i: "⭐", t: "Sikker i " + ch.n, d: "Kunnskapsnivå " + Math.round(I.score * 100) + " % basert på dei siste svara.", c: ch.id });
    });
    if (wk.length >= 10) c.push({ s: 30 + wk.length / 5, i: "💪", t: wk.length + " oppgåver denne veka", d: wk.filter(function (e) { return e.r === 2; }).length + " av dei var rette på første forsøk." });
    Object.keys(TESTS).forEach(function (k) {
      var T = S.tests.filter(function (x) { return x.type === k; }); if (T.length < 2) return;
      var a = T[T.length - 1], b = T[T.length - 2]; if (a.grade > b.grade) c.push({ s: 62 + a.grade, i: "🏅", t: "Karakter " + a.grade + " på " + TESTS[k].n.toLowerCase(), d: "Opp frå " + b.grade + " sist gong." });
    });
    return c.sort(function (x, y) { return y.s - x.s; });
  }
  function suggestions() {
    var out = [];
    profCh().forEach(function (ch) {
      var I = chInfo(ch.id), weakest = null;
      ch.g.forEach(function (g) { var si = skillInfo(g); if (si.n && (weakest === null || si.score < weakest.s)) weakest = { g: g, s: si.score }; });
      if (!I.L.length) { out.push({ s: 0.42 + Math.random() * 0.05, ch: ch, why: "Ikkje starta enno" }); return; }
      if (I.L.length < 3) { out.push({ s: 0.5, ch: ch, why: "Berre " + I.L.length + " oppgåve" + (I.L.length > 1 ? "r" : "") + " så langt" }); return; }
      var s = 1 - I.score, why = I.ok5 + " av dei siste 5 rett";
      var stale = daysBetween(dstr(new Date(I.last)), today()); if (stale >= 7 && I.score < 0.85) { s += 0.2; why = "Ikkje øvd på " + stale + " dagar"; }
      if (weakest && weakest.s < 0.6) why += " · mest å hente i «" + sname(weakest.g).toLowerCase() + "»";
      out.push({ s: s, ch: ch, why: why, g: weakest && weakest.s < 0.6 ? weakest.g : null });
    });
    return out.sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
  }
  function vHome() {
    var ds = dayStreak(), hl = highlights(), sg = suggestions(), done = ds.today, prof = PROF[S.profile];
    var h = '<div class="top"><h1 class="hello">Hei! 👋</h1><button type="button" class="ib" data-go="settings" aria-label="Innstillingar">' + IC.gear + "</button></div>" + profSeg();
    if (hl.length) {
      var a = hl[0];
      h += '<div class="card hero"><div class="hi">' + a.i + '</div><div class="grow"><h2>' + esc(a.t) + '</h2><p>' + esc(a.d) + "</p></div></div>";
      if (hl.length > 1) h += '<div class="minis">' + hl.slice(1, 3).map(function (x) { return '<div class="mini"><span>' + x.i + "</span><div><b>" + esc(x.t) + "</b><small>" + esc(x.d) + "</small></div></div>"; }).join("") + "</div>";
    } else h += '<div class="card hero"><div class="hi">🚀</div><div class="grow"><h2>Klar for å byrje?</h2><p>Start med dagens fem. Fem korte oppgåver – så ser du kvar du står.</p></div></div>';
    h += '<div class="card"><div class="row"><h2 class="grow">🔁 Dagens fem</h2><span class="fire' + (ds.cur ? "" : " off") + '">🔥 ' + ds.cur + "</span></div>" +
      '<p class="small">' + (done ? "Gjort i dag ✓ " + (ds.cur > 1 ? "– " + ds.cur + " dagar på rad!" : "Kom tilbake i morgon for å byggje streak.") : ds.cur ? ds.cur + (ds.cur === 1 ? " dag" : " dagar") + " på rad. Gjer dagens fem for å halde rekkja." : "Gjer dagens fem kvar dag og byggj ein streak.") + "</p>" +
      '<div class="seg sm"><button type="button" data-dm="malretta" class="' + (S.dagens === "malretta" ? "on" : "") + '">🎯 Målretta</button><button type="button" data-dm="fritt" class="' + (S.dagens === "fritt" ? "on" : "") + '">🎲 Fritt frå pensum</button></div>' +
      '<p class="small mut">' + (S.dagens === "fritt" ? "Fem oppgåver frå ulike kapittel i «" + prof.n + "»." : "Fem oppgåver retta mot det du slit med. Det du kan godt, kjem sjeldnare.") + "</p>" +
      '<button type="button" class="btn full ' + (done ? "sec" : "acc") + '" id="d5">' + (done ? "Ta fem til" : "Start dagens fem") + "</button></div>";
    h += '<div class="card"><h2>💡 Øv meir på</h2>' + sg.map(function (x) {
      return '<div class="sug"><span class="ic">' + x.ch.i + '</span><div class="grow"><b>' + x.ch.n + "</b><small>" + esc(x.why) + '</small></div><button type="button" class="btn sm" data-ovch="' + x.ch.id + '"' + (x.g ? ' data-ovg="' + x.g + '"' : "") + ">Øv</button></div>";
    }).join("") + "</div>";
    h += '<div class="card"><div class="row"><h2 class="grow">📚 Kapitla dine</h2><button type="button" class="lnk" data-go="chapters">Sjå alle</button></div><p class="small mut">Siste 5 svar per kapittel og rette på rad.</p>' + profCh().map(function (ch) {
      return '<button type="button" class="crow" data-go="chapter" data-c="' + ch.id + '"><span class="ic">' + ch.i + '</span><span class="grow nm">' + ch.n + "</span>" + win(ch.id) + "</button>";
    }).join("") + "</div>";
    ROOT.innerHTML = h; bindProf();
    $("#d5").addEventListener("click", startDagens);
    $$("[data-dm]").forEach(function (b) { b.addEventListener("click", function () { S.dagens = b.dataset.dm; save(); render(); }); });
    $$("[data-ovch]").forEach(function (b) { b.addEventListener("click", function () { practice(b.dataset.ovch, b.dataset.ovg || null); }); });
  }

  /* ================================================================ KAPITTEL */
  function vChapters() {
    var h = top("Kapittel", PROF[S.profile].n) + profSeg() + '<p class="small mut">' + PROF[S.profile].d + "</p>";
    profCh().forEach(function (ch) {
      var I = chInfo(ch.id), lv = level(I.score);
      h += '<button type="button" class="item" data-go="chapter" data-c="' + ch.id + '"><span class="ic big">' + ch.i + '</span><span class="grow"><b>' + ch.n + "</b><span class=\"meta\">" + pill(lv) +
        '<small>' + ch.g.length + " oppgåvetypar" + (I.L.length ? " · " + I.L.length + " løyst" : "") + "</small></span>" + win(ch.id) + "</span></button>";
    });
    ROOT.innerHTML = h; bindProf();
  }
  function vChapter() {
    var ch = CHB[view.c]; if (!ch) return go({ v: "chapters" }, true);
    var I = chInfo(ch.id), lv = level(I.score), tried = [], weak = [], strong = [], untried = [];
    ch.g.forEach(function (g) { var si = skillInfo(g); if (!si.n) untried.push(g); else { tried.push(g); if (si.score >= 0.75 && si.n >= 2) strong.push([g, si]); else if (si.score < 0.55) weak.push([g, si]); } });
    weak.sort(function (a, b) { return a[1].score - b[1].score; }); strong.sort(function (a, b) { return b[1].score - a[1].score; });
    var wk = I.L.filter(function (e) { return Date.now() - e.t < 7 * 864e5; }), days = {}; I.L.forEach(function (e) { days[dstr(new Date(e.t))] = 1; });
    var firstOk = I.L.filter(function (e) { return e.r === 2; }).length, fromTest = I.L.filter(function (e) { return e.s === "t"; });
    var h = top(ch.n, ch.i + " Kapittel", true);
    h += '<div class="card"><div class="row"><div class="grow"><h2>Siste 5 svar</h2><p class="small mut">Prikkane viser dei fem siste svara. Grøn = rett, gul = rett etter nytt forsøk, raud = feil.</p></div></div>' + win(ch.id, true) +
      '<button type="button" class="btn full acc" id="pr" style="margin-top:12px">Øv på kapittelet</button><p class="small mut c">Oppgåvene blir laga på nytt kvar gong – du går aldri tom.</p></div>';
    h += '<div class="card"><h2>🧠 Kunnskap no</h2><div class="row">' + gauge(I.score) + '<div class="grow"><p>' + pill(lv) + "</p><p class=\"small\">" +
      (I.score === null ? "Løys nokre oppgåver, så viser analysen kvar du står." : "Basert på dei siste " + Math.min(12, I.L.length) + " svara i kapittelet, der dei nyaste tel mest. " +
        (lv.k === "sikker" ? "Du har god kontroll. Hald det ved like med dagens fem." : lv.k === "god" ? "Godt grunnlag. Øv på det som står under «mest å hente»." : lv.k === "arbeid" ? "Du er på veg. Ta nokre oppgåver kvar dag, så stig dette fort." : "Her er det mykje å hente. Start med éin oppgåvetype om gongen.")) +
      '</p><p class="small mut">Du har prøvd ' + tried.length + " av " + ch.g.length + " oppgåvetypar.</p></div></div>" + (spark(I.L) ? '<p class="small mut" style="margin:10px 0 2px">Utvikling (glidande snitt av 5 svar)</p>' + spark(I.L) : "");
    if (strong.length) h += '<h3>💪 Dette sit</h3><div class="chips">' + strong.slice(0, 6).map(function (x) { return '<button type="button" class="chip ok" data-sk="' + x[0] + '">' + esc(sname(x[0])) + "</button>"; }).join("") + "</div>";
    if (weak.length) h += '<h3>🎯 Mest å hente</h3><div class="chips">' + weak.slice(0, 6).map(function (x) { return '<button type="button" class="chip no" data-sk="' + x[0] + '">' + esc(sname(x[0])) + " · " + x[1].ok + "/" + x[1].n + "</button>"; }).join("") + "</div>";
    if (untried.length) h += '<h3>🆕 Ikkje prøvd enno</h3><div class="chips">' + untried.slice(0, 8).map(function (g) { return '<button type="button" class="chip" data-sk="' + g + '">' + esc(sname(g)) + "</button>"; }).join("") + (untried.length > 8 ? '<span class="small mut">+ ' + (untried.length - 8) + " til</span>" : "") + "</div>";
    h += '<p class="small mut">Trykk på ein oppgåvetype for å øve berre på den.</p></div>';
    h += '<div class="card"><h2>📋 Kva du har gjort</h2><div class="stats">' +
      stat(I.L.length, "oppgåver løyst") + stat(I.L.length ? Math.round(firstOk / I.L.length * 100) + " %" : "–", "rett på første forsøk") + stat(I.best, "flest rette på rad") +
      stat(Object.keys(days).length, "dagar øvd") + stat(wk.length, "denne veka") + stat(fromTest.length, "frå testar") + "</div>" +
      (I.last ? '<p class="small mut">Sist øvd ' + ago(I.last) + ".</p>" : "") + "</div>";
    h += '<div class="card"><h2>📖 Kort forklart</h2><ul class="tips">' + ch.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
      ch.fig.filter(function (k) { return FIG[k]; }).map(function (k) { return '<div class="fig">' + FIG[k].svg + '</div><p class="small mut">' + FIG[k].cap + "</p>"; }).join("") + "</div>";
    h += '<div class="card"><h2>Alle oppgåvetypar</h2>' + ch.g.map(function (g) {
      var si = skillInfo(g), l = level(si.n ? si.score : null);
      return '<button type="button" class="srow" data-sk="' + g + '"><span class="grow">' + esc(sname(g)) + (kalk(g) ? ' <span class="kalk">🖩</span>' : "") + '</span><span class="small mut">' + (si.n ? si.ok + "/" + si.n : "") + '</span><i class="dot" style="background:' + l.c + '"></i></button>';
    }).join("") + "</div>";
    ROOT.innerHTML = h;
    $("#pr").addEventListener("click", function () { practice(ch.id); });
    $$("[data-sk]").forEach(function (b) { b.addEventListener("click", function () { practice(ch.id, b.dataset.sk); }); });
  }
  function stat(v, l) { return '<div class="st"><b>' + v + "</b><small>" + l + "</small></div>"; }

  /* ================================================================ TEST DEG */
  function vTests() {
    var h = top("Test deg", "Mini-tentamen") + '<p class="small mut">Nye, tilfeldige oppgåver kvar gong. Du får ikkje vite om svara er rette før du leverer. Etterpå får du ein rapport, forslag til øving og eit karakteranslag.</p>';
    Object.keys(TESTS).forEach(function (k) {
      var T = TESTS[k], hist = S.tests.filter(function (x) { return x.type === k; }), last = hist[hist.length - 1];
      h += '<div class="card"><div class="row"><span class="ic big">' + T.i + '</span><div class="grow"><h2>' + T.n + '</h2><p class="small mut">' + T.d + "</p></div></div>";
      if (hist.length) h += '<div class="hist">' + hist.slice(-8).map(function (x) { return '<span class="hb" style="--h:' + x.grade * 15 + 'px" title="' + nnDate(x.date) + '"><i></i><b>' + x.grade + "</b></span>"; }).join("") + "</div>" +
        '<p class="small mut">Sist: karakter ' + last.grade + (last.lo !== undefined && last.lo !== last.hi ? " (sannsynleg " + last.lo + "–" + last.hi + ")" : "") + " (" + last.ok + "/" + last.n + " rett) " + ago(last.ts || Date.now()) + ".</p>";
      h += '<button type="button" class="btn full" data-test="' + k + '">Start ' + T.n.toLowerCase() + "</button></div>";
    });
    h += '<p class="small mut">Karakteren blir vist som eit anslag med eit sannsynleg spenn. På ei ekte prøve tel òg framgangsmåte, forklaringar og fleire oppgåvetypar.</p>';
    ROOT.innerHTML = h;
    $$("[data-test]").forEach(function (b) { b.addEventListener("click", function () { startTest(b.dataset.test); }); });
  }

  /* ================================================================ INNSTILLINGAR */
  function vSettings() {
    var h = top("Innstillingar", "", true);
    h += '<div class="card"><h2>Profil</h2><div class="opts">' + Object.keys(PROF).map(function (k) {
      return '<label class="' + (S.profile === k ? "on" : "") + '"><input type="radio" name="prof" value="' + k + '"' + (S.profile === k ? " checked" : "") + "><span><b>" + PROF[k].n + "</b><small>" + PROF[k].d + " " + PROF[k].ch.length + " kapittel.</small></span></label>";
    }).join("") + "</div></div>";
    h += '<div class="card"><h2>Dagens fem</h2><div class="opts">' +
      opt("dagens", "malretta", "🎯 Målretta", "Mest oppgåver frå kapittel og oppgåvetypar du har svart feil på.") +
      opt("dagens", "fritt", "🎲 Fritt frå pensum", "Tilfeldige oppgåver frå ulike kapittel i profilen.") + "</div></div>";
    h += '<div class="card"><h2>Utsjånad</h2><div class="seg sm">' + [["light", "Lys"], ["dark", "Mørk"], ["auto", "Følg telefonen"]].map(function (x) { return '<button type="button" data-th="' + x[0] + '" class="' + (S.theme === x[0] ? "on" : "") + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      '<div class="row" style="margin-top:10px"><span class="grow">Tekststorleik</span><b id="fsv">' + Math.round(S.fs * 100) + ' %</b></div><input type="range" id="fs" min="0.85" max="1.3" step="0.05" value="' + S.fs + '"></div>';
    h += '<div class="card"><h2>Sikkerheitskopi</h2><p class="small mut">Lagre all framgang som ei fil, til dømes i Google Drive. Fila kan hentast inn att på same eller ei anna eining.</p>' +
      '<button type="button" class="btn full" id="exp">⬇ Lagre sikkerheitskopi</button><label class="btn ghost full" style="margin-top:8px">⬆ Hent inn frå fil<input type="file" id="imp" accept=".json,application/json" hidden></label><div id="impm"></div></div>';
    h += '<div class="card"><h2>Nullstill</h2><p class="small mut">Slettar all framgang, streak og testresultat på denne eininga.</p><button type="button" class="btn ghost full danger" id="rst">Nullstill alt</button></div>';
    h += '<p class="small mut c">Matematikk som gir meining · versjon 8 · alt blir lagra berre på denne eininga.</p>';
    ROOT.innerHTML = h;
    $$("input[type=radio]").forEach(function (i) { i.addEventListener("change", function () { if (i.name === "prof") S.profile = i.value; else S[i.name] = i.value; save(); render(); }); });
    $$("[data-th]").forEach(function (b) { b.addEventListener("click", function () { S.theme = b.dataset.th; save(); applyTheme(); render(); }); });
    $("#fs").addEventListener("input", function () { S.fs = +this.value; $("#fsv").textContent = Math.round(S.fs * 100) + " %"; applyTheme(); save(); });
    $("#exp").addEventListener("click", exportData);
    $("#imp").addEventListener("change", function () { if (this.files && this.files[0]) importData(this.files[0]); });
    $("#rst").addEventListener("click", function () {
      var b = this; if (!b.dataset.arm) { b.dataset.arm = "1"; b.textContent = "Trykk igjen for å stadfeste"; setTimeout(function () { if (b.isConnected) { delete b.dataset.arm; b.textContent = "Nullstill alt"; } }, 4000); return; }
      var keep = { theme: S.theme, fs: S.fs, profile: S.profile }; S = { theme: keep.theme, fs: keep.fs, profile: keep.profile }; S = (function () { localStorage.removeItem(KEY); localStorage.removeItem(SEENK); seen = null; var s = load(); s.theme = keep.theme; s.fs = keep.fs; s.profile = keep.profile; return s; })(); save(); toast("Nullstilt"); go({ v: "home" });
    });
  }
  function opt(k, v, t, d) { return '<label class="' + (S[k] === v ? "on" : "") + '"><input type="radio" name="' + k + '" value="' + v + '"' + (S[k] === v ? " checked" : "") + "><span><b>" + t + "</b><small>" + d + "</small></span></label>"; }
  function exportData() {
    var txt = JSON.stringify({ app: "matte", v: 8, dato: today(), data: S }), name = "matte-framgang-" + today() + ".json", blob = new Blob([txt], { type: "application/json" });
    try { var f = new File([blob], name, { type: "application/json" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: "Matte – framgang" }).catch(function () {}); return; } } catch (e) {}
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function importData(file) {
    var rd = new FileReader(), m = $("#impm");
    rd.onload = function () {
      var o; try { o = JSON.parse(rd.result); } catch (e) { o = null; }
      if (!o || o.app !== "matte" || !o.data || o.v !== 8) { m.innerHTML = '<div class="fb bad">Fila er ikkje ein sikkerheitskopi frå denne versjonen av appen.</div>'; return; }
      m.innerHTML = '<div class="fb info">Kopien er frå ' + nnDate(o.dato) + ' og erstattar framgangen på denne eininga.</div><button type="button" class="btn full" id="impok">Hent inn kopien</button>';
      $("#impok").addEventListener("click", function () { try { localStorage.setItem(KEY, JSON.stringify(o.data)); } catch (e) {} S = load(); applyTheme(); toast("Framgangen er henta inn"); go({ v: "home" }); });
    };
    rd.readAsText(file);
  }

  /* ================================================================ OVERLEGG: øving, dagens fem, test */
  var OV = null, SES = null;
  function openOv() {
    if (!OV) {
      OV = document.createElement("div"); OV.id = "ov"; OV.setAttribute("role", "dialog"); OV.setAttribute("aria-modal", "true");
      document.body.appendChild(OV); document.body.style.overflow = "hidden";
      try { history.pushState(Object.assign({}, view, { _ov: 1 }), ""); } catch (e) {}
    }
    return OV;
  }
  function closeOv(fromPop) {
    if (!OV) return; clearInterval(SES && SES.timer); OV.remove(); OV = null; SES = null; document.body.style.overflow = "";
    if (!fromPop) { try { history.back(); } catch (e) {} } else render();
  }
  function keys(c) {
    var k = P.keys ? P.keys(c) : null; if (k) return k;
    if (c.t === "expr") return c.vars === "R" ? ["R", "π", "²", "/", "(", ")", "·", "−", "+"] : c.vars === "n" ? ["n", "−", "+", "·"] : ["x", "a", "b", "²", "(", ")", "/", "·", "−", "+"];
    if (c.t === "frac") return ["/", "−", ","];
    if (c.t === "assign") return Object.keys(c.v).concat(["=", ",", "−"]);
    if (c.t === "ineq") return ["x", "<", ">", "−"];
    if (c.t === "num" && /pi/.test(c.v)) return ["π", "·", ",", "−"];
    if (c.t === "num" && c.var) return [c.var, "=", "−", ","];
    return ["−", ",", "/"];
  }
  function shopTable() { return '<table class="t"><tr><th>Butikk</th><th>Pris</th><th>Tilbod</th></tr>' + SHOPS.map(function (s) { return "<tr><td><b>" + s[0] + "</b></td><td>" + s[1] + "</td><td>" + s[2] + "</td></tr>"; }).join("") + "</table>"; }
  function qHtml(v) { return '<p class="tq">' + v.q + "</p>" + (v.shops ? shopTable() : "") + (v.code ? '<pre class="code">' + esc(v.code) + "</pre>" : "") + (v.m ? '<div class="mathbox">' + v.m + "</div>" : ""); }
  function inputHtml(c, val, sel) {
    if (c.t === "choice") return '<div class="choice">' + c.oh.map(function (o, j) { return '<button type="button" data-c="' + j + '" class="' + (sel === j ? "sel" : "") + '">' + o + "</button>"; }).join("") + "</div>";
    if (c.t === "list") return c.labels.map(function (l, j) { return '<div class="row lrow"><span>' + l + '</span><input class="inp" data-l="' + j + '" inputmode="decimal" autocomplete="off" value="' + esc((val || [])[j] || "") + '"></div>'; }).join("") + kp(["−", ","]);
    var mode = c.t === "num" && !c.var && !/pi/.test(c.v) ? "decimal" : "text";
    return '<input class="inp" id="ovi" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="' + mode + '" placeholder="Skriv svaret" value="' + esc(val || "") + '">' + kp(keys(c));
  }
  function kp(list) { return '<div class="keys">' + list.map(function (k) { return '<button type="button" data-k="' + esc(k) + '">' + esc(k) + "</button>"; }).join("") + "</div>"; }
  var lastInp = null;
  function bindKeys(root) {
    $$("input.inp", root).forEach(function (i) { i.addEventListener("focus", function () { lastInp = i; }); });
    $$("[data-k]", root).forEach(function (b) {
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        var i = $("#ovi", root) || (lastInp && root.contains(lastInp) ? lastInp : $("[data-l]", root)); if (!i || i.disabled) return;
        var v = b.getAttribute("data-k"), p0 = i.selectionStart == null ? i.value.length : i.selectionStart, q0 = i.selectionEnd == null ? p0 : i.selectionEnd;
        i.value = i.value.slice(0, p0) + v + i.value.slice(q0); i.focus(); try { i.setSelectionRange(p0 + v.length, p0 + v.length); } catch (e) {}
      });
    });
  }
  function readAns(c, root) {
    if (c.t === "list") return $$("[data-l]", root).map(function (i) { return i.value; });
    if (c.t === "choice") { var s = $(".choice button.sel", root); return s ? +s.dataset.c : null; }
    var i = $("#ovi", root); return i ? i.value : "";
  }
  function emptyAns(a) { return a === null || a === undefined || (Array.isArray(a) ? a.every(function (x) { return !String(x).trim(); }) : !String(a).trim()); }
  function isRight(c, a) { if (emptyAns(a)) return false; if (c.t === "choice") return a === c.k; try { return CHECK(c, a).ok; } catch (e) { return false; } }
  function shownAns(c, a) { if (emptyAns(a)) return "–"; if (c.t === "choice") return c.oh[a]; return esc(Array.isArray(a) ? a.join(", ") : a); }
  function diag(v, a) { try { return DIAG(v.c, a, v.w, 0, /%/.test(v.a)) || ""; } catch (e) { return ""; } }

  /* ---------------- val av oppgåver */
  function weightedPick(ids, avoid) {
    var w = ids.map(function (g) {
      var si = skillInfo(g), s = si.n ? 0.4 + 2 * (1 - si.score) : 1.1;
      if (g === avoid && ids.length > 1) s = 0; return { g: g, s: s * (0.6 + Math.random()) };
    }).sort(function (a, b) { return b.s - a.s; });
    return w[0].g;
  }
  function chooseFive() {
    var chs = profCh(), out = [];
    if (S.dagens === "fritt") {
      var order = chs.slice().sort(function () { return Math.random() - 0.5; });
      for (var i = 0; out.length < 5 && i < 40; i++) { var ch = order[i % order.length]; var g = ch.g[Math.floor(Math.random() * ch.g.length)]; if (out.indexOf(g) < 0) out.push(g); }
      return out;
    }
    var cand = [];
    chs.forEach(function (ch) {
      var I = chInfo(ch.id), cs = I.score === null ? 0.55 : I.score;
      ch.g.forEach(function (g) {
        var si = skillInfo(g), s = si.n ? 2.2 * (1 - si.score) : 0.8;
        s += 1.6 * (1 - cs);
        var lastG = S.log.filter(function (e) { return e.g === g; }).slice(-1)[0];
        if (lastG && lastG.r < 2 && Date.now() - lastG.t < 7 * 864e5) s += 1.2;
        if (lastG && lastG.r === 2 && Date.now() - lastG.t < 864e5) s -= 1;
        cand.push({ g: g, c: ch.id, s: s + Math.random() * 1.3 });
      });
    });
    cand.sort(function (a, b) { return b.s - a.s; });
    var per = {};
    for (var lim = 2; lim <= 5 && out.length < 5; lim++) cand.forEach(function (x) { if (out.length < 5 && out.indexOf(x.g) < 0 && (per[x.c] || 0) < lim) { out.push(x.g); per[x.c] = (per[x.c] || 0) + 1; } });
    return out.sort(function () { return Math.random() - 0.5; });
  }
  function pickTest(type) {
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var used = {};
    function one(ch, noKalk, preferKalk) {
      var ids = ch.g.filter(function (g) { return (noKalk ? !kalk(g) : true) && !used[g]; });
      if (!ids.length) ids = ch.g.filter(function (g) { return !used[g]; }); if (!ids.length) ids = ch.g;
      if (preferKalk) { var k = ids.filter(kalk); if (k.length && Math.random() < 0.7) ids = k; }
      var g = ids[Math.floor(Math.random() * ids.length)]; used[g] = 1; return g;
    }
    function weakest(chs, k) { // kapittel med lågast kunnskap; ikkje starta tel som middels
      return chs.map(function (c) { var I = chInfo(c.id); return { c: c, s: (I.score === null ? 0.55 : I.score) + Math.random() * 0.15 }; })
        .sort(function (a, b) { return a.s - b.s; }).slice(0, k).map(function (x) { return x.c; });
    }
    var hs = PROF.haust.ch.map(function (i) { return CHB[i]; }), vs = PROF["var"].ch.map(function (i) { return CHB[i]; });
    function items(chs) { return shuffle(chs).map(function (c) { return { g: one(c), part: 0 }; }); }
    if (type === "haust") return items(hs.concat(weakest(hs, 4)));
    if (type === "var") return items(vs.concat(weakest(vs, 1), shuffle(hs).slice(0, 3)));
    // Eksamen: alle 16 kapittel. Kapittel med kalkulatoroppgåver blir prioriterte til del 2.
    var all = hs.concat(vs), withK = shuffle(all.filter(function (c) { return c.g.some(kalk); })), rest = shuffle(all.filter(function (c) { return !c.g.some(kalk); }));
    var d2 = withK.slice(0, 8), pool = withK.slice(8).concat(rest); d2 = d2.concat(pool.slice(0, 8 - d2.length));
    var d1 = all.filter(function (c) { return d2.indexOf(c) < 0; });
    return shuffle(d1).map(function (c) { return { g: one(c, true), part: 1 }; }).concat(shuffle(d2).map(function (c) { return { g: one(c, false, true), part: 2 }; }));
  }
  /* ---------------- øving (kapittel / oppgåvetype / dagens fem) */
  function practice(chId, g) { SES = { kind: g ? "skill" : "kap", ch: chId, g: g || null, items: [], i: 0 }; nextItem(); openOv(); drawP(); }
  function startDagens() { var ids = chooseFive(); if (!ids.length) return; SES = { kind: "dagens", items: [], i: 0, list: ids }; nextItem(); openOv(); drawP(); }
  function nextItem() {
    var g;
    if (SES.kind === "dagens") g = SES.list[SES.items.length];
    else if (SES.kind === "skill") g = SES.g;
    else { var last = SES.items.length ? SES.items[SES.items.length - 1].g : null; g = weightedPick(CHB[SES.ch].g, last); }
    var v = make(g); if (!v) return false;
    SES.items.push({ g: g, v: v, tries: 0, hint: false, done: false, r: null, pad: false });
    return true;
  }
  function drawP() {
    var it = SES.items[SES.i], dagens = SES.kind === "dagens";
    if (!it) return dagensSummary();
    var ch = CHB[CHOF[it.g]], v = it.v;
    var title = dagens ? "Dagens fem" : SES.kind === "skill" ? esc(sname(SES.g)) : ch.n;
    var h = '<div class="in"><div class="hd"><button type="button" class="ib" data-ov="close" aria-label="Lukk">✕</button><h1>' + title + '</h1></div>';
    h += '<div class="livewin"><span class="small">' + ch.i + " " + ch.n + "</span>" + win(ch.id) + "</div>";
    if (dagens) h += '<div class="bar"><i style="width:' + (SES.i / SES.list.length * 100) + '%"></i></div>';
    h += '<div class="card qcard"><span class="badge">' + (dagens ? (SES.i + 1) + " av " + SES.list.length + " · " : "") + esc(sname(it.g)) + (kalk(it.g) ? ' · <span class="kalk">🖩 kalkulator er lov</span>' : "") + "</span>" + qHtml(v);
    h += '<div id="hb"></div><div id="ia">' + inputHtml(v.c) + '</div><div id="fbk"></div><div id="fas"></div>';
    h += '<div class="actions" id="acts"><button type="button" class="btn ghost" data-ov="hint">💡 Hint</button><button type="button" class="btn ghost" data-ov="pad">✏️ Kladd</button>' + (v.c.t !== "choice" ? '<button type="button" class="btn" data-ov="check">Sjekk svaret</button>' : "") + '</div><div id="padw"></div></div></div>';
    OV.innerHTML = h; OV.scrollTop = 0; bindKeys(OV); bindP();
  }
  function bindP() {
    $$("[data-ov]", OV).forEach(function (b) { b.addEventListener("click", function () { actP(b.dataset.ov); }); });
    $$(".choice button", OV).forEach(function (b) { b.addEventListener("click", function () { var it = SES.items[SES.i]; if (it.done) return; $$(".choice button", OV).forEach(function (x) { x.classList.toggle("sel", x === b); }); actP("check"); }); });
    var i = $("#ovi", OV); if (i) i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); actP("check"); } });
  }
  function fb(cls, msg) { $("#fbk", OV).innerHTML = '<div class="fb ' + cls + '" aria-live="polite">' + msg + "</div>"; }
  var PRAISE = ["Rett! 🎉", "Heilt rett! 💪", "Ja, det stemmer! ⭐", "Rett – godt jobba!", "Rett! Du har metoden."];
  function actP(a) {
    var it = SES.items[SES.i];
    if (a === "close") return closeOv(false);
    if (a === "next") { if (SES.kind !== "dagens" || SES.items.length < SES.list.length) nextItem(); SES.i++; return drawP(); }
    if (a === "more") { SES = { kind: "dagens", items: [], i: 0, list: chooseFive() }; nextItem(); return drawP(); }
    if (!it) return;
    if (a === "pad") { it.pad = !it.pad; var w = $("#padw", OV); if (it.pad) pad(w); else w.innerHTML = ""; return; }
    if (a === "hint") { it.hint = true; var ch = CHB[CHOF[it.g]]; $("#hb", OV).innerHTML = '<div class="callout"><b>Hint</b>' + (it.v.h || (P.byId[it.g] && P.byId[it.g].hint) || ch.tips[0]) + "</div>"; return; }
    if (a === "reveal") return finishP(0, true);
    if (a === "check") {
      if (it.done) return;
      var c = it.v.c, ans = readAns(c, OV);
      if (emptyAns(ans)) { fb("info", c.t === "choice" ? "Vel eit svar." : "Skriv eit svar først."); return; }
      var res = c.t === "choice" ? { ok: ans === c.k, msg: "" } : CHECK(c, ans);
      if (res.ok) return finishP(it.tries ? 1 : 2);
      if (c.t === "choice") $$(".choice button.sel", OV).forEach(function (x) { x.classList.add("wrong"); x.classList.remove("sel"); });
      var dm = res.msg ? "" : diag(it.v, ans);
      it.tries++;
      if (it.tries >= 2) return finishP(0, false, res.msg || dm);
      fb("bad", (res.msg || dm || "Ikkje heilt. Sjekk eitt steg om gongen og prøv igjen.") + (it.hint ? "" : " Du kan få eit hint."));
      if (!$("[data-ov=reveal]", OV)) { $("#acts", OV).insertAdjacentHTML("beforeend", '<button type="button" class="btn ghost" data-ov="reveal">Vis svaret</button>'); $("[data-ov=reveal]", OV).addEventListener("click", function () { actP("reveal"); }); }
    }
  }
  function finishP(rr, gaveUp, dm) {
    var it = SES.items[SES.i]; it.done = true; it.r = rr;
    logAnswer(it.g, rr, SES.kind === "dagens" ? "d" : "o");
    var I = chInfo(CHOF[it.g]);
    if (rr === 2) fb("ok", PRAISE[Math.floor(Math.random() * PRAISE.length)] + (I.streak >= 3 ? " 🔥 " + I.streak + " rette på rad!" : ""));
    else if (rr === 1) fb("ok", "Rett på andre forsøk. Det tel ikkje som rett i rekkja, men det viser at du fann feilen sjølv.");
    else fb("bad", gaveUp ? "Her er svaret." : (dm ? dm + " " : "") + "Sjå korleis det kan gjerast:");
    $("#fas", OV).innerHTML = '<div class="fasit"><b>Fasit</b><div class="big">' + it.v.a + '</div><p class="small"><b>Metode:</b> ' + it.v.how + "</p></div>";
    var lw = $(".livewin", OV); if (lw) lw.innerHTML = '<span class="small">' + CHB[CHOF[it.g]].i + " " + CHB[CHOF[it.g]].n + "</span>" + win(CHOF[it.g]);
    $$("input", OV).forEach(function (i) { i.disabled = true; });
    var last = SES.kind === "dagens" && SES.i === SES.list.length - 1;
    $("#acts", OV).innerHTML = (SES.kind === "dagens" ? "" : '<button type="button" class="btn sec" data-ov="close">Ferdig</button>') + '<button type="button" class="btn ' + (SES.kind === "dagens" ? "full" : "") + '" data-ov="next">' + (last ? "Sjå resultatet" : "Neste oppgåve →") + "</button>";
    $$("#acts [data-ov]", OV).forEach(function (b) { b.addEventListener("click", function () { actP(b.dataset.ov); }); });
  }
  function dagensSummary() {
    var before = dayStreak(); if (S.days.indexOf(today()) < 0) { S.days.push(today()); if (S.days.length > 1000) S.days = S.days.slice(-1000); save(); }
    var ds = dayStreak(), ok = SES.items.filter(function (x) { return x.r === 2; }).length;
    var h = '<div class="in"><div class="hd"><button type="button" class="ib" data-ov="close" aria-label="Lukk">✕</button><h1>Dagens fem</h1></div>';
    h += '<div class="card c"><div class="huge">🔥</div><h2>' + ds.cur + (ds.cur === 1 ? " dag" : " dagar") + " på rad</h2><p class=\"small mut\">" + (ds.cur > before.cur ? "Streaken auka i dag! " : "Dagens fem var alt gjort i dag – ekstra øving tel like mykje for læringa. ") + (ds.best > ds.cur ? "Rekorden din er " + ds.best + " dagar." : ds.cur > 1 ? "Det er rekorden din!" : "") + "</p></div>";
    h += '<div class="card"><h2>' + ok + " av " + SES.items.length + " rett på første forsøk</h2>" + SES.items.map(function (x) {
      var c = CHB[CHOF[x.g]]; return '<div class="res"><span>' + (x.r === 2 ? "✅" : x.r === 1 ? "🟡" : "❌") + " " + esc(sname(x.g)) + '</span>' + win(c.id) + "</div>";
    }).join("") + '</div><div class="actions"><button type="button" class="btn sec" data-ov="close">Ferdig for i dag</button><button type="button" class="btn" data-ov="more">Ta fem til</button></div></div>';
    OV.innerHTML = h; OV.scrollTop = 0; bindP();
  }

  /* ---------------- kladdeark */
  function pad(w) {
    w.innerHTML = '<div class="padbar"><button type="button" class="on" data-p="pen">✏️ Penn</button><button type="button" data-p="er">🧽 Viskelêr</button><span class="grow"></span><button type="button" data-p="clr">Tøm</button></div><div class="pad"><canvas></canvas></div>';
    var cv = $("canvas", w), ctx = cv.getContext("2d"), dpr = window.devicePixelRatio || 1, mode = "pen", drawing = false, last = null;
    var rc = cv.getBoundingClientRect(); cv.width = rc.width * dpr; cv.height = rc.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = "round"; ctx.lineJoin = "round";
    function pos(e) { var r0 = cv.getBoundingClientRect(); return [e.clientX - r0.left, e.clientY - r0.top]; }
    cv.addEventListener("pointerdown", function (e) { drawing = true; last = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    cv.addEventListener("pointermove", function (e) {
      if (!drawing) return; var p0 = pos(e), pr = e.pressure && e.pointerType === "pen" ? e.pressure : 0.5;
      ctx.globalCompositeOperation = mode === "er" ? "destination-out" : "source-over"; ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#17323f";
      ctx.lineWidth = mode === "er" ? 22 : 1.4 + pr * 2.6; ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p0[0], p0[1]); ctx.stroke(); last = p0; e.preventDefault();
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { cv.addEventListener(ev, function () { drawing = false; }); });
    $$(".padbar button", w).forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.p === "clr") { ctx.clearRect(0, 0, cv.width, cv.height); return; } mode = b.dataset.p; $$(".padbar button", w).forEach(function (x) { x.classList.toggle("on", x === b); }); }); });
  }

  /* ---------------- mini-tentamen */
  function startTest(type) {
    var list = pickTest(type).map(function (x) { return { g: x.g, part: x.part, v: make(x.g), a: null, sec: 0 }; }).filter(function (x) { return x.v; });
    SES = { kind: "test", type: type, items: list, i: 0, start: Date.now(), shownAt: Date.now() };
    openOv(); drawT();
    SES.timer = setInterval(function () { var t = $("#tmr", OV); if (t && SES) t.textContent = "⏱ " + mmss((Date.now() - SES.start) / 1000); }, 1000);
  }
  function stashT() { var it = SES.items[SES.i]; if (!it) return; it.a = readAns(it.v.c, OV); it.sec += (Date.now() - SES.shownAt) / 1000; }
  function drawT() {
    var T = SES, it = T.items[T.i], n = T.items.length, eks = T.type === "eksamen";
    var h = '<div class="in"><div class="hd"><button type="button" class="ib" data-t="close" aria-label="Avbryt">✕</button><h1>' + TESTS[T.type].n + '</h1><span class="tmr" id="tmr">⏱ ' + mmss((Date.now() - T.start) / 1000) + "</span></div>";
    h += '<div class="tdots">' + T.items.map(function (x, j) { return '<button type="button" data-j="' + j + '" class="' + (j === T.i ? "cur " : "") + (emptyAns(x.a) ? "" : "ans") + '">' + (j + 1) + "</button>"; }).join("") + "</div>";
    if (eks && (T.i === 0 || T.items[T.i - 1].part !== it.part)) h += '<div class="callout ' + (it.part === 1 ? "warn" : "") + '"><b>' + (it.part === 1 ? "Del 1 – utan hjelpemiddel" : "Del 2 – med hjelpemiddel") + "</b>" + (it.part === 1 ? "Rekn i hovudet eller på papir." : "No kan du bruke kalkulator. Skriv utrekningane på papir slik du gjer på eksamen.") + "</div>";
    h += '<div class="card qcard"><span class="badge">Oppgåve ' + (T.i + 1) + " av " + n + (eks ? " · del " + it.part : "") + "</span>" + qHtml(it.v) + inputHtml(it.v.c, it.a, it.a) +
      '<div class="actions"><button type="button" class="btn ghost" data-t="pad">✏️ Kladd</button></div><div id="padw"></div></div>';
    h += '<div class="row tnav"><button type="button" class="btn sec grow" data-t="prev"' + (T.i ? "" : " disabled") + ">← Førre</button>" + (T.i < n - 1 ? '<button type="button" class="btn grow" data-t="next">Neste →</button>' : '<button type="button" class="btn acc grow" data-t="done">Lever</button>') + "</div>";
    h += '<p class="small mut c">Du kan hoppe over oppgåver og gå tilbake. Ingen fasit før du leverer.</p></div>';
    OV.innerHTML = h; OV.scrollTop = 0; T.shownAt = Date.now(); bindKeys(OV);
    $$(".choice button", OV).forEach(function (b) { b.addEventListener("click", function () { $$(".choice button", OV).forEach(function (x) { x.classList.toggle("sel", x === b); }); }); });
    var i = $("#ovi", OV); if (i) i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var nb = $("[data-t=next]", OV) || $("[data-t=done]", OV); nb.click(); } });
    $$("[data-j]", OV).forEach(function (b) { b.addEventListener("click", function () { stashT(); T.i = +b.dataset.j; drawT(); }); });
    $$("[data-t]", OV).forEach(function (b) {
      b.addEventListener("click", function () {
        var a = b.dataset.t;
        if (a === "close") { if (!b.dataset.arm) { b.dataset.arm = 1; toast("Trykk ✕ igjen for å avbryte testen"); setTimeout(function () { delete b.dataset.arm; }, 3000); return; } return closeOv(false); }
        if (a === "pad") { var w = $("#padw", OV); if (w.innerHTML) w.innerHTML = ""; else pad(w); return; }
        stashT();
        if (a === "prev") { T.i--; return drawT(); }
        if (a === "next") { T.i++; return drawT(); }
        if (a === "done") {
          var miss = T.items.filter(function (x) { return emptyAns(x.a); }).length;
          if (miss && !b.dataset.arm) { b.dataset.arm = 1; b.textContent = miss + " utan svar – trykk igjen"; T.shownAt = Date.now(); return; }
          finishTest();
        }
      });
    });
  }
  var GRADE_MIN = [0, 0, 0.2, 0.35, 0.55, 0.75, 0.9];
  // Sannsynleg karakterspenn: ±1 standardfeil rundt delen rette (med litt utjamning for små tal).
  function gradeSpan(ok, n) {
    var p = (ok + 1) / (n + 2), se = Math.sqrt(p * (1 - p) / n), f = ok / n;
    var lo = gradeOf(Math.max(0, f - se)), hi = gradeOf(Math.min(1, f + se));
    return { lo: Math.min(lo, gradeOf(f)), hi: Math.max(hi, gradeOf(f)) };
  }
  function spanTxt(r0) { return r0.lo === r0.hi ? "" : r0.lo + "–" + r0.hi; }
  function gradeOf(frac) { var g = 1; for (var k = 2; k <= 6; k++) if (frac >= GRADE_MIN[k] - 1e-9) g = k; return g; }
  function finishTest() {
    var T = SES; clearInterval(T.timer);
    var n = T.items.length, totSec = (Date.now() - T.start) / 1000;
    T.items.forEach(function (x) { x.ok = isRight(x.v.c, x.a); x.dm = x.ok || emptyAns(x.a) ? "" : diag(x.v, x.a); logAnswer(x.g, x.ok ? 2 : 0, "t"); });
    var ok = T.items.filter(function (x) { return x.ok; }).length, grade = gradeOf(ok / n);
    var prevT = S.tests.filter(function (x) { return x.type === T.type; }).slice(-1)[0];
    var sp = gradeSpan(ok, n);
    var rec = { type: T.type, date: today(), ts: Date.now(), ok: ok, n: n, grade: grade, lo: sp.lo, hi: sp.hi, sec: Math.round(totSec), items: T.items.map(function (x) { return { g: x.g, c: CHOF[x.g], ok: x.ok }; }) };
    S.tests.push(rec); if (S.tests.length > 200) S.tests = S.tests.slice(-200); save();
    reportT(T, rec, prevT);
  }
  function reportT(T, rec, prevT) {
    var n = rec.n, ok = rec.ok, g = rec.grade, eks = T.type === "eksamen";
    var needNext = null; if (g < 6) { for (var k = ok + 1; k <= n; k++) if (gradeOf(k / n) > g) { needNext = k - ok; break; } }
    var right = T.items.filter(function (x) { return x.ok; }), wrong = T.items.filter(function (x) { return !x.ok; });
    var fastest = right.slice().sort(function (a, b) { return a.sec - b.sec; })[0], slowest = T.items.slice().sort(function (a, b) { return b.sec - a.sec; })[0];
    var hist = S.tests.filter(function (x) { return x.type === T.type; });
    var h = '<div class="in"><div class="hd"><button type="button" class="ib" data-r="close" aria-label="Lukk">✕</button><h1>Rapport</h1></div>';
    h += '<div class="card gradec"><div class="grade g' + g + '"><small>Karakter</small><b>' + g + '</b>' + (spanTxt(rec) ? '<small class="span">sannsynleg ' + spanTxt(rec) + "</small>" : "") + '</div><div class="grow"><h2>' + ok + " av " + n + " rett</h2><p class=\"small\">" + TESTS[T.type].n + " · " + mmss(rec.sec) + " min · " + mmss(rec.sec / n) + " per oppgåve</p>" +
      (prevT ? '<p class="small"><b>' + (g > prevT.grade ? "📈 Opp frå " + prevT.grade + " sist gong!" : g === prevT.grade ? "Same karakter som sist (" + prevT.grade + ")." : "Sist fekk du " + prevT.grade + ". Ein dårleg dag skjer – sjå kva du kan øve på under.") + "</b></p>" : "") +
      '<p class="small">' + (spanTxt(rec) ? "Sannsynleg karakter: <b>" + spanTxt(rec) + "</b>. Med " + n + " oppgåver kan tilfeldige feil eller heldige svar flytte resultatet litt, så karakteren ligg truleg i dette spennet." : "Resultatet er så tydeleg at spennet er éin karakter.") + "</p>" +
      (needNext ? '<p class="small mut">' + needNext + " rett til hadde gitt karakter " + gradeOf((ok + needNext) / n) + ".</p>" : '<p class="small mut">Toppkarakter! Prøv ein ny test for å sjå om det held seg.</p>') + "</div></div>";
    if (hist.length > 1) h += '<div class="card"><h2>Utvikling</h2><div class="hist big">' + hist.slice(-10).map(function (x) { return '<span class="hb" style="--h:' + x.grade * 15 + 'px"><i></i><b>' + x.grade + "</b><small>" + nnDate(x.date) + "</small></span>"; }).join("") + "</div></div>";
    var hl = [];
    if (eks) { var d1 = T.items.filter(function (x) { return x.part === 1; }), d2 = T.items.filter(function (x) { return x.part === 2; }); hl.push("📝 Del 1 (utan hjelpemiddel): " + d1.filter(function (x) { return x.ok; }).length + "/" + d1.length + " · Del 2 (med kalkulator): " + d2.filter(function (x) { return x.ok; }).length + "/" + d2.length); }
    if (right.length) {
      var cnt = {}; T.items.forEach(function (x) { var c = CHOF[x.g]; cnt[c] = cnt[c] || [0, 0]; cnt[c][1]++; if (x.ok) cnt[c][0]++; });
      var best = Object.keys(cnt).filter(function (c) { return cnt[c][0] === cnt[c][1]; }).sort(function (a, b) { return cnt[b][0] - cnt[a][0]; });
      var nm = best.slice(0, 3).map(function (c) { return CHB[c].n; });
      hl.push("💪 Alt rett i " + best.length + " av " + Object.keys(cnt).length + " kapittel" + (nm.length ? ", mellom anna " + nm.join(", ") : ""));
    }
    if (fastest) hl.push("⚡ Raskaste rette svar: " + mmss(fastest.sec) + " på «" + sname(fastest.g).toLowerCase() + "»");
    if (slowest && slowest.sec > 20) hl.push("⏳ Brukte lengst tid på «" + sname(slowest.g).toLowerCase() + "» (" + mmss(slowest.sec) + ")" + (slowest.ok ? " – og fekk det til!" : "."));
    var blank = T.items.filter(function (x) { return emptyAns(x.a); }).length; if (blank) hl.push("⏭️ " + blank + " oppgåve" + (blank > 1 ? "r" : "") + " stod utan svar. På ei ekte prøve lønner det seg å skrive noko.");
    h += '<div class="card"><h2>Det verdt å merke seg</h2><ul class="tips">' + hl.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    var sugC = uniq(wrong.map(function (x) { return CHOF[x.g]; }));
    h += '<div class="card"><h2>💡 Forslag til øving</h2>' + (sugC.length ? sugC.map(function (c) {
      var ch = CHB[c], ws = wrong.filter(function (x) { return CHOF[x.g] === c; });
      return '<div class="sug"><span class="ic">' + ch.i + '</span><div class="grow"><b>' + ch.n + "</b><small>" + ws.map(function (x) { return sname(x.g); }).join(", ") + '</small></div><button type="button" class="btn sm" data-rch="' + c + '" data-rg="' + ws[0].g + '">Øv</button></div>';
    }).join("") : "<p>Alt var rett! Prøv " + (T.type === "eksamen" ? "ein ny mini-eksamen" : "mini-eksamen") + " for å bli utfordra på heile pensumet.</p>") +
      '<button type="button" class="btn ghost full" data-r="again" style="margin-top:10px">Ta ein ny ' + TESTS[T.type].n.toLowerCase() + "</button></div>";
    h += '<div class="card"><h2>Gjennomgang</h2>' + T.items.map(function (x, j) {
      var ch = CHB[CHOF[x.g]];
      return '<details class="rv ' + (x.ok ? "ok" : "no") + '"' + (x.ok ? "" : " open") + "><summary><span>" + (x.ok ? "✅" : "❌") + " " + (j + 1) + ". " + esc(sname(x.g)) + '</span><small>' + ch.i + " · " + mmss(x.sec) + "</small></summary>" +
        qHtml(x.v) + '<p class="small">Ditt svar: <b>' + shownAns(x.v.c, x.a) + "</b></p>" + (x.dm ? '<div class="fb bad">' + x.dm + "</div>" : "") +
        '<div class="fasit"><b>Fasit</b><div class="big">' + x.v.a + '</div><p class="small"><b>Metode:</b> ' + x.v.how + "</p></div></details>";
    }).join("") + "</div>";
    h += '<p class="small mut c">Karakteren er eit anslag ut frå ' + n + ' oppgåver (grenser: 2 ≥ 20 %, 3 ≥ 35 %, 4 ≥ 55 %, 5 ≥ 75 %, 6 ≥ 90 %). Spennet viser kor mykje resultatet kan variere med tilfeldige feil og heldige svar. Ei ekte prøve vurderer òg framgangsmåte og forklaringar.</p></div>';
    OV.innerHTML = h; OV.scrollTop = 0;
    $$("[data-r]", OV).forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.r === "close") closeOv(false); else { var t = T.type; startTest(t); } }); });
    $$("[data-rch]", OV).forEach(function (b) { b.addEventListener("click", function () { practice(b.dataset.rch, b.dataset.rg); }); });
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  window.MX = { gradeSpan: gradeSpan, S: function () { return S; }, CH: CH, PROF: PROF, chInfo: chInfo, chooseFive: chooseFive, pickTest: pickTest, gradeOf: gradeOf, make: make, practice: practice, startTest: startTest, go: go, dayStreak: dayStreak };
  render();
})();
