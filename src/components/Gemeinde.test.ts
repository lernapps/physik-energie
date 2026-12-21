import { expect, test } from "vite-plus/test";
import { SPEICHER_ETA, alleMixe, erfuellt, rechne, wuerfleTag, zaehleLoesungen } from "./Gemeinde.ts";

const tage = Array.from({ length: 30 }, (_, i) => wuerfleTag(i + 1));

test("der Tag steht je Seed fest, der Bedarf hat den Mittelwert, Wind und Sonne liegen zwischen 0 und 1", () => {
  expect(wuerfleTag(5)).toEqual(wuerfleTag(5));
  for (const t of tage) {
    expect(t.bedarf.reduce((s, x) => s + x, 0) / 24).toBeCloseTo(t.bedarfMittel, 9);
    for (const f of [...t.windFaktor, ...t.sonneFaktor]) {
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThanOrEqual(1);
    }
    // nachts scheint keine Sonne
    expect(t.sonneFaktor[0]).toBe(0);
    expect(t.sonneFaktor[23]).toBe(0);
  }
});

test("Energie bleibt: Erzeugung gleich Verbrauch plus Weggeworfenes plus Speicherverlust plus Speicheränderung", () => {
  for (const t of tage.slice(0, 10)) {
    for (const m of [
      { wind: 3, solar: 12, speicher: 30 },
      { wind: 0, solar: 20, speicher: 0 },
      { wind: 8, solar: 30, speicher: 80 },
    ]) {
      const e = rechne(t, m);
      const erzeugung = e.stunden.reduce((s, x) => s + x.wind + x.sonne, 0);
      const direkt = e.stunden.reduce((s, x) => s + Math.min(x.wind + x.sonne, x.bedarf), 0);
      const geladen = e.stunden.reduce((s, x) => s + x.speicherAuf, 0);
      const entladen = e.stunden.reduce((s, x) => s + x.speicherAb, 0);
      const endStand = e.stunden[23]!.stand;
      // Erzeugung = direkt genutzt + geladen + weggeworfen
      expect(erzeugung).toBeCloseTo(direkt + geladen + e.abgeregelt, 6);
      // Speicher: geladen mal η = Stand + entladen durch η
      expect(geladen * SPEICHER_ETA).toBeCloseTo(endStand + entladen / SPEICHER_ETA, 6);
      // Bedarf = direkt + entladen + zukauf
      const bedarf = e.stunden.reduce((s, x) => s + x.bedarf, 0);
      expect(bedarf).toBeCloseTo(direkt + entladen + e.zukauf, 6);
    }
  }
});

test("ohne Anlagen wird alles zugekauft, ein größerer Speicher kauft nie mehr zu", () => {
  const t = tage[0]!;
  const leer = rechne(t, { wind: 0, solar: 0, speicher: 0 });
  expect(leer.deckung).toBe(0);
  expect(leer.zukauf).toBeCloseTo(t.bedarfMittel * 24, 6);
  for (const t2 of tage.slice(0, 8)) {
    let vorher = Infinity;
    for (const sp of [0, 10, 20, 40, 80]) {
      const z = rechne(t2, { wind: 2, solar: 14, speicher: sp }).zukauf;
      expect(z).toBeLessThanOrEqual(vorher + 1e-9);
      vorher = z;
    }
  }
});

test("es gibt Tage, an denen auch der größte Mix nicht reicht, und Tage, an denen ein kleiner Mix genügt", () => {
  const grosse = tage.map((t) => rechne(t, { wind: 8, solar: 30, speicher: 80 }).zukauf);
  expect(grosse.some((z) => z > 10)).toBe(true);
  expect(grosse.some((z) => z < 1)).toBe(true);
});

test("Grenzen: erfüllt prüft nur die gesetzten, und die Zahl der Lösungen stimmt mit dem Raster überein", () => {
  const t = tage[0]!;
  const e = rechne(t, { wind: 4, solar: 20, speicher: 40 });
  expect(erfuellt(e, {})).toBe(true);
  expect(erfuellt(e, { zukaufMax: e.zukauf + 1 })).toBe(true);
  expect(erfuellt(e, { zukaufMax: e.zukauf - 1 })).toBe(false);
  expect(zaehleLoesungen(t, {})).toBe(alleMixe().length);
});
