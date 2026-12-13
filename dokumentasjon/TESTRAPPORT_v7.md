# Testrapport – Matematikk som gir meining v7.0

**Haldning:** Rapporten skil mellom bestått, feila, ikkje køyrd og kan ikkje testast her. Det som ikkje er køyrt, står som det. Testing på ekte Samsung Galaxy står att.

## 1. Miljø og verktøy
| Verktøy | Versjon eller status |
|---|---|
| Node.js | 24 (einingstestar, `TZ=Europe/Oslo`) |
| Chromium (Playwright) | 1228-bygg, hovudlaust (ende-til-ende) |
| Firefox, WebKit | **Ikkje installerte** – ikkje køyrd |
| qpdf, pdfinfo, pdftotext, pdftoppm | Installerte (PDF-validering) |
| Lighthouse, axe-core | **Ikkje tilgjengelege** – ikkje køyrd. Kontrast er rekna ut sjølvstendig (sjå 6) |
| Dekning | V8 blokkdekning (`NODE_V8_COVERAGE`), rekna ut med eige skript |
| Maskin | 1 CPU-kjerne. Alle løp er køyrde etter kvarandre |

## 2. Tal køyrde og beståtte per suite (siste køyring med endeleg kode)
| Suite | Bestått | Feila | Merknad |
|---|---|---|---|
| Einingstestar (Node, full) | 11 131 | 0 | Inkluderer gullstandard 204 × 50, 60 000-kort-simulering (P2), 400 tentamenar og eksamenar, 10 000 trekk adaptivt val, 10 000 kort formatfordeling |
| Ende-til-ende `alle` (einingar i nettlesar, UI, oppgradering, P3, P4) | 400 | 0 | Ikkje køyrd: oppgradering med ekte v6.1-service worker, trinnbyte 7 ↔ 10 |
| D1-revisjon (orientering, dpr, tastatur, forced-colors, treg nett, lagring, klokke, generatorfeil) | 52 | 0 | |
| 1 000 kort på rad | 10 | 0 | Sjå 5 |
| Apetest 300 s (10. trinn, det einaste opna trinnet) | 5 | 0 | Frø 41, 1 678 handlingar, 0 JS-feil, 0 blanke skjermar, 0 overflow |
| Ende-til-ende `p4` (etter siste retting) | 118 | 0 | |
| Stabilitet: einingstestar full × 5 | 5 av 5 grøne | 0 ustabile | 11 131/11 131/11 130/11 130/11 130 (éin tom kontroll vart fjerna midt i serien, sjå 7) |
| Mutasjon | 9 av 10 fanga | | Krav ≥ 8 |

## 3. Testmatrise
| Nettlesar | Skjerm | Funksjon | Status |
|---|---|---|---|
| Node 24 | – | Logikk, migrering, nøkkel, fleirval, kompetanse, adaptivt val, tips, milepælar, plan, førebuing, innsikt, måloppnåing, regelbok (parametersynk), formlar, «Om appen», rapportobjekt, dato og tid med falsk klokke | Bestått |
| Chromium | 320 × 568, 360 × 740, 360 × 800, 390 × 844, 412 × 915, 768 × 1024, liggande 800 × 360 | Velkomst, Heim, Mattesveip, Øv meir, prøver, Mine feil, øvingsark, Min kunnskap, plan, rapport, «Om appen», regelbok, Innstillingar | Bestått |
| Chromium | lys, mørk, 130 % tekst, 200 % tekst, 40-teiknsnamn, forced-colors, redusert rørsle | Ingen vassrett rulling, synleg fokus | Bestått |
| Chromium | dpr 1, 2, 3, touch | Orienteringsendring midt i økt | Bestått |
| Chromium | – | Mus, touch (CDP), piltastar, diagonalt, fling, avbrot, lang side, 200 raske navigasjonar, full tastaturnavigasjon utan mus | Bestått |
| Chromium | – | Offline: velkomst, Mattesveip, rapport og PDF | Bestått |
| Chromium | A4 | Rapport-PDF: qpdf, pdfinfo (sider, tittel utan namn), pdftotext (norske teikn, seksjonar, vedlegg), pdftoppm (alle sider) | Bestått |
| Chromium | treg 3G og 4× CPU | Første last 14,8 s, omlasting frå cache 1,1 s | Målt |
| Firefox, WebKit, Samsung Internet, Chrome på Galaxy, TalkBack | – | – | **Ikkje køyrd** (ikkje tilgjengeleg) |

## 4. Mutasjonstest (10 bevisste feil)
| Nr | Mutasjon | Resultat |
|---|---|---|
| 1 | endra terskel (godtDokFritekst 4 → 0) | **Fanga** – P2-C kompetansemodell: berre fleirval gir ikkje «Godt dokumentert» (Godt dokumentert) |
| 2 | fjerna HTML-escape i namn | **Fanga** – B migrering (T12): øydelagd profil: trygge standardverdiar, ukjende felt bevart |
| 3 | feil dato-rekning (+1 dag) | **Fanga** – B datoar og kalender: over sommartid (fekk 3, venta 2) |
| 4 | namn i negativ melding (feil-kontekst) | **Fanga** – P3-B tilbakemelding og personleg lag: namn blir nekta i negativ/nøytral-ikkje-godkjend kon |
| 5 | fjerna [hidden]{display:none!important} | **Fanga** – P3 statisk: [hidden]{display:none!important} i CSS |
| 6 | feil nøkkelnormalisering (tal ikkje sorterte) | **Fanga** – C nøkkel: kommutativ omskriving gir same nøkkel (fekk "bwmmie", venta "165x1h2") |
| 7 | fleirval med duplikat | Ikkje fanga (sjå merknad) |
| 8 | fjerna namnesletting | **Fanga** – B namnemodul og personvern (T9): «Fjern namn» slettar frå all lagring |
| 9 | tipsregel 5 → 1 | **Fanga** – P3-B tipsval: 5-regelen: ingen tips før fem nye kort (fekk {"id":"t025","kapittel":"h5","o |
| 10 | fjerna gjettekorreksjon | **Fanga** – P2-C kompetansemodell: regresjon P3: trinnfeltet k = 10 blir ikkje tolka som 10 alternativ |

**Merknad til nr. 7:** Mutasjonen fjernar kontrollen mot alternativ med same verdi, men ulik tekst. Revisjonen la til ein ny test (P4-D) som kontrollerer alle fleirvalssett. Med rett (relativ) presisjon finst ingen slike duplikat i dagens generatorar, så mutasjonen er i praksis ekvivalent. Under arbeidet vart det funne ein reell feil i same kontroll: absolutt avrunding (6 desimalar) gjorde at små tal i standardform vart rekna som like, slik at nokre sett fekk færre alternativ. Det er retta (relativ presisjon).

## 5. Kapasitet og yting
- **1 000 kort på rad** (Chromium 360 × 740): DOM 69–76 element, 70–72 eventlyttarar, heap 2,9 → 5,0 MB (følgjer loggdata), p95 19,4 ms og snitt 12,5 ms per kort (svar og nytt kort).
- **Generering:** p95 under 1 ms per oppgåve og 4,6 ms per tentamen i Node. Mellomklasse-telefon er ikkje målt.
- **Lagring ved tung bruk** (6 000 loggpostar, 300 kort): 0,89 MB (UTF-16), under grensa på 3 MB.
- **Rapportobjekt med 6 000 loggpostar:** om lag 0,2 s i Node.
- **Oppgåverom:** sjå DEKNING_v7.md.

## 6. Tilgjengelegheit
- **Kontrast** (rekna ut frå CSS-variablane, WCAG-formelen), lys og mørk modus:

| Modus | Fargepar | Kontrast |
|---|---|---|
| lys | ink på bg | 12,39 |
| lys | ink på card | 13,42 |
| lys | mut på bg | 5,37 |
| lys | mut på card | 5,82 |
| lys | pri2 på card | 7,39 |
| lys | pri2 på pril | 6,47 |
| lys | pri på card | 4,96 |
| lys | ok på okl | 5,06 |
| lys | bad på badl | 5,47 |
| lys | warn på warnl | 5,65 |
| lys | acc på accl | 5,03 |
| lys | ink på pril | 11,76 |
| lys | ink på okl | 11,84 |
| lys | ink på warnl | 12,37 |
| lys | ink på accl | 11,87 |
| lys | ink på line | 9,51 |
| lys | focus på card | 5,85 |
| lys | knapptekst kvit på pri | 4,96 |
| lys | knapptekst kvit på acc | 5,69 |
| mørk | ink på bg | 14,85 |
| mørk | ink på card | 13,04 |
| mørk | mut på bg | 8,57 |
| mørk | mut på card | 7,53 |
| mørk | pri2 på card | 9,02 |
| mørk | pri2 på pril | 7,12 |
| mørk | pri på card | 6,38 |
| mørk | ok på okl | 5,97 |
| mørk | bad på badl | 5,38 |
| mørk | warn på warnl | 6,47 |
| mørk | acc på accl | 5,76 |
| mørk | ink på pril | 10,29 |
| mørk | ink på okl | 11,32 |
| mørk | ink på warnl | 10,7 |
| mørk | ink på accl | 11,94 |
| mørk | ink på line | 7,23 |
| mørk | focus på card | 7,43 |
| mørk | knapptekst mørk på pri | 6,55 |
| mørk | knapptekst mørk på acc | 7,16 |

Alle tekstpar ≥ 4,5:1, fokus og ikon ≥ 3:1. Høgkontrast er dekt av `forced-colors`.
- Trykkflater ≥ 44 px, namn på alle kontrollar, éin `<h1>` per skjerm, `role="switch"`, `aria-live` og `lang="nn"` er testa i ende-til-ende.
- Ikkje testa: aksessibilitetsmotor (axe-core), TalkBack.

## 7. Funne og retta feil (revisjon i PROMPT 4)
| Alvor | Feil | Retting |
|---|---|---|
| Høg (test) | Tre tomme kontrollar (`or True` / `|| true`) i testane frå PROMPT 3 og 4 vart alltid godkjende | Gjort reelle eller fjerna |
| Middels | Overskrifta «Mot tentamen/eksamen» gav vassrett rulling på 320 px med 130 % tekst | `overflow-wrap:anywhere` på overskrifta |
| Middels | Fleirval: små tal i standardform vart rekna som like (absolutt avrunding) | Relativ presisjon |
| Låg | Utskrift: skjermoverskrifta kom med på rapportforsida, og tal ≥ 10 i innhaldslista vart kutta | Utskriftsstil |
| Låg | Statusmerke i utvidbare mål fekk for høg ramme | Justering |
| Låg | «1 prøver» | Eintal |
| Låg (test) | Testar venta plasshaldar for Min kunnskap og klikka feil lenkje til vilkårssida | Retta testane |
| Låg (test) | Apetesten blokkerte på `window.print()` i hovudlaus Chromium | `print` blir talt i staden i apetesten |
| Prosess | Ein `//`-kommentar i ei éinlinjes funksjon øydela motor.js i om lag 20 sekund midt i ei testkøyring | Retta. Heile ende-til-ende-suiten er køyrd på nytt etterpå (400/0) |

## 8. Dekning (V8 blokkdekning, einingstestar)
| Fil | Dekning |
|---|---|
| js/config.js | 100,0 % |
| js/kjerne.js | 86,6 % |
| js/lareplan.js | 98,2 % |
| js/motor.js | 94,8 % |
| js/oppgaver-1.js | 100,0 % |
| js/oppgaver-2.js | 99,9 % |
| js/oppgaver-3.js | 99,8 % |
| js/tekst.js | 99,4 % |
| js/tilstand.js | 85,7 % |

Mål for kjerne, motor og tilstand (≥ 80 %) er nådd. `js/ui.js` og `js/main.js` er dekte av ende-til-ende-testane, ikkje av blokkdekninga.

## 9. Kjende feil og risikoar
- Oppgradering frå ein installert v6.1-service worker er ikkje køyrd.
- Oppgåverom på nivå A for berre 26 % av typane (krav 75 %).
- Sidetal i PDF bruker `@page`-margboksar. Chrome støttar dei. Samsung Internet er ikkje kontrollert.
- 60 fps ved sveiping er ikkje målt på ekte eining.

## 10. Må testast manuelt
Sjå TESTPLAN_SAMSUNG_v7.md: Samsung Internet, Chrome på Galaxy, TalkBack, ekte touch og skjermtastatur, `input type=date`, filveljar og delingsmeny, «Lagre som PDF» på telefon, PWA-modus og tilbakegest, og oppgradering frå installert v6.1.
