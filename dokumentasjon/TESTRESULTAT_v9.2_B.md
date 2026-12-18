# TESTRESULTAT – Mattesveip v9.2, økt B2

Alle køyringar med `TZ=Europe/Oslo`, Chromium (`/opt/pw-browsers/chromium-1228`, headless), Node v24, éin CPU, éin test om gongen (sekvensielt, i bakgrunnen). Kjeldefilene `js/*`, `tests/*`, `index.html`, `sw.js`, `manifest.webmanifest` og `tests.html` vart ikkje endra medan ein kommando gjekk (kontrollert med sha256 før og etter kvar køyring).

## 1. Målte resultat på den leverte koden

Kommandoane vart køyrde éin om gongen. Sjekksummen vart rekna ut rett før og rett etter kvar kommando og var lik begge gonger (ingen filer vart endra medan ein test gjekk).

| Kommando | Bestått | Feila | Tid | Sjekksum |
|---|---|---|---|---|
| `TZ=Europe/Oslo node tests/tests.js` | 2469 | 0 | 354 s | **B** (endeleg) |
| `TZ=Europe/Oslo node tests/tests.js v92` | 357 | 0 | 710 s | A |
| `TZ=Europe/Oslo node tests/tests.js v9v` | 267 | 0 | 1095 s | A |
| `TZ=Europe/Oslo python tests/e2e.py alle` | 1096 | 0 | 1601 s | **B** (endeleg) |

**To sjekksummar, éin forskjell.** Sjekksum **A** og sjekksum **B** skil seg berre på éi fil: `tests/e2e.py`. Mellom dei to vart berre éin test-synkronisering i e2e-fila endra (punkt 3, nr. 5). `v92` og `v9v` køyrer ikkje e2e-fila (dei les ho berre i den statiske lisens- og filkontrollen, som `tests.js` køyrde på nytt på sjekksum B og som er grøn). Eg køyrde difor ikkje `v92` og `v9v` på nytt etter denne éine e2e-endringa. Alle andre 16 filer er byte for byte like (sha256) i A og B. `tests.js` og `e2e alle` er køyrde på endeleg kode (B). Viss du vil ha alle fire kommandoar på nøyaktig same sjekksum, må `v92` og `v9v` køyrast ein gong til (ca. 30 min).

Samanlikna med A og B1: A (uendra kode) hadde `tests.js` 2345/0, `v92` 254/0, `v9v` 267/0 og `e2e alle` 983/0. B1 melde `tests.js` 2431/0, `v92` 319/0, `v9v` 267/0 og `e2e alle` 1003/0 (førebels tal frå eit tidlegare forsøk, rettleiande). Auken kjem av dei nye typane, nye testgrupper (V9.2-B2/B3/B4) og dei 112 nye layoutsjekkane i B1; B2 la til 6 testar i `tests.js` (fem rettingar og éin fallback-kontroll), som gir `tests.js` +6 og `v92` +1 mot B1-tala i overleveringa (v92 køyrer testgruppa med fullt utval). `v9v` er uendra (267), fordi kartet over vanskegrader ikkje er endra i innhald.

Sjekksum **B** (endeleg kode; sha256 av `index.html sw.js manifest.webmanifest tests.html js/* tests/*`):

```
6d0ad2de92a6be04334a2902401d8702f0c29c79abf219fadc6cdda491874792  index.html
73dcf55a7566b924e8cd6232026462c3c35b8e322c844a7ddcfbad9f77f35f72  js/config.js
88586e923f274ac5bf73e5ef288fbdd81d509b51f63c3999ab31ee438146b54d  js/kjerne.js
4ac8d5567dc4c619386b89fa4790f3a73345e3ff5f353a98265366668b6fb56e  js/lareplan.js
1eb3dfe467a8b8839ca1e701c09fd13f0f812350dc63f78983d0e2a288923569  js/main.js
3da87806c86733c21ab5a091719182eb5074d8bb38b2771df20fbb889206a810  js/motor.js
ecc63145447379e2c462be3238807590613f7e78350399c541c418b58f6052fd  js/oppgaver-1.js
ba3da6e126b6de39f7fb359aa9e5d1b9e5d0117cec2401d4097687f91a144753  js/oppgaver-2.js
c3f53e631064f7806a9e8b7d8be1cbf785eb49a5deddd6be511d249ab55a6c8d  js/oppgaver-3.js
da9b43e8b69896629ad63f739c8120d8d652943544a44202b8e181f68593e951  js/tekst.js
9dc5444e86fa0eed618ccfe5e4383b4434d4d3ca76503ba0e0d929a273a35715  js/tilstand.js
c7ca2a91c6b757d87f485632522b8e5306cf6bab22cbf43ab6f62a2b77da0be5  js/ui.js
f76b0c7b6b86c3dfe0fb742633dd8ecdac42b8f6f0d93e1fe8fa7d2cac171dab  manifest.webmanifest
01e4da3f293b03f78157eb006f1b2d7a758b8087bda129baeae3ef304e06e613  sw.js
14b3d967025b82503009ce6ca4d6c0fe105d6fd37b479eed2751d15511dc1f40  tests.html
785e9a9c2cff182b416396ad9b89ca54c32de41e457337b2dca7c5133ea6c78f  tests/e2e.py
b43b6930df16bc3baf9b83f3a1327d3f62653d51f08133ac3e21458aed2b0c2a  tests/tests.js
```

Sjekksum **A** er lik B bortsett frå `tests/e2e.py`, som hadde sha256 `2e1b84042f35d32dc6a7788f5dd84f6fbde22743d2ec31edcb8156cea876e968`.

`README.md`, `NOTICE.md` og `LICENSE` låg føre i endeleg form før køyringane (`tests.js` les `README.md` og `NOTICE.md`). Fila er rekna med i tilstanden som `tests.js` køyrde på. Dokumentfilene i `dokumentasjon/` blir ikkje lesne av testane.

## 2. Alle køyringar i B2 (kronologisk, inkl. mislukka)

| # | Kommando | Kode | Resultat | Tid |
|---|---|---|---|---|
| 1 | `tests.js` | B1-koden uendra | 2463 / 0 | 389 s |
| 2 | `tests.js`, `v92` | B1 + fem oppgåverettingar + 5 nye testar | 2468 / 0 (354 s); 356 / 0 (726 s) | |
| 3 | `v9v` | same | **266 / 1 feila** («VANSKEKART stemmer med generatorane») | 1141 s |
| 4 | `tests.js`, `v92`, `v9v` | + rekkjefølgje i `VANSKEKART` (`js/motor.js`) | 2468 / 0 (365 s); 356 / 0 (721 s); 267 / 0 (1117 s) | |
| 5 | `e2e alle` | same | **1094 / 2 feila** (punkt 3, nr. 2 og 3) | 1519 s |
| 6 | `e2e alle` | + to utdaterte forventningar retta i `tests/e2e.py` | **1094 / 1 feila** (AK16, punkt 3, nr. 4) | 1498 s |
| 7 | `e2e alle` | + diagnoseutskrift i AK16-testen | avbroten av meg etter få minutt (årsaka var funnen ved analyse; køyringa tel ikkje) | – |
| 8 | `tests.js`, `v92`, `v9v`, `e2e alle` | sjekksum A (AK16-forventning retta, ny kontroll i `tests.js`) | 2469 / 0 (356 s); 357 / 0 (710 s); 267 / 0 (1095 s); **1095 / 1 feila** (Galaxy S24 «Øv meir gir vanskegrad C», punkt 3, nr. 5) | 1532 s (e2e) |
| 9 | 23 isolerte køyringar av `e2e eining` (3 på uendra kode og 20 i ein kopi med berre Galaxy S24 og diagnoseutskrift, 4 av dei med to CPU-lastar) | A | 1 feila (i kopien, fyrste serie), 22 bestått | 75–207 s |
| 10 | `e2e alle`, `tests.js` | sjekksum B (synkronisering i den feilande e2e-testen) | sjå punkt 1 | sjå punkt 1 |

## 3. Feil som vart funne og retta

1. **`v9v`: «VANSKEKART stemmer med generatorane» (køyring 3).** Årsak: nøkkelrekkjefølgje. Testen samanliknar JSON-tekst; B1 hadde lagt dei nye typane sist i `VANSKEKART` for 8., 9. og 10. trinn, medan generatoren byggjer kartet i poolrekkjefølgje. Innhaldet var identisk (kontrollert nøkkel for nøkkel). Retta i produktet (tre linjer i `js/motor.js`). Kartet for 7. trinn og for v9.1-typane på 10. trinn er uendra (hashane `vz9y8s` og `ptqbff` i `tests.js` er grøne).
2. **`e2e`: «B2: vilkår versjon 3 …» (køyring 5).** Årsak: v9.1-testen forventa «Gjeldande versjon av teksten: 3». `tekstVersjon` er 4 i v9.2 (B1-avgjerd; `tests.js` forventar 4). B1 køyrde ikkje `e2e alle`. **Test retta, ikkje produktet.**
3. **`e2e`: «kladdtypar rekna i nettlesaren: 84 på 10. trinn …» (køyring 5).** Årsak: B1 auka kladdtypar på 10. trinn frå 84 til 92. `tests.js` og v9.2-delen av e2e-testen krev 92. **Test retta, ikkje produktet.** Ikkje ei svekking: same tal som B1-testane krev.
4. **`e2e`: «AK16: kortet blir logga éin gong med vanskegrada det vart laga med (B)» (køyring 6; passerte i køyring 5 og 8).** Meldinga var `['C']`. **Årsak (analyse, ikkje reprodusert i nettlesar):** på 10. trinn er kapittel v3 «Volum, overflate og einingar» «blanda» (`vanskeFallbackKapittel(10, "B")` gir v3 med `blanda: true`). `14.5` og `p.geo.volum` finst berre på vanskegrad C (`VANSKEKART`) og blir difor laga på C òg når B er vald; det er AK16-fallback-designet (uendra frå v9.1). Kontrollert i Node: av 202 kladdfrie typar på 10. trinn er det nøyaktig desse to som får ei anna vanskegrad enn B ved vald B. Testen valde det første Sveip-kortet tilfeldig og forventa alltid «B». Han feilar altså berre når éin av dei to typane kjem først, og er **flaky ved konstruksjon, ikkje ein produktfeil.** Kortet vart logga med den vanskegrada det vart laga med, slik AK16 krev. **Test retta** (forventar `vanskeForType(10, g, 'B')`) og ein deterministisk kontroll lagt til i `tests.js`. Eg har ikkje sett feilen reprodusert i nettlesar, så årsaka er påvist ved kode- og talanalyse, ikkje ved observert gjentaking.
5. **`e2e`: «Galaxy S24 (touch): Øv meir gir vanskegrad C (eller næraste i kapittelet)» (køyring 8; meldinga `['C']`, dvs. berre eitt loggført kort).** Testen svarer på kort i «Øv heile kapittelet» med ei løkke på 6 forsøk og krev minst to loggførte kort. **Observert:** feilen kom i den fulle køyringa 8 og éin gong i ein isolert diagnoseversjon (`e2e eining`, berre Galaxy S24): då stod det eit nytt, ubesvart kort (nr. 7, ein fritekstoppgåve med aktivt svarfelt) att, 6 kort var passerte og berre eitt var loggført. Dei andre 22 isolerte køyringane (inkl. 4 med to CPU-lastar) og dei to andre einingane (Galaxy Tab S9, laptop) i dei tre fulle køyringane passerte. **Ikkje påvist årsak.** Diagnoseutskrifta viste at fritekstkort normalt blir loggførte (svar «0» gir «Ikkje heilt», og kortet blir logga). **Hypotese (ikkje stadfesta):** testen svarer på kortet like etter at «Neste» er trykt og vart ikkje synkronisert med at svarfeltet er aktivt; er kortet ikkje klart, hoppar `ein_ferdig` over det utan svar, og då blir få kort loggførte. Rate: 2 feil på ca. 25 køyringar av dette testavsnittet, begge på fyrste eining (Galaxy S24). **Tiltak:** eg la til ei venting på aktivt svarfelt/alternativ (maks 4 s) før svaret blir gitt i denne løkka (`tests/e2e.py`). Assertionen er uendra. Dette er ei robustheitsendring, ikkje ei svekking, og ho er ikkje bevist å fjerne årsaka (sidan årsaka ikkje er påvist). Eg har **ikkje** funne tegn til ein produktfeil, men kan heller ikkje utelukke ein tidsavhengig feil i appen (kort som ikkje blir klare for svar). Sjå punkt 6.
6. **Fem oppgåvefeil i nye typar (fagleg gjennomgang)**, retta i `js/oppgaver-3.js`: sjå `OVERLEVERING_v9.2_B.md` og `RELEASE_NOTES_v9.2.md`.

**`A7.8` («vanskegrad C påverkar ikkje kladdtypar»)** feila ikkje i nokon e2e-køyring i B2, og heller ikkje i dei isolerte køyringane. Ingen isolerte `v91k`-køyringar var naudsynte. Han er ikkje observert som flaky i B2; den éine feilen frå eit tidlegare forsøk er framleis uforklart (punkt 6).

## 4. Funn frå den faglege gjennomgangen

Fullstendig omtale i `DEKNING_8_9.md` (punkt 5 og 6). Kort:

- **Mål mot kjelde:** 11/10/11/11 mål stemmer med `MAT01-06.pdf` s. 12–16. Meininga er lik for alle 43. Nynorsk frå udir.no: eitt forsøk, trunkert tekst utan kompetansemål, ingen fleire forsøk. Alle 21 mål etter 8. og 9. trinn har `opphav: "oms"`, og appen seier at ordlyden ikkje er kontrollert ordrett mot udir.no. `opphav` for M07/M10 er uendra frå A.
- **Oppgåvestikkprøver (lese):** 900 oppgåver (30 per kapittel; 14 kapittel på 8. trinn og 16 på 9. trinn), 350 oppgåver for «dekt»-typane (5 per type), 128 oppgåver frå dei 16 nye typane (8 per type) og 24 figurar. **Funn:** fem feil i nye typar (retta, sjå punkt 3). **Ikkje retta, v9.1-typar med utdata låst av referansehashar:** (a) `p.pot.rot` gir svar som «0,70» og «1,20» (overflødig null) og `p.geo.formlik` gir «12,00 m»; (b) tusentalsskilje er ikkje einskapleg («1664 cm³» mot «1 800 L»); (c) `p.pot.verdi` på 8. trinn har negative eksponentar (10⁻¹, 4⁻²); (d) «formålstjenleg» i M07-02/M07-08 er ein bokmålsform. Ingen feil i fasit funne i dei lesne oppgåvene.
- **Figurar (Chromium-skjermbilete, 4 figurtypar × 6):** etikettar flyt ikkje saman, stipla brikker skil seg frå heile med strek, grafar har startverdi på rutelinje, `role="img"` og `aria-label` med alle tal finst. Ingen funn.
- **Stoffutval (`FRA8`, `FRA9`):** ingen stoff står for seint. Stoff står tidleg fleire stader (sjå `DEKNING_8_9.md` punkt 5.5); ikkje retta.
- **Kladd og Sveip:** simuleringa (3 000 kort per trinn og vanskegrad, `v92`) gir 0 kladdbrot og 0 feil; `v9v` kladdfri-kontroll: 467 868 oppgåver, 468 par, 0 brot. e2e kontrollerer at Øv meir viser kladdtypar med infoteksten om papir og blyant og at Sveip ikkje gjer det. Statisk test «ingen digital kladdefunksjonalitet» er grøn. Merk: `index.html` har ubrukt CSS for `.pad`/`canvas` (ingen kode brukar han).
- **Tekstversjon 4:** sjå `OVERLEVERING_v9.2_B.md` punkt 6. Appen har ikkje ny godkjenning ved ny `tekstVersjon`; kontrollert på nytt.
- **Kontrast:** eg rekna WCAG-kontrastforhold frå CSS-variablane i `index.html` (ikkje frå rendra piksel). Lys modus: tekst på bakgrunn 12,4, tekst på kort 13,4, primærfarge på kort 5,0, hvit på primærknapp 5,0, aksent 5,7, ok 5,7, feil 6,4. Mørk modus: 5,6–14,9. Alle ≥ 4,5. Ikkje kontrollert for alle kombinasjonar i alle skjermar.

## 5. Kva som er testa (utan å ha endra noko) og kva som ikkje er det

**Dekt av testane som gjekk grøne (lese av testnamn og kode):**
- Overskriftsnivå: «nøyaktig éin h1» per skjerm i e2e (`h1_ein`).
- Namn på kontrollar og tastatur: aria-live-kunngjering «Du øver no på N. trinn», piltastar i trinnvalet, fokus på vald radioknapp, tastatur-sveip (e2e v92 og AK1).
- 320, 360 og 412 px, 130 % tekst, ingen horisontal rulling: e2e (v9.2: 16 nye typar × 3 breidder × 130 %; V9-D layout; vanskegrad-layout).
- Offline med service worker: e2e `context.set_offline(True)` etter første lasting; SW-oppdateringstest.
- Trinnbyte utan omstart: e2e AK1 (`__utanOmstart`); 7 → 8 → 9 → 10 → 7 med uendra logg, dagar, vanskegrad og milepælar (e2e v92); byte midt i oppgåve; 60 tilfeldige byte i nettlesaren; 50 tilfeldige byte med fast frø i `tests.js`.
- Datavern: oppgradering frå v9.1-data (schema 12 → 13), import av v9.1-kopi (format 13) og A-kopi/A-tilstand med `P08-xx`/`P09-xx` (V9.2-B3), eksisterande framgang på 7. og 10. trinn, rapport for alle fire trinn (PDF-kontroll med `pdftotext`/`pdfinfo` per trinn).
- Lagringsformat: schema 13, kopiformat 14 og `MAALVERSJON` 2 er uendra (testar).

**Ikkje testa av meg / ikkje dekt:** ekte skjermlesar (NVDA, VoiceOver, TalkBack); ekte einingar (Samsung-testplanen); ekte v6.1-service worker; `e2e mutasjon` (høyrer ikkje til `alle`); andre nettlesarar enn Chromium; kontrast på rendra piksel; nynorskrettskriving utover stikkprøvane eg las; mot v9.1-taggen på GitHub (HTTP 403).

## 6. Uforklarte funn

- **Øv meir-testen på Galaxy S24 (punkt 3, nr. 5)**: flaky, årsak ikkje påvist, sjå over. Ein tidsavhengig feil i appen (kort som ikkje er klare for svar like etter «Neste») er ikkje utelukka. Tilrådd: køyr `python tests/e2e.py eining` nokre gonger lokalt og på ekte eining; blir feilen sett att, skal årsaka undersøkjast i `js/ui.js` (kortbyte).
- **`A7.8`** (frå eit tidlegare forsøk, éin feil i ei full køyring): ikkje observert i B2. Årsaka til den tidlegare feilen er ikkje kjend. Han testar kladdtypar etter ei vanskegradendring og kan ha same type tilfeldig typeval-avhengnad som `AK16`, eller ha vore påverka av delt CPU, men ingen av delane er påvist.
- **`AK16`** (vanskegrada logga ved valt B): forklart (punkt 3, nr. 4), men ikkje reprodusert i nettlesar.
- Ingen andre uforklarte funn.
