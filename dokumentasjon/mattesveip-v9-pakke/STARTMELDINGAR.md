# Startmeldingar og fillister – Mattesveip v9.0

Start kvar økt i ein **ny samtale**. Last opp filene, lim inn meldinga.

## Felles filliste (19 filer)

| # | Fil | Mappe i repoet |
|---|---|---|
| 1 | index.html | rot |
| 2 | sw.js | rot |
| 3 | manifest.webmanifest (ev. som manifest.json.txt) | rot |
| 4 | tests.html | rot |
| 5 | config.js | js/ |
| 6 | kjerne.js | js/ |
| 7 | motor.js | js/ |
| 8 | lareplan.js | js/ |
| 9 | oppgaver-1.js | js/ |
| 10 | oppgaver-2.js | js/ |
| 11 | oppgaver-3.js | js/ |
| 12 | tekst.js | js/ |
| 13 | tilstand.js | js/ |
| 14 | ui.js | js/ |
| 15 | main.js | js/ |
| 16 | tests.js | tests/ |
| 17 | e2e.py | tests/ |
| 18 | OVERLEVERING.md | frå førre økt |
| 19 | Mattesveip v9.0 prompt.docx | denne pakka |

| Økt | Appfilene (1–17) frå | OVERLEVERING.md frå | Ekstra |
|---|---|---|---|
| 1a | `main` (v8.0): Code → Download ZIP | denne pakka | – |
| 1b | zip frå 1a | 1a | – |
| 2a | zip frå 1b | 1b | – |
| 2b | zip frå 2a | 2a | – |
| 3 | `main` etter rc1 | 2b | README.md frå `main` (fil 20) |

Endrar ei økt fillista (ny, sletta eller omdøypt fil), gjeld lista i siste OVERLEVERING.md.

## Kontroll etter kvar økt (2 minutt)

- Testtal før og etter frå ei faktisk køyring.
- Porten er oppfylt, eller avvika er lista.
- Zip og OVERLEVERING.md kan lastast ned.
- Oppdater `dokumentasjon/PLAN_v9.0.md`.

---

## KØYRING 1a

```text
KØYRING 1a (delmål A)

Les heile prompten i Mattesveip v9.0 prompt.docx, men gjer berre økt 1a: steg 0, A1–A5.
Dei 17 appfilene er v8.0 frå main, lasta opp utan mappestruktur; plasser dei etter seksjon 7.
Fyll ut «Status v8.0» i OVERLEVERING.md med det du måler i steg 0.
Port: M-nivå grønt, AK1, AK3–AK6 og AK10. Lever zip og OVERLEVERING.md.
```

## KØYRING 1b

```text
KØYRING 1b (delmål B)

1a er ferdig, sjå OVERLEVERING.md. Dei 17 appfilene er lasta opp utan mappestruktur; plasser dei etter seksjon 7 i prompten. Gjer berre B1–B5.
Port: M-nivå grønt, AK2, AK11 og AK12, komplett inventartabell. Lever zip og OVERLEVERING.md.
```

## KØYRING 2a

```text
KØYRING 2a (delmål C)

1b er ferdig, sjå OVERLEVERING.md. Dei 17 appfilene er lasta opp utan mappestruktur; plasser dei etter seksjon 7 i prompten. Gjer berre C1–C4. Ikkje skriv kompetansemål etter minnet.
Port: M-nivå grønt og AK7. Lever zip og OVERLEVERING.md med dekningsmatrisa.
```

## KØYRING 2b

```text
KØYRING 2b (delmål D)

2a er ferdig, sjå OVERLEVERING.md. Dei 17 appfilene er lasta opp utan mappestruktur; plasser dei etter seksjon 7 i prompten. Gjer berre D1–D5.
Port: M-nivå grønt, AK8 og AK9. Lever zip, OVERLEVERING.md, STIKKPROVE_7.md og KONTROLL_EKTE_EINING_v9.md.
```

## Mellom 2b og 3

Publiser `v9.0-rc1`, kontroller på ekte eining og gå gjennom stikkprøva. Sjå `GUIDE_GITHUB_v9.md`, del B og C.

## KØYRING 3

```text
KØYRING 3 (delmål E og F)

2b er ferdig og publisert som v9.0-rc1, sjå OVERLEVERING.md. Dei 17 appfilene er henta frå main og lasta opp utan mappestruktur; plasser dei etter seksjon 7 i prompten. README.md er lasta opp i tillegg.
Resultat frå kontrollen på ekte eining og stikkprøva:
[lim inn tabellane med OK/avvik/kommentar]

Fase E: Rett kritiske avvik først, køyr deretter L-nivå og mutasjonstesten. Port: mutasjon ≥ 7 av 8 og status for AK1–AK14.
Fase F berre når porten for E er grøn: F1–F4. Ikkje endre appkoden utover F1 og versjonsnummer.
Er porten for E ikkje grøn, eller blir kapasiteten knapp: stopp etter E og lever.
Gi meg commit-, PR- og release-tekst for v9.0 (endringar frå v8.0). Lever mattep7.zip og OVERLEVERING.md med liste over filer endra sidan rc1.
```

## KØYRING 3, fase F (berre ved behov)

```text
KØYRING 3, fase F

Fase E er ferdig med grøn port, sjå OVERLEVERING.md. Gjer berre F1–F4. Ikkje endre appkoden utover F1 og versjonsnummer.
Gi meg commit-, PR- og release-tekst for v9.0 (endringar frå v8.0). Lever mattep7.zip og OVERLEVERING.md.
```

## Viss ei økt stoppar undervegs

```text
Køyringa stoppa. Hald fram frå arbeidskopien du har, ikkje start på nytt.
Fullfør det påbegynte delmålet i ein konsistent tilstand, køyr testane, og lever zip og OVERLEVERING.md
som skil mellom ferdig, delvis ferdig og ikkje starta.
```
