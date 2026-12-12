/* Nye oppgåvetypar i versjon 6: geometri med figurar, statistikk med diagram,
 * funksjonar med grafar og samansette del 2-oppgåver. ID-ane startar med «n.». */
import { R, pick, shuffle, tilf, gcd, n, ty, nk, nr, r1, r2, V, X, Y, fr, sup, sq, mk, num, approx, choice, frv, fty, frac, lin, tyLin, poly, tyPoly, sg, par, nz, NAMN } from "./hjelp.js";

export const NYE = [];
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
  const step = C[2], vals = C[0].map(() => step * R(1, 8)), t = R(1, 4), sum = vals.reduce((a, b) => a + b, 0);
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
