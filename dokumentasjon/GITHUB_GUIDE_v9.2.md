# GitHub-guide for Mattesveip v9.2 (berre nettlesar, utan Git Shell)

Utgangspunktet er repoet ditt for Mattesveip på GitHub (tag `v9.1`). Alt blir gjort i nettlesaren. **Ingenting er gjort på GitHub av meg.** Pakka `mattesveip-v9.2-B.zip` må pakkast ut på maskina di først. Du lastar opp enkeltfiler (ikkje ZIP) med «Add file → Upload files».

## 1. Kva filer som skal lastast opp

Utgangspunktet er lista over filer som er endra frå v9.1, kontrollert mot ein `cmp`-samanlikning mellom pakka og filene frå B1-overleveringa (sjå punkt 2).

| Mappe på GitHub | Filer som skal lastast opp | Merknad |
|---|---|---|
| rot (`/`) | `index.html`, `sw.js`, `README.md`, `manifest.webmanifest`, `NOTICE.md` | `NOTICE.md` er endra fordi vilkårsteksten er endra (tekstversjon 4). `manifest.webmanifest` er laga på nytt frå spesifikasjonen i testen: samanlikn med fila i repoet. Viss ho er lik, gjer opplasting ingen skade. |
| `js/` | `config.js`, `motor.js`, `lareplan.js`, `oppgaver-1.js`, `oppgaver-2.js`, `oppgaver-3.js`, `tekst.js`, `tilstand.js`, `ui.js` | `config.js`, `motor.js`, `lareplan.js`, `oppgaver-3.js`, `tekst.js`, `tilstand.js` og `ui.js` er endra i v9.2. `oppgaver-1.js` og `oppgaver-2.js` er uendra frå A, men eg kan ikkje stadfeste mot v9.1-taggen at dei er like (sjå under); dei er med for tryggleiks skuld og kan lastast opp utan skade. |
| `tests/` | `tests.js`, `e2e.py` | Endra frå v9.1. |
| `dokumentasjon/` | `OVERLEVERING_v9.2_A.md`, `DEKNING_8_9.md`, `RELEASE_NOTES_v9.2.md`, `OVERLEVERING_v9.2_B.md`, `TESTRESULTAT_v9.2_B.md`, `GITHUB_GUIDE_v9.2.md` | Nye filer. |

**Filer som ikkje skal lastast opp:**
- `LICENSE` (generert av `lisensTekst()` med tom rettshavar; behald fila som alt ligg i repoet).
- `icon-192.png`, `icon-512.png`, `.github/`, `dokumentasjon/FELLES_KRAV_v9.0.md` og andre eksisterande filer: dei er ikkje i pakka og er ikkje endra.
- `MAT01-06.pdf` og `B1_OVERLEVERING_TIL_B2.md`: ikkje med i pakka og skal ikkje på GitHub.

**Filer som eg ikkje kan samanlikne mot v9.1-taggen:** `js/kjerne.js`, `js/main.js` og `tests.html` (og `js/oppgaver-1.js` og `js/oppgaver-2.js`). Dei er byte for byte like filene frå A (kontrollert i B1). Tabellen over endra filer i A-overleveringa har tomme filnamn, så eg kan ikkje sjå kva av dei som er endra frå v9.1. GitHub var ikkje tilgjengeleg (HTTP 403). **Dei kan lastast opp utan skade:** er dei like filene i repoet, viser GitHub «ingen endring» for dei. `kjerne.js`, `main.js` og `tests.html` treng du truleg ikkje laste opp; hald dei utanfor viss du vil ha færrast mogleg filer.

## 2. Kontroll gjort før du lastar opp

`cmp` mellom filene eg fekk i B1-overleveringa og pakka (sjå `TESTRESULTAT_v9.2_B.md` for sjekksummar):

| Fil (B2 mot B1) | Status |
|---|---|
| `index.html`, `sw.js`, `tests.html`, `js/config.js`, `js/kjerne.js`, `js/lareplan.js`, `js/main.js`, `js/oppgaver-1.js`, `js/oppgaver-2.js`, `js/tekst.js`, `js/tilstand.js`, `js/ui.js` | uendra |
| `js/motor.js` | endra (rekkjefølgje i `VANSKEKART`) |
| `js/oppgaver-3.js` | endra (fem rettingar) |
| `tests/tests.js` | endra |
| `tests/e2e.py` | endra |
| `README.md` | endra |
| `manifest.webmanifest`, `LICENSE`, `NOTICE.md` | laga i B2 (finst ikkje som opplasta fil frå B1) |

Det betyr at B2 har endra desse filene i appen og testane: `js/oppgaver-3.js` (fem rettingar), `js/motor.js` (berre rekkjefølgja på nøklane i `VANSKEKART` for 8., 9. og 10. trinn; innhaldet er uendra) `tests/tests.js` og `tests/e2e.py`, i tillegg til `README.md`. Alle andre appfiler er uendra frå B1. 

## 3. Framgangsmåte (nettlesar)

1. Opne repoet ditt for Mattesveip på GitHub og logg inn.
2. Klikk grenmenyen (som viser `main`), skriv `v9.2` i feltet og vel **Create branch: v9.2 from main**. Då blir alt gjort på grena `v9.2`, ikkje på `main`.
3. Kontroller at grenmenyen viser `v9.2`.
4. **Rot:** klikk **Add file → Upload files**. Dra inn `index.html`, `sw.js`, `README.md`, `manifest.webmanifest` og `NOTICE.md` frå den utpakka mappa. Vel **Commit directly to the `v9.2` branch**. Commit-melding: sjå punkt 4.
5. **js/:** opne mappa `js`, klikk **Add file → Upload files**, dra inn dei ni filene (`config.js`, `motor.js`, `lareplan.js`, `oppgaver-1.js`, `oppgaver-2.js`, `oppgaver-3.js`, `tekst.js`, `tilstand.js`, `ui.js`) og commit på same gren.
6. **tests/:** opne `tests`, last opp `tests.js` og `e2e.py`, commit.
7. **dokumentasjon/:** opne `dokumentasjon` (ho finst frå før), last opp dei seks dokumentfilene i punkt 1, commit. (Er mappa tom i nettlesaren, lag ho ved å skrive `dokumentasjon/` framfor filnamnet.)
8. Gå til **Pull requests → New pull request**, vel base `main` og samanlikn `v9.2`. Kontroller fanen **Files changed**: det skal vere om lag 14–16 endra app- og testfiler og 6 nye dokumentfiler (sjå punkt 6). Viser ei fil «ingen endring», er ho lik den i repoet, og det er greitt.
9. Fyll inn PR-tittel og PR-tekst (punkt 4) og klikk **Create pull request**.
10. Les gjennom endringane. Klikk **Merge pull request** når du er nøgd.
11. Lag release med tag `v9.2` (punkt 5).
12. Etter publisering: opne appen, ta ein hard omlasting, opne «Om appen» og kontroller at versjonen er 9.2. Appen oppdaterer seg ikkje midt i ei økt (ingen `skipWaiting`). Ein installert app kan trenge at du lukkar og opnar han att.

## 4. Tekstar til GitHub

**Commit-melding (eitt samla commit, eller same tekst per opplasting):**

```
v9.2: fire trinn (7.–10.), 43 kompetansemål, 16 nye oppgåvetypar
```

**Beskrivelse til commit (valfri):**

```
Støtte for 8. og 9. trinn. Alle 43 kompetansemål (11/10/11/11) står i appen med kopling til oppgåvetypar.
16 nye oppgåvetypar, 5 typar flytta frå 9. til 8. trinn. Typar frå v9.1 gir same oppgåver på 7. og 10. trinn.
Schema 13 og kopiformat 14 er uendra. Tekstversjon 4. Dokumentasjon og testar oppdaterte.
```

**PR-tittel:**

```
v9.2: 8. og 9. trinn, 43 kompetansemål og 16 nye oppgåvetypar
```

**PR-tekst:**

```
## Kva
Mattesveip v9.2 støttar 7., 8., 9. og 10. trinn.

- 43 kompetansemål (11 etter 7. trinn, 10 etter 8. trinn, 11 etter 9. trinn, 11 etter 10. trinn) med kopling til oppgåvetypar. Dei eigne progresjonsmåla frå køyring A er fjerna.
- 16 nye oppgåvetypar (8 for 8. trinn og 8 for 9. trinn). 5 typar er flytta frå 9. til 8. trinn.
- Oppgåvetypar per trinn: 61 / 148 / 221 / 294 (kladdfrie: 58 / 120 / 164 / 202).
- Min kunnskap, rapport, Innstillingar og Om appen viser måla for aktivt trinn. Kjeldeteksten seier at nokre mål er omsette, og at ordlyden i måla etter 8. og 9. trinn ikkje er kontrollert ordrett mot udir.no.
- Vilkårsteksten er endra (tekstversjon 4). Appen har ingen ny godkjenning ved ny tekstversjon.
- Rettingar i dei nye oppgåvene etter fagleg gjennomgang (B2): talgrunnlag i «misvisande statistikk», forklaring i primfaktorar-oppgåva, nynorsk og fleirtal i figurmønster, forklaring til tabellar med x-steg 2 og spørsmålet om firkantar.

## Uendra
7. trinn gir same oppgåver som i v9.1. Typane frå v9.1 gir same oppgåver på 7. og 10. trinn (referansehashar for 339 type-trinn-par). Schema 13, kopiformat 14, MAALVERSJON 2 og cache matte-v18 er uendra.

## Testar (TZ=Europe/Oslo)
- `node tests/tests.js`: 2469 bestått, 0 feila
- `node tests/tests.js v92`: 357 bestått, 0 feila
- `node tests/tests.js v9v`: 267 bestått, 0 feila
- `python tests/e2e.py alle` (Chromium, 320/360/412 px): 1096 bestått, 0 feila

## Kjende avgrensingar
- Ordlyden i dei 21 måla etter 8. og 9. trinn er omsett og ikkje kontrollert ordrett mot udir.no.
- Ikkje testa med ekte skjermlesar.
- Sjå dokumentasjon/OVERLEVERING_v9.2_B.md for open punkt.
```

## 5. Tag og release

1. Gå til **Releases → Draft a new release**.
2. **Choose a tag:** skriv `v9.2` og vel **Create new tag: v9.2 on publish**. Mål (target): `main` (etter at PR-en er fletta).
3. **Release title:**

```
Mattesveip v9.2 – 8. og 9. trinn og 43 kompetansemål
```

4. **Release-tekst:**

```
Mattesveip v9.2 støttar no 7., 8., 9. og 10. trinn.

Nytt
- 43 kompetansemål frå læreplanen MAT01-06 (11/10/11/11) med kopling til oppgåvetypar, vist i Min kunnskap og rapport.
- 16 nye oppgåvetypar for 8. og 9. trinn, og 5 typar flytta frå 9. til 8. trinn. 61 / 148 / 221 / 294 oppgåvetypar på 7. / 8. / 9. / 10. trinn.
- Oppgåver som krev kladd finst berre i Øv meir (papir og blyant). Sveip viser berre kladdefrie oppgåver.
- Du kan byte trinn når som helst utan at data går tapt.

Uendra
- 7. trinn og typane frå v9.1 gir same oppgåver som før. Lagringsformat (schema 13) og sikkerheitskopiformat (14) er uendra.

Kva du bør vite
- Nokre kompetansemål står slik dei er publiserte på udir.no, andre er omsette til nynorsk. Ordlyden i måla etter 8. og 9. trinn er ikkje kontrollert ordrett mot udir.no.
- Appen kan berre dokumentere dei delane av måla som kan øvast i ein app. 9 av 43 mål er dekte, 34 er delvis dekte.
- Ikkje testa med ekte skjermlesar.

Sjå dokumentasjon/RELEASE_NOTES_v9.2.md og dokumentasjon/DEKNING_8_9.md.
```

5. Kontroller at «Set as a pre-release» er av og «Set as the latest release» er på. Klikk **Publish release**.

## 6. Forventa tal i «Files changed»

Rot: 5 filer (`index.html`, `sw.js`, `README.md`, `manifest.webmanifest`, `NOTICE.md`). `js/`: 9. `tests/`: 2. `dokumentasjon/`: 6. Til saman 22 filer opplasta. GitHub viser berre dei som faktisk er endra: venta er om lag 14 endra filer (`index.html`, `sw.js`, `README.md`, `manifest.webmanifest`, `NOTICE.md`, sju `js/`-filer, `tests/tests.js`, `tests/e2e.py`, minus dei som alt er like) pluss 6 nye dokumentfiler. Viss `oppgaver-1.js`, `oppgaver-2.js`, `manifest.webmanifest` eller andre er like repoet, viser GitHub «ingen endring» for dei.

## 7. Viss noko går gale

- Feil fil lasta opp: opprett ein ny commit med rett fil. Ikkje bruk «Revert» før du har sett kva som er galt.
- Viss testane skal køyrast lokalt: `TZ=Europe/Oslo node tests/tests.js` (ca. 6 min), `TZ=Europe/Oslo node tests/tests.js v92` (ca. 12 min), `TZ=Europe/Oslo node tests/tests.js v9v` (ca. 18 min), `TZ=Europe/Oslo python tests/e2e.py alle` (ca. 24 min).
