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
  eingabe: "wahl" | "zahl";
  optionen: { wert: string; text: string }[];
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
  const t = lo + 3 + Math.floor(next() * (hi - lo - 5));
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
// Zwei Fenster: Welches ist wärmer, welches hat mehr thermische Energie?

type FallV = "energie-trick" | "energie-gleichT" | "temp-gleich" | "temp-heiss";
const FAELLE_V: readonly FallV[] = [
  "energie-trick",
  "energie-trick",
  "energie-gleichT",
  "energie-trick",
  "temp-gleich",
  "temp-heiss",
  "energie-trick",
];

function vergleich(seed: number): Task {
  const next = zufall(seed);
  const fall = FAELLE_V[(seed - 1) % FAELLE_V.length] as FallV;
  // viele Teilchen, kühl gegen wenige, heiß: Die Reihenfolge ist gleich, ob man mit °C oder Kelvin rechnet
  const viele = wahl(next, [24, 28, 30]);
  const wenige = wahl(next, [4, 6]);
  const kalt = wahl(next, [30, 40, 50]);
  const heiss = wahl(next, [70, 80, 90]);
  let nA: number;
  let tA: number;
  let nB: number;
  let tB: number;
  let energie: boolean;
  let richtig: string;
  const vertauscht = next() < 0.5;
  if (fall === "energie-trick") {
    // viele Teilchen, kühl: mehr thermische Energie als wenige, heiß
    [nA, tA, nB, tB] = [viele, kalt, wenige, heiss];
    energie = true;
    richtig = "A";
  } else if (fall === "energie-gleichT") {
    [nA, tA, nB, tB] = [wenige, heiss, viele, heiss];
    energie = true;
    richtig = "B";
  } else if (fall === "temp-gleich") {
    [nA, tA, nB, tB] = [viele, kalt, wenige, kalt];
    energie = false;
    richtig = "gleich";
  } else {
    [nA, tA, nB, tB] = [wenige, heiss, viele, kalt];
    energie = false;
    richtig = "A";
  }
  if (vertauscht) {
    [nA, nB] = [nB, nA];
    [tA, tB] = [tB, tA];
    if (richtig === "A") richtig = "B";
    else if (richtig === "B") richtig = "A";
  }
  return {
    art: "vergleich",
    bild: bild({ name: "Zwei Fenster mit Teilchen und je einem Thermometer", modus: "zwei", nA, tA, nB, tB }),
    frage: energie
      ? "Welcher Körper hat mehr thermische Energie?"
      : "Welcher Körper hat die höhere Temperatur? Wähle „gleich“, wenn beide gleich warm sind.",
    richtig,
    eingabe: "wahl",
    optionen: [
      { wert: "A", text: "Körper A" },
      { wert: "B", text: "Körper B" },
      { wert: "gleich", text: "Beide gleich" },
    ],
    einheit: "",
    daten: { nA, tA, nB, tB, frageArt: energie ? "energie" : "temperatur", fall },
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
  return (task.optionen.map((o) => o.wert).find((w) => w !== task.richtig) ?? "A") as Answer;
}

/**
 * Die Antwort, die ein Mensch nach einer Alltagsregel gibt, ohne die Seite: Das Thermometer liest man auf den nächsten
 * beschrifteten Strich ab; der heißere Körper hat mehr Energie; die Mischtemperatur ist der Mittelwert beider Temperaturen.
 */
export function naiv(task: Task): Answer {
  const d = task.daten;
  switch (task.art) {
    case "ablesen":
      return Math.round(Number(d["t"]) / 10) * 10;
    case "vergleich": {
      const [a, b] = [Number(d["tA"]), Number(d["tB"])];
      return a === b ? "gleich" : a > b ? "A" : "B";
    }
    default:
      return (Number(d["tA"]) + Number(d["tB"])) / 2;
  }
}

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const falsch = answer === naiv(task);
  switch (task.art) {
    case "ablesen":
      return "Lies die Säule an der Skala ab. Zwischen zwei beschrifteten Strichen liegen kleine Striche: Zähle sie ab, und achte darauf, wo die Skala beginnt.";
    case "vergleich":
      if (task.daten["frageArt"] === "energie")
        return answer === "gleich"
          ? "Auch wenn die Temperaturen gleich sind: Die thermische Energie hängt auch davon ab, wie viele Teilchen es sind. Zähle sie."
          : falsch
            ? "Du hast den heißeren Körper gewählt. Die Temperatur sagt, wie schnell die Teilchen sind. Die thermische Energie hängt auch davon ab, wie viele Teilchen es sind."
            : "Die thermische Energie ist die Energie aller Teilchen zusammen. Vergleiche, wie viele Teilchen es sind und wie schnell sie sind.";
      return task.richtig === "gleich"
        ? "Lies beide Thermometer ab. Die Zahl der Teilchen ändert die Temperatur nicht."
        : "Die Temperatur sagt, wie schnell die Teilchen im Mittel sind, nicht wie viele es sind. Lies sie an den Thermometern ab.";
    default:
      return falsch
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
    task: "Zwei Fenster mit Teilchen und Thermometern. Das Kind wählt den Körper mit der höheren Temperatur oder mit mehr thermischer Energie oder „gleich“.",
    mistake: "Den heißeren Körper gewählt, auch für die thermische Energie.",
  },
  ausgleich: {
    task: "Zwei Körper mit verschieden vielen Teilchen und verschiedenen Temperaturen werden zusammengeschoben. Das Kind gibt die Endtemperatur in °C an; danach läuft der Ausgleich in Echtzeit.",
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
