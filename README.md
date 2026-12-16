# Mattesveip

Matematikktrening med sveip for 7. og 10. trinn. Mattesveip er ein statisk PWA som fungerer utan nett etter første besøk. All framgang blir berre lagra på eininga.

**Versjon:** 9.0

**Status:** Både 7. og 10. trinn er opne. Trinn blir valt i Innstillingar og kan bytast når som helst utan at data går tapt. Nokre kompetansemål manglar framleis oppgåvetypar. Dei er merkte «Ikkje dekt i appen enno» i appen og får ingen talskår i måloppnåinga.

## Kva appen gjer

- **Trinnval:** 7. eller 10. trinn. Streak, Mine feil, måloppnåing, anbefalingar, milepælar og rapport følgjer aktivt trinn.
- **Vanskegrad:** A, B eller C i Innstillingar. B og C krev ikkje kladdepapir.
- **Sveip:** éi oppgåve per kort. Sveip opp eller ned med fingeren, eller bruk musedrag, hjul eller styreplate, piltastar, PageUp/PageDown eller knappane for førre og neste. Hint, tilbakemelding og løysing blir viste som overlegg i kortet.
- **Øv meir:** «Dette bør du øve på no», Kapittel og Mine feil med «Prøv same oppgåve att».
- **Min kunnskap:** måloppnåing mot kompetansemåla og rapport som kan lagrast som PDF.
- **Dagar på rad:** ein dag tel når du har svart på minst 3 oppgåver. Visinga kan slåast av i Innstillingar.
- Hint og «Vis løysinga» blir rekna med i status, Mine feil, anbefalingar og måloppnåing.
- «Om appen», regelbok, vilkår og sikkerheitskopi.

## Kompetansemål

Kompetansemåla er henta frå læreplanen i matematikk (MAT01-06). Nokre mål er omsette til nynorsk frå den offisielle bokmålsomsetjinga.

Appen bruker 11 mål etter 7. trinn og 11 mål etter 10. trinn.

Mål som enno ikkje er dekte (kjem i v9.1):

- **7. trinn:** delar av ulikskapar, sentralmål, tabellar og diagram, overslag i økonomi, programmering med data
- **10. trinn:** brøkfunksjonar, kredittkjøp, utforskande arbeid med personleg økonomi

## Filstruktur

- Rot: `index.html`, `sw.js`, `manifest.webmanifest`, `tests.html`, `icon-192.png`, `icon-512.png`
- `js/`: `config.js`, `kjerne.js`, `motor.js`, `lareplan.js`, `oppgaver-1.js`, `oppgaver-2.js`, `oppgaver-3.js`, `tekst.js`, `tilstand.js`, `ui.js`, `main.js`
- `tests/`: `tests.js`, `e2e.py`
- `dokumentasjon/`: krav, overlevering og regelbok

## Testar

```
node tests/tests.js
python tests/e2e.py v9b
python tests/e2e.py ui
```

`tests.html` køyrer einingstestane i nettlesaren.

## Lisens

MIT. Sjå `LICENSE` og `NOTICE.md`.
