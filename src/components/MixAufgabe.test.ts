import { expect, test } from "vite-plus/test";
import {
  about,
  check,
  describe,
  generate,
  mistakes,
  naiv,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./MixAufgabe.ts";
import type { Art } from "./MixAufgabe.ts";
import { rechne, wuerfleTag, zaehleLoesungen } from "./Gemeinde.ts";

const ARTEN: Art[] = ["kriterium", "speicher"];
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
      // die Rückmeldung nennt nicht die gesuchte Größe als Lösung (sie nennt Werte des Mixes der Lernenden)
      expect(grund).not.toContain(`mindestens ${String(solution(task))}`);
      for (const platz of template(props(art), "de").match(/\{(\w+)\}/g) ?? [])
        expect(params(task, props(art), "de")).toHaveProperty(platz.slice(1, -1));
      const m = mistakes(task, props(art));
      expect(m).toHaveLength(about.mistakes.length);
      for (const answer of m) if (answer !== undefined) expect(check(task, answer)).toBe(false);
      expect(describe(task, props(art), "de").task).toContain("Frage?");
      expect(show(solution(task), task)).not.toBe("");
    }
  });
}

test("kriterium: mehrere Mixe sind richtig, und die Ziele widersprechen sich nicht (es gibt Lösungen)", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("kriterium"));
    const n = zaehleLoesungen(wuerfleTag(t.tagNr), t.grenzen);
    expect(n).toBeGreaterThanOrEqual(8);
    expect(t.daten["loesungen"]).toBe(n);
  }
});

test("kriterium: alle drei Arten von Zielen kommen vor, und die Fläche ist immer begrenzt", () => {
  const arten = new Set(
    seeds.map((s) => {
      const g = generate(s, props("kriterium")).grenzen;
      return `${g.zukaufMax !== undefined}-${g.co2Max !== undefined}-${g.abgeregeltMax !== undefined}`;
    }),
  );
  expect(arten.size).toBeGreaterThanOrEqual(3);
  for (const s of seeds) expect(generate(s, props("kriterium")).grenzen.flaecheMax).toBeDefined();
});

test("kriterium: die Rückmeldung nennt die verletzten Ziele mit dem Wert des Mixes der Lernenden", () => {
  const t = generate(1, props("kriterium"));
  const grund = reason(t, "0,0,0", props("kriterium")) ?? "";
  expect(grund).toMatch(/zugekauft|CO2/);
  expect(reason(t, "kaputt", props("kriterium"))).toContain("Regler");
});

test("speicher: unterhalb der Lösung wird zugekauft, die Lösung reicht, mehr als 10 MWh darüber ist zu groß", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("speicher"));
    const tag = wuerfleTag(t.tagNr);
    const soll = solution(t) as number;
    expect(rechne(tag, { ...t.start, speicher: soll }).zukauf).toBeLessThanOrEqual(1);
    expect(rechne(tag, { ...t.start, speicher: Math.max(0, soll - 5) }).zukauf).toBeGreaterThan(1);
    expect(check(t, soll + 10)).toBe(true);
    expect(check(t, soll + 15)).toBe(false);
    expect(check(t, soll - 5)).toBe(false);
  }
});
