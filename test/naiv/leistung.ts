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
  // „Wirkungsgrad mal Nutzen“: der Motor nimmt weniger auf, als er abgibt
  "aufnahme-aus-nutz": (w) => (Number(w["P"]) * Number(w["eta"])) / 100,
};
export default naiv;
