// Die Logik von EnergieflussAufgabe.vue: Aufgaben am Energieflussdiagramm. Rein und deterministisch: gleicher Seed,
// gleiche Aufgabe. Die Werte stehen als Kästchen im Bild (Breite der Pfeile), nicht im Aufgabentext.
import { bilanzStimmt, falscheKaesten, hinein, mischen, wahl, zahl, zufall } from "./Energie.ts";
import type { Fluss } from "./Energie.ts";

export type Art = "bilanz" | "fehler" | "wirkungsgrad" | "vergleich" | "kette" | "gesamt" | "rechnen";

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
  /** Der Nutzpfeil dieses Kastens ist verdeckt (Art rechnen). */
  verdeckt?: number;
  /** Die zweite Zeile am verdeckten Pfeil. */
  verdecktText?: string;
}

export interface Task {
  art: Art;
  bilder: Bild[];
  richtig: Answer;
  /** wahl: eine Auswahl; regler: ein Pfeil; zahl: ein Feld; teile: je Gerät in `teile` eine Auswahl aus `optionen`. */
  eingabe: "wahl" | "regler" | "zahl" | "teile";
  optionen: { wert: string; text: string }[];
  /** Die Geräte, zu denen je eine Auswahl gehört (nur bei `teile`). */
  teile?: string[];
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

/** Wie ein Gerät die Energie im Vergleich zu Gerät A nutzt. */
type Urteil = "besser" | "gleich" | "schlechter";
const URTEILE: readonly Urteil[] = ["besser", "gleich", "schlechter"];
const URTEIL_TEXT: Record<Urteil, string> = {
  besser: "besser als A",
  gleich: "gleich gut wie A",
  schlechter: "schlechter als A",
};
const urteil = (a: number, b: number): Urteil => (a > b + 1e-9 ? "besser" : a < b - 1e-9 ? "schlechter" : "gleich");

/** Ein Gerät [Eingang, Nutzen, Kästchengröße] mit dem verlangten Urteil im Vergleich zu A. */
type Geraetebild = readonly [number, number, number];
function vergleichsGeraet(
  next: () => number,
  a: Geraetebild,
  ziel: Urteil,
  nicht: readonly Geraetebild[],
): Geraetebild {
  const [einA, nutzA, zelleA] = a;
  const kandidaten: Geraetebild[] = [];
  for (const ein of [8, 10, 12, 16])
    for (let nutz = 1; nutz < ein; nutz++)
      for (const zelle of [10, 20, 50, 100])
        if (
          urteil(nutz / ein, nutzA / einA) === ziel &&
          !nicht.some(([e, n, z]) => e === ein && n === nutz && z === zelle) &&
          ein !== einA
        )
          kandidaten.push([ein, nutz, zelle]);
  // „Mehr Joule heißt besser“ und „mehr Kästchen heißt besser“ führen hier beide in die Irre
  const gegen = kandidaten.filter(
    ([ein, nutz, zelle]) => urteil(nutz * zelle, nutzA * zelleA) !== ziel && urteil(nutz, nutzA) !== ziel && ein > 0,
  );
  return wahl(next, next() < 0.8 && gegen.length > 0 ? gegen : kandidaten);
}

/** Drei Geräte derselben Art: Nutzt Gerät B, nutzt Gerät C die aufgenommene Energie besser, gleich gut oder schlechter als A? */
function vergleich(seed: number): Task {
  const next = zufall(seed);
  const a: Geraetebild = [12, wahl(next, [3, 6, 9]), wahl(next, [20, 50])];
  const zielB = wahl(next, URTEILE);
  const zielC = wahl(next, URTEILE);
  const b = vergleichsGeraet(next, a, zielB, [a]);
  const c = vergleichsGeraet(next, a, zielC, [a, b]);
  const mach = (n: string, [ein, nutz, zelle]: Geraetebild): Bild =>
    bild({
      name: `Motor ${n}: Energieflussdiagramm`,
      kasten: [`Motor ${n}`],
      fluss: { ein, nutz: [nutz], abwaerme: [ein - nutz] },
      zelle,
      eingangName: "elektrisch",
      nutzNamen: ["Bewegung"],
      titel: `Motor ${n}`,
    });
  const bilder = [mach("A", a), mach("B", b), mach("C", c)];
  const eta = (g: Geraetebild) => g[1] / g[0];
  return {
    art: "vergleich",
    bilder,
    richtig: `${urteil(eta(b), eta(a))},${urteil(eta(c), eta(a))}`,
    eingabe: "teile",
    optionen: URTEILE.map((u) => ({ wert: u, text: URTEIL_TEXT[u] })),
    teile: ["B", "C"],
    einheit: "",
    daten: {
      einA: a[0],
      nutzA: a[1],
      zelleA: a[2],
      einB: b[0],
      nutzB: b[1],
      zelleB: b[2],
      einC: c[0],
      nutzC: c[1],
      zelleC: c[2],
    },
    fall: `${zielB},${zielC}`,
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

/** Umwandlungsketten nur mit Formen (Art kette): Kästen und die Formen davor und danach. Keine Kette hat zweimal dieselbe Form hintereinander. */
const FORMKETTEN: readonly { name: string; kasten: string[]; formen: string[] }[] = [
  ...KETTEN.map((k) => ({ name: k.name, kasten: k.kasten, formen: k.formen })),
  {
    name: "Solarthermie-Kraftwerk",
    kasten: ["Spiegel und Kessel", "Turbine", "Generator"],
    formen: ["Strahlung", "thermisch", "Bewegung", "elektrisch"],
  },
  {
    name: "Auto mit Brennstoffzelle",
    kasten: ["Brennstoffzelle", "Motor"],
    formen: ["chemisch", "elektrisch", "Bewegung"],
  },
  {
    name: "Solarzelle mit Ventilator",
    kasten: ["Solarzelle", "Motor"],
    formen: ["Strahlung", "elektrisch", "Bewegung"],
  },
  { name: "Taschenlampe", kasten: ["Batterie", "LED"], formen: ["chemisch", "elektrisch", "Strahlung"] },
  {
    name: "Pumpe, die Wasser in einen Hochbehälter hebt",
    kasten: ["Motor", "Pumpe"],
    formen: ["elektrisch", "Bewegung", "Lage"],
  },
  {
    name: "Solarzelle, die einen Akku lädt",
    kasten: ["Solarzelle", "Akku"],
    formen: ["Strahlung", "elektrisch", "chemisch"],
  },
  {
    name: "Wasserkocher am Holzkraftwerk",
    kasten: ["Kraftwerk", "Wasserkocher"],
    formen: ["chemisch", "elektrisch", "thermisch"],
  },
  {
    name: "Pumpspeicher beim Entladen",
    kasten: ["Turbine", "Generator", "Lampe"],
    formen: ["Lage", "Bewegung", "elektrisch", "Strahlung"],
  },
  { name: "Kerze", kasten: ["Flamme"], formen: ["chemisch", "Strahlung"] },
  {
    name: "Fahrrad-Generator mit Lampe",
    kasten: ["Muskeln", "Generator", "Lampe"],
    formen: ["chemisch", "Bewegung", "elektrisch", "Strahlung"],
  },
  { name: "Fahrrad mit Dynamo", kasten: ["Dynamo", "Lampe"], formen: ["Bewegung", "elektrisch", "Strahlung"] },
  { name: "Biogasanlage", kasten: ["Gasmotor", "Generator"], formen: ["chemisch", "Bewegung", "elektrisch"] },
  { name: "Lautsprecher am Akku", kasten: ["Akku", "Lautsprecher"], formen: ["chemisch", "elektrisch", "Bewegung"] },
  {
    name: "Solarpumpe für einen Wassertank",
    kasten: ["Solarzelle", "Pumpe"],
    formen: ["Strahlung", "elektrisch", "Lage"],
  },
  {
    name: "Elektroheizung am Wasserkraftwerk",
    kasten: ["Turbine", "Generator", "Heizung"],
    formen: ["Lage", "Bewegung", "elektrisch", "thermisch"],
  },
  {
    name: "Elektroauto, geladen am Gaskraftwerk",
    kasten: ["Kraftwerk", "Akku beim Laden", "Akku beim Fahren", "Motor"],
    formen: ["chemisch", "elektrisch", "chemisch", "elektrisch", "Bewegung"],
  },
];

function kette(seed: number): Task {
  const next = zufall(seed);
  const k = wahl(next, FORMKETTEN);
  const verdeckt = Math.floor(next() * k.formen.length);
  const richtig = k.formen[verdeckt] as string;
  const namen = k.formen.map((f, j) => (j === verdeckt ? "?" : f));
  // Antworten: die verdeckte Form, ihre Nachbarn in der Kette (davor, danach) und Formen, die nicht vorkommen
  const nachbarn = [k.formen[verdeckt - 1], k.formen[verdeckt + 1]].filter(
    (f): f is string => f !== undefined && f !== richtig,
  );
  const rest = mischen(
    next,
    ALLE_FORMEN.filter((f) => f !== richtig && !nachbarn.includes(f)),
  );
  const falsche = [...nachbarn, ...rest].slice(0, 3);
  const optionen = mischen(next, [richtig, ...falsche]).map((f) => ({ wert: f, text: FORMNAME[f] ?? f }));
  return {
    art: "kette",
    bilder: [
      bild({
        name: `${k.name}: Energieflussdiagramm, eine Energieform ist verdeckt`,
        kasten: k.kasten,
        fluss: { ein: 6, nutz: k.kasten.map(() => 6), abwaerme: k.kasten.map(() => 0) },
        schematisch: true,
        zelle: 1,
        einheit: "J",
        eingangName: namen[0] as string,
        nutzNamen: namen.slice(1),
        titel: k.name,
      }),
    ],
    richtig,
    eingabe: "wahl",
    optionen,
    einheit: "",
    daten: {
      geraet: k.name,
      stelle: verdeckt,
      davor: k.formen[verdeckt - 1] ?? (k.formen[verdeckt + 1] as string),
      danach: k.formen[verdeckt + 1] ?? (k.formen[verdeckt - 1] as string),
    },
    fall: k.name,
  };
}

/** Eine Kette aus Stufen mit ihren Wirkungsgraden in Prozent; ganzzahlig im Ganzen, damit die Umkehrung aufgeht. */
const STUFEN: readonly number[] = [20, 25, 30, 40, 45, 50, 60, 70, 75, 80, 90, 95];

/**
 * Der Gesamtwirkungsgrad einer Kette aus den Wirkungsgraden ihrer Stufen, die an den Kästen stehen (ohne Breite im Bild),
 * oder umgekehrt: Der Gesamtwirkungsgrad steht über der Kette, eine Stufe ist gesucht.
 */
function gesamt(seed: number): Task {
  const next = zufall(seed);
  const umkehr = next() < 0.4;
  let stufen: number[] = [];
  let gesamtProzent = 0;
  for (let versuch = 0; versuch < 200; versuch++) {
    const zahl = next() < 0.5 ? 2 : 3;
    stufen = Array.from({ length: zahl }, () => wahl(next, STUFEN));
    gesamtProzent = stufen.reduce((p, x) => p * (x / 100), 1) * 100;
    const ganz = Math.abs(gesamtProzent - Math.round(gesamtProzent)) < 1e-9;
    // die Umkehrung braucht einen ganzen Gesamtwirkungsgrad, die Kette mindestens 5 %
    if (gesamtProzent >= 5 && (!umkehr || ganz)) break;
  }
  const gesucht = umkehr ? Math.floor(next() * stufen.length) : -1;
  const namen = ["Gerät A", "Gerät B", "Gerät C"];
  const kasten = stufen.map((p, i) => (i === gesucht ? `${namen[i]} ? %` : `${namen[i]} ${p} %`));
  const nutz: number[] = [];
  const abwaerme: number[] = [];
  for (let i = 0; i < stufen.length; i++) {
    nutz.push(6);
    abwaerme.push(3);
  }
  return {
    art: "gesamt",
    bilder: [
      bild({
        name: umkehr
          ? `Kette aus ${stufen.length} Geräten, an jedem steht sein Wirkungsgrad, einer fehlt; über der Kette steht der Wirkungsgrad der ganzen Kette`
          : `Kette aus ${stufen.length} Geräten, an jedem steht sein Wirkungsgrad`,
        kasten,
        fluss: { ein: 6, nutz, abwaerme },
        eingangName: "Eingang",
        nutzNamen: stufen.map((_, i) => (i === stufen.length - 1 ? "Ausgang" : "weiter")),
        zelle: 1,
        einheit: "J",
        schematisch: true,
        titel: umkehr ? `Die ganze Kette: ${Math.round(gesamtProzent)} %` : "",
      }),
    ],
    richtig: umkehr ? (stufen[gesucht] as number) : Math.round(gesamtProzent * 10) / 10,
    eingabe: "zahl",
    optionen: [],
    einheit: "%",
    daten: { stufen: stufen.join(" · "), gesucht, gesamt: Math.round(gesamtProzent * 10) / 10 },
    fall: umkehr ? "umkehr" : String(stufen.length),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Bilanz mit Rechnung: der Pfeil Bewegung ist verdeckt, Masse und Tempo stehen im Bild

interface Szene {
  kasten: string;
  wer: string;
  massen: readonly number[];
  hoehen: readonly number[];
  tempi: readonly number[];
  einheit: "J" | "kJ";
  zellen: readonly number[];
}
const SZENEN: readonly Szene[] = [
  {
    kasten: "Rutsche",
    wer: "Kind",
    massen: [25, 30, 35, 40, 45, 50, 55, 60],
    hoehen: [2, 3, 4],
    tempi: [3, 4, 5, 6, 7, 8],
    einheit: "J",
    zellen: [20, 25, 30, 40, 50, 60, 75, 100, 120, 150],
  },
  {
    kasten: "Achterbahn",
    wer: "Wagen",
    massen: [200, 300, 400, 500, 600, 800],
    hoehen: [5, 10, 15, 20],
    tempi: [6, 8, 10, 12, 14, 16],
    einheit: "kJ",
    zellen: [2, 4, 5, 8, 10, 20],
  },
  {
    kasten: "Halfpipe",
    wer: "Skater",
    massen: [40, 45, 50, 55, 60, 65, 70, 75, 80],
    hoehen: [1, 2, 3],
    tempi: [2, 3, 4, 5, 6, 7],
    einheit: "J",
    zellen: [10, 20, 25, 40, 50, 75, 100],
  },
];

/** Alle Fälle [Szene, Masse, Höhe, Tempo, Kästchengröße], bei denen Lage, Bewegung und Wärme ganze Kästchen sind. */
const RECHENFAELLE: readonly [number, number, number, number, number][] = (() => {
  const liste: [number, number, number, number, number][] = [];
  SZENEN.forEach((sz, si) => {
    const f = sz.einheit === "kJ" ? 1000 : 1;
    for (const m of sz.massen)
      for (const h of sz.hoehen)
        for (const v of sz.tempi)
          for (const z of sz.zellen) {
            const lage = (m * 10 * h) / (z * f);
            const bew = (0.5 * m * v * v) / (z * f);
            if (!Number.isInteger(lage) || !Number.isInteger(bew)) continue;
            if (lage < 6 || lage > 16 || bew < 2 || lage - bew < 1) continue;
            liste.push([si, m, h, v, z]);
          }
  });
  return liste;
})();

function rechnen(seed: number): Task {
  const next = zufall(seed);
  const [si, m, h, v, z] = wahl(next, RECHENFAELLE);
  const sz = SZENEN[si] as Szene;
  const f = sz.einheit === "kJ" ? 1000 : 1;
  const lage = (m * 10 * h) / (z * f);
  const bew = (0.5 * m * v * v) / (z * f);
  return {
    art: "rechnen",
    bilder: [
      bild({
        name: `${sz.wer} von ${m} kg auf der ${sz.kasten}, unten ${v} m/s: Energieflussdiagramm mit verdecktem Pfeil Bewegung`,
        kasten: [`${sz.kasten}: ${sz.wer} ${m} kg`],
        fluss: { ein: lage, nutz: [bew], abwaerme: [0] },
        zelle: z,
        einheit: sz.einheit,
        eingangName: "Lage",
        nutzNamen: ["Bewegung"],
        regler: { art: "abwaerme", i: 0 },
        verdeckt: 0,
        verdecktText: `unten ${v} m/s`,
      }),
    ],
    richtig: lage - bew,
    eingabe: "regler",
    optionen: [],
    einheit: "Kästchen",
    daten: { m, h, v, zelle: z, einheit: sz.einheit, lage, bew },
    fall: sz.kasten,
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
    case "rechnen":
      return rechnen(seed);
    default:
      return gesamt(seed);
  }
}

/** Ob die Antwort richtig ist. */
export function check(task: Task, answer: Answer): boolean {
  if (typeof task.richtig === "string") return answer === task.richtig;
  if (typeof answer !== "number" || !Number.isFinite(answer)) return false;
  if (task.art === "bilanz" || task.art === "rechnen") return answer === task.richtig;
  if (task.art === "gesamt") return Math.abs(answer - task.richtig) <= 1;
  return Math.abs(answer - task.richtig) <= 1.5;
}

export const solution = (task: Task): Answer => task.richtig;

export function wrong(task: Task): Answer {
  if (typeof task.richtig === "number") return task.richtig + 9;
  if (task.eingabe === "teile")
    return String(task.richtig)
      .split(",")
      .map((u) => (u === "besser" ? "schlechter" : "besser"))
      .join(",");
  return (task.optionen.map((o) => o.wert).find((w) => w !== task.richtig) ?? "A") as Answer;
}

/** Das Urteil für B und C, wenn man je Gerät eine Größe mit der von A vergleicht. */
const jeGeraet = (d: Task["daten"], groesse: (ein: number, nutz: number, zelle: number) => number): string =>
  ["B", "C"]
    .map((n) =>
      urteil(
        groesse(Number(d[`ein${n}`]), Number(d[`nutz${n}`]), Number(d[`zelle${n}`])),
        groesse(Number(d["einA"]), Number(d["nutzA"]), Number(d["zelleA"])),
      ),
    )
    .join(",");

/**
 * Die Antworten, die ein Mensch nach einer Alltagsregel gibt, ohne die Seite:
 * bilanz: die Abwärme ist null; fehler: der Fehler steckt im Kasten mit der größten Abwärme; wirkungsgrad: die Abwärme durch
 * den Eingang („was verloren geht“); vergleich: mehr Nutzenergie in Joule ist besser, mehr Kästchen im Nutzpfeil ist besser;
 * kette: die Form bleibt wie davor, die Form ist wie danach; gesamt: die Verluste zusammenzählen, den Mittelwert oder
 * (Umkehrung) den Gesamtwirkungsgrad nehmen; rechnen: keine Wärme, die Bewegungsenergie ohne den Faktor ½.
 */
export function naiveLoeser(task: Task): Answer[] {
  const b = task.bilder[0] as Bild;
  const d = task.daten;
  switch (task.art) {
    case "bilanz":
      return [0];
    case "fehler": {
      const f = b.fluss;
      let best = 0;
      f.abwaerme.forEach((a, i) => {
        if (a > (f.abwaerme[best] as number)) best = i;
      });
      return [b.kasten[best] as string];
    }
    case "wirkungsgrad":
      return [Math.round(((b.fluss.abwaerme[0] as number) / b.fluss.ein) * 100)];
    case "vergleich":
      return [jeGeraet(d, (_e, n, z) => n * z), jeGeraet(d, (_e, n) => n)];
    case "kette":
      return [String(d["davor"]), String(d["danach"])];
    case "rechnen": {
      const lage = Number(d["lage"]);
      const bew = Number(d["bew"]);
      return [0, Math.max(0, lage - 2 * bew)];
    }
    default: {
      const stufen = String(d["stufen"]).split(" · ").map(Number);
      const i = Number(d["gesucht"]);
      const verlust = (liste: number[]) => liste.reduce((sum, x) => sum + (100 - x), 0);
      if (i >= 0) {
        const andere = stufen.filter((_, j) => j !== i);
        return [Number(d["gesamt"]) + verlust(andere), Number(d["gesamt"])];
      }
      return [100 - verlust(stufen), Math.round(stufen.reduce((sum, x) => sum + x, 0) / stufen.length)];
    }
  }
}

/** Die erste Alltagsregel (für die Tutor-Tabelle). */
export const naiv = (task: Task): Answer => naiveLoeser(task)[0] as Answer;

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const [erste, zweite] = naiveLoeser(task);
  const falsch = answer === erste;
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
      if (answer === erste)
        return "Du hast die Nutzenergie in Joule verglichen. Der Wirkungsgrad sagt, welcher Anteil der aufgenommenen Energie nützlich ist, nicht wie viel Joule herauskommen.";
      if (answer === zweite)
        return "Du hast die Kästchen der Nutzpfeile verglichen. Die Motoren nehmen verschieden viel auf: Vergleiche bei jedem den Anteil, Kästchen Nutzpfeil durch Kästchen Eingang.";
      return "Rechne bei jedem Motor den Anteil aus: Kästchen Nutzpfeil durch Kästchen Eingang. Die Größe der Kästchen spielt dabei keine Rolle.";
    case "kette":
      if (answer === erste || answer === zweite)
        return "Diese Form steht schon neben dem Kasten. In jedem Kasten wandelt sich die Energie um, ihre Form ändert sich. Frage dich, was das Gerät in dem Kasten tut.";
      return "Die Formen an den Pfeilen folgen aufeinander: Was ein Kasten abgibt, ist der Eingang des nächsten. Frage dich, was das Gerät in dem Kasten tut.";
    case "rechnen": {
      if (answer === 0)
        return "Ohne Wärmepfeil müsste die ganze Lageenergie unten als Bewegungsenergie ankommen. Prüfe mit Masse und Tempo im Bild, ob das stimmt.";
      if (answer === zweite) return "In der Bewegungsenergie fehlt der Faktor ½.";
      if (answer === Number(task.daten["lage"]))
        return "Der Pfeil Bewegung ist verdeckt, aber nicht leer. Rechne aus Masse und Tempo die Bewegungsenergie aus.";
      return "Rechne die Bewegungsenergie aus Masse und Tempo im Bild, teile durch die Größe eines Kästchens und ziehe sie von den Kästchen der Lageenergie ab.";
    }
    default: {
      const umkehr = Number(task.daten["gesucht"]) >= 0;
      if (umkehr && answer === zweite)
        return "Das ist der Wirkungsgrad der ganzen Kette. Gesucht ist der eines einzelnen Geräts: Die anderen nutzen ja auch nur einen Teil.";
      if (answer === erste)
        return "Du hast die Verluste der Stufen zusammengezählt. Jede Stufe nutzt aber nur einen Anteil von dem, was sie bekommt, nicht von dem, was vorne hineinging.";
      if (answer === zweite)
        return "Der Mittelwert der Stufen ist nicht der Gesamtwirkungsgrad. Die Energie durchläuft alle Stufen nacheinander.";
      return umkehr
        ? "Die Wirkungsgrade der Stufen ergeben zusammen den der ganzen Kette. Überlege, welcher Anteil für das gesuchte Gerät bleibt."
        : "Nimm den Wirkungsgrad der ersten Stufe von der Eingangsenergie, dann den der nächsten von dem, was übrig bleibt, und so weiter.";
    }
  }
}

const einf = (b: Bild): string =>
  (b.titel ? `${b.titel}: ` : "") +
  (b.schematisch
    ? `${b.name}. Eingang ${b.eingangName}. ` + b.kasten.map((k, i) => `${k}: heraus ${b.nutzNamen[i]}.`).join(" ")
    : `${b.name}. Ein Kästchen ist ${zahl(b.zelle, 2)} ${b.einheit}. Eingang ${b.eingangName}: ${b.fluss.ein} Kästchen. ` +
      b.kasten
        .map((k, i) => {
          const nutz =
            b.verdeckt === i
              ? `verdeckt (${b.verdecktText ?? ""})`
              : b.regler?.art === "nutz" && b.regler.i === i
                ? "unbekannt"
                : `${b.fluss.nutz[i]} Kästchen`;
          const abw =
            b.regler?.art === "abwaerme" && b.regler.i === i ? "unbekannt" : `${b.fluss.abwaerme[i]} Kästchen`;
          return `${k}: ${b.nutzNamen[i]} ${nutz}, Wärme ${abw}.`;
        })
        .join(" "));

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string => {
  if (typeof answer === "number")
    return task?.art === "bilanz" || task?.art === "rechnen" ? `${answer} Kästchen` : `${zahl(answer, 1)} %`;
  if (task?.eingabe === "teile")
    return String(answer)
      .split(",")
      .map((u, i) => `Motor ${task.teile?.[i] ?? ""} ${task.optionen.find((o) => o.wert === u)?.text ?? u}`)
      .join(", ");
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

const ARTEN: Art[] = ["bilanz", "fehler", "wirkungsgrad", "vergleich", "kette", "gesamt", "rechnen"];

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
    task: "Drei Motoren A, B und C mit Energieflussdiagramm und verschieden großen Kästchen. Das Kind wählt für B und für C, ob er die aufgenommene Energie besser, gleich gut oder schlechter nutzt als A.",
    mistake: "Die Nutzenergie in Joule verglichen statt des Anteils.",
  },
  kette: {
    task: "Ein Energieflussdiagramm einer Umwandlungskette, eine Energieform ist verdeckt. Das Kind wählt die Form.",
    mistake: "Dieselbe Form wie davor gewählt: als bliebe die Form bei jeder Stufe gleich.",
  },
  gesamt: {
    task: "Eine Kette mit dem Wirkungsgrad jeder Stufe am Kasten. Das Kind gibt den Gesamtwirkungsgrad in Prozent an, oder, wenn der Gesamtwirkungsgrad über der Kette steht, den Wirkungsgrad des Geräts mit dem Fragezeichen.",
    mistake: "Die Verluste der Stufen zusammengezählt statt die Wirkungsgrade nacheinander anzuwenden.",
  },
  rechnen: {
    task: "Ein Energieflussdiagramm einer Rutsche oder Achterbahn: Der Pfeil Lage ist zu sehen, der Pfeil Bewegung ist verdeckt; Masse und Tempo unten stehen im Bild. Das Kind stellt mit einem Regler den Wärmepfeil in Kästchen ein.",
    mistake: "Den Wärmepfeil auf 0 gelassen: als käme die ganze Lageenergie unten als Bewegungsenergie an.",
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
