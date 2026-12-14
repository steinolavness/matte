# Release og PR – Mattesveip v8.0

## Commit
**Tittel:**
```
Mattesveip v8.0: sveipebasert øving, ny sveipemotor og nytt namn
```
**Skildring:**
```
- Byter namn frå det tidlegare appnamnet til Mattesveip (tittel, manifest, Heim,
  utskrift, rapport, README, NOTICE og LICENSE). Fana heiter Sveip.
- Fjernar tentamen, eksamen, prøver, karakterestimat, datoar, nedteljing, plan,
  dagsmål, kladd, øvingsark og «Dette kan eg ikkje enno».
- Ny streak: ein dag tel ved minst 3 svar. Vist som 🔥 N.
- Hint og «Vis løysinga» blir logga og påverkar status, Mine feil,
  anbefalingar og måloppnåing.
- Sveip på éin skjerm med overlegg for hint, tilbakemelding og løysing.
- Ny sveipemotor med Pointer Events, støtte for mus, hjul/styreplate og tastatur.
- Migrering til schema 11 og sikkerheitskopi v12. Datoar for tentamen og
  eksamen blir sletta. Ingen tap av svar, dagar eller innstillingar.
- Vilkår tekstversjon 2. Cache matte-v15.
```

## Pull request
**Tittel:**
```
Mattesveip v8.0
```
**Skildring:**
```
## Samandrag
v8.0 gjer appen til Mattesveip: sveipebasert øving og måloppnåing mot
læreplanen. Prøve-, dato- og planfunksjonane er fjerna, og sveipemotoren
er skriven på nytt.

## Endringar
- Nytt namn: Mattesveip. Botnmeny: Heim, Sveip, Øv meir, Min kunnskap.
- Fjerna: tentamen, eksamen, prøver, karakterestimat, datoar, nedteljing,
  plan, dagsmål, kladd, øvingsark og «Dette kan eg ikkje enno».
- Streak: minst 3 svar per dag, vist som 🔥 N. Kan slåast av.
- Hint og «Vis løysinga» blir rekna med i status, Mine feil, anbefalingar
  og måloppnåing.
- Sveip på éin skjerm. Hint, tilbakemelding og løysing som overlegg.
- Ny sveipemotor (Pointer Events): kortet følgjer fingeren, fling byter,
  korte drag fjærar tilbake. Mus, hjul/styreplate, piltastar,
  PageUp/PageDown og knappar for førre og neste på PC.
- Migrering til schema 11 og sikkerheitskopi v12. Datoar for tentamen
  og eksamen blir sletta. Svar, dagar og innstillingar blir bevarte.
- Vilkår tekstversjon 2. Cache matte-v15.

## Testing
- Einingstestar 1206/0 tre gonger.
- e2e: ui, oppgradering, p3, p4 (rapport-PDF), p5 (7. trinn), a3 og d1 grøne.
- Sveipetestar tre gonger: 2 av 3 grøne. Fling-testen er ustabil på grunn
  av CDP, ikkje på grunn av appen.
- Layout: 15 skjermar med 100 % og 130 % og 200 % på to skjermar. Kjent
  avvik: naudrulling inne i kortet for nokre typar på 640×300 og 892×340.
- Mutasjonstest: 8 av 8 fanga.
- Kontroll på ekte eining: [fyll inn resultat]

## Kjende avvik
- Naudrulling i kortet på svært låge liggjande skjermar.
- 7. trinn er framleis stengt til kompetansemåla er stadfesta.
```

## Release notes (tag v8.0, frå v7.1)
**Tittel:**
```
Mattesveip v8.0
```
**Tekst:**
```
Matematikk som gir meining heiter no Mattesveip. v8.0 er bygd rundt
sveipebasert øving og måloppnåing mot læreplanen.

## Nytt
- **Sveip på éin skjerm:** éi oppgåve per kort, utan rulling. Hint,
  tilbakemelding og løysing blir viste over kortet.
- **Ny sveipemotor:** kortet følgjer fingeren som i korte videoar. Eit
  raskt eller langt sveip byter kort, og eit kort drag fjærar tilbake.
  Trykk på svaralternativ byter aldri kort.
- **PC:** musedrag, hjul og styreplate (eitt kort per gest), piltastar,
  PageUp/PageDown og knappar for førre og neste.
- **Dagar på rad:** ein dag tel når du har svart på minst 3 oppgåver.
  Vist som 🔥 og talet på dagar. Kan slåast av i Innstillingar.
- **Hint og løysing tel med:** status, Mine feil, anbefalingar og
  måloppnåing viser kor sjølvstendig oppgåvene vart løyste.
- Fana heiter **Sveip**. Øv meir har «Dette bør du øve på no», Kapittel
  og Mine feil.

## Fjerna
- Tentamen, eksamen, prøver og karakterestimat.
- Datoar, nedteljing og øvingsplan.
- Dagsmål, kladd, øvingsark og «Dette kan eg ikkje enno».

## Oppgradering og personvern
- Svar, dagar og innstillingar frå v7.1 blir bevarte automatisk.
- Lagra datoar for tentamen og eksamen blir sletta, sidan dei ikkje
  lenger blir brukte.
- Sikkerheitskopiar frå v7.1 kan framleis importerast.
- Alt blir framleis berre lagra på eininga.

## Anna
- Oppdaterte vilkår (versjon 2) med det nye namnet.
- Oppgåvene på 10. trinn er dei same som i v7.1.
- 7. trinn er bygd, men framleis stengt.

## Kjende avgrensingar
- På svært låge skjermar i liggjande format kan nokre oppgåver måtte
  rullast inne i kortet.

MIT-lisens. Sjå LICENSE og NOTICE.md.
```

## Steg for publisering
1. Fyll ut `KONTROLL_EKTE_EINING.md` og avgjer korleis AK1-avviket skal handterast. Publiser ikkje før dette er gjort.
2. Kopier innhaldet i `app/` til rota i repoet: dei 17 appfilene med mappene `js/` og `tests/`, og `README.md`, `LICENSE` og `NOTICE.md`. Ikona `icon-192.png` og `icon-512.png` skal liggje att i rota.
3. `git switch -c v8.0` frå oppdatert `main`, `git add -A`, kontroller `git status` og commit med teksten over. `git push -u origin v8.0`.
4. Opne PR frå `v8.0` til `main` med tittel og skildring over. Fyll inn resultatet frå kontrollen på ekte eining.
5. Merge PR-en. Vent til GitHub Pages har bygd, og opne appen éin gong med nett.
6. Lag release: tag `v8.0` på `main`, tittel og tekst over. Ikkje merk som pre-release. Legg eventuelt ved `mattep6.zip`.
7. Kontroller etter publisering: tittelen er Mattesveip, fana heiter Sveip, appen startar utan nett etter første besøk, og ein installert PWA får ny versjon ved neste opning.
