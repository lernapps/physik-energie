import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Wärme geht durch Berühren“: jeder Weg der Wärme heißt Wärmeleitung
  "weg-der-waerme": () => "Wärmeleitung",
  // „Plus und minus fallen weg“: mittags plus morgens, das Vorzeichen ignoriert (Kälte zählt als Plus)
  "temperatur-unterschied": (w) => {
    const e = w["e"] as { morgens: number; mittags: number };
    return e.mittags - Math.abs(e.morgens);
  },
};
export default naiv;
