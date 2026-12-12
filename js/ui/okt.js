/* Overlegg for øving, dagens fem og mini-tentamen med rapport. */
import { KAP, TESTS, namnAv, kalkAv, kapittelAv } from "../content/kapittel.js";
import { kapInfo, dagRekkje, karakter, karakterSpenn } from "../state/analyse.js";
import { dagensFem, testUtval, vektaVal } from "../state/utval.js";
import { idag, nnDato, mmss } from "../state/tid.js";
import { rett, erTomt } from "../core/retting.js";
import { diagnoser } from "../core/diagnose.js";
import { esc, $, $$, toast, annonser, handling } from "./dom.js";
import { vindauge } from "./komponentar.js";
import { kladd } from "./kladd.js";

let OV = null, SES = null, APP = null, REG = null, sistFokus = null;
export function harOverlegg() { return !!OV; }
/* For automatiske testar: les gjeldande oppgåve (endrar ingenting). */
window.__mxOkt = () => (SES ? { kind: SES.kind, i: SES.i, n: SES.items.length, v: SES.items[SES.i] && SES.items[SES.i].v } : null);

/* ---------------------------------------------------------------- overlegg */
function opne(tittelId) {
  if (!OV) {
    sistFokus = document.activeElement;
    OV = document.createElement("div"); OV.id = "ov"; OV.setAttribute("role", "dialog"); OV.setAttribute("aria-modal", "true"); OV.setAttribute("aria-labelledby", tittelId || "ovt");
    document.body.appendChild(OV); document.body.style.overflow = "hidden";
    $("#root").setAttribute("aria-hidden", "true"); $("#nav").setAttribute("aria-hidden", "true");
    try { history.pushState(Object.assign({}, APP.view, { _ov: 1 }), ""); } catch (e) { /* */ }
  }
  return OV;
}
export function lukkOverlegg(app, fraPop) {
  if (!OV) return; if (SES && SES.timer) clearInterval(SES.timer);
  OV.remove(); OV = null; SES = null; document.body.style.overflow = "";
  $("#root").removeAttribute("aria-hidden"); $("#nav").removeAttribute("aria-hidden");
  if (!fraPop) { try { history.back(); } catch (e) { /* */ } } else app.render();
  if (sistFokus && sistFokus.isConnected) try { sistFokus.focus(); } catch (e) { /* */ }
}
function fokuserTittel() { const t = $("#ovt", OV); if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); } }

/* ---------------------------------------------------------------- svarfelt */
function tastar(c) {
  if (c.t === "prim") return ["·", "^", "²", "³"];
  if (c.t === "std") return [",", "·", "10", "^", "−"];
  if (c.t === "pow") return ["^", "−", "(", ")"];
  if (c.t === "fakt") return ["x", "²", "(", ")", "·", "−", "+"];
  if (c.t === "expr") { const v = (c.vars || "x").split(""); return v.concat(["²", "(", ")", "/", "·", "−", "+"]).concat(/pi/.test(c.v) ? ["π"] : []).filter((x, i, a) => a.indexOf(x) === i); }
  if (c.t === "frac") return ["/", "−", ","];
  if (c.t === "assign") return Object.keys(c.v).concat(["=", ",", "−"]);
  if (c.t === "ineq") return ["x", "<", ">", "−"];
  if (c.t === "num" && /pi/.test(c.v)) return ["π", "·", ",", "−"];
  if (c.t === "num" && c.var) return [c.var, "=", "−", ","];
  return ["−", ",", "/"];
}
function tastatur(list) { return '<div class="keys" role="group" aria-label="Teikn">' + list.map(k => '<button type="button" data-act="tast" data-k="' + esc(k) + '" aria-label="Set inn ' + esc(k) + '">' + esc(k) + "</button>").join("") + "</div>"; }
function svarfelt(c, verdi, valt, enter) {
  if (c.t === "choice") return '<div class="choice" role="group" aria-label="Svaralternativ">' + c.oh.map((o, j) => '<button type="button" data-act="' + (enter === "testsvar" ? "testval" : "val") + '" data-c="' + j + '" class="' + (valt === j ? "sel" : "") + '" aria-pressed="' + (valt === j) + '">' + o + "</button>").join("") + "</div>";
  if (c.t === "list") return c.labels.map((l, j) => '<div class="row lrow"><label for="ovl' + j + '">' + l + '</label><input class="inp" id="ovl' + j + '" data-l="' + j + '" inputmode="decimal" autocomplete="off" data-enter="' + enter + '" value="' + esc((verdi || [])[j] || "") + '"></div>').join("") + tastatur(["−", ","]);
  const mode = c.t === "num" && !c.var && !/pi/.test(c.v) ? "decimal" : "text";
  return '<label class="sr-only" for="ovi">Svaret ditt</label><input class="inp" id="ovi" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="' + mode + '" placeholder="Skriv svaret" data-enter="' + enter + '" value="' + esc(verdi || "") + '">' + tastatur(tastar(c));
}
function lesSvar(c) {
  if (c.t === "list") return $$("[data-l]", OV).map(i => i.value);
  if (c.t === "choice") { const s = $(".choice button.sel", OV); return s ? +s.dataset.c : null; }
  const i = $("#ovi", OV); return i ? i.value : "";
}
function oppgaveHtml(v) {
  return '<p class="tq">' + v.sporsmal + "</p>" + (v.figur ? '<div class="figwrap">' + v.figur + "</div>" : "") + (v.tabell ? '<div class="tabwrap">' + v.tabell + "</div>" : "") +
    (v.kode ? '<pre class="code" tabindex="0">' + esc(v.kode) + "</pre>" : "") + (v.uttrykk ? '<div class="mathbox">' + v.uttrykk + "</div>" : "");
}
function visSvar(c, a) { if (erTomt(a)) return "–"; if (c.t === "choice") return c.oh[a]; return esc(Array.isArray(a) ? a.join(", ") : a); }
function erRett(c, a) { if (erTomt(a)) return false; return rett(c, a).ok; }
function diag(v, a) { return diagnoser(v.retting, a, v.typiskeFeil, (KAP[kapittelAv(v.id)] || {}).tema, v.prosentsvar); }
let sistInput = null;
document.addEventListener("focusin", e => { if (e.target.matches && e.target.matches("#ov input.inp")) sistInput = e.target; });

/* ---------------------------------------------------------------- lage oppgåver */
function ny(id) {
  const v = REG.lagNy(id, APP.sett); if (!v) return null;
  APP.sett.add(v.fingeravtrykk); APP.lagreSett(); return v;
}
function loggSvar(g, r, kjelde) { APP.S.log.push({ t: Date.now(), g, c: kapittelAv(g), r, s: kjelde }); APP.lagre(); }

/* ---------------------------------------------------------------- øving og dagens fem */
export function opneOkt(app, reg, o) {
  APP = app; REG = reg;
  if (o.kind === "dagens") { const ids = dagensFem(APP.S, Math.random); if (!ids.length) return; SES = { kind: "dagens", items: [], i: 0, list: ids }; }
  else SES = { kind: o.kind, ch: o.ch || kapittelAv(o.g), g: o.g || null, items: [], i: 0 };
  if (!nesteOppgave()) { toast("Klarte ikkje å lage ei oppgåve. Prøv igjen."); SES = null; return; }
  opne(); teiknOkt(); fokuserTittel();
}
function nesteOppgave() {
  for (let forsok = 0; forsok < 5; forsok++) {
    let g;
    if (SES.kind === "dagens") g = SES.list[SES.items.length];
    else if (SES.kind === "type" || SES.kind === "liknande") g = SES.g;
    else { const sist = SES.items.length ? SES.items[SES.items.length - 1].g : null; g = vektaVal(APP.S, KAP[SES.ch].g, sist, Math.random, kapInfo(APP.S, SES.ch).score); }
    if (!g) return false;
    const v = ny(g);
    if (v) { SES.items.push({ g, v, forsok: 0, hint: false, ferdig: false, r: null }); return true; }
    if (SES.kind === "dagens") SES.list[SES.items.length] = KAP[kapittelAv(g)].g[0];
  }
  return false;
}
function teiknOkt() {
  const it = SES.items[SES.i], dagens = SES.kind === "dagens";
  if (!it) return dagensSamandrag();
  const chId = kapittelAv(it.g), ch = KAP[chId], v = it.v;
  const tittel = dagens ? "Dagens fem" : SES.kind === "type" ? esc(namnAv(SES.g)) : ch.n;
  let h = '<div class="in"><div class="hd"><button type="button" class="ib" data-act="lukk" aria-label="Lukk">✕</button><h1 id="ovt">' + tittel + "</h1></div>";
  h += '<div class="livewin"><span class="small"><span aria-hidden="true">' + ch.i + "</span> " + ch.n + "</span>" + vindauge(APP.S, chId) + "</div>";
  if (dagens) h += '<div class="bar" role="progressbar" aria-label="Framdrift" aria-valuemin="0" aria-valuemax="' + SES.list.length + '" aria-valuenow="' + SES.i + '"><i style="width:' + (SES.i / SES.list.length * 100) + '%"></i></div>';
  h += '<article class="card qcard"><span class="badge">' + (dagens ? (SES.i + 1) + " av " + SES.list.length + " · " : "") + esc(namnAv(it.g)) + (kalkAv(it.g) ? ' · <span class="kalk">🖩 kalkulator er lov</span>' : "") + "</span>" + oppgaveHtml(v);
  h += '<div id="hb"></div><div id="ia">' + svarfelt(v.retting, null, null, "sjekk") + '</div><div id="fbk" aria-live="polite"></div><div id="fas"></div>';
  h += '<div class="actions" id="acts"><button type="button" class="btn ghost" data-act="hint">💡 Hint</button><button type="button" class="btn ghost" data-act="kladd" aria-expanded="false">✏️ Kladd</button>' + (v.retting.t !== "choice" ? '<button type="button" class="btn" data-act="sjekk">Sjekk svaret</button>' : "") + '</div><div id="padw"></div></article></div>';
  OV.innerHTML = h; OV.scrollTop = 0;
  const inp = $("#ovi", OV) || $("[data-l]", OV); if (inp && !matchMedia("(pointer: coarse)").matches) inp.focus({ preventScroll: true });
}
function fb(kl, m) { $("#fbk", OV).innerHTML = '<div class="fb ' + kl + '">' + m + "</div>"; }
const ROS = ["Rett! 🎉", "Heilt rett! 💪", "Ja, det stemmer! ⭐", "Rett – godt jobba!", "Rett! Du har metoden."];
function sjekk() {
  const it = SES && SES.items[SES.i]; if (!it || it.ferdig) return;
  const c = it.v.retting, svar = lesSvar(c);
  if (erTomt(svar)) { fb("info", c.t === "choice" ? "Vel eit svar." : "Skriv eit svar først."); return; }
  const r = rett(c, svar);
  if (r.ok) return avslutt(it.forsok ? 1 : 2);
  if (c.t === "choice") $$(".choice button.sel", OV).forEach(x => { x.classList.add("wrong"); x.classList.remove("sel"); x.setAttribute("aria-pressed", "false"); });
  const dm = r.msg ? "" : diag(it.v, svar);
  it.forsok++;
  if (it.forsok >= 2) return avslutt(0, false, r.msg || dm);
  fb("bad", esc(r.msg || dm || "Ikkje heilt. Sjekk eitt steg om gongen og prøv igjen.") + (it.hint ? "" : " Du kan få eit hint."));
  if (!$("[data-act=vis]", OV)) $("#acts", OV).insertAdjacentHTML("beforeend", '<button type="button" class="btn ghost" data-act="vis">Vis svaret</button>');
}
function avslutt(r, gavOpp, dm) {
  const it = SES.items[SES.i]; it.ferdig = true; it.r = r;
  loggSvar(it.g, r, SES.kind === "dagens" ? "d" : "o");
  const chId = kapittelAv(it.g), I = kapInfo(APP.S, chId), ch = KAP[chId];
  if (r === 2) fb("ok", ROS[Math.floor(Math.random() * ROS.length)] + (I.streak >= 3 ? " 🔥 " + I.streak + " rette på rad!" : ""));
  else if (r === 1) fb("ok", "Rett på andre forsøk. Det tel ikkje i rekkja, men du fann feilen sjølv – det er god læring.");
  else fb("bad", gavOpp ? "Her er løysinga. Les metoden, og prøv ei liknande oppgåve." : (dm ? esc(dm) + " " : "") + "Sjå korleis det kan gjerast:");
  $("#fas", OV).innerHTML = '<div class="fasit"><b>Fasit</b><div class="big">' + it.v.svar + '</div><p class="small"><b>Metode:</b> ' + it.v.metode + "</p>" +
    (r < 2 && it.v.hint ? '<p class="small"><b>Tips til neste gong:</b> ' + it.v.hint + "</p>" : "") + "</div>";
  const lw = $(".livewin", OV); if (lw) lw.innerHTML = '<span class="small"><span aria-hidden="true">' + ch.i + "</span> " + ch.n + "</span>" + vindauge(APP.S, chId);
  $$("input", OV).forEach(i => { i.disabled = true; }); $$(".keys button, .choice button", OV).forEach(b => { b.disabled = true; });
  const sist = SES.kind === "dagens" && SES.i === SES.list.length - 1;
  let a = SES.kind === "dagens" ? "" : '<button type="button" class="btn sec" data-act="lukk">Ferdig</button>';
  if (r < 2 && SES.kind !== "dagens") a += '<button type="button" class="btn ghost" data-act="liknande">🔁 Ei liknande oppgåve</button>';
  a += '<button type="button" class="btn ' + (SES.kind === "dagens" ? "full" : "") + '" data-act="neste">' + (sist ? "Sjå resultatet" : "Neste oppgåve →") + "</button>";
  $("#acts", OV).innerHTML = a; const nb = $("[data-act=neste]", OV); if (nb) nb.focus({ preventScroll: true });
  annonser(r === 2 ? "Rett svar." : r === 1 ? "Rett på andre forsøk." : "Feil svar. Fasit er vist.");
}
function dagensSamandrag() {
  const for0 = dagRekkje(APP.S); if (APP.S.days.indexOf(idag()) < 0) { APP.S.days.push(idag()); APP.lagre(); }
  const ds = dagRekkje(APP.S), ok = SES.items.filter(x => x.r === 2).length;
  let h = '<div class="in"><div class="hd"><button type="button" class="ib" data-act="lukk" aria-label="Lukk">✕</button><h1 id="ovt">Dagens fem</h1></div>';
  h += '<section class="card c"><div class="huge" aria-hidden="true">🔥</div><h2>' + ds.cur + (ds.cur === 1 ? " dag" : " dagar") + ' på rad</h2><p class="small mut">' + (ds.cur > for0.cur ? "Rekkja auka i dag! " : "Dagens fem var alt gjort i dag – ekstra øving tel like mykje for læringa. ") + (ds.best > ds.cur ? "Rekorden din er " + ds.best + " dagar." : ds.cur > 1 ? "Det er rekorden din!" : "") + "</p></section>";
  h += '<section class="card"><h2>' + ok + " av " + SES.items.length + " rett på første forsøk</h2>" + SES.items.map(x => '<div class="res"><span>' + (x.r === 2 ? "✅" : x.r === 1 ? "🟡" : "❌") + " " + esc(namnAv(x.g)) + "</span>" + vindauge(APP.S, kapittelAv(x.g)) + "</div>").join("") +
    '</section><div class="actions"><button type="button" class="btn sec" data-act="lukk">Ferdig for i dag</button><button type="button" class="btn" data-act="femtil">Ta fem til</button></div></div>';
  OV.innerHTML = h; OV.scrollTop = 0; fokuserTittel();
}

/* ---------------------------------------------------------------- mini-tentamen */
export function opneTest(app, reg, type) {
  APP = app; REG = reg;
  const items = testUtval(APP.S, type, Math.random).map(x => ({ g: x.g, part: x.part, v: ny(x.g), a: null, sek: 0 })).filter(x => x.v);
  if (!items.length) { toast("Klarte ikkje å lage testen. Prøv igjen."); return; }
  SES = { kind: "test", type, items, i: 0, start: Date.now(), vist: Date.now() };
  opne(); teiknTest(); fokuserTittel();
  SES.timer = setInterval(() => { const t = $("#tmr", OV); if (t && SES) t.textContent = "⏱ " + mmss((Date.now() - SES.start) / 1000); }, 1000);
}
function lagreTestsvar() { const it = SES.items[SES.i]; if (!it) return; it.a = lesSvar(it.v.retting); it.sek += (Date.now() - SES.vist) / 1000; }
function teiknTest() {
  const T = SES, it = T.items[T.i], n = T.items.length, eks = T.type === "eksamen";
  let h = '<div class="in"><div class="hd"><button type="button" class="ib" data-act="testlukk" aria-label="Avbryt testen">✕</button><h1 id="ovt">' + TESTS[T.type].n + '</h1><span class="tmr" id="tmr" aria-label="Tid brukt">⏱ ' + mmss((Date.now() - T.start) / 1000) + "</span></div>";
  h += '<nav class="tdots" aria-label="Oppgåver i testen">' + T.items.map((x, j) => '<button type="button" data-act="testhopp" data-j="' + j + '" class="' + (j === T.i ? "cur " : "") + (erTomt(x.a) ? "" : "ans") + '" aria-label="Oppgåve ' + (j + 1) + (erTomt(x.a) ? ", ikkje svart" : ", svart") + '"' + (j === T.i ? ' aria-current="step"' : "") + ">" + (j + 1) + "</button>").join("") + "</nav>";
  if (eks && (T.i === 0 || T.items[T.i - 1].part !== it.part)) h += '<div class="callout ' + (it.part === 1 ? "warn" : "") + '"><b>' + (it.part === 1 ? "Del 1 – utan hjelpemiddel" : "Del 2 – med hjelpemiddel") + "</b>" + (it.part === 1 ? "Rekn i hovudet eller på papir." : "No kan du bruke kalkulator. Skriv utrekningane på papir slik du gjer på eksamen.") + "</div>";
  h += '<article class="card qcard"><span class="badge">Oppgåve ' + (T.i + 1) + " av " + n + (eks ? " · del " + it.part : "") + "</span>" + oppgaveHtml(it.v) + svarfelt(it.v.retting, it.a, it.a, "testsvar") +
    '<div class="actions"><button type="button" class="btn ghost" data-act="kladd" aria-expanded="false">✏️ Kladd</button></div><div id="padw"></div></article>';
  h += '<div class="row tnav"><button type="button" class="btn sec grow" data-act="testforrige"' + (T.i ? "" : " disabled") + ">← Førre</button>" + (T.i < n - 1 ? '<button type="button" class="btn grow" data-act="testneste">Neste →</button>' : '<button type="button" class="btn acc grow" data-act="testlever">Lever</button>') + "</div>";
  h += '<p class="small mut c">Du kan hoppe over oppgåver og gå tilbake. Ingen fasit før du leverer.</p></div>';
  OV.innerHTML = h; OV.scrollTop = 0; T.vist = Date.now();
}
function leverTest() {
  const T = SES; clearInterval(T.timer); T.timer = null;
  const n = T.items.length, totSek = (Date.now() - T.start) / 1000;
  T.items.forEach(x => { x.ok = erRett(x.v.retting, x.a); x.dm = x.ok || erTomt(x.a) ? "" : diag(x.v, x.a); APP.S.log.push({ t: Date.now(), g: x.g, c: kapittelAv(x.g), r: x.ok ? 2 : 0, s: "t" }); });
  const ok = T.items.filter(x => x.ok).length, g = karakter(ok / n), sp = karakterSpenn(ok, n);
  const forrige = APP.S.tests.filter(x => x.type === T.type).slice(-1)[0];
  const rec = { type: T.type, date: idag(), ts: Date.now(), ok, n, grade: g, lo: sp.lo, hi: sp.hi, sec: Math.round(totSek), items: T.items.map(x => ({ g: x.g, c: kapittelAv(x.g), ok: x.ok })) };
  APP.S.tests.push(rec); APP.lagre();
  rapport(T, rec, forrige);
}
function spennTekst(r) { return r.lo === r.hi ? "" : r.lo + "–" + r.hi; }
function unik(a) { return a.filter((x, i) => a.indexOf(x) === i); }
function rapport(T, rec, forrige) {
  const n = rec.n, ok = rec.ok, g = rec.grade, eks = T.type === "eksamen";
  let neste = null; if (g < 6) for (let k = ok + 1; k <= n; k++) if (karakter(k / n) > g) { neste = k - ok; break; }
  const rette = T.items.filter(x => x.ok), feil = T.items.filter(x => !x.ok);
  const raskast = rette.slice().sort((a, b) => a.sek - b.sek)[0], seinast = T.items.slice().sort((a, b) => b.sek - a.sek)[0];
  const hist = APP.S.tests.filter(x => x.type === T.type);
  let h = '<div class="in"><div class="hd"><button type="button" class="ib" data-act="lukk" aria-label="Lukk">✕</button><h1 id="ovt">Rapport</h1></div>';
  h += '<section class="card gradec"><div class="grade g' + g + '" role="img" aria-label="Karakter ' + g + (spennTekst(rec) ? ", sannsynleg " + spennTekst(rec) : "") + '"><small>Karakter</small><b>' + g + "</b>" + (spennTekst(rec) ? '<small class="span">sannsynleg ' + spennTekst(rec) + "</small>" : "") + '</div><div class="grow"><h2>' + ok + " av " + n + ' rett</h2><p class="small">' + TESTS[T.type].n + " · " + mmss(rec.sec) + " min · " + mmss(rec.sec / n) + " per oppgåve</p>" +
    (forrige ? '<p class="small"><b>' + (g > forrige.grade ? "📈 Opp frå " + forrige.grade + " sist gong!" : g === forrige.grade ? "Same karakter som sist (" + forrige.grade + ")." : "Sist fekk du " + forrige.grade + ". Ein dårleg dag skjer – sjå kva du kan øve på under.") + "</b></p>" : "") +
    '<p class="small">' + (spennTekst(rec) ? "Sannsynleg karakter: <b>" + spennTekst(rec) + "</b>. Med " + n + " oppgåver kan tilfeldige feil eller heldige svar flytte resultatet litt, så karakteren ligg truleg i dette spennet." : "Resultatet er så tydeleg at spennet er éin karakter.") + "</p>" +
    (neste ? '<p class="small mut">' + neste + " rett til hadde gitt karakter " + karakter((ok + neste) / n) + ".</p>" : '<p class="small mut">Toppkarakter! Prøv ein ny test for å sjå om det held seg.</p>') + "</div></section>";
  if (hist.length > 1) h += '<section class="card"><h2>Utvikling</h2><div class="hist big" role="img" aria-label="Karakterar over tid: ' + hist.slice(-10).map(x => x.grade).join(", ") + '">' + hist.slice(-10).map(x => '<span class="hb" style="--h:' + x.grade * 15 + 'px"><i></i><b>' + x.grade + "</b><small>" + nnDato(x.date) + "</small></span>").join("") + "</div></section>";
  const hl = [];
  if (eks) { const d1 = T.items.filter(x => x.part === 1), d2 = T.items.filter(x => x.part === 2); hl.push("📝 Del 1 (utan hjelpemiddel): " + d1.filter(x => x.ok).length + "/" + d1.length + " · Del 2 (med kalkulator): " + d2.filter(x => x.ok).length + "/" + d2.length); }
  if (rette.length) {
    const cnt = {}; T.items.forEach(x => { const c = kapittelAv(x.g); cnt[c] = cnt[c] || [0, 0]; cnt[c][1]++; if (x.ok) cnt[c][0]++; });
    const best = Object.keys(cnt).filter(c => cnt[c][0] === cnt[c][1]).sort((a, b) => cnt[b][0] - cnt[a][0]);
    hl.push("💪 Alt rett i " + best.length + " av " + Object.keys(cnt).length + " kapittel" + (best.length ? ", mellom anna " + best.slice(0, 3).map(c => KAP[c].n).join(", ") : ""));
  }
  if (raskast) hl.push("⚡ Raskaste rette svar: " + mmss(raskast.sek) + " på «" + namnAv(raskast.g).toLowerCase() + "»");
  if (seinast && seinast.sek > 20) hl.push("⏳ Brukte lengst tid på «" + namnAv(seinast.g).toLowerCase() + "» (" + mmss(seinast.sek) + ")" + (seinast.ok ? " – og fekk det til!" : "."));
  const tomme = T.items.filter(x => erTomt(x.a)).length; if (tomme) hl.push("⏭️ " + tomme + " oppgåve" + (tomme > 1 ? "r" : "") + " stod utan svar. På ei ekte prøve lønner det seg å skrive noko.");
  h += '<section class="card"><h2>Verdt å merke seg</h2><ul class="tips">' + hl.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul></section>";
  const forslagK = unik(feil.map(x => kapittelAv(x.g)));
  h += '<section class="card"><h2>💡 Forslag til øving</h2>' + (forslagK.length ? forslagK.map(c => {
    const ch = KAP[c], ws = feil.filter(x => kapittelAv(x.g) === c);
    return '<div class="sug"><span class="ic" aria-hidden="true">' + ch.i + '</span><div class="grow"><b>' + ch.n + "</b><small>" + ws.map(x => esc(namnAv(x.g))).join(", ") + '</small></div><button type="button" class="btn sm" data-act="rapportov" data-c="' + c + '" data-g="' + ws[0].g + '" aria-label="Øv på ' + esc(ch.n) + '">Øv</button></div>';
  }).join("") : "<p>Alt var rett! Prøv " + (T.type === "eksamen" ? "ein ny mini-eksamen" : "mini-eksamen") + " for å bli utfordra på heile pensumet.</p>") +
    '<button type="button" class="btn ghost full" data-act="nytest" data-t="' + T.type + '" style="margin-top:10px">Ta ein ny ' + TESTS[T.type].n.toLowerCase() + "</button></section>";
  h += '<section class="card"><h2>Gjennomgang</h2>' + T.items.map((x, j) => {
    const ch = KAP[kapittelAv(x.g)];
    return '<details class="rv ' + (x.ok ? "ok" : "no") + '"' + (x.ok ? "" : " open") + "><summary><span>" + (x.ok ? "✅" : "❌") + " " + (j + 1) + ". " + esc(namnAv(x.g)) + '</span><small><span aria-hidden="true">' + ch.i + "</span> · " + mmss(x.sek) + "</small></summary>" +
      oppgaveHtml(x.v) + '<p class="small">Ditt svar: <b>' + visSvar(x.v.retting, x.a) + "</b></p>" + (x.dm ? '<div class="fb bad">' + esc(x.dm) + "</div>" : "") +
      '<div class="fasit"><b>Fasit</b><div class="big">' + x.v.svar + '</div><p class="small"><b>Metode:</b> ' + x.v.metode + "</p></div></details>";
  }).join("") + "</section>";
  h += '<p class="small mut c">Karakteren er eit anslag ut frå ' + n + " oppgåver (grenser: 2 ≥ 20 %, 3 ≥ 35 %, 4 ≥ 55 %, 5 ≥ 75 %, 6 ≥ 90 %). Spennet viser kor mykje resultatet kan variere med tilfeldige feil og heldige svar. Ei ekte prøve vurderer òg framgangsmåte og forklaringar.</p></div>";
  OV.innerHTML = h; OV.scrollTop = 0; fokuserTittel();
}

/* ---------------------------------------------------------------- handlingar */
handling({
  lukk: () => lukkOverlegg(APP, false),
  escape: () => { if (!OV || !SES) return; if (SES.kind === "test" && SES.timer) { const b = $("[data-act=testlukk]", OV); if (b) b.click(); return; } lukkOverlegg(APP, false); },
  tast: el => {
    const i = $("#ovi", OV) || (sistInput && OV.contains(sistInput) ? sistInput : $("[data-l]", OV)); if (!i || i.disabled) return;
    const v = el.dataset.k, p0 = i.selectionStart == null ? i.value.length : i.selectionStart, q0 = i.selectionEnd == null ? p0 : i.selectionEnd;
    i.value = i.value.slice(0, p0) + v + i.value.slice(q0); i.focus(); try { i.setSelectionRange(p0 + v.length, p0 + v.length); } catch (e) { /* */ }
  },
  val: el => { const it = SES.items[SES.i]; if (it.ferdig) return; $$(".choice button", OV).forEach(x => { x.classList.toggle("sel", x === el); x.setAttribute("aria-pressed", String(x === el)); }); sjekk(); },
  testval: el => { $$(".choice button", OV).forEach(x => { x.classList.toggle("sel", x === el); x.setAttribute("aria-pressed", String(x === el)); }); },
  sjekk: () => sjekk(),
  hint: () => { const it = SES.items[SES.i]; if (!it) return; it.hint = true; const ch = KAP[kapittelAv(it.g)]; $("#hb", OV).innerHTML = '<div class="callout" role="note"><b>Hint</b>' + (it.v.hint || ch.tips[0]) + "</div>"; },
  vis: () => avslutt(0, true),
  kladd: el => { const w = $("#padw", OV); if (w.innerHTML) { w.innerHTML = ""; el.setAttribute("aria-expanded", "false"); } else { kladd(w); el.setAttribute("aria-expanded", "true"); } },
  neste: () => { if (SES.kind !== "dagens" || SES.items.length < SES.list.length) { if (!nesteOppgave() && SES.kind !== "dagens") { toast("Klarte ikkje å lage ny oppgåve."); return; } } SES.i++; teiknOkt(); fokuserTittel(); },
  liknande: () => { const g = SES.items[SES.i].g; SES = { kind: "type", ch: kapittelAv(g), g, items: [], i: 0 }; if (nesteOppgave()) { teiknOkt(); fokuserTittel(); } },
  femtil: () => { SES = { kind: "dagens", items: [], i: 0, list: dagensFem(APP.S, Math.random) }; if (nesteOppgave()) { teiknOkt(); fokuserTittel(); } },
  testsvar: () => { const nb = $("[data-act=testneste]", OV) || $("[data-act=testlever]", OV); if (nb) nb.click(); },
  testhopp: el => { lagreTestsvar(); SES.i = +el.dataset.j; teiknTest(); },
  testforrige: () => { lagreTestsvar(); SES.i--; teiknTest(); },
  testneste: () => { lagreTestsvar(); SES.i++; teiknTest(); },
  testlever: el => {
    lagreTestsvar();
    const mangl = SES.items.filter(x => erTomt(x.a)).length;
    if (mangl && !el.dataset.arm) { el.dataset.arm = "1"; el.textContent = mangl + " utan svar – trykk igjen"; SES.vist = Date.now(); annonser(mangl + " oppgåver utan svar. Trykk Lever igjen for å levere."); return; }
    leverTest();
  },
  testlukk: el => { if (!el.dataset.arm) { el.dataset.arm = "1"; toast("Trykk ✕ igjen for å avbryte testen"); setTimeout(() => { delete el.dataset.arm; }, 3000); return; } lukkOverlegg(APP, false); },
  rapportov: el => { const c = el.dataset.c, g = el.dataset.g; SES = { kind: "type", ch: c, g, items: [], i: 0 }; if (nesteOppgave()) { teiknOkt(); fokuserTittel(); } },
  nytest: el => { const t = el.dataset.t; if (SES && SES.timer) clearInterval(SES.timer); const app = APP, reg = REG; SES = null; OV.innerHTML = ""; opneTestIOverlegg(app, reg, t); }
});
function opneTestIOverlegg(app, reg, type) {
  APP = app; REG = reg;
  const items = testUtval(APP.S, type, Math.random).map(x => ({ g: x.g, part: x.part, v: ny(x.g), a: null, sek: 0 })).filter(x => x.v);
  SES = { kind: "test", type, items, i: 0, start: Date.now(), vist: Date.now() };
  teiknTest(); fokuserTittel();
  SES.timer = setInterval(() => { const t = $("#tmr", OV); if (t && SES) t.textContent = "⏱ " + mmss((Date.now() - SES.start) / 1000); }, 1000);
}
