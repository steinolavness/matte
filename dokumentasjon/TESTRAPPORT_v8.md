# Testrapport – Mattesveip v8.0

Miljø: Chromium headless (Playwright), Node 24, TZ=Europe/Oslo. Tala for L-nivå er frå køyring 3 del 1 (OVERLEVERING.md). Tala for etterkontrollen er frå køyring 3 del 2, etter at README, LICENSE og NOTICE.md vart laga. Appkoden er ikkje endra i del 2.

## Samandrag
| Område | Resultat |
|---|---|
| Einingar full × 3 (L) | 1206/0, 1206/0, 1206/0 |
| ui / oppgradering / p3 / p4 / p5 / a3 / d1 (L) | 123/0, 15/0, 104/0, 109/0, 127/0, 40/0, 51/0 |
| e4 sveipemotor × 3 (L) | 59/0, 58/1, 59/0 – fling-testen er **ustabil** (CDP lagar ikkje alltid gesten raskt nok, sjå under) |
| D3 layout, L-settet | 211/3 sjekkar, kjent avvik i AK1 |
| 1 000 kort | 10/0. DOM 101 → 111, lyttarar 80 → 80, heap 3,98 → 5,04 MB, p95 28,6 ms |
| Apetest 300 s | 7/0, 1 464 handlingar, ingen dobbeltlogging |
| Mutasjon | 7 av 8 i hovudkøyringa, 8 av 8 etter testforbetring (krav ≥ 7) |
| Tomme testar (F2) | Ingen funne |
| Etterkontroll del 2 | Sjå eige avsnitt nedst |

## Layout per eining (D3, L-settet, 789 kort per køyring)
| Skjerm | 100 % | 130 % |
|---|---|---|
| 360×640 | 789/789 | 789/789 |
| 360×700 | 789/789 | 789/789 |
| 360×780 | 789/789 | 789/789 |
| 384×760 | 789/789 | 789/789 |
| 412×820 | 789/789 | 789/789 |
| 412×892 | 789/789 | 789/789 |
| 640×300 | **779/789** | **772/789** |
| 780×360 | 789/789 | 789/789 |
| 800×1180 | 789/789 | 789/789 |
| 892×340 | 789/789 | **788/789** |
| 1280×600 | 789/789 | 789/789 |
| 1280×680 | 789/789 | 789/789 |
| 1280×700 | 789/789 | 789/789 |
| 1366×650 | 789/789 | 789/789 |
| 1440×780 | 789/789 | 789/789 |
| 200 %: 360×700 og 1280×680 | sida rullar ikkje (789/789) | – |

Kjelde: avvika og 200 %-tala er oppgitte i OVERLEVERING.md frå del 1. Dei andre cellene er utleidde av at berre desse avvika er rapporterte. Råfila `d3-layout.json` var ikkje lasta opp i del 2 og ligg ikkje i denne pakken. Merk: OVERLEVERING.md frå del 1 seier «30 av 32» køyringar utan avvik, men listar tre køyringar under 789. Tabellen følgjer lista.

**Kjent avvik (AK1):** Korta som ikkje får plass, bruker naudrulling inne i kortet. 640×300: p.stat.frekvens, 16.1, 16.5 og p.oko.budsjett, med 130 % òg n.prog.algoritme og n.prog.feil. 892×340 med 130 %: p.stat.frekvens. Typane er 10.-trinnstypar som skal vere bit for bit uendra (AK10), så teksten er ikkje korta. Utviklaren må avgjere om naudrulling på svært låge skjermar er akseptabelt.

## Ytelse (fps under drag, rAF, 6 sakte drag)
| Tilstand | p95 frametid | Median | BØR ≤ 20 ms |
|---|---|---|---|
| Utan throttling | 16,8 ms | 16,7 ms | Ja |
| 4× CPU-throttling | 33,4 ms | – | Nei |

Målt i headless Chromium på testmaskina. Tala er ikkje telefonytelse.

## Mutasjonstest (8 feil, kvar i eigen kopi)
| Mutasjon | Fanga av |
|---|---|
| M1 streak-terskel 3 → 4 | einingar |
| M2 touch-action fjerna | einingar og e4 |
| M3 fling-terskel × 10 | einingar og e4 |
| M4 hjul utan lås | e4 |
| M5 løysing ikkje logga | einingar og p3 |
| M6 hint ignorert | einingar |
| M7 «tentamen» synleg | einingar og a3 |
| M8 rulling i kortflata | einingar og e4, etter testforbetring (ikkje fanga i hovudkøyringa) |

## Ustabil test
e4 fling med redusert rørsle feila 1 av 3 gonger fordi CDP-touch ikkje gav ein gest på minst 0,8 px/ms etter 8 forsøk (målt 0,60–0,80 px/ms). Dette er ein svakheit i testen, ikkje ein observert feil i appen. Forslag: send fling som syntetiske PointerEvents med nøyaktig tid, og behald CDP-varianten som tilleggssjekk.

## Ikkje køyrt eller kan ikkje testast her
- Kontroll på ekte eining (KONTROLL_EKTE_EINING.md er ikkje utfylt): AK1, AK2 og AK9 er berre verifiserte automatisk.
- Firefox og WebKit, ekte v6.1-service worker, ikon-PNG (ikkje lasta opp) og Lighthouse.

## Etterkontroll i køyring 3 del 2 (etter README, LICENSE og NOTICE.md)
Appkoden er uendra (alle 16 opplasta app- og testfiler er bit for bit like opplastinga). `manifest.webmanifest` var ikkje lasta opp og er skriven på nytt etter B1.

| Kontroll | Resultat |
|---|---|
| S: `node --check` på sw.js, js/*.js og tests/tests.js, syntakssjekk av e2e.py | OK |
| S: einingar (`TEST_RASK=1 P5_UTAN_SIM=1`) | 1205/0 |
| Full einingssuite (`P5_UTAN_SIM=1`), éin gong | 1206/0 |
| LICENSE (uendra MIT-tekst), NOTICE.md (ordrett J3), manifest etter spesifikasjon | OK (del av einingane) |
| B3: «Matematikk som gir meining» i app/ med README, NOTICE og LICENSE | 0 treff |
| a3 (statisk søk og DOM-søk) | 40/0 |
| AK14: appfiler i app/ (utan README, LICENSE og NOTICE.md) | 17 |

Ikkje køyrt i del 2: L-nivået (F1) er ikkje køyrt på nytt, sidan appkoden er uendra.
