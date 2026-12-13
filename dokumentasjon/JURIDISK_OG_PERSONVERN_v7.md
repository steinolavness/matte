# Juridisk og personvern – Matematikk som gir meining v7.0

**Dette er ikkje juridisk rådgiving.** Dokumentet er laga av ein KI-assistent (Microsoft Copilot) og påstår ikkje at noko er juridisk i orden. Det samlar ein teknisk kontroll, ei stadfestingsliste og spørsmål til advokat.

## 1. Opne oppgåver til utviklaren (øvst)
1. **Rettshavar er ikkje fylt inn.** `js/config.js` (JURIDISK.rettshavar) er tom. LICENSE og vilkårssida viser difor standardteksten «Utviklaren av Matematikk som gir meining». Fyll inn namn eller prosjektnamn og lag LICENSE på nytt med `lisensTekst()` i `js/tekst.js`.
2. **Opphavet til ikona er ikkje stadfesta.** `icon-192.png` og `icon-512.png` er ikkje lasta opp og ikkje kontrollerte. Stadfest at du eig dei (eller har laga dei sjølv), eller byt dei ut.
3. **Gå gjennom stadfestingslista** (seksjon 5).
4. **Kompetansemåla etter 7. trinn** er berre delvis kontrollerte (6 mål). Dei blir ikkje viste som eigne mål på 7. trinn, fordi trinnet ikkje er opna.

## 2. Juridisk sluttkontroll (D2)
| Nr | Kontroll | Resultat |
|---|---|---|
| 1 | LICENSE er uendra MIT-tekst med rettshavar og år. NOTICE.md finst og samsvarar med appen | **Delvis.** MIT-teksten er ordrett, NOTICE.md er ordrett lik malen (maskinelt kontrollert). Rettshavar er standardtekst (open oppgåve 1). År: 2026 |
| 2 | SPDX-linje i alle kjeldefiler, alle filer i ressursinventaret, ingen tredjepartsfiler | **Grøn med eitt unntak.** 16 av 17 appfiler har `SPDX-License-Identifier: MIT` øvst (script-sjekk). `manifest.webmanifest` er JSON og kan ikkje ha kommentarar, så lisensen er dokumentert her og i NOTICE.md. Inga skrift-, bilete- eller kodefil frå tredjepart |
| 3 | Appikona | **Open oppgåve** (sjå 1.2) |
| 4 | Vilkårssida finst (Innstillingar → Om versjonen og frå «Om appen») og samsvarar ordrett med malen. Kort utgåve i rapport og README | **Grøn.** Teksten ligg som data i `js/tekst.js` (VILKAAR) og blir fylt inn med parametrar. Kort utgåve (J5) er med i rapporten (eigen seksjon), på øvingsarket og i README |
| 5 | Forbodne formuleringar | **Grøn.** Søk i appfiler, README og NOTICE fann berre treff i nekta setningar («ikkje ei offisiell vurdering», «ikkje offisielle prøver») og i ansvarsteksten («utan garanti»). Éin treff i malteksten «Den offisielle lisensteksten står på engelsk» er ordrett frå malen og viser til lisensteksten. Ingen treff på «garanterer», «feilfri», «100 % original», «GDPR-kompatibel», «sikker prediksjon» eller «lovleg» |
| 6 | Påstandane i vilkårsteksten er sanne for koden | **Grøn så langt det kan kontrollerast.** Ingen tredjepartskode i `app/`. Ingen eksterne førespurnader i nokon ende-til-ende-køyring (nettverksovervaking). Oppgåvene er genererte frå malar i koden. Ei stikkprøve frå kontaktarket i PROMPT 2 fann ingen oppgåver som kunne kjennast att frå kjende verk, men dette er ein KI-assistent sin vurdering og ikkje eit bevis. Kompetansemåla er siterte med kjelde (udir.no) |
| 7 | Ingen Udir-logo eller inntrykk av godkjenning. Tentamen og eksamen merkte som øvingsformat | **Grøn.** Ingen logo. «Øvingsformat i appen, ikkje offisielle prøver» står i Øv meir, i «Om appen» og i vilkåra |
| 8 | Ingen kontaktinformasjon eller personnamn utan at utviklaren har lagt dei inn | **Grøn.** `kontaktUrl` er tom og blir ikkje vist. Namn i oppgåvene er fiktive førenamn frå kontekstbanken |
| 9 | Stadfestingsliste for utviklaren | Sjå seksjon 5 |

## 3. Ressursinventar
| Fil | Opphav | Lisens |
|---|---|---|
| index.html, sw.js, tests.html | Skrive for prosjektet (KI-assistert) | MIT |
| manifest.webmanifest | Skrive for prosjektet | MIT (dokumentert i NOTICE.md) |
| js/config.js, js/kjerne.js, js/motor.js, js/lareplan.js, js/oppgaver-1.js, js/oppgaver-2.js, js/oppgaver-3.js, js/tekst.js, js/tilstand.js, js/ui.js, js/main.js | Skrive for prosjektet (v6.1 omarbeidd og utvida, KI-assistert). Kompetansemåla i `js/lareplan.js` er siterte ordrett frå Utdanningsdirektoratet (MAT01-06) | MIT, unnateke sitata |
| tests/tests.js, tests/e2e.py | Testverktøy skrive for prosjektet. Playwright blir berre brukt i testmiljøet og blir ikkje distribuert | MIT |
| LICENSE, NOTICE.md, README.md | Malar frå PROMPT 1 (J2, J3, J5) | MIT |
| icon-192.png, icon-512.png | **Ikkje kontrollert** | Open oppgåve |

Ingen skrifter (berre systemskrifter), ingen bilete utanom ikona, ingen kode frå tredjepart.

## 4. Personvern og lagringsrevisjon
- **Ingen eksterne førespurnader.** Nettverksovervaking i alle ende-til-ende-løp: ingen førespurnader til andre opphav, og ingen URL med namn, trinn eller datoar. Service workeren hentar berre filer frå same opphav.
- **Lagringsnøklar** (lagringsrevisjon i Chromium, sjå TESTRAPPORT):

| Nøkkel | Innhald | Personopplysningar |
|---|---|---|
| `matte.v8` | Svarlogg (type, kapittel, resultat, format, tid, trinn), aktive dagar, prøveresultat, visningsval, eigenvurderingar, kladd-markeringar, lagra frø for Mine feil | Indirekte (læringsdata) |
| `matte.v8.profil` | Namn (valfritt), klassetrinn, datoar for tentamen og eksamen | **Ja** (namn, trinn, datoar) |
| `matte.v8.milepael` | Høgaste viste status per kapittel og mål | Nei |
| `matte.v8.sett` | Oppgåvehistorikk (nøklar, ingen tekst) | Nei |
| `matte.v8.utkast` | Utkast i velkomstflyten. Blir sletta ved fullføring | Ja, mellombels |

- **Namn finst berre i `matte.v8.profil`** (kontrollert). Namnet er aldri i URL, history.state, document.title (heller ikkje under utskrift), filnamn, PDF-metadata, svarlogg, konsoll, aria-live ved feil, sikkerheitskopi (standard) eller SW-cache.
- **Sletting:** «Fjern namn», «Fjern alle datoar» og «Nullstill alt» er verifiserte ved å lese all lagring og cache etterpå.
- **Vertsteneste:** GitHub Pages kan handtere tekniske tilgangsdata (IP-adresse) etter eigne vilkår. Det står i vilkårsteksten.

## 5. Stadfestingsliste for utviklaren
Kryss av berre det du kan stå inne for. Ein KI-assistent kan ikkje stadfeste desse punkta for deg.
- [ ] Eg har ikkje kopiert eller omskrive oppgåver, tekstar eller figurar frå lærebøker, eksamenssett, prøver, nettstader eller andre appar.
- [ ] Eg har ikkje bede KI-assistenten om å gjenskape kjende oppgåver.
- [ ] Eg eig ikona (`icon-192.png`, `icon-512.png`) eller har rett til å lisensiere dei under MIT.
- [ ] Eg godtek at alt innhald i repoet blir lisensiert under MIT.
- [ ] Rettshavaren eg fyller inn, er rett (privatperson eller prosjekt).
- [ ] Eg har lese vilkårsteksten og kan stå inne for alle påstandane i han.
- [ ] Eg har ikkje lagt inn kontaktinformasjon eller personnamn som ikkje skal vere offentlege.
- [ ] Eg har vurdert vilkåra for tenestene og modellane som er brukte til utviklinga (sjå spørsmål 8).
- [ ] Eg publiserer ikkje før Samsung-testplanen er køyrd.

## 6. Spørsmål til advokat (J7)
1. Kven skal stå som rettshavar (privatperson eller prosjektnamn), og kva betyr det for ansvaret?
2. Held MIT-lisensen for både kode og tekstinnhald, eller bør innhaldet ha ein eigen lisens (til dømes CC BY 4.0 eller CC0)?
3. Korleis blir innhald laga med kunstig intelligens vurdert etter norsk og europeisk opphavsrett, og kan utviklaren gi lisens til noko som kanskje ikkje har vern?
4. Er sitering av kompetansemål ordrett frå læreplanen (forskrift) trygt, slik utviklaren legg til grunn? Kva rolle spelar åndsverkloven § 14?
5. Kva ansvarsgrenser gjeld for gratis programvare som blir brukt av barn og av skular? Kva rolle spelar produktansvar og forbrukarlovgjeving, og kan ansvar fråskrivast mot barn eller føresette?
6. Treng ein skule eller kommune ei eiga personvernvurdering, og kva bør utviklaren seie i så fall?
7. Er namnet «Matematikk som gir meining» ledig (til dømes mot Patentstyret sitt varemerkeregister)?
8. Kva vilkår følgjer av tenestene og modellane som er brukte til utviklinga, og kan utdata brukast og lisensierast slik?
9. Gjeld krav om universell utforming av IKT for dette prosjektet, og kva gjer utviklaren dersom det gjer det?
10. Kva dekkjer eventuelle forsikringar utviklaren alt har?

## 7. Korleis innhaldet er laga
Kode, oppgåvemalar, kontekstar, tips, forklaringar, regelbok, «Om appen» og testar er skrivne frå grunnen med Microsoft Copilot (språkmodell) under styring frå utviklaren, over fire prompt. Nettsøk er berre brukt for læreplantekst og eksamensordninga på udir.no. Kompetansemåla er siterte ordrett med kjelde.
