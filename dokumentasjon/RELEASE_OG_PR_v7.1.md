# Release og pull request – v7.1 (7. trinn)

**Ikkje merge eller publiser utan eksplisitt godkjenning frå utviklaren.** I v7.1 er 7. trinn ferdig bygd, men stengt til lista over kompetansemål etter 7. trinn er stadfesta som komplett. Sjå TILLEGG_7TRINN_v7.1.md.

## Release notes (v7.1)
- 44 oppgåvetypar for 7. trinn i fire kapittel: tal og reknereglar, brøk, prosent og likningar.
- 36 typar har eigne variantar for 7. trinn med enklare tal, korte setningar og løysingssteg. 10. trinn er uendra.
- Kompetansemål etter 7. trinn i MAT01-06: sju mål kontrollerte ordrett mot udir.no, med kopling til oppgåvetypane.
- 7. trinn i heile appen: velkomst utan datosteg, Heim utan nedteljing, Mattesveip, Øv meir, Min kunnskap med måloppnåing etter 7. trinn, rapport, «Om appen» og regelbok tilpassa trinnet.
- Trinnbyte i Profil: byte til 7. trinn krev stadfesting, datoane blir ståande lagra.
- Repetisjon frå 7. trinn på 10. trinn viser no status for måla etter 7. trinn.
- Betre lesbarheit med stor tekst: lange ord, knappar og tabellar blir brotne på smale skjermar.
- 7. trinn blir opna når `verifisert7` i `js/lareplan.js` er sett til `true`.

## Commit-melding
```
v7.1: 7. trinn (bygd og testa, opnast etter stadfesta målliste)

- trinnvariantar for 7. trinn (GEN7) i oppgaver-3.js; 10. trinn bit-for-bit uendra (fixture)
- kompetansemål M07-01–M07-07 med kopling og trinnkart (44 typar, 4 kapittel)
- koplingFor/stotteFor/milepælar/anbefalingar per trinn
- trinnopning krev LAEREPLAN_META.verifisert7 === true
- CSS: brytbare knappar, segment, tabellar og summary ved 200 % tekst
- cache matte-v14, versjon 7.1
```

## PR-tittel
`v7.1: 7. trinn – trinnvariantar, mål etter 7. trinn og tilpassa skjermar`

## PR-skildring
**Kva:** 7. trinn i appen. 44 oppgåvetypar (36 med eigne variantar), sju mål etter 7. trinn, alle skjermar tilpassa trinnet. 10. trinn er uendra (kontrollert med fixture over 258 typar × 20 frø).

**Testing:** Sjå TILLEGG_7TRINN_v7.1.md.

**Før merge:**
- [ ] Lista over kompetansemål etter 7. trinn er kontrollert mot udir.no og er komplett (set `verifisert7: true`)
- [ ] TESTPLAN_SAMSUNG_7TRINN.md er køyrd
- [ ] Rettshavar er fylt inn (`js/config.js` og LICENSE)
- [ ] Opphavet til ikona er stadfesta

## Filer
- **Endra:** `index.html`, `sw.js`, `README.md`, `js/config.js`, `js/lareplan.js`, `js/motor.js`, `js/oppgaver-3.js`, `js/tekst.js`, `js/tilstand.js`, `js/ui.js`, `tests/tests.js`, `tests/e2e.py`
- **Uendra:** `manifest.webmanifest` (skriven på nytt med same innhald), `tests.html`, `js/kjerne.js`, `js/oppgaver-1.js`, `js/oppgaver-2.js`, `js/main.js`, `LICENSE`, `NOTICE.md`
- **Nye dokument:** `dokumentasjon/TILLEGG_7TRINN_v7.1.md`, `RELEASE_OG_PR_v7.1.md`, `TESTPLAN_SAMSUNG_7TRINN.md`, `EKSEMPEL_RAPPORT_7TRINN.pdf`
- **Ingen filer skal slettast.**
