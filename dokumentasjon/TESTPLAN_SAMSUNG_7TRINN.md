# Testplan for Samsung Galaxy – 7. trinn og trinnbyte (v7.1)

Manuell test på ekte Samsung Galaxy med Chrome og Samsung Internet. Køyr han i tillegg til TESTPLAN_SAMSUNG_v7.md.

**Ikkje test på ekte elevdata utan ein verifisert sikkerheitskopi.** Bruk ein eigen nettlesarprofil eller ei testadresse.

## Før du startar
7. trinn er stengt i v7.1 til målista er stadfesta. For å teste:
1. Kontroller lista over kompetansemål etter 7. trinn på udir.no (MAT01-06, kv1026) mot `KOMPETANSEMAAL` i `js/lareplan.js`.
2. Er lista komplett: set `verifisert7: true` i `LAEREPLAN_META` i `js/lareplan.js`, og publiser til testadressa.
3. Manglar det mål: legg dei inn ordrett først (eller be om ei ny køyring), og vent med å opne trinnet.

## A. Ny elev på 7. trinn
| Steg | Forventa | OK |
|---|---|---|
| Opne appen i ein ny nettlesarprofil | Velkomst. Steg 3 viser to store val: 7. og 10. trinn | ☐ |
| Vel 7. trinn | Datosteget blir hoppa over. Oppsummeringa viser ikkje datoar | ☐ |
| Start | Heim: «Hei, 7.‑klassing! 👋» (eller namnet), ingen nedteljing | ☐ |
| Les heile Heim, Mattesveip, Øv meir og Min kunnskap | Ingen ord som tentamen, eksamen, karakter eller 10. trinn (unnateke «Tentamen og eksamen er ikkje aktuelt på 7. trinn.» i Øv meir) | ☐ |

## B. Oppgåvene
| Steg | Forventa | OK |
|---|---|---|
| Mattesveip: 20 kort | Fleirval, enkle tal, korte setningar. Ingen konjugatsetning, potensar eller funksjonar | ☐ |
| Øv meir: fire kapittel (tal, brøk, prosent, likningar) | Kapitteløving blandar fleirval og fritekst | ☐ |
| Skjermtastatur ved fritekst (brøk, negative tal) | Minusteikn og brøkstrek kan skrivast. Svar som «−5» og «3/4» blir godkjende | ☐ |
| Samansette oppgåver (brøk, prosent, likning) | Delspørsmål a, b, c kan svarast på kvar for seg | ☐ |

## C. Min kunnskap og rapport
| Steg | Forventa | OK |
|---|---|---|
| Min kunnskap | Sju mål etter 7. trinn, ingen repetisjonsdel, ingen førebuing eller plan | ☐ |
| Lag rapport og «Lagre som PDF» i Chrome og Samsung Internet | Forsida viser «Trinn: 7. trinn». Ingen dato- eller prøvedel. Norske teikn er rette | ☐ |
| Om appen og regelboka | Måla etter 7. trinn, ingen tentamen, eksamen eller karakter | ☐ |

## D. Trinnbyte
| Steg | Forventa | OK |
|---|---|---|
| Innstillingar → Profil → 10. trinn | Byte utan stadfesting. Tilbod om datoar (blokkerer ikkje) | ☐ |
| Legg inn ein eksamensdato | Heim viser nedteljing | ☐ |
| Profil → 7. trinn | Stadfestingsdialog. Etter byte: datoane står lagra, men blir ikkje viste | ☐ |
| Mattesveip rett etter byte | Ny økt (kort 1), berre oppgåver for trinnet | ☐ |
| Første svar etter byte | Ingen milepælsmelding med ein gong | ☐ |
| Tilbakegest i PWA-modus under trinnbyte | Appen blir ikkje lukka, ingen dobbel lagring | ☐ |

## E. Tilgjengelegheit og offline
| Steg | Forventa | OK |
|---|---|---|
| TalkBack på 7. trinn: velkomst, Mattesveip, Min kunnskap | Alle kontrollar har namn | ☐ |
| Systemtekst 200 % | Ingen tekst blir kutta, ingen vassrett rulling | ☐ |
| Flymodus | Mattesveip og Min kunnskap fungerer | ☐ |
