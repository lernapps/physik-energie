---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

Explainer „Energie wandeln und nutzen" (Physik, Strang `physik/energie`), Issue lernapps/apps#364, Epic #376. Deutsch,
ein Sprachbaum. Erste Version: alle 20 Bausteine der Karte, sechs Kapitel, eine Sammel-Wiederholung.

## Curriculum

- Deutschland, Sekundarstufe I, Klassen 9 und 10 (`temperatur` 5-6 und `thermische-energie` 7-8 stehen in Kapitel 3,
  weil die Abwärme das Ende jedes Energieflussdiagramms ist). Die Karte `https://lernapps.net/apps/map/physik.json` gibt
  Stufe und Reihenfolge; `map/physik.yaml` nennt KMK, HE, BY, NW je Baustein. Ein Lehrplan wird nicht gebraucht.
- Rechnen mit g = 10 N/kg (gerundet). Jede Seite, die rechnet, sagt das.

## Competencies

Eine Seite je Baustein, Ordner = Kapitel, Seiten-ID = Baustein-ID außer wo vermerkt. Reihenfolge in `src/app.yaml`:
formen, wandlung, waerme, bilanz, leistung, versorgung.

1. `formen`: energieformen, energie-und-joule, lageenergie-bewegungsenergie
2. `wandlung`: energieumwandlung, energieuebertragung, energieerhaltung
3. `waerme`: temperatur, thermische-energie, waermetransport, energieentwertung
4. `bilanz`: `wiederholung` (Recap: gewichtskraft-berechnen, geschwindigkeit-berechnen aus lernapps/physik-bewegung-kraft),
   lageenergie-berechnen, bewegungsenergie-berechnen, energiebilanz
5. `leistung`: leistung, leistung-berechnen, wirkungsgrad
6. `versorgung`: energiequellen, energiespeicherung, kraftwerksarten, nachhaltige-energieversorgung

Nicht hier (steht in anderen Apps): `gewichtskraft-berechnen`, `geschwindigkeit-berechnen`, `goldene-regel` lehrt
lernapps/physik-bewegung-kraft (hier nur Wiederholung). Wärmestrahlung nur qualitativ als dritter Weg (rechnen: #371).
Kernkraft nur als Umwandlungskette (Urteil: #373). Generator und Netz: #353. Elektrische Leistung und Stromrechnung: #345.

## Content structure

- Abschnitte `einstieg` (eine Aufgabe oder Figur zum Handeln vor der Erklärung), `erklaerung` (Text, Figur, Kasten
  „Merke"), `uebung`. Wer eine Komponente bedient, hat zusätzlich einen Abschnitt mit dem Titel „Ausprobieren".
- `uebung` hat mindestens vier Übungen verschiedener Art, vom Wiedererkennen über das Anwenden zur neuen Lage; mindestens
  eine Aufgabenkomponente oder ein `generated`-Block und eine Frage mit Optionen.
- Höchstens 350 Wörter Text, höchstens vier Textblöcke in Folge, Figur oder Übung unter den ersten vier Blöcken.
- Du-Form, kurze Sätze, Alltag der Klasse.

## Terminology

- Energieflussdiagramm: Kästen (Energieformen) und Pfeile (Umwandlung oder Übertragung); die **Breite** des Pfeils zeigt
  die Energie. Grauer, gestrichelter Pfeil nach unten: Abwärme.
- Nutzenergie, Abwärme, „entwertet" (nicht „verbraucht", nicht „verloren"). „Verlust" nur in Anführungszeichen und mit
  Erklärung: Energie geht nicht verloren, sie wird nutzlos für den Zweck des Geräts (Seite `energieentwertung`).
- Lageenergie (nicht „potenzielle"), Bewegungsenergie (nicht „kinetische"), thermische Energie, Strahlungsenergie,
  elektrische Energie, chemische Energie, Spannenergie.
- Einheit Joule (J), Kilojoule (kJ), Kilowattstunde (kWh), Watt (W = J/s). Wirkungsgrad $\eta$ als Bruch oder in %.
- Gemieden: „Energie verbrauchen", „Energie erzeugen" ohne Hinweis (die Seite sagt: Wir wandeln Energie um), „Wärme"
  für thermische Energie, wo es um den Vorgang geht (Wärme = übertragene thermische Energie).

## Exercise patterns

Harte Bedingung des Owners (Regel `exercise-needs-the-page` wie ein Fehler):

- Keine Übung, auch nicht die erste, ist aus Alltag, Titel oder absurden Optionen lösbar. Falsche Optionen und
  `mistakes` sind echte Fehlvorstellungen der Stufe („schwerer rollt schneller", „Energie wird verbraucht", „Temperatur ist
  Wärmemenge", „Wirkungsgrad über 100 %").
- Werte liegen nah beieinander, sodass Schätzen nicht entscheidet. Alle Optionen sind ähnlich lang.
- Hat eine Aufgabe eine Zeichnung, stehen die Werte nicht im Aufgabentext, sondern an Zeichnung und Skala.
- Die Rückmeldung nach falscher Antwort nennt den Fehler und den Weg, nie das Ergebnis.
- Messgeräte zeigen Zeiger und Skala, keine Digitalanzeige des gesuchten Werts.
- Zu jedem `generated`-Block gehört ein naiver Löser in `test/naiv/<kapitel>.ts` (Standardexport: Block-ID → Löser,
  Alltagsregel als Kommentar). `test/naiv.test.ts` verlangt mindestens 70 % falsche Antworten auf den Seeds 1 bis 67. Aufgabenkomponenten haben
  `naiv` in ihrer `.ts`; ihr Test verlangt dasselbe.
- Laientest: frische Sub-Agenten, die den Code nicht geschrieben haben, nur Karten-Voraussetzungen; Bericht
  `.vibe/laientest.md`.

| Muster | Form | Fest | Variabel |
|---|---|---|---|
| Pfeil ergänzen, Fehler im Diagramm | `EnergieflussAufgabe` art `bilanz`, `fehler` | Kette aus `Energie`-Daten (Kohle, Gas, Holz, Wasser, E-Auto), Kästchen an den Pfeilen | Kette, Maßstab (kJ, MJ), welcher Pfeil fehlt oder falsch ist |
| Form in der Kette, Wirkungsgrad | `EnergieflussAufgabe` art `kette`, `vergleich`, `gesamt` | Pfeile mit Kästchen (Breite = Energie) oder nur Formen (`schematisch`) | Geräte, Kästchengröße |
| Vorhersage an der Bahn | `BahnAufgabe` art `masse`, `tempo`, `waerme`, `pendel` | Bahn und Pendel aus `Energie.ts`, Zahlen in der Zeichnung (Titel, Skala, Zeiger) | Höhe, Masse, Reibung |
| Teilchenfenster, Thermometer | `TeilchenAufgabe` art `ablesen`, `vergleich`, `ausgleich` | Fenster, Thermometer mit Skala | Zahl und Temperatur der Körper, Messbereich |
| Tagesmix einstellen | `MixAufgabe` art `kriterium`, `speicher` | Gemeinde, Anlagen (`Gemeinde.ts`) | gewürfelter Tag, Ziele; mehrere Mixe sind richtig |
| Rechnen mit Einheit | `generated` | Formel, Einheit | Werte aus nahen Bereichen, `mistakes`; Datendateien in `src/data/` |
| Zuordnen aus Daten | `generated` mit `compare: choice` | Frage, Wahl der Kategorien | Datensatz (`formen-szenen`, `umwandlungen`, `uebertragungen`, `waermewege`, `energiequellen`) |
| Fehlvorstellung | `single-choice`, `multiple-choice`, `true-false`, `matching`, `ordering` | Frage der Stufe | Optionen mit `info` |

## Figures

- Alle Figuren sind Komponenten aus `src/components/` (SVG mit den Farbvariablen des Explainers, keine eigenen Farben;
  Bedeutung durch Form, Strich, Beschriftung und Muster). Ohne JavaScript stehen `nojs` und `describe`.
- Rechenkerne in `src/components/`: `Energie.ts` (Zufall je Seed, Energien, Bahn und Pendel mit festem Zeitschritt, Bilanz der
  Pfeile), `Teilchen.ts` (Teilchen, Temperatur, Ausgleich), `Gemeinde.ts` (Tag, Wetter, Mix, Speicher, Kriterien). Anzeige und
  Prüfung rechnen mit demselben Code.
- Anzeigekomponenten (mit `nojs`): `Energiefluss` (Pfeile mit Breite in Kästchen, Regler, `schematisch` für Ketten ohne Breite),
  `Bahn` (Wagen auf Achterbahn oder Pendel, Höhenskala, Energiebalken, Tacho mit Zeiger), `Teilchenfenster` (Fenster mit Teilchen
  und Thermometern, Berühren und Ausgleich in Echtzeit, einzelnes Thermometer), `GemeindeMix` (Tag mit Wetter, Säulen je Stunde,
  Regler, Tabelle der Kriterien ohne Punkte). Aufgabenkomponenten (senden `answer`): `EnergieflussAufgabe`, `BahnAufgabe`,
  `TeilchenAufgabe`, `MixAufgabe`; jede Art hat einen `naiv`-Löser, der im Test auf mindestens 70 % der Seeds 1 bis 67 falsch liegt.
- Das Bild des Teilchenfensters übertreibt den Tempounterschied (Hinweis im Kopfkommentar von `Teilchen.ts`); die Zahlen des
  Gemeinde-Modells sind gerundete Richtwerte (Windrad 3 MW, Netzstrom 0,4 t CO2 je MWh, 0,5 ha je Windrad, 1,2 ha je MWp,
  Speicher 0,9 je Richtung), kein Fahrplan.
- Echtzeit: Animationen laufen mit der Uhr (`performance.now()`), nie schneller als die Wirklichkeit; sie bleiben stehen,
  bis die Lernenden weitergehen; bei `prefers-reduced-motion` steht das Standbild. Test: `Energie.test.ts`.
- Die Werte einer Aufgabe mit Zeichnung stehen in der Zeichnung (Skala, Zahlen an den Pfeilen), nicht im Aufgabentext.
- Jede Komponente bleibt unter 20 kB gzip.

## Komponenten: Bedienung, Begriffe, Beschriftung

Jede Komponente wird auf der Seite ihres ersten Einsatzes mit einer kleinen Geschichte eingeführt („Stell dir vor …“), dann
sagt der Text, was man sieht und was man bedient. Auf späteren Seiten genügt ein Satz zu dem, was dort neu ist. Eine
Komponente zeigt nur, was ihre Seite nutzt (Regel des Owners, Runde 2): keine Legende, kein Regler, keine Größe, kein Wort,
das die Seite nicht braucht.

| Komponente | Bedienung | Begriffe | Beschriftung | Einführung |
|---|---|---|---|---|
| Bahn | Regler „Starthöhe: … m“, „Masse: … kg“, „Reibung: keine/klein/mittel/groß“; Knopf „Los“, „Noch einmal“; Fahrt in Echtzeit, am Ende der Strecke hält das Bild an | Lageenergie, Bewegungsenergie, Wärme (nur mit Reibung), Tempo, Starthöhe | Skala „m“ (Pendel „cm“) über dem tiefsten Punkt; Balken und Legende „Lage“, „Bewegung“, mit Reibung „Wärme“; mit `energieZeigen` Werte in kJ in der Legende und „Energie des Wagens zusammen … kJ (gerechnet mit g = 10 N/kg)“; Tacho „Tempo in m/s“ mit Zeiger | formen/lageenergie-bewegungsenergie (Achterbahn) |
| BahnAufgabe | Auswahl je Wagen („mehr als A / gleich viel wie A / weniger als A“) oder Zahlenfeld „Deine Antwort in …“; nach „Prüfen“ fahren die Bahnen in Echtzeit | wie Bahn | Titel über jeder Bahn: „Wagen A: … kg, Start in … m Höhe“ | formen/lageenergie-bewegungsenergie (Rennen) |

## Sources

Karte `map/physik.yaml`. Zahlenwerte (Wirkungsgrade, CO2-Faktoren) sind gerundete Richtwerte aus: Umweltbundesamt
(Emissionsbilanz erneuerbarer Energieträger; Strommix), Fraunhofer ISE (Energy-Charts), Bundesnetzagentur (SMARD). Auf der
Seite steht, woher die Zahl kommt. Keine Fremdbilder, keine Zitate.

## Adding a chapter or round

1. Baustein-ID und „Ich kann"-Satz aus `https://lernapps.net/apps/map/physik.json` nehmen; ein Baustein, den die Karte
   nicht hat, geht als Vorschlag an `lernapps/apps`.
2. Ordner `src/<kapitel>/` mit `chapter.yaml` anlegen, in `src/app.yaml` unter `chapters` eintragen.
3. Seite nach dem Muster anlegen, `competencies: [<id>]`; Vorbild: `src/wandlung/energieerhaltung.yaml`.
4. Fehlt eine Aufgabenart, `Energie.ts` und die Aufgabenkomponente erweitern, mit Test und naivem Löser.
5. Naiver Löser für jeden neuen `generated`-Block, dann `npx --no -- lernapps check`, Laientest, Commit.

## Rules learned from mistakes

- Von lernapps/physik-bewegung-kraft übernommen (Laientest Runde 3 bis 5): Ablese- und Divisionsaufgaben aus dem Alltag
  löst ein Laie ohne die Seite; Aufgaben prüfen daher Darstellung und Fehlvorstellungen. Zahlen in Aufgabentexten mit Zeichnung
  verraten den Lösungsweg. Rückmeldungen nennen nie das Ergebnis. Beschriftungen überlappen bei 360 px; Schrift mindestens 11 px.
