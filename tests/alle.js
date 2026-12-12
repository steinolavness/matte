/* Køyrer alle einings- og generatortestar. filer: { sti: innhald } for kvalitetstestane. */
import { RESULTAT, samandrag, MERKNADER } from "./rammeverk.js";
import * as R from "./t_retting.js";
import * as D from "./t_diagnose.js";
import * as A from "./t_analyse.js";
import * as L from "./t_lagring.js";
import * as U from "./t_utval.js";
import * as G from "./t_generatorar.js";
import * as K from "./t_kvalitet.js";
export const KJELDER = K.KJELDER;
export function kjorAlle(filer, n) {
  RESULTAT.length = 0; MERKNADER.length = 0;
  R.kjor(); D.kjor(); A.kjor(); L.kjor(); U.kjor();
  const stat = G.kjor(n);
  if (filer) K.kjor(filer);
  return { samandrag: samandrag(), resultat: RESULTAT.slice(), merknader: MERKNADER.slice(), variasjon: stat, kantilfelle: R.KANTILFELLE.length };
}
