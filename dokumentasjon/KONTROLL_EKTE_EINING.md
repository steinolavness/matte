# Kontroll på ekte eining – Mattesveip v8.0

**Tid:** om lag 15 minutt · **Versjon:** v8.0, etter køyring 2 (D og E) · **Kryss av i kolonna Resultat:** OK eller Avvik, og skriv kommentar ved avvik.

Last opp utfylt fil (eller skriv resultatet i meldinga) i KØYRING 3. Kritiske avvik blir retta før release.

## Førebuing (2 min)

| Eining | Nettlesar / modus | Modell og OS-versjon |
|---|---|---|
| Telefon: Galaxy S25 eller A55 | Chrome **og** installert PWA (Legg til på startskjermen) | |
| Nettbrett | Chrome eller Safari | |
| PC | Chrome eller Edge, med mus **og** styreplate | |

- Opne appen frå same adresse som før (GitHub Pages eller lokal testtenar). Lukk alle gamle faner og last på nytt éin gong, slik at den nye service workeren (cache `matte-v15`) blir teken i bruk.
- Ta ein sikkerheitskopi frå v7.1 på førehand dersom du skal teste punkt 7 (Innstillingar → Sikkerheitskopi → Lagre kopi).

## Sjekkliste

| # | Kontroll | Eining | Resultat (OK / Avvik) | Kommentar |
|---|---|---|---|---|
| 1a | **Sveip opp og ned med fingeren** i fana Sveip: kortet følgjer fingeren loddrett, og neste eller førre kort er synleg under eller over. | Telefon (Chrome) | | |
| 1b | **Fling:** eit kort, raskt sveip byter kort. | Telefon (Chrome) | | |
| 1c | **Kort drag fjærar tilbake:** dra sakte om lag ein femdel av skjermen og slepp. Kortet glir tilbake utan byte. | Telefon (Chrome) | | |
| 1d | Same som 1a–1c i **installert PWA**. Sjekk òg at sida aldri rullar eller «drar» heile appen (ingen dra-for-å-oppdatere). | Telefon (PWA) | | |
| 1e | Sveip ned på **første kort**: kortet strekkjer seg litt og fjærar tilbake (gummiband). | Telefon | | |
| 1f | Sveip som startar **like ved eller på eit svaralternativ** byter ikkje kort (bevisst val). Vurder om det er plass nok til å sveipe på resten av kortet. | Telefon | | |
| 2a | **Trykk på alternativ:** svaret blir registrert, og det blir ingen navigasjon. Prøv òg eit litt «slurvete» trykk med lita rørsle. | Telefon | | |
| 2b | **Vassrett eller diagonal rørsle** over kortet gir ingen navigasjon. | Telefon | | |
| 2c | **To fingrar** (klyp eller to-fingers drag) gir ingen navigasjon. | Telefon | | |
| 3a | **Éin skjerm, ståande:** bla gjennom fem tilfeldige kort. Sida rullar ikkje, og alle alternativ er heilt synlege. | Telefon | | |
| 3b | **Éin skjerm, liggjande:** same som 3a med telefonen på tvers. | Telefon | | |
| 3c | Same som 3a på **nettbrett** (ståande og liggjande). | Nettbrett | | |
| 4a | **Hint:** opne Hint. Arket legg seg over nedre del av kortet og skyv ikkje innhaldet. «Lukk» og Escape (PC) lukkar. | Telefon og PC | | |
| 4b | **«Vis løysinga»:** løysinga kjem i arket nedst, utan at innhaldet blir skyvt. «Neste oppgåve» i arket fungerer. | Telefon og PC | | |
| 4c | Sveip på den synlege delen av kortet medan løysingsarket er ope. Arket sjølv startar ikkje sveip (bevisst val). Er dette naturleg å bruke? | Telefon | | |
| 5a | **Musedrag** opp og ned på kortet byter kort, korte drag fjærar tilbake. Klikk på alternativ navigerer ikkje. | PC (mus) | | |
| 5b | **Musehjul:** eitt hakk eller ei kort hjulrørsle gir nøyaktig eitt kort. | PC (mus) | | |
| 5c | **Styreplate:** eitt tofinger-sveip (med etterglid) gir nøyaktig eitt kort, ikkje to eller fleire. | PC (styreplate) | | |
| 5d | **Piltastar og PageUp/PageDown** byter kort. Escape lukkar hint eller løysing først. Pilknappane under kortet fungerer. | PC | | |
| 6 | **Streak etter 3 svar:** start ein ny dag (eller bruk ein profil utan svar i dag), svar på tre kort i Sveip. «🔥 N» viser seg på Heim og i topplinja i Sveip. Ingen melding om «x av 3». | Telefon | | |
| 7 | **Oppgradering med v7.1-data:** importer ein sikkerheitskopi frå v7.1 (eller opne appen på ei eining som har v7.1-data). Svar, dagar og innstillingar er med. Datoar for tentamen og eksamen er borte. | Telefon eller PC | | |
| 8a | **Systemtekst 130 %** (Android: Innstillingar → Skjerm → Skriftstorleik): fem kort i Sveip får plass utan rulling av sida. | Telefon | | |
| 8b | Tekststorleik 130 % i appen (Innstillingar) på PC: same kontroll. | PC | | |

## Samla vurdering

| Spørsmål | Svar |
|---|---|
| Kritiske avvik (stoppar release)? | Ja / Nei |
| Avvik som bør rettast i køyring 3 | |
| Andre observasjonar (ytelse, hakking under drag, lesbarheit) | |
| Kontrollert av og dato | |

## Kva automatiske testar dekkjer (til informasjon)

Køyring 2 har testa dette i Chromium (headless) på M-nivå: layout for alle 263 typar i Sveip-poolen på sju skjermar (D3), og sveipemotoren med syntetisk touch via CDP, mus, hjul og tastatur (E4). Syntetisk touch er ikkje det same som ein ekte finger: touch-justering, etterglid på styreplata, systemtekst, installert PWA og kjensla av rørsla kan berre kontrollerast på ekte eining.
