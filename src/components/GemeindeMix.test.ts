import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./GemeindeMix" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: GemeindeMix } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(GemeindeMix, props));
};
const grund = { name: "Ein Tag", tag: 1, wind: 2, solar: 10, speicher: 20 };

test("das Bild zeigt Skala in MW, Uhrzeit, Legende mit Wind, Sonne, Speicher, Zukauf und Bedarf", async () => {
  const html = await render(grund);
  expect(html).toContain("Uhrzeit");
  expect(html).toContain(">MW<");
  for (const wort of ["Wind", "Sonne", "Speicher", "Zukauf aus dem Netz", "Bedarf"])
    expect(html).toContain(`>${wort}<`);
});

test("verdeckt blendet Speicher und Zukauf aus der Legende aus", async () => {
  const html = await render({ ...grund, verdeckt: true });
  expect(html).not.toContain(">Speicher<");
  expect(html).not.toContain(">Zukauf aus dem Netz<");
  expect(html).toContain(">Bedarf<");
});

test("die Tabelle der Kriterien hat keine Punkte, nur Werte mit Einheit", async () => {
  const html = await render({ ...grund, tabelle: true });
  for (const wort of ["Aus dem Netz zugekauft", "Strom weggeworfen", "CO2", "Fläche", "MWh", "ha"])
    expect(html).toContain(wort);
  expect(html).not.toContain("Punkte:");
  expect(await render(grund)).not.toContain("<table");
});

test("Regler gibt es nur, wenn stellbar; bei festem Wind und fester Sonne nur den Speicher", async () => {
  expect(await render(grund)).not.toContain('type="range"');
  const alle = await render({ ...grund, stellbar: true });
  expect(alle).toContain("Windräder");
  expect(alle).toContain("Solaranlagen");
  expect(alle).toContain("Speicher: 20 MWh");
  const fest = await render({ ...grund, stellbar: true, festWindSolar: true });
  expect(fest).not.toContain("Windräder (je");
  expect(fest).toContain("Speicher: 20 MWh");
});

test("ohneSpeicher: kein Speicher-Regler und keine Legende Speicher, Zukauf und Bedarf bleiben", async () => {
  const html = await render({ ...grund, ohneSpeicher: true, stellbar: true });
  expect(html).not.toContain(">Speicher<");
  expect(html).not.toContain("Speicher:");
  expect(html).toContain(">Zukauf aus dem Netz<");
  expect(html).toContain("Windräder");
});
