import { expect, test } from "vite-plus/test";
import {
  G,
  bilanzStimmt,
  fahre,
  falscheKaesten,
  huegelBahn,
  kettenWirkungsgrad,
  pendelBahn,
  startOrt,
  talBahn,
  tempoAusHoehe,
  tempoBei,
  zeigeBei,
  zufall,
} from "./Energie.ts";

test("reibungsfrei kommt der Wagen am Fuß mit √(2·g·h) an, unabhängig von der Masse", () => {
  for (const masse of [200, 500]) {
    for (const h of [5, 11.25, 20]) {
      const f = fahre({ bahn: talBahn(20), hoehe: h, masse, mu: 0, dauer: 20 });
      expect(f.vMax).toBeCloseTo(tempoAusHoehe(h), 1);
    }
  }
});

test("Lage + Bewegung + Wärme sind zu jeder Zeit gleich der Anfangsenergie, die Wärme ist die Reibungsarbeit", () => {
  const f = fahre({ bahn: huegelBahn(8), hoehe: 15, masse: 300, mu: 0.05, dauer: 30 });
  for (const z of f.zustaende) {
    expect(z.lage + z.bewegung + z.waerme).toBeCloseTo(f.gesamt, 3);
    expect(z.waerme).toBeGreaterThanOrEqual(0);
  }
  const ende = f.zustaende[f.zustaende.length - 1]!;
  // am Ende hat die Rechnung die Reibungsarbeit als Wärme gebucht (Abweichung durch den Zeitschritt höchstens 2 %)
  expect(Math.abs(ende.waerme - f.reibarbeit)).toBeLessThan(0.02 * f.gesamt);
});

test("Echtzeit: die Fahrt dauert so lange, wie die Rechnung sagt, nie schneller", () => {
  const f = fahre({ bahn: talBahn(20), hoehe: 5, masse: 100, mu: 0, dauer: 20 });
  expect(zeigeBei(f, 1000).t).toBeCloseTo(1, 6);
  expect(zeigeBei(f, 500).t).toBeCloseTo(0.5, 6);
  expect(zeigeBei(f, 0).v).toBe(0);
  expect(zeigeBei(f, 99999)).toEqual(zeigeBei(f, 199999));
  // nach 1 s nicht schneller als g · 1 s
  expect(zeigeBei(f, 1000).v).toBeLessThanOrEqual(G * 1 + 1e-6);
});

test("mit Reibung kommt der Wagen langsamer an und der Hügel verlangt mehr Starthöhe", () => {
  const frei = fahre({ bahn: huegelBahn(10), hoehe: 11, masse: 300, mu: 0, dauer: 40 });
  const reib = fahre({ bahn: huegelBahn(10), hoehe: 11, masse: 300, mu: 0.05, dauer: 40 });
  expect(tempoBei(frei, 60)).toBeGreaterThan(0.5);
  expect(tempoBei(reib, 60)).toBe(0);
  expect(reib.vMax).toBeLessThan(frei.vMax);
});

test("das Pendel schwingt und verliert mit Reibung an Höhe", () => {
  const frei = fahre({ bahn: pendelBahn(2), hoehe: 0.3, masse: 1, mu: 0, dauer: 4 });
  const hoechst = Math.max(...frei.zustaende.filter((z) => z.t > 1).map((z) => z.y));
  expect(hoechst).toBeCloseTo(0.3, 1);
  const reib = fahre({ bahn: pendelBahn(2), hoehe: 0.3, masse: 1, mu: 0.01, dauer: 4 });
  const hoechstReib = Math.max(...reib.zustaende.filter((z) => z.t > 1.5).map((z) => z.y));
  expect(hoechstReib).toBeLessThan(0.3);
  expect(startOrt(pendelBahn(2), 0.3)).toBeLessThan(0);
});

test("Bahnen sind deterministisch", () => {
  const a = fahre({ bahn: huegelBahn(8), hoehe: 15, masse: 300, mu: 0.05, dauer: 30 });
  const b = fahre({ bahn: huegelBahn(8), hoehe: 15, masse: 300, mu: 0.05, dauer: 30 });
  expect(a).toEqual(b);
  expect(zufall(7)()).toBe(zufall(7)());
});

test("Fluss: die Bilanz stimmt, wenn hinein gleich heraus ist", () => {
  const ok = { ein: 12, nutz: [4], abwaerme: [8] };
  expect(bilanzStimmt(ok)).toBe(true);
  const kette = { ein: 16, nutz: [12, 5], abwaerme: [4, 7] };
  expect(bilanzStimmt(kette)).toBe(true);
  expect(kettenWirkungsgrad(kette)).toBeCloseTo(5 / 16, 9);
  expect(falscheKaesten({ ein: 16, nutz: [12, 5], abwaerme: [4, 3] })).toEqual([1]);
});

test("lesen versteht Komma, Plus, typografisches Minus und eine Einheit dahinter", async () => {
  const { lesen } = await import("./Energie.ts");
  expect(lesen("12,5")).toBe(12.5);
  expect(lesen("6 m/s")).toBe(6);
  expect(lesen("6 e")).toBe(6);
  expect(lesen("+6")).toBe(6);
  expect(lesen("\u22122")).toBe(-2);
  expect(lesen("-2 °C")).toBe(-2);
  expect(lesen(" 3.5 kJ ")).toBe(3.5);
  expect(Number.isNaN(lesen("abc"))).toBe(true);
  expect(Number.isNaN(lesen("1 2"))).toBe(true);
});

test("ohne Reibung kommt der Wagen aus 10 m Höhe mit 14,1 m/s an", async () => {
  const { fahre, talBahn } = await import("./Energie.ts");
  const f = fahre({ bahn: talBahn(21), hoehe: 10, masse: 400, mu: 0, dauer: 8 });
  expect(f.vMax).toBeCloseTo(Math.sqrt(200), 1);
});
