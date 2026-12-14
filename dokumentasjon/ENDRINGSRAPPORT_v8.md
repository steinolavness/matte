# Endringsrapport – Mattesveip v8.0 (frå v7.1)

v8.0 gjer appen til ei sveipebasert øvingsapp med nytt namn, fjernar prøve-, dato- og planfunksjonane og skriv sveipemotoren på nytt. Generatorane for 10. trinn er uendra (fixtur, AK10).

## Namn og meny
- Appen heiter **Mattesveip** (tittel, manifest, h1 på Heim, utskrift «Mattesveip – status», rapportforside «Mattesveip – Status i matematikk», README, NOTICE, LICENSE). Standard rettshavar: «Utviklaren av Mattesveip».
- Botnmeny: Heim, **Sveip**, Øv meir, Min kunnskap. «Sveip» ligg i éin konstant.
- Øv meir: berre «Dette bør du øve på no», Kapittel og Mine feil.

## Fjerna
- Tentamen, eksamen, prøver og prøverapport, karakterestimat og karaktergrenser.
- Datoar, nedteljing, øvingsplan og førebuingsstatus, inkludert datosteget i velkomsten (stega er no 2, 3 og 5 for begge trinn).
- Dagsmål og kortet «I dag», kladd og kladdeark, øvingsark og «Dette kan eg ikkje enno» (eigenvurdering).
- Tilhøyrande parametrar i config.js, lareplan.js og regelboka.

## Nytt
- **Dagar på rad (streak):** ein dag tel når det er minst 3 ferdige kort den dagen (lokal kalenderdato). Vist som «🔥 N» på Heim og i Sveip når brytaren er på. Aldri melding når rekkja blir broten.
- **Meistringsfangst:** hint, feil svar og «Vis løysinga» blir logga og påverkar status, Mine feil («Viste løysinga»), anbefalingar («Brukte hint eller løysing ofte») og måloppnåing. Parametrar i `KOMPETANSE.meistring`, dokumenterte i regelboka.
- **Sveip på éin skjerm:** topplinje, kortflate og botnmeny innanfor 100dvh. Kortflata rullar ikkje. Hint, tilbakemelding og løysing er overlegg i kortet. Skrift og figur blir skalerte trinnvis ned ved behov. Nytt oppsett `side2` (alternativ 2 × 2 i sidekolonna) for låge liggjande skjermar.
- **Ny sveipemotor (Pointer Events):** kortet følgjer fingeren, byte ved drag over 20 % eller fart over 0,4 px/ms, elles fjærar kortet tilbake. Retningslås, to fingrar blir ignorerte og trykk på alternativ navigerer aldri. På PC: musedrag, hjul og styreplate (eitt kort per gest), piltastar, PageUp/PageDown og synlege knappar for førre og neste. Redusert rørsle blir respektert.

## Data og migrering
- Schema 11, versjonert og idempotent. Loggen blir bevart (også gamle prøvepostar). Datoar for tentamen og eksamen blir sletta frå profilen. Dagar på rad blir rekna på nytt frå loggen. Dagar som ikkje kan rekonstruerast, blir bevarte.
- Sikkerheitskopi versjon 12. Kopiar v8–v11 kan framleis importerast, men datoar i dei blir ignorerte.
- Lagringsnøklane er uendra. Cache `matte-v15`.

## Juridisk
- Vilkår tekstversjon 2, appversjon 8.0. Sjå JURIDISK_OG_PERSONVERN_v8.md.

## Kjende avvik
- AK1: naudrulling inne i kortet for nokre 10.-trinnstypar på svært låge skjermar (640×300, og 892×340 med 130 %). Sjå TESTRAPPORT_v8.md.
