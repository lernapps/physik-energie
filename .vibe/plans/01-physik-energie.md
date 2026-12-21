---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks: never change a key or a value by hand.
archetype: explainer
phase: code
prePushFailures: 0
failedChecks: { checks-pass: 2 }
---

# Plan: physik-energie, first version

<!--
For you, the assistant. The process is in AGENTS.md; this plan holds the method.
- You write only below Goal, Key decisions, Notes, Answers, Entry draft, Content method and Retrospective, in the
  creator's language. Delete the comment of a section once the section is filled.
- Work on the branch `work`, locally: push nothing before Commit.
-->

*Started 2026-12-20. Explore, Plan, Code, Commit.*

## Goal

Lernende der Klassen 9 und 10 (Temperatur ab 5-6) sehen Energie als Fluss: Ein Energieflussdiagramm wächst vom Kasten über den Pfeil mit Breite bis zur Abwärme, zu Watt und zum ganzen Kraftwerk. Sie sagen vorher (Tempo am Fuß der Bahn, Mischtemperatur, Wirkungsgrad, Versorgung eines Tages), sehen den Vorgang in Echtzeit und bewerten am Ende eine Energieversorgung nach offenen Kriterien. Der Explainer übt 20 Bausteine des Strangs `physik/energie` (Issue lernapps/apps#364, Epic #376).

## Key decisions

- Archetyp `explainer`, Format 2, `strand: physik/energie`: Erklärseiten mit Übungen; Komponenten nur für das, was kein Block kann (Pfeile mit Breite ziehen, Bahn in Echtzeit, Teilchen, Tagesmix).
- Nur Deutsch (Auftrag).
- Sechs Kapitel nach dem Issue, Reihenfolge nach `requires`: formen, wandlung, waerme, bilanz, leistung, versorgung. Kapitel 3 liegt vor 4, weil `energieentwertung` die Wärme braucht. (guess: Kapitel 4 vor 3 hätte gleich gut gepasst)
- Eine Seite je Baustein (20 Seiten) plus eine Sammel-Wiederholung („Das brauchst du hier“) am Anfang von Kapitel 4 für `gewichtskraft-berechnen` und `geschwindigkeit-berechnen` (lernapps/physik-bewegung-kraft). Kein Recap für `goldene-regel`: kein Baustein hier verlangt sie.
- `temperatur` (5-6) und `thermische-energie` (7-8) stehen im Kapitel „Wärme“ (9-10), wie das Issue sagt.
- Rechenkern `src/components/Energie.ts` (Bahn mit fester Zeitschritt, Bilanz, Zufall); Anzeige und Prüfung rechnen mit demselben Code; Ortsfaktor g = 10 N/kg (wie in physik-bewegung-kraft).
- Vier Komponentenfamilien, je Anzeige und Aufgabe: Energiefluss, Bahn (Achterbahn und Pendel), Teilchenfenster, GemeindeMix.
- Wärmestrahlung nur qualitativ als dritter Weg (Seite waermetransport); Kernkraft nur als Umwandlungskette (kraftwerksarten); `leistung` lehrt diese App.
- Zahlen mit Quelle: Wirkungsgrade und CO2-Werte als gerundete Richtwerte in `src/data/`, mit Quelle auf der Seite (UBA, Fraunhofer ISE); kein Wert ist genauer als zwei gültige Stellen. (guess)
- Keine Geschichte; das Energieflussdiagramm trägt die Seiten.
- Keine `scope`: keine `open-task`, kein eigenes Material.
- Selbsteinschätzung (`selfAssessment`): in der ersten Version keine (Auftrag verlangt Komponenten und Laientest). (guess)

## Notes

Strand `physik/energie`, Karte von origin/main (Stand nach lernapps/apps#1734). Kapitel und Bausteine:

1. formen: energieformen, energie-und-joule, lageenergie-bewegungsenergie
2. wandlung: energieumwandlung, energieuebertragung, energieerhaltung
3. waerme: temperatur, thermische-energie, waermetransport, energieentwertung
4. bilanz: Recap (gewichtskraft-berechnen, geschwindigkeit-berechnen), lageenergie-berechnen, bewegungsenergie-berechnen, energiebilanz
5. leistung: leistung, leistung-berechnen, wirkungsgrad
6. versorgung: energiequellen, energiespeicherung, kraftwerksarten, nachhaltige-energieversorgung

Didaktik: Das Energieflussdiagramm wächst. Kapitel 1 liefert die Kästen (Formen), 2 die Pfeile und ihre Breite (Erhaltung), 3 den grauen Pfeil (Abwärme) und das Teilchenfenster, 4 die Zahlen in Joule an der Achterbahn, 5 die Zahlen in Watt und den Wirkungsgrad, 6 ganze Kraftwerke und den Tagesmix einer Gemeinde. Lernende sagen vorher und sehen nach.

Sprache für „Verlust“: Auf Seite `energieerhaltung` steht: Energie geht nicht verloren (Bilanz stimmt immer). Auf Seite `energieentwertung`: Das Wort „Verlust“ im Alltag meint Energie, die nicht mehr nutzbar ist (Abwärme); sie ist entwertet, nicht weg. Kein Satz sagt „Energie wird verbraucht“ ohne diese Erklärung.

Wärmepumpe: Wirkungsgrad ist höchstens 1. Die Seite `wirkungsgrad` sagt in einem Merksatz: eine Wärmepumpe liefert mehr Wärme, als sie Strom aufnimmt, weil sie Umgebungswärme mitnutzt; die gesamte zugeführte Energie (Strom plus Umgebungswärme) ist nicht kleiner als die Nutzwärme. Keine Aufgabe rechnet mit Wärmepumpen.

Kapitel 6 (Urteil): Kriterien offen (Deckung, CO2, Speicher, Fläche); der Gemeinde-Mix hat keinen Punktestand und keine „beste“ Lösung; Aufgaben prüfen Eigenschaften („kein Zukauf“), mehrere Mixe sind richtig.

Quellen: Karte (iCan, requires). Zahlen: Wirkungsgrade und CO2-Faktoren als gerundete Richtwerte, auf der Seite genannt mit Quelle (UBA, Emissionsbilanz erneuerbarer Energieträger; Fraunhofer ISE, Stromgestehungskosten und Wirkungsgrade; Bundesnetzagentur SMARD). Keine Fremdtexte, keine Fremdbilder. Offene Fragen: keine.

Qualität (harte Bedingung des Owners): `exercise-needs-the-page` wie ein Fehler; Test mit naivem Löser je `generated`-Block und je Aufgabenart; Laientest mit frischen Sub-Agenten, Bericht `.vibe/laientest.md`.

## Explore

<!--
- Find out what the app teaches, for whom, how much and how it looks. Ask; write no code, run no `create`.
- An answer counts only in the creator's words under "Answers". At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Check the start: the folder `.agents/skills/lernapps-app` exists (else stop and tell the creator that the folder
      was not started with `init`), and `git branch --show-current` prints `work` (else `git switch -c work`).
- [x] Load skill `lernapps-app`. Tell the creator in two sentences what a lernapps app is and where it will live,
      and that you do the technical part (GitHub) at the end.
- [x] Interview: ask the topics "Goal" and "Learners" of "Answers".
- [x] Load skill `lernapps-map-assignment` and do what it says: the map's competencies under "Notes", or its
      assignment. A subject without a map: skip this task and say so.
- [x] Load skill `lernapps-exercise-patterns` and read its reference for the subject. Note under "Notes" how learners
      will practise what the goal names.
- [x] Choose the archetype as skill `lernapps-app` says. Write it and its reason under "Key decisions".
- [x] Run `npx --no -- lernapps skills --archetype <name>` with the chosen archetype. It installs the archetype's
      skills and adds the archetype's tasks to this plan.
- [x] Load skill `lernapps-explainer-design`. An explainer has the look of the runtime: write "fixed by the
      archetype" under the topic "Look and feel" of "Answers".
- [x] Interview: ask every other topic of "Answers", in order. Leave out only a topic that an answer of the creator
      already covers, and note which answer. A topic nobody answered is asked once before you write an assumption
      with "(guess)".
- [x] Load skill `lernapps-content-research` and research as it says. Write under "Notes": the strand or subject, the
      competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" which competency goes on which page and which pages form a chapter, as "Map the content" of
      skill `lernapps-explainer-design` says. Per page, name the prerequisites the app does not practise.
- [x] Write under "Notes", one line per competency: how learners get there (they derive it, they do not only read it
      off), and which misconception the feedback catches.
- [x] Write under "Notes" the scope: what is in, what is out and why, the data range (for example "all main-group
      elements", never a silent "1–20"), the languages.
- [x] **Checkpoint:** research. Show in plain words: the strand or why none, the competencies by chapter, the didactic
      approach, the scope, every "(guess)", the sources and what is unchecked, the archetype and its reason. Stop and
      wait. Changes: change them, then ask again.
      Creator: Auftrag des Owners (work_brief, Issue lernapps/apps#364): autonom arbeiten; Strang physik/energie, 20 Bausteine, nur Deutsch, vier Komponentenfamilien.

### Answers

<!-- The interview: per topic the creator's answer, in their words. Keep the topics. -->

- Goal: Auftrag des Owners (Issue lernapps/apps#364, work_brief): „Ich verstehe, dass Energie nicht verloren geht, sondern umgewandelt und übertragen wird, dass dabei immer ein Teil als Wärme entwertet wird und wie man damit Geräte und eine Energieversorgung beurteilt.“
- Learners: Klassen 9-10 (Temperatur 5-6, Wärme 7-8); Vorwissen sind die Voraussetzungen der Karte und der Alltag; Gewichtskraft und Geschwindigkeit kennen sie aus lernapps/physik-bewegung-kraft.
- Model and focus: Vorbild lernapps/physik-bewegung-kraft; wichtig sind Übungen und Visualisierungen, kein Spiel.
- Hurdles: „Energie wird verbraucht“, „Energie geht verloren“, „schwerer rollt schneller“, „Temperatur = Wärmemenge“, „Wirkungsgrad über 100 %“, „erneuerbar = immer verfügbar“. Falsche Optionen sind echte Fehlvorstellungen, Werte nah beieinander.
- Content: der Assistent schreibt aus der Karte und eigenem Fachwissen; kein eigenes Material.
- Amount: alle 20 Bausteine in der ersten Version; vier Komponentenfamilien.
- Languages: nur Deutsch.
- Look and feel: fixed by the archetype; ruhig, keine eigenen Farben, kein Punktestand, kein Zeitdruck.
- Terms: Energieflussdiagramm, Pfeil (Breite = Energie), Nutzenergie, Abwärme, entwertet, Wirkungsgrad, Leistung (Joule pro Sekunde, Watt).
- Finding the app: Energie, Energieerhaltung, Wirkungsgrad, Leistung, Energieflussdiagramm, Kraftwerk, Lageenergie, Bewegungsenergie, Klasse 9 und 10.

## Plan

<!--
- Map the confirmed content onto the archetype. No new content questions: a gap in the content goes back to Explore.
- The creator confirms the plan in one read.
-->

### Tasks

- [x] Map the content as "Map the content" of skill `lernapps-explainer-design` says, and write the result under
      "Content method".
- [x] Choose a pattern per competency as skill `lernapps-exercise-patterns` says, and add it to "Content method".
- [x] Add to "Content method" one line per page, as "Engagement" of skill `lernapps-explainer-design` says: the
      opening task, the change of activity, the reward, the story.
- [x] Add the tasks of Code, each one a piece of work that ends in a commit. First the pattern: one complete page or
      screen, `npx --no -- lernapps plan add --at pattern "<task>"`. Then the others, one call each:
      `npx --no -- lernapps plan add --at pages "<task>"`. Each task says what it builds and what it shows.
- [x] Draw a sketch of each screen, component or interactive exercise: a static SVG or image, or the steps with what
      learners see after each. Keep the files in `.vibe/sketches/`.
- [x] Show the creator, short: goal, competencies by chapter, the Code tasks, the sketches, and the content method in
      plain words (what learners see and do, what the app cannot do). At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Auftrag des Owners legt Umfang, Komponenten und Qualität fest; Plan gilt als bestätigt.

### Content method

Wird zum Inhaltsleitfaden `.agents/skills/app-content/SKILL.md` (dort vollständig). Kurz: Seitenaufbau `einstieg`, `erklaerung`, `uebung` (je ≥ 4 Übungen verschiedener Art, ≥ 1 Aufgabenkomponente oder `generated`, ≥ 1 Frage); Muster: Pfeile ziehen (EnergieflussAufgabe), Vorhersage an der Bahn (BahnAufgabe), Teilchenfenster vergleichen (TeilchenAufgabe), Tagesmix einstellen (MixAufgabe), Rechnen mit Einheit (`generated`), Fehlvorstellung (`single-choice`). Komponenten: Energiefluss, Bahn, Teilchenfenster, GemeindeMix (Anzeige, mit `nojs`) und EnergieflussAufgabe, BahnAufgabe, TeilchenAufgabe, MixAufgabe. Recap: eine Sammelseite in Kapitel 4. Engagement je Seite: Einstieg = eine Aufgabe zum Handeln vor der Erklärung; Wechsel = Ansehen, Bedienen, Lesen; Belohnung = selbst vorhergesagt und nachgesehen; keine Geschichte.

## Code

<!--
- Build the app, locally on `work`, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
-->

### Tasks

- [x] Load skill `lernapps-cli`. Create the app as its section "Create" says:
      `npx --no -- lernapps create --archetype explainer`.
- [x] Fill the content guide `.agents/skills/app-content/SKILL.md` from "Notes" and "Content method": every heading,
      no "FILL IN" left. Commit it before any content.
- [ ] Load skill `lernapps-explainer`.
- [ ] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [ ] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [ ] Rechenkern Energie.ts mit Test, Komponenten Energiefluss und EnergieflussAufgabe mit Tests; Musterseite wandlung/energieerhaltung mit Figur, Merke und mindestens vier Übungen
<!-- tasks: pattern (1 added): the one page or screen that is the pattern for the others -->
- [ ] Load skill `lernapps-learner-check` and do its learner check on the pattern page. Fix what it finds.
- [ ] Do the subject check of skill `lernapps-learner-check` on the pattern page. Fix what it finds.
- [ ] **Checkpoint:** the pattern page. Show the creator the page and ask whether the others may follow it. Stop
      and wait. A change: change the pattern first.
- [ ] Kapitel formen: energieformen, energie-und-joule, lageenergie-bewegungsenergie mit Komponente Bahn und BahnAufgabe (masse)
- [ ] Kapitel wandlung: energieumwandlung, energieuebertragung
- [ ] Kapitel waerme: temperatur, thermische-energie, waermetransport, energieentwertung mit Teilchenfenster und TeilchenAufgabe
- [ ] Kapitel bilanz: Recap, lageenergie-berechnen, bewegungsenergie-berechnen, energiebilanz mit BahnAufgabe (tempo, waerme)
- [ ] Kapitel leistung: leistung, leistung-berechnen, wirkungsgrad mit EnergieflussAufgabe (wirkungsgrad, vergleich)
- [ ] Kapitel versorgung: energiequellen, energiespeicherung, kraftwerksarten, nachhaltige-energieversorgung mit GemeindeMix und MixAufgabe
- [ ] Test mit naivem Löser je generated-Block und je Aufgabenart; Laientest-Bericht in .vibe/laientest.md
<!-- tasks: pages (7 added): the other pages or screens, after the pattern -->
- [ ] Update the content guide so that it describes the app as built (`app-content-matches`).
- [ ] Run `npx --no -- lernapps check` until it passes.
- [ ] Look at every screen and state, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.
      Compare each with its sketch.
- [ ] Do the whole-app check of skill `lernapps-learner-check`. Fix what it finds; write under "Notes" what.
- [ ] Do the subject check of skill `lernapps-learner-check` on all pages. Fix what it finds; write under "Notes" what.

## Commit

<!--
- Put the app on GitHub, publish it with the creator's yes, then list it. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
- The creator asked to stop before publishing (a trial): stop here and say so.
-->

### Tasks

- [ ] Load skill `lernapps-explainer-self-assessment`. Add the self-assessment as it says, or write under "Key
      decisions" why the app has none. Commit.
- [ ] Load skill `lernapps-github`. Set up the repository and Pages as it says.
- [ ] Push `work`, open the preview pull request and see its checks to green, as skill `lernapps-github` says.
- [ ] **Checkpoint:** publish. Show what the app does and the preview link from the comment "Vorschau der App". Ask
      whether it may go online. Stop and wait for the yes.
- [ ] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says, and confirm at the address it names that
      the app shows.
- [ ] Load skill `lernapps-listing`. Write the entry under "Entry draft" as it says, with the creator's answer to
      "Finding the app".
- [ ] Fill the retrospective.
- [ ] Commit this plan on `main` and push it: the listing check and the review read it there.
- [ ] **Checkpoint:** list. Open the listing pull request as skill `lernapps-listing` says, without asking first: the
      pull request is the review. See it to "bestanden", then show the creator the pull request and its result.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

### Entry draft

<!-- YAML valid against the entry schema the listing skill names. Only known values, never invented. -->

```yaml
# yaml-language-server: $schema=https://lernapps.net/apps/schemas/entry.v1.schema.json
title: Energie wandeln und nutzen
subject: physik
grades: [5, 6, 7, 8, 9, 10]
summary: >-
  Du zeichnest Energie als Fluss: Kästen für Geräte, Pfeile, deren Breite die Energie zeigt. Du sagst vorher, wie schnell ein
  Wagen unten ankommt, wie warm zwei Körper am Ende sind und wie viel ein Gerät nutzt, und siehst nach, ob es stimmt. Am
  Ende stellst du für eine Gemeinde Wind, Sonne und Speicher ein und prüfst die Ziele.
url: https://lernapps.net/physik-energie/
keywords: [Energie, Energieerhaltung, Wirkungsgrad, Leistung, Energieflussdiagramm, Lageenergie, Bewegungsenergie, Wärme, Kraftwerk, Energiespeicher]
strand: physik/energie
creator: { name: "Oliver (@mrsimpson)", url: "https://github.com/mrsimpson" }
source: https://github.com/lernapps/physik-energie
commit: <volle Id des Merge-Commits auf main, erst nach dem Zusammenführen von PR 1>
fitness:
  account: false
  install: false
  storage: device
  thirdParty: none
  checked: false
```

## Retrospective

<!-- At the end of Commit, before the listing pull request. Facts, short, no names. Read by review and evals. -->

### Phases reached

Explore, Plan, Code, Commit bis zum App-PR (lernapps/physik-energie#1). Bestätigt durch den Auftrag: Plan und Muster; Checkpoints „research“, „confirm“ und „pattern“ wurden vom Auftrag beantwortet (autonomer Lauf). Das Veröffentlichen geschieht durch den Conductor mit dem Zusammenführen des PR.

### Creator turns after the plan

Keine. Der Auftrag und zwei Hinweise des Conductors (ein Sub-Agent zugleich; Drosselung) kamen nach dem Plan.

### Where I had to guess

Reihenfolge der Kapitel 3 und 4 (nach `requires` beide möglich); eine Seite je Baustein; Selbsteinschätzung nicht in der ersten Version; Zahlen des Gemeinde-Modells als gerundete Richtwerte (Umweltbundesamt, Fraunhofer ISE) mit Quelle auf den Seiten; Teilchenbild übertreibt den Tempounterschied (so gekennzeichnet). Eine freie Urteilsaufgabe (open-task) fehlt, weil sie ein `scope` für jede Seite verlangt hätte.
