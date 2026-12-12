/* Kapittel, profilar og testar. Kva oppgåvetypar som høyrer til kvart kapittel,
 * står i oppgavemeta.js. Fordelinga haust/vår er eit forslag – endre PROF under. */
import { META } from "./oppgavemeta.js";

export const KAPITTEL = [
  { id: "h1", n: "Tal og reknereglar", i: "🔢", fig: [1, 2], tips: ["Minus kan bety både eit negativt tal og «trekk frå». To minus etter kvarandre blir pluss: 6 − (−3) = 9.", "Rekkjefølgje: parentes, potens, gonging og deling, og til slutt pluss og minus.", "Gjer alltid eit overslag. Då oppdagar du fort om kommaet står feil."] },
  { id: "h2", n: "Brøk", i: "🍕", fig: [4], tips: ["Pluss og minus: gjer nemnarane like først. Teljarane kan berre leggjast saman når delane er like store.", "Gonging: teljar · teljar og nemnar · nemnar. Deling: gong med den omvende brøken.", "Forkort til slutt ved å dele teljar og nemnar på same tal."] },
  { id: "h3", n: "Prosent og vekstfaktor", i: "💯", fig: [5, 12], tips: ["Prosent betyr hundredelar: 15 % = 0,15.", "Vekstfaktor: auke med p % gir 1 + p/100, nedgang gir 1 − p/100. Ny verdi = gammal verdi · vekstfaktor.", "Prosentvis endring blir alltid rekna av startverdien. Prosentpoeng er berre differansen mellom to prosenttal."] },
  { id: "h4", n: "Potensar, røter og standardform", i: "⚡", fig: [], tips: ["aᵐ · aⁿ = aᵐ⁺ⁿ, aᵐ : aⁿ = aᵐ⁻ⁿ og (aᵐ)ⁿ = aᵐ·ⁿ. Alle tal (ikkje 0) opphøgd i 0 er 1.", "Standardform: a · 10ⁿ der 1 ≤ a < 10. Store tal gir positiv n, små tal gir negativ n.", "√49 = 7 fordi 7 · 7 = 49."] },
  { id: "h5", n: "Algebra og kvadratsetningar", i: "🔤", tema: "alg", fig: [7], tips: ["Berre like ledd kan samlast: 3x + 5x = 8x, men 3x + 5 kan ikkje slåast saman.", "Talet framfor ein parentes skal gongast med kvart ledd inni. Minus framfor parentesen snur alle forteikna.", "(a + b)² = a² + 2ab + b², (a − b)² = a² − 2ab + b² og (a + b)(a − b) = a² − b²."] },
  { id: "h6", n: "Likningar og likningssett", i: "⚖️", fig: [8], tips: ["Gjer det same på begge sider av likskapsteiknet til x står åleine.", "Ved ulikskapar: gongar eller deler du med eit negativt tal, må teiknet snu.", "Kontroller alltid ved å setje svaret inn i den opphavlege likninga."] },
  { id: "h7", n: "Lineære funksjonar", i: "📈", fig: [], tips: ["y = ax + b: a er stigingstalet (endring per eining), b er konstantleddet (verdien når x = 0).", "Stigingstal mellom to punkt: a = (y₂ − y₁) / (x₂ − x₁).", "Gjennomsnittsfart er endring i strekning delt på endring i tid."] },
  { id: "h8", n: "Forhold, fart og einingar", i: "⏱️", fig: [6], tips: ["Forholdet 3 : 2 betyr fem like delar til saman. Finn først kor mykje éin del er.", "s = v · t. Gjer minutt om til timar (del på 60) før du reknar med km/t.", "1 m/s = 3,6 km/t. Tempo (min/km) er noko anna enn fart (km/t)."] },
  { id: "v1", n: "Vinklar, areal og Pytagoras", i: "📐", fig: [10], tips: ["Vinkelsummen i ein trekant er 180°, i ein n-kant (n − 2) · 180°.", "Trekant: A = g · h / 2. Sirkel: A = πr² og O = 2πr.", "Pytagoras gjeld berre i rettvinkla trekantar: a² + b² = c², der c er den lengste sida."] },
  { id: "v2", n: "Formlikskap og skalering", i: "🔍", fig: [], tips: ["I formlike figurar er alle sider gonga med same tal k.", "Blir lengdene gonga med k, blir arealet gonga med k² og volumet med k³.", "Målestokk 1 : 50 000 betyr at 1 cm på kartet er 50 000 cm = 500 m i røynda."] },
  { id: "v3", n: "Volum, overflate og einingar", i: "🧊", fig: [], tips: ["Prisme og sylinder: V = G · h. Pyramide og kjegle: V = G · h / 3. Kule: V = 4πr³/3.", "Overflate er summen av areala til alle sideflatene.", "1 dm³ = 1 L. 1 m² = 10 000 cm² fordi 1 m = 100 cm i begge retningar."] },
  { id: "v4", n: "Statistikk", i: "📊", fig: [11], tips: ["Gjennomsnitt: summen delt på talet på verdiar. Median: midtarste verdi når tala er sorterte.", "Typetal er den vanlegaste verdien. Variasjonsbreidd er største minus minste.", "Relativ frekvens = frekvens / total. I eit sektordiagram blir det · 360°."] },
  { id: "v5", n: "Sannsyn og kombinatorikk", i: "🎲", fig: [15], tips: ["P = gunstige utfall / moglege utfall, når alle utfalla er like sannsynlege.", "Sannsynet for at fleire ting skjer etter kvarandre: gong sannsyna. Utan tilbakelegging endrar teljar og nemnar seg.", "Tal på kombinasjonar: gong tala på val (multiplikasjonsprinsippet)."] },
  { id: "v6", n: "Økonomi", i: "💰", fig: [], tips: ["Renters rente: beløp · (1 + r/100)ⁿ.", "Serielån har like store avdrag. Annuitetslån har like store terminbeløp.", "Samanlikn pris per eining (kr per kg eller kr per stk.) når du vel mellom tilbod."] },
  { id: "v7", n: "Funksjonar og modellering", i: "📉", fig: [], tips: ["Lineær: same tillegg kvart steg. Eksponentiell: same faktor kvart steg.", "Omvendt proporsjonal: x · y er konstant. Andregradsfunksjon: grafen er ein parabel.", "Ein modell gjeld berre så lenge føresetnadene held. Vurder alltid om svaret er rimeleg."] },
  { id: "v8", n: "Programmering", i: "💻", fig: [], tips: ["Les koden linje for linje og skriv opp verdien av variablane etter kvar linje.", "range(a, b) gir a, a + 1, …, b − 1. Løkka stoppar før b.", "x ** 2 betyr x², og i % 2 == 0 betyr at i er eit partal."] }
];
KAPITTEL.forEach(c => { c.g = Object.keys(META).filter(id => META[id][1] === c.id); });
export const KAP = {}; KAPITTEL.forEach(c => { KAP[c.id] = c; });
/** Kapittelet ein oppgåvetype høyrer til. */
export function kapittelAv(id) { const m = META[id]; return m ? m[1] : null; }
export function namnAv(id) { const m = META[id]; return m ? m[0] : id; }
export function nivaAv(id) { const m = META[id]; return m ? m[2] : 2; }
export function kalkAv(id) { const m = META[id]; return !!(m && m[3]); }

export const PROF = {
  haust: { n: "10. klasse haust", k: "Haust", ch: ["h1", "h2", "h3", "h4", "h5", "h6", "h7", "h8"], d: "Tal, brøk, prosent, potensar, algebra, likningar og lineære funksjonar – det som typisk blir testa på hausttentamen." },
  var: { n: "10. klasse vår", k: "Vår", ch: ["v1", "v2", "v3", "v4", "v5", "v6", "v7", "v8"], d: "Geometri, statistikk, sannsyn, økonomi, modellering og programmering – stoffet frå våren." },
  eksamen: { n: "Eksamen i 10. klasse", k: "Eksamen", ch: ["h1", "h2", "h3", "h4", "h8", "h5", "h6", "h7", "v7", "v1", "v2", "v3", "v4", "v5", "v6", "v8"], d: "Heile pensumet på ungdomstrinnet etter læreplanen (LK20), samla til eksamen." }
};
export const TESTS = {
  haust: { n: "Mini-hausttentamen", i: "🍂", d: "12 tilfeldige oppgåver frå haustpensumet: éi frå kvart kapittel og 4 ekstra frå kapittel der du står svakast." },
  var: { n: "Mini-vårtentamen", i: "🌱", d: "12 tilfeldige oppgåver: 9 frå vårpensumet (éi frå kvart kapittel og éi ekstra) og 3 frå hausten." },
  eksamen: { n: "Mini-eksamen", i: "🎓", d: "16 tilfeldige oppgåver, éi frå kvart kapittel. Del 1 (8 oppgåver) utan hjelpemiddel, del 2 (8 oppgåver) med kalkulator." }
};
/** Karaktergrenser (del av rette). Endre her om skulen bruker andre grenser. */
export const KARAKTERGRENSER = [0, 0, 0.2, 0.35, 0.55, 0.75, 0.9];
