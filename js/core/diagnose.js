/* Diagnose av typiske feil. Bruker same tolkar som retteverket.
 * diagnoser(retting, svar, typiskeFeil, tema, prosentsvar) → tekst eller "" */
import { normaliser, tolk, rekn, verdi, nær, reinTal, polyKoeff } from "./uttrykk.js";

function rund6(x) { return Math.round(x * 1e6) / 1e6; }

function matchTypisk(v, w) {
  if (!w || !isFinite(v)) return "";
  for (const [fv, tekst] of w) {
    const wv = typeof fv === "number" ? fv : verdi(normaliser(fv));
    if (isFinite(wv) && Math.abs(v - wv) <= Math.max(0.006, 0.004 * Math.abs(wv))) return tekst;
  }
  return "";
}
function tal(c, ans, w, pct) {
  const p = reinTal(ans), v = verdi(p.s), e = verdi(normaliser(c.v));
  if (!isFinite(v) || !isFinite(e)) return "";
  const m = matchTypisk(v, w); if (m) return m;
  if (nær(v, e, 1e-6)) return "";
  if (e !== 0 && nær(v, -e, 1e-6)) return "Talet er rett, men forteiknet er feil. Sjekk minusteikna.";
  if (c.nopct && nær(v, e * 100, 1e-6)) return "Det ser ut som du har svart i prosent. Her skal svaret vere eit desimaltal.";
  if (pct && nær(v, e / 100, 1e-6)) return "Det ser ut som du har svart med desimaltal. Svaret skal vere i prosent: gong med 100.";
  if (e !== 0 && Math.abs(e) !== 1 && (c.t === "frac" || Math.abs(e) < 1) && nær(v, 1 / e, 1e-6)) return "Du har snudd brøken: teljar og nemnar har bytt plass.";
  if (rund6(v) % 1 || rund6(e) % 1) for (let k = -3; k <= 3; k++) if (k && e !== 0 && nær(v, e * Math.pow(10, k), 1e-6)) return "Sifra ser rette ut, men kommaet står feil. Gjer eit overslag.";
  if (e !== 0 && Math.abs(v - e) / Math.abs(e) < 0.02) return "Nesten! Har du runda av for tidleg? Behald fleire desimalar til siste steg.";
  if (Math.round(v) === v && Math.round(e) === e && Math.abs(v - e) === 1) return "Du er berre éin unna. Sjekk siste reknesteg.";
  return "";
}
function uttrykk(c, ans, tema) {
  const vars = (c.vars || "xyab").toLowerCase().split("");
  let s, e;
  try { s = tolk(normaliser(ans).replace(/^[a-zæøå](\([a-zæøå]\))?=/, ""), vars); e = tolk(normaliser(c.v), vars); } catch (x) { return ""; }
  const at = (t, x, o) => { const env = {}; vars.forEach((v, j) => { env[v] = v === "x" ? x : (o || 1.3) + 0.7 * j; }); return rekn(t, env); };
  const neg = [0.37, 1.21, 2.6, -0.8].every(x => { const a = at(s, x), b = at(e, x); return Math.abs(b) > 1e-9 && nær(a, -b, 1e-7); });
  if (neg) return "Alle forteikna er snudde. Sjekk minusteikna, særleg framfor parentesar.";
  const fleire = [0.5, 1.7].some(x => !nær(at(e, x, 1.3), at(e, x, 2.9), 1e-9) || !nær(at(s, x, 1.3), at(s, x, 2.9), 1e-9));
  if (fleire) return "";
  const D = polyKoeff(x => at(s, x) - at(e, x)), E = polyKoeff(x => at(e, x));
  if (!D || !E) return "";
  const nz = []; D.forEach((v, i) => { if (v) nz.push(i); });
  if (nz.length !== 1) return "";
  const i = nz[0], d = D[i], ei = E[i];
  const navn = ["Tal-leddet", "x-leddet", "x²-leddet", "x³-leddet"][i];
  if (ei && nær(d, -2 * ei, 1e-7)) return navn + " har feil forteikn. Resten stemmer.";
  if (i === 1 && E[2] && E[0]) return "Du manglar eller har feil midtledd. (a + b)² = a² + 2ab + b²: kvadratet har to like rektangel.";
  if (i === 0 && tema === "alg" && E[1]) return "x-ledda stemmer, men tal-leddet gjer det ikkje. Har du gonga talet framfor parentesen med kvart ledd inni?";
  if (i === 1 && tema === "alg") return "Tal-leddet stemmer, men x-leddet gjer det ikkje. Tel x-ledda på nytt.";
  return navn + " stemmer ikkje. Resten av uttrykket er rett.";
}

export function diagnoser(c, ans, w, tema, pct) {
  if (!c || ans == null) return "";
  try {
    if (c.t === "any") { for (let i = 0; i < c.a.length; i++) { const m = diagnoser(c.a[i], ans, i ? null : w, tema, pct); if (m) return m; } return ""; }
    if (c.t === "num" || c.t === "frac") return tal(c, ans, w, pct);
    if (c.t === "expr") return uttrykk(c, ans, tema);
    if (c.t === "ineq") {
      const s = normaliser(ans), mm = /^x([<>])(-?[\d.]+)$/.exec(s), me = /^x([<>])(-?[\d.]+)$/.exec(c.v);
      if (mm && me && nær(+mm[2], +me[2]) && mm[1] !== me[1]) return "Talet er rett, men ulikskapsteiknet peikar feil veg. Hugs: deler du på eit negativt tal, snur teiknet.";
      return "";
    }
    if (c.t === "assign") {
      const got = {}, re = /([a-z])=(-?[\d.\/]+)/g, s2 = normaliser(ans); let mt;
      while ((mt = re.exec(s2))) got[mt[1]] = verdi(mt[2]);
      const ks = Object.keys(c.v); if (ks.length !== 2 || ks.some(k => got[k] === undefined)) return "";
      const a0 = verdi(String(c.v[ks[0]])), a1 = verdi(String(c.v[ks[1]]));
      if (nær(got[ks[0]], a1) && nær(got[ks[1]], a0)) return "Du har bytt om verdiane for " + ks[0] + " og " + ks[1] + ".";
      if (nær(got[ks[0]], a0)) return ks[0] + " er rett, men " + ks[1] + " er feil. Set " + ks[0] + " inn i ei av likningane.";
      if (nær(got[ks[1]], a1)) return ks[1] + " er rett, men " + ks[0] + " er feil. Set " + ks[1] + " inn i ei av likningane.";
      return "";
    }
    if (c.t === "list" && Array.isArray(ans)) {
      for (let j = 0; j < c.v.length; j++) if (!nær(verdi(reinTal(ans[j] || "").s), verdi(String(c.v[j])), 1e-6)) return "Sjekk verdien for " + c.labels[j] + ".";
      return "";
    }
  } catch (e) { return ""; }
  return "";
}
