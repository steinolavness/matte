# Testplan for Samsung Galaxy – Matematikk som gir meining v7.0

Manuell test på ekte Samsung Galaxy med Chrome og Samsung Internet. Testen dekkjer det som ikkje kan testast i den automatiske testkøyringa: ekte touch, skjermtastatur, PWA-modus, TalkBack, filveljar, delingsmeny og «Lagre som PDF».

**Viktig:** Ikkje gjer destruktive testar (nullstilling, import, fjern namn) på ekte elevdata før du har ein verifisert sikkerheitskopi. Bruk ein eigen testprofil eller ein nettlesarprofil utan elevdata.

## Førebuing
1. Noter modell, Android-versjon, versjonen av Chrome og Samsung Internet, og skjermstorleiken.
2. Lag ein sikkerheitskopi frå den installerte v6.1 (Innstillingar → Sikkerheitskopi). Opne fila og kontroller at ho inneheld data.
3. Publiser v7.0 på ei testgrein eller testadresse på GitHub Pages, ikkje på produksjonsadressa.

## A. Oppgradering frå installert v6.1
| Steg | Forventa | OK |
|---|---|---|
| Opne den installerte v6.1-appen frå startskjermen etter at v7.0 er publisert | Appen opnar utan feil. Ny versjon tek over først når alle faner er lukka | ☐ |
| Lukk appen heilt og opne han på nytt | Heim viser kortet «Fullfør profilen din», ikkje velkomstflyten | ☐ |
| Sjekk Min kunnskap | Gamle svar, dagar og prøver er med | ☐ |
| Første oppstart etter oppgradering | Ingen milepælsmeldingar | ☐ |
| Fullfør profilen via kortet (namn, datoar) | Lagra. Plan, førebuing og rapport bruker gamle data | ☐ |

## B. Velkomstflyt (ny brukar)
| Steg | Forventa | OK |
|---|---|---|
| Opne appen i ein ny nettlesarprofil | Velkomstskjerm, ingen botnmeny | ☐ |
| Skriv namn med skjermtastaturet | Feltet blir ikkje skjult av tastaturet | ☐ |
| Android-tilbakeknapp på steg 3 | Går eitt steg tilbake, utkastet er bevart | ☐ |
| Last om sida midt i flyten | Same steg, same utkast | ☐ |
| Datofelt (`input type=date`) i Samsung Internet og Chrome | Datoveljaren opnar seg. Ugyldig dato gir forståeleg melding | ☐ |
| Start | Heim med helsing og nedteljing | ☐ |

## C. Profil, trinn og brytarar
| Steg | Forventa | OK |
|---|---|---|
| Endre namn og datoar under Innstillingar → Profil | Lagra straks | ☐ |
| Passert dato | Står som «(passert)» i Profil, er borte frå Heim | ☐ |
| Brytarane «Vis dagar på rad», «Vis meldingar om framgang», «Vis nedteljing og plan», «Bruk namnet mitt» | Verkar straks, også etter omlasting | ☐ |
| Trinnbyte 7 ↔ 10 | Ikkje mogleg i v7.0 (7. trinn er ikkje opna) | ☐ |

## D. Mattesveip og øving
| Steg | Forventa | OK |
|---|---|---|
| Fingersveip opp og ned | Neste og førre kort. Diagonale sveip og korte drag gjer ingenting | ☐ |
| Lang oppgåve på liten skjerm | Sida kan rullast og lesast utan at sveipen bytter kort | ☐ |
| Rask sveiping (om lag 20 sveip) | Ingen hopp, ingen dobbel registrering | ☐ |
| Fritekst med skjermtastaturet | Svarfelt og knappar er synlege over tastaturet | ☐ |
| Kladdeark med finger og penn | Teiknar jamt. Sida rullar ikkje medan du teiknar | ☐ |
| Kjensla ved sveiping | Jamn (om lag 60 fps). Noter hakking | ☐ |
| Dagsmål 5 | «Dagsmålet er nådd», ingen feiringsskjerm, ingen slutt | ☐ |
| Tilbakegest i PWA-modus | Går tilbake utan å lukke appen | ☐ |

## E. Øv meir
| Steg | Forventa | OK |
|---|---|---|
| Hausttentamen, Vårtentamen og Eksamen: heile flyten, lever | Rapport med poeng og anslag merkt som anslag. Ingen namn i resultatet | ☐ |
| Mine feil: «Prøv same oppgåve att» | Same oppgåve | ☐ |
| Øvingsark: «Skriv ut eller lagre som PDF» | Lys utskrift, fasit på eiga side, nøytral tittel | ☐ |

## F. Min kunnskap, plan og rapport
| Steg | Forventa | OK |
|---|---|---|
| Min kunnskap | Samandrag, måloppnåing (10 mål og repetisjon frå 7. trinn), tal og oppgåvetypar | ☐ |
| Mot tentamen/eksamen | Plan med kort per dag, førebuing i ord, knappar som startar øving | ☐ |
| Lag rapport med namn, «Lagre som PDF» | PDF-en har namn på forsida, trinn, regelbok, vilkår og norske teikn (æ, ø, å) | ☐ |
| Lag rapport utan namn | Nøytral forside. Filnamn og PDF-tittel utan namn | ☐ |
| Kontroller sidetal og botntekst i PDF-en (Chrome og Samsung Internet) | Noter om sidetal manglar (støtte for @page-margboksar varierer) | ☐ |
| «Del som tekst» | Delingsmenyen opnar seg | ☐ |
| Om appen, regelboka og vilkårssida på ekte skjerm | Lesbart, ingen vassrett rulling | ☐ |

## G. Sikkerheitskopi
| Steg | Forventa | OK |
|---|---|---|
| Last ned kopi utan namn | Fila har ikkje namn i filnamn eller innhald | ☐ |
| Last ned kopi med namn | Namnet er med | ☐ |
| Del kopi via delingsmenyen | Mottakar får fila som .txt | ☐ |
| Hent kopi via filveljar (.json og .txt) | Fila kan veljast (ikkje grå). Førehandsvising før noko blir erstatta | ☐ |

## H. TalkBack og tilgjengelegheit
| Steg | Forventa | OK |
|---|---|---|
| TalkBack på: velkomst, Heim, Mattesveip, Min kunnskap | Alle kontrollar har namn. «Oppgåve N» blir lese opp | ☐ |
| Systemtekst 130 % og 200 % | Ingen tekst blir kutta, ingen vassrett rulling | ☐ |
| Mørk modus og høgkontrast | Lesbart | ☐ |

## I. Offline
| Steg | Forventa | OK |
|---|---|---|
| Flymodus etter første besøk | Appen startar. Mattesveip, Min kunnskap og rapport fungerer | ☐ |
| Gå offline midt i ei økt | Økta held fram | ☐ |

## Rapportering
Noter avvik med modell, nettlesar, steg og skjermbilete. Avvik på datatap, namn i negativ samanheng eller eksterne førespurnader er kritiske.
