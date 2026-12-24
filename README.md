# Mattesveip

Matematikktrening med sveip for 7., 8., 9. og 10. trinn. Mattesveip er ein statisk PWA som fungerer utan nett etter første besøk. All framgang blir berre lagra på eininga.

**Versjon:** 9.2

http://steinolavness.github.io/matte/

**Status:** Alle fire trinn (7., 8., 9. og 10. trinn) er opne. Trinn blir valt i Innstillingar og kan bytast når som helst utan at data går tapt. Alle 43 kompetansemåla (11 etter 7. trinn, 10 etter 8. trinn, 11 etter 9. trinn og 11 etter 10. trinn) står i appen med kopling til oppgåvetypar. Mål som handlar om å forklare, argumentere, utforske eller presentere er i koplinga merkte som delvis vurderbare i ein app.

**Kompetansemål (v9.2):** Alle fire trinn bruker dei kompetansemåla som står i læreplanen MAT01-06 etter trinnet. Min kunnskap og rapporten viser måla etter aktivt trinn, med repetisjon frå tidlegare trinn (8. trinn: 7. trinn; 9. trinn: 7. og 8. trinn; 10. trinn: 7. trinn). Resultat frå eitt trinn gir ikkje måloppnåing på eit anna trinn.

## Kva appen gjer

- **Trinnval:** 7., 8., 9. eller 10. trinn. Poolane er kumulative: det som er med på 7. trinn, er òg med på 8., 9. og 10. trinn. Streak, Mine feil, måloppnåing, anbefalingar, milepælar og rapport følgjer aktivt trinn. Data for kvart trinn blir haldne frå kvarandre og går ikkje tapt ved trinnbyte.
- **Vanskegrad A, B og C:** vald i Innstillingar for kvart trinn. A er grunnleggjande, B er middels og C er krevjande. Vanskegrada gjeld både Sveip og Øv meir, og ho kan bytast utan at data blir sletta. Alle oppgåver på A, B og C kan løysast i hovudet.
- **Sveip:** éi oppgåve per kort. Sveip opp eller ned med fingeren, eller bruk musedrag, hjul eller styreplate, piltastar, PageUp/PageDown eller knappane for førre og neste. Hint, tilbakemelding og løysing blir viste som overlegg i kortet. **Sveip viser berre kladdefrie oppgåver**, altså oppgåver som kan løysast i hovudet.
- **Øv meir:** «Dette bør du øve på no», Kapittel og Mine feil med «Prøv same oppgåve att».
- **Oppgåver som krev kladdeark:** oppgåvetypar som ikkje kan løysast i hovudet finst i Øv meir, i gruppa «Oppgåver som krev kladd» (knappen «Øv med kladd», merket «Krev kladd»). Dei er aldri med i Sveip. Kladdoppgåvene bruker dei same svarmekanismane som andre oppgåver (fleirval og fritekst, hint og «Vis løysinga»). Svara blir logga med `kl: 1` og utan vanskegrad (tel som B), og tel i status, måloppnåing, Mine feil, dagar på rad og rapport for trinnet.
- **Papir og blyant til mellomrekning:** eleven bruker papir og blyant når ei oppgåve krev mellomrekning, og skriv svaret i appen. Appen har ingen digital kladdefunksjonalitet.
- **Min kunnskap:** måloppnåing mot kompetansemåla og rapport som kan lagrast som PDF.
- **Dagar på rad:** ein dag tel når du har svart på minst 3 oppgåver. Visinga kan slåast av i Innstillingar.
- Hint og «Vis løysinga» blir rekna med i status, Mine feil, anbefalingar og måloppnåing.
- «Om appen», regelbok, vilkår og sikkerheitskopi.

## Kompetansemål

Kompetansemåla er henta frå læreplanen i matematikk (MAT01-06). Nokre mål står slik dei er publiserte på udir.no, andre er omsette til nynorsk frå den offisielle bokmålsomsetjinga. Appen kan berre dokumentere dei delane av måla som kan øvast i ein app.

Appen bruker 11 mål etter 7. trinn, 10 mål etter 8. trinn, 11 mål etter 9. trinn og 11 mål etter 10. trinn (43 mål). Måla etter 8. og 9. trinn er omsette til nynorsk. Ordlyden er ikkje kontrollert ordrett mot udir.no.

### Dekning

Alle 43 mål er kopla til oppgåvetypar som er med i poolen på trinnet til målet. 9 av måla er **dekte**: oppgåvene let eleven dokumentere det målet krev. 34 mål er **delvis dekte, avgrensa av mediet**: appen dokumenterer dei delane som kan øvast i ein app (rekning, val, lesing av graf, tabell eller kode), men ikkje munnleg eller skriftleg forklaring, argumentasjon, praktisk utforsking eller presentasjon. Ingen mål manglar oppgåvetypar. Heile matrisa (mål, direkte typar, støttetypar, kladdtypar, vurdering før og etter v9.2) står i `dokumentasjon/DEKNING_8_9.md`, som gjeld alle fire trinn.

## Nye oppgåvetypar i v9.1

v9.1 gir dekning av alle kompetansemåla. Typane er laga i tre omgangar:

- **4b1, 7. trinn, ulikskapar og statistikk:** fem nye typar (`n.ulik.test`, `n.ulik.tekst`, `n.stat.velsentral`, `n.stat.sorter`, `n.stat.framstilling`), og seks eksisterande typar (`11.1`, `11.2`, `11.3`, `p.stat.sentral`, `n.stat.soyle`, `p.stat.sektor`) er opna for 7. trinn.
- **4b2, 7. trinn, overslag, økonomi og programmering:** seks nye typar (`n.oko.overslag`, `n.oko.vurder`, `n.oko.tilbod7`, `n.prog7.sum`, `n.prog7.tel`, `n.prog7.storst`).
- **4c1, 10. trinn, funksjonar og økonomi:** ni nye typar (`n.funk.brokfunk`, `n.funk.omvendt`, `n.funk.brokgraf`, `n.oko.avbetaling`, `n.oko.kreditt`, `n.oko.konsekvens`, `n.oko.prosjektplan`, `n.oko.samanlikn`, `n.oko.konklusjon`).

Etter v9.1 har 7. trinn 61 oppgåvetypar (58 kladdefrie og 3 som krev kladdeark), og 10. trinn har 278 oppgåvetypar (194 kladdefrie og 84 som krev kladdeark). I v9.2 får 10. trinn 16 nye typar.

## Nytt i v9.2: fire trinn

- Oppgåvetypar per trinn: 7. trinn 61 (58 kladdefrie og 3 som krev kladd), 8. trinn 148 (120 og 28), 9. trinn 221 (164 og 57), 10. trinn 294 (202 og 92). 16 nye typar dekkjer måla etter 8. og 9. trinn (8 for 8. trinn og 8 for 9. trinn), og 5 typar er flytta frå 9. til 8. trinn. 7. trinn er uendra, og typane frå v9.1 gir same oppgåver som før.
- 8. trinn bruker trinnvariantane med enklare tal frå 7. trinn (`GEN7`) med litt vidare talområde (`PARAM8` i `js/oppgaver-3.js`) for 13 typar. 9. trinn bruker same generatorar som 10. trinn. Kvart trinn har eige frørom. Utdata for 7. og 10. trinn er uendra frå v9.1.
- Eitt felles datalager med separat tilstand per trinn (schema 13). Data frå v9.1 (schema 12) blir oppgraderte utan tap. Sikkerheitskopiar frå v8–v9.1 kan importerast; nye kopiar har format 14.
- 16 nye oppgåvetypar: for 8. trinn `n.reg.eigenskap`, `n.reg.hovud`, `n.tal.primbrok`, `n.alg.figurmonster`, `n.alg.figuruttrykk`, `n.funk.lineartilbod`, `n.funk.rep` og `n.prog.forbetre`, og for 9. trinn `n.geo.kongruens`, `n.geo.figureigenskap`, `n.geo.trekantulik`, `n.geo.trekanttype`, `n.geo.endreforut`, `n.stat.misvisande`, `n.stat.synspunkt` og `n.prog.sannsyn`. Fem typar (`9.4`, `9.5`, `9.6`, `n.funk.grafuttrykk`, `p.funk.tolke`) er flytta frå 9. til 8. trinn. Åtte av dei nye typane kan kome i Sveip (kladdfrie). Dei andre åtte (`n.tal.primbrok`, `n.alg.figurmonster`, `n.alg.figuruttrykk`, `n.funk.rep`, `n.prog.forbetre`, `n.geo.trekanttype`, `n.geo.endreforut` og `n.prog.sannsyn`) krev kladd og finst berre i Øv meir.
- Nye typar og tekstar har nynorsk språk og tal i norsk format. Figurane (figurmønster, funksjonsgrafar og søylediagram) er SVG med alternativ tekst.
- `dokumentasjon/DEKNING_8_9.md` viser dekninga av alle 43 kompetansemål (alle fire trinn).
- Vilkårsteksten er endra (tekstversjon 4). Appen har ingen ny godkjenning av vilkåra: teksten er alltid tilgjengeleg frå «Om appen», og versjonen står i avsnittet «Endringar».

## Kjende avgrensingar

- Ordlyden i dei 21 måla etter 8. og 9. trinn er omsett og ikkje kontrollert ordrett mot udir.no.
- Appen dokumenterer berre dei delane av måla som kan øvast i ein app.
- Mål med få kladdfrie typar (M08-04, M08-09, M09-04, M09-05, M09-09 og M09-11) har få eller ingen oppgåver i Sveip. Dei er i hovudsak Øv meir-mål.
- Min kunnskap og rapporten er ikkje testa med ekte skjermlesar. Tastatur, 320–412 px, 130 % tekst og offline er testa i Chromium.

## Filstruktur

- Rot: `index.html`, `sw.js`, `manifest.webmanifest`, `tests.html`, `icon-192.png`, `icon-512.png`
- `js/`: `config.js`, `kjerne.js`, `motor.js`, `lareplan.js`, `oppgaver-1.js`, `oppgaver-2.js`, `oppgaver-3.js`, `tekst.js`, `tilstand.js`, `ui.js`, `main.js`
- `tests/`: `tests.js`, `e2e.py`
- Rot (elles): `README.md`, `LICENSE`, `NOTICE.md`
- `dokumentasjon/`: krav (`FELLES_KRAV_v9.0.md`, ligg i repoet frå v9.1), overleveringar, dekning av alle 43 kompetansemål (`DEKNING_8_9.md`), releasenotat, testresultat og GitHub-guide for v9.2

## Testar

```
TZ=Europe/Oslo node tests/tests.js
node tests/tests.js v9v
node tests/tests.js v92
python tests/e2e.py alle
```

`tests.html` køyrer einingstestane i nettlesaren. Krava til testing står i `dokumentasjon/FELLES_KRAV_v9.0.md`.

## Lisens

MIT. Sjå `LICENSE` og `NOTICE.md`.
