import type { Naiv } from "./typ.ts";
import { paare } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Was nicht nützlich herauskommt, ist Wärme“: nur den ersten Ausgang abziehen und den zweiten vergessen
  "waerme-bilanz": (w) => Number(w["E"]) - Number(w["a"]),
  // „Am Ende ist es immer Wärme, nur Strom bleibt Strom“: thermische Energie, bei Strom-Geräten elektrische Energie
  "umwandlung-erkennen": (w) =>
    paare(w, "aus", (name) => (/Solar|Dynamo|Batterie/.test(name) ? "elektrische Energie" : "thermische Energie")),
  // „Was warm wird, bekommt Wärme; Licht ist Strahlung; Kabel und Steckdose sind Strom; sonst Arbeit“
  "weg-erkennen": (w) =>
    paare(w, "weg", (text) =>
      /warm|heiß|wärmt/.test(text)
        ? "Wärme"
        : /Licht|Sonne|Lampe/.test(text)
          ? "Strahlung"
          : /Kabel|Steckdose|Netz/.test(text)
            ? "elektrischer Strom"
            : "Arbeit",
    ),
};
export default naiv;
