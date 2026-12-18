# Mattesveip v9.2 – releasenotat

Mattesveip er ein matematikkapp med oppgåver i sveip-format. Appen er laga for 7., 8., 9. og 10. trinn. Han fungerer utan nett etter første besøk, har ingen konto, og alt du gjer blir berre lagra på eininga di.

## For elevar

- **Fire trinn.** Du vel trinn (7., 8., 9. eller 10.) i Innstillingar, og du kan byte når som helst. Det du har gjort på kvart trinn, blir tatt vare på. Byter du tilbake, er alt der framleis.
- **Fleire oppgåver.** 8. trinn har 148 oppgåvetypar, 9. trinn har 221 og 10. trinn har 294. 7. trinn er som før (61 typar).
- **16 nye oppgåvetypar.** Mellom dei: rekneeigenskapar (kommutativ, assosiativ, distributiv), smart hovudrekning, figurmønster med uttrykk for talet på brikker, samanlikning av to tilbod, tabell, graf og uttrykk for ein lineær funksjon, kongruente figurar, eigenskapar ved firkantar, kan tre sider lage ein trekant, misvisande diagram og statistikk, og lesing av små Python-program som simulerer sannsyn eller skal testast og forbetrast.
- **Oppgåver som krev kladd.** Nokre oppgåver kan ikkje løysast i hovudet. Dei finst berre i **Øv meir**, og ikkje i Sveip. Bruk papir og blyant til mellomrekning, og skriv svaret i appen. Appen har ingen digital kladd.
- **Vanskegrad A, B og C.** Vel i Innstillingar. Alle oppgåver i Sveip kan løysast i hovudet.

## For føresette og lærarar

- **Kompetansemåla.** Appen viser alle 43 kompetansemål frå læreplanen i matematikk (MAT01-06): 11 etter 7. trinn, 10 etter 8. trinn, 11 etter 9. trinn og 11 etter 10. trinn. Under «Min kunnskap» og i rapporten ser du måloppnåinga mot måla for trinnet eleven øver på, med repetisjon frå tidlegare trinn.
- **Kva appen kan dokumentere.** Appen kan berre dokumentere dei delane av måla som kan øvast i ein app (rekning, val, lesing av graf, tabell eller kode). 9 av 43 mål er dekte. 34 mål er delvis dekte fordi dei også handlar om å forklare, argumentere, utforske eller presentere, og det kan ikkje gjerast i appen. Ingen mål manglar oppgåvetypar. Sjå `dokumentasjon/DEKNING_8_9.md`.
- **Om ordlyden i måla.** Nokre mål står slik dei er publiserte på udir.no, andre er omsette til nynorsk frå den offisielle bokmålsomsetjinga. **Ordlyden i måla etter 8. og 9. trinn er omsett og ikkje kontrollert ordrett mot udir.no.** Meininga er kontrollert mot læreplanen på bokmål.
- **Personvern.** Ingen konto, ingen sporing og ingen deling av data. Rapporten og sikkerheitskopien lagar du sjølv på eininga.
- **Vilkåra.** Vilkårsteksten er endra (tekstversjon 4): kjeldeformuleringa om kompetansemåla er oppdatert. Appen ber ikkje om ny godkjenning; teksta ligg alltid under «Om appen», og versjonsnummeret står i avsnittet «Endringar».

## Retta og kontrollert før utgjevinga

- Nytt og endra innhald er kontrollert med uavhengig utrekning av fasit for dei 16 nye typane (40 000 oppgåver) og for 61 000 oppgåver på 8. trinn.
- Fem feil i dei nye oppgåvene vart retta: ein «misvisande statistikk»-oppgåve spurde ei lokalavis om ein del som ikkje går opp i talet på spurde personar, ei forklaring i primfaktorar-oppgåva skreiv «A = A», to stader hadde feil nynorsk eller fleirtal («Husk», «1 stipla brikker»), ei forklaring til tabellen i «Tabell, graf og uttrykk» passa ikkje når x aukar med 2, og spørsmålet om firkantar er presisert til «Vel det mest presise namnet».

## Kjende avgrensingar

- Appen er ikkje testa med ekte skjermlesar. Tastatur, skjermbreidder frå 320 til 412 px, 130 % tekststorleik og bruk utan nett er testa i Chromium.
- Mål som M08-04, M08-09, M09-04, M09-05, M09-09 og M09-11 har få eller ingen oppgåver utan kladd. Dei blir i hovudsak øvde i Øv meir.
- Rapporten og «Min kunnskap» på 10. trinn viser berre repetisjon frå 7. trinn (som før), ikkje frå måla etter 8. og 9. trinn. 9. trinn viser repetisjon frå 7. og 8. trinn. Utviding for 10. trinn er tilrådd for v9.3.

## Teknisk (kort)

- Lagringsformat (schema 13) og sikkerheitskopiformat (14) er uendra frå A. Eksisterande data frå v9.1 blir oppgraderte utan tap, og kopiar frå v8–v9.1 kan importerast.
- 7. trinn gir same oppgåver som i v9.1. Typane frå v9.1 gir same oppgåver som før på 7. og 10. trinn (referansehashar for 339 type-trinn-par).
- Cache `matte-v18`. Ingen nye filer i appen (17 appfiler).
- Ingen ny godkjenning ved ny `tekstVersjon` (4): sjå `OVERLEVERING_v9.2_B.md`.
