import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Was nicht nützlich herauskommt, ist Wärme“: nur den ersten Ausgang abziehen und den zweiten vergessen
  "waerme-bilanz": (w) => Number(w["E"]) - Number(w["a"]),
  // „Am Ende ist es immer Wärme“: jede Umwandlung endet in thermischer Energie
  "umwandlung-erkennen": () => "thermische Energie",
  // „Energie wird übertragen, indem sie warm wird“: jeder Weg heißt Wärme
  "weg-erkennen": () => "Wärme",
};
export default naiv;
