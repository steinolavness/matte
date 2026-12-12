/* Køyr testane i Node (valfritt): node tests/kjor-node.mjs [tal-per-type]
 * Krev Node 22.12 eller nyare (ES-modular i .js-filer blir då oppdaga automatisk). */
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
import { kjorAlle, KJELDER } from "./alle.js";
const rot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const filer = {}; KJELDER.forEach(f => { filer[f] = fs.readFileSync(path.join(rot, f), "utf8"); });
const n = +(process.argv[2] || 1000), t0 = Date.now(), r = kjorAlle(filer, n), s = r.samandrag;
r.merknader.forEach(m => console.log("Merknad:", m));
s.feilliste.forEach(f => console.log("✗", f.gruppe, "›", f.namn, "–", f.feil));
console.log((s.feil ? "FEIL: " : "OK: ") + (s.tal - s.feil) + "/" + s.tal + " testar gjekk gjennom på " + ((Date.now() - t0) / 1000).toFixed(1) + " s (kantilfelle: " + r.kantilfelle + ")");
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(r));
process.exit(s.feil ? 1 : 0);
