# Matematikk som gir meining

Matematikktrening for 10. trinn (7. trinn er ikkje opna i v7.0), ein statisk PWA som fungerer utan nett etter første besøk. All framgang blir berre lagra på eininga.

**Status:** v7.0 er ferdig utvikla (PROMPT 1–4) og ventar på manuell test på Samsung Galaxy og godkjenning frå utviklaren. Ikkje publiser før det er gjort.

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
