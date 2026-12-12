## Matematikk som gir meining

Interaktiv øvingsapp i matematikk for 10. klasse (haust, vår og eksamen).
Opne appen: [https://steinolavness.github.io/matte/](https://steinolavness.github.io/matte/)

Framgang blir berre lagra lokalt i nettlesaren til brukaren. Ingen data blir sende nokon stad.

Fagleg kopling: Utdanningsdirektoratet, læreplan i matematikk 1.–10. trinn (MAT01-05), kompetansemål etter 8., 9. og 10. trinn.

### Oppbygging (versjon 6.0)
- `index.html` – stil og oppstart. `sw.js` – offline-støtte.
- `js/main.js` – tilstand, navigasjon og sider.
- `js/core/` – éin felles tolkar for matematiske uttrykk (`uttrykk.js`), retteverk (`retting.js`), diagnose av typiske feil (`diagnose.js`) og tilfeldige tal med frø (`rng.js`).
- `js/content/` – kapittel, profilar og karaktergrenser (`kapittel.js`), metadata for alle oppgåvetypar (`oppgavemeta.js`) og forklaringsfigurar.
- `js/state/` – lagring og migrering, analyse og val av oppgåver.
- `js/ui/` – øving, dagens fem, mini-tentamen og kladdeark.
- `js/tasks/` – oppgåvegeneratorane. Blir lasta først når dei trengst.

### Testar
Opne `tests.html` i nettlesaren (same adresse som appen + `/tests.html`). Testane endrar ikkje data i appen.
Valfritt: `node tests/kjor-node.mjs 1000` og ende-til-ende-testar i `tests/e2e/` (krev Playwright).

### Endre fordelinga haust/vår eller karaktergrensene
Sjå `PROF` og `KARAKTERGRENSER` i `js/content/kapittel.js`.
