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
| Pfeile ziehen, Bilanz | `EnergieflussAufgabe` art `bilanz` | Gerät, Maßstab, Eingang und Nutzen | Gerät und Werte aus `src/data/geraete.yaml` |
| Fehler im Diagramm | `EnergieflussAufgabe` art `fehler` | Kette mit vier Pfeilen | welcher Pfeil nicht stimmt |
| Wirkungsgrad | `EnergieflussAufgabe` art `wirkungsgrad`, `vergleich` | Pfeile mit Zahlen | Geräte |
| Vorhersage an der Bahn | `BahnAufgabe` art `masse`, `tempo`, `waerme`, `hoehe`, `pendel` | Bahn aus `Energie.ts` | Höhe, Masse, Reibung |
| Teilchenfenster | `TeilchenAufgabe` art `temperatur`, `energie`, `ausgleich` | Fenster, Thermometer | Zahl und Tempo der Teilchen |
| Tagesmix | `MixAufgabe` art `deckung`, `speicher`, `kriterium` | Gemeinde, Anlagen | gewürfelter Tag (Wind, Sonne, Bedarf) |
| Rechnen mit Einheit | `generated` | Formel, Einheit | Werte aus nahen Bereichen, `mistakes` |
| Fehlvorstellung | `single-choice`, `true-false`, `matching` | Frage der Stufe | Optionen mit `info` |

## Figures

- Alle Figuren sind Komponenten aus `src/components/` (SVG mit den Farbvariablen des Explainers, keine eigenen Farben;
  Bedeutung durch Form, Strich, Beschriftung und Muster). Ohne JavaScript stehen `nojs` und `describe`.
- Rechenkern `src/components/Energie.ts`: Bahn (Höhe, Reibung, feste Zeitschritte), Bilanz, Teilchen, Tagesmix, Zufall je
  Seed. Anzeige und Prüfung rechnen mit demselben Code.
- Anzeigekomponenten: `Energiefluss`, `Bahn`, `Teilchenfenster`, `GemeindeMix`. Aufgabenkomponenten (senden `answer`):
  `EnergieflussAufgabe`, `BahnAufgabe`, `TeilchenAufgabe`, `MixAufgabe`.
- Echtzeit: Animationen laufen mit der Uhr (`performance.now()`), nie schneller als die Wirklichkeit; sie bleiben stehen,
  bis die Lernenden weitergehen; bei `prefers-reduced-motion` steht das Standbild. Test: `Energie.test.ts`.
- Die Werte einer Aufgabe mit Zeichnung stehen in der Zeichnung (Skala, Zahlen an den Pfeilen), nicht im Aufgabentext.
- Jede Komponente bleibt unter 20 kB gzip.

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
