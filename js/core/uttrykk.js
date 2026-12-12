/* Éin felles tolkar for matematiske uttrykk. Blir brukt av retting, diagnose og
 * faktorisering. Ingen eval/Function – berre ein liten rekursiv parser. */

const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

/** Normaliserer eit svar: små bokstavar, felles teikn, desimalkomma → punktum, blanda tal. */
export function normaliser(s) {
  s = String(s == null ? "" : s).toLowerCase();
  s = s.replace(/[\u2212\u2013\u2014\u2012]/g, "-").replace(/[·×∙•⋅]/g, "*").replace(/÷/g, "/").replace(/\*\*/g, "^");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => "^" + (m.length > 1 ? "(" : "") + m.split("").map(c => SUP[c]).join("") + (m.length > 1 ? ")" : ""));
  s = s.replace(/\bpi\b|pi/g, "π");
  // blanda tal: «1 1/2» → «(1+1/2)», «-2 3/4» → «-(2+3/4)»
  s = s.replace(/(^|[^\d.,])(\d+)\s+(\d+)\s*\/\s*(\d+)/g, (m, p, h, t, n) => p + "(" + h + "+" + t + "/" + n + ")");
  s = s.replace(/\s+/g, "");
  s = s.replace(/(\d),(?=\d)/g, "$1.");
  return s;
}

/** Tolkar ein normalisert streng til eit tre. vars: tillatne variabelnamn (einskildbokstavar). */
export function tolk(src, vars) {
  vars = vars || [];
  let i = 0; const s = src;
  function num() {
    const m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i));
    if (!m) throw new Error("tal");
    i += m[0].length; return { t: "n", v: parseFloat(m[0]) };
  }
  function atom() {
    const c = s[i]; if (c === undefined) throw new Error("slutt");
    if (c === "(" || c === "[") { i++; const e = expr(); if (s[i] === ")" || s[i] === "]") i++; else throw new Error("parentes"); return e; }
    if (/[\d.]/.test(c)) return num();
    if (c === "π") { i++; return { t: "n", v: Math.PI }; }
    if (/[a-zæøå]/.test(c)) { if (vars.indexOf(c) < 0) { const e = new Error("var:" + c); e.bokstav = c; throw e; } i++; return { t: "v", v: c }; }
    throw new Error("teikn:" + c);
  }
  function power() { const b = atom(); if (s[i] === "^") { i++; return { t: "^", a: b, b: unary() }; } return b; }
  function unary() { if (s[i] === "-") { i++; return { t: "neg", a: unary() }; } if (s[i] === "+") { i++; return unary(); } return power(); }
  function term() {
    let a = unary();
    for (;;) {
      const c = s[i];
      if (c === "*" || c === "/" || c === ":") { i++; a = { t: c === ":" ? "/" : c, a: a, b: unary() }; }
      else if (c !== undefined && (c === "(" || c === "π" || /[\d.a-zæøå]/.test(c))) a = { t: "*", a: a, b: power() };
      else return a;
    }
  }
  function expr() { let a = term(); for (;;) { const c = s[i]; if (c === "+" || c === "-") { i++; a = { t: c, a: a, b: term() }; } else return a; } }
  if (!s) throw new Error("tom");
  const r = expr(); if (i < s.length) throw new Error("rest"); return r;
}

export function rekn(t, env) {
  switch (t.t) {
    case "n": return t.v;
    case "v": return env[t.v];
    case "neg": return -rekn(t.a, env);
    case "+": return rekn(t.a, env) + rekn(t.b, env);
    case "-": return rekn(t.a, env) - rekn(t.b, env);
    case "*": return rekn(t.a, env) * rekn(t.b, env);
    case "/": return rekn(t.a, env) / rekn(t.b, env);
    case "^": return Math.pow(rekn(t.a, env), rekn(t.b, env));
  }
  return NaN;
}

/** Talverdien av ein (allereie normalisert) streng utan variablar, eller NaN. */
export function verdi(s) { try { return rekn(tolk(s, []), {}); } catch (e) { return NaN; } }
export function nær(a, b, tol) { if (!isFinite(a) || !isFinite(b)) return false; return Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b)); }

const EININGAR = /(prosentpoeng|prosent|grader|km\/t|km\/h|m\/s|min\/km|kr\/kg|g\/cm\^3|kroner|kr|cm\^[23]|dm\^[23]|m\^[23]|mm|cm|dm|km|dl|ml|cl|min|°c|°|timar|time|t|h|sek|s|år|liter|l|kg|g|m)$/;

/** Fjernar «x =», prosentteikn og einingar frå eit talsvar. */
export function reinTal(raw) {
  let s = normaliser(raw);
  s = s.replace(/^[a-zæøå](\([a-z0-9]*\))?=/, "");
  const pct = s.indexOf("%") >= 0; s = s.replace(/%/g, "");
  let prev;
  do { prev = s; s = s.replace(EININGAR, ""); } while (s !== prev && s.length);
  s = s.replace(/^(kr)/, "").replace(/[a-zæøå]+$/, "").replace(/=$/, "");
  return { s: s, pct: pct };
}

/** Polynomkoeffisientar (grad ≤ 3) for ein funksjon av x, eller null. */
export function polyKoeff(f) {
  const A = [0, 1, 2, 3].map(x => [1, x, x * x, x * x * x, f(x)]);
  if (A.some(r => !isFinite(r[4]))) return null;
  for (let i = 0; i < 4; i++) {
    let p = i; for (let r = i + 1; r < 4; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    const t = A[i]; A[i] = A[p]; A[p] = t;
    for (let r = 0; r < 4; r++) if (r !== i) { const q = A[r][i] / A[i][i]; for (let j = i; j < 5; j++) A[r][j] -= q * A[i][j]; }
  }
  const co = A.map((r, i) => { const v = r[4] / r[i]; return Math.abs(v) < 1e-7 ? 0 : Math.round(v * 1e7) / 1e7; });
  const ok = [4, -1.5, 0.7].every(x => nær(co[0] + co[1] * x + co[2] * x * x + co[3] * x * x * x, f(x), 1e-6));
  return ok ? co : null;
}
