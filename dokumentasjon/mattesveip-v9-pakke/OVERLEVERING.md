# OVERLEVERING – Mattesveip v9.0, før økt 1a

**Utgangspunkt:** publisert Mattesveip v8.0 på `main`.
**Neste økt:** 1a (delmål A: datamodell, migrering og trinnbyte).
**Prompt:** `Mattesveip v9.0 prompt.docx` (fem økter).

## Delmålstabell

| Økt | Delmål | Status | Port |
|---|---|---|---|
| 1a | A Datamodell, migrering, trinnbyte | ikkje starta | AK1, AK3–AK6, AK10 |
| 1b | B Brukargrensesnitt, rapport, tekstar | ikkje starta | AK2, AK11, AK12 |
| 2a | C Læreplan 7. trinn og kopling | ikkje starta | AK7 |
| 2b | D Oppgåvebank 7. trinn | ikkje starta | AK8, AK9 |
| – | Utviklaren: rc1, ekte eining, stikkprøve | ikkje starta | Ingen kritiske avvik |
| 3 | E L-nivå og retting, F opning og pakking | ikkje starta | Mutasjon ≥ 7/8, AK1–AK14 |

## Status v8.0 (utviklaren fyller ut eller kontrollerer)

| Punkt | Verdi |
|---|---|
| Release-tag | v8.0 |
| Testtal frå siste køyring (bestått / feila / ikkje køyrde) | _fyll ut frå OVERLEVERING.md i v8.0_ |
| AK-status v8 (AK1–AK14 i PROMPT 6) | _fyll ut_ |
| Kjende avvik ved release | _fyll ut_ |
| Schema / kopiformat i v8.0 | Forventa 11 / 12 etter PROMPT 6. Kontroller i `js/tilstand.js`. |
| `verifisert7` | Forventa `false`. Kontroller i `js/config.js`. |
| Hashverdiar for 10. trinn | Blir målte i steg 0 i økt 1a og er referanse for AK9. |

## Kjende fakta frå tidlegare arbeid (ikkje kontrollerte mot v8.0)

- **7. trinn:** I ei testkøyring på v7.1-basis (14.12.2026) rapporterte dekningstesten
  44 typar for 7. trinn, 64 % på nivå A (A 28, B 10, C 6). Målet i AK8 er 90 % A og ingen C.
  Typar på C i den køyringa: p.tal.neg, p.brok.konv, 5.1, 5.2, n.s.prosent, n.s.brok.
  Talet skal målast på nytt i D1.
- **Loggpostar:** Feltet `k` finst allereie med verdiane 7, 10 og `"ukjend"`. Prompten krev at
  `"ukjend"` blir lese som 10.
- **Lagringsnøklar:** `matte.v8.*` (profil, utkast, milepæl m.fl.). Skal behaldast i v9.
- **Testfila:** var 868 kB i v7.1. PROMPT 6 kravde under 200 kB etter kompaktering.
  Kontroller storleiken i v8.0 før økt 1a.

## Kjende praktiske problem

- `manifest.webmanifest` har vore vanskeleg å laste opp. Gi fila namnet `manifest.json.txt`;
  prompten handterer det.
- Ikonfilene (`icon-192.png`, `icon-512.png`) blir ikkje lasta opp. Testane markerer dei som
  «ikkje kontrollert». Det er forventa.
- Opplastingsgrensa er 20 filer. Økt 1a–2b bruker 19, økt 3 bruker 20.
- Filkarttesten avviser filer utanfor kartet (sjå `LAERDOMAR_v8.md`). Kontroller at
  `dokumentasjon/PLAN_v9.0.md` ikkje får testen til å feile.

## Opne avgjerder

- **Streak per trinn (AK5):** 2 svar på kvart trinn same dag gir ingen streak. Vald løysing;
  endre AK5 før økt 1a dersom du vil telje svar på tvers av trinn.
- **Kompetansemål 7. trinn:** Må kontrollerast mot udir.no dersom økt 2a ikkje har nettilgang.

## Filer

Ingen appfiler er endra. Neste økt startar frå dei 17 appfilene i `main`.
