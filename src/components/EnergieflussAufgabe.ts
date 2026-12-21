// Die Logik von EnergieflussAufgabe.vue: Aufgaben am Energieflussdiagramm. Rein und deterministisch: gleicher Seed,
// gleiche Aufgabe. Die Werte stehen als Kästchen im Bild (Breite der Pfeile), nicht im Aufgabentext.
import { bilanzStimmt, falscheKaesten, hinein, mischen, wahl, zahl, zufall } from "./Energie.ts";
import type { Fluss } from "./Energie.ts";

export type Art = "bilanz" | "fehler" | "wirkungsgrad" | "vergleich" | "kette" | "gesamt";

export interface Props {
  art: Art;
  /** Die Frage über dem Bild. */
  frage: string;
}

export type Answer = string | number;

/** Ein Bild: die Props von Energiefluss.vue. */
export interface Bild {
  name: string;
  einheit: string;
  zelle: number;
  kasten: string[];
  fluss: Fluss;
  eingangName: string;
  nutzNamen: string[];
  /** Mit dem Regler stellbar: der Pfeil, den Lernende einstellen. */
  regler?: { art: "nutz" | "abwaerme"; i: number };
  zahlen: boolean;
  titel: string;
  /** Nur Kästen und gleich breite Pfeile: die Breite sagt nichts, die Beschriftung trägt die Aufgabe. */
  schematisch?: boolean;
}

export interface Task {
  art: Art;
  bilder: Bild[];
  richtig: Answer;
  eingabe: "wahl" | "regler" | "zahl";
  optionen: { wert: string; text: string }[];
  einheit: string;
  daten: Record<string, number | string>;
  fall: string;
}

// ---------------------------------------------------------------------------------------------------------------
// Geräte: gerundete Richtwerte des Wirkungsgrads (Umweltbundesamt, Fraunhofer ISE, Herstellerangaben), in Prozent

interface Geraet {
  name: string;
  ein: string;
  aus: string;
  /** Wirkungsgrad in Prozent, gerundet. */
  eta: number;
}
const GERAETE: readonly Geraet[] = [
  { name: "Glühlampe", ein: "elektrisch", aus: "Licht", eta: 5 },
  { name: "LED-Lampe", ein: "elektrisch", aus: "Licht", eta: 20 },
  { name: "Elektromotor", ein: "elektrisch", aus: "Bewegung", eta: 90 },
  { name: "Ottomotor", ein: "chemisch", aus: "Bewegung", eta: 25 },
  { name: "Dieselmotor", ein: "chemisch", aus: "Bewegung", eta: 40 },
  { name: "Wasserkocher", ein: "elektrisch", aus: "thermisch", eta: 90 },
  { name: "Solarzelle", ein: "Strahlung", aus: "elektrisch", eta: 20 },
  { name: "Dampfturbine", ein: "thermisch", aus: "Bewegung", eta: 45 },
  { name: "Akku beim Laden", ein: "elektrisch", aus: "chemisch", eta: 90 },
  { name: "Generator", ein: "Bewegung", aus: "elektrisch", eta: 95 },
];

interface Kette {
  name: string;
  kasten: string[];
  /** Formen: Eingang, dann nach jedem Kasten eine. */
  formen: string[];
  ein: number;
  nutz: number[];
  abwaerme: number[];
  /** Einheit und mögliche Größen eines Kästchens. */
  einheit: string;
  zellen: number[];
}
const KETTEN: readonly Kette[] = [
  {
    name: "Kohlekraftwerk",
    kasten: ["Kessel", "Turbine", "Generator"],
    formen: ["chemisch", "thermisch", "Bewegung", "elektrisch"],
    ein: 16,
    nutz: [14, 7, 6],
    abwaerme: [2, 7, 1],
    einheit: "MJ",
    zellen: [50, 100, 200],
  },
  {
    name: "Gaskraftwerk",
    kasten: ["Brenner", "Turbine", "Generator"],
    formen: ["chemisch", "thermisch", "Bewegung", "elektrisch"],
    ein: 16,
    nutz: [15, 9, 8],
    abwaerme: [1, 6, 1],
    einheit: "MJ",
    zellen: [50, 100, 200],
  },
  {
    name: "Wasserkraftwerk",
    kasten: ["Turbine", "Generator"],
    formen: ["Lage", "Bewegung", "elektrisch"],
    ein: 16,
    nutz: [14, 13],
    abwaerme: [2, 1],
    einheit: "MJ",
    zellen: [50, 100, 200],
  },
  {
    name: "Holzkraftwerk",
    kasten: ["Ofen", "Turbine", "Generator"],
    formen: ["chemisch", "thermisch", "Bewegung", "elektrisch"],
    ein: 16,
    nutz: [14, 6, 5],
    abwaerme: [2, 8, 1],
    einheit: "MJ",
    zellen: [50, 100, 200],
  },
  {
    name: "Elektroauto",
    kasten: ["Akku", "Motor"],
    formen: ["chemisch", "elektrisch", "Bewegung"],
    ein: 16,
    nutz: [14, 12],
    abwaerme: [2, 2],
    einheit: "kJ",
    zellen: [10, 20, 50],
  },
];

const ALLE_FORMEN = ["chemisch", "thermisch", "Bewegung", "elektrisch", "Strahlung", "Lage"] as const;

const bild = (b: Partial<Bild> & Pick<Bild, "kasten" | "fluss" | "eingangName" | "nutzNamen" | "name">): Bild => ({
  einheit: "kJ",
  zelle: 10,
  zahlen: false,
  titel: "",
  ...b,
});

/** Die Zahl der Kästchen eines Geräts für einen gewürfelten Eingang (mindestens ein Kästchen Nutzen). */
const zellen = (eta: number, ein: number): number => Math.max(1, Math.round((eta * ein) / 100));

// ---------------------------------------------------------------------------------------------------------------

function bilanz(seed: number): Task {
  const next = zufall(seed);
  const k = wahl(next, KETTEN);
  const unbekannt = next() < 0.5 ? "ausgang" : "abwaerme";
  const i = Math.floor(next() * k.kasten.length);
  const fluss: Fluss = { ein: k.ein, nutz: [...k.nutz], abwaerme: [...k.abwaerme] };
  // Zelle: die Größe der Kästchen wechselt je Seed, das Bild zeigt sie im Maßstab
  const zelle = wahl(next, k.zellen);
  let richtig: number;
  if (unbekannt === "ausgang") {
    richtig = fluss.nutz[i] as number;
    fluss.nutz[i] = 0;
  } else {
    richtig = fluss.abwaerme[i] as number;
    fluss.abwaerme[i] = 0;
  }
  return {
    art: "bilanz",
    bilder: [
      bild({
        name: `${k.name}: Energieflussdiagramm mit einem fehlenden Pfeil`,
        kasten: k.kasten,
        fluss,
        zelle,
        einheit: k.einheit,
        eingangName: k.formen[0] as string,
        nutzNamen: k.formen.slice(1),
        regler: { art: unbekannt === "ausgang" ? "nutz" : "abwaerme", i },
      }),
    ],
    richtig,
    eingabe: "regler",
    optionen: [],
    einheit: "Kästchen",
    daten: { geraet: k.name, unbekannt, ein: k.ein, zelle },
    fall: unbekannt,
  };
}

function fehler(seed: number): Task {
  const next = zufall(seed);
  const k = wahl(
    next,
    KETTEN.filter((x) => x.kasten.length >= 3),
  );
  const fluss: Fluss = { ein: k.ein, nutz: [...k.nutz], abwaerme: [...k.abwaerme] };
  // jede dritte Aufgabe hat keinen Fehler
  const ohne = seed % 4 === 0;
  let richtig = "keiner";
  if (!ohne) {
    const i = Math.floor(next() * k.kasten.length);
    const d = next() < 0.5 ? -1 : 1;
    const betrag = 1 + Math.floor(next() * 2);
    // der Fehler steckt im Abwärmepfeil des Kastens i: Energie verschwindet (kleiner) oder entsteht (größer)
    fluss.abwaerme[i] = Math.max(1, (fluss.abwaerme[i] as number) + d * betrag);
    if (fluss.abwaerme[i] === k.abwaerme[i]) fluss.abwaerme[i] = (fluss.abwaerme[i] as number) + 1;
    richtig = k.kasten[i] as string;
  }
  const optionen = [...k.kasten, "keiner"].map((n) => ({
    wert: n,
    text: n === "keiner" ? "In keinem Kasten" : `Im Kasten „${n}“`,
  }));
  return {
    art: "fehler",
    bilder: [
      bild({
        name: `${k.name}: Energieflussdiagramm`,
        kasten: k.kasten,
        fluss,
        zelle: wahl(next, k.zellen),
        einheit: k.einheit,
        eingangName: k.formen[0] as string,
        nutzNamen: k.formen.slice(1),
      }),
    ],
    richtig,
    eingabe: "wahl",
    optionen,
    einheit: "",
    daten: { geraet: k.name, falsch: falscheKaesten(fluss).join(",") },
    fall: ohne ? "ohne" : "mit",
  };
}

function wirkungsgrad(seed: number): Task {
  const next = zufall(seed);
  const g = wahl(next, GERAETE);
  const ein = wahl(next, [8, 10, 12, 16]);
  const nutz = zellen(g.eta, ein);
  const fluss: Fluss = { ein, nutz: [nutz], abwaerme: [ein - nutz] };
  return {
    art: "wirkungsgrad",
    bilder: [
      bild({
        name: `${g.name}: Energieflussdiagramm`,
        kasten: [g.name],
        fluss,
        zelle: wahl(next, [10, 20, 50, 100]),
        eingangName: g.ein,
        nutzNamen: [g.aus],
      }),
    ],
    richtig: Math.round((nutz / ein) * 100),
    eingabe: "zahl",
    optionen: [],
    einheit: "%",
    daten: { geraet: g.name, ein, nutz },
    fall: "gerundet",
  };
}

/** Das Urteil über zwei Geräte: Wer hat den besseren Wirkungsgrad? Die Größe der Kästchen sagt es nicht. */
function vergleich(seed: number): Task {
  const next = zufall(seed);
  const falle = ["trick", "trick", "gleich", "trick", "einfach"] as const;
  const fall = falle[(seed - 1) % falle.length] ?? "trick";
  const erstes = wahl(next, GERAETE);
  const zweites = wahl(
    next,
    GERAETE.filter((g) => Math.abs(g.eta - erstes.eta) >= 20),
  );
  // schlecht: das Gerät mit dem schlechteren Wirkungsgrad, gut: das mit dem besseren
  const [schlecht, gut] = erstes.eta < zweites.eta ? [erstes, zweites] : [zweites, erstes];
  let einS = 16;
  let einG = 16;
  let nutzS = zellen(schlecht.eta, 16);
  let nutzG = zellen(gut.eta, 16);
  let zS = 10;
  let zG = 10;
  let nameS = schlecht.name;
  let nameG = gut.name;
  let eingS = schlecht.ein;
  let ausS = schlecht.aus;
  let eingG = gut.ein;
  let ausG = gut.aus;
  if (fall === "gleich") {
    // beide nutzen denselben Anteil, nur die Größen sind verschieden
    const anteil = wahl(next, [25, 50]);
    einS = 16;
    einG = wahl(next, [8, 12]);
    nutzS = (16 * anteil) / 100;
    nutzG = (einG * anteil) / 100;
    nameS = "Gerät";
    nameG = "Gerät";
    eingS = eingG = "elektrisch";
    ausS = ausG = "Bewegung";
    zS = wahl(next, [10, 20, 50]);
    zG = zS === 10 ? 20 : 10;
  } else if (fall === "trick") {
    // das Gerät mit dem schlechteren Wirkungsgrad nutzt in J mehr: seine Kästchen sind größer
    zG = wahl(next, [10, 20]);
    zS = wahl(next, [50, 100]);
    while (nutzS * zS <= nutzG * zG && zS < 1000) zS *= 2;
  } else {
    zS = wahl(next, [10, 20]);
    zG = wahl(next, [50, 100]);
  }
  const mach = (
    name: string,
    ein: number,
    nutz: number,
    zelle: number,
    eing: string,
    aus: string,
    titel: string,
  ): Bild =>
    bild({
      name: `Gerät ${titel}: Energieflussdiagramm`,
      kasten: [name],
      fluss: { ein, nutz: [nutz], abwaerme: [ein - nutz] },
      zelle,
      eingangName: eing,
      nutzNamen: [aus],
      titel,
    });
  const tausch = next() < 0.5;
  const schlechtes = (t: string) => mach(nameS, einS, nutzS, zS, eingS, ausS, t);
  const gutes = (t: string) => mach(nameG, einG, nutzG, zG, eingG, ausG, t);
  const bilder = tausch ? [gutes("A"), schlechtes("B")] : [schlechtes("A"), gutes("B")];
  const [bA, bB] = bilder as [Bild, Bild];
  const eta = (b: Bild) => (b.fluss.nutz[0] as number) / b.fluss.ein;
  const richtig = Math.abs(eta(bA) - eta(bB)) < 1e-9 ? "gleich" : eta(bA) > eta(bB) ? "A" : "B";
  return {
    art: "vergleich",
    bilder,
    richtig,
    eingabe: "wahl",
    optionen: [
      { wert: "A", text: "Gerät A" },
      { wert: "B", text: "Gerät B" },
      { wert: "gleich", text: "Beide gleich" },
    ],
    einheit: "",
    daten: {
      einA: bA.fluss.ein,
      nutzA: bA.fluss.nutz[0] as number,
      zelleA: bA.zelle,
      einB: bB.fluss.ein,
      nutzB: bB.fluss.nutz[0] as number,
      zelleB: bB.zelle,
    },
    fall,
  };
}

const FORMNAME: Record<string, string> = {
  chemisch: "chemische Energie",
  thermisch: "thermische Energie",
  Bewegung: "Bewegungsenergie",
  elektrisch: "elektrische Energie",
  Strahlung: "Strahlungsenergie",
  Lage: "Lageenergie",
};

function kette(seed: number): Task {
  const next = zufall(seed);
  const k = wahl(next, KETTEN);
  const verdeckt = 1 + Math.floor(next() * (k.formen.length - 1));
  const richtig = k.formen[verdeckt] as string;
  const namen = k.formen.map((f, j) => (j === verdeckt ? "?" : f));
  // Antworten: die verdeckte Form und drei andere Formen, die in dieser Kette nicht vorkommen
  const rest = ALLE_FORMEN.filter((f) => !k.formen.includes(f));
  const falsche = mischen(next, rest).slice(0, 3);
  const optionen = mischen(next, [richtig, ...falsche]).map((f) => ({ wert: f, text: FORMNAME[f] ?? f }));
  return {
    art: "kette",
    bilder: [
      bild({
        name: `${k.name}: Energieflussdiagramm, eine Energieform ist verdeckt`,
        kasten: k.kasten,
        fluss: { ein: k.ein, nutz: [...k.nutz], abwaerme: k.abwaerme.map(() => 0) },
        schematisch: true,
        zelle: k.zellen[0] as number,
        einheit: k.einheit,
        eingangName: namen[0] as string,
        nutzNamen: namen.slice(1),
      }),
    ],
    richtig,
    eingabe: "wahl",
    optionen,
    einheit: "",
    daten: { geraet: k.name, stelle: verdeckt, davor: k.formen[verdeckt - 1] as string },
    fall: k.name,
  };
}

/** Der Gesamtwirkungsgrad einer Kette aus den Wirkungsgraden ihrer Stufen, die an den Kästen stehen (ohne Breite im Bild). */
function gesamt(seed: number): Task {
  const next = zufall(seed);
  const stufenZahl = next() < 0.5 ? 2 : 3;
  // von 16 Kästchen aus mit ganzen Kästchen: jede Stufe nutzt 50 %, 75 % oder 25 % (nur wo es aufgeht)
  const stufen: number[] = [];
  let menge = 16;
  for (let i = 0; i < stufenZahl; i++) {
    const moegliche = [25, 50, 75].filter((p) => (menge * p) % 100 === 0 && menge * (p / 100) >= 2);
    const p = moegliche.length > 0 ? wahl(next, moegliche) : 50;
    stufen.push(p);
    menge = (menge * p) / 100;
  }
  const namen = ["Gerät A", "Gerät B", "Gerät C"];
  const kasten = stufen.map((p, i) => `${namen[i]} ${p} %`);
  const gesamtProzent = stufen.reduce((s, p) => s * (p / 100), 1) * 100;
  const nutz: number[] = [];
  const abwaerme: number[] = [];
  let ein = 16;
  for (const p of stufen) {
    const aus = (ein * p) / 100;
    nutz.push(aus);
    abwaerme.push(ein - aus);
    ein = aus;
  }
  return {
    art: "gesamt",
    bilder: [
      bild({
        name: `Kette aus ${stufen.length} Geräten, an jedem steht sein Wirkungsgrad`,
        kasten,
        fluss: { ein: 16, nutz, abwaerme },
        eingangName: "Eingang",
        nutzNamen: stufen.map((_, i) => (i === stufen.length - 1 ? "Ausgang" : "weiter")),
        zelle: 10,
        schematisch: true,
      }),
    ],
    richtig: Math.round(gesamtProzent),
    eingabe: "zahl",
    optionen: [],
    einheit: "%",
    daten: { stufen: stufen.join(" · ") },
    fall: String(stufen.length),
  };
}

export function generate(seed: number, props: Props): Task {
  switch (props.art) {
    case "bilanz":
      return bilanz(seed);
    case "fehler":
      return fehler(seed);
    case "wirkungsgrad":
      return wirkungsgrad(seed);
    case "vergleich":
      return vergleich(seed);
    case "kette":
      return kette(seed);
    default:
      return gesamt(seed);
  }
}

/** Ob die Antwort richtig ist. */
export function check(task: Task, answer: Answer): boolean {
  if (typeof task.richtig === "string") return answer === task.richtig;
  if (typeof answer !== "number" || !Number.isFinite(answer)) return false;
  if (task.art === "bilanz") return answer === task.richtig;
  if (task.art === "gesamt") return Math.abs(answer - task.richtig) <= 2;
  return Math.abs(answer - task.richtig) <= 1.5;
}

export const solution = (task: Task): Answer => task.richtig;

export function wrong(task: Task): Answer {
  if (typeof task.richtig === "number") return task.richtig + 9;
  return (task.optionen.map((o) => o.wert).find((w) => w !== task.richtig) ?? "A") as Answer;
}

/**
 * Die Antwort, die ein Mensch nach einer Alltagsregel gibt, ohne die Seite: die Abwärme ist null, der Wirkungsgrad ist die
 * Abwärme durch den Eingang („was verloren geht“), der Fehler steckt im Kasten mit der größten Abwärme, das Gerät mit mehr
 * Nutzenergie in J ist besser, die Form bleibt wie vor dem Kasten, der Gesamtwirkungsgrad ist der Mittelwert der Stufen.
 */
export function naiv(task: Task): Answer {
  const b = task.bilder[0] as Bild;
  switch (task.art) {
    case "bilanz":
      return 0;
    case "fehler": {
      const f = b.fluss;
      let best = 0;
      f.abwaerme.forEach((a, i) => {
        if (a > (f.abwaerme[best] as number)) best = i;
      });
      return b.kasten[best] as string;
    }
    case "wirkungsgrad":
      return Math.round(((b.fluss.abwaerme[0] as number) / b.fluss.ein) * 100);
    case "vergleich": {
      const [x, y] = task.bilder as [Bild, Bild];
      const jx = (x.fluss.nutz[0] as number) * x.zelle;
      const jy = (y.fluss.nutz[0] as number) * y.zelle;
      return jx === jy ? "gleich" : jx > jy ? "A" : "B";
    }
    case "kette":
      return String(task.daten["davor"]);
    default: {
      const stufen = String(task.daten["stufen"]).split(" · ").map(Number);
      return Math.round(stufen.reduce((s, x) => s + x, 0) / stufen.length);
    }
  }
}

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const falsch = answer === naiv(task);
  switch (task.art) {
    case "bilanz": {
      const soll = task.richtig as number;
      if (answer === 0)
        return "Ohne den Pfeil fehlt Energie: In den Kasten fließt mehr hinein, als herauskommt. Zähle die Kästchen hinein und heraus.";
      return typeof answer === "number" && answer > soll
        ? "Dein Pfeil ist zu breit: Aus dem Kasten kommt mehr heraus, als hineingeht. Zähle die Kästchen hinein und die aller anderen Pfeile heraus."
        : "Dein Pfeil ist zu schmal: Aus dem Kasten kommt weniger heraus, als hineingeht. Zähle die Kästchen hinein und die aller anderen Pfeile heraus.";
    }
    case "fehler": {
      const b = task.bilder[0] as Bild;
      const gewaehlt = b.kasten.indexOf(String(answer));
      if (gewaehlt >= 0 && b.fluss.nutz[gewaehlt] !== undefined && !falscheKaesten(b.fluss).includes(gewaehlt))
        return `Im Kasten „${b.kasten[gewaehlt]}“ gehen hinein und heraus gleich viele Kästchen. Dort stimmt die Bilanz. Prüfe die anderen Kästen.`;
      return falsch
        ? "Der Kasten mit dem breitesten Wärmepfeil ist nicht automatisch falsch. Prüfe in jedem Kasten: Kästchen hinein gleich Kästchen heraus?"
        : "Zähle in jedem Kasten die Kästchen hinein und die Kästchen aller Pfeile heraus. Wo die Zahlen verschieden sind, stimmt die Bilanz nicht; stimmen alle, ist kein Kasten falsch.";
    }
    case "wirkungsgrad":
      return falsch
        ? "Das ist der Anteil der Abwärme, nicht des Nutzens. Der Wirkungsgrad vergleicht den Nutzpfeil mit dem Pfeil, der hineingeht."
        : "Teile die Kästchen des Nutzpfeils durch die Kästchen des Eingangs und gib das Ergebnis in Prozent an.";
    case "vergleich":
      return falsch
        ? "Du hast die Nutzenergie in Joule verglichen. Der Wirkungsgrad sagt, welcher Anteil der Eingangsenergie nützlich ist, nicht wie viel Joule herauskommen."
        : "Vergleiche bei jedem Gerät den Anteil: Kästchen Nutzpfeil durch Kästchen Eingang. Die Größe der Kästchen spielt dabei keine Rolle.";
    case "kette":
      return falsch
        ? "Du hast dieselbe Form gewählt wie davor. In einem Kasten wandelt sich die Energie um, ihre Form ändert sich. Frage dich, was das Gerät in dem Kasten tut."
        : "Die Formen an den Pfeilen folgen aufeinander: Was ein Kasten abgibt, ist der Eingang des nächsten. Frage dich, was das Gerät in dem Kasten tut.";
    default:
      return falsch
        ? "Der Mittelwert der Stufen ist nicht der Gesamtwirkungsgrad. Die Energie durchläuft alle Stufen nacheinander, und jede nutzt nur einen Anteil von dem, was sie bekommt."
        : "Nimm den Wirkungsgrad der ersten Stufe von der Eingangsenergie, dann den der nächsten von dem, was übrig bleibt, und so weiter.";
  }
}

const einf = (b: Bild): string =>
  `${b.name}. Ein Kästchen ist ${zahl(b.zelle, 2)} ${b.einheit}. Eingang ${b.eingangName}: ${b.fluss.ein} Kästchen. ` +
  b.kasten
    .map(
      (k, i) =>
        `${k}: ${b.nutzNamen[i]} ${b.regler?.art === "nutz" && b.regler.i === i ? "unbekannt" : b.fluss.nutz[i]} Kästchen, Wärme ${b.regler?.art === "abwaerme" && b.regler.i === i ? "unbekannt" : b.fluss.abwaerme[i]} Kästchen.`,
    )
    .join(" ");

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string => {
  if (typeof answer === "number") return task?.art === "bilanz" ? `${answer} Kästchen` : `${answer} %`;
  const option = task?.optionen.find((o) => o.wert === answer);
  return option ? option.text : String(answer);
};

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return {
    task: `${props.frage} ${task.bilder.map(einf).join(" ")}`,
    solution: show(task.richtig, task),
  };
}

export const template = (props: Props, _l: string): string => `${props.frage} {bild}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { bild: task.bilder.map(einf).join(" ") };
}

const ARTEN: Art[] = ["bilanz", "fehler", "wirkungsgrad", "vergleich", "kette", "gesamt"];

/** Je Eintrag von about.mistakes die Antwort, die dieser Fehler gibt: nur der Eintrag der Art dieser Aufgabe. */
export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  const n = naiv(task);
  const gilt = !check(task, n);
  return ARTEN.map((art) => (art === task.art && gilt ? n : undefined));
}

const ABOUT: Record<Art, { task: string; mistake: string }> = {
  bilanz: {
    task: "Ein Energieflussdiagramm mit einem fehlenden Pfeil. Das Kind stellt mit einem Regler die Breite (Kästchen) so ein, dass in jedem Kasten hinein gleich heraus ist.",
    mistake: "Den fehlenden Pfeil auf 0 gelassen: als ginge keine Energie in Wärme.",
  },
  fehler: {
    task: "Ein Energieflussdiagramm einer Kette. Das Kind wählt den Kasten, in dem die Bilanz nicht stimmt, oder „in keinem“.",
    mistake: "Den Kasten mit dem breitesten Wärmepfeil gewählt: Abwärme gilt als Fehler.",
  },
  wirkungsgrad: {
    task: "Ein Gerät mit Energieflussdiagramm. Das Kind gibt den Wirkungsgrad in Prozent an (Kästchen zählen).",
    mistake: "Den Anteil der Abwärme statt des Nutzens genommen.",
  },
  vergleich: {
    task: "Zwei Geräte mit Energieflussdiagramm und verschieden großen Kästchen. Das Kind wählt das Gerät mit dem besseren Wirkungsgrad oder „gleich“.",
    mistake: "Die Nutzenergie in Joule verglichen statt des Anteils.",
  },
  kette: {
    task: "Ein Energieflussdiagramm einer Umwandlungskette, eine Energieform ist verdeckt. Das Kind wählt die Form.",
    mistake: "Dieselbe Form wie davor gewählt: als bliebe die Form bei jeder Stufe gleich.",
  },
  gesamt: {
    task: "Eine Kette mit dem Wirkungsgrad jeder Stufe am Kasten. Das Kind gibt den Gesamtwirkungsgrad in Prozent an.",
    mistake: "Den Mittelwert der Stufen genommen statt sie nacheinander anzuwenden.",
  },
};

export const about = {
  task: Object.values(ABOUT)
    .map((a) => a.task)
    .join(" Oder: "),
  answer: "Ein Regler, eine Auswahl oder eine Zahl; danach „Prüfen“.",
  correct:
    "Richtig ist, was aus den Kästchen des Bildes folgt: hinein gleich heraus, Wirkungsgrad als Anteil, Gesamtwirkungsgrad als Produkt.",
  mistakes: Object.values(ABOUT).map((a) => a.mistake),
};

/** Für den Test: ob die Bilanz eines Bildes stimmt, ohne die Antwort zu kennen. */
export const bilanzVon = (b: Bild): boolean => bilanzStimmt(b.fluss);
export const hineinVon = (b: Bild, i: number): number => hinein(b.fluss, i);
