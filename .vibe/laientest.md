# Laientest und Fachprüfung

Prüfer sind frische Sub-Agenten, die die App nicht geschrieben haben und ihren Code nicht lesen. Der Laie kennt die Voraussetzungen der Karte und den Alltag. Er löst zuerst nur den Abschnitt „Übung“ (je Zufallsübung die Aufgaben Nr. 1 bis 5), danach liest er die Seite. Gemessen wird bei 360 px. Es lief immer nur ein Sub-Agent zugleich. Rohberichte: `/tmp/energie-check/laie-1.md`, `laie-A.md`, `laie-B.md`, `laie-C.md`, `fach-1.md`, `fach-A.md`, `fach-B.md` (nicht im Repo).

Grenze der Methode: Ein Sub-Agent kann Wissen nicht vergessen. Er löst Aufgaben, die ein Schüler mit Alltagswissen und Physik der Karten-Voraussetzungen lösen könnte, oft durch Nachdenken. Als Fund zählt hier eine Übung, die er ohne die Seite richtig löste, und der Grund.

## Runde 1: Musterseite `wandlung/energieerhaltung`

Funde: Die Aufgaben „Pfeil ergänzen“, „Wärme-Bilanz“ und „Fehler suchen“ waren alle ohne die Seite lösbar, weil der Aufgabentext die Regel „hinein gleich heraus“ selbst nannte. Pfeilstreifen waren bei 360 px schwer zu zählen. Wörter „Bilanz“, „Joule“, „E“, „abgeschlossenes System“ nicht erklärt. Die Lösung 9 Kästchen stand vor der Übung im Text. Fachprüfung: Windkraft-Kette („Wärme 8“ im Rotor) falsch (Betz), Schall als Energiepfeil unrealistisch, Wirkungsgrade der Beispiele zu hoch, Quelle fehlte, Übung „Wagen rollt aus“ mehrdeutig, Option „gespeichert“ nur im Dauerbetrieb falsch.

Behoben: Aufgabentexte nennen die Regel nicht mehr; Zahl der Kästchen steht an jedem Pfeil (nur bei Aufgaben mit Zeichnung); Bilanz-Satz erklärt; „abgeschlossenes System“ und „Dauerbetrieb/Speicher“ im Text; Windkraft-Kette und Schall entfernt, Geräte mit Lage- und Bewegungsenergie als Ausgang (Pumpe, Aufzug, Kran); Wirkungsgrade der Ketten neu und gerundet; Übung „Wagen“ als Auswahl mit Fehlvorstellungen; neue Übung „Ladegerät“; Zahlen sind als gerundete Beispielwerte gekennzeichnet; die Kette „Kernkraftwerk“ ist aus den allgemeinen Aufgaben entfernt.

## Runde 2: Kapitel 1 und 2 (sechs Seiten)

Ohne die Seite gelöst (Alltagswissen): `form-erkennen`, `kerze`, `umwandlung-erkennen`, `weg-erkennen`, `bremsen`, `ladegeraet`. Geraten oder nur mit dem Tipp lösbar (gut, die Seite wird gebraucht): `wh-in-kj`, `kwh-in-mj`, `kaelte`, `form-gleich`, `viel-joule-schnell`, `bahn-wahl` Nr. 4 und 8. Alltagswissen führte in die Irre (gut): `bahn-wahl` Nr. 5, `beim-rollen`, `taschenlampe`, `doppelt-so-schnell`. Darstellung: Karten-Bild lief in die Nachbarkarte, das Lizenzetikett deckte Text ab; Energiefluss-Bilder ohne Legende zu den Streifen; „Kästen“ hatten zwei Bedeutungen; ungeübte Formen „Spannenergie“ und „Kernenergie“ als Antworten.

Behoben: Bild höher, Zeilen kürzer, Karten statt Kästen; Streifen und grauer Wärmepfeil auf Seite „Energie und Joule“ erklärt, in der Umwandlungskette ohne Streifen und ohne Wärmepfeil; Antwortformen auf die sechs bekannten beschränkt; Reihenfolge-Aufgabe der Energien in gemischten Einheiten (Tabelle verrät sie nicht mehr); Mistakes für Wh und kWh; Bahn zeigt die Energie des Wagens in kJ, der Text nennt „doppelte Masse, doppelte Energie“, die Aufgaben „Wagen vergleichen“ brauchen diese Regel; Rückmeldungen nennen die Lösung nicht mehr; Wortlaut der Aufgaben („Ein Elektromotor wandelt …“).

Bewusst gelassen: `form-erkennen` Nr. 1 und `kerze` sind aus Alltag lösbar. Der Baustein „Energieformen unterscheiden und Beispiele nennen“ ist selbst das Erkennen an Alltagsszenen. Die Aufgaben prüfen daneben Fehlvorstellungen („Kälte“, „Batterie hat Strom“). Der Assistent-Bereich ragt 7 px über den Rand: Laufzeit des Explainers, nicht der App.

## Runde 3: Kapitel 3 und 4 (acht Seiten)

Ohne die Seite gelöst: `thermometer-lesen`, `temperatur-unterschied`, `richtig-messen`, `hand-misst`, `weg-der-waerme`, `pendel-hoehe` (Vermutung), `lageenergie-wagen` und `hoehe-aus-energie` (mit der geratenen Formel „Gewichtskraft mal Höhe“, die der Baustein `lageenergie-berechnen` aus `gewichtskraft-berechnen` herleitet), `bilanz-pfeil`, `bilanz-negativ`. Geraten und falsch (gut): alle Aufgaben zu Bewegungsenergie und Wärmebilanz, `temperatur-oder-energie`, `endtemperatur`.

Behoben: Tabelle mit zwei Spalten (war bei 360 px abgeschnitten); kurze Texte in den Zuordnungen; Seite „Thermische Energie“ nennt die Formel der Mischtemperatur, B hat 20 °C, Modellzeit erklärt; Wurzel erklärt; Rückmeldung zu „beide gleich“ trifft den Fehler; Pendel-Seite erklärt „halber Schwung“ und die Proportionalität von Lageenergie und Höhe; Thermometer schmaler und ohne „Temperatur A“; Rückmeldungen zu Wurzel vergessen, Prozent statt Höhe, kJ statt J.

Bewusst gelassen: `thermometer-lesen` (Baustein ist das Ablesen: `temperatur`, 5-6; der Messbereich und die Skala wechseln, die Aufgabe prüft das Ablesen selbst) und `temperatur-unterschied` (Rechnen mit Minusgraden; Alltag, aber Übung des Ablesens an der Skala). `lageenergie-wagen`: der Baustein ist Einsetzen, die Aufgaben prüfen daneben Fehler in einer Auswertung (`lageenergie-fehler`), Vergleich ohne Rechnung und Umkehraufgabe.

## Runde 4: Kapitel 5 und 6 (sieben Seiten)

Ohne die Seite gelöst: `watt-zuordnen`, `leistungen-ordnen`, `watt-insgesamt`, `leistung-verdoppelt`, `kette-form`, `kette-gesamt` und `aufnahme-aus-nutz` (Mathematik der Klasse 9), `quelle-einordnen`, `regenerativ-*`, `speicher-form`, `speicher-rest`, `urteil-begruenden`, `bester-mix`. Geraten oder probiert: `pfeil-watt`, `watt-bedeutung`, `ziele-erfuellen`, `speicher-groesse`.

Behoben: Wirkungsgrad-Seite zeigt beide Lampen; `kette-gesamt` sagt, dass die Pfeilbreite nicht maßstäblich ist; Seite „Leistung berechnen“ nennt P, E, t, g = 10 N/kg und Beispiele für alle drei Formeln; Kriterien im Text stimmen mit der Tabelle überein; `weggeworfen` erklärt; Speicher-Seite hat einen Tag, an dem die Frage eine Antwort hat; Rückmeldung zum Speicher nennt die Lücke nicht mehr; Tabellen mit zwei Spalten; Legende überlappt nicht; Gaswirkungsgrad in Tabelle und Bild gleich; `ziele-gegensatz` sagt „alle zutreffenden“; Speicher-Aufgaben wechseln Wind- und Sonnengröße.

Bewusst gelassen: `ziele-erfuellen` ist ein Modell, das man durch Probieren löst; die Seite liefert die Kriterien, nicht die Lösung. Der Baustein verlangt ein Urteil, das mehr als ein Ergebnis zulässt: Die Prüfung fragt nach einer Eigenschaft (alle Ziele erfüllt), mehrere Mixe sind richtig. `quelle-einordnen` ist Alltagswissen für die meisten Einträge; der Baustein „Beispiele nennen“ ist es auch, die Speicher-Einträge brauchen die Seite.

## Fachprüfung (zwei Durchgänge: Kapitel 1 bis 3 und 4 bis 6, je nach der Prüfliste des Auftrags)

Rechenfehler: keine, in beiden Durchgängen alle Varianten der Zufallsübungen nachgerechnet. Wirkungsgrad nirgends über 1. Kernkraft nur als Umwandlungskette, Wärmestrahlung nur qualitativ, Kriterien im Kapitel „Energie für alle“ offen, keine Note.

Funde und Behebung:

- „hauptsächlich“ in der Umwandlungsübung war bei Lampe, Lautsprecher und Solarzelle falsch (Wärme überwiegt). Die Frage heißt jetzt „soll als Nutzenergie herauskommen“.
- Die Kette im Einstieg und die Übung „Form fehlt“ hatten gleich breite Pfeile ohne Wärme, im Widerspruch zur Bilanzregel. Der Text sagt jetzt, dass die Wärme hier weggelassen ist und auf der Seite „Energieerhaltung“ dazukommt; der Alt-Text nennt keine Kästchenzahlen mehr.
- „Mehr thermische Energie?“ galt nur mit Kelvin. Die Aufgaben sind jetzt so gewählt, dass Rechnen mit °C und mit Kelvin dieselbe Lösung geben (ein Test prüft es).
- „Strom ist elektrische Energie“, „kalter Körper hat wenig thermische Energie“, „nicht mehr nutzbar“ (jetzt „kaum noch nutzbar“), „Teilchen bleiben, wo sie sind“, Uran „in Millionen Jahren entstanden“, „Wärmepumpe“ als Distraktor (jetzt „Wärmespeicherung“), „Verlust“ ohne Erklärung in Rückmeldungen: Texte berichtigt.
- Lampenwerte: Glühlampe 4 W Licht von 60 W (7 %), LED 3 W von 9 W (33 %), nach TRILUX und enviam; Kette der Wasser- und Windkraft: Wind mit Luftstrom als Bezug erklärt. Die Beispielwerte in der Bilanz-Übung sind als erfunden gekennzeichnet (Bewegungsenergie von Kran und Aufzug ist in Wirklichkeit viel kleiner).
- Gemeinde-Modell: Annahmen stehen jetzt auf der Seite (3 MW je Windrad, 0,4 t CO2 je MWh nach Umweltbundesamt, 0,5 ha je Windrad, 1,2 ha je MW Solar, Speicher 0,9). Die Ziel-Aufgaben haben jetzt mehrere voneinander verschiedene Lösungen, nicht nur den Maximalausbau.
- Rückmeldungen, die die Lösung nannten (`kerze`, `erzeugen`, `billard`, `ladegeraet`, `speicher-groesse`): gekürzt.

Anteil der Übungen über das Wiederholen hinaus (Einschätzung der Fachprüfer): 19 bis 20 von 47 (Kapitel 1 bis 3), 26 von 47 (Kapitel 4 bis 6).

Bewusst gelassen:

- Kein Urteil in freien Worten: Der Baustein „vergleichen und bewerten“ wird mit `ziele-erfuellen` (mehrere Mixe), `ziele-gegensatz`, `urteil-begruenden` und `bester-mix` geübt. Eine freie Antwort bräuchte eine `open-task` und damit ein `scope` für jede Seite (Tutor); das ist für die erste Version zu viel.
- Reine Einsetz- und Zuordnungsübungen (`lageenergie-wagen`, `pfeil-watt`, `kraftwerk-quelle`): Die Bausteine sind Einsetzen und Zuordnen; die Seiten prüfen daneben Fehler, Vergleiche und Umkehraufgaben.
- Generator mit 89 % im Gaskraftwerk-Bild: Das Raster hat 16 Kästchen; der Gesamtwert (50 %) stimmt.
- Kleine Pools der Zufallsaufgaben (9 bis 16 verschiedene bei `kette-gesamt`, `waerme-am-fuss`, `bewegungsenergie-auto`).

# Runde 2 (Issue #2, Epic lernapps/apps#376)

Prüfer wie in Runde 1: frische Sub-Agenten ohne Kenntnis des Codes und der Lösungen. Der Laie bekommt Adresse, Klassenstufe und die Brief-Vorlage des Skills `lernapps-learner-check`; er löst zuerst die Übung ohne die Seite. Der Fachprüfer bekommt die Vorlage `subject.md`. Rohberichte im Scratchpad der Sitzung (nicht im Repo).

## Musterseite `formen/lageenergie-bewegungsenergie`, erster Durchgang

Laie, ohne die Seite gelöst: „Wagen vergleichen“ mit der Regel „wer höher startet, gewinnt“ (jede Aufgabe mit verschiedenen Höhen), „Von welchen Größen hängt die Lageenergie ab?“. Weitere Funde: Am Ende der Fahrt „bleibt er stehen“, der Zeiger zeigt aber 14,2 m/s; der Balken zeigt nur Anteile und beweist nichts; keine Zahl für die Bewegungsenergie; Tacho bis 30 bei höchstens 20 m/s; „Kapitel 4“ nicht auffindbar; „Masse mal Höhe“ nie gesagt, aber verlangt; „Ort“ statt „Höhe“; die Rennen zeigten das Tempo, gefragt war die Energie.

Fachprüfung: 14,2 statt 14,1 m/s aus 10 m (Fehler der Zeitschritte); g = 10 N/kg nicht genannt; Bezugshöhe fehlt; Wagen-Aufgaben Nr. 6 und 10 trivial (A in Masse und Höhe größer); drei von vier Übungen reine Wiederholung (25 % darüber hinaus); Distraktor „Bewegungsenergie unten null“ ist keine Fehlvorstellung der Stufe.

Behoben:
- Die Bahn zeigt Wärme nur mit Reibung (Befund des Owners); mit Energieanzeige stehen Lage- und Bewegungsenergie in kJ in der Legende, darunter „Energie des Wagens zusammen … (gerechnet mit g = 10 N/kg)“; Tacho bis 20 m/s.
- Die Bahn rechnet das Tempo aus der Energie: 14,1 m/s aus 10 m (Test in `Energie.test.ts`).
- Text: Geschichte zur Einführung, Höhe über dem tiefsten Punkt, Ende der Fahrt erklärt, „Masse mal Höhe“ mit Beispiel, Verweis auf Kapitel 4 entfernt.
- `wagen-vergleichen`: drei Wagen, für B und C je „mehr / gleich viel / weniger als A“ (Bewegungsenergie unten). Wagen B und C haben nie zugleich mehr Masse und mehr Höhe; zwei naive Löser („schwerer gewinnt“, „höher gewinnt“) liegen je auf mindestens 70 % der Seeds falsch, keine Antwort trifft bei mehr als 30 %.
- `lageenergie-abhaengig`: Kran-Vergleich (500 kg auf 4 m gegen 250 kg auf 8 m) statt Abfrage; `beim-rollen`: Distraktor „Energie wird verbraucht“; `doppelt-so-schnell`: Zahl (Wievielmal so viel Bewegungsenergie aus 20 m wie aus 5 m?) statt richtig/falsch.

## Musterseite, zweiter Durchgang (frischer Laie)

Ohne die Seite: alle acht Antworten falsch (Rennen Nr. 1 bis 5, Kran, Wagen rollt, 5 m gegen 20 m). Ohne die Seite lösbar bleiben einzelne Zeilen des Rennens, wenn Masse oder Höhe gleich sind („schwerer, gleiche Höhe: mehr“); das ist gewollt, die Zeile „gleich viel“ und die Gegenläufer brauchen Masse mal Höhe, und die Aufgabe zählt nur mit beiden Zeilen. Kran: aus dem Zahlenmuster (halb und doppelt) erratbar; er bleibt als Übung zum Satz „Masse mal Höhe“ der Seite (Begründung: Baustein „erklären, wovon Lageenergie abhängt“, die Distraktoren sind die Fehlvorstellungen „nur die Masse“, „nur die Höhe“, „ruhend keine Energie“). „Wagen rollt“: Option 1 und 2 sind Alltag bzw. frühere Energieerhaltung; die Übung prüft die Fehlvorstellungen „schwerer ist schneller“ und „Energie wird verbraucht“ (der Laie wählte die erste).

Behoben: Rennbahnen ohne Balken sind niedriger (kein leerer Raum); Rückmeldungen beim Kran nennen nicht mehr „halb“ und „doppelt“ und keine Einheit „kg · m“; Rückmeldungen verweisen nicht mehr auf ein Bild außerhalb der Übung; „Unter dem Bild steht die Energie zusammen“; „ohne Reibung, nichts bremst ihn“; „g = 10 N/kg“ aus der Bildunterschrift entfernt (auf dieser Seite nicht gebraucht); Verweis auf den Abschnitt „Ausprobieren“ mit seinem Titel.

Bewusst gelassen: „Prüfen“ ist nach dem Prüfen grau, bis man die Antwort ändert (Laufzeit des Explainers). Die Lösung des Rennens nennt die Vergleiche ohne Zahlen; „Lösung zeigen“ kommt vom Explainer.

## Kapitel 3 (temperatur, thermische-energie, waermetransport, energieentwertung)

Ohne die Seite gelöst: „Thermometer ablesen“ Nr. 1 bis 3, `messbereich`, `temperatur-unterschied` Nr. 1 bis 3, die feste Zuordnung `weg-zuordnen` (Löffel, Heizung, Sonne), `entwertung-verlust`. In `weg-der-waerme` je 2 von 3 Szenen richtig (nie alle drei). Ohne die Seite falsch: Strichwert (`hand-misst`), Endtemperatur (Mittelwert), Pendel (Anteile abgezogen), Schwimmbad und Tee, `ausgleich-gleich`, Weltraum, „verbraucht“, `temperatur-oder-energie` Nr. 1 und 2.

Behoben: Nach „Prüfen“ laufen Pendel, Tacho der Aufgabe `tempo` und Ausgleich nicht mehr ab (sie zeigten die Lösung auch nach falscher Antwort); nur das Rennen fährt. Rückmeldung bei gleicher Temperatur passt („Bei der Energie hast du dasselbe gewählt wie bei der Temperatur“). Der Ausgleich endet nach 12 s genau bei derselben Temperatur. Strichwert: die Säule steht „am k. kurzen Strich über der Zahl“, Zahlen passen zum Abstand, keine „1 Striche“. Geschichten für Pendel (Schaukel) und Wärmetransport (Löffel im Tee). Spiegel erklärt. Zuordnung `wort-verlust` ohne zwei fast gleiche rechte Seiten. Thermometer startet auf 20 °C (Regler in 5er-Schritten). Text der Entwertung ohne Wagen.

Bewusst gelassen: `thermometer-lesen`, `messbereich`, `temperatur-unterschied` (Baustein `temperatur` 5-6 ist Ablesen und Rechnen mit Minusgraden; Skala, Bereich und Werte wechseln). `entwertung-verlust` prüft die Fehlvorstellung „verschwunden“, die Seite braucht man für „entwertet“; die Zahlaufgaben der Seite brauchen sie. Die Infos aller Optionen nach falscher Antwort sind Sache des Explainers (sie erklären jede Option); Thermoskanne und Bremsen sind dadurch leichter beim zweiten Versuch.

## Kapitel 4 bis 6 (ein Laientest über neun Seiten)

Ohne die Seite falsch: Tempo am Fuß und Wärme am Fuß (beide Nummern), `rutsche-waerme`, `bilanz-negativ` (wählte den Schnellsten, D), `speicher-form` (braucht 35 % aus der Tabelle). `bilanz-pfeil` zweimal mit geratenen 4 Kästchen getroffen, Nr. 3 nicht (Zufall; keine Antwort trifft bei mehr als 30 % der Seeds).

Ohne die Seite gelöst, mit Begründung:
- `lageenergie-wagen`, `hoehe-aus-energie`, `lageenergie-fehler`, `lageenergie-vergleich`, `lageenergie-doppelt`: Der Laie kennt die Gewichtskraft (Voraussetzung der Karte) und setzt „Gewichtskraft mal Höhe“ an; das ist genau der Baustein `lageenergie-berechnen` (Einsetzen). `hoehe-aus-energie` braucht zusätzlich die Bezugshöhe, die die Seite jetzt erklärt.
- `bilanz-fehler`: folgt aus der Energieerhaltung (Kapitel 2); geprüft wird die Fehlvorstellung „Wärme kommt dazu“.
- Seite `leistung`: Die richtige Option von `watt-bedeutung` nennt W = J/s; der Rest folgt daraus. Der Baustein `leistung` ist diese Definition; `watt-zuordnen`, `leistungen-ordnen` und `watt-insgesamt` verlangen das Rechnen mit kJ, min und h, an dem die alte Fassung scheiterte.
- `einheiten-fehler`, `leistung-verdoppelt` (Verhältnisdenken), `werbung-120`, `wirkungsgrad-joule`, `besseres-geraet`, `kette-gesamt`, `aufnahme-aus-nutz`: Rechnen mit Anteilen der Klasse 9; die naiven Löser (Joule vergleichen, Verluste addieren, Abwärme als Nutzen) liegen auf mindestens 70 % falsch.
- `quelle-einordnen`, `regenerativ-immer`, `regenerativ-auswahl`, `uran-regenerativ`, `kette-form`, `kraftwerk-quelle`, `kernkraft-kette`, `wasser-gas`: Allgemeinwissen eines Laien mit LLM-Wissen; die Bausteine sind „unterscheiden und Beispiele nennen“ und „Umwandlungskette beschreiben“. Torf und Wasserstoff stehen auf der Seite.
- `speicher-kreis`, `speicher-rest`: Rechnen mit Anteilen; der naive Löser „mitteln“ liegt falsch.
- `speicher-groesse`, `ziele-erfuellen`: durch Probieren lösbar (wie Runde 1 begründet: Modell mit mehreren richtigen Mixen).
- `bester-mix`, `urteil-begruenden`: Tabelle lesen; der Gedanke „bei jedem Kriterium schlechter“ und „Kriterium, Zahl, was man in Kauf nimmt“ steht auf der Seite.

Behoben: Bahn ohne Fahrt zeigt keinen Balken mehr (Legende „Bewegung“ blieb ungenutzt: Seite `lageenergie-berechnen`, Aufgaben `tempo`, `waerme`, `pendel`); Tacho mit Strichen jede 1 m/s; Motoren-Frage widerspricht der Rückmeldung nicht mehr; `ziele-gegensatz`: „viel selbst decken“ und „wenig wegwerfen“ stehen im Spannungsverhältnis (das Modell zeigt es), neue falsche Option CO2 und Selbstdeckung.

## Gespeicherter Stand und Fachprüfung

Gespeicherter Stand: Der Explainer speichert keine Antworten von Übungen (nur Wahl des Tutors, Videos, Ergebnis der Selbsteinschätzung; diese App hat keine Selbsteinschätzung). Eine Übung, deren Art wechselt (`hand-misst`, `doppelt-so-schnell`, `leistung-verdoppelt`, `speicher-form`, `bilanz-negativ`, `watt-insgesamt`), findet also keinen alten Stand vor. Die Adresse `?<id>=<n>` gibt nur die Aufgabennummer; jede Nummer von 1 bis 67 gibt eine gültige Aufgabe (Tests je Komponente).

Fachprüfung: als Sub-Agent auf der Musterseite (oben). Für die übrigen Seiten hat der Orchestrator keine weiteren Sub-Agenten freigegeben; die neuen Zahlen sind von Hand und durch Tests geprüft: Rutschen-Messungen (C: 2000 J oben, 2025 J unten), Kran 2000 gegen 2100, Heizlüfter und Fernseher je 720 000 J, Mixe der Tabellen (C wird von A dominiert, B, A und D nicht), Speicher 0,9 · 0,9 = 0,81, Rückgaben aus der Tabelle der Seite, Torf etwa 1 mm im Jahr (Universität Oldenburg, Klimaquiz Moor, geöffnet).

## Fachprüfung Kapitel 2 bis 6 (Sub-Agent, Vorschau des Pull Requests #4)

Je Übung 7 bis 8 Aufgaben nachgerechnet, Speicher und Mix aus den Diagrammdaten simuliert: keine falsche Lösung, keine physikalisch falsche Option oder Rückmeldung. Richtwerte geprüft an Wikipedia (Kraftwerk, Wirkungsgrad, Pumpspeicherkraftwerk, Lithium-Ionen-Akkumulator, Power-to-Gas) und Umweltbundesamt (CO2 je kWh Strom 2022 bis 2024: 433, 386, 363 g): alle in Ordnung, 0,4 t/MWh eher hoch, als Rundung vertretbar.

Funde und Behebung:
- `thermometer-lesen`: Die Säule endete zwischen zwei Strichen. Jetzt endet sie immer auf einem kurzen Strich ohne Zahl (Striche alle 2 bzw. 5 Grad).
- Gemeinde-Modell: Wetterstufe „windstill“ lieferte noch Wind; heißt jetzt „schwach“. Die Seite nennt jetzt auch das CO2 für Bau und Betrieb der Anlagen (Wind 0,02 t, Solar 0,05 t je MWh), sodass die Tabelle nachrechenbar ist.
- Zuordnung `geraet-umwandlung` und Datensatz: „Wasserturbine, Lage zu Bewegung“ widersprach der Reihenfolge-Aufgabe; jetzt „herabstürzendes Wasser am Stausee“.
- `weg-erkennen`: „Luftpumpe wird warm“ war zweideutig (verdichtete Luft); jetzt „Du drückst den Kolben einer Luftpumpe hinein“.
- `quelle-einordnen`: „Batterie im Rauchmelder“ (meist Einwegbatterie) ersetzt durch „Akku einer Bohrmaschine“.
- Wärmetransport: Glas lässt die Strahlung der Sonne durch, nicht jede Wärmestrahlung; Text berichtigt.

Bewusst gelassen: Glühlampe 4 W Licht von 60 W (7 %); der Prüfer nennt 3 bis 5 % (Wikipedia „Wirkungsgrad“), Runde 1 stützte 4 W auf TRILUX und enviam. Die Quellen streuen; der Text sagt „etwa“, und die Aufgaben rechnen mit den Kästchen des Bildes.
