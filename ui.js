// SPDX-License-Identifier: MIT
// Innhald: js/ui/dom.js (trygge DOM-hjelparar), js/ui/app.js (tilstand, navigasjon, botnmeny), js/ui/heim.js,
//          js/ui/velkomst.js, js/ui/innstillingar.js, js/ui/kopi.js, js/ui/sider.js (Om appen, vilkår, plasshaldarar),
//          js/ui/trygghtml.js, js/ui/tastatur.js, js/ui/kladd.js, js/ui/sveip.js, js/ui/ovmeir.js, js/ui/prove.js, js/ui/minefeil.js, js/ui/ovingsark.js (PROMPT 3),
//          js/ui/blokker.js, js/ui/omappen.js, js/ui/plan.js, js/ui/kunnskap.js, js/ui/rapport.js (PROMPT 4)
// Elevdata blir alltid sette inn med textContent, aldri som HTML. Namn blir aldri skrive til URL, history.state,
// document.title, konsoll eller filnamn. Ingen sideeffektar på toppnivå: start() blir kalla frå main.js.
import * as T from "./tilstand.js";
import * as L from "./lareplan.js";
import * as X from "./tekst.js";
import { OPPGAVEMENGD, JURIDISK, PROFIL, TRINN } from "./config.js";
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
  tilbake: "M15 5l-7 7 7 7"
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
const A = { lager: null, modus: "lokal", S: null, skjerm: "heim", skjermArg: null, rot: null, nav: null, startar: false };
const HOVUD = [["heim", "Heim", ikon.heim], ["sveip", "Mattesveip", ikon.sveip], ["ovmeir", "Øv meir", ikon.ovmeir], ["kunnskap", "Min kunnskap", ikon.kunnskap]];
export function tilstand() { return A; }
function profil() { return T.hentProfil(A.lager); }
function iDag() { return T.idag(); }
function lagre() { const r = T.lagreV7(A.lager, A.S); if (r.ok) A.S = r.S; else toast("Klarte ikkje å lagre. Lagringsplassen kan vere full."); return r.ok; }
function trinn() { const p = profil(); return (p && p.trinn) || TRINN.standard; }
function brukUtsjaanad() {
  const th = A.S.theme, mork = th === "dark" || (th === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", mork ? "dark" : "light");
  document.documentElement.style.setProperty("--fs", String(A.S.fs || 1));
  document.title = "Matematikk som gir meining"; // fast: aldri namn i tittelen
}

/** Oppstart: lagring, migrering, profil for oppgraderte brukarar. Kallast éin gong frå main.js. */
export function start(rot, nav, opts) {
  opts = opts || {};
  let kandidat = null; try { kandidat = window.localStorage; } catch (e) { kandidat = null; }
  const L0 = T.lagLager(kandidat); A.lager = L0.lager; A.modus = L0.modus;
  A.rot = rot; A.nav = nav;
  A.S = T.lastV7(A.lager);
  T.oppgraderProfil(A.lager, A.S, iDag());
  T.startMilepael(A.lager);
  T.migrerSett(A.lager);
  if (T.lesJsonTrygt(A.lager, T.NOKKEL) || A.S.log.length) lagre();
  brukUtsjaanad();
  if (window.matchMedia) { const mq = matchMedia("(prefers-color-scheme: dark)"); mq.addEventListener && mq.addEventListener("change", brukUtsjaanad); }
  window.addEventListener("storage", e => {
    if (!e.key || e.key.indexOf("matte.") !== 0) return;
    if (e.key === T.NOKKEL) A.S = T.lastV7(A.lager);
    if (A.skjerm === "velkomst") { const p = profil(); if (p && p.velkomstFerdig) { gaaTil("heim", null, true); toast("Profilen vart oppretta i ei anna fane."); } return; }
    if (e.key === T.NOKKEL_UTKAST) return;
    brukUtsjaanad(); if (["sveip", "okt", "prove"].indexOf(A.skjerm) < 0) teikn(false); // ikkje avbryt ei økt
  });
  document.addEventListener("keydown", tastSveip);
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
  const rot = A.rot; rot.replaceChildren();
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
function topp(tittel, opts) {
  opts = opts || {};
  return h("header", { class: "top" },
    opts.tilbake ? h("button", { type: "button", class: "ib", "aria-label": "Tilbake", onclick: () => history.back() }, svgIkon(ikon.tilbake)) : null,
    h("h1", { class: opts.stor ? "hello" : null, tekst: tittel }),
    opts.utanTannhjul ? null : h("button", { type: "button", class: "ib", "aria-label": "Innstillingar", onclick: () => gaaTil("innstillingar") }, svgIkon(ikon.tannhjul)));
}

// ===== MODUL: js/ui/heim.js =====
function svarIDag() { const d = iDag(); return A.S.log.filter(e => T.isoAvLokal(new Date(e.t)) === d).length; }
function heim(rot) {
  const p = profil(), vis = A.S.vis, tr = trinn();
  rot.append(topp("Matematikk som gir meining", { stor: false }));
  const intro = h("section", { class: "card hero", "aria-labelledby": "helsing" },
    h("span", { class: "hi", "aria-hidden": "true", tekst: "👋" }),
    h("div", { class: "grow" },
      h("h2", { id: "helsing", tekst: T.helsing(p, vis, L.klassingTekst(tr)).replace(/ 👋$/, "") }),
      h("p", { tekst: "Her øver du på matematikk i ditt eige tempo. Små økter kvar dag gir god framgang over tid." })));
  rot.append(intro);
  if (T.visProfilkort(p) && !A.kortSkjult) rot.append(h("section", { class: "card callout", "aria-labelledby": "pk-h" },
    h("h2", { id: "pk-h", tekst: "Fullfør profilen din" }),
    h("p", { class: "small", tekst: "Du kan leggje inn namn og datoar for tentamen og eksamen. Alt er valfritt og blir berre lagra på denne eininga." }),
    h("div", { class: "actions" },
      h("button", { type: "button", class: "btn sm", onclick: () => gaaTil("innstillingar") }, "Opne profil"),
      h("button", { type: "button", class: "btn sm ghost", onclick: () => { const q = profil(); q.kortLukka = (q.kortLukka || 0) + 1; A.kortSkjult = true; T.skrivJson(A.lager, T.NOKKEL_PROFIL, q); teikn(false); kunngjer("Kortet er lukka."); } }, "Lukk"))));
  const n = Math.min(svarIDag(), 999), mal = OPPGAVEMENGD.dagsmaal, dr = T.dagRekkje(A.S);
  rot.append(h("section", { class: "card", "aria-labelledby": "st-h" },
    h("h2", { id: "st-h", tekst: "I dag" }),
    h("p", { tekst: Math.min(n, mal) + " av " + mal + " i dag" }),
    h("div", { class: "bar", role: "progressbar", "aria-label": "Dagsmål", "aria-valuemin": "0", "aria-valuemax": String(mal), "aria-valuenow": String(Math.min(n, mal)) }, h("i", { style: "width:" + Math.round(100 * Math.min(n, mal) / mal) + "%" })),
    vis.rekkje && dr.cur >= 2 ? h("p", { class: "small" }, h("span", { class: "fire", tekst: "🔥 " + dr.cur + " dagar på rad" })) : null,
    h("button", { type: "button", class: "btn full", onclick: () => gaaTil("sveip") }, "Opne Mattesveip")));
  if (tr === 10 && vis.nedteljing !== false) { const nd = T.nesteDato(p, iDag()); if (nd) rot.append(h("p", { class: "card small nedteljing" }, h("span", { tekst: T.nedteljingTekst(nd) + ". " }), h("button", { type: "button", class: "lnk", onclick: () => gaaTil("motprove") }, "Sjå planen"))); }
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
    trinn: L.trinnOpna(+o.trinn) ? +o.trinn : null, tentamen: Array.isArray(o.tentamen) ? o.tentamen.filter(t => t && typeof t === "object").slice(0, PROFIL.tentamenMaks) : null,
    eksamen: typeof o.eksamen === "string" ? o.eksamen : "", veitIkkje: o.veitIkkje === true };
}
function lagreUtkast(u) { T.skrivJson(A.lager, T.NOKKEL_UTKAST, u); }
function stegListe(u) { return u.trinn === 7 ? [2, 3, 5] : [2, 3, 4, 5]; }
function forrigeSteg(u) { if (u.steg === 6) return 1; if (u.steg <= 2) return 1; const l = stegListe(u), i = l.indexOf(u.steg); return i > 0 ? l[i - 1] : 1; }
function nesteSteg(u) { const l = stegListe(u), i = l.indexOf(u.steg); return l[Math.min(l.length - 1, i + 1)]; }
function standardTentamen() { return [{ id: T.nyDatoId(), type: "haust", dato: "" }, { id: T.nyDatoId(), type: "var", dato: "" }]; }
function datoFelt(id, etikett, verdi, onEndra, feil) {
  const inp = h("input", { id, class: "inp", type: "date", inputmode: "numeric", autocomplete: "off", "aria-invalid": feil ? "true" : null, "aria-describedby": id + "-h" + (feil ? " " + id + "-f" : "") });
  if (inp.type !== "date") inp.setAttribute("placeholder", "dd.mm.åååå"); // reserve: tekstfelt
  inp.value = inp.type === "date" ? (T.tolkDato(verdi) || "") : (T.tolkDato(verdi) ? T.visDato(T.tolkDato(verdi)) : (verdi || ""));
  inp.addEventListener("change", () => onEndra(inp.value)); inp.addEventListener("input", () => onEndra(inp.value));
  inp.addEventListener("focus", () => synleggjer(inp));
  return h("div", { class: "felt" }, h("label", { for: id, tekst: etikett }), inp,
    h("small", { id: id + "-h", class: "mut", tekst: "Skriv dato, til dømes 14.11.2026." }),
    feil ? h("p", { id: id + "-f", class: "fb bad small", tekst: feil }) : null);
}
/** Held feltet synleg over skjermtastaturet (visualViewport). */
function synleggjer(el) {
  const vv = window.visualViewport; if (!vv) return;
  const k = () => { const r = el.getBoundingClientRect(); if (r.bottom > vv.height - 8 || r.top < 0) el.scrollIntoView({ block: "center" }); };
  vv.addEventListener("resize", k, { once: true }); setTimeout(k, 350);
}
let velkomstFeil = null, startar = false;
function velkomst(rot) {
  const u = utkast(); if (u.tentamen === null) u.tentamen = standardTentamen();
  const total = stegListe(u).length + 1, nr = u.steg === 1 || u.steg === 6 ? null : stegListe(u).indexOf(u.steg) + 2;
  const wrap = h("div", { class: "velkomst" });
  const tilbake = () => { u.steg = forrigeSteg(u); velkomstFeil = null; lagreUtkast(u); teikn(true); };
  const vidare = s => { u.steg = s; velkomstFeil = null; lagreUtkast(u); teikn(true); kunngjer(nr ? "Steg " + (stegListe(u).indexOf(s) + 2) + " av " + total : ""); };
  if (nr) wrap.append(h("p", { class: "steg small", tekst: "Steg " + nr + " av " + total }), h("div", { class: "bar", "aria-hidden": "true" }, h("i", { style: "width:" + Math.round(100 * nr / total) + "%" })));
  if (u.steg === 1) {
    wrap.append(h("h1", { tekst: "Velkomen til Matematikk som gir meining" }),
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
    const sju = L.trinnOpna(7);
    const val = t => h("button", { type: "button", class: "valg" + (u.trinn === t ? " sel" : ""), "aria-pressed": u.trinn === t ? "true" : "false", onclick: () => { u.trinn = t; lagreUtkast(u); teikn(false); document.getElementById("v-trinn-" + t).focus(); }, id: "v-trinn-" + t },
      h("b", { tekst: L.trinnTekst(t) }), h("small", { tekst: t === 10 ? "Med tentamen og eksamen" : "Grunnleggjande matematikk" }));
    wrap.append(h("h1", { id: "v-trinn-h", tekst: "Kva trinn går du på?" }),
      h("div", { class: "choice", role: "group", "aria-labelledby": "v-trinn-h" }, sju ? val(7) : null, val(10)),
      sju ? null : h("p", { class: "small mut", tekst: "7. trinn er ikkje klart enno. Det kjem i ein seinare versjon." }),
      h("div", { class: "actions" },
        h("button", { type: "button", class: "btn ghost", onclick: tilbake }, "Tilbake"),
        h("button", { type: "button", class: "btn", disabled: !u.trinn, "aria-disabled": u.trinn ? null : "true", onclick: () => { if (u.trinn) vidare(nesteSteg(u)); } }, "Neste")));
  } else if (u.steg === 4) {
    const feil = velkomstFeil || [], fFor = id => (feil.find(f => f.id === id) || {}).tekst, eksF = (feil.find(f => f.felt === "eksamen") || {}).tekst;
    const TYPE = { haust: "Hausttentamen", var: "Vårtentamen", anna: "Anna tentamen" };
    const rader = u.tentamen.map((t, i) => h("div", { class: "datorad" },
      h("div", { class: "row" },
        h("label", { class: "sr-only", for: "v-tt-" + t.id, tekst: "Type tentamen " + (i + 1) }),
        h("select", { id: "v-tt-" + t.id, class: "inp sel", onchange: e => { t.type = e.target.value; lagreUtkast(u); } },
          ["haust", "var", "anna"].map(k => h("option", { value: k, selected: t.type === k ? true : null, tekst: TYPE[k] }))),
        h("button", { type: "button", class: "lnk", "aria-label": "Fjern " + TYPE[t.type].toLowerCase(), onclick: () => { u.tentamen.splice(i, 1); lagreUtkast(u); teikn(false); kunngjer("Rada er fjerna."); } }, "Fjern")),
      datoFelt("v-td-" + t.id, "Dato", t.dato, v => { t.dato = v; lagreUtkast(u); }, fFor(t.id))));
    wrap.append(h("h1", { tekst: "Når har du tentamen og eksamen?" }),
      h("p", { class: "small", tekst: "Valfritt. Datoane blir brukte til nedteljing og plan. Du kan endre dei seinare." }),
      ...rader,
      u.tentamen.length < PROFIL.tentamenMaks ? h("button", { type: "button", class: "btn sec sm", onclick: () => { u.tentamen.push({ id: T.nyDatoId(), type: "anna", dato: "" }); lagreUtkast(u); teikn(false); } }, "Legg til tentamen") : null,
      datoFelt("v-eks", "Eksamensdato", u.eksamen, v => { u.eksamen = v; lagreUtkast(u); }, eksF),
      h("div", { class: "actions" },
        h("button", { type: "button", class: "btn ghost", onclick: tilbake }, "Tilbake"),
        h("button", { type: "button", class: "btn ghost", onclick: () => { u.tentamen = []; u.eksamen = ""; u.veitIkkje = true; vidare(5); } }, "Eg veit ikkje enno"),
        h("button", { type: "button", class: "btn", onclick: () => {
          const tent = u.tentamen.filter(t => String(t.dato || "").trim()).map(t => ({ id: t.id, type: t.type, dato: T.tolkDato(t.dato) || t.dato }));
          const f = T.validerDatoar({ tentamen: tent, eksamen: String(u.eksamen || "").trim() ? (T.tolkDato(u.eksamen) || u.eksamen) : null }, iDag());
          if (f.length) { velkomstFeil = f; teikn(false); const forste = wrap.isConnected ? document.querySelector("[aria-invalid=true]") : null; if (forste) forste.focus(); kunngjer(f[0].tekst); return; }
          u.veitIkkje = false; vidare(5); } }, "Neste")));
  } else if (u.steg === 5) {
    const nn = T.normaliserNamn(u.namn).namn, tent = (u.tentamen || []).filter(t => T.tolkDato(t.dato)), eks = T.tolkDato(u.eksamen);
    const rad = (k, v, steg) => h("div", { class: "res" }, h("span", null, h("b", { tekst: k }), h("br"), h("span", { tekst: v })), h("button", { type: "button", class: "lnk", "aria-label": "Endre " + k.toLowerCase(), onclick: () => vidare(steg) }, "Endre"));
    const merk = u.trinn === 10 ? T.datoMerknader({ tentamen: tent, eksamen: eks }, iDag()) : [];
    wrap.append(h("h1", { tekst: "Klar til å starte" }),
      h("div", { class: "card" },
        rad("Namn", nn || "Ikkje oppgitt", 2), rad("Klassetrinn", L.trinnTekst(u.trinn), 3),
        u.trinn === 10 ? rad("Datoar", tent.length || eks ? tent.map(t => T.visDato(T.tolkDato(t.dato))).concat(eks ? ["eksamen " + T.visDato(eks)] : []).join(", ") : "Ikkje oppgitt", 4) : null),
      merk.map(m => h("p", { class: "fb info small", tekst: m })),
      h("div", { class: "actions" },
        h("button", { type: "button", class: "btn ghost", onclick: tilbake }, "Tilbake"),
        h("button", { type: "button", class: "btn", id: "v-start", onclick: e => {
          if (startar) return; startar = true; e.currentTarget.disabled = true; // dobbelttrykk lagrar ikkje to gonger
          const r = T.fullforVelkomst(A.lager, { namn: nn, trinn: u.trinn, tentamen: u.trinn === 10 ? tent.map(t => ({ id: t.id, type: t.type, dato: T.tolkDato(t.dato) })) : [], eksamen: u.trinn === 10 ? eks : null }, iDag());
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
  const lag = () => T.lagKopi(A.S, p, { dato: iDag(), medNamn, milepael: T.lesJsonTrygt(A.lager, T.NOKKEL_MILEPAEL) });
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
        h("li", { tekst: i.svar + " svar, " + i.prover + " prøver, " + i.dagar + " øvingsdagar" }),
        h("li", { tekst: "Trinn: " + (i.trinn ? L.trinnTekst(i.trinn) : "ikkje oppgitt (blir 10. trinn)") }),
        h("li", { tekst: "Datoar: " + i.datoar }),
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
  const sju = L.trinnOpna(7), tr = p.trinn || 10;
  const trinnVal = t => h("button", { type: "button", class: "valg sm" + (tr === t ? " sel" : ""), "aria-pressed": tr === t ? "true" : "false", onclick: async () => {
    if (t === tr) return;
    if (t === 7 && !(await stadfest("Byte til 7. trinn?", "Datoar for tentamen og eksamen blir ståande lagra, men blir ikkje viste eller brukte på 7. trinn.", "Byt trinn", "Avbryt"))) return;
    if (lagraP({ trinn: t }) === true) { A.okt = null; T.skrivJson(A.lager, T.NOKKEL_MILEPAEL, T.stillMilepael(T.reinsMilepael(T.lesJsonTrygt(A.lager, T.NOKKEL_MILEPAEL)))); teikn(false); if (t === 10) toast("Du kan leggje inn datoar for tentamen og eksamen under Profil."); } } }, L.trinnTekst(t));
  const profilKort = h("section", { class: "card", "aria-labelledby": "s-profil" }, h("h2", { id: "s-profil", tekst: "Profil" }),
    h("div", { class: "felt" }, h("label", { for: "p-namn", tekst: "Namn (valfritt)" }), namnInp, h("small", { id: "p-namn-h", class: "mut", tekst: "Blir berre lagra på denne eininga." })),
    h("h3", { id: "p-trinn-h", tekst: "Klassetrinn" }), h("div", { class: "choice", role: "group", "aria-labelledby": "p-trinn-h" }, sju ? trinnVal(7) : null, trinnVal(10)),
    sju ? null : h("p", { class: "small mut", tekst: "7. trinn er ikkje klart enno." }));
  if (tr === 10) {
    const TYPE = { haust: "Hausttentamen", var: "Vårtentamen", anna: "Anna tentamen" };
    const ad = T.aktiveDatoar(p, iDag());
    profilKort.append(h("h3", { tekst: "Datoar" }));
    ad.tentamen.forEach(t => profilKort.append(h("div", { class: "res" }, h("span", { tekst: TYPE[t.type] + ": " + T.visDato(t.dato) + (t.passert ? " (passert)" : "") }),
      h("button", { type: "button", class: "lnk", "aria-label": "Fjern " + TYPE[t.type].toLowerCase() + " " + T.visDato(t.dato), onclick: () => { if (lagraP({ tentamen: p.tentamen.filter(x => x.id !== t.id) }) === true) teikn(false); } }, "Fjern"))));
    if (ad.eksamen) profilKort.append(h("div", { class: "res" }, h("span", { tekst: "Eksamen: " + T.visDato(ad.eksamen.dato) }), h("button", { type: "button", class: "lnk", "aria-label": "Fjern eksamensdato", onclick: () => { if (lagraP({ eksamen: null }) === true) teikn(false); } }, "Fjern")));
    if (p.tentamen.length < PROFIL.tentamenMaks) {
      let type = "anna", dato = "";
      profilKort.append(h("div", { class: "datorad" },
        h("label", { for: "p-nytype", tekst: "Ny tentamen" }),
        h("select", { id: "p-nytype", class: "inp sel", onchange: e => { type = e.target.value; } }, ["anna", "haust", "var"].map(k => h("option", { value: k, tekst: TYPE[k] }))),
        datoFelt("p-nydato", "Dato", "", v => { dato = v; }),
        h("button", { type: "button", class: "btn sm sec", onclick: () => { const d = T.tolkDato(dato); if (!d) { toast("Datoen finst ikkje. Skriv til dømes 14.11.2026."); return; } if (lagraP({ tentamen: p.tentamen.concat([{ id: T.nyDatoId(), type, dato: d }]) }) === true) teikn(false); } }, "Legg til tentamen")));
    }
    if (!ad.eksamen) { let ed = ""; profilKort.append(datoFelt("p-eks", "Eksamensdato", "", v => { ed = v; }), h("button", { type: "button", class: "btn sm sec", onclick: () => { const d = T.tolkDato(ed); if (!d) { toast("Datoen finst ikkje. Skriv til dømes 02.06.2027."); return; } if (lagraP({ eksamen: d }) === true) teikn(false); } }, "Lagre eksamensdato")); }
    T.datoMerknader(p, iDag()).forEach(m => profilKort.append(h("p", { class: "fb info small", tekst: m })));
  }
  profilKort.append(h("div", { class: "actions" },
    h("button", { type: "button", class: "btn sm ghost danger", onclick: async () => { if (!(await stadfest("Fjerne namnet?", "Namnet blir sletta frå eininga.", "Fjern namn"))) return; T.fjernNamn(A.lager); teikn(false); toast("Namnet er fjerna."); } }, "Fjern namn"),
    h("button", { type: "button", class: "btn sm ghost danger", onclick: async () => { if (!(await stadfest("Fjerne alle datoar?", "Alle datoar for tentamen og eksamen blir sletta.", "Fjern datoar"))) return; T.fjernAlleDatoar(A.lager); teikn(false); toast("Datoane er fjerna."); } }, "Fjern alle datoar")), lagraStatus);
  rot.append(profilKort);
  // Utsjånad
  const seg = (namn, val, akt, set) => h("div", { class: "seg", role: "group", "aria-label": namn }, val.map(([v, t]) => h("button", { type: "button", class: akt === v ? "on" : null, "aria-pressed": akt === v ? "true" : "false", onclick: () => { set(v); lagre(); brukUtsjaanad(); teikn(false); } }, t)));
  rot.append(h("section", { class: "card", "aria-labelledby": "s-ut" }, h("h2", { id: "s-ut", tekst: "Utsjånad" }),
    h("h3", { tekst: "Tema" }), seg("Tema", [["auto", "Auto"], ["light", "Lys"], ["dark", "Mørk"]], S.theme, v => { A.S.theme = v; }),
    h("h3", { tekst: "Tekststorleik" }), seg("Tekststorleik", [[1, "100\u00a0%"], [1.15, "115\u00a0%"], [1.3, "130\u00a0%"]], S.fs, v => { A.S.fs = v; })));
  // Visning
  const harDatoar = !!(p.tentamen.length || p.eksamen);
  const sv = (k, v) => { A.S.vis = Object.assign({}, A.S.vis, { [k]: v }); lagre(); kunngjer("Lagra"); };
  rot.append(h("section", { class: "card", "aria-labelledby": "s-vis" }, h("h2", { id: "s-vis", tekst: "Visning" }),
    bryter("vis-rekkje", "Vis dagar på rad", S.vis.rekkje, v => sv("rekkje", v)),
    bryter("vis-framgang", "Vis meldingar om framgang", S.vis.framgang, v => sv("framgang", v)),
    tr === 10 ? bryter("vis-nedteljing", "Vis nedteljing og plan mot tentamen og eksamen", S.vis.nedteljing && harDatoar, v => sv("nedteljing", v), harDatoar ? null : "Blir brukt når du har lagt inn datoar.") : null,
    bryter("vis-namn", "Bruk namnet mitt i appen", S.vis.namn && !!p.namn, v => sv("namn", v), p.namn ? null : "Blir brukt når du har lagt inn namn.")));
  // Sikkerheitskopi
  rot.append(h("section", { class: "card", "aria-labelledby": "s-kopi" }, h("h2", { id: "s-kopi", tekst: "Sikkerheitskopi" }),
    h("p", { class: "small", tekst: "Kopien inneheld framgang, trinn, datoar og visningsval. Namn er berre med om du vel det." }),
    kopiEksport(), h("h3", { tekst: "Hent kopi" }), kopiImport(() => teikn(false))));
  // Nullstilling
  rot.append(h("section", { class: "card", "aria-labelledby": "s-null" }, h("h2", { id: "s-null", tekst: "Nullstilling" }),
    h("p", { class: "small", tekst: "Slettar all framgang, profil og alle val på denne eininga." }),
    h("button", { type: "button", class: "btn sm ghost danger", onclick: async () => {
      if (!(await stadfest("Nullstille alt?", "All framgang, namn, datoar og val blir sletta frå eininga. Dette kan ikkje angrast.", "Nullstill alt"))) return;
      T.nullstillAlt(A.lager); A.S = T.lastV7(A.lager); brukUtsjaanad(); history.replaceState({ s: "velkomst-rot" }, ""); gaaTil("velkomst");
    } }, "Nullstill alt")));
  // Om versjonen
  rot.append(h("section", { class: "card", "aria-labelledby": "s-om" }, h("h2", { id: "s-om", tekst: "Om versjonen" }),
    h("p", { tekst: "Versjon " + JURIDISK.versjon + "." }),
    h("button", { type: "button", class: "lnk", onclick: () => gaaTil("vilkaar") }, X.VILKAAR_TITTEL)));
}

const SKJERMAR = {
  velkomst, heim, innstillingar, omappen: omappenFull, vilkaar,
  sveip: sveipSkjerm, okt: oktSkjerm, ovmeir, kapittel: kapittelSkjerm, prove: proveSkjerm, minefeil: minefeilSkjerm, ovingsark: ovingsarkSkjerm, motprove: motProveFull,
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
const STATUS_KLASSE = { "Ikkje prøvd": "s0", "Lite grunnlag": "s1", "Under utvikling": "s2", "På god veg": "s3", "Godt dokumentert": "s4", "Ikkje vurderbart i appen": "s0", "Ikkje dekt i appen enno": "s0" };
function merke(status) { return h("span", { class: "merke " + (STATUS_KLASSE[status] || "s0"), tekst: status }); }

// ===== MODUL: js/ui/tastatur.js =====
const TASTAR = [["x", "x"], ["²", "²"], ["^", "^"], ["(", "("], [")", ")"], ["/", "/"], ["·", "·"], ["−", "−"], ["π", "π"], [",", ","]];
function matteTastatur(inp) {
  return h("div", { class: "keys", role: "group", "aria-label": "Matematikkteikn" }, TASTAR.map(([t, v]) => h("button", { type: "button", "aria-label": "Set inn " + (v === "−" ? "minus" : v === "·" ? "gongeteikn" : v), tabindex: "-1",
    onpointerdown: e => e.preventDefault(),
    onclick: () => { const s = inp.selectionStart ?? inp.value.length, e2 = inp.selectionEnd ?? inp.value.length; inp.value = inp.value.slice(0, s) + v + inp.value.slice(e2); inp.focus(); inp.setSelectionRange(s + v.length, s + v.length); } }, t)));
}

// ===== MODUL: js/ui/kladd.js =====
/** Kladdeark med finger eller penn (pointer events). Innhaldet blir ikkje lagra. */
function kladdeark() {
  const c = h("canvas", { "aria-label": "Kladdeark. Teikn med finger eller penn.", role: "img" });
  let teiknar = false, ctx = null, sist = null;
  const klar = () => { const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1; c.width = Math.max(1, r.width * d); c.height = Math.max(1, r.height * d); ctx = c.getContext("2d"); ctx.scale(d, d); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--ink") || "#17323f"; };
  c.addEventListener("pointerdown", e => { if (!ctx) klar(); teiknar = true; c.setPointerCapture(e.pointerId); const r = c.getBoundingClientRect(); sist = [e.clientX - r.left, e.clientY - r.top]; e.preventDefault(); });
  c.addEventListener("pointermove", e => { if (!teiknar) return; const r = c.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top]; ctx.lineWidth = e.pointerType === "pen" ? 1 + 3 * (e.pressure || 0.5) : 2.5; ctx.beginPath(); ctx.moveTo(sist[0], sist[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); sist = p; });
  const slutt = () => { teiknar = false; };
  c.addEventListener("pointerup", slutt); c.addEventListener("pointercancel", slutt);
  return h("div", { class: "kladd" }, h("div", { class: "pad" }, c), h("div", { class: "padbar" }, h("button", { type: "button", onclick: () => { if (ctx) ctx.clearRect(0, 0, c.width, c.height); } }, "Tøm kladden")));
}

// ===== MODUL: js/ui/sveip.js =====
// Éin felles sveipemotor for mattesveip, kapittel, oppgåvetype, målretta øving og «prøv same oppgåve att».
// Berre aktivt kort er rendra. Tidlegare kort ligg som data (status, svar, logging) og blir viste att ved sveip tilbake.
const SVEIP_TERSKEL = 60, FLING_FART = 0.5, LAS_MS = 120;
function nyOkt(modus, opts) {
  const p = profil(), tr = trinn(), H = M.nyHistorikk(T.lesJsonTrygt(A.lager, M.SETT_NOKKEL));
  return Object.assign({ modus, trinn: tr, kort: [], i: -1, H, rng: lagRng(nyttFro()), kortSidanTips: 0, sisteTips: (A.S.sisteTips || []).slice(-40), kortSidanMelding: 99, oktMeldingar: 0, oktNamn: 0,
    utan: new Set(), las: 0, panel: null, sisteLRU: -1e9, profilNamn: !!(p && p.namn), fmtSiste: [], forsteOkt: !A.S.log.some(e => !e.prove) }, opts || {});
}
function lagreHistorikk(O) { const r = T.skrivJson(A.lager, M.SETT_NOKKEL, M.tilLagring(O.H)); if (!r.ok) toast("Lagringsplassen er full. Øvinga held fram."); }
/** Lagar neste kort etter modusen. Ein generatorfeil stoppar aldri økta: typen blir hoppa over og ein annan valt. */
function lagNesteKort(O) {
  const k = lagNesteKort1(O); if (k || O.modus === "igjen") return k;
  // Ingen kunstig slutt: er mange typar oppbrukte, blir lista over utelatne typar nullstilt og eldste oppgåver (≥ 500 kort sidan) tillatne.
  O.utan.clear(); O.sisteLRU = -1e9; O.tomForsok = (O.tomForsok || 0) + 1; return lagNesteKort1(O);
}
function lagNesteKort1(O) {
  const eigen = A.S.eigen || {}, logg = A.S.log;
  for (let forsok = 0; forsok < 40; forsok++) {
    let typeId, fmt = "mc";
    if (O.modus === "igjen") { if (O.kort.length) return null; const o = M.lag(O.feilPost.g, O.feilPost.fro, O.trinn); if (!o) return null; o.typeId = O.feilPost.g; const kanMc = !T.KREV_FRITEKST.has(o.typeId); const fv = kanMc ? M.fleirval(o, O.rng) : null; return T.nyttKort(o, fv ? "mc" : "ft", fv); }
    const siste = O.kort.slice(-6).map(k => k.oppgave.typeId);
    const ctx = { trinn: O.trinn, rng: O.rng, okt: siste, oktNiva: O.kort.slice(-6).map(k => M.TYPE[k.oppgave.typeId].niva), oktKapittel: O.kort.slice(-2).map(k => M.TYPE[k.oppgave.typeId].kapittel), eigen, utan: O.utan, iDag: iDag(), datoKart: O.trinn === 10 ? T.datoFaktorKart(profil(), iDag(), A.S.vis) : null };
    if (O.modus === "mattesveip") { const v = T.velType(logg, ctx); if (!v) return null; typeId = v.id; }
    else {
      const typar = O.typar && O.typar.length ? O.typar.filter(id => !O.utan.has(id)) : null; if (typar && !typar.length) return null;
      const v = T.velType(logg, Object.assign(ctx, { fleirval: false, kapittel: O.kapittel, typar, okt: typar && typar.length <= 3 ? [] : siste })); if (!v) return null; typeId = v.id;
    }
    const lru = O.kort.length - O.sisteLRU >= 500;
    const r = M.nyOppgave(O.H, typeId, O.trinn, { rng: O.rng, begrensa: lru });
    if (!r) { O.utan.add(typeId); continue; }
    const o = r.oppgave, t = M.TYPE[typeId];
    if (O.modus === "mattesveip") fmt = "mc";
    else { const st = T.hentStatus("type", typeId, logg).status; fmt = t.samansett ? "ft" : T.velFormat(st, O.fmtSiste, O.rng, !T.KREV_FRITEKST.has(typeId), !T.berreFleirval(typeId)); }
    let fv = null; if (fmt === "mc") { fv = M.fleirval(o, O.rng); if (!fv) { if (O.modus === "mattesveip") { O.utan.add(typeId); continue; } fmt = "ft"; } }
    if (r.kjelde === "lru") O.sisteLRU = O.kort.length;
    M.registrer(O.H, o); lagreHistorikk(O); O.fmtSiste.push(fmt);
    return T.nyttKort(o, fmt, fv);
  }
  return null;
}
function startOkt(modus, opts, skjerm) { A.okt = nyOkt(modus, opts); gaaTil(skjerm || "okt"); }
function oktSkjerm(rot) {
  const O = A.okt; if (!O) { gaaTil("ovmeir", null, true); return; }
  const tittel = O.tittel || (O.modus === "mattesveip" ? "Mattesveip" : "Øving");
  rot.append(topp(tittel, { tilbake: O.modus !== "mattesveip" }));
  if (O.modus === "mattesveip") rot.append(h("div", { class: "livewin", id: "dagsmaal", "aria-live": "polite" }));
  rot.append(h("div", { id: "melding", class: "melding", hidden: true, role: "status", "aria-live": "polite" }));
  rot.append(h("div", { id: "tipsboks", class: "tipsboks", hidden: true, role: "note" }));
  const flate = h("div", { class: "kortflate", id: "kortflate" });
  rot.append(flate);
  rot.append(h("div", { class: "actions sveipnav" },
    h("button", { type: "button", class: "btn ghost", id: "s-forre", onclick: () => forre() }, "Førre"),
    h("button", { type: "button", class: "btn", id: "s-neste", onclick: () => neste() }, "Neste oppgåve")));
  rot.append(h("p", { class: "small mut c", tekst: "Sveip opp for neste oppgåve, ned for førre. Piltastane fungerer òg." }));
  kopleSveip(flate);
  if (O.i < 0) neste(true); else visKort();
}
function oppdaterDagsmaal() {
  const el = document.getElementById("dagsmaal"); if (!el) return;
  const n = T.svarIDag(A.S.log, iDag()), mal = OPPGAVEMENGD.dagsmaal;
  el.replaceChildren(...[h("span", { tekst: Math.min(n, mal) + " av " + mal + " i dag" }), n >= mal ? h("span", { class: "small mut", tekst: "Dagsmålet er nådd. Du kan halde fram så lenge du vil." }) : null].filter(Boolean));
}
function neste(forste) {
  const O = A.okt; if (!O) return; const no = performance.now(); if (!forste && no - O.las < LAS_MS) return; if (!forste) O.las = no; // oppstartskortet låser ikkje
  lukkPanel(); skjulMelding(); skjulTips();
  if (O.i < O.kort.length - 1) { O.i++; visKort(); return; }
  const k = lagNesteKort(O);
  if (!k) { if (O.modus === "igjen" && O.kort.length) { toast("Det var den oppgåva."); return; } visTom(); return; }
  O.kort.push(k); O.i = O.kort.length - 1; O.kortSidanTips++; O.kortSidanMelding++;
  // Berre nærliggjande kort blir haldne i minnet med full oppgåvetekst; eldre kort blir komprimerte.
  if (O.kort.length > 30) { const g = O.kort[O.kort.length - 31]; if (g && g.oppgave && !g.komprimert) { g.oppgave = { typeId: g.oppgave.typeId, id: g.oppgave.id, sporsmal: "Denne oppgåva er lukka.", uttrykk: "", svar: g.oppgave.svar, metode: g.oppgave.metode, retting: g.oppgave.retting, fasit: g.oppgave.fasit }; g.komprimert = true; } }
  visKort();
  visTipsOmAktuelt(k);
}
function forre() { const O = A.okt; if (!O || O.i <= 0) return; const no = performance.now(); if (no - O.las < LAS_MS) return; O.las = no; lukkPanel(); skjulMelding(); skjulTips(); O.i--; visKort(); }
function visTom() { const f = document.getElementById("kortflate"); if (f) f.replaceChildren(h("div", { class: "card" }, h("h2", { tekst: "Ingen fleire nye oppgåver her no" }), h("p", { tekst: "Du har vore gjennom dei oppgåvene som finst for dette utvalet. Prøv eit anna kapittel eller Mattesveip." }))); }
function visTipsOmAktuelt(k) {
  const O = A.okt; if (O.modus === "igjen") return;
  const t = T.velTips(X.TIPSBANK, { trinn: O.trinn, kortSidanTips: O.kortSidanTips, siste: O.sisteTips, typeId: k.oppgave.typeId, kapittel: M.TYPE[k.oppgave.typeId].kapittel, logg: A.S.log, rng: O.rng });
  const b = document.getElementById("tipsboks"); if (!t || !b) return;
  O.kortSidanTips = 0; O.sisteTips.push(t.id); A.S.sisteTips = O.sisteTips.slice(-40); lagre();
  b.replaceChildren(h("b", { tekst: "Tips" }), h("span", { tekst: " " + t.tekst })); b.hidden = false;
}
function visKort() {
  const O = A.okt, k = O.kort[O.i], f = document.getElementById("kortflate"); if (!f || !k) return;
  const o = k.oppgave, nr = O.i + 1;
  const art = h("article", { class: "card oppgkort", "aria-label": "Oppgåve " + nr });
  art.append(h("p", { class: "small mut", tekst: "Oppgåve " + nr + " · " + L.namnAv(o.typeId || o.id) }));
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
  oppdaterDagsmaal();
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
      k.fb = { cls: ok ? "ok" : r.ferdig ? "bad" : "info", tekst: T.tilbakemelding({ rett: ok, forsok: k.forsok, hint: k.hint, kategori: fk, forklaring: ok ? null : k.fv.forklaring[i] || null, kanProve: !r.ferdig }) };
      if (r.logg) ferdigKort(k, r.r, "mc", k.fv.alternativ.length, fk);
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
  inps.forEach((x, i) => { x.value = (k.svartekst && k.svartekst[i]) || ""; x.addEventListener("focus", () => synleggjer(x)); x.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); sjekk(); } }); });
  function sjekk() {
    if (k.status !== "ny") return; const sv = lesSvar(inps, o); k.svartekst = inps.map(x => x.value);
    if (erTomt(sv)) { k.fb = { cls: "info", tekst: "Skriv eit svar først, eller trykk Neste for å hoppe over." }; visKort(); return; }
    const res = rett(o.retting, sv);
    if (!res.ok && res.msg && /Verdien stemmer|Skriv|Eg skjønar|Eg klarer|Fyll ut/.test(res.msg)) { k.fb = { cls: "info", tekst: res.msg }; visKort(); return; } // formfeil: ikkje eit forsøk
    const r = T.svarKort(k, res.ok, 2), diag = res.ok ? "" : diagnoser(o.retting, sv, o.typiskeFeil, null, o.prosentsvar), fk = res.ok ? null : T.feilKategori(diag);
    k.fb = { cls: res.ok ? "ok" : r.ferdig ? "bad" : "info", tekst: T.tilbakemelding({ rett: res.ok, forsok: k.forsok, hint: k.hint, kategori: fk, forklaring: diag || null, kanProve: !r.ferdig }) };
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
    const inp = h("input", { class: "inp", id: "del-" + nr + "-" + d.del, type: "text", autocomplete: "off", spellcheck: "false", disabled: ferdig || k.status === "fasit" ? true : null }); inp.value = st.tekst || "";
    const dfb = h("p", { class: "small", "aria-live": "polite", tekst: ferdig ? (st.r >= 1 ? "Rett." : "Fasit: " + d.fasit) : "" });
    const sjekk = () => {
      if (st.r != null) return; const sv = inp.value; st.tekst = sv; if (erTomt(sv)) { dfb.textContent = "Skriv eit svar først."; return; }
      const ok = rett(d.retting, sv).ok; st.forsok++;
      if (ok || st.forsok >= 2) { st.r = ok ? (st.forsok === 1 ? 2 : 1) : 0; if (!k.delLogga[d.del]) { k.delLogga[d.del] = true; loggSvar(k, st.r, "ft", null, null, d.del); } }
      if (o.delsporsmal.every(x => k.delsvar[x.del] && k.delsvar[x.del].r != null) && k.status === "ny") { const r = o.delsporsmal.every(x => k.delsvar[x.del].r >= 1) ? 2 : 0; k.status = "svart"; k.r = r; if (!k.logga) { k.logga = true; ferdigKort(k, r, "ft", null, null, true); } }
      visKort();
    };
    inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); sjekk(); } });
    wrap.append(h("div", { class: "felt delrad" }, h("label", { for: inp.id }, h("b", { tekst: d.del + ") " }), trygHtml(d.sporsmal)), inp, ferdig ? null : h("button", { type: "button", class: "btn sm sec", onclick: sjekk }, "Sjekk " + d.del + ")"), dfb));
  });
  return wrap;
}
/** Felles logging når eit kort er ferdig. Kvart kort blir logga éin gong (kort.logga). */
function ferdigKort(k, r, fmt, alt, kategori, berreHeilt) {
  const O = A.okt, o = k.oppgave;
  if (!berreHeilt) loggSvar(k, r, fmt, alt, kategori);
  if (r === 0 && Number.isFinite(o.fro)) A.S.feilFro = T.lagreFeilFro(A.S.feilFro, { g: o.typeId, fro: o.fro, t: T.no().getTime() });
  T.registrerAktivDag(A.S, iDag()); lagre(); oppdaterDagsmaal();
  // Milepæl: aldri etter feil svar eller hint, maks 1 per 8 kort og 3 per økt.
  const reg = T.lesJsonTrygt(A.lager, T.NOKKEL_MILEPAEL);
  const res = T.oppdaterMilepael(reg, A.S.log, { trinn: O.trinn, eigen: A.S.eigen, sisteRett: r >= 1, hint: k.hint, kortSidanMelding: O.kortSidanMelding, oktMeldingar: O.oktMeldingar, kortSidanTips: O.kortSidanTips, vis: A.S.vis.framgang !== false, forsteOkt: O.forsteOkt });
  T.skrivJson(A.lager, T.NOKKEL_MILEPAEL, res.reg);
  if (res.melding) { O.kortSidanMelding = 0; O.oktMeldingar++; let tekst = res.melding.tekst; const p = profil();
    if (p && p.namn && A.S.vis.namn !== false && O.oktNamn < PERSONLEG_NAMN_MAKS && O.oktMeldingar % 3 === 1) { tekst = T.medNamn("Bra arbeid, {namn}. " + tekst, "milepael", p, A.S.vis); O.oktNamn++; }
    visMelding(tekst); }
}
const PERSONLEG_NAMN_MAKS = 3;
function loggSvar(k, r, fmt, alt, kategori, del) {
  const o = k.oppgave, e = { t: T.no().getTime(), g: o.typeId, c: L.kapittelAv(o.typeId), r, fmt, k: A.okt.trinn };
  if (alt) e.alt = alt; if (kategori) e.f = kategori; if (del) e.del = del; if (k.hint) e.hint = true;
  A.S.log.push(e);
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
  const o = k.oppgave, O = A.okt, eigen = (A.S.eigen || {})[o.typeId], kladdMerkt = !!(A.S.kladd || {})[o.typeId];
  return h("div", { class: "verktoy" },
    h("button", { type: "button", class: "chip", "aria-expanded": O.panel === "hint" ? "true" : "false", onclick: () => opnePanel("hint", k) }, "Hint"),
    h("button", { type: "button", class: "chip", "aria-expanded": O.panel === "kladd" ? "true" : "false", onclick: () => opnePanel("kladd", k) }, "Kladd"),
    k.status === "ny" ? h("button", { type: "button", class: "chip", onclick: () => { T.opneFasit(k); visKort(); } }, "Vis løysinga") : null,
    O.modus !== "mattesveip" ? h("button", { type: "button", class: "chip" + (kladdMerkt ? " ok" : ""), "aria-pressed": kladdMerkt ? "true" : "false", onclick: () => { A.S.kladd = Object.assign({}, A.S.kladd); if (kladdMerkt) delete A.S.kladd[o.typeId]; else A.S.kladd[o.typeId] = T.no().getTime(); lagre(); visKort(); kunngjer(kladdMerkt ? "Markeringa er fjerna." : "Markert: treng kladd."); } }, kladdMerkt ? "Treng kladd ✓" : "Eg treng kladd til denne") : null,
    h("button", { type: "button", class: "lnk eigen", "aria-pressed": eigen && eigen.aktiv ? "true" : "false", onclick: () => { A.S.eigen = Object.assign({}, A.S.eigen); if (eigen && eigen.aktiv) A.S.eigen[o.typeId] = { t: eigen.t, aktiv: false, oppheva: T.no().getTime() }; else A.S.eigen[o.typeId] = { t: T.no().getTime(), aktiv: true }; lagre(); visKort(); kunngjer(eigen && eigen.aktiv ? "Markeringa er oppheva." : "Markert som noko du vil øve meir på."); } },
      eigen && eigen.aktiv ? "Oppheve «Dette kan eg ikkje enno»" : "Dette kan eg ikkje enno"));
}
function opnePanel(kva, k) {
  const O = A.okt, p = document.getElementById("panel"); if (!p) return;
  if (O.panel === kva) { lukkPanel(); return; }
  O.panel = kva;
  if (kva === "hint") { k.hint = true; const tekst = k.oppgave.hint || "Start med det du veit, og skriv det opp steg for steg."; p.replaceChildren(h("p", { class: "callout small" }, h("b", { tekst: "Hint" }), trygHtml(tekst)), h("button", { type: "button", class: "btn sm ghost", onclick: lukkPanel }, "Lukk hint")); }
  else { p.replaceChildren(kladdeark(), h("button", { type: "button", class: "btn sm ghost", onclick: lukkPanel }, "Lukk kladden")); }
  p.hidden = false; const f = p.querySelector("button,canvas"); if (f && kva === "hint") f.focus();
}
/** Escape lukkar først underpanelet. Returnerer true om noko vart lukka. */
function lukkPanel() { const O = A.okt, p = document.getElementById("panel"); if (!O || !O.panel) return false; O.panel = null; if (p) { p.hidden = true; p.replaceChildren(); } return true; }
/** Sveiping med mus, penn og touch. Sveip fungerer berre når sida ikkje kan rulle vidare i same retning (lange oppgåver kan lesast). */
function kopleSveip(flate) {
  let st = null;
  const kanRulle = retning => retning > 0 ? window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 2 : window.scrollY > 2;
  const start = (x, y) => { st = { x, y, t: performance.now(), sy: window.scrollY }; };
  const slutt = (x, y) => {
    if (!st) return; const dx = x - st.x, dy = y - st.y, dt = performance.now() - st.t, s = st; st = null;
    if (Math.abs(dy) < Math.abs(dx) * 1.5) return; // diagonalt: ikkje sveip
    const fart = Math.abs(dy) / Math.max(dt, 1); if (!(Math.abs(dy) >= SVEIP_TERSKEL || (Math.abs(dy) >= 30 && fart > FLING_FART))) return;
    if (Math.abs(window.scrollY - s.sy) > 2) return; // sida rulla: lesing, ikkje sveip
    const retning = dy < 0 ? 1 : -1; if (kanRulle(retning)) return;
    retning > 0 ? neste() : forre();
  };
  const ignorer = t => t.closest && t.closest("button,input,textarea,select,canvas,.pad,a,label,pre,.tabwrap,.mathbox");
  flate.addEventListener("pointerdown", e => { if (e.pointerType === "touch" || ignorer(e.target)) return; start(e.clientX, e.clientY); });
  flate.addEventListener("pointerup", e => { if (e.pointerType === "touch") return; slutt(e.clientX, e.clientY); });
  flate.addEventListener("pointercancel", e => { if (e.pointerType !== "touch") st = null; }); // nettlesaren sender pointercancel når touch blir til panorering; touch blir handtert under
  flate.addEventListener("touchstart", e => { if (e.touches.length !== 1 || ignorer(e.target)) { st = null; return; } start(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  flate.addEventListener("touchend", e => { const t = e.changedTouches[0]; if (t) slutt(t.clientX, t.clientY); }, { passive: true });
  flate.addEventListener("touchcancel", () => { st = null; }, { passive: true });
}
/** Tastaturlyttar på dokumentet (registrert éin gong i start). */
function tastSveip(e) {
  if (["sveip", "okt"].indexOf(A.skjerm) < 0 || !A.okt) return;
  if (document.querySelector("dialog[open]")) return;
  if (e.key === "Escape") { if (lukkPanel()) { e.preventDefault(); return; } if (!document.getElementById("melding")?.hidden) { skjulMelding(); e.preventDefault(); } return; }
  const inn = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName); if (inn) return;
  if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); neste(); }
  else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); forre(); }
}
function sveipSkjerm(rot) {
  if (!A.okt || A.okt.modus !== "mattesveip" || A.okt.trinn !== trinn()) A.okt = nyOkt("mattesveip", { tittel: "Mattesveip" });
  oktSkjerm(rot);
}

// ===== MODUL: js/ui/ovmeir.js =====
function ovmeir(rot) {
  const tr = trinn(), p = profil(), vis = A.S.vis;
  rot.append(topp("Øv meir"));
  rot.append(h("p", { class: "trinnmerke" }, h("span", { class: "merke s3", tekst: L.trinnTekst(tr) })));
  rot.append(h("p", { tekst: T.medNamn("Her kan du øve meir på det du vel sjølv, {namn}.", "ovmeir", p, vis) }));
  // Dette bør du øve på no
  const anb = T.anbefalingar(A.S.log, A.S.eigen, tr, iDag(), 3);
  rot.append(h("section", { class: "card", "aria-labelledby": "anb-h" }, h("h2", { id: "anb-h", tekst: "Dette bør du øve på no" }),
    anb.length ? anb.map(a => h("div", { class: "anb" },
      h("p", null, h("b", { tekst: a.tittel }), " ", h("span", { class: "merke s1", tekst: a.merke })),
      h("p", { class: "small", tekst: a.observert + " " + a.kvifor }),
      h("p", { class: "small", tekst: a.maal }), a.laereplan ? h("p", { class: "small mut", tekst: a.laereplan }) : null,
      h("button", { type: "button", class: "btn sm", "data-type": a.typeId, onclick: () => { A.kapittelValt = { id: a.kapittel, markert: a.typeId }; startOkt("maalretta", { typar: [a.typeId], kapittel: a.kapittel, tittel: a.tittel }); } }, "Øv på dette"))) : h("p", { class: "small", tekst: "Øv litt først, så kjem det forslag her." })));
  // Kapittel
  const kopFeil = L.validerKopling().length > 0;
  rot.append(h("section", { class: "card", "aria-labelledby": "kap-h" }, h("h2", { id: "kap-h", tekst: "Kapittel" }),
    kopFeil ? h("p", { class: "small mut", tekst: "Nokre oppgåvetypar er skjulte fordi koplinga til læreplanen ikkje er gyldig." }) : null,
    L.kapittelFor(tr).map(c => { const st = T.hentStatus("kapittel", c.id, A.S.log).status;
      return h("button", { type: "button", class: "crow", onclick: () => gaaTil("kapittel", c.id) }, h("span", { class: "ic", "aria-hidden": "true", tekst: c.i }), h("span", { class: "grow nm", tekst: c.n }), merke(st)); })));
  // Prøver
  const prover = L.erTilgjengeleg("tentamen", tr);
  rot.append(h("section", { class: "card", "aria-labelledby": "pr-h" }, h("h2", { id: "pr-h", tekst: prover ? "Tentamen og eksamen" : "Prøver" }),
    prover ? [h("p", { class: "small", tekst: "Øvingsformat i appen, ikkje offisielle prøver." }),
      h("div", { class: "actions" }, h("button", { type: "button", class: "btn sec", onclick: () => startProve("haust") }, "Hausttentamen"), h("button", { type: "button", class: "btn sec", onclick: () => startProve("var") }, "Vårtentamen"), h("button", { type: "button", class: "btn sec", onclick: () => startProve("eksamen") }, "Eksamen")),
      h("button", { type: "button", class: "lnk", onclick: () => gaaTil("motprove") }, "Mot tentamen/eksamen")]
      : h("p", { tekst: "Tentamen og eksamen er ikkje aktuelt på 7. trinn." })));
  rot.append(h("section", { class: "card", "aria-labelledby": "ann-h" }, h("h2", { id: "ann-h", tekst: "Meir øving" }),
    h("button", { type: "button", class: "crow", onclick: () => gaaTil("minefeil") }, h("span", { class: "grow nm", tekst: "Mine feil" })),
    h("button", { type: "button", class: "crow", onclick: () => gaaTil("ovingsark") }, h("span", { class: "grow nm", tekst: "Øvingsark" }))));
}
function kladdType(t) { return !!((A.S.kladd || {})[t.id] || t.kalkulator || t.niva >= 2); }
function kapittelSkjerm(rot) {
  const tr = trinn(), cid = A.skjermArg, c = L.kapittelFor(tr).find(x => x.id === cid);
  if (!c) { rot.append(topp("Kapittel", { tilbake: true }), h("p", { class: "card", tekst: "Kapittelet finst ikkje på dette trinnet." })); return; }
  const gyldige = new Set(c.typar.filter(id => M.TYPE[id])), filt = A.kladdFilter || "alle";
  const typar = c.typar.map(id => M.TYPE[id]).filter(Boolean).filter(t => filt === "alle" || (filt === "utan" ? !kladdType(t) : kladdType(t)));
  const ix = T.indeks(A.S.log), markert = A.kapittelValt && A.kapittelValt.id === cid ? A.kapittelValt.markert : null;
  rot.append(topp(c.n, { tilbake: true }));
  const st = T.hentStatus("kapittel", c.id, A.S.log).status;
  const maal = L.koplingTrinn(tr).filter(m => m.oppgavetypar.some(t => gyldige.has(t.id)));
  rot.append(h("section", { class: "card" }, h("p", null, "Status: ", merke(st)),
    maal.length ? [h("h2", { tekst: "Kompetansemål kapittelet dekkjer" }), h("ul", { class: "tips" }, maal.map(m => h("li", { tekst: m.tema + " (" + m.id + ")" })))] : h("p", { class: "small", tekst: L.STOTTE_KAPITTEL[c.id] || "" }),
    h("p", { class: "small mut", tekst: "Koplinga gjeld " + L.LAEREPLAN_META.kode + " (kontrollert " + T.visDato(L.LAEREPLAN_META.hentaDato) + ") og er appens eigen tolking." })));
  const uprovd = typar.filter(t => !(ix[t.id] || []).length).map(t => t.id);
  const anb = T.anbefalingar(A.S.log, A.S.eigen, tr, iDag(), 20).filter(a => a.kapittel === c.id).map(a => a.typeId);
  const seg = h("div", { class: "seg", role: "group", "aria-label": "Filter for kladdeark" }, [["alle", "Alle"], ["utan", "Utan kladd"], ["med", "Berre med kladd"]].map(([v, t]) => h("button", { type: "button", class: filt === v ? "on" : null, "aria-pressed": filt === v ? "true" : "false", onclick: () => { A.kladdFilter = v; teikn(false); } }, t)));
  rot.append(h("section", { class: "card", "aria-labelledby": "ov-h" }, h("h2", { id: "ov-h", tekst: "Øv" }), seg,
    h("div", { class: "actions col" },
      h("button", { type: "button", class: "btn full", disabled: typar.length ? null : true, onclick: () => startOkt("kapittel", { kapittel: c.id, typar: typar.map(t => t.id), tittel: c.n }) }, "Øv heile kapittelet"),
      uprovd.length ? h("button", { type: "button", class: "btn sec full", onclick: () => startOkt("kapittel", { kapittel: c.id, typar: uprovd, tittel: c.n + ": uprøvde" }) }, "Uprøvde typar (" + uprovd.length + ")") : null,
      anb.length ? h("button", { type: "button", class: "btn sec full", onclick: () => startOkt("maalretta", { kapittel: c.id, typar: anb, tittel: c.n + ": anbefalte" }) }, "Anbefalte typar (" + anb.length + ")") : null)));
  rot.append(h("section", { class: "card", "aria-labelledby": "ty-h" }, h("h2", { id: "ty-h", tekst: "Oppgåvetypar" }),
    typar.length ? typar.map(t => h("div", { class: "srow" + (markert === t.id ? " markert" : "") },
      h("span", { class: "grow" }, h("span", { tekst: t.namn }), kladdType(t) ? h("small", { class: "mut", tekst: " · kladd anbefalt" }) : null, h("br"), merke(T.hentStatus("type", t.id, A.S.log).status)),
      h("button", { type: "button", class: "btn sm sec", "aria-label": "Øv på " + t.namn, onclick: () => startOkt("oppgavetype", { kapittel: c.id, typar: [t.id], tittel: t.namn }) }, "Øv"))) : h("p", { class: "small", tekst: "Ingen oppgåvetypar passar filteret." })));
}

// ===== MODUL: js/ui/prove.js =====
function startProve(art) {
  const tr = trinn(); if (tr !== 10) return;
  const H = M.nyHistorikk(T.lesJsonTrygt(A.lager, M.SETT_NOKKEL)), rng = lagRng(nyttFro());
  const lagOppg = id => { const r = M.nyOppgave(H, id, tr, { rng, begrensa: true }); /* LRU berre for nøklar ≥ 500 kort gamle */ if (r) { M.registrer(H, r.oppgave); r.oppgave.typeId = id; } return r && r.oppgave; };
  const p = art === "eksamen" ? T.lagEksamen(tr, lagOppg, rng) : T.lagTentamen(art, tr, lagOppg, rng);
  if (!p) { toast("Klarte ikkje å setje saman prøva no. Prøv igjen."); return; }
  T.skrivJson(A.lager, M.SETT_NOKKEL, M.tilLagring(H));
  A.prove = Object.assign(p, { svar: [], i: 0, start: T.no().getTime(), levert: false, id: "p" + T.no().getTime().toString(36) });
  gaaTil("prove");
}
const PROVE_NAMN = { haust: "Hausttentamen", var: "Vårtentamen", eksamen: "Mini-eksamen" };
function proveSkjerm(rot) {
  const P = A.prove; if (!P) { gaaTil("ovmeir", null, true); return; }
  if (P.levert) { proveRapportSkjerm(rot); return; }
  rot.append(topp(PROVE_NAMN[P.art], { tilbake: true }));
  rot.append(h("p", { class: "small mut", tekst: P.n + " oppgåver. " + (P.art === "eksamen" ? "Del 1 er utan hjelpemiddel, del 2 med hjelpemiddel. " : "") + "Rettleiande tid: " + (P.art === "eksamen" ? "om lag 60–90" : "30–40") + " minutt. Tida er berre ei rettleiing." }));
  rot.append(h("div", { class: "tdots", role: "group", "aria-label": "Oppgåver" }, P.items.map((it, i) => h("button", { type: "button", class: (P.svar[i] != null ? "ans " : "") + (i === P.i ? "cur" : ""), "aria-label": "Oppgåve " + (i + 1) + (P.svar[i] != null ? ", svart" : ", ikkje svart"), "aria-current": i === P.i ? "step" : null, onclick: () => { P.i = i; teikn(false); } }, String(i + 1)))));
  const it = P.items[P.i], o = it.oppgave;
  const kort = h("article", { class: "card oppgkort", "aria-label": "Oppgåve " + (P.i + 1) });
  if (P.art === "eksamen" && (P.i === 0 || P.items[P.i - 1].del !== it.del)) kort.append(h("h2", { tekst: it.del === 1 ? "Del 1 – utan hjelpemiddel" : "Del 2 – med hjelpemiddel" }));
  kort.append(h("p", { class: "small mut", tekst: "Oppgåve " + (P.i + 1) + " av " + P.n }), oppgaveInnhald(o, "ptq"));
  if (o.delsporsmal) { const sv = P.svar[P.i] || {}; o.delsporsmal.forEach(d => { const inp = h("input", { class: "inp", id: "pd-" + d.del, type: "text", autocomplete: "off", spellcheck: "false" }); inp.value = sv[d.del] || ""; inp.addEventListener("input", () => { const s = Object.assign({}, P.svar[P.i] || {}); s[d.del] = inp.value; P.svar[P.i] = s; }); kort.append(h("div", { class: "felt" }, h("label", { for: inp.id }, h("b", { tekst: d.del + ") " }), trygHtml(d.sporsmal)), inp)); }); }
  else if (it.fmt === "mc") kort.append(h("div", { class: "opts mc", role: "radiogroup", "aria-label": "Svaralternativ" }, it.fv.alternativ.map((a, j) => h("button", { type: "button", role: "radio", class: "alt" + (P.svar[P.i] === j ? " valt" : ""), "aria-checked": P.svar[P.i] === j ? "true" : "false", onclick: () => { P.svar[P.i] = j; teikn(false); } }, trygHtml(a)))));
  else { const labels = o.retting.t === "list" ? (o.retting.labels || o.retting.v.map((_, i) => "Svar " + (i + 1))) : ["Svaret ditt"]; const sv = P.svar[P.i];
    labels.forEach((l, j) => { const inp = h("input", { class: "inp", id: "pf-" + j, type: "text", autocomplete: "off", spellcheck: "false" }); inp.value = Array.isArray(sv) ? (sv[j] || "") : (j === 0 && sv != null ? sv : "");
      inp.addEventListener("input", () => { if (labels.length > 1) { const a = Array.isArray(P.svar[P.i]) ? P.svar[P.i].slice() : labels.map(() => ""); a[j] = inp.value; P.svar[P.i] = a; } else P.svar[P.i] = inp.value; });
      kort.append(h("div", { class: "felt" }, h("label", { for: inp.id, tekst: l }), inp)); }); }
  rot.append(kort);
  rot.append(h("div", { class: "actions" },
    h("button", { type: "button", class: "btn ghost", disabled: P.i === 0 ? true : null, onclick: () => { P.i--; teikn(false); } }, "Førre"),
    P.i < P.n - 1 ? h("button", { type: "button", class: "btn", onclick: () => { P.i++; teikn(false); } }, "Neste") : null,
    h("button", { type: "button", class: "btn acc", id: "lever", onclick: leverProve }, "Lever")));
}
async function leverProve() {
  const P = A.prove; if (!P || P.levert) return;
  const ubesvart = P.items.filter((it, i) => P.svar[i] == null || (typeof P.svar[i] === "string" && !P.svar[i].trim())).length;
  if (!(await stadfest("Levere?", ubesvart ? ubesvart + " oppgåver er ikkje svarte. Dei blir rekna som ikkje svarte." : "Alle oppgåvene er svarte.", "Lever", "Avbryt"))) return;
  if (P.levert) return; P.levert = true;
  const ret = T.rettProve(P, P.svar, rett, erTomt), tr = trinn(), ts = T.no().getTime(), rap = T.proveRapport(P, ret, tr, ts);
  if (!A.S.tests.some(x => x.id === P.id)) {
    A.S.log.push(...rap.logg);
    A.S.tests.push({ id: P.id, type: P.art, date: iDag(), ts, ok: ret.poeng, n: ret.maks, grade: rap.estimat ? rap.estimat.hi : null, lo: rap.estimat ? rap.estimat.lo : null, hi: rap.estimat ? rap.estimat.hi : null, sec: Math.round((ts - P.start) / 1000), items: ret.res.map(r => ({ g: r.typeId, ok: r.ok, tom: r.tom })) });
    lagre();
  }
  P.retting = ret; P.rapport = rap; teikn(true);
}
function proveRapportSkjerm(rot) {
  const P = A.prove, ret = P.retting, rap = P.rapport;
  rot.append(topp("Resultat: " + PROVE_NAMN[P.art], { tilbake: true }));
  rot.append(h("section", { class: "card" }, h("p", { class: "huge", tekst: ret.poeng + " av " + ret.maks }), h("p", { tekst: "poeng" }),
    rap.ubesvart ? h("p", { class: "small", tekst: rap.ubesvart + " oppgåver vart ikkje svarte." }) : null,
    rap.estimat ? h("p", { class: "callout small", tekst: "Anslag: karakter " + (rap.estimat.lo === rap.estimat.hi ? rap.estimat.lo : rap.estimat.lo + "–" + rap.estimat.hi) + ". Grensene er appens eigne, ikkje frå Utdanningsdirektoratet. Dette er ein intern indikator, ikkje ei vurdering." }) : null,
    h("p", { class: "small mut", tekst: "Tid brukt: " + T.mmss((P.retting && A.S.tests.find(x => x.id === P.id) || {}).sec || 0) })));
  rot.append(h("section", { class: "card", "aria-labelledby": "rr-h" }, h("h2", { id: "rr-h", tekst: "Oppgåvene" }),
    ret.res.map(r => h("div", { class: "res" }, h("span", { tekst: (r.i + 1) + ". " + L.namnAv(r.typeId) }), h("span", { class: r.ok ? "merke s4" : r.tom ? "merke s0" : "merke s1", tekst: r.ok ? "Rett" : r.tom ? "Ikkje svart" : "Ikkje rett" })))));
  rot.append(h("section", { class: "card" }, h("h2", { tekst: "Faglege styrkar" }), h("p", { tekst: rap.styrkar.length ? rap.styrkar.map(k => L.KAP[k].n).join(", ") : "Ingen kapittel med alt rett denne gongen." }),
    h("h2", { tekst: "Kunnskapshol å øve på" }), rap.hol.length ? h("ul", { class: "tips" }, rap.hol.map(id => h("li", { tekst: L.namnAv(id) }))) : h("p", { tekst: "Ingen." }),
    h("h2", { tekst: "Kompetansemål i prøva" }), h("p", { class: "small", tekst: rap.maal.length ? rap.maal.map(id => (L.KOPLING.find(m => m.id === id) || {}).tema || id).join(", ") : "Støtteferdigheiter (ingen direkte kopla mål)." }),
    h("div", { class: "actions" }, h("button", { type: "button", class: "btn sec", onclick: () => gaaTil("minefeil") }, "Øv vidare i Mine feil"))));
}

// ===== MODUL: js/ui/minefeil.js =====
function minefeilSkjerm(rot) {
  const mf = T.mineFeil(A.S.log, A.S.feilSkjult);
  rot.append(topp("Mine feil", { tilbake: true }));
  const kap = Object.keys(mf.grupper);
  if (!kap.length) rot.append(h("p", { class: "card", tekst: "Lista er tom. Oppgåvetypar du har svart feil på, dukkar opp her." }));
  kap.forEach(k => rot.append(h("section", { class: "card", "aria-labelledby": "mf-" + k }, h("h2", { id: "mf-" + k, tekst: L.KAP[k].n }),
    mf.grupper[k].map(p => { const fro = (A.S.feilFro || []).slice().reverse().find(x => x.g === p.typeId);
      return h("div", { class: "mfrad" }, h("p", null, h("b", { tekst: p.namn }), h("br"), h("small", { class: "mut", tekst: (p.tal === 1 ? "1 gong" : p.tal + " gonger") + " feil · sist " + T.visDato(T.dstr(new Date(p.sist))) + (p.kategori && p.kategori !== "anna" ? " · " + KATEGORI_NAMN[p.kategori] : "") })),
        h("div", { class: "actions" },
          h("button", { type: "button", class: "btn sm", onclick: () => startOkt("oppgavetype", { typar: [p.typeId], kapittel: p.kapittel, tittel: p.namn }) }, "Øv på dette"),
          fro ? h("button", { type: "button", class: "btn sm sec", onclick: () => startOkt("igjen", { feilPost: fro, tittel: p.namn }) }, "Prøv same oppgåve att") : null,
          h("button", { type: "button", class: "btn sm ghost", "aria-label": "Fjern " + p.namn + " frå lista", onclick: () => { A.S.feilSkjult = Object.assign({}, A.S.feilSkjult, { [p.typeId]: T.no().getTime() }); lagre(); teikn(false); kunngjer("Fjerna frå lista."); } }, "Fjern frå lista"))); }))));
  if (mf.sit.length) rot.append(h("section", { class: "card", "aria-labelledby": "sit-h" }, h("h2", { id: "sit-h", tekst: "Dette sit no" }), h("ul", { class: "tips" }, mf.sit.map(p => h("li", { tekst: p.namn })))));
}
const KATEGORI_NAMN = { forteikn: "forteikn", komma: "komma", avrunding: "avrunding", parentes: "parentes", brok: "brøk", prosent: "prosent", eining: "einingar", rekkjefolgje: "rekkjefølgje", formel: "formel" };

// ===== MODUL: js/ui/ovingsark.js =====
function ovingsarkSkjerm(rot) {
  const tr = trinn(), kap = L.kapittelFor(tr);
  rot.append(topp("Øvingsark", { tilbake: true }));
  let kjelde = kap[0] ? kap[0].id : "feil", medNamn = false;
  const sel = h("select", { id: "ark-kjelde", class: "inp sel", onchange: e => { kjelde = e.target.value; } }, kap.map(c => h("option", { value: c.id, tekst: c.n })), h("option", { value: "feil", tekst: "Mine feil" }));
  const p = profil();
  rot.append(h("section", { class: "card noprint" }, h("p", { tekst: "Lag eit ark med 20 oppgåver som du kan skrive ut eller lagre som PDF. Fasiten kjem på siste side." }),
    h("div", { class: "felt" }, h("label", { for: "ark-kjelde", tekst: "Oppgåver frå" }), sel),
    p && p.namn ? h("div", { class: "row" }, h("input", { type: "checkbox", id: "ark-namn", onchange: e => { medNamn = e.target.checked; } }), h("label", { for: "ark-namn", tekst: "Ta med namnet mitt på arket" })) : null,
    h("button", { type: "button", class: "btn full", id: "lag-ark", onclick: () => {
      const H = M.nyHistorikk(T.lesJsonTrygt(A.lager, M.SETT_NOKKEL)), rng = lagRng(nyttFro());
      const lagOppg = id => { const r = M.nyOppgave(H, id, tr, { rng, begrensa: true }); /* LRU berre for nøklar ≥ 500 kort gamle */ if (r) { M.registrer(H, r.oppgave); r.oppgave.typeId = id; } return r && r.oppgave; };
      const feilT = Object.values(T.mineFeil(A.S.log, A.S.feilSkjult).grupper).flat().map(x => x.typeId);
      const ark = T.lagOvingsark(kjelde, tr, lagOppg, rng, 20, feilT);
      if (!ark) { toast(kjelde === "feil" ? "Mine feil er tom." : "Fann ingen oppgåver."); return; }
      T.skrivJson(A.lager, M.SETT_NOKKEL, M.tilLagring(H));
      A.S.ark = { kjelde, dato: iDag(), frø: ark.items.map(x => ({ g: x.typeId, fro: x.fro })) }; lagre();
      A.ark = Object.assign(ark, { medNamn }); teikn(false);
    } }, "Lag øvingsark")));
  if (A.ark) {
    const ark = A.ark, tittel = ark.kjelde === "feil" ? "Mine feil" : L.KAP[ark.kjelde].n;
    rot.append(h("section", { class: "ark", "aria-label": "Øvingsark" },
      h("h2", { tekst: "Øvingsark: " + tittel }), ark.medNamn && p && p.namn ? h("p", { tekst: T.medNamn("Namn: {namn}", "rapportforside", p, A.S.vis) }) : null,
      h("p", { class: "small", tekst: "Dato: " + T.visDato(iDag()) }),
      h("ol", { class: "arkliste" }, ark.items.map(x => h("li", null, oppgaveInnhald(x.oppgave), x.oppgave.delsporsmal ? h("ol", { type: "a" }, x.oppgave.delsporsmal.map(d => h("li", null, trygHtml(d.sporsmal)))) : null))),
      h("div", { class: "arkfasit" }, h("h2", { tekst: "Fasit" }), h("ol", null, ark.items.map(x => h("li", null, x.oppgave.delsporsmal ? x.oppgave.delsporsmal.map(d => h("span", null, d.del + ") ", trygHtml(d.svar), " ")) : trygHtml(x.oppgave.svar))))),
      h("p", { class: "small mut arkfot", tekst: X.VILKAAR_KORT })));
    rot.append(h("div", { class: "actions noprint" }, h("button", { type: "button", class: "btn", id: "skriv-ut", onclick: () => window.print() }, "Skriv ut eller lagre som PDF")));
  }
}
/** Utskrift: alltid lys, nøytral tittel, gjenoppretta etterpå. Namn kjem aldri i tittelen. */
function kopleUtskrift() {
  let tema = null;
  window.addEventListener("beforeprint", () => { tema = document.documentElement.getAttribute("data-theme"); document.documentElement.setAttribute("data-theme", "light"); document.title = A.skjerm === "rapport" ? "Matematikk som gir meining – status" : "Øvingsark – Matematikk som gir meining"; });
  window.addEventListener("afterprint", () => { if (tema) document.documentElement.setAttribute("data-theme", tema); document.title = "Matematikk som gir meining"; });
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
  if (lp.verifisert !== true) rot.append(h("p", { class: "small callout warn", tekst: "Kompetansemåla er ikkje fullt kontrollerte mot Udir (" + T.visDato(lp.hentaDato) + ")." }));
  rot.append(...seksjonar(X.omAppen(trinn()), { prefiks: "om-" }));
  rot.append(h("p", { class: "c" }, h("button", { type: "button", class: "lnk", onclick: () => gaaTil("vilkaar") }, X.VILKAAR_TITTEL), h("button", { type: "button", class: "lnk", onclick: () => gaaTil("regelbok") }, "Regelboka")));
}
function regelbokSkjerm(rot) {
  rot.append(topp("Regelboka", { tilbake: true }));
  rot.append(h("p", { class: "small", tekst: "Slik reknar appen ut tala. Verdiane under blir lesne direkte frå innstillingane i appen, og kvart døme er rekna ut av den same koden som appen bruker. Ingen av tala er kalibrerte mot elevdata." }));
  X.regelbok().filter(r => trinn() === 10 || ["karakter", "prove", "plan"].indexOf(r.id) < 0).forEach(r => rot.append(h("section", { class: "card", "aria-labelledby": "rb-" + r.id }, h("h2", { id: "rb-" + r.id, tekst: r.tittel }), h("p", { tekst: r.kva }), h("p", { class: "small" }, h("b", { tekst: "Formel: " }), r.formel),
    blokkDom({ t: "tabell", hovud: ["Parameter", "Verdi"], rader: r.parameterverdiar.map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : String(v)]) }),
    h("p", { class: "small", tekst: "Kvifor: " + r.kvifor }), h("p", { class: "small", tekst: "Avgrensing: " + r.avgrensing }), h("p", { class: "small callout", tekst: "Døme: " + r.dome.inn + " → " + r.dome.ut }), h("p", { class: "small mut", tekst: "Kjelde: " + r.kjelde }))));
}

// ===== MODUL: js/ui/plan.js =====
function motProveFull(rot) {
  const p = profil(), tr = trinn();
  rot.append(topp("Mot tentamen/eksamen", { tilbake: true }));
  if (tr !== 10) { rot.append(h("p", { class: "card", tekst: "Tentamen og eksamen er ikkje aktuelt på 7. trinn." })); return; }
  const nd = T.nesteDato(p, iDag());
  if (!nd) { rot.append(h("section", { class: "card" }, h("p", { tekst: "Legg inn datoar for tentamen eller eksamen under Profil, så får du ein plan her." }), h("button", { type: "button", class: "btn sm", onclick: () => gaaTil("innstillingar") }, "Opne profil"))); return; }
  if (A.planLukka === nd.id) { rot.append(h("section", { class: "card" }, h("p", { tekst: "Planen er lukka." }), h("button", { type: "button", class: "btn sm sec", onclick: () => { A.planLukka = null; teikn(false); } }, "Vis planen att"))); return; }
  const kap = T.relevanteKapittel(nd.type), typar = T.typePool(10, {}).filter(t => kap.indexOf(t.kapittel) >= 0).map(t => t.id);
  const pl = T.lagPlan(iDag(), nd.dato, typar, A.S.log, T.kapasitet(A.S.log, iDag()), A.S.eigen), fb = T.forebuing(A.S.log, typar, kap, iDag());
  rot.append(h("section", { class: "card", "aria-labelledby": "pl-h" }, h("h2", { id: "pl-h", tekst: T.medNamn(T.nedteljingTekst(nd) + ". Her er planen din, {namn}.", "plan", p, A.S.vis) }),
    h("p", { tekst: pl.tekst }), pl.merknad ? h("p", { class: "callout small", tekst: pl.merknad }) : null,
    h("p", { class: "small mut", tekst: (nd.type === "eksamen" || nd.type === "anna" ? "Alle kapittel er relevante." : "Kapitla er eit forslag til lokal planlegging og kjem ikkje frå læreplanen.") }),
    h("div", { class: "actions" }, h("button", { type: "button", class: "btn sm ghost", onclick: () => { A.planLukka = nd.id; teikn(false); } }, "Lukk planen"))));
  rot.append(h("section", { class: "card", "aria-labelledby": "fb-h" }, h("h2", { id: "fb-h", tekst: "Førebuing: " + fb.kategori }),
    h("ul", { class: "tips" }, h("li", { tekst: fb.grunnlag.svar + " svar i relevante kapittel" }), h("li", { tekst: Math.round(100 * fb.grunnlag.dekning) + " % av oppgåvetypane har minst tre svar" }), h("li", { tekst: Math.round(100 * fb.grunnlag.tryggleik) + " % av kapitla er minst «På god veg»" }), h("li", { tekst: Math.round(100 * fb.grunnlag.repetisjonsgjeld) + " % av dei prøvde typane treng repetisjon" }), h("li", { tekst: fb.grunnlag.fritekstKapittel + " av " + fb.grunnlag.kapittel + " kapittel har minst fire fritekstsvar" })),
    h("p", { class: "small mut", tekst: fb.merknad })));
  rot.append(h("section", { class: "card", "aria-labelledby": "pk-h2" }, h("h2", { id: "pk-h2", tekst: "Kapittel som gir mest framgang" }),
    pl.kapittel.length ? pl.kapittel.map(c => h("div", { class: "srow" }, h("span", { class: "grow" }, h("span", { tekst: c.n }), h("br"), merke(c.status)),
      h("button", { type: "button", class: "btn sm", "aria-label": "Øv på " + c.n, onclick: () => startOkt("maalretta", { kapittel: c.id, typar: c.typar, tittel: c.n }) }, "Øv"))) : h("p", { tekst: "Alt ser godt dokumentert ut. Repeter av og til." })));
}

// ===== MODUL: js/ui/kunnskap.js =====
const PROS = x => x == null ? "–" : Math.round(100 * x) + " %";
function kunnskapSkjerm(rot) {
  const tr = trinn(), p = profil(), k = T.kunnskap(A.S, tr, iDag(), A.S.eigen, A.S.kladd), mo = T.maaloppnaaing(A.S.log, tr), sm = T.samandragTekst(k, p, A.S.vis);
  rot.append(topp("Min kunnskap"));
  rot.append(h("section", { class: "card", "aria-labelledby": "mk-h" }, h("h2", { id: "mk-h", tekst: sm.tittel }), h("p", { tekst: sm.tekst }),
    h("p", { class: "small mut", tekst: "Status er ein intern indikator frå appen og ikkje ei vurdering." }),
    h("div", { class: "actions" }, h("button", { type: "button", class: "btn sm", id: "lag-rapport", onclick: () => eksportDialog() }, "Lag rapport"), h("button", { type: "button", class: "btn sm sec", onclick: () => delTekst(k, mo) }, "Del som tekst"))));
  if (tr === 10 && A.S.vis.nedteljing !== false) { const nd = T.nesteDato(p, iDag()); if (nd) { const kap = T.relevanteKapittel(nd.type), typar = T.typePool(10, {}).filter(t => kap.indexOf(t.kapittel) >= 0).map(t => t.id), fb = T.forebuing(A.S.log, typar, kap, iDag());
    rot.append(h("section", { class: "card", "aria-labelledby": "mk-d" }, h("h2", { id: "mk-d", tekst: T.nedteljingTekst(nd) }), h("p", { tekst: "Førebuing: " + fb.kategori + "." }), h("p", { class: "small mut", tekst: fb.merknad }), h("button", { type: "button", class: "lnk", onclick: () => gaaTil("motprove") }, "Opne planen"))); } }
  const ins = T.innsikter(A.S.log, { iDag: iDag(), profil: p, trinn: tr, vis: A.S.vis });
  if (ins.length) rot.append(h("section", { class: "card", "aria-labelledby": "mk-i" }, h("h2", { id: "mk-i", tekst: "Innsikt" }), ins.map(x => h("div", { class: "anb" }, h("p", { tekst: x.tekst }), h("p", { class: "small mut", tekst: x.grunnlag + " · tryggleik: " + x.tryggleik }),
    x.handling ? h("button", { type: "button", class: "btn sm sec", onclick: () => x.handling.typeId ? startOkt("oppgavetype", { typar: [x.handling.typeId], tittel: L.namnAv(x.handling.typeId) }) : x.handling.kapittel ? gaaTil("kapittel", x.handling.kapittel) : gaaTil(x.handling.skjerm) }, x.handling.tekst) : null))));
  // Måloppnåing
  const ms = h("section", { class: "card", "aria-labelledby": "mk-m" }, h("h2", { id: "mk-m", tekst: "Måloppnåing mot læreplanen" }),
    h("p", { tekst: mo.samla.minstUtvikling + " av " + mo.samla.vurderbare + " vurderbare mål har minst «Under utvikling». " + mo.samla.uprovd + " er ikkje prøvde enno." }),
    h("p", { class: "small callout", tekst: mo.avgrensing }),
    h("p", { class: "small mut", tekst: "Kjelde: " + mo.kjelde.kode + ", " + (mo.kjelde.verifisert === true ? "kontrollert" : "delvis kontrollert") + " " + T.visDato(mo.kjelde.hentaDato) + ". Koplinga er appens eigen tolking." }));
  mo.maal.forEach(m => ms.append(maalKort(m)));
  if (mo.repetisjon.length) ms.append(h("details", { class: "rv" }, h("summary", null, h("span", { tekst: "Repetisjon frå 7. trinn (" + mo.repetisjon.length + " mål)" })), mo.repetisjon.map(maalKort)));
  rot.append(ms);
  // Kvantitativt
  rot.append(h("section", { class: "card", "aria-labelledby": "mk-t" }, h("h2", { id: "mk-t", tekst: "Tal" }),
    h("div", { class: "stats" }, statBoks(k.mengd.svar, "oppgåver"), statBoks(k.mengd.aktiveDagar, "aktive dagar"), statBoks(PROS(k.dekning.del), "dekning av pensum")),
    h("details", { class: "rv" }, h("summary", null, h("span", { tekst: "Detaljar" })),
      h("ul", { class: "tips" }, h("li", { tekst: "Mengd: " + k.mengd.svar + " oppgåver, " + k.mengd.aktiveDagar + (k.mengd.aktiveDagar === 1 ? " aktiv dag" : " aktive dagar") + (tr === 10 ? ", " + k.mengd.prover + (k.mengd.prover === 1 ? " prøve" : " prøver") : "") + "." }),
        h("li", { tekst: "Treffsikkerheit: " + PROS(k.treff.forste) + " rett på første forsøk, " + PROS(k.treff.andre) + " på andre." }),
        h("li", { tekst: "Fleirval: " + PROS(k.treff.fleirval) + " rett (" + k.treff.nFleirval + " svar). Fritekst: " + PROS(k.treff.fritekst) + " rett (" + k.treff.nFritekst + " svar)." }),
        h("li", { tekst: "Kunnskapsindeks (intern indikator): " + (k.indeks == null ? "–" : Math.round(100 * k.indeks)) + (k.usikker ? ". Usikker: lite grunnlag." : ".") }),
        h("li", { tekst: "Dekning: " + k.dekning.prova + " av " + k.dekning.typar + " oppgåvetypar prøvde." })),
      h("h3", { tekst: "Utvikling dei siste åtte vekene" }), blokkDom({ t: "tabell", hovud: ["Veke", "Svar", "Rett"], rader: k.utvikling.map(u => [u.veke === 0 ? "denne" : u.veke, u.svar, u.rett]) }),
      tr === 10 && k.prover.length ? [h("h3", { tekst: "Tentamen og eksamen" }), blokkDom({ t: "tabell", hovud: ["Prøve", "Dato", "Poeng", "Anslag"], rader: k.prover.map(x => [({ haust: "Hausttentamen", var: "Vårtentamen", eksamen: "Mini-eksamen" })[x.type] || x.type, T.visDato(x.dato), x.ok + " av " + x.n, x.lo != null ? x.lo + "–" + x.hi : "–"]) }), h("p", { class: "small mut", tekst: "Karakterestimat er anslag med appens eigne grenser." })] : null),
    h("details", { class: "rv" }, h("summary", null, h("span", { tekst: "Status per kapittel" })), k.kapittel.map(c => h("div", { class: "srow" }, h("span", { class: "grow", tekst: c.n + " (" + c.svar + " svar)" }), merke(c.status))))));
  // Kvalitativt
  const KAT = [["sit", "Dette sit", "Typar med god og stabil dokumentasjon."], ["oppover", "På veg opp", "Svara i det siste er betre enn før."], ["ovMeir", "Øv meir på", "Grunnlaget er usikkert eller svakt."], ["repeter", "Repeter snart", "Det er ei stund sidan du øvde."], ["eigen", "Dette har du sjølv markert som vanskeleg", "Med ei konkret anbefaling for kvar."], ["uprovd", "Dette har du ikkje prøvd enno", "Uprøvd er ikkje det same som at du ikkje kan det."]];
  rot.append(h("section", { class: "card", "aria-labelledby": "mk-k" }, h("h2", { id: "mk-k", tekst: "Oppgåvetypar" }), KAT.map(([id, t, f]) => h("details", { class: "rv" }, h("summary", null, h("span", { tekst: t }), h("small", { tekst: String(k.kategori[id].length) })), h("p", { class: "small mut", tekst: f }),
    k.kategori[id].slice(0, 30).map(x => h("div", { class: "srow" }, h("span", { class: "grow" }, h("span", { tekst: x.namn }), x.anbefaling ? h("small", { class: "mut", tekst: " · " + x.anbefaling }) : null), h("button", { type: "button", class: "btn sm sec", "aria-label": "Øv på " + x.namn, onclick: () => startOkt("oppgavetype", { typar: [x.id], kapittel: x.kapittel, tittel: x.namn }) }, "Øv")))))));
  rot.append(h("p", { class: "c" }, h("button", { type: "button", class: "lnk", onclick: () => gaaTil("omappen") }, "Om appen"), h("button", { type: "button", class: "lnk", onclick: () => gaaTil("regelbok") }, "Regelboka")));
}
function statBoks(v, t) { return h("div", { class: "st" }, h("b", { tekst: String(v) }), h("small", { tekst: t })); }
function maalKort(m) {
  const vurd = m.vurderbar === "ja" ? "direkte" : m.vurderbar === "delvis" ? "delvis" : m.vurderbar === "nei" ? "ikkje vurderbart i appen" : "ikkje dekt";
  return h("details", { class: "rv maal" }, h("summary", null, h("span", { class: "grow", tekst: (m.tema || m.id) }), merke(m.status)),
    h("p", { class: "small", tekst: "«" + m.tekst + "» (etter " + m.etterTrinn + ". trinn)" }), h("p", { class: "small mut", tekst: "Appen kan vurdere målet: " + vurd + "." + (m.grunngjeving ? " " + m.grunngjeving : "") }),
    m.skaar != null ? h("p", { class: "small", tekst: "Intern skår " + Math.round(100 * m.skaar) + " (spenn " + Math.round(100 * m.spenn[0]) + "–" + Math.round(100 * m.spenn[1]) + "). Grunnlag: " + m.n + " svar på " + m.dagar + " dagar, " + m.fleirval + " fleirval og " + m.fritekst + " fritekst" + (m.trend != null ? ", trend " + (m.trend > 0.05 ? "opp" : m.trend < -0.05 ? "ned" : "stabil") : "") + "." }) : m.n ? h("p", { class: "small", tekst: "For lite grunnlag for skår (" + m.n + " svar)." }) : null,
    m.typar && m.typar.length ? h("p", { class: "small mut", tekst: "Typar: " + m.typar.slice(0, 6).map(t => t.namn + (t.vekt < 1 ? " (delvis)" : "")).join(", ") + (m.typar.length > 6 ? " …" : "") }) : null,
    m.neste ? h("p", { class: "small", tekst: "Neste steg: " + m.neste }) : null,
    m.typar && m.typar.length ? h("button", { type: "button", class: "btn sm sec", onclick: () => startOkt("maalretta", { typar: m.typar.map(t => t.id), tittel: m.tema }) }, "Øv på målet") : null,
    h("button", { type: "button", class: "lnk", onclick: () => gaaTil("omappen") }, "Om læreplanen"));
}
function delTekst(k, mo) {
  const t = ["Matematikk som gir meining – status", "Oppgåver: " + k.mengd.svar + ", aktive dagar: " + k.mengd.aktiveDagar, "Rett på første forsøk: " + PROS(k.treff.forste), "Mål med minst «Under utvikling»: " + mo.samla.minstUtvikling + " av " + mo.samla.vurderbare, "Dette er interne indikatorar frå appen og ikkje ei vurdering."].join("\n");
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
  s.push({ id: "samandrag", tittel: "Samandrag og nøkkeltal", blokker: [P(R.samandrag.tekst), TB(["Nøkkeltal", "Verdi"], [["Oppgåver", k.mengd.svar], ["Aktive dagar", k.mengd.aktiveDagar], ["Rett på første forsøk", PROS(k.treff.forste)], ["Dekning av pensum", PROS(k.dekning.del)], ["Kunnskapsindeks (intern indikator)", k.indeks == null ? "–" : Math.round(100 * k.indeks)]]), P("Mengd, treffsikkerheit, kompetanse og dekning er ulike ting. Kunnskapsindeksen er usikker når grunnlaget er lite.")] });
  if (er10 && R.datoar && R.datoar.neste) { const d = R.datoar; s.push({ id: "datoar", tittel: "Datoar, førebuing og plan", blokker: [P(T.nedteljingTekst(d.neste) + " (" + T.visDato(d.neste.dato) + ")."), P("Førebuing: " + d.forebuing.kategori + ". " + d.forebuing.merknad), P(d.plan.tekst + (d.plan.merknad ? " " + d.plan.merknad : "")), TB(["Kapittel", "Status"], d.plan.kapittel.map(c => [c.n, c.status]))] }); }
  s.push({ id: "innsikt", tittel: "Innsikt", blokker: R.innsikt.length ? R.innsikt.map(x => P(x.tekst + " (" + x.grunnlag + ")")) : [P("Ikkje nok grunnlag for innsikt enno.")] });
  s.push({ id: "maal", tittel: "Måloppnåing mot læreplanen", blokker: [P(R.maal.avgrensing), TB(["Mål", "Status", "Skår", "Grunnlag", "Vurderbart"], R.maal.maal.map(m => [m.tema || m.id, m.status, m.skaar == null ? "–" : Math.round(100 * m.skaar) + " (" + Math.round(100 * m.spenn[0]) + "–" + Math.round(100 * m.spenn[1]) + ")", m.n + " svar", m.vurderbar || "–"])),
    er10 && R.maal.repetisjon.length ? TB(["Repetisjon frå 7. trinn", "Status"], R.maal.repetisjon.map(m => [m.tekst, m.status])) : null, LI(R.maal.maal.map(m => m.id + ": " + m.tekst))].filter(Boolean) });
  s.push({ id: "kapittel", tittel: "Kompetanse per tema og kapittel", blokker: [TB(["Kapittel", "Status", "Svar"], R.kapittel.map(c => [c.n, c.status, c.svar])), TB(["Tema", "Mål"], Object.keys(R.maal.tema).map(t => [t, R.maal.tema[t].join(", ")]))] });
  const kat = R.typar, nm = a => a.length ? a.slice(0, 25).map(x => x.namn).join(", ") + (a.length > 25 ? " …" : "") : "Ingen.";
  s.push({ id: "typar", tittel: "Oppgåvetypar", blokker: [TB(["Gruppe", "Typar"], [["Dette sit", nm(kat.sit)], ["På veg opp", nm(kat.oppover)], ["Øv meir på", nm(kat.ovMeir)], ["Repeter snart", nm(kat.repeter)], ["Eigenvurderte", nm(kat.eigen)], ["Ikkje prøvd enno", kat.uprovd.length + " typar"], ["Mine feil", R.mineFeil.length ? R.mineFeil.map(x => x.namn + " (" + x.tal + ")").join(", ") : "Ingen."]])] });
  s.push({ id: "format", tittel: "Fleirval og fritekst", blokker: [TB(["Format", "Rett", "Svar"], [["Fleirval", PROS(R.format.fleirval), R.format.nFleirval], ["Fritekst", PROS(R.format.fritekst), R.format.nFritekst]]), P("Eit rett fleirvalssvar dokumenterer mindre enn eit rett fritekstsvar.")] });
  const FK = { forteikn: "Forteikn", komma: "Komma", avrunding: "Avrunding", parentes: "Parentesar", brok: "Brøk", prosent: "Prosent", eining: "Einingar", rekkjefolgje: "Rekkjefølgje", formel: "Formlar" };
  s.push({ id: "feil", tittel: "Typiske feil med tips", blokker: R.typiskeFeil.length ? [TB(["Feilkategori", "Tal", "Tips"], R.typiskeFeil.slice(0, 6).map(x => [FK[x.kategori] || x.kategori, x.tal, ((X.TIPSBANK.find(t => t.feilkategori === x.kategori) || {}).tekst || "").replace(/\{namn\}/g, "")]))] : [P("Ingen typiske feil er observerte.")] });
  s.push({ id: "utvikling", tittel: "Utvikling", blokker: [TB(["Veke", "Svar", "Rett"], R.utvikling.map(u => [u.veke === 0 ? "denne" : u.veke, u.svar, u.rett]))] });
  if (er10) s.push({ id: "prover", tittel: "Tentamen og eksamen", blokker: R.prover && R.prover.length ? [TB(["Prøve", "Dato", "Poeng", "Anslag"], R.prover.map(x => [({ haust: "Hausttentamen", var: "Vårtentamen", eksamen: "Mini-eksamen" })[x.type] || x.type, T.visDato(x.dato), x.ok + " av " + x.n, x.lo != null ? "anslag " + x.lo + "–" + x.hi : "–"])), P("Karakterestimata er anslag med appens eigne grenser, ikkje frå Utdanningsdirektoratet.")] : [P("Ingen prøver enno.")] });
  s.push({ id: "eigen", tittel: "Eigenvurderingar og kladd-markeringar", blokker: [P("Markert som vanskeleg: " + (R.eigenvurdering.length ? R.eigenvurdering.join(", ") : "ingen") + "."), P("Markert «treng kladd»: " + (R.kladd.length ? R.kladd.join(", ") : "ingen") + ".")] });
  s.push({ id: "neste", tittel: "Neste steg", blokker: [R.nesteSteg.length ? LI(R.nesteSteg) : P("Øv litt, så kjem det forslag.")] });
  s.push({ id: "metode", tittel: "Slik er tala rekna ut", blokker: X.regelbok().filter(r => ["vekt", "skaar", "status", "maal", "gjette", "karakter", "adaptiv", "plan"].indexOf(r.id) >= 0 && (er10 || ["karakter", "plan"].indexOf(r.id) < 0)).map(r => P(r.tittel + ": " + r.formel + ". Parametrar: " + r.parameterverdiar.map(([a, b]) => a.split(".").slice(-1)[0] + " = " + (Array.isArray(b) ? b.join("/") : b)).join(", ") + ". Døme: " + r.dome.inn + " → " + r.dome.ut + ".")) });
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
    h("p", { tekst: "Datagrunnlag: " + f.grunnlag.svar + " svar, " + f.grunnlag.aktiveDagar + (f.grunnlag.aktiveDagar === 1 ? " aktiv dag" : " aktive dagar") + (f.trinn === 10 ? ", " + f.grunnlag.prover + (f.grunnlag.prover === 1 ? " prøve" : " prøver") : "") + "." }));
  rot.append(h("div", { class: "rapport" }, forside, ...seksjonar(rapportSeksjonar(R, tr), { prefiks: "r-", alleOpne: true }),
    h("section", { class: "card vedlegg", id: "r-vedlegg" }, h("h2", { tekst: "Vedlegg A: Om appen" }), ...seksjonar(X.omAppen(tr), { prefiks: "rv-", alleOpne: true }))));
}
