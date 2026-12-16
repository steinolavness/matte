# OVERLEVERING – Mattesveip v9.0, økt 4a (mållister, kopling og dekningsplan)

Dato: 15.12.2026 · Utgangspunkt: resultatet frå økt 3 (16 appfiler + README.md + OVERLEVERING.md frå økt 3) · Krav: dokumentasjon/FELLES_KRAV_v9.0.md (del A) og del B i startmeldinga for 4a.

**Status: Port 4a er grøn. Dekningsplanen (seksjon 7) ventar på godkjenning før økt 4b.** Det er ikkje laga nokon generatorar.

## 1. Kva som er gjort

| Steg | Innhald | Status |
|---|---|---|
| B0.1 | Oppstart etter A1, baseline | Ferdig (sjå 2 og avvik 1–2) |
| B0.2 | dokumentasjon/FELLES_KRAV_v9.0.md med heile del A ordrett | Ferdig |
| B0.3 | Kjeldene kopierte til dokumentasjon/kjelder/ | Ferdig |
| B0.4 | Kontroll av MAT01-06.pdf | Ferdig: 11 mål på s. 12 og 11 mål på s. 15–16. Alle 22 måla i A4 har same innhald som bokmålsteksten. Forskjellane følgjer berre av nynorsk (til dømes hensiktsmessige → formålstjenlege, ligning → likning, gjøre → gjere) |
| B1.1 | KOMPETANSEMAAL erstatta med A4, feltet opphav på kvart mål | Ferdig |
| B1.2 | kontroll7, kontroll10, verifisert7, verifisert10 | Ferdig (i tillegg er verifisert = true og hentaDato = 2026-12-15) |
| B1.3 | Mapping og migrering | Ferdig: milepælsregisteret lagrar mål-ID-ar. Det har no ei idempotent migrering med test (sjå 4) |
| B1.4 | Kopling av typar som finst, til alle 22 måla | Ferdig (sjå 6) |
| B1.5 | Mål utan typar | M07-08, M07-09 og M07-11 er merkte «Ikkje dekt i appen enno. Kjem i v9.0.» |
| B1.6 | Kjeldetekst og fjerning av tekst om ufullstendig liste | Ferdig (sjå 5) |
| B1.7 | Testar | Ferdig (sjå 3) |
| B1.8 | Einingstestar, e2e v9b og ui | Grøne (sjå 2) |
| B2 | Dekningsplan | Ferdig (sjå 7) |

## 2. Testresultat

### Målt i denne økta

| Test | Kommando | Resultat |
|---|---|---|
| Baseline (før endringar) | TZ=Europe/Oslo node tests/tests.js | **1 630 bestått, 0 feila** |
| Einingstestar (etter endringar) | TZ=Europe/Oslo node tests/tests.js | **1 680 bestått, 0 feila** |
| Delsett V9-C (etter siste README-endring) | node tests/tests.js v9c | **80 bestått, 0 feila** |
| e2e v9b | python tests/e2e.py v9b | **94 bestått, 0 feila** |
| e2e ui | python tests/e2e.py ui | **123 bestått, 0 feila** |

Baseline vart 1 630, ikkje 1 628 som venta. Grunnen er at LICENSE og NOTICE.md låg i rota denne gongen (sjå avvik 2). Dermed blei to kontrollar køyrde som tidlegare var «ikkje køyrd». Fire kontrollar er framleis ikkje køyrde, både før og etter endringane: ikona (ikkje lasta opp), den fulle VANSKEKART-kontrollen (ligg i v9v) og UI-kontrollar som ligg i e2e.

### Overført frå tidlegare økter (ikkje målt i 4a)

Følgjande er tal frå økt 3: e2e alle, eining (114/0), mutasjon (10/10), simulering9 og tusen. 4a har ikkje endra generatorar, VANSKEKART, utval eller UI-flyt. Endringane i ui.js er at merknaden om ufullstendig kontroll er fjerna og ein kommentar er lagd til. Desse testane er difor ikkje køyrde på nytt.

## 3. Testar lagde til eller endra (B1.7)

Nye testgrupper i tests.js (køyrde av `node tests/tests.js` og `node tests/tests.js v9c`):

- **V9-C1 kompetansemål:** Testen kontrollerer at begge trinn har 11 mål, og at ID, rekkjefølgje, ordlyd og opphav er identiske med fixturen `MAAL_A4` (A4). Han kontrollerer òg at kontroll7 og kontroll10 er nøyaktig som i B1.2, at verifisert7, verifisert10 og verifisert er true, at kjeldeteksten er ordrett, og at merknad7 er fjerna.
- **V9-4a kjeldetekst:** Kjeldeteksten skal stå i Om appen på 7. og 10. trinn, i regelboka og i README. Testen kontrollerer at Om appen, regelboka og README ikkje har tekst om ufullstendig liste. Han kontrollerer òg at appkoden ikkje inneheld slik synleg tekst.
- **V9-4a kopling for alle 22 mål:** Kvart mål skal ha kopling eller vere merkt «Ikkje dekt i appen enno» med «Kjem i v9.0». Koplinga skal ha nøyaktig 22 mål, og validerKopling og validerAK7 skal vere grøne. Typar med innhald som ikkje lenger står i læreplanen, skal vere behaldne.
- **V9-4a migrering:** Testen kontrollerer mappinga etter A4 (høgaste rang vinn), at migreringa er idempotent etter to og tre køyringar, at inndata ikkje blir endra (tolerer avbrot), at ID-ar for 7. trinn ikkje blir endra, og at mappinga er fullstendig.

### Rettingar (endra testforventningar)

| # | Test | Endring | Grunngjeving |
|---|---|---|---|
| R1 | «10 mål etter 10. trinn» (to stader) | 10 → 11 | A4: 11 mål etter 10. trinn |
| R2 | «M10-07 er ikkje vurderbart» | Kontrollerer no at M10-08 er «delvis» | Gammal M10-07 er ny M10-08. A5.4/A5.5: budsjettdelen kan prøvast, så «nei» er ikkje lov |
| R3 | «mål som ikkje kan vurderast» / «mål utan vurderbarheit får aldri talskår» | Bruker ein mellombels mutasjon (M10-08 → «nei») | Ingen mål etter 10. trinn er «nei» lenger. Kodestien blir framleis testa |
| R4 | Konsistens type/kapittel/mål med p.alg.kvadset, og måloppnåingstestar med 13.1/13.4 | M10-01 → M10-02; den delvise typen 13.4 → 14.5 | Kvadratsetningane høyrer no til M10-02 (A4-mappinga). 14.5 er den delvis kopla typen på M10-02 |
| R5 | «sju mål etter 7. trinn», «alle sju mål er kopla», ID-mønster M07-0[1-7] | 11 mål, M07-01–M07-11 | A4 |
| R6 | V9-C1 med fixturen UDIR_KV1026_20261215 (sju mål) og kontroll7.url/ordrett/merknad7 | Erstatta av MAAL_A4 (22 mål med opphav) og kontroll7/kontroll10 etter B1.2 | B1.7: testar som krev 7/10 mål, gamle måltekstar eller merknad om ufullstendig liste, skal erstattast |
| R7 | «kvart mål har minst éin direkte kopla type» (7. trinn) | Unnatak for mål med «Kjem i v9.0» | M07-08, M07-09 og M07-11 har ingen typar før 4b, og M07-10 har berre delvise typar. Unnataket er mellombels. **4b skal tømme lista** |
| R8 | «kapitla dekkjer til saman alle måla etter 7. trinn» | Mål merkte «Ikkje dekt i appen enno» er unnatekne | Same grunn som R7. Unnataket er mellombels til 4b |
| R9 | AK19 «minst éin type på B eller C» per mål | Godtek grunngjeving med «Kjem i v9.0» | AK19 seier «eller er grunngjeve». Gjeld no berre M10-08 (berre p.oko.budsjett, som ikkje er kladdefri). Mellombels til 4c |
| R10 | Levande døme «maal» i regelboka | «Ikkje vurderbart i appen» → «Ikkje prøvd» | Dømet viser no M10-08 (tidlegare M10-07), som er delvis vurderbart |
| R11 | Samla indikator [9, 9] | [11, 11] | 11 mål, alle vurderbare |
| R12 | Repetisjon frå 7. trinn og «måloppnåing på 7. trinn: sju mål» | 11 mål; mål med vurderbar «nei» er unnatekne frå «Ikkje prøvd» | Tre mål er førebels «Ikkje dekt i appen enno» og får status «Ikkje vurderbart». Ingen får talskår |
| R13 | «alle sju mål er vurderbare med data» | Talet på mål som ikkje er «nei» | Same grunn som R12 |
| R14 | Forbodne formuleringar (/offisiell/i) | Har lagt til unntaka «den offisielle bokmålsomsetjinga» og «offisiell nynorsk tekst» | Kjeldeteksten og opphavsdefinisjonen i A4 er bindande |
| R15 | e2e ui: «Om appen: synleg merknad om læreplankontroll» | Kontrollerer no at kjeldeteksten står der, og at merknaden ikkje gjer det | B1.6: merknaden skal fjernast |

## 4. Mål-ID-ar i lagra data (B1.3)

Lagra data som viser til mål-ID-ar:

- **Ja: milepælsregisteret** (`S.trinn[k].milepael.status`, òg i kopiformat 13 og det gamle `matte.v8.milepael`). Status per mål blir brukt for at same melding ikkje skal kome to gonger.
- **Nei:** feilSkjult, sisteTips, repetisjonsminnet (sett), parkert og loggen bruker type-ID-ar. Rapportval blir ikkje lagra med mål-ID-ar.

**Migrering:** `migrerMaalStatus()` blir kalla frå `reinsMilepael()` i js/tilstand.js. Eit register utan feltet `mv` har gamle ID-ar, og M10-nøklane blir mappa etter `MAALMAPPING10` (A4). Når to gamle ID-ar blir slått saman til éin ny, vinn høgaste rang, slik at gamle milepælsmeldingar ikkje kjem att. Registeret får `mv: 2`, og eit register med `mv: 2` blir ikkje endra (idempotent). Funksjonen er rein: inndata blir ikkje endra, og resultatet blir lagra først saman med resten av tilstanden. Eit avbrot gir difor uendra lagra data, og migreringa køyrer på nytt neste gong (AK10). Nøklar for 7. trinn og kapittel blir ikkje endra. Det er ingen ny schemaversjon.

## 5. Kjeldetekst (B1.6)

- **Om appen** (seksjonen Læreplanen): kjeldeteksten frå A4, kva tid læreplanen gjeld frå, og kontrolldatoen for mållista på trinnet. Merknad7 og varselet «ikkje fullt kontrollerte mot Udir» er fjerna.
- **Regelboka:** kjeldeteksten står i feltet Kjelde i regelen «Måloppnåing per kompetansemål».
- **Rapport:** kjeldeteksten står i Vedlegg A (Om appen), som alltid følgjer med rapporten.
- **README:** under Læreplanen, med 11 + 11 mål. All tekst om ufullstendig liste er fjerna.

*Tvilstilfelle:* A4 seier «éin gong i Om appen og éin gong i rapporten», medan B1.6 (høgare prioritet) krev kjeldeteksten òg i regelboka. Om appen viser heile regelboka som ein eigen seksjon. Teksten står difor to gonger i Om appen og i rapportvedlegget: éin gong under Læreplanen og éin gong i regelboka. Eg valde å følgje B1.6. Alternativet er å ta kjeldeteksten ut av regelboka.

## 6. Kopling etter 4a (B1.4)

Vekt 1 = direkte, 0,5 = delvis. «Kladdefri» = vanskegradene typen har i VANSKEKART for trinnet; «–» = kladdtype (ingen vanskegrad).

| Mål | Vurderbar | Typar | Vekt 1 | Kladdefrie | Merknad |
|---|---|---|---|---|---|
| M07-01 | delvis | 7 | 6 | 7 | Uendra |
| M07-02 | delvis | 21 | 16 | 19 | Uendra |
| M07-03 | delvis | 6 | 6 | 6 | Uendra |
| M07-04 | delvis | 4 | 3 | 4 | Uendra |
| M07-05 | ja | 4 | 4 | 4 | Uendra |
| M07-06 | delvis | 3 | 3 | 2 | Uendra |
| M07-07 | delvis | 1 | 1 | 1 | **Under A5** (berre 8.6) |
| M07-08 | nei | 0 | 0 | 0 | Ikkje dekt i appen enno. Kjem i v9.0 |
| M07-09 | nei | 0 | 0 | 0 | Ikkje dekt i appen enno. Kjem i v9.0 |
| M07-10 | delvis | 2 | 0 | 2 | p.tal.avrund (0,5) og 2.7 (0,5). Kjem i v9.0 |
| M07-11 | nei | 0 | 0 | 0 | Ikkje dekt i appen enno. Kjem i v9.0 |
| M10-01 | ja | 17 | 10 | 15 | Algebrakapittelet (h5) er no direkte kopla. p.alg.polyprod: 0,5 (polynommultiplikasjon) |
| M10-02 | delvis | 12 | 11 | 10 | Kvadratsetningane frå gammal M10-01. n.alg.kvadtal er no direkte (reknestrategi) |
| M10-03 | delvis | 7 | 7 | 2 | Uendra |
| M10-04 | delvis | 8 | 7 | 5 | Frå gammal M10-02. Brøkfunksjonar manglar. Kjem i v9.0 |
| M10-05 | ja | 12 | 7 | 8 | Frå gammal M10-04. Gjennomsnittsfart (n.funk.endringtabell, n.s.gjfart): 0,5 |
| M10-06 | ja | 14 | 12 | 9 | Frå gammal M10-05 |
| M10-07 | delvis | 13 | 10 | 5 | Frå gammal M10-06. Kredittkjøp manglar. Kjem i v9.0 |
| M10-08 | delvis | 1 | 0 | 0 | Frå gammal M10-07 («nei» → «delvis», A5.4). Kjem i v9.0 |
| M10-09 | delvis | 16 | 10 | 9 | Gammal M10-08 og M10-09 slått saman |
| M10-10 | delvis | 7 | 5 | 1 | Utforskande programtypar (vekst, rekkjer, algoritmar, datasett) |
| M10-11 | ja | 11 | 9 | 3 | Lese og forklare Python-kode |

STOTTE_KAPITTEL-tekstane viser no til dei nye ID-ane. Ingen type er fjerna. Ingen type har endra fraTrinn.

## 7. Dekningsplan (B2) – ventar på godkjenning

Kontrollerte avvik frå den førebelse analysen:

- **M07-08:** Typane 11.1, 11.2, 11.3 og p.stat.sentral finst, men har fraTrinn 10. Dei må opnast for 7. trinn og gjennom kvalitetsporten og VANSKEKART for 7.
- **M07-09:** Det same gjeld n.stat.soyle og p.stat.sektor. p.stat.frekvens er ein kladdtype på 10. trinn og blir ikkje opna.
- **M07-10:** p.oko.einingspris og 16.5 er kladdtypar på 10. trinn og har fraTrinn 10. Dei blir ikkje brukte på 7. trinn. I staden er p.tal.avrund og 2.7 kopla med vekt 0,5.
- **M07-07:** Den førebelse analysen nemnde ikkje dette målet, men det oppfyller ikkje A5: det har berre éin type.
- **M10-09:** Målet er dekt. Analysen stemmer.

### 7.1 Mål for mål

**M07-01 til M07-06** er dekte etter A5 og treng ingen nye typar.

| Mål | Delkompetansar | Typar som finst (ID, vekt, kladdefri) | Vurderbar | Dekt |
|---|---|---|---|---|
| M07-01 | representere prosent; omsetje brøk/desimaltal/prosent; (teikning, konkret) | 3.4 (1, BC), 3.5 (1, AB), p.brok.konv (1, AB), 5.1 (1, AB), 5.2 (1, AB), 5.5 (1, BC), p.pros.del (0,5, BC) | delvis: teikning og konkret kan ikkje prøvast | Ja |
| M07-02 | hovudrekning og skriftleg rekning med brøk, desimaltal og prosent; (forklare strategiar) | 21 typar, mellom dei 2.2–2.7, 4.1–4.3, p.brok.pm, 3.6, p.brok.del, 5.3, 5.4, p.pros.del (alle 1, kladdefrie) | delvis: munnleg forklaring | Ja |
| M07-03 | rekne, samanlikne og bruke negative tal praktisk og teoretisk | 1.1 (1, A), 1.2 (1, AB), 1.3 (1, BC), 1.4 (1, A), 1.7 (1, ABC), p.tal.neg (1, AB) | delvis: eiga utforsking | Ja |
| M07-04 | bruke reknerekkjefølgje; løyse samansette uttrykk; (lage uttrykk) | 1.5 (1, BC), 1.6 (1, BC), p.tal.rekkje (1, C), 2.7 (0,5, ABC) | delvis | Ja |
| M07-05 | løyse likningar med ulike strategiar; kontrollere løysingar | 8.1 (1, A), 8.2 (1, A), 8.3 (1, BC), 8.8 (1, BC) | ja | Ja |
| M07-06 | løyse problem med likningar; (formulere eigne problem) | 8.7 (1, BC), p.likn.tekst (1, BC), n.s.likning (1, –) | delvis | Ja (2 kladdefrie) |

**M07-07 – ulikskapar.** Delkompetansar: løyse enkle ulikskapar; teste om eit tal er ei løysing; løyse ulikskapar frå tekst; forklare løysingar (delvis med fleirval); teikning og konkret (kan ikkje prøvast). Finst: 8.6 (1, AB). Vurderbar: delvis.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.ulik.test | Er talet ei løysing? | h6 | 1 | 7 | ja | A, B, C | Er x = 4 ei løysing av 3x − 2 < 12? → Ja (3 · 4 − 2 = 10). · Kva tal er ei løysing av x + 5 > 12: 6, 7 eller 8? → 8. · Er x = 5 ei løysing av 2x ≥ 10? → Ja (10 ≥ 10) |
| n.ulik.tekst | Ulikskap frå kvardagen | h6 | 2 | 7 | ja | B, C | Ein billett kostar 40 kr, og Ida har 240 kr. Kor mange billettar kan ho kjøpe på det meste? → 6 (40x ≤ 240). · Heisen tek maks 600 kg. Per veg 100 kg, og kvar kasse veg 50 kg. Kor mange kasser kan vere med? → 10. · Ein tilhengar tek maks 300 kg, og kvar sekk veg 30 kg. Kor mange sekker? → 10 |

Etter planen: 3 typar, 3 med vekt 1 og 3 kladdefrie på minst to vanskegrader. **Dekt.**

**M07-08 – sentralmål.** Delkompetansar: rekne gjennomsnitt, median og typetal i eigne og andre sine datasett; velje formålstjenleg sentralmål. Finst (fraTrinn 10, skal opnast for 7): 11.1 (B på 10), 11.2 (A), 11.3 (A), p.stat.sentral (AB), alle nivå 1. Vurderbar: ja.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.stat.velsentral | Velje sentralmål | v4 | 2 | 7 | ja | B, C | Lønningane i ei lita bedrift er 30, 32, 35, 36 og 300 tusen kr. Kva sentralmål gir best bilete av ei vanleg lønn? → Median (det eine store talet dreg opp gjennomsnittet). · Ein skobutikk vil vite kva storleik dei skal kjøpe inn mest av. Kva sentralmål passar? → Typetal. · Fem prøveresultat utan ekstreme verdiar: kva sentralmål bruker alle tala? → Gjennomsnitt |

Etter planen: 5 typar, alle med vekt 1. Opnar ein typane, blir kapittelet v4 synleg på 7. trinn. **Dekt** dersom dei opna typane består kvalitetsporten for 7. trinn. Viss ikkje, får dei trinnvariant i GEN7, slik at generatoren for 10. trinn er uendra (AK9).

**M07-09 – data i tabellar og diagram.** Delkompetansar: logge og sortere data (rådata → frekvens); lese av tabellar og diagram; presentere data og forklare valet av framstilling (val med fleirval; sjølve teikninga kan ikkje prøvast). Finst (skal opnast for 7): n.stat.soyle (1, A), p.stat.sektor (B; vekt 0,5, sidan relativ frekvens går lenger enn målet). Vurderbar: delvis.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.stat.sorter | Sortere og telje data | v4 | 1 | 7 | ja | A, B | Ti elevar svarte: eple, banan, eple, pære, eple, banan, eple, pære, banan, eple. Kor mange svarte eple? → 5. · Sorter 7, 3, 9, 3, 5 frå minst til størst. Kva tal står i midten? → 5. · Kva frukt fekk færrast stemmer? → Pære (2) |
| n.stat.framstilling | Velje framstilling | v4 | 2 | 7 | ja | B, C | Du vil vise korleis temperaturen endra seg time for time. Kva passar best? → Linjediagram. · Du vil vise kor stor del av klassen som går, syklar og tek buss. → Sektordiagram. · Du vil samanlikne kor mange bøker fem klassar har lese. → Søylediagram |

Etter planen: 4 typar, 3 med vekt 1 og 4 kladdefrie. **Dekt.**

**M07-10 – overslag og vurdering i økonomi.** Delkompetansar: estimere og gjere overslag; forklare tenkjemåtar; vurdere kritisk eigne og andre sine løysingar og modellar i kjøpssituasjonar. Finst: p.tal.avrund (0,5, ABC), 2.7 (0,5, ABC). Vurderbar: delvis (munnleg forklaring kan ikkje prøvast).

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.oko.overslag | Overslag i butikken | h1 | 1 | 7 | ja | A, B | Tre bøker kostar 98, 149 og 52 kr. Kva er det beste overslaget? → Om lag 300 kr. · Ei pakke kostar 19,90 kr. Om lag kva kostar 6 pakker? → Om lag 120 kr. · Har 200 kr nok til 4 varer à 49 kr? → Ja (om lag 200, eksakt 196) |
| n.oko.vurder | Er løysinga rimeleg? | h1 | 2 | 7 | ja | B, C | Emil seier at 4 pizzaer à 129 kr kostar 416 kr. Er det rimeleg? → Nei, overslaget er 4 · 130 = 520. · Sara skal kjøpe 5 brus à 25 kr og har 100 kr. Ho seier ho har nok. Stemmer det? → Nei, det kostar 125 kr. · Kva var feilen i Emil sin utrekning? → Han rekna 4 · 104 |
| n.oko.tilbod7 | Kva tilbod lønner seg? | h1 | 2 | 7 | ja | B, C | A: 3 for 60 kr, B: 25 kr stykket. Kva er billegast per stykk? → A (20 kr). · 2 liter til 30 kr eller 1 liter til 14 kr? → 1 liter til 14 kr (14 mot 15 kr/l). · 10 % rabatt på 300 kr eller 25 kr avslag? → 10 % (30 kr) |

Etter planen: 5 typar, 3 med vekt 1 og 5 kladdefrie. **Dekt.**

**M07-11 – programmering med data.** Delkompetansar: lese program som går gjennom ei liste eller ein tabell; føreseie resultatet (sum, teljing, største verdi); utforske kva som skjer når programmet blir endra. Finst: ingen på nivå ≤ 2 for 7. trinn. Vurderbar: delvis (å skrive eigne program kan ikkje prøvast). Alle har ≤ 8 linjer og bruker berre lister, for, if og print (A6.6). Fasiten blir kontrollert med ein uavhengig tolk.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.prog7.sum | Summere ei liste | v8 | 2 | 7 | ja | A, B | `temp = [3, -2, 5, 4]`, `s = 0`, `for t in temp: s = s + t`, `print(s)` → 10. · Same med `[10, 20, 30]` → 60. · Kva skriv programmet om `s = 0` blir `s = 5`? → 15 |
| n.prog7.tel | Telje i ei liste | v8 | 2 | 7 | ja | B, C | `svar = ["ja", "nei", "ja", "ja", "nei"]`, `n = 0`, `for s in svar: if s == "ja": n = n + 1`, `print(n)` → 3. · Tel tal over 20 i `[12, 25, 30, 8]` → 2. · Kva skriv programmet om `"ja"` blir `"nei"`? → 2 |
| n.prog7.storst | Største verdi i ein tabell | v8 | 2 | 7 | ja | B, C | `salg = [12, 30, 18, 25]`, `storst = salg[0]`, `for x in salg: if x > storst: storst = x`, `print(storst)` → 30. · Kva skriv programmet om `>` blir `<`? → 12. · Kva variabel held på den største verdien? → storst |

Etter planen: 3 typar, alle med vekt 1 og kladdefrie. Kapittelet v8 blir synleg på 7. trinn, sidan det får 3 typar. **Dekt.**

**10. trinn: M10-01, M10-02, M10-03, M10-05, M10-06, M10-09, M10-10 og M10-11** er dekte etter A5 (minst 3 typar, minst éin med vekt 1, og alle delkompetansar som kan prøvast, har typar). Seksjon 6 viser typar, vekt og vanskegrader. Delar som ikkje kan prøvast, står i grunngjevinga: digitale verktøy, munnleg forklaring og presentasjon, og eiga programmering. Ingen nye typar trengst.

**M10-04 – eigenskapar ved funksjonar.** Delkompetansar: lineære, eksponentielle, brøk- og andregradsfunksjonar (eigenskapar og samanlikning); digitale verktøy (kan ikkje prøvast). Finst: 8 typar (seksjon 6). Manglar: brøkfunksjonar. Vurderbar: delvis.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.funk.brokfunk | Brøkfunksjonar: verdiar og eigenskapar | v7 | 2 | 10 | ja | A, B, C | f(x) = 12/x. Kva er f(4)? → 3. · Kva skjer med f(x) når x blir dobla? → f(x) blir halvert. · Kva x-verdi er ikkje lov i f(x) = 6/x? → 0 |
| n.funk.omvendt | Omvendt proporsjonalitet i praksis | v7 | 2 | 10 | ja | B, C | 4 personar målar eit gjerde på 6 timar. Kor lang tid bruker 8 personar? → 3 timar. · Kva uttrykk passar: tid = 24/personar eller tid = 24 · personar? → 24/personar. · Kor mange personar trengst for 2 timar? → 12 |
| n.funk.brokgraf | Kjenne att ein brøkfunksjon | v7 | 2 | 10 | ja | A, B | Tabell x: 1, 2, 3, 6 og y: 6, 3, 2, 1. Kva funksjonstype? → Brøkfunksjon (x · y er konstant). · Kva graf kryssar aldri aksane? → y = 4/x. · Er y = 10/x stigande eller søkkande for x > 0? → Søkkande |

**M10-07 – kjøp, sal, sparing, lån og kredittkjøp.** Delkompetansar: kjøp og sal (finst); renter på sparing (finst); lån (finst); kredittkjøp (manglar); refleksjon over konsekvensar (delvis). Vurderbar: delvis.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.oko.avbetaling | Avbetaling og totalpris | v6 | 2 | 10 | ja | A, B, C | Ein TV kostar 6 000 kr kontant eller 12 · 550 kr på avbetaling. Kor mykje dyrare er avbetalinga? → 600 kr. · Med 300 kr i etableringsgebyr i tillegg? → 900 kr. · Kor mange prosent dyrare er 6 600 enn 6 000? → 10 % |
| n.oko.kreditt | Kredittkort og rente | v6 | 2 | 10 | ja | B, C | Du skuldar 2 000 kr med 2 % rente per månad. Kva er renta første månaden? → 40 kr. · Kva lån er dyrast: effektiv rente 9 % eller 25 %? → 25 %. · Kvifor er effektiv rente høgare enn nominell? → Gebyr er rekna med |
| n.oko.konsekvens | Konsekvensar av kredittkjøp | v6 | 2 | 10 | ja (tolking) | B, C | Kva skjer om du berre betaler minstebeløpet kvar månad? → Gjelda blir nedbetalt seint, og du betaler meir i renter totalt. · Kva er «kjøp no, betal seinare» eigentleg? → Ein kreditt. · Kvifor kan ein rentefri periode bli dyr? → Høg rente og gebyr etter perioden |

**M10-08 – utforskande arbeid med personleg økonomi.** Delkompetansar: planleggje (problemstilling, kva data som trengst); utføre (rekne og samanlikne alternativ); vurdere konklusjonar; presentere (kan ikkje prøvast). Finst: p.oko.budsjett (0,5, kladdtype). Vurderbar: delvis.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.oko.prosjektplan | Planleggje ei økonomiundersøking | v6 | 2 | 10 | ja | A, B | Du vil finne ut om månadskort lønner seg. Kva data treng du? → Kor mange reiser du har per månad og prisen på enkeltbillett. · Kva er ei god problemstilling? → «Kva kostar mobilbruken min per år?» · Kva bør du gjere først? → Samle inn data |
| n.oko.samanlikn | Samanlikne alternativ i personleg økonomi | v6 | 2 | 10 | ja | B, C | Abonnement A: 199 kr/mnd. B: 99 kr + 2 kr per GB over 10 GB. Du bruker 40 GB. Kva er billegast? → B (159 kr). · Kor mykje sparer du per år med B? → 480 kr. · Ved kor mange GB er A og B like dyre? → 60 GB |
| n.oko.konklusjon | Vurdere ein konklusjon | v6 | 2 | 10 | ja (tolking) | B, C | Ein elev spurde 5 venner og konkluderer med at alle ungdommar bruker 500 kr i månaden på snacks. Kva er svakheita? → Utvalet er for lite og ikkje representativt. · Kva ville gjort konklusjonen sterkare? → Fleire og meir varierte svar. · Er gjennomsnittet eller medianen best når éin brukar 3 000 kr? → Medianen |

Etter planen har M10-04, M10-07 og M10-08 minst 3 typar, minst éin med vekt 1 og alle delkompetansar som kan prøvast. **Alle 22 måla er dekte etter planen.**

### 7.2 Liste for 7. trinn (økt 4b)

**11 nye typar:** n.ulik.test, n.ulik.tekst, n.stat.velsentral, n.stat.sorter, n.stat.framstilling, n.oko.overslag, n.oko.vurder, n.oko.tilbod7, n.prog7.sum, n.prog7.tel og n.prog7.storst.

**6 typar som finst, skal opnast for 7. trinn** (fraTrinn 7 i TRINN7, utan endring av generatoren): 11.1, 11.2, 11.3, p.stat.sentral, n.stat.soyle og p.stat.sektor.

**Kan det gjerast i éi økt?** Truleg ikkje på ein forsvarleg måte. Kvar ny type krev minst 3 malar, hint, løysing, feilsvar, KLADDSKJEMA, tips, kopling og referansehashar. I tillegg må 6 typar opnast og kontrollerast mot kvalitetsporten for 7. trinn, og to kapittel (v4 og v8) blir nye på 7. trinn. Dei siste køyringane har stoppa ved mindre volum. **Tilråding:** del 4b i to:

- **4b1:** M07-07, M07-08 og M07-09 (5 nye typar og 6 typar som skal opnast).
- **4b2:** M07-10 og M07-11 (6 nye typar). Etter 4b2 skal unnataka i R7 og R8 fjernast.

### 7.3 Liste for 10. trinn (økt 4c)

**9 nye typar:** n.funk.brokfunk, n.funk.omvendt, n.funk.brokgraf, n.oko.avbetaling, n.oko.kreditt, n.oko.konsekvens, n.oko.prosjektplan, n.oko.samanlikn og n.oko.konklusjon.

**Kan det gjerast i éi økt?** Dei 9 generatorane åleine er om lag like mykje arbeid som 4b2. Saman med A7 (kladdtypar i Øv meir, med UI, logging, anbefalingar og e2e) er det for mykje til éi økt. **Tilråding:**

- **4c1:** Dei 9 typane for 10. trinn. Etter 4c1 skal unnataket i R9 fjernast.
- **4c2:** A7 (kladdtypar).

## 8. Avvik og opne punkt

1. **manifest.webmanifest vart ikkje lasta opp.** Fila er laga på nytt frå spesifikasjonen i tests.js (namn, farger, lang, start_url, scope, to ikon med «any maskable»), ikkje frå minnet. Testen «manifest etter spesifikasjon» er grøn. **Behald manifest.webmanifest frå main ved publisering.** Fila i zip-fila er berre med for at filkartet skal vere komplett.
2. **LICENSE og NOTICE.md vart laga i økta** (LICENSE etter beskjed). Begge er genererte frå appen sine eigne tekstar: `lisensTekst(JURIDISK)` og `NOTICE` i js/tekst.js. LICENSE har «Copyright (c) 2026 Utviklaren av Mattesveip», fordi `JURIDISK.rettshavar` er tom. Testane «LICENSE er uendra MIT-tekst» og «NOTICE.md ordrett J3» er grøne. Har main ein LICENSE med anna namn, skal den behaldast.
3. **RELEASE_OG_PR_v9.0.md frå økt 3 var ikkje med i opplastinga.** Ein ny versjon er skriven i 4a og gjeld for heile v9.0. Fila må oppdaterast i den siste økta.
4. **«Ordrett» i juridiske tekstar:** Vilkåra (VILKAAR i js/tekst.js) og NOTICE seier at kompetansemåla er «siterte ordrett». Det stemmer ikkje lenger fullt ut for dei 15 måla med opphav «oms». Tekstane er ikkje endra i 4a, fordi dei er juridiske tekstar med ordrett-test (J3) og tekstversjon, og ei endring kan krevje ny aksept. **Avgjerd trengst:** anten endre formuleringa i VILKAAR og NOTICE i ei seinare økt (med ny tekstVersjon), eller godta at kjeldeteksten i Om appen presiserer opphavet. README er retta.
5. Kjeldeteksten står to gonger i Om appen og i rapportvedlegget (sjå 5).
6. Ikona (icon-192.png og icon-512.png) er ikkje lasta opp og ikkje kontrollerte. Dei skal vere uendra frå main.
7. Kjelde-URL-ane per mål (kv1026 og kv14 på udir.no) er behaldne som lenkjer. Fasiten for teksten er MAT01-06.pdf (kontroll7 og kontroll10).

## 9. Filer endra i økta

| Fil | Før (byte) | Etter (byte) | Endring |
|---|---|---|---|
| js/lareplan.js | 42 610 | 45 994 | LAEREPLAN_META, OPPHAV, KOMPETANSEMAAL (22 mål), MAALMAPPING10, MAALVERSJON, KOPLING, STOTTE_KAPITTEL |
| js/tilstand.js | 83 036 | 83 835 | migrerMaalStatus, mv i reinsMilepael |
| js/tekst.js | 55 435 | 55 443 | Om appen (kjeldetekst), regelbok «maal» (døme M10-08, kjeldetekst) |
| js/ui.js | 113 493 | 113 432 | Merknaden «ikkje fullt kontrollerte mot Udir» er fjerna |
| tests/tests.js | 288 794 | 297 023 | Nye testar (3) og rettingar R1–R14 |
| tests/e2e.py | 185 040 | 185 184 | R15 |
| manifest.webmanifest | – | 482 | Laga frå testspesifikasjonen (avvik 1) |
| README.md | 5 411 | 5 394 | Læreplanen og opphav |
| LICENSE, NOTICE.md | – | ny | Genererte (avvik 2) |
| dokumentasjon/ | – | ny | FELLES_KRAV_v9.0.md, OVERLEVERING.md, REGELBOK.md, RELEASE_OG_PR_v9.0.md, kjelder/ |

Uendra: index.html, sw.js (matte-v16), tests.html, js/config.js (versjon 9.0), js/kjerne.js, js/motor.js (VANSKEKART er uendra), js/oppgaver-1.js, js/oppgaver-2.js, js/oppgaver-3.js og js/main.js. Appen har framleis 17 appfiler.

## 10. Innhald i mattep8a.zip

Listen under er henta frå `unzip -l` etter pakking og er kontrollert med `unzip -tq`.

```
Archive:  /home/claude/mattep8a.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
        0  12-15-2026 20:45   js/
    49340  12-15-2026 20:30   js/kjerne.js
   113432  12-15-2026 20:45   js/ui.js
    95129  12-15-2026 20:30   js/oppgaver-2.js
    55443  12-15-2026 20:43   js/tekst.js
    97308  12-15-2026 20:30   js/motor.js
    45994  12-15-2026 20:45   js/lareplan.js
     1307  12-15-2026 20:30   js/main.js
   138357  12-15-2026 20:30   js/oppgaver-3.js
     5655  12-15-2026 20:30   js/config.js
    56725  12-15-2026 20:30   js/oppgaver-1.js
    83835  12-15-2026 20:43   js/tilstand.js
        0  12-15-2026 20:30   tests/
   185184  12-15-2026 20:45   tests/e2e.py
   297023  12-15-2026 20:50   tests/tests.js
     1858  12-15-2026 20:30   sw.js
        0  12-15-2026 21:01   dokumentasjon/
        0  12-15-2026 20:45   dokumentasjon/kjelder/
   117605  12-15-2026 20:45   dokumentasjon/kjelder/MAT01-06.pdf
    23480  12-15-2026 20:45   dokumentasjon/kjelder/Mattesveip v9.0 prompt.docx
    29908  12-15-2026 21:01   dokumentasjon/OVERLEVERING.md
    16270  12-15-2026 20:54   dokumentasjon/REGELBOK.md
     1841  12-15-2026 21:01   dokumentasjon/RELEASE_OG_PR_v9.0.md
    12606  12-15-2026 20:50   dokumentasjon/FELLES_KRAV_v9.0.md
     1289  12-15-2026 20:34   NOTICE.md
      482  12-15-2026 20:34   manifest.webmanifest
    28823  12-15-2026 20:30   index.html
      926  12-15-2026 20:30   tests.html
     1077  12-15-2026 20:34   LICENSE
     5394  12-15-2026 20:55   README.md
---------                     -------
  1466291                     30 files
```

## 11. Startmelding for økt 4b

```
KØYRING 4b – nye typar for 7. trinn (Mattesveip v9.0)
Opplasta: mattep8a.zip (resultatet frå økt 4a).
Dekningsplanen i dokumentasjon/OVERLEVERING.md, seksjon 7, VENTAR PÅ GODKJENNING. Start ikkje på generatorane før planen er godkjend i denne meldinga.
Godkjenning: [skriv «Dekningsplanen er godkjend» eller lista over endringar]
Omfang: [4b1: M07-07, M07-08, M07-09 (5 nye typar + opning av 11.1, 11.2, 11.3, p.stat.sentral, n.stat.soyle, p.stat.sektor) | 4b2: M07-10, M07-11 (6 nye typar)]
Les dokumentasjon/FELLES_KRAV_v9.0.md (del A gjeld uendra) og OVERLEVERING.md frå 4a.
Oppstart etter A1. Venta baseline: 1 680 bestått, 0 feila.
Krav: A5 og A6 for kvar ny type, VANSKEKART på nytt (node tests/tests.js vanskekart), kvalitetsporten for 7. trinn for opna typar (trinnvariant i GEN7 dersom tala ikkje passar; generatorane for 10. trinn skal ikkje endrast, AK9).
Etter 4b2: fjern dei mellombelse unnataka R7 og R8 i tests.js, og «Ikkje dekt i appen enno» skal ikkje finnast på 7. trinn.
Port: einingstestar 0 feila, node tests/tests.js v9v 0 feila, python tests/e2e.py v9b, v9v og ui 0 feila, simulering9 for 7. trinn utan kladdebrot.
Lever mattep8b.zip (eller mattep8b1.zip/mattep8b2.zip) etter A11, med startmelding for neste økt.
```
