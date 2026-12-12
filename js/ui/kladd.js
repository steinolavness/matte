/* Kladdeark med penn og viskelêr (peikarhendingar fungerer med finger og penn). */
import { $, $$ } from "./dom.js";
export function kladd(w) {
  w.innerHTML = '<div class="padbar" role="toolbar" aria-label="Kladdeark"><button type="button" class="on" data-p="pen" aria-pressed="true">✏️ Penn</button><button type="button" data-p="er" aria-pressed="false">🧽 Viskelêr</button><span class="grow"></span><button type="button" data-p="clr">Tøm</button></div><div class="pad"><canvas aria-label="Kladdeark for utrekningar"></canvas></div>';
  const cv = $("canvas", w), ctx = cv.getContext("2d"), dpr = window.devicePixelRatio || 1; let mode = "pen", teiknar = false, siste = null;
  const rc = cv.getBoundingClientRect(); cv.width = Math.max(1, rc.width * dpr); cv.height = Math.max(1, rc.height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = "round"; ctx.lineJoin = "round";
  const pos = e => { const r0 = cv.getBoundingClientRect(); return [e.clientX - r0.left, e.clientY - r0.top]; };
  cv.addEventListener("pointerdown", e => { teiknar = true; siste = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* */ } e.preventDefault(); });
  cv.addEventListener("pointermove", e => {
    if (!teiknar) return; const p0 = pos(e), pr = e.pressure && e.pointerType === "pen" ? e.pressure : 0.5;
    ctx.globalCompositeOperation = mode === "er" ? "destination-out" : "source-over"; ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#17323f";
    ctx.lineWidth = mode === "er" ? 22 : 1.4 + pr * 2.6; ctx.beginPath(); ctx.moveTo(siste[0], siste[1]); ctx.lineTo(p0[0], p0[1]); ctx.stroke(); siste = p0; e.preventDefault();
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => cv.addEventListener(ev, () => { teiknar = false; }));
  $$(".padbar button", w).forEach(b => b.addEventListener("click", () => {
    if (b.dataset.p === "clr") { ctx.clearRect(0, 0, cv.width, cv.height); return; }
    mode = b.dataset.p; $$(".padbar button[data-p=pen],.padbar button[data-p=er]", w).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
  }));
}
