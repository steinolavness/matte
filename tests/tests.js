// SPDX-License-Identifier: MIT
// Innhald: tests/rammeverk.js, tests/t_retting.js (110 kantilfelle), gullstandard (204 typar, éin hash per type over 50 frø), t_profil, t_dato, t_migrering, t_lagring, t_kopi, t_namn, t_personvern, t_juridisk, t_pwa, t_trinn, t_v8e (v8.0 E: sveipemotor, statisk)
// Køyr: node tests/tests.js   (helst med TZ=Europe/Oslo for dato-testane)   ·   node tests/tests.js kapasitet
// ===== MODUL: tests/tests.js =====
import {lagMedFro, OPPGAVETYPAR} from '../js/motor.js';
import * as M from '../js/motor.js';
import {lagRng, brukRng, tilf, fmtTal, fmtKr, fmtProsent, fmtSannsyn, avrund, fmtUttrykk} from '../js/kjerne.js';
import {rett, normaliser, tolk, rekn, verdi, reinTal} from '../js/kjerne.js';
import * as T from '../js/tilstand.js';
import * as L from '../js/lareplan.js';
import * as X from '../js/tekst.js';
import * as C from '../js/config.js';
import * as KJ from '../js/kjerne.js';
const N = v => ({t:'num',v:String(v)});
export const KANTILFELLE = [

  [N(5), "5", true, "heiltal"], [N(5), " 5 ", true, "mellomrom"], [N(-13), "−13", true, "unicode-minus"], [N(-13), "-13", true, "vanleg minus"], [N(-13), "– 13", true, "tankestrek og mellomrom"],
  [N(-13), "13", false, "manglar minus"], [N(2.5), "2,5", true, "desimalkomma"], [N(2.5), "2.5", true, "desimalpunktum"], [N(2.5), "2,50", true, "ekstra null"], [N(2.5), "5/2", true, "brøk som tal"],
  [N(2.5), "2 1/2", true, "blanda tal"], [N(-2.5), "-2 1/2", true, "negativt blanda tal"], [N(0.75), ",75", false, "berre komma framme"], [N(0.75), "0,75", true, "null framme"], [N(0.75), ".75", true, "punktum framme"],
  [N(12), "12 kr", true, "eining kr"], [N(12), "kr 12", true, "eining framme"], [N(12), "12kr", true, "eining utan mellomrom"], [N(12), "12 cm²", true, "eining cm²"], [N(12), "12 m³", true, "eining m³"],
  [N(12), "12 km/t", true, "eining km/t"], [N(12), "12 min", true, "eining min"], [N(12), "12 %", true, "prosent"], [N(12), "12%", true, "prosent utan mellomrom"], [N(12), "12 prosentpoeng", true, "prosentpoeng"],
  [N(12), "12°", true, "gradeteikn"], [N(12), "12 grader", true, "grader"], [N(12), "12 L", true, "liter"], [N(12), "x = 12", true, "x = framme"], [N(12), "y=12", true, "y= framme"],
  [N(1000), "1 000", true, "mellomrom som tusenskilje"], [N(1000), "1000", true, "utan tusenskilje"], [N(12), "", false, "tomt svar"], [N(12), "tolv", false, "ord"], [N(12), "1 2", true, "mellomrom mellom siffer blir ignorert"],
  [{ t: "num", v: "0.15", nopct: true }, "15 %", false, "prosent når desimaltal blir kravd"], [{ t: "num", v: "0.15", nopct: true }, "0,15", true, "desimaltal"], [{ t: "num", v: "0.25", nofrac: true }, "1/4", false, "brøk når desimaltal blir kravd"],
  [{ t: "num", v: "16*pi", tol: 0.02 }, "16π", true, "π-teikn"], [{ t: "num", v: "16*pi", tol: 0.02 }, "16pi", true, "skrive pi"], [{ t: "num", v: "16*pi", tol: 0.02 }, "16 · π", true, "gongeprikk"], [{ t: "num", v: "16*pi", tol: 0.02 }, "50,27", true, "avrunda verdi"],
  [{ t: "num", v: "3.14159", tol: 0.02 }, "3,14", true, "toleranse"], [{ t: "num", v: "100", tol: 0.001 }, "100,2", false, "utanfor toleranse"],
  [{ t: "frac", v: "3/4", reduced: true }, "3/4", true, "brøk"], [{ t: "frac", v: "3/4", reduced: true }, "6/8", false, "ikkje forkorta"], [{ t: "frac", v: "3/4", reduced: true }, "0,75", false, "desimaltal når brøk blir kravd"], [{ t: "frac", v: "3/4" }, "0,75", true, "desimaltal godteke"],
  [{ t: "frac", v: "-3/4" }, "−3/4", true, "negativ brøk"], [{ t: "frac", v: "7/4", reduced: true }, "1 3/4", true, "blanda tal i brøk"], [{ t: "frac", v: "7/4", reduced: true }, "1 6/8", false, "blanda tal ikkje forkorta"], [{ t: "frac", v: "3/4" }, "4/3", false, "snudd brøk"],
  [{ t: "expr", v: "2x+6", noParen: true }, "2x+6", true, "uttrykk"], [{ t: "expr", v: "2x+6", noParen: true }, "6 + 2x", true, "byte rekkjefølgje"], [{ t: "expr", v: "2x+6", noParen: true }, "2·x + 6", true, "gongeprikk"], [{ t: "expr", v: "2x+6", noParen: true }, "2(x+3)", false, "parentes ikkje lov"],
  [{ t: "expr", v: "2x+6" }, "y = 2x + 6", true, "y = framme"], [{ t: "expr", v: "2x+6" }, "f(x)=2x+6", true, "f(x) = framme"], [{ t: "expr", v: "x^2+10x+25", noParen: true }, "x²+10x+25", true, "opphøgd-teikn ²"], [{ t: "expr", v: "x^2+10x+25", noParen: true }, "x^2+10x+25", true, "^2"],
  [{ t: "expr", v: "x^2+10x+25", noParen: true }, "x**2+10*x+25", true, "**"], [{ t: "expr", v: "x^2+10x+25", noParen: true }, "x²+25", false, "manglar midtledd"], [{ t: "expr", v: "(x-3)(x+3)", needParen: true }, "(x+3)(x−3)", true, "faktorar i anna rekkjefølgje"], [{ t: "expr", v: "(x-3)(x+3)", needParen: true }, "x²−9", false, "ikkje faktorisert"],
  [{ t: "expr", v: "3a", vars: "ab", forbid: "b|/" }, "3a", true, "anna variabel"], [{ t: "expr", v: "x+1" }, "z+1", false, "ukjend bokstav"], [{ t: "expr", v: "5x", maxVar: 1 }, "2x+3x", false, "ikkje samla"], [{ t: "expr", v: "x+1" }, "x+(1", false, "manglar parentes"],
  [{ t: "ineq", v: "x<6" }, "x<6", true, "ulikskap"], [{ t: "ineq", v: "x<6" }, "x < 6", true, "mellomrom"], [{ t: "ineq", v: "x<6" }, "6 > x", true, "snudd skrivemåte"], [{ t: "ineq", v: "x<6" }, "x>6", false, "feil teikn"], [{ t: "ineq", v: "x<6" }, "x<6,0", true, "desimal"],
  [{ t: "ineq", v: "x<-2" }, "x < −2", true, "negativt tal"], [{ t: "ineq", v: "x<6" }, "6", false, "berre tal"],
  [{ t: "assign", v: { x: "3", y: "4" } }, "x=3, y=4", true, "to verdiar"], [{ t: "assign", v: { x: "3", y: "4" } }, "y = 4 og x = 3", true, "anna rekkjefølgje"], [{ t: "assign", v: { x: "3", y: "4" } }, "(3, 4)", true, "koordinatpar"], [{ t: "assign", v: { x: "1.5", y: "2" } }, "(1,5; 2)", true, "koordinatpar med desimalkomma"],
  [{ t: "assign", v: { x: "3", y: "4" } }, "x=4, y=3", false, "bytt om"], [{ t: "assign", v: { x: "3", y: "4" } }, "x=3", false, "manglar y"], [{ t: "assign", v: { x: "-3", y: "4" } }, "x = −3, y = 4", true, "unicode-minus"],
  [{ t: "list", v: ["-3", "3"], labels: ["a", "b"] }, ["−3", "3"], true, "liste"], [{ t: "list", v: ["-3", "3"], labels: ["a", "b"] }, ["3", "−3"], false, "liste i feil rekkjefølgje"], [{ t: "list", v: ["-3", "3"], labels: ["a", "b"], unordered: true }, ["3", "−3"], true, "uordna liste"], [{ t: "list", v: ["1", "2"], labels: ["a", "b"] }, ["1", ""], false, "tomt felt"],
  [{ t: "prim", v: 60 }, "2·2·3·5", true, "primfaktorar"], [{ t: "prim", v: 60 }, "2²·3·5", true, "potens"], [{ t: "prim", v: 60 }, "2^2*3*5", true, "^ og *"], [{ t: "prim", v: 60 }, "4·3·5", false, "4 er ikkje primtal"], [{ t: "prim", v: 60 }, "2x2x3x5", true, "x som gongeteikn"],
  [{ t: "std", v: 35000 }, "3,5·10^4", true, "standardform"], [{ t: "std", v: 35000 }, "3,5 · 10⁴", true, "hevd eksponent"], [{ t: "std", v: 35000 }, "35·10^3", false, "talet framfor er ikkje mellom 1 og 10"], [{ t: "std", v: 35000 }, "35000", false, "ikkje standardform"], [{ t: "std", v: 0.0042 }, "4,2·10^-3", true, "negativ eksponent"], [{ t: "std", v: 0.0042 }, "4,2 x 10^(-3)", true, "x og parentes"],
  [{ t: "pow", b: "2", e: 7 }, "2^7", true, "potens"], [{ t: "pow", b: "2", e: 7 }, "2⁷", true, "hevd 7"], [{ t: "pow", b: "2", e: 7 }, "128", false, "verdi i staden for potens"], [{ t: "pow", b: "a", e: 5 }, "a^5", true, "bokstavgrunntal"],
  [{ t: "fakt", v: "4(2x+3)" }, "4(2x+3)", true, "faktorisert"], [{ t: "fakt", v: "4(2x+3)" }, "2(4x+6)", false, "ikkje heilt faktorisert"], [{ t: "fakt", v: "4(2x+3)" }, "8x+12", false, "ikkje faktorisert"], [{ t: "fakt", v: "x(x+3)" }, "x(x+3)", true, "x utanfor"],
  [{ t: "any", a: [N(6), { t: "frac", v: "6/8", exact: true }] }, "6", true, "anten tal"], [{ t: "any", a: [N(6), { t: "frac", v: "6/8", exact: true }] }, "6/8", true, "eller brøk"], [{ t: "any", a: [N(6), { t: "frac", v: "6/8", exact: true }] }, "3/4", false, "feil nemnar"],
  [{ t: "choice", oh: ["A", "B"], k: 1 }, 1, true, "fleirval rett"], [{ t: "choice", oh: ["A", "B"], k: 1 }, 0, false, "fleirval feil"]
];
/* Steg 0 (v8.0): kompakt gullstandard. Éin sha256 (16 hex) per type over sha256-ane til dei same 50 frøa som før. Laga frå dei uendra v7.1-generatorane og kontrollert mot den gamle fixturen (0 avvik). */
const FIXTURE = {"ids":["1.1","1.2","1.3","1.4","1.5","1.6","1.7","2.1","2.2","2.3","2.4","2.5","2.6","2.7","p.tal.hovud","p.tal.neg","p.tal.rekkje","p.tal.avrund","p.tal.prim","p.tal.sff","3.1","3.2","3.3","3.4","3.5","3.6","3.8","4.1","4.2","4.3","4.4","4.5","4.7","4.8","p.brok.pm","p.brok.gd","p.brok.blanda","p.brok.del","p.brok.konv","5.1","5.2","5.3","5.4","5.5","5.6","5.7","12.1","12.2","12.3","12.4","12.5","12.6","12.8","p.pros.del","p.pros.endring","p.oko.mva","n.d2.prisvekst","p.pot.verdi","p.pot.reglar","p.pot.std","p.pot.stdrekn","p.pot.rot","7.1","7.2","7.3","7.4","7.5","7.6","7.7","7.8","13.1","13.2","13.3","13.4","13.5","13.6","13.8","p.alg.forenkle","p.alg.parentes","p.alg.polyprod","p.alg.kvadset","p.alg.fakt","p.alg.innset","p.alg.formel","p.alg.monster","8.1","8.2","8.3","8.4","8.5","8.6","8.7","8.8","15.2","15.3","p.likn.lin","p.likn.brok","p.likn.ulik","p.likn.kvadr","p.likn.sett","p.likn.tekst","p.likn.setttekst","9.1","9.2","9.3","9.4","9.5","9.6","9.7","p.funk.stig","p.funk.likning","p.funk.tolke","p.funk.gjfart","p.funk.skjering","n.funk.grafles","n.funk.grafuttrykk","n.d2.abonnement","6.1","6.2","6.3","6.4","6.5","6.6","6.7","p.forh.del","p.forh.fart","p.forh.tempo","p.forh.tettleik","p.forh.blanding","p.tal.tid","10.1","10.2","10.3","10.4","10.5","10.6","10.7","p.geo.vinkel","p.geo.areal","p.geo.omkrins","p.geo.pyt","p.geo.koord","n.geo.pytfig","n.geo.lform","n.geo.vinkelfig","14.1","14.2","p.geo.formlik","p.geo.transform","n.d2.modell","14.3","14.5","14.7","14.8","p.geo.volum","p.geo.overflate","p.geo.eining","n.geo.sylfig","n.d2.tank","11.1","11.2","11.3","11.4","p.stat.sentral","p.stat.frekvens","p.stat.manglande","p.stat.kvartil","p.stat.sektor","n.stat.soyle","n.stat.sektorfig","n.d2.snitt","11.5","11.6","11.7","15.4","15.5","15.6","15.8","p.sanns.enkel","p.sanns.terningar","p.sanns.trekk","p.sanns.komb","p.sanns.forventa","16.1","16.5","p.oko.rente","p.oko.lan","p.oko.lonn","p.oko.valuta","p.oko.einingspris","p.oko.budsjett","n.d2.lan","p.funk.kvadr","p.funk.eksp","p.funk.vekstkalk","p.funk.type","p.funk.prop","n.funk.parabel","p.prog.var","p.prog.lokke","p.prog.while","p.prog.if","p.prog.funk","p.prog.liste"],"seeds":[1,7920,15839,23758,31677,39596,47515,55434,63353,71272,79191,87110,95029,102948,110867,118786,126705,134624,142543,150462,158381,166300,174219,182138,190057,197976,205895,213814,221733,229652,237571,245490,253409,261328,269247,277166,285085,293004,300923,308842,316761,324680,332599,340518,348437,356356,364275,372194,380113,388032],"gull":{"1.1":"a1f7204d51e64295","1.2":"57b11c9a273d73f2","1.3":"d4a62e3b303d3d4a","1.4":"d25b630fa37272d1","1.5":"fd51d36eeee846f1","1.6":"ca06701943a97ac5","1.7":"606dad33c203e3bd","2.1":"97d5823296b92b16","2.2":"b1525da27776fd3c","2.3":"6682b79b40fbf302","2.4":"543238b888a40d0c","2.5":"4508050cfbbf0969","2.6":"992d6fee1e6ad941","2.7":"1c72fb84657549f9","p.tal.hovud":"002f72ca4969e050","p.tal.neg":"de5dc148a4226263","p.tal.rekkje":"f442243ac5cbb708","p.tal.avrund":"0bf8189e8337f3f9","p.tal.prim":"5a7bc202325678bf","p.tal.sff":"540b564362e2d037","3.1":"c55b5e45429176e7","3.2":"f9c606f92954a273","3.3":"4c272e120eab87c3","3.4":"86f90530e4fc3578","3.5":"11f971b1050cdc65","3.6":"344c5fbb9f102b23","3.8":"1f6d8e5d0fb6bc5e","4.1":"863f895444545ecd","4.2":"b718b64f8ba7c5c6","4.3":"c04f8282d66d734a","4.4":"14c29797f99c6268","4.5":"a90975a8953a4367","4.7":"3baf00d461f1fbd0","4.8":"a7443d5af78f5921","p.brok.pm":"eb9dc8b353646d5f","p.brok.gd":"c426c3f0d7245568","p.brok.blanda":"a2a86e018011a3a8","p.brok.del":"d63aa4d7382b99f4","p.brok.konv":"e516046acba5f869","5.1":"14652dc6a4cef621","5.2":"db0cf57fc3f75f87","5.3":"bf16a35d2cc73b5b","5.4":"317955889cdcdae2","5.5":"6e710811efd6157b","5.6":"fb997e9df1deb46e","5.7":"be427eb2cd6e730b","12.1":"dcd0bc1c36705470","12.2":"10eb2e8d71fe3ec4","12.3":"1641c5688b3fd7f4","12.4":"380d182441103927","12.5":"446540dc54413d3c","12.6":"0febdeaf538c7c28","12.8":"8d4abd49a27dd9f1","p.pros.del":"13b2515d024b24ae","p.pros.endring":"7384fad3c7404df8","p.oko.mva":"d800803f51345ef0","n.d2.prisvekst":"90f34dec7380c723","p.pot.verdi":"a36ab936220045a4","p.pot.reglar":"54562066ed7b01d9","p.pot.std":"62ba183984a0b364","p.pot.stdrekn":"f30766d5abd50242","p.pot.rot":"fb32f46ad09f4bba","7.1":"a6715c6636c6926c","7.2":"129a0c8771b2a74d","7.3":"81221ed6e4e7d7ab","7.4":"79d6f4a534e86eda","7.5":"34d0fc1b8de03f44","7.6":"4e62dc1a04d4532f","7.7":"2d50337a1be15a4b","7.8":"59c7093c6364ef55","13.1":"b0de8ae95602bf97","13.2":"e8f60abbdcb697f4","13.3":"7ef608519b482fe2","13.4":"1894ce32bfd623aa","13.5":"cf7f9a7210426318","13.6":"5e5e78b9d31c370f","13.8":"8ebf316dbe04907e","p.alg.forenkle":"b80cb243686d609f","p.alg.parentes":"8f0dfedd27e30d58","p.alg.polyprod":"f1fe0ea3c08fed6b","p.alg.kvadset":"23d6403cb83e2cb4","p.alg.fakt":"3b09ca14104f9e2d","p.alg.innset":"734ff6c98af68d05","p.alg.formel":"b3a8d37fa41df926","p.alg.monster":"cd111dc9c7e8ed2e","8.1":"94701eaf95397449","8.2":"2b5b5edebfcc16eb","8.3":"605b78370f404566","8.4":"f05ce3685175e112","8.5":"681aa48fa0687acf","8.6":"dd0eab490caa792d","8.7":"1b9a62de3c0a36d5","8.8":"57ac7da6c6f307cd","15.2":"feb46fc8a3148b6a","15.3":"dc9306ad5ae788bd","p.likn.lin":"73d4cb69192d6985","p.likn.brok":"ca5745843a8b406d","p.likn.ulik":"e9917983b90981bf","p.likn.kvadr":"d570666d58e132e1","p.likn.sett":"d0d505690e00ba48","p.likn.tekst":"1fee746e4f9a528c","p.likn.setttekst":"c03f6e097c53d0d2","9.1":"529ac12e32b59845","9.2":"d4704f30f8a4c27d","9.3":"cf98e0e7e350c3cc","9.4":"a7f180daf44d95bc","9.5":"7666e126d58322b7","9.6":"5c749a51bc10816f","9.7":"127ba2b412dbbf2f","p.funk.stig":"0860db1739412db7","p.funk.likning":"82c021925c48caa7","p.funk.tolke":"6a2a564102187764","p.funk.gjfart":"88d86b4bccd4e408","p.funk.skjering":"66fc9fd86dc27ab7","n.funk.grafles":"a8670b0819e65f80","n.funk.grafuttrykk":"c820464314dd83f1","n.d2.abonnement":"3d037c630150469c","6.1":"222fcc0df08b018b","6.2":"46bea45e8c6a5b86","6.3":"4b3ab5785e5d338a","6.4":"6af2b69d1f7ec749","6.5":"35ea8641d13342c4","6.6":"d54adba58be0049d","6.7":"e36da5b15fc9b5f4","p.forh.del":"ff555e0f351796b3","p.forh.fart":"abd9c0655d583f21","p.forh.tempo":"0459f0912bf5eb09","p.forh.tettleik":"6421f6864ec4ad4f","p.forh.blanding":"4d73bc27e64dfa60","p.tal.tid":"77502f72979311ca","10.1":"711232bdfb6b47d5","10.2":"32500882d2173a25","10.3":"4f749ca42efb78e6","10.4":"b58fd528d202c866","10.5":"466c7769b10debfa","10.6":"cfbbfedc721df298","10.7":"2ec0e9a8cfc06fd1","p.geo.vinkel":"94c28c5a7af6cc6a","p.geo.areal":"71fc93eec4714b1a","p.geo.omkrins":"d9617e860804a157","p.geo.pyt":"9832c88c73a22439","p.geo.koord":"093ab4af0f5d7c7c","n.geo.pytfig":"25115be46de6b608","n.geo.lform":"d8353d06aeb2589f","n.geo.vinkelfig":"181cee3b89535d54","14.1":"18ea6643403ff062","14.2":"931feeaef209baee","p.geo.formlik":"b80315c3b7e4dd26","p.geo.transform":"9f738dd910b51545","n.d2.modell":"0ff004f4c04cb1ae","14.3":"25891d4cd83c3057","14.5":"f7ce85abbf8fc725","14.7":"a837e2e09ec618f1","14.8":"334e5fb468360996","p.geo.volum":"49a475581d514fae","p.geo.overflate":"d5e73c11d601a082","p.geo.eining":"6783506740eca48a","n.geo.sylfig":"4166d11c619fd6c2","n.d2.tank":"7cb83504741f930c","11.1":"099e39d6b1d09b00","11.2":"53f782a02d33c13d","11.3":"a5c1142f1ab926fc","11.4":"d6cf0d0a77f92b7c","p.stat.sentral":"263b3793988d24a0","p.stat.frekvens":"b8631f782702af5a","p.stat.manglande":"ddc6e3f07ccab26c","p.stat.kvartil":"f6003ec160ac4fd4","p.stat.sektor":"0c0560e830dbef97","n.stat.soyle":"160ab61950c51195","n.stat.sektorfig":"6ae3e9e794f3e0ae","n.d2.snitt":"7eb49f3c2094241a","11.5":"053ad78881d471e5","11.6":"e328f03305dec5ac","11.7":"b93fa4e2d083078d","15.4":"a5f0311873ac1f37","15.5":"98c549e47f605500","15.6":"df909fa7b8f7cb64","15.8":"5e525bf4c7b245b1","p.sanns.enkel":"123682f441078839","p.sanns.terningar":"953cefcc71d3e77d","p.sanns.trekk":"d048e6fcf9252d46","p.sanns.komb":"18dd9d00b226cead","p.sanns.forventa":"285adea0f7ebd177","16.1":"5ca2d08c26119bfe","16.5":"32991da8cbbbffd4","p.oko.rente":"d5c8919f9d859cce","p.oko.lan":"c9527e05c0af2b7e","p.oko.lonn":"bcf18711ca2dee9e","p.oko.valuta":"9b032db2a1c21e85","p.oko.einingspris":"b95a350be33bf9b1","p.oko.budsjett":"057cf5c8b51a633d","n.d2.lan":"b5e99a515e86c998","p.funk.kvadr":"94d95b622371d920","p.funk.eksp":"6a434019e39961bf","p.funk.vekstkalk":"da731113cea9498d","p.funk.type":"5efaecffb936f8c2","p.funk.prop":"96b882394d026c3b","n.funk.parabel":"a760937bba0a82b0","p.prog.var":"cdf27569a93a5f9b","p.prog.lokke":"4dba1090030716bf","p.prog.while":"f755a5366cbfbf4d","p.prog.if":"0b2a67761d3932d4","p.prog.funk":"5301b2bceea2c93b","p.prog.liste":"c18bcdcb232e1ff6"}};

// ===== MODUL: tests/rammeverk.js =====
function lagRammeverk() {
  const res = { bestatt: 0, feila: 0, ikkjeKoyrd: [], detaljar: [], grupper: {}, malingar: [] }; let gr = "";
  return {
    res, gruppe(n) { if (typeof process !== "undefined" && process.env.TESTTID) console.error((performance.now() / 1000).toFixed(1) + "s " + n); gr = n; res.grupper[n] = res.grupper[n] || { ok: 0, feil: 0 }; },
    sjekk(v, m) { if (v) { res.bestatt++; res.grupper[gr].ok++; } else { res.feila++; res.grupper[gr].feil++; if (res.detaljar.length < 40) res.detaljar.push(gr + ": " + m); } },
    lik(a, b, m) { const ok = JSON.stringify(a) === JSON.stringify(b); this.sjekk(ok, m + " (fekk " + JSON.stringify(a) + ", venta " + JSON.stringify(b) + ")"); },
    ikkje(m) { res.ikkjeKoyrd.push(m); },
    maal(m) { res.malingar.push(m); }
  };
}
function mockLager(opts) {
  const m = new Map(); opts = opts || {};
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { if (opts.kvote && String(v).length > opts.kvote) { const e = new Error("full"); e.name = "QuotaExceededError"; throw e; } if (opts.avslatt) throw new Error("SecurityError"); m.set(k, String(v)); }, removeItem: k => m.delete(k), key: i => Array.from(m.keys())[i] ?? null, get length() { return m.size; }, _m: m };
}
const DAG = "2026-12-13";
// Fixtures frå v6.1-formatet (schema 9) og eldre (v8 utan schema)
const FIX_S9 = { schema: 9, profile: "eksamen", dagens: "fritt", theme: "dark", fs: 1.15, log: [{ t: 1765000000000, g: "3.1", c: "h2", r: 2, s: "o" }, { t: 1765000100000, g: "p.alg.fakt", c: "h5", r: 0, s: "t", f: "forteikn" }], days: ["2026-12-01", "2026-12-02"], tests: [{ type: "haust", date: "2026-12-02", ts: 1765000200000, ok: 9, n: 12, grade: 4, lo: 3, hi: 5, sec: 900, items: [] }] };
const FIX_V8 = { profile: "haust", log: [{ t: 1700000000000, g: "1.1", r: 1 }, { t: "x", g: 1, r: 9 }], days: ["2025-01-01", "feil"], tests: [{ type: "var", grade: 3 }, null] };

export async function kjor(arg) {
  const R = lagRammeverk(), { gruppe, sjekk } = R, lik = R.lik.bind(R);
  const node = typeof process !== "undefined" && process.versions?.node;

  gruppe("A gullstandard og kantilfelle");
  sjekk(FIXTURE.ids.length === 204 && FIXTURE.ids.every(id => OPPGAVETYPAR.some(t => t.id === id)), "alle 204 v6.1-typar finst framleis (gullstandard)"); // PROMPT 2: talet på typar aukar (sjå testarP2)
  sjekk(KANTILFELLE.length === 110, "110 kantilfelle");
  for (const [c, svar, forventa, kva] of KANTILFELLE) sjekk(rett(c, svar).ok === forventa, "retting: " + kva);
  if (node) {
    const { createHash } = await import("node:crypto");
    for (const id of FIXTURE.ids) { const h = createHash("sha256");
      for (const fro of FIXTURE.seeds) { const x = lagMedFro(id, fro); const arr = x ? [x.sporsmal, x.uttrykk, x.svar, x.fasit, x.retting] : null; h.update(createHash("sha256").update(JSON.stringify(arr)).digest("hex")); }
      sjekk(h.digest("hex").slice(0, 16) === FIXTURE.gull[id], "gullstandard " + id + " (" + FIXTURE.seeds.length + " frø)");
    }
  } else R.ikkje("gullstandard (krev Node crypto)");

  gruppe("B profil og namn");
  lik(T.normaliserNamn("A\u030Ase").namn, "Åse", "NFD → NFC");
  lik(T.normaliserNamn("  Kari   Nord-Mann  ").namn, "Kari Nord-Mann", "trim og kollaps");
  lik(Array.from(T.normaliserNamn("a".repeat(40)).namn).length, 40, "40 teikn ok");
  lik(Array.from(T.normaliserNamn("b".repeat(41)).namn).length, 40, "41 teikn kutta");
  lik(T.normaliserNamn("Ola\u0000\u0007\u202E").namn, "Ola", "kontrollteikn fjerna");
  sjekk(!/[<>()]/.test(T.normaliserNamn("<script>alert(1)</script>Ida").namn), "HTML og parentesar fjerna");
  lik(T.normaliserNamn("Mia 😀").namn, "Mia", "emoji fjerna");
  lik(T.normaliserNamn("Анна").namn, "Анна", "kyrillisk");
  lik(T.normaliserNamn("李雷").namn, "李雷", "kinesisk");
  lik(T.normaliserNamn("نور").namn, "نور", "arabisk");
  lik(T.normaliserNamn("O’Neil Jr.").namn, "O'Neil Jr.", "apostrof og punktum");
  sjekk(T.normaliserNamn(" Ola ").endra === false && T.normaliserNamn("Ola!").endra === true, "endra-flagg");

  gruppe("B datoar og kalender");
  lik(T.tolkDato("31.02.2027"), null, "31.02 avvist"); lik(T.tolkDato("01.13.2027"), null, "månad 13 avvist");
  lik(T.tolkDato("29.02.2027"), null, "29.02 i ikkje-skuddår"); lik(T.tolkDato("29.02.2028"), "2028-02-29", "29.02 i skuddår");
  lik(T.tolkDato("2027-06-02"), "2027-06-02", "ISO"); lik(T.tolkDato("2.6.2027"), "2027-06-02", "kort dd.mm"); lik(T.tolkDato("1900-02-29"), null, "1900 ikkje skuddår");
  lik(T.dagDiff("2026-03-28", "2026-03-30"), 2, "over sommartid"); lik(T.dagDiff("2026-10-24", "2026-10-26"), 2, "over vintertid");
  lik(T.dagDiff("2026-12-31", "2027-01-01"), 1, "årsskifte"); lik(T.dagDiff("2028-02-28", "2028-03-01"), 2, "29. februar");
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (tz === "Europe/Oslo") {
    lik(T.isoAvLokal(new Date(2026, 2, 29, 23, 59)), "2026-03-29", "23:59 sommartid-dag"); lik(T.isoAvLokal(new Date(2026, 2, 30, 0, 1)), "2026-03-30", "00:01");
    T.setNo(() => new Date(2026, 9, 25, 23, 59)); lik(T.idag(), "2026-10-25", "falsk klokke 23:59 vintertid"); T.setNo(() => new Date(2027, 0, 1, 0, 1)); lik(T.idag(), "2027-01-01", "falsk klokke 00:01 årsskifte"); T.setNo(null);
  } else R.ikkje("lokal-tid-testar (køyr med TZ=Europe/Oslo; no " + tz + ")");
  // v8.0 (A1/A2): datoar for tentamen og eksamen er fjerna. Profilen les og lagrar dei ikkje lenger.
  { const p = T.reinsProfil({ trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2026-12-01" }], eksamen: "2027-06-02", visDatoTilbod: true });
    sjekk(!("tentamen" in p) && !("eksamen" in p) && !("visDatoTilbod" in p), "A2: reinsProfil slettar tentamen, eksamen og visDatoTilbod");
    sjekk(["validerDatoar", "datoMerknader", "aktiveDatoar", "fjernAlleDatoar", "nyDatoId"].every(f => !(f in T)), "A1: datofunksjonane i profilmodulen er fjerna"); }

  gruppe("B trinn og læreplan");
  lik(L.trinnTekst(10), "10. trinn", "trinnTekst"); lik(L.trinnTekst(8), "", "8. trinn finst ikkje"); lik(L.trinnOpna(9), false, "9. trinn finst ikkje");
  lik(L.trinnOpna(10), true, "10 opna"); lik(L.trinnOpna(7), false, "7 ikkje opna før målista er stadfesta komplett (PROMPT 5)");
  sjekk(["PROF", "TESTS", "KARAKTERGRENSER", "erTilgjengeleg"].every(f => !(f in L)), "A1: PROF, TESTS, KARAKTERGRENSER og BERRE10 (erTilgjengeleg) er fjerna frå lareplan.js");
  lik(L.maalFor(10).length, 10, "10 mål etter 10. trinn"); sjekk(L.KOMPETANSEMAAL.every(m => m.kjelde.indexOf("https://www.udir.no/lk20/mat01-06/") === 0), "kjelde på kvart mål");
  sjekk(new Set(L.KOMPETANSEMAAL.map(m => m.id)).size === L.KOMPETANSEMAAL.length, "unike mål-id");
  lik(L.klassingTekst(10), "10.\u2011klassing", "hard bindestrek");

  gruppe("B migrering (T12)");
  const m9 = T.migrerV7(JSON.parse(JSON.stringify(FIX_S9)));
  sjekk(m9.log.length === 2 && m9.log.every(e => e.k === "ukjend") && m9.log[1].f === "forteikn", "logg bevart, k=ukjend, f bevart");
  sjekk(m9.days.length === 2 && m9.tests.length === 1 && m9.theme === "dark" && m9.fs === 1.15, "dagar, gamle prøveresultat (ikkje lesne) og val bevarte");
  lik(m9.schema, 11, "schema 11"); lik(m9.vis, T.STANDARD_VIS, "visningsval standard");
  lik(T.migrerV7(JSON.parse(JSON.stringify(m9))), m9, "idempotent");
  const m8 = T.migrerV7(JSON.parse(JSON.stringify(FIX_V8)));
  sjekk(m8.log.length === 1 && m8.log[0].c === "h1" && m8.days.length === 1 && m8.tests.length === 1, "v8 reinsa trygt");
  for (const raa of [null, undefined, "x", 42, [], { log: "y", days: {}, tests: 7 }, { schema: "abc" }]) { let ok = true; try { const r = T.migrerV7(raa); ok = Array.isArray(r.log) && r.schema === 11; } catch (e) { ok = false; } sjekk(ok, "øydelagd data: " + JSON.stringify(raa)); }
  const fram = T.migrerV7({ schema: 99, log: [], nyttFelt: 1 }); sjekk(fram.schema === 99 && fram.nyttFelt === 1, "ukjend framtidig schema: ikkje nedgradert, felt bevarte");
  { const lg = mockLager(); const p = T.oppgraderProfil(lg, m9, DAG); sjekk(p && p.trinn === 10 && p.velkomstFerdig && p.oppgradert && !p.namn, "oppgradert: trinn 10, ingen namn, ingen velkomst");
    sjekk(T.visProfilkort(T.hentProfil(lg)) && !T.trengVelkomst(lg, m9), "profilkort i staden for velkomst");
    T.startMilepael(lg); lik(T.lesJsonTrygt(lg, T.NOKKEL_MILEPAEL).meldingarVist, 0, "ingen milepælsmeldingar ved første oppstart");
    lg.setItem("matte.v8.sett", JSON.stringify(["abc12", "zz9", 5, "<x>"])); lik(T.migrerSett(lg).h.v61, ["abc12", "zz9"], "gamal matte.v8.sett migrert");
    lg.setItem("matte.v8.sett", "{øydelagd"); lik(T.migrerSett(lg), { v: 2, h: {} }, "øydelagd sett forkasta utan feil"); }
  { const lg = mockLager(); sjekk(T.trengVelkomst(lg, { log: [] }), "ny brukar får velkomst"); }
  { const lg = mockLager(); lg.setItem(T.NOKKEL_PROFIL, JSON.stringify({ namn: "<b>X</b>", trinn: 8, tentamen: "feil", eksamen: "31.02.2027", ukjend: "behald" }));
    const p = T.hentProfil(lg); sjekk(p.namn === "X" && p.trinn === null && !("tentamen" in p) && !("eksamen" in p) && p.ukjend === "behald", "øydelagd profil: trygge standardverdiar, datoar sletta, ukjende felt bevart"); }

  gruppe("A2 migrering til schema 11 (v8.0)");
  { const Y = "2026-11-0", t = (d, h) => new Date(2026, 10, d, h, 0).getTime(), e = (d, h, x) => Object.assign({ t: t(d, h), g: "1.1", c: "h1", r: 2, fmt: "mc", alt: 4, k: 10 }, x || {});
    const raa = { schema: 10, log: [e(1, 9), e(1, 10), e(1, 11), e(2, 9), e(2, 10), e(3, 9), e(3, 10, { del: "a" }), e(3, 11, { del: "b" }), e(3, 12), e(3, 13), e(4, 9, { prove: true, fmt: "ft" }), e(4, 9, { prove: true }), e(4, 9, { prove: true })],
      days: ["2026-10-20", "2026-11-02", "øydelagd"], tests: [{ type: "haust", grade: 4, ts: 1 }], eigen: { "1.1": { aktiv: true } }, kladd: { "1.1": 1 }, ark: { kjelde: "h1" }, vis: { rekkje: false, nedteljing: true, framgang: true, namn: true } };
    const m = T.migrerV7(JSON.parse(JSON.stringify(raa)));
    lik(m.schema, 11, "schema 11");
    lik(m.log.length, raa.log.length, "alle loggpostar bevarte, også postar med prove: true");
    sjekk(m.log.filter(x => x.prove).length === 3, "prøvepostar tel framleis som kompetansedata (bevarte i loggen)");
    lik(m.days, ["2026-10-20", "2026-11-01", "2026-11-02", "2026-11-03", "2026-11-04"], "days rekna frå loggen med terskel 3 (1., 3. og 4. nov), 2. nov og 20. okt bevarte sjølv om dei ikkje kan rekonstruerast, ugyldig dato fjerna");
    sjekk(m.days.indexOf("2026-11-02") >= 0, "dag i days[] med for få loggpostar blir bevart (ikkje rekonstruerbar)");
    sjekk(JSON.stringify(m.tests) === JSON.stringify(raa.tests) && m.eigen["1.1"].aktiv === true && m.kladd["1.1"] === 1 && m.ark.kjelde === "h1", "tests[], eigen, kladd og ark blir liggjande i lagringa");
    sjekk(!("nedteljing" in m.vis) && m.vis.rekkje === false, "vis.nedteljing fjerna, andre visningsval bevarte");
    lik(T.migrerV7(JSON.parse(JSON.stringify(m))), m, "migreringa er idempotent");
    lik(T.aktiveDagarFraLogg([e(5, 9), e(5, 10)], 3), [], "to svar: ikkje aktiv dag"); lik(T.aktiveDagarFraLogg([e(5, 9), e(5, 10), e(5, 11)], 3), ["2026-11-05"], "tre svar: aktiv dag");
    lik(C.STREAK.svarPerDag, 3, "STREAK.svarPerDag = 3");
    const lg = mockLager(); lg.setItem(T.NOKKEL, JSON.stringify(raa)); lg.setItem(T.NOKKEL_PROFIL, JSON.stringify({ namn: "Ida", trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2027-01-10" }], eksamen: "2027-06-02", velkomstFerdig: true }));
    lg.setItem(T.NOKKEL_UTKAST, JSON.stringify({ steg: 4, tentamen: [{ dato: "2027-01-10" }], eksamen: "2027-06-02" })); lg.setItem(T.NOKKEL_MILEPAEL, JSON.stringify({ v: 1, status: { h1: 2 }, stille: false, meldingarVist: 3 }));
    const r1 = T.migrerLager(lg); sjekk(r1.gammal === true, "migrerLager oppdagar schema < 11");
    sjekk(Object.values(T.allLagring(lg)).every(v => v.indexOf("2027-06-02") < 0 && v.indexOf("2027-01-10") < 0), "datoar for tentamen og eksamen sletta frå profil og utkast");
    const pr = JSON.parse(lg.getItem(T.NOKKEL_PROFIL)); sjekk(pr.namn === "Ida" && pr.trinn === 10 && pr.velkomstFerdig === true, "resten av profilen bevart");
    const mp = JSON.parse(lg.getItem(T.NOKKEL_MILEPAEL)); sjekk(mp.stille === true && mp.meldingarVist === 3 && mp.status.h1 === 2, "milepælsregisteret blir stille ved første oppstart etter migrering");
    sjekk(T.oppdaterMilepael(mp, m.log, { trinn: 10, sisteRett: true, kortSidanMelding: 99, kortSidanTips: 99, vis: true }).melding === null, "stille register gir ingen melding ved første svar");
    const S = T.lastV7(lg); T.lagreV7(lg, S); lg.setItem(T.NOKKEL_MILEPAEL, JSON.stringify(Object.assign(mp, { stille: false })));
    const r2 = T.migrerLager(lg); sjekk(r2.gammal === false && JSON.parse(lg.getItem(T.NOKKEL_MILEPAEL)).stille === false, "idempotent: andre oppstart rører ikkje milepælsregisteret");
    lik(JSON.parse(lg.getItem(T.NOKKEL)).schema, 11, "lagra som schema 11"); lik(JSON.parse(lg.getItem(T.NOKKEL)).log.length, raa.log.length, "ingen loggpostar tapte ved lagring");
    T.setNo(() => new Date(2026, 10, 6, 12)); const S2 = T.migrerV7({ log: [e(6, 9), e(6, 10)], days: [] }); sjekk(!T.oppdaterAktivDag(S2, "2026-11-06") && S2.days.length === 0, "oppdaterAktivDag: 2 svar gir ingen aktiv dag");
    S2.log.push(e(6, 11)); sjekk(T.oppdaterAktivDag(S2, "2026-11-06") && S2.days[0] === "2026-11-06" && !T.oppdaterAktivDag(S2, "2026-11-06"), "oppdaterAktivDag: 3 svar gir aktiv dag, registrert éin gong"); T.setNo(null); }

  gruppe("B robust lagring (T8)");
  { const r = T.lagLager({ setItem() { throw new Error("SecurityError"); }, removeItem() {} }); sjekk(r.modus === "minne" && r.lager.getItem("x") === null, "avslått lagring → minnemodus"); }
  { const lg = mockLager({ kvote: 50 }); let kasta = false; let r; try { r = T.skrivJson(lg, "matte.v8", { x: "y".repeat(100) }); } catch (e) { kasta = true; } sjekk(!kasta && r.ok === false && r.feil === "kvote", "QuotaExceededError blir handtert"); }
  { const lg = mockLager(); lg.setItem("matte.v8", "{ikkje json"); sjekk(T.lastV7(lg).log.length === 0, "ugyldig JSON → standard"); }
  { const lg = mockLager(); const base = T.migrerV7({}); T.lagreV7(lg, base);
    const fane1 = Object.assign({}, base, { log: [{ t: 1, g: "1.1", r: 2, k: 10 }], rev: 1 }), fane2 = Object.assign({}, base, { log: [{ t: 2, g: "1.2", r: 0, k: 10 }], rev: 1 });
    T.lagreV7(lg, fane1); const r2 = T.lagreV7(lg, fane2); const disk = JSON.parse(lg.getItem("matte.v8"));
    sjekk(disk.log.length === 2 && r2.S.log.length === 2, "to faner: ingen tap av logg"); }
  { const lg = mockLager(); T.fullforVelkomst(lg, { namn: "Ida", trinn: 10 }, DAG); const r = T.fullforVelkomst(lg, { namn: "Per", trinn: 7 }, DAG);
    sjekk(r.alt === true && T.hentProfil(lg).namn === "Ida", "anna fane med fullført profil blir ikkje overskriven"); }
  { const lg = mockLager(); lg.setItem(T.NOKKEL_UTKAST, JSON.stringify({ namn: "Ida", steg: 3 })); T.fullforVelkomst(lg, { namn: "Ida", trinn: 10 }, DAG); sjekk(lg.getItem(T.NOKKEL_UTKAST) === null, "utkast sletta ved fullføring"); }
  { const lg = mockLager(); const r = T.lagreProfil(lg, { trinn: 9 }, DAG); sjekk(!r.ok && lg.getItem(T.NOKKEL_PROFIL) === null, "ugyldig verdi blir ikkje lagra"); }
  { const lg = mockLager(); const r = T.lagreProfil(lg, { trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2027-01-10" }], eksamen: "2027-06-02" }, DAG); sjekk(r.ok && lg.getItem(T.NOKKEL_PROFIL).indexOf("2027") < 0, "A2: datoar blir aldri lagra i profilen"); }

  gruppe("B sikkerheitskopi");
  { const S = T.migrerV7(JSON.parse(JSON.stringify(FIX_S9))), prof = T.reinsProfil({ namn: "Ida Ås", trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2027-01-10" }], eksamen: "2027-06-02", velkomstFerdig: true });
    const k = T.lagKopi(S, prof, { dato: DAG }); sjekk(k.indexOf("Ida") < 0, "namn ikkje med som standard"); sjekk(T.lagKopi(S, prof, { dato: DAG, medNamn: true }).indexOf("Ida Ås") > 0, "namn med når valt");
    sjekk(k.indexOf("matte.v8.sett") < 0 && !JSON.parse(k).data.sett, "historikk ikkje med");
    const l = T.lesKopi(k); sjekk(l.ok && l.info.svar === 2 && l.info.trinn === 10 && !("datoar" in l.info) && !("prover" in l.info) && l.info.harNamn === false && l.info.dato === DAG, "førehandsvising av innhald (utan datoar og prøver)");
    sjekk(k.indexOf("2027-06-02") < 0 && k.indexOf("2027-01-10") < 0 && JSON.parse(k).v === 12, "ny kopi (versjon 12) har ingen datoar");
    sjekk(T.lesKopi("\uFEFF" + k).ok, "BOM"); sjekk(T.lesKopi("Her er fila mi:\n" + k + "\nhelsing").ok, "tekst rundt JSON");
    for (const v of [8, 9, 10, 11, 12]) sjekk(T.lesKopi(JSON.stringify({ app: "matte", v, dato: DAG, data: v === 8 ? FIX_V8 : FIX_S9 })).ok, "kopi v" + v);
    { const gk = T.lesKopi(JSON.stringify({ app: "matte", v: 11, dato: DAG, data: FIX_S9, profil: { namn: "", trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2027-01-10" }], eksamen: "2027-06-02", velkomstFerdig: true } }));
      const lgk = mockLager(); T.brukKopi(lgk, gk, DAG, false); sjekk(gk.ok && Object.values(T.allLagring(lgk)).every(v => v.indexOf("2027-01-10") < 0 && v.indexOf("2027-06-02") < 0), "A2: datoar i importert kopi v11 blir ignorerte"); }
    const f = [T.lesKopi(""), T.lesKopi("{øyde"), T.lesKopi(JSON.stringify({ app: "anna", v: 9, data: {} })), T.lesKopi(JSON.stringify({ app: "matte", v: 13, data: {} })), T.lesKopi(JSON.stringify({ app: "matte", v: 5, data: {} }))];
    sjekk(f.every(x => !x.ok && typeof x.feil === "string" && x.feil.length > 10), "forståelege feilmeldingar");
    const lg = mockLager(); T.fullforVelkomst(lg, { namn: "Kari", trinn: 10 }, DAG); const forLog = lg.getItem("matte.v8");
    sjekk(!T.lesKopi("søppel").ok && lg.getItem("matte.v8") === forLog, "eksisterande data uendra ved feil");
    const lk = T.lesKopi(T.lagKopi(S, prof, { medNamn: true })); T.brukKopi(lg, lk, DAG, false); sjekk(T.hentProfil(lg).namn === "Kari", "spør før namn blir erstatta (nei → behald)");
    T.brukKopi(lg, lk, DAG, true); sjekk(T.hentProfil(lg).namn === "Ida Ås" && T.lastV7(lg).log.length === 2, "erstatt namn når stadfesta, data henta inn");
    sjekk(/^matte-sikkerheitskopi-\d{4}-\d{2}-\d{2}\.json$/.test(T.kopiFilnamn(DAG)), "filnamn utan namn"); }

  gruppe("B namnemodul og personvern (T9)");
  { const prof = { namn: "Ida" }, vis = { namn: true };
    const NEG = ["feilsvar", "hint", "svakstatus", "kunnskapshol", "inaktiv", "passertdato", "tentamenresultat", "eksamenresultat", "ukjend"];
    const MALAR = ["Ikkje heilt, {namn}. Prøv igjen.", "{namn}, her er eit hint.", "Dette er eit kunnskapshol for {namn}.", "Hei {namn}, du har ikkje øvd.", "Tentamen er passert, {namn}.", "Resultatet ditt, {namn}: 3 av 16."];
    let ok = true; NEG.forEach(k => MALAR.forEach(m => { const t = T.medNamn(m, k, prof, vis); if (t.indexOf("Ida") >= 0 || t.indexOf("{namn}") >= 0) ok = false; })); sjekk(ok, "ingen negativ tekst inneheld namnet (" + NEG.length * MALAR.length + " kombinasjonar)");
    lik(T.medNamn("Bra jobba, {namn}!", "milepael", prof, vis), "Bra jobba, Ida!", "positiv kontekst får namn");
    lik(T.medNamn("Bra jobba, {namn}!", "milepael", prof, { namn: false }), "Bra jobba!", "brytar av → utan namn");
    lik(T.helsing({ namn: "" }, vis, L.klassingTekst(10)), "Hei, 10.\u2011klassing! 👋", "helsing utan namn"); lik(T.helsing(prof, vis, "x"), "Hei, Ida! 👋", "helsing med namn"); }
  { const lg = mockLager(); T.fullforVelkomst(lg, { namn: "Zelda Unik", trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2027-01-10" }], eksamen: "2027-06-02" }, DAG);
    const S = T.lastV7(lg); S.log.push({ t: 1, g: "1.1", c: "h1", r: 2, k: 10 }); T.lagreV7(lg, S); T.startMilepael(lg);
    const alt = T.allLagring(lg); const medNamn = Object.keys(alt).filter(k => alt[k].indexOf("Zelda") >= 0);
    lik(medNamn, [T.NOKKEL_PROFIL], "lagringsrevisjon: namn berre i profilen");
    T.fjernNamn(lg); sjekk(Object.values(T.allLagring(lg)).every(v => v.indexOf("Zelda") < 0), "«Fjern namn» slettar frå all lagring");
    sjekk(Object.values(T.allLagring(lg)).every(v => v.indexOf("2027-01-10") < 0 && v.indexOf("2027-06-02") < 0), "A2: datoar frå velkomsten blir aldri lagra");
    lg.setItem("anna.app", "behald"); T.nullstillAlt(lg); const rest = Object.keys(T.allLagring(lg)); lik(rest, ["anna.app"], "«Nullstill alt» slettar alle matte-nøklar, rører ikkje andre"); }

  gruppe("B juridisk (F7 g)");
  lik(X.rettshavar({ rettshavar: "" }), "Utviklaren av Mattesveip", "tom rettshavar (B: Utviklaren av Mattesveip)"); lik(X.rettshavar({ rettshavar: " Kari Nord " }), "Kari Nord", "utfylt rettshavar blir ikkje overskriven");
  sjekk(X.vilkaarSomTekst().indexOf("Rettingar og meldingar") < 0 && X.vilkaarSomTekst({ ...C.JURIDISK, kontaktUrl: "x" }).indexOf("Rettingar og meldingar: x") > 0, "kontaktlinje berre når sett");
  lik(X.VILKAAR.map(s => s.h), ["Lisens", "Ansvar", "Appen er eit øvingsverktøy", "Opphav og innhald", "Læreplanen", "Personvern", "Tredjepartsverktøy", "Endringar"], "faste overskrifter");
  sjekk(!/\{\w+\}/.test(X.vilkaarSomTekst(C.JURIDISK, L.LAEREPLAN_META)), "alle plasshaldarar fylte");
  if (node) {
    const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url");
    const app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
    const BUDSJETT = ["index.html", "sw.js", "manifest.webmanifest", "tests.html", "js/config.js", "js/kjerne.js", "js/motor.js", "js/lareplan.js", "js/oppgaver-1.js", "js/oppgaver-2.js", "js/oppgaver-3.js", "js/tekst.js", "js/tilstand.js", "js/ui.js", "js/main.js", "tests/tests.js", "tests/e2e.py"];
    const alle = []; const gaa = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory()) gaa(p); else alle.push(path.relative(app, p).split(path.sep).join("/")); }); gaa(app);
    const appfiler = alle.filter(f => !/^(LICENSE|NOTICE\.md|README\.md|icon-\d+\.png)$/.test(f));
    sjekk(appfiler.length <= 17, "filbudsjett ≤ 17 (" + appfiler.length + ")"); lik(appfiler.filter(f => BUDSJETT.indexOf(f) < 0), [], "ingen filer utanfor filkartet"); lik(BUDSJETT.filter(f => alle.indexOf(f) < 0), [], "alle 17 budsjettfiler finst");
    const kjelder = appfiler.filter(f => /\.(js|html|py)$/.test(f));
    kjelder.forEach(f => { const t = fs.readFileSync(path.join(app, f), "utf8"); const n = (t.match(/^(\/\/|#|<!--) SPDX-License-Identifier: MIT/gm) || []).length; sjekk(n === 1 && t.split("\n").slice(0, 2).join("\n").indexOf("SPDX-License-Identifier: MIT") >= 0, "éi SPDX-linje øvst: " + f); });
    sjekk(/^(MIT License)$/m.test(X.lisensTekst()), "lisenstekst generert");
    const lic = path.join(app, "LICENSE"); if (fs.existsSync(lic)) { const t = fs.readFileSync(lic, "utf8").split("\n"), e = X.lisensTekst().split("\n"); sjekk(t[0] === e[0] && /^Copyright \(c\) \d{4} .+$/.test(t[1]) && t.slice(2).join("\n") === e.slice(2).join("\n"), "LICENSE er uendra MIT-tekst"); } else R.ikkje("LICENSE: ikkje kontrollert, ikkje opplasta");
    const not = path.join(app, "NOTICE.md"); if (fs.existsSync(not)) lik(fs.readFileSync(not, "utf8"), X.NOTICE, "NOTICE.md ordrett J3"); else R.ikkje("NOTICE.md: ikkje kontrollert, ikkje opplasta");
    const kode = kjelder.filter(f => f !== "tests/tests.js" && f !== "tests/e2e.py").map(f => [f, fs.readFileSync(path.join(app, f), "utf8")]);
    kode.forEach(([f, t]) => {
      sjekk(!/(fetch|importScripts|sendBeacon|WebSocket|XMLHttpRequest)\s*\(\s*["'`]https?:/.test(t) && !/(src|href)\s*=\s*["']https?:/i.test(t) && !/url\(\s*["']?https?:/i.test(t), "ingen eksterne førespurnader: " + f);
      const urlar = (t.match(/https?:\/\/[^\s"'`)<]+/g) || []).filter(u => !/^https:\/\/www\.udir\.no\/lk20\/mat01-06/.test(u) && !/^http:\/\/www\.w3\.org\/2000\/svg$/.test(u));
      lik(urlar, [], "ingen eksterne URL-ar i kode: " + f);
      sjekk(!/\beval\s*\(|new\s+Function\s*\(/.test(t), "ingen eval/Function: " + f);
    });
    const FORBODE = [/garanterer/i, /\bgaranti\b/i, /100 % original/i, /feilfri/i, /fullt GDPR/i, /GDPR-kompatibel/i, /godkjend av/i, /offisiell/i, /sikker prediksjon/i, /vil gi deg karakter/i, /\blovleg\b/i, /i samsvar med lova/i];
    const LOV = [/utan nokon form for garanti/g, /«som (det|han) er», utan garanti/g, /ikkje (ei |eit )?offisiell[e]?/g, /Den offisielle lisensteksten/g, /ikkje (utvikla, )?godkjend( eller støtta)? av/g, /ikkje offisielle prøver/g, /ikkje ei offisiell fortolking/g];
    kode.forEach(([f, t]) => { let r = t; LOV.forEach(a => { r = r.replace(a, ""); }); FORBODE.forEach(re => sjekk(!re.test(r), "forbode formulering " + re + " i " + f)); });
    const sw = fs.readFileSync(path.join(app, "sw.js"), "utf8"), filer = JSON.parse(sw.match(/const FILES = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
    gruppe("B PWA (T7, statisk)");
    filer.filter(f => f !== "./").forEach(f => { const p = path.join(app, f); if (/icon-\d+\.png$/.test(f) && !fs.existsSync(p)) R.ikkje(f + ": ikkje kontrollert, ikkje opplasta"); else sjekk(fs.existsSync(p), "sw.js-fil finst: " + f); });
    sjekk(/const VERSION = "matte-v15"/.test(sw) && /indexOf\("matte-"\) === 0/.test(sw) && !/catch\s*\(\s*\(\s*\)\s*=>\s*\{\s*\}\s*\)/.test(sw), "ny cacheversjon, slettar berre eigne, svelgjer ikkje feil");
    sjekk(!/skipWaiting\(\)\s*;?\s*\}\s*\)\s*;?\s*$/m.test(sw.split("install")[1].split("message")[0]), "ingen skipWaiting ved installasjon (ingen omlasting midt i økt)");
    const man = JSON.parse(fs.readFileSync(path.join(app, "manifest.webmanifest"), "utf8"));
    sjekk(man.name === "Mattesveip" && man.short_name === "Mattesveip" && man.description === "matematikktrening med sveip for 7. og 10. trinn" && man.display === "standalone" && man.start_url === "./" && man.scope === "./" && man.background_color === "#f4f6f8" && man.theme_color === "#16384a" && man.lang === "nn" && man.icons.length === 2 && man.icons.every(i => i.purpose === "any maskable"), "manifest etter spesifikasjon");
    sjekk(!/8\. og 9\. trinn|etter 8\., 9\./.test(kode.filter(([f]) => f !== "js/lareplan.js").map(x => x[1]).join("\n")), "ingen 8./9. trinn utanfor læreplanteksten");
    sjekk(!/MAT01-05/.test(kode.map(x => x[1]).join("\n")), "ingen MAT01-05");
  } else R.ikkje("filsystem-testar (krev Node)");
  if (node) {
    gruppe("B motivasjonsdesign (T10, statisk)");
    const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url");
    const app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
    const FORBODE10 = [/\bxp\b/i, /\blevel\b/i, /leaderboard/i, /\brangering/i, /toppliste/i, /trofé/i, /\bbadge/i, /achievement/i, /lås opp/i, /belønning/i, /poengsum/i];
    ["js/ui.js", "js/main.js", "index.html", "js/tekst.js", "js/config.js"].forEach(f => { const t = fs.readFileSync(path.join(app, f), "utf8"); FORBODE10.forEach(re => sjekk(!re.test(t), "T10: " + re + " finst ikkje i " + f)); });
    const ui = fs.readFileSync(path.join(app, "js/ui.js"), "utf8");
    sjekk(!/innerHTML/.test(ui), "T9: ui.js bruker aldri innerHTML (elevdata som tekst)");
    sjekk(!/document\.title\s*=\s*[^;]*namn/i.test(ui) && /document\.title = APPTITTEL;/.test(ui) && /const APPTITTEL = "Mattesveip"/.test(ui), "T9: document.title er fast");
    sjekk(!/console\.(log|info|error|warn)\([^)]*namn/i.test(ui + fs.readFileSync(path.join(app, "js/main.js"), "utf8")), "T9: namn blir aldri logga");
    sjekk(/pushState\(st, ""\)/.test(ui) && !/pushState\([^)]*namn/.test(ui), "T9: history.state berre med skjermnamn");
    const idx = fs.readFileSync(path.join(app, "index.html"), "utf8");
    sjekk(/Content-Security-Policy" content="default-src 'self'; script-src 'self'/.test(idx) && !/<script(?![^>]*src=)[^>]*>/.test(idx), "CSP innført, ingen inline-skript");
    sjekk(/navigator\.serviceWorker\.register\("sw\.js"\)/.test(fs.readFileSync(path.join(app, "js/main.js"), "utf8")), "T7: service worker registrert");
  }
  await testarC(R, node, arg);
  await testarP2(R, node);
  await testarP3(R, node);
  await testarP4(R, node);
  await testarP5(R, node);
  await testarA3(R, node);
  await testarV8BC(R, node);
  await testarV8E(R, node);
  R.ikkje("velkomstflyt, Heim, Innstillingar og vilkårsside: testa i tests/e2e.py (Chromium), ikkje i einingstestane");
  return R.res;
}

// ===== MODUL: tests/t_motor.js (delmål C) =====
/** Uavhengig reknar for reine talutrykk (eigen parser, ikkje kjerne.js). */
function uavhengigVerdi(s) {
  s = String(s).replace(/<sup>(\d+)<\/sup>/g, "^$1").replace(/<[^>]+>/g, "").replace(/\u2212/g, "-").replace(/\u00a0| /g, "").replace(/·/g, "*").replace(/:/g, "/").replace(/(\d),(\d)/g, "$1.$2");
  if (!/^[\d.+\-*/^()]+$/.test(s)) return null;
  let i = 0; const tal = () => { const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return +m[0]; };
  // Presedens: potens bind sterkare enn forteikn (−6² = −36).
  const atom = () => { if (s[i] === "(") { i++; const v = sum(); if (s[i++] !== ")") throw 0; return v; } return tal(); };
  const pot = () => { let b = atom(); if (s[i] === "^") { i++; b = Math.pow(b, s[i] === "-" ? (i++, -atom()) : atom()); } return b; };
  const unær = () => { if (s[i] === "-") { i++; return -unær(); } return pot(); };
  const prod = () => { let v = unær(); while (s[i] === "*" || s[i] === "/") { const o = s[i++], w = unær(); v = o === "*" ? v * w : v / w; } return v; };
  const sum = () => { let v = prod(); while (s[i] === "+" || s[i] === "-") { const o = s[i++], w = prod(); v = o === "+" ? v + w : v - w; } return v; };
  try { const v = sum(); return i === s.length ? v : null; } catch (e) { return null; }
}
const tilTal = f => +String(f).replace(/\u2212/g, "-").replace(",", ".");
const kji0 = a => { const tot = a.reduce((x, y) => x + y, 0), e = tot / a.length; return a.reduce((s, o) => s + (o - e) ** 2 / e, 0); };
async function testarC(R, node, arg) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R);
  gruppe("C nøkkel");
  const bas = { id: "x.t", sporsmal: "Ida har 3 eple og får 5 til. Kor mange?", uttrykk: "3 + 5", fasit: "8", retting: { t: "num", v: "8" } };
  const k0 = M.nokkel(bas, 10);
  lik(M.nokkel(Object.assign({}, bas, { sporsmal: "Omar har 3 pærer og får 5 til. Kor mange?" }), 10), k0, "namn og kontekstord påverkar ikkje nøkkelen");
  lik(M.nokkel(Object.assign({}, bas, { uttrykk: "5 + 3", sporsmal: "Ida har 5 eple og får 3 til. Kor mange?" }), 10), k0, "kommutativ omskriving gir same nøkkel");
  sjekk(M.nokkel(Object.assign({}, bas, { uttrykk: "3 + 6", fasit: "9", sporsmal: "Ida har 3 eple og får 6 til." }), 10) !== k0, "ulike tal gir ulik nøkkel");
  sjekk(M.nokkel(Object.assign({}, bas, { uttrykk: "5 − 3", fasit: "2" }), 10) !== k0, "ulik operasjon/svar gir ulik nøkkel");
  sjekk(M.nokkel(bas, 7) !== k0, "trinn inngår i nøkkelen");
  sjekk(M.nokkel(Object.assign({}, bas, { id: "y.t" }), 10) !== k0, "type-ID inngår i nøkkelen");
  { const f = n => ({ id: "n.geo.pytfig", sporsmal: "Finn sida.", uttrykk: "", fasit: "5", retting: { t: "num", v: "5" }, figur: '<svg><path d="M' + n + ' 3"/><text x="1">' + n + ' cm</text></svg>' });
    sjekk(M.nokkel(f(3), 10) !== M.nokkel(f(4), 10), "tal i figuretikettar inngår i nøkkelen");
    const g = Object.assign(f(3), { figur: f(3).figur.replace('3 cm</text>', '3 cm Buss</text>') }); lik(M.nokkel(g, 10), M.nokkel(f(3), 10), "kontekstord i figuren inngår ikkje");
    const k = Object.assign(f(3), { figur: f(3).figur.replace('M3 3', 'M9 9') }); sjekk(M.nokkel(k, 10) !== M.nokkel(f(3), 10), "figurgeometri (t.d. ulik graf) inngår"); }
  { const o = M.lag("p.likn.sett", 4242, 10), f1 = M.fleirval(o, lagRng(1)), f2 = M.fleirval(o, lagRng(2)); sjekk(f1 && f2 && M.nokkel(o, 10) === o.nokkel, "rekkjefølgja på alternativ påverkar ikkje nøkkelen"); }
  gruppe("C generatorkontrakt og determinisme");
  let nullar = 0, ugyldig = 0, fasitAvvist = [];
  const rask = node && process.env.TEST_RASK; // berre for mutasjonstesting: mindre volum, same kontrollar
  const N = rask ? 80 : node ? 1000 : 60;
  for (const t of OPPGAVETYPAR) for (let i = 1; i <= N; i++) {
    const o = M.lag(t.id, i * 2654435761 >>> 0, 10); if (!o) { nullar++; continue; }
    if (/NaN|undefined|Infinity/.test(o.sporsmal + o.uttrykk + o.svar + o.metode)) ugyldig++;
    // Fleirvalsfasit (choice) er ein indeks (tal), slik UI-et sender han. Andre svar blir sende som tekst.
    const svar = o.retting.t === "choice" ? o.fasit : Array.isArray(o.fasit) ? o.fasit : String(o.fasit);
    if (!rett(o.retting, svar).ok && fasitAvvist.length < 5) fasitAvvist.push(t.id);
  }
  sjekk(nullar === 0, N + " genereringar per type utan feil (null: " + nullar + ")"); lik(ugyldig, 0, "ingen NaN/undefined i tekst"); lik(fasitAvvist, [], "fasit blir godkjend av retteverket");
  sjekk(OPPGAVETYPAR.every(t => JSON.stringify(M.lag(t.id, 777, 10)) === JSON.stringify(M.lag(t.id, 777, 10))), "same frø og trinn gir same oppgåve");
  sjekk(OPPGAVETYPAR.filter(t => t.niva <= 2).some(t => M.lag(t.id, 777, 7) && M.lag(t.id, 777, 7).nokkel !== M.lag(t.id, 777, 10).nokkel), "trinn inngår i determinismen");
  lik(OPPGAVETYPAR.filter(t => t.niva === 3).map(t => M.lag(t.id, 5, 7)).filter(Boolean).length, 0, "maksNivaPerTrinn: nivå 3 ikkje på 7. trinn");
  { const gml = brukRng(() => 0.5); let kasta = false; try { for (;;) tilf(); } catch (e) { kasta = true; } brukRng(gml); sjekk(kasta, "vern mot heng: uendeleg generatorløkke blir stoppa"); }
  { let nn = 0; for (let i = 0; i < 30000; i++) if (M.lag("n.stat.soyle", i, 10)) nn++; sjekk(nn === 30000, "n.stat.soyle heng ikkje og gir oppgåve for 30 000 frø"); }
  { const gml = M.TYPE["1.1"].lag; let kasta = false, r; try { r = M.lag("finst.ikkje", 1, 10); } catch (e) { kasta = true; } sjekk(!kasta && r === null, "ukjend type/feil generator stoppar ikkje økta"); }
  gruppe("C uavhengige matematiske kontrollar (T11)");
  const AR = ["1.1", "1.2", "1.3", "1.5", "1.6", "2.2", "2.3", "2.4", "2.5", "p.tal.neg", "p.tal.rekkje", "p.pot.verdi"]; let kontr = 0, avvik = [];
  for (const id of AR) for (let i = 1; i <= 50; i++) { const o = M.lag(id, i * 97 + 3, 10); if (!o || !/^(Rekn ut|Bruk reknerekkjefølgja|Legg saman|Trekk frå|Gong saman|Del)/.test(o.sporsmal)) continue;
    const v = uavhengigVerdi(o.uttrykk); if (v == null || Array.isArray(o.fasit)) continue; kontr++; if (Math.abs(v - tilTal(o.fasit)) > 1e-9 * Math.max(1, Math.abs(v))) avvik.push(id + ": " + o.uttrykk + " ≠ " + o.fasit); }
  R.maal("T11 uavhengig kontrollerte aritmetikkoppgåver: " + kontr);
  sjekk(kontr >= 100, "minst 100 aritmetiske oppgåver kontrollerte uavhengig (" + kontr + ")"); lik(avvik.slice(0, 3), [], "uavhengig utrekning stemmer med fasit");
  { let n = 0, feil = []; for (let i = 1; i <= 60; i++) { const o = M.lag("10.5", i, 10); const tal = M.talAv(o.uttrykk).map(Number); const c = Math.sqrt(tal[0] ** 2 + tal[2] ** 2); n++; if (Math.abs(c - tilTal(o.fasit)) > 1e-9) feil.push(o.uttrykk); } lik(feil, [], "Pytagoras (10.5) uavhengig: " + n); }
  { let feil = []; for (let i = 1; i <= 60; i++) { const o = M.lag("10.3", i, 10); const t = M.talAv(o.sporsmal).map(Number); if (Math.abs(t[0] * t[1] / 2 - tilTal(o.fasit)) > 1e-9) feil.push(o.sporsmal); } lik(feil, [], "trekantareal (10.3) uavhengig"); }
  { let feil = []; for (let i = 1; i <= 60; i++) { const o = M.lag("3.1", i, 10); const [a, b] = M.talAv(o.uttrykk).map(Number), [p, q] = String(o.fasit).split("/").map(Number); const g = (x, y) => y ? g(y, x % y) : x; if (!(p * b === q * a && g(p, q) === 1)) feil.push(o.fasit); } lik(feil, [], "forkorting (3.1) uavhengig: likeverdig og fullt forkorta"); }
  gruppe("C fleirval");
  const NF = rask ? 120 : node ? 1000 : 30; let typarOK = 0, ikkjeStotta = []; const cnt = { 3: 0, 4: 0, 5: 0, 2: 0 }, pos = { 3: [0, 0, 0], 4: [0, 0, 0, 0], 5: [0, 0, 0, 0, 0] };
  let fleireRett = [], dup = [], fyll = 0, lengst = 0, sett = 0, ugyldigAlt = 0;
  const rng = lagRng(2026);
  const POOL = OPPGAVETYPAR.filter(t => !t.samansett); // Mattesveip-poolen: samansette typar er ikkje med (F4/PROMPT 1 C10)
  for (const t of POOL) { let g = 0;
    for (let i = 1; i <= NF; i++) { const o = M.lag(t.id, i * 40503 + 11, 10); const f = o && M.fleirval(o, rng); if (!f) continue; g++; sett++;
      const n = f.alternativ.length; cnt[n] = (cnt[n] || 0) + 1; if (pos[n]) pos[n][f.k]++;
      if (new Set(f.alternativ).size !== n) dup.push(t.id);
      // Matematisk ekvivalente alternativ (0,5 = 1/2 = 2/4) blir avviste: talverdi rekna uavhengig.
      if (["num", "frac", "any"].indexOf(o.retting.t) >= 0) { const v = f.alternativ.map(a => { const x = String(a).replace(/\u2212/g, "-").replace(/\u00a0| /g, "").replace(/[^\d.,/\-]/g, "").replace(",", "."); const p = x.split("/"); return p.length === 2 ? +p[0] / +p[1] : +x; });
        if (v.every(Number.isFinite) && new Set(v.map(z => Math.round(z * 1e9))).size !== n) dup.push(t.id + " (ekvivalent): " + f.alternativ.join(" | ")); }
      if (f.alternativ.some(a => /NaN|undefined|Infinity/.test(a))) ugyldigAlt++;
      if (f.alternativ.some(a => /ingen av|alle dei|kan ikkje avgjerast/i.test(a))) fyll++;
      if (o.retting.t !== "choice") { const c = o.retting.t === "any" ? o.retting.a[0] : o.retting; const r = f.alternativ.map(a => { const raa = String(a).replace(/\u2212/g, "-").replace(/\u00a0/g, "").replace(/ · 10\^/, "*10^").replace(/²/g, "^2").replace(/³/g, "^3").replace(/ · /g, "*").replace(/ /g, "").replace(/≤/, "<=").replace(/≥/, ">="); return rett(c, c.t === "list" ? raa.split("og") : raa).ok; });
        if (r.filter(Boolean).length !== 1 || !r[f.k]) fleireRett.push(t.id + ": " + f.alternativ.join(" | ")); }
      const L = f.alternativ.map(a => String(a).length), mx = Math.max(...L); if (L[f.k] === mx && L.filter(x => x === mx).length === 1) lengst++;
    }
    if (g >= NF * 0.9) typarOK++; else ikkjeStotta.push(t.id); }
  const dekning = typarOK / POOL.length;
  R.maal("fleirval: dekning " + (100 * dekning).toFixed(1) + " % (" + typarOK + "/" + POOL.length + " i poolen), unntak " + ikkjeStotta.join(", ") + "; sett " + sett + "; fordeling " + [3, 4, 5].map(k => k + " alt " + (100 * cnt[k] / sett).toFixed(1) + " %").join(", ") + "; χ²(4) " + kji0(pos[4]).toFixed(2) + ", χ²(3) " + kji0(pos[3]).toFixed(2) + "; rett eintydig lengst " + (100 * lengst / sett).toFixed(1) + " %");
  sjekk(dekning >= 0.85, "fleirvalsdekning ≥ 85 % (" + (100 * dekning).toFixed(1) + " %, unntak: " + ikkjeStotta.join(", ") + ")");
  lik(fleireRett.slice(0, 3), [], "nøyaktig eitt rett alternativ (kontrollert med retteverket)"); lik(dup.slice(0, 3), [], "ingen duplikat og ingen matematisk ekvivalente alternativ"); lik(ugyldigAlt, 0, "ingen ugyldige verdiar i alternativ"); lik(fyll, 0, "ingen fyllalternativ");
  lik(cnt[2] || 0, 0, "aldri 2 alternativ"); sjekk(cnt[4] / sett >= 0.70 && cnt[3] / sett <= 0.25 && cnt[5] / sett <= 0.05, "fordeling 4 ≥ 70 %, 3 ≤ 25 %, 5 ≤ 5 % (" + [3, 4, 5].map(k => k + ":" + (100 * cnt[k] / sett).toFixed(1) + "%").join(" ") + ")");
  const kji = a => { const tot = a.reduce((x, y) => x + y, 0), e = tot / a.length; return a.reduce((s, o) => s + (o - e) ** 2 / e, 0); };
  sjekk(kji(pos[4]) < 11.34, "jamn plassering av rett svar, 4 alt (χ² = " + kji(pos[4]).toFixed(2) + ", grense 11,34 ved p = 0,01)");
  sjekk(kji(pos[3]) < 9.21, "jamn plassering, 3 alt (χ² = " + kji(pos[3]).toFixed(2) + ")");
  sjekk(lengst / sett < 0.40, "ingen avsløring ved lengd: rett svar eintydig lengst i " + (100 * lengst / sett).toFixed(1) + " % av setta");
  { const o = M.lag("2.7", 99, 10); const a = M.fleirval(o, lagRng(7)), b = M.fleirval(o, lagRng(7)); lik(a, b, "fleirval er seedbart"); }
  gruppe("C historikk og vern mot gjentaking");
  { const H = M.nyHistorikk(null), o = M.lag("1.1", 5, 10); o.typeId = "1.1"; M.registrer(H, o); M.registrer(H, o); lik(H.h["1.1"].length, 1, "same nøkkel blir ikkje registrert to gonger");
    const r = M.nyOppgave(H, "1.1", 10, { rng: lagRng(1) }); sjekk(r && r.oppgave.nokkel !== o.nokkel && r.kjelde === "ny", "nyOppgave gir ny nøkkel");
    const H2 = M.nyHistorikk(null); for (let i = 0; i < 7000; i++) { M.registrer(H2, { typeId: "t", nokkel: "k" + i, naer: "n" + i }); } sjekk(H2.h.t.length === 6000, "tak 6000 per type, eldste først ut");
    const H3 = M.nyHistorikk(null); for (let i = 0; i < 100; i++) M.registrer(H3, { typeId: "c", nokkel: "k" + i, naer: "n" + i }, 60); lik(H3.h.c.length, 30, "tak R/2 for typar med lite oppgåverom");
    const H4 = M.nyHistorikk(M.migrerSett ? null : null); sjekk(JSON.stringify(M.tilLagring(H4)).length < 50, "tom historikk er liten");
    const gamal = M.nyHistorikk({ v: 2, h: { v61: ["abc12", "zz9", 5] } }); lik(gamal.h.v61, ["abc12", "zz9"], "migrert v6.1-historikk lesen trygt");
    lik(M.nyHistorikk("øydelagd").h, {}, "øydelagd historikk forkasta utan feil");
    // LRU: «begrensa» type der alle nøklar er brukte
    const HL = M.nyHistorikk(null); const sett2 = new Set(); for (let i = 1; i < 400 && sett2.size < 3; i++) { const z = M.lag("p.geo.eining", i, 10); if (z) sett2.add(z.nokkel); }
    const ingen = M.nyOppgave(Object.assign(M.nyHistorikk(null), { }), "finst.ikkje", 10, { rng: lagRng(2) }); lik(ingen, null, "kan ingen lagast → null (kallaren vel annan type)"); }
  { // full lagring krasjar ikkje
    const H = M.nyHistorikk(null); for (let i = 0; i < 130000; i++) M.registrer(H, { typeId: "t" + (i % 40), nokkel: (i * 2654435761 >>> 0).toString(36), naer: "x" }); let tot = 0; for (const k in H.h) tot += H.h[k].length;
    sjekk(tot <= 120000, "tak 120 000 totalt (" + tot + ")"); sjekk(JSON.stringify(M.tilLagring(H)).length < 1200000, "historikk under 1,2 MB ved fullt tak (" + JSON.stringify(M.tilLagring(H)).length + " byte)"); }
  gruppe("C samansette oppgåver og løysingssteg (infrastruktur)");
  sjekk(M.validerSamansett({ delsporsmal: [{ del: "a", retting: { t: "num", v: "4" }, fasit: "4" }, { del: "b", retting: { t: "num", v: "2.5" }, fasit: "2,5" }] }), "gyldig samansett oppgåve");
  sjekk(!M.validerSamansett({ delsporsmal: [{ del: "a", retting: { t: "num", v: "4" }, fasit: "5" }, { del: "a", retting: { t: "num", v: "1" }, fasit: "1" }] }), "ugyldig: feil fasit og dobbel del");
  sjekk(M.validerSteg(["3x = 12", "x = 4"], "x = 4") && !M.validerSteg(["3x = 12", "x = 5"], "x = 4"), "siste løysingssteg lik fasit");
  gruppe("C skuleformat");
  lik(fmtTal(-2.5), "\u22122,5", "ekte minus og desimalkomma"); lik(fmtTal(12345.5), "12\u00a0345,5", "hardt mellomrom som tusenskilje"); lik(fmtTal(1234), "1234", "fire siffer utan skilje");
  lik(fmtTal(-0.0001, 2), "0,00", "ingen «−0,00»"); lik(fmtKr(1250), "1250\u00a0kr", "heile kroner"); lik(fmtKr(19.9), "19,90\u00a0kr", "kroner med to desimalar"); lik(fmtKr(1999.999), "2000\u00a0kr", "kroner rundar rett");
  lik(fmtProsent(12.5, 1), "12,5\u00a0%", "prosent"); lik(fmtSannsyn(4, 52), "1/13", "sannsyn forkorta"); lik(fmtSannsyn(5, 4), "", "sannsyn > 1 blir avvist"); lik(fmtSannsyn(6, 6), "1", "sikker hending");
  lik(avrund(1.005, 2), 1.01, "avrunding utan flyttalsfeil"); lik(avrund(-2.5, 0), -3, "symmetrisk avrunding"); lik(fmtUttrykk("3*4 - 6/2"), "3 · 4 \u2212 6 : 2", "uttrykk i skuleformat");
  gruppe("C kontekstbank");
  sjekk(M.KONTEKST.namn.length >= 100 && new Set(M.KONTEKST.namn).size === M.KONTEKST.namn.length, "minst 100 unike namn (" + M.KONTEKST.namn.length + ")");
  sjekk(M.KONTEKST.gjenstandar.length * M.KONTEKST.stader.length >= 30 && M.KONTEKST.situasjonar.length >= 10, "minst 30 kontekstar for tekstoppgåver");
  { const a = M.kontekst(lagRng(3)), b = M.kontekst(lagRng(3)); lik(a, b, "kontekst er seedbar"); }
  if (node) { gruppe("C simulering (kort, 6 000 kort)"); const r = simuler(6000, 10, 11); R.maal("simulering 6000: " + JSON.stringify(r)); sjekk(r.eksakteAB === 0, "ingen eksakte gjentakingar for A/B-typar"); sjekk(r.eksakteBegrensa <= Math.ceil(r.kort / 500), "maks éi gjentaking per 500 kort (" + r.eksakteBegrensa + ")"); sjekk(r.naerInnan200 === 0, "ingen nær-duplikat innanfor 200"); sjekk(r.p95ms < 30, "p95 < 30 ms i Node (" + r.p95ms.toFixed(2) + " ms)"); sjekk(r.maksDelType < 0.05, "ingen type dominerer (" + (100 * r.maksDelType).toFixed(2) + " %)"); }
}
/** Simulering av tung bruk: kort fordelt jamt på typar, typebyte når ein type er oppbrukt. */
export function simuler(kort, trinn, fro, opts) {
  opts = opts || {};
  const rng = lagRng(fro || 1), H = opts.historikk || M.nyHistorikk(null), bruk = {}, tid = [];
  // Kortfordeling: kvar type får vekt etter profilen (kapittelvekt × nivåvekt). Samansette typar er ikkje i Mattesveip.
  const vekt = OPPGAVETYPAR.filter(t => !t.samansett).map(t => [t.id, (opts.kapVekt && opts.kapVekt[t.kapittel] || 1) * (opts.nivaVekt && opts.nivaVekt[t.niva] || 1)]);
  const totV = vekt.reduce((a, x) => a + x[1], 0), typar = [];
  vekt.forEach(([id, w]) => { for (let i = 0; i < Math.max(1, Math.round(w * 4)); i++) typar.push(id); });
  let forsokEkstra = 0, eksakteAB = 0, eksakteBegrensa = 0, typebyte = 0, naerInnan200 = 0; const sett = new Map(), begrensa = new Set(), sisteNaer = {}, pause = {}; let sisteLRU = -1e9;
  for (const k in H.h) H.h[k].forEach(x => sett.set(x, -1)); // forhistorie tel med: gjentaking av gamle nøklar blir oppdaga
  for (let i = 0; i < kort; i++) {
    // Oppbrukte typar får pause i 500 kort (vern mot gjentaking: kallaren vel annan type).
    const vel = () => { for (let f = 0; f < 50; f++) { const x = typar[Math.floor(rng() * typar.length)]; if (!(pause[x] > i)) return x; } return typar[Math.floor(rng() * typar.length)]; };
    let id = vel(), r = null; const t0 = performance.now();
    for (let f = 0; f < 20 && !r; f++) { r = M.nyOppgave(H, id, trinn, { rng, begrensa: begrensa.has(id) && i - sisteLRU >= 500 }); if (!r) { begrensa.add(id); pause[id] = i + 500; typebyte++; id = vel(); } }
    tid.push(performance.now() - t0); if (!r) continue;
    const o = r.oppgave; M.fleirval(o, rng); forsokEkstra += r.forsok - 1;
    if (r.kjelde === "lru") sisteLRU = i;
    if (sett.has(o.nokkel)) { if (r.kjelde === "lru" && begrensa.has(id)) eksakteBegrensa++; else eksakteAB++; } sett.set(o.nokkel, i);
    const nv = sisteNaer[id] || (sisteNaer[id] = []); if (r.kjelde === "ny" && nv.indexOf(o.naer) >= 0) naerInnan200++; nv.push(o.naer); if (nv.length > 200) nv.shift();
    M.registrer(H, o); bruk[id] = (bruk[id] || 0) + 1;
  }
  tid.sort((a, b) => a - b);
  void totV;
  return { kort, eksakteAB, eksakteBegrensa, naerInnan200, typebyte, begrensa: begrensa.size, avvisteSnitt: forsokEkstra / kort, p95ms: tid[Math.floor(tid.length * 0.95)], maksDelType: Math.max(...Object.values(bruk)) / kort, historikkByte: JSON.stringify(M.tilLagring(H)).length };
}

// ===== MODUL: tests/kapasitet.js (underkommando «kapasitet») =====
export function kapasitet(ids, maksUnike, maksTrekk) {
  const ut = {};
  (ids || OPPGAVETYPAR.map(t => t.id)).forEach(id => { const s = new Set(); let n = 0; while (s.size < maksUnike && n < maksTrekk) { const x = lagMedFro(id, (Math.imul(n, 2654435761) + 12345) >>> 0 || 1); n++; if (x) s.add(x.sporsmal + "|" + x.uttrykk + "|" + x.svar + "|" + (x.tabell || "") + "|" + (x.kode || "") + "|" + (x.figur || "")); } ut[id] = { unike: s.size, trekk: n }; });
  return ut;
}

/** Kapasitet med kanonisk nøkkel (delmål C): unike nøklar per type, stopp ved maksUnike eller maksTrekk. */
export function kapasitetKanonisk(maksUnike, maksTrekk, del, delar) {
  const ut = {}; del = del || 0; delar = delar || 1;
  for (const t of OPPGAVETYPAR.filter((x, i) => i % delar === del)) { const s = new Set(); let n = 0, tom = 0; while (s.size < maksUnike && n < maksTrekk && tom < 40000) { const o = M.lag(t.id, (Math.imul(n, 2654435761) + 777) >>> 0 || 1, 10); n++; if (o) { const f = s.size; s.add(o.nokkel); tom = s.size === f ? tom + 1 : 0; } } ut[t.id] = { R: s.size, trekk: n, niva: s.size >= 5000 ? "A" : s.size >= 1500 ? "B" : "C" }; }
  return ut;
}

// ===== MODUL: tests/t_prompt2.js (oppgåveinnhald, tipsbank, kompetansemodell, læreplankopling) =====
/** Uavhengig tolk for den Python-delmengda oppgåvene bruker (testverktøy, ikkje appkode). Omset til JS og køyrer. */
export function koyrPython(kode) {
  const ut = [], linjer = String(kode).split("\n"), js = [], stakk = [0], namn = new Set();
  // Splittar på toppnivå (utanfor parentesar og klammer).
  const del = (e, erOp) => { const d = []; let dj = 0, st = 0; for (let i = 0; i < e.length; i++) { const c = e[i]; if (c === "(" || c === "[") dj++; else if (c === ")" || c === "]") dj--; else if (!dj) { const op = erOp(e, i); if (op) { d.push(e.slice(st, i), op); i += op.length - 1; st = i + 1; } } } d.push(e.slice(st)); return d.map(x => x.trim()); };
  const multOp = (e, i) => { if (e.startsWith("//", i)) return "//"; if (e[i] === "*" && e[i + 1] !== "*" && e[i - 1] !== "*") return "*"; if (e[i] === "/" ) return "/"; if (e[i] === "%") return "%"; return null; };
  const addOp = (e, i) => { if ((e[i] === "+" || e[i] === "-") && i > 0 && /[\w)\]\s]/.test(e[i - 1]) && e.slice(0, i).trim() && !/[*\/%+\-(,]$/.test(e.slice(0, i).trim())) return e[i]; return null; };
  const ledd = e => { const d = del(e, multOp); let acc = "(" + faktor(d[0]) + ")"; for (let i = 1; i < d.length; i += 2) acc = d[i] === "//" ? "Math.floor(" + acc + " / (" + faktor(d[i + 1]) + "))" : "(" + acc + " " + d[i] + " (" + faktor(d[i + 1]) + "))"; return acc; };
  const faktor = f => f.replace(/\(([^()]*)\)/g, (m, inn) => "(" + aritm(inn) + ")");
  const aritm = e => { if (/,/.test(e) && !/[(\[]/.test(e)) return e.split(",").map(x => aritm(x.trim())).join(", "); const d = del(e, addOp); let acc = ledd(d[0]); for (let i = 1; i < d.length; i += 2) acc = "(" + acc + " " + d[i] + " " + ledd(d[i + 1]) + ")"; return acc; };
  const uttr = e => { const m = /^(.+?)\s*(<=|>=|==|!=|<|>)\s*(.+)$/.exec(e); if (!m) return aritm(e); return aritm(m[1]) + " " + ({ "==": "===", "!=": "!==" }[m[2]] || m[2]) + " " + aritm(m[3]); };
  for (const raa of linjer) {
    if (!raa.trim()) continue; const ind = raa.match(/^ */)[0].length, l = raa.trim();
    while (ind < stakk[stakk.length - 1]) { stakk.pop(); js.push("}"); }
    let m;
    if ((m = /^for (\w+) in range\((.+)\):$/.exec(l))) { const a = m[2].split(",").map(x => aritm(x.trim())); const [fra, til, steg] = a.length === 1 ? ["0", a[0], "1"] : [a[0], a[1], a[2] || "1"]; namn.add(m[1]); js.push("for (" + m[1] + " = " + fra + "; " + m[1] + " < " + til + "; " + m[1] + " += " + steg + ") {"); stakk.push(ind + 4); }
    else if ((m = /^while (.+):$/.exec(l))) { js.push("while (" + uttr(m[1]) + ") {"); stakk.push(ind + 4); }
    else if ((m = /^if (.+):$/.exec(l))) { js.push("if (" + uttr(m[1]) + ") {"); stakk.push(ind + 4); }
    else if (l === "else:") { js.push("else {"); stakk.push(ind + 4); }
    else if ((m = /^def (\w+)\((.*)\):$/.exec(l))) { js.push("function " + m[1] + "(" + m[2] + ") {"); stakk.push(ind + 4); }
    else if ((m = /^return (.+)$/.exec(l))) js.push("return " + aritm(m[1]) + ";");
    else if ((m = /^print\((.+)\)$/.exec(l))) js.push("ut.push(" + aritm(m[1]) + ");");
    else if ((m = /^(\w+), (\w+) = (.+), (.+)$/.exec(l))) { namn.add(m[1]); namn.add(m[2]); js.push("[" + m[1] + ", " + m[2] + "] = [" + aritm(m[3]) + ", " + aritm(m[4]) + "];"); }
    else if ((m = /^(\w+) = \[(.*)\]$/.exec(l))) { namn.add(m[1]); js.push(m[1] + " = [" + m[2] + "];"); }
    else if ((m = /^(\w+) = (.+)$/.exec(l))) { namn.add(m[1]); js.push(m[1] + " = " + aritm(m[2]) + ";"); }
    else throw new Error("ukjend linje: " + l);
  }
  while (stakk.length > 1) { stakk.pop(); js.push("}"); }
  const hjelp = "const sum = a => a.reduce((x, y) => x + y, 0), len = a => a.length, max = a => Math.max(...a), min = a => Math.min(...a);";
  const dekl = namn.size ? "let " + [...namn].join(", ") + ";" : "";
  new Function("ut", hjelp + dekl + js.join("\n"))(ut);  // berre i testmiljøet
  return ut[ut.length - 1];
}
const brokVerdi = f => { const s = String(f).replace(/\u2212/g, "-").replace(",", "."); const p = s.split("/"); return p.length === 2 ? +p[0] / +p[1] : +s; };
const nTal = s => M.talAv(s).map(Number);
/** Uavhengige kontrollar per kapittel: rekna frå teksten i oppgåva, ikkje frå generatoren. */
const UAVHENGIG = {
  h1: ["1.1", o => { const v = uavhengigVerdi(o.uttrykk); return v; }],
  h2: ["4.4", o => { const [a, b, c, d] = nTal(o.uttrykk); return a * c / (b * d); }],
  h3: ["5.3", o => { const [p, N] = nTal(o.sporsmal.replace(/\u00a0/g, "")); return p * N / 100; }],
  h4: ["n.pot.kubikkrot", o => { const t = nTal((o.uttrykk || "") + " " + o.sporsmal.replace(/\u00a0/g, "")); return Math.cbrt(t[0]); }],
  h5: ["n.alg.arealpoly", o => { const t = nTal(o.sporsmal), x = 3, minus = /−/.test(o.sporsmal.split(")")[1] || ""); return (x + t[0]) * (x + (minus ? -t[1] : t[1])); }, o => { const L = /\(<i>(\w)<\/i>/.exec(o.sporsmal)[1]; return uavhengigVerdi(String(o.fasit).replace(/²/g, "^2").replace(new RegExp("(\\d)" + L, "g"), "$1*3").replace(new RegExp(L, "g"), "3")); }],
  h6: ["n.likn.settlag", o => { const t = nTal(o.sporsmal); if (/differansen/.test(o.sporsmal)) return (t[0] + t[1]) / 2; return t[0] * t[1] / (t[0] + 1); }, o => +/x=(-?\d+)/.exec(o.fasit)[1]],
  h7: ["9.7", o => { const [x1, y1, x2, y2] = nTal(o.uttrykk); return (y2 - y1) / (x2 - x1); }],
  h8: ["6.7", o => { const [v, m] = nTal(o.sporsmal); return v * m / 60; }],
  v1: ["10.3", o => { const [g, h] = nTal(o.sporsmal); return g * h / 2; }],
  v2: ["n.geo.forstorring", o => { const [a, b, W] = nTal(o.sporsmal.replace(/\u00a0/g, "")); return b * W / a; }],
  v3: ["10.4", o => { const [a, b, c] = nTal(o.sporsmal); return a * b * c; }],
  v4: ["11.1", o => { const t = nTal(o.uttrykk); return t.reduce((x, y) => x + y, 0) / t.length; }],
  v5: ["15.5", o => { const t = nTal(o.sporsmal); return t[1] * t[3] / (t[0] * t[2]); }],
  v6: ["n.oko.annuitet", o => { const [L, nn, T] = nTal(o.sporsmal.replace(/\u00a0/g, "")); return /renter/.test(o.sporsmal.split(".").slice(-1)[0] + o.sporsmal.slice(-40)) ? T * nn - L : T * nn; }],
  v7: ["n.funk.modellgyldig", o => { const [D0, r] = nTal(o.sporsmal.replace(/\([^)]*\)/g, " ")); return D0 / r; }],
  v8: ["*prog", o => koyrPython(o.kode)]
};
async function testarP2(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R);
  gruppe("P2-A oppgåveinnhald");
  const t10 = L.oppgavetyparFor(10), kap = id => L.kapittelAv(id);
  sjekk(t10.length >= 240, "minst 240 typar på 10. trinn (" + t10.length + ")");
  ["h4", "v2", "v7", "v8"].forEach(k => sjekk(t10.filter(id => kap(id) === k).length >= 12, "tynt kapittel " + k + " har minst 12 typar (" + t10.filter(id => kap(id) === k).length + ")"));
  const sam = OPPGAVETYPAR.filter(t => t.samansett); sjekk(sam.length >= 20, "minst 20 samansette typar (" + sam.length + ")");
  { let feil = []; sam.forEach(t => { for (let i = 1; i <= (node ? 200 : 20); i++) { const o = M.lag(t.id, i * 97, 10); if (!o || !M.validerSamansett(o) || !o.delsporsmal.every((d, j) => d.del === "abcdefgh"[j])) { feil.push(t.id); break; } } }); lik(feil, [], "samansette oppgåver: gyldige delspørsmål med eiga retting"); }
  { const medSteg = OPPGAVETYPAR.filter(t => { const o = M.lag(t.id, 5, 10); return o && o.steg; }); let feil = [];
    medSteg.forEach(t => { for (let i = 1; i <= (node ? 200 : 20); i++) { const o = M.lag(t.id, i * 131, 10); if (o && o.steg && !M.validerSteg(o.steg, o.fasit)) { feil.push(t.id + ": " + o.steg.slice(-1)[0] + " ≠ " + o.fasit); break; } } });
    sjekk(medSteg.length >= 40, "løysingssteg for minst 40 typar (" + medSteg.length + ")"); lik(feil.slice(0, 3), [], "siste løysingssteg er lik fasit"); R.maal("løysingssteg: " + medSteg.length + " typar"); }
  { // SVG: alternativ tekst, ingen faste fargar (mørk modus), breidd ≤ 360
    let feil = []; OPPGAVETYPAR.forEach(t => { for (let i = 1; i <= 20; i++) { const o = M.lag(t.id, i * 17, 10); if (!o || !o.figur) continue; const f = String(o.figur), w = +((/viewBox="0 0 (\d+)/.exec(f) || [])[1] || 0);
      if (!/role="img"/.test(f) || !/aria-label="[^"]{12,}"/.test(f)) feil.push(t.id + " alt-tekst"); if (w > 360) feil.push(t.id + " breidd " + w);
      if (t.id.split(".").length && /^n\.(pot|geo\.(formlikfig|skyggefig)|alg|s)\./.test(t.id) && /(fill|stroke)="#/.test(f)) feil.push(t.id + " fast farge"); } });
    lik([...new Set(feil)].slice(0, 4), [], "figurar har alternativ tekst, passar på 360 px, nye figurar brukar temafargar");
    const figKap = ["v1", "v2", "v3", "v4", "v7", "h7"].map(k => { const ids = t10.filter(id => kap(id) === k); const mf = ids.filter(id => { const o = M.lag(id, 3, 10); return o && (o.figur || o.tabell || /<table/.test(o.uttrykk)); }); return [k, mf.length / ids.length]; });
    const geoStatFunk = figKap.reduce((a, x) => a + x[1], 0) / figKap.length; R.maal("del med figur/tabell i geometri, statistikk og funksjonar: " + figKap.map(x => x[0] + " " + Math.round(100 * x[1]) + " %").join(", "));
    sjekk(geoStatFunk >= 0.2, "minst 20 % av typane i geometri, statistikk og funksjonar har figur, graf eller tabell (" + Math.round(100 * geoStatFunk) + " %)"); }
  { // metadata
    let feil = []; OPPGAVETYPAR.forEach(t => { const m = L.META[t.id], tk = L.TRINNKART[t.id]; if (!m || [1, 2, 3].indexOf(m[2]) < 0 || !tk || !tk.fraTrinn || !tk.kjerneTrinn) feil.push(t.id); }); lik(feil, [], "alle typar har kapittel, vanskegrad, fraTrinn og kjerneTrinn"); }
  { // statisk: ingen hardkoda trinn i oppgåvetekst, nynorsk ordliste
    if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"); const app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
      const nyKode = fs.readFileSync(path.join(app, "js/oppgaver-3.js"), "utf8").split("// ===== MODUL: js/tasks/nye-v7.js =====")[1] || "";
      sjekk(!/\b(7|10)\.\s?(trinn|klasse)|klassing/.test(nyKode), "nye oppgåvetypar hardkodar ikkje trinn");
      const BOKMAL = /(?<![\p{L}])(ikke|hvor|hva|hvis|jeg|deg selv|regn ut|mye|mange ganger|løs likningen|nå)(?![\p{L}])/iu; // unicode-grenser: «når» er ikkje «nå»
      let treff = []; OPPGAVETYPAR.filter(t => /^n\.(pot|geo\.|funk\.|prog|alg|likn|oko|stat\.(trend|modelldata)|s\.)/.test(t.id)).forEach(t => { const o = M.lag(t.id, 11, 10); const tekst = [o.sporsmal, o.metode, (o.delsporsmal || []).map(d => d.sporsmal).join(" ")].join(" ").replace(/<[^>]+>/g, " "); const m = BOKMAL.exec(tekst); if (m) treff.push(t.id + ": " + m[0]); });
      lik(treff.slice(0, 3), [], "nynorsk ordliste: ingen bokmålsord i nye typar");
    } else R.ikkje("statisk tekstsøk (krev Node)"); }
  gruppe("P2-A uavhengig fagleg kontroll (T11, minst 10 per kapittel)");
  { const per = {}; let avvik = [];
    for (const k of Object.keys(UAVHENGIG)) { const [id, f, fasitF] = UAVHENGIG[k]; const ids = id === "*prog" ? OPPGAVETYPAR.filter(t => t.kapittel === "v8" && !t.samansett).map(t => t.id) : [id]; per[k] = 0;
      for (const tid of ids) for (let i = 1; i <= 12; i++) { const o = M.lag(tid, i * 7907 + 5, 10); if (!o) continue; let v; try { v = f(o); } catch (e) { avvik.push(tid + " kontrollfeil " + e.message); continue; } if (v == null || !Number.isFinite(v)) continue;
        const fasit = fasitF ? fasitF(o) : brokVerdi(o.fasit); per[k]++; if (Math.abs(v - fasit) > 1e-6 * Math.max(1, Math.abs(v))) avvik.push(tid + ": " + v + " ≠ " + o.fasit); } }
    R.maal("T11 uavhengig per kapittel: " + JSON.stringify(per)); lik(avvik.slice(0, 4), [], "uavhengig utrekning stemmer med fasit");
    sjekk(Object.values(per).every(x => x >= 10) && Object.keys(per).length === 16, "minst 10 uavhengig kontrollerte oppgåver i kvart av dei 16 kapitla"); }
  { lik(koyrPython("s = 0\nfor i in range(1, 5):\n    s = s + i\nprint(s)"), 10, "Python-tolken (testverktøy) reknar rett"); lik(koyrPython("a = 12\nb = 18\nwhile b != 0:\n    a, b = b, a % b\nprint(a)"), 6, "Python-tolken: tuppel og while"); lik(koyrPython("b = 1000\nb = b + b * 7 // 100\nprint(b)"), 1070, "Python-tolken: heiltalsdeling med Python-presedens"); lik(koyrPython("x = 3\nif x < 2:\n    y = 1\nelse:\n    y = 2\nprint(y * x ** 2)"), 18, "Python-tolken: if/else og potens"); }
  gruppe("P2-B tipsbank");
  { const T = X.TIPSBANK, felt = ["id", "kapittel", "oppgavetypar", "trinnFra", "trinnTil", "vanskegrad", "tekst", "relevans"];
    sjekk(T.length >= 80, "minst 80 tips (" + T.length + ")"); sjekk(X.tipsFor(7).length >= 30, "minst 30 tips for 7. trinn (" + X.tipsFor(7).length + ")");
    L.KAPITTEL.forEach(c => sjekk(T.filter(t => t.kapittel === c.id).length >= 4, "minst 4 tips i " + c.id));
    lik(T.filter(t => !felt.every(f => t[f] != null)).map(t => t.id), [], "alle tips har alle felt"); sjekk(new Set(T.map(t => t.id)).size === T.length, "unike tips-ID-ar");
    lik(T.filter(t => t.oppgavetypar.some(id => !L.META[id])).map(t => t.id), [], "tips viser berre til typar som finst");
    sjekk(X.tipsFor(7).every(t => t.trinnFra <= 7) && X.tipsFor(10).length === T.length, "trinnfilter");
    lik(T.filter(t => /\b(7|8|9|10)\.\s?(trinn|klasse)|klassing|tentamen|eksamen/i.test(t.tekst)).map(t => t.id), [], "ingen tips nemner eit bestemt trinn");
    sjekk(T.filter(t => /\{namn\}/.test(t.tekst)).length / T.length <= C.PERSONLEG.namnMaksDelTips, "{namn} i maks 5 % av tipsa");
    sjekk(T.filter(t => /\{namn\}/.test(t.tekst)).every(t => !/\{namn\}/.test(T.medNamnReserve ? "" : t.tekst.replace(/,?\s*\{namn\}/, ""))), "tips med {namn} har reserveformulering utan namn");
    const FORB = /garanter|feilfri|offisiell|godkjend av|xp\b|\blevel|poengsum|trofé|belønning|lås opp|du er dårleg|du har ikkje øvd/i;
    lik(T.filter(t => FORB.test(t.tekst)).map(t => t.id), [], "ingen forbodne eller pressande formuleringar i tips");
    lik(T.filter(t => t.tekst.length > 220).map(t => t.id), [], "tipsa er korte (≤ 220 teikn)"); }
  gruppe("P2-C læreplankopling");
  { lik(L.validerKopling(), [], "koplinga er gyldig (skjema, ID-ar, alle typar kopla eller støtte, alle vurderbare mål har type, trinnkonsistens)");
    sjekk(L.KOPLING.find(m => m.id === "M10-07").vurderbar === "nei", "M10-07 (utforskande arbeid) er ikkje vurderbart");
    sjekk(L.KOPLING.every(m => m.grunngjeving && m.tema), "alle mål har tema og grunngjeving");
    sjekk(L.maalFor(10).every(m => L.KOPLING.some(k => k.id === m.id)), "alle mål etter 10. trinn er med i koplinga");
    sjekk(L.KAPITTEL.every(c => c.g.some(id => L.koplingFor(id).length) || L.STOTTE_KAPITTEL[c.id]), "kvart kapittel har eit mål eller ei grunngjeven støtteferdigheit");
    sjekk(L.LAEREPLAN_META.kode && L.LAEREPLAN_META.hentaDato && L.LAEREPLAN_META.verifisert != null, "kode, hentaDato og verifisert finst");
    lik(L.kapittelFor(10).length, 16, "kapittellista blir bygd frå koplinga og trinnkartet"); lik(L.kapittelFor(99), [], "ugyldig trinn gir tom liste utan krasj"); }
  gruppe("P2-C kompetansemodell");
  { const t0 = Date.UTC(2026, 10, 1, 10), e = (i, r, fmt, g) => ({ t: t0 + i * 864e5, g: g || "3.1", c: "h2", r, fmt: fmt || "ft", alt: 4, k: 10 });
    lik(T.statusFor([]).status, "Ikkje prøvd", "0 svar gir «Ikkje prøvd»"); lik(T.statusFor([]).skaar, null, "«Ikkje prøvd» har ingen skår (aldri låg skår)");
    lik(T.hentStatus("type", "finst.ikkje", [e(1, 0)]).status, "Ikkje prøvd", "ukjend type utan svar er «Ikkje prøvd»");
    let mono = true, prev = -1; for (let k = 0; k <= 12; k++) { const L2 = []; for (let i = 0; i < 12; i++) L2.push(e(i, i >= 12 - k ? 2 : 0)); const s = T.skaar(L2); if (s < prev - 1e-12) mono = false; prev = s; } sjekk(mono, "monotoni: fleire rette svar gir aldri lågare skår");
    const berreMC = []; for (let i = 0; i < 30; i++) berreMC.push(e(i, 2, "mc")); sjekk(T.statusFor(berreMC).status !== "Godt dokumentert", "berre fleirval gir ikkje «Godt dokumentert» (" + T.statusFor(berreMC).status + ")");
    const fullt = []; for (let i = 0; i < 14; i++) fullt.push(e(i, 2, i % 2 ? "ft" : "mc")); lik(T.statusFor(fullt).status, "Godt dokumentert", "fritekst og fleirval over fleire dagar kan gi «Godt dokumentert»");
    const F = (o) => T.statusFraTal(Object.assign({ n: 12, vekt: 6, skaar: 0.7, dagar: 3, fritekst: 4 }, o)).status;
    lik(F({ skaar: 0.55 }), "På god veg", "terskel 0,55 nøyaktig: På god veg"); lik(F({ skaar: 0.5499 }), "Under utvikling", "rett under 0,55: Under utvikling");
    lik(F({ skaar: 0.80 }), "Godt dokumentert", "terskel 0,80 nøyaktig med nok grunnlag"); lik(F({ skaar: 0.7999 }), "På god veg", "rett under 0,80");
    lik(F({ skaar: 0.9, n: 11 }), "På god veg", "11 svar er for lite for «Godt dokumentert»"); lik(F({ skaar: 0.9, dagar: 2 }), "På god veg", "2 dagar er for lite");
    lik(F({ skaar: 0.9, fritekst: 3 }), "På god veg", "3 fritekstsvar er for lite"); lik(F({ n: 4, vekt: 4 }), "Lite grunnlag", "4 svar: Lite grunnlag"); lik(F({ n: 5, vekt: 2.99 }), "Lite grunnlag", "vekt under 3: Lite grunnlag"); lik(F({ n: 5, vekt: 3 }), "På god veg", "5 svar og vekt 3: vurderbar");
    const mange = []; for (let i = 0; i < 5000; i++) mange.push(e(i % 40, i % 3 ? 2 : 0)); sjekk(Number.isFinite(T.skaar(mange)) && T.statusFor(mange).status, "svært mange svar gir gyldig status");
    sjekk(!("karakterestimat" in T) && !("karakterFor" in T) && !("karakter" in T) && !("karakterSpenn" in T), "A1: karakterestimat, karakterFor, karakter og karakterSpenn er fjerna");
    { const k10 = [{ t: t0, g: "3.1", c: "h2", r: 1, fmt: "mc", alt: 4, k: 10 }]; lik(+T.svarVerdi(k10[0]).toFixed(6), +(1 / 3).toFixed(6), "regresjon P3: trinnfeltet k = 10 blir ikkje tolka som 10 alternativ"); }
    lik(+T.svarVerdi({ r: 2, fmt: "mc", alt: 4 }).toFixed(6), 1, "fleirval rett første forsøk: verdi 1"); lik(+T.svarVerdi({ r: 1, fmt: "mc", alt: 4 }).toFixed(6), +(1 / 3).toFixed(6), "fleirval rett andre forsøk: gjettekorrigert 1/3");
    const tr = []; for (let i = 0; i < 6; i++) tr.push(e(i, 0)); for (let i = 6; i < 12; i++) tr.push(e(i, 2)); sjekk(T.paaVegOpp(tr) && T.trend(tr) > 0, "trend og «På veg opp»"); lik(T.trend(tr.slice(0, 7)), null, "under 8 svar: ingen trend");
    sjekk(T.repeterSnart([e(0, 2)], "2026-12-13") === true, "«Repeter snart» etter lang pause");
    // konsistens: same data gir same status på type-, kapittel- og målnivå når berre éin type er brukt
    const ein = []; for (let i = 0; i < 14; i++) ein.push(Object.assign(e(i, 2, i % 2 ? "ft" : "mc", "p.alg.kvadset"), { c: "h5" }));
    const a1 = T.hentStatus("type", "p.alg.kvadset", ein), a2 = T.hentStatus("kapittel", "h5", ein), a3 = T.hentStatus("maal", "M10-01", ein);
    lik([a1.status, a2.status, a3.status], [a1.status, a1.status, a1.status], "konsistens mellom type, kapittel og mål"); lik(T.hentStatus("maal", "M10-07", ein).status, "Ikkje vurderbart i appen", "mål som ikkje kan vurderast"); }
}


/** Åtte syntetiske elevprofilar (PROMPT 2 A6). Fordelinga er ei enkel kortfordeling, ikkje den adaptive modellen (PROMPT 3). */
export const PROFILAR = {
  "ny elev": {},
  "høg meistring": { nivaVekt: { 1: 0.5, 2: 1, 3: 3 } },
  "strevar med grunnleggjande rekning": { kapVekt: { h1: 4, h2: 4, h3: 3, h8: 2 }, nivaVekt: { 1: 3, 2: 1, 3: 0.3 } },
  "sterk i algebra, svak i geometri": { kapVekt: { v1: 4, v2: 4, v3: 4 } },
  "god på fleirval, svak på fritekst": { nivaVekt: { 1: 2, 2: 1, 3: 1 } },
  "mange eigenvurderte hol": { kapVekt: { v5: 6, v6: 6, h4: 4 } },
  "gammal historikk og repetisjonsbehov": { forhistorie: 20000 },
  "framgang etter tidlegare feil": { kapVekt: { h5: 3, h6: 3, h7: 2 } }
};
export function simulerProfilar(totalKort) {
  const per = Math.floor(totalKort / Object.keys(PROFILAR).length), ut = {};
  Object.keys(PROFILAR).forEach((namn, i) => { const p = PROFILAR[namn], H = M.nyHistorikk(null);
    if (p.forhistorie) simuler(p.forhistorie, 10, 900 + i, { historikk: H });
    ut[namn] = simuler(per, 10, 100 + i, Object.assign({ historikk: H }, p)); });
  return ut;
}

// ===== MODUL: tests/t_prompt3.js (sveipemotor, adaptivt val, tips, milepælar, tilbakemelding, Øv meir, prøver) =====
async function testarP3(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R), N = node && !process.env.TEST_RASK ? 1 : 0.2;
  const t0 = Date.UTC(2026, 10, 1, 9), E = (i, g, r, o) => Object.assign({ t: t0 + i * 3600e3, g, c: L.kapittelAv(g), r, fmt: "ft", k: 10 }, o || {});
  gruppe("P3-A sveipetilstand");
  { const k = T.nyttKort({ typeId: "1.1" }, "mc", null); let r = T.svarKort(k, true); lik([r.ferdig, r.r, r.logg, k.status], [true, 2, true, "svart"], "rett første forsøk: r = 2, logga éin gong");
    r = T.svarKort(k, true); lik(r.logg, false, "eit ferdig kort tel ikkje to gonger");
    const k2 = T.nyttKort({}, "mc"); lik(T.svarKort(k2, false).ferdig, false, "feil første forsøk: ikkje ferdig"); lik(T.svarKort(k2, true).r, 1, "rett andre forsøk: r = 1");
    const k3 = T.nyttKort({}, "ft"); T.svarKort(k3, false); lik(T.svarKort(k3, false).r, 0, "to feil: r = 0");
    const k4 = T.nyttKort({}, "mc"); lik(T.opneFasit(k4), "fasit", "fasit opna utan svar"); lik(T.svarKort(k4, true).logg, false, "fasit opna gir ikkje «løyst», og svarKort loggar ikkje på nytt (v8.0: løysinga er logga éin gong av opneFasit)");
    const k5 = T.nyttKort({}, "mc"); lik([k5.status, k5.logga], ["ny", false], "hoppa over (ikkje svart) er ikkje ein feil og blir ikkje logga"); }
  sjekk(!("registrerAktivDag" in T) && !("dagsmaal" in C.OPPGAVEMENGD), "A1: registrerAktivDag og dagsmålet er fjerna");
  gruppe("P3-B adaptivt val");
  { const logg = []; let i = 0;
    ["1.1", "1.2", "3.1", "5.3", "7.1"].forEach(g => { for (let j = 0; j < 14; j++) logg.push(E(i++ + j * 30, g, j % 2 ? 2 : 2, { fmt: j % 2 ? "ft" : "mc" })); }); // meistring
    ["4.4", "8.3"].forEach(g => { for (let j = 0; j < 6; j++) logg.push(E(i++, g, j % 2 ? 0 : 0)); }); // gjentekne feil
    ["9.1", "2.4", "6.1"].forEach(g => { [2, 0, 1].forEach(r => logg.push(E(i++, g, r))); }); // utfordring: lite grunnlag, éin feil
    const f = T.fordeling(logg), tot = Object.values(f).reduce((a, b) => a + b, 0), rng = lagRng(77), tel = { meistring: 0, utfordring: 0, kunnskapshol: 0, nye: 0 };
    for (let n = 0; n < 10000 * N; n++) { const v = T.velType(logg, { trinn: 10, rng, iDag: "2026-12-13" }); tel[v.kategori]++; }
    const n0 = 10000 * N; R.maal("adaptiv fordeling (" + n0 + " trekk): " + Object.keys(tel).map(k => k + " " + (100 * tel[k] / n0).toFixed(1) + " % (mål " + (100 * f[k] / tot).toFixed(1) + " %)").join(", "));
    sjekk(Object.keys(tel).every(k => Math.abs(tel[k] / n0 - f[k] / tot) < 0.03), "fordelinga over " + n0 + " trekk følgjer ADAPTIV (±3 prosentpoeng)");
    const kl1 = T.klassifiser(logg, T.typePool(10, { fleirval: true }), { iDag: "2026-12-13" }), kl2 = T.klassifiser(logg, T.typePool(10, { fleirval: true }), { iDag: "2026-12-13", datoFaktor: 1 });
    lik(JSON.stringify(kl1), JSON.stringify(kl2), "A1: datofaktoren finst ikkje lenger (ctx-feltet blir ignorert)");
    const kc = T.klassifiser([], T.typePool(10, { typar: ["1.1"] }), { kapasitet: { "1.1": "C" } }).nye[0].w, ka = T.klassifiser([], T.typePool(10, { typar: ["1.1"] }), {}).nye[0].w;
    sjekk(Math.abs(kc / ka - C.ADAPTIV.vekt.nivaC) < 1e-9, "nivå C-typar blir sjeldnare trekte (vekt × " + C.ADAPTIV.vekt.nivaC + ")");
    const eig = T.klassifiser([], T.typePool(10, { typar: ["1.1"] }), { eigen: { "1.1": { aktiv: true } } }); sjekk(eig.kunnskapshol.length === 0 && eig.nye.length === 1, "A1: eigenvurdering blir ikkje lesen i klassifiser");
    const ein = [E(0, "4.4", 0)], k1 = T.klassifiser(ein, T.typePool(10, { typar: ["4.4"] }), {}); sjekk(k1.utfordring.length === 1 && !k1.kunnskapshol.length, "enkeltfeil er ikkje gjentekne feil");
    const v1 = T.velType(logg, { trinn: 10, rng, okt: ["1.1", "1.2", "3.1"], typar: ["1.1", "1.2", "3.1", "5.3"], fleirval: false }); sjekk(v1 && v1.id === "5.3", "dei siste typane i økta blir ikkje valde att");
    sjekk(T.typePool(10, { fleirval: true }).every(t => !t.samansett && !T.KREV_FRITEKST.has(t.id)), "Mattesveip-poolen har berre fleirvalstypar");
    sjekk(T.typePool(10, {}).every(t => L.TRINNKART[t.id].fraTrinn <= 10), "berre typar med fraTrinn ≤ trinnet");
    const str = []; for (let j = 0; j < 3; j++) str.push(E(500 + j, "1.1", 0)); const fs = T.fordeling(str.concat(logg.slice(0, 30)).concat(str)); sjekk(fs.meistring > C.ADAPTIV.fordeling.meistring - 1e-9, "strev gir meir meistring/repetisjon");
    const mr = []; for (let j = 0; j < 30; j++) mr.push(E(j, "1.1", 2)); const fm = T.fordeling(mr); sjekk(fm.utfordring > C.ADAPTIV.fordeling.utfordring, "mange rette på rad gir meir utfordring"); }
  gruppe("P3-B tipsval");
  { const B = X.TIPSBANK, base = { trinn: 10, siste: [], typeId: "7.2", kapittel: "h5", logg: [], rng: lagRng(3) }; // 7.2 har eit vanleg typetips (t025)
    lik(T.velTips(B, Object.assign({}, base, { kortSidanTips: 4 })), null, "5-regelen: ingen tips før fem nye kort");
    sjekk(T.velTips(B, Object.assign({}, base, { kortSidanTips: 5 })) !== null, "tips etter fem nye kort");
    const t1 = T.velTips(B, Object.assign({}, base, { kortSidanTips: 5 })); sjekk(!t1.feilkategori, "utan observerte feil: ingen feil-tips (ingen påstått misoppfatning)");
    const lf = [E(0, "7.5", 0, { f: "parentes" }), E(1, "7.5", 0, { f: "parentes" })]; lik(T.velTips(B, Object.assign({}, base, { kortSidanTips: 9, typeId: "7.5" })), null, "type med berre feil-tips og ingen observerte feil: ingen tips");
    const t2 = T.velTips(B, Object.assign({}, base, { kortSidanTips: 9, logg: lf, typeId: "7.5" })); lik(t2 && t2.feilkategori, "parentes", "observert feilkategori (≥ 2) gir relevant tips");
    let ok = true; const sist = []; const tilg = B.filter(t => t.trinnFra <= 10).length, Nn = Math.min(C.TIPS.ikkjeGjentaSiste, Math.floor(C.TIPS.ikkjeGjentaDel * tilg));
    for (let n = 0; n < 300; n++) { const t = T.velTips(B, Object.assign({}, base, { kortSidanTips: 5, siste: sist.slice(), typeId: "x", kapittel: L.KAPITTEL[n % 16].id })); if (!t) continue; if (sist.slice(-Nn).indexOf(t.id) >= 0) ok = false; sist.push(t.id); } sjekk(ok, "N-regelen: ikkje gjenta dei siste " + Nn + " tipsa");
    sjekk(B.every(t => { const v = T.velTips([t], Object.assign({}, base, { kortSidanTips: 5, typeId: t.oppgavetypar[0] || "x", kapittel: t.kapittel, logg: t.feilkategori ? [E(0, "1.1", 0, { f: t.feilkategori }), E(1, "1.1", 0, { f: t.feilkategori })] : [] })); return !v || !/\{namn\}/.test(v.tekst); }), "tips inneheld aldri namn eller {namn}");
    const t7 = []; for (let n = 0; n < 200; n++) { const t = T.velTips(B, Object.assign({}, base, { trinn: 7, kortSidanTips: 5, typeId: "x", kapittel: L.KAPITTEL[n % 16].id, rng: lagRng(n) })); if (t) t7.push(t); } sjekk(t7.length > 0 && t7.every(t => t.trinnFra <= 7), "trinnfilter for tips"); }
  gruppe("P3-B milepælar");
  { const reg0 = T.reinsMilepael(null); sjekk(reg0.stille, "nytt register er stille");
    const lg = []; for (let j = 0; j < 14; j++) lg.push(E(j * 24, ["1.1", "1.2", "1.3", "1.5", "1.6"][j % 5], 2, { fmt: j % 2 ? "ft" : "mc" }));
    const ctx = { trinn: 10, sisteRett: true, kortSidanMelding: 99, oktMeldingar: 0, kortSidanTips: 99, vis: true };
    let r = T.oppdaterMilepael(null, lg, ctx); lik(r.melding, null, "stille første køyring: ingen melding"); sjekk(r.reg.status.h1 >= 3, "stille første køyring lagrar gjeldande statusar");
    r = T.oppdaterMilepael(r.reg, lg.concat([E(400, "1.1", 2)]), ctx); lik(r.melding, null, "ingen statusendring: ingen melding (oppgåvetal er ikkje utløysar)");
    // ny elev som får fram eit kapittel
    const lg2 = [], reg2 = T.reinsMilepael({ stille: false }); for (let j = 0; j < 6; j++) lg2.push(E(j * 24, "3.1", 2, { fmt: "ft" }));
    r = T.oppdaterMilepael(reg2, lg2, ctx); sjekk(r.melding && /Brøk er no/.test(r.melding.tekst) && /av \d+ rette/.test(r.melding.tekst), "kapittelstatus stig: nøktern melding med tal (" + (r.melding && r.melding.tekst) + ")");
    sjekk(r.melding && !/!/.test(r.melding.tekst), "ingen utropsteikn i meldinga");
    const r2 = T.oppdaterMilepael(r.reg, lg2.concat([E(300, "3.1", 2, { fmt: "ft" })]), ctx); sjekk(!r2.melding || r2.melding.id !== r.melding.id, "same status blir berre meldt éin gong");
    lik(T.oppdaterMilepael(T.reinsMilepael({ stille: false }), lg2, Object.assign({}, ctx, { sisteRett: false })).melding, null, "aldri rett etter feil svar");
    lik(T.oppdaterMilepael(T.reinsMilepael({ stille: false }), lg2, Object.assign({}, ctx, { hint: true })).melding, null, "aldri rett etter hint");
    lik(T.oppdaterMilepael(T.reinsMilepael({ stille: false }), lg2, Object.assign({}, ctx, { kortSidanMelding: 7 })).melding, null, "maks 1 melding per 8 kort");
    lik(T.oppdaterMilepael(T.reinsMilepael({ stille: false }), lg2, Object.assign({}, ctx, { oktMeldingar: 3 })).melding, null, "maks 3 per økt");
    lik(T.oppdaterMilepael(T.reinsMilepael({ stille: false }), lg2, Object.assign({}, ctx, { kortSidanTips: 2 })).melding, null, "minst 3 kort til nærmaste tips");
    lik(T.oppdaterMilepael(T.reinsMilepael({ stille: false }), lg2, Object.assign({}, ctx, { vis: false })).melding, null, "brytaren «Vis meldingar om framgang» av: ingen melding");
    lik(T.oppdaterMilepael(T.reinsMilepael({ stille: false }), lg2, Object.assign({}, ctx, { forsteOkt: true })).melding, null, "første økt for ein ny elev: ingen melding");
    const svak = []; for (let j = 0; j < 8; j++) svak.push(E(j * 24, "3.1", j < 6 ? 0 : 2)); lik(T.milepaelKandidatar(svak, T.reinsMilepael({ stille: false }), 10).filter(k => k.art === "kapittel").length, 0, "«Under utvikling» med mest feil svar gir ingen melding (berre framgang)");
    const ned = T.reinsMilepael({ stille: false, status: { h2: 4 } }); const rn = T.oppdaterMilepael(ned, lg2.concat([E(500, "3.1", 0), E(501, "3.1", 0), E(502, "3.1", 0)]), ctx); sjekk(!rn.melding || rn.melding.art !== "kapittel", "lågare status gir aldri melding");
    // kunnskapshol lukka (også ein type som tidlegare vart bomma)
    const hl = [E(0, "4.4", 0), E(1, "4.4", 0), E(2, "4.4", 0)]; let rh = T.oppdaterMilepael(T.reinsMilepael({ stille: false, status: { h2: 4 }, utforska: { h2: true } }), hl, Object.assign({}, ctx, { sisteRett: false })); sjekk(rh.reg.hol["4.4"] === false, "gjentekne feil gjer typen til eit kunnskapshol");
    for (let j = 0; j < 5; j++) hl.push(E(10 + j, "4.4", 2, { fmt: j === 4 ? "ft" : "mc" })); rh = T.oppdaterMilepael(rh.reg, hl, ctx); sjekk(rh.melding && rh.melding.art === "hol" && rh.reg.hol["4.4"] === true, "kunnskapshol lukka: ≥ 4 av 5 rette og fritekst");
    const ut = T.milepaelKandidatar([E(0, "1.1", 0), E(1, "1.2", 0), E(2, "1.3", 0), E(3, "1.5", 0), E(4, "1.6", 0), E(5, "1.7", 0), E(6, "2.2", 0), E(7, "2.3", 0), E(8, "2.4", 0), E(9, "2.5", 0)], T.reinsMilepael({ stille: false }), 10);
    sjekk(ut.some(k => k.art === "utforska" && k.id === "u:h1"), "kapittel utforska (minst halvparten av typane prøvde)");
    // Revisjon P4: ein tom kontroll («|| true») er fjerna her. Registertaket blir testa reelt i neste linje.
    const rt = T.oppdaterMilepael(T.reinsMilepael({ stille: false, hol: Object.fromEntries(Array.from({ length: 400 }, (_, j) => ["x" + j, true])) }), lg2, ctx).reg; sjekk(Object.keys(rt.status).length + Object.keys(rt.utforska).length + Object.keys(rt.hol).length <= C.MILEPAEL.registerTak, "registeret har maks " + C.MILEPAEL.registerTak + " postar");
    sjekk(!JSON.stringify(rt).match(/Ida|namn/), "registeret inneheld ikkje namn");
    sjekk(T.reinsMilepael({ meldingarVist: 1, importert: true }).stille, "import gjer registeret stille"); sjekk(T.stillMilepael(T.reinsMilepael({ stille: false })).stille, "trinnbyte gjer registeret stille"); }
  gruppe("P3-B tilbakemelding og personleg lag");
  { lik(T.tilbakemelding({ rett: true, forsok: 1 }), "Rett.", "rett: nøktern «Rett.» (ingen kaskade)"); lik(T.tilbakemelding({ rett: true, forsok: 1, hint: true }), "Rett. Du brukte hint og fann svaret sjølv.", "prosesstilbakemelding ved hint");
    lik(T.tilbakemelding({ rett: false, kategori: "forteikn" }), T.tilbakemelding({ rett: false, kategori: "forteikn" }), "deterministisk");
    sjekk(/forteiknet/.test(T.tilbakemelding({ rett: false, kategori: "forteikn" })), "feilkategori gir konkret tilbakemelding");
    const alle = ["forteikn", "komma", "avrunding", "parentes", "brok", "prosent", "eining", "rekkjefolgje", "formel", null].flatMap(k => [T.tilbakemelding({ rett: false, kategori: k }), T.tilbakemelding({ rett: false, kategori: k, kanProve: true }), T.tilbakemelding({ rett: true, forsok: 2 })]);
    sjekk(alle.every(t => !/\{namn\}|Ida|dårleg|!|(?<!\p{L})(rask|raskt|fort)(?!\p{L})/u.test(t)), "ingen namn, ingen fartsros, ingen sjølvvurderingar, ingen utropsteikn"); // «forteiknet» er ikkje «fort»
    const p = { namn: "Ida" };
    ["feil", "hint", "tips", "kunnskapshol", "svak", "passert", "prove"].forEach(k => sjekk(!/Ida/.test(T.medNamn("Hei {namn}", k, p, {})), "namn blir nekta i negativ/nøytral-ikkje-godkjend kontekst: " + k));
    sjekk(/Ida/.test(T.medNamn("Bra, {namn}.", "milepael", p, { namn: true })) && !/Ida/.test(T.medNamn("Bra, {namn}.", "milepael", p, { namn: false })), "milepælsmelding: namn berre når brytaren er på");
    lik(T.feilKategori("Sjekk forteiknet."), "forteikn", "feilkategori frå forklaring"); lik(T.feilKategori(""), null, "tom forklaring gir ingen kategori"); }
  gruppe("P3-C anbefalingar (prioriteringsmodell)");
  { const lg = []; let i = 0;
    for (let j = 0; j < 6; j++) lg.push(E(i++, "7.5", j % 2 ? 2 : 0, { f: "parentes" }), E(i++, "7.5", 0, { f: "parentes" })); // gjentekne feil
    [2, 0, 1, 2].forEach(r => lg.push(E(i++, "3.1", r))); // usikker (éin feil)
    for (let j = 0; j < 14; j++) lg.push(E(j * 24 - 24 * 60, "5.3", 2, { fmt: j % 2 ? "ft" : "mc" })); // repetisjon (lenge sidan)
    [0, 0, 0, 0, 2, 2, 2, 2, 2].forEach(r => lg.push(E(i++, "9.1", r))); // på veg opp
    const a = T.anbefalingar(lg, 10, "2026-12-13", 60), kat = new Set(a.map(x => x.kategori));
    ["gjentekneFeil", "usikker", "repetisjon", "positiv", "uprovd"].forEach(k => sjekk(kat.has(k), "anbefalingskategori finst: " + k)); sjekk(!kat.has("eigenvurdert"), "A1: kategorien «eigenvurdert» finst ikkje");
    const g = a.find(x => x.typeId === "7.5"); sjekk(g && g.kategori === "gjentekneFeil" && /feil på \d+ av dei siste 6/.test(g.observert) && /parentes/.test(g.kvifor), "gjentekne feil: kva, kvifor og observasjon");
    sjekk(a.filter(x => x.kategori === "uprovd").every(x => /ikkje prøvd/.test(x.observert) && !/kan ikkje/.test(x.observert)), "«Uprøvd» er ikkje «kan ikkje»");
    sjekk(a.every(x => x.maal && x.tittel && x.laereplan !== undefined), "kvar anbefaling har mål og læreplantekst");
    sjekk(T.anbefalingar([E(0, "4.4", 0)], 10, "2026-12-13", 60).every(x => x.typeId !== "4.4" || x.kategori !== "gjentekneFeil"), "éin enkelt feil gir ingen bastant konklusjon");
    sjekk(a.every(x => x.kategori !== "positiv" || T.hentStatus("type", x.typeId, lg).status !== "Godt dokumentert"), "konsistens: anbefalingane motseier ikkje kompetansemodellen");
    const a5 = T.anbefalingar(lg, 10, "2026-12-13"); sjekk(a5.length <= C.ADAPTIV.anbefalingarMaks && Object.values(a5.reduce((o, x) => (o[x.kapittel] = (o[x.kapittel] || 0) + 1, o), {})).every(v => v <= 2), "maks " + C.ADAPTIV.anbefalingarMaks + " anbefalingar, maks to per kapittel"); }
  gruppe("P3-C formatfordeling i kapitteløving");
  { const K = C.OPPGAVEMENGD.kapittel, ST = ["Ikkje prøvd", "Lite grunnlag", "Under utvikling", "På god veg", "Godt dokumentert"], mal = [K.perStatus.uprovd, K.perStatus.liteGrunnlag, K.perStatus.underUtvikling, K.perStatus.paaGodVeg, K.perStatus.godtDokumentert];
    const rng = lagRng(11); let raad = true, vind = true; const ut = [];
    ST.forEach((st, si) => { const f = []; for (let n = 0; n < 10000 * N; n++) { f.push(T.velFormat(st, f, rng, true, true)); }
      const del = f.filter(x => x === "mc").length / f.length; ut.push(st + " " + (100 * del).toFixed(1) + " %"); if (Math.abs(del - mal[si]) > 0.08) raad = false;
      for (let j = 3; j < f.length; j++) if (f[j] === f[j - 1] && f[j] === f[j - 2] && f[j] === f[j - 3]) vind = false;
      for (let j = 9; j < f.length; j++) { const m = f.slice(j - 9, j + 1).filter(x => x === "mc").length; if (m < K.per10Min || m > K.per10Maks) { vind = false; break; } } });
    R.maal("formatfordeling (fleirvalsdel per status): " + ut.join(", ")); sjekk(raad, "fleirvalsdelen følgjer status (±8 prosentpoeng etter rekkje- og vindaugereglane)"); sjekk(vind, "maks 3 på rad med same format og 3–7 fleirval per 10 kort");
    lik(T.velFormat("Ikkje prøvd", [], rng, false, true), "ft", "typar utan fleirval får fritekst"); lik(T.velFormat("Ikkje prøvd", [], rng, true, false), "mc", "typar utan fritekst får fleirval"); }
  gruppe("A1 prøvemodulen er fjerna");
  sjekk(["lagTentamen", "lagEksamen", "rettProve", "proveRapport", "TENTAMEN_KAPITTEL"].every(f => !(f in T)), "A1: lagTentamen, lagEksamen, rettProve, proveRapport og TENTAMEN_KAPITTEL er fjerna");
  sjekk(!("tentamen" in C.OPPGAVEMENGD) && !("eksamen" in C.OPPGAVEMENGD) && !("karaktergrenser" in C.KOMPETANSE), "A1: OPPGAVEMENGD.tentamen/.eksamen og KOMPETANSE.karaktergrenser er fjerna");
  gruppe("P3-C Mine feil");
  { const lg = [E(0, "7.5", 0, { f: "parentes" }), E(1, "7.5", 0, { f: "parentes" }), E(2, "3.1", 0), E(3, "5.3", 0, { prove: true, ubesvart: true })];
    for (let j = 0; j < 5; j++) lg.push(E(10 + j, "3.1", 2, { fmt: "ft" }));
    const mf = T.mineFeil(lg, {}); sjekk(mf.grupper.h5 && mf.grupper.h5[0].typeId === "7.5" && mf.grupper.h5[0].tal === 2 && mf.grupper.h5[0].kategori === "parentes", "Mine feil: gruppert, tal feil og feilkategori");
    sjekk(mf.sit.some(x => x.typeId === "3.1") && !(mf.grupper.h2 || []).some(x => x.typeId === "3.1"), "stabile typar flyttar til «Dette sit no»");
    sjekk(!JSON.stringify(mf).includes("5.3"), "ikkje svart på prøve er ikkje ein feil i Mine feil");
    const mf2 = T.mineFeil(lg, { "7.5": t0 + 10 * 3600e3 }); sjekk(!mf2.grupper.h5, "fjerna post blir borte utan å slette loggen"); lik(lg.length, 9, "loggen er urørt");
    let fl = []; for (let j = 0; j < 250; j++) fl = T.lagreFeilFro(fl, { g: "1.1", fro: j, t: j }); lik(fl.length, 200, "lagra frø for dei 200 siste feila"); lik(fl[0].fro, 50, "eldste frø går ut først");
    const o1 = M.lag("4.4", 4242, 10), o2 = M.lag("4.4", 4242, 10); lik(o1.nokkel, o2.nokkel, "«Prøv same oppgåve att»: lagra frø gir same oppgåve");
    sjekk(!("lagOvingsark" in T), "A1: lagOvingsark er fjerna"); }
  gruppe("P3 simulering: milepælar per profil");
  { const prof = { "ny elev": 0.6, "høg meistring": 0.92, "strevar med grunnleggjande rekning": 0.35, "sterk i algebra, svak i geometri": 0.7, "god på fleirval, svak på fritekst": 0.65, "mange eigenvurderte hol": 0.55, "gammal historikk og repetisjonsbehov": 0.75, "framgang etter tidlegare feil": 0.75 };
    const ut = {}, kort = N === 1 ? 500 : 180; // metning av frekvensgrensa krev lange simuleringar
    Object.keys(prof).forEach((namn, pi) => {
      const rng = lagRng(100 + pi), logg = [], tips = []; let reg = null, mel = 0, forsteOkt = 0, kortMel = 99, kortTips = 0, oktMel = 0, tipsN = 0;
      for (let i = 0; i < kort; i++) {
        if (i && i % 40 === 0) { oktMel = 0; } kortMel++; kortTips++;
        const v = T.velType(logg, { trinn: 10, rng, okt: logg.slice(-3).map(e => e.g), iDag: "2026-12-13" }); if (!v) break;
        const p = namn === "framgang etter tidlegare feil" ? (i < kort / 2 ? 0.4 : 0.9) : prof[namn];
        const ft = i % 2 === 1, pf = namn === "god på fleirval, svak på fritekst" && ft ? p - 0.3 : p; // realistisk: halvparten fritekst (Øv meir)
        const r = rng() < pf ? 2 : rng() < 0.3 ? 1 : 0; logg.push({ t: t0 + i * 6 * 3600e3, g: v.id, c: L.kapittelAv(v.id), r, fmt: ft ? "ft" : "mc", alt: ft ? undefined : 4, k: 10 });
        const tp = T.velTips(X.TIPSBANK, { trinn: 10, kortSidanTips: kortTips, siste: tips, typeId: v.id, kapittel: L.kapittelAv(v.id), logg, rng }); if (tp) { tips.push(tp.id); kortTips = 0; tipsN++; }
        const res = T.oppdaterMilepael(reg, logg, { trinn: 10, sisteRett: r >= 1, kortSidanMelding: kortMel, oktMeldingar: oktMel, kortSidanTips: kortTips, vis: true, forsteOkt: i < 40 }); reg = res.reg; // første økt = dei første 40 korta
        if (res.melding) { mel++; kortMel = 0; oktMel++; if (i < 40) forsteOkt++; }
      }
      ut[namn] = { mel, forsteOkt, tips: tipsN };
    });
    R.maal("simulering milepælar/tips (" + kort + " kort per profil): " + JSON.stringify(ut));
    if (N === 1) sjekk(ut["høg meistring"].mel > ut["strevar med grunnleggjande rekning"].mel, "høg meistring gir fleire milepælar enn strev"); else R.ikkje("milepælar høg meistring > strev: berre i full køyring (500 kort)");
    sjekk(ut["framgang etter tidlegare feil"].mel >= ut["strevar med grunnleggjande rekning"].mel, "framgang gir minst like mange milepælar som strev");
    lik(ut["ny elev"].forsteOkt, 0, "ny elev får ingen milepæl i første økt (stille første køyring og frekvensreglar)");
    sjekk(Object.values(ut).every(x => x.tips <= kort / C.TIPS.minKortMellom), "tips aldri oftare enn kvart femte kort"); }
  if (node) { gruppe("P3 statisk");
    const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"); const app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
    const ui = fs.readFileSync(path.join(app, "js/ui.js"), "utf8"), ti = fs.readFileSync(path.join(app, "js/tilstand.js"), "utf8").split("// ===== MODUL: js/state/okt.js =====")[1];
    sjekk(!/Rett!/.test(ui + ti), "ingen «Rett!»-kaskade"); sjekk(!/\b(7|10)\.\s?trinn\b/.test(ti.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")), "ingen hardkoda trinn i ny logikk");
    sjekk(!/medNamn\([^)]*"(feil|hint|tips|prove)"/.test(ui), "UI kallar aldri medNamn i negativ kontekst");
    sjekk(/\[hidden\]\{display:none!important\}/.test(fs.readFileSync(path.join(app, "index.html"), "utf8").replace(/\s/g, "")), "[hidden]{display:none!important} i CSS");
    sjekk(/addEventListener\("keydown", tastSveip\)/.test(ui) && (ui.match(/addEventListener\("keydown", tastSveip\)/g) || []).length === 1, "tastaturlyttaren sit éin gong på dokumentet"); }
}

// ===== MODUL: tests/t_prompt4.js (datoar, plan, førebuing, innsikt, måloppnåing, regelbok, formlar, Om appen, rapport) =====
async function testarP4(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R);
  const t0 = Date.UTC(2026, 10, 1, 10), E = (dag, g, r, o) => Object.assign({ t: t0 + dag * 864e5, g, c: L.kapittelAv(g), r, fmt: "ft", k: 10 }, o || {});
  gruppe("P4-A dato og tid (falsk klokke)");
  { const gml = T.no;
    T.setNo(() => new Date(2026, 11, 13, 23, 59)); lik(T.idag(), "2026-12-13", "23:59 lokal tid: i dag er same kalenderdato");
    T.setNo(() => new Date(2026, 11, 14, 0, 1)); lik(T.idag(), "2026-12-14", "00:01 lokal tid: ny kalenderdato");
    T.setNo(null);
    lik(T.dagDiff("2026-03-28", "2026-03-30"), 2, "sommartid (29.03.2026): dagsdifferanse uendra"); lik(T.dagDiff("2026-10-24", "2026-10-26"), 2, "vintertid (25.10.2026): dagsdifferanse uendra");
    lik(T.dagDiff("2028-02-28", "2028-03-01"), 2, "29. februar (skotår 2028)"); lik(T.tolkDato("29.02.2027"), null, "29.02.2027 finst ikkje"); lik(T.dagDiff("2026-12-31", "2027-01-01"), 1, "årsskifte");
  }
  gruppe("A1 dato-, plan- og førebuingsmodulane er fjerna");
  sjekk(["nesteDato", "nedteljingTekst", "datoFaktor", "datoFaktorKart", "relevanteKapittel", "lagPlan", "kapasitet", "manglandeEvidens", "forebuing", "DATO_NAMN"].every(f => !(f in T)), "A1: nesteDato, nedteljingTekst, datoFaktor(Kart), relevanteKapittel, lagPlan, kapasitet, manglandeEvidens, forebuing og DATO_NAMN er fjerna");
  sjekk(!("PLAN" in C) && !("FOREBUING" in C) && Object.keys(C.PROFIL).join() === "namnMaks", "A1: PLAN, FOREBUING og datoparametrane i PROFIL er fjerna frå config.js");
  sjekk(!("eigenvurdert" in C.ADAPTIV.prioritering) && !("eigenvurdert" in C.ADAPTIV.vekt) && !("rettleiandeSekundPerKort" in C.ADAPTIV) && !("tentamenMinutt" in C.ADAPTIV), "A1: eigenvurdering, rettleiande tid og tentamenMinutt er fjerna frå ADAPTIV");
  sjekk(["hoydepunkt", "forslag", "tittelTekst", "profilKap"].every(f => !(f in T)), "A1: analysefunksjonane frå v6.1 (hoydepunkt, forslag, tittelTekst, profilKap) er fjerna");
  gruppe("P4-A innsikt");
  { const ids = l => T.innsikter(l, { iDag: "2026-11-20", trinn: 10 }).map(x => x.id);
    lik(ids([]), [], "ingen svar: ingen innsikt");
    const fm = []; for (let i = 0; i < 16; i++) fm.push(E(i % 10, "3.1", 2, { fmt: "mc" }), E(i % 10, "3.2", i % 2 ? 2 : 0, { fmt: "ft" })); sjekk(ids(fm).indexOf("format") >= 0, "fleirval mot fritekst med nok grunnlag");
    sjekk(ids(fm.slice(0, 20)).indexOf("format") < 0, "fleirval mot fritekst utan nok grunnlag");
    const gl = [2, 2, 2, 0, 0].map((r, i) => E(i, "7.5", r)); sjekk(ids(gl).indexOf("gloyming") >= 0, "gløyming (rett, rett, rett, feil, feil)"); sjekk(ids(gl.slice(0, 4)).indexOf("gloyming") < 0, "gløyming utan nok grunnlag");
    const fr = []; for (let i = 0; i < 8; i++) fr.push(E(i, "3.1", 0)); for (let i = 0; i < 12; i++) fr.push(E(10 + i % 5, "3.1", 2, { fmt: "ft" }));
    sjekk(T.innsikter(fr, { iDag: "2026-11-16", trinn: 10 }).some(x => x.id === "framgang" && x.positiv), "framgang: statusstiging siste 14 dagar");
    const fk = []; for (let i = 0; i < 4; i++) fk.push(E(i, "7.5", 0, { f: "forteikn" })); sjekk(ids(fk).indexOf("feilmonster") >= 0, "feilmønster (same kategori " + C.INNSIKT.feilmonster.same + " gonger)"); sjekk(ids(fk.slice(0, 2)).indexOf("feilmonster") < 0, "feilmønster utan nok grunnlag");
    const hi = []; for (let i = 0; i < 20; i++) hi.push(E(i % 3, "3.1", 2, { hint: i % 4 !== 0 })); sjekk(ids(hi).indexOf("hint") >= 0, "hintbruk"); sjekk(ids(hi.slice(0, 19)).indexOf("hint") < 0, "hintbruk utan nok grunnlag");
    const ry = [0, 2, 4].map(d => E(d + 6, "3.1", 2)); sjekk(T.innsikter(ry, { iDag: "2026-11-12", trinn: 10 }).some(x => x.id === "rytme"), "rytme (minst tre aktive dagar)"); sjekk(!T.innsikter(ry.slice(0, 2), { iDag: "2026-11-12", trinn: 10 }).some(x => x.id === "rytme"), "rytme utan nok grunnlag");
    const dk = []; for (let i = 0; i < 20; i++) dk.push(E(i % 3, "3.1", 2)); sjekk(ids(dk).indexOf("dekning") >= 0, "dekning: kapittel utan svar"); sjekk(ids(dk.slice(0, 19)).indexOf("dekning") < 0, "dekning utan nok grunnlag");
    const fbL = []; for (let i = 0; i < 40; i++) fbL.push(E(i % 5, ["1.1", "3.1", "5.3"][i % 3], 2)); const pr = { trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2026-12-01" }], eksamen: null };
    sjekk(!T.innsikter(fbL, { iDag: "2026-11-10", trinn: 10, profil: pr }).some(x => x.id === "forebuing"), "A1: innsikta «forebuing» finst ikkje lenger, sjølv med datoar i profilen");
    sjekk(T.innsikter(fm.concat(gl, fk, hi), { iDag: "2026-11-20", trinn: 10 }).length <= 3, "maks tre innsikter");
    sjekk(T.innsikter(fm.concat(gl, fk), { iDag: "2026-11-20", trinn: 10 }).every(x => x.id && x.tekst && x.grunnlag && x.tryggleik), "kvar innsikt har id, tekst, grunnlag og tryggleik"); }
  gruppe("P4-A måloppnåing");
  { const m0 = T.maaloppnaaing([], 10); lik(m0.maal.length, 10, "10 mål etter 10. trinn"); lik(m0.repetisjon.length, L.maalFor(7).length, "samanleggbar repetisjon frå 7. trinn");
    sjekk(m0.maal.filter(m => m.vurderbar !== "nei").every(m => m.status === "Ikkje prøvd" && m.skaar === null), "«Ikkje prøvd» har aldri talskår (aldri låg måloppnåing)");
    const m7 = m0.maal.find(m => m.id === "M10-07"); sjekk(m7.status === "Ikkje vurderbart i appen" && m7.skaar === null, "mål utan vurderbarheit får aldri talskår");
    sjekk(m0.repetisjon.every(m => m.status === "Ikkje prøvd" && m.skaar === null), "repetisjon frå 7. trinn: kopla (PROMPT 5), utan svar «Ikkje prøvd» og inga talskår");
    sjekk(m0.maal.every(m => L.KOMPETANSEMAAL.find(x => x.id === m.id).tekst === m.tekst), "måla er ordrett lik laereplan.js");
    const lite = [E(0, "13.1", 2), E(1, "13.1", 2)], ml = T.maaloppnaaing(lite, 10).maal.find(m => m.id === "M10-01"); sjekk(ml.status === "Lite grunnlag" && ml.skaar === null, "Lite grunnlag: ingen skår");
    let prev = -1, mono = true; for (let k = 0; k <= 10; k++) { const l = []; for (let i = 0; i < 10; i++) l.push(E(i, "13.1", i < k ? 2 : 0)); const m = T.maaloppnaaing(l, 10).maal.find(x => x.id === "M10-01"); const s = m.skaar == null ? 0 : m.skaar; if (s < prev - 1e-12) mono = false; prev = s; } sjekk(mono, "monotoni: fleire rette gir aldri lågare målskår");
    const go = []; for (let i = 0; i < 14; i++) go.push(E(i, "13.1", 2, { fmt: i % 2 ? "ft" : "mc" })); const mg = T.maaloppnaaing(go, 10).maal.find(m => m.id === "M10-01"); lik(mg.status, "Godt dokumentert", "Godt dokumentert"); sjekk(mg.spenn[0] <= mg.skaar && mg.skaar <= mg.spenn[1], "skår med spenn");
    const fe = []; for (let i = 0; i < 8; i++) fe.push(E(i, "13.1", 0)); lik(T.maaloppnaaing(fe, 10).maal.find(m => m.id === "M10-01").status, "Under utvikling", "Under utvikling");
    const pg = []; for (let i = 0; i < 8; i++) pg.push(E(i, "13.1", 2)); lik(T.maaloppnaaing(pg, 10).maal.find(m => m.id === "M10-01").status, "På god veg", "På god veg");
    const dl = []; for (let i = 0; i < 8; i++) dl.push(E(i, "13.4", 2)); const md = T.maaloppnaaing(dl, 10).maal.find(m => m.id === "M10-01"), mdD = T.maaloppnaaing(pg, 10).maal.find(m => m.id === "M10-01"); sjekk(md.typar.find(t => t.id === "13.4").vekt === C.KOMPETANSE.maal.delvis && mdD.typar.find(t => t.id === "13.1").vekt === C.KOMPETANSE.maal.direkte, "koplingsvekt direkte 1,0 og delvis 0,5");
    lik(T.maaloppnaaing(go, 10).maal.find(m => m.id === "M10-01").status, T.hentStatus("maal", "M10-01", go).status, "konsistens: måloppnåing og hentStatus gir same status");
    sjekk(m0.avgrensing === "Dette viser kva du har dokumentert i denne appen. Det er ikkje ei offisiell vurdering, og mange kompetansemål handlar om meir enn det appen kan måle.", "fast avgrensingstekst");
    lik([m0.samla.vurderbare, m0.samla.uprovd], [9, 9], "samla indikator (vurderbare og uprøvde)"); }
  gruppe("P4-A namn aldri i negativ samanheng (kunstig svak elev)");
  { const svak = []; for (let i = 0; i < 60; i++) svak.push(E(i % 10, ["1.1", "3.1", "7.5", "13.1"][i % 4], i % 7 ? 0 : 2, { f: "forteikn", hint: true })); const pr = { namn: "Zelda", trinn: 10 };
    const S = { log: svak, days: [], tests: [], eigen: {}, kladd: {} }, k = T.kunnskap(S, 10, "2026-11-12"), sm = T.samandragTekst(k, pr, { namn: true });
    const tekst = [sm.tittel, sm.tekst].concat(T.innsikter(svak, { iDag: "2026-11-12", trinn: 10 }).map(x => x.tekst), T.anbefalingar(svak, 10, "2026-11-12", 5).map(a => a.observert + a.kvifor)).join(" ");
    sjekk(!/Zelda/.test(tekst), "svak elev: namnet finst ikkje i negativ tekst"); lik(sm.tittel, "Status", "svak elev: «Status» utan namn");
    const R0 = T.rapportObjekt(S, pr, 10, "2026-11-12", {}); sjekk(!JSON.stringify(R0).includes("Zelda"), "rapport utan val: inga namn i rapportobjektet");
    const R1 = T.rapportObjekt(S, pr, 10, "2026-11-12", { medNamn: true, namn: "Zelda" }); sjekk(R1.forside.namn === "Zelda" && !JSON.stringify(Object.assign({}, R1, { forside: null })).includes("Zelda"), "rapport med val: namn berre på forsida");
    const god = []; for (let i = 0; i < 14; i++) god.push(E(i, "3.1", 2, { fmt: "ft" })); const kg = T.kunnskap({ log: god, days: [], tests: [] }, 10, "2026-11-20"); lik(T.samandragTekst(kg, pr, { namn: true }).tittel, "Status for Zelda", "positiv status: namn tillate"); lik(T.samandragTekst(kg, pr, { namn: false }).tittel, "Status", "brytaren av: inga namn"); }
  gruppe("A1 kunnskap og rapport utan prøver, datoar og eigenvurdering");
  { const lg = []; for (let i = 0; i < 40; i++) lg.push(E(i % 8, ["1.1", "3.1", "5.3", "7.5"][i % 4], i % 3 ? 2 : 0, { fmt: i % 2 ? "ft" : "mc" }));
    const S = { log: lg, days: ["2026-11-01"], tests: [{ type: "haust", date: "2026-11-01", ok: 9, n: 12, lo: 3, hi: 5 }], eigen: { "1.1": { aktiv: true } }, kladd: { "3.1": 1 } };
    const k = T.kunnskap(S, 10, "2026-11-12"); sjekk(!("prover" in k) && !("kladd" in k) && !("prover" in k.mengd) && !("eigen" in k.kategori), "kunnskap: ingen prøver, kladd eller eigenvurdering");
    const R0 = T.rapportObjekt(S, { trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2026-11-20" }] }, 10, "2026-11-12", {});
    sjekk(!("datoar" in R0) && !("prover" in R0) && !("eigenvurdering" in R0) && !("kladd" in R0) && !("prover" in R0.forside.grunnlag), "rapportobjekt: ingen dato-, plan-, prøve-, eigenvurderings- eller kladddel"); }
  gruppe("P4-B regelbok og parametersynk");
  { const rb = X.regelbok(); sjekk(rb.length >= 16, "minst 16 regelbokoppføringar (" + rb.length + ")");
    sjekk(rb.every(r => r.id && r.tittel && r.kva && r.formel && r.parametrar.length && r.kvifor && r.avgrensing && r.kjelde && r.dome && r.dome.ut), "alle felt i kvar oppføring");
    const leaf = [], ref = rb.flatMap(r => r.parametrar); X.CONFIG_GRUPPER.forEach(g => X.flatParam(g).forEach(([k]) => leaf.push(k)));
    lik(leaf.filter(k => !ref.some(r => k === r || k.startsWith(r + "."))), [], "parametersynk: kvar atferdsparameter i config.js er dokumentert i regelboka (" + leaf.length + " parametrar)");
    lik(ref.filter(r => X.configVerdi(r) === undefined), [], "parametersynk: kvar parameter i regelboka finst i config.js");
    sjekk(rb.every(r => r.parameterverdiar.every(([k, v]) => JSON.stringify(X.configVerdi(k)) === JSON.stringify(v))), "parametersynk: verdiane i regelboka er lik config.js");
    const gml = C.KOMPETANSE.vekt.fritekst1; C.KOMPETANSE.vekt.fritekst1 = 0.9; const rb2 = X.regelbok().find(r => r.id === "vekt"); C.KOMPETANSE.vekt.fritekst1 = gml;
    sjekk(rb2.parameterverdiar.some(([k, v]) => k === "KOMPETANSE.vekt.fritekst1" && v === 0.9) && /^0,9;/.test(rb2.dome.ut), "regelboka endrar seg når konfigurasjonen endrar seg (parameter og levande døme)");
    const ut = id => rb.find(r => r.id === id).dome.ut;
    const HAND = { vekt: "1; 0,5; 0,6; 0,15", skaar: String(Math.round(1 / (1 + Math.pow(0.5, 1 / 5)) * 1e4) / 1e4).replace(".", ","), status: "Godt dokumentert", maal: "Ikkje vurderbart i appen", gjette: "0,3333",
      adaptiv: "meistring 0,1, utfordring 0,35, kunnskapshol 0,25, nye 0,3", repetisjon: "Repeter snart", nokkel: "same nøkkel, ulik nøkkel", tips: "ingen tips", milepael: "ingen melding", streak: "aktiv dag", meistring: "r = 1; r = 0, vekt 0,5", trinn: "nei", innsikt: "0 innsikter", namn: "«Åse Marie»", lagring: "6000" };
    sjekk(["karakter", "prove", "plan", "dagsmaal"].every(id => !rb.some(r => r.id === id)) && rb.some(r => r.id === "streak") && rb.some(r => r.id === "meistring"), "A1/C2: regelbokoppføringane karakter, prove, plan og dagsmaal er fjerna, streak og meistring er lagde til");
    Object.keys(HAND).forEach(id => lik(ut(id), HAND[id], "levande døme «" + id + "» lik handrekna forventning"));
    sjekk(/^Gjentekne feil: Du har svart feil på 3 av dei siste 3/.test(ut("prioritering")), "levande døme «prioritering»"); sjekk(/^[345] alternativ, rett: /.test(ut("fleirval")), "levande døme «fleirval»"); }
  gruppe("P4-B formelverifisering");
  { const krav = ["areal-rektangel", "areal-trekant", "areal-trapes", "areal-sirkel", "omkrins-rektangel", "omkrins-sirkel", "volum-prisme", "volum-sylinder", "volum-kjegle", "volum-pyramide", "volum-kule", "pytagoras", "prosent-av", "prosentvis-endring", "vekstfaktor", "renters-rente", "stigingstal", "gjennomsnittsfart", "gjennomsnitt", "median", "sannsyn", "potens-gonging", "potens-deling", "kvadratsetning-1", "kvadratsetning-2", "konjugatsetninga"];
    lik(krav.filter(id => !X.FORMLAR.some(f => f.id === id)), [], "alle påkravde formlar finst");
    lik(X.FORMLAR.filter(f => !(f.testar && f.testar.length >= 3)).map(f => f.id), [], "kvar formel har minst tre testverdiar");
    const feil = []; X.FORMLAR.forEach(f => f.testar.forEach(([env, v]) => { const vars = Object.keys(env); [f.uttrykk, f.venstre].filter(Boolean).forEach(u => { let r; try { r = KJ.rekn(KJ.tolk(KJ.normaliser(u), vars), env); } catch (e) { r = NaN; } if (!(Math.abs(r - v) <= 1e-9 * Math.max(1, Math.abs(v)))) feil.push(f.id + " " + u + " " + JSON.stringify(env) + " = " + r + " ≠ " + v); }); }));
    lik(feil.slice(0, 3), [], "alle formlar (og begge sider av identitetar) stemmer med uavhengig utrekna verdiar"); }
  gruppe("P4-B Om appen");
  { const o10 = X.omAppen(10), t10 = X.omAppenTekst(10), t7 = X.omAppenTekst(7);
    sjekk(o10.length >= 12 && o10.length <= 15, "12–15 seksjonar (" + o10.length + ")"); sjekk(!/\{\w+\}|undefined|NaN|null/.test(t10), "ingen usette plasshaldarar eller ugyldige verdiar");
    sjekk(t10.includes(L.kapittelFor(10).length + " kapittel og " + L.oppgavetyparFor(10).length + " oppgåvetypar"), "tal kapittel og typar samsvarar med data");
    sjekk(L.maalFor(10).every(m => t10.includes(m.tekst)), "kompetansemåla er ordrett lik laereplan.js"); sjekk(!/MAT01-05/.test(t10), "ingen «MAT01-05»");
    sjekk(t10.includes(String(C.OPPGAVEBANK.lruMinKort)) && t10.includes(String(C.OPPGAVEBANK.nivaA)) && t10.includes(L.LAEREPLAN_META.kode), "parameterverdiar og læreplankode i teksten");
    sjekk(!/Tentamen, eksamen og karakterestimat/.test(t10) && !/Datoar, plan og førebuing/.test(t10) && !o10.some(x => x.id === "prover" || x.id === "datoar"), "A1: seksjonane «prover» og «datoar» er fjerna frå Om appen");
    { const tOm = X.omAppen(10).filter(x => x.id !== "vilkaar").map(x => x.tittel + JSON.stringify(x.blokker)).join(" "); const m = /tentamen|eksamen|karakter|dagsmål|dagsmaal/i.exec(tOm); sjekk(!m, "A1: Om appen (10. trinn, utan vilkårsteksten) nemner ikkje tentamen, eksamen, karakterar eller dagsmål" + (m ? " («" + tOm.slice(Math.max(0, m.index - 40), m.index + 30) + "»)" : "")); }
    const t7u = X.omAppen(7).filter(s => s.id !== "vilkaar").map(s => s.tittel + JSON.stringify(s.blokker)).join(" ");
    sjekk(!/tentamen|eksamen|karakter/i.test(t7u.replace(/Tentamen og eksamen er ikkje aktuelt på 7\. trinn\./g, "")), "7. trinn: ingen tentamen, eksamen eller karakter (utanom vilkårsteksten)");
    sjekk(X.FORMLAR.filter(f => f.trinnFra <= 10).every(f => t10.includes(f.namn)), "formlar etter trinn i Om appen");
    if (node) { const BOK = /(?<![\p{L}])(ikke|hvor|hva|hvis|jeg|mye|nå|både og|eller ikke)(?![\p{L}])/iu; const m = BOK.exec(t10.replace(/«[^»]*»/g, "")); sjekk(!m, "nynorsk ordliste i Om appen" + (m ? " (" + m[0] + ")" : "")); } }
  gruppe("P4-D revisjon: fleirval utan verdi-duplikat");
  { // Revisjon P4: mutasjonen «fleirval med duplikat» vart ikkje fanga. Alternativa skal ha ulik verdi, ikkje berre ulik tekst.
    const verdi = a => { const x = String(a).replace(/<[^>]+>/g, "").replace(/\u2212/g, "-").replace(/\u00a0/g, "").replace(/\s(kr|cm|m|km|L|kg|g|min|h|t|dm³|cm²|cm³|m²|%|°C|°|GB|km\/t|m\/s|prosentpoeng)$/, "").replace(",", ".");
      const m = /^(-?\d+(?:\.\d+)?) · 10\^(-?\d+)$/.exec(x); if (m) return +(+m[1] * Math.pow(10, +m[2])).toPrecision(10); const q = x.split("/"); const v = q.length === 2 ? +q[0] / +q[1] : +x; return Number.isFinite(v) ? +v.toPrecision(10) : null; }; // relativ presisjon (små tal i standardform)
    const dup = [], rng = lagRng(99);
    OPPGAVETYPAR.filter(t => !t.samansett).forEach(t => { for (let i = 0; i < 40; i++) { const o = M.lag(t.id, 5000 + i * 131, 10); if (!o) continue; const f = M.fleirval(o, rng); if (!f) continue;
      const v = f.alternativ.map(verdi).filter(x => x !== null); if (new Set(v).size !== v.length) { dup.push(t.id + ": " + f.alternativ.join(" | ")); break; } } });
    lik(dup.slice(0, 3), [], "ingen fleirvalssett med to alternativ som har same verdi"); }
  gruppe("P4-C rapportobjekt");
  { const tom = T.rapportObjekt({ log: [], days: [], tests: [] }, null, 10, "2026-12-13", {});
    sjekk(tom.forside.tittel === "Mattesveip – Status i matematikk" && tom.forside.namn === "" && tom.samandrag.nokkeltal.mengd.svar === 0, "tom historikk gir gyldig rapport");
    sjekk(!("datoar" in T.rapportObjekt({ log: [], days: [], tests: [] }, { trinn: 7 }, 7, "2026-12-13", {})), "7. trinn: inga dato-seksjon");
    const stor = []; for (let i = 0; i < 6000; i++) stor.push(E(i % 60, T.typePool(10, {})[i % 200].id, i % 3 ? 2 : 0, { fmt: i % 2 ? "ft" : "mc", alt: 4 }));
    const a = performance.now(), R6 = T.rapportObjekt({ log: stor, days: [], tests: [] }, null, 10, "2027-01-05", {}), ms = performance.now() - a;
    R.maal("rapportobjekt med 6 000 loggpostar: " + ms.toFixed(0) + " ms"); sjekk(R6.samandrag.nokkeltal.mengd.svar === 6000 && ms < 5000, "6 000 loggpostar: gyldig rapport");
    const k6 = T.kunnskap({ log: stor, days: [], tests: [] }, 10, "2027-01-05"); lik(JSON.stringify(R6.samandrag.nokkeltal.treff), JSON.stringify(k6.treff), "same tal som Min kunnskap (éi datakjelde)"); }
}

// ===== MODUL: tests/t_prompt5.js (7. trinn: fixture for 10. trinn, trinnvariantar, kopling, trinnlogikk) =====
/* Steg 0 (v8.0): éin samla h32-hash per type over dei same 20 frøa (tidlegare 20 hashar per type). Kontrollert mot den gamle fixturen (0 avvik). */
const FIX10_P5 = {"1.1":"mio0l4nmahfy","1.2":"1h60rqbsdln3h","1.3":"k81eeym0frwk","1.4":"1ritmyb156j9u5","1.5":"1ue21wr1o6l2pd","1.6":"1pbiwwk17t3ja2","1.7":"117vufi1s0iwew","2.1":"14b4w7clp9num","2.2":"14neymff47h59","2.3":"1bw9a2qzkezb4","2.4":"2fpf491vrflgn","2.5":"5e59ww3b87m2","2.6":"3wsiaxur4zwz","2.7":"1isagud6ebfn3","p.tal.hovud":"4xdbbputuror","p.tal.neg":"16gepjxmoxv87","p.tal.rekkje":"1295f11nuofqf","p.tal.avrund":"1eq7q801hg2mp6","p.tal.prim":"1xq34r1cot613","p.tal.sff":"1dhigzx1bjoh3r","3.1":"j0jvoyjz3vzo","3.2":"10b6mat1g8f6y3","3.3":"1mtxna113oa0hb","3.4":"c49hyc1xl0gqm","3.5":"77oobf1p1175x","3.6":"5m0su6rsc38","3.8":"4gm58n25rtj5","4.1":"1hykjgj1wvnswl","4.2":"1bjg3sd12x745b","4.3":"4ypmuc5i695u","4.4":"1y4mipq15cihb0","4.5":"yor0j118ik74b","4.7":"1hexc2011oavra","4.8":"1fnlttyab6m6w","p.brok.pm":"go2tog1s7le7m","p.brok.gd":"17vwwh0o20ptq","p.brok.blanda":"1ksnp7leg4j5","p.brok.del":"1bvk2zaw7czl","p.brok.konv":"l441luyh86yc","5.1":"1tk723d1cbq9q3","5.2":"1idub3v12uz17t","5.3":"1bq1sj11me6t9j","5.4":"trt5h0m9zxhe","5.5":"gjdrj8vcfza2","5.6":"j4ou897qehbj","5.7":"x5zhjz1sab609","12.1":"xj43081vh2ieu","12.2":"1pkz4vh1ca9v93","12.3":"1ryvef5tb2ggn","12.4":"16tw7rd190zz8f","12.5":"11ojf161nzh1mc","12.6":"1p4nuqoome2p2","12.8":"h1yigxw9lmn3","p.pros.del":"1kgyazzrv98ct","p.pros.endring":"waia3c1ekctn2","p.oko.mva":"7ewakq1b12jdc","n.d2.prisvekst":"1sn2c07nkif25","p.pot.verdi":"1834s31mwopv5","p.pot.reglar":"1s1rmvuf76sa8","p.pot.std":"133rmfc1m2lslu","p.pot.stdrekn":"w6dpvkk1yzwu","p.pot.rot":"1vy1eox4vu4en","7.1":"13qji0k1vi9qfq","7.2":"5eu2kjuhgwul","7.3":"vbsy61jua2fv","7.4":"1jicwg2usp3e4","7.5":"152mkfpzc8f7v","7.6":"lciuv31o74er9","7.7":"17pfpvp1wgo8fj","7.8":"hkwpuc11raou2","13.1":"hkdzmr1aobgz5","13.2":"1w9ge1c110nhke","13.3":"1vfik2a19kinkc","13.4":"nveeeh1cpni0b","13.5":"comr7mtg290k","13.6":"1a5ulm61twjug0","13.8":"1rtsnzq10hhdo","p.alg.forenkle":"1c4oh911n0walr","p.alg.parentes":"md1yv31f05f71","p.alg.polyprod":"10da3jn1kqwrrt","p.alg.kvadset":"gvban81c7k6g6","p.alg.fakt":"m5a1hg13rzvsq","p.alg.innset":"h4eugo7nqud6","p.alg.formel":"111tjmy1q39d3c","p.alg.monster":"1023lrodl0o8i","8.1":"1gapgpj1h5tlwp","8.2":"1q5eo3x1si523f","8.3":"1ffictt13bui63","8.4":"vn5lxs1lvk4xq","8.5":"o2izazxf73zh","8.6":"worqpixma2jk","8.7":"gym9bv119adht","8.8":"knhz01955ww7","15.2":"1ypa97v19q8o0l","15.3":"8ttlsmir0h5s","p.likn.lin":"zeqqc6ob6zw4","p.likn.brok":"1p9n4kd9blezb","p.likn.ulik":"89csa4n2yswu","p.likn.kvadr":"b3g8b01unsvsi","p.likn.sett":"1482hqu18md7jk","p.likn.tekst":"1iw6zgw15rbdo2","p.likn.setttekst":"astpsy18swjbg","9.1":"mz3gzf1t3g2w9","9.2":"lzkw1ag4ojis","9.3":"1qyya5wr3geu2","9.4":"le7xp31m6g13t","9.5":"vtqjlmz4hn48","9.6":"y0dobr1rho9j9","9.7":"8vwaj61xlk3z8","p.funk.stig":"w8uv3j1kyyoex","p.funk.likning":"w5dy291xthty7","p.funk.tolke":"1jl3z3e4fwij4","p.funk.gjfart":"1jyajae1mwdbzs","p.funk.skjering":"1iq0sucb56mlq","n.funk.grafles":"19gqm9uff4lns","n.funk.grafuttrykk":"1qxmff879zv22","n.d2.abonnement":"15eys4m1uy3eec","6.1":"1ub0thn11r4b9x","6.2":"1ivf75m14whjhc","6.3":"1dx5kd350fr3l","6.4":"1y5tfvb1widn3x","6.5":"3j8cuux9ir9o","6.6":"1xl2pe0rel4ly","6.7":"lpzk3w150vrea","p.forh.del":"1tz91w01ieqi5u","p.forh.fart":"tow0531emrin9","p.forh.tempo":"a2b8y1pzufz7","p.forh.tettleik":"fjc4hkd8jawu","p.forh.blanding":"1xdzpinqmcxut","p.tal.tid":"14cereq1crsyl0","10.1":"zslleg2vua1u","10.2":"fvzna88hzelu","10.3":"gehi301xwgm0i","10.4":"176a50p1c2mjnf","10.5":"tz54dy78zwck","10.6":"2rjle8dt7d6e","10.7":"62k023eeo7jl","p.geo.vinkel":"ydz1n11mdhmjb","p.geo.areal":"1qc0bopghk3mf","p.geo.omkrins":"1nhiyq4yo0iea","p.geo.pyt":"fecfoo1trrdg6","p.geo.koord":"14nymk61g3pieg","n.geo.pytfig":"1tzfzvwwhbste","n.geo.lform":"ugj0o91bxl81j","n.geo.vinkelfig":"9nkxvg1w3nkne","14.1":"ttbb2ofa9fz2","14.2":"f0tlajlxf3x5","p.geo.formlik":"r3qnqnc5mbnp","p.geo.transform":"8lt0j31m3fmpt","n.d2.modell":"1vf7duv1g5f2e9","14.3":"1a3vh5g1km3fke","14.5":"1f9rx5o10welmy","14.7":"h9ursg1xqg7aq","14.8":"3rmq9gsz38j6","p.geo.volum":"l4d28919lie7r","p.geo.overflate":"16h8hf1s9aykp","p.geo.eining":"1176jxk16o5qbe","n.geo.sylfig":"n42cjxe7xhpf","n.d2.tank":"14k0tms6j1roq","11.1":"1qrsq4yw6w26o","11.2":"3k9bmbqddyyx","11.3":"qi6krz1xf92np","11.4":"15q9tki1cy6dw8","p.stat.sentral":"xzus1c1m69upe","p.stat.frekvens":"69vsaqtjtpqg","p.stat.manglande":"17x7ppq3egixs","p.stat.kvartil":"115wz51fc5wdz","p.stat.sektor":"4xvrxv1919eeh","n.stat.soyle":"1s3zvjl1mn4ctb","n.stat.sektorfig":"yy8e56zwecek","n.d2.snitt":"x6x6zg182i1ji","11.5":"1g1mkrkegvbdm","11.6":"tvdtfyrjnwuk","11.7":"qpds8c18e85fm","15.4":"1mcp0e11av5g73","15.5":"1e2ihrd1ola32z","15.6":"1eupep02nuzv2","15.8":"6tbrmwi2pxle","p.sanns.enkel":"kfrx619ibhhs","p.sanns.terningar":"1lshwsq132ptho","p.sanns.trekk":"1s5sjk41t4ifuy","p.sanns.komb":"1qix39w1rfam46","p.sanns.forventa":"1kmzski1n5ogak","16.1":"4u0bw7p10cfh","16.5":"1uxgcc01rwf20i","p.oko.rente":"gers7o1sylble","p.oko.lan":"3vu59ny7fdtt","p.oko.lonn":"k3mhlm1c42vmg","p.oko.valuta":"45e95pu9g4kj","p.oko.einingspris":"14y57w51ywzdxj","p.oko.budsjett":"g8fmxb3rf9nx","n.d2.lan":"v3v0n71sctak5","p.funk.kvadr":"8mrms2wdcdok","p.funk.eksp":"16d4e66jjb9ec","p.funk.vekstkalk":"mxzpoa144il98","p.funk.type":"1lxq79xjtbga7","p.funk.prop":"1vlhc1c1mxdpqa","n.funk.parabel":"yoa60aa388g","p.prog.var":"c1mndr13ubabx","p.prog.lokke":"1farrcol4loau","p.prog.while":"g0a066x137d8","p.prog.if":"1lmy44a1ielcco","p.prog.funk":"i4j0pf1r0hyvx","p.prog.liste":"hf292owjqpoi","n.pot.negeksp":"1guwzt21nsaqjs","n.pot.rotrekn":"cm65wb15x6p59","n.pot.stdsamanlikn":"17qslsd2hzif7","n.pot.stdtekst":"2yu8241afkau","n.pot.kubikkrot":"181kjdc1ee1slm","n.pot.potensbrok":"1czfqrt1pvdyyf","n.pot.prefiks":"ftzx4o1bxxg72","n.geo.formlikfig":"pm7gd672zav8","n.geo.skalafaktor":"1h7hwhf1mwy929","n.geo.kartareal":"1vg9flmt5lwz0","n.geo.modellvolum":"i304izqcescp","n.geo.likeformtrekant":"18551ns10b3l2y","n.geo.skyggefig":"v3trq1173iphn","n.geo.forstorring":"lqe75jtfoqo5","n.funk.samanlikn":"22vr461b98ifk","n.funk.eigenskap":"1sugnr2tbfoig","n.funk.tabelltype":"1frrsznmu9jh5","n.funk.eksptabell":"or4glj11c9id1","n.funk.modellval":"l1llte11x7rts","n.funk.modellgyldig":"12c37rolpzmtq","n.prog.feil":"meqb7y3k7nk","n.prog.simuler":"1c52rvs1tcsq8i","n.prog.algoritme":"1hha2az8rmtap","n.prog.vekst":"1t3ykmrnfl905","n.prog.rekkje":"q1v2hd1a52mrb","n.prog.nestla":"hv22lz4tf281","n.alg.arealpoly":"1x18sio1nbav3q","n.alg.polyfeil":"nv2myjld22jx","n.alg.kvadtal":"ozp04gtcz3b6","n.likn.settlag":"oepjf3mivg5","n.funk.endringtabell":"1flkeliwbbfao","n.oko.annuitet":"z8m1oc1t14dca","n.stat.trend":"1it4j5sowbfle","n.stat.modelldata":"1s9suyj1s7lbwp","n.s.polyareal":"p7vil61a0jb1c","n.s.funksamanlikn":"2egghgzsc3py","n.s.likningssett":"164yq5if1nrj","n.s.gjfart":"25o0zw1qyp40y","n.s.vekst":"1rfzx69228h4n","n.s.laan":"1scucnuxdxcp8","n.s.handel":"1pa31hmbwka2g","n.s.modell":"1la6tahggob2v","n.s.datasett":"lpwxod1he2d7j","n.s.program":"qnho5z16vfpnp","n.s.prosent":"i0da661ez8ohc","n.s.geometri":"xomlf11ck783","n.s.sannsyn":"1bvcs6fcvl5q5","n.s.statistikk":"1vuzfli6c9g8w","n.s.volum":"r9nq1vshzfmp","n.s.brok":"2ec86aa52kkc","n.s.likning":"1jbzzzg17pz7yy","n.s.pyt":"anc59a1mf9x6o","n.s.formlik":"2nhiep1p23a17","n.s.potens":"17y5swbzpyhj5"};
async function testarP5(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R);
  const FORBODE7 = /tentamen|eksamen|karakter|10\.\s?trinn/i;
  gruppe("P5 10. trinn er bit-for-bit uendra");
  { let av = []; M.OPPGAVETYPAR.forEach(t => { const h = []; for (let i = 0; i < 20; i++) { const o = M.lag(t.id, (i * 40503 + 977) >>> 0, 10); h.push(o ? M.h32(JSON.stringify(o)) : "null"); } const j = h.join(","); if (M.h32(j) + M.h32("x" + j) !== FIX10_P5[t.id]) av.push(t.id); });
    lik(av, [], "lag(id, frø, 10) for alle " + Object.keys(FIX10_P5).length + " typar × 20 frø er lik fixturen frå v7.0");
    lik(Object.keys(FIX10_P5).length, M.OPPGAVETYPAR.length, "fixturen dekkjer alle typar"); }
  gruppe("P5-A læreplan og kopling for 7. trinn");
  { lik(L.maalFor(7).length, 7, "sju mål etter 7. trinn (kontrollerte ordrett)"); sjekk(L.maalFor(7).every(m => /^M07-0[1-7]$/.test(m.id) && /kv1026/.test(m.kjelde)), "id og kjelde for måla");
    sjekk(L.maalFor(7).some(m => m.tekst === "bruke tal, tekst, teikning og konkret til å løyse ulikskapar og teste og forklare løysingar"), "M07-07 ordrett");
    lik(L.validerKopling(), [], "koplinga er gyldig for begge trinna"); lik(L.koplingTrinn(7).map(m => m.id), ["M07-01", "M07-02", "M07-03", "M07-04", "M07-05", "M07-06", "M07-07"], "alle sju mål er kopla");
    sjekk(L.koplingTrinn(7).every(m => m.oppgavetypar.every(t => L.TRINNKART[t.id].fraTrinn <= 7)), "fraTrinn ≤ etterTrinn for alle koplingar");
    sjekk(L.oppgavetyparFor(7).every(id => L.koplingFor(id, 7).length > 0), "kvar 7.-trinnstype er kopla til eit mål etter 7. trinn");
    sjekk(L.koplingFor("1.1").every(k => /^M10/.test(k.maal)) && L.koplingFor("1.1", 7).some(k => k.maal === "M07-03"), "koplingFor utan trinn gjeld 10. trinn (uendra)");
    lik(L.stotteFor("1.1"), L.STOTTE_KAPITTEL.h1, "støttetekst på 10. trinn uendra for typar som òg finst på 7. trinn");
    lik(L.trinnOpna(7), false, "7. trinn er ikkje opna når målista ikkje er stadfesta komplett");
    const gml = L.LAEREPLAN_META.verifisert7; L.LAEREPLAN_META.verifisert7 = true; const o7 = L.trinnOpna(7); L.LAEREPLAN_META.verifisert7 = gml; lik(o7, true, "7. trinn blir opna når målista er stadfesta (hardt minimum nådd)");
    const kap = L.synlegeKapittelFor(7); sjekk(L.oppgavetyparFor(7).length >= C.TRINN.minTypar[7] && kap.length >= C.TRINN.fullStotte.minKapittel, "hardt minimum: " + L.oppgavetyparFor(7).length + " typar i " + kap.length + " kapittel");
    sjekk(L.oppgavetyparFor(7).every(id => L.META[id][2] <= C.TRINN.maksNivaPerTrinn[7]), "nivå ≤ " + C.TRINN.maksNivaPerTrinn[7] + " på 7. trinn"); }
  gruppe("P5-B trinnvariantar: gyldigheit, determinisme, retting, steg, tekst");
  { const N = node ? 1000 : 60, ids = L.oppgavetyparFor(7), feil = [];
    ids.forEach(id => { for (let i = 0; i < N; i++) { const fro = (i * 2654435761 + 17) >>> 0, o = M.lag(id, fro, 7);
        if (!o) { feil.push(id + ": null"); break; }
        const o2 = M.lag(id, fro, 7); if (JSON.stringify(o) !== JSON.stringify(o2)) { feil.push(id + ": ikkje deterministisk"); break; }
        const tekst = [o.sporsmal, o.uttrykk, o.svar, o.metode, o.hint, o.tabell, (o.steg || []).join(" ")].concat((o.delsporsmal || []).map(d => d.sporsmal)).join(" ");
        if (/NaN|undefined|Infinity/.test(tekst)) { feil.push(id + ": NaN/undefined i tekst"); break; }
        if (FORBODE7.test(tekst.replace(/<[^>]+>/g, ""))) { feil.push(id + ": forbode ord"); break; }
        if (o.delsporsmal ? !M.validerSamansett(o) : !KJ.rett(o.retting, Array.isArray(o.fasit) || typeof o.fasit === "number" ? o.fasit : String(o.fasit)).ok) { feil.push(id + ": fasit blir ikkje godkjend (" + o.fasit + ")"); break; }
        if (M.harTrinnvariant(id) && !M.validerSteg(o.steg, Array.isArray(o.fasit) ? o.fasit.join(",") : o.fasit)) { feil.push(id + ": løysingssteg"); break; }
        if (o.trinn !== 7 || !o.nokkel) { feil.push(id + ": trinn/nøkkel"); break; } } });
    lik(feil.slice(0, 5), [], N + " genereringar per type (" + ids.length + " typar): gyldige, deterministiske, utan forbodne ord, fasit godkjend, steg gyldige");
    sjekk(ids.filter(id => M.harTrinnvariant(id)).length >= 30, "trinnvariantar: " + ids.filter(id => M.harTrinnvariant(id)).length);
    const o7 = M.lag("1.1", 4242, 7), o10 = M.lag("1.1", 4242, 10); sjekk(o7.nokkel !== o10.nokkel && o7.trinn === 7, "same frø gir ulik oppgåve på 7. og 10. trinn (trinn i determinismen)"); }
  gruppe("P5-B fleirval på 7. trinn");
  { const N = node ? 1000 : 40, feil = [], rng = lagRng(5); let sett = 0;
    const verdi = a => { const x = String(a).replace(/<[^>]+>/g, "").replace(/\u2212/g, "-").replace(/\u00a0/g, "").replace(/\s(kr|cm|km|°C|%|g|hekto|L)$/, "").replace(",", "."); const q = x.split("/"); const v = q.length === 2 ? +q[0] / +q[1] : +x; return Number.isFinite(v) ? +v.toPrecision(10) : x; };
    L.oppgavetyparFor(7).filter(id => !M.TYPE[id].samansett && !T.KREV_FRITEKST.has(id)).forEach(id => { for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 40503 + 31) >>> 0, 7); const f = M.fleirval(o, rng); if (!f) continue; sett++;
        if (f.alternativ.length < 3 || f.alternativ.length > 5 || f.alternativ[f.k] !== f.rett) { feil.push(id + ": tal alternativ/rett"); break; }
        if (new Set(f.alternativ).size !== f.alternativ.length) { feil.push(id + ": duplikat tekst"); break; }
        const v = f.alternativ.map(verdi); if (new Set(v.map(String)).size !== v.length) { feil.push(id + ": duplikat verdi " + f.alternativ.join(" | ")); break; } } });
    lik(feil.slice(0, 3), [], sett + " fleirvalssett: 3–5 alternativ, rett svar med, ingen duplikat (tekst eller verdi)"); }
  gruppe("P5-B uavhengig utrekning (minst 10 per kapittel)");
  { const tal = s => { s = String(s).replace(/<span class="ovf"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, "(($1)/($2))").replace(/<[^>]+>/g, "").replace(/%/g, "/100").replace(/\s/g, ""); return KJ.verdi(KJ.normaliser(s)); };
    const fasitV = o => KJ.verdi(KJ.normaliser(String(o.fasit).replace(/^x=/, "")));
    const UTTRYKK = ["1.1", "1.2", "1.3", "1.5", "1.6", "1.7", "p.tal.neg", "p.tal.rekkje", "2.4", "2.5", "3.5", "4.1", "4.2", "4.3", "p.brok.pm", "5.1"], LIKN = ["8.1", "8.2", "8.3", "8.7", "p.likn.tekst"];
    const per = {}, feil = [];
    UTTRYKK.concat(LIKN, ["5.2", "3.1"]).forEach(id => { for (let i = 0; i < 60; i++) { const o = M.lag(id, (i * 7919 + 3) >>> 0, 7); if (!o || !o.uttrykk || /\?/.test(o.uttrykk) || /[a-zæøå]{2,}/i.test(o.uttrykk.replace(/<[^>]+>/g, ""))) continue;
        let ok; const fv = fasitV(o), u = o.uttrykk.replace(/<i>x<\/i>/g, "x");
        if (LIKN.indexOf(id) >= 0) { const [v, h] = u.split("="); try { const env = { x: fv }, a = KJ.rekn(KJ.tolk(KJ.normaliser(v.replace(/<[^>]+>/g, "")), ["x"]), env), b = KJ.rekn(KJ.tolk(KJ.normaliser(h.replace(/<[^>]+>/g, "")), ["x"]), env); ok = Math.abs(a - b) < 1e-9; } catch (e) { continue; } }
        else if (id === "5.2") ok = Math.abs(tal(u) * 100 - fv) < 1e-9; else ok = Math.abs(tal(u) - fv) < 1e-9 * Math.max(1, Math.abs(fv));
        const k = L.kapittelAv(id); per[k] = (per[k] || 0) + 1; if (!ok) feil.push(id + ": " + u.replace(/<[^>]+>/g, "") + " ≠ " + o.fasit); } });
    lik(feil.slice(0, 3), [], "uavhengig utrekning: uttrykk rekna med eigen tolkar og likningar kontrollerte ved innsetjing");
    sjekk(["h1", "h2", "h3", "h6"].every(k => (per[k] || 0) >= 10), "minst 10 uavhengig kontrollerte oppgåver per kapittel " + JSON.stringify(per)); }
  if (node) { gruppe("P5-B kapasitet og DOKUMENT: DEKNING 7. TRINN");
    const lv = { A: 0, B: 0, C: 0 }, rad = [];
    L.oppgavetyparFor(7).forEach(id => { const s = new Set(); for (let i = 1; i <= 20000 && s.size < C.OPPGAVEBANK.nivaA; i++) { const o = M.lag(id, (i * 2654435761) >>> 0 || 1, 7); if (o) s.add(o.nokkel); }
      const n = s.size >= C.OPPGAVEBANK.nivaA ? "A" : s.size >= C.OPPGAVEBANK.nivaB ? "B" : "C"; lv[n]++; rad.push(id + "=" + s.size + n); });
    const tot = lv.A + lv.B + lv.C; R.maal("DOKUMENT: DEKNING 7. TRINN · " + tot + " typar · A " + lv.A + " (" + Math.round(100 * lv.A / tot) + " %), B " + lv.B + ", C " + lv.C + " · per kapittel " + L.kapittelFor(7).map(c => c.id + " " + c.typar.length).join(", ") + " · " + rad.join(" "));
    sjekk(tot >= C.TRINN.minTypar[7], "hardt minimum nådd (" + tot + ")"); R.maal("Mål for nivå A på 7. trinn: " + Math.round(100 * C.OPPGAVEBANK.maalAndelA[7]) + " %. Oppnådd: " + Math.round(100 * lv.A / tot) + " %."); }
  if (node && !(typeof process !== "undefined" && process.env.P5_UTAN_SIM)) { gruppe("P5-B simulering 60 000 kort på 7. trinn (8 profilar)");
    const t0 = Date.now(), PROF = [0.95, 0.85, 0.7, 0.55, 0.4, 0.25, 0.6, 0.8], dup = [], tel = {}; let totalt = 0, lru = 0;
    const kap = {}; L.oppgavetyparFor(7).forEach(id => { const s = new Set(); for (let i = 1; i <= 6000 && s.size < 5000; i++) { const o = M.lag(id, (i * 2654435761) >>> 0 || 1, 7); if (o) s.add(o.nokkel); } kap[id] = s.size >= 5000 ? "A" : s.size >= 1500 ? "B" : "C"; });
    PROF.forEach((pr, pi) => { const H = M.nyHistorikk(null), rng = lagRng(1000 + pi), logg = [], sett = new Set(), siste = [];
      for (let k = 0; k < 7500; k++) { const v = T.velType(logg.slice(-400), { trinn: 7, rng, okt: siste.slice(-6), iDag: "2026-12-13", utan: new Set() }); if (!v) { dup.push("ingen type"); break; }
        const r = M.nyOppgave(H, v.id, 7, { rng, begrensa: k - (H._lru || -1e9) >= 500 }); if (!r) continue; if (r.kjelde === "lru") { H._lru = k; lru++; }
        const o = r.oppgave; if (r.kjelde === "ny" && sett.has(o.nokkel) && kap[v.id] !== "C") dup.push(v.id); sett.add(o.nokkel); M.registrer(H, o);
        logg.push({ t: Date.UTC(2026, 9, 1) + k * 6e4, g: v.id, c: L.kapittelAv(v.id), r: rng() < pr ? 2 : 0, fmt: "mc", alt: 4, k: 7 }); siste.push(v.id); tel[v.id] = (tel[v.id] || 0) + 1; totalt++; } });
    const maks = Math.max(...Object.values(tel)), ms = Date.now() - t0;
    R.maal("simulering 7. trinn: " + totalt + " kort, " + Object.keys(tel).length + " typar i bruk, største del " + (100 * maks / totalt).toFixed(1) + " %, LRU " + lru + ", " + Math.round(ms / 1000) + " s");
    lik(dup.slice(0, 3), [], "ingen eksakte gjentakingar for A- og B-typar i " + totalt + " kort"); sjekk(maks / totalt < 0.1, "ingen type dominerer (største del " + (100 * maks / totalt).toFixed(1) + " %)"); sjekk(totalt >= 59000, "60 000 kort gjennomførte (" + totalt + ")"); }
  gruppe("P5-C trinnlogikk (v8.0: tentamen, eksamen, datoar og karakter finst ikkje på noko trinn)");
  { const p7 = { trinn: 7, tentamen: [{ id: "a", type: "haust", dato: "2027-01-05" }], eksamen: "2027-06-02" };
    sjekk(!("nesteDato" in T) && !("lagTentamen" in T) && !("karakterestimat" in T) && !("erTilgjengeleg" in L), "A1: dato-, prøve- og karakterfunksjonane finst ikkje (gjeld begge trinn)");
    sjekk(T.typePool(7, {}).every(t => L.TRINNKART[t.id].fraTrinn <= 7) && T.typePool(7, {}).length === L.oppgavetyparFor(7).filter(id => !M.TYPE[id].samansett).length, "typepool på 7. trinn: berre 7.-trinnstypar");
    const mo = T.maaloppnaaing([], 7); sjekk(mo.maal.length === 7 && mo.repetisjon.length === 0 && mo.maal.every(m => m.status === "Ikkje prøvd" && m.skaar === null), "måloppnåing på 7. trinn: sju mål, ingen repetisjonsdel, ingen skår utan svar");
    const L7 = []; for (let i = 0; i < 40; i++) L7.push({ t: Date.UTC(2026, 10, 1 + (i % 8), 10), g: ["1.1", "3.1", "5.3", "8.1"][i % 4], c: ["h1", "h2", "h3", "h6"][i % 4], r: i % 3 ? 2 : 0, fmt: i % 2 ? "ft" : "mc", alt: 4, k: 7 });
    sjekk(T.innsikter(L7, { iDag: "2026-11-12", trinn: 7 }).every(x => x.id !== "forebuing"), "innsikt: ingen førebuing på 7. trinn");
    const R7 = T.rapportObjekt({ log: L7, days: [], tests: [] }, p7, 7, "2026-11-12", {}); sjekk(!("datoar" in R7) && !("prover" in R7) && R7.forside.trinn === 7, "rapport på 7. trinn: ingen dato- eller prøvedel");
    const anb = T.anbefalingar(L7, 7, "2026-11-12", 5); sjekk(anb.length && anb.every(a => L.oppgavetyparFor(7).indexOf(a.typeId) >= 0 && /M07-0\d/.test(a.laereplan)), "anbefalingar på 7. trinn viser berre 7.-trinnstypar og eit mål etter 7. trinn (alle typane er kopla)");
    const kand = T.milepaelKandidatar(L7, T.reinsMilepael({}), 7); sjekk(kand.every(k => k.art !== "maal" || /^M07/.test(k.id)), "milepælar på 7. trinn gjeld berre mål etter 7. trinn");
    const k10 = T.milepaelKandidatar([], T.reinsMilepael({}), 10); sjekk(k10.every(k => k.art !== "maal" || /^M10/.test(k.id)), "milepælar på 10. trinn er uendra (berre M10)"); }
  gruppe("P5-C tekst på 7. trinn");
  { const om = X.omAppen(7).filter(s => s.id !== "vilkaar"), tekst = om.map(s => s.tittel + " " + JSON.stringify(s.blokker)).join(" ");
    const m = FORBODE7.exec(tekst); sjekk(!m, "Om appen (7. trinn, utan vilkårsteksten) utan tentamen, eksamen, karakter og 10. trinn" + (m ? " («" + tekst.slice(Math.max(0, m.index - 40), m.index + 30) + "»)" : ""));
    sjekk(X.tipsFor(7).length >= C.TIPS.minimum7 && L.kapittelFor(7).every(c => X.tipsFor(7).filter(t => t.kapittel === c.id).length >= 3), "minst 3 tips per synleg kapittel på 7. trinn (" + L.kapittelFor(7).map(c => c.id + " " + X.tipsFor(7).filter(t => t.kapittel === c.id).length).join(", ") + ")");
    sjekk(X.tipsFor(7).every(t => !FORBODE7.test(t.tekst)), "tips for 7. trinn utan tentamen, eksamen, karakter og 10. trinn");
    lik(X.omAppenTekst(10).includes(L.LAEREPLAN_META.trinnstruktur), true, "Om appen for 10. trinn har framleis trinnstrukturteksten"); }
}

// ===== MODUL: tests/t_v8a.js (v8.0 A3: statisk søk etter fjerna omgrep i elevvendt tekst) =====
/* Søk i alle strengliteralar i UI- og tekstmodulane og i synleg tekst og aria-label i index.html.
 * Unntak: vilkårsteksten (VILKAAR, VILKAAR_KORT) og NOTICE (juridisk tekst, B2), rene identifikatorar (t.d. "tentamen" som lagringsnøkkel som blir sletta),
 * og oppgåveinnhald (generatorane i oppgaver-1/2/3.js og typenamna i META), der «prøve» er matematisk kontekst (gjennomsnitt av prøvepoeng).
 * «Prøv same oppgåve att» blir ikkje fanga av mønsteret (krev «prøve»/«prøver»). */
export const FORBODNE_V8 = /tentamen|eksamen|karakter|prøver?\b|dagsmål|kladd|øvingsark|Dette kan eg ikkje enno|nedteljing/i;
export function a3Treff(lesFil) {
  const lit = src => [...src.matchAll(/"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map(m => m[1] ?? m[2]);
  const kutt = (src, a, b) => { const i = src.indexOf(a); if (i < 0) return src; const j = src.indexOf(b, i + a.length); return src.slice(0, i) + src.slice(j < 0 ? src.length : j); };
  const treff = [];
  for (const f of ["js/ui.js", "js/tekst.js", "js/tilstand.js", "js/lareplan.js", "js/config.js", "js/main.js", "js/motor.js"]) {
    let s = lesFil(f);
    if (f === "js/tekst.js") { s = kutt(s, "export const VILKAAR = [", "/** Kort utgåve (J5)"); s = kutt(s, "export const VILKAAR_KORT", "export const VILKAAR_TITTEL"); s = kutt(s, "export const NOTICE = `", "// ===== SLUTT MODUL: js/content/juridisk-tekst.js"); }
    if (f === "js/lareplan.js") s = kutt(s, "const META = {", "return {META};");
    lit(s).filter(x => !/^[a-z][A-Za-z0-9]*$/.test(x) && FORBODNE_V8.test(x)).forEach(x => treff.push(f + ": " + x.slice(0, 100)));
  }
  const html = lesFil("index.html").replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<script[\s\S]*?<\/script>/g, "");
  const synleg = html.replace(/<[^>]+>/g, " ") + " " + [...html.matchAll(/aria-label="([^"]*)"/g)].map(m => m[1]).join(" ");
  if (FORBODNE_V8.test(synleg)) treff.push("index.html: " + synleg.match(FORBODNE_V8)[0]);
  return treff;
}
async function testarA3(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R);
  gruppe("A3 statisk søk (v8.0)");
  if (!node) { R.ikkje("A3 statisk søk (krev Node); DOM-søket ligg i tests/e2e.py (a3)"); return; }
  const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url");
  const app = path.resolve(fileURLToPath(new URL("..", import.meta.url))), les = f => fs.readFileSync(path.join(app, f), "utf8");
  lik(a3Treff(les), [], "ingen treff for tentamen, eksamen, karakter, prøve(r), dagsmål, kladd, øvingsark, «Dette kan eg ikkje enno» eller nedteljing i elevvendt tekst og aria-label");
  sjekk(FORBODNE_V8.test("Hausttentamen") && FORBODNE_V8.test("Mini-eksamen") && FORBODNE_V8.test("3 prøver") && FORBODNE_V8.test("Kladd") && !FORBODNE_V8.test("Prøv same oppgåve att") && !FORBODNE_V8.test("Prosentpoeng"), "søkjemønsteret fangar dei fjerna omgrepa og lèt unntaka vere");
  const ui = les("js/ui.js");
  sjekk(!/kladdeark|startProve|proveSkjerm|ovingsarkSkjerm|motProveFull|oppdaterDagsmaal|id: "dagsmaal"/.test(ui), "A1: skjermane prove, motprove og ovingsark, kladdeark og dagsmålsvisinga er fjerna frå ui.js");
  sjekk(/function stegListe\(u\) \{ return \[2, 3, 5\]; \}/.test(ui), "A1: velkomsten har stega [2, 3, 5] for begge trinn");
  sjekk(!/vis-nedteljing|Fjern alle datoar/.test(ui), "A1: brytaren «Vis nedteljing og plan» og «Fjern alle datoar» er fjerna");
}


// ===== MODUL: tests/t_v8bc.js (v8.0 B namnebyte og vilkår, C1 streak, C2 meistringsfangst) =====
const GAMALT_NAMN = "Matematikk som " + "gir meining"; // sett saman, så søket ikkje treffer seg sjølv
async function testarV8BC(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R);
  gruppe("B namnebyte og vilkår (v8.0)");
  lik([C.JURIDISK.versjon, C.JURIDISK.tekstVersjon], ["8.0", "2"], "JURIDISK.versjon 8.0 og tekstVersjon 2");
  lik(X.STANDARD_RETTSHAVAR, "Utviklaren av Mattesveip", "standard rettshavar");
  { const v = X.vilkaarSomTekst(C.JURIDISK, L.LAEREPLAN_META);
    sjekk(/^Mattesveip er fri programvare\./.test(X.VILKAAR[0].p[0]) && /^Mattesveip er fri programvare/.test(X.VILKAAR_KORT) && /^Mattesveip – merknad/.test(X.NOTICE), "vilkår, kort utgåve og NOTICE bruker namnet Mattesveip");
    sjekk(!/karakter|tentamen|øvingsplan|førebuing|nedteljing|dagsmål|kladd|øvingsark/i.test(v + X.VILKAAR_KORT + X.NOTICE), "vilkåra nemner ikkje karakterestimat, tentamen, øvingsplanar eller førebuingsstatus");
    const utanKjeldeliste = (v + X.NOTICE).replace(/eksamenssett, prøver, /g, "").replace(/eksamenssett, /g, ""); sjekk(!/eksamen|prøver?\b/i.test(utanKjeldeliste), "«eksamen» og «prøver» står berre i lista over kjelder oppgåvene ikkje er henta frå");
    sjekk(v.indexOf("Gjeldande versjon av teksten: 2. Appversjon: 8.0.") >= 0, "vilkåra viser tekstversjon 2 og appversjon 8.0");
    sjekk(v.indexOf("Vurderingar, status og måloppnåing er interne indikatorar frå appen.") >= 0 && v.indexOf("vurderingar, anbefalingar eller andre resultat") >= 0, "opplistingane er utan karakterestimat, øvingsplanar og førebuingsstatus");
    sjekk(v.indexOf("Appen er ikkje utvikla, godkjend eller støtta av Utdanningsdirektoratet, skular, kommunar eller andre offentlege organ.\n") >= 0, "Læreplanen: setninga om tentamen og eksamen som øvingsformat er fjerna");
    lik(X.lisensTekst({ aar: "2026", rettshavar: "" }).split("\n")[1], "Copyright (c) 2026 Utviklaren av Mattesveip", "LICENSE-linja får nytt standardnamn"); }
  lik(T.rapportObjekt({ log: [], days: [], tests: [] }, null, 10, "2026-12-13", {}).forside.tittel, "Mattesveip – Status i matematikk", "rapportforside");
  sjekk(X.omAppenTekst(10).indexOf("Mattesveip er ein app") >= 0 && X.omAppenTekst(10).indexOf(GAMALT_NAMN) < 0, "Om appen bruker namnet Mattesveip");
  if (node) {
    const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url");
    const app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
    const filer = ["index.html", "sw.js", "manifest.webmanifest", "tests.html", "js/config.js", "js/kjerne.js", "js/motor.js", "js/lareplan.js", "js/oppgaver-1.js", "js/oppgaver-2.js", "js/oppgaver-3.js", "js/tekst.js", "js/tilstand.js", "js/ui.js", "js/main.js", "tests/tests.js", "tests/e2e.py", "README.md", "NOTICE.md", "LICENSE"];
    const treff = filer.filter(f => fs.existsSync(path.join(app, f)) && fs.readFileSync(path.join(app, f), "utf8").indexOf(GAMALT_NAMN) >= 0);
    lik(treff, [], "B3: det gamle namnet finst ikkje i appfilene (og README, NOTICE og LICENSE når dei finst)");
    ["README.md", "NOTICE.md", "LICENSE"].filter(f => !fs.existsSync(path.join(app, f))).forEach(f => R.ikkje("B3 namnesøk i " + f + ": ikkje opplasta (blir laga i køyring 3)"));
    const idx = fs.readFileSync(path.join(app, "index.html"), "utf8"), ui = fs.readFileSync(path.join(app, "js/ui.js"), "utf8");
    sjekk(/<title>Mattesveip<\/title>/.test(idx) && /content:"Mattesveip – side "/.test(idx), "index.html: tittel og sidefot i utskrift");
    sjekk(/const APPTITTEL = "Mattesveip", SVEIP = "Sveip";/.test(ui) && /\["sveip", SVEIP, ikon\.sveip\]/.test(ui) && /document\.title = APPTITTEL;/.test(ui) && /topp\(APPTITTEL, \{ stor: false, rekkje: true \}\)/.test(ui), "ui.js: appnamn, fana «Sveip» i HOVUD, fast tittel og h1 på Heim");
    sjekk(/APPTITTEL \+ " – status"/.test(ui), "utskriftstittel «Mattesveip – status»");
    sjekk(!/"Mattesveip"/.test(ui.replace('const APPTITTEL = "Mattesveip"', "")), "ui.js: «Mattesveip» står berre i konstanten APPTITTEL");
  } else R.ikkje("B3 filsøk (krev Node)");

  gruppe("C1 streak (v8.0)");
  const lok = (y, m, d, h, mi, x) => Object.assign({ t: new Date(y, m, d, h, mi || 0).getTime(), g: "1.1", c: "h1", r: 2, fmt: "mc", alt: 4, k: 10 }, x || {});
  lik(C.STREAK.svarPerDag, 3, "STREAK.svarPerDag = 3");
  [2, 3, 4].forEach(n => { const L0 = []; for (let i = 0; i < n; i++) L0.push(lok(2026, 10, 10, 9, i, { r: i % 2 ? 0 : 2 }));
    const S = { log: L0, days: [] }; T.setNo(() => new Date(2026, 10, 10, 12)); const ny = T.oppdaterAktivDag(S, "2026-11-10"), v = T.rekkjeVising(S, { rekkje: true }); T.setNo(null);
    lik([ny, S.days, v && v.tekst], n >= 3 ? [true, ["2026-11-10"], "\uD83D\uDD25 1"] : [false, [], null], n + " svar (rette og feil) same dag: " + (n >= 3 ? "aktiv dag, «🔥 1»" : "ikkje aktiv, inga vising")); });
  lik(T.aktiveDagarFraLogg([lok(2026, 10, 10, 23, 57), lok(2026, 10, 10, 23, 58), lok(2026, 10, 11, 0, 1)], 3), [], "23:57, 23:58 og 00:01: to dagar med for få svar");
  lik(T.aktiveDagarFraLogg([lok(2026, 10, 10, 23, 57), lok(2026, 10, 10, 23, 58), lok(2026, 10, 10, 23, 59), lok(2026, 10, 11, 0, 1)], 3), ["2026-11-10"], "kl. 23:59 tel på same dag, 00:01 på neste");
  { const S = { log: [], days: T.aktiveDagarFraLogg([28, 29, 30].flatMap(d => [lok(2026, 2, d, 0, 30), lok(2026, 2, d, 1, 30), lok(2026, 2, d, 3, 30)]), 3) };
    T.setNo(() => new Date(2026, 2, 30, 12)); const v = T.rekkjeVising(S, { rekkje: true }); T.setNo(null);
    lik([S.days.length, v && v.tekst, v && v.etikett], [3, "\uD83D\uDD25 3", "3 dagar på rad"], "sommartid (29.03.2026): tre dagar på rad"); }
  { const S = { log: [], days: T.aktiveDagarFraLogg([24, 25, 26].flatMap(d => [lok(2026, 9, d, 1, 30), lok(2026, 9, d, 2, 30), lok(2026, 9, d, 23, 59)]), 3) };
    T.setNo(() => new Date(2026, 9, 26, 12)); const v = T.rekkjeVising(S, { rekkje: true }); T.setNo(null);
    lik([S.days.length, v && v.n], [3, 3], "vintertid (25.10.2026): tre dagar på rad"); }
  { const S = { log: [], days: ["2026-11-10", "2026-11-11", "2026-11-13"] };
    T.setNo(() => new Date(2026, 10, 13, 8)); const a = T.rekkjeVising(S, {}); T.setNo(() => new Date(2026, 10, 12, 8)); const b = T.rekkjeVising(S, {}); T.setNo(() => new Date(2026, 10, 15, 8)); const c = T.rekkjeVising(S, {}); T.setNo(null);
    lik([a && a.tekst, b && b.tekst, c], ["\uD83D\uDD25 1", "\uD83D\uDD25 2", null], "broten rekkje startar på nytt; i går tel til dagen er over; ingen vising (og inga melding) når rekkja er 0"); }
  { const L0 = [lok(2026, 10, 12, 9, 0), lok(2026, 10, 12, 9, 1), lok(2026, 10, 12, 9, 2, { r: 0, losning: true }), lok(2026, 10, 12, 9, 3, { del: "a" })];
    lik([T.aktiveDagarFraLogg(L0, 3), T.svarIDag(L0, "2026-11-12")], [[], 2], "«Vis løysinga» utan svar og delspørsmål tel ikkje"); }
  { const S = { log: [], days: ["2026-11-12"] }; T.setNo(() => new Date(2026, 10, 12, 18)); const p = T.rekkjeVising(S, { rekkje: true }), a = T.rekkjeVising(S, { rekkje: false }); T.setNo(null);
    sjekk(p && a === null, "brytaren «Vis dagar på rad» kan slå av visinga"); sjekk(p && /^\uD83D\uDD25 \d+$/.test(p.tekst) && !/ av /.test(p.tekst + p.etikett), "visinga er «🔥 N», aldri «x av 3»"); }
  if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"); const ui = fs.readFileSync(path.join(path.resolve(fileURLToPath(new URL("..", import.meta.url))), "js/ui.js"), "utf8");
    sjekk(/rekkje: O\.modus === "mattesveip"/.test(ui) && /T\.rekkjeVising\(A\.S, A\.S\.vis\)/.test(ui) && /lagre\(\); oppdaterRekkje\(\);/.test(ui), "streaken blir vist på Heim og i topplinja i Sveip, og oppdatert etter kvart svar");
    sjekk(!/dagar på rad" \}\)\) : null/.test(ui) && !/dr\.cur >= 2/.test(ui), "den gamle visinga (berre frå 2 dagar) er fjerna"); }

  gruppe("C2 meistringsfangst (v8.0)");
  const KM = C.KOMPETANSE.meistring; lik([KM.hintSomForsok, KM.losningVekt], [2, 0.5], "KOMPETANSE.meistring: hintSomForsok 2, losningVekt 0,5");
  { const a = T.nyttKort({ typeId: "1.1" }, "mc"); a.hint = true; const ra = T.svarKort(a, true); lik([ra.r, ra.logg], [1, true], "rett på første forsøk etter hint tel som rett på andre forsøk (r = 1)");
    const b = T.nyttKort({ typeId: "1.1" }, "mc"); lik(T.svarKort(b, true).r, 2, "utan hint: r = 2");
    const c = T.nyttKort({ typeId: "1.1" }, "mc"); c.hint = true; T.svarKort(c, false); lik(T.svarKort(c, true).r, 1, "hint og rett på andre forsøk: r = 1");
    const d = T.nyttKort({ typeId: "1.1" }, "mc"); d.hint = true; T.svarKort(d, false); lik(T.svarKort(d, false).r, 0, "hint og to feil: r = 0");
    lik([T.rFraForsok(1, false), T.rFraForsok(1, true), T.rFraForsok(2, false)], [2, 1, 1], "rFraForsok"); }
  { const k = T.nyttKort({ typeId: "7.5" }, "ft"); lik(T.opneFasit(k), "fasit", "«Vis løysinga» før svar");
    lik([k.logga, k.r, k.losning], [true, 0, true], "kortet blir logga som r = 0 med losning");
    T.opneFasit(k); lik(T.svarKort(k, true).logg, false, "éin logg per kort: ingen ny logging etter løysinga");
    const s = T.nyttKort({ typeId: "7.5" }, "mc"); T.svarKort(s, true); T.opneFasit(s); lik([s.status, s.r, s.losning], ["svart", 2, undefined], "løysing etter svar endrar ikkje loggen");
    lik(T.loggPost(k, 0, { t: 5, fmt: "ft", trinn: 10, losning: true }), { t: 5, g: "7.5", c: "h5", r: 0, fmt: "ft", k: 10, losning: true }, "loggpost for «Vis løysinga»");
    const h = T.nyttKort({ typeId: "3.1" }, "mc"); h.hint = true; lik(T.loggPost(h, 1, { t: 6, fmt: "mc", trinn: 7, alt: 4 }), { t: 6, g: "3.1", c: "h2", r: 1, fmt: "mc", k: 7, alt: 4, hint: true }, "loggpost med hint"); }
  const E2 = (i, g, r, x) => Object.assign({ t: Date.UTC(2026, 10, 1 + Math.floor(i / 3), 10, i % 3), g, c: L.kapittelAv(g), r, fmt: "ft", k: 10 }, x || {});
  { const los = E2(0, "3.1", 0, { losning: true }), feil = E2(0, "3.1", 0); lik(T.dokVekt(los), KM.losningVekt, "dokumentasjonsvekt for løysing");
    const base = [1, 2, 3, 4, 5, 6].map(i => E2(i, "3.1", 2));
    sjekk(T.skaar(base.concat([E2(7, "3.1", 0, { losning: true })])) < T.skaar(base), "løysing senkar skåren");
    sjekk(T.skaar(base.concat([E2(7, "3.1", 0, { losning: true })])) > T.skaar(base.concat([E2(7, "3.1", 0)])), "løysing (vekt 0,5) senkar skåren mindre enn eit feil fritekstsvar");
    let mono = true; for (let k = 0; k <= 8; k++) { const l = []; for (let i = 0; i < 8; i++) l.push(i < k ? E2(i, "3.1", 2) : E2(i, "3.1", 0, { losning: true })); const s = T.skaar(l); if (k && s < mono - 1e-12) mono = false; mono = mono === false ? false : s; } sjekk(mono !== false, "monotoni: å byte løysingar med rette svar gir aldri lågare skår");
    const hl = [1, 2, 3, 4, 5, 6].map(i => E2(i, "3.1", 2)), hh = [1, 2, 3, 4, 5, 6].map(i => E2(i, "3.1", 1, { hint: true }));
    sjekk(T.skaar(hh) < T.skaar(hl), "rett med hint gir lågare skår enn rett utan hint");
    const godt = []; for (let i = 0; i < 14; i++) godt.push(E2(i * 3, "3.1", 2)); const medLos = godt.slice(0, 10).concat([0, 1, 2, 3].map(i => E2(40 + i * 3, "3.1", 0, { losning: true })));
    sjekk(T.statusFor(godt).status === "Godt dokumentert" && T.statusFor(medLos).status !== "Godt dokumentert", "fleire løysingar på rad tek typen ned frå «Godt dokumentert»"); }
  { const mf = T.mineFeil([E2(0, "7.5", 0, { losning: true }), E2(1, "7.5", 0, { f: "parentes" })], {});
    sjekk(mf.grupper.h5 && mf.grupper.h5[0].losning === 1 && mf.grupper.h5[0].tal === 2, "Mine feil tel med løysingar og merkjer dei");
    if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"); const ui = fs.readFileSync(path.join(path.resolve(fileURLToPath(new URL("..", import.meta.url))), "js/ui.js"), "utf8");
      sjekk(/" · Viste løysinga"/.test(ui), "Mine feil viser «Viste løysinga»"); sjekk(/T\.opneFasit\(k\); if \(ny && k\.logga\) ferdigKort\(k, 0,/.test(ui) && /T\.loggPost\(k, r,/.test(ui), "UI loggar løysinga éin gong via loggPost"); } }
  { const lg = [E2(0, "3.1", 1, { hint: true }), E2(1, "3.1", 2), E2(2, "3.1", 1, { hint: true }), E2(3, "3.1", 0, { losning: true }), E2(4, "3.1", 2), E2(5, "3.1", 1, { hint: true })];
    const a = T.anbefalingar(lg, 10, "2026-11-05", 60).find(x => x.typeId === "3.1");
    sjekk(a && a.kategori === "hjelp" && a.merke === "Brukte hint eller løysing ofte" && /4 av dei siste 6/.test(a.observert), "anbefaling «Brukte hint eller løysing ofte» (" + (a && a.kategori) + ")");
    sjekk(a && !/!|Ida|\{namn\}|dårleg/.test(a.observert + a.kvifor + a.merke), "nøytral tone, ingen namn");
    const lite = [E2(0, "3.1", 1, { hint: true }), E2(1, "3.1", 2), E2(2, "3.1", 2), E2(3, "3.1", 1, { hint: true }), E2(4, "3.1", 2), E2(5, "3.1", 2)];
    sjekk(!T.anbefalingar(lite, 10, "2026-11-05", 60).some(x => x.kategori === "hjelp"), "to av seks med hint gir ikkje «Brukte hint eller løysing ofte»");
    sjekk(!T.anbefalingar(lg, 10, "2026-11-05", 60).some(x => x.kategori === "eigenvurdert"), "kategorien «eigenvurdert» finst ikkje"); }
  { const lg = [0, 1, 2, 3, 4, 5].map(i => E2(i, "13.1", i % 2 ? 1 : 2, i % 2 ? { hint: true } : {})).concat([E2(6, "13.1", 0, { losning: true })]);
    const m = T.maaloppnaaing(lg, 10).maal.find(x => x.id === "M10-01"); lik([m.n, m.hjelp, m.fritekst], [7, 4, 6], "måloppnåing: delen svar med hint eller løysing er del av grunnlaget");
    const k = T.kunnskap({ log: lg, days: [], tests: [] }, 10, "2026-11-05"); lik([k.mengd.svar, k.mengd.hjelp], [6, 4], "«Vis løysinga» er ikkje eit svar i mengda, men tel i hjelpdelen"); }
}
// ===== MODUL: tests/t_v8e.js (v8.0 E: sveipemotor, statisk) =====
async function testarV8E(R, node) {
  const { gruppe, sjekk } = R;
  if (!node) { R.ikkje("v8.0 E statisk: krev Node"); return; }
  gruppe("v8.0 E sveipemotor (statisk)");
  const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"), app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
  const ui = fs.readFileSync(path.join(app, "js/ui.js"), "utf8"), idx = fs.readFileSync(path.join(app, "index.html"), "utf8");
  const kode = ui.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "");
  sjekk(!/addEventListener\(\s*["']touch(start|end|move|cancel)/.test(kode) && !/["']touchstart["']/.test(kode), "E1: ingen touch-lyttarar i ui.js");
  sjekk(!/function kopleSveip\(/.test(ui) && !/kanRulle/.test(kode), "E: den gamle motoren (kopleSveip, kanRulle) er sletta");
  sjekk(["pointerdown", "pointermove", "pointerup", "pointercancel", "lostpointercapture"].every(t => kode.indexOf('addEventListener("' + t + '"') >= 0) && /setPointerCapture\(/.test(kode), "E1: Pointer Events med setPointerCapture, pointercancel og lostpointercapture");
  sjekk(/addEventListener\("wheel", e => hjul\(st, e\), \{ passive: false \}\)/.test(kode) && /e\.preventDefault\(\);/.test(kode.split("function hjul(")[1] || ""), "E2: hjulet er ikkje passivt og bruker preventDefault");
  const sv = (ui.match(/const SV = (\{[^}]*\});/) || [])[1], SV = sv ? Function("return " + sv)() : {};
  sjekk(SV.las === 10 && SV.terskel === 0.2 && SV.fart === 0.4 && SV.fartMs === 80 && SV.animMs === 250 && SV.hjul === 50 && SV.hjulStille === 200 && SV.hjulMaks === 600 && SV.diag >= 1, "E1/E2: tersklar etter spesifikasjonen " + sv);
  sjekk(/body\.einskjerm \.kortflate,body\.einskjerm \.kortflate \*\{touch-action:none\}/.test(idx), "E1: touch-action: none på kortflata og alle element i henne");
  sjekk(/body\.einskjerm \.kortflate\{[^}]*overflow:hidden/.test(idx) && !/body\.einskjerm \.kortflate\{[^}]*overflow(-y)?:(auto|scroll)/.test(idx), "D1: kortflata har overflow: hidden (ingen rulling i kortflata, F1-mutasjon M8)");
  sjekk(/\.kortplass\.glid\{transition:transform \.25s/.test(idx) && !/\.kortplass\.glid\{[^}]*(top|height|margin)/.test(idx), "E1: animasjonen tek 250 ms og bruker berre transform");
  sjekk(/if \(reduserRorsle\(\)\) \{ p\.style\.transform = ""; if \(dir\) bytKort\(dir\); return; \}/.test(ui), "E1: redusert rørsle byter utan glideanimasjon");
  sjekk(/const SV_HINDRAR = "button,input,textarea,select,a,/.test(ui), "E1: start på knapp, felt, lenkje eller etikett startar ikkje drag");
  sjekk(/if \(st\.peikarar\.size > 1\)/.test(ui), "E1: to eller fleire peikarar blir ignorerte");
  sjekk(/function fullforSveip\(\)/.test(ui) && (ui.match(/fullforSveip\(\)/g) || []).length >= 5, "E1: maks éin ventande navigasjon (fullforSveip før ny gest, tast og knapp)");
  sjekk(/\{ class: "card kside nabo", "aria-hidden": "true", inert: true \}/.test(ui), "E1: nabokorta er inerte og skjulte for skjermlesar");
  sjekk(/e\.altKey \|\| e\.ctrlKey \|\| e\.metaKey/.test(ui) && /isContentEditable/.test(ui) && /dialog\[open\]/.test(ui), "E2: tastatur ikkje i tekstfelt, med modifikatorar eller når ein dialog er open");
}
// ===== Køyring frå kommandolinja (sist i fila, etter at alle modular er definerte) =====
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("tests.js")) {
  if (process.argv[2] === "profilar") { console.log(JSON.stringify(simulerProfilar(+process.argv[3] || 60000))); }
  else if (process.argv[2] === "simulering") { console.log(JSON.stringify(simuler(+process.argv[3] || 60000, 10, 1))); }
  else if (process.argv[2] === "kapasitet-kanonisk") { console.log(JSON.stringify(kapasitetKanonisk(+process.argv[3] || 5000, +process.argv[4] || 200000, +process.argv[5] || 0, +process.argv[6] || 1))); }
  else if (process.argv[2] === "kapasitet") { console.log(JSON.stringify(kapasitet(null, 5000, 200000))); }
  else { const r = await kjor(); console.log(JSON.stringify({ bestatt: r.bestatt, feila: r.feila, ikkjeKoyrd: r.ikkjeKoyrd, detaljar: r.detaljar, malingar: r.malingar })); if (r.feila) process.exitCode = 1; }
}
