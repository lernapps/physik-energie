// Rechenkern des Teilchenfensters: Teilchen fliegen geradeaus und prallen von den Wänden ab. Ihr Tempo wächst mit der
// Temperatur. Die thermische Energie eines Fensters ist proportional zur Zahl der Teilchen mal der Temperatur in Kelvin.
// Beim Zusammenschieben gleichen sich die Temperaturen aus (Newton: e hoch minus t durch τ). Anzeige und Prüfung rechnen
// mit diesem Code. Zeit in Sekunden Modellzeit; die Anzeige lässt sie in Echtzeit ablaufen (eine Sekunde auf der Uhr).
import { zufall } from "./Energie.ts";

/** 0 °C in Kelvin (gerundet). */
export const KELVIN = 273;
/** Zeitkonstante des Ausgleichs in s. */
export const TAU = 3;
/** Die Modellzeit, nach der der Ausgleich fast fertig ist (e hoch −4, unter 2 %). */
export const KONTAKT_DAUER = 12;

/**
 * Das Tempo der Teilchen im Bild bei Temperatur tc in °C, als Faktor: 0,8 bei 20 °C, 1,6 bei 100 °C. Das Bild übertreibt:
 * Das echte Tempo der Teilchen wächst mit der Wurzel der Kelvin-Temperatur und ändert sich von 0 auf 100 °C nur um etwa 15 %.
 */
export const tempoFaktor = (tc: number): number => 0.4 + (1.2 * (Math.min(120, Math.max(-20, tc)) + 20)) / 120;

/** Thermische Energie in Einheiten: Zahl der Teilchen mal Temperatur in Kelvin. */
export const thermischeEnergie = (n: number, tc: number): number => n * (tc + KELVIN);

/** Die gemeinsame Temperatur nach dem Ausgleich in °C: Die thermische Energie bleibt, die Teilchen teilen sie. */
export const mischTemperatur = (nA: number, tA: number, nB: number, tB: number): number =>
  (thermischeEnergie(nA, tA) + thermischeEnergie(nB, tB)) / (nA + nB) - KELVIN;

/** Die Temperaturen der beiden Fenster `s` Sekunden nach dem Zusammenschieben. */
export function temperaturBei(
  a: { n: number; t: number },
  b: { n: number; t: number },
  s: number,
): { ta: number; tb: number } {
  const ende = mischTemperatur(a.n, a.t, b.n, b.t);
  // der Ausgleich endet genau nach KONTAKT_DAUER: dann haben beide dieselbe Temperatur
  const rest = Math.exp(-KONTAKT_DAUER / TAU);
  const f = Math.max(0, (Math.exp(-Math.max(0, s) / TAU) - rest) / (1 - rest));
  return { ta: ende + (a.t - ende) * f, tb: ende + (b.t - ende) * f };
}

export interface Teilchen {
  /** Startort im Fenster, 0 bis 1. */
  x: number;
  y: number;
  /** Richtung (Einheitsvektor). */
  wx: number;
  wy: number;
}

/** Die Teilchen eines Fensters: dieselbe Zahl und derselbe Seed geben dieselben Teilchen. */
export function teilchenStart(n: number, seed: number): Teilchen[] {
  const next = zufall(seed * 31 + n);
  return Array.from({ length: n }, () => {
    const w = next() * Math.PI * 2;
    return { x: 0.08 + next() * 0.84, y: 0.08 + next() * 0.84, wx: Math.cos(w), wy: Math.sin(w) };
  });
}

const dreieck = (u: number): number => {
  const m = ((u % 2) + 2) % 2;
  return m <= 1 ? m : 2 - m;
};

/** Der Ort eines Teilchens, nachdem es den Weg `weg` zurückgelegt hat (in Fensterbreiten); an den Wänden prallt es ab. */
export const ort = (p: Teilchen, weg: number): { x: number; y: number } => ({
  x: dreieck(p.x + p.wx * weg),
  y: dreieck(p.y + p.wy * weg),
});

/** Ein Thermometer: die Höhe der Säule von 0 bis 1 bei der Temperatur t im Bereich von lo bis hi. */
export const saeule = (t: number, lo: number, hi: number): number => Math.min(1, Math.max(0, (t - lo) / (hi - lo)));
