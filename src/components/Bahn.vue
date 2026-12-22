<script setup lang="ts">
// Die Bahn: ein Wagen rollt eine Achterbahn hinunter oder ein Pendel schwingt. Die Höhe steht an einer Skala, die
// Energie in einem Balken aus Lage, Bewegung und, nur mit Reibung, Wärme (die Summe bleibt gleich), das Tempo an einem Tacho mit Zeiger.
// Der Wagen fährt in Echtzeit: eine Sekunde der Fahrt dauert eine Sekunde auf der Uhr. Die Rechnung steht in Energie.ts,
// dieselbe, mit der BahnAufgabe prüft.
//
// Beispiel (Props): name="Ein Wagen rollt ins Tal", form="tal", hoehe=10, masse=400, reibung=0, stellbar=["hoehe"]
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import { fahre, huegelBahn, pendelBahn, talBahn, zahl, zeigeBei } from "./Energie.ts";

type Stell = "hoehe" | "masse" | "reibung";
type Zeige = "tacho" | "balken" | "angaben";

const props = defineProps<{
  /** Was die Bahn zeigt, für Bildschirmleser. */
  name: string;
  /** tal: Auffahrt und Auslauf; huegel: mit einem Hügel; pendel: ein Pendel an einem Faden. */
  form: "tal" | "huegel" | "pendel";
  /** Starthöhe in m über dem tiefsten Punkt. */
  hoehe: number;
  /** Masse in kg. */
  masse: number;
  /** Reibungszahl: 0 ist ohne Reibung. */
  reibung?: number;
  /** Höhe des Hügels in m (nur huegel). */
  huegelHoehe?: number;
  /** Was Lernende ändern dürfen. */
  stellbar?: Stell[];
  /** Was zu sehen ist. */
  zeigen?: Zeige[];
  /** Höhe der Auffahrt in m; die Starthöhe liegt darunter. */
  hoeheMax?: number;
  /** Höchstdauer der Fahrt in s. */
  dauer?: number;
  /** Zählt hoch, wenn die Fahrt in Echtzeit vorgeführt werden soll, zum Beispiel nach „Prüfen“. */
  abspielen?: number;
  /** Die Fahrt steht von Anfang an fertig da (Endzustand). */
  fertig?: boolean;
  /** Blendet „Los“ aus; die Aufgaben spielen selbst ab. */
  ohneKnopf?: boolean;
  /** Das Tempo, das der Zeiger zeigt, wenn nichts fährt (Aufgaben, bei denen der Zeiger abgelesen wird). */
  zeigerTempo?: number;
  /** Beschriftung über der Bahn, zum Beispiel „Wagen A: 400 kg“. */
  titel?: string;
  /** Die größte Anzeige des Tachos in m/s. */
  tachoMax?: number;
  /** Unter dem Bild die gesamte Energie des Wagens in kJ nennen (Lage plus Bewegung plus Wärme), mit Balken auch jede Form. */
  energieZeigen?: boolean;
}>();

const id = useId();
const st = (k: Stell) => (props.stellbar ?? []).includes(k);
const zg = (k: Zeige) => (props.zeigen ?? ["balken"]).includes(k);
/** Wärme gibt es nur mit Reibung: ohne Reibung zeigen Balken und Legende nur Lage und Bewegung. */
const mitWaerme = computed(() => (props.reibung ?? 0) > 0 || st("reibung"));

const hoehe = ref(props.hoehe);
const masse = ref(props.masse);
const mu = ref(props.reibung ?? 0);
watch(
  () => [props.hoehe, props.masse, props.reibung],
  () => {
    hoehe.value = props.hoehe;
    masse.value = props.masse;
    mu.value = props.reibung ?? 0;
    neuStart();
  },
);

const bahn = computed(() =>
  props.form === "pendel"
    ? pendelBahn(1)
    : props.form === "huegel"
      ? huegelBahn(props.huegelHoehe ?? 8, props.hoeheMax ?? 20)
      : talBahn(props.hoeheMax ?? 20),
);
const fahrt = computed(() =>
  fahre({ bahn: bahn.value, hoehe: hoehe.value, masse: masse.value, mu: mu.value, dauer: props.dauer ?? 20 }),
);

// Echtzeit: `ms` ist die Zeit seit „Los“. Unendlich heißt: die ganze Fahrt ist vorbei (Standbild des Endes).
const ms = ref(props.fertig ? Infinity : 0);
const laeuft = ref(false);
let uhr: ReturnType<typeof setInterval> | undefined;
let ruhig = false;
const stoppen = () => {
  if (uhr !== undefined) clearInterval(uhr);
  uhr = undefined;
  laeuft.value = false;
};
function neuStart(): void {
  stoppen();
  ms.value = props.fertig ? Infinity : 0;
}
function los(): void {
  stoppen();
  if (ruhig) {
    ms.value = Infinity;
    return;
  }
  ms.value = 0;
  laeuft.value = true;
  // die Zeit kommt von der Uhr, nicht vom Zählen der Bilder: so läuft die Fahrt in Echtzeit
  const start = performance.now();
  uhr = setInterval(() => {
    ms.value = performance.now() - start;
    if (ms.value >= fahrt.value.ende * 1000) stoppen();
  }, 16);
}
watch(
  () => props.abspielen,
  () => los(),
);
onMounted(() => {
  ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (ruhig && !props.fertig) ms.value = props.fertig ? Infinity : 0;
});
onBeforeUnmount(stoppen);
watch([hoehe, masse, mu], neuStart);

const jetzt = computed(() => zeigeBei(fahrt.value, ms.value));
const ruht = computed(() => ms.value === 0 && !laeuft.value);
/** Das Tempo, das der Zeiger zeigt: vor der Fahrt das gegebene, sonst das der Fahrt. */
const zeiger = computed(() => (ruht.value && props.zeigerTempo !== undefined ? props.zeigerTempo : jetzt.value.v));

// Maße im Bild (viewBox 320 breit)
const X0 = 44;
const X1 = 308;
const YB = 176;
const pendel = computed(() => props.form === "pendel");
const yTop = computed(() => (pendel.value ? 1.04 : bahn.value.yMax));
const ky = computed(() => (pendel.value ? 130 : 150 / yTop.value));
const kx = computed(() => (pendel.value ? 130 : (X1 - X0) / (bahn.value.xMax - bahn.value.xMin)));
const px = (x: number) => (pendel.value ? (X0 + X1) / 2 + x * kx.value : X0 + (x - bahn.value.xMin) * kx.value);
const py = (y: number) => YB - y * ky.value;
const pfad = computed(() => {
  const b = bahn.value;
  const teile: string[] = [];
  for (let x = b.xMin; x <= b.xMax + 1e-9; x += pendel.value ? 0.02 : 0.5)
    teile.push(`${px(x).toFixed(1)},${py(b.hoehe(x)).toFixed(1)}`);
  return teile.join(" ");
});
// Skala der Höhe: Meter bei der Bahn, Zentimeter beim Pendel
const einheitH = computed(() => (pendel.value ? "cm" : "m"));
const faktorH = computed(() => (pendel.value ? 100 : 1));
const schrittH = computed(() => {
  const bis = (pendel.value ? 0.8 : yTop.value) * faktorH.value;
  const liste = [5, 10, 20, 50, 100];
  const s = pendel.value ? 20 : (liste.find((l) => bis / l <= 6 && l >= 5) ?? 5);
  return s;
});
const marken = computed(() => {
  const bis = Math.floor(((pendel.value ? 0.8 : yTop.value) * faktorH.value) / schrittH.value);
  return Array.from({ length: bis + 1 }, (_, i) => i * schrittH.value);
});
const wagen = computed(() => ({ x: px(jetzt.value.x), y: py(jetzt.value.y) }));
// Das Pendel hängt an einem Aufhängepunkt über dem tiefsten Punkt
const aufhaenger = computed(() => ({ x: px(0), y: py(1) }));

// Balken: Anteile der Anfangsenergie
const gesamt = computed(() => Math.max(1e-9, fahrt.value.gesamt));
const bx = (anteil: number) => (X1 - X0) * Math.min(1, Math.max(0, anteil));
const lageB = computed(() => bx(jetzt.value.lage / gesamt.value));
const bewB = computed(() => bx(jetzt.value.bewegung / gesamt.value));
const waermeB = computed(() => bx(jetzt.value.waerme / gesamt.value));

// Tacho: halber Kreis, links 0
const TM = computed(() => props.tachoMax ?? 30);
/** Mit Energie in kJ steht unter jedem Eintrag der Legende sein Wert: der Tacho rückt nach unten. */
const werte = computed(() => props.energieZeigen === true && zg("balken"));
const tachoY = computed(() => (werte.value ? 346 : 316));
const winkel = (v: number) => Math.PI - (Math.min(v, TM.value) / TM.value) * Math.PI;
const zeigerEnde = computed(() => {
  const w = winkel(zeiger.value);
  return { x: 160 + 48 * Math.cos(w), y: tachoY.value - 48 * Math.sin(w) };
});
const tachoMarken = computed(() => {
  const liste: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    tx: number;
    ty: number;
    text: string;
    gross: boolean;
  }[] = [];
  // Striche jede 1 m/s, längere alle 5 m/s, Zahlen alle 10 m/s: der Zeiger lässt sich auf 1 m/s genau ablesen
  for (let v = 0; v <= TM.value + 1e-9; v += 1) {
    const w = winkel(v);
    const gross = v % 10 === 0;
    const r2 = gross ? 52 : v % 5 === 0 ? 55 : 57;
    liste.push({
      x1: 160 + 60 * Math.cos(w),
      y1: tachoY.value - 60 * Math.sin(w),
      x2: 160 + r2 * Math.cos(w),
      y2: tachoY.value - r2 * Math.sin(w),
      tx: 160 + 72 * Math.cos(w),
      ty: tachoY.value - 72 * Math.sin(w) + 4,
      text: String(v),
      gross,
    });
  }
  return liste;
});
const hoeheSVG = computed(() => (zg("tacho") ? tachoY.value + 20 : werte.value ? 262 : zg("balken") ? 244 : 186));
const kJ = (j: number) => `${zahl(j / 1000, 1)} kJ`;

const beschreibung = computed(
  () =>
    `${props.name}. Start in ${zahl(hoehe.value * faktorH.value, 0)} ${einheitH.value} Höhe, Masse ${zahl(masse.value, 0)} kg` +
    (mu.value > 0 ? ", mit Reibung" : ", ohne Reibung") +
    `. Tempo jetzt ${zahl(zeiger.value, 1)} m/s.`,
);
const regH = (e: Event) => (hoehe.value = Number((e.target as HTMLInputElement).value));
const regM = (e: Event) => (masse.value = Number((e.target as HTMLInputElement).value));
const regR = (e: Event) => (mu.value = Number((e.target as HTMLInputElement).value));
</script>

<template>
  <figure class="bahn">
    <p v-if="titel" class="titel">{{ titel }}</p>
    <svg
      :viewBox="`0 0 320 ${hoeheSVG}`"
      role="img"
      :aria-label="beschreibung"
      class="bild"
      preserveAspectRatio="xMidYMin meet"
    >
      <defs>
        <pattern :id="`${id}-schraeg`" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" class="flaeche" />
          <line x1="0" y1="0" x2="0" y2="6" class="linie" />
        </pattern>
        <pattern :id="`${id}-punkte`" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" class="flaeche" />
          <circle cx="3" cy="3" r="1.2" class="punkt" />
        </pattern>
      </defs>

      <!-- Skala der Höhe -->
      <line :x1="X0 - 8" :x2="X0 - 8" :y1="py(0)" :y2="py((marken[marken.length - 1] ?? 0) / faktorH)" class="skala" />
      <g v-for="m in marken" :key="m">
        <line :x1="X0 - 12" :x2="X0 - 4" :y1="py(m / faktorH)" :y2="py(m / faktorH)" class="skala" />
        <text :x="X0 - 15" :y="py(m / faktorH) + 4" text-anchor="end" class="beschr">{{ m }}</text>
      </g>
      <text :x="X0 - 8" :y="py((marken[marken.length - 1] ?? 0) / faktorH) - 16" text-anchor="middle" class="beschr">
        {{ einheitH }}
      </text>

      <!-- Bahn oder Pendel -->
      <line :x1="X0" :x2="X1" :y1="py(0)" :y2="py(0)" class="boden" />
      <polyline :points="pfad" class="bahn-linie" />
      <template v-if="pendel">
        <line :x1="aufhaenger.x" :y1="aufhaenger.y" :x2="wagen.x" :y2="wagen.y" class="faden" />
        <circle :cx="aufhaenger.x" :cy="aufhaenger.y" r="3" class="faden-punkt" />
        <circle :cx="wagen.x" :cy="wagen.y" r="9" class="wagen" />
      </template>
      <rect v-else :x="wagen.x - 9" :y="wagen.y - 14" width="18" height="11" rx="2" class="wagen" />
      <g v-if="!pendel">
        <circle :cx="wagen.x - 5" :cy="wagen.y - 2" r="2.6" class="rad" />
        <circle :cx="wagen.x + 5" :cy="wagen.y - 2" r="2.6" class="rad" />
      </g>

      <!-- Balken der Energie: Lage, Bewegung, mit Reibung auch Wärme; die Summe bleibt gleich breit -->
      <g v-if="zg('balken')">
        <rect :x="X0" :y="196" :width="X1 - X0" height="18" class="rahmen" />
        <rect :x="X0" :y="196" :width="lageB" height="18" class="lage" />
        <rect :x="X0 + lageB" :y="196" :width="bewB" height="18" :fill="`url(#${id}-schraeg)`" class="bew" />
        <rect
          v-if="mitWaerme"
          :x="X0 + lageB + bewB"
          :y="196"
          :width="waermeB"
          height="18"
          :fill="`url(#${id}-punkte)`"
          class="waerme"
        />
        <g transform="translate(44 232)">
          <rect width="9" height="9" class="lage" />
          <text x="14" y="9" class="beschr">Lage</text>
          <text v-if="werte" x="14" y="24" class="beschr">{{ kJ(jetzt.lage) }}</text>
          <rect x="70" width="9" height="9" :fill="`url(#${id}-schraeg)`" class="bew" />
          <text x="84" y="9" class="beschr">Bewegung</text>
          <text v-if="werte" x="84" y="24" class="beschr">{{ kJ(jetzt.bewegung) }}</text>
          <template v-if="mitWaerme">
            <rect x="170" width="9" height="9" :fill="`url(#${id}-punkte)`" class="waerme" />
            <text x="184" y="9" class="beschr">Wärme</text>
            <text v-if="werte" x="184" y="24" class="beschr">{{ kJ(jetzt.waerme) }}</text>
          </template>
        </g>
      </g>

      <!-- Tacho: Zeiger und Skala, keine Zahl für das Tempo -->
      <g v-if="zg('tacho')">
        <path :d="`M ${160 - 60} ${tachoY} A 60 60 0 0 1 ${160 + 60} ${tachoY}`" class="bahn-linie" fill="none" />
        <g v-for="t in tachoMarken" :key="t.text">
          <line :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2" class="skala" />
          <text v-if="t.gross" :x="t.tx" :y="t.ty" text-anchor="middle" class="beschr">{{ t.text }}</text>
        </g>
        <line :x1="160" :y1="tachoY" :x2="zeigerEnde.x" :y2="zeigerEnde.y" class="zeiger" />
        <circle :cx="160" :cy="tachoY" r="4" class="faden-punkt" />
        <text x="160" :y="tachoY + 16" text-anchor="middle" class="beschr">Tempo in m/s</text>
      </g>
    </svg>
    <figcaption v-if="zg('angaben')" class="angaben">
      Masse {{ zahl(masse, 0) }} kg · Start in {{ zahl(hoehe * faktorH, 0) }} {{ einheitH }} Höhe{{
        mu > 0 ? " · mit Reibung" : " · ohne Reibung"
      }}<template v-if="energieZeigen"> · Energie des Wagens zusammen: {{ zahl(fahrt.gesamt / 1000, 1) }} kJ </template>
    </figcaption>

    <div v-if="stellbar && stellbar.length > 0" class="regler">
      <label v-if="st('hoehe')">
        <span>Starthöhe: {{ zahl(hoehe, 0) }} m</span>
        <input type="range" min="1" :max="(hoeheMax ?? 20) - 1" step="1" :value="hoehe" @input="regH" />
      </label>
      <label v-if="st('masse')">
        <span>Masse: {{ zahl(masse, 0) }} kg</span>
        <input type="range" min="100" max="800" step="100" :value="masse" @input="regM" />
      </label>
      <label v-if="st('reibung')">
        <span>Reibung: {{ mu === 0 ? "keine" : mu <= 0.03 ? "klein" : mu <= 0.06 ? "mittel" : "groß" }}</span>
        <input type="range" min="0" max="0.08" step="0.01" :value="mu" @input="regR" />
      </label>
    </div>
    <button v-if="!ohneKnopf" type="button" class="los" @click="los">
      {{ laeuft ? "Noch einmal von vorn" : ms === 0 ? "Los" : "Noch einmal" }}
    </button>
  </figure>
</template>

<style scoped>
.bahn {
  margin: 0;
  display: grid;
  gap: 0.5rem;
}
.titel {
  margin: 0;
  font-weight: 700;
}
.bild {
  width: 100%;
  max-width: 26rem;
  height: auto;
  color: var(--page-text);
}
.beschr {
  fill: var(--page-text);
  font-size: 12px;
}
.skala,
.boden,
.faden {
  stroke: var(--page-text);
  stroke-width: 1.2;
}
.bahn-linie {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2.5;
}
.wagen {
  fill: var(--page-accent);
  stroke: var(--page-text);
  stroke-width: 1.2;
}
.rad,
.faden-punkt {
  fill: var(--page-text);
}
.zeiger {
  stroke: var(--page-accent);
  stroke-width: 3;
  stroke-linecap: round;
}
.rahmen {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.2;
}
.lage {
  fill: var(--page-accent);
}
.bew {
  stroke: var(--page-text);
  stroke-width: 1;
}
.waerme {
  stroke: var(--page-muted);
  stroke-width: 1;
}
.flaeche {
  fill: var(--page-surface);
}
.linie {
  stroke: var(--page-accent);
  stroke-width: 2.5;
}
.punkt {
  fill: var(--page-muted);
}
.angaben {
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
.los {
  justify-self: start;
  min-height: 2.75rem;
  padding: 0.25rem 1rem;
}
</style>
