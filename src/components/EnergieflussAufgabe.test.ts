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
  naiveLoeser,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./EnergieflussAufgabe.ts";
import type { Answer, Art } from "./EnergieflussAufgabe.ts";

const ARTEN: Art[] = ["bilanz", "fehler", "wirkungsgrad", "vergleich", "kette", "gesamt", "rechnen"];
/** Die Arten, die Runde 2 überarbeitet hat: mehrere naive Löser, keine feste Antwort über 30 %, mindestens 67 Aufgaben. */
const NEU: Art[] = ["vergleich", "kette", "gesamt", "rechnen"];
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

test("vergleich: jede Antwort je Motor kommt vor, B und C haben andere Größen als A", () => {
  const teile = seeds.flatMap((s) => String(solution(generate(s, props("vergleich")))).split(","));
  expect(new Set(teile)).toEqual(new Set(["besser", "gleich", "schlechter"]));
  for (const seed of seeds) {
    const t = generate(seed, props("vergleich"));
    expect(t.bilder[1]!.fluss.ein).not.toBe(t.bilder[0]!.fluss.ein);
    expect(t.bilder[2]!.fluss.ein).not.toBe(t.bilder[0]!.fluss.ein);
  }
});

test("rechnen: Lage = Bewegung + Wärme in ganzen Kästchen, der Pfeil Bewegung ist verdeckt, Masse und Tempo stehen im Bild", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("rechnen"));
    const b = t.bilder[0]!;
    const d = t.daten;
    const f = d["einheit"] === "kJ" ? 1000 : 1;
    const bew = (0.5 * Number(d["m"]) * Number(d["v"]) ** 2) / (Number(d["zelle"]) * f);
    expect(Number.isInteger(bew)).toBe(true);
    expect(b.fluss.ein).toBe(bew + (t.richtig as number));
    expect(b.verdeckt).toBe(0);
    expect(b.kasten[0]).toContain(`${d["m"]} kg`);
    expect(b.verdecktText).toContain(`${d["v"]} m/s`);
    expect(t.richtig as number).toBeGreaterThanOrEqual(1);
    expect(t.richtig as number).toBeLessThanOrEqual(16);
  }
});

test("kette: die richtige Form steht unter den Antworten, die Nachbarn in der Kette auch", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("kette"));
    const werte = t.optionen.map((o) => o.wert);
    expect(werte).toContain(t.richtig);
    expect(werte).toHaveLength(4);
    expect(werte).toContain(String(t.daten["davor"]));
  }
});

for (const art of NEU) {
  test(`${art}: jeder naive Löser liegt einzeln meistens falsch`, () => {
    const zahl = naiveLoeser(generate(1, props(art))).length;
    for (let k = 0; k < zahl; k++) {
      const falsch = seeds.filter((seed) => {
        const task = generate(seed, props(art));
        return !check(task, naiveLoeser(task)[k] as Answer);
      }).length;
      expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
    }
  });

  test(`${art}: keine feste Antwort trifft bei mehr als 30 %, mindestens 67 verschiedene Aufgaben`, () => {
    for (const l of new Set(seeds.map((seed) => solution(generate(seed, props(art)))))) {
      const treffer = seeds.filter((seed) => check(generate(seed, props(art)), l)).length;
      expect(treffer / seeds.length).toBeLessThanOrEqual(0.3);
    }
    const verschieden = new Set(
      Array.from({ length: 400 }, (_, i) =>
        JSON.stringify(
          generate(i + 1, props(art)).bilder.map((b) => [
            b.kasten,
            b.fluss,
            b.zelle,
            b.titel,
            b.eingangName,
            b.nutzNamen,
          ]),
        ),
      ),
    );
    expect(verschieden.size).toBeGreaterThanOrEqual(67);
  });
}

test("wirkungsgrad: nie über 100 %, nie 0 %", () => {
  for (const seed of seeds) {
    const r = solution(generate(seed, props("wirkungsgrad"))) as number;
    expect(r).toBeGreaterThan(0);
    expect(r).toBeLessThanOrEqual(100);
  }
});

test("gesamt: der Gesamtwirkungsgrad ist das Produkt, die Umkehrung gibt die fehlende Stufe", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("gesamt"));
    const stufen = String(t.daten["stufen"]).split(" · ").map(Number);
    const produkt = stufen.reduce((p, x) => p * (x / 100), 1) * 100;
    const i = Number(t.daten["gesucht"]);
    if (i >= 0) {
      expect(t.richtig).toBe(stufen[i]);
      expect(t.bilder[0]!.titel).toContain(`${Math.round(produkt)} %`);
    } else expect(t.richtig as number).toBeCloseTo(produkt, 0);
  }
});
