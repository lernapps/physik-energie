import type { Naiv } from "./typ.ts";
import { paare } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Energie ist, was sich bewegt oder warm ist“: Bewegung, sonst Wärme
  "form-erkennen": (w) =>
    paare(w, "form", (text) =>
      /rollt|fliegt|weht|fährt|fließt/.test(text) ? "Bewegungsenergie" : "thermische Energie",
    ),
  // „kilo heißt tausend“: Wattstunden mal 1000, ohne die 3600 Sekunden
  "wh-in-kj": (w) => Number(w["w"]) * 1000,
};
export default naiv;
