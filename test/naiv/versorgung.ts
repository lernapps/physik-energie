import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Natürlich heißt regenerativ“: alles, was in der Natur vorkommt oder Energie hat, ist regenerativ
  "quelle-einordnen": () => "regenerativ",
  // „Wirkungsgrade mitteln“: Laden und Entladen als Durchschnitt statt Produkt
  "speicher-kreis": (w) => (Number(w["E"]) * (Number(w["laden"]) + Number(w["entladen"]))) / 200,
};
export default naiv;
