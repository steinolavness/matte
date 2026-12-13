# Dekning – Matematikk som gir meining v7.0

## Oppgåvebank og kapasitet (10. trinn)
Oppgåverommet er målt med kanonisk nøkkel: 5 000 unike oppgåver eller 20 000 trekk per type, med stopp ved metning. Nivå A er minst 5 000 unike, nivå B minst 1 500, resten er nivå C.

Totalt 258 typar: A 68, B 49, C 141 (A-del 26 %). I Mattesveip-poolen (238 typar): A 61 (26 %), B 47, C 130.

| Kapittel | Typar | A | B | C |
|---|---|---|---|---|
| h1 | 20 | 6 | 3 | 11 |
| h2 | 20 | 0 | 6 | 14 |
| h3 | 20 | 4 | 3 | 13 |
| h4 | 13 | 3 | 3 | 7 |
| h5 | 27 | 5 | 4 | 18 |
| h6 | 20 | 9 | 7 | 4 |
| h7 | 17 | 6 | 6 | 5 |
| h8 | 13 | 3 | 0 | 10 |
| v1 | 17 | 2 | 4 | 11 |
| v2 | 13 | 2 | 4 | 7 |
| v3 | 10 | 1 | 1 | 8 |
| v4 | 16 | 13 | 1 | 2 |
| v5 | 13 | 1 | 1 | 11 |
| v6 | 12 | 6 | 1 | 5 |
| v7 | 14 | 3 | 3 | 8 |
| v8 | 13 | 4 | 2 | 7 |

- **Avvik:** 26 % av typane er på nivå A (krav 75–80 %). Vern mot gjentaking verkar likevel. Simuleringa med 60 000 kort over 8 elevprofilar gav 0 eksakte gjentakingar for A- og B-typar. C-typar kan vise ei gammal oppgåve att etter minst 500 kort (LRU), høgst éi slik gjentaking per 500 kort.
- **Samansette typar:** 20, brukte i Kapittel, Tentamen og Eksamen, ikkje i Mattesveip.
- **Løysingssteg:** 52 typar (alle nye typar frå PROMPT 2). Dei eldre typane har ei kort forklaring («metode»), ikkje steg for steg. Løyste døme er ikkje laga.

## Fleirval
- Fleirvalsdekning i Mattesveip-poolen: 94,1 % (224 av 238 typar). 14 typar krev fritekst (dokumentert i `KREV_FRITEKST`).
- Fordeling av tal alternativ: 4 alternativ 74,8 %, 3 alternativ 21,3 %, 5 alternativ 3,9 %.
- Kvart feilalternativ blir kontrollert mot retteverket og må bli avvist. Ekvivalente alternativ (0,5 = 1/2) blir fjerna.

## Trinn
- **10. trinn:** fullt støtta. 258 typar i 16 kapittel.
- **7. trinn:** ikkje opna. Ingen typar har trinnvariant for 7. trinn (hardt minimum er 40 typar i minst 4 kapittel). Appen viser ikkje 7. trinn i velkomsten eller Profil.

## Læreplankopling (MAT01-06)
- 10 mål etter 10. trinn. Vurderbare: ja 3 (M10-04, M10-05, M10-06), delvis 6, nei 1 (M10-07, utforskande arbeid med personleg økonomi).
- 80 direkte og 18 delvise koplingar. 97 av 258 typar er kopla til eit mål. Dei andre 161 er støtteferdigheiter med grunngjeving per kapittel.
- Hol: M10-07 kan ikkje vurderast i appen. M10-02 og M10-10 manglar den digitale og utforskande delen. M10-09 manglar reelle datasett. Geometri, formlikskap, volum og sannsyn er ikkje eigne mål etter 10. trinn og er kopla som støtteferdigheiter.
- Måla er siterte ordrett og kontrollerte mot udir.no 13.12.2026 (10. trinn kontrollert, 7. trinn delvis).

## Motivasjon
- Ingen poeng, XP, nivå, toppliste, trofé eller belønning (statisk søk i appkoden: 0 treff). «Poeng» blir berre brukt i resultat frå tentamen og eksamen.
- Milepælsmeldingar: nøkterne, maks 1 per 8 kort og 3 per økt, aldri etter feil eller hint, ingen i første økt.
- Appen kommenterer aldri ei brote rekkje, og rekkja kan skjulast.

## Regelbok
- 20 oppføringar. Alle 13 parametergrupper i `js/config.js` (utanom JURIDISK) er dokumenterte. Testen for parametersynk feilar om ein parameter manglar eller har ein annan verdi.
- Kvart døme blir køyrt gjennom den ekte funksjonen og samanlikna med ein handrekna forventning.
- 26 formlar med minst tre uavhengig utrekna testverdiar kvar.

## Datoar og plan
- Nedteljing, plan, førebuingsstatus og datovekting i oppgåvevalet, berre på 10. trinn.
- Datoar blir rekna frå kalenderdatoar og er trygge ved sommar- og vintertid (testa med falsk klokke, 29. februar og årsskifte).
- Haust/vår-fordelinga av kapitla er eit forslag til lokal planlegging og kjem ikkje frå læreplanen.

## Tipsbank
90 tips (42 passar for 7. trinn), minst 4 per kapittel. Tips med feilkategori blir berre viste når feilkategorien er observert minst to gonger.
