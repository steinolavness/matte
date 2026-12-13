# Tillegg: 7. trinn – Matematikk som gir meining v7.1

**Status for 7. trinn: «ikkje opna» (bygd og testa).** Trinnet er fullt bygd, men stengt i appen til utviklaren har stadfesta at lista over kompetansemål etter 7. trinn er komplett. Grunnen står i seksjon 1.

## 1. Læreplankontroll (delmål A1)
- **Kjelde:** udir.no, MAT01-06, «Kompetansemål etter 7. trinn» (kv1026), henta 13.12.2026.
- **Resultat:** Sju mål er kontrollerte ordrett mot kjeldesida. Dei seks frå v7.0 stemmer, og eitt mål er nytt:
  - M07-07: «bruke tal, tekst, teikning og konkret til å løyse ulikskapar og teste og forklare løysingar»
- **Avgrensing:** Både nettsida og PDF-utgåva av læreplanen vart avkorta ved henting. Det er difor **ikkje stadfesta at lista er komplett**. Andre kjelder tyder på at det òg finst mål om statistikk (sentralmål, tabellar og diagram) og programmering. Dei er ikkje lagde inn, fordi dei ikkje er kontrollerte ordrett.
- **Konsekvens:** `LAEREPLAN_META.verifisert7` er `"delvis"`, og `trinnOpna(7)` krev `verifisert7 === true`. Dette følgjer regelen i prompten om å opne trinnet berre når A er verifisert.

### Slik opnar du 7. trinn
1. Opne udir.no/lk20/mat01-06/kompetansemaal-og-vurdering/kv1026 og samanlikn alle måla etter 7. trinn med `KOMPETANSEMAAL` i `js/lareplan.js` (M07-01 … M07-07).
2. **Er lista komplett:** set `verifisert7: true` i `LAEREPLAN_META`. Då blir 7. trinn opna i velkomsten og Profil.
3. **Manglar det mål** (til dømes statistikk eller programmering): legg dei inn ordrett med kopling, eller be om ei ny køyring. Utan oppgåvetypar blir eit nytt mål vist som «Ikkje dekt i appen enno».

## 2. Innhald (delmål B)
| Kapittel (namn på 7. trinn) | Typar | Med trinnvariant | Tips |
|---|---|---|---|
| Tal og reknereglar | 17 | 12 | 7 |
| Brøk | 12 | 12 | 8 |
| Prosent | 7 | 7 | 3 |
| Likningar og ulikskapar | 8 | 5 | 4 |
| **Til saman** | **44** | **36** | 45 for 7. trinn (93 i alt) |

- **Hardt minimum** (40 typar i minst 4 synlege kapittel) er nådd. Målet på 80 typar er ikkje nådd.
- **Trinnvariant (B2):** `GEN7[id]` i `js/oppgaver-3.js` blir brukt når `lag(id, frø, 7)` blir kalla. For alle andre trinn blir `GEN[id]` brukt som før. Variantane har enklare tal, korte setningar, minst tre malar og løysingssteg. Åtte typar på 7. trinn bruker originalgeneratoren med eige frørom: 1.4, 2.2, 2.3, 2.6, p.tal.avrund, 8.3, 8.8 og n.s.likning. (Talet 36 + 8 = 44.)
- **Oppgåverom (nivå):** A 28 (64 %), B 10, C 6. Målet er 90 % A. C-typane er omsetjingstypar med naturleg lite talrom (5.1, 5.2, p.brok.konv), to samansette typar (n.s.brok, n.s.prosent) og p.tal.neg. Vernet mot gjentaking gjeld likevel (sjå 4).
- **Samansette typar:** 3 (mål 6): n.s.brok, n.s.prosent og n.s.likning.
- **Figurar og tabellar (20 %):** ikkje relevant, fordi geometri, statistikk og funksjonar ikkje er kopla til kontrollerte mål etter 7. trinn.
- **Originalitet (B3):** Alle variantane er skrivne frå matematisk struktur med eigne kontekstar. Det er ikkje gjort nettsøk etter oppgåver.

## 3. Kopling (delmål A3)
| Mål | Tema | Vurderbart | Typar |
|---|---|---|---|
| M07-01 | Brøk, desimaltal og prosent | delvis | 6 |
| M07-02 | Rekning med brøk, desimaltal og prosent | delvis | 21 |
| M07-03 | Negative tal | delvis | 6 |
| M07-04 | Reknerekkjefølgje | delvis | 4 |
| M07-05 | Strategiar for likningar | ja | 4 |
| M07-06 | Problem med likningar | delvis | 3 |
| M07-07 | Ulikskapar | delvis | 1 |

`validerKopling()` er grøn for begge trinna. `koplingFor(id)` utan trinn gjeld framleis berre måla etter 10. trinn, så tekstar og milepælar på 10. trinn er uendra.

## 4. Testresultat
Sjå OVERLEVERING.md seksjon 6 for alle tal. Kort oppsummert:
- 10. trinn er bit-for-bit uendra: fixture med 258 typar × 20 frø, 0 avvik.
- Einingstestar: 5 fulle køyringar, alle grøne.
- Simulering med 60 000 kort på 7. trinn (8 profilar): 0 eksakte gjentakingar for A- og B-typar, største typedel 2,7 %.
- Uavhengig utrekning: uttrykk rekna med eigen tolkar og likningar kontrollerte ved innsetjing, minst 10 per kapittel.
- Mutasjon (trinnlogikk): sjå OVERLEVERING.md.

## 5. Medvitne endringar for 10. trinn
Regelen var at 10. trinn skal vere uendra. Oppgåvene er bit-for-bit uendra, og det same gjeld kompetansemodellen, det adaptive valet, tentamen, eksamen og plan. Desse synlege endringane er gjorde med vilje og er dokumenterte:
1. **Repetisjon frå 7. trinn i Min kunnskap og rapport** viser no status for måla etter 7. trinn (før: «Ikkje dekt i appen enno»). Det er funksjonen som vart spesifisert i PROMPT 4 A4. Éin test er oppdatert.
2. **Regelboka, «Trinnreglar»:** teksten nemner ikkje lenger at 7. trinn ikkje er opna.
3. **Cache og versjon:** `matte-v14` og versjon 7.1. Testen for cacheversjonen er oppdatert.
4. **Lesbarheit med 200 % tekst på 320 px:** knappar, segment, statusmerke, tabellar og overskrifter i utvidbare seksjonar blir no brotne. Overløpet fanst før, men vart ikkje testa på 320 px med 200 % tekst.

## 6. Tekst på 7. trinn (C4)
Automatisk tekstsøk etter tentamen, eksamen, karakter og 10. trinn i synleg tekst og aria-label på Heim, Mattesveip, Øv meir, kapittel, Min kunnskap, rapport, «Om appen» og regelboka. Desse unntaka er medvitne:
- Vilkårsteksten (ordrett mal).
- Setninga «Tentamen og eksamen er ikkje aktuelt på 7. trinn.» i Øv meir (krav i C2).
- Knappen «10. trinn» i Profil (trinnbyte) og trinnvalet i velkomsten.

## 7. Juridisk tillegg
- Ingen nye filer, ingen tredjepartskode og ingen eksterne førespurnader.
- Eitt nytt kompetansemål er sitert ordrett med kjelde (M07-07).
- Rettshavar er framleis ikkje fylt inn, og opphavet til ikona er framleis ikkje stadfesta (opne oppgåver frå v7.0).

## 8. Kjende avgrensingar
- 7. trinn er ikkje opna før målista er stadfesta.
- 44 typar (mål 80), 64 % på nivå A (mål 90 %) og 3 samansette typar (mål 6).
- Kapitteltitlane og kapitteltipsa i «Om appen» er tilpassa for prosent og likningar. Mine feil og plan bruker framleis kapittelnamna frå 10. trinn.
- Typane 1.4, 2.2, 2.3, 2.6 og p.tal.avrund bruker originalgeneratoren. Tala er passe for 7. trinn, men tekstane er ikkje skrivne særskilt for trinnet.
