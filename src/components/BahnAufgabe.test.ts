import { expect, test } from "vite-plus/test";
import { fahre, pendelBahn, talBahn, tempoAusHoehe } from "./Energie.ts";
import {
  about,
  check,
  describe,
  generate,
  mistakes,
  naiv,
  naiveLoeser,
  umkehr,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./BahnAufgabe.ts";
import type { Answer, Art } from "./BahnAufgabe.ts";

const ARTEN: Art[] = ["masse", "tempo", "waerme", "pendel"];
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

  test(`${art}: jeder naive Löser einzeln liegt meistens falsch`, () => {
    const zahl = naiveLoeser(generate(1, props(art))).length;
    for (let k = 0; k < zahl; k++) {
      const falsch = seeds.filter((seed) => {
        const task = generate(seed, props(art));
        return !check(task, naiveLoeser(task)[k] as Answer);
      }).length;
      expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
    }
  });

  test(`${art}: keine feste Antwort trifft bei mehr als 30 % der Aufgaben, mindestens 67 verschiedene Aufgaben`, () => {
    const loesungen = seeds.map((seed) => solution(generate(seed, props(art))));
    for (const l of new Set(loesungen)) {
      const treffer = seeds.filter((seed) => check(generate(seed, props(art)), l)).length;
      expect(treffer / seeds.length).toBeLessThanOrEqual(0.3);
    }
    const verschieden = new Set(
      Array.from({ length: 300 }, (_, i) => JSON.stringify(generate(i + 1, props(art)).daten)),
    );
    expect(verschieden.size).toBeGreaterThanOrEqual(67);
  }, 120_000);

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

  test(`${art}: die Zahlen stehen in der Zeichnung, nicht im Aufgabentext`, () => {
    for (const seed of seeds) {
      const task = generate(seed, props(art));
      expect(task.frage).not.toMatch(/\d/);
      expect(task.strecken.every((s) => /\d/.test(s.titel))).toBe(true);
    }
  });
}

test("masse: jede Antwort je Wagen kommt vor, und B und C sind andere Wagen als A", () => {
  const teile = seeds.flatMap((s) => String(solution(generate(s, props("masse")))).split(","));
  expect(new Set(teile)).toEqual(new Set(["mehr", "gleich", "weniger"]));
  for (const seed of seeds) {
    const d = generate(seed, props("masse")).daten;
    expect(`${d["mB"]}/${d["hB"]}`).not.toBe(`${d["mA"]}/${d["hA"]}`);
    expect(`${d["mC"]}/${d["hC"]}`).not.toBe(`${d["mB"]}/${d["hB"]}`);
  }
});

test("tempo: die Lösung ist die Rechnung der Bahn, auch mit der Fahrt des Wagens", () => {
  for (const seed of seeds.slice(0, 12)) {
    const t = generate(seed, props("tempo"));
    const s = t.strecken[0]!;
    const f = fahre({ bahn: talBahn(s.hoeheMax), hoehe: s.hoehe, masse: s.masse, mu: 0, dauer: 9 });
    expect(Math.abs(f.vMax - (solution(t) as number))).toBeLessThan(0.1);
    expect(solution(t)).toBeCloseTo(tempoAusHoehe(s.hoehe), 9);
  }
});

test("waerme: die Reibung der Bahn führt zum Tempo am Zeiger, die Wärme ist die Bilanz", () => {
  for (const seed of seeds.slice(0, 10)) {
    const t = generate(seed, props("waerme"));
    const s = t.strecken[0]!;
    const f = fahre({ bahn: talBahn(s.hoeheMax), hoehe: s.hoehe, masse: s.masse, mu: s.reibung, dauer: 9 });
    expect(Math.abs(f.vMax - (s.zeigerTempo as number))).toBeLessThan(0.3);
    const heiss = (s.masse * 10 * s.hoehe - 0.5 * s.masse * (s.zeigerTempo as number) ** 2) / 1000;
    expect(solution(t)).toBeCloseTo(heiss, 2);
    expect(heiss).toBeGreaterThan(0);
  }
});

test("pendel: mit der Reibung der Zeichnung erreicht die Rechnung nach n halben Schwüngen die Höhe der Lösung", () => {
  for (const seed of seeds.slice(0, 8)) {
    const t = generate(seed, props("pendel"));
    const s = t.strecken[0]!;
    const n = Number(t.daten["n"]);
    const punkte = umkehr(
      fahre({ bahn: pendelBahn(1), hoehe: s.hoehe, masse: 1, mu: s.reibung, dauer: s.dauer + 0.2 }),
    );
    expect(Math.abs((punkte[n - 1]?.y ?? 0) * 100 - (solution(t) as number))).toBeLessThan(0.5);
    expect(punkte[n - 1]?.t ?? 99).toBeLessThanOrEqual(s.dauer);
  }
});
