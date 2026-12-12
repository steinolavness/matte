/* Figurar til «Lær»-fana i «Matematikk som gir meining».
 * Kvar figur viser idéen i «Kort forklart» eller døma, ikkje svaret på ei oppgåve.
 * Kapittel 3, 9, 13, 14 og 16 har allereie interaktive figurar, og får ikkje fleire.
 * Fila blir lasta inn av sw.js og legg seg inn i appen utan å endre index.html. */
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

  var CSS = ".figx .fig svg{width:100%;max-width:420px;height:auto;overflow:visible}.figx .fig{margin:4px 0 2px}";
  function addCss() {
    if (document.getElementById("figx-css")) return;
    var st = document.createElement("style"); st.id = "figx-css"; st.textContent = CSS; document.head.appendChild(st);
  }

  var app = document.getElementById("app");
  if (!app) return;
  function chapterNo() {
    var s = app.querySelector(".top .sub"); if (!s) return 0;
    var m = /Kapittel\s+(\d+)/.exec(s.textContent); return m ? +m[1] : 0;
  }
  function run() {
    var n = chapterNo(); if (!n || !F[n]) return;
    var on = app.querySelector(".tabs button.on");
    if (!on || on.getAttribute("data-tab") !== "learn") return;
    if (app.querySelector(".figx")) return;
    var hs = app.querySelectorAll(".card h2"), card = null;
    for (var i = 0; i < hs.length; i++) if (hs[i].textContent.trim() === "Kort forklart") { card = hs[i].parentNode; break; }
    if (!card) return;
    addCss();
    card.insertAdjacentHTML("afterend", '<div class="card figx"><h2>Sjå det for deg</h2><div class="fig">' + F[n].svg + '</div><p class="small mut">' + F[n].cap + '</p></div>');
  }
  new MutationObserver(run).observe(app, { childList: true, subtree: true });
  run();
})();
