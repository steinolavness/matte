// SPDX-License-Identifier: MIT
import * as __hjelp from "./kjerne.js";
// Innhald: js/tasks/nye.js (v6.1), js/tasks/nye-v7.js (PROMPT 2: 34 enkelttypar og 20 samansette typar), js/tasks/trinn7.js (PROMPT 5: trinnvariantar for 7. trinn)
// ===== MODUL: js/tasks/nye.js =====
const __nye = (() => {
/* Nye oppgåvetypar i versjon 6: geometri med figurar, statistikk med diagram,
 * funksjonar med grafar og samansette del 2-oppgåver. ID-ane startar med «n.». */
const { R, pick, shuffle, tilf, gcd, n, ty, nk, nr, r1, r2, V, X, Y, fr, sup, sq, mk, num, approx, choice, frv, fty, frac, lin, tyLin, poly, tyPoly, sg, par, nz, NAMN } = __hjelp;

const NYE = [];
function S(id, kapittel, namn, niva, kalk, gen) { NYE.push({ id: "n." + id, kapittel, namn, niva, kalk, gen }); }

/* ---------------------------------------------------------------- SVG-hjelparar */
const ST = 'stroke="currentColor" stroke-width="2" fill="none"';
function svg(w, h, body, label) { return '<svg class="oppg-fig" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" role="img" aria-label="' + label + '">' + body + "</svg>"; }
function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 14) + '" fill="currentColor" text-anchor="' + (o.anchor || "middle") + '"' + (o.bold ? ' font-weight="700"' : "") + ">" + s + "</text>"; }
function ruteNett(x0, y0, w, h, step) {
  let s = "";
  for (let x = x0; x <= x0 + w + 0.1; x += step) s += '<path d="M' + x + " " + y0 + "V" + (y0 + h) + '" stroke="var(--grid)" stroke-width="1"/>';
  for (let y = y0; y <= y0 + h + 0.1; y += step) s += '<path d="M' + x0 + " " + y + "H" + (x0 + w) + '" stroke="var(--grid)" stroke-width="1"/>';
  return s;
}
function trippel() { let m, k; do { m = R(2, 6); k = R(1, m - 1); } while (gcd(m, k) !== 1 || (m - k) % 2 === 0); const f = R(1, Math.max(1, Math.floor(60 / (m * m + k * k)))); return [(m * m - k * k) * f, 2 * m * k * f, (m * m + k * k) * f]; }

/* ---------------------------------------------------------------- Geometri med figurar */
S("geo.pytfig", "v1", "Pytagoras med figur", 2, false, () => {
  const t = trippel(), a = t[0], b = t[1], c = t[2], sp = R(0, 2), sc = 190 / Math.max(a, b);
  const W = a * sc, H = b * sc, x0 = 50, y0 = 30 + 200 - H - 10;
  const P = [[x0, y0 + H], [x0 + W, y0 + H], [x0, y0]];
  let s = '<path d="M' + P[0] + "L" + P[1] + "L" + P[2] + 'Z" fill="var(--pril)" stroke="var(--pri)" stroke-width="2.5"/>';
  s += '<path d="M' + x0 + " " + (y0 + H - 14) + "h14v14" + '" ' + ST + "/>";
  const lab = [a + " cm", b + " cm", c + " cm"]; lab[sp] = "?";
  s += txt(x0 + W / 2, y0 + H + 22, lab[0], { bold: sp === 0 }) + txt(x0 - 10, y0 + H / 2 + 5, lab[1], { anchor: "end", bold: sp === 1 }) + txt(x0 + W / 2 + 14, y0 + H / 2 - 6, lab[2], { anchor: "start", bold: sp === 2 });
  const fig = svg(300, 250, s, "Rettvinkla trekant med to kjende sider og éi ukjend side merkt med spørsmålsteikn");
  const svar = t[sp], hyp = sp === 2;
  return mk("Figuren viser ein rettvinkla trekant. Finn lengda av sida som er merkt med «?».", "", svar + " cm", num(svar), String(svar),
    hyp ? "Hypotenusen: c² = " + a + "² + " + b + "² = " + (a * a + b * b) + ", c = " + c + "." : "Katet: " + (sp === 0 ? "a" : "b") + "² = " + c + "² − " + t[1 - sp] + "² = " + svar * svar + ", " + (sp === 0 ? "a" : "b") + " = " + svar + ".",
    { fig, w: hyp ? [[a + b, "Du har lagt saman sidene. Kvadrer først."]] : [[Math.sqrt(c * c + t[1 - sp] * t[1 - sp]), "Den lengste sida er hypotenusen. Når du finn ein katet, skal du trekkje frå."]], h: "Den lengste sida ligg rett overfor den rette vinkelen." });
});
S("geo.lform", "v1", "Areal og omkrins av samansette figurar", 2, false, () => {
  const A = R(6, 16), B = R(5, 14), a = R(2, A - 2), b = R(2, B - 2), sc = 200 / Math.max(A, B), x0 = 40, y0 = 20;
  const pts = [[0, 0], [a, 0], [a, B - b], [A, B - b], [A, B], [0, B]].map(p => [x0 + p[0] * sc, y0 + p[1] * sc]);
  let s = '<path d="M' + pts.map(p => p.join(" ")).join("L") + 'Z" fill="var(--pril)" stroke="var(--pri)" stroke-width="2.5"/>';
  s += txt(x0 + a * sc / 2, y0 - 6, a + " m") + txt(x0 - 8, y0 + B * sc / 2 + 5, B + " m", { anchor: "end" }) + txt(x0 + A * sc / 2, y0 + B * sc + 20, A + " m") + txt(x0 + A * sc + 8, y0 + (B - b / 2) * sc + 5, b + " m", { anchor: "start" });
  const fig = svg(320, y0 + B * sc + 32, s, "L-forma figur med fire mål i meter");
  const areal = a * B + (A - a) * b, omk = 2 * (A + B), t = tilf() < 0.6;
  if (t) return mk("Figuren viser grunnflata til eit rom. Alle hjørna er rette. Finn arealet.", "", areal + " m²", num(areal), String(areal), "Del figuren i to rektangel: " + a + " · " + B + " = " + a * B + " og " + (A - a) + " · " + b + " = " + (A - a) * b + ". Sum: " + areal + " m².", { fig, w: [[A * B, "Du har rekna heile rektangelet rundt figuren. Del figuren i to rektangel."], [omk, "Det er omkrinsen."]], h: "Del figuren i to rektangel og finn dei manglande måla." });
  return mk("Figuren viser grunnflata til eit rom. Alle hjørna er rette. Finn omkrinsen.", "", omk + " m", num(omk), String(omk), "Dei manglande sidene er " + (A - a) + " m og " + (B - b) + " m. Omkrinsen blir den same som for rektangelet rundt: 2 · (" + A + " + " + B + ") = " + omk + " m.", { fig, w: [[areal, "Det er arealet. Omkrins er lengda rundt."]], h: "Finn lengda av dei to sidene som manglar mål." });
});
S("geo.vinkelfig", "v1", "Vinklar i figur", 1, false, () => {
  const t = R(1, 3);
  if (t <= 2) {
    const A = R(30, 85), B = R(25, Math.min(85, 150 - A)), C = 180 - A - B, rad = d => d * Math.PI / 180;
    const P1 = [30, 190], P2 = [290, 190], ta = Math.tan(rad(A)), tb = Math.tan(rad(B)), xs = 260 * tb / (ta + tb), P3 = [30 + xs, 190 - xs * ta];
    const sc = P3[1] < 20 ? (190 - 20) / (190 - P3[1]) : 1, Q3 = [30 + xs * sc, 190 - (190 - P3[1]) * sc], Q2 = [30 + 260 * sc, 190];
    let s = '<path d="M' + P1 + "L" + Q2 + "L" + Q3 + 'Z" fill="var(--pril)" stroke="var(--pri)" stroke-width="2.5"/>';
    s += txt(P1[0] + 32, P1[1] - 8, A + "°", { bold: true }) + txt(Q2[0] - 32, Q2[1] - 8, B + "°", { bold: true }) + txt(Q3[0], Q3[1] + 30, "?", { bold: true, size: 18 });
    return mk("Finn vinkelen som er merkt med «?».", "", C + "°", num(C), String(C), "Vinkelsummen i ein trekant er 180°: 180° − " + A + "° − " + B + "° = " + C + "°.", { fig: svg(320, 210, s, "Trekant med to kjende vinklar og éin ukjend vinkel"), w: [[360 - A - B, "Vinkelsummen i ein trekant er 180°, ikkje 360°."]] });
  }
  const v = R(20, 160);
  let s = '<path d="M20 150H300" stroke="currentColor" stroke-width="2.5"/>';
  const rad = v * Math.PI / 180, ex = 160 + 140 * Math.cos(Math.PI - rad), ey = 150 - 140 * Math.sin(Math.PI - rad);
  s += '<path d="M160 150L' + r1(ex) + " " + r1(ey) + '" stroke="currentColor" stroke-width="2.5"/>';
  s += txt(200, 140, v + "°", { bold: true }) + txt(110, 140, "?", { bold: true, size: 18 });
  return mk("To vinklar ligg langs ei rett linje. Finn vinkelen som er merkt med «?».", "", (180 - v) + "°", num(180 - v), String(180 - v), "Nabovinklar langs ei rett linje er til saman 180°: 180° − " + v + "° = " + (180 - v) + "°.", { fig: svg(320, 170, s, "Rett linje med ein kjend og ein ukjend nabovinkel"), w: [[90 - v, "Vinklane langs ei rett linje er til saman 180°, ikkje 90°."]] });
});
S("geo.sylfig", "v3", "Volum av sylinder med figur", 2, true, () => {
  const r = R(2, 15), h = R(3, 30), Vv = Math.PI * r * r * h, cm = tilf() < 0.5;
  let s = '<ellipse cx="110" cy="40" rx="70" ry="16" ' + ST + '/><path d="M40 40V180M180 40V180" ' + ST + '/><path d="M40 180A70 16 0 0 0 180 180" ' + ST + '/><path d="M40 180A70 16 0 0 1 180 180" stroke="currentColor" stroke-dasharray="4 4" fill="none"/>';
  s += '<path d="M110 40H180" stroke="var(--acc)" stroke-width="2.5"/>' + txt(145, 34, "r = " + r + " cm", { size: 13 }) + '<path d="M200 40V180" stroke="var(--acc)" stroke-width="2"/>' + txt(208, 115, "h = " + h + " cm", { anchor: "start", size: 13 });
  const fig = svg(300, 205, s, "Sylinder med radius og høgd markert");
  if (cm) return mk("Finn volumet av sylinderen. Rund av til heile cm³.", "", nk(Math.round(Vv)) + " cm³", approx(Vv, 0), String(Math.round(Vv)), "V = πr²h = π · " + r + "² · " + h + " ≈ " + nk(Math.round(Vv)) + " cm³.", { fig, w: [[2 * Math.PI * r * h, "Det er arealet av sida. Volum er grunnflate · høgd."]] });
  const L = Vv / 1000; return mk("Finn volumet av sylinderen i liter. Rund av til éin desimal.", "", nr(L, 1) + " L", approx(L, 1), ty(r1(L)), "V = πr²h ≈ " + nk(Math.round(Vv)) + " cm³. 1 L = 1000 cm³, så " + nr(L, 1) + " L.", { fig, w: [[Vv, "Det er cm³. Del på 1000 for å få liter."]] });
});

/* ---------------------------------------------------------------- Statistikk med diagram */
function soyle(kat, vals, step, label) {
  const max = Math.max(...vals), top = Math.ceil(max / step) * step, H = 160, W = 46 * kat.length, x0 = 40, y0 = 15;
  let s = "";
  for (let v = 0; v <= top; v += step) { const y = y0 + H - v / top * H; s += '<path d="M' + x0 + " " + y + "H" + (x0 + W) + '" stroke="var(--grid)"/>' + txt(x0 - 6, y + 4, v, { anchor: "end", size: 11 }); }
  vals.forEach((v, i) => { const h = v / top * H, x = x0 + 8 + i * 46; s += '<rect x="' + x + '" y="' + (y0 + H - h) + '" width="30" height="' + h + '" fill="var(--pri)" opacity=".85"/>' + txt(x + 15, y0 + H + 16, kat[i], { size: 12 }); });
  s += '<path d="M' + x0 + " " + y0 + "V" + (y0 + H) + "H" + (x0 + W) + '" ' + ST + "/>";
  return svg(x0 + W + 10, y0 + H + 26, s, label);
}
S("stat.soyle", "v4", "Lese søylediagram", 1, false, () => {
  const C = pick([[["Ma", "Ti", "On", "To", "Fr"], "Talet på elevar som syklar til skulen", 2], [["Jan", "Feb", "Mar", "Apr", "Mai", "Jun"], "Millimeter nedbør", 5], [["A", "B", "C", "D"], "Stemmer i eit elevrådsval", 5], [["Fot", "Hand", "Ski", "Sym", "Dans"], "Kor mange som driv med kvar idrett", 2]]);
  const step = C[2], vals = C[0].map(() => step * R(1, 8)), t = R(1, 4);
  if (vals.every(v => v === vals[0])) vals[0] = vals[0] === 8 * step ? vals[0] - step : vals[0] + step; // v7: minst to ulike søyler (elles heng t = 2)
  const sum = vals.reduce((a, b) => a + b, 0);
  const fig = soyle(C[0], vals, step, "Søylediagram: " + C[1]);
  if (t === 1) return mk("Diagrammet viser " + C[1].toLowerCase() + ". Kor mange er det til saman?", "", String(sum), num(sum), String(sum), "Les av kvar søyle og legg saman: " + vals.join(" + ") + " = " + sum + ".", { fig, h: "Les av høgda på kvar søyle mot tala på den loddrette aksen." });
  if (t === 2) { const i = R(0, vals.length - 1); let j; do { j = R(0, vals.length - 1); } while (j === i || vals[j] === vals[i]); const d = Math.abs(vals[i] - vals[j]);
    return mk("Diagrammet viser " + C[1].toLowerCase() + ". Kor mykje skil det mellom " + C[0][i] + " og " + C[0][j] + "?", "", String(d), num(d), String(d), C[0][i] + ": " + vals[i] + ", " + C[0][j] + ": " + vals[j] + ". Differansen er " + d + ".", { fig }); }
  if (t === 3) { const m = sum / vals.length; return mk("Diagrammet viser " + C[1].toLowerCase() + ". Finn gjennomsnittet. Rund av til éin desimal.", "", nr(m, 1), approx(m, 1), ty(r1(m)), "Summen er " + sum + ". Del på " + vals.length + ": " + nr(m, 1) + ".", { fig, w: [[sum, "Det er summen. Del på talet på søyler."]] }); }
  const mx = Math.max(...vals); if (vals.filter(v => v === mx).length > 1) vals[vals.indexOf(mx)] += step;
  const mx2 = Math.max(...vals), fig2 = soyle(C[0], vals, step, "Søylediagram: " + C[1]), ch = choice(C[0].slice(), vals.indexOf(mx2));
  return mk("Diagrammet viser " + C[1].toLowerCase() + ". Kva kategori har høgast verdi?", "", ch.a, ch.c, ch.ty, "Den høgaste søyla er " + C[0][vals.indexOf(mx2)] + " (" + mx2 + "). Dette er typetalet.", { fig: fig2 });
});
S("stat.sektorfig", "v4", "Lese sektordiagram", 2, false, () => {
  const deler = shuffle([[50, 25, 15, 10], [40, 30, 20, 10], [45, 25, 20, 10], [35, 30, 25, 10], [60, 20, 15, 5], [30, 30, 25, 15]])[0], kat = pick([["Buss", "Sykkel", "Gå", "Bil"], ["Fotball", "Ski", "Dans", "Anna"], ["Pizza", "Taco", "Sushi", "Anna"]]);
  const N = pick([20, 40, 60, 80, 120, 200, 240, 400]), i = R(0, 3), cnt = N * deler[i] / 100;
  let s = "", a0 = -Math.PI / 2; const cx = 110, cy = 110, r = 90, col = ["var(--pri)", "var(--acc)", "var(--warn)", "var(--mut)"];
  deler.forEach((p, k) => { const a1 = a0 + p / 100 * 2 * Math.PI, la = p > 50 ? 1 : 0; s += '<path d="M' + cx + " " + cy + "L" + r1(cx + r * Math.cos(a0)) + " " + r1(cy + r * Math.sin(a0)) + "A" + r + " " + r + " 0 " + la + " 1 " + r1(cx + r * Math.cos(a1)) + " " + r1(cy + r * Math.sin(a1)) + 'Z" fill="' + col[k] + '" stroke="var(--card)" stroke-width="2"/>';
    const am = (a0 + a1) / 2; s += '<text x="' + r1(cx + 58 * Math.cos(am)) + '" y="' + r1(cy + 58 * Math.sin(am) + 5) + '" font-size="13" text-anchor="middle" fill="#fff" font-weight="700">' + p + " %</text>"; a0 = a1; });
  kat.forEach((k, j) => { s += '<rect x="220" y="' + (40 + j * 26) + '" width="14" height="14" fill="' + col[j] + '"/>' + txt(240, 52 + j * 26, k, { anchor: "start", size: 13 }); });
  return mk(N + " elevar svarte på ei undersøking. Kor mange svarte «" + kat[i] + "»?", "", String(cnt), num(cnt), String(cnt), kat[i] + " er " + deler[i] + " % av " + N + ": " + n(deler[i] / 100) + " · " + N + " = " + cnt + ".", { fig: svg(320, 220, s, "Sektordiagram med fire kategoriar og prosentdelar"), w: [[deler[i], "Det er prosenten. Rekn ut kor mange elevar det svarar til."]] });
});

/* ---------------------------------------------------------------- Funksjonar med grafar */
function graf(fs, opts) {
  opts = opts || {}; const lo = opts.lo || -5, hi = opts.hi || 5, ylo = opts.ylo || -5, yhi = opts.yhi || 5, u = opts.u || 24;
  const W = (hi - lo) * u, H = (yhi - ylo) * u, x0 = 20, y0 = 10, X = x => x0 + (x - lo) * u, Yp = y => y0 + (yhi - y) * u;
  let s = ruteNett(x0, y0, W, H, u);
  s += '<path d="M' + x0 + " " + Yp(0) + "H" + (x0 + W) + "M" + X(0) + " " + y0 + "V" + (y0 + H) + '" stroke="currentColor" stroke-width="1.6"/>';
  for (let x = lo; x <= hi; x++) if (x && x % 1 === 0) s += txt(X(x), Yp(0) + 14, x, { size: 10 });
  for (let y = ylo; y <= yhi; y++) if (y) s += txt(X(0) - 5, Yp(y) + 4, y, { size: 10, anchor: "end" });
  s += txt(x0 + W - 4, Yp(0) - 6, "x", { size: 12, anchor: "end" }) + txt(X(0) + 8, y0 + 12, "y", { size: 12, anchor: "start" });
  fs.forEach(f => { let d = "", first = true; for (let x = lo; x <= hi + 1e-9; x += 0.05) { const y = f(x); if (y < ylo - 1 || y > yhi + 1) { first = true; continue; } d += (first ? "M" : "L") + r1(X(x)) + " " + r1(Yp(Math.max(ylo - 0.5, Math.min(yhi + 0.5, y)))); first = false; } s += '<path d="' + d + '" stroke="var(--acc)" stroke-width="2.6" fill="none"/>'; });
  (opts.pts || []).forEach(p => { s += '<circle cx="' + X(p[0]) + '" cy="' + Yp(p[1]) + '" r="4" fill="var(--acc)"/>'; });
  return svg(W + 40, H + 30, s, opts.label || "Graf i eit koordinatsystem");
}
S("funk.grafles", "h7", "Lese av ein lineær graf", 1, false, () => {
  let a, b; do { a = pick([-3, -2, -1, 1, 2, 3, 0.5, -0.5]); b = R(-3, 3); } while (Math.abs(a * 4 + b) > 5 && Math.abs(-a * 4 + b) > 5);
  const t = R(1, 3), f = x => a * x + b, fig = graf([f], { label: "Rett linje i eit koordinatsystem med rutenett" });
  if (t === 1) return mk("Kva er konstantleddet til linja på figuren?", "", n(b), num(b), String(b), "Konstantleddet er der linja skjer y-aksen: (0, " + n(b) + ").", { fig, h: "Sjå kvar linja kryssar den loddrette aksen." });
  if (t === 2) return mk("Kva er stigingstalet til linja på figuren?", "", n(a), num(a), ty(a), "Gå 1 (eller 2) ruter mot høgre og tel kor mykje linja går opp eller ned. Stigingstalet er " + n(a) + ".", { fig, w: [[-a, "Sjekk forteiknet: går linja opp eller ned når du går mot høgre?"], [b, "Det er konstantleddet. Stigingstalet er kor bratt linja er."]], h: "Gå éi rute mot høgre. Kor mange ruter går linja opp eller ned?" });
  let x; do { x = R(-4, 4); } while (Math.abs(f(x)) > 5 || (a % 1 && x % 2));
  return mk("Bruk grafen. Kva er y når x = " + n(x) + "?", "", n(f(x)), num(f(x)), ty(f(x)), "Gå til x = " + n(x) + " på x-aksen, opp eller ned til linja, og les av y = " + n(f(x)) + ".", { fig });
});
S("funk.grafuttrykk", "h7", "Funksjonsuttrykk frå graf", 2, false, () => {
  let a, b; do { a = pick([-3, -2, -1, -0.5, 0.5, 1, 2, 3, 1.5, -1.5]); b = R(-4, 4); } while (!b || Math.abs(a * 4 + b) > 9);
  const fig = graf([x => a * x + b], { label: "Rett linje i eit koordinatsystem med rutenett", pts: [[0, b]] });
  return mk("Finn funksjonsuttrykket til linja på figuren. Skriv på forma y = ax + b.", "", Y + " = " + lin(a, b), { t: "expr", v: tyLin(a, b), vars: "x" }, "y=" + tyLin(a, b), "Linja skjer y-aksen i " + n(b) + " (b), og går " + (a > 0 ? "opp " : "ned ") + Math.abs(a) + " for kvar rute mot høgre (a = " + n(a) + ").", { fig, h: "Finn konstantleddet først. Tel så kor mykje linja stig per rute." });
});
S("funk.parabel", "v7", "Lese av ein andregradsgraf", 2, false, () => {
  const opp = tilf() < 0.6, sgn = opp ? 1 : -1, p = R(-3, 3), q = opp ? R(-4, -1) : R(1, 4), t = R(1, 2), f = x => sgn * (x - p) * (x - p) + q, r0 = Math.sqrt(Math.abs(q)), ord = opp ? "botnpunktet" : "toppunktet";
  const fig = graf([f], { label: "Parabel som opnar seg " + (opp ? "oppover" : "nedover") + " i eit koordinatsystem", ylo: -5, yhi: 5 });
  if (t === 1) return mk("Grafen viser ein andregradsfunksjon. Kva er den " + (opp ? "minste" : "største") + " verdien funksjonen har?", "", n(q), num(q), String(q), (opp ? "Botnpunktet" : "Toppunktet") + " er (" + n(p) + ", " + n(q) + "). " + (opp ? "Minste" : "Største") + " verdi er y = " + n(q) + ".", { fig, w: [[p, "Det er x-verdien i " + ord + ". Spørsmålet gjeld y-verdien."]] });
  if (r0 % 1) return mk("Grafen viser ein andregradsfunksjon. Kva er x-koordinaten til " + ord + "?", "", n(p), num(p), String(p), (opp ? "Botnpunktet er det lågaste" : "Toppunktet er det høgaste") + " punktet på grafen: (" + n(p) + ", " + n(q) + ").", { fig, w: [[q, "Det er y-verdien. Spørsmålet gjeld x-koordinaten."]] });
  return mk("Grafen viser ein andregradsfunksjon. Finn nullpunkta (der grafen skjer x-aksen).", "", X + " = " + n(p - r0) + " og " + X + " = " + n(p + r0), { t: "list", v: [String(p - r0), String(p + r0)], labels: ["Minste x", "Største x"], unordered: true }, [String(p - r0), String(p + r0)], "Grafen skjer x-aksen i x = " + n(p - r0) + " og x = " + n(p + r0) + ".", { fig });
});

/* ---------------------------------------------------------------- Samansette del 2-oppgåver */
S("d2.tank", "v3", "Samansett: fylle ein tank", 3, true, () => {
  const l = R(5, 20), b = R(4, 12), h = R(3, 10), Lt = l * b * h, rate = pick([4, 5, 6, 8, 10, 12, 15]), fyll = pick([100, 75, 50]), tid = Lt * fyll / 100 / rate;
  return mk("Eit akvarium er " + l + " dm langt, " + b + " dm breitt og " + h + " dm høgt. Du fyller det " + (fyll === 100 ? "heilt" : fyll + " %") + " med ei slange som gir " + rate + " liter per minutt. Kor mange minutt tek det? Rund av til éin desimal.", "", nr(tid, 1) + " min", approx(tid, 1), ty(r1(tid)), "Volum: " + l + " · " + b + " · " + h + " = " + Lt + " dm³ = " + Lt + " L. " + (fyll < 100 ? fyll + " % av det er " + n(Lt * fyll / 100) + " L. " : "") + "Tid: " + n(Lt * fyll / 100) + " : " + rate + " ≈ " + nr(tid, 1) + " min.", { w: [[Lt / rate, "Hugs at tanken berre skal fyllast " + fyll + " %."]], h: "1 dm³ = 1 liter. Finn volumet først." });
});
S("d2.lan", "v6", "Samansett: serielån", 3, true, () => {
  const yrs = pick([5, 10, 15, 20, 25]), L = yrs * 1000 * R(2, 40), p = pick([3, 4, 5, 6, 7]), avd = L / yrs, ar = R(2, 3);
  let sum = 0; for (let k = 0; k < ar; k++) sum += avd + (L - k * avd) * p / 100;
  return mk("Du tek opp eit serielån på " + nk(L) + " kr med årlege avdrag over " + yrs + " år. Renta er " + p + " % per år. Kor mykje betaler du til saman (avdrag og renter) dei " + ar + " første åra?", "", nk(sum) + " kr", num(sum), String(sum), "Avdrag: " + nk(avd) + " kr per år. Renta blir rekna av restgjelda kvart år: " + Array.apply(null, Array(ar)).map((_, k) => nk((L - k * avd) * p / 100)).join(" + ") + " kr. Sum: " + nk(sum) + " kr.", { w: [[ar * (avd + L * p / 100), "Renta blir mindre kvart år, fordi restgjelda minkar."]], h: "Rekn år for år: avdrag + rente av det du skuldar i byrjinga av året." });
});
S("d2.abonnement", "h7", "Samansett: samanlikne abonnement", 3, true, () => {
  let F1, F2, p1, p2, x0; do { p1 = R(4, 15); p2 = R(1, p1 - 1); x0 = R(4, 30); F1 = 10 * R(5, 25); F2 = F1 + (p1 - p2) * x0; } while (F2 > 800);
  const t = R(1, 2);
  if (t === 1) return mk("Abonnement A kostar " + F1 + " kr i månaden og " + p1 + " kr per GB. Abonnement B kostar " + F2 + " kr i månaden og " + p2 + " kr per GB. Ved kor mange GB kostar dei like mykje?", lin(p1, F1) + " = " + lin(p2, F2), x0 + " GB", num(x0), String(x0), "Set uttrykka like: " + p1 + "x + " + F1 + " = " + p2 + "x + " + F2 + ". " + (p1 - p2) + "x = " + (F2 - F1) + ", x = " + x0 + ".", { h: "Lag eit uttrykk for kvart abonnement og set dei like." });
  const g = x0 + R(3, 15), A = F1 + p1 * g, B = F2 + p2 * g;
  return mk("Abonnement A kostar " + F1 + " kr i månaden og " + p1 + " kr per GB. Abonnement B kostar " + F2 + " kr i månaden og " + p2 + " kr per GB. Du brukar " + g + " GB i månaden. Kor mykje sparer du per år ved å velje det billegaste?", "", nk(12 * Math.abs(A - B)) + " kr", num(12 * Math.abs(A - B)), String(12 * Math.abs(A - B)), "A: " + A + " kr, B: " + B + " kr per månad. Skilnad " + Math.abs(A - B) + " kr · 12 = " + nk(12 * Math.abs(A - B)) + " kr.", { w: [[Math.abs(A - B), "Det er per månad. Spørsmålet gjeld eit heilt år."]] });
});
S("d2.prisvekst", "h3", "Samansett: prisutvikling over fleire år", 3, true, () => {
  const P = 100 * R(5, 60), p = pick([2, 3, 4, 5, 8, 10]), y = R(2, 5), q = pick([10, 15, 20, 25, 30]), v = P * Math.pow(1 + p / 100, y) * (1 - q / 100);
  return mk("Ei vare kostar " + nk(P) + " kr. Prisen aukar med " + p + " % kvart år i " + y + " år. Så blir prisen sett ned med " + q + " % på sal. Kva kostar vara på salet? Rund av til heile kroner.", nk(P) + " · " + sup(n(1 + p / 100), y) + " · " + n(1 - q / 100), nk(Math.round(v)) + " kr", num(v, { tol: 0.6 / v }), String(Math.round(v)), "Samla vekstfaktor: " + n(1 + p / 100) + "^" + y + " · " + n(1 - q / 100) + ". " + nk(P) + " · … ≈ " + nk(Math.round(v)) + " kr.", { w: [[P * (1 + (p * y - q) / 100), "Du har lagt saman prosentane. Bruk vekstfaktorar og gong dei saman."]] });
});
S("d2.snitt", "v4", "Samansett: gjennomsnitt og ny prøve", 3, false, () => {
  const k = R(3, 8), m = R(30, 80), ny = R(40, 100), tot = k * m + ny, nm = pick(NAMN), t = R(1, 2);
  if (t === 1) { const mm = tot / (k + 1); return mk(nm + " har eit gjennomsnitt på " + m + " poeng etter " + k + " prøver. På neste prøve får " + nm + " " + ny + " poeng. Kva blir det nye gjennomsnittet? Rund av til éin desimal.", "", nr(mm, 1), approx(mm, 1), ty(r1(mm)), "Sum før: " + k + " · " + m + " = " + k * m + ". Ny sum: " + tot + ". Del på " + (k + 1) + ": " + nr(mm, 1) + ".", { w: [[(m + ny) / 2, "Du kan ikkje ta gjennomsnittet av gjennomsnittet og den nye prøva. Finn summen av alle prøvene."]] }); }
  const mal = m + R(1, 6), trengs = mal * (k + 1) - k * m;
  return mk(nm + " har eit gjennomsnitt på " + m + " poeng etter " + k + " prøver. Kor mange poeng må " + nm + " få på neste prøve for at gjennomsnittet skal bli " + mal + "?", "", String(trengs), num(trengs), String(trengs), "Ny sum må vere " + (k + 1) + " · " + mal + " = " + mal * (k + 1) + ". Sum før: " + k * m + ". Differansen: " + trengs + ".", { w: [[mal, "Det er gjennomsnittet. Rekn med summen av poenga."]] });
});
S("d2.modell", "v2", "Samansett: målestokk og areal", 3, true, () => {
  const M = pick([20, 25, 50, 100, 200]), a = R(8, 40), b = R(5, 30), Aw = a * M / 100 * b * M / 100;
  return mk("Ei teikning av ein hage har målestokk 1 : " + M + ". På teikninga er hagen eit rektangel på " + a + " cm × " + b + " cm. Kor stort er arealet av hagen i røynda, i m²? Rund av til éin desimal.", "", nr(Aw, 1) + " m²", approx(Aw, 1), ty(r1(Aw)), "Verkelege mål: " + n(a * M / 100) + " m og " + n(b * M / 100) + " m. Areal: " + nr(Aw, 1) + " m². (Arealet blir gonga med " + M + "² = " + nk(M * M) + ".)", { w: [[a * b * M / 10000, "Arealet blir gonga med målestokken i andre, ikkje berre med målestokken."]], h: "Gjer om kvar side til verkelege mål først." });
});

return {NYE};
})();
export const NYE = __nye.NYE;
// ===== MODUL: js/tasks/nye-v7.js =====
// Nye oppgåvetypar i v7.0 (PROMPT 2). Alle er laga frå matematisk struktur (parametrar, malar, reglar) og eigne kontekstar.
// Kvar generator gir løysingssteg (siste steg er «Svar: <fasit>»). Samansette typar (n.s.*) har delspørsmål a, b, c.
const __nye7 = (() => {
const { R, pick, tilf, gcd, lcm, n, ty, nk, nr, r1, r2, V, X, fr, sup, sq, mk, num, approx, choice, frv, fty, frac, lin, poly, tyPoly, sg, nz, tbl, xs, KONTEKST } = __hjelp;
const NY7 = [];
function S(id, kapittel, namn, niva, kalk, gen) { NY7.push({ id: "n." + id, kapittel, namn, niva, kalk, gen }); }
const sv = f => "Svar: " + f;
const rn = x => Math.round(x * 1e6) / 1e6;
function svg(w, h, body, label) { return '<svg class="oppg-fig" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" role="img" aria-label="' + label + '">' + body + "</svg>"; }
function tx(x, y, s, o) { o = o || {}; return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (o.size || 14) + '" fill="currentColor" text-anchor="' + (o.anchor || "middle") + '"' + (o.bold ? ' font-weight="700"' : "") + ">" + s + "</text>"; }
const ABC = "abcdefgh";
/** Samansett oppgåve: hovudsvaret er siste delspørsmål. Kvar del har eiga retting og blir logga med «del». */
function samansett(intro, deler, ekstra) {
  const L = deler[deler.length - 1];
  const del = deler.map((d, i) => ({ del: ABC[i], sporsmal: d.q, svar: d.a, retting: d.c, fasit: d.ty, metode: d.how }));
  return mk(intro, "", L.a, L.c, L.ty, deler.map((d, i) => ABC[i] + ") " + d.how).join(" "),
    Object.assign({ del, steg: deler.map((d, i) => ABC[i] + ") " + d.how).concat([sv(L.ty)]) }, ekstra || {}));
}
const D = (q, a, c, t, how) => ({ q, a, c, ty: t, how });
const namn = () => pick(KONTEKST.namn);

/* ---------------------------------------------------------------- h4 Potensar, røter og standardform */
S("pot.negeksp", "h4", "Negative eksponentar", 2, false, () => {
  const t = R(1, 3), a = pick([2, 3, 4, 5, 6, 7, 10]);
  if (t === 1) { let e; do { e = R(1, 5); } while (Math.pow(a, e) > 100000); const d = Math.pow(a, e);
    return mk("Skriv som brøk.", sup(a, "−" + e), fr(1, d), frac(1, d), "1/" + d, a + "^(−" + e + ") = 1/" + a + "^" + e + " = 1/" + d + ".",
      { w: [[-d, "Ein negativ eksponent gir ikkje eit negativt tal. Han betyr 1 delt på potensen."], [-a * e, "Ein negativ eksponent betyr 1 delt på potensen."]], steg: [a + "^(−" + e + ") = 1/" + a + "^" + e, "= 1/" + d, sv("1/" + d)] }); }
  if (t === 2) { let m, k, v; do { m = R(2, 12); k = R(1, m - 1); v = Math.pow(a, m - k); } while (v > 1e6);
    return mk("Rekn ut.", sup(a, m) + " · " + sup(a, "−" + k), nk(v), num(v), String(v), "Legg saman eksponentane: " + m + " + (−" + k + ") = " + (m - k) + ".",
      { w: [[Math.pow(a, m + k), "Eksponenten −" + k + " skal leggjast til med forteiknet."]], steg: [a + "^" + m + " · " + a + "^(−" + k + ") = " + a + "^" + (m - k), "= " + v, sv(String(v))] }); }
  let k, j, v; do { k = R(1, 6); j = R(1, 6); v = Math.pow(a, j); } while (v > 1e6);
  return mk("Rekn ut.", fr(sup(a, j + k), sup(a, k)), nk(v), num(v), String(v), "Trekk frå eksponentane: " + (j + k) + " − " + k + " = " + j + ".",
    { steg: [a + "^" + (j + k) + " : " + a + "^" + k + " = " + a + "^" + j, sv(String(v))] });
});
S("pot.rotrekn", "h4", "Rekning med kvadratrøter", 2, false, () => {
  const t = R(1, 3);
  if (t === 1) { const a = R(2, 30), b = R(2, 30);
    return mk("Rekn ut.", "√" + a * a + " + √" + b * b, String(a + b), num(a + b), String(a + b), "√" + a * a + " = " + a + " og √" + b * b + " = " + b + ".",
      { w: [[rn(Math.sqrt(a * a + b * b)), "Du kan ikkje slå saman tala under rotteiknet. Rekn ut kvar rot for seg."]], steg: ["√" + a * a + " = " + a, "√" + b * b + " = " + b, sv(String(a + b))] }); }
  if (t === 2) { const k = pick([2, 3, 5, 6, 7, 10, 11]), x = R(1, 12), y = R(1, 12), A = k * x * x, B = k * y * y, v = k * x * y;
    return mk("Rekn ut.", "√" + A + " · √" + B, String(v), num(v), String(v), "√" + A + " · √" + B + " = √" + A * B + " = " + v + ".", { steg: ["√" + A + " · √" + B + " = √" + A * B, "= " + v, sv(String(v))] }); }
  const a = R(2, 99), c = R(2, 9);
  return mk("Rekn ut.", c + " · " + sq("(√" + a + ")"), String(c * a), num(c * a), String(c * a), "(√" + a + ")² = " + a + ". Gong med " + c + ".",
    { w: [[c * c * a, "Berre rota blir kvadrert, ikkje talet framfor."]], steg: ["(√" + a + ")² = " + a, c + " · " + a + " = " + c * a, sv(String(c * a))] });
});
S("pot.stdsamanlikn", "h4", "Samanlikne tal på standardform", 2, false, () => {
  const vs = [];
  while (vs.length < 4) { const m = R(11, 99) / 10, e = R(-6, 9), v = m * Math.pow(10, e); if (vs.some(x => Math.abs(x.v / v - 1) < 1e-9 || x.e === e && x.m === m)) continue; vs.push({ m, e, v }); }
  const big = tilf() < 0.5, best = vs.reduce((p, q) => (big ? q.v > p.v : q.v < p.v) ? q : p);
  const vis = x => n(x.m) + " · 10^" + n(x.e), ch = choice(vs.map(vis), vs.indexOf(best));
  return mk("Kva tal er " + (big ? "størst" : "minst") + "?", vs.map(vis).join(";   "), ch.a, ch.c, ch.ty, "Samanlikn eksponentane først. Har to tal same eksponent, avgjer talet framfor 10-potensen.");
});
S("pot.stdtekst", "h4", "Standardform i praksis", 2, true, () => {
  const C = pick([["Massen til ein planet", "massen til ein måne"], ["Avstanden til ei fjern stjerne", "avstanden til ei nærare stjerne"], ["Talet på celler i ein kropp", "talet på celler i eit lite dyr"], ["Folketalet i ein verdsdel", "folketalet i ein by"], ["Volumet av eit hav", "volumet av ein innsjø"]]);
  const b = pick([1, 2, 3, 4]), q = R(1, Math.floor(9 / b)), a = b * q, m = R(4, 15), k = R(1, m - 1), ratio = q * Math.pow(10, m - k);
  return mk(C[0] + " er " + a + " · " + sup(10, m) + ", og " + C[1] + " er " + b + " · " + sup(10, k) + ". Kor mange gonger større er det første talet?", "", nk(ratio), num(ratio), String(ratio),
    "Del tala framfor: " + a + " : " + b + " = " + q + ". Trekk frå eksponentane: " + m + " − " + k + " = " + (m - k) + ".",
    { w: [[q * (m - k), "Eksponentane gir ein potens av 10, ikkje ein gonging med eksponenten."]], steg: [a + " : " + b + " = " + q, "10^" + m + " : 10^" + k + " = 10^" + (m - k), q + " · 10^" + (m - k) + " = " + ratio, sv(String(ratio))] });
});
S("pot.kubikkrot", "h4", "Kubikkrøter", 2, false, () => {
  const t = R(1, 3), k = R(2, 30);
  if (t === 1) return mk("Rekn ut.", "∛" + nk(k * k * k), String(k), num(k), String(k), k + " · " + k + " · " + k + " = " + nk(k * k * k) + ".", { w: [[rn(k * k * k / 3), "Kubikkrota er ikkje talet delt på 3."]], steg: [k + "³ = " + k * k * k, sv(String(k))] });
  if (t === 2) return mk("Rekn ut.", "∛(−" + nk(k * k * k) + ")", n(-k), num(-k), String(-k), "(−" + k + ")³ = −" + nk(k * k * k) + ": tre negative faktorar gir eit negativt produkt.", { steg: ["(−" + k + ")³ = −" + k * k * k, sv(String(-k))] });
  return mk("Ein kube har volum " + nk(k * k * k) + " cm³. Kor lang er sida?", "", k + " cm", num(k), String(k), "Sida s oppfyller s³ = " + nk(k * k * k) + ", så s = " + k + " cm.",
    { w: [[r2(Math.sqrt(k * k * k)), "Det er kvadratrota. Til volum treng du kubikkrota."]], steg: ["s³ = " + k * k * k, "s = " + k, sv(String(k))] });
});
S("pot.potensbrok", "h4", "Potens av brøk", 2, false, () => {
  let a, b, e; do { a = R(1, 9); b = R(2, 10); e = R(2, 4); } while (gcd(a, b) !== 1 || Math.pow(b, e) > 10000);
  const neg = tilf() < 0.35 && e % 2 === 1, p = (neg ? -1 : 1) * Math.pow(a, e), q = Math.pow(b, e);
  return mk("Rekn ut. Svar med brøk.", sup("(" + (neg ? "−" : "") + fr(a, b) + ")", e), frv(p, q), frac(p, q, true), fty(p, q), "Opphøg teljar og nemnar kvar for seg: " + a + "^" + e + " = " + Math.pow(a, e) + " og " + b + "^" + e + " = " + q + ".",
    { w: [[(neg ? -1 : 1) * a / q, "Både teljaren og nemnaren skal opphøgast."]], steg: [a + "^" + e + " = " + Math.pow(a, e), b + "^" + e + " = " + q, sv(fty(p, q))] });
});
S("pot.prefiks", "h4", "Prefiks og standardform", 2, false, () => {
  const P = pick([["kilo", 3], ["mega", 6], ["giga", 9], ["milli", -3], ["mikro", -6], ["nano", -9]]); let U; do { U = pick([["meter", "m"], ["gram", "g"], ["byte", "B"], ["sekund", "s"]]); } while (U[1] === "B" && P[1] < 0);
  const m = R(11, 99) / 10, v = m * Math.pow(10, P[1]), f = ty(m) + "·10^" + P[1];
  return mk("Skriv " + n(m) + " " + P[0] + U[0] + " i " + U[0] + " på standardform.", "", n(m) + " · " + sup(10, n(P[1])) + " " + U[1], { t: "std", v }, f,
    P[0][0].toUpperCase() + P[0].slice(1) + " betyr 10^" + n(P[1]) + ".", { steg: [P[0] + " = 10^" + P[1], n(m) + " " + P[0] + U[0] + " = " + n(m) + " · 10^" + P[1] + " " + U[1], sv(f)] });
});

/* ---------------------------------------------------------------- v2 Formlikskap og skalering */
S("geo.formlikfig", "v2", "Formlike trekantar med figur", 2, false, () => {
  const k = pick([1.5, 2, 2.5, 3, 4, 0.5]); let s; do { s = [2 * R(2, 9), 2 * R(2, 9), 2 * R(2, 9)]; } while (s[0] + s[1] <= s[2] || s[0] + s[2] <= s[1] || s[1] + s[2] <= s[0]);
  const B = s.map(x => x * k), sp = R(0, 2); let kj; do { kj = R(0, 2); } while (kj === sp);
  const P = [[20, 160], [120, 160], [50, 90]], Q = [[160, 172], [300, 172], [200, 42]];
  const mid = (A, C) => [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
  const lab = (T, ls) => { const m0 = mid(T[0], T[1]), m1 = mid(T[1], T[2]), m2 = mid(T[2], T[0]); return tx(m0[0], m0[1] + 18, ls[0]) + tx(m1[0] + 10, m1[1], ls[1], { anchor: "start" }) + tx(m2[0] - 8, m2[1], ls[2], { anchor: "end" }); };
  let body = '<path d="M' + P.map(p => p.join(" ")).join("L") + 'Z" fill="var(--pril)" stroke="var(--pri)" stroke-width="2.5"/><path d="M' + Q.map(p => p.join(" ")).join("L") + 'Z" fill="var(--accl)" stroke="var(--acc)" stroke-width="2.5"/>';
  body += lab(P, s.map(x => n(x))) + lab(Q, B.map((x, i) => i === kj ? n(x) : i === sp ? "x" : ""));
  const fig = svg(340, 200, body, "To formlike trekantar. Den første har sidene " + s.join(", ") + " cm. I den andre er éi side " + n(B[kj]) + " cm og ei side er merkt x");
  return mk("Trekantane er formlike, og sidene som ligg på same plass, svarar til kvarandre. Måla er i cm. Figuren er ikkje i målestokk. Finn x.", "", n(B[sp]) + " cm", num(B[sp]), ty(B[sp]),
    "Skalafaktor: " + n(B[kj]) + " : " + s[kj] + " = " + n(k) + ". x = " + s[sp] + " · " + n(k) + " = " + n(B[sp]) + ".",
    { fig, w: [[s[sp] + (B[kj] - s[kj]), "Formlike figurar har same forhold, ikkje same differanse."]], steg: ["k = " + n(B[kj]) + " : " + s[kj] + " = " + n(k), "x = " + s[sp] + " · " + n(k) + " = " + n(B[sp]), sv(ty(B[sp]))] });
});
S("geo.skalafaktor", "v2", "Skalafaktor, areal og formlikskap", 2, false, () => {
  const t = R(1, 3), k = pick([1.5, 2, 2.5, 3, 4, 5, 0.5, 0.25, 1.25]);
  if (t === 1) { const a = 4 * R(1, 15), b = a * k;
    return mk("To figurar er formlike. Ei side er " + a + " cm i figur A og " + n(b) + " cm i figur B. Finn skalafaktoren frå A til B.", "", n(k), num(k), ty(k), n(b) + " : " + a + " = " + n(k) + ".",
      { w: [[rn(a / b), "Du har delt feil veg. Skalafaktoren frå A til B er B delt på A."], [b - a, "Skalafaktoren er eit forhold, ikkje ein differanse."]], steg: ["k = " + n(b) + " : " + a, "k = " + n(k), sv(ty(k))] }); }
  if (t === 2) { const A = R(2, 60), v = rn(A * k * k);
    return mk("Figur A har areal " + A + " cm². Figur B er formlik med A, og skalafaktoren frå A til B er " + n(k) + ". Finn arealet av figur B.", "", n(v) + " cm²", num(v), ty(v), "Arealet blir gonga med k² = " + n(k * k) + ".",
      { w: [[rn(A * k), "Arealet blir gonga med k², ikkje berre med k."]], steg: ["k² = " + n(k * k), A + " · " + n(k * k) + " = " + n(v), sv(ty(v))] }); }
  const kk = R(2, 9), A = R(2, 40);
  return mk("To formlike figurar har areal " + A + " cm² og " + A * kk * kk + " cm². Kva er skalafaktoren frå den minste til den største?", "", String(kk), num(kk), String(kk), "Arealforholdet er " + kk * kk + ", og det er k². Då er k = " + kk + ".",
    { w: [[kk * kk, "Det er arealfaktoren k². Ta kvadratrota."]], steg: ["k² = " + A * kk * kk + " : " + A + " = " + kk * kk, "k = " + kk, sv(String(kk))] });
});
S("geo.kartareal", "v2", "Areal og målestokk på kart", 3, true, () => {
  const M = pick([5000, 10000, 20000, 25000, 50000, 100000]), a = R(2, 20), b = R(2, 20), m2 = a * b * M * M / 10000;
  if (M >= 25000 && tilf() < 0.5) { const A = m2 / 1e6, la = rn(a * M / 100000), lb = rn(b * M / 100000);
    return mk("Eit kart har målestokk 1 : " + nk(M) + ". Eit rektangulært område er " + a + " cm × " + b + " cm på kartet. Kor stort er området i røynda, i km²? Rund av til to desimalar.", "", nr(A, 2) + " km²", approx(A, 2), ty(r2(A)),
      "Sidene i røynda er " + n(la) + " km og " + n(lb) + " km. Areal: " + nr(A, 2) + " km².", { w: [[rn(a * b * M / 1e10), "Arealet blir gonga med målestokken i andre."]], steg: [a + " cm → " + n(la) + " km", b + " cm → " + n(lb) + " km", n(la) + " · " + n(lb) + " ≈ " + nr(A, 2), sv(ty(r2(A)))] }); }
  const la = rn(a * M / 100), lb = rn(b * M / 100);
  return mk("Eit kart har målestokk 1 : " + nk(M) + ". Eit rektangulært område er " + a + " cm × " + b + " cm på kartet. Kor stort er området i røynda, i m²?", "", nk(m2) + " m²", num(m2), String(m2),
    "Sidene i røynda er " + n(la) + " m og " + n(lb) + " m.", { w: [[rn(a * b * M / 100), "Arealet blir gonga med målestokken i andre."]], steg: [a + " cm → " + n(la) + " m", b + " cm → " + n(lb) + " m", n(la) + " · " + n(lb) + " = " + m2, sv(String(m2))] });
});
S("geo.modellvolum", "v2", "Volum og målestokk", 3, true, () => {
  const k = pick([2, 3, 4, 5, 10, 20, 25]), c = R(5, 500), Lr = rn(c * k * k * k / 1000);
  return mk("Ein modell av ein tank er laga i målestokk 1 : " + k + ". Modellen rommar " + c + " cm³. Kor mange liter rommar den verkelege tanken?", "", n(Lr) + " L", num(Lr), ty(Lr),
    "Volumet blir gonga med " + k + "³ = " + nk(k * k * k) + ": " + c + " · " + nk(k * k * k) + " = " + nk(c * k * k * k) + " cm³ = " + n(Lr) + " L.",
    { w: [[rn(c * k / 1000), "Volumet blir gonga med k³, ikkje med k."], [rn(c * k * k / 1000), "Volumet blir gonga med k³, ikkje med k²."], [c * k * k * k, "Det er cm³. Del på 1000 for å få liter."]], steg: [k + "³ = " + k * k * k, c + " · " + k * k * k + " = " + c * k * k * k + " cm³", sv(ty(Lr))] });
});
S("geo.likeformtrekant", "v2", "Vinklar i formlike trekantar", 1, false, () => {
  const A = R(25, 95), B = R(20, Math.min(120, 175 - A)), C = 180 - A - B, k = pick([2, 3, 1.5, 0.5, 4]), mx = Math.max(A, B, C);
  if (tilf() < 0.5) return mk("Trekant ABC har ∠A = " + A + "° og ∠B = " + B + "°. Trekant DEF er formlik med ABC, og D, E og F svarar til A, B og C. Kor stor er ∠F?", "", C + "°", num(C), String(C),
    "Formlike trekantar har like store vinklar. ∠F = ∠C = 180° − " + A + "° − " + B + "° = " + C + "°.", { w: [[180 - A, "Du må trekkje frå begge dei kjende vinklane."]], steg: ["∠C = 180° − " + A + "° − " + B + "°", "∠F = ∠C = " + C + "°", sv(String(C))] });
  return mk("Ein trekant har vinklane " + A + "°, " + B + "° og " + C + "°. Alle sidene blir gonga med " + n(k) + ". Kor stor blir den største vinkelen i den nye trekanten?", "", mx + "°", num(mx), String(mx),
    "Vinklane endrar seg ikkje når ein figur blir forstørra eller forminska.", { w: [[rn(mx * k), "Vinklane blir ikkje gonga med skalafaktoren."]], steg: ["Vinklane er uendra ved skalering", "Største vinkel = " + mx + "°", sv(String(mx))] });
});
S("geo.skyggefig", "v2", "Høgd frå skugge med figur", 2, true, () => {
  const p = pick([1.5, 1.6, 1.7, 1.8, 2]), s = pick([0.5, 1, 1.5, 2, 2.5, 3]), r = R(2, 12), S0 = rn(s * r), H = rn(p * r);
  let b = '<path d="M10 172H330" stroke="currentColor" stroke-width="2"/>';
  b += '<path d="M40 172V122M40 122L95 172" stroke="var(--pri)" stroke-width="2.5" fill="none"/>' + tx(34, 152, n(p) + " m", { anchor: "end", size: 12 }) + tx(68, 190, n(s) + " m", { size: 12 });
  b += '<path d="M160 172V40M160 40L320 172" stroke="var(--acc)" stroke-width="2.5" fill="none" stroke-dasharray="0"/>' + tx(154, 110, "h", { anchor: "end", bold: true }) + tx(240, 190, n(S0) + " m", { size: 12 });
  const fig = svg(340, 198, b, "Ein person og eit tre med skuggane sine. Personen er " + n(p) + " m høg med skugge " + n(s) + " m. Treet har skugge " + n(S0) + " m og ukjend høgd h");
  return mk("Ein person som er " + n(p) + " m høg, kastar ein skugge på " + n(s) + " m. Samtidig kastar eit tre ein skugge på " + n(S0) + " m. Kor høgt er treet?", "", n(H) + " m", num(H), ty(H),
    "Trekantane er formlike. Skuggen til treet er " + r + " gonger så lang, så h = " + n(p) + " · " + r + " = " + n(H) + " m.",
    { fig, w: [[rn(p + S0 - s), "Formlike figurar har same forhold, ikkje same differanse."]], steg: ["k = " + n(S0) + " : " + n(s) + " = " + r, "h = " + n(p) + " · " + r + " = " + n(H), sv(ty(H))] });
});
S("geo.forstorring", "v2", "Forstørre og forminske bilete", 1, false, () => {
  const k = pick([1.5, 2, 2.5, 3, 4, 5, 0.5]), a = 2 * R(2, 15), b = 2 * R(2, 15), up = k > 1, v = rn(b * k);
  return mk("Eit bilete er " + a + " cm breitt og " + b + " cm høgt. Det blir " + (up ? "forstørra" : "forminska") + " utan å bli forvrengt, slik at breidda blir " + n(a * k) + " cm. Kor høgt blir biletet?", "", n(v) + " cm", num(v), ty(v),
    "Skalafaktor: " + n(a * k) + " : " + a + " = " + n(k) + ". Høgd: " + b + " · " + n(k) + " = " + n(v) + " cm.",
    { w: [[rn(b + (a * k - a)), "Biletet blir forvrengt om du legg til same tal. Bruk same skalafaktor."]], steg: ["k = " + n(a * k) + " : " + a + " = " + n(k), b + " · " + n(k) + " = " + n(v), sv(ty(v))] });
});

/* ---------------------------------------------------------------- v7 Funksjonar og modellering */
S("funk.samanlikn", "v7", "Samanlikne funksjonar", 2, false, () => {
  if (tilf() < 0.5) { let a, b, c, d, x0; do { x0 = R(1, 12); a = R(2, 9); c = R(1, a - 1); b = R(0, 40); d = b + (a - c) * x0; } while (d > 200);
    return mk("For kva verdi av " + X + " er " + V("f") + "(" + X + ") = " + V("g") + "(" + X + ")?", V("f") + "(" + X + ") = " + lin(a, b) + ",   " + V("g") + "(" + X + ") = " + lin(c, d), X + " = " + x0, xs(x0), "x=" + x0,
      "Set uttrykka like: " + (a - c) + "x = " + (d - b) + ", x = " + x0 + ".", { steg: ["f(x) = g(x)", (a - c) + "x = " + (d - b), "x = " + x0, sv("x=" + x0)] }); }
  let x0, fs, vals;
  do { x0 = R(2, 6); const a = R(1, 8), b = R(0, 20), c = pick([1, 2, 3]), K = pick([12, 24, 36, 48, 60, 120]);
    fs = [["f", V("f") + "(" + X + ") = " + lin(a, b), a * x0 + b], ["g", V("g") + "(" + X + ") = " + sq(X), x0 * x0], ["h", V("h") + "(" + X + ") = " + (c === 1 ? "" : c + " · ") + sup(2, X), c * Math.pow(2, x0)], ["k", V("k") + "(" + X + ") = " + fr(K, X), K / x0]];
    vals = fs.map(f => f[2]); } while (vals.filter(v => Math.abs(v - Math.max(...vals)) < 1e-9).length > 1);
  const i = vals.indexOf(Math.max(...vals)), ch = choice(fs.map(f => f[0] + "(" + x0 + ")"), i);
  return mk("Kva for funksjon har størst verdi når " + X + " = " + x0 + "?", fs.map(f => f[1]).join(";   "), ch.a, ch.c, ch.ty, fs.map(f => f[0] + "(" + x0 + ") = " + n(rn(f[2]))).join(", ") + ".");
});
S("funk.eigenskap", "v7", "Eigenskapar ved andregradsfunksjonar", 2, false, () => {
  const a = pick([-3, -2, -1, 1, 2, 3]), p = R(-6, 6), q = R(-12, 12), t = R(1, 3);
  const inn = p === 0 ? sq(X) : sq("(" + X + sg(-p) + ")"), uttr = V("f") + "(" + X + ") = " + (a === 1 ? "" : a === -1 ? "−" : n(a)) + inn + (q ? sg(q) : "");
  if (t === 1) return mk("Kva er x-koordinaten til " + (a > 0 ? "botnpunktet" : "toppunktet") + "?", uttr, n(p), num(p), String(p), "Kvadratet er 0 når x = " + n(p) + ". Der ligg " + (a > 0 ? "botnpunktet" : "toppunktet") + ".",
    { w: [[-p, "Sjekk forteiknet: (x − p)² er 0 når x = p."], [q, "Det er y-koordinaten."]], steg: ["(x − " + n(p) + ")² = 0 når x = " + n(p), sv(String(p))] });
  if (t === 2) { const d = nz(-4, 4), x = p + d, v = a * d * d + q;
    return mk("Rekn ut " + V("f") + "(" + n(x) + ").", uttr, n(v), num(v), String(v), "(" + n(x) + " − " + n(p) + ")² = " + d * d + ". " + n(a) + " · " + d * d + sg(q) + " = " + n(v) + ".",
      { w: [[-a * d * d + q, "Kvadratet av eit negativt tal er positivt."]], steg: ["(" + n(x) + " − " + n(p) + ")² = " + d * d, n(a) + " · " + d * d + (q ? sg(q) : "") + " = " + n(v), sv(String(v))] }); }
  const c = q === 0 ? 1 : (a > 0) === (q < 0) ? 2 : 0;
  return mk("Kor mange nullpunkt har funksjonen?", uttr, String(c), num(c), String(c),
    (a > 0 ? "Grafen opnar seg oppover med botnpunkt " : "Grafen opnar seg nedover med toppunkt ") + "(" + n(p) + ", " + n(q) + "). " + (c === 2 ? "Punktet ligg på andre sida av x-aksen enn grafen går mot, så det er to nullpunkt." : c === 1 ? "Punktet ligg på x-aksen: eitt nullpunkt." : "Grafen når aldri x-aksen: ingen nullpunkt."),
    { steg: [(a > 0 ? "Botnpunkt" : "Toppunkt") + " (" + n(p) + ", " + n(q) + ")", c + " nullpunkt", sv(String(c))] });
});
S("funk.tabelltype", "v7", "Fullføre ein verditabell", 2, false, () => {
  const lin7 = tilf() < 0.5; let ys, how, w = [];
  if (lin7) { const a = R(-20, 50), d = nz(-12, 15); ys = [0, 1, 2, 3, 4].map(x => a + d * x); how = "Lineær: y endrar seg med " + n(d) + " for kvart steg."; if (ys[2]) w = [[rn(ys[3] * ys[3] / ys[2]), "Ein lineær funksjon endrar seg med same tal, ikkje med same faktor."]]; }
  else { const g = pick([2, 3, 0.5, 1.5]), a = (g === 0.5 || g === 1.5 ? 16 : 1) * R(1, 12); ys = [0, 1, 2, 3, 4].map(x => rn(a * Math.pow(g, x))); how = "Eksponentiell: y blir gonga med " + n(g) + " for kvart steg."; w = [[ys[3] + (ys[3] - ys[2]), "Ein eksponentiell funksjon blir gonga med same faktor, han aukar ikkje med same tal."]]; }
  const tab = tbl(["x", "0", "1", "2", "3", "4"], [["y"].concat(ys.slice(0, 4).map(n)).concat(["?"])]);
  return mk("Tabellen viser ein " + (lin7 ? "lineær" : "eksponentiell") + " funksjon. Finn y når x = 4.", tab, n(ys[4]), num(ys[4]), ty(ys[4]), how, { w, steg: [how, "y(4) = " + n(ys[4]), sv(ty(ys[4]))] });
});
S("funk.eksptabell", "v7", "Vekstfaktor og startverdi frå tabell", 2, false, () => {
  const g = pick([2, 3, 0.5, 1.5, 1.25, 0.8]), base = { 2: 1, 3: 1, 0.5: 8, 1.5: 8, 1.25: 64, 0.8: 125 }[g], a = base * R(1, 15), t = R(1, 2);
  if (t === 1) { const ys = [0, 1, 2, 3].map(x => rn(a * Math.pow(g, x))), tab = tbl(["x", "0", "1", "2", "3"], [["y"].concat(ys.map(n))]);
    return mk("Tabellen viser ein eksponentiell funksjon. Finn vekstfaktoren.", tab, n(g), num(g, { nopct: true }), ty(g), "Del ein y-verdi på den førre: " + n(ys[1]) + " : " + n(ys[0]) + " = " + n(g) + ".",
      { w: [[rn(ys[1] - ys[0]), "Det er endringa. Vekstfaktoren er forholdet mellom to verdiar."]], steg: [n(ys[1]) + " : " + n(ys[0]) + " = " + n(g), sv(ty(g))] }); }
  const ys = [1, 2, 3, 4].map(x => rn(a * Math.pow(g, x))), tab = tbl(["x", "1", "2", "3", "4"], [["y"].concat(ys.map(n))]);
  return mk("Tabellen viser ein eksponentiell funksjon " + V("f") + "(" + X + ") = " + V("a") + " · " + sup(V("b"), X) + ". Finn startverdien " + V("a") + " = " + V("f") + "(0).", tab, n(a), num(a), ty(a),
    "Vekstfaktoren er " + n(ys[1]) + " : " + n(ys[0]) + " = " + n(g) + ". Gå eitt steg tilbake: " + n(ys[0]) + " : " + n(g) + " = " + n(a) + ".",
    { w: [[rn(ys[0] - (ys[1] - ys[0])), "Gå tilbake med vekstfaktoren (del), ikkje med differansen."]], steg: ["b = " + n(ys[1]) + " : " + n(ys[0]) + " = " + n(g), "a = " + n(ys[0]) + " : " + n(g) + " = " + n(a), sv(ty(a))] });
});
const MODELLAR = [["Lineær", ["Ein taxi tek ein fast startpris og ein fast pris per kilometer.", "Eit basseng blir fylt med like mange liter kvart minutt.", "Ein sparegris får like mange kroner kvar veke.", "Eit stearinlys blir like mange millimeter kortare kvar time."]],
  ["Eksponentiell", ["Talet på bakteriar blir dobla kvar time.", "Ein bil tapar 15 % av verdien sin kvart år.", "Pengar på ein konto får 4 % rente per år, og renta blir ståande.", "Talet på følgjarar aukar med 10 % kvar veke."]],
  ["Andregradsfunksjon", ["Høgda til ein ball som blir kasta rett opp, målt over tid.", "Arealet av eit kvadrat som funksjon av sidelengda.", "Overflata til ein kube som funksjon av sidelengda.", "Arealet av ein sirkel som funksjon av radien."]],
  ["Omvendt proporsjonal", ["Tida det tek å måle eit hus som funksjon av kor mange som målar, når alle arbeider like fort.", "Kor stor bit kvar får når ei kake blir delt likt på fleire personar.", "Tida ein tur på 10 km tek, som funksjon av farten.", "Kor mange dagar eit matlager varer, som funksjon av talet på personar."]]];
S("funk.modellval", "v7", "Velje modell", 2, false, () => {
  const i = R(0, 3), sit = pick(MODELLAR[i][1]), ch = choice(MODELLAR.map(m => m[0]), i);
  return mk("Kva slags funksjon passar best som modell?", sit, ch.a, ch.c, ch.ty, ["Same tillegg for kvart steg gir ein lineær modell.", "Same faktor for kvart steg gir ein eksponentiell modell.", "Storleiken er eit kvadrat (eller ein bane som går opp og ned), så modellen er ein andregradsfunksjon.", "Produktet av dei to storleikane er konstant, så dei er omvendt proporsjonale."][i]);
});
S("funk.modellgyldig", "v7", "Når gjeld ein modell?", 2, false, () => {
  const C = pick([["Snødjupna", "cm", "snøen er borte", "timar", "d"], ["Vatnet i ein tank", "liter", "tanken er tom", "minutt", "V"], ["Batterinivået i ein mobil", "%", "batteriet er tomt", "timar", "B"]]);
  let r, T, D0; if (C[1] === "%") { r = pick([2, 4, 5, 10, 20, 25]); T = 100 / r; D0 = 100; } else { r = R(2, 15); T = R(3, 40); D0 = r * T; }
  return mk(C[0] + " etter " + V("t") + " " + C[3] + " er gitt ved " + V(C[4]) + "(" + V("t") + ") = " + D0 + " − " + r + V("t") + " (" + C[1] + "). Etter kor mange " + C[3] + " sluttar modellen å gjelde fordi " + C[2] + "?", "", T + " " + C[3], num(T), String(T),
    "Modellen gjeld så lenge verdien ikkje er negativ. 0 = " + D0 + " − " + r + "t gir t = " + T + ".", { w: [[D0, "Det er startverdien. Finn t når verdien er 0."]], steg: ["0 = " + D0 + " − " + r + "t", r + "t = " + D0, "t = " + T, sv(String(T))] });
});

/* ---------------------------------------------------------------- v8 Programmering */
S("prog.feil", "v8", "Finn feilen i programmet", 2, false, () => {
  if (tilf() < 0.5) { const nn = R(5, 80), s = nn * (nn - 1) / 2;
    return mk("Programmet skal rekne ut 1 + 2 + … + " + nn + ", men skriv ut eit anna tal. Kva skriv programmet faktisk ut?", "", String(s), num(s), String(s), "range(1, " + nn + ") stoppar før " + nn + ", så programmet summerer berre til " + (nn - 1) + ".",
      { code: "s = 0\nfor i in range(1, " + nn + "):\n    s = s + i\nprint(s)", w: [[nn * (nn + 1) / 2, "Det er summen programmet skulle rekne ut. range stoppar før " + nn + "."]], steg: ["range(1, " + nn + ") gir 1, 2, …, " + (nn - 1), "s = " + (nn - 1) + " · " + nn + " / 2 = " + s, sv(String(s))] }); }
  const k = R(4, 7), d = []; for (let i = 0; i < k; i++) d.push(R(1, 30)); const sum = d.reduce((a, b) => a + b, 0), q = Math.floor(sum / k);
  return mk("Programmet skal finne gjennomsnittet av tala, men bruker heiltalsdeling (//). Kva skriv programmet ut?", "", String(q), num(q), String(q), "Summen er " + sum + ". " + sum + " // " + k + " gir heiltalsdelen av " + n(rn(sum / k)) + ", altså " + q + ".",
    { code: "tal = [" + d.join(", ") + "]\nprint(sum(tal) // len(tal))", w: sum % k ? [[r2(sum / k), "// gir berre heiltalsdelen av svaret."]] : [], steg: ["sum = " + sum, sum + " // " + k + " = " + q, sv(String(q))] });
});
S("prog.simuler", "v8", "Følgje verdiar gjennom ei løkke", 2, false, () => {
  const x0 = R(1, 9), m = pick([2, 3]), c = nz(-5, 9), k = R(2, 5); let x = x0; const l = [x0]; for (let i = 0; i < k; i++) { x = x * m + c; l.push(x); }
  return mk("Kva skriv programmet ut?", "", n(x), num(x), String(x), "x får verdiane " + l.map(n).join(" → ") + ".",
    { code: "x = " + x0 + "\nfor i in range(" + k + "):\n    x = x * " + m + (c < 0 ? " - " + (-c) : " + " + c) + "\nprint(x)", w: [[x0 * Math.pow(m, k) + c, "Leddet " + n(c) + " blir lagt til i kvar runde, ikkje berre éin gong."]], steg: l.map(v => "x = " + v).concat([sv(String(x))]) });
});
S("prog.algoritme", "v8", "Algoritmar: største felles faktor", 3, false, () => {
  let g, p, q; do { g = R(2, 15); p = R(2, 20); q = R(2, 20); } while (gcd(p, q) !== 1 || p === q);
  const A = g * p, B = g * q, t = tilf() < 0.6; let a = A, b = B, c = 0; const l = []; while (b !== 0) { const r = a % b; a = b; b = r; c++; l.push("(" + a + ", " + b + ")"); }
  const svar = t ? a : c;
  return mk("Kva skriv programmet ut?", "", String(svar), num(svar), String(svar), "(a, b) blir " + l.join(" → ") + ". " + (t ? "Når b er 0, er a den største felles faktoren: " + a + "." : "Løkka går " + c + " gonger."),
    { code: "a = " + A + "\nb = " + B + "\nn = 0\nwhile b != 0:\n    a, b = b, a % b\n    n = n + 1\nprint(" + (t ? "a" : "n") + ")", steg: l.map(x => "(a, b) = " + x).concat([sv(String(svar))]) });
});
S("prog.vekst", "v8", "Vekst i ei løkke", 2, false, () => {
  const B = 100 * R(10, 200), p = R(2, 10), k = R(2, 8); let b = B; const l = []; for (let i = 0; i < k; i++) { b = b + Math.floor(b * p / 100); l.push(b); }
  return mk("Kva skriv programmet ut? (// er heiltalsdeling.)", "", String(b), num(b), String(b), "b aukar med " + p + " % (avrunda ned) i kvar av dei " + k + " rundane: " + l.join(" → ") + ".",
    { code: "b = " + B + "\nfor aar in range(" + k + "):\n    b = b + b * " + p + " // 100\nprint(b)", w: [[B + k * Math.floor(B * p / 100), "Auken blir rekna av den nye verdien i kvar runde."]], steg: l.map(v => "b = " + v).concat([sv(String(b))]) });
});
S("prog.rekkje", "v8", "While-løkke med vilkår", 2, false, () => {
  const N = R(10, 300); let s = 0, c = 0; while (s <= N) { c++; s += c; } const t = tilf() < 0.5, svar = t ? c : s;
  return mk("Kva skriv programmet ut?", "", String(svar), num(svar), String(svar), "Løkka legg til 1, 2, 3, … til summen er større enn " + N + ". Det skjer når n = " + c + " og s = " + s + ".",
    { code: "s = 0\nn = 0\nwhile s <= " + N + ":\n    n = n + 1\n    s = s + n\nprint(" + (t ? "n" : "s") + ")", steg: ["s blir 1, 3, 6, …", "Første s > " + N + ": s = " + s + " når n = " + c, sv(String(svar))] });
});
S("prog.nestla", "v8", "Løkker inni løkker", 3, false, () => {
  const a = R(2, 12), b = R(2, 12), op = pick(["<", "!=", "=="]); let c = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) if (op === "<" ? i < j : op === "!=" ? i !== j : i === j) c++;
  return mk("Kva skriv programmet ut?", "", String(c), num(c), String(c), "Indre løkke køyrer " + b + " gonger for kvar av dei " + a + " verdiane av i. Programmet tel parane der i " + op + " j: " + c + ".",
    { code: "c = 0\nfor i in range(" + a + "):\n    for j in range(" + b + "):\n        if i " + op + " j:\n            c = c + 1\nprint(c)", w: [[a * b, "Det er talet på alle par. Berre para der vilkåret er sant, blir telde."]], steg: ["Alle par: " + a + " · " + b + " = " + a * b, "Par der i " + op + " j: " + c, sv(String(c))] });
});

/* ---------------------------------------------------------------- Andre kapittel */
S("alg.arealpoly", "h5", "Areal som polynom", 2, false, () => {
  const a = R(1, 15), minus = tilf() < 0.35, b = R(1, minus ? 9 : 15), L = pick(["x", "a", "t"]), Lv = V(L), bb = minus ? -b : b;
  const k1 = a + bb, k0 = a * bb, f = tyPoly([[1, L + "²"], [k1, L], [k0, ""]]);
  let body = '<rect x="30" y="20" width="150" height="100" fill="var(--pril)" stroke="var(--pri)" stroke-width="2"/><rect x="180" y="20" width="80" height="100" fill="var(--accl)" stroke="var(--acc)" stroke-width="2"/>';
  if (!minus) body += '<rect x="30" y="120" width="150" height="50" fill="var(--accl)" stroke="var(--acc)" stroke-width="2"/><rect x="180" y="120" width="80" height="50" fill="var(--warnl)" stroke="var(--warn)" stroke-width="2"/>' + tx(274, 150, String(b), { anchor: "start" });
  body += tx(105, 14, L) + tx(220, 14, String(a)) + tx(22, 75, L, { anchor: "end" });
  const fig = minus ? "" : svg(300, 180, body, "Rektangel med sidene " + L + " + " + a + " og " + L + " + " + b + ", delt i fire mindre rektangel");
  return mk("Eit rektangel har sidene (" + Lv + " + " + a + ") og (" + Lv + (minus ? " − " : " + ") + b + "). Skriv eit uttrykk for arealet utan parentesar.", "", poly([[1, sq(Lv)], [k1, Lv], [k0, ""]]),
    { t: "expr", v: tyPoly([[1, L + "^2"], [k1, L], [k0, ""]]), noParen: true, vars: L }, f, "Gong kvart ledd i den første parentesen med kvart ledd i den andre.",
    { fig: fig || undefined, steg: ["(" + L + " + " + a + ")(" + L + (minus ? " − " : " + ") + b + ")", L + "² " + (minus ? "− " + b : "+ " + b) + L + " + " + a + L + (minus ? " − " : " + ") + a * b, sv(f)] });
});
S("alg.polyfeil", "h5", "Finn feilen i kvadratsetningane", 2, false, () => {
  const L = pick(["x", "a", "t", "y", "n"]), a = R(2, 15), minus = tilf() < 0.5, Lv = V(L), k1 = minus ? -2 * a : 2 * a, f = tyPoly([[1, L + "²"], [k1, L], [a * a, ""]]);
  return mk("Nokon har rekna slik. Skriv rett svar.", sq("(" + Lv + (minus ? " − " : " + ") + a + ")") + " ≠ " + sq(Lv) + (minus ? " − " : " + ") + a * a, poly([[1, sq(Lv)], [k1, Lv], [a * a, ""]]),
    { t: "expr", v: tyPoly([[1, L + "^2"], [k1, L], [a * a, ""]]), noParen: true, vars: L }, f, "Midtleddet manglar: 2 · " + L + " · " + a + " = " + 2 * a + L + ". " + (minus ? "Det siste leddet er +" + a * a + "." : ""),
    { steg: ["(" + L + (minus ? " − " : " + ") + a + ")² = " + L + "² " + (minus ? "−" : "+") + " 2 · " + a + " · " + L + " + " + a + "²", sv(f)] });
});
S("alg.kvadtal", "h5", "Hovudrekning med kvadratsetningar", 2, false, () => {
  const base = 10 * R(2, 20), k = R(1, 9), t = R(1, 3);
  if (t <= 2) { const s = t === 1 ? 1 : -1, x = base + s * k, v = x * x;
    return mk("Rekn ut i hovudet ved hjelp av ei kvadratsetning.", sq(String(x)), nk(v), num(v), String(v), "(" + base + (s > 0 ? " + " : " − ") + k + ")² = " + base * base + (s > 0 ? " + " : " − ") + 2 * base * k + " + " + k * k + " = " + nk(v) + ".",
      { w: [[base * base + k * k, "Hugs midtleddet 2 · " + base + " · " + k + "."]], steg: ["(" + base + (s > 0 ? " + " : " − ") + k + ")²", base * base + (s > 0 ? " + " : " − ") + 2 * base * k + " + " + k * k, sv(String(v))] }); }
  const v = base * base - k * k;
  return mk("Rekn ut i hovudet ved hjelp av konjugatsetninga.", (base + k) + " · " + (base - k), nk(v), num(v), String(v), "(" + base + " + " + k + ")(" + base + " − " + k + ") = " + base * base + " − " + k * k + " = " + nk(v) + ".",
    { w: [[base * base + k * k, "Konjugatsetninga gir minus mellom kvadrata."]], steg: [base + "² − " + k + "²", base * base + " − " + k * k, sv(String(v))] });
});
S("likn.settlag", "h6", "Lage og løyse likningssett", 3, false, () => {
  if (tilf() < 0.5) { const x = R(5, 99), y = R(1, x - 1), Ss = x + y, Dd = x - y;
    return mk("Summen av to tal er " + Ss + ", og differansen mellom dei er " + Dd + ". Finn tala. Kall det største talet x og det minste y.", X + " + " + V("y") + " = " + Ss + ",   " + X + " − " + V("y") + " = " + Dd, X + " = " + x + ",  " + V("y") + " = " + y,
      { t: "assign", v: { x: String(x), y: String(y) } }, "x=" + x + ", y=" + y, "Legg saman likningane: 2x = " + (Ss + Dd) + ", x = " + x + ". Då er y = " + y + ".",
      { w: [], steg: ["x + y = " + Ss, "x − y = " + Dd, "2x = " + (Ss + Dd), "x = " + x + ", y = " + y, sv("x=" + x + ", y=" + y)] }); }
  const y = R(2, 30), k = R(2, 6), x = k * y, Ss = x + y;
  return mk("Talet x er " + k + " gonger så stort som talet y. Summen av tala er " + Ss + ". Finn x og y.", X + " = " + k + V("y") + ",   " + X + " + " + V("y") + " = " + Ss, X + " = " + x + ",  " + V("y") + " = " + y,
    { t: "assign", v: { x: String(x), y: String(y) } }, "x=" + x + ", y=" + y, "Set x = " + k + "y inn: " + (k + 1) + "y = " + Ss + ", y = " + y + ", x = " + x + ".",
    { steg: ["x = " + k + "y", k + "y + y = " + Ss, (k + 1) + "y = " + Ss, "y = " + y + ", x = " + x, sv("x=" + x + ", y=" + y)] });
});
S("funk.endringtabell", "h7", "Gjennomsnittsfart frå tabell", 2, false, () => {
  const inc = [0, 1, 2, 3].map(() => R(20, 90)), s = [0]; inc.forEach(d => s.push(s[s.length - 1] + d));
  const i = R(0, 3), j = R(i + 1, 4), v = (s[j] - s[i]) / (j - i), heil = Number.isInteger(v);
  const tab = tbl(["Tid (h)", "0", "1", "2", "3", "4"], [["Strekning (km)"].concat(s.map(String))]);
  return mk("Tabellen viser kor langt ein bil har køyrt. Finn gjennomsnittsfarten mellom " + i + " h og " + j + " h." + (heil ? "" : " Rund av til éin desimal."), tab, (heil ? n(v) : nr(v, 1)) + " km/t", heil ? num(v) : approx(v, 1), heil ? String(v) : ty(r1(v)),
    "Endring i strekning delt på endring i tid: (" + s[j] + " − " + s[i] + ") : (" + j + " − " + i + ") = " + (heil ? n(v) : nr(v, 1)) + " km/t.",
    { w: i > 0 ? [[rn(s[j] / j), "Du har brukt strekninga frå start. Bruk berre endringa mellom dei to tidspunkta."]] : [], steg: ["Δs = " + s[j] + " − " + s[i] + " = " + (s[j] - s[i]), "Δt = " + (j - i), "v = " + (heil ? n(v) : nr(v, 1)), sv(heil ? String(v) : ty(r1(v)))] });
});
S("oko.annuitet", "v6", "Annuitetslån: renter og samla kostnad", 3, true, () => {
  const L = 10000 * R(5, 300), p = pick([3, 4, 5, 6, 7]), nn = R(5, 30), r = p / 100, T = Math.round(L * r / (1 - Math.pow(1 + r, -nn))), tot = T * nn, t = tilf() < 0.6, svar = t ? tot - L : tot;
  return mk("Eit annuitetslån på " + nk(L) + " kr skal betalast tilbake med " + nn + " like store årlege terminbeløp på " + nk(T) + " kr. " + (t ? "Kor mykje betaler du i renter til saman?" : "Kor mykje betaler du til saman?"), "", nk(svar) + " kr", num(svar), String(svar),
    "Til saman: " + nn + " · " + nk(T) + " = " + nk(tot) + " kr." + (t ? " Rentene er det du betaler utover lånet: " + nk(tot) + " − " + nk(L) + " = " + nk(tot - L) + " kr." : ""),
    { w: t ? [[tot, "Det er alt du betaler. Rentene er det du betaler utover lånebeløpet."]] : [[tot - L, "Det er berre rentene. Spørsmålet gjeld alt du betaler."]], steg: [nn + " · " + T + " = " + tot].concat(t ? [tot + " − " + L + " = " + (tot - L)] : []).concat([sv(String(svar))]) });
});
S("stat.trend", "v4", "Framskrive ein jamn trend", 2, false, () => {
  const C = pick([["Talet på elevar på ein skule", 300, 800, [-15, 25]], ["Folketalet i ei bygd", 800, 5000, [-40, 60]], ["Talet på elbilar i ein kommune", 100, 2000, [20, 150]], ["Talet på medlemer i eit idrettslag", 120, 900, [-10, 30]]]);
  const a = R(C[1], C[2]); let d; do { d = R(C[3][0], C[3][1]); } while (!d); const y0 = R(2016, 2020), ar = R(y0 + 6, y0 + 10), v = a + d * (ar - y0);
  const tab = tbl(["År"].concat([0, 1, 2, 3, 4].map(i => String(y0 + i))), [["Tal"].concat([0, 1, 2, 3, 4].map(i => String(a + d * i)))]);
  return mk(C[0] + " har endra seg like mykje kvart år. Om utviklinga held fram på same måte, kva blir talet i " + ar + "?", tab, String(v), num(v), String(v),
    "Endringa er " + n(d) + " per år. Frå " + y0 + " til " + ar + " er det " + (ar - y0) + " år: " + a + sg(d * (ar - y0)) + " = " + v + ".", { steg: ["Endring per år: " + n(d), a + " + " + (ar - y0) + " · " + par0(d) + " = " + v, sv(String(v))] });
});
function par0(x) { return x < 0 ? "(" + n(x) + ")" : n(x); }
S("stat.modelldata", "v4", "Gjennomsnittleg endring i eit datasett", 2, false, () => {
  const a = R(50, 400), d = R(-20, 40), y0 = R(2015, 2020), ys = [0, 1, 2, 3, 4].map(i => a + d * i + (i === 0 || i === 4 ? 0 : R(-6, 6)));
  const v = (ys[4] - ys[0]) / 4, heil = Number.isInteger(v), tab = tbl(["År"].concat([0, 1, 2, 3, 4].map(i => String(y0 + i))), [["Verdi"].concat(ys.map(String))]);
  return mk("Tabellen viser eit tenkt datasett. Finn den gjennomsnittlege endringa per år frå " + y0 + " til " + (y0 + 4) + "." + (heil ? "" : " Rund av til éin desimal."), tab, heil ? n(v) : nr(v, 1), heil ? num(v) : approx(v, 1), heil ? String(v) : ty(r1(v)),
    "(" + ys[4] + " − " + ys[0] + ") : 4 = " + (heil ? n(v) : nr(v, 1)) + ".", { w: [[rn((ys[4] - ys[0]) / 5), "Det er fire år mellom første og siste måling, ikkje fem."]], steg: ["Endring: " + ys[4] + " − " + ys[0] + " = " + (ys[4] - ys[0]), "Del på 4 år", sv(heil ? String(v) : ty(r1(v)))] });
});

/* ---------------------------------------------------------------- Samansette oppgåver (n.s.*) */
S("s.polyareal", "h5", "Samansett: areal og polynom", 3, false, () => {
  const a = R(1, 9), b = R(1, 9), c = R(2, 12), A = (c + a) * (c + b), ink = 2 * c + 1 + a + b, f = tyPoly([[1, "x²"], [a + b, "x"], [a * b, ""]]);
  return samansett("Eit rektangel har sidene (" + X + " + " + a + ") cm og (" + X + " + " + b + ") cm.", [
    D("Skriv eit uttrykk for arealet utan parentesar.", poly([[1, sq(X)], [a + b, X], [a * b, ""]]), { t: "expr", v: tyPoly([[1, "x^2"], [a + b, "x"], [a * b, ""]]), noParen: true }, f, "(x + " + a + ")(x + " + b + ") = " + f + "."),
    D("Finn arealet når " + X + " = " + c + ".", A + " cm²", num(A), String(A), "(" + c + " + " + a + ") · (" + c + " + " + b + ") = " + A + " cm²."),
    D("Kor mykje aukar arealet når " + X + " aukar frå " + c + " til " + (c + 1) + "?", ink + " cm²", num(ink), String(ink), "Arealet blir " + (c + 1 + a) * (c + 1 + b) + " cm². Auken er " + ink + " cm².")]);
});
S("s.funksamanlikn", "v7", "Samansett: to tilbod som funksjonar", 3, false, () => {
  let a, c, b, d, x0; do { x0 = R(3, 20); a = R(5, 25); c = R(1, a - 1); b = 10 * R(0, 10); d = b + (a - c) * x0; } while (d > 600);
  const k = R(1, x0 - 1);
  return samansett("Utleigar A tek " + b + " kr i fast pris og " + a + " kr per time. Utleigar B tek " + d + " kr i fast pris og " + c + " kr per time.", [
    D("Kva kostar " + k + " timar hos A?", (b + a * k) + " kr", num(b + a * k), String(b + a * k), b + " + " + a + " · " + k + " = " + (b + a * k) + " kr."),
    D("Kva kostar " + k + " timar hos B?", (d + c * k) + " kr", num(d + c * k), String(d + c * k), d + " + " + c + " · " + k + " = " + (d + c * k) + " kr."),
    D("Kor mange timar må du leige for at prisen skal bli den same hos begge?", x0 + " timar", num(x0), String(x0), b + " + " + a + "x = " + d + " + " + c + "x gir " + (a - c) + "x = " + (d - b) + ", x = " + x0 + ".")]);
});
S("s.likningssett", "h6", "Samansett: likningssett i praksis", 3, false, () => {
  let k, te, a, b, c, dd; do { k = R(15, 45); te = R(10, 40); a = R(1, 5); b = R(1, 5); c = R(1, 5); dd = R(1, 5); } while (a * dd - b * c === 0 || k === te);
  const S1 = a * k + b * te, S2 = c * k + dd * te; let m, nn; do { m = R(1, 6); nn = R(1, 6); } while (m === a && nn === b || m === c && nn === dd); // kontaktark: ny kombinasjon, ikkje ein som står i teksten
  return samansett("På ein kafé kostar " + a + " kaffi og " + b + " te til saman " + S1 + " kr, medan " + c + " kaffi og " + dd + " te kostar " + S2 + " kr. La " + V("k") + " vere prisen for éin kaffi og " + V("t") + " prisen for éin te.", [
    D("Finn " + V("k") + " og " + V("t") + ".", V("k") + " = " + k + ",  " + V("t") + " = " + te, { t: "assign", v: { k: String(k), t: String(te) } }, "k=" + k + ", t=" + te, "Løys " + a + "k + " + b + "t = " + S1 + " og " + c + "k + " + dd + "t = " + S2 + ". Det gir k = " + k + " og t = " + te + "."),
    D("Kva kostar " + m + " kaffi og " + nn + " te?", (m * k + nn * te) + " kr", num(m * k + nn * te), String(m * k + nn * te), m + " · " + k + " + " + nn + " · " + te + " = " + (m * k + nn * te) + " kr.")]);
});
S("s.gjfart", "h7", "Samansett: gjennomsnittsfart", 3, false, () => {
  const inc = [0, 1, 2].map(() => R(30, 90)), s = [0]; inc.forEach(x => s.push(s[s.length - 1] + x));
  const tab = tbl(["Tid (h)", "0", "1", "2", "3"], [["Strekning (km)"].concat(s.map(String))]), v1 = rn((s[3] - s[1]) / 2), v2 = s[3] / 3;
  return samansett("Tabellen viser kor langt ein buss har køyrt.", [
    D("Finn gjennomsnittsfarten mellom 1 h og 3 h.", n(v1) + " km/t", num(v1), ty(v1), "(" + s[3] + " − " + s[1] + ") : 2 = " + n(v1) + " km/t."),
    D("Finn gjennomsnittsfarten for heile turen. Rund av til éin desimal.", nr(v2, 1) + " km/t", approx(v2, 1), ty(r1(v2)), s[3] + " : 3 ≈ " + nr(v2, 1) + " km/t.")], { tabell: tab });
});
S("s.vekst", "h3", "Samansett: prisvekst over fleire år", 3, true, () => {
  const P = 100 * R(5, 200), p = pick([2, 3, 4, 5, 6, 8, 10, 12, 15]), yrs = R(3, 8), g = rn(1 + p / 100), v1 = P * (100 + p) / 100, vn = P * Math.pow(g, yrs);
  return samansett("Ei vare kostar " + nk(P) + " kr. Prisen aukar med " + p + " % kvart år.", [
    D("Kva er vekstfaktoren?", n(g), num(g, { nopct: true }), ty(g), "1 + " + n(p / 100) + " = " + n(g) + "."),
    D("Kva kostar vara etter eitt år?", nk(v1) + " kr", num(v1), String(v1), nk(P) + " · " + n(g) + " = " + nk(v1) + " kr."),
    D("Kva kostar vara etter " + yrs + " år? Rund av til heile kroner.", nk(Math.round(vn)) + " kr", num(vn, { tol: 0.6 / vn }), String(Math.round(vn)), nk(P) + " · " + n(g) + "^" + yrs + " ≈ " + nk(Math.round(vn)) + " kr.")]);
});
S("s.laan", "v6", "Samansett: serielån", 3, true, () => {
  const yrs = pick([5, 10, 20, 25]), L = yrs * 1000 * R(2, 40), p = pick([3, 4, 5, 6]), avd = L / yrs, r1v = L * p / 100, t2 = avd + (L - avd) * p / 100;
  return samansett("Du tek opp eit serielån på " + nk(L) + " kr som skal betalast ned med like store årlege avdrag over " + yrs + " år. Renta er " + p + " % per år.", [
    D("Kor stort er kvart avdrag?", nk(avd) + " kr", num(avd), String(avd), nk(L) + " : " + yrs + " = " + nk(avd) + " kr."),
    D("Kor mykje betaler du i renter det første året?", nk(r1v) + " kr", num(r1v), String(r1v), p + " % av " + nk(L) + " = " + nk(r1v) + " kr."),
    D("Kor stort blir terminbeløpet (avdrag og rente) det andre året?", nk(t2) + " kr", num(t2), String(t2), "Restgjelda er " + nk(L - avd) + " kr. Rente: " + nk((L - avd) * p / 100) + " kr. Til saman " + nk(t2) + " kr.")]);
});
S("s.handel", "v6", "Samansett: mva og rabatt", 3, true, () => {
  const u = 8 * R(5, 200), P = u * 1.25, q = pick([10, 20, 25, 30, 40, 50]), ny = rn(P * (100 - q) / 100), spart = rn(P - ny);
  return samansett("Ei vare kostar " + nk(P) + " kr medrekna 25 % meirverdiavgift.", [
    D("Kva kostar vara utan mva?", nk(u) + " kr", num(u), String(u), nk(P) + " : 1,25 = " + nk(u) + " kr."),
    D("Vara blir sett ned med " + q + " %. Kva kostar ho då?", n(ny) + " kr", num(ny), ty(ny), nk(P) + " · " + n(1 - q / 100) + " = " + n(ny) + " kr."),
    D("Kor mange kroner sparer du på rabatten?", n(spart) + " kr", num(spart), ty(spart), nk(P) + " − " + n(ny) + " = " + n(spart) + " kr.")]);
});
S("s.modell", "v7", "Samansett: lineær modell", 3, false, () => {
  let T0, r, h, m, target; do { T0 = R(-12, 5); r = R(1, 4); h = R(2, 8); m = R(h + 1, 14); target = T0 + r * m; } while (target > 25 || T0 + r * h > 25); // kontaktark: realistiske temperaturar
  return samansett("Temperaturen " + V("T") + " (°C) " + V("t") + " timar etter klokka 06 er gitt ved " + V("T") + "(" + V("t") + ") = " + lin(r, T0, V("t")) + ".", [
    D("Kva er temperaturen " + h + " timar etter klokka 06?", n(T0 + r * h) + " °C", num(T0 + r * h), String(T0 + r * h), n(T0) + " + " + r + " · " + h + " = " + n(T0 + r * h) + " °C."),
    D("Etter kor mange timar er temperaturen " + n(target) + " °C?", m + " timar", num(m), String(m), r + "t = " + n(target) + " − " + par0(T0) + " = " + (target - T0) + ", t = " + m + "."),
    D("Kor mykje endrar temperaturen seg på 30 minutt?", n(r / 2) + " °C", num(r / 2), ty(r / 2), "Stigingstalet er " + r + " °C per time, så på ein halv time blir det " + n(r / 2) + " °C.")]);
});
S("s.datasett", "v4", "Samansett: sentralmål", 2, false, () => {
  const k = pick([5, 7, 9]), d = []; for (let i = 0; i < k; i++) d.push(R(1, 40)); let s = d.reduce((a, b) => a + b, 0); d[k - 1] += (k - s % k) % k; s = d.reduce((a, b) => a + b, 0);
  const so = d.slice().sort((a, b) => a - b), med = so[(k - 1) / 2], vb = so[k - 1] - so[0];
  return samansett("Ei gruppe registrerte kor mange minutt dei las kvar dag: " + d.join(", ") + ".", [
    D("Finn gjennomsnittet.", String(s / k), num(s / k), String(s / k), "Summen er " + s + ". " + s + " : " + k + " = " + s / k + "."),
    D("Finn medianen.", String(med), num(med), String(med), "Sortert: " + so.join(", ") + ". Midtarste tal: " + med + "."),
    D("Finn variasjonsbreidda.", String(vb), num(vb), String(vb), so[k - 1] + " − " + so[0] + " = " + vb + ".")]);
});
S("s.program", "v8", "Samansett: les og endre eit program", 3, false, () => {
  const nn = R(3, 12), s1 = nn * (nn + 1) * (2 * nn + 1) / 6, m2 = 2 * nn, s2 = m2 * (m2 + 1) * (2 * m2 + 1) / 6;
  return samansett("Sjå på programmet.", [
    D("Kva skriv programmet ut?", String(s1), num(s1), String(s1), "Summen av kvadrata frå 1 til " + nn + " er " + s1 + "."),
    D("Kor mange gonger blir linja s = s + i * i køyrd?", String(nn), num(nn), String(nn), "i går frå 1 til " + nn + ": " + nn + " gonger."),
    D("Kva skriv programmet ut om " + (nn + 1) + " blir endra til " + (m2 + 1) + "?", String(s2), num(s2), String(s2), "Summen av kvadrata frå 1 til " + m2 + " er " + s2 + ".")],
    { code: "s = 0\nfor i in range(1, " + (nn + 1) + "):\n    s = s + i * i\nprint(s)" });
});
S("s.prosent", "h3", "Samansett: prosent i ein klasse", 2, false, () => {
  let N, p, q, A; do { N = pick([20, 25, 40, 50, 80, 100, 120, 200, 250, 400]); p = pick([10, 20, 25, 30, 40, 50, 60, 75]); q = pick([20, 25, 50, 75]); A = N * p / 100; } while (!Number.isInteger(A) || !Number.isInteger(A * q / 100));
  const tot = rn(p * q / 100);
  return samansett("På ein skule med " + N + " elevar går " + p + " % til skulen. Av dei som går, har " + q + " % sekk med refleks.", [
    D("Kor mange elevar går til skulen?", String(A), num(A), String(A), p + " % av " + N + " = " + A + "."),
    D("Kor mange elevar går ikkje til skulen?", String(N - A), num(N - A), String(N - A), N + " − " + A + " = " + (N - A) + "."),
    D("Kor mange prosent av alle elevane går til skulen med refleks på sekken?", n(tot) + " %", num(tot), ty(tot), A * q / 100 + " av " + N + " elevar er " + n(tot) + " %. Eller: " + n(p / 100) + " · " + n(q / 100) + " = " + n(tot / 100) + ".")]);
});
S("s.geometri", "v1", "Samansett: hage med diagonal", 2, false, () => {
  const tr = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25]]), f = R(1, 4), l = tr[1] * f, b = tr[0] * f, dg = tr[2] * f;
  return samansett("Ein rektangulær hage er " + l + " m lang og " + b + " m brei.", [
    D("Finn arealet av hagen.", l * b + " m²", num(l * b), String(l * b), l + " · " + b + " = " + l * b + " m²."),
    D("Finn omkrinsen av hagen.", 2 * (l + b) + " m", num(2 * (l + b)), String(2 * (l + b)), "2 · (" + l + " + " + b + ") = " + 2 * (l + b) + " m."),
    D("Kor lang er diagonalen?", dg + " m", num(dg), String(dg), "√(" + l + "² + " + b + "²) = √" + (l * l + b * b) + " = " + dg + " m.")]);
});
S("s.sannsyn", "v5", "Samansett: trekk frå ein pose", 2, false, () => {
  const r = R(2, 9), bl = R(2, 9), T = r + bl;
  return samansett("Ein pose har " + r + " raude og " + bl + " blå kuler.", [
    D("Kva er sannsynet for å trekkje ei raud kule?", frv(r, T), frac(r, T), fty(r, T), r + " av " + T + "."),
    D("Du trekkjer to kuler og legg den første tilbake. Kva er sannsynet for to raude?", frv(r * r, T * T), frac(r * r, T * T), fty(r * r, T * T), fr(r, T) + " · " + fr(r, T) + " = " + fty(r * r, T * T) + "."),
    D("Du trekkjer to kuler utan å leggje tilbake. Kva er sannsynet for to raude?", frv(r * (r - 1), T * (T - 1)), frac(r * (r - 1), T * (T - 1)), fty(r * (r - 1), T * (T - 1)), r + "/" + T + " · " + (r - 1) + "/" + (T - 1) + " = " + fty(r * (r - 1), T * (T - 1)) + ".")]);
});
S("s.statistikk", "v4", "Samansett: frekvenstabell", 3, false, () => {
  const vals = [0, 1, 2, 3, 4], fq = vals.map(() => R(1, 9)), N = fq.reduce((a, b) => a + b, 0), s = vals.reduce((a, v, i) => a + v * fq[i], 0), m = s / N, j = R(0, 4), rf = fq[j] / N * 100;
  const tab = tbl(["Tal på bøker lesne", "Frekvens"], vals.map((v, i) => [v, fq[i]]));
  return samansett("Tabellen viser kor mange bøker elevane i ein klasse las i sommarferien.", [
    D("Kor mange elevar er det i klassen?", String(N), num(N), String(N), fq.join(" + ") + " = " + N + "."),
    D("Finn gjennomsnittet. Rund av til to desimalar.", nr(m, 2), approx(m, 2), ty(r2(m)), s + " : " + N + " ≈ " + nr(m, 2) + "."),
    D("Kor mange prosent av elevane las " + vals[j] + " bøker? Rund av til éin desimal.", nr(rf, 1) + " %", approx(rf, 1), ty(r1(rf)), fq[j] + " : " + N + " · 100 % ≈ " + nr(rf, 1) + " %.")], { tabell: tab });
});
S("s.volum", "v3", "Samansett: fylle eit akvarium", 2, true, () => {
  const l = R(5, 20), b = R(3, 12), h = R(3, 10), Vv = l * b * h, rate = pick([4, 5, 6, 8, 10, 12, 15]), tid = Vv / rate;
  return samansett("Eit akvarium er " + l + " dm langt, " + b + " dm breitt og " + h + " dm høgt.", [
    D("Finn volumet i dm³.", Vv + " dm³", num(Vv), String(Vv), l + " · " + b + " · " + h + " = " + Vv + " dm³."),
    D("Kor mange liter rommar akvariet?", Vv + " L", num(Vv), String(Vv), "1 dm³ = 1 L."),
    D("Ei slange gir " + rate + " liter per minutt. Kor mange minutt tek det å fylle akvariet? Rund av til éin desimal.", nr(tid, 1) + " min", approx(tid, 1), ty(r1(tid)), Vv + " : " + rate + " ≈ " + nr(tid, 1) + " min.")]);
});
S("s.brok", "h2", "Samansett: brøk og pizza", 2, false, () => {
  let a, b, c, d; do { b = R(2, 10); d = R(2, 10); a = R(1, b - 1); c = R(1, d - 1); } while (b === d || a / b + c / d >= 1);
  const L = lcm(b, d), p = a * L / b + c * L / d, rest = L - p, n1 = namn(); let n2; do { n2 = namn(); } while (n2 === n1);
  return samansett(n1 + " et " + fr(a, b) + " av ein pizza, og " + n2 + " et " + fr(c, d) + ".", [
    D("Kor stor del av pizzaen har dei ete til saman?", frv(p, L), frac(p, L), fty(p, L), "Felles nemnar " + L + ": " + fr(a * L / b, L) + " + " + fr(c * L / d, L) + " = " + fty(p, L) + "."),
    D("Kor stor del er att?", frv(rest, L), frac(rest, L), fty(rest, L), "1 − " + fty(p, L) + " = " + fty(rest, L) + "."),
    D("Pizzaen var delt i " + L + " like store bitar. Kor mange bitar er att?", String(rest), num(rest), String(rest), fty(rest, L) + " av " + L + " bitar = " + rest + " bitar.")]);
});
S("s.likning", "h6", "Samansett: likning frå ein situasjon", 2, false, () => {
  const x = R(2, 40), a = R(5, 50), b = R(0, 200), c = a * x + b, e = R(2, 20);
  return samansett("Ein klubb sel lodd til " + a + " kr stykket. Dei har fått " + b + " kr i gåver, og til saman har dei no " + c + " kr.", [
    D("Kor mange lodd har klubben selt?", String(x), num(x), String(x), a + "x + " + b + " = " + c + " gir " + a + "x = " + (c - b) + ", x = " + x + "."),
    D("Målet er " + (c + a * e) + " kr. Kor mange lodd til må dei selje?", String(e), num(e), String(e), "Det manglar " + a * e + " kr. " + a * e + " : " + a + " = " + e + ".")]);
});
S("s.pyt", "v1", "Samansett: stige mot ein vegg", 3, true, () => {
  const tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]), a = tr[0], b = tr[1], c = tr[2], dd = R(1, a - 1), ny = Math.sqrt(c * c - (a - dd) * (a - dd));
  return samansett("Ein stige som er " + c + " dm lang, står mot ein vegg. Foten står " + a + " dm frå veggen.", [
    D("Kor høgt opp på veggen når stigen?", b + " dm", num(b), String(b), "√(" + c + "² − " + a + "²) = √" + (c * c - a * a) + " = " + b + " dm."),
    D("Foten blir flytta " + dd + " dm nærare veggen. Kor høgt når stigen no? Rund av til éin desimal.", nr(ny, 1) + " dm", approx(ny, 1), ty(r1(ny)), "√(" + c + "² − " + (a - dd) + "²) = √" + (c * c - (a - dd) * (a - dd)) + " ≈ " + nr(ny, 1) + " dm.")]);
});
S("s.formlik", "v2", "Samansett: kart og tid", 2, true, () => {
  const M = pick([10000, 20000, 25000, 50000]), cm = R(4, 30), km = rn(cm * M / 100000), v = pick([4, 5, 15, 20]), mins = km / v * 60;
  return samansett("På eit kart med målestokk 1 : " + nk(M) + " er ein tursti " + cm + " cm lang.", [
    D("Kor lang er stien i røynda, i km?", n(km) + " km", num(km), ty(km), cm + " · " + nk(M) + " cm = " + n(km) + " km."),
    D("Kor mange minutt tek det å " + (v < 10 ? "gå" : "sykle") + " stien i " + v + " km/t? Rund av til heile minutt.", Math.round(mins) + " min", approx(mins, 0), String(Math.round(mins)), n(km) + " : " + v + " · 60 ≈ " + Math.round(mins) + " min.")]);
});
S("s.potens", "h4", "Samansett: rekning med standardform", 3, false, () => {
  const m = R(11, 99) / 10, e = R(3, 9), v = Math.round(m * Math.pow(10, e)), b = R(2, 4), k = R(2, 6);
  let mm = rn(m * b), ee = e + k; if (mm >= 10) { mm = rn(mm / 10); ee++; }
  return samansett("Talet A er " + nk(v) + ".", [
    D("Skriv A på standardform.", n(m) + " · " + sup(10, e), { t: "std", v }, ty(m) + "·10^" + e, "Flytt kommaet " + e + " plassar: " + n(m) + " · 10^" + e + "."),
    D("Rekn ut A · " + b + " · " + sup(10, k) + ". Svar på standardform.", n(mm) + " · " + sup(10, ee), { t: "std", v: m * b * Math.pow(10, e + k) }, ty(mm) + "·10^" + ee, n(m) + " · " + b + " = " + n(rn(m * b)) + ", eksponent " + e + " + " + k + ". Svar: " + n(mm) + " · 10^" + ee + "."),
    D("Kor mange gonger større er svaret i b) enn A?", nk(b * Math.pow(10, k)), num(b * Math.pow(10, k)), String(b * Math.pow(10, k)), b + " · 10^" + k + " = " + nk(b * Math.pow(10, k)) + ".")]);
});
return { NY7 };
})();
export const NY7 = __nye7.NY7;
// ===== MODUL: js/tasks/trinn7.js (PROMPT 5) =====
// Trinnvariantar for trinn 7. Generatorane er skrivne frå grunnen for appen ut frå matematisk struktur, med eigne kontekstar.
// Mekanisme: motor.lag(id, frø, 7) bruker GEN7[id] når han finst. For trinn 10 blir GEN7 aldri lese, så utdata der er uendra.
// Kvar variant har minst tre malar, enklare tal og korte setningar, og løysingssteg der siste steg er «Svar: <fasit>».
const __trinn7 = (() => {
  const { R, pick, tilf, gcd, n, ty, nk, nr, fr, frv, fty, num, frac, mk, xs, V, X, sg, par, nz, red, kr, KONTEKST } = __hjelp;
  const GEN7 = {};
  const sv = f => "Svar: " + f;
  const rn = x => Math.round(x * 1e6) / 1e6;
  const nm = () => pick(KONTEKST.namn);
  const D = (q, a, c, t, how) => ({ q, a, c, ty: t, how });
  /** Samansett oppgåve med delspørsmål a, b, c (same format som i resten av appen). */
  function samansett7(intro, deler) {
    const L = deler[deler.length - 1], ABC = "abc";
    return mk(intro, "", L.a, L.c, L.ty, deler.map((d, i) => ABC[i] + ") " + d.how).join(" "),
      { del: deler.map((d, i) => ({ del: ABC[i], sporsmal: d.q, svar: d.a, retting: d.c, fasit: d.ty, metode: d.how })), steg: deler.map((d, i) => ABC[i] + ") " + d.how).concat([sv(L.ty)]) });
  }
  /* ---------------------------------------------------------------- h1 Tal og reknereglar */
  GEN7["1.1"] = () => { const t = R(1, 3), a = R(1, 99), b = R(1, 99);
    if (t === 1) return mk("Rekn ut.", "−" + a + " + " + b, n(b - a), num(b - a), ty(b - a), "Start på −" + a + " og gå " + b + " steg mot høgre på tallinja.", { w: [[-(a + b), "Du har lagt saman tala og behalde minus. Gå mot høgre frå −" + a + "."]], steg: ["−" + a + " + " + b + " = " + n(b - a), sv(ty(b - a))] });
    if (t === 2) return mk("Rekn ut.", a + " + (−" + b + ")", n(a - b), num(a - b), ty(a - b), "Å leggje til −" + b + " er det same som å trekkje frå " + b + ".", { w: [[a + b, "Pluss eit negativt tal er det same som minus."]], steg: [a + " + (−" + b + ") = " + a + " − " + b, "= " + n(a - b), sv(ty(a - b))] });
    return mk("Du står på −" + a + " på tallinja og går " + b + " steg mot høgre. Kva tal kjem du til?", "", n(b - a), num(b - a), ty(b - a), "Mot høgre betyr pluss: −" + a + " + " + b + " = " + n(b - a) + ".", { steg: ["−" + a + " + " + b, "= " + n(b - a), sv(ty(b - a))] }); };
  GEN7["1.2"] = () => { const t = R(1, 3);
    if (t === 1) { const a = R(1, 80), b = R(1, 80); return mk("Rekn ut.", "−" + a + " − " + b, n(-a - b), num(-a - b), ty(-a - b), "Start på −" + a + " og gå " + b + " steg mot venstre.", { w: [[b - a, "Begge ledda dreg mot venstre på tallinja."]], steg: ["−" + a + " − " + b + " = −" + (a + b), sv(ty(-a - b))] }); }
    if (t === 2) { const a = R(1, 70), b = R(a + 1, a + 90); return mk("Rekn ut.", a + " − " + b, n(a - b), num(a - b), ty(a - b), "Du trekkjer frå meir enn du har, så svaret blir negativt: " + a + " − " + b + " = " + n(a - b) + ".", { w: [[b - a, "Svaret skal vere negativt, fordi " + b + " er større enn " + a + "."]], steg: [b + " − " + a + " = " + (b - a), "Svaret blir negativt: " + n(a - b), sv(ty(a - b))] }); }
    const a = R(-25, 25), b = R(1, 40); return mk("Temperaturen er " + n(a) + " °C. Han søkk med " + b + " gradar. Kva er temperaturen no?", n(a) + " − " + b, n(a - b) + " °C", num(a - b), ty(a - b), "Søkk betyr minus: " + n(a) + " − " + b + " = " + n(a - b) + ".", { steg: [n(a) + " − " + b, "= " + n(a - b), sv(ty(a - b))] }); };
  GEN7["1.3"] = () => { const t = R(1, 3), a = nz(-60, 60), b = R(1, 60);
    if (t === 1) return mk("Rekn ut.", n(a) + " − (−" + b + ")", n(a + b), num(a + b), ty(a + b), "Å trekkje frå eit negativt tal er det same som å leggje til.", { w: [[a - b, "To minusteikn etter kvarandre blir pluss."]], steg: [n(a) + " − (−" + b + ") = " + n(a) + " + " + b, "= " + n(a + b), sv(ty(a + b))] });
    if (t === 2) { const c = R(1, 40), r = a + b - c; return mk("Rekn ut.", n(a) + " − (−" + b + ") − " + c, n(r), num(r), ty(r), n(a) + " + " + b + " − " + c + " = " + n(r) + ".", { steg: [n(a) + " − (−" + b + ") = " + n(a + b), n(a + b) + " − " + c + " = " + n(r), sv(ty(r))] }); }
    const c = R(1, 40), r = c + b; return mk("Kor mykje større er " + c + " enn −" + b + "?", c + " − (−" + b + ")", String(r), num(r), String(r), "Avstanden på tallinja frå −" + b + " til " + c + " er " + b + " + " + c + " = " + r + ".", { w: [[c - b, "Frå −" + b + " til 0 er det " + b + " steg, og frå 0 til " + c + " er det " + c + " steg til."]], steg: [c + " − (−" + b + ") = " + c + " + " + b, "= " + r, sv(String(r))] }); };
  GEN7["1.5"] = () => { const t = R(1, 3), a = R(10, 150), b = R(2, 12), c = R(2, 12);
    if (t === 1) { const r = a - b * c; return mk("Rekn ut.", a + " − " + b + " · " + c, n(r), num(r), ty(r), "Gonging før minus: " + b + " · " + c + " = " + b * c + ".", { w: [[(a - b) * c, "Gonging skal reknast før minus."]], steg: [b + " · " + c + " = " + b * c, a + " − " + b * c + " = " + n(r), sv(ty(r))] }); }
    if (t === 2) { const r = a + b * c; return mk("Rekn ut.", a + " + " + b + " · " + c, String(r), num(r), String(r), "Gonging før pluss: " + b + " · " + c + " = " + b * c + ".", { w: [[(a + b) * c, "Gonging skal reknast før pluss."]], steg: [b + " · " + c + " = " + b * c, a + " + " + b * c + " = " + r, sv(String(r))] }); }
    const d = R(1, 60), r = b * c - d; return mk("Rekn ut.", b + " · " + c + " − " + d, n(r), num(r), ty(r), "Gong først: " + b * c + ". Trekk så frå " + d + ".", { w: [[b * (c - d), "Gonginga gjeld berre " + b + " og " + c + "."]], steg: [b + " · " + c + " = " + b * c, b * c + " − " + d + " = " + n(r), sv(ty(r))] }); };
  GEN7["1.6"] = () => { const t = R(1, 3);
    if (t === 1) { const a = R(5, 60), b = R(1, a - 1), c = R(2, 12), r = (a - b) * c; return mk("Rekn ut.", "(" + a + " − " + b + ") · " + c, String(r), num(r), String(r), "Parentesen først: " + (a - b) + ". Gong så med " + c + ".", { w: [[a - b * c, "Parentesen skal reknast først."]], steg: [a + " − " + b + " = " + (a - b), (a - b) + " · " + c + " = " + r, sv(String(r))] }); }
    if (t === 2) { const a = R(1, 40), b = R(1, 40), c = R(2, 12), r = c * (a + b); return mk("Rekn ut.", c + " · (" + a + " + " + b + ")", String(r), num(r), String(r), "Parentesen først: " + (a + b) + ". Gong så med " + c + ".", { w: [[c * a + b, "Talet framfor parentesen skal gongast med heile parentesen."]], steg: [a + " + " + b + " = " + (a + b), c + " · " + (a + b) + " = " + r, sv(String(r))] }); }
    const c = R(2, 12), q = R(2, 30), s = c * q, a = R(1, s - 1), b = s - a; return mk("Rekn ut.", "(" + a + " + " + b + ") : " + c, String(q), num(q), String(q), "Parentesen først: " + s + ". Del så på " + c + ".", { w: [[a + b / c, "Heile parentesen skal delast på " + c + "."]], steg: [a + " + " + b + " = " + s, s + " : " + c + " = " + q, sv(String(q))] }); };
  const STAD7 = ["Finse", "Røros", "Karasjok", "Kautokeino", "Tynset", "Bardufoss", "Geilo", "Hjerkinn", "Lillehammer", "Voss", "Jondal", "Tromsø"];
  GEN7["1.7"] = () => { const t = R(1, 3), a = R(1, 40), b = R(1, 50), st = pick(STAD7);
    if (t === 1) return mk("Om morgonen var det −" + a + " °C på " + st + ". Til middag hadde det stige " + b + " gradar. Kva var temperaturen då?", "−" + a + " + " + b, n(b - a) + " °C", num(b - a), ty(b - a), "Stig betyr pluss: −" + a + " + " + b + " = " + n(b - a) + ".", { w: [[-(a + b), "Temperaturen stig, så du går mot høgre frå −" + a + "."]], steg: ["−" + a + " + " + b, "= " + n(b - a), sv(ty(b - a))] });
    if (t === 2) return mk("På " + st + " var det " + a + " °C. Om kvelden fall temperaturen " + b + " gradar. Kva var temperaturen då?", a + " − " + b, n(a - b) + " °C", num(a - b), ty(a - b), "Fall betyr minus: " + a + " − " + b + " = " + n(a - b) + ".", { steg: [a + " − " + b, "= " + n(a - b), sv(ty(a - b))] });
    return mk("Om natta var det −" + a + " °C på " + st + ", og om dagen var det " + b + " °C. Kor mange gradar skil det?", b + " − (−" + a + ")", (a + b) + " °C", num(a + b), String(a + b), "Frå −" + a + " til 0 er " + a + " gradar, og frå 0 til " + b + " er " + b + " gradar til.", { w: [[Math.abs(b - a), "Avstanden går gjennom 0. Legg saman " + a + " og " + b + "."]], steg: [a + " + " + b + " = " + (a + b), sv(String(a + b))] }); };
  GEN7["2.4"] = () => { const t = R(1, 3);
    if (t === 1) { const x = R(11, 99) / 10, c = R(2, 40), v = rn(x * c); return mk("Gong saman.", n(x) + " · " + c, n(v), num(v), ty(v), "Rekn " + Math.round(x * 10) + " · " + c + " = " + Math.round(x * 10) * c + " og set inn eitt siffer etter komma.", { w: [[rn(v * 10), "Hugs kommaet: eitt siffer etter komma i svaret."]], steg: [Math.round(x * 10) + " · " + c + " = " + Math.round(x * 10) * c, "Eitt siffer etter komma: " + n(v), sv(ty(v))] }); }
    if (t === 2) { const x = R(2, 99), c = R(1, 9), v = rn(x * c / 10); return mk("Gong saman.", x + " · 0," + c, n(v), num(v), ty(v), x + " · " + c + " = " + x * c + ". Tidelar: " + n(v) + ".", { w: [[x * c, "0," + c + " er tidelar. Svaret får eitt siffer etter komma."]], steg: [x + " · " + c + " = " + x * c, "Tidelar: " + n(v), sv(ty(v))] }); }
    const x = R(101, 9999) / 100, f = pick([10, 100, 1000]), v = rn(x * f); return mk("Gong saman.", n(x) + " · " + nk(f), nk(v), num(v), ty(v), "Gong med " + nk(f) + ": flytt kommaet " + (String(f).length - 1) + " plassar mot høgre.", { w: [[rn(x / f), "Gonging med " + nk(f) + " gjer talet større. Flytt kommaet mot høgre."]], steg: ["Flytt kommaet " + (String(f).length - 1) + " plassar mot høgre", n(x) + " · " + f + " = " + n(v), sv(ty(v))] }); };
  GEN7["2.5"] = () => { const t = R(1, 3);
    if (t === 1) { const c = R(2, 9), q = R(11, 999) / 10, top = rn(c * q); return mk("Del.", n(top) + " : " + c, n(q), num(q), ty(q), "Del som med heile tal, og set kommaet på same plass.", { w: [[rn(q * 10), "Sjekk kommaet med eit overslag."]], steg: [n(top) + " : " + c + " = " + n(q), sv(ty(q))] }); }
    if (t === 2) { const x = R(1, 9999), f = pick([10, 100]), v = rn(x / f); return mk("Del.", nk(x) + " : " + f, n(v), num(v), ty(v), "Del på " + f + ": flytt kommaet " + (f === 10 ? 1 : 2) + " plass" + (f === 10 ? "" : "ar") + " mot venstre.", { w: [[x * f, "Deling på " + f + " gjer talet mindre."]], steg: ["Flytt kommaet mot venstre", sv(ty(v))] }); }
    const q = R(2, 80), d = pick([0.5, 0.25, 0.2, 0.1]), top = rn(q * d); return mk("Del.", n(top) + " : " + n(d), String(q), num(q), String(q), "Kor mange gonger går " + n(d) + " opp i " + n(top) + "? Gong begge tala med " + (d === 0.25 ? 100 : 10) + " først.", { w: [[rn(top * d), "Deling med eit tal mindre enn 1 gir eit større svar."]], steg: [n(top) + " : " + n(d) + " = " + q, sv(String(q))] }); };
  GEN7["2.7"] = () => { const t = R(1, 3), ting = pick(["brus", "blyantar", "boller", "bøker", "billettar", "frimerke", "epler", "teikneseriar"]);
    if (t === 1) { const k = R(2, 9), p = R(5, 99), ore = pick([0, 50, 90, 25, 75]), pris = p + ore / 100, v = rn(k * pris); return mk("Du kjøper " + k + " " + ting + " til " + kr(pris) + " kr per stykk. Kva kostar det til saman?", k + " · " + kr(pris), kr(v) + " kr", num(v), ty(v), "Gong prisen med " + k + ".", { steg: [k + " · " + kr(pris) + " = " + kr(v), sv(ty(v))] }); }
    if (t === 2) { const k = R(2, 6), p = R(5, 60), S = pick([100, 200, 500]), tot = k * p; if (tot >= S) return GEN7["2.7"](); return mk("Du kjøper " + k + " " + ting + " til " + p + " kr per stykk og betaler med " + S + " kr. Kor mykje får du att?", S + " − " + k + " · " + p, (S - tot) + " kr", num(S - tot), String(S - tot), "Pris: " + k + " · " + p + " = " + tot + " kr. Att: " + S + " − " + tot + " = " + (S - tot) + " kr.", { w: [[tot, "Det er prisen. Spørsmålet er kor mykje du får att."]], steg: [k + " · " + p + " = " + tot, S + " − " + tot + " = " + (S - tot), sv(String(S - tot))] }); }
    const k = R(2, 9), p = R(3, 80) + pick([0, 0.5]), tot = rn(k * p); return mk(k + " " + ting + " kostar " + kr(tot) + " kr til saman. Kva kostar éin?", kr(tot) + " : " + k, kr(p) + " kr", num(p), ty(p), "Del totalprisen på " + k + ".", { steg: [kr(tot) + " : " + k + " = " + kr(p), sv(ty(p))] }); };
  GEN7["p.tal.hovud"] = () => { const t = R(1, 3);
    if (t === 1) { const a = pick([5, 25, 50]), b = (a === 25 ? 4 : 2) * R(2, 60), v = a * b; return mk("Rekn ut i hovudet.", a + " · " + b, nk(v), num(v), String(v), a === 25 ? "25 · 4 = 100. Del " + b + " i firarar: " + b / 4 + " · 100 = " + v + "." : "Halver " + b + " og gong med " + 2 * a + ": " + b / 2 + " · " + 2 * a + " = " + v + ".", { steg: [a === 25 ? b / 4 + " · 100 = " + v : b / 2 + " · " + 2 * a + " = " + v, sv(String(v))] }); }
    if (t === 2) { const k = R(1, 9), d = R(1, 3), a = 100 * k - d, b = R(11, 99), v = a + b; return mk("Rekn ut i hovudet.", a + " + " + b, String(v), num(v), String(v), "Rund av: " + 100 * k + " + " + b + " = " + (100 * k + b) + ". Trekk så frå " + d + ".", { steg: [100 * k + " + " + b + " = " + (100 * k + b), (100 * k + b) + " − " + d + " = " + v, sv(String(v))] }); }
    const a = R(11, 999), v = a * 9; return mk("Rekn ut i hovudet.", a + " · 9", nk(v), num(v), String(v), "Gong med 10 og trekk frå éin gong: " + a + " · 10 − " + a + " = " + v + ".", { w: [[a * 10, "Du har gonga med 10. Trekk frå " + a + "."]], steg: [a + " · 10 = " + a * 10, a * 10 + " − " + a + " = " + v, sv(String(v))] }); };
  GEN7["p.tal.neg"] = () => { const t = R(1, 3);
    if (t === 1) { const a = R(2, 99), b = R(2, 9); return mk("Rekn ut.", "(−" + a + ") · " + b, n(-a * b), num(-a * b), String(-a * b), "Minus gonger pluss gir minus.", { w: [[a * b, "Eitt minusteikn i ei gonging gir negativt svar."]], steg: [a + " · " + b + " = " + a * b, "Eitt minus: −" + a * b, sv(String(-a * b))] }); }
    if (t === 2) { const a = R(2, 12), b = R(2, 30); return mk("Rekn ut.", "(−" + a + ") · (−" + b + ")", String(a * b), num(a * b), String(a * b), "Minus gonger minus gir pluss.", { w: [[-a * b, "To minusteikn i ei gonging gir positivt svar."]], steg: [a + " · " + b + " = " + a * b, "To minus: +" + a * b, sv(String(a * b))] }); }
    const a = R(2, 20), b = R(2, 20); return mk("Rekn ut.", "−" + a * b + " : " + b, n(-a), num(-a), String(-a), "Minus delt på pluss gir minus.", { w: [[a, "Eitt minusteikn i ei deling gir negativt svar."]], steg: [a * b + " : " + b + " = " + a, "Eitt minus: −" + a, sv(String(-a))] }); };
  GEN7["p.tal.rekkje"] = () => { const t = R(1, 3);
    if (t === 1) { const a = R(1, 50), b = R(2, 9), c = R(5, 20), d = R(1, c - 1), r = a + b * (c - d); return mk("Rekn ut.", a + " + " + b + " · (" + c + " − " + d + ")", String(r), num(r), String(r), "Parentes, så gonging, så pluss.", { w: [[(a + b) * (c - d), "Gonginga kjem før plusset."]], steg: [c + " − " + d + " = " + (c - d), b + " · " + (c - d) + " = " + b * (c - d), a + " + " + b * (c - d) + " = " + r, sv(String(r))] }); }
    if (t === 2) { const a = R(1, 30), b = R(1, 30), c = R(2, 9), d = R(1, 50), r = (a + b) * c - d; return mk("Rekn ut.", "(" + a + " + " + b + ") · " + c + " − " + d, n(r), num(r), ty(r), "Parentes, så gonging, så minus.", { steg: [a + " + " + b + " = " + (a + b), (a + b) + " · " + c + " = " + (a + b) * c, (a + b) * c + " − " + d + " = " + n(r), sv(ty(r))] }); }
    const a = R(2, 12), b = R(2, 12), c = R(2, 12), d = R(2, 12), r = a * b + c * d; return mk("Rekn ut.", a + " · " + b + " + " + c + " · " + d, String(r), num(r), String(r), "Rekn begge gongingane først, legg så saman.", { w: [[(a * b + c) * d, "Begge gongingane skal reknast før plusset."]], steg: [a + " · " + b + " = " + a * b, c + " · " + d + " = " + c * d, a * b + " + " + c * d + " = " + r, sv(String(r))] }); };
  /* ---------------------------------------------------------------- h2 Brøk */
  function brok(maks) { let p, q; do { q = R(2, maks); p = R(1, q - 1); } while (gcd(p, q) !== 1); return [p, q]; }
  GEN7["3.1"] = () => { const t = R(1, 3), [p, q] = brok(40), k = R(2, 12);
    if (t === 1) return mk("Forkort brøken så langt det går.", fr(k * p, k * q), fr(p, q), frac(p, q, true), p + "/" + q, "Del teljar og nemnar på " + k + ".", { w: [[(k * p) / q, "Både teljar og nemnar skal delast på same tal."]], steg: [k * p + " : " + k + " = " + p, k * q + " : " + k + " = " + q, sv(p + "/" + q)] });
    if (t === 2) return mk("Skriv brøken i enklaste form.", fr(k * p, k * q) + " = ?", fr(p, q), frac(p, q, true), p + "/" + q, "Største tal som går opp i både " + k * p + " og " + k * q + " er " + k * gcd(p, q) + ".", { steg: ["Del begge på " + k, sv(p + "/" + q)] });
    const a = k * p, b = k * q, ord = pick(["elevar har sykkel", "av kakene er med sjokolade", "av elevane går til skulen", "av kortspela er nye"]); return mk(a + " av " + b + " " + ord + ". Skriv delen som ein brøk i enklaste form.", "", fr(p, q), frac(p, q, true), p + "/" + q, "Delen er " + a + "/" + b + ". Forkort med " + k + ".", { steg: [a + "/" + b, "Forkort med " + k, sv(p + "/" + q)] }); };
  GEN7["3.2"] = () => { const t = R(1, 3), [a, b] = brok(20), k = R(2, 12);
    if (t === 1) return mk("Kva skal stå i staden for spørsmålsteiknet?", fr(a, b) + " = " + fr("?", b * k), fr(a * k, b * k), { t: "any", a: [num(a * k), { t: "frac", v: a * k + "/" + b * k, exact: true }] }, String(a * k), "Nemnaren er gonga med " + k + ". Gong teljaren med " + k + " òg.", { steg: [b + " · " + k + " = " + b * k, a + " · " + k + " = " + a * k, sv(String(a * k))] });
    if (t === 2) return mk("Kva skal stå i staden for spørsmålsteiknet?", fr(a, b) + " = " + fr(a * k, "?"), fr(a * k, b * k), { t: "any", a: [num(b * k), { t: "frac", v: a * k + "/" + b * k, exact: true }] }, String(b * k), "Teljaren er gonga med " + k + ". Gong nemnaren med " + k + " òg.", { steg: [a + " · " + k + " = " + a * k, b + " · " + k + " = " + b * k, sv(String(b * k))] });
    return mk("Utvid brøken slik at nemnaren blir " + b * k + ".", fr(a, b), fr(a * k, b * k), { t: "frac", v: a * k + "/" + b * k, exact: true }, a * k + "/" + b * k, "Gong teljar og nemnar med " + k + ".", { steg: ["Gong med " + k + " oppe og nede", sv(a * k + "/" + b * k)] }); };
  GEN7["3.4"] = () => { const t = R(1, 3), h = R(0, 3), base = t === 1 ? 10 : t === 2 ? 100 : 1000; let x; do { x = R(1, base - 1); } while (x % 10 === 0 && base > 10);
    const tot = h * base + x, rr = red(tot, base), v = tot / base;
    return mk("Skriv som brøk i enklaste form.", n(v), frv(tot, base), frac(tot, base, true), fty(tot, base), n(v) + " = " + tot + "/" + base + (gcd(tot, base) > 1 ? ". Forkort med " + gcd(tot, base) + "." : "."), { steg: [n(v) + " = " + tot + "/" + base, sv(rr[0] + "/" + rr[1])] }); };
  GEN7["3.5"] = () => { const t = R(1, 3), d = t === 1 ? 10 : t === 2 ? 100 : 1000, h = R(0, 9); let k; do { k = R(1, d - 1); } while (k % 10 === 0 && d > 10);
    const tel = h * d + k, v = rn(tel / d);
    return mk("Skriv som desimaltal.", fr(tel, d), n(v), num(v, { nofrac: true }), ty(v), ["Tidelar: eitt siffer etter komma.", "Hundredelar: to siffer etter komma.", "Tusendelar: tre siffer etter komma."][t - 1], { steg: [tel + " : " + d + " = " + n(v), sv(ty(v))] }); };
  GEN7["3.6"] = () => { const t = R(1, 3), [a, b] = brok(12), m = R(2, 60), N = b * m, del = a * m;
    if (t === 1) return mk("Finn brøkdelen av talet.", fr(a, b) + " av " + N, String(del), num(del), String(del), "Del " + N + " på " + b + " (" + m + ") og gong med " + a + ".", { w: [[m, "Det er éin " + b + "-del. Du skal ha " + a + " av dei."]], steg: [N + " : " + b + " = " + m, m + " · " + a + " = " + del, sv(String(del))] });
    if (t === 2) return mk(nm() + " har " + N + " kr og bruker " + fr(a, b) + " av pengane på ein konsert. Kor mange kroner kostar konserten?", "", del + " kr", num(del), String(del), "Éin " + b + "-del er " + m + " kr. " + a + " delar er " + del + " kr.", { steg: [N + " : " + b + " = " + m, a + " · " + m + " = " + del, sv(String(del))] });
    return mk(fr(a, b) + " av eit tal er " + del + ". Kva er talet?", "", String(N), num(N), String(N), "Éin " + b + "-del er " + del + " : " + a + " = " + m + ". Heile talet er " + m + " · " + b + " = " + N + ".", { w: [[rn(del * a / b), "Her kjenner du delen. Finn heile talet."]], steg: [del + " : " + a + " = " + m, m + " · " + b + " = " + N, sv(String(N))] }); };
  GEN7["4.1"] = () => { const t = R(1, 3), d = R(3, 30);
    if (t === 1) { const a = R(1, d - 1), b = R(1, d - 1); return mk("Rekn ut.", fr(a, d) + " + " + fr(b, d), frv(a + b, d), frac(a + b, d), fty(a + b, d), "Like nemnarar: legg saman teljarane.", { w: [[rn((a + b) / (2 * d)), "Nemnaren skal ikkje leggjast saman."]], steg: [a + " + " + b + " = " + (a + b), fr(a + b, d) + (gcd(a + b, d) > 1 ? " = " + fty(a + b, d) : ""), sv(fty(a + b, d))].map(String) }); }
    if (t === 2) { const a = R(2, d - 1), b = R(1, a - 1); return mk("Rekn ut.", fr(a, d) + " − " + fr(b, d), frv(a - b, d), frac(a - b, d), fty(a - b, d), "Like nemnarar: trekk frå teljarane.", { steg: [a + " − " + b + " = " + (a - b), sv(fty(a - b, d))] }); }
    const a = R(1, d - 1), b = R(1, d - 1), c = R(1, d - 1); return mk("Rekn ut.", fr(a, d) + " + " + fr(b, d) + " + " + fr(c, d), frv(a + b + c, d), frac(a + b + c, d), fty(a + b + c, d), "Legg saman alle teljarane.", { steg: [a + " + " + b + " + " + c + " = " + (a + b + c), sv(fty(a + b + c, d))] }); };
  GEN7["4.2"] = () => { const t = R(1, 3), a = R(2, 10), k = R(2, 5), b = a * k, c = R(1, a - 1), d = R(1, b - 1), p = c * k + d;
    if (t === 1) return mk("Legg saman.", fr(c, a) + " + " + fr(d, b), frv(p, b), frac(p, b), fty(p, b), "Skriv " + fr(c, a) + " som " + fr(c * k, b) + ".", { w: [[rn((c + d) / (a + b)), "Gjer nemnarane like før du legg saman."]], steg: [c + "/" + a + " = " + c * k + "/" + b, c * k + " + " + d + " = " + p, sv(fty(p, b))] });
    if (t === 2) return mk("Legg saman.", fr(d, b) + " + " + fr(c, a), frv(p, b), frac(p, b), fty(p, b), "Felles nemnar er " + b + ".", { steg: [c + "/" + a + " = " + c * k + "/" + b, d + " + " + c * k + " = " + p, sv(fty(p, b))] });
    const n1 = nm(); return mk(n1 + " et " + fr(c, a) + " av ei kake om morgonen og " + fr(d, b) + " om kvelden. Kor stor del av kaka åt " + n1 + " til saman?", "", frv(p, b), frac(p, b), fty(p, b), "Felles nemnar " + b + ": " + fr(c * k, b) + " + " + fr(d, b) + ".", { steg: [c + "/" + a + " = " + c * k + "/" + b, sv(fty(p, b))] }); };
  GEN7["4.3"] = () => { const t = R(1, 3), b = R(2, 9), k = R(2, 5), d = b * k; let a, c; do { a = R(1, d - 1); c = R(1, b - 1); } while (a * b <= c * d);
    const p = a - c * k;
    if (t === 1) return mk("Trekk frå.", fr(a, d) + " − " + fr(c, b), frv(p, d), frac(p, d), fty(p, d), "Skriv " + fr(c, b) + " som " + fr(c * k, d) + ".", { steg: [c + "/" + b + " = " + c * k + "/" + d, a + " − " + c * k + " = " + p, sv(fty(p, d))] });
    if (t === 2) { const r = d - c * k; return mk("Rekn ut.", "1 − " + fr(c, b), frv(r, d), frac(r, d), fty(r, d), "1 = " + fr(d, d) + ".", { steg: ["1 = " + d + "/" + d, c + "/" + b + " = " + c * k + "/" + d, sv(fty(r, d))] }); }
    return mk("Ei flaske var " + fr(a, d) + " full. Du drakk " + fr(c, b) + " av flaska. Kor mykje er att?", "", frv(p, d), frac(p, d), fty(p, d), "Felles nemnar " + d + ": " + fr(a, d) + " − " + fr(c * k, d) + ".", { steg: [c + "/" + b + " = " + c * k + "/" + d, sv(fty(p, d))] }); };
  GEN7["p.brok.pm"] = () => { const t = R(1, 3); let b, d; do { b = R(2, 10); d = R(2, 10); } while (b === d); const a = R(1, b - 1), c = R(1, d - 1), L = b * d / gcd(b, d);
    const plus = t !== 2 || a * d < c * b ? (t === 2 ? false : true) : false; const A = plus ? [a, b, c, d] : (a * d >= c * b ? [a, b, c, d] : [c, d, a, b]);
    const p = plus ? A[0] * L / A[1] + A[2] * L / A[3] : A[0] * L / A[1] - A[2] * L / A[3];
    return mk(t === 3 ? "Rekn ut og forkort svaret." : "Rekn ut.", fr(A[0], A[1]) + (plus ? " + " : " − ") + fr(A[2], A[3]), frv(p, L), frac(p, L, t === 3), fty(p, L), "Felles nemnar " + L + ".", { w: [[rn((A[0] + A[2]) / (A[1] + A[3])), "Nemnarane kan ikkje leggjast saman."]], steg: [A[0] + "/" + A[1] + " = " + A[0] * L / A[1] + "/" + L, A[2] + "/" + A[3] + " = " + A[2] * L / A[3] + "/" + L, sv(fty(p, L))] }); };
  GEN7["p.brok.konv"] = () => { const t = R(1, 3), den = pick([2, 4, 5, 10, 20, 25, 50, 100]); let nu; do { nu = R(1, den - 1); } while (gcd(nu, den) !== 1); const v = nu / den;
    if (t === 1) return mk("Skriv som prosent.", fr(nu, den), n(v * 100) + " %", num(v * 100), ty(v * 100), "Utvid til hundredelar: " + fr(nu * 100 / den, 100) + " = " + n(v * 100) + " %.", { steg: [nu + "/" + den + " = " + rn(nu * 100 / den) + "/100", sv(ty(rn(v * 100)))] });
    if (t === 2) return mk("Skriv som desimaltal.", fr(nu, den), n(v), num(v, { nofrac: true }), ty(v), "Del " + nu + " på " + den + ".", { steg: [nu + " : " + den + " = " + n(v), sv(ty(v))] });
    return mk("Skriv som brøk i enklaste form.", n(v * 100) + " %", fr(nu, den), frac(nu, den, true), nu + "/" + den, n(v * 100) + " % = " + fr(n(v * 100), 100) + ". Forkort.", { steg: [n(v * 100) + "/100", sv(nu + "/" + den)] }); };
  GEN7["p.brok.del"] = () => { const t = R(1, 3), [a, b] = brok(10), m = R(2, 40), N = b * m, del = a * m;
    if (t === 1) return mk("Ein klasse har " + N + " elevar. " + fr(a, b) + " av dei spelar eit instrument. Kor mange spelar eit instrument?", "", String(del), num(del), String(del), N + " : " + b + " = " + m + ". " + m + " · " + a + " = " + del + ".", { steg: [N + " : " + b + " = " + m, m + " · " + a + " = " + del, sv(String(del))] });
    if (t === 2) return mk("Ein tur er " + N + " km. Du har gått " + fr(a, b) + " av turen. Kor mange kilometer er att?", "", (N - del) + " km", num(N - del), String(N - del), "Gått: " + del + " km. Att: " + N + " − " + del + " = " + (N - del) + " km.", { w: [[del, "Det er kor langt du har gått. Spørsmålet er kor mykje som er att."]], steg: [N + " : " + b + " · " + a + " = " + del, N + " − " + del + " = " + (N - del), sv(String(N - del))] });
    return mk(nm() + " har lese " + del + " sider. Det er " + fr(a, b) + " av boka. Kor mange sider har boka?", "", String(N), num(N), String(N), "Éin " + b + "-del er " + del + " : " + a + " = " + m + " sider. Heile boka: " + m + " · " + b + " = " + N + ".", { steg: [del + " : " + a + " = " + m, m + " · " + b + " = " + N, sv(String(N))] }); };
  GEN7["n.s.brok"] = () => { let b, d, a, c; do { b = pick([2, 3, 4, 5, 6, 8, 10, 12]); d = pick([2, 3, 4, 5, 6, 8, 10, 12]); a = R(1, b - 1); c = R(1, d - 1); } while (b === d || gcd(a, b) !== 1 || gcd(c, d) !== 1 || a / b + c / d >= 1); const L = b * d / gcd(b, d), p = a * L / b + c * L / d, rest = L - p, n1 = nm(); let n2; do { n2 = nm(); } while (n2 === n1);
    return samansett7(n1 + " les " + fr(a, b) + " av ei bok på måndag og " + fr(c, d) + " på tysdag.", [
      D("Kor stor del av boka har " + n1 + " lese?", frv(p, L), frac(p, L), fty(p, L), "Felles nemnar " + L + ": " + fty(p, L) + "."),
      D("Kor stor del av boka er att?", frv(rest, L), frac(rest, L), fty(rest, L), "1 − " + fty(p, L) + " = " + fty(rest, L) + "."),
      D("Boka har " + L * 4 + " sider. Kor mange sider er att?", String(rest * 4), num(rest * 4), String(rest * 4), fty(rest, L) + " av " + L * 4 + " = " + rest * 4 + ".")]); };
  /* ---------------------------------------------------------------- h3 Prosent */
  GEN7["5.1"] = () => { const t = R(1, 3); const p = t === 3 ? R(1, 99) + 0.5 : t === 2 ? R(101, 300) : R(1, 99);
    return mk("Skriv som desimaltal.", n(p) + " %", n(p / 100), num(p / 100, { nopct: true }), ty(p / 100), "Prosent betyr hundredelar: del på 100.", { w: [[rn(p / 10), "Del på 100, ikkje på 10."]], steg: [n(p) + " : 100 = " + n(p / 100), sv(ty(p / 100))] }); };
  GEN7["5.2"] = () => { const t = R(1, 3); const p = t === 3 ? R(1, 99) + 0.5 : t === 2 ? R(101, 300) : R(1, 99);
    return mk("Skriv som prosent.", n(p / 100), n(p) + " %", num(p), ty(p), "Gong med 100.", { w: [[rn(p / 10), "Gong med 100, ikkje med 10."]], steg: [n(p / 100) + " · 100 = " + n(p), sv(ty(p))] }); };
  GEN7["5.3"] = () => { const t = R(1, 3);
    if (t === 1) { const p = pick([10, 20, 25, 50, 75, 5, 1, 2, 30, 40, 60, 70, 80, 90]), N = 20 * R(1, 100), v = rn(p * N / 100); return mk("Finn " + p + " % av " + nk(N) + ".", "", n(v), num(v), ty(v), "10 % av " + nk(N) + " er " + n(N / 10) + ". Bruk det til å finne " + p + " %.", { steg: ["1 % = " + n(N / 100), p + " % = " + n(v), sv(ty(v))] }); }
    if (t === 2) { const p = pick([10, 20, 25, 50]), N = 4 * R(5, 500), v = rn(p * N / 100); return mk("Rekn ut i hovudet: " + p + " % av " + nk(N) + ".", p + " % · " + nk(N), n(v), num(v), ty(v), p + " % er " + fr(1, 100 / p) + ": del " + nk(N) + " på " + 100 / p + ".", { steg: [p + " % = 1/" + 100 / p, nk(N) + " : " + 100 / p + " = " + n(v), sv(ty(v))] }); }
    const p = pick([10, 15, 20, 25, 30, 40, 50]), N = 10 * R(5, 300), v = rn(p * N / 100); return mk("Ein sykkel kostar " + nk(N) + " kr. Du har spart " + p + " % av prisen. Kor mykje har du spart?", "", n(v) + " kr", num(v), ty(v), n(p / 100) + " · " + nk(N) + " = " + n(v) + ".", { steg: [n(p / 100) + " · " + nk(N), "= " + n(v), sv(ty(v))] }); };
  GEN7["5.4"] = () => { const t = R(1, 3), N = 10 * R(5, 400), p = pick([10, 20, 25, 30, 40, 50, 15, 5]), rab = rn(N * p / 100), ny = N - rab, vare = pick(["Ei jakke", "Eit par joggesko", "Ein sekk", "Eit brettspel", "Ein hjelm", "Ei klokke"]);
    if (t === 1) return mk(vare + " kostar " + nk(N) + " kr. Det er " + p + " % rabatt. Kva kostar vara no?", "", nk(ny) + " kr", num(ny), ty(ny), "Rabatt: " + n(rab) + " kr. " + nk(N) + " − " + n(rab) + " = " + nk(ny) + ".", { w: [[rab, "Det er rabatten. Spørsmålet er den nye prisen."]], steg: [p + " % av " + N + " = " + rab, N + " − " + rab + " = " + ny, sv(ty(ny))] });
    if (t === 2) return mk(vare + " kostar " + nk(N) + " kr. Du får " + p + " % rabatt. Kor mange kroner sparer du?", "", n(rab) + " kr", num(rab), ty(rab), p + " % av " + nk(N) + " = " + n(rab) + ".", { w: [[ny, "Det er den nye prisen. Spørsmålet er kor mykje du sparer."]], steg: [p + " % av " + N + " = " + rab, sv(ty(rab))] });
    return mk(vare + " er sett ned frå " + nk(N) + " kr til " + nk(ny) + " kr. Kor mange prosent er rabatten?", "", p + " %", num(p), String(p), "Rabatten er " + n(rab) + " kr. " + n(rab) + " av " + nk(N) + " er " + p + " %.", { steg: [N + " − " + ny + " = " + rab, rab + " : " + N + " · 100 = " + p, sv(String(p))] }); };
  GEN7["5.5"] = () => { const t = R(1, 3); let b, a, r; do { b = pick([2, 4, 5, 10, 20, 25, 40, 50, 100, 200, 400, 500]); a = R(1, b - 1); r = a * 100 / b; } while (r % 0.5);
    const ctx = pick(["elevar har katt", "kampar enda uavgjort", "frø spirte", "oppgåver var rette", "bilar var elektriske", "svar var ja"]);
    if (t === 1) return mk(a + " av " + b + " " + ctx + ". Kor mange prosent er det?", "", n(r) + " %", num(r), ty(r), a + " : " + b + " · 100 = " + n(r) + " %.", { w: [[rn(b / a * 100), "Del delen på heilskapen, ikkje omvendt."]], steg: [a + " : " + b + " = " + n(a / b), n(a / b) + " · 100 = " + n(r), sv(ty(r))] });
    if (t === 2) return mk("Kor mange prosent er " + a + " av " + b + "?", fr(a, b) + " · 100 %", n(r) + " %", num(r), ty(r), "Del og gong med 100.", { steg: [a + "/" + b + " = " + n(a / b), sv(ty(r))] });
    return mk("Skriv brøken som prosent.", fr(a, b), n(r) + " %", num(r), ty(r), a + " : " + b + " = " + n(a / b) + " = " + n(r) + " %.", { steg: [a + " : " + b + " = " + n(a / b), sv(ty(r))] }); };
  GEN7["p.pros.del"] = () => { const t = R(1, 3), p = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]), N = 20 * R(1, 150), D2 = rn(p * N / 100);
    if (t === 1) return mk("Finn " + p + " % av " + nk(N) + ".", "", n(D2), num(D2), ty(D2), n(p / 100) + " · " + nk(N) + " = " + n(D2) + ".", { steg: [n(p / 100) + " · " + N + " = " + D2, sv(ty(D2))] });
    if (t === 2) return mk("Kor mange prosent er " + n(D2) + " av " + nk(N) + "?", "", p + " %", num(p), String(p), n(D2) + " : " + nk(N) + " · 100 = " + p + ".", { w: [[rn(N / D2 * 100), "Del delen på heilskapen."]], steg: [D2 + " : " + N + " = " + n(p / 100), sv(String(p))] });
    return mk(p + " % av elevane på ein skule et i kantina. Det er " + n(D2) + " elevar. Kor mange elevar går på skulen?", "", nk(N), num(N), String(N), "1 % er " + n(D2) + " : " + p + " = " + n(rn(D2 / p)) + ". 100 % er " + nk(N) + ".", { steg: [D2 + " : " + p + " = " + rn(D2 / p), rn(D2 / p) + " · 100 = " + N, sv(String(N))] }); };
  GEN7["n.s.prosent"] = () => { let N, p, A; do { N = pick([20, 25, 40, 50, 60, 80, 100, 120, 200, 250, 300, 400]); p = pick([10, 20, 25, 30, 40, 50, 60, 75]); A = N * p / 100; } while (!Number.isInteger(A));
    const lag = pick(["fotball", "handball", "kor", "korps", "sjakk", "klatring"]);
    return samansett7("På ein skule går det " + N + " elevar. " + p + " % av dei er med i " + lag + ".", [
      D("Kor mange elevar er med i " + lag + "?", String(A), num(A), String(A), p + " % av " + N + " = " + A + "."),
      D("Kor mange elevar er ikkje med?", String(N - A), num(N - A), String(N - A), N + " − " + A + " = " + (N - A) + "."),
      D("Kor mange prosent er ikkje med?", (100 - p) + " %", num(100 - p), String(100 - p), "100 % − " + p + " % = " + (100 - p) + " %.")]); };
  /* ---------------------------------------------------------------- h6 Likningar */
  GEN7["8.1"] = () => { const t = R(1, 3), x = R(-20, 99), a = R(1, 99);
    if (t === 1) return mk("Løys likninga.", X + " + " + a + " = " + n(x + a), X + " = " + n(x), xs(x), "x=" + x, "Trekk frå " + a + " på begge sider.", { w: [[x + 2 * a, "For å få x åleine må du trekkje frå " + a + "."]], steg: ["x = " + n(x + a) + " − " + a, "x = " + n(x), sv("x=" + x)] });
    if (t === 2) return mk("Løys likninga.", X + " − " + a + " = " + n(x - a), X + " = " + n(x), xs(x), "x=" + x, "Legg til " + a + " på begge sider.", { w: [[x - 2 * a, "For å få x åleine må du leggje til " + a + "."]], steg: ["x = " + n(x - a) + " + " + a, "x = " + n(x), sv("x=" + x)] });
    return mk("Løys likninga.", a + " + " + X + " = " + n(x + a), X + " = " + n(x), xs(x), "x=" + x, "Kva tal må leggjast til " + a + " for å få " + n(x + a) + "?", { steg: ["x = " + n(x + a) + " − " + a, "x = " + n(x), sv("x=" + x)] }); };
  GEN7["8.2"] = () => { const t = R(1, 3), a = R(2, 12), x = nz(-20, 60);
    if (t === 1) return mk("Løys likninga.", a + X + " = " + n(a * x), X + " = " + n(x), xs(x), "x=" + x, "Del begge sider på " + a + ".", { w: [[a * a * x, "Du skal dele på " + a + ", ikkje gonge."]], steg: ["x = " + n(a * x) + " : " + a, "x = " + n(x), sv("x=" + x)] });
    if (t === 2) return mk("Løys likninga.", n(a * x) + " = " + a + X, X + " = " + n(x), xs(x), "x=" + x, "Del begge sider på " + a + ".", { steg: ["x = " + n(a * x) + " : " + a, "x = " + n(x), sv("x=" + x)] });
    const y = R(2, 60); return mk(a + " like store pakkar veg " + a * y + " gram til saman. Kor mange gram veg éin pakke (" + X + ")?", a + X + " = " + a * y, y + " g", num(y), String(y), "Del " + a * y + " på " + a + ".", { steg: [a + "x = " + a * y, "x = " + y, sv(String(y))] }); };
  GEN7["8.6"] = () => { const t = R(1, 3), a = R(1, 60), b = R(-20, 80), op = pick(["<", ">"]), s = op === "<" ? "&lt;" : "&gt;";
    if (t === 1) return mk("Løys ulikskapen.", X + " + " + a + " " + s + " " + n(b), X + " " + s + " " + n(b - a), { t: "ineq", v: "x" + op + (b - a) }, "x" + op + (b - a), "Trekk frå " + a + " på begge sider. Teiknet blir ståande.", { steg: ["x " + op + " " + b + " − " + a, "x " + op + " " + (b - a), sv("x" + op + (b - a))] });
    if (t === 2) return mk("Løys ulikskapen.", X + " − " + a + " " + s + " " + n(b), X + " " + s + " " + n(b + a), { t: "ineq", v: "x" + op + (b + a) }, "x" + op + (b + a), "Legg til " + a + " på begge sider.", { steg: ["x " + op + " " + b + " + " + a, "x " + op + " " + (b + a), sv("x" + op + (b + a))] });
    const k = R(2, 9), c = k * R(-5, 20); return mk("Løys ulikskapen.", k + X + " " + s + " " + n(c), X + " " + s + " " + n(c / k), { t: "ineq", v: "x" + op + (c / k) }, "x" + op + (c / k), "Del begge sider på " + k + ". Teiknet blir ståande fordi " + k + " er positivt.", { steg: ["x " + op + " " + c + " : " + k, "x " + op + " " + (c / k), sv("x" + op + (c / k))] }); };
  GEN7["8.7"] = () => { const t = R(1, 3), F = 5 * R(2, 40), p = R(5, 60), x = R(2, 20), T = F + p * x;
    if (t === 1) return mk("Ein klatrepark kostar " + F + " kr i inngang og " + p + " kr per løype. " + nm() + " betalte " + T + " kr. Kor mange løyper (" + X + ") vart det?", F + " + " + p + X + " = " + T, X + " = " + x, xs(x), "x=" + x, "Trekk frå " + F + " og del på " + p + ".", { w: [[rn(T / p), "Hugs inngangen på " + F + " kr."]], steg: [p + "x = " + T + " − " + F + " = " + (T - F), "x = " + (T - F) + " : " + p + " = " + x, sv("x=" + x)] });
    if (t === 2) { const n1 = nm(); return mk(n1 + " har " + F + " kr og sparer " + p + " kr kvar veke. Etter kor mange veker (" + X + ") har " + n1 + " " + T + " kr til saman?", F + " + " + p + X + " = " + T, X + " = " + x, xs(x), "x=" + x, "Trekk frå startbeløpet og del på " + p + ".", { steg: [p + "x = " + (T - F), "x = " + x, sv("x=" + x)] }); }
    return mk("Ein sykkel kan leigast for " + F + " kr pluss " + p + " kr per time. Leiga kosta " + T + " kr. Kor mange timar (" + X + ")?", F + " + " + p + X + " = " + T, X + " = " + x, xs(x), "x=" + x, "Trekk frå " + F + " og del på " + p + ".", { steg: [p + "x = " + (T - F), "x = " + x, sv("x=" + x)] }); };
  GEN7["p.likn.tekst"] = () => { const t = R(1, 3);
    if (t === 1) { const x = R(2, 60), m = R(2, 9), p = R(1, 50); return mk("Eg tenkjer på eit tal. Når eg gongar det med " + m + " og legg til " + p + ", får eg " + (m * x + p) + ". Kva er talet?", m + X + " + " + p + " = " + (m * x + p), String(x), num(x), String(x), "Trekk frå " + p + " og del på " + m + ".", { steg: [m + "x = " + m * x, "x = " + x, sv(String(x))] }); }
    if (t === 2) { const s = R(3, 40), k = R(2, 5), tot = s * (k + 1); return mk("Ein stor fisk veg " + k + " gonger så mykje som ein liten fisk. Til saman veg dei " + tot + " hekto. Kor mykje veg den vesle fisken?", X + " + " + k + X + " = " + tot, s + " hekto", num(s), String(s), (k + 1) + "x = " + tot + ", x = " + s + ".", { steg: [(k + 1) + "x = " + tot, "x = " + s, sv(String(s))] }); }
    const b = R(3, 30), d = R(2, 10), O = 2 * (b + b + d); return mk("Eit rektangel er " + d + " cm lengre enn det er breitt. Omkrinsen er " + O + " cm. Kor breitt er rektangelet?", "2" + X + " + 2(" + X + " + " + d + ") = " + O, b + " cm", num(b), String(b), "4x + " + 2 * d + " = " + O + ", så x = " + b + ".", { steg: ["4x = " + (O - 2 * d), "x = " + b, sv(String(b))] }); };
  return { GEN7 };
})();
export const GEN7 = __trinn7.GEN7;
