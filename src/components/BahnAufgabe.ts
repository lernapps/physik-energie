// Die Logik von BahnAufgabe.vue: Aufgaben an der Bahn. Rein und deterministisch: gleicher Seed, gleiche Aufgabe. Die Prüfung
// rechnet mit Energie.ts, wie die Anzeige. Die Zahlen einer Aufgabe stehen in der Zeichnung (Titel, Skala, Zeiger), nicht im
// Aufgabentext.
import { G, fahre, nahe, pendelBahn, talBahn, wahl, zahl, zufall } from "./Energie.ts";

export type Art = "masse" | "tempo" | "waerme" | "pendel";

export interface Props {
  art: Art;
  /** Die Frage über den Bahnen. */
  frage: string;
}

export type Answer = string | number;

/** Eine Bahn, wie die Aufgabe sie zeigt: die Props von Bahn.vue. */
export interface Strecke {
  name: string;
  form: "tal" | "pendel";
  /** Starthöhe in m. */
  hoehe: number;
  masse: number;
  reibung: number;
  titel: string;
  zeigen: ("tacho" | "balken" | "angaben")[];
  hoeheMax: number;
  dauer: number;
  tachoMax: number;
  /** Das Tempo, das der Zeiger vor der Fahrt zeigt (nur wo es abgelesen wird). */
  zeigerTempo?: number;
}

export interface Task {
  art: Art;
  strecken: Strecke[];
  /** Die Frage dieser Aufgabe, zusätzlich zur Frage der Seite. */
  frage: string;
  richtig: Answer;
  eingabe: "wahl" | "zahl";
  optionen: { wert: string; text: string }[];
  einheit: string;
  daten: Record<string, number | string>;
  fall: string;
}

const strecke = (teil: Partial<Strecke> & Pick<Strecke, "name" | "form" | "hoehe" | "masse" | "titel">): Strecke => ({
  reibung: 0,
  zeigen: ["balken", "tacho"],
  hoeheMax: 20,
  dauer: 8,
  tachoMax: 30,
  ...teil,
});

/** Die Höhe der Auffahrt: das nächste Vielfache von 20 m über der Starthöhe. */
const auffahrt = (h: number): number => (Math.floor(h / 20) + 1) * 20;

// ---------------------------------------------------------------------------------------------------------------
// Zwei Wagen: Wer ist unten schneller, wer hat mehr Bewegungsenergie?

/** [Masse A, Höhe A, Masse B, Höhe B] in kg und m. */
type Paar = readonly [number, number, number, number];
const FAELLE: Record<string, readonly Paar[]> = {
  // gleiche Höhe, verschiedene Masse: gleich schnell
  "tempo-gleich": [
    [200, 10, 400, 10],
    [400, 5, 200, 5],
    [300, 15, 600, 15],
    [600, 20, 200, 20],
    [200, 5, 600, 5],
  ],
  // der schwerere Wagen startet tiefer: der höhere ist schneller
  "tempo-hoch": [
    [400, 5, 200, 20],
    [600, 10, 200, 20],
    [200, 15, 400, 5],
    [300, 10, 200, 20],
    [200, 20, 600, 10],
  ],
  // Masse mal Höhe gleich: gleiche Bewegungsenergie unten
  "energie-gleich": [
    [400, 5, 200, 10],
    [200, 20, 400, 10],
    [600, 5, 300, 10],
    [300, 20, 600, 10],
    [200, 10, 400, 5],
  ],
  // der leichtere Wagen startet viel höher und hat mehr Bewegungsenergie unten
  "energie-leicht": [
    [200, 20, 400, 5],
    [200, 20, 600, 5],
    [300, 20, 600, 5],
    [400, 5, 200, 20],
    [200, 15, 400, 5],
  ],
  // der schwerere Wagen startet auch höher: er hat mehr Bewegungsenergie
  "energie-schwer": [
    [400, 15, 200, 5],
    [600, 10, 200, 10],
    [200, 5, 400, 10],
    [400, 20, 200, 10],
    [300, 15, 200, 5],
  ],
};
const ABLAUF = ["tempo-gleich", "tempo-hoch", "energie-gleich", "energie-leicht", "tempo-gleich", "energie-schwer"];

function masse(seed: number): Task {
  const next = zufall(seed);
  const fall = ABLAUF[(seed - 1) % ABLAUF.length] as string;
  const [mA, hA, mB, hB] = wahl(next, FAELLE[fall] as readonly Paar[]);
  const tempo = fall.startsWith("tempo");
  const eA = mA * hA;
  const eB = mB * hB;
  const vA = hA;
  const vB = hB;
  const wert = tempo ? [vA, vB] : [eA, eB];
  const richtig = wert[0] === wert[1] ? "gleich" : (wert[0] as number) > (wert[1] as number) ? "A" : "B";
  const mach = (n: string, m: number, h: number) =>
    strecke({
      name: `Wagen ${n} rollt ohne Reibung ins Tal`,
      form: "tal",
      hoehe: h,
      masse: m,
      titel: `Wagen ${n}: ${zahl(m, 0)} kg, Start in ${zahl(h, 0)} m Höhe`,
      hoeheMax: 20,
      tachoMax: 30,
    });
  return {
    art: "masse",
    strecken: [mach("A", mA, hA), mach("B", mB, hB)],
    frage: tempo
      ? "Welcher Wagen ist am Fuß der Bahn schneller?"
      : "Welcher Wagen hat am Fuß der Bahn mehr Bewegungsenergie?",
    richtig,
    eingabe: "wahl",
    optionen: [
      { wert: "A", text: "Wagen A" },
      { wert: "B", text: "Wagen B" },
      { wert: "gleich", text: "Beide gleich" },
    ],
    einheit: "",
    daten: { mA, hA, mB, hB, frageArt: tempo ? "tempo" : "energie" },
    fall,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Tempo am Fuß der Bahn aus der Starthöhe

function tempo(seed: number): Task {
  const next = zufall(seed);
  const h = 3 + Math.floor(next() * 38);
  const m = wahl(next, [200, 300, 400, 500, 600]);
  const richtig = Math.sqrt(2 * G * h);
  return {
    art: "tempo",
    strecken: [
      strecke({
        name: "Ein Wagen rollt ohne Reibung ins Tal",
        form: "tal",
        hoehe: h,
        masse: m,
        titel: `Wagen: ${zahl(m, 0)} kg, Start in ${zahl(h, 0)} m Höhe`,
        hoeheMax: auffahrt(h),
        dauer: 9,
        tachoMax: 30,
      }),
    ],
    frage: "Wie schnell ist der Wagen am Fuß der Bahn, in m/s?",
    richtig,
    eingabe: "zahl",
    optionen: [],
    einheit: "m/s",
    daten: { h, m },
    fall: "reibungsfrei",
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Wärme aus der Bilanz: das Tempo am Fuß steht am Zeiger

/** Die größte Reibungszahl der Bahnen (Holz auf Stahl liegt darunter; größere ließen den Wagen nicht anfahren). */
const MU_MAX = 0.25;

/** Das kleinste Tempo am Fuß der Bahn mit der größten Reibung. */
const tempoMitReibung = (h: number, m: number): number =>
  fahre({ bahn: talBahn(auffahrt(h)), hoehe: h, masse: m, mu: MU_MAX, dauer: 7 }).vMax;

/** Die Reibungszahl, bei der der Wagen am Fuß der Bahn das Tempo v erreicht (Halbierungsverfahren auf der Rechnung). */
function reibungFuerTempo(h: number, m: number, v: number): number {
  let lo = 0;
  let hi = MU_MAX;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    const f = fahre({ bahn: talBahn(auffahrt(h)), hoehe: h, masse: m, mu: mid, dauer: 7 });
    if (f.vMax > v) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function waerme(seed: number): Task {
  const next = zufall(seed);
  const m = wahl(next, [200, 400, 600]);
  const h = wahl(next, [10, 15, 20, 25]);
  const vMin = Math.ceil(tempoMitReibung(h, m));
  const vMax = Math.max(vMin, Math.floor(Math.sqrt(18 * h)));
  const v = vMin + Math.floor(next() * (vMax - vMin + 1));
  const kJ = (j: number) => Math.round(j) / 1000;
  const richtig = (m * G * h - 0.5 * m * v * v) / 1000;
  return {
    art: "waerme",
    strecken: [
      strecke({
        name: "Ein Wagen rollt mit Reibung ins Tal, der Zeiger zeigt sein Tempo am Fuß der Bahn",
        form: "tal",
        hoehe: h,
        masse: m,
        reibung: reibungFuerTempo(h, m, v),
        titel: `Wagen: ${zahl(m, 0)} kg, Start in ${zahl(h, 0)} m Höhe, mit Reibung`,
        hoeheMax: auffahrt(h),
        dauer: 9,
        zeigerTempo: v,
      }),
    ],
    frage: "Wie viel Energie hat die Reibung auf dem Weg nach unten in Wärme umgewandelt, in kJ?",
    richtig: kJ(richtig * 1000),
    eingabe: "zahl",
    optionen: [],
    einheit: "kJ",
    daten: { m, h, v },
    fall: "reibung",
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Pendel mit Reibung: wie hoch kommt es auf der anderen Seite?

/** Die Reibungszahl, bei der das Pendel nach einem halben Schwung noch die Höhe `ziel` (m) erreicht. */
function reibungFuerPendel(h0: number, ziel: number): number {
  let lo = 0;
  let hi = 0.2;
  const bahn = pendelBahn(1);
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    const f = fahre({ bahn, hoehe: h0, masse: 1, mu: mid, dauer: 1.4 });
    // die größte Höhe nach dem tiefsten Punkt
    const ab = f.zustaende.filter((z) => z.t > 0.5);
    const hoechst = Math.max(...ab.map((z) => z.y));
    if (hoechst > ziel) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function pendel(seed: number): Task {
  const next = zufall(seed);
  const h0 = wahl(next, [30, 40, 50]);
  const verlust = wahl(next, [10, 20, 25]);
  const richtig = (h0 * (100 - verlust)) / 100;
  return {
    art: "pendel",
    strecken: [
      strecke({
        name: "Ein Pendel mit Reibung schwingt nach rechts",
        form: "pendel",
        hoehe: h0 / 100,
        masse: 1,
        reibung: reibungFuerPendel(h0 / 100, richtig / 100),
        titel: `Pendel: Start in ${zahl(h0, 0)} cm Höhe. Bei jedem halben Schwung werden ${verlust} % der Energie zu Wärme.`,
        zeigen: ["balken"],
        dauer: 1.2,
        hoeheMax: 1,
      }),
    ],
    frage: "Wie hoch kommt das Pendel auf der anderen Seite, in cm über dem tiefsten Punkt?",
    richtig,
    eingabe: "zahl",
    optionen: [],
    einheit: "cm",
    daten: { h0, verlust },
    fall: "reibung",
  };
}

export function generate(seed: number, props: Props): Task {
  switch (props.art) {
    case "masse":
      return masse(seed);
    case "tempo":
      return tempo(seed);
    case "waerme":
      return waerme(seed);
    default:
      return pendel(seed);
  }
}

/** Ob die Antwort richtig ist. */
export function check(task: Task, answer: Answer): boolean {
  if (typeof task.richtig === "string") return answer === task.richtig;
  if (typeof answer !== "number" || !Number.isFinite(answer)) return false;
  switch (task.art) {
    case "tempo":
      return Math.abs(answer - task.richtig) <= 0.6;
    case "waerme":
      return Math.abs(answer - task.richtig) <= 0.5;
    default:
      return Math.abs(answer - task.richtig) <= 1.5;
  }
}

export const solution = (task: Task): Answer => task.richtig;

export function wrong(task: Task): Answer {
  if (typeof task.richtig === "number") return task.richtig + 7;
  return (task.optionen.map((o) => o.wert).find((w) => w !== task.richtig) ?? "A") as Answer;
}

/**
 * Die Antwort, die ein Mensch nach einer Alltagsregel gibt, ohne die Seite: der schwerere Wagen ist schneller und hat mehr
 * Energie; das Tempo aus dem Alltag ohne den Faktor 2 (v² = g·h); die Reibung macht keine Wärme (die Bewegungsenergie unten
 * ist so groß wie die Lageenergie oben); das Pendel schwingt gleich hoch zurück.
 */
export function naiv(task: Task): Answer {
  const d = task.daten;
  switch (task.art) {
    case "masse": {
      const [a, b] = [Number(d["mA"]), Number(d["mB"])];
      return a === b ? "gleich" : a > b ? "A" : "B";
    }
    case "tempo":
      return Math.sqrt(G * Number(d["h"]));
    case "waerme":
      return 0;
    default:
      return Number(d["h0"]);
  }
}

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const falsch = answer === naiv(task);
  switch (task.art) {
    case "masse":
      return task.daten["frageArt"] === "tempo"
        ? falsch
          ? "Du hast den schwereren Wagen gewählt. Prüfe oben im Bild, ob die Masse das Tempo unten ändert, und wovon es abhängt."
          : "Prüfe oben im Bild, wovon das Tempo unten abhängt: von der Höhe, von der Masse oder von beiden."
        : "Die Bewegungsenergie unten ist so groß wie die Lageenergie oben, und die wächst mit Masse und Höhe im gleichen Verhältnis. Vergleiche, um welchen Faktor sich beide Größen bei den Wagen unterscheiden.";
    case "tempo": {
      const h = Number(task.daten["h"]);
      if (typeof answer === "number" && Math.abs(answer - 2 * G * h) <= 1)
        return "Das ist v im Quadrat. Ziehe noch die Wurzel, um v zu bekommen.";
      return falsch
        ? "Du hast die Bewegungsenergie als m · v² gesetzt. Prüfe die Formel für die Bewegungsenergie noch einmal."
        : "Setze die Lageenergie oben gleich der Bewegungsenergie unten (ohne Reibung) und löse nach v auf. Die Masse kürzt sich.";
    }
    case "waerme":
      return falsch
        ? "Ohne Wärme wäre die Bewegungsenergie unten so groß wie die Lageenergie oben. Vergleiche beide Werte: Das Tempo am Zeiger gehört zu einer kleineren Bewegungsenergie."
        : "Rechne die Lageenergie oben und die Bewegungsenergie unten aus. Was von der Lageenergie nicht als Bewegungsenergie ankommt, ist Wärme geworden.";
    default:
      if (typeof answer === "number" && answer === Number(task.daten["verlust"]))
        return "Das ist der Anteil, der zu Wärme wird, in Prozent. Gesucht ist die Höhe in cm.";
      return falsch
        ? "Ohne Reibung käme das Pendel gleich hoch. Hier wird bei jedem halben Schwung ein Teil der Energie zu Wärme, die Zeichnung nennt den Anteil. Am höchsten Punkt ist nur Lageenergie, und sie ist zur Höhe proportional."
        : "Am höchsten Punkt hat das Pendel nur Lageenergie. Sie ist proportional zur Höhe. Nach dem halben Schwung ist ein Teil der Energie Wärme geworden.";
  }
}

const lang = (task: Task): string =>
  task.strecken.map((s) => `${s.titel}.`).join(" ") +
  (task.art === "waerme" ? ` Der Zeiger zeigt ${zahl(task.strecken[0]?.zeigerTempo ?? 0, 0)} m/s.` : "");

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string => {
  if (typeof answer === "number") return `${zahl(answer, 1)} ${task?.einheit ?? ""}`.trim();
  const option = task?.optionen.find((o) => o.wert === answer);
  return option ? option.text : String(answer);
};

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return {
    task: `${props.frage} ${lang(task)} ${task.frage}`,
    solution: show(task.richtig, task),
  };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben} {frage}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: lang(task), frage: task.frage };
}

const ARTEN: Art[] = ["masse", "tempo", "waerme", "pendel"];

/** Je Eintrag von about.mistakes die Antwort, die dieser Fehler gibt: nur der Eintrag der Art dieser Aufgabe. */
export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  const n = naiv(task);
  const gilt = !check(task, n);
  return ARTEN.map((art) => (art === task.art && gilt ? n : undefined));
}

const ABOUT: Record<Art, { task: string; mistake: string }> = {
  masse: {
    task: "Zwei Wagen rollen ohne Reibung aus verschiedener Höhe und mit verschiedener Masse ins Tal; Masse und Höhe stehen an den Bahnen. Das Kind wählt, wer unten schneller ist oder mehr Bewegungsenergie hat, oder „gleich“.",
    mistake: "Den schwereren Wagen gewählt: schwerer heißt schneller und mehr Energie.",
  },
  tempo: {
    task: "Ein Wagen rollt ohne Reibung ins Tal; Masse und Starthöhe stehen an der Bahn. Das Kind gibt das Tempo am Fuß in m/s an; danach fährt der Wagen in Echtzeit.",
    mistake: "Den Faktor ½ der Bewegungsenergie vergessen: v² = g·h statt v² = 2·g·h.",
  },
  waerme: {
    task: "Ein Wagen rollt mit Reibung ins Tal; Masse, Starthöhe und das Tempo am Fuß (Zeiger) stehen an der Bahn. Das Kind gibt die Wärme in kJ an.",
    mistake: "Wärme null: als bliebe die Lageenergie vollständig als Bewegungsenergie erhalten.",
  },
  pendel: {
    task: "Ein Pendel mit Reibung; Starthöhe und der Anteil Wärme je Schwung stehen an der Zeichnung. Das Kind gibt die Höhe auf der anderen Seite in cm an.",
    mistake: "Das Pendel kommt gleich hoch zurück: als gäbe es keine Reibung.",
  },
};

export const about = {
  task: Object.values(ABOUT)
    .map((a) => a.task)
    .join(" Oder: "),
  answer: "Eine Auswahl oder eine Zahl; danach „Prüfen“, und die Bahn fährt in Echtzeit.",
  correct:
    "Richtig ist, was die Rechnung aus Energie.ts für die gezeigte Bahn ergibt: Lageenergie wird zu Bewegungsenergie und Wärme, die Summe bleibt gleich.",
  mistakes: Object.values(ABOUT).map((a) => a.mistake),
};

/** Für den Test: ob zwei Zahlen nah beieinander liegen. */
export const nah = nahe;
