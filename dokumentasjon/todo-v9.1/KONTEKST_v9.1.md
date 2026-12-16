# KONTEKST v9.1 – Mattesveip (les heile før du gjer noko)

Denne fila er einaste kontekstfil for øktene 4b1–4c2. Ho samlar arbeidsreglar, status etter v9.0, filkart og den godkjende dekningsplanen. Krava i del A står i `FELLES_KRAV_v9.0.md`, som blir lasta opp saman med denne fila.

## Del 1 – Arbeidsreglar for alle øktene

### 1.1 Arbeidsmiljø
- Utviklaren lastar opp **maks 20 filer** som lause filer utan mappestruktur. Zip kan ikkje lastast opp.
- Du arbeider i sandkassa. Plasser filene etter filkartet i 1.2 før du køyrer noko.
- Utviklaren har repoet klona lokalt og gjer git sjølv. Du skal ikkje gi git-kommandoar for arbeidet, berre levere filer.
- Køyr lange testar i bakgrunnen og les loggen (`nohup … > logg 2>&1 &`), slik at økta ikkje stoppar på tidsavbrot.

### 1.2 Filkart (20 filer per økt 4b1–4c2)

| Fil | Plassering |
|---|---|
| index.html, sw.js, manifest.webmanifest, tests.html | rot |
| config.js, kjerne.js, motor.js, lareplan.js, oppgaver-1.js, oppgaver-2.js, oppgaver-3.js, tekst.js, tilstand.js, ui.js, main.js | js/ |
| tests.js, e2e.py | tests/ |
| FELLES_KRAV_v9.0.md | dokumentasjon/ |
| KONTEKST_v9.1.md, LOGG.md | dokumentasjon/todo-v9.1/ |

README.md, LICENSE, NOTICE.md og ikona blir ikkje lasta opp. Testane som krev dei, blir «ikkje køyrd». Det er forventa og ikkje ein feil.

### 1.3 Oppstart (A1)
1. Kontroller at alle 20 filene finst. Manglar ei fil: stopp og rapporter.
2. Køyr baseline: `TZ=Europe/Oslo node tests/tests.js`.
3. Samanlikn med venta baseline i startmeldinga. **Feila > 0 eller uforklart avvik i bestått: stopp og rapporter.** List ikkje køyrde kontrollar med grunn.

### 1.4 Bindande reglar
- **AK9:** Generatorane for eksisterande typar på 10. trinn skal ikkje endrast. Referansehashane skal vere uendra. Treng ein opna type andre tal på 7. trinn, lag trinnvariant i GEN7.
- **A5 per mål:** minst 3 typar, minst éin med vekt 1, og alle delkompetansar som kan prøvast, har typar.
- **A6 per ny type:** minst 3 malar, hint, løysing, plausible feilsvar, KLADDSKJEMA, tips, kopling til mål, referansehashar og fasit kontrollert med ein uavhengig reknefunksjon for minst 1 000 frø.
- **Fleirval** for alle forklarings- og vurderingsoppgåver, med plausible feilsvar. Ikkje fritekst.
- **Programmering (n.prog7.*):** maks 8 linjer, berre lister, `for`, `if` og `print` (A6.6). Fasit kontrollert med uavhengig tolk.
- **Kladdefri:** B- og C-oppgåver skal kunne løysast utan kladdepapir.
- **VANSKEKART** blir generert på nytt etter nye typar: `node tests/tests.js vanskekart`.
- **Kvalitetsporten for 7. trinn** gjeld for alle typar som blir opna for 7. trinn.
- **Juridiske tekstar** (VILKAAR, VILKAAR_KORT, NOTICE) skal ikkje endrast før 4d.
- Ikkje svekk ein test for å få han grøn. Endra testforventningar skal førast i LOGG.md med nummer (R16, R17 …), gammal og ny forventning og grunn.
- Ikkje endre manifest.webmanifest.
- Ikkje rapporter ein test som bestått utan at han er køyrd i denne økta. Skil mellom «målt no» og «overført».

### 1.5 Port (alle grøne før levering)

| Test | Kommando | Krav |
|---|---|---|
| Einingstestar | `TZ=Europe/Oslo node tests/tests.js` | 0 feila |
| V9-validering | `node tests/tests.js v9v` | 0 feila |
| e2e | `python tests/e2e.py v9b`, `python tests/e2e.py v9v`, `python tests/e2e.py ui` | 0 feila |
| Simulering | `node tests/tests.js simulering9 20000 7` (eller `10`) | utan kladdebrot |
| Hash | referansehashar for 10. trinn | uendra (AK9) |

### 1.6 Levering (kvar økt)
Lever desse som **separate nedlastbare filer**, kvar på eiga linje:
1. `endra-filer-<økt>.zip` med berre dei endra filene i rett mappestruktur (js/, tests/, rot). Utviklaren pakkar ut over den lokale klonen.
2. `LOGG.md`, oppdatert med ein ny seksjon: økt, dato, status (grøn / delvis / stoppa), baseline og sluttal for kvar test i porten, nye og opna typar med mål og vanskegrad, R-nummer, avvik, opne punkt og liste over endra filer med storleik.
3. Commit-tittel og -beskriving for økta.
4. Startmeldinga for neste økt med rett baseline fylt inn.

Er økta avbroten før porten er grøn: lever likevel, med status «delvis» og presis kva som står att.

## Del 2 – Status etter release v9.0 (16.12.2026)

### Publisert i main (tag v9.0)

- Trinnval 7./10. trinn med eigen tilstand per trinn (schema 12, kopiformat 13), vanskegrad A/B/C, kompetansemål etter MAT01-06 (11 + 11 mål), migrering av gamle mål-ID-ar, kjeldetekst i Om appen, rapport og README.
- `js/config.js`: `versjon: "9.0"`. `sw.js`: `VERSION = "matte-v16"`.
- Mål utan oppgåvetypar har merknaden «Ikkje dekt i appen enno. Kjem i ein seinare versjon.» og får ingen talskår.

### Endringar etter økt 4a (gjort ved release, ikkje i ei AI-økt)

| Fil | Endring |
|---|---|
| `js/lareplan.js` | «Kjem i v9.0.» → «Kjem i ein seinare versjon.» (7 stader) |
| `tests/tests.js` | Regex og testnamn følgjer den nye merknaden (linje om lag 1529, 1549 og 1932) |
| `README.md` | Skriven om til v9.0: begge trinn opne, vanskegrad, kjeldetekst A4, liste over udekte mål |

### Testresultat ved release (målt 16.12.2026 på kopien over)

| Test | Resultat |
|---|---|
| `TZ=Europe/Oslo node tests/tests.js` | 1 677 bestått, 0 feila. 3 ikkje køyrde fordi README, LICENSE og NOTICE.md mangla i testmiljøet |
| `python tests/e2e.py v9b` | 94 bestått, 0 feila |
| `python tests/e2e.py ui` | 123 bestått, 0 feila |
| README-kontrollane (kjeldetekst A4, ingen tekst om ufullstendig liste) | Kontrollert separat mot den nye README: OK |

**Venta baseline i chat-økt med dei 17 appfilene (utan README, LICENSE og NOTICE): 1 677 bestått, 0 feila.** I eit fullt klona repo lokalt: 1 680. Ikona og eventuelle andre «ikkje køyrd» skal listast, men er ikkje feil. Avvik i talet på bestått skal forklarast før arbeidet startar; feila > 0 er stopp.

Ikkje køyrt ved release: `node tests/tests.js v9v`, `python tests/e2e.py v9v`, simulering9 for 10. trinn, mutasjon og tusen. Desse er sist målte i økt 3 og 4a (sjå `dokumentasjon/OVERLEVERING.md`).

### Kjende avgrensingar i v9.0 (målet for v9.1)

- 7. trinn: M07-07 (delvis), M07-08, M07-09, M07-10 (delvis), M07-11.
- 10. trinn: M10-04 (brøkfunksjonar), M10-07 (kredittkjøp), M10-08 (utforskande arbeid).
- 84 av 258 oppgåvetypar på 10. trinn er kladdtypar og blir ikkje viste i verken Sveip eller Øv meir. Krav frå utviklaren: dei skal vere tilgjengelege i **Øv meir** (ikkje i Sveip). Dette er A7 / økt 4c2.

### Opne avgjerder

1. **«Siterte ordrett» i VILKAAR og NOTICE** (avvik 4 i OVERLEVERING 4a). 15 mål har opphav «oms» (omsett til nynorsk). Tilråding: endre formuleringa i 4d med ny `tekstVersjon` og oppdatert J3-fasit, slik at teksten er sann. Krev ny aksept av vilkåra hos brukarane. Utviklaren avgjer i startmeldinga for 4d.
2. **Rettshavar i LICENSE:** `JURIDISK.rettshavar` er tom, så LICENSE seier «Utviklaren av Mattesveip». Behald LICENSE i main dersom han har eit anna namn.

### Viktige filer i repoet

- `dokumentasjon/FELLES_KRAV_v9.0.md` – del A (A1–A11) gjeld for v9.1, med versjon 9.1.
- `dokumentasjon/OVERLEVERING.md` – overlevering frå økt 4a (testendringar R1–R15, kopling, filkart).
- `dokumentasjon/kjelder/MAT01-06.pdf` – fasit for kompetansemåla.
- `dokumentasjon/REGELBOK.md` og `dokumentasjon/RELEASE_OG_PR_v9.0.md`.


## Del 3 – Dekningsplan v9.1 (GODKJEND)

Status: **Godkjend av utviklaren 16.12.2026.** Planen er henta uendra frå seksjon 7 i dokumentasjon/OVERLEVERING.md frå økt 4a. Ikkje be om ny godkjenning.

### Bindande presiseringar ved godkjenninga

1. Forklarings- og vurderingsoppgåver («kva var feilen», «kva sentralmål passar», «kva framstilling passar», «er løysinga rimeleg», konsekvensar av kredittkjøp, svakheit i ein konklusjon o.l.) skal vere **fleirval med plausible feilsvar**, ikkje fritekst.
2. Unnataka i tests.js blir fjerna stegvis:
   - etter 4b1: M07-08 og M07-09 ut av R7 og R8 (då gjeld dei berre M07-10 og M07-11)
   - etter 4b2: R7 og R8 fjerna heilt
   - etter 4c1: R9 fjerna
3. Merknaden for mål utan typar heiter etter v9.0-release «Ikkje dekt i appen enno. Kjem i ein seinare versjon.» (ikkje «Kjem i v9.0»). Testane i tests.js søkjer etter denne teksten.

### Dei mellombelse unnataka (frå OVERLEVERING 4a, seksjon 3)

| Nr | Test | Unnatak | Grunn |
|---|---|---|---|
| R7 | «kvart mål har minst éin direkte kopla type» (7. trinn) | Unnatak for mål med «Kjem i v9.0» | M07-08, M07-09 og M07-11 har ingen typar før 4b, og M07-10 har berre delvise typar. Unnataket er mellombels. **4b skal tømme lista** |
| R8 | «kapitla dekkjer til saman alle måla etter 7. trinn» | Mål merkte «Ikkje dekt i appen enno» er unnatekne | Same grunn som R7. Unnataket er mellombels til 4b |
| R9 | AK19 «minst éin type på B eller C» per mål | Godtek grunngjeving med «Kjem i v9.0» | AK19 seier «eller er grunngjeve». Gjeld no berre M10-08 (berre p.oko.budsjett, som ikkje er kladdefri). Mellombels til 4c |

### Dekningsplanen frå økt 4a (seksjon 7, uendra innhald)

Kontrollerte avvik frå den førebelse analysen:

- **M07-08:** Typane 11.1, 11.2, 11.3 og p.stat.sentral finst, men har fraTrinn 10. Dei må opnast for 7. trinn og gjennom kvalitetsporten og VANSKEKART for 7.
- **M07-09:** Det same gjeld n.stat.soyle og p.stat.sektor. p.stat.frekvens er ein kladdtype på 10. trinn og blir ikkje opna.
- **M07-10:** p.oko.einingspris og 16.5 er kladdtypar på 10. trinn og har fraTrinn 10. Dei blir ikkje brukte på 7. trinn. I staden er p.tal.avrund og 2.7 kopla med vekt 0,5.
- **M07-07:** Den førebelse analysen nemnde ikkje dette målet, men det oppfyller ikkje A5: det har berre éin type.
- **M10-09:** Målet er dekt. Analysen stemmer.

#### 7.1 Mål for mål

**M07-01 til M07-06** er dekte etter A5 og treng ingen nye typar.

| Mål | Delkompetansar | Typar som finst (ID, vekt, kladdefri) | Vurderbar | Dekt |
|---|---|---|---|---|
| M07-01 | representere prosent; omsetje brøk/desimaltal/prosent; (teikning, konkret) | 3.4 (1, BC), 3.5 (1, AB), p.brok.konv (1, AB), 5.1 (1, AB), 5.2 (1, AB), 5.5 (1, BC), p.pros.del (0,5, BC) | delvis: teikning og konkret kan ikkje prøvast | Ja |
| M07-02 | hovudrekning og skriftleg rekning med brøk, desimaltal og prosent; (forklare strategiar) | 21 typar, mellom dei 2.2–2.7, 4.1–4.3, p.brok.pm, 3.6, p.brok.del, 5.3, 5.4, p.pros.del (alle 1, kladdefrie) | delvis: munnleg forklaring | Ja |
| M07-03 | rekne, samanlikne og bruke negative tal praktisk og teoretisk | 1.1 (1, A), 1.2 (1, AB), 1.3 (1, BC), 1.4 (1, A), 1.7 (1, ABC), p.tal.neg (1, AB) | delvis: eiga utforsking | Ja |
| M07-04 | bruke reknerekkjefølgje; løyse samansette uttrykk; (lage uttrykk) | 1.5 (1, BC), 1.6 (1, BC), p.tal.rekkje (1, C), 2.7 (0,5, ABC) | delvis | Ja |
| M07-05 | løyse likningar med ulike strategiar; kontrollere løysingar | 8.1 (1, A), 8.2 (1, A), 8.3 (1, BC), 8.8 (1, BC) | ja | Ja |
| M07-06 | løyse problem med likningar; (formulere eigne problem) | 8.7 (1, BC), p.likn.tekst (1, BC), n.s.likning (1, –) | delvis | Ja (2 kladdefrie) |

**M07-07 – ulikskapar.** Delkompetansar: løyse enkle ulikskapar; teste om eit tal er ei løysing; løyse ulikskapar frå tekst; forklare løysingar (delvis med fleirval); teikning og konkret (kan ikkje prøvast). Finst: 8.6 (1, AB). Vurderbar: delvis.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.ulik.test | Er talet ei løysing? | h6 | 1 | 7 | ja | A, B, C | Er x = 4 ei løysing av 3x − 2 < 12? → Ja (3 · 4 − 2 = 10). · Kva tal er ei løysing av x + 5 > 12: 6, 7 eller 8? → 8. · Er x = 5 ei løysing av 2x ≥ 10? → Ja (10 ≥ 10) |
| n.ulik.tekst | Ulikskap frå kvardagen | h6 | 2 | 7 | ja | B, C | Ein billett kostar 40 kr, og Ida har 240 kr. Kor mange billettar kan ho kjøpe på det meste? → 6 (40x ≤ 240). · Heisen tek maks 600 kg. Per veg 100 kg, og kvar kasse veg 50 kg. Kor mange kasser kan vere med? → 10. · Ein tilhengar tek maks 300 kg, og kvar sekk veg 30 kg. Kor mange sekker? → 10 |

Etter planen: 3 typar, 3 med vekt 1 og 3 kladdefrie på minst to vanskegrader. **Dekt.**

**M07-08 – sentralmål.** Delkompetansar: rekne gjennomsnitt, median og typetal i eigne og andre sine datasett; velje formålstjenleg sentralmål. Finst (fraTrinn 10, skal opnast for 7): 11.1 (B på 10), 11.2 (A), 11.3 (A), p.stat.sentral (AB), alle nivå 1. Vurderbar: ja.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.stat.velsentral | Velje sentralmål | v4 | 2 | 7 | ja | B, C | Lønningane i ei lita bedrift er 30, 32, 35, 36 og 300 tusen kr. Kva sentralmål gir best bilete av ei vanleg lønn? → Median (det eine store talet dreg opp gjennomsnittet). · Ein skobutikk vil vite kva storleik dei skal kjøpe inn mest av. Kva sentralmål passar? → Typetal. · Fem prøveresultat utan ekstreme verdiar: kva sentralmål bruker alle tala? → Gjennomsnitt |

Etter planen: 5 typar, alle med vekt 1. Opnar ein typane, blir kapittelet v4 synleg på 7. trinn. **Dekt** dersom dei opna typane består kvalitetsporten for 7. trinn. Viss ikkje, får dei trinnvariant i GEN7, slik at generatoren for 10. trinn er uendra (AK9).

**M07-09 – data i tabellar og diagram.** Delkompetansar: logge og sortere data (rådata → frekvens); lese av tabellar og diagram; presentere data og forklare valet av framstilling (val med fleirval; sjølve teikninga kan ikkje prøvast). Finst (skal opnast for 7): n.stat.soyle (1, A), p.stat.sektor (B; vekt 0,5, sidan relativ frekvens går lenger enn målet). Vurderbar: delvis.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.stat.sorter | Sortere og telje data | v4 | 1 | 7 | ja | A, B | Ti elevar svarte: eple, banan, eple, pære, eple, banan, eple, pære, banan, eple. Kor mange svarte eple? → 5. · Sorter 7, 3, 9, 3, 5 frå minst til størst. Kva tal står i midten? → 5. · Kva frukt fekk færrast stemmer? → Pære (2) |
| n.stat.framstilling | Velje framstilling | v4 | 2 | 7 | ja | B, C | Du vil vise korleis temperaturen endra seg time for time. Kva passar best? → Linjediagram. · Du vil vise kor stor del av klassen som går, syklar og tek buss. → Sektordiagram. · Du vil samanlikne kor mange bøker fem klassar har lese. → Søylediagram |

Etter planen: 4 typar, 3 med vekt 1 og 4 kladdefrie. **Dekt.**

**M07-10 – overslag og vurdering i økonomi.** Delkompetansar: estimere og gjere overslag; forklare tenkjemåtar; vurdere kritisk eigne og andre sine løysingar og modellar i kjøpssituasjonar. Finst: p.tal.avrund (0,5, ABC), 2.7 (0,5, ABC). Vurderbar: delvis (munnleg forklaring kan ikkje prøvast).

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.oko.overslag | Overslag i butikken | h1 | 1 | 7 | ja | A, B | Tre bøker kostar 98, 149 og 52 kr. Kva er det beste overslaget? → Om lag 300 kr. · Ei pakke kostar 19,90 kr. Om lag kva kostar 6 pakker? → Om lag 120 kr. · Har 200 kr nok til 4 varer à 49 kr? → Ja (om lag 200, eksakt 196) |
| n.oko.vurder | Er løysinga rimeleg? | h1 | 2 | 7 | ja | B, C | Emil seier at 4 pizzaer à 129 kr kostar 416 kr. Er det rimeleg? → Nei, overslaget er 4 · 130 = 520. · Sara skal kjøpe 5 brus à 25 kr og har 100 kr. Ho seier ho har nok. Stemmer det? → Nei, det kostar 125 kr. · Kva var feilen i Emil sin utrekning? → Han rekna 4 · 104 |
| n.oko.tilbod7 | Kva tilbod lønner seg? | h1 | 2 | 7 | ja | B, C | A: 3 for 60 kr, B: 25 kr stykket. Kva er billegast per stykk? → A (20 kr). · 2 liter til 30 kr eller 1 liter til 14 kr? → 1 liter til 14 kr (14 mot 15 kr/l). · 10 % rabatt på 300 kr eller 25 kr avslag? → 10 % (30 kr) |

Etter planen: 5 typar, 3 med vekt 1 og 5 kladdefrie. **Dekt.**

**M07-11 – programmering med data.** Delkompetansar: lese program som går gjennom ei liste eller ein tabell; føreseie resultatet (sum, teljing, største verdi); utforske kva som skjer når programmet blir endra. Finst: ingen på nivå ≤ 2 for 7. trinn. Vurderbar: delvis (å skrive eigne program kan ikkje prøvast). Alle har ≤ 8 linjer og bruker berre lister, for, if og print (A6.6). Fasiten blir kontrollert med ein uavhengig tolk.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.prog7.sum | Summere ei liste | v8 | 2 | 7 | ja | A, B | `temp = [3, -2, 5, 4]`, `s = 0`, `for t in temp: s = s + t`, `print(s)` → 10. · Same med `[10, 20, 30]` → 60. · Kva skriv programmet om `s = 0` blir `s = 5`? → 15 |
| n.prog7.tel | Telje i ei liste | v8 | 2 | 7 | ja | B, C | `svar = ["ja", "nei", "ja", "ja", "nei"]`, `n = 0`, `for s in svar: if s == "ja": n = n + 1`, `print(n)` → 3. · Tel tal over 20 i `[12, 25, 30, 8]` → 2. · Kva skriv programmet om `"ja"` blir `"nei"`? → 2 |
| n.prog7.storst | Største verdi i ein tabell | v8 | 2 | 7 | ja | B, C | `salg = [12, 30, 18, 25]`, `storst = salg[0]`, `for x in salg: if x > storst: storst = x`, `print(storst)` → 30. · Kva skriv programmet om `>` blir `<`? → 12. · Kva variabel held på den største verdien? → storst |

Etter planen: 3 typar, alle med vekt 1 og kladdefrie. Kapittelet v8 blir synleg på 7. trinn, sidan det får 3 typar. **Dekt.**

**10. trinn: M10-01, M10-02, M10-03, M10-05, M10-06, M10-09, M10-10 og M10-11** er dekte etter A5 (minst 3 typar, minst éin med vekt 1, og alle delkompetansar som kan prøvast, har typar). Seksjon 6 viser typar, vekt og vanskegrader. Delar som ikkje kan prøvast, står i grunngjevinga: digitale verktøy, munnleg forklaring og presentasjon, og eiga programmering. Ingen nye typar trengst.

**M10-04 – eigenskapar ved funksjonar.** Delkompetansar: lineære, eksponentielle, brøk- og andregradsfunksjonar (eigenskapar og samanlikning); digitale verktøy (kan ikkje prøvast). Finst: 8 typar (seksjon 6). Manglar: brøkfunksjonar. Vurderbar: delvis.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.funk.brokfunk | Brøkfunksjonar: verdiar og eigenskapar | v7 | 2 | 10 | ja | A, B, C | f(x) = 12/x. Kva er f(4)? → 3. · Kva skjer med f(x) når x blir dobla? → f(x) blir halvert. · Kva x-verdi er ikkje lov i f(x) = 6/x? → 0 |
| n.funk.omvendt | Omvendt proporsjonalitet i praksis | v7 | 2 | 10 | ja | B, C | 4 personar målar eit gjerde på 6 timar. Kor lang tid bruker 8 personar? → 3 timar. · Kva uttrykk passar: tid = 24/personar eller tid = 24 · personar? → 24/personar. · Kor mange personar trengst for 2 timar? → 12 |
| n.funk.brokgraf | Kjenne att ein brøkfunksjon | v7 | 2 | 10 | ja | A, B | Tabell x: 1, 2, 3, 6 og y: 6, 3, 2, 1. Kva funksjonstype? → Brøkfunksjon (x · y er konstant). · Kva graf kryssar aldri aksane? → y = 4/x. · Er y = 10/x stigande eller søkkande for x > 0? → Søkkande |

**M10-07 – kjøp, sal, sparing, lån og kredittkjøp.** Delkompetansar: kjøp og sal (finst); renter på sparing (finst); lån (finst); kredittkjøp (manglar); refleksjon over konsekvensar (delvis). Vurderbar: delvis.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.oko.avbetaling | Avbetaling og totalpris | v6 | 2 | 10 | ja | A, B, C | Ein TV kostar 6 000 kr kontant eller 12 · 550 kr på avbetaling. Kor mykje dyrare er avbetalinga? → 600 kr. · Med 300 kr i etableringsgebyr i tillegg? → 900 kr. · Kor mange prosent dyrare er 6 600 enn 6 000? → 10 % |
| n.oko.kreditt | Kredittkort og rente | v6 | 2 | 10 | ja | B, C | Du skuldar 2 000 kr med 2 % rente per månad. Kva er renta første månaden? → 40 kr. · Kva lån er dyrast: effektiv rente 9 % eller 25 %? → 25 %. · Kvifor er effektiv rente høgare enn nominell? → Gebyr er rekna med |
| n.oko.konsekvens | Konsekvensar av kredittkjøp | v6 | 2 | 10 | ja (tolking) | B, C | Kva skjer om du berre betaler minstebeløpet kvar månad? → Gjelda blir nedbetalt seint, og du betaler meir i renter totalt. · Kva er «kjøp no, betal seinare» eigentleg? → Ein kreditt. · Kvifor kan ein rentefri periode bli dyr? → Høg rente og gebyr etter perioden |

**M10-08 – utforskande arbeid med personleg økonomi.** Delkompetansar: planleggje (problemstilling, kva data som trengst); utføre (rekne og samanlikne alternativ); vurdere konklusjonar; presentere (kan ikkje prøvast). Finst: p.oko.budsjett (0,5, kladdtype). Vurderbar: delvis.

| Ny type | Namn | Kap. | Nivå | Trinn | Kladdefri | Vanskegrader | Døme med fasit |
|---|---|---|---|---|---|---|---|
| n.oko.prosjektplan | Planleggje ei økonomiundersøking | v6 | 2 | 10 | ja | A, B | Du vil finne ut om månadskort lønner seg. Kva data treng du? → Kor mange reiser du har per månad og prisen på enkeltbillett. · Kva er ei god problemstilling? → «Kva kostar mobilbruken min per år?» · Kva bør du gjere først? → Samle inn data |
| n.oko.samanlikn | Samanlikne alternativ i personleg økonomi | v6 | 2 | 10 | ja | B, C | Abonnement A: 199 kr/mnd. B: 99 kr + 2 kr per GB over 10 GB. Du bruker 40 GB. Kva er billegast? → B (159 kr). · Kor mykje sparer du per år med B? → 480 kr. · Ved kor mange GB er A og B like dyre? → 60 GB |
| n.oko.konklusjon | Vurdere ein konklusjon | v6 | 2 | 10 | ja (tolking) | B, C | Ein elev spurde 5 venner og konkluderer med at alle ungdommar bruker 500 kr i månaden på snacks. Kva er svakheita? → Utvalet er for lite og ikkje representativt. · Kva ville gjort konklusjonen sterkare? → Fleire og meir varierte svar. · Er gjennomsnittet eller medianen best når éin brukar 3 000 kr? → Medianen |

Etter planen har M10-04, M10-07 og M10-08 minst 3 typar, minst éin med vekt 1 og alle delkompetansar som kan prøvast. **Alle 22 måla er dekte etter planen.**

#### 7.2 Liste for 7. trinn (økt 4b)

**11 nye typar:** n.ulik.test, n.ulik.tekst, n.stat.velsentral, n.stat.sorter, n.stat.framstilling, n.oko.overslag, n.oko.vurder, n.oko.tilbod7, n.prog7.sum, n.prog7.tel og n.prog7.storst.

**6 typar som finst, skal opnast for 7. trinn** (fraTrinn 7 i TRINN7, utan endring av generatoren): 11.1, 11.2, 11.3, p.stat.sentral, n.stat.soyle og p.stat.sektor.

**Kan det gjerast i éi økt?** Truleg ikkje på ein forsvarleg måte. Kvar ny type krev minst 3 malar, hint, løysing, feilsvar, KLADDSKJEMA, tips, kopling og referansehashar. I tillegg må 6 typar opnast og kontrollerast mot kvalitetsporten for 7. trinn, og to kapittel (v4 og v8) blir nye på 7. trinn. Dei siste køyringane har stoppa ved mindre volum. **Tilråding:** del 4b i to:

- **4b1:** M07-07, M07-08 og M07-09 (5 nye typar og 6 typar som skal opnast).
- **4b2:** M07-10 og M07-11 (6 nye typar). Etter 4b2 skal unnataka i R7 og R8 fjernast.

#### 7.3 Liste for 10. trinn (økt 4c)

**9 nye typar:** n.funk.brokfunk, n.funk.omvendt, n.funk.brokgraf, n.oko.avbetaling, n.oko.kreditt, n.oko.konsekvens, n.oko.prosjektplan, n.oko.samanlikn og n.oko.konklusjon.

**Kan det gjerast i éi økt?** Dei 9 generatorane åleine er om lag like mykje arbeid som 4b2. Saman med A7 (kladdtypar i Øv meir, med UI, logging, anbefalingar og e2e) er det for mykje til éi økt. **Tilråding:**

- **4c1:** Dei 9 typane for 10. trinn. Etter 4c1 skal unnataket i R9 fjernast.
- **4c2:** A7 (kladdtypar).

