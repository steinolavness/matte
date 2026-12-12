/* Datohjelparar. Alle datoar som tekst «ÅÅÅÅ-MM-DD» i lokal tid. */
export function dstr(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
let _no = () => new Date();
export function setNo(f) { _no = f || (() => new Date()); }
export function no() { return _no(); }
export function idag() { return dstr(_no()); }
export function leggTilDagar(k, fra) { const d = fra ? new Date(fra + "T12:00:00") : new Date(_no().getTime()); d.setDate(d.getDate() + k); return dstr(d); }
export function dagarMellom(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5); }
export function nnDato(s) { const x = String(s).split("-"); return (+x[2]) + "." + (+x[1]) + "."; }
export function sidan(ts) { const d = dagarMellom(dstr(new Date(ts)), idag()); return d <= 0 ? "i dag" : d === 1 ? "i går" : d + " dagar sidan"; }
export function mmss(sek) { sek = Math.max(0, Math.round(sek)); return Math.floor(sek / 60) + ":" + ("0" + sek % 60).slice(-2); }
