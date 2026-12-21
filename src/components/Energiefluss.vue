<script setup lang="ts">
// Das Energieflussdiagramm: Kästen (Geräte oder Vorgänge) und Pfeile. Die Breite eines Pfeils zeigt die Energie: jedes
// Kästchen im Pfeil ist `zelle` Joule (oder Watt). Der graue, gestrichelte Pfeil nach rechts ist die Abwärme. Lernende
// können Breiten mit Reglern ändern (`stellbar`) und sehen, wann in jedem Kasten hinein = heraus gilt.
// Die Rechnung steht in Energie.ts, dieselbe, mit der EnergieflussAufgabe prüft.
//
// Beispiel (Props): name="Eine Lampe", einheit="J", zelle=10, kasten=["Lampe"], ein=10, nutz=[1], abwaerme=[9],
// eingangName="elektrisch", nutzNamen=["Licht"], zahlen=true
import { computed, ref, watch } from "vue";
import { bilanzStimmt, hinein, zahl } from "./Energie.ts";

const props = defineProps<{
  /** Was das Diagramm zeigt, für Bildschirmleser. */
  name: string;
  /** Einheit eines Kästchens: J, kJ, W oder kW. */
  einheit: string;
  /** Wert eines Kästchens in der Einheit. */
  zelle: number;
  /** Die Kästen von oben nach unten. */
  kasten: string[];
  /** Kästchen des Pfeils in den ersten Kasten. */
  ein: number;
  /** Kästchen des Pfeils nach unten aus jedem Kasten; der letzte ist der Ausgang. */
  nutz: number[];
  /** Kästchen des Abwärmepfeils jedes Kastens. */
  abwaerme: number[];
  /** Name der Energieform des Eingangs. */
  eingangName: string;
  /** Namen der Energieformen der Nutzpfeile, je Kasten einer. */
  nutzNamen: string[];
  /** Name des Abwärmepfeils (Standard: Wärme). */
  abwaermeName?: string;
  /** Die Werte an den Pfeilen als Zahl mit Einheit zeigen. */
  zahlen?: boolean;
  /** Die Zahl der Kästchen an jedem Pfeil zeigen (zum Zählen: Streifen sind bei kleinen Bildschirmen schwer zu zählen). */
  kaestchen?: boolean;
  /** Welche Pfeile Regler haben. */
  stellbar?: "keine" | "abwaerme" | "nutz" | "alle";
  /** Größte Breite eines Reglers in Kästchen. */
  maximum?: number;
  /** Buchstaben an den Pfeilen in der Reihenfolge Eingang, dann je Kasten Nutzpfeil und Abwärmepfeil. */
  buchstaben?: string[];
  /** Den Satz „hinein = heraus“ unter dem Bild zeigen. */
  bilanzZeigen?: boolean;
  /** Nur Kästen und gleich breite Pfeile ohne Kästchen und Maßstab: die Beschriftung trägt die Aufgabe. */
  schematisch?: boolean;
  /** Der Nutzpfeil dieses Kastens ist verdeckt: ein gestrichelter Umriss fester Breite ohne Kästchen, seine Breite ist gesucht. */
  verdeckt?: number;
  /** Die zweite Zeile am verdeckten Pfeil statt seines Werts, zum Beispiel „unten 6 m/s“. */
  verdecktText?: string;
}>();
const emit = defineEmits<{ aendern: [{ nutz: number[]; abwaerme: number[] }] }>();

const nutzW = ref<number[]>([...props.nutz]);
const abwW = ref<number[]>([...props.abwaerme]);
/** Breite im Bild in Kästchen: schematisch haben alle Nutzpfeile 6 und alle Wärmepfeile 3. */
const bn = (w: number) => (props.schematisch ? (w > 0 ? 6 : 0) : w);
const ba = (w: number) => (props.schematisch ? (w > 0 ? 3 : 0) : w);
const eB = computed(() => (props.schematisch ? 6 : props.ein));
const nB = computed(() => nutzW.value.map(bn));
/** Breite des verdeckten Pfeils im Bild: fest, damit sie nichts verrät. */
const VERDECKT = 6;
const istVerdeckt = (i: number) => props.verdeckt === i;
/** Breite eines Nutzpfeils im Bild, verdeckt oder nicht. */
const nBild = (i: number) => (istVerdeckt(i) ? VERDECKT : (nB.value[i] as number));
const aB = computed(() => abwW.value.map(ba));
watch(
  () => [props.nutz, props.abwaerme],
  () => {
    nutzW.value = [...props.nutz];
    abwW.value = [...props.abwaerme];
  },
);
const stell = computed(() => props.stellbar ?? "keine");
const regelNutz = (i: number) => stell.value === "alle" || (stell.value === "nutz" && i >= 0);
const regelAbw = () => stell.value === "alle" || stell.value === "abwaerme";
const max = computed(() => props.maximum ?? Math.max(16, props.ein));
function setze(art: "nutz" | "abwaerme", i: number, e: Event): void {
  const w = Number((e.target as HTMLInputElement).value);
  if (art === "nutz") nutzW.value = nutzW.value.map((x, j) => (j === i ? w : x));
  else abwW.value = abwW.value.map((x, j) => (j === i ? w : x));
  emit("aendern", { nutz: [...nutzW.value], abwaerme: [...abwW.value] });
}

const fluss = computed(() => ({ ein: props.ein, nutz: nutzW.value, abwaerme: abwW.value }));
const stimmt = computed(() => bilanzStimmt(fluss.value));

// Maße im Bild (viewBox-Einheiten; 1 Einheit ≈ 1 px bei 320 px Breite)
const C = 5;
const CX = 128;
const BX = 63;
const BW = 130;
const BH = 44;
const GAP = 46;
const TOP = 8;
const m = computed(() => props.kasten.length);
const kastenY = (i: number) => TOP + GAP + i * (BH + GAP);
const hoehe = computed(() => TOP + (m.value + 1) * GAP + m.value * BH + 34);
const wert = (zellen: number) => `${zahl(zellen * props.zelle, 2)} ${props.einheit}`;
const buchstabe = (k: number) => props.buchstaben?.[k];
/** Die zweite Zeile am Pfeil: Wert in der Einheit oder Zahl der Kästchen; ohne Pfeil nichts. */
const zeile2 = (zellen: number): string => {
  if (zellen <= 0 || props.schematisch) return "";
  if (props.zahlen) return wert(zellen);
  return props.kaestchen ? `${zellen} Kästchen` : "";
};

/** Zeilen eines Kastennamens (höchstens zwei, an Leerzeichen getrennt). */
function zeilen(text: string): string[] {
  if (text.length <= 20) return [text];
  const mitte = text.lastIndexOf(" ", 20);
  return mitte > 0 ? [text.slice(0, mitte), text.slice(mitte + 1)] : [text];
}

const beschreibung = computed(() => {
  if (props.schematisch)
    return (
      `${props.name}. Eingang ${props.eingangName}. ` +
      props.kasten.map((k, i) => `${k}: heraus ${props.nutzNamen[i] ?? ""}.`).join(" ")
    );
  const teile = [`${props.name}.`];
  teile.push(`Ein Kästchen ist ${zahl(props.zelle, 2)} ${props.einheit}.`);
  teile.push(`Eingang ${props.eingangName}: ${props.ein} Kästchen.`);
  props.kasten.forEach((k, i) => {
    const nutz = istVerdeckt(i)
      ? `verdeckt${props.verdecktText ? `, ${props.verdecktText}` : ""}`
      : `${nutzW.value[i]} Kästchen`;
    teile.push(
      `${k}: heraus ${props.nutzNamen[i] ?? ""} ${nutz}, ${props.abwaermeName ?? "Wärme"} ${abwW.value[i]} Kästchen.`,
    );
  });
  return teile.join(" ");
});
const satz = computed(() =>
  props.kasten
    .map((k, i) => {
      const h = hinein(fluss.value, i);
      const n = nutzW.value[i] as number;
      const w = abwW.value[i] as number;
      return `${k}: hinein ${h}, heraus ${n} + ${w} = ${n + w}.`;
    })
    .join(" "),
);
</script>

<template>
  <figure class="energiefluss">
    <svg
      :viewBox="`0 0 320 ${hoehe}`"
      role="img"
      :aria-label="beschreibung"
      class="bild"
      preserveAspectRatio="xMidYMin meet"
    >
      <!-- Eingang -->
      <g>
        <rect v-if="ein > 0" :x="CX - (eB * C) / 2" :y="TOP" :width="eB * C" :height="GAP - 8" class="haupt" />
        <polygon
          v-if="ein > 0"
          :points="`${CX - (eB * C) / 2 - 5},${TOP + GAP - 8} ${CX + (eB * C) / 2 + 5},${TOP + GAP - 8} ${CX},${TOP + GAP}`"
          class="haupt"
        />
        <template v-for="k in schematisch ? 0 : Math.max(0, eB - 1)" :key="`e${k}`">
          <line
            :x1="CX - (eB * C) / 2 + k * C"
            :x2="CX - (eB * C) / 2 + k * C"
            :y1="TOP"
            :y2="TOP + GAP - 8"
            class="teiler"
          />
        </template>
        <text :x="CX - (eB * C) / 2 - 8" :y="TOP + 18" text-anchor="end" class="beschr">
          {{ eingangName }}
        </text>
        <text :x="CX - (eB * C) / 2 - 8" :y="TOP + 32" text-anchor="end" class="beschr">
          {{ zeile2(ein) }}
        </text>
        <text v-if="buchstabe(0)" :x="CX + (eB * C) / 2 + 10" :y="TOP + 24" class="buchstabe">{{ buchstabe(0) }}</text>
      </g>

      <g v-for="(name, i) in kasten" :key="name + i">
        <!-- Kasten -->
        <rect :x="BX" :y="kastenY(i)" :width="BW" :height="BH" rx="4" class="kasten" />
        <text
          v-for="(z, j) in zeilen(name)"
          :key="j"
          :x="BX + BW / 2"
          :y="kastenY(i) + BH / 2 + 4 + (j - (zeilen(name).length - 1) / 2) * 14"
          text-anchor="middle"
          class="kastentext"
        >
          {{ z }}
        </text>
        <!-- Pfeil nach unten; verdeckt: gestrichelter Umriss fester Breite -->
        <g v-if="istVerdeckt(i)">
          <rect
            :x="CX - (VERDECKT * C) / 2"
            :y="kastenY(i) + BH"
            :width="VERDECKT * C"
            :height="GAP - 8"
            class="verdeckt"
          />
          <text :x="CX" :y="kastenY(i) + BH + 24" text-anchor="middle" class="kastentext">?</text>
        </g>
        <g v-else-if="(nB[i] as number) > 0">
          <rect
            :x="CX - ((nB[i] as number) * C) / 2"
            :y="kastenY(i) + BH"
            :width="(nB[i] as number) * C"
            :height="GAP - 8"
            class="haupt"
          />
          <polygon
            :points="`${CX - ((nB[i] as number) * C) / 2 - 5},${kastenY(i) + BH + GAP - 8} ${CX + ((nB[i] as number) * C) / 2 + 5},${kastenY(i) + BH + GAP - 8} ${CX},${kastenY(i) + BH + GAP}`"
            class="haupt"
          />
          <line
            v-for="k in schematisch ? 0 : Math.max(0, (nB[i] as number) - 1)"
            :key="`n${i}-${k}`"
            :x1="CX - ((nB[i] as number) * C) / 2 + k * C"
            :x2="CX - ((nB[i] as number) * C) / 2 + k * C"
            :y1="kastenY(i) + BH"
            :y2="kastenY(i) + BH + GAP - 8"
            class="teiler"
          />
        </g>
        <text :x="CX - (nBild(i) * C) / 2 - 8" :y="kastenY(i) + BH + 18" text-anchor="end" class="beschr">
          {{ nutzNamen[i] }}
        </text>
        <text :x="CX - (nBild(i) * C) / 2 - 8" :y="kastenY(i) + BH + 32" text-anchor="end" class="beschr">
          {{ istVerdeckt(i) ? (verdecktText ?? "") : zeile2(nB[i] as number) }}
        </text>
        <text v-if="buchstabe(1 + 2 * i)" :x="CX + (nBild(i) * C) / 2 + 10" :y="kastenY(i) + BH + 24" class="buchstabe">
          {{ buchstabe(1 + 2 * i) }}
        </text>
        <!-- Abwärme nach rechts -->
        <g v-if="(aB[i] as number) > 0">
          <rect
            :x="BX + BW"
            :y="kastenY(i) + BH / 2 - ((aB[i] as number) * C) / 2"
            :width="36"
            :height="(aB[i] as number) * C"
            class="abwaerme"
          />
          <polygon
            :points="`${BX + BW + 36},${kastenY(i) + BH / 2 - ((aB[i] as number) * C) / 2 - 5} ${BX + BW + 36},${kastenY(i) + BH / 2 + ((aB[i] as number) * C) / 2 + 5} ${BX + BW + 48},${kastenY(i) + BH / 2}`"
            class="abwaerme"
          />
          <line
            v-for="k in schematisch ? 0 : Math.max(0, (aB[i] as number) - 1)"
            :key="`a${i}-${k}`"
            :x1="BX + BW"
            :x2="BX + BW + 36"
            :y1="kastenY(i) + BH / 2 - ((aB[i] as number) * C) / 2 + k * C"
            :y2="kastenY(i) + BH / 2 - ((aB[i] as number) * C) / 2 + k * C"
            class="teiler"
          />
        </g>
        <text v-if="(aB[i] as number) > 0" :x="BX + BW + 52" :y="kastenY(i) + BH / 2 - 2" class="beschr">
          {{ abwaermeName ?? "Wärme" }}
        </text>
        <text :x="BX + BW + 52" :y="kastenY(i) + BH / 2 + 12" class="beschr">
          {{ zeile2(aB[i] as number) }}
        </text>
        <text
          v-if="buchstabe(2 + 2 * i)"
          :x="BX + BW + 24"
          :y="kastenY(i) + BH / 2 - ((aB[i] as number) * C) / 2 - 9"
          class="buchstabe"
        >
          {{ buchstabe(2 + 2 * i) }}
        </text>
      </g>

      <!-- Maßstab -->
      <g v-if="!schematisch" :transform="`translate(8 ${hoehe - 24})`">
        <rect :width="C" :height="C" class="haupt" />
        <text :x="C + 6" :y="C + 1" class="beschr">1 Kästchen = {{ zahl(zelle, 2) }} {{ einheit }}</text>
      </g>
    </svg>
    <figcaption v-if="bilanzZeigen" class="bilanz" aria-live="polite">
      {{ satz }}
      <strong>{{ stimmt ? "Die Bilanz stimmt." : "Die Bilanz stimmt noch nicht." }}</strong>
    </figcaption>

    <div v-if="stell !== 'keine'" class="regler">
      <template v-for="(name, i) in kasten" :key="`r${i}`">
        <label v-if="regelNutz(i) && stell !== 'abwaerme'">
          <span>Pfeil „{{ nutzNamen[i] }}“ aus {{ name }}</span>
          <input
            type="range"
            min="0"
            :max="max"
            step="1"
            :value="nutzW[i]"
            :aria-valuetext="`${nutzW[i]} Kästchen`"
            @input="setze('nutz', i, $event)"
          />
        </label>
        <label v-if="regelAbw()">
          <span>Pfeil „{{ abwaermeName ?? "Wärme" }}“ aus {{ name }}</span>
          <input
            type="range"
            min="0"
            :max="max"
            step="1"
            :value="abwW[i]"
            :aria-valuetext="`${abwW[i]} Kästchen`"
            @input="setze('abwaerme', i, $event)"
          />
        </label>
      </template>
    </div>
  </figure>
</template>

<style scoped>
.verdeckt {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.5;
  stroke-dasharray: 4 3;
}
.energiefluss {
  margin: 0;
  display: grid;
  gap: 0.5rem;
}
.bild {
  width: 100%;
  max-width: 24rem;
  height: auto;
  color: var(--page-text);
}
.haupt {
  fill: var(--page-accent);
  stroke: none;
}
.abwaerme {
  fill: var(--page-muted);
  fill-opacity: 0.35;
  stroke: var(--page-muted);
  stroke-width: 1.5;
  stroke-dasharray: 4 3;
}
.teiler {
  stroke: var(--page-background);
  stroke-width: 1;
}
.kasten {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.kastentext,
.beschr {
  fill: var(--page-text);
  font-size: 12px;
}
.buchstabe {
  fill: var(--page-text);
  font-size: 14px;
  font-weight: 700;
}
.bilanz {
  font-size: 0.9rem;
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
</style>
