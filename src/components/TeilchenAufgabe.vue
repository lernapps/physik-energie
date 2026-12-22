<script setup lang="ts">
// Aufgaben am Teilchenfenster und am Thermometer. Die Logik steht in TeilchenAufgabe.ts. Die Komponente ist nur die
// Eingabe der Aufgabe: sie zeigt das Bild und sendet die Antwort mit `answer`; „Prüfen“, die Rückmeldung und „Neue Aufgabe“
// kommen vom Explainer. Nach „Prüfen“ schieben sich bei „ausgleich“ die Fenster zusammen, in Echtzeit.
import { computed, ref, useId, watch } from "vue";
import Teilchenfenster from "./Teilchenfenster.vue";
import { generate } from "./TeilchenAufgabe.ts";
import { lesen } from "./Energie.ts";
import type { Answer } from "./TeilchenAufgabe.ts";

const props = defineProps<{
  /** Die Art der Aufgabe. */
  art: "ablesen" | "vergleich" | "ausgleich";
  /** Die Frage über dem Bild. */
  frage: string;
  /** Die Nummer der Aufgabe, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const id = useId();
const wahl = ref<Answer | undefined>(undefined);
/** Je Teilfrage die gewählte Antwort (nur bei `teile`). */
const teilWahl = ref<Record<number, string>>({});
const text = ref("");
const abspielen = ref(0);
watch(
  () => props.seed,
  () => {
    wahl.value = undefined;
    teilWahl.value = {};
    text.value = "";
  },
);
watch(
  () => props.checked,
  (ja) => {
    // kein Ausgleich nach „Prüfen“: die Thermometer würden die Endtemperatur zeigen
    if (ja && props.art === "vergleich") abspielen.value += 1;
  },
);
const auswahl = (a: string) => {
  wahl.value = a;
  emit("answer", a);
};
function teil(i: number, w: string): void {
  teilWahl.value = { ...teilWahl.value, [i]: w };
  const alle = (task.value.teile ?? []).map((_, j) => teilWahl.value[j]);
  emit("answer", alle.every((x) => x !== undefined) ? alle.join(",") : undefined);
}
function eingabe(e: Event): void {
  text.value = (e.target as HTMLInputElement).value;
  const n = lesen(text.value);
  emit("answer", text.value.trim() === "" || Number.isNaN(n) ? undefined : n);
}
</script>

<template>
  <div class="teilchen-aufgabe">
    <p>{{ frage }}</p>
    <Teilchenfenster
      :name="task.bild.name"
      :modus="task.bild.modus"
      :n-a="task.bild.nA"
      :t-a="task.bild.tA"
      :n-b="task.bild.nB"
      :t-b="task.bild.tB"
      :titel-a="task.bild.titelA"
      :titel-b="task.bild.titelB"
      :bereich-min="task.bild.bereichMin"
      :bereich-max="task.bild.bereichMax"
      :abspielen="abspielen"
      :ohne-knopf="true"
    />
    <p class="frage2">{{ task.frage }}</p>
    <fieldset v-if="task.eingabe === 'wahl'" class="wahl">
      <legend>Deine Antwort</legend>
      <label v-for="o in task.optionen" :key="o.wert">
        <input type="radio" :name="`${id}-wahl`" :checked="wahl === o.wert" @change="auswahl(o.wert)" />
        <span>{{ o.text }}</span>
      </label>
    </fieldset>
    <template v-else-if="task.eingabe === 'teile'">
      <fieldset v-for="(t, i) in task.teile" :key="t" class="wahl">
        <legend>{{ t }}</legend>
        <label v-for="o in task.optionen" :key="o.wert">
          <input type="radio" :name="`${id}-${i}`" :checked="teilWahl[i] === o.wert" @change="teil(i, o.wert)" />
          <span>{{ o.text }}</span>
        </label>
      </fieldset>
    </template>
    <label v-else class="zahl">
      <span>Deine Antwort in {{ task.einheit }}</span>
      <input type="text" inputmode="decimal" autocomplete="off" :value="text" @input="eingabe" />
    </label>
  </div>
</template>

<style scoped>
.teilchen-aufgabe {
  display: grid;
  gap: 0.75rem;
}
.frage2 {
  margin: 0;
  font-weight: 700;
}
.zahl {
  display: grid;
  gap: 0.25rem;
  max-width: 16rem;
}
.zahl input {
  min-height: 2.75rem;
}
.wahl {
  display: grid;
  gap: 0.25rem;
  border: 1px solid var(--page-border);
  border-radius: 0.25rem;
  padding: 0.5rem 0.75rem;
}
.wahl label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
}
</style>
