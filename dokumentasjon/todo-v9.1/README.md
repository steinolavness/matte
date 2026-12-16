# todo-v9.1 – oppgradering av Mattesveip frå v9.0 til v9.1

Arbeidsgrunnlaget for v9.1, lagt inn etter release v9.0 (16.12.2026). Mappa blir arkivert etter 4d.

## Filer

| Fil | Innhald | Lastast opp i chat? |
|---|---|---|
| `README.md` | Denne oversikta | Nei |
| `KONTEKST_v9.1.md` | Arbeidsreglar, filkart, port, levering, status etter v9.0 og godkjend dekningsplan | Ja, 4b1–4c2 |
| `LOGG.md` | Status og testtal per økt. Økta oppdaterer ho | Ja, alle økter |
| `STARTMELDINGAR.md` | Ferdige startmeldingar og opplastingslister | Nei, kopier tekst |
| `PUBLISERING_v9.1.md` | Klone, arbeid per økt, commit, PR, tag og release | Nei |

## Avgrensingar som planen tek omsyn til

- Maks **20 filer** per opplasting, og zip kan ikkje lastast opp.
- Kvar økt for 4b1–4c2 bruker nøyaktig 20 filer: 17 appfiler + FELLES_KRAV_v9.0.md + KONTEKST_v9.1.md + LOGG.md.
- 4d bruker 17 appfiler + README.md + NOTICE.md + LOGG.md. Reglane står i startmeldinga.
- README, LICENSE og NOTICE er ikkje med i 4b1–4c2. Venta baseline i chat er difor 1 677, ikkje 1 680.
- Økta leverer endra filer som zip til nedlasting. Det er tillate; berre opplasting av zip er sperra.

## Rekkjefølgje

| Økt | Omfang | Nye typar | Etter økta |
|---|---|---|---|
| 4b1 | M07-07, M07-08, M07-09 | 5 + 6 opna | R7/R8 gjeld berre M07-10 og M07-11 |
| 4b2 | M07-10, M07-11 | 6 | R7 og R8 fjerna |
| 4c1 | M10-04, M10-07, M10-08 | 9 | R9 fjerna |
| 4c2 | Kladdtypar i Øv meir (A7) | – | – |
| 4d | Versjon 9.1, README, juridisk avgjerd, release-tekstar | – | Klar for release |

## Opne avgjerder før 4d

1. **«Siterte ordrett» i vilkåra:** 15 mål er omsette til nynorsk og ikkje siterte ordrett. Tilråding: ENDRE, med ny tekstVersjon. Det krev at brukarane godtek vilkåra på nytt.
2. **Rettshavar i LICENSE:** er i dag «Utviklaren av Mattesveip». Endre i main for hand om du vil ha namnet ditt der.

Start med steg 1 i `PUBLISERING_v9.1.md`.
