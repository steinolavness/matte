# Release og pull request – v7.0

**Ikkje merge eller publiser utan eksplisitt godkjenning frå utviklaren.** Køyr Samsung-testplanen (TESTPLAN_SAMSUNG_v7.md) og gå gjennom stadfestingslista (JURIDISK_OG_PERSONVERN_v7.md) først.

## Release notes (v7.0)
- Ny velkomstflyt med namn (valfritt), klassetrinn og datoar for tentamen og eksamen. Alt blir lagra berre på eininga.
- Mattesveip: éi fleirvalsoppgåve om gongen, valt adaptivt (meistring, utfordring, kunnskapshol og nye typar). Dagsmål 5 og ingen kunstig slutt.
- Øv meir: anbefalingar, kapittel med filter for kladd, Hausttentamen og Vårtentamen (16 oppgåver), mini-eksamen med del 1 og del 2, Mine feil, øvingsark og plan mot tentamen og eksamen.
- Min kunnskap: måloppnåing mot kompetansemåla i MAT01-06, innsikt, tal og ein rapport du kan lagre som PDF.
- 258 oppgåvetypar på 10. trinn (opp frå 204), 90 tips, regelbok og «Om appen».
- Ingen poeng, XP eller nivå. Framgang blir vist som status mot læreplanmåla.
- Vern mot gjentaking: same oppgåve skal ikkje kome to gonger.
- Eksisterande framgang blir bevart. Gamle sikkerheitskopiar (v8, v9, v10) kan hentast inn.
- 7. trinn er ikkje opna i denne versjonen.

## Commit-melding
```
v7.0: ny arkitektur (17 filer), velkomst og profil, Mattesveip, Øv meir, Min kunnskap og rapport

- 17 appfiler i staden for v6.1-mappestrukturen (sjå ENDRA_FILER.txt)
- adaptivt oppgåveval, kompetansemodell og læreplankopling (MAT01-06)
- 258 oppgåvetypar, tipsbank, regelbok og «Om appen»
- tentamen, mini-eksamen, Mine feil, øvingsark, plan og rapport (PDF via utskrift)
- migrering frå v6.1 (schema 9) og import av kopi v8–v11
- MIT-lisens, NOTICE.md og vilkårsside
```

## PR-tittel
`v7.0: Matematikk som gir meining – ny arkitektur, Mattesveip, Øv meir, Min kunnskap og rapport`

## PR-skildring
**Kva:** Oppgradering frå v6.1 til v7.0. Sjå ENDRINGSRAPPORT_v7.md for funksjonar og arkitektur.

**Testing:** Sjå TESTRAPPORT_v7.md. Automatisk: einingstestar i Node og nettlesar, ende-til-ende i Chromium og mutasjonstest. Manuell test på Samsung Galaxy står att (TESTPLAN_SAMSUNG_v7.md).

**Før merge:**
- [ ] Samsung-testplanen er køyrd utan kritiske avvik
- [ ] Rettshavar er fylt inn i `js/config.js` (JURIDISK) og i LICENSE
- [ ] Opphavet til ikona er stadfesta
- [ ] Stadfestingslista er gått gjennom
- [ ] Sikkerheitskopi av eigne elevdata er tatt før oppgradering

**Risiko:** Oppgradering frå ein installert v6.1-service worker er ikkje køyrd automatisk. Ny versjon tek over først når alle faner er lukka.

## Filer
- **Nye:** `js/config.js`, `js/kjerne.js`, `js/motor.js`, `js/lareplan.js`, `js/oppgaver-1.js`, `js/oppgaver-2.js`, `js/oppgaver-3.js`, `js/tekst.js`, `js/tilstand.js`, `js/ui.js`, `tests/tests.js`, `tests/e2e.py`, `LICENSE`, `NOTICE.md`
- **Endra:** `index.html`, `sw.js`, `manifest.webmanifest`, `tests.html`, `js/main.js`, `README.md`
- **Kan slettast** (erstatta): `js/core/`, `js/content/`, `js/tasks/`, `js/state/`, `js/ui/`, `tests/rammeverk.js`, `tests/alle.js`, `tests/kjor-node.mjs`, `tests/t_*.js`, `tests/e2e/`, `tests/variasjon.csv`
- **Uendra:** `icon-192.png`, `icon-512.png` (ikkje med i leveransen)
