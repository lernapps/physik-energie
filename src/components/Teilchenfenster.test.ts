import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Teilchenfenster" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Teilchenfenster } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Teilchenfenster, props));
};
const zwei = { name: "Zwei Körper", modus: "zwei", nA: 12, tA: 80, nB: 24, tB: 20 };

test("zwei Fenster zeigen Teilchen, die Zahl der Teilchen und je ein Thermometer mit Skala", async () => {
  const html = await render(zwei);
  expect(html).toContain("<svg");
  expect(html).toContain("12 Teilchen");
  expect(html).toContain("24 Teilchen");
  expect(html).toContain(">°C<");
  expect(html).toContain(">100<");
  // die Temperatur steht nicht als Zahl mit Einheit im Bild, nur die Skala und der Zeiger
  expect(html).not.toContain("80 °C");
});

test("ein Thermometer allein hat die Skala des Bereichs und keine Fenster", async () => {
  const html = await render({
    name: "Thermometer",
    modus: "thermometer",
    nA: 12,
    tA: 22,
    bereichMin: -20,
    bereichMax: 50,
  });
  expect(html).toContain(">-20<");
  expect(html).toContain(">40<");
  expect(html).not.toContain("Teilchen<");
});

test("Regler und Knöpfe gibt es nur, wo etwas zu tun ist", async () => {
  expect(await render(zwei)).not.toContain('type="range"');
  const mit = await render({ ...zwei, modus: "kontakt", stellbar: ["tA", "nB"] });
  expect(mit).toContain("Temperatur A: 80 °C");
  expect(mit).toContain("Teilchen in B: 24");
  expect(mit).toContain("Fenster zusammenschieben");
  expect(mit).toContain("Teilchen anhalten");
  const aufgabe = await render({ ...zwei, modus: "kontakt", ohneKnopf: true });
  expect(aufgabe).not.toContain("Fenster zusammenschieben");
});
