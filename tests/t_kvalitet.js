/* Nynorsk, kontrast og oppbygging. Les kjeldetekst via ein lesar-funksjon (fetch i nettlesar, fs i Node). */
import { gruppa, test, sann, lik, merknad } from "./rammeverk.js";

const BOKMAL = ["ikke", "hva", "hvor", "hvis", "hvilken", "jeg", "mye", "noen", "kun", "bare", "være", "ble", "sammen", "ganger", "gange", "dager", "oppgaver", "øvelse", "enda", "fra", "tegn", "regler", "gjør", "ukjent", "løsning", "løse", "riktige", "spørre", "hjelp deg", "kanskje ikke", "tallet", "tall", "brøker", "uttrykket ditt", "skriv inn svaret ditt her", "regn ut", "regne", "lekser"];
export const KJELDER = ["index.html", "js/main.js", "js/ui/okt.js", "js/ui/komponentar.js", "js/ui/kladd.js", "js/ui/dom.js", "js/content/kapittel.js", "js/content/oppgavemeta.js", "js/content/figurar.js", "js/core/retting.js", "js/core/diagnose.js", "js/state/analyse.js", "js/state/lagring.js", "js/tasks/haust.js", "js/tasks/pensum.js", "js/tasks/nye.js"];

function strengar(kjelde) { const ut = []; const re = /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'/g; let m; while ((m = re.exec(kjelde))) ut.push(m[1] !== undefined ? m[1] : m[2]); return ut; }
function lum(hex) { const c = hex.replace("#", ""); const v = [0, 2, 4].map(i => parseInt(c.length === 3 ? c[i / 2] + c[i / 2] : c.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
export function kontrast(a, b) { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
function vars(css, sel) { const i = css.indexOf(sel + "{"); const blokk = css.slice(i, css.indexOf("}", i)); const o = {}; blokk.replace(/--([a-z0-9]+):(#[0-9a-f]{3,6})/gi, (m, k, v) => { o[k] = v; }); return o; }

export function kjor(filer) {
  gruppa("Nynorsk i tekstar eleven ser", () => {
    KJELDER.forEach(f => test(f, () => {
      const tekstar = strengar(filer[f]).filter(s => /[a-zæøå]{3,}\s/i.test(s) || /[æøå]/i.test(s));
      const funn = [];
      tekstar.forEach(t => { const lt = " " + t.toLowerCase().replace(/<[^>]+>/g, " ") + " "; BOKMAL.forEach(w => { if (new RegExp("[^a-zæøå]" + w + "[^a-zæøå]").test(lt)) funn.push(w + " i «" + t.slice(0, 60) + "»"); }); });
      lik(funn.length, 0, funn.slice(0, 5).join(" | "));
    }));
  });
  gruppa("Kontrast (WCAG 2.1 AA, 4,5:1 for tekst)", () => {
    const css = filer["index.html"], L = vars(css, ":root"), D = vars(css, "[data-theme=dark]");
    const par = [
      ["lys: tekst på bakgrunn", L.ink, L.bg], ["lys: tekst på kort", L.ink, L.card], ["lys: dempa tekst på bakgrunn", L.mut, L.bg], ["lys: dempa tekst på kort", L.mut, L.card],
      ["lys: knapp", "#ffffff", L.pri], ["lys: oransje knapp", "#ffffff", L.acc], ["lys: lys knapp / tast", L.pri2, L.pril], ["lys: rett-melding", L.ok, L.okl], ["lys: feilmelding", L.bad, L.badl], ["lys: info-melding", L.warn, L.warnl],
      ["lys: nivå «sikker»", L.ok, L.card], ["lys: nivå «under arbeid»", L.warn, L.card], ["lys: nivå «treng øving»", L.bad, L.card], ["lys: lenke/primær på kort", L.pri, L.card], ["lys: rekkje-merke", L.acc, L.accl],
      ["mørk: tekst på bakgrunn", D.ink, D.bg], ["mørk: tekst på kort", D.ink, D.card], ["mørk: dempa tekst på kort", D.mut, D.card], ["mørk: knapp", "#06262a", D.pri], ["mørk: oransje knapp", "#2a120a", D.acc],
      ["mørk: lys knapp / tast", D.pri2, D.pril], ["mørk: rett-melding", D.ok, D.okl], ["mørk: feilmelding", D.bad, D.badl], ["mørk: info-melding", D.warn, D.warnl], ["mørk: primær på kort", D.pri, D.card], ["mørk: rekkje-merke", D.acc, D.accl]
    ];
    par.forEach(([namn, a, b]) => test(namn, () => { sann(a && b, "fargen finst"); const k = kontrast(a, b); sann(k >= 4.5, namn + ": " + k.toFixed(2) + ":1"); }));
  });
  gruppa("Universell utforming i HTML og CSS", () => {
    const css = filer["index.html"];
    test("trykkflater er minst 44 px", () => {
      const regler = [".btn{", ".btn.sm{", ".ib{", ".seg button{", ".keys button{", ".chip{", ".padbar button{", ".tdots button{", ".nav button{", ".lnk{"];
      regler.forEach(r => { const i = css.indexOf(r); sann(i >= 0, r); const blokk = css.slice(i, css.indexOf("}", i)); const m = /(min-height|height|width):(\d+)px/.exec(blokk); sann(m && +m[2] >= 44, r + " " + (m ? m[0] : "manglar")); });
    });
    test("synleg fokusmarkering", () => sann(/:focus-visible\{outline:3px/.test(css)));
    test("språk og skjermlesar-region", () => { sann(/<html lang="nn">/.test(css)); sann(/aria-live/.test(css)); });
    test("knappar har type og ikon-knappar har namn", () => {
      ["js/main.js", "js/ui/okt.js"].forEach(f => { const s = filer[f]; const knappar = s.match(/<button[^>]*>/g) || []; knappar.forEach(k => sann(/type=/.test(k), f + ": " + k)); (s.match(/<button[^>]*class="ib"[^>]*>/g) || []).forEach(k => sann(/aria-label=/.test(k), f + ": ikonknapp utan namn")); });
    });
  });
}
