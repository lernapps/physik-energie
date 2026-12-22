import type { Naiv } from "./typ.ts";
import { paare } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Kohle, Öl, Gas und Uran sind erschöpfbar, alles andere ist regenerativ“: einen Speicher kennt der Alltag nicht als eigene Art
  "quelle-einordnen": (w) =>
    paare(w, "art", (name) => (/Kohle|Öl|gas\b|Erdgas|Uran/.test(name) ? "erschöpfbar" : "regenerativ")),
  // „Ein Speicher gibt zurück, was hineinging“: so viel hinein, wie herauskommen soll
  "speicher-form": (w) => Number(w["E"]),
  // „Wirkungsgrade mitteln“: Laden und Entladen als Durchschnitt statt Produkt
  "speicher-kreis": (w) => (Number(w["E"]) * (Number(w["laden"]) + Number(w["entladen"]))) / 200,
};
export default naiv;
