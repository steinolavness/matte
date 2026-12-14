# Juridisk og personvern – Mattesveip v8.0

## Namnebyte
- Appen heiter Mattesveip i alle appfiler, README, NOTICE.md og LICENSE. Søk etter det gamle namnet gir null treff (B3-testen i tests.js).
- Standard rettshavar er «Utviklaren av Mattesveip». Feltet `JURIDISK.rettshavar` i config.js er tomt og blir ikkje overskrive dersom det er fylt inn. Har repoet ein namngitt rettshavar i LICENSE, behald han.
- Lisensen er framleis MIT. LICENSE og NOTICE.md er genererte frå `tekst.js` (`lisensTekst()` og `NOTICE`) og blir kontrollerte av einingstestane.

## Vilkår, tekstversjon 2
- Malteksten er bruka ordrett med desse endringane: namnet er Mattesveip, setninga om at «Tentamen» og «eksamen» er øvingsformat er fjerna, «karakterestimat» er fjerna frå opplistingane, og «øvingsplanar og førebuingsstatus» er fjerna.
- `JURIDISK.versjon = "8.0"`, `tekstVersjon = "2"`.
- Testen for forbodne formuleringar (t.d. «garanterer», «feilfri», «GDPR-kompatibel», «godkjend av») er grøn.

## Personvern og sletting av datoar
- Datoar for tentamen og eksamen hadde ikkje lenger noko formål og blir sletta frå profilen ved migreringa til schema 11. `vis.nedteljing` blir fjerna.
- Datoar i importerte sikkerheitskopiar (v8–v11) blir ignorerte.
- Gamle felt utan funksjon (tests[], eigen, kladd og ark) blir liggjande i lagringa, men blir ikkje lesne.
- Uendra: Ingenting personleg forlèt eininga. Namnet finst berre i `matte.v8.profil`, aldri i URL, history.state, tittel, filnamn, PDF-metadata, logg eller cache. Ingen eksterne førespurnader (AK11).

## Merknad
Dette er ei teknisk og innhaldsmessig dokumentasjon av endringane, ikkje ei juridisk vurdering.
