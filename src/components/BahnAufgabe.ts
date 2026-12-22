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
  /** wahl: eine Auswahl; zahl: ein Feld; teile: je Wagen in `teile` eine Auswahl aus `optionen`. */
  eingabe: "wahl" | "zahl" | "teile";
  optionen: { wert: string; text: string }[];
  /** Die Wagen, zu denen je eine Auswahl gehört (nur bei `teile`). */
  teile?: string[];
  einheit: string;
  daten: Record<string, number | string>;
  fall: string;
}

const strecke = (teil: Partial<Strecke> & Pick<Strecke, "name" | "form" | "hoehe" | "masse" | "titel">): Strecke => ({
  reibung: 0,
  // ohne Fahrt nach „Prüfen“ bliebe der Balken voll Lage: die Aufgaben zeigen nur den Tacho
  zeigen: ["tacho"],
  hoeheMax: 20,
  dauer: 8,
  tachoMax: 30,
  ...teil,
});

/** Die Höhe der Auffahrt: das nächste Vielfache von 20 m über der Starthöhe. */
const auffahrt = (h: number): number => (Math.floor(h / 20) + 1) * 20;

// ---------------------------------------------------------------------------------------------------------------
// Drei Wagen: Hat Wagen B, hat Wagen C am Fuß der Bahn mehr, gleich viel oder weniger Bewegungsenergie als Wagen A?

/** Wie die Bewegungsenergie eines Wagens am Fuß im Vergleich zu Wagen A ist. */
export type Vergleich = "mehr" | "gleich" | "weniger";
const VERGLEICHE: readonly Vergleich[] = ["mehr", "gleich", "weniger"];
const MASSEN = [100, 200, 300, 400, 500, 600, 800] as const;
const HOEHEN = [5, 10, 15, 20] as const;
const VERGLEICH_TEXT: Record<Vergleich, string> = {
  mehr: "mehr als A",
  gleich: "gleich viel wie A",
  weniger: "weniger als A",
};

const vergleiche = (a: number, b: number): Vergleich => (a > b ? "mehr" : a < b ? "weniger" : "gleich");

/**
 * Ein Wagen [Masse, Höhe] mit der verlangten Bewegungsenergie im Vergleich zu A. Gleich viel heißt: Masse mal Höhe gleich, aber
 * andere Masse. Mehr oder weniger: entweder zeigen Masse und Höhe in verschiedene Richtungen, oder die Höhe ist gleich und
 * nur die Masse entscheidet. So liegen „schwerer gewinnt“ und „höher gewinnt“ nie beide richtig.
 */
function wagen(
  next: () => number,
  mA: number,
  hA: number,
  ziel: Vergleich,
  nicht: readonly number[][],
): [number, number] {
  const alle: [number, number][] = [];
  for (const m of MASSEN) for (const h of HOEHEN) if (!nicht.some(([x, y]) => x === m && y === h)) alle.push([m, h]);
  const passt = alle.filter(([m, h]) => vergleiche(m * h, mA * hA) === ziel && m !== mA);
  const gegen = passt.filter(([m, h]) => Math.sign(m - mA) === -Math.sign(h - hA) && h !== hA);
  const hoehe = passt.filter(([, h]) => h === hA);
  const art = ziel === "gleich" ? passt : next() < 0.6 && gegen.length > 0 ? gegen : hoehe.length > 0 ? hoehe : gegen;
  return wahl(next, art.length > 0 ? art : passt);
}

function masse(seed: number): Task {
  const next = zufall(seed);
  // A liegt in der Mitte: zu jedem A gibt es Wagen mit mehr, gleich viel und weniger Masse mal Höhe
  const [mA, hA] = wahl(next, [
    [300, 10],
    [400, 10],
    [400, 15],
    [300, 20],
  ] as const);
  const zielB = wahl(next, VERGLEICHE);
  const zielC = wahl(next, VERGLEICHE);
  const [mB, hB] = wagen(next, mA, hA, zielB, [[mA, hA]]);
  const [mC, hC] = wagen(next, mA, hA, zielC, [
    [mA, hA],
    [mB, hB],
  ]);
  const mach = (n: string, m: number, h: number) =>
    strecke({
      name: `Wagen ${n} rollt ohne Reibung ins Tal`,
      form: "tal",
      hoehe: h,
      masse: m,
      // die Starthöhe liest man an der Skala ab (Striche alle 5 m), die Masse steht über der Bahn
      titel: `Wagen ${n} · ${zahl(m, 0)} kg`,
      zeigen: [],
      hoeheMax: 21,
      tachoMax: 20,
    });
  return {
    art: "masse",
    strecken: [mach("A", mA, hA), mach("B", mB, hB), mach("C", mC, hC)],
    frage:
      "Wie viel Bewegungsenergie hat Wagen B am Fuß der Bahn, und wie viel Wagen C, jeweils verglichen mit Wagen A?",
    richtig: `${vergleiche(mB * hB, mA * hA)},${vergleiche(mC * hC, mA * hA)}`,
    eingabe: "teile",
    optionen: VERGLEICHE.map((v) => ({ wert: v, text: VERGLEICH_TEXT[v] })),
    teile: ["B", "C"],
    einheit: "",
    daten: { mA, hA, mB, hB, mC, hC },
    fall: `${zielB},${zielC}`,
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
  const m = wahl(next, [200, 300, 400, 500, 600, 700, 800]);
  const h = 8 + Math.floor(next() * 18);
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

/** Die Höhen der Umkehrpunkte einer Pendelfahrt in m, in ihrer Reihenfolge (ohne den Start), mit ihrer Zeit in s. */
export function umkehr(f: ReturnType<typeof fahre>): { y: number; t: number }[] {
  const z = f.zustaende;
  const liste: { y: number; t: number }[] = [];
  for (let i = 1; i < z.length - 1; i++) {
    const a = z[i - 1] as (typeof z)[number];
    const b = z[i] as (typeof z)[number];
    const c = z[i + 1] as (typeof z)[number];
    if (b.t > 0.2 && b.y >= a.y && b.y > c.y) liste.push({ y: b.y, t: b.t });
  }
  return liste;
}

/** Die Reibungszahl, bei der das Pendel nach `n` halben Schwüngen noch die Höhe `ziel` (m) erreicht. */
function reibungFuerPendel(h0: number, ziel: number, n: number): number {
  let lo = 0;
  let hi = 0.2;
  const bahn = pendelBahn(1);
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2;
    const punkte = umkehr(fahre({ bahn, hoehe: h0, masse: 1, mu: mid, dauer: 1.5 * n + 0.5 }));
    const hoechst = punkte[n - 1]?.y ?? 0;
    if (hoechst > ziel) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Ein Fall des Pendels: Starthöhe in cm, Anteil Wärme je halbem Schwung in %, Zahl der halben Schwünge. */
type Pendelfall = readonly [number, number, number];
const ZAHLWORT: Record<number, string> = { 2: "zwei", 3: "drei" };
/**
 * Die Fälle, in denen die Rechnung „jedes Mal ein Anteil der Energie, die das Pendel noch hat“ (Produkt) deutlich von
 * „die Anteile zusammenzählen“ und von „nur ein halber Schwung“ abweicht.
 */
const PENDELFAELLE: readonly Pendelfall[] = (() => {
  const liste: Pendelfall[] = [];
  for (let h0 = 30; h0 <= 60; h0 += 2)
    for (const p of [10, 15, 20, 25, 30, 40])
      for (const n of [2, 3]) {
        const genau = h0 * (1 - p / 100) ** n;
        const summe = h0 * (1 - (n * p) / 100);
        const einmal = h0 * (1 - p / 100);
        if (Math.abs(genau - summe) >= 1.5 && Math.abs(genau - einmal) >= 1.5 && summe > 0 && genau >= 5)
          liste.push([h0, p, n]);
      }
  return liste;
})();

function pendel(seed: number): Task {
  const next = zufall(seed);
  const [h0, verlust, n] = wahl(next, PENDELFAELLE);
  const richtig = Math.round(h0 * (1 - verlust / 100) ** n * 10) / 10;
  const reibung = reibungFuerPendel(h0 / 100, richtig / 100, n);
  const ende = umkehr(fahre({ bahn: pendelBahn(1), hoehe: h0 / 100, masse: 1, mu: reibung, dauer: 1.5 * n + 0.5 }))[
    n - 1
  ];
  return {
    art: "pendel",
    strecken: [
      strecke({
        name: "Ein Pendel mit Reibung schwingt hin und her",
        form: "pendel",
        hoehe: h0 / 100,
        masse: 1,
        reibung,
        titel: `Pendel: Start in ${zahl(h0, 0)} cm Höhe. Bei jedem halben Schwung werden ${verlust} % seiner Energie zu Wärme.`,
        zeigen: [],
        dauer: Math.round(((ende?.t ?? n) + 0.02) * 100) / 100,
        hoeheMax: 1,
      }),
    ],
    frage: `Wie hoch kommt das Pendel nach ${ZAHLWORT[n] ?? "zwei"} halben Schwüngen, in cm über dem tiefsten Punkt?`,
    richtig,
    eingabe: "zahl",
    optionen: [],
    einheit: "cm",
    daten: { h0, verlust, n },
    fall: String(n),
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
      return Math.abs(answer - task.richtig) <= 0.6;
  }
}

export const solution = (task: Task): Answer => task.richtig;

export function wrong(task: Task): Answer {
  if (typeof task.richtig === "number") return task.richtig + 7;
  if (task.eingabe === "teile")
    return String(task.richtig)
      .split(",")
      .map((v) => (v === "mehr" ? "weniger" : "mehr"))
      .join(",");
  return (task.optionen.map((o) => o.wert).find((w) => w !== task.richtig) ?? "A") as Answer;
}

/** Die Antwort für B und C, wenn man je Wagen eine Größe mit der von A vergleicht. */
const jeWagen = (d: Task["daten"], groesse: (m: number, h: number) => number): string =>
  ["B", "C"]
    .map((n) => vergleiche(groesse(Number(d[`m${n}`]), Number(d[`h${n}`])), groesse(Number(d["mA"]), Number(d["hA"]))))
    .join(",");

/**
 * Die Antworten, die ein Mensch nach einer Alltagsregel gibt, ohne die Seite. Je Art zwei:
 * masse: „der schwerere Wagen hat mehr Energie“, „der höhere Wagen hat mehr Energie“;
 * tempo: das Tempo ohne den Faktor 2 (v² = g·h), „so schnell wie hoch“ (v = h);
 * waerme: „die Reibung macht keine Wärme“, die Bewegungsenergie ohne den Faktor ½;
 * pendel: „das Pendel schwingt gleich hoch zurück“, „die Anteile zusammenzählen“.
 */
export function naiveLoeser(task: Task): Answer[] {
  const d = task.daten;
  switch (task.art) {
    case "masse":
      return [jeWagen(d, (m) => m), jeWagen(d, (_m, h) => h)];
    case "tempo":
      return [Math.sqrt(G * Number(d["h"])), Number(d["h"])];
    case "waerme": {
      const [m, h, v] = [Number(d["m"]), Number(d["h"]), Number(d["v"])];
      return [0, (m * G * h - m * v * v) / 1000];
    }
    default: {
      const [h0, p, n] = [Number(d["h0"]), Number(d["verlust"]), Number(d["n"])];
      return [h0, Math.round(h0 * (1 - (n * p) / 100) * 10) / 10];
    }
  }
}

/** Die erste Alltagsregel (für die Tutor-Tabelle und den Test). */
export const naiv = (task: Task): Answer => naiveLoeser(task)[0] as Answer;

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const [erste, zweite] = naiveLoeser(task);
  switch (task.art) {
    case "masse":
      if (answer === erste)
        return "Du hast nur die Massen verglichen. Die Bewegungsenergie unten ist so groß wie die Lageenergie oben, und die hängt von Masse und Höhe ab. Vergleiche für jeden Wagen Masse mal Höhe.";
      if (answer === zweite)
        return "Du hast nur die Starthöhen verglichen. Die Lageenergie oben hängt auch von der Masse ab. Vergleiche für jeden Wagen Masse mal Höhe.";
      return "Die Bewegungsenergie unten ist so groß wie die Lageenergie oben. Rechne für jeden Wagen Masse mal Höhe und vergleiche mit Wagen A.";
    case "tempo": {
      const h = Number(task.daten["h"]);
      if (typeof answer === "number" && Math.abs(answer - 2 * G * h) <= 1)
        return "Das ist v im Quadrat. Ziehe noch die Wurzel, um v zu bekommen.";
      return answer === erste
        ? "Du hast die Bewegungsenergie als m · v² gesetzt. Prüfe die Formel für die Bewegungsenergie noch einmal."
        : "Setze die Lageenergie oben gleich der Bewegungsenergie unten (ohne Reibung) und löse nach v auf. Die Masse kürzt sich.";
    }
    case "waerme":
      if (answer === erste)
        return "Ohne Wärme wäre die Bewegungsenergie unten so groß wie die Lageenergie oben. Vergleiche beide Werte: Das Tempo am Zeiger gehört zu einer kleineren Bewegungsenergie.";
      if (typeof answer === "number" && typeof zweite === "number" && Math.abs(answer - zweite) <= 0.5)
        return "In der Bewegungsenergie fehlt der Faktor ½.";
      return "Rechne die Lageenergie oben und die Bewegungsenergie unten aus. Was von der Lageenergie nicht als Bewegungsenergie ankommt, ist Wärme geworden.";
    default:
      if (typeof answer === "number" && answer === Number(task.daten["verlust"]))
        return "Das ist der Anteil, der zu Wärme wird, in Prozent. Gesucht ist die Höhe in cm.";
      if (answer === erste)
        return "Ohne Reibung käme das Pendel gleich hoch. Hier wird bei jedem halben Schwung ein Teil der Energie zu Wärme, die Zeichnung nennt den Anteil. Am höchsten Punkt ist nur Lageenergie, und sie ist zur Höhe proportional.";
      if (typeof answer === "number" && typeof zweite === "number" && Math.abs(answer - zweite) <= 0.6)
        return "Du hast die Anteile zusammengezählt. Der Anteil gilt aber bei jedem halben Schwung von der Energie, die das Pendel dann noch hat.";
      return "Am höchsten Punkt hat das Pendel nur Lageenergie, und sie ist zur Höhe proportional. Rechne halben Schwung für halben Schwung.";
  }
}

const lang = (task: Task): string =>
  task.strecken.map((s) => `${s.titel}.`).join(" ") +
  (task.art === "waerme" ? ` Der Zeiger zeigt ${zahl(task.strecken[0]?.zeigerTempo ?? 0, 0)} m/s.` : "");

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string => {
  if (typeof answer === "number") return `${zahl(answer, 1)} ${task?.einheit ?? ""}`.trim();
  if (task?.eingabe === "teile")
    return String(answer)
      .split(",")
      .map((v, i) => `${task.teile?.[i] ?? ""}: ${task.optionen.find((o) => o.wert === v)?.text ?? v}`)
      .join(", ");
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
    task: "Drei Wagen A, B und C rollen ohne Reibung aus verschiedener Höhe und mit verschiedener Masse ins Tal; Die Masse steht über jeder Bahn, die Starthöhe zeigt die Skala. Das Kind wählt für Wagen B und für Wagen C, ob er am Fuß mehr, gleich viel oder weniger Bewegungsenergie hat als Wagen A.",
    mistake: "Nur die Massen verglichen: der schwerere Wagen hat mehr Energie.",
  },
  tempo: {
    task: "Ein Wagen rollt ohne Reibung ins Tal; Masse und Starthöhe stehen an der Bahn. Das Kind gibt das Tempo am Fuß in m/s an.",
    mistake: "Den Faktor ½ der Bewegungsenergie vergessen: v² = g·h statt v² = 2·g·h.",
  },
  waerme: {
    task: "Ein Wagen rollt mit Reibung ins Tal; Masse, Starthöhe und das Tempo am Fuß (Zeiger) stehen an der Bahn. Das Kind gibt die Wärme in kJ an.",
    mistake: "Wärme null: als bliebe die Lageenergie vollständig als Bewegungsenergie erhalten.",
  },
  pendel: {
    task: "Ein Pendel mit Reibung; Starthöhe und der Anteil Wärme je halbem Schwung stehen an der Zeichnung. Das Kind gibt die Höhe nach zwei oder drei halben Schwüngen in cm an.",
    mistake: "Das Pendel kommt gleich hoch zurück: als gäbe es keine Reibung.",
  },
};

export const about = {
  task: Object.values(ABOUT)
    .map((a) => a.task)
    .join(" Oder: "),
  answer: "Eine Auswahl je Wagen oder eine Zahl; danach „Prüfen“. Beim Rennen fahren die Wagen danach in Echtzeit.",
  correct:
    "Richtig ist, was die Rechnung aus Energie.ts für die gezeigte Bahn ergibt: Lageenergie wird zu Bewegungsenergie und Wärme, die Summe bleibt gleich.",
  mistakes: Object.values(ABOUT).map((a) => a.mistake),
};

/** Für den Test: ob zwei Zahlen nah beieinander liegen. */
export const nah = nahe;
