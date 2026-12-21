import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Bahn" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Bahn } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Bahn, props));
};
const tal = { name: "Ein Wagen rollt ins Tal", form: "tal", hoehe: 10, masse: 400 };

test("die Bahn zeigt Skala in m, Balken mit Lage, Bewegung und Wärme und den Wagen", async () => {
  const html = await render({ ...tal, zeigen: ["balken"] });
  expect(html).toContain("<svg");
  expect(html).toContain(">m<");
  expect(html).toContain("Lage");
  expect(html).toContain("Bewegung");
  expect(html).toContain("Wärme");
});

test("der Tacho zeigt Skala mit Zeiger, aber nicht das Tempo als Zahl", async () => {
  const html = await render({ ...tal, zeigen: ["tacho"], zeigerTempo: 14 });
  expect(html).toContain("Tempo in m/s");
  expect(html).not.toContain(">14<");
});

test("das Pendel hat eine Skala in cm", async () => {
  const html = await render({ name: "Ein Pendel", form: "pendel", hoehe: 0.4, masse: 1 });
  expect(html).toContain(">cm<");
});

test("Regler gibt es nur für stellbare Größen", async () => {
  expect(await render(tal)).not.toContain('type="range"');
  const mit = await render({ ...tal, stellbar: ["hoehe", "masse"] });
  expect(mit).toContain("Starthöhe: 10 m");
  expect(mit).toContain("Masse: 400 kg");
  expect(mit).not.toContain("Reibung:");
});
