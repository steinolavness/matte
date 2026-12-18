// SPDX-License-Identifier: MIT
import * as __hjelp from "./kjerne.js";
// Innhald: js/tasks/nye.js (v6.1), js/tasks/nye-v7.js (PROMPT 2: 34 enkelttypar og 20 samansette typar), js/tasks/trinn7.js (PROMPT 5: trinnvariantar for 7. trinn; v9.0 2b: PARAM7 og utvida variantar)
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
const { R, pick, tilf, gcd, lcm, n, ty, nk, nr, r1, r2, V, X, fr, sup, sq, mk, num, approx, choice, frv, fty, frac, lin, poly, tyPoly, sg, nz, shuffle, tbl, xs, KONTEKST } = __hjelp;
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

/* ---------------------------------------------------------------- v9.1 (4b1): ulikskapar, sentralmål og data (M07-07, M07-08, M07-09) */
const UL_SYM = { "<": "&lt;", ">": "&gt;", "≤": "≤", "≥": "≥" };
const UL_ORD = { "<": "mindre enn", ">": "større enn", "≤": "mindre enn eller lik", "≥": "større enn eller lik" };
const ulikOK = (l, op, r) => op === "<" ? l < r : op === ">" ? l > r : op === "≤" ? l <= r : l >= r;
/** Ulikskapen «a·x ± b ⋈ d». html gir kursiv x og &lt; (for visning i oppgåva), elles vanleg tekst (for svaralternativ). */
function ulikTekst(a, b, op, d, html) { return (a === 1 ? "" : a) + (html ? X : "x") + (b ? (b > 0 ? " + " : " − ") + Math.abs(b) : "") + " " + (html ? UL_SYM[op] : op) + " " + n(d); }
const lista = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " og " + a[a.length - 1];
const sortert = a => a.slice().sort((p, q) => p - q);

S("ulik.test", "h6", "Er talet ei løysing?", 1, false, () => {
  const t = R(1, 4), OPS = ["<", ">", "≤", "≥"];
  if (t === 1) { // Er x = c ei løysing av a·x + b ⋈ d?
    let a, b, c, op, d, v;
    do { a = R(1, 5); b = nz(-9, 9); c = R(1, 9); op = pick(OPS); v = a * c + b; d = v + R(-5, 5); } while (v < 1 || d < 1 || (d === v && (op === "<" || op === ">")));
    const ok = ulikOK(v, op, d), ch = choice(["Ja", "Nei, venstre side blir for stor", "Nei, venstre side blir for liten"], ok ? 0 : (op === "<" || op === "≤") ? 1 : 2);
    return mk("Er " + X + " = " + c + " ei løysing av ulikskapen?", ulikTekst(a, b, op, d, true), ch.a, ch.c, ch.ty,
      "Set inn x = " + c + ": " + (a === 1 ? c : a + " · " + c) + (b ? (b > 0 ? " + " : " − ") + Math.abs(b) : "") + " = " + v + ". " + v + " er " + (ok ? "" : "ikkje ") + UL_ORD[op] + " " + d + ", så svaret er " + (ok ? "ja" : "nei") + ".",
      { h: "Set talet inn i staden for x og rekn ut venstre side. Samanlikn med høgre side." });
  }
  if (t === 2 || t === 4) { // Kva av tala er (ikkje) ei løysing?
    const neg = t === 4, form = R(1, 3), op = pick(OPS), a = form === 3 ? R(2, 5) : R(2, 9), T = form === 2 ? R(a + 4, a + 12) : R(5, 12);
    const d = form === 1 ? T + a : form === 2 ? T - a : a * T, b = form === 1 ? a : form === 2 ? -a : 0, k = form === 3 ? a : 1;
    const lhs = x => k * x + b, strikt = op === "<" || op === ">", opp = op === ">" || op === "≥";
    let ok, bad; // ok: tal som er løysingar, bad: tal som ikkje er det
    if (opp) { ok = strikt ? [T + 1, T + 2, T + 3, T + 4] : [T, T + 1, T + 2, T + 3]; bad = strikt ? [T, T - 1, T - 2] : [T - 1, T - 2, T - 3]; }
    else { ok = strikt ? [T - 1, T - 2, T - 3, T - 4] : [T, T - 1, T - 2, T - 3]; bad = strikt ? [T, T + 1, T + 2] : [T + 1, T + 2, T + 3]; }
    const en = pick(neg ? bad.slice(0, 2) : ok.slice(0, 3)), andre = neg ? shuffle(ok.slice()).slice(0, 3) : shuffle(bad.slice()).slice(0, 3), cand = sortert([en].concat(andre));
    const ch = choice(cand.map(String), cand.indexOf(en)), kv = lhs(en), sant = ulikOK(kv, op, d);
    const rekn = (k === 1 ? en : k + " · " + en) + (b ? (b > 0 ? " + " : " − ") + Math.abs(b) : "") + " = " + kv;
    return mk("Kva av tala " + lista(cand) + " er " + (neg ? "<b>ikkje</b> " : "") + "ei løysing av ulikskapen?", ulikTekst(k, b, op, d, true), ch.a, ch.c, ch.ty,
      "Set inn " + en + ": " + rekn + ". " + kv + " er " + (sant ? "" : "ikkje ") + UL_ORD[op] + " " + d + (neg ? ", så " + en + " er ikkje ei løysing." : ", så " + en + " er ei løysing."),
      { h: "Set inn eitt tal om gongen og sjekk om ulikskapen stemmer. Pass på tala som ligg like ved grensa." });
  }
  // t === 3: Kva ulikskap har x = c som løysing?
  for (let forsok = 0; forsok < 400; forsok++) {
    const c = R(2, 9), spes = [];
    for (let i = 0; i < 4; i++) { const form = R(1, 3), k = form === 3 ? R(2, 5) : 1, b = form === 1 ? R(2, 9) : form === 2 ? -R(1, Math.min(9, c * k - 1)) : 0, v = k * c + b, op = pick(OPS), d = v + R(-3, 3); spes.push({ k, b, op, d, ok: v >= 1 && d >= 1 && ulikOK(v, op, d) }); }
    const tekstar = spes.map(s => ulikTekst(s.k, s.b, s.op, s.d, false));
    if (spes.some(s => s.d < 1) || spes.filter(s => s.ok).length !== 1 || new Set(tekstar).size !== 4) continue;
    const i = spes.findIndex(s => s.ok), s = spes[i], ch = choice(tekstar, i), v = s.k * c + s.b;
    return mk("Kva ulikskap har " + X + " = " + c + " som løysing?", spes.map(z => ulikTekst(z.k, z.b, z.op, z.d, true)).join(",  "), ch.a, ch.c, ch.ty,
      "Set inn x = " + c + " i kvar ulikskap. I den rette blir venstre side " + v + ", og " + v + " er " + UL_ORD[s.op] + " " + s.d + ".",
      { h: "Set inn x = " + c + " i kvar ulikskap, ein om gongen. Berre ein av dei stemmer." });
  }
  throw new Error("ulik.test: fann ikkje eit gyldig sett");
});

S("ulik.tekst", "h6", "Ulikskap frå kvardagen", 2, false, () => {
  const t = R(1, 4), nm = namn();
  if (t === 1) { // p · x ≤ M
    const C = pick([["Ein kinobillett", "billettar", [50, 60, 70, 80, 90, 100]], ["Ei bok", "bøker", [20, 30, 40, 50, 60, 70, 80, 90]], ["Ei pizzaskive", "pizzaskiver", [20, 25, 30, 40]], ["Ein is", "isar", [20, 25, 30, 40, 50]]]);
    const p = pick(C[2]), k = R(3, 12), M = p * k;
    return mk(nm + " har " + nk(M) + " kr. " + C[0] + " kostar " + p + " kr. Kor mange " + C[1] + " rekk pengane til?", "", String(k), num(k), String(k),
      "Ulikskapen er " + p + " · x ≤ " + nk(M) + ", der x er talet på " + C[1] + ". " + nk(M) + " : " + p + " = " + k + ", så x kan vere høgst " + k + ".",
      { h: "Kva er det største talet x slik at prisen for x ikkje blir større enn pengane?", w: [[k + 1, "Då blir prisen større enn pengane."], [k - 1, "Du kan kjøpe éin til."]] });
  }
  if (t === 2) { // w + k · x ≤ M
    let M, w, k, c; do { M = pick([300, 350, 400, 450, 500, 550, 600, 700, 800, 900, 1000]); w = 5 * R(10, 30); k = pick([5, 6, 8, 10, 20, 25, 30, 40, 50]); c = (M - w) / k; } while (!Number.isInteger(c) || c < 3 || c > 15);
    return mk("Ein heis tek maks " + M + " kg. " + nm + " veg " + w + " kg, og kvar kasse veg " + k + " kg. Kor mange kasser kan " + nm + " ta med i heisen?", "", String(c), num(c), String(c),
      "Ulikskapen er " + w + " + " + k + " · x ≤ " + M + ". Trekk frå " + w + ": " + (M - w) + ". Del på " + k + ": " + c + ", så x kan vere høgst " + c + ".",
      { h: "Vekta til " + nm + " tel òg med. Trekk ho frå før du deler.", w: [[Math.floor(M / k), "Vekta til " + nm + " er ikkje med i denne utrekninga."], [c + 1, "Då blir heisen for tung."]] });
  }
  if (t === 3) { // b + m + p · x ≤ M
    const b = 50 * R(2, 16), m = 50 * R(1, 8), p = pick([20, 25, 30, 40, 50, 60]), c = R(5, 15), M = b + m + p * c;
    return mk("Klassen har " + nk(M) + " kr i kassa. Bussen kostar " + b + " kr og maten " + m + " kr. Kvar inngangsbillett kostar " + p + " kr. Kor mange billettar rekk pengane til?", "", String(c), num(c), String(c),
      "Ulikskapen er " + b + " + " + m + " + " + p + " · x ≤ " + nk(M) + ". Etter buss og mat er det " + nk(M - b - m) + " kr att. " + nk(M - b - m) + " : " + p + " = " + c + ".",
      { h: "Trekk frå dei faste utgiftene først. Del det som er att, på prisen for éin billett.", w: [[(M - b) / p, "Maten er ikkje trekt frå."], [c + 1, "Då er det ikkje nok pengar."]] });
  }
  const a = 10 * R(3, 15), b = 5 * R(2, 10), c = R(3, 25), M = a + b * c;
  return mk("Ein taxi tek " + a + " kr i startpris og " + b + " kr per km. " + nm + " har " + M + " kr. Kor mange km kan " + nm + " køyre?", "", String(c), num(c), String(c),
    "Ulikskapen er " + a + " + " + b + " · x ≤ " + M + ". Trekk frå startprisen: " + (M - a) + ". Del på " + b + ": " + c + ", så x kan vere høgst " + c + ".",
    { h: "Startprisen må betalast uansett. Trekk han frå før du deler.", w: [[Math.floor(M / b), "Startprisen er ikkje med i denne utrekninga."], [c + 1, "Då kostar turen meir enn " + nm + " har."]] });
});

S("stat.velsentral", "v4", "Velje sentralmål", 2, false, () => {
  const ALT = ["Gjennomsnitt", "Median", "Typetal", "Variasjonsbreidd"], t = R(1, 3);
  if (t === 1) { // ein ekstremverdi dreg gjennomsnittet opp: median
    const C = pick([["Fem tilsette har desse månadslønningane (tusen kr). Kva sentralmål gir det beste biletet av ei vanleg løn?", 5, 30, 45, 100, 300], ["Fem elevar sendte desse tala på meldingar i går. Kva sentralmål gir det beste biletet av kor mange meldingar ein vanleg elev sender?", 5, 8, 25, 120, 250], ["Sju elevar bruker desse minutta på skulevegen. Kva sentralmål gir det beste biletet av ein vanleg skuleveg?", 7, 5, 15, 60, 120]]);
    const base = []; for (let i = 0; i < C[1] - 1; i++) base.push(R(C[2], C[3])); const ut = R(Math.max(C[4], 3 * Math.max(...base) + 1), Math.max(C[5], 3 * Math.max(...base) + 20)), d = shuffle(base.concat([ut]));
    const sum = d.reduce((x, y) => x + y, 0), md = sortert(d)[(C[1] - 1) / 2], ch = choice(ALT, 1);
    return mk(C[0], d.join(",  "), ch.a, ch.c, ch.ty, "Eitt tal (" + ut + ") er mykje større enn dei andre. Det dreg gjennomsnittet opp til " + nr(sum / C[1], 1) + ". Medianen er " + md + " og viser ein vanleg verdi.",
      { h: "Eitt veldig stort tal kan dra gjennomsnittet langt bort frå dei fleste verdiane." });
  }
  if (t === 2) { // mest vanleg verdi: typetal
    const C = pick([["Ein skobutikk vil kjøpe inn mest av den storleiken som oftast blir selt. Tala er storleikane til dei siste kundane. Kva sentralmål passar best?", [37, 38, 39, 40, 41, 42, 43]], ["Ein butikk for barneklede vil kjøpe inn mest av den storleiken som oftast blir selt. Tala er storleikane til dei siste kundane. Kva sentralmål passar best?", [110, 116, 122, 128, 134, 140, 146, 152]], ["Ein lærar vil vite kva tal på søsken som er vanlegast i klassen. Tala viser kor mange søsken elevane har. Kva sentralmål passar best?", [0, 1, 2, 3, 4, 5]]]);
    const m = pick(C[1]), anna = shuffle(C[1].filter(x => x !== m)), d = []; for (let i = 0; i < 4; i++) d.push(m); for (let i = 0; i < 5; i++) d.push(anna[i % anna.length]);
    const ch = choice(ALT, 2), full = shuffle(d);
    return mk(C[0], full.join(",  "), ch.a, ch.c, ch.ty, "Ein vil vite kva verdi som kjem oftast. " + m + " kjem fire gonger, og det er flest. Det er typetalet.",
      { h: "Spørsmålet gjeld kva verdi som oftast går att, ikkje kva som er i midten." });
  }
  const C = pick([["Fem elevar fekk desse poenga på ei prøve. Du vil ha eit tal som bruker alle verdiane. Kva sentralmål passar best?", 5, 24, 30], ["Tala viser kor mange brød ein bakar laga dei siste seks dagane. Du vil ha eit tal som bruker alle verdiane. Kva sentralmål passar best?", 6, 42, 50], ["Eit lag fekk desse poenga i fem kampar. Du vil ha eit tal som bruker alle verdiane. Kva sentralmål passar best?", 5, 64, 76]]);
  const d = []; for (let i = 0; i < C[1]; i++) d.push(R(C[2], C[3])); const sum = d.reduce((x, y) => x + y, 0), ch = choice(ALT, 0);
  return mk(C[0], d.join(",  "), ch.a, ch.c, ch.ty, "Gjennomsnittet legg saman alle verdiane (" + sum + ") og deler på talet på verdiar (" + C[1] + "). Medianen og typetalet brukar ikkje alle verdiane.",
    { h: "Kva for eit sentralmål tek omsyn til alle verdiane?" });
});

S("stat.sorter", "v4", "Sortere og telje data", 1, false, () => {
  const t = R(1, 4);
  if (t === 1 || t === 2) { // sortere ei liste av tal
    const k = pick([5, 7]), C = pick([["Ola skreiv ned kor mange minutt han trena kvar dag.", 10, 90], ["Ein bakar skreiv ned kor mange brød ho bakte kvar dag.", 20, 80], ["Ei klasse tel kor mange poeng kvar elev fekk på ei prøve.", 5, 40]]), pool = shuffle(Array.from({ length: C[2] - C[1] + 1 }, (_, i) => C[1] + i)).slice(0, k), s = sortert(pool), ctx = C[0];
    if (t === 1) { const md = s[(k - 1) / 2];
      return mk(ctx + " Sorter tala frå minst til størst. Kva tal står i midten?", pool.join(",  "), String(md), num(md), String(md), "Sortert frå minst til størst: " + s.join(", ") + ". Talet i midten er " + md + ".",
        { h: "Set tala i rekkjefølgje først. Då ser du kva tal som står midt i rekka.", w: [[pool[(k - 1) / 2], "Du må sortere tala før du finn talet i midten."]] }); }
    const pl = R(2, 3), svar = s[k - pl];
    return mk(ctx + " Sorter tala frå størst til minst. Kva tal står på plass nummer " + pl + "?", pool.join(",  "), String(svar), num(svar), String(svar), "Sortert frå størst til minst: " + s.slice().reverse().join(", ") + ". Plass nummer " + pl + " er " + svar + ".",
      { h: "Start med det største talet på plass nummer 1 og tel deg nedover lista.", w: [[pool[pl - 1], "Du må sortere tala før du finn plassen."], [s[pl - 1], "Det er plass nummer " + pl + " frå den minste enden."]] });
  }
  const C = pick([["Frukt", ["Eple", "Banan", "Pære", "Appelsin"]], ["Idrett", ["Fotball", "Handball", "Ski", "Symjing"]], ["Kjæledyr", ["Hund", "Katt", "Kanin", "Fisk"]], ["Fag", ["Matte", "Norsk", "Gym", "Musikk"]]]);
  const r = pick([3, 4]), kat = shuffle(C[1].slice()).slice(0, r); let tal; do { tal = []; for (let i = 0; i < r; i++) tal.push(R(2, 7)); } while (new Set(tal).size < 2);
  const tab = tbl([C[0], "Tal elevar"], kat.map((k, i) => [k, tal[i]])), sum = tal.reduce((x, y) => x + y, 0);
  if (t === 3) return mk("Tabellen viser kva elevane i ei klasse svarte. Kor mange elevar svarte til saman?", tab, String(sum), num(sum), String(sum), tal.join(" + ") + " = " + sum + ".",
    { h: "Legg saman tala i alle radene.", w: [[sum - tal[r - 1], "Du har ikkje teke med alle radene."]] });
  let i = R(0, r - 1), j; do { j = R(0, r - 1); } while (j === i || tal[j] === tal[i]); if (tal[i] < tal[j]) { const z = i; i = j; j = z; } const df = tal[i] - tal[j];
  return mk("Tabellen viser kva elevane i ei klasse svarte. Kor mange fleire valde " + kat[i] + " enn " + kat[j] + "?", tab, String(df), num(df), String(df), tal[i] + " − " + tal[j] + " = " + df + ".",
    { h: "Les av begge tala i tabellen og finn differansen.", w: [[tal[i] + tal[j], "Du har lagt saman. Du skal finne kor mange fleire."]] });
});

S("stat.framstilling", "v4", "Velje framstilling", 2, false, () => {
  const t = R(1, 4), FR = ["Søylediagram", "Linjediagram", "Sektordiagram"];
  const tidTab = () => { const C = pick([["Tabellen viser temperaturen ute kvar time.", "Klokka", "Temperatur (°C)", () => R(6, 10), 2, 14], ["Tabellen viser vekta til ein kattunge kvar veke.", "Veke", "Vekt (g)", () => 1, 120, 250], ["Tabellen viser kor mange som bur i ei bygd.", "År", "Innbyggjarar", () => R(2000, 2010), 300, 900]]);
    const r = 4, s0 = C[3](), steg = C[0].indexOf("bygd") >= 0 ? 5 : 1; let v = R(C[4], C[5]); const rad = []; for (let i = 0; i < r; i++) { rad.push([s0 + i * steg, v]); v += C[0].indexOf("temperaturen") >= 0 ? R(1, 3) : C[0].indexOf("kattunge") >= 0 ? R(40, 90) : R(20, 60); }
    return { ctx: C[0], tab: tbl([C[1], C[2]], rad) }; };
  const delTab = () => { const C = pick([["Tabellen viser korleis elevane kjem seg til skulen.", "Måte", ["Buss", "Sykkel", "Gå", "Bil"]], ["Tabellen viser kva elevane et til lunsj.", "Lunsj", ["Matpakke", "Skulemat", "Kantine", "Ingenting"]], ["Tabellen viser kva elevane gjer etter skulen.", "Aktivitet", ["Trening", "Lekser", "Spel", "Venner"]]]);
    const r = pick([3, 4]), kat = shuffle(C[2].slice()).slice(0, r), del = new Array(r).fill(1); for (let i = r; i < 20; i++) del[R(0, r - 1)]++; return { ctx: C[0], tab: tbl([C[1], "Prosent"], kat.map((k, i) => [k, del[i] * 5])) }; };
  const samTab = () => { const C = pick([["Tabellen viser kor mange bøker fire grupper har lese.", "Gruppe", ["Gruppe A", "Gruppe B", "Gruppe C", "Gruppe D"], "Bøker"], ["Tabellen viser kor mange poeng fire lag fekk.", "Lag", ["Rakettane", "Ørnane", "Bjørnane", "Ulvane"], "Poeng"], ["Tabellen viser kor mange elevar som deltok på kvar aktivitet.", "Aktivitet", ["Fotball", "Dans", "Ski", "Symjing"], "Tal elevar"]]);
    return { ctx: C[0], tab: tbl([C[1], C[3]], C[2].map(k => [k, R(8, 60)])) }; };
  if (t === 1) { const x = tidTab(), ch = choice(FR, 1); return mk(x.ctx + " Du vil vise utviklinga over tid. Kva framstilling passar best?", x.tab, ch.a, ch.c, ch.ty, "Tala er målte etter kvarandre i tid. Eit linjediagram viser utviklinga over tid best.", { h: "Tenk på kva du vil at lesaren skal sjå: utvikling, delar av ein heilskap eller samanlikning." }); }
  if (t === 2) { const x = delTab(), ch = choice(FR, 2); return mk(x.ctx + " Du vil vise kor stor del kvar gruppe utgjer av klassen. Kva framstilling passar best?", x.tab, ch.a, ch.c, ch.ty, "Prosentane utgjer til saman 100 %, så kvar gruppe er ein del av ein heilskap. Eit sektordiagram viser delane best.", { h: "Legg saman prosentane. Utgjer dei ein heilskap?" }); }
  if (t === 3) { const x = samTab(), ch = choice(FR, 0); return mk(x.ctx + " Du vil samanlikne storleiken på kategoriane. Kva framstilling passar best?", x.tab, ch.a, ch.c, ch.ty, "Kategoriane skal samanliknast med kvarandre. Eit søylediagram viser kven som har mest og minst.", { h: "Tenk på kva du vil at lesaren skal sjå: utvikling, delar av ein heilskap eller samanlikning." }); }
  const k = R(0, 2), x = k === 0 ? samTab() : k === 1 ? tidTab() : delTab(), nm = ["søylediagram", "linjediagram", "sektordiagram"][k];
  const GR = ["Ein vil samanlikne kategoriar", "Ein vil vise utvikling over tid", "Ein vil vise delar av ein heilskap", "Diagram er alltid best"], ch = choice(GR, k === 0 ? 0 : k === 1 ? 1 : 2);
  return mk(x.ctx + " Ein elev har vist tala i eit " + nm + ". Kva er grunnen til at det passar?", x.tab, ch.a, ch.c, ch.ty, "Eit " + nm + " passar når " + (k === 0 ? "kategoriar skal samanliknast." : k === 1 ? "ein vil vise utvikling over tid." : "kategoriane er delar av ein heilskap."), { h: "Sjå på kva tala i tabellen står for, og kva ein vil vise med diagrammet." });
});

/* ---------------------------------------------------------------- v9.1 (4b2): overslag, vurdering og programmering med data (M07-10, M07-11) */
const kroner = x => nk(x) + " kr";
const rundTi = x => Math.round(x / 10 + 1e-9) * 10;
const parn = x => x < 0 ? "(" + n(x) + ")" : n(x);
const storBokstav = s => s.charAt(0).toUpperCase() + s.slice(1);
/** Fleirval med eitt rett og tre ulike feil. kand er moglege feil; ugyldige og like blir hoppa over. */
function talVal(rett, kand, fmt) {
  const brukt = new Set([rett]), feil = [];
  shuffle(kand.slice()).forEach(v => { if (feil.length < 3 && Number.isInteger(v) && v > 0 && !brukt.has(v)) { brukt.add(v); feil.push(v); } });
  return choice([rett].concat(feil).map(fmt), 0);
}
const VARER = [["ei bok", "ein penn"], ["ei flaske saft", "ei pakke kjeks"], ["ein is", "ei brus"], ["ei vaffel", "ein kakao"], ["ein ball", "ei vassflaske"], ["ei kake", "ein baguett"]];
const DYRE = ["ei jakke", "eit par sko", "ein sekk", "ein sykkelhjelm", "ei regnbukse", "eit par hanskar"];
const STYKK = [["ei pakke", "pakkar"], ["ei flaske", "flasker"], ["ei bok", "bøker"], ["ei kake", "kaker"], ["ein is", "isar"], ["ein boks", "boksar"], ["ein penn", "pennar"], ["ein baguett", "baguettar"]];
/** Venneleg pris: eit rundt tal pluss eller minus eit lite tal, slik at overslaget er eintydig. */
const venneleg = (rund, d) => rund + (tilf() < 0.5 ? -1 : 1) * R(1, d);

S("oko.overslag", "h1", "Overslag i butikken", 1, false, () => {
  const t = pick([0, 0, 1, 1, 2, 2, 3, 3, 4]), nm = namn();
  if (t === 0) { // avrunde éin pris
    const tre = tilf() < 0.5, m = R(2, 9), x = venneleg((tre ? 100 : 10) * m, 4), e = tre ? 100 : 10, est = e * m, v = tre ? pick(DYRE) : pick(VARER)[0];
    const ch = talVal(est, [est + e, est - e, est * 10, est / 10, est + 2 * e], kroner);
    return mk(nm + " ser " + v + " til " + nk(x) + " kr. Kva er det beste overslaget for prisen?", "", ch.a, ch.c, ch.ty,
      nk(x) + " kr er nær " + nk(est) + " kr. Eit overslag bruker eit enkelt tal i nærleiken, så det beste overslaget er " + nk(est) + " kr.",
      { h: "Finn det runde talet som ligg nærast prisen." });
  }
  if (t === 1) { // to varer: legg saman overslag
    const ma = R(2, 9), mb = R(2, 9), a = venneleg(10 * ma, 4), b = venneleg(10 * mb, 4), est = 10 * (ma + mb), ex = a + b, V = pick(VARER), fl = Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10;
    const ch = talVal(est, [est - 20, est + 20, est * 10, est / 10, fl, est + 30].filter(c => Math.abs(c - ex) > Math.abs(est - ex)), kroner);
    return mk(nm + " kjøper " + V[0] + " til " + nk(a) + " kr og " + V[1] + " til " + nk(b) + " kr. Kva er det beste overslaget for prisen til saman?", "", ch.a, ch.c, ch.ty,
      "Rund kvar pris til næraste tiar: " + nk(a) + " ≈ " + 10 * ma + " og " + nk(b) + " ≈ " + 10 * mb + ". Overslag: " + 10 * ma + " + " + 10 * mb + " = " + nk(est) + " kr. Nøyaktig svar er " + nk(ex) + " kr.",
      { h: "Rund begge prisane til næraste tiar før du legg saman." });
  }
  if (t === 2) { // pris per stykk gonger tal
    const m = R(2, 9), k = R(3, 9), desim = tilf() < 0.4, p = desim ? 10 * m - 0.1 : venneleg(10 * m, 3), est = 10 * m * k, ex = p * k, S0 = pick(STYKK), pv = desim ? nr(p, 2) : nk(p);
    const ch = talVal(est, [est - 10 * k, est + 10 * k, est * 10, est / 10, est + 20 * k].filter(c => Math.abs(c - ex) > Math.abs(est - ex)), kroner);
    return mk(storBokstav(S0[0]) + " kostar " + pv + " kr. Kva er det beste overslaget for prisen på " + k + " " + S0[1] + "?", "", ch.a, ch.c, ch.ty,
      pv + " kr er nær " + 10 * m + " kr. Overslag: " + k + " · " + 10 * m + " = " + nk(est) + " kr. Nøyaktig svar er " + (Number.isInteger(ex) ? nk(ex) : nr(ex, 2)) + " kr.",
      { h: "Rund prisen for éin til eit rundt tal. Gong så med talet på varer." });
  }
  if (t === 3) { // har eg nok pengar?
    const m = R(2, 10), k = R(3, 9), d = R(1, 3), p = 10 * m - d, est = 10 * m * k, ex = p * k, ja = tilf() < 0.5, P = ja ? est + 10 * R(0, 4) : Math.floor((ex - 1) / 10) * 10, S0 = pick(STYKK);
    const tot = [est - 10 * k, est + 10 * k, est * 10, est / 10].filter(c => c > 0 && Math.abs(c - ex) > Math.abs(est - ex));
    const verd = T => (T <= P ? "Ja, det kostar om lag " + kroner(T) + ", og du har nok" : "Nei, det kostar om lag " + kroner(T) + ", og du har ikkje nok");
    const ch = choice([est].concat(shuffle(tot.slice()).slice(0, 3)).map(verd), 0);
    return mk("Du har " + nk(P) + " kr og vil kjøpe " + k + " " + S0[1] + " til " + p + " kr stykket. Gjer eit overslag. Har du nok pengar?", "", ch.a, ch.c, ch.ty,
      "Rund prisen til " + 10 * m + " kr. Overslag: " + k + " · " + 10 * m + " = " + nk(est) + " kr. " + nk(est) + " kr er " + (ja ? "ikkje meir enn " : "meir enn ") + nk(P) + " kr, så du har " + (ja ? "" : "ikkje ") + "nok.",
      { h: "Gjer eit overslag med rundt tal. Samanlikn med pengane du har." });
  }
  // t === 4: kor mykje meir
  const tre = tilf() < 0.5, e = tre ? 100 : 10, mb = R(2, 6), ma = mb + R(1, Math.min(4, 9 - mb)), a = venneleg(e * ma, tre ? 3 : 2), b = venneleg(e * mb, tre ? 3 : 2), est = e * (ma - mb), ex = a - b, pr = tre ? pick([["jakka", "regnbuksa"], ["sekken", "hjelmen"], ["skiene", "stavane"], ["sykkelen", "lykta"]]) : pick([["boka", "pennen"], ["ballen", "hårbandet"], ["kaka", "kjeksen"], ["isen", "brusen"]]);
  const ch = talVal(est, [est + e, est - e, e * (ma + mb), est * 10].filter(c => Math.abs(c - ex) > Math.abs(est - ex)), kroner);
  return mk(storBokstav(pr[0]) + " kostar " + nk(a) + " kr og " + pr[1] + " kostar " + nk(b) + " kr. Kva er det beste overslaget for kor mykje meir " + pr[0] + " kostar?", "", ch.a, ch.c, ch.ty,
    nk(a) + " ≈ " + nk(e * ma) + " og " + nk(b) + " ≈ " + nk(e * mb) + ". Overslag: " + nk(e * ma) + " − " + nk(e * mb) + " = " + nk(est) + " kr. Nøyaktig skilnad er " + nk(ex) + " kr.",
    { h: "Rund begge prisane til eit rundt tal. Trekk så frå." });
});

S("oko.vurder", "h1", "Er løysinga rimeleg?", 2, false, () => {
  const t = pick([1, 1, 2, 3, 3, 4]), nm = namn(), S0 = pick(STYKK);
  if (t === 1) { // er svaret rimeleg?
    const kind = pick(["ok", "lite", "stort"]), m = R(3, 9), k = kind === "lite" ? R(5, 9) : R(4, 9), p = venneleg(10 * m, 3), E = 10 * m * k, X = p * k;
    const T = kind === "ok" ? X : kind === "lite" ? pick([X - 3 * p, Math.round(X / 10)]) : pick([X * 10, X + 5 * p]);
    const alt = x => (x[0] === "ok" ? "Ja, svaret er rimeleg" : "Nei, svaret er for " + x[0] + ". Overslaget er om lag " + kroner(x[1]));
    const E2 = 10 * (m - 1) * k, rett = kind === "ok" ? ["ok"] : [kind, E];
    const andre = [["ok"], ["lite", E], ["stort", E], [kind === "ok" ? "lite" : kind, E2]].filter(x => alt(x) !== alt(rett)), feil = [], sett = new Set();
    andre.forEach(x => { if (!sett.has(alt(x)) && feil.length < 3) { sett.add(alt(x)); feil.push(x); } });
    const ch = choice([rett].concat(feil).map(alt), 0);
    return mk(nm + " seier at " + k + " " + S0[1] + " til " + p + " kr stykket kostar " + nk(T) + " kr. Er det rimeleg?", "", ch.a, ch.c, ch.ty,
      "Overslag: " + k + " · " + 10 * m + " = " + nk(E) + " kr. " + nk(T) + " kr er " + (kind === "ok" ? "nær overslaget, så svaret er rimeleg." : kind === "lite" ? "mykje mindre enn overslaget, så svaret er for lite." : "mykje større enn overslaget, så svaret er for stort."),
      { h: "Gjer først eit overslag med rundt tal. Samanlikn det med svaret til " + nm + "." });
  }
  if (t === 2) { // stemmer påstanden? Nøyaktig utrekning i hovudet
    const dobbel = tilf() < 0.35, k1 = R(2, 8), p1 = pick([12, 15, 20, 25, 30, 40, 50]), k2 = R(2, 5), p2 = pick([10, 20, 25, 30, 40]), X = dobbel ? k1 * p1 + k2 * p2 : k1 * p1, ja = tilf() < 0.5, P = ja ? X + 10 * R(0, 4) : X - 10 * R(1, Math.min(3, Math.floor((X - 1) / 10)));
    const rest = dobbel ? [k1 * p1, X + p2, X - p2, X + 10, k1 * p1 + p2] : [X - p1, X + p1, X + 2 * p1, X + 10, X - 10], S1 = pick(STYKK), S2 = pick(STYKK.filter(s => s[1] !== S1[1]));
    const verd = T => (T <= P ? "Ja, det kostar " + kroner(T) + ", og pengane rekk" : "Nei, det kostar " + kroner(T) + ", og pengane rekk ikkje");
    const feil = []; rest.forEach(x => { if (x > 0 && x !== X && feil.length < 3 && feil.indexOf(x) < 0) feil.push(x); });
    const ch = choice([X].concat(feil).map(verd), 0);
    const tekst = dobbel ? nm + " har " + nk(P) + " kr og kjøper " + k1 + " " + S1[1] + " til " + p1 + " kr stykket og " + k2 + " " + S2[1] + " til " + p2 + " kr stykket. " + nm + " seier at pengane rekk. Stemmer det?"
      : nm + " har " + nk(P) + " kr og kjøper " + k1 + " " + S1[1] + " til " + p1 + " kr stykket. " + nm + " seier at pengane rekk. Stemmer det?";
    return mk(tekst, "", ch.a, ch.c, ch.ty,
      (dobbel ? k1 + " · " + p1 + " + " + k2 + " · " + p2 + " = " + k1 * p1 + " + " + k2 * p2 + " = " + nk(X) : k1 + " · " + p1 + " = " + nk(X)) + " kr. " + nk(X) + " kr er " + (ja ? "ikkje meir enn " : "meir enn ") + nk(P) + " kr, så pengane " + (ja ? "rekk." : "rekk ikkje."),
      { h: "Rekn ut kor mykje det kostar til saman. Samanlikn med pengane." });
  }
  if (t === 3) { // kva var feilen?
    let k, p, X, kind, C; const reg = (k, p, X) => ({ sum: k + p, gloymd: X - p, ti: X / 10, ekstra: X + p });
    do { k = R(3, 9); p = pick([20, 25, 30, 40, 50, 60, 75, 80, 90]); X = k * p; kind = pick(["sum", "gloymd", "ti", "ekstra"]); C = reg(k, p, X)[kind]; }
    while (!Number.isInteger(C) || C <= 0 || Object.keys(reg(k, p, X)).filter(x => reg(k, p, X)[x] === C).length !== 1);
    const BESK = { sum: "Ein la saman i staden for å gonge", gloymd: "Ein gløymde å rekne med éin vare", ti: "Ein rekna ti gonger for lite", ekstra: "Ein rekna med éin vare for mykje" };
    const alle = shuffle(Object.keys(BESK)), ch = choice(alle.map(x => BESK[x]), alle.indexOf(kind));
    return mk(nm + " kjøper " + k + " " + S0[1] + " til " + p + " kr stykket. " + nm + " seier at det kostar " + nk(C) + " kr. Kva er mest sannsynleg feilen?", "", ch.a, ch.c, ch.ty,
      "Rett svar er " + k + " · " + p + " = " + nk(X) + " kr. " + nk(C) + " kr får ein " + ({ sum: "ved å leggje saman: " + k + " + " + p, gloymd: "ved å gonge med éin for lite: " + (k - 1) + " · " + p, ti: "ved å dele " + nk(X) + " på 10", ekstra: "ved å leggje til éin vare: " + nk(X) + " + " + p })[kind] + " = " + nk(C) + ".",
      { h: "Rekn ut rett pris først. Sjå korleis svaret til " + nm + " kan ha oppstått." });
  }
  // t === 4: kva er ein rimeleg totalpris?
  const m = R(2, 9), k = R(3, 9), p = venneleg(10 * m, 3), E = 10 * m * k, ex = p * k, ch = talVal(E, [E / 10, E * 10, E * 100, E / 100], kroner);
  return mk(nm + " kjøper " + k + " " + S0[1] + " til " + p + " kr stykket. Kva er den mest rimelege totalprisen?", "", ch.a, ch.c, ch.ty,
    "Overslag: " + k + " · " + 10 * m + " = " + nk(E) + " kr. Det er det einaste svaret som ligg nær " + nk(ex) + " kr.",
    { h: "Gjer eit raskt overslag, og sjå kva svar som har rett storleik." });
});

S("oko.tilbod7", "h1", "Kva tilbod lønner seg?", 2, false, () => {
  const t = pick([1, 1, 2, 3]), L = ["A", "B", "C"];
  const val = (prefiks, k, siste) => choice(L.map(l => prefiks + " " + l).concat([siste]), k);
  if (t === 1) { // pris per stykk
    let u; do { u = [R(12, 48), R(12, 48), R(12, 48)]; } while (new Set(u).size < 3);
    const pakke = L.map(() => tilf() < 0.6); if (!pakke.some(x => x)) pakke[R(0, 2)] = true;
    const nn = pakke.map(x => x ? R(2, 6) : 1), best = u.indexOf(Math.min(...u));
    const rader = L.map((l, i) => [l, pakke[i] ? nn[i] + " for " + nk(nn[i] * u[i]) + " kr" : nk(u[i]) + " kr stykket"]), ch = val("Tilbod", best, "Alle tre kostar det same per stykke");
    return mk("Kva tilbod er billegast per stykke?", tbl(["Tilbod", "Pris"], rader), ch.a, ch.c, ch.ty,
      L.map((l, i) => l + ": " + (pakke[i] ? nk(nn[i] * u[i]) + " : " + nn[i] + " = " + u[i] + " kr per stykke" : u[i] + " kr per stykke")).join(". ") + ". Billegast er tilbod " + L[best] + ".",
      { h: "Rekn ut kva eitt stykke kostar i kvart tilbod." });
  }
  if (t === 2) { // pris per liter eller kilo
    const V = pick([["juice", "liter"], ["mjølk", "liter"], ["ris", "kilo"], ["epler", "kilo"], ["brus", "liter"]]); let u, a;
    do { u = [R(10, 30), R(10, 30), R(10, 30)]; a = shuffle([1, 2, 3, 4, 5]).slice(0, 3); } while (new Set(u).size < 3);
    const best = u.indexOf(Math.min(...u)), rader = L.map((l, i) => [l, a[i] + " " + V[1] + " til " + nk(a[i] * u[i]) + " kr"]), ch = val("Pakke", best, "Alle tre kostar det same per " + V[1]);
    return mk("Du skal kjøpe " + V[0] + ". Kva pakke er billegast per " + V[1] + "?", tbl(["Pakke", "Pris"], rader), ch.a, ch.c, ch.ty,
      L.map((l, i) => l + ": " + (a[i] > 1 ? nk(a[i] * u[i]) + " : " + a[i] + " = " : "") + u[i] + " kr per " + V[1]).join(". ") + ". Billegast er pakke " + L[best] + ".",
      { h: "Finn prisen for éin " + V[1] + " i kvar pakke." });
  }
  // t === 3: rabatt eller avslag
  const pr = pick([10, 20, 25, 50]), d = 100 / pr, P = 20 * R(8, 40), A = P / d; let x, y;
  do { x = A + R(-8, 8); y = A + R(-8, 8); } while (x < 5 || y < 5 || x === A || y === A || x === y);
  const bel = [A, x, y], best = bel.indexOf(Math.max(...bel)), ch = val("Tilbod", best, "Alle tre gir like mykje avslag");
  return mk("Ei jakke kostar " + nk(P) + " kr. Kva tilbod gir mest avslag?", tbl(["Tilbod", "Avslag"], [["A", pr + " % rabatt"], ["B", nk(x) + " kr avslag"], ["C", nk(y) + " kr avslag"]]), ch.a, ch.c, ch.ty,
    pr + " % av " + nk(P) + " kr er " + nk(P) + " : " + d + " = " + nk(A) + " kr. A gir " + nk(A) + " kr, B gir " + nk(x) + " kr og C gir " + nk(y) + " kr. Mest avslag gir tilbod " + L[best] + ".",
    { h: "Rekn ut kor mange kroner prosentrabatten er. Samanlikn kronebeløpa." });
});

/* ---- programmering med data: korte program med lister, for, if og print ---- */
const pyListe = (v, a) => v + " = [" + a.map(x => typeof x === "string" ? '"' + x + '"' : String(x)).join(", ") + "]";
const sumA = a => a.reduce((x, y) => x + y, 0);

S("prog7.sum", "v8", "Summere ei liste", 2, false, () => {
  const t = pick([1, 1, 2, 3, 3]), K = pick([["temp", "t", -8, 12], ["pris", "p", 5, 60], ["poeng", "p", 1, 9], ["minutt", "m", 10, 90], ["sal", "x", 3, 40]]);
  const L = t === 2 ? R(2, 3) : R(2, 4), a = []; for (let i = 0; i < L; i++) { let v; do { v = R(K[2], K[3]); } while (v === 0); a.push(v); }
  const s0 = t === 2 ? pick([5, 10, 20, 25, 50]) : 0, sum = s0 + sumA(a), last = a[L - 1];
  const kode = [pyListe(K[0], a), "s = " + s0, "for " + K[1] + " in " + K[0] + ":", "    s = s + " + K[1]].concat(t === 3 ? ["    print(s)"] : ["print(s)"]).join("\n");
  let run = s0; const steg = ["s = " + s0]; a.forEach(x => { steg.push("s = " + n(run) + " + " + parn(x) + " = " + n(run + x)); run += x; }); steg.push(sv(String(sum)));
  const w = []; if (a.some(x => x < 0)) w.push([sumA(a.map(Math.abs)) + s0, "Du har rekna minus som pluss. Pass på forteikna."]);
  w.push([sum - last, "Løkka går gjennom alle tala, òg det siste."], [last, "Programmet skriv ut summen s, ikkje det siste talet i lista."]);
  if (t === 2) w.unshift([sum - s0, "Startverdien s = " + s0 + " er med i summen."]); if (t === 3) w.push([a[0], "Det er den første verdien programmet skriv ut. Du skal ha den siste."]);
  const q = t === 3 ? "Programmet skriv ut ein verdi for kvar runde i løkka. Kva er det siste programmet skriv ut?" : "Kva skriv programmet ut?";
  const hint = t === 1 ? "Følg s gjennom løkka: kva er s etter kvar runde?" : t === 2 ? "Sjå kva s er før løkka byrjar. Det talet er med i summen." : "print står inni løkka, så programmet skriv ut ein verdi kvar runde. Sjå på den siste.";
  const delsum = steg.slice(1, -1).map(x => x.split("= ").pop()).join(", ");
  const how = t === 3 ? "print(s) står inni løkka. Verdiane som blir skrivne ut, er " + delsum + ". Den siste er " + n(sum) + "." : "s startar på " + s0 + ". Kvar runde legg til eitt tal frå lista. Verdiane av s blir " + delsum + ".";
  return mk(q, "", n(sum), num(sum), String(sum), how, { code: kode, h: hint, w, steg });
});

S("prog7.tel", "v8", "Telje i ei liste", 2, false, () => {
  const t = pick([1, 2, 3, 4]);
  if (t === 1) { // tel eit ord
    const P = pick([["ja", "nei", "val"], ["på", "av", "lys"], ["A", "B", "val"]]), k = R(1, 3), mal = pick([P[0], P[1]]), anna = mal === P[0] ? P[1] : P[0];
    let L = R(4, 5), a, pos; const bygg = () => { pos = shuffle(Array.from({ length: L }, (_, i) => i)).slice(0, k); a = Array.from({ length: L }, (_, i) => pos.indexOf(i) >= 0 ? mal : anna); }; bygg(); if (pyListe(P[2], a).length > 33) { L = 4; bygg(); }
    const kode = [pyListe(P[2], a), "n = 0", "for s in " + P[2] + ":", '    if s == "' + mal + '":', "        n = n + 1", "print(n)"].join("\n");
    return mk("Kva skriv programmet ut?", "", String(k), num(k), String(k), "Programmet tel kor mange gonger lista har «" + mal + "». Det er " + k + " gonger, så n blir " + k + ".",
      { code: kode, h: "Gå gjennom lista og tel berre dei elementa som er lik ordet i if-setninga.", w: [[L, "Programmet tel berre «" + mal + "», ikkje alle svara."], [L - k, "Du har telt «" + anna + "». Programmet tel «" + mal + "»."], [k + 1, "Tel éin gong for kvart «" + mal + "»."]], steg: ["n = 0"].concat(Array.from({ length: k }, (_, i) => "n = " + (i + 1)), [sv(String(k))]) });
  }
  const K = pick([["poeng", "p"], ["minutt", "m"], ["alder", "a"], ["pris", "p"], ["tid", "t"]]), grense = pick([10, 15, 20, 25, 30, 40, 50]), L = R(5, 6), k = R(1, 3), t4 = t === 4;
  const lik = t === 2 && tilf() < 0.4, lo = Math.max(2, Math.floor(grense / 3)), hi = grense * 2 - 1;
  const over = m => Array.from({ length: m }, () => R(grense + 1, hi)), under = m => Array.from({ length: m }, () => R(lo, grense - 1));
  const tilfelle = t4 ? under(k) : over(k), andre = t4 ? over(L - k) : under(L - k); if (lik) tilfelle[0] = grense;
  const a = shuffle(tilfelle.concat(andre)), kT = tilfelle.length, op = t4 ? "<" : lik ? ">=" : ">";
  const kode0 = [pyListe(K[0], a), (t === 3 ? "s" : "n") + " = 0", "for " + K[1] + " in " + K[0] + ":", "    if " + K[1] + " " + op + " " + grense + ":", "        " + (t === 3 ? "s = s + " + K[1] : "n = n + 1"), "print(" + (t === 3 ? "s" : "n") + ")"].join("\n");
  if (t === 3) { const sum = sumA(tilfelle), steg = ["s = 0"]; let run = 0; tilfelle.forEach(x => { steg.push("s = " + run + " + " + x + " = " + (run + x)); run += x; }); steg.push(sv(String(sum)));
    return mk("Kva skriv programmet ut?", "", String(sum), num(sum), String(sum), (tilfelle.length === 1 ? "Berre " + tilfelle[0] + " er " + (lik ? "minst " : "over ") + grense + ", så s blir " + sum + "." : "Berre tal over " + grense + " blir lagde til: " + tilfelle.join(" + ") + " = " + sum + "."),
      { code: kode0, h: "Sjå på if-setninga. Berre tal som oppfyller vilkåret blir lagde til s.", w: [[sumA(a), "Programmet legg berre saman tala over " + grense + "."], [kT, "Det er talet på tal over " + grense + ". Programmet legg saman tala."], [sumA(andre), "Du har lagt saman tala under " + grense + "."]], steg }); }
  const q = t4 ? "Ola endra > til < i programmet. Kva skriv programmet ut no?" : "Kva skriv programmet ut?";
  const how = t4 ? "Programmet tel no tala som er mindre enn " + grense + ". Det er " + kT + " tal, så n blir " + kT + "." : "Programmet tel tala som er " + (lik ? "minst " : "større enn ") + grense + ". Det er " + kT + " tal, så n blir " + kT + ".";
  const w = t4 ? [[andre.length, "Du har telt tala som er større enn " + grense + ". Programmet tel no dei som er mindre."], [L, "Programmet tel berre tala som oppfyller vilkåret."]] : [[andre.length, "Du har telt tala under " + grense + ". Programmet tel dei over."], [L, "Programmet tel berre tala som oppfyller vilkåret."]];
  if (lik) w.unshift([kT - 1, "Talet " + grense + " er lik grensa. Med >= blir det òg talt."]); else if (!t4) w.push([kT + 1, "Tal som er lik grensa blir ikkje talde med >."]);
  return mk(q, "", String(kT), num(kT), String(kT), how, { code: kode0, h: t4 ? "Sjå på samanlikningstegnet. Kva tyder < i if-setninga?" : "Gå gjennom lista. Tel berre dei tala som oppfyller vilkåret.", w, steg: ["n = 0"].concat(Array.from({ length: kT }, (_, i) => "n = " + (i + 1)), [sv(String(kT))]) });
});

S("prog7.storst", "v8", "Største verdi i ein tabell", 2, false, () => {
  const t = pick([1, 1, 2, 3, 4, 5, 5]), K = pick([["sal", "x", "salet per dag"], ["poeng", "x", "poenga per dag"], ["hopp", "x", "hopplengd per dag (cm)"], ["tid", "x", "tida per dag (min)"], ["pris", "x", "prisen per dag (kr)"]]);
  const lista = (len, lo, hi) => { const a = new Set(); while (a.size < len) a.add(R(lo, hi)); return shuffle(Array.from(a)); };
  const forste = a => a[0], sorterte = a => a.slice().sort((x, y) => x - y);
  if (t === 1 || t === 3) { // størst; t = 3: < i staden for >
    const a = lista(R(4, 5), t === 3 ? 8 : 5, 95), s = sorterte(a), mx = s[s.length - 1], mn = s[0], svar = t === 3 ? mn : mx;
    const kode = [pyListe(K[0], a), "storst = " + K[0] + "[0]", "for x in " + K[0] + ":", "    if x " + (t === 3 ? "<" : ">") + " storst:", "        storst = x", "print(storst)"].join("\n");
    let run = a[0]; const stg = [a[0]]; a.forEach(x => { if (t === 3 ? x < run : x > run) run = x; stg.push(run); });
    return mk(t === 3 ? "Programmet skulle finne største verdi, men nokon har skrive < i staden for >. Kva skriv det ut?" : "Kva skriv programmet ut?", "", String(svar), num(svar), String(svar),
      "storst startar på " + a[0] + " og blir endra berre når x " + (t === 3 ? "er mindre" : "er større") + ". Verdiane blir " + stg.slice(1).join(" → ") + ". Svaret er " + svar + ".",
      { code: kode, h: t === 3 ? "Sjå på samanlikninga. Kva tyder < her?" : "Sjå kva storst er etter kvar runde. Han blir endra berre når x er større.", w: t === 3 ? [[mx, "Det er den største verdien. Med < finn programmet den minste."], [a[0], "Programmet endrar storst når det finst ein mindre verdi."], [a[a.length - 1], "Siste verdi er ikkje alltid den minste."]] : [[a[0], "Programmet startar med første verdi, men endrar han når det finst ein større."], [a[a.length - 1], "Siste verdi er ikkje alltid den største."], [s[s.length - 2], "Det er den nest største verdien."]], steg: ["storst = " + a[0]].concat(stg.slice(1).map(v => "storst = " + v), [sv(String(svar))]) });
  }
  if (t === 2) { // minst
    const a = lista(R(4, 5), 5, 95), s = sorterte(a), mn = s[0], mx = s[s.length - 1];
    const kode = [pyListe(K[0], a), "minst = " + K[0] + "[0]", "for x in " + K[0] + ":", "    if x < minst:", "        minst = x", "print(minst)"].join("\n");
    return mk("Kva skriv programmet ut?", "", String(mn), num(mn), String(mn), "minst startar på " + a[0] + " og blir endra når x er mindre. Den minste verdien i lista er " + mn + ".",
      { code: kode, h: "Programmet held fast på den minste verdien så langt.", w: [[mx, "Det er den største verdien. Programmet finn den minste."], [a[0], "Programmet startar med første verdi, men endrar han når det finst ein mindre."], [a[a.length - 1], "Siste verdi er ikkje alltid den minste."]], steg: ["minst = " + a[0], "Den minste verdien er " + mn, sv(String(mn))] });
  }
  if (t === 4) { // tabell og program
    const dagar = pick([["Mån", "Tys", "Ons", "Tor"], ["Tys", "Ons", "Tor", "Fre"]]), a = lista(4, 8, 60), mx = Math.max(...a), kode = [pyListe(K[0], a), "storst = 0", "for x in " + K[0] + ":", "    if x > storst:", "        storst = x", "print(storst)"].join("\n");
    return mk("Tabellen viser " + K[2] + ". Kva skriv programmet ut?", '<table class="t pt-t"><tr>' + dagar.map((d, i) => "<td>" + d + " " + a[i] + "</td>").join("") + "</tr></table>", String(mx), num(mx), String(mx), "storst startar på 0 og blir endra kvar gong x er større. Den største verdien er " + mx + ".",
      { code: kode, h: "Lista i programmet har same tal som tabellen. Programmet finn det største.", w: [[a[0], "Første tal er ikkje alltid det største."], [sumA(a), "Programmet legg ikkje saman tala."], [a[3], "Siste tal er ikkje alltid det største."]], steg: ["storst = 0", "Den største verdien er " + mx, sv(String(mx))] });
  }
  // t === 5: gonge først, så finn største
  const m = pick([2, 3, 4, 5, 6, 8]), a = lista(R(2, 3), 8, 95), pr = a.map(x => x * m), mx = Math.max(...pr);
  const kode = [pyListe("antal", a), "storst = 0", "for x in antal:", "    v = x * " + m, "    if v > storst:", "        storst = v", "print(storst)"].join("\n");
  return mk("Programmet gongar kvart tal med " + m + " og finn den største verdien. Kva skriv det ut?", "", String(mx), num(mx), String(mx), "v blir " + pr.join(", ") + ". Den største er " + mx + ".",
    { code: kode, h: "Rekn ut v for kvart tal. Sjå kva som er størst.", w: [[Math.max(...a), "Det er det største talet i lista. Programmet gongar med " + m + " først."], [sumA(pr), "Programmet legg ikkje saman verdiane. Det finn den største."], [pr[pr.length - 1], "Siste verdi er ikkje alltid den største."]], steg: a.map((x, i) => "v = " + x + " · " + m + " = " + pr[i]).concat(["Største verdi: " + mx, sv(String(mx))]) });
});


/* ---------------------------------------------------------------- v9.1 (4c1): brøkfunksjonar (M10-04), kredittkjøp (M10-07) og utforskande økonomi (M10-08)
 * Nye typar utan trinnvariant (fraTrinn kjem frå META). Forklarings- og vurderingsoppgåver er fleirval med plausible feilsvar. Alle talsvar kan reknast i hovudet (kladdefrie). */
const frX = k => fr(k, "x");
const eitt = x => /^\d0*$/.test(String(Math.abs(x))); // eitt gjeldande siffer (7, 20, 500)
const LETT_DEL = [2, 3, 4, 5, 6, 8, 9, 10, 20]; // divisorar som kan brukast i hovudet
const delarAv = (k, liste) => liste.filter(d => k % d === 0);
const heil = x => Number.isInteger(x) && x > 0;
const vare4 = [["ein TV", 4000, 12000], ["ein sykkel", 3000, 9000], ["ei sofa", 5000, 14000], ["ein PC", 6000, 16000], ["ein mobil", 3000, 9000], ["ei vaskemaskin", 4000, 9000], ["ein elsykkel", 10000, 30000], ["ei jakke", 1000, 3000]];

/* ---- M10-04: brøkfunksjonar ---- */
const BF_ENDRING = [
  ["x blir dobla", "f(x) blir halvert", ["f(x) blir dobla", "f(x) blir uendra", "f(x) blir ein firedel"]],
  ["x blir tredobla", "f(x) blir delt på tre", ["f(x) blir gonga med tre", "f(x) blir halvert", "f(x) blir uendra"]],
  ["x blir halvert", "f(x) blir dobla", ["f(x) blir halvert", "f(x) blir uendra", "f(x) blir fire gonger så stor"]],
  ["x blir ti gonger så stor", "f(x) blir ti gonger mindre", ["f(x) blir ti gonger større", "f(x) blir ti mindre", "f(x) blir uendra"]]
];
const BF_PAR = [[2, 4], [2, 5], [3, 6], [4, 5], [2, 3], [3, 4], [4, 8], [5, 10], [2, 6], [3, 9], [4, 10], [5, 20], [2, 8], [4, 6], [3, 5], [6, 8]];
S("funk.brokfunk", "v7", "Brøkfunksjonar: verdiar og eigenskapar", 2, false, () => {
  const t = pick([1, 1, 2, 3, 3, 4, 5, 6, 6]); let k, delar; do { k = R(6, 240); delar = delarAv(k, LETT_DEL); } while (delar.length < 2 || k / Math.max(...delar) > 99); const fk = "f(x) = " + frX(k), INTRO = "Funksjonen er gitt ved uttrykket under. ";
  if (t === 1) { // f(a) = k / a
    const a = pick(delar), r = k / a;
    return mk(INTRO + "Kva er f(" + a + ")?", fk, nk(r), num(r), String(r),
      "Set inn x = " + a + ": f(" + a + ") = " + k + " : " + a + " = " + nk(r) + ".",
      { h: "Set inn talet i staden for x. Brøkstreken tyder at du skal dele teljaren på nemnaren.", w: [[k * a, "Du har gonga " + k + " med " + a + ". Brøkstreken tyder at du skal dele."], [k - a, "Du har trekt frå. Brøkstreken tyder at du skal dele."], [k + a, "Du har lagt saman. Brøkstreken tyder at du skal dele."]] });
  }
  if (t === 2) { // kva skjer når x blir endra?
    const E = pick(BF_ENDRING), ch = choice([E[1]].concat(E[2]), 0);
    return mk(INTRO + "Kva skjer med verdien f(x) når " + E[0] + "?", fk, ch.a, ch.c, ch.ty,
      "I ein brøkfunksjon er x · f(x) konstant. Når " + E[0] + ", " + E[1].replace("f(x)", "verdien f(x)") + ".",
      { h: "Prøv med eit døme: rekn ut f(x) for to tal der det eine er dobbelt så stort som det andre." });
  }
  if (t === 3) { // eigenskapar
    if (tilf() < 0.5) { const ch = choice(["Talet null", "Talet ein", "Alle negative tal", "Talet " + k], 0);
      return mk(INTRO + "Kva verdi av x kan ein ikkje setje inn i funksjonen?", fk, ch.a, ch.c, ch.ty, "Nemnaren kan ikkje vere null, for ein kan ikkje dele på null. Difor kan x ikkje vere null.", { h: "Tenk på kva som skjer når nemnaren i ein brøk er null." }); }
    const ch = choice(["f(x) blir mindre og nærmar seg null", "f(x) blir større og større", "f(x) blir akkurat null til slutt", "f(x) blir negativ"], 0);
    return mk(INTRO + "Kva skjer med f(x) når x blir svært stor?", fk, ch.a, ch.c, ch.ty, "Når nemnaren blir større, blir brøken mindre. Brøken nærmar seg null, men blir aldri null.", { h: "Rekn ut f(x) for x = " + k + " og x = " + 10 * k + ", og sjå kva som skjer med svaret." });
  }
  if (t === 4) { // for kva x er f(x) = b?
    const b = pick(delar), x = k / b;
    return mk(INTRO + "For kva verdi av x er f(x) = " + b + "?", fk, nk(x), num(x), String(x), "Set brøken lik " + b + ": " + k + " : x = " + b + ". Då er x = " + k + " : " + b + " = " + nk(x) + ".",
      { h: "Spør deg: kva tal må du dele " + k + " på for å få " + b + "?", w: [[k * b, "Du har gonga. Del " + k + " på " + b + "."], [k - b, "Du har trekt frå. Del " + k + " på " + b + "."], [b, "Det er verdien av f(x), ikkje x."]] });
  }
  if (t === 5) { // f(x) = k/x + c
    const c = pick([1, 2, 3, 4, 5, 6, 8, 10]), a = pick(delar), r1 = k / a, r = r1 + c;
    return mk(INTRO + "Kva er f(" + a + ")?", "f(x) = " + frX(k) + " + " + c, nk(r), num(r), String(r), "f(" + a + ") = " + k + " : " + a + " + " + c + " = " + nk(r1) + " + " + c + " = " + nk(r) + ".",
      { h: "Rekn ut brøken først. Legg til det siste leddet til slutt.", w: [[r1, "Du har gløymt å leggje til " + c + "."], [r1 - c, "Du har trekt frå " + c + " i staden for å leggje til."], [r + c, "Du har lagt til " + c + " to gonger."]] });
  }
  // t === 6: f(a) + f(b) eller f(a) − f(b)
  let a, b, kk, L; do { [a, b] = pick(BF_PAR); L = lcm(a, b); kk = L * R(1, Math.max(1, Math.floor(120 / L))); } while (kk / a > 99);
  const r1 = kk / a, r2 = kk / b, pl = tilf() < 0.5, svar = pl ? r1 + r2 : r1 - r2, w = [[r1, "Du har berre rekna ut f(" + a + ")."], [r2, "Du har berre rekna ut f(" + b + ")."]];
  w.push(pl ? [kk / (a + b), "Du kan ikkje leggje saman nemnarane. Rekn ut kvar verdi for seg."] : [r1 + r2, "Du har lagt saman. Spørsmålet gjeld differansen."]);
  return mk(INTRO + "Kva er f(" + a + ") " + (pl ? "+" : "−") + " f(" + b + ")?", "f(x) = " + frX(kk), nk(svar), num(svar), String(svar),
    "f(" + a + ") = " + kk + " : " + a + " = " + nk(r1) + " og f(" + b + ") = " + kk + " : " + b + " = " + nk(r2) + ". " + nk(r1) + (pl ? " + " : " − ") + nk(r2) + " = " + nk(svar) + ".",
    { h: "Rekn ut f(" + a + ") og f(" + b + ") kvar for seg. " + (pl ? "Legg saman" : "Trekk frå") + " til slutt.", w });
});

const OV_JOBB = [["målar eit gjerde", "timar"], ["pakkar flyttekasser", "timar"], ["set opp ei scene", "timar"], ["ryddar skogen etter ein storm", "dagar"], ["legg nytt tak på ei hytte", "dagar"], ["plukkar jordbær på ein gard", "timar"]];
S("funk.omvendt", "v7", "Omvendt proporsjonalitet i praksis", 2, false, () => {
  const t = pick([1, 1, 2, 2, 3, 4, 4, 5]), J = pick(OV_JOBB), eh = J[1] === "timar" ? "arbeidstimar" : "dagsverk";
  if (t === 1 || t === 4) { // same jobb, nytt tal personar eller ny tid
    let p1, t1, k, p2, t2, ok = false;
    for (let f = 0; f < 200 && !ok; f++) { p1 = R(2, 9); t1 = R(2, 30); k = p1 * t1; if (t === 1) { p2 = pick(delarAv(k, [2, 3, 4, 5, 6, 8, 9, 10])); ok = p2 && p2 !== p1; t2 = ok ? k / p2 : 0; } else { t2 = pick(delarAv(k, [2, 3, 4, 5, 6, 8, 9])); p2 = t2 ? k / t2 : 0; ok = t2 && t2 !== t1 && p2 <= 30 && p2 !== p1; } }
    const intro = "Når " + p1 + " personar " + J[0] + ", tek det " + t1 + " " + J[1] + ". Alle jobbar like fort. ";
    if (t === 1) return mk(intro + "Kor lang tid tek det med " + p2 + " personar?", "", nk(t2) + " " + J[1], num(t2), String(t2), "Jobben er " + p1 + " · " + t1 + " = " + k + " " + eh + ". Med " + p2 + " personar tek det " + k + " : " + p2 + " = " + nk(t2) + " " + J[1] + ".",
      { h: "Rekn først ut kor mange " + eh + " jobben er til saman. Del på det nye talet på personar.", w: [[t1 * p2 / p1, "Fleire personar gir kortare tid, ikkje lengre tid."], [t1 + (p2 - p1), "Du har lagt til skilnaden i personar. Tida skal delast."], [k, "Det er det samla talet på " + eh + ". Del på talet på personar."]] });
    return mk(intro + "Kor mange personar trengst for å bli ferdig på " + t2 + " " + J[1] + "?", "", nk(p2) + " personar", num(p2), String(p2), "Jobben er " + p1 + " · " + t1 + " = " + k + " " + eh + ". For å bli ferdig på " + t2 + " " + J[1] + " trengst " + k + " : " + t2 + " = " + nk(p2) + " personar.",
      { h: "Rekn først ut kor mange " + eh + " jobben er til saman. Del på den nye tida.", w: [[p1 + (t1 - t2), "Du har lagt til skilnaden i tid. Del heile jobben på den nye tida."], [t1 / t2, "Du har berre delt tidene. Gong med " + p1 + " først."], [k, "Det er det samla talet på " + eh + ". Del på den nye tida."]] });
  }
  if (t === 2) { // fart og tid på ei fast strekning
    const v1 = 10 * R(4, 11), t1 = R(2, 8), s = v1 * t1, nm = pick(["bilen", "bussen", "toget"]), intro = storBokstav(nm) + " bruker " + t1 + " timar på ei strekning når han held " + v1 + " km/t. ";
    const v2s = [20, 30, 40, 50, 60, 80, 90, 100].filter(v => v !== v1 && s % v === 0 && s / v <= 20), t2s = [2, 3, 4, 5, 6, 8, 10].filter(x => x !== t1 && s % x === 0 && s / x >= 30 && s / x <= 140);
    if (v2s.length && (tilf() < 0.5 || !t2s.length)) { const v2 = pick(v2s), t2 = s / v2;
      return mk(intro + "Kor lang tid bruker han om han held " + v2 + " km/t?", "", nk(t2) + " timar", num(t2), String(t2), "Strekninga er " + v1 + " · " + t1 + " = " + nk(s) + " km. Med " + v2 + " km/t tek det " + nk(s) + " : " + v2 + " = " + nk(t2) + " timar.",
        { h: "Strekninga er den same. Rekn ut kor lang ho er, og del på den nye farten.", w: [[s, "Det er strekninga i kilometer. Del på den nye farten."], [t1 * v2 / v1, "Lågare fart gir lengre tid, ikkje kortare tid."], [t1 + (v1 - v2) / 10, "Du kan ikkje leggje til skilnaden i fart. Tida skal delast."]] }); }
    if (t2s.length) { const t2 = pick(t2s), v2 = s / t2;
      return mk(intro + "Kor fort må han halde for å bruke " + t2 + " timar?", "", nk(v2) + " km/t", num(v2), String(v2), "Strekninga er " + v1 + " · " + t1 + " = " + nk(s) + " km. Då må farten vere " + nk(s) + " : " + t2 + " = " + nk(v2) + " km/t.",
        { h: "Strekninga er den same. Rekn ut kor lang ho er, og del på den nye tida.", w: [[s, "Det er strekninga i kilometer. Del på den nye tida."], [v1 * t2 / t1, "Kortare tid krev høgare fart, ikkje lågare fart."], [v1 + (t1 - t2), "Du kan ikkje leggje til skilnaden i tid. Del strekninga på den nye tida."]] }); }
    return mk("Ein bil bruker 4 timar på ei strekning når han held 60 km/t. Kor lang tid bruker han om han held 80 km/t?", "", "3 timar", num(3), "3", "Strekninga er 60 · 4 = 240 km. Med 80 km/t tek det 240 : 80 = 3 timar.",
      { h: "Strekninga er den same. Rekn ut kor lang ho er, og del på den nye farten.", w: [[240, "Det er strekninga i kilometer. Del på den nye farten."], [5, "Høgare fart gir kortare tid, ikkje lengre tid."], [2, "Sjekk utrekninga. Del strekninga på den nye farten."]] });
  }
  if (t === 3) { // kva uttrykk passar?
    const k = 2 * R(5, 120), ch = choice(["t = " + k + "/p", "t = " + k + " · p", "t = " + k + " + p", "t = " + k + " − p"], 0);
    return mk("Ein jobb tek " + k + " " + J[1] + " for éin person. Kva uttrykk viser tida t når p personar jobbar like fort?", "", ch.a, ch.c, ch.ty, "Jobben er " + k + " " + eh + ". Delt på p personar tek han " + k + " : p " + J[1] + ", altså t = " + k + "/p.",
      { h: "Når talet på personar aukar, skal tida bli mindre. Kva rekneart gir det?" });
  }
  // t === 5: tabell med eit tal som manglar
  let k, xs4, mist;
  for (let f = 0; f < 200; f++) { k = pick([24, 30, 36, 40, 48, 60, 72, 80, 84, 90, 96, 108, 120, 144, 180, 240]); const d = delarAv(k, [2, 3, 4, 5, 6, 8, 9, 10]); if (d.length >= 4) { xs4 = shuffle(d.slice()).slice(0, 4).sort((a, b) => a - b); break; } }
  mist = R(1, 3); // ikkje første rad: første rad gir produktet
  const rader = xs4.map((x, i) => [x, i === mist ? "?" : k / x]);
  return mk("Tabellen viser to omvendt proporsjonale storleikar. Finn talet som manglar.", tbl(["x", "y"], rader), nk(k / xs4[mist]), num(k / xs4[mist]), String(k / xs4[mist]),
    "Produktet x · y er konstant: " + xs4[0] + " · " + nk(k / xs4[0]) + " = " + k + ". Då er y = " + k + " : " + xs4[mist] + " = " + nk(k / xs4[mist]) + ".",
    { h: "Gong x og y i ei rad som er fylt ut. Produktet er det same i alle radene.", w: [[k / xs4[0] + (xs4[mist] - xs4[0]), "Du har lagt til skilnaden i x. Produktet x · y er konstant."], [k, "Det er produktet x · y. Del på x for å finne y."], [xs4[mist], "Det er x-verdien i raden. Du skal finne y."]] });
});

S("funk.brokgraf", "v7", "Kjenne att ein brøkfunksjon", 2, false, () => {
  const t = pick([1, 1, 2, 3, 4, 5]), TYP = ["Lineær funksjon", "Eksponentialfunksjon", "Brøkfunksjon", "Andregradsfunksjon"];
  if (t === 1) { // tabell: kva funksjonstype?
    const kind = R(0, 3); let rader, rett;
    if (kind === 0) { const a = R(2, 9), b = R(1, 9), st = pick([1, 2]); rader = [0, 1, 2, 3].map(i => { const x = st * (i + 1); return [x, a * x + b]; }); rett = 0; }
    else if (kind === 1) { const a = R(1, 4), r = pick([2, 3]); rader = [0, 1, 2, 3].map(i => [i, a * Math.pow(r, i)]); rett = 1; }
    else if (kind === 2) { let xs; for (let f = 0; f < 100; f++) { const k = pick([12, 24, 36, 60, 72, 120, 48, 30, 18]), d = delarAv(k, [1, 2, 3, 4, 5, 6, 8, 9, 10, 12]); if (d.length >= 4) { xs = shuffle(d.slice()).slice(0, 4).sort((x, y) => x - y); rader = xs.map(x => [x, k / x]); break; } } rett = 2; }
    else { const c = R(1, 9), a = pick([1, 1, 2]); rader = [1, 2, 3, 4].map(x => [x, a * x * x + c]); rett = 3; }
    const ch = choice(TYP, rett);
    const forkl = ["Verdien av y aukar med like mykje kvar gong x aukar like mykje. Det er ein lineær funksjon.", "Verdien av y blir gonga med den same faktoren kvar gong x aukar med 1. Det er ein eksponentialfunksjon.", "Produktet x · y er det same i alle radene. Det er ein brøkfunksjon (omvendt proporsjonalitet).", "Auken i y blir større og større, og endringa av auken er konstant. Det er ein andregradsfunksjon."][rett];
    return mk("Tabellen viser verdiar for x og y. Kva funksjonstype passar?", tbl(["x", "y"], rader), ch.a, ch.c, ch.ty, forkl,
      { h: "Sjå på kva som skjer med y når x aukar: like stort tillegg, same faktor, eller konstant produkt x · y?" });
  }
  if (t === 2 || t === 3) { // kva funksjon har ein graf utan skjeringspunkt med aksane / er ein brøkfunksjon?
    const k = R(2, 12), a = R(2, 9), b = R(1, 9), r = pick([2, 3]);
    const pool = shuffle(["y = " + a + "x", "y = x + " + b, "y = x²", "y = " + r + "ˣ"]).slice(0, 3), opp = shuffle(["y = " + k + "/x"].concat(pool)), ch = choice(opp, opp.indexOf("y = " + k + "/x"));
    const q = t === 2 ? "Kva for ein av funksjonane har ein graf som ikkje kryssar nokon av aksane?" : "Kva for ein av funksjonane er ein brøkfunksjon?";
    return mk(q, opp.join(",  "), ch.a, ch.c, ch.ty, t === 2 ? "Grafen til y = " + k + "/x kryssar aldri y-aksen (x kan ikkje vere null) og aldri x-aksen (brøken blir aldri null). Dei andre funksjonane kryssar minst éin av aksane." : "I ein brøkfunksjon står x i nemnaren: y = " + k + "/x. Dei andre funksjonane er lineære, andregrads- eller eksponentialfunksjonar.",
      { h: t === 2 ? "Prøv å setje inn x = 0 og y = 0 i kvar funksjon. Kva funksjon gir aldri ei løysing?" : "Sjå etter funksjonen der x står i nemnaren." });
  }
  if (t === 4) { // kva er k?
    const a = pick([2, 3, 4, 5, 6, 8, 9, 10, 20]), b = R(2, 30), k = a * b;
    return mk("Punktet (" + a + ", " + b + ") ligg på grafen til ein brøkfunksjon f(x) = k/x. Kva er k?", "", nk(k), num(k), String(k), "Set inn x = " + a + " og f(x) = " + b + ": " + b + " = k/" + a + ". Då er k = " + a + " · " + b + " = " + nk(k) + ".",
      { h: "Set inn x og y i likninga y = k/x, og finn k.", w: [[a + b, "Du har lagt saman. Gong x og y."], [b / a, "Du har delt. Gong x og y for å finne k."], [a * b - a, "Sjekk utrekninga: k = x · y."]] });
  }
  // t === 5: kva er f(c)?
  let a, b, c, k, ok = false; for (let f = 0; f < 200 && !ok; f++) { a = pick([2, 3, 4, 5, 6, 8, 9]); b = R(2, 24); k = a * b; const d = delarAv(k, LETT_DEL).filter(x => x !== a); if (d.length) { c = pick(d); ok = true; } }
  return mk("Punktet (" + a + ", " + b + ") ligg på grafen til ein brøkfunksjon f(x) = k/x. Kva er f(" + c + ")?", "", nk(k / c), num(k / c), String(k / c), "Frå punktet er k = " + a + " · " + b + " = " + nk(k) + ". Då er f(" + c + ") = " + nk(k) + " : " + c + " = " + nk(k / c) + ".",
    { h: "Finn først k ved å setje inn koordinatane i punktet. Set så inn den nye x-verdien.", w: [[b, "Det er y-verdien i punktet. Finn k først."], [k * c, "Du har gonga. Brøkstreken tyder at du skal dele."], [k - c, "Du har trekt frå. Brøkstreken tyder at du skal dele."]] });
});

/* ---- M10-07: avbetaling, kreditt og konsekvensar ---- */
const cap4 = s => s.charAt(0).toUpperCase() + s.slice(1), sig3 = x => String(Math.round(x)).replace(/0+$/, "").length <= 3, rv = (lo, hi, st) => lo + st * R(0, Math.floor((hi - lo) / st));
/** Totalpris P + d som m månadar à x kr, der minst éin faktor kan reknast i hovudet. Returnerer [m, x] eller null. */
function avbetKombo(tot) {
  const kand = []; [6, 8, 9, 10, 12, 24].forEach(m => { if (tot % m === 0) { const x = tot / m; if ((m <= 10 && x % 10 === 0) || eitt(x)) kand.push([m, x]); } });
  return kand.length ? pick(kand) : null;
}
S("oko.avbetaling", "v6", "Avbetaling og totalpris", 2, false, () => {
  const t = pick([1, 1, 2, 3, 4, 4, 5]), V = pick(vare4), vn = V[0], P = 500 * R(Math.ceil(V[1] / 500), Math.floor(V[2] / 500));
  if (t === 1 || t === 2) { // kor mykje dyrare er avbetalinga?
    const g = t === 2 ? pick([200, 300, 400, 500]) : 0; let kombo = null, d = 0;
    for (let f = 0; f < 60 && !kombo; f++) { d = pick([100, 200, 300, 400, 500, 600, 800, 1000, 1200, 1500]); if (d > 0.25 * P || d < 0.02 * P) continue; kombo = avbetKombo(P + d - g); }
    if (!kombo) { kombo = [10, P / 10 + 100]; }
    const [m, x] = kombo, tot = m * x, tot2 = tot + g, diff = tot2 - P;
    const tekst = cap4(vn) + " kostar " + nk(P) + " kr kontant. På avbetaling betaler du " + nk(x) + " kr i månaden i " + m + " månadar" + (g ? ", pluss " + nk(g) + " kr i etableringsgebyr" : "") + ". Kor mykje dyrare er avbetalinga?";
    const w = [[tot2, "Det er det du betaler til saman. Trekk frå kontantprisen."], [tot2 + P, "Du har lagt saman prisane. Spørsmålet gjeld skilnaden."], [x, "Det er månadsbeløpet. Rekn ut kva alle månadene kostar til saman."]];
    return mk(tekst, "", nk(diff) + " kr", num(diff), String(diff),
      "Avbetaling: " + m + " · " + nk(x) + " = " + nk(tot) + " kr" + (g ? ", pluss gebyret " + nk(g) + " kr: " + nk(tot2) + " kr" : "") + ". Skilnad frå kontantprisen: " + nk(tot2) + " − " + nk(P) + " = " + nk(diff) + " kr.",
      { h: "Rekn ut kva avbetalinga kostar til saman" + (g ? " (gløym ikkje gebyret)" : "") + ". Trekk så frå kontantprisen.", w });
  }
  if (t === 3) { // kor mange prosent dyrare?
    const p = pick([5, 10, 15, 20, 25, 30]), P2 = pick([1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000]), D = P2 * p / 100, T = P2 + D;
    const kort = tilf() < 0.5;
    const tekst = kort ? cap4(vn) + " kostar " + nk(P2) + " kr kontant. Avbetaling kostar " + nk(D) + " kr meir. Kor mange prosent dyrare er avbetalinga enn kontantprisen?"
      : cap4(vn) + " kostar " + nk(P2) + " kr kontant og " + nk(T) + " kr på avbetaling. Kor mange prosent dyrare er avbetalinga?";
    return mk(tekst, "", p + " %", num(p), String(p), (kort ? "" : "Skilnad: " + nk(T) + " − " + nk(P2) + " = " + nk(D) + " kr. ") + nk(D) + " : " + nk(P2) + " = " + n(p / 100) + " = " + p + " %.",
      { h: (kort ? "" : "Finn først skilnaden i kroner. ") + "Del skilnaden på kontantprisen, og gjer om til prosent.", w: [[p / 100, "Du har ikkje gjort om til prosent. Gong med 100."], [D, "Det er skilnaden i kroner. Spørsmålet gjeld prosent."], [T / P2 * 100, "Du har rekna kva avbetalinga er i prosent av kontantprisen. Spørsmålet gjeld prosenten som er ekstra."]] });
  }
  if (t === 4) { // kor mykje betaler du til saman?
    const x = pick([100, 200, 250, 300, 400, 500, 600, 800, 900]), m = pick([3, 4, 5, 6, 8, 9, 10, 12]), g = tilf() < 0.5 ? pick([100, 200, 300, 500]) : 0, tot = m * x + g;
    return mk("Du kjøper " + vn + " på avbetaling. Du betaler " + nk(x) + " kr i månaden i " + m + " månadar" + (g ? " og " + nk(g) + " kr i gebyr" : "") + ". Kor mykje betaler du til saman?", "", nk(tot) + " kr", num(tot), String(tot),
      m + " · " + nk(x) + " = " + nk(m * x) + " kr" + (g ? ", pluss gebyr " + nk(g) + " kr: " + nk(tot) + " kr" : "") + ".",
      { h: "Gong månadsbeløpet med talet på månadar" + (g ? ", og legg til gebyret" : "") + ".", w: g ? [[m * x, "Gebyret er ikkje med."], [m * (x + g), "Gebyret kjem berre éin gong, ikkje kvar månad."], [m * x - g, "Du har trekt frå gebyret. Gebyret skal leggjast til."]] : [[x * (m + 1), "Du har rekna éin månad for mykje."], [x * (m - 1), "Du har rekna éin månad for lite."], [x * m * 10, "Sjekk nullane i svaret."]] });
  }
  // t === 5: 10 % ekstra over m månadar
  let P3, m3; for (let f = 0; f < 100; f++) { P3 = pick([2000, 3000, 4000, 5000, 6000, 8000, 9000, 10000, 12000, 15000, 20000]); m3 = pick([5, 6, 8, 9, 10]); if ((P3 * 11 / 10) % m3 === 0) break; }
  const ekstra = P3 / 10, tot3 = P3 + ekstra, per = tot3 / m3;
  return mk(cap4(vn) + " kostar " + nk(P3) + " kr. Du betaler 10 % ekstra for å dele opp betalinga i " + m3 + " like store beløp. Kor mykje betaler du per månad?", "", nk(per) + " kr", num(per), String(per),
    "10 % av " + nk(P3) + " er " + nk(ekstra) + " kr. Totalpris: " + nk(P3) + " + " + nk(ekstra) + " = " + nk(tot3) + " kr. Per månad: " + nk(tot3) + " : " + m3 + " = " + nk(per) + " kr.",
    { h: "Finn først 10 % av prisen og legg det til. Del så totalprisen på talet på månadar.", w: [[P3 / m3, "Du har gløymt det ekstra på 10 %."], [tot3, "Det er totalprisen. Del på talet på månadar."], [ekstra / m3, "Du har berre delt det ekstra. Del heile totalprisen."]] });
});

S("oko.kreditt", "v6", "Kredittkort og rente", 2, false, () => {
  const t = pick([1, 1, 2, 3, 4, 5]), G = 100 * R(5, 99);
  if (t === 1) { // rente ein månad eller eitt år
    if (tilf() < 0.3) { const G2 = pick([1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000]), r = G2 / 10;
      return mk("Du skuldar " + nk(G2) + " kr på eit kredittkort. Årsrenta er 10 %. Kor mykje er renta etter eitt år?", "", nk(r) + " kr", num(r), String(r), "10 % av " + nk(G2) + " er " + nk(G2) + " : 10 = " + nk(r) + " kr.", { h: "10 % er ein tidel. Del gjelda på 10.", w: [[G2 * 10, "Du har gonga med 10. 10 % er ein tidel, så du skal dele."], [r * 12, "Renta er oppgitt per år. Du skal ikkje gonge med 12."], [G2 + r, "Det er gjelda med rente. Spørsmålet gjeld berre renta."]] }); }
    const p = pick([1, 2, 3, 4, 5, 6, 8]), r = G * p / 100;
    return mk("Du skuldar " + nk(G) + " kr på kredittkortet. Renta er " + p + " % per månad. Kor mykje er renta første månaden?", "", nk(r) + " kr", num(r), String(r), nk(G) + " : 100 = " + nk(G / 100) + " er 1 %. " + p + " % blir " + nk(G / 100) + " · " + p + " = " + nk(r) + " kr.",
      { h: "Finn 1 % av gjelda. Gong med talet på prosent.", w: [[G * p, "Du har ikkje delt på 100. Prosent tyder hundredelar."], [G + r, "Det er gjelda med rente. Spørsmålet gjeld berre renta."], [r * 10, "Kommaet står feil. 1 % av " + nk(G) + " er " + nk(G / 100) + "."]] });
  }
  if (t === 2) { // kva lån er dyrast eller billegast?
    let vals; do { vals = [R(40, 300) / 10, R(40, 300) / 10, R(40, 300) / 10]; } while (Math.abs(vals[0] - vals[1]) < 1 || Math.abs(vals[0] - vals[2]) < 1 || Math.abs(vals[1] - vals[2]) < 1); const ras = vals.map(x => n(x)), dyrast = tilf() < 0.6, ix = vals.indexOf(dyrast ? Math.max(...vals) : Math.min(...vals)), L = ["A", "B", "C"];
    const ch = choice(["Lån A", "Lån B", "Lån C", "Alle tre kostar det same"], ix);
    return mk("Tabellen viser tre lån med ulik effektiv rente. Kva lån er " + (dyrast ? "dyrast" : "billegast") + "?", tbl(["Lån", "Effektiv rente"], L.map((l, i) => [l, ras[i] + " %"])), ch.a, ch.c, ch.ty,
      "Effektiv rente viser den samla kostnaden per år, med gebyr. Lånet med " + (dyrast ? "høgast" : "lågast") + " effektiv rente er " + (dyrast ? "dyrast" : "billegast") + ": lån " + L[ix] + " med " + ras[ix] + " %.", { h: "Samanlikn dei effektive rentene. " + (dyrast ? "Høgast" : "Lågast") + " prosent er " + (dyrast ? "dyrast" : "billegast") + "." });
  }
  if (t === 3) { // kvifor er effektiv rente høgare?
    const nom = R(7, 24) / 2, eff = nom + R(2, 14) / 2, ch = choice(["Effektiv rente tek med gebyr og andre kostnader", "Effektiv rente gjeld berre dei første månadene", "Effektiv rente er den same som nominell rente, berre skriven på ein annan måte", "Effektiv rente tek berre med gebyra, ikkje sjølve renta"], 0);
    return mk("Eit lån har nominell rente " + n(nom) + " % og effektiv rente " + n(eff) + " %. Kvifor er den effektive renta høgare?", "", ch.a, ch.c, ch.ty, "Nominell rente er berre sjølve renta. Effektiv rente tek med gebyr og andre kostnader, og viser difor den verkelege kostnaden. Då blir ho høgare.", { h: "Kva kostar eit lån i tillegg til renta? Tenk på etableringsgebyr og termingebyr." });
  }
  if (t === 4) { // gjeld etter ein månad
    let G4, p, r, tot; do { G4 = 100 * R(5, 99); p = pick([1, 2, 3, 4, 5]); r = G4 * p / 100; tot = G4 + r; } while (!sig3(tot));
    return mk("Du betaler ikkje rekninga på " + nk(G4) + " kr. Du får " + p + " % rente for éin månad. Kor mykje skuldar du då?", "", nk(tot) + " kr", num(tot), String(tot), nk(G4) + " : 100 = " + nk(G4 / 100) + ". Renta er " + nk(G4 / 100) + " · " + p + " = " + nk(r) + " kr. Gjelda blir " + nk(G4) + " + " + nk(r) + " = " + nk(tot) + " kr.",
      { h: "Rekn ut renta først. Legg renta til gjelda.", w: [[r, "Det er berre renta. Legg ho til gjelda."], [G4 * p + G4, "Du har ikkje delt på 100. Prosent tyder hundredelar."], [G4 - r, "Renta skal leggjast til, ikkje trekkjast frå."]] });
  }
  // t === 5: kor stor er månadsrenta?
  const p = pick([1, 2, 3, 4, 5]), D = pick([1000, 2000, 3000, 4000, 5000]), r = D * p / 100;
  return mk("Du skuldar " + nk(D) + " kr. Siste månad fekk du " + nk(r) + " kr i renter. Kor mange prosent rente er det per månad?", "", p + " %", num(p), String(p), nk(r) + " : " + nk(D) + " = " + n(p / 100) + " = " + p + " %.",
    { h: "Del renta på gjelda, og gjer om til prosent.", w: [[p / 100, "Du har ikkje gjort om til prosent. Gong med 100."], [r / 10, "Sjekk kommaet. Del renta på gjelda og gong med 100."], [D / r, "Du har delt gjelda på renta. Del renta på gjelda."]] });
});

S("oko.konsekvens", "v6", "Konsekvensar av kredittkjøp", 2, false, () => {
  const t = pick([1, 2, 3, 4, 5, 5]), G = 100 * R(8, 99);
  if (t === 1) { const b = pick([100, 150, 200, 250, 300]), ch = choice(["Gjelda blir nedbetalt seint, og du betaler meir i renter til saman", "Gjelda blir nedbetalt raskare enn vanleg", "Du slepp å betale renter", "Renta blir lågare for kvar månad"], 0);
    return mk("Du skuldar " + nk(G) + " kr på kredittkortet og betaler berre minstebeløpet på " + b + " kr kvar månad. Kva er den viktigaste konsekvensen?", "", ch.a, ch.c, ch.ty, "Når du berre betaler minstebeløpet, går det meste til renter. Gjelda blir nedbetalt seint, og du betaler meir i renter til saman.", { h: "Tenk på kor mykje av ei lita betaling som går til renter, og kor lenge gjelda blir ståande." }); }
  if (t === 2) { const ch = choice(["Ein kreditt: du betaler seinare, og kan måtte betale rente", "Ei gåve frå butikken", "Ein rabatt på prisen", "Ei form for sparing"], 0);
    return mk("Ein butikk tilbyr «kjøp no, betal seinare» på ein jakke til " + nk(G) + " kr. Kva er dette eigentleg?", "", ch.a, ch.c, ch.ty, "«Kjøp no, betal seinare» er ein kreditt. Du får varen før du har betalt, og kan få renter og gebyr om du ikkje betaler i tide.", { h: "Du får varen no og betaler seinare. Kva kallar ein det når ein får låne pengar?" }); }
  if (t === 3) { const ch = choice(["Rente og gebyr kan kome etter perioden om du ikkje betaler alt", "Prisen på varen aukar kvar dag i perioden", "Butikken tek varen attende etter perioden", "Du må betale dobbelt pris i perioden"], 0);
    return mk("Ei rekning på " + nk(G) + " kr er rentefri i 30 dagar. Kvifor kan dette likevel bli dyrt?", "", ch.a, ch.c, ch.ty, "Når den rentefrie perioden er over, kan det kome høg rente og gebyr på det du ikkje har betalt. Då kan det bli dyrt.", { h: "Kva skjer med restgjelda når den rentefrie perioden er over?" }); }
  if (t === 4) { // kor mykje går til å betale ned gjelda?
    let p, b, r; do { p = pick([1, 2, 3, 4, 5]); r = G * p / 100; b = pick([100, 150, 200, 250, 300, 400, 500]); } while (b <= r + 40 || b > 600);
    const ned = b - r;
    return mk("Du skuldar " + nk(G) + " kr. Renta er " + p + " % per månad, og du betaler " + b + " kr. Kor mykje av betalinga går til å betale ned sjølve gjelda?", "", nk(ned) + " kr", num(ned), String(ned), "Renta er " + nk(G) + " : 100 · " + p + " = " + nk(r) + " kr. Av " + b + " kr går " + nk(r) + " kr til renter, og " + b + " − " + nk(r) + " = " + nk(ned) + " kr til gjelda.",
      { h: "Rekn ut renta først. Resten av betalinga betaler ned gjelda.", w: [[b, "Heile betalinga er ikkje nedbetaling. Ein del går til renter."], [r, "Det er renta. Trekk renta frå betalinga."], [b + r, "Du har lagt saman. Renta skal trekkjast frå."]] });
  }
  // t === 5: kva skjer med gjelda?
  let p, b, r; do { p = pick([1, 2, 3, 4, 5]); r = G * p / 100; b = pick([30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300]); } while (b === r || Math.abs(b - r) < 20);
  const aukar = b < r, ch = choice(["Gjelda aukar, fordi renta er større enn betalinga", "Gjelda minkar, fordi betalinga er større enn renta", "Gjelda er uendra, fordi renta og betalinga er like store", "Gjelda er borte etter ein månad"], aukar ? 0 : 1);
  return mk("Du skuldar " + nk(G) + " kr og renta er " + p + " % per månad. Du betaler " + b + " kr denne månaden. Kva skjer med gjelda?", "", ch.a, ch.c, ch.ty, "Renta er " + nk(G) + " : 100 · " + p + " = " + nk(r) + " kr. Betalinga er " + b + " kr, som er " + (aukar ? "mindre" : "meir") + " enn renta. Då " + (aukar ? "aukar" : "minkar") + " gjelda.",
    { h: "Rekn ut kor stor renta er per månad. Samanlikn med det du betaler." });
});

/* ---- M10-08: utforskande arbeid med personleg økonomi ---- */
// [tekst, rett data, feil data, lo a, hi a, steg a, lo b, hi b, steg b]
const PP_DATA = [
  ["Du vil finne ut om månadskort på bussen lønner seg. Enkeltbillett kostar {a} kr og månadskortet {b} kr.", "Kor mange reiser du gjer i månaden", ["Kor mange sitjeplassar bussen har", "Kva farge bussen har", "Kva tid bussen køyrer første gong"], 40, 60, 1, 450, 650, 10],
  ["Du vil finne ut om du bør byte mobilabonnement. Abonnementet ditt kostar {a} kr i månaden og har {b} GB.", "Kor mange GB du faktisk bruker i månaden", ["Kva merke telefonen din har", "Kor mange apper du har", "Kva farge dekselet har"], 190, 400, 10, 5, 20, 1],
  ["Du vil spare til ein sykkel som kostar {a} kr. Du har allereie {b} kr.", "Kor mykje du kan spare kvar månad", ["Kva farge sykkelen har", "Kor mange gir sykkelen har", "Kor gammal sykkelbutikken er"], 4000, 9000, 100, 500, 2000, 50],
  ["Du vil finne ut kva du bruker pengar på. Du får {a} kr i månaden og har {b} kr att ved månadsslutt.", "Kva du kjøper i løpet av månaden", ["Kva foreldra dine tener", "Kor mange vener du har", "Kva klasse du går i"], 300, 900, 10, 20, 150, 5],
  ["Du vil sjå kva straumen kostar. Straumprisen er {a} øre per kWh, og hushaldet bruker {b} kWh i månaden.", "Kor mykje straum kvart apparat bruker", ["Kva farge straumkabelen har", "Kor gamle naboane er", "Kor mange lamper som står i hagen"], 80, 220, 5, 400, 1500, 50],
  ["Du vil vite om trening til {a} kr i månaden lønner seg framfor eit klippekort til {b} kr.", "Kor ofte du trenar kvar månad", ["Kva farge treningsklærne dine har", "Kor mange speil som heng i garderoben", "Kva musikk som blir spelt"], 300, 600, 10, 400, 900, 10]
];
// [tekst, god problemstilling, dårlege, lo, hi, steg]
const PP_GOD = [
  ["Du betaler {a} kr i månaden for mobilabonnement.", "Kor mykje kan eg spare per år ved å velje eit billegare abonnement?", ["Er mobil bra?", "Alle bør ha eit dyrt abonnement.", "Kva er det beste mobilmerket?"], 200, 400, 10],
  ["Du bruker om lag {a} kr i månaden på snacks.", "Kva kostar snacksen min per år, og kva kunne eg brukt pengane til?", ["Er snacks godt?", "Snacks er alltid dumt.", "Kva er den beste smaken?"], 100, 400, 10],
  ["Du sparer {a} kr i månaden til ein ny PC.", "Kor lang tid tek det å spare nok til PC-en?", ["Er PC betre enn mobil?", "Alle bør spare pengar.", "Kva merke PC er finast?"], 300, 1000, 100],
  ["Du reiser med buss {a} gonger i månaden.", "Lønner månadskort seg for meg samanlikna med enkeltbillettar?", ["Er bussen god?", "Alle bør sykle.", "Kva farge har bussen?"], 10, 40, 2]
];
const PP_STEG = ["Formulere ei problemstilling", "Lage ein plan for kva data du treng", "Samle inn data", "Rekne ut og samanlikne", "Trekkje ein konklusjon", "Presentere resultatet"];
const liten = s => s.charAt(0).toLowerCase() + s.slice(1);
S("oko.prosjektplan", "v6", "Planleggje ei økonomiundersøking", 2, false, () => {
  const t = pick([1, 1, 2, 3, 3, 4, 5, 5]);
  if (t === 1) { const D = pick(PP_DATA), ch = choice([D[1]].concat(D[2]), 0);
    return mk(D[0].replace("{a}", nk(rv(D[3], D[4], D[5]))).replace("{b}", nk(rv(D[6], D[7], D[8]))) + " Kva data treng du i tillegg for å svare?", "", ch.a, ch.c, ch.ty,
      "For å svare treng du tal som verkar inn på økonomien: " + liten(D[1]) + ". Dei andre opplysningane har ingenting å seie for kostnaden.", { h: "Spør deg kva du må vite for å samanlikne pengebruken i alternativa." }); }
  if (t === 2) { const D = pick(PP_GOD), ch = choice([D[1]].concat(D[2]), 0);
    return mk(D[0].replace("{a}", nk(rv(D[3], D[4], D[5]))) + " Kva er den beste problemstillinga for ei undersøking?", "", ch.a, ch.c, ch.ty,
      "Ei god problemstilling er eit spørsmål ein kan svare på med tal og utrekning. «" + D[1] + "» kan ein svare på med data.", { h: "Ei god problemstilling er konkret og kan svarast på med data og utrekning. Ei meining eller ein påstand er ikkje nok." }); }
  if (t === 3) { const i = R(0, 4), dagar = R(5, 45), tilstand = ["Du har ei problemstilling om kva du bruker på mat i skulen.", "Du har laga ein plan for kva data du treng, og du skal registrere utgiftene i " + dagar + " dagar.", "Du har registrert utgiftene dine i " + dagar + " dagar.", "Du har rekna ut gjennomsnittet av " + dagar + " dagar og samanlikna alternativa.", "Du har ein konklusjon om kva du bør gjere med pengebruken din."][i], rett = PP_STEG[i + 1];
    const ch = choice([rett].concat(shuffle(PP_STEG.filter((x, j) => j !== i + 1 && j !== i)).slice(0, 3)), 0);
    return mk(tilstand + " Kva er neste steg?", "", ch.a, ch.c, ch.ty, "Ei undersøking går gjennom stega i denne rekkjefølgja: problemstilling, plan, datainnsamling, utrekning, konklusjon og presentasjon. Etter dette steget kjem «" + liten(rett) + "».", { h: "Gå gjennom stega i ei undersøking: problemstilling, plan, data, utrekning, konklusjon, presentasjon." }); }
  // t === 4 og 5: utføre: kor mykje per år?
  const VAN = ["snacks", "bussbillettar", "spel og apper", "kaffi og bakst", "godteri"];
  if (t === 5) { let a, b; do { a = pick([100, 200, 300, 400, 500, 600, 800]); b = pick([100, 200, 300, 400, 500, 600, 800]); } while (!eitt(a + b) || a === b); const [v1, v2] = shuffle(VAN.slice()), tot = 12 * (a + b);
    return mk("Du undersøker kva pengebruken din er. Du bruker " + nk(a) + " kr i månaden på " + v1 + ". Du bruker " + nk(b) + " kr i månaden på " + v2 + ". Eit år har 12 månadar. Kor mykje blir det per år til saman?", "", nk(tot) + " kr", num(tot), String(tot), nk(a) + " + " + nk(b) + " = " + nk(a + b) + " kr per månad. Per år: 12 · " + nk(a + b) + " = " + nk(tot) + " kr.",
      { h: "Legg saman det du bruker per månad. Gong med 12.", w: [[12 * a, "Du har berre rekna med " + v1 + ". Legg til " + v2 + "."], [a + b + 12, "Du har lagt til 12. Gong summen med 12."], [(a + b) * 52, "Eit år har 12 månadar. Du har rekna med veker."]] }); }
  const V = pick(VAN), x = pick([100, 200, 250, 300, 400, 500, 600, 800, 900]), tot = 12 * x;
  return mk("Du undersøker kva " + V + " kostar deg. Du bruker " + nk(x) + " kr i månaden på " + V + ". Eit år har 12 månadar. Kor mykje blir det per år?", "", nk(tot) + " kr", num(tot), String(tot), "12 · " + nk(x) + " = " + nk(tot) + " kr per år.",
    { h: "Gong månadsbeløpet med 12.", w: [[x + 12, "Du har lagt saman. Gong månadsbeløpet med 12."], [x * 52, "Eit år har 12 månadar. Du har rekna med veker."], [x * 11, "Eit år har 12 månadar, ikkje 11."]] });
});

S("oko.samanlikn", "v6", "Samanlikne alternativ i personleg økonomi", 2, false, () => {
  const t = pick([1, 1, 2, 3, 4, 5]);
  if (t === 1) { // billegast med gratis GB
    let FA, bs, p, fri, g, B, alt = [];
    for (let f = 0; f < 300; f++) { FA = pick([149, 199, 249, 299, 349]); bs = FA - pick([50, 100]); p = pick([2, 3, 4, 5]); fri = pick([5, 10, 20]); g = fri + R(5, 60); B = bs + p * (g - fri);
      const rettA = FA < B, gl = bs + p * g, ekstra = p * (g - fri); alt = rettA ? ["A, " + nk(FA) + " kr", "B, " + nk(B) + " kr", "B, " + nk(gl) + " kr", "B, " + nk(bs) + " kr"] : ["B, " + nk(B) + " kr", "A, " + nk(FA) + " kr", "B, " + nk(gl) + " kr", "B, " + nk(ekstra) + " kr"];
      if (B !== FA && B < 1000 && new Set(alt).size === 4) break; }
    const rettA = FA < B, ch = choice(alt, 0);
    return mk("Abonnement A kostar " + nk(FA) + " kr per månad. Abonnement B kostar " + nk(bs) + " kr pluss " + p + " kr per GB over " + fri + " GB. Du bruker " + g + " GB per månad. Kva er billegast, og kva kostar det per månad?", "", ch.a, ch.c, ch.ty,
      "Abonnement B: " + g + " − " + fri + " = " + (g - fri) + " GB over grensa. " + (g - fri) + " · " + p + " = " + nk(p * (g - fri)) + " kr. " + nk(bs) + " + " + nk(p * (g - fri)) + " = " + nk(B) + " kr. A kostar " + nk(FA) + " kr, så " + (rettA ? "A" : "B") + " er billegast.",
      { h: "Berre GB over " + fri + " kostar ekstra. Rekn ut prisen for B og samanlikn med A." });
  }
  if (t === 2) { // kor mykje sparer du per år?
    const K = pick([["Abonnement A", "abonnement B"], ["Treningssenter A", "treningssenter B"], ["Straumavtale A", "straumavtale B"], ["Forsikring A", "forsikring B"]]), d = pick([10, 20, 30, 40, 50, 60, 70, 80, 90]), b = pick([100, 150, 200, 250, 300]), a = b + d, sp = 12 * d;
    return mk(K[0] + " kostar " + a + " kr per månad og " + K[1] + " kostar " + b + " kr per månad. Eit år har 12 månadar. Kor mykje sparer du per år ved å velje den billegaste?", "", nk(sp) + " kr", num(sp), String(sp), a + " − " + b + " = " + d + " kr per månad. Per år: " + d + " · 12 = " + nk(sp) + " kr.",
      { h: "Finn skilnaden per månad. Gong med 12 for å få skilnaden per år.", w: [[d, "Det er skilnaden per månad. Gong med 12."], [12 * b, "Det er kostnaden per år for det billegaste alternativet. Finn skilnaden."], [12 * a, "Det er kostnaden per år for det dyraste alternativet. Finn skilnaden."]] });
  }
  if (t === 3) { // kor mange GB er dei like dyre?
    let A, bs, p, fri, x; do { p = pick([2, 4, 5]); fri = pick([5, 10, 20]); bs = pick([49, 99, 149]); const k = R(5, 40); x = fri + k; A = bs + p * k; } while (A > 400);
    return mk("Abonnement A kostar " + nk(A) + " kr per månad. Abonnement B kostar " + nk(bs) + " kr pluss " + p + " kr per GB over " + fri + " GB. Ved kor mange GB per månad kostar dei like mykje?", "", x + " GB", num(x), String(x),
      "Skilnaden er " + nk(A) + " − " + nk(bs) + " = " + nk(A - bs) + " kr. " + nk(A - bs) + " : " + p + " = " + (x - fri) + " GB over grensa. " + (x - fri) + " + " + fri + " = " + x + " GB.",
      { h: "Rekn ut kor mykje B må koste ekstra for å nå prisen til A. Del på prisen per GB, og legg til dei gratis GB.", w: [[x - fri, "Du har gløymt dei " + fri + " gratis GB."], [A - bs, "Det er skilnaden i kroner. Del på prisen per GB."], [(A - bs) * p, "Du har gonga. Del skilnaden på prisen per GB."]] });
  }
  if (t === 4) { // kjøp eller leige
    const K = pick([["ski", "gong"], ["eit telt", "gong"], ["skøyter", "gong"], ["ein dress", "gong"], ["ein tilhengar", "gong"], ["klatreutstyr", "gong"]]), r = pick([100, 200, 300, 400, 500, 600]), n0 = R(3, 15), P = r * n0;
    return mk("Du kan kjøpe " + K[0] + " til " + nk(P) + " kr eller leige for " + nk(r) + " kr per " + K[1] + ". Kor mange gonger må du leige for at det blir like dyrt som å kjøpe?", "", n0 + " gonger", num(n0), String(n0), nk(P) + " : " + nk(r) + " = " + n0 + ". Etter " + n0 + " gonger er leiga like dyr som kjøpesummen.",
      { h: "Del kjøpesummen på leiga per gong.", w: [[P - r, "Du har trekt frå. Del kjøpesummen på leiga."], [n0 + 1, "Ved " + n0 + " gonger er det akkurat like dyrt."], [n0 - 1, "Etter " + (n0 - 1) + " gonger er det framleis billegare å leige."]] });
  }
  // t === 5: pris per gong med klippekort
  const nn = pick([5, 8, 10, 20]), per = pick([20, 30, 40, 50, 60, 70, 80]), K = nn * per, M = pick([300, 350, 400, 450, 500, 600]);
  return mk("Eit månadskort på treningssenteret kostar " + M + " kr. Eit klippekort med " + nn + " gonger kostar " + nk(K) + " kr. Kor mykje kostar éin gong med klippekortet?", "", nk(per) + " kr", num(per), String(per), nk(K) + " : " + nn + " = " + nk(per) + " kr per gong.",
    { h: "Del prisen på klippekortet på talet på gonger.", w: [[M / nn, "Du har delt prisen på månadskortet. Bruk prisen på klippekortet."], [K * nn, "Du har gonga. Del prisen på talet på gonger."], [K - nn, "Du har trekt frå. Del prisen på talet på gonger."]] });
});

const KJ_CTX = ["snacks", "skjermtid", "lommepengar", "mat i friminutta", "spel og apper", "kollektivreiser"];
S("oko.konklusjon", "v6", "Vurdere ein konklusjon", 2, false, () => {
  const t = pick([1, 2, 3, 3, 4, 5]), c = pick(KJ_CTX), N = 10 * R(10, 40), k = R(4, 9), x = pick([100, 150, 200, 250, 300, 350, 400, 500]);
  if (t === 1) { const ch = choice(["Utvalet er for lite og ikkje representativt", "Eleven burde ha spurt vaksne i staden", "Beløpet er for høgt til å vere sant", "Eleven burde ha brukt ei anna eining"], 0);
    return mk("Ein elev spurde " + k + " vener på eit trinn med " + N + " elevar. Eleven konkluderer med at alle ungdommar bruker " + nk(x) + " kr i månaden på " + c + ". Kva er hovudsvakheita?", "", ch.a, ch.c, ch.ty, "Eleven har berre spurt " + k + " av " + N + " elevar, og berre vener. Utvalet er for lite og representerer ikkje alle ungdommar.", { h: "Tenk på kven som er spurde, og kor mange dei er. Kan dei stå for alle ungdommar?" }); }
  if (t === 2) { const ch = choice(["Fleire og meir varierte svar", "Færre spørsmål", "Berre spørje dei beste venene sine", "Bruke ein penn med ei anna farge"], 0);
    return mk("Ein elev spurde " + k + " vener. Eleven konkluderer med at alle på trinnet med " + N + " elevar bruker " + nk(x) + " kr i månaden på " + c + ". Kva ville gjort konklusjonen sterkare?", "", ch.a, ch.c, ch.ty, "Ein konklusjon blir sterkare når han bygger på fleire svar frå ulike elevar. Då representerer utvalet trinnet betre.", { h: "Kva må til for at svara skal gjelde heile trinnet?" }); }
  if (t === 3) { // gjennomsnitt eller median
    let a, b, m, cc; do { a = pick([100, 150, 200, 250, 300]); b = pick([100, 150, 200, 250, 300]); m = pick([600, 700, 800, 900, 1000, 1200]); cc = 3 * m - a - b; } while (cc < 4 * Math.max(a, b) || m < 2.5 * Math.max(a, b) || cc % 50 !== 0 || cc > 3500);
    const ch = choice(["Gjennomsnittet blir dratt opp av éin høg verdi, så medianen passar betre", "Ola skulle ha lagt saman tala i staden for å dele", "Ola skulle ha brukt det største talet", "Det er ingenting feil med påstanden"], 0);
    return mk("Ei gruppe med 3 elevar bruker " + a + ", " + b + " og " + nk(cc) + " kr i månaden på " + c + ". Ola reknar ut gjennomsnittet og seier at ein vanleg elev bruker " + nk(m) + " kr. Kva er svakheita?", "", ch.a, ch.c, ch.ty,
      "Summen er " + a + " + " + b + " + " + nk(cc) + " = " + nk(a + b + cc) + ". Gjennomsnittet er " + nk(a + b + cc) + " : 3 = " + nk(m) + " kr, men det er dratt opp av det eine store beløpet. Medianen er " + Math.max(a, b) + " kr og passar betre.", { h: "Rekn ut gjennomsnittet. Er det nær dei fleste tala, eller er det dratt opp av eit enkelt tal?" });
  }
  if (t === 4) { const X = pick([["et frukost kvar dag", "betre karakterar"], ["trenar tre gonger i veka", "betre karakterar"], ["sykler til skulen", "betre konsentrasjon"], ["les ei bok i veka", "betre karakterar"]]), ch = choice(["Ein samanheng viser ikkje at det eine fører til det andre", "Undersøkinga må ha minst 1 000 elevar", "Ein kan ikkje måle karakterar", "Ein skal alltid bruke gjennomsnitt"], 0);
    return mk("Ei undersøking blant " + N + " elevar viser at dei som " + X[0] + ", har " + X[1] + ". Ein elev konkluderer med at det første gir det andre. Kva er svakheita?", "", ch.a, ch.c, ch.ty, "At to ting høyrer saman, betyr ikkje at det eine fører til det andre. Andre forhold kan forklare begge delane.", { h: "Kan det finnast ei anna forklaring som passar begge delane av funnet?" }); }
  const ch = choice(["Tilfeldig valde elevar frå alle klassetrinn", "Berre elevane i same klasse", "Berre venene dine", "Dei fem første i kantinekøa"], 0);
  return mk("Du vil vite kva elevane på ein skule med " + N + " elevar bruker på " + c + ". Kva utval gir den sikraste konklusjonen?", "", ch.a, ch.c, ch.ty, "Eit tilfeldig utval frå alle klassetrinn representerer skulen best. Dei andre utvala er skeive eller for små.", { h: "Kva utval ligg nærast skulen som heilskap?" });
});


/* ================================================================ v9.2 (B1): nye typar for kompetansemåla etter 8. og 9. trinn
 * Kvar type: deterministisk frå frø, rett svar rekna frå parametrane (ikkje frå visingsteksten), tre ulike og truverdige feilalternativ der svaret er eit val.
 * 8. trinn: n.reg.eigenskap, n.reg.hovud, n.tal.primbrok, n.alg.figurmonster, n.alg.figuruttrykk, n.funk.lineartilbod, n.funk.rep, n.prog.forbetre.
 * 9. trinn: n.geo.kongruens, n.geo.figureigenskap, n.geo.trekantulik, n.geo.trekanttype, n.geo.endreforut, n.stat.misvisande, n.stat.synspunkt, n.prog.sannsyn. */
const val4 = (rett, feil) => choice([rett].concat(feil), 0);
/** Prøver parametersett til vilkåret held (maks 400 trekk). Faller attende på eit fast, gyldig sett, slik at generatoren aldri kastar feil. */
const finn = (gen, ok, fall) => { for (let i = 0; i < 400; i++) { const v = gen(); if (ok(v)) return v; } return fall; };
const pfaktorar = x => { const f = []; for (let d = 2; d * d <= x; d++) while (x % d === 0) { f.push(d); x /= d; } if (x > 1) f.push(x); return f; };
const pfTekst = f => f.join(" · ");
const NAMN_B = ["Ida", "Ola", "Sara", "Jonas", "Emma", "Elias", "Nora", "Filip", "Maja", "Aksel"];
const STOR = s => s.replace(/^./, c => c.toUpperCase());

/* ---------------------------------------------------------------- M08-02: eigenskapar ved rekning */
S("reg.eigenskap", "h1", "Rekneeigenskapar", 1, false, () => {
  const EIG = ["Kommutativ eigenskap", "Assosiativ eigenskap", "Distributiv eigenskap", "Reglane for reknerekkjefølgje"];
  const [a, b, c] = finn(() => [R(2, 9), R(2, 9), R(2, 9)], v => v[0] !== v[1] && v[1] !== v[2] && v[0] !== v[2], [3, 5, 7]);
  const hi = Math.max(b, c), lo = Math.min(b, c), t = pick([1, 2, 3]);
  const E = [
    tilf() < 0.5 ? a + " + " + b + " = " + b + " + " + a : a + " · " + b + " = " + b + " · " + a,
    tilf() < 0.5 ? "(" + a + " + " + b + ") + " + c + " = " + a + " + (" + b + " + " + c + ")" : "(" + a + " · " + b + ") · " + c + " = " + a + " · (" + b + " · " + c + ")",
    tilf() < 0.5 ? a + " · (" + hi + " + " + lo + ") = " + a + " · " + hi + " + " + a + " · " + lo : a + " · (" + hi + " − " + lo + ") = " + a + " · " + hi + " − " + a + " · " + lo,
    a + " + " + b + " · " + c + " = " + a + " + (" + b + " · " + c + ")"];
  const FORKL = ["Kommutativ eigenskap: rekkjefølgja på tala kan byttast ved pluss og ved gonging, a + b = b + a og a · b = b · a.",
    "Assosiativ eigenskap: parentesen kan flyttast ved pluss og ved gonging, (a + b) + c = a + (b + c).",
    "Distributiv eigenskap: gonging kan fordelast over pluss og minus, a · (b + c) = a · b + a · c.",
    "Gonging blir rekna før pluss, så parentesen rundt b · c endrar ingenting."];
  const HINT = ["Kva er endra mellom venstre og høgre side: rekkjefølgja på tala eller plasseringa av parentesen?", "Sjå på kva som er flytta: tala eller parentesen?", "Sjå på talet framfor parentesen. Kva skjer med det på høgre side?", "Kva rekneart blir gjort først?"];
  if (t === 1) { const k = R(0, 3), ch = choice(EIG, k);
    return mk("Kva for ein eigenskap eller regel viser likskapen?", E[k], ch.a, ch.c, ch.ty, FORKL[k], { h: HINT[k] }); }
  if (t === 2) { const k = R(0, 2), NAVN = ["kommutative", "assosiative", "distributive"], ch = choice(E, k);
    return mk("Kva for ein likskap viser den " + NAVN[k] + " eigenskapen?", "", ch.a, ch.c, ch.ty, FORKL[k], { h: HINT[k] }); }
  const k = R(0, 2), nm = pick(NAMN_B), m = 10 * R(2, 9) + R(2, 9), u = m % 10;
  const HIST = [nm + " byter plass på tala og reknar " + b + " · " + a + " i staden for " + a + " · " + b + ".",
    nm + " flyttar parentesen og reknar (" + a + " · " + b + ") · " + c + " i staden for " + a + " · (" + b + " · " + c + ").",
    nm + " reknar " + a + " · " + m + " som " + a + " · " + (m - u) + " + " + a + " · " + u + "."];
  const ch = choice(EIG, k);
  return mk(HIST[k] + " Kva for ein eigenskap bruker " + nm + "?", "", ch.a, ch.c, ch.ty, FORKL[k], { h: HINT[k] });
});

S("reg.hovud", "h1", "Smart hovudrekning", 2, false, () => {
  if (tilf() < 0.5) { // omgruppering: finn paret som gir eit rundt tal
    const PAR = [[25, 4], [5, 2], [25, 8], [125, 8], [5, 4], [15, 2], [35, 2], [45, 2], [55, 2], [65, 2], [75, 4], [25, 12], [5, 6], [5, 8], [75, 2], [85, 2], [95, 2], [35, 4]];
    const [p, q, m] = finn(() => { const pq = pick(PAR); return [pq[0], pq[1], R(3, 49)]; }, v => (v[0] * v[1]) % 10 === 0 && (v[0] * v[2]) % 10 !== 0 && (v[1] * v[2]) % 10 !== 0 && v[2] !== v[0] && v[2] !== v[1], [25, 4, 17]);
    const rek = shuffle([p, m, q].slice());
    const ok = "Rekne " + p + " · " + q + " først, og gonge svaret med " + m, ch = val4(ok, ["Rekne " + m + " · " + q + " først, og gonge svaret med " + p, "Rekne " + p + " · " + m + " først, og gonge svaret med " + q, "Leggje saman " + p + " og " + q + " først, og gonge svaret med " + m]);
    return mk("Du skal rekne " + rek.join(" · ") + " i hovudet. Kva reknemåte gir eit rundt tal i første steg?", "", ch.a, ch.c, ch.ty, p + " · " + q + " = " + nk(p * q) + " er eit rundt tal, og " + nk(p * q) + " · " + m + " = " + nk(p * q * m) + ". Du kan flytte rundt på faktorane fordi gonging er kommutativ og assosiativ.", { h: "Kva for to av tala gir eit tal som endar på 0 når du gongar dei?" });
  }
  // distributiv: skriv talet som base minus eller pluss eit lite tal
  const a = R(3, 19), base = pick([20, 30, 40, 50, 60, 70, 80, 90, 100, 200]), d = R(1, 4), minus = tilf() < 0.6, m = minus ? base - d : base + d, s = minus ? "−" : "+", mot = minus ? "+" : "−";
  const rett = a + " · " + base + " " + s + " " + a + " · " + d, feil = [a + " · " + base + " " + s + " " + d, a + " · " + base + " " + mot + " " + a + " · " + d, base + " " + s + " " + a + " · " + d];
  const ch = val4(rett, feil);
  return mk("Du skal rekne " + a + " · " + m + " i hovudet og skriv " + m + " som " + base + " " + s + " " + d + ". Kva uttrykk er lik " + a + " · " + m + "?", "", ch.a, ch.c, ch.ty, a + " · " + m + " = " + a + " · (" + base + " " + s + " " + d + ") = " + a + " · " + base + " " + s + " " + a + " · " + d + " = " + nk(a * m) + ". Talet framfor parentesen skal gongast med begge ledda (distributiv eigenskap).", { h: "Talet " + a + " skal gongast med både " + base + " og " + d + "." });
});

/* ---------------------------------------------------------------- M08-03: primfaktorar i brøkrekning (krev kladd) */
S("tal.primbrok", "h2", "Primfaktorar i brøkrekning", 2, false, () => {
  const t = pick([1, 1, 2, 3]), G = [6, 10, 12, 14, 15, 18, 20, 21, 22, 24, 26, 28, 30, 33, 35];
  const gpq = finn(() => [pick(G), R(2, 13), R(2, 15)], v => v[1] < v[2] && gcd(v[1], v[2]) === 1 && v[0] * v[2] <= 300, [6, 5, 7]), [g, p, q] = gpq;
  if (t === 1) { // forkort med primfaktorar
    const N = g * p, Dn = g * q;
    return mk("Skriv teljaren og nemnaren som produkt av primfaktorar, og forkort brøken så mykje som råd.", fr(N, Dn), fty(p, q), frac(p, q, true), fty(p, q), N + " = " + pfTekst(pfaktorar(N)) + " og " + Dn + " = " + pfTekst(pfaktorar(Dn)) + ". Dei felles primfaktorane gir " + g + ". Då er " + N + "/" + Dn + " = " + p + "/" + q + ".", { h: "Forkort med alle primfaktorar som finst både i teljaren og i nemnaren." });
  }
  if (t === 2) { // fellesnemnar frå primfaktorar
    const DEN = [[12, 18], [12, 20], [18, 24], [15, 20], [14, 21], [10, 15], [20, 30], [12, 30], [18, 27], [24, 36], [16, 24], [15, 25]];
    const v = finn(() => { const dp = pick(DEN), d1 = dp[0], d2 = dp[1], a = R(1, d1 - 1), c = R(1, d2 - 1), L = d1 * d2 / gcd(d1, d2), s = a * (L / d1) + c * (L / d2), gg = gcd(s, L); return { d1, d2, a, c, L, p: s / gg, q: L / gg, ok: gcd(a, d1) === 1 && gcd(c, d2) === 1 && L / gg > 1 && s / gg < 2 * (L / gg) }; }, x => x.ok, { d1: 12, d2: 18, a: 5, c: 7, L: 36, p: 29, q: 36 });
    return mk("Rekn ut. Skriv nemnarane som produkt av primfaktorar og finn minste felles nemnar. Forkort svaret om det går.", fr(v.a, v.d1) + " + " + fr(v.c, v.d2), fty(v.p, v.q), frac(v.p, v.q, true), fty(v.p, v.q),
      v.d1 + " = " + pfTekst(pfaktorar(v.d1)) + " og " + v.d2 + " = " + pfTekst(pfaktorar(v.d2)) + ". Minste felles nemnar er " + v.L + ". " + v.a + "/" + v.d1 + " = " + (v.a * v.L / v.d1) + "/" + v.L + " og " + v.c + "/" + v.d2 + " = " + (v.c * v.L / v.d2) + "/" + v.L + ". Summen er " + (v.a * v.L / v.d1 + v.c * v.L / v.d2) + "/" + v.L + ((v.a * v.L / v.d1 + v.c * v.L / v.d2) === v.p && v.L === v.q ? ". Brøken kan ikkje forkortast." : " = " + fty(v.p, v.q) + "."), { h: "Ta med kvar primfaktor så mange gonger som han finst flest gonger i éin av nemnarane." });
  }
  const A = g * p, B = g * q, mfm = g * p * q;
  return mk("Finn den største felles faktoren til tala ved å bruke primfaktorane.", A + " og " + B, String(g), num(g), String(g), A + " = " + pfTekst(pfaktorar(A)) + " og " + B + " = " + pfTekst(pfaktorar(B)) + ". Dei felles primfaktorane gir " + g + ".",
    { h: "Finn primfaktorane til begge tala. Gong saman dei som er med i begge.", w: [[mfm, "Det er det minste felles multiplum. Du skal finne største felles faktor."], [pfaktorar(g)[0], "Du har berre teke med ein av dei felles primfaktorane."], [A + B, "Sjå kva du skal finne: den største faktoren som går opp i begge tala."]] });
});

/* ---------------------------------------------------------------- M08-04: figurmønster (krev kladd) */
/** Figurrekkje: figur n har n kolonnar (eller rader) med k brikker, pluss c ekstra brikker med stipla kant. form 0 = kvadrat, 1 = sirkel. rad = true: raderne vekser nedover. */
function monsterFig(k, c, form, rad) {
  const s = 18, g = 3, cell = s + g; let x0 = 14, body = "";
  const brikke = (x, y, stipla) => form === 1 ? '<circle cx="' + (x + s / 2) + '" cy="' + (y + s / 2) + '" r="' + (s / 2) + '" ' + (stipla ? 'fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"' : 'fill="var(--pril)" stroke="var(--pri)" stroke-width="2"') + "/>" : '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" ' + (stipla ? 'fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"' : 'fill="var(--pril)" stroke="var(--pri)" stroke-width="2"') + "/>";
  const H = rad ? 3 * cell + 8 + cell : k * cell + 8;
  for (let i = 1; i <= 3; i++) {
    let w = rad ? k * cell : i * cell;
    for (let j = 0; j < i; j++) for (let r = 0; r < k; r++) body += rad ? brikke(x0 + r * cell, 8 + j * cell, false) : brikke(x0 + j * cell, 8 + r * cell, false);
    for (let r = 0; r < c; r++) body += rad ? brikke(x0 + r * cell, 8 + i * cell + 8, true) : brikke(x0 + i * cell + 8, 8 + r * cell, true);
    if (c && !rad) w += 8 + cell; if (c && rad) w = Math.max(w, c * cell);
    body += tx(x0 + (w - g) / 2, H + 18, "Figur " + i, { size: 13 }); x0 += w + 26;
  }
  const lab = "Tre figurar av " + (form === 1 ? "runde" : "kvadratiske") + " brikker. Figur 1 har " + (k + c) + " brikker, figur 2 har " + (2 * k + c) + " brikker og figur 3 har " + (3 * k + c) + " brikker. Kvar ny figur får " + (rad ? "ei rad" : "ein kolonne") + " til med " + k + " brikker. " + c + (c === 1 ? " ekstra brikke" : " ekstra brikker") + " med stipla kant er med i alle figurane.";
  return svg(320, H + 30, body, lab);
}
const monsterParam = () => { const k = R(2, 4), c = R(1, Math.min(3, k)), form = R(0, 1), rad = tilf() < 0.5; return { k, c, form, rad, fig: monsterFig(k, c, form, rad) }; };
S("alg.figurmonster", "h5", "Figurmønster", 2, false, () => {
  const { k, c, fig } = monsterParam(), t = pick([1, 1, 2, 3]), N = R(5, 100);
  if (t === 1) { const svar = k * N + c;
    return mk("Figuren viser eit mønster. Kor mange brikker er det i figur " + N + "?", "", String(svar), num(svar), String(svar), "Kvar figur har " + k + " brikker meir enn den førre. Figur " + N + " har " + N + " · " + k + " + " + c + " = " + svar + " brikker.",
      { fig, h: "Tel kor mange brikker som kjem til for kvar ny figur. Hugs dei stipla brikkene.", w: [[k * N, "Du gløymde dei " + c + " stipla brikkene."], [k * (N + 1) + c, "Det er talet i figur " + (N + 1) + ". Rekn med figur " + N + "."], [(k + c) * N, "Dei stipla brikkene er med éin gong, ikkje i kvar figur."]] }); }
  if (t === 2) { const T = k * N + c;
    return mk("Figuren viser eit mønster. Kva figur har " + T + " brikker?", "", String(N), num(N), String(N), "Figur n har " + k + " · n + " + c + " brikker. " + T + " − " + c + " = " + (T - c) + ", og " + (T - c) + " : " + k + " = " + N + ". Det er figur " + N + ".",
      { fig, h: "Trekk frå dei stipla brikkene først. Resten er delt i kolonnar.", w: [[N + 1, "Du har rekna med ein figur for mykje."], [N - 1, "Du har rekna med ein figur for lite."], [T - c, "Det er talet på brikker i kolonnane, ikkje talet på figurar."]] }); }
  return mk("Figuren viser eit mønster. Kor mange brikker kjem det til for kvar ny figur?", "", String(k), num(k), String(k), "Frå figur 1 til figur 2 kjem det ein kolonne til med " + k + " brikker. Det same gjeld alle figurane.", { fig, h: "Samanlikn to figurar etter kvarandre.", w: [[k + c, "Dei " + c + " stipla brikkene er med i kvar figur frå før."], [2 * k + c, "Det er talet på brikker i figur 2."]] });
});
S("alg.figuruttrykk", "h5", "Uttrykk for figurmønster", 2, false, () => {
  const { k, c, fig } = monsterParam(), rett = tyPoly([[k, "n"], [c, ""]]), vis = poly([[k, "<i>n</i>"], [c, ""]]), u = tilf();
  if (u < 0.3) { const N = R(8, 60), svar = k * N + c;
    return mk("Figuren viser eit mønster. Talet på brikker i figur " + V("n") + " er " + vis + ". Kor mange brikker er det i figur " + N + "?", "", String(svar), num(svar), String(svar), "Set inn n = " + N + ": " + k + " · " + N + " + " + c + " = " + svar + ".", { fig, h: "Set inn figurnummeret i staden for n.", w: [[k * N, "Du gløymde dei " + c + " stipla brikkene."], [(k + c) * N, "Dei stipla brikkene er med éin gong, ikkje i kvar figur."], [k + c + N, "Du skal gonge " + k + " med figurnummeret, ikkje leggje til."]] }); }
  if (u < 0.6) return mk("Figuren viser eit mønster. Skriv eit uttrykk for talet på brikker i figur " + V("n") + ".", "", vis, { t: "expr", v: rett, vars: "n" }, rett, "Kvar figur har " + k + " brikker meir enn den førre, og " + c + (c === 1 ? " stipla brikke er" : " stipla brikker er") + " med i alle: " + k + "n + " + c + ". Kontroll: figur 1 har " + k + " + " + c + " = " + (k + c) + " brikker.", { fig, h: "Kor mange brikker kjem til for kvar ny figur? Kor mange er med i alle?" });
  const ch = choice([k + "n + " + c, (k + c) + "n", k + "n − " + c, "n + " + (k + c - 1)], 0);
  return mk("Figuren viser eit mønster. Kva uttrykk viser talet på brikker i figur " + V("n") + "?", "", ch.a, ch.c, ch.ty, "Figur 1 har " + (k + c) + " brikker og figur 2 har " + (2 * k + c) + ". Det kjem " + k + " brikker til for kvar figur, og " + c + " er med frå starten: " + k + "n + " + c + ".", { fig, h: "Prøv uttrykket på figur 1, 2 og 3. Berre eitt uttrykk passar alle tre." });
});

/* ---------------------------------------------------------------- M08-08 og M08-09: funksjonar i praktiske situasjonar og representasjonar */
const TILBOD = [{ b: "Leigefirma", pr: "kr per time", fl: "timar", et: "time", st: "startpris" }, { b: "Mobilselskap", pr: "kr per GB", fl: "GB", et: "GB", st: "fast pris" }, { b: "Drosjeselskap", pr: "kr per km", fl: "kilometer", et: "kilometer", st: "startpris" }];
S("funk.lineartilbod", "h7", "Samanlikne to tilbod", 2, false, () => {
  const C = pick(TILBOD), t = pick([1, 2, 3, 4]);
  const [s1, s2, a1, a2] = finn(() => [10 * R(2, 20), 10 * R(2, 20), R(3, 25), R(3, 25)], v => v[0] !== v[1] && v[2] !== v[3] && (v[2] > v[3]) !== (v[0] > v[1]) && v[0] !== v[3] && v[1] !== v[2] && v[0] !== v[2] && v[1] !== v[3], [50, 20, 8, 15]);
  const tekst = C.b + " A har " + C.st + " " + s1 + " kr og " + a1 + " " + C.pr + ". " + C.b + " B har " + C.st + " " + s2 + " kr og " + a2 + " " + C.pr + ".", uttr = "A: y = " + a1 + "x + " + s1 + ",   B: y = " + a2 + "x + " + s2;
  if (t === 1) { const ch = val4("Prisen aukar med " + a1 + " kr for kvar " + C.et, ["Prisen du betaler før du har brukt noko", "Kor mange " + C.fl + " du får for pengane", "Heile prisen for " + a1 + " " + C.fl]);
    return mk(tekst + " Kva fortel talet " + a1 + " i tilbodet frå A?", uttr, ch.a, ch.c, ch.ty, "Talet framfor x er stigingstalet. Det viser kor mykje prisen aukar for kvar " + C.et + ". Talet " + s1 + " er " + (C.st === "fast pris" ? "den faste prisen" : "startprisen") + ".", { h: "Talet framfor x seier kor mykje y aukar når x aukar med 1." }); }
  if (t === 2) { const ch = val4(STOR(C.st) + ": det du betaler før du har brukt noko", ["Kor mykje prisen aukar for kvar " + C.et, "Prisen for " + s1 + " " + C.fl, "Kor mange " + C.fl + " du kan bruke gratis"]);
    return mk(tekst + " Kva fortel talet " + s1 + " i tilbodet frå A?", uttr, ch.a, ch.c, ch.ty, "Talet " + s1 + " er konstantleddet. Det er prisen når x = 0, altså det du betaler før du har brukt noko.", { h: "Kva blir prisen når x = 0?" }); }
  const stig = t === 3, A = stig ? (a1 > a2 ? "A" : "B") : (s1 < s2 ? "A" : "B"), B2 = A === "A" ? "B" : "A", vA = stig ? (A === "A" ? a1 : a2) : (A === "A" ? s1 : s2), vB = stig ? (A === "A" ? a2 : a1) : (A === "A" ? s2 : s1);
  const kva = stig ? "høgast pris per " + C.et : "lågast " + C.st, anna = stig ? "høgast " + C.st : "lågast pris per " + C.et; /* anna: det andre kriteriet. Det er sant for B, men gjeld ikkje spørsmålet, og usant for A */
  const ch = val4("Tilbod " + A + ", fordi " + A + " har " + kva, ["Tilbod " + B2 + ", fordi " + B2 + " har " + kva, "Tilbod " + B2 + ", fordi " + B2 + " har " + anna, "Tilbod " + A + ", fordi " + A + " har " + anna]);
  return mk(tekst + (stig ? " Kva tilbod får raskast aukande pris?" : " Kva tilbod har lågast pris når du ikkje har brukt noko?"), uttr, ch.a, ch.c, ch.ty, stig ? "Stigingstalet viser kor fort prisen aukar. " + A + " har " + vA + " mot " + vB + ", så " + A + " aukar raskast." : "Konstantleddet er prisen når x = 0. " + A + " har " + vA + " kr mot " + vB + " kr, så " + A + " har lågast pris frå starten.",
    { h: stig ? "Samanlikn talet framfor x i dei to tilboda." : "Samanlikn konstantleddet i dei to tilboda." });
});

S("funk.rep", "h7", "Tabell, graf og uttrykk", 2, false, () => {
  const t = pick([1, 2, 3, 4, 5]), [a, s] = finn(() => [R(2, 15), R(10, 90)], v => v[0] !== v[1], [12, 40]);
  const pkt = (aa, bb, xs) => xs.map(x => "(" + x + ", " + (aa * x + bb) + ")").join(", "), uttr = (aa, bb) => "y = " + aa + "x + " + bb, rett = uttr(a, s);
  const alleUttr = [rett, uttr(s, a), "y = " + (a + s) + "x", "y = " + a + "x − " + s];
  if (t === 1) { // tabell → uttrykk
    const xs = pick([[1, 2, 3, 4], [0, 1, 2, 3], [2, 4, 6, 8]]), tab = tbl(["x"].concat(xs), [["y"].concat(xs.map(x => a * x + s))]), ch = choice(alleUttr, 0);
    return mk("Tabellen viser ein lineær funksjon. Kva uttrykk passar til tabellen?", tab, ch.a, ch.c, ch.ty, (xs[1] - xs[0] === 1 ? "Auken i y er " + a + " for kvart steg i x" : "Når x aukar med " + (xs[1] - xs[0]) + ", aukar y med " + a * (xs[1] - xs[0]) + ". Det gir " + a + " for kvart steg på 1 i x") + ", så stigingstalet er " + a + ". Når x = 0 er y = " + s + ", så uttrykket er y = " + a + "x + " + s + ".", { h: "Finn kor mykje y aukar når x aukar med 1, og kva y er når x = 0." }); }
  if (t === 2) { // uttrykk → punkt
    const xs = [1, 2, 3], ch = choice([pkt(a, s, xs), pkt(s, a, xs), pkt(a + s, 0, xs), pkt(a, -s, xs)], 0);
    return mk("Funksjonen er gitt ved uttrykket. Kva punkt ligg på grafen?", rett, ch.a, ch.c, ch.ty, "Set inn x = 1, 2 og 3: y = " + a + " · 1 + " + s + " = " + (a + s) + ", y = " + a + " · 2 + " + s + " = " + (2 * a + s) + ", y = " + a + " · 3 + " + s + " = " + (3 * a + s) + ".", { h: "Set inn x-verdiane i uttrykket og rekn ut y." }); }
  if (t === 3) { // situasjon → uttrykk
    const E = pick([["time", "timar"], ["kilometer", "kilometer"], ["dag", "dagar"]]), ch = choice(alleUttr, 0);
    return mk("Ein tilbydar tek " + s + " kr i startpris og " + a + " kr for kvar " + E[0] + ". Kva uttrykk viser prisen y for x " + E[1] + "?", "", ch.a, ch.c, ch.ty, "Startprisen " + s + " kr er med éin gong. For kvar " + E[0] + " kjem det " + a + " kr til: y = " + a + "x + " + s + ".", { h: "Kva er fast, og kva aukar for kvar eining?" }); }
  if (t === 4) { // graf → punkt. Startverdien ligg på ei rutelinje (multiplar av 10), og stigingstalet er lite, slik at punkta kan lesast av
    const a = R(5, 9), s = 10 * R(2, 8), W = 300, H = 220, x0 = 36, y0 = 190, xm = 4, stp = a * xm + s <= 100 ? 10 : 20, ym = Math.ceil((a * xm + s) / stp) * stp, sx = (W - x0 - 14) / xm, sy = (y0 - 14) / ym; let b = "";
    for (let i = 0; i <= xm; i++) { const X0 = x0 + i * sx; b += '<path d="M' + X0 + " " + y0 + 'V14" stroke="var(--grid)" stroke-width="1"/>' + tx(X0, y0 + 16, String(i), { size: 12 }); }
    for (let v = 0; v <= ym; v += stp) { const Y0 = y0 - v * sy; b += '<path d="M' + x0 + " " + Y0 + "H" + (W - 14) + '" stroke="var(--grid)" stroke-width="1"/>' + tx(x0 - 6, Y0 + 4, String(v), { size: 12, anchor: "end" }); }
    b += '<path d="M' + x0 + " " + y0 + "V10M" + x0 + " " + y0 + "H" + (W - 8) + '" stroke="currentColor" stroke-width="2" fill="none"/>';
    b += '<path d="M' + x0 + " " + (y0 - s * sy) + "L" + (x0 + xm * sx) + " " + (y0 - (a * xm + s) * sy) + '" stroke="var(--pri)" stroke-width="3" fill="none"/>';
    for (let x = 0; x <= xm; x++) b += '<circle cx="' + (x0 + x * sx) + '" cy="' + (y0 - (a * x + s) * sy) + '" r="4" fill="var(--pri)"/>';
    const fig = svg(W, H, b, "Graf med x-aksen frå 0 til 4 og y-aksen frå 0 til " + ym + ". Ei rett linje går gjennom punkta (0, " + s + "), (1, " + (a + s) + "), (2, " + (2 * a + s) + "), (3, " + (3 * a + s) + ") og (4, " + (4 * a + s) + ").");
    const xs = [0, 2, 4], ch = choice([pkt(a, s, xs), pkt(a + 3, s, xs), pkt(a - 3, s, xs), pkt(a, 0, xs)], 0);
    return mk("Grafen viser ein lineær funksjon. Kva punkt ligg på grafen?", "", ch.a, ch.c, ch.ty, "Grafen startar i (0, " + s + ") og aukar med " + a + " for kvart steg i x. Punkta er " + pkt(a, s, xs) + ".", { fig, h: "Les av kor grafen skjer y-aksen, og kor mykje y aukar når x aukar med 1." }); }
  const SIT = (aa, bb) => "Ein tilbydar tek " + bb + " kr i startpris og " + aa + " kr per time.", ch = choice([SIT(a, s), SIT(s, a), "Ein tilbydar tek " + (a + s) + " kr per time.", "Ein tilbydar tek " + a + " kr per time, og du får " + s + " kr i rabatt."], 0);
  return mk("Kva situasjon passar til uttrykket?", rett, ch.a, ch.c, ch.ty, "Talet framfor x er " + a + ": det er kostnaden for kvar eining. Konstantleddet " + s + " er det du betaler frå starten.", { h: "Talet framfor x er kostnaden per eining. Det siste talet er startprisen." });
});

/* ---------------------------------------------------------------- M08-10: teste og forbetre program */
S("prog.forbetre", "v8", "Teste og forbetre program", 2, false, () => {
  const t = pick([1, 2, 3, 4]);
  if (t === 1) { const nn = R(4, 8), bad = (nn - 1) * nn / 2, good = nn * (nn + 1) / 2, kode = "n = " + nn + "\ns = 0\nfor i in range(1, n):\n    s = s + i\nprint(s)";
    const ch = val4("Det skriv ut " + bad + ", ikkje " + good + ". Retting: range(1, n + 1)", ["Det skriv ut " + good + ". Programmet er rett.", "Det skriv ut " + bad + ". Retting: byte + med − i løkka", "Det skriv ut " + good + ". Retting: range(0, n)"]);
    return mk("Programmet skal rekne ut summen 1 + 2 + … + " + nn + ". Køyr programmet i hovudet og finn feilen. Kva er rett?", "", ch.a, ch.c, ch.ty, "range(1, n) gir 1, 2, …, " + (nn - 1) + ", så " + nn + " blir ikkje med. Summen blir " + bad + ". Med range(1, n + 1) blir summen " + good + ".", { code: kode, h: "range(1, n) stoppar før n. Kva tal blir lagde saman?" }); }
  if (t === 2) { const lst = shuffle([R(-9, -2), R(-9, -2) - 10, R(-9, -2) - 20, R(-9, -2) - 30]), mx = Math.max.apply(null, lst);
    const kode = "tal = [" + lst.join(", ") + "]\nstorst = 0\nfor x in tal:\n    if x > storst:\n        storst = x\nprint(storst)";
    const ch = val4("Det skriv ut 0, men største tal er " + n(mx) + ". Retting: storst = tal[0]", ["Det skriv ut " + n(mx) + ". Programmet er rett.", "Det skriv ut 0, men største tal er " + n(mx) + ". Retting: bruke < i staden for >", "Det skriv ut " + n(lst[lst.length - 1]) + ". Retting: byte plass på tala i lista"]);
    return mk("Programmet skal finne det største talet i lista. Køyr programmet i hovudet. Kva er rett?", "", ch.a, ch.c, ch.ty, "Alle tala er negative, så x > storst er aldri sant når storst er 0. Programmet skriv ut 0. Når storst startar på det første talet, " + n(lst[0]) + ", blir svaret " + n(mx) + ".", { code: kode, h: "Er nokon av tala i lista større enn 0?" }); }
  if (t === 3) { const lst = finn(() => [R(1, 9), R(1, 9), R(1, 9)], v => (v[0] + v[1] + v[2]) % 3 !== 0, [2, 3, 4]), sum = lst[0] + lst[1] + lst[2], q = Math.floor(sum / 3), ekte = Math.round(sum / 3 * 100) / 100, kode = "tal = [" + lst.join(", ") + "]\nsnitt = sum(tal) // len(tal)\nprint(snitt)";
    const ch = val4("Det skriv ut " + q + ", men gjennomsnittet er " + n(ekte) + ". Retting: bruke / i staden for //", ["Det skriv ut " + n(ekte) + ". Programmet er rett.", "Det skriv ut " + q + ", men gjennomsnittet er " + n(ekte) + ". Retting: dele på 2", "Det skriv ut " + sum + ". Retting: fjerne len(tal)"]);
    return mk("Programmet skal skrive ut gjennomsnittet av tala. Køyr programmet i hovudet. Kva er rett?", "", ch.a, ch.c, ch.ty, "sum(tal) er " + sum + " og len(tal) er 3. Operatoren // gir heiltalsdelen, " + q + ". Med / blir svaret " + n(ekte) + ".", { code: kode, h: "Operatoren // gir berre heiltalsdelen av ein deling." }); }
  const a1 = R(3, 9), b1 = 2 * R(1, 4) + 1, kode = "def snitt(a, b):\n    return a + b / 2\n\nprint(snitt(" + a1 + ", " + b1 + "))", mal = (a1 + b1) / 2, feilV = a1 + b1 / 2;
  const ch = val4("Det skriv ut " + n(feilV) + ", men gjennomsnittet er " + n(mal) + ". Retting: (a + b) / 2", ["Det skriv ut " + n(mal) + ". Funksjonen er rett.", "Det skriv ut " + n(feilV) + ", men gjennomsnittet er " + n(mal) + ". Retting: a + b", "Det skriv ut " + n(a1 + b1) + ". Retting: a / 2 + b"]);
  return mk("Funksjonen skal finne gjennomsnittet av to tal. Test han med dei tala som står i kallet. Kva er rett?", "", ch.a, ch.c, ch.ty, "Deling kjem før pluss, så b / 2 blir rekna først: " + a1 + " + " + n(b1 / 2) + " = " + n(feilV) + ". Rett uttrykk er (a + b) / 2 = " + n(mal) + ".", { code: kode, h: "Kva blir rekna først i a + b / 2?" });
});

/* ---------------------------------------------------------------- M09-02: kongruens og eigenskapar ved firkantar */
const likTre = (x, y) => { const p = x.slice().sort((u, v) => u - v), q = y.slice().sort((u, v) => u - v); return p[0] * q[1] === p[1] * q[0] && p[1] * q[2] === p[2] * q[1]; };
S("geo.kongruens", "v2", "Kongruente figurar", 2, false, () => {
  const t = pick([1, 1, 2, 3]);
  if (t === 1) {
    const v = finn(() => { const a = R(3, 9), b = R(a, 10), c = R(b, 12), kind = R(0, 2), A = [a, b, c]; let B;
      if (kind === 0) B = shuffle(A.slice()); else if (kind === 1) { const k = pick([2, 3]); B = shuffle(A.map(x => x * k)); } else { const d = pick([-2, -1, 1, 2]); B = shuffle([a, b, c + d]); }
      const kj = A.slice().sort((x, y) => x - y).join() === B.slice().sort((x, y) => x - y).join(), lik = likTre(A, B), tri = x => x[0] > 0 && x[1] > 0 && x[2] > 0 && x[0] + x[1] > x[2] && x[0] + x[2] > x[1] && x[1] + x[2] > x[0];
      return { A, B, kind, ok: new Set(A).size === 3 && tri(A) && tri(B) && (kind === 0 ? kj : kind === 1 ? !kj && lik : !kj && !lik) }; }, x => x.ok, { A: [4, 5, 7], B: [7, 4, 5], kind: 0 });
    const alt = ["Kongruente", "Formlike, men ikkje kongruente", "Verken kongruente eller formlike", "Kongruente, men ikkje formlike"], ch = choice(alt, v.kind);
    return mk("Trekant A har sidene " + v.A.join(" cm, ") + " cm. Trekant B har sidene " + v.B.join(" cm, ") + " cm. Kva er trekantane?", "", ch.a, ch.c, ch.ty, v.kind === 0 ? "Sidene er dei same i ein annan rekkjefølgje, så trekantane har same form og storleik. Dei er kongruente." : v.kind === 1 ? "Kvar side i B er gonga med same tal samanlikna med A, så formen er lik, men storleiken er ulik. Dei er formlike, men ikkje kongruente." : "Sidene er ikkje like, og dei er heller ikkje gonga med same tal. Trekantane er verken kongruente eller formlike.", { h: "Kongruente figurar har same form og same storleik. Formlike figurar har same form, men kan ha ulik storleik." }); }
  const rn = ["AB", "BC", "CA"], rn2 = ["DE", "EF", "FD"];
  if (t === 2) { const sid = finn(() => { const a = R(4, 9), b = R(a, 11), c = R(b, 13); return [a, b, c]; }, x => x[0] + x[1] > x[2] && new Set(x).size === 3, [5, 6, 8]), i = R(0, 2), vink = tilf() < 0.5;
    if (!vink) return mk("Trekantane ABC og DEF er kongruente, og A svarar til D, B til E og C til F. I trekant ABC er AB = " + sid[0] + " cm, BC = " + sid[1] + " cm og CA = " + sid[2] + " cm. Kor lang er " + rn2[i] + "?", "", sid[i] + " cm", num(sid[i]), String(sid[i]), "Sida " + rn2[i] + " svarar til sida " + rn[i] + ". Kongruente trekantar har like lange sider som svarar til kvarandre, så " + rn2[i] + " = " + sid[i] + " cm.", { h: "Finn kva side i ABC som svarar til " + rn2[i] + ".", w: [[sid[(i + 1) % 3], "Du har valt ei side som ikkje svarar til " + rn2[i] + "."], [sid[(i + 2) % 3], "Du har valt ei side som ikkje svarar til " + rn2[i] + "."]] });
    const [A, B] = finn(() => [R(40, 80), R(40, 90)], v => v[0] + v[1] < 150 && v[0] !== v[1] && 180 - v[0] - v[1] !== v[0] && 180 - v[0] - v[1] !== v[1], [50, 60]), vv = [A, B], vn = ["A", "B"], vn2 = ["D", "E"], j = R(0, 1);
    return mk("Trekantane ABC og DEF er kongruente, og A svarar til D, B til E og C til F. I trekant ABC er ∠A = " + A + "° og ∠B = " + B + "°. Kor stor er ∠" + vn2[j] + "?", "", vv[j] + "°", num(vv[j]), String(vv[j]), "∠" + vn2[j] + " svarar til ∠" + vn[j] + ". Kongruente trekantar har like store vinklar som svarar til kvarandre, så ∠" + vn2[j] + " = " + vv[j] + "°.", { h: "Finn kva vinkel i ABC som svarar til ∠" + vn2[j] + ".", w: [[vv[1 - j], "Du har valt ein vinkel som ikkje svarar til ∠" + vn2[j] + "."], [180 - A - B, "Det er ∠C. Sjå kva bokstav som svarar til " + vn2[j] + "."]] }); }
  const i = R(0, 2), ch = choice(rn2.concat([rn[i]]), i);
  return mk("Trekantane ABC og DEF er kongruente, og A svarar til D, B til E og C til F. Kva side i trekant DEF er like lang som " + rn[i] + "?", "", ch.a, ch.c, ch.ty, "A svarar til D, B til E og C til F. Sida " + rn[i] + " svarar då til " + rn2[i] + ".", { h: "Byt ut A, B og C med D, E og F i same rekkjefølgje." });
});

const FIRKANT = ["Kvadrat", "Rektangel", "Rombe", "Parallellogram"];
const FK_EIG = [
  [() => "alle sidene er " + R(3, 20) + " cm", () => { const a = R(3, 20); let b; do { b = R(3, 20); } while (b === a); return "sidene er " + a + " cm, " + b + " cm, " + a + " cm og " + b + " cm"; }, [1, 0, 1, 0]],
  [() => "alle vinklane er 90°", () => { const v = R(50, 85); return "to av vinklane er " + v + "° og to er " + (180 - v) + "°"; }, [1, 1, 0, 0]],
  [() => "diagonalane er begge " + R(4, 30) + " cm", () => { const a = R(5, 30); return "den eine diagonalen er " + a + " cm og den andre er " + (a + R(1, 6)) + " cm"; }, [1, 1, 0, 0]],
  [() => "diagonalane står vinkelrett på kvarandre", () => "diagonalane står ikkje vinkelrett på kvarandre", [1, 0, 1, 0]],
  [() => "motståande sider er parallelle", () => "motståande sider er ikkje parallelle", [1, 1, 1, 1]]];
const FK_PAASTAND = [["Eit rektangel er alltid eit kvadrat", false], ["Eit kvadrat er alltid eit rektangel", true], ["Ein rombe er alltid eit rektangel", false], ["Eit kvadrat er alltid ein rombe", true], ["Eit parallellogram er alltid eit rektangel", false], ["Eit rektangel er alltid eit parallellogram", true], ["Ein rombe er alltid eit parallellogram", true], ["Eit parallellogram er alltid ein rombe", false], ["Eit rektangel er alltid ein rombe", false], ["Ein rombe er alltid eit kvadrat", false], ["Eit parallellogram er alltid eit kvadrat", false], ["Eit kvadrat er alltid eit parallellogram", true]];
const FK_DIAG = [["Diagonalane i eit rektangel er like lange", true], ["Diagonalane i ein rombe er like lange", false], ["Diagonalane i ein rombe står vinkelrett på kvarandre", true], ["Diagonalane i eit rektangel står vinkelrett på kvarandre", false], ["Diagonalane i eit kvadrat er like lange og står vinkelrett på kvarandre", true], ["Diagonalane i eit parallellogram er alltid like lange", false], ["Diagonalane i eit parallellogram halverer kvarandre", true], ["Diagonalane i eit parallellogram står alltid vinkelrett på kvarandre", false], ["Diagonalane i eit rektangel er ikkje like lange", false]];
S("geo.figureigenskap", "v1", "Eigenskapar ved firkantar", 2, false, () => {
  const t = pick([1, 1, 1, 1, 2, 3]);
  if (t === 1) { // kva firkant er det?
    const v = finn(() => { const mal = R(0, 3), klu = shuffle(FK_EIG.map(e => [e, e[2][mal] === 1])), bruk = []; let sett = [0, 1, 2, 3];
      for (const [e, vv] of klu) { bruk.push([e, vv]); sett = sett.filter(s => (e[2][s] === 1) === vv); if (sett.length === 1) break; }
      return { mal, bruk, ok: sett.length === 1 && bruk.length >= 2 && bruk.length <= 3 }; }, x => x.ok, { mal: 2, bruk: [[FK_EIG[0], true], [FK_EIG[1], false]] });
    const ch = choice(FIRKANT, v.mal), tekst = v.bruk.map(([e, vv]) => STOR(vv ? e[0]() : e[1]())).join(". ") + ".";
    return mk("Ein firkant har desse eigenskapane. " + tekst + " Kva firkant er det? Vel det mest presise namnet.", "", ch.a, ch.c, ch.ty, FIRKANT[v.mal] + " er det mest presise namnet som passar med alle eigenskapane. Dei andre firkantane har minst éin eigenskap som ikkje stemmer, eller namnet er mindre presist (kvart kvadrat er til dømes òg eit rektangel).", { h: "Stryk ut firkantane som ikkje passar med éin eigenskap om gongen. Tala viser om sidene, vinklane eller diagonalane er like." }); }
  const BANK = t === 2 ? FK_PAASTAND : FK_DIAG, sann = BANK.filter(x => x[1]), usann = BANK.filter(x => !x[1]), rett = pick(sann), feil = shuffle(usann.slice()).slice(0, 3), ch = choice([rett[0]].concat(feil.map(x => x[0])), 0);
  return mk("Kva for ein av påstandane er rett?", "", ch.a, ch.c, ch.ty, "Påstanden «" + rett[0] + "» stemmer. Dei andre påstandane gjeld ikkje for alle firkantar av den typen.", { h: t === 2 ? "Ein firkant er eit rektangel når alle vinklane er 90°, og ein rombe når alle sidene er like lange." : "Tenk på eit rektangel som ikkje er eit kvadrat, og ein rombe som ikkje er eit kvadrat." });
});

/* ---------------------------------------------------------------- M09-04: sidelengder i trekantar */
S("geo.trekantulik", "v1", "Kan sidene lage ein trekant?", 2, false, () => {
  const t = pick([1, 1, 2, 3]);
  if (t === 1) { const gyldig = tilf() < 0.5; let sid;
    if (gyldig) { const a = R(2, 20), b = R(2, 20); sid = [a, b, R(Math.abs(a - b) + 1, a + b - 1)]; } else { const x = R(2, 14), y = R(2, 14); sid = [x, y, x + y + R(0, 5)]; }
    shuffle(sid); const s = sid.slice().sort((x, y) => x - y), sum = s[0] + s[1], J = "Ja, dei to korte sidene er til saman lengre enn den lengste", N = "Nei, dei to korte sidene er ikkje til saman lengre enn den lengste";
    const ch = choice([J, N, "Nei, ein trekant må ha tre ulike lange sider", "Ja, men berre når trekanten har ein rett vinkel"], gyldig ? 0 : 1);
    return mk("Tre pinnar er " + sid[0] + " cm, " + sid[1] + " cm og " + sid[2] + " cm lange. Kan dei lage ein trekant?", "", ch.a, ch.c, ch.ty, "Dei to korte sidene er " + s[0] + " + " + s[1] + " = " + sum + " cm, og den lengste er " + s[2] + " cm. " + (gyldig ? sum + " > " + s[2] + ", så pinnane kan lage ein trekant." : sum + " er ikkje større enn " + s[2] + ", så sidene rekk ikkje saman til ein trekant."), { h: "Samanlikn summen av dei to korte sidene med den lengste sida." }); }
  const a = R(3, 30), b = finn(() => R(2, 30), x => x !== a, a === 3 ? 4 : 3), lo = Math.abs(a - b), hi = a + b;
  if (t === 2) { const svar = hi - 1; return mk("To sider i ein trekant er " + a + " cm og " + b + " cm. Kva er den lengste heiltalslengda den tredje sida kan ha?", "", svar + " cm", num(svar), String(svar), "Den tredje sida må vere kortare enn " + a + " + " + b + " = " + hi + " cm. Den lengste heiltalslengda er " + svar + " cm.", { h: "Den tredje sida må vere kortare enn summen av dei to andre.", w: [[hi, "Då blir trekanten ei rett linje. Sida må vere kortare enn summen."], [lo + 1, "Det er den kortaste heiltalslengda. Du skal finne den lengste."], [Math.max(a, b), "Den tredje sida kan vere lengre enn den lengste av dei to sidene."]] }); }
  const svar = lo + 1; return mk("To sider i ein trekant er " + a + " cm og " + b + " cm. Kva er den kortaste heiltalslengda den tredje sida kan ha?", "", svar + " cm", num(svar), String(svar), "Den tredje sida må vere lengre enn forskjellen " + Math.max(a, b) + " − " + Math.min(a, b) + " = " + lo + " cm. Den kortaste heiltalslengda er " + svar + " cm.", { h: "Den tredje sida pluss den kortaste av dei to andre må vere lengre enn den lengste.", w: [[lo, "Då blir trekanten ei rett linje. Sida må vere lengre enn forskjellen."], [1, "Så kort kan sida berre vere om forskjellen er 0."], [Math.min(a, b), "Den tredje sida kan vere kortare enn den kortaste av dei to sidene."]] });
});

S("geo.trekanttype", "v1", "Type trekant frå sidelengder", 2, false, () => {
  const T = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]].reduce((o, x) => o.concat([1, 2, 3, 4, 5, 6].map(f => x.map(y => y * f)).filter(y => y[2] <= 40)), []);
  const v = finn(() => { const kind = pick([0, 0, 1, 1, 2, 2, 2]); if (kind === 0) { const x = pick(T); return { a: x[0], b: x[1], c: x[2], kind, ok: true }; } const a = R(3, 25), b = R(a, 28), c = R(b, 32), d = a * a + b * b - c * c; return { a, b, c, kind, ok: a + b > c && new Set([a, b, c]).size === 3 && (kind === 1 ? d > 0 : d < 0) }; }, x => x.ok, { a: 3, b: 4, c: 5, kind: 0 });
  const { a, b, c, kind } = v, sid = shuffle([a, b, c].slice()), q = a * a + b * b, c2 = c * c, rel = kind === 0 ? "=" : kind === 1 ? ">" : "<";
  const ch = choice(["Rettvinkla", "Spissvinkla", "Stumpvinkla", "Sidene kan ikkje lage ein trekant"], kind);
  return mk("Ein trekant har sidene " + sid.join(" cm, ") + " cm. Kva type trekant er det?", "", ch.a, ch.c, ch.ty, "Den lengste sida er " + c + " cm. " + a + "² + " + b + "² = " + q + " og " + c + "² = " + c2 + ". Sidan " + q + " " + rel + " " + c2 + (kind === 0 ? " er trekanten rettvinkla (Pytagoras)." : kind === 1 ? " er alle vinklane spisse." : " er den største vinkelen stump."),
    { h: "Samanlikn summen av kvadrata på dei to korte sidene med kvadratet på den lengste." });
});

/* ---------------------------------------------------------------- M09-05: endre føresetnader i geometriske problem (krev kladd) */
S("geo.endreforut", "v1", "Endre føresetnader i geometri", 2, false, () => {
  const t = pick([1, 1, 1, 2, 3, 3]);
  if (t === 1) { const O = 4 * R(4, 15), h = O / 2, brei = shuffle(Array.from({ length: Math.floor(h / 2) }, (_, i) => i + 1)).slice(0, 4).sort((x, y) => x - y);
    const rek = shuffle(brei.slice()), BOK = ["A", "B", "C", "D"], ar = rek.map(x => x * (h - x)), best = rek.indexOf(Math.max.apply(null, brei)), ch = choice(BOK.map(b => "Rektangel " + b), best);
    return mk("Fire rektangel har omkrins " + O + " cm. " + rek.map((x, i) => "Rektangel " + BOK[i] + " har sidene " + x + " cm og " + (h - x) + " cm").join(". ") + ". Kva rektangel har størst areal?", "", ch.a, ch.c, ch.ty, "Arealet er lengd · breidd: " + rek.map((x, i) => BOK[i] + ": " + x + " · " + (h - x) + " = " + ar[i]).join(", ") + " cm². Rektangel " + BOK[best] + " har størst areal. Med fast omkrins får du størst areal når rektangelet er så nær eit kvadrat som råd.", { h: "Rekn ut arealet for kvart rektangel. Omkrinsen er den same i alle." }); }
  if (t === 2) { const k = pick([2, 3, 4]), figur = pick(["eit kvadrat", "eit rektangel", "ein likesidig trekant"]), areal = tilf() < 0.5, rett = areal ? k * k : k, feil = areal ? [k, k * k * k, k * k + k] : [k * k, k * k * k, k + 1];
    const tekst = x => (areal ? "Arealet blir " + x + " gonger så stort" : "Omkrinsen blir " + x + " gonger så stor"), ch = val4(tekst(rett), feil.map(tekst));
    return mk("Alle sidene i " + figur + " blir gonga med " + k + ". Kva skjer med " + (areal ? "arealet" : "omkrinsen") + "?", "", ch.a, ch.c, ch.ty, areal ? "Både lengda og breidda blir gonga med " + k + ", så arealet blir gonga med " + k + " · " + k + " = " + k * k + "." : "Alle sidene blir gonga med " + k + ", så omkrinsen blir gonga med " + k + ".", { h: areal ? "Areal er lengd · breidd. Kva skjer med begge måla?" : "Omkrins er summen av sidene." }); }
  const p = R(1, 6), q = R(2, 5), areal = tilf() < 0.5;
  const ch = areal ? val4(q + "(x + " + p + ")", [q + "x + " + p, "x + " + p + " + " + q, (q + p) + "x"]) : val4("2(x + " + p + " + " + q + ")", ["x + " + p + " + " + q, "2x + " + p + " + " + q, "2(x + " + p + ") · " + q]);
  return mk("Eit rektangel har lengd x + " + p + " og breidd " + q + ". Kva uttrykk viser " + (areal ? "arealet" : "omkrinsen") + "?", "", ch.a, ch.c, ch.ty, areal ? "Arealet er lengd · breidd = (x + " + p + ") · " + q + " = " + q + "(x + " + p + "). Talet " + q + " skal gongast med begge ledda i parentesen." : "Omkrinsen er to lengder pluss to breidder: 2(x + " + p + ") + 2 · " + q + " = 2(x + " + p + " + " + q + ").", { h: areal ? "Areal er lengd gonga med breidd." : "Omkrins er summen av alle fire sidene." });
});

/* ---------------------------------------------------------------- M09-07 og M09-09: kritisk vurdering av statistikk */
function soyleFig(namn, verdi, ymin, ymax, steg) {
  const W = 320, H = 220, x0 = 44, y0 = 180, bw = 44, gap = (W - x0 - 14 - namn.length * bw) / (namn.length + 1), sy = (y0 - 16) / (ymax - ymin); let b = "";
  for (let v = ymin; v <= ymax + 1e-9; v += steg) { const Y0 = y0 - (v - ymin) * sy; b += '<path d="M' + x0 + " " + Y0 + "H" + (W - 8) + '" stroke="var(--grid)" stroke-width="1"/>' + tx(x0 - 6, Y0 + 4, String(v), { size: 12, anchor: "end" }); }
  b += '<path d="M' + x0 + " " + y0 + "V10M" + x0 + " " + y0 + "H" + (W - 8) + '" stroke="currentColor" stroke-width="2" fill="none"/>';
  namn.forEach((nm, i) => { const X0 = x0 + gap * (i + 1) + bw * i, hh = (verdi[i] - ymin) * sy; b += '<rect x="' + X0 + '" y="' + (y0 - hh) + '" width="' + bw + '" height="' + hh + '" fill="var(--pril)" stroke="var(--pri)" stroke-width="2"/>' + tx(X0 + bw / 2, y0 + 18, nm, { size: 13 }) + tx(X0 + bw / 2, y0 - hh - 5, String(verdi[i]), { size: 12 }); });
  return svg(W, H, b, "Søylediagram. " + namn.map((nm, i) => nm + ": " + verdi[i]).join(", ") + ". Y-aksen går frå " + ymin + " til " + ymax + ".");
}
S("stat.misvisande", "v4", "Misvisande framstillingar", 2, false, () => {
  const t = pick([1, 1, 2, 3, 3]);
  if (t === 1) { const nm = pick([["Klasse A", "Klasse B", "Klasse C"], ["Lag 1", "Lag 2", "Lag 3"], ["2022", "2023", "2024"]]), b = pick([60, 70, 80, 90]), v = [b + R(2, 4), b + R(5, 7), b + R(8, 10)];
    const ch = val4("Y-aksen startar ikkje på 0, så skilnadene ser mykje større ut enn dei er", ["Søylene er for tjukke", "Diagrammet manglar ein tittel", "Søylene har same farge"]);
    return mk("Diagrammet viser tal frå ei avis. Kvifor kan diagrammet gi eit misvisande inntrykk?", "", ch.a, ch.c, ch.ty, "Y-aksen startar på " + b + " og ikkje på 0. Då ser den høgaste søyla ut til å vere mange gonger høgare enn den lågaste, men skilnaden er berre " + (v[2] - v[0]) + ".", { fig: soyleFig(nm, v, b, b + 12, 2), h: "Sjå kor y-aksen startar." }); }
  if (t === 2) { const N = pick([100, 200, 400, 500, 1000]), k = pick([10, 20, 25]), p = pick([80, 85, 90, 95].filter(x => k * x % 100 === 0)), stad = pick([["eit treningssenter", "trenar jamleg"], ["ein sportsbutikk", "går på tur kvar veke"], ["ei bokhandel", "les ei bok i månaden"]]);
    const ch = val4("Utvalet er ikkje representativt: dei som vart spurde stod på ein stad der mange har denne vanen", ["Svaret er for høgt til å vere sant", "Avisa skulle ha spurt færre personar", "Prosentar kan ikkje brukast i ei avis"]);
    return mk("Ei lokalavis spurde " + k + " personar utanfor " + stad[0] + " og fann at " + p + " % " + stad[1] + ". Avisa skriv at " + p + " % av dei " + nk(N * 10) + " innbyggjarane i bygda " + stad[1] + ". Kva er hovudsvakheita?", "", ch.a, ch.c, ch.ty, "Dei som blir spurde utanfor " + stad[0] + ", er ikkje eit tilfeldig utval av innbyggjarane. Dei " + k + " svara seier lite om alle " + nk(N * 10) + ".", { h: "Kven er det avisa spør? Er dei som alle andre i bygda?" }); }
  const kat = pick([["Fotball", "Handball", "Dans"], ["Pizza", "Pasta", "Taco"], ["Buss", "Sykkel", "Til fots"]]), sum = pick([110, 115, 120, 125]);
  const d = finn(() => { const p1 = 5 * R(4, 10), p2 = 5 * R(3, 8); return [p1, p2, sum - p1 - p2]; }, x => x[2] >= 10 && x[2] % 5 === 0, [45, 35, sum - 80]);
  const ch = val4("Delane summerer til " + sum + " %, ikkje 100 %", ["Det manglar ein kategori som heiter «Anna»", "Sektordiagram kan ikkje vise prosent", "Det er for få kategoriar til eit sektordiagram"]);
  return mk("Ein elev vil lage eit sektordiagram av desse tala. Kva er problemet?", tbl(["Kategori", "Del"], kat.map((k2, i) => [k2, d[i] + " %"])), ch.a, ch.c, ch.ty, d.join(" + ") + " = " + sum + ", ikkje 100. Heile sirkelen er 100 %, så delane må gi til saman 100 %.", { h: "Legg saman alle prosentane. Kva skal summen vere i eit sektordiagram?" });
});

S("stat.synspunkt", "v4", "Same data, ulike synspunkt", 2, false, () => {
  const t = pick([1, 2, 3]);
  if (t === 1) { const lav = [R(30, 33), R(34, 37), R(38, 41), R(42, 45)], A = R(46, 60), H = 5 * A - lav[0] - lav[1] - lav[2] - lav[3], d = lav.concat([H]), med = d[2], sum = 5 * A;
    const ch = choice(["Direktøren: gjennomsnitt. Fagforeininga: median.", "Direktøren: median. Fagforeininga: gjennomsnitt.", "Direktøren: gjennomsnitt. Fagforeininga: typetal.", "Direktøren: typetal. Fagforeininga: median."], 0);
    return mk("Fem tilsette har desse månadslønene (tusen kr): " + shuffle(d.slice()).join(", ") + ". Direktøren seier at ei vanleg løn er " + A + " tusen kr, og fagforeininga seier at ho er " + med + " tusen kr. Kva sentralmål bruker kvar av dei?", "", ch.a, ch.c, ch.ty, "Summen er " + sum + ", og " + sum + " : 5 = " + A + " er gjennomsnittet. Medianen er det midtarste talet, " + med + ". Ingen verdi går att, så det finst ikkje noko typetal. Éi høg løn drar gjennomsnittet opp.", { h: "Rekn ut gjennomsnitt og median. Kva tal passar med kven?" }); }
  if (t === 2) { const v = finn(() => { const a1 = 100 * R(3, 8), pa = R(5, 15), b1 = 20 * R(1, 5), pb = 5 * R(5, 10); return { a1, pa, da: a1 * pa / 100, b1, pb, db: b1 * pb / 100 }; }, x => x.db < x.da && x.pb > x.pa, { a1: 400, pa: 10, da: 40, b1: 60, pb: 40, db: 24 });
    const ch = val4("Begge har rett: A auka mest i kroner, og B auka mest i prosent", ["Berre ordføraren har rett", "Berre opposisjonen har rett", "Verken ordføraren eller opposisjonen har rett"]);
    return mk("Budsjettet til to skular auka. Skule A: frå " + v.a1 + " til " + (v.a1 + v.da) + " tusen kr. Skule B: frå " + v.b1 + " til " + (v.b1 + v.db) + " tusen kr. Ordføraren seier at skule A fekk mest. Opposisjonen seier at skule B fekk mest. Kva stemmer?", "", ch.a, ch.c, ch.ty, "A auka med " + v.da + " tusen kr (" + v.da + " : " + v.a1 + " = " + v.pa + " %). B auka med " + v.db + " tusen kr (" + v.db + " : " + v.b1 + " = " + v.pb + " %). A fekk mest i kroner, og B fekk mest i prosent.", { h: "Rekn ut auken i kroner og i prosent for begge skulane." }); }
  const aar = [2018, 2019, 2020, 2021, 2022, 2023], v0 = 100 + 10 * R(0, 5), v1 = v0 - R(8, 12), v2 = v1 - R(8, 15), v = [v0, v1, v2, v2 + R(2, 4), 0, 0]; v[4] = v[3] + R(2, 4); v[5] = v[4] + R(2, 4);
  const ch = val4("Begge har rett, men dei bruker ulike startår", ["Berre Hanne har rett", "Berre Jonas har rett", "Verken Hanne eller Jonas har rett"]);
  return mk("Tabellen viser kor mange tusen som besøkte eit bibliotek kvart år. Hanne seier at besøka har gått ned frå 2018 til 2023. Jonas seier at dei har gått opp frå 2020 til 2023. Kva stemmer?", tbl(["År"].concat(aar), [["Tal"].concat(v)]), ch.a, ch.c, ch.ty, "Frå 2018 til 2023 gjekk talet frå " + v[0] + " til " + v[5] + ", ein nedgang. Frå 2020 til 2023 gjekk talet frå " + v[2] + " til " + v[5] + ", ein auke. Begge utsegna stemmer, men startåret er ulikt.", { h: "Samanlikn verdiane i dei to periodane Hanne og Jonas ser på." });
});

/* ---------------------------------------------------------------- M09-11: simulere tilfeldige forsøk med programmering */
S("prog.sannsyn", "v8", "Simulere sannsyn i Python", 2, false, () => {
  const t = pick([1, 1, 1, 2, 3]), N = pick([100, 150, 200, 250, 300, 400, 500, 1000, 2000, 5000]);
  if (t === 1) { const s = pick([6, 8, 10, 12, 20]), j = R(2, s - 1), KOND = [["kast == " + j, x => x === j], ["kast <= " + j, x => x <= j], ["kast > " + j, x => x > j], ["kast % 2 == 0", x => x % 2 === 0], ["kast >= " + j, x => x >= j]];
    const k = pick(KOND); let c = 0; for (let i = 1; i <= s; i++) if (k[1](i)) c++;
    const vis = x => n(Math.round(x * 100) / 100), alle = []; for (let i = 1; i < s; i++) { const v = vis(i / s); if (alle.indexOf(v) < 0) alle.push(v); }
    const vp = vis(c / s), feil = shuffle(alle.filter(x => x !== vp)), ch = val4("Omtrent " + vp, feil.slice(0, 3).map(x => "Omtrent " + x)), kode = "import random\ntel = 0\nfor i in range(" + N + "):\n    kast = random.randint(1, " + s + ")\n    if " + k[0] + ":\n        tel = tel + 1\nprint(tel / " + N + ")";
    return mk("Programmet simulerer kast med ein terning med " + s + " sider. Omtrent kva tal skriv det ut?", "", ch.a, ch.c, ch.ty, "Programmet tel kor mange av kasta som oppfyller vilkåret " + k[0] + ", og deler på " + N + ". Sannsynet er " + c + "/" + s + " ≈ " + vp + ", og den relative frekvensen ligg nær sannsynet.", { code: kode, h: "Kva er sannsynet for at eit kast oppfyller vilkåret? Programmet skriv ut den relative frekvensen." }); }
  if (t === 2) { const kode = "import random\ntel = 0\nfor i in range(" + N + "):\n    if random.randint(1, 6) == 6:\n        tel = tel + 1\nprint(tel)";
    const ch = val4("Programmet bruker tilfeldige tal, så resultatet varierer litt frå gong til gong", ["Variabelen tel blir ikkje sett til 0 i starten", "Løkka går eit ulikt tal gonger kvar gong", "Datamaskinen gløymer kva tal som er kasta"]);
    return mk("Du køyrer programmet fleire gonger og får litt ulike svar kvar gong. Kva er forklaringa?", "", ch.a, ch.c, ch.ty, "random.randint gir tilfeldige tal. Kvar gong programmet køyrer, blir det kasta nye tal. Svaret ligg som regel nær " + Math.round(N / 6) + ", men det varierer.", { code: kode, h: "Kva gjer random.randint?" }); }
  const lite = pick([50, 100]), stort = pick([10000, 100000]), ch = val4("Resultatet ligg som regel nærare sannsynet", ["Resultatet blir alltid nøyaktig lik sannsynet", "Resultatet blir mindre nøyaktig", "Resultatet endrar seg ikkje"]);
  const kode = "import random\ntel = 0\nfor i in range(" + lite + "):\n    if random.randint(1, 2) == 1:\n        tel = tel + 1\nprint(tel / " + lite + ")";
  return mk("Programmet kastar ei mynt " + lite + " gonger og skriv ut delen som vart kron. Kva skjer om du endrar " + lite + " til " + nk(stort) + " begge stader?", "", ch.a, ch.c, ch.ty, "Med fleire forsøk ligg den relative frekvensen som regel nærare sannsynet 1/2 = 0,5. Han blir likevel ikkje alltid nøyaktig 0,5.", { code: kode, h: "Jo fleire forsøk, jo mindre utslag gir tilfeldigheit." });
});


return { NY7 };
})();
export const NY7 = __nye7.NY7;
// ===== MODUL: js/tasks/trinn7.js (PROMPT 5) =====
// Trinnvariantar for trinn 7. Generatorane er skrivne frå grunnen for appen ut frå matematisk struktur, med eigne kontekstar.
// Mekanisme: motor.lag(id, frø, 7) bruker GEN7[id] når han finst. For trinn 10 blir GEN7 aldri lese, så utdata der er uendra.
// Kvar variant har minst tre malar, enklare tal og korte setningar, og løysingssteg der siste steg er «Svar: <fasit>».
const __trinn7 = (() => {
  const { R, pick, tilf, gcd, n, ty, nk, nr, fr, frv, fty, num, frac, mk, xs, V, X, sg, par, nz, red, kr, choice, KONTEKST } = __hjelp;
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
    const P = P7("1.2"), a = Rr(P.start), b = Rr(P.sokk); return mk("Temperaturen er " + n(a) + " °C. Han søkk med " + b + " gradar. Kva er temperaturen no?", n(a) + " − " + b, n(a - b) + " °C", num(a - b), ty(a - b), "Søkk betyr minus: " + n(a) + " − " + b + " = " + n(a - b) + ".", { steg: [n(a) + " − " + b, "= " + n(a - b), sv(ty(a - b))] }); };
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
  GEN7["p.tal.rekkje"] = () => { const t = R(1, 3);
    if (t === 1) { const a = R(1, 50), b = R(2, 9), c = R(5, 20), d = R(1, c - 1), r = a + b * (c - d); return mk("Rekn ut.", a + " + " + b + " · (" + c + " − " + d + ")", String(r), num(r), String(r), "Parentes, så gonging, så pluss.", { w: [[(a + b) * (c - d), "Gonginga kjem før plusset."]], steg: [c + " − " + d + " = " + (c - d), b + " · " + (c - d) + " = " + b * (c - d), a + " + " + b * (c - d) + " = " + r, sv(String(r))] }); }
    if (t === 2) { const a = R(1, 30), b = R(1, 30), c = R(2, 9), d = R(1, 50), r = (a + b) * c - d; return mk("Rekn ut.", "(" + a + " + " + b + ") · " + c + " − " + d, n(r), num(r), ty(r), "Parentes, så gonging, så minus.", { steg: [a + " + " + b + " = " + (a + b), (a + b) + " · " + c + " = " + (a + b) * c, (a + b) * c + " − " + d + " = " + n(r), sv(ty(r))] }); }
    const a = R(2, 12), b = R(2, 12), c = R(2, 12), d = R(2, 12), r = a * b + c * d; return mk("Rekn ut.", a + " · " + b + " + " + c + " · " + d, String(r), num(r), String(r), "Rekn begge gongingane først, legg så saman.", { w: [[(a * b + c) * d, "Begge gongingane skal reknast før plusset."]], steg: [a + " · " + b + " = " + a * b, c + " · " + d + " = " + c * d, a * b + " + " + c * d + " = " + r, sv(String(r))] }); };
  /* ---------------------------------------------------------------- h2 Brøk */
  function brok(maks) { let p, q; do { q = R(2, maks); p = R(1, q - 1); } while (gcd(p, q) !== 1); return [p, q]; }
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
  GEN7["4.2"] = () => { const P = P7("4.2"), t = R(1, 4); let a, k, b, c, d; do { a = Rr(P.nemnar); k = Rr(P.faktor); b = a * k; c = R(1, a - 1); d = R(1, b - 1); } while (b > P.maksNemnar || gcd(c, a) !== 1 || gcd(d, b) !== 1 || (t === 3 && c * k + d >= b) || (t === 4 && c * k + d < b));
    const h = t === 2 ? Rr(P.heile) : 0, p = (h * a + c) * k + d, steg = [c + "/" + a + " = " + c * k + "/" + b, c * k + " + " + d + " = " + (c * k + d), sv(fty(p, b))];
    if (t === 1) return mk("Legg saman.", fr(c, a) + " + " + fr(d, b), frv(p, b), frac(p, b), fty(p, b), "Skriv " + fr(c, a) + " som " + fr(c * k, b) + ".", { w: [[rn((c + d) / (a + b)), "Gjer nemnarane like før du legg saman."]], steg });
    if (t === 2) return mk("Legg saman. Svaret kan vere ein brøk eller eit blanda tal.", blanda(h, c, a) + " + " + fr(d, b), frv(p, b), frac(p, b), fty(p, b), "Skriv " + fr(c, a) + " som " + fr(c * k, b) + ". Hugs heile " + h + ".", { steg: [h + " " + c + "/" + a + " = " + (h * a + c) * k + "/" + b, (h * a + c) * k + " + " + d + " = " + p, sv(fty(p, b))] });
    const n1 = nm();
    if (t === 3) return mk(n1 + " et " + fr(c, a) + " av ei kake om morgonen og " + fr(d, b) + " om kvelden. Kor stor del av kaka åt " + n1 + " til saman?", "", frv(p, b), frac(p, b), fty(p, b), "Felles nemnar " + b + ": " + fr(c * k, b) + " + " + fr(d, b) + ".", { steg });
    return mk(n1 + " går " + fr(c, a) + " km til butikken og " + fr(d, b) + " km vidare til skulen. Kor langt går " + n1 + " til saman?", "", frv(p, b) + " km", frac(p, b), fty(p, b), "Felles nemnar " + b + ": " + fr(c * k, b) + " + " + fr(d, b) + ".", { steg }); };
  /* ---------------------------------------------------------------- h3 Prosent */
  GEN7["5.4"] = () => { const P = P7("5.4"), t = R(1, 3), N = 20 * Rr(P.pris), p = pick(P.prosent), rab = N * p / 100, ny = N - rab, vare = pick(["Ei jakke", "Eit par joggesko", "Ein sekk", "Eit brettspel", "Ein hjelm", "Ei klokke"]);
    if (t === 1) return mk(vare + " kostar " + nk(N) + " kr. Det er " + p + " % rabatt. Kva kostar vara no?", "", nk(ny) + " kr", num(ny), ty(ny), "Rabatt: " + n(rab) + " kr. " + nk(N) + " − " + n(rab) + " = " + nk(ny) + ".", { w: [[rab, "Det er rabatten. Spørsmålet er den nye prisen."]], steg: [p + " % av " + N + " = " + rab, N + " − " + rab + " = " + ny, sv(ty(ny))] });
    if (t === 2) return mk(vare + " kostar " + nk(N) + " kr. Du får " + p + " % rabatt. Kor mange kroner sparer du?", "", n(rab) + " kr", num(rab), ty(rab), p + " % av " + nk(N) + " = " + n(rab) + ".", { w: [[ny, "Det er den nye prisen. Spørsmålet er kor mykje du sparer."]], steg: [p + " % av " + N + " = " + rab, sv(ty(rab))] });
    return mk(vare + " er sett ned frå " + nk(N) + " kr til " + nk(ny) + " kr. Kor mange prosent er rabatten?", "", p + " %", num(p), String(p), "Rabatten er " + n(rab) + " kr. " + n(rab) + " av " + nk(N) + " er " + p + " %.", { steg: [N + " − " + ny + " = " + rab, rab + " : " + N + " · 100 = " + p, sv(String(p))] }); };
  /* ---------------------------------------------------------------- h6 Likningar */
  GEN7["8.1"] = () => { const t = R(1, 3), x = R(-20, 99), a = R(1, 99);
    if (t === 1) return mk("Løys likninga.", X + " + " + a + " = " + n(x + a), X + " = " + n(x), xs(x), "x=" + x, "Trekk frå " + a + " på begge sider.", { w: [[x + 2 * a, "For å få x åleine må du trekkje frå " + a + "."]], steg: ["x = " + n(x + a) + " − " + a, "x = " + n(x), sv("x=" + x)] });
    if (t === 2) return mk("Løys likninga.", X + " − " + a + " = " + n(x - a), X + " = " + n(x), xs(x), "x=" + x, "Legg til " + a + " på begge sider.", { w: [[x - 2 * a, "For å få x åleine må du leggje til " + a + "."]], steg: ["x = " + n(x - a) + " + " + a, "x = " + n(x), sv("x=" + x)] });
    return mk("Løys likninga.", a + " + " + X + " = " + n(x + a), X + " = " + n(x), xs(x), "x=" + x, "Kva tal må leggjast til " + a + " for å få " + n(x + a) + "?", { steg: ["x = " + n(x + a) + " − " + a, "x = " + n(x), sv("x=" + x)] }); };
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
    const P = P7("p.likn.tekst"), b = Rr(P.breidd), d = Rr(P.lengre), O = 2 * (b + b + d); return mk("Eit rektangel er " + d + " cm lengre enn det er breitt. Omkrinsen er " + O + " cm. Kor breitt er rektangelet?", X + " + " + X + " + " + d + " = " + O / 2, b + " cm", num(b), String(b), "Breidd og lengd er til saman halve omkrinsen: " + O + " : 2 = " + O / 2 + " cm.", { w: [[(O - d) / 2, "Breidda og lengda er til saman berre halve omkrinsen."]], steg: [O + " : 2 = " + O / 2, "x + x + " + d + " = " + O / 2, "2x = " + (O / 2 - d), "x = " + b, sv(String(b))] }); };
  /* ================================================================ v9.0 (økt 2b, D2): utvida trinnvariantar
   * PARAM7 samlar talområde og tal steg per type for dei typane som er skrivne om i 2b, slik at økt 2c (vanskegrad) kan styre dei.
   * Format: [min, maks] er heiltalsområde (begge med). «ledd» og «delar» er tal rekneoperasjonar eller delspørsmål.
   * Generatorane les berre PARAM7 og endrar det aldri. Trinn 10 bruker aldri GEN7, så AK9 er uråka. */
  const PARAM7 = {
    "p.tal.hovud": { gongMed: [5, 25, 50], gongMaks: 200, hundrar: [1, 19], unna: [1, 4], leggTil: [11, 99], tal: [11, 999], nesten: [9, 11, 99], kvart: [3, 250] },
    "p.tal.neg": { gongNeg: [2, 99], gongPos: [2, 9], delSvar: [2, 20], delMed: [2, 20], start: [1, 60], ledd: 3, leddTal: [1, 60] },
    "1.2": { start: [-15, 20], sokk: [1, 20] },
    "1.4": { tal: [1, 40], kor: [3, 4] },
    "1.7": { kaldast: [1, 30], stig: [1, 25], start: [-10, 25], fall: [1, 20], dognSkilnad: 25, perTime: [1, 5], timar: [2, 8], tidelar: [1, 300], varmareTidelar: [1, 200] },
    "p.likn.tekst": { breidd: [3, 30], lengre: [2, 10] },
    "2.6": { tal: [1001, 99999], desimalar: [1, 2] },
    "p.tal.avrund": { heile: [10000, 99999], til: [10, 100, 1000], desimal: [1001, 99999], overslagA: [18, 99], overslagB: [3, 9] },
    "3.1": { maksNemnar: 40, faktor: [2, 12] },
    "3.2": { maksNemnar: 20, faktor: [2, 16] },
    "3.4": { heile: [0, 9] },
    "p.brok.konv": { nemnarar: [2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 200, 250, 500, 1000], heile: [0, 2] },
    "4.2": { nemnar: [2, 12], faktor: [2, 6], maksNemnar: 48, heile: [1, 3] },
    "4.3": { nemnar: [2, 12], faktor: [2, 6], maksFelles: 40, heile: [1, 5] },
    "p.brok.pm": { nemnar: [2, 12], maksFelles: 40, heile: [1, 5] },
    "p.brok.del": { maksNemnar: 12, gong: [2, 50] },
    "5.1": { heile: [1, 99], over100: [101, 300], tideler: [1, 1999] },
    "5.2": { heile: [1, 99], over100: [101, 300], tideler: [1, 1999] },
    "5.3": { prosent: [1, 2, 5, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90], hovud: [10, 20, 25, 50], tal: [1, 250], sykkel: [25, 400], sykkelProsent: [5, 90] },
    "5.4": { pris: [3, 250], prosent: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75] },
    "5.5": { heilskap: [2, 4, 5, 8, 10, 20, 25, 40, 50, 80, 100, 125, 200, 250, 400, 500, 1000], maksDesimalar: 1 },
    "p.pros.del": { prosent: [5, 95], steg: 5, tal: [1, 150] },
    "8.2": { koeff: [2, 15], losning: [-50, 150], pakke: [2, 150] },
    "n.s.prosent": { elevar: [1, 40], prosent: [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80], innsamling: [10, 200], delar: 3 },
    "n.s.brok": { nemnarar: [2, 3, 4, 5, 6, 8, 10, 12], maksFelles: 24, maksSider: 400, stykke: [6, 8, 10, 12, 16], delar: 3 }
  };
  /* v9.2: trinn 8 bruker trinnvariantane (GEN7) med litt vidare talområde (PARAM8) for typane som er innførte på første trinn. Trinn 7 og 10 les same parametrar som før.
   * Trinnet blir sett av motor.js (settParamTrinn) rundt kvart kall og blir alltid sett tilbake til trinn 7. PARAM8 er avvik frå PARAM7: andre felt er like. */
  const PARAM8 = {
    "3.1": { maksNemnar: 60, faktor: [2, 15] },
    "3.2": { maksNemnar: 30, faktor: [2, 20] },
    "4.2": { nemnar: [2, 15], faktor: [2, 8], maksNemnar: 72 },
    "4.3": { nemnar: [2, 15], faktor: [2, 8], maksFelles: 60 },
    "p.brok.pm": { nemnar: [2, 15], maksFelles: 60 },
    "p.brok.del": { maksNemnar: 16, gong: [2, 80] },
    "5.1": { over100: [101, 500] },
    "5.2": { over100: [101, 500] },
    "5.3": { tal: [1, 400] },
    "5.4": { pris: [3, 500] },
    "p.pros.del": { tal: [1, 250] },
    "8.2": { koeff: [2, 20], pakke: [2, 200] },
    "p.likn.tekst": { breidd: [3, 40] }
  };
  let paramTrinn = 7;
  const settParamTrinn = tr => { paramTrinn = tr === 8 ? 8 : 7; };
  const P7 = id => (paramTrinn === 8 && PARAM8[id] ? Object.assign({}, PARAM7[id], PARAM8[id]) : PARAM7[id]);
  const Rr = a => R(a[0], a[1]);
  const lcm7 = (a, b) => a / gcd(a, b) * b;
  /** Blanda tal til visning: «2 ¾» med brøkstrek (ovf). Heile tal utan brøk blir viste som tal. */
  const blanda = (h, p, q) => (h ? h + " " : "") + fr(p, q);
  /** Redusert ekte brøk med nemnar i [lo, hi]. */
  function ekte(lo, hi) { let p, q; do { q = R(lo, hi); p = R(1, q - 1); } while (gcd(p, q) !== 1); return [p, q]; }

  /* ---------------------------------------------------------------- h1 */
  GEN7["p.tal.hovud"] = () => { const P = P7("p.tal.hovud"), t = R(1, 4);
    if (t === 1) { const a = pick(P.gongMed), b = a === 25 ? 4 * R(2, P.gongMaks / 4) : 2 * R(2, P.gongMaks / 2), v = a * b;
      return mk("Rekn ut i hovudet.", a + " · " + b, nk(v), num(v), String(v), a === 25 ? "25 · 4 = 100. Del " + b + " i firarar: " + b / 4 + " · 100 = " + nk(v) + "." : "Halver " + b + " og gong med " + 2 * a + ": " + b / 2 + " · " + 2 * a + " = " + nk(v) + ".", { w: [[a * b / 10, "Sjekk kor mange nullar svaret skal ha."]], steg: [a === 25 ? b / 4 + " · 100 = " + v : b / 2 + " · " + 2 * a + " = " + v, sv(String(v))] }); }
    if (t === 2) { const k = Rr(P.hundrar), d = Rr(P.unna), a = 100 * k - d, b = Rr(P.leggTil), v = a + b;
      return mk("Rekn ut i hovudet.", nk(a) + " + " + b, nk(v), num(v), String(v), "Rund av: " + nk(100 * k) + " + " + b + " = " + nk(100 * k + b) + ". Trekk så frå " + d + ".", { w: [[v + 2 * d, "Du runda av opp. Då må du trekkje frå att."]], steg: [100 * k + " + " + b + " = " + (100 * k + b), (100 * k + b) + " − " + d + " = " + v, sv(String(v))] }); }
    if (t === 3) { const m = pick(P.nesten), a = m === 99 ? R(2, 99) : Rr(P.tal), v = a * m, rund = m === 11 ? 10 : m + 1, w = a * rund;
      const how = m === 11 ? "Gong med 10 og legg til éin gong: " + a + " · 10 + " + a + " = " + nk(v) + "." : "Gong med " + rund + " og trekk frå éin gong: " + a + " · " + rund + " − " + a + " = " + nk(v) + ".";
      return mk("Rekn ut i hovudet.", a + " · " + m, nk(v), num(v), String(v), how, { w: [[w, m === 11 ? "Du har gonga med 10. Legg til " + a + "." : "Du har gonga med " + rund + ". Trekk frå " + a + "."]], steg: [a + " · " + rund + " = " + w, (m === 11 ? w + " + " + a : w + " − " + a) + " = " + v, sv(String(v))] }); }
    const kvart = R(1, 2) === 1, b = kvart ? 4 * Rr(P.kvart) : Rr(P.tal), f = kvart ? 0.25 : 0.5, v = rn(b * f);
    return mk("Rekn ut i hovudet.", n(f) + " · " + nk(b), n(v), num(v), ty(v), kvart ? "0,25 er ein firedel. Del " + nk(b) + " på 4." : "0,5 er ein halv. Del " + nk(b) + " på 2.", { w: [[rn(b * f * 10), "Svaret skal vere mindre enn " + nk(b) + "."]], steg: [nk(b) + " : " + (kvart ? 4 : 2) + " = " + n(v), sv(ty(v))] }); };
  GEN7["p.tal.neg"] = () => { const P = P7("p.tal.neg"), t = R(1, 3);
    if (t === 1) { const a = Rr(P.gongNeg), b = Rr(P.gongPos), v = -a * b;
      return mk("Rekn ut.", "(−" + a + ") · " + b, n(v), num(v), String(v), "Du legg saman −" + a + " heile " + b + " gonger. Svaret blir negativt.", { w: [[a * b, "Du legg saman negative tal. Då blir svaret negativt."]], steg: [a + " · " + b + " = " + a * b, "Svaret er negativt: " + n(v), sv(String(v))] }); }
    if (t === 2) { const q = Rr(P.delSvar), d = Rr(P.delMed), top = q * d;
      return mk("Rekn ut.", "−" + top + " : " + d, n(-q), num(-q), String(-q), "Del −" + top + " i " + d + " like store delar. Kvar del er negativ.", { w: [[q, "Eit negativt tal delt på eit positivt tal gir negativt svar."]], steg: [top + " : " + d + " = " + q, "Svaret er negativt: −" + q, sv(String(-q))] }); }
    const s = Rr(P.start), b = Rr(P.leddTal), c = Rr(P.leddTal), m = b - s, v = m - c;
    return mk("Rekn ut.", "−" + s + " + " + b + " − " + c, n(v), num(v), String(v), "Rekn frå venstre mot høgre. Bruk tallinja.", { w: [[-s - b - c, "Pluss betyr at du går mot høgre på tallinja."], [s + b - c, "Det første talet er negativt."]], steg: ["−" + s + " + " + b + " = " + n(m), n(m) + " − " + c + " = " + n(v), sv(String(v))] }); };

  /* ---------------------------------------------------------------- h2 */
  GEN7["3.2"] = () => { const P = P7("3.2"), t = R(1, 3), b = R(2, P.maksNemnar), a = R(1, b - 1), k = Rr(P.faktor);
    if (t === 1) return mk("Kva skal stå i staden for spørsmålsteiknet?", fr(a, b) + " = " + fr("?", b * k), fr(a * k, b * k), { t: "any", a: [num(a * k), { t: "frac", v: a * k + "/" + b * k, exact: true }] }, String(a * k), "Nemnaren er gonga med " + k + ". Gong teljaren med " + k + " òg.", { w: [[a + (b * k - b), "Du skal gonge, ikkje leggje til."]], steg: [b + " · " + k + " = " + b * k, a + " · " + k + " = " + a * k, sv(String(a * k))] });
    if (t === 2) return mk("Kva skal stå i staden for spørsmålsteiknet?", fr(a, b) + " = " + fr(a * k, "?"), fr(a * k, b * k), { t: "any", a: [num(b * k), { t: "frac", v: a * k + "/" + b * k, exact: true }] }, String(b * k), "Teljaren er gonga med " + k + ". Gong nemnaren med " + k + " òg.", { w: [[b + (a * k - a), "Du skal gonge, ikkje leggje til."]], steg: [a + " · " + k + " = " + a * k, b + " · " + k + " = " + b * k, sv(String(b * k))] });
    return mk("Utvid brøken slik at nemnaren blir " + b * k + ".", fr(a, b), fr(a * k, b * k), { t: "frac", v: a * k + "/" + b * k, exact: true }, a * k + "/" + b * k, "Gong teljar og nemnar med " + k + ".", { steg: [b * k + " : " + b + " = " + k, a + " · " + k + " = " + a * k, sv(a * k + "/" + b * k)] }); };
  GEN7["3.4"] = () => { const P = P7("3.4"), t = R(1, 3), h = Rr(P.heile), base = t === 1 ? 10 : t === 2 ? 100 : 1000; let x; do { x = R(1, base - 1); } while (x % 10 === 0 && base > 10);
    const tot = h * base + x, rr = red(tot, base), v = tot / base;
    return mk("Skriv som brøk i enklaste form.", n(v), frv(tot, base), frac(tot, base, true), fty(tot, base), n(v) + " = " + tot + "/" + base + (gcd(tot, base) > 1 ? ". Forkort med " + gcd(tot, base) + "." : "."), { steg: [n(v) + " = " + tot + "/" + base, sv(rr[0] + "/" + rr[1])] }); };
  /* Verdiar for p.brok.konv: alle reduserte brøkar nu/den med nemnar frå lista, pluss heile 0–2. Rekna éin gong (rein funksjon). */
  let KONV7 = null;
  function konvVerdiar() { if (KONV7) return KONV7; const P = P7("p.brok.konv"), ut = []; P.nemnarar.forEach(den => { for (let nu = 1; nu < den; nu++) if (gcd(nu, den) === 1) ut.push([nu, den]); }); KONV7 = ut; return ut; }
  GEN7["p.brok.konv"] = () => { const P = P7("p.brok.konv"), t = R(1, 6), [nu, den] = pick(konvVerdiar()), h = Rr(P.heile), tel = h * den + nu, v = rn(tel / den), pr = rn(v * 100);
    const br = fr(tel, den), brT = tel + "/" + den;
    if (t === 1) return mk("Skriv som prosent.", br, n(pr) + " %", num(pr), ty(pr), "Skriv brøken som desimaltal og gong med 100.", { w: [[v, "Det er desimaltalet. Gong med 100 for å få prosent."]], steg: [tel + " : " + den + " = " + n(v), n(v) + " · 100 = " + n(pr), sv(ty(pr))] });
    if (t === 2) return mk("Skriv som desimaltal.", br, n(v), num(v, { nofrac: true }), ty(v), "Del " + tel + " på " + den + ".", { w: [[pr, "Det er prosenten. Desimaltalet er 100 gonger mindre."]], steg: [tel + " : " + den + " = " + n(v), sv(ty(v))] });
    if (t === 3) return mk("Skriv som brøk i enklaste form.", n(pr) + " %", fr(tel, den), frac(tel, den, true), brT, n(pr) + " % = " + n(v) + ". Skriv det som brøk og forkort.", { steg: [n(pr) + " % = " + n(v), n(v) + " = " + brT, sv(brT)] });
    if (t === 4) return mk("Skriv som brøk i enklaste form.", n(v), fr(tel, den), frac(tel, den, true), brT, "Skriv desimaltalet som tidelar, hundredelar eller tusendelar og forkort.", { steg: [n(v) + " = " + brT, sv(brT)] });
    if (t === 5) return mk("Skriv som desimaltal.", n(pr) + " %", n(v), num(v, { nopct: true }), ty(v), "Prosent betyr hundredelar: del på 100.", { w: [[rn(pr / 10), "Del på 100, ikkje på 10."]], steg: [n(pr) + " : 100 = " + n(v), sv(ty(v))] });
    return mk("Skriv som prosent.", n(v), n(pr) + " %", num(pr), ty(pr), "Gong med 100.", { w: [[rn(v * 10), "Gong med 100, ikkje med 10."]], steg: [n(v) + " · 100 = " + n(pr), sv(ty(pr))] }); };
  GEN7["4.3"] = () => { const P = P7("4.3"), t = R(1, 6);
    if (t >= 5) { let a, b, c, d; do { [a, b] = ekte(P.nemnar[0], P.nemnar[1]); [c, d] = ekte(P.nemnar[0], P.nemnar[1]); } while (b === d || lcm7(b, d) > P.maksFelles);
      const h = Rr(P.heile), L = lcm7(b, d), A = (h * b + a) * L / b, C = c * L / d, p = A - C;
      const ekstra = { steg: [h + " " + a + "/" + b + " = " + (h * b + a) + "/" + b + " = " + A + "/" + L, c + "/" + d + " = " + C + "/" + L, A + " − " + C + " = " + p, sv(fty(p, L))] }, how = "Skriv det blanda talet som brøk. Finn felles nemnar " + L + ".";
      if (t === 6) return mk("Du har " + blanda(h, a, b) + " meter tau. Du klipper av " + fr(c, d) + " meter. Kor mange meter er att?", "", frv(p, L) + " m", frac(p, L), fty(p, L), how, ekstra);
      return mk("Trekk frå. Svaret kan vere ein brøk eller eit blanda tal.", blanda(h, a, b) + " − " + fr(c, d), frv(p, L), frac(p, L), fty(p, L), how, ekstra); }
    if (t === 2) { let a, b, c, d; do { [a, b] = ekte(P.nemnar[0], P.nemnar[1]); [c, d] = ekte(P.nemnar[0], P.nemnar[1]); } while (b === d || lcm7(b, d) > P.maksFelles || a * d <= c * b);
      const L = lcm7(b, d), p = a * L / b - c * L / d;
      return mk("Trekk frå.", fr(a, b) + " − " + fr(c, d), frv(p, L), frac(p, L), fty(p, L), "Finn felles nemnar " + L + ".", { w: [[rn((a - c) / Math.abs(b - d)), "Nemnarane skal ikkje trekkjast frå kvarandre."]], steg: [a + "/" + b + " = " + a * L / b + "/" + L, c + "/" + d + " = " + c * L / d + "/" + L, a * L / b + " − " + c * L / d + " = " + p, sv(fty(p, L))] }); }
    if (t === 4) { const h = Rr(P.heile), [c, b] = ekte(P.nemnar[0], P.nemnar[1]), p = h * b - c;
      return mk("Rekn ut.", h + " − " + fr(c, b), frv(p, b), frac(p, b), fty(p, b), "Skriv " + h + " som " + fr(h * b, b) + ".", { w: [[h - 1 + rn(c / b), "Du har lagt til brøken. Du skal trekkje han frå."]], steg: [h + " = " + h * b + "/" + b, h * b + " − " + c + " = " + p, sv(fty(p, b))] }); }
    let b, k, d, a, c; do { b = R(P.nemnar[0], P.nemnar[1]); k = Rr(P.faktor); d = b * k; } while (d > P.maksFelles); do { a = R(1, d - 1); c = R(1, b - 1); } while (a * b <= c * d || gcd(c, b) !== 1 || gcd(a, d) !== 1);
    const p = a - c * k;
    if (t === 1) return mk("Trekk frå.", fr(a, d) + " − " + fr(c, b), frv(p, d), frac(p, d), fty(p, d), "Skriv " + fr(c, b) + " som " + fr(c * k, d) + ".", { w: [[rn((a - c) / (d - b)), "Nemnarane skal ikkje trekkjast frå kvarandre."]], steg: [c + "/" + b + " = " + c * k + "/" + d, a + " − " + c * k + " = " + p, sv(fty(p, d))] });
    return mk("Ei flaske har " + fr(a, d) + " liter saft. Du drikk " + fr(c, b) + " liter. Kor mykje saft er att?", "", frv(p, d) + " L", frac(p, d), fty(p, d), "Felles nemnar " + d + ": " + fr(a, d) + " − " + fr(c * k, d) + ".", { steg: [c + "/" + b + " = " + c * k + "/" + d, a + " − " + c * k + " = " + p, sv(fty(p, d))] }); };
  GEN7["p.brok.pm"] = () => { const P = P7("p.brok.pm"), t = R(1, 6); let a, b, c, d; do { [a, b] = ekte(P.nemnar[0], P.nemnar[1]); [c, d] = ekte(P.nemnar[0], P.nemnar[1]); } while (b === d || lcm7(b, d) > P.maksFelles || (t === 2 && a * d <= c * b));
    const L = lcm7(b, d), h = t >= 3 ? Rr(P.heile) : 0, plus = t === 1 || t === 3 || t === 6, A = (h * b + a) * L / b, C = c * L / d, p = plus ? A + C : A - C;
    const venstre = h ? blanda(h, a, b) : fr(a, b), steg0 = (h ? h + " " + a + "/" + b + " = " + (h * b + a) + "/" + b + " = " : a + "/" + b + " = ") + A + "/" + L;
    const ekstra = { w: h ? [] : [[rn((a + (plus ? c : -c)) / (b + d)), "Nemnarane skal ikkje leggjast saman eller trekkjast frå."]], steg: [steg0, c + "/" + d + " = " + C + "/" + L, A + (plus ? " + " : " − ") + C + " = " + p, sv(fty(p, L))] };
    const how = "Felles nemnar " + L + "." + (h ? " Skriv det blanda talet som brøk først." : "");
    if (t === 5) return mk("Ei kanne har " + venstre + " liter vatn. Du hellar ut " + fr(c, d) + " liter. Kor mange liter er att?", "", frv(p, L) + " L", frac(p, L), fty(p, L), how, ekstra);
    if (t === 6) { const n1 = nm(); return mk(n1 + " går " + venstre + " km til skulen og " + fr(c, d) + " km vidare til hallen. Kor langt går " + n1 + " til saman?", "", frv(p, L) + " km", frac(p, L), fty(p, L), how, ekstra); }
    return mk(h ? "Rekn ut. Svaret kan vere ein brøk eller eit blanda tal." : "Rekn ut.", venstre + (plus ? " + " : " − ") + fr(c, d), frv(p, L), frac(p, L), fty(p, L), how, ekstra); };
  GEN7["p.brok.del"] = () => { const P = P7("p.brok.del"), t = R(1, 3), [a, b] = ekte(2, P.maksNemnar), m = Rr(P.gong), N = b * m, del = a * m;
    if (t === 1) return mk("På ein skule går det " + N + " elevar. " + fr(a, b) + " av dei spelar eit instrument. Kor mange spelar eit instrument?", "", String(del), num(del), String(del), N + " : " + b + " = " + m + ". " + m + " · " + a + " = " + del + ".", { w: [[m, "Det er éin " + b + "-del. Du skal ha " + a + " av dei."]], steg: [N + " : " + b + " = " + m, m + " · " + a + " = " + del, sv(String(del))] });
    if (t === 2) return mk("Ein biltur er " + N + " km. Dei har køyrt " + fr(a, b) + " av turen. Kor mange kilometer er att?", "", (N - del) + " km", num(N - del), String(N - del), "Køyrt: " + del + " km. Att: " + N + " − " + del + " = " + (N - del) + " km.", { w: [[del, "Det er kor langt dei har køyrt. Spørsmålet er kor mykje som er att."]], steg: [N + " : " + b + " = " + m, m + " · " + a + " = " + del, N + " − " + del + " = " + (N - del), sv(String(N - del))] });
    return mk(nm() + " har lese " + del + " sider. Det er " + fr(a, b) + " av boka. Kor mange sider har boka?", "", String(N), num(N), String(N), "Éin " + b + "-del er " + del + " : " + a + " = " + m + " sider. Heile boka: " + m + " · " + b + " = " + N + ".", { w: [[rn(del * a / b), "Her kjenner du delen. Finn heile boka."]], steg: [del + " : " + a + " = " + m, m + " · " + b + " = " + N, sv(String(N))] }); };
  GEN7["n.s.brok"] = () => { const P = P7("n.s.brok"), n1 = nm(); let n2; do { n2 = nm(); } while (n2 === n1);
    if (R(1, 2) === 1) { let b, d, a, c; do { b = pick(P.nemnarar); d = pick(P.nemnarar); a = R(1, b - 1); c = R(1, d - 1); } while (b === d || gcd(a, b) !== 1 || gcd(c, d) !== 1 || a / b + c / d >= 1 || lcm7(b, d) > P.maksFelles);
      const L = lcm7(b, d), p = a * L / b + c * L / d, rest = L - p, m = R(1, Math.floor(P.maksSider / L)), S = L * m;
      return samansett7(n1 + " les " + fr(a, b) + " av ei bok på måndag og " + fr(c, d) + " på tysdag. Boka har " + S + " sider.", [
        D("Kor stor del av boka har " + n1 + " lese?", frv(p, L), frac(p, L), fty(p, L), "Felles nemnar " + L + ": " + fty(p, L) + "."),
        D("Kor stor del av boka er att?", frv(rest, L), frac(rest, L), fty(rest, L), "1 − " + fty(p, L) + " = " + fty(rest, L) + "."),
        D("Kor mange sider er att?", String(rest * m), num(rest * m), String(rest * m), fty(rest, L) + " av " + S + " = " + rest * m + ".")]); }
    const s = pick(P.stykke), a = R(1, s - 2), c = R(1, s - 1 - a);
    const til = a + c, att = s - til;
    return samansett7("Ein pizza er delt i " + s + " like store stykke. " + n1 + " et " + a + " stykke, og " + n2 + " et " + c + " stykke.", [
      D("Kor stor del av pizzaen åt " + n1 + "?", frv(a, s), frac(a, s), fty(a, s), a + " av " + s + " stykke er " + fty(a, s) + "."),
      D("Kor stor del åt dei til saman?", frv(til, s), frac(til, s), fty(til, s), a + " + " + c + " = " + til + " stykke, altså " + fty(til, s) + "."),
      D("Kor stor del av pizzaen er att?", frv(att, s), frac(att, s), fty(att, s), s + " − " + til + " = " + att + " stykke, altså " + fty(att, s) + ".")]); };

  /* ---------------------------------------------------------------- h3 */
  function prosentVerdi(P, t) { if (t === 1) return Rr(P.heile); if (t === 2) return Rr(P.over100); let x; do { x = Rr(P.tideler); } while (x % 10 === 0); return x / 10; }
  GEN7["5.1"] = () => { const P = P7("5.1"), p = prosentVerdi(P, R(1, 3));
    return mk("Skriv som desimaltal.", n(p) + " %", n(p / 100), num(p / 100, { nopct: true }), ty(p / 100), "Prosent betyr hundredelar: del på 100.", { w: [[rn(p / 10), "Del på 100, ikkje på 10."]], steg: [n(p) + " : 100 = " + n(p / 100), sv(ty(p / 100))] }); };
  GEN7["5.2"] = () => { const P = P7("5.2"), p = prosentVerdi(P, R(1, 3));
    return mk("Skriv som prosent.", n(p / 100), n(p) + " %", num(p), ty(p), "Gong med 100.", { w: [[rn(p / 10), "Gong med 100, ikkje med 10."]], steg: [n(p / 100) + " · 100 = " + n(p), sv(ty(p))] }); };
  GEN7["5.3"] = () => { const P = P7("5.3"), t = R(1, 3);
    if (t === 1) { const p = pick(P.prosent), N = 20 * Rr(P.tal), v = rn(p * N / 100); return mk("Finn " + p + " % av " + nk(N) + ".", "", n(v), num(v), ty(v), "1 % av " + nk(N) + " er " + n(N / 100) + ". Gong med " + p + ".", { w: [[rn(p * N / 10), "Del på 100, ikkje på 10."]], steg: ["1 % = " + nk(N) + " : 100 = " + n(N / 100), p + " % = " + n(N / 100) + " · " + p + " = " + n(v), sv(ty(v))] }); }
    if (t === 2) { const p = pick(P.hovud), N = 20 * Rr(P.tal), v = p * N / 100; return mk("Rekn ut i hovudet: " + p + " % av " + nk(N) + ".", "", nk(v), num(v), String(v), p + " % er " + (p === 10 ? "ein tidel" : p === 20 ? "ein femtedel" : p === 25 ? "ein firedel" : "ein halvdel") + ": del " + nk(N) + " på " + 100 / p + ".", { w: [[rn(N / p), "Del på " + 100 / p + ", ikkje på " + p + "."]], steg: [p + " % = 1/" + 100 / p, nk(N) + " : " + 100 / p + " = " + nk(v), sv(String(v))] }); }
    const p = 5 * R(P.sykkelProsent[0] / 5, P.sykkelProsent[1] / 5), N = 20 * Rr(P.sykkel), v = p * N / 100;
    return mk("Ein sykkel kostar " + nk(N) + " kr. Du har spart " + p + " % av prisen. Kor mykje har du spart?", "", nk(v) + " kr", num(v), ty(v), n(p / 100) + " · " + nk(N) + " = " + nk(v) + ".", { w: [[N - v, "Det er det som manglar. Spørsmålet er kor mykje du har spart."]], steg: [p + " % = " + n(p / 100), n(p / 100) + " · " + nk(N) + " = " + nk(v), sv(ty(v))] }); };
  /* Par (a, b) for 5.5: a av b gir ein prosent med høgst éin desimal. Rekna éin gong (rein funksjon). */
  let PAR55 = null;
  function par55() { if (PAR55) return PAR55; const P = P7("5.5"), f = 10 ** P.maksDesimalar, ut = []; P.heilskap.forEach(b => { for (let a = 1; a < b; a++) if ((a * 100 * f) % b === 0) ut.push([a, b]); }); PAR55 = ut; return ut; }
  GEN7["5.5"] = () => { const t = R(1, 3), [a, b] = pick(par55()), r = rn(a * 100 / b);
    const ctx = pick(["elevar har katt", "kampar enda uavgjort", "frø spirte", "oppgåver var rette", "bilar var elektriske", "svar var ja"]);
    if (t === 1) return mk(a + " av " + b + " " + ctx + ". Kor mange prosent er det?", "", n(r) + " %", num(r), ty(r), a + " : " + b + " · 100 = " + n(r) + " %.", { w: [[rn(b / a * 100), "Del delen på heilskapen, ikkje omvendt."]], steg: [a + " : " + b + " = " + n(a / b), n(a / b) + " · 100 = " + n(r), sv(ty(r))] });
    if (t === 2) return mk("Kor mange prosent er " + a + " av " + b + "?", fr(a, b) + " · 100 %", n(r) + " %", num(r), ty(r), "Del " + a + " på " + b + " og gong med 100.", { w: [[rn(b / a * 100), "Del delen på heilskapen, ikkje omvendt."]], steg: [a + " : " + b + " = " + n(a / b), n(a / b) + " · 100 = " + n(r), sv(ty(r))] });
    return mk("Skriv brøken som prosent.", fr(a, b), n(r) + " %", num(r), ty(r), a + " : " + b + " = " + n(a / b) + ". Gong med 100.", { w: [[rn(a / b), "Det er desimaltalet. Gong med 100."]], steg: [a + " : " + b + " = " + n(a / b), n(a / b) + " · 100 = " + n(r), sv(ty(r))] }); };
  GEN7["p.pros.del"] = () => { const P = P7("p.pros.del"), t = R(1, 3), p = P.steg * R(P.prosent[0] / P.steg, P.prosent[1] / P.steg), N = 20 * Rr(P.tal), D2 = rn(p * N / 100);
    if (t === 1) return mk("Finn " + p + " % av " + nk(N) + ".", "", nk(D2), num(D2), ty(D2), n(p / 100) + " · " + nk(N) + " = " + nk(D2) + ".", { w: [[rn(p * N / 10), "Del på 100, ikkje på 10."]], steg: [p + " % = " + n(p / 100), n(p / 100) + " · " + nk(N) + " = " + nk(D2), sv(ty(D2))] });
    if (t === 2) return mk("Kor mange prosent er " + nk(D2) + " av " + nk(N) + "?", "", p + " %", num(p), String(p), nk(D2) + " : " + nk(N) + " · 100 = " + p + ".", { w: [[rn(N / D2 * 100), "Del delen på heilskapen."]], steg: [nk(D2) + " : " + nk(N) + " = " + n(p / 100), n(p / 100) + " · 100 = " + p, sv(String(p))] });
    return mk(p + " % av publikum på ein konsert var barn. Det var " + nk(D2) + " barn. Kor mange var på konserten?", "", nk(N), num(N), String(N), "1 % er " + nk(D2) + " : " + p + " = " + n(rn(D2 / p)) + ". 100 % er " + nk(N) + ".", { w: [[rn(D2 * p / 100), "Her kjenner du delen. Finn heile publikummet."]], steg: [nk(D2) + " : " + p + " = " + n(rn(D2 / p)), n(rn(D2 / p)) + " · 100 = " + nk(N), sv(String(N))] }); };
  GEN7["n.s.prosent"] = () => { const P = P7("n.s.prosent");
    if (R(1, 2) === 1) { let N, p, A; do { N = 20 * Rr(P.elevar); p = pick(P.prosent); A = N * p / 100; } while (!Number.isInteger(A));
      const lag = pick(["fotball", "handball", "kor", "korps", "sjakk", "klatring"]);
      return samansett7("På ein skule går det " + N + " elevar. " + p + " % av dei er med i " + lag + ".", [
        D("Kor mange elevar er med i " + lag + "?", String(A), num(A), String(A), p + " % av " + N + " = " + A + "."),
        D("Kor mange elevar er ikkje med?", String(N - A), num(N - A), String(N - A), N + " − " + A + " = " + (N - A) + "."),
        D("Kor mange prosent er ikkje med?", (100 - p) + " %", num(100 - p), String(100 - p), "100 % − " + p + " % = " + (100 - p) + " %.")]); }
    const N = 100 * Rr(P.innsamling), p = pick(P.prosent), A = N * p / 100;
    return samansett7("Klassen samlar inn pengar til ein tur. Målet er " + nk(N) + " kr. Dei har fått inn " + p + " % av målet.", [
      D("Kor mykje har dei fått inn?", nk(A) + " kr", num(A), String(A), p + " % av " + nk(N) + " = " + nk(A) + " kr."),
      D("Kor mykje manglar?", nk(N - A) + " kr", num(N - A), String(N - A), nk(N) + " − " + nk(A) + " = " + nk(N - A) + " kr."),
      D("Kor mange prosent manglar?", (100 - p) + " %", num(100 - p), String(100 - p), "100 % − " + p + " % = " + (100 - p) + " %.")]); };

  /* ---------------------------------------------------------------- h6 */
  GEN7["8.2"] = () => { const P = P7("8.2"), t = R(1, 3), a = Rr(P.koeff); let x; do { x = Rr(P.losning); } while (!x);
    if (t === 1) return mk("Løys likninga.", a + X + " = " + n(a * x), X + " = " + n(x), xs(x), "x=" + x, "Del begge sider på " + a + ".", { w: [[a * a * x, "Du skal dele på " + a + ", ikkje gonge."]], steg: ["x = " + n(a * x) + " : " + a, "x = " + n(x), sv("x=" + x)] });
    if (t === 2) return mk("Løys likninga.", n(a * x) + " = " + a + X, X + " = " + n(x), xs(x), "x=" + x, "Del begge sider på " + a + ".", { w: [[a * a * x, "Du skal dele på " + a + ", ikkje gonge."]], steg: ["x = " + n(a * x) + " : " + a, "x = " + n(x), sv("x=" + x)] });
    const y = Rr(P.pakke); return mk(a + " like store pakkar veg " + nk(a * y) + " gram til saman. Kor mange gram veg éin pakke (" + X + ")?", a + X + " = " + a * y, y + " g", num(y), String(y), "Del " + nk(a * y) + " på " + a + ".", { w: [[a * a * y, "Du skal dele på " + a + ", ikkje gonge."]], steg: [a + "x = " + a * y, "x = " + a * y + " : " + a + " = " + y, sv(String(y))] }); };
  /* v9.0 (2b): avrunding med fasit i det talet på desimalar som oppgåva ber om (44,797 → 44,80), og eit overslag der rett alternativ alltid er nærast den nøyaktige verdien. */
  const avrund7 = (v, d) => { const f = 10 ** d; return Math.floor(v * f + 0.5 + 1e-9) / f; };
  GEN7["2.6"] = () => { const P = P7("2.6"), d = Rr(P.desimalar); let h; do { h = Rr(P.tal); } while (h % 10 === 0); const v = h / 1000, r = avrund7(v, d), vis = nr(r, d), hs = String(h), trunk = Math.floor(h / 10 ** (3 - d)) / 10 ** d;
    return mk("Rund av til " + (d === 1 ? "éin desimal" : "to desimalar") + ".", n(v), vis, num(r), vis, "Sjå på sifferet etter den " + (d === 1 ? "første" : "andre") + " desimalen. Er det 5 eller meir, rundar du opp.", { w: [[trunk === r ? rn(r + 10 ** -d) : trunk, "Sjå berre på sifferet rett etter. 5 eller meir rundar opp."]], steg: ["Sifferet etter er " + hs.charAt(hs.length - 3 + d), n(v) + " ≈ " + vis, sv(vis)] }); };
  GEN7["p.tal.avrund"] = () => { const P = P7("p.tal.avrund"), t = R(1, 3);
    if (t === 1) { const x = Rr(P.heile), to = pick(P.til), r = Math.round(x / to) * to; return mk("Rund av til næraste " + nk(to) + ".", nk(x), nk(r), num(r), String(r), "Sjå på sifferet etter " + (to === 10 ? "tiarplassen" : to === 100 ? "hundreplassen" : "tusenplassen") + ": 5 eller meir rundar opp.", { w: [[Math.floor(x / to) * to === r ? r + to : r - to, "Sjå på sifferet rett etter plassen du rundar til."]], steg: [nk(x) + " ≈ " + nk(r), sv(String(r))] }); }
    if (t === 2) { let k; do { k = Rr(P.desimal); } while (k % 10 === 0); const d = R(1, 2), v = k / 1000, r = avrund7(v, d), vis = nr(r, d); return mk("Rund av til " + (d === 1 ? "éin desimal" : "to desimalar") + ".", n(v), vis, num(r), vis, "Sjå på sifferet etter den siste desimalen du skal behalde.", { steg: [n(v) + " ≈ " + vis, sv(vis)] }); }
    const A = Rr(P.overslagA) + R(1, 9) / 10, B = Rr(P.overslagB) + R(1, 9) / 10, a = Math.round(A / 10) * 10, b = Math.round(B), est = a * b, ch = choice([est, est * 10, est / 10, est * 2].map(nk), 0);
    return mk("Kva er det beste overslaget?", n(A) + " · " + n(B), ch.a, ch.c, ch.ty, "Rund av til " + a + " · " + b + " = " + nk(est) + ". Nøyaktig: " + nr(A * B, 2) + ".", { steg: [n(A) + " ≈ " + a + " og " + n(B) + " ≈ " + b, a + " · " + b + " = " + nk(est), sv(nk(est))] }); };
  GEN7["3.1"] = () => { const P = P7("3.1"), t = R(1, 3), [p, q] = ekte(2, P.maksNemnar), k = Rr(P.faktor);
    if (t === 1) return mk("Forkort brøken så langt det går.", fr(k * p, k * q), fr(p, q), frac(p, q, true), p + "/" + q, "Del teljar og nemnar på " + k + ".", { w: [[(k * p) / q, "Både teljar og nemnar skal delast på same tal."]], steg: [k * p + " : " + k + " = " + p, k * q + " : " + k + " = " + q, sv(p + "/" + q)] });
    if (t === 2) return mk("Skriv brøken i enklaste form.", fr(k * p, k * q) + " = ?", fr(p, q), frac(p, q, true), p + "/" + q, "Største tal som går opp i både " + k * p + " og " + k * q + " er " + k + ".", { steg: ["Del begge på " + k, sv(p + "/" + q)] });
    const a = k * p, b = k * q, ord = pick([["elevar", "har sykkel"], ["kaker", "er med sjokolade"], ["elevar", "går til skulen"], ["kortspel", "er nye"], ["bøker", "er lånte"]]);
    return mk(a + " av " + b + " " + ord[0] + " " + ord[1] + ". Kor stor del er det? Skriv svaret som ein brøk i enklaste form.", "", fr(p, q), frac(p, q, true), p + "/" + q, "Delen er " + a + "/" + b + ". Forkort med " + k + ".", { steg: [a + "/" + b, "Forkort med " + k, sv(p + "/" + q)] }); };
  /* v9.0 (2b, D4): 1.4 har alltid negative tal å samanlikne (ingen opplagde val), og 1.7 har realistiske temperaturar og rett preposisjon (i/på). */
  GEN7["1.4"] = () => { const P = P7("1.4"), k = Rr(P.kor), big = R(1, 5) <= 3, set = new Set();
    while (set.size < k) { const v = Rr(P.tal); set.add(big || set.size === 0 || R(1, 4) > 1 ? -v : v); }
    const vals = Array.from(set), best = big ? Math.max(...vals) : Math.min(...vals), ch = choice(vals.map(n), vals.indexOf(best));
    return mk("Kva tal er " + (big ? "størst" : "minst") + "?", vals.map(n).join("   "), ch.a, ch.c, ch.ty, (big ? "Det største talet ligg lengst til høgre" : "Det minste talet ligg lengst til venstre") + " på tallinja. −2 er større enn −10.", { steg: [vals.slice().sort((x, y) => x - y).map(n).join(" < "), sv(n(best))] }); };
  const STAD7 = ["på Finse", "på Røros", "i Karasjok", "i Kautokeino", "på Tynset", "på Bardufoss", "på Geilo", "på Hjerkinn", "på Lillehammer", "på Voss", "i Jondal", "i Tromsø"];
  GEN7["1.7"] = () => { const P = P7("1.7"), t = R(1, 5), st = pick(STAD7);
    if (t === 1) { const a = Rr(P.kaldast), b = Rr(P.stig); return mk("Om morgonen var det −" + a + " °C " + st + ". Til middag hadde det stige " + b + " gradar. Kva var temperaturen då?", "−" + a + " + " + b, n(b - a) + " °C", num(b - a), ty(b - a), "Stig betyr pluss: −" + a + " + " + b + " = " + n(b - a) + ".", { w: [[-(a + b), "Temperaturen stig, så du går mot høgre frå −" + a + "."]], steg: ["−" + a + " + " + b + " = " + n(b - a), sv(ty(b - a))] }); }
    if (t === 2) { const a = Rr(P.start), b = Rr(P.fall); return mk("Det var " + n(a) + " °C " + st + ". Om kvelden fall temperaturen " + b + " gradar. Kva var temperaturen då?", n(a) + " − " + b, n(a - b) + " °C", num(a - b), ty(a - b), "Fall betyr minus: " + n(a) + " − " + b + " = " + n(a - b) + ".", { w: [[a + b, "Temperaturen fall, så du går mot venstre."]], steg: [n(a) + " − " + b + " = " + n(a - b), sv(ty(a - b))] }); }
    if (t === 3) { const a = R(1, P.dognSkilnad - 1), b = R(1, P.dognSkilnad - a); return mk("Om natta var det −" + a + " °C " + st + ", og om dagen var det " + b + " °C. Kor mange gradar skil det?", b + " − (−" + a + ")", (a + b) + " gradar", num(a + b), String(a + b), "Frå −" + a + " til 0 er " + a + " gradar, og frå 0 til " + b + " er " + b + " gradar til.", { w: [[Math.abs(b - a), "Avstanden går gjennom 0. Legg saman " + a + " og " + b + "."]], steg: [a + " + " + b + " = " + (a + b), sv(String(a + b))] }); }
    if (t === 4) { const a = Rr(P.kaldast), b = Rr(P.perTime), c = Rr(P.timar), v = -a + b * c; return mk("Klokka seks var det −" + a + " °C " + st + ". Så steig temperaturen " + b + " gradar kvar time i " + c + " timar. Kva var temperaturen då?", "−" + a + " + " + b + " · " + c, n(v) + " °C", num(v), ty(v), "Temperaturen steig " + b + " · " + c + " = " + b * c + " gradar.", { w: [[(-a + b) * c, "Rekn ut kor mykje det steig, før du legg til."]], steg: [b + " · " + c + " = " + b * c, "−" + a + " + " + b * c + " = " + n(v), sv(ty(v))] }); }
    const a = Rr(P.tidelar) / 10, b = Rr(P.varmareTidelar) / 10, v = rn(b - a); return mk("Termometeret viste −" + n(a) + " °C " + st + " om morgonen. Til middag var det " + n(b) + " gradar varmare. Kva viste termometeret då?", "−" + n(a) + " + " + n(b), n(v) + " °C", num(v), ty(v), "Varmare betyr pluss: −" + n(a) + " + " + n(b) + " = " + n(v) + ".", { w: [[-rn(a + b), "Varmare betyr at du går mot høgre frå −" + n(a) + "."]], steg: ["−" + n(a) + " + " + n(b) + " = " + n(v), sv(ty(v))] }); };
  /* v9.1 (4b1): trinnvariant for p.stat.sektor. Same tekstar som den opphavlege generatoren, men breiare tal (alle delar som gir heile gradar), slik at typen får nok ulike oppgåver. Den opphavlege generatoren er uendra (AK9). */
  GEN7["p.stat.sektor"] = () => {
    const N = pick([20, 24, 30, 36, 40, 45, 60, 72, 90, 120, 180, 240, 360]), ord = pick(["ja", "buss", "fotball", "sykkel", "pizza"]);
    let part; do { part = R(1, N - 1); } while ((360 * part) % N !== 0); const ang = part * 360 / N;
    if (R(1, 2) === 1) return mk("I ei undersøking svarte " + part + " av " + N + " «" + ord + "». Kor mange gradar blir «" + ord + "»-sektoren i eit sektordiagram?", fr(part, N) + " · 360°", n(ang) + "°", num(ang), String(ang), "Delen " + frv(part, N) + " av heile sirkelen (360°).", { w: [[part / N * 100, "Det er prosenten. Ein sirkel har 360°."]], steg: [fr(part, N) + " · 360° = " + n(ang) + "°", sv(String(ang))] });
    return mk("I eit sektordiagram over " + N + " elevar har sektoren for «" + ord + "» ein vinkel på " + ang + "°. Kor mange elevar er det?", fr(ang + "°", "360°") + " · " + N, String(part), num(part), String(part), ang + "° av 360° er " + frv(ang, 360) + ". " + frv(ang, 360) + " av " + N + " = " + part + ".", { steg: [frv(ang, 360) + " · " + N + " = " + part, sv(String(part))] });
  };
  return { GEN7, PARAM7, PARAM8, settParamTrinn };
})();
export const GEN7 = __trinn7.GEN7;
/** v9.0 (2b): parametrar (talområde, tal steg) per omskriven 7.-trinnstype. Les berre. Økt 2c (vanskegrad) styrer frå her. */
export const PARAM7 = __trinn7.PARAM7;
/** v9.2: avvik frå PARAM7 for 8. trinn og kontakt for å velje parametersett. */
export const PARAM8 = __trinn7.PARAM8;
export const settParamTrinn = __trinn7.settParamTrinn;
