<script setup lang="ts">
// Aufgaben an der Bahn. Die Logik steht in BahnAufgabe.ts. Die Komponente ist nur die Eingabe der Aufgabe: sie zeigt die
// Bahnen und sendet die Antwort mit `answer`; „Prüfen“, die Rückmeldung und „Neue Aufgabe“ kommen vom Explainer. Nach
// „Prüfen“ fährt der Wagen in Echtzeit, und das Ende bleibt stehen.
import { computed, ref, watch } from "vue";
import Bahn from "./Bahn.vue";
import { generate } from "./BahnAufgabe.ts";
import type { Answer } from "./BahnAufgabe.ts";

const props = defineProps<{
  /** Die Art der Aufgabe. */
  art: "masse" | "tempo" | "waerme" | "pendel";
  /** Die Frage über den Bahnen. */
  frage: string;
  /** Die Nummer der Aufgabe, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const wahl = ref<Answer | undefined>(undefined);
const text = ref("");
const abspielen = ref(0);
watch(
  () => props.seed,
  () => {
    wahl.value = undefined;
    text.value = "";
  },
);
// nach „Prüfen“ fährt der Wagen in Echtzeit
watch(
  () => props.checked,
  (ja) => {
    if (ja) abspielen.value += 1;
  },
);
const auswahl = (a: string) => {
  wahl.value = a;
  emit("answer", a);
};
function eingabe(e: Event): void {
  text.value = (e.target as HTMLInputElement).value;
  const n = Number(text.value.trim().replace(",", "."));
  emit("answer", text.value.trim() === "" || Number.isNaN(n) ? undefined : n);
}
</script>

<template>
  <div class="bahn-aufgabe">
    <p>{{ frage }}</p>
    <div v-for="(s, i) in task.strecken" :key="i" class="zeile">
      <Bahn
        :name="s.name"
        :form="s.form"
        :hoehe="s.hoehe"
        :masse="s.masse"
        :reibung="s.reibung"
        :zeigen="s.zeigen"
        :hoehe-max="s.hoeheMax"
        :dauer="s.dauer"
        :tacho-max="s.tachoMax"
        :zeiger-tempo="s.zeigerTempo ?? 0"
        :titel="s.titel"
        :abspielen="abspielen"
        :ohne-knopf="true"
      />
    </div>
    <p class="frage2">{{ task.frage }}</p>
    <fieldset v-if="task.eingabe === 'wahl'" class="wahl">
      <legend>Deine Antwort</legend>
      <label v-for="o in task.optionen" :key="o.wert">
        <input type="radio" name="bahn-wahl" :checked="wahl === o.wert" @change="auswahl(o.wert)" />
        <span>{{ o.text }}</span>
      </label>
    </fieldset>
    <label v-else class="zahl">
      <span>Deine Antwort in {{ task.einheit }}</span>
      <input type="text" inputmode="decimal" autocomplete="off" :value="text" @input="eingabe" />
    </label>
  </div>
</template>

<style scoped>
.bahn-aufgabe {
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
