<script setup lang="ts">
// Das Teilchenfenster: Ein Fenster zeigt, wie sich die Teilchen eines Körpers bewegen. Der Strich hinter jedem Teilchen
// zeigt sein Tempo: ein heißer Körper hat schnellere Teilchen. Das Thermometer zeigt die Temperatur an einer Skala. Zwei
// Fenster können sich berühren: Dann gleichen sich die Temperaturen aus. Die Modellzeit läuft in Echtzeit, eine Sekunde
// auf der Uhr ist eine Sekunde im Bild. Die Rechnung steht in Teilchen.ts, dieselbe, mit der TeilchenAufgabe prüft.
//
// Beispiel (Props): name="Zwei Körper", modus="kontakt", nA=12, tA=80, nB=12, tB=20, stellbar=["tA", "nB"]
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { KONTAKT_DAUER, ort, saeule, teilchenStart, tempoFaktor, temperaturBei } from "./Teilchen.ts";
import { zahl } from "./Energie.ts";

type Stell = "tA" | "tB" | "nA" | "nB";

const props = defineProps<{
  /** Was das Bild zeigt, für Bildschirmleser. */
  name: string;
  /** thermometer: nur ein Thermometer; zwei: zwei Fenster getrennt; kontakt: zwei Fenster berühren sich. */
  modus: "thermometer" | "zwei" | "kontakt";
  /** Zahl der Teilchen und Temperatur in °C von Fenster A und B. */
  nA: number;
  tA: number;
  nB?: number;
  tB?: number;
  /** Beschriftung der Fenster, zum Beispiel „Tee, 80 °C“. */
  titelA?: string;
  titelB?: string;
  /** Was Lernende ändern dürfen. */
  stellbar?: Stell[];
  /** Bereich des Thermometers in °C. */
  bereichMin?: number;
  bereichMax?: number;
  /** Zählt hoch, wenn der Ausgleich in Echtzeit vorgeführt werden soll, zum Beispiel nach „Prüfen“. */
  abspielen?: number;
  /** Der Ausgleich ist schon fertig (Endzustand als Standbild). */
  fertig?: boolean;
  /** Blendet „Zusammenschieben“ aus; die Aufgaben spielen selbst ab. */
  ohneKnopf?: boolean;
}>();

const st = (k: Stell) => (props.stellbar ?? []).includes(k);
const tA = ref(props.tA);
const tB = ref(props.tB ?? 20);
const nA = ref(props.nA);
const nB = ref(props.nB ?? 12);
watch(
  () => [props.tA, props.tB, props.nA, props.nB],
  () => {
    tA.value = props.tA;
    tB.value = props.tB ?? 20;
    nA.value = props.nA;
    nB.value = props.nB ?? 12;
    kt.value = props.fertig ? KONTAKT_DAUER : -1;
  },
);

// Zeit des Ausgleichs in s (Modellzeit = Uhrzeit); −1: noch nicht zusammengeschoben
const kt = ref(props.fertig ? KONTAKT_DAUER : -1);
const laufendeUhr = ref(true);
const phaseA = ref(0);
const phaseB = ref(0);
let uhr: ReturnType<typeof setInterval> | undefined;
let ruhig = false;
let letzte = 0;
let startKt = 0;
const tempo = computed(() =>
  temperaturBei({ n: nA.value, t: tA.value }, { n: nB.value, t: tB.value }, Math.max(0, kt.value)),
);
const jetztA = computed(() => (props.modus === "kontakt" && kt.value >= 0 ? tempo.value.ta : tA.value));
const jetztB = computed(() => (props.modus === "kontakt" && kt.value >= 0 ? tempo.value.tb : tB.value));

function takt(): void {
  const jetzt = performance.now();
  const dt = Math.min(0.2, (jetzt - letzte) / 1000);
  letzte = jetzt;
  if (kt.value >= 0 && kt.value < KONTAKT_DAUER) {
    // die Uhr bestimmt die Modellzeit, nicht die Zahl der Bilder: eine Sekunde ist eine Sekunde
    kt.value = Math.min(KONTAKT_DAUER, (jetzt - startKt) / 1000);
  }
  if (laufendeUhr.value && !ruhig) {
    phaseA.value += tempoFaktor(jetztA.value) * dt * 0.25;
    phaseB.value += tempoFaktor(jetztB.value) * dt * 0.25;
  }
}
function zusammen(): void {
  startKt = performance.now();
  kt.value = ruhig ? KONTAKT_DAUER : 0;
}
watch(
  () => props.abspielen,
  () => zusammen(),
);
onMounted(() => {
  ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  letzte = performance.now();
  if (props.modus !== "thermometer") uhr = setInterval(takt, 40);
});
onBeforeUnmount(() => {
  if (uhr !== undefined) clearInterval(uhr);
});
watch([tA, tB, nA, nB], () => {
  if (props.modus === "kontakt") kt.value = -1;
});

const teilchenA = computed(() => teilchenStart(nA.value, 1));
const teilchenB = computed(() => teilchenStart(nB.value, 2));
// Fenster: Quadrat; die Teilchen liegen darin
const F = 96;
const FX_A = 56;
const FX_B = computed(() => (props.modus === "kontakt" ? FX_A + F + 2 : FX_A + F + 8));
const FY = 34;
const punkte = (liste: ReturnType<typeof teilchenStart>, phase: number, fx: number, t: number) =>
  liste.map((p) => {
    const o = ort(p, phase);
    const l = 5 + 9 * tempoFaktor(t);
    const x = fx + 4 + o.x * (F - 8);
    const y = FY + 4 + o.y * (F - 8);
    return { x, y, x2: x - p.wx * l, y2: y - p.wy * l };
  });
const pA = computed(() => punkte(teilchenA.value, phaseA.value, FX_A, jetztA.value));
const pB = computed(() => punkte(teilchenB.value, phaseB.value, FX_B.value, jetztB.value));

// Thermometer
const lo = computed(() => props.bereichMin ?? 0);
const hi = computed(() => props.bereichMax ?? 100);
const TH = 168;
const TY = 24;
const gross = computed(() => (hi.value - lo.value <= 60 ? 10 : 20));
const klein = computed(() => (hi.value - lo.value <= 60 ? 2 : 5));
const marken = computed(() => {
  const liste: { t: number; gross: boolean }[] = [];
  for (let t = Math.ceil(lo.value / klein.value) * klein.value; t <= hi.value + 1e-9; t += klein.value)
    liste.push({ t, gross: t % gross.value === 0 });
  return liste;
});
const thy = (t: number) => TY + TH - saeule(t, lo.value, hi.value) * TH;
/** Linke Kante des Rohrs: A links der Fenster, B rechts davon; ein einzelnes Thermometer steht in der Mitte. */
const rohrX = (n: "A" | "B") => (props.modus === "thermometer" ? 96 : n === "A" ? 34 : 262);
const breite = computed(() => (props.modus === "thermometer" ? 160 : 320));
const hoehe = computed(() => (props.modus === "thermometer" ? 214 : 214));

const beschreibung = computed(
  () =>
    `${props.name}. ` +
    (props.modus === "thermometer"
      ? `Ein Thermometer mit der Skala von ${lo.value} bis ${hi.value} Grad Celsius.`
      : `Fenster A: ${nA.value} Teilchen bei ${zahl(jetztA.value, 0)} Grad Celsius. Fenster B: ${nB.value} Teilchen bei ${zahl(jetztB.value, 0)} Grad Celsius.`),
);
const wert = (e: Event) => Number((e.target as HTMLInputElement).value);
const regTA = (e: Event) => (tA.value = wert(e));
const regTB = (e: Event) => (tB.value = wert(e));
const regNA = (e: Event) => (nA.value = wert(e));
const regNB = (e: Event) => (nB.value = wert(e));
</script>

<template>
  <figure class="teilchen">
    <svg
      :viewBox="`0 0 ${breite} ${hoehe}`"
      role="img"
      :aria-label="beschreibung"
      class="bild"
      :style="modus === 'thermometer' ? 'max-width: 11rem' : undefined"
      preserveAspectRatio="xMidYMin meet"
    >
      <!-- Thermometer: Säule und Skala, keine Zahl für die Temperatur -->
      <g v-for="n in modus === 'thermometer' ? ['A'] : ['A', 'B']" :key="n">
        <rect :x="rohrX(n as 'A' | 'B')" :y="TY" width="12" :height="TH" rx="6" class="rohr" />
        <rect
          :x="rohrX(n as 'A' | 'B') + 3"
          :y="thy(n === 'A' ? jetztA : jetztB)"
          width="6"
          :height="TY + TH - thy(n === 'A' ? jetztA : jetztB)"
          class="saeule"
        />
        <circle :cx="rohrX(n as 'A' | 'B') + 6" :cy="TY + TH + 8" r="8" class="saeule" />
        <g v-for="m in marken" :key="`${n}${m.t}`">
          <line
            :x1="n === 'A' ? rohrX('A') - 2 : rohrX('B') + 14"
            :x2="n === 'A' ? rohrX('A') - (m.gross ? 10 : 6) : rohrX('B') + (m.gross ? 22 : 18)"
            :y1="thy(m.t)"
            :y2="thy(m.t)"
            class="skala"
          />
          <text
            v-if="m.gross"
            :x="n === 'A' ? rohrX('A') - 13 : rohrX('B') + 25"
            :y="thy(m.t) + 4"
            :text-anchor="n === 'A' ? 'end' : 'start'"
            class="beschr"
          >
            {{ m.t }}
          </text>
        </g>
      </g>
      <text :x="modus === 'thermometer' ? 96 : 34" :y="12" class="beschr">°C</text>

      <template v-if="modus !== 'thermometer'">
        <!-- Fenster A -->
        <rect :x="FX_A" :y="FY" :width="F" :height="F" class="fenster" />
        <g v-for="(p, i) in pA" :key="`a${i}`">
          <line :x1="p.x" :y1="p.y" :x2="p.x2" :y2="p.y2" class="strich" />
          <circle :cx="p.x" :cy="p.y" r="3.4" class="teil" />
        </g>
        <text :x="FX_A" :y="FY + F + 18" class="beschr">{{ titelA || "Fenster A" }}</text>
        <text :x="FX_A" :y="FY + F + 34" class="beschr">{{ nA }} Teilchen</text>
        <!-- Fenster B -->
        <rect :x="FX_B" :y="FY" :width="F" :height="F" class="fenster" />
        <g v-for="(p, i) in pB" :key="`b${i}`">
          <line :x1="p.x" :y1="p.y" :x2="p.x2" :y2="p.y2" class="strich" />
          <circle :cx="p.x" :cy="p.y" r="3.4" class="teil" />
        </g>
        <text :x="FX_B" :y="FY + F + 18" class="beschr">{{ titelB || "Fenster B" }}</text>
        <text :x="FX_B" :y="FY + F + 34" class="beschr">{{ nB }} Teilchen</text>
        <text :x="FX_A" :y="FY - 8" class="beschr">A</text>
        <text :x="FX_B" :y="FY - 8" class="beschr">B</text>
        <text v-if="modus === 'kontakt' && kt >= 0" :x="160" :y="FY + F + 52" text-anchor="middle" class="beschr">
          Modellzeit {{ zahl(kt, 0) }} s
        </text>
      </template>
    </svg>
    <div v-if="stellbar && stellbar.length > 0" class="regler">
      <label v-if="st('tA')">
        <span>{{ modus === "thermometer" ? "Temperatur" : "Temperatur A" }}: {{ zahl(tA, 0) }} °C</span>
        <input type="range" :min="lo" :max="hi" step="5" :value="tA" @input="regTA" />
      </label>
      <label v-if="st('tB')">
        <span>Temperatur B: {{ zahl(tB, 0) }} °C</span>
        <input type="range" :min="lo" :max="hi" step="5" :value="tB" @input="regTB" />
      </label>
      <label v-if="st('nA')">
        <span>Teilchen in A: {{ nA }}</span>
        <input type="range" min="4" max="30" step="2" :value="nA" @input="regNA" />
      </label>
      <label v-if="st('nB')">
        <span>Teilchen in B: {{ nB }}</span>
        <input type="range" min="4" max="30" step="2" :value="nB" @input="regNB" />
      </label>
    </div>
    <div v-if="modus !== 'thermometer'" class="knoepfe">
      <button v-if="modus === 'kontakt' && !ohneKnopf" type="button" @click="zusammen">
        {{ kt < 0 ? "Fenster zusammenschieben" : "Noch einmal zusammenschieben" }}
      </button>
      <button type="button" :aria-pressed="!laufendeUhr" @click="laufendeUhr = !laufendeUhr">
        {{ laufendeUhr ? "Teilchen anhalten" : "Teilchen weiterlaufen lassen" }}
      </button>
    </div>
  </figure>
</template>

<style scoped>
.teilchen {
  margin: 0;
  display: grid;
  gap: 0.5rem;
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
.fenster {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.teil {
  fill: var(--page-accent);
  stroke: var(--page-text);
  stroke-width: 0.8;
}
.strich {
  stroke: var(--page-muted);
  stroke-width: 2;
  stroke-linecap: round;
}
.rohr {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.saeule {
  fill: var(--page-accent);
}
.skala {
  stroke: var(--page-text);
  stroke-width: 1;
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
.knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.knoepfe button {
  min-height: 2.75rem;
  padding: 0.25rem 1rem;
}
</style>
