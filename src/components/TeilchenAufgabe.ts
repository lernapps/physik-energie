// Die Logik von TeilchenAufgabe.vue: Aufgaben am Teilchenfenster und am Thermometer. Rein und deterministisch: gleicher Seed,
// gleiche Aufgabe. Die Prüfung rechnet mit Teilchen.ts, wie die Anzeige.
import { nahe, wahl, zahl, zufall } from "./Energie.ts";
import { mischTemperatur, thermischeEnergie } from "./Teilchen.ts";

export type Art = "ablesen" | "vergleich" | "ausgleich";

export interface Props {
  art: Art;
  /** Die Frage über dem Bild. */
  frage: string;
}

export type Answer = string | number;

/** Das Bild der Aufgabe: die Props von Teilchenfenster.vue. */
export interface Bild {
  name: string;
  modus: "thermometer" | "zwei" | "kontakt";
  nA: number;
  tA: number;
  nB: number;
  tB: number;
  titelA: string;
  titelB: string;
  bereichMin: number;
  bereichMax: number;
}

export interface Task {
  art: Art;
  bild: Bild;
  /** Die Frage dieser Aufgabe, zusätzlich zur Frage der Seite. */
  frage: string;
  richtig: Answer;
  /** wahl: eine Auswahl; zahl: ein Feld; teile: je Frage in `teile` eine Auswahl aus `optionen`. */
  eingabe: "wahl" | "zahl" | "teile";
  optionen: { wert: string; text: string }[];
  /** Die Teilfragen, zu denen je eine Auswahl gehört (nur bei `teile`). */
  teile?: string[];
  einheit: string;
  daten: Record<string, number | string>;
  fall: string;
}

const bild = (b: Partial<Bild> & Pick<Bild, "name" | "modus">): Bild => ({
  nA: 12,
  tA: 20,
  nB: 12,
  tB: 20,
  titelA: "",
  titelB: "",
  bereichMin: 0,
  bereichMax: 100,
  ...b,
});

// ---------------------------------------------------------------------------------------------------------------
// Thermometer ablesen: Messbereich und Skala wechseln

const BEREICHE: readonly (readonly [number, number])[] = [
  [-20, 50],
  [0, 100],
  [-10, 40],
  [0, 50],
];

function ablesen(seed: number): Task {
  const next = zufall(seed);
  const [lo, hi] = wahl(next, BEREICHE);
  // die Säule endet immer auf einem kurzen Strich (wie im Teilchenfenster: Striche alle 2 Grad bis 60 Grad Bereich, sonst
  // alle 5 Grad), nie auf einem Strich mit Zahl: Man muss die Striche abzählen
  const klein = hi - lo <= 60 ? 2 : 5;
  const gross = hi - lo <= 60 ? 10 : 20;
  const moegliche: number[] = [];
  for (let x = Math.ceil((lo + 2) / klein) * klein; x <= hi - 2; x += klein) if (x % gross !== 0) moegliche.push(x);
  const t = wahl(next, moegliche);
  return {
    art: "ablesen",
    bild: bild({ name: "Ein Thermometer mit Skala", modus: "thermometer", tA: t, bereichMin: lo, bereichMax: hi }),
    frage: "Welche Temperatur zeigt das Thermometer, in °C?",
    richtig: t,
    eingabe: "zahl",
    optionen: [],
    einheit: "°C",
    daten: { lo, hi, t },
    fall: `${lo} bis ${hi}`,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Zwei Fenster: Welcher Körper hat die höhere Temperatur, welcher mehr thermische Energie? Beides wird gefragt.

/**
 * trick: viele Teilchen, kühl gegen wenige, heiß (Temperatur und Energie zeigen auf verschiedene Körper);
 * gleichT: gleiche Temperatur, verschieden viele Teilchen; gleichN: gleich viele Teilchen, verschiedene Temperatur.
 */
type FallV = "trick" | "gleichT" | "gleichN";

function vergleich(seed: number): Task {
  const next = zufall(seed);
  const r = next();
  const fall: FallV = r < 0.5 ? "trick" : r < 0.75 ? "gleichT" : "gleichN";
  // viele Teilchen, kühl gegen wenige, heiß: Die Reihenfolge ist gleich, ob man mit °C oder Kelvin rechnet
  const viele = wahl(next, [20, 24, 28, 30]);
  const wenige = wahl(next, [4, 6]);
  const mittel = wahl(next, [10, 12, 14, 16]);
  const kalt = wahl(next, [30, 40, 50]);
  const heiss = wahl(next, [60, 70, 80, 90]);
  // Körper 1 ist der mit mehr Teilchen (bei gleichN: der kältere)
  let [n1, t1, n2, t2] = [viele, kalt, wenige, heiss];
  if (fall === "gleichT") [n1, t1, n2, t2] = [viele, heiss, wenige, heiss];
  if (fall === "gleichN") [n1, t1, n2, t2] = [mittel, kalt, mittel, heiss];
  const vergleiche = (x: number, y: number) => (x > y ? "A" : x < y ? "B" : "gleich");
  const vertauscht = next() < 0.5;
  const [nA, tA, nB, tB] = vertauscht ? [n2, t2, n1, t1] : [n1, t1, n2, t2];
  const temperatur = vergleiche(tA, tB);
  const energie = vergleiche(thermischeEnergie(nA, tA), thermischeEnergie(nB, tB));
  return {
    art: "vergleich",
    bild: bild({ name: "Zwei Fenster mit Teilchen und je einem Thermometer", modus: "zwei", nA, tA, nB, tB }),
    frage: "Welcher Körper hat die höhere Temperatur, und welcher hat mehr thermische Energie?",
    richtig: `${temperatur},${energie}`,
    eingabe: "teile",
    optionen: [
      { wert: "A", text: "Körper A" },
      { wert: "B", text: "Körper B" },
      { wert: "gleich", text: "Beide gleich" },
    ],
    teile: ["Die höhere Temperatur hat …", "Mehr thermische Energie hat …"],
    einheit: "",
    daten: { nA, tA, nB, tB, fall },
    fall,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Zusammenschieben: Welche Temperatur haben beide am Ende?

function ausgleich(seed: number): Task {
  const next = zufall(seed);
  // jede sechste Aufgabe hat gleich viele Teilchen, sonst zählt die Zahl mit
  const gleich = (seed - 1) % 6 === 5;
  const nA = wahl(next, [6, 12, 18, 24]);
  let nB = gleich ? nA : wahl(next, [6, 12, 18, 24]);
  if (!gleich && nB === nA) nB = nA === 24 ? 6 : nA + 6;
  const tA = wahl(next, [60, 70, 80, 90]);
  const tB = wahl(next, [10, 20, 30]);
  const richtig = mischTemperatur(nA, tA, nB, tB);
  return {
    art: "ausgleich",
    bild: bild({
      name: "Zwei Körper aus Teilchen mit Thermometern, die gleich zusammengeschoben werden",
      modus: "kontakt",
      nA,
      tA,
      nB,
      tB,
      titelA: `${tA} °C`,
      titelB: `${tB} °C`,
    }),
    frage:
      "Beide Körper bestehen aus demselben Stoff und werden zusammengeschoben. Welche Temperatur haben sie am Ende, in °C?",
    richtig: Math.round(richtig * 10) / 10,
    eingabe: "zahl",
    optionen: [],
    einheit: "°C",
    daten: { nA, tA, nB, tB },
    fall: nA === nB ? "gleich viele" : "verschieden viele",
  };
}

export function generate(seed: number, props: Props): Task {
  switch (props.art) {
    case "ablesen":
      return ablesen(seed);
    case "vergleich":
      return vergleich(seed);
    default:
      return ausgleich(seed);
  }
}

/** Ob die Antwort richtig ist. */
export function check(task: Task, answer: Answer): boolean {
  if (typeof task.richtig === "string") return answer === task.richtig;
  if (typeof answer !== "number" || !Number.isFinite(answer)) return false;
  if (task.art === "ablesen") return Math.abs(answer - task.richtig) <= 1.5;
  return Math.abs(answer - task.richtig) <= 2;
}

export const solution = (task: Task): Answer => task.richtig;

export function wrong(task: Task): Answer {
  if (typeof task.richtig === "number") return task.richtig + 12;
  if (task.eingabe === "teile")
    return String(task.richtig)
      .split(",")
      .map((v) => (v === "A" ? "B" : "A"))
      .join(",");
  return (task.optionen.map((o) => o.wert).find((w) => w !== task.richtig) ?? "A") as Answer;
}

/**
 * Die Antworten, die ein Mensch nach einer Alltagsregel gibt, ohne die Seite. ablesen: den nächsten beschrifteten Strich
 * nehmen; vergleich: „der heißere Körper hat auch mehr Energie“, „mehr Teilchen heißt wärmer und mehr Energie“;
 * ausgleich: der Mittelwert beider Temperaturen.
 */
export function naiveLoeser(task: Task): Answer[] {
  const d = task.daten;
  const vergleiche = (x: number, y: number) => (x > y ? "A" : x < y ? "B" : "gleich");
  switch (task.art) {
    case "ablesen":
      return [Math.round(Number(d["t"]) / 10) * 10];
    case "vergleich": {
      const t = vergleiche(Number(d["tA"]), Number(d["tB"]));
      const n = vergleiche(Number(d["nA"]), Number(d["nB"]));
      return [`${t},${t}`, `${n},${n}`];
    }
    default:
      return [(Number(d["tA"]) + Number(d["tB"])) / 2];
  }
}

/** Die erste Alltagsregel (für die Tutor-Tabelle). */
export const naiv = (task: Task): Answer => naiveLoeser(task)[0] as Answer;

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const [erste, zweite] = naiveLoeser(task);
  switch (task.art) {
    case "ablesen":
      return "Lies die Säule an der Skala ab. Zwischen zwei beschrifteten Strichen liegen kleine Striche: Zähle sie ab, und achte darauf, wo die Skala beginnt.";
    case "vergleich": {
      if (answer === erste)
        return "Bei der Energie hast du dasselbe gewählt wie bei der Temperatur. Die Temperatur sagt, wie schnell die Teilchen im Mittel sind. Die thermische Energie hängt auch davon ab, wie viele Teilchen es sind.";
      if (answer === zweite)
        return "Du hast beide Male den Körper mit mehr Teilchen gewählt. Die Temperatur hängt nicht von der Zahl der Teilchen ab: Lies sie an den Thermometern ab.";
      const [t] = String(answer).split(",");
      const [tRichtig] = String(task.richtig).split(",");
      return t !== tRichtig
        ? "Lies beide Thermometer ab. Die Zahl der Teilchen ändert die Temperatur nicht."
        : "Die thermische Energie ist die Energie aller Teilchen zusammen. Vergleiche, wie viele Teilchen es sind und wie schnell sie sind.";
    }
    default:
      return answer === erste
        ? "Das ist der Mittelwert der beiden Temperaturen. Er gilt nur, wenn beide Körper gleich viele Teilchen haben. Ein Körper mit mehr Teilchen bringt mehr thermische Energie mit und bestimmt die Endtemperatur stärker."
        : "Die thermische Energie bleibt beim Zusammenschieben gleich und verteilt sich auf alle Teilchen. Wer mehr Teilchen hat, zählt mehr mit.";
  }
}

const lang = (task: Task): string => {
  const b = task.bild;
  if (task.art === "ablesen")
    return `Ein Thermometer mit der Skala von ${b.bereichMin} bis ${b.bereichMax} Grad Celsius. Die Säule zeigt ${zahl(b.tA, 0)} Grad.`;
  return `Körper A hat ${b.nA} Teilchen bei ${b.tA} Grad Celsius, Körper B hat ${b.nB} Teilchen bei ${b.tB} Grad Celsius.`;
};

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string => {
  if (typeof answer === "number") return `${zahl(answer, 1)} ${task?.einheit ?? ""}`.trim();
  if (task?.eingabe === "teile")
    return String(answer)
      .split(",")
      .map((v, i) => `${task.teile?.[i] ?? ""} ${task.optionen.find((o) => o.wert === v)?.text ?? v}`)
      .join("; ");
  const option = task?.optionen.find((o) => o.wert === answer);
  return option ? option.text : String(answer);
};

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${props.frage} ${lang(task)} ${task.frage}`, solution: show(task.richtig, task) };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben} {frage}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: lang(task), frage: task.frage };
}

const ARTEN: Art[] = ["ablesen", "vergleich", "ausgleich"];

/** Je Eintrag von about.mistakes die Antwort, die dieser Fehler gibt: nur der Eintrag der Art dieser Aufgabe. */
export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  const n = naiv(task);
  const gilt = !check(task, n);
  return ARTEN.map((art) => (art === task.art && gilt ? n : undefined));
}

const ABOUT: Record<Art, { task: string; mistake: string }> = {
  ablesen: {
    task: "Ein Thermometer mit Skala und Säule, Messbereich wechselt. Das Kind gibt die Temperatur in °C an.",
    mistake: "Den nächsten beschrifteten Strich genommen, ohne die kleinen Striche zu zählen.",
  },
  vergleich: {
    task: "Zwei Fenster mit Teilchen und Thermometern. Das Kind wählt, welcher Körper die höhere Temperatur hat und welcher mehr thermische Energie, jeweils oder „gleich“.",
    mistake: "Den heißeren Körper gewählt, auch für die thermische Energie.",
  },
  ausgleich: {
    task: "Zwei Körper mit verschieden vielen Teilchen und verschiedenen Temperaturen werden zusammengeschoben. Das Kind gibt die Endtemperatur in °C an.",
    mistake: "Den Mittelwert der Temperaturen genommen, ohne die Zahl der Teilchen zu beachten.",
  },
};

export const about = {
  task: Object.values(ABOUT)
    .map((a) => a.task)
    .join(" Oder: "),
  answer: "Eine Zahl oder eine Auswahl; danach „Prüfen“.",
  correct:
    "Richtig ist, was die Rechnung aus Teilchen.ts ergibt: Die thermische Energie (Teilchen mal Temperatur in Kelvin) bleibt, und die Temperatur gleicht sich aus.",
  mistakes: Object.values(ABOUT).map((a) => a.mistake),
};

/** Für den Test. */
export const nah = nahe;
export const energieVon = thermischeEnergie;
