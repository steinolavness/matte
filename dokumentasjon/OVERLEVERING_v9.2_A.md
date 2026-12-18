# OVERLEVERING – Mattesveip v9.2, køyring A

Dato: 17.12.2026. Utgangspunkt: publisert v9.1 (18 lause filer lasta opp). Resultat: v9.2 med støtte for 7., 8., 9. og 10. trinn. Ingenting er endra på GitHub.

## 1. Kva som er implementert

- **Fire trinn.** `TRINN.gyldige = [7, 8, 9, 10]`. Poolane er kumulative (7. ⊂ 8. ⊂ 9. ⊂ 10. trinn): 61 / 135 / 205 / 278 oppgåvetypar. Kladdefrie (med vanskegrad) og krev kladd: 58/3, 114/21, 156/49, 194/84. Typar per vanskegrad A/B/C: 7. trinn 35/49/28 (uendra), 8. trinn 64/97/47, 9. trinn 74/126/73, 10. trinn 90/153/101 (uendra).
- **Progresjonsmål for 8. og 9. trinn.** 8 mål (P08-01…P08-08) og 9 mål (P09-01…P09-09) i `PROGRESJONSMAAL`, med kopling i `KOPLING_PROGRESJON` (same vekter som for kompetansemåla: direkte 1,0, delvis 0,5). Kvart mål går mot eitt eller fleire kompetansemål etter 10. trinn (`mot`). Dei er markerte `progresjon: true`, og alle tekstar i appen seier at dei er **appens eiga tolking og ikkje offisielle kompetansemål etter 8. eller 9. trinn** (`PROGRESJON_TEKST`). Kompetansemåla etter 7. og 10. trinn (22 mål) og koplinga deira er uendra (hash-kontrollert mot v9.1).
- **Trinnstyring.** `FRA8`/`FRA9` i `js/lareplan.js` fastset første trinn per type (`TRINNKART.fraTrinn`). Typar som er 7.-trinnsstoff er uendra. `trinnOpna`, `kapittelFor` (eigne kapittelnamn for 8. og 9. trinn: `KAPITTELNAMN89`), `kapittelTips` (tips per kapittel utan stoff frå høgare trinn), `koplingTrinn`, `koplingAv`, `maalFor`, `maalAv` og `validerProgresjon` er utvida.
- **Oppgåvebank og generatorar.** Ingen nye oppgåvetypar og ingen duplikat. 8. trinn bruker trinnvariantane frå 7. trinn (`GEN7`) med litt vidare talområde (`PARAM8`, 13 typar: 3.1, 3.2, 4.2, 4.3, p.brok.pm, p.brok.del, 5.1, 5.2, 5.3, 5.4, p.pros.del, 8.2, p.likn.tekst). 9. trinn og typane som startar på 8. trinn bruker same generatorar som 10. trinn. Kvart trinn har eige frørom (`FROSALT`: 7, 8, 9 har salt, 10 har ingen). `lag(id, frø, 7|10, …)` gir identisk utdata som i v9.1 (referansehashar).
- **Vanskegrad, Sveip og Øv meir.** `VANSKEKART`, `VANSKE_UTEKNE` og `VANSKE_FALLBACK` har oppføringar for 8. og 9. trinn (generert med same regel som `byggVanskekart()`: minst 95 % av 100 frø gir oppgåve og minst 10 % unike). Sveip viser berre kladdefrie typar. Kladdtypar (21 på 8. trinn, 49 på 9. trinn) finst berre i Øv meir med infoteksten om papir og blyant. Ingen digital kladd.
- **Kompetanseanalyse.** `maaloppnaaing` gir progresjon mot progresjonsmåla på 8. og 9. trinn og repetisjon frå 7. trinn (som 10. trinn har). Min kunnskap har overskrifta «Progresjon mot kompetansemåla etter 10. trinn» og ei forklaring på 8. og 9. trinn. Rapporten har same tittel og merknad. Resultat frå eitt trinn gir ikkje måloppnåing på eit anna (loggen blir filtrert per trinn).
- **Grensesnitt.** Velkomst og Innstillingar viser fire trinn (radioknappar med piltastar, aria-live-kunngjering «Du øver no på N. trinn», trinnmerke på alle skjermar). Om appen og regelboka er trinnavhengige. Ingen nye hovudseksjonar.
- **Data.** Schema 13 med `S.trinn["7"|"8"|"9"|"10"]`. Sikkerheitskopi format 14. Sjå punkt 5.
- **Versjon.** `JURIDISK.versjon` 9.2 (`tekstVersjon` er uendra 3), cache `matte-v18`, README, manifestbeskriving og `index.html`-beskriving oppdaterte.

## 2. Filer endra frå v9.1

| Fil | Status | Linjer |
|---|---|---|
|  | endra | +1 / −1 |
|  | endra | +2 / −2 |
|  | uendra | |
|  | endra | +15 / −5 |
|  | uendra | |
|  | endra | +6 / −5 |
|  | uendra | |
|  | endra | +11 / −4 |
|  | endra | +134 / −6 |
|  | uendra | |
|  | uendra | |
|  | endra | +24 / −2 |
|  | endra | +34 / −29 |
|  | endra | +23 / −22 |
|  | endra | +24 / −20 |
|  | uendra | |
|  | endra | +230 / −35 |
|  | endra | +169 / −11 |

Nye filer: `manifest.webmanifest` (rekonstruert), `LICENSE` (rekonstruert), `dokumentasjon/DEKNING_8_9.md`, `dokumentasjon/OVERLEVERING_v9.2_A.md`, `dokumentasjon/TESTRESULTAT_v9.2_A.md`, `dokumentasjon/REFERANSEHASHAR_v9.1.json`, `dokumentasjon/START_B.md`.

## 3. Testresultat (målte)

| Kommando | Bestått | Feila | Tid |
|---|---|---|---|
| `node tests/tests.js` (v9.1 baseline, uendra kode) | 2091 | 0 | 573 s |
| `python tests/e2e.py alle` (v9.1 baseline, uendra kode) | 887 | 0 | 1126 s |
| `node tests/tests.js` (v9.2) | 2345 | 0 | 419 s |
| `node tests/tests.js v92` (v9.2, fullt) | 254 | 0 | 782 s |
| `node tests/tests.js v9v` (v9.2) | 267 | 0 | 1109 s |
| `python tests/e2e.py alle` (v9.2, inkl. v92) | 983 | 0 | 1388 s |

Alle køyringar med `TZ=Europe/Oslo`, Chromium 149 (headless). Detaljar i `TESTRESULTAT_v9.2_A.md`.

## 4. Nye og endra oppgåvetypar

- **Nye typar:** ingen. Eksisterande typar dekkjer alle progresjonsmåla.
- **Endra variantar:** `PARAM8` (13 typar, berre 8. trinn, sjå over). 7. og 10. trinn les same parametrar som før (`PARAM7` er uendra).
- **Nye trinn i poolane:** 74 typar kjem inn på 8. trinn (`FRA8`), 70 på 9. trinn (`FRA9`), 73 på 10. trinn er uendra. Dei fire økonomitypane `n.oko.avbetaling`, `n.oko.kreditt`, `n.oko.konsekvens` og `n.oko.samanlikn` (v9.1 4c1) står framleis først på 10. trinn: ein eksisterande test krev `fraTrinn` 10 for dei, og kredittkjøp er eit mål etter 10. trinn (M10-07). P09-06 er derfor avgrensa til rente, sparing og prisvurdering.

## 5. Datamigrering

- `migrerV7` går frå schema 8–12 til 13: eksisterande tilstand for 7. og 10. trinn blir berre reinsa og aldri overskriven. Trinn 8 og 9 blir opprette tomme (`tomTrinnTilstand`). Dagar på rad per trinn blir utleidde frå loggen (`k`). Loggpostar med `k` 8 eller 9 blir bevarte. Ugyldig `k` blir «ukjend» (lesen som 10).
- Idempotent (testa: migrering to gonger gir lik tilstand) og avbrotstolerant: ein delvis oppgradert tilstand (til dømes utan trinn 9) blir fullført utan tap av dei andre trinna. Alt blir skrive i éin operasjon (`lagreV7`).
- Sikkerheitskopiar: format 14 inneheld alle fire trinn. Format 8–13, inkl. v9.1 (format 13), blir lesne og oppgraderte. Kopi frå ei nyare versjon (15) blir avvist med forklaring. Førehandsvisinga viser svar per trinn.
- Repetisjonsminnet (`matte.v8.sett`) er per trinn (`t["7"|"8"|"9"|"10"]`) og treng ingen migrering.

## 6. Kjende avvik og avgrensingar

1. **GitHub var ikkje tilgjengeleg** (HTTP 403 frå sandkassa). Uendra ressursar vart ikkje henta frå `steinolavness/matte` tag `v9.1`. «v9.1-baseline» er dei 18 opplasta filene. Referansehashane for 7. og 10. trinn er målte på desse. Kontroller at dei samsvarar med tag `v9.1` før publisering.
2. **manifest.webmanifest** er laga frå spesifikasjonen i `tests/tests.js` (alle felt kontrollerte, testen «manifest etter spesifikasjon» består). Beskrivinga er endra til «… 7., 8., 9. og 10. trinn».
3. **LICENSE** er generert av `lisensTekst()` med `JURIDISK.rettshavar` tom, dvs. «Copyright (c) 2026 Utviklaren av Mattesveip». Kontroller mot LICENSE i repoet før du overskriv.
4. **Ikkje opplasta og ikkje rekonstruerte:** `icon-192.png`, `icon-512.png`, `dokumentasjon/FELLES_KRAV_v9.0.md` og andre eksisterande dokumentasjonsfiler, `.github/`. README viser til `dokumentasjon/FELLES_KRAV_v9.0.md`, som ligg i repoet.
5. **Uavhengig fasit.** 8. trinn: alle 61 typar frå 7. trinn (trinnvariantane som er endra med `PARAM8`) er kontrollerte med den uavhengige 7.-trinnskontrollen med 1 000 frø per type (61 000 oppgåver, 0 avvik). For 9. trinn og typar som startar på 8. trinn finst det ikkje ein uavhengig reknefunksjon per type: dei bruker generatorar som er uendra frå 10. trinn (ikkje «nye eller endra variantar»). Dei er kontrollerte med retteverket (1 000 frø per type), uavhengig aritmetikk (21 797 oppgåver), kladdefri-kontrollen (uavhengig, 1 000 frø per type og vanskegrad) og dei eksisterande fagtestane for 10. trinn. Ei uavhengig utrekning per type for 9. trinn er ikkje gjort.
6. **Progresjonsinndelinga** er ei fagleg grunngitt tolking, ikkje kalibrert mot elevdata og ikkje fagfellevurdert. M10-02 (kvadratsetningane) har inga eiga progresjonsrad på 8. eller 9. trinn. M10-07 (kredittkjøp) og M10-08 og M10-10 har direkte typar først på 10. trinn. Sjå `DEKNING_8_9.md`.
7. **Kapittel med få typar på ei vanskegrad** (fallback med nøytral tekst): 8. trinn h4, h7, v1, v3, v5, v6. 9. trinn v1, v3, v6, v7. Appen bruker næraste vanskegrad.
8. **TZ.** Regresjonstesten mot v9.1 (`REGR_V91`) krev `TZ=Europe/Oslo` og blir elles markert «ikkje køyrd».
9. **e2e `mutasjon`** (hører ikkje til `alle`) er ikkje køyrd. Det er heller ikkje ekte-eining-testar (Samsung-testplanen) og ekte v6.1-service worker.
10. Testen «ingen 8./9. trinn utanfor læreplanteksten» er smalna til filer utan v9.2-tekstar (sjå punkt 7 i `TESTRESULTAT_v9.2_A.md`).

## 7. Kva som står att (køyring B)

Sjå `dokumentasjon/START_B.md`: ny full køyring av alle testar, uavhengig fagleg gjennomgang av progresjonsmåla og oppgåveutvalet for 8. og 9. trinn, sluttkontroll av tekstar, README, releasenotat, GitHub-guide og `mattesveip-v9.2-B.zip`.

## 8. Manglande filer

`icon-192.png`, `icon-512.png`, `dokumentasjon/` (utanom filene frå A), `.github/`. Ingen innhald er funne på. `manifest.webmanifest` og `LICENSE` er rekonstruerte etter punkt 6.2 og 6.3.
