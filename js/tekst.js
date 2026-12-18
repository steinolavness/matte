// SPDX-License-Identifier: MIT
// Innhald: js/content/juridisk-tekst.js (vilkår J4, kort utgåve J5, NOTICE J3, LICENSE J2), js/content/tekst-hjelp.js
// Tipsbank (js/content/tipsbank.js) frå PROMPT 2. js/content/regelbok.js, js/content/formlar.js og js/content/omappen.js frå PROMPT 4.
import { JURIDISK } from "./config.js";
import * as CFG from "./config.js";
import * as __T from "./tilstand.js";
import * as __L from "./lareplan.js";
import * as __M from "./motor.js";

// ===== MODUL: js/content/juridisk-tekst.js =====
export const STANDARD_RETTSHAVAR = "Utviklaren av Mattesveip";
export function rettshavar(cfg) { const r = String((cfg || JURIDISK).rettshavar || "").trim(); return r || STANDARD_RETTSHAVAR; }

/** Vilkårsteksten «Vilkår, ansvar og opphav» (J4) som strukturert data. Overskriftene er faste.
 *  Tekstversjon 2 (v8.0): bygd opp att frå malteksten J4 med desse endringane: namnet er Mattesveip, setninga om tentamen og eksamen
 *  som øvingsformat er fjerna, «karakterestimat» og setninga om karakterestimat er fjerna, og «øvingsplanar og førebuingsstatus» er fjerna.
 *  Tekstversjon 3 (v9.1): formuleringa «siterte ordrett» om kompetansemåla er erstatta med «henta frå læreplanen» og «nokre mål er omsette til nynorsk»
 *  (VILKAAR «Opphav og innhald», VILKAAR_KORT og NOTICE). Ingen andre endringar i vilkåra.
 *  Tekstversjon 4 (v9.2, B1): kjeldeformuleringa seier at nokre mål står slik dei er publiserte på udir.no og andre er omsette til nynorsk, og at appen berre kan dokumentere
 *  dei delane av måla som kan øvast i ein app (VILKAAR «Opphav og innhald» og «Læreplanen», VILKAAR_KORT og NOTICE). Appen har ingen ny godkjenning ved ny tekstversjon:
 *  versjonsnummeret blir berre vist under «Endringar» i vilkåra. */
export const VILKAAR = [
  { h: "Lisens", p: ["Mattesveip er fri programvare. Kjeldekoden og alt innhald i appen er lisensiert under MIT-lisensen. Kven som helst kan bruke, kopiere, endre, dele og publisere appen og koden, også i skular, utan å spørje om løyve og utan vederlag, så lenge opphavsmerknaden og lisensteksten følgjer med. Den offisielle lisensteksten står på engelsk (sjå LICENSE). Opphavsmerknad: © {aar} {rettshavar}."] },
  { h: "Ansvar", p: ["Appen og alt innhald i han blir gitt «som det er», utan nokon form for garanti, uttrykt eller underforstått. Utviklaren har inga plikt til å rette feil, halde appen oppdatert eller halde han tilgjengeleg. Utviklaren er ikkje ansvarleg for feil, manglar, avbrot, tap av data eller for følgjer av at nokon bruker eller stolar på appen, oppgåver, fasitar, rapportar, vurderingar, anbefalingar eller andre resultat. Dette gjeld så langt gjeldande lov tillèt det. Ingenting i denne teksten avgrensar rettar som følgjer av ufråvikeleg lov."] },
  { h: "Appen er eit øvingsverktøy", p: ["Appen er eit hjelpemiddel for øving. Han er ikkje undervisning og ikkje ei offisiell vurdering. Vurderingar, status og måloppnåing er interne indikatorar frå appen. Appen erstattar ikkje lærar, skule eller læreverk. Oppgåver og fasitar kan innehalde feil. Kontroller viktige svar."] },
  { h: "Opphav og innhald", p: ["Appen er utvikla frå grunnen for dette prosjektet. Utviklaren har brukt kunstig intelligens (språkmodellar) som hjelpemiddel, under eigen styring, til å skrive kode, oppgåvemalar, forklaringar, tips og tekstar."],
    liste: ["Oppgåvene blir laga av program i appen ut frå malar og reglar som er skrivne for denne appen. Dei er ikkje henta frå lærebøker, eksamenssett, prøver, oppgåvesamlingar, nettstader, andre appar eller andre verk.",
      "Utviklaren har ikkje medvite kopiert eller bearbeidd tekst, oppgåver, figurar, data eller kode frå verk som er verna av opphavsrett eller som har bruksavgrensingar.",
      "Appen bruker ikkje kode, skrifter, bilete eller ikon frå tredjepart.",
      "Eitt unntak: kompetansemåla er henta frå læreplanen i matematikk (MAT01-06), med kjelde. Nokre mål står slik dei er publiserte på udir.no, andre er omsette til nynorsk frå den offisielle bokmålsomsetjinga. Læreplanar for fag er forskrifter til opplæringslova."],
    etter: ["Merknad om kunstig intelligens: Språkmodellar er trena på store mengder tekst. Utviklaren kan derfor ikkje garantere at ei formulering eller ei oppgåveide ikkje tilfeldigvis liknar noko som finst andre stader. Vanlege matematikkoppgåver, til dømes å leggje saman to brøkar, er allmenne i form. Utviklaren hevdar ikkje at alt innhald har opphavsrettsleg vern. Kor vidt innhald som er laga med hjelp frå kunstig intelligens er verna, er juridisk uavklart. Lisensen gjeld så langt det finst rettar."] },
  { h: "Læreplanen", p: ["Kompetansemåla er henta frå læreplanen i matematikk 1.–10. trinn ({kode}, gjeld frå {gjeldFra}), og er kontrollerte mot kjelda {verifisertTekst}. Appen kan berre dokumentere dei delane av måla som kan øvast i ein app. Koplinga mellom oppgåvetypar og kompetansemål er appens eigen tolking og ikkje ei offisiell fortolking. Appen er ikkje utvikla, godkjend eller støtta av Utdanningsdirektoratet, skular, kommunar eller andre offentlege organ."] },
  { h: "Personvern", p: ["Alt du skriv inn og all framgang blir berre lagra på denne eininga. Appen sender ikkje namn, klassetrinn, datoar, svar eller anna til utviklaren eller til andre. Appen blir lasta frå GitHub Pages, og vertstenesta kan handtere tekniske tilgangsdata (til dømes IP-adresse) etter eigne vilkår, utanfor utviklarens kontroll. Ei eksportert fil, ein PDF eller ei utskrift er di eiga å dele. Du kan slette data under Innstillingar. Skular og andre som tek appen i bruk, må sjølv vurdere om bruken oppfyller krava som gjeld for dei."] },
  { h: "Tredjepartsverktøy", p: ["Verktøy som er brukte til testing under utviklinga, er ikkje ein del av appen og blir ikkje distribuerte med han."] },
  { h: "Endringar", p: ["Vilkåra kan endrast i nye versjonar. Gjeldande versjon av teksten: {tekstVersjon}. Appversjon: {versjon}."] }
];

/** Kort utgåve (J5) for rapportvedlegg og README. */
export const VILKAAR_KORT = "Mattesveip er fri programvare (MIT-lisens) og blir gitt «som han er», utan garanti. Innhaldet er utvikla frå grunnen med hjelp frå kunstig intelligens og er ikkje henta frå lærebøker eller andre verk. Kompetansemåla er henta frå læreplanen. Nokre står slik dei er publiserte på udir.no, andre er omsette til nynorsk. Appen er eit øvingsverktøy og ikkje ei offisiell vurdering, og er ikkje godkjend av Utdanningsdirektoratet. Alt er lagra berre på eininga. Sjå «Vilkår, ansvar og opphav» i appen.";

export const VILKAAR_TITTEL = "Vilkår, ansvar og opphav";

/** Fyller inn plasshaldarar. lp = læreplan-meta { kode, gjeldFra, verifisert, hentaDato }. */
export function fyllInn(s, cfg, lp) {
  cfg = cfg || JURIDISK; lp = lp || {};
  const vt = lp.verifisert === true ? "(kontrollert " + (lp.hentaDato || "") + ")" : lp.verifisert === "delvis" ? "(delvis kontrollert " + (lp.hentaDato || "") + ")" : "(ikkje kontrollert)";
  const m = { aar: cfg.aar, rettshavar: rettshavar(cfg), versjon: cfg.versjon, tekstVersjon: cfg.tekstVersjon, kode: lp.kode || "MAT01-06", gjeldFra: lp.gjeldFra || "1. august 2026", verifisertTekst: vt };
  return String(s).replace(/\{(\w+)\}/g, (a, k) => (k in m ? m[k] : a));
}

/** Vilkåra som rein tekst (README, test). Kontaktlinje berre om kontaktUrl er sett. */
export function vilkaarSomTekst(cfg, lp) {
  cfg = cfg || JURIDISK;
  const ut = [VILKAAR_TITTEL, ""];
  VILKAAR.forEach(s => { ut.push(s.h); (s.p || []).forEach(p => ut.push(fyllInn(p, cfg, lp))); (s.liste || []).forEach(p => ut.push("- " + fyllInn(p, cfg, lp))); (s.etter || []).forEach(p => ut.push(fyllInn(p, cfg, lp))); ut.push(""); });
  if (String(cfg.kontaktUrl || "").trim()) ut.push("Rettingar og meldingar: " + String(cfg.kontaktUrl).trim());
  return ut.join("\n").trim() + "\n";
}

/** LICENSE (J2). Berre copyright-linja blir tilpassa. */
export function lisensTekst(cfg) {
  cfg = cfg || JURIDISK;
  return ["MIT License", "Copyright (c) " + cfg.aar + " " + rettshavar(cfg)].concat(MIT_KROPP).join("\n") + "\n";
}
export const MIT_KROPP = [
  "Permission is hereby granted, free of charge, to any person obtaining a copy",
  "of this software and associated documentation files (the \"Software\"), to deal",
  "in the Software without restriction, including without limitation the rights",
  "to use, copy, modify, merge, publish, distribute, sublicense, and/or sell",
  "copies of the Software, and to permit persons to whom the Software is",
  "furnished to do so, subject to the following conditions:",
  "The above copyright notice and this permission notice shall be included in all",
  "copies or substantial portions of the Software.",
  "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR",
  "IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,",
  "FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE",
  "AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER",
  "LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,",
  "OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE",
  "SOFTWARE."
];

/** NOTICE.md (J3), ordrett. */
export const NOTICE = `Mattesveip – merknad
Lisens: MIT (sjå LICENSE). Lisensen gjeld kjeldekode og alle tekstar, malar,
tips, forklaringar og anna dokumentasjon i dette repoet. Oppgåver som appen lagar
undervegs kan brukast fritt.
Opphav: Prosjektet er utvikla frå grunnen med hjelp frå kunstig intelligens
(språkmodellar) under utviklarens styring. Oppgåvene blir laga av program ut frå
malar og reglar skrivne for denne appen. Ingenting er medvite kopiert frå
lærebøker, eksamenssett, nettstader, andre verk eller kjelder med
bruksavgrensingar.
Eitt unntak: kompetansemåla er henta frå læreplanen i matematikk (MAT01-06), med
kjelde. Nokre mål står slik dei er publiserte på udir.no, andre er omsette til
nynorsk frå den offisielle bokmålsomsetjinga. Læreplanar for fag er forskrifter
til opplæringslova.
Appen er ikkje utvikla, godkjend eller støtta av Utdanningsdirektoratet,
skular, kommunar eller andre offentlege organ.
Ansvar: Programvaren og innhaldet blir gitt «som det er», utan garanti.
Sjå LICENSE og «Vilkår, ansvar og opphav» i appen.
English summary: MIT-licensed. Created from scratch with AI assistance; no
content intentionally copied from textbooks, exam sets or restricted sources.
Curriculum competence aims are taken from the curriculum (MAT01-06) with
attribution; some aims are published as written on udir.no and others are
translated into Nynorsk from the official Bokmål translation. Not affiliated with or endorsed by the Norwegian Directorate for
Education and Training.
Provided "as is", without warranty.
`;
// ===== SLUTT MODUL: js/content/juridisk-tekst.js =====

// ===== MODUL: js/content/tipsbank.js =====
// Tipsbank (PROMPT 2). Alle tips er skrivne frå grunnen for appen. Felt: id, kapittel, oppgavetypar ([] = heile kapittelet),
// trinnFra/trinnTil, feilkategori (valfri), vanskegrad 1–3, tekst, relevans ("kapittel" | "type" | "feil").
// Reglar for kva tips som blir viste, kjem i PROMPT 3 (config TIPS). Tips nemner aldri eit bestemt trinn i teksten.
const T_ = (id, kapittel, oppgavetypar, trinnFra, feilkategori, vanskegrad, tekst) => ({ id, kapittel, oppgavetypar, trinnFra, trinnTil: 10, feilkategori: feilkategori || null, vanskegrad, tekst, relevans: feilkategori ? "feil" : oppgavetypar.length ? "type" : "kapittel" });
export const TIPSBANK = [
  // h1 Tal og reknereglar
  T_("t001", "h1", [], 7, "rekkjefolgje", 1, "Gonging og deling kjem før pluss og minus. Parentesen sniker likevel alltid først i køen."),
  T_("t002", "h1", ["1.3", "p.tal.neg"], 7, "forteikn", 1, "Å trekkje frå eit negativt tal er det same som å leggje til. 5 − (−2) = 5 + 2."),
  T_("t003", "h1", [], 7, "forteikn", 1, "Tenk på ei tallinje: legg du til eit positivt tal, går du mot høgre. Trekkjer du frå eit positivt tal, går du mot venstre."),
  T_("t004", "h1", ["2.6", "p.tal.avrund"], 7, "avrunding", 1, "Ved avrunding ser du berre på sifferet rett etter den siste plassen du skal behalde."),
  T_("t005", "h1", [], 7, "komma", 1, "Gjer eit overslag før du reknar. Då ser du fort om kommaet har hamna feil stad."),
  // v9.0 (2b): t006 gjeld berre 10. trinn. På 7. trinn gongar ingen oppgåvetype to negative tal (sjå p.tal.neg i oppgaver-3.js).
  T_("t006", "h1", ["p.tal.neg"], 10, "forteikn", 2, "Minus gonger minus gir pluss. Minus gonger pluss gir minus. Tel minusteikna."),
  // h2 Brøk
  T_("t007", "h2", ["4.1", "4.2", "4.3", "p.brok.pm"], 7, "brok", 1, "Nemnarane må vere like før du legg saman. Tredjedelar og femtedelar er ulike storleikar."),
  T_("t008", "h2", ["4.8"], 7, "brok", 1, "1/2 + 1/3 er ikkje 2/5. Teikn ein pizza om du er i tvil."),
  T_("t009", "h2", ["3.1"], 7, null, 1, "Forkort ved å dele teljar og nemnar på same tal. Brøken blir enklare, men verdien er den same."),
  T_("t010", "h2", ["4.4", "4.5", "p.brok.gd"], 10, "brok", 2, "Deling med brøk: snu den andre brøken og gong. Den første får stå i fred."),
  T_("t011", "h2", ["3.6", "p.brok.del"], 7, null, 1, "3/4 av 40: del først på nemnaren (40 : 4 = 10), gong så med teljaren (3 · 10 = 30)."),
  T_("t012", "h2", ["p.brok.konv", "3.5"], 7, null, 1, "Ein brøk er ei deling som ventar på å bli gjort: 3/8 = 3 : 8 = 0,375."),
  // h3 Prosent og vekstfaktor
  T_("t013", "h3", ["5.1", "5.2"], 7, "prosent", 1, "Prosent betyr hundredelar. 7 % = 0,07, ikkje 0,7."),
  T_("t014", "h3", ["5.7", "12.6", "p.pros.endring"], 10, "prosent", 2, "Prosentvis endring blir rekna av startverdien. Del alltid på det du starta med."),
  T_("t015", "h3", ["12.1", "12.2"], 10, null, 1, "Vekstfaktor: auke med 12 % gir 1,12. Nedgang med 12 % gir 0,88."),
  T_("t016", "h3", ["12.8"], 10, "prosent", 2, "Opp 20 % og ned 20 % gir ikkje same pris. Den andre endringa blir rekna av eit anna tal."),
  T_("t017", "h3", ["5.6"], 10, "prosent", 2, "Prosentpoeng er avstanden mellom to prosenttal. Frå 20 % til 25 % er 5 prosentpoeng."),
  T_("t018", "h3", ["5.3"], 7, null, 1, "10 % av eit tal finn du ved å flytte kommaet éin plass mot venstre."),
  // h4 Potensar
  T_("t019", "h4", ["p.pot.reglar"], 10, null, 2, "Same grunntal: gonging legg saman eksponentane, deling trekkjer dei frå."),
  T_("t020", "h4", ["p.pot.verdi", "n.pot.negeksp"], 10, "forteikn", 2, "Ein negativ eksponent gir ikkje eit negativt tal. 2^(−3) = 1/8."),
  T_("t021", "h4", ["p.pot.std", "n.pot.prefiks"], 10, null, 2, "Standardform: eitt siffer (ikkje 0) framfor kommaet, så ein potens av 10."),
  T_("t022", "h4", ["p.pot.verdi"], 7, null, 1, "3² betyr 3 · 3, ikkje 3 · 2. Eksponenten fortel kor mange gonger talet skal gongast med seg sjølv."),
  T_("t023", "h4", ["p.pot.rot", "n.pot.rotrekn"], 10, null, 2, "√9 + √16 er 7, men √(9 + 16) er 5. Rota vil ha det som står under teiknet, samla."),
  // h5 Algebra
  T_("t024", "h5", ["7.5", "p.alg.forenkle"], 10, "parentes", 2, "Minus framfor parentes? Då må alle ledda inni snu forteikn. Ingen får spesialbehandling."),
  T_("t025", "h5", ["7.2", "7.3", "7.6"], 7, null, 1, "Berre like ledd kan samlast. 3x + 2 er så enkelt som det blir."),
  T_("t026", "h5", ["13.1", "13.2", "n.alg.polyfeil"], 10, "formel", 2, "(a + b)² har tre ledd. Midtleddet 2ab er det som oftast går tapt."),
  T_("t027", "h5", ["7.4", "7.8"], 7, "parentes", 1, "Talet framfor parentesen skal gongast med kvart ledd inni, også det siste."),
  T_("t028", "h5", ["13.3", "p.alg.fakt"], 10, null, 3, "Sjå etter a² − b². Då kan du skrive (a + b)(a − b) med ein gong."),
  T_("t029", "h5", ["n.alg.arealpoly", "p.alg.polyprod"], 10, null, 2, "Teikn eit rektangel og del det i ruter. Kvart rute-areal er eitt ledd i svaret."),
  // h6 Likningar
  T_("t030", "h6", [], 7, null, 1, "Gjer det same på begge sider. Likninga er ei vekt som skal halde balansen."),
  T_("t031", "h6", ["8.6", "p.likn.ulik"], 10, "forteikn", 2, "Deler du ein ulikskap på eit negativt tal, må teiknet snu."),
  T_("t032", "h6", [], 7, null, 1, "Set svaret inn i den opphavlege likninga. Stemmer det, er du ferdig."),
  T_("t033", "h6", ["p.likn.sett", "15.2", "15.3", "n.likn.settlag"], 10, null, 3, "Likningssett: får du éin variabel til å forsvinne, står det att ei vanleg likning."),
  T_("t034", "h6", ["8.5", "p.likn.brok"], 10, "brok", 2, "Brøk i likninga? Gong alle ledd med fellesnemnaren, så er brøkane borte."),
  // h7 Lineære funksjonar
  T_("t035", "h7", ["9.3", "9.7", "p.funk.stig"], 10, null, 2, "Stigingstal: kor mykje y endrar seg når x aukar med 1."),
  T_("t036", "h7", ["9.2"], 10, null, 1, "Konstantleddet er der grafen kryssar y-aksen, altså verdien når x = 0."),
  T_("t037", "h7", ["p.funk.gjfart", "n.funk.endringtabell"], 10, null, 2, "Gjennomsnittsfart: endring i strekning delt på endring i tid. Ikkje gjennomsnittet av fartane."),
  T_("t038", "h7", ["9.7", "p.funk.stig"], 10, "brok", 2, "Δy over Δx. Byter du om, får du det omvende svaret."),
  T_("t039", "h7", [], 7, null, 1, "Les grafar slik: gå langs x-aksen først, så opp eller ned til linja."),
  // h8 Forhold, fart og einingar
  T_("t040", "h8", ["6.1", "p.forh.del"], 7, null, 1, "Forholdet 2 : 3 betyr fem like delar til saman. Finn kor stor éin del er."),
  T_("t041", "h8", ["6.3", "6.5", "6.7"], 7, "eining", 1, "Ein time har 60 minutt, ikkje 100. 15 minutt er 0,25 time."),
  T_("t042", "h8", ["p.forh.fart"], 10, "eining", 2, "Frå m/s til km/t: gong med 3,6. Frå km/t til m/s: del på 3,6."),
  T_("t043", "h8", ["p.forh.tempo"], 10, null, 2, "Tempo (min/km) og fart (km/t) er omvende storleikar. Raskare fart gir lågare tempo."),
  T_("t044", "h8", ["6.6"], 7, null, 1, "Oppskrift for 4, men du er 6? Finn først kor mykje éin person treng."),
  // v1 Vinklar, areal og Pytagoras
  T_("t045", "v1", ["n.geo.vinkelfig", "p.geo.vinkel"], 7, null, 1, "Vinkelsummen i ein trekant er alltid 180°, same kor skeiv han er."),
  T_("t046", "v1", ["10.3"], 7, "formel", 1, "Ein trekant er eit halvt rektangel. Difor deler du på 2."),
  T_("t047", "v1", ["10.5", "10.6", "p.geo.pyt"], 10, null, 2, "Pytagoras gjeld berre i rettvinkla trekantar, og c er alltid den lengste sida."),
  T_("t048", "v1", ["10.1", "10.2"], 7, "eining", 1, "Areal er i cm², omkrins er i cm. Eininga avslører kva du har rekna ut."),
  T_("t049", "v1", ["p.geo.omkrins", "p.geo.areal"], 7, "formel", 1, "Omkrins av sirkel: 2πr. Areal: πr². Areal har «i andre», akkurat som eininga cm²."),
  // v2 Formlikskap
  T_("t050", "v2", [], 10, null, 2, "Formlike figurar: alle lengder blir gonga med same tal. Vinklane står stille."),
  T_("t051", "v2", ["14.1", "n.geo.skalafaktor"], 10, "formel", 2, "Lengder gongar du med k, areal med k² og volum med k³."),
  T_("t052", "v2", ["10.7", "p.geo.formlik", "n.geo.kartareal"], 7, "eining", 1, "Målestokk 1 : 50 000 betyr at 1 cm på kartet er 50 000 cm, altså 500 m."),
  T_("t053", "v2", ["n.geo.formlikfig", "n.geo.skyggefig"], 10, null, 2, "Finn to sider som svarar til kvarandre. Forholdet mellom dei er nøkkelen."),
  // v3 Volum
  T_("t054", "v3", ["p.geo.eining"], 7, "eining", 1, "1 dm³ = 1 liter. Ein mjølkekartong er ein god huskeregel."),
  T_("t055", "v3", ["p.geo.volum"], 10, "formel", 2, "Pyramide og kjegle har ein tredjedel av volumet til prisme og sylinder med same grunnflate og høgd."),
  T_("t056", "v3", ["14.3", "p.geo.overflate"], 7, null, 1, "Overflate er papiret du treng for å pakke inn figuren. Volum er det som får plass inni."),
  T_("t057", "v3", ["p.geo.eining"], 10, "eining", 2, "1 m² er 100 · 100 = 10 000 cm², ikkje 100 cm². Begge retningane skal gongast."),
  // v4 Statistikk
  T_("t058", "v4", ["11.2"], 7, null, 1, "Medianen: sorter tala først. Det midtarste talet er medianen."),
  T_("t059", "v4", ["11.1", "p.stat.sentral"], 7, null, 1, "Gjennomsnitt: legg saman alt og del på kor mange tal det er."),
  T_("t060", "v4", ["p.stat.frekvens"], 10, null, 2, "I ein frekvenstabell skal du dele på talet på personar, ikkje på talet på rader."),
  T_("t061", "v4", ["11.4"], 7, null, 1, "Variasjonsbreidd: største minus minste. Eitt reknestykke, og så er du i mål."),
  T_("t062", "v4", ["n.stat.trend", "n.stat.modelldata"], 10, null, 2, "Jamn endring kvart år? Då er det ein lineær trend. Gong endringa per år med talet på år."),
  // v5 Sannsyn
  T_("t063", "v5", [], 7, null, 1, "Sannsyn = gunstige utfall delt på moglege utfall. Tel nøye."),
  T_("t064", "v5", ["15.6", "p.sanns.trekk"], 10, null, 2, "Utan tilbakelegging blir det éi kule mindre i posen. Både teljar og nemnar kan endre seg."),
  T_("t065", "v5", ["15.5"], 10, null, 2, "Når to ting skal skje, gongar du sannsyna. Svaret blir mindre, ikkje større."),
  T_("t066", "v5", ["p.sanns.enkel"], 7, null, 1, "Sannsynet for at noko ikkje skjer, er 1 minus sannsynet for at det skjer."),
  T_("t067", "v5", ["p.sanns.komb"], 10, null, 2, "Tre val for skjorte og fire for bukse gir 3 · 4 = 12 antrekk. Gong, ikkje legg saman."),
  // v6 Økonomi
  T_("t068", "v6", ["p.oko.mva", "n.s.handel"], 10, "prosent", 2, "Pris med 25 % mva er 125 %. Del på 1,25 for å finne prisen utan mva."),
  T_("t069", "v6", ["p.oko.lan", "n.s.laan"], 10, null, 2, "Serielån: like store avdrag, så renta og terminbeløpet minkar over tid."),
  T_("t070", "v6", ["n.oko.annuitet"], 10, null, 2, "Annuitetslån: like store terminbeløp. Rentene er alt du betaler utover det du lånte."),
  T_("t071", "v6", ["p.oko.einingspris", "16.5"], 7, null, 1, "Samanlikn pris per kilo eller per stykk. Den største pakken er ikkje alltid billegast."),
  T_("t072", "v6", ["p.oko.rente"], 10, null, 2, "Renters rente: renta blir rekna av det nye beløpet kvart år."),
  // v7 Funksjonar og modellering
  T_("t073", "v7", ["p.funk.type", "n.funk.modellval"], 10, null, 2, "Same tillegg kvart steg: lineær. Same faktor kvart steg: eksponentiell."),
  T_("t074", "v7", ["n.funk.modellgyldig"], 10, null, 2, "Ein modell gjeld berre der han gir meining. Negativ snødjupne finst ikkje."),
  T_("t075", "v7", ["n.funk.eigenskap", "p.funk.kvadr"], 10, null, 3, "f(x) = a(x − p)² + q har topp- eller botnpunkt i (p, q). Pass på forteiknet til p."),
  T_("t076", "v7", ["p.funk.prop"], 10, null, 2, "Omvendt proporsjonal: når den eine blir dobla, blir den andre halvert."),
  T_("t077", "v7", ["n.funk.eksptabell"], 10, null, 2, "Vekstfaktoren finn du ved å dele ein verdi på den førre, ikkje ved å trekkje frå."),
  // v8 Programmering
  T_("t078", "v8", ["p.prog.lokke", "n.prog.feil"], 10, null, 2, "range(1, 5) gir 1, 2, 3, 4. Løkka stoppar før det siste talet."),
  T_("t079", "v8", [], 7, null, 1, "Les programmet linje for linje og skriv ned verdien av kvar variabel. Ein liten tabell hjelper mykje."),
  T_("t080", "v8", ["n.prog.vekst", "n.prog.feil"], 10, null, 2, "// er heiltalsdeling. 7 // 2 gir 3, ikkje 3,5."),
  T_("t081", "v8", ["p.prog.while", "n.prog.rekkje"], 10, null, 2, "Ei while-løkke held på så lenge vilkåret er sant. Sjekk vilkåret før kvar runde."),
  T_("t082", "v8", ["n.prog.nestla"], 10, null, 3, "Løkke inni løkke: den indre løkka køyrer heile vegen for kvar runde i den ytre."),
  // Ekstra for vanlege misoppfatningar (fleire formuleringar)
  T_("t083", "h2", ["4.1", "4.2", "p.brok.pm"], 7, "brok", 1, "Teljarar kan leggjast saman, nemnarar kan det ikkje. Nemnaren seier kor store bitane er."),
  T_("t084", "h2", ["4.8", "p.brok.pm"], 7, "brok", 2, "Finn fellesnemnaren først. Då snakkar begge brøkane same språk."),
  T_("t085", "h5", ["7.5", "p.alg.parentes"], 10, "parentes", 2, "Skriv minusteiknet framfor parentesen som −1 · (…). Då ser du at alle ledda skal gongast."),
  T_("t086", "h5", ["7.4", "7.8"], 7, "parentes", 2, "Pil frå talet framfor parentesen til kvart ledd inni. Like mange piler som ledd."),
  T_("t087", "h3", ["5.7", "12.6"], 10, "prosent", 2, "Spør deg sjølv: prosent av kva? Svaret er nesten alltid «av det det var før»."),
  T_("t088", "h3", ["5.7", "p.pros.endring"], 10, "prosent", 3, "Prisen gjekk frå 200 til 250 kr. Auken på 50 kr er 25 % av 200, ikkje 20 % av 250."),
  T_("t089", "h1", [], 7, null, 1, "Hugs: små steg, ein ting om gongen. Det gjer også dei som kan mykje, {namn}."),
  T_("t090", "v1", [], 7, null, 1, "Teikn ein figur sjølv om oppgåva ikkje har ein. Det tek ti sekund og sparar fem minutt."),
  // PROMPT 5: fleire tips for 7. trinn
  T_("t091", "h3", ["5.5", "p.pros.del"], 7, "prosent", 1, "Kor mange prosent er 3 av 4? Del 3 på 4 og gong med 100. Delen står alltid først."),
  T_("t092", "h6", ["8.1", "8.2", "8.3"], 7, null, 1, "Set inn svaret ditt i likninga. Er venstre og høgre side like, har du funne løysinga."),
  T_("t093", "h6", ["8.6"], 7, null, 1, "Ein ulikskap har mange løysingar. Test eitt tal som passar og eitt som ikkje passar."),
  // v9.1 (4b1): tips for ulikskapar, sentralmål og data i tabellar og diagram
  T_("t094", "h6", ["n.ulik.test"], 7, null, 1, "Set talet inn i staden for x, rekn ut venstre side og samanlikn med høgre side. Då ser du om ulikskapen stemmer."),
  T_("t095", "h6", ["n.ulik.test", "8.6"], 7, null, 1, "Ved < og > passar ikkje talet på grensa. Ved ≤ og ≥ passar talet på grensa òg. Test alltid grensetalet."),
  T_("t096", "h6", ["n.ulik.tekst"], 7, null, 1, "Set opp ein ulikskap: pris · x ≤ pengar. Trekk frå faste utgifter først, og del så. Sjekk at svaret passar i situasjonen."),
  T_("t097", "v4", ["n.stat.velsentral", "11.1", "11.2", "p.stat.sentral"], 7, null, 1, "Eitt veldig stort eller lite tal dreg gjennomsnittet med seg. Då gir medianen eit betre bilete av ein vanleg verdi."),
  T_("t098", "v4", ["n.stat.velsentral", "11.3"], 7, null, 1, "Typetalet er verdien som kjem oftast. Det passar når du vil vite kva som er mest vanleg, til dømes kva skostorleik som blir mest selt."),
  T_("t099", "v4", ["n.stat.sorter", "11.2"], 7, null, 1, "Sorter tala frå minst til størst før du les av midten, medianen eller plassen til eit tal. Då unngår du feil."),
  T_("t100", "v4", ["n.stat.framstilling", "n.stat.soyle", "p.stat.sektor"], 7, null, 1, "Linjediagram viser utvikling over tid, søylediagram samanliknar kategoriar, og sektordiagram viser delar av ein heilskap."),
  // v9.1 (4b2): tips for overslag, vurdering og programmering med data
  T_("t101", "h1", ["n.oko.overslag", "n.oko.vurder", "p.tal.avrund"], 7, null, 1, "Eit overslag brukar runde tal. Rund prisane til næraste tiar eller hundrar, og rekn så med dei runde tala."),
  T_("t102", "h1", ["n.oko.vurder"], 7, null, 1, "Test om svaret er rimeleg: gjer eit raskt overslag og samanlikn. Er svaret ti gonger for stort eller for lite, har nokon rekna feil."),
  T_("t103", "h1", ["n.oko.tilbod7"], 7, null, 1, "Samanlikn pris per eining: del prisen på talet på stykke eller liter. Den lågaste prisen per eining lønner seg."),
  T_("t104", "v8", ["n.prog7.sum"], 7, null, 1, "Ein variabel som held ein sum, startar ofte på 0. I kvar runde i løkka blir eitt tal lagt til. Følg verdien runde for runde."),
  T_("t105", "v8", ["n.prog7.tel"], 7, null, 1, "Programmet tel berre når vilkåret i if-setninga er sant. Sjekk samanlikningsteiknet: > tel ikkje talet som er lik grensa, men >= gjer det."),
  T_("t106", "v8", ["n.prog7.storst"], 7, null, 1, "For å finne største verdi held programmet fast på den største verdien så langt. Han blir bytt ut berre når eit nytt tal er større."),
  // v9.1 (4c1): tips for brøkfunksjonar, kredittkjøp og utforskande arbeid med personleg økonomi
  T_("t107", "v7", ["n.funk.brokfunk", "n.funk.brokgraf"], 10, null, 1, "I ein brøkfunksjon f(x) = k/x står x i nemnaren. Set inn x og del k på x. Verdien x = 0 er ikkje lov, for ein kan ikkje dele på null."),
  T_("t108", "v7", ["n.funk.omvendt", "n.funk.brokfunk"], 10, null, 1, "Omvendt proporsjonale storleikar har eit konstant produkt: x · y = k. Dobbelt så mange personar gir halvparten så lang tid."),
  T_("t109", "v7", ["n.funk.brokgraf"], 10, null, 1, "Lineær: y aukar med like mykje kvar gong. Eksponentiell: y blir gonga med same faktor. Brøkfunksjon: x · y er konstant. Andregrad: auken i y aukar jamt."),
  T_("t110", "v6", ["n.oko.avbetaling"], 10, null, 1, "Avbetaling er ofte dyrare enn kontantkjøp. Rekn ut kva du betaler til saman (månadsbeløp · månadar + gebyr), og trekk frå kontantprisen."),
  T_("t111", "v6", ["n.oko.kreditt", "n.oko.konsekvens"], 10, null, 1, "Rente per månad er gjeld · prosent : 100. Betaler du berre minstebeløpet, går mykje til renter, og gjelda blir ståande lenge."),
  T_("t112", "v6", ["n.oko.konsekvens"], 10, null, 1, "«Kjøp no, betal seinare» er ein kreditt. Sjekk kva som skjer med rente og gebyr om du ikkje betaler heile summen i tide."),
  T_("t113", "v6", ["n.oko.prosjektplan"], 10, null, 1, "Ei økonomiundersøking går i denne rekkjefølgja: problemstilling, plan, datainnsamling, utrekning, konklusjon og presentasjon."),
  T_("t114", "v6", ["n.oko.samanlikn"], 10, null, 1, "Samanlikn alternativ med same eining, til dømes kr per månad eller kr per år. Finn ut kva som er fast, og kva som avheng av bruken."),
  T_("t115", "v6", ["n.oko.konklusjon"], 10, null, 1, "Ein konklusjon er sterkare når utvalet er stort og representativt. Éin høg verdi dreg opp gjennomsnittet, så då passar medianen betre.")
];
/** Tips som høyrer til eit trinn. Tips med trinnFra 7 passar for alle trinn. På 8. og 9. trinn kjem i tillegg tips som berre gjeld typar i poolen for trinnet. */
export function tipsFor(trinn) {
  if (trinn !== 8 && trinn !== 9) return TIPSBANK.filter(t => trinn >= t.trinnFra && trinn <= t.trinnTil);
  /* v9.2: 8. og 9. trinn får tips frå trinn 7 og tips som er knytte til oppgåvetypar i poolen for trinnet (alle typane tipset gjeld, må vere med). Kapitteltips frå 10. trinn blir ikkje brukte. */
  const pool = new Set(__L.oppgavetyparFor(trinn));
  return TIPSBANK.filter(t => trinn <= t.trinnTil && (trinn >= t.trinnFra || (t.oppgavetypar && t.oppgavetypar.length > 0 && t.oppgavetypar.every(id => pool.has(id)))));
}

// ===== MODUL: js/content/regelbok.js =====
// Regelbok som ikkje kan lyge: parametrar blir lesne live frå config.js, og kvart døme blir køyrt gjennom den ekte funksjonen.
// parametrar: stiar i config (ein sti dekkjer alle verdiane under seg). Testen (parametersynk) krev at kvar atferdsparameter er dekt.
export const CONFIG_GRUPPER = ["OPPGAVEMENGD", "OPPGAVEBANK", "TRINN", "KOMPETANSE", "ADAPTIV", "TIPS", "MILEPAEL", "STREAK", "INNSIKT", "PERSONLEG", "PROFIL", "LAGRING"];
/** Les ein config-verdi frå sti, t.d. «KOMPETANSE.vekt.fritekst1». undefined om stien ikkje finst. */
export function configVerdi(sti) { return sti.split(".").reduce((o, k) => (o != null && typeof o === "object" && k in o ? o[k] : undefined), CFG); }
/** Flate (sti, verdi)-par under ein sti. */
export function flatParam(sti) { const v = configVerdi(sti), ut = []; const gå = (p, x) => { if (x && typeof x === "object" && !Array.isArray(x)) Object.keys(x).forEach(k => gå(p + "." + k, x[k])); else ut.push([p, x]); }; gå(sti, v); return ut; }
const E = (r, fmt, alt, t) => ({ t: t || Date.UTC(2026, 10, 1, 10), g: "3.1", c: "h2", r, fmt, alt: fmt === "mc" ? (alt || 4) : undefined, k: 10 });
const tal = x => x == null ? "–" : String(Math.round(x * 1e4) / 1e4).replace(".", ",");
export const REGELBOK = [
  { id: "vekt", tittel: "Vekt per svar", kva: "Kvart svar dokumenterer kunnskap med ei vekt som avheng av format og forsøk.", formel: "fritekst rett 1. forsøk > fritekst 2. forsøk; fleirval 1. forsøk > fleirval 2. forsøk", parametrar: ["KOMPETANSE.vekt"],
    kvifor: "Eit rett fritekstsvar viser meir sjølvstendig kunnskap enn eit rett fleirvalssvar, der ein kan gjette.", avgrensing: "Vektene er startverdiar og ikkje kalibrerte mot elevdata.", kjelde: "js/tilstand.js (kompetanse)",
    dome: () => ({ inn: "fritekst rett 1. forsøk, fritekst 2. forsøk, fleirval 1. forsøk, fleirval 2. forsøk", ut: [E(2, "ft"), E(1, "ft"), E(2, "mc"), E(1, "mc")].map(e => tal(__T.dokVekt(e))).join("; ") }) },
  { id: "skaar", tittel: "Kunnskapsskår per type og kapittel", kva: "Skåren er eit vekta snitt av dei siste svara, der nyare svar tel meir.", formel: "skår = Σ wᵢ · verdiᵢ / Σ wᵢ, wᵢ = 0,5^(alder/halvering) · vekt", parametrar: ["KOMPETANSE.vindauge", "KOMPETANSE.halveringPerSvar"],
    kvifor: "Nyare svar seier meir om kva du kan no.", avgrensing: "Skåren er ein intern indikator, ikkje ei vurdering.", kjelde: "js/tilstand.js (kompetanse)",
    dome: () => ({ inn: "to fritekstsvar: først feil, så rett", ut: tal(__T.skaar([E(0, "ft"), E(2, "ft")])) }) },
  { id: "status", tittel: "Statusane og «Godt dokumentert»", kva: "Status kjem frå tal svar, vekt, skår, dagar og fritekst.", formel: "Ikkje prøvd → Lite grunnlag → Under utvikling → På god veg → Godt dokumentert", parametrar: ["KOMPETANSE.status"],
    kvifor: "«Godt dokumentert» krev fritekst over fleire dagar, slik at fleirval åleine aldri er nok.", avgrensing: "«Ikkje prøvd» er aldri det same som låg skår.", kjelde: "js/tilstand.js (statusFraTal)",
    dome: () => ({ inn: "12 svar, vekt 6, skår 0,80, 3 dagar, 4 fritekstsvar", ut: __T.statusFraTal({ n: 12, vekt: 6, skaar: 0.8, dagar: 3, fritekst: 4 }).status }) },
  { id: "maal", tittel: "Måloppnåing per kompetansemål", kva: "Kvart mål får status frå oppgåvetypane som er kopla til det.", formel: "skår = Σ (koplingsvekt · evidens · skår_type) / Σ (koplingsvekt · evidens)", parametrar: ["KOMPETANSE.maal"],
    kvifor: "Direkte kopla typar seier meir om målet enn typar som berre dekkjer ein del.", avgrensing: "Koplinga er appens eigen tolking. Mål som ikkje kan vurderast i appen, får aldri talskår. Alle svar på trinnet tel, uansett vanskegrad, men «Godt dokumentert» krev rette svar på vanskegrad B eller C innan målet.", kjelde: "js/tilstand.js (maaloppnaaing), js/lareplan.js (KOPLING). " + __L.LAEREPLAN_META.kjeldetekst,
    dome: () => ({ inn: "status for «utforskande arbeid med personleg økonomi» (M10-08) utan svar", ut: __T.hentStatus("maal", "M10-08", []).status }) },
  { id: "gjette", tittel: "Gjettekorreksjon", kva: "Eit rett fleirvalssvar blir korrigert for sjansen til å gjette rett.", formel: "verdi = maks(0, (R · k − 1) / (k − 1)), R = 1 første forsøk, 0,5 andre", parametrar: ["OPPGAVEMENGD.alternativ"],
    kvifor: "Med fire alternativ blir eitt av fire gjett rett.", avgrensing: "Korreksjonen gjeld snittet, ikkje ei enkeltoppgåve.", kjelde: "js/tilstand.js (svarVerdi)",
    dome: () => ({ inn: "fleirval, 4 alternativ, rett på andre forsøk", ut: tal(__T.svarVerdi(E(1, "mc", 4))) }) },
  { id: "adaptiv", tittel: "Adaptiv oppgåvefordeling", kva: "Sveip vel mellom meistring, utfordring, kunnskapshol og nye typar.", formel: "fordeling justert ved mange rette, strev og lite historikk", parametrar: ["ADAPTIV.fordeling", "ADAPTIV.juster", "ADAPTIV.vekt"],
    kvifor: "Variasjon og passe utfordring gir betre læring enn berre lette eller berre vanskelege oppgåver.", avgrensing: "Regelbasert, inga maskinlæring. Ikkje kalibrert.", kjelde: "js/tilstand.js (adaptiv)",
    dome: () => { const f = __T.fordeling([]); return { inn: "ny elev utan historikk", ut: ["meistring", "utfordring", "kunnskapshol", "nye"].map(k => k + " " + tal(f[k])).join(", ") }; } },
  { id: "prioritering", tittel: "Prioritering av kunnskapshol", kva: "«Dette bør du øve på no» rangerer typar etter kategori og vekt.", formel: "gjentekne feil > usikker > repetisjon > på veg opp > uprøvd", parametrar: ["ADAPTIV.prioritering", "ADAPTIV.gjentekneFeil", "ADAPTIV.anbefalingarMaks"],
    kvifor: "Gjentekne feil er det tydelegaste teiknet på eit hol. Éin enkelt feil gir ingen bastant konklusjon.", avgrensing: "«Ikkje prøvd» er ikkje «kan ikkje».", kjelde: "js/tilstand.js (anbefalingar)",
    dome: () => { const L = [0, 0, 0].map((r, i) => Object.assign(E(r, "ft", 0, Date.UTC(2026, 10, 1, 10 + i)), { g: "7.5", c: "h5" })); const a = __T.anbefalingar(L, 10, "2026-11-02", 1)[0]; return { inn: "tre feil på rad på «Parentes med minus»", ut: a.merke + ": " + a.observert }; } },
  { id: "repetisjon", tittel: "Repetisjon med mellomrom", kva: "Ein type du kan, blir føreslått på nytt etter eit intervall som aukar med statusen.", formel: "intervall i dagar etter status", parametrar: ["ADAPTIV.repetisjonsintervallDagar"],
    kvifor: "Repetisjon med mellomrom hjelper deg å hugse lenger.", avgrensing: "Intervalla er startverdiar.", kjelde: "js/tilstand.js (repeterSnart)",
    dome: () => ({ inn: "eitt svar for 30 dagar sidan", ut: __T.repeterSnart([E(2, "ft", 0, Date.UTC(2026, 9, 2, 10))], "2026-11-01", CFG.ADAPTIV.repetisjonsintervallDagar) ? "Repeter snart" : "Ikkje enno" }) },
  { id: "nokkel", tittel: "Oppgåvenøkkel, oppgåverom og vern mot gjentaking", kva: "Kvar oppgåve får ein nøkkel frå type, mal, tal og svar. Same nøkkel blir ikkje vist to gonger.", formel: "nøkkel = hash(type, mal, trinn, sorterte tal, figur, svar)", parametrar: ["OPPGAVEBANK"],
    kvifor: "Same oppgåve skal aldri kome to gonger.", avgrensing: "Typar med lite oppgåverom («begrensa») kan vise ei gammal oppgåve att etter minst " + CFG.OPPGAVEBANK.lruMinKort + " kort.", kjelde: "js/motor.js (nokkel, historikk)",
    dome: () => { const a = __M.lag("1.1", 4242, 10), b = __M.lag("1.1", 4242, 10), c = __M.lag("1.1", 4243, 10); return { inn: "type 1.1 med frø 4242 to gonger og frø 4243", ut: (a.nokkel === b.nokkel ? "same nøkkel" : "ulik nøkkel") + ", " + (a.nokkel === c.nokkel ? "same nøkkel" : "ulik nøkkel") }; } },
  { id: "fleirval", tittel: "Fleirvalsreglar", kva: "Alternativa blir laga frå typiske feil og kontrollerte mot retteverket.", formel: "4 alternativ som standard; ingen ekvivalente alternativ; retteverket må avvise alle feil", parametrar: ["OPPGAVEMENGD.fordelingPer1000", "OPPGAVEMENGD.mattesveipFleirval", "OPPGAVEMENGD.kapittel"],
    kvifor: "Gode feilalternativ avslører misoppfatningar.", avgrensing: "Nokre typar har berre fritekst.", kjelde: "js/motor.js (fleirval), js/tilstand.js (velFormat)",
    dome: () => { const o = __M.lag("1.1", 777, 10), f = __M.fleirval(o, () => 0.1); return { inn: "type 1.1, frø 777", ut: f.alternativ.length + " alternativ, rett: " + f.rett }; } },
  { id: "tips", tittel: "Tipsreglar", kva: "Eit tips kjem tidlegast etter fem nye oppgåvekort og gjentek ikkje dei siste tipsa.", formel: "tips når kort sidan tips ≥ minimum; feil-tips berre ved observert feilkategori (minst to)", parametrar: ["TIPS"],
    kvifor: "Tips skal hjelpe utan å avbryte øvinga.", avgrensing: "Tips påverkar ikkje skåren.", kjelde: "js/tilstand.js (velTips), js/tekst.js (TIPSBANK)",
    dome: () => ({ inn: "4 kort sidan førre tips", ut: __T.velTips(TIPSBANK, { trinn: 10, kortSidanTips: 4, siste: [], typeId: "7.2", kapittel: "h5", logg: [] }) ? "tips" : "ingen tips" }) },
  { id: "milepael", tittel: "Milepælsreglar", kva: "Ei nøktern melding når status stig, eit hol er lukka eller eit kapittel er utforska.", formel: "maks 1 per " + CFG.MILEPAEL.kortPerMelding + " kort og " + CFG.MILEPAEL.maksPerOkt + " per økt; aldri etter feil eller hint", parametrar: ["MILEPAEL"],
    kvifor: "Motivasjon skal kome frå synleg framgang mot læreplanmåla, ikkje frå poeng.", avgrensing: "Ingen meldingar i første økt. Kvart trinn har sitt eige register.", kjelde: "js/tilstand.js (milepael)",
    dome: () => ({ inn: "nytt register (stille første køyring)", ut: __T.oppdaterMilepael(null, [], { trinn: 10, sisteRett: true }).melding ? "melding" : "ingen melding" }) },
  { id: "streak", tittel: "Dagar på rad (streak)", kva: "Ein dag tel i rekkja når du har svart på minst " + CFG.STREAK.svarPerDag + " oppgåver den dagen. Rekkja blir vist som «\uD83D\uDD25 N» på Heim og i Sveip. Kvart trinn har si eiga rekkje.", formel: "aktiv dag = minst " + CFG.STREAK.svarPerDag + " ferdige svar same kalenderdag (lokal tid); «Vis løysinga» utan svar og delspørsmål tel ikkje", parametrar: ["STREAK"],
    kvifor: "Korte økter jamleg gir god framgang over tid.", avgrensing: "Appen kommenterer aldri ei brote rekkje. Rekkja kan skjulast under Innstillingar. Svar på det andre trinnet tel ikkje, og eit trinnbyte bryt ikkje rekkja.", kjelde: "js/tilstand.js (aktiveDagarFraLogg, rekkjeVising)",
    dome: () => { const L = [0, 1, 2].map(i => E(2, "mc", 4, new Date(2026, 10, 1, 10, i).getTime())); return { inn: "3 svar same dag", ut: __T.aktiveDagarFraLogg(L, CFG.STREAK.svarPerDag).length ? "aktiv dag" : "ikkje aktiv" }; } },
  { id: "meistring", tittel: "Hint og «Vis løysinga»", kva: "Hint og løysing blir registrerte, slik at status, Mine feil, anbefalingar og måloppnåing viser kor sjølvstendig oppgåvene vart løyste.", formel: "rett svar etter hint = rett på forsøk " + CFG.KOMPETANSE.meistring.hintSomForsok + "; «Vis løysinga» før svar = feil (r = 0) med vekt " + CFG.KOMPETANSE.meistring.losningVekt + "; «Brukte hint eller løysing ofte» ved minst " + CFG.KOMPETANSE.meistring.hjelpMin + " og minst " + Math.round(100 * CFG.KOMPETANSE.meistring.hjelpDel) + " % av dei siste svara på typen", parametrar: ["KOMPETANSE.meistring"],
    kvifor: "Eit svar du fann sjølv, dokumenterer meir enn eit svar du fekk hjelp til.", avgrensing: "Kvart kort blir logga éin gong. «Vis løysinga» tel ikkje i dagar på rad. Tekstane om hjelp nemner aldri namn.", kjelde: "js/tilstand.js (rFraForsok, opneFasit, dokVekt, hjelpOfte)",
    dome: () => { const a = __T.nyttKort({ typeId: "1.1" }, "ft"); a.hint = true; __T.svarKort(a, true); const b = __T.nyttKort({ typeId: "1.1" }, "ft"); __T.opneFasit(b);
      return { inn: "rett på første forsøk etter hint; «Vis løysinga» før svar", ut: "r = " + a.r + "; r = " + b.r + ", vekt " + tal(__T.dokVekt(__T.loggPost(b, b.r, { fmt: "ft", losning: b.losning }))) }; } },
  { id: "trinn", tittel: "Trinnreglar", kva: "Appen har oppgåver for fire klassetrinn. Ein oppgåvetype blir vist når han høyrer til trinnet ditt. Poolane veks frå trinn til trinn: alt som er med på eit trinn, er òg med på alle høgare trinn.", formel: "eit trinn blir opna ved hardt minimum av typar og kapittel og ei kontrollert målliste for trinnet", parametrar: ["TRINN"],
    kvifor: "Oppgåvene skal passe trinnet.", avgrensing: "Nokre typar har ein eigen variant med enklare tal for 7. trinn. Same variant blir brukt på 8. trinn med litt større talområde. Dei to øvste trinna bruker same generatorar. Kvart trinn har kompetansemåla etter trinnet i læreplanen.", kjelde: "js/lareplan.js (trinn), js/oppgaver-3.js (trinnvariantar)",
    dome: () => ({ inn: "er 7. trinn opna?", ut: __L.trinnOpna(7) ? "ja" : "nei" }) },
  { id: "vanske", tittel: "Vanskegrad A, B og C", kva: "Du vel vanskegrad for kvart trinn i Innstillingar: A er grunnleggjande, B middels og C krevjande. Standard er B. Alle oppgåver på vanskegrad A, B og C kan løysast i hovudet. Eit byte tek effekt straks og slettar eller endrar ingenting.",
    formel: "vanskepoeng = (grunnvanske for typen − 1) + (steg − 1) + storleik + negative tal + desimaltal + brøk; A ≤ " + String(CFG.VANSKE.band.A).replace(".", ",") + " < B ≤ " + String(CFG.VANSKE.band.B).replace(".", ",") + " < C. Rekning i hovudet: maks 3 reknesteg, maks 3 gjeldande siffer i mellomresultat og svar, gonging berre med ein eittsifra eller rund faktor, deling som går opp med eittsifra eller rund divisor, fellesnemnar høgst 24 og maks éi omgjering", parametrar: ["VANSKE"],
    kvifor: "Oppgåvene skal passe eleven og kunne reknast i hovudet.", avgrensing: "Har eit kapittel færre enn " + CFG.VANSKE.minTyparPerKapittel + " oppgåvetypar på vald vanskegrad, blir næraste vanskegrad brukt (lågare først), og appen seier frå. Oppgåvetypar som ikkje kan løysast i hovudet, er ikkje med i Sveip eller på vanskegrad; dei står i gruppa «Oppgåver som krev kladd» i Øv meir. Pågåande og parkerte kort blir ikkje bytte ut, og «Prøv same oppgåve att» bruker vanskegrada oppgåva hadde.", kjelde: "js/config.js (VANSKE), js/motor.js (vanskegrad), js/tilstand.js (vanskeFor, settVanske)",
    dome: () => { const o = __M.lag("1.5", 7, 10, "B"); return { inn: "Gonging før minus på vanskegrad B", ut: o ? o.uttrykk.replace(/<[^>]+>/g, "") + " (" + o.kladd.steg + " steg: " + o.kladd.ops.map(x => x.a + " " + x.o + " " + x.b + " = " + x.r).join(", ") + ")" : "ingen oppgåve" }; } },
  { id: "kladd", tittel: "Oppgåver som krev kladd", kva: "Nokre oppgåvetypar kan ikkje løysast i hovudet. Dei er ikkje med i Sveip, men du finn dei i Øv meir i gruppa «Oppgåver som krev kladd» med merket «Krev kladd». Du reknar på papir med blyant og skriv svaret i appen på vanleg måte. Appen har ingen digital kladd, teikneflate eller felt for mellomrekning.",
    formel: "kladdtype = oppgåvetype i poolen for trinnet utan vanskegrad i VANSKEKART for trinnet (rekna ut, ikkje ei handskriven liste); loggpost med kl: 1 og utan v; vAv() les han som standardvanskegrada", parametrar: ["VANSKE.standard"],
    kvifor: "Alle oppgåvene skal kunne øvast, også dei som krev mellomrekning, utan at Sveip og vanskegradene mister kravet om at oppgåvene kan løysast i hovudet.", avgrensing: "Kladdtypar blir aldri valde i Sveip, i «Øv heile kapittelet», «Uprøvde typar» eller «Anbefalte typar» i eit kapittel. Dei blir anbefalte først når du har svart på dei. Dei blir laga utan vanskegrad, så oppgåvene er dei same som før vanskegradene kom. Byte av vanskegrad påverkar dei ikkje. Svara tel i status, måloppnåing, Mine feil, dagar på rad og rapport for trinnet svaret vart gitt på.", kjelde: "js/tilstand.js (erKladdtype, kladdtyparFor, loggPost), js/motor.js (VANSKEKART), js/ui.js (Øv meir)",
    dome: () => ({ inn: "talet på kladdtypar (trinn 10, trinn 7)", ut: __T.kladdtyparFor(10).length + ", " + __T.kladdtyparFor(7).length }) },
  { id: "data", tittel: "Felles og trinnavhengige data", kva: "Alt blir lagra éin gong, og kvart svar er merkt med trinnet oppgåva vart laga på. Felles for alle trinn: namn, valt trinn, tema, tekststorleik og visningsval (dagar på rad, meldingar om framgang og namn). Redusert rørsle og høgkontrast følgjer innstillingane på eininga og er òg felles. Per trinn: svar, dagar på rad, milepælar, repetisjonsminne, parkert økt med kapittelval, Mine feil, sist viste tips og vald vanskegrad. Kvart nytt svar er òg merkt med vanskegrada oppgåva vart laga på.",
    formel: "status, måloppnåing, anbefalingar, innsikt, Mine feil og dagar på rad = rekna frå svara på aktivt trinn", parametrar: ["TRINN.gyldige", "TRINN.standard"],
    kvifor: "Eit trinnbyte skal aldri slette, overskrive eller blande data. Svar på det eine trinnet påverkar ikkje status på det andre.", avgrensing: "Svara på alle trinn deler eitt tak på " + __T.GRENSER.logg + " svar. Når taket er nådd, går dei eldste svara ut først, uansett trinn.", kjelde: "js/tilstand.js (aktivtTrinn, loggFor, trinnVising, FELLESFELT, TRINNFELT)",
    dome: () => ({ inn: "eitt svar på 7. trinn, lese på det andre trinnet", ut: __T.loggFor({ log: [Object.assign(E(2, "mc"), { k: 7 })] }, 10).length + " svar" }) },
  { id: "innsikt", tittel: "Innsiktsreglar", kva: "Opptil tre innsikter frå reglar med terskel og grunnlag.", formel: "fleirval mot fritekst, gløyming, framgang, feilmønster, hint, rytme, dekning", parametrar: ["INNSIKT"],
    kvifor: "Innsikt skal hjelpe deg å øve smartare.", avgrensing: "Aldri ei innsikt utan nok grunnlag.", kjelde: "js/tilstand.js (innsikter)",
    dome: () => ({ inn: "ingen svar", ut: __T.innsikter([], { trinn: 10 }).length + " innsikter" }) },
  { id: "namn", tittel: "Namnebruk og personvern", kva: "Namnet blir berre brukt i positive eller nøytrale samanhengar.", formel: "namn normalisert: NFC, maks " + CFG.PROFIL.namnMaks + " teikn, utan HTML og kontrollteikn", parametrar: ["PERSONLEG", "PROFIL.namnMaks"],
    kvifor: "Ingen skal få namnet sitt knytt til feil eller svake resultat.", avgrensing: "Namnet finst berre i profilen på eininga.", kjelde: "js/tilstand.js (medNamn, normaliserNamn)",
    dome: () => ({ inn: "«  <b>Åse</b>   Marie  »", ut: "«" + __T.normaliserNamn("  <b>Åse</b>   Marie  ").namn + "»" }) },
  { id: "lagring", tittel: "Lagring, grenser og sletting", kva: "Alt blir lagra lokalt. Historikk og logg har tak, og «Nullstill alt» slettar alle appnøklar.", formel: "lagring under maksgrensa; eldste data går ut først", parametrar: ["LAGRING"],
    kvifor: "Appen skal fungere lenge utan at lagringa blir full.", avgrensing: "Ved full lagring blir oppgåvehistorikken tømd før logg går tapt.", kjelde: "js/tilstand.js (lagring)",
    dome: () => ({ inn: "maks loggpostar", ut: String(__T.GRENSER.logg) }) }
];
/** Regelboka med parametrar lesne live. */
export function regelbok() { return REGELBOK.map(r => { let d; try { d = r.dome(); } catch (e) { d = { inn: "", ut: "Dømet kunne ikkje køyrast." }; } return Object.assign({}, r, { parameterverdiar: r.parametrar.flatMap(flatParam), dome: d }); }); }

// ===== MODUL: js/content/formlar.js =====
// Kvar formel er eit data-objekt med tolkbart uttrykk og minst tre uavhengig utrekna testverdiar (sjå tests.js).
export const FORMLAR = [
  { id: "areal-rektangel", namn: "Areal av rektangel", kapittel: "v1", trinnFra: 8, tekst: "A = l · b", uttrykk: "l*b", testar: [[{"l": 3, "b": 4}, 12], [{"l": 2.5, "b": 6}, 15.0], [{"l": 12, "b": 0.5}, 6.0]] },
  { id: "omkrins-rektangel", namn: "Omkrins av rektangel", kapittel: "v1", trinnFra: 8, tekst: "O = 2(l + b)", uttrykk: "2*(l+b)", testar: [[{"l": 3, "b": 4}, 14], [{"l": 2.5, "b": 6}, 17.0], [{"l": 10, "b": 1}, 22]] },
  { id: "areal-trekant", namn: "Areal av trekant", kapittel: "v1", trinnFra: 8, tekst: "A = g · h / 2", uttrykk: "g*h/2", testar: [[{"g": 6, "h": 4}, 12.0], [{"g": 5, "h": 3}, 7.5], [{"g": 7.5, "h": 2}, 7.5]] },
  { id: "areal-trapes", namn: "Areal av trapes", kapittel: "v1", trinnFra: 8, tekst: "A = (a + b) · h / 2", uttrykk: "(a+b)*h/2", testar: [[{"a": 4, "b": 6, "h": 3}, 15.0], [{"a": 2, "b": 5, "h": 4}, 14.0], [{"a": 1.5, "b": 2.5, "h": 2}, 4.0]] },
  { id: "areal-sirkel", namn: "Areal av sirkel", kapittel: "v1", trinnFra: 8, tekst: "A = πr²", uttrykk: "π*r^2", testar: [[{"r": 1}, 3.14159265359], [{"r": 2}, 12.566370614359], [{"r": 3.5}, 38.484510006475]] },
  { id: "omkrins-sirkel", namn: "Omkrins av sirkel", kapittel: "v1", trinnFra: 8, tekst: "O = 2πr", uttrykk: "2*π*r", testar: [[{"r": 1}, 6.28318530718], [{"r": 2.5}, 15.707963267949], [{"r": 10}, 62.831853071796]] },
  { id: "pytagoras", namn: "Pytagoras (hypotenus)", kapittel: "v1", trinnFra: 9, tekst: "c = √(a² + b²)", uttrykk: "(a^2+b^2)^0.5", testar: [[{"a": 3, "b": 4}, 5.0], [{"a": 5, "b": 12}, 13.0], [{"a": 1, "b": 1}, 1.414213562373]] },
  { id: "volum-prisme", namn: "Volum av prisme", kapittel: "v3", trinnFra: 8, tekst: "V = G · h", uttrykk: "g*h", testar: [[{"g": 12, "h": 5}, 60], [{"g": 7.5, "h": 2}, 15.0], [{"g": 30, "h": 0.5}, 15.0]] },
  { id: "volum-sylinder", namn: "Volum av sylinder", kapittel: "v3", trinnFra: 8, tekst: "V = πr²h", uttrykk: "π*r^2*h", testar: [[{"r": 1, "h": 1}, 3.14159265359], [{"r": 2, "h": 5}, 62.831853071796], [{"r": 3, "h": 2.5}, 70.68583470577]] },
  { id: "volum-kjegle", namn: "Volum av kjegle", kapittel: "v3", trinnFra: 10, tekst: "V = πr²h / 3", uttrykk: "π*r^2*h/3", testar: [[{"r": 1, "h": 3}, 3.14159265359], [{"r": 2, "h": 6}, 25.132741228718], [{"r": 3, "h": 4}, 37.699111843078]] },
  { id: "volum-pyramide", namn: "Volum av pyramide", kapittel: "v3", trinnFra: 10, tekst: "V = G · h / 3", uttrykk: "g*h/3", testar: [[{"g": 9, "h": 4}, 12.0], [{"g": 16, "h": 6}, 32.0], [{"g": 25, "h": 3}, 25.0]] },
  { id: "volum-kule", namn: "Volum av kule", kapittel: "v3", trinnFra: 10, tekst: "V = 4πr³ / 3", uttrykk: "4*π*r^3/3", testar: [[{"r": 1}, 4.188790204786], [{"r": 2}, 33.510321638291], [{"r": 3}, 113.097335529233]] },
  { id: "prosent-av", namn: "Prosent av eit tal", kapittel: "h3", trinnFra: 7, tekst: "p % av n = p / 100 · n", uttrykk: "p/100*n", testar: [[{"p": 25, "n": 80}, 20.0], [{"p": 12, "n": 250}, 30.0], [{"p": 7.5, "n": 40}, 3.0]] },
  { id: "prosentvis-endring", namn: "Prosentvis endring", kapittel: "h3", trinnFra: 8, tekst: "(ny − gammal) / gammal · 100 %", uttrykk: "(b-a)/a*100", testar: [[{"a": 200, "b": 250}, 25.0], [{"a": 80, "b": 60}, -25.0], [{"a": 50, "b": 51}, 2.0]] },
  { id: "vekstfaktor", namn: "Vekstfaktor", kapittel: "h3", trinnFra: 9, tekst: "v = 1 + p / 100", uttrykk: "1+p/100", testar: [[{"p": 12}, 1.12], [{"p": -20}, 0.8], [{"p": 2.5}, 1.025]] },
  { id: "renters-rente", namn: "Renters rente", kapittel: "v6", trinnFra: 9, tekst: "K · (1 + p/100)ⁿ", uttrykk: "k*(1+p/100)^n", testar: [[{"k": 1000, "p": 5, "n": 2}, 1102.5], [{"k": 5000, "p": 3, "n": 10}, 6719.581896720611], [{"k": 200, "p": 10, "n": 3}, 266.2]] },
  { id: "stigingstal", namn: "Stigingstal mellom to punkt", kapittel: "h7", trinnFra: 8, tekst: "a = (y₂ − y₁) / (x₂ − x₁)", uttrykk: "(d-b)/(c-a)", testar: [[{"a": 1, "b": 2, "c": 3, "d": 8}, 3.0], [{"a": -2, "b": 5, "c": 2, "d": -3}, -2.0], [{"a": 0, "b": 0, "c": 4, "d": 2}, 0.5]] },
  { id: "gjennomsnittsfart", namn: "Gjennomsnittsfart", kapittel: "h7", trinnFra: 8, tekst: "v = s / t", uttrykk: "s/t", testar: [[{"s": 120, "t": 2}, 60.0], [{"s": 15, "t": 0.25}, 60.0], [{"s": 42.2, "t": 4}, 10.55]] },
  { id: "gjennomsnitt", namn: "Gjennomsnitt av tre tal", kapittel: "v4", trinnFra: 8, tekst: "(a + b + c) / 3", uttrykk: "(a+b+c)/3", testar: [[{"a": 2, "b": 4, "c": 9}, 5.0], [{"a": 10, "b": 10, "c": 13}, 11.0], [{"a": -1, "b": 0, "c": 4}, 1.0]] },
  { id: "median", namn: "Median av fire sorterte tal a ≤ b ≤ c ≤ d", kapittel: "v4", trinnFra: 8, tekst: "(b + c) / 2", uttrykk: "(b+c)/2", testar: [[{"a": 1, "b": 3, "c": 5, "d": 9}, 4.0], [{"a": 2, "b": 2, "c": 7, "d": 8}, 4.5], [{"a": 0, "b": 4, "c": 4, "d": 4}, 4.0]] },
  { id: "sannsyn", namn: "Sannsyn", kapittel: "v5", trinnFra: 8, tekst: "P = gunstige / moglege", uttrykk: "g/m", testar: [[{"g": 1, "m": 6}, 0.166666666667], [{"g": 3, "m": 12}, 0.25], [{"g": 13, "m": 52}, 0.25]] },
  { id: "potens-gonging", namn: "Potensregel for gonging", kapittel: "h4", trinnFra: 8, tekst: "aᵐ · aⁿ = aᵐ⁺ⁿ", uttrykk: "a^(m+n)", venstre: "a^m*a^n", testar: [[{"a": 2, "m": 3, "n": 4}, 128], [{"a": 3, "m": 2, "n": 2}, 81], [{"a": 10, "m": 1, "n": -2}, 0.1]] },
  { id: "potens-deling", namn: "Potensregel for deling", kapittel: "h4", trinnFra: 8, tekst: "aᵐ : aⁿ = aᵐ⁻ⁿ", uttrykk: "a^(m-n)", venstre: "a^m/a^n", testar: [[{"a": 2, "m": 5, "n": 2}, 8], [{"a": 5, "m": 3, "n": 3}, 1], [{"a": 10, "m": 2, "n": 4}, 0.01]] },
  { id: "kvadratsetning-1", namn: "Første kvadratsetning", kapittel: "h5", trinnFra: 10, tekst: "(a + b)² = a² + 2ab + b²", uttrykk: "a^2+2*a*b+b^2", venstre: "(a+b)^2", testar: [[{"a": 3, "b": 4}, 49], [{"a": -2, "b": 5}, 9], [{"a": 1.5, "b": 0.5}, 4.0]] },
  { id: "kvadratsetning-2", namn: "Andre kvadratsetning", kapittel: "h5", trinnFra: 10, tekst: "(a − b)² = a² − 2ab + b²", uttrykk: "a^2-2*a*b+b^2", venstre: "(a-b)^2", testar: [[{"a": 3, "b": 4}, 1], [{"a": -2, "b": 5}, 49], [{"a": 7, "b": 7}, 0]] },
  { id: "konjugatsetninga", namn: "Konjugatsetninga", kapittel: "h5", trinnFra: 10, tekst: "(a + b)(a − b) = a² − b²", uttrykk: "a^2-b^2", venstre: "(a+b)*(a-b)", testar: [[{"a": 3, "b": 4}, -7], [{"a": 10, "b": 1}, 99], [{"a": 0.5, "b": 2}, -3.75]] }
];

// ===== MODUL: js/content/omappen.js =====
// «Om appen» som strukturerte data. Same data blir brukt av sida og rapportvedlegget. Alle tal blir rekna frå data og konfigurasjon.
const P = tekst => ({ t: "p", tekst }), LI = punkt => ({ t: "liste", punkt }), DT = (tittel, blokker) => ({ t: "details", tittel, blokker }), TAB = (hovud, rader) => ({ t: "tabell", hovud, rader });
export function omAppen(trinn) {
  trinn = __L.gyldigTrinn(trinn) || 10; const er10 = trinn === 10, lp = __L.LAEREPLAN_META, kap = __L.kapittelFor(trinn), typar = __L.oppgavetyparFor(trinn), maal = __L.maalFor(trinn);
  const O = CFG.OPPGAVEMENGD, K = CFG.KOMPETANSE, verif = lp.verifisert === true ? "kontrollert" : lp.verifisert === "delvis" ? "delvis kontrollert" : "ikkje kontrollert";
  const s = [];
  s.push({ id: "om", tittel: "Kva appen er og kan", blokker: [P("Mattesveip er ein app for å øve på matematikk på " + trinn + ". trinn. Han har " + kap.length + " kapittel og " + typar.length + " oppgåvetypar."),
    LI(["Heim: helsing og vegen vidare til øvinga.", "Sveip: éi fleirvalsoppgåve om gongen, valt etter det du treng. Dagar på rad blir viste som «🔥 N» når du har svart på minst " + CFG.STREAK.svarPerDag + " oppgåver kvar dag.", "Øv meir: «Dette bør du øve på no», kapittel (også oppgåver som krev kladdeark) og Mine feil.", "Min kunnskap: status mot kompetansemåla og ein rapport du kan lagre som PDF."])] });
  s.push({ id: "profil", tittel: "Profil og klassetrinn", blokker: [P("Namnet blir berre brukt i helsingar og når du sjølv vel det i rapporten. Klassetrinnet styrer kva oppgåver, kapittel og mål du ser."), P("Du kan byte klassetrinn under Innstillingar når du vil. Kvart trinn har sine eigne svar, dagar på rad, milepælar og Mine feil. Alt du har gjort, blir teke vare på når du byter."), P("Alt blir lagra berre på denne eininga.")] });
  s.push({ id: "laering", tittel: "Slik lærer du best", blokker: [P("Appen bruker aktiv gjenhenting, repetisjon med mellomrom og variasjon. Han har med vilje ikkje poeng. Vanskegrada (A, B eller C) vel du sjølv. Framgangen blir vist som status mot kompetansemåla."), P("Hint og «Vis løysinga» er lov å bruke. Appen registrerer dei, slik at statusen viser kor mykje du løyser på eiga hand.")] });
  s.push({ id: "oppgaver", tittel: "Oppgåvene i appen", blokker: [P("Oppgåvene blir laga av program i appen. Same oppgåve skal aldri kome to gonger. For nokre typar med lite oppgåverom («begrensa» typar) kan ei gammal oppgåve kome att etter minst " + CFG.OPPGAVEBANK.lruMinKort + " kort."),
    P("Oppgåverommet blir målt i tal unike oppgåver per type (variasjonsklasse): V1 er minst " + CFG.OPPGAVEBANK.nivaA + ", V2 minst " + CFG.OPPGAVEBANK.nivaB + ", resten er V3. Variasjonsklassen er ikkje det same som vanskegrad A, B og C."), P("Nokre oppgåvetypar krev kladdeark og er ikkje med i Sveip. Du finn dei i Øv meir, i gruppa «Oppgåver som krev kladd». Bruk papir og blyant til mellomrekning og skriv svaret i appen. Appen har ingen digital kladd."), P("Mine feil viser typane du har bomma på eller har sett løysinga på. «Prøv same oppgåve att» er det einaste unntaket frå regelen om at same oppgåve ikkje kjem att.")] });
  s.push({ id: "mattesveip", tittel: "Sveip og oppgåveval", blokker: [P("Sveip viser berre fleirval med " + O.alternativ.standard + " alternativ som standard. Oppgåvene blir valde etter ei fast fordeling: " + Math.round(100 * CFG.ADAPTIV.fordeling.meistring) + " % meistring og repetisjon, " + Math.round(100 * CFG.ADAPTIV.fordeling.utfordring) + " % passande utfordring, " + Math.round(100 * CFG.ADAPTIV.fordeling.kunnskapshol) + " % kunnskapshol og " + Math.round(100 * CFG.ADAPTIV.fordeling.nye) + " % nye typar."), P("Sveip opp for neste oppgåve og ned for førre. Kortet følgjer fingeren. Eit langt eller raskt sveip byter kort, eit kort drag glir tilbake. Trykk på eit svaralternativ byter aldri kort. På PC kan du dra med musa eller bruke hjulet eller styreplata (eitt kort per rørsle). Du kan òg bruke pilknappane under kortet, piltastane eller PageUp og PageDown. Hint og løysing opnar seg nedst i kortet og blir lukka med «Lukk» eller Escape.")] });
  /* v9.2 (B1): same oppbygging for alle trinn. 7. trinn nemner ikkje 10. trinn. 8. og 9. trinn nemner repetisjon frå tidlegare trinn og at ordlyden ikkje er kontrollert ordrett mot udir.no. */
  const REP_TEKST = { 7: "Appen bruker måla etter 7. trinn.", 8: "Appen bruker måla etter 8. trinn og viser måla etter 7. trinn som repetisjon.", 9: "Appen bruker måla etter 9. trinn og viser måla etter 7. og 8. trinn som repetisjon." };
  const ORDLYD = (trinn === 8 || trinn === 9) ? " Måla etter " + trinn + ". trinn er omsette til nynorsk frå den offisielle bokmålsomsetjinga. Ordlyden er ikkje kontrollert ordrett mot udir.no." : "";
  s.push({ id: "laereplan", tittel: "Læreplanen", blokker: [P(lp.kjeldetekst + " Læreplanen gjeld frå " + lp.gjeldFra + ". Mållista for " + trinn + ". trinn er " + verif + " mot kjelda " + __L.kontrollDato(trinn) + ". " /* v9.0 (4a): kjeldetekst frå A4 */ + (er10 ? lp.trinnstruktur : REP_TEKST[trinn]) + ORDLYD),
    LI(maal.map(m => m.tekst)), P("Koplinga mellom oppgåvetypar og kompetansemål er appens eigen tolking og ikkje offisiell. Kjelde: Utdanningsdirektoratet, " + lp.kjelde + ".")] });
  s.push({ id: "matematikk", tittel: "Matematikken per kapittel", blokker: kap.map(c => { const k = __L.KAP[c.id], mis = TIPSBANK.filter(t => t.kapittel === c.id && t.feilkategori && trinn >= t.trinnFra).slice(0, 3).map(t => t.tekst), dm = __L.koplingTrinn(trinn).filter(m => m.oppgavetypar.some(t => c.typar.indexOf(t.id) >= 0)).map(m => m.tema);
    return DT(c.n, [P("Omgrep og metodar:"), LI(__L.kapittelTips(trinn, c.id)), mis.length ? P("Vanlege misoppfatningar:") : null, mis.length ? LI(mis) : null, P(dm.length ? "Dekte kompetansemål: " + dm.join(", ") + "." : (__L.stotteTekst(trinn, c.id) || ""))].filter(Boolean)); }) });
  s.push({ id: "formlar", tittel: "Formlar og reglar", blokker: [TAB(["Formel", "Uttrykk"], FORMLAR.filter(f => f.trinnFra <= trinn).map(f => [f.namn, f.tekst]))] });
  s.push({ id: "regelbok", tittel: "Regelboka: slik er tala rekna ut", blokker: regelbok().map(r => DT(r.tittel, [P(r.kva), P("Formel: " + r.formel), TAB(["Parameter", "Verdi"], r.parameterverdiar.map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : String(v)])), P("Kvifor: " + r.kvifor), P("Avgrensing: " + r.avgrensing + " Ikkje kalibrert mot elevdata."), P("Døme: " + r.dome.inn + " → " + r.dome.ut), P("Kjelde: " + r.kjelde)])) });
  s.push({ id: "personvern", tittel: "Personvern og data", blokker: [P("Appen har ingen konto, ingen sporing og ingen tredjepartstenester. Namn, klassetrinn og svar blir berre lagra på eininga. Du kan fjerne namnet eller alt under Innstillingar."), P("Ei eksportert fil, ein PDF eller ei utskrift er di eiga å dele.")] });
  s.push({ id: "vilkaar", tittel: VILKAAR_TITTEL, blokker: VILKAAR.map(v => DT(v.h, [].concat((v.p || []).map(x => P(fyllInn(x, JURIDISK, lp))), v.liste ? [LI(v.liste.map(x => fyllInn(x, JURIDISK, lp)))] : [], (v.etter || []).map(x => P(fyllInn(x, JURIDISK, lp)))))) });
  s.push({ id: "offline", tittel: "Bruk utan nett og installasjon", blokker: [P("Etter første besøk fungerer appen utan nett. I Chrome og Samsung Internet kan du leggje appen til på startskjermen."), P("Tilgjengelegheit: appen støttar lys og mørk modus, redusert rørsle, større tekst og skjermlesar. PDF-en frå rapporten er ikkje merka for skjermlesar.")] });
  s.push({ id: "versjon", tittel: "Kjende avgrensingar, versjon og kjelder", blokker: [LI(["Alle tal er startverdiar og ikkje kalibrerte mot elevdata.", "Oppgåver og fasitar kan innehalde feil. Kontroller viktige svar.", "Koplinga til læreplanen er appens eigen tolking.", "Statusane er interne indikatorar, ikkje vurderingar."].concat(er10 ? [] : trinn === 7 ? ["Oppgåvene på 7. trinn har eigne variantar med enklare tal."] : trinn === 8 ? ["Oppgåvene på 8. trinn bruker for typar frå 7. trinn variantane med enklare tal, med litt større talområde.", "Ordlyden i måla etter 8. trinn er ikkje kontrollert ordrett mot udir.no."] : ["Ordlyden i måla etter 9. trinn er ikkje kontrollert ordrett mot udir.no."])), P("Versjon " + JURIDISK.versjon + ". Læreplan " + lp.kode + " (" + verif + " " + lp.hentaDato + "). Kjelde for kompetansemåla: " + lp.kjelde + ".")] });
  return s;
}
/** Rein tekst (for test og rapport). */
export function omAppenTekst(trinn) { const ut = []; const b = x => { if (!x) return; if (x.t === "p") ut.push(x.tekst); else if (x.t === "liste") x.punkt.forEach(p => ut.push("• " + p)); else if (x.t === "details") { ut.push(x.tittel); x.blokker.forEach(b); } else if (x.t === "tabell") { ut.push(x.hovud.join(" | ")); x.rader.forEach(r => ut.push(r.join(" | "))); } }; omAppen(trinn).forEach(s => { ut.push(s.tittel); s.blokker.forEach(b); }); return ut.join("\n"); }
