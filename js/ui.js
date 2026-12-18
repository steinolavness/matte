// SPDX-License-Identifier: MIT
// Innhald: js/ui/dom.js (trygge DOM-hjelparar), js/ui/app.js (tilstand, navigasjon, botnmeny), js/ui/heim.js,
//          js/ui/velkomst.js, js/ui/innstillingar.js, js/ui/kopi.js, js/ui/sider.js (Om appen, vilkår, plasshaldarar),
//          js/ui/trygghtml.js, js/ui/tastatur.js, js/ui/sveip.js, js/ui/ovmeir.js, js/ui/minefeil.js (PROMPT 3),
//          js/ui/blokker.js, js/ui/omappen.js, js/ui/kunnskap.js, js/ui/rapport.js (PROMPT 4), js/ui/einskjerm.js (v8.0 D), js/ui/sveipemotor.js (v8.0 E), js/ui/trinnbyte.js (v9.0 A3/A4)
// v9.0 (B): trinnmerke i topplinja på Heim, forslag per trinn på Heim, «Hald fram der du slapp» i Øv meir, rapport og utskriftstittel med trinn.
// v8.0 (D1): Sveip på éin skjerm (tilpassKort, overlegg for hint, tilbakemelding og løysing).
// v8.0 (E): ny sveipemotor med Pointer Events (js/ui/sveipemotor.js). Den gamle motoren (kopleSveip med passive touch-lyttarar og kanRulle) er sletta.
// v8.0 (A1): prøver, øvingsark, kladd, plan, datoar, dagsmål og «Dette kan eg ikkje enno» er fjerna.
// Elevdata blir alltid sette inn med textContent, aldri som HTML. Namn blir aldri skrive til URL, history.state,
// document.title, konsoll eller filnamn. Ingen sideeffektar på toppnivå: start() blir kalla frå main.js.
import * as T from "./tilstand.js";
import * as L from "./lareplan.js";
import * as X from "./tekst.js";
import { JURIDISK, TRINN } from "./config.js";
import * as M from "./motor.js";
import { rett, erTomt, diagnoser, lagRng, nyttFro } from "./kjerne.js";

// ===== MODUL: js/ui/dom.js =====
/** Lagar eit element. Tekst blir alltid sett inn som tekstnode. attrs: on* = lyttar, class, alt anna = attributt. */
export function h(tag, attrs, ...born) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k]; if (v == null || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
    else if (k === "class") e.className = v;
    else if (k === "tekst") e.textContent = v;
    else e.setAttribute(k, v === true ? "" : String(v));
  }
  born.flat(Infinity).forEach(b => { if (b == null || b === false) return; e.appendChild(typeof b === "string" || typeof b === "number" ? document.createTextNode(String(b)) : b); });
  return e;
}
const ikon = {
  heim: "M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z",
  sveip: "M5 12h11m-4-4 4 4-4 4M4 5h16M4 19h16",
  ovmeir: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",
  kunnskap: "M4 20V10m6 10V4m6 16v-7m4 7H2",
  tannhjul: "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm7.4-2.5.1-1-.1-1 2-1.6-2-3.4-2.4 1a7 7 0 0 0-1.7-1L15 3h-4l-.4 2.5a7 7 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6-.1 1 .1 1-2 1.6 2 3.4 2.4-1c.5.4 1.1.7 1.7 1L11 21h4l.4-2.5c.6-.3 1.2-.6 1.7-1l2.4 1 2-3.4z",
  tilbake: "M15 5l-7 7 7 7",
  opp: "M6 15l6-6 6 6",
  ned: "M6 9l6 6 6-6"
};
function svgIkon(d) {
  const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
  p.setAttribute("d", d); p.setAttribute("fill", "none"); p.setAttribute("stroke", "currentColor"); p.setAttribute("stroke-width", "2"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
  s.appendChild(p); return s;
}
function bryter(id, etikett, paa, onEndra, skildring) {
  const b = h("button", { type: "button", role: "switch", id, class: "sw", "aria-checked": paa ? "true" : "false", "aria-describedby": skildring ? id + "-d" : null,
    onclick: () => { const ny = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", ny ? "true" : "false"); onEndra(ny); } }, h("span", { class: "sw-k", "aria-hidden": "true" }));
  return h("div", { class: "swrow" }, h("label", { for: id, class: "grow" }, etikett, skildring ? h("small", { id: id + "-d", class: "mut", tekst: skildring }) : null), b);
}
function kunngjer(tekst) { const l = document.getElementById("sr-live"); if (!l) return; l.textContent = ""; setTimeout(() => { l.textContent = tekst; }, 30); }
function toast(tekst) { const t = document.getElementById("toast"); if (!t) return; t.textContent = tekst; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
/** Modal stadfesting med <dialog>. Returnerer Promise<boolean>. Fokus blir sett tilbake etterpå. */
export function stadfest(tittel, tekst, jaTekst, neiTekst) {
  return new Promise(res => {
    const forrige = document.activeElement;
    const d = h("dialog", { class: "dlg", "aria-labelledby": "dlg-h" },
      h("h2", { id: "dlg-h", tekst: tittel }), h("p", { tekst }),
      h("div", { class: "actions" },
        h("button", { type: "button", class: "btn ghost", onclick: () => lukk(false) }, neiTekst || "Avbryt"),
        h("button", { type: "button", class: "btn", onclick: () => lukk(true) }, jaTekst || "OK")));
    function lukk(v) { if (d.open) d.close(); d.remove(); if (forrige && forrige.focus) forrige.focus(); res(v); }
    d.addEventListener("cancel", e => { e.preventDefault(); lukk(false); });
    document.body.appendChild(d); d.showModal();
  });
}

// ===== MODUL: js/ui/app.js =====
const A = { lager: null, modus: "lokal", S: null, skjerm: "heim", skjermArg: null, rot: null, nav: null, startar: false, parkert: {}, kapittelValt: {} }; /* v9.0 (A3): parkert økt og kapittelval per trinn (i minnet) */
/** v8.0 (B): appnamnet og namnet på fana står éin stad. */
const APPTITTEL = "Mattesveip", SVEIP = "Sveip";
const HOVUD = [["heim", "Heim", ikon.heim], ["sveip", SVEIP, ikon.sveip], ["ovmeir", "Øv meir", ikon.ovmeir], ["kunnskap", "Min kunnskap", ikon.kunnskap]];
export function tilstand() { return A; }
function profil() { return T.hentProfil(A.lager); }
function iDag() { return T.idag(); }
function lagre() { const r = T.lagreV7(A.lager, A.S); if (r.ok) A.S = r.S; else toast("Klarte ikkje å lagre. Lagringsplassen kan vere full."); return r.ok; }
function trinn() { return T.aktivtTrinn(profil()); } /* v9.0 (A1): einaste kjelde for aktivt trinn */
/** v9.0 (A1): loggen og lesevisinga for aktivt trinn. Avleidde tal blir alltid rekna frå loggen filtrert på k. */
function logg(tr) { return T.loggFor(A.S, tr || trinn()); }
function brukUtsjaanad() {
  const th = A.S.theme, mork = th === "dark" || (th === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", mork ? "dark" : "light");
  document.documentElement.style.setProperty("--fs", String(A.S.fs || 1));
  document.title = APPTITTEL; // fast: aldri namn i tittelen
}

/** Oppstart: lagring, migrering, profil for oppgraderte brukarar. Kallast éin gong frå main.js. */
export function start(rot, nav, opts) {
  opts = opts || {};
  let kandidat = null; try { kandidat = window.localStorage; } catch (e) { kandidat = null; }
  const L0 = T.lagLager(kandidat); A.lager = L0.lager; A.modus = L0.modus;
  A.rot = rot; A.nav = nav;
  // v9.0 (A2): migrering til schema 12 (per-trinn-tilstand) og repetisjonsminne per trinn. Milepælane ligg i S.trinn; matte.v8.milepael blir ikkje lese etter migreringa.
  const st = T.oppstartLager(A.lager, iDag()); A.S = st.S; if (!st.ok) toast("Klarte ikkje å lagre. Lagringsplassen kan vere full.");
  brukUtsjaanad();
  if (window.matchMedia) { const mq = matchMedia("(prefers-color-scheme: dark)"); mq.addEventListener && mq.addEventListener("change", brukUtsjaanad); }
  window.addEventListener("storage", e => {
    if (!e.key || e.key.indexOf("matte.") !== 0) return;
    if (e.key === T.NOKKEL) A.S = T.lastV7(A.lager);
    if (A.skjerm === "velkomst") { const p = profil(); if (p && p.velkomstFerdig) { gaaTil("heim", null, true); toast("Profilen vart oppretta i ei anna fane."); } return; }
    if (e.key === T.NOKKEL_UTKAST) return;
    brukUtsjaanad(); if (["sveip", "okt"].indexOf(A.skjerm) < 0) teikn(false); // ikkje avbryt ei økt
  });
  document.addEventListener("keydown", tastSveip);
  window.addEventListener("resize", tilpassVindauge); if (window.visualViewport) window.visualViewport.addEventListener("resize", tilpassVindauge);
  kopleUtskrift();
  window.addEventListener("popstate", ev => {
    const s = ev.state && typeof ev.state.s === "string" ? ev.state : { s: "heim" };
    if (A.skjerm === "velkomst" && s.s !== "velkomst") { // Android-tilbake i velkomstflyten: eitt steg tilbake
      const u = utkast(); if (u.steg > 1) { u.steg = forrigeSteg(u); lagreUtkast(u); history.pushState({ s: "velkomst" }, ""); teikn(true); }
      else history.pushState({ s: "velkomst" }, "");
      return;
    }
    A.skjerm = s.s; A.skjermArg = s.a || null; teikn(true);
  });
  const skjerm = T.trengVelkomst(A.lager, A.S) ? "velkomst" : "heim";
  // I velkomstflyten ligg det ein ekstra historikkpost, slik at Android-tilbake går eitt steg i flyten.
  if (skjerm === "velkomst") { history.replaceState({ s: "velkomst-rot" }, ""); history.pushState({ s: "velkomst" }, ""); }
  else history.replaceState({ s: skjerm }, "");
  A.skjerm = skjerm; teikn(true);
  if (A.modus === "minne") toast(T.MINNEMODUS_MELDING);
}
/** Navigasjon. history.state inneheld berre skjermnamn (aldri elevdata). */
export function gaaTil(s, arg, erstatt) {
  A.skjerm = s; A.skjermArg = arg || null;
  const st = { s }; if (arg && /^[a-z0-9-]{1,20}$/.test(arg)) st.a = arg;
  if (erstatt) history.replaceState(st, ""); else history.pushState(st, "");
  teikn(true); window.scrollTo(0, 0);
}
function teikn(fokus) {
  const rot = A.rot; rot.replaceChildren(); document.body.classList.remove("einskjerm"); /* v8.0 (D1): blir sett att av oktSkjerm i Sveip */
  const vel = A.skjerm === "velkomst";
  A.nav.hidden = vel; document.body.classList.toggle("utan-nav", vel);
  if (!vel) teiknNav();
  const f = SKJERMAR[A.skjerm] || SKJERMAR.heim;
  f(rot);
  if (A.modus === "minne" && !vel) rot.insertBefore(h("p", { class: "callout warn small", role: "status", tekst: T.MINNEMODUS_MELDING }), rot.firstChild);
  // Klikkvern: eit dobbelttrykk på førre skjerm skal ikkje treffe ein knapp på den nye skjermen.
  rot.classList.add("vern"); clearTimeout(teikn._v); teikn._v = setTimeout(() => rot.classList.remove("vern"), 400);
  if (fokus && !rot.querySelector(".oppgkort .tq")) { const h1 = rot.querySelector("h1"); if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); } } // i øvingsøkter får oppgåveteksten fokus
}
function teiknNav() {
  const aktiv = HOVUD.some(x => x[0] === A.skjerm) ? A.skjerm : null;
  const ind = h("div", null, HOVUD.map(([id, namn, d]) => h("button", { type: "button", class: id === aktiv ? "on" : null, "aria-current": id === aktiv ? "page" : null, onclick: () => gaaTil(id) }, svgIkon(d), h("span", { tekst: namn }))));
  A.nav.replaceChildren(ind);
}
/** v8.0 (C1): «🔥 N» i topplinja på Heim og i Sveip. Skjult når brytaren er av eller rekkja er 0. Oppdaterast på staden etter kvart svar. */
function rekkjeMerke() { const e = h("span", { id: "rekkje", class: "fire", role: "img" }); oppdaterRekkje(e); return e; }
function oppdaterRekkje(e) {
  e = e || document.getElementById("rekkje"); if (!e) return; const r = T.rekkjeVising(A.S, A.S.vis, trinn());
  e.hidden = !r; e.textContent = r ? r.tekst : ""; if (r) e.setAttribute("aria-label", r.etikett); else e.removeAttribute("aria-label");
}
/** v9.0 (B2): merke for aktivt trinn. Skjermlesaren høyrer «Aktivt trinn: 7. trinn». */
function trinnMerke(kl) { return h("span", { class: "merke s3 " + (kl || ""), id: kl === "topptrinn" ? "topptrinn" : null }, h("span", { class: "sr-only", tekst: "Aktivt trinn: " }), L.trinnTekst(trinn())); }
function topp(tittel, opts) {
  opts = opts || {};
  return h("header", { class: "top" },
    opts.tilbake ? h("button", { type: "button", class: "ib", "aria-label": "Tilbake", onclick: () => history.back() }, svgIkon(ikon.tilbake)) : null,
    opts.trinnmerke ? h("div", { class: "tittelboks" }, h("h1", { class: opts.stor ? "hello" : null, tekst: tittel }), trinnMerke("topptrinn")) : h("h1", { class: opts.stor ? "hello" : null, tekst: tittel }),
    opts.rekkje ? rekkjeMerke() : null,
    opts.utanTannhjul ? null : h("button", { type: "button", class: "ib", "aria-label": "Innstillingar", onclick: () => gaaTil("innstillingar") }, svgIkon(ikon.tannhjul)));
}

// ===== MODUL: js/ui/heim.js =====
function heim(rot) {
  const p = profil(), vis = A.S.vis, tr = trinn();
  rot.append(topp(APPTITTEL, { stor: false, rekkje: true, trinnmerke: true }));
  const intro = h("section", { class: "card hero", "aria-labelledby": "helsing" },
    h("span", { class: "hi", "aria-hidden": "true", tekst: "\uD83D\uDC4B" }),
    h("div", { class: "grow" },
      h("h2", { id: "helsing", tekst: T.helsing(p, vis, L.klassingTekst(tr)).replace(/ \uD83D\uDC4B$/, "") }),
      h("p", { tekst: "Her øver du på matematikk i ditt eige tempo. Små økter kvar dag gir god framgang over tid." })));
  rot.append(intro);
  if (T.visProfilkort(p) && !A.kortSkjult) rot.append(h("section", { class: "card callout", "aria-labelledby": "pk-h" },
    h("h2", { id: "pk-h", tekst: "Fullfør profilen din" }),
    h("p", { class: "small", tekst: "Du kan leggje inn namnet ditt. Det er valfritt og blir berre lagra på denne eininga." }),
    h("div", { class: "actions" },
      h("button", { type: "button", class: "btn sm", onclick: () => gaaTil("innstillingar") }, "Opne profil"),
      h("button", { type: "button", class: "btn sm ghost", onclick: () => { const q = profil(); q.kortLukka = (q.kortLukka || 0) + 1; A.kortSkjult = true; T.skrivJson(A.lager, T.NOKKEL_PROFIL, q); teikn(false); kunngjer("Kortet er lukka."); } }, "Lukk"))));
  // v9.0 (B2): eitt forslag frå anbefalingane for aktivt trinn, først når eleven har svart på trinnet (ingen forslag til nye elevar).
  const Lt = logg(tr), forslag = Lt.some(e => !e.del) ? T.anbefalingar(Lt, tr, iDag(), 1)[0] : null;
  rot.append(h("section", { class: "card", "aria-labelledby": "st-h" },
    h("h2", { id: "st-h", tekst: "Øv no" }),
    h("button", { type: "button", class: "btn full", onclick: () => gaaTil("sveip") }, "Opne " + SVEIP),
    forslag ? h("div", { class: "anb heimforslag", id: "heim-forslag" },
      h("p", { class: "small" }, h("b", { tekst: "Forslag: " }), h("span", { tekst: forslag.tittel }), " ", h("span", { class: "merke s1", tekst: forslag.merke })),
      h("button", { type: "button", class: "btn sm sec", "data-type": forslag.typeId, "aria-label": "Øv på " + forslag.tittel, onclick: () => { A.kapittelValt[tr] = { id: forslag.kapittel, markert: forslag.typeId }; startOkt("maalretta", { typar: [forslag.typeId], kapittel: forslag.kapittel, tittel: forslag.tittel }); } }, "Øv på dette")) : null));
  rot.append(h("p", { class: "c" }, h("button", { type: "button", class: "lnk", onclick: () => gaaTil("omappen") }, "Om appen, læreplanen og matematikken")));
}

// ===== MODUL: js/ui/sider.js =====
function plasshaldar(tittel, kva) {
  return rot => { rot.append(topp(tittel), h("section", { class: "card" }, h("h2", { tekst: "Kjem" }), h("p", { tekst: kva }), h("p", { class: "small mut", tekst: "Denne delen er under arbeid i denne mellomversjonen." }))); };
}
function vilkaar(rot) {
  const lp = L.LAEREPLAN_META;
  rot.append(topp(X.VILKAAR_TITTEL, { tilbake: true }));
  const c = h("section", { class: "card" });
  X.VILKAAR.forEach(s => {
    c.append(h("h2", { tekst: s.h }));
    (s.p || []).forEach(p => c.append(h("p", { tekst: X.fyllInn(p, JURIDISK, lp) })));
    if (s.liste) c.append(h("ul", { class: "tips" }, s.liste.map(p => h("li", { tekst: X.fyllInn(p, JURIDISK, lp) }))));
    (s.etter || []).forEach(p => c.append(h("p", { tekst: X.fyllInn(p, JURIDISK, lp) })));
  });
  if (String(JURIDISK.kontaktUrl || "").trim()) c.append(h("p", { tekst: "Rettingar og meldingar: " + String(JURIDISK.kontaktUrl).trim() }));
  rot.append(c);
}

// ===== MODUL: js/ui/velkomst.js =====
function utkast() {
  const u = T.lesJsonTrygt(A.lager, T.NOKKEL_UTKAST);
  const o = u && typeof u === "object" ? u : {};
  return { steg: Math.max(1, Math.min(6, +o.steg || 1)), namn: typeof o.namn === "string" ? o.namn : "", namnStadfest: o.namnStadfest === true,
    trinn: L.trinnOpna(+o.trinn) ? +o.trinn : null };
}
function lagreUtkast(u) { T.skrivJson(A.lager, T.NOKKEL_UTKAST, u); }
function stegListe(u) { return [2, 3, 5]; } /* v8.0 (A1): datosteget (4) er fjerna for alle trinn */
function forrigeSteg(u) { if (u.steg === 6) return 1; if (u.steg <= 2) return 1; const l = stegListe(u), i = l.indexOf(u.steg); return i > 0 ? l[i - 1] : 1; }
function nesteSteg(u) { const l = stegListe(u), i = l.indexOf(u.steg); return l[Math.min(l.length - 1, i + 1)]; }
/** Steg 4 fanst i v7 (datoar). Eit gammalt utkast som står på steg 4, går vidare til oppsummeringa. */
function gyldigSteg(u) { if (u.steg === 4) u.steg = 5; return u; }
/** Held feltet synleg over skjermtastaturet (visualViewport). */
function synleggjer(el) {
  const vv = window.visualViewport; if (!vv) return;
  const k = () => { const r = el.getBoundingClientRect(); if (r.bottom > vv.height - 8 || r.top < 0) el.scrollIntoView({ block: "center" }); };
  vv.addEventListener("resize", k, { once: true }); setTimeout(k, 350);
}
let velkomstFeil = null, startar = false;
function velkomst(rot) {
  const u = gyldigSteg(utkast());
  const total = stegListe(u).length + 1, nr = u.steg === 1 || u.steg === 6 ? null : stegListe(u).indexOf(u.steg) + 2;
  const wrap = h("div", { class: "velkomst" });
  const tilbake = () => { u.steg = forrigeSteg(u); velkomstFeil = null; lagreUtkast(u); teikn(true); };
  const vidare = s => { u.steg = s; velkomstFeil = null; lagreUtkast(u); teikn(true); kunngjer(nr ? "Steg " + (stegListe(u).indexOf(s) + 2) + " av " + total : ""); };
  if (nr) wrap.append(h("p", { class: "steg small", tekst: "Steg " + nr + " av " + total }), h("div", { class: "bar", "aria-hidden": "true" }, h("i", { style: "width:" + Math.round(100 * nr / total) + "%" })));
  if (u.steg === 1) {
    wrap.append(h("h1", { tekst: "Velkomen til " + APPTITTEL }),
      h("p", { tekst: "Her øver du på matematikk med korte økter." }), h("p", { tekst: "Appen viser deg kva du kan, og kva du kan øve meir på." }), h("p", { tekst: "Det tek under eitt minutt å kome i gang." }),
      h("p", { class: "callout small", tekst: "Alt du skriv inn her blir berre lagra på denne eininga." }),
      h("div", { class: "actions col" },
        h("button", { type: "button", class: "btn full", onclick: () => vidare(2) }, "Kom i gang"),
        h("button", { type: "button", class: "btn ghost full", onclick: () => vidare(6) }, "Eg har ein sikkerheitskopi")));
  } else if (u.steg === 2) {
    const norm = T.normaliserNamn(u.namn), visEndra = u.namn && norm.endra && norm.namn !== u.namn.trim();
    const inp = h("input", { id: "v-namn", class: "inp", type: "text", autocomplete: "given-name", maxlength: "80", "aria-describedby": "v-namn-h" + (visEndra ? " v-namn-e" : "") });
    inp.value = u.namn; inp.addEventListener("input", () => { u.namn = inp.value; u.namnStadfest = false; lagreUtkast(u); }); inp.addEventListener("focus", () => synleggjer(inp));
    wrap.append(h("h1", { tekst: "Kva heiter du?" }),
      h("div", { class: "felt" }, h("label", { for: "v-namn", tekst: "Namn (valfritt)" }), inp,
        h("small", { id: "v-namn-h", class: "mut", tekst: "Namnet blir berre lagra på denne eininga og blir aldri sendt nokon stad. Det blir brukt i helsingar og når du sjølv vel å skrive ut rapporten. Du kan fjerne det når som helst." }),
        visEndra ? h("p", { id: "v-namn-e", class: "fb info small", tekst: norm.namn ? "Namnet blir lagra som «" + norm.namn + "». Trykk Neste for å stadfeste." : "Namnet inneheld berre teikn som ikkje kan brukast. Skriv namnet med bokstavar." }) : null),
      h("div", { class: "actions" },
        h("button", { type: "button", class: "btn ghost", onclick: tilbake }, "Tilbake"),
        h("button", { type: "button", class: "btn ghost", onclick: () => { u.namn = ""; vidare(3); } }, "Hopp over"),
        h("button", { type: "button", class: "btn", onclick: () => {
          const nn = T.normaliserNamn(u.namn);
          if (u.namn.trim() && nn.endra && nn.namn !== u.namn.trim() && !u.namnStadfest) { u.namnStadfest = true; lagreUtkast(u); teikn(false); document.getElementById("v-namn").focus(); kunngjer(nn.namn ? "Namnet blir lagra som " + nn.namn + ". Trykk Neste for å stadfeste." : "Namnet kan ikkje brukast."); return; }
          if (u.namn.trim() && !nn.namn) { return; }
          u.namn = nn.namn; vidare(3); } }, "Neste")));
  } else if (u.steg === 3) {
    const opne = TRINN.gyldige.filter(t => L.trinnOpna(t)); /* v9.2: fire trinn */
    const UNDER = { 7: "Grunnleggjande matematikk", 8: "Algebra og lineære funksjonar", 9: "Likningssett og vekstfaktor", 10: "Ungdomstrinnet" };
    const val = t => h("button", { type: "button", class: "valg" + (u.trinn === t ? " sel" : ""), "aria-pressed": u.trinn === t ? "true" : "false", onclick: () => { u.trinn = t; lagreUtkast(u); teikn(false); document.getElementById("v-trinn-" + t).focus(); }, id: "v-trinn-" + t },
      h("b", { tekst: L.trinnTekst(t) }), h("small", { tekst: UNDER[t] || "" }), h("small", { class: "mut vmaal", tekst: "Kompetansemål etter " + t + ". trinn: " + L.maalFor(t).length })); /* v9.2 (B1): talet kjem frå mållista */
    wrap.append(h("h1", { id: "v-trinn-h", tekst: "Kva trinn går du på?" }),
      h("div", { class: "choice", role: "group", "aria-labelledby": "v-trinn-h" }, opne.map(val)),
      opne.length < TRINN.gyldige.length ? h("p", { class: "small mut", tekst: "Nokre trinn er ikkje klare enno. Dei kjem i ein seinare versjon." }) : null,
      h("div", { class: "actions" },
        h("button", { type: "button", class: "btn ghost", onclick: tilbake }, "Tilbake"),
        h("button", { type: "button", class: "btn", disabled: !u.trinn, "aria-disabled": u.trinn ? null : "true", onclick: () => { if (u.trinn) vidare(nesteSteg(u)); } }, "Neste")));
  } else if (u.steg === 5) {
    const nn = T.normaliserNamn(u.namn).namn;
    const rad = (k, v, steg) => h("div", { class: "res" }, h("span", null, h("b", { tekst: k }), h("br"), h("span", { tekst: v })), h("button", { type: "button", class: "lnk", "aria-label": "Endre " + k.toLowerCase(), onclick: () => vidare(steg) }, "Endre"));
    wrap.append(h("h1", { tekst: "Klar til å starte" }),
      h("div", { class: "card" },
        rad("Namn", nn || "Ikkje oppgitt", 2), rad("Klassetrinn", L.trinnTekst(u.trinn), 3)),
      h("div", { class: "actions" },
        h("button", { type: "button", class: "btn ghost", onclick: tilbake }, "Tilbake"),
        h("button", { type: "button", class: "btn", id: "v-start", onclick: e => {
          if (startar) return; startar = true; e.currentTarget.disabled = true; // dobbelttrykk lagrar ikkje to gonger
          const r = T.fullforVelkomst(A.lager, { namn: nn, trinn: u.trinn }, iDag());
          startar = false;
          if (r.alt) { toast("Profilen vart oppretta i ei anna fane."); gaaTil("heim", null, true); return; }
          if (!r.ok) { velkomstFeil = r.feil; e.currentTarget.disabled = false; toast(r.feil[0].tekst); return; }
          gaaTil("heim", null, true); } }, "Start")));
  } else if (u.steg === 6) {
    wrap.append(h("h1", { tekst: "Hent sikkerheitskopi" }), kopiImport(() => { T.skrivJson(A.lager, T.NOKKEL_UTKAST, null); try { A.lager.removeItem(T.NOKKEL_UTKAST); } catch (e) { /* ikkje kritisk */ } A.S = T.lastV7(A.lager); gaaTil("heim", null, true); }),
      h("div", { class: "actions" }, h("button", { type: "button", class: "btn ghost", onclick: tilbake }, "Tilbake")));
  }
  rot.append(wrap);
}

// ===== MODUL: js/ui/kopi.js =====
function lastNed(namn, tekst) {
  const blob = new Blob([tekst], { type: "application/json" }), url = URL.createObjectURL(blob);
  const a = h("a", { href: url, download: namn }); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function kopiEksport() {
  let medNamn = false;
  const p = profil();
  const avk = h("input", { type: "checkbox", id: "k-namn", onchange: e => { medNamn = e.target.checked; } });
  const lag = () => T.lagKopi(A.S, p, { dato: iDag(), medNamn }); /* v9.0 (A2): kopiformat 14 med alle fire trinn */
  const reserve = h("div", { hidden: true }, h("label", { for: "k-tekst", tekst: "Kopier teksten og lagre han i eit notat eller send han til deg sjølv:" }), h("textarea", { id: "k-tekst", class: "inp", rows: "4", readonly: true }));
  return h("div", null,
    p && p.namn ? h("div", { class: "row" }, avk, h("label", { for: "k-namn", tekst: "Ta med namn i sikkerheitskopien" })) : null,
    h("div", { class: "actions" },
      h("button", { type: "button", class: "btn sm", onclick: () => { try { lastNed(T.kopiFilnamn(iDag()), lag()); toast("Sikkerheitskopien er lasta ned."); } catch (e) { reserve.hidden = false; reserve.querySelector("textarea").value = lag(); } } }, "Last ned kopi"),
      h("button", { type: "button", class: "btn sm sec", onclick: async () => {
        const tekst = lag(), namn = T.kopiFilnamn(iDag());
        try {
          // Delast som .txt: fleire Android-mottakarar avviser application/json.
          const fil = new File([tekst], namn.replace(/\.json$/, ".txt"), { type: "text/plain" });
          if (navigator.canShare && navigator.canShare({ files: [fil] })) { await navigator.share({ files: [fil] }); return; }
        } catch (e) { if (e && e.name === "AbortError") return; }
        reserve.hidden = false; const ta = reserve.querySelector("textarea"); ta.value = tekst; ta.focus(); ta.select();
        try { await navigator.clipboard.writeText(tekst); toast("Kopien er kopiert til utklippstavla."); } catch (e) { /* teksten står i feltet */ }
      } }, "Del kopi")),
    reserve);
}
/** Import: ingen accept-filter (Android gråar ut filer), .json og .txt, innliming, same fil fleire gonger. */
function kopiImport(ferdig) {
  const status = h("div", { "aria-live": "polite" });
  const fil = h("input", { type: "file", id: "k-fil", class: "sr-only" });
  const vis = tekst => {
    const r = T.lesKopi(tekst); status.replaceChildren();
    if (!r.ok) { status.append(h("p", { class: "fb bad", role: "alert", tekst: r.feil })); return; }
    const i = r.info, notid = profil();
    status.append(h("div", { class: "card" }, h("h3", { tekst: "Innhald i kopien" }),
      h("ul", { class: "tips" },
        h("li", { tekst: "Laga: " + (i.dato ? T.visDato(i.dato) : "ukjend dato") }),
        h("li", { tekst: i.svarPerTrinn && TRINN.gyldige.filter(k => i.svarPerTrinn[k]).length > 1 ? TRINN.gyldige.slice().reverse().filter(k => i.svarPerTrinn[k]).map(k => k + ". trinn: " + i.svarPerTrinn[k] + " svar").join(" · ") : i.svar + " svar, " + i.dagar + " øvingsdagar" }), /* v9.0 (B2): svar per trinn når kopien har begge */
        h("li", { tekst: "Trinn: " + (i.trinn ? L.trinnTekst(i.trinn) : "ikkje oppgitt (blir 10. trinn)") }),
                h("li", { tekst: i.harNamn ? "Kopien inneheld eit namn" : "Kopien inneheld ikkje namn" })),
      h("p", { class: "small", tekst: "Dette erstattar framgangen som ligg på eininga no." }),
      h("div", { class: "actions" }, h("button", { type: "button", class: "btn", onclick: async () => {
        if (!(await stadfest("Hente kopien?", "Framgangen på eininga blir erstatta av kopien.", "Hent kopien", "Avbryt"))) return;
        let erstatt = true;
        if (i.harNamn && notid && notid.namn) erstatt = await stadfest("Byte namn?", "Kopien har eit anna namn enn det som er lagra her. Vil du bruke namnet frå kopien?", "Bruk namnet i kopien", "Behald namnet her");
        const res = T.brukKopi(A.lager, r, iDag(), erstatt);
        if (!res.ok) { status.replaceChildren(h("p", { class: "fb bad", role: "alert", tekst: res.feil })); return; }
        A.S = T.lastV7(A.lager); brukUtsjaanad(); toast("Kopien er henta inn."); ferdig && ferdig();
      } }, "Hent kopien"))));
  };
  fil.addEventListener("change", () => {
    const f = fil.files && fil.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { vis(String(r.result || "")); fil.value = ""; };
    r.onerror = () => { status.replaceChildren(h("p", { class: "fb bad", role: "alert", tekst: "Klarte ikkje å lese fila. Prøv igjen, eller lim inn innhaldet under." })); fil.value = ""; };
    r.readAsText(f);
  });
  const lim = h("textarea", { id: "k-lim", class: "inp", rows: "3" });
  return h("div", null,
    h("label", { for: "k-fil", class: "btn sm sec", role: "button", tabindex: "0", onkeydown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fil.click(); } } }, "Vel fil"), fil,
    h("div", { class: "felt" }, h("label", { for: "k-lim", tekst: "Eller lim inn innhaldet i kopien" }), lim),
    h("button", { type: "button", class: "btn sm ghost", onclick: () => vis(lim.value) }, "Les innlimt tekst"),
    status);
}

// ===== MODUL: js/ui/innstillingar.js =====
function innstillingar(rot) {
  const p = profil() || T.standardProfil(iDag()), S = A.S;
  rot.append(topp("Innstillingar", { tilbake: true, utanTannhjul: true }));
  const lagraStatus = h("p", { class: "small", "aria-live": "polite" });
  const lagraP = (ny, melding) => {
    const r = T.lagreProfil(A.lager, Object.assign({}, profil() || p, ny), iDag());
    if (r.ok) { lagraStatus.textContent = melding || "Lagra"; return true; }
    lagraStatus.textContent = ""; toast(r.feil[0].tekst); return r.feil;
  };
  // Profil
  const namnInp = h("input", { id: "p-namn", class: "inp", type: "text", maxlength: "80", autocomplete: "given-name", "aria-describedby": "p-namn-h" }); namnInp.value = p.namn || "";
  namnInp.addEventListener("change", () => { const nn = T.normaliserNamn(namnInp.value); if (namnInp.value.trim() && !nn.namn) { toast("Namnet kan ikkje brukast. Skriv med bokstavar."); return; } if (lagraP({ namn: nn.namn }, nn.endra && nn.namn ? "Lagra som «" + nn.namn + "»" : "Lagra") === true) namnInp.value = nn.namn; });
  // v9.0 (A4): trinnval med radioknappar. Byte skjer straks, utan stadfesting, og blir kunngjort. Ingenting blir sletta.
  const opne = TRINN.gyldige.filter(t => L.trinnOpna(t)), tr = trinn(); /* v9.2: fire trinn */
  const trinnRadio = t => h("label", { class: "valg sm radio" + (tr === t ? " sel" : ""), for: "p-trinn-" + t },
    h("input", { type: "radio", name: "p-trinn", id: "p-trinn-" + t, value: String(t), checked: tr === t ? true : null, onchange: e => { if (e.target.checked) byttTrinnUI(t); } }), h("span", { class: "rdot", "aria-hidden": "true" }), h("span", { tekst: L.trinnTekst(t) }));
  const profilKort = h("section", { class: "card", "aria-labelledby": "s-profil" }, h("h2", { id: "s-profil", tekst: "Profil" }),
    h("div", { class: "felt" }, h("label", { for: "p-namn", tekst: "Namn (valfritt)" }), namnInp, h("small", { id: "p-namn-h", class: "mut", tekst: "Blir berre lagra på denne eininga." })),
    h("fieldset", { class: "trinnval", "aria-describedby": "p-trinn-f" }, h("legend", { id: "p-trinn-h", tekst: "Klassetrinn" }),
      h("div", { class: "choice" }, opne.map(trinnRadio)),
      h("small", { id: "p-trinn-f", class: "mut", tekst: "Du kan byte når du vil. Alt du har gjort på alle trinn blir teke vare på." }),
      h("small", { id: "p-trinn-info", class: "mut", tekst: "Kompetansemål etter " + tr + ". trinn: " + L.maalFor(tr).length + ". Oppgåvetypar på trinnet: " + L.oppgavetyparFor(tr).length + ". Vanskegrad: " + T.vanskeFor(A.S, tr) + "." })));
  profilKort.append(h("div", { class: "actions" },
    h("button", { type: "button", class: "btn sm ghost danger", onclick: async () => { if (!(await stadfest("Fjerne namnet?", "Namnet blir sletta frå eininga.", "Fjern namn"))) return; T.fjernNamn(A.lager); teikn(false); toast("Namnet er fjerna."); } }, "Fjern namn")), lagraStatus);
  rot.append(profilKort);
  // v9.0 (2c, AK15): vanskegrad per trinn. Radioknappar med synleg etikett og forklaring. Tek effekt straks, slettar og endrar ingen data.
  const vv = T.vanskeFor(A.S, tr), VF = { A: "Korte oppgåver med små tal.", B: "Litt større tal og gjerne eitt steg til.", C: "Fleire steg og meir krevjande tal." };
  const vRadio = v => h("label", { class: "valg sm radio" + (vv === v ? " sel" : ""), for: "p-vanske-" + v },
    h("input", { type: "radio", name: "p-vanske", id: "p-vanske-" + v, value: v, checked: vv === v ? true : null, "aria-describedby": "p-vanske-f-" + v, onchange: e => { if (e.target.checked) byttVanskeUI(v); } }),
    h("span", { class: "rdot", "aria-hidden": "true" }), h("span", { class: "vtekst" }, h("span", { tekst: "Vanskegrad " + v + " – " + M.VANSKE_NAMN[v] }), h("small", { id: "p-vanske-f-" + v, tekst: VF[v] })));
  const vfb = M.vanskeFallbackKapittel(tr, vv);
  rot.append(h("section", { class: "card", "aria-labelledby": "s-vanske" }, h("h2", { id: "s-vanske", tekst: "Vanskegrad" }),
    h("fieldset", { class: "vanskeval", "aria-describedby": "p-vanske-h" }, h("legend", { tekst: "Vanskegrad på " + L.trinnTekst(tr) }),
      h("div", { class: "choice col" }, M.VANSKAR.map(vRadio)),
      h("small", { id: "p-vanske-h", class: "mut", tekst: "Alle oppgåver kan reknast i hovudet. Du kan byte når du vil. Ingenting blir sletta." })),
    vfb.length ? h("p", { class: "small mut", id: "p-vanske-fb", tekst: vanskeFallbackTekst(vfb, vv) } ) : null));
  // Utsjånad
  const seg = (namn, val, akt, set) => h("div", { class: "seg", role: "group", "aria-label": namn }, val.map(([v, t]) => h("button", { type: "button", class: akt === v ? "on" : null, "aria-pressed": akt === v ? "true" : "false", onclick: () => { set(v); lagre(); brukUtsjaanad(); teikn(false); } }, t)));
  rot.append(h("section", { class: "card", "aria-labelledby": "s-ut" }, h("h2", { id: "s-ut", tekst: "Utsjånad" }),
    h("h3", { tekst: "Tema" }), seg("Tema", [["auto", "Auto"], ["light", "Lys"], ["dark", "Mørk"]], S.theme, v => { A.S.theme = v; }),
    h("h3", { tekst: "Tekststorleik" }), seg("Tekststorleik", [[1, "100\u00a0%"], [1.15, "115\u00a0%"], [1.3, "130\u00a0%"]], S.fs, v => { A.S.fs = v; })));
  // Visning
  const sv = (k, v) => { A.S.vis = Object.assign({}, A.S.vis, { [k]: v }); lagre(); kunngjer("Lagra"); };
  rot.append(h("section", { class: "card", "aria-labelledby": "s-vis" }, h("h2", { id: "s-vis", tekst: "Visning" }),
    bryter("vis-rekkje", "Vis dagar på rad", S.vis.rekkje, v => sv("rekkje", v)),
    bryter("vis-framgang", "Vis meldingar om framgang", S.vis.framgang, v => sv("framgang", v)),
    bryter("vis-namn", "Bruk namnet mitt i appen", S.vis.namn && !!p.namn, v => sv("namn", v), p.namn ? null : "Blir brukt når du har lagt inn namn.")));
  // Sikkerheitskopi
  rot.append(h("section", { class: "card", "aria-labelledby": "s-kopi" }, h("h2", { id: "s-kopi", tekst: "Sikkerheitskopi" }),
    h("p", { class: "small", tekst: "Kopien inneheld framgangen på alle trinn, valt trinn og visningsval. Namn er berre med om du vel det." }),
    kopiEksport(), h("h3", { tekst: "Hent kopi" }), kopiImport(() => teikn(false))));
  // Nullstilling
  rot.append(h("section", { class: "card", "aria-labelledby": "s-null" }, h("h2", { id: "s-null", tekst: "Nullstilling" }),
    h("p", { class: "small", tekst: "Slettar all framgang på alle trinn, profil og alle val på denne eininga." }),
    h("button", { type: "button", class: "btn sm ghost danger", onclick: async () => {
      if (!(await stadfest("Nullstille alt?", "All framgang, namn og val blir sletta frå eininga. Dette kan ikkje angrast.", "Nullstill alt"))) return;
      T.nullstillAlt(A.lager); A.S = T.lastV7(A.lager); brukUtsjaanad(); history.replaceState({ s: "velkomst-rot" }, ""); gaaTil("velkomst");
    } }, "Nullstill alt")));
  // Om versjonen
  rot.append(h("section", { class: "card", "aria-labelledby": "s-om" }, h("h2", { id: "s-om", tekst: "Om versjonen" }),
    h("p", { tekst: "Versjon " + JURIDISK.versjon + "." }),
    h("button", { type: "button", class: "lnk", onclick: () => gaaTil("vilkaar") }, X.VILKAAR_TITTEL)));
}

// ===== MODUL: js/ui/trinnbyte.js (v9.0 A3/A4) =====
// Trinnbyte parkerer pågåande arbeid per trinn: heile økta i minnet (A.parkert) og ei serialiserbar skildring av kortet
// i S.trinn[k].parkert (overlever omlasting). Eit parkert kort har trinnet sitt i kort.k og blir aldri logga to gonger (kort.logga, delLogga).
/** Fangar utkast i svarfelta på det aktive kortet (fritekst og delspørsmål) før parkering. */
function fangUtkast(O) {
  const k = O && O.kort[O.i]; if (!k || k.komprimert) return;
  const nr = O.i + 1, ft = [];
  for (let i = 0; i < 8; i++) { const e = document.getElementById("ft-" + nr + "-" + i); if (!e) break; ft.push(e.value); }
  if (ft.length && k.status === "ny") k.svartekst = ft;
  (k.oppgave.delsporsmal || []).forEach(d => { const e = document.getElementById("del-" + nr + "-" + d.del), st = k.delsvar[d.del]; if (e && st && st.r == null) st.tekst = e.value; });
}
/** Serialiserbar skildring av økta og det aktive kortet (T.kortSkildring). */
function parkerSkildring(O, tr) {
  const kv = A.kapittelValt[tr] || null; if (!O && !kv) return null;
  const k = O && O.kort[O.i];
  return { modus: O ? O.modus : null, tittel: O && O.tittel || null, kapittel: O && O.kapittel || null, typar: O && O.typar || null, feilPost: O && O.feilPost || null, kort: k ? T.kortSkildring(k) : null, kapittelValt: kv, t: T.no().getTime() };
}
/** Tek opp att ei parkert økt frå lageret (etter omlasting). Kortet blir berre teke opp att på same trinn. */
function oktFraParkert(P, tr) {
  if (!P || !P.modus) return null;
  const O = nyOkt(P.modus, { tittel: P.tittel || undefined, kapittel: P.kapittel || undefined, typar: P.typar || undefined, feilPost: P.feilPost || undefined });
  const s = P.kort; if (!s || s.k !== tr) return O;
  const k = T.kortFraSkildring(s, M.lag(s.g, s.fro, tr, s.v)); if (!k) return O; /* v9.0 (2c): same vanskegrad som då kortet vart parkert */
  O.kort.push(k); O.i = 0; return O;
}
/** Parkerer ei økt som høyrer til eit anna trinn enn det aktive (til dømes etter trinnbyte i ei anna fane), og tek opp att økta for aktivt trinn. */
function sikreOktTrinn() {
  const tr = trinn();
  if (A.okt && A.okt.trinn !== tr) { A.parkert[A.okt.trinn] = A.okt; A.okt = null; }
  if (!A.okt && A.parkert[tr]) { A.okt = A.parkert[tr]; delete A.parkert[tr]; }
}
/** A3/A4: byte trinn straks, utan stadfesting. Parkerer, lagrar, set nytt trinn, teiknar skjermen på nytt og kunngjer bytet. Slettar aldri noko. */
function byttTrinnUI(nytt) {
  const fra = trinn(); if (nytt === fra) return false;
  const O = A.okt && A.okt.trinn === fra ? A.okt : null;
  if (O) { fangUtkast(O); lukkPanel(); }
  const r = T.byttTrinn(A.lager, A.S, nytt, parkerSkildring(O, fra), iDag());
  if (!r.endra) { toast("Klarte ikkje å byte trinn. Prøv igjen."); teikn(false); return false; }
  A.S = r.S; if (O) A.parkert[fra] = O;
  A.okt = A.parkert[nytt] || oktFraParkert(r.parkert, nytt) || null; delete A.parkert[nytt];
  if (r.parkert && r.parkert.kapittelValt && !A.kapittelValt[nytt]) A.kapittelValt[nytt] = r.parkert.kapittelValt;
  teikn(false);
  const rb = document.getElementById("p-trinn-" + nytt); if (rb) rb.focus({ preventScroll: true });
  kunngjer("Du øver no på " + L.trinnTekst(nytt));
  return true;
}

/** v9.0 (2c, AK15): byte vanskegrad for aktivt trinn straks, utan stadfesting. Pågåande og parkerte kort blir ikkje bytte ut.
 *  Kort som er laga på førehand og ikkje er viste enno, blir laga på nytt med den nye vanskegrada. Ingen data blir sletta eller endra. */
function byttVanskeUI(v) {
  const tr = trinn(), r = T.settVanske(A.lager, A.S, tr, v);
  if (!r.ok) { toast("Klarte ikkje å lagre vanskegrada. Prøv igjen."); teikn(false); return false; }
  A.S = r.S;
  const O = A.okt; if (O && O.trinn === tr && O.modus !== "igjen") O.kort = O.kort.filter((k, i) => i <= O.i || k.vist || k.logga);
  teikn(false);
  const rb = document.getElementById("p-vanske-" + v); if (rb) rb.focus({ preventScroll: true });
  kunngjer("Vanskegrad " + v + ", " + M.VANSKE_NAMN[v] + ", på " + L.trinnTekst(tr));
  return true;
}
/** Kort, nøytral tekst når eit kapittel har for få typar på vald vanskegrad (AK16). */
function vanskeFallbackTekst(fb, v) { return "Nokre kapittel har få oppgåvetypar på vanskegrad " + v + ". Der får du næraste vanskegrad: " + fb.map(x => x.n + " (" + (x.v || "blanda") + ")").join(", ") + "."; }

const SKJERMAR = {
  velkomst, heim, innstillingar, omappen: omappenFull, vilkaar,
  sveip: sveipSkjerm, okt: oktSkjerm, ovmeir, kapittel: kapittelSkjerm, minefeil: minefeilSkjerm,
  kunnskap: kunnskapSkjerm, regelbok: regelbokSkjerm, rapport: rapportSkjerm
};

// ===== MODUL: js/ui/trygghtml.js =====
// Oppgåvetekst er laga av appen (aldri elevdata), men blir likevel reinsa: berre tillatne element og attributt, ingen skript eller hendingar.
const TILLATNE = new Set(["i", "b", "u", "em", "strong", "sup", "sub", "span", "br", "small", "div", "p", "table", "tbody", "thead", "tr", "th", "td", "svg", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan", "g"]);
const ATTR_OK = /^(class|viewbox|width|height|role|aria-label|d|x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|fill|stroke|stroke-width|stroke-dasharray|stroke-linejoin|stroke-linecap|font-size|font-weight|font-family|text-anchor|opacity|points|transform|style)$/i;
export function trygHtml(html) {
  const doc = new DOMParser().parseFromString("<body>" + String(html == null ? "" : html) + "</body>", "text/html"), frag = document.createDocumentFragment();
  const kopi = n => {
    if (n.nodeType === 3) return document.createTextNode(n.nodeValue);
    if (n.nodeType !== 1) return null;
    const namn = n.localName.toLowerCase();
    if (!TILLATNE.has(namn)) { const f = document.createDocumentFragment(); n.childNodes.forEach(c => { const k = kopi(c); if (k) f.appendChild(k); }); return f; }
    const e = n.namespaceURI === "http://www.w3.org/2000/svg" ? document.createElementNS(n.namespaceURI, n.localName) : document.createElement(namn);
    for (const a of Array.from(n.attributes)) if (ATTR_OK.test(a.name) && !/url\(|javascript:|expression\(/i.test(a.value)) e.setAttribute(a.name, a.value);
    n.childNodes.forEach(c => { const k = kopi(c); if (k) e.appendChild(k); });
    return e;
  };
  doc.body.childNodes.forEach(c => { const k = kopi(c); if (k) frag.appendChild(k); });
  return frag;
}
function oppgaveInnhald(o, idTq) {
  const f = document.createDocumentFragment();
  f.append(h("div", { class: "tq", id: idTq, tabindex: "-1" }, trygHtml(o.sporsmal)));
  if (o.uttrykk) f.append(h("div", { class: "mathbox" }, trygHtml(o.uttrykk)));
  if (o.kode) f.append(h("pre", { class: "code", tekst: o.kode }));
  if (o.tabell) f.append(h("div", { class: "tabwrap" }, trygHtml(o.tabell)));
  if (o.figur) f.append(h("div", { class: "figwrap" }, trygHtml(o.figur)));
  return f;
}
const STATUS_KLASSE = { "Ikkje prøvd": "s0", "Lite grunnlag": "s1", "Under utvikling": "s2", "På god veg": "s3", "Godt dokumentert": "s4", "Ikkje vurderbart i appen": "s0", "Ingen oppgåver i appen": "s0" };
function merke(status) { return h("span", { class: "merke " + (STATUS_KLASSE[status] || "s0"), tekst: status }); }

// ===== MODUL: js/ui/tastatur.js =====
const TASTAR = [["x", "x"], ["²", "²"], ["^", "^"], ["(", "("], [")", ")"], ["/", "/"], ["·", "·"], ["−", "−"], ["π", "π"], [",", ","]];
function matteTastatur(inp) {
  return h("div", { class: "keys", role: "group", "aria-label": "Matematikkteikn" }, TASTAR.map(([t, v]) => h("button", { type: "button", "aria-label": "Set inn " + (v === "−" ? "minus" : v === "·" ? "gongeteikn" : v), tabindex: "-1",
    onpointerdown: e => e.preventDefault(),
    onclick: () => { const s = inp.selectionStart ?? inp.value.length, e2 = inp.selectionEnd ?? inp.value.length; inp.value = inp.value.slice(0, s) + v + inp.value.slice(e2); inp.focus(); inp.setSelectionRange(s + v.length, s + v.length); } }, t)));
}

// ===== MODUL: js/ui/sveip.js =====
// Felles øktlogikk for Sveip, kapittel, oppgåvetype, målretta øving og «prøv same oppgåve att».
// Tidlegare kort ligg som data (status, svar, logging) og blir viste att ved sveip tilbake. I Sveip (éin skjerm) ligg
// i tillegg førre og neste kort rendra (inerte) over og under det aktive kortet; maks tre kort i DOM.
// Gestar finst berre i Sveip (js/ui/sveipemotor.js). Andre økter har vanleg side som rullar, og blir navigerte med knappar og tastatur.
const LAS_MS = 120;
function nyOkt(modus, opts) {
  const p = profil(), tr = trinn(), H = M.nyHistorikk(T.lesSett(A.lager, tr)); /* v9.0 (A1): repetisjonsminne per trinn */
  return Object.assign({ modus, trinn: tr, kort: [], i: -1, H, rng: lagRng(nyttFro()), kortSidanTips: 0, sisteTips: T.trinnTilstand(A.S, tr).sisteTips.slice(-40), kortSidanMelding: 99, oktMeldingar: 0, oktNamn: 0,
    utan: new Set(), las: 0, panel: null, sisteLRU: -1e9, profilNamn: !!(p && p.namn), fmtSiste: [], forsteOkt: !logg(tr).some(e => !e.prove) }, opts || {});
}
function lagreHistorikk(O) { const r = T.skrivSett(A.lager, O.trinn, M.tilLagring(O.H)); if (!r.ok) toast("Lagringsplassen er full. Øvinga held fram."); }
/** Lagar neste kort etter modusen. Ein generatorfeil stoppar aldri økta: typen blir hoppa over og ein annan valt. */
function lagNesteKort(O) {
  const k = lagNesteKort1(O); if (k || O.modus === "igjen") return k;
  // Ingen kunstig slutt: er mange typar oppbrukte, blir lista over utelatne typar nullstilt og eldste oppgåver (≥ 500 kort sidan) tillatne.
  O.utan.clear(); O.sisteLRU = -1e9; O.tomForsok = (O.tomForsok || 0) + 1; return lagNesteKort1(O);
}
function lagNesteKort1(O) {
  const logg = T.loggFor(A.S, O.trinn); /* v9.0 (A1): utvalet bruker berre loggen for trinnet til økta */
  for (let forsok = 0; forsok < 40; forsok++) {
    let typeId, fmt = "mc";
    if (O.modus === "igjen") { if (O.kort.length) return null; const o = M.lag(O.feilPost.g, O.feilPost.fro, O.trinn, O.feilPost.v); if (!o) return null; /* v9.0 (2c): vanskegrada oppgåva opphavleg hadde */ o.typeId = O.feilPost.g; const kanMc = !T.KREV_FRITEKST.has(o.typeId); const fv = kanMc ? M.fleirval(o, O.rng) : null; return T.nyttKort(o, fv ? "mc" : "ft", fv, O.trinn); }
    const siste = O.kort.slice(-6).map(k => k.oppgave.typeId);
    const kladdOk = KLADD_MODUS.indexOf(O.modus) >= 0; /* v9.1 (4c2, A7): berre Øv meir-økter med utvalde typar kan gi kladdtypar; Sveip og kapittelvising aldri */
    const vv = T.vanskeFor(A.S, O.trinn), eksplisitt = O.modus === "oppgavetype" || O.modus === "maalretta" || O.modus === "kladd"; /* v9.0 (2c, AK16): vald vanskegrad gjeld straks for nye kort */
    const ctx = { trinn: O.trinn, rng: O.rng, okt: siste, oktNiva: O.kort.slice(-6).map(k => M.TYPE[k.oppgave.typeId].niva), oktKapittel: O.kort.slice(-2).map(k => M.TYPE[k.oppgave.typeId].kapittel), utan: O.utan, iDag: iDag(), vanske: eksplisitt ? null : vv, kladd: kladdOk };
    if (O.modus === "mattesveip") { const v = T.velType(logg, ctx); if (!v) return null; typeId = v.id; }
    else {
      const typar = O.typar && O.typar.length ? O.typar.filter(id => !O.utan.has(id) && (T.vanskeIOkt(O.trinn, id, vv, eksplisitt) != null || (kladdOk && T.erKladdtype(O.trinn, id)))) : null; if (typar && !typar.length) return null;
      const v = T.velType(logg, Object.assign(ctx, { fleirval: false, kapittel: O.kapittel, typar, okt: typar && typar.length <= 3 ? [] : siste })); if (!v) return null; typeId = v.id;
    }
    const lru = O.kort.length - O.sisteLRU >= 500;
    if (!kladdOk && T.erKladdtype(O.trinn, typeId)) { O.utan.add(typeId); continue; } /* v9.1 (4c2, AK20): kladdtypar blir aldri valde i Sveip, «Øv heile kapittelet», «Uprøvde typar» eller «Anbefalte typar» i eit kapittel */
    const r = M.nyOppgave(O.H, typeId, O.trinn, { rng: O.rng, begrensa: lru, vanske: T.erKladdtype(O.trinn, typeId) ? null : T.vanskeIOkt(O.trinn, typeId, vv, eksplisitt) }); /* kladdtypar: utan vanskeparameter, same output som v8.0 (A7.5) */
    if (!r) { O.utan.add(typeId); continue; }
    const o = r.oppgave, t = M.TYPE[typeId];
    if (O.modus === "mattesveip") fmt = "mc";
    else { const st = T.hentStatus("type", typeId, logg).status; fmt = t.samansett ? "ft" : T.velFormat(st, O.fmtSiste, O.rng, !T.KREV_FRITEKST.has(typeId), !T.berreFleirval(typeId)); }
    let fv = null; if (fmt === "mc") { fv = M.fleirval(o, O.rng); if (!fv) { if (O.modus === "mattesveip") { O.utan.add(typeId); continue; } fmt = "ft"; } }
    if (r.kjelde === "lru") O.sisteLRU = O.kort.length;
    M.registrer(O.H, o); lagreHistorikk(O); O.fmtSiste.push(fmt);
    return T.nyttKort(o, fmt, fv, O.trinn);
  }
  return null;
}
/** v9.1 (4c2, A7): økt-modusar som kan gi kladdtypar. «kladd» = «Øv med kladd»; «oppgavetype» og «maalretta» = utvalde typar, anbefalingar og Mine feil. */
const KLADD_MODUS = ["kladd", "oppgavetype", "maalretta"];
function startOkt(modus, opts, skjerm) { A.okt = nyOkt(modus, opts); gaaTil(skjerm || "okt"); }
function oktSkjerm(rot) {
  sikreOktTrinn(); const O = A.okt; if (!O) { gaaTil("ovmeir", null, true); return; }
  const tittel = O.tittel || (O.modus === "mattesveip" ? SVEIP : "Øving");
  rot.append(topp(tittel, { tilbake: O.modus !== "mattesveip", rekkje: O.modus === "mattesveip" }));
  if (einskjerm()) {
    // v8.0 (D1): topplinje + kortflate + verktøylinje + botnmeny på éin skjerm. Overlegga ligg inne i kortflata og skyv ikkje innhald.
    document.body.classList.add("einskjerm");
    const topp2 = h("div", { class: "toppfelt", id: "toppfelt" },
      h("div", { id: "fbtopp", class: "fbtopp", hidden: true, role: "status", "aria-live": "polite" }),
      h("div", { id: "melding", class: "melding", hidden: true, role: "status", "aria-live": "polite" }),
      h("div", { id: "tipsboks", class: "tipsboks", hidden: true, role: "note" }));
    const ark = h("div", { id: "panel", class: "panel ark", hidden: true, role: "dialog", "aria-modal": "false", "aria-labelledby": "ark-h" });
    vernOverlegg(topp2); vernOverlegg(ark);
    const flate = h("div", { class: "kortflate", id: "kortflate" }, h("div", { id: "kortplass", class: "kortplass" }), topp2, ark);
    rot.append(flate, h("div", { class: "verktoy kortbar", id: "kortbar" },
      h("span", { id: "kortverktoy", class: "kverk" }), h("span", { class: "grow" }),
      h("button", { type: "button", class: "ib knav", id: "s-forre", "aria-label": "Førre oppgåve", onclick: () => forre() }, svgIkon(ikon.opp)),
      h("button", { type: "button", class: "ib knav", id: "s-neste", "aria-label": "Neste oppgåve", onclick: () => neste() }, svgIkon(ikon.ned))));
    settHogd();
    kopleSveipemotor(flate);
    if (O.i < 0) neste(true); else visKort();
    return;
  }
  rot.append(h("div", { id: "melding", class: "melding", hidden: true, role: "status", "aria-live": "polite" }));
  rot.append(h("div", { id: "tipsboks", class: "tipsboks", hidden: true, role: "note" }));
  const flate = h("div", { class: "kortflate", id: "kortflate" });
  rot.append(flate);
  rot.append(h("div", { class: "actions sveipnav" },
    h("button", { type: "button", class: "btn ghost", id: "s-forre", onclick: () => forre() }, "Førre"),
    h("button", { type: "button", class: "btn", id: "s-neste", onclick: () => neste() }, "Neste oppgåve")));
  // v8.0 (D1): hjelpeteksten om sveip er flytta til «Om appen». v8.0 (E): ingen gestar her; sida rullar som vanleg.
  if (O.i < 0) neste(true); else visKort();
}
function neste(forste) {
  const O = A.okt; if (!O) return; fullforSveip(); const no = performance.now(); if (!forste && no - O.las < LAS_MS) return; if (!forste) O.las = no; // oppstartskortet låser ikkje
  bytKort(1);
}
function forre() { const O = A.okt; if (!O || O.i <= 0) return; fullforSveip(); const no = performance.now(); if (no - O.las < LAS_MS) return; O.las = no; bytKort(-1); }
/** Byter eitt kort fram (1) eller tilbake (-1) utan tidslås (sveipemotoren og hjulet har eigne låsar). Returnerer true når kortet vart bytt.
 *  Teljarane for tips og milepælar aukar første gong eit kort blir vist (k.vist), også når kortet er laga på førehand som neste kort. */
function bytKort(dir) {
  const O = A.okt; if (!O) return false;
  if (dir < 0) { if (O.i <= 0) return false; lukkPanel(); skjulMelding(); skjulTips(); O.i--; visKort(); return true; }
  lukkPanel(); skjulMelding(); skjulTips();
  if (O.i < O.kort.length - 1) O.i++;
  else {
    const k = lagNesteKort(O);
    if (!k) { if (O.modus === "igjen" && O.kort.length) { toast("Det var den oppgåva."); return false; } visTom(); return false; }
    leggTilKort(O, k); O.i = O.kort.length - 1;
  }
  const k = O.kort[O.i], ny = !k.vist; if (ny) { k.vist = true; O.kortSidanTips++; O.kortSidanMelding++; }
  visKort();
  if (ny) visTipsOmAktuelt(k);
  return true;
}
function leggTilKort(O, k) {
  O.kort.push(k);
  // Berre nærliggjande kort blir haldne i minnet med full oppgåvetekst; eldre kort blir komprimerte.
  if (O.kort.length > 30) { const g = O.kort[O.kort.length - 31]; if (g && g.oppgave && !g.komprimert) { g.oppgave = { typeId: g.oppgave.typeId, id: g.oppgave.id, sporsmal: "Denne oppgåva er lukka.", uttrykk: "", svar: g.oppgave.svar, metode: g.oppgave.metode, retting: g.oppgave.retting, fasit: g.oppgave.fasit }; g.komprimert = true; } }
}
/** Sveip: neste kort blir laga på førehand slik at det kan liggje rendra under det aktive kortet. Finst det ikkje fleire, blir O.slutt sett. */
function forhandsLag(O) {
  if (O.test || O.i < O.kort.length - 1 || O.slutt) return;
  const k = lagNesteKort(O); if (k) leggTilKort(O, k); else O.slutt = true;
}
function visTom() { const f = document.getElementById("kortplass") || document.getElementById("kortflate"); if (f) f.replaceChildren(h("div", { class: "card" }, h("h2", { tekst: "Ingen fleire nye oppgåver her no" }), h("p", { tekst: "Du har vore gjennom dei oppgåvene som finst for dette utvalet. Prøv eit anna kapittel eller Sveip." }))); }
function visTipsOmAktuelt(k) {
  const O = A.okt; if (O.modus === "igjen") return;
  const t = T.velTips(X.TIPSBANK, { trinn: O.trinn, kortSidanTips: O.kortSidanTips, siste: O.sisteTips, typeId: k.oppgave.typeId, kapittel: M.TYPE[k.oppgave.typeId].kapittel, logg: T.loggFor(A.S, O.trinn), rng: O.rng });
  const b = document.getElementById("tipsboks"); if (!t || !b) return;
  O.kortSidanTips = 0; O.sisteTips.push(t.id); T.trinnTilstand(A.S, O.trinn).sisteTips = O.sisteTips.slice(-40); lagre();
  b.replaceChildren(h("p", { class: "grow" }, h("b", { tekst: "Tips" }), " " + t.tekst), h("button", { type: "button", class: "ib lukk", "aria-label": "Lukk tipset", onclick: skjulTips }, "×")); b.hidden = false;
}
function visKort() {
  const O = A.okt, k = O.kort[O.i], f = document.getElementById("kortflate"); if (!f || !k) return;
  const o = k.oppgave, nr = O.i + 1;
  if (einskjerm() && document.getElementById("kortplass")) { visKortEin(k, nr); return; }
  const art = h("article", { class: "card oppgkort", "aria-label": "Oppgåve " + nr });
  art.append(h("p", { class: "small mut", tekst: "Oppgåve " + nr + " · " + L.namnAv(o.typeId || o.id) }));
  if (T.kortKrevKladd(k)) art.append(h("p", { class: "small callout kladdinfo", role: "note", "data-kladd": "1", tekst: T.KLADD_INFO })); /* v9.1 (4c2, B3): synleg før svar, blokkerer ikkje, ingen stadfesting */
  art.append(oppgaveInnhald(o, "tq-" + nr));
  const fb = h("div", { class: "fbwrap", "aria-live": "polite" });
  if (k.fb) fb.append(h("p", { class: "fb " + k.fb.cls, tekst: k.fb.tekst }));
  if (o.delsporsmal) art.append(delSvar(k, fb)); else if (k.fmt === "mc" && k.fv) art.append(mcSvar(k, fb)); else art.append(ftSvar(k, fb));
  art.append(fb);
  if (k.status === "svart" || k.status === "fasit") visLoysing(k, fb, k.status === "fasit");
  art.append(verktoy(k));
  art.append(h("div", { id: "panel", class: "panel", hidden: true }));
  f.replaceChildren(art);
  const s = document.getElementById("s-forre"); if (s) s.disabled = O.i <= 0;
  const tq = document.getElementById("tq-" + nr); if (tq) tq.focus({ preventScroll: true });
  kunngjer("Oppgåve " + nr);
  window.scrollTo(0, 0);
}
function mcSvar(k, fb) {
  const wrap = h("div", { class: "opts mc", role: "group", "aria-label": "Svaralternativ" });
  k.fv.alternativ.forEach((a, i) => {
    const valt = k.valt.indexOf(i) >= 0, ferdig = k.status === "svart" || k.status === "fasit";
    const cls = "alt" + (valt ? (i === k.fv.k ? " rett" : " feil") : "") + (ferdig && i === k.fv.k ? " rett" : "");
    wrap.append(h("button", { type: "button", class: cls, disabled: ferdig || valt ? true : null, "aria-pressed": valt ? "true" : "false", onclick: () => {
      if (k.status !== "ny") return; k.valt.push(i);
      const ok = i === k.fv.k, r = T.svarKort(k, ok, 2), fk = ok ? null : T.feilKategori(k.fv.forklaring[i]);
      k.fb = { cls: ok ? "ok" : r.ferdig ? "bad" : "info", tekst: T.tilbakemelding({ rett: ok, forsok: k.forsok, hint: k.hint, kategori: fk, forklaring: ok ? null : k.fv.forklaring[i] || null, kanProve: !r.ferdig, trinn: k.k }) };
      if (r.logg) ferdigKort(k, r.r, "mc", k.fv.alternativ.length, fk);
      if (einskjerm()) { if (k.status === "ny") k.fbTopp = true; else { k.fbTopp = false; A.okt.panel = "fb"; A.okt.arkFra = null; } }
      visKort();
    } }, trygHtml(a)));
  });
  return wrap;
}
function lesSvar(inps, o) { return o.retting.t === "list" ? inps.map(x => x.value) : inps[0].value; }
function ftSvar(k, fb) {
  const o = k.oppgave, ferdig = k.status === "svart" || k.status === "fasit", nr = A.okt.i + 1;
  const labels = o.retting.t === "list" ? (o.retting.labels || o.retting.v.map((_, i) => "Svar " + (i + 1))) : ["Svaret ditt"];
  const inps = labels.map((l, i) => h("input", { class: "inp", id: "ft-" + nr + "-" + i, type: "text", inputmode: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", disabled: ferdig ? true : null }));
  inps.forEach((x, i) => { x.value = (k.svartekst && k.svartekst[i]) || ""; x.addEventListener("focus", () => synleggjer(x)); x.addEventListener("input", () => { if (k.status === "ny") k.svartekst = inps.map(y => y.value); }); /* v9.0 (A3): utkastet følgjer kortet (parkering) */ x.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); sjekk(); } }); });
  function sjekk() {
    if (k.status !== "ny") return; const sv = lesSvar(inps, o); k.svartekst = inps.map(x => x.value);
    if (erTomt(sv)) { k.fb = { cls: "info", tekst: "Skriv eit svar først, eller trykk Neste for å hoppe over." }; visKort(); return; }
    const res = rett(o.retting, sv);
    if (!res.ok && res.msg && /Verdien stemmer|Skriv|Eg skjønar|Eg klarer|Fyll ut/.test(res.msg)) { k.fb = { cls: "info", tekst: res.msg }; visKort(); return; } // formfeil: ikkje eit forsøk
    const r = T.svarKort(k, res.ok, 2), diag = res.ok ? "" : diagnoser(o.retting, sv, o.typiskeFeil, null, o.prosentsvar), fk = res.ok ? null : T.feilKategori(diag);
    k.fb = { cls: res.ok ? "ok" : r.ferdig ? "bad" : "info", tekst: T.tilbakemelding({ rett: res.ok, forsok: k.forsok, hint: k.hint, kategori: fk, forklaring: diag || null, kanProve: !r.ferdig, trinn: k.k }) };
    if (r.logg) ferdigKort(k, r.r, "ft", null, fk);
    visKort();
  }
  return h("div", { class: "ftsvar" }, labels.map((l, i) => h("div", { class: "felt" }, h("label", { for: inps[i].id, tekst: l }), inps[i])), ferdig ? null : matteTastatur(inps[0]),
    ferdig ? null : h("button", { type: "button", class: "btn full", onclick: sjekk }, "Sjekk svaret"));
}
function delSvar(k, fb) {
  const o = k.oppgave, nr = A.okt.i + 1, wrap = h("div", { class: "delar" });
  o.delsporsmal.forEach(d => {
    const st = k.delsvar[d.del] || (k.delsvar[d.del] = { forsok: 0, r: null }), ferdig = st.r != null;
    const inp = h("input", { class: "inp", id: "del-" + nr + "-" + d.del, type: "text", autocomplete: "off", spellcheck: "false", disabled: ferdig || k.status === "fasit" ? true : null }); inp.value = st.tekst || ""; inp.addEventListener("input", () => { if (st.r == null) st.tekst = inp.value; }); /* v9.0 (A3) */
    const dfb = h("p", { class: "small", "aria-live": "polite", tekst: ferdig ? (st.r >= 1 ? "Rett." : "Fasit: " + d.fasit) : "" });
    const sjekk = () => {
      if (st.r != null) return; const sv = inp.value; st.tekst = sv; if (erTomt(sv)) { dfb.textContent = "Skriv eit svar først."; return; }
      const ok = rett(d.retting, sv).ok; st.forsok++;
      if (ok || st.forsok >= 2) { st.r = ok ? T.rFraForsok(st.forsok, k.hint) : 0; if (!k.delLogga[d.del]) { k.delLogga[d.del] = true; loggSvar(k, st.r, "ft", null, null, d.del); } }
      if (o.delsporsmal.every(x => k.delsvar[x.del] && k.delsvar[x.del].r != null) && k.status === "ny") { const r = o.delsporsmal.every(x => k.delsvar[x.del].r >= 1) ? 2 : 0; k.status = "svart"; k.r = r; if (!k.logga) { k.logga = true; ferdigKort(k, r, "ft", null, null, true); } }
      visKort();
    };
    inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); sjekk(); } });
    wrap.append(h("div", { class: "felt delrad" }, h("label", { for: inp.id }, h("b", { tekst: d.del + ") " }), trygHtml(d.sporsmal)), inp, ferdig ? null : h("button", { type: "button", class: "btn sm sec", onclick: sjekk }, "Sjekk " + d.del + ")"), dfb));
  });
  return wrap;
}
/** Felles logging når eit kort er ferdig. Kvart kort blir logga éin gong (kort.logga). */
function ferdigKort(k, r, fmt, alt, kategori, berreHeilt, losning) {
  const O = A.okt, o = k.oppgave, kt = T.gyldigK(k.k) ? k.k : O.trinn;
  if (!berreHeilt) loggSvar(k, r, fmt, alt, kategori, null, losning);
  if (r === 0 && Number.isFinite(o.fro)) A.S.feilFro = T.lagreFeilFro(A.S.feilFro, { g: o.typeId, fro: o.fro, t: T.no().getTime(), k: kt, v: o.vanske });
  // v9.0 (A1): aktiv dag, streak og milepælar per trinn (trinnet kortet vart laga på).
  T.oppdaterAktivDag(A.S, iDag(), kt);
  // Milepæl: aldri etter feil svar eller hint, maks 1 per 8 kort og 3 per økt.
  const tt = T.trinnTilstand(A.S, kt), reg = tt.milepael;
  const res = T.oppdaterMilepael(reg, T.loggFor(A.S, kt), { trinn: kt, sisteRett: r >= 1, hint: k.hint, kortSidanMelding: O.kortSidanMelding, oktMeldingar: O.oktMeldingar, kortSidanTips: O.kortSidanTips, vis: A.S.vis.framgang !== false, forsteOkt: O.forsteOkt });
  tt.milepael = res.reg; lagre(); oppdaterRekkje();
  if (res.melding) { O.kortSidanMelding = 0; O.oktMeldingar++; let tekst = res.melding.tekst; const p = profil();
    if (p && p.namn && A.S.vis.namn !== false && O.oktNamn < PERSONLEG_NAMN_MAKS && O.oktMeldingar % 3 === 1) { tekst = T.medNamn("Bra arbeid, {namn}. " + tekst, "milepael", p, A.S.vis); O.oktNamn++; }
    visMelding(tekst); }
}
const PERSONLEG_NAMN_MAKS = 3;
function loggSvar(k, r, fmt, alt, kategori, del, losning) {
  A.S.log.push(T.loggPost(k, r, { t: T.no().getTime(), fmt, trinn: A.okt.trinn, alt, f: kategori, del, losning }));
}
let meldingTimer = null;
function visMelding(tekst) {
  const m = document.getElementById("melding"); if (!m) return;
  m.replaceChildren(h("span", { class: "grow", tekst }), h("button", { type: "button", class: "ib lukk", "aria-label": "Lukk meldinga", onclick: skjulMelding }, "×")); m.hidden = false;
  clearTimeout(meldingTimer); meldingTimer = setTimeout(skjulMelding, MILEPAEL_VIS_MS);
}
const MILEPAEL_VIS_MS = 6000;
function skjulTips() { const b = document.getElementById("tipsboks"); if (b && !b.hidden) { b.hidden = true; b.replaceChildren(); } }
function skjulMelding() { const m = document.getElementById("melding"); if (m && !m.hidden) { m.hidden = true; m.replaceChildren(); } clearTimeout(meldingTimer); }
function visLoysing(k, fb, utanSvar) {
  const o = k.oppgave;
  const fasit = k.fmt === "mc" && k.fv ? k.fv.rett : o.svar;
  fb.append(h("div", { class: "fasit" }, h("p", { class: "small" }, h("b", { tekst: utanSvar ? "Løysing (ikkje rekna som løyst)" : "Fasit" })), h("div", { class: "big" }, trygHtml(fasit)),
    o.steg && o.steg.length ? h("ol", { class: "tips steg" }, o.steg.map(s => h("li", { tekst: s }))) : h("p", { class: "small", tekst: String(o.metode || "").replace(/<[^>]+>/g, "") })));
}
function verktoy(k) {
  const O = A.okt;
  return h("div", { class: "verktoy" },
    h("button", { type: "button", class: "chip", "aria-expanded": O.panel === "hint" ? "true" : "false", onclick: () => opnePanel("hint", k) }, "Hint"),
    k.status === "ny" ? h("button", { type: "button", class: "chip", onclick: () => { const ny = !k.logga; T.opneFasit(k); if (ny && k.logga) ferdigKort(k, 0, k.fmt, k.fmt === "mc" && k.fv ? k.fv.alternativ.length : null, null, false, true); visKort(); } }, "Vis løysinga") : null);
}
function opnePanel(kva, k) {
  const O = A.okt, p = document.getElementById("panel"); if (!p) return;
  if (einskjerm()) { if (O.panel === kva) { lukkPanel(true); return; } O.panel = kva; if (kva === "hint") k.hint = true; O.arkFra = kva === "hint" ? "k-hint" : "k-los"; teiknArk(k); teiknKortbar(k); fokusArk(); return; }
  if (O.panel === kva) { lukkPanel(); return; }
  O.panel = kva; k.hint = true;
  const tekst = k.oppgave.hint || "Start med det du veit, og skriv det opp steg for steg.";
  p.replaceChildren(h("p", { class: "callout small" }, h("b", { tekst: "Hint" }), trygHtml(tekst)), h("button", { type: "button", class: "btn sm ghost", onclick: lukkPanel }, "Lukk hint"));
  p.hidden = false; const f = p.querySelector("button"); if (f) f.focus();
}
/** Escape lukkar først underpanelet. Returnerer true om noko vart lukka. */
function lukkPanel(tilbake) {
  const O = A.okt, p = document.getElementById("panel"); if (!O || !O.panel) return false; O.panel = null;
  if (p && einskjerm()) { const k = O.kort[O.i]; if (k) { teiknArk(k); teiknKortbar(k); } if (tilbake) { const fra = O.arkFra && document.getElementById(O.arkFra), tq = document.querySelector("#kortplass .oppgkort .tq"); (fra || tq) && (fra || tq).focus({ preventScroll: true }); } O.arkFra = null; return true; }
  if (p) { p.hidden = true; p.replaceChildren(); } return true;
}
/** Tastaturlyttar på dokumentet (registrert éin gong i start). */
function tastSveip(e) {
  if (["sveip", "okt"].indexOf(A.skjerm) < 0 || !A.okt) return;
  if (document.querySelector("dialog[open]")) return;
  if (e.key === "Escape") { if (lukkPanel(true)) { e.preventDefault(); return; } const ft = document.getElementById("fbtopp"); if (ft && !ft.hidden) { const k = A.okt.kort[A.okt.i]; if (k) k.fbTopp = false; ft.hidden = true; ft.replaceChildren(); e.preventDefault(); return; } if (!document.getElementById("melding")?.hidden) { skjulMelding(); e.preventDefault(); return; } const tb = document.getElementById("tipsboks"); if (tb && !tb.hidden) { skjulTips(); e.preventDefault(); } return; }
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const ae = document.activeElement, inn = ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable); if (inn) return;
  if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); neste(); }
  else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); forre(); }
}
function sveipSkjerm(rot) {
  sikreOktTrinn();
  if (!A.okt || A.okt.modus !== "mattesveip" || A.okt.trinn !== trinn()) A.okt = nyOkt("mattesveip", { tittel: SVEIP });
  oktSkjerm(rot);
}

// ===== MODUL: js/ui/einskjerm.js (v8.0 D1) =====
/** Sveip på éin skjerm gjeld fana Sveip (modus «mattesveip»). Andre øvingsøkter har framleis vanleg side. */
function einskjerm() { const O = A.okt; return !!(O && O.modus === "mattesveip" && ["sveip", "okt"].indexOf(A.skjerm) >= 0); }
/** Overlegg skal ikkje starte ein sveip i kortflata (berre Pointer Events; ingen touch-lyttarar). */
function vernOverlegg(el) { ["pointerdown", "pointerup", "wheel"].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true })); }
/** Høgda på botnmenyen og vindauget som CSS-variablar. dvh blir brukt der det finst, visualViewport elles. */
function settHogd() {
  const d = document.documentElement, vv = window.visualViewport;
  if (A.nav && !A.nav.hidden) d.style.setProperty("--navh", A.nav.offsetHeight + "px");
  d.style.setProperty("--apph", Math.round(vv ? vv.height : innerHeight) + "px");
}
let tilpassVent = 0;
function tilpassVindauge() { if (!document.body.classList.contains("einskjerm")) return; cancelAnimationFrame(tilpassVent); tilpassVent = requestAnimationFrame(() => { settHogd(); document.querySelectorAll("#kortplass .kside").forEach(a => tilpassKort(a)); }); }
function visKortEin(k, nr) {
  const O = A.okt, plass = document.getElementById("kortplass");
  avbrytSveipVising();
  const art = lagKortside(k, nr, false), gml = plass.querySelector(".oppgkort");
  plass.querySelectorAll(":scope > :not(.kside)").forEach(e => e.remove()); // t.d. «Ingen fleire nye oppgåver»
  if (gml) gml.replaceWith(art); else plass.prepend(art);
  visFbTopp(k); teiknArk(k); teiknKortbar(k);
  settHogd(); tilpassKort(art);
  teiknNaboar();
  if (O.panel) fokusArk(); else { const tq = document.getElementById("tq-" + nr); if (tq) tq.focus({ preventScroll: true }); }
  kunngjer("Oppgåve " + nr);
  window.scrollTo(0, 0);
}
/** Lagar ei kortside. Aktivt kort: article.oppgkort.en. Nabokort: article.nabo, inert og aria-hidden, alle kontrollar avslått. */
function lagKortside(k, nr, nabo) {
  const o = k.oppgave;
  const art = h("article", nabo ? { class: "card kside nabo", "aria-hidden": "true", inert: true } : { class: "card oppgkort en kside", "aria-label": "Oppgåve " + nr },
    h("p", { class: "kmeta small mut", tekst: "Oppgåve " + nr + " · " + L.namnAv(o.typeId || o.id) }),
    h("div", { class: "kinn" }, oppgaveInnhald(o, (nabo ? "nq-" : "tq-") + nr)),
    o.delsporsmal ? delSvar(k, null) : k.fmt === "mc" && k.fv ? mcSvar(k, null) : ftSvar(k, null));
  if (nabo) art.querySelectorAll("button,input,select,textarea,[id]").forEach(e => { if ("disabled" in e) e.disabled = true; if (e.id && !/^nq-/.test(e.id)) e.removeAttribute("id"); });
  return art;
}
/** Førre og neste kort ligg rendra over og under det aktive kortet (maks tre kort i DOM). Uendra nabokort blir gjenbrukte. */
function teiknNaboar() {
  const O = A.okt, plass = document.getElementById("kortplass"); if (!O || !plass) return;
  if (O.test) { plass.querySelectorAll(".nabo").forEach(e => e.remove()); return; }
  forhandsLag(O);
  [-1, 1].forEach(d => {
    const j = O.i + d, k = O.kort[j], gml = plass.querySelector('.nabo[data-pos="' + d + '"]');
    const nokkel = k ? j + ":" + k.status + ":" + k.valt.join(",") + ":" + (k.komprimert ? 1 : 0) : "";
    if (gml && k && gml.dataset.nokkel === nokkel) return;
    if (gml) gml.remove();
    if (!k) return;
    const art = lagKortside(k, j + 1, true); art.dataset.pos = d; art.dataset.nokkel = nokkel; plass.append(art); tilpassKort(art);
  });
}
/** Mellombels tilbakemelding (feil på første forsøk) øvst i kortflata. Ho dekkjer ikkje alternativa. */
function visFbTopp(k) {
  const e = document.getElementById("fbtopp"); if (!e) return;
  const vis = !!(k.fbTopp && k.fb && k.status === "ny"); e.replaceChildren(); e.hidden = !vis;
  if (vis) e.append(h("p", { class: "fb " + k.fb.cls + " grow", tekst: k.fb.tekst }), h("button", { type: "button", class: "ib lukk", "aria-label": "Lukk tilbakemeldinga", onclick: () => { k.fbTopp = false; visFbTopp(k); } }, "×"));
}
/** Arket nedst i kortflata: hint, eller tilbakemelding og løysing. Er kortet ferdig, ligg løysinga i arket sjølv når det er lukka. */
function teiknArk(k) {
  const O = A.okt, p = document.getElementById("panel"); if (!p) return;
  const o = k.oppgave, ferdig = k.status === "svart" || k.status === "fasit", ut = [];
  if (O.panel === "hint") ut.push(h("h2", { id: "ark-h", class: "arkh", tabindex: "-1", tekst: "Hint" }), h("div", { class: "arktekst" }, trygHtml(o.hint || "Start med det du veit, og skriv det opp steg for steg.")),
    h("div", { class: "actions" }, h("button", { type: "button", class: "btn sm ghost", onclick: () => lukkPanel(true) }, "Lukk hint")));
  else if (ferdig) {
    const fb = h("div", { class: "fbwrap" }); if (k.fb) fb.append(h("p", { class: "fb " + k.fb.cls, tekst: k.fb.tekst }));
    visLoysing(k, fb, k.status === "fasit");
    ut.push(h("h2", { id: "ark-h", class: "arkh sr-only", tabindex: "-1", tekst: "Løysing" }), fb,
      h("div", { class: "actions" }, h("button", { type: "button", class: "btn sm ghost", onclick: () => lukkPanel(true) }, "Lukk"), h("button", { type: "button", class: "btn sm", onclick: () => neste() }, "Neste oppgåve")));
  }
  p.replaceChildren(...ut); p.hidden = !(O.panel && ut.length);
}
function fokusArk() { const a = document.getElementById("ark-h"); if (a && !document.getElementById("panel").hidden) a.focus({ preventScroll: true }); }
/** Verktøylinja under kortflata: Hint, Vis løysinga (eller Løysing når kortet er ferdig), Førre og Neste. */
function teiknKortbar(k) {
  const O = A.okt, v = document.getElementById("kortverktoy"); if (!v) return;
  const ferdig = k.status !== "ny", alt = k.fmt === "mc" && k.fv ? k.fv.alternativ.length : null;
  v.replaceChildren(h("button", { type: "button", class: "chip", id: "k-hint", "aria-expanded": O.panel === "hint" ? "true" : "false", onclick: () => opnePanel("hint", k) }, "Hint"),
    ferdig ? h("button", { type: "button", class: "chip", id: "k-los", "aria-expanded": O.panel === "fb" ? "true" : "false", onclick: () => opnePanel("fb", k) }, "Løysing")
      : h("button", { type: "button", class: "chip", id: "k-los", onclick: () => { const ny = !k.logga; T.opneFasit(k); if (ny && k.logga) ferdigKort(k, 0, k.fmt, alt, null, false, true); k.fbTopp = false; O.panel = "fb"; O.arkFra = "k-los"; visKort(); } }, "Vis løysinga"));
  const s = document.getElementById("s-forre"); if (s) s.disabled = O.i <= 0;
}
/** v8.0 (D1): tilpassar kortet til kortflata. Oppsetta blir prøvde i fast rekkjefølgje, og det første som får plass, blir brukt:
 *  smal skjerm: éi kolonne, så 2 × 2, så 2 × 2 med trinnvis mindre skrift. Brei skjerm: 2 × 2 (låg skjerm: alternativa til høgre).
 *  Figurar får så stor plass som mogleg (opptil 1,5 × naturleg storleik) og blir først minka ned mot eit golv som søkk trinnvis.
 *  Brødtekst blir aldri mindre enn 15 px på mobil og 16 px på nettbrett og PC, og aldri under 70 % av vald tekststorleik.
 *  Får innhaldet ikkje plass med minste oppsett, kan kortet rulle internt (naudløysing, data-passar="0"). */
const KORT_NIVA = 8;
function tilpassKort(art) {
  art = art || document.querySelector("#kortplass .oppgkort.en"); const flate = document.getElementById("kortflate"); if (!art || !flate) return null;
  const W = flate.clientWidth, H = flate.clientHeight; if (!W || !H) return null;
  const rotPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, mobil = Math.min(innerWidth, innerHeight) < 600;
  const smin = Math.min(1, Math.max((mobil ? 15 : 16) / (1.08 * rotPx), 0.7));
  const lag = W >= 560 ? (H < 330 ? ["side", "side2"] : ["to", "side", "side2"]) : ["ein", "to"], liste = []; /* side2: alternativa 2 × 2 i sidekolonna (låge liggjande skjermar, F1) */
  for (let i = 0; i <= KORT_NIVA; i++) lag.forEach(l => { if (!(i > 0 && l === "ein")) liste.push({ l, i, s: Math.max(smin, 1 - 0.04 * i), m: Math.max(0.6, 1 - 0.06 * i), golv: Math.max(0.3, 0.8 - 0.07 * i) }); });
  art.classList.remove("rull");
  const sjekk = [".kinn", ".kinn > *", ".opts", ".alt", ".mathbox", "pre", ".tabwrap", ".figwrap"].join(",");
  const passar = () => art.scrollHeight <= art.clientHeight + 1 && art.scrollWidth <= art.clientWidth + 1 &&
    Array.prototype.every.call(art.querySelectorAll(sjekk), e => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1);
  const figurar = Array.prototype.filter.call(art.querySelectorAll(".figwrap svg"), svg => { const vb = (svg.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number); if (vb.length < 4 || !(vb[2] > 0 && vb[3] > 0)) return false; svg._vb = vb; return true; });
  const topp = figurar.length ? Math.max(...figurar.map(svg => Math.min(1.5, 0.6 * H / ((+svg.getAttribute("width") || svg._vb[2]) * svg._vb[3] / svg._vb[2])))) : 1;
  let val = null;
  for (const c of liste) {
    brukOppsett(art, c);
    if (!figurar.length) { if (passar()) { val = c; break; } continue; }
    brukFigur(figurar, art, topp); if (passar()) { val = c; c.fig = topp; break; }
    let lo = Math.min(c.golv, topp), hi = topp; brukFigur(figurar, art, lo); if (!passar()) continue;
    while (hi - lo > 0.03) { const mid = (lo + hi) / 2; brukFigur(figurar, art, mid); if (passar()) lo = mid; else hi = mid; }
    brukFigur(figurar, art, lo); val = c; c.fig = lo; break;
  }
  if (!val) { val = liste[liste.length - 1]; brukOppsett(art, val); if (figurar.length) brukFigur(figurar, art, Math.min(val.golv, topp)); art.classList.add("rull"); }
  art.dataset.passar = art.classList.contains("rull") ? "0" : "1"; if (val.fig != null) art.dataset.fig = val.fig.toFixed(2); else delete art.dataset.fig;
  return { lay: val.l, niva: val.i, passar: art.dataset.passar === "1" };
}
function brukOppsett(art, c) {
  art.dataset.lay = c.l; art.dataset.niva = c.i; art.classList.toggle("tett", c.i >= 3);
  art.style.setProperty("--ks", c.s.toFixed(3)); art.style.setProperty("--ms", c.m.toFixed(3));
}
/** Figurstorleik som del av naturleg storleik (width-attributtet), avgrensa av breidda til figurfeltet. */
function brukFigur(figurar, art, skala) {
  figurar.forEach(svg => {
    const vb = svg._vb, ram = Math.max(60, (svg.parentNode.clientWidth || art.clientWidth) - 16), b = Math.min((+svg.getAttribute("width") || vb[2]) * skala, ram);
    svg.style.width = Math.round(b) + "px"; svg.style.height = Math.round(b * vb[3] / vb[2]) + "px"; svg.style.maxWidth = "100%";
  });
}
/** Testhjelpar (v8.0 D3): viser ei gitt oppgåve i Sveip med den vanlege visingsfunksjonen, utan navigasjon og utan logging. */
export function visTestkort(o, fv) {
  const O = A.okt; if (!einskjerm() || !document.getElementById("kortplass")) return null;
  lukkPanel(); skjulMelding(); skjulTips(); O.test = true; O.kort = [T.nyttKort(o, fv ? "mc" : "ft", fv || null)]; O.i = 0; visKort();
  const a = document.querySelector("#kortplass .oppgkort"); return a ? { lay: a.dataset.lay, niva: +a.dataset.niva, passar: a.dataset.passar === "1" } : null;
}

// ===== MODUL: js/ui/sveipemotor.js (v8.0 E) =====
// Pointer Events for touch, mus og penn (same kode). Kortflata har touch-action: none, så nettlesaren tek aldri over gesten.
// Kortplassen (aktivt kort + nabokort over og under) følgjer peikaren loddrett 1:1 med transform: translateY.
// Byte når draget er over SV.terskel av høgda eller farten over SV.fart px/ms (målt over dei siste SV.fartMs ms); elles fjærar kortet tilbake.
// Retningslås etter SV.las px: loddrett krev |dy| ≥ SV.diag · |dx|; vassrett og diagonal rørsle (t.d. 45°) gir aldri navigasjon. Start på knapp, felt, lenkje eller etikett startar ikkje drag.
// To eller fleire peikarar, pointercancel og lostpointercapture gir fjæring utan navigasjon. Maks éin ventande navigasjon:
// ein ny gest, ein piltast eller ein knapp fullfører først animasjonen som går. Hjul: eitt kort per gest (akkumulert deltaY + lås).
const SV = { las: 10, diag: 1.2, terskel: 0.2, fart: 0.4, fartMs: 80, animMs: 250, gummi: 0.3, glipe: 12, hjul: 50, hjulStille: 200, hjulMaks: 600 };
let SM = null; // tilstanden til motoren for kortflata som er vist no
const SV_HINDRAR = "button,input,textarea,select,a,label,summary,[contenteditable],[role=button],.toppfelt,.panel";
function reduserRorsle() { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
function kopleSveipemotor(flate) {
  const st = { flate, peikarar: new Set(), drag: null, anim: null, sperra: false, hjul: { sum: 0, siste: -1e9, las: 0 } };
  SM = st;
  const plass = () => flate.querySelector("#kortplass");
  flate.addEventListener("pointerdown", e => {
    if (e.isPrimary) { st.peikarar.clear(); st.sperra = false; }
    st.peikarar.add(e.pointerId);
    if (st.peikarar.size > 1) { st.sperra = true; if (st.drag) { const d = st.drag; st.drag = null; slepp(flate, d.id); if (d.las === "y") fjaer(st); } return; } // to fingrar: ignorert
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest && e.target.closest(SV_HINDRAR)) return; // trykk på knappar o.l. blir vanlege klikk
    fullforSveip();
    const p = plass(); if (!p || !p.querySelector(".oppgkort")) return;
    st.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dy: 0, las: null, h: flate.clientHeight || 1, spor: [[e.timeStamp, e.clientY]] };
    try { flate.setPointerCapture(e.pointerId); } catch (_) { /* peikaren finst ikkje lenger */ }
  });
  flate.addEventListener("pointermove", e => {
    const d = st.drag; if (!d || e.pointerId !== d.id || st.sperra) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.las) { if (Math.hypot(dx, dy) < SV.las) return; d.las = Math.abs(dy) >= SV.diag * Math.abs(dx) ? "y" : "x"; if (d.las === "y") plass().classList.add("drar"); }
    if (d.las !== "y") return; // vassrett eller diagonalt: ingen rørsle, ingen navigasjon
    d.spor.push([e.timeStamp, e.clientY]); while (d.spor.length > 2 && e.timeStamp - d.spor[1][0] > SV.fartMs) d.spor.shift();
    d.dy = dy; settSveipY(st, dy);
  });
  const ferdig = (e, avbrote) => {
    st.peikarar.delete(e.pointerId); if (!st.peikarar.size) st.sperra = false;
    const d = st.drag; if (!d || e.pointerId !== d.id) return;
    st.drag = null; plass() && plass().classList.remove("drar");
    if (d.las !== "y") { if (d.las) settSveipY(st, 0); return; } // trykk under 10 px eller vassrett: ingen navigasjon
    if (avbrote) { fjaer(st); return; }
    d.spor.push([e.timeStamp, e.clientY]); d.dy = e.clientY - d.y0;
    if (Math.abs(e.clientX - d.x0) > Math.abs(d.dy)) { fjaer(st); return; } // vart vassrett undervegs
    const dir = sveipRetning(d); if (dir && harNabo(dir)) glid(st, dir); else fjaer(st);
  };
  flate.addEventListener("pointerup", e => ferdig(e, false));
  flate.addEventListener("pointercancel", e => ferdig(e, true));
  flate.addEventListener("lostpointercapture", e => { if (st.drag && e.pointerId === st.drag.id) ferdig(e, true); });
  window.addEventListener("pointerup", e => { if (SM === st && e.target !== flate && !flate.contains(e.target)) { st.peikarar.delete(e.pointerId); if (!st.peikarar.size) st.sperra = false; } }, { capture: true, passive: true });
  flate.addEventListener("wheel", e => hjul(st, e), { passive: false });
}
function slepp(flate, id) { try { if (flate.hasPointerCapture(id)) flate.releasePointerCapture(id); } catch (_) { /* allereie sleppt */ } }
/** Retninga etter slepp: 1 = neste (finger opp), -1 = førre, 0 = fjær. Fart går føre avstand; fart mot draget gir fjær. */
function sveipRetning(d) {
  const sp = d.spor, a = sp[0], b = sp[sp.length - 1], dt = b[0] - a[0], v = dt > 0 ? (b[1] - a[1]) / dt : 0;
  if (Math.abs(d.dy) < SV.las) return 0;
  if (Math.abs(v) > SV.fart) return Math.sign(v) === Math.sign(d.dy) ? (d.dy < 0 ? 1 : -1) : 0;
  return Math.abs(d.dy) > SV.terskel * d.h ? (d.dy < 0 ? 1 : -1) : 0;
}
function harNabo(dir) { const O = A.okt; return !!O && (dir < 0 ? O.i > 0 : O.i < O.kort.length - 1); }
/** Kortplassen følgjer peikaren 1:1. Utan kort i den retninga blir rørsla dempa (gummiband). */
function settSveipY(st, dy) {
  const p = st.flate.querySelector("#kortplass"); if (!p) return;
  const y = dy && !harNabo(dy < 0 ? 1 : -1) ? dy * SV.gummi : dy;
  p.style.transform = y ? "translate3d(0," + y.toFixed(1) + "px,0)" : "";
}
function animer(st, y, dir) {
  const p = st.flate.querySelector("#kortplass"); if (!p) return;
  if (reduserRorsle()) { p.style.transform = ""; if (dir) bytKort(dir); return; } // redusert rørsle: byte utan glideanimasjon
  p.classList.add("glid"); void p.offsetHeight; p.style.transform = y ? "translate3d(0," + y + "px,0)" : "";
  const anim = { dir, p, ferdig: null };
  const slutt = () => { if (st.anim === anim) fullforSveip(); };
  anim.ferdig = setTimeout(slutt, SV.animMs + 60); p.addEventListener("transitionend", function te(ev) { if (ev.target === p) { p.removeEventListener("transitionend", te); slutt(); } });
  st.anim = anim;
}
function glid(st, dir) { animer(st, -dir * (st.flate.clientHeight + SV.glipe), dir); }
function fjaer(st) { animer(st, 0, 0); }
/** Fullfører animasjonen som går (maks éin ventande navigasjon). Blir kalla før kvar ny gest, piltast og knapp. */
function fullforSveip() {
  const st = SM; if (!st || !st.anim) return; const a = st.anim; st.anim = null; clearTimeout(a.ferdig);
  a.p.classList.remove("glid"); a.p.style.transform = "";
  if (a.dir && st.flate.isConnected && einskjerm()) bytKort(a.dir);
}
/** Kortet blir teikna på nytt: fjern transform og animasjon utan å navigere. */
function avbrytSveipVising() {
  const st = SM; if (st && st.anim && !st.anim.dir) { clearTimeout(st.anim.ferdig); st.anim = null; }
  const p = document.getElementById("kortplass"); if (p && !(st && st.drag && st.drag.las === "y") && !(st && st.anim)) { p.classList.remove("glid"); p.style.transform = ""; }
}
/** Hjul og styreplate: akkumuler deltaY til SV.hjul, byt eitt kort og lås til hjulet har vore stille i SV.hjulStille ms (maks SV.hjulMaks ms). */
function hjul(st, e) {
  if (e.ctrlKey) return; // zoom
  const w = st.hjul, no = e.timeStamp, dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? st.flate.clientHeight : 1);
  const rull = e.target.closest && e.target.closest(".oppgkort.rull .kinn");
  if (rull && (dy > 0 ? rull.scrollTop + rull.clientHeight < rull.scrollHeight - 1 : rull.scrollTop > 0)) return; // naudløysing: kortet rullar internt først
  e.preventDefault();
  if (Math.abs(e.deltaX) > Math.abs(dy)) return;
  if (w.las) { if (no - w.siste < SV.hjulStille && no - w.las < SV.hjulMaks) { w.siste = no; return; } w.las = 0; w.sum = 0; }
  if (no - w.siste > SV.hjulStille) w.sum = 0;
  w.siste = no; w.sum += dy;
  if (Math.abs(w.sum) < SV.hjul) return;
  const dir = w.sum > 0 ? 1 : -1; w.sum = 0; w.las = no;
  if (st.drag) return; fullforSveip(); bytKort(dir);
}

// ===== MODUL: js/ui/ovmeir.js =====
function ovmeir(rot) {
  sikreOktTrinn(); /* v9.0 (B2): ei økt frå det andre trinnet blir parkert, økta for dette trinnet blir teken fram */
  const tr = trinn(), p = profil(), vis = A.S.vis, O = A.okt;
  rot.append(topp("Øv meir"));
  rot.append(h("p", { class: "trinnmerke" }, trinnMerke()));
  rot.append(h("p", { tekst: T.medNamn("Her kan du øve meir på det du vel sjølv, {namn}.", "ovmeir", p, vis) }));
  // v9.0 (B2): synleg vegen tilbake til ei påbyrja øving på dette trinnet (også etter trinnbyte).
  if (O && O.trinn === tr && O.modus !== "mattesveip" && O.kort.length && O.i >= 0)
    rot.append(h("section", { class: "card callout", "aria-labelledby": "hf-h", id: "hald-fram" }, h("h2", { id: "hf-h", tekst: "Hald fram der du slapp" }),
      h("p", { class: "small", tekst: (O.tittel || "Øving") + " · oppgåve " + (O.i + 1) }),
      h("button", { type: "button", class: "btn sm", onclick: () => gaaTil("okt") }, "Hald fram")));
  // Dette bør du øve på no
  const anb = T.anbefalingar(logg(tr), tr, iDag(), 3, { kladd: true }); /* v9.1 (4c2, A7.7): kladdtypar kan inngå i anbefalingane i Øv meir */
  rot.append(h("section", { class: "card", "aria-labelledby": "anb-h" }, h("h2", { id: "anb-h", tekst: "Dette bør du øve på no" }),
    anb.length ? anb.map(a => h("div", { class: "anb" },
      h("p", null, h("b", { tekst: a.tittel }), " ", h("span", { class: "merke s1", tekst: a.merke })),
      T.erKladdtype(tr, a.typeId) ? h("p", { class: "small" }, h("span", { class: "merke s0 kladdmerke", tekst: "Krev kladd" })) : null,
      h("p", { class: "small", tekst: a.observert + " " + a.kvifor }),
      h("p", { class: "small", tekst: a.maal }), a.laereplan ? h("p", { class: "small mut", tekst: a.laereplan }) : null,
      h("button", { type: "button", class: "btn sm", "data-type": a.typeId, onclick: () => { A.kapittelValt[tr] = { id: a.kapittel, markert: a.typeId }; startOkt("maalretta", { typar: [a.typeId], kapittel: a.kapittel, tittel: a.tittel }); } }, "Øv på dette"))) : h("p", { class: "small", tekst: "Øv litt først, så kjem det forslag her." })));
  // Kapittel
  const kopFeil = L.validerKopling().length > 0;
  rot.append(h("section", { class: "card", "aria-labelledby": "kap-h" }, h("h2", { id: "kap-h", tekst: "Kapittel" }),
    kopFeil ? h("p", { class: "small mut", tekst: "Nokre oppgåvetypar er skjulte fordi koplinga til læreplanen ikkje er gyldig." }) : null,
    L.kapittelFor(tr).map(c => { const st = T.hentStatus("kapittel", c.id, logg(tr)).status, kv = M.kapittelVanske(tr, c.id, T.vanskeFor(A.S, tr));
      return h("button", { type: "button", class: "crow", onclick: () => gaaTil("kapittel", c.id) }, h("span", { class: "ic", "aria-hidden": "true", tekst: c.i }), h("span", { class: "grow nm" }, h("span", { tekst: c.n }), kv.fallback ? h("small", { class: "mut vfb", tekst: kv.blanda ? " · blanda vanskegrad her" : " · vanskegrad " + kv.v + " her" }) : null), merke(st)); })));
  rot.append(h("section", { class: "card", "aria-labelledby": "ann-h" }, h("h2", { id: "ann-h", tekst: "Mine feil" }),
    h("button", { type: "button", class: "crow", onclick: () => gaaTil("minefeil") }, h("span", { class: "grow nm", tekst: "Opne Mine feil" }))));
}
function kapittelSkjerm(rot) {
  const tr = trinn(), cid = A.skjermArg, c = L.kapittelFor(tr).find(x => x.id === cid);
  if (!c) { rot.append(topp("Kapittel", { tilbake: true }), h("p", { class: "card", tekst: "Kapittelet finst ikkje på dette trinnet." })); return; }
  const gyldige = new Set(c.typar.filter(id => M.TYPE[id]));
  const vv = T.vanskeFor(A.S, tr), kvv = M.kapittelVanske(tr, cid, vv); /* v9.0 (2c, AK16) */
  const typar = c.typar.map(id => M.TYPE[id]).filter(Boolean), iOkt = typar.filter(t => M.vanskeForType(tr, t.id, vv) != null);
  const ix = T.indeks(logg(tr)), kv = A.kapittelValt[tr], markert = kv && kv.id === cid ? kv.markert : null;
  rot.append(topp(c.n, { tilbake: true }));
  const st = T.hentStatus("kapittel", c.id, logg(tr)).status;
  const maal = L.koplingTrinn(tr).filter(m => m.oppgavetypar.some(t => gyldige.has(t.id)));
  rot.append(h("section", { class: "card" }, h("p", null, "Status: ", merke(st)),
    maal.length ? [h("h2", { tekst: "Kompetansemål kapittelet dekkjer" }), h("ul", { class: "tips" }, maal.map(m => h("li", { tekst: m.id + ": " + L.maalAv(m.id).tekst })))] : h("p", { class: "small", tekst: L.stotteTekst(tr, c.id) || "" }),
    h("p", { class: "small mut", tekst: "Koplinga gjeld " + L.LAEREPLAN_META.kode + " (kontrollert " + T.visDato(L.kontrollDato(tr)) + ") og er appens eigen tolking." /* v9.0 (C3): kontrolldato for trinnet */ })));
  const uprovd = iOkt.filter(t => !(ix[t.id] || []).length).map(t => t.id);
  if (kvv.fallback) rot.append(h("p", { class: "small mut card", id: "kap-vfb", tekst: "Det er få oppgåvetypar på vanskegrad " + vv + " i dette kapittelet. " + (kvv.blanda ? "Her får du oppgåver på den næraste vanskegrada kvar oppgåvetype har." : "Her får du oppgåver på vanskegrad " + kvv.v + ".") }));
  const anb = T.anbefalingar(logg(tr), tr, iDag(), 20).filter(a => a.kapittel === c.id).map(a => a.typeId);
  rot.append(h("section", { class: "card", "aria-labelledby": "ov-h" }, h("h2", { id: "ov-h", tekst: "Øv" }),
    h("div", { class: "actions col" },
      h("button", { type: "button", class: "btn full", disabled: iOkt.length ? null : true, onclick: () => startOkt("kapittel", { kapittel: c.id, typar: iOkt.map(t => t.id), tittel: c.n }) }, "Øv heile kapittelet"),
      uprovd.length ? h("button", { type: "button", class: "btn sec full", onclick: () => startOkt("kapittel", { kapittel: c.id, typar: uprovd, tittel: c.n + ": uprøvde" }) }, "Uprøvde typar (" + uprovd.length + ")") : null,
      anb.length ? h("button", { type: "button", class: "btn sec full", onclick: () => startOkt("maalretta", { kapittel: c.id, typar: anb, tittel: c.n + ": anbefalte" }) }, "Anbefalte typar (" + anb.length + ")") : null)));
  const vanlege = typar.filter(t => !T.erKladdtype(tr, t.id)), kladdT = typar.filter(t => T.erKladdtype(tr, t.id)); /* v9.1 (4c2, A7): kladdtypar har eiga gruppe */
  rot.append(h("section", { class: "card", "aria-labelledby": "ty-h" }, h("h2", { id: "ty-h", tekst: "Oppgåvetypar" }),
    vanlege.length ? vanlege.map(t => h("div", { class: "srow" + (markert === t.id ? " markert" : "") },
      h("span", { class: "grow" }, h("span", { tekst: t.namn }), h("br"), merke(T.hentStatus("type", t.id, logg(tr)).status)),
      M.harVanske(tr, t.id) ? h("button", { type: "button", class: "btn sm sec", "aria-label": "Øv på " + t.namn, onclick: () => startOkt("oppgavetype", { kapittel: c.id, typar: [t.id], tittel: t.namn }) }, "Øv") : h("small", { class: "mut", tekst: "Ikkje med i øvinga no" }))) : h("p", { class: "small", tekst: kladdT.length ? "Ingen kladdefrie oppgåvetypar i kapittelet." : "Ingen oppgåvetypar i kapittelet." })));
  if (kladdT.length) rot.append(h("section", { class: "card", id: "kladd-gruppe", "aria-labelledby": "kl-h" }, h("h2", { id: "kl-h", tekst: "Oppgåver som krev kladd" }),
    h("p", { class: "small", tekst: "Desse oppgåvene er lettare med kladdeark. Bruk papir og blyant til mellomrekning, og skriv svaret i appen. Dei er ikkje med i Sveip." }),
    h("div", { class: "actions col" }, h("button", { type: "button", class: "btn sec full", id: "ov-kladd", onclick: () => startOkt("kladd", { kapittel: c.id, typar: kladdT.map(t => t.id), tittel: c.n + ": kladd" }) }, "Øv med kladd (" + kladdT.length + ")")),
    kladdT.map(t => h("div", { class: "srow kladdrad" + (markert === t.id ? " markert" : ""), "data-type": t.id },
      h("span", { class: "grow" }, h("span", { tekst: t.namn }), " ", h("span", { class: "merke s0 kladdmerke", tekst: "Krev kladd" }), h("br"), merke(T.hentStatus("type", t.id, logg(tr)).status)),
      h("button", { type: "button", class: "btn sm sec", "aria-label": "Øv på " + t.namn + " (krev kladd)", onclick: () => startOkt("oppgavetype", { kapittel: c.id, typar: [t.id], tittel: t.namn }) }, "Øv")))));
}

// ===== MODUL: js/ui/minefeil.js =====
function minefeilSkjerm(rot) {
  const tr = trinn(), V = T.trinnVising(A.S, tr), mf = T.mineFeil(V.log, V.feilSkjult); /* v9.0 (A1): Mine feil per trinn */
  rot.append(topp("Mine feil", { tilbake: true }));
  const kap = Object.keys(mf.grupper);
  if (!kap.length) rot.append(h("p", { class: "card", tekst: "Lista er tom. Oppgåvetypar du har svart feil på, dukkar opp her." }));
  kap.forEach(k => rot.append(h("section", { class: "card", "aria-labelledby": "mf-" + k }, h("h2", { id: "mf-" + k, tekst: L.KAP[k].n }),
    mf.grupper[k].map(p => { const fro = V.feilFro.slice().reverse().find(x => x.g === p.typeId);
      return h("div", { class: "mfrad" }, h("p", null, h("b", { tekst: p.namn }), h("br"), h("small", { class: "mut", tekst: (p.tal === 1 ? "1 gong" : p.tal + " gonger") + " feil · sist " + T.visDato(T.dstr(new Date(p.sist))) + (p.kategori && p.kategori !== "anna" ? " · " + KATEGORI_NAMN[p.kategori] : "") + (p.losning ? " · Viste løysinga" + (p.losning > 1 ? " " + p.losning + " gonger" : "") : "") })),
        h("div", { class: "actions" },
          h("button", { type: "button", class: "btn sm", onclick: () => startOkt("oppgavetype", { typar: [p.typeId], kapittel: p.kapittel, tittel: p.namn }) }, "Øv på dette"),
          fro ? h("button", { type: "button", class: "btn sm sec", onclick: () => startOkt("igjen", { feilPost: fro, tittel: p.namn }) }, "Prøv same oppgåve att") : null,
          h("button", { type: "button", class: "btn sm ghost", "aria-label": "Fjern " + p.namn + " frå lista", onclick: () => { const tt = T.trinnTilstand(A.S, tr); tt.feilSkjult = Object.assign({}, tt.feilSkjult, { [p.typeId]: T.no().getTime() }); lagre(); teikn(false); kunngjer("Fjerna frå lista."); } }, "Fjern frå lista"))); }))));
  if (mf.sit.length) rot.append(h("section", { class: "card", "aria-labelledby": "sit-h" }, h("h2", { id: "sit-h", tekst: "Dette sit no" }), h("ul", { class: "tips" }, mf.sit.map(p => h("li", { tekst: p.namn })))));
}
const KATEGORI_NAMN = { forteikn: "forteikn", komma: "komma", avrunding: "avrunding", parentes: "parentes", brok: "brøk", prosent: "prosent", eining: "einingar", rekkjefolgje: "rekkjefølgje", formel: "formel" };

/** Utskrift: alltid lys, nøytral tittel, gjenoppretta etterpå. Namn kjem aldri i tittelen. */
function kopleUtskrift() {
  let tema = null;
  window.addEventListener("beforeprint", () => { tema = document.documentElement.getAttribute("data-theme"); document.documentElement.setAttribute("data-theme", "light"); document.title = A.skjerm === "rapport" ? T.utskriftTittel(trinn()) : APPTITTEL; }); /* v9.0 (B3): trinnet i filnamnet, aldri namn */
  window.addEventListener("afterprint", () => { if (tema) document.documentElement.setAttribute("data-theme", tema); document.title = APPTITTEL; });
}

// ===== MODUL: js/ui/blokker.js =====
/** Teiknar strukturerte blokker (Om appen, rapport) som DOM. Alt som tekst. */
function blokkDom(b, hNiva) {
  if (!b) return null;
  if (b.t === "p") return h("p", { tekst: b.tekst });
  if (b.t === "liste") return h("ul", { class: "tips" }, b.punkt.map(x => h("li", { tekst: x })));
  if (b.t === "tabell") return h("div", { class: "tabwrap rapp-tab" }, h("table", { class: "t" }, h("thead", null, h("tr", null, b.hovud.map(x => h("th", { scope: "col", tekst: x })))), h("tbody", null, b.rader.map(r => h("tr", null, r.map(c => h("td", { tekst: String(c) })))))));
  if (b.t === "details") return h("details", { class: "rv" }, h("summary", null, h("span", { tekst: b.tittel })), b.blokker.map(x => blokkDom(x, hNiva + 1)));
  return null;
}
/** Seksjonsliste med innhaldsliste og ankerlenker. opts.prefiks: id-prefiks, opts.alleOpne: <details open> (utskrift). */
function seksjonar(sek, opts) {
  opts = opts || {}; const pf = opts.prefiks || "s-";
  const toc = h("nav", { class: "card toc", "aria-label": "Innhald" }, h("h2", { tekst: "Innhald" }), h("ol", null, sek.map(x => h("li", null, h("a", { href: "#" + pf + x.id, onclick: e => { e.preventDefault(); const m = document.getElementById(pf + x.id); if (m) { m.scrollIntoView(); m.focus({ preventScroll: true }); } } }, x.tittel)))));
  const body = sek.map(x => { const sec = h("section", { class: "card", id: pf + x.id, tabindex: "-1", "aria-labelledby": pf + x.id + "-h" }, h("h2", { id: pf + x.id + "-h", tekst: x.tittel }), x.blokker.map(b => blokkDom(b, 3)));
    if (opts.alleOpne) sec.querySelectorAll("details").forEach(d => d.setAttribute("open", "")); return sec; });
  return [toc].concat(body);
}

// ===== MODUL: js/ui/omappen.js (PROMPT 4) =====
function omappenFull(rot) {
  rot.append(topp("Om appen", { tilbake: true }));
  const lp = L.LAEREPLAN_META;
  /* v9.0 (4a): mållistene er komplette og kontrollerte mot MAT01-06; merknaden om ufullstendig kontroll er fjerna. */
  rot.append(...seksjonar(X.omAppen(trinn()), { prefiks: "om-" }));
  rot.append(h("p", { class: "c" }, h("button", { type: "button", class: "lnk", onclick: () => gaaTil("vilkaar") }, X.VILKAAR_TITTEL), h("button", { type: "button", class: "lnk", onclick: () => gaaTil("regelbok") }, "Regelboka")));
}
function regelbokSkjerm(rot) {
  rot.append(topp("Regelboka", { tilbake: true }));
  rot.append(h("p", { class: "small", tekst: "Slik reknar appen ut tala. Verdiane under blir lesne direkte frå innstillingane i appen, og kvart døme er rekna ut av den same koden som appen bruker. Ingen av tala er kalibrerte mot elevdata." }));
  X.regelbok().forEach(r => rot.append(h("section", { class: "card", "aria-labelledby": "rb-" + r.id }, h("h2", { id: "rb-" + r.id, tekst: r.tittel }), h("p", { tekst: r.kva }), h("p", { class: "small" }, h("b", { tekst: "Formel: " }), r.formel),
    blokkDom({ t: "tabell", hovud: ["Parameter", "Verdi"], rader: r.parameterverdiar.map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : String(v)]) }),
    h("p", { class: "small", tekst: "Kvifor: " + r.kvifor }), h("p", { class: "small", tekst: "Avgrensing: " + r.avgrensing }), h("p", { class: "small callout", tekst: "Døme: " + r.dome.inn + " → " + r.dome.ut }), h("p", { class: "small mut", tekst: "Kjelde: " + r.kjelde }))));
}

// ===== MODUL: js/ui/kunnskap.js =====
const PROS = x => x == null ? "–" : Math.round(100 * x) + " %";
function kunnskapSkjerm(rot) {
  const tr = trinn(), p = profil(), k = T.kunnskap(A.S, tr, iDag()), mo = T.maaloppnaaing(logg(tr), tr), sm = T.samandragTekst(k, p, A.S.vis);
  rot.append(topp("Min kunnskap"));
  rot.append(h("p", { class: "trinnmerke" }, trinnMerke())); /* v9.0 (B2) */
  // v9.0 (2c, AK18): Min kunnskap opnar med måloppnåing per kompetansemål for aktivt trinn. Alle svar tel, uansett vanskegrad.
  // Måloppnåing
  const ms = h("section", { class: "card", "aria-labelledby": "mk-m" }, h("h2", { id: "mk-m", tekst: "Måloppnåing mot kompetansemåla etter " + tr + ". trinn" }), /* v9.2 (B1): same overskrift og oppbygging på alle trinn */
    h("p", { tekst: mo.samla.minstUtvikling + " av " + mo.samla.vurderbare + " vurderbare mål har minst «Under utvikling». " + mo.samla.uprovd + " er ikkje prøvde enno." }),
    h("p", { class: "small callout", tekst: mo.avgrensing }),
    h("p", { class: "small mut", tekst: "Kjelde: " + mo.kjelde.kode + ", " + (mo.kjelde.verifisert === true ? "kontrollert" : "delvis kontrollert") + " " + T.visDato(L.kontrollDato(tr)) + ". Koplinga er appens eigen tolking. Alle svar tel, uansett vanskegrad." }));
  mo.maal.forEach(m => ms.append(maalKort(m)));
  T.repetisjonTrinn(tr).forEach(rt => { const rm = mo.repetisjon.filter(m => m.etterTrinn === rt); if (rm.length) ms.append(h("details", { class: "rv rep", "data-trinn": String(rt) }, h("summary", null, h("span", { tekst: "Repetisjon frå " + rt + ". trinn (" + rm.length + " mål)" })), rm.map(maalKort))); }); /* v9.2 (B1): repetisjon per trinn (repetisjonTrinn) */
  rot.append(ms);
  rot.append(h("section", { class: "card", "aria-labelledby": "mk-h" }, h("h2", { id: "mk-h", tekst: sm.tittel }), h("p", { tekst: sm.tekst }),
    h("p", { class: "small mut", tekst: "Status er ein intern indikator frå appen og ikkje ei vurdering." }),
    h("div", { class: "actions" }, h("button", { type: "button", class: "btn sm", id: "lag-rapport", onclick: () => eksportDialog() }, "Lag rapport"), h("button", { type: "button", class: "btn sm sec", onclick: () => delTekst(k, mo, tr) }, "Del som tekst"))));
  const ins = T.innsikter(logg(tr), { iDag: iDag(), trinn: tr });
  if (ins.length) rot.append(h("section", { class: "card", "aria-labelledby": "mk-i" }, h("h2", { id: "mk-i", tekst: "Innsikt" }), ins.map(x => h("div", { class: "anb" }, h("p", { tekst: x.tekst }), h("p", { class: "small mut", tekst: x.grunnlag + " · tryggleik: " + x.tryggleik }),
    x.handling ? h("button", { type: "button", class: "btn sm sec", onclick: () => x.handling.typeId ? startOkt("oppgavetype", { typar: [x.handling.typeId], tittel: L.namnAv(x.handling.typeId) }) : x.handling.kapittel ? gaaTil("kapittel", x.handling.kapittel) : gaaTil(x.handling.skjerm) }, x.handling.tekst) : null))));
  // Kvantitativt
  rot.append(h("section", { class: "card", "aria-labelledby": "mk-t" }, h("h2", { id: "mk-t", tekst: "Tal" }),
    h("div", { class: "stats" }, statBoks(k.mengd.svar, "oppgåver"), statBoks(k.mengd.aktiveDagar, "aktive dagar"), statBoks(PROS(k.dekning.del), "dekning av pensum")),
    h("details", { class: "rv" }, h("summary", null, h("span", { tekst: "Detaljar" })),
      h("ul", { class: "tips" }, h("li", { tekst: "Mengd: " + k.mengd.svar + " oppgåver, " + k.mengd.aktiveDagar + (k.mengd.aktiveDagar === 1 ? " aktiv dag" : " aktive dagar") + "." }),
        h("li", { tekst: "Treffsikkerheit: " + PROS(k.treff.forste) + " rett på første forsøk, " + PROS(k.treff.andre) + " på andre." }),
        h("li", { tekst: "Fleirval: " + PROS(k.treff.fleirval) + " rett (" + k.treff.nFleirval + " svar). Fritekst: " + PROS(k.treff.fritekst) + " rett (" + k.treff.nFritekst + " svar)." }),
        h("li", { tekst: "Kunnskapsindeks (intern indikator): " + (k.indeks == null ? "–" : Math.round(100 * k.indeks)) + (k.usikker ? ". Usikker: lite grunnlag." : ".") }),
        h("li", { tekst: "Dekning: " + k.dekning.prova + " av " + k.dekning.typar + " oppgåvetypar prøvde." })),
      h("h3", { tekst: "Utvikling dei siste åtte vekene" }), blokkDom({ t: "tabell", hovud: ["Veke", "Svar", "Rett"], rader: k.utvikling.map(u => [u.veke === 0 ? "denne" : u.veke, u.svar, u.rett]) }),
      ),
    h("details", { class: "rv" }, h("summary", null, h("span", { tekst: "Status per kapittel" })), k.kapittel.map(c => h("div", { class: "srow" }, h("span", { class: "grow", tekst: c.n + " (" + c.svar + " svar)" }), merke(c.status))))));
  // Kvalitativt
  const KAT = [["sit", "Dette sit", "Typar med god og stabil dokumentasjon."], ["oppover", "På veg opp", "Svara i det siste er betre enn før."], ["ovMeir", "Øv meir på", "Grunnlaget er usikkert eller svakt."], ["repeter", "Repeter snart", "Det er ei stund sidan du øvde."], ["uprovd", "Dette har du ikkje prøvd enno", "Uprøvd er ikkje det same som at du ikkje kan det."]];
  rot.append(h("section", { class: "card", "aria-labelledby": "mk-k" }, h("h2", { id: "mk-k", tekst: "Oppgåvetypar" }), KAT.map(([id, t, f]) => h("details", { class: "rv" }, h("summary", null, h("span", { tekst: t }), h("small", { tekst: String(k.kategori[id].length) })), h("p", { class: "small mut", tekst: f }),
    k.kategori[id].slice(0, 30).map(x => h("div", { class: "srow" }, h("span", { class: "grow" }, h("span", { tekst: x.namn }), x.anbefaling ? h("small", { class: "mut", tekst: " · " + x.anbefaling }) : null), (M.harVanske(tr, x.id) || T.erKladdtype(tr, x.id)) ? h("button", { type: "button", class: "btn sm sec", "aria-label": "Øv på " + x.namn, onclick: () => startOkt("oppgavetype", { typar: [x.id], kapittel: x.kapittel, tittel: x.namn }) }, "Øv") : null))))));
  rot.append(h("p", { class: "c" }, h("button", { type: "button", class: "lnk", onclick: () => gaaTil("omappen") }, "Om appen"), h("button", { type: "button", class: "lnk", onclick: () => gaaTil("regelbok") }, "Regelboka")));
}
function statBoks(v, t) { return h("div", { class: "st" }, h("b", { tekst: String(v) }), h("small", { tekst: t })); }
function maalKort(m) {
  const vurd = m.vurderbar === "ja" ? "direkte" : m.vurderbar === "delvis" ? "delvis" : m.vurderbar === "nei" ? "ikkje vurderbart i appen" : "utan oppgåver";
  const ovTypar = (m.typar || []).filter(t => M.harVanske(trinn(), t.id) || T.erKladdtype(trinn(), t.id)); /* v9.1 (4c2): kladdtypar kan òg øvast frå Min kunnskap (Øv meir) */ /* v9.0 (2c): berre typar som finst på ei vanskegrad */
  return h("details", { class: "rv maal" }, h("summary", null, h("span", { class: "grow" }, h("span", { tekst: (m.tema || m.id) }), m.mestOvd ? h("small", { class: "mut mestovd", tekst: " · Mest øvd på: " + m.mestOvd }) : null), merke(m.status)),
    h("p", { class: "small", tekst: "«" + m.tekst + "» (etter " + m.etterTrinn + ". trinn)" }), h("p", { class: "small mut opphav", tekst: L.OPPHAV_MERKNAD[(L.maalAv(m.id) || {}).opphav] || "" }), h("p", { class: "small mut", tekst: "Appen kan vurdere målet: " + vurd + "." + (m.grunngjeving ? " " + m.grunngjeving : "") }),
    m.skaar != null ? h("p", { class: "small", tekst: "Intern skår " + Math.round(100 * m.skaar) + " (spenn " + Math.round(100 * m.spenn[0]) + "–" + Math.round(100 * m.spenn[1]) + "). Grunnlag: " + m.n + " svar på " + m.dagar + " dagar, " + m.fleirval + " fleirval og " + m.fritekst + " fritekst" + (m.hjelp ? ", " + m.hjelp + " med hint eller løysing" : "") + (m.trend != null ? ", trend " + (m.trend > 0.05 ? "opp" : m.trend < -0.05 ? "ned" : "stabil") : "") + "." }) : m.n ? h("p", { class: "small", tekst: "For lite grunnlag for skår (" + m.n + " svar)." }) : null,
    m.typar && m.typar.length ? h("p", { class: "small mut", tekst: "Typar: " + m.typar.slice(0, 6).map(t => t.namn + (t.vekt < 1 ? " (delvis)" : "")).join(", ") + (m.typar.length > 6 ? " …" : "") }) : null,
    m.neste ? h("p", { class: "small", tekst: "Neste steg: " + m.neste }) : null,
    ovTypar.length ? h("button", { type: "button", class: "btn sm sec", onclick: () => startOkt("maalretta", { typar: ovTypar.map(t => t.id), tittel: m.tema }) }, "Øv på målet") : null,
    h("button", { type: "button", class: "lnk", onclick: () => gaaTil("omappen") }, "Om læreplanen"));
}
function delTekst(k, mo, tr) {
  const t = [APPTITTEL + " – status, " + L.trinnTekst(tr), "Oppgåver: " + k.mengd.svar + ", aktive dagar: " + k.mengd.aktiveDagar, "Rett på første forsøk: " + PROS(k.treff.forste), "Mål med minst «Under utvikling»: " + mo.samla.minstUtvikling + " av " + mo.samla.vurderbare, "Dette er interne indikatorar frå appen og ikkje ei vurdering."].join("\n");
  (navigator.share ? navigator.share({ text: t }).catch(() => {}) : (navigator.clipboard ? navigator.clipboard.writeText(t).then(() => toast("Kopiert.")).catch(() => {}) : null));
}

// ===== MODUL: js/ui/rapport.js =====
/** Eksportdialog: namn i rapporten gjeld berre denne rapporten og blir ikkje lagra. */
function eksportDialog() {
  const p = profil(), forrige = document.activeElement;
  const inp = h("input", { id: "r-namn", class: "inp", type: "text", maxlength: "80", autocomplete: "off" }); inp.value = (p && p.namn) || "";
  const chk = h("input", { type: "checkbox", id: "r-med" }); chk.checked = !!(p && p.namn);
  const d = h("dialog", { class: "dlg", "aria-labelledby": "r-h" }, h("h2", { id: "r-h", tekst: "Lag rapport" }),
    h("div", { class: "felt" }, h("label", { for: "r-namn", tekst: "Namn i rapporten" }), inp),
    h("div", { class: "row" }, chk, h("label", { for: "r-med", tekst: "Ta med namn" })),
    h("p", { class: "small mut", tekst: "Endringar her gjeld berre denne rapporten og blir ikkje lagra." }),
    h("div", { class: "actions" }, h("button", { type: "button", class: "btn ghost", onclick: () => lukk(false) }, "Avbryt"), h("button", { type: "button", class: "btn", id: "r-lag", onclick: () => lukk(true) }, "Lag rapport")));
  function lukk(ok) { const v = { medNamn: chk.checked, namn: T.normaliserNamn(inp.value).namn }; if (d.open) d.close(); d.remove(); if (!ok) { if (forrige && forrige.focus) forrige.focus(); return; } A.rapportVal = v; gaaTil("rapport"); }
  d.addEventListener("cancel", e => { e.preventDefault(); lukk(false); });
  document.body.appendChild(d); d.showModal(); inp.focus();
}
/** Rapport som strukturerte seksjonar frå rapportObjekt (same tal som skjermen). */
export function rapportSeksjonar(R, trinn) {
  const s = [], f = R.forside, er10 = trinn === 10, P = tekst => ({ t: "p", tekst }), LI = punkt => ({ t: "liste", punkt }), TB = (hovud, rader) => ({ t: "tabell", hovud, rader });
  const k = R.samandrag.nokkeltal;
  /* v9.0 (2c, AK18): rapporten opnar med måloppnåing per kompetansemål */
  s.push({ id: "maal", tittel: "Måloppnåing mot kompetansemåla etter " + trinn + ". trinn", blokker: [P(R.maal.avgrensing), TB(["Mål", "Status", "Skår", "Grunnlag", "Vurderbart", "Mest øvd på"], R.maal.maal.map(m => [m.tema || m.id, m.status, m.skaar == null ? "–" : Math.round(100 * m.skaar) + " (" + Math.round(100 * m.spenn[0]) + "–" + Math.round(100 * m.spenn[1]) + ")", m.n + " svar" + (m.hjelp ? " (" + m.hjelp + " med hint eller løysing)" : ""), m.vurderbar || "–", m.mestOvd || "–"])), P("Alle svar på trinnet tel, uansett vanskegrad. Høgaste status krev rette svar på vanskegrad B eller C."),
    ...T.repetisjonTrinn(trinn).map(rt => { const rm = R.maal.repetisjon.filter(m => m.etterTrinn === rt); return rm.length ? TB(["Repetisjon frå " + rt + ". trinn", "Status"], rm.map(m => [m.tekst, m.status])) : null; }), LI(R.maal.maal.map(m => m.id + ": " + m.tekst))].filter(Boolean) });
  s.push({ id: "samandrag", tittel: "Samandrag og nøkkeltal", blokker: [P(R.samandrag.tekst), TB(["Nøkkeltal", "Verdi"], [["Oppgåver", k.mengd.svar], ["Aktive dagar", k.mengd.aktiveDagar], ["Rett på første forsøk", PROS(k.treff.forste)], ["Dekning av pensum", PROS(k.dekning.del)], ["Kunnskapsindeks (intern indikator)", k.indeks == null ? "–" : Math.round(100 * k.indeks)]]), P("Mengd, treffsikkerheit, kompetanse og dekning er ulike ting. Kunnskapsindeksen er usikker når grunnlaget er lite.")] });
  s.push({ id: "innsikt", tittel: "Innsikt", blokker: R.innsikt.length ? R.innsikt.map(x => P(x.tekst + " (" + x.grunnlag + ")")) : [P("Ikkje nok grunnlag for innsikt enno.")] });
  s.push({ id: "kapittel", tittel: "Kompetanse per tema og kapittel", blokker: [TB(["Kapittel", "Status", "Svar"], R.kapittel.map(c => [c.n, c.status, c.svar])), TB(["Tema", "Mål"], Object.keys(R.maal.tema).map(t => [t, R.maal.tema[t].join(", ")]))] });
  const kat = R.typar, nm = a => a.length ? a.slice(0, 25).map(x => x.namn).join(", ") + (a.length > 25 ? " …" : "") : "Ingen.";
  s.push({ id: "typar", tittel: "Oppgåvetypar", blokker: [TB(["Gruppe", "Typar"], [["Dette sit", nm(kat.sit)], ["På veg opp", nm(kat.oppover)], ["Øv meir på", nm(kat.ovMeir)], ["Repeter snart", nm(kat.repeter)], ["Ikkje prøvd enno", kat.uprovd.length + " typar"], ["Mine feil", R.mineFeil.length ? R.mineFeil.map(x => x.namn + " (" + x.tal + ")").join(", ") : "Ingen."]])] });
  s.push({ id: "format", tittel: "Fleirval og fritekst", blokker: [TB(["Format", "Rett", "Svar"], [["Fleirval", PROS(R.format.fleirval), R.format.nFleirval], ["Fritekst", PROS(R.format.fritekst), R.format.nFritekst]]), P("Eit rett fleirvalssvar dokumenterer mindre enn eit rett fritekstsvar.")] });
  const FK = { forteikn: "Forteikn", komma: "Komma", avrunding: "Avrunding", parentes: "Parentesar", brok: "Brøk", prosent: "Prosent", eining: "Einingar", rekkjefolgje: "Rekkjefølgje", formel: "Formlar" };
  s.push({ id: "feil", tittel: "Typiske feil med tips", blokker: R.typiskeFeil.length ? [TB(["Feilkategori", "Tal", "Tips"], R.typiskeFeil.slice(0, 6).map(x => [FK[x.kategori] || x.kategori, x.tal, ((X.tipsFor(trinn).find(t => t.feilkategori === x.kategori && (trinn !== 7 || L.kapittelFor(7).some(c => c.id === t.kapittel))) || {}).tekst || "").replace(/\{namn\}/g, "")]))] : [P("Ingen typiske feil er observerte.")] });
  s.push({ id: "utvikling", tittel: "Utvikling", blokker: [TB(["Veke", "Svar", "Rett"], R.utvikling.map(u => [u.veke === 0 ? "denne" : u.veke, u.svar, u.rett]))] });
  s.push({ id: "neste", tittel: "Neste steg", blokker: [R.nesteSteg.length ? LI(R.nesteSteg) : P("Øv litt, så kjem det forslag.")] });
  s.push({ id: "metode", tittel: "Slik er tala rekna ut", blokker: X.regelbok().filter(r => ["vekt", "skaar", "status", "maal", "gjette", "adaptiv", "streak"].indexOf(r.id) >= 0).map(r => P(r.tittel + ": " + r.formel + ". Parametrar: " + r.parameterverdiar.map(([a, b]) => a.split(".").slice(-1)[0] + " = " + (Array.isArray(b) ? b.join("/") : b)).join(", ") + ". Døme: " + r.dome.inn + " → " + r.dome.ut + ".")) });
  s.push({ id: "personvern", tittel: "Metode, avgrensingar og personvern", blokker: [P("Alle tal er interne indikatorar frå appen og startverdiar som ikkje er kalibrerte mot elevdata. Rapporten er ikkje ei vurdering."), P("Alt er lagra berre på eininga. Namn er berre med når du har valt det. PDF-en er ikkje merka for skjermlesar, og metadata kan ikkje kontrollerast frå appen.")] });
  s.push({ id: "vilkaar", tittel: X.VILKAAR_TITTEL, blokker: [P(X.VILKAAR_KORT)] });
  return s;
}
function rapportSkjerm(rot) {
  const tr = trinn(), v = A.rapportVal || { medNamn: false, namn: "" }, R = T.rapportObjekt(A.S, profil(), tr, iDag(), v), f = R.forside;
  rot.append(topp("Rapport", { tilbake: true }));
  rot.append(h("div", { class: "card noprint" }, h("p", { class: "small", tekst: "Trykk «Lagre som PDF» og vel «Lagre som PDF» som skrivar." }), h("button", { type: "button", class: "btn", id: "lagre-pdf", onclick: () => { toast("Vel «Lagre som PDF» som skrivar."); setTimeout(() => window.print(), 50); } }, "Lagre som PDF")));
  const forside = h("section", { class: "card rapp-forside", id: "r-forside" }, h("h2", { class: "rapp-tittel", tekst: f.tittel }),
    f.namn ? h("p", { tekst: T.medNamn("Namn: {namn}", "rapportforside", { namn: f.namn }, { namn: true }) }) : null,
    h("p", { tekst: "Trinn: " + L.trinnTekst(f.trinn) }), h("p", { tekst: "Dato: " + T.visDato(f.dato) + ". Versjon " + f.versjon + "." }),
    h("p", { tekst: "Læreplan: " + f.laereplan.kode + " (" + (f.laereplan.verifisert === true ? "kontrollert" : "delvis kontrollert") + " " + T.visDato(f.laereplan.hentaDato) + ")." }),
    h("p", { tekst: "Datagrunnlag: " + f.grunnlag.svar + " svar, " + f.grunnlag.aktiveDagar + (f.grunnlag.aktiveDagar === 1 ? " aktiv dag" : " aktive dagar") + "." }));
  rot.append(h("div", { class: "rapport" }, forside, ...seksjonar(rapportSeksjonar(R, tr), { prefiks: "r-", alleOpne: true }),
    h("section", { class: "card vedlegg", id: "r-vedlegg" }, h("h2", { tekst: "Vedlegg A: Om appen" }), ...seksjonar(X.omAppen(tr), { prefiks: "rv-", alleOpne: true }))));
}
