// SPDX-License-Identifier: MIT
// Innhald: tests/rammeverk.js, tests/t_retting.js (110 kantilfelle), gullstandard (204 typar, éin hash per type over 50 frø), t_profil, t_dato, t_migrering, t_lagring, t_kopi, t_namn, t_personvern, t_juridisk, t_pwa, t_trinn, t_v8e (v8.0 E: sveipemotor, statisk), t_v9a (v9.0 økt 1a: AK3–AK6, AK9-referanse, AK10, statisk; fixturen FIX_V8_TILSTAND), t_v9b (v9.0 økt 1b: B1 inventar, B2 regelbok, B3 rapport, B4 tekst på 7. trinn), t_v9c (v9.0 økt 2a: AK7), t_v9d (v9.0 økt 2b: AK8 og kvalitetsporten for 7. trinn, uavhengig fasit)
// Variasjonsklasse V1/V2/V3 (tidlegare kalla nivå A/B/C) er talet på unike oppgåver per type. Vanskegrad A/B/C (v9.0 2c) er noko anna.
// Køyr: node tests/tests.js   (helst med TZ=Europe/Oslo for dato-testane)   ·   node tests/tests.js kapasitet   ·   node tests/tests.js v9a (berre v9.0-testane frå økt 1a)   ·   node tests/tests.js v9b (berre økt 1b)   ·   node tests/tests.js v9d (berre økt 2b)   ·   node tests/tests.js v9v (økt 2c: vanskegrad, full kladdefri-test og kvalitetsport per vanskegrad)   ·   node tests/tests.js vanskekart   ·   node tests/tests.js simulering9 [kort] [trinn] [vanske] (økt 3: L-nivå per trinn og vanskegrad)   ·   node tests/tests.js mutasjon (økt 3: delsett for mutasjonstesten)
// ===== MODUL: tests/tests.js =====
import {lagMedFro, OPPGAVETYPAR} from '../js/motor.js';
import * as M from '../js/motor.js';
import {lagRng, brukRng, tilf, fmtTal, fmtKr, fmtProsent, fmtSannsyn, avrund, fmtUttrykk} from '../js/kjerne.js';
import {rett, normaliser, tolk, rekn, verdi, reinTal} from '../js/kjerne.js';
import * as T from '../js/tilstand.js';
import * as L from '../js/lareplan.js';
import * as X from '../js/tekst.js';
import * as C from '../js/config.js';
import { PARAM7, PARAM8 } from '../js/oppgaver-3.js';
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

/* v9.0 (1a): FIX_V8_TILSTAND er ein ekte serialisert v8.0-tilstand (localStorage-nøklar og -verdiar ordrett), laga 15.12.2026 ved å køyre den uendra
 * v8.0-appen frå main i Chromium: ein v6.1-tilstand (schema 9) vart oppgradert av v8.0 (5 postar med k «ukjend»), deretter 14 kort i Sveip (med hint og
 * «Vis løysinga») og 4 kort i Øv meir på 10. trinn. Profil utan namn. Brukt i A5 (migrering) og reservert for økt 3 (L-nivå, mutasjon 6 og 7). */
export const FIX_V8_TILSTAND = {"matte.v8": "{\"schema\":11,\"profile\":\"haust\",\"dagens\":\"malretta\",\"theme\":\"dark\",\"fs\":1.15,\"log\":[{\"t\":1765090800000,\"g\":\"3.1\",\"c\":\"h2\",\"r\":2,\"k\":\"ukjend\"},{\"t\":1765090860000,\"g\":\"3.1\",\"c\":\"h2\",\"r\":0,\"k\":\"ukjend\"},{\"t\":1765090920000,\"g\":\"1.1\",\"c\":\"h1\",\"r\":2,\"k\":\"ukjend\"},{\"t\":1765090980000,\"g\":\"p.alg.fakt\",\"c\":\"h5\",\"r\":1,\"k\":\"ukjend\"},{\"t\":1765091040000,\"g\":\"5.3\",\"c\":\"h3\",\"r\":0,\"k\":\"ukjend\"},{\"t\":1797319477515,\"g\":\"p.likn.tekst\",\"c\":\"h6\",\"r\":0,\"fmt\":\"mc\",\"k\":10,\"alt\":4,\"f\":\"anna\"},{\"t\":1797319477964,\"g\":\"5.3\",\"c\":\"h3\",\"r\":1,\"fmt\":\"mc\",\"k\":10,\"alt\":4},{\"t\":1797319478280,\"g\":\"2.6\",\"c\":\"h1\",\"r\":2,\"fmt\":\"mc\",\"k\":10,\"alt\":4},{\"t\":1797319479046,\"g\":\"p.prog.if\",\"c\":\"v8\",\"r\":1,\"fmt\":\"mc\",\"k\":10,\"alt\":3,\"hint\":true},{\"t\":1797319479363,\"g\":\"6.1\",\"c\":\"h8\",\"r\":2,\"fmt\":\"mc\",\"k\":10,\"alt\":4},{\"t\":1797319479748,\"g\":\"6.3\",\"c\":\"h8\",\"r\":2,\"fmt\":\"mc\",\"k\":10,\"alt\":3},{\"t\":1797319480134,\"g\":\"5.3\",\"c\":\"h3\",\"r\":0,\"fmt\":\"mc\",\"k\":10,\"alt\":4,\"losning\":true},{\"t\":1797319480563,\"g\":\"7.5\",\"c\":\"h5\",\"r\":2,\"fmt\":\"mc\",\"k\":10,\"alt\":4},{\"t\":1797319481065,\"g\":\"p.tal.neg\",\"c\":\"h1\",\"r\":0,\"fmt\":\"mc\",\"k\":10,\"alt\":4,\"f\":\"komma\"},{\"t\":1797319481480,\"g\":\"8.1\",\"c\":\"h6\",\"r\":1,\"fmt\":\"mc\",\"k\":10,\"alt\":3},{\"t\":1797319481896,\"g\":\"p.prog.if\",\"c\":\"v8\",\"r\":1,\"fmt\":\"mc\",\"k\":10,\"alt\":4},{\"t\":1797319482330,\"g\":\"7.5\",\"c\":\"h5\",\"r\":0,\"fmt\":\"mc\",\"k\":10,\"alt\":4,\"f\":\"anna\"},{\"t\":1797319482746,\"g\":\"p.likn.tekst\",\"c\":\"h6\",\"r\":1,\"fmt\":\"mc\",\"k\":10,\"alt\":4},{\"t\":1797319483164,\"g\":\"7.4\",\"c\":\"h5\",\"r\":0,\"fmt\":\"mc\",\"k\":10,\"alt\":4,\"f\":\"forteikn\"},{\"t\":1797319486330,\"g\":\"2.6\",\"c\":\"h1\",\"r\":0,\"fmt\":\"ft\",\"k\":10},{\"t\":1797319486713,\"g\":\"1.3\",\"c\":\"h1\",\"r\":0,\"fmt\":\"mc\",\"k\":10,\"alt\":4,\"f\":\"forteikn\"},{\"t\":1797319487231,\"g\":\"p.tal.neg\",\"c\":\"h1\",\"r\":0,\"fmt\":\"ft\",\"k\":10},{\"t\":1797319487513,\"g\":\"1.1\",\"c\":\"h1\",\"r\":2,\"fmt\":\"mc\",\"k\":10,\"alt\":4}],\"days\":[\"2025-12-07\",\"2026-12-15\"],\"tests\":[],\"vis\":{\"rekkje\":true,\"framgang\":true,\"namn\":true},\"rev\":23,\"feilFro\":[{\"g\":\"p.likn.tekst\",\"fro\":646774916,\"t\":1797319477515},{\"g\":\"5.3\",\"fro\":2212008930,\"t\":1797319480134},{\"g\":\"p.tal.neg\",\"fro\":1245660320,\"t\":1797319481065},{\"g\":\"7.5\",\"fro\":982783435,\"t\":1797319482330},{\"g\":\"7.4\",\"fro\":3842056417,\"t\":1797319483164},{\"g\":\"2.6\",\"fro\":1653864239,\"t\":1797319486330},{\"g\":\"1.3\",\"fro\":2518153556,\"t\":1797319486713},{\"g\":\"p.tal.neg\",\"fro\":2100076362,\"t\":1797319487231}],\"sisteTips\":[\"t040\",\"t092\",\"t089\",\"t003\"]}", "matte.v8.milepael": "{\"v\":1,\"status\":{},\"utforska\":{},\"hol\":{\"5.3\":false,\"p.tal.neg\":false},\"meldingarVist\":0,\"stille\":false}", "matte.v8.profil": "{\"namn\":\"\",\"trinn\":10,\"velkomstFerdig\":true,\"oppretta\":\"2026-12-15\",\"sistEndra\":\"2026-12-15\",\"kortLukka\":0,\"oppgradert\":true}", "matte.v8.sett": "{\"v\":2,\"h\":{\"p.likn.tekst\":[\"10qhgew\",\"paagkh\"],\"5.3\":[\"1ph3il0\",\"2kb4hj\"],\"2.6\":[\"z6yfsv\",\"wmxn34\",\"f6jlmj\"],\"p.prog.if\":[\"1d29ebm\",\"4otlf7\"],\"6.1\":[\"1wqfxd\"],\"6.3\":[\"1ge1f3o\"],\"7.5\":[\"1i6vw7n\",\"h8izab\"],\"p.tal.neg\":[\"1kl5m4r\",\"8grye8\"],\"8.1\":[\"1ctnv3r\"],\"7.4\":[\"dsdzcx\"],\"1.1\":[\"wg5lvr\",\"1m931gp\"],\"6.5\":[\"14u5wbo\"],\"1.3\":[\"jpkpb1\"]},\"n\":21,\"sist\":{\"10qhgew\":1,\"1ph3il0\":2,\"z6yfsv\":3,\"1d29ebm\":4,\"1wqfxd\":5,\"1ge1f3o\":6,\"2kb4hj\":7,\"1i6vw7n\":8,\"1kl5m4r\":9,\"1ctnv3r\":10,\"4otlf7\":11,\"h8izab\":12,\"paagkh\":13,\"dsdzcx\":14,\"wg5lvr\":15,\"14u5wbo\":16,\"wmxn34\":17,\"jpkpb1\":18,\"8grye8\":19,\"1m931gp\":20,\"f6jlmj\":21}}"};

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
  lik(L.trinnTekst(10), "10. trinn", "trinnTekst"); lik(L.trinnTekst(6), "", "6. trinn finst ikkje (v9.2: 8. og 9. trinn finst)"); lik(L.trinnOpna(11), false, "11. trinn finst ikkje");
  lik(L.trinnOpna(10), true, "10 opna"); lik(L.trinnOpna(7), true, "7 opna (v9.0 F1: verifisert7 = true)");
  sjekk(["PROF", "TESTS", "KARAKTERGRENSER", "erTilgjengeleg"].every(f => !(f in L)), "A1: PROF, TESTS, KARAKTERGRENSER og BERRE10 (erTilgjengeleg) er fjerna frå lareplan.js");
  lik(L.maalFor(10).length, 11, "11 mål etter 10. trinn (v9.0 4a: MAT01-06)"); sjekk(L.KOMPETANSEMAAL.every(m => m.kjelde.indexOf("https://www.udir.no/lk20/mat01-06/") === 0), "kjelde på kvart mål");
  sjekk(new Set(L.KOMPETANSEMAAL.map(m => m.id)).size === L.KOMPETANSEMAAL.length, "unike mål-id");
  lik(L.klassingTekst(10), "10.\u2011klassing", "hard bindestrek");

  gruppe("B migrering (T12)");
  const m9 = T.migrerV7(JSON.parse(JSON.stringify(FIX_S9)));
  sjekk(m9.log.length === 2 && m9.log.every(e => e.k === "ukjend") && m9.log[1].f === "forteikn", "logg bevart, k=ukjend, f bevart");
  sjekk(m9.trinn["10"].days.length === 2 && m9.days.length === 0 && m9.tests.length === 1 && m9.theme === "dark" && m9.fs === 1.15, "dagar, gamle prøveresultat (ikkje lesne) og val bevarte");
  lik(m9.schema, 13, "schema 13 (v9.2)"); lik(m9.vis, T.STANDARD_VIS, "visningsval standard");
  lik(T.migrerV7(JSON.parse(JSON.stringify(m9))), m9, "idempotent");
  const m8 = T.migrerV7(JSON.parse(JSON.stringify(FIX_V8)));
  sjekk(m8.log.length === 1 && m8.log[0].c === "h1" && m8.trinn["10"].days.length === 1 && m8.tests.length === 1, "v8 reinsa trygt");
  for (const raa of [null, undefined, "x", 42, [], { log: "y", days: {}, tests: 7 }, { schema: "abc" }]) { let ok = true; try { const r = T.migrerV7(raa); ok = Array.isArray(r.log) && r.schema === 13; } catch (e) { ok = false; } sjekk(ok, "øydelagd data: " + JSON.stringify(raa)); }
  const fram = T.migrerV7({ schema: 99, log: [], nyttFelt: 1 }); sjekk(fram.schema === 99 && fram.nyttFelt === 1, "ukjend framtidig schema: ikkje nedgradert, felt bevarte");
  { const lg = mockLager(); const p = T.oppgraderProfil(lg, m9, DAG); sjekk(p && p.trinn === 10 && p.velkomstFerdig && p.oppgradert && !p.namn, "oppgradert: trinn 10, ingen namn, ingen velkomst");
    sjekk(T.visProfilkort(T.hentProfil(lg)) && !T.trengVelkomst(lg, m9), "profilkort i staden for velkomst");
    T.startMilepael(lg); lik(T.lesJsonTrygt(lg, T.NOKKEL_MILEPAEL).meldingarVist, 0, "ingen milepælsmeldingar ved første oppstart");
    lik(m9.trinn["10"].milepael.stille, true, "v9.0: nytt milepælsregister per trinn er stille ved første oppstart");
    lg.setItem("matte.v8.sett", JSON.stringify(["abc12", "zz9", 5, "<x>"])); lik(T.migrerSett(lg).t["10"].h.v61, ["abc12", "zz9"], "gamal matte.v8.sett migrert (v9.0: til trinn 10)");
    lg.setItem("matte.v8.sett", "{øydelagd"); lik(T.migrerSett(lg), { v: 3, t: {} }, "øydelagd sett forkasta utan feil"); }
  { const lg = mockLager(); sjekk(T.trengVelkomst(lg, { log: [] }), "ny brukar får velkomst"); }
  { const lg = mockLager(); lg.setItem(T.NOKKEL_PROFIL, JSON.stringify({ namn: "<b>X</b>", trinn: 11, tentamen: "feil", eksamen: "31.02.2027", ukjend: "behald" }));
    const p = T.hentProfil(lg); sjekk(p.namn === "X" && p.trinn === null && !("tentamen" in p) && !("eksamen" in p) && p.ukjend === "behald", "øydelagd profil: trygge standardverdiar, datoar sletta, ukjende felt bevart"); }

  gruppe("A2 migrering til schema 11 (v8.0)");
  { const Y = "2026-11-0", t = (d, h) => new Date(2026, 10, d, h, 0).getTime(), e = (d, h, x) => Object.assign({ t: t(d, h), g: "1.1", c: "h1", r: 2, fmt: "mc", alt: 4, k: 10 }, x || {});
    const raa = { schema: 10, log: [e(1, 9), e(1, 10), e(1, 11), e(2, 9), e(2, 10), e(3, 9), e(3, 10, { del: "a" }), e(3, 11, { del: "b" }), e(3, 12), e(3, 13), e(4, 9, { prove: true, fmt: "ft" }), e(4, 9, { prove: true }), e(4, 9, { prove: true })],
      days: ["2026-10-20", "2026-11-02", "øydelagd"], tests: [{ type: "haust", grade: 4, ts: 1 }], eigen: { "1.1": { aktiv: true } }, kladd: { "1.1": 1 }, ark: { kjelde: "h1" }, vis: { rekkje: false, nedteljing: true, framgang: true, namn: true } };
    const m = T.migrerV7(JSON.parse(JSON.stringify(raa)));
    lik(m.schema, 13, "schema 13 (v9.2)");
    lik(m.log.length, raa.log.length, "alle loggpostar bevarte, også postar med prove: true");
    sjekk(m.log.filter(x => x.prove).length === 3, "prøvepostar tel framleis som kompetansedata (bevarte i loggen)");
    lik(m.trinn["10"].days, ["2026-10-20", "2026-11-01", "2026-11-02", "2026-11-03", "2026-11-04"], "days rekna frå loggen med terskel 3 (1., 3. og 4. nov), 2. nov og 20. okt bevarte sjølv om dei ikkje kan rekonstruerast, ugyldig dato fjerna");
    sjekk(m.trinn["10"].days.indexOf("2026-11-02") >= 0, "dag i days[] med for få loggpostar blir bevart (ikkje rekonstruerbar)");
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
    { const S12 = T.lastV7(lg); sjekk(S12.trinn["10"].milepael.stille === true && S12.trinn["10"].milepael.meldingarVist === 3 && S12.trinn["10"].milepael.status.h1 === 2, "v9.0: registeret er flytt til S.trinn[\"10\"] og er stille"); }
    sjekk(T.oppdaterMilepael(mp, m.log, { trinn: 10, sisteRett: true, kortSidanMelding: 99, kortSidanTips: 99, vis: true }).melding === null, "stille register gir ingen melding ved første svar");
    const S = T.lastV7(lg); T.lagreV7(lg, S); lg.setItem(T.NOKKEL_MILEPAEL, JSON.stringify(Object.assign(mp, { stille: false })));
    sjekk(T.lastV7(lg).trinn["10"].milepael.stille === true, "v9.0: etter migreringa blir matte.v8.milepael ikkje lese (registeret ligg i S.trinn)");
    const r2 = T.migrerLager(lg); sjekk(r2.gammal === false && JSON.parse(lg.getItem(T.NOKKEL_MILEPAEL)).stille === false, "idempotent: andre oppstart rører ikkje milepælsregisteret");
    lik(JSON.parse(lg.getItem(T.NOKKEL)).schema, 13, "lagra som schema 13 (v9.2)"); lik(JSON.parse(lg.getItem(T.NOKKEL)).log.length, raa.log.length, "ingen loggpostar tapte ved lagring");
    T.setNo(() => new Date(2026, 10, 6, 12)); const S2 = T.migrerV7({ log: [e(6, 9), e(6, 10)], days: [] }); sjekk(!T.oppdaterAktivDag(S2, "2026-11-06", 10) && S2.trinn["10"].days.length === 0, "oppdaterAktivDag: 2 svar gir ingen aktiv dag");
    S2.log.push(e(6, 11)); sjekk(T.oppdaterAktivDag(S2, "2026-11-06", 10) && S2.trinn["10"].days[0] === "2026-11-06" && !T.oppdaterAktivDag(S2, "2026-11-06", 10), "oppdaterAktivDag: 3 svar gir aktiv dag, registrert éin gong"); T.setNo(null); }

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
  { const lg = mockLager(); const r = T.lagreProfil(lg, { trinn: 11 }, DAG); sjekk(!r.ok && lg.getItem(T.NOKKEL_PROFIL) === null, "ugyldig verdi blir ikkje lagra"); }
  { const lg = mockLager(); const r = T.lagreProfil(lg, { trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2027-01-10" }], eksamen: "2027-06-02" }, DAG); sjekk(r.ok && lg.getItem(T.NOKKEL_PROFIL).indexOf("2027") < 0, "A2: datoar blir aldri lagra i profilen"); }

  gruppe("B sikkerheitskopi");
  { const S = T.migrerV7(JSON.parse(JSON.stringify(FIX_S9))), prof = T.reinsProfil({ namn: "Ida Ås", trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2027-01-10" }], eksamen: "2027-06-02", velkomstFerdig: true });
    const k = T.lagKopi(S, prof, { dato: DAG }); sjekk(k.indexOf("Ida") < 0, "namn ikkje med som standard"); sjekk(T.lagKopi(S, prof, { dato: DAG, medNamn: true }).indexOf("Ida Ås") > 0, "namn med når valt");
    sjekk(k.indexOf("matte.v8.sett") < 0 && !JSON.parse(k).data.sett, "historikk ikkje med");
    const l = T.lesKopi(k); sjekk(l.ok && l.info.svar === 2 && l.info.trinn === 10 && !("datoar" in l.info) && !("prover" in l.info) && l.info.harNamn === false && l.info.dato === DAG, "førehandsvising av innhald (utan datoar og prøver)");
    sjekk(k.indexOf("2027-06-02") < 0 && k.indexOf("2027-01-10") < 0 && JSON.parse(k).v === 14, "ny kopi (versjon 14, v9.2) har ingen datoar");
    sjekk(T.lesKopi("\uFEFF" + k).ok, "BOM"); sjekk(T.lesKopi("Her er fila mi:\n" + k + "\nhelsing").ok, "tekst rundt JSON");
    for (const v of [8, 9, 10, 11, 12, 13]) sjekk(T.lesKopi(JSON.stringify({ app: "matte", v, dato: DAG, data: v === 8 ? FIX_V8 : FIX_S9 })).ok, "kopi v" + v);
    { const gk = T.lesKopi(JSON.stringify({ app: "matte", v: 11, dato: DAG, data: FIX_S9, profil: { namn: "", trinn: 10, tentamen: [{ id: "a", type: "haust", dato: "2027-01-10" }], eksamen: "2027-06-02", velkomstFerdig: true } }));
      const lgk = mockLager(); T.brukKopi(lgk, gk, DAG, false); sjekk(gk.ok && Object.values(T.allLagring(lgk)).every(v => v.indexOf("2027-01-10") < 0 && v.indexOf("2027-06-02") < 0), "A2: datoar i importert kopi v11 blir ignorerte"); }
    const f = [T.lesKopi(""), T.lesKopi("{øyde"), T.lesKopi(JSON.stringify({ app: "anna", v: 9, data: {} })), T.lesKopi(JSON.stringify({ app: "matte", v: 15, data: {} })), T.lesKopi(JSON.stringify({ app: "matte", v: 5, data: {} }))];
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
    const appfiler = alle.filter(f => !/^(LICENSE|NOTICE\.md|README\.md|icon-\d+\.png)$/.test(f) && !/^(dokumentasjon|\.git|\.github)\//.test(f)); /* v9.0 F3: dokumentasjon/ er ikkje appfiler */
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
    const LOV = [/utan nokon form for garanti/g, /«som (det|han) er», utan garanti/g, /ikkje (ei |eit )?offisiell[e]?/g, /Den offisielle lisensteksten/g, /ikkje (utvikla, )?godkjend( eller støtta)? av/g, /ikkje offisielle prøver/g, /ikkje ei offisiell fortolking/g, /den offisielle bokmålsomsetjinga/g, /offisiell nynorsk tekst/g]; /* v9.0 4a: kjeldeteksten og opphavsnamnet i A4 er bindande */
    kode.forEach(([f, t]) => { let r = t; LOV.forEach(a => { r = r.replace(a, ""); }); FORBODE.forEach(re => sjekk(!re.test(r), "forbode formulering " + re + " i " + f)); });
    const sw = fs.readFileSync(path.join(app, "sw.js"), "utf8"), filer = JSON.parse(sw.match(/const FILES = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
    gruppe("B PWA (T7, statisk)");
    filer.filter(f => f !== "./").forEach(f => { const p = path.join(app, f); if (/icon-\d+\.png$/.test(f) && !fs.existsSync(p)) R.ikkje(f + ": ikkje kontrollert, ikkje opplasta"); else sjekk(fs.existsSync(p), "sw.js-fil finst: " + f); });
    sjekk(/const VERSION = "matte-v18"/.test(sw) && /indexOf\("matte-"\) === 0/.test(sw) && !/catch\s*\(\s*\(\s*\)\s*=>\s*\{\s*\}\s*\)/.test(sw), "ny cacheversjon (matte-v18, v9.2), slettar berre eigne, svelgjer ikkje feil");
    sjekk(!/skipWaiting\(\)\s*;?\s*\}\s*\)\s*;?\s*$/m.test(sw.split("install")[1].split("message")[0]), "ingen skipWaiting ved installasjon (ingen omlasting midt i økt)");
    const man = JSON.parse(fs.readFileSync(path.join(app, "manifest.webmanifest"), "utf8"));
    sjekk(man.name === "Mattesveip" && man.short_name === "Mattesveip" && man.description === "matematikktrening med sveip for 7., 8., 9. og 10. trinn" && man.display === "standalone" && man.start_url === "./" && man.scope === "./" && man.background_color === "#f4f6f8" && man.theme_color === "#16384a" && man.lang === "nn" && man.icons.length === 2 && man.icons.every(i => i.purpose === "any maskable"), "manifest etter spesifikasjon");
    sjekk(!/8\. og 9\. trinn|etter 8\., 9\./.test(kode.filter(([f]) => ["js/lareplan.js", "js/tekst.js", "js/ui.js", "js/tilstand.js", "js/config.js", "js/motor.js", "js/oppgaver-3.js"].indexOf(f) < 0).map(x => x[1]).join("\n")), "8./9. trinn blir berre nemnt i lareplan.js, tekst.js, ui.js, tilstand.js, config.js, motor.js og oppgaver-3.js (v9.2: progresjonsmåla og trinnvariantane har tekstar der; elles ingen)");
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
  await testarV9A(R, node);
  await testarV9B(R, node);
  await testarV9C(R, node);
  await testarV9D(R, node);
  for (const v of M.VANSKAR) await testarV9D(R, node, v, node ? 100 : 5); /* v9.0 (2c): kvalitetsporten for kvar vanskegrad (1 000 frø i «v9v») */
  await testarV9V(R, node);
  await testarV91(R, node);
  await testarV91b(R, node);
  await testarV91c(R, node);
  await testarV91k(R, node);
  await testarV94d(R, node);
  await testarV92(R, node);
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

/** v9.0 økt 3 (L-nivå): simulering per trinn og vanskegrad gjennom same utvalsveg som Sveip i ui.js (T.velType → M.nyOppgave med
 *  vanskeIOkt → M.fleirval → M.registrer). Svar blir simulerte (70 % rett) og logga med k og v, slik at klassifiseringa endrar seg undervegs.
 *  Kvart kort blir kontrollert: rett trinn (typen er i poolen), rett vanskegrad (o.vanske = vanskeIOkt), kladdefri (KF), formatering og fleirval. */
export function simulerV9(kort, trinn, vanske, fro) {
  const rng = lagRng(fro || 1), H = M.nyHistorikk(null), logg = [], pool7 = new Set(L.oppgavetyparFor(trinn)), tid = [], bruk = {}, utan = new Set();
  const ut = { trinn, vanske, kort: 0, mal: kort, nullkort: 0, feilTrinn: 0, feilVanske: 0, kladdBrot: 0, format: 0, fleirvalFeil: 0, fleirvalHoppa: 0, eksakte: 0, lru: 0, fallbackKort: 0, typar: 0, dome: [] };
  const sett = new Set(); let sisteLRU = -1e9, i = 0;
  const FORMAT = /NaN|undefined|Infinity|−0(?![,\d])|\d[.,]\d{7,}/;
  for (; i < kort; i++) {
    const siste = logg.slice(-6).map(e => e.g), ctx = { trinn, rng, okt: siste, oktNiva: siste.map(g => M.TYPE[g].niva), oktKapittel: siste.slice(-2).map(g => M.TYPE[g].kapittel), utan, iDag: "2026-12-15", vanske };
    let r = null, typeId = null; const t0 = performance.now();
    let fv = null;
    for (let f = 0; f < 40 && !r; f++) { const v = T.velType(logg, ctx); if (!v) { utan.clear(); continue; } typeId = v.id;
      r = M.nyOppgave(H, typeId, trinn, { rng, begrensa: i - sisteLRU >= 500, vanske: T.vanskeIOkt(trinn, typeId, vanske, false) }); if (!r) { utan.add(typeId); continue; }
      fv = M.fleirval(r.oppgave, rng); if (!fv) { ut.fleirvalHoppa++; utan.add(typeId); r = null; } /* som i ui.js: Sveip hoppar over kort utan gyldig fleirval og vel ein annan type */ }
    tid.push(performance.now() - t0);
    if (!r) { ut.nullkort++; utan.clear(); continue; }
    if (utan.size > 40) utan.clear();
    const o = r.oppgave, vv = T.vanskeIOkt(trinn, typeId, vanske, false); ut.kort++;
    if (!pool7.has(typeId)) { ut.feilTrinn++; if (ut.dome.length < 5) ut.dome.push("trinn " + typeId); }
    if (o.vanske !== vv || !vv) { ut.feilVanske++; if (ut.dome.length < 5) ut.dome.push("vanske " + typeId + " " + o.vanske + "≠" + vv); }
    if (vv !== vanske) ut.fallbackKort++;
    if (T.erKladdtype(trinn, typeId)) { ut.kladdBrot++; if (ut.dome.length < 5) ut.dome.push("kladdtype i Sveip " + typeId); } /* v9.1 (4c2, AK20): ein kladdtype i Sveip er eit brot */
    const kf = KF.sjekk(o); if (kf) { ut.kladdBrot++; if (ut.dome.length < 5) ut.dome.push("kladd " + typeId + "/" + vv + ": " + kf); }
    const tekst = [o.sporsmal, o.uttrykk, o.fasit].map(x => String(x == null ? "" : x).replace(/<[^>]+>/g, "")).join(" ");
    if (FORMAT.test(tekst)) { ut.format++; if (ut.dome.length < 5) ut.dome.push("format " + typeId + ": " + tekst.slice(0, 60)); }
    if ((!fv || !Array.isArray(fv.alternativ) || new Set(fv.alternativ.map(String)).size !== fv.alternativ.length || !(fv.k >= 0 && fv.k < fv.alternativ.length))) { ut.fleirvalFeil++; if (ut.dome.length < 5) ut.dome.push("fleirval " + typeId); }
    if (r.kjelde === "lru") { ut.lru++; sisteLRU = i; } else if (sett.has(typeId + "|" + o.nokkel)) ut.eksakte++; /* v9.1 (4b2, R24): nøkkelen er per type (historikken er per type). Før: sett.has(o.nokkel) over alle typar; ein 32-bit-kollisjon mellom to ulike typar (1.3 og n.prog7.storst, kort 15 131 og 7 420, 7. trinn B) gav ein falsk «eksakt gjentaking». */
    sett.add(typeId + "|" + o.nokkel); M.registrer(H, o); bruk[typeId] = (bruk[typeId] || 0) + 1;
    logg.push({ t: 1765800000000 + i * 60000, g: typeId, c: M.TYPE[typeId].kapittel, r: rng() < 0.7 ? 2 : 0, fmt: "mc", alt: 4, k: trinn, v: vv });
    if (logg.length > 3000) logg.splice(0, logg.length - 3000);
  }
  const t1000 = tid.slice(0, 1000).sort((a, b) => a - b); ut.p95ms1000 = +t1000[Math.floor(t1000.length * 0.95)].toFixed(2); /* same lengd som «tusen» i v8.0 */
  tid.sort((a, b) => a - b); ut.typar = Object.keys(bruk).length; ut.p95ms = +tid[Math.floor(tid.length * 0.95)].toFixed(2); ut.maksDelType = +(Math.max(...Object.values(bruk)) / ut.kort).toFixed(3);
  return ut;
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
  for (const t of OPPGAVETYPAR.filter((x, i) => i % delar === del)) { const s = new Set(); let n = 0, tom = 0; while (s.size < maksUnike && n < maksTrekk && tom < 40000) { const o = M.lag(t.id, (Math.imul(n, 2654435761) + 777) >>> 0 || 1, 10); n++; if (o) { const f = s.size; s.add(o.nokkel); tom = s.size === f ? tom + 1 : 0; } } ut[t.id] = { R: s.size, trekk: n, niva: s.size >= 5000 ? "V1" : s.size >= 1500 ? "V2" : "V3" }; }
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
    else if ((m = /^for (\w+) in (\w+):$/.exec(l))) { namn.add(m[1]); js.push("for (" + m[1] + " of " + m[2] + ") {"); stakk.push(ind + 4); } /* v9.1 (4b2): løkke over liste */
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
    for (const k of Object.keys(UAVHENGIG)) { const [id, f, fasitF] = UAVHENGIG[k]; const ids = id === "*prog" ? OPPGAVETYPAR.filter(t => t.kapittel === "v8" && !t.samansett && NYE_B.indexOf(t.id) < 0).map(t => t.id) : [id]; per[k] = 0; /* v9.2 (B1): dei nye programtypane (n.prog.forbetre og n.prog.sannsyn) er fleirval om programkode og har eigen uavhengig fasit i V9.2-B4 */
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
    sjekk(L.KOPLING.find(m => m.id === "M10-08").vurderbar === "delvis", "M10-08 (utforskande arbeid) er delvis vurderbart (v9.0 4a: budsjettdelen kan prøvast)");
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
    const a1 = T.hentStatus("type", "p.alg.kvadset", ein), a2 = T.hentStatus("kapittel", "h5", ein), a3 = T.hentStatus("maal", "M10-02", ein); /* v9.0 4a: kvadratsetningane er M10-02 */
    lik([a1.status, a2.status, a3.status], [a1.status, a1.status, a1.status], "konsistens mellom type, kapittel og mål"); { const k8 = L.KOPLING.find(m => m.id === "M10-08"), gv = k8.vurderbar; k8.vurderbar = "nei"; const st = T.hentStatus("maal", "M10-08", ein).status; k8.vurderbar = gv; lik(st, "Ikkje vurderbart i appen", "mål som ikkje kan vurderast (mellombels mutasjon, v9.0 4a)"); } }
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
    const kc = T.klassifiser([], T.typePool(10, { typar: ["1.1"] }), { kapasitet: { "1.1": "V3" } }).nye[0].w, ka = T.klassifiser([], T.typePool(10, { typar: ["1.1"] }), {}).nye[0].w;
    sjekk(Math.abs(kc / ka - C.ADAPTIV.vekt.nivaC) < 1e-9, "typar i variasjonsklasse V3 blir sjeldnare trekte (vekt × " + C.ADAPTIV.vekt.nivaC + ")");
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
    const ut = T.milepaelKandidatar([E(0, "1.1", 0), E(1, "1.2", 0), E(2, "1.3", 0), E(3, "1.5", 0), E(4, "1.6", 0), E(5, "1.7", 0), E(6, "2.2", 0), E(7, "2.3", 0), E(8, "2.4", 0), E(9, "2.5", 0), E(10, "1.4", 0), E(11, "2.1", 0), E(12, "2.6", 0), E(13, "2.7", 0)], T.reinsMilepael({ stille: false }), 10); /* v9.1 (4b2, R23): h1 har 23 typar på 10. trinn (3 nye frå 4b2). Fixturen prøver 12 typar i staden for 10, slik at «minst halvparten» framleis er oppfylt. v9.2 (B1): h1 har 25 typar (to nye: n.reg.eigenskap og n.reg.hovud); fixturen prøver 14 (éin ekstra type per ny type i kapittelet). Kravet er uendra. */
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
    /* v9.1 4d (R34): i full køyring (500 kort, Node) gjeld samanlikninga uendra. I redusert køyring (180 kort, nettlesar) er begge tala metta av frekvensgrensa (11–12 meldingar), så eitt av tala kan vippe med ±1 utan at noko er feil. Då gjeld «minst like mange minus 1». Same oppførsel i uendra 4c2-kode. */
    sjekk(ut["framgang etter tidlegare feil"].mel + (N === 1 ? 0 : 1) >= ut["strevar med grunnleggjande rekning"].mel, "framgang gir minst like mange milepælar som strev" + (N === 1 ? "" : " (redusert køyring: toleranse 1, R34)"));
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
  { const m0 = T.maaloppnaaing([], 10); lik(m0.maal.length, 11, "11 mål etter 10. trinn"); lik(m0.repetisjon.length, L.maalFor(7).length, "samanleggbar repetisjon frå 7. trinn");
    sjekk(m0.maal.filter(m => m.vurderbar !== "nei").every(m => m.status === "Ikkje prøvd" && m.skaar === null), "«Ikkje prøvd» har aldri talskår (aldri låg måloppnåing)");
    { const k8 = L.KOPLING.find(m => m.id === "M10-08"), gv = k8.vurderbar; k8.vurderbar = "nei"; const m7 = T.maaloppnaaing([], 10).maal.find(m => m.id === "M10-08"); k8.vurderbar = gv; sjekk(m7.status === "Ikkje vurderbart i appen" && m7.skaar === null, "mål utan vurderbarheit får aldri talskår (mellombels mutasjon, v9.0 4a)"); }
    sjekk(m0.repetisjon.filter(m => m.vurderbar !== "nei").every(m => m.status === "Ikkje prøvd" && m.skaar === null) && m0.repetisjon.every(m => m.skaar === null), "repetisjon frå 7. trinn: kopla (PROMPT 5), utan svar «Ikkje prøvd» og inga talskår (v9.0 4a: mål som ikkje er dekte enno, er unnatekne frå «Ikkje prøvd»)");
    sjekk(m0.maal.every(m => L.KOMPETANSEMAAL.find(x => x.id === m.id).tekst === m.tekst), "måla er ordrett lik laereplan.js");
    const lite = [E(0, "13.1", 2), E(1, "13.1", 2)], ml = T.maaloppnaaing(lite, 10).maal.find(m => m.id === "M10-02"); sjekk(ml.status === "Lite grunnlag" && ml.skaar === null, "Lite grunnlag: ingen skår");
    let prev = -1, mono = true; for (let k = 0; k <= 10; k++) { const l = []; for (let i = 0; i < 10; i++) l.push(E(i, "13.1", i < k ? 2 : 0)); const m = T.maaloppnaaing(l, 10).maal.find(x => x.id === "M10-02"); const s = m.skaar == null ? 0 : m.skaar; if (s < prev - 1e-12) mono = false; prev = s; } sjekk(mono, "monotoni: fleire rette gir aldri lågare målskår");
    const go = []; for (let i = 0; i < 14; i++) go.push(E(i, "13.1", 2, { fmt: i % 2 ? "ft" : "mc" })); const mg = T.maaloppnaaing(go, 10).maal.find(m => m.id === "M10-02"); lik(mg.status, "Godt dokumentert", "Godt dokumentert"); sjekk(mg.spenn[0] <= mg.skaar && mg.skaar <= mg.spenn[1], "skår med spenn");
    const fe = []; for (let i = 0; i < 8; i++) fe.push(E(i, "13.1", 0)); lik(T.maaloppnaaing(fe, 10).maal.find(m => m.id === "M10-02").status, "Under utvikling", "Under utvikling");
    const pg = []; for (let i = 0; i < 8; i++) pg.push(E(i, "13.1", 2)); lik(T.maaloppnaaing(pg, 10).maal.find(m => m.id === "M10-02").status, "På god veg", "På god veg");
    const dl = []; for (let i = 0; i < 8; i++) dl.push(E(i, "14.5", 2)); const md = T.maaloppnaaing(dl, 10).maal.find(m => m.id === "M10-02"), mdD = T.maaloppnaaing(pg, 10).maal.find(m => m.id === "M10-02"); sjekk(md.typar.find(t => t.id === "14.5").vekt === C.KOMPETANSE.maal.delvis && mdD.typar.find(t => t.id === "13.1").vekt === C.KOMPETANSE.maal.direkte, "koplingsvekt direkte 1,0 og delvis 0,5");
    lik(T.maaloppnaaing(go, 10).maal.find(m => m.id === "M10-02").status, T.hentStatus("maal", "M10-02", go).status, "konsistens: måloppnåing og hentStatus gir same status");
    sjekk(m0.avgrensing === "Dette viser kva du har dokumentert i denne appen. Det er ikkje ei offisiell vurdering, og mange kompetansemål handlar om meir enn det appen kan måle.", "fast avgrensingstekst");
    lik([m0.samla.vurderbare, m0.samla.uprovd], [11, 11], "samla indikator (vurderbare og uprøvde) (v9.0 4a: 11 mål, alle vurderbare)"); }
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
    const HAND = { vekt: "1; 0,5; 0,6; 0,15", skaar: String(Math.round(1 / (1 + Math.pow(0.5, 1 / 5)) * 1e4) / 1e4).replace(".", ","), status: "Godt dokumentert", maal: "Ikkje prøvd", /* v9.0 4a: dømet viser M10-08, som no er delvis vurderbart */ gjette: "0,3333",
      adaptiv: "meistring 0,1, utfordring 0,35, kunnskapshol 0,25, nye 0,3", repetisjon: "Repeter snart", nokkel: "same nøkkel, ulik nøkkel", tips: "ingen tips", milepael: "ingen melding", streak: "aktiv dag", meistring: "r = 1; r = 0, vekt 0,5", trinn: "ja" /* v9.0 F1: 7. trinn er opna */, innsikt: "0 innsikter", namn: "«Åse Marie»", lagring: "6000", data: "0 svar" };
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
    sjekk(tom.forside.tittel === "Mattesveip – Status i matematikk, 10. trinn" && tom.forside.namn === "" && tom.samandrag.nokkeltal.mengd.svar === 0, "tom historikk gir gyldig rapport");
    sjekk(!("datoar" in T.rapportObjekt({ log: [], days: [], tests: [] }, { trinn: 7 }, 7, "2026-12-13", {})), "7. trinn: inga dato-seksjon");
    const stor = []; for (let i = 0; i < 6000; i++) stor.push(E(i % 60, T.typePool(10, {})[i % 200].id, i % 3 ? 2 : 0, { fmt: i % 2 ? "ft" : "mc", alt: 4 }));
    const a = performance.now(), R6 = T.rapportObjekt({ log: stor, days: [], tests: [] }, null, 10, "2027-01-05", {}), ms = performance.now() - a;
    R.maal("rapportobjekt med 6 000 loggpostar: " + ms.toFixed(0) + " ms"); sjekk(R6.samandrag.nokkeltal.mengd.svar === 6000 && ms < 5000, "6 000 loggpostar: gyldig rapport");
    const k6 = T.kunnskap({ log: stor, days: [], tests: [] }, 10, "2027-01-05"); lik(JSON.stringify(R6.samandrag.nokkeltal.treff), JSON.stringify(k6.treff), "same tal som Min kunnskap (éi datakjelde)"); }
}

// ===== MODUL: tests/t_prompt5.js (7. trinn: fixture for 10. trinn, trinnvariantar, kopling, trinnlogikk) =====
/* Steg 0 (v8.0): éin samla h32-hash per type over dei same 20 frøa (tidlegare 20 hashar per type). Kontrollert mot den gamle fixturen (0 avvik). */
const FIX10_P5 = {"1.1":"mio0l4nmahfy","1.2":"1h60rqbsdln3h","1.3":"k81eeym0frwk","1.4":"1ritmyb156j9u5","1.5":"1ue21wr1o6l2pd","1.6":"1pbiwwk17t3ja2","1.7":"117vufi1s0iwew","2.1":"14b4w7clp9num","2.2":"14neymff47h59","2.3":"1bw9a2qzkezb4","2.4":"2fpf491vrflgn","2.5":"5e59ww3b87m2","2.6":"3wsiaxur4zwz","2.7":"1isagud6ebfn3","p.tal.hovud":"4xdbbputuror","p.tal.neg":"16gepjxmoxv87","p.tal.rekkje":"1295f11nuofqf","p.tal.avrund":"1eq7q801hg2mp6","p.tal.prim":"1xq34r1cot613","p.tal.sff":"1dhigzx1bjoh3r","3.1":"j0jvoyjz3vzo","3.2":"10b6mat1g8f6y3","3.3":"1mtxna113oa0hb","3.4":"c49hyc1xl0gqm","3.5":"77oobf1p1175x","3.6":"5m0su6rsc38","3.8":"4gm58n25rtj5","4.1":"1hykjgj1wvnswl","4.2":"1bjg3sd12x745b","4.3":"4ypmuc5i695u","4.4":"1y4mipq15cihb0","4.5":"yor0j118ik74b","4.7":"1hexc2011oavra","4.8":"1fnlttyab6m6w","p.brok.pm":"go2tog1s7le7m","p.brok.gd":"17vwwh0o20ptq","p.brok.blanda":"1ksnp7leg4j5","p.brok.del":"1bvk2zaw7czl","p.brok.konv":"l441luyh86yc","5.1":"1tk723d1cbq9q3","5.2":"1idub3v12uz17t","5.3":"1bq1sj11me6t9j","5.4":"trt5h0m9zxhe","5.5":"gjdrj8vcfza2","5.6":"j4ou897qehbj","5.7":"x5zhjz1sab609","12.1":"xj43081vh2ieu","12.2":"1pkz4vh1ca9v93","12.3":"1ryvef5tb2ggn","12.4":"16tw7rd190zz8f","12.5":"11ojf161nzh1mc","12.6":"1p4nuqoome2p2","12.8":"h1yigxw9lmn3","p.pros.del":"1kgyazzrv98ct","p.pros.endring":"waia3c1ekctn2","p.oko.mva":"7ewakq1b12jdc","n.d2.prisvekst":"1sn2c07nkif25","p.pot.verdi":"1834s31mwopv5","p.pot.reglar":"1s1rmvuf76sa8","p.pot.std":"133rmfc1m2lslu","p.pot.stdrekn":"w6dpvkk1yzwu","p.pot.rot":"1vy1eox4vu4en","7.1":"13qji0k1vi9qfq","7.2":"5eu2kjuhgwul","7.3":"vbsy61jua2fv","7.4":"1jicwg2usp3e4","7.5":"152mkfpzc8f7v","7.6":"lciuv31o74er9","7.7":"17pfpvp1wgo8fj","7.8":"hkwpuc11raou2","13.1":"hkdzmr1aobgz5","13.2":"1w9ge1c110nhke","13.3":"1vfik2a19kinkc","13.4":"nveeeh1cpni0b","13.5":"comr7mtg290k","13.6":"1a5ulm61twjug0","13.8":"1rtsnzq10hhdo","p.alg.forenkle":"1c4oh911n0walr","p.alg.parentes":"md1yv31f05f71","p.alg.polyprod":"10da3jn1kqwrrt","p.alg.kvadset":"gvban81c7k6g6","p.alg.fakt":"m5a1hg13rzvsq","p.alg.innset":"h4eugo7nqud6","p.alg.formel":"111tjmy1q39d3c","p.alg.monster":"1023lrodl0o8i","8.1":"1gapgpj1h5tlwp","8.2":"1q5eo3x1si523f","8.3":"1ffictt13bui63","8.4":"vn5lxs1lvk4xq","8.5":"o2izazxf73zh","8.6":"worqpixma2jk","8.7":"gym9bv119adht","8.8":"knhz01955ww7","15.2":"1ypa97v19q8o0l","15.3":"8ttlsmir0h5s","p.likn.lin":"zeqqc6ob6zw4","p.likn.brok":"1p9n4kd9blezb","p.likn.ulik":"89csa4n2yswu","p.likn.kvadr":"b3g8b01unsvsi","p.likn.sett":"1482hqu18md7jk","p.likn.tekst":"1iw6zgw15rbdo2","p.likn.setttekst":"astpsy18swjbg","9.1":"mz3gzf1t3g2w9","9.2":"lzkw1ag4ojis","9.3":"1qyya5wr3geu2","9.4":"le7xp31m6g13t","9.5":"vtqjlmz4hn48","9.6":"y0dobr1rho9j9","9.7":"8vwaj61xlk3z8","p.funk.stig":"w8uv3j1kyyoex","p.funk.likning":"w5dy291xthty7","p.funk.tolke":"1jl3z3e4fwij4","p.funk.gjfart":"1jyajae1mwdbzs","p.funk.skjering":"1iq0sucb56mlq","n.funk.grafles":"19gqm9uff4lns","n.funk.grafuttrykk":"1qxmff879zv22","n.d2.abonnement":"15eys4m1uy3eec","6.1":"1ub0thn11r4b9x","6.2":"1ivf75m14whjhc","6.3":"1dx5kd350fr3l","6.4":"1y5tfvb1widn3x","6.5":"3j8cuux9ir9o","6.6":"1xl2pe0rel4ly","6.7":"lpzk3w150vrea","p.forh.del":"1tz91w01ieqi5u","p.forh.fart":"tow0531emrin9","p.forh.tempo":"a2b8y1pzufz7","p.forh.tettleik":"fjc4hkd8jawu","p.forh.blanding":"1xdzpinqmcxut","p.tal.tid":"14cereq1crsyl0","10.1":"zslleg2vua1u","10.2":"fvzna88hzelu","10.3":"gehi301xwgm0i","10.4":"176a50p1c2mjnf","10.5":"tz54dy78zwck","10.6":"2rjle8dt7d6e","10.7":"62k023eeo7jl","p.geo.vinkel":"ydz1n11mdhmjb","p.geo.areal":"1qc0bopghk3mf","p.geo.omkrins":"1nhiyq4yo0iea","p.geo.pyt":"fecfoo1trrdg6","p.geo.koord":"14nymk61g3pieg","n.geo.pytfig":"1tzfzvwwhbste","n.geo.lform":"ugj0o91bxl81j","n.geo.vinkelfig":"9nkxvg1w3nkne","14.1":"ttbb2ofa9fz2","14.2":"f0tlajlxf3x5","p.geo.formlik":"r3qnqnc5mbnp","p.geo.transform":"8lt0j31m3fmpt","n.d2.modell":"1vf7duv1g5f2e9","14.3":"1a3vh5g1km3fke","14.5":"1f9rx5o10welmy","14.7":"h9ursg1xqg7aq","14.8":"3rmq9gsz38j6","p.geo.volum":"l4d28919lie7r","p.geo.overflate":"16h8hf1s9aykp","p.geo.eining":"1176jxk16o5qbe","n.geo.sylfig":"n42cjxe7xhpf","n.d2.tank":"14k0tms6j1roq","11.1":"1qrsq4yw6w26o","11.2":"3k9bmbqddyyx","11.3":"qi6krz1xf92np","11.4":"15q9tki1cy6dw8","p.stat.sentral":"xzus1c1m69upe","p.stat.frekvens":"69vsaqtjtpqg","p.stat.manglande":"17x7ppq3egixs","p.stat.kvartil":"115wz51fc5wdz","p.stat.sektor":"4xvrxv1919eeh","n.stat.soyle":"1s3zvjl1mn4ctb","n.stat.sektorfig":"yy8e56zwecek","n.d2.snitt":"x6x6zg182i1ji","11.5":"1g1mkrkegvbdm","11.6":"tvdtfyrjnwuk","11.7":"qpds8c18e85fm","15.4":"1mcp0e11av5g73","15.5":"1e2ihrd1ola32z","15.6":"1eupep02nuzv2","15.8":"6tbrmwi2pxle","p.sanns.enkel":"kfrx619ibhhs","p.sanns.terningar":"1lshwsq132ptho","p.sanns.trekk":"1s5sjk41t4ifuy","p.sanns.komb":"1qix39w1rfam46","p.sanns.forventa":"1kmzski1n5ogak","16.1":"4u0bw7p10cfh","16.5":"1uxgcc01rwf20i","p.oko.rente":"gers7o1sylble","p.oko.lan":"3vu59ny7fdtt","p.oko.lonn":"k3mhlm1c42vmg","p.oko.valuta":"45e95pu9g4kj","p.oko.einingspris":"14y57w51ywzdxj","p.oko.budsjett":"g8fmxb3rf9nx","n.d2.lan":"v3v0n71sctak5","p.funk.kvadr":"8mrms2wdcdok","p.funk.eksp":"16d4e66jjb9ec","p.funk.vekstkalk":"mxzpoa144il98","p.funk.type":"1lxq79xjtbga7","p.funk.prop":"1vlhc1c1mxdpqa","n.funk.parabel":"yoa60aa388g","p.prog.var":"c1mndr13ubabx","p.prog.lokke":"1farrcol4loau","p.prog.while":"g0a066x137d8","p.prog.if":"1lmy44a1ielcco","p.prog.funk":"i4j0pf1r0hyvx","p.prog.liste":"hf292owjqpoi","n.pot.negeksp":"1guwzt21nsaqjs","n.pot.rotrekn":"cm65wb15x6p59","n.pot.stdsamanlikn":"17qslsd2hzif7","n.pot.stdtekst":"2yu8241afkau","n.pot.kubikkrot":"181kjdc1ee1slm","n.pot.potensbrok":"1czfqrt1pvdyyf","n.pot.prefiks":"ftzx4o1bxxg72","n.geo.formlikfig":"pm7gd672zav8","n.geo.skalafaktor":"1h7hwhf1mwy929","n.geo.kartareal":"1vg9flmt5lwz0","n.geo.modellvolum":"i304izqcescp","n.geo.likeformtrekant":"18551ns10b3l2y","n.geo.skyggefig":"v3trq1173iphn","n.geo.forstorring":"lqe75jtfoqo5","n.funk.samanlikn":"22vr461b98ifk","n.funk.eigenskap":"1sugnr2tbfoig","n.funk.tabelltype":"1frrsznmu9jh5","n.funk.eksptabell":"or4glj11c9id1","n.funk.modellval":"l1llte11x7rts","n.funk.modellgyldig":"12c37rolpzmtq","n.prog.feil":"meqb7y3k7nk","n.prog.simuler":"1c52rvs1tcsq8i","n.prog.algoritme":"1hha2az8rmtap","n.prog.vekst":"1t3ykmrnfl905","n.prog.rekkje":"q1v2hd1a52mrb","n.prog.nestla":"hv22lz4tf281","n.alg.arealpoly":"1x18sio1nbav3q","n.alg.polyfeil":"nv2myjld22jx","n.alg.kvadtal":"ozp04gtcz3b6","n.likn.settlag":"oepjf3mivg5","n.funk.endringtabell":"1flkeliwbbfao","n.oko.annuitet":"z8m1oc1t14dca","n.stat.trend":"1it4j5sowbfle","n.stat.modelldata":"1s9suyj1s7lbwp","n.s.polyareal":"p7vil61a0jb1c","n.s.funksamanlikn":"2egghgzsc3py","n.s.likningssett":"164yq5if1nrj","n.s.gjfart":"25o0zw1qyp40y","n.s.vekst":"1rfzx69228h4n","n.s.laan":"1scucnuxdxcp8","n.s.handel":"1pa31hmbwka2g","n.s.modell":"1la6tahggob2v","n.s.datasett":"lpwxod1he2d7j","n.s.program":"qnho5z16vfpnp","n.s.prosent":"i0da661ez8ohc","n.s.geometri":"xomlf11ck783","n.s.sannsyn":"1bvcs6fcvl5q5","n.s.statistikk":"1vuzfli6c9g8w","n.s.volum":"r9nq1vshzfmp","n.s.brok":"2ec86aa52kkc","n.s.likning":"1jbzzzg17pz7yy","n.s.pyt":"anc59a1mf9x6o","n.s.formlik":"2nhiep1p23a17","n.s.potens":"17y5swbzpyhj5","n.ulik.test":"19xl0bv1h9xzgt","n.ulik.tekst":"1bbnym6i73tqk","n.stat.velsentral":"18wn6li6aznys","n.stat.sorter":"xurpcv1b2mgzt","n.stat.framstilling":"etpzdn4jcjct","n.oko.overslag":"15onm611di364b","n.oko.vurder":"1u654anib19x9","n.oko.tilbod7":"19dx64kv95jzy","n.prog7.sum":"1lkkng7xihoa1","n.prog7.tel":"1l9aabz1cnw28h","n.prog7.storst":"hklr8i1j5poso","n.funk.brokfunk":"wlf7q31tokqm1","n.funk.omvendt":"1ed7o4t1pk7d8n","n.funk.brokgraf":"1rqdthjjjbq29","n.oko.avbetaling":"1ark244hrt8dy","n.oko.kreditt":"hyaff5ae3yqb","n.oko.konsekvens":"16wmm5tdkm4of","n.oko.prosjektplan":"p6q16f1siy4w1","n.oko.samanlikn":"18vxsl11fqptbb","n.oko.konklusjon":"bfyirx1qm8kfz"};
async function testarP5(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R);
  const FORBODE7 = /tentamen|eksamen|karakter|10\.\s?trinn/i;
  gruppe("P5 10. trinn er bit-for-bit uendra");
  { let av = []; M.OPPGAVETYPAR.filter(t => NYE_B.indexOf(t.id) < 0).forEach(t => { const h = []; for (let i = 0; i < 20; i++) { const o = M.lag(t.id, (i * 40503 + 977) >>> 0, 10); h.push(o ? M.h32(JSON.stringify(o)) : "null"); } const j = h.join(","); if (M.h32(j) + M.h32("x" + j) !== FIX10_P5[t.id]) av.push(t.id); });
    lik(av, [], "lag(id, frø, 10) for alle " + Object.keys(FIX10_P5).length + " typar (v9.1-delen, utan NYE_B) × 20 frø er lik fixturen frå v7.0");
    lik(Object.keys(FIX10_P5).length, M.OPPGAVETYPAR.length - 16, "fixturen dekkjer alle typar utanom dei 16 nye typane frå v9.2 B1 (NYE_B)"); }
  gruppe("P5-A læreplan og kopling for 7. trinn");
  { lik(L.maalFor(7).length, 11, "11 mål etter 7. trinn (MAT01-06 s. 12)"); sjekk(L.maalFor(7).every(m => /^M07-(0[1-9]|1[01])$/.test(m.id) && /kv1026/.test(m.kjelde)), "id og kjelde for måla");
    sjekk(L.maalFor(7).some(m => m.tekst === "bruke tal, tekst, teikning og konkret til å løyse ulikskapar og teste og forklare løysingar"), "M07-07 ordrett");
    lik(L.validerKopling(), [], "koplinga er gyldig for begge trinna"); lik(L.koplingTrinn(7).map(m => m.id), ["M07-01", "M07-02", "M07-03", "M07-04", "M07-05", "M07-06", "M07-07", "M07-08", "M07-09", "M07-10", "M07-11"], "alle 11 mål er med i koplinga");
    sjekk(L.koplingTrinn(7).every(m => m.oppgavetypar.every(t => L.TRINNKART[t.id].fraTrinn <= 7)), "fraTrinn ≤ etterTrinn for alle koplingar");
    sjekk(L.oppgavetyparFor(7).every(id => L.koplingFor(id, 7).length > 0), "kvar 7.-trinnstype er kopla til eit mål etter 7. trinn");
    sjekk(L.koplingFor("1.1").every(k => /^M10/.test(k.maal)) && L.koplingFor("1.1", 7).some(k => k.maal === "M07-03"), "koplingFor utan trinn gjeld 10. trinn (uendra)");
    lik(L.stotteFor("1.1"), L.STOTTE_KAPITTEL.h1, "støttetekst på 10. trinn uendra for typar som òg finst på 7. trinn");
    lik(L.trinnOpna(7), true, "7. trinn er opna (v9.0 F1)");
    const gml = L.LAEREPLAN_META.verifisert7; L.LAEREPLAN_META.verifisert7 = "delvis"; const o7 = L.trinnOpna(7); L.LAEREPLAN_META.verifisert7 = gml; lik(o7, false, "porten verkar framleis: utan verifisert7 = true er 7. trinn stengt");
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
        if (M.harTrinnvariant(id) && !M.validerSteg(o.steg, o.retting && o.retting.t === "choice" ? o.retting.oh[o.retting.k] : Array.isArray(o.fasit) ? o.fasit.join(",") : o.fasit)) { feil.push(id + ": løysingssteg"); break; } // v9.0 (2b): fleirvalstypar (choice) blir kontrollerte mot teksten i rett alternativ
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
  { const tal = s => { s = String(s).replace(/(\d+)\s<span class="ovf"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, "($1+($2)/($3))").replace(/<span class="ovf"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, "(($1)/($2))").replace(/<[^>]+>/g, "").replace(/%/g, "/100").replace(/\s/g, ""); return KJ.verdi(KJ.normaliser(s)); };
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
    const lv = { V1: 0, V2: 0, V3: 0 }, rad = [];
    L.oppgavetyparFor(7).forEach(id => { const s = new Set(); for (let i = 1; i <= 20000 && s.size < C.OPPGAVEBANK.nivaA; i++) { const o = M.lag(id, (i * 2654435761) >>> 0 || 1, 7); if (o) s.add(o.nokkel); }
      const n = s.size >= C.OPPGAVEBANK.nivaA ? "V1" : s.size >= C.OPPGAVEBANK.nivaB ? "V2" : "V3"; lv[n]++; rad.push(id + "=" + s.size + n); });
    const tot = lv.V1 + lv.V2 + lv.V3; R.maal("DOKUMENT: DEKNING 7. TRINN · " + tot + " typar · V1 " + lv.V1 + " (" + Math.round(100 * lv.V1 / tot) + " %), V2 " + lv.V2 + ", V3 " + lv.V3 + " · per kapittel " + L.kapittelFor(7).map(c => c.id + " " + c.typar.length).join(", ") + " · " + rad.join(" "));
    sjekk(tot >= C.TRINN.minTypar[7], "hardt minimum nådd (" + tot + ")"); R.maal("Mål for variasjonsklasse V1 på 7. trinn: " + Math.round(100 * C.OPPGAVEBANK.maalAndelA[7]) + " %. Oppnådd: " + Math.round(100 * lv.V1 / tot) + " %."); }
  if (node && !(typeof process !== "undefined" && process.env.P5_UTAN_SIM)) { gruppe("P5-B simulering 60 000 kort på 7. trinn (8 profilar)");
    const t0 = Date.now(), PROF = [0.95, 0.85, 0.7, 0.55, 0.4, 0.25, 0.6, 0.8], dup = [], tel = {}; let totalt = 0, lru = 0;
    const kap = {}; L.oppgavetyparFor(7).forEach(id => { const s = new Set(); for (let i = 1; i <= 6000 && s.size < 5000; i++) { const o = M.lag(id, (i * 2654435761) >>> 0 || 1, 7); if (o) s.add(o.nokkel); } kap[id] = s.size >= 5000 ? "V1" : s.size >= 1500 ? "V2" : "V3"; });
    PROF.forEach((pr, pi) => { const H = M.nyHistorikk(null), rng = lagRng(1000 + pi), logg = [], sett = new Set(), siste = [];
      for (let k = 0; k < 7500; k++) { const v = T.velType(logg.slice(-400), { trinn: 7, rng, okt: siste.slice(-6), iDag: "2026-12-13", utan: new Set() }); if (!v) { dup.push("ingen type"); break; }
        const r = M.nyOppgave(H, v.id, 7, { rng, begrensa: k - (H._lru || -1e9) >= 500 }); if (!r) continue; if (r.kjelde === "lru") { H._lru = k; lru++; }
        const o = r.oppgave; if (r.kjelde === "ny" && sett.has(o.nokkel) && kap[v.id] !== "V3") dup.push(v.id); sett.add(o.nokkel); M.registrer(H, o);
        logg.push({ t: Date.UTC(2026, 9, 1) + k * 6e4, g: v.id, c: L.kapittelAv(v.id), r: rng() < pr ? 2 : 0, fmt: "mc", alt: 4, k: 7 }); siste.push(v.id); tel[v.id] = (tel[v.id] || 0) + 1; totalt++; } });
    const maks = Math.max(...Object.values(tel)), ms = Date.now() - t0;
    R.maal("simulering 7. trinn: " + totalt + " kort, " + Object.keys(tel).length + " typar i bruk, største del " + (100 * maks / totalt).toFixed(1) + " %, LRU " + lru + ", " + Math.round(ms / 1000) + " s");
    lik(dup.slice(0, 3), [], "ingen eksakte gjentakingar for A- og B-typar i " + totalt + " kort"); sjekk(maks / totalt < 0.1, "ingen type dominerer (største del " + (100 * maks / totalt).toFixed(1) + " %)"); sjekk(totalt >= 59000, "60 000 kort gjennomførte (" + totalt + ")"); }
  gruppe("P5-C trinnlogikk (v8.0: tentamen, eksamen, datoar og karakter finst ikkje på noko trinn)");
  { const p7 = { trinn: 7, tentamen: [{ id: "a", type: "haust", dato: "2027-01-05" }], eksamen: "2027-06-02" };
    sjekk(!("nesteDato" in T) && !("lagTentamen" in T) && !("karakterestimat" in T) && !("erTilgjengeleg" in L), "A1: dato-, prøve- og karakterfunksjonane finst ikkje (gjeld begge trinn)");
    sjekk(T.typePool(7, {}).every(t => L.TRINNKART[t.id].fraTrinn <= 7) && T.typePool(7, {}).length === L.oppgavetyparFor(7).filter(id => !M.TYPE[id].samansett).length, "typepool på 7. trinn: berre 7.-trinnstypar");
    const mo = T.maaloppnaaing([], 7); sjekk(mo.maal.length === L.maalFor(7).length && mo.maal.length === 11 && mo.repetisjon.length === 0 && mo.maal.every(m => (m.vurderbar === "nei" || m.status === "Ikkje prøvd") && m.skaar === null), "måloppnåing på 7. trinn: 11 mål, ingen repetisjonsdel, ingen skår utan svar");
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
/* v9.1 (4c2, R28): «kladd» er forbode i elevvendt tekst (v8.0 A3), bortsett frå dei eksplisitte kladdtype-strengane i A7 og B3 (Oppgåver som krev kladd, Øv med kladd, Krev kladd, kladdeark-infoteksten, kladdtypar/kladdefrie i forklaringar og interne klassenamn). «Kladd»-knapp, «Eg treng kladd», «kladd-markeringar» og «kladd anbefalt» er framleis forbodne. */
export const KLADD_4C2_OK = /Oppgåver som krev kladd|Øv med kladd|[Kk]rev kladd|kladdeark|kladdtyp\w*|kladdefri\w*|kladd-gruppe|kladdinfo|kladdmerke|kladdrad|ov-kladd|data-kladd|ingen digital kladd|: kladd$/gi;
export const stripKladd4c2 = x => String(x).replace(KLADD_4C2_OK, " ");
export function a3Treff(lesFil) {
  const lit = src => [...src.matchAll(/"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map(m => m[1] ?? m[2]);
  const kutt = (src, a, b) => { const i = src.indexOf(a); if (i < 0) return src; const j = src.indexOf(b, i + a.length); return src.slice(0, i) + src.slice(j < 0 ? src.length : j); };
  const treff = [];
  for (const f of ["js/ui.js", "js/tekst.js", "js/tilstand.js", "js/lareplan.js", "js/config.js", "js/main.js", "js/motor.js"]) {
    let s = lesFil(f);
    if (f === "js/tekst.js") { s = kutt(s, "export const VILKAAR = [", "/** Kort utgåve (J5)"); s = kutt(s, "export const VILKAAR_KORT", "export const VILKAAR_TITTEL"); s = kutt(s, "export const NOTICE = `", "// ===== SLUTT MODUL: js/content/juridisk-tekst.js"); }
    if (f === "js/lareplan.js") s = kutt(s, "const META = {", "return {META};");
    lit(s).filter(x => !/^[a-z][A-Za-z0-9]*$/.test(x) && FORBODNE_V8.test(stripKladd4c2(x))).forEach(x => treff.push(f + ": " + x.slice(0, 100)));
  }
  const html = lesFil("index.html").replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<script[\s\S]*?<\/script>/g, "");
  const synleg = html.replace(/<[^>]+>/g, " ") + " " + [...html.matchAll(/aria-label="([^"]*)"/g)].map(m => m[1]).join(" ");
  if (FORBODNE_V8.test(stripKladd4c2(synleg))) treff.push("index.html: " + stripKladd4c2(synleg).match(FORBODNE_V8)[0]);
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
  sjekk(["Kladd", "Eg treng kladd til denne", "kladd anbefalt", "Utan kladd", "Eigenvurderingar og kladd-markeringar", "Digitalt kladd"].every(x => FORBODNE_V8.test(stripKladd4c2(x))) && ["Oppgåver som krev kladd", "Øv med kladd", "Krev kladd", "Denne oppgåva kan krevje kladdeark. Bruk papir og blyant til mellomrekning.", "Kladdtypar blir aldri valde i Sveip"].every(x => !FORBODNE_V8.test(stripKladd4c2(x))), "R28: kladd-søket fangar framleis kladd-knapp, «Eg treng kladd», «kladd anbefalt» og kladdfilter, og lèt berre dei fire kladdtype-strengane frå A7/B3 vere");
  const ui = les("js/ui.js");
  sjekk(!/startProve|proveSkjerm|ovingsarkSkjerm|motProveFull|oppdaterDagsmaal|id: "dagsmaal"|kladdSkjerm|kladdArk|getContext|<canvas/.test(ui), "A1: skjermane prove, motprove og ovingsark, det digitale kladdearket (kladdSkjerm, kladdArk, canvas) og dagsmålsvisinga er fjerna frå ui.js (R29: «kladdeark» er no lov som tekst i infoteksten for kladdtypar; digitalt kladdeark er framleis forbode)");
  sjekk(/function stegListe\(u\) \{ return \[2, 3, 5\]; \}/.test(ui), "A1: velkomsten har stega [2, 3, 5] for begge trinn");
  sjekk(!/vis-nedteljing|Fjern alle datoar/.test(ui), "A1: brytaren «Vis nedteljing og plan» og «Fjern alle datoar» er fjerna");
}


// ===== MODUL: tests/t_v8bc.js (v8.0 B namnebyte og vilkår, C1 streak, C2 meistringsfangst) =====
const GAMALT_NAMN = "Matematikk som " + "gir meining"; // sett saman, så søket ikkje treffer seg sjølv
async function testarV8BC(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R);
  gruppe("B namnebyte og vilkår (v8.0)");
  lik([C.JURIDISK.versjon, C.JURIDISK.tekstVersjon], ["9.2", "4"], "JURIDISK.versjon 9.2 (v9.2) og tekstVersjon 4 (v9.2 B1: kjeldeformuleringa om kompetansemåla er endra; 3 i v9.1)");
  lik(X.STANDARD_RETTSHAVAR, "Utviklaren av Mattesveip", "standard rettshavar");
  { const v = X.vilkaarSomTekst(C.JURIDISK, L.LAEREPLAN_META);
    sjekk(/^Mattesveip er fri programvare\./.test(X.VILKAAR[0].p[0]) && /^Mattesveip er fri programvare/.test(X.VILKAAR_KORT) && /^Mattesveip – merknad/.test(X.NOTICE), "vilkår, kort utgåve og NOTICE bruker namnet Mattesveip");
    sjekk(!/karakter|tentamen|øvingsplan|førebuing|nedteljing|dagsmål|kladd|øvingsark/i.test(v + X.VILKAAR_KORT + X.NOTICE), "vilkåra nemner ikkje karakterestimat, tentamen, øvingsplanar eller førebuingsstatus");
    const utanKjeldeliste = (v + X.NOTICE).replace(/eksamenssett, prøver, /g, "").replace(/eksamenssett, /g, ""); sjekk(!/eksamen|prøver?\b/i.test(utanKjeldeliste), "«eksamen» og «prøver» står berre i lista over kjelder oppgåvene ikkje er henta frå");
    sjekk(v.indexOf("Gjeldande versjon av teksten: 4. Appversjon: 9.2.") >= 0, "vilkåra viser tekstversjon 4 og appversjon 9.2 (v9.2 B1: kjeldeformuleringa er endra)");
    { /* v9.1 4d (B3, ny kontroll): kjeldeformuleringa om kompetansemåla er sann – ingen «siterte ordrett», og omsetjinga til nynorsk er nemnd */
      const alt = v + "\n" + X.VILKAAR_KORT + "\n" + X.NOTICE;
      sjekk(!/siterte|sitert|ordrett og med kjelde|quoted verbatim|verbatim/i.test(alt), "B3 (4d): vilkår, kort utgåve og NOTICE seier ikkje at kompetansemåla er «siterte ordrett»");
      sjekk(/kompetansemåla er henta frå læreplanen i matematikk \(MAT01-06\)/i.test(v) && /Nokre mål står slik dei er publiserte på udir\.no, andre er omsette til nynorsk frå den offisielle bokmålsomsetjinga/.test(v) && /Appen kan berre dokumentere dei delane av måla som kan øvast i ein app\./.test(v), "B3 (4d, v9.2 B1): vilkåra seier at måla er henta frå MAT01-06, at nokre står som publisert og andre er omsette, og at appen berre kan dokumentere dei delane som kan øvast");
      sjekk(/Kompetansemåla er henta frå læreplanen\. Nokre står slik dei er publiserte på udir\.no, andre er omsette til nynorsk/.test(X.VILKAAR_KORT) && /kompetansemåla er henta frå læreplanen i matematikk \(MAT01-06\)/.test(X.NOTICE) && /Nokre mål står slik dei er publiserte på udir\.no, andre er omsette til\s+nynorsk frå den offisielle bokmålsomsetjinga/.test(X.NOTICE) && /translated into Nynorsk/.test(X.NOTICE) && /published as written on udir\.no/.test(X.NOTICE), "B3 (4d, v9.2 B1): kort utgåve og NOTICE (norsk og engelsk) har same formulering");
      const nn = L.KOMPETANSEMAAL.filter(m => m.opphav === "oms").length; sjekk(nn > 0 && nn < L.KOMPETANSEMAAL.length && L.KOMPETANSEMAAL.some(m => m.opphav === "udir-nn"), "B3 (4d, v9.2 B1): formuleringa om at nokre mål står som publisert og andre er omsette er nødvendig – " + nn + " av " + L.KOMPETANSEMAAL.length + " mål har opphav «oms»"); }
    sjekk(v.indexOf("Vurderingar, status og måloppnåing er interne indikatorar frå appen.") >= 0 && v.indexOf("vurderingar, anbefalingar eller andre resultat") >= 0, "opplistingane er utan karakterestimat, øvingsplanar og førebuingsstatus");
    sjekk(v.indexOf("Appen er ikkje utvikla, godkjend eller støtta av Utdanningsdirektoratet, skular, kommunar eller andre offentlege organ.\n") >= 0, "Læreplanen: setninga om tentamen og eksamen som øvingsformat er fjerna");
    lik(X.lisensTekst({ aar: "2026", rettshavar: "" }).split("\n")[1], "Copyright (c) 2026 Utviklaren av Mattesveip", "LICENSE-linja får nytt standardnamn"); }
  lik(T.rapportObjekt({ log: [], days: [], tests: [] }, null, 10, "2026-12-13", {}).forside.tittel, "Mattesveip – Status i matematikk, 10. trinn", "rapportforside (v9.0 B3: med trinn)");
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
    sjekk(/const APPTITTEL = "Mattesveip", SVEIP = "Sveip";/.test(ui) && /\["sveip", SVEIP, ikon\.sveip\]/.test(ui) && /document\.title = APPTITTEL;/.test(ui) && /topp\(APPTITTEL, \{ stor: false, rekkje: true(, trinnmerke: true)? \}\)/.test(ui), "ui.js: appnamn, fana «Sveip» i HOVUD, fast tittel og h1 på Heim (v9.0 B2: med trinnmerke)");
    sjekk(/T\.utskriftTittel\(trinn\(\)\)/.test(ui) && T.utskriftTittel(7) === "Mattesveip – status – 7. trinn", "utskriftstittel «Mattesveip – status – N. trinn» (v9.0 B3: med trinn, utan namn)");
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
    sjekk(/rekkje: O\.modus === "mattesveip"/.test(ui) && /T\.rekkjeVising\(A\.S, A\.S\.vis, trinn\(\)\)/.test(ui) && /lagre\(\); oppdaterRekkje\(\);/.test(ui), "streaken blir vist på Heim og i topplinja i Sveip, og oppdatert etter kvart svar");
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
    const m = T.maaloppnaaing(lg, 10).maal.find(x => x.id === "M10-02"); lik([m.n, m.hjelp, m.fritekst], [7, 4, 6], "måloppnåing: delen svar med hint eller løysing er del av grunnlaget");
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

// ===== MODUL: tests/t_v9a.js (v9.0 økt 1a: AK3–AK6, AK9-referanse, AK10 og statiske testar) =====
/* Steg 0 (v9.0 1a): referanse for AK9 målt på uendra v8.0 (main) 15.12.2026. Per type i 10.-poolen: sha256 (16 hex) over 50 frø av
 * motor.lag(id, frø, 10) [spørsmål, uttrykk, svar, fasit, retting, figur, tabell, kode, delspørsmål, nøkkel] og fleirval (alternativ, rett).
 * «sekvens»: 3 × 300 kort med velType + nyOppgave på 10. trinn med fast frø (rekkjefølgje per frø). */
const HASH10_V80 = {"typar": 258, "samla": "cc3d60515141dd6b", "sekvens": "51296e44015fa8fe", "per": {"1.1": "8c52c064b4936c67", "1.2": "12894b2e58236f3e", "1.3": "409e26bbab68f7d9", "1.4": "48fa9d7cc612dc25", "1.5": "1d46ca211c41a2f7", "1.6": "f3f91a44344a4e76", "1.7": "425bb2af56fd3c04", "10.1": "afded1ccbf2cf51a", "10.2": "928e6c0159aba3f9", "10.3": "c099d16659646a3b", "10.4": "1335a6b68d7e21ae", "10.5": "8d7e63a1f12e868e", "10.6": "e113aa3248bb4f5a", "10.7": "23585db66afcb3fe", "11.1": "903ee32719fab790", "11.2": "0360ffb454ce7164", "11.3": "019f7287d8c9fd27", "11.4": "327be3d3802c71ce", "11.5": "815bc0de0dcbcf78", "11.6": "97d60b54504a8fe7", "11.7": "f92d3d85e5f9f588", "12.1": "022c08538d1af78f", "12.2": "9a86a4e380703911", "12.3": "1e307f4734fa6ad6", "12.4": "61f6285dc885aec9", "12.5": "31e0d0a99de97374", "12.6": "f5762d96f04cf5fe", "12.8": "e75f71086bdbf03a", "13.1": "ede06cb57fd515de", "13.2": "90b0d12225bd53a3", "13.3": "25e05006bc2811e3", "13.4": "f685983c35d72a3d", "13.5": "069174bbe80a3b93", "13.6": "473f6ecc603942b4", "13.8": "fee35762aed518d3", "14.1": "35cf5990e38d3aba", "14.2": "78c1bf3cba52590b", "14.3": "6d7e4fdb38dd36cc", "14.5": "e121f4a296fd7066", "14.7": "6a0cb8a9a6ee681f", "14.8": "6f5bf9781092464b", "15.2": "65d064b53a8438ec", "15.3": "b430cfdde94add69", "15.4": "4779ed15304307cf", "15.5": "703afac15f31bc9c", "15.6": "e00b13b0e0e11e8a", "15.8": "0e7304b96c1a64ce", "16.1": "4b6e4696bfcbd444", "16.5": "5df0a4364cebb11e", "2.1": "b4dd165766dfddf5", "2.2": "9302c482ba7c9c3f", "2.3": "ebe009fac3125112", "2.4": "d6c24d6828777716", "2.5": "a8d969ccc807bfcd", "2.6": "2bfdbfeab3a1985a", "2.7": "ebf313a94181bcc9", "3.1": "9930d0d57806cd92", "3.2": "694b771f1616de2d", "3.3": "f3644476521986af", "3.4": "86d312afdbadc1dd", "3.5": "88745b27e1f63da9", "3.6": "754d2fd508418c09", "3.8": "6cb279f9636043ff", "4.1": "c2bce5eb8aac68ea", "4.2": "8517c2eb989d27c3", "4.3": "83c4d4d64615a5cd", "4.4": "45d6843ceeed3d65", "4.5": "9549466a44c80d59", "4.7": "e0a16732e5422a41", "4.8": "6b3f92d769661d14", "5.1": "8a9faa0f904ada95", "5.2": "14a79824497fc9c1", "5.3": "5da84a9b0b0c281c", "5.4": "753e7089741f20b2", "5.5": "f9aece1cd0c40d17", "5.6": "51713c47dd45598d", "5.7": "d558d31f928e405a", "6.1": "5ad3209653d05eb5", "6.2": "199cb85f14290f60", "6.3": "797eb5b56a902732", "6.4": "533cf524a76244a2", "6.5": "1ec13326a97da1f8", "6.6": "550083e07675ba22", "6.7": "287e1baa82de8fe4", "7.1": "0f8df862797c5eca", "7.2": "e01f9bfc6d962a34", "7.3": "16f41935874aefc3", "7.4": "5b53256b4a324d39", "7.5": "d0aeb3bf3aaeccd3", "7.6": "a61755c56ba4c32f", "7.7": "3483b250a3e51c52", "7.8": "57af7fd5b88712d5", "8.1": "e735082d89ccfdf7", "8.2": "bb8906486da9c530", "8.3": "2ed45b66a6b0e12b", "8.4": "b62459e4fcfd6657", "8.5": "fb88d50ccd363db1", "8.6": "080b10ef00645d52", "8.7": "fe1bfd650922c28d", "8.8": "ee2063df8bf5292b", "9.1": "00480700f8d30872", "9.2": "3b65979ebd61a5c0", "9.3": "4976cdae6f91552e", "9.4": "2f6efe87be24bcf5", "9.5": "696b3bd2731210bd", "9.6": "90ac36afa30b8414", "9.7": "026216629269f758", "n.alg.arealpoly": "89f53d8ff02124cd", "n.alg.kvadtal": "1e96ac34e8b99562", "n.alg.polyfeil": "0ec37335a9890b6c", "n.d2.abonnement": "fe86e6c033fea85a", "n.d2.lan": "41da2ca781b8a1b2", "n.d2.modell": "ac0ba81cf9dc8f64", "n.d2.prisvekst": "b4b293b5c67c415c", "n.d2.snitt": "49efce893a0ab802", "n.d2.tank": "630e3d77ef887071", "n.funk.eigenskap": "5b7a71eabe9e5904", "n.funk.eksptabell": "5591eec54518c685", "n.funk.endringtabell": "8d172221e1fdeca8", "n.funk.grafles": "1e64c760201017a5", "n.funk.grafuttrykk": "47e3210e90fe611d", "n.funk.modellgyldig": "4552a3e401170e63", "n.funk.modellval": "d7651ecf92b10fd5", "n.funk.parabel": "3866c5c839325670", "n.funk.samanlikn": "1819f81dd59f0ea4", "n.funk.tabelltype": "0bc609a0d7a95b83", "n.geo.formlikfig": "41c71e076b221c6e", "n.geo.forstorring": "3be0086a8ff931c5", "n.geo.kartareal": "0d82b7ec3dd55963", "n.geo.lform": "230b4a77e8acb774", "n.geo.likeformtrekant": "17e68c9431d9dc5e", "n.geo.modellvolum": "ed54981c2251f643", "n.geo.pytfig": "fffacc87513cf15b", "n.geo.skalafaktor": "205f57c5fde250a6", "n.geo.skyggefig": "c9f3bb259561ae4f", "n.geo.sylfig": "ea4a1c27f4ff291f", "n.geo.vinkelfig": "1cfddf34f54c8ff4", "n.likn.settlag": "81e6de43d931c4ad", "n.oko.annuitet": "4184da085203a534", "n.pot.kubikkrot": "54a445080b4a9a6c", "n.pot.negeksp": "607bd82f52c34a66", "n.pot.potensbrok": "8355f5a0caf54bc3", "n.pot.prefiks": "f841aca346dd380c", "n.pot.rotrekn": "a8aff73271aedeea", "n.pot.stdsamanlikn": "3e742eccb8773b29", "n.pot.stdtekst": "ee64ef018d6ea34a", "n.prog.algoritme": "d54c3e915c5a4a1d", "n.prog.feil": "30739c09afe00267", "n.prog.nestla": "8ab51f2ebb64e6cf", "n.prog.rekkje": "9c89f30957589aed", "n.prog.simuler": "f0c97c4b59534d48", "n.prog.vekst": "ce894a5afccdc558", "n.s.brok": "c429f51bf686d38f", "n.s.datasett": "07cfb760a014db63", "n.s.formlik": "7e3054278d738428", "n.s.funksamanlikn": "c0577819c005b28f", "n.s.geometri": "d5438e9bb2c2af03", "n.s.gjfart": "b0fdf4b48463a1be", "n.s.handel": "73e9e194537ee12c", "n.s.laan": "f25493dfa4fbba29", "n.s.likning": "e7e4c14036f68985", "n.s.likningssett": "f17965ce173694c9", "n.s.modell": "d38646f9a41d1c5e", "n.s.polyareal": "0b3266c3ea555f86", "n.s.potens": "2a24994faddbeac1", "n.s.program": "7c38c9833807cf20", "n.s.prosent": "66b610c446d49a15", "n.s.pyt": "b649696b7714f067", "n.s.sannsyn": "364c2d31a1177be2", "n.s.statistikk": "a0d1d20b404102c3", "n.s.vekst": "af13e708481e46dd", "n.s.volum": "d2b582f814fd9edf", "n.stat.modelldata": "df0020829bb8b8ee", "n.stat.sektorfig": "156884d53d5665d8", "n.stat.soyle": "d634915bbe149b21", "n.stat.trend": "24267e1350ac6e27", "p.alg.fakt": "365e2ed79bdca3f5", "p.alg.forenkle": "3be08bd77d8e88ea", "p.alg.formel": "cef8bf711fb9827b", "p.alg.innset": "edd0b80bb18090dc", "p.alg.kvadset": "f67528b86ba47086", "p.alg.monster": "43ce9d0cca05a50d", "p.alg.parentes": "ed294c8225c0114f", "p.alg.polyprod": "f79d90c33ce05cd8", "p.brok.blanda": "aa6616790298198c", "p.brok.del": "dd9f1260261fd7ca", "p.brok.gd": "62295634d1203b3a", "p.brok.konv": "ad8c983ca60f86de", "p.brok.pm": "31b77bf5501e21be", "p.forh.blanding": "968f1017e95c1bd0", "p.forh.del": "5d9561b55c37ce59", "p.forh.fart": "ff17f2dd60c39d31", "p.forh.tempo": "5379cda79cdbb264", "p.forh.tettleik": "cb0c1bff735cd2bc", "p.funk.eksp": "72e78c5fa8deaf7c", "p.funk.gjfart": "16788e2fe6df493e", "p.funk.kvadr": "ec273a8927bf9735", "p.funk.likning": "30603dd52481a501", "p.funk.prop": "cc1c3dc3d7b15357", "p.funk.skjering": "9820d560ef8da171", "p.funk.stig": "470c04fb5695e39c", "p.funk.tolke": "a48ba37767c50e0e", "p.funk.type": "00359e7549bb87d2", "p.funk.vekstkalk": "ed9df3dc66819971", "p.geo.areal": "ad2433cbaa9cc242", "p.geo.eining": "465915b39c18d389", "p.geo.formlik": "a769dac72eea57b9", "p.geo.koord": "0c9d72bb8caeabff", "p.geo.omkrins": "dfbc1fddf39d5de4", "p.geo.overflate": "d21990fc84ddfafd", "p.geo.pyt": "34aaa4466cbdb759", "p.geo.transform": "28340342f19fff58", "p.geo.vinkel": "a4d42e53abbecbbb", "p.geo.volum": "8d527c6ff1f48fde", "p.likn.brok": "7ee82ed865cb00a6", "p.likn.kvadr": "ac2f2a87ad6b6151", "p.likn.lin": "442c0d0f435f9ace", "p.likn.sett": "1f6d0f5697b86722", "p.likn.setttekst": "f5b8b4a8f07be6e5", "p.likn.tekst": "511c9efddb7740c1", "p.likn.ulik": "18daf7403a226a12", "p.oko.budsjett": "dfccd6d1464707db", "p.oko.einingspris": "e954cbef030cd46e", "p.oko.lan": "4e9ad8f99fd0b444", "p.oko.lonn": "28f97611dfce3fd2", "p.oko.mva": "3b7fc5fe4beca952", "p.oko.rente": "1902f0cd1b2814cc", "p.oko.valuta": "dc03befbc9428e05", "p.pot.reglar": "51f1372c88230005", "p.pot.rot": "dcdd2c65fbcee9c3", "p.pot.std": "205c1f319d6e837f", "p.pot.stdrekn": "da67d822ef46a663", "p.pot.verdi": "ca117f1580391d52", "p.prog.funk": "a9706546eac3b61b", "p.prog.if": "e3a58ed449f9be58", "p.prog.liste": "0067c67618d4c658", "p.prog.lokke": "6cc6bc6ac047ba39", "p.prog.var": "07677e1f7c76539b", "p.prog.while": "f86a25af07644650", "p.pros.del": "ed117148dde91c88", "p.pros.endring": "2f2d751adb7f4264", "p.sanns.enkel": "de64d06a2a209636", "p.sanns.forventa": "cd203c2a86254fd5", "p.sanns.komb": "e8b6394b8e3f7116", "p.sanns.terningar": "4b35ea134ef2f763", "p.sanns.trekk": "f508ed72fb000eea", "p.stat.frekvens": "5b47e5d04f0ec720", "p.stat.kvartil": "f2dd50d36118a18c", "p.stat.manglande": "b51c25b9290d2eec", "p.stat.sektor": "edf1bc69b3652886", "p.stat.sentral": "ca0e2f7cf1f0b6d7", "p.tal.avrund": "48caf661a0f18319", "p.tal.hovud": "82010d6a1e0d3f72", "p.tal.neg": "465df28a9aec3899", "p.tal.prim": "18809c8816f164ea", "p.tal.rekkje": "8f97ca6411782667", "p.tal.sff": "ea5beefd2e130f3a", "p.tal.tid": "c3138ea18b9d24ee"}};
/** v9.1 (4b1, R16): referansen HASH10_V80 gjeld dei 258 typane som fanst i v8.0. Typar som er lagde til sidan (n.ulik.*, n.stat.velsentral, n.stat.sorter, n.stat.framstilling)
 *  blir mellombels tekne ut av poolen medan hashen blir rekna, slik at både enkelttypane og utvalsrekkjefølgja for dei opphavlege typane blir samanlikna med v8.0 uendra.
 *  Dei nye typane har eigne referansehashar (HASH_NYE_4B1 og FIX10_P5). */
async function hash10(node) {
  if (!node) return null;
  const { createHash } = await import("node:crypto"), sha = x => createHash("sha256").update(x).digest("hex");
  const NYE = L.oppgavetyparFor(10).filter(id => !(id in HASH10_V80.per)), gmlTrinn = NYE.map(id => L.TRINNKART[id].fraTrinn);
  NYE.forEach(id => { L.TRINNKART[id].fraTrinn = 99; });
  try { return hash10Maskert(createHash, sha); } finally { NYE.forEach((id, i) => { L.TRINNKART[id].fraTrinn = gmlTrinn[i]; }); }
}
function hash10Maskert(createHash, sha) {
  const FRO = Array.from({ length: 50 }, (_, i) => 1 + i * 7919), ids = L.oppgavetyparFor(10).filter(id => M.TYPE[id]).sort(), per = {};
  for (const id of ids) { const h = createHash("sha256");
    for (const f of FRO) { const o = M.lag(id, f, 10); const a = o ? [o.sporsmal, o.uttrykk, o.svar, o.fasit, o.retting, o.figur, o.tabell, o.kode, o.delsporsmal, o.nokkel] : null;
      let fv = null; if (o) { const v = M.fleirval(o, lagRng(f)); fv = v ? [v.alternativ, v.k] : null; } h.update(sha(JSON.stringify([a, fv]))); }
    per[id] = h.digest("hex").slice(0, 16); }
  const seq = createHash("sha256");
  for (const s of [11, 12345, 999]) { const rng = lagRng(s), H = M.nyHistorikk(null), okt = [];
    for (let i = 0; i < 300; i++) { const v = T.velType([], { trinn: 10, rng, okt: okt.slice(-6), iDag: "2026-12-15" }); if (!v) { seq.update("null"); continue; }
      const r = M.nyOppgave(H, v.id, 10, { rng }); if (!r) { seq.update("x" + v.id); continue; } M.registrer(H, r.oppgave); okt.push(v.id); seq.update(v.id + "|" + r.oppgave.nokkel + ";"); } }
  return { typar: ids.length, samla: sha(ids.map(id => id + ":" + per[id]).join("|")).slice(0, 16), sekvens: seq.digest("hex").slice(0, 16), per };
}
async function testarV9A(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R);
  const D = "2026-12-15", klon = x => JSON.parse(JSON.stringify(x));
  const lagLagerFra = fx => { const lg = mockLager(); Object.keys(fx).forEach(k => lg.setItem(k, fx[k])); return lg; };
  const ts = (mnd, d, h, mi) => new Date(2026, mnd, d, h, mi || 0).getTime();
  const post = (k, t, g, r, x) => Object.assign({ t, g: g || "1.1", c: L.kapittelAv(g || "1.1"), r: r == null ? 2 : r, fmt: "mc", alt: 4, k }, x || {});
  const utanRev = x => { const o = JSON.parse(x); delete o.rev; return JSON.stringify(o); };
  // Bilete av lagra tilstand (AK3): felles (S utan rev/trinn/logg, profil utan sistEndra/trinn), heile loggen, og per trinn: S.trinn[k], logg filtrert på k og repetisjonsminnet.
  const bilete = lg => { const S = JSON.parse(lg.getItem(T.NOKKEL)), p = JSON.parse(lg.getItem(T.NOKKEL_PROFIL)), f = Object.assign({}, S), pp = Object.assign({}, p);
    delete f.rev; delete f.trinn; delete f.log; delete pp.sistEndra; delete pp.trinn;
    return { felles: { S: f, p: pp, log: S.log }, per: { 7: { t: S.trinn["7"], log: T.loggFor(S, 7), sett: T.lesSett(lg, 7) }, 10: { t: S.trinn["10"], log: T.loggFor(S, 10), sett: T.lesSett(lg, 10) } } }; };
  const lagBegge = () => { const lg = mockLager(); T.fullforVelkomst(lg, { namn: "", trinn: 10 }, D);
    const S = T.migrerV7({}, { trinn: 10 });
    for (let i = 0; i < 6; i++) { S.log.push(post(10, ts(11, 10, 9, i), "3.1", i % 3 ? 2 : 0)); S.log.push(post(7, ts(11, 11, 9, i), "1.1", i % 2 ? 2 : 0, { f: "brok" })); }
    S.log.push(post("ukjend", ts(11, 9, 9), "5.3", 0)); S.log.sort((a, b) => a.t - b.t);
    T.oppdaterAktivDag(S, "2026-12-10", 10); T.oppdaterAktivDag(S, "2026-12-11", 7);
    T.trinnTilstand(S, 7).feilSkjult = { "1.1": ts(11, 11, 8) }; T.trinnTilstand(S, 10).milepael.status = { h2: 2 }; T.trinnTilstand(S, 7).milepael.status = { h1: 3 };
    T.lagreV7(lg, S); T.skrivSett(lg, 10, { v: 2, h: { "3.1": ["a1"] }, n: 1, sist: { a1: 1 } }); T.skrivSett(lg, 7, { v: 2, h: { "1.1": ["b2"] }, n: 1, sist: { b2: 1 } }); return lg; };

  gruppe("v9.0 A1 aktivtTrinn og loggpostar");
  lik([T.aktivtTrinn({ trinn: 7 }), T.aktivtTrinn({ trinn: 10 }), T.aktivtTrinn({ trinn: 11 }), T.aktivtTrinn(null), T.aktivtTrinn({})], [7, 10, 10, 10, 10], "aktivtTrinn: 7, 8, 9 eller 10, elles 10 (11 er ugyldig)"); lik([T.aktivtTrinn({ trinn: 8 }), T.aktivtTrinn({ trinn: 9 })], [8, 9], "aktivtTrinn les 8 og 9 (v9.2)");
  { const lg = mockLager(); T.fullforVelkomst(lg, { namn: "", trinn: 10 }, D); lik(T.aktivtTrinn(lg), 10, "aktivtTrinn frå lageret (profilen)"); }
  lik([T.kAv({ k: 7 }), T.kAv({ k: 10 }), T.kAv({ k: "ukjend" }), T.kAv({})], [7, 10, 10, 10], "k: «ukjend» og manglande k blir lesne som 10");
  { const o = M.lag("1.1", 5, 7); o.typeId = "1.1"; const k = T.nyttKort(o, "mc", null, 7); const e = T.loggPost(k, 2, { t: 1, fmt: "mc", trinn: 10 });
    sjekk(k.k === 7 && e.k === 7, "k blir sett når kortet blir laga (7), ikkje når det blir svart (aktivt trinn 10 ved svar)");
    const o10 = M.lag("3.1", 5, 10); o10.typeId = "3.1"; sjekk(T.nyttKort(o10, "mc").k === 10, "kort utan trinnparameter får trinnet til oppgåva");
    let alle = true; for (const tr of [7, 10]) for (let i = 0; i < 40; i++) { const id = L.oppgavetyparFor(tr)[i % L.oppgavetyparFor(tr).length], oo = M.lag(id, i + 1, tr); if (!oo) continue; oo.typeId = id; const pe = T.loggPost(T.nyttKort(oo, "ft", null, tr), 1, { t: i }); if (pe.k !== tr) alle = false; }
    sjekk(alle, "obligatorisk k: alle nye loggpostar har k = trinnet kortet vart laga på (80 kort)"); }
  { const S = T.migrerV7({ log: [post(7, 1), post(10, 2), post("ukjend", 3)] }, { trinn: 10 });
    lik([T.loggFor(S, 7).length, T.loggFor(S, 10).length, S.log[2].k], [1, 2, "ukjend"], "loggFor filtrerer på k; «ukjend» blir ikkje skriven om"); }
  sjekk(T.TRINNFELT.join() === "days,milepael,parkert,feilSkjult,sisteTips,vanske" && T.FELLESFELT.join() === "namn,trinn,theme,fs,vis", "lista over per-trinn-felt og felles felt (v9.0 2c: vanskegrad per trinn)");

  gruppe("v9.0 A5: AK3 tapsfritt trinnbyte");
  { const lg = lagBegge(), r0 = lg.getItem(T.NOKKEL), p0 = lg.getItem(T.NOKKEL_PROFIL); let S = T.lastV7(lg);
    const s1 = T.byttTrinn(lg, S, 10, null, D); sjekk(!s1.endra && lg.getItem(T.NOKKEL) === r0 && lg.getItem(T.NOKKEL_PROFIL) === p0, "byte til same trinn gjer ingenting (lageret er bit for bit uendra)");
    sjekk(!T.byttTrinn(lg, S, 11, null, D).endra && lg.getItem(T.NOKKEL) === r0, "ugyldig trinn (11) blir avvist utan endring");
    S = T.byttTrinn(lg, S, 7, null, D).S; const b7 = bilete(lg); lik(T.aktivtTrinn(lg), 7, "byte 10 → 7 lagra i profilen");
    S = T.byttTrinn(lg, S, 10, null, D).S; lik(T.aktivtTrinn(lg), 10, "byte 7 → 10");
    S = T.byttTrinn(lg, S, 7, null, D).S; const b7b = bilete(lg);
    lik(b7b.per, b7.per, "rundtur 7 → 10 → 7: per-trinn-tilstand, logg og repetisjonsminne identiske for begge trinn");
    lik(b7b.felles, b7.felles, "rundtur 7 → 10 → 7: felles tilstand og heile loggen identiske (berre rev og sistEndra er unnatekne)");
    const fast = bilete(lg), rng = lagRng(20261215); let ok = true, n = 0;
    for (let i = 0; i < 50; i++) { const ny = rng() < 0.5 ? 7 : 10, r = T.byttTrinn(lg, S, ny, null, D); S = r.S; if (r.endra) n++;
      const b = bilete(lg); if (JSON.stringify(b.per) !== JSON.stringify(fast.per) || JSON.stringify(b.felles) !== JSON.stringify(fast.felles)) ok = false; }
    if (T.aktivtTrinn(lg) !== 7) S = T.byttTrinn(lg, S, 7, null, D).S;
    sjekk(ok && n >= 15, "50 tilfeldige byte (fast frø, " + n + " reelle byte): lagra tilstand per trinn identisk etter kvart byte");
    lik(bilete(lg), fast, "50 tilfeldige byte: sluttilstand identisk"); }
  { const lg = lagBegge(); let S = T.lastV7(lg); const n0 = S.log.length, l0 = JSON.stringify(S.log);
    for (let i = 0; i < 10; i++) S = T.byttTrinn(lg, S, i % 2 ? 10 : 7, { modus: "mattesveip", kort: null, t: i }, D).S;
    sjekk(T.lastV7(lg).log.length === n0 && JSON.stringify(T.lastV7(lg).log) === l0, "byte med parkering slettar eller endrar aldri loggpostar"); }

  gruppe("v9.0 A5: AK4 parkering av pågåande arbeid");
  { const lg = lagBegge(); let S = T.lastV7(lg); const n0 = S.log.length;
    const lagKort = (id, tr, fro, fmt) => { const o = M.lag(id, fro, tr); if (!o) return null; o.typeId = id; return T.nyttKort(o, fmt || "ft", null, tr); };
    const parker = (kort) => ({ modus: "mattesveip", tittel: "Sveip", kapittel: null, typar: null, feilPost: null, kort: T.kortSkildring(kort), kapittelValt: { id: "h2", markert: "3.1" }, t: 1 });
    // 1) midt i eit kort (eitt feil forsøk og utkast)
    const k1 = lagKort("3.1", 10, 4242); T.svarKort(k1, false, 2); k1.svartekst = ["12"]; k1.hint = true;
    let r = T.byttTrinn(lg, S, 7, parker(k1), D); S = r.S;
    sjekk(r.endra && r.parkert === null && S.trinn["10"].parkert && S.trinn["10"].parkert.kort.g === "3.1", "byte midt i kort: kortet er parkert på 10, ingenting blir teke opp på 7");
    sjekk(JSON.parse(lg.getItem(T.NOKKEL)).trinn["10"].parkert?.kort?.fro === k1.oppgave.fro, "parkert kort er lagra (overlever omlasting)"); /* økt 3: ?. gjer at mutasjon 4 gir testfeil, ikkje krasj */
    const k7 = lagKort("1.1", 7, 99, "ft"); const s7 = T.svarKort(k7, true, 2); if (s7.logg) S.log.push(T.loggPost(k7, s7.r, { t: ts(11, 15, 10), fmt: "ft", trinn: 7 }));
    r = T.byttTrinn(lg, S, 10, null, D); S = r.S;
    const k1b = r.parkert && T.kortFraSkildring(r.parkert.kort, M.lag(r.parkert.kort.g, r.parkert.kort.fro, r.parkert.kort.k));
    sjekk(k1b && k1b.oppgave.sporsmal === k1.oppgave.sporsmal && k1b.oppgave.svar === k1.oppgave.svar && k1b.forsok === 1 && k1b.svartekst[0] === "12" && k1b.hint === true && k1b.k === 10, "kortet kjem att med same oppgåve, forsøk, utkast og hint");
    sjekk(S.trinn["10"].parkert === null && JSON.stringify(r.parkert.kapittelValt) === JSON.stringify({ id: "h2", markert: "3.1" }), "parkeringa blir teken opp att éin gong (fjerna frå lageret), med kapittelval og fokus");
    const s1 = T.svarKort(k1b, true, 2); if (s1.logg) S.log.push(T.loggPost(k1b, s1.r, { t: ts(11, 15, 11), fmt: "ft", trinn: 7 }));
    const s1b = T.svarKort(k1b, true, 2);
    const nye = S.log.slice(n0);
    sjekk(s1.logg && !s1b.logg && nye.length === 2 && nye.filter(e => e.g === "3.1").length === 1 && nye.find(e => e.g === "3.1").k === 10 && nye.find(e => e.g === "3.1").hint === true && nye.find(e => e.g === "1.1").k === 7,
      "ingen dobbel logging, rett k (10 for det parkerte kortet sjølv om svaret kjem etter fleire byte), hint med");
    // 2) etter «Vis løysinga»
    const k2 = lagKort("3.1", 10, 777, "mc"); T.opneFasit(k2); S.log.push(T.loggPost(k2, 0, { t: ts(11, 15, 12), fmt: "mc", losning: true }));
    r = T.byttTrinn(lg, S, 7, parker(k2), D); S = r.S; r = T.byttTrinn(lg, S, 10, null, D); S = r.S;
    const k2b = T.kortFraSkildring(r.parkert.kort, M.lag("3.1", 777, 10));
    sjekk(k2b.status === "fasit" && k2b.logga === true && !T.svarKort(k2b, true, 2).logg && T.opneFasit(k2b) === "fasit", "etter «Vis løysinga»: kortet kjem att som løyst-med-løysing og blir ikkje logga på nytt");
    // 3) midt i delspørsmål
    const sam = M.OPPGAVETYPAR.filter(t => t.samansett && L.oppgavetyparFor(10).indexOf(t.id) >= 0).map(t => t.id); let k3 = null;
    for (let f = 1; f < 50 && !k3; f++) { const o = M.lag(sam[0], f, 10); if (o && o.delsporsmal && o.delsporsmal.length >= 2) { o.typeId = sam[0]; k3 = T.nyttKort(o, "ft", null, 10); } }
    if (k3) { const d0 = k3.oppgave.delsporsmal[0].del, d1 = k3.oppgave.delsporsmal[1].del; k3.delsvar[d0] = { forsok: 1, r: 2, tekst: "4" }; k3.delLogga[d0] = true; k3.delsvar[d1] = { forsok: 1, r: null, tekst: "7" };
      r = T.byttTrinn(lg, S, 7, parker(k3), D); S = r.S; r = T.byttTrinn(lg, S, 10, null, D); S = r.S;
      const k3b = T.kortFraSkildring(r.parkert.kort, M.lag(k3.oppgave.typeId, k3.oppgave.fro, 10));
      sjekk(k3b.delLogga[d0] === true && k3b.delsvar[d0].r === 2 && k3b.delsvar[d1].r === null && k3b.delsvar[d1].tekst === "7" && k3b.delsvar !== k3.delsvar && k3b.oppgave.delsporsmal.length === k3.oppgave.delsporsmal.length,
        "midt i delspørsmål: logga delsvar blir ikkje logga att, utkast og forsøk på resten kjem att (" + sam[0] + ")"); }
    else sjekk(false, "fann ingen samansett oppgåve med delspørsmål på 10. trinn");
    sjekk(T.kortSkildring(Object.assign({}, k1b, { komprimert: true })) === null, "komprimerte kort blir ikkje parkerte (kan ikkje lagast på nytt)"); }

  gruppe("v9.0 A5: AK5 streak per trinn");
  { const S0 = posts => { const S = T.migrerV7({}, { trinn: 10 }); S.log = posts; return S; }, d14 = "2026-12-14";
    const vis = (S, tr, no) => { T.setNo(() => no); const v = T.rekkjeVising(S, { rekkje: true }, tr); T.setNo(null); return v ? v.n : 0; }, kl18 = new Date(2026, 11, 14, 18);
    const tre7 = [0, 1, 2].map(i => post(7, ts(11, 14, 9, i))), to10 = [0, 1].map(i => post(10, ts(11, 14, 10, i))), to7 = tre7.slice(0, 2), tre10 = [0, 1, 2].map(i => post(10, ts(11, 14, 11, i)));
    let S = S0(tre7.slice()); lik([T.oppdaterAktivDag(S, d14, 7), T.oppdaterAktivDag(S, d14, 10), vis(S, 7, kl18), vis(S, 10, kl18)], [true, false, 1, 0], "3 svar på 7 + 0 på 10: dagen tel berre for 7");
    S = S0(to7.concat(to10)); lik([T.oppdaterAktivDag(S, d14, 7), T.oppdaterAktivDag(S, d14, 10), vis(S, 7, kl18), vis(S, 10, kl18)], [false, false, 0, 0], "2 + 2: dagen tel for ingen av trinna");
    S = S0(tre7.concat(tre10)); lik([T.oppdaterAktivDag(S, d14, 7), T.oppdaterAktivDag(S, d14, 10), vis(S, 7, kl18), vis(S, 10, kl18)], [true, true, 1, 1], "3 + 3: dagen tel for begge");
    lik(T.migrerV7(klon(Object.assign(S0(tre7.concat(to10)), { schema: 12 })), { trinn: 10 }).trinn["10"].days, [], "migrering reknar dagar frå loggen filtrert på k (2 svar på 10 gir ingen dag)");
    // byte kl. 23:59 og 00:01
    const lg = mockLager(); T.fullforVelkomst(lg, { namn: "", trinn: 7 }, d14); let St = T.oppstartLager(lg, d14).S;
    const svar = (tr, t) => { St.log.push(post(tr, t)); T.oppdaterAktivDag(St, T.dstr(new Date(t)), tr); const w = T.lagreV7(lg, St); St = w.S; };
    svar(7, ts(11, 14, 23, 57)); svar(7, ts(11, 14, 23, 58)); T.setNo(() => new Date(2026, 11, 14, 23, 59)); svar(7, ts(11, 14, 23, 59)); St = T.byttTrinn(lg, St, 10, null, d14).S;
    T.setNo(() => new Date(2026, 11, 15, 0, 1)); svar(10, ts(11, 15, 0, 1)); svar(10, ts(11, 15, 0, 1) + 1000); St = T.byttTrinn(lg, St, 7, null, "2026-12-15").S; svar(7, ts(11, 15, 0, 1) + 2000); T.setNo(null);
    const Sd = T.lastV7(lg); lik([Sd.trinn["7"].days, Sd.trinn["10"].days], [["2026-12-14"], []], "byte kl. 23:59 og 00:01: 3 svar før midnatt tel for 7 den 14., 2 + 1 svar etter midnatt tel ikkje");
    lik([vis(Sd, 7, new Date(2026, 11, 15, 12)), vis(Sd, 10, new Date(2026, 11, 15, 12))], [1, 0], "streak etter byte over midnatt: 7 viser 1 (i går tel), 10 viser ingenting");
    // sommartid og vintertid med byte mellom dagane
    const dst = (mnd, dagar, timar, no) => { const lg2 = mockLager(); T.fullforVelkomst(lg2, { namn: "", trinn: 7 }, D); let S2 = T.oppstartLager(lg2, D).S;
      dagar.forEach(d => { timar.forEach(h => S2.log.push(post(7, ts(mnd, d, h, 30)))); S2.log.push(post(10, ts(mnd, d, 12, 0))); T.oppdaterAktivDag(S2, T.dstr(new Date(2026, mnd, d, 12)), 7); T.oppdaterAktivDag(S2, T.dstr(new Date(2026, mnd, d, 12)), 10);
        S2 = T.byttTrinn(lg2, S2, 10, null, D).S; S2 = T.byttTrinn(lg2, S2, 7, null, D).S; });
      return [vis(S2, 7, no), vis(S2, 10, no)]; };
    lik(dst(2, [28, 29, 30], [0, 1, 3], new Date(2026, 2, 30, 12)), [3, 0], "sommartid (29.03.2026): tre dagar på rad på 7, ingenting på 10, byte mellom dagane");
    lik(dst(9, [24, 25, 26], [1, 2, 23], new Date(2026, 9, 26, 12)), [3, 0], "vintertid (25.10.2026): tre dagar på rad på 7, ingenting på 10");
    // byte bryt eller nullstiller ingenting
    const lg3 = lagBegge(); let S3 = T.lastV7(lg3); const no = new Date(2026, 11, 11, 20), f0 = [vis(S3, 7, no), vis(S3, 10, no)];
    for (let i = 0; i < 10; i++) S3 = T.byttTrinn(lg3, S3, i % 2 ? 10 : 7, null, D).S;
    lik([vis(T.lastV7(lg3), 7, no), vis(T.lastV7(lg3), 10, no)], f0, "ti byte: streak for begge trinn uendra (" + f0.join(" / ") + ")");
    if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"); const ui = fs.readFileSync(path.join(path.resolve(fileURLToPath(new URL("..", import.meta.url))), "js/ui.js"), "utf8");
      sjekk(/T\.rekkjeVising\(A\.S, A\.S\.vis, trinn\(\)\)/.test(ui) && /T\.oppdaterAktivDag\(A\.S, iDag\(\), kt\)/.test(ui), "topplinja og Heim viser streak for aktivt trinn; aktiv dag blir registrert på trinnet til kortet"); } }

  gruppe("v9.0 A5: AK6 separat per trinn");
  { const lg = lagBegge(); let S = T.lastV7(lg);
    // repetisjonsminne (sett/LRU)
    const H10 = JSON.stringify(T.lesSett(lg, 10)), H7 = M.nyHistorikk(T.lesSett(lg, 7)); for (let i = 0; i < 5; i++) { const r = M.nyOppgave(H7, "1.1", 7, { rng: lagRng(i + 3) }); if (r) M.registrer(H7, r.oppgave); } T.skrivSett(lg, 7, M.tilLagring(H7));
    const lgFrisk = lagLagerFra(T.allLagring(lg));
    sjekk(JSON.stringify(T.lesSett(lgFrisk, 10)) === H10 && (T.lesSett(lgFrisk, 7)?.h?.["1.1"]?.length || 0) >= 4 && !(T.lesSett(lgFrisk, 10)?.h?.["1.1"]), "repetisjonsminne og LRU: kort på 7 endrar ikkje minnet for 10 (felles generator 1.1)");
    // status, Mine feil, anbefalingar, måloppnåing, kunnskap, rapport og milepælar for 10 før og etter mange svar på 7 (felles generator)
    const bilde = (S, tr) => { const V = T.trinnVising(S, tr), Lg = T.loggFor(S, tr); return JSON.stringify({ st: ["1.1", "3.1", "5.3"].map(id => T.hentStatus("type", id, Lg).status), kap: L.kapittelFor(tr).map(c => T.hentStatus("kapittel", c.id, Lg).status),
      mf: T.mineFeil(V.log, V.feilSkjult), anb: T.anbefalingar(Lg, tr, D, 5), mo: T.maaloppnaaing(Lg, tr), ku: T.kunnskap(S, tr, D), rap: T.rapportObjekt(S, null, tr, D, {}), ins: T.innsikter(Lg, { iDag: D, trinn: tr }),
      mil: T.oppdaterMilepael(klon(S.trinn[String(tr)].milepael), Lg, { trinn: tr, sisteRett: true, kortSidanMelding: 99, kortSidanTips: 99, vis: true }), dagar: T.dagarFor(S, tr), feilFro: V.feilFro }); };
    const f10 = bilde(S, 10), f7 = bilde(S, 7);
    for (let i = 0; i < 14; i++) { const id = i % 2 ? "1.1" : "3.1", o = M.lag(id, 500 + i, 7); if (!o) continue; o.typeId = id; const k = T.nyttKort(o, "ft", null, 7); if (i % 3 === 0) k.hint = true;
      const e = T.loggPost(k, i % 4 ? 0 : 2, { t: ts(11, 15, 8, i), fmt: "ft", f: "kanari7x" }); S.log.push(e); if (e.r === 0) S.feilFro = T.lagreFeilFro(S.feilFro, { g: id, fro: o.fro, t: e.t, k: 7 }); }
    T.oppdaterAktivDag(S, D, 7); T.trinnTilstand(S, 7).feilSkjult = Object.assign({}, S.trinn["7"].feilSkjult, { "3.1": ts(11, 15, 23) }); T.trinnTilstand(S, 7).milepael.status["kanari-7"] = 4;
    lik(bilde(S, 10), f10, "svar på 7. trinn (felles generatorar 1.1 og 3.1) endrar ikkje status, Mine feil, anbefalingar, måloppnåing, kunnskap, rapport, innsikt, milepælar eller streak på 10");
    sjekk(bilde(S, 7) !== f7, "kontroll: dei same svara endrar 7. trinn");
    const t10 = JSON.stringify(T.trinnVising(S, 10)) + JSON.stringify(T.rapportObjekt(S, null, 10, D, {})) + JSON.stringify(T.kunnskap(S, 10, D));
    sjekk(t10.indexOf("kanari7x") < 0 && t10.indexOf("kanari-7") < 0, "kanaridata frå 7 (feilkategori og milepæl) finst ikkje i visinga, kunnskapen eller rapporten for 10");
    const f7b = bilde(S, 7);
    for (let i = 0; i < 10; i++) { const o = M.lag("1.1", 900 + i, 10); o.typeId = "1.1"; S.log.push(T.loggPost(T.nyttKort(o, "mc", null, 10), 0, { t: ts(11, 15, 9, i), fmt: "mc", alt: 4, f: "kanari10x" })); }
    T.oppdaterAktivDag(S, D, 10);
    lik(bilde(S, 7), f7b, "omvendt: svar på 10. trinn endrar ikkje 7. trinn");
    const t7 = JSON.stringify(T.trinnVising(S, 7)) + JSON.stringify(T.rapportObjekt(S, null, 7, D, {})); sjekk(t7.indexOf("kanari10x") < 0, "kanaridata frå 10 finst ikkje i visinga eller rapporten for 7");
    sjekk(S.trinn["7"].milepael !== S.trinn["10"].milepael && S.trinn["7"].feilSkjult["1.1"] && !S.trinn["10"].feilSkjult["1.1"], "milepælsregister og «Fjern frå lista» (Mine feil) er separate objekt per trinn"); }

  gruppe("v9.0 A5: AK9 hashtest 10. trinn (referanse frå steg 0)");
  if (node) { const h = await hash10(node); lik([h.typar, h.samla, h.sekvens], [HASH10_V80.typar, HASH10_V80.samla, HASH10_V80.sekvens], "10. trinn: same oppgåver, fasit, fleirval og rekkjefølgje per frø som v8.0");
    lik(Object.keys(h.per).filter(id => h.per[id] !== HASH10_V80.per[id]), [], "ingen 10.-generator har endra output (per type)"); } else R.ikkje("AK9 hashtest (krev Node crypto)");

  gruppe("v9.0 A5: AK10 migrering til schema 12");
  { const fx = FIX_V8_TILSTAND, gS = JSON.parse(fx["matte.v8"]), gSett = JSON.parse(fx["matte.v8.sett"]), gM = JSON.parse(fx["matte.v8.milepael"]);
    sjekk(gS.schema === 11 && gS.log.length >= 20 && gS.log.some(e => e.k === "ukjend") && gS.log.some(e => e.k === 10) && gSett.v === 2, "fixtur: ekte v8.0-tilstand (schema 11) med logg, k «ukjend» og 10, sett v2");
    const lg = lagLagerFra(fx), st = T.oppstartLager(lg, D), S = JSON.parse(lg.getItem(T.NOKKEL));
    sjekk(st.ok && S.schema === 13, "v8-tilstand med logg: lagra som schema 13");
    lik(S.log, gS.log, "alle loggpostar uendra (k «ukjend» blir ikkje skriven om)");
    sjekk(gS.days.every(d => S.trinn["10"].days.indexOf(d) >= 0) && S.days.length === 0, "days[] flytt til S.trinn[\"10\"]");
    lik([S.trinn["10"].milepael.hol, S.trinn["10"].milepael.stille], [gM.hol, true], "milepælsregisteret flytt til trinn 10 og stille ved første oppstart");
    lik([S.trinn["10"].sisteTips, S.feilFro], [gS.sisteTips, gS.feilFro], "sisteTips flytt til trinn 10; frø for Mine feil bevarte");
    lik(S.trinn["7"], T.tomTrinnTilstand(), "S.trinn[\"7\"] startar tom");
    lik(JSON.parse(lg.getItem("matte.v8.sett")), { v: 3, t: { "10": gSett } }, "repetisjonsminnet flytt til trinn 10 utan endring");
    sjekk(lg.getItem(T.NOKKEL_MILEPAEL) === fx["matte.v8.milepael"], "matte.v8.milepael blir ikkje sletta (berre ikkje lese etter migreringa)");
    sjekk(Object.keys(T.allLagring(lg)).every(k => /^matte\.v8(\.|$)/.test(k)), "ingen nye nøkkelprefiks (berre matte.v8.*)");
    lik([T.loggFor(S, 10).length, T.loggFor(S, 7).length, JSON.parse(lg.getItem(T.NOKKEL_PROFIL)).trinn], [gS.log.length, 0, 10], "«ukjend» blir lese som 10; profilen står på 10");
    const ein = T.allLagring(lg); T.oppstartLager(lg, D); const to = T.allLagring(lg);
    sjekk(Object.keys(ein).join() === Object.keys(to).join() && Object.keys(ein).every(k => k === T.NOKKEL ? utanRev(ein[k]) === utanRev(to[k]) : ein[k] === to[k]), "køyrd to gonger på rad: same lager (berre skriveteljaren rev aukar)");
    lik(T.migrerV7(T.migrerV7(klon(S))), T.migrerV7(klon(S)), "migrerV7 er idempotent");
    lik(T.migrerV7(klon(gS), { trinn: 10, milepael: gM }), T.migrerV7(T.migrerV7(klon(gS), { trinn: 10, milepael: gM })), "migrerV7 frå schema 11 er idempotent");
    // profil på 7
    const fx7 = Object.assign({}, fx, { "matte.v8.profil": JSON.stringify(Object.assign(JSON.parse(fx["matte.v8.profil"]), { trinn: 7 })) }), lg7 = lagLagerFra(fx7); T.oppstartLager(lg7, D); const S7 = JSON.parse(lg7.getItem(T.NOKKEL));
    sjekk(gS.days.every(d => S7.trinn["7"].days.indexOf(d) >= 0) && JSON.stringify(S7.trinn["7"].milepael.hol) === JSON.stringify(gM.hol) && JSON.stringify(S7.trinn["7"].sisteTips) === JSON.stringify(gS.sisteTips) && S7.trinn["10"].sisteTips.length === 0,
      "profil på 7: per-brukar-tilstand flytt til S.trinn[\"7\"]");
    lik([JSON.parse(lg7.getItem("matte.v8.sett")).t["7"], S7.log, T.aktivtTrinn(lg7)], [gSett, gS.log, 7], "profil på 7: repetisjonsminnet til 7, loggen uendra, trinnet bevart");
    // utan logg
    const lg0 = lagLagerFra({ "matte.v8": JSON.stringify({ schema: 11, log: [], days: [], tests: [], vis: T.STANDARD_VIS, rev: 3 }), "matte.v8.profil": fx["matte.v8.profil"] }), s0 = T.oppstartLager(lg0, D);
    sjekk(s0.ok && JSON.parse(lg0.getItem(T.NOKKEL)).schema === 13 && JSON.stringify(s0.S.trinn) === JSON.stringify({ "7": T.tomTrinnTilstand(), "8": T.tomTrinnTilstand(), "9": T.tomTrinnTilstand(), "10": T.tomTrinnTilstand() }), "v8-tilstand utan logg: schema 13 med to tomme trinn");
    const lgNy = mockLager(), sN = T.oppstartLager(lgNy, D); sjekk(sN.ok && lgNy.getItem(T.NOKKEL) === null && sN.S.schema === 13, "ny brukar: ingenting blir skrive før det finst data");
    // avbroten skriving
    const brot = (fx, nokkel) => { const lg = lagLagerFra(fx), set = lg.setItem; let n = 0; lg.setItem = (k, v) => { if (k === nokkel && n++ === 0) { const e = new Error("avbrot"); e.name = "AbortError"; throw e; } return set(k, v); }; return lg; };
    const ref = T.allLagring(lagLagerFra(fx)); { const lgR = lagLagerFra(fx); T.oppstartLager(lgR, D); Object.assign(ref, T.allLagring(lgR)); }
    const lgA = brot(fx, T.NOKKEL), rA = T.oppstartLager(lgA, D);
    sjekk(!rA.ok && lgA.getItem(T.NOKKEL) === fx["matte.v8"], "avbroten skriving av hovudtilstanden: gammal tilstand (schema 11) er urørt");
    T.oppstartLager(lgA, D); lik(T.allLagring(lgA), ref, "ny oppstart etter avbrot gir same lager som utan avbrot");
    const lgB = brot(fx, "matte.v8.sett"); T.oppstartLager(lgB, D);
    sjekk(lgB.getItem("matte.v8.sett") === fx["matte.v8.sett"] && JSON.parse(lgB.getItem(T.NOKKEL)).schema === 13, "avbroten skriving av repetisjonsminnet: gammalt minne urørt, hovudtilstanden migrert");
    T.oppstartLager(lgB, D); lik(utanRev(lgB.getItem(T.NOKKEL)) + lgB.getItem("matte.v8.sett"), utanRev(ref[T.NOKKEL]) + ref["matte.v8.sett"], "ny oppstart fullfører migreringa av repetisjonsminnet"); }

  gruppe("v9.0 A5: AK10 sikkerheitskopi v8–v13");
  { const lgS = lagBegge(), S = T.lastV7(lgS), prof = T.hentProfil(lgS), k13 = T.lagKopi(S, prof, { dato: D }), o13 = JSON.parse(k13);
    sjekk(o13.v === 14 && T.KOPI_VERSJON === 14 && o13.data.trinn["7"] && o13.data.trinn["8"] && o13.data.trinn["9"] && o13.data.trinn["10"] && o13.data.log.some(e => e.k === 7) && o13.data.log.some(e => e.k === 10) && !("milepael" in o13) && !o13.data.sett, "kopi v13 inneheld begge trinn (logg med k og S.trinn med milepælar), ikkje historikk");
    const l = T.lesKopi(k13), lg2 = mockLager(); T.brukKopi(lg2, l, D, false); const S2 = T.lastV7(lg2);
    lik([S2.log, S2.trinn, S2.feilFro || null], [S.log, S.trinn, S.feilFro || null], "rundtur for kopi v13: logg og per-trinn-tilstand identiske");
    lik(l.info.svarPerTrinn, { 7: T.loggFor(S, 7).length, 8: 0, 9: 0, 10: T.loggFor(S, 10).length }, "førehandsvisinga tel svar per trinn (alle fire trinn)");
    const gS = JSON.parse(FIX_V8_TILSTAND["matte.v8"]), gM = JSON.parse(FIX_V8_TILSTAND["matte.v8.milepael"]);
    const kopiar = { 8: [{ app: "matte", v: 8, dato: D, data: FIX_V8 }, 10], 9: [{ app: "matte", v: 9, dato: D, data: FIX_S9 }, 10], 10: [{ app: "matte", v: 10, dato: D, data: FIX_S9, profil: { trinn: 10 } }, 10],
      11: [{ app: "matte", v: 11, dato: D, data: Object.assign({}, gS, { schema: 11 }), profil: { namn: "", trinn: 7, velkomstFerdig: true }, milepael: gM }, 7], 12: [{ app: "matte", v: 12, dato: D, data: gS, profil: { namn: "", trinn: 10, velkomstFerdig: true }, milepael: gM }, 10] };
    Object.keys(kopiar).forEach(v => { const [kopi, tr] = kopiar[v], kp = T.lesKopi(JSON.stringify(kopi)), lgk = mockLager(), r = kp.ok ? T.brukKopi(lgk, kp, D, false) : { ok: false }, Sk = T.lastV7(lgk);
      const annan = String(tr === 7 ? 10 : 7), annanDagar = tr === 10 ? [] : T.aktiveDagarFraLogg(T.loggFor(Sk, 10), 3); /* postane i kopien er 10-data («ukjend»/10): dagane til 10 blir rekna frå loggen */
      sjekk(kp.ok && r.ok && Sk.schema === 13 && Sk.log.length === kp.data.log.length && Sk.log.length > 0 && T.aktivtTrinn(lgk) === tr && Sk.trinn[String(tr)].days.length > 0 && JSON.stringify(Sk.trinn[annan].days) === JSON.stringify(annanDagar)
        && (+v < 11 || JSON.stringify(Sk.trinn[String(tr)].milepael.hol) === JSON.stringify(gM.hol)), "import av kopi v" + v + ": schema 13, logg bevart, data på trinn " + tr + (+v >= 11 ? ", milepælar med" : "")); });
    const f = T.lesKopi(JSON.stringify({ app: "matte", v: 15, data: {} })); sjekk(!f.ok && /nyare versjon/.test(f.feil), "kopi v15 blir avvist med forståeleg melding (v14 er format frå v9.2)"); }

  gruppe("v9.0 A5: statiske testar (aktivtTrinn, importar, trinnval)");
  if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"), app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
    const filer = ["js/config.js", "js/kjerne.js", "js/motor.js", "js/lareplan.js", "js/oppgaver-1.js", "js/oppgaver-2.js", "js/oppgaver-3.js", "js/tekst.js", "js/tilstand.js", "js/ui.js", "js/main.js"], kode = {};
    filer.forEach(f => { kode[f] = fs.readFileSync(path.join(app, f), "utf8"); });
    const PROF = /\b(p|pr|prof|profil|notid|P|profilen)\.trinn\b|profil\(\)\.trinn|hentProfil\([^)]*\)\.trinn/;
    lik(filer.filter(f => f !== "js/tilstand.js" && PROF.test(kode[f])), [], "ingen modul les profil.trinn direkte (aktivtTrinn i tilstand.js er einaste kjelde)");
    sjekk(/function trinn\(\) \{ return T\.aktivtTrinn\(profil\(\)\); \}/.test(kode["js/ui.js"]), "ui.js hentar aktivt trinn berre via T.aktivtTrinn");
    const graf = {}; filer.forEach(f => { graf[f] = Array.from(kode[f].matchAll(/^import [^;]*? from "\.\/([\w-]+\.js)";/gm)).map(m => "js/" + m[1]); });
    const sykel = []; const besok = (f, sti) => { if (sti.indexOf(f) >= 0) { sykel.push(sti.concat(f).join(" → ")); return; } (graf[f] || []).forEach(g => besok(g, sti.concat(f))); };
    filer.forEach(f => besok(f, [])); lik(sykel.slice(0, 3), [], "ingen sirkulære importar (" + Object.values(graf).flat().length + " importar)");
    const ui = kode["js/ui.js"];
    sjekk(/type: "radio", name: "p-trinn"/.test(ui) && /h\("legend", \{ id: "p-trinn-h", tekst: "Klassetrinn" \}\)/.test(ui) && /onchange: e => \{ if \(e\.target\.checked\) byttTrinnUI\(t\); \}/.test(ui), "A4: trinnval med to radioknappar og synleg etikett; byte straks ved val");
    sjekk(/Alt du har gjort på alle trinn blir teke vare på/.test(ui) && /kunngjer\("Du øver no på " \+ L\.trinnTekst\(nytt\)\)/.test(ui), "A4: kort forklaring og aria-live-kunngjering («Du øver no på …»)");
    sjekk(!/Byte til 7\. trinn\?/.test(ui) && !/Byt trinn/.test(ui) && !/stillMilepael\(/.test(ui), "A4: inga stadfesting og ingen gamle åtvaringar eller nullstilling ved trinnbyte");
    sjekk(!/"[^"\n]*trinn[^"\n]*(blir sletta|går tapt|forsvinn|mistar)[^"\n]*"/i.test(kode["js/tekst.js"] + ui), "ingen synleg tekst om datatap ved trinnbyte");
    sjekk(!/A\.S\.log(?!\.push|\.length\))/.test(ui.replace(/A\.S\.log\.push/g, "")) , "ui.js les aldri heile loggen utan trinnfilter (berre push av nye postar)");
    sjekk(!/NOKKEL_MILEPAEL/.test(ui) && !/M\.SETT_NOKKEL/.test(ui), "ui.js bruker milepælar og repetisjonsminne per trinn (ikkje dei gamle nøklane)"); }
  else R.ikkje("v9.0 statiske testar (krev Node)");
}
// ===== Køyring frå kommandolinja (sist i fila, etter at alle modular er definerte) =====
// ===== MODUL: tests/t_v9b.js (v9.0 økt 1b: B1 inventar (statisk), B2 regelbok, B3 rapport og utskriftstittel, B4 tekst på 7. trinn, AK11 kanari i rapportobjektet) =====
/* B1: skjermane i SKJERMAR (ui.js) og inventaret i OVERLEVERING.md (1b). Ein ny skjerm må inn her og i inventaret før testen blir grøn. */
const INVENTAR_SKJERMAR = { velkomst: "trinnval (AK12)", heim: "trinnmerke, streak, forslag", innstillingar: "trinnval, kopi, nullstilling", omappen: "omAppen(trinn)", vilkaar: "felles (ikkje trinnavhengig)",
  sveip: "pool, streak, parkering", okt: "økt per trinn (k frå kortet)", ovmeir: "anbefalingar, kapittel, Hald fram", kapittel: "kapittelFor(trinn)", minefeil: "trinnVising", kunnskap: "kunnskap, måloppnåing, innsikt",
  regelbok: "felles + lista over data", rapport: "rapportObjekt(trinn)" };
/* B4: faguttrykk som høyrer til 10. trinn og ikkje skal stå i tekst som blir vist på 7. trinn. Tvilstilfelle er lista i OVERLEVERING.md, ikkje her. */
const FAG10 = /potens|eksponent|kvadratrot|vekstfaktor|stigingstal|funksjon|likningssett|andregrad|kvadratsetning|konjugat|pytagoras|hypotenus|renters rente|prosentpoeng|standardform|irrasjonal|faktoriser/i;
const setningar = t => String(t || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+/).filter(Boolean);
const ordTal = s => s.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
async function testarV9B(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R), D = "2026-12-15";
  const post = (k, g, r, i, f) => Object.assign({ t: Date.UTC(2026, 11, 10, 9) + i * 60000, g, c: L.kapittelAv(g), r, fmt: "mc", alt: 4, k }, f ? { f } : {});
  const kanari = () => { const S = T.migrerV7({}, { trinn: 10 });
    for (let i = 0; i < 5; i++) { S.log.push(post(7, "1.7", 0, i, "forteikn")); S.log.push(post(10, "2.7", 0, 100 + i, "eining")); }
    ["1.1", "2.2", "3.1", "5.3"].forEach((g, j) => { for (let i = 0; i < 4; i++) { S.log.push(post(7, g, 2, 200 + j * 10 + i)); S.log.push(post(10, g, 2, 400 + j * 10 + i)); } });
    S.log.push(post(10, "5.4", 0, 600, "prosent")); S.log.sort((a, b) => a.t - b.t); return S; };

  gruppe("v9.0 B1 inventar (statisk)");
  if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url");
    const app = path.resolve(fileURLToPath(new URL("..", import.meta.url))), ui = fs.readFileSync(path.join(app, "js/ui.js"), "utf8");
    const blokk = (ui.split("const SKJERMAR = {")[1] || "").split("};")[0], skj = blokk.split(",").map(x => x.split(":")[0].trim()).filter(Boolean).sort();
    lik(skj, Object.keys(INVENTAR_SKJERMAR).sort(), "kvar skjerm i SKJERMAR er med i inventaret (" + skj.length + " skjermar)");
    sjekk(!/X\.TIPSBANK\.find/.test(ui), "rapporten hentar tips frå tipsFor(trinn), aldri frå heile tipsbanken");
    const tb = ui.match(/T\.tilbakemelding\(\{[^}]*\}\)/g) || []; sjekk(tb.length >= 2 && tb.every(x => /trinn: k\.k/.test(x)), "kvar tilbakemelding i Sveip og Øv meir får trinnet til kortet (" + tb.length + " kall)");
    sjekk(/document\.title = A\.skjerm === "rapport" \? T\.utskriftTittel\(trinn\(\)\)/.test(ui), "utskriftstittelen (filnamnet på PDF-en) kjem frå utskriftTittel(aktivt trinn)");
    sjekk(/topp\(APPTITTEL, \{[^}]*trinnmerke: true/.test(ui) && /function ovmeir[\s\S]{0,200}sikreOktTrinn\(\)/.test(ui), "Heim har trinnmerke i topplinja, og Øv meir tek fram økta for trinnet"); }
  else R.ikkje("v9.0 B1 statisk inventartest: berre i Node");

  gruppe("v9.0 B2 regelbok: felles og trinnavhengige data");
  { const r = X.regelbok().find(x => x.id === "data"), t = r ? r.kva + " " + r.formel + " " + r.avgrensing : "";
    const NAMN = { namn: "namn", trinn: "valt trinn", theme: "tema", fs: "tekststorleik", vis: "visningsval", days: "dagar på rad", milepael: "milepælar", parkert: "parkert økt", feilSkjult: "Mine feil", sisteTips: "tips", vanske: "vanskegrad" };
    sjekk(!!r, "regelboka har oppføringa «Felles og trinnavhengige data»");
    lik(T.FELLESFELT.concat(T.TRINNFELT).filter(f => !NAMN[f] || t.indexOf(NAMN[f]) < 0), [], "kvart felles og trinnavhengig felt i tilstand.js er namngitt i regelboka");
    sjekk(/redusert rørsle og høgkontrast/i.test(t) && /repetisjonsminne/.test(t) && /kapittelval/.test(t), "regelboka nemner redusert rørsle, høgkontrast, repetisjonsminne og kapittelval (seksjon 3)");
    sjekk(t.indexOf(String(T.GRENSER.logg)) >= 0, "regelboka opplyser om det felles taket på svar for alle trinn");
    sjekk(/eige register/.test(X.regelbok().find(x => x.id === "milepael").avgrensing) && /eiga rekkje/.test(X.regelbok().find(x => x.id === "streak").kva), "milepælar og dagar på rad er skildra per trinn");
    sjekk(X.omAppenTekst(7).indexOf("Du kan byte klassetrinn under Innstillingar") >= 0 && X.omAppenTekst(10).indexOf("Du kan byte klassetrinn under Innstillingar") >= 0, "Om appen forklarer trinnbyte på begge trinn"); }

  gruppe("v9.0 B3 rapport og utskriftstittel");
  lik([T.rapportTittel(7), T.rapportTittel(10), T.rapportTittel(null)], ["Mattesveip – Status i matematikk, 7. trinn", "Mattesveip – Status i matematikk, 10. trinn", "Mattesveip – Status i matematikk, 10. trinn"], "rapporttittel med trinn");
  lik([T.utskriftTittel(7), T.utskriftTittel(10)], ["Mattesveip – status – 7. trinn", "Mattesveip – status – 10. trinn"], "utskriftstittel (filnamn) med trinn");
  { const S = kanari();
    for (const tr of [7, 10]) { const R0 = T.rapportObjekt(S, { namn: "Kari", trinn: tr }, tr, D, { medNamn: true, namn: "Kari" }), j = JSON.stringify(R0), andre = tr === 7 ? "2.7" : "1.7", eigen = tr === 7 ? "1.7" : "2.7";
      sjekk(R0.forside.tittel.indexOf(tr + ". trinn") >= 0 && R0.forside.tittel.indexOf("Kari") < 0 && R0.forside.namn === "Kari", "rapport " + tr + ": trinnet i tittelen, namnet berre i namnefeltet");
      lik(R0.forside.grunnlag.svar, tr === 7 ? 21 : 22, "rapport " + tr + ": grunnlaget er berre svar på trinnet (" + (tr === 7 ? 21 : 22) + ")");
      sjekk(R0.mineFeil.map(x => x.typeId || x.id).join() === eigen || (R0.mineFeil.length >= 1 && R0.mineFeil.every(x => (x.typeId || x.id) !== andre)), "rapport " + tr + ": Mine feil utan typen frå det andre trinnet");
      sjekk(R0.typiskeFeil.every(x => x.kategori === (tr === 7 ? "forteikn" : x.kategori)) && !R0.typiskeFeil.some(x => x.kategori === (tr === 7 ? "eining" : "forteikn")), "rapport " + tr + ": typiske feil berre frå trinnet");
      lik(R0.maal.maal.map(m => m.id), L.maalFor(tr).map(m => m.id), "rapport " + tr + ": kompetansemåla for trinnet");
      sjekk(R0.nesteSteg.length && R0.nesteSteg[0].indexOf(L.namnAv(eigen)) === 0, "rapport " + tr + ": neste steg byrjar med kanaritypen på trinnet"); }
    // rapportseksjonane (same funksjon som skjermen og PDF-en): tips til typiske feil kjem frå tipsa for trinnet
    const UI = await import("../js/ui.js"), sek = UI.rapportSeksjonar(T.rapportObjekt(S, null, 7, D, {}), 7), feil = JSON.stringify(sek.find(x => x.id === "feil"));
    const kap7 = new Set(L.kapittelFor(7).map(c => c.id)), tips7 = X.tipsFor(7).filter(t => kap7.has(t.kapittel)).map(t => t.tekst);
    sjekk(tips7.some(t => feil.indexOf(t.replace(/\{namn\}/g, "")) >= 0) && !FAG10.test(feil), "rapport 7: tipset til typiske feil er frå eit kapittel på 7. trinn"); }

  gruppe("v9.0 B4 tekstar på 7. trinn");
  { const KAT = ["forteikn", "komma", "avrunding", "parentes", "brok", "prosent", "eining", "rekkjefolgje", "formel", null];
    const t7 = KAT.flatMap(k => [true, false].map(kp => T.tilbakemelding({ rett: false, kategori: k, kanProve: kp, trinn: 7 }))).concat([T.tilbakemelding({ rett: true, forsok: 2, trinn: 7 }), T.tilbakemelding({ rett: true, hint: true, trinn: 7 })]);
    lik(t7.filter(t => FAG10.test(t)), [], "tilbakemeldingar på 7. trinn utan faguttrykk frå 10. trinn (rekkjefølgja nemner ikkje potens)");
    lik(t7.flatMap(setningar).filter(s => ordTal(s) > 20), [], "tilbakemeldingar på 7. trinn: ingen setning over 20 ord");
    lik(KAT.filter(k => T.tilbakemelding({ rett: false, kategori: k }) !== T.tilbakemelding({ rett: false, kategori: k, trinn: 10 })), [], "10. trinn: tilbakemeldingane er uendra frå v8.0 (med og utan trinn)");
    sjekk(/potens/.test(T.tilbakemelding({ rett: false, kategori: "rekkjefolgje", trinn: 10 })), "10. trinn: rekkjefølgja nemner framleis potens");
    const kap7 = new Set(L.kapittelFor(7).map(c => c.id)), sett7 = new Set(), sett10 = new Set(), rng = lagRng(4711);
    const logg = Object.keys(KAT_TEKST_KAT()).flatMap((f, i) => [0, 1].map(j => ({ t: i * 10 + j, g: "1.1", c: "h1", r: 0, f, fmt: "mc", k: 7 })));
    for (const tr of [7, 10]) for (const id of L.oppgavetyparFor(tr)) for (let n = 0; n < 6; n++) { const t = T.velTips(X.TIPSBANK, { trinn: tr, kortSidanTips: 99, siste: [], typeId: id, kapittel: L.kapittelAv(id), logg, rng }); if (t) (tr === 7 ? sett7 : sett10).add(t.id); }
    const tips7 = X.TIPSBANK.filter(t => sett7.has(t.id));
    lik(tips7.filter(t => !kap7.has(t.kapittel)).map(t => t.id), [], "velTips på 7. trinn: berre tips frå kapittel som finst på 7. trinn (" + sett7.size + " tips nådde)");
    lik(tips7.filter(t => FAG10.test(t.tekst)).map(t => t.id), [], "tips som kan visast på 7. trinn, utan faguttrykk frå 10. trinn");
    lik(tips7.flatMap(t => setningar(t.tekst)).filter(s => ordTal(s) > 20), [], "tips på 7. trinn: ingen setning over 20 ord");
    sjekk([...sett10].some(id => !kap7.has(X.TIPSBANK.find(t => t.id === id).kapittel)), "velTips på 10. trinn er uendra: tips frå kapittel som ikkje finst på 7. trinn kan framleis visast");
    sjekk(X.TIPSBANK.find(t => t.id === "t010").trinnFra === 10 && X.tipsFor(10).some(t => t.id === "t010") && !X.tipsFor(7).some(t => t.id === "t010"), "tipset om deling med brøk gjeld berre 10. trinn (ingen oppgåvetype på 7. trinn deler med brøk)");
    lik(L.kapittelFor(7).filter(c => !(L.KAPITTELTIPS7[c.id] && L.KAPITTELTIPS7[c.id].length >= 3)).map(c => c.id), [], "Om appen: eigne omgrep og metodar for kvart kapittel på 7. trinn");
    const mat = JSON.stringify(X.omAppen(7).find(s => s.id === "matematikk")); sjekk(!FAG10.test(mat), "Om appen 7: matematikken per kapittel utan faguttrykk frå 10. trinn" + (FAG10.test(mat) ? " (" + FAG10.exec(mat)[0] + ")" : ""));
    // forklaringar, løysingssteg, metode og hint som blir viste på 7. trinn (200 frø per type i 7.-poolen)
    const lange = [], fag = [], ids = L.oppgavetyparFor(7);
    for (const id of ids) for (let f = 1; f <= 200; f++) { const o = M.lag(id, f * 7919, 7); if (!o) continue; o.typeId = id; const fv = M.fleirval(o, lagRng(f));
      const tekstar = [].concat(o.hint || [], o.steg || [], o.metode || [], fv ? fv.forklaring.filter(Boolean) : [], (o.typiskeFeil || []).map(x => Array.isArray(x) ? x[1] : x && (x.forklaring || x.tekst)).filter(x => typeof x === "string"));
      for (const tx of tekstar) { const rein = String(tx).replace(/<[^>]+>/g, " "); if (FAG10.test(rein) && fag.length < 5) fag.push(id + ": " + rein.slice(0, 80)); setningar(rein).forEach(s => { if (ordTal(s) > 20 && lange.length < 5) lange.push(id + ": " + s.slice(0, 80)); }); } }
    lik(fag, [], "hint, forklaringar og løysingssteg på 7. trinn utan faguttrykk frå 10. trinn (" + ids.length + " typar × 200 frø)");
    lik(lange, [], "hint, forklaringar og løysingssteg på 7. trinn: ingen setning over 20 ord"); }
}
/* v9.0 (4a): fasit for kompetansemåla (FELLES_KRAV A4). Kjelde: MAT01-06, fastsett 08.06.2026, gjeld frå 01.08.2026; 7. trinn s. 12, 10. trinn s. 15–16.
 * udir-nn = offisiell nynorsk tekst (kontrollert ordrett mot udir.no 15.12.2026), oms = omsett frå den offisielle bokmålsomsetjinga.
 * Fixturen skal aldri endrast med søk-og-erstatt. Erstattar UDIR_KV1026_20261215 (sju mål). */
const MAAL_A4 = {
  "M07-01": ["udir-nn", "bruke tal, tekst, tabellar, teikning og konkret for å representere prosent og kunne omsetje mellom brøk, desimaltal og prosent"],
  "M07-02": ["udir-nn", "bruke formålstjenlege strategiar i hovudrekning og skriftleg rekning med brøk, desimaltal og prosent og forklare strategiar"],
  "M07-03": ["udir-nn", "bruke og utforske negative tal både praktisk og teoretisk"],
  "M07-04": ["udir-nn", "bruke reglar for reknerekkefølgje i problemløysing og til å lage og løyse samansette rekneuttrykk"],
  "M07-05": ["udir-nn", "bruke ulike strategiar for å løyse likningar og vurdere om løysingar er gyldige"],
  "M07-06": ["udir-nn", "formulere og løyse problem som har med likningar å gjere"],
  "M07-07": ["udir-nn", "bruke tal, tekst, teikning og konkret til å løyse ulikskapar og teste og forklare løysingar"],
  "M07-08": ["oms", "rekne sentralmål i eigne og andre sine datasett og velje formålstjenleg sentralmål"],
  "M07-09": ["oms", "logge, sortere, lese av og presentere data i tabellar og diagram og forklare valet av framstilling"],
  "M07-10": ["oms", "estimere, gjere overslag, forklare tenkjemåtar og vurdere kritisk eigne og andre sine modellar og løysingar knytte til praktiske situasjonar i arbeid med økonomi"],
  "M07-11": ["oms", "bruke programmering til å utforske data i tabellar og datasett"],
  "M10-01": ["oms", "bruke reknereglar og generalisere samanhengar algebraisk"],
  "M10-02": ["oms", "utforske kvadratsetningane geometrisk og algebraisk og bruke kvadratsetningane som reknestrategiar"],
  "M10-03": ["oms", "lage, løyse og forklare likningssett knytte til praktiske situasjonar"],
  "M10-04": ["oms", "utforske og samanlikne eigenskapar ved lineære funksjonar, eksponentialfunksjonar, brøkfunksjonar og andregradsfunksjonar ved å bruke digitale verktøy"],
  "M10-05": ["oms", "forklare omgrepet endring per eining og rekne ut stigingstalet til lineære funksjonar"],
  "M10-06": ["oms", "utforske og forklare samanhengen mellom konstant prosentvis endring, vekstfaktor og eksponentialfunksjonar"],
  "M10-07": ["oms", "hente ut og tolke relevant informasjon og reflektere over moglege konsekvensar ved kjøp og sal, renter på sparing, lån og kredittkjøp"],
  "M10-08": ["oms", "planleggje, utføre og presentere eit utforskande arbeid knytt til personleg økonomi"],
  "M10-09": ["oms", "modellere situasjonar, presentere resultata og vurdere kor gyldige modellane er"],
  "M10-10": ["oms", "utforske matematiske eigenskapar og samanhengar ved å bruke programmering"],
  "M10-11": ["oms", "lese og forklare tekstbasert programkode i Python"]
};
/* v9.2 (B1): kjeldeteksten er endra (tekstVersjon 4) fordi måla etter 8. og 9. trinn er omsette og ikkje kontrollerte ordrett mot udir.no. Variabelnamnet er behalde. */
const KJELDETEKST_A4 = "Kompetansemåla er henta frå læreplanen i matematikk (MAT01-06). Nokre mål står slik dei er publiserte på udir.no, andre er omsette til nynorsk frå den offisielle bokmålsomsetjinga. Appen kan berre dokumentere dei delane av måla som kan øvast i ein app.";
const UFULLSTENDIG_RE = /ikkje stadfesta at lista|ikkje fullt kontrollerte|kan vere ufullstendig|ufullstendig liste|lista er ufullstendig|ikkje er komplett|ikkje stadfesta/i;
async function testarV9C(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R), m7 = L.maalFor(7), lp = L.LAEREPLAN_META;
  gruppe("V9-C1 kompetansemål (v9.0 4a: fasit A4, 11 + 11)");
  { const a4_7 = Object.keys(MAAL_A4).filter(k => /^M07/.test(k)), a4_10 = Object.keys(MAAL_A4).filter(k => /^M10/.test(k));
    lik(m7.map(m => m.id), a4_7, "måla etter 7. trinn er dei 11 i A4 (same ID-ar og rekkjefølgje)");
    lik(L.maalFor(10).map(m => m.id), a4_10, "måla etter 10. trinn er dei 11 i A4 (same ID-ar og rekkjefølgje)");
    lik(L.KOMPETANSEMAAL.filter(m => MAAL_A4[m.id] && m.tekst !== MAAL_A4[m.id][1]).map(m => m.id), [], "ordlyden i alle 22 måla etter 7. og 10. trinn er identisk med A4");
    lik(L.KOMPETANSEMAAL.filter(m => MAAL_A4[m.id] && m.opphav !== MAAL_A4[m.id][0]).map(m => m.id), [], "opphav (udir-nn/oms) i alle 22 måla etter 7. og 10. trinn er identisk med A4");
    sjekk(L.KOMPETANSEMAAL.every(m => L.OPPHAV[m.opphav]), "kvart mål har eit gyldig opphav");
    sjekk(m7.every(m => /kv1026/.test(m.kjelde)) && L.maalFor(10).every(m => /kv14$/.test(m.kjelde)), "kvart mål har kjelde-URL på udir.no for trinnet");
    lik(lp.kontroll7, { dato: "2026-12-15", kjelde: "MAT01-06.pdf s. 12", komplett: true, tal: 11 }, "kontroll7 komplett med tal 11");
    lik(lp.kontroll10, { dato: "2026-12-15", kjelde: "MAT01-06.pdf s. 15–16", komplett: true, tal: 11 }, "kontroll10 komplett med tal 11");
    sjekk(lp.kontroll7.tal === m7.length && lp.kontroll10.tal === L.maalFor(10).length, "kontrolltala stemmer med mållistene");
    sjekk(lp.verifisert7 === true && lp.verifisert10 === true && lp.verifisert === true && L.trinnOpna(7), "verifisert7, verifisert10 og verifisert er true; 7. trinn er ope");
    lik(lp.kjeldetekst, KJELDETEKST_A4, "kjeldeteksten er ordrett lik A4");
    sjekk(!("merknad7" in lp), "merknaden om ufullstendig liste er fjerna");
    sjekk(lp.kode === "MAT01-06" && lp.gjeldFra === "2026-08-01" && lp.fastsett === "2026-06-08", "læreplankode MAT01-06, fastsett 8.6.2026, gjeld frå 1.8.2026"); }
  gruppe("V9-4a kjeldetekst og ingen tekst om ufullstendig liste");
  { [7, 10].forEach(tr => { const om = JSON.stringify(X.omAppen(tr));
      sjekk(om.indexOf(KJELDETEKST_A4) >= 0, "Om appen (" + tr + "): kjeldeteksten står der");
      sjekk(!UFULLSTENDIG_RE.test(om), "Om appen (" + tr + "): ingen tekst om at lista kan vere ufullstendig"); });
    const rb = JSON.stringify(X.regelbok()); sjekk(rb.indexOf(KJELDETEKST_A4) >= 0 && !UFULLSTENDIG_RE.test(rb), "regelboka har kjeldeteksten og ingen tekst om ufullstendig liste");
    if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"), app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
      const kode = ["js/lareplan.js", "js/tekst.js", "js/ui.js", "js/tilstand.js"].map(f => fs.readFileSync(path.join(app, f), "utf8")).join("\n").split("\n").filter(l => !/^\s*(\/\/|\/\*|\*)/.test(l)).join("\n");
      sjekk(!/ikkje stadfesta at lista|ikkje fullt kontrollerte mot Udir|merknad7/.test(kode), "ingen synleg tekst i appkoden om ufullstendig målliste");
      const rm = path.join(app, "README.md"); if (fs.existsSync(rm)) { const t = fs.readFileSync(rm, "utf8"); sjekk(t.indexOf(KJELDETEKST_A4) >= 0 && !UFULLSTENDIG_RE.test(t), "README: kjeldeteksten og ingen tekst om ufullstendig liste"); } else R.ikkje("README: ikkje opplasta");
      if (fs.existsSync(rm)) { /* v9.1 4d (B2, ny kontroll): README skildrar v9.1 */
        const t = fs.readFileSync(rm, "utf8");
        sjekk(/\*\*Versjon:\*\* 9\.2\b/.test(t) && t.indexOf("**Versjon:** " + C.JURIDISK.versjon) >= 0, "README (4d): versjon 9.2 samsvarar med JURIDISK.versjon");
        sjekk(!/Planlagd v9\.1|kjem i v9\.1|Mål som enno ikkje er dekte|Ikkje dekt i appen enno|Releaseplan/i.test(t), "README (4d): ingen omtale av udekte mål eller planlagd v9.1");
        sjekk(/7\. og 10\. trinn/.test(t) && /Vanskegrad A, B og C/.test(t) && /MAT01-06/.test(t) && /4b1/.test(t) && /4b2/.test(t) && /4c1/.test(t), "README (4d): trinn, vanskegrad A/B/C, MAT01-06 og nye typar frå 4b1, 4b2 og 4c1");
        sjekk(/Oppgåver som krev kladdeark/.test(t) && /Sveip viser berre kladdefrie oppgåver/.test(t) && /papir og blyant/.test(t) && /ingen digital kladdefunksjonalitet/.test(t), "README (4d): kladdoppgåver i Øv meir, kladdefri Sveip, papir og blyant, ingen digital kladd");
        sjekk(!/siterte ordrett|quoted verbatim/i.test(t), "README (4d): ingen «siterte ordrett»"); } } }
  gruppe("V9-4a kopling for alle 43 mål");
  { L.KOMPETANSEMAAL.forEach(m => { const k = L.KOPLING.find(x => x.id === m.id); sjekk(!!k && (k.oppgavetypar.length > 0 || L.ikkjeDekt(k)), m.id + ": har kopling eller er merkt «Ikkje dekt i appen enno»"); });
    sjekk(L.KOPLING.filter(k => L.ikkjeDekt(k)).every(k => /^Ikkje dekt i appen enno/.test(k.kommentar) && /Kjem i ein seinare versjon/.test(k.kommentar)), "mål utan typar er merkte «Ikkje dekt i appen enno» med «Kjem i ein seinare versjon»");
    lik(L.KOPLING.length, 43, "koplinga har nøyaktig 43 mål (v9.2 B1: 22 → 43)"); lik(L.validerKopling(), [], "validerKopling: gyldig"); lik(L.validerAK7(7), [], "validerAK7(7): gyldig");
    sjekk(L.koplingFor("p.alg.polyprod").some(k => k.maal === "M10-01" && k.vekt === C.KOMPETANSE.maal.delvis) && L.koplingFor("p.funk.gjfart").some(k => k.maal === "M10-05"), "typar med innhald som ikkje lenger står i læreplanen er behaldne og kopla til næraste mål"); }
  gruppe("V9-4a migrering av mål-ID-ar i milepælsregisteret");
  { const gml = { v: 1, status: { "M10-01": 3, "M10-02": 2, "M10-08": 2, "M10-09": 4, "M10-10": 3, h1: 2 }, utforska: { h1: true }, hol: {}, meldingarVist: 2, stille: false };
    const n1 = T.reinsMilepael(JSON.parse(JSON.stringify(gml)));
    lik(n1.status, { h1: 2, "M10-01": 3, "M10-02": 3, "M10-04": 2, "M10-09": 4, "M10-10": 3, "M10-11": 3 }, "gamle ID-ar blir mappa etter A4 (høgaste rang vinn)");
    lik(n1.mv, L.MAALVERSJON, "registeret får målversjon");
    lik(T.reinsMilepael(JSON.parse(JSON.stringify(n1))), n1, "migreringa er idempotent (andre køyring endrar ingenting)");
    lik(T.reinsMilepael(JSON.parse(JSON.stringify(T.reinsMilepael(JSON.parse(JSON.stringify(n1)))))), n1, "tredje køyring endrar ingenting");
    lik(JSON.parse(JSON.stringify(gml)).status["M10-02"], 2, "migreringa endrar ikkje inndata (avbrot gir uendra lagra data)");
    const r7 = T.reinsMilepael({ status: { "M07-03": 2, h1: 1 } }); lik(r7.status, { "M07-03": 2, h1: 1 }, "mål-ID-ar etter 7. trinn blir ikkje endra");
    sjekk(Object.keys(L.MAALMAPPING10).length === 10 && [].concat(...Object.values(L.MAALMAPPING10)).every(id => L.maalFor(10).some(m => m.id === id)), "mappinga dekkjer alle ti gamle ID-ar og peikar berre på nye mål");
    sjekk(L.maalFor(10).every(m => [].concat(...Object.values(L.MAALMAPPING10)).indexOf(m.id) >= 0), "alle nye mål etter 10. trinn er mål for mappinga"); }
  gruppe("V9-C2 kopling og dekningsmatrise (AK7)");
  { lik(L.validerAK7(7), [], "AK7: kvar type i 7.-poolen er kopla, kvart mål har type eller er merkt «ikkje dekt i appen», kapittel dekkjer mål");
    lik(L.validerKopling(), [], "koplinga er framleis gyldig for 10. trinn");
    const dm = L.dekningsmatrise(7); lik(dm.typar.length, L.oppgavetyparFor(7).length, "matrisa har ei rad per type i 7.-poolen (" + dm.typar.length + ")");
    lik(dm.maal.length, m7.length, "matrisa har ei kolonne per mål etter 7. trinn");
    lik(dm.typar.filter(id => !dm.maal.some(m => dm.celle[id][m])), [], "ingen tom rad (type utan mål)");
    /* v9.1 (4b2, R19): unnataket R7 er fjerna. Lista over mål merkte «Kjem i ein seinare versjon» skal vere tom på 7. trinn. */
    lik(L.koplingTrinn(7).filter(k => /Kjem i ein seinare versjon/.test(k.kommentar)).map(k => k.id), [], "R7 fjerna: ingen mål etter 7. trinn er merkte «Kjem i ein seinare versjon»");
    lik(dm.maal.filter(m => !dm.typar.some(id => dm.celle[id][m] === "D")), [], "kvart mål har minst éin direkte kopla type (ingen unnatak)");
    sjekk(dm.typar.every(id => dm.maal.every(m => ["", "D", "H"].indexOf(dm.celle[id][m]) >= 0)), "cellene er D, H eller tomme");
    lik(dm.celle["p.tal.hovud"]["M07-02"], "H", "tvilstilfelle: hovudrekning med heile tal er delvis kopla til M07-02");
    lik(dm.celle["p.pros.del"]["M07-01"], "H", "tvilstilfelle: «kor mange prosent er a av b» er delvis kopla til M07-01");
    sjekk(L.koplingTrinn(10).every(m => m.oppgavetypar.every(t => L.oppgavetyparFor(10).indexOf(t.id) >= 0)), "koplingane for 10. trinn er uendra gyldige"); }
  gruppe("V9-C3 kapittel på 7. trinn og måloppnåing berre frå 7.-mål");
  { const km = L.kapittelMaal(7), kap = L.kapittelFor(7);
    lik(Object.keys(km), kap.map(c => c.id), "kvart synleg kapittel på 7. trinn har ei målliste");
    lik(Object.keys(km).filter(c => !km[c].length), [], "kvart kapittel på 7. trinn dekkjer minst eitt mål etter 7. trinn");
    /* v9.1 (4b2, R20): unnataket R8 er fjerna. Kapitla skal dekkje alle 11 måla etter 7. trinn. */
    lik(Array.from(new Set([].concat(...Object.values(km)))).sort(), m7.map(m => m.id), "R8 fjerna: kapitla dekkjer til saman alle 11 måla etter 7. trinn (ingen mål er merkte «Ikkje dekt i appen enno»)");
    lik(L.koplingTrinn(7).filter(k => L.ikkjeDekt(k)).map(k => k.id), [], "ingen mål etter 7. trinn er merkte «Ikkje dekt i appen enno»");
    sjekk(Object.values(km).every(l => l.every(id => /^M07-/.test(id))), "kapitla på 7. trinn viser berre mål etter 7. trinn");
    const post = (g, r, i) => ({ t: Date.UTC(2026, 11, 10, 9) + i * 60000, g, c: L.kapittelAv(g), r, fmt: "mc", alt: 4, k: 7 });
    const lg = []; L.oppgavetyparFor(7).forEach((g, j) => { for (let i = 0; i < 6; i++) lg.push(post(g, i % 3 ? 2 : 0, j * 10 + i)); });
    const mo = T.maaloppnaaing(lg, 7); lik(mo.maal.map(m => m.id), m7.map(m => m.id), "måloppnåing på 7. trinn byggjer berre på mål etter 7. trinn");
    lik(mo.repetisjon, [], "ingen repetisjonsmål frå andre trinn på 7. trinn");
    sjekk(mo.maal.every(m => m.typar.every(t => L.oppgavetyparFor(7).indexOf(t.id) >= 0)), "måloppnåing på 7. trinn bruker berre typar i 7.-poolen");
    sjekk(mo.samla.vurderbare === L.koplingTrinn(7).filter(k => k.vurderbar !== "nei").length, "alle vurderbare mål etter 7. trinn er med (" + mo.samla.vurderbare + ") (v9.0 4a: tre mål er førebels ikkje dekte)");
    const o7 = X.omAppen(7).find(x => x.id === "laereplan"), o10 = X.omAppen(10).find(x => x.id === "laereplan"), j7 = JSON.stringify(o7), j10 = JSON.stringify(o10);
    sjekk(j7.indexOf(lp.hentaDato7) >= 0 && m7.every(m => j7.indexOf(m.tekst) >= 0) && !/M10-|utforske og generalisere multiplikasjon av polynom/.test(j7), "Om appen (7): alle 11 mål ordrett, kontrolldato for 7. trinn, ingen 10.-mål");
    sjekk(j10.indexOf(lp.hentaDato) >= 0 && L.maalFor(10).every(m => j10.indexOf(m.tekst) >= 0), "Om appen (10): uendra kjelde og mål"); }
  gruppe("V9-C4 AK7-testen fangar feil (mellombelse mutasjonar)");
  { const k2 = L.KOPLING.find(m => m.id === "M07-07"), gml = k2.oppgavetypar, gmlV = k2.vurderbar, gmlK = k2.kommentar;
    k2.oppgavetypar = []; const f1 = L.validerAK7(7);
    sjekk(f1.some(x => /M07-07: ingen oppgåvetype/.test(x)) && f1.some(x => /type 8\.6 er ikkje kopla/.test(x)), "mål utan type og type utan mål blir fanga");
    k2.vurderbar = "nei"; k2.kommentar = "Ikkje dekt i appen: test."; const f2 = L.validerAK7(7); k2.oppgavetypar = gml; k2.vurderbar = gmlV; k2.kommentar = gmlK;
    sjekk(!f2.some(x => /M07-07/.test(x)), "mål merkt «ikkje dekt i appen» med grunngjeving blir godteke");
    const k1 = L.KOPLING.find(m => m.id === "M07-01"); k1.oppgavetypar.push({ id: "12.1", vekt: 1 }); const f3 = L.validerAK7(7); k1.oppgavetypar.pop();
    sjekk(f3.some(x => /12\.1 er ikkje i poolen/.test(x)), "kopling til ein type utanfor 7.-poolen blir fanga");
    const mm = L.KOMPETANSEMAAL.find(m => m.id === "M07-03"), gt = mm.tekst; mm.tekst = gt + " "; const f4 = L.validerAK7(7); mm.tekst = gt;
    sjekk(f4.some(x => /M07-03: tom eller utrydda/.test(x)), "utrydda måltekst blir fanga");
    lik(L.validerAK7(7), [], "tilstanden er attende etter mutasjonane"); }
}
function KAT_TEKST_KAT() { return { forteikn: 1, komma: 1, avrunding: 1, parentes: 1, brok: 1, prosent: 1, eining: 1, rekkjefolgje: 1, formel: 1 }; }

/* v9.0 (2b, D3): kvalitetsporten i seksjon 5 for kvar type i 7.-poolen.
 * Fasitkontrollen er uavhengig av generatorkoden: tala blir lesne ut av den viste oppgåveteksten (spørsmål og uttrykk) og rekna
 * med ein eigen tolkar her i testen, ikkje med kjerne.js. Likningar blir kontrollerte ved innsetjing. */
const UAVH7 = (() => {
  const NAMN7 = /[A-ZÆØÅ][a-zæøå]+/;
  /** Vist tekst → rein tekst: brøkstrek ⟦p/q⟧, ekte minus → «-», tusenskilje fjerna. */
  const rein = s => String(s == null ? "" : s).replace(/<span class="ovf"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, "⟦$1/$2⟧")
    .replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\u2212/g, "-").replace(/(\d)\u00a0(?=\d{3}(?!\d))/g, "$1").replace(/\u00a0/g, " ").trim();
  /** Eigen tolkar for rekneuttrykk: + - · * : / ( ) %, brøk ⟦p/q⟧, blanda tal «2 ⟦1/3⟧», desimalkomma og x. */
  function ev(e, x) {
    const tok = []; const s = String(e).replace(/\s+/g, " "); let i = 0;
    while (i < s.length) { const c = s[i];
      if (c === " ") { i++; continue; }
      let m = /^(\d+(?:,\d+)?)(?: ⟦(\d+)\/(\d+)⟧)?/.exec(s.slice(i)); if (m) { tok.push(m[2] ? { v: +m[1] + m[2] / m[3] } : { v: +m[1].replace(",", ".") }); i += m[0].length; continue; }
      m = /^⟦(\d+)\/(\d+)⟧/.exec(s.slice(i)); if (m) { tok.push({ v: m[1] / m[2] }); i += m[0].length; continue; }
      if (c === "x") { tok.push({ v: x }); i++; continue; }
      if ("+-·*:/()%".indexOf(c) >= 0) { tok.push({ o: c }); i++; continue; }
      throw new Error("ukjent teikn «" + c + "» i " + e); }
    let p = 0; const kik = () => tok[p], ta = () => tok[p++];
    const primar = () => { const t = ta(); if (!t) throw new Error("slutt"); if (t.o === "(") { const v = uttr(); if (!ta() || tok[p - 1].o !== ")") throw new Error("parentes"); return v; } if (t.o === "-") return -faktor(); if ("v" in t) return t.v; throw new Error("venta tal"); };
    const faktor = () => { let v = primar(); while (kik() && kik().o === "%") { ta(); v /= 100; } return v; };
    const ledd = () => { let v = faktor(); for (;;) { const t = kik(); if (!t) return v; if (t.o === "·" || t.o === "*") { ta(); v *= faktor(); } else if (t.o === ":" || t.o === "/") { ta(); v /= faktor(); } else if ("v" in t || t.o === "(") v *= faktor(); else return v; } };
    const uttr = () => { let v = ledd(); for (;;) { const t = kik(); if (t && t.o === "+") { ta(); v += ledd(); } else if (t && t.o === "-") { ta(); v -= ledd(); } else return v; } };
    const v = uttr(); if (p !== tok.length) throw new Error("rest i " + e); return v;
  }
  /** Alle tal i ein tekst i rekkjefølgje. Brøk og blanda tal blir eitt tal. */
  const tal = s => [...rein(s).matchAll(/(-?\d+(?:,\d+)?)(?: ⟦(\d+)\/(\d+)⟧)?|⟦(\d+)\/(\d+)⟧/g)].map(m => m[4] ? m[4] / m[5] : m[2] ? +m[1] + m[2] / m[3] : +m[1].replace(",", "."));
  const rund = (v, d) => Math.floor(v * 10 ** d + 0.5 + 1e-9) / 10 ** d;
  const likn = u => { const [v, h] = rein(u).split("="); return { likn: [v, h] }; };
  const brokTal = u => { const m = /⟦(\d+)\/(\d+)⟧/.exec(rein(u)); return m ? [+m[1], +m[2]] : null; };
  const REKN = /^(Rekn ut|Legg saman|Trekk frå|Gong saman|Del)(?=[\s.])/;
  const S = {};
  const uttrykkType = id => { S[id] = (q, u) => REKN.test(q) ? ev(rein(u)) : null; };
  ["1.5", "1.6", "p.tal.rekkje", "p.tal.neg", "2.2", "2.3", "2.4", "2.5", "p.tal.hovud", "4.1", "3.5"].forEach(uttrykkType);
  S["3.5"] = (q, u) => /^Skriv som desimaltal/.test(q) ? ev(rein(u)) : null;
  S["1.1"] = (q, u, T) => REKN.test(q) ? ev(rein(u)) : /tallinja og går \d+ steg mot høgre/.test(q) ? T[0] + T[1] : null;
  S["1.2"] = (q, u, T) => REKN.test(q) ? ev(rein(u)) : /Han søkk med/.test(q) ? T[0] - T[1] : null;
  S["1.3"] = (q, u, T) => REKN.test(q) ? ev(rein(u)) : /^Kor mykje større er/.test(q) ? T[0] - T[1] : null;
  S["1.4"] = (q, u) => { const v = tal(u); return /størst/.test(q) ? { val: Math.max(...v) } : /minst/.test(q) ? { val: Math.min(...v) } : null; };
  S["1.7"] = (q, u, T) => /stige/.test(q) ? T[0] + T[1] : /fall temperaturen/.test(q) ? T[0] - T[1] : /skil det/.test(q) ? T[1] - T[0] : /steig temperaturen \d+ gradar kvar time i \d+ timar/.test(q) ? T[0] + T[1] * T[2] : /Termometeret viste .* gradar varmare/.test(q) ? T[0] + T[1] : null;
  S["4.2"] = (q, u, T) => REKN.test(q) ? ev(rein(u)) : /av ei kake om morgonen og .* om kvelden/.test(q) ? { v: T[0] + T[1], under1: true } : /km til butikken og .* km vidare til skulen/.test(q) ? T[0] + T[1] : null;
  const avrund = (q, u) => { const m = /^Rund av til (éin desimal|to desimalar|næraste (\d+))\./.exec(q); if (!m) return null; if (m[2]) { const N = +m[2]; return Math.round(ev(rein(u)) / N) * N; } const d = m[1] === "éin desimal" ? 1 : 2; return { v: rund(ev(rein(u)), d), desimalar: d }; };
  S["2.6"] = avrund;
  S["p.tal.avrund"] = (q, u, T, o) => { if (/beste overslaget/.test(q)) { const eks = ev(rein(u)), alt = o.retting.oh.map(a => +rein(a).replace(/\s/g, "").replace(",", ".")); let best = 0; alt.forEach((a, i) => { if (Math.abs(a - eks) < Math.abs(alt[best] - eks)) best = i; }); return { val: alt[best], unik: alt.filter(a => Math.abs(Math.abs(a - eks) - Math.abs(alt[best] - eks)) < 1e-9).length === 1 }; } return avrund(q, u); };
  S["2.7"] = (q, u, T) => /betaler med/.test(q) ? T[2] - T[0] * T[1] : /per stykk\. Kva kostar det til saman/.test(q) ? T[0] * T[1] : /kostar [\d,]+ kr til saman\. Kva kostar éin/.test(q) ? T[1] / T[0] : null;
  S["3.1"] = (q, u, T) => { if (/^(Forkort brøken|Skriv brøken i enklaste form)/.test(q)) { const b = brokTal(u); return { v: b[0] / b[1], enklast: true }; } return /^\d+ av \d+ .*enklaste form/.test(q) ? { v: T[0] / T[1], enklast: true } : null; };
  S["3.2"] = (q, u) => { const r = rein(u); let m = /^⟦(\d+)\/(\d+)⟧ = ⟦\?\/(\d+)⟧$/.exec(r); if (m) return m[1] * m[3] / m[2]; m = /^⟦(\d+)\/(\d+)⟧ = ⟦(\d+)\/\?⟧$/.exec(r); if (m) return m[2] * m[3] / m[1]; m = /nemnaren blir (\d+)\./.exec(q); if (m) { const b = brokTal(u); return { v: b[0] / b[1], nemnar: +m[1] }; } return null; };
  S["3.4"] = (q, u) => /^Skriv som brøk i enklaste form/.test(q) ? { v: ev(rein(u)), enklast: true } : null;
  S["3.6"] = (q, u, T) => /^Finn brøkdelen/.test(q) ? ev(rein(u).replace(" av ", " · ")) : /kr og bruker .* av pengane/.test(q) ? T[0] * T[1] : /av eit tal er \d+\. Kva er talet/.test(q) ? T[1] / T[0] : null;
  S["4.3"] = (q, u, T) => REKN.test(q) ? ev(rein(u)) : /liter saft\. Du drikk/.test(q) || /meter tau\. Du klipper av/.test(q) ? T[0] - T[1] : null;
  S["p.brok.pm"] = (q, u, T) => REKN.test(q) ? ev(rein(u)) : /liter vatn\. Du hellar ut/.test(q) ? T[0] - T[1] : /km til skulen og .* km vidare/.test(q) ? T[0] + T[1] : null;
  S["p.brok.del"] = (q, u, T) => /^På ein skule går det/.test(q) ? T[0] * T[1] : /^Ein biltur er/.test(q) ? T[0] - T[0] * T[1] : /har lese \d+ sider\. Det er/.test(q) ? T[0] / T[1] : null;
  S["p.brok.konv"] = (q, u) => /^Skriv som prosent/.test(q) ? ev(rein(u)) * 100 : /^Skriv som desimaltal/.test(q) ? ev(rein(u)) : /^Skriv som brøk i enklaste form/.test(q) ? { v: ev(rein(u)), enklast: true } : null;
  S["5.1"] = (q, u) => /^Skriv som desimaltal/.test(q) ? ev(rein(u)) : null;
  S["5.2"] = (q, u) => /^Skriv som prosent/.test(q) ? ev(rein(u)) * 100 : null;
  S["5.3"] = (q, u, T) => /^(Finn|Rekn ut i hovudet:) [\d,]+ % av/.test(q) ? T[0] * T[1] / 100 : /^Ein sykkel kostar \d+ kr\. Du har spart/.test(q) ? T[0] * T[1] / 100 : null;
  S["5.4"] = (q, u, T) => /Det er \d+ % rabatt\. Kva kostar vara no/.test(q) ? T[0] * (100 - T[1]) / 100 : /Du får \d+ % rabatt\. Kor mange kroner sparer du/.test(q) ? T[0] * T[1] / 100 : /sett ned frå \d+ kr til [\d,]+ kr/.test(q) ? (T[0] - T[1]) / T[0] * 100 : null;
  S["5.5"] = (q, u, T) => /^\d+ av \d+ .*Kor mange prosent er det/.test(q) || /^Kor mange prosent er \d+ av \d+/.test(q) ? T[0] / T[1] * 100 : /^Skriv brøken som prosent/.test(q) ? ev(rein(u)) * 100 : null;
  S["p.pros.del"] = (q, u, T) => /^Finn \d+ % av/.test(q) ? T[0] * T[1] / 100 : /^Kor mange prosent er [\d,]+ av \d+/.test(q) ? T[0] / T[1] * 100 : /av publikum .* Det var \d+ barn/.test(q) ? T[1] * 100 / T[0] : null;
  S["n.s.prosent"] = (q, u, T) => /går det \d+ elevar\. \d+ % av dei/.test(q) || /Målet er \d+ kr\. Dei har fått inn \d+ %/.test(q) ? { delar: [T[0] * T[1] / 100, T[0] - T[0] * T[1] / 100, 100 - T[1]] } : null;
  S["n.s.brok"] = (q, u, T) => { if (/les .* av ei bok på måndag og .* på tysdag\. Boka har \d+ sider/.test(q)) { const s = T[0] + T[1]; return { delar: [s, 1 - s, T[2] * (1 - s)] }; }
    if (/^Ein pizza er delt i \d+ like store stykke\. \S+ et \d+ stykke, og \S+ et \d+ stykke/.test(q)) { const [s, a, c] = T; return { delar: [a / s, (a + c) / s, (s - a - c) / s] }; } return null; };
  ["8.1", "8.3"].forEach(id => { S[id] = (q, u) => /^Løys likninga/.test(q) ? likn(u) : null; });
  S["8.2"] = (q, u, T) => /^Løys likninga/.test(q) ? likn(u) : /like store pakkar veg \d+ gram/.test(q) ? T[1] / T[0] : null;
  S["8.6"] = (q, u) => { if (!/^Løys ulikskapen/.test(q)) return null; const m = /^(.+?) ([<>]) (.+)$/.exec(rein(u)); const c0 = ev(m[1], 0), k = ev(m[1], 1) - c0, g = (ev(m[3]) - c0) / k, op = k > 0 ? m[2] : (m[2] === "<" ? ">" : "<"); return { ulik: "x" + op + (Math.round(g * 1e9) / 1e9) }; };
  S["8.7"] = (q, u, T) => /kr i inngang og \d+ kr per løype\..* betalte \d+ kr/.test(q) || /har \d+ kr og sparer \d+ kr kvar veke\..* \d+ kr til saman/.test(q) || /leigast for \d+ kr pluss \d+ kr per time\. Leiga kosta \d+ kr/.test(q) ? (T[2] - T[0]) / T[1] : null;
  S["8.8"] = (q, u, T) => { const m = /^Er x = (-?\d+) ei løysing av likninga/.exec(q); if (!m) return null; const [v, h] = rein(u).split("="); return { ja: Math.abs(ev(v, +m[1]) - ev(h, +m[1])) < 1e-9 }; };
  S["p.likn.tekst"] = (q, u, T) => /gongar det med \d+ og legg til \d+, får eg \d+/.test(q) ? (T[2] - T[1]) / T[0] : /veg \d+ gonger så mykje som .* Til saman veg dei \d+ hekto/.test(q) ? T[1] / (T[0] + 1) : /er \d+ cm lengre enn det er breitt\. Omkrinsen er \d+ cm/.test(q) ? (T[1] / 2 - T[0]) / 2 : null;
  S["n.s.likning"] = (q, u, T, o) => { if (!/sel lodd til \d+ kr stykket\. Dei har fått \d+ kr i gåver, og til saman har dei no \d+ kr/.test(q)) return null; const M2 = tal(o.delsporsmal[1].sporsmal)[0]; return { delar: [(T[2] - T[1]) / T[0], (M2 - T[2]) / T[0]] }; };
  /* v9.1 (4b1): ulikskapar (M07-07), sentralmål (M07-08) og data (M07-09). Tala blir lesne frå den viste oppgåva og rekna med eigne funksjonar her, ikkje med generatorkoden. */
  const snitt = a => a.reduce((x, y) => x + y, 0) / a.length, sortert = a => a.slice().sort((x, y) => x - y);
  const median = a => { const s = sortert(a), k = s.length; return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2; };
  const typetal = a => { const c = new Map(); a.forEach(v => c.set(v, (c.get(v) || 0) + 1)); const m = Math.max(...c.values()), v = [...c].filter(e => e[1] === m).map(e => e[0]); return v.length === 1 ? v[0] : NaN; };
  const rader = u => [...String(u).matchAll(/<td>([^<]*)<\/td><td>([^<]*)<\/td>/g)].map(m => [m[1], +m[2]]);
  S["11.1"] = (q, u) => /^Finn gjennomsnittet\.$/.test(q) ? snitt(tal(u)) : null;
  S["11.2"] = (q, u) => /^Finn medianen\.$/.test(q) ? median(tal(u)) : null;
  S["11.3"] = (q, u) => /^Finn typetalet\.$/.test(q) ? typetal(tal(u)) : null;
  S["p.stat.sentral"] = (q, u) => /: finn gjennomsnittet\.$/.test(q) ? snitt(tal(u)) : /: finn medianen\.$/.test(q) ? median(tal(u)) : /: finn typetalet\.$/.test(q) ? typetal(tal(u)) : /: finn variasjonsbreidda\.$/.test(q) ? Math.max(...tal(u)) - Math.min(...tal(u)) : null;
  S["p.stat.sektor"] = (q, u, T) => /^I ei undersøking svarte \d+ av \d+ «[^»]+»\. Kor mange gradar/.test(q) ? T[0] / T[1] * 360 : /^I eit sektordiagram over \d+ elevar har sektoren for «[^»]+» ein vinkel på \d+°\. Kor mange elevar/.test(q) ? T[1] / 360 * T[0] : null;
  S["n.stat.soyle"] = (q, u, T, o) => { const f = String(o.figur), top = Math.max(...[...f.matchAll(/<text[^>]*text-anchor="end"[^>]*>(\d+)<\/text>/g)].map(m => +m[1]));
    const sylar = [...f.matchAll(/<rect[^>]*height="([\d.]+)"[^>]*\/><text[^>]*>([^<]+)<\/text>/g)].map(m => ({ k: m[2], v: Math.round(+m[1] / 160 * top) })); if (sylar.length < 4 || !(top > 0)) throw new Error("fann ikkje søylene");
    let m; if (/Kor mange er det til saman\?$/.test(q)) return sylar.reduce((a, x) => a + x.v, 0);
    if ((m = /Kor mykje skil det mellom (\S+) og (\S+)\?$/.exec(q))) return Math.abs(sylar.find(x => x.k === m[1]).v - sylar.find(x => x.k === m[2]).v);
    if (/Finn gjennomsnittet\. Rund av til éin desimal\.$/.test(q)) return Math.floor(snitt(sylar.map(x => x.v)) * 10 + 0.5 + 1e-9) / 10;
    if (/Kva kategori har høgast verdi\?$/.test(q)) { const mx = Math.max(...sylar.map(x => x.v)); if (sylar.filter(x => x.v === mx).length !== 1) throw new Error("fleire like høge søyler"); return { valg: t => t === sylar.find(x => x.v === mx).k }; }
    return null; };
  const ulik = s => { const m = /^(.+?)\s*(<|>|≤|≥)\s*(.+)$/.exec(rein(s)); if (!m) throw new Error("ulikskap: " + s); return { l: m[1], op: m[2], r: m[3] }; };
  const sann = (s, x) => { const z = ulik(s), l = ev(z.l, x), r = ev(z.r, x); return z.op === "<" ? l < r : z.op === ">" ? l > r : z.op === "≤" ? l <= r : l >= r; };
  S["n.ulik.test"] = (q, u) => { let m;
    if ((m = /^Er x = (\d+) ei løysing av ulikskapen\?$/.exec(q))) { const x = +m[1], z = ulik(u), ok = sann(u, x), fasit = ok ? "Ja" : (z.op === "<" || z.op === "≤") ? "Nei, venstre side blir for stor" : "Nei, venstre side blir for liten"; return { valg: t => t === fasit }; }
    if ((m = /^Kva av tala (.+) er (ikkje )?ei løysing av ulikskapen\?$/.exec(q))) { const ikkje = !!m[2]; if (tal(m[1]).length !== 4) throw new Error("ikkje fire tal"); return { valg: t => sann(u, +t) === !ikkje }; }
    if ((m = /^Kva ulikskap har x = (\d+) som løysing\?$/.exec(q))) { const x = +m[1]; return { valg: t => sann(t, x) }; }
    return null; };
  S["n.ulik.tekst"] = (q, u, T) => /^Klassen har/.test(q) ? Math.floor((T[0] - T[1] - T[2]) / T[3]) : /^Ein heis tek maks/.test(q) ? Math.floor((T[0] - T[1]) / T[2]) : /^Ein taxi tek/.test(q) ? Math.floor((T[2] - T[0]) / T[1]) : /Kor mange .* rekk pengane til\?$/.test(q) && T.length === 2 ? Math.floor(T[0] / T[1]) : null;
  S["n.stat.velsentral"] = (q, u) => { const d = tal(u), s = sortert(d), k = s.length; let rett;
    if (/beste biletet av/.test(q)) { if (!(s[k - 1] > 3 * s[k - 2]) || !(snitt(d) > 1.3 * median(d))) throw new Error("ingen tydeleg ekstremverdi"); rett = "Median"; }
    else if (/oftast blir selt|vanlegast i klassen/.test(q)) { if (Number.isNaN(typetal(d))) throw new Error("ikkje eitt typetal"); rett = "Typetal"; }
    else if (/bruker alle verdiane/.test(q)) { if (!(s[k - 1] - s[0] <= 0.3 * snitt(d)) || k < 5) throw new Error("for stor spreiing"); rett = "Gjennomsnitt"; }
    else return null; return { valg: t => t === rett }; };
  S["n.stat.sorter"] = (q, u) => { let m; const d = tal(u);
    if (/Sorter tala frå minst til størst\. Kva tal står i midten\?$/.test(q)) { if (d.length % 2 === 0) throw new Error("partal"); return sortert(d)[(d.length - 1) / 2]; }
    if ((m = /Sorter tala frå størst til minst\. Kva tal står på plass nummer (\d)\?$/.exec(q))) return sortert(d).reverse()[+m[1] - 1];
    if (/Kor mange elevar svarte til saman\?$/.test(q)) return rader(u).reduce((a, x) => a + x[1], 0);
    if ((m = /Kor mange fleire valde (\S+) enn (\S+)\?$/.exec(q))) { const r = rader(u); return r.find(x => x[0] === m[1])[1] - r.find(x => x[0] === m[2])[1]; }
    return null; };
  S["n.stat.framstilling"] = (q, u) => { const r = rader(u), sum100 = r.reduce((a, x) => a + x[1], 0) === 100 && r.length >= 3, tid = r.length >= 4 && r.every(x => /^\d+$/.test(x[0])) && r.every((x, i) => !i || +x[0] > +r[i - 1][0]); let m, fasit;
    if (/vise utviklinga over tid\. Kva framstilling passar best\?$/.test(q)) { if (!tid) throw new Error("tabellen er ikkje ei tidsrekkje"); fasit = t => t === "Linjediagram"; }
    else if (/kor stor del kvar gruppe utgjer av klassen\. Kva framstilling passar best\?$/.test(q)) { if (!sum100) throw new Error("delane summerer ikkje til 100"); fasit = t => t === "Sektordiagram"; }
    else if (/samanlikne storleiken på kategoriane\. Kva framstilling passar best\?$/.test(q)) { if (tid) throw new Error("tidsrekkje i søyleoppgåve"); fasit = t => t === "Søylediagram"; }
    else if ((m = /Ein elev har vist tala i eit (søylediagram|linjediagram|sektordiagram)\. Kva er grunnen til/.exec(q))) {
      if (m[1] === "sektordiagram") { if (!sum100) throw new Error("delane summerer ikkje til 100"); fasit = t => /delar av ein heilskap/.test(t); }
      else if (m[1] === "linjediagram") { if (!tid) throw new Error("tabellen er ikkje ei tidsrekkje"); fasit = t => /utvikling over tid/.test(t); } else fasit = t => /samanlikne kategoriar/.test(t); }
    else return null; return { valg: fasit }; };
  /* v9.1 (4b2): overslag og vurdering i økonomi (M07-10) og programmering med data (M07-11). Eigen tolking av den viste oppgåva; programma blir køyrde av koyrPython (testverktøy), ikkje av generatorkoden. */
  const rundTil = (x, e) => Math.round(x / e + 1e-9) * e, talAv1 = t => { const m = /(\d+) kr/.exec(rein(t).replace(/(\d) (?=\d{3}\b)/g, "$1")); return m ? +m[1] : NaN; };
  const nærast = (alt, ex, rett) => { const d = alt.map(a => Math.abs(a - ex)); if (!(Math.abs(rett - ex) < Math.min(...alt.filter(a => a !== rett).map(a => Math.abs(a - ex))))) throw new Error("overslaget er ikkje det nærmaste alternativet (" + rett + " mot " + alt.join(", ") + ")"); };
  S["n.oko.overslag"] = (q, u, T, o) => { let m, est, ex; const alt = o.retting.oh.map(talAv1);
    if ((m = /^\S+ ser .* til (\d+) kr\. Kva er det beste overslaget for prisen\?$/.exec(q))) { const x = T[0]; est = rundTil(x, x >= 100 ? 100 : 10); ex = x; }
    else if (/kjøper .* til \d+ kr og .* til \d+ kr\. Kva er det beste overslaget for prisen til saman\?$/.test(q)) { est = rundTil(T[0], 10) + rundTil(T[1], 10); ex = T[0] + T[1]; }
    else if (/^(Ei|Ein) .* kostar [\d,]+ kr\. Kva er det beste overslaget for prisen på \d+ /.test(q)) { est = rundTil(T[0], 10) * T[1]; ex = T[0] * T[1]; }
    else if (/^Du har \d+ kr og vil kjøpe \d+ .* til \d+ kr stykket\. Gjer eit overslag\. Har du nok pengar\?$/.test(q)) { const [P, k, p] = T; est = rundTil(p, 10) * k; ex = p * k; const ja = ex <= P; if ((est <= P) !== ja) throw new Error("overslag og nøyaktig svar gir ulikt svar");
      return { valg: t => { const mm = /^(Ja|Nei), det kostar om lag (.+) kr, og du har (ikkje )?nok$/.exec(rein(t)); if (!mm) return false; const X = +mm[2].replace(/\s/g, ""); return X === est && (mm[1] === "Ja") === ja && (mm[1] === "Ja") === !mm[3]; } }; }
    else if (/kostar \d+ kr og .* kostar \d+ kr\. Kva er det beste overslaget for kor mykje meir/.test(q)) { const e = T[0] >= 100 ? 100 : 10; est = rundTil(T[0], e) - rundTil(T[1], e); ex = T[0] - T[1]; }
    else return null;
    nærast(alt, ex, est); return { valg: t => talAv1(t) === est }; };
  S["n.oko.vurder"] = (q, u, T, o) => { let m;
    if (/^\S+ seier at \d+ .* til \d+ kr stykket kostar \d+ kr\. Er det rimeleg\?$/.test(q)) { const [k, p, Tc] = T, E = rundTil(p, 10) * k, kl = Tc < 0.8 * E ? "lite" : Tc > 1.2 * E ? "stort" : "ok";
      return { valg: t => { t = rein(t); if (kl === "ok") return /^Ja, svaret er rimeleg$/.test(t); const mm = /^Nei, svaret er for (lite|stort)\. Overslaget er om lag (.+) kr$/.exec(t); return !!mm && mm[1] === kl && +mm[2].replace(/\s/g, "") === E; } }; }
    if (/Stemmer det\?$/.test(q)) { const P = T[0], X = T.length >= 5 ? T[1] * T[2] + T[3] * T[4] : T[1] * T[2];
      return { valg: t => { const mm = /^(Ja|Nei), det kostar (.+) kr, og pengane rekk( ikkje)?$/.exec(rein(t)); if (!mm) return false; const Y = +mm[2].replace(/\s/g, ""); if ((mm[1] === "Ja") !== (Y <= P) || (mm[1] === "Ja") === !!mm[3]) return false; return Y === X; } }; }
    if (/Kva er mest sannsynleg feilen\?$/.test(q)) { const [k, p, C] = T, X = k * p, kind = C === k + p ? "la saman" : C === X - p ? "gløymde" : C * 10 === X ? "ti gonger for lite" : C === X + p ? "med éin vare for mykje" : null; if (!kind) throw new Error("ukjend feil: " + C);
      return { valg: t => rein(t).indexOf(kind) >= 0 }; }
    if (/mest rimelege totalprisen\?$/.test(q)) { const [k, p] = T, est = rundTil(p, 10) * k, alt = o.retting.oh.map(talAv1); nærast(alt, k * p, est); return { valg: t => talAv1(t) === est }; }
    return null; };
  S["n.oko.tilbod7"] = (q, u, T, o) => { const rader2 = [...String(u).matchAll(/<td>([ABC])<\/td><td>([^<]*)<\/td>/g)].map(m => m[2]); if (rader2.length !== 3) throw new Error("tabellen har ikkje tre rader"); let verd, best;
    if (/^Kva tilbod er billegast per stykke\?$/.test(q)) { verd = rader2.map(r => { let m; if ((m = /^(\d+) for (\d+) kr$/.exec(r))) return m[2] / m[1]; if ((m = /^(\d+) kr stykket$/.exec(r))) return +m[1]; throw new Error("ukjend rad: " + r); }); best = Math.min(...verd); }
    else if (/^Du skal kjøpe .*\. Kva pakke er billegast per (liter|kilo)\?$/.test(q)) { verd = rader2.map(r => { const m = /^(\d+) (?:liter|kilo) til (\d+) kr$/.exec(r); if (!m) throw new Error("ukjend rad: " + r); return m[2] / m[1]; }); best = Math.min(...verd); }
    else if (/^Ei jakke kostar \d+ kr\. Kva tilbod gir mest avslag\?$/.test(q)) { verd = rader2.map(r => { let m; if ((m = /^(\d+) % rabatt$/.exec(r))) return T[0] * m[1] / 100; if ((m = /^(\d+) kr avslag$/.exec(r))) return +m[1]; throw new Error("ukjend rad: " + r); }); best = Math.max(...verd); }
    else return null;
    if (verd.filter(v => v === best).length !== 1) throw new Error("ikkje eitt klart beste tilbod: " + verd.join(", "));
    const i = verd.indexOf(best), namn7 = "ABC"[i]; return { valg: t => / [ABC]$/.test(rein(t)) && rein(t).endsWith(" " + namn7) }; };
  const progLinjer = o => String(o.kode || "").split("\n");
  S["n.prog7.sum"] = (q, u, T, o) => koyrPython(o.kode);
  S["n.prog7.tel"] = (q, u, T, o) => koyrPython(o.kode);
  S["n.prog7.storst"] = (q, u, T, o) => { if (/<td>/.test(u)) { const fraTab = [...String(u).matchAll(/<td>[^<\d]*(\d+)<\/td>/g)].map(m => +m[1]), fraKode = [...String(o.kode).matchAll(/\[([\d, ]+)\]/g)][0][1].split(",").map(x => +x); if (JSON.stringify(fraTab) !== JSON.stringify(fraKode)) throw new Error("tabellen og lista i programmet har ulike tal"); } return koyrPython(o.kode); };
  /* v9.1 (4c1): brøkfunksjonar (M10-04), kredittkjøp (M10-07) og utforskande økonomi (M10-08). Tala blir lesne frå den viste oppgåva og rekna med eigne funksjonar her. */
  const heiltal = x => { const y = Math.round(x * 1e6) / 1e6; if (!Number.isInteger(y)) throw new Error("ikkje eit heiltal: " + x); return y; };
  S["n.funk.brokfunk"] = (q, u, T, o) => { const mu = /^f\(x\) = ⟦(\d+)\/x⟧(?: \+ (\d+))?$/.exec(rein(u)); if (!mu) throw new Error("ukjend funksjon: " + rein(u)); const k = +mu[1], c = mu[2] ? +mu[2] : 0; let m;
    const INTRO = "Funksjonen er gitt ved uttrykket under. ";
    if ((m = /^Funksjonen er gitt ved uttrykket under\. Kva er f\((\d+)\) ([+-]) f\((\d+)\)\?$/.exec(q))) { if (c) throw new Error("konstantledd i differanse"); const a = +m[1], b = +m[3]; if (!(a < b)) throw new Error("a skal vere mindre enn b"); return heiltal(m[2] === "+" ? k / a + k / b : k / a - k / b); }
    if ((m = /^Funksjonen er gitt ved uttrykket under\. Kva er f\((\d+)\)\?$/.exec(q))) return heiltal(k / +m[1]) + c;
    if ((m = /^Funksjonen er gitt ved uttrykket under\. For kva verdi av x er f\(x\) = (\d+)\?$/.exec(q))) return heiltal(k / +m[1]);
    if ((m = /^Funksjonen er gitt ved uttrykket under\. Kva skjer med verdien f\(x\) når x blir (dobla|tredobla|halvert|ti gonger så stor)\?$/.exec(q))) { const fak = { dobla: 2, tredobla: 3, halvert: 0.5, "ti gonger så stor": 10 }[m[1]], x0 = 6, forhold = (k / (x0 * fak)) / (k / x0); // ny verdi delt på gammal
      const fasit = Math.abs(forhold - 0.5) < 1e-9 ? "f(x) blir halvert" : Math.abs(forhold - 1 / 3) < 1e-9 ? "f(x) blir delt på tre" : Math.abs(forhold - 2) < 1e-9 ? "f(x) blir dobla" : Math.abs(forhold - 0.1) < 1e-9 ? "f(x) blir ti gonger mindre" : null; if (!fasit) throw new Error("ukjend forhold " + forhold); return { valg: t => t === fasit }; }
    if (q === INTRO + "Kva verdi av x kan ein ikkje setje inn i funksjonen?") return { valg: t => t === "Talet null" };
    if (q === INTRO + "Kva skjer med f(x) når x blir svært stor?") return { valg: t => t === "f(x) blir mindre og nærmar seg null" };
    return null; };
  S["n.funk.omvendt"] = (q, u, T, o) => { let m;
    if ((m = /^Når (\d+) personar (.+), tek det (\d+) (timar|dagar)\. Alle jobbar like fort\. Kor lang tid tek det med (\d+) personar\?$/.exec(q))) return heiltal(+m[1] * +m[3] / +m[5]);
    if ((m = /^Når (\d+) personar (.+), tek det (\d+) (timar|dagar)\. Alle jobbar like fort\. Kor mange personar trengst for å bli ferdig på (\d+) (timar|dagar)\?$/.exec(q))) { if (m[4] !== m[6]) throw new Error("ulik eining"); return heiltal(+m[1] * +m[3] / +m[5]); }
    if ((m = /^(Bilen|Bussen|Toget) bruker (\d+) timar på ei strekning når han held (\d+) km\/t\. Kor lang tid bruker han om han held (\d+) km\/t\?$/.exec(q))) return heiltal(+m[2] * +m[3] / +m[4]);
    if ((m = /^(Bilen|Bussen|Toget) bruker (\d+) timar på ei strekning når han held (\d+) km\/t\. Kor fort må han halde for å bruke (\d+) timar\?$/.exec(q))) return heiltal(+m[2] * +m[3] / +m[4]);
    if ((m = /^Ein jobb tek (\d+) (timar|dagar) for éin person\. Kva uttrykk viser tida t når p personar jobbar like fort\?$/.exec(q))) return { valg: t => t === "t = " + m[1] + "/p" };
    if (/^Tabellen viser to omvendt proporsjonale storleikar\. Finn talet som manglar\.$/.test(q)) { const r = [...String(u).matchAll(/<td>(\d+)<\/td><td>(\d+|\?)<\/td>/g)].map(x => [+x[1], x[2] === "?" ? null : +x[2]]), kjende = r.filter(x => x[1] !== null), mist = r.filter(x => x[1] === null); if (mist.length !== 1 || kjende.length !== 3) throw new Error("tabellen har ikkje eitt manglande tal");
      const k = kjende[0][0] * kjende[0][1]; if (!kjende.every(x => x[0] * x[1] === k)) throw new Error("produktet x · y er ikkje konstant"); return heiltal(k / mist[0][0]); }
    return null; };
  S["n.funk.brokgraf"] = (q, u, T, o) => { let m;
    if (/^Tabellen viser verdiar for x og y\. Kva funksjonstype passar\?$/.test(q)) { const r = [...String(u).matchAll(/<td>(\d+)<\/td><td>(\d+)<\/td>/g)].map(x => [+x[1], +x[2]]); if (r.length !== 4) throw new Error("tabellen har ikkje fire rader");
      const y = r.map(x => x[1]), x = r.map(a => a[0]), d1 = [1, 2, 3].map(i => y[i] - y[i - 1]), konstProd = r.every(a => a[0] * a[1] === r[0][0] * r[0][1]), lin = d1.every(d => d === d1[0]) && x.every((v, i) => !i || v - x[i - 1] === x[1] - x[0]), eksp = y[0] > 0 && [1, 2, 3].every(i => y[i] * y[0] === y[1] * y[i - 1]) && y[1] > y[0] && x.every((v, i) => !i || v - x[i - 1] === 1), kv = d1[1] - d1[0] === d1[2] - d1[1] && d1[1] !== d1[0] && x.every((v, i) => !i || v - x[i - 1] === 1);
      const sant = [lin, eksp, konstProd, kv]; if (sant.filter(Boolean).length !== 1) throw new Error("tabellen er ikkje eintydig: " + sant.join()); const fasit = ["Lineær funksjon", "Eksponentialfunksjon", "Brøkfunksjon", "Andregradsfunksjon"][sant.indexOf(true)]; return { valg: t => t === fasit }; }
    if (/^Kva for ein av funksjonane (har ein graf som ikkje kryssar nokon av aksane|er ein brøkfunksjon)\?$/.test(q)) { const alt = rein(u).split(/,\s+/), brok = alt.filter(a => /^y = \d+\/x$/.test(a)); if (alt.length !== 4 || brok.length !== 1) throw new Error("alternativa: " + alt.join("|")); return { valg: t => t === brok[0] }; }
    if ((m = /^Punktet \((\d+), (\d+)\) ligg på grafen til ein brøkfunksjon f\(x\) = k\/x\. Kva er k\?$/.exec(q))) return +m[1] * +m[2];
    if ((m = /^Punktet \((\d+), (\d+)\) ligg på grafen til ein brøkfunksjon f\(x\) = k\/x\. Kva er f\((\d+)\)\?$/.exec(q))) return heiltal(+m[1] * +m[2] / +m[3]);
    return null; };
  S["n.oko.avbetaling"] = (q, u, T, o) => { let m;
    if ((m = /^(.+) kostar (\d+) kr kontant\. På avbetaling betaler du (\d+) kr i månaden i (\d+) månadar(?:, pluss (\d+) kr i etableringsgebyr)?\. Kor mykje dyrare er avbetalinga\?$/.exec(q))) { const diff = +m[4] * +m[3] + (m[5] ? +m[5] : 0) - +m[2]; if (diff <= 0) throw new Error("avbetalinga er ikkje dyrare"); return diff; }
    if ((m = /^(.+) kostar (\d+) kr kontant\. Avbetaling kostar (\d+) kr meir\. Kor mange prosent dyrare er avbetalinga enn kontantprisen\?$/.exec(q))) return +m[3] / +m[2] * 100;
    if ((m = /^(.+) kostar (\d+) kr kontant og (\d+) kr på avbetaling\. Kor mange prosent dyrare er avbetalinga\?$/.exec(q))) return (+m[3] - +m[2]) / +m[2] * 100;
    if ((m = /^Du kjøper (.+) på avbetaling\. Du betaler (\d+) kr i månaden i (\d+) månadar(?: og (\d+) kr i gebyr)?\. Kor mykje betaler du til saman\?$/.exec(q))) return +m[3] * +m[2] + (m[4] ? +m[4] : 0);
    if ((m = /^(.+) kostar (\d+) kr\. Du betaler 10 % ekstra for å dele opp betalinga i (\d+) like store beløp\. Kor mykje betaler du per månad\?$/.exec(q))) return heiltal(+m[2] * 1.1 / +m[3]);
    return null; };
  S["n.oko.kreditt"] = (q, u, T, o) => { let m;
    if ((m = /^Du skuldar (\d+) kr på kredittkortet\. Renta er (\d+) % per månad\. Kor mykje er renta første månaden\?$/.exec(q))) return +m[1] * +m[2] / 100;
    if ((m = /^Du skuldar (\d+) kr på eit kredittkort\. Årsrenta er 10 %\. Kor mykje er renta etter eitt år\?$/.exec(q))) return +m[1] / 10;
    if ((m = /^Tabellen viser tre lån med ulik effektiv rente\. Kva lån er (dyrast|billegast)\?$/.exec(q))) { const r = [...String(u).matchAll(/<td>([ABC])<\/td><td>([\d,]+) %<\/td>/g)].map(x => [x[1], +x[2].replace(",", ".")]); if (r.length !== 3) throw new Error("tabellen har ikkje tre lån");
      const ex = Math[m[1] === "dyrast" ? "max" : "min"](...r.map(x => x[1])), kvar = r.filter(x => x[1] === ex); if (kvar.length !== 1) throw new Error("ikkje eitt klart lån"); return { valg: t => t === "Lån " + kvar[0][0] }; }
    if ((m = /^Eit lån har nominell rente ([\d,]+) % og effektiv rente ([\d,]+) %\. Kvifor er den effektive renta høgare\?$/.exec(q))) { if (!(+m[2].replace(",", ".") > +m[1].replace(",", "."))) throw new Error("effektiv rente er ikkje høgare"); return { valg: t => t === "Effektiv rente tek med gebyr og andre kostnader" }; }
    if ((m = /^Du betaler ikkje rekninga på (\d+) kr\. Du får (\d+) % rente for éin månad\. Kor mykje skuldar du då\?$/.exec(q))) return +m[1] * (100 + +m[2]) / 100;
    if ((m = /^Du skuldar (\d+) kr\. Siste månad fekk du (\d+) kr i renter\. Kor mange prosent rente er det per månad\?$/.exec(q))) return +m[2] / +m[1] * 100;
    return null; };
  S["n.oko.konsekvens"] = (q, u, T, o) => { let m;
    if (/^Du skuldar \d+ kr på kredittkortet og betaler berre minstebeløpet på \d+ kr kvar månad\. Kva er den viktigaste konsekvensen\?$/.test(q)) return { valg: t => /^Gjelda blir nedbetalt seint, og du betaler meir i renter/.test(t) };
    if (/^Ein butikk tilbyr «kjøp no, betal seinare» på ein jakke til \d+ kr\. Kva er dette eigentleg\?$/.test(q)) return { valg: t => /^Ein kreditt/.test(t) };
    if (/^Ei rekning på \d+ kr er rentefri i 30 dagar\. Kvifor kan dette likevel bli dyrt\?$/.test(q)) return { valg: t => /^Rente og gebyr kan kome etter perioden/.test(t) };
    if ((m = /^Du skuldar (\d+) kr\. Renta er (\d+) % per månad, og du betaler (\d+) kr\. Kor mykje av betalinga går til å betale ned sjølve gjelda\?$/.exec(q))) { const ned = +m[3] - +m[1] * +m[2] / 100; if (ned <= 0) throw new Error("betalinga dekkjer ikkje renta"); return ned; }
    if ((m = /^Du skuldar (\d+) kr og renta er (\d+) % per månad\. Du betaler (\d+) kr denne månaden\. Kva skjer med gjelda\?$/.exec(q))) { const r = +m[1] * +m[2] / 100, b = +m[3]; if (b === r) throw new Error("betaling lik renta"); return { valg: t => b < r ? /^Gjelda aukar, fordi renta er større enn betalinga$/.test(t) : /^Gjelda minkar, fordi betalinga er større enn renta$/.test(t) }; }
    return null; };
  S["n.oko.prosjektplan"] = (q, u, T, o) => { let m;
    const SCEN = [[/^Du vil finne ut om månadskort på bussen lønner seg\./, "Kor mange reiser du gjer i månaden"], [/^Du vil finne ut om du bør byte mobilabonnement\./, "Kor mange GB du faktisk bruker i månaden"], [/^Du vil spare til ein sykkel som kostar/, "Kor mykje du kan spare kvar månad"], [/^Du vil finne ut kva du bruker pengar på\./, "Kva du kjøper i løpet av månaden"], [/^Du vil sjå kva straumen kostar\./, "Kor mykje straum kvart apparat bruker"], [/^Du vil vite om trening til/, "Kor ofte du trenar kvar månad"]];
    if (/ Kva data treng du i tillegg for å svare\?$/.test(q)) { const s = SCEN.find(x => x[0].test(q)); if (!s) throw new Error("ukjend scenario"); return { valg: t => t === s[1] }; }
    if (/ Kva er den beste problemstillinga for ei undersøking\?$/.test(q)) { const GOD = ["Kor mykje kan eg spare per år ved å velje eit billegare abonnement?", "Kva kostar snacksen min per år, og kva kunne eg brukt pengane til?", "Kor lang tid tek det å spare nok til PC-en?", "Lønner månadskort seg for meg samanlikna med enkeltbillettar?"]; return { valg: t => GOD.indexOf(t) >= 0 }; }
    if (/ Kva er neste steg\?$/.test(q)) { const NESTE = [[/^Du har ei problemstilling/, "Lage ein plan for kva data du treng"], [/^Du har laga ein plan/, "Samle inn data"], [/^Du har registrert utgiftene/, "Rekne ut og samanlikne"], [/^Du har rekna ut gjennomsnittet/, "Trekkje ein konklusjon"], [/^Du har ein konklusjon/, "Presentere resultatet"]], s = NESTE.find(x => x[0].test(q)); if (!s) throw new Error("ukjend tilstand"); return { valg: t => t === s[1] }; }
    if ((m = /^Du undersøker kva (.+) kostar deg\. Du bruker (\d+) kr i månaden på (.+)\. Eit år har 12 månadar\. Kor mykje blir det per år\?$/.exec(q))) { if (m[1] !== m[3]) throw new Error("ulik vane"); return 12 * +m[2]; }
    if ((m = /^Du undersøker kva pengebruken din er\. Du bruker (\d+) kr i månaden på (.+)\. Du bruker (\d+) kr i månaden på (.+)\. Eit år har 12 månadar\. Kor mykje blir det per år til saman\?$/.exec(q))) { if (m[2] === m[4]) throw new Error("same vane to gonger"); return 12 * (+m[1] + +m[3]); }
    return null; };
  S["n.oko.samanlikn"] = (q, u, T, o) => { let m;
    if ((m = /^Abonnement A kostar (\d+) kr per månad\. Abonnement B kostar (\d+) kr pluss (\d+) kr per GB over (\d+) GB\. Du bruker (\d+) GB per månad\. Kva er billegast, og kva kostar det per månad\?$/.exec(q))) { const [A, bs, p, fri, g] = m.slice(1).map(Number), B = bs + p * Math.max(0, g - fri); if (A === B) throw new Error("like dyre"); const fasit = A < B ? "A, " + A + " kr" : "B, " + B + " kr"; return { valg: t => t === fasit }; }
    if ((m = /^(.+) kostar (\d+) kr per månad og (.+) kostar (\d+) kr per månad\. Eit år har 12 månadar\. Kor mykje sparer du per år ved å velje den billegaste\?$/.exec(q))) return 12 * Math.abs(+m[2] - +m[4]);
    if ((m = /^Abonnement A kostar (\d+) kr per månad\. Abonnement B kostar (\d+) kr pluss (\d+) kr per GB over (\d+) GB\. Ved kor mange GB per månad kostar dei like mykje\?$/.exec(q))) { const [A, bs, p, fri] = m.slice(1).map(Number); return heiltal(fri + (A - bs) / p); }
    if ((m = /^Du kan kjøpe (.+) til (\d+) kr eller leige for (\d+) kr per gong\. Kor mange gonger må du leige for at det blir like dyrt som å kjøpe\?$/.exec(q))) return heiltal(+m[2] / +m[3]);
    if ((m = /^Eit månadskort på treningssenteret kostar (\d+) kr\. Eit klippekort med (\d+) gonger kostar (\d+) kr\. Kor mykje kostar éin gong med klippekortet\?$/.exec(q))) return heiltal(+m[3] / +m[2]);
    return null; };
  S["n.oko.konklusjon"] = (q, u, T, o) => { let m;
    if ((m = /^Ein elev spurde (\d+) vener på eit trinn med (\d+) elevar\. Eleven konkluderer med at alle ungdommar bruker (\d+) kr i månaden på (.+)\. Kva er hovudsvakheita\?$/.exec(q))) { if (!(+m[1] <= 0.1 * +m[2])) throw new Error("utvalet er ikkje lite"); return { valg: t => t === "Utvalet er for lite og ikkje representativt" }; }
    if ((m = /^Ein elev spurde (\d+) vener\. Eleven konkluderer med at alle på trinnet med (\d+) elevar bruker (\d+) kr i månaden på (.+)\. Kva ville gjort konklusjonen sterkare\?$/.exec(q))) return { valg: t => t === "Fleire og meir varierte svar" };
    if ((m = /^Ei gruppe med 3 elevar bruker (\d+), (\d+) og (\d+) kr i månaden på (.+)\. Ola reknar ut gjennomsnittet og seier at ein vanleg elev bruker (\d+) kr\. Kva er svakheita\?$/.exec(q))) { const v = [+m[1], +m[2], +m[3]], snitt = (v[0] + v[1] + v[2]) / 3, med = v.slice().sort((a, b) => a - b)[1]; if (Math.abs(snitt - +m[5]) > 1e-9) throw new Error("gjennomsnittet stemmer ikkje"); if (!(snitt > 2 * med)) throw new Error("gjennomsnittet er ikkje dratt opp"); return { valg: t => /^Gjennomsnittet blir dratt opp av éin høg verdi, så medianen passar betre$/.test(t) }; }
    if (/^Ei undersøking blant \d+ elevar viser at dei som .+, har .+\. Ein elev konkluderer med at det første gir det andre\. Kva er svakheita\?$/.test(q)) return { valg: t => t === "Ein samanheng viser ikkje at det eine fører til det andre" };
    if (/^Du vil vite kva elevane på ein skule med \d+ elevar bruker på .+\. Kva utval gir den sikraste konklusjonen\?$/.test(q)) return { valg: t => t === "Tilfeldig valde elevar frå alle klassetrinn" };
    return null; };
  /** Verdien av ein fasit (string eller tal) som tal. */
  const fasitTal = f => { const s = String(f).replace(/^x=/, "").replace(",", "."); const b = /^(-?\d+)\/(\d+)$/.exec(s); return b ? b[1] / b[2] : +s; };
  const like = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a));
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  /** Kontrollerer éi oppgåve. Returnerer "" når fasiten stemmer, elles ein kort feiltekst. */
  function kontroller(id, o) {
    const f = S[id]; if (!f) return "ingen uavhengig reknefunksjon";
    const q = rein(o.sporsmal), u = o.uttrykk, T = tal(o.sporsmal); let e;
    try { e = f(q, u, T, o); } catch (x) { return "tolkefeil: " + x.message + " · " + q.slice(0, 60); }
    if (e == null) return "ukjend mal: " + q.slice(0, 70);
    if (typeof e === "number") return like(e, fasitTal(o.fasit)) ? "" : "rekna " + e + " ≠ fasit " + o.fasit + " · " + q.slice(0, 50) + " " + rein(u);
    if ("delar" in e) { if (!o.delsporsmal || o.delsporsmal.length !== e.delar.length) return "tal delspørsmål"; const feil = e.delar.map((v, i) => like(v, fasitTal(o.delsporsmal[i].fasit)) ? "" : String.fromCharCode(97 + i) + ") rekna " + v + " ≠ " + o.delsporsmal[i].fasit).filter(Boolean); return feil.length ? feil.join("; ") + " · " + q.slice(0, 50) : ""; }
    if ("valg" in e) { const oh = o.retting.oh, ok = oh.map(a => !!e.valg(rein(a))); return ok.filter(Boolean).length === 1 && ok[o.retting.k] ? "" : "valg: " + ok.filter(Boolean).length + " alternativ stemmer, rett nøkkel " + o.retting.k + " · " + q.slice(0, 60) + " " + rein(u).slice(0, 40) + " | " + oh.join(" | "); }
    if ("val" in e) { const vist = rein(o.retting.oh[o.retting.k]).replace(/\s/g, "").replace(",", "."); if (e.unik === false) return "to alternativ er like nær · " + rein(u); return like(+vist, e.val) ? "" : "rett alternativ " + vist + " ≠ rekna " + e.val; }
    if ("ja" in e) { const vist = rein(o.retting.oh[o.retting.k]); return /^Ja/.test(vist) === e.ja ? "" : "ja/nei feil: " + q; }
    if ("ulik" in e) { const fs = String(o.fasit).replace(/\s/g, ""); return fs === e.ulik.replace(/\s/g, "") ? "" : "ulikskap rekna " + e.ulik + " ≠ fasit " + fs; }
    if ("likn" in e) { const x = fasitTal(o.fasit), [v, h] = e.likn; if (!like(ev(v, x), ev(h, x))) return "innsetjing x = " + x + " stemmer ikkje i " + rein(u); if (like(ev(v, x + 1), ev(h, x + 1))) return "likninga har ikkje éi løysing: " + rein(u); return ""; }
    if ("v" in e) { const fs = String(o.fasit); if (!like(e.v, fasitTal(fs))) return "rekna " + e.v + " ≠ fasit " + fs + " · " + q.slice(0, 40) + " " + rein(u);
      if (e.enklast) { const b = /^(-?\d+)\/(\d+)$/.exec(fs); if (b && gcd(+b[1], +b[2]) !== 1) return "fasit ikkje i enklaste form: " + fs; }
      if (e.nemnar) { const b = /^(\d+)\/(\d+)$/.exec(fs); if (!b || +b[2] !== e.nemnar) return "fasit har ikkje nemnaren " + e.nemnar + ": " + fs; }
      if (e.under1 && !(e.v < 1)) return "konteksten tillèt ikkje meir enn heile (" + fs + ") · " + q.slice(0, 50);
      if (e.desimalar) { const d = (/,(\d+)$/.exec(fs) || ["", ""])[1].length; if (d !== e.desimalar) return "fasit har " + d + " desimalar, ikkje " + e.desimalar + ": " + fs; }
      return ""; }
    return "ukjend kontrolltype";
  }
  return { kontroller, ev, rein, tal, S };
})();
/** Eksportert for dokumentasjon av den faglege gjennomgangen (dokumentasjon/OVERLEVERING.md). */
export { UAVH7 };
/** Dekningsmåling for 7.-poolen (same definisjon som DOKUMENT: DEKNING 7. TRINN). Blir rekna éin gong per køyring. */
let DEKNING7 = null;
function dekning7() {
  if (DEKNING7) return DEKNING7;
  const per = {}, lv = { V1: 0, V2: 0, V3: 0 };
  L.oppgavetyparFor(7).forEach(id => { const s = new Set(); for (let i = 1; i <= 20000 && s.size < C.OPPGAVEBANK.nivaA; i++) { const o = M.lag(id, (i * 2654435761) >>> 0 || 1, 7); if (o) s.add(o.nokkel); }
    const n = s.size >= C.OPPGAVEBANK.nivaA ? "V1" : s.size >= C.OPPGAVEBANK.nivaB ? "V2" : "V3"; lv[n]++; per[id] = { unike: s.size, niva: n }; });
  DEKNING7 = { per, lv, tot: lv.V1 + lv.V2 + lv.V3 }; return DEKNING7;
}
/** Typar som er tekne ut av 7.-poolen i 2b, med grunngjeving (AK8). Tom når ingen er tekne ut. */
const TEKNE_UT_7 = {};
/** vanske: køyr kvalitetsporten (seksjon 5) for oppgåvene på vanskegrad A, B eller C (v9.0 2c). nFro: tal frø per type. */
async function testarV9D(R, node, vanske, nFro) {
  const { gruppe: gruppe0, sjekk } = R, lik = R.lik.bind(R), gruppe = n => gruppe0(vanske ? n.replace("V9-D", "V9-D (vanskegrad " + vanske + ")") : n);
  const ids = vanske ? L.oppgavetyparFor(7).filter(id => M.vanskarForType(7, id).indexOf(vanske) >= 0) : L.oppgavetyparFor(7), N = nFro || (node ? 1000 : 40);
  const lag7 = (id, f) => M.lag(id, f, 7, vanske || undefined);
  gruppe("V9-D1/D2 dekning 7. trinn (AK8)");
  if (vanske) sjekk(ids.length >= 12, "vanskegrad " + vanske + ": " + ids.length + " typar i 7.-poolen");
  else if (node) { const d = dekning7();
    R.maal("V9-D DEKNING 7. TRINN · " + d.tot + " typar · V1 " + d.lv.V1 + " (" + Math.round(100 * d.lv.V1 / d.tot) + " %), V2 " + d.lv.V2 + ", V3 " + d.lv.V3 + " · V2: " + ids.filter(id => d.per[id].niva === "V2").map(id => id + "=" + d.per[id].unike).join(" "));
    sjekk(d.lv.V3 === 0, "AK8: ingen type i variasjonsklasse V3 (" + ids.filter(id => d.per[id].niva === "V3").join(", ") + ")");
    sjekk(d.lv.V1 / d.tot >= C.OPPGAVEBANK.maalAndelA[7], "AK8: minst " + Math.round(100 * C.OPPGAVEBANK.maalAndelA[7]) + " % av typane i variasjonsklasse V1 (" + d.lv.V1 + " av " + d.tot + ")");
  } else R.ikkje("V9-D dekning (krev Node)");
  lik(Object.keys(TEKNE_UT_7).filter(id => ids.indexOf(id) >= 0), [], "typar som er tekne ut, er ikkje i 7.-poolen");
  sjekk(Object.keys(PARAM7).length >= 16 && Object.keys(PARAM7).every(id => L.oppgavetyparFor(7).indexOf(id) >= 0 && M.harTrinnvariant(id)), "PARAM7: parametrar samla per omskriven type, alle i 7.-poolen med trinnvariant (" + Object.keys(PARAM7).length + ")");
  gruppe("V9-D3 kvalitetsport: uavhengig fasit (" + N + " frø per type)");
  { const feil = [], mangla = ids.filter(id => !UAVH7.S[id]);
    lik(mangla, [], "kvar type i 7.-poolen har ein uavhengig reknefunksjon i testen");
    ids.forEach(id => { let f = 0; for (let i = 0; i < N; i++) { const o = lag7(id, (i * 2246822519 + 101) >>> 0); if (!o) { if (vanske) continue; feil.push(id + ": null"); break; } const r = UAVH7.kontroller(id, o); if (r) { feil.push(id + ": " + r); if (++f >= 1) break; } } });
    lik(feil.slice(0, 6), [], "fasit stemmer med uavhengig utrekning for alle " + ids.length + " typar × " + N + " frø"); }
  gruppe("V9-D3 kvalitetsport: språk for 12-åringar");
  { const lange = [], setn = [], fag = [], bm = [], BOKMAAL = /\b(ikke|hva|hvor|hvordan|hvis|jeg|mye|noen|regn ut)\b/i;
    ids.forEach(id => { for (let i = 0; i < N; i++) { const o = lag7(id, (i * 2654435761 + 7) >>> 0); if (!o) continue;
      const tekstar = [o.sporsmal].concat((o.delsporsmal || []).map(d => d.sporsmal));
      tekstar.forEach(t => { const r = UAVH7.rein(t); if (ordTal(r) >= 30 && lange.length < 5) lange.push(id + ": " + ordTal(r) + " ord · " + r.slice(0, 60)); setningar(r).forEach(s => { if (ordTal(s) > 20 && setn.length < 5) setn.push(id + ": " + s.slice(0, 60)); });
        if (FAG10.test(r) && fag.length < 5) fag.push(id + ": " + r.slice(0, 60)); if (BOKMAAL.test(r) && bm.length < 5) bm.push(id + ": " + r.slice(0, 60)); }); } });
    lik(lange, [], "oppgåvetekst (spørsmål og kvart delspørsmål) under 30 ord");
    lik(setn, [], "ingen setning over 20 ord i oppgåveteksten");
    lik(fag, [], "ingen faguttrykk frå 10. trinn i oppgåveteksten");
    lik(bm, [], "ingen typiske bokmålsord i oppgåveteksten"); }
  gruppe("V9-D3 kvalitetsport: realistiske kontekstar");
  { const feil = [], REGLAR = [[/(-?\d+(?:,\d+)?) °C/g, v => v >= -40 && v <= 30, "temperatur utanfor −40 til 30 °C"], [/går det (\d+) elevar/g, v => v <= 1000, "skule med over 1000 elevar"], [/klasse har (\d+) elevar/g, v => v <= 35, "klasse med over 35 elevar"], [/(?:søkk med|fall temperaturen|stige|steig temperaturen|var det) (\d+(?:,\d+)?) gradar(?! kvar time)/g, v => v <= 25, "temperaturendring over 25 gradar"]];
    ids.forEach(id => { for (let i = 0; i < N; i++) { const o = lag7(id, (i * 2654435761 + 7) >>> 0); if (!o) continue; const t = UAVH7.rein([o.sporsmal].concat((o.delsporsmal || []).map(d => d.sporsmal)).join(" "));
      for (const [re, ok, kva] of REGLAR) for (const m of t.matchAll(re)) if (!ok(+m[1].replace(",", "."))) { if (feil.length < 5) feil.push(id + ": " + kva + " · " + t.slice(0, 60)); } } });
    lik(feil, [], "temperaturar, skular og klassar har realistiske storleikar"); }
  gruppe("V9-D3 kvalitetsport: formatering");
  { const feil = [], vis = t => String(t == null ? "" : t).replace(/<span class="ovf"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, "⟦$1/$2⟧").replace(/<\/t[dh]>/g, " ").replace(/<[^>]+>/g, "").replace(/&lt;|&gt;/g, " "), /* v9.1 (R17): tabellceller er skilde med mellomrom, elles blir tal i nabocellene slegne saman til «manglar tusenskilje» */
      REGLAR = [[/NaN|undefined|Infinity/, "NaN/undefined"], [/(^|[^\d,])[\u2212-]0(?![,\d])/, "−0"], [/\d\.\d/, "desimalpunktum"], [/\d{5,}/, "manglar tusenskilje"], [/\d,\d{5,}/, "lang desimalhale"], [/\d(?:kr|km|cm|°C|L|g|m)\b|\d%/, "eining utan mellomrom"], [/(?<![⟦\d])\d+\/\d+/, "brøk utan brøkstrek"], [/\d,\d(?!\d)[\s\u00a0]kr\b/, "kronebeløp med éin desimal"]];
    ids.forEach(id => { for (let i = 0; i < N; i++) { const o = lag7(id, (i * 40503 + 977) >>> 0); if (!o) continue;
      const tekst = [o.sporsmal, o.uttrykk, o.svar].concat((o.delsporsmal || []).flatMap(d => [d.sporsmal, d.svar])).map(vis).join(" ¦ ");
      const brot = REGLAR.find(([re]) => re.test(tekst)); if (brot) { feil.push(id + ": " + brot[1] + " · " + tekst.slice(0, 80)); break; } } });
    lik(feil.slice(0, 5), [], "desimalkomma, tusenskilje, brøkstrek, einingar med mellomrom, ingen NaN, −0 eller lange desimalhalar"); }
  gruppe("V9-D3 kvalitetsport: svaralternativ");
  { const feil = [], rng = lagRng(77); let sett = 0;
    ids.filter(id => !M.TYPE[id].samansett).forEach(id => { for (let i = 0; i < N; i++) { const o = lag7(id, (i * 69069 + 5) >>> 0); if (!o) continue; const f = M.fleirval(o, rng); if (!f) continue; sett++;
      if (f.alternativ.filter((a, k) => k !== f.k && rett(o.retting.t === "choice" ? { t: "num", v: "NaN" } : o.retting, String(a).replace(/\u2212/g, "-").replace(/\u00a0/g, "")).ok).length) { feil.push(id + ": distraktor blir godkjend · " + f.alternativ.join(" | ")); break; }
      if (f.alternativ.some(a => /NaN|undefined|Infinity/.test(String(a)))) { feil.push(id + ": ugyldig alternativ"); break; } } });
    lik(feil.slice(0, 3), [], sett + " fleirvalssett: nøyaktig eitt rett, ingen distraktor blir godkjend av retteverket"); }
}

// ===== MODUL: tests/v91.js (v9.1 økt 4b1: M07-07, M07-08 og M07-09) =====
const NYE_4B1 = ["n.ulik.test", "n.ulik.tekst", "n.stat.velsentral", "n.stat.sorter", "n.stat.framstilling"];
const OPNA_4B1 = ["11.1", "11.2", "11.3", "p.stat.sentral", "n.stat.soyle", "p.stat.sektor"];
const MAAL_4B1 = { "M07-07": ["8.6", "n.ulik.test", "n.ulik.tekst"], "M07-08": ["11.1", "11.2", "11.3", "p.stat.sentral", "n.stat.velsentral"], "M07-09": ["n.stat.soyle", "n.stat.sorter", "n.stat.framstilling", "p.stat.sektor"] };
/** Referansehashar for dei nye typane (50 frø, oppgåve + fleirval). Same utrekning som per-type-hashen i hash10 (AK9). */
const HASH_NYE_4B1 = {"7":{"n.ulik.test":"6c371c41eea189b9","n.ulik.tekst":"8c9db5444224d46e","n.stat.velsentral":"ced48b652ce99b54","n.stat.sorter":"1b65ac85aaf59930","n.stat.framstilling":"a556315ab38532b5","p.stat.sektor":"49c07e1047f6a62f"},"10":{"n.ulik.test":"6b60ffd342dee144","n.ulik.tekst":"09d036dc89c19d2a","n.stat.velsentral":"248e0e54abb2041b","n.stat.sorter":"e5865372fa48da23","n.stat.framstilling":"45385f0941941c02"}};
function hashType(id, trinn, createHash) {
  const sha = x => createHash("sha256").update(x).digest("hex"), h = createHash("sha256");
  for (let i = 0; i < 50; i++) { const f = 1 + i * 7919, o = M.lag(id, f, trinn); const a = o ? [o.sporsmal, o.uttrykk, o.svar, o.fasit, o.retting, o.figur, o.tabell, o.kode, o.delsporsmal, o.nokkel] : null;
    let fv = null; if (o) { const v = M.fleirval(o, lagRng(f)); fv = v ? [v.alternativ, v.k] : null; } h.update(sha(JSON.stringify([a, fv]))); }
  return h.digest("hex").slice(0, 16);
}
async function testarV91(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R), N = node ? 300 : 30;
  gruppe("V9.1-4b1 typar, kopling og dekning (M07-07, M07-08, M07-09)");
  sjekk(NYE_4B1.every(id => M.TYPE[id] && L.META[id] && L.META[id][2] <= 2 && L.TRINNKART[id].fraTrinn === 7), "dei 5 nye typane finst, har nivå ≤ 2 og fraTrinn 7");
  sjekk(OPNA_4B1.every(id => L.TRINNKART[id].fraTrinn === 7 && L.oppgavetyparFor(7).indexOf(id) >= 0), "dei 6 eksisterande typane er opna for 7. trinn");
  sjekk(NYE_4B1.concat(OPNA_4B1).every(id => L.koplingFor(id, 7).some(k => k.vekt === 1 || k.vekt === C.KOMPETANSE.maal.delvis)), "alle 11 typane er kopla til eit mål etter 7. trinn med vekt");
  sjekk(L.synlegeKapittelFor(7).indexOf("v4") >= 0 && L.kapittelFor(7).some(c => c.id === "v4"), "kapittel v4 er synleg på 7. trinn");
  sjekk(NYE_4B1.every(id => !T.KREV_FRITEKST.has(id)), "KREV_FRITEKST: ingen av dei nye typane krev fritekst (forklarings- og vurderingsoppgåver er fleirval)");
  for (const [m, typar] of Object.entries(MAAL_4B1)) {
    const k = L.KOPLING.find(x => x.id === m), vk = id => M.VANSKEKART[7][id] || "";
    sjekk(!L.ikkjeDekt(k) && !/Ikkje dekt i appen enno/.test(k.kommentar + " " + k.grunngjeving) && !/Kjem i ein seinare versjon/.test(k.kommentar), m + ": «Ikkje dekt i appen enno» finst ikkje lenger");
    lik(k.oppgavetypar.map(t => t.id), typar, m + ": typane i koplinga");
    sjekk(k.oppgavetypar.length >= 3 && k.oppgavetypar.some(t => t.vekt === 1), m + ": minst 3 typar, minst éin med vekt 1 (A5.2)");
    const kf = k.oppgavetypar.filter(t => vk(t.id)); sjekk(kf.length >= 2 && new Set(kf.flatMap(t => vk(t.id).split(""))).size >= 2, m + ": minst 2 kladdefrie typar på minst to vanskegrader (A5.3, A6.5)");
    sjekk(k.oppgavetypar.some(t => /[BC]/.test(vk(t.id))), m + ": minst éin type på B eller C (AK19)"); }
  /* v9.1 (4b2, R21): i 4b1 var forventninga ["M07-10", "M07-11"] og ["M07-11"]. Etter 4b2 skal begge listene vere tomme. */
  lik(L.koplingTrinn(7).filter(k => /Kjem i ein seinare versjon/.test(k.kommentar)).map(k => k.id), [], "unnataka R7 og R8 er fjerna: ingen mål er merkte «Kjem i ein seinare versjon»");
  lik(L.koplingTrinn(7).filter(k => L.ikkjeDekt(k)).map(k => k.id), [], "ingen mål er merkte «Ikkje dekt i appen enno»");
  gruppe("V9.1-4b1 nye typar: malar, hint, løysing, feilsvar, kladd, tips");
  for (const id of NYE_4B1) {
    const mal = new Set(), feil = []; let medTypisk = 0, tal = 0;
    for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 48271 + 13) >>> 0, 7); if (!o) { feil.push(id + ": null"); break; }
      mal.add((o.hint || "") + "|" + String(o.metode).replace(/[\d\u00a0.,]+/g, "#").slice(0, 18));
      if (!o.hint || !String(o.metode).trim()) { feil.push(id + ": hint eller løysing manglar"); break; }
      if (o.retting.t === "choice") { const f = M.fleirval(o, lagRng(i + 1)); if (!f || f.alternativ.length < 3) { feil.push(id + ": under 3 svaralternativ"); break; } }
      else { tal++; if (o.typiskeFeil.length) medTypisk++; } }
    lik(feil, [], id + ": hint, løysing og minst 3 svaralternativ for " + N + " frø");
    sjekk(mal.size >= 3, id + ": minst 3 malar (" + mal.size + " ulike hint og løysingsmønster)");
    if (tal) sjekk(medTypisk / tal >= 0.9, id + ": typiske feilsvar frå misoppfatningar for minst 90 % av talsvara (" + medTypisk + "/" + tal + ")");
    sjekk(typeof M.KLADDSKJEMA[id] === "function", id + ": KLADDSKJEMA finst");
    sjekk(M.harVanske(7, id), id + ": med i VANSKEKART for 7. trinn (" + (M.VANSKEKART[7][id] || "") + ")");
    sjekk(X.TIPSBANK.some(t => t.oppgavetypar.indexOf(id) >= 0 && t.trinnFra <= 7), id + ": tips i tipsbanken"); }
  { const kval = ["n.ulik.test", "n.stat.velsentral", "n.stat.framstilling"]; let ikkjeVal = [];
    kval.forEach(id => { for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 40503 + 7) >>> 0, 7); if (!o || o.retting.t !== "choice") { ikkjeVal.push(id); break; } } });
    lik(ikkjeVal, [], "val-, forklarings- og vurderingsoppgåver er fleirval (retting av typen choice), ikkje fritekst"); }
  { const kopi = L.KOPLING.find(k => k.id === "M07-08"), gmlK = kopi.kommentar;
    kopi.kommentar = "Ikkje dekt i appen enno. Kjem i ein seinare versjon."; const mut = L.koplingTrinn(7).filter(k => /Kjem i ein seinare versjon/.test(k.kommentar)).map(k => k.id); kopi.kommentar = gmlK;
    sjekk(mut.indexOf("M07-08") >= 0, "mutasjon: unnataktesten fangar at M07-08 blir merkt «Kjem i ein seinare versjon» igjen"); }
  gruppe("V9.1-4b1 referansehashar for dei nye typane");
  if (node) { const { createHash } = await import("node:crypto");
    for (const tr of [7, 10]) for (const id of NYE_4B1) sjekk(HASH_NYE_4B1[tr][id] === hashType(id, tr, createHash), "referansehash " + tr + ". trinn " + id);
    sjekk(Object.keys(HASH_NYE_4B1[7]).length === 6 && Object.keys(HASH_NYE_4B1[10]).length === 5, "referansehashane finst for 5 nye typar på 10. trinn og 6 typar (5 nye og trinnvarianten av p.stat.sektor) på 7. trinn");
    sjekk(HASH_NYE_4B1[7]["p.stat.sektor"] === hashType("p.stat.sektor", 7, createHash), "referansehash 7. trinn p.stat.sektor (trinnvariant i GEN7)");
    lik(M.harTrinnvariant("p.stat.sektor"), true, "p.stat.sektor har trinnvariant; 10. trinn bruker generatoren frå v8.0 (hash10)"); }
  else R.ikkje("V9.1 referansehashar (krev Node crypto)");
}

// ===== MODUL: tests/v91b.js (v9.1 økt 4b2: M07-10 og M07-11) =====
const NYE_4B2 = ["n.oko.overslag", "n.oko.vurder", "n.oko.tilbod7", "n.prog7.sum", "n.prog7.tel", "n.prog7.storst"];
const MAAL_4B2 = { "M07-10": ["n.oko.overslag", "n.oko.vurder", "n.oko.tilbod7", "p.tal.avrund", "2.7"], "M07-11": ["n.prog7.sum", "n.prog7.tel", "n.prog7.storst"] };
const HASH_NYE_4B2 = {"7":{"n.oko.overslag":"2e4beb8dbb321418","n.oko.vurder":"d1f4459d453d7ab2","n.oko.tilbod7":"d9f380199999d9d9","n.prog7.sum":"dae434bdd5a66983","n.prog7.tel":"0748109d88cfd656","n.prog7.storst":"d698f18c76c0b482"},"10":{"n.oko.overslag":"54a1c694d9f8666b","n.oko.vurder":"d8b2d7f57453fa19","n.oko.tilbod7":"7df8b2a24bab5bce","n.prog7.sum":"11adfeef4129608b","n.prog7.tel":"39382aa5716b17be","n.prog7.storst":"c3c1cd69d54d9677"}};
/** A6.6: programmet har høgst 8 linjer og berre lister, for, if og print (ingen range, while, def, else, import eller innebygde funksjonar). Returnerer ein feiltekst eller "". */
function prog7Feil(kode) {
  const linjer = String(kode || "").split("\n"); if (linjer.length < 3 || linjer.length > 8) return "talet på linjer (" + linjer.length + ")";
  const lov = [/^\w+ = \[(-?\d+|"[\wæøå]+")(, (-?\d+|"[\wæøå]+"))*\]$/, /^\w+ = (\d+|\w+|\w+\[0\]|\w+ [+*-] \w+|\w+ \* \d+)$/, /^for \w+ in \w+:$/, /^if \w+ (<|>|<=|>=|==) (\d+|\w+|"[\wæøå]+"):$/, /^print\(\w+\)$/];
  for (const l of linjer) { const t = l.trim(); if (/\b(range|while|def|else|elif|import|len|sum|max|min|sorted|input|lambda|return)\b/.test(t)) return "ulovleg konstruksjon: " + t; if (!lov.some(re => re.test(t))) return "ukjend linje: " + t; if ((l.length - l.trimStart().length) % 4) return "innrykk: " + l; }
  return "";
}
async function testarV91b(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R), N = node ? 300 : 30, ALLE7 = L.maalFor(7).map(m => m.id);
  gruppe("V9.1-4b2 typar, kopling og dekning (M07-10, M07-11)");
  sjekk(NYE_4B2.every(id => M.TYPE[id] && L.META[id] && L.META[id][2] <= 2 && L.TRINNKART[id].fraTrinn === 7), "dei 6 nye typane finst, har nivå ≤ 2 og fraTrinn 7");
  sjekk(NYE_4B2.every(id => L.koplingFor(id, 7).some(k => k.vekt === 1)), "kvar ny type er kopla til eit mål etter 7. trinn med vekt 1");
  sjekk(NYE_4B2.every(id => !T.KREV_FRITEKST.has(id)), "KREV_FRITEKST: ingen av dei nye typane krev fritekst");
  sjekk(L.synlegeKapittelFor(7).indexOf("v8") >= 0 && L.kapittelFor(7).some(c => c.id === "v8" && c.typar.length === 3), "kapittel v8 er synleg på 7. trinn med tre typar");
  sjekk(Array.isArray(L.KAPITTELTIPS7.v8) && L.KAPITTELTIPS7.v8.length >= 3, "KAPITTELTIPS7.v8 har minst 3 tips");
  for (const [m, typar] of Object.entries(MAAL_4B2)) { const k = L.KOPLING.find(x => x.id === m);
    lik(k.oppgavetypar.map(t => t.id), typar, m + ": typane i koplinga");
    sjekk(k.vurderbar === "delvis" && /kan ikkje dokumenterast/.test(k.grunngjeving) && k.grunngjeving.length > 60, m + ": vurderbar «delvis» med grunngjeving for det som ikkje kan prøvast");
    sjekk(!L.ikkjeDekt(k) && !/Ikkje dekt i appen enno/.test(k.kommentar + " " + k.grunngjeving) && !/Kjem i ein seinare versjon/.test(k.kommentar + " " + k.grunngjeving + " " + k.tema), m + ": ingen «Ikkje dekt i appen enno» og ingen «Kjem i ein seinare versjon» (testa direkte på kommentar, grunngjeving og tema)"); }
  sjekk(L.KOPLING.filter(k => /^M07-/.test(k.id)).every(k => !/Kjem i ein seinare versjon|Ikkje dekt i appen enno/.test(k.kommentar + " " + k.grunngjeving)), "R7 og R8: ingen av dei 11 måla etter 7. trinn har merknad om at dei kjem seinare (direkte test av KOPLING)");
  gruppe("V9.1-4b2 A5 for alle 11 mål etter 7. trinn");
  for (const m of ALLE7) { const k = L.KOPLING.find(x => x.id === m), vk = id => M.VANSKEKART[7][id] || "", pool = k.oppgavetypar.filter(t => L.oppgavetyparFor(7).indexOf(t.id) >= 0);
    sjekk(pool.length >= 3 && pool.some(t => t.vekt === 1), m + ": minst 3 typar i poolen, minst éin med vekt 1 (" + pool.length + ")");
    const kf = pool.filter(t => vk(t.id)); sjekk(kf.length >= 2 && new Set(kf.flatMap(t => vk(t.id).split(""))).size >= 2, m + ": minst 2 kladdefrie typar på minst to vanskegrader (" + kf.map(t => t.id + "=" + vk(t.id)).join(" ") + ")");
    sjekk(pool.some(t => /[BC]/.test(vk(t.id))), m + ": minst éin type på B eller C"); }
  gruppe("V9.1-4b2 nye typar: malar, hint, løysing, feilsvar, kladd, tips");
  for (const id of NYE_4B2) {
    const mal = new Set(), feil = []; let medTypisk = 0, tal = 0;
    for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 48271 + 13) >>> 0, 7); if (!o) { feil.push(id + ": null"); break; }
      mal.add((o.hint || "") + "|" + String(o.metode).replace(/[\d\u00a0.,]+/g, "#").slice(0, 18));
      if (!o.hint || !String(o.metode).trim()) { feil.push(id + ": hint eller løysing manglar"); break; }
      if (o.retting.t === "choice") { const f = M.fleirval(o, lagRng(i + 1)); if (!f || f.alternativ.length < 3) { feil.push(id + ": under 3 svaralternativ"); break; } if (o.retting.oh.length < 4) { feil.push(id + ": under 3 feilsvar"); break; } }
      else { tal++; if (o.typiskeFeil.length) medTypisk++; } }
    lik(feil, [], id + ": hint, løysing og minst 3 svaralternativ for " + N + " frø");
    sjekk(mal.size >= 3, id + ": minst 3 malar (" + mal.size + " ulike hint og løysingsmønster)");
    if (tal) sjekk(medTypisk / tal >= 0.9, id + ": typiske feilsvar frå misoppfatningar for minst 90 % av talsvara (" + medTypisk + "/" + tal + ")");
    sjekk(typeof M.KLADDSKJEMA[id] === "function", id + ": KLADDSKJEMA finst");
    sjekk(M.harVanske(7, id), id + ": med i VANSKEKART for 7. trinn (" + (M.VANSKEKART[7][id] || "") + ")");
    sjekk(X.TIPSBANK.some(t => t.oppgavetypar.indexOf(id) >= 0 && t.trinnFra <= 7), id + ": tips i tipsbanken"); }
  { let ikkjeVal = []; ["n.oko.overslag", "n.oko.vurder", "n.oko.tilbod7"].forEach(id => { for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 40503 + 7) >>> 0, 7); if (!o || o.retting.t !== "choice") { ikkjeVal.push(id); break; } } });
    lik(ikkjeVal, [], "overslag, vurdering og val av tilbod er fleirval (retting av typen choice), ikkje fritekst"); }
  gruppe("V9.1-4b2 programmering: A6.6 og fasit frå uavhengig tolk");
  { const feil = []; let n = 0;
    for (const id of NYE_4B2.filter(x => /^n\.prog7\./.test(x))) for (let i = 0; i < N * 3; i++) { const o = M.lag(id, (i * 69069 + 3) >>> 0, 7); n++; const f = prog7Feil(o.kode); if (f) { feil.push(id + ": " + f); break; } let v; try { v = koyrPython(o.kode); } catch (e) { feil.push(id + ": tolkefeil " + e.message); break; } if (v !== +o.fasit) { feil.push(id + ": tolken gir " + v + ", fasit " + o.fasit); break; } }
    lik(feil, [], "alle " + n + " programoppgåver har høgst 8 linjer, berre lister/for/if/print, og tolken gir fasiten");
    lik([prog7Feil("a = [1, 2]\nfor x in range(3):\n    print(x)"), prog7Feil("a = [1]\nb = 2\nwhile b < 3:\n    print(len(a))"), prog7Feil("x = 1\n".repeat(9))].map(x => !!x), [true, true, true], "mutasjon: A6.6-kontrollen avviser range, while, len og meir enn 8 linjer"); }
  { const tab = M.lag("n.prog7.storst", 1, 7), ulik = []; for (let i = 1; i < 400; i++) { const o = M.lag("n.prog7.storst", i * 7, 7); if (/<td>/.test(o.uttrykk)) { try { UAVH7.kontroller("n.prog7.storst", o); } catch (e) { ulik.push(e.message); } const rader4 = (o.uttrykk.match(/<tr>/g) || []).length, celler = (o.uttrykk.match(/<td>/g) || []).length; if (rader4 > 4 || celler > 8) ulik.push("tabellen er for stor: " + rader4 + " rader"); } }
    lik(ulik, [], "tabellen i programoppgåvene har høgst 4 rader og same tal som lista i programmet"); }
  gruppe("V9.1-4b2 vanskegrader og dekning av dei nye typane");
  { const ut = {}; NYE_4B2.forEach(id => { ut[id] = M.VANSKEKART[7][id] || ""; });
    R.maal("4b2 VANSKEKART 7: " + JSON.stringify(ut));
    sjekk(NYE_4B2.every(id => ut[id].length >= 1) && NYE_4B2.filter(id => ut[id].length >= 2).length >= 4, "kvar ny type er på minst éi vanskegrad, minst fire på to eller fleire"); }
  { const kopi = L.KOPLING.find(k => k.id === "M07-11"), gmlK = kopi.kommentar;
    kopi.kommentar = "Kjem i ein seinare versjon."; const mut = L.koplingTrinn(7).filter(k => /Kjem i ein seinare versjon/.test(k.kommentar)).map(k => k.id); kopi.kommentar = gmlK;
    sjekk(mut.indexOf("M07-11") >= 0 && L.koplingTrinn(7).filter(k => /Kjem i ein seinare versjon/.test(k.kommentar)).length === 0, "mutasjon: testen fangar at M07-11 blir merkt «Kjem i ein seinare versjon» igjen"); }
  gruppe("V9.1-4b2 referansehashar for dei nye typane");
  if (node) { const { createHash } = await import("node:crypto");
    for (const tr of [7, 10]) for (const id of NYE_4B2) sjekk(HASH_NYE_4B2[tr][id] === hashType(id, tr, createHash), "referansehash " + tr + ". trinn " + id);
    sjekk(Object.keys(HASH_NYE_4B2[7]).length === 6 && Object.keys(HASH_NYE_4B2[10]).length === 6, "referansehashane finst for 6 nye typar på både 7. og 10. trinn"); }
  else R.ikkje("V9.1 4b2 referansehashar (krev Node crypto)");
}

// ===== MODUL: tests/v91c.js (v9.1 økt 4c1: M10-04, M10-07 og M10-08) =====
const NYE_4C1 = ["n.funk.brokfunk", "n.funk.omvendt", "n.funk.brokgraf", "n.oko.avbetaling", "n.oko.kreditt", "n.oko.konsekvens", "n.oko.prosjektplan", "n.oko.samanlikn", "n.oko.konklusjon"];
const MAAL_4C1 = { "M10-04": ["n.funk.brokfunk", "n.funk.omvendt", "n.funk.brokgraf"], "M10-07": ["n.oko.avbetaling", "n.oko.kreditt", "n.oko.konsekvens"], "M10-08": ["n.oko.prosjektplan", "n.oko.samanlikn", "n.oko.konklusjon"] };
const HASH_NYE_4C1 = {"10":{"n.funk.brokfunk":"19dba116a9ae1b65","n.funk.omvendt":"e1255ac39ff06551","n.funk.brokgraf":"4f34866de4ce4968","n.oko.avbetaling":"82a790d80c7d5667","n.oko.kreditt":"1e918de3467c3075","n.oko.konsekvens":"5be09411eade0692","n.oko.prosjektplan":"c3dc6345744cd166","n.oko.samanlikn":"cc816edd3ded6afd","n.oko.konklusjon":"fc257774ad0caeb6"}};
async function testarV91c(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R), N = node ? 300 : 30, NF = node ? 1000 : 40, ALLE10 = L.maalFor(10).map(m => m.id);
  gruppe("V9.1-4c1 typar, kopling og dekning (M10-04, M10-07, M10-08)");
  sjekk(NYE_4C1.every(id => M.TYPE[id] && L.META[id] && L.META[id][2] === 2 && L.TRINNKART[id].fraTrinn === 10 && L.oppgavetyparFor(10).indexOf(id) >= 0 && L.oppgavetyparFor(7).indexOf(id) < 0), "dei 9 nye typane finst, har nivå 2, fraTrinn 10 og er ikkje i poolen for 7. trinn");
  sjekk(NYE_4C1.every(id => L.koplingFor(id, 10).some(k => k.vekt === 1)), "kvar ny type er kopla til eit mål etter 10. trinn med vekt 1 (A6.7)");
  sjekk(NYE_4C1.every(id => !T.KREV_FRITEKST.has(id)), "KREV_FRITEKST: ingen av dei nye typane krev fritekst");
  sjekk(NYE_4C1.every(id => L.KAPITTEL.some(c => c.id === M.TYPE[id].kapittel) && L.kapittelFor(10).some(c => c.typar.indexOf(id) >= 0)), "dei nye typane ligg i synlege kapittel på 10. trinn");
  for (const [m, typar] of Object.entries(MAAL_4C1)) { const k = L.KOPLING.find(x => x.id === m);
    lik(typar.filter(id => !k.oppgavetypar.some(t => t.id === id && t.vekt === 1)), [], m + ": dei tre nye typane er kopla med vekt 1");
    sjekk(k.vurderbar === "delvis" && /kan ikkje dokumenterast/.test(k.grunngjeving) && k.grunngjeving.length > 60, m + ": vurderbar «delvis» med grunngjeving for det som ikkje kan prøvast (A5.4)");
    sjekk(!L.ikkjeDekt(k) && !/Ikkje dekt i appen enno|Kjem i ein seinare versjon/.test(k.kommentar + " " + k.grunngjeving + " " + k.tema), m + ": ingen «Ikkje dekt i appen enno» og ingen «Kjem i ein seinare versjon» (testa direkte på kommentar, grunngjeving og tema)"); }
  /* v9.1 (4c1, R26): unnataket R9 er fjerna. Før: AK19 godtok «Kjem i ein seinare versjon» som grunngjeving på 10. trinn. Etter: ingen unnatak. */
  lik(L.koplingTrinn(10).filter(k => /Kjem i ein seinare versjon|Ikkje dekt i appen enno/.test(k.kommentar + " " + k.grunngjeving + " " + k.tema)).map(k => k.id), [], "R9 fjerna: ingen mål etter 10. trinn har merknad om at dei kjem seinare");
  lik(L.koplingTrinn(10).filter(k => L.ikkjeDekt(k)).map(k => k.id), [], "ingen mål etter 10. trinn er merkte «ikkje dekt i appen»");
  lik(L.KOPLING.filter(k => /^M(07|10)-/.test(k.id) && /Kjem i ein seinare versjon|Ikkje dekt i appen enno/.test(k.kommentar + " " + k.grunngjeving + " " + k.tema)).map(k => k.id), [], "alle 22 mål etter 7. og 10. trinn: ingen merknad om at dei kjem seinare (direkte test av KOPLING)");
  lik(Object.values(L.kapittelMaal(10)).flat().filter((x, i, a) => a.indexOf(x) === i).sort(), ALLE10.slice().sort(), "kapitla dekkjer til saman alle 11 måla etter 10. trinn");
  gruppe("V9.1-4c1 A5 for alle 11 mål etter 10. trinn");
  for (const m of ALLE10) { const k = L.KOPLING.find(x => x.id === m), vk = id => M.VANSKEKART[10][id] || "", pool = k.oppgavetypar.filter(t => L.oppgavetyparFor(10).indexOf(t.id) >= 0);
    sjekk(pool.length >= 3 && pool.some(t => t.vekt === 1), m + ": minst 3 typar i poolen, minst éin med vekt 1 (" + pool.length + ")");
    sjekk(pool.some(t => /[BC]/.test(vk(t.id))), m + ": minst éin type på B eller C utan unnatak (AK19, R9 fjerna)"); }
  if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"), app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
    const filer = ["index.html", "sw.js", "tests.html"].concat(fs.readdirSync(path.join(app, "js")).filter(f => /\.js$/.test(f)).map(f => "js/" + f)), treff = filer.filter(f => /Ikkje dekt i appen enno/i.test(fs.readFileSync(path.join(app, f), "utf8")));
    lik(treff, [], "«Ikkje dekt i appen enno» finst ikkje i nokon appfil (index.html, sw.js, tests.html og js/*.js)"); } else R.ikkje("V9.1-4c1 søk etter «Ikkje dekt i appen enno» i appfilene (krev Node)");
  gruppe("V9.1-4c1 nye typar: malar, hint, løysing, feilsvar, kladd, tips");
  for (const id of NYE_4C1) {
    const mal = new Set(), feil = []; let medTypisk = 0, tal = 0;
    for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 48271 + 13) >>> 0, 10); if (!o) { feil.push(id + ": null"); break; }
      mal.add((o.hint || "") + "|" + String(o.metode).replace(/[\d\u00a0.,]+/g, "#").slice(0, 18));
      if (!o.hint || !String(o.metode).trim()) { feil.push(id + ": hint eller løysing manglar"); break; }
      if (o.retting.t === "choice") { const f = M.fleirval(o, lagRng(i + 1)); if (!f || f.alternativ.length < 3) { feil.push(id + ": under 3 svaralternativ"); break; } if (o.retting.oh.length < 4) { feil.push(id + ": under 3 feilsvar"); break; } if (new Set(o.retting.oh).size !== o.retting.oh.length) { feil.push(id + ": like svaralternativ"); break; } }
      else { tal++; if (o.typiskeFeil.length) medTypisk++; } }
    lik(feil, [], id + ": hint, løysing og minst 3 svaralternativ for " + N + " frø");
    sjekk(mal.size >= 3, id + ": minst 3 malar (" + mal.size + " ulike hint og løysingsmønster)");
    if (tal) sjekk(medTypisk / tal >= 0.9, id + ": typiske feilsvar frå misoppfatningar for minst 90 % av talsvara (" + medTypisk + "/" + tal + ")");
    sjekk(typeof M.KLADDSKJEMA[id] === "function", id + ": KLADDSKJEMA finst");
    sjekk(M.harVanske(10, id), id + ": med i VANSKEKART for 10. trinn (" + (M.VANSKEKART[10][id] || "") + ")");
    sjekk(X.TIPSBANK.some(t => t.oppgavetypar.indexOf(id) >= 0 && t.trinnFra <= 10), id + ": tips i tipsbanken");
    sjekk(!M.harVanske(7, id) && !L.oppgavetyparFor(7).includes(id), id + ": ikkje i VANSKEKART eller poolen for 7. trinn"); }
  gruppe("V9.1-4c1 forklarings- og vurderingsoppgåver er fleirval");
  { const ikkjeVal = [], UNNATAK = { "n.oko.konsekvens": /^Du skuldar \d+ kr\. Renta er \d+ % per månad, og du betaler/, "n.oko.prosjektplan": /Eit år har 12 månadar/, "n.oko.konklusjon": /^$/ };
    for (const id of ["n.oko.konsekvens", "n.oko.prosjektplan", "n.oko.konklusjon", "n.funk.brokgraf"]) { let val = 0; for (let i = 0; i < N * 3; i++) { const o = M.lag(id, (i * 40503 + 7) >>> 0, 10); if (!o) { ikkjeVal.push(id + ": null"); break; } const q = UAVH7.rein(o.sporsmal); if (id === "n.funk.brokgraf" && !/^(Tabellen viser verdiar|Kva for ein av funksjonane)/.test(q)) continue; if (o.retting.t === "choice") val++; else if (!(UNNATAK[id] && UNNATAK[id].test(q))) { ikkjeVal.push(id + ": talsvar i ei tolkingsoppgåve · " + q.slice(0, 50)); break; } }
      if (!val) ikkjeVal.push(id + ": ingen fleirvalsoppgåver"); }
    lik(ikkjeVal, [], "tolking, val og vurdering (konsekvensar, konklusjonar, prosjektplan, funksjonstype) er fleirval (retting av typen choice), ikkje fritekst"); }
  gruppe("V9.1-4c1 uavhengig fasit (" + NF + " frø per type og vanskegrad)");
  { const feil = [], mangla = NYE_4C1.filter(id => !UAVH7.S[id]); lik(mangla, [], "kvar ny type har ein uavhengig reknefunksjon i testen"); let n = 0;
    for (const id of NYE_4C1) for (const v of [undefined].concat(M.vanskarForType(10, id))) { let f = 0; for (let i = 0; i < NF; i++) { const o = M.lag(id, (i * 2246822519 + 101) >>> 0, 10, v); if (!o) { if (v === undefined) { feil.push(id + "/" + v + ": null"); break; } continue; } n++; const r = UAVH7.kontroller(id, o); if (r) { feil.push(id + "/" + (v || "utan") + ": " + r); if (++f >= 1) break; } } }
    lik(feil.slice(0, 6), [], "fasit stemmer med uavhengig utrekning for 9 typar × (utan vanskegrad og alle vanskegradene typen finst på) × " + NF + " frø (" + n + " oppgåver)"); R.maal("4c1 uavhengig fasit: " + n + " oppgåver, 9 typar, " + NF + " frø per type og vanskegrad, 0 avvik"); }
  gruppe("V9.1-4c1 språk og format");
  { const lange = [], setn = [], bm = [], fmt = [], BOKMAAL = /\b(ikke|hva|hvor|hvordan|hvis|jeg|mye|noen|regn ut|kroner|prosent av)\b/i, vis = t => String(t == null ? "" : t).replace(/<\/t[dh]>/g, " ").replace(/<[^>]+>/g, "");
    for (const id of NYE_4C1) for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 2654435761 + 7) >>> 0, 10); if (!o) continue; const r = UAVH7.rein(o.sporsmal);
      if (ordTal(r) >= 40 && lange.length < 5) lange.push(id + ": " + ordTal(r) + " ord"); setningar(r).forEach(s => { if (ordTal(s) > 22 && setn.length < 5) setn.push(id + ": " + s.slice(0, 60)); }); if (BOKMAAL.test(r) && bm.length < 5) bm.push(id + ": " + r.slice(0, 60));
      const tekst = [o.sporsmal, o.uttrykk, o.svar, o.metode, o.hint].map(vis).join(" ¦ "); if (/NaN|undefined|Infinity|−0(?![,\d])|\d\.\d|\s,|,,/.test(tekst) && fmt.length < 5) fmt.push(id + ": " + tekst.slice(0, 80)); }
    lik(lange, [], "oppgåvetekst under 40 ord"); lik(setn, [], "ingen setning over 22 ord"); lik(bm, [], "ingen typiske bokmålsord"); lik(fmt, [], "ingen NaN, undefined, desimalpunktum eller tomme felt i tekst, svar, løysing og hint"); }
  gruppe("V9.1-4c1 variasjonsklasse (A6.4: V1 eller V2)");
  if (node) { const ut = {}, v3 = []; for (const id of NYE_4C1) { const s = new Set(); for (let i = 1; i <= 20000 && s.size < C.OPPGAVEBANK.nivaA; i++) { const o = M.lag(id, (i * 2654435761) >>> 0 || 1, 10); if (o) s.add(o.nokkel); } ut[id] = s.size; if (s.size < C.OPPGAVEBANK.nivaB) v3.push(id + "=" + s.size); }
    R.maal("4c1 unike oppgåver per type (maks 5000): " + JSON.stringify(ut)); lik(v3, [], "ingen ny type i variasjonsklasse V3 (minst " + C.OPPGAVEBANK.nivaB + " unike oppgåver per type)"); } else R.ikkje("V9.1-4c1 variasjonsklasse (krev Node)");
  gruppe("V9.1-4c1 vanskegrader og dekning av dei nye typane");
  { const ut = {}; NYE_4C1.forEach(id => { ut[id] = M.VANSKEKART[10][id] || ""; }); R.maal("4c1 VANSKEKART 10: " + JSON.stringify(ut));
    sjekk(NYE_4C1.every(id => ut[id].length >= 1) && NYE_4C1.filter(id => /[BC]/.test(ut[id])).length >= 6, "kvar ny type er på minst éi vanskegrad, minst seks på B eller C"); }
  { const kopi = L.KOPLING.find(k => k.id === "M10-08"), gmlK = kopi.kommentar;
    kopi.kommentar = "Kjem i ein seinare versjon."; const mut = L.koplingTrinn(10).filter(k => /Kjem i ein seinare versjon/.test(k.kommentar)).map(k => k.id); kopi.kommentar = gmlK;
    sjekk(mut.indexOf("M10-08") >= 0 && L.koplingTrinn(10).filter(k => /Kjem i ein seinare versjon/.test(k.kommentar)).length === 0, "mutasjon: testen fangar at M10-08 blir merkt «Kjem i ein seinare versjon» igjen"); }
  gruppe("V9.1-4c1 referansehashar for dei nye typane");
  if (node) { const { createHash } = await import("node:crypto");
    for (const id of NYE_4C1) sjekk(HASH_NYE_4C1[10][id] === hashType(id, 10, createHash), "referansehash 10. trinn " + id);
    sjekk(Object.keys(HASH_NYE_4C1[10]).length === 9, "referansehashane finst for 9 nye typar på 10. trinn"); }
  else R.ikkje("V9.1 4c1 referansehashar (krev Node crypto)");
}

// ===== MODUL: tests/kladdfri.js (v9.0 økt 2c, AK17) =====
// Uavhengig kontroll av kladdefri-kriteriet. Bruker ikkje motor.js sine reknefunksjonar: tala blir lesne frå den viste oppgåva
// (eigen tolkar), kvart reknesteg blir rekna på nytt med eigne rasjonale tal, og reglane er skrivne direkte frå spesifikasjonen (TILLEGG V).
const KF = (() => {
  const SPEK = { maksSteg: 3, maksSiffer: 3, fellesnemnar: 24, omgjering: 1, runde: [0.25, 0.75, 1.5, 2.5, 25, 250], konst: [1, 2, 10, 100, 1000, 60, 180, 360] };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const R = (p, q) => { q = q === undefined ? 1 : q; if (!q || !Number.isFinite(p) || !Number.isFinite(q)) return null; if (q < 0) { p = -p; q = -q; } const d = gcd(p, q); return { p: p / d, q: q / d }; };
  const fraDes = s => { const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(String(s).trim()); if (!m) return null; const d = m[3] || ""; return R((m[1] ? -1 : 1) * Number(m[2] + d), 10 ** d.length); };
  const fra = x => { if (x && typeof x === "object") return x; if (typeof x === "number") { let s = x.toFixed(9).replace(/0+$/, "").replace(/\.$/, ""); return fraDes(s); } const m = /^(-?\d+)\/(-?\d+)$/.exec(String(x).trim()); return m ? R(+m[1], +m[2]) : fraDes(String(x).replace(",", ".")); };
  const lik = (a, b) => !!a && !!b && a.p === b.p && a.q === b.q, abs = a => R(Math.abs(a.p), a.q);
  const add = (a, b) => R(a.p * b.q + b.p * a.q, a.q * b.q), sub = (a, b) => R(a.p * b.q - b.p * a.q, a.q * b.q), mul = (a, b) => R(a.p * b.p, a.q * b.q), div = (a, b) => b.p ? R(a.p * b.q, a.q * b.p) : null;
  const pot = (a, e) => { if (!Number.isInteger(e) || Math.abs(e) > 12) return null; let r = R(1); for (let i = 0; i < Math.abs(e); i++) r = mul(r, a); return e < 0 ? div(R(1), r) : r; };
  const rot = a => { const p = Math.round(Math.sqrt(a.p)), q = Math.round(Math.sqrt(a.q)); return a.p >= 0 && p * p === a.p && q * q === a.q ? R(p, q) : null; };
  const rund = (a, b) => { const v = a.p / a.q, s = b.p / b.q; const k = Math.sign(v) * Math.floor(Math.abs(v) / s + 0.5 + 1e-9); return fra(+(k * s).toPrecision(12)); };
  const desimal = a => { let q = a.q; for (const f of [2, 5]) while (q % f === 0) q /= f; return q === 1; };
  const sifferHeil = n => { const s = String(Math.abs(n)).replace(/0+$/, ""); return Math.max(1, s.length); };
  const siffer = (a, brok) => { if (brok || !desimal(a)) return Math.max(sifferHeil(a.p), sifferHeil(a.q)); const s = Math.abs(a.p / a.q).toFixed(9).replace(/0+$/, "").replace(/\.$/, ""); return s.indexOf(".") >= 0 ? Math.max(1, s.replace(".", "").replace(/^0+/, "").length) : sifferHeil(+s); };
  const lett = (a, brok) => (!brok && desimal(a)) ? (siffer(a) === 1 || SPEK.runde.some(r => Math.abs(r - Math.abs(a.p / a.q)) < 1e-9)) : (Math.abs(a.p) <= 9 && a.q <= 12);
  const erBrok = x => typeof x === "string" && /^-?\d+\/\d+$/.test(x);
  /** Tala i den viste oppgåva: tekst, uttrykk, tabell, kode og etikettar i figuren. Brøkstrek gir brøken, teljaren og nemnaren. */
  function tal(o) {
    const fig = (String(o.figur || "").match(/<text[^>]*>([^<]*)<\/text>/g) || []).map(t => t.replace(/<[^>]+>/g, "")).join(" ");
    let s = [o.sporsmal, o.uttrykk, o.tabell, o.kode, fig].filter(Boolean).join(" ; ");
    s = s.replace(/<\/?(i|b|em|strong)>/g, "").replace(/<span class="ovf"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, " $1 ⁄ $2 ").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ")
      .replace(/[\u2212\u2013]/g, "-").replace(/(\d)[\s\u00a0\u202f\u2009](?=\d{3}(?!\d))/g, "$1").replace(/(\d),(\d)/g, "$1.$2");
    const ut = []; s.replace(/(\d+)\s*⁄\s*(\d+)/g, (m, a, b) => { ut.push(R(+a, +b)); return m; });
    (s.match(/\d+(?:\.\d+)?/g) || []).forEach(x => ut.push(fraDes(x)));
    return ut.filter(Boolean).map(abs);
  }
  /** Fasiten som tal, eller null når svaret er eit uttrykk, ei liste eller eit val. */
  function fasit(o) {
    const c = o.retting || {}; const f = c.t === "num" || c.t === "frac" ? c.v : c.t === "any" && c.a && c.a[0] ? c.a[0].v : null;
    if (f != null && /^-?[\d.]+(\/\d+)?$/.test(String(f))) return fra(String(f));
    const m = /^[a-z]=(-?[\d.,]+(?:\/\d+)?)$/i.exec(String(o.fasit || "").replace(/\s+/g, "")); return m ? fra(m[1].replace(",", ".")) : null;
  }
  function svarTal(o) {
    const c = o.retting || {}; let s = c.t === "choice" && Array.isArray(c.oh) ? String(c.oh[c.k]) : Array.isArray(o.fasit) ? o.fasit.join(" ; ") : String(o.fasit == null ? "" : o.fasit);
    s = s.replace(/<span class="ovf"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, "$1 $2").replace(/<[^>]+>/g, " ").replace(/[²³]/g, "").replace(/\^\(?-?\d+\)?/g, "").replace(/\u00a0/g, "").replace(/(\d),(\d)/g, "$1.$2");
    return (s.match(/\d+(?:\.\d+)?/g) || []).map(fraDes).filter(Boolean);
  }
  /** Kontrollerer éi oppgåve. Returnerer null når ho er kladdefri, elles grunnen. */
  function sjekk(o) {
    const k = o.kladd; if (!k || !Array.isArray(k.ops)) return "manglar reknemetadata";
    if (k.steg !== k.ops.length || !Array.isArray(k.mellom) || k.mellom.length !== k.ops.length) return "metadata er ikkje konsistente";
    if (k.ops.length > SPEK.maksSteg) return "meir enn 3 reknesteg (" + k.ops.length + ")";
    if (!k.ops.length && !k.ingenRekning) return "ingen reknesteg";
    if (/\bteikn(a|e)?\s+(opp|ein|eit|inn|grafen|figuren)|oppstilling|still opp/i.test(String(o.sporsmal))) return "eleven må teikne eller stille opp";
    const kjende = tal(o), brukte = [], har = v => { const a = abs(v); return kjende.some(x => lik(x, a)) || SPEK.konst.some(c => lik(R(c), a)) || kjende.some(x => lik(div(x, R(100)), a) || lik(mul(x, R(100)), a)); };
    let omgj = k.omgj || 0;
    for (let i = 0; i < k.ops.length; i++) {
      const op = k.ops[i], a = fra(op.a), b = op.b === undefined ? null : fra(op.b), r = fra(op.r), ab = erBrok(op.a), bb = erBrok(op.b), rb = erBrok(op.r);
      if (!a || !r || (op.o !== "√" && !b)) return "steg " + (i + 1) + ": ugyldig tal";
      if (String(k.mellom[i]) !== String(op.r)) return "steg " + (i + 1) + ": mellomresultatet manglar";
      const v = { "+": () => add(a, b), "−": () => sub(a, b), "·": () => mul(a, b), ":": () => div(a, b), "/": () => div(a, b), "^": () => b.q === 1 ? pot(a, b.p) : null, "√": () => rot(a), "≈": () => rund(a, b) }[op.o];
      if (!v) return "steg " + (i + 1) + ": ukjend operasjon " + op.o;
      if (!lik(v(), r)) return "steg " + (i + 1) + ": " + op.a + " " + op.o + " " + op.b + " er ikkje " + op.r;
      const valtB = op.valt && op.o === ":" && b.q === 1 && b.p >= 2 && b.p <= 12, valtA = op.valt && op.o === "/" && a.q === 1 && a.p >= 1 && a.p <= 12;
      if ((!har(a) && !valtA) || (b && op.o !== "^" && op.o !== "≈" && !valtB && !har(b))) return "steg " + (i + 1) + ": tal som ikkje står i oppgåva eller i eit tidlegare steg";
      kjende.push(abs(r)); brukte.push(abs(a)); if (b) brukte.push(abs(b));
      if (siffer(r, rb) > SPEK.maksSiffer) return "steg " + (i + 1) + ": mellomresultat " + op.r + " har meir enn 3 gjeldande siffer";
      if (op.o === "·" && !lett(a, ab) && !lett(b, bb)) return "steg " + (i + 1) + ": gonging utan eittsifra eller rund faktor";
      if (op.o === ":" && !lett(b, bb) && !valtB) return "steg " + (i + 1) + ": deling utan eittsifra eller rund divisor";
      if (op.o === "/" && (a.q !== 1 || b.q !== 1)) return "steg " + (i + 1) + ": brøk av desimaltal";
      if (op.o === "^" && !(Math.abs(a.p) === 10 && a.q === 1 || Math.abs(b.p) <= 3 && (Math.abs(a.p) <= 12 && a.q <= 12 || lett(a, ab)) || Math.abs(a.p) <= 3 && a.q <= 3 && Math.abs(b.p) <= 5)) return "steg " + (i + 1) + ": potens som ikkje kan reknast i hovudet";
      if (op.o === "√" && !(Math.abs(r.p) <= 15 && r.q <= 15 || lett(r, rb))) return "steg " + (i + 1) + ": rot som ikkje kan reknast i hovudet";
      if ((op.o === "+" || op.o === "−") && (ab || bb)) { const qa = ab ? a.q : 1, qb = bb ? b.q : 1, L = qa / gcd(qa, qb) * qb; if (L > SPEK.fellesnemnar) return "steg " + (i + 1) + ": fellesnemnar " + L + " er over 24"; omgj += (qa !== L && qa !== 1 ? 1 : 0) + (qb !== L && qb !== 1 ? 1 : 0); }
    }
    if (omgj > SPEK.omgjering) return "meir enn éi omgjering (" + omgj + ")";
    const fv = fasit(o), siste = k.ops.length ? fra(k.ops[k.ops.length - 1].r) : null;
    if (fv && siste && !lik(siste, fv) && !(k.svar !== undefined && lik(fra(k.svar), fv))) return "reknestega endar ikkje i fasiten";
    if (k.svar !== undefined && !(lik(siste, fra(k.svar)) || String(k.svar).split("/").every(x => kjende.some(y => lik(y, abs(fra(x))))))) return "svaret er ikkje rekna ut i stega";
    if (fv && !k.ops.length && !har(fv)) return "svaret står ikkje i oppgåva, og det finst ingen reknesteg";
    if (!fv && !svarTal(o).every(x => kjende.concat(brukte).some(y => lik(y, x)) || SPEK.konst.some(c => lik(R(c), x)))) return "tal i svaret er ikkje rekna ut";
    if (fv && siffer(fv) > SPEK.maksSiffer) return "svaret har meir enn 3 gjeldande siffer";
    return null;
  }
  return { sjekk, SPEK, tal, fasit };
})();

// ===== MODUL: tests/v9v.js (v9.0 økt 2c: vanskegrad, AK9 og AK15–AK19) =====
function kartMaalt(trinn, id, v, nFro) {
  let ok = 0, n = 0; const u = new Set();
  for (let i = 0; i < nFro; i++) { n++; const o = M.lag(id, 9000 + i * 7919, trinn, v); if (o) { ok++; u.add(o.nokkel); } if (i === 19 && ok < 15) break; }
  return n === nFro && ok / nFro >= C.VANSKE.kart.minDel && u.size / nFro >= C.VANSKE.kart.minUnike;
}
/** Byggjer VANSKEKART frå generatorane (same regel som testen kontrollerer). Underkommando «vanskekart». */
export function byggVanskekart() {
  const kart = { 7: {}, 8: {}, 9: {}, 10: {} };
  for (const t of [7, 8, 9, 10]) for (const c of L.kapittelFor(t)) for (const id of c.typar) { if (M.TYPE[id].samansett) continue; const s = M.VANSKAR.filter(v => kartMaalt(t, id, v, C.VANSKE.kart.fro)).join(""); if (s) kart[t][id] = s; }
  return kart;
}
/** Logg som gir «Godt dokumentert» på typen g (sjekka i testen): 16 rette fritekstsvar over 4 dagar. */
function godLogg(g, k, v) { const L0 = []; for (let i = 0; i < 16; i++) { const e = { t: Date.UTC(2026, 10, 2 + (i % 4), 10, i), g, c: L.kapittelAv(g), r: 2, fmt: "ft", k }; if (v) e.v = v; L0.push(e); } return L0; }
async function testarV9V(R, node, opts) {
  opts = opts || {}; const { gruppe, sjekk } = R, lik = R.lik.bind(R), N1000 = opts.full ? 1000 : node ? 60 : 8;
  gruppe("V9-V omgrep og parametrar");
  lik([C.VANSKE.standard, C.VANSKE.hovudrekning.maksSteg, C.VANSKE.hovudrekning.maksSiffer, C.VANSKE.hovudrekning.maksFellesnemnar, C.VANSKE.hovudrekning.maksOmgjering, C.VANSKE.minTyparPerKapittel], ["B", 3, 3, 24, 1, 3], "parametrar etter TILLEGG V (standard B, 3 steg, 3 siffer, fellesnemnar 24, éi omgjering, 3 typar per kapittel)");
  lik([KF.SPEK.maksSteg, KF.SPEK.maksSiffer, KF.SPEK.fellesnemnar, KF.SPEK.omgjering], [C.VANSKE.hovudrekning.maksSteg, C.VANSKE.hovudrekning.maksSiffer, C.VANSKE.hovudrekning.maksFellesnemnar, C.VANSKE.hovudrekning.maksOmgjering], "den uavhengige kontrollen og appen har same grenser");
  lik(M.VANSKAR, ["A", "B", "C"], "vanskegradene er A, B og C"); lik([M.VANSKE_NAMN.A, M.VANSKE_NAMN.B, M.VANSKE_NAMN.C], ["grunnleggjande", "middels", "krevjande"], "A grunnleggjande, B middels, C krevjande");
  if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"), app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
    const ui = ["js/ui.js", "js/tekst.js", "index.html"].map(f => fs.readFileSync(path.join(app, f), "utf8")).join("\n"), tekstar = (ui.match(/"[^"\n]*"/g) || []).filter(s => /\s/.test(s) && !/^"(\.|#|\[|:|@)/.test(s));
    lik(tekstar.filter(s => /\bnivå\b/i.test(s)).slice(0, 3), [], "ordet «nivå» blir ikkje brukt i brukargrensesnittet (tekststrengar i ui.js, tekst.js og index.html)");
    const tt = fs.readFileSync(path.join(app, "tests/tests.js"), "utf8"); sjekk(/variasjonsklasse V1\/V2\/V3/.test(tt) && /AK8: ingen type i variasjonsklasse V3/.test(tt), "dekningstesten bruker variasjonsklasse V1/V2/V3 (tidlegare A/B/C)");
  } else R.ikkje("V9-V: statisk søk etter «nivå» (krev Node)");
  sjekk(/variasjonsklasse/.test(X.omAppen(10).map(s => JSON.stringify(s)).join(" ")) && !/nivå A er minst/.test(X.omAppen(10).map(s => JSON.stringify(s)).join(" ")), "Om appen kallar oppgåverommet variasjonsklasse V1/V2/V3");
  sjekk(X.regelbok().some(r => r.id === "vanske" && /i hovudet/.test(r.formel) && r.parameterverdiar.length > 5), "regelboka har vanskegrad og kladdefri-kriteriet med parametrar");

  gruppe("V9-V AK15 datamodell og innstilling");
  { const S = T.migrerV7({ schema: 9, log: [{ t: 1, g: "1.1", c: "h1", r: 2, fmt: "mc" }], days: [] }, { trinn: 10 });
    lik([S.trinn["7"].vanske, S.trinn["8"].vanske, S.trinn["9"].vanske, S.trinn["10"].vanske, S.schema], ["B", "B", "B", "B", 13], "migrering frå v8: vanskegrad B på alle trinn, schema 13");
    lik(T.migrerV7(JSON.parse(JSON.stringify(S))), S, "migreringa er idempotent med vanskegrad");
    const S2 = T.migrerV7({ schema: 12, log: [], trinn: { "7": { vanske: "C" }, "10": { vanske: "x" } } }); lik([S2.trinn["7"].vanske, S2.trinn["10"].vanske], ["C", "B"], "gyldig vanskegrad blir bevart, ugyldig blir B");
    const lg = mockLager(); T.fullforVelkomst(lg, { namn: "", trinn: 10 }, "2026-12-15"); let S3 = T.migrerV7({ schema: 9, log: [{ t: 5, g: "1.1", c: "h1", r: 2, fmt: "mc", k: 10 }, { t: 6, g: "1.1", c: "h1", r: 0, fmt: "mc", k: 7 }] }, { trinn: 10 }); S3 = T.lagreV7(lg, S3).S;
    const for1 = JSON.parse(JSON.stringify(S3)); const r = T.settVanske(lg, S3, 10, "C");
    sjekk(r.ok && r.endra && T.vanskeFor(r.S, 10) === "C" && T.vanskeFor(r.S, 7) === "B", "settVanske: 10. trinn får C, 7. trinn er uendra");
    const etter = JSON.parse(JSON.stringify(r.S)); delete etter.rev; delete for1.rev; etter.trinn["10"].vanske = "B";
    lik(etter, for1, "byte av vanskegrad slettar eller endrar ingen andre data (logg, dagar, milepælar, parkert økt)");
    sjekk(T.lastV7(lg).trinn["10"].vanske === "C", "vanskegrada er lagra og blir lesen att");
    const r2 = T.settVanske(lg, r.S, 10, "C"); sjekk(r2.ok && !r2.endra, "same vanskegrad gjer ingenting"); sjekk(!T.settVanske(lg, r.S, 10, "D").ok, "ugyldig vanskegrad blir avvist");
    sjekk(T.TRINNFELT.indexOf("vanske") >= 0 && T.FELLESFELT.indexOf("vanske") < 0, "vanskegrad er trinnavhengig (TRINNFELT), ikkje felles");
    const k1 = JSON.parse(T.lagKopi(r.S, T.hentProfil(lg))), back = T.lesKopi(JSON.stringify(k1)); sjekk(k1.v === 14 && back.ok && back.data.trinn["10"].vanske === "C", "kopiformat 14 (v9.2) tek med vanskegrada"); }

  gruppe("V9-V loggpostar (v)");
  { const o = M.lag("1.5", 4242, 10, "B"), k = T.nyttKort(Object.assign(o, { typeId: "1.5" }), "mc", null, 10), e = T.loggPost(k, 2, { t: 1, fmt: "mc", trinn: 10 });
    sjekk(e.v === "B" && e.k === 10, "ny loggpost har v (vanskegrada kortet vart laga med) og k");
    const o2 = M.lag("1.5", 4242, 10); o2.typeId = "1.5"; const e2 = T.loggPost(T.nyttKort(o2, "mc", null, 10), 2, { t: 1, fmt: "mc" }); sjekk(!("v" in e2), "kort laga utan vanskegrad får ingen v");
    sjekk(T.vAv({ g: "1.1" }) === "B" && T.vAv({ v: "A" }) === "A" && T.vAv({ v: "Q" }) === "B", "postar utan v blir lesne som B");
    const S = T.migrerV7({ schema: 12, log: [{ t: 1, g: "1.1", c: "h1", r: 2, fmt: "mc", k: 10 }], trinn: {} }); sjekk(!("v" in S.log[0]), "eldre postar blir ikkje skrivne om");
    const ff = T.lagreFeilFro([], { g: "1.5", fro: 4242, t: 1, k: 10, v: "B" }); sjekk(ff[0].v === "B", "Mine feil (feilFro) lagrar vanskegrada"); }

  gruppe("V9-V AK16 utval på vald vanskegrad");
  for (const tr of [7, 10]) for (const v of M.VANSKAR) {
    const pool = T.typePool(tr, { vanske: v }), feil = pool.filter(t => { const w = M.vanskeForType(tr, t.id, v); return !w || M.vanskarForType(tr, t.id).indexOf(w) < 0; });
    lik(feil.map(t => t.id), [], tr + ". trinn " + v + ": berre typar som finst på vanskegrada for kapittelet (" + pool.length + " typar)");
    const kap = {}; pool.forEach(t => { (kap[t.kapittel] = kap[t.kapittel] || []).push(t.id); });
    L.kapittelFor(tr).forEach(c => { const kv = M.kapittelVanske(tr, c.id, v); if (!kv.fallback) sjekk((kap[c.id] || []).every(id => M.vanskeForType(tr, id, v) === v), tr + "/" + c.id + "/" + v + ": utan fallback blir vald vanskegrad brukt"); });
    const rng = lagRng(31 + tr), uniq = new Set(); let ut = 0;
    for (let i = 0; i < (node ? 60 : 10); i++) { const t = T.velType([], { trinn: tr, rng, vanske: v }); if (!t) continue; uniq.add(t.id); if (!M.vanskeForType(tr, t.id, v)) ut++; }
    sjekk(ut === 0 && uniq.size >= 5, tr + ". trinn " + v + ": velType vel berre typar på vanskegrada (" + uniq.size + " ulike)");
  }
  { const S0 = [7, 10].flatMap(tr => L.kapittelFor(tr).map(c => [tr, c.id])); let fb = 0, rett = 0;
    S0.forEach(([tr, kap]) => M.VANSKAR.forEach(v => { const kv = M.kapittelVanske(tr, kap, v), n = id => M.vanskarForType(tr, id); const typar = L.kapittelFor(tr).find(c => c.id === kap).typar.filter(id => !M.TYPE[id].samansett);
      const tal = w => typar.filter(id => n(id).indexOf(w) >= 0).length;
      if (!kv.fallback) { if (tal(v) >= 3) rett++; return; } fb++;
      const venta = M.naboVanskar(v).find(w => tal(w) >= 3) || null; if (venta) sjekk(kv.v === venta && tal(v) < 3, tr + "/" + kap + "/" + v + ": fallback til næraste vanskegrad, lågare først (" + venta + ")");
      else sjekk(kv.blanda && typar.filter(id => n(id).length).every(id => M.vanskeForType(tr, id, v) === M.naboVanskar(v).find(w => n(id).indexOf(w) >= 0)), tr + "/" + kap + "/" + v + ": ingen vanskegrad har 3 typar: kvar type på næraste vanskegrad han har"); }));
    lik(M.naboVanskar("B"), ["B", "A", "C"], "rekkjefølgja for fallback: næraste, lågare først (B → A → C)"); lik(M.naboVanskar("C"), ["C", "B", "A"], "C → B → A"); lik(M.naboVanskar("A"), ["A", "B", "C"], "A → B → C");
    sjekk(rett > 0, "kapittel utan fallback: " + rett + ", med fallback: " + fb);
    sjekk(M.vanskeFallbackKapittel(10, "C").every(x => x.fallback) && M.vanskeFallbackKapittel(7, "B").length === 0, "lista over kapittel med fallback (for den nøytrale teksten)"); }
  { const o = M.lag("1.5", 777, 10, "C") || M.lag("1.6", 777, 10, "B"); o.typeId = o.id; const k = T.nyttKort(o, "ft", null, 10); const s = T.kortSkildring(k);
    sjekk(s.v === o.vanske, "parkert kort har vanskegrada (v) i skildringa");
    const k2 = T.kortFraSkildring(s, M.lag(s.g, s.fro, s.k, s.v)); sjekk(k2 && k2.oppgave.sporsmal + k2.oppgave.uttrykk === o.sporsmal + o.uttrykk && k2.oppgave.vanske === o.vanske, "parkert kort kjem att som same oppgåve på same vanskegrad, også etter byte av vanskegrad");
    const o3 = M.lag("1.5", 4242, 10, "B"), o4 = M.lag("1.5", 4242, 10, "B"); sjekk(JSON.stringify(o3) === JSON.stringify(o4), "same type, frø, trinn og vanskegrad gir same oppgåve (Mine feil «Prøv same oppgåve att»)"); }
  { const H = M.nyHistorikk(null), rng = lagRng(5); let ok = 0, n = 0; for (const id of Object.keys(M.VANSKEKART[10]).slice(0, 25)) { const v = M.vanskarForType(10, id)[0], r = M.nyOppgave(H, id, 10, { rng, vanske: v }); if (!r) continue; n++; if (r.oppgave.vanske === v && r.oppgave.kladd) ok++; } sjekk(n >= 20 && ok === n, "nyOppgave med vanskegrad gir oppgåver på vanskegrada med reknemetadata (" + ok + "/" + n + ")"); }

  gruppe("V9-V kanari: vanskegrad på 7 påverkar ikkje 10");
  { const lg = mockLager(); T.fullforVelkomst(lg, { namn: "", trinn: 10 }, "2026-12-15"); let S = T.lagreV7(lg, T.migrerV7({}, { trinn: 10 })).S;
    const p10 = JSON.stringify(T.typePool(10, { vanske: T.vanskeFor(S, 10) }).map(t => t.id)), o10 = JSON.stringify(M.lag("1.5", 99, 10, T.vanskeFor(S, 10)));
    S = T.settVanske(lg, S, 7, "C").S;
    sjekk(T.vanskeFor(S, 10) === "B" && T.vanskeFor(S, 7) === "C", "vanskegrad C på 7 endrar ikkje vanskegrada på 10");
    sjekk(JSON.stringify(T.typePool(10, { vanske: T.vanskeFor(S, 10) }).map(t => t.id)) === p10 && JSON.stringify(M.lag("1.5", 99, 10, T.vanskeFor(S, 10))) === o10, "utvalet og oppgåvene på 10 er uendra"); }

  gruppe("V9-V AK18 måloppnåing");
  { const m = L.koplingTrinn(10).find(x => x.vurderbar !== "nei" && x.oppgavetypar.some(t => t.vekt === 1 && L.oppgavetyparFor(10).indexOf(t.id) >= 0)), g = m.oppgavetypar.find(t => t.vekt === 1 && L.oppgavetyparFor(10).indexOf(t.id) >= 0).id;
    sjekk(T.statusFor(godLogg(g, 10)).status === T.STATUS.GODT, "grunnlag: loggen gir «Godt dokumentert» utan vanskegrad (v8-postar)");
    const st = v => T.maaloppnaaing(godLogg(g, 10, v), 10).maal.find(x => x.id === m.id);
    sjekk(st("A").status === T.STATUS.GOD_VEG, "berre svar på A: status er maks «På god veg» (nest høgaste)");
    sjekk(st("B").status === T.STATUS.GODT && st("C").status === T.STATUS.GODT && st(null).status === T.STATUS.GODT, "svar på B eller C (eller utan v) gir «Godt dokumentert»");
    const blanda = godLogg(g, 10, "A"); blanda[3].v = "B"; sjekk(T.maaloppnaaing(blanda, 10).maal.find(x => x.id === m.id).status === T.STATUS.GODT, "eitt rett svar på B innan målet er nok");
    const feilB = godLogg(g, 10, "A"); feilB[3].v = "B"; feilB[3].r = 0; sjekk(T.maaloppnaaing(feilB, 10).maal.find(x => x.id === m.id).status !== T.STATUS.GODT, "eit feil svar på B gir ikkje høgaste status");
    sjekk(T.hentStatus("maal", m.id, godLogg(g, 10, "A")).status === T.STATUS.GOD_VEG, "same regel i hentStatus (milepælar)");
    sjekk(st("A").n === 16 && st("A").mestOvd === "A" && st("C").mestOvd === "C" && st(null).mestOvd === "B", "alle svar tel uansett vanskegrad, og «Mest øvd på» blir rekna");
    const lg = mockLager(); T.fullforVelkomst(lg, { namn: "", trinn: 10 }, "2026-12-15"); let S = T.migrerV7({ schema: 12, log: godLogg(g, 10, "A"), trinn: {} }); S = T.lagreV7(lg, S).S; const for1 = JSON.stringify(T.maaloppnaaing(T.loggFor(S, 10), 10));
    S = T.settVanske(lg, S, 10, "C").S; sjekk(JSON.stringify(T.maaloppnaaing(T.loggFor(S, 10), 10)) === for1, "byte av vanskegrad nullstiller ingenting i måloppnåinga");
    const R0 = T.rapportObjekt(S, T.hentProfil(lg), 10, "2026-12-15", {}); sjekk(R0.maal.maal.find(x => x.id === m.id).mestOvd === "A", "rapportobjektet har «Mest øvd på» per mål");
    if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"), ui = fs.readFileSync(path.join(path.resolve(fileURLToPath(new URL("..", import.meta.url))), "js/ui.js"), "utf8");
      const rs = ui.slice(ui.indexOf("export function rapportSeksjonar")), mk = ui.slice(ui.indexOf("function kunnskapSkjerm"));
      sjekk((/s\.push\(\{ id: "(\w+)"/.exec(rs) || [])[1] === "maal" && /Mest øvd på/.test(rs.slice(0, 2500)), "rapport-PDF: første seksjon er måloppnåing per kompetansemål, med «Mest øvd på»");
      sjekk(mk.indexOf('"Måloppnåing mot kompetansemåla etter "') > 0 && mk.indexOf('"Måloppnåing mot kompetansemåla etter "') < mk.indexOf("sm.tittel"), "Min kunnskap: måloppnåinga kjem før samandraget"); } }

  gruppe("V9-V AK9 utan vanskeparameter er uendra");
  { let ulik = 0, n = 0; for (const id of L.oppgavetyparFor(10)) for (let i = 0; i < (node ? 10 : 2); i++) { const f = 1000 + i * 7919; n++; if (JSON.stringify(M.lag(id, f, 10)) !== JSON.stringify(M.lag(id, f, 10, undefined)) || JSON.stringify(M.lag(id, f, 10)) !== JSON.stringify(M.lag(id, f, 10, null))) ulik++; }
    sjekk(ulik === 0, "lag(id, frø, 10) = lag(id, frø, 10, undefined) = lag(id, frø, 10, null) for alle typar (" + n + ")");
    const o = M.lag("1.5", 5, 10), b = M.lag("1.5", 5, 10, "B"); sjekk(!o.vanske && !o.kladd && b.vanske === "B" && b.fro === 5, "vanskegrada er ei eiga grein med eigne frø (oppgåva utan vanske har verken vanske eller kladd)"); }

  gruppe("V9-V AK19 dekning per kapittel og kompetansemål");
  for (const tr of [7, 10]) {
    L.kapittelFor(tr).forEach(c => M.VANSKAR.forEach(v => { const n = c.typar.filter(id => !M.TYPE[id].samansett && M.vanskarForType(tr, id).indexOf(v) >= 0).length, fb = M.VANSKE_FALLBACK[tr][c.id] && M.VANSKE_FALLBACK[tr][c.id][v];
      sjekk(n >= 3 ? !fb : !!fb && /Næraste vanskegrad/.test(fb), tr + "/" + c.id + "/" + v + ": " + n + " typar" + (n < 3 ? ", lista med fallback og grunngjeving" : "")); }));
    const utan = L.oppgavetyparFor(tr).filter(id => !M.harVanske(tr, id)); lik(utan.filter(id => !(M.VANSKE_UTEKNE[tr][id] || "").trim()), [], tr + ". trinn: kvar type som ikkje er med på nokon vanskegrad, har grunngjeving (" + utan.length + ")");
    lik(Object.keys(M.VANSKE_UTEKNE[tr]).filter(id => M.harVanske(tr, id)), [], tr + ". trinn: ingen type er både med og teken ut");
    L.koplingTrinn(tr).filter(m => m.vurderbar !== "nei" && m.oppgavetypar.some(t => L.oppgavetyparFor(tr).indexOf(t.id) >= 0)).forEach(m => sjekk(m.oppgavetypar.some(t => /[BC]/.test((M.VANSKEKART[tr][t.id] || ""))), tr + "/" + m.id + ": minst éin type på B eller C" + (tr === 10 ? " (ingen unnatak etter 4c1, R9 fjerna, R26)" : " (ingen unnatak på 7. trinn etter 4b2, R22)")));
  }
  sjekk(L.oppgavetyparFor(7).filter(id => !M.TYPE[id].samansett).every(id => M.harVanske(7, id)), "alle enkelttypar på 7. trinn er med på minst éi vanskegrad");
  if (opts.full) { const k = byggVanskekart(); lik(k, M.VANSKEKART, "VANSKEKART stemmer med generatorane (" + C.VANSKE.kart.fro + " frø per type og vanskegrad)"); }
  else R.ikkje("V9-V: VANSKEKART mot generatorane (node tests/tests.js v9v)");

  gruppe("V9-V AK17 kladdefri (uavhengig kontroll, " + N1000 + " frø per type og vanskegrad)");
  { const feil = [], nullar = []; let n = 0, par = 0;
    for (const tr of [7, 10]) for (const id of Object.keys(M.VANSKEKART[tr])) for (const v of M.vanskarForType(tr, id)) { par++; let nn = 0;
      for (let i = 0; i < N1000; i++) { const o = M.lag(id, (i * 2654435761 + 12345) >>> 0, tr, v); if (!o) { nn++; continue; } n++;
        if (o.vanske !== v) { feil.push(tr + "/" + id + "/" + v + ": feil vanskegrad"); break; }
        const g = KF.sjekk(o); if (g) { feil.push(tr + "/" + id + "/" + v + ": " + g + " · " + String(o.sporsmal + " " + o.uttrykk).replace(/<[^>]+>/g, "").slice(0, 70)); break; } }
      if (nn > N1000 * (1 - C.VANSKE.kart.minDel + 0.10)) nullar.push(tr + "/" + id + "/" + v + ": " + nn); }
    lik(feil.slice(0, 6), [], "alle oppgåver på A, B og C er kladdefrie (" + n + " oppgåver, " + par + " par type × vanskegrad)");
    if (N1000 >= 50) lik(nullar.slice(0, 6), [], "greina gir oppgåve for minst 85 % av frøa (kartet krev 95 % på 100 andre frø; 10 prosentpoeng utvalstoleranse)"); else R.ikkje("V9-V: del frø med oppgåve (krev minst 50 frø; i nettlesaren berre " + N1000 + ")");
    if (opts.full) R.maal("V9-V KLADDEFRI: " + n + " oppgåver, " + par + " par, " + N1000 + " frø per par, 0 brot"); }
  { const lag = (q, m, svar, ops, ex) => Object.assign({ sporsmal: q, uttrykk: m, retting: { t: "num", v: String(svar) }, fasit: String(svar), kladd: Object.assign({ steg: ops.length, ops, mellom: ops.map(x => x.r) }, ex || {}) });
    sjekk(KF.sjekk(lag("Rekn ut.", "12 − 2 · 4", 4, [{ o: "·", a: 2, b: 4, r: 8 }, { o: "−", a: 12, b: 8, r: 4 }])) === null, "kontrollen godtek ei kladdefri oppgåve");
    sjekk(/gonging/.test(KF.sjekk(lag("Rekn ut.", "23 · 17", 391, [{ o: "·", a: 23, b: 17, r: 391 }]))), "kontrollen avviser 23 · 17 (ingen eittsifra eller rund faktor)");
    sjekk(/siffer/.test(KF.sjekk(lag("Rekn ut.", "1 234 + 5", 1239, [{ o: "+", a: 1234, b: 5, r: 1239 }]))), "kontrollen avviser mellomresultat med 4 gjeldande siffer");
    sjekk(KF.sjekk(lag("Rekn ut.", "1 200 + 300", 1500, [{ o: "+", a: 1200, b: 300, r: 1500 }])) === null, "runde tal som 1 200 er tillatne");
    sjekk(/deling/.test(KF.sjekk(lag("Rekn ut.", "84 : 12", 7, [{ o: ":", a: 84, b: 12, r: 7 }]))), "kontrollen avviser deling med 12 (ikkje eittsifra eller rund)");
    sjekk(/reknesteg/.test(KF.sjekk(lag("Rekn ut.", "1 + 2 + 3 + 4 + 5", 15, [{ o: "+", a: 1, b: 2, r: 3 }, { o: "+", a: 3, b: 3, r: 6 }, { o: "+", a: 6, b: 4, r: 10 }, { o: "+", a: 10, b: 5, r: 15 }]))), "kontrollen avviser fire reknesteg");
    sjekk(/ikkje 9/.test(KF.sjekk(lag("Rekn ut.", "2 · 4", 9, [{ o: "·", a: 2, b: 4, r: 9 }]))), "kontrollen reknar kvart steg på nytt");
    sjekk(/står i oppgåva/.test(KF.sjekk(lag("Rekn ut.", "7 · 8", 56, [{ o: "·", a: 7, b: 9, r: 63 }, { o: "−", a: 63, b: 7, r: 56 }]))), "kontrollen avviser tal som ikkje står i oppgåva");
    sjekk(/fellesnemnar/.test(KF.sjekk(Object.assign(lag("Rekn ut.", "", 0, [{ o: "+", a: "1/5", b: "1/7", r: "12/35" }]), { retting: { t: "frac", v: "12/35" }, uttrykk: '<span class="ovf"><span>1</span><span>5</span></span> + <span class="ovf"><span>1</span><span>7</span></span>' }))), "kontrollen avviser fellesnemnar over 24");
    sjekk(/endar ikkje/.test(KF.sjekk(lag("Rekn ut.", "2 · 4", 9, [{ o: "·", a: 2, b: 4, r: 8 }]))), "kontrollen krev at stega endar i fasiten"); }
}

// ===== MODUL: tests/v91k.js (v9.1 økt 4c2: kladdtypar i Øv meir, ikkje i Sveip) =====
/** Utval slik ui.js lagNesteKort1 gjer det i ei «Øv med kladd»-økt: utvalde typar, utan vanskegrad (A7.5), ctx.kladd = true. */
export function simulerKladdOkt(kort, trinn, fro) {
  const rng = lagRng(fro || 3), H = M.nyHistorikk(null), typar = T.kladdtyparFor(trinn), logg = [], utan = new Set(), ut = { kort: 0, nullkort: 0, ikkjeKladd: 0, medVanske: 0, utanforTypar: 0, brukt: {}, ulikV8: 0 };
  for (let i = 0; i < kort; i++) {
    const siste = logg.slice(-6), ctx = { trinn, rng, okt: typar.length <= 3 ? [] : siste, utan, iDag: "2026-12-15", vanske: null, kladd: true, fleirval: false, typar: typar.filter(id => !utan.has(id)) };
    let r = null, id = null; for (let f = 0; f < 40 && !r; f++) { const v = ctx.typar.length ? T.velType(logg.map((g, j) => ({ t: j, g, r: 2 })), ctx) : null; if (!v) { utan.clear(); ctx.typar = typar; continue; } id = v.id; r = M.nyOppgave(H, id, trinn, { rng, vanske: null }); if (!r) { utan.add(id); ctx.typar = typar.filter(x => !utan.has(x)); } }
    if (!r) { ut.nullkort++; utan.clear(); continue; }
    const o = r.oppgave; ut.kort++; ut.brukt[id] = (ut.brukt[id] || 0) + 1;
    if (!T.erKladdtype(trinn, id)) ut.ikkjeKladd++; if (o.vanske !== undefined) ut.medVanske++; if (typar.indexOf(id) < 0) ut.utanforTypar++;
    const v8 = M.lag(id, o.fro, trinn); if (!v8 || JSON.stringify([v8.sporsmal, v8.uttrykk, v8.svar, v8.fasit, v8.retting]) !== JSON.stringify([o.sporsmal, o.uttrykk, o.svar, o.fasit, o.retting])) ut.ulikV8++;
    M.registrer(H, o); logg.push(id);
  }
  return ut;
}
async function testarV91k(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R), D = "2026-12-15", N = node ? 3000 : 300;
  const ID = tr => L.oppgavetyparFor(tr).filter(id => M.TYPE[id]);
  gruppe("V9.1-4c2 B1: kartlegging av kladdtypar (rekna frå VANSKEKART og poolen)");
  for (const [tr, venta] of [[10, { alle: 294, kladd: 92, enkle: 72, samansette: 20, medVanske: 202 }], [7, { alle: 61, kladd: 3, enkle: 0, samansette: 3, medVanske: 58 }]]) {
    const alle = ID(tr), kl = T.kladdtyparFor(tr), utanKart = alle.filter(id => !M.harVanske(tr, id));
    lik([alle.length, kl.length, kl.filter(id => !M.TYPE[id].samansett).length, kl.filter(id => M.TYPE[id].samansett).length, alle.length - kl.length], [venta.alle, venta.kladd, venta.enkle, venta.samansette, venta.medVanske], tr + ". trinn: tal typar i alt, kladdtypar (enkle og samansette) og typar med vanskegrad");
    lik(kl, utanKart, tr + ". trinn: kladdtypar = typar i poolen utan oppføring i VANSKEKART (ingen parallell klassifisering)");
    sjekk(kl.every(id => T.erKladdtype(tr, id)) && alle.filter(id => !kl.includes(id)).every(id => !T.erKladdtype(tr, id)), tr + ". trinn: erKladdtype er konsistent med kladdtyparFor");
    { const synlege = new Set(L.kapittelFor(tr).flatMap(c => c.typar)); lik(kl.filter(id => !synlege.has(id)), [], tr + ". trinn: kvar kladdtype ligg i eit synleg kapittel (kan nåast frå kapittelvisinga i Øv meir)"); }
    R.maal("4c2 B1 " + tr + ". trinn: " + alle.length + " typar, " + (alle.length - kl.length) + " kladdefrie (med vanskegrad), " + kl.length + " krev kladd (" + venta.enkle + " enkle og " + venta.samansette + " samansette)"); }
  lik([T.kladdtyparFor(7).filter(id => !L.oppgavetyparFor(7).includes(id) || !T.erKladdtype(10, id)), L.oppgavetyparFor(7).length < L.oppgavetyparFor(10).length], [[], true], "kladdtypane på 7. trinn ligg i poolen for 7. trinn og er òg kladdtypar på 10. trinn (trinnskiljet er uendra)");
  gruppe("V9.1-4c2 B2/AK20: Sveip og kladdefrie økter får aldri kladdtypar; Øv meir kan velje dei");
  for (const tr of [7, 10]) { const kl = new Set(T.kladdtyparFor(tr));
    for (const v of M.VANSKAR) { const sveip = T.typePool(tr, { fleirval: true, vanske: v }), ov = T.typePool(tr, { vanske: v });
      sjekk(sveip.length > 30 && !sveip.some(t => kl.has(t.id)), tr + ". trinn, vanskegrad " + v + ": Sveip-poolen (" + sveip.length + " typar) har ingen kladdtypar");
      sjekk(!ov.some(t => kl.has(t.id)), tr + ". trinn, vanskegrad " + v + ": kapittel-poolen i Øv meir (kladdefri) har ingen kladdtypar");
      const med = T.typePool(tr, { vanske: v, kladd: true }); sjekk([...kl].every(id => med.some(t => t.id === id)), tr + ". trinn, vanskegrad " + v + ": med kladd: true er alle " + kl.size + " kladdtypar med (også samansette)"); }
    const ber = T.typePool(tr, { berreKladd: true }); lik(ber.map(t => t.id).sort(), [...kl].sort(), tr + ". trinn: berreKladd gir nett kladdtypane");
    const utanOpt = T.typePool(tr, { tilgjengeleg: true }), medOpt = T.typePool(tr, { tilgjengeleg: true, kladd: true }); sjekk(!utanOpt.some(t => kl.has(t.id)) && medOpt.length === utanOpt.length + kl.size, tr + ". trinn: «tilgjengeleg» utan kladd er uendra, med kladd kjem " + kl.size + " typar til");
    for (const v of M.VANSKAR) { const rng = lagRng(5 + tr), utan = new Set(), logg = []; let brot = 0, kort = 0;
      for (let i = 0; i < (node ? 4000 : 300); i++) { const x = T.velType(logg, { trinn: tr, rng, okt: logg.slice(-6).map(e => e.g), iDag: D, vanske: v, utan }); if (!x) { utan.clear(); continue; } kort++; if (kl.has(x.id)) brot++; logg.push({ t: i, g: x.id, r: rng() < 0.7 ? 2 : 0 }); }
      sjekk(kort > 100 && brot === 0, tr + ". trinn, vanskegrad " + v + ": velType (Sveip) gir 0 kladdtypar på " + kort + " trekk"); }
  }
  gruppe("V9.1-4c2 B2: «Øv med kladd»-økt bruker eksisterande generatorar utan vanskegrad (A7.5, AK21)");
  for (const tr of [7, 10]) { const r = simulerKladdOkt(node ? 3000 : 300, tr, 11 + tr), kl = T.kladdtyparFor(tr);
    sjekk(r.kort >= (node ? 2900 : 290) && r.ikkjeKladd === 0 && r.medVanske === 0 && r.utanforTypar === 0 && r.ulikV8 === 0, tr + ". trinn: " + r.kort + " kort i kladdøkt: alle kladdtypar, utan vanskegrad og med same output som M.lag(id, frø, trinn) (v8.0) " + JSON.stringify({ i: r.ikkjeKladd, v: r.medVanske, u: r.utanforTypar, ul: r.ulikV8 }));
    sjekk(Object.keys(r.brukt).length >= Math.floor(kl.length * 0.9), tr + ". trinn: " + Object.keys(r.brukt).length + " av " + kl.length + " kladdtypar i bruk i simuleringa"); R.maal("4c2 kladdøkt-simulering " + tr + ". trinn: " + r.kort + " kort, " + Object.keys(r.brukt).length + " av " + kl.length + " typar, " + r.nullkort + " nullkort"); }
  { let avvik = [], ikkjeLaga = []; for (const tr of [7, 10]) for (const id of T.kladdtyparFor(tr)) {
      const v = T.velType([], { trinn: tr, rng: lagRng(1), iDag: D, vanske: null, kladd: true, fleirval: false, typar: [id] }); if (!v || v.id !== id) { avvik.push(tr + ":" + id); continue; }
      const H = M.nyHistorikk(null), r = M.nyOppgave(H, id, tr, { rng: lagRng(2), vanske: null }); if (!r) { ikkjeLaga.push(tr + ":" + id); continue; } }
    lik([avvik, ikkjeLaga], [[], []], "kvar kladdtype (begge trinn) kan veljast åleine i ei Øv meir-økt og gir ei oppgåve"); }
  gruppe("V9.1-4c2 B2/B4: svarmekanismar, hint og løysing fungerer for alle kladdtypar");
  { const feil = []; let tal = 0, mc = 0, ft = 0, del = 0; const FRITEKST = T.KREV_FRITEKST;
    for (const tr of [7, 10]) for (const id of T.kladdtyparFor(tr)) { for (let i = 0; i < (node ? 12 : 3); i++) { const o = M.lag(id, 1000 + i * 7919, tr); if (!o) { feil.push(id + ": ingen oppgåve (frø " + i + ")"); continue; } tal++; o.typeId = id;
        if (!(o.metode || (o.steg && o.steg.length))) feil.push(id + ": manglar løysingsforklaring");
        if (o.delsporsmal) { del++; if (!M.validerSamansett(o)) feil.push(id + ": samansett oppgåve er ugyldig"); continue; }
        if (!KJ.rett(o.retting, Array.isArray(o.fasit) || typeof o.fasit === "number" ? o.fasit : String(o.fasit)).ok) feil.push(id + ": fasit blir ikkje godkjend (" + o.fasit + ")");
        if (!FRITEKST.has(id)) { const f = M.fleirval(o, lagRng(i + 1)); if (!f) continue; mc++; if (f.alternativ.length < 3 || new Set(f.alternativ.map(String)).size !== f.alternativ.length) feil.push(id + ": fleirval utan 3 ulike alternativ"); } else ft++; } }
    lik(feil.slice(0, 5), [], "alle kladdtypar: fasit godkjend av retteverket, løysingsforklaring finst, samansette gyldige og fleirval har ulike alternativ (" + tal + " oppgåver, " + mc + " fleirval, " + ft + " berre fritekst, " + del + " samansette)");
    R.maal("4c2 svarmekanismar: " + tal + " oppgåver frå kladdtypar kontrollerte"); }
  { const o = M.lag("p.brok.blanda", 4242, 10), o2 = M.lag("p.brok.blanda", 4242, 10, undefined), o3 = M.lag("p.brok.blanda", 4242, 10, null);
    lik([o2 && JSON.stringify(o2), o3 && JSON.stringify(o3)], [JSON.stringify(o), JSON.stringify(o)], "«Prøv same oppgåve att» for kladdtype: lag(id, frø, trinn, udefinert eller null) gir same oppgåve"); }
  gruppe("V9.1-4c2 B3: informasjonstekst for kladdtypar");
  lik(T.KLADD_INFO, "Denne oppgåva kan krevje kladdeark. Bruk papir og blyant til mellomrekning.", "infoteksten er ordrett som i B3");
  for (const tr of [7, 10]) { const id = T.kladdtyparFor(tr)[0], o = M.lag(id, 77, tr); o.typeId = id; const k = T.nyttKort(o, "ft", null, tr);
    sjekk(T.kortKrevKladd(k) === true, tr + ". trinn: kort frå kladdtype (" + id + ") krev kladd (infoteksten blir vist)");
    const vid = Object.keys(M.VANSKEKART[tr]).find(x => /B/.test(M.VANSKEKART[tr][x])), o2 = (() => { for (let f = 77; f < 200; f++) { const q = M.lag(vid, f, tr, "B"); if (q) return q; } })(); o2.typeId = vid; sjekk(T.kortKrevKladd(T.nyttKort(o2, "mc", null, tr)) === false, tr + ". trinn: kort frå kladdefri type (" + vid + ") viser ikkje infoteksten");
    const o3 = M.lag(vid, 77, tr); o3.typeId = vid; sjekk(T.kortKrevKladd(T.nyttKort(o3, "mc", null, tr)) === false, tr + ". trinn: kladdefri type utan vanskegrad (som i AK9) er framleis ikkje ein kladdtype"); }
  gruppe("V9.1-4c2 B4: logging (kl: 1, ingen v), måloppnåing per trinn, Mine feil, Min kunnskap, anbefalingar, streak");
  { const tr = 10, id = T.kladdtyparFor(tr).find(x => !M.TYPE[x].samansett && L.koplingFor(x, tr).length), mal = L.koplingFor(id, tr)[0].maal, norm = Object.keys(M.VANSKEKART[tr])[0];
    const o = M.lag(id, 321, tr); o.typeId = id; const k = T.nyttKort(o, "ft", null, tr), e = T.loggPost(k, 0, { t: 1765800000000, fmt: "ft" });
    sjekk(e.kl === 1 && e.v === undefined && e.k === tr && e.g === id, "loggpost for kladdtype: kl: 1, ingen v, riktig trinn og type " + JSON.stringify(e));
    lik(T.vAv(e), "B", "vAv() les kladdpost som B");
    const normC = Object.keys(M.VANSKEKART[tr]).find(x => /C/.test(M.VANSKEKART[tr][x])), on = (() => { for (let f = 321; f < 500; f++) { const q = M.lag(normC, f, tr, "C"); if (q) return q; } })(); on.typeId = normC;
    const en = T.loggPost(T.nyttKort(on, "mc", null, tr), 2, { t: 1, fmt: "mc" }); sjekk(en.v === "C" && en.kl === undefined, "loggpost for kladdefri type: v er sett, ingen kl");
    const kh = T.nyttKort(o, "ft", null, tr); kh.hint = true; sjekk(T.loggPost(kh, 1, { t: 2, fmt: "ft" }).hint === true, "hint blir registrert på loggposten for kladdtype");
    const kl2 = T.nyttKort(M.lag(id, 322, tr), "ft", null, tr); kl2.oppgave.typeId = id; T.opneFasit(kl2); const el = T.loggPost(kl2, kl2.r, { t: 3, fmt: "ft", losning: kl2.losning }); sjekk(kl2.r === 0 && el.r === 0 && el.losning === true && el.kl === 1, "«Vis løysinga» på kladdtype: logga éin gong som r = 0 med losning og kl: 1");
    const lg = mockLager(); T.fullforVelkomst(lg, { namn: "", trinn: 10 }, D); let S = T.lastV7(lg); const t0 = new Date(2026, 11, 15, 10, 0).getTime();
    for (let i = 0; i < 3; i++) { const oo = M.lag(id, 500 + i, tr); oo.typeId = id; const kk = T.nyttKort(oo, "ft", null, tr); S.log.push(T.loggPost(kk, i === 0 ? 2 : 0, { t: t0 + i * 60000, fmt: "ft" })); }
    const o7 = M.lag("1.1", 5, 7); o7.typeId = "1.1"; S.log.push(T.loggPost(T.nyttKort(o7, "mc", null, 7), 2, { t: t0 + 9, fmt: "mc" }));
    const w = T.lagreV7(lg, S); sjekk(w.ok, "lagring av økt med kladdposar"); S = T.lastV7(lg);
    const kl10 = T.loggFor(S, 10).filter(x => x.g === id); sjekk(kl10.length === 3 && kl10.every(x => x.kl === 1 && x.v === undefined), "kl: 1 og fråvær av v overlever lagring og innlesing (migrering lèt feltet stå)");
    const m10 = T.maaloppnaaing(T.loggFor(S, 10), 10).maal.find(m => m.id === mal), m7 = T.maaloppnaaing(T.loggFor(S, 7), 7);
    sjekk(m10 && m10.n >= 3 && m10.status !== "Ikkje prøvd", "måloppnåing på 10. trinn tel kladdsvara (" + mal + ": n = " + (m10 && m10.n) + ", status " + (m10 && m10.status) + ")");
    sjekk(!m7.maal.some(m => m.id === mal) && m7.maal.every(m => m.n <= 1), "måloppnåing på 7. trinn er ikkje påverka av kladdsvar på 10. trinn");
    const mf = T.mineFeil(T.loggFor(S, 10), {}); sjekk(Object.values(mf.grupper).flat().some(p => p.typeId === id && p.tal === 2), "Mine feil: kladdtypen står der etter feil svar (2 feil)");
    sjekk(!Object.values(T.mineFeil(T.loggFor(S, 7), {}).grupper).flat().some(p => p.typeId === id), "Mine feil på 7. trinn har ikkje kladdtypen frå 10. trinn");
    const kn = T.kunnskap(S, 10, D), post = [].concat(...Object.values(kn.kategori)).find(x => x.id === id); sjekk(!!post && kn.dekning.prova >= 1, "Min kunnskap: kladdtypen er med i oversikta og talet på prøvde typar er oppdatert (prova = " + kn.dekning.prova + ")");
    sjekk(kn.dekning.typar === T.typePool(10, { samansett: true }).filter(t => M.harVanske(10, t.id) || T.erKladdtype(10, t.id) || T.indeks(T.loggFor(S, 10))[t.id]).length, "Min kunnskap: dekning tel alle typar som er tilbodne i Øv meir, også kladdtypar");
    const logg10 = T.loggFor(S, 10); const gf = []; for (let i = 0; i < 6; i++) { const oo = M.lag(id, 900 + i, tr); oo.typeId = id; gf.push(T.loggPost(T.nyttKort(oo, "ft", null, tr), 0, { t: t0 + 100000 + i * 60000, fmt: "ft" })); }
    const med = T.anbefalingar(logg10.concat(gf), 10, D, 50, { kladd: true }), utan = T.anbefalingar(logg10.concat(gf), 10, D, 50);
    sjekk(med.some(a => a.typeId === id) && !utan.some(a => a.typeId === id), "anbefalingar i Øv meir: kladdtypen kan inngå med kladd: true og er ikkje med utan (heim og kapittel er uendra)");
    sjekk(!T.anbefalingar([], 10, D, 500, { kladd: true }).some(a => T.erKladdtype(10, a.typeId)), "ein kladdtype blir ikkje anbefalt som «ikkje prøvd enno» utan svar");
    sjekk(T.dagarFor(S, 10).length >= 1 && T.dagarFor(S, 7).length === 0, "dagar på rad: kladdsvara tel berre på 10. trinn (3 svar same dag), ikkje på 7. trinn");
    const b = T.byttTrinn(lg, S, 7, null, D); sjekk(b.endra && T.loggFor(b.S, 10).length === T.loggFor(S, 10).length && T.loggFor(b.S, 7).length === 1, "trinnbyte 10 → 7 beheld alle svar på 10. trinn inkludert kladdsvar");
    const b2 = T.byttTrinn(lg, b.S, 10, null, D), l2 = T.loggFor(b2.S, 10).filter(x => x.g === id); sjekk(b2.endra && l2.length === 3 && l2.every(x => x.kl === 1), "trinnbyte 7 → 10 gir tilbake kladdsvara uendra");
    const park = { modus: "kladd", tittel: "Brøk: kladd", kapittel: M.TYPE[id].kapittel, typar: [id], feilPost: null, kort: T.kortSkildring(Object.assign(T.nyttKort(Object.assign(M.lag(id, 4, tr), { typeId: id }), "ft", null, tr), { vist: true })), kapittelValt: null, t: 1 };
    const b3 = T.byttTrinn(lg, T.lastV7(lg), 7, park, D), b4 = T.byttTrinn(lg, b3.S, 10, null, D); lik(b4.parkert && [b4.parkert.modus, b4.parkert.typar, b4.parkert.kort && b4.parkert.kort.g, b4.parkert.kort && b4.parkert.kort.v], ["kladd", [id], id, undefined], "parkert kladdøkt kjem tilbake etter trinnbyte, utan vanskegrad");
    const rest = M.lag(b4.parkert.kort.g, b4.parkert.kort.fro, b4.parkert.kort.k, b4.parkert.kort.v); sjekk(!!rest && rest.fasit === M.lag(id, 4, tr).fasit, "parkert kladdkort blir laga att likt (lag(g, frø, k, v))");
    const fro = T.lagreFeilFro([], { g: id, fro: 99, t: 1, k: tr, v: undefined }); const re = M.lag(fro[0].g, fro[0].fro, tr, fro[0].v); sjekk(!!re && JSON.stringify(re) === JSON.stringify(M.lag(id, 99, tr)), "«Prøv same oppgåve att» for kladdtype gir same oppgåve som originalen"); }
  gruppe("V9.1-4c2: ingen digital kladdefunksjonalitet (statisk kontroll)");
  if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"), app = path.resolve(fileURLToPath(new URL("..", import.meta.url))), les = f => fs.readFileSync(path.join(app, f), "utf8");
    const js = fs.readdirSync(path.join(app, "js")).filter(f => /\.js$/.test(f)); const treff = [];
    for (const f of js) { const t = les("js/" + f); [/getContext|<canvas|createElement\(["']canvas|toDataURL|createImageBitmap|getUserMedia|mediaDevices/, /accept: *["']image|capture: *["']|<textarea|createElement\(["']textarea/, /kladdSkjerm|kladdArk|kladdFelt|mellomrekning[A-Z]|tegneflate|handskrift|ocr|tesseract/i, /localStorage\.setItem\(["'][^"']*kladd/i].forEach(re => { if (re.test(t)) treff.push(f + ": " + t.match(re)[0]); }); }
    const html = les("index.html").replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<script[\s\S]*?<\/script>/g, ""); if (/<canvas|<textarea|accept="image/.test(html)) treff.push("index.html");
    lik(treff, [], "ingen canvas, tekstfelt, biletopplasting eller kamera, handskriftstolking eller lagringsnøkkel for kladd i js/*.js og index.html");
    sjekk(!/lagreKladd|kladdLager|S\.kladd\b|\.mellomrekning/.test(js.map(f => les("js/" + f)).join("\n")), "ingen ny lagringsstruktur for mellomrekning (S.kladd, kladdLager, mellomrekning)");
    lik(Object.keys(T.loggPost(T.nyttKort(Object.assign(M.lag("p.brok.blanda", 5, 10), { typeId: "p.brok.blanda" }), "ft", null, 10), 2, { t: 1, fmt: "ft" })).sort(), ["c", "fmt", "g", "k", "kl", "r", "t"], "loggposten har berre dei vanlege felta pluss kl (ingen felt for mellomrekning)");
    const ui = les("js/ui.js"); sjekk(/KLADD_MODUS = \["kladd", "oppgavetype", "maalretta"\]/.test(ui) && !/mattesveip.{0,40}kladdOk|kladdOk.{0,40}mattesveip/.test(ui), "ui.js: kladdtypar er berre tillatne i øktmodusane kladd, oppgavetype og maalretta (ikkje mattesveip)");
    sjekk(/function einskjerm\(\) \{ const O = A\.okt; return !!\(O && O\.modus === "mattesveip"/.test(ui) && !/kortKrevKladd/.test(ui.slice(ui.indexOf("function visKortEin"), ui.indexOf("function visKortEin") + 6000)), "ui.js: infoteksten ligg i øvingskortet (visKort) og ikkje i Sveip-kortet (visKortEin)"); }
  else R.ikkje("V9.1-4c2 statisk kontroll av ingen digital kladd (krev Node)");
  gruppe("V9.1-4c2: Sveip-simulering ser kladdtypar som brot");
  { const r = simulerV9(node ? 1500 : 200, 10, "B", 3), r7 = simulerV9(node ? 1500 : 200, 7, "B", 3); sjekk(r.kladdBrot === 0 && r7.kladdBrot === 0 && r.kort > 100, "simulerV9 gir 0 kladdbrot på begge trinn (" + r.kort + " og " + r7.kort + " kort)"); }
}


// ===== MODUL: tests/v94d.js (v9.1 økt 4d: B4.12–B4.13, oppgradering frå v9.0-lagra tilstand og trinnbyte utan datatap) =====
/* Fixtur: handlaga schema 12-tilstand slik v9.0 lagrar han (loggpostar med og utan v, ingen kl-postar), vanskegrad A og C per trinn, dagar per trinn,
   profil på 7. Ingen v9.0-kode er tilgjengeleg i 4d, så fixturen følgjer schema 12 i tilstand.js. Han er ikkje ein ekte v9.0-eksport. */
async function testarV94d(R, node) {
  const { gruppe, sjekk } = R, lik = R.lik.bind(R), D = "2026-12-17", klon = x => JSON.parse(JSON.stringify(x));
  const lagLagerFra = fx => { const lg = mockLager(); Object.keys(fx).forEach(k => lg.setItem(k, fx[k])); return lg; };
  const frie = tr => Array.from(new Set(T.maaloppnaaing([], tr).maal.reduce((a, m) => a.concat(m.typar.filter(x => x.vekt === 1).map(x => x.id)), []))).filter(id => M.TYPE[id] && M.harVanske(tr, id)); /* typar med vekt 1 på eit mål, kladdefrie */
  const post = (tr, i, r, v) => { const g = frie(tr)[(Math.floor(i / 8) * 7) % frie(tr).length], e = { t: (tr === 7 ? Date.UTC(2026, 11, 15, 10) : Date.UTC(2026, 11, 14, 10)) + i * 60000, g, c: L.kapittelAv(g), r, fmt: i % 2 ? "fritekst" : "fleirval", k: tr }; if (v) e.v = v; return e; };
  const log = []; for (let i = 0; i < 40; i++) { log.push(post(10, i, i % 3 === 0 ? 0 : (i % 2 ? 1 : 2), i % 5 === 0 ? null : ["A", "B", "C"][i % 3])); log.push(post(7, i, i % 4 === 0 ? 0 : 2, i % 4 === 1 ? null : ["A", "B", "C"][i % 3])); }
  log.sort((a, b) => a.t - b.t);
  const dagar = { 7: ["2026-12-10", "2026-12-11", "2026-12-15"], 10: ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-14"] };
  const tt = tr => Object.assign(T.tomTrinnTilstand(), { days: dagar[tr], vanske: tr === 7 ? "C" : "A" });
  const S0 = { schema: 12, log, days: [], tests: [], theme: "dark", fs: 1.15, vis: Object.assign({}, T.STANDARD_VIS), rev: 7, feilFro: [], trinn: { 7: tt(7), 10: tt(10) } };
  const fx = { "matte.v8": JSON.stringify(S0), "matte.v8.profil": JSON.stringify({ namn: "Ida", trinn: 7, velkomstFerdig: true, oppgradert: true, kortLukka: 1 }) };
  gruppe("V9.1-4d B4.12: data frå v9.0 (schema 12) blir bevarte ved oppgradering");
  sjekk(S0.log.length === 80 && S0.log.some(e => !e.v) && S0.log.some(e => e.v === "C") && S0.log.every(e => !e.kl), "fixtur: 80 loggpostar på begge trinn, med og utan v, ingen kl");
  const lg = lagLagerFra(fx), st = T.oppstartLager(lg, D), S1 = JSON.parse(lg.getItem(T.NOKKEL));
  sjekk(st.ok && S1.schema === 13, "oppstart: ok og schema 13 (v9.2, v9.1-data blir oppgraderte utan tap)");
  lik(S1.log, log, "alle 80 loggpostar er uendra (postar utan v blir ikkje skrivne om)");
  lik([S1.trinn["7"].days, S1.trinn["10"].days, S1.trinn["7"].vanske, S1.trinn["10"].vanske], [dagar[7], dagar[10], "C", "A"], "dagar og vanskegrad per trinn er bevarte");
  lik([S1.theme, S1.fs, JSON.parse(lg.getItem(T.NOKKEL_PROFIL)).trinn, JSON.parse(lg.getItem(T.NOKKEL_PROFIL)).namn], ["dark", 1.15, 7, "Ida"], "tema, tekststorleik, valt trinn og namn er bevarte");
  const ein = T.allLagring(lg); T.oppstartLager(lg, D); const to = T.allLagring(lg);
  const utanRev = x => { const o = JSON.parse(x); delete o.rev; return JSON.stringify(o); };
  sjekk(Object.keys(ein).every(k => k === T.NOKKEL ? utanRev(ein[k]) === utanRev(to[k]) : ein[k] === to[k]), "oppstart to gonger på rad gir same lager (berre rev aukar)");
  lik([T.vanskeFor(S1, 7), T.vanskeFor(S1, 10), T.vAv({ g: "1.1" })], ["C", "A", "B"], "vanskegrad per trinn les rett, post utan v blir lesen som B");
  for (const tr of [7, 10]) {
    const V = T.trinnVising(S1, tr), forv = log.filter(e => e.k === tr);
    lik(V.log, forv, tr + ". trinn: visinga har berre loggpostane til trinnet (" + forv.length + ")");
    const mo = T.maaloppnaaing(V.log, tr); sjekk(mo && mo.maal.length === 11 && mo.maal.some(m => m.n > 0 && m.skaar !== null && m.status !== "Ikkje prøvd"), tr + ". trinn: måloppnåing («Min kunnskap») har 11 mål og talskår og status frå dei lagra svara");
    const mf = T.mineFeil(V.log, V.feilSkjult), mfAlle = Object.keys(mf.grupper).reduce((a, k) => a.concat(mf.grupper[k]), []).concat(mf.sit), feilIds = new Set(forv.filter(e => e.r === 0).map(e => e.g)); lik(mfAlle.map(x => x.typeId).sort(), Array.from(feilIds).sort(), tr + ". trinn: Mine feil (" + mfAlle.length + " typar) har nøyaktig typane med feil svar på trinnet");
    const an = T.anbefalingar(V.log, tr, D, 5); sjekk(Array.isArray(an) && an.length > 0 && an.length <= 5, tr + ". trinn: anbefalingar fungerer på lagra data (" + (an && an.length) + ")");
    const kjv = T.kunnskap(V, tr, D); sjekk(kjv && kjv.mengd && kjv.mengd.svar === forv.length, tr + ". trinn: Min kunnskap tel " + forv.length + " svar");
  }
  gruppe("V9.1-4d B4.13: trinnbyte fører ikkje til datatap");
  { let S = klon(S1); const f0 = JSON.stringify(S.log); const r1 = T.byttTrinn(lg, S, 10, null, D); sjekk(r1.endra && r1.til === 10, "byte 7 → 10"); S = r1.S;
    const r2 = T.byttTrinn(lg, S, 7, null, D); sjekk(r2.endra && r2.til === 7, "byte 10 → 7"); S = r2.S; const r3 = T.byttTrinn(lg, S, 10, null, D); S = r3.S;
    const lagra = JSON.parse(lg.getItem(T.NOKKEL));
    sjekk(JSON.stringify(lagra.log) === f0 && JSON.stringify(S.log) === f0, "tre trinnbyte: alle loggpostar uendra");
    lik([lagra.trinn["7"].days, lagra.trinn["10"].days, lagra.trinn["7"].vanske, lagra.trinn["10"].vanske], [dagar[7], dagar[10], "C", "A"], "tre trinnbyte: dagar og vanskegrad per trinn uendra");
    lik(T.aktivtTrinn(lg), 10, "profilen står på siste valde trinn");
    const kopi = T.lagKopi(lagra, JSON.parse(lg.getItem(T.NOKKEL_PROFIL)), { dato: D, medNamn: false }), k = T.lesKopi(kopi);
    sjekk(k.ok && JSON.stringify(k.data.log) === f0 && k.data.trinn["7"].vanske === "C" && k.data.trinn["10"].vanske === "A" && k.info.svarPerTrinn[7] === 40 && k.info.svarPerTrinn[10] === 40, "sikkerheitskopi (format 13) tur-retur: begge trinn, loggen og vanskegradene er uendra"); }
}
// ===== SLUTT MODUL: tests/v94d.js =====

// ===== MODUL: tests/v92.js (v9.2: fire trinn, 7., 8., 9. og 10. trinn) =====
// Referansar frå v9.1 (målt på den uendra v9.1-koden før v9.2 vart bygd): hashar over data for 7. og 10. trinn som ikkje skal endrast.
/* v9.2 (B1): dei 16 nye typane for kompetansemåla etter 8. og 9. trinn. Alle kontrollar som skal gjelde «v9.1-delen» (referansehashar, FIX10_P5, VANSKEKART-hash, tal per trinn) blir filtrerte med denne lista. */
const NYE_B8 = ["n.reg.eigenskap", "n.reg.hovud", "n.tal.primbrok", "n.alg.figurmonster", "n.alg.figuruttrykk", "n.funk.lineartilbod", "n.funk.rep", "n.prog.forbetre"];
const NYE_B9 = ["n.geo.kongruens", "n.geo.figureigenskap", "n.geo.trekantulik", "n.geo.trekanttype", "n.geo.endreforut", "n.stat.misvisande", "n.stat.synspunkt", "n.prog.sannsyn"];
const NYE_B = NYE_B8.concat(NYE_B9);
/** Typar som er flytta frå 9. til 8. trinn i B1 (M08-08 og M08-09). Berre 8. trinn er påverka; 7., 9. og 10. trinn er uendra. */
const FLYTTA_B = ["9.4", "9.5", "9.6", "n.funk.grafuttrykk", "p.funk.tolke"];
const utanB = a => a.filter(id => NYE_B.indexOf(id) < 0);
/** Køyrer fn med v9.1-poolen (utan NYE_B). Hurtigbuffer blir fylte først (kladdSett i tilstand.js og _kapV i motor.js), slik at dei ikkje blir endra av den midlertidige poolen. */
function medV91Pool(fn) {
  [7, 8, 9, 10].forEach(t => { T.kladdtyparFor(t); L.kapittelFor(t).forEach(c => M.VANSKAR.forEach(v => M.kapittelVanske(t, c.id, v))); });
  const gml = NYE_B.map(id => L.TRINNKART[id].fraTrinn); NYE_B.forEach(id => { L.TRINNKART[id].fraTrinn = 99; });
  try { return fn(); } finally { NYE_B.forEach((id, i) => { L.TRINNKART[id].fraTrinn = gml[i]; }); }
}
const REF_V91 = { kompetansemaal: "y5g764", kopling: "wpscj0", trinn7: "1w38ml4", pool7: "zrzjll", pool10: "1a26sev", vanskekart7: "vz9y8s", vanskekart10: "ptqbff", tal: { 7: { typar: 61, A: 35, B: 49, C: 28, kladdfri: 58, kladd: 3 }, 10: { typar: 278, A: 90, B: 153, C: 101, kladdfri: 194, kladd: 84 } } };
const TRINN4 = [7, 8, 9, 10];
/** v9.2: regresjonsutdata for 7. og 10. trinn. Same funksjon er køyrd mot den uendra v9.1-koden; hashen (REGR_V91) er målt der. */
function regresjonUtdata(T, L, h32) {
  const ids = tr => L.oppgavetyparFor(tr), log = []; let t0 = Date.UTC(2026, 10, 2, 9, 0);
  [7, 10].forEach(tr => { ids(tr).forEach((g, i) => { for (let j = 0; j < 5; j++) { const r = (i * 7 + j * 3 + tr) % 5 === 0 ? 0 : ((i + j) % 4 === 0 ? 1 : 2); const e = { t: t0 + (i * 5 + j) * 61000 + tr * 1000, g, c: L.kapittelAv(g), r, fmt: (i + j) % 3 ? "mc" : "ft", alt: 4, k: tr }; if ((i + j) % 4 === 1) e.v = ["A", "B", "C"][(i + j) % 3]; if (j === 4 && i % 5 === 0) e.hint = 1; log.push(e); } }); });
  log.sort((a, b) => a.t - b.t);
  const strip = x => JSON.parse(JSON.stringify(x, (k, v) => (k === "progresjon" || k === "mot") ? undefined : v));
  const D = "2026-12-17", ut = {};
  [7, 10].forEach(tr => { const S = { log, days: [], tests: [], schema: 12, trinn: { 7: Object.assign(T.tomTrinnTilstand(), { days: ["2026-12-01", "2026-12-02", "2026-12-03"] }), 10: Object.assign(T.tomTrinnTilstand(), { days: ["2026-12-04", "2026-12-05"] }) } }; const V = T.trinnVising(S, tr), lg = V.log;
    const rap = T.rapportObjekt(S, { namn: "Kari", trinn: tr }, tr, D, { medNamn: true, namn: "Kari" }); delete rap.forside.versjon;
    ut[tr] = strip({ maal: T.maaloppnaaing(lg, tr), feil: T.mineFeil(lg, V.feilSkjult), anb: T.anbefalingar(lg, tr, D, 8), kunnskap: T.kunnskap(S, tr, D), rap,
      kap: L.kapittelFor(tr).map(c => [c.id, c.n, c.typar]), pool: ids(tr), kopling: L.koplingTrinn(tr).map(m => [m.id, m.oppgavetypar]), tips: null }); });
  return h32(JSON.stringify(ut));
}

/* Referansehashar frå uendra v9.1: { trinn: { type: [utan vanskegrad, A, B, C] } } (M.h32 over JSON av oppgåvene; 50 frø utan vanskegrad, 30 frø per vanskegrad) */
const REF_HASH_V91 = {"7":{"1.1":["1vtr0tj","aqywpv","f1qy4p","f1qy4p"],"1.2":["qbjqay","121nvx","1md0tz9","f1qy4p"],"1.3":["140oi09","f1qy4p","1j32ofh","y9pgxj"],"1.4":["1huj4x0","1ray17i","f1qy4p","f1qy4p"],"1.5":["12vhpe2","f1qy4p","15843cv","1wg9hjc"],"1.6":["zp3sto","f1qy4p","110390t","nxrqjc"],"1.7":["1qsneos","euau9f","7qmd5g","1jnfphu"],"2.2":["1uak3bv","f1qy4p","1szsn6l","f1qy4p"],"2.3":["1c1aab3","1qtc6w","192ph72","f1qy4p"],"2.4":["mrjuw1","1t8grpr","10wc79e","f1qy4p"],"2.5":["1qgvjsy","1i397tk","qfkyc1","f1qy4p"],"2.6":["efu669","f1qy4p","3zlxl3","f1qy4p"],"2.7":["upuk67","9rarjq","bg2ign","gjpc1h"],"p.tal.hovud":["1f88rui","1l5hxy8","1096iy0","f1qy4p"],"p.tal.neg":["r1bp8h","w7j4j2","s05lw2","f1qy4p"],"p.tal.rekkje":["1b58lng","f1qy4p","f1qy4p","8fqirf"],"p.tal.avrund":["1ehcnf1","v1sr2t","zgmzwq","1n8yy6v"],"3.1":["ti51yl","113ai3x","6esejg","f1qy4p"],"3.2":["1931kkc","12z8gy8","uqm7h1","f1qy4p"],"3.4":["1qu7pyi","10j6e2s","chnquu","ywzlln"],"3.5":["jf4rh2","wlqb1d","1dauowi","f1qy4p"],"3.6":["sbyx79","f1qy4p","153x3oe","7zn4n5"],"4.1":["1hojb9m","gb5ku4","9a9glt","ydme1g"],"4.2":["1t90j42","f1qy4p","1aoakna","1vxt1u3"],"4.3":["1lmx101","f1qy4p","p4k2o8","19a3vxs"],"p.brok.pm":["18kml42","f1qy4p","nijsmd","yibjo3"],"p.brok.del":["1ekqc7z","f1qy4p","j88roy","1cfgjvn"],"p.brok.konv":["1gax26d","fdb3z0","mot12n","f1qy4p"],"5.1":["1vth1et","10f5u9k","1lxcz7j","f1qy4p"],"5.2":["13z30lp","3kp0zi","1b6e633","f1qy4p"],"5.3":["sylsty","1cykxns","12s48m0","f1qy4p"],"5.4":["xs1b0j","f1qy4p","f1qy4p","jp9f0h"],"5.5":["10k8h1a","f1qy4p","fh3gei","102d5vb"],"p.pros.del":["1czhbnp","f1qy4p","11zbx8s","ikspsl"],"8.1":["117kjoo","2l7jbe","f1qy4p","f1qy4p"],"8.2":["k273b4","1np9nn","f1qy4p","f1qy4p"],"8.3":["1hq33z6","f1qy4p","1nzchqu","13f9rs4"],"8.6":["1c6ns29","1hy3vka","1e6youb","f1qy4p"],"8.7":["1900a8g","f1qy4p","12zymgn","krbh19"],"8.8":["1xv2gqx","f1qy4p","p9vmhx","1oz4qzq"],"p.likn.tekst":["gimj2f","f1qy4p","192boje","1ukwckp"],"11.1":["17qlo2x","f1qy4p","yk16oj","f1qy4p"],"11.2":["1tzhqry","wte4n0","f1qy4p","f1qy4p"],"11.3":["12sqht4","kr7cax","f1qy4p","f1qy4p"],"p.stat.sentral":["oq0n43","ncyvq8","k1fgwh","f1qy4p"],"p.stat.sektor":["1yv2nef","f1qy4p","1l4e46j","gdbdwv"],"n.stat.soyle":["150uxoq","12nnlky","f1qy4p","f1qy4p"],"n.s.prosent":["149rdyb","f1qy4p","f1qy4p","f1qy4p"],"n.s.brok":["1rpj6vo","f1qy4p","f1qy4p","f1qy4p"],"n.s.likning":["1u0mg83","f1qy4p","f1qy4p","f1qy4p"],"n.ulik.test":["ed55ex","o0o85l","qhflx6","f1qy4p"],"n.ulik.tekst":["q1ybc3","1fkzrgt","1j9bzpx","q3r2y6"],"n.stat.velsentral":["vv6mw1","gyrvid","1a3lf45","f1qy4p"],"n.stat.sorter":["1izyg7p","1s2wyoj","elah6f","f1qy4p"],"n.stat.framstilling":["r4yknw","wirnbb","16js1p9","lvunyc"],"n.oko.overslag":["102akdb","zd6qvr","1m3fkst","f1qy4p"],"n.oko.vurder":["rdhvqx","1viuizg","16qcv9l","1se5eyp"],"n.oko.tilbod7":["1qlbswa","11hndhe","16r5jbd","kidj8g"],"n.prog7.sum":["avyrcy","vejexc","iq4w4w","kditv7"],"n.prog7.tel":["9dkiro","1kmq9lf","v8wwue","1ow19g6"],"n.prog7.storst":["1wg1msu","1dmgcbp","mzj65x","1tuyo69"]},"10":{"1.1":["1ifz6mi","1wz2lxn","f1qy4p","f1qy4p"],"1.2":["29qj0z","6006vj","f1qy4p","f1qy4p"],"1.3":["1rqhyxk","f1qy4p","1dcqgmq","f1qy4p"],"1.4":["zohqs0","vntxfg","f1qy4p","f1qy4p"],"1.5":["4p4m17","f1qy4p","1f3vtpm","81exk1"],"1.6":["3sh93k","f1qy4p","1bbnjnc","660jhz"],"1.7":["qeh1nr","f1qy4p","5i43jb","f1qy4p"],"2.1":["81bv8a","8sjlrk","f1qy4p","f1qy4p"],"2.2":["1swprfu","f1qy4p","1aric3a","f1qy4p"],"2.3":["1mnarxc","1h3zhwj","in62pd","f1qy4p"],"2.4":["4o1hr5","198k2k8","19jzjbb","f1qy4p"],"2.5":["jr3w77","f1qy4p","1f6rne4","f1qy4p"],"2.6":["ke8ho8","f1qy4p","ncs435","f1qy4p"],"2.7":["2sjym5","f1qy4p","1ckldob","f1qy4p"],"p.tal.hovud":["1yhvhf8","a8l6fm","166p48h","f1qy4p"],"p.tal.neg":["8ejd76","t6s1rv","1anosy2","2zq8ly"],"p.tal.rekkje":["glnic9","f1qy4p","f1qy4p","10agjeb"],"p.tal.avrund":["cua7tz","hse1t","xnk037","k7cuwt"],"p.tal.prim":["27zx89","f1qy4p","jse73l","8kfx1z"],"p.tal.sff":["1hs03q0","f1qy4p","jkyzgj","19s80q2"],"3.1":["gkl1iu","1sdhezw","cwult3","f1qy4p"],"3.2":["1qx3dna","um04g6","x3nqp6","f1qy4p"],"3.3":["fqvaxv","f1qy4p","1q350ox","ydesmu"],"3.4":["1nlhjke","1rwsnsq","3ewcch","f1qy4p"],"3.5":["ue4juy","gqg1a6","1w87ow8","f1qy4p"],"3.6":["1jmsnw1","f1qy4p","g3hsks","1o39uca"],"3.8":["1mcae9l","f1qy4p","1di8lft","f1qy4p"],"4.1":["147uu0a","imu41r","1q1l9wn","f1qy4p"],"4.2":["22gozt","f1qy4p","1pqw17a","16xb313"],"4.3":["1rd4a1y","f1qy4p","1tp6yje","hkutb6"],"4.4":["1wk5lai","f1qy4p","1f2dks","f1qy4p"],"4.5":["171i1vv","f1qy4p","1wjym1p","f1qy4p"],"4.7":["1h3zv1c","f1qy4p","f1qy4p","16d9giu"],"4.8":["4vmugu","f1qy4p","66oi3","ngzm44"],"p.brok.pm":["1y92gn0","f1qy4p","1wm9xad","1osa5na"],"p.brok.gd":["wh2tnl","f1qy4p","leb5q7","f1qy4p"],"p.brok.blanda":["uodvs7","f1qy4p","f1qy4p","f1qy4p"],"p.brok.del":["yzr2id","f1qy4p","mdg095","mn4vtq"],"p.brok.konv":["1njkubk","yylton","1rbr3c1","f1qy4p"],"5.1":["1ge9u7g","wkjdvs","ewnv90","f1qy4p"],"5.2":["krsgfd","hvahgu","aumfa2","f1qy4p"],"5.3":["1896ntz","1yrnqh","xtdy7t","f1qy4p"],"5.4":["14xgpsh","f1qy4p","f1qy4p","17dr8t9"],"5.5":["1227ush","f1qy4p","1qq7zl9","dmcmio"],"5.6":["60ift0","cydmil","15tsm5a","f1qy4p"],"5.7":["15w2n44","f1qy4p","f1qy4p","f1qy4p"],"12.1":["1rlbmzr","f1qy4p","f0l6zf","f1qy4p"],"12.2":["yx41um","f1qy4p","uyh3wj","f1qy4p"],"12.3":["x2zo5p","f1qy4p","1rwrjsc","f1qy4p"],"12.4":["1lr5ynd","f1qy4p","plwq22","f1qy4p"],"12.5":["qkvfls","f1qy4p","f1qy4p","l92shh"],"12.6":["1nnr8xj","f1qy4p","f1qy4p","f1qy4p"],"12.8":["52mpay","f1qy4p","f1qy4p","p753rz"],"p.pros.del":["1i49kd6","f1qy4p","gbgndh","emnis0"],"p.pros.endring":["a12uo5","f1qy4p","6cyko3","1n5s5tc"],"p.oko.mva":["1grccqi","fipbnh","1pgb8wm","f1qy4p"],"n.d2.prisvekst":["1pnt3r3","f1qy4p","f1qy4p","1a11hh4"],"p.pot.verdi":["qjmfo5","q7ubou","3xn7oc","f1qy4p"],"p.pot.reglar":["1nzldfj","113sw8z","19rz76a","f1qy4p"],"p.pot.std":["18m93er","1jfdtpg","1dks5y3","1ncii9k"],"p.pot.stdrekn":["1a1w85x","f1qy4p","f1qy4p","f1qy4p"],"p.pot.rot":["4avqks","w32ybh","f1qy4p","f1qy4p"],"7.1":["1ez8gn8","1arp01n","13q2d10","f1qy4p"],"7.2":["833ksv","vulpzu","1lk4vi0","f1qy4p"],"7.3":["1wbq2er","1fa3qrl","1d4rel7","f1qy4p"],"7.4":["jpavps","6kmsyh","1cvko7p","ktr9dn"],"7.5":["qa3j3m","f1qy4p","6y7tq","k9y53j"],"7.6":["1nm0ysb","f1qy4p","9jkkl7","1irmsjn"],"7.7":["hkplsd","10uugpf","f1qy4p","f1qy4p"],"7.8":["1hsxoxd","py31o","1va7za1","29j3t9"],"13.1":["fx0sen","f1qy4p","ifz090","ta26pc"],"13.2":["1dazfp4","f1qy4p","7aoqt4","s2gza0"],"13.3":["uv6awx","aaqx6z","154igxj","f1qy4p"],"13.4":["1orce96","f1qy4p","f1qy4p","f1qy4p"],"13.5":["cackuj","f1qy4p","f1qy4p","1f6edsd"],"13.6":["1s5unvw","f1qy4p","f1qy4p","b44nhx"],"13.8":["17jjdky","f1qy4p","1tks6xi","f1qy4p"],"p.alg.forenkle":["1o51uu1","p4s728","1jiaf6","1o154dz"],"p.alg.parentes":["f3lqrz","f1qy4p","f1qy4p","f1qy4p"],"p.alg.polyprod":["1fpx229","f1qy4p","f1qy4p","1xb4nka"],"p.alg.kvadset":["1q4nv3s","f1qy4p","1tstjds","1fcio5"],"p.alg.fakt":["d7mss5","f1qy4p","25jlbw","8m227w"],"p.alg.innset":["11876ph","f1qy4p","f1qy4p","1jmayf3"],"p.alg.formel":["1hwxl12","f1qy4p","1i8hp3a","f1qy4p"],"p.alg.monster":["11elqez","f1qy4p","ss79so","17srfcp"],"8.1":["10td50r","lwb8ay","f1qy4p","f1qy4p"],"8.2":["13dkkz1","l6mxcf","f1qy4p","f1qy4p"],"8.3":["g91kk0","f1qy4p","1k2u5cl","k6n7q8"],"8.4":["208het","f1qy4p","2kcbpe","vpp4yj"],"8.5":["1q51ce6","f1qy4p","2h790s","1rlw3y9"],"8.6":["fkr1bx","12ssdlc","1hrhitz","f1qy4p"],"8.7":["azuhah","f1qy4p","1kf2pqf","17boil8"],"8.8":["m2jpq6","f1qy4p","1gp8dyb","1r0sjup"],"15.2":["1mucdlr","f1qy4p","f1qy4p","f1qy4p"],"15.3":["1rrfzam","f1qy4p","f1qy4p","f1qy4p"],"p.likn.lin":["1dizlgm","f1qy4p","954io6","1e2g1ex"],"p.likn.brok":["663ltu","f1qy4p","1o04jho","1m4zzbo"],"p.likn.ulik":["19bazut","f1qy4p","1pbtt43","1p5m3ut"],"p.likn.kvadr":["pk2f85","f1qy4p","1luuf5h","1jltz7r"],"p.likn.sett":["1fnpk90","f1qy4p","f1qy4p","ndoirx"],"p.likn.tekst":["8244o5","f1qy4p","1xilhos","1yl4pp6"],"p.likn.setttekst":["1eneol4","f1qy4p","f1qy4p","f1qy4p"],"9.1":["3wyncx","10l9xpg","mcosyo","f1qy4p"],"9.2":["1r5beu8","zkskq6","f1qy4p","f1qy4p"],"9.3":["3xuz64","rovs14","f1qy4p","f1qy4p"],"9.4":["1bemdyk","f1qy4p","f1qy4p","f1qy4p"],"9.5":["1vaxuqm","674sad","f1qy4p","f1qy4p"],"9.6":["xl0y2n","f1qy4p","76czro","j5h3oa"],"9.7":["cfwvai","f1qy4p","f1qy4p","1p6vgno"],"p.funk.stig":["karlqd","f1qy4p","f1qy4p","1fjojdn"],"p.funk.likning":["ypot2v","f1qy4p","f1qy4p","f1qy4p"],"p.funk.tolke":["u5zixk","fmvkky","qre67m","1nf7q1j"],"p.funk.gjfart":["1o54w0q","f1qy4p","f1qy4p","zanqdh"],"p.funk.skjering":["1rs02oi","f1qy4p","f1qy4p","f1qy4p"],"n.funk.grafles":["1e2bbs3","f1qy4p","f1qy4p","f1qy4p"],"n.funk.grafuttrykk":["1y4bkpl","f1qy4p","f1qy4p","f1qy4p"],"n.d2.abonnement":["8s3x2e","f1qy4p","f1qy4p","10qg803"],"6.1":["vzujd0","f1qy4p","f1qy4p","ldhl4d"],"6.2":["1oa6fa4","3ddkd1","1u0tsd5","f1qy4p"],"6.3":["5q5z43","jvohca","n0xdzv","f1qy4p"],"6.4":["1x94vrq","1lr56yf","ay6le2","f1qy4p"],"6.5":["1cl6zi7","f1qy4p","1wekdit","dvygul"],"6.6":["t128vv","f1qy4p","l9qhts","71199t"],"6.7":["avpuhp","f1qy4p","1akbql","12mqa78"],"p.forh.del":["ylcpkw","f1qy4p","vo8l2o","1ki36ic"],"p.forh.fart":["1ydcvho","f1qy4p","mgbusz","f1qy4p"],"p.forh.tempo":["yeqxij","189whk7","1my211t","f1qy4p"],"p.forh.tettleik":["1bteilt","f1qy4p","jwrz8","f1qy4p"],"p.forh.blanding":["1c1he42","f1qy4p","11mbbad","1y2ch7w"],"p.tal.tid":["1lhmyzm","f1qy4p","1kk03v2","f1qy4p"],"10.1":["p06xp0","19atxcz","1qfn4tp","f1qy4p"],"10.2":["1179qys","1gsm4p9","su81w6","f1qy4p"],"10.3":["1jp8eii","1semt13","dv8u4p","f1qy4p"],"10.4":["12w5nby","1nr08rd","o1714j","f1qy4p"],"10.5":["25h8ut","f1qy4p","f1qy4p","f1qy4p"],"10.6":["2rjftu","f1qy4p","f1qy4p","f1qy4p"],"10.7":["17l3s6s","f1qy4p","jhbc15","1p3ns9f"],"p.geo.vinkel":["5e5dvd","z2hqta","10awu8a","1mko2tj"],"p.geo.areal":["1s402py","1nbz627","1dgfsp7","glm6zm"],"p.geo.omkrins":["1fgqwgf","f1qy4p","f1qy4p","f1qy4p"],"p.geo.pyt":["o1mqe1","f1qy4p","f1qy4p","f1qy4p"],"p.geo.koord":["1g36a3k","f1qy4p","f1qy4p","f1qy4p"],"n.geo.pytfig":["ugzsab","f1qy4p","f1qy4p","f1qy4p"],"n.geo.lform":["1ss0kxj","f1qy4p","f1qy4p","f1qy4p"],"n.geo.vinkelfig":["178aa1s","gfquke","1pwwaiz","f1qy4p"],"14.1":["1v47i6a","1oblxl","1dmi875","f1qy4p"],"14.2":["of2fn8","vslq1h","1k540rh","f1qy4p"],"p.geo.formlik":["1tnmv0j","f1qy4p","85qmig","1wzvjvl"],"p.geo.transform":["j960ha","19o5rf5","sn7pl2","1wxnqg1"],"n.d2.modell":["295wp6","f1qy4p","f1qy4p","f1qy4p"],"14.3":["jcdqzh","f1qy4p","860bzt","f1qy4p"],"14.5":["w0fke7","f1qy4p","f1qy4p","10s9nhd"],"14.7":["16ylsz0","f1qy4p","f1qy4p","f1qy4p"],"14.8":["10gxx2g","f1qy4p","f1qy4p","f1qy4p"],"p.geo.volum":["uq7lnx","f1qy4p","f1qy4p","ws0h86"],"p.geo.overflate":["rnovq8","f1qy4p","f1qy4p","f1qy4p"],"p.geo.eining":["1c0mhy","17vydwd","ql50we","f1qy4p"],"n.geo.sylfig":["1w1ah7c","f1qy4p","f1qy4p","f1qy4p"],"n.d2.tank":["4jfrz4","f1qy4p","f1qy4p","f1qy4p"],"11.1":["gy1mm8","f1qy4p","w6hmz2","f1qy4p"],"11.2":["g4iz8d","1oqh0yd","f1qy4p","f1qy4p"],"11.3":["1qzii2g","zg7c5g","f1qy4p","f1qy4p"],"11.4":["xdqq6v","91kjb5","f1qy4p","f1qy4p"],"p.stat.sentral":["mlxfah","12ee0bb","1atwsu5","f1qy4p"],"p.stat.frekvens":["1q3nn0d","f1qy4p","f1qy4p","f1qy4p"],"p.stat.manglande":["pihw98","f1qy4p","f1qy4p","f1qy4p"],"p.stat.kvartil":["1js3lq9","f1qy4p","f1qy4p","f1qy4p"],"p.stat.sektor":["1h9ko5j","f1qy4p","1iis0ng","140qtzj"],"n.stat.soyle":["h4hbub","aa5wdj","f1qy4p","f1qy4p"],"n.stat.sektorfig":["1ge5qox","f1qy4p","12yrcs0","1u8th1e"],"n.d2.snitt":["490ydt","f1qy4p","f1qy4p","f1qy4p"],"11.5":["cu3muw","jhic92","1v8aw1","f1qy4p"],"11.6":["o3ow1x","f1qy4p","a3syay","f1qy4p"],"11.7":["1vqymy5","f1qy4p","k06n63","14siz84"],"15.4":["1ov3b00","gg91mp","wzqqe1","f1qy4p"],"15.5":["x3af61","f1qy4p","f1qy4p","16mac8"],"15.6":["54oj8w","f1qy4p","bjuuzr","1ame24z"],"15.8":["1f0qwke","f1qy4p","1wr0a8x","vqqbz2"],"p.sanns.enkel":["d4ams4","f1qy4p","f1qy4p","f1qy4p"],"p.sanns.terningar":["g2x88u","f1qy4p","f1qy4p","f1qy4p"],"p.sanns.trekk":["10jy0lv","f1qy4p","63f6i","vtod82"],"p.sanns.komb":["13asw26","4zj7up","yreafq","bf86y"],"p.sanns.forventa":["7uormf","8u1zbi","19xl1yk","f1qy4p"],"16.1":["yaq33r","f1qy4p","f1qy4p","f1qy4p"],"16.5":["1ovhr69","f1qy4p","f1qy4p","f1qy4p"],"p.oko.rente":["50o5h5","f1qy4p","f1qy4p","i2kj3w"],"p.oko.lan":["1a1i8gv","f1qy4p","2zey48","knoyaz"],"p.oko.lonn":["xh40dh","6t82e1","ze8q","f1qy4p"],"p.oko.valuta":["bvmxyq","bmsdvj","8uilcu","f1qy4p"],"p.oko.einingspris":["2v1uq9","f1qy4p","f1qy4p","f1qy4p"],"p.oko.budsjett":["144r756","f1qy4p","f1qy4p","f1qy4p"],"n.d2.lan":["vmoob9","f1qy4p","f1qy4p","f1qy4p"],"p.funk.kvadr":["142hh9g","f1qy4p","f1qy4p","f1qy4p"],"p.funk.eksp":["1gwicu8","f1qy4p","7g853y","m5nvek"],"p.funk.vekstkalk":["12nz2ql","f1qy4p","f1qy4p","1286cys"],"p.funk.type":["1slejbu","f1qy4p","f1qy4p","f1qy4p"],"p.funk.prop":["aorjx1","f1qy4p","1alblm0","evnqba"],"n.funk.parabel":["1du1iq8","1y244og","m9jyb","f1qy4p"],"p.prog.var":["rmhexi","f1qy4p","v0x2u0","f1qy4p"],"p.prog.lokke":["req96d","f1qy4p","f1qy4p","f1qy4p"],"p.prog.while":["1jma15b","f1qy4p","f1qy4p","f1qy4p"],"p.prog.if":["7etg6y","igpcxq","10jt8et","f1qy4p"],"p.prog.funk":["d1ngem","f1qy4p","rekzvl","ffl3uj"],"p.prog.liste":["qfbcy","f1qy4p","f1qy4p","f1qy4p"],"n.pot.negeksp":["1ohmxut","f1qy4p","187yxzw","qe4wo1"],"n.pot.rotrekn":["1h0dahz","w6ukvs","1l23gfx","1j0ipym"],"n.pot.stdsamanlikn":["9k4xet","sg9cp5","f1qy4p","f1qy4p"],"n.pot.stdtekst":["1luyddu","f1qy4p","f1qy4p","gvdr5r"],"n.pot.kubikkrot":["1rkqoha","f1qy4p","f1qy4p","f1qy4p"],"n.pot.potensbrok":["dt2fny","f1qy4p","3an6qy","15bv7pu"],"n.pot.prefiks":["q4bb6w","f1qy4p","f1qy4p","f1qy4p"],"n.geo.formlikfig":["h1doh3","f1qy4p","1f2jwb0","rmxr55"],"n.geo.skalafaktor":["1absfs4","7mr5be","iudlya","f1qy4p"],"n.geo.kartareal":["tbg8e7","f1qy4p","qo8z07","1106525"],"n.geo.modellvolum":["9pagym","f1qy4p","f1qy4p","f1qy4p"],"n.geo.likeformtrekant":["14crt4w","7e17iq","1890xeo","f1qy4p"],"n.geo.skyggefig":["ly852o","f1qy4p","1tqf71i","1ulbxtx"],"n.geo.forstorring":["1gyxqlk","il77uw","1uu9og9","f1qy4p"],"n.funk.samanlikn":["i9t2lb","5gu98z","15p6vob","lvevi4"],"n.funk.eigenskap":["1cvmv1b","y0u75i","pyg1ff","f1qy4p"],"n.funk.tabelltype":["a04g50","f1qy4p","1cmx2k3","1mc2m92"],"n.funk.eksptabell":["1sbj61y","1qr6n4n","7rkzst","p834c2"],"n.funk.modellval":["1bofd9k","1nn3mn4","f1qy4p","f1qy4p"],"n.funk.modellgyldig":["1p918ej","f1qy4p","f1qy4p","f1qy4p"],"n.prog.feil":["jsd1h3","f1qy4p","15e2sjh","7hfnms"],"n.prog.simuler":["1seil3y","f1qy4p","f1qy4p","f1qy4p"],"n.prog.algoritme":["e5zkjd","f1qy4p","f1qy4p","f1qy4p"],"n.prog.vekst":["294jq1","f1qy4p","f1qy4p","f1qy4p"],"n.prog.rekkje":["1e0y0ah","f1qy4p","f1qy4p","f1qy4p"],"n.prog.nestla":["m5jcmr","f1qy4p","f1qy4p","f1qy4p"],"n.alg.arealpoly":["1qp1t3r","f1qy4p","mg1alb","17gfao7"],"n.alg.polyfeil":["20z4ra","f1qy4p","1whhl81","1ser6qn"],"n.alg.kvadtal":["1sc477t","f1qy4p","1perh37","f1qy4p"],"n.likn.settlag":["w1h3ix","f1qy4p","f1qy4p","xzcdr8"],"n.funk.endringtabell":["1ow549k","14mbjtl","1s15szc","f1qy4p"],"n.oko.annuitet":["ovdhrt","f1qy4p","f1qy4p","1f62thj"],"n.stat.trend":["8sd28z","f1qy4p","f1qy4p","f1qy4p"],"n.stat.modelldata":["16b0w5x","f1qy4p","f1qy4p","8x57q2"],"n.s.polyareal":["1ydpaz2","f1qy4p","f1qy4p","f1qy4p"],"n.s.funksamanlikn":["8e2rvk","f1qy4p","f1qy4p","f1qy4p"],"n.s.likningssett":["1ykvxdv","f1qy4p","f1qy4p","f1qy4p"],"n.s.gjfart":["tf903o","f1qy4p","f1qy4p","f1qy4p"],"n.s.vekst":["19198ta","f1qy4p","f1qy4p","f1qy4p"],"n.s.laan":["1n1w52z","f1qy4p","f1qy4p","f1qy4p"],"n.s.handel":["arxdaa","f1qy4p","f1qy4p","f1qy4p"],"n.s.modell":["128pgw4","f1qy4p","f1qy4p","f1qy4p"],"n.s.datasett":["ctdfhy","f1qy4p","f1qy4p","f1qy4p"],"n.s.program":["65bf65","f1qy4p","f1qy4p","f1qy4p"],"n.s.prosent":["1k9kd7t","f1qy4p","f1qy4p","f1qy4p"],"n.s.geometri":["upipwk","f1qy4p","f1qy4p","f1qy4p"],"n.s.sannsyn":["132qjzm","f1qy4p","f1qy4p","f1qy4p"],"n.s.statistikk":["ek4b2n","f1qy4p","f1qy4p","f1qy4p"],"n.s.volum":["1r9q5xa","f1qy4p","f1qy4p","f1qy4p"],"n.s.brok":["3kxp93","f1qy4p","f1qy4p","f1qy4p"],"n.s.likning":["1ad4xy3","f1qy4p","f1qy4p","f1qy4p"],"n.s.pyt":["czrf6g","f1qy4p","f1qy4p","f1qy4p"],"n.s.formlik":["17a9sjk","f1qy4p","f1qy4p","f1qy4p"],"n.s.potens":["1niqpqb","f1qy4p","f1qy4p","f1qy4p"],"n.ulik.test":["1gj8org","1p82k93","1bkd8qr","f1qy4p"],"n.ulik.tekst":["bmsqh3","js2osv","1bx57ev","bck1dy"],"n.stat.velsentral":["qx1az8","1gzruqh","1jvq2zx","f1qy4p"],"n.stat.sorter":["1x085lg","1w71e1q","46qlea","f1qy4p"],"n.stat.framstilling":["1k3dvaj","1ew13yo","jz650d","gd9t87"],"n.oko.overslag":["15jsg5r","4hap3","1u78cz1","f1qy4p"],"n.oko.vurder":["8aq86d","p3gu7j","1yul391","1wvcsha"],"n.oko.tilbod7":["1rebh58","1j4nka1","s2556b","l6obpq"],"n.prog7.sum":["186t2kn","xmi1yr","ml779z","pbiqut"],"n.prog7.tel":["15e263","1udfx1j","yh0i2o","1kgv58e"],"n.prog7.storst":["1pln9n7","xk00jv","7p21zr","1undrof"],"n.funk.brokfunk":["1o1go2q","rsq64k","804z01","smheh7"],"n.funk.omvendt":["1jl1u7e","txpvd0","1opummj","uq173n"],"n.funk.brokgraf":["bxse8a","nwnm2v","r9dbzw","11ctbzv"],"n.oko.avbetaling":["1usmezx","4oe894","1y56fys","1d5ijbu"],"n.oko.kreditt":["1mrc8wv","1bu21di","1y5c6jh","1x95n63"],"n.oko.konsekvens":["1gbdepz","vsz2yv","19lgjmk","1xdtqzc"],"n.oko.prosjektplan":["198t7oq","1nabtxp","ippmlq","1trriw7"],"n.oko.samanlikn":["12jw4lk","wcvi28","voofg8","1l6htzg"],"n.oko.konklusjon":["tomuo1","hr9h20","f1qy4p","2jvlya"]}};
const REGR_V91 = "18yzki"; /* målt på uendra v9.1-kode med TZ=Europe/Oslo (dagar blir rekna i lokal tid) */

/* ================================================================ V9.2-B4: uavhengig fasit for dei 16 nye typane (v9.2 B1)
 * Kvar funksjon reknar svaret på nytt frå den viste oppgåva (tekst, tabell, SVG eller kode) og samanliknar med generatoren (o.svar for fleirval, o.fasit elles).
 * Funksjonane bruker ikkje generatorkoden. Returnerer null når alt stemmer, elles ei feilmelding. */
const bRein = s => String(s == null ? "" : s).replace(/<[^>]+>/g, " ").replace(/\u00a0/g, " ").replace(/\u2212/g, "-").replace(/\s+/g, " ").trim();
const bTal = s => (bRein(s).match(/-?\d+(?:,\d+)?/g) || []).map(x => +x.replace(",", "."));
const bGcd = (a, b) => b ? bGcd(b, a % b) : Math.abs(a);
const bNo = x => { const r = Math.round(x * 100) / 100; return (r < 0 ? "−" : "") + String(Math.abs(r)).replace(".", ","); };
const bSvar = o => bRein(o.svar);
const bFas = o => String(Array.isArray(o.fasit) ? o.fasit.join(";") : o.fasit).replace(/\s+/g, "");
const bMin = s => String(s).replace(/\u2212/g, "-");
const bLik = (v, o, m) => (bMin(v) === bMin(bSvar(o)) ? null : m + ": venta «" + v + "», fekk «" + bSvar(o) + "»");
const bTalLik = (v, o, m) => (String(v) === bFas(o) || (Math.abs(+bFas(o).replace(",", ".") - v) < 1e-9) ? null : m + ": venta " + v + ", fekk " + bFas(o));
/** Klassifiserer ein likskap som kommutativ, assosiativ, distributiv eller regel for rekkjefølgje. */
function bEig(eq) {
  eq = bRein(eq); let m;
  if ((m = /^(\d+) ([+·]) (\d+) = (\d+) \2 (\d+)$/.exec(eq)) && m[1] === m[5] && m[3] === m[4]) return "Kommutativ eigenskap";
  if ((m = /^\((\d+) ([+·]) (\d+)\) \2 (\d+) = (\d+) \2 \((\d+) \2 (\d+)\)$/.exec(eq)) && m[1] === m[5] && m[3] === m[6] && m[4] === m[7]) return "Assosiativ eigenskap";
  if ((m = /^(\d+) · \((\d+) ([+−-]) (\d+)\) = (\d+) · (\d+) \3 (\d+) · (\d+)$/.exec(eq)) && m[1] === m[5] && m[1] === m[7] && m[2] === m[6] && m[4] === m[8]) return "Distributiv eigenskap";
  if ((m = /^(\d+) \+ (\d+) · (\d+) = (\d+) \+ \((\d+) · (\d+)\)$/.exec(eq)) && m[1] === m[4] && m[2] === m[5] && m[3] === m[6]) return "Reglane for reknerekkjefølgje";
  return null;
}
function uavhReg(id, o) {
  const q = bRein(o.sporsmal), u = bRein(o.uttrykk);
  if (id === "n.reg.eigenskap") {
    if (/^Kva for ein eigenskap eller regel viser likskapen/.test(q)) return bLik(bEig(u), o, "likskap");
    let m = /^Kva for ein likskap viser den (kommutative|assosiative|distributive) eigenskapen\?$/.exec(q);
    if (m) { const ven = { kommutative: "Kommutativ eigenskap", assosiative: "Assosiativ eigenskap", distributive: "Distributiv eigenskap" }[m[1]]; return bEig(bSvar(o)) === ven ? null : "likskapen «" + bSvar(o) + "» viser ikkje " + ven; }
    if ((m = /^(\w+) (byter plass på tala|flyttar parentesen|reknar (\d+) · (\d+) som (\d+) · (\d+) \+ (\d+) · (\d+))/.exec(q))) {
      const ven = /byter plass/.test(m[2]) ? "Kommutativ eigenskap" : /flyttar/.test(m[2]) ? "Assosiativ eigenskap" : (+m[3] === +m[5] && +m[3] === +m[7] && +m[6] + +m[8] === +m[4] ? "Distributiv eigenskap" : "?"); return bLik(ven, o, "historie"); }
    return "ukjend spørsmålsform: " + q;
  }
  // n.reg.hovud
  let m = /^Du skal rekne (\d+) · (\d+) · (\d+) i hovudet\./.exec(q);
  if (m) { const t = [+m[1], +m[2], +m[3]], par = []; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if ((t[i] * t[j]) % 10 === 0) par.push([i, j]);
    const s = /^Rekne (\d+) · (\d+) først, og gonge svaret med (\d+)$/.exec(bSvar(o)); if (!s) return "svaret har feil form: " + bSvar(o);
    if (par.length !== 1) return "ikkje nøyaktig eitt par som gir eit rundt tal: " + t.join(",");
    const venta = [t[par[0][0]], t[par[0][1]]].sort((a, b) => a - b).join(","), fekk = [+s[1], +s[2]].sort((a, b) => a - b).join(","), rest = t[3 - par[0][0] - par[0][1]];
    return venta === fekk && +s[3] === rest ? null : "feil par: venta " + venta + " og " + rest + ", fekk " + bSvar(o); }
  if ((m = /^Du skal rekne (\d+) · (\d+) i hovudet og skriv (\d+) som (\d+) ([−+-]) (\d+)\./.exec(q))) { const a = +m[1], b = +m[2], base = +m[4], d = +m[6], pl = m[5] === "+";
    if (b !== (pl ? base + d : base - d) || b !== +m[3]) return "oppgåva er sjølvmotseiande";
    return bLik(a + " · " + base + " " + (pl ? "+" : "−") + " " + a + " · " + d, o, "distributivt uttrykk"); }
  return "ukjend spørsmålsform: " + q;
}
/** Primfaktorar i brøkrekning. */
function uavhPrim(o) {
  const q = bRein(o.sporsmal), u = bRein(o.uttrykk), t = bTal(u); let v;
  if (/største felles faktoren/.test(q)) { v = bGcd(t[0], t[1]); return bTalLik(v, o, "største felles faktor"); }
  if (/forkort brøken/.test(q)) { const g = bGcd(t[0], t[1]), a = t[0] / g, b = t[1] / g; return bFas(o) === (b === 1 ? String(a) : a + "/" + b) ? null : "forkorta brøk: venta " + a + "/" + b + ", fekk " + bFas(o); }
  if (/minste felles nemnar/.test(q)) { const [a, d1, c, d2] = t, L = d1 / bGcd(d1, d2) * d2, s = a * (L / d1) + c * (L / d2), g = bGcd(s, L), p = s / g, n = L / g; return bFas(o) === (n === 1 ? String(p) : p + "/" + n) ? null : "sum: venta " + p + "/" + n + ", fekk " + bFas(o); }
  return "ukjend spørsmålsform: " + q;
}
/** Tel brikker i figurmønsteret frå SVG-en: heile brikker (fyll) og stipla brikker. Gir { k, c } (kolonner/rader av k brikker og c stipla brikker i kvar figur). */
function bFigur(fig) {
  const el = fig.match(/<(?:rect|circle)\b[^>]*>/g) || [], stip = el.filter(x => /stroke-dasharray/.test(x)).length, heil = el.length - stip;
  if (heil % 6 || stip % 3) return null; const k = heil / 6, c = stip / 3;
  const lab = /Figur 1 har (\d+) brikker, figur 2 har (\d+) brikker og figur 3 har (\d+) brikker/.exec(fig.replace(/\s+/g, " ")); // aria-label må stemme med det som er teikna
  if (!lab || +lab[1] !== k + c || +lab[2] !== 2 * k + c || +lab[3] !== 3 * k + c) return null;
  return { k, c };
}
const bEks = (s, n) => { s = bRein(s).replace(/ /g, ""); let r = 0; const led = s.replace(/-/g, "+-").split("+").filter(Boolean); led.forEach(l => { const m = /^(-?)(\d*)n?$/.exec(l); if (/n/.test(l)) r += (m[1] ? -1 : 1) * (m[2] === "" ? 1 : +m[2]) * n; else r += +l; }); return r; };
function uavhFigur(id, o) {
  const f = bFigur(o.figur || ""); if (!f) return "figuren kan ikkje tolkast (teljing av brikker stemmer ikkje med aria-label)";
  const { k, c } = f, q = bRein(o.sporsmal); let m;
  if (id === "n.alg.figurmonster") {
    if ((m = /^Figuren viser eit mønster\. Kor mange brikker er det i figur (\d+)\?$/.exec(q))) return bTalLik(k * +m[1] + c, o, "brikker i figur " + m[1]);
    if ((m = /^Figuren viser eit mønster\. Kva figur har (\d+) brikker\?$/.exec(q))) return bTalLik((+m[1] - c) / k, o, "figurnummer");
    if (/Kor mange brikker kjem det til for kvar ny figur/.test(q)) return bTalLik(k, o, "auke per figur");
    return "ukjend spørsmålsform: " + q;
  }
  if ((m = /^Figuren viser eit mønster\. Talet på brikker i figur n er (.+)\. Kor mange brikker er det i figur (\d+)\?$/.exec(q))) { if ([1, 2, 3].some(n => bEks(m[1], n) !== n * k + c)) return "oppgitt uttrykk passar ikkje figuren"; return bTalLik(bEks(m[1], +m[2]), o, "innsett i uttrykket"); }
  if (/^Figuren viser eit mønster\. Skriv eit uttrykk/.test(q)) { return [1, 2, 3, 7].every(n => bEks(o.svar, n) === n * k + c) && [1, 2, 3, 7].every(n => bEks(o.fasit, n) === n * k + c) ? null : "uttrykket " + bRein(o.svar) + " passar ikkje figuren (k = " + k + ", c = " + c + ")"; }
  if (/Kva uttrykk viser talet på brikker/.test(q)) { const gyldige = o.retting.oh.filter(a => [1, 2, 3, 4, 9].every(n => bEks(a, n) === n * k + c)); return gyldige.length === 1 && gyldige[0] === bSvar(o) ? null : "tal gyldige alternativ: " + gyldige.length + " (" + gyldige.join(" | ") + "), svar " + bSvar(o); }
  return "ukjend spørsmålsform: " + q;
}
function uavhTilbod(o) {
  const q = bRein(o.sporsmal), u = bRein(o.uttrykk), m = /^A: y = (\d+)x \+ (\d+), B: y = (\d+)x \+ (\d+)$/.exec(u); if (!m) return "uttrykket kan ikkje tolkast: " + u;
  const [a1, s1, a2, s2] = m.slice(1).map(Number); let r;
  if (!(new RegExp(" A har \\S+ \\S* ?" + s1 + " kr og " + a1 + " kr per").test(q)) && !(q.indexOf(s1 + " kr og " + a1 + " ") >= 0 && q.indexOf(s2 + " kr og " + a2 + " ") >= 0)) return "teksten samsvarar ikkje med uttrykket";
  if ((r = /Kva fortel talet (\d+) i tilbodet frå A\?$/.exec(q))) { const x = +r[1]; if (x === a1) return /^Prisen aukar med \d+ kr for kvar /.test(bSvar(o)) && bSvar(o).indexOf("med " + a1 + " kr") >= 0 ? null : "stigingstal: feil svar «" + bSvar(o) + "»"; if (x === s1) return /(Startpris|Fast pris): det du betaler før du har brukt noko/.test(bSvar(o)) ? null : "konstantledd: feil svar «" + bSvar(o) + "»"; return "talet står ikkje i tilbodet"; }
  if (/raskast aukande pris/.test(q)) { const L = a1 > a2 ? "A" : "B"; return new RegExp("^Tilbod " + L + ", fordi " + L + " har høgast pris per ").test(bSvar(o)) ? null : "raskast aukande: venta tilbod " + L + ", fekk «" + bSvar(o) + "»"; }
  if (/lågast pris når du ikkje har brukt noko/.test(q)) { const L = s1 < s2 ? "A" : "B"; return new RegExp("^Tilbod " + L + ", fordi " + L + " har lågast (startpris|fast pris)$").test(bSvar(o)) ? null : "lågast startpris: venta tilbod " + L + ", fekk «" + bSvar(o) + "»"; }
  return "ukjend spørsmålsform: " + q;
}
function uavhRep(o) {
  const q = bRein(o.sporsmal); let m;
  const pkt = (a, s, xs) => xs.map(x => "(" + x + ", " + (a * x + s) + ")").join(", ");
  if (/^Tabellen viser ein lineær funksjon/.test(q)) { const t = bTal(o.uttrykk || ""), n = t.length / 2, xs = t.slice(0, n), ys = t.slice(n), a = (ys[1] - ys[0]) / (xs[1] - xs[0]), s = ys[0] - a * xs[0];
    if (!xs.every((x, i) => a * x + s === ys[i])) return "tabellen er ikkje lineær"; return bLik("y = " + a + "x + " + s, o, "uttrykk frå tabell"); }
  if (/^Funksjonen er gitt ved uttrykket\. Kva punkt/.test(q)) { m = /^y = (\d+)x \+ (\d+)$/.exec(bRein(o.uttrykk)); return m ? bLik(pkt(+m[1], +m[2], [1, 2, 3]), o, "punkt frå uttrykk") : "uttrykk kan ikkje tolkast"; }
  if ((m = /^Ein tilbydar tek (\d+) kr i startpris og (\d+) kr for kvar/.exec(q))) return bLik("y = " + m[2] + "x + " + m[1], o, "uttrykk frå situasjon");
  if (/^Grafen viser ein lineær funksjon/.test(q)) { const lab = /går gjennom punkta ([^"]+)\./.exec(o.figur.replace(/\s+/g, " ")); if (!lab) return "aria-label manglar punkt"; const p = (lab[1].match(/\((\d+), (\d+)\)/g) || []).map(x => x.match(/\d+/g).map(Number));
    const a = p[1][1] - p[0][1], s = p[0][1]; if (!p.every(([x, y]) => y === a * x + s)) return "punkta ligg ikkje på ei rett linje";
    // kontroll mot teikna linje: endepunkta til <path> med stroke var(--pri) og stroke-width 3
    const ln = /<path d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)" stroke="var\(--pri\)" stroke-width="3"/.exec(o.figur); if (!ln) return "fann ikkje grafen i SVG-en";
    const ym = +(/y-aksen frå 0 til (\d+)/.exec(o.figur) || [])[1], y0 = 190, sy = (y0 - 14) / ym, yS = (y0 - +ln[2]) / sy, yE = (y0 - +ln[4]) / sy;
    if (Math.abs(yS - s) > 0.05 || Math.abs(yE - (4 * a + s)) > 0.05) return "teikna linje (" + yS.toFixed(2) + " til " + yE.toFixed(2) + ") samsvarar ikkje med aria-label (" + s + " til " + (4 * a + s) + ")";
    return bLik(pkt(a, s, [0, 2, 4]), o, "punkt frå graf"); }
  if (/^Kva situasjon passar til uttrykket/.test(q)) { m = /^y = (\d+)x \+ (\d+)$/.exec(bRein(o.uttrykk)); return m ? bLik("Ein tilbydar tek " + m[2] + " kr i startpris og " + m[1] + " kr per time.", o, "situasjon") : "uttrykk kan ikkje tolkast"; }
  return "ukjend spørsmålsform: " + q;
}
/** Køyrer dei fire programtypane (summen, største tal, gjennomsnitt og funksjon) i den viste koden og samanliknar med svaret. */
function uavhForbetre(o) {
  const k = String(o.kode || ""); let m;
  if ((m = /^n = (\d+)\ns = 0\nfor i in range\(1, n\):\n    s = s \+ i\nprint\(s\)$/.exec(k))) { const n = +m[1]; let s = 0; for (let i = 1; i < n; i++) s += i; const ekte = n * (n + 1) / 2; return bLik("Det skriv ut " + s + ", ikkje " + ekte + ". Retting: range(1, n + 1)", o, "sum"); }
  if ((m = /^tal = \[([^\]]+)\]\nstorst = 0\nfor x in tal:\n    if x > storst:\n        storst = x\nprint\(storst\)$/.exec(k))) { const t = m[1].split(",").map(Number); let storst = 0; for (const x of t) if (x > storst) storst = x; const mx = Math.max(...t); if (storst === mx) return "programmet har ingen feil for desse tala";
    return bLik("Det skriv ut " + storst + ", men største tal er " + (mx < 0 ? "−" : "") + Math.abs(mx) + ". Retting: storst = tal[0]", o, "største tal"); }
  if ((m = /^tal = \[([^\]]+)\]\nsnitt = sum\(tal\) \/\/ len\(tal\)\nprint\(snitt\)$/.exec(k))) { const t = m[1].split(",").map(Number), s = t.reduce((a, b) => a + b, 0), q = Math.floor(s / t.length); if (s % t.length === 0) return "gjennomsnittet går opp (ingen feil)"; return bLik("Det skriv ut " + q + ", men gjennomsnittet er " + bNo(s / t.length) + ". Retting: bruke / i staden for //", o, "gjennomsnitt"); }
  if ((m = /^def snitt\(a, b\):\n    return a \+ b \/ 2\n\nprint\(snitt\((\d+), (\d+)\)\)$/.exec(k))) { const a = +m[1], b = +m[2], skriv = a + b / 2, ekte = (a + b) / 2; if (skriv === ekte) return "ingen feil for desse tala"; return bLik("Det skriv ut " + bNo(skriv) + ", men gjennomsnittet er " + bNo(ekte) + ". Retting: (a + b) / 2", o, "funksjon"); }
  return "ukjend kode: " + k;
}
const bFirkant = ["Kvadrat", "Rektangel", "Rombe", "Parallellogram"];
function bTre(s) { return bTal(s); }
function uavhKongruens(o) {
  const q = bRein(o.sporsmal); let m;
  if ((m = /^Trekant A har sidene (\d+) cm, (\d+) cm, (\d+) cm\. Trekant B har sidene (\d+) cm, (\d+) cm, (\d+) cm\./.exec(q))) { const A = [+m[1], +m[2], +m[3]].sort((x, y) => x - y), B = [+m[4], +m[5], +m[6]].sort((x, y) => x - y);
    const lik = A.every((x, i) => x === B[i]), form = A[0] * B[1] === A[1] * B[0] && A[1] * B[2] === A[2] * B[1]; return bLik(lik ? "Kongruente" : form ? "Formlike, men ikkje kongruente" : "Verken kongruente eller formlike", o, "kongruens"); }
  const rn = { AB: "DE", BC: "EF", CA: "FD" }, til = { DE: "AB", EF: "BC", FD: "CA" };
  if ((m = /like lang som (AB|BC|CA)\?$/.exec(q))) return bLik(rn[m[1]], o, "samsvarande side");
  if ((m = /AB = (\d+) cm, BC = (\d+) cm og CA = (\d+) cm\. Kor lang er (DE|EF|FD)\?$/.exec(q))) { const v = { AB: +m[1], BC: +m[2], CA: +m[3] }; return bTalLik(v[til[m[4]]], o, "lengd"); }
  if ((m = /∠A = (\d+)° og ∠B = (\d+)°\. Kor stor er ∠(D|E)\?$/.exec(q))) return bTalLik(m[3] === "D" ? +m[1] : +m[2], o, "vinkel");
  return "ukjend spørsmålsform: " + q;
}
const bEigFk = { sideLike: [1, 0, 1, 0], vinkel90: [1, 1, 0, 0], diagLike: [1, 1, 0, 0], diagVinkelr: [1, 0, 1, 0], parallell: [1, 1, 1, 1] };
function bSetn(s) {
  s = bRein(s).replace(/\.$/, "").toLowerCase(); let m;
  if (/^alle sidene er \d+ cm$/.test(s)) return bEigFk.sideLike.slice();
  if ((m = /^sidene er (\d+) cm, (\d+) cm, (\d+) cm og (\d+) cm$/.exec(s))) return m[1] === m[2] ? bEigFk.sideLike.slice() : bEigFk.sideLike.map(x => 1 - x);
  if (/^alle vinklane er 90°$/.test(s)) return bEigFk.vinkel90.slice();
  if (/^to av vinklane er \d+° og to er \d+°$/.test(s)) return bEigFk.vinkel90.map(x => 1 - x);
  if (/^diagonalane er begge \d+ cm$/.test(s)) return bEigFk.diagLike.slice();
  if ((m = /^den eine diagonalen er (\d+) cm og den andre er (\d+) cm$/.exec(s))) return m[1] === m[2] ? bEigFk.diagLike.slice() : bEigFk.diagLike.map(x => 1 - x);
  if (s === "diagonalane står vinkelrett på kvarandre") return bEigFk.diagVinkelr.slice();
  if (s === "diagonalane står ikkje vinkelrett på kvarandre") return bEigFk.diagVinkelr.map(x => 1 - x);
  if (s === "motståande sider er parallelle") return bEigFk.parallell.slice();
  return null;
}
const bFkIdx = { kvadrat: 0, rektangel: 1, rombe: 2, parallellogram: 3 };
function uavhFirkant(o) {
  const q = bRein(o.sporsmal); let m;
  if ((m = /^Ein firkant har desse eigenskapane\. (.+) Kva firkant er det\? Vel det mest presise namnet\.$/.exec(q))) { let sett = [0, 1, 2, 3];
    for (const set of m[1].split(/\.\s*/).filter(Boolean)) { const e = bSetn(set); if (!e) return "ukjend eigenskap: " + set; sett = sett.filter(i => e[i] === 1); }
    return sett.length === 1 ? bLik(bFirkant[sett[0]], o, "firkant") : "eigenskapane gir " + sett.length + " moglege firkantar"; }
  // påstandar: er svaret sant, og er dei andre alternativa usanne?
  const sant = p => { p = bRein(p).toLowerCase(); let r;
    if ((r = /^(?:eit|ein) (\w+) er alltid (?:eit|ein) (\w+)$/.exec(p))) { const a = bFkIdx[r[1]], b = bFkIdx[r[2]]; return a === b || (a === 0) || ((a === 1 || a === 2) && b === 3); }
    if ((r = /^diagonalane i eit? (\w+) (er ikkje like lange|er like lange og står vinkelrett på kvarandre|er like lange|står vinkelrett på kvarandre|er alltid like lange|står alltid vinkelrett på kvarandre|halverer kvarandre)$/.exec(p)) || (r = /^diagonalane i ein (\w+) (er ikkje like lange|er like lange og står vinkelrett på kvarandre|er like lange|står vinkelrett på kvarandre|er alltid like lange|står alltid vinkelrett på kvarandre|halverer kvarandre)$/.exec(p))) { const i = bFkIdx[r[1]], like = bEigFk.diagLike[i] === 1, vr = bEigFk.diagVinkelr[i] === 1, alltid = /alltid/.test(r[2]);
      if (alltid) return false; // eit parallellogram har ikkje alltid like lange eller vinkelrette diagonalar
      return r[2] === "er ikkje like lange" ? !like : r[2] === "er like lange og står vinkelrett på kvarandre" ? like && vr : r[2] === "er like lange" ? like : r[2] === "står vinkelrett på kvarandre" ? vr : true; }
    return null; };
  const alt = o.retting.oh, vurd = alt.map(sant); if (vurd.some(v => v === null)) return "kan ikkje vurdere påstand: " + alt.join(" | ");
  const rette = alt.filter((_, i) => vurd[i]); return rette.length === 1 && rette[0] === bSvar(o) ? null : "påstandar som er sanne: " + rette.length + " (" + rette.join(" | ") + "), svar «" + bSvar(o) + "»";
}
function uavhTrekant(id, o) {
  const q = bRein(o.sporsmal); let m;
  if (id === "n.geo.trekantulik") {
    if ((m = /^Tre pinnar er (\d+) cm, (\d+) cm og (\d+) cm lange\./.exec(q))) { const s = [+m[1], +m[2], +m[3]].sort((a, b) => a - b); return /^Ja, dei to korte/.test(bSvar(o)) === (s[0] + s[1] > s[2]) && /^(Ja|Nei), dei to korte/.test(bSvar(o)) ? null : "trekantulikskap: sider " + s.join(",") + ", svar «" + bSvar(o) + "»"; }
    if ((m = /^To sider i ein trekant er (\d+) cm og (\d+) cm\. Kva er den (lengste|kortaste) heiltalslengda/.exec(q))) { const a = +m[1], b = +m[2], ven = m[3] === "lengste" ? a + b - 1 : Math.abs(a - b) + 1; return bTalLik(ven, o, "heiltalslengde"); }
    return "ukjend spørsmålsform: " + q;
  }
  if ((m = /^Ein trekant har sidene (\d+) cm, (\d+) cm, (\d+) cm\./.exec(q))) { const s = [+m[1], +m[2], +m[3]].sort((a, b) => a - b), d = s[0] * s[0] + s[1] * s[1] - s[2] * s[2]; return bLik(s[0] + s[1] <= s[2] ? "Sidene kan ikkje lage ein trekant" : d === 0 ? "Rettvinkla" : d > 0 ? "Spissvinkla" : "Stumpvinkla", o, "trekanttype"); }
  return "ukjend spørsmålsform: " + q;
}
function bUttr(s, x) { s = bRein(s).replace(/−/g, "-").replace(/·/g, "*").replace(/(\d)\s*\(/g, "$1*(").replace(/(\d)x/g, "$1*x"); return Function("x", "return " + s)(x); }
function uavhEndre(o) {
  const q = bRein(o.sporsmal); let m;
  if ((m = /^Fire rektangel har omkrins (\d+) cm\. (.+)\. Kva rektangel har størst areal\?$/.exec(q))) { const O = +m[1], r = [...m[2].matchAll(/Rektangel ([A-D]) har sidene (\d+) cm og (\d+) cm/g)]; if (r.length !== 4 || r.some(x => 2 * (+x[2] + +x[3]) !== O)) return "omkrinsen stemmer ikkje"; const ar = r.map(x => +x[2] * +x[3]), mx = Math.max(...ar); if (ar.filter(x => x === mx).length !== 1) return "fleire rektangel med størst areal"; return bLik("Rektangel " + r[ar.indexOf(mx)][1], o, "størst areal"); }
  if ((m = /^Alle sidene i (?:eit|ein) [\wæøå ]+ blir gonga med (\d+)\. Kva skjer med (arealet|omkrinsen)\?$/.exec(q))) { const k = +m[1]; return bLik(m[2] === "arealet" ? "Arealet blir " + k * k + " gonger så stort" : "Omkrinsen blir " + k + " gonger så stor", o, "skalering"); }
  if ((m = /^Eit rektangel har lengd x \+ (\d+) og breidd (\d+)\. Kva uttrykk viser (arealet|omkrinsen)\?$/.exec(q))) { const p = +m[1], b = +m[2], f = m[3] === "arealet" ? x => (x + p) * b : x => 2 * (x + p) + 2 * b, alt = o.retting.oh, gyldige = alt.filter(a => [1, 2, 5, 9].every(x => bUttr(a, x) === f(x))); return gyldige.length === 1 && gyldige[0] === bSvar(o) ? null : "gyldige uttrykk: " + gyldige.join(" | ") + ", svar «" + bSvar(o) + "»"; }
  return "ukjend spørsmålsform: " + q;
}
function uavhMisvis(o) {
  const q = bRein(o.sporsmal); let m;
  if (/^Diagrammet viser tal frå ei avis/.test(q)) { const a = /Y-aksen går frå (\d+) til (\d+)/.exec(o.figur.replace(/\s+/g, " ")); if (!a || +a[1] === 0) return "diagrammet har ikkje avkorta y-akse"; const hog = [...o.figur.matchAll(/<rect x="[\d.]+" y="([\d.]+)" width="44" height="([\d.]+)"/g)]; if (hog.length !== 3) return "fann ikkje tre søyler";
    const sy = (180 - 16) / (+a[2] - +a[1]), v = hog.map(x => +x[2] / sy + +a[1]), lab = /Søylediagram\. (.+?)\. Y-aksen/.exec(o.figur.replace(/\s+/g, " ")), ver = (lab[1].match(/: (\d+)/g) || []).map(x => +x.slice(2)); if (v.some((x, i) => Math.abs(x - ver[i]) > 0.05)) return "søylehøgdene samsvarar ikkje med aria-label";
    return /^Y-aksen startar ikkje på 0/.test(bSvar(o)) ? null : "feil svar for avkorta y-akse: " + bSvar(o); }
  if ((m = /^Ei lokalavis spurde (\d+) personar utanfor/.exec(q))) return /^Utvalet er ikkje representativt/.test(bSvar(o)) ? null : "feil svar for utval: " + bSvar(o);
  if (/^Ein elev vil lage eit sektordiagram/.test(q)) { const t = bTal(o.uttrykk || ""), s = t.reduce((a, b) => a + b, 0); return s === 100 ? "summen er 100 %, ingen feil" : bLik("Delane summerer til " + s + " %, ikkje 100 %", o, "sum av prosentar"); }
  return "ukjend spørsmålsform: " + q;
}
function uavhSynspunkt(o) {
  const q = bRein(o.sporsmal); let m;
  if ((m = /^Fem tilsette har desse månadslønene \(tusen kr\): ([\d, ]+)\. Direktøren seier at ei vanleg løn er (\d+) tusen kr, og fagforeininga seier at ho er (\d+) tusen kr\./.exec(q))) { const d = m[1].split(",").map(Number).sort((a, b) => a - b), snitt = d.reduce((a, b) => a + b, 0) / 5, med = d[2];
    if (snitt !== +m[2] || med !== +m[3] || d.some((x, i) => i && x === d[i - 1])) return "tala samsvarar ikkje med gjennomsnitt " + snitt + " og median " + med; return bLik("Direktøren: gjennomsnitt. Fagforeininga: median.", o, "sentralmål"); }
  if ((m = /^Budsjettet til to skular auka\. Skule A: frå (\d+) til (\d+) tusen kr\. Skule B: frå (\d+) til (\d+) tusen kr\./.exec(q))) { const [a1, a2, b1, b2] = m.slice(1).map(Number), kA = a2 - a1, kB = b2 - b1, pA = kA / a1, pB = kB / b1;
    const ven = kA > kB && pB > pA ? "Begge har rett: A auka mest i kroner, og B auka mest i prosent" : kA > kB && pA >= pB ? "Berre ordføraren har rett" : kB >= kA && pB > pA ? "Berre opposisjonen har rett" : "Verken ordføraren eller opposisjonen har rett"; return bLik(ven, o, "kroner eller prosent"); }
  if (/^Tabellen viser kor mange tusen som besøkte/.test(q)) { const t = bTal(o.uttrykk || "").slice(0, 12), v = t.slice(6), ar = t.slice(0, 6); if (ar[0] !== 2018 || ar[5] !== 2023) return "årstala stemmer ikkje"; const ned = v[5] < v[0], opp = v[5] > v[2]; return bLik(ned && opp ? "Begge har rett, men dei bruker ulike startår" : ned ? "Berre Hanne har rett" : opp ? "Berre Jonas har rett" : "Verken Hanne eller Jonas har rett", o, "startår"); }
  return "ukjend spørsmålsform: " + q;
}
function uavhSannsyn(o) {
  const k = String(o.kode || ""), q = bRein(o.sporsmal); let m;
  if ((m = /^import random\ntel = 0\nfor i in range\((\d+)\):\n    kast = random\.randint\(1, (\d+)\)\n    if (.+):\n        tel = tel \+ 1\nprint\(tel \/ \1\)$/.exec(k))) { const s = +m[2], N = +m[1]; if (new RegExp("terning med " + s + " sider").test(q) === false) return "sidetal i teksten stemmer ikkje"; let c = 0; for (let kast = 1; kast <= s; kast++) { const v = Function("kast", "return " + m[3].replace(/%/g, "%"))(kast); if (v) c++; } if (m[3].indexOf("==") >= 0 && m[3].indexOf("% 2") < 0 === false) { /* partal: samanlikninga er == 0 */ }
    const ok = bSvar(o) === "Omtrent " + bNo(c / s); const alt = o.retting.oh.filter(a => a === "Omtrent " + bNo(c / s)).length; return ok && alt === 1 ? null : "sannsyn " + c + "/" + s + " ≈ " + bNo(c / s) + ", svar «" + bSvar(o) + "»"; }
  if (/random\.randint\(1, 6\) == 6/.test(k)) return /^Programmet bruker tilfeldige tal, så resultatet varierer litt/.test(bSvar(o)) ? null : "feil svar: " + bSvar(o);
  if (/random\.randint\(1, 2\) == 1/.test(k)) return bSvar(o) === "Resultatet ligg som regel nærare sannsynet" ? null : "feil svar: " + bSvar(o);
  return "ukjend kode: " + k;
}
const UAVH_B = {
  "n.reg.eigenskap": o => uavhReg("n.reg.eigenskap", o), "n.reg.hovud": o => uavhReg("n.reg.hovud", o), "n.tal.primbrok": uavhPrim,
  "n.alg.figurmonster": o => uavhFigur("n.alg.figurmonster", o), "n.alg.figuruttrykk": o => uavhFigur("n.alg.figuruttrykk", o), "n.funk.lineartilbod": uavhTilbod, "n.funk.rep": uavhRep, "n.prog.forbetre": uavhForbetre,
  "n.geo.kongruens": uavhKongruens, "n.geo.figureigenskap": uavhFirkant, "n.geo.trekantulik": o => uavhTrekant("n.geo.trekantulik", o), "n.geo.trekanttype": o => uavhTrekant("n.geo.trekanttype", o), "n.geo.endreforut": uavhEndre,
  "n.stat.misvisande": uavhMisvis, "n.stat.synspunkt": uavhSynspunkt, "n.prog.sannsyn": uavhSannsyn
};
/** Kontrollerer éi oppgåve: uavhengig fasit, og for fleirval at nøyaktig eitt alternativ er rett og at alternativa er ulike og utan fyllalternativ. */
function kontrollB(id, o) {
  const f = UAVH_B[id](o); if (f) return f;
  if (o.retting.t === "choice") { const oh = o.retting.oh; if (new Set(oh).size !== oh.length) return "dobbelt alternativ"; if (oh.length !== 4) return "talet på alternativ er " + oh.length; if (oh.some(a => /ingen av|alle dei|kan ikkje avgjerast/i.test(a))) return "fyllalternativ"; if (oh[o.retting.k] !== bSvar(o) && bRein(oh[o.retting.k]) !== bSvar(o)) return "feil indeks for rett svar"; }
  if (o.steg && !(o.steg.length && /^Svar: /.test(o.steg[o.steg.length - 1]))) return "steg utan «Svar: …» på siste linje";
  return null;
}

async function testarV92(R, node, opts) {
  opts = opts || {}; const { gruppe, sjekk } = R, lik = R.lik.bind(R), N = opts.full ? 1000 : node ? 100 : 15, D = "2026-12-17", klon = x => JSON.parse(JSON.stringify(x));
  const h = x => M.h32(JSON.stringify(x));

  gruppe("V9.2-A trinnstruktur og pooler");
  lik(C.TRINN.gyldige, [7, 8, 9, 10], "gyldige trinn er 7, 8, 9 og 10");
  lik(TRINN4.map(t => L.trinnOpna(t)), [true, true, true, true], "alle fire trinn er opna");
  lik(TRINN4.map(t => L.oppgavetyparFor(t).length), [61, 148, 221, 294], "pool per trinn: 61 (uendra), 148 (135 + 8 nye + 5 flytta frå 9. trinn), 221 (205 + 16 nye) og 294 (278 + 16 nye)");
  lik(TRINN4.map(t => utanB(L.oppgavetyparFor(t)).length), [61, 140, 205, 278], "pool utan NYE_B: 61, 140 (135 + 5 flytta), 205 og 278");
  lik(L.oppgavetyparFor(10).filter(id => utanB(L.oppgavetyparFor(10)).indexOf(id) < 0), NYE_B.filter(id => L.oppgavetyparFor(10).indexOf(id) >= 0).sort((a, b) => L.oppgavetyparFor(10).indexOf(a) - L.oppgavetyparFor(10).indexOf(b)), "poolen på 10. trinn er v9.1-poolen pluss nøyaktig NYE_B");
  lik([L.oppgavetyparFor(8).filter(id => NYE_B9.indexOf(id) >= 0).length, NYE_B8.every(id => L.TRINNKART[id].fraTrinn === 8), NYE_B9.every(id => L.TRINNKART[id].fraTrinn === 9), FLYTTA_B.every(id => L.TRINNKART[id].fraTrinn === 8)], [0, true, true, true], "NYE_B8 og dei flytta typane startar på 8. trinn, NYE_B9 på 9. trinn");
  for (const [a, b] of [[7, 8], [8, 9], [9, 10]]) { const pb = new Set(L.oppgavetyparFor(b)); lik(L.oppgavetyparFor(a).filter(id => !pb.has(id)), [], a + ". trinn er ein delmengd av " + b + ". trinn (kumulative poolar)"); }
  lik(h(L.oppgavetyparFor(7)), REF_V91.pool7, "pool for 7. trinn er identisk med v9.1"); lik(h(utanB(L.oppgavetyparFor(10))), REF_V91.pool10, "pool for 10. trinn utan NYE_B er identisk med v9.1"); lik(h(L.TRINN7), REF_V91.trinn7, "TRINN7 er uendra");
  lik(L.FRA8.filter(id => L.FRA9.indexOf(id) >= 0 || L.TRINN7[id]), [], "FRA8 overlappar ikkje FRA9 eller 7. trinn"); lik(L.FRA9.filter(id => L.TRINN7[id]), [], "FRA9 overlappar ikkje 7. trinn");
  lik(L.FRA8.concat(L.FRA9).filter(id => !L.META[id]), [], "alle typar i FRA8 og FRA9 finst");
  TRINN4.forEach(t => { const vis = L.kapittelFor(t); sjekk(vis.length >= C.TRINN.fullStotte.minKapittel && vis.every(c => c.typar.length >= C.TRINN.minTyparPerKapittel), t + ". trinn: " + vis.length + " kapittel, kvart med minst " + C.TRINN.minTyparPerKapittel + " typar"); sjekk(L.oppgavetyparFor(t).length >= C.TRINN.minTypar[t], t + ". trinn: hardt minimum av typar (" + C.TRINN.minTypar[t] + ")"); sjekk(L.oppgavetyparFor(t).every(id => L.META[id][2] <= C.TRINN.maksNivaPerTrinn[t]), t + ". trinn: variasjonsklasse innanfor grensa (" + C.TRINN.maksNivaPerTrinn[t] + ")"); sjekk(L.oppgavetyparFor(t).every(id => L.TRINNKART[id].fraTrinn <= t), t + ". trinn: ingen type har fraTrinn over trinnet"); });
  lik(L.synlegeKapittelFor(8).filter(k => L.kapittelFor(8).every(c => c.id !== k)), [], "synlege kapittel stemmer med kapittelFor (8)");
  lik([L.klassingTekst(8), L.trinnTekst(9), L.gyldigTrinn(8), L.gyldigTrinn(11), L.gyldigTrinn("9")], ["8.\u2011klassing", "9. trinn", 8, null, 9], "trinntekstar og gyldigTrinn for 8 og 9");
  lik([M.froFor(1234, 7), M.froFor(1234, 8), M.froFor(1234, 9), M.froFor(1234, 10)].filter((x, i, a) => a.indexOf(x) === i).length, 4, "eige frørom per trinn (fire ulike frø for same inngangsfrø)");
  lik(M.froFor(1234, 10), (Math.imul(1234 >>> 0, 2246822519) >>> 0), "10. trinn har ingen frøsalt (uendra)");
  for (const t of [8, 9]) { lik(M.VANSKAR.every(v => M.OPPGAVETYPAR.filter(x => L.oppgavetyparFor(t).indexOf(x.id) >= 0 && !x.samansett).filter(x => M.vanskarForType(t, x.id).indexOf(v) >= 0).length >= 10), true, t + ". trinn: minst 10 typar på kvar vanskegrad"); }

  gruppe("V9.2-B kompetansemål etter alle fire trinn (43 mål)");
  const ER_A4 = id => /^M(07|10)-/.test(id), lp0 = L.LAEREPLAN_META, DIR = C.KOMPETANSE.maal.direkte;
  lik(L.validerMaal(), [], "validerMaal: ingen avvik for dei 43 måla (kopling, typar i poolen på målet sitt trinn, direkte type for «ja»)");
  lik([h(L.KOMPETANSEMAAL.filter(m => ER_A4(m.id))), h(L.KOPLING.filter(k => ER_A4(k.id)))], [REF_V91.kompetansemaal, REF_V91.kopling], "måla og koplinga for 7. og 10. trinn er identiske med v9.1 (byte for byte)");
  lik([L.KOMPETANSEMAAL.length, L.maalFor(7).length, L.maalFor(8).length, L.maalFor(9).length, L.maalFor(10).length], [43, 11, 10, 11, 11], "43 kompetansemål: 11 etter 7. trinn, 10 etter 8., 11 etter 9. og 11 etter 10. trinn");
  lik(["PROGRESJONSMAAL", "KOPLING_PROGRESJON", "PROGRESJON_TEKST", "validerProgresjon", "erProgresjonsmaal"].filter(k => k in L), [], "dei eigne progresjonsmåla frå køyring A er fjerna frå lareplan.js");
  lik(L.KOMPETANSEMAAL.filter(m => !/^M(07|08|09|10)-\d\d$/.test(m.id) || +m.id.slice(1, 3) !== m.etterTrinn).map(m => m.id), [], "mål-ID-en følgjer trinnet (M07-xx, M08-xx, M09-xx, M10-xx)");
  sjekk(L.KOMPETANSEMAAL.every(m => m.opphav === "udir-nn" || m.opphav === "oms") && L.maalFor(8).concat(L.maalFor(9)).every(m => m.opphav === "oms"), "opphav er sett for alle 43 mål; måla etter 8. og 9. trinn er omsette (ordlyden er ikkje kontrollert ordrett mot udir.no)");
  sjekk(/Nokre mål står slik dei er publiserte på udir\.no, andre er omsette til nynorsk frå den offisielle bokmålsomsetjinga\./.test(lp0.kjeldetekst) && /Appen kan berre dokumentere dei delane av måla som kan øvast i ein app\./.test(lp0.kjeldetekst) && !/siterte|ordrett/i.test(lp0.kjeldetekst), "kjeldeteksten seier at nokre mål er omsette og at appen berre kan dokumentere dei delane av måla som kan øvast i ein app");
  lik([lp0.kontroll8.tal === L.maalFor(8).length, lp0.kontroll9.tal === L.maalFor(9).length, lp0.kontroll8.komplett, lp0.kontroll9.komplett, lp0.verifisert8, lp0.verifisert9], [true, true, true, true, true, true], "kontroll8 (10 mål) og kontroll9 (11 mål) er komplette og stemmer med mållistene");
  lik([7, 8, 9, 10].map(t => L.kontrollDato(t)), ["2026-12-15", "2026-12-18", "2026-12-18", "2026-12-15"], "kontrolldato per trinn");
  lik([7, 8, 9, 10].map(t => T.repetisjonTrinn(t)), [[], [7], [7, 8], [7]], "repetisjonTrinn: 8. trinn viser 7. trinn, 9. trinn viser 7. og 8. trinn, 10. trinn er uendra (berre 7. trinn)");
  for (const t of TRINN4) { const ids = L.maalFor(t).map(m => m.id), mo = T.maaloppnaaing([], t), S0 = { log: [], days: [], tests: [], trinn: {} }, rap = T.rapportObjekt(S0, { namn: "", trinn: t }, t, D, {});
    lik(mo.maal.map(m => m.id), ids, t + ". trinn: Min kunnskap viser alle " + ids.length + " måla etter trinnet");
    lik(mo.maal.map(m => m.tekst), L.maalFor(t).map(m => m.tekst), t + ". trinn: måltekstane i Min kunnskap er identiske med mållista");
    lik(mo.repetisjon.map(m => m.id), T.repetisjonTrinn(t).flatMap(rt => L.maalFor(rt).map(m => m.id)), t + ". trinn: repetisjon frå " + T.repetisjonTrinn(t).join(" og ") + ". trinn");
    lik(rap.maal.maal.map(m => m.id), ids, t + ". trinn: rapporten viser alle måla etter trinnet"); sjekk(rap.maal.maal.every(m => m.etterTrinn === t) && mo.repetisjon.every(m => m.etterTrinn < t), t + ". trinn: måla er merkte med rett trinn, repetisjon berre frå lågare trinn");
    lik(Object.keys(rap.maal.maal[0]).filter(k => /progresjon|mot/.test(k)), [], t + ". trinn: måloppnåinga har ingen progresjonsfelt");
    const km = Array.from(new Set(Object.values(L.kapittelMaal(t)).flat())); lik(ids.filter(id => km.indexOf(id) < 0), [], t + ". trinn: kvart mål etter trinnet er synleg i minst eitt kapittel (kapittelvising)"); }
  { const kode = {}; for (const f of ["ui.js", "tekst.js", "tilstand.js", "config.js"]) kode[f] = null; if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"), app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
      const src = Object.keys(kode).map(f => fs.readFileSync(path.join(app, "js", f), "utf8")).join("\n");
      lik(L.KOMPETANSEMAAL.filter(m => src.indexOf(m.tekst) >= 0).map(m => m.id), [], "ingen hardkoda måltekstar i ui.js, tekst.js, tilstand.js eller config.js (alt kjem frå mållista)");
      const filer = ["index.html", "README.md"].concat(fs.readdirSync(path.join(app, "js")).map(f => "js/" + f)), alt = filer.map(f => fs.readFileSync(path.join(app, f), "utf8")).join("\n");
      lik((alt.match(/P0[89]-\d\d|progresjonsmål|progresjonsmaal|appens eiga tolking|Progresjon mot/gi) || []), [], "ingen «P08», «P09», «progresjonsmål» eller «appens eiga tolking» i appfilene, index.html eller README"); } else R.ikkje("V9.2-B: statisk søk etter P08/P09 (krev Node)"); }
  { const tekstar = []; TRINN4.forEach(t => { tekstar.push(X.omAppenTekst(t)); }); tekstar.push(X.vilkaarSomTekst(C.JURIDISK, lp0), X.VILKAAR_KORT, X.NOTICE, JSON.stringify(X.regelbok()), JSON.stringify(L.STOTTE_KAPITTEL89), JSON.stringify(L.KOPLING.map(k => [k.tema, k.grunngjeving, k.kommentar])), JSON.stringify(L.OPPHAV_MERKNAD));
    lik((tekstar.join("\n").match(/P0[89]-\d\d|progresjonsmål|appens eiga tolking|Progresjon mot/gi) || []), [], "ingen tekst i Om appen, vilkår, NOTICE, regelbok, støttetekstar eller kopling nemner P08, P09, progresjonsmål eller appens eiga tolking"); }
  lik(JSON.stringify(X.omAppen(7).find(s => s.id === "laereplan")).match(/10\. trinn/g), null, "Om appen for 7. trinn nemner ikkje 10. trinn i læreplandelen");
  for (const t of [8, 9]) { const om = X.omAppenTekst(t); sjekk(L.maalFor(t).every(m => om.indexOf(m.tekst) >= 0) && om.indexOf("Ordlyden er ikkje kontrollert ordrett mot udir.no.") >= 0 && om.indexOf(lp0.kjeldetekst) >= 0 && om.indexOf(L.kontrollDato(t)) >= 0, t + ". trinn: Om appen listar alle måla, kjeldeteksten, kontrolldatoen og at ordlyden ikkje er kontrollert ordrett mot udir.no"); sjekk(!/Dekte progresjonsmål/.test(om) && /Dekte kompetansemål/.test(om), t + ". trinn: kapitteldelen seier «Dekte kompetansemål»"); }
  sjekk(X.omAppenTekst(10).indexOf(lp0.trinnstruktur) >= 0 && /43 mål/.test(lp0.trinnstruktur), "Om appen for 10. trinn har trinnstrukturteksten med 43 mål");
  gruppe("V9.2-B2 dekning: kvart mål har minst éin direkte type i poolen på trinnet");
  for (const m of L.KOMPETANSEMAAL) { const k = L.KOPLING.find(x => x.id === m.id), pool = new Set(L.oppgavetyparFor(m.etterTrinn));
    sjekk(!!k && k.oppgavetypar.some(t => t.vekt === DIR && pool.has(t.id) && !!M.TYPE[t.id]), m.id + ": minst éin direkte type i poolen på målet sitt trinn og i TYPE"); }
  lik(L.KOPLING.filter(k => k.vurderbar !== "nei" && !k.oppgavetypar.some(t => t.vekt === DIR)).map(k => k.id), [], "ingen mål er «dekt» utan minst éin direkte type");
  lik(L.koplingTrinn(8).concat(L.koplingTrinn(9)).filter(k => /forklare|argumentere|presentere|skildre|kommunisere|utforske/.test(L.maalAv(k.id).tekst) && k.vurderbar === "ja").map(k => k.id), [], "mål om å forklare, argumentere, presentere, skildre eller utforske er aldri «ja» (berre delvis vurderbare i ein app)");
  sjekk(L.KOPLING.filter(k => k.vurderbar === "delvis").every(k => /kan ikkje dokumenterast|kan berre delvis dokumenterast|blir berre|førebels/.test(k.grunngjeving) || ER_A4(k.id)), "«delvis» har ærleg grunngjeving om kva som ikkje kan dokumenterast (8. og 9. trinn)");
  for (const t of [8, 9]) { const tx = L.STOTTE_KAPITTEL89[t], km = L.kapittelMaal(t);
    lik(L.kapittelFor(t).filter(c => !tx[c.id]).map(c => c.id), [], t + ". trinn: støtteteksten finst for kvart synleg kapittel");
    lik(Object.keys(tx).filter(c => /10\. trinn/.test(tx[c])), [], t + ". trinn: støttetekstane nemner ikkje 10. trinn");
    lik(Object.keys(tx).filter(c => (/kopla til ([^.]*)\./.exec(tx[c]) || [, ""])[1].match(/M\d\d-\d\d/g) && (/kopla til ([^.]*)\./.exec(tx[c])[1].match(/M\d\d-\d\d/g)).some(id => !(km[c] || []).includes(id))), [], t + ". trinn: «kopla til Mxx-yy» i støtteteksten stemmer med kapittelMaal"); }
  lik([L.stotteTekst(7, "v1"), L.stotteTekst(10, "v1")], [L.STOTTE_KAPITTEL.v1, L.STOTTE_KAPITTEL.v1], "støttetekstane for 7. og 10. trinn er uendra");
  sjekk(!/ikkje eigne mål etter 10\. trinn/.test(L.stotteTekst(8, "v1") + L.stotteTekst(9, "v1") + L.stotteTekst(9, "v2") + L.stotteTekst(9, "v3")), "8. og 9. trinn: støttetekstane seier ikkje at geometri, formlikskap og volum ikkje er eigne mål (det er usant for 9. trinn)");
  for (const t of [8, 9]) sjekk(L.oppgavetyparFor(t).every(id => L.koplingEllerTidlegare(id, t).length > 0 || L.stotteFor(id, t)), t + ". trinn: kvar type har kopling (til mål etter trinnet eller tidlegare) eller grunngjeving som støtteferdigheit");
  lik(L.koplingEllerTidlegare("1.1", 9).map(x => x.maal), ["M07-03"], "koplingEllerTidlegare: typar frå 7. trinn utan mål etter 9. trinn får målet etter 7. trinn");
  lik([L.koplingEllerTidlegare("1.1", 10), L.koplingEllerTidlegare("p.stat.sentral", 7)].map(x => JSON.stringify(x)), [JSON.stringify(L.koplingFor("1.1", 10)), JSON.stringify(L.koplingFor("p.stat.sentral", 7))], "koplingEllerTidlegare er uendra for 7. og 10. trinn");
  for (const t of [8, 9]) { const kl = T.anbefalingar(L.oppgavetyparFor(t).slice(0, 30).flatMap((g, i) => [0, 1, 2].map(j => ({ t: Date.UTC(2026, 11, 1 + j, 10, i), g, c: L.kapittelAv(g), r: j === 2 ? 0 : 1, fmt: "mc", k: t }))), t, D, 8); sjekk(kl.length > 0 && kl.every(a => /^Kompetansemål: .* \(M\d\d-\d\d\)$/.test(a.laereplan) || a.laereplan.length > 20) && kl.every(a => !/rogresjon/.test(a.laereplan)), t + ". trinn: anbefalingane viser kompetansemål (eller støttetekst), aldri progresjonsmål"); }
  { const { tom } = { tom: T.anbefalingar([], 8, D, 5) }; sjekk(Array.isArray(tom), "anbefalingar utan logg gir ei liste"); }
  gruppe("V9.2-B3 datavern: ukjende mål-ID-ar frå køyring A blir fjerna utan tap");
  { const reg = { v: 1, mv: L.MAALVERSJON, status: { "P08-01": 3, "P09-03": 2, "M07-03": 2, "M10-05": 3, h1: 2 }, utforska: { h1: true }, hol: { "1.1": false }, meldingarVist: 2, stille: false };
    const r1 = T.reinsMilepael(klon(reg)); lik(r1.status, { "M07-03": 2, "M10-05": 3, h1: 2 }, "reinsMilepael fjernar P-ID-ar og beheld alle andre statusar"); lik([r1.utforska, r1.hol, r1.meldingarVist, r1.mv, r1.stille], [reg.utforska, reg.hol, 2, L.MAALVERSJON, false], "reinsMilepael endrar ingen andre felt");
    lik(T.reinsMilepael(klon(r1)), r1, "reinsMilepael er idempotent"); lik(L.MAALVERSJON, 2, "MAALVERSJON er uendra (2)"); lik(Object.keys(T.fjernPMaal({ "P08-01": 1, "P1-01": 2, "M08-01": 3, p08: 4 })).sort(), ["M08-01", "P1-01", "p08"], "fjernPMaal fjernar berre nøkkelen på forma P + to siffer + bindestrek + to siffer"); }
  { const tom = () => T.tomTrinnTilstand(), log = [{ t: 1765000000000, g: "1.1", c: "h1", r: 2, fmt: "mc", k: 8, v: "A" }, { t: 1765000060000, g: "p.pot.rot", c: "h4", r: 0, fmt: "ft", k: 8 }, { t: 1765000120000, g: "1.1", c: "h1", r: 2, fmt: "mc", k: 9 }];
    const A13 = { schema: 13, log, days: [], tests: [], rev: 2, theme: "dark", fs: 1.15, vis: T.STANDARD_VIS, feilFro: [], trinn: { 7: tom(), 8: Object.assign(tom(), { days: ["2026-12-01", "2026-12-02"], vanske: "C", feilSkjult: { "p.pot.rot": 3 } }), 9: tom(), 10: tom() } };
    A13.trinn["8"].milepael = { v: 1, mv: L.MAALVERSJON, status: { "P08-01": 3, "P08-06": 2, "M07-03": 2, h1: 2 }, utforska: { h1: true }, hol: {}, meldingarVist: 1, stille: false }; A13.trinn["9"].milepael = { v: 1, mv: L.MAALVERSJON, status: { "P09-09": 4, h3: 3 }, utforska: {}, hol: {}, meldingarVist: 0, stille: false };
    const S = T.migrerV7(klon(A13)); lik(S.trinn["8"].milepael.status, { "M07-03": 2, h1: 2 }, "A-tilstand (schema 13): P-ID-ar er fjerna frå 8. trinn"); lik(S.trinn["9"].milepael.status, { h3: 3 }, "A-tilstand (schema 13): P-ID-ar er fjerna frå 9. trinn");
    lik([JSON.stringify(S.log), S.trinn["8"].days, S.trinn["8"].vanske, S.trinn["8"].feilSkjult, S.trinn["8"].milepael.utforska, S.trinn["8"].milepael.meldingarVist], [JSON.stringify(log), ["2026-12-01", "2026-12-02"], "C", { "p.pot.rot": 3 }, { h1: true }, 1], "A-tilstand: logg, dagar, vanskegrad, feil og milepælsfelt er uendra"); lik(T.migrerV7(klon(S)), S, "A-tilstand: migreringa er idempotent"); lik(S.schema, 13, "A-tilstand: schema 13 er uendra");
    const lg = mockLager(); T.fullforVelkomst(lg, { namn: "", trinn: 8 }, D); lg.setItem(T.NOKKEL, JSON.stringify(A13)); const lest = T.lastV7(lg); lik([lest.trinn["8"].milepael.status, lest.schema], [{ "M07-03": 2, h1: 2 }, 13], "A-tilstand lesen frå lageret (lastV7): P-ID-ar er fjerna, schema 13");
    const kopi = JSON.stringify({ app: "matte", v: 14, dato: D, data: A13, profil: { namn: "", trinn: 8, velkomstFerdig: true } }), k = T.lesKopi(kopi); sjekk(k.ok && k.data.schema === 13, "A-kopi (format 14) blir lesen");
    lik([k.data.trinn["8"].milepael.status, k.data.trinn["9"].milepael.status, JSON.stringify(k.data.log), k.data.trinn["8"].days, k.data.trinn["8"].vanske], [{ "M07-03": 2, h1: 2 }, { h3: 3 }, JSON.stringify(log), ["2026-12-01", "2026-12-02"], "C"], "A-kopi (format 14): P-ID-ar er fjerna, ingen tap av logg, dagar eller vanskegrad");
    const lg2 = mockLager(); T.fullforVelkomst(lg2, { namn: "", trinn: 10 }, D); const b = T.brukKopi(lg2, k, D, false); sjekk(b.ok, "A-kopi blir brukt"); const S2 = T.lastV7(lg2); lik([S2.trinn["8"].milepael.status, JSON.stringify(S2.log)], [{ "M07-03": 2, h1: 2 }, JSON.stringify(log)], "A-kopi brukt: lagra tilstand har ingen P-ID-ar og same logg"); }
  gruppe("V9.2-A2 eksisterande framgang på 7. og 10. trinn er uendra (regresjon mot v9.1)");
  if (node && new Date(2026, 11, 1).getTimezoneOffset() === -60) lik(medV91Pool(() => regresjonUtdata(T, L, M.h32)), REGR_V91, "måloppnåing, Mine feil, anbefalingar, Min kunnskap, rapport, kapittel, pool og kopling for 7. og 10. trinn gir same utdata som uendra v9.1 (hash; køyrt med v9.1-poolen utan NYE_B)");
  gruppe("V9.2-B4 uavhengig fasit for dei 16 nye typane (1 000 frø per type og trinn i v92; redusert utval her)");
  { const nB = opts.full ? 1000 : node ? 40 : 10, avvik = [], tomme = []; let oppg = 0;
    for (const id of NYE_B) { const tr0 = L.TRINNKART[id].fraTrinn; for (const t of [8, 9, 10].filter(x => x >= tr0)) for (let i = 0; i < nB; i++) { const o = M.lag(id, (i * 2246822519 + 31 * t) >>> 0, t); if (!o) { tomme.push(t + "/" + id + "/" + i); continue; } oppg++; const r = kontrollB(id, o); if (r && avvik.length < 8) avvik.push(t + "/" + id + "/" + i + ": " + r); } }
    lik(tomme.slice(0, 5), [], "alle 16 nye typar gir oppgåve for alle frø på kvart trinn dei finst på");
    lik(avvik, [], "uavhengig fasit: 0 avvik for dei 16 nye typane (" + oppg + " oppgåver; " + nB + " frø per type og trinn)");
    R.maal("V9.2-B4 uavhengig fasit for nye typar: " + oppg + " oppgåver (" + nB + " frø per type og trinn), " + avvik.length + " avvik"); }
  gruppe("V9.2-B2 rettingar frå fagleg gjennomgang (talgrunnlag, språk og forklaringar i nye typar)");
  { const nR = opts.full ? 1000 : node ? 300 : 60, uheil = [], dublett = [], spraak = [], tabell2 = [], firkant = [];
    const reint = t => String(t || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    for (let i = 0; i < nR; i++) { const f = (i * 2246822519 + 7) >>> 0;
      const m = M.lag("n.stat.misvisande", f, 9), mm = m && /spurde (\d+) personar .* fann at (\d+) %/.exec(m.sporsmal); if (mm && (+mm[1]) * (+mm[2]) % 100 !== 0) uheil.push(f + ": " + mm[1] + " personar, " + mm[2] + " %");
      const p = M.lag("n.tal.primbrok", f, 8); if (p && /(\d+\/\d+) = \1(?!\d)/.test(p.metode)) dublett.push(f);
      for (const id of ["n.alg.figurmonster", "n.alg.figuruttrykk"]) { const o = M.lag(id, f, 8); if (o && /\bHusk\b|\b1 stipla brikker\b/.test([o.hint, o.metode, o.sporsmal].join(" "))) spraak.push(id + "/" + f); }
      const r = M.lag("n.funk.rep", f, 8); if (r && r.uttrykk && /^x 2 4 6 8 /.test(reint(r.uttrykk)) && !/Når x aukar med 2/.test(r.metode)) tabell2.push(f);
      const q = M.lag("n.geo.figureigenskap", f, 9); if (q && /^Ein firkant har desse eigenskapane\./.test(q.sporsmal) && !/Kva firkant er det\? Vel det mest presise namnet\.$/.test(q.sporsmal)) firkant.push(f); }
    lik(uheil, [], "n.stat.misvisande: talet på spurde personar gir alltid heile personar for prosenten (" + nR + " frø)");
    lik(dublett, [], "n.tal.primbrok: forklaringa skriv ikkje «A = A» når brøken ikkje kan forkortast (" + nR + " frø)");
    lik(spraak, [], "n.alg.figurmonster og n.alg.figuruttrykk: nynorsk «Hugs» og «1 stipla brikke» (" + nR + " frø)");
    lik(tabell2, [], "n.funk.rep: forklaringa tek omsyn til at x aukar med 2 i tabellen (" + nR + " frø)");
    lik(firkant, [], "n.geo.figureigenskap: spørsmålet ber om det mest presise namnet (" + nR + " frø)"); }
  { const kf = L.oppgavetyparFor(10).filter(id => !T.erKladdtype(10, id)), avvik = kf.filter(id => { const v = M.vanskeForType(10, id, "B"); return v !== null && v !== "B"; }).sort();
    lik(avvik, ["14.5", "p.geo.volum"], "10. trinn, vald vanskegrad B: berre 14.5 og p.geo.volum (kapittel v3, fallback) blir laga på ei anna vanskegrad (C); alle andre kladdfrie typar på B blir laga på B (grunnlag for e2e AK16)"); }
  { const o = M.lag("n.geo.trekantulik", 11, 9); const feil = Object.assign({}, o, { svar: "Nei, dei to korte sidene er ikkje til saman lengre enn den lengste", fasit: "7" }), o2 = M.lag("n.alg.figurmonster", 5, 8), f2 = Object.assign({}, o2, { fasit: String(+o2.fasit + 1) });
    sjekk(UAVH_B["n.alg.figurmonster"](o2) === null && UAVH_B["n.alg.figurmonster"](f2) !== null, "kontrollen avviser eit feil tal-svar (mutasjonstest: fasit + 1)");
    let tr = 0; for (let i = 1; i < 60; i++) { const a = M.lag("n.geo.trekantulik", i, 9); if (!a) continue; const snudd = Object.assign({}, a, { svar: /^Ja,/.test(a.svar) ? "Nei, dei to korte sidene er ikkje til saman lengre enn den lengste" : "Ja, dei to korte sidene er til saman lengre enn den lengste", fasit: a.fasit }); if (/Kan dei lage ein trekant/.test(a.sporsmal) && UAVH_B["n.geo.trekantulik"](snudd) !== null) tr++; }
    sjekk(tr > 5, "kontrollen avviser snudd fleirvalssvar (mutasjonstest, " + tr + " av ulikheitsoppgåvene)"); }
  { const kl = [], fri = []; for (const id of NYE_B) (T.erKladdtype(L.TRINNKART[id].fraTrinn, id) ? kl : fri).push(id);
    lik(fri.sort(), ["n.funk.lineartilbod", "n.geo.figureigenskap", "n.geo.kongruens", "n.geo.trekantulik", "n.reg.eigenskap", "n.reg.hovud", "n.stat.misvisande", "n.stat.synspunkt"].sort(), "kladdfrie nye typar (med vanskegrad og i Sveip)"); lik(kl.length, 8, "8 av dei nye typane krev kladd og står berre i Øv meir"); }
  { const feil = []; for (const id of NYE_B) for (const t of [L.TRINNKART[id].fraTrinn, 10]) { if (T.erKladdtype(t, id)) { if (!M.VANSKE_UTEKNE[t][id]) feil.push(t + "/" + id + ": manglar grunngjeving i VANSKE_UTEKNE"); } else if (!M.harVanske(t, id)) feil.push(t + "/" + id + ": verken kladdtype eller på vanskegrad"); }
    lik(feil, [], "kvar ny type er kladdfri med vanskegrad eller kladdtype med grunngjeving, på alle trinn typen finst"); }
  { const feil = []; for (const id of NYE_B) { const fig = []; for (let i = 0; i < 40; i++) { const o = M.lag(id, i * 977 + 5, 10); if (o && o.figur) fig.push(o.figur); }
      fig.forEach(f => { if (!/role="img"/.test(f) || !/aria-label="[^"]{20,}"/.test(f)) feil.push(id + ": figur utan role=img og aria-label"); if (/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(f)) feil.push(id + ": fast farge i SVG (bruk temafargar)"); }); }
    lik(Array.from(new Set(feil)).slice(0, 5), [], "figurane for dei nye typane har role=img, aria-label og temafargar"); }
  gruppe("V9.2-C generatorar for 8. og 9. trinn (" + N + " frø per type)");
  { const nullar = [], nan = [], avvist = [], teikn = [];
    for (const t of [8, 9]) for (const id of L.oppgavetyparFor(t)) { let nn = 0; for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 2246822519 + 101) >>> 0, t); if (!o) { nn++; continue; } o.typeId = id;
      if (/NaN|undefined|Infinity/.test(String(o.sporsmal) + o.uttrykk + o.svar + o.metode)) { nan.push(t + "/" + id); break; }
      if (!o.delsporsmal && !KJ.rett(o.retting, Array.isArray(o.fasit) || typeof o.fasit === "number" ? o.fasit : String(o.fasit)).ok) { avvist.push(t + "/" + id + ": " + o.fasit); break; }
      if (o.delsporsmal && !M.validerSamansett(o)) { avvist.push(t + "/" + id + ": samansett"); break; }
      if (o.trinn !== t) { teikn.push(t + "/" + id + ": feil trinn"); break; } }
      if (nn > 0) nullar.push(t + "/" + id + ": " + nn + " av " + N + " utan oppgåve"); }
    lik(nullar.slice(0, 5), [], "alle typar gir oppgåve for alle frø på 8. og 9. trinn"); lik(nan.slice(0, 5), [], "ingen NaN, undefined eller Infinity"); lik(avvist.slice(0, 5), [], "retteverket godkjenner fasiten (og samansette er gyldige)"); lik(teikn, [], "oppgåva er merkt med trinnet ho vart laga på"); }
  { /* Endra variantar: 8. trinn bruker trinnvariantane (GEN7 med PARAM8) for alle typar frå 7. trinn. Dei blir kontrollerte med den uavhengige 7.-trinnskontrollen (UAVH7), minst 1 000 frø per type.
       9. trinn og typane som startar på 8. trinn bruker same generatorar som 10. trinn (ikkje endra, berre nye frørom). Dei får uavhengig aritmetikkontroll, retteverk, kladdkontroll (D) og dei generelle testane for 10. trinn. */
    const feil = [], ikkjeDekt = []; let par = 0, oppg = 0;
    for (const id of L.oppgavetyparFor(7)) { if (!UAVH7.S[id]) { ikkjeDekt.push(id); continue; } par++; for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 2246822519 + 101) >>> 0, 8); if (!o) { feil.push("8/" + id + ": null"); break; } oppg++; const r = UAVH7.kontroller(id, o); if (r) { feil.push("8/" + id + ": " + r); break; } } }
    lik(ikkjeDekt, [], "kvar type frå 7. trinn har uavhengig reknefunksjon (8. trinn)"); lik(feil.slice(0, 6), [], "8. trinn: uavhengig fasit stemmer for alle " + par + " typar frå 7. trinn (trinnvariantane med PARAM8), " + N + " frø per type");
    const avvik = []; let kontr = 0; const verb = /^(Rekn ut|Bruk reknerekkjefølgja|Legg saman|Trekk frå|Gong saman|Del)/;
    for (const t of [8, 9]) for (const id of L.oppgavetyparFor(t)) for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 2246822519 + 55) >>> 0, t); if (!o || !verb.test(o.sporsmal) || Array.isArray(o.fasit) || /<span|<sup/.test(o.uttrykk)) continue; const v = uavhengigVerdi(o.uttrykk); if (v == null) continue; kontr++; if (Math.abs(v - tilTal(o.fasit)) > 1e-9 * Math.max(1, Math.abs(v))) { avvik.push(t + "/" + id + ": " + o.uttrykk + " ≠ " + o.fasit); break; } }
    lik(avvik.slice(0, 4), [], "8. og 9. trinn: uavhengig aritmetikk stemmer med fasit (" + kontr + " oppgåver)"); sjekk(kontr >= (node ? 200 : 20), "minst " + (node ? 200 : 20) + " aritmetiske oppgåver kontrollerte uavhengig på 8. og 9. trinn (" + kontr + ")");
    R.maal("V9.2 uavhengig fasit: 8. trinn " + par + " typar frå 7. trinn × " + N + " frø (" + oppg + " oppgåver, 0 avvik), aritmetikk 8./9. trinn " + kontr + " oppgåver; generatorar for 9. trinn og typar frå 8. trinn er uendra frå 10. trinn og dekte av retteverk, kladdkontroll og testane for 10. trinn"); }
  { const ids = Object.keys(PARAM8); sjekk(ids.length >= 10 && ids.every(id => PARAM7[id] && L.oppgavetyparFor(8).indexOf(id) >= 0 && M.harTrinnvariant(id)), "PARAM8: " + ids.length + " typar med vidare talområde, alle har PARAM7 og trinnvariant");
    sjekk(ids.every(id => Object.keys(PARAM8[id]).every(k => k in PARAM7[id])), "PARAM8 endrar berre felt som finst i PARAM7");
    const trekk = (id, t) => { let s = ""; for (let i = 0; i < 300; i++) { const o = M.lag(id, i * 7919 + 3, t); if (o) s += " " + String(o.sporsmal + " " + o.uttrykk).replace(/<[^>]+>/g, " "); } return (s.match(/\d+/g) || []).map(Number); };
    const maks = id => [trekk(id, 7), trekk(id, 8)].map(a => Math.max.apply(null, a)); const m54 = maks("5.4"), m53 = maks("5.3"); sjekk(m54[1] > m54[0] || m53[1] > m53[0], "8. trinn bruker større talområde enn 7. trinn der PARAM8 seier det (5.4: " + m54.join(" mot ") + ", 5.3: " + m53.join(" mot ") + ")");
    lik(PARAM7["5.4"].pris, [3, 250], "PARAM7 er uendra (5.4)"); }
  { const ulik = []; for (const id of L.oppgavetyparFor(7).slice(0, 25)) { let same = 0; for (let i = 1; i <= 20; i++) { const a = M.lag(id, i, 7), b = M.lag(id, i, 8); if (a && b && a.sporsmal === b.sporsmal && a.uttrykk === b.uttrykk) same++; } if (same > 10) ulik.push(id + ": " + same + " av 20 like"); } lik(ulik, [], "same frø gir (nesten alltid) ulike oppgåver på 7. og 8. trinn"); }
  { const fag = [], FAG8 = /vekstfaktor|kvadratsetning|konjugat|eksponentialfunksjon|andregradsfunksjon|likningssett|standardform|kubikkrot|annuitet|serielån/i, feil = []; for (const id of L.oppgavetyparFor(8).filter(x => !M.TYPE[x].samansett)) for (let i = 0; i < Math.min(N, 40); i++) { const o = M.lag(id, i * 69069 + 5, 8); if (!o) continue; const tekst = UAVH7.rein([o.sporsmal].concat((o.delsporsmal || []).map(d => d.sporsmal)).join(" ")); if (FAG8.test(tekst) && fag.length < 5) fag.push(id + ": " + tekst.slice(0, 70)); if (/\b(ikke|hva|hvor|hvordan|hvis|jeg|mye|noen|regn ut)\b/i.test(tekst) && feil.length < 5) feil.push(id + ": " + tekst.slice(0, 60)); }
    lik(fag, [], "8. trinn: ingen faguttrykk frå 9. og 10. trinn i oppgåveteksten"); lik(feil, [], "8. og 9. trinn: ingen typiske bokmålsord"); }

  gruppe("V9.2-D vanskegrad, Sveip og Øv meir på 8. og 9. trinn");
  for (const t of [8, 9]) {
    const kl = T.kladdtyparFor(t), fri = L.oppgavetyparFor(t).filter(id => M.harVanske(t, id));
    lik(kl.length + fri.length, L.oppgavetyparFor(t).length, t + ". trinn: kvar type er kladdfri (med vanskegrad) eller kladdtype (" + fri.length + " + " + kl.length + ")");
    lik(kl.filter(id => !M.VANSKE_UTEKNE[t][id]), [], t + ". trinn: kvar kladdtype har grunngjeving i VANSKE_UTEKNE");
    lik(Object.keys(M.VANSKE_UTEKNE[t]).filter(id => M.harVanske(t, id) || L.oppgavetyparFor(t).indexOf(id) < 0), [], t + ". trinn: VANSKE_UTEKNE har berre kladdtypar i poolen");
    for (const v of M.VANSKAR) { const pool = T.typePool(t, { vanske: v }); lik(pool.filter(x => T.erKladdtype(t, x.id)).map(x => x.id), [], t + "/" + v + ": Sveip-utvalet har ingen kladdtypar (" + pool.length + " typar)"); sjekk(pool.length >= 12, t + "/" + v + ": minst 12 typar på vanskegrad " + v); }
    const berre = T.typePool(t, { berreKladd: true }).map(x => x.id); lik(berre.sort(), kl.slice().sort(), t + ". trinn: Øv meir «krev kladd» har nøyaktig kladdtypane");
    { const feil = [], KJ2 = KJ; for (const id of kl) { for (let i = 0; i < Math.min(N, 30); i++) { const o = M.lag(id, 1000 + i * 7919, t); if (!o) { feil.push(id + ": ingen oppgåve"); break; } o.typeId = id; if (!(o.metode || (o.steg && o.steg.length))) { feil.push(id + ": manglar løysingsforklaring"); break; } if (o.delsporsmal ? !M.validerSamansett(o) : !KJ2.rett(o.retting, Array.isArray(o.fasit) || typeof o.fasit === "number" ? o.fasit : String(o.fasit)).ok) { feil.push(id + ": fasit"); break; } } }
      lik(feil.slice(0, 5), [], t + ". trinn: kladdtypar gir oppgåver med løysing og godkjend fasit i Øv meir (" + kl.length + " typar)"); }
    { const feil = [], nullar = []; let n = 0; for (const id of fri) for (const v of M.vanskarForType(t, id)) { let nn = 0; for (let i = 0; i < N; i++) { const o = M.lag(id, (i * 2654435761 + 12345) >>> 0, t, v); if (!o) { nn++; continue; } n++; if (o.vanske !== v) { feil.push(t + "/" + id + "/" + v + ": feil vanskegrad"); break; } const g = KF.sjekk(o); if (g) { feil.push(t + "/" + id + "/" + v + ": " + g); break; } } if (nn > N * (1 - C.VANSKE.kart.minDel + 0.10)) nullar.push(t + "/" + id + "/" + v + ": " + nn); }
      lik(feil.slice(0, 5), [], t + ". trinn: alle oppgåver på A, B og C er kladdefrie, uavhengig kontroll (" + n + " oppgåver)"); if (N >= 50) lik(nullar.slice(0, 5), [], t + ". trinn: greina gir oppgåve for minst 85 % av frøa"); }
    { const o = M.lag(fri[0], 5, t), p = M.lag(fri[0], 5, t, undefined), q = M.lag(fri[0], 5, t, null); lik([JSON.stringify(p), JSON.stringify(q)], [JSON.stringify(o), JSON.stringify(o)], t + ". trinn: lag(id, frø, trinn) = lag(…, udefinert) = lag(…, null)"); }
  }
  { const grense = [], fb = []; for (const t of [8, 9]) L.kapittelFor(t).forEach(c => M.VANSKAR.forEach(v => { const n = c.typar.filter(id => !M.TYPE[id].samansett && M.vanskarForType(t, id).indexOf(v) >= 0).length, f = M.VANSKE_FALLBACK[t] && M.VANSKE_FALLBACK[t][c.id] && M.VANSKE_FALLBACK[t][c.id][v]; if (n >= 3 ? !!f : !f || !/Næraste vanskegrad/.test(f)) fb.push(t + "/" + c.id + "/" + v + ": " + n); }));
    lik(fb, [], "fallback for kapittel med færre enn 3 typar på ei vanskegrad er lista med grunngjeving, og berre då (8. og 9. trinn)"); }
  lik([h(M.VANSKEKART[7]), h(Object.fromEntries(Object.entries(M.VANSKEKART[10]).filter(([k]) => NYE_B.indexOf(k) < 0)))], [REF_V91.vanskekart7, REF_V91.vanskekart10], "VANSKEKART for 7. trinn og for v9.1-typane på 10. trinn (utan NYE_B) er identiske med v9.1");
  { const tal = (t, utan) => { const ids = L.oppgavetyparFor(t).filter(id => !utan || NYE_B.indexOf(id) < 0), k = {}; M.VANSKAR.forEach(v => { k[v] = ids.filter(id => M.vanskarForType(t, id).indexOf(v) >= 0).length; }); return { typar: ids.length, A: k.A, B: k.B, C: k.C, kladdfri: ids.filter(id => M.harVanske(t, id)).length, kladd: ids.filter(id => T.erKladdtype(t, id)).length }; };
    lik([tal(7, true), tal(10, true)], [REF_V91.tal[7], REF_V91.tal[10]], "tal på typar per trinn og vanskegrad for 7. og 10. trinn er uendra frå v9.1 (10. trinn utan NYE_B)"); R.maal("V9.2 typar per trinn og vanskegrad: " + JSON.stringify({ 7: tal(7), 8: tal(8), 9: tal(9), 10: tal(10) })); }
  { const rng = lagRng(99); for (const t of [8, 9]) for (const v of M.VANSKAR) { const uniq = new Set(); let ut = 0; for (let i = 0; i < (node ? 60 : 10); i++) { const x = T.velType([], { trinn: t, rng, vanske: v }); if (!x) continue; uniq.add(x.id); if (!M.vanskeForType(t, x.id, v)) ut++; } sjekk(ut === 0 && uniq.size >= 5, t + ". trinn " + v + ": velType vel berre typar på vanskegrada (" + uniq.size + " ulike)"); } }

  gruppe("V9.2-E tilstand, migrering og trinnbyte med fire trinn");
  { lik([T.gyldigK(7), T.gyldigK(8), T.gyldigK(9), T.gyldigK(10), T.gyldigK(6), T.gyldigK(11), T.gyldigK("8"), T.gyldigK(null)], [true, true, true, true, false, false, false, false], "gyldigK godtek berre 7, 8, 9 og 10");
    lik([T.kAv({ k: 8 }), T.kAv({ k: 9 }), T.kAv({ k: 7 }), T.kAv({ k: 10 }), T.kAv({ k: "ukjend" }), T.kAv({}), T.kAv({ k: 11 })], [8, 9, 7, 10, 10, 10, 10], "kAv les 7, 8, 9 og 10; alt anna blir lese som 10");
    lik([T.aktivtTrinn({ trinn: 8 }), T.aktivtTrinn({ trinn: 9 }), T.aktivtTrinn({ trinn: 11 }), T.aktivtTrinn(null)], [8, 9, 10, 10], "aktivtTrinn les 8 og 9 frå profilen"); }
  { const S = T.migrerV7({ schema: 9, log: [{ t: 1, g: "1.1", c: "h1", r: 2, fmt: "mc" }, { t: 2, g: "1.1", c: "h1", r: 2, fmt: "mc", k: 8 }, { t: 3, g: "1.1", c: "h1", r: 2, fmt: "mc", k: 11 }], days: [] }, { trinn: 10 });
    lik(Object.keys(S.trinn), ["7", "8", "9", "10"], "migrering gir tilstand for alle fire trinn"); lik(S.log.map(e => e.k), ["ukjend", 8, "ukjend"], "k = 8 blir bevart; ugyldig k blir «ukjend»"); lik(T.migrerV7(klon(S)), S, "migreringa er idempotent (fire trinn)"); lik(S.schema, 13, "schema 13");
    const S8 = T.migrerV7({ schema: 9, log: [], days: ["2026-11-01"] }, { trinn: 8 }); lik([S8.trinn["8"].days, S8.trinn["10"].days], [["2026-11-01"], []], "gamal tilstand blir lagd på trinnet i profilen (8)"); }
  { const f12 = { schema: 12, log: [{ t: 5, g: "1.1", c: "h1", r: 2, fmt: "mc", k: 10 }, { t: 6, g: "1.1", c: "h1", r: 0, fmt: "mc", k: 7, v: "A" }], days: [], tests: [], rev: 4, trinn: { 7: Object.assign(T.tomTrinnTilstand(), { days: ["2026-12-01"], vanske: "C", sisteTips: ["t001"] }), 10: Object.assign(T.tomTrinnTilstand(), { days: ["2026-12-02"], vanske: "A", feilSkjult: { "1.1": 5 } }) } };
    const S = T.migrerV7(klon(f12)); lik(S.trinn["7"], T.migrerV7(klon(f12)).trinn["7"], "stabil"); lik([S.trinn["7"].days, S.trinn["7"].vanske, S.trinn["7"].sisteTips, S.trinn["10"].days, S.trinn["10"].vanske, S.trinn["10"].feilSkjult], [["2026-12-01"], "C", ["t001"], ["2026-12-02"], "A", { "1.1": 5 }], "v9.1-tilstand: 7. og 10. trinn er uendra etter migrering");
    lik([S.trinn["8"], S.trinn["9"]], [T.tomTrinnTilstand(), T.tomTrinnTilstand()], "nye trinntilstandar for 8. og 9. trinn er tomme"); lik(S.log, f12.log, "loggen er uendra");
    const mellom = klon(S); delete mellom.trinn["9"]; lik(T.migrerV7(mellom).trinn["9"], T.tomTrinnTilstand(), "avbrote migrering (trinn 9 manglar) blir fullført utan tap"); lik(T.migrerV7(mellom).trinn["8"], S.trinn["8"], "avbrote migrering: trinn 8 er uendra"); }
  { const lg = mockLager(), p = { namn: "", trinn: 8, velkomstFerdig: true }; T.fullforVelkomst(lg, { namn: "", trinn: 8 }, D); lik(T.aktivtTrinn(lg), 8, "velkomst: profilen kan stå på 8. trinn"); lik(T.hentProfil(lg).trinn, 8, "profilen har trinn 8");
    const r = T.reinsProfil({ trinn: 9, namn: "A" }); lik(r.trinn, 9, "reinsProfil godtek 9"); lik(T.reinsProfil({ trinn: 11 }).trinn, null, "reinsProfil avviser 11"); const v = T.validerProfil ? T.validerProfil({ trinn: 8 }) : null; sjekk(!v || v.ok !== false, "validering godtek 8. trinn"); }
  { const lg = mockLager(); T.fullforVelkomst(lg, { namn: "Ida", trinn: 10 }, D); let S = T.lagreV7(lg, T.migrerV7({ schema: 12, log: [], trinn: {} }, { trinn: 10 })).S;
    const mk = (tr, i) => { const o = M.lag(L.oppgavetyparFor(tr)[i % L.oppgavetyparFor(tr).length], 100 + i, tr); o.typeId = o.id; return o; };
    const skild = {}; TRINN4.forEach(tr => { const k = T.nyttKort(mk(tr, 3), "mc", null, tr); skild[tr] = T.kortSkildring(k); sjekk(skild[tr] && skild[tr].k === tr, tr + ". trinn: kortSkildring bevarer trinnet"); });
    const logg0 = []; TRINN4.forEach(tr => { for (let i = 0; i < 6; i++) { const e = { t: Date.UTC(2026, 11, 1 + tr, 10, i), g: L.oppgavetyparFor(tr)[i], c: L.kapittelAv(L.oppgavetyparFor(tr)[i]), r: i % 3 === 0 ? 0 : 2, fmt: "mc", k: tr }; logg0.push(e); } });
    S = Object.assign({}, S, { log: logg0 }); S = T.lagreV7(lg, S).S; const f0 = JSON.stringify(S.log);
    // 7 → 8 → 9 → 10 → 7 med pågåande oppgåve (parkert) på kvart trinn
    const ruter = [[10, 7], [7, 8], [8, 9], [9, 10], [10, 7]]; let rekkje = [];
    for (const [fra, til] of ruter) { const r = T.byttTrinn(lg, S, til, skild[fra], D); sjekk(r.endra && r.fra === fra && r.til === til, "byte " + fra + " → " + til); S = r.S; rekkje.push(r.parkert); lik(T.aktivtTrinn(lg), til, "profilen står på " + til + " etter byte"); }
    lik(rekkje[4] && rekkje[4].g, skild[7].g, "byte 10 → 7: parkert oppgåve frå 7. trinn kjem tilbake"); sjekk(rekkje[0] === null && rekkje[1] === null && rekkje[2] === null && rekkje[3] && rekkje[3].g === skild[10].g, "første gong på 7., 8. og 9. trinn: ingen parkert oppgåve; 9 → 10 tek opp att oppgåva som vart parkert på 10. trinn");
    lik(JSON.stringify(S.log), f0, "fem trinnbyte: alle loggpostar uendra"); lik(TRINN4.map(tr => S.trinn[String(tr)].parkert && S.trinn[String(tr)].parkert.k), [null, 8, 9, 10], "parkert oppgåve ligg att på 8., 9. og 10. trinn (forlaten sist); aktivt trinn 7 har ingen");
    // minst 50 tilfeldige trinnbyte
    const rng = lagRng(4242); let fra = T.aktivtTrinn(lg), tap = 0, byte = 0; const dagar0 = JSON.stringify(TRINN4.map(tr => S.trinn[String(tr)].days)), v0 = JSON.stringify(TRINN4.map(tr => S.trinn[String(tr)].vanske));
    for (let i = 0; i < 60; i++) { const til = TRINN4[Math.floor(rng() * 4)]; const r = T.byttTrinn(lg, S, til, rng() < 0.5 ? skild[fra] : null, D); if (til === fra) { if (r.endra) tap++; continue; } if (!r.endra || r.fra !== fra || r.til !== til) tap++; else byte++; S = r.S || S; fra = T.aktivtTrinn(lg); if (JSON.stringify(S.log) !== f0) tap++; }
    sjekk(byte >= 40 && tap === 0, "60 tilfeldige trinnbyte (" + byte + " reelle): ingen tap, loggen uendra, profilen følgjer trinnet");
    lik([JSON.stringify(TRINN4.map(tr => S.trinn[String(tr)].days)), JSON.stringify(TRINN4.map(tr => S.trinn[String(tr)].vanske))], [dagar0, v0], "dagar og vanskegrad per trinn er uendra etter tilfeldige byte");
    const lagra = JSON.parse(lg.getItem(T.NOKKEL)); lik(JSON.stringify(lagra.log), f0, "lagra logg er uendra etter alle byte"); lik(lagra.schema, 13, "lagra som schema 13");
    TRINN4.forEach(tr => lik(T.trinnVising(lagra, tr).log.length, 6, tr + ". trinn: visinga har berre dei 6 svara til trinnet"));
    lik(T.byttTrinn(lg, S, 11, null, D).endra, false, "trinn 11 blir avvist"); lik(T.byttTrinn(lg, S, fra, null, D).endra, false, "byte til same trinn gjer ingenting");
    // streak og dagar per trinn
    { const S2 = klon(S); S2.log = []; for (let i = 0; i < 3; i++) S2.log.push({ t: Date.UTC(2026, 11, 10, 9, i), g: "7.1", c: "h5", r: 2, fmt: "mc", k: 8 }); const m = T.migrerV7(S2); lik([m.trinn["8"].days, m.trinn["9"].days, m.trinn["7"].days, m.trinn["10"].days], [["2026-12-10"], [], [], []], "dagar på rad per trinn: tre svar på 8. trinn gir dag berre på 8. trinn"); }
    // sikkerheitskopi
    const kopi = T.lagKopi(lagra, T.hentProfil(lg), { dato: D }), k = T.lesKopi(kopi); sjekk(k.ok && JSON.parse(kopi).v === 14 && k.data.schema === 13 && JSON.stringify(k.data.log) === f0 && TRINN4.every(tr => k.info.svarPerTrinn[tr] === 6), "sikkerheitskopi (format 14): alle fire trinn, loggen og svar per trinn");
    const lg2 = mockLager(); T.fullforVelkomst(lg2, { namn: "", trinn: 10 }, D); const b = T.brukKopi(lg2, k, D, false); sjekk(b.ok, "kopi blir brukt"); const S3 = T.lastV7(lg2); lik(JSON.stringify(S3.log), f0, "tur-retur: loggen er uendra"); lik(TRINN4.map(tr => JSON.stringify(S3.trinn[String(tr)].vanske)), TRINN4.map(tr => JSON.stringify(S.trinn[String(tr)].vanske)), "tur-retur: vanskegrad per trinn uendra");
    // v9.1-kopi (format 13) kan importerast
    const f12 = { schema: 12, log: logg0.filter(e => e.k === 7 || e.k === 10), days: [], tests: [], rev: 3, theme: "dark", fs: 1.15, vis: T.STANDARD_VIS, feilFro: [], trinn: { 7: Object.assign(T.tomTrinnTilstand(), { days: ["2026-12-08"], vanske: "C" }), 10: Object.assign(T.tomTrinnTilstand(), { days: ["2026-12-11"], vanske: "A" }) } };
    const k13 = JSON.stringify({ app: "matte", v: 13, dato: D, data: f12, profil: { namn: "", trinn: 7, velkomstFerdig: true } }), r13 = T.lesKopi(k13);
    sjekk(r13.ok && r13.data.schema === 13 && JSON.stringify(r13.data.log) === JSON.stringify(f12.log) && r13.data.trinn["7"].vanske === "C" && r13.data.trinn["10"].vanske === "A" && r13.data.trinn["7"].days[0] === "2026-12-08" && r13.data.trinn["10"].days[0] === "2026-12-11" && r13.info.svarPerTrinn[8] === 0 && r13.info.svarPerTrinn[9] === 0, "v9.1-kopi (format 13) blir lesen: 7. og 10. trinn uendra, 8. og 9. trinn tomme");
    const lg3 = mockLager(); const b3 = T.brukKopi(lg3, r13, D, false); const S4 = T.lastV7(lg3); sjekk(b3.ok && S4.schema === 13 && TRINN4.every(tr => S4.trinn[String(tr)]) && T.aktivtTrinn(lg3) === 7, "v9.1-kopi blir brukt: schema 13, fire trinn, profil på 7");
    sjekk(!T.lesKopi(JSON.stringify({ app: "matte", v: 15, data: {} })).ok && /nyare versjon/.test(T.lesKopi(JSON.stringify({ app: "matte", v: 15, data: {} })).feil), "kopi frå ein nyare versjon (15) blir avvist med forklaring"); }
  { const S = T.migrerV7({ schema: 12, log: [], trinn: {} }); for (const tr of [8, 9]) { const log = []; L.oppgavetyparFor(tr).slice(0, 40).forEach((g, i) => { for (let j = 0; j < 3; j++) log.push({ t: Date.UTC(2026, 11, 1 + (j % 3), 10, i), g, c: L.kapittelAv(g), r: j === 0 ? 0 : 2, fmt: j ? "ft" : "mc", k: tr, v: "B" }); });
      const V = Object.assign({}, S, { log, trinn: Object.assign({}, S.trinn, { [String(tr)]: Object.assign(T.tomTrinnTilstand(), { days: ["2026-12-01", "2026-12-02", "2026-12-03"] }) }) }); const vis = T.trinnVising(V, tr);
      const mf = T.mineFeil(vis.log, vis.feilSkjult), mfAlle = Object.keys(mf.grupper).reduce((a, k) => a.concat(mf.grupper[k]), []).concat(mf.sit); sjekk(mfAlle.length > 0 && mfAlle.every(x => L.oppgavetyparFor(tr).indexOf(x.typeId) >= 0), tr + ". trinn: Mine feil har berre typar i poolen (" + mfAlle.length + ")");
      const an = T.anbefalingar(vis.log, tr, D, 5); sjekk(an.length > 0 && an.length <= 5 && an.every(a => L.oppgavetyparFor(tr).indexOf(a.typeId) >= 0), tr + ". trinn: anbefalingar er innanfor poolen (" + an.length + ")"); sjekk(an.every(a => /^Kompetansemål: /.test(a.laereplan) || a.laereplan.length > 20), tr + ". trinn: anbefalingar har læreplanforklaring (kompetansemål eller støttetekst)");
      const kj = T.kunnskap(V, tr, D); sjekk(kj && kj.mengd.svar === log.length, tr + ". trinn: Min kunnskap tel " + log.length + " svar"); const rap = T.rapportObjekt(V, { namn: "Kari", trinn: tr }, tr, D, { medNamn: true, namn: "Kari" }); lik([rap.forside.trinn, rap.forside.tittel], [tr, "Mattesveip – Status i matematikk, " + tr + ". trinn"], tr + ". trinn: rapportforside har trinnet");
      sjekk(rap.maal.maal.length === L.maalFor(tr).length && rap.maal.maal.every(m => m.etterTrinn === tr) && rap.maal.repetisjon.length === T.repetisjonTrinn(tr).reduce((a, rt) => a + L.maalFor(rt).length, 0) && rap.kapittel.length === L.kapittelFor(tr).length, tr + ". trinn: rapporten har " + L.maalFor(tr).length + " kompetansemål, " + rap.maal.repetisjon.length + " repetisjonsmål og " + L.kapittelFor(tr).length + " kapittel");
      const mp = T.milepaelKandidatar(vis.log, T.reinsMilepael ? T.reinsMilepael({}) : { status: {}, utforska: {}, hol: {} }, tr); sjekk(Array.isArray(mp), tr + ". trinn: milepælar fungerer (" + mp.length + " kandidatar)"); } }
  { const S = { log: [], days: [], tests: [] }, lik2 = (a, b, m) => lik(a, b, m); for (const tr of [8, 9]) { const kap = new Set(L.kapittelFor(tr).map(c => c.id)); let feil = 0; const tipsBank = X.tipsFor(tr); for (const id of L.oppgavetyparFor(tr)) for (let n = 0; n < 4; n++) { const t = T.velTips(X.TIPSBANK, { trinn: tr, kortSidanTips: 99, siste: [], typeId: id, kapittel: L.kapittelAv(id), logg: [] }); if (t && (!kap.has(t.kapittel))) feil++; } lik2(feil, 0, tr + ". trinn: tips kjem berre frå kapittel som finst på trinnet");
    sjekk(tipsBank.length >= 40 && tipsBank.every(t => !t.oppgavetypar.length || t.oppgavetypar.every(id => L.oppgavetyparFor(tr).indexOf(id) >= 0) || tr >= t.trinnFra), tr + ". trinn: " + tipsBank.length + " tips, typetips berre for typar i poolen"); }
    lik([X.tipsFor(7).length, X.tipsFor(10).length], [56, 115], "tips for 7. og 10. trinn er uendra i tal"); }

  gruppe("V9.2-F tekstar og læreplanframstilling");
  for (const t of TRINN4) { const om = X.omAppenTekst(t); sjekk(om.indexOf("Mattesveip er ein app for å øve på matematikk på " + t + ". trinn.") >= 0, t + ". trinn: Om appen nemner trinnet"); sjekk(!/\bMAT01-05\b/.test(om), t + ". trinn: ingen MAT01-05"); }
  { const reg = X.regelbok(), tr = reg.find(r => r.id === "trinn"); sjekk(/fire klassetrinn/.test(tr.kva) && /Kvart trinn har kompetansemåla etter trinnet i læreplanen/.test(tr.avgrensing) && !/rogresjon/.test(JSON.stringify(tr)), "regelboka (trinnreglar) beskriv fire trinn og kompetansemåla etter trinnet"); }
  { const f = X.FORMLAR.filter(x => x.trinnFra <= 8), g = X.FORMLAR.filter(x => x.trinnFra <= 9); sjekk(f.length >= 10 && g.length >= f.length && X.FORMLAR.filter(x => x.trinnFra <= 7).length >= 1, "formlar per trinn: veks frå 7. til 10. trinn (" + X.FORMLAR.filter(x => x.trinnFra <= 7).length + ", " + f.length + ", " + g.length + ", " + X.FORMLAR.length + ")"); }
  for (const t of [8, 9]) L.kapittelFor(t).forEach(c => sjekk(L.kapittelTips(t, c.id).length >= 3 && L.kapittelNamnFor(t, c.id, c.n) === c.n, t + "/" + c.id + ": tips og namn"));
  { const tr8 = L.kapittelFor(8).map(c => c.id + "=" + c.n).filter(x => /^h3=|^h6=/.test(x)), tr9 = L.kapittelFor(9).map(c => c.id + "=" + c.n).filter(x => /^h3=|^h6=/.test(x)); lik([tr8, tr9], [["h3=Prosent", "h6=Likningar og ulikskapar"], ["h3=Prosent og vekstfaktor", "h6=Likningar og likningssett"]], "kapittelnamn: 8. trinn som 7. trinn, 9. trinn med vekstfaktor og likningssett"); lik([L.kapittelFor(8).find(c => c.id === "h5").n, L.kapittelFor(9).find(c => c.id === "h5").n, L.kapittelFor(10).find(c => c.id === "h5").n], ["Algebra", "Algebra", "Algebra og kvadratsetningar"], "kapittelnamnet «Algebra og kvadratsetningar» blir berre brukt på 10. trinn"); }
  if (node) { const fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url"), app = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
    const ui = fs.readFileSync(path.join(app, "js/ui.js"), "utf8"), tk = fs.readFileSync(path.join(app, "js/tekst.js"), "utf8"), td = fs.readFileSync(path.join(app, "js/tilstand.js"), "utf8");
    const alleStr = (ui + "\n" + tk + "\n" + td).match(/"[^"\n]*"/g) || [];
    sjekk(!/7\. eller 10\. trinn|begge trinn/.test((ui + "\n" + tk).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")), "ingen «begge trinn» eller «7. eller 10. trinn» i brukartekstar");
    sjekk(/class="meta"|<meta name="description" content="Matematikktrening for 7\., 8\., 9\. og 10\. trinn\.">/.test(fs.readFileSync(path.join(app, "index.html"), "utf8")), "index.html: beskriving nemner alle fire trinn");
    const sw = fs.readFileSync(path.join(app, "sw.js"), "utf8"); sjekk(/matte-v18/.test(sw) && !/matte-v17/.test(sw.replace(/\/\/.*$/gm, "")), "sw.js: cacheversjon matte-v18");
    sjekk(/\*\*Versjon:\*\* 9\.2\b/.test(fs.readFileSync(path.join(app, "README.md"), "utf8")) && C.JURIDISK.versjon === "9.2", "README og JURIDISK.versjon er 9.2");
  } else R.ikkje("V9.2-F: statiske søk i filene (krev Node)");

  gruppe("V9.2-G simulering per trinn (Sveip utan kladd)");
  { const kort = opts.full ? 3000 : node ? 400 : 60; for (const t of [8, 9]) for (const v of M.VANSKAR) { const r = simulerV9(kort, t, v, 7 + t); sjekk(r.nullkort === 0 && r.feilTrinn === 0 && r.feilVanske === 0 && r.kladdBrot === 0 && r.format === 0 && r.fleirvalFeil === 0 && r.eksakte === 0, t + ". trinn " + v + ": " + r.kort + " kort, 0 nullkort, 0 feil trinn/vanske/kladd/format/fleirval, 0 eksakte gjentakingar " + JSON.stringify(r.dome)); if (opts.full) R.maal("V9.2 simulering " + t + "/" + v + ": " + JSON.stringify(r)); } }
  { const kort = opts.full ? 2000 : node ? 300 : 40; for (const t of [8, 9]) { const r = simulerKladdOkt(kort, t, 11 + t), kl = T.kladdtyparFor(t); sjekk(r.nullkort === 0 && kl.length > 0, t + ". trinn: Øv meir med kladd, " + kort + " kort, " + kl.length + " kladdtypar, 0 nullkort " + JSON.stringify(r).slice(0, 120)); } }
  if (opts.full && node) { // referansehashar for 7. og 10. trinn frå v9.1 (50 frø per type utan vanskegrad, 30 frø per vanskegrad A, B og C)
    gruppe("V9.2-H referansehashar for 7. og 10. trinn (v9.1)"); const avvik = []; let n = 0;
    for (const t of [7, 10]) for (const id of utanB(L.oppgavetyparFor(t))) { const hh = []; for (let i = 0; i < 50; i++) { const o = M.lag(id, (i * 40503 + 977) >>> 0, t); hh.push(o ? M.h32(JSON.stringify(o)) : "null"); } const b = M.h32(hh.join(",")), hv = []; for (const v of M.VANSKAR) { const x = []; for (let i = 0; i < 30; i++) { const o = M.lag(id, (i * 40503 + 977) >>> 0, t, v); x.push(o ? M.h32(JSON.stringify(o)) : "null"); } hv.push(M.h32(x.join(","))); } n++; const r = REF_HASH_V91[t] && REF_HASH_V91[t][id]; if (!r || r[0] !== b || r[1] !== hv[0] || r[2] !== hv[1] || r[3] !== hv[2]) avvik.push(t + "/" + id); }
    lik(Object.keys(REF_HASH_V91[7]).length + Object.keys(REF_HASH_V91[10]).length, n, "referansehashane dekkjer alle type-trinn-par på 7. og 10. trinn");
    lik(avvik.slice(0, 8), [], "alle generatorar for 7. og 10. trinn gir same utdata som v9.1, med og utan vanskegrad (" + n + " type-trinn-par)"); R.maal("V9.2 referansehashar mot v9.1: " + n + " type-trinn-par, " + avvik.length + " avvik"); }
}

if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("tests.js")) {
  if (process.argv[2] === "v9v") { const R = lagRammeverk(); await testarV9V(R, true, { full: true }); for (const v of M.VANSKAR) await testarV9D(R, true, v, 1000); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd, malingar: R.res.malingar })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "v91") { const R = lagRammeverk(); await testarV91(R, true); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "v92") { const R = lagRammeverk(); await testarV92(R, true, { full: true }); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd, malingar: R.res.malingar })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "v94d") { const R = lagRammeverk(); await testarV94d(R, true); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "v91k") { const R = lagRammeverk(); await testarV91k(R, true); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd, malingar: R.res.malingar })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "v91c") { const R = lagRammeverk(); await testarV91c(R, true); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd, malingar: R.res.malingar })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "hash4c1") { const { createHash } = await import("node:crypto"); const ut = { 10: {} }; for (const id of NYE_4C1) ut[10][id] = hashType(id, 10, createHash); console.log(JSON.stringify(ut)); }
  else if (process.argv[2] === "v91b") { const R = lagRammeverk(); await testarV91b(R, true); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd, malingar: R.res.malingar })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "hash4b2") { const { createHash } = await import("node:crypto"); const ut = { 7: {}, 10: {} }; for (const id of NYE_4B2) { ut[7][id] = hashType(id, 7, createHash); ut[10][id] = hashType(id, 10, createHash); } console.log(JSON.stringify(ut)); }
  else if (process.argv[2] === "fix10") { const ut = {}; for (const id of NYE_4C1) { const h = []; for (let i = 0; i < 20; i++) { const o = M.lag(id, (i * 40503 + 977) >>> 0, 10); h.push(o ? M.h32(JSON.stringify(o)) : "null"); } const j = h.join(","); ut[id] = M.h32(j) + M.h32("x" + j); } console.log(JSON.stringify(ut)); }
  else if (process.argv[2] === "hash4b1") { const { createHash } = await import("node:crypto"); const ut = { 7: {}, 10: {} }; for (const id of NYE_4B1.concat(["p.stat.sektor"])) { ut[7][id] = hashType(id, 7, createHash); if (id !== "p.stat.sektor") ut[10][id] = hashType(id, 10, createHash); } console.log(JSON.stringify(ut)); }
  else if (process.argv[2] === "vanskekart") { console.log(JSON.stringify(byggVanskekart())); }
  else if (process.argv[2] === "v9d") { const R = lagRammeverk(); await testarV9D(R, true); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd, malingar: R.res.malingar })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "v9c") { const R = lagRammeverk(); await testarV9C(R, true); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "v9b") { const R = lagRammeverk(); await testarV9B(R, true); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "v9a") { const R = lagRammeverk(); await testarV9A(R, true); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar, ikkjeKoyrd: R.res.ikkjeKoyrd })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "profilar") { console.log(JSON.stringify(simulerProfilar(+process.argv[3] || 60000))); }
  else if (process.argv[2] === "mutasjon") { const R = lagRammeverk(); await testarV9A(R, true); await testarV9B(R, true); await testarV9V(R, true, {}); console.log(JSON.stringify({ bestatt: R.res.bestatt, feila: R.res.feila, detaljar: R.res.detaljar.slice(0, 5) })); if (R.res.feila) process.exitCode = 1; }
  else if (process.argv[2] === "simulering9") { const n = +process.argv[3] || 20000, tr = process.argv[4] ? [+process.argv[4]] : [7, 10], vs = process.argv[5] ? [process.argv[5]] : M.VANSKAR; const ut = []; for (const t of tr) for (const v of vs) { const t0 = performance.now(); const r = simulerV9(n, t, v, 20261215 + t * 10 + v.charCodeAt(0)); r.sek = +((performance.now() - t0) / 1000).toFixed(1); ut.push(r); console.error(JSON.stringify(r)); } console.log(JSON.stringify(ut)); if (ut.some(r => r.kort < r.mal || r.feilTrinn || r.feilVanske || r.kladdBrot || r.format || r.fleirvalFeil || r.eksakte || !(r.p95ms1000 < 100))) process.exitCode = 1; } /* port: alle kort laga, rett trinn og vanskegrad, kladdefrie, rett format og fleirval, ingen eksakte gjentakingar, p95 < 100 ms over dei første 1 000 korta (same mål som «tusen» i v8.0). p95 over alle kort blir rapportert som stresstal. */
  else if (process.argv[2] === "simulering") { console.log(JSON.stringify(simuler(+process.argv[3] || 60000, 10, 1))); }
  else if (process.argv[2] === "kapasitet-kanonisk") { console.log(JSON.stringify(kapasitetKanonisk(+process.argv[3] || 5000, +process.argv[4] || 200000, +process.argv[5] || 0, +process.argv[6] || 1))); }
  else if (process.argv[2] === "kapasitet") { console.log(JSON.stringify(kapasitet(null, 5000, 200000))); }
  else { const r = await kjor(); console.log(JSON.stringify({ bestatt: r.bestatt, feila: r.feila, ikkjeKoyrd: r.ikkjeKoyrd, detaljar: r.detaljar, malingar: r.malingar })); if (r.feila) process.exitCode = 1; }
}
export { KF };
