# STARTMELDINGAR v9.1

Kopier éi melding inn i ei ny chat, og last opp dei 20 filene i lista (lause filer, ikkje zip). Fyll ut feltet i klammer.

**Opplastingsliste for 4b1, 4b2, 4c1 og 4c2 (20 filer):**

| Frå mappe i klonen | Filer |
|---|---|
| rot | index.html, sw.js, manifest.webmanifest, tests.html |
| js/ | config.js, kjerne.js, motor.js, lareplan.js, oppgaver-1.js, oppgaver-2.js, oppgaver-3.js, tekst.js, tilstand.js, ui.js, main.js |
| tests/ | tests.js, e2e.py |
| dokumentasjon/ | FELLES_KRAV_v9.0.md |
| dokumentasjon/todo-v9.1/ | KONTEKST_v9.1.md, LOGG.md |

**Opplastingsliste for 4d (20 filer):** dei 17 appfilene + README.md + NOTICE.md (rot) + LOGG.md.

---

## 4b1 – 7. trinn: ulikskapar, sentralmål og data

```
ØKT 4b1 – Mattesveip v9.1
Opplasta: 20 lause filer. Plasser dei etter filkartet i KONTEKST_v9.1.md, del 1.2, og følg del 1 heilt.
Dekningsplanen (del 3) er godkjend. Ikkje be om ny godkjenning.
Venta baseline: 1 677 bestått, 0 feila (README, LICENSE og NOTICE er ikkje med).
Omfang: M07-07, M07-08, M07-09.
- Nye typar: n.ulik.test, n.ulik.tekst, n.stat.velsentral, n.stat.sorter, n.stat.framstilling.
- Opne for 7. trinn: 11.1, 11.2, 11.3, p.stat.sentral, n.stat.soyle, p.stat.sektor. Kvalitetsporten for 7. trinn gjeld; lag trinnvariant i GEN7 dersom tala ikkje passar.
- Kapittel v4 skal vere synleg på 7. trinn.
- «Ikkje dekt i appen enno» skal ikkje finnast for M07-07, M07-08 og M07-09.
- Fjern M07-08 og M07-09 frå unnataka R7 og R8. Unnataka gjeld då berre M07-10 og M07-11.
Port: del 1.5, simulering9 for 7. trinn. Lever etter del 1.6.
```

## 4b2 – 7. trinn: økonomi og programmering

```
ØKT 4b2 – Mattesveip v9.1
Opplasta: 20 lause filer. Plasser dei etter filkartet i KONTEKST_v9.1.md, del 1.2, og følg del 1 heilt. Les LOGG.md frå 4b1.
Venta baseline: [bestått frå LOGG.md etter 4b1] bestått, 0 feila.
Omfang: M07-10, M07-11.
- Nye typar: n.oko.overslag, n.oko.vurder, n.oko.tilbod7, n.prog7.sum, n.prog7.tel, n.prog7.storst.
- Kapittel v8 skal vere synleg på 7. trinn.
- Fjern unnataka R7 og R8 heilt.
- «Ikkje dekt i appen enno» skal ikkje finnast nokon stad på 7. trinn.
Port: del 1.5, simulering9 for 7. trinn. Lever etter del 1.6.
```

## 4c1 – 10. trinn: brøkfunksjonar, kreditt og utforskande økonomi

```
ØKT 4c1 – Mattesveip v9.1
Opplasta: 20 lause filer. Plasser dei etter filkartet i KONTEKST_v9.1.md, del 1.2, og følg del 1 heilt. Les LOGG.md.
Venta baseline: [bestått frå LOGG.md etter 4b2] bestått, 0 feila.
Omfang: M10-04, M10-07, M10-08.
- Nye typar: n.funk.brokfunk, n.funk.omvendt, n.funk.brokgraf, n.oko.avbetaling, n.oko.kreditt, n.oko.konsekvens, n.oko.prosjektplan, n.oko.samanlikn, n.oko.konklusjon.
- Eksisterande generatorar for 10. trinn skal ikkje endrast (AK9, hashtest).
- Fjern unnataket R9.
- «Ikkje dekt i appen enno» skal ikkje finnast nokon stad i appen.
Port: del 1.5, simulering9 for 10. trinn. Lever etter del 1.6.
```

## 4c2 – kladdtypar i Øv meir (A7)

```
ØKT 4c2 – Mattesveip v9.1
Opplasta: 20 lause filer. Plasser dei etter filkartet i KONTEKST_v9.1.md, del 1.2, og følg del 1 heilt. Les LOGG.md.
Venta baseline: [bestått frå LOGG.md etter 4c1] bestått, 0 feila.
Omfang: A7 i FELLES_KRAV_v9.0.md.
- Oppgåvetypar på 10. trinn som krev kladd, skal vere tilgjengelege i Øv meir, men aldri i Sveip.
- Øv meir skal tydeleg vise at oppgåva krev kladd.
- Svar på kladdtypar skal loggast og telje i måloppnåing, Mine feil og anbefalingar som andre typar.
- Kladdebrot-kontrollen i simulering9 gjeld framleis for Sveip.
- Tel opp kladdtypane på nytt og rapporter talet. Ikkje anta 84.
Port: del 1.5 for begge trinn, med nye e2e-testar for kladdtypar i Øv meir. Lever etter del 1.6.
```

## 4d – versjon 9.1 og release-tekstar

Opplasting: 17 appfiler + README.md + NOTICE.md + LOGG.md (20 filer). KONTEKST_v9.1.md og FELLES_KRAV blir ikkje lasta opp; reglane står i meldinga.

```
ØKT 4d – Mattesveip v9.1 (ferdigstilling)
Opplasta: 20 lause filer. Plasser dei slik: index.html, sw.js, manifest.webmanifest, tests.html, README.md og NOTICE.md på rota; config.js, kjerne.js, motor.js, lareplan.js, oppgaver-1.js, oppgaver-2.js, oppgaver-3.js, tekst.js, tilstand.js, ui.js og main.js i js/; tests.js og e2e.py i tests/; LOGG.md i dokumentasjon/todo-v9.1/.
Oppstart: køyr TZ=Europe/Oslo node tests/tests.js. Venta: 0 feila. Bestått skal vere [bestått frå LOGG.md etter 4c2] pluss kontrollane for README og NOTICE (rapporter talet). Feila > 0: stopp og rapporter.
Avgjerd om «siterte ordrett» i VILKAAR/NOTICE: [ENDRE | BEHALD]
Oppgåver:
1. js/config.js: versjon "9.1". sw.js: cacheversjon matte-v17. Oppdater testane som krev matte-v16 og 9.0, og før endringane som R-nummer i LOGG.md.
2. Ved ENDRE: ny formulering i VILKAAR, VILKAAR_KORT og NOTICE om at måla er henta frå MAT01-06 og at nokre er omsette til nynorsk. Ny tekstVersjon, oppdatert J3-fasit og NOTICE.md. Brukarane skal få spørsmål om ny aksept. Aldri søk-og-erstatt i juridisk tekst.
3. README.md: versjon 9.1, fjern lista over udekte mål, kort om kladdtypar i Øv meir. Kjeldeteksten for kompetansemåla skal stå uendra.
4. Skriv RELEASE_OG_PR_v9.1.md (dokumentasjon/) med commit-tittel og -beskriving, PR-tittel og -skildring og releasetekst, med faktiske testtal frå LOGG.md og denne økta.
Reglar: ikkje endre generatorar, manifest eller LICENSE. Ikkje svekk testar. Ikkje rapporter testar som ikkje er køyrde i økta.
Port: TZ=Europe/Oslo node tests/tests.js, node tests/tests.js v9v, python tests/e2e.py alle, node tests/tests.js simulering9 20000 (begge trinn), node tests/tests.js mutasjon. Alle 0 feila.
Lever som separate filer: endra-filer-4d.zip (rett mappestruktur), LOGG.md og RELEASE_OG_PR_v9.1.md.
```
