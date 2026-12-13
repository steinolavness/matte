// SPDX-License-Identifier: MIT
// Innhald: OPPGAVEMENGD, OPPGAVEBANK, TRINN, KOMPETANSE, ADAPTIV, TIPS, MILEPAEL, PLAN, FOREBUING, INNSIKT, PERSONLEG, PROFIL, LAGRING, JURIDISK
// Alle tal er startverdiar og er IKKJE kalibrerte mot elevdata. Dei er føresetnader (sjå OVERLEVERING.md).

// ===== MODUL: js/config/oppgavemengd.js =====
export const OPPGAVEMENGD = {
  alternativ: { standard: 4, min: 3, maks: 5 },
  fordelingPer1000: { a4Min: 0.70, a3Maks: 0.25, a5Maks: 0.05, a2: 0 },
  mattesveipFleirval: 1.0,
  kapittel: { snittFleirval: 0.5, perStatus: { uprovd: 0.7, liteGrunnlag: 0.5, underUtvikling: 0.5, paaGodVeg: 0.4, godtDokumentert: 0.3 }, per10Min: 3, per10Maks: 7, maksPaaRadSameFormat: 3 },
  tentamen: { n: 16, fleirval: 6, fritekst: 10, vanskegrad: { 1: 4, 2: 6, 3: 4 }, fritt: 2 },
  eksamen: { n: 16, del1: { n: 8, fleirval: 3, fritekst: 5 }, del2: { n: 8, fleirval: 1, fritekst: 7 }, minSamansette: 4 },
  dagsmaal: 5
};

// ===== MODUL: js/config/oppgavebank.js =====
export const OPPGAVEBANK = {
  nivaA: 5000, nivaB: 1500, maalAndelA: { 10: 0.8, 7: 0.9 }, cTyparMaksPerAarDel: 1 / 3,
  maaling: { unike: 5000, maksTrekk: 200000 }, naerDuplikatVindauge: 200, forsok: 50, malskifteEtter: 10,
  lruMinKort: 500, historikk: { perTypeTak: 6000, totaltTak: 120000, maksBytes: 1200000 }, maksDelHardkodaOmgrep: 0.10
};

// ===== MODUL: js/config/trinn.js =====
export const TRINN = {
  gyldige: [7, 10], standard: 10, maalTypar: { 10: 260, 7: 80 }, minTypar: { 10: 240, 7: 40 },
  fullStotte: { minKapittel: 4, minTyparPerKapittel: 3, minFleirval: 30 },
  minTyparPerKapittel: 3, maksRepetisjonLavereTrinn: 0.25, maksNivaPerTrinn: { 7: 2, 10: 3 }
};

// ===== MODUL: js/config/kompetanse.js =====
export const KOMPETANSE = {
  vekt: { fritekst1: 1.0, fritekst2: 0.5, fleirval1: 0.6, fleirval2: 0.15 },
  vindauge: 12, halveringPerSvar: 5,
  status: { liteGrunnlagSvar: 5, liteGrunnlagVekt: 3, underUtvikling: 0.55, godtDokumentert: 0.80, godtDokSvar: 12, godtDokDagar: 3, godtDokFritekst: 4 },
  maal: { direkte: 1.0, delvis: 0.5 },
  karaktergrenser: { 2: 0.20, 3: 0.35, 4: 0.55, 5: 0.75, 6: 0.90 }
};

// ===== MODUL: js/config/adaptiv.js =====
export const ADAPTIV = {
  fordeling: { meistring: 0.25, utfordring: 0.35, kunnskapshol: 0.25, nye: 0.15 }, repetisjonsintervallDagar: [1, 3, 7, 14, 30],
  // PROMPT 3 (startverdiar, ikkje kalibrerte): justering av fordelinga, vekter i utvalet og prioritering av anbefalingar.
  juster: { mangeRette: 5, strev: 3, litHistorikk: 20, steg: 0.15 }, gjentekneFeil: { av: 6, min: 2 },
  vekt: { nivaC: 0.4, sameKapittel: 0.3, ikkjeSisteTypar: 3, eigenvurdert: 2, stabil: 0.5, repetisjon: 2, lettSerie: 4 },
  prioritering: { gjentekneFeil: 5, eigenvurdert: 4, usikker: 3, repetisjon: 2, uprovd: 1, positiv: 1.5 }, anbefalingarMaks: 5,
  rettleiandeSekundPerKort: [30, 45], tentamenMinutt: [30, 40]
};

// ===== MODUL: js/config/tips.js =====
export const TIPS = { minimum: 80, minimum7: 30, minPerKapittel: 4, minKortMellom: 5, ikkjeGjentaSiste: 40, ikkjeGjentaDel: 0.5 };

// ===== MODUL: js/config/milepael.js =====
export const MILEPAEL = { kortPerMelding: 8, maksPerOkt: 3, minKortTilTips: 3, visSekund: 6, registerTak: 300, holLukka: { rette: 4, av: 5 }, framgangDel: 0.6 };

// ===== MODUL: js/config/plan.js =====
export const PLAN = {
  // PROMPT 4: minAktivDel, repetisjonDagar og datoFaktor.sisteDagar er fjerna (vart aldri brukte). datoFaktor.verdi er ny.
  aktivDel: 0.5, maalVekt: 6, eigenvurdertFaktor: 1.5,
  kortPerDag: { min: 5, maks: 40 }, kapasitet: { dagar: 14, min: 5, maks: 30 }, prioriterOver: 1.5,
  datoFaktor: { langt: 42, mellom: 22, naer: 4, verdi: { mellom: 1.25, naer: 1.5, sist: 1.75 } }
};

// ===== MODUL: js/config/forebuing.js =====
export const FOREBUING = { minSvar: 30, komIGang: { dekning: 0.40, tryggleik: 0.25 }, godtPaaVeg: { dekning: 0.80, tryggleik: 0.60, repGjeld: 0.20 } };

// ===== MODUL: js/config/innsikt.js =====
export const INNSIKT = { formatskilnad: 0.25, minSvarPerFormat: 15, gloyming: { rette: 3, feil: 2 }, feilmonster: { same: 3, av: 20 }, hint: { del: 0.5, av: 20 } };

// ===== MODUL: js/config/personleg.js =====
export const PERSONLEG = { namnMaksPerOkt: 3, namnMaksDelMeldingar: 1 / 3, namnMaksDelTips: 0.05 };

// ===== MODUL: js/config/profil.js =====
export const PROFIL = { namnMaks: 40, tentamenMaks: 4, tentamenFra: -30, tentamenTil: 400, eksamenFra: 0, eksamenTil: 400 };

// ===== MODUL: js/config/lagring.js =====
export const LAGRING = { maksBytes: 3000000 };

// ===== MODUL: js/config/juridisk.js =====
export const JURIDISK = {
  rettshavar: "", // t.d. namn eller prosjektnamn. Tomt = «Utviklaren av Matematikk som gir meining»
  aar: "2026", // år for første publisering
  kontaktUrl: "", // valfritt, t.d. lenke til GitHub Issues. Tomt = ingen kontaktlinje
  versjon: "7.1",
  tekstVersjon: "1" // auk når vilkårsteksten endrar seg
};
