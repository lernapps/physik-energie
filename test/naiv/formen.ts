import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Energie ist Bewegung“: immer Bewegungsenergie
  "form-erkennen": () => "Bewegungsenergie",
  // „kilo heißt tausend“: Wattstunden mal 1000, ohne die 3600 Sekunden
  "wh-in-kj": (w) => Number(w["w"]) * 1000,
};
export default naiv;
