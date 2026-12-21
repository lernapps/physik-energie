// Die Logik von MixAufgabe.vue: Aufgaben am Gemeinde-Mix. Rein und deterministisch: gleicher Seed, gleiche Aufgabe. Die Prüfung
// rechnet mit Gemeinde.ts, wie die Anzeige. Es gibt kein „bestes“ Ergebnis: Die Prüfung fragt nach einer Eigenschaft (der Mix
// hält die Grenzen ein), und mehrere Mixe sind richtig.
import { lesen, zahl } from "./Energie.ts";
import { GRENZEN, SCHRITTE, alleMixe, erfuellt, rechne, wuerfleTag } from "./Gemeinde.ts";
import type { Grenzen, Mix, Tag } from "./Gemeinde.ts";

export type Art = "kriterium" | "speicher";

export interface Props {
  art: Art;
  /** Die Frage über dem Bild. */
  frage: string;
}

export type Answer = string | number;

export interface Task {
  art: Art;
  /** Die Nummer des gewürfelten Tages (die Bild-Komponente rechnet mit ihr). */
  tagNr: number;
  /** Der Mix am Start der Regler; bei „speicher“ sind Wind und Sonne vorgegeben. */
  start: Mix;
  /** Ob nur der Speicher einstellbar ist. */
  nurSpeicher: boolean;
  grenzen: Grenzen;
  /** Die Ziele der Gemeinde als Text in der Zeichnung. */
  ziele: string;
  frage: string;
  richtig: Answer;
  eingabe: "mix" | "zahl";
  einheit: string;
  daten: Record<string, number | string>;
}

const mixText = (m: Mix): string => `${m.wind},${m.solar},${m.speicher}`;
const mixLesen = (a: string): Mix | undefined => {
  const t = a.split(",").map(lesen);
  if (t.length !== 3 || t.some((x) => !Number.isFinite(x))) return undefined;
  return { wind: t[0] as number, solar: t[1] as number, speicher: t[2] as number };
};

const tagVon = (nr: number): Tag => wuerfleTag(nr);

// ---------------------------------------------------------------------------------------------------------------
// Einen Mix finden, der die Grenzen einhält

/** Die Fläche, bis zu der der Mix wachsen darf, so gewählt, dass es einige, aber nicht zu viele Lösungen gibt. */
function ziele(seed: number): { tagNr: number; grenzen: Grenzen; text: string; loesung: Mix; anzahl: number } {
  const typ = (seed - 1) % 3;
  for (let versuch = 0; versuch < 200; versuch++) {
    const tagNr = seed + versuch * 100;
    const tag = tagVon(tagNr);
    const tagesBedarf = tag.bedarfMittel * 24;
    const alle = alleMixe().map((m) => ({ m, e: rechne(tag, m) }));
    for (const flaeche of [15, 20, 25, 30]) {
      const grenzen: Grenzen =
        typ === 0
          ? { zukaufMax: Math.round(tagesBedarf * 0.2), flaecheMax: flaeche }
          : typ === 1
            ? { co2Max: Math.round(tagesBedarf * 0.06), flaecheMax: flaeche }
            : { zukaufMax: Math.round(tagesBedarf * 0.4), abgeregeltMax: 20, flaecheMax: flaeche };
      const gut = alle.filter((x) => erfuellt(x.e, grenzen));
      // mehrere, voneinander verschiedene Lösungen: nicht nur der Maximalausbau mit allen Windrädern
      if (gut.length >= 8 && gut.length <= 700 && gut.filter((x) => x.m.wind < GRENZEN.wind[1]).length >= 6) {
        // die Lösung der Aufgabe: der Mix mit der kleinsten Fläche, dann dem kleinsten Speicher
        const best = [...gut].sort((a, b) => a.e.flaeche - b.e.flaeche || a.m.speicher - b.m.speicher)[0]!;
        const teile: string[] = [];
        if (grenzen.zukaufMax !== undefined) teile.push(`Zukauf höchstens ${grenzen.zukaufMax} MWh`);
        if (grenzen.co2Max !== undefined) teile.push(`CO2 höchstens ${grenzen.co2Max} t`);
        if (grenzen.abgeregeltMax !== undefined) teile.push(`höchstens ${grenzen.abgeregeltMax} MWh Strom weggeworfen`);
        teile.push(`Fläche höchstens ${grenzen.flaecheMax} ha`);
        return {
          tagNr,
          grenzen,
          text: `Ziele der Gemeinde: ${teile.join(", ")}.`,
          loesung: best.m,
          anzahl: gut.length,
        };
      }
    }
  }
  throw new Error("keine Aufgabe gefunden");
}

function kriterium(seed: number): Task {
  const z = ziele(seed);
  return {
    art: "kriterium",
    tagNr: z.tagNr,
    start: { wind: 0, solar: 0, speicher: 0 },
    nurSpeicher: false,
    grenzen: z.grenzen,
    ziele: z.text,
    frage: "Stelle Windräder, Solaranlagen und Speicher so ein, dass die Ziele der Gemeinde an diesem Tag gelten.",
    richtig: mixText(z.loesung),
    eingabe: "mix",
    einheit: "",
    daten: { loesungen: z.anzahl },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Wie groß muss der Speicher sein?

/** Der kleinste Speicher auf dem Raster, bei dem der Zukauf höchstens 1 MWh ist, oder undefined. */
function kleinsterSpeicher(tag: Tag, wind: number, solar: number): number | undefined {
  for (let sp = GRENZEN.speicher[0]; sp <= GRENZEN.speicher[1]; sp += SCHRITTE.speicher)
    if (rechne(tag, { wind, solar, speicher: sp }).zukauf <= 1) return sp;
  return undefined;
}

function speicher(seed: number): Task {
  for (let versuch = 0; versuch < 400; versuch++) {
    const tagNr = seed + versuch * 100;
    const tag = tagVon(tagNr);
    // Wind und Sonne zusammen liefern über den Tag genug, aber nicht zur richtigen Zeit; je Seed beginnt die Liste woanders
    const paare = [
      [0, 20],
      [0, 26],
      [2, 14],
      [1, 20],
      [3, 8],
      [1, 12],
      [4, 10],
      [2, 20],
    ] as const;
    for (let k = 0; k < paare.length; k++) {
      const [wind, solar] = paare[(seed + k) % paare.length] as readonly [number, number];
      const sp = kleinsterSpeicher(tag, wind, solar);
      const ohne = rechne(tag, { wind, solar, speicher: 0 });
      if (sp !== undefined && sp >= 15 && sp <= 60 && ohne.zukauf > 20)
        return {
          art: "speicher",
          tagNr,
          start: { wind, solar, speicher: 0 },
          nurSpeicher: true,
          grenzen: { zukaufMax: 1 },
          ziele: `Ziel der Gemeinde: kein Strom zukaufen (höchstens 1 MWh). Wind und Sonne sind vorgegeben: ${wind} Windräder, ${solar} MW Solar.`,
          frage: "Wie viele MWh muss der Speicher mindestens fassen? Antworte in Schritten von 5 MWh.",
          richtig: sp,
          eingabe: "zahl",
          einheit: "MWh",
          daten: { wind, solar, tagNr },
        };
    }
  }
  throw new Error("keine Aufgabe gefunden");
}

const gemerkt = new Map<string, Task>();

/** Die Aufgabe zu einem Seed; die Suche ist teuer, darum wird sie je Seed nur einmal gerechnet (das Ergebnis ist immer gleich). */
export function generate(seed: number, props: Props): Task {
  const schluessel = `${props.art}:${seed}`;
  let t = gemerkt.get(schluessel);
  if (t === undefined) {
    t = props.art === "kriterium" ? kriterium(seed) : speicher(seed);
    gemerkt.set(schluessel, t);
  }
  return t;
}

/** Ob die Antwort richtig ist. */
export function check(task: Task, answer: Answer): boolean {
  const tag = tagVon(task.tagNr);
  if (task.art === "kriterium") {
    if (typeof answer !== "string") return false;
    const m = mixLesen(answer);
    return m !== undefined && erfuellt(rechne(tag, m), task.grenzen);
  }
  if (typeof answer !== "number" || !Number.isFinite(answer)) return false;
  // ein Speicher, der reicht, aber nicht mehr als 10 MWh größer ist als nötig
  const soll = task.richtig as number;
  return answer >= soll && answer <= soll + 10;
}

export const solution = (task: Task): Answer => task.richtig;

export function wrong(task: Task): Answer {
  return task.art === "kriterium" ? "0,0,0" : 0;
}

/**
 * Die Antwort, die ein Mensch nach einer Alltagsregel gibt, ohne die Seite: „Je mehr, desto besser“, also alles auf
 * Maximum (der Mix hält die Fläche nicht ein); oder der Speicher so groß wie möglich.
 */
export function naiv(task: Task): Answer {
  return task.art === "kriterium"
    ? mixText({ wind: GRENZEN.wind[1], solar: GRENZEN.solar[1], speicher: GRENZEN.speicher[1] })
    : GRENZEN.speicher[1];
}

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const tag = tagVon(task.tagNr);
  if (task.art === "speicher") {
    const sp = typeof answer === "number" ? answer : 0;
    const e = rechne(tag, { ...task.start, speicher: sp });
    void e;
    return sp < (task.richtig as number)
      ? `Mit ${zahl(sp, 0)} MWh reicht der Speicher nicht, die Gemeinde muss noch zukaufen. Ein Speicher füllt sich nur mit dem, was über dem Bedarf liegt, und gibt es später wieder ab. Schätze, wie viel Energie in den Stunden fehlt, in denen die Anlagen zu wenig liefern, und beachte, dass beim Laden und Entladen Energie zu Wärme wird.`
      : "Ein so großer Speicher wird an diesem Tag nie voll. Schätze, wie viel Energie in den Stunden fehlt, in denen die Anlagen zu wenig liefern, und beachte die Verluste beim Laden und Entladen.";
  }
  const m = typeof answer === "string" ? mixLesen(answer) : undefined;
  if (m === undefined) return "Stelle die drei Regler ein, bevor du prüfst.";
  const e = rechne(tag, m);
  const g = task.grenzen;
  const teile: string[] = [];
  if (g.zukaufMax !== undefined && e.zukauf > g.zukaufMax + 1e-9)
    teile.push(`Es werden ${zahl(e.zukauf, 0)} MWh zugekauft, erlaubt sind ${g.zukaufMax}.`);
  if (g.co2Max !== undefined && e.co2 > g.co2Max + 1e-9)
    teile.push(`Es entstehen ${zahl(e.co2, 0)} t CO2, erlaubt sind ${g.co2Max}.`);
  if (g.abgeregeltMax !== undefined && e.abgeregelt > g.abgeregeltMax + 1e-9)
    teile.push(`Es werden ${zahl(e.abgeregelt, 0)} MWh Strom weggeworfen, erlaubt sind ${g.abgeregeltMax}.`);
  if (g.flaecheMax !== undefined && e.flaeche > g.flaecheMax + 1e-9)
    teile.push(`Der Mix braucht ${zahl(e.flaeche, 0)} ha, erlaubt sind ${g.flaecheMax}.`);
  return `${teile.join(" ")} Ziele hängen zusammen: Was ein Ziel verbessert, kann ein anderes verschlechtern. Suche einen Mix, der alle Ziele zugleich erfüllt.`;
}

const lang = (task: Task): string => `${task.ziele} Tag ${task.tagNr}.`;

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string => {
  if (typeof answer === "number") return `${zahl(answer, 0)} ${task?.einheit ?? ""}`.trim();
  const m = mixLesen(answer);
  return m ? `${m.wind} Windräder, ${m.solar} MW Solar, ${m.speicher} MWh Speicher` : answer;
};

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${props.frage} ${lang(task)} ${task.frage}`, solution: show(task.richtig, task) };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben} {frage}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: lang(task), frage: task.frage };
}

const ARTEN: Art[] = ["kriterium", "speicher"];

/** Je Eintrag von about.mistakes die Antwort, die dieser Fehler gibt: nur der Eintrag der Art dieser Aufgabe. */
export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  const n = naiv(task);
  const gilt = !check(task, n);
  return ARTEN.map((art) => (art === task.art && gilt ? n : undefined));
}

const ABOUT: Record<Art, { task: string; mistake: string }> = {
  kriterium: {
    task: "Eine Gemeinde mit einem gewürfelten Tag (Wetter, Bedarf) und Zielen (zum Beispiel Zukauf, CO2, Fläche). Das Kind stellt Windräder, Solaranlagen und Speicher so ein, dass alle Ziele erfüllt sind. Mehrere Mixe sind richtig.",
    mistake: "Alles auf Maximum gestellt: je mehr, desto besser, und dabei die Fläche vergessen.",
  },
  speicher: {
    task: "Wind und Sonne sind vorgegeben. Das Kind gibt an, wie groß der Speicher mindestens sein muss, damit nichts zugekauft wird.",
    mistake: "Den größten Speicher gewählt, statt die Lücke der Nacht abzuschätzen.",
  },
};

export const about = {
  task: Object.values(ABOUT)
    .map((a) => a.task)
    .join(" Oder: "),
  answer: "Drei Regler oder eine Zahl; danach „Prüfen“. Erst danach zeigt das Bild Speicher und Zukauf.",
  correct:
    "Richtig ist jeder Mix, bei dem die Rechnung aus Gemeinde.ts alle Ziele einhält (Eigenschaft, nicht eine einzelne Lösung); beim Speicher jede Größe, die reicht und höchstens 10 MWh über dem nötigen Wert liegt.",
  mistakes: Object.values(ABOUT).map((a) => a.mistake),
};
