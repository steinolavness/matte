/* oppgaver.js – «Matematikk som gir meining», versjon 8
 * Samla bibliotek: retteverk, oppgåvegeneratorar (haust + heile ungdomstrinnet),
 * diagnose av typiske feil og figurar. Brukt av index.html.
 */
(function () {
var M={};
M.norm=function(s){s=String(s).toLowerCase();
  s=s.replace(/[−–—]/g,"-").replace(/[·×∙•]/g,"*").replace(/÷/g,"/").replace(/²/g,"^2").replace(/³/g,"^3").replace(/pi/g,"π").replace(/\s+/g,"");
  s=s.replace(/(\d),(?=\d)/g,"$1.");
  return s;};
M.parse=function(src,vars){var i=0,s=src;
  function peek(){return s[i];}
  function num(){var m=/^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i));if(!m)return null;i+=m[0].length;return {t:"n",v:parseFloat(m[0])};}
  function atom(){var c=peek();if(c===undefined)throw "end";
    if(c==="("||c==="["){i++;var e=expr();if(s[i]===")"||s[i]==="]")i++;else throw "paren";return e;}
    if(/[\d.]/.test(c))return num();
    if(c==="π"){i++;return {t:"n",v:Math.PI};}
    if(/[a-zæøå]/.test(c)){if(vars.indexOf(c)<0)throw "var:"+c;i++;return {t:"v",v:c};}
    throw "tok:"+c;}
  function power(){var b=atom();if(s[i]==="^"){i++;var e=unary();return {t:"^",a:b,b:e};}return b;}
  function unary(){if(s[i]==="-"){i++;return {t:"neg",a:unary()};}if(s[i]==="+"){i++;return unary();}return power();}
  function term(){var a=unary();for(;;){var c=s[i];
    if(c==="*"||c==="/"||c===":"){i++;var b=unary();a={t:c===":"?"/":c,a:a,b:b};}
    else if(c!==undefined&&(c==="("||c==="π"||/[\d.a-zæøå]/.test(c))){var b2=power();a={t:"*",a:a,b:b2};}
    else return a;}}
  function expr(){var a=term();for(;;){var c=s[i];if(c==="+"||c==="-"){i++;var b=term();a={t:c,a:a,b:b};}else return a;}}
  var r=expr();if(i<s.length)throw "rest";return r;};
M.ev=function(n,env){switch(n.t){case "n":return n.v;case "v":return env[n.v];case "neg":return -M.ev(n.a,env);
  case "+":return M.ev(n.a,env)+M.ev(n.b,env);case "-":return M.ev(n.a,env)-M.ev(n.b,env);
  case "*":return M.ev(n.a,env)*M.ev(n.b,env);case "/":return M.ev(n.a,env)/M.ev(n.b,env);case "^":return Math.pow(M.ev(n.a,env),M.ev(n.b,env));}};
M.val=function(s,vars){try{return M.ev(M.parse(s,vars||[]),{});}catch(e){return NaN;}};
M.close=function(a,b,tol){if(!isFinite(a)||!isFinite(b))return false;return Math.abs(a-b)<=(tol||1e-9)*Math.max(1,Math.abs(b));};
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=b;b=a%b;a=t;}return a;}
function stripNum(raw){var s=M.norm(raw);s=s.replace(/^[a-zæøå]\(?[a-z0-9]*\)?=/,"");
  var hasPct=s.indexOf("%")>=0;s=s.replace(/%/g,"");
  s=s.replace(/(prosentpoeng|prosent|grader|km\/t|min\/km|kr|cm\^?[23]|m\^?[23]|cm|mm|km|dl|ml|min|°c|°)/g,"");
  s=s.replace(/[a-zæøå]+$/,"");s=s.replace(/=$/,"");return {s:s,pct:hasPct};}
function check(c,ans){
  if(c.t==="any"){for(var k=0;k<c.a.length;k++){var r=check(c.a[k],ans);if(r.ok)return r;}return {ok:false,msg:""};}
  if(c.t==="num"){var p=stripNum(ans);if(!p.s)return {ok:false,msg:"Skriv eit svar først."};
    if(c.nopct&&p.pct)return {ok:false,msg:"Skriv svaret som desimaltal, ikkje i prosent."};
    if(c.nofrac&&p.s.indexOf("/")>=0)return {ok:false,msg:"Skriv svaret som desimaltal."};
    var v=M.val(p.s),e=M.val(M.norm(c.v));if(isNaN(v))return {ok:false,msg:"Eg skjønar ikkje svaret. Skriv berre talet, gjerne med eining."};
    return {ok:M.close(v,e,c.tol||1e-6),msg:""};}
  if(c.t==="frac"){var s=stripNum(ans).s;if(!s)return {ok:false,msg:"Skriv eit svar først."};
    var v2=M.val(s),e2=M.val(c.v);if(isNaN(v2))return {ok:false,msg:"Skriv brøken som til dømes 3/4."};
    if(!M.close(v2,e2,1e-6))return {ok:false,msg:""};
    var m=/^(-?\d+)\/(\d+)$/.exec(s);
    if(c.exact){var em=c.v.split("/");if(!m||m[1]!==em[0]||m[2]!==em[1])return {ok:false,msg:"Verdien stemmer, men skriv brøken med nemnaren "+em[1]+"."};}
    if(c.reduced){if(!m)return {ok:false,msg:"Verdien stemmer! Skriv svaret som ein brøk, til dømes a/b."};if(gcd(+m[1],+m[2])!==1)return {ok:false,msg:"Verdien stemmer, men brøken kan forkortast meir."};}
    return {ok:true,msg:""};}
  if(c.t==="expr"){var vars=(c.vars||"xyab").toLowerCase().split("");var s3=M.norm(ans);s3=s3.replace(/^(y|k\(x\)|a|v|o)=/,"");
    if(!s3)return {ok:false,msg:"Skriv eit uttrykk først."};
    if(c.noParen&&/[()]/.test(s3))return {ok:false,msg:"Skriv svaret utan parentes."};
    if(c.needParen&&!/\(/.test(s3))return {ok:false,msg:"Her skal svaret skrivast som eit produkt med parentesar."};
    if(c.forbid&&new RegExp(c.forbid).test(s3))return {ok:false,msg:"Forenkle meir – uttrykket kan skrivast enklare."};
    var tree,ex;try{tree=M.parse(s3,vars);}catch(e){var mm=/^var:(.)/.exec(e);return {ok:false,msg:mm?"Bokstaven «"+mm[1]+"» høyrer ikkje heime her.":"Eg klarer ikkje å lese uttrykket. Sjekk parentesar og teikn."};}
    ex=M.parse(M.norm(c.v),vars);
    for(var k2=0;k2<6;k2++){var env={};vars.forEach(function(x,j){env[x]=1.37+0.71*k2+0.53*j+0.11*k2*j;});
      if(!M.close(M.ev(tree,env),M.ev(ex,env),1e-7))return {ok:false,msg:""};}
    if(c.maxVar){var cnt={};(s3.match(/[a-z]/g)||[]).forEach(function(x){cnt[x]=(cnt[x]||0)+1;});for(var x in cnt)if(cnt[x]>c.maxVar)return {ok:false,msg:"Rett verdi, men samle like ledd heilt."};}
    return {ok:true,msg:""};}
  if(c.t==="ineq"){var s4=M.norm(ans);var e4=c.v;var flip=e4.replace(/^([a-z])([<>])(.+)$/,function(_,a,o,b){return b+(o==="<"?">":"<")+a;});
    return {ok:s4===e4||s4===flip,msg:/[<>]/.test(s4)?"":"Svaret skal vere ein ulikskap, til dømes x < 3."};}
  if(c.t==="assign"){var s5=M.norm(ans),got={},re=/([a-z])=(-?[\d.\/]+)/g,mt;while((mt=re.exec(s5)))got[mt[1]]=M.val(mt[2]);
    var ks=Object.keys(c.v);if(ks.some(function(k){return got[k]===undefined;}))return {ok:false,msg:"Skriv begge svara."};
    return {ok:ks.every(function(k){return M.close(got[k],M.val(c.v[k]),1e-6);}),msg:""};}
  if(c.t==="list"){return {ok:ans.every(function(a,j){var p=stripNum(a);return M.close(M.val(p.s),M.val(c.v[j]),1e-6);}),msg:""};}
  return {ok:false,msg:""};
}
window.__check=check;

})();
(function () {
  "use strict";

  /* ------------------------------------------------------------ hjelparar */
  var R = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var pick = function (arr) { return arr[R(0, arr.length - 1)]; };
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function rnd(x) { return Math.round(x * 1e6) / 1e6; }
  function n(x) { x = rnd(x); return (x < 0 ? "−" : "") + String(Math.abs(x)).replace(".", ","); }
  function ty(x) { return String(rnd(x)).replace(".", ","); }
  function V(s) { return "<i>" + s + "</i>"; }
  var X = V("x");
  function fr(a, b) { return '<span class="ovf"><span>' + a + "</span><span>" + b + "</span></span>"; }
  function sq(s) { return s + "<sup>2</sup>"; }
  function cu(s) { return s + "<sup>3</sup>"; }
  function red(p, q) { var g = gcd(p, q) || 1; if (q < 0) g = -g; return [p / g, q / g]; }
  function frv(p, q) { var r = red(p, q); return r[1] === 1 ? n(r[0]) : (r[0] < 0 ? "−" : "") + fr(Math.abs(r[0]), r[1]); }
  function num(x, extra) { var c = { t: "num", v: String(rnd(x)) }; for (var k in extra || {}) c[k] = extra[k]; return c; }
  function frac(p, q, reduced) { var r = red(p, q); if (r[1] === 1) return num(r[0]); return { t: "frac", v: r[0] + "/" + r[1], reduced: !!reduced }; }
  function fty(p, q) { var r = red(p, q); return r[1] === 1 ? String(r[0]) : r[0] + "/" + r[1]; }
  function term(c, v, first) {
    if (c === 0) return "";
    var a = Math.abs(c), s = (a === 1 && v ? "" : n(a)) + (v || "");
    return first ? (c < 0 ? "−" : "") + s : (c < 0 ? " − " : " + ") + s;
  }
  function lin(a, b, v) { return term(a, v || X, true) + term(b, "", false); }
  function tyLin(a, b, v) { v = v || "x"; var s = (a === 1 ? "" : a === -1 ? "-" : a) + v; if (b) s += (b > 0 ? "+" : "") + b; return s; }
  function dec(h) { return n(h / 100); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function choice(opts, correct, ans) {
    var o = opts.slice(), right = o[correct], s = shuffle(o.map(function (x, i) { return i; }));
    var oo = s.map(function (i) { return o[i]; });
    return { c: { t: "choice", oh: oo, k: oo.indexOf(right) }, ty: oo.indexOf(right), a: ans || right };
  }
  function mk(q, m, a, c, t, how, extra) { var o = { q: q, m: m, a: a, c: c, ty: t, how: how }; for (var k in extra || {}) o[k] = extra[k]; return o; }

  /* ------------------------------------------------------------ generatorar */
  var G = {};

  // Kapittel 1 – Talforståing og negative tal
  G["1.1"] = function () { var a = R(3, 14), b = R(2, 16); return mk("Rekn ut uttrykket.", "−" + a + " + " + b, n(b - a), num(b - a), ty(b - a), "Start på −" + a + " og gå " + b + " steg mot høgre."); };
  G["1.2"] = function () { var a = R(2, 12), b = R(2, 12); return mk("Rekn ut uttrykket.", "−" + a + " − " + b, n(-a - b), num(-a - b), ty(-a - b), "Start på −" + a + " og gå " + b + " steg mot venstre."); };
  G["1.3"] = function () { var a = R(2, 12), b = R(2, 12); return mk("Rekn ut uttrykket.", a + " − (−" + b + ")", n(a + b), num(a + b), ty(a + b), "Å trekkje frå −" + b + " er det same som å leggje til " + b + ".", { w: [[a - b, "To minusteikn etter kvarandre gir pluss: å trekkje frå eit negativt tal er det same som å leggje til."]] }); };
  G["1.4"] = function () { var a = R(1, 8), b = a + R(1, 7), ch = choice(["−" + a, "−" + b], 0);
    return mk("Kva tal er størst?", "−" + a + "  eller  −" + b, ch.a, ch.c, ch.ty, "−" + a + " ligg lengre til høgre på tallinja enn −" + b + "."); };
  G["1.5"] = function () { var a = R(8, 30), b = R(2, 6), c = R(2, 6), r = a - b * c;
    return mk("Bruk reknerekkjefølgja.", a + " − " + b + " · " + c, n(r), num(r), ty(r), "Rekn " + b + " · " + c + " = " + b * c + " først, deretter " + a + " − " + b * c + ".", { w: [[(a - b) * c, "Du har rekna minus før gonging. Gonging kjem først."]] }); };
  G["1.6"] = function () { var a = R(8, 20), b = R(2, 7), c = R(2, 6), r = (a - b) * c;
    return mk("Bruk reknerekkjefølgja.", "(" + a + " − " + b + ") · " + c, n(r), num(r), ty(r), "Rekn parentesen først: " + a + " − " + b + " = " + (a - b) + ", og gong med " + c + ".", { w: [[a - b * c, "Parentesen skal reknast først."]] }); };
  G["1.7"] = function () { var a = R(2, 14), b = R(3, 18), r = b - a;
    return mk("Temperaturen er −" + a + " °C og stig med " + b + " gradar. Finn ny temperatur.", "−" + a + " + " + b, n(r) + " °C", num(r), ty(r), "Temperaturen aukar: −" + a + " + " + b + " = " + n(r) + "."); };

  // Kapittel 2 – Desimaltal og overslag
  G["2.1"] = function () { var d = R(3, 9), h = (d - 1) * 10 + R(1, 9), ch = choice(["0," + d, "0," + h], 0);
    return mk("Kva tal er størst?", "0," + d + "  eller  0," + h, ch.a, ch.c, ch.ty, "Skriv 0," + d + " som 0," + d + "0 og samanlikn hundredelane."); };
  G["2.2"] = function () { var x; do { x = R(101, 999); } while (x % 10 === 0); var y = R(1, 9) * 10;
    return mk("Legg saman.", dec(x) + " + " + dec(y), dec(x + y), num((x + y) / 100), ty((x + y) / 100), "Skriv " + dec(y) + " som " + n(y / 100).replace(/,(\d)$/, ",$10") + " og still komma under komma."); };
  G["2.3"] = function () { var N = R(3, 9), y; do { y = R(101, N * 100 - 1); } while (y % 10 === 0);
    return mk("Trekk frå.", N + " − " + dec(y), dec(N * 100 - y), num(N - y / 100), ty(N - y / 100), "Skriv " + N + " som " + N + ",00 og trekk frå " + dec(y) + "."); };
  G["2.4"] = function () { var a = R(2, 9), b = R(2, 9);
    return mk("Gong saman.", "0," + a + " · 0," + b, dec(a * b), num(a * b / 100), ty(a * b / 100), "Tidelar gonger tidelar gir hundredelar: " + a + " · " + b + " = " + a * b + " hundredelar."); };
  G["2.5"] = function () { var c = R(2, 9), r = R(2, 9);
    return mk("Del.", n(r * c / 10) + " : 0," + c, n(r), num(r), ty(r), "Gong begge tala med 10: " + r * c + " : " + c + " = " + r + "."); };
  G["2.6"] = function () { var h; do { h = R(1001, 9999); } while (h % 10 === 0); var r = Math.floor((h + 5) / 10) / 10;
    return mk("Rund av til éin desimal.", dec(h), n(r), num(r), ty(r), "Sjå på hundredelen (" + (h % 10) + "): " + (h % 10 >= 5 ? "rund tidelen opp." : "tidelen blir ståande.")); };
  G["2.7"] = function () { var p = R(9, 49), k = R(2, 5), r = k * (p * 100 + 90) / 100;
    return mk("Ei vare kostar " + p + ",90 kr. Finn totalprisen for " + k + " varer.", k + " · " + p + ",90", n(r) + " kr", num(r), ty(r), "Gong " + p + ",90 med " + k + ". Overslag: " + k + " · " + (p + 1) + " = " + k * (p + 1) + "."); };

  // Kapittel 3 – Brøk
  G["3.1"] = function () { var q = R(3, 9), p; do { p = R(1, q - 1); } while (gcd(p, q) !== 1); var k = R(2, 6);
    return mk("Forkort brøken så langt det går.", fr(k * p, k * q), fr(p, q), frac(p, q, true), p + "/" + q, "Del teljar og nemnar på " + k + "."); };
  G["3.2"] = function () { var b = R(2, 8), a = R(1, b - 1), k = R(2, 6);
    return mk("Kva skal stå i staden for spørsmålsteiknet?", fr(a, b) + " = " + fr("?", b * k), fr(a * k, b * k),
      { t: "any", a: [num(a * k), { t: "frac", v: a * k + "/" + b * k, exact: true }] }, String(a * k), "Nemnaren blir gonga med " + k + ". Gjer det same med teljaren: " + a + " · " + k + " = " + a * k + "."); };
  G["3.3"] = function () { var a, b, c, d; do { b = R(2, 9); a = R(1, b - 1); d = R(2, 9); c = R(1, d - 1); } while (a * d === b * c || b === d);
    var big = a / b > c / d, ch = choice([fr(a, b), fr(c, d)], big ? 0 : 1); var L = b * d / gcd(b, d);
    return mk("Kva brøk er størst?", fr(a, b) + "  eller  " + fr(c, d), ch.a, ch.c, ch.ty, "Bruk felles nemnar " + L + ": " + fr(a * L / b, L) + " og " + fr(c * L / d, L) + "."); };
  G["3.4"] = function () { var h = pick([5, 10, 20, 25, 40, 50, 60, 75, 80]), r = red(h, 100);
    return mk("Skriv som brøk i enklaste form.", dec(h), fr(r[0], r[1]), frac(h, 100, true), r[0] + "/" + r[1], dec(h) + " = " + fr(h, 100) + ". Forkort med " + gcd(h, 100) + "."); };
  G["3.5"] = function () { var hund = Math.random() < 0.4, k = hund ? R(1, 99) : R(1, 9); if (hund && k % 10 === 0) k += 1; var d = hund ? 100 : 10;
    return mk("Skriv som desimaltal.", fr(k, d), n(k / d), num(k / d, { nofrac: true }), ty(k / d), hund ? "Hundredelar: to sifre etter komma." : "Tidelar: eitt siffer etter komma."); };
  G["3.6"] = function () { var b = R(3, 8), a = R(1, b - 1), N = b * R(3, 12), r = a * N / b;
    return mk("Finn delen av heilskapen.", fr(a, b) + " · " + N, n(r), num(r), ty(r), "Del " + N + " i " + b + " like delar (" + N / b + ") og ta " + a + " av dei."); };
  G["3.8"] = function () { var p = pick([[1, 2], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10]]), r = 10 * p[0] / p[1];
    return mk("Ei flaske inneheld " + p[0] + "/" + p[1] + " liter. Gjer om til desiliter.", fr(p[0], p[1]) + " L", n(r) + " dl", num(r), ty(r), "Ein liter er 10 dl. " + fr(p[0], p[1]) + " av 10 er " + n(r) + "."); };

  // Kapittel 4 – Brøkrekning
  G["4.1"] = function () { var d = R(5, 12), a = R(1, d - 2), b = R(1, d - 1 - a);
    return mk("Legg saman brøkane.", fr(a, d) + " + " + fr(b, d), frv(a + b, d), frac(a + b, d), fty(a + b, d), "Nemnarane er like, så legg saman teljarane: " + fr(a + b, d) + "."); };
  G["4.2"] = function () { var p = pick([[2, 4], [2, 6], [3, 6], [2, 8], [4, 8], [3, 9], [2, 10], [5, 10], [3, 12], [4, 12]]), a = p[0], b = p[1];
    return mk("Legg saman med felles nemnar.", fr(1, a) + " + " + fr(1, b), frv(a + b, a * b), frac(a + b, a * b), fty(a + b, a * b), "Skriv " + fr(1, a) + " som " + fr(b / a, b) + " og legg saman: " + fr(b / a + 1, b) + "."); };
  G["4.3"] = function () { var b = R(2, 5), k = R(2, 3), d = b * k, a, c; do { a = R(1, d - 1); c = R(1, b - 1); } while (a * b <= c * d);
    var p = a - c * k; return mk("Trekk frå.", fr(a, d) + " − " + fr(c, b), frv(p, d), frac(p, d), fty(p, d), "Skriv " + fr(c, b) + " som " + fr(c * k, d) + " og trekk frå: " + fr(p, d) + "."); };
  G["4.4"] = function () { var b = R(2, 7), a = R(1, b - 1), d = R(2, 7), c = R(1, d - 1);
    return mk("Gong brøkane.", fr(a, b) + " · " + fr(c, d), frv(a * c, b * d), frac(a * c, b * d), fty(a * c, b * d), "Teljar · teljar og nemnar · nemnar: " + fr(a * c, b * d) + ". Forkort om du kan."); };
  G["4.5"] = function () { var b = R(2, 7), a = R(1, b - 1), d = R(2, 7), c = R(1, d - 1);
    return mk("Del brøkane.", fr(a, b) + " : " + fr(c, d), frv(a * d, b * c), frac(a * d, b * c), fty(a * d, b * c), "Snu den andre brøken og gong: " + fr(a, b) + " · " + fr(d, c) + " = " + fr(a * d, b * c) + "."); };
  G["4.6"] = function () { return G["3.6"](); };
  G["4.7"] = function () { var a = R(3, 8), b; do { b = R(3, 8); } while (b === a); var L = a * b, p = L - b - a;
    return mk("Du et 1/" + a + " av ein pizza, og ein venn et 1/" + b + ". Kor mykje av pizzaen er att?", "1 − " + fr(1, a) + " − " + fr(1, b), frv(p, L), frac(p, L), fty(p, L),
      "Felles nemnar " + L + ": de åt " + fr(b + a, L) + ". Att: " + fr(p, L) + "."); };
  G["4.8"] = function () { var a = R(1, 3), b = R(a + 1, 6), c = R(1, 3), d; do { d = R(c + 1, 7); } while (d === b);
    return mk("Nokon har rekna slik. Finn rett svar.", fr(a, b) + " + " + fr(c, d) + " ≠ " + fr(a + c, b + d), frv(a * d + b * c, b * d), frac(a * d + b * c, b * d), fty(a * d + b * c, b * d),
      "Nemnarane må vere like før teljarane kan leggjast saman. Felles nemnar " + b * d + "."); };

  // Kapittel 5 – Prosent
  G["5.1"] = function () { var p = R(1, 99); return mk("Skriv som desimaltal.", p + " %", dec(p), num(p / 100, { nopct: true }), ty(p / 100), "Del prosenttalet på 100."); };
  G["5.2"] = function () { var p = R(2, 95); return mk("Skriv som prosent.", dec(p), p + " %", num(p), String(p), "Gong desimaltalet med 100."); };
  G["5.3"] = function () { var p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), N = 20 * R(2, 30), r = p * N / 100;
    return mk("Finn " + p + " % av " + N + ".", p + " % · " + N, n(r), num(r), ty(r), "Rekn " + dec(p) + " · " + N + ". Kontroll: 10 % av " + N + " er " + n(N / 10) + "."); };
  G["5.4"] = function () { var N = 100 * R(2, 15), p = pick([10, 15, 20, 25, 30, 40, 50]), r = N * (100 - p) / 100;
    return mk("Ei vare kostar " + N + " kr. Finn ny pris etter " + p + " % rabatt.", N + " kr,  −" + p + " %", n(r) + " kr", num(r), ty(r), "Rabatten er " + n(N * p / 100) + " kr. " + N + " − " + n(N * p / 100) + " = " + n(r) + ".", { w: [[N * p / 100, "Det du fann, er rabatten. Spørsmålet er kva vara kostar etter rabatten."], [N * (100 + p) / 100, "Rabatt skal trekkjast frå, ikkje leggjast til."]] }); };
  G["5.5"] = function () { var b, a, r; do { b = pick([20, 25, 40, 50]); a = R(1, b - 1); r = a * 100 / b; } while (r % 1);
    return mk(a + " av " + b + " elevar. Finn delen som prosent.", fr(a, b) + " · 100 %", r + " %", num(r), String(r), "Del " + a + " på " + b + " og gong med 100."); };
  G["5.6"] = function () { var p1 = R(5, 40), p2 = p1 + R(2, 15);
    return mk("Ein del auka frå " + p1 + " % til " + p2 + " %. Finn endringa i prosentpoeng.", p2 + " % − " + p1 + " %", (p2 - p1) + " prosentpoeng", num(p2 - p1), String(p2 - p1), "Prosentpoeng er differansen mellom prosenttala.", { w: [[(p2 - p1) * 100 / p1, "Det er prosentvis auke. Prosentpoeng er berre differansen mellom prosenttala."]] }); };
  G["5.7"] = function () { var A, q; do { A = pick([50, 80, 100, 200, 250, 400, 500]); q = pick([5, 10, 20, 25, 40, 50]); } while ((A * q) % 100);
    var B = A * (100 + q) / 100; return mk("Prisen auka frå " + A + " kr til " + B + " kr. Finn prosentvis auke.", fr(B + " − " + A, A) + " · 100 %", q + " %", num(q), String(q), "Auken er " + (B - A) + " kr. Del på startverdien " + A + ".", { w: [[(B - A) * 100 / B, "Du har delt på den nye prisen. Prosentvis endring skal reknast av startverdien."]] }); };

  // Kapittel 6 – Forhold, fart og einingar
  G["6.1"] = function () { var a = R(1, 5), b; do { b = R(1, 5); } while (b === a); var k = R(2, 8), T = (a + b) * k;
    return mk("Forholdet mellom jenter og gutar i ein klasse er " + a + " : " + b + ". Det er " + T + " elevar. Finn talet på jenter.", a + " : " + b + ",  " + T, String(a * k), num(a * k), String(a * k), (a + b) + " forholdsdelar gir " + k + " per del. Jentene er " + a + " delar."); };
  G["6.2"] = function () { var v = 5 * R(8, 22), t = R(2, 4);
    return mk("Ein bil køyrer " + v * t + " km på " + t + " timar. Finn gjennomsnittsfarten.", fr(v * t + " km", t + " t"), v + " km/t", num(v), String(v), "Fart er strekning delt på tid."); };
  G["6.3"] = function () { var m = pick([15, 30, 45, 75, 90, 105, 120, 135, 150]);
    return mk("Gjer om til timar.", m + " min", n(m / 60) + " t", num(m / 60), ty(m / 60), "Del på 60, sidan ein time har 60 minutt."); };
  G["6.4"] = function () { var h = R(11, 99); return mk("Gjer om til meter.", n(h / 10) + " km", h * 100 + " m", num(h * 100), String(h * 100), "Gong med 1000."); };
  G["6.5"] = function () { var v, m; do { v = pick([6, 8, 9, 10, 12, 15, 18]); m = pick([10, 20, 30, 40, 60]); } while ((v * m) % 60 || v * m / 60 < 2);
    var d = v * m / 60; return mk("Du spring " + d + " km på " + m + " minutt. Finn farten i km/t.", fr(d + " km", m + " min"), v + " km/t", num(v), String(v), m + " minutt er " + fr(m, 60) + " time. " + d + " : " + fr(m, 60) + " = " + v + ".", { w: [[d / m, "Det er kilometer per minutt. Gjer om tida til timar før du deler."], [m / d, "Det er tempo i minutt per kilometer, ikkje fart i km/t."]] }); };
  G["6.6"] = function () { var p = pick([2, 4, 5]), q; do { q = pick([3, 6, 8, 10]); } while (q === p); var per = 5 * R(5, 20);
    return mk("Ei oppskrift for " + p + " personar brukar " + per * p + " g mjøl. Kor mykje treng du til " + q + " personar?", per * p + " g · " + fr(q, p), per * q + " g", num(per * q), String(per * q), "Éin person treng " + per + " g. Gong med " + q + "."); };
  G["6.7"] = function () { var v, m; do { v = pick([12, 15, 18, 20, 24, 30]); m = pick([10, 15, 20, 30, 40, 45]); } while ((v * m) % 60);
    var d = v * m / 60; return mk("Du syklar i " + v + " km/t i " + m + " minutt. Finn strekninga.", v + " km/t,  " + m + " min", d + " km", num(d), String(d), m + " minutt er " + fr(m, 60) + " time. " + v + " · " + fr(m, 60) + " = " + d + "."); };

  // Kapittel 7 – Algebra
  G["7.1"] = function () { var a = R(2, 9), b = R(1, 12), x = R(2, 6), r = a * x + b;
    return mk("Set inn variabelverdien og rekn ut.", lin(a, b) + ",  " + X + " = " + x, String(r), num(r), String(r), "Set inn " + x + " for x: " + a + " · " + x + " + " + b + "."); };
  G["7.2"] = function () { var a = R(2, 9), b = R(2, 9);
    return mk("Samle like ledd.", a + X + " + " + b + X, (a + b) + X, { t: "expr", v: (a + b) + "x", maxVar: 1 }, (a + b) + "x", "Legg saman koeffisientane " + a + " og " + b + "."); };
  G["7.3"] = function () { var a = R(4, 9), b = R(1, a - 1), c = R(1, 9), A = V("a");
    return mk("Samle like ledd.", a + A + " − " + b + A + " + " + c, lin(a - b, c, A), { t: "expr", v: tyLin(a - b, c, "a"), maxVar: 1 }, tyLin(a - b, c, "a"), "Trekk saman a-ledda. Konstanten blir ståande."); };
  G["7.4"] = function () { var k = R(2, 9), m = R(1, 9);
    return mk("Opne parentesen.", k + "(" + X + " + " + m + ")", lin(k, k * m), { t: "expr", v: tyLin(k, k * m), noParen: true }, tyLin(k, k * m), "Gong " + k + " med både x og " + m + "."); };
  G["7.5"] = function () { var k = R(2, 6), a = R(2, 5), m = R(1, 9);
    return mk("Opne parentesen.", k + "(" + a + X + " − " + m + ")", lin(k * a, -k * m), { t: "expr", v: tyLin(k * a, -k * m), noParen: true }, tyLin(k * a, -k * m), "Gong " + k + " med begge ledda, også det negative."); };
  G["7.6"] = function () { var a = R(3, 9), c = R(1, a - 1), b = R(1, 9), d = R(1, 9);
    return mk("Forenkle uttrykket.", a + X + " + " + b + " − " + term(c, X, true) + " + " + d, lin(a - c, b + d), { t: "expr", v: tyLin(a - c, b + d), maxVar: 1 }, tyLin(a - c, b + d), "Samle x-ledda og tala kvar for seg."); };
  G["7.7"] = function () { var k = R(2, 6), g = 10 * R(2, 9);
    return mk("Ein billett kostar x kr, og det kjem eit fast gebyr på " + g + " kr. Skriv eit uttrykk for prisen på " + k + " billettar med gebyr.", k + " billettar + gebyr", lin(k, g), { t: "expr", v: tyLin(k, g) }, tyLin(k, g), k + " billettar kostar " + k + "x. Legg til gebyret."); };
  G["7.8"] = function () { var k = R(2, 9), m = R(2, 9);
    return mk("Nokon har rekna slik. Skriv rett svar.", k + "(" + X + " + " + m + ") ≠ " + k + X + " + " + m, lin(k, k * m), { t: "expr", v: tyLin(k, k * m), noParen: true }, tyLin(k, k * m), "Talet " + k + " må gongast med både x og " + m + "."); };

  // Kapittel 8 – Likningar og ulikskapar
  function xs(v) { return { t: "num", v: String(v), var: "x" }; }
  G["8.1"] = function () { var x = R(2, 20), a = R(2, 15); return mk("Løys likninga.", X + " + " + a + " = " + (x + a), X + " = " + x, xs(x), "x=" + x, "Trekk frå " + a + " på begge sider."); };
  G["8.2"] = function () { var a = R(2, 9), x = R(2, 12); return mk("Løys likninga.", a + X + " = " + a * x, X + " = " + x, xs(x), "x=" + x, "Del begge sider på " + a + "."); };
  G["8.3"] = function () { var a = R(2, 9), x = R(1, 10), b = R(1, 15);
    return mk("Løys likninga.", a + X + " + " + b + " = " + (a * x + b), X + " = " + x, xs(x), "x=" + x, "Trekk frå " + b + ", og del deretter på " + a + "."); };
  G["8.4"] = function () { var x, c, a, b, d; do { x = R(1, 8); c = R(1, 4); a = c + R(1, 5); b = R(1, 9); d = a * x - b - c * x; } while (d <= 0);
    return mk("Løys likninga.", a + X + " − " + b + " = " + term(c, X, true) + " + " + d, X + " = " + x, xs(x), "x=" + x, "Samle x-ledda på venstre side og tala på høgre: " + (a - c) + "x = " + (d + b) + "."); };
  G["8.5"] = function () { var a = R(2, 6), x = a * R(1, 8), b = R(1, 9), c = x / a + b;
    return mk("Løys likninga.", fr(X, a) + " + " + b + " = " + c, X + " = " + x, xs(x), "x=" + x, "Trekk frå " + b + " og gong med " + a + "."); };
  G["8.6"] = function () { var a = R(2, 9), b = a + R(1, 12), op = pick(["<", ">"]), s = op === "<" ? "&lt;" : "&gt;";
    return mk("Løys ulikskapen.", X + " + " + a + " " + s + " " + b, X + " " + s + " " + (b - a), { t: "ineq", v: "x" + op + (b - a) }, "x" + op + (b - a), "Trekk frå " + a + " på begge sider."); };
  G["8.7"] = function () { var F = 10 * R(2, 10), p = 10 * R(1, 5), x = R(3, 12), T = F + p * x;
    return mk("Ei ordning kostar " + F + " kr i fast pris og " + p + " kr per tur. Du betalte " + T + " kr. Finn talet på turar.", F + " + " + p + X + " = " + T, X + " = " + x, xs(x), "x=" + x, "Trekk frå " + F + " og del på " + p + "."); };
  G["8.8"] = function () { var a = R(2, 6), b = R(1, 9), c = R(1, 6), yes = Math.random() < 0.5, d = a * c + b + (yes ? 0 : pick([-2, -1, 1, 2]));
    var ch = choice(["Ja, det er ei løysing", "Nei, det er ikkje ei løysing"], yes ? 0 : 1);
    return mk("Kontroller om " + X + " = " + c + " er ei løysing av likninga.", a + X + " + " + b + " = " + d + ",  " + X + " = " + c, ch.a, ch.c, ch.ty,
      "Venstre side blir " + a + " · " + c + " + " + b + " = " + (a * c + b) + (yes ? ", som er lik høgre side." : ", ikkje " + d + ".")); };

  // Kapittel 9 – Funksjonar
  function nz(a, b) { var v; do { v = R(a, b); } while (!v); return v; }
  G["9.1"] = function () { var a = R(2, 6), b = nz(-5, 9), x = R(1, 6), r = a * x + b;
    return mk("Finn funksjonsverdien.", V("y") + " = " + lin(a, b) + ",  " + X + " = " + x, String(r), { t: "num", v: String(r), var: "y" }, String(r), "Set inn x = " + x + ": " + a + " · " + x + (b < 0 ? " − " + -b : " + " + b) + "."); };
  G["9.2"] = function () { var a = nz(-6, 6), b = nz(-9, 12);
    return mk("Finn startverdien.", V("y") + " = " + lin(a, b), n(b), { t: "num", v: String(b), var: "y" }, String(b), "Startverdien er verdien når x = 0: konstantleddet."); };
  G["9.3"] = function () { var a = nz(-6, 6), b = nz(-9, 12);
    return mk("Finn stigingstalet.", V("y") + " = " + lin(a, b), n(a), { t: "num", v: String(a), var: "a" }, String(a), "Koeffisienten framfor x viser endringa per x-eining."); };
  G["9.4"] = function () { var a = R(1, 4), b = nz(-3, 6), v = [b, a + b, 2 * a + b];
    return mk("Lag verditabell: finn y for x = 0, 1 og 2.", V("y") + " = " + lin(a, b) + ",  " + X + " = 0, 1, 2", v.map(n).join(",  "),
      { t: "list", v: v.map(String), labels: ["x = 0", "x = 1", "x = 2"] }, v.map(String), "Set inn x = 0, 1 og 2 i tur og orden."); };
  G["9.5"] = function () { var S = pick([50, 60, 70, 80, 90, 100]), p = pick([10, 12, 14, 15, 16, 18, 20]);
    return mk("Ein taxi kostar " + S + " kr i startpris og " + p + " kr per kilometer. Skriv kostnadsfunksjonen.", V("y") + " = ?", V("y") + " = " + lin(p, S), { t: "expr", v: tyLin(p, S) }, "y=" + tyLin(p, S), S + " er startverdien og " + p + " er stigingstalet."); };
  G["9.6"] = function () { var S = pick([50, 60, 70, 80, 90, 100]), p = pick([10, 12, 14, 15, 16, 18, 20]), d = R(3, 15), r = S + p * d;
    return mk("Ein taxi kostar " + S + " kr i startpris og " + p + " kr per kilometer. Finn prisen for " + d + " km.", V("y") + " = " + lin(p, S) + ",  " + X + " = " + d, r + " kr", num(r), String(r), "Set inn x = " + d + ": " + S + " + " + p + " · " + d + "."); };
  G["9.7"] = function () { var a = nz(-4, 4), x1 = R(0, 3), dx = R(1, 3), y1 = R(-2, 6), x2 = x1 + dx, y2 = y1 + a * dx;
    return mk("Finn stigingstalet mellom punkta.", "(" + x1 + ", " + n(y1) + ")  og  (" + x2 + ", " + n(y2) + ")", n(a), num(a), String(a), "Endring i y (" + n(y2 - y1) + ") delt på endring i x (" + dx + ")."); };

  // Kapittel 10 – Geometri
  G["10.1"] = function () { var l = R(3, 12), b = R(2, l); return mk("Eit rektangel er " + l + " cm langt og " + b + " cm breitt. Finn arealet.", "l = " + l + " cm,  b = " + b + " cm", l * b + " cm²", num(l * b), String(l * b), "Areal = lengd · breidd.", { w: [[2 * (l + b), "Det er omkrinsen. Areal er lengd gonger breidd."]] }); };
  G["10.2"] = function () { var l = R(3, 12), b = R(2, l); return mk("Eit rektangel er " + l + " cm langt og " + b + " cm breitt. Finn omkrinsen.", "l = " + l + " cm,  b = " + b + " cm", 2 * (l + b) + " cm", num(2 * (l + b)), String(2 * (l + b)), "Legg saman alle fire sidene: 2 · (" + l + " + " + b + ").", { w: [[l * b, "Det er arealet. Omkrins er lengda rundt: alle fire sidene."], [l + b, "Du har berre teke to av sidene. Omkrinsen er alle fire."]] }); };
  G["10.3"] = function () { var g, h; do { g = R(3, 14); h = R(2, 12); } while ((g * h) % 2);
    return mk("Ein trekant har grunnlinje " + g + " cm og høgd " + h + " cm. Finn arealet.", "g = " + g + " cm,  h = " + h + " cm", g * h / 2 + " cm²", num(g * h / 2), String(g * h / 2), "Gong grunnlinje med høgd og del på 2.", { w: [[g * h, "Hugs å dele på 2: ein trekant er halvparten av eit rektangel."]] }); };
  G["10.4"] = function () { var a = R(2, 9), b = R(2, 9), c = R(2, 9); return mk("Eit rett prisme er " + a + " cm × " + b + " cm × " + c + " cm. Finn volumet.", a + " cm,  " + b + " cm,  " + c + " cm", a * b * c + " cm³", num(a * b * c), String(a * b * c), "Gong alle tre dimensjonane."); };
  function triple() { var t = pick([[3, 4, 5], [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = t[0] === 3 ? R(1, 4) : 1; return [t[0] * k, t[1] * k, t[2] * k]; }
  G["10.5"] = function () { var t = triple(); return mk("Ein rettvinkla trekant har katetar " + t[0] + " cm og " + t[1] + " cm. Finn hypotenusen.", sq(t[0]) + " + " + sq(t[1]) + " = " + sq(V("c")), t[2] + " cm", num(t[2]), String(t[2]),
    sq(t[0]) + " + " + sq(t[1]) + " = " + (t[0] * t[0] + t[1] * t[1]) + ". Kvadratrota er " + t[2] + ".", { w: [[t[0] + t[1], "Du har lagt saman katetane. Bruk Pytagoras: kvadrer sidene først."], [t[2] * t[2], "Det er c². Ta kvadratrota."]] }); };
  G["10.6"] = function () { var t = triple(), i = R(0, 1), known = t[1 - i], miss = t[i];
    return mk("Hypotenusen er " + t[2] + " cm og den eine kateten " + known + " cm. Finn den manglande kateten.", sq(V("a")) + " + " + sq(known) + " = " + sq(t[2]), miss + " cm", num(miss), String(miss),
      sq(t[2]) + " − " + sq(known) + " = " + miss * miss + ". Kvadratrota er " + miss + "."); };
  G["10.7"] = function () { var N = pick([500, 1000, 2000, 5000]), c = R(2, 9), m = c * N / 100;
    return mk("Kartet har målestokk 1 : " + N + ". Avstanden på kartet er " + c + " cm. Finn verkeleg avstand i meter.", "1 : " + N + ",  " + c + " cm", n(m) + " m", num(m), ty(m), c + " cm på kartet er " + c * N + " cm i røynda, altså " + n(m) + " m."); };

  // Kapittel 11 – Statistikk og sannsyn
  G["11.1"] = function () { var k = R(3, 5), a = [], s = 0; for (var i = 0; i < k; i++) { a.push(R(1, 15)); s += a[i]; } a[k - 1] += (k - s % k) % k; s = a.reduce(function (x, y) { return x + y; }, 0);
    return mk("Finn gjennomsnittet.", a.join(",  "), String(s / k), num(s / k), String(s / k), "Summen er " + s + ". Del på " + k + "."); };
  G["11.2"] = function () { var a = []; for (var i = 0; i < 5; i++) a.push(R(1, 20)); var s = a.slice().sort(function (x, y) { return x - y; });
    return mk("Finn medianen.", a.join(",  "), String(s[2]), num(s[2]), String(s[2]), "Sorter: " + s.join(", ") + ". Midten er " + s[2] + ".", { w: [[a[2], "Du har teke det midtarste talet utan å sortere først."]] }); };
  G["11.3"] = function () { var v = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), a = shuffle([v[0], v[0], v[0], v[1], v[1], v[2]]);
    return mk("Finn typetalet.", a.join(",  "), String(v[0]), num(v[0]), String(v[0]), v[0] + " kjem tre gonger og er vanlegast."); };
  G["11.4"] = function () { var a = []; for (var i = 0; i < R(4, 6); i++) a.push(R(1, 25)); var mx = Math.max.apply(null, a), mn = Math.min.apply(null, a);
    return mk("Finn variasjonsbreidda.", a.join(",  "), String(mx - mn), num(mx - mn), String(mx - mn), "Største minus minste: " + mx + " − " + mn + "."); };
  G["11.5"] = function () { var k = R(2, 6); return mk("Du kastar ein vanleg terning. Finn sannsynet for å få " + k + " eller meir.", "P(" + k + " eller meir)", frv(7 - k, 6), frac(7 - k, 6), fty(7 - k, 6),
    (7 - k) + " av 6 sider er gunstige.", { h: "Skriv opp dei gunstige utfalla og tel dei." }); };
  G["11.6"] = function () { var e = pick([["oddetal", 3, "1, 3 og 5"], ["eit tal som er deleleg med 3", 2, "3 og 6"], ["eit tal mindre enn 3", 2, "1 og 2"], ["eit primtal", 3, "2, 3 og 5"], ["partal", 3, "2, 4 og 6"]]);
    return mk("Finn sannsynet for å få " + e[0] + " på ein terning.", "P(" + e[0] + ")", frv(e[1], 6), frac(e[1], 6), fty(e[1], 6), "Gunstige utfall: " + e[2] + ". " + e[1] + " av 6.", { h: "Skriv opp dei gunstige utfalla og tel dei." }); };
  G["11.7"] = function () { var t = R(4, 12), b = R(1, t - 1);
    return mk("I ein pose er det " + t + " kuler. " + b + " av dei er blå. Finn sannsynet for å trekkje ei blå kule.", "P(blå)", frv(b, t), frac(b, t), fty(b, t), b + " gunstige av " + t + " moglege.", { h: "Kor mange er blå, og kor mange er det totalt?" }); };

  // Kapittel 12 – Vekstfaktor
  G["12.1"] = function () { var p = R(2, 30); return mk("Finn vekstfaktoren ved " + p + " % auke.", "1 + " + dec(p), n(1 + p / 100), num(1 + p / 100, { nopct: true }), ty(1 + p / 100), "Ved auke legg du prosenten (som desimaltal) til 1."); };
  G["12.2"] = function () { var p = R(2, 40); return mk("Finn vekstfaktoren ved " + p + " % nedgang.", "1 − " + dec(p), n(1 - p / 100), num(1 - p / 100, { nopct: true }), ty(1 - p / 100), "Ved nedgang trekkjer du prosenten frå 1."); };
  G["12.3"] = function () { var N = 100 * R(2, 20), p = R(2, 25), r = N * (100 + p) / 100;
    return mk(N + " kr aukar med " + p + " %. Finn ny verdi.", N + " · " + n(1 + p / 100), n(r) + " kr", num(r), ty(r), "Gong " + N + " med vekstfaktoren " + n(1 + p / 100) + "."); };
  G["12.4"] = function () { var N = 100 * R(2, 20), p = R(5, 40), r = N * (100 - p) / 100;
    return mk(N + " kr minkar med " + p + " %. Finn ny verdi.", N + " · " + n(1 - p / 100), n(r) + " kr", num(r), ty(r), "Gong " + N + " med vekstfaktoren " + n(1 - p / 100) + "."); };
  G["12.5"] = function () { var N = 1000 * R(1, 5), p = pick([5, 10, 20]), r = N * (100 + p) * (100 + p) / 10000;
    return mk(N + " kr aukar med " + p + " % to år på rad. Finn ny verdi.", N + " · " + sq(n(1 + p / 100)), n(r) + " kr", num(r), ty(r), "Gong med " + n(1 + p / 100) + " to gonger. Andre auke blir rekna av den nye verdien.", { w: [[N * (100 + 2 * p) / 100, "Du har lagt til " + p + " % av startverdien to gonger. Andre året blir rekna av den nye verdien."]] }); };
  G["12.6"] = function () { var A = pick([200, 400, 500, 800, 1000]), q = pick([10, 20, 25, 40, 50]), B = A * (100 - q) / 100;
    return mk("Ein pris går frå " + A + " kr til " + B + " kr. Finn prosentvis nedgang.", fr(A + " − " + B, A) + " · 100 %", q + " %", num(q), String(q), "Fallet er " + (A - B) + " kr. Del på opphavleg pris " + A + "."); };
  G["12.8"] = function () { var p = pick([10, 20, 25, 30, 40, 50]), r = (100 + p) * (100 - p) / 10000;
    return mk("Ein pris aukar med " + p + " % og minkar så med " + p + " %. Finn samla vekstfaktor.", "+" + p + " %,  −" + p + " %", n(r), num(r, { nopct: true }), ty(r),
      n(1 + p / 100) + " · " + n(1 - p / 100) + " = " + n(r) + ". Prisen endar " + n(p * p / 100) + " % lågare.", { w: [[1, "Endringane nullar ikkje ut kvarandre. Gong faktorane saman."]] }); };

  // Kapittel 13 – Kvadratsetningar og faktorisering
  G["13.1"] = function () { var a = R(1, 9); return mk("Utvid kvadratet.", sq("(" + X + " + " + a + ")"), sq(X) + " + " + 2 * a + X + " + " + a * a,
    { t: "expr", v: "x^2+" + 2 * a + "x+" + a * a, noParen: true }, "x²+" + 2 * a + "x+" + a * a, "Første kvadratsetning: x² + 2 · " + a + " · x + " + a + "²."); };
  G["13.2"] = function () { var a = R(1, 9); return mk("Utvid kvadratet.", sq("(" + X + " − " + a + ")"), sq(X) + " − " + 2 * a + X + " + " + a * a,
    { t: "expr", v: "x^2-" + 2 * a + "x+" + a * a, noParen: true }, "x²-" + 2 * a + "x+" + a * a, "Andre kvadratsetning: midtleddet får minus."); };
  G["13.3"] = function () { var a = R(2, 9); return mk("Faktoriser uttrykket.", sq(X) + " − " + a * a, "(" + X + " − " + a + ")(" + X + " + " + a + ")",
    { t: "expr", v: "(x-" + a + ")(x+" + a + ")", needParen: true }, "(x-" + a + ")(x+" + a + ")", "Konjugatsetninga: " + a * a + " = " + a + "²."); };
  G["13.4"] = function () { var a = R(2, 9); return mk("Forkort uttrykket.", fr(X + " + " + a, sq(X) + " − " + a * a), fr(1, X + " − " + a),
    { t: "expr", v: "1/(x-" + a + ")", forbid: "\\^" }, "1/(x-" + a + ")", "Faktoriser nemnaren til (x − " + a + ")(x + " + a + ") og stryk den felles faktoren. x kan ikkje vere ±" + a + "."); };
  G["13.5"] = function () { var k, m, q, p, C; do { k = R(2, 4); m = R(1, 3); q = R(1, 3); p = R(1, k * (m + q) - 1); C = k * (m + q) - p; } while (C === 1);
    return mk("Forenkle.", k + X + "(" + term(m, X, true) + " + " + term(q, X, true) + ") − " + p + sq(X), C + sq(X), { t: "expr", v: C + "x^2", noParen: true, maxVar: 1 }, C + "x²",
      "Inni parentesen: " + (m + q) + "x. Så " + k + "x · " + (m + q) + "x = " + k * (m + q) + "x², og trekk frå " + p + "x²."); };
  G["13.6"] = function () { var a = R(2, 9);
    return mk("Forenkle uttrykket.", sq("(" + X + " − " + a + ")") + " + " + a * a + " − " + sq(X), "−" + 2 * a + X + " + " + 2 * a * a, { t: "expr", v: "-" + 2 * a + "x+" + 2 * a * a, forbid: "\\^" }, "-" + 2 * a + "x+" + 2 * a * a,
      "Utvid: x² − " + 2 * a + "x + " + a * a + ". Legg til " + a * a + " og trekk frå x²."); };
  G["13.8"] = function () { var mm = R(2, 9), q = R(2, 6), K = mm * q, A = V("a"), B = V("b");
    return mk("Forenkle.", fr(K + A + sq(B), mm + sq(B)), q + A, { t: "expr", v: q + "a", forbid: "b|/" }, q + "a", "Del " + K + " på " + mm + " og stryk b² (b ≠ 0)."); };

  // Kapittel 14 – Skalering
  G["14.1"] = function () { var k = R(2, 5); return mk("Alle lengdene i eit kvadrat blir gonga med " + k + ". Kor mange gonger større blir arealet?", "k = " + k, String(k * k), num(k * k), String(k * k), "To lengder blir skalerte: " + k + " · " + k + " = " + k * k + "."); };
  G["14.2"] = function () { var k = R(2, 5); return mk("Alle lengdene i ein kube blir gonga med " + k + ". Kor mange gonger større blir volumet?", "k = " + k, String(k * k * k), num(k * k * k), String(k * k * k), "Tre lengder blir skalerte: " + k + "³ = " + k * k * k + ".", { w: [[k, "Volumet blir ikkje berre " + k + " gonger større. Alle tre lengdene blir skalerte."], [k * k, "Det er arealfaktoren. Volum har tre dimensjonar: k³."]] }); };
  G["14.3"] = function () { var s = R(2, 12); return mk("Ein kube har side " + s + " cm. Finn overflatearealet.", "s = " + s + " cm", 6 * s * s + " cm²", num(6 * s * s), String(6 * s * s), "Seks sideflater, kvar med areal " + s + "² = " + s * s + "."); };
  G["14.5"] = function () { var a = R(1, 6), b = R(1, 6), s = a + b;
    return mk("Ein kube har side a + b. Bruk a = " + a + " cm og b = " + b + " cm. Finn overflatearealet.", "6" + sq("(" + V("a") + " + " + V("b") + ")"), 6 * s * s + " cm²", num(6 * s * s), String(6 * s * s), "Sida er " + s + " cm. 6 · " + s + "² = " + 6 * s * s + "."); };
  G["14.7"] = function () { var Rr = R(5, 10), r = R(2, Rr - 2), d = Rr * Rr - r * r;
    return mk("Den store sirkelen har radius " + Rr + " cm, den vesle " + r + " cm. Finn det farga arealet mellom dei. Du kan skrive π som «pi».", "R = " + Rr + ",  r = " + r, d + "π cm²", { t: "num", v: d + "*pi", tol: 0.02 }, d + "π",
      "π · " + Rr + "² − π · " + r + "² = " + d + "π ≈ " + n(Math.round(d * Math.PI * 10) / 10) + "."); };
  G["14.8"] = function () { var k = R(2, 5), Rv = V("R"), K = k * k;
    return mk("Uttrykk det farga arealet ved R når den vesle radiusen er R/" + k + ".", "R,  r = " + fr(Rv, k), fr((K - 1) + "π" + sq(Rv), K), { t: "expr", v: (K - 1) + "*pi*R^2/" + K, vars: "R" }, (K - 1) + "πR²/" + K,
      "πR² − π" + sq("(R/" + k + ")") + " = πR² − " + fr("π" + sq(Rv), K) + "."); };

  // Kapittel 15 – Likningssett og samansette sannsyn
  G["15.2"] = function () { var x = R(20, 200), y = R(20, 200), p = R(6, 15), q = R(2, p - 1), T = x + y, S = p * x + q * y;
    return mk("Det vart selt " + T + " varer av to typar. Den eine kostar " + p + " kr, den andre " + q + " kr. Til saman kom det inn " + S + " kr. Finn x (varer til " + p + " kr) og y (varer til " + q + " kr).",
      X + " + " + V("y") + " = " + T + ",  " + p + X + " + " + q + V("y") + " = " + S, X + " = " + x + ",  " + V("y") + " = " + y, { t: "assign", v: { x: String(x), y: String(y) } }, "x=" + x + ", y=" + y,
      "Set y = " + T + " − x inn i prislikninga: " + p + "x + " + q + "(" + T + " − x) = " + S + "."); };
  G["15.3"] = function () { var a = R(2, 4), c = R(2, 4), d = R(1, c - 1), b = 10 * R(5, 20), v = 10 * R(8, 25), S1 = a * b + c * v, S2 = a * b + d * v, Bb = V("b"), Vv = V("v");
    return mk(a + " barnebillettar og " + c + " vaksenbillettar kostar " + S1 + " kr. " + a + " barnebillettar og " + d + " vaksen" + (d === 1 ? "billett" : "billettar") + " kostar " + S2 + " kr. Finn prisane (b = barn, v = vaksen).",
      a + Bb + " + " + c + Vv + " = " + S1 + ",  " + a + Bb + " + " + term(d, Vv, true) + " = " + S2, Bb + " = " + b + ",  " + Vv + " = " + v, { t: "assign", v: { b: String(b), v: String(v) } }, "b=" + b + ", v=" + v,
      "Trekk likningane frå kvarandre: " + (c - d) + "v = " + (S1 - S2) + ". Set inn att for å finne b."); };
  G["15.4"] = function () { var t = R(6, 12), k = R(2, t - 2); return mk("Ei eske har " + t + " kuler, og " + k + " av dei er svarte. Finn sannsynet for å trekkje ei svart kule.", "P(svart)", frv(k, t), frac(k, t), fty(k, t), k + " av " + t + " kuler er svarte."); };
  G["15.5"] = function () { var t = R(5, 10), k = R(2, t - 2); return mk("Du har to esker, kvar med " + t + " kuler der " + k + " er svarte. Du trekkjer éi kule frå kvar. Finn sannsynet for to svarte.", fr(k, t) + " · " + fr(k, t), frv(k * k, t * t), frac(k * k, t * t), fty(k * k, t * t), "Trekka er uavhengige: " + fr(k, t) + " · " + fr(k, t) + "."); };
  G["15.6"] = function () { var t = R(5, 10), k = R(2, t - 2); return mk("Ei eske har " + t + " kuler, og " + k + " er svarte. Du trekkjer to kuler utan tilbakelegging. Finn sannsynet for to svarte.", "P(svart, svart)", frv(k * (k - 1), t * (t - 1)), frac(k * (k - 1), t * (t - 1)), fty(k * (k - 1), t * (t - 1)),
    "Først " + fr(k, t) + ", deretter " + fr(k - 1, t - 1) + ". Gong saman.", { w: [[k * k / (t * t), "Det er svaret med tilbakelegging. Etter første svarte kule er det éi svart og éi kule mindre i eska."]] }); };
  G["15.8"] = function () { var t = R(4, 8), b = R(2, t - 1); return mk("Ein pose har " + t + " kuler, og " + b + " er blå. Du trekkjer to kuler utan tilbakelegging. Finn sannsynet for to blå.", "P(blå, blå)", frv(b * (b - 1), t * (t - 1)), frac(b * (b - 1), t * (t - 1)), fty(b * (b - 1), t * (t - 1)),
    "Først " + fr(b, t) + ", så " + fr(b - 1, t - 1) + ". Gong saman."); };

  // Kapittel 16 – Tilbod
  function shopP(n) { return [n >= 5 ? (Math.floor(n / 5) * 3 + n % 5) * 30 : n * 30, n * 25, (Math.floor(n / 3) * 2 + n % 3) * 28, n >= 5 ? rnd(n * 33 * 0.55) : n * 33]; }
  var SH = ["A", "B", "C", "D"];
  function shopPrice() { var k = R(1, 6), s = R(0, 3), p = shopP(k)[s];
    var how = ["Kjøp 5, betal for 3. Gjeld berre for kvar heile femmar.", "Ingen rabatt: " + k + " · 25.", "Ta 3, betal for 2: kvar gruppe på tre kostar 2 · 28.", k >= 5 ? "Rabatten gjeld: 55 % av " + k + " · 33." : "Rabatten gjeld ikkje under 5 flasker: " + k + " · 33."][s];
    return mk("Finn prisen for " + k + " flask" + (k === 1 ? "e" : "er") + " i butikk " + SH[s] + ".", "Butikk " + SH[s] + ",  " + k + " stk.", n(p) + " kr", num(p), ty(p), how, { shops: true, h: "Les rabattvilkåret. Gjeld det for akkurat dette talet?" }); }
  function shopBest() { var k = R(1, 6), p = shopP(k), mn = Math.min.apply(null, p), best = p.indexOf(mn), ch = choice(SH.slice(), best);
    return mk("Kva butikk er billegast når du skal kjøpe " + k + " flask" + (k === 1 ? "e" : "er") + "?", k + " flask" + (k === 1 ? "e" : "er"), ch.a, ch.c, ch.ty,
      SH.map(function (s, i) { return s + ": " + n(p[i]) + " kr"; }).join(", ") + ".", { shops: true, h: "Rekn prisen i alle fire butikkane for akkurat dette talet." }); }
  G["16.1"] = G["16.2"] = G["16.3"] = G["16.4"] = shopPrice;
  G["16.5"] = G["16.6"] = shopBest;

  window.MXH = G;
})();

(function () {
  "use strict";
  /* ================================================================ hjelparar */
  var R = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var pick = function (a) { return a[R(0, a.length - 1)]; };
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function rnd(x) { return Math.round(x * 1e6) / 1e6; }
  function n(x) { x = rnd(x); return (x < 0 ? "−" : "") + String(Math.abs(x)).replace(".", ","); }
  function ty(x) { return String(rnd(x)).replace(".", ","); }
  function V(s) { return "<i>" + s + "</i>"; }
  var X = V("x");
  function fr(a, b) { return '<span class="ovf"><span>' + a + "</span><span>" + b + "</span></span>"; }
  function sq(s) { return s + "<sup>2</sup>"; }
  function red(p, q) { var g = gcd(p, q) || 1; if (q < 0) g = -g; return [p / g, q / g]; }
  function frv(p, q) { var r = red(p, q); return r[1] === 1 ? n(r[0]) : (r[0] < 0 ? "−" : "") + fr(Math.abs(r[0]), r[1]); }
  function fty(p, q) { var r = red(p, q); return r[1] === 1 ? String(r[0]) : r[0] + "/" + r[1]; }
  function cnum(x, extra) { var c = { t: "num", v: String(rnd(x)) }; for (var k in extra || {}) c[k] = extra[k]; return c; }
  function cfrac(p, q) { var r = red(p, q); return r[1] === 1 ? cnum(r[0]) : { t: "frac", v: r[0] + "/" + r[1] }; }
  function cchoice(opts, k) { return { t: "choice", oh: opts, k: k }; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function nnDate(s) { var p = String(s).split("-"); return p.length === 3 ? (+p[2]) + "." + (+p[1]) + "." + p[0] : s; }

  var KEY = "matte.meir.v1", MAIN = "matte.v1";
  function load() { var s; try { s = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { s = {}; } s.mastered = s.mastered || {}; s.stars = s.stars || {}; s.prover = s.prover || []; return s; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function mainState() { try { return JSON.parse(localStorage.getItem(MAIN) || "{}"); } catch (e) { return {}; } }

  /* ================================================================ uttrykkstolkar (same reglar som appen) */
  var M = {};
  M.norm = function (s) {
    s = String(s).toLowerCase();
    s = s.replace(/[−–—]/g, "-").replace(/[·×∙•⋅]/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/³/g, "^3").replace(/pi/g, "π").replace(/\s+/g, "");
    return s.replace(/(\d),(?=\d)/g, "$1.");
  };
  M.parse = function (src, vars) {
    var i = 0, s = src;
    function num() { var m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i)); if (!m) throw "num"; i += m[0].length; return { t: "n", v: parseFloat(m[0]) }; }
    function atom() {
      var c = s[i]; if (c === undefined) throw "end";
      if (c === "(" || c === "[") { i++; var e = expr(); if (s[i] === ")" || s[i] === "]") i++; else throw "paren"; return e; }
      if (/[\d.]/.test(c)) return num();
      if (c === "π") { i++; return { t: "n", v: Math.PI }; }
      if (/[a-zæøå]/.test(c)) { if (vars.indexOf(c) < 0) throw "var:" + c; i++; return { t: "v", v: c }; }
      throw "tok:" + c;
    }
    function power() { var b = atom(); if (s[i] === "^") { i++; return { t: "^", a: b, b: unary() }; } return b; }
    function unary() { if (s[i] === "-") { i++; return { t: "neg", a: unary() }; } if (s[i] === "+") { i++; return unary(); } return power(); }
    function term() {
      var a = unary();
      for (;;) {
        var c = s[i];
        if (c === "*" || c === "/" || c === ":") { i++; a = { t: c === ":" ? "/" : c, a: a, b: unary() }; }
        else if (c !== undefined && (c === "(" || c === "π" || /[\d.a-zæøå]/.test(c))) a = { t: "*", a: a, b: power() };
        else return a;
      }
    }
    function expr() { var a = term(); for (;;) { var c = s[i]; if (c === "+" || c === "-") { i++; a = { t: c, a: a, b: term() }; } else return a; } }
    var r = expr(); if (i < s.length) throw "rest"; return r;
  };
  M.ev = function (t, env) {
    switch (t.t) {
      case "n": return t.v; case "v": return env[t.v]; case "neg": return -M.ev(t.a, env);
      case "+": return M.ev(t.a, env) + M.ev(t.b, env); case "-": return M.ev(t.a, env) - M.ev(t.b, env);
      case "*": return M.ev(t.a, env) * M.ev(t.b, env); case "/": return M.ev(t.a, env) / M.ev(t.b, env);
      case "^": return Math.pow(M.ev(t.a, env), M.ev(t.b, env));
    }
  };
  M.val = function (s) { try { return M.ev(M.parse(M.norm(s), []), {}); } catch (e) { return NaN; } };
  M.close = function (a, b, tol) { if (!isFinite(a) || !isFinite(b)) return false; return Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b)); };
  function stripNum(raw) {
    var s = M.norm(raw); s = s.replace(/^[a-zæøå]\(?[a-z0-9]*\)?=/, "");
    var pct = s.indexOf("%") >= 0; s = s.replace(/%/g, "");
    s = s.replace(/(prosentpoeng|prosent|grader|km\/t|min\/km|kr|cm\^?[23]|m\^?[23]|cm|mm|km|dl|ml|min|°c|°)/g, "");
    s = s.replace(/[a-zæøå]+$/, "").replace(/=$/, "");
    return { s: s, pct: pct };
  }

  /* SVG frå MathJax til lineær tekst, t.d. «x/3+2=7» */
  function mathText(nd) {
    if (nd.nodeType === 3) return nd.nodeValue; if (nd.nodeType !== 1) return "";
    var k = nd.getAttribute("data-mml-node"), c = Array.prototype.filter.call(nd.children, function (e) { return e.tagName.toLowerCase() !== "rect"; });
    if (nd.hasAttribute("data-c")) {
      var cp = parseInt(nd.getAttribute("data-c"), 16);
      if (cp >= 0x1D434 && cp <= 0x1D44D) return String.fromCharCode(65 + cp - 0x1D434);
      if (cp >= 0x1D44E && cp <= 0x1D467) return String.fromCharCode(97 + cp - 0x1D44E);
      if (cp >= 0x1D670 && cp <= 0x1D689) return String.fromCharCode(65 + cp - 0x1D670);
      if (cp >= 0x1D68A && cp <= 0x1D6A3) return String.fromCharCode(97 + cp - 0x1D68A);
      if (cp >= 0x1D7F6 && cp <= 0x1D7FF) return String.fromCharCode(48 + cp - 0x1D7F6);
      if (cp === 0x210E) return "h"; if (cp === 0x1D70B) return "π"; if (cp === 0x2062) return "";
      if (cp === 0xA0 || cp === 0x20) return " "; if (cp === 0x22C5) return "·"; return String.fromCodePoint(cp);
    }
    if (k === "mfrac" && c.length >= 2) { var a = mathText(c[0]), b = mathText(c[1]); var w = function (s) { return /^[\w,.π]+$/.test(s) ? s : "(" + s + ")"; }; return w(a) + "/" + w(b); }
    if ((k === "msup" || k === "msubsup") && c.length >= 2) { var e = mathText(c[c.length - 1]), s0 = mathText(c[0]); return s0 + ({ "2": "²", "3": "³" }[e] || "^" + e); }
    if (k === "mspace") return " ";
    var r = ""; for (var i = 0; i < nd.childNodes.length; i++) r += mathText(nd.childNodes[i]); return r;
  }
  function htmlMath(html) { if (!html) return ""; var d = document.createElement("div"); d.innerHTML = html; var svg = d.querySelector("svg"); return svg ? mathText(svg).replace(/\s+/g, " ").trim() : d.textContent.trim(); }
  function pretty(s) { return esc(String(s).replace(/\*/g, " · ").replace(/\^2/g, "²").replace(/\^3/g, "³").replace(/-/g, "−").replace(/\+/g, " + ").replace(/=/g, " = ").replace(/\s+/g, " ")); }

  /* ================================================================ 1. DIAGNOSE AV TYPISKE FEIL */
  // Typiske feilsvar i dei originale oppgåvene: [svar, forklaring]
  var W = {
    "1.1": [["-19", "Du har lagt saman 7 og 12 og behalde minus. Start på −7 og gå 12 steg mot høgre."]],
    "1.2": [["5", "Du har rekna −4 + 9. Både −4 og «− 9» flyttar deg mot venstre."]],
    "1.3": [["1", "To minusteikn etter kvarandre gir pluss: 6 − (−5) = 6 + 5."]],
    "1.5": [["60", "Du har rekna minus før gonging. Gonging kjem først: 3 · 4 = 12."]],
    "1.6": [["6", "Her står 18 − 3 i parentes, og parentesen skal reknast først."]],
    "1.7": [["-17", "Temperaturen stig, så du skal gå mot høgre frå −6."]],
    "2.2": [["3.53", "Du har stilt 8 under 5. Skriv 0,8 som 0,80 og still komma under komma."]],
    "2.6": [["17.8", "Hundredelen er 6, som er 5 eller meir. Då skal tidelen rundast opp."]],
    "3.6": [["8", "8 er éin femdel. Du skal ha tre femdelar."], ["66.6667", "Du har delt på teljaren og gonga med nemnaren. Del 40 på 5 og gong med 3."]],
    "4.2": [["1/3", "Du har lagt saman teljarane og nemnarane kvar for seg. Delane må vere like store først: skriv 1/2 som 2/4."]],
    "4.3": [["4/3", "Du har trekt frå teljarar og nemnarar kvar for seg. Skriv 1/3 som 2/6 først."]],
    "4.5": [["3/8", "Du har gonga i staden for å dele. Snu den andre brøken og gong."]],
    "4.7": [["7/12", "7/12 er det de åt. Spørsmålet er kor mykje som er att."], ["2/7", "Du har lagt saman nemnarane. Finn felles nemnar først."]],
    "4.8": [["2/5", "Det er det same feilsvaret som i oppgåva. Delane må vere like store før du legg saman."]],
    "5.4": [["200", "200 kr er rabatten. Spørsmålet er kva vara kostar etter rabatten."], ["1000", "Rabatt skal trekkjast frå, ikkje leggjast til."]],
    "5.5": [["2.5", "Du har delt heilskapen på delen. Del 12 på 30."]],
    "5.6": [["50", "50 % er prosentvis auke. Prosentpoeng er berre differansen 18 − 12."]],
    "5.7": [["16.6667", "Du har delt på den nye prisen. Prosentvis endring skal reknast av startverdien 100."]],
    "6.1": [["10", "10 er gutane. Jentene er 3 av dei 5 delane."]],
    "6.3": [["1.3", "Ein time har 60 minutt, ikkje 100. 90 min er 1 time og 30 minutt."], ["5400", "Du har gonga med 60. Del på 60 for å gå frå minutt til timar."]],
    "6.5": [["0.2", "0,2 er kilometer per minutt. Gjer om tida til timar: 25 min = 25/60 t."], ["5", "5 er tempo i minutt per kilometer, ikkje fart i km/t."]],
    "6.7": [["360", "Du har gonga med minutt. 20 minutt er 1/3 time."]],
    "8.1": [["26", "Du har lagt til 9. For å få x åleine må du trekkje frå 9 på begge sider."]],
    "8.2": [["112", "Du har gonga med 4. Del begge sider på 4."]],
    "8.3": [["9", "Du har lagt til 3 i staden for å trekkje frå."], ["7.5", "Du gløymde å trekkje frå 3 før du delte."]],
    "8.5": [["5/3", "Du har delt på 3. For å fjerne nemnaren 3 må du gonge med 3."], ["27", "Du har lagt til 2 i staden for å trekkje frå."]],
    "8.7": [["9.5", "Du gløymde den faste prisen på 50 kr."], ["12", "Den faste prisen skal trekkjast frå, ikkje leggjast til."]],
    "9.6": [["570", "Startprisen skal berre leggjast til éin gong."]],
    "9.7": [["0.5", "Du har delt endringa i x på endringa i y. Det skal vere omvendt."]],
    "10.1": [["22", "22 cm er omkrinsen. Areal er lengd gonger breidd."]],
    "10.2": [["28", "28 er arealet. Omkrins er lengda rundt: alle fire sidene."], ["11", "Du har berre teke to av sidene. Omkrinsen er alle fire."]],
    "10.3": [["60", "Hugs å dele på 2: ein trekant er halvparten av eit rektangel."]],
    "10.5": [["14", "Du har lagt saman katetane. Bruk Pytagoras: 6² + 8² = c²."], ["100", "100 er c². Ta kvadratrota."]],
    "10.6": [["13.9284", "Du har lagt saman kvadrata. Når du skal finne ein katet, trekkjer du frå: 13² − 5²."], ["144", "144 er a². Ta kvadratrota."], ["8", "Du har trekt frå sidene direkte. Bruk kvadrata: 13² − 5²."]],
    "10.7": [["3000", "3000 er centimeter. Gjer om til meter."]],
    "11.2": [["3", "Du har teke det midtarste talet utan å sortere først."], ["5", "5 er gjennomsnittet. Medianen er det midtarste talet etter sortering."]],
    "12.3": [["60", "60 kr er auken. Spørsmålet er den nye verdien."]],
    "12.4": [["180", "180 kr er nedgangen. Spørsmålet er den nye verdien."]],
    "12.5": [["2200", "Du har lagt til 5 % av 2000 to gonger. Andre året blir rekna av 2100."]],
    "12.6": [["33.3333", "Du har delt på den nye prisen. Del på startprisen 400."]],
    "12.8": [["1", "Endringane nullar ikkje ut kvarandre. Gong faktorane: 1,20 · 0,80."]],
    "14.1": [["2", "Både lengda og breidda blir dobla, så arealet blir 2 · 2 gonger så stort."]],
    "14.2": [["3", "Alle tre lengdene blir tredobla: 3 · 3 · 3."], ["9", "9 er arealfaktoren. Volum har tre dimensjonar."]],
    "14.3": [["64", "64 cm² er éi sideflate. Ein kube har seks."], ["512", "512 er volumet. Overflata er 6 · 8²."]],
    "14.7": [["16*pi", "Du har rekna (8 − 4)². Finn arealet av kvar sirkel og trekk frå."]],
    "15.5": [["2/5", "Du har lagt saman. Sannsynet for at to ting skjer, finn du ved å gonge."]],
    "15.6": [["4/25", "Det er svaret med tilbakelegging. Etter første svarte kule er det 3 svarte att av 9."]],
    "15.8": [["4/25", "Det er svaret med tilbakelegging. Etter første blå kule er det 1 blå att av 4."]],
    "16.1": [["150", "Les tilbodet: du betaler berre for tre flasker."]],
    "16.3": [["168", "«Ta 3, betal for 2»: av seks flasker betaler du for fire."]],
    "16.4": [["74.25", "45 % er rabatten. Du skal betale resten, altså 55 %."]]
  };

  function matchW(v, w) {
    if (!w || !isFinite(v)) return null;
    for (var i = 0; i < w.length; i++) {
      var wv = typeof w[i][0] === "number" ? w[i][0] : M.val(w[i][0]);
      if (isFinite(wv) && Math.abs(v - wv) <= Math.max(0.006, 0.004 * Math.abs(wv))) return w[i][1];
    }
    return null;
  }
  function diagNum(c, ans, w, pct) {
    var p = stripNum(ans), v = M.val(p.s), e = M.val(c.v);
    if (!isFinite(v) || !isFinite(e)) return null;
    var m = matchW(v, w); if (m) return m;
    if (M.close(v, e, 1e-6)) return null;
    if (e !== 0 && M.close(v, -e, 1e-6)) return "Talet er rett, men forteiknet er feil. Sjekk minusteikna.";
    if (c.nopct && M.close(v, e * 100, 1e-6)) return "Det ser ut som du har svart i prosent. Her skal svaret vere eit desimaltal.";
    if (pct && M.close(v, e / 100, 1e-6)) return "Det ser ut som du har svart med desimaltal. Svaret skal vere i prosent: gong med 100.";
    if (e !== 0 && Math.abs(e) !== 1 && (c.t === "frac" || Math.abs(e) < 1) && M.close(v, 1 / e, 1e-6)) return "Du har snudd brøken: teljar og nemnar har bytt plass.";
    if (rnd(v) % 1 || rnd(e) % 1) for (var k = -3; k <= 3; k++) if (k && e !== 0 && M.close(v, e * Math.pow(10, k), 1e-6)) return "Sifra ser rette ut, men kommaet står feil. Gjer eit overslag.";
    if (e !== 0 && Math.abs(v - e) / Math.abs(e) < 0.02) return "Nesten! Har du runda av for tidleg? Behald fleire desimalar til siste steg.";
    return null;
  }
  function polyFit(f) {
    var xs = [0, 1, 2, 3], A = xs.map(function (x) { return [1, x, x * x, x * x * x, f(x)]; });
    if (A.some(function (r) { return !isFinite(r[4]); })) return null;
    for (var i = 0; i < 4; i++) {
      var p = i; for (var r = i + 1; r < 4; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      var t = A[i]; A[i] = A[p]; A[p] = t;
      for (r = 0; r < 4; r++) if (r !== i) { var q = A[r][i] / A[i][i]; for (var j = i; j < 5; j++) A[r][j] -= q * A[i][j]; }
    }
    var co = A.map(function (r, i) { var v = r[4] / r[i]; return Math.abs(v) < 1e-7 ? 0 : v; });
    var ok = [4, -1.5, 0.7].every(function (x) { var y = co[0] + co[1] * x + co[2] * x * x + co[3] * x * x * x; return M.close(y, f(x), 1e-6); });
    return ok ? co : null;
  }
  function diagExpr(c, ans, ch) {
    var vars = (c.vars || "xyab").toLowerCase().split(""), s, e;
    try { s = M.parse(M.norm(ans).replace(/^(y|k\(x\)|a|v|o)=/, ""), vars); e = M.parse(M.norm(c.v), vars); } catch (x) { return null; }
    function at(t, x, o) { var env = {}; vars.forEach(function (v, j) { env[v] = v === "x" ? x : (o || 1.3) + 0.7 * j; }); return M.ev(t, env); }
    var pts = [0.37, 1.21, 2.6, -0.8], neg = pts.every(function (x) { var a = at(s, x), b = at(e, x); return Math.abs(b) > 1e-9 && M.close(a, -b, 1e-7); });
    if (neg) return "Alle forteikna er snudde. Sjekk minusteikna, særleg framfor parentesar.";
    var multi = [0.5, 1.7].some(function (x) { return !M.close(at(e, x, 1.3), at(e, x, 2.9), 1e-9) || !M.close(at(s, x, 1.3), at(s, x, 2.9), 1e-9); });
    if (multi) return null;
    var D = polyFit(function (x) { return at(s, x) - at(e, x); }), E = polyFit(function (x) { return at(e, x); });
    if (!D || !E) return null;
    var nzI = []; D.forEach(function (v, i) { if (v) nzI.push(i); });
    if (nzI.length !== 1) return null;
    var i = nzI[0], d = D[i], ei = E[i];
    var navn = ["Tal-leddet", "x-leddet", "x²-leddet", "x³-leddet"][i];
    if (ei && M.close(d, -2 * ei, 1e-7)) return navn + " har feil forteikn. Resten stemmer.";
    if (i === 1 && ch === 13 && E[2]) return "Du manglar eller har feil midtledd. (a + b)² = a² + 2ab + b²: kvadratet har to like rektangel.";
    if (i === 0 && ch === 7) return "x-ledda stemmer, men tal-leddet gjer det ikkje. Har du gonga talet framfor parentesen med kvart ledd inni?";
    if (i === 1 && ch === 7) return "Tal-leddet stemmer, men x-leddet gjer det ikkje. Tel x-ledda på nytt.";
    return navn + " stemmer ikkje. Resten av uttrykket er rett.";
  }
  function diagnose(c, ans, w, ch, pct) {
    if (!c || ans == null) return null;
    try {
      if (c.t === "any") { for (var i = 0; i < c.a.length; i++) { var m = diagnose(c.a[i], ans, i ? null : w, ch, pct); if (m) return m; } return null; }
      if (c.t === "num" || c.t === "frac") return diagNum(c, ans, w, pct);
      if (c.t === "expr") return diagExpr(c, ans, ch);
      if (c.t === "ineq") {
        var s = M.norm(ans), mm = /^x([<>])(-?[\d.]+)$/.exec(s), me = /^x([<>])(-?[\d.]+)$/.exec(c.v);
        if (mm && me && mm[2] === me[2] && mm[1] !== me[1]) return "Talet er rett, men ulikskapsteiknet peikar feil veg.";
        return null;
      }
      if (c.t === "assign") {
        var got = {}, re = /([a-z])=(-?[\d.\/]+)/g, mt, s2 = M.norm(ans); while ((mt = re.exec(s2))) got[mt[1]] = M.val(mt[2]);
        var ks = Object.keys(c.v); if (ks.length !== 2 || ks.some(function (k) { return got[k] === undefined; })) return null;
        var a0 = M.val(c.v[ks[0]]), a1 = M.val(c.v[ks[1]]);
        if (M.close(got[ks[0]], a1) && M.close(got[ks[1]], a0)) return "Du har bytt om verdiane for " + ks[0] + " og " + ks[1] + ".";
        if (M.close(got[ks[0]], a0)) return ks[0] + " er rett, men " + ks[1] + " er feil. Set " + ks[0] + " inn i ei av likningane.";
        if (M.close(got[ks[1]], a1)) return ks[1] + " er rett, men " + ks[0] + " er feil. Set " + ks[1] + " inn i ei av likningane.";
        return null;
      }
      if (c.t === "list" && Array.isArray(ans)) {
        for (var j = 0; j < c.v.length; j++) if (!M.close(M.val(stripNum(ans[j] || "").s), M.val(c.v[j]), 1e-6)) return "Sjekk verdien for " + c.labels[j] + ".";
        return null;
      }
    } catch (e) { return null; }
    return null;
  }
  window.__diagnose = diagnose;
})();
/* pensum.js – «Matematikk som gir meining», versjon 7
 *
 * Oppgåvegeneratorar for heile pensumet på ungdomssteget (LK20, kompetansemål etter
 * 8., 9. og 10. trinn), ordna i emne. Kvar generator lagar ei ny oppgåve kvar gong,
 * med tilfeldige tal og fleire variantar av same oppgåvetype.
 *
 * Fila registrerer òg nokre ekstra svartypar i retteverket (primfaktorar, standardform,
 * potensar og faktorisering) og samansette del 2-oppgåver til prøvemodus.
 */
(function () {
  "use strict";
  if (typeof window.__check !== "function") return;

  /* ================================================================ hjelparar */
  var R = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var pick = function (arr) { return arr[R(0, arr.length - 1)]; };
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function rnd(x) { return Math.round(x * 1e6) / 1e6; }
  function n(x) { x = rnd(x); return (x < 0 ? "−" : "") + String(Math.abs(x)).replace(".", ","); }
  function ty(x) { return String(rnd(x)).replace(".", ","); }
  function nk(x) { // tusenskilje for store tal
    x = rnd(x); var neg = x < 0, s = String(Math.abs(x)).split("."), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
    return (neg ? "−" : "") + i + (s[1] ? "," + s[1] : "");
  }
  function nr(x, d) { var p = Math.abs(x).toFixed(d).split("."); return (x < 0 ? "−" : "") + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + (p[1] ? "," + p[1] : ""); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function V(s) { return "<i>" + s + "</i>"; }
  var X = V("x"), Y = V("y");
  function fr(a, b) { return '<span class="ovf"><span>' + a + "</span><span>" + b + "</span></span>"; }
  function sup(b, e) { return b + "<sup>" + e + "</sup>"; }
  function sq(s) { return sup(s, 2); }
  function red(p, q) { var g = gcd(p, q) || 1; if (q < 0) g = -g; return [p / g, q / g]; }
  function frv(p, q) { var r = red(p, q); return r[1] === 1 ? n(r[0]) : (r[0] < 0 ? "−" : "") + fr(Math.abs(r[0]), r[1]); }
  function fty(p, q) { var r = red(p, q); return r[1] === 1 ? String(r[0]) : r[0] + "/" + r[1]; }
  function num(x, extra) { var c = { t: "num", v: String(rnd(x)) }; for (var k in extra || {}) c[k] = extra[k]; return c; }
  function approx(x, dec) { dec = dec === undefined ? 1 : dec; return num(x, { tol: (0.5 * Math.pow(10, -dec) + 1e-6) / Math.max(1, Math.abs(x)) }); }
  function frac(p, q, reduced) { var r = red(p, q); if (r[1] === 1) return num(r[0]); return { t: "frac", v: r[0] + "/" + r[1], reduced: !!reduced }; }
  function mk(q, m, a, c, t, how, extra) { var o = { q: q, m: m, a: a, c: c, ty: t, how: how }; for (var k in extra || {}) o[k] = extra[k]; return o; }
  function choice(opts, correct) {
    var right = opts[correct], oo = shuffle(opts.slice());
    return { c: { t: "choice", oh: oo, k: oo.indexOf(right) }, ty: oo.indexOf(right), a: right };
  }
  function term(c, v, first) {
    if (c === 0) return "";
    var a = Math.abs(c), s = (a === 1 && v ? "" : n(a)) + (v || "");
    return first ? (c < 0 ? "−" : "") + s : (c < 0 ? " − " : " + ") + s;
  }
  function poly(cs, v) { // cs = [[koeff, «x²»], …]
    var s = "", first = true;
    cs.forEach(function (p) { if (!p[0]) return; s += term(p[0], p[1], first); first = false; });
    return s || "0";
  }
  function tyPoly(cs) {
    var s = "";
    cs.forEach(function (p) { var c = p[0], v = p[1] || ""; if (!c) return; var a = Math.abs(c); s += (c < 0 ? "-" : (s ? "+" : "")) + (a === 1 && v ? "" : a) + v; });
    return s || "0";
  }
  function sg(x) { return x < 0 ? " − " + n(-x) : " + " + n(x); }
  function par(x) { return x < 0 ? "(" + n(x) + ")" : n(x); }
  function nz(a, b) { var v; do { v = R(a, b); } while (!v); return v; }
  function tbl(head, rows) {
    return '<table class="t pt-t"><tr>' + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
  }
  function isPrime(p) { if (p < 2) return false; for (var i = 2; i * i <= p; i++) if (p % i === 0) return false; return true; }
  function grad(x) { return n(x) + "°"; }

  /* ================================================================ ekstra svartypar */
  function norm(s) {
    s = String(s).toLowerCase().replace(/[−–—]/g, "-").replace(/[·×∙•⋅]/g, "*").replace(/²/g, "^2").replace(/³/g, "^3").replace(/\s+/g, "");
    return s.replace(/(\d),(?=\d)/g, "$1.");
  }
  function chkPrim(c, a) {
    var s = norm(a).replace(/^\d+=/, ""); if (!s) return { ok: false, msg: "Skriv eit svar først." };
    var parts = s.split("*"), prod = 1, allPrime = true;
    for (var i = 0; i < parts.length; i++) {
      var m = /^(\d+)(?:\^(\d+))?$/.exec(parts[i]); if (!m) return { ok: false, msg: "Skriv svaret som eit produkt, til dømes 2 · 2 · 3." };
      var b = +m[1], e = m[2] ? +m[2] : 1; prod *= Math.pow(b, e); if (!isPrime(b)) allPrime = false;
    }
    if (prod !== c.v) return { ok: false, msg: "Produktet blir " + prod + ", ikkje " + c.v + "." };
    if (!allPrime) return { ok: false, msg: "Produktet stemmer, men alle faktorane må vere primtal. Del vidare." };
    return { ok: true, msg: "" };
  }
  function chkStd(c, a) {
    var s = norm(a).replace(/\*\*/g, "^"); if (!s) return { ok: false, msg: "Skriv eit svar først." };
    var m = /^(-?\d+(?:\.\d+)?)\*10\^\(?(-?\d+)\)?$/.exec(s);
    if (!m) { var v = parseFloat(s); if (isFinite(v) && Math.abs(v - c.v) <= 1e-9 * Math.max(1, Math.abs(c.v))) return { ok: false, msg: "Verdien stemmer, men skriv svaret på standardform: a · 10^n." }; return { ok: false, msg: "Skriv svaret som a · 10^n, til dømes 3,5 · 10^4." }; }
    var k = parseFloat(m[1]), e = +m[2], val = k * Math.pow(10, e);
    if (Math.abs(val - c.v) > 1e-9 * Math.max(Math.abs(c.v), 1e-12)) return { ok: false, msg: "" };
    if (Math.abs(k) < 1 || Math.abs(k) >= 10) return { ok: false, msg: "Verdien stemmer, men talet framfor 10-potensen må vere mellom 1 og 10." };
    return { ok: true, msg: "" };
  }
  function chkPow(c, a) {
    var s = norm(a).replace(/\*\*/g, "^"); if (!s) return { ok: false, msg: "Skriv eit svar først." };
    var m = /^\(?(-?\d+|[a-z])\)?\^\(?(-?\d+)\)?$/.exec(s);
    if (m && m[1] === String(c.b) && +m[2] === c.e) return { ok: true, msg: "" };
    if (m && m[1] === String(c.b)) return { ok: false, msg: "Grunntalet er rett, men eksponenten stemmer ikkje." };
    if (/^-?\d+(\.\d+)?$/.test(s) && /^\d+$/.test(String(c.b)) && Math.abs(parseFloat(s) - Math.pow(+c.b, c.e)) < 1e-9) return { ok: false, msg: "Verdien stemmer, men skriv svaret som éin potens, til dømes " + c.b + "^" + c.e + "." };
    return { ok: false, msg: m ? "" : "Skriv svaret som éin potens, til dømes " + c.b + "^5." };
  }
  // Felles faktor: verdien må stemme, og parentesen kan ikkje innehalde fleire felles faktorar.
  function evalExpr(s, x) {
    try {
      var t = s.replace(/(\d|\))(?=[x(])/g, "$1*").replace(/x(?=[\d(x])/g, "x*").replace(/\)(?=\d)/g, ")*").replace(/\^/g, "**");
      if (/[^0-9x+\-*/().]/.test(t.replace(/\*\*/g, ""))) return NaN;
      return Function("x", "return (" + t + ");")(x);
    } catch (e) { return NaN; }
  }
  function coeffs(s) { // polynom i x, grad ≤ 3, med heiltalskoeffisientar
    var f = function (x) { return evalExpr(s, x); }, y = [0, 1, 2, 3].map(f);
    if (y.some(function (v) { return !isFinite(v); })) return null;
    var d = y[0], c3 = (y[3] - 3 * y[2] + 3 * y[1] - y[0]) / 6, c2 = (y[2] - 2 * y[1] + y[0]) / 2 - 3 * c3, c1 = y[1] - y[0] - c2 - c3;
    var cs = [d, c1, c2, c3].map(function (v) { return Math.round(v * 1e6) / 1e6; });
    return cs;
  }
  function chkFakt(c, a) {
    var s = norm(a); if (!s) return { ok: false, msg: "Skriv eit svar først." };
    var e = norm(c.v);
    for (var i = 0; i < 5; i++) { var x = 0.37 + i * 0.91, p = evalExpr(s, x), q = evalExpr(e, x); if (!isFinite(p) || Math.abs(p - q) > 1e-7 * Math.max(1, Math.abs(q))) return { ok: false, msg: isFinite(p) ? "" : "Eg klarer ikkje å lese uttrykket. Sjekk parentesar og teikn." }; }
    var m = /\(([^()]+)\)/.exec(s); if (!m) return { ok: false, msg: "Verdien stemmer, men du skal faktorisere: set ein felles faktor utanfor ein parentes." };
    var cs = coeffs(m[1]); if (!cs) return { ok: true, msg: "" };
    var g = 0; cs.forEach(function (v) { if (Math.round(v) === v && v) g = gcd(g, v); });
    if (g > 1 || (cs[0] === 0 && cs.some(function (v) { return v; }))) return { ok: false, msg: "Rett verdi, men du kan setje enda meir utanfor parentesen." };
    return { ok: true, msg: "" };
  }
  var origCheck = window.__check;
  if (!origCheck.__pensum) {
    window.__check = function (c, a) {
      if (c && c.t === "prim") return chkPrim(c, a);
      if (c && c.t === "std") return chkStd(c, a);
      if (c && c.t === "pow") return chkPow(c, a);
      if (c && c.t === "fakt") return chkFakt(c, a);
      return origCheck(c, a);
    };
    window.__check.__pensum = true;
  }

  /* ================================================================ emne */
  var EMNE = [
    { id: "tal", namn: "Tal og rekning", ikon: "🔢", lp: "8. trinn: potensar, hovudrekning og primtalsfaktorisering" },
    { id: "brok", namn: "Brøk, desimaltal og prosent", ikon: "🍕", lp: "8. trinn: primtalsfaktorisering i brøkrekning; prosent og prosentpoeng" },
    { id: "pot", namn: "Potensar, røter og standardform", ikon: "⚡", lp: "8. trinn: bruke potensar og kvadratrøter i problemløysing" },
    { id: "alg", namn: "Algebra og mønster", ikon: "🔤", lp: "8.–10. trinn: algebraiske reknereglar, mønster og multiplikasjon av polynom" },
    { id: "likn", namn: "Likningar og ulikskapar", ikon: "⚖️", lp: "8. og 10. trinn: likningar og likningssett knytte til praktiske situasjonar" },
    { id: "funk", namn: "Funksjonar", ikon: "📈", lp: "8.–10. trinn: funksjonar, stigingstal, vekstfaktor og modellering" },
    { id: "geo", namn: "Geometri og måling", ikon: "📐", lp: "9. trinn: polygon, formlikskap, Pytagoras, areal og volum" },
    { id: "stat", namn: "Statistikk", ikon: "📊", lp: "9. trinn: sentralmål og spreiingsmål; tolke statistiske framstillingar" },
    { id: "sanns", namn: "Sannsyn og kombinatorikk", ikon: "🎲", lp: "9. trinn: berekne og vurdere sannsyn i statistikk og spel" },
    { id: "oko", namn: "Økonomi", ikon: "💰", lp: "10. trinn: kjøp og sal, lån, vekstfaktor og personleg økonomi" },
    { id: "forh", namn: "Forhold og einingar", ikon: "⏱️", lp: "8. trinn: samansette måleeiningar; forhold og proporsjonalitet" },
    { id: "prog", namn: "Programmering", ikon: "💻", lp: "8.–10. trinn: algoritmar og matematiske samanhengar med programmering" }
  ];
  var EMNE_BY = {}; EMNE.forEach(function (e) { EMNE_BY[e.id] = e; });

  var SK = [];
  function S(id, emne, namn, gen, opt) { opt = opt || {}; SK.push({ id: "p." + id, emne: emne, namn: namn, gen: gen, hint: opt.hint, kalk: !!opt.kalk, d1: !opt.kalk }); }

  /* ================================================================ TAL OG REKNING */
  S("tal.hovud", "tal", "Hovudrekning", function () {
    var t = R(1, 5);
    if (t === 1) { var a = pick([25, 50, 125, 250]), b = (a === 125 || a === 250 ? 8 : 4) * R(2, 12); return mk("Rekn ut i hovudet.", a + " · " + b, nk(a * b), num(a * b), String(a * b), a === 25 ? "25 · 4 = 100. Del " + b + " i firarar: " + b / 4 + " · 100 = " + a * b + "." : a + " · " + b + " = " + nk(a * b) + ". Finn par som gir 100 eller 1000."); }
    if (t === 2) { var k = R(1, 9), base = pick([20, 50, 100]); return mk("Rekn ut i hovudet.", (base + k) + " · " + (base - k), nk(base * base - k * k), num(base * base - k * k), String(base * base - k * k), "(" + base + " + " + k + ")(" + base + " − " + k + ") = " + base + "² − " + k + "² = " + (base * base) + " − " + k * k + "."); }
    if (t === 3) { var p = R(120, 999), q = R(1000, 2999); return mk("Rekn ut.", p + " + " + nk(q), nk(p + q), num(p + q), String(p + q), "Still opp einarar under einarar og legg saman."); }
    if (t === 4) { var u = R(400, 999), v = R(150, u - 50); return mk("Rekn ut.", u + " − " + v, String(u - v), num(u - v), String(u - v), "Tips: rekn " + u + " − " + (Math.ceil(v / 100) * 100) + " og juster etterpå."); }
    var res = R(4, 60) * 5, d = pick([0.2, 0.25, 0.4, 0.5, 0.05, 0.3]), aa = rnd(res * d);
    return mk("Rekn ut.", n(aa) + " : " + n(d), String(res), num(res), String(res), "Gong begge tala med " + (Math.round(d * 100) % 10 ? 100 : 10) + " slik at du deler på eit heilt tal.");
  });
  S("tal.neg", "tal", "Negative tal", function () {
    var a = R(2, 12), b = R(2, 12), c = R(2, 9), t = R(1, 5);
    if (t === 1) return mk("Rekn ut.", "(−" + a + ") · " + b, n(-a * b), num(-a * b), String(-a * b), "Minus gonger pluss gir minus.");
    if (t === 2) return mk("Rekn ut.", "(−" + a + ") · (−" + b + ")", n(a * b), num(a * b), String(a * b), "Minus gonger minus gir pluss.");
    if (t === 3) return mk("Rekn ut.", "−" + a * b + " : (−" + b + ")", n(a), num(a), String(a), "Minus delt på minus gir pluss.");
    if (t === 4) return mk("Rekn ut.", a + " − " + b + " · (−" + c + ")", n(a + b * c), num(a + b * c), String(a + b * c), "Gonging først: " + b + " · (−" + c + ") = −" + b * c + ". Så " + a + " − (−" + b * c + ") = " + (a + b * c) + ".", { w: [[a - b * c, "Minus og minus blir pluss: " + a + " − (−" + b * c + ") = " + a + " + " + b * c + "."]] });
    var x = R(2, 6), y = R(2, 6);
    return mk("Rekn ut.", "−" + sq(x) + " + " + sq("(−" + y + ")"), n(-x * x + y * y), num(-x * x + y * y), String(-x * x + y * y), "−" + x + "² = −" + x * x + " (berre " + x + " blir kvadrert), medan (−" + y + ")² = " + y * y + ".", { w: [[x * x + y * y, "−" + x + "² betyr −(" + x + " · " + x + "). Minusteiknet blir ikkje kvadrert."]] });
  });
  S("tal.rekkje", "tal", "Reknerekkjefølgje", function () {
    var t = R(1, 3);
    if (t === 1) { var a = R(1, 20), b = R(2, 5), c = R(4, 9), d = R(1, c - 1), r = a + b * (c - d) * (c - d); return mk("Rekn ut.", a + " + " + b + " · " + sq("(" + c + " − " + d + ")"), String(r), num(r), String(r), "Parentes: " + (c - d) + ". Potens: " + (c - d) * (c - d) + ". Gonging: " + b * (c - d) * (c - d) + ". Til slutt pluss: " + r + "."); }
    if (t === 2) { var p = R(2, 6), q = R(1, 6), s = (p + q) * (p + q), dv = pick([2, 3, 4, 5, 6, 7, 8, 9, 11].filter(function (z) { return s % z === 0; })), e = R(1, 10), r2v = s / dv - e; return mk("Rekn ut.", sq("(" + p + " + " + q + ")") + " : " + dv + " − " + e, n(r2v), num(r2v), String(r2v), "(" + p + " + " + q + ")² = " + s + ". " + s + " : " + dv + " = " + s / dv + ". " + s / dv + " − " + e + " = " + r2v + "."); }
    var f = R(2, 9), g = R(2, 4), h = R(10, 60), r3 = f * Math.pow(2, g) - h;
    return mk("Rekn ut.", f + " · " + sup(2, g) + " − " + h, n(r3), num(r3), String(r3), "2^" + g + " = " + Math.pow(2, g) + ". " + f + " · " + Math.pow(2, g) + " = " + f * Math.pow(2, g) + ". " + f * Math.pow(2, g) + " − " + h + " = " + r3 + ".", { w: [[Math.pow(f * 2, g) - h, "Potensen gjeld berre 2-talet. Rekn 2^" + g + " først."]] });
  });
  S("tal.prim", "tal", "Primtalsfaktorisering", function () {
    var N, fs; do { fs = []; var k = R(3, 5); for (var i = 0; i < k; i++) fs.push(pick([2, 2, 3, 3, 5, 7, 11, 13])); fs.sort(function (a, b) { return a - b; }); N = fs.reduce(function (a, b) { return a * b; }, 1); } while (N > 1500 || N < 30);
    var steps = [], cur = N; fs.forEach(function (p) { steps.push(cur + " : " + p + " = " + cur / p); cur /= p; });
    return mk("Faktoriser talet i primfaktorar.", String(N), fs.join(" · "), { t: "prim", v: N }, fs.join("·"), "Del på minste primtal så lenge det går: " + steps.join(", ") + ".", { h: "Start med å dele på 2 så lenge det går, så 3, så 5 …" });
  });
  S("tal.sff", "tal", "Felles faktor og felles multiplum", function () {
    var g = pick([2, 3, 4, 5, 6]), p, q; do { p = R(2, 9); q = R(2, 9); } while (gcd(p, q) !== 1 || p === q);
    var a = g * p, b = g * q, L = g * p * q, t = R(1, 3);
    if (t === 1) return mk("Finn den største felles faktoren til tala.", a + " og " + b, String(g), num(g), String(g), a + " = " + g + " · " + p + " og " + b + " = " + g + " · " + q + ". Største tal som går opp i begge: " + g + ".");
    if (t === 2) return mk("Finn minste felles multiplum.", a + " og " + b, String(L), num(L), String(L), "Gong saman alle primfaktorane som trengst: " + g + " · " + p + " · " + q + " = " + L + ".", { w: [[a * b, a + " · " + b + " er eit felles multiplum, men ikkje det minste."]] });
    return mk("Buss A går kvart " + a + ". minutt og buss B kvart " + b + ". minutt. Begge går no. Kor mange minutt er det til dei går samtidig att?", a + " min  og  " + b + " min", L + " min", num(L), String(L), "Minste felles multiplum av " + a + " og " + b + " er " + L + ".");
  });
  S("tal.avrund", "tal", "Avrunding og overslag", function () {
    var t = R(1, 3);
    if (t === 1) { var x = R(10000, 99999), to = pick([10, 100, 1000]), r = Math.round(x / to) * to; return mk("Rund av til næraste " + nk(to) + ".", nk(x), nk(r), num(r), String(r), "Sjå på sifferet etter " + (to === 10 ? "tiarplassen" : to === 100 ? "hundreplassen" : "tusenplassen") + ": 5 eller meir rundar opp."); }
    if (t === 2) { var k = R(10000, 99999), d = pick([1, 2]), v = k / 1000, rr = Math.floor(k / Math.pow(10, 3 - d) + 0.5) / Math.pow(10, d); return mk("Rund av til " + (d === 1 ? "éin desimal" : "to desimalar") + ".", n(v), n(rr), num(rr), ty(rr), "Sjå på sifferet etter den siste desimalen du skal behalde."); }
    var A = R(18, 99) + R(1, 9) / 10, B = R(3, 9) + R(1, 9) / 10, est = Math.round(A / 10) * 10 * Math.round(B), opts = [est, est * 10, est / 10, est + Math.round(A / 10) * 10 * 2];
    var ch = choice(opts.map(nk), 0);
    return mk("Kva er det beste overslaget?", n(A) + " · " + n(B), ch.a, ch.c, ch.ty, "Rund av til " + Math.round(A / 10) * 10 + " · " + Math.round(B) + " = " + nk(est) + ". Nøyaktig: " + nr(A * B, 2) + ".");
  });
  S("tal.tid", "tal", "Tid og klokkeslett", function () {
    var t = R(1, 3);
    if (t === 1) { var h = R(1, 6), m = 6 * R(1, 9), v = h + m / 60; return mk("Gjer om til timar (desimaltal).", h + " h " + m + " min", n(v) + " h", num(v), ty(v), m + " min = " + m + "/60 h = " + n(m / 60) + " h."); }
    if (t === 2) { var d = pick([0.25, 0.5, 0.75, 0.2, 0.4, 0.1, 0.6]) + R(1, 4), mm = Math.round(d * 60); return mk("Gjer om til minutt.", n(d) + " h", mm + " min", num(mm), String(mm), n(d) + " · 60 = " + mm + "."); }
    var s = R(6 * 60, 13 * 60), dur = R(40, 300), e = s + dur, f = function (x) { return ("0" + Math.floor(x / 60)).slice(-2) + ":" + ("0" + x % 60).slice(-2); };
    return mk("Bussen går " + f(s) + " og kjem fram " + f(e) + ". Kor mange minutt tek turen?", f(s) + " → " + f(e), dur + " min", num(dur), String(dur), "Tel fram til heil time og vidare: til saman " + Math.floor(dur / 60) + " h " + dur % 60 + " min = " + dur + " min.");
  });

  /* ================================================================ BRØK OG PROSENT */
  S("brok.pm", "brok", "Pluss og minus med brøk", function () {
    var b, d; do { b = R(2, 12); d = R(2, 12); } while (b === d);
    var a = R(1, b - 1), c = R(1, d - 1), plus = Math.random() < 0.5;
    if (!plus && a * d < c * b) { var t1 = a; a = c; c = t1; t1 = b; b = d; d = t1; }
    var L = lcm(b, d), p = plus ? a * L / b + c * L / d : a * L / b - c * L / d;
    return mk("Rekn ut og forkort svaret så langt det går.", fr(a, b) + (plus ? " + " : " − ") + fr(c, d), frv(p, L), frac(p, L, true), fty(p, L), "Felles nemnar " + L + ": " + fr(a * L / b, L) + (plus ? " + " : " − ") + fr(c * L / d, L) + " = " + fr(p, L) + (gcd(p, L) > 1 ? " = " + frv(p, L) : "") + ".", { w: [[(plus ? a + c : a - c) / (plus ? b + d : Math.abs(b - d) || 1), "Du kan ikkje leggje saman eller trekkje frå nemnarane. Finn felles nemnar."]] });
  });
  S("brok.gd", "brok", "Gonging og deling med brøk", function () {
    var b, a, d, c, gang = Math.random() < 0.5; do { b = R(2, 9); a = R(1, b + 3); d = R(2, 9); c = R(1, d + 2); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1);
    if (gang) return mk("Rekn ut og forkort.", fr(a, b) + " · " + fr(c, d), frv(a * c, b * d), frac(a * c, b * d, true), fty(a * c, b * d), "Teljar · teljar og nemnar · nemnar: " + fr(a * c, b * d) + ". Forkort.");
    return mk("Rekn ut og forkort.", fr(a, b) + " : " + fr(c, d), frv(a * d, b * c), frac(a * d, b * c, true), fty(a * d, b * c), "Gong med den omvende brøken: " + fr(a, b) + " · " + fr(d, c) + " = " + fr(a * d, b * c) + ".", { w: [[a * c / (b * d), "Ved deling skal du gonge med den omvende brøken."]] });
  });
  S("brok.blanda", "brok", "Blanda tal", function () {
    var h = R(1, 5), d = R(2, 9), t = R(1, d - 1), t2 = R(1, 2);
    if (t2 === 1) return mk("Skriv som uekte brøk.", h + " " + fr(t, d), fr(h * d + t, d), { t: "frac", v: (h * d + t) + "/" + d }, (h * d + t) + "/" + d, h + " heile = " + fr(h * d, d) + ". " + fr(h * d, d) + " + " + fr(t, d) + " = " + fr(h * d + t, d) + ".");
    var h2 = R(1, 3), d2 = R(2, 6), t3 = R(1, d2 - 1), L = lcm(d, d2), p = (h * d + t) * L / d + (h2 * d2 + t3) * L / d2;
    return mk("Rekn ut. Svaret kan vere uekte brøk eller blanda tal skrive som desimaltal.", h + " " + fr(t, d) + " + " + h2 + " " + fr(t3, d2), frv(p, L), frac(p, L), fty(p, L), "Legg saman dei heile (" + (h + h2) + ") og brøkane (" + frv(t * L / d + t3 * L / d2, L) + ") kvar for seg.");
  });
  S("brok.konv", "brok", "Brøk, desimaltal og prosent", function () {
    var den = pick([4, 5, 8, 10, 16, 20, 25, 40, 50]), nu; do { nu = R(1, den - 1); } while (gcd(nu, den) !== 1); var pr = [nu, den], t = R(1, 3), v = pr[0] / pr[1];
    if (t === 1) return mk("Skriv som prosent.", fr(pr[0], pr[1]), n(v * 100) + " %", num(v * 100), ty(v * 100), "Del " + pr[0] + " på " + pr[1] + " (" + n(v) + ") og gong med 100.");
    if (t === 2) return mk("Skriv som desimaltal.", fr(pr[0], pr[1]), n(v), num(v, { nofrac: true }), ty(v), "Del teljaren på nemnaren, eller utvid til tidelar, hundredelar eller tusendelar.");
    var r = red(pr[0], pr[1]); return mk("Skriv som brøk i enklaste form.", n(v * 100) + " %", fr(r[0], r[1]), frac(pr[0], pr[1], true), r[0] + "/" + r[1], n(v * 100) + " % = " + fr(n(v * 100), 100) + ". Forkort.");
  });
  S("brok.del", "brok", "Brøkdel av ein mengd", function () {
    var b = R(3, 9), a; do { a = R(1, b - 1); } while (gcd(a, b) !== 1); var N = b * R(3, 15), t = R(1, 2);
    if (t === 1) { var ctx = pick([["Ein klasse har " + N + " elevar. " + fr(a, b) + " av dei syklar til skulen. Kor mange syklar?", " elevar"], ["Ein tur er " + N + " km. Du har gått " + fr(a, b) + " av turen. Kor mange km har du gått?", " km"], ["Ei lønn er " + N * 100 + " kr. Du sparer " + fr(a, b) + " av ho. Kor mykje sparer du?", " kr"]]);
      var M = ctx[1] === " kr" ? N * 100 : N; return mk(ctx[0], fr(a, b) + " · " + nk(M), nk(a * M / b) + ctx[1], num(a * M / b), String(a * M / b), "Del på " + b + " og gong med " + a + ": " + nk(M / b) + " · " + a + " = " + nk(a * M / b) + "."); }
    var part = a * N / b; return mk(fr(a, b) + " av eit tal er " + part + ". Kva er talet?", fr(a, b) + " · ? = " + part, String(N), num(N), String(N), "Éin " + b + "-del er " + part + " : " + a + " = " + part / a + ". Heile talet er " + part / a + " · " + b + " = " + N + ".", { w: [[part * a / b, "Du skal finne heilskapen. Del på " + a + " og gong med " + b + "."]] });
  });
  S("pros.del", "brok", "Prosentdel og prosent av", function () {
    var t = R(1, 3);
    if (t === 1) { var p = pick([5, 12, 15, 18, 24, 35, 45, 65, 75, 120]), N = pick([40, 80, 120, 200, 250, 360, 400, 640, 850, 1200]), r = p * N / 100; return mk("Finn " + p + " % av " + nk(N) + ".", p + " % · " + nk(N), n(r), num(r), ty(r), n(p / 100) + " · " + nk(N) + " = " + n(r) + "."); }
    if (t === 2) { var H = pick([20, 25, 40, 50, 80, 200, 250, 400]), D = H * pick([5, 10, 15, 20, 30, 35, 45, 60, 75, 90]) / 100; return mk("Kor mange prosent er " + n(D) + " av " + H + "?", fr(n(D), H) + " · 100 %", n(D / H * 100) + " %", num(D / H * 100), ty(D / H * 100), "Del delen på heilskapen og gong med 100.", { w: [[H / D * 100, "Du har delt heilskapen på delen. Del " + n(D) + " på " + H + "."]] }); }
    var pp = pick([10, 20, 25, 30, 40, 60, 75]), WH = pick([40, 60, 80, 120, 200, 300]), part = pp * WH / 100;
    return mk(pp + " % av elevane på ein skule et i kantina. Det er " + part + " elevar. Kor mange elevar er det på skulen?", pp + " % = " + part, String(WH), num(WH), String(WH), "1 % er " + part + " : " + pp + " = " + n(part / pp) + ". 100 % er " + WH + ".", { w: [[part * pp / 100, "Her kjenner du delen. Du skal finne heilskapen (100 %)."]] });
  });
  S("pros.endring", "brok", "Prosentvis endring", function () {
    var t = R(1, 4);
    if (t === 1) { var A = pick([200, 250, 400, 500, 800, 1200]), q = pick([5, 10, 15, 20, 25, 40]), up = Math.random() < 0.5, B = A * (100 + (up ? q : -q)) / 100; return mk("Prisen endra seg frå " + A + " kr til " + n(B) + " kr. Kor mange prosent " + (up ? "auka" : "minka") + " prisen?", fr((up ? n(B) + " − " + A : A + " − " + n(B)), A) + " · 100 %", q + " %", num(q), String(q), "Endringa er " + n(Math.abs(B - A)) + " kr. Del på startverdien " + A + ".", { w: [[Math.abs(B - A) / B * 100, "Prosentvis endring skal reknast av startverdien, ikkje sluttverdien."]] }); }
    if (t === 2) { var P0 = 100 * R(3, 20), r = pick([10, 15, 20, 25, 30, 40]), ny = P0 * (100 - r) / 100; return mk("Etter " + r + " % rabatt kostar ei jakke " + nk(ny) + " kr. Kva kosta jakka før rabatten?", nk(ny) + " kr = " + (100 - r) + " %", nk(P0) + " kr", num(P0), String(P0), nk(ny) + " kr er " + (100 - r) + " % av prisen. 1 % = " + n(ny / (100 - r)) + " kr. 100 % = " + nk(P0) + " kr.", { w: [[ny * (100 + r) / 100, "Du kan ikkje leggje " + r + " % til den nye prisen. " + nk(ny) + " kr er " + (100 - r) + " % av den gamle prisen."]] }); }
    if (t === 3) { var p1 = R(10, 60), p2 = p1 + nz(-8, 12); return mk("Oppslutnaden om eit parti endra seg frå " + p1 + " % til " + p2 + " %. Kor mange prosentpoeng endra han seg med? (Bruk minus om han gjekk ned.)", p2 + " % − " + p1 + " %", n(p2 - p1) + " prosentpoeng", num(p2 - p1), String(p2 - p1), "Prosentpoeng er differansen mellom prosenttala."); }
    var a = 100 * R(2, 9), pz = pick([10, 20, 25, 50]), b = a * (100 + pz) / 100;
    return mk("Ein vare kosta " + a + " kr. Prisen auka med " + pz + " %. Kva er den nye prisen?", a + " · " + n(1 + pz / 100), nk(b) + " kr", num(b), String(b), "Vekstfaktor " + n(1 + pz / 100) + ". " + a + " · " + n(1 + pz / 100) + " = " + nk(b) + ".");
  });

  /* ================================================================ POTENSAR, RØTER, STANDARDFORM */
  S("pot.verdi", "pot", "Verdien av potensar", function () {
    var t = R(1, 5);
    if (t === 1) { var a = R(2, 5), e = R(2, a === 2 ? 7 : 4), v = Math.pow(a, e); return mk("Rekn ut.", sup(a, e), String(v), num(v), String(v), Array(e).fill(a).join(" · ") + " = " + v + ".", { w: [[a * e, a + "^" + e + " betyr " + a + " gonga med seg sjølv " + e + " gonger, ikkje " + a + " · " + e + "."]] }); }
    if (t === 2) { var b = R(2, 5), f = R(2, 4), w = Math.pow(-b, f); return mk("Rekn ut.", sup("(−" + b + ")", f), n(w), num(w), String(w), f % 2 ? "Oddetals eksponent: svaret blir negativt." : "Partals eksponent: svaret blir positivt."); }
    if (t === 3) { var k = R(1, 4), v3 = Math.pow(10, -k); return mk("Skriv som desimaltal.", sup(10, "−" + k), n(v3), num(v3, { tol: 1e-9 }), ty(v3), "10^(−" + k + ") = 1/10^" + k + " = " + n(v3) + "."); }
    if (t === 4) { var g = R(2, 99); return mk("Rekn ut.", sup(g, 0) + " + " + sup(1, R(2, 9)), "2", num(2), "2", "Alle tal (ulik 0) opphøgd i 0 er 1, og 1 i kva som helst er 1.", { w: [[g + 1, g + "^0 = 1, ikkje " + g + "."]] }); }
    var c = pick([2, 4, 5, 10]), e2 = R(1, 2); return mk("Skriv som brøk.", sup(c, "−" + e2), fr(1, Math.pow(c, e2)), frac(1, Math.pow(c, e2)), "1/" + Math.pow(c, e2), "Negativ eksponent: " + c + "^(−" + e2 + ") = 1/" + c + "^" + e2 + ".");
  });
  S("pot.reglar", "pot", "Potensreglar", function () {
    var b = pick(["2", "3", "5", "7", "a", "x"]), m = R(2, 9), k = R(2, 8), t = R(1, 3), B = /[a-z]/.test(b) ? V(b) : b;
    if (t === 1) return mk("Skriv som éin potens.", sup(B, m) + " · " + sup(B, k), sup(B, m + k), { t: "pow", b: b, e: m + k }, b + "^" + (m + k), "Same grunntal: legg saman eksponentane. " + m + " + " + k + " = " + (m + k) + ".", { w: [] });
    if (t === 2) { var hi = m + k; return mk("Skriv som éin potens.", fr(sup(B, hi), sup(B, k)), sup(B, m), { t: "pow", b: b, e: m }, b + "^" + m, "Deling med same grunntal: trekk frå eksponentane. " + hi + " − " + k + " = " + m + "."); }
    var mm = R(2, 5), kk = R(2, 4); return mk("Skriv som éin potens.", sup("(" + sup(B, mm) + ")", kk), sup(B, mm * kk), { t: "pow", b: b, e: mm * kk }, b + "^" + mm * kk, "Potens av potens: gong eksponentane. " + mm + " · " + kk + " = " + mm * kk + ".");
  });
  function sci(dig, e) { // dig = «325», e: eksponent for første siffer
    var L = dig.length, k = e - (L - 1), s;
    if (k >= 0) s = dig + Array(k + 1).join("0");
    else { var pos = L + k; s = pos <= 0 ? "0." + Array(-pos + 1).join("0") + dig : dig.slice(0, pos) + "." + dig.slice(pos); }
    var mant = dig.length > 1 ? dig[0] + "." + dig.slice(1) : dig;
    return { plain: s, mant: mant, val: parseFloat(s) };
  }
  function stdMant(m) { return m.replace(".", ","); }
  function plainNk(p) { var s = p.split("."); return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + (s[1] ? "," + s[1] : ""); }
  S("pot.std", "pot", "Standardform", function () {
    var dig = String(R(1, 9)) + (Math.random() < 0.7 ? String(R(0, 9)) : "") + (Math.random() < 0.4 ? String(R(1, 9)) : "");
    dig = dig.replace(/0+$/, "") || "1";
    var e = pick([-4, -3, -2, -1, 2, 3, 4, 5, 6, 7, 8]), z = sci(dig, e), t = R(1, 2);
    if (t === 1) return mk("Skriv på standardform.", plainNk(z.plain), stdMant(z.mant) + " · " + sup(10, n(e)), { t: "std", v: z.val }, stdMant(z.mant) + "·10^" + e, "Flytt kommaet slik at det står eitt siffer (ikkje 0) framfor det. Du flytta " + Math.abs(e) + " plassar, så eksponenten er " + n(e) + ".", { h: "Talet framfor 10-potensen skal vere mellom 1 og 10." });
    return mk("Skriv som vanleg tal.", stdMant(z.mant) + " · " + sup(10, n(e)), plainNk(z.plain), num(z.val, { tol: 1e-9 }), z.plain.replace(".", ","), (e > 0 ? "Flytt kommaet " + e + " plassar mot høgre." : "Flytt kommaet " + (-e) + " plassar mot venstre."));
  });
  S("pot.stdrekn", "pot", "Rekning med standardform", function () {
    var a = R(1, 4), b = R(2, Math.floor(9 / a)), m = R(2, 9), k = R(-3, 8), t = R(1, 2);
    if (t === 1) { var v = a * b * Math.pow(10, m + k); return mk("Rekn ut. Svar på standardform.", "(" + a + " · " + sup(10, m) + ") · (" + b + " · " + sup(10, n(k)) + ")", (a * b) + " · " + sup(10, n(m + k)), { t: "std", v: v }, (a * b) + "·10^" + (m + k), "Gong tala: " + a + " · " + b + " = " + a * b + ". Legg saman eksponentane: " + m + " + " + n(k) + " = " + n(m + k) + "."); }
    var p = a * b, v2 = a * Math.pow(10, m - k); return mk("Rekn ut. Svar på standardform.", fr(p + " · " + sup(10, m), b + " · " + sup(10, n(k))), a + " · " + sup(10, n(m - k)), { t: "std", v: v2 }, a + "·10^" + (m - k), "Del tala: " + p + " : " + b + " = " + a + ". Trekk frå eksponentane: " + m + " − (" + n(k) + ") = " + n(m - k) + ".");
  });
  S("pot.rot", "pot", "Kvadratrøter", function () {
    var t = R(1, 4);
    if (t === 1) { var k = R(4, 20); return mk("Rekn ut.", "√" + k * k, String(k), num(k), String(k), k + " · " + k + " = " + k * k + "."); }
    if (t === 2) { var p = pick([[1, 4], [9, 16], [4, 25], [16, 49], [1, 9], [25, 36], [36, 100]]), a = Math.sqrt(p[0]), b = Math.sqrt(p[1]); return mk("Rekn ut.", "√" + "(" + fr(p[0], p[1]) + ")", fr(a, b), frac(a, b), a + "/" + b, "Ta rota av teljar og nemnar kvar for seg."); }
    if (t === 3) { var N; do { N = R(10, 150); } while (Math.sqrt(N) % 1 === 0); var lo = Math.floor(Math.sqrt(N)), opts = [lo + " og " + (lo + 1), (lo - 1) + " og " + lo, (lo + 1) + " og " + (lo + 2), Math.floor(N / 2) + " og " + (Math.floor(N / 2) + 1)]; var ch = choice(opts, 0); return mk("Mellom kva for to heile tal ligg √" + N + "?", "√" + N, ch.a, ch.c, ch.ty, lo + "² = " + lo * lo + " og " + (lo + 1) + "² = " + (lo + 1) * (lo + 1) + ". " + N + " ligg mellom."); }
    var d = pick([0.01, 0.04, 0.09, 0.16, 0.25, 0.36, 0.49, 0.64, 0.81, 1.21, 1.44]), s = Math.sqrt(d);
    return mk("Rekn ut.", "√" + n(d), nr(s, 2), num(r2(s)), ty(r2(s)), nr(s, 2) + " · " + nr(s, 2) + " = " + n(d) + ".");
  });

  /* ================================================================ ALGEBRA */
  S("alg.forenkle", "alg", "Forenkle uttrykk", function () {
    var t = R(1, 4), A = V("a"), B = V("b");
    if (t === 1) { var a = R(2, 9), b = R(2, 9), c, d = R(1, 9); do { c = R(1, 9); } while (c === a); return mk("Forenkle.", term(a, A, true) + term(b, B) + term(-c, A) + term(d, B), poly([[a - c, A], [b + d, B]]), { t: "expr", v: tyPoly([[a - c, "a"], [b + d, "b"]]), maxVar: 1, vars: "ab" }, tyPoly([[a - c, "a"], [b + d, "b"]]), "Samle a-ledd for seg og b-ledd for seg."); }
    if (t === 2) { var p = R(3, 9), q = R(1, p - 1), r = R(1, 9); return mk("Forenkle.", p + X + " − (" + q + X + " − " + r + ")", poly([[p - q, "<i>x</i>"], [r, ""]]), { t: "expr", v: tyPoly([[p - q, "x"], [r, ""]]), noParen: true, maxVar: 1 }, tyPoly([[p - q, "x"], [r, ""]]), "Minus framfor parentesen snur forteikna inni: −(" + q + "x − " + r + ") = −" + q + "x + " + r + "."); }
    if (t === 3) { var u = R(2, 6), v = R(2, 6); return mk("Forenkle.", u + X + " · " + v + X, (u * v) + sq(X), { t: "expr", v: (u * v) + "x^2", noParen: true, maxVar: 1 }, (u * v) + "x²", "Gong tala og gong x med x: " + u + " · " + v + " · x · x = " + u * v + "x²."); }
    var g = R(2, 6), h = R(2, 5); return mk("Forenkle.", fr((g * h) + sq(X), g + X), h + X, { t: "expr", v: h + "x", forbid: "\\/|\\^" }, h + "x", "Del tala: " + g * h + " : " + g + " = " + h + ". Del x² på x: x. Svar: " + h + "x.");
  });
  S("alg.parentes", "alg", "Parentesar og like ledd", function () {
    var a = R(2, 6), b = R(1, 5), c = R(1, 9), d = R(2, 5), e = R(1, 4), f = R(1, 9);
    var cx = a * b - d * e, k = a * c + d * f;
    return mk("Forenkle.", a + "(" + term(b, X, true) + " + " + c + ") − " + d + "(" + term(e, X, true) + " − " + f + ")", poly([[cx, "<i>x</i>"], [k, ""]]), { t: "expr", v: tyPoly([[cx, "x"], [k, ""]]), noParen: true, maxVar: 1 }, tyPoly([[cx, "x"], [k, ""]]),
      a + "(" + b + "x + " + c + ") = " + a * b + "x + " + a * c + ". −" + d + "(" + e + "x − " + f + ") = −" + d * e + "x + " + d * f + ". Samle ledd.");
  });
  S("alg.polyprod", "alg", "Gonge saman parentesar", function () {
    var a = nz(-9, 9), b = nz(-9, 9), t = R(1, 2);
    if (t === 1) { var m = "(" + X + sg(a) + ")(" + X + sg(b) + ")", c1 = a + b, c0 = a * b; return mk("Gong ut og forenkle.", m, poly([[1, sq("<i>x</i>")], [c1, "<i>x</i>"], [c0, ""]]), { t: "expr", v: tyPoly([[1, "x^2"], [c1, "x"], [c0, ""]]), noParen: true }, tyPoly([[1, "x²"], [c1, "x"], [c0, ""]]), "Kvart ledd i første parentes gongar kvart ledd i andre: x² " + sg(b) + "x" + sg(a) + "x" + sg(a * b) + "."); }
    var p = R(2, 4), q = nz(-5, 5), r = R(1, 3), s = nz(-5, 5);
    return mk("Gong ut og forenkle.", "(" + p + X + sg(q) + ")(" + (r === 1 ? "" : r) + X + sg(s) + ")", poly([[p * r, sq("<i>x</i>")], [p * s + q * r, "<i>x</i>"], [q * s, ""]]), { t: "expr", v: tyPoly([[p * r, "x^2"], [p * s + q * r, "x"], [q * s, ""]]), noParen: true }, tyPoly([[p * r, "x²"], [p * s + q * r, "x"], [q * s, ""]]), "Fire produkt: " + p * r + "x², " + n(p * s) + "x, " + n(q * r) + "x og " + n(q * s) + ". Samle x-ledda.");
  });
  S("alg.kvadset", "alg", "Kvadratsetningane", function () {
    var a = R(1, 4), b = R(1, 9), t = R(1, 3), A = a === 1 ? "" : String(a);
    if (t === 3) return mk("Gong ut.", "(" + A + X + " + " + b + ")(" + A + X + " − " + b + ")", poly([[a * a, sq("<i>x</i>")], [-b * b, ""]]), { t: "expr", v: tyPoly([[a * a, "x^2"], [-b * b, ""]]), noParen: true }, tyPoly([[a * a, "x²"], [-b * b, ""]]), "Konjugatsetninga: (a + b)(a − b) = a² − b².");
    var s = t === 1 ? 1 : -1;
    return mk("Gong ut.", sq("(" + A + X + (s > 0 ? " + " : " − ") + b + ")"), poly([[a * a, sq("<i>x</i>")], [2 * a * b * s, "<i>x</i>"], [b * b, ""]]), { t: "expr", v: tyPoly([[a * a, "x^2"], [2 * a * b * s, "x"], [b * b, ""]]), noParen: true }, tyPoly([[a * a, "x²"], [2 * a * b * s, "x"], [b * b, ""]]),
      (s > 0 ? "Første" : "Andre") + " kvadratsetning: kvadratet av første ledd, " + (s > 0 ? "pluss" : "minus") + " to gonger produktet, pluss kvadratet av andre ledd.");
  });
  S("alg.fakt", "alg", "Faktorisering", function () {
    var t = R(1, 3);
    if (t === 1) { var k = R(2, 9), b, c; do { b = R(1, 9); c = R(1, 12); } while (gcd(b, c) !== 1); return mk("Faktoriser.", poly([[k * b, "<i>x</i>"], [k * c, ""]]), k + "(" + poly([[b, "<i>x</i>"], [c, ""]]) + ")", { t: "fakt", v: k + "(" + tyPoly([[b, "x"], [c, ""]]) + ")" }, k + "(" + tyPoly([[b, "x"], [c, ""]]) + ")", "Største felles faktor er " + k + "."); }
    if (t === 2) { var k2 = R(1, 5), c2 = nz(-9, 9); var out = (k2 === 1 ? "" : k2) + "x"; return mk("Faktoriser.", poly([[k2, sq("<i>x</i>")], [k2 * c2, "<i>x</i>"]]), (k2 === 1 ? "" : k2) + X + "(" + X + sg(c2) + ")", { t: "fakt", v: out + "(x" + (c2 > 0 ? "+" : "") + c2 + ")" }, out + "(x" + (c2 > 0 ? "+" : "") + c2 + ")", "Både " + (k2 === 1 ? "" : k2) + "x går opp i begge ledda."); }
    var a = R(2, 12); return mk("Faktoriser.", sq(X) + " − " + a * a, "(" + X + " + " + a + ")(" + X + " − " + a + ")", { t: "expr", v: "(x+" + a + ")(x-" + a + ")", needParen: true }, "(x+" + a + ")(x-" + a + ")", "Konjugatsetninga baklengs: x² − " + a + "² = (x + " + a + ")(x − " + a + ").");
  });
  S("alg.innset", "alg", "Setje inn tal i uttrykk", function () {
    var a = R(1, 4), b = nz(-6, 6), c = nz(-9, 9), x = nz(-4, 4), v = a * x * x + b * x + c;
    return mk("Rekn ut verdien av uttrykket når " + X + " = " + n(x) + ".", poly([[a, sq("<i>x</i>")], [b, "<i>x</i>"], [c, ""]]), n(v), num(v), String(v), "Set inn med parentes: " + a + " · " + sq(par(x)) + sg(b) + " · " + par(x) + sg(c) + " = " + n(v) + ".", { w: [[-a * x * x + b * x + c, "(" + n(x) + ")² er positivt. Hugs parentesen når du set inn negative tal."]] });
  });
  S("alg.formel", "alg", "Snu formlar", function () {
    var F = pick([
      ["s = v · t", "t", "s/v", "sv", "Del begge sider på v.", fr(V("s"), V("v"))],
      ["s = v · t", "v", "s/t", "st", "Del begge sider på t.", fr(V("s"), V("t"))],
      ["A = g · h / 2", "h", "2a/g", "ag", "Gong med 2 og del på g.", fr("2" + V("A"), V("g"))],
      ["O = 2πr", "r", "o/(2π)", "o", "Del begge sider på 2π.", fr(V("O"), "2π")],
      ["y = ax + b", "x", "(y-b)/a", "yab", "Trekk frå b og del på a.", fr(V("y") + " − " + V("b"), V("a"))],
      ["V = l · b · h", "h", "v/(l*b)", "vlb", "Del på l · b.", fr(V("V"), V("l") + " · " + V("b"))],
      (function () { var F0 = 10 * R(2, 20), pp = R(3, 25); return ["K = " + F0 + " + " + pp + "x", "x", "(k-" + F0 + ")/" + pp, "k", "Trekk frå " + F0 + " og del på " + pp + ".", fr(V("K") + " − " + F0, String(pp))]; })(),
      (function () { var c1 = pick([2, 3, 4, 5]); return ["P = " + c1 + "a + b", "a", "(p-b)/" + c1, "pb", "Trekk frå b og del på " + c1 + ".", fr(V("P") + " − " + V("b"), String(c1))]; })(),
      ["V = πr²h", "h", "v/(π*r^2)", "vr", "Del på πr².", fr(V("V"), "π" + sq(V("r")))],
      ["F = 1,8C + 32", "C", "(f-32)/1.8", "f", "Trekk frå 32 og del på 1,8.", fr(V("F") + " − 32", "1,8")]
    ]);
    return mk("Løys formelen med omsyn på " + V(F[1]) + ".", F[0].replace("r²", "r<sup>2</sup>").replace(/[A-Za-z]/g, function (m) { return V(m); }), V(F[1]) + " = " + F[5], { t: "expr", v: F[2], vars: F[3] }, F[2], F[4], { h: "Gjer same operasjon på begge sider, akkurat som i ei likning." });
  });
  S("alg.monster", "alg", "Talmønster og generelle uttrykk", function () {
    var a1 = R(-3, 12), d = nz(-5, 7), seq = [0, 1, 2, 3].map(function (i) { return a1 + i * d; }), t = R(1, 3), c0 = a1 - d;
    var shown = seq.map(n).join(",  ") + ",  …";
    if (t === 1) return mk("Finn eit uttrykk for ledd nummer " + V("n") + ".", shown, poly([[d, "<i>n</i>"], [c0, ""]]), { t: "expr", v: tyPoly([[d, "n"], [c0, ""]]), vars: "n" }, tyPoly([[d, "n"], [c0, ""]]), "Differansen er " + n(d) + ", så uttrykket er " + n(d) + "n + noko. Ledd 1: " + n(d) + " · 1 + " + par(c0) + " = " + n(a1) + ".", { h: "Kor mykje aukar talfølgja med for kvart steg?" });
    if (t === 2) { var k = R(10, 60), v = a1 + (k - 1) * d; return mk("Kva er ledd nummer " + k + "?", shown, n(v), num(v), String(v), "Ledd n = " + poly([[d, "n"], [c0, ""]]) + ". Set inn n = " + k + ": " + n(v) + "."); }
    var fig = R(2, 4), add = R(2, 5); return mk("Figur 1 har " + (fig + add) + " fyrstikker. Kvar ny figur får " + add + " fyrstikker meir. Kor mange fyrstikker har figur 25?", "figur " + V("n") + ": " + add + V("n") + " + " + fig, String(add * 25 + fig), num(add * 25 + fig), String(add * 25 + fig), "Uttrykk: " + add + "n + " + fig + ". Figur 25: " + add + " · 25 + " + fig + ".");
  });

  /* ================================================================ LIKNINGAR */
  function xs(v) { return { t: "num", v: String(v), var: "x" }; }
  S("likn.lin", "likn", "Lineære likningar", function () {
    var x = nz(-9, 12), t = R(1, 4);
    if (t === 1) { var a = R(2, 7), b = nz(-8, 8), c = a * (x + b); return mk("Løys likninga.", a + "(" + X + sg(b) + ") = " + n(c), X + " = " + n(x), xs(x), "x=" + x, "Del på " + a + ": x" + sg(b) + " = " + n(x + b) + ". Så x = " + n(x) + "."); }
    if (t === 2) { var p = R(2, 9), q = nz(-10, 10), r; do { r = nz(-6, 9); } while (r === p); var s = p * x + q - r * x; return mk("Løys likninga.", poly([[p, X], [q, ""]]) + " = " + poly([[r, X], [s, ""]]), X + " = " + n(x), xs(x), "x=" + x, "Samle x-ledd på éi side og tal på den andre: " + (p - r) + "x = " + n(s - q) + "."); }
    if (t === 3) { var A = R(2, 20), B = nz(-6, 6), C = A - (x - B); return mk("Løys likninga.", A + " − (" + X + sg(-B) + ") = " + n(C), X + " = " + n(x), xs(x), "x=" + x, "Minus framfor parentesen snur forteikna: " + A + " − x" + sg(B) + " = " + n(C) + "."); }
    var d = pick([2, 3, 4, 5]), xx = d * nz(-6, 8), e = nz(-5, 9), f = xx / d - e; return mk("Løys likninga.", fr(X, d) + sg(-e) + " = " + n(f), X + " = " + n(xx), xs(xx), "x=" + xx, "Legg til " + n(e) + ": x/" + d + " = " + n(f + e) + ". Gong med " + d + ".");
  });
  S("likn.brok", "likn", "Likningar med brøk", function () {
    var a = R(2, 6), b; do { b = R(2, 6); } while (b === a); var L = lcm(a, b), x = L * nz(-3, 5), c = x / a + x / b;
    return mk("Løys likninga.", fr(X, a) + " + " + fr(X, b) + " = " + n(c), X + " = " + n(x), xs(x), "x=" + x, "Gong alle ledd med fellesnemnaren " + L + ": " + L / a + "x + " + L / b + "x = " + n(c * L) + ". Så " + (L / a + L / b) + "x = " + n(c * L) + ".", { h: "Gong alle ledd med eit tal som både " + a + " og " + b + " går opp i." });
  });
  S("likn.ulik", "likn", "Ulikskapar", function () {
    var a = nz(-5, 5), k = nz(-8, 8), b = nz(-9, 9), op = pick(["<", ">"]), rhs = a * k + b, flip = a < 0, res = flip ? (op === "<" ? ">" : "<") : op;
    var e = function (o) { return o === "<" ? "&lt;" : "&gt;"; };
    if (a === 1 || a === -1) { a = a * 2; rhs = a * k + b; }
    return mk("Løys ulikskapen.", poly([[a, X], [b, ""]]) + " " + e(op) + " " + n(rhs), X + " " + e(res) + " " + n(k), { t: "ineq", v: "x" + res + k }, "x" + res + k, (b < 0 ? "Legg til " + n(-b) : "Trekk frå " + n(b)) + " på begge sider og del på " + n(a) + "." + (flip ? " Du deler på eit negativt tal, så ulikskapsteiknet må snu." : ""), { h: flip ? "Kva skjer med ulikskapsteiknet når du deler på eit negativt tal?" : "Løys som ei likning, men behald ulikskapsteiknet." });
  });
  S("likn.kvadr", "likn", "Likningar med x²", function () {
    var k = R(2, 12), t = R(1, 3), lab = ["Minste løysing", "Største løysing"];
    if (t === 1) return mk("Løys likninga. Skriv begge løysingane.", sq(X) + " = " + k * k, X + " = −" + k + "  eller  " + X + " = " + k, { t: "list", v: [String(-k), String(k)], labels: lab }, [String(-k), String(k)], "Både " + k + "² og (−" + k + ")² er " + k * k + ".", { h: "Hugs at eit negativt tal i andre også blir positivt." });
    if (t === 2) { var a = R(2, 5), c = R(1, 20); return mk("Løys likninga. Skriv begge løysingane.", a + sq(X) + " + " + c + " = " + (a * k * k + c), X + " = ±" + k, { t: "list", v: [String(-k), String(k)], labels: lab }, [String(-k), String(k)], "Trekk frå " + c + ", del på " + a + ": x² = " + k * k + ". x = ±" + k + "."); }
    var m = nz(-6, 6); return mk("Løys likninga. Skriv begge løysingane.", sq("(" + X + sg(-m) + ")") + " = " + k * k, X + " = " + n(m - k) + "  eller  " + X + " = " + n(m + k), { t: "list", v: [String(m - k), String(m + k)], labels: lab }, [String(m - k), String(m + k)], "x" + sg(-m) + " = ±" + k + ". Så x = " + n(m) + " ± " + k + ".");
  });
  S("likn.sett", "likn", "Likningssett", function () {
    var x = nz(-6, 9), y = nz(-6, 9), t = R(1, 2);
    if (t === 1) return mk("Løys likningssettet.", X + " + " + Y + " = " + n(x + y) + ",   " + X + " − " + Y + " = " + n(x - y), X + " = " + n(x) + ",  " + Y + " = " + n(y), { t: "assign", v: { x: String(x), y: String(y) } }, "x=" + x + ", y=" + y, "Legg saman likningane: 2x = " + n(2 * x) + ", x = " + n(x) + ". Set inn: y = " + n(y) + ".");
    var a, b, c, d; do { a = R(1, 4); b = R(1, 4); c = R(1, 4); d = nz(-4, 4); } while (a * d - b * c === 0);
    return mk("Løys likningssettet.", poly([[a, X], [b, Y]]) + " = " + n(a * x + b * y) + ",   " + poly([[c, X], [d, Y]]) + " = " + n(c * x + d * y), X + " = " + n(x) + ",  " + Y + " = " + n(y), { t: "assign", v: { x: String(x), y: String(y) } }, "x=" + x + ", y=" + y, "Bruk innsetjing eller addisjon. Kontroller ved å setje inn i begge likningane.");
  });
  S("likn.tekst", "likn", "Likningar frå tekst", function () {
    var t = R(1, 4);
    if (t === 1) { var s = R(5, 16), k = R(2, 4), tot = s * (k + 1); return mk("Mor er " + k + " gonger så gammal som sonen. Til saman er dei " + tot + " år. Kor gammal er sonen?", X + " + " + k + X + " = " + tot, s + " år", num(s), String(s), (k + 1) + "x = " + tot + ", x = " + s + "."); }
    if (t === 2) { var b = R(3, 15), d = R(2, 8), O = 2 * (b + b + d); return mk("Eit rektangel er " + d + " cm lengre enn det er breitt. Omkrinsen er " + O + " cm. Kor brei er rektangelet?", "2" + X + " + 2(" + X + " + " + d + ") = " + O, b + " cm", num(b), String(b), "4x + " + 2 * d + " = " + O + ", 4x = " + (O - 2 * d) + ", x = " + b + "."); }
    if (t === 3) { var x = R(3, 20), m = R(2, 6), p = R(1, 15); return mk("Når du gongar eit tal med " + m + " og legg til " + p + ", får du " + (m * x + p) + ". Kva er talet?", m + X + " + " + p + " = " + (m * x + p), String(x), num(x), String(x), "Trekk frå " + p + " og del på " + m + "."); }
    var bk = R(8, 25) * 10 + 9, pn = R(15, 40), k2 = R(2, 4); return mk(k2 + " bøker og ein penn kostar til saman " + (k2 * bk + pn) + " kr. Pennen kostar " + pn + " kr. Kva kostar éi bok?", k2 + X + " + " + pn + " = " + (k2 * bk + pn), bk + " kr", num(bk), String(bk), "Trekk frå pennen: " + k2 + "x = " + k2 * bk + ". Del på " + k2 + ".");
  });
  S("likn.setttekst", "likn", "Likningssett i praksis", function () {
    var t = R(1, 3);
    if (t === 1) { var h = R(5, 20), k = R(3, 15); return mk("På ein gard er det høner og kaninar. Til saman har dei " + (h + k) + " hovud og " + (2 * h + 4 * k) + " bein. Kor mange høner (" + V("h") + ") og kaninar (" + V("k") + ") er det?", V("h") + " + " + V("k") + " = " + (h + k) + ",   2" + V("h") + " + 4" + V("k") + " = " + (2 * h + 4 * k), V("h") + " = " + h + ",  " + V("k") + " = " + k, { t: "assign", v: { h: String(h), k: String(k) } }, "h=" + h + ", k=" + k, "Gong første likning med 2 og trekk frå: 2k = " + 2 * k + ", k = " + k + "."); }
    if (t === 2) { var f = R(4, 15), ti = R(3, 12); return mk("Du har berre femkroner (" + V("f") + ") og tikroner (" + V("t") + "). Du har " + (f + ti) + " myntar til saman, og dei er verde " + (5 * f + 10 * ti) + " kr. Kor mange av kvar har du?", V("f") + " + " + V("t") + " = " + (f + ti) + ",   5" + V("f") + " + 10" + V("t") + " = " + (5 * f + 10 * ti), V("f") + " = " + f + ",  " + V("t") + " = " + ti, { t: "assign", v: { f: String(f), t: String(ti) } }, "f=" + f + ", t=" + ti, "Gong første likning med 5 og trekk frå: 5t = " + 5 * ti + ", t = " + ti + "."); }
    var e = R(3, 9), p = e + R(1, 6), a = R(2, 5), b = R(1, 4), c = R(1, 4), d = R(2, 5); if (a * d === b * c) d++;
    var pp = function (k) { return k === 1 ? "éi pære" : k + " pærer"; }, ep = function (k) { return k === 1 ? "eitt eple" : k + " eple"; };
    return mk(ep(a) + " og " + pp(b) + " kostar " + (a * e + b * p) + " kr. " + ep(c) + " og " + pp(d) + " kostar " + (c * e + d * p) + " kr. Kva kostar eitt eple (" + V("e") + ") og éi pære (" + V("p") + ")?", term(a, V("e"), true) + term(b, V("p")) + " = " + (a * e + b * p) + ",   " + term(c, V("e"), true) + term(d, V("p")) + " = " + (c * e + d * p), V("e") + " = " + e + ",  " + V("p") + " = " + p, { t: "assign", v: { e: String(e), p: String(p) } }, "e=" + e + ", p=" + p, "Løys med addisjon eller innsetjing. Kontroller i begge likningane.");
  });

  /* ================================================================ FUNKSJONAR */
  S("funk.stig", "funk", "Stigingstal frå to punkt", function () {
    var x1 = R(-4, 4), dx = R(1, 5), dy = nz(-12, 12), y1 = R(-6, 8), x2 = x1 + dx, y2 = y1 + dy;
    return mk("Ei rett linje går gjennom punkta. Finn stigingstalet.", "(" + n(x1) + ", " + n(y1) + ")  og  (" + n(x2) + ", " + n(y2) + ")", frv(dy, dx), frac(dy, dx), fty(dy, dx), "a = " + fr("Δy", "Δx") + " = " + fr(n(y2) + " − " + par(y1), n(x2) + " − " + par(x1)) + " = " + frv(dy, dx) + ".", { w: [[dx / dy, "Du har delt endringa i x på endringa i y. Det skal vere omvendt."]] });
  });
  S("funk.likning", "funk", "Funksjonsuttrykk frå to punkt", function () {
    var a = nz(-4, 5), b = nz(-8, 8), x1 = R(-3, 2), x2 = x1 + R(1, 4);
    return mk("Ei rett linje går gjennom punkta. Finn funksjonsuttrykket.", "(" + n(x1) + ", " + n(a * x1 + b) + ")  og  (" + n(x2) + ", " + n(a * x2 + b) + ")", Y + " = " + poly([[a, X], [b, ""]]), { t: "expr", v: tyPoly([[a, "x"], [b, ""]]), vars: "x" }, "y=" + tyPoly([[a, "x"], [b, ""]]), "Stigingstal a = " + n(a) + ". Set inn eit punkt i y = " + n(a) + "x + b for å finne b = " + n(b) + ".");
  });
  S("funk.tolke", "funk", "Tolke lineære modellar", function () {
    var t = R(1, 3);
    if (t === 1) { var r = R(5, 25), T = R(4, 20), V0 = r * T; return mk("Eit basseng blir tømt. Vassmengda i liter etter " + X + " minutt er " + V("V") + "(" + X + ") = " + V0 + " − " + r + X + ". Kor mange minutt tek det å tømme bassenget?", V("V") + "(" + X + ") = " + V0 + " − " + r + X, T + " min", num(T), String(T), "Tomt når V = 0: " + r + "x = " + V0 + ", x = " + T + "."); }
    if (t === 2) { var F = R(3, 9) * 10, p = R(5, 20), opts = ["Fast pris (kr)", "Pris per km (kr)", "Kor mange km du køyrer", "Totalpris (kr)"]; var which = R(0, 1), ch = choice(opts, which); return mk("Ein taxitur kostar " + V("K") + "(" + X + ") = " + p + X + " + " + F + ". Kva betyr talet " + (which ? p : F) + "?", V("K") + "(" + X + ") = " + p + X + " + " + F, ch.a, ch.c, ch.ty, F + " er startprisen (konstantleddet), " + p + " er prisen per km (stigingstalet)."); }
    var s = R(2, 12), dT = R(2, 6), T0 = R(-10, 5), h = R(2, 8); return mk("Temperaturen var " + n(T0) + " °C klokka 06 og steig jamt med " + dT + " °C per time. Kva var temperaturen " + h + " timar seinare?", "T(" + X + ") = " + n(T0) + " + " + dT + X, n(T0 + dT * h) + " °C", num(T0 + dT * h), String(T0 + dT * h), n(T0) + " + " + dT + " · " + h + " = " + n(T0 + dT * h) + ".");
  });
  S("funk.gjfart", "funk", "Gjennomsnittsfart og endring per eining", function () {
    var v = pick([12, 15, 18, 20, 24, 30, 36, 40, 45, 60]), t1 = pick([0.5, 1, 1.5]), t2 = t1 + pick([0.5, 1, 1.5, 2]), s1 = R(2, 20), s2 = s1 + v * (t2 - t1);
    var hm = function (h) { var H = Math.floor(h), M0 = Math.round((h % 1) * 60); return (H ? H + " h" : "") + (H && M0 ? " " : "") + (M0 ? M0 + " min" : ""); };
    return mk("Ein syklist har kome " + n(s1) + " km etter " + hm(t1) + " og " + n(s2) + " km etter " + hm(t2) + ". Kva er gjennomsnittsfarten mellom dei to tidspunkta?", fr(n(s2) + " − " + n(s1), n(t2) + " − " + n(t1)), v + " km/t", num(v), String(v), "Endring i strekning delt på endring i tid: " + n(s2 - s1) + " km : " + n(t2 - t1) + " h = " + v + " km/t.", { w: [[s2 / t2, "Du har brukt heile turen. Bruk berre endringa mellom dei to tidspunkta."]] });
  });
  S("funk.prop", "funk", "Proporsjonale storleikar", function () {
    var t = R(1, 2);
    if (t === 1) { var k = pick([2.5, 3, 4, 12, 15, 25, 35, 45]), x1 = R(2, 8), x2 = R(3, 15); return mk("Prisen er proporsjonal med vekta. " + x1 + " kg kostar " + n(k * x1) + " kr. Kva kostar " + x2 + " kg?", x1 + " kg → " + n(k * x1) + " kr", n(k * x2) + " kr", num(k * x2), ty(k * x2), "Pris per kg: " + n(k) + " kr. " + n(k) + " · " + x2 + " = " + n(k * x2) + "."); }
    var p1 = pick([2, 3, 4, 6, 8]), d1 = pick([6, 8, 9, 12, 18, 24]), K = p1 * d1, ps = [1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 24, 36].filter(function (z) { return K % z === 0 && z !== p1; }), p2 = pick(ps);
    return mk(p1 + " arbeidarar bruker " + d1 + " dagar på ein jobb. Kor mange dagar bruker " + p2 + " arbeidarar, dersom alle arbeider like fort?", p1 + " · " + d1 + " = " + p2 + " · " + X, (K / p2) + " dagar", num(K / p2), String(K / p2), "Omvendt proporsjonalt: produktet er konstant (" + K + " dagsverk). " + K + " : " + p2 + " = " + K / p2 + ".", { w: [[d1 * p2 / p1, "Fleire arbeidarar gir færre dagar. Storleikane er omvendt proporsjonale."]] });
  });
  S("funk.kvadr", "funk", "Andregradsfunksjonar", function () {
    var t = R(1, 3);
    if (t === 1) { var b = nz(-6, 6), c = nz(-9, 9), x = nz(-4, 4), v = x * x + b * x + c; return mk("Rekn ut " + V("f") + "(" + n(x) + ").", V("f") + "(" + X + ") = " + poly([[1, sq(X)], [b, X], [c, ""]]), n(v), num(v), String(v), "Set inn " + n(x) + ": " + sq(par(x)) + sg(b) + " · " + par(x) + sg(c) + " = " + n(v) + "."); }
    if (t === 2) { var r1v = nz(-6, 6), r2v; do { r2v = nz(-6, 6); } while (r2v === r1v); var lo = Math.min(r1v, r2v), hi = Math.max(r1v, r2v); return mk("Finn nullpunkta til funksjonen.", V("f") + "(" + X + ") = (" + X + sg(-r1v) + ")(" + X + sg(-r2v) + ")", X + " = " + n(lo) + "  og  " + X + " = " + n(hi), { t: "list", v: [String(lo), String(hi)], labels: ["Minste", "Største"] }, [String(lo), String(hi)], "Eit produkt er 0 når ein av faktorane er 0.", { h: "Når er (x" + sg(-r1v) + ") lik 0?" }); }
    var a = nz(-5, 5), bb = nz(-9, 9); return mk("Kva er den minste verdien funksjonen kan ha?", V("f") + "(" + X + ") = " + sq("(" + X + sg(-a) + ")") + sg(bb), n(bb), num(bb), String(bb), "Eit kvadrat er aldri negativt. Minste verdi når parentesen er 0 (x = " + n(a) + "): f = " + n(bb) + ".");
  });
  S("funk.eksp", "funk", "Eksponentiell vekst", function () {
    var t = R(1, 3);
    if (t === 1) { var p = pick([3, 4, 5, 8, 12, 15, 20, 25]), up = Math.random() < 0.6; return mk("Ein storleik " + (up ? "aukar" : "minkar") + " med " + p + " % per år. Kva er vekstfaktoren?", (up ? "+" : "−") + p + " % per år", n(1 + (up ? p : -p) / 100), num(1 + (up ? p : -p) / 100, { nopct: true }), ty(1 + (up ? p : -p) / 100), "Vekstfaktor = 1 " + (up ? "+" : "−") + " " + n(p / 100) + "."); }
    if (t === 2) { var A = pick([100, 200, 500, 1000]), x = R(1, 4), f = A * Math.pow(2, x); return mk("Talet på bakteriar blir dobla kvar time. Ved start er det " + A + ". Kor mange er det etter " + x + " timar?", A + " · " + sup(2, x), nk(f), num(f), String(f), A + " · 2^" + x + " = " + nk(f) + ".", { w: [[A + A * x, "Doblinga skjer på det nye talet kvar gong: gong med 2 kvar time."]] }); }
    var opts = ["Lineær", "Eksponentiell"], lin = Math.random() < 0.5, s0 = pick([100, 200, 400]), ds = pick([10, 20, 50]), g = pick([1.1, 1.5, 2]);
    var rows = [0, 1, 2, 3].map(function (i) { return [i, nk(lin ? s0 + ds * i : r1(s0 * Math.pow(g, i)))]; }), ch = choice(opts, lin ? 0 : 1);
    return mk("Kva slags samanheng viser tabellen?", tbl(["x", "y"], rows), ch.a, ch.c, ch.ty, lin ? "y aukar med like mykje (" + ds + ") for kvart steg: lineær." : "y blir gonga med like mykje (" + n(g) + ") for kvart steg: eksponentiell.");
  }, {});
  S("funk.vekstkalk", "funk", "Vekstfaktor over fleire år", function () {
    var A = pick([150000, 200000, 250000, 300000, 400000]), p = pick([10, 12, 15, 20]), y = R(2, 6), v = Math.round(A * Math.pow(1 - p / 100, y));
    return mk("Ein bil kostar " + nk(A) + " kr og tapar " + p + " % av verdien kvart år. Kva er bilen verd om " + y + " år? Rund av til heile kroner.", nk(A) + " · " + sup(n(1 - p / 100), y), nk(v) + " kr", num(v, { tol: 1.5 / v }), String(v), "Vekstfaktor " + n(1 - p / 100) + ". " + nk(A) + " · " + n(1 - p / 100) + "^" + y + " ≈ " + nk(v) + ".", { w: [[A * (1 - p * y / 100), "Prosenten blir rekna av den nye verdien kvart år. Bruk vekstfaktor med eksponent."]] });
  }, { kalk: true });
  S("funk.type", "funk", "Kjenne att funksjonstypar", function () {
    var typ = R(0, 3), xs0 = [1, 2, 3, 4], ys;
    var k = pick([12, 24, 36, 60]), a = nz(-4, 5), b = R(-5, 10), g = pick([2, 3]), c0 = pick([1, 2, 3, 5]);
    if (typ === 0) ys = xs0.map(function (x) { return a * x + b; });
    if (typ === 1) ys = xs0.map(function (x) { return k / x; });
    if (typ === 2) ys = xs0.map(function (x) { return c0 * Math.pow(g, x); });
    if (typ === 3) ys = xs0.map(function (x) { return x * x + b; });
    var opts = ["Lineær", "Omvendt proporsjonal", "Eksponentiell", "Andregradsfunksjon"], ch = choice(opts, typ);
    var how = ["y endrar seg med like mykje for kvart steg.", "x · y er like stort heile vegen (" + k + ").", "y blir gonga med " + g + " for kvart steg.", "Endringane aukar jamt (1, 3, 5, …): andregradsfunksjon."][typ];
    return mk("Kva for funksjonstype passar med tabellen?", tbl(["x"].concat(xs0), [["y"].concat(ys.map(n))]), ch.a, ch.c, ch.ty, how);
  });
  S("funk.skjering", "funk", "Skjeringspunkt mellom to linjer", function () {
    var x = nz(-5, 6), y = nz(-6, 9), a = nz(-4, 4), c; do { c = nz(-4, 4); } while (c === a);
    var b = y - a * x, d = y - c * x;
    return mk("Kvar skjer linjene kvarandre?", Y + " = " + poly([[a, X], [b, ""]]) + "   og   " + Y + " = " + poly([[c, X], [d, ""]]), "(" + n(x) + ", " + n(y) + ")", { t: "assign", v: { x: String(x), y: String(y) } }, "x=" + x + ", y=" + y, "Set uttrykka like: " + poly([[a, "x"], [b, ""]]) + " = " + poly([[c, "x"], [d, ""]]) + " gir x = " + n(x) + ". Set inn: y = " + n(y) + ".", { h: "Svar med x = … og y = …" });
  });

  /* ================================================================ GEOMETRI */
  S("geo.vinkel", "geo", "Vinklar", function () {
    var t = R(1, 5);
    if (t === 1) { var a = R(25, 90), b = R(20, 160 - a); return mk("I ein trekant er to av vinklane " + a + "° og " + b + "°. Kor stor er den tredje vinkelen?", grad(a) + " + " + grad(b) + " + ? = 180°", grad(180 - a - b), num(180 - a - b), String(180 - a - b), "Vinkelsummen i ein trekant er 180°."); }
    if (t === 2) { var top = 2 * R(10, 70); return mk("Ein likebeint trekant har toppvinkel " + top + "°. Kor store er dei to like vinklane?", "(180° − " + grad(top) + ") : 2", grad((180 - top) / 2), num((180 - top) / 2), String((180 - top) / 2), "Dei to basevinklane er like store og deler 180° − " + top + "° = " + (180 - top) + "°."); }
    if (t === 3) { var nn = pick([5, 6, 8, 9, 10, 12]), s = (nn - 2) * 180; return mk("Kor stor er kvar vinkel i ein regulær " + nn + "-kant?", "(" + nn + " − 2) · 180° : " + nn, grad(s / nn), num(s / nn), String(s / nn), "Vinkelsummen er (" + nn + " − 2) · 180° = " + s + "°. Del på " + nn + "."); }
    if (t === 4) { var v = R(20, 160); return mk("To linjer kryssar kvarandre. Ein av vinklane er " + v + "°. Kor stor er nabovinkelen?", "180° − " + grad(v), grad(180 - v), num(180 - v), String(180 - v), "Nabovinklar er til saman 180°."); }
    var k = pick([4, 5, 6, 7, 8]), sum = (k - 2) * 180; return mk("Kva er vinkelsummen i ein " + k + "-kant?", "(" + k + " − 2) · 180°", grad(sum), num(sum), String(sum), "Ein " + k + "-kant kan delast i " + (k - 2) + " trekantar.");
  });
  S("geo.areal", "geo", "Areal av plane figurar", function () {
    var t = R(1, 4);
    if (t === 1) { var a = R(4, 14), b = R(2, a - 1), h = 2 * R(2, 6); return mk("Ein trapes har parallelle sider " + a + " cm og " + b + " cm og høgd " + h + " cm. Finn arealet.", fr("(" + a + " + " + b + ") · " + h, 2), (a + b) * h / 2 + " cm²", num((a + b) * h / 2), String((a + b) * h / 2), "A = (a + b) · h / 2.", { w: [[(a + b) * h, "Hugs å dele på 2."]] }); }
    if (t === 2) { var g = R(4, 15), hh = R(3, 10); return mk("Eit parallellogram har grunnlinje " + g + " cm og høgd " + hh + " cm. Finn arealet.", g + " · " + hh, g * hh + " cm²", num(g * hh), String(g * hh), "A = g · h (høgda står vinkelrett på grunnlinja)."); }
    if (t === 3) { var r = R(2, 15), A = Math.PI * r * r; return mk("Ein sirkel har radius " + r + " cm. Finn arealet. Rund av til éin desimal.", "π · " + sq(r), nr(A, 1) + " cm²", approx(A), ty(r1(A)), "A = πr² = π · " + r * r + " ≈ " + nr(A, 1) + ".", { w: [[2 * Math.PI * r, "Det er omkrinsen. Areal er πr²."]] }); }
    var L = R(6, 14), B = 2 * R(2, 5), rr = B / 2, A2 = L * B + Math.PI * rr * rr / 2; return mk("Ein figur består av eit rektangel (" + L + " cm × " + B + " cm) med ein halvsirkel på den korte sida. Finn arealet. Rund av til éin desimal.", L + " · " + B + " + " + fr("π · " + sq(rr), 2), nr(A2, 1) + " cm²", approx(A2), ty(r1(A2)), "Rektangel " + L * B + " cm² + halvsirkel med radius " + rr + ": π · " + rr * rr + " / 2 ≈ " + nr(Math.PI * rr * rr / 2, 1) + ".");
  }, { kalk: true });
  S("geo.omkrins", "geo", "Omkrins og sirkel", function () {
    var t = R(1, 2);
    if (t === 1) { var d = R(4, 30), O = Math.PI * d; return mk("Eit hjul har diameter " + d + " cm. Kor langt rullar hjulet på éin omgang? Rund av til éin desimal.", "π · " + d, nr(O, 1) + " cm", approx(O), ty(r1(O)), "O = πd = π · " + d + " ≈ " + nr(O, 1) + "."); }
    var O2 = 2 * R(10, 60), r = O2 / (2 * Math.PI); return mk("Omkrinsen av ein sirkel er " + O2 + " cm. Kor stor er radien? Rund av til éin desimal.", "2π" + V("r") + " = " + O2, nr(r, 1) + " cm", approx(r), ty(r1(r)), "r = O / (2π) = " + O2 + " / (2π) ≈ " + nr(r, 1) + ".");
  }, { kalk: true });
  S("geo.pyt", "geo", "Pytagoras", function () {
    var t = R(1, 3);
    if (t === 1) { var a = R(3, 15), b = R(3, 15), c = Math.sqrt(a * a + b * b); return mk("Ein rettvinkla trekant har katetar " + a + " cm og " + b + " cm. Finn hypotenusen. Rund av til éin desimal.", sq(V("c")) + " = " + sq(a) + " + " + sq(b), nr(c, 1) + " cm", approx(c), ty(r1(c)), "c = √(" + a * a + " + " + b * b + ") = √" + (a * a + b * b) + " ≈ " + nr(c, 1) + ".", { w: [[a + b, "Du har lagt saman sidene. Kvadrer først."], [a * a + b * b, "Det er c². Ta kvadratrota."]] }); }
    if (t === 2) { var cc = R(10, 20), aa = R(3, cc - 2), bb = Math.sqrt(cc * cc - aa * aa); return mk("Hypotenusen i ein rettvinkla trekant er " + cc + " cm, og den eine kateten er " + aa + " cm. Finn den andre kateten. Rund av til éin desimal.", sq(V("b")) + " = " + sq(cc) + " − " + sq(aa), nr(bb, 1) + " cm", approx(bb), ty(r1(bb)), "b = √(" + cc * cc + " − " + aa * aa + ") ≈ " + nr(bb, 1) + ".", { w: [[Math.sqrt(cc * cc + aa * aa), "Når du skal finne ein katet, skal du trekkje frå, ikkje leggje saman."]] }); }
    var tri = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25]]), yes = Math.random() < 0.5, s = tri.slice(); if (!yes) s[2] += pick([-1, 1]);
    var ch = choice(["Ja", "Nei"], yes ? 0 : 1);
    return mk("Er ein trekant med sider " + s[0] + " cm, " + s[1] + " cm og " + s[2] + " cm rettvinkla?", sq(s[0]) + " + " + sq(s[1]) + " = " + sq(s[2]) + " ?", ch.a, ch.c, ch.ty, s[0] * s[0] + s[1] * s[1] + (yes ? " = " : " ≠ ") + s[2] * s[2] + ". " + (yes ? "Pytagoras stemmer, så trekanten er rettvinkla." : "Pytagoras stemmer ikkje."));
  }, { kalk: true });
  S("geo.formlik", "geo", "Formlikskap og målestokk", function () {
    var t = R(1, 4);
    if (t === 1) { var k = pick([1.5, 2, 2.5, 3]), a = 2 * R(2, 6), b = 2 * R(2, 7); return mk("Trekant ABC og DEF er formlike. AB = " + a + " cm, BC = " + b + " cm og DE = " + n(a * k) + " cm. Kor lang er EF?", fr("EF", "BC") + " = " + fr("DE", "AB"), n(b * k) + " cm", num(b * k), ty(b * k), "Forholdet er " + n(a * k) + " : " + a + " = " + n(k) + ". EF = " + b + " · " + n(k) + " = " + n(b * k) + ".", { w: [[b + (a * k - a), "Formlike figurar har same forhold, ikkje same differanse. Gong med " + n(k) + "."]] }); }
    if (t === 2) { var p = pick([1.6, 1.8, 2]), s = pick([2, 2.5, 3, 4]), S0 = pick([8, 10, 12, 15, 16]), H = p * S0 / s; return mk("Ein " + n(p) + " m høg person kastar ein skugge på " + n(s) + " m. Samtidig kastar eit tre ein skugge på " + S0 + " m. Kor høgt er treet?", fr(V("h"), S0) + " = " + fr(n(p), n(s)), nr(H, 2) + " m", approx(H, 2), ty(r2(H)), "Formlike trekantar: h = " + S0 + " · " + n(p) + " / " + n(s) + " = " + nr(H, 2) + "."); }
    if (t === 3) { var M = pick([10000, 25000, 50000, 100000]), cm = pick([2, 3, 4, 5, 6, 8, 2.5, 3.5]), km = cm * M / 100000; return mk("Eit kart har målestokk 1 : " + nk(M) + ". Avstanden på kartet er " + n(cm) + " cm. Kor langt er det i verkelegheita, i km?", "1 : " + nk(M), n(km) + " km", num(km), ty(km), n(cm) + " cm · " + nk(M) + " = " + nk(cm * M) + " cm = " + n(km) + " km."); }
    var M2 = pick([20000, 25000, 50000]), km2 = pick([1, 2, 3, 4, 5]), cm2 = km2 * 100000 / M2; return mk("På eit kart er " + km2 + " km teikna som " + n(cm2) + " cm. Kva er målestokken? Skriv talet " + V("n") + " i 1 : " + V("n") + ".", "1 : " + V("n"), "1 : " + nk(M2), num(M2), String(M2), km2 + " km = " + nk(km2 * 100000) + " cm. " + nk(km2 * 100000) + " : " + n(cm2) + " = " + nk(M2) + ".");
  });
  S("geo.volum", "geo", "Volum", function () {
    var t = R(1, 5);
    if (t === 1) { var g = R(2, 10), h = R(2, 10), L = R(3, 15); return mk("Eit trekantprisme har grunnflate som ein trekant med grunnlinje " + g + " cm og høgd " + h + " cm. Prismet er " + L + " cm langt. Finn volumet.", fr(g + " · " + h, 2) + " · " + L, n(g * h * L / 2) + " cm³", num(g * h * L / 2), ty(g * h * L / 2), "V = G · h. Grunnflata er " + n(g * h / 2) + " cm²."); }
    if (t === 2) { var r = R(2, 12), hh = R(5, 30), V0 = Math.PI * r * r * hh; return mk("Ein sylinder har radius " + r + " cm og høgd " + hh + " cm. Finn volumet. Rund av til heile cm³.", "π · " + sq(r) + " · " + hh, nk(Math.round(V0)) + " cm³", approx(V0, 0), String(Math.round(V0)), "V = πr²h ≈ " + nk(Math.round(V0)) + "."); }
    if (t === 3) { var rk = R(2, 9), hk = R(3, 15), Vk = Math.PI * rk * rk * hk / 3; return mk("Ei kjegle har radius " + rk + " cm og høgd " + hk + " cm. Finn volumet. Rund av til éin desimal.", fr("π · " + sq(rk) + " · " + hk, 3), nr(Vk, 1) + " cm³", approx(Vk), ty(r1(Vk)), "V = πr²h / 3.", { w: [[Vk * 3, "Ei kjegle har ein tredjedel av volumet til ein sylinder. Del på 3."]] }); }
    if (t === 4) { var s = 3 * R(1, 4), hp = 3 * R(1, 5), Vp = s * s * hp / 3; return mk("Ein pyramide har kvadratisk grunnflate med side " + s + " cm og høgd " + hp + " cm. Finn volumet.", fr(sq(s) + " · " + hp, 3), Vp + " cm³", num(Vp), String(Vp), "V = G · h / 3 = " + s * s + " · " + hp + " / 3.", { w: [[s * s * hp, "Del på 3 for pyramide."]] }); }
    var rr = R(2, 10), Vs = 4 / 3 * Math.PI * rr * rr * rr; return mk("Ei kule har radius " + rr + " cm. Finn volumet. Rund av til heile cm³.", fr(4, 3) + " · π · " + sup(rr, 3), nk(Math.round(Vs)) + " cm³", approx(Vs, 0), String(Math.round(Vs)), "V = 4πr³ / 3.");
  }, { kalk: true });
  S("geo.overflate", "geo", "Overflate", function () {
    var t = R(1, 2);
    if (t === 1) { var l = R(2, 10), b = R(2, 8), h = R(2, 9), O = 2 * (l * b + l * h + b * h); return mk("Eit rett prisme (boks) er " + l + " cm × " + b + " cm × " + h + " cm. Finn overflata.", "2(" + l + "·" + b + " + " + l + "·" + h + " + " + b + "·" + h + ")", O + " cm²", num(O), String(O), "Seks sideflater, to av kvar storleik.", { w: [[l * b * h, "Det er volumet. Overflata er summen av alle sideflatene."]] }); }
    var r = R(2, 8), hh = R(4, 20), Oc = 2 * Math.PI * r * r + 2 * Math.PI * r * hh; return mk("Ein sylinder har radius " + r + " cm og høgd " + hh + " cm. Finn overflata (botn, lokk og sida). Rund av til heile cm².", "2π" + sq(r) + " + 2π · " + r + " · " + hh, nk(Math.round(Oc)) + " cm²", approx(Oc, 0), String(Math.round(Oc)), "To sirklar (2πr²) og eit rektangel som er 2πr langt og h høgt.");
  }, { kalk: true });
  S("geo.eining", "geo", "Einingar for lengd, areal og volum", function () {
    var C = pick([
      ["m²", "cm²", 10000, [1.5, 2, 0.4, 3.2, 0.05]], ["cm²", "m²", 0.0001, [2500, 40000, 600, 125000]],
      ["dm³", "L", 1, [3.5, 12, 0.75]], ["L", "cm³", 1000, [1.5, 0.33, 2, 0.75]], ["m³", "L", 1000, [1.2, 0.8, 2.5, 0.025]],
      ["mL", "dL", 0.01, [250, 330, 500, 1500]], ["km", "m", 1000, [2.4, 0.75, 12.3]], ["cm", "km", 0.00001, [250000, 1500000, 80000]],
      ["kg", "g", 1000, [0.25, 1.2, 3.75]], ["g", "kg", 0.001, [450, 2500, 75]], ["cL", "L", 0.01, [33, 50, 150]]
    ]), v = pick(C[3]) * pick([1, 2, 3, 0.5, 1.5]), r = rnd(v * C[2]);
    v = rnd(v); r = rnd(v * C[2]);
    return mk("Gjer om.", n(v) + " " + C[0] + " = ? " + C[1], nk(r) + " " + C[1], num(r, { tol: 1e-9 }), ty(r), "1 " + C[0] + " = " + n(rnd(C[2])) + " " + C[1] + ". " + n(v) + " · " + n(rnd(C[2])) + " = " + n(r) + ".", { h: C[0].indexOf("²") >= 0 || C[1].indexOf("²") >= 0 ? "1 m = 100 cm, så 1 m² = 100 · 100 cm²." : "Kor mange av den eine eininga går på den andre?" });
  });
  S("geo.koord", "geo", "Koordinatar og avstand", function () {
    var t = R(1, 2), x1 = R(-6, 6), y1 = R(-6, 6);
    if (t === 1) { var tri = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [4, 3, 5], [8, 6, 10]]), sx = pick([1, -1]), sy = pick([1, -1]), x2 = x1 + sx * tri[0], y2 = y1 + sy * tri[1]; return mk("Finn avstanden mellom punkta.", "A(" + n(x1) + ", " + n(y1) + ")  og  B(" + n(x2) + ", " + n(y2) + ")", String(tri[2]), num(tri[2]), String(tri[2]), "Δx = " + tri[0] + " og Δy = " + tri[1] + ". Pytagoras: √(" + tri[0] * tri[0] + " + " + tri[1] * tri[1] + ") = " + tri[2] + "."); }
    var x3 = x1 + 2 * R(-4, 4), y3 = y1 + 2 * R(-4, 4), mx = (x1 + x3) / 2, my = (y1 + y3) / 2;
    return mk("Finn midtpunktet mellom punkta.", "A(" + n(x1) + ", " + n(y1) + ")  og  B(" + n(x3) + ", " + n(y3) + ")", "(" + n(mx) + ", " + n(my) + ")", { t: "list", v: [String(mx), String(my)], labels: ["x =", "y ="] }, [String(mx), String(my)], "Gjennomsnittet av x-koordinatane og av y-koordinatane.");
  });
  S("geo.transform", "geo", "Speiling, rotasjon og forskyving", function () {
    var a = nz(-7, 7), b = nz(-7, 7), T = pick([
      ["Speil punktet i x-aksen.", a, -b, "x blir den same, y skiftar forteikn."],
      ["Speil punktet i y-aksen.", -a, b, "y blir den same, x skiftar forteikn."],
      ["Roter punktet 180° om origo.", -a, -b, "Begge koordinatane skiftar forteikn."],
      ["Roter punktet 90° mot klokka om origo.", -b, a, "(x, y) blir (−y, x)."]
    ]);
    if (Math.random() < 0.25) { var u = nz(-5, 5), w = nz(-5, 5); T = ["Forskyv punktet med vektoren [" + n(u) + ", " + n(w) + "].", a + u, b + w, "Legg " + n(u) + " til x og " + n(w) + " til y."]; }
    return mk(T[0] + " Kva blir dei nye koordinatane?", "P(" + n(a) + ", " + n(b) + ")", "(" + n(T[1]) + ", " + n(T[2]) + ")", { t: "list", v: [String(T[1]), String(T[2])], labels: ["x =", "y ="] }, [String(T[1]), String(T[2])], T[3], { h: "Teikn punktet i eit koordinatsystem på kladdepapir." });
  });

  /* ================================================================ STATISTIKK */
  function data(k, lo, hi) { var a = []; for (var i = 0; i < k; i++) a.push(R(lo, hi)); return a; }
  var CTX = ["Mål i fotballkampar", "Timar med skjermtid", "Poeng på ein prøve", "Temperatur (°C)", "Tal på søsken", "Minutt brukt på leksene"];
  S("stat.sentral", "stat", "Sentralmål og variasjonsbreidd", function () {
    var t = R(1, 4), k = R(6, 9), d = data(k, 1, 20), ctx = pick(CTX), sorted;
    if (t === 1) { var s = d.reduce(function (a, b) { return a + b; }, 0); d[k - 1] += (k - s % k) % k; s = d.reduce(function (a, b) { return a + b; }, 0); return mk(ctx + ": finn gjennomsnittet.", d.join(",  "), n(s / k), num(s / k), ty(s / k), "Summen er " + s + ". " + s + " : " + k + " = " + n(s / k) + "."); }
    if (t === 2) { sorted = d.slice().sort(function (a, b) { return a - b; }); var med = k % 2 ? sorted[(k - 1) / 2] : (sorted[k / 2 - 1] + sorted[k / 2]) / 2; return mk(ctx + ": finn medianen.", d.join(",  "), n(med), num(med), ty(med), "Sorter: " + sorted.join(", ") + ". " + (k % 2 ? "Midtarste tal: " + n(med) : "To midtarste: " + sorted[k / 2 - 1] + " og " + sorted[k / 2] + ". Gjennomsnittet av dei er " + n(med)) + ".", { w: [[d[Math.floor(k / 2)], "Du må sortere tala før du finn midten."]] }); }
    if (t === 3) { var m = R(2, 15), others = [], cnt = {}; while (others.length < k - 3) { var z = R(1, 20); if (z === m || (cnt[z] || 0) >= 2) continue; cnt[z] = (cnt[z] || 0) + 1; others.push(z); } var full = shuffle(others.concat([m, m, m])); return mk(ctx + ": finn typetalet.", full.join(",  "), String(m), num(m), String(m), m + " kjem flest gonger (3)."); }
    var mx = Math.max.apply(null, d), mn = Math.min.apply(null, d); return mk(ctx + ": finn variasjonsbreidda.", d.join(",  "), String(mx - mn), num(mx - mn), String(mx - mn), "Største minus minste: " + mx + " − " + mn + ".");
  });
  S("stat.frekvens", "stat", "Frekvenstabellar", function () {
    var vals = [0, 1, 2, 3, 4], fq = vals.map(function () { return R(1, 9); }), N = fq.reduce(function (a, b) { return a + b; }, 0), t = R(1, 3);
    var tab = tbl(["Tal på søsken", "Frekvens"], vals.map(function (v, i) { return [v, fq[i]]; }));
    if (t === 1) { var s = vals.reduce(function (a, v, i) { return a + v * fq[i]; }, 0), m = s / N; return mk("Tabellen viser kor mange søsken elevane i ein klasse har. Finn gjennomsnittet. Rund av til to desimalar.", tab, nr(m, 2), approx(m, 2), ty(r2(m)), "Sum: " + vals.map(function (v, i) { return v + "·" + fq[i]; }).join(" + ") + " = " + s + ". " + s + " : " + N + " ≈ " + nr(m, 2) + ".", { w: [[s / 5, "Du skal dele på talet på elevar (" + N + "), ikkje talet på kategoriar."], [N / 5, "Gjennomsnittet er verdi · frekvens summert, delt på talet på elevar."]] }); }
    if (t === 2) { var j = R(0, 4), rf = fq[j] / N * 100; return mk("Tabellen viser kor mange søsken elevane i ein klasse har. Kor mange prosent av elevane har " + vals[j] + " søsken? Rund av til éin desimal.", tab, nr(rf, 1) + " %", approx(rf, 1), ty(r1(rf)), "Relativ frekvens: " + fq[j] + " : " + N + " · 100 % ≈ " + nr(rf, 1) + " %."); }
    var cum = 0, list = []; vals.forEach(function (v, i) { for (var q = 0; q < fq[i]; q++) list.push(v); });
    var med = N % 2 ? list[(N - 1) / 2] : (list[N / 2 - 1] + list[N / 2]) / 2;
    return mk("Tabellen viser kor mange søsken elevane i ein klasse har. Finn medianen.", tab, n(med), num(med), ty(med), "Det er " + N + " elevar. " + (N % 2 ? "Medianen er verdi nr. " + (N + 1) / 2 : "Medianen er gjennomsnittet av verdi nr. " + N / 2 + " og " + (N / 2 + 1)) + " når alle er sorterte: " + n(med) + ".");
  });
  S("stat.manglande", "stat", "Gjennomsnitt baklengs", function () {
    var k, d, m, sum, last; do { k = R(4, 7); d = data(k - 1, 2, 20); m = R(6, 14); sum = d.reduce(function (a, b) { return a + b; }, 0); last = m * k - sum; } while (last < 1 || last > 30);
    return mk("Gjennomsnittet av " + k + " tal er " + m + ". Tala er " + d.join(", ") + " og eitt tal til. Kva er det siste talet?", d.join(",  ") + ",  ?", String(last), num(last), String(last), "Summen må vere " + k + " · " + m + " = " + m * k + ". " + m * k + " − " + sum + " = " + last + ".", { w: [[m, "Det manglande talet er ikkje gjennomsnittet. Finn summen alle tala må ha."]] });
  });
  S("stat.kvartil", "stat", "Kvartilbreidd", function () {
    var k = pick([7, 11]), d = data(k, 1, 40), s = d.slice().sort(function (a, b) { return a - b; }), q1 = k === 7 ? s[1] : s[2], q3 = k === 7 ? s[5] : s[8];
    return mk("Finn kvartilbreidda (øvre kvartil minus nedre kvartil).", d.join(",  "), String(q3 - q1), num(q3 - q1), String(q3 - q1), "Sorter: " + s.join(", ") + ". Medianen deler i to halvdelar. Nedre kvartil er medianen i nedre halvdel (" + q1 + "), øvre kvartil i øvre halvdel (" + q3 + "). " + q3 + " − " + q1 + " = " + (q3 - q1) + ".", { h: "Sorter tala og finn medianen først. Ikkje ta med medianen i halvdelane." });
  });
  S("stat.sektor", "stat", "Sektordiagram og relativ frekvens", function () {
    var N = pick([60, 72, 120, 180, 240, 360]), part = N * pick([1, 2, 3, 4, 5, 6]) / 12, ang = part / N * 360, t = R(1, 2);
    if (t === 1) return mk("I ei undersøking svarte " + part + " av " + N + " personar «ja». Kor mange gradar blir «ja»-sektoren i eit sektordiagram?", fr(part, N) + " · 360°", grad(ang), num(ang), String(ang), "Delen " + fr(part, N) + " av heile sirkelen (360°).");
    return mk("I eit sektordiagram over " + N + " elevar har sektoren for «buss» ein vinkel på " + ang + "°. Kor mange elevar tek buss?", fr(ang + "°", "360°") + " · " + N, String(part), num(part), String(part), ang + "° av 360° er " + frv(ang, 360) + ". " + frv(ang, 360) + " av " + N + " = " + part + ".");
  });

  /* ================================================================ SANNSYN OG KOMBINATORIKK */
  S("sanns.enkel", "sanns", "Enkle sannsyn", function () {
    var t = R(1, 4);
    if (t === 1) { var e = pick([["eit hjarter", 13], ["eit ess", 4], ["eit raudt kort", 26], ["eit bildekort (knekt, dame eller konge)", 12], ["hjarter konge", 1], ["ein sjuar eller ein åttar", 8]]); return mk("Du trekkjer eitt kort frå ein vanleg kortstokk med 52 kort. Kva er sannsynet for " + e[0] + "?", "P = " + fr("gunstige", "moglege"), frv(e[1], 52), frac(e[1], 52), fty(e[1], 52), e[1] + " gunstige av 52 moglege. " + (gcd(e[1], 52) > 1 ? "Forkorta: " + fty(e[1], 52) + "." : "")); }
    if (t === 2) { var r = R(2, 8), b = R(2, 8), g = R(1, 6), T = r + b + g; return mk("Ein pose har " + r + " raude, " + b + " blå og " + g + " grøne kuler. Kva er sannsynet for at du <b>ikkje</b> trekkjer ei raud kule?", "P(ikkje raud) = 1 − P(raud)", frv(T - r, T), frac(T - r, T), fty(T - r, T), "Det er " + (b + g) + " kuler som ikkje er raude, av " + T + ". Eller 1 − " + fr(r, T) + ".", { w: [[r / T, "Det er sannsynet for raud. Spørsmålet er for ikkje raud."]] }); }
    if (t === 3) { var sec = pick([8, 10, 12]), y = R(1, sec - 2); return mk("Eit lykkehjul har " + sec + " like store felt. " + y + " av felta gir premie. Kva er sannsynet for premie?", "P(premie)", frv(y, sec), frac(y, sec), fty(y, sec), y + " av " + sec + "."); }
    var p = pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4]); return mk("Sannsynet for at det regnar i morgon er " + n(p * 100) + " %. Kva er sannsynet for at det <b>ikkje</b> regnar? Svar i prosent.", "100 % − " + n(p * 100) + " %", n(100 - p * 100) + " %", num(100 - p * 100), ty(100 - p * 100), "Komplementet: 100 % − " + n(p * 100) + " %.");
  });
  S("sanns.terningar", "sanns", "To terningar", function () {
    var F = pick([
      function () { var k = R(3, 11); return ["summen blir " + k, function (i, j) { return i + j === k; }]; },
      function () { var k = R(7, 11); return ["summen blir minst " + k, function (i, j) { return i + j >= k; }]; },
      function () { var k = R(3, 6); return ["summen blir mindre enn " + k, function (i, j) { return i + j < k; }]; },
      function () { var k = pick([4, 6, 8, 12, 18, 24, 36, 10, 15, 20, 30]); return ["produktet blir " + k, function (i, j) { return i * j === k; }]; },
      function () { var k = R(0, 5); return ["differansen mellom tala blir " + k, function (i, j) { return Math.abs(i - j) === k; }]; },
      function () { var k = R(1, 6); return ["minst éin av terningane viser " + k, function (i, j) { return i === k || j === k; }]; },
      function () { return ["begge viser partal", function (i, j) { return i % 2 === 0 && j % 2 === 0; }]; },
      function () { return ["summen blir eit partal", function (i, j) { return (i + j) % 2 === 0; }]; },
      function () { return ["begge viser same tal", function (i, j) { return i === j; }]; },
      function () { var k = R(2, 5); return ["begge viser meir enn " + k, function (i, j) { return i > k && j > k; }]; }
    ])(), c = 0;
    for (var i = 1; i <= 6; i++) for (var j = 1; j <= 6; j++) if (F[1](i, j)) c++;
    if (!c) { F = ["summen blir 7", function (i, j) { return i + j === 7; }]; c = 6; }
    return mk("Du kastar to vanlege terningar. Kva er sannsynet for at " + F[0] + "?", "P = " + fr("gunstige", "36"), frv(c, 36), frac(c, 36), fty(c, 36), "Det er 6 · 6 = 36 like moglege utfall. " + c + " av dei passar.", { h: "Lag ein tabell med 6 × 6 ruter og kryss av dei utfalla som passar." });
  });
  S("sanns.trekk", "sanns", "Samansette sannsyn", function () {
    var T = R(5, 12), r = R(2, T - 2), b = T - r, t = R(1, 3);
    if (t === 1) return mk("Ei eske har " + r + " raude og " + b + " blå kuler. Du trekkjer to kuler utan å leggje tilbake. Kva er sannsynet for at begge er raude?", fr(r, T) + " · " + fr(r - 1, T - 1), frv(r * (r - 1), T * (T - 1)), frac(r * (r - 1), T * (T - 1)), fty(r * (r - 1), T * (T - 1)), "Etter første raude er det " + (r - 1) + " raude att av " + (T - 1) + ".", { w: [[r * r / (T * T), "Det er svaret med tilbakelegging."]] });
    if (t === 2) return mk("Ei eske har " + r + " raude og " + b + " blå kuler. Du trekkjer to kuler utan å leggje tilbake. Kva er sannsynet for éi av kvar farge?", fr(r, T) + " · " + fr(b, T - 1) + " + " + fr(b, T) + " · " + fr(r, T - 1), frv(2 * r * b, T * (T - 1)), frac(2 * r * b, T * (T - 1)), fty(2 * r * b, T * (T - 1)), "To rekkjefølgjer: raud–blå og blå–raud. Legg saman.", { w: [[r * b / (T * (T - 1)), "Hugs begge rekkjefølgjene: raud først eller blå først."]] });
    var p = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]), k = R(2, 3), num0 = Math.pow(p[0], k), den = Math.pow(p[1], k);
    return mk("Sannsynet for at ein spelar scorar på eit straffespark er " + fr(p[0], p[1]) + ". Kva er sannsynet for at ho scorar på alle " + k + " straffane? (Rekn forsøka som uavhengige.)", sup("(" + fr(p[0], p[1]) + ")", k), frv(num0, den), frac(num0, den), fty(num0, den), "Gong sannsyna: (" + p[0] + "/" + p[1] + ")^" + k + ".");
  });
  S("sanns.komb", "sanns", "Kombinatorikk", function () {
    var t = R(1, 4);
    if (t === 1) { var a = R(2, 6), b = R(2, 5), c = R(2, 4); return mk("Du har " + a + " t-skjorter, " + b + " bukser og " + c + " par sko. Kor mange ulike antrekk kan du setje saman?", a + " · " + b + " · " + c, String(a * b * c), num(a * b * c), String(a * b * c), "Multiplikasjonsprinsippet: gong tala på val.", { w: [[a + b + c, "Kvar t-skjorte kan kombinerast med kvar bukse og kvart par sko. Gong, ikkje legg saman."]] }); }
    if (t === 2) { var k = R(3, 4); return mk("Ein kode har " + k + " siffer (0–9). Siffera kan gjentakast. Kor mange ulike kodar finst?", sup(10, k), nk(Math.pow(10, k)), num(Math.pow(10, k)), String(Math.pow(10, k)), "10 val for kvart siffer: 10^" + k + "."); }
    if (t === 3) { var m = R(3, 6), f = 1; for (var i = 2; i <= m; i++) f *= i; return mk(m + " vener skal stille seg på rekkje til eit bilete. På kor mange måtar kan dei stå?", m + "!", String(f), num(f), String(f), m + " · " + (m - 1) + " · … · 1 = " + f + "."); }
    var N = R(6, 15); return mk("Ein klasse på " + N + " elevar skal velje leiar og nestleiar. Kor mange måtar kan det gjerast på?", N + " · " + (N - 1), String(N * (N - 1)), num(N * (N - 1)), String(N * (N - 1)), "Leiar: " + N + " val. Nestleiar: " + (N - 1) + " val att.");
  });
  S("sanns.forventa", "sanns", "Forventa tal og relativ frekvens", function () {
    var t = R(1, 2);
    if (t === 1) { var N = 6 * R(10, 100); return mk("Du kastar ein terning " + N + " gonger. Kor mange seksarar kan du forvente?", fr(1, 6) + " · " + N, String(N / 6), num(N / 6), String(N / 6), "Forventa tal = sannsyn · tal på forsøk."); }
    var N2 = pick([200, 250, 400, 500]), k = R(Math.round(N2 * 0.2), Math.round(N2 * 0.7)), p = k / N2 * 100;
    return mk("Ein tegnestift landa med spissen opp " + k + " av " + N2 + " gonger. Estimer sannsynet for spissen opp, i prosent.", fr(k, N2) + " · 100 %", nr(p, 1) + " %", approx(p, 1), ty(r1(p)), "Relativ frekvens: " + k + " : " + N2 + " = " + nr(k / N2, 2) + ".");
  });

  /* ================================================================ ØKONOMI */
  S("oko.rente", "oko", "Rente og sparing", function () {
    var t = R(1, 3), K = pick([5000, 8000, 10000, 15000, 20000, 25000, 50000]), p = pick([2, 2.5, 3, 3.5, 4, 4.5, 5]);
    if (t === 1) { var r = K * p / 100; return mk("Du har " + nk(K) + " kr på ein sparekonto med " + n(p) + " % rente per år. Kor mykje rente får du etter eitt år?", nk(K) + " · " + n(p / 100), nk(r) + " kr", num(r), ty(r), n(p) + " % av " + nk(K) + " = " + nk(r) + "."); }
    if (t === 2) { var m = pick([3, 4, 6, 8, 9]), r2v = K * p / 100 * m / 12; return mk("Du set inn " + nk(K) + " kr med " + n(p) + " % årleg rente. Kor mykje rente får du for " + m + " månader?", nk(K) + " · " + n(p / 100) + " · " + fr(m, 12), nk(r2(r2v)) + " kr", approx(r2v, 2), ty(r2(r2v)), "Årsrente " + nk(K * p / 100) + " kr. " + m + " av 12 månader: " + nk(r2(r2v)) + " kr."); }
    var y = R(2, 10), v = Math.round(K * Math.pow(1 + p / 100, y));
    return mk("Du set inn " + nk(K) + " kr med " + n(p) + " % rente per år, og lèt pengane stå. Kor mykje har du etter " + y + " år? Rund av til heile kroner.", nk(K) + " · " + sup(n(1 + p / 100), y), nk(v) + " kr", num(v, { tol: 1.5 / v }), String(v), "Renters rente: vekstfaktor " + n(1 + p / 100) + " opphøgd i " + y + ".", { w: [[K * (1 + p * y / 100), "Renta blir rekna av det nye beløpet kvart år (renters rente)."]] });
  }, { kalk: true });
  S("oko.lan", "oko", "Lån", function () {
    var t = R(1, 3);
    if (t === 3) { var ch = choice(["Annuitetslån", "Serielån"], 0), ch2 = Math.random() < 0.5; if (ch2) return mk("Kva for låneform har like store terminbeløp heile tida?", "Annuitetslån  eller  serielån", ch.a, ch.c, ch.ty, "Annuitetslån: like terminbeløp. Serielån: like avdrag, så terminbeløpet minkar."); var c2 = choice(["Annuitetslån", "Serielån"], 1); return mk("Kva for låneform har like store avdrag, slik at terminbeløpet blir mindre for kvar gong?", "Annuitetslån  eller  serielån", c2.a, c2.c, c2.ty, "Serielån har like store avdrag. Renta minkar etter kvart som gjelda minkar."); }
    var L = pick([100000, 200000, 300000, 400000, 600000, 1200000]), yrs = pick([5, 10, 20, 25]), p = pick([4, 5, 6]), avd = L / yrs;
    if (t === 1) { var first = avd + L * p / 100; return mk("Du tek opp eit serielån på " + nk(L) + " kr som skal betalast ned med årlege avdrag over " + yrs + " år. Renta er " + p + " %. Kva blir det første terminbeløpet (avdrag + rente)?", fr(nk(L), yrs) + " + " + nk(L) + " · " + n(p / 100), nk(first) + " kr", num(first), String(first), "Avdrag: " + nk(avd) + " kr. Rente første år: " + nk(L * p / 100) + " kr. Sum: " + nk(first) + " kr.", { w: [[avd, "Det er berre avdraget. Legg til renta."], [L * p / 100, "Det er berre renta. Legg til avdraget."]] }); }
    var k = R(1, yrs - 1), rest = L - k * avd; return mk("Eit serielån på " + nk(L) + " kr skal betalast ned med like store årlege avdrag over " + yrs + " år. Kor stor er restgjelda etter " + k + " år?", nk(L) + " − " + k + " · " + fr(nk(L), yrs), nk(rest) + " kr", num(rest), String(rest), "Avdrag " + nk(avd) + " kr per år. Etter " + k + " år er " + nk(k * avd) + " kr betalt.");
  });
  S("oko.mva", "oko", "Meirverdiavgift (mva)", function () {
    var t = R(1, 3), u = 8 * R(5, 200);
    if (t === 1) return mk("Ein vare kostar " + nk(u) + " kr utan mva. Mva er 25 %. Kva kostar vara med mva?", nk(u) + " · 1,25", nk(u * 1.25) + " kr", num(u * 1.25), String(u * 1.25), "Pris med mva = pris utan mva · 1,25.");
    if (t === 2) return mk("Ein vare kostar " + nk(u * 1.25) + " kr med 25 % mva. Kva kostar vara utan mva?", nk(u * 1.25) + " : 1,25", nk(u) + " kr", num(u), String(u), "Del på vekstfaktoren 1,25.", { w: [[u * 1.25 * 0.75, "Du kan ikkje trekkje frå 25 % av prisen med mva. Prisen med mva er 125 %, så del på 1,25."]] });
    return mk("Ein vare kostar " + nk(u * 1.25) + " kr med 25 % mva. Kor mykje av prisen er mva?", nk(u * 1.25) + " − " + nk(u * 1.25) + " : 1,25", nk(u * 0.25) + " kr", num(u * 0.25), String(u * 0.25), "Pris utan mva: " + nk(u) + " kr. Mva: " + nk(u * 0.25) + " kr.", { w: [[u * 1.25 * 0.25, "Mva er 25 % av prisen utan mva, ikkje av prisen med mva."]] });
  });
  S("oko.lonn", "oko", "Lønn og skatt", function () {
    var t = R(1, 3), tl = pick([150, 160, 175, 180, 200, 220]);
    if (t === 1) { var h = R(5, 20), o = R(1, 6), b = h * tl + o * tl * 1.5; return mk("Timelønna er " + tl + " kr. Du arbeider " + h + " vanlege timar og " + o + " timar overtid med 50 % tillegg. Kva tener du?", h + " · " + tl + " + " + o + " · " + tl + " · 1,5", nk(b) + " kr", num(b), String(b), "Overtid: " + tl + " · 1,5 = " + tl * 1.5 + " kr per time."); }
    if (t === 2) { var B = 1000 * R(15, 45), s = pick([20, 25, 28, 30, 33, 35]), netto = B * (100 - s) / 100; return mk("Bruttolønna er " + nk(B) + " kr. Skattetrekket er " + s + " %. Kor mykje får du utbetalt?", nk(B) + " · " + n(1 - s / 100), nk(netto) + " kr", num(netto), ty(netto), "Du får " + (100 - s) + " % av bruttolønna."); }
    var hr = R(10, 40), ink = hr * tl; return mk("Du tente " + nk(ink) + " kr på " + hr + " timar. Kva er timelønna?", fr(nk(ink), hr), tl + " kr", num(tl), String(tl), "Del inntekta på talet på timar.");
  });
  S("oko.valuta", "oko", "Valuta", function () {
    var V0 = pick([["euro", 11.5], ["euro", 11.8], ["dollar", 10.5], ["dollar", 10.8], ["svenske kroner", 0.98], ["britiske pund", 13.5]]), t = R(1, 2);
    if (t === 1) { var a = pick([20, 50, 80, 120, 200, 350]), nok = a * V0[1]; return mk("1 " + (V0[0] === "svenske kroner" ? "svensk krone" : V0[0] === "britiske pund" ? "britisk pund" : V0[0]) + " kostar " + n(V0[1]) + " norske kroner. Kva kostar " + a + " " + V0[0] + " i norske kroner?", a + " · " + n(V0[1]), nr(nok, 2) + " kr", num(nok), ty(r2(nok)), "Gong med kursen."); }
    var nk0 = pick([230, 460, 690, 1150, 2300, 5000]), f = nk0 / V0[1]; return mk("1 " + (V0[0] === "svenske kroner" ? "svensk krone" : V0[0] === "britiske pund" ? "britisk pund" : V0[0]) + " kostar " + n(V0[1]) + " norske kroner. Kor mange " + V0[0] + " får du for " + nk(nk0) + " norske kroner? Rund av til to desimalar.", nk(nk0) + " : " + n(V0[1]), nr(f, 2), approx(f, 2), ty(r2(f)), "Del på kursen.", { w: [[nk0 * V0[1], "Du skal gå frå norske kroner til utanlandsk valuta: del på kursen."]] });
  }, { kalk: true });
  S("oko.einingspris", "oko", "Pris per eining", function () {
    var a = pick([0.5, 0.75, 1, 1.5, 2]), b; do { b = pick([0.5, 0.75, 1, 1.5, 2, 3]); } while (b === a);
    var pa = R(15, 60) + pick([0, 0.9]), pb = R(15, 90) + pick([0, 0.9]), ua = pa / a, ub = pb / b; if (Math.abs(ua - ub) < 0.5) pb += 5, ub = pb / b;
    var ch = choice(["Pakke A", "Pakke B"], ua < ub ? 0 : 1);
    return mk("Pakke A: " + n(a) + " kg for " + n(pa) + " kr. Pakke B: " + n(b) + " kg for " + n(pb) + " kr. Kva pakke er billegast per kg?", "A: " + fr(n(pa), n(a)) + "   B: " + fr(n(pb), n(b)), ch.a, ch.c, ch.ty, "A: " + nr(ua, 2) + " kr/kg. B: " + nr(ub, 2) + " kr/kg.");
  });
  S("oko.budsjett", "oko", "Budsjett", function () {
    var inn, hus, mat, anna, att, t = R(1, 2); do { inn = 1000 * R(18, 40); hus = 1000 * R(6, 14); mat = 500 * R(6, 14); anna = 500 * R(4, 12); att = inn - hus - mat - anna; } while (att < 500);
    var tab = tbl(["Post", "Kr per månad"], [["Inntekt (netto)", nk(inn)], ["Husleige", nk(hus)], ["Mat", nk(mat)], ["Anna", nk(anna)]]);
    if (t === 1) return mk("Kor mykje har du att kvar månad etter utgiftene i budsjettet?", tab, nk(att) + " kr", num(att), String(att), nk(inn) + " − " + nk(hus) + " − " + nk(mat) + " − " + nk(anna) + " = " + nk(att) + ".");
    var p = hus / inn * 100; return mk("Kor mange prosent av inntekta går til husleige? Rund av til éin desimal.", tab, nr(p, 1) + " %", approx(p, 1), ty(r1(p)), nk(hus) + " : " + nk(inn) + " · 100 % ≈ " + nr(p, 1) + " %.");
  });

  /* ================================================================ FORHOLD OG EININGAR */
  S("forh.del", "forh", "Dele i forhold", function () {
    var t = R(1, 2);
    if (t === 1) { var a = R(1, 5), b; do { b = R(1, 6); } while (b === a); var u = R(20, 200) * 5, T = (a + b) * u, who = R(0, 1); return mk("Ida og Ola skal dele " + nk(T) + " kr i forholdet " + a + " : " + b + ". Kor mykje får " + (who ? "Ola" : "Ida") + "?", a + " : " + b + ",  " + nk(T) + " kr", nk((who ? b : a) * u) + " kr", num((who ? b : a) * u), String((who ? b : a) * u), (a + b) + " delar. Éin del: " + nk(T) + " : " + (a + b) + " = " + nk(u) + ". " + (who ? "Ola: " + b : "Ida: " + a) + ((who ? b : a) === 1 ? " del." : " delar.")); }
    var p = R(1, 3), q = R(1, 4), r = R(1, 5), u2 = R(2, 30) * 10, T2 = (p + q + r) * u2; return mk("Tre personar deler " + nk(T2) + " kr i forholdet " + p + " : " + q + " : " + r + ". Kor mykje får den som får mest?", p + " : " + q + " : " + r, nk(Math.max(p, q, r) * u2) + " kr", num(Math.max(p, q, r) * u2), String(Math.max(p, q, r) * u2), (p + q + r) + " delar à " + nk(u2) + " kr.");
  });
  S("forh.fart", "forh", "Fart, tid og strekning", function () {
    var t = R(1, 4);
    if (t === 1) { var v = pick([5, 10, 15, 20, 25, 30]); return mk("Gjer om til km/t.", v + " m/s", n(v * 3.6) + " km/t", num(v * 3.6), ty(v * 3.6), "1 m/s = 3,6 km/t (3600 s per time, 1000 m per km).", { w: [[v / 3.6, "Gong med 3,6 når du går frå m/s til km/t."]] }); }
    if (t === 2) { var k = pick([18, 36, 54, 72, 90, 108]); return mk("Gjer om til m/s.", k + " km/t", n(k / 3.6) + " m/s", num(k / 3.6), ty(k / 3.6), "Del på 3,6."); }
    if (t === 3) { var vv = pick([40, 50, 60, 70, 80, 90]), mins = pick([15, 20, 30, 45, 90, 105]), s = vv * mins / 60; return mk("Ein bil køyrer i " + vv + " km/t i " + mins + " minutt. Kor langt kjem bilen?", vv + " km/t · " + fr(mins, 60) + " h", n(s) + " km", num(s), ty(s), mins + " min = " + n(mins / 60) + " h. " + vv + " · " + n(mins / 60) + " = " + n(s) + ".", { w: [[vv * mins, "Gjer minutt om til timar før du gongar."]] }); }
    var dist = pick([12, 15, 18, 24, 30, 45]), sp = pick([12, 15, 18, 20, 30, 36]), tm = dist / sp * 60; return mk("Kor mange minutt bruker du på " + dist + " km dersom du held " + sp + " km/t?", fr(dist, sp) + " h", n(tm) + " min", num(tm), ty(tm), "t = s / v = " + n(dist / sp) + " h = " + n(tm) + " min.");
  });
  S("forh.tempo", "forh", "Tempo og fart", function () {
    var P = pick([[3, 0, 20], [3, 45, 16], [4, 0, 15], [5, 0, 12], [6, 0, 10], [7, 30, 8], [4, 30, 13.33], [5, 30, 10.91], [3, 20, 18]]), t = R(1, 2), minF = P[0] + P[1] / 60, kmh = 60 / minF;
    if (t === 1) return mk("Du spring med tempo " + P[0] + ":" + ("0" + P[1]).slice(-2) + " min/km. Kva er farten i km/t? Rund av til to desimalar.", fr(60, nr(minF, 2)), nr(kmh, 2) + " km/t", approx(kmh, 2), ty(r2(kmh)), P[0] + " min " + P[1] + " s = " + nr(minF, 2) + " min. 60 : " + nr(minF, 2) + " ≈ " + nr(kmh, 2) + " km/t.", { w: [[minF, "Det er tempoet. Fart i km/t er 60 delt på tempoet i minutt."]] });
    var km = pick([5, 10, 21.1]), tot = minF * km; return mk("Kor lang tid bruker du på " + n(km) + " km med tempo " + P[0] + ":" + ("0" + P[1]).slice(-2) + " min/km? Svar i minutt, rund av til éin desimal.", n(km) + " · " + nr(minF, 2) + " min", nr(tot, 1) + " min", approx(tot, 1), ty(r1(tot)), "Tempo gonger distanse.");
  });
  S("forh.tettleik", "forh", "Tettleik og samansette einingar", function () {
    var M = pick([["gull", 19.3], ["jern", 7.9], ["aluminium", 2.7], ["is", 0.92], ["kopar", 8.9]]), v = R(2, 25), t = R(1, 2);
    if (t === 1) return mk(M[0][0].toUpperCase() + M[0].slice(1) + " har tettleik " + n(M[1]) + " g/cm³. Kor mykje veg " + v + " cm³ " + M[0] + "?", n(M[1]) + " · " + v, nr(M[1] * v, 2) + " g", num(M[1] * v), ty(r2(M[1] * v)), "Masse = tettleik · volum.");
    var m = r1(M[1] * v); return mk("Ein klump " + M[0] + " veg " + n(m) + " g. Tettleiken er " + n(M[1]) + " g/cm³. Kva er volumet? Rund av til éin desimal.", fr(n(m), n(M[1])), nr(m / M[1], 1) + " cm³", approx(m / M[1], 1), ty(r1(m / M[1])), "Volum = masse : tettleik.");
  });
  S("forh.blanding", "forh", "Blandingsforhold", function () {
    var a = 1, b = R(3, 9), s = R(1, 6) / 2, t = R(1, 2);
    if (t === 1) return mk("Saft skal blandast med vatn i forholdet " + a + " : " + b + ". Du har " + n(s) + " L saft. Kor mykje vatn treng du?", "1 : " + b, n(s * b) + " L", num(s * b), ty(s * b), "Vatnet skal vere " + b + " gonger så mykje som safta.");
    var T = (a + b) * R(1, 4); return mk("Du skal lage " + T + " dL ferdig saft i forholdet 1 : " + b + " (saft : vatn). Kor mange dL saft treng du?", "1 + " + b + " = " + (1 + b) + " delar", n(T / (1 + b)) + " dL", num(T / (1 + b)), ty(T / (1 + b)), "Éin del av " + (1 + b) + ": " + T + " : " + (1 + b) + ".", { w: [[T / b, "Det er " + (1 + b) + " delar til saman, ikkje " + b + "."]] });
  });

  /* ================================================================ PROGRAMMERING */
  S("prog.var", "prog", "Variablar i Python", function () {
    var a = R(2, 9), b = R(2, 5), c = R(1, 9), d = R(1, 9), x = a * b - c + d;
    var code = "x = " + a + "\nx = x * " + b + " - " + c + "\nx = x + " + d + "\nprint(x)";
    return mk("Kva skriv programmet ut?", "", String(x), num(x), String(x), "x blir " + a + ", så " + (a * b - c) + ", så " + x + ".", { code: code, h: "Følg verdien av x linje for linje." });
  });
  S("prog.lokke", "prog", "Løkker i Python", function () {
    var t = R(1, 3);
    if (t === 1) { var a = R(1, 5), b = R(a + 3, 12), s = 0; for (var i = a; i < b; i++) s += i; return mk("Kva skriv programmet ut?", "", String(s), num(s), String(s), "range(" + a + ", " + b + ") gir " + a + " til og med " + (b - 1) + ". Summen er " + s + ".", { code: "s = 0\nfor i in range(" + a + ", " + b + "):\n    s = s + i\nprint(s)", w: [[s + b, "range(" + a + ", " + b + ") stoppar før " + b + "."]] }); }
    if (t === 2) { var N = R(10, 40), k = R(2, 7), c = Math.floor(N / k); return mk("Kva skriv programmet ut?", "", String(c), num(c), String(c), "Programmet tel tal frå 1 til " + N + " som er delelege med " + k + ": " + c + ".", { code: "n = 0\nfor i in range(1, " + (N + 1) + "):\n    if i % " + k + " == 0:\n        n = n + 1\nprint(n)", h: "i % k == 0 betyr at k går opp i i." }); }
    var st = R(1, 3), sp = R(2, 4), en = R(10, 25), s2 = 0, cnt = 0; for (var j = st; j < en; j += sp) { s2 += j; cnt++; } return mk("Kva skriv programmet ut?", "", String(s2), num(s2), String(s2), "i får verdiane " + (function () { var l = []; for (var q = st; q < en; q += sp) l.push(q); return l.join(", "); })() + ". Summen er " + s2 + ".", { code: "s = 0\nfor i in range(" + st + ", " + en + ", " + sp + "):\n    s = s + i\nprint(s)" });
  });
  S("prog.while", "prog", "While-løkker", function () {
    var x0 = R(1, 5), f = pick([2, 3]), N = R(30, 400), x = x0, k = 0; while (x < N) { x *= f; k++; } var wantK = Math.random() < 0.5;
    return mk("Kva skriv programmet ut?", "", String(wantK ? k : x), num(wantK ? k : x), String(wantK ? k : x), "x: " + (function () { var l = [x0], y = x0; while (y < N) { y *= f; l.push(y); } return l.join(" → "); })() + ". Løkka stoppar når x ≥ " + N + ".", { code: "x = " + x0 + "\nn = 0\nwhile x < " + N + ":\n    x = x * " + f + "\n    n = n + 1\nprint(" + (wantK ? "n" : "x") + ")" });
  });
  S("prog.if", "prog", "Vilkår (if/else)", function () {
    var lim = pick([12, 16, 18, 67]), age = R(lim - 6, lim + 6), p1 = pick([50, 60, 80, 100]), p2 = p1 * 2, k = R(2, 4), res = (age < lim ? p1 : p2) * k;
    return mk("Kva skriv programmet ut?", "", String(res), num(res), String(res), age + (age < lim ? " < " : " ≥ ") + lim + ", så pris = " + (age < lim ? p1 : p2) + ". " + (age < lim ? p1 : p2) + " · " + k + " = " + res + ".", { code: "alder = " + age + "\nif alder < " + lim + ":\n    pris = " + p1 + "\nelse:\n    pris = " + p2 + "\nprint(pris * " + k + ")" });
  });
  S("prog.funk", "prog", "Funksjonar i Python", function () {
    var a = R(1, 4), b = nz(-6, 9), k = nz(-4, 5), t = R(1, 2), r;
    if (t === 1) { r = a * k + b; return mk("Kva skriv programmet ut?", "", String(r), num(r), String(r), "f(" + k + ") = " + a + " · " + par(k) + sg(b) + " = " + r + ".", { code: "def f(x):\n    return " + a + " * x " + (b < 0 ? "- " + (-b) : "+ " + b) + "\n\nprint(f(" + k + "))" }); }
    r = k * k * a + b; return mk("Kva skriv programmet ut?", "", String(r), num(r), String(r), "x**2 betyr x². " + a + " · " + par(k) + "² " + sg(b) + " = " + r + ".", { code: "def g(x):\n    return " + a + " * x**2 " + (b < 0 ? "- " + (-b) : "+ " + b) + "\n\nprint(g(" + k + "))", w: [[a * 2 * k + b, "x**2 betyr x · x, ikkje 2 · x."]] });
  });
  S("prog.liste", "prog", "Lister og statistikk i Python", function () {
    var k = R(4, 7), d = data(k, 1, 20), t = R(1, 3), s = d.reduce(function (a, b) { return a + b; }, 0);
    if (t === 1) { d[k - 1] += (k - s % k) % k; s = d.reduce(function (a, b) { return a + b; }, 0); return mk("Kva skriv programmet ut? (Svar med eit tal.)", "", String(s / k), num(s / k), String(s / k), "sum = " + s + ", len = " + k + ". " + s + " / " + k + " = " + s / k + ".", { code: "tal = [" + d.join(", ") + "]\nprint(sum(tal) / len(tal))" }); }
    if (t === 2) { var mx = Math.max.apply(null, d), mn = Math.min.apply(null, d); return mk("Kva skriv programmet ut?", "", String(mx - mn), num(mx - mn), String(mx - mn), "max = " + mx + ", min = " + mn + ". Variasjonsbreidd " + (mx - mn) + ".", { code: "tal = [" + d.join(", ") + "]\nprint(max(tal) - min(tal))" }); }
    var idx = R(0, k - 1); return mk("Kva skriv programmet ut?", "", String(d[idx]), num(d[idx]), String(d[idx]), "Python tel frå 0. tal[" + idx + "] er element nummer " + (idx + 1) + ": " + d[idx] + ".", { code: "tal = [" + d.join(", ") + "]\nprint(tal[" + idx + "])" });
  });

  /* ================================================================ DEL 2-OPPGÅVER (prøvemodus) */
  var D2 = [
    function () { // sylinderforma tank
      var r = R(3, 8) / 10, h = R(8, 20) / 10, V = Math.PI * r * r * h, L = V * 1000, f = pick([20, 25, 40, 50]), tid = L / f;
      return { t: "Vasstank", ctx: "Ein sylinderforma vasstank har radius " + n(r) + " m og høgd " + n(h) + " m.", parts: [
        { q: "Finn volumet i m³. Rund av til to desimalar.", c: approx(V, 2), ty: ty(r2(V)), a: nr(V, 2) + " m³", how: "V = πr²h = π · " + n(r) + "² · " + n(h) + " ≈ " + nr(V, 2) + ".", p: 2 },
        { q: "Kor mange liter er det? Rund av til heile liter.", c: approx(L, 0), ty: String(Math.round(L)), a: nk(Math.round(L)) + " L", how: "1 m³ = 1000 L.", p: 1 },
        { q: "Tanken blir fylt med " + f + " liter per minutt. Kor mange minutt tek det? Rund av til heile minutt.", c: approx(tid, 0), ty: String(Math.round(tid)), a: Math.round(tid) + " min", how: nk(Math.round(L)) + " : " + f + " ≈ " + Math.round(tid) + ".", p: 1 }] };
    },
    function () { // sparing og lån
      var K = pick([20000, 30000, 50000]), p = pick([3, 4, 5]), y = R(3, 8), V = K * Math.pow(1 + p / 100, y);
      return { t: "Sparing", ctx: "Mia set inn " + nk(K) + " kr på ein konto med " + p + " % rente per år.", parts: [
        { q: "Kva er vekstfaktoren?", c: num(1 + p / 100, { nopct: true }), ty: ty(1 + p / 100), a: n(1 + p / 100), how: "1 + " + n(p / 100) + ".", p: 1 },
        { q: "Kor mykje har ho etter " + y + " år? Rund av til heile kroner.", c: num(V, { tol: 1.5 / V }), ty: String(Math.round(V)), a: nk(Math.round(V)) + " kr", how: nk(K) + " · " + n(1 + p / 100) + "^" + y + " ≈ " + nk(Math.round(V)) + ".", p: 2 },
        { q: "Kor mange heile år tek det før beløpet er over " + nk(K * 1.5) + " kr?", c: num(Math.ceil(Math.log(1.5) / Math.log(1 + p / 100))), ty: String(Math.ceil(Math.log(1.5) / Math.log(1 + p / 100))), a: Math.ceil(Math.log(1.5) / Math.log(1 + p / 100)) + " år", how: "Prøv deg fram: " + n(1 + p / 100) + "^n > 1,5 første gong når n = " + Math.ceil(Math.log(1.5) / Math.log(1 + p / 100)) + ".", p: 2 }] };
    },
    function () { // lineær modell frå tabell
      var a = pick([15, 20, 25, 30, 40]), b = pick([100, 150, 200, 250]), xs = [0, 2, 4, 6], T = R(7, 15);
      return { t: "Lineær modell", ctx: "Tabellen viser kostnaden for å leige ein båt i " + X + " timar." + tbl(["Timar", "0", "2", "4", "6"], [["Kostnad (kr)"].concat(xs.map(function (x) { return nk(a * x + b); }))]), parts: [
        { q: "Kva er stigingstalet, og kva betyr det?", c: num(a), ty: String(a), a: a + " kr per time", how: "Kostnaden aukar med " + 2 * a + " kr per 2 timar.", p: 1 },
        { q: "Skriv eit funksjonsuttrykk " + V("K") + "(" + X + ").", c: { t: "expr", v: a + "x+" + b }, ty: a + "x+" + b, a: V("K") + "(" + X + ") = " + a + X + " + " + b, how: "Startverdi " + b + " kr, stigingstal " + a + ".", p: 1 },
        { q: "Du har " + nk(a * T + b) + " kr. Kor mange timar kan du leige båten?", c: num(T), ty: String(T), a: T + " timar", how: a + "x + " + b + " = " + nk(a * T + b) + " gir x = " + T + ".", p: 2 }] };
    },
    function () { // statistikk frekvenstabell
      var fq = [R(1, 5), R(3, 8), R(4, 9), R(2, 6), R(1, 3)], v = [1, 2, 3, 4, 5], N = fq.reduce(function (a, b) { return a + b; }, 0), s = v.reduce(function (a, x, i) { return a + x * fq[i]; }, 0);
      var list = []; v.forEach(function (x, i) { for (var q = 0; q < fq[i]; q++) list.push(x); }); var med = N % 2 ? list[(N - 1) / 2] : (list[N / 2 - 1] + list[N / 2]) / 2, mx = fq.indexOf(Math.max.apply(null, fq));
      return { t: "Karakterar", ctx: "Tabellen viser karakterane i ein klasse." + tbl(["Karakter", "1", "2", "3", "4", "5"], [["Tal på elevar"].concat(fq)]), parts: [
        { q: "Kor mange elevar er det?", c: num(N), ty: String(N), a: String(N), how: "Summen av frekvensane.", p: 1 },
        { q: "Finn gjennomsnittskarakteren. Rund av til to desimalar.", c: approx(s / N, 2), ty: ty(r2(s / N)), a: nr(s / N, 2), how: "Sum " + s + " : " + N + ".", p: 2 },
        { q: "Finn medianen.", c: num(med), ty: ty(med), a: n(med), how: "Midtarste verdi når alle " + N + " karakterane er sorterte.", p: 1 },
        { q: "Kva er typetalet?", c: num(v[mx]), ty: String(v[mx]), a: String(v[mx]), how: "Karakteren med høgst frekvens.", p: 1 }] };
    },
    function () { // programmering
      var a = R(1, 3), N = R(5, 9), s = 0, last = 0; for (var i = 1; i <= N; i++) { s += a * i * i; } last = a * N * N;
      return { t: "Programmering", ctx: "Sjå på programmet:", code: "s = 0\nfor i in range(1, " + (N + 1) + "):\n    s = s + " + a + " * i**2\nprint(s)", parts: [
        { q: "Kor mange gonger blir løkka køyrd?", c: num(N), ty: String(N), a: String(N), how: "range(1, " + (N + 1) + ") gir 1, 2, …, " + N + ".", p: 1 },
        { q: "Kva blir lagt til i siste runde?", c: num(last), ty: String(last), a: String(last), how: a + " · " + N + "² = " + last + ".", p: 1 },
        { q: "Kva skriv programmet ut?", c: num(s), ty: String(s), a: String(s), how: "Summen av " + a + " · i² for i = 1 til " + N + ".", p: 2 }] };
    },
    function () { // kombinatorikk og sannsyn
      var g = R(3, 6), b = R(3, 6), T = g + b;
      return { t: "Lagtrekking", ctx: "I ei gruppe er det " + g + " jenter og " + b + " gutar. Det skal trekkjast to personar tilfeldig.", parts: [
        { q: "På kor mange måtar kan ein velje leiar og nestleiar (rekkjefølgja tel)?", c: num(T * (T - 1)), ty: String(T * (T - 1)), a: String(T * (T - 1)), how: T + " · " + (T - 1) + ".", p: 1 },
        { q: "Kva er sannsynet for at begge er jenter?", c: frac(g * (g - 1), T * (T - 1)), ty: fty(g * (g - 1), T * (T - 1)), a: frv(g * (g - 1), T * (T - 1)), how: fr(g, T) + " · " + fr(g - 1, T - 1) + ".", p: 2 },
        { q: "Kva er sannsynet for éi jente og éin gut?", c: frac(2 * g * b, T * (T - 1)), ty: fty(2 * g * b, T * (T - 1)), a: frv(2 * g * b, T * (T - 1)), how: "To rekkjefølgjer: 2 · " + fr(g, T) + " · " + fr(b, T - 1) + ".", p: 2 }] };
    },
    function () { // formlikskap og Pytagoras
      var tri = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]), k = pick([2, 3, 4]);
      return { t: "Rampe", ctx: "Ei rampe er " + tri[0] * k / 10 + " m høg og " + tri[1] * k / 10 + " m lang langs bakken. Rampa er ein rettvinkla trekant.", parts: [
        { q: "Kor lang er sjølve skråflata?", c: num(tri[2] * k / 10), ty: ty(tri[2] * k / 10), a: n(tri[2] * k / 10) + " m", how: "Pytagoras: √(" + n(tri[0] * k / 10) + "² + " + n(tri[1] * k / 10) + "²).", p: 2 },
        { q: "Ei formlik rampe er dobbelt så høg. Kor lang er ho langs bakken?", c: num(tri[1] * k / 5), ty: ty(tri[1] * k / 5), a: n(tri[1] * k / 5) + " m", how: "Alle lengder blir dobla.", p: 1 },
        { q: "Kor mange gonger større blir arealet av sideflata (trekanten)?", c: num(4), ty: "4", a: "4", how: "Arealet blir gonga med 2² = 4.", p: 1 }] };
    }
  ];

  /* ================================================================ tastatur for nye svartypar */
  function keys(c) {
    if (!c) return null;
    if (c.t === "prim") return ["·", "^", "²", "³"];
    if (c.t === "std") return [",", "·", "10", "^", "−"];
    if (c.t === "pow") return ["^", "−", "(", ")", "x", "a"];
    if (c.t === "fakt") return ["x", "²", "(", ")", "·", "−", "+"];
    if (c.t === "expr" && c.vars && !/^x?$/.test(c.vars) && c.vars !== "ab" && c.vars !== "R") {
      return c.vars.split("").concat(["π", "/", "(", ")", "·", "−", "+"]).filter(function (v, i, a) { return a.indexOf(v) === i; });
    }
    if (c.t === "expr" && c.vars === "ab") return ["a", "b", "²", "(", ")", "·", "−", "+"];
    return null;
  }

  /* ================================================================ kopling til haustoppgåvene */
  var CH_EMNE = { 1: "tal", 2: "tal", 3: "brok", 4: "brok", 5: "brok", 6: "forh", 7: "alg", 8: "likn", 9: "funk", 10: "geo", 12: "oko", 13: "alg", 14: "geo", 16: "oko" };
  function emneForTask(id) {
    var p = String(id).split("."), ch = +p[0], k = +p[1];
    if (ch === 11) return k <= 4 ? "stat" : "sanns";
    if (ch === 15) return k <= 3 ? "likn" : "sanns";
    return CH_EMNE[ch] || "tal";
  }

  var BY = {}; SK.forEach(function (s) { BY[s.id] = s; });
  window.__pensum = { skills: SK, byId: BY, emne: EMNE, emneById: EMNE_BY, emneForTask: emneForTask, d2: D2, keys: keys };
})();

(function () {
  "use strict";
  var P = 'fill="var(--pril)" stroke="var(--pri)" stroke-width="2"';
  var A = 'fill="var(--accl)" stroke="var(--acc)" stroke-width="2"';
  function t(x, y, s, size, extra) {
    extra = extra || "";
    var fill = /(^|\s)fill=/.test(extra) ? "" : 'fill="currentColor" ';
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 14) + '" ' + fill + 'font-family="inherit" ' + extra + '>' + s + '</text>';
  }
  function c(x, y, s, size, extra) { return t(x, y, s, size, 'text-anchor="middle" ' + (extra || "")); }
  function svg(w, h, body, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" role="img" aria-label="' + label + '">' + body + '</svg>';
  }
  function bar(x, y, w, h, parts, fills) {
    var s = "", pw = w / parts;
    for (var i = 0; i < parts; i++) {
      var f = fills[i] || "none";
      s += '<rect x="' + (x + i * pw) + '" y="' + y + '" width="' + pw + '" height="' + h + '" fill="' + f + '" stroke="var(--pri)" stroke-width="1.5"/>';
    }
    return s;
  }

  var F = {};

  /* 1 – Reknerekkjefølgje */
  F[1] = {
    cap: "Rekn ovanfrå og ned. I døme 3 kjem gonginga før plusset, difor blir svaret 13 og ikkje 25.",
    svg: (function () {
      var rows = [["Parentesar", "( )"], ["Potensar", "x²"], ["Gonging og deling", "·  :"], ["Pluss og minus", "+  −"]], s = "";
      rows.forEach(function (r, i) {
        var x = 10 + i * 22, y = 8 + i * 38;
        s += '<rect x="' + x + '" y="' + y + '" width="250" height="30" rx="9" ' + P + '/>';
        s += '<circle cx="' + (x + 17) + '" cy="' + (y + 15) + '" r="11" fill="var(--pri)"/>' + c(x + 17, y + 20, i + 1, 13, 'fill="var(--card)" font-weight="800"');
        s += t(x + 36, y + 20, r[0], 14, 'font-weight="600"') + t(x + 200, y + 20, r[1], 15, 'font-weight="700"');
      });
      s += t(16, 190, '3 + <tspan fill="var(--acc)" font-weight="800">2 · 5</tspan>  =  3 + <tspan fill="var(--acc)" font-weight="800">10</tspan>  =  13', 17);
      s += t(64, 210, "↑ først", 12, 'fill="var(--acc)"');
      return svg(340, 218, s, "Reknerekkjefølgje i fire steg");
    })()
  };

  /* 2 – Plassverdi */
  F[2] = {
    cap: "Skriv 0,7 som 0,70. Då har begge tala hundredelar, og du ser at 7 tidelar er meir enn 6 tidelar.",
    svg: (function () {
      var cols = [[10, 100, "Einarar"], [110, 30, ","], [140, 95, "Tidelar"], [235, 100, "Hundredelar"]], s = "";
      s += '<rect x="140" y="10" width="95" height="114" fill="var(--warnl)"/>';
      cols.forEach(function (k) { s += c(k[0] + k[1] / 2, 31, k[2], 13, 'font-weight="700"'); });
      s += '<path d="M10 42H335M10 83H335" stroke="var(--line)" stroke-width="1.5"/>';
      s += '<path d="M110 10V124M140 10V124M235 10V124" stroke="var(--line)" stroke-width="1.5"/>';
      s += '<rect x="10" y="10" width="325" height="114" rx="8" fill="none" stroke="var(--pri)" stroke-width="2"/>';
      var r1 = ["0", ",", "7", "0"], r2 = ["0", ",", "6", "8"];
      [r1, r2].forEach(function (r, j) {
        var y = 70 + j * 41;
        r.forEach(function (v, i) {
          var ex = (j === 0 && i === 3) ? 'fill="var(--acc)" font-weight="800"' : 'font-weight="600"';
          s += c(cols[i][0] + cols[i][1] / 2, y, v, 22, ex);
        });
      });
      s += t(240, 142, "← skriv på null", 12, 'fill="var(--acc)"');
      return svg(340, 150, s, "Plassverditabell for 0,70 og 0,68");
    })()
  };

  /* 4 – Felles nemnar */
  F[4] = {
    cap: "Halvdelar og tredjedelar er ulike store bitar. Del begge i sjettedelar, så kan du telje bitane saman.",
    svg: (function () {
      var x = 70, w = 250, h = 24, pr = "var(--pri)", ac = "var(--acc)", s = "";
      var rows = [
        ["1/2", 2, [pr]], ["1/3", 3, [ac]], "↓ del i sjettedelar (felles nemnar)",
        ["3/6", 6, [pr, pr, pr]], ["2/6", 6, [ac, ac]], "↓ legg saman bitane",
        ["5/6", 6, [pr, pr, pr, ac, ac]]];
      var y = 6;
      rows.forEach(function (r) {
        if (typeof r === "string") { s += t(x, y + 14, r, 12, 'fill="var(--mut)"'); y += 22; return; }
        s += t(10, y + 18, r[0], 17, 'font-weight="800"') + bar(x, y, w, h, r[1], r[2]); y += 32;
      });
      return svg(340, y + 2, s, "Brøkstavar som viser 1/2 + 1/3 = 5/6");
    })()
  };

  /* 5 – Prosent som del av heilskapen */
  F[5] = {
    cap: "Heile stripa er 100 %. Kvar tidel er 10 %, altså 35 kr når heilskapen er 350 kr. To tidelar blir 20 % = 70 kr.",
    svg: (function () {
      var x = 20, w = 300, s = "", seg = w / 10, fills = ["var(--acc)", "var(--acc)"];
      s += bar(x, 50, w, 34, 10, fills);
      s += t(x, 42, "0 kr", 12) + t(x + w, 42, "350 kr", 12, 'text-anchor="end"');
      s += c(x + seg / 2, 72, "35", 12, 'fill="var(--card)" font-weight="700"') + c(x + seg * 1.5, 72, "35", 12, 'fill="var(--card)" font-weight="700"');
      s += t(x, 102, "0 %", 12) + t(x + w, 102, "100 %", 12, 'text-anchor="end"');
      s += '<path d="M' + x + ' 128v8h' + (2 * seg) + 'v-8" fill="none" stroke="var(--acc)" stroke-width="2"/>';
      s += t(x, 154, "20 % av 350 kr = 70 kr", 14, 'fill="var(--acc)" font-weight="800"');
      s += '<path d="M' + x + ' 22v-8h' + (2 * seg) + 'v8" fill="none" stroke="var(--acc)" stroke-width="2"/>' + t(x + 2 * seg + 6, 20, "70 kr", 12, 'fill="var(--acc)" font-weight="700"');
      return svg(340, 162, s, "Prosentstripe for 20 prosent av 350 kroner");
    })()
  };

  /* 6 – Forholdsboksar og fartstrekant */
  F[6] = {
    cap: "Til venstre: 3 : 2 betyr fem like delar til saman. Til høgre: dekk til det du skal finne. s står over streken, v og t står ved sida av kvarandre.",
    svg: (function () {
      var s = c(80, 18, "Forhold 3 : 2", 14, 'font-weight="800"');
      for (var i = 0; i < 5; i++) {
        var j = i < 3;
        s += '<rect x="' + (2 + i * 32) + '" y="34" width="28" height="28" rx="5" ' + (j ? P : A) + '/>' + c(16 + i * 32, 53, j ? "J" : "G", 13, 'font-weight="700"');
      }
      s += '<path d="M2 72v6h156v-6" fill="none" stroke="var(--mut)" stroke-width="1.5"/>' + c(80, 96, "5 like delar", 13) + c(80, 113, "= heile gruppa", 13);
      s += c(262, 18, "Fart", 14, 'font-weight="800"');
      s += '<path d="M262 30L195 150H329Z" ' + P + ' stroke-linejoin="round"/><path d="M228 92H296M262 92V150" stroke="var(--pri)" stroke-width="2"/>';
      s += c(262, 80, "s", 20, 'font-weight="800"') + c(242, 133, "v", 20, 'font-weight="800"') + c(282, 133, "t", 20, 'font-weight="800"');
      s += c(262, 172, "s = v · t", 13, 'font-weight="700"');
      s += c(228, 191, "v = s / t", 13, 'font-weight="700"') + c(298, 191, "t = s / v", 13, 'font-weight="700"');
      s += c(255, 211, "Tid i timar: 30 min = 0,5 t", 11, 'fill="var(--mut)"');
      return svg(340, 218, s, "Forholdsboksar og fartstrekant");
    })()
  };

  /* 7 – Distributiv lov som areal */
  F[7] = {
    cap: "Talet framfor parentesen gongar heile breidda, både x-delen og tal-delen. Difor blir 2(x + 3) = 2x + 6 og ikkje 2x + 3.",
    svg: (function () {
      var s = "", X = 140, U = 30;
      s += c(40 + X / 2, 20, "x", 16, 'font-weight="800"') + c(40 + X + 1.5 * U, 20, "3", 16, 'font-weight="800"');
      s += t(14, 66, "2", 16, 'font-weight="800"');
      for (var r = 0; r < 2; r++) {
        s += '<rect x="40" y="' + (30 + r * U) + '" width="' + X + '" height="' + U + '" ' + P + '/>' + c(40 + X / 2, 50 + r * U, "x", 14);
        for (var k = 0; k < 3; k++) s += '<rect x="' + (40 + X + k * U) + '" y="' + (30 + r * U) + '" width="' + U + '" height="' + U + '" ' + A + '/>' + c(55 + X + k * U, 50 + r * U, "1", 12);
      }
      s += c(40 + X / 2, 112, "2 · x = 2x", 14, 'fill="var(--pri)" font-weight="700"') + c(40 + X + 1.5 * U, 112, "2 · 3 = 6", 14, 'fill="var(--acc)" font-weight="700"');
      s += c(170, 144, "2(x + 3) = 2x + 6", 18, 'font-weight="800"');
      return svg(340, 152, s, "Areal som viser at 2(x+3) er 2x+6");
    })()
  };

  /* 8 – Likning som vekt */
  F[8] = {
    cap: "Vekta er i balanse. Fjernar du tre einarar på den eine sida, må du fjerne tre på den andre òg. Del så begge sider på 2.",
    svg: (function () {
      var s = '<path d="M30 96H310" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><path d="M170 98L154 128H186Z" fill="var(--mut)"/>';
      s += '<rect x="36" y="62" width="32" height="32" rx="5" ' + P + '/>' + c(52, 84, "x", 15, 'font-weight="800"');
      s += '<rect x="72" y="62" width="32" height="32" rx="5" ' + P + '/>' + c(88, 84, "x", 15, 'font-weight="800"');
      for (var i = 0; i < 3; i++) s += '<circle cx="' + (120 + i * 20) + '" cy="85" r="9" ' + A + '/>' + c(120 + i * 20, 89, "1", 11);
      s += '<rect x="224" y="54" width="70" height="40" rx="6" ' + A + '/>' + c(259, 80, "15", 17, 'font-weight="800"');
      s += c(170, 22, "2x + 3 = 15", 17, 'font-weight="800"');
      var st = [["2x = 12", "−3 på begge sider"], ["x = 6", ":2 på begge sider"]];
      st.forEach(function (v, k) {
        var y = 160 + k * 26;
        s += t(40, y, v[0], 15, 'font-weight="700"');
        if (v[1]) s += t(150, y, v[1], 13, 'fill="var(--acc)"');
      });
      s += t(40, 214, "Kontroll: 2 · 6 + 3 = 15 ✓", 13, 'fill="var(--ok)" font-weight="700"');
      return svg(340, 222, s, "Vekt som viser likninga 2x + 3 = 15");
    })()
  };

  /* 10 – Omkrins, areal, volum */
  F[10] = {
    cap: "Omkrins er ei lengd (cm), areal er ei flate av ruter (cm²), og volum er eit rom av kubar (cm³). Eininga fortel kva du har rekna ut.",
    svg: (function () {
      var s = "";
      s += c(57, 20, "Omkrins", 14, 'font-weight="800"') + '<rect x="17" y="40" width="80" height="48" fill="none" stroke="var(--acc)" stroke-width="5" stroke-dasharray="1 0"/>';
      s += c(57, 112, "lengda rundt", 12) + c(57, 130, "cm", 14, 'font-weight="800" fill="var(--acc)"');
      s += c(170, 20, "Areal", 14, 'font-weight="800"') + '<rect x="130" y="40" width="80" height="48" fill="var(--pril)" stroke="var(--pri)" stroke-width="2"/>';
      for (var i = 1; i < 5; i++) s += '<path d="M' + (130 + i * 16) + ' 40V88" stroke="var(--pri)" stroke-width="1"/>';
      for (var j = 1; j < 3; j++) s += '<path d="M130 ' + (40 + j * 16) + 'H210" stroke="var(--pri)" stroke-width="1"/>';
      s += c(170, 112, "ruter inni", 12) + c(170, 130, "cm²", 14, 'font-weight="800" fill="var(--pri)"');
      s += c(283, 20, "Volum", 14, 'font-weight="800"');
      var x = 250, y = 50, a = 48, d = 16;
      s += '<path d="M' + x + ' ' + y + 'l' + d + ' -' + d + 'h' + a + 'l-' + d + ' ' + d + 'z" fill="var(--accl)" stroke="var(--pri)" stroke-width="2"/>';
      s += '<path d="M' + (x + a) + ' ' + y + 'l' + d + ' -' + d + 'v' + a + 'l-' + d + ' ' + d + 'z" fill="var(--pril)" stroke="var(--pri)" stroke-width="2"/>';
      s += '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + a + '" fill="var(--card)" stroke="var(--pri)" stroke-width="2"/>';
      for (var k = 1; k < 3; k++) s += '<path d="M' + (x + k * 16) + ' ' + y + 'v' + a + 'M' + x + ' ' + (y + k * 16) + 'h' + a + '" stroke="var(--pri)" stroke-width="1"/>';
      s += c(283, 122, "kubar inni", 12) + c(283, 140, "cm³", 14, 'font-weight="800" fill="var(--pri)"');
      return svg(340, 146, s, "Omkrins, areal og volum");
    })()
  };

  /* 11 – Sentralmål på ei tallinje */
  F[11] = {
    cap: "Dataa 2, 3, 3 og 8. Medianen og typetalet er 3. Gjennomsnittet er 4, der tallinja ville balansert. Den store verdien 8 dreg gjennomsnittet opp.",
    svg: (function () {
      var X = function (v) { return 24 + v * 32; }, s = "";
      s += '<path d="M' + X(2) + ' 34v-8H' + X(8) + 'v8" fill="none" stroke="var(--mut)" stroke-width="1.5"/>' + c(X(5), 20, "variasjonsbreidd 8 − 2 = 6", 12, 'fill="var(--mut)"');
      s += '<path d="M14 120H326" stroke="currentColor" stroke-width="2"/>';
      for (var v = 0; v <= 9; v++) s += '<path d="M' + X(v) + ' 115v10" stroke="currentColor"/>' + c(X(v), 150, v, 12);
      [[2, 0], [3, 0], [3, 1], [8, 0]].forEach(function (d) { s += '<circle cx="' + X(d[0]) + '" cy="' + (106 - d[1] * 20) + '" r="9" fill="var(--pri)"/>'; });
      s += '<path d="M' + X(3) + ' 48V70" stroke="var(--pri)" stroke-width="2" marker-end=""/>' + t(X(3) - 30, 46, "median og typetal = 3", 12, 'fill="var(--pri)" font-weight="700"');
      s += '<path d="M' + X(3) + ' 72l-5 -8h10z" fill="var(--pri)"/>';
      s += '<path d="M' + X(4) + ' 122l-9 15h18z" fill="var(--acc)"/>' + c(X(4) + 4, 170, "gjennomsnitt = 4 (balansepunktet)", 12, 'fill="var(--acc)" font-weight="700"');
      return svg(340, 178, s, "Prikkdiagram med median, typetal og gjennomsnitt");
    })()
  };

  /* 12 – Vekstfaktor: ny verdi blir nytt grunnlag */
  F[12] = {
    cap: "Nedgangen på 10 % blir rekna av 1100 kr, ikkje av 1000 kr. Difor endar du på 990 kr og ikkje tilbake på 1000 kr.",
    svg: (function () {
      var base = 206, k = 0.12, s = "", B = [[30, 1000, "Start"], [140, 1100, "+10 %"], [250, 990, "−10 %"]];
      s += '<path d="M20 ' + (base - 1000 * k) + 'H320" stroke="var(--mut)" stroke-dasharray="5 4"/>';
      B.forEach(function (b, i) {
        var h = b[1] * k;
        s += '<rect x="' + b[0] + '" y="' + (base - h) + '" width="60" height="' + h + '" rx="4" ' + (i === 1 ? A : P) + '/>';
        s += c(b[0] + 30, base - h - 7, b[1] + " kr", 13, 'font-weight="800"') + c(b[0] + 30, base + 18, b[2], 12);
      });
      s += '<path d="M66 50Q115 30 164 50" fill="none" stroke="var(--acc)" stroke-width="2"/>' + c(115, 18, "· 1,10", 13, 'fill="var(--acc)" font-weight="800"') + c(115, 33, "+100 kr", 11, 'fill="var(--acc)"');
      s += '<path d="M176 50Q225 30 274 50" fill="none" stroke="var(--pri)" stroke-width="2"/>' + c(225, 18, "· 0,90", 13, 'fill="var(--pri)" font-weight="800"') + c(225, 33, "−110 kr", 11, 'fill="var(--pri)"');
      s += c(170, 248, "1000 · 1,10 · 0,90 = 990", 14, 'font-weight="800"');
      return svg(340, 256, s, "Søyler som viser 10 prosent opp og 10 prosent ned");
    })()
  };

  /* 15 – Sannsynstre utan tilbakelegging */
  F[15] = {
    cap: "Eit døme med 3 svarte og 4 kvite kuler, der du trekkjer to utan å leggje tilbake. Etter første trekk er det éi kule mindre i eska, og difor endrar nemnaren seg frå 7 til 6. Gong brøkane langs greina.",
    svg: (function () {
      var s = "", hi = 'stroke="var(--acc)" stroke-width="3.5"', no = 'stroke="var(--mut)" stroke-width="1.5"';
      function node(x, y, black) { return '<circle cx="' + x + '" cy="' + y + '" r="12" fill="' + (black ? "#16232a" : "#ffffff") + '" stroke="' + (black ? "#7d8f97" : "#16232a") + '" stroke-width="2"/>' + (black === 2 ? "" : c(x, y + 4, black ? "S" : "K", 11, 'font-weight="800" fill="' + (black ? "#ffffff" : "#16232a") + '"')); }
      var R = [24, 104], L1 = [[130, 54, 1, "3/7"], [130, 154, 0, "4/7"]];
      var L2 = [[[250, 24, 1, "2/6"], [250, 84, 0, "4/6"]], [[250, 124, 1, "3/6"], [250, 184, 0, "3/6"]]];
      L1.forEach(function (a, i) {
        s += '<path d="M' + R[0] + ' ' + R[1] + 'L' + a[0] + ' ' + a[1] + '" ' + (i === 0 ? hi : no) + '/>';
        s += c((R[0] + a[0]) / 2 - 4, (R[1] + a[1]) / 2 + (i ? 18 : -8), a[3], 14, 'font-weight="800"' + (i === 0 ? ' fill="var(--acc)"' : ""));
        L2[i].forEach(function (b, j) {
          var h = i === 0 && j === 0;
          s += '<path d="M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1] + '" ' + (h ? hi : no) + '/>';
          s += c((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (j ? 16 : -6), b[3], 13, 'font-weight="700"' + (h ? ' fill="var(--acc)"' : ""));
        });
      });
      s += '<circle cx="' + R[0] + '" cy="' + R[1] + '" r="12" fill="var(--pril)" stroke="var(--pri)" stroke-width="2"/>';
      L1.forEach(function (a) { s += node(a[0], a[1], a[2]); });
      L2.forEach(function (g) { g.forEach(function (b) { s += node(b[0], b[1], b[2]); }); });
      s += t(4, 196, "S = svart kule   K = kvit kule", 11, 'fill="var(--mut)"') + t(268, 20, "svart, svart", 11, 'font-weight="700" fill="var(--acc)"') + t(268, 34, "3/7 · 2/6", 12, 'font-weight="800" fill="var(--acc)"');
      return svg(340, 200, s, "Sannsynstre for to trekk utan tilbakelegging");
    })()
  };

  window.MXFIG = F;
})();
