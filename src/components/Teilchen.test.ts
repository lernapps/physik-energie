import { expect, test } from "vite-plus/test";
import {
  KONTAKT_DAUER,
  TAU,
  mischTemperatur,
  ort,
  saeule,
  teilchenStart,
  tempoFaktor,
  temperaturBei,
  thermischeEnergie,
} from "./Teilchen.ts";

test("heißere Körper haben schnellere Teilchen im Bild", () => {
  expect(tempoFaktor(80)).toBeGreaterThan(tempoFaktor(20));
  expect(tempoFaktor(20)).toBeGreaterThan(tempoFaktor(0));
  expect(tempoFaktor(20)).toBeCloseTo(0.8, 6);
});

test("die Mischtemperatur wiegt nach der Zahl der Teilchen, bei gleicher Zahl ist sie der Mittelwert", () => {
  expect(mischTemperatur(12, 80, 12, 20)).toBeCloseTo(50, 9);
  // 6 heiße Teilchen bei 80 °C, 24 kühle bei 20 °C: viel näher an 20 °C
  expect(mischTemperatur(6, 80, 24, 20)).toBeCloseTo(32, 9);
  expect(mischTemperatur(24, 80, 6, 20)).toBeCloseTo(68, 9);
});

test("die thermische Energie bleibt beim Ausgleich gleich", () => {
  const a = { n: 6, t: 80 };
  const b = { n: 24, t: 20 };
  const vorher = thermischeEnergie(a.n, a.t) + thermischeEnergie(b.n, b.t);
  for (const s of [0, 1, 3, 12]) {
    const { ta, tb } = temperaturBei(a, b, s);
    expect(thermischeEnergie(a.n, ta) + thermischeEnergie(b.n, tb)).toBeCloseTo(vorher, 6);
  }
});

test("Echtzeit: nach τ ist der Unterschied fast auf 1/e gefallen, nach 12 s genau ausgeglichen", () => {
  const a = { n: 12, t: 80 };
  const b = { n: 12, t: 20 };
  expect(temperaturBei(a, b, 0).ta).toBe(80);
  // nach τ = 3 s (3000 ms der Uhr): Unterschied 60 · e^(−1)
  const dann = temperaturBei(a, b, TAU);
  const rest = Math.exp(-KONTAKT_DAUER / TAU);
  expect(dann.ta - dann.tb).toBeCloseTo((60 * (Math.exp(-1) - rest)) / (1 - rest), 9);
  const ende = temperaturBei(a, b, KONTAKT_DAUER);
  expect(ende.ta).toBeCloseTo(ende.tb, 9);
});

test("Teilchen: dieselbe Zahl und derselbe Seed geben dieselben Teilchen, sie bleiben im Fenster", () => {
  const p = teilchenStart(12, 1);
  expect(teilchenStart(12, 1)).toEqual(p);
  expect(p).toHaveLength(12);
  for (const t of p) {
    expect(Math.hypot(t.wx, t.wy)).toBeCloseTo(1, 9);
    for (const weg of [0, 0.7, 1.3, 5.2, 99]) {
      const o = ort(t, weg);
      expect(o.x).toBeGreaterThanOrEqual(0);
      expect(o.x).toBeLessThanOrEqual(1);
      expect(o.y).toBeGreaterThanOrEqual(0);
      expect(o.y).toBeLessThanOrEqual(1);
    }
  }
});

test("Thermometer: die Säule liegt zwischen 0 und 1", () => {
  expect(saeule(50, 0, 100)).toBe(0.5);
  expect(saeule(-30, 0, 100)).toBe(0);
  expect(saeule(500, 0, 100)).toBe(1);
});
