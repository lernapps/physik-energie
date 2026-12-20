import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Energie ist Masse mal Höhe“: ohne den Ortsfaktor, in kJ
  "lageenergie-wagen": (w) => (Number(w["m"]) * Number(w["h"])) / 1000,
  // „Höhe ist Energie durch Masse“: ohne den Ortsfaktor g
  "hoehe-aus-energie": (w) => (Number(w["E"]) * 1000) / Number(w["m"]),
  // „Energie ist Masse mal Tempo“ mit km/h wie dastehend, ohne Umrechnung und ohne Quadrat
  "bewegungsenergie-auto": (w) => (Number(w["m"]) * Number(w["vk"])) / 2000,
  // „Bewegungsenergie ist Masse mal Tempo“
  "bewegungsenergie-vergleich": (w) => Number(w["m"]) * Number(w["v"]),
  // „Rutscht ein Kind, bleibt die Energie gleich“: keine Wärme
  "rutsche-waerme": () => 0,
};
export default naiv;
