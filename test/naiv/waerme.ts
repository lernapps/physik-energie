import type { Naiv } from "./typ.ts";
import { paare } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Wo es heiß ist oder leuchtet, ist es Strahlung; wo Luft oder Wasser vorkommt, Mitführung; sonst Leitung“
  "weg-der-waerme": (w) =>
    paare(w, "weg", (text) =>
      /Sonne|Feuer|Kerze|Lampe|glüh/.test(text)
        ? "Wärmestrahlung"
        : /Luft|Wasser|strömt|fließt|bläst/.test(text)
          ? "Wärmemitführung"
          : "Wärmeleitung",
    ),
  // „Jeder kurze Strich ist ein Grad“
  "hand-misst": (w) => Number(w["start"]) + Number(w["k"]),
  // „Plus und minus fallen weg“: das Vorzeichen der Minusgrade ignoriert (Kälte zählt als Plus)
  "temperatur-unterschied": (w) => Number(w["mittags"]) - Math.abs(Number(w["morgens"])),
};
export default naiv;
