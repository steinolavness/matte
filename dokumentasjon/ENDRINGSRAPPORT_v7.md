# Endringsrapport – Matematikk som gir meining v6.1 → v7.0

## Funksjonar
- **Velkomst og profil:** namn (valfritt), klassetrinn (7. eller 10., berre 10. er opna), datoar for tentamen og eksamen. Oppgraderte brukarar får eit profilkort i staden for velkomstflyten.
- **Heim:** helsing, dagsmål, dagar på rad (kan skjulast), nedteljing til næraste dato (10. trinn, kan skjulast).
- **Mattesveip:** éin felles sveipemotor. Berre fleirval, adaptivt val, hint, kladdeark, «Dette kan eg ikkje enno», tips og milepælsmeldingar. Dagsmål 5 og ingen kunstig slutt.
- **Øv meir:** «Dette bør du øve på no», kapittel (med filter for kladd og blanding av fleirval og fritekst), Hausttentamen og Vårtentamen (16 oppgåver), mini-eksamen (del 1 og del 2), Mine feil, øvingsark og plan mot tentamen og eksamen.
- **Min kunnskap:** samandrag, datoar og førebuing, innsikt, måloppnåing mot kompetansemåla (10 mål og repetisjon frå 7. trinn), tal og kvalitative grupper.
- **Rapport:** eksportdialog (namn berre ved val), éi datakjelde for skjerm, tekst og PDF, utskriftsstil med sideskift, botntekst og sidetal, og vedlegg med heile «Om appen».
- **Regelbok og «Om appen»:** 20 regelbokoppføringar med parametrar lesne live frå `js/config.js` og levande døme rekna av den ekte koden. 26 formlar med uavhengige testverdiar.
- **Oppgåvebank:** 258 typar på 10. trinn (v6.1: 204), 20 samansette typar og løysingssteg for 52 typar. Vern mot gjentaking med kanonisk oppgåvenøkkel.

## Arkitektur
- 17 appfiler (ned frå om lag 40 i v6.1): `index.html`, `sw.js`, `manifest.webmanifest`, `tests.html`, 11 JavaScript-modular og 2 testfiler. Native ES-modular, ingen byggesteg og ingen avhengigheiter.
- `js/config.js` har alle parametrar, éin eksport per gruppe.
- `js/tilstand.js` har all logikk som reine funksjonar (lagring, migrering, kompetanse, adaptivt val, tips, milepælar, plan, førebuing, innsikt, måloppnåing og rapport). `js/ui.js` har all DOM. `js/tekst.js` har tekstar, tipsbank, regelbok, formlar og «Om appen».
- Elevdata blir alltid sette inn som tekst. Oppgåvetekst blir reinsa med ei kvitliste (DOMParser), aldri `innerHTML`. CSP blokkerer eval og eksterne kjelder.

## Datamodell
- `matte.v8` (schema 10): svarlogg `{ t, g, c, r, fmt, alt, k, f, del, prove, hint, ubesvart }`, aktive dagar, prøver, visningsval, eigenvurderingar, kladd, lagra frø.
- `matte.v8.profil`: `{ namn, trinn, tentamen[], eksamen, velkomstFerdig }`, datoar som ÅÅÅÅ-MM-DD.
- `matte.v8.milepael`, `matte.v8.sett` (oppgåvehistorikk v2).
- Migrering frå v6.1 (schema 9) er idempotent. Gamle loggpostar får `k = "ukjend"`.

## Modellar
- **Kompetanse:** vekt per svar (fritekst > fleirval, første forsøk > andre), vekta snitt med halveringstid, gjettekorreksjon på fleirval, statusar frå tal svar, vekt, skår, dagar og fritekst.
- **Adaptivt val:** fire kategoriar med dynamisk fordeling, datovekting for relevante kapittel, vern mot lange seriar.
- **Plan:** kort per dag = ceil((M + R) / maks(1, D · aktivDel)), klamma til [5, 40], med prioritering når planen går over kapasiteten.
- **Måloppnåing:** skår frå tilknytte typar vekta etter koplingsvekt og evidens. Ingen talskår utan nok grunnlag eller for mål som ikkje kan vurderast.

## Pedagogiske val
- Ingen poeng, XP eller nivå. Motivasjon kjem frå status mot læreplanmåla og nøkterne milepælsmeldingar.
- Konkret tilbakemelding knytt til feilkategori, aldri namn ved feil og aldri ros for fart.
- «Ikkje prøvd» er aldri låg skår. Berre fleirval gir aldri «Godt dokumentert».

## Kompromiss og avgrensingar
- Berre 26 % av oppgåvetypane har oppgåverom på nivå A (krav 75 %). Vern mot gjentaking verkar, men typar med lite rom blir brukte opp raskare.
- 7. trinn er ikkje opna.
- Alle tal er startverdiar og ikkje kalibrerte mot elevdata.
- Rapporten blir laga med nettlesarens «Lagre som PDF». PDF-en er ikkje merka for skjermlesar.
- Koplinga til læreplanen er appens eigen tolking.
