import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Energiefluss" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Energiefluss } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Energiefluss, props));
};
const lampe = {
  name: "Eine Lampe",
  einheit: "J",
  zelle: 10,
  kasten: ["Lampe"],
  ein: 10,
  nutz: [1],
  abwaerme: [9],
  eingangName: "elektrisch",
  nutzNamen: ["Licht"],
};

test("das Bild zeigt Kasten, Pfeile, Maßstab und die Namen der Formen", async () => {
  const html = await render(lampe);
  expect(html).toContain("<svg");
  expect(html).toContain("Lampe");
  expect(html).toContain("elektrisch");
  expect(html).toContain("Licht");
  expect(html).toContain("Wärme");
  expect(html).toContain("1 Kästchen = 10 J");
});

test("ohne zahlen stehen die Werte nicht im Bild, mit zahlen schon", async () => {
  const ohne = await render(lampe);
  expect(ohne).not.toContain("100 J");
  const mit = await render({ ...lampe, zahlen: true });
  expect(mit).toContain("100 J");
  expect(mit).toContain("90 J");
});

test("die Breite eines Pfeils ist die Zahl der Kästchen mal fünf", async () => {
  const html = await render(lampe);
  expect(html).toContain('width="50"');
  expect(html).toContain('width="5"');
});

test("der Satz zur Bilanz sagt, ob hinein gleich heraus ist", async () => {
  const gut = await render({ ...lampe, bilanzZeigen: true });
  expect(gut).toContain("Die Bilanz stimmt.");
  const schlecht = await render({ ...lampe, abwaerme: [7], bilanzZeigen: true });
  expect(schlecht).toContain("Die Bilanz stimmt noch nicht.");
});

test("Regler gibt es nur, wenn etwas stellbar ist, und jeder hat einen Namen", async () => {
  expect(await render(lampe)).not.toContain('type="range"');
  const mit = await render({ ...lampe, stellbar: "abwaerme" });
  expect(mit).toContain('type="range"');
  expect(mit).toContain("Pfeil „Wärme“ aus Lampe");
});
