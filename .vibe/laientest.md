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

## Fachprüfung

Läuft (zwei Durchgänge, Kapitel 1 bis 3 und 4 bis 6). Ergebnis siehe unten, sobald die Berichte vorliegen.
