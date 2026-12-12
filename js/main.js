/* «Matematikk som gir meining» – versjon 6.0. Oppstart, tilstand, navigasjon og sider.
 * Oppgåvekoden (js/tasks/) blir lasta først når han trengst. */
import { KAPITTEL, KAP, PROF, TESTS, namnAv, nivaAv, kalkAv } from "./content/kapittel.js";
import { FIGURAR } from "./content/figurar.js";
import { last, lagre, lastSett, lagreSett, eksport, importer, standard, NOKKEL, SETT } from "./state/lagring.js";
import { kapInfo, typeInfo, niva, dagRekkje, profilKap, hoydepunkt, forslag, tittelTekst } from "./state/analyse.js";
import { idag, nnDato, sidan, dstr } from "./state/tid.js";
import { esc, $, $$, toast, handling, startHendingar } from "./ui/dom.js";
import { vindauge, pille, maalar, kurve, stat, IKON } from "./ui/komponentar.js";
import { opneOkt, opneTest, lukkOverlegg, harOverlegg } from "./ui/okt.js";

const VERSJON = "6.1";
const ROOT = $("#root"), NAV = $("#nav");

/* ---------------------------------------------------------------- lager */
function minneLager() { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
let lager; try { localStorage.setItem("matte.test", "1"); localStorage.removeItem("matte.test"); lager = localStorage; } catch (e) { lager = minneLager(); }
const APP = {
  S: last(lager), sett: lastSett(lager), view: { v: "home" },
  lagre() { if (!lagre(lager, APP.S)) toast("Klarte ikkje å lagre. Er lagringsplassen full?"); },
  lagreSett() { lagreSett(lager, APP.sett); },
  render, go, feil
};
APP.lagre();
let regPromise = null;
APP.register = function () { if (!regPromise) regPromise = import("./tasks/register.js").catch(e => { regPromise = null; throw e; }); return regPromise; };

/* ---------------------------------------------------------------- tema */
function brukTema() {
  const S = APP.S, mork = S.theme === "dark" || (S.theme === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", mork ? "dark" : "light");
  document.documentElement.style.setProperty("--fs", S.fs);
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", mork ? "#0f1a20" : "#16384a");
}
brukTema();
if (window.matchMedia) { const mq = matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", brukTema); }

/* ---------------------------------------------------------------- navigasjon */
function go(v, erstatt) { APP.view = v; try { if (erstatt) history.replaceState(v, ""); else history.pushState(v, ""); } catch (e) { /* */ } render(); window.scrollTo(0, 0); const h = $("#root h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } }
window.addEventListener("popstate", e => {
  if (harOverlegg()) { lukkOverlegg(APP, true); return; }
  APP.view = (e.state && e.state.v) ? e.state : { v: "home" }; render();
});
try { history.replaceState(APP.view, ""); } catch (e) { /* */ }

function feil(er) {
  console.error(er); toast("Noko gjekk gale. Prøv igjen.");
}
window.addEventListener("error", e => { if (e && e.message && !/ResizeObserver/.test(e.message)) toast("Noko gjekk gale. Prøv å laste sida på nytt."); });
window.addEventListener("unhandledrejection", () => toast("Klarte ikkje å laste alt. Sjekk nettet og prøv igjen."));

function topp(tittel, under, tilbake) {
  return '<header class="top">' + (tilbake ? '<button type="button" class="ib" data-act="tilbake" aria-label="Tilbake">' + IKON.back + "</button>" : "") +
    "<h1>" + (under ? '<span class="sub">' + under + "</span>" : "") + tittel + '</h1><button type="button" class="ib" data-act="gaa" data-v="settings" aria-label="Innstillingar">' + IKON.gear + "</button></header>";
}
function navLinje() {
  const v = APP.view.v, cur = v === "chapter" ? "chapters" : v === "settings" ? "" : v;
  NAV.innerHTML = '<div role="list">' + [["home", "Heim", IKON.home], ["chapters", "Kapittel", IKON.book], ["tests", "Test deg", IKON.test]].map(x =>
    '<button type="button" role="listitem" data-act="gaa" data-v="' + x[0] + '" class="' + (cur === x[0] ? "on" : "") + '"' + (cur === x[0] ? ' aria-current="page"' : "") + ">" + x[2] + "<span>" + x[1] + "</span></button>").join("") + "</div>";
}
function render() {
  navLinje();
  const f = { home: sHeim, chapters: sKapittelliste, chapter: sKapittel, tests: sTestar, settings: sInnstillingar }[APP.view.v] || sHeim;
  try { ROOT.innerHTML = f(); }
  catch (er) { console.error(er); ROOT.innerHTML = '<div class="card"><h1>Noko gjekk gale</h1><p>Denne sida kunne ikkje visast. Framgangen din er trygg.</p><button type="button" class="btn" data-act="gaa" data-v="home">Til framsida</button></div>'; }
}
function profilVal() {
  return '<div class="seg" role="group" aria-label="Profil">' + Object.keys(PROF).map(k =>
    '<button type="button" data-act="profil" data-p="' + k + '" class="' + (APP.S.profile === k ? "on" : "") + '" aria-pressed="' + (APP.S.profile === k) + '">' + PROF[k].k + "</button>").join("") + "</div>";
}

/* ---------------------------------------------------------------- sider */
function framsidetittel(S, ds) {
  const t = tittelTekst(S, ds, new Date().getHours());
  return esc(t[0]) + ' <span aria-hidden="true">' + t[1] + '</span><span class="hello-sub">' + esc(t[2]) + "</span>";
}
function sHeim() {
  const S = APP.S, ds = dagRekkje(S), hl = hoydepunkt(S), sg = forslag(S), prof = PROF[S.profile];
  let h = '<header class="top"><h1 class="hello">' + framsidetittel(S, ds) + '</h1><button type="button" class="ib" data-act="gaa" data-v="settings" aria-label="Innstillingar">' + IKON.gear + "</button></header>" + profilVal();
  if (hl.length) {
    const a = hl[0];
    h += '<section class="card hero" aria-label="Framgang"><div class="hi" aria-hidden="true">' + a.i + '</div><div class="grow"><h2>' + esc(a.t) + "</h2><p>" + esc(a.d) + "</p></div></section>";
    if (hl.length > 1) h += '<div class="minis">' + hl.slice(1, 3).map(x => '<div class="mini"><span aria-hidden="true">' + x.i + "</span><div><b>" + esc(x.t) + "</b><small>" + esc(x.d) + "</small></div></div>").join("") + "</div>";
  } else h += '<section class="card hero"><div class="hi" aria-hidden="true">🚀</div><div class="grow"><h2>Klar for å byrje?</h2><p>Start med dagens fem. Fem korte oppgåver – så ser du kvar du står.</p></div></section>';
  h += '<section class="card" aria-labelledby="d5h"><div class="row"><h2 class="grow" id="d5h">🔁 Dagens fem</h2><span class="fire' + (ds.cur ? "" : " off") + '" aria-label="' + ds.cur + ' dagar på rad">🔥 ' + ds.cur + "</span></div>" +
    '<p class="small">' + (ds.today ? "Gjort i dag ✓ " + (ds.cur > 1 ? "– " + ds.cur + " dagar på rad!" : "Kom tilbake i morgon for å byggje ei rekkje.") : ds.cur ? ds.cur + (ds.cur === 1 ? " dag" : " dagar") + " på rad. Gjer dagens fem for å halde rekkja." : "Gjer dagens fem kvar dag og byggj ei rekkje.") + "</p>" +
    '<div class="seg sm" role="group" aria-label="Type oppgåver"><button type="button" data-act="dagensmodus" data-m="malretta" class="' + (S.dagens === "malretta" ? "on" : "") + '" aria-pressed="' + (S.dagens === "malretta") + '">🎯 Målretta</button><button type="button" data-act="dagensmodus" data-m="fritt" class="' + (S.dagens === "fritt" ? "on" : "") + '" aria-pressed="' + (S.dagens === "fritt") + '">🎲 Fritt frå pensum</button></div>' +
    '<p class="small mut">' + (S.dagens === "fritt" ? "Fem oppgåver frå ulike kapittel i «" + prof.n + "»." : "Fem oppgåver retta mot det du slit med, på eit passande nivå. Det du kan godt, kjem sjeldnare.") + "</p>" +
    '<button type="button" class="btn full ' + (ds.today ? "sec" : "acc") + '" data-act="dagens">' + (ds.today ? "Ta fem til" : "Start dagens fem") + "</button></section>";
  h += '<section class="card" aria-labelledby="ovh"><h2 id="ovh">💡 Øv meir på</h2>' + sg.map(x =>
    '<div class="sug"><span class="ic" aria-hidden="true">' + x.ch.i + '</span><div class="grow"><b>' + x.ch.n + "</b><small>" + esc(x.why) + '</small></div><button type="button" class="btn sm" data-act="ov" data-c="' + x.ch.id + '"' + (x.g ? ' data-g="' + x.g + '"' : "") + ' aria-label="Øv på ' + esc(x.ch.n) + '">Øv</button></div>').join("") + "</section>";
  h += '<section class="card" aria-labelledby="kh"><div class="row"><h2 class="grow" id="kh">📚 Kapitla dine</h2><button type="button" class="lnk" data-act="gaa" data-v="chapters">Sjå alle</button></div><p class="small mut">Siste 5 svar per kapittel og rette på rad.</p>' + profilKap(S).map(ch =>
    '<button type="button" class="crow" data-act="kapittel" data-c="' + ch.id + '"><span class="ic" aria-hidden="true">' + ch.i + '</span><span class="grow nm">' + ch.n + "</span>" + vindauge(S, ch.id) + "</button>").join("") + "</section>";
  return h;
}
function sKapittelliste() {
  const S = APP.S;
  let h = topp("Kapittel", PROF[S.profile].n) + profilVal() + '<p class="small mut">' + PROF[S.profile].d + "</p>";
  profilKap(S).forEach(ch => {
    const I = kapInfo(S, ch.id), lv = niva(I.score);
    h += '<button type="button" class="item" data-act="kapittel" data-c="' + ch.id + '"><span class="ic big" aria-hidden="true">' + ch.i + '</span><span class="grow"><b>' + ch.n + '</b><span class="meta">' + pille(lv) +
      "<small>" + ch.g.length + " oppgåvetypar" + (I.L.length ? " · " + I.L.length + " løyste" : "") + "</small></span>" + vindauge(S, ch.id) + "</span></button>";
  });
  return h;
}
function sKapittel() {
  const S = APP.S, ch = KAP[APP.view.c]; if (!ch) { setTimeout(() => go({ v: "chapters" }, true)); return ""; }
  const I = kapInfo(S, ch.id), lv = niva(I.score), provd = [], svake = [], sterke = [], uprovd = [];
  ch.g.forEach(g => { const si = typeInfo(S, g); if (!si.n) uprovd.push(g); else { provd.push(g); if (si.score >= 0.75 && si.n >= 2) sterke.push([g, si]); else if (si.score < 0.55) svake.push([g, si]); } });
  svake.sort((a, b) => a[1].score - b[1].score); sterke.sort((a, b) => b[1].score - a[1].score);
  const nu = Date.now(), veke = I.L.filter(e => nu - e.t < 7 * 864e5), dagar = {}; I.L.forEach(e => { dagar[dstr(new Date(e.t))] = 1; });
  const forste = I.L.filter(e => e.r === 2).length, fraTest = I.L.filter(e => e.s === "t").length;
  let h = topp(ch.n, '<span aria-hidden="true">' + ch.i + "</span> Kapittel", true);
  h += '<section class="card"><h2>Siste 5 svar</h2><p class="small mut">Grøn = rett, gul = rett på andre forsøk, raud = feil.</p>' + vindauge(S, ch.id, true) +
    '<button type="button" class="btn full acc" data-act="ov" data-c="' + ch.id + '" style="margin-top:12px">Øv på kapittelet</button><p class="small mut c">Oppgåvene blir laga på nytt kvar gong – du går aldri tom.</p></section>';
  h += '<section class="card"><h2>🧠 Kunnskap no</h2><div class="row">' + maalar(I.score) + '<div class="grow"><p>' + pille(lv) + '</p><p class="small">' +
    (I.score === null ? "Løys nokre oppgåver, så viser analysen kvar du står." : "Ut frå dei siste " + Math.min(12, I.L.length) + " svara i kapittelet, der dei nyaste tel mest. " +
      ({ sikker: "Du har god kontroll. Hald det ved like med dagens fem.", god: "Godt grunnlag. Øv på det som står under «mest å hente».", arbeid: "Du er på veg. Ta nokre oppgåver kvar dag, så stig dette fort.", treng: "Her er det mykje å hente. Start med éin oppgåvetype om gongen." }[lv.k] || "")) +
    '</p><p class="small mut">Du har prøvd ' + provd.length + " av " + ch.g.length + " oppgåvetypar.</p></div></div>" + (kurve(I.L) ? '<p class="small mut" style="margin:10px 0 2px">Utvikling (glidande snitt av 5 svar)</p>' + kurve(I.L) : "");
  if (sterke.length) h += '<h3>💪 Dette sit</h3><div class="chips">' + sterke.slice(0, 6).map(x => '<button type="button" class="chip ok" data-act="ov" data-c="' + ch.id + '" data-g="' + x[0] + '">' + esc(namnAv(x[0])) + "</button>").join("") + "</div>";
  if (svake.length) h += '<h3>🎯 Mest å hente</h3><div class="chips">' + svake.slice(0, 6).map(x => '<button type="button" class="chip no" data-act="ov" data-c="' + ch.id + '" data-g="' + x[0] + '">' + esc(namnAv(x[0])) + " · " + x[1].ok + "/" + x[1].n + "</button>").join("") + "</div>";
  if (uprovd.length) h += '<h3>🆕 Ikkje prøvd enno</h3><div class="chips">' + uprovd.slice(0, 8).map(g => '<button type="button" class="chip" data-act="ov" data-c="' + ch.id + '" data-g="' + g + '">' + esc(namnAv(g)) + "</button>").join("") + (uprovd.length > 8 ? '<span class="small mut">+ ' + (uprovd.length - 8) + " til</span>" : "") + "</div>";
  h += '<p class="small mut">Trykk på ein oppgåvetype for å øve berre på den.</p></section>';
  h += '<section class="card"><h2>📋 Kva du har gjort</h2><div class="stats">' + stat(I.L.length, "oppgåver løyste") + stat(I.L.length ? Math.round(forste / I.L.length * 100) + " %" : "–", "rett på første forsøk") + stat(I.best, "flest rette på rad") +
    stat(Object.keys(dagar).length, "dagar øvd") + stat(veke.length, "denne veka") + stat(fraTest, "frå testar") + "</div>" + (I.last ? '<p class="small mut">Sist øvd ' + sidan(I.last) + ".</p>" : "") + "</section>";
  h += '<section class="card"><h2>📖 Kort forklart</h2><ul class="tips">' + ch.tips.map(t => "<li>" + esc(t) + "</li>").join("") + "</ul>" +
    ch.fig.filter(k => FIGURAR[k]).map(k => '<figure class="fig">' + FIGURAR[k].svg + '<figcaption class="small mut">' + FIGURAR[k].cap + "</figcaption></figure>").join("") + "</section>";
  h += '<section class="card"><h2>Alle oppgåvetypar</h2>' + ch.g.map(g => {
    const si = typeInfo(S, g), l = niva(si.n ? si.score : null), nv = nivaAv(g);
    return '<button type="button" class="srow" data-act="ov" data-c="' + ch.id + '" data-g="' + g + '"><span class="grow">' + esc(namnAv(g)) + (kalkAv(g) ? ' <span class="kalk" title="Kalkulator er lov">🖩</span>' : "") +
      '</span><span class="nv" aria-label="Nivå ' + nv + '">' + "●".repeat(nv) + '<span class="nv0">' + "●".repeat(3 - nv) + '</span></span><span class="small mut">' + (si.n ? si.ok + "/" + si.n : "") + '</span><i class="dot" style="background:' + l.c + '" aria-label="' + l.t + '"></i></button>';
  }).join("") + '<p class="small mut">● = vanskenivå 1–3.</p></section>';
  return h;
}
function sTestar() {
  const S = APP.S;
  let h = topp("Test deg", "Mini-tentamen") + '<p class="small mut">Nye, tilfeldige oppgåver kvar gong. Du får ikkje vite om svara er rette før du leverer. Etterpå får du ein rapport, forslag til øving og eit karakteranslag.</p>';
  Object.keys(TESTS).forEach(k => {
    const T = TESTS[k], hist = S.tests.filter(x => x.type === k), sist = hist[hist.length - 1];
    h += '<section class="card"><div class="row"><span class="ic big" aria-hidden="true">' + T.i + '</span><div class="grow"><h2>' + T.n + '</h2><p class="small mut">' + T.d + "</p></div></div>";
    if (hist.length) h += '<div class="hist" role="img" aria-label="Karakterar på dei siste testane: ' + hist.slice(-8).map(x => x.grade).join(", ") + '">' + hist.slice(-8).map(x => '<span class="hb" style="--h:' + x.grade * 15 + 'px"><i></i><b>' + x.grade + "</b></span>").join("") + "</div>" +
      '<p class="small mut">Sist: karakter ' + sist.grade + (sist.lo !== undefined && sist.lo !== sist.hi ? " (sannsynleg " + sist.lo + "–" + sist.hi + ")" : "") + " (" + sist.ok + "/" + sist.n + " rett) " + sidan(sist.ts || Date.now()) + ".</p>";
    h += '<button type="button" class="btn full" data-act="test" data-t="' + k + '">Start ' + T.n.toLowerCase() + "</button></section>";
  });
  h += '<p class="small mut">Karakteren blir vist som eit anslag med eit sannsynleg spenn. På ei ekte prøve tel òg framgangsmåte, forklaringar og fleire oppgåvetypar.</p>';
  return h;
}
function val(k, v, t, d) { const on = APP.S[k] === v; return '<label class="' + (on ? "on" : "") + '"><input type="radio" name="' + k + '" value="' + v + '"' + (on ? " checked" : "") + ' data-chg="radio"><span><b>' + t + "</b><small>" + d + "</small></span></label>"; }
function sInnstillingar() {
  const S = APP.S;
  let h = topp("Innstillingar", "", true);
  h += '<section class="card"><h2 id="pfh">Profil</h2><div class="opts" role="radiogroup" aria-labelledby="pfh">' + Object.keys(PROF).map(k => val("profile", k, PROF[k].n, PROF[k].d + " " + PROF[k].ch.length + " kapittel.")).join("") + "</div></section>";
  h += '<section class="card"><h2 id="dfh">Dagens fem</h2><div class="opts" role="radiogroup" aria-labelledby="dfh">' + val("dagens", "malretta", "🎯 Målretta", "Mest oppgåver frå kapittel og oppgåvetypar du har svart feil på, på eit nivå som passar.") + val("dagens", "fritt", "🎲 Fritt frå pensum", "Tilfeldige oppgåver frå ulike kapittel i profilen.") + "</div></section>";
  h += '<section class="card"><h2>Utsjånad</h2><div class="seg sm" role="group" aria-label="Tema">' + [["light", "Lys"], ["dark", "Mørk"], ["auto", "Følg telefonen"]].map(x => '<button type="button" data-act="tema" data-t="' + x[0] + '" class="' + (S.theme === x[0] ? "on" : "") + '" aria-pressed="' + (S.theme === x[0]) + '">' + x[1] + "</button>").join("") + "</div>" +
    '<label class="row" for="fs" style="margin-top:10px"><span class="grow">Tekststorleik</span><b id="fsv">' + Math.round(S.fs * 100) + ' %</b></label><input type="range" id="fs" min="0.85" max="1.3" step="0.05" value="' + S.fs + '" data-inp="fs"></section>';
  h += '<section class="card"><h2>Sikkerheitskopi</h2><p class="small mut">Lagre all framgang som ei fil, til dømes i Google Drive. Fila kan hentast inn att på same eller ei anna eining.</p>' +
    '<button type="button" class="btn full" data-act="eksport">⬇ Lagre sikkerheitskopi</button><label class="btn ghost full" style="margin-top:8px">⬆ Hent inn frå fil<input type="file" id="imp" accept=".json,application/json" class="sr-only" data-chg="importfil"></label><div id="impm" aria-live="polite"></div></section>';
  h += '<section class="card"><h2>Nullstill</h2><p class="small mut">Slettar all framgang, rekkjer og testresultat på denne eininga.</p><button type="button" class="btn ghost full danger" data-act="nullstill">Nullstill alt</button></section>';
  h += '<p class="small mut c">Matematikk som gir meining · versjon ' + VERSJON + " · alt blir lagra berre på denne eininga.</p>";
  return h;
}

/* ---------------------------------------------------------------- handlingar */
function lastaFeil(er) { console.error(er); toast("Klarte ikkje å laste oppgåvene. Sjekk nettet og prøv igjen."); }
handling({
  tilbake: () => history.back(),
  gaa: el => go({ v: el.dataset.v }),
  kapittel: el => go({ v: "chapter", c: el.dataset.c }),
  profil: el => { APP.S.profile = el.dataset.p; APP.lagre(); render(); toast("Profil: " + PROF[APP.S.profile].n); },
  dagensmodus: el => { APP.S.dagens = el.dataset.m; APP.lagre(); render(); },
  dagens: () => APP.register().then(reg => opneOkt(APP, reg, { kind: "dagens" })).catch(lastaFeil),
  ov: el => APP.register().then(reg => opneOkt(APP, reg, { kind: el.dataset.g ? "type" : "kap", ch: el.dataset.c, g: el.dataset.g || null })).catch(lastaFeil),
  test: el => APP.register().then(reg => opneTest(APP, reg, el.dataset.t)).catch(lastaFeil),
  tema: el => { APP.S.theme = el.dataset.t; APP.lagre(); brukTema(); render(); },
  radio: el => { APP.S[el.name] = el.value; APP.lagre(); render(); const f = $('input[name="' + el.name + '"]:checked'); if (f) f.focus(); },
  fs: el => { APP.S.fs = +el.value; $("#fsv").textContent = Math.round(APP.S.fs * 100) + " %"; brukTema(); APP.lagre(); },
  eksport: () => {
    const txt = eksport(APP.S, idag()), namn = "matte-framgang-" + idag() + ".json", blob = new Blob([txt], { type: "application/json" });
    try { const f = new File([blob], namn, { type: "application/json" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: "Matte – framgang" }).catch(() => { /* avbrote */ }); return; } } catch (e) { /* */ }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = namn; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  },
  importfil: el => {
    const f = el.files && el.files[0]; if (!f) return; const rd = new FileReader(), m = $("#impm");
    rd.onload = () => {
      const r = importer(rd.result);
      if (!r.ok) { m.innerHTML = '<div class="fb bad">' + esc(r.feil) + "</div>"; return; }
      m.innerHTML = '<div class="fb info">Kopien er frå ' + esc(r.dato ? nnDato(r.dato) : "ukjend dato") + ' og erstattar framgangen på denne eininga.</div><button type="button" class="btn full" data-act="importok">Hent inn kopien</button>';
      APP._import = r.data;
    };
    rd.readAsText(f);
  },
  importok: () => { if (!APP._import) return; APP.S = APP._import; APP._import = null; APP.lagre(); brukTema(); toast("Framgangen er henta inn"); go({ v: "home" }); },
  nullstill: el => {
    if (!el.dataset.arm) { el.dataset.arm = "1"; el.textContent = "Trykk igjen for å stadfeste"; setTimeout(() => { if (el.isConnected) { delete el.dataset.arm; el.textContent = "Nullstill alt"; } }, 4000); return; }
    const behald = { theme: APP.S.theme, fs: APP.S.fs, profile: APP.S.profile };
    APP.S = Object.assign(standard(), behald); APP.sett = new Set(); try { lager.removeItem(SETT); } catch (e) { /* */ } APP.lagre(); toast("Nullstilt"); go({ v: "home" });
  }
});
startHendingar(feil);
render();
/* Last oppgåvekoden i bakgrunnen når sida er vist, så første økt startar raskt. */
(window.requestIdleCallback || (f => setTimeout(f, 800)))(() => { APP.register().catch(() => { /* prøver igjen ved behov */ }); });
window.MX = { APP, versjon: VERSJON };
