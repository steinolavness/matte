// SPDX-License-Identifier: MIT
// Innhald: OPPGAVEMENGD, OPPGAVEBANK, TRINN, VANSKE (v9.0 2c), KOMPETANSE, ADAPTIV, TIPS, MILEPAEL, STREAK, INNSIKT, PERSONLEG, PROFIL, LAGRING, JURIDISK
// v8.0 (A1): tentamen, eksamen, dagsmål, karaktergrenser, PLAN, FOREBUING, datoparametrar og eigenvurdering er fjerna.
// Alle tal er startverdiar og er IKKJE kalibrerte mot elevdata. Dei er føresetnader (sjå OVERLEVERING.md).

// ===== MODUL: js/config/oppgavemengd.js =====
export const OPPGAVEMENGD = {
  alternativ: { standard: 4, min: 3, maks: 5 },
  fordelingPer1000: { a4Min: 0.70, a3Maks: 0.25, a5Maks: 0.05, a2: 0 },
  mattesveipFleirval: 1.0,
  kapittel: { snittFleirval: 0.5, perStatus: { uprovd: 0.7, liteGrunnlag: 0.5, underUtvikling: 0.5, paaGodVeg: 0.4, godtDokumentert: 0.3 }, per10Min: 3, per10Maks: 7, maksPaaRadSameFormat: 3 }
};

// ===== MODUL: js/config/oppgavebank.js =====
export const OPPGAVEBANK = {
  // nivaA/nivaB: grensene for variasjonsklasse V1/V2 (unike oppgåver per type; tidlegare kalla nivå A/B). Namna på nøklane er behaldne.
  nivaA: 5000, nivaB: 1500, maalAndelA: { 10: 0.8, 9: 0.8, 8: 0.9, 7: 0.9 }, cTyparMaksPerAarDel: 1 / 3,
  maaling: { unike: 5000, maksTrekk: 200000 }, naerDuplikatVindauge: 200, forsok: 50, malskifteEtter: 10,
  lruMinKort: 500, historikk: { perTypeTak: 6000, totaltTak: 120000, maksBytes: 1200000 }, maksDelHardkodaOmgrep: 0.10
};

// ===== MODUL: js/config/trinn.js =====
export const TRINN = {
  // v9.2: fire trinn (7., 8., 9. og 10. trinn). Kvart trinn har kompetansemåla etter trinnet i læreplanen (11, 10, 11 og 11 mål).
  gyldige: [7, 8, 9, 10], standard: 10, maalTypar: { 10: 260, 9: 200, 8: 130, 7: 80 }, minTypar: { 10: 240, 9: 190, 8: 120, 7: 40 },
  fullStotte: { minKapittel: 4, minTyparPerKapittel: 3, minFleirval: 30 },
  minTyparPerKapittel: 3, maksRepetisjonLavereTrinn: 0.25, maksNivaPerTrinn: { 7: 2, 8: 2, 9: 3, 10: 3 }
};

// ===== MODUL: js/config/vanskegrad.js (v9.0 økt 2c) =====
// Vanskegrad A, B og C per trinn (standard B). Alle oppgåver på A, B og C skal kunne løysast i hovudet (kladdfri, AK17).
// band: grenser for vanskepoeng (A ≤ 1 < B ≤ 2,5 < C). kart: kravet for at ein type er med på ei vanskegrad (del frø med oppgåve og del unike).
// hovudrekning.rundeEkstra: tal som tel som runde faktorar i tillegg til tal med eitt gjeldande siffer. konstantar: tal ein kan bruke utan at dei står i oppgåva.
export const VANSKE = { standard: "B", forsok: 300, minTyparPerKapittel: 3, band: { A: 1, B: 2.5 }, kart: { fro: 100, minDel: 0.95, minUnike: 0.1 },
  hovudrekning: { maksSteg: 3, maksSiffer: 3, maksFellesnemnar: 24, maksOmgjering: 1, rundeEkstra: [0.25, 0.75, 1.5, 2.5, 25, 250], konstantar: [1, 2, 10, 100, 1000, 60, 180, 360] } };

// ===== MODUL: js/config/kompetanse.js =====
export const KOMPETANSE = {
  vekt: { fritekst1: 1.0, fritekst2: 0.5, fleirval1: 0.6, fleirval2: 0.15 },
  vindauge: 12, halveringPerSvar: 5,
  status: { liteGrunnlagSvar: 5, liteGrunnlagVekt: 3, underUtvikling: 0.55, godtDokumentert: 0.80, godtDokSvar: 12, godtDokDagar: 3, godtDokFritekst: 4 },
  maal: { direkte: 1.0, delvis: 0.5 },
  // v8.0 (C2) meistringsfangst: rett svar etter hint tel som rett på forsøk hintSomForsok. «Vis løysinga» før svar blir logga som feil (r = 0)
  // med dokumentasjonsvekt losningVekt. «Brukte hint eller løysing ofte»: minst hjelpMin og minst delen hjelpDel av dei siste svara på typen.
  meistring: { hintSomForsok: 2, losningVekt: 0.5, hjelpMin: 3, hjelpDel: 0.5 }
};

// ===== MODUL: js/config/adaptiv.js =====
export const ADAPTIV = {
  fordeling: { meistring: 0.25, utfordring: 0.35, kunnskapshol: 0.25, nye: 0.15 }, repetisjonsintervallDagar: [1, 3, 7, 14, 30],
  // PROMPT 3 (startverdiar, ikkje kalibrerte): justering av fordelinga, vekter i utvalet og prioritering av anbefalingar.
  juster: { mangeRette: 5, strev: 3, litHistorikk: 20, steg: 0.15 }, gjentekneFeil: { av: 6, min: 2 },
  vekt: { nivaC: 0.4, sameKapittel: 0.3, ikkjeSisteTypar: 3, stabil: 0.5, repetisjon: 2, lettSerie: 4 },
  prioritering: { gjentekneFeil: 5, usikker: 3, hjelp: 2.5, repetisjon: 2, uprovd: 1, positiv: 1.5 }, anbefalingarMaks: 5
};

// ===== MODUL: js/config/tips.js =====
export const TIPS = { minimum: 80, minimum7: 30, minPerKapittel: 4, minKortMellom: 5, ikkjeGjentaSiste: 40, ikkjeGjentaDel: 0.5 };

// ===== MODUL: js/config/milepael.js =====
export const MILEPAEL = { kortPerMelding: 8, maksPerOkt: 3, minKortTilTips: 3, visSekund: 6, registerTak: 300, holLukka: { rette: 4, av: 5 }, framgangDel: 0.6 };

// ===== MODUL: js/config/streak.js (v8.0) =====
// Ein dag tel i rekkja («streak») når eleven har minst svarPerDag ferdige svar den dagen (lokal kalenderdato). «Vis løysinga» utan svar og delspørsmål tel ikkje.
// Rekkja blir vist som «🔥 N» på Heim og i Sveip når N ≥ 1 og brytaren «Vis dagar på rad» er på (C1). Brukt i migreringa til schema 11 (A2).
export const STREAK = { svarPerDag: 3 };
// ===== MODUL: js/config/innsikt.js =====
export const INNSIKT = { formatskilnad: 0.25, minSvarPerFormat: 15, gloyming: { rette: 3, feil: 2 }, feilmonster: { same: 3, av: 20 }, hint: { del: 0.5, av: 20 } };

// ===== MODUL: js/config/personleg.js =====
export const PERSONLEG = { namnMaksPerOkt: 3, namnMaksDelMeldingar: 1 / 3, namnMaksDelTips: 0.05 };

// ===== MODUL: js/config/profil.js =====
export const PROFIL = { namnMaks: 40 };

// ===== MODUL: js/config/lagring.js =====
export const LAGRING = { maksBytes: 3000000 };

// ===== MODUL: js/config/juridisk.js =====
export const JURIDISK = {
  rettshavar: "", // t.d. namn eller prosjektnamn. Tomt = «Utviklaren av Mattesveip»
  aar: "2026", // år for første publisering
  kontaktUrl: "", // valfritt, t.d. lenke til GitHub Issues. Tomt = ingen kontaktlinje
  versjon: "9.2",
  tekstVersjon: "4" // auk når vilkårsteksten endrar seg (3: v9.1, kjeldeformuleringa om kompetansemåla er retta. 4: v9.2, nokre mål står som publisert på udir.no og andre er omsette, og appen kan berre dokumentere dei delane av måla som kan øvast i ein app). Appen har ingen ny godkjenning ved ny tekstversjon; nummeret blir berre vist i vilkåra.
};
