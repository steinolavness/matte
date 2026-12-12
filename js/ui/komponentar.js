/* Gjenbrukbare visingskomponentar (returnerer HTML-tekst). */
import { esc } from "./dom.js";
import { kapInfo, niva } from "../state/analyse.js";

export function vindauge(S, c, stor) {
  const I = kapInfo(S, c); let dots = "";
  for (let k = 0; k < 5; k++) { const e = I.l5[k]; dots += '<i class="d ' + (e ? (e.r === 2 ? "ok" : e.r === 1 ? "half" : "no") : "") + '"></i>'; }
  const lab = I.ok5 + " av dei siste 5 rett, " + I.streak + " rette på rad";
  return '<span class="win' + (stor ? " big" : "") + '" role="img" aria-label="' + lab + '"><span class="dots" aria-hidden="true">' + dots + '</span><b aria-hidden="true">' + I.ok5 + '/5</b><span class="str' + (I.streak ? "" : " off") + '" aria-hidden="true">🔥 ' + I.streak + "</span></span>";
}
export function pille(lv) { return '<span class="lv" style="--lc:' + lv.c + '">' + lv.t + "</span>"; }
export function maalar(s, size) {
  size = size || 92; const rr = size / 2 - 7, C = 2 * Math.PI * rr, v = s === null ? 0 : s, lv = niva(s);
  return '<svg class="gauge" viewBox="0 0 ' + size + " " + size + '" width="' + size + '" height="' + size + '" role="img" aria-label="Kunnskapsnivå ' + (s === null ? "ukjend" : Math.round(v * 100) + " prosent") + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + rr + '" fill="none" stroke="var(--line)" stroke-width="9"/>' +
    '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + rr + '" fill="none" stroke="' + lv.c + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + C * v + " " + C + '" transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/>' +
    '<text x="50%" y="54%" text-anchor="middle" font-size="' + size / 4.6 + '" font-weight="800" fill="currentColor">' + (s === null ? "–" : Math.round(v * 100) + "%") + "</text></svg>";
}
export function kurve(L) {
  if (L.length < 4) return "";
  const pts = [], k = 5; for (let i = 0; i < L.length; i++) { const a = L.slice(Math.max(0, i - k + 1), i + 1); pts.push(a.reduce((s, e) => s + e.r / 2, 0) / a.length); }
  const P = pts.slice(-40), W = 300, H = 60, d = P.map((v, i) => (i ? "L" : "M") + (i / (P.length - 1) * W).toFixed(1) + " " + (H - 4 - v * (H - 8)).toFixed(1)).join(" ");
  return '<svg viewBox="0 0 ' + W + " " + H + '" class="spark" preserveAspectRatio="none" role="img" aria-label="Utvikling i rette svar over tid"><path d="M0 ' + (H - 4 - 0.5 * (H - 8)) + "H" + W + '" stroke="var(--line)" stroke-dasharray="4 4"/><path d="' + d + '" fill="none" stroke="var(--pri)" stroke-width="2.5" stroke-linejoin="round"/></svg>';
}
export function stat(v, l) { return '<div class="st"><b>' + esc(v) + "</b><small>" + esc(l) + "</small></div>"; }
export const IKON = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 21V5"/></svg>',
  test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2h9"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
};
