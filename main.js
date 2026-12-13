// SPDX-License-Identifier: MIT
// Innhald: js/main.js (oppstart). Einaste fil med sideeffektar på toppnivå.
// ===== MODUL: js/main.js =====
import { start, tilstand } from "./ui.js";

start(document.getElementById("root"), document.getElementById("nav"));

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { /* valfritt: nettlesaren kan seie nei */ });

// Service worker: ny versjon tek over først når alle faner er lukka (ingen omlasting midt i økt eller velkomst).
// Feil ved registrering blir rapporterte som åtvaring utan elevdata.
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then(reg => {
      reg.addEventListener("updatefound", () => {
        const ny = reg.installing; if (!ny) return;
        ny.addEventListener("statechange", () => {
          // Ved neste opning er den nye versjonen klar. Vi ber aldri om omlasting medan appen er i bruk.
          if (ny.state === "installed" && navigator.serviceWorker.controller && tilstand().skjerm === "heim") document.documentElement.dataset.oppdatering = "klar";
        });
      });
    }).catch(err => console.warn("Service worker vart ikkje registrert:", err && err.name));
  });
}
