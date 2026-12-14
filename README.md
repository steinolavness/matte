# Mattesveip

Matematikktrening med sveip for 7. og 10. trinn. Mattesveip er ein statisk PWA som fungerer utan nett etter første besøk. All framgang blir berre lagra på eininga.

**Versjon:** 8.0

**Status:** 10. trinn er ope. 7. trinn er bygd og testa, men blir først opna i appen når utviklaren har stadfesta at lista over kompetansemål etter 7. trinn er komplett. Kontroller appen på ekte eining før publisering.

## Kva appen gjer

- **Sveip:** éi oppgåve per kort. Sveip opp eller ned med fingeren, eller bruk musedrag, hjul eller styreplate, piltastar, PageUp/PageDown eller knappane for førre og neste. Hint, tilbakemelding og løysing blir viste som overlegg i kortet.
- **Øv meir:** «Dette bør du øve på no», Kapittel og Mine feil med «Prøv same oppgåve att».
- **Min kunnskap:** måloppnåing mot kompetansemåla og rapport som kan lagrast som PDF.
- **Dagar på rad:** ein dag tel når du har svart på minst 3 oppgåver. Visinga kan slåast av i Innstillingar.
- Hint og «Vis løysinga» blir rekna med i status, Mine feil, anbefalingar og måloppnåing.
- «Om appen», regelbok, vilkår og sikkerheitskopi.

## Læreplan

Appen byggjer på læreplanen i matematikk MAT01-06, som gjeld frå 1. august 2026. Appen bruker kompetansemåla etter 7. og 10. trinn. Kompetansemåla er siterte ordrett med kjelde. Koplinga mellom oppgåvetypar og kompetansemål er appens eigen tolking.

## Personvern

Ingenting personleg forlèt eininga. Appen har ingen server, analyse eller eksterne førespurnader. Namnet finst berre i den lokale profilen. Sikkerheitskopien blir laga og lagra av brukaren sjølv.

## Filstruktur

```
index.html  sw.js  manifest.webmanifest  tests.html
js/   config.js  kjerne.js  motor.js  lareplan.js  oppgaver-1.js  oppgaver-2.js
      oppgaver-3.js  tekst.js  tilstand.js  ui.js  main.js
tests/  tests.js  e2e.py
```

Ikona `icon-192.png` og `icon-512.png` ligg i rota og blir ikkje rekna som appfiler.

## Køyre testane

- Einingstestar i Node: `TZ=Europe/Oslo node tests/tests.js`
- Einingstestar i nettlesar: opne `tests.html`
- Ende-til-ende (Playwright for Python, berre i testmiljøet): `python tests/e2e.py <del>`, til dømes `ui`, `p3`, `a3`, `d3` eller `e4`

## Vilkår (kort utgåve)

Mattesveip er fri programvare (MIT-lisens) og blir gitt «som han er», utan garanti. Innhaldet er utvikla frå grunnen med hjelp frå kunstig intelligens og er ikkje henta frå lærebøker eller andre verk. Kompetansemåla er siterte frå læreplanen. Appen er eit øvingsverktøy og ikkje ei offisiell vurdering, og er ikkje godkjend av Utdanningsdirektoratet. Alt er lagra berre på eininga. Sjå «Vilkår, ansvar og opphav» i appen.

## Lisens

MIT. Sjå [LICENSE](LICENSE) og [NOTICE.md](NOTICE.md).
