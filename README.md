# Mattesveip

Matematikktrening med sveip for 7. og 10. trinn. Mattesveip er ein statisk PWA som fungerer utan nett etter første besøk. All framgang blir berre lagra på eininga.

**Versjon:** 9.1

**Status:** Både 7. og 10. trinn er opne. Trinn blir valt i Innstillingar og kan bytast når som helst utan at data går tapt. Alle 22 kompetansemåla (11 etter 7. trinn og 11 etter 10. trinn) har oppgåvetypar i appen. 16 av dei 22 måla er i koplinga til læreplanen merkte som delvis vurderbare i ein app.

## Kva appen gjer

- **Trinnval:** 7. eller 10. trinn. Streak, Mine feil, måloppnåing, anbefalingar, milepælar og rapport følgjer aktivt trinn. Data for kvart trinn blir haldne frå kvarandre og går ikkje tapt ved trinnbyte.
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

Kompetansemåla er henta frå læreplanen i matematikk (MAT01-06). Nokre mål er omsette til nynorsk frå den offisielle bokmålsomsetjinga.

Appen bruker 11 mål etter 7. trinn og 11 mål etter 10. trinn. Alle måla er dekte av oppgåvetypar i Øv meir.

## Nye oppgåvetypar i v9.1

v9.1 gir dekning av alle kompetansemåla. Typane er laga i tre omgangar:

- **4b1, 7. trinn, ulikskapar og statistikk:** fem nye typar (`n.ulik.test`, `n.ulik.tekst`, `n.stat.velsentral`, `n.stat.sorter`, `n.stat.framstilling`), og seks eksisterande typar (`11.1`, `11.2`, `11.3`, `p.stat.sentral`, `n.stat.soyle`, `p.stat.sektor`) er opna for 7. trinn.
- **4b2, 7. trinn, overslag, økonomi og programmering:** seks nye typar (`n.oko.overslag`, `n.oko.vurder`, `n.oko.tilbod7`, `n.prog7.sum`, `n.prog7.tel`, `n.prog7.storst`).
- **4c1, 10. trinn, funksjonar og økonomi:** ni nye typar (`n.funk.brokfunk`, `n.funk.omvendt`, `n.funk.brokgraf`, `n.oko.avbetaling`, `n.oko.kreditt`, `n.oko.konsekvens`, `n.oko.prosjektplan`, `n.oko.samanlikn`, `n.oko.konklusjon`).

Etter v9.1 har 7. trinn 61 oppgåvetypar (58 kladdefrie og 3 som krev kladdeark), og 10. trinn har 278 oppgåvetypar (194 kladdefrie og 84 som krev kladdeark).

## Filstruktur

- Rot: `index.html`, `sw.js`, `manifest.webmanifest`, `tests.html`, `icon-192.png`, `icon-512.png`
- `js/`: `config.js`, `kjerne.js`, `motor.js`, `lareplan.js`, `oppgaver-1.js`, `oppgaver-2.js`, `oppgaver-3.js`, `tekst.js`, `tilstand.js`, `ui.js`, `main.js`
- `tests/`: `tests.js`, `e2e.py`
- `dokumentasjon/`: krav, overlevering og regelbok

## Testar

```
TZ=Europe/Oslo node tests/tests.js
node tests/tests.js v9v
python tests/e2e.py alle
```

`tests.html` køyrer einingstestane i nettlesaren. Krava til testing står i `dokumentasjon/FELLES_KRAV_v9.0.md`.

## Lisens

MIT. Sjå `LICENSE` og `NOTICE.md`.
