<script setup lang="ts">
// Der Gemeinde-Mix: Eine Gemeinde hat an einem gewürfelten Tag Wetter und Strombedarf. Lernende stellen Windräder, Solaranlagen
// und einen Speicher ein und sehen Stunde für Stunde, was geliefert wird und was zugekauft werden muss. Eine Tabelle zeigt
// die Kriterien nebeneinander, ohne Punktestand: Welcher Mix passt, hängt davon ab, was der Gemeinde wichtig ist. Die
// Rechnung steht in Gemeinde.ts, dieselbe, mit der MixAufgabe prüft.
//
// Beispiel (Props): name="Ein Tag der Gemeinde", tag=1, wind=2, solar=10, speicher=20, stellbar=true, tabelle=true
import { computed, ref, watch } from "vue";
import { GRENZEN, SCHRITTE, rechne, wuerfleTag } from "./Gemeinde.ts";
import { zahl } from "./Energie.ts";

const props = defineProps<{
  /** Was das Bild zeigt, für Bildschirmleser. */
  name: string;
  /** Die Nummer des gewürfelten Tages. */
  tag: number;
  /** Start des Mixes. */
  wind: number;
  solar: number;
  speicher: number;
  /** Lernende dürfen die drei Regler bewegen. */
  stellbar?: boolean;
  /** Die Tabelle mit den Kriterien zeigen. */
  tabelle?: boolean;
  /** Ziele der Gemeinde, als Text unter dem Bild. */
  ziele?: string;
  /** „Anderer Tag“ erlauben. */
  tagWechseln?: boolean;
  /** Nur Wind, Sonne und Bedarf zeigen: Was der Speicher und das Netz tun, bleibt verdeckt (zum Beispiel vor „Prüfen“). */
  verdeckt?: boolean;
  /** Wind und Sonne sind vorgegeben, nur der Speicher ist einstellbar. */
  festWindSolar?: boolean;
  /** Die Seite kennt noch keinen Speicher: kein Speicher-Regler, keine Legende „Speicher“ (der Speicher bleibt leer). */
  ohneSpeicher?: boolean;
}>();
const emit = defineEmits<{ aendern: [{ wind: number; solar: number; speicher: number }] }>();

const nummer = ref(props.tag);
const w = ref(props.wind);
const s = ref(props.solar);
const sp = ref(props.ohneSpeicher ? 0 : props.speicher);
watch(
  () => [props.tag, props.wind, props.solar, props.speicher],
  () => {
    nummer.value = props.tag;
    w.value = props.wind;
    s.value = props.solar;
    sp.value = props.ohneSpeicher ? 0 : props.speicher;
  },
);
const tagDaten = computed(() => wuerfleTag(nummer.value));
const ergebnis = computed(() => rechne(tagDaten.value, { wind: w.value, solar: s.value, speicher: sp.value }));
const wert = (e: Event) => Number((e.target as HTMLInputElement).value);
function melde(): void {
  emit("aendern", { wind: w.value, solar: s.value, speicher: sp.value });
}
const regW = (e: Event) => {
  w.value = wert(e);
  melde();
};
const regS = (e: Event) => {
  s.value = wert(e);
  melde();
};
const regSp = (e: Event) => {
  sp.value = wert(e);
  melde();
};
const nochmal = () => (nummer.value = nummer.value + 1);

// Bild
const X0 = 36;
const X1 = 312;
const YB = 150;
const YT = 14;
const hoch = computed(() => {
  const m = Math.max(
    ...ergebnis.value.stunden.map((x) => Math.max(x.bedarf, x.wind + x.sonne + x.speicherAb + x.zukauf)),
  );
  return Math.max(15, Math.ceil(m / 5) * 5);
});
const ky = computed(() => (YB - YT) / hoch.value);
const bw = (X1 - X0) / 24;
const py = (v: number) => YB - v * ky.value;
const balken = computed(() =>
  ergebnis.value.stunden.map((x, h) => {
    const wind = x.wind;
    const sonne = x.sonne;
    const ab = props.verdeckt ? 0 : x.speicherAb;
    const kauf = props.verdeckt ? 0 : x.zukauf;
    return {
      x: X0 + h * bw + 1,
      wind: { y: py(wind), h: wind * ky.value },
      sonne: { y: py(wind + sonne), h: sonne * ky.value },
      ab: { y: py(wind + sonne + ab), h: ab * ky.value },
      kauf: { y: py(wind + sonne + ab + kauf), h: kauf * ky.value },
    };
  }),
);
const bedarfLinie = computed(() =>
  ergebnis.value.stunden
    .map(
      (x, h) =>
        `${(X0 + h * bw).toFixed(1)},${py(x.bedarf).toFixed(1)} ${(X0 + (h + 1) * bw).toFixed(1)},${py(x.bedarf).toFixed(1)}`,
    )
    .join(" "),
);
const yMarken = computed(() => Array.from({ length: Math.floor(hoch.value / 5) + 1 }, (_, i) => i * 5));
const beschreibung = computed(
  () =>
    `${props.name}. Wetter: Wind ${tagDaten.value.wind}, Sonne ${tagDaten.value.sonne}. Mittlerer Bedarf ${tagDaten.value.bedarfMittel} Megawatt. Mix: ${w.value} Windräder, ${s.value} Megawatt Solar, ${sp.value} Megawattstunden Speicher.`,
);
const z = (v: number, n = 0) => zahl(v, n);
</script>

<template>
  <figure class="mix">
    <figcaption class="tag">
      Tag {{ nummer }}: Wind {{ tagDaten.wind }}, Sonne {{ tagDaten.sonne }}, mittlerer Bedarf
      {{ tagDaten.bedarfMittel }} MW
    </figcaption>
    <svg viewBox="0 0 320 232" role="img" :aria-label="beschreibung" class="bild" preserveAspectRatio="xMidYMin meet">
      <defs>
        <pattern id="mix-schraeg" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" class="flaeche" />
          <line x1="0" y1="0" x2="0" y2="6" class="linie" />
        </pattern>
        <pattern id="mix-punkte" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" class="flaeche" />
          <circle cx="2.5" cy="2.5" r="1.1" class="punkt" />
        </pattern>
      </defs>
      <line :x1="X0" :x2="X1" :y1="YB" :y2="YB" class="achse" />
      <g v-for="m in yMarken" :key="m">
        <line :x1="X0 - 3" :x2="X0" :y1="py(m)" :y2="py(m)" class="achse" />
        <text :x="X0 - 6" :y="py(m) + 4" text-anchor="end" class="beschr">{{ m }}</text>
      </g>
      <text :x="X0 + 4" y="10" class="beschr">MW</text>
      <g v-for="h in [0, 6, 12, 18, 24]" :key="h">
        <line :x1="X0 + h * bw" :x2="X0 + h * bw" :y1="YB" :y2="YB + 4" class="achse" />
        <text :x="X0 + h * bw" :y="YB + 17" text-anchor="middle" class="beschr">{{ h }}</text>
      </g>
      <text :x="(X0 + X1) / 2" :y="YB + 31" text-anchor="middle" class="beschr">Uhrzeit</text>
      <g v-for="(b, i) in balken" :key="i">
        <rect :x="b.x" :y="b.wind.y" :width="bw - 2" :height="b.wind.h" fill="url(#mix-schraeg)" class="bw" />
        <rect :x="b.x" :y="b.sonne.y" :width="bw - 2" :height="b.sonne.h" class="sonne" />
        <rect :x="b.x" :y="b.ab.y" :width="bw - 2" :height="b.ab.h" fill="url(#mix-punkte)" class="bw" />
        <rect :x="b.x" :y="b.kauf.y" :width="bw - 2" :height="b.kauf.h" class="kauf" />
      </g>
      <polyline :points="bedarfLinie" class="bedarf" />
      <g transform="translate(36 190)">
        <rect width="9" height="9" fill="url(#mix-schraeg)" class="bw" />
        <text x="13" y="9" class="beschr">Wind</text>
        <rect x="62" width="9" height="9" class="sonne" />
        <text x="75" y="9" class="beschr">Sonne</text>
        <rect v-if="!verdeckt && !ohneSpeicher" x="132" width="9" height="9" fill="url(#mix-punkte)" class="bw" />
        <text v-if="!verdeckt && !ohneSpeicher" x="145" y="9" class="beschr">Speicher</text>
        <rect v-if="!verdeckt" x="16" y="18" width="9" height="9" class="kauf" />
        <text v-if="!verdeckt" x="29" y="27" class="beschr">Zukauf aus dem Netz</text>
        <line x1="170" x2="184" y1="23" y2="23" class="bedarf" />
        <text x="188" y="27" class="beschr">Bedarf</text>
      </g>
    </svg>
    <p v-if="ziele" class="ziele">{{ ziele }}</p>
    <div v-if="stellbar" class="regler">
      <label v-if="!festWindSolar">
        <span>Windräder (je 3 MW): {{ w }}</span>
        <input
          type="range"
          :min="GRENZEN.wind[0]"
          :max="GRENZEN.wind[1]"
          :step="SCHRITTE.wind"
          :value="w"
          @input="regW"
        />
      </label>
      <label v-if="!festWindSolar">
        <span>Solaranlagen: {{ s }} MW</span>
        <input
          type="range"
          :min="GRENZEN.solar[0]"
          :max="GRENZEN.solar[1]"
          :step="SCHRITTE.solar"
          :value="s"
          @input="regS"
        />
      </label>
      <label v-if="!ohneSpeicher">
        <span>Speicher: {{ sp }} MWh</span>
        <input
          type="range"
          :min="GRENZEN.speicher[0]"
          :max="GRENZEN.speicher[1]"
          :step="SCHRITTE.speicher"
          :value="sp"
          @input="regSp"
        />
      </label>
    </div>
    <button v-if="tagWechseln" type="button" class="knopf" @click="nochmal">Anderen Tag würfeln</button>
    <table v-if="tabelle" class="kriterien">
      <caption>
        Kriterien dieses Mixes an diesem Tag
      </caption>
      <thead>
        <tr>
          <th scope="col">Kriterium</th>
          <th scope="col">Wert</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Aus dem Netz zugekauft</th>
          <td>{{ z(ergebnis.zukauf) }} MWh</td>
        </tr>
        <tr>
          <th scope="row">Selbst gedeckter Bedarf</th>
          <td>{{ z(ergebnis.deckung) }} %</td>
        </tr>
        <tr>
          <th scope="row">Strom weggeworfen</th>
          <td>{{ z(ergebnis.abgeregelt) }} MWh</td>
        </tr>
        <tr>
          <th scope="row">CO2</th>
          <td>{{ z(ergebnis.co2) }} t</td>
        </tr>
        <tr>
          <th scope="row">Fläche</th>
          <td>{{ z(ergebnis.flaeche) }} ha</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>

<style scoped>
.mix {
  margin: 0;
  display: grid;
  gap: 0.5rem;
}
.tag {
  font-weight: 700;
}
.bild {
  width: 100%;
  max-width: 28rem;
  height: auto;
  color: var(--page-text);
}
.beschr {
  fill: var(--page-text);
  font-size: 12px;
}
.achse {
  stroke: var(--page-text);
  stroke-width: 1.2;
}
.flaeche {
  fill: var(--page-surface);
}
.linie {
  stroke: var(--page-accent);
  stroke-width: 2.5;
}
.punkt {
  fill: var(--page-text);
}
.bw {
  stroke: var(--page-text);
  stroke-width: 0.6;
}
.sonne {
  fill: var(--page-accent);
  stroke: var(--page-text);
  stroke-width: 0.6;
}
.kauf {
  fill: none;
  stroke: var(--page-muted);
  stroke-width: 1.2;
  stroke-dasharray: 3 2;
}
.bedarf {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2;
}
.ziele {
  margin: 0;
  font-weight: 700;
}
.regler {
  display: grid;
  gap: 0.5rem;
}
.regler label {
  display: grid;
  gap: 0.25rem;
}
.regler input {
  width: 100%;
  min-height: 2.75rem;
}
.knopf {
  justify-self: start;
  min-height: 2.75rem;
  padding: 0.25rem 1rem;
}
.kriterien {
  border-collapse: collapse;
  max-width: 28rem;
}
.kriterien caption {
  text-align: left;
  font-weight: 700;
  padding-bottom: 0.25rem;
}
.kriterien th,
.kriterien td {
  border: 1px solid var(--page-border);
  padding: 0.25rem 0.5rem;
  text-align: left;
}
</style>
