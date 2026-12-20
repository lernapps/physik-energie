<script setup lang="ts">
// Aufgaben am Gemeinde-Mix. Die Logik steht in MixAufgabe.ts. Die Komponente ist nur die Eingabe der Aufgabe: Sie zeigt den
// Tag und die Regler und sendet die Antwort mit `answer`; „Prüfen“, die Rückmeldung und „Neue Aufgabe“ kommen vom Explainer.
// Vor „Prüfen“ bleibt verdeckt, was Speicher und Netz tun; danach zeigt das Bild alles und die Tabelle die Kriterien.
import { computed, ref, watch } from "vue";
import GemeindeMix from "./GemeindeMix.vue";
import { generate } from "./MixAufgabe.ts";
import type { Answer } from "./MixAufgabe.ts";

const props = defineProps<{
  /** Die Art der Aufgabe. */
  art: "kriterium" | "speicher";
  /** Die Frage über dem Bild. */
  frage: string;
  /** Die Nummer der Aufgabe, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const mix = ref({ wind: 0, solar: 0, speicher: 0 });
const bewegt = ref(false);
watch(
  task,
  (t) => {
    mix.value = { ...t.start };
    bewegt.value = false;
  },
  { immediate: true },
);
function aendern(m: { wind: number; solar: number; speicher: number }): void {
  mix.value = m;
  bewegt.value = true;
  emit("answer", task.value.eingabe === "mix" ? `${m.wind},${m.solar},${m.speicher}` : m.speicher);
}
</script>

<template>
  <div class="mix-aufgabe">
    <p>{{ frage }}</p>
    <GemeindeMix
      name="Ein Tag der Gemeinde mit Wetter, Bedarf und dem eingestellten Mix"
      :tag="task.tagNr"
      :wind="task.start.wind"
      :solar="task.start.solar"
      :speicher="task.start.speicher"
      :stellbar="true"
      :tabelle="checked"
      :verdeckt="!checked"
      :fest-wind-solar="task.nurSpeicher"
      :ziele="task.ziele"
      @aendern="aendern"
    />
    <p class="frage2">{{ task.frage }}</p>
  </div>
</template>

<style scoped>
.mix-aufgabe {
  display: grid;
  gap: 0.75rem;
}
.frage2 {
  margin: 0;
  font-weight: 700;
}
</style>
