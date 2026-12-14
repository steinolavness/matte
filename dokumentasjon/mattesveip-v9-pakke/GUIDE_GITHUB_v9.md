# GitHub-guide – Mattesveip v9.0

Same opplegg som for v8.0: arbeid på greiner, førehandsversjon (rc1) før kontroll på ekte eining,
endeleg release etter økt 3.

## Del 0 – Før økt 1a

1. **v8.0 er ferdig:** Under **Releases** er `v8.0` merkt *Latest*.
2. **Rydd greiner:** Under **Branches**, slett `v8-rc1` og `v8-final` dersom dei finst.
3. **Commit planfila:** På `main`: **Add file → Create new file**, namn `dokumentasjon/PLAN_v9.0.md`,
   lim inn innhaldet frå pakka, commit `Plan for v9.0`.
4. **Hent appfilene:** **Code → Download ZIP**, pakk ut. Dei 17 appfilene herifrå er utgangspunktet for 1a.
5. **Sikkerheitskopi:** Opne appen på kvar eining med data → **Innstillingar → Lag sikkerheitskopi**.
   Lagre fila utanfor nettlesaren.

## Del A – Mellom øktene

Du treng ikkje laste noko opp til GitHub mellom 1a, 1b, 2a og 2b. Ta vare på zip-fila og
`OVERLEVERING.md` frå kvar økt i ei lokal mappe (til dømes `v9/1a`, `v9/1b` …). Det gir deg
eit tilbakefallspunkt om ei økt øydelegg noko.

## Del B – Publiser v9.0-rc1 (etter 2b)

Publisering går ut til alle brukarar. Første opning migrerer data til schema 12, og det kan ikkje
angrast i appen. Ta sikkerheitskopi (del 0, punkt 5) først.

1. **Ny grein:** greinvelgaren → `v9-rc1` → *Create branch from main*.
2. **Last opp:** Pakk ut zip-fila frå 2b. Stå på `v9-rc1`. **Add file → Upload files**.
   Dra **innhaldet** i mappa (filer og undermapper), ikkje rotmappa.
   Commit-melding: `Mattesveip v9.0-rc1: 7. og 10. trinn med fritt trinnbyte (økt 1a–2b)`.
3. **Slett filer** som OVERLEVERING.md seier er fjerna (opplasting slettar aldri).
4. **Kontroller plassering:** `js/ui.js`, ikkje `mattep7/js/ui.js`.
5. **PR:** base `main`, compare `v9-rc1`. Tittel `Mattesveip v9.0-rc1`.
   Skildring: endringslista frå OVERLEVERING.md og «Ikkje gjort enno: L-testar, mutasjonstest,
   opning av 7. trinn (verifisert7), sluttdokumentasjon.» → **Merge**.
6. **Release:** **Draft a new release** → tag `v9.0-rc1` (target `main`) →
   tittel `Mattesveip v9.0-rc1 (førehandsversjon)` → kryss av **Set as a pre-release** → **Publish**.
7. **Vent på Pages:** **Actions** → `pages build and deployment` grøn.

## Del C – Kontroll på ekte eining og stikkprøve

1. **Få oppdateringa:** Nettlesar: last på nytt to gonger. Installert app: lukk heilt, opne, lukk, opne.
   **Om appen** skal vise rc1/9.0.
2. **Kontroll:** Gå gjennom `dokumentasjon/KONTROLL_EKTE_EINING_v9.md` på telefon (Chrome og PWA),
   nettbrett og PC. OK / Avvik / Kommentar per punkt.
3. **Stikkprøve:** Gå gjennom `dokumentasjon/STIKKPROVE_7.md` (40 oppgåver), helst med ein lærar på
   mellomtrinnet. Merk fagleg feil, for vanskeleg språk og feil nivå.
4. **Vurder:**

| Resultat | Handling |
|---|---|
| Alt OK eller små avvik | Gå til økt 3 |
| Kritisk feil i trinnbyte, layout eller oppgåver | Behald rc1, feilen blir retta i økt 3 |
| Data forsvinn eller appen startar ikkje | Tilbakefør straks (del F) |

7. trinn er framleis stengt for vanlege brukarar i rc1 (`verifisert7 = false`), så stikkprøva
gjeld innhald som ingen elevar ser enno. Bruk den eksisterande opningsmekanismen som er
dokumentert i OVERLEVERING.md for å teste 7. trinn.

## Del D – Endeleg publisering (etter økt 3)

1. **Ny grein** `v9-final` frå `main`.
2. **Last opp** innhaldet i `mattep7.zip`. Slett filer som er fjerna.
3. **README, LICENSE, NOTICE:** README kjem med frå økt 3. Rediger LICENSE og NOTICE.md direkte på
   GitHub berre dersom økt 3 gir ny tekst.
4. **PR** `v9-final` → `main` med PR-teksten frå økt 3 → **Merge**.
5. **Release:** tag `v9.0`, target `main`, release-tekst frå økt 3, legg ved `mattep7.zip`.
   **Set as the latest release** på, **pre-release** av → **Publish**.
6. **Etterpå:** Pages-bygget grønt, opne appen to gonger, sjekk versjon 9.0, trinnval og data.
   Slett `v9-rc1` og `v9-final`. Oppdater PLAN_v9.0.md.

## Del E – Viss ei grein blir utdatert

Endrar du `main` (til dømes slettar filer) etter at du laga `v9-final`:
- Har du PR frå `v9-final` til `main`: **Update branch** nedst i PR-en.
- Elles: **New pull request** med base `v9-final` og compare `main` → merge.
- Konflikt der fila er sletta i `main` men endra i `v9-final`: slett fila manuelt i `v9-final`
  dersom ho skal vere borte.

## Del F – Tilbakeføring

1. Opne den sist merga PR-en → **Revert** → merge revert-PR-en.
   Etter rc1 er `main` då tilbake til v8.0; etter endeleg release tilbake til rc1.
2. Einingar som har opna v9, har migrerte data (schema 12). Gjenopprett frå sikkerheitskopien via
   **Innstillingar → Importer**. Det er ikkje kontrollert at v8.0 les schema 12 rett;
   sikkerheitskopien er den sikre vegen tilbake.
