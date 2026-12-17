// SPDX-License-Identifier: MIT
import { TRINN, KOMPETANSE } from "./config.js";
// Innhald: js/content/oppgavemeta.js, js/content/kapittel.js, js/content/laereplan.js, js/content/trinn.js
// ===== MODUL: js/content/oppgavemeta.js =====
const __oppgavemeta = (() => {
/* Metadata for alle oppgåvetypar: [namn, kapittel, nivå 1–3, kalkulator 1/0, "s" = samansett (valfritt)].
 * Dette er den einaste kjelda for kva oppgåvetypar som finst. ID-ane må aldri endrast,
 * fordi lagra framgang viser til dei. tests.html kontrollerer at kvar ID har ein generator. */
const META = {
  "1.1": ["Negative tal: pluss","h1",1,0],
  "1.2": ["Negative tal: minus","h1",1,0],
  "1.3": ["Minus eit negativt tal","h1",2,0],
  "1.4": ["Samanlikne negative tal","h1",1,0],
  "1.5": ["Gonging før minus","h1",2,0],
  "1.6": ["Parentes først","h1",2,0],
  "1.7": ["Temperatur og negative tal","h1",2,0],
  "2.1": ["Samanlikne desimaltal","h1",1,0],
  "2.2": ["Leggje saman desimaltal","h1",1,0],
  "2.3": ["Trekkje frå desimaltal","h1",1,0],
  "2.4": ["Gonge desimaltal","h1",2,0],
  "2.5": ["Dele med desimaltal","h1",2,0],
  "2.6": ["Avrunding","h1",2,0],
  "2.7": ["Pris for fleire varer","h1",2,0],
  "p.tal.hovud": ["Hovudrekning","h1",1,0],
  "p.tal.neg": ["Negative tal","h1",1,0],
  "p.tal.rekkje": ["Reknerekkjefølgje","h1",2,0],
  "p.tal.avrund": ["Avrunding og overslag","h1",1,0],
  "p.tal.prim": ["Primtalsfaktorisering","h1",2,0],
  "p.tal.sff": ["Felles faktor og felles multiplum","h1",2,0],
  "3.1": ["Forkorte brøk","h2",1,0],
  "3.2": ["Utvide brøk","h2",1,0],
  "3.3": ["Samanlikne brøkar","h2",2,0],
  "3.4": ["Desimaltal til brøk","h2",2,0],
  "3.5": ["Brøk til desimaltal","h2",1,0],
  "3.6": ["Brøkdel av eit tal","h2",2,0],
  "3.8": ["Brøk og einingar","h2",2,0],
  "4.1": ["Brøk med like nemnarar","h2",1,0],
  "4.2": ["Felles nemnar","h2",2,0],
  "4.3": ["Trekkje frå brøk","h2",2,0],
  "4.4": ["Gonge brøkar","h2",2,0],
  "4.5": ["Dele brøkar","h2",2,0],
  "4.7": ["Brøk i praksis","h2",3,0],
  "4.8": ["Finn feilen i brøkrekning","h2",3,0],
  "p.brok.pm": ["Pluss og minus med brøk","h2",2,0],
  "p.brok.gd": ["Gonging og deling med brøk","h2",2,0],
  "p.brok.blanda": ["Blanda tal","h2",2,0],
  "p.brok.del": ["Brøkdel av ein mengd","h2",2,0],
  "p.brok.konv": ["Brøk, desimaltal og prosent","h2",1,0],
  "5.1": ["Prosent til desimaltal","h3",1,0],
  "5.2": ["Desimaltal til prosent","h3",1,0],
  "5.3": ["Prosent av eit tal","h3",1,0],
  "5.4": ["Rabatt","h3",2,0],
  "5.5": ["Del som prosent","h3",2,0],
  "5.6": ["Prosentpoeng","h3",2,0],
  "5.7": ["Prosentvis auke","h3",2,0],
  "12.1": ["Vekstfaktor ved auke","h3",1,0],
  "12.2": ["Vekstfaktor ved nedgang","h3",1,0],
  "12.3": ["Ny verdi etter auke","h3",2,0],
  "12.4": ["Ny verdi etter nedgang","h3",2,0],
  "12.5": ["Auke over to år","h3",3,0],
  "12.6": ["Prosentvis nedgang","h3",2,0],
  "12.8": ["Opp og ned i prosent","h3",3,0],
  "p.pros.del": ["Prosentdel og prosent av","h3",2,0],
  "p.pros.endring": ["Prosentvis endring","h3",2,0],
  "p.oko.mva": ["Meirverdiavgift (mva)","h3",1,0],
  "n.d2.prisvekst": ["Samansett: prisutvikling over fleire år","h3",3,1],
  "p.pot.verdi": ["Verdien av potensar","h4",1,0],
  "p.pot.reglar": ["Potensreglar","h4",2,0],
  "p.pot.std": ["Standardform","h4",2,0],
  "p.pot.stdrekn": ["Rekning med standardform","h4",3,0],
  "p.pot.rot": ["Kvadratrøter","h4",1,0],
  "7.1": ["Setje inn verdi","h5",1,0],
  "7.2": ["Samle x-ledd","h5",1,0],
  "7.3": ["Samle like ledd","h5",2,0],
  "7.4": ["Opne parentes","h5",2,0],
  "7.5": ["Parentes med minus","h5",2,0],
  "7.6": ["Forenkle uttrykk","h5",2,0],
  "7.7": ["Lage uttrykk frå tekst","h5",2,0],
  "7.8": ["Finn feilen med parentes","h5",2,0],
  "13.1": ["Første kvadratsetning","h5",2,0],
  "13.2": ["Andre kvadratsetning","h5",2,0],
  "13.3": ["Konjugatsetninga","h5",2,0],
  "13.4": ["Forkorte rasjonale uttrykk","h5",3,0],
  "13.5": ["Forenkle med x²","h5",3,0],
  "13.6": ["Kvadratsetning og forenkling","h5",3,0],
  "13.8": ["Forkorte med bokstavar","h5",3,0],
  "p.alg.forenkle": ["Forenkle uttrykk","h5",2,0],
  "p.alg.parentes": ["Parentesar og like ledd","h5",2,0],
  "p.alg.polyprod": ["Gonge saman parentesar","h5",3,0],
  "p.alg.kvadset": ["Kvadratsetningane","h5",2,0],
  "p.alg.fakt": ["Faktorisering","h5",3,0],
  "p.alg.innset": ["Setje inn tal i uttrykk","h5",2,0],
  "p.alg.formel": ["Snu formlar","h5",3,0],
  "p.alg.monster": ["Talmønster og generelle uttrykk","h5",2,0],
  "8.1": ["Likning: trekk frå","h6",1,0],
  "8.2": ["Likning: del på begge sider","h6",1,0],
  "8.3": ["Likning i to steg","h6",2,0],
  "8.4": ["x på begge sider","h6",2,0],
  "8.5": ["Likning med brøk","h6",2,0],
  "8.6": ["Enkel ulikskap","h6",2,0],
  "8.7": ["Likning frå tekst","h6",2,0],
  "8.8": ["Kontrollere ei løysing","h6",2,0],
  "15.2": ["Likningssett: varer","h6",3,0],
  "15.3": ["Likningssett: billettar","h6",3,0],
  "p.likn.lin": ["Lineære likningar","h6",2,0],
  "p.likn.brok": ["Likningar med brøk","h6",3,0],
  "p.likn.ulik": ["Ulikskapar","h6",2,0],
  "p.likn.kvadr": ["Likningar med x²","h6",3,0],
  "p.likn.sett": ["Likningssett","h6",3,0],
  "p.likn.tekst": ["Likningar frå tekst","h6",2,0],
  "p.likn.setttekst": ["Likningssett i praksis","h6",3,0],
  "9.1": ["Funksjonsverdi","h7",1,0],
  "9.2": ["Startverdi","h7",1,0],
  "9.3": ["Stigingstal frå uttrykk","h7",1,0],
  "9.4": ["Verditabell","h7",2,0],
  "9.5": ["Lage funksjonsuttrykk","h7",2,0],
  "9.6": ["Bruke ein funksjon","h7",2,0],
  "9.7": ["Stigingstal frå to punkt","h7",2,0],
  "p.funk.stig": ["Stigingstal frå to punkt","h7",2,0],
  "p.funk.likning": ["Funksjonsuttrykk frå to punkt","h7",3,0],
  "p.funk.tolke": ["Tolke lineære modellar","h7",2,0],
  "p.funk.gjfart": ["Gjennomsnittsfart og endring per eining","h7",2,0],
  "p.funk.skjering": ["Skjeringspunkt mellom to linjer","h7",3,0],
  "n.funk.grafles": ["Lese av ein lineær graf","h7",1,0],
  "n.funk.grafuttrykk": ["Funksjonsuttrykk frå graf","h7",2,0],
  "n.d2.abonnement": ["Samansett: samanlikne abonnement","h7",3,1],
  "6.1": ["Dele i forhold","h8",2,0],
  "6.2": ["Gjennomsnittsfart","h8",2,0],
  "6.3": ["Minutt til timar","h8",1,0],
  "6.4": ["Kilometer til meter","h8",1,0],
  "6.5": ["Fart når tida er i minutt","h8",2,0],
  "6.6": ["Oppskrift og forhold","h8",2,0],
  "6.7": ["Strekning frå fart og tid","h8",2,0],
  "p.forh.del": ["Dele i forhold","h8",2,0],
  "p.forh.fart": ["Fart, tid og strekning","h8",1,0],
  "p.forh.tempo": ["Tempo og fart","h8",2,0],
  "p.forh.tettleik": ["Tettleik og samansette einingar","h8",2,0],
  "p.forh.blanding": ["Blandingsforhold","h8",2,0],
  "p.tal.tid": ["Tid og klokkeslett","h8",1,0],
  "10.1": ["Areal av rektangel","v1",1,0],
  "10.2": ["Omkrins av rektangel","v1",1,0],
  "10.3": ["Areal av trekant","v1",1,0],
  "10.4": ["Volum av prisme","v1",1,0],
  "10.5": ["Pytagoras: hypotenus","v1",2,0],
  "10.6": ["Pytagoras: katet","v1",2,0],
  "10.7": ["Målestokk","v1",2,0],
  "p.geo.vinkel": ["Vinklar","v1",1,0],
  "p.geo.areal": ["Areal av plane figurar","v1",2,1],
  "p.geo.omkrins": ["Omkrins og sirkel","v1",2,1],
  "p.geo.pyt": ["Pytagoras","v1",2,1],
  "p.geo.koord": ["Koordinatar og avstand","v1",2,0],
  "n.geo.pytfig": ["Pytagoras med figur","v1",2,0],
  "n.geo.lform": ["Areal og omkrins av samansette figurar","v1",2,0],
  "n.geo.vinkelfig": ["Vinklar i figur","v1",1,0],
  "14.1": ["Skalering av areal","v2",2,0],
  "14.2": ["Skalering av volum","v2",2,0],
  "p.geo.formlik": ["Formlikskap og målestokk","v2",2,0],
  "p.geo.transform": ["Speiling, rotasjon og forskyving","v2",2,0],
  "n.d2.modell": ["Samansett: målestokk og areal","v2",3,1],
  "14.3": ["Overflate av kube","v3",1,0],
  "14.5": ["Kube med side a + b","v3",2,0],
  "14.7": ["Areal mellom to sirklar","v3",3,0],
  "14.8": ["Areal uttrykt med R","v3",3,0],
  "p.geo.volum": ["Volum","v3",3,1],
  "p.geo.overflate": ["Overflate","v3",3,1],
  "p.geo.eining": ["Einingar for lengd, areal og volum","v3",1,0],
  "n.geo.sylfig": ["Volum av sylinder med figur","v3",2,1],
  "n.d2.tank": ["Samansett: fylle ein tank","v3",3,1],
  "11.1": ["Gjennomsnitt","v4",1,0],
  "11.2": ["Median","v4",1,0],
  "11.3": ["Typetal","v4",1,0],
  "11.4": ["Variasjonsbreidd","v4",1,0],
  "p.stat.sentral": ["Sentralmål og variasjonsbreidd","v4",1,0],
  "p.stat.frekvens": ["Frekvenstabellar","v4",2,0],
  "p.stat.manglande": ["Gjennomsnitt baklengs","v4",2,0],
  "p.stat.kvartil": ["Kvartilbreidd","v4",3,0],
  "p.stat.sektor": ["Sektordiagram og relativ frekvens","v4",2,0],
  "n.stat.soyle": ["Lese søylediagram","v4",1,0],
  "n.stat.sektorfig": ["Lese sektordiagram","v4",2,0],
  "n.d2.snitt": ["Samansett: gjennomsnitt og ny prøve","v4",3,0],
  "11.5": ["Sannsyn med éin terning","v5",1,0],
  "11.6": ["Forventa tal med terning","v5",2,0],
  "11.7": ["Trekkje éi kule","v5",2,0],
  "15.4": ["Sannsyn for svart kule","v5",1,0],
  "15.5": ["To uavhengige trekk","v5",2,0],
  "15.6": ["To kuler utan tilbakelegging","v5",3,0],
  "15.8": ["Sannsyn for ingen av ein farge","v5",3,0],
  "p.sanns.enkel": ["Enkle sannsyn","v5",1,0],
  "p.sanns.terningar": ["To terningar","v5",2,0],
  "p.sanns.trekk": ["Samansette sannsyn","v5",3,0],
  "p.sanns.komb": ["Kombinatorikk","v5",2,0],
  "p.sanns.forventa": ["Forventa tal og relativ frekvens","v5",2,0],
  "16.1": ["Pris med tilbod","v6",2,0],
  "16.5": ["Kva tilbod er billegast?","v6",2,0],
  "p.oko.rente": ["Rente og sparing","v6",3,1],
  "p.oko.lan": ["Lån","v6",3,0],
  "p.oko.lonn": ["Lønn og skatt","v6",1,0],
  "p.oko.valuta": ["Valuta","v6",2,1],
  "p.oko.einingspris": ["Pris per eining","v6",2,0],
  "p.oko.budsjett": ["Budsjett","v6",2,0],
  "n.d2.lan": ["Samansett: serielån","v6",3,1],
  "p.funk.kvadr": ["Andregradsfunksjonar","v7",3,0],
  "p.funk.eksp": ["Eksponentiell vekst","v7",2,0],
  "p.funk.vekstkalk": ["Vekstfaktor over fleire år","v7",3,1],
  "p.funk.type": ["Kjenne att funksjonstypar","v7",2,0],
  "p.funk.prop": ["Proporsjonale storleikar","v7",2,0],
  "n.funk.parabel": ["Lese av ein andregradsgraf","v7",2,0],
  "p.prog.var": ["Variablar i Python","v8",1,0],
  "p.prog.lokke": ["Løkker i Python","v8",2,0],
  "p.prog.while": ["While-løkker","v8",3,0],
  "p.prog.if": ["Vilkår (if/else)","v8",2,0],
  "p.prog.funk": ["Funksjonar i Python","v8",2,0],
  "p.prog.liste": ["Lister og statistikk i Python","v8",3,0],
  // PROMPT 2 (v7.0): nye typar. Femte felt "s" = samansett oppgåve (ikkje i Mattesveip).
  "n.pot.negeksp": ["Negative eksponentar","h4",2,0],
  "n.pot.rotrekn": ["Rekning med kvadratrøter","h4",2,0],
  "n.pot.stdsamanlikn": ["Samanlikne tal på standardform","h4",2,0],
  "n.pot.stdtekst": ["Standardform i praksis","h4",2,1],
  "n.pot.kubikkrot": ["Kubikkrøter","h4",2,0],
  "n.pot.potensbrok": ["Potens av brøk","h4",2,0],
  "n.pot.prefiks": ["Prefiks og standardform","h4",2,0],
  "n.geo.formlikfig": ["Formlike trekantar med figur","v2",2,0],
  "n.geo.skalafaktor": ["Skalafaktor, areal og formlikskap","v2",2,0],
  "n.geo.kartareal": ["Areal og målestokk på kart","v2",3,1],
  "n.geo.modellvolum": ["Volum og målestokk","v2",3,1],
  "n.geo.likeformtrekant": ["Vinklar i formlike trekantar","v2",1,0],
  "n.geo.skyggefig": ["Høgd frå skugge med figur","v2",2,1],
  "n.geo.forstorring": ["Forstørre og forminske bilete","v2",1,0],
  "n.funk.samanlikn": ["Samanlikne funksjonar","v7",2,0],
  "n.funk.eigenskap": ["Eigenskapar ved andregradsfunksjonar","v7",2,0],
  "n.funk.tabelltype": ["Fullføre ein verditabell","v7",2,0],
  "n.funk.eksptabell": ["Vekstfaktor og startverdi frå tabell","v7",2,0],
  "n.funk.modellval": ["Velje modell","v7",2,0],
  "n.funk.modellgyldig": ["Når gjeld ein modell?","v7",2,0],
  "n.prog.feil": ["Finn feilen i programmet","v8",2,0],
  "n.prog.simuler": ["Følgje verdiar gjennom ei løkke","v8",2,0],
  "n.prog.algoritme": ["Algoritmar: største felles faktor","v8",3,0],
  "n.prog.vekst": ["Vekst i ei løkke","v8",2,0],
  "n.prog.rekkje": ["While-løkke med vilkår","v8",2,0],
  "n.prog.nestla": ["Løkker inni løkker","v8",3,0],
  "n.alg.arealpoly": ["Areal som polynom","h5",2,0],
  "n.alg.polyfeil": ["Finn feilen i kvadratsetningane","h5",2,0],
  "n.alg.kvadtal": ["Hovudrekning med kvadratsetningar","h5",2,0],
  "n.likn.settlag": ["Lage og løyse likningssett","h6",3,0],
  "n.funk.endringtabell": ["Gjennomsnittsfart frå tabell","h7",2,0],
  "n.oko.annuitet": ["Annuitetslån: renter og samla kostnad","v6",3,1],
  "n.stat.trend": ["Framskrive ein jamn trend","v4",2,0],
  "n.stat.modelldata": ["Gjennomsnittleg endring i eit datasett","v4",2,0],
  "n.s.polyareal": ["Samansett: areal og polynom","h5",3,0,"s"],
  "n.s.funksamanlikn": ["Samansett: to tilbod som funksjonar","v7",3,0,"s"],
  "n.s.likningssett": ["Samansett: likningssett i praksis","h6",3,0,"s"],
  "n.s.gjfart": ["Samansett: gjennomsnittsfart","h7",3,0,"s"],
  "n.s.vekst": ["Samansett: prisvekst over fleire år","h3",3,1,"s"],
  "n.s.laan": ["Samansett: serielån","v6",3,1,"s"],
  "n.s.handel": ["Samansett: mva og rabatt","v6",3,1,"s"],
  "n.s.modell": ["Samansett: lineær modell","v7",3,0,"s"],
  "n.s.datasett": ["Samansett: sentralmål","v4",2,0,"s"],
  "n.s.program": ["Samansett: les og endre eit program","v8",3,0,"s"],
  "n.s.prosent": ["Samansett: prosent i ein klasse","h3",2,0,"s"],
  "n.s.geometri": ["Samansett: hage med diagonal","v1",2,0,"s"],
  "n.s.sannsyn": ["Samansett: trekk frå ein pose","v5",2,0,"s"],
  "n.s.statistikk": ["Samansett: frekvenstabell","v4",3,0,"s"],
  "n.s.volum": ["Samansett: fylle eit akvarium","v3",2,1,"s"],
  "n.s.brok": ["Samansett: brøk og pizza","h2",2,0,"s"],
  "n.s.likning": ["Samansett: likning frå ein situasjon","h6",2,0,"s"],
  "n.s.pyt": ["Samansett: stige mot ein vegg","v1",3,1,"s"],
  "n.s.formlik": ["Samansett: kart og tid","v2",2,1,"s"],
  "n.s.potens": ["Samansett: rekning med standardform","h4",3,0,"s"],
  // v9.1 (4b1): nye typar for M07-07, M07-08 og M07-09
  "n.ulik.test": ["Er talet ei løysing?","h6",1,0],
  "n.ulik.tekst": ["Ulikskap frå kvardagen","h6",2,0],
  "n.stat.velsentral": ["Velje sentralmål","v4",2,0],
  "n.stat.sorter": ["Sortere og telje data","v4",1,0],
  "n.stat.framstilling": ["Velje framstilling","v4",2,0],
  // v9.1 (4b2): nye typar for M07-10 (overslag og vurdering i økonomi) og M07-11 (programmering med data)
  "n.oko.overslag": ["Overslag i butikken","h1",1,0],
  "n.oko.vurder": ["Er løysinga rimeleg?","h1",2,0],
  "n.oko.tilbod7": ["Kva tilbod lønner seg?","h1",2,0],
  "n.prog7.sum": ["Summere ei liste","v8",2,0],
  "n.prog7.tel": ["Telje i ei liste","v8",2,0],
  "n.prog7.storst": ["Største verdi i ein tabell","v8",2,0],
  // v9.1 (4c1): nye typar for 10. trinn (M10-04 brøkfunksjonar, M10-07 kredittkjøp, M10-08 utforskande arbeid med personleg økonomi)
  "n.funk.brokfunk": ["Brøkfunksjonar: verdiar og eigenskapar","v7",2,0],
  "n.funk.omvendt": ["Omvendt proporsjonalitet i praksis","v7",2,0],
  "n.funk.brokgraf": ["Kjenne att ein brøkfunksjon","v7",2,0],
  "n.oko.avbetaling": ["Avbetaling og totalpris","v6",2,0],
  "n.oko.kreditt": ["Kredittkort og rente","v6",2,0],
  "n.oko.konsekvens": ["Konsekvensar av kredittkjøp","v6",2,0],
  "n.oko.prosjektplan": ["Planleggje ei økonomiundersøking","v6",2,0],
  "n.oko.samanlikn": ["Samanlikne alternativ i personleg økonomi","v6",2,0],
  "n.oko.konklusjon": ["Vurdere ein konklusjon","v6",2,0]
};

return {META};
})();
// ===== MODUL: js/content/kapittel.js =====
const __kapittel = (() => {
/* Kapittel. Kva oppgåvetypar som høyrer til kvart kapittel, står i oppgavemeta.js.
 * v8.0 (A1): PROF, TESTS og KARAKTERGRENSER er fjerna. */
const { META } = __oppgavemeta;

const KAPITTEL = [
  { id: "h1", n: "Tal og reknereglar", i: "🔢", fig: [1, 2], tips: ["Minus kan bety både eit negativt tal og «trekk frå». To minus etter kvarandre blir pluss: 6 − (−3) = 9.", "Rekkjefølgje: parentes, potens, gonging og deling, og til slutt pluss og minus.", "Gjer alltid eit overslag. Då oppdagar du fort om kommaet står feil."] },
  { id: "h2", n: "Brøk", i: "🍕", fig: [4], tips: ["Pluss og minus: gjer nemnarane like først. Teljarane kan berre leggjast saman når delane er like store.", "Gonging: teljar · teljar og nemnar · nemnar. Deling: gong med den omvende brøken.", "Forkort til slutt ved å dele teljar og nemnar på same tal."] },
  { id: "h3", n: "Prosent og vekstfaktor", i: "💯", fig: [5, 12], tips: ["Prosent betyr hundredelar: 15 % = 0,15.", "Vekstfaktor: auke med p % gir 1 + p/100, nedgang gir 1 − p/100. Ny verdi = gammal verdi · vekstfaktor.", "Prosentvis endring blir alltid rekna av startverdien. Prosentpoeng er berre differansen mellom to prosenttal."] },
  { id: "h4", n: "Potensar, røter og standardform", i: "⚡", fig: [], tips: ["aᵐ · aⁿ = aᵐ⁺ⁿ, aᵐ : aⁿ = aᵐ⁻ⁿ og (aᵐ)ⁿ = aᵐ·ⁿ. Alle tal (ikkje 0) opphøgd i 0 er 1.", "Standardform: a · 10ⁿ der 1 ≤ a < 10. Store tal gir positiv n, små tal gir negativ n.", "√49 = 7 fordi 7 · 7 = 49."] },
  { id: "h5", n: "Algebra og kvadratsetningar", i: "🔤", tema: "alg", fig: [7], tips: ["Berre like ledd kan samlast: 3x + 5x = 8x, men 3x + 5 kan ikkje slåast saman.", "Talet framfor ein parentes skal gongast med kvart ledd inni. Minus framfor parentesen snur alle forteikna.", "(a + b)² = a² + 2ab + b², (a − b)² = a² − 2ab + b² og (a + b)(a − b) = a² − b²."] },
  { id: "h6", n: "Likningar og likningssett", i: "⚖️", fig: [8], tips: ["Gjer det same på begge sider av likskapsteiknet til x står åleine.", "Ved ulikskapar: gongar eller deler du med eit negativt tal, må teiknet snu.", "Kontroller alltid ved å setje svaret inn i den opphavlege likninga."] },
  { id: "h7", n: "Lineære funksjonar", i: "📈", fig: [], tips: ["y = ax + b: a er stigingstalet (endring per eining), b er konstantleddet (verdien når x = 0).", "Stigingstal mellom to punkt: a = (y₂ − y₁) / (x₂ − x₁).", "Gjennomsnittsfart er endring i strekning delt på endring i tid."] },
  { id: "h8", n: "Forhold, fart og einingar", i: "⏱️", fig: [6], tips: ["Forholdet 3 : 2 betyr fem like delar til saman. Finn først kor mykje éin del er.", "s = v · t. Gjer minutt om til timar (del på 60) før du reknar med km/t.", "1 m/s = 3,6 km/t. Tempo (min/km) er noko anna enn fart (km/t)."] },
  { id: "v1", n: "Vinklar, areal og Pytagoras", i: "📐", fig: [10], tips: ["Vinkelsummen i ein trekant er 180°, i ein n-kant (n − 2) · 180°.", "Trekant: A = g · h / 2. Sirkel: A = πr² og O = 2πr.", "Pytagoras gjeld berre i rettvinkla trekantar: a² + b² = c², der c er den lengste sida."] },
  { id: "v2", n: "Formlikskap og skalering", i: "🔍", fig: [], tips: ["I formlike figurar er alle sider gonga med same tal k.", "Blir lengdene gonga med k, blir arealet gonga med k² og volumet med k³.", "Målestokk 1 : 50 000 betyr at 1 cm på kartet er 50 000 cm = 500 m i røynda."] },
  { id: "v3", n: "Volum, overflate og einingar", i: "🧊", fig: [], tips: ["Prisme og sylinder: V = G · h. Pyramide og kjegle: V = G · h / 3. Kule: V = 4πr³/3.", "Overflate er summen av areala til alle sideflatene.", "1 dm³ = 1 L. 1 m² = 10 000 cm² fordi 1 m = 100 cm i begge retningar."] },
  { id: "v4", n: "Statistikk", i: "📊", fig: [11], tips: ["Gjennomsnitt: summen delt på talet på verdiar. Median: midtarste verdi når tala er sorterte.", "Typetal er den vanlegaste verdien. Variasjonsbreidd er største minus minste.", "Relativ frekvens = frekvens / total. I eit sektordiagram blir det · 360°."] },
  { id: "v5", n: "Sannsyn og kombinatorikk", i: "🎲", fig: [15], tips: ["P = gunstige utfall / moglege utfall, når alle utfalla er like sannsynlege.", "Sannsynet for at fleire ting skjer etter kvarandre: gong sannsyna. Utan tilbakelegging endrar teljar og nemnar seg.", "Tal på kombinasjonar: gong tala på val (multiplikasjonsprinsippet)."] },
  { id: "v6", n: "Økonomi", i: "💰", fig: [], tips: ["Renters rente: beløp · (1 + r/100)ⁿ.", "Serielån har like store avdrag. Annuitetslån har like store terminbeløp.", "Samanlikn pris per eining (kr per kg eller kr per stk.) når du vel mellom tilbod."] },
  { id: "v7", n: "Funksjonar og modellering", i: "📉", fig: [], tips: ["Lineær: same tillegg kvart steg. Eksponentiell: same faktor kvart steg.", "Omvendt proporsjonal: x · y er konstant. Andregradsfunksjon: grafen er ein parabel.", "Ein modell gjeld berre så lenge føresetnadene held. Vurder alltid om svaret er rimeleg."] },
  { id: "v8", n: "Programmering", i: "💻", fig: [], tips: ["Les koden linje for linje og skriv opp verdien av variablane etter kvar linje.", "range(a, b) gir a, a + 1, …, b − 1. Løkka stoppar før b.", "x ** 2 betyr x², og i % 2 == 0 betyr at i er eit partal."] }
];
KAPITTEL.forEach(c => { c.g = Object.keys(META).filter(id => META[id][1] === c.id); });
const KAP = {}; KAPITTEL.forEach(c => { KAP[c.id] = c; });
/** Kapittelet ein oppgåvetype høyrer til. */
function kapittelAv(id) { const m = META[id]; return m ? m[1] : null; }
function namnAv(id) { const m = META[id]; return m ? m[0] : id; }
function nivaAv(id) { const m = META[id]; return m ? m[2] : 2; }
function kalkAv(id) { const m = META[id]; return !!(m && m[3]); }

return {KAPITTEL, KAP, kapittelAv, namnAv, nivaAv, kalkAv};
})();
export const META = __oppgavemeta.META;
export const KAPITTEL = __kapittel.KAPITTEL;
export const KAP = __kapittel.KAP;
export const kapittelAv = __kapittel.kapittelAv;
export const namnAv = __kapittel.namnAv;
export const nivaAv = __kapittel.nivaAv;
export const kalkAv = __kapittel.kalkAv;
// ===== MODUL: js/content/laereplan.js =====
// Kompetansemåla er henta frå MAT01-06 (unntaket i F7 b); nokre er omsette til nynorsk (sjå opphav under). Ingen forklaringstekstar er kopierte.
const KJ10 = "https://www.udir.no/lk20/mat01-06/kompetansemaal-og-vurdering/kv14";
const KJ7 = "https://www.udir.no/lk20/mat01-06/kompetansemaal-og-vurdering/kv1026";
export const LAEREPLAN_META = {
  kode: "MAT01-06", gjeldFra: "2026-08-01", fastsett: "2026-06-08", hentaDato: "2026-12-15",
  // v9.0 (økt 4a, 15.12.2026): begge mållistene er kontrollerte mot MAT01-06.pdf (bokmålsomsetjinga frå Udir, 17 sider):
  // 11 mål etter 7. trinn (s. 12) og 11 mål etter 10. trinn (s. 15–16). Lista er komplett for begge trinn.
  // opphav «udir-nn» = offisiell nynorsk tekst, kontrollert ordrett mot udir.no. «oms» = omsett til nynorsk frå den offisielle bokmålsomsetjinga.
  verifisert: true, verifisert10: true, verifisert7: true, hentaDato7: "2026-12-15",
  kontroll7: { dato: "2026-12-15", kjelde: "MAT01-06.pdf s. 12", komplett: true, tal: 11 },
  kontroll10: { dato: "2026-12-15", kjelde: "MAT01-06.pdf s. 15–16", komplett: true, tal: 11 },
  kjeldetekst: "Kompetansemåla er henta frå læreplanen i matematikk (MAT01-06). Nokre mål er omsette til nynorsk frå den offisielle bokmålsomsetjinga.",
  kjelde: "https://www.udir.no/lk20/mat01-06",
  trinnstruktur: "Læreplanen har kompetansemål etter 2., 3., 4., 5., 6., 7., 8., 9. og 10. trinn. Appen bruker berre måla etter 7. og 10. trinn."
};
/** v9.0 (4a): opphav per mål. udir-nn = offisiell nynorsk tekst; oms = omsett frå den offisielle bokmålsomsetjinga (teksten skal ikkje endrast). */
export const OPPHAV = { "udir-nn": "offisiell nynorsk tekst", oms: "omsett til nynorsk frå den offisielle bokmålsomsetjinga" };
export const KOMPETANSEMAAL = [
  ["M07-01", 7, "udir-nn", "bruke tal, tekst, tabellar, teikning og konkret for å representere prosent og kunne omsetje mellom brøk, desimaltal og prosent"],
  ["M07-02", 7, "udir-nn", "bruke formålstjenlege strategiar i hovudrekning og skriftleg rekning med brøk, desimaltal og prosent og forklare strategiar"],
  ["M07-03", 7, "udir-nn", "bruke og utforske negative tal både praktisk og teoretisk"],
  ["M07-04", 7, "udir-nn", "bruke reglar for reknerekkefølgje i problemløysing og til å lage og løyse samansette rekneuttrykk"],
  ["M07-05", 7, "udir-nn", "bruke ulike strategiar for å løyse likningar og vurdere om løysingar er gyldige"],
  ["M07-06", 7, "udir-nn", "formulere og løyse problem som har med likningar å gjere"],
  ["M07-07", 7, "udir-nn", "bruke tal, tekst, teikning og konkret til å løyse ulikskapar og teste og forklare løysingar"],
  ["M07-08", 7, "oms", "rekne sentralmål i eigne og andre sine datasett og velje formålstjenleg sentralmål"],
  ["M07-09", 7, "oms", "logge, sortere, lese av og presentere data i tabellar og diagram og forklare valet av framstilling"],
  ["M07-10", 7, "oms", "estimere, gjere overslag, forklare tenkjemåtar og vurdere kritisk eigne og andre sine modellar og løysingar knytte til praktiske situasjonar i arbeid med økonomi"],
  ["M07-11", 7, "oms", "bruke programmering til å utforske data i tabellar og datasett"],
  ["M10-01", 10, "oms", "bruke reknereglar og generalisere samanhengar algebraisk"],
  ["M10-02", 10, "oms", "utforske kvadratsetningane geometrisk og algebraisk og bruke kvadratsetningane som reknestrategiar"],
  ["M10-03", 10, "oms", "lage, løyse og forklare likningssett knytte til praktiske situasjonar"],
  ["M10-04", 10, "oms", "utforske og samanlikne eigenskapar ved lineære funksjonar, eksponentialfunksjonar, brøkfunksjonar og andregradsfunksjonar ved å bruke digitale verktøy"],
  ["M10-05", 10, "oms", "forklare omgrepet endring per eining og rekne ut stigingstalet til lineære funksjonar"],
  ["M10-06", 10, "oms", "utforske og forklare samanhengen mellom konstant prosentvis endring, vekstfaktor og eksponentialfunksjonar"],
  ["M10-07", 10, "oms", "hente ut og tolke relevant informasjon og reflektere over moglege konsekvensar ved kjøp og sal, renter på sparing, lån og kredittkjøp"],
  ["M10-08", 10, "oms", "planleggje, utføre og presentere eit utforskande arbeid knytt til personleg økonomi"],
  ["M10-09", 10, "oms", "modellere situasjonar, presentere resultata og vurdere kor gyldige modellane er"],
  ["M10-10", 10, "oms", "utforske matematiske eigenskapar og samanhengar ved å bruke programmering"],
  ["M10-11", 10, "oms", "lese og forklare tekstbasert programkode i Python"]
].map(([id, etterTrinn, opphav, tekst]) => ({ id, etterTrinn, opphav, tekst, kjelde: etterTrinn === 10 ? KJ10 : KJ7 }));
/** v9.0 (4a): mapping frå gamle mål-ID-ar etter 10. trinn (før 4a) til nye. Brukt av migreringa av milepælsregisteret (tilstand.js). */
export const MAALMAPPING10 = { "M10-01": ["M10-01", "M10-02"], "M10-02": ["M10-04"], "M10-03": ["M10-03"], "M10-04": ["M10-05"], "M10-05": ["M10-06"],
  "M10-06": ["M10-07"], "M10-07": ["M10-08"], "M10-08": ["M10-09"], "M10-09": ["M10-09"], "M10-10": ["M10-10", "M10-11"] };
export const MAALVERSJON = 2;
export function maalFor(trinn) { return KOMPETANSEMAAL.filter(m => m.etterTrinn === trinn); }

// ===== MODUL: js/content/trinn.js =====
// Kartlegging: alle v6.1-typar er laga for 10. trinn (pensum for ungdomstrinnet). Ingen type er
// førebels opna for 7. trinn, fordi det krev trinnvariantar med enklare tal (PROMPT 2 delmål D).
// PROMPT 5: typar som er kjernestoff etter 7. trinn (kopla til M07-01 … M07-07) får fraTrinn 7. Grunngjevinga viser til målet.
// Typar med trinnvariant (GEN7 i oppgaver-3.js) får enklare tal på 7. trinn. Dei andre bruker same generator med eige frørom per trinn.
// Ein type blir ikkje 7.-trinnsstoff berre fordi tala kan gjerast mindre: alle typane under er kopla direkte eller delvis til eit mål etter 7. trinn.
export const TRINN7 = {
  "1.1": "M07-03", "1.2": "M07-03", "1.3": "M07-03", "1.4": "M07-03", "1.7": "M07-03", "p.tal.neg": "M07-03",
  "1.5": "M07-04", "1.6": "M07-04", "p.tal.rekkje": "M07-04",
  "2.2": "M07-02", "2.3": "M07-02", "2.4": "M07-02", "2.5": "M07-02", "2.6": "M07-02", "2.7": "M07-02", "p.tal.hovud": "M07-02", "p.tal.avrund": "M07-02",
  "3.1": "M07-02", "3.2": "M07-02", "3.6": "M07-02", "4.1": "M07-02", "4.2": "M07-02", "4.3": "M07-02", "p.brok.pm": "M07-02", "p.brok.del": "M07-02", "n.s.brok": "M07-02",
  "3.4": "M07-01", "3.5": "M07-01", "p.brok.konv": "M07-01", "5.1": "M07-01", "5.2": "M07-01", "5.5": "M07-01",
  "5.3": "M07-02", "5.4": "M07-02", "p.pros.del": "M07-02", "n.s.prosent": "M07-02",
  "8.1": "M07-05", "8.2": "M07-05", "8.3": "M07-05", "8.8": "M07-05", "8.6": "M07-07", "8.7": "M07-06", "p.likn.tekst": "M07-06", "n.s.likning": "M07-06",
  // v9.1 (4b1): ulikskapar (M07-07), sentralmål (M07-08) og data i tabellar og diagram (M07-09)
  "n.ulik.test": "M07-07", "n.ulik.tekst": "M07-07",
  "11.1": "M07-08", "11.2": "M07-08", "11.3": "M07-08", "p.stat.sentral": "M07-08", "n.stat.velsentral": "M07-08",
  "n.stat.soyle": "M07-09", "n.stat.sorter": "M07-09", "n.stat.framstilling": "M07-09", "p.stat.sektor": "M07-09",
  // v9.1 (4b2): overslag og vurdering i økonomi (M07-10) og programmering med data (M07-11)
  "n.oko.overslag": "M07-10", "n.oko.vurder": "M07-10", "n.oko.tilbod7": "M07-10",
  "n.prog7.sum": "M07-11", "n.prog7.tel": "M07-11", "n.prog7.storst": "M07-11"
};
export const TRINNKART = Object.keys(__oppgavemeta.META).reduce((o, id) => {
  o[id] = TRINN7[id] ? { fraTrinn: 7, kjerneTrinn: 7, trinnGrunngjeving: "Kjernestoff etter 7. trinn (" + TRINN7[id] + ").", trinnUsikker: false }
    : { fraTrinn: 10, kjerneTrinn: 10, trinnGrunngjeving: "Stoff for 10. trinn. Ikkje kopla til eit mål etter 7. trinn.", trinnUsikker: false };
  return o;
}, {});
export function gyldigTrinn(t) { t = +t; return TRINN.gyldige.indexOf(t) >= 0 ? t : null; }
export function trinnTekst(trinn) { const t = gyldigTrinn(trinn); return t ? t + ". trinn" : ""; }
export function klassingTekst(trinn) { const t = gyldigTrinn(trinn); return t ? t + ".\u2011klassing" : "elev"; }
export function oppgavetyparFor(trinn) { const t = gyldigTrinn(trinn); if (!t) return []; return Object.keys(TRINNKART).filter(id => TRINNKART[id].fraTrinn <= t); }
export function synlegeKapittelFor(trinn) { const ids = oppgavetyparFor(trinn), c = {}; ids.forEach(id => { const k = __oppgavemeta.META[id][1]; c[k] = (c[k] || 0) + 1; }); return Object.keys(c).filter(k => c[k] >= TRINN.minTyparPerKapittel); }
export function trinnOpna(trinn) { const t = gyldigTrinn(trinn); if (!t) return false; if (t === TRINN.standard) return true;
  if (t === 7 && LAEREPLAN_META.verifisert7 !== true) return false; /* PROMPT 5: krev stadfesta målliste for 7. trinn (v9.0 4a: komplett, 11 mål) */ // hardt minimum gjeld berre 7. trinn
  return oppgavetyparFor(t).length >= TRINN.minTypar[t] && synlegeKapittelFor(t).length >= TRINN.fullStotte.minKapittel; }
// ===== MODUL: js/content/kopling.js =====
// Appens eigen tolking av koplinga mellom oppgåvetypar og kompetansemål.
// vekt 1 = direkte, 0,5 = delvis. Typar som ikkje dekkjer eit mål etter 10. trinn, står på støttelista med grunngjeving.
const D = KOMPETANSE.maal.direkte, H = KOMPETANSE.maal.delvis; // vekter for direkte og delvis kopling (regelbok: måloppnåing)
const M = (id, tema, vurderbar, grunngjeving, typar, kommentar) => ({ id, tema, vurderbar, grunngjeving, oppgavetypar: typar.map(([t, v]) => ({ id: t, vekt: v })), kommentar: kommentar || "" });
export const KOPLING = [
  // v9.0 (4a): koplinga etter 10. trinn er bygd om etter dei nye måla (MAALMAPPING10). Typar med innhald som ikkje lenger står i læreplanen
  // (polynommultiplikasjon, gjennomsnittsfart) er behaldne og kopla til næraste mål med vekt 0,5.
  M("M10-01", "Reknereglar og algebraisk generalisering", "ja", "Appen dokumenterer bruk av reknereglar i algebra (parentesar, like ledd, forenkling) og å generalisere talmønster og situasjonar til algebraiske uttrykk.",
    [["7.2", D], ["7.3", D], ["7.4", D], ["7.5", D], ["7.6", D], ["7.7", D], ["7.8", D], ["p.alg.forenkle", D], ["p.alg.parentes", D], ["p.alg.monster", D], ["7.1", H], ["p.alg.innset", H], ["p.alg.formel", H], ["p.pot.reglar", H], ["p.alg.polyprod", H], ["13.4", H], ["13.8", H]],
    "p.alg.polyprod (polynommultiplikasjon) er ikkje eige innhald i MAT01-06 lenger og er kopla hit med vekt 0,5."),
  M("M10-02", "Kvadratsetningane", "delvis", "Appen dokumenterer kvadratsetningane algebraisk, geometrisk (areal) og som reknestrategi i hovudrekning. Eiga utforsking kan berre delvis dokumenterast.",
    [["13.1", D], ["13.2", D], ["13.3", D], ["13.5", D], ["13.6", D], ["p.alg.kvadset", D], ["p.alg.fakt", D], ["n.alg.arealpoly", D], ["n.alg.polyfeil", D], ["n.alg.kvadtal", D], ["n.s.polyareal", D], ["14.5", H]]),
  M("M10-03", "Likningssett", "delvis", "Appen dokumenterer å lage og løyse likningssett frå praktiske situasjonar. Munnleg forklaring kan ikkje dokumenterast.",
    [["15.2", D], ["15.3", D], ["p.likn.sett", D], ["p.likn.setttekst", D], ["p.funk.skjering", D], ["n.likn.settlag", D], ["n.s.likningssett", D]]),
  M("M10-04", "Eigenskapar ved funksjonar", "delvis", "Appen spør om eigenskapar ved lineære, eksponentielle, brøk- og andregradsfunksjonar (type, verdiar, nullpunkt, toppunkt, vekst, omvendt proporsjonalitet) og om å kjenne att funksjonstypar. Bruk av digitale verktøy kan ikkje dokumenterast.",
    [["p.funk.type", D], ["n.funk.parabel", D], ["p.funk.kvadr", D], ["p.funk.eksp", H], ["n.funk.samanlikn", D], ["n.funk.eigenskap", D], ["n.funk.tabelltype", D], ["n.s.funksamanlikn", D], ["n.funk.brokfunk", D], ["n.funk.omvendt", D], ["n.funk.brokgraf", D]],
    "Brøkfunksjonar (omvendt proporsjonalitet) er dekte av dei tre typane n.funk.brokfunk, n.funk.omvendt og n.funk.brokgraf (v9.1, 4c1)."),
  M("M10-05", "Endring per eining og stigingstal", "ja", "Utrekning og tolking av stigingstal og endring per eining kan dokumenterast med oppgåver.",
    [["9.3", D], ["9.7", D], ["p.funk.stig", D], ["p.funk.gjfart", D], ["n.funk.grafles", D], ["n.funk.grafuttrykk", D], ["p.funk.likning", D], ["9.2", H], ["6.2", H], ["6.5", H], ["n.funk.endringtabell", H], ["n.s.gjfart", H]],
    "Gjennomsnittsfart er ikkje eige innhald i MAT01-06 lenger. Typane er kopla hit med vekt 0,5 som døme på endring per eining."),
  M("M10-06", "Prosentvis endring, vekstfaktor og eksponentialfunksjonar", "ja", "Vekstfaktor, gjentatt prosentvis endring og eksponentiell vekst kan dokumenterast med oppgåver.",
    [["12.1", D], ["12.2", D], ["12.3", D], ["12.4", D], ["12.5", D], ["12.6", D], ["12.8", D], ["p.funk.eksp", D], ["p.funk.vekstkalk", D], ["n.d2.prisvekst", D], ["5.7", H], ["p.pros.endring", H], ["n.funk.eksptabell", D], ["n.s.vekst", D]]),
  M("M10-07", "Kjøp, sal, sparing, lån og kredittkjøp", "delvis", "Oppgåvene gir tekstar om prisar, tilbod, rente, sparing, lån, avbetaling og kredittkjøp som eleven skal tolke og løyse. Refleksjon over konsekvensar blir øvd med fleirval, men eiga drøfting og refleksjon kan ikkje dokumenterast fullt ut i appen.",
    [["16.1", D], ["16.5", D], ["p.oko.rente", D], ["p.oko.lan", D], ["p.oko.mva", D], ["p.oko.einingspris", D], ["p.oko.valuta", H], ["p.oko.lonn", H], ["n.d2.lan", D], ["5.4", H], ["n.oko.annuitet", D], ["n.s.laan", D], ["n.s.handel", D], ["n.oko.avbetaling", D], ["n.oko.kreditt", D], ["n.oko.konsekvens", D]],
    "Kredittkjøp er dekt av n.oko.avbetaling, n.oko.kreditt og n.oko.konsekvens (v9.1, 4c1). Konsekvensane blir øvde med fleirval."),
  M("M10-08", "Utforskande arbeid med personleg økonomi", "delvis", "Appen dokumenterer å planleggje (problemstilling og data som trengst), å utføre (rekne og samanlikne alternativ) og å vurdere konklusjonar, i hovudsak med fleirval. Gjennomføring av eit eige prosjekt og presentasjon kan ikkje dokumenterast i appen.",
    [["n.oko.prosjektplan", D], ["n.oko.samanlikn", D], ["n.oko.konklusjon", D], ["p.oko.budsjett", H]], "Planlegging, utrekning og vurdering av konklusjonar er dekte av n.oko.prosjektplan, n.oko.samanlikn og n.oko.konklusjon (v9.1, 4c1). p.oko.budsjett er kopla med vekt 0,5."),
  M("M10-09", "Modellering og gyldigheit", "delvis", "Appen dokumenterer å bruke, velje og vurdere modellar (funksjonar og datasett). Presentasjon kan ikkje dokumenterast.",
    [["9.5", D], ["9.6", D], ["p.funk.tolke", D], ["p.funk.prop", D], ["n.d2.abonnement", D], ["n.funk.modellval", D], ["n.funk.modellgyldig", D], ["n.s.modell", D], ["n.stat.trend", D], ["n.stat.modelldata", D], ["n.s.datasett", H], ["n.d2.tank", H], ["p.stat.frekvens", H], ["n.stat.soyle", H], ["n.stat.sektorfig", H], ["n.d2.snitt", H]]),
  M("M10-10", "Utforske med programmering", "delvis", "Appen dokumenterer å føreseie og endre program som utforskar matematiske eigenskapar (vekst, rekkjer, algoritmar, datasett). Eiga programmering kan ikkje dokumenterast.",
    [["n.prog.vekst", D], ["n.prog.algoritme", D], ["n.prog.rekkje", D], ["p.prog.liste", D], ["n.s.program", D], ["p.prog.while", H], ["p.prog.funk", H]]),
  M("M10-11", "Lese og forklare Python-kode", "ja", "Appen dokumenterer å lese tekstbasert Python-kode, føreseie resultatet og finne feil.",
    [["p.prog.var", D], ["p.prog.lokke", D], ["p.prog.while", D], ["p.prog.if", D], ["p.prog.funk", D], ["p.prog.liste", H], ["n.prog.feil", D], ["n.prog.simuler", D], ["n.prog.nestla", D], ["n.prog.rekkje", H], ["n.s.program", D]]),
  // PROMPT 5: mål etter 7. trinn
  M("M07-01", "Brøk, desimaltal og prosent", "delvis", "Appen dokumenterer å omsetje mellom brøk, desimaltal og prosent. Representasjon med teikning og konkret kan ikkje dokumenterast.",
    [["3.4", D], ["3.5", D], ["p.brok.konv", D], ["5.1", D], ["5.2", D], ["5.5", D], ["p.pros.del", H]]), /* v9.0 (C2): p.pros.del spør òg «kor mange prosent er a av b» (omsetjing) */
  M("M07-02", "Rekning med brøk, desimaltal og prosent", "delvis", "Appen dokumenterer rekning med brøk, desimaltal og prosent. Forklaring av strategiar kan ikkje dokumenterast.",
    [["2.2", D], ["2.3", D], ["2.4", D], ["2.5", D], ["2.7", D], ["p.tal.hovud", H], ["4.1", D], ["4.2", D], ["4.3", D], ["p.brok.pm", D], ["3.6", D], ["p.brok.del", D], ["5.3", D], ["5.4", D], ["p.pros.del", D], ["n.s.brok", D], ["n.s.prosent", D], ["2.6", H], ["p.tal.avrund", H], ["3.1", H], ["3.2", H]]),
  M("M07-03", "Negative tal", "delvis", "Appen dokumenterer rekning og samanlikning med negative tal i praktiske og reine oppgåver. Eiga utforsking kan ikkje dokumenterast.",
    [["1.1", D], ["1.2", D], ["1.3", D], ["1.4", D], ["1.7", D], ["p.tal.neg", D]]),
  M("M07-04", "Reknerekkjefølgje", "delvis", "Appen dokumenterer å løyse samansette rekneuttrykk. Å lage eigne uttrykk blir berre delvis øvd.",
    [["1.5", D], ["1.6", D], ["p.tal.rekkje", D], ["2.7", H]]),
  M("M07-05", "Strategiar for likningar", "ja", "Appen dokumenterer å løyse likningar og å kontrollere om ei løysing er gyldig.",
    [["8.1", D], ["8.2", D], ["8.3", D], ["8.8", D]]),
  M("M07-06", "Problem med likningar", "delvis", "Appen dokumenterer å løyse problem frå tekst med likningar. Å formulere eigne problem kan ikkje dokumenterast.",
    [["8.7", D], ["p.likn.tekst", D], ["n.s.likning", D]]),
  M("M07-07", "Ulikskapar", "delvis", "Appen dokumenterer å løyse enkle ulikskapar, å teste om eit tal er ei løysing og å løyse ulikskapar frå tekst. Val av løysing blir øvd med fleirval. Bruk av teikning og konkret og munnleg forklaring kan ikkje dokumenterast.",
    [["8.6", D], ["n.ulik.test", D], ["n.ulik.tekst", D]]),
  // v9.1 (4b2): alle 11 mål etter 7. trinn har typar. v9.1 (4c1): alle 22 mål har typar.
  M("M07-08", "Sentralmål", "ja", "Appen dokumenterer å rekne gjennomsnitt, median og typetal i datasett og å velje sentralmål som passar til situasjonen (fleirval).",
    [["11.1", D], ["11.2", D], ["11.3", D], ["p.stat.sentral", D], ["n.stat.velsentral", D]]),
  M("M07-09", "Data i tabellar og diagram", "delvis", "Appen dokumenterer å sortere og telje data, lese av tabellar og søylediagram og velje framstilling med grunngjeving (fleirval). Å teikne eigne diagram og å presentere data kan ikkje dokumenterast.",
    [["n.stat.soyle", D], ["n.stat.sorter", D], ["n.stat.framstilling", D], ["p.stat.sektor", H]],
    "p.stat.sektor går lenger enn målet (relativ frekvens og gradar) og er kopla med vekt 0,5."),
  M("M07-10", "Overslag og vurdering i økonomi", "delvis", "Appen dokumenterer overslag, avrunding og prisrekning i kvardagslege kjøpssituasjonar, og å vurdere om eit svar er rimeleg og kva tilbod som lønner seg (fleirval). Munnleg forklaring av tenkjemåtar og eiga vurdering av modellar kan ikkje dokumenterast.",
    [["n.oko.overslag", D], ["n.oko.vurder", D], ["n.oko.tilbod7", D], ["p.tal.avrund", H], ["2.7", H]]),
  M("M07-11", "Programmering med data", "delvis", "Appen dokumenterer å lese korte program som går gjennom ei liste eller ein tabell, å føreseie resultatet (sum, teljing, største verdi) og å sjå kva ei endring i programmet gjer. Å skrive eigne program og å bruke digitale verktøy kan ikkje dokumenterast.",
    [["n.prog7.sum", D], ["n.prog7.tel", D], ["n.prog7.storst", D]])
];
/* v9.0 (C2): p.tal.hovud er delvis (H) på M07-02. Generatoren gir hovudrekning med heile tal, medan målet gjeld brøk, desimaltal og prosent. */
/** Koplingane for måla etter eit bestemt trinn. */
export function koplingTrinn(trinn) { return KOPLING.filter(m => { const mm = KOMPETANSEMAAL.find(x => x.id === m.id); return mm && mm.etterTrinn === trinn; }); }
/** Kapittel utan mål etter 10. trinn: dei øver støtteferdigheiter. Grunngjeving per kapittel. */
export const STOTTE_KAPITTEL = {
  h1: "Talforståing og rekning er støtteferdigheiter for alle mål etter 10. trinn (rekning er ei grunnleggjande ferdigheit).",
  h2: "Brøkrekning er ei støtteferdigheit for algebra, likningar, sannsyn og funksjonar.",
  h4: "Potensar og standardform er støtteferdigheiter for eksponentialfunksjonar (M10-06) og modellering.",
  h5: "Algebra er kopla til M10-01 (reknereglar og generalisering) og M10-02 (kvadratsetningane).",
  h6: "Likningar er støtteferdigheit for likningssett (M10-03) og modellering (M10-09).",
  h8: "Forhold, fart og einingar er støtteferdigheiter for endring per eining (M10-05) og modellering (M10-09).",
  v1: "Geometri og Pytagoras er ikkje eigne mål etter 10. trinn i MAT01-06. Kapittelet øver støtteferdigheiter for modellering og rekning.",
  v2: "Formlikskap og skalering er ikkje eigne mål etter 10. trinn i MAT01-06. Kapittelet øver støtteferdigheiter for modellering.",
  v3: "Volum og einingar er ikkje eigne mål etter 10. trinn i MAT01-06. Kapittelet øver støtteferdigheiter for modellering (M10-09).",
  v4: "Statistikk støttar modellering med datasett (M10-09).",
  v5: "Sannsyn er ikkje eit eige mål etter 10. trinn i MAT01-06. Kapittelet øver støtteferdigheiter (brøk, prosent, simulering i programmering).",
  v6: "Økonomikapittelet er direkte kopla til M10-07 og delvis til M10-08.",
  h3: "Prosent er støtteferdigheit og delvis direkte kopla til M10-06.",
  h7: "Lineære funksjonar er direkte kopla til M10-05 og M10-09.",
  v7: "Funksjonar og modellering er kopla til M10-04, M10-06 og M10-09.",
  v8: "Programmering er kopla til M10-10 og M10-11."
};
/** Alle typar med direkte/delvis kopling til eitt eller fleire mål. */
/** PROMPT 5: utan trinn gjeld måla etter 10. trinn (som før). */
export function koplingFor(typeId, trinn) { const ut = []; koplingTrinn(trinn || 10).forEach(m => m.oppgavetypar.forEach(t => { if (t.id === typeId) ut.push({ maal: m.id, vekt: t.vekt }); })); return ut; }
/** Støtteliste blir bygd frå kapittel: typar utan målkopling arvar grunngjevinga til kapittelet sitt. */
export function stotteFor(typeId, trinn) { const k = kapittelAv(typeId); return koplingFor(typeId, trinn).length ? null : (STOTTE_KAPITTEL[k] || null); }
/** Validering (C3). Returnerer liste med feil (tom = gyldig). */
export function validerKopling(typar) {
  const feil = [], ids = new Set(typar || Object.keys(__oppgavemeta.META));
  const maal = new Set(KOMPETANSEMAAL.map(m => m.id));
  KOPLING.forEach(m => {
    if (!maal.has(m.id)) feil.push("ukjent mål " + m.id);
    if (["ja", "delvis", "nei"].indexOf(m.vurderbar) < 0) feil.push(m.id + ": ugyldig vurderbar");
    if (!m.grunngjeving) feil.push(m.id + ": manglar grunngjeving");
    if (m.vurderbar !== "nei" && !m.oppgavetypar.some(t => ids.has(t.id))) feil.push(m.id + ": vurderbart mål utan type");
    m.oppgavetypar.forEach(t => { if (!__oppgavemeta.META[t.id]) feil.push(m.id + ": ukjend type " + t.id); if (t.vekt !== D && t.vekt !== H) feil.push(m.id + ": ugyldig vekt " + t.id);
      const mm = KOMPETANSEMAAL.find(x => x.id === m.id), tk = TRINNKART[t.id]; if (mm && tk && tk.fraTrinn > mm.etterTrinn) feil.push(m.id + ": fraTrinn > etterTrinn for " + t.id); });
  });
  ids.forEach(id => { if (!koplingFor(id).length && !STOTTE_KAPITTEL[kapittelAv(id)]) feil.push("type utan kopling eller støtte: " + id); });
  __kapittel.KAPITTEL.forEach(c => { const harMaal = c.g.some(id => koplingFor(id).length); if (!harMaal && !STOTTE_KAPITTEL[c.id]) feil.push("kapittel utan mål eller støttegrunngjeving: " + c.id); });
  return feil;
}
/** Kapittel og typar for eit trinn, bygde frå koplinga og trinnkartet. Ugyldige val blir skjulte (ingen krasj). */
/** PROMPT 5: kapittelnamn som passar 7. trinn (stoffet om vekstfaktor og likningssett høyrer til 10. trinn). */
export const KAPITTELNAMN7 = { h3: "Prosent", h6: "Likningar og ulikskapar" };
/** Omgrep og metodar per kapittel for 7. trinn (brukt i «Om appen»). Skrivne for appen. */
export const KAPITTELTIPS7 = {
  h1: ["Minus kan bety både eit negativt tal og «trekk frå». To minus etter kvarandre blir pluss: 6 − (−3) = 9.", "Rekkjefølgje: parentes først, så gonging og deling, og til slutt pluss og minus.", "Gjer alltid eit overslag. Då oppdagar du fort om kommaet står feil."],
  h2: ["Pluss og minus med brøk: gjer nemnarane like først. Så legg du saman eller trekkjer frå teljarane.", "Forkort ved å dele teljar og nemnar på same tal. Utvid ved å gonge begge med same tal.", "3/4 av 40: del 40 på 4 og gong med 3. Ein brøk kan òg skrivast som desimaltal: 1/4 = 0,25."], /* v9.0 (B4) */
  h3: ["Prosent betyr hundredelar: 15 % = 0,15 = 15/100.", "10 % av eit tal finn du ved å dele på 10. 25 % er ein firedel, og 50 % er halvparten.", "Kor mange prosent er a av b? Rekn a : b og gong med 100."],
  h6: ["Gjer det same på begge sider av likskapsteiknet til x står åleine.", "Kontroller løysinga: set ho inn i likninga og sjå om sidene blir like.", "Ein ulikskap som x + 3 < 10 har mange løysingar: alle tal som er mindre enn 7."],
  v4: ["Gjennomsnitt: summen delt på talet på verdiar. Median: midtarste verdi når tala er sorterte. Typetal: verdien som kjem oftast.", "Eitt veldig stort eller lite tal dreg gjennomsnittet med seg. Då passar medianen betre som sentralmål.", "Linjediagram viser utvikling over tid, søylediagram samanliknar kategoriar, og sektordiagram viser delar av ein heilskap."],
  v8: ["Les programmet linje for linje og følg kvar variabel. Skriv ned kva han er etter kvar runde i løkka.", "Ei løkke går gjennom ei liste eitt element om gongen. Kva som skjer i kvar runde, står under for-linja.", "Ein if-setning køyrer linjene under seg berre når vilkåret er sant. Sjekk kva samanlikningsteikn som står der."] /* v9.1 (4b2) */
};
export function kapittelFor(trinn) { const vis = synlegeKapittelFor(trinn); return __kapittel.KAPITTEL.filter(c => vis.indexOf(c.id) >= 0).map(c => ({ id: c.id, n: (trinn === 7 && KAPITTELNAMN7[c.id]) || c.n, i: c.i, typar: c.g.filter(id => oppgavetyparFor(trinn).indexOf(id) >= 0) })); }
/* v9.0 (C3–C4): kapittel og dekning for 7. trinn. Alt blir rekna frå KOPLING, TRINNKART og kapittelFor; ingenting blir lagra dobbelt. */
/** Mål etter trinnet som kvart synleg kapittel dekkjer (direkte eller delvis), i målrekkjefølgje. */
export function kapittelMaal(trinn) { const ut = {}; kapittelFor(trinn).forEach(c => { ut[c.id] = koplingTrinn(trinn).filter(m => m.oppgavetypar.some(t => c.typar.indexOf(t.id) >= 0)).map(m => m.id); }); return ut; }
/** Eit mål er merkt «ikkje dekt i appen» når koplinga har vurderbar «nei», ingen typar og ein kommentar som byrjar med «Ikkje dekt i appen». Grunngjevinga står i grunngjeving. */
export function ikkjeDekt(m) { return !!(m && m.vurderbar === "nei" && !m.oppgavetypar.length && /^Ikkje dekt i appen/.test(m.kommentar) && m.grunngjeving); }
/** Dekningsmatrise (mål × typar) for eit trinn: celle «D» = direkte, «H» = delvis, «» = ingen kopling. */
export function dekningsmatrise(trinn) {
  const maal = maalFor(trinn).map(m => m.id), typar = oppgavetyparFor(trinn), celle = {};
  typar.forEach(id => { celle[id] = {}; maal.forEach(mid => { const k = KOPLING.find(x => x.id === mid), t = k && k.oppgavetypar.find(x => x.id === id); celle[id][mid] = t ? (t.vekt === D ? "D" : "H") : ""; }); });
  return { maal, typar, celle };
}
/** AK7 (C4): returnerer liste med avvik (tom = AK7 OK for målista i appen). Gjeld berre trinn med eigen målliste. */
export function validerAK7(trinn) {
  trinn = trinn || 7; const feil = [], maal = maalFor(trinn), pool = new Set(oppgavetyparFor(trinn)), sett = new Set();
  if (!maal.length) feil.push("ingen mål etter " + trinn + ". trinn");
  maal.forEach(m => {
    if (sett.has(m.id)) feil.push("dobbel mål-ID " + m.id); sett.add(m.id);
    if (!m.tekst || m.tekst !== m.tekst.trim() || /\s{2}/.test(m.tekst)) feil.push(m.id + ": tom eller utrydda måltekst");
    if (!/^https:\/\/www\.udir\.no\/lk20\/mat01-06\//.test(m.kjelde || "")) feil.push(m.id + ": manglar kjelde på udir.no");
    const k = KOPLING.find(x => x.id === m.id);
    if (!k) { feil.push(m.id + ": manglar i koplinga"); return; }
    const iPool = k.oppgavetypar.filter(t => pool.has(t.id));
    if (!iPool.length && !ikkjeDekt(k)) feil.push(m.id + ": ingen oppgåvetype i poolen og ikkje merkt «ikkje dekt i appen»");
    k.oppgavetypar.forEach(t => { if (!pool.has(t.id)) feil.push(m.id + ": kopla type " + t.id + " er ikkje i poolen for " + trinn + ". trinn"); });
  });
  pool.forEach(id => { if (!koplingFor(id, trinn).length) feil.push("type " + id + " er ikkje kopla til eit mål etter " + trinn + ". trinn"); });
  const km = kapittelMaal(trinn); Object.keys(km).forEach(c => { if (!km[c].length) feil.push("kapittel " + c + " dekkjer ingen mål etter " + trinn + ". trinn"); });
  const iKap = new Set(); kapittelFor(trinn).forEach(c => c.typar.forEach(id => iKap.add(id))); pool.forEach(id => { if (!iKap.has(id)) feil.push("type " + id + " er ikkje i noko kapittel på " + trinn + ". trinn"); });
  return feil;
}
