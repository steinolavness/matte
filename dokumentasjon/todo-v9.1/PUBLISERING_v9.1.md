# PUBLISERING v9.1 – frå klone til release

Byt ut `<brukar>/<repo>` med repoet ditt, til dømes `steinolavness/matte`. Kommandoane gjeld terminal med Git (macOS, Linux eller Git Bash på Windows).

## Steg 1 – Klon og lag greina (éin gong)

```bash
git clone https://github.com/<brukar>/<repo>.git mattesveip
cd mattesveip
git switch -c v9.1
```

Kontroller at desse finst:
- `dokumentasjon/FELLES_KRAV_v9.0.md`
- `dokumentasjon/todo-v9.1/` med README.md, KONTEKST_v9.1.md, STARTMELDINGAR.md, PUBLISERING_v9.1.md og LOGG.md

Manglar `FELLES_KRAV_v9.0.md`: hent fila frå `mattep8a.zip` (mappa dokumentasjon/), legg ho i `dokumentasjon/` og commit:

```bash
git add dokumentasjon/FELLES_KRAV_v9.0.md
git commit -m "Dokumentasjon: FELLES_KRAV for v9.1"
```

## Steg 2 – Kvar økt (4b1, 4b2, 4c1, 4c2, 4d)

1. Opne ein ny chat.
2. Lim inn startmeldinga for økta frå `STARTMELDINGAR.md`. Fyll inn baseline frå LOGG.md.
3. Last opp dei 20 filene i opplastingslista frå den lokale klonen. Lause filer, ikkje zip.
4. Når økta melder grøn port, last ned:
   - `endra-filer-<økt>.zip`
   - `LOGG.md`
5. Pakk ut zip-fila **over rota i klonen** (filene skal erstatte dei gamle i js/, tests/ og rot). Legg LOGG.md i `dokumentasjon/todo-v9.1/`.
6. Kontroller og commit:

```bash
git status
git diff --stat
git add -A
git commit -m "<tittel>" -m "<beskriving>"
git push -u origin v9.1
```

Valfritt, men tilrådd: køyr `TZ=Europe/Oslo node tests/tests.js | tail -c 300` lokalt før commit. Lokalt er README, LICENSE og NOTICE med, så bestått blir 3 høgare enn i chatten.

| Økt | Commit-tittel | Beskriving |
|---|---|---|
| 4b1 | `v9.1 (4b1): ulikskapar, sentralmål og data på 7. trinn` | `5 nye typar og 6 statistikktypar opna for 7. trinn. Kapittel v4 synleg på 7. trinn. Testtal i dokumentasjon/todo-v9.1/LOGG.md.` |
| 4b2 | `v9.1 (4b2): overslag i økonomi og programmering på 7. trinn` | `6 nye typar. Kapittel v8 synleg på 7. trinn. Unnataka R7 og R8 fjerna. Alle mål på 7. trinn er dekte.` |
| 4c1 | `v9.1 (4c1): brøkfunksjonar, kredittkjøp og utforskande økonomi på 10. trinn` | `9 nye typar for M10-04, M10-07 og M10-08. Unnataket R9 fjerna. Eksisterande generatorar uendra (AK9).` |
| 4c2 | `v9.1 (4c2): kladdtypar i Øv meir` | `Oppgåvetypar på 10. trinn som krev kladd, er tilgjengelege i Øv meir, men ikkje i Sveip.` |
| 4d | `v9.1 (4d): versjon 9.1, README og release-tekstar` | `Versjon 9.1, cache matte-v17, README og RELEASE_OG_PR_v9.1.md.` |

Bruk gjerne commit-teksten økta foreslår dersom han er meir presis.

Er ei økt **delvis**: commit med `(delvis)` i tittelen. Start ny chat med same startmelding pluss linja `Hald fram frå siste seksjon i LOGG.md.`, og last opp filene frå klonen på nytt.

## Steg 3 – Rydd todo-mappa (etter 4d)

```bash
git mv dokumentasjon/todo-v9.1 dokumentasjon/arkiv-v9.1
git commit -m "Dokumentasjon: arkiver todo-v9.1"
git push
```

## Steg 4 – Pull request

1. GitHub: **Compare & pull request** for `v9.1`, base `main`.
2. Tittel: `Mattesveip v9.1 – alle kompetansemål dekte`
3. Skildring: lim inn PR-teksten frå `dokumentasjon/RELEASE_OG_PR_v9.1.md`.
4. Sjekk **Files changed**: ingen endringar i manifest.webmanifest, ikona eller LICENSE.
5. **Merge pull request → Create a merge commit**
   - Tittel: `Merge v9.1: alle kompetansemål dekte`
   - Beskriving: `Mattesveip v9.1 med nye oppgåvetypar på 7. og 10. trinn og kladdtypar i Øv meir.`
6. **Confirm merge** og **Delete branch**.

## Steg 5 – Tag og release

```bash
git switch main
git pull
git tag -a v9.1 -m "Mattesveip v9.1"
git push origin v9.1
```

GitHub: **Releases → Draft a new release** → vel tag `v9.1` → tittel `Mattesveip v9.1 – alle kompetansemål dekte` → lim inn releaseteksten frå `RELEASE_OG_PR_v9.1.md` → **Set as the latest release** → **Publish release**.

## Steg 6 – Kontroll etter publisering

1. **Actions**: vent til `pages build and deployment` er grøn.
2. Opne appen og last på nytt med **Ctrl+Shift+R** (mobil: lukk og opne appen).
3. Kontroller:
   - Om appen viser 9.1.
   - Min kunnskap viser ingen «Ikkje dekt i appen enno» på nokon av trinna.
   - 7. trinn: kapittel v4 og v8 finst.
   - 10. trinn: kladdoppgåver finst i Øv meir, men ikkje i Sveip.
   - Data frå v9.0 er der på begge trinn.
   - Ved ny vilkårstekst: appen ber om ny aksept.
4. Opne `tests.html` → 0 feila.
