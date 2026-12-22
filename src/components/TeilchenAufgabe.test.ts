import { expect, test } from "vite-plus/test";
import {
  about,
  check,
  describe,
  generate,
  mistakes,
  naiv,
  naiveLoeser,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./TeilchenAufgabe.ts";
import type { Answer, Art } from "./TeilchenAufgabe.ts";
import { mischTemperatur, thermischeEnergie } from "./Teilchen.ts";

const ARTEN: Art[] = ["ablesen", "vergleich", "ausgleich"];
const seeds = Array.from({ length: 67 }, (_, i) => i + 1);
const props = (art: Art) => ({ art, frage: "Frage?" });

for (const art of ARTEN) {
  test(`${art}: die Lösung besteht, die falsche Antwort fällt durch, jede Aufgabe steht fest`, () => {
    for (const seed of seeds) {
      const task = generate(seed, props(art));
      expect(generate(seed, props(art))).toEqual(task);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
    }
  });

  test(`${art}: der naive Löser liegt auf den meisten Aufgaben falsch`, () => {
    const falsch = seeds.filter((seed) => !check(generate(seed, props(art)), naiv(generate(seed, props(art))))).length;
    expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
  });

  test(`${art}: Rückmeldung nennt die Lösung nicht, Tutor-Tabelle passt zur Prüfung`, () => {
    for (const seed of seeds) {
      const task = generate(seed, props(art));
      expect(reason(task, solution(task), props(art))).toBeUndefined();
      const grund = reason(task, wrong(task), props(art));
      expect(grund).toBeTruthy();
      for (const platz of template(props(art), "de").match(/\{(\w+)\}/g) ?? [])
        expect(params(task, props(art), "de")).toHaveProperty(platz.slice(1, -1));
      const m = mistakes(task, props(art));
      expect(m).toHaveLength(about.mistakes.length);
      for (const answer of m) if (answer !== undefined) expect(check(task, answer)).toBe(false);
      expect(describe(task, props(art), "de").task).toContain("Frage?");
      expect(show(solution(task), task)).not.toBe("");
    }
  });

  test(`${art}: die Frage der Aufgabe enthält keine Zahl`, () => {
    for (const seed of seeds) expect(generate(seed, props(art)).frage).not.toMatch(/\d/);
  });
}

test("vergleich: Temperatur und Energie folgen der Rechnung, alle Antworten kommen vor", () => {
  const teile = seeds.flatMap((s) => String(solution(generate(s, props("vergleich")))).split(","));
  expect(new Set(teile)).toEqual(new Set(["A", "B", "gleich"]));
  for (const seed of seeds) {
    const t = generate(seed, props("vergleich"));
    const b = t.bild;
    const v = (x: number, y: number) => (x === y ? "gleich" : x > y ? "A" : "B");
    expect(solution(t)).toBe(`${v(b.tA, b.tB)},${v(thermischeEnergie(b.nA, b.tA), thermischeEnergie(b.nB, b.tB))}`);
  }
});

test("vergleich und ausgleich: jeder naive Löser liegt einzeln meistens falsch, keine feste Antwort über 30 %", () => {
  for (const art of ["vergleich", "ausgleich"] as Art[]) {
    const zahl = naiveLoeser(generate(1, props(art))).length;
    for (let k = 0; k < zahl; k++) {
      const falsch = seeds.filter((seed) => {
        const task = generate(seed, props(art));
        return !check(task, naiveLoeser(task)[k] as Answer);
      }).length;
      expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
    }
    for (const l of new Set(seeds.map((seed) => solution(generate(seed, props(art)))))) {
      const treffer = seeds.filter((seed) => check(generate(seed, props(art)), l)).length;
      expect(treffer / seeds.length).toBeLessThanOrEqual(0.3);
    }
    const verschieden = new Set(
      Array.from({ length: 400 }, (_, i) => JSON.stringify(generate(i + 1, props(art)).daten)),
    );
    expect(verschieden.size).toBeGreaterThanOrEqual(67);
  }
});

test("ausgleich: die Lösung ist die Mischtemperatur, bei gleicher Teilchenzahl der Mittelwert, nie über der heißeren", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("ausgleich"));
    const b = t.bild;
    expect(solution(t)).toBeCloseTo(mischTemperatur(b.nA, b.tA, b.nB, b.tB), 1);
    expect(solution(t) as number).toBeLessThan(b.tA);
    expect(solution(t) as number).toBeGreaterThan(b.tB);
  }
  expect(seeds.some((s) => generate(s, props("ausgleich")).bild.nA === generate(s, props("ausgleich")).bild.nB)).toBe(
    true,
  );
});

test("ablesen: der Messbereich wechselt, der Wert liegt im Bereich", () => {
  const bereiche = new Set(seeds.map((s) => `${generate(s, props("ablesen")).bild.bereichMin}`));
  expect(bereiche.size).toBeGreaterThanOrEqual(3);
  for (const seed of seeds) {
    const b = generate(seed, props("ablesen")).bild;
    expect(b.tA).toBeGreaterThan(b.bereichMin);
    expect(b.tA).toBeLessThan(b.bereichMax);
  }
});

test("vergleich: Die Lösung der Energiefrage ist dieselbe, ob man mit °C oder mit Kelvin rechnet (die Seite nennt Kelvin nicht)", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("vergleich"));
    const b = t.bild;
    const celsius = b.nA * b.tA === b.nB * b.tB ? "gleich" : b.nA * b.tA > b.nB * b.tB ? "A" : "B";
    expect(celsius).toBe(String(solution(t)).split(",")[1]);
  }
});
