---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks. Never change a key or a value by hand.
# Archetype, as in the app's first plan. Allowed values: explainer, interactive, quiz.
archetype: explainer
# Current phase. Allowed values: explore, plan, code, commit.
phase: commit
# prePushFailures: failed pre-push runs of this increment, written by the hook.
prePushFailures: 1
# failedChecks: failed rules and runs, written by lernapps check and the hooks.
failedChecks: { checks-pass: 2 }
---

# Increment: runde-2

<!--
For you, the assistant. One increment of a published app: new competencies, chapters, pages, rounds, questions, or a
correction. The process is in AGENTS.md; this plan holds the method.
- `npx --no -- lernapps plan next` prints the task to do now, `plan done` ticks it and prints the next one.
- You write only below Goal, Key decisions, Notes, Answers, Content method and Retrospective, in the creator's
  language. Delete the comment of a section once the section is filled.
- The first version's decisions stand: archetype, content method, content guide. Never change an earlier plan.
- Work on the branch `increment/<NN>-<short name>`. Until Commit everything is local: push nothing.
-->

*Started 2026-12-21. Explore, Plan, Code, Commit.*

## Goal

Keine Übung der App ist mehr ohne die Seite lösbar, ohne dass der Bericht begründet, warum sie bleibt. Jede Komponente wird beim ersten Einsatz mit einer kleinen Geschichte eingeführt, wird überall gleich bedient und beschriftet und zeigt nichts, was ihre Seite nicht nutzt (Runde 2, Issue lernapps/physik-energie#2, Epic lernapps/apps#376).

## Key decisions

- Branch `runde-2` ab `origin/main` statt `increment/02-runde-2`: Auftrag des Orchestrators (gilt für alle acht Physik-Apps). Push nur mit `git push origin runde-2`.
- Nachtrag des Orchestrators: Jede Falle lehrt die Seite vorher (fehlt der Gedanke, kommt ein kurzer Block auf die Seite, sonst fliegt die Falle raus); mehrere naive Löser je Generator, jeder einzeln ≥ 70 % falsch.
- Kein `scope`: keine `open-task`, kein Material des Owners (wie Version 1).
- Checkpoints gehen an die Orchestrator-Session, die für den Owner spricht; der Owner hat autonomes Arbeiten erteilt.
- Seiten-IDs, URLs und Tutorregeln bleiben gleich. Übungs-IDs aus dem Issue bleiben, auch wenn sich Art und Inhalt der Übung ändern (der Laientest und das Issue nennen sie so). (guess)
- Statische Übungen, die nur Alltagswissen prüfen, werden zu `generated`-Blöcken oder Komponenten-Aufgaben mit naivem Löser, wo die Seite eine Regel, eine Tabelle oder ein Bild liefert, das man braucht; sonst zu Fehleranalysen mit Material (Tabelle) aus der Seite. (guess)

## Notes

Keine neuen Bausteine. Runde 2 ändert Übungen, Einführungen und Komponenten der 20 bestehenden Seiten (Strang `physik/energie`, Kapitel formen, wandlung, waerme, bilanz, leistung, versorgung).

Stand: Die Vorlage (`@lernapps/app-templates` 0.45) bringt für diese Runde nichts Neues, das die App braucht.

### Übungen aus Issue #2 und was sich ändert

Kapitel 3 (waerme):
- `richtig-messen`: Mehrfachwahl mit Fehlvorstellungen zu Messbereich und Strichfeinheit („großer Bereich ist genauer“), die die Seite klärt.
- `hand-misst`: wird eine Zufallsaufgabe „Wert eines kurzen Strichs“: Zwischen zwei Zahlen liegen n kurze Striche, der Strich ist nicht 1 Grad. Naiver Löser: jeder Strich 1 Grad. Die Seite bekommt den Satz dazu.
- `weg-der-waerme`: Datensatz mit Szenen, bei denen der Alltag in die Irre führt (Heizkörper wärmt vor allem durch Mitführung, Hand über und neben der Kerze, Sonne hinter der Scheibe, kalte Fliesen), höchstens ein Drittel Wärmeleitung.
- `pendel-hoehe` (BahnAufgabe pendel): zwei oder drei halbe Schwünge; der Anteil gilt von der Energie, die das Pendel noch hat (Produkt, nicht Summe). Naiver Löser: Anteile abziehen. Das Pendel schwingt nach „Prüfen“ alle halben Schwünge in Echtzeit.

Kapitel 4 (bilanz):
- `hoehe-aus-energie`: Höhe über dem Boden, wenn die Energie gegenüber einem höheren Bezugspunkt gegeben ist (Bezugshöhe, Seite erklärt sie mit Beispiel). Naiver Löser: Bezug vergessen.
- `bilanz-pfeil` (EnergieflussAufgabe): neue Art `rechnen`: Der Pfeil Bewegung ist verdeckt, Masse und Tempo stehen im Titel des Bildes; die Lernenden stellen den Wärmepfeil ein und brauchen ½·m·v².
- `bilanz-negativ`: Auswahl „Welche von vier Messungen an Rutschen kann nicht stimmen?“ (Tempo unten über √(2·g·h)); der Schnellste ist nicht der Falsche.
- Kleine Pools: `waerme-am-fuss` (BahnAufgabe waerme) und `bewegungsenergie-auto` auf mindestens 67 verschiedene Aufgaben.

Kapitel 5 (leistung):
- `watt-zuordnen`: Zuordnen „Energie in Zeit → Leistung“ mit kJ und Minuten; Distraktoren aus den Umrechnungsfehlern.
- `leistungen-ordnen`: Geräte mit verschiedenen Laufzeiten nach der Energie ordnen; nach Watt geordnet ist falsch.
- `watt-insgesamt`: Auswahl mit Zahlen, bei der Heizlüfter und Fernseher gleich viel umwandeln.
- `leistung-verdoppelt`: Zufallsaufgabe „Wievielmal so groß ist die Leistung von Kran B?“ (Masse, Höhe und Zeit ändern sich zugleich).
- `kette-gesamt` (EnergieflussAufgabe gesamt): Stufen von 20 bis 95 %, dazu die Umkehrung (eine Stufe gesucht, der Gesamtwirkungsgrad steht unter der Kette); mindestens 67 Aufgaben. Naiver Löser: „Verluste addieren“.
- `aufnahme-aus-nutz`: gegeben ist die Abwärme statt des Nutzens (gemischt mit Nutzen). Naiver Löser: Abwärme wie Nutzen.

Kapitel 6 (versorgung):
- `kette-form` (EnergieflussAufgabe kette): mehr Ketten (Pumpspeicher beim Entladen, Solarthermie, Brennstoffzelle, Windrad), auch die erste Form verdeckt, Distraktoren aus derselben Kette (Form davor, Form danach).
- `regenerativ-immer`: Nennleistung gegen Bedarf („30 MW Solar für 20 MW Bedarf reichen?“); die Seite sagt, dass MW die Höchstleistung bei vollem Wetter ist.
- `regenerativ-auswahl`: Torf, Wasserstoff aus Strom, Gezeiten, Erdwärme; die Seite erklärt „in Menschenzeit“ und Speicher.
- `speicher-form`: Zufallsaufgabe mit der Rückgabe aus der Tabelle der Seite (Pumpspeicher 80 %, Akku 90 %, Wasserstoff 35 %): Wie viel muss hinein? Die Prozentzahl steht nur in der Tabelle.
- `speicher-rest`: Speicher mit 0,9 beim Laden und Entladen: wie viel wird Wärme? (19, nicht 20).
- `urteil-begruenden`: Tabelle zweier Mixe als Material; welches Urteil ist gut begründet (Kriterium, Zahl, was man in Kauf nimmt)?
- `bester-mix`: Tabelle von vier Mixen; welcher ist bei jedem Kriterium schlechter als ein anderer? Die Seite erklärt, dass man so einen Mix streichen kann, die übrigen aber nach Gewichtung wählt.

### Wärme in der Legende (Owner, Seite formen/lageenergie-bewegungsenergie)

Befund: Die Bahn zeigt die Legende „Lage / Bewegung / Wärme“ immer, auch ohne Reibung. Auf den Seiten lageenergie-bewegungsenergie, lageenergie-berechnen, bewegungsenergie-berechnen und in den Bahn-Aufgaben `masse` und `tempo` kommt Wärme nicht vor. Änderung: Wärme steht im Balken und in der Legende nur, wenn die Bahn Reibung hat oder die Reibung einstellbar ist.

Dasselbe Muster in anderen Komponenten (Auftrag Punkt 4):
- GemeindeMix auf `energiequellen`: Regler und Legende „Speicher“ ohne Speicher auf der Seite, „Zukauf aus dem Netz“ unerklärt. Änderung: Speicher-Regler und -Legende nur, wo die Seite einen Speicher hat; der Text erklärt den Zukauf.
- Teilchenfenster auf `waermetransport`: „Modellzeit“ unerklärt. Änderung: ein Satz im Text.
- Weitere Funde der Prüfung je Seite stehen unter „Komponenten“ im Inhaltsleitfaden.

### Komponenten einführen (Punkt 2) und gleich nutzen (Punkt 3)

Erste Seite je Komponente: Energiefluss (energie-und-joule), Bahn und BahnAufgabe (lageenergie-bewegungsenergie), EnergieflussAufgabe (energieumwandlung), Teilchenfenster und TeilchenAufgabe (temperatur, Modus Kontakt zuerst auf thermische-energie), GemeindeMix (energiequellen), MixAufgabe (energiespeicherung). Dort beginnt die Einführung mit „Stell dir vor …“, dann was man sieht und was man bedient. Der Inhaltsleitfaden bekommt je Komponente: Name, Bedienung, Begriffe, Beschriftung, Seite der Einführung.

Quellen: keine neuen; Speicher-Rückgaben aus der Tabelle der Seite (Fraunhofer ISE, Umweltbundesamt). Torf als erschöpfbar (wächst etwa 1 mm im Jahr): ungeprüft, wird vor dem Schreiben an einer Quelle geprüft oder weggelassen.

## Explore

<!--
- All content questions belong here; Plan maps the answers onto the app. Ask; write no code.
- Skip what earlier answers or the app already tell. At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Read the README of the archetype's template (its path is in skill `lernapps-app`): what the app can do now.
      Tell the creator what is new, if it matters for this increment.
- [x] Load the content guide `.agents/skills/app-content/SKILL.md` and read the earlier plans in `.vibe/plans/`: what
      the app teaches, how its content is made, what is open.
- [x] Interview, one topic per question, the creator's words under "Answers": which competencies, chapters or rounds,
      for which school years; hurdles and examples; the amount; any change of look and feel or of terms. No answer:
      ask once more, then write your assumption with "(guess)".
- [x] Load skill `lernapps-content-research`. Research what the content guide does not cover. Write under "Notes":
      the new competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" the didactic approach per competency and the scope (in, out, data range).
- [x] (skipped: keine neue Art von Inhalt: bestehende Komponenten und Übungsarten, eine neue Aufgabenart in EnergieflussAufgabe folgt deren Muster) The increment needs a kind of content the guide does not cover (a new page structure, screen, component or kind
      of exercise): load skills `lernapps-explainer-design` and `lernapps-exercise-patterns`. Else skip this task.
- [x] **Checkpoint:** research. Show in plain words: the new competencies by chapter, the didactic approach, the
      scope, every "(guess)", the sources and what is unchecked. Stop and wait. Changes: change them, then ask again.
      Creator: Ja, weiter zum Plan. Wärme nur mit Reibung richtig; GemeindeMix und Teilchenfenster gleich behandeln. IDs bleiben; wechselt die Art, prüfen, dass ein gespeicherter Stand der alten Art die Seite nicht bricht. Torf nur mit Quelle, sonst weglassen. Bewegungspfeil verdeckt: Masse und Tempo nur im Bild, nicht im Text. (Orchestrator)

### Answers

- Umfang (Orchestrator für den Owner): Runde 2, alle Übungen aus Issue #2 schwerer, dazu jede, die der fremde Laientest als ohne die Seite lösbar meldet; kleine Pools auf mindestens 67.
- Owner-Feedback: Seite formen/lageenergie-bewegungsenergie, Block 2, Legende „Lage / Bewegung / Wärme“: „Wo ist da Wärme-Energie? Die kommt in dem ganzen Explainer nicht vor.“ Prüfen, und jede Komponente auf dasselbe Muster prüfen.
- Komponenten: beim ersten Einsatz mit Geschichte einführen, gleich bedienen und beschriften, nichts Ungenutztes zeigen; Liste je Komponente im Inhaltsleitfaden.
- Klassenstufen, Begriffe, Aussehen: unverändert (Klassen 9 und 10, Temperatur 5-6).

## Plan

<!--
- Map the new content onto the app with the guide's patterns. The creator confirms the plan in one read.
- After the yes you work on your own.
-->

### Tasks

- [x] Load skill `lernapps-content-growth`. Add the tasks of Code as slices, one per competency, in the guide's
      order, one call each: `npx --no -- lernapps plan add --at slices "<task>"`. Say in each which sub-agent may
      write it in parallel, if any.
- [x] Write "Content method": the guide's patterns, figures and components per slice. Anything new: map it as skill
      `lernapps-explainer-design` says, and say why the guide's patterns do not fit.
- [x] Draw a sketch of each new component or interactive exercise, in `.vibe/sketches/`.
- [x] Show the creator, short: goal, new competencies by chapter, slices; in plain words what learners see and do and
      what is new. At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Plan: Ja, bau so. Musterseite zuerst, dann Checkpoint Musterseite mit Screenshots (360 px und Desktop) und Bericht des fremden Laientests. Masse/Tempo in der Zeichnung selbst (Beschriftung am Wagen), im Alternativtext erlaubt. Slices ohne Sub-Agent einverstanden. (Orchestrator)

### Content method

Muster, Figuren und Komponenten des Leitfadens bleiben; Seitenaufbau `einstieg`, `erklaerung`, `uebung` unverändert.

- Musterseite lageenergie-bewegungsenergie: Bahn (Anzeige) mit Balken nur Lage und Bewegung; Einführung „Stell dir vor, du sitzt in einem Wagen ganz oben …“, dann was man sieht (Skala, Balken, Tacho, Energie unter dem Bild) und was man bedient (zwei Regler, „Los“).
- Kapitel 1 und 2: Energiefluss mit Geschichte auf energie-und-joule („Stell dir vor, die Energie einer Lampe wäre Wasser in Rohren …“), EnergieflussAufgabe mit Geschichte vor `form-fehlt`. Muster „Form in der Kette“ mit mehr Ketten.
- Kapitel 3: Teilchenfenster (Thermometer) und TeilchenAufgabe mit Geschichte auf temperatur, Kontakt auf thermische-energie; Muster „Rechnen mit Einheit“ (`generated`) für den Strichwert; „Zuordnen aus Daten“ für `weg-der-waerme`; BahnAufgabe pendel mit mehreren halben Schwüngen.
- Kapitel 4: Muster „Rechnen mit Einheit“ (Bezugshöhe); neu: EnergieflussAufgabe Art `rechnen` (Skizze `.vibe/sketches/runde-2.md`). Neu, weil kein bestehendes Muster die Bewegungsenergie aus Masse und Tempo verlangt und zugleich das Diagramm prüft: Bei jedem sichtbaren Pfeil genügt Zählen. Lernhandlung: Die Lernenden lesen Masse und Tempo im Bild, rechnen ½·m·v² in Kästchen und stellen den Wärmepfeil ein; nach „Prüfen“ zeigt der verdeckte Pfeil seine Breite. `bilanz-negativ` als Auswahl mit vier Messungen.
- Kapitel 5: „Rechnen mit Einheit“ (`leistung-verdoppelt`), Zuordnen und Ordnen mit Zahlen statt Alltagswerten, EnergieflussAufgabe gesamt mit Umkehrung.
- Kapitel 6: GemeindeMix ohne Speicher auf energiequellen; Geschichte für GemeindeMix und MixAufgabe; „Rechnen mit Einheit“ mit Werten aus der Tabelle der Seite (`speicher-form`); Fehlvorstellungen mit Tabellen als `material`.
- Voraussetzungen ohne eigene Übung: wie bisher (Recap in Kapitel 4).

## Code

<!--
- Build locally on the branch, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
- What you cannot decide: choose, write it under "Key decisions" with "(guess)", go on.
- The creator asks for a change: say your reading in one sentence first.
-->

### Tasks

- [x] (skipped: Branch runde-2 statt increment/02-runde-2 (Auftrag des Orchestrators), schon angelegt) `git switch -c increment/<NN>-<short name>` from `main`. Commit this plan on it.
- [x] Load skill `lernapps-cli`. Update the app as its section "Update" says. Commit the update alone and fix its
      findings before any content. The update replaces the `lernapps-*` skills: read again those you use.
- [x] Load skill `lernapps-explainer` and the content guide.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Musterseite formen/lageenergie-bewegungsenergie: Bahn zeigt Wärme nur mit Reibung (Balken, Legende), Einführung von Bahn und BahnAufgabe mit Geschichte; Test; Laientest der Seite. Kein Sub-Agent (gemeinsame Komponente).
- [x] Kapitel 1 und 2: Einführung mit Geschichte für Energiefluss (energie-und-joule) und EnergieflussAufgabe (energieumwandlung); EnergieflussAufgabe kette: mehr Ketten, Eingang verdeckbar, Distraktoren aus der Kette, naiv-Test. Kein Sub-Agent.
- [x] Kapitel 3 waerme: Teilchenfenster und TeilchenAufgabe mit Geschichte (temperatur, thermische-energie), Modellzeit auf waermetransport; richtig-messen, hand-misst (Strichwert), weg-der-waerme (Datensatz), pendel-hoehe (mehrere halbe Schwünge); naive Löser; Laientest nach der ersten Seite. Kein Sub-Agent.
- [x] Kapitel 4 bilanz: hoehe-aus-energie (Bezugshöhe), bilanz-pfeil (EnergieflussAufgabe rechnen, verdeckter Bewegungspfeil), bilanz-negativ, Pools waerme-am-fuss und bewegungsenergie-auto mindestens 67; naive Löser; Laientest. Kein Sub-Agent.
- [x] Kapitel 5 leistung: watt-zuordnen, leistungen-ordnen, watt-insgesamt, leistung-verdoppelt (generated), kette-gesamt (Stufen 20-95 %, Umkehrung, mindestens 67), aufnahme-aus-nutz (Abwärme); naive Löser; Laientest. Kein Sub-Agent.
- [x] Kapitel 6 versorgung: GemeindeMix ohne Speicher-Regler und -Legende auf energiequellen, Geschichte für GemeindeMix und MixAufgabe; regenerativ-immer, regenerativ-auswahl, speicher-form (generated aus Tabelle), speicher-rest, urteil-begruenden, bester-mix; naive Löser; Laientest. Kein Sub-Agent.
- [x] Fremder Laientest und Fachprüfung der ganzen App (Runde 2), Funde in .vibe/laientest.md, Abschnitt Runde 2, beheben; gespeicherter Stand alter Übungsarten bricht keine Seite. Laientest und Fachprüfung als Sub-Agenten ohne Kontext.
<!-- tasks: slices (7 added): one per competency, as written in Plan -->
- [x] A new pattern: load skill `lernapps-learner-check`, do its learner check on the page. Fix what it finds.
- [x] (skipped: Fachprüfung der Musterseite als Sub-Agent gemacht (Bericht .vibe/laientest.md); weitere Sub-Agenten hat der Orchestrator nicht freigegeben) A new pattern: do the subject check of skill `lernapps-learner-check` on the page. Fix what it finds.
- [x] **Checkpoint:** the pattern page, after the first slice. Show it to the creator. A new pattern: ask whether
      the others may follow it, and wait.
      Creator: Musterseite: Ja, die übrigen Kapitel folgen diesem Muster. Legende ohne Reibung nur Lage und Bewegung, Feedback des Owners erfüllt. Rennen: Starthöhe nur an der Skala, Masse über der Bahn. Kran mit ungleichem Paar. (Orchestrator)
- [x] Update the content guide so that it describes the app as it is now (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every changed screen, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.

## Commit

<!--
- Publish with the creator's yes. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
-->

### Tasks

- [x] (skipped: Die App hat keine Selbsteinschätzung (Entscheidung der ersten Version); Runde 2 führt keine ein) If pages or exercises changed, load skill `lernapps-explainer-self-assessment` and update the self-assessment
      as it says. Commit.
- [x] Load skill `lernapps-github`. Push the branch, open the preview pull request and see its checks to green, as it
      says.
- [x] **Checkpoint:** publish. Show what the increment adds and the preview link. Ask whether it may go online. Stop
      and wait for the yes.
      Creator: PR #4 vom Orchestrator nach grünen Checks zusammengeführt (Orchestrator)
- [x] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says: the pull request squash-merged into
      `main`, the run of `Pages` watched to its end.
- [x] Open the address the job `deploy` printed and confirm the new content. Never use a derived address.
- [x] (skipped: Eintrag unverändert: gleiche Bausteine, Klassen und Zusammenfassung) The app is listed and its entry changes (school years, summary): load skill `lernapps-listing` and write the
      changed entry. Else skip this task.
- [x] Fill the retrospective.
- [x] (skipped: Auftrag: Push nur auf runde-2, nie auf main; der Plan liegt auf runde-2) Commit this plan on `main` and push it. A push of only `.vibe/` publishes nothing.
- [x] (skipped: entry unchanged) The entry changed: open the pull request to the catalog as skill `lernapps-listing` says, without asking first,
      and see it to "bestanden". Else skip this task: `npx --no -- lernapps plan skip "entry unchanged"`.
- [x] **Checkpoint:** list. Tell the creator the result: the pull request and its result, or, when the entry did not
      change, that the catalog takes over the app by itself. Tick it with their reply.
      Creator: PR #4 gemergt, live geprüft, Issue #2 geschlossen; Retrospektive auf runde-2, der Orchestrator bringt sie nach main (Orchestrator)
- [x] (skipped: Plan liegt auf runde-2; der Orchestrator bringt ihn nach main) If the plan changed since its last push, commit it on `main` and push again.

## Retrospective

<!-- At the end of Commit. Facts, short, no names. Read by review and evals. -->

### Phases reached

commit; Recherche, Plan, Musterseite und Veröffentlichen bestätigt (Orchestrator für den Owner); PR #4 vom Orchestrator zusammengeführt, `Pages` grün, neue Inhalte unter http://lernapps.net/physik-energie/ bestätigt.

### Creator turns after the plan

Orchestrator-Nachrichten nach der Bestätigung: 11 Nachträge zu gemeinsamen Regeln (Falle lehrt die Seite, mehrere naive Löser, 30-%-Regel und ihre Präzisierung, Rückmeldung verrät nichts, Abschnittstitel, Zahlenfelder, Zuordnung bei 360 px, gesperrte Eingabe, Screenreader), 2 Fortsetzungen nach dem Nutzungslimit, Antwort zur Musterseite (Starthöhe nur an der Skala, Kran ungleich), Fachprüfung Kapitel 2 bis 6 vor dem Merge, Merge.

### Where I had to guess

- Übungs-IDs blieben, auch wo Art und Inhalt wechselten (`hand-misst` ist jetzt die Strichwert-Aufgabe).
- Auswahl mit drei Antworten wurde Teile-Auswahl (Rennen, Motoren, Teilchen) oder Zuordnung aus drei Szenen.
- Nach „Prüfen“ laufen nur noch Animationen, die die Lösung nicht zeigen (nur das Rennen).
- Die Fachprüfung lief als Sub-Agent zuerst nur auf der Musterseite (Sparvorgabe), die der Kapitel 2 bis 6 auf Nachfrage vor dem Merge.
- Plan-Task „Commit this plan on `main`“: Der Auftrag erlaubt Pushes nur auf `runde-2`; der Plan liegt dort.
- Den Subject-Check der Musterseite habe ich mit `plan skip` statt `done` abgehakt, obwohl er lief (Bericht in `.vibe/laientest.md`).
