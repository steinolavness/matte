/* Små DOM-hjelparar. All tekst frå brukaren går gjennom esc(). */
export function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
export function $(q, el) { return (el || document).querySelector(q); }
export function $$(q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); }
let toastT = null;
export function toast(m) { const t = $("#toast"); if (!t) return; t.textContent = m; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }
export function annonser(m) { const a = $("#sr-live"); if (a) { a.textContent = ""; setTimeout(() => { a.textContent = m; }, 30); } }
/* Sentral hendingsdelegering: data-act="namn" på klikkbare element. */
const ACT = {};
export function handling(map) { Object.assign(ACT, map); }
export function startHendingar(feil) {
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act]; if (!fn) return;
    try { fn(el, e); } catch (er) { feil(er); }
  });
  document.addEventListener("change", e => {
    const el = e.target.closest("[data-chg]"); if (!el) return; const fn = ACT[el.dataset.chg];
    if (fn) try { fn(el, e); } catch (er) { feil(er); }
  });
  document.addEventListener("input", e => {
    const el = e.target.closest("[data-inp]"); if (!el) return; const fn = ACT[el.dataset.inp];
    if (fn) try { fn(el, e); } catch (er) { feil(er); }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter") { const el = e.target.closest("[data-enter]"); if (el && ACT[el.dataset.enter]) { e.preventDefault(); try { ACT[el.dataset.enter](el, e); } catch (er) { feil(er); } } }
    if (e.key === "Escape" && ACT.escape) ACT.escape(null, e);
  });
}
