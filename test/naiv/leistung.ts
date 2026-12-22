import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Watt sind Joule“: die Zeit bleibt unbeachtet
  "pfeil-watt": (w) => Number(w["P"]),
  // „Energie ist Masse mal Höhe durch Zeit“: ohne den Ortsfaktor
  "kran-leistung": (w) => (Number(w["m"]) * Number(w["h"])) / Number(w["t"]),
  // „Minuten sind Sekunden“: ohne die Umrechnung
  "energie-aus-leistung": (w) => (Number(w["P"]) * Number(w["t"])) / 1000,
  // „kJ sind J“: ohne die Umrechnung
  "zeit-aus-energie": (w) => Number(w["E"]) / Number(w["P"]),
  // „Abwärme ist wie Nutzen“: die Abwärme durch den Wirkungsgrad geteilt
  "aufnahme-aus-nutz": (w) => (Number(w["W"]) * 100) / Number(w["eta"]),
  // „Mehr Zeit, mehr Leistung“: alle Faktoren malnehmen
  "leistung-verdoppelt": (w) => Number(w["a"]) * Number(w["b"]) * Number(w["c"]),
};
export default naiv;
