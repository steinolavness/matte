# Dekning av kompetansemåla etter 7., 8., 9. og 10. trinn (alle 43 mål) – Mattesveip v9.2

Filnamnet er behalde frå A (`DEKNING_8_9.md`), men fila gjeld **alle fire trinn**: 11 mål etter 7. trinn, 10 etter 8. trinn, 11 etter 9. trinn og 11 etter 10. trinn. Ho erstattar den gamle fila frå A, som skildra eigne progresjonsmål (P08/P09). Progresjonsmåla finst ikkje lenger i appen.

## 1. Kva som er generert frå data, og kva som er vurdering

**Generert frå data** (skript utanfor pakka, køyrt mot `js/lareplan.js`, `js/motor.js` og `js/tilstand.js` i denne pakka; same koden som regresjonen testa):
- måltekst og `opphav` (`KOMPETANSEMAAL`);
- direkte typar (vekt 1) og støttetypar (vekt 0,5) frå `KOPLING`;
- kladdtypar, merkte med **ᴷ** (frå `kladdtyparFor(trinn)`);
- «kladdfri direkte» og «B/C»: kor mange av dei direkte typane som kan brukast utan kladd (Sveip), og kor mange som har vanskegrad B eller C i `VANSKEKART` på trinnet;
- merking av nye typar (**\***) og typar flytta frå 9. til 8. trinn (**↓**).

**Vurdering (ikkje generert):**
- kolonnen «Vurdering før B» for 8. og 9. trinn: teken frå dekningsvurderinga i overleveringa frå B1 (oppdraget), ikkje rekna på nytt. For 7. og 10. trinn er koplinga uendra frå v9.1, så «før B» er lik «etter B»;
- kolonnen «Vurdering etter B»: følgjer `vurderbar` i `KOPLING` (`ja` → **dekt**, `delvis` → **delvis, avgrensa av mediet**). Dette er ei fagleg vurdering gjort i B1 og gjennomgått i B2 (sjå punkt 5);
- tekstane om hol og tillegg.

**Omgrep.**
- **dekt:** appen har direkte typar som let eleven dokumentere det målet krev, og målet krev ikkje å forklare, argumentere, utforske, skildre eller presentere i fri form.
- **delvis, avgrensa av mediet:** appen har direkte typar og dokumenterer dei delane som kan øvast i ein app (rekning, val, lesing av graf, tabell eller kode). Dei delane av målet som krev munnleg eller skriftleg forklaring, argumentasjon, praktisk utforsking eller presentasjon, kan ikkje dokumenterast i ein app. Dette er **ikkje eit hol** i oppgåveutvalet.
- **delvis (med forklaring) / ikkje dekt (før B):** eit faktisk hol i oppgåveutvalet før B. Alle hol er lukka i B; ingen mål er «ikkje dekt» eller «hol» etter B.

**Viktig om samanlikninga før/etter.** Vurderinga før B for 8. og 9. trinn spurde mest om stoffet fanst i poolen. Vurderinga etter B skil i tillegg ut «delvis, avgrensa av mediet» for mål som krev forklaring eller argumentasjon. Difor går seks mål frå «dekt» til «delvis, avgrensa av mediet» (M08-01, M08-05, M08-06, M09-01, M09-06, M09-08) **utan at oppgåveutvalet er svekt**: typane er dei same, men målteksten seier «forklare», «argumentere», «utforske» eller «kritisk vurdere». Berre 9 av 43 mål står som «dekt».

## 2. Samandrag

| | 7. trinn | 8. trinn | 9. trinn | 10. trinn | Til saman |
|---|---|---|---|---|---|
| Mål | 11 | 10 | 11 | 11 | **43** |
| Dekt | 2 | 1 | 2 | 4 | **9** |
| Delvis, avgrensa av mediet | 9 | 9 | 9 | 7 | **34** |
| Ikkje dekt | 0 | 0 | 0 | 0 | **0** |
| Oppgåvetypar i poolen | 61 | 148 | 221 | 294 | |
| Av dei krev kladd (berre Øv meir) | 3 | 28 | 57 | 92 | |

Før B (8. og 9. trinn): 8. trinn hadde 4 «dekt», 1 «ikkje dekt» (M08-02) og 5 «delvis med hol»; 9. trinn hadde 5 «dekt», 1 «ikkje dekt» (M09-09) og 5 «delvis med hol». Etter B: ingen hol.

## 3. Matrisa: alle 43 mål

Kolonnar: **Direkte** = typar med vekt 1; **Støtte** = typar med vekt 0,5; **Kladdfri direkte** = tal direkte typar som ikkje krev kladd (kan kome i Sveip), og kor mange av dei som finst på vanskegrad B eller C. **ᴷ** = krev kladd (berre Øv meir). **\*** = ny i B1. **↓** = flytta frå 9. til 8. trinn.

### 7. trinn

| Mål | Måltekst | Opphav | Direkte (vekt 1) | Støtte (vekt 0,5) | Kladdfri direkte | Vurdering før B | Vurdering etter B | Hol og endring i B |
|---|---|---|---|---|---|---|---|---|
| M07-01 | bruke tal, tekst, tabellar, teikning og konkret for å representere prosent og kunne omsetje mellom brøk, desimaltal og prosent | udir-nn | 3.4, 3.5, p.brok.konv, 5.1, 5.2, 5.5 | p.pros.del | 6 av 6 (B/C: 6) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M07-02 | bruke formålstjenlege strategiar i hovudrekning og skriftleg rekning med brøk, desimaltal og prosent og forklare strategiar | udir-nn | 2.2, 2.3, 2.4, 2.5, 2.7, 4.1, 4.2, 4.3, p.brok.pm, 3.6, p.brok.del, 5.3, 5.4, p.pros.del, n.s.brokᴷ, n.s.prosentᴷ | p.tal.hovud, 2.6, p.tal.avrund, 3.1, 3.2 | 14 av 16 (B/C: 14) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M07-03 | bruke og utforske negative tal både praktisk og teoretisk | udir-nn | 1.1, 1.2, 1.3, 1.4, 1.7, p.tal.neg | – | 6 av 6 (B/C: 4) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M07-04 | bruke reglar for reknerekkefølgje i problemløysing og til å lage og løyse samansette rekneuttrykk | udir-nn | 1.5, 1.6, p.tal.rekkje | 2.7 | 3 av 3 (B/C: 3) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M07-05 | bruke ulike strategiar for å løyse likningar og vurdere om løysingar er gyldige | udir-nn | 8.1, 8.2, 8.3, 8.8 | – | 4 av 4 (B/C: 2) | uendra frå v9.1 (dekt) | dekt | Uendra frå v9.1. |
| M07-06 | formulere og løyse problem som har med likningar å gjere | udir-nn | 8.7, p.likn.tekst, n.s.likningᴷ | – | 2 av 3 (B/C: 2) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M07-07 | bruke tal, tekst, teikning og konkret til å løyse ulikskapar og teste og forklare løysingar | udir-nn | 8.6, n.ulik.test, n.ulik.tekst | – | 3 av 3 (B/C: 3) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M07-08 | rekne sentralmål i eigne og andre sine datasett og velje formålstjenleg sentralmål | oms | 11.1, 11.2, 11.3, p.stat.sentral, n.stat.velsentral | – | 5 av 5 (B/C: 3) | uendra frå v9.1 (dekt) | dekt | Uendra frå v9.1. |
| M07-09 | logge, sortere, lese av og presentere data i tabellar og diagram og forklare valet av framstilling | oms | n.stat.soyle, n.stat.sorter, n.stat.framstilling | p.stat.sektor | 3 av 3 (B/C: 2) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M07-10 | estimere, gjere overslag, forklare tenkjemåtar og vurdere kritisk eigne og andre sine modellar og løysingar knytte til praktiske situasjonar i arbeid med økonomi | oms | n.oko.overslag, n.oko.vurder, n.oko.tilbod7 | p.tal.avrund, 2.7 | 3 av 3 (B/C: 3) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M07-11 | bruke programmering til å utforske data i tabellar og datasett | oms | n.prog7.sum, n.prog7.tel, n.prog7.storst | – | 3 av 3 (B/C: 3) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |

### 8. trinn

| Mål | Måltekst | Opphav | Direkte (vekt 1) | Støtte (vekt 0,5) | Kladdfri direkte | Vurdering før B | Vurdering etter B | Hol og endring i B |
|---|---|---|---|---|---|---|---|---|
| M08-01 | rekne med potensar og kvadratrøter og forklare framgangsmåtar og resultat | oms | p.pot.verdi, p.pot.rot, p.pot.reglar | – | 3 av 3 (B/C: 2) | dekt | delvis, avgrensa av mediet | Uendra typeutval. |
| M08-02 | bruke kommutative, assosiative og distributive eigenskapar til å utvikle og kommunisere strategiar for hovudrekning og skriftleg rekning | oms | n.reg.eigenskap*, n.reg.hovud* | p.tal.hovud, 2.7 | 2 av 2 (B/C: 0) | ikkje dekt | delvis, avgrensa av mediet | Ingen type. Lagt til: n.reg.eigenskap, n.reg.hovud. |
| M08-03 | skildre og utforske faktorisering og primtalsfaktorisering og bruke det i brøkrekning | oms | p.tal.prim, p.tal.sff, n.tal.primbrokᴷ* | 3.1 | 2 av 3 (B/C: 2) | delvis (primfaktorar i brøkrekning mangla) | delvis, avgrensa av mediet | Lagt til: n.tal.primbrok (kladd). |
| M08-04 | utforske og generalisere geometriske mønster og talmønster med eigne ord og algebraisk | oms | p.alg.monster, n.alg.figurmonsterᴷ*, n.alg.figuruttrykkᴷ* | – | 1 av 3 (B/C: 1) | delvis (berre talmønster) | delvis, avgrensa av mediet | Lagt til: n.alg.figurmonster og n.alg.figuruttrykk (SVG-figurar, kladd). |
| M08-05 | lage og forklare rekneuttrykk med tal, variablar og konstantar knytte til praktiske situasjonar | oms | 7.7, p.alg.innset | p.alg.monster, 7.1, p.alg.forenkle, p.alg.parentesᴷ | 2 av 2 (B/C: 1) | dekt | delvis, avgrensa av mediet | Uendra typeutval. |
| M08-06 | lage og løyse likningar knytte til praktiske situasjonar og vurdere løysingar kritisk | oms | 8.7, p.likn.tekst, n.s.likningᴷ, p.likn.lin, 8.8 | 8.1, 8.2, 8.3, 8.4, 8.5 | 4 av 5 (B/C: 4) | dekt | delvis, avgrensa av mediet | Uendra typeutval. |
| M08-07 | bruke ulike strategiar for å løyse ulikskapar og vurdere om løysingar er gyldige | oms | p.likn.ulik, 8.6, n.ulik.test, n.ulik.tekst | – | 4 av 4 (B/C: 4) | dekt | dekt | Uendra typeutval. |
| M08-08 | skildre, samanlikne og utforske funksjonar knytte til praktiske situasjonar | oms | n.funk.lineartilbod*, 9.5↓, 9.6↓, p.funk.tolke↓, n.funk.graflesᴷ | 9.1, 9.2, 9.3 | 4 av 5 (B/C: 2) | delvis (praktiske situasjonar og samanlikning låg på 9. trinn) | delvis, avgrensa av mediet | Flytta frå 9. til 8. trinn: 9.5, 9.6, p.funk.tolke. Lagt til: n.funk.lineartilbod. |
| M08-09 | bruke situasjonar, tabellar, grafar og uttrykk til å representere funksjonar og vise samanhengar mellom representasjonane | oms | n.funk.repᴷ*, n.funk.graflesᴷ, n.funk.grafuttrykkᴷ↓, 9.4ᴷ↓, 9.1 | 9.5↓, 9.2, 9.3 | 1 av 5 (B/C: 1) | delvis (tabell- og uttrykkstypar låg på 9. trinn) | delvis, avgrensa av mediet | Flytta frå 9. til 8. trinn: 9.4, n.funk.grafuttrykk (9.5 som støtte). Lagt til: n.funk.rep. |
| M08-10 | utforske korleis algoritmar kan skapast, testast og forbetrast ved hjelp av programmering | oms | n.prog.forbetreᴷ*, p.prog.var, p.prog.lokkeᴷ, p.prog.if | n.prog7.sum, n.prog7.tel, n.prog7.storst | 2 av 4 (B/C: 2) | delvis (berre lesing av program) | delvis, avgrensa av mediet | Lagt til: n.prog.forbetre (teste og forbetre, kladd). |

### 9. trinn

| Mål | Måltekst | Opphav | Direkte (vekt 1) | Støtte (vekt 0,5) | Kladdfri direkte | Vurdering før B | Vurdering etter B | Hol og endring i B |
|---|---|---|---|---|---|---|---|---|
| M09-01 | lage og løyse problem som handlar om samansette måleiningar | oms | p.forh.tettleik, p.forh.tempoᴷ, p.forh.fart, 6.5, 6.7 | p.geo.eining, p.forh.blanding, 6.2 | 4 av 5 (B/C: 4) | dekt | delvis, avgrensa av mediet | Uendra typeutval. |
| M09-02 | utforske eigenskapane ved ulike todimensjonale figurar og forklare omgrepa formlikskap og kongruens | oms | n.geo.kongruens*, n.geo.figureigenskap*, p.geo.formlik, n.geo.formlikfig, n.geo.likeformtrekant, n.geo.skalafaktor | p.geo.vinkel, n.geo.vinkelfig, p.geo.transform | 6 av 6 (B/C: 5) | delvis (kongruens og firkantar mangla) | delvis, avgrensa av mediet | Lagt til: n.geo.kongruens, n.geo.figureigenskap. |
| M09-03 | bruke formlikskap og Pytagoras' læresetning til utforsking av praktiske situasjonar | oms | p.geo.pytᴷ, 10.5ᴷ, 10.6ᴷ, n.geo.pytfigᴷ, n.s.geometriᴷ, p.geo.formlik, n.geo.formlikfig, n.geo.skyggefig, n.s.formlikᴷ | n.geo.skalafaktor, p.geo.koordᴷ, n.geo.likeformtrekant | 3 av 9 (B/C: 3) | dekt | dekt | Uendra typeutval. |
| M09-04 | utforske, skildre og argumentere for samanhengar mellom sidelengdene i trekantar | oms | n.geo.trekantulik*, n.geo.trekanttypeᴷ*, p.geo.pytᴷ, 10.5ᴷ, 10.6ᴷ, n.geo.pytfigᴷ | n.geo.formlikfig | 1 av 6 (B/C: 1) | delvis (berre Pytagoras) | delvis, avgrensa av mediet | Lagt til: n.geo.trekantulik, n.geo.trekanttype (kladd). |
| M09-05 | utforske og argumentere for korleis det å endre føresetnader i geometriske problemstillingar påverkar løysingar både praktisk og algebraisk | oms | n.geo.endreforutᴷ*, 14.1ᴷ, 14.2ᴷ | n.geo.skalafaktor, n.s.geometriᴷ | 0 av 3 (B/C: 0) | delvis (føresetnader mangla) | delvis, avgrensa av mediet | Lagt til: n.geo.endreforut (kladd). |
| M09-06 | bruke og argumentere for formlar for overflateareal og volum av tredimensjonale figurar | oms | p.geo.volum, p.geo.overflateᴷ, n.s.volumᴷ, 14.3ᴷ, n.geo.sylfigᴷ, 10.4 | 14.2ᴷ, p.geo.eining | 2 av 6 (B/C: 2) | dekt | delvis, avgrensa av mediet | Uendra typeutval. |
| M09-07 | tolke og vurdere statistiske framstillingar frå media og lokalsamfunnet kritisk | oms | n.stat.misvisande*, n.stat.sektorfig | p.stat.frekvensᴷ, n.stat.trendᴷ, n.stat.modelldata | 2 av 2 (B/C: 2) | delvis (kritisk vurdering mangla) | delvis, avgrensa av mediet | Lagt til: n.stat.misvisande. |
| M09-08 | rekne på sentralmål og spreiingsmål i eigne og reelle datasett og bruke resultata til å skildre dataa | oms | p.stat.kvartilᴷ, 11.4, 11.1, 11.2, 11.3, p.stat.sentral, n.stat.velsentral, n.s.datasettᴷ | p.stat.manglandeᴷ, p.stat.frekvensᴷ, n.stat.modelldata | 6 av 8 (B/C: 3) | dekt | delvis, avgrensa av mediet | Uendra typeutval. |
| M09-09 | samanlikne og argumentere for korleis framstillingar av tal og data kan brukast til å fremme ulike synspunkt | oms | n.stat.synspunkt* | n.stat.misvisande*, n.stat.velsentral | 1 av 1 (B/C: 0) | ikkje dekt | delvis, avgrensa av mediet | Ingen type. Lagt til: n.stat.synspunkt (n.stat.misvisande som støtte). |
| M09-10 | berekne og vurdere sannsyn i statistikk og spel | oms | p.sanns.enkelᴷ, p.sanns.terningarᴷ, p.sanns.komb, p.sanns.forventa, n.s.sannsynᴷ, 11.5, 11.6, 11.7, 15.4, 15.5 | – | 7 av 10 (B/C: 7) | dekt | dekt | Uendra typeutval. |
| M09-11 | simulere utfall i tilfeldige forsøk og berekne sannsynet for at noko skal inntreffe, ved å bruke programmering | oms | n.prog.sannsynᴷ* | n.prog.simulerᴷ, p.prog.listeᴷ, p.sanns.forventa | 0 av 1 (B/C: 0) | delvis (n.prog.simuler handlar ikkje om tilfeldige forsøk) | delvis, avgrensa av mediet | Lagt til: n.prog.sannsyn (lesing og forklaring av ein Python-simulering, kladd). |

### 10. trinn

| Mål | Måltekst | Opphav | Direkte (vekt 1) | Støtte (vekt 0,5) | Kladdfri direkte | Vurdering før B | Vurdering etter B | Hol og endring i B |
|---|---|---|---|---|---|---|---|---|
| M10-01 | bruke reknereglar og generalisere samanhengar algebraisk | oms | 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, p.alg.forenkle, p.alg.parentesᴷ, p.alg.monster | 7.1, p.alg.innset, p.alg.formel, p.pot.reglar, p.alg.polyprod, 13.4ᴷ, 13.8 | 9 av 10 (B/C: 8) | uendra frå v9.1 (dekt) | dekt | Uendra frå v9.1. |
| M10-02 | utforske kvadratsetningane geometrisk og algebraisk og bruke kvadratsetningane som reknestrategiar | oms | 13.1, 13.2, 13.3, 13.5, 13.6, p.alg.kvadset, p.alg.fakt, n.alg.arealpoly, n.alg.polyfeil, n.alg.kvadtalᴷ, n.s.polyarealᴷ | 14.5 | 9 av 11 (B/C: 9) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M10-03 | lage, løyse og forklare likningssett knytte til praktiske situasjonar | oms | 15.2ᴷ, 15.3ᴷ, p.likn.sett, p.likn.setttekstᴷ, p.funk.skjeringᴷ, n.likn.settlag, n.s.likningssettᴷ | – | 2 av 7 (B/C: 2) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M10-04 | utforske og samanlikne eigenskapar ved lineære funksjonar, eksponentialfunksjonar, brøkfunksjonar og andregradsfunksjonar ved å bruke digitale verktøy | oms | p.funk.typeᴷ, n.funk.parabel, p.funk.kvadrᴷ, n.funk.samanlikn, n.funk.eigenskap, n.funk.tabelltype, n.s.funksamanliknᴷ, n.funk.brokfunk, n.funk.omvendt, n.funk.brokgraf | p.funk.eksp | 7 av 10 (B/C: 7) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M10-05 | forklare omgrepet endring per eining og rekne ut stigingstalet til lineære funksjonar | oms | 9.3, 9.7, p.funk.stig, p.funk.gjfart, n.funk.graflesᴷ, n.funk.grafuttrykkᴷ↓, p.funk.likningᴷ | 9.2, 6.2, 6.5, n.funk.endringtabell, n.s.gjfartᴷ | 4 av 7 (B/C: 3) | uendra frå v9.1 (dekt) | dekt | Uendra frå v9.1. |
| M10-06 | utforske og forklare samanhengen mellom konstant prosentvis endring, vekstfaktor og eksponentialfunksjonar | oms | 12.1, 12.2, 12.3, 12.4, 12.5, 12.6ᴷ, 12.8, p.funk.eksp, p.funk.vekstkalkᴷ, n.d2.prisvekstᴷ, n.funk.eksptabell, n.s.vekstᴷ | 5.7ᴷ, p.pros.endring | 8 av 12 (B/C: 8) | uendra frå v9.1 (dekt) | dekt | Uendra frå v9.1. |
| M10-07 | hente ut og tolke relevant informasjon og reflektere over moglege konsekvensar ved kjøp og sal, renter på sparing, lån og kredittkjøp | oms | 16.1ᴷ, 16.5ᴷ, p.oko.rente, p.oko.lan, p.oko.mvaᴷ, p.oko.einingsprisᴷ, n.d2.lanᴷ, n.oko.annuitetᴷ, n.s.laanᴷ, n.s.handelᴷ, n.oko.avbetaling, n.oko.kreditt, n.oko.konsekvens | p.oko.valuta, p.oko.lonn, 5.4 | 5 av 13 (B/C: 5) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M10-08 | planleggje, utføre og presentere eit utforskande arbeid knytt til personleg økonomi | oms | n.oko.prosjektplan, n.oko.samanlikn, n.oko.konklusjon | p.oko.budsjettᴷ | 3 av 3 (B/C: 3) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M10-09 | modellere situasjonar, presentere resultata og vurdere kor gyldige modellane er | oms | 9.5↓, 9.6↓, p.funk.tolke↓, p.funk.prop, n.d2.abonnement, n.funk.modellval, n.funk.modellgyldigᴷ, n.s.modellᴷ, n.stat.trendᴷ, n.stat.modelldata | n.s.datasettᴷ, n.d2.tankᴷ, p.stat.frekvensᴷ, n.stat.soyle, n.stat.sektorfig, n.d2.snittᴷ | 7 av 10 (B/C: 5) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M10-10 | utforske matematiske eigenskapar og samanhengar ved å bruke programmering | oms | n.prog.vekstᴷ, n.prog.algoritmeᴷ, n.prog.rekkjeᴷ, p.prog.listeᴷ, n.s.programᴷ | p.prog.whileᴷ, p.prog.funk | 0 av 5 (B/C: 0) | uendra frå v9.1 (delvis, avgrensa av mediet) | delvis, avgrensa av mediet | Uendra frå v9.1. |
| M10-11 | lese og forklare tekstbasert programkode i Python | oms | p.prog.var, p.prog.lokkeᴷ, p.prog.whileᴷ, p.prog.if, p.prog.funk, n.prog.feilᴷ, n.prog.simulerᴷ, n.prog.nestlaᴷ, n.s.programᴷ | p.prog.listeᴷ, n.prog.rekkjeᴷ | 3 av 9 (B/C: 3) | uendra frå v9.1 (dekt) | dekt | Uendra frå v9.1. |

## 4. Nye og flytta typar i B

| Type | Namn | Mål | Trinn | Kladd |
|---|---|---|---|---|
| `n.reg.eigenskap` (ny) | Rekneeigenskapar | M08-02 | 8 | nei |
| `n.reg.hovud` (ny) | Smart hovudrekning | M08-02 | 8 | nei |
| `n.tal.primbrok` (ny) | Primfaktorar i brøkrekning | M08-03 | 8 | ja ᴷ |
| `n.alg.figurmonster` (ny) | Figurmønster | M08-04 | 8 | ja ᴷ |
| `n.alg.figuruttrykk` (ny) | Uttrykk for figurmønster | M08-04 | 8 | ja ᴷ |
| `n.funk.lineartilbod` (ny) | Samanlikne to tilbod | M08-08 | 8 | nei |
| `n.funk.rep` (ny) | Tabell, graf og uttrykk | M08-09 | 8 | ja ᴷ |
| `n.prog.forbetre` (ny) | Teste og forbetre program | M08-10 | 8 | ja ᴷ |
| `n.geo.kongruens` (ny) | Kongruente figurar | M09-02 | 9 | nei |
| `n.geo.figureigenskap` (ny) | Eigenskapar ved firkantar | M09-02 | 9 | nei |
| `n.geo.trekantulik` (ny) | Kan sidene lage ein trekant? | M09-04 | 9 | nei |
| `n.geo.trekanttype` (ny) | Type trekant frå sidelengder | M09-04 | 9 | ja ᴷ |
| `n.geo.endreforut` (ny) | Endre føresetnader i geometri | M09-05 | 9 | ja ᴷ |
| `n.stat.misvisande` (ny) | Misvisande framstillingar | M09-07 (og M09-09 som støtte) | 9 | nei |
| `n.stat.synspunkt` (ny) | Same data, ulike synspunkt | M09-09 | 9 | nei |
| `n.prog.sannsyn` (ny) | Simulere sannsyn i Python | M09-11 | 9 | ja ᴷ |
| `9.4` (flytta 9 → 8) | Verditabell | M08-09 | 8 | ja ᴷ |
| `9.5` (flytta 9 → 8) | Lage funksjonsuttrykk | M08-08 | 8 | nei |
| `9.6` (flytta 9 → 8) | Bruke ein funksjon | M08-08 | 8 | nei |
| `n.funk.grafuttrykk` (flytta 9 → 8) | Funksjonsuttrykk frå graf | M08-09 | 8 | ja ᴷ |
| `p.funk.tolke` (flytta 9 → 8) | Tolke lineære modellar | M08-08 | 8 | nei |

Kladdfri/kladd for flytta typar er den same som før flyttinga. Dei nye typane kjem òg inn i poolen for 10. trinn (poolane er kumulative), men er ikkje nye der i den forstand at dei høyrer til eit kompetansemål etter 10. trinn.

## 5. Fagleg vurdering av dekninga (B2)

1. **Mål mot kjelde.** Talet på mål (11/10/11/11) og meininga i kvar måltekst er kontrollert mot `MAT01-06.pdf` (bokmål) s. 12–16. Ingen avvik i meining. Ordlyden i dei 21 måla etter 8. og 9. trinn er omsett frå bokmål. Eitt nytt forsøk på å hente nynorsk frå `data.udir.no` gav berre ein trunkert tekst (starten av læreplanen, ingen kompetansemål). Difor har alle 21 mål `opphav: "oms"`, og appen seier at ordlyden ikkje er kontrollert ordrett mot udir.no.
2. **Vurderinga «dekt» for 7. og 10. trinn** er uendra frå v9.1. Merk at **M10-05, M10-06 og M10-11** står som «dekt» sjølv om målteksten seier «forklare» (og «utforske»). Det er ikkje i samsvar med regelen som er brukt for 8. og 9. trinn (mål om å forklare, argumentere, skildre eller utforske kan ikkje vere «dekt»). Koplinga for 7. og 10. trinn er låst til v9.1 (test), så eg har ikkje endra henne. Anbefaling: sett desse tre til «delvis, avgrensa av mediet» i v9.3. Då blir det 6 «dekt» i staden for 9.
3. **Mål med få kladdfrie direkte typar (få oppgåver i Sveip):** M08-04 (1 kladdfri), M08-09 (1), M09-04 (1), M09-05 (0), M09-09 (1), M09-11 (0) og M10-10 (0, uendra frå v9.1). Desse måla blir i praksis øvde i Øv meir (kladd). Det er i samsvar med reglane (ingen digital kladd), men elevar som berre bruker Sveip, får lite av desse måla.
4. **Faglege avgjerder som B1 bad B2 gjennomgå:**
   - `n.geo.endreforut` er «delvis» og kladd: ok. Typen er klassifisert som kladd fordi ein av variantane («fire rektangel med same omkrins») krev utrekning av fire areal. Dei andre variantane (skalering og uttrykk for areal og omkrins) kan løysast utan papir.
   - `n.stat.misvisande`: alternativet «Det manglar ein kategori som heiter «Anna»» er alltid usant i dei genererte oppgåvene, fordi summen alltid er 110–125 % (lese frå generatoren og sett i oppgåvene eg las). Rett.
   - `n.geo.figureigenskap`: definisjonane følgjer ei inndeling der kvar firkant får eitt mest presist namn. Ein rombe er òg eit parallellogram, og eit kvadrat er òg eit rektangel og ein rombe. Spørsmålet var difor tvitydig. **Retta i B2:** spørsmålet seier no «Vel det mest presise namnet.», og forklaringa nemner at kvart kvadrat òg er eit rektangel.
   - `n.prog.sannsyn`: forklaringa seier «ligg som regel nærare sannsynet» og ikkje «alltid nøyaktig». Rett.
   - `KAPITTELTIPS9` har ikkje eigne tips om kritisk vurdering av statistikk (v4). **Ikkje endra** (open punkt).
5. **Stoffutval per trinn (`FRA8`, `FRA9`).** Eg fann ingen klar feil som gjer at eit kompetansemål manglar stoff på rett trinn. Det er fleire stader der stoff står **tidlegare** enn det kompetansemåla tilseier. Dei er ikkje retta (retting flyttar typar mellom trinn og endrar poolane som testane måler, og det endrar utdata for 9. trinn):
   - 9. trinn har typar som svarar til mål etter 10. trinn: likningssett (M10-03: `15.2`, `15.3`, `p.likn.sett`), vekstfaktor og eksponentiell vekst (M10-06: `12.1`–`12.4`, `p.funk.eksp`), andregradsfunksjonar som val i `p.funk.type` og `n.funk.samanlikn` (M10-04), rente (M10-07: `p.oko.rente`) og gonging av parentesar (M10-01/M10-02: `p.alg.polyprod`). Dette er forsvarleg som tidleg introduksjon og repetisjon, men kompetansemåla etter 9. trinn krev det ikkje.
   - 8. trinn har sannsyn (M09-10-stoff: `11.5`–`11.7`, `15.4`, `p.sanns.enkel`), variasjonsbreidd (M09-08-stoff: `11.4`) og overflate og volum av sylinder (M09-06-stoff: `14.3`, `n.geo.sylfig`). Sannsyn har eit eige mål etter 5. trinn, og sirkel, areal og volum har mål etter 6. trinn, så dette er repetisjon og ikkje nytt stoff.
   - `p.pot.verdi` på 8. trinn inneheld negative eksponentar (til dømes 10⁻¹ og 4⁻²), medan den eigne typen `n.pot.negeksp` først kjem på 9. trinn. `p.pot.verdi` er ein v9.1-type, og utdata er låst mot referansehashane.
   - Ingenting står for seint: alle 21 mål etter 8. og 9. trinn har direkte typar på trinnet sitt.

## 6. Kva eg faktisk las (B2)

Eg las og kontrollerte oppgåver slik (alle trekte med faste frø via `M.lag(id, frø, trinn)` frå `js/motor.js`):

1. **Stikkprøve per kapittel:** 30 oppgåver per kapittel, i alle 14 kapittel på 8. trinn (420 oppgåver) og alle 16 kapittel på 9. trinn (480 oppgåver): **900 oppgåver**. Typane i eit kapittel vart trekte etter tur, så kvar type fekk 1–15 oppgåver (alle typar i poolen: 221).
2. **Kontroll av «dekt»:** for kvar direkte type (vekt 1) under dei 9 måla som står som «dekt» (70 ulike typar): **5 oppgåver per type på trinnet til målet**, til saman 350 oppgåver.
3. **Nye typar:** 8 oppgåver per ny type (16 typar, 128 oppgåver) med fasit, forklaring, hint og svaralternativ, i tillegg til stikkprøvane i punkt 1.
4. **Figurar:** 24 SVG-figurar (6 per figurtype for `n.alg.figurmonster`, `n.alg.figuruttrykk`, `n.funk.rep` og `n.stat.misvisande`) vart viste i Chromium og sjekka for samanfløyte etikettar og alternativ tekst (`role="img"` og `aria-label` finst).

**Korleis eg kontrollerte, og kva det ikkje er.** Eg las utskrifta av kvar oppgåve (spørsmål, uttrykk, tabell eller kode, fasit og alternativ; lange tekstar var avkorta i utskrifta) og vurderte talområde, språk, om fasiten var rimeleg og om fleirvalsalternativa var skilde. Fasit rekna eg etter ved hovudrekning eller overslag for ei rekkje oppgåver (til dømes primfaktorar, prosent, brøk, funksjonsverdiar, Pytagoras-trippel og Python-utskrifter); eg rekna **ikkje** ut kvar einskild fasit på nytt. For figuroppgåver og samansette oppgåver (`n.s.*`, `n.d2.*`) vurderte eg sluttsvaret mot eit rimeleg anslag. Den eigentlege fasitkontrollen er dei uavhengige utrekningane i testane (40 000 + 61 000 + 21 797 oppgåver), ikkje lesinga mi. Funna står i `TESTRESULTAT_v9.2_B.md`.

Tal på oppgåver per type (typar som er grunnlag for «dekt», og nye typar):

| Type | Opphav | Grunnlag for «dekt» i | Stikkprøve 8./9. trinn | Dekt-kontroll | Ny type | Lest til saman |
|---|---|---|---|---|---|---|
| `10.5` | v9.1 | M09-03 | 2 | 5 | – | 7 |
| `10.6` | v9.1 | M09-03 | 2 | 5 | – | 7 |
| `11.1` | v9.1 | M07-08 | 5 | 5 | – | 10 |
| `11.2` | v9.1 | M07-08 | 5 | 5 | – | 10 |
| `11.3` | v9.1 | M07-08 | 5 | 5 | – | 10 |
| `11.5` | v9.1 | M09-10 | 9 | 5 | – | 14 |
| `11.6` | v9.1 | M09-10 | 9 | 5 | – | 14 |
| `11.7` | v9.1 | M09-10 | 9 | 5 | – | 14 |
| `12.1` | v9.1 | M10-06 | 2 | 5 | – | 7 |
| `12.2` | v9.1 | M10-06 | 2 | 5 | – | 7 |
| `12.3` | v9.1 | M10-06 | 2 | 5 | – | 7 |
| `12.4` | v9.1 | M10-06 | 2 | 5 | – | 7 |
| `12.5` | v9.1 | M10-06 | 0 | 5 | – | 5 |
| `12.6` | v9.1 | M10-06 | 5 | 5 | – | 10 |
| `12.8` | v9.1 | M10-06 | 0 | 5 | – | 5 |
| `15.4` | v9.1 | M09-10 | 9 | 5 | – | 14 |
| `15.5` | v9.1 | M09-10 | 3 | 5 | – | 8 |
| `7.2` | v9.1 | M10-01 | 5 | 5 | – | 10 |
| `7.3` | v9.1 | M10-01 | 5 | 5 | – | 10 |
| `7.4` | v9.1 | M10-01 | 5 | 5 | – | 10 |
| `7.5` | v9.1 | M10-01 | 4 | 5 | – | 9 |
| `7.6` | v9.1 | M10-01 | 4 | 5 | – | 9 |
| `7.7` | v9.1 | M10-01 | 4 | 5 | – | 9 |
| `7.8` | v9.1 | M10-01 | 2 | 5 | – | 7 |
| `8.1` | v9.1 | M07-05 | 5 | 5 | – | 10 |
| `8.2` | v9.1 | M07-05 | 5 | 5 | – | 10 |
| `8.3` | v9.1 | M07-05 | 4 | 5 | – | 9 |
| `8.6` | v9.1 | M08-07 | 4 | 5 | – | 9 |
| `8.8` | v9.1 | M07-05 | 4 | 5 | – | 9 |
| `9.3` | v9.1 | M10-05 | 5 | 5 | – | 10 |
| `9.7` | v9.1 | M10-05 | 2 | 5 | – | 7 |
| `n.alg.figurmonster` | ny | – | 4 | – | 8 | 12 |
| `n.alg.figuruttrykk` | ny | – | 4 | – | 8 | 12 |
| `n.d2.prisvekst` | v9.1 | M10-06 | 0 | 5 | – | 5 |
| `n.funk.eksptabell` | v9.1 | M10-06 | 0 | 5 | – | 5 |
| `n.funk.grafles` | v9.1 | M10-05 | 5 | 5 | – | 10 |
| `n.funk.grafuttrykk` | flytta | M10-05 | 4 | 5 | – | 9 |
| `n.funk.lineartilbod` | ny | – | 3 | – | 8 | 11 |
| `n.funk.rep` | ny | – | 3 | – | 8 | 11 |
| `n.geo.endreforut` | ny | – | 1 | – | 8 | 9 |
| `n.geo.figureigenskap` | ny | – | 1 | – | 8 | 9 |
| `n.geo.formlikfig` | v9.1 | M09-03 | 3 | 5 | – | 8 |
| `n.geo.kongruens` | ny | – | 2 | – | 8 | 10 |
| `n.geo.pytfig` | v9.1 | M09-03 | 1 | 5 | – | 6 |
| `n.geo.skyggefig` | v9.1 | M09-03 | 3 | 5 | – | 8 |
| `n.geo.trekanttype` | ny | – | 1 | – | 8 | 9 |
| `n.geo.trekantulik` | ny | – | 1 | – | 8 | 9 |
| `n.prog.feil` | v9.1 | M10-11 | 2 | 5 | – | 7 |
| `n.prog.forbetre` | ny | – | 6 | – | 8 | 14 |
| `n.prog.nestla` | v9.1 | M10-11 | 0 | 5 | – | 5 |
| `n.prog.sannsyn` | ny | – | 2 | – | 8 | 10 |
| `n.prog.simuler` | v9.1 | M10-11 | 2 | 5 | – | 7 |
| `n.reg.eigenskap` | ny | – | 2 | – | 8 | 10 |
| `n.reg.hovud` | ny | – | 2 | – | 8 | 10 |
| `n.s.formlik` | v9.1 | M09-03 | 2 | 5 | – | 7 |
| `n.s.geometri` | v9.1 | M09-03 | 1 | 5 | – | 6 |
| `n.s.program` | v9.1 | M10-11 | 0 | 5 | – | 5 |
| `n.s.sannsyn` | v9.1 | M09-10 | 3 | 5 | – | 8 |
| `n.s.vekst` | v9.1 | M10-06 | 0 | 5 | – | 5 |
| `n.stat.misvisande` | ny | – | 1 | – | 8 | 9 |
| `n.stat.synspunkt` | ny | – | 1 | – | 8 | 9 |
| `n.stat.velsentral` | v9.1 | M07-08 | 3 | 5 | – | 8 |
| `n.tal.primbrok` | ny | – | 2 | – | 8 | 10 |
| `n.ulik.tekst` | v9.1 | M08-07 | 3 | 5 | – | 8 |
| `n.ulik.test` | v9.1 | M08-07 | 3 | 5 | – | 8 |
| `p.alg.forenkle` | v9.1 | M10-01 | 4 | 5 | – | 9 |
| `p.alg.monster` | v9.1 | M10-01 | 4 | 5 | – | 9 |
| `p.alg.parentes` | v9.1 | M10-01 | 4 | 5 | – | 9 |
| `p.funk.eksp` | v9.1 | M10-06 | 6 | 5 | – | 11 |
| `p.funk.gjfart` | v9.1 | M10-05 | 2 | 5 | – | 7 |
| `p.funk.likning` | v9.1 | M10-05 | 2 | 5 | – | 7 |
| `p.funk.stig` | v9.1 | M10-05 | 2 | 5 | – | 7 |
| `p.funk.vekstkalk` | v9.1 | M10-06 | 0 | 5 | – | 5 |
| `p.geo.formlik` | v9.1 | M09-03 | 3 | 5 | – | 8 |
| `p.geo.pyt` | v9.1 | M09-03 | 1 | 5 | – | 6 |
| `p.likn.ulik` | v9.1 | M08-07 | 3 | 5 | – | 8 |
| `p.prog.funk` | v9.1 | M10-11 | 3 | 5 | – | 8 |
| `p.prog.if` | v9.1 | M10-11 | 7 | 5 | – | 12 |
| `p.prog.lokke` | v9.1 | M10-11 | 8 | 5 | – | 13 |
| `p.prog.var` | v9.1 | M10-11 | 8 | 5 | – | 13 |
| `p.prog.while` | v9.1 | M10-11 | 0 | 5 | – | 5 |
| `p.sanns.enkel` | v9.1 | M09-10 | 9 | 5 | – | 14 |
| `p.sanns.forventa` | v9.1 | M09-10 | 3 | 5 | – | 8 |
| `p.sanns.komb` | v9.1 | M09-10 | 3 | 5 | – | 8 |
| `p.sanns.terningar` | v9.1 | M09-10 | 3 | 5 | – | 8 |
| `p.stat.sentral` | v9.1 | M07-08 | 4 | 5 | – | 9 |

Sum: stikkprøvane gir 900 oppgåver fordelt på alle typar (279 av dei på typane i tabellen), dekt-kontrollen 350 og nye typar 128.

## 7. Avgrensingar

- Kolonna «Vurdering før B» for 8. og 9. trinn er ikkje rekna på nytt i B2; ho er teken frå B1.
- Eg las ikkje kvar type i heile poolen (sjå punkt 6). Typar som ikkje står i tabellen i punkt 6 fekk berre stikkprøvane frå punkt 6.1 (kvar type 1–15 oppgåver); for desse bygger «delvis»-vurderinga på typenamna, koplinga og at typane låg i poolen.
- «Delvis, avgrensa av mediet» er ei fagleg vurdering. Ho er ikkje kalibrert mot elevar eller fagfellevurdert.
- Opphav for dei 21 måla etter 8. og 9. trinn er ikkje kontrollert ordrett mot udir.no.
- Appen kan berre dokumentere dei delane av måla som kan øvast i ein app.
