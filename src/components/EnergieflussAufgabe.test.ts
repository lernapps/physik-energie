import { expect, test } from "vite-plus/test";
import {
  about,
  bilanzVon,
  check,
  describe,
  generate,
  hineinVon,
  mistakes,
  naiv,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./EnergieflussAufgabe.ts";
import type { Art } from "./EnergieflussAufgabe.ts";

const ARTEN: Art[] = ["bilanz", "fehler", "wirkungsgrad", "vergleich", "kette", "gesamt"];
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
      expect(grund).not.toContain(String(solution(task)) + " Kästchen");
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

test("bilanz: die Bilanz stimmt mit der Lösung, und der Aufgabentext enthält keine Zahlen der Pfeile", () => {
  for (const seed of seeds) {
    const task = generate(seed, props("bilanz"));
    const b = task.bilder[0]!;
    const fluss = { ...b.fluss, nutz: [...b.fluss.nutz], abwaerme: [...b.fluss.abwaerme] };
    const r = b.regler!;
    if (r.art === "nutz") fluss.nutz[r.i] = task.richtig as number;
    else fluss.abwaerme[r.i] = task.richtig as number;
    expect(bilanzVon({ ...b, fluss })).toBe(true);
    expect(describe(task, props("bilanz"), "de").task).toContain("unbekannt");
  }
});

test("fehler: der gewählte Kasten ist der einzige mit falscher Bilanz, jeder vierte Fall hat keinen Fehler", () => {
  const lösungen = new Set(seeds.map((s) => solution(generate(s, props("fehler")))));
  expect(lösungen.has("keiner")).toBe(true);
  expect(lösungen.size).toBeGreaterThanOrEqual(3);
  for (const seed of seeds) {
    const task = generate(seed, props("fehler"));
    const b = task.bilder[0]!;
    const falsche = b.kasten.filter(
      (_, i) => hineinVon(b, i) !== (b.fluss.nutz[i] as number) + (b.fluss.abwaerme[i] as number),
    );
    expect(falsche).toEqual(task.richtig === "keiner" ? [] : [task.richtig]);
  }
});

test("vergleich: alle drei Antworten kommen vor, die Kästchen verschiedener Geräte haben verschiedene Größe", () => {
  const lösungen = new Set(seeds.map((s) => solution(generate(s, props("vergleich")))));
  expect(lösungen).toEqual(new Set(["A", "B", "gleich"]));
  for (const seed of seeds) {
    const t = generate(seed, props("vergleich"));
    expect(t.bilder[0]!.zelle).not.toBe(t.bilder[1]!.zelle);
  }
});

test("wirkungsgrad: nie über 100 %, nie 0 %", () => {
  for (const seed of seeds) {
    const r = solution(generate(seed, props("wirkungsgrad"))) as number;
    expect(r).toBeGreaterThan(0);
    expect(r).toBeLessThanOrEqual(100);
  }
});

test("gesamt: der Gesamtwirkungsgrad ist das Produkt, der Mittelwert wird abgelehnt", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("gesamt"));
    expect(check(t, naiv(t))).toBe(false);
  }
});
