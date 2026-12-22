<script setup lang="ts">
// Aufgaben am Energieflussdiagramm. Die Logik steht in EnergieflussAufgabe.ts. Die Komponente ist nur die Eingabe der
// Aufgabe: sie zeigt die Bilder und sendet die Antwort mit `answer`; „Prüfen“, die Rückmeldung und „Neue Aufgabe“ kommen
// vom Explainer.
import { computed, ref, useId, watch } from "vue";
import Energiefluss from "./Energiefluss.vue";
import { generate } from "./EnergieflussAufgabe.ts";
import { lesen } from "./Energie.ts";
import type { Answer } from "./EnergieflussAufgabe.ts";

const props = defineProps<{
  /** Die Art der Aufgabe. */
  art: "bilanz" | "fehler" | "wirkungsgrad" | "vergleich" | "kette" | "gesamt" | "rechnen";
  /** Die Frage über den Bildern. */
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
/** Je Gerät die gewählte Antwort (nur bei `teile`). */
const teilWahl = ref<Record<string, string>>({});
const text = ref("");
const regler = ref<number | undefined>(undefined);
// eine neue Aufgabe setzt die Eingabe zurück
watch(
  () => props.seed,
  () => {
    wahl.value = undefined;
    teilWahl.value = {};
    text.value = "";
    regler.value = undefined;
  },
);
const auswahl = (a: string) => {
  wahl.value = a;
  emit("answer", a);
};
function teil(n: string, w: string): void {
  teilWahl.value = { ...teilWahl.value, [n]: w };
  const alle = (task.value.teile ?? []).map((t) => teilWahl.value[t]);
  emit("answer", alle.every((x) => x !== undefined) ? alle.join(",") : undefined);
}
function eingabe(e: Event): void {
  text.value = (e.target as HTMLInputElement).value;
  const n = lesen(text.value);
  emit("answer", text.value.trim() === "" || Number.isNaN(n) ? undefined : n);
}
function stellen(e: Event): void {
  regler.value = Number((e.target as HTMLInputElement).value);
  emit("answer", regler.value);
}
/** Das Bild mit dem Pfeil, den der Regler gerade einstellt. */
const bilder = computed(() =>
  task.value.bilder.map((b) => {
    const nutz = [...b.fluss.nutz];
    const abw = [...b.fluss.abwaerme];
    if (b.regler && regler.value !== undefined) {
      if (b.regler.art === "nutz") nutz[b.regler.i] = regler.value;
      else abw[b.regler.i] = regler.value;
    }
    return { ...b, nutz, abw };
  }),
);
const reglerName = computed(() => {
  const b = task.value.bilder[0];
  if (!b?.regler) return "";
  return b.regler.art === "nutz" ? `Pfeil „${b.nutzNamen[b.regler.i]}“` : `Pfeil „Wärme“ aus ${b.kasten[b.regler.i]}`;
});
</script>

<template>
  <div class="fluss-aufgabe">
    <p>{{ frage }}</p>
    <div v-for="(b, i) in bilder" :key="i" class="zeile">
      <p v-if="b.titel" class="titel">{{ b.titel }}</p>
      <Energiefluss
        :name="b.name"
        :einheit="b.einheit"
        :zelle="b.zelle"
        :kasten="b.kasten"
        :ein="b.fluss.ein"
        :nutz="b.nutz"
        :abwaerme="b.abw"
        :eingang-name="b.eingangName"
        :nutz-namen="b.nutzNamen"
        :zahlen="b.zahlen"
        :kaestchen="true"
        :schematisch="b.schematisch ?? false"
        :verdeckt="b.verdeckt ?? -1"
        :verdeckt-text="b.verdecktText ?? ''"
      />
    </div>
    <label v-if="task.eingabe === 'regler'" class="regler">
      <span>{{ reglerName }}: Breite in Kästchen einstellen</span>
      <input
        type="range"
        min="0"
        max="16"
        step="1"
        :value="regler ?? 0"
        :aria-valuetext="`${regler ?? 0} Kästchen`"
        @input="stellen"
      />
    </label>
    <fieldset v-else-if="task.eingabe === 'wahl'" class="wahl">
      <legend>Deine Antwort</legend>
      <label v-for="o in task.optionen" :key="o.wert">
        <input type="radio" :name="`${id}-wahl`" :checked="wahl === o.wert" @change="auswahl(o.wert)" />
        <span>{{ o.text }}</span>
      </label>
    </fieldset>
    <template v-else-if="task.eingabe === 'teile'">
      <fieldset v-for="n in task.teile" :key="n" class="wahl">
        <legend>Motor {{ n }} nutzt die aufgenommene Energie …</legend>
        <label v-for="o in task.optionen" :key="o.wert">
          <input type="radio" :name="`${id}-${n}`" :checked="teilWahl[n] === o.wert" @change="teil(n, o.wert)" />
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
.fluss-aufgabe {
  display: grid;
  gap: 0.75rem;
}
.titel {
  margin: 0 0 0.25rem;
  font-weight: 700;
}
.regler,
.zahl {
  display: grid;
  gap: 0.25rem;
  max-width: 24rem;
}
.regler input,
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
