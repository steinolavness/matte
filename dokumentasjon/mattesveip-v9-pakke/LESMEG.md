# Mattesveip v8.0 → v9.0: oppgraderingspakke

Pakka inneheld alt som trengst for å starte og gjennomføre oppgraderinga til v9.0,
bortsett frå sjølve appfilene. Dei skal hentast frå `main` (publisert v8.0).

## Innhald

| Fil | Bruk | Lastast opp til Copilot? |
|---|---|---|
| `Mattesveip v9.0 prompt.docx` | Krav, datamodell, testar og delmål (fem økter) | Ja, i kvar økt |
| `OVERLEVERING.md` | Startoverlevering for økt 1a | Ja, i økt 1a (blir erstatta av ny etter kvar økt) |
| `STARTMELDINGAR.md` | Ferdige meldingar og fillister for kvar økt | Nei, kopier frå denne |
| `GUIDE_GITHUB_v9.md` | Steg for opplasting, rc1, kontroll, endeleg release, tilbakeføring | Nei |
| `LAERDOMAR_v8.md` | Kva som gjekk gale og rett i v8, og korleis det er handtert i v9 | Nei |
| `dokumentasjon/PLAN_v9.0.md` | Statusoversikt for repoet | Nei, commit til `main` |

## Rekkjefølgje

1. Kontroller at v8.0 er publisert og at greinene `v8-rc1` og `v8-final` er sletta (sjå `GUIDE_GITHUB_v9.md`, del 0).
2. Commit `dokumentasjon/PLAN_v9.0.md` til `main`, og køyr testane éin gong for å sjå at filkarttesten godtek fila.
3. Køyr økt 1a, 1b, 2a og 2b med meldingane i `STARTMELDINGAR.md`.
4. Publiser `v9.0-rc1`, kontroller på ekte eining og gå gjennom stikkprøva.
5. Køyr økt 3.
6. Publiser `v9.0`.

## Viktig

- Prompten i pakka er versjonen med **fem økter** (3a og 3b slått saman til økt 3).
  Den eldre versjonen med seks økter skal ikkje brukast.
- Appfilene er ikkje med. Det einaste sikre grunnlaget er det som faktisk ligg i `main`.
- Opplysningar om v8.0 i denne pakka er henta frå samtalane og er **ikkje kontrollerte mot repoet**.
  Feltet «Status v8.0» i `OVERLEVERING.md` må du fylle ut eller kontrollere før økt 1a.
