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

## Releaseplan

### Gjeldande versjon: v9.0

v9.0 er publisert med støtte for 7. og 10. trinn, vanskegrad A/B/C og kompetansemål etter MAT01-06. Mål utan tilgjengelege oppgåvetypar er merkte i appen. Vidare arbeid skjer på eiga utviklingsgrein, utan å endre den publiserte versjonen før kvalitetsportane er beståtte.

### Planlagd v9.1: full dekning og kladdoppgåver

| Økt | Leveranse | Ferdig når |
|---|---|---|
| **4b1** | Fem nye typar for ulikskapar og statistikk på 7. trinn; opne seks eksisterande statistikktypar. | M07-07–M07-09 er dekte; R7/R8 gjeld berre M07-10 og M07-11. |
| **4b2** | Seks nye typar for overslag, økonomi og programmering på 7. trinn. | Alle måla på 7. trinn er dekte; R7/R8 er fjerna. |
| **4c1** | Ni nye typar for brøkfunksjonar, kreditt og utforskande økonomi på 10. trinn. | Alle måla på 10. trinn er dekte; R9 er fjerna. |
| **4c2** | Gjer oppgåvetypar som krev kladd, tilgjengelege i **Øv meir**, ikkje Sveip. | Talet på kladdtypar er kontrollert; logging, måloppnåing og e2e er testa. |
| **4d** | Versjon 9.1, cacheoppdatering, README, endelege testar og release-dokumentasjon. | Alle kvalitetsportar er grøne og appen er klar for PR. |

**Kvalitetskrav før release:**

1. Baseline før kvar økt og regresjonstestar etter endringar. Null feila einingstestar og relevante `v9v`- og Playwright-e2e-testar.
2. Simulering av oppgåver for begge trinn utan brot på kravet om kladdefrie oppgåver i Sveip. Eksisterande generatorar på 10. trinn skal ikkje endrast utilsikta (AK9).
3. Fagleg kontroll av nye oppgåvetypar, fasit, vanskegrad og kopling til kompetansemål.
4. Test av trinnbyte, lagra framgang, offline-funksjon og kladdoppgåver i Øv meir på faktisk eining.
5. Dokumenterte testresultat og kjende avvik i overleveringa. Ingen release ved uløyste kritiske feil.

**Arbeidsflyt for v9.1:**

1. Klon GitHub-repoet og opprett utviklingsgreina `v9.1` frå `main`.
2. Følg øktene 4b1 → 4b2 → 4c1 → 4c2 → 4d. Commit og push etter kvar godkjend økt.
3. Bruk `dokumentasjon/todo-v9.1/STARTMELDINGAR.md` og `KONTEKST_v9.1.md`. Ved arbeid i separate AI-chattar blir **maksimalt 20 lause filer** lasta opp per økt; zip-opplasting er ikkje støtta.
4. Etter fullført 4d: opprett pull request frå `v9.1` til `main`, kontroller endringane og slå saman når testane er grøne.
5. Opprett tag `v9.1` på `main`, publiser GitHub Release og kontroller GitHub Pages og appen på mobil.

Dette er ein **plan**, ikkje dokumentasjon på at v9.1 er ferdig. Detaljerte instruksar og ferdige commit-, PR- og releasemeldingar ligg i `dokumentasjon/todo-v9.1/PUBLISERING_v9.1.md`.

## Lisens

MIT. Sjå `LICENSE` og `NOTICE.md`.
