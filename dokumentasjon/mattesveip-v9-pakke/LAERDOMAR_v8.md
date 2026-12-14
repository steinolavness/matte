# Lærdomar frå v8.0 – og korleis dei er handterte i v9.0

| Problem i v8 | Konsekvens | Tiltak i v9 |
|---|---|---|
| Heile køyring 1 i éi økt | Under ein tidel av arbeidet vart gjort; leveransen var ikkje brukande | Fem avgrensa økter med eigen port. Økt 3 har fasar med fast stoppunkt |
| Baseline vart ikkje køyrd på uendra filer | Ingen påliteleg samanlikning før/etter | Steg 0 i 1a: baseline og hashverdiar for 10. trinn før endringar |
| Manglande manifest i opplastinga | Testane stoppa | Last opp som `manifest.json.txt`; prompten omdøyper |
| Søk-og-erstatt i vilkårstekst og regelbok | Grammatiske feil og ein syntaksfeil i koden | Forbode for juridiske tekstar og kompetansemål |
| Ekstra fil (`package.json`) i rota | Filkarttesten feila | Ikkje rekonstruer eller legg til filer; stopp og sei kva som manglar |
| Utdaterte testar etter namnebyte | Feil som såg ut som regresjonar | Testane som er knytte til endra krav, skal oppdaterast i same økt |
| Ufullført arbeid kunne sjå ferdig ut | Risiko for å byggje vidare på feil grunnlag | Delmålstabell (ferdig / delvis / ikkje starta) i kvar overlevering |
| Lenkjer til filer fungerte ikkje alltid | Utviklaren måtte be om filene igjen | Presenter éi fil om gongen; prøv på nytt éin gong, elles stopp |
| Filer vart lasta opp utan mappestruktur | Usikker plassering | Fast filkart i prompten og i kvar startmelding |
| Sletta filer i `main` gjorde `v8-final` utdatert | Ekstra arbeid før merge | Gjer slettingar i arbeidsgreina, ikkje i `main` (guide del E) |
| Publisering før kontroll på ekte eining | Risiko for alle brukarar | rc1 som pre-release, sikkerheitskopi først, tilbakeføringsplan |

## Prinsipp som held

- Små økter med tydeleg port slår store økter med mange mål.
- Testtal skal alltid kome frå ei faktisk køyring i same økt.
- Den manuelle kontrollen på ekte eining fangar feil som testane ikkje ser (touch, systemtekst, PWA-oppdatering).
- Fagleg innhald for barn treng menneskeleg gjennomgang før opning.
