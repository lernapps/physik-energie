// Rechenkern der Energie-Komponenten: feste Zeitschritte, ohne Zufall (außer dem Seed). Anzeige und Prüfung rechnen
// mit diesem Code. Größen in SI-Einheiten: m, s, kg, J, W. Der Ortsfaktor g ist auf 10 N/kg gerundet.

/** Der Ortsfaktor g in N/kg (gerundet, wie in lernapps/physik-bewegung-kraft). */
export const G = 10;
/** Der feste Zeitschritt der Bahnrechnung in s. */
export const DT = 0.002;
/** Alle DT_LAUF s steht ein Zustand in der Liste des Ablaufs. */
const SCHRITT = 5;
export const DT_LAUF = DT * SCHRITT;

/** Eine Zahl mit Dezimalkomma, auf `stellen` Stellen gerundet, ohne überflüssige Nullen. */
export function zahl(wert: number, stellen = 1): string {
  const f = 10 ** stellen;
  const gerundet = Math.round(wert * f) / f;
  return String(Object.is(gerundet, -0) ? 0 : gerundet).replace(".", ",");
}

/** Ob zwei Zahlen nah beieinander liegen: relativ oder absolut. */
export const nahe = (a: number, b: number, relativ = 0.05, absolut = 0.5): boolean =>
  Math.abs(a - b) <= Math.max(absolut, Math.abs(b) * relativ);

/** Eine einfache Zufallsfolge aus einem Seed (mulberry32): dieselbe Aufgabe je Seed. */
export function zufall(seed: number): () => number {
  let state = (Math.imul(seed >>> 0, 2654435761) + 12345) >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // die ersten Werte benachbarter Seeds liegen nah beieinander: einige verwerfen
  next();
  next();
  return next;
}

/** Ein Element aus einer Liste nach der Zufallsfolge. */
export const wahl = <T>(next: () => number, liste: readonly T[]): T => liste[Math.floor(next() * liste.length)] as T;

/** Die Liste in zufälliger, vom Seed bestimmter Reihenfolge (Fisher-Yates). */
export function mischen<T>(next: () => number, liste: readonly T[]): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

/**
 * Ein Zahlen-Wert aus der Eingabe der Lernenden, sonst NaN: Komma oder Punkt, Plus, Minus auch als typografisches
 * Minus (U+2212) oder Gedankenstrich, Leerzeichen und eine Einheit dahinter („6 m/s“, „−2 °C“, „12,5 kJ“).
 */
export function lesen(text: string): number {
  const t = text
    .trim()
    .replace(/[\u2212\u2013\u2012]/g, "-")
    .replace(/\s+/g, " ");
  const m = /^([+-]?) ?(\d+(?:[.,]\d+)?|[.,]\d+)(?: ?[^\d\s.,+-][^\d]*)?$/.exec(t);
  if (m === null) return Number.NaN;
  const zahl = Number((m[2] as string).replace(",", "."));
  return m[1] === "-" ? -zahl : zahl;
}

// ---------------------------------------------------------------------------------------------------------------
// Energien

/** Lageenergie in J: Masse in kg, Höhe in m. */
export const lageenergie = (masse: number, hoehe: number): number => masse * G * hoehe;
/** Bewegungsenergie in J: Masse in kg, Tempo in m/s. */
export const bewegungsenergie = (masse: number, tempo: number): number => 0.5 * masse * tempo * tempo;
/** Das Tempo am Fuß einer reibungsfreien Bahn der Höhe h in m/s. */
export const tempoAusHoehe = (hoehe: number): number => Math.sqrt(2 * G * hoehe);
/** Wirkungsgrad: Nutzenergie durch zugeführte Energie. */
export const wirkungsgrad = (nutz: number, zu: number): number => nutz / zu;

// ---------------------------------------------------------------------------------------------------------------
// Bahnen: Achterbahn und Pendel

/** Die Form einer Bahn: Höhe und Steigung über dem Ort x (m). */
export interface Bahn {
  name: "huegel" | "tal" | "pendel";
  /** Höhe y über dem tiefsten Punkt in m. */
  hoehe: (x: number) => number;
  /** Steigung dy/dx. */
  steigung: (x: number) => number;
  xMin: number;
  xMax: number;
  /** Die größte Höhe, die die Zeichnung zeigt, in m. */
  yMax: number;
}

/** Eine weiche Stufe von (x0, y0) nach (x1, y1) mit waagerechten Enden (Kosinus). */
const stufe = (x: number, x0: number, y0: number, x1: number, y1: number) => {
  const u = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
  return {
    y: y0 + (y1 - y0) * ((1 - Math.cos(Math.PI * u)) / 2),
    dy: ((y1 - y0) * Math.PI * Math.sin(Math.PI * u)) / (2 * (x1 - x0)),
  };
};

/**
 * Eine Achterbahn aus Streckenpunkten (x, y), von links nach rechts; zwischen den Punkten weich verbunden.
 * Der erste Abschnitt ist die Auffahrt, an der Lernende die Starthöhe wählen.
 */
export function strecke(name: "huegel" | "tal", punkte: readonly (readonly [number, number])[]): Bahn {
  const xs = punkte.map((p) => p[0]);
  const f = (x: number) => {
    for (let i = 0; i < punkte.length - 1; i++) {
      const a = punkte[i] as readonly [number, number];
      const b = punkte[i + 1] as readonly [number, number];
      if (x <= b[0] || i === punkte.length - 2) return stufe(x, a[0], a[1], b[0], b[1]);
    }
    return { y: 0, dy: 0 };
  };
  return {
    name,
    hoehe: (x) => f(x).y,
    steigung: (x) => f(x).dy,
    xMin: xs[0] as number,
    xMax: xs[xs.length - 1] as number,
    yMax: Math.max(...punkte.map((p) => p[1])),
  };
}

/** Der Hügel: Auffahrt aus der Höhe `start` ins Tal, dann ein Hügel der Höhe `huegel`, dann Auslauf. */
export const huegelBahn = (huegel: number, start = 20): Bahn =>
  strecke("huegel", [
    [0, start],
    [30, 0],
    [40, 0],
    [60, huegel],
    [80, 0],
    [95, 0],
  ]);

/** Das Tal: nur die Auffahrt und ein langer Auslauf (reibungsfrei kommt der Wagen am Fuß mit dem Tempo √(2gh) an). */
export const talBahn = (start = 20): Bahn =>
  strecke("tal", [
    [0, start],
    [30, 0],
    [60, 0],
  ]);

/** Das Pendel der Länge L (m): der Körper hängt an einem Faden, die Bahn ist ein Kreisbogen. */
export const pendelBahn = (laenge: number): Bahn => {
  const r = laenge;
  const grenze = 0.92 * r;
  const c = (x: number) => Math.max(-grenze, Math.min(grenze, x));
  return {
    name: "pendel",
    hoehe: (x) => r - Math.sqrt(r * r - c(x) * c(x)),
    steigung: (x) => c(x) / Math.sqrt(r * r - c(x) * c(x)),
    xMin: -grenze,
    xMax: grenze,
    yMax: r - Math.sqrt(r * r - grenze * grenze),
  };
};

/** Der Ort x auf der ersten, fallenden Strecke, an dem die Höhe `h` erreicht ist (Pendel: auf der linken Seite). */
export function startOrt(bahn: Bahn, h: number): number {
  let lo = bahn.xMin;
  let hi = bahn.name === "pendel" ? 0 : 30;
  // die Bahn fällt zwischen lo und hi: die Höhe nimmt mit x ab
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (bahn.hoehe(mid) > h) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Ein Zustand des Wagens zu einer Zeit. */
export interface Zustand {
  t: number;
  x: number;
  y: number;
  /** Tempo längs der Bahn in m/s (Betrag). */
  v: number;
  /** Anteile der Anfangsenergie in J. */
  lage: number;
  bewegung: number;
  waerme: number;
}

export interface Fahrt {
  masse: number;
  /** Anfangsenergie m·g·h in J. */
  gesamt: number;
  zustaende: Zustand[];
  /** Zeit bis zum Ende in s. */
  ende: number;
  /** Warum die Fahrt endet: Bahnende, Stillstand oder Zeitgrenze. */
  endeArt: "ende" | "stillstand" | "zeit";
  /** Das höchste Tempo in m/s. */
  vMax: number;
  /** Die Reibungsarbeit der ganzen Fahrt in J (die Wärme am Ende). */
  reibarbeit: number;
}

export interface FahrtEinstellung {
  bahn: Bahn;
  /** Starthöhe in m (Wagen startet aus der Ruhe). */
  hoehe: number;
  masse: number;
  /** Reibungszahl: Reibungskraft = Reibungszahl · Normalkraft (näherungsweise m·g·cos). */
  mu: number;
  /** Höchstdauer in s. */
  dauer: number;
}

/**
 * Die Fahrt des Wagens: Beschleunigung längs der Bahn, a = −g·sinθ − μ·g·cosθ (gegen die Fahrtrichtung). Feste
 * Zeitschritte (DT). Die Wärme ist die Reibungsarbeit; Lage + Bewegung + Wärme bleiben gleich der Anfangsenergie.
 */
export function fahre(e: FahrtEinstellung): Fahrt {
  const { bahn, masse, mu } = e;
  // auf dem Scheitel der Auffahrt ist die Steigung 0: der Wagen startet 0,3 m weiter (Höhe um weniger als 1 cm tiefer);
  // mit Reibung muss die Starthöhe also unter der Höhe der Auffahrt liegen
  let x = startOrt(bahn, e.hoehe);
  if (Math.abs(bahn.steigung(x)) < 0.02) x += 0.3;
  const h0 = bahn.hoehe(x);
  let v = 0;
  let t = 0;
  let arbeit = 0;
  const gesamt = masse * G * h0;
  const zustaende: Zustand[] = [];
  let vMax = 0;
  let endeArt: Fahrt["endeArt"] = "zeit";
  const nimm = () => {
    const y = bahn.hoehe(x);
    const lage = masse * G * y;
    const bewegung = 0.5 * masse * v * v;
    zustaende.push({ t, x, y, v: Math.abs(v), lage, bewegung, waerme: Math.max(0, gesamt - lage - bewegung) });
  };
  nimm();
  let i = 0;
  while (t < e.dauer - 1e-9) {
    const steil = bahn.steigung(x);
    const l = Math.sqrt(1 + steil * steil);
    const sin = steil / l;
    const cos = 1 / l;
    const richtung = v > 0 ? 1 : v < 0 ? -1 : 0;
    // Haftreibung: aus dem Stand geht es nur weiter, wenn die Hangabtriebskraft die Reibung übersteigt
    if (richtung === 0 && Math.abs(sin) <= mu * cos) {
      endeArt = "stillstand";
      break;
    }
    const gleiten = richtung !== 0 ? richtung : sin > 0 ? -1 : 1;
    const a = -G * sin - gleiten * mu * G * cos;
    const vNeu = v + a * DT;
    // die Fahrt kehrt um, wenn das Tempo das Vorzeichen wechselt: dann für einen Schritt in Ruhe
    const vNutz = richtung !== 0 && vNeu * richtung < 0 ? 0 : vNeu;
    const dx = ((v + vNutz) / 2) * cos * DT;
    arbeit += mu * masse * G * Math.abs(dx);
    x += dx;
    // das Tempo aus der Energie: Lage + Bewegung + Wärme bleiben genau gleich, die Schritte sammeln keinen Fehler an
    const rest = gesamt - masse * G * bahn.hoehe(x) - arbeit;
    v = vNutz === 0 ? 0 : Math.sign(vNutz) * Math.sqrt(Math.max(0, (2 * rest) / masse));
    t += DT;
    i++;
    if (x >= bahn.xMax) {
      x = bahn.xMax;
      nimm();
      endeArt = "ende";
      break;
    }
    if (x <= bahn.xMin && bahn.name !== "pendel") {
      x = bahn.xMin;
      nimm();
      endeArt = "stillstand";
      break;
    }
    vMax = Math.max(vMax, Math.abs(v));
    if (i % SCHRITT === 0) nimm();
  }
  if (zustaende[zustaende.length - 1]?.t !== t) nimm();
  return { masse, gesamt, zustaende, ende: t, endeArt, vMax, reibarbeit: arbeit };
}

/** Der Zustand des Ablaufs nach `ms` Millisekunden der Uhr (Echtzeit: 1000 ms = 1 s der Fahrt). Danach steht er still. */
export function zeigeBei(f: Fahrt, ms: number): Zustand {
  const z = f.zustaende;
  const letzte = z[z.length - 1] as Zustand;
  const t = Math.max(0, ms) / 1000;
  if (t >= letzte.t) return letzte;
  const i = Math.min(z.length - 2, Math.floor(t / DT_LAUF));
  const a = z[i] as Zustand;
  const b = z[i + 1] as Zustand;
  const u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
  const m = (p: number, q: number) => p + (q - p) * u;
  return {
    t,
    x: m(a.x, b.x),
    y: m(a.y, b.y),
    v: m(a.v, b.v),
    lage: m(a.lage, b.lage),
    bewegung: m(a.bewegung, b.bewegung),
    waerme: m(a.waerme, b.waerme),
  };
}

/** Das Tempo, bei dem der Wagen an der Stelle x vorbeifährt (erste Durchfahrt), oder 0, wenn er sie nicht erreicht. */
export function tempoBei(f: Fahrt, x: number): number {
  for (let i = 1; i < f.zustaende.length; i++) {
    const a = f.zustaende[i - 1] as Zustand;
    const b = f.zustaende[i] as Zustand;
    if ((a.x - x) * (b.x - x) <= 0 && a.x !== b.x) {
      const u = (x - a.x) / (b.x - a.x);
      return a.v + (b.v - a.v) * u;
    }
  }
  return 0;
}

/** Ob der Wagen die Stelle x erreicht (mit Tempo über 0). */
export const erreicht = (f: Fahrt, x: number): boolean => f.zustaende.some((z) => z.x >= x) && tempoBei(f, x) > 0.05;

// ---------------------------------------------------------------------------------------------------------------
// Energieflussdiagramm: Kasten, Pfeile mit Breite in Kästchen

/** Ein Energieflussdiagramm: Eingang, dann je Kasten ein Nutzpfeil nach vorn und ein Abwärmepfeil nach rechts. */
export interface Fluss {
  /** Kästchen, die in den ersten Kasten fließen. */
  ein: number;
  /** Je Kasten die Kästchen des Pfeils nach vorn (der letzte ist der Ausgang). */
  nutz: number[];
  /** Je Kasten die Kästchen der Abwärme. */
  abwaerme: number[];
}

/** Was in den Kasten i hineinfließt. */
export const hinein = (f: Fluss, i: number): number => (i === 0 ? f.ein : (f.nutz[i - 1] as number));

/** Ob in jedem Kasten hinein = heraus gilt. */
export const bilanzStimmt = (f: Fluss): boolean =>
  f.nutz.every((n, i) => n + (f.abwaerme[i] as number) === hinein(f, i));

/** Die Kästen, in denen hinein ≠ heraus gilt. */
export const falscheKaesten = (f: Fluss): number[] =>
  f.nutz.map((n, i) => (n + (f.abwaerme[i] as number) === hinein(f, i) ? -1 : i)).filter((i) => i >= 0);

/** Gesamter Wirkungsgrad der Kette: Ausgang durch Eingang. */
export const kettenWirkungsgrad = (f: Fluss): number => (f.nutz[f.nutz.length - 1] as number) / f.ein;

/** Eine Wirkungsgrad-Angabe in Prozent, gerundet auf ganze Prozent. */
export const prozent = (anteil: number): number => Math.round(anteil * 100);
