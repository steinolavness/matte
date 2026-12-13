# Matematikk som gir meining

Matematikktrening for 7. og 10. trinn, ein statisk PWA som fungerer utan nett etter første besøk. All framgang blir berre lagra på eininga.

**Status:** v7.1 er ferdig utvikla. 7. trinn er bygd og testa, men blir først opna i appen når utviklaren har stadfesta at lista over kompetansemål etter 7. trinn er komplett (sjå dokumentasjon/TILLEGG_7TRINN_v7.1.md). Køyr Samsung-testplanen før publisering.

## Læreplan

Appen byggjer på læreplanen i matematikk MAT01-06, som gjeld frå 1. august 2026. Appen bruker kompetansemåla etter 7. og 10. trinn. Kompetansemåla er siterte ordrett med kjelde. Koplinga mellom oppgåvetypar og kompetansemål er appens eigen tolking.

## Køyre testane

- Einingstestar i Node: `TZ=Europe/Oslo node tests/tests.js`
- Einingstestar i nettlesar: opne `tests.html`
- Ende-til-ende (Playwright for Python, berre i testmiljøet): `python tests/e2e.py alle`

## Vilkår (kort utgåve)

Matematikk som gir meining er fri programvare (MIT-lisens) og blir gitt «som han er», utan garanti. Innhaldet er utvikla frå grunnen med hjelp frå kunstig intelligens og er ikkje henta frå lærebøker eller andre verk. Kompetansemåla er siterte frå læreplanen. Appen er eit øvingsverktøy og ikkje ei offisiell vurdering, og er ikkje godkjend av Utdanningsdirektoratet. Alt er lagra berre på eininga. Sjå «Vilkår, ansvar og opphav» i appen.

## Lisens

MIT. Sjå [LICENSE](LICENSE) og [NOTICE.md](NOTICE.md).
