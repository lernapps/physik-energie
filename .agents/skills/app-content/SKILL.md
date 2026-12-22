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
- Runde 2 (gemeinsame Regeln aller Physik-Apps): Jede Aufgabenkomponente exportiert `naiveLoeser(task)` mit zwei
  Alltagsregeln; jede liegt einzeln auf mindestens 70 % der Seeds 1 bis 67 falsch. Keine feste Antwort und nicht „die
  größte Zahl“ trifft bei mehr als 30 % (Tests in `test/naiv.test.ts` und je Komponente). Jeder Vorrat hat mindestens 67
  verschiedene Aufgaben, wo der Generator mehr hergibt.
- Auswahl mit nur drei Antworten gibt es nicht mehr: Sie wird eine Auswahl aus Teilen (je Wagen, je Motor, Temperatur und
  Energie getrennt: `eingabe: "teile"`) oder eine Zuordnung von drei Szenen mit verschiedenen Antworten (`compare: pairs`,
  drei einzelne `pick: 1` mit `where`).
- Jede Falle lehrt die Seite vorher (Heizkörper und Kerze, Sonne hinter Glas, Torf, Höchstleistung in MW, Bezugshöhe,
  Rückgabe eines Speichers, gestrichener Mix). Fehlt der Gedanke, kommt ein kurzer Satz auf die Seite.
- Rückmeldungen nennen den Gedanken der Seite, nie die Lösung, auch nicht als Gegenantwort. Abschnitte heißen mit ihrem
  Titel („Ausprobieren“), Bilder außerhalb der Übung werden nicht genannt.
- Zahlenfelder lesen „6 m/s“, „+6“, „−2“ und das Komma (`lesen` in `Energie.ts`).

| Muster | Form | Fest | Variabel |
|---|---|---|---|
| Pfeil ergänzen, Fehler im Diagramm | `EnergieflussAufgabe` art `bilanz`, `fehler` | Kette aus `Energie`-Daten (Kohle, Gas, Holz, Wasser, E-Auto), Kästchen an den Pfeilen | Kette, Maßstab (kJ, MJ), welcher Pfeil fehlt oder falsch ist |
| Form in der Kette, Wirkungsgrad | `EnergieflussAufgabe` art `kette` (22 Ketten, auch Eingang verdeckt), `vergleich` (drei Motoren, Teile), `gesamt` (auch rückwärts) | Pfeile mit Kästchen (Breite = Energie) oder nur Formen (`schematisch`) | Geräte, Kästchengröße |
| Bilanz mit Rechnung | `EnergieflussAufgabe` art `rechnen` | Pfeil Bewegung verdeckt, Masse am Kasten, Tempo am Pfeil | Rutsche, Achterbahn, Halfpipe; Masse, Tempo, Kästchengröße |
| Vorhersage an der Bahn | `BahnAufgabe` art `masse` (drei Wagen, Teile), `tempo`, `waerme`, `pendel` (2 bis 3 halbe Schwünge) | Bahn und Pendel aus `Energie.ts`, Zahlen in der Zeichnung (Titel, Skala, Zeiger) | Höhe, Masse, Reibung, Zahl der Schwünge |
| Teilchenfenster, Thermometer | `TeilchenAufgabe` art `ablesen`, `vergleich` (Temperatur und Energie als Teile), `ausgleich` | Fenster, Thermometer mit Skala | Zahl und Temperatur der Körper, Messbereich |
| Tagesmix einstellen | `MixAufgabe` art `kriterium`, `speicher` | Gemeinde, Anlagen (`Gemeinde.ts`) | gewürfelter Tag, Ziele; mehrere Mixe sind richtig |
| Rechnen mit Einheit | `generated` | Formel, Einheit | Werte aus nahen Bereichen, `mistakes`; Datendateien in `src/data/` |
| Zuordnen aus Daten | `generated` mit drei Datensätzen und `compare: pairs` | Frage, Kategorien | Datensatz (`formen-szenen`, `umwandlungen`, `uebertragungen`, `waermewege`, `energiequellen`); Werte aus einer Tabelle der Seite (`speicher`) |
| Fehlvorstellung | `single-choice`, `multiple-choice`, `true-false`, `matching`, `ordering` | Frage der Stufe | Optionen mit `info` |

## Figures

- Alle Figuren sind Komponenten aus `src/components/` (SVG mit den Farbvariablen des Explainers, keine eigenen Farben;
  Bedeutung durch Form, Strich, Beschriftung und Muster). Ohne JavaScript stehen `nojs` und `describe`.
- Rechenkerne in `src/components/`: `Energie.ts` (Zufall je Seed, Energien, Bahn und Pendel mit festem Zeitschritt, Bilanz der
  Pfeile), `Teilchen.ts` (Teilchen, Temperatur, Ausgleich), `Gemeinde.ts` (Tag, Wetter, Mix, Speicher, Kriterien). Anzeige und
  Prüfung rechnen mit demselben Code.
- Anzeigekomponenten (mit `nojs`): `Energiefluss` (Pfeile mit Breite in Kästchen, Regler, `schematisch` für Ketten ohne Breite, `verdeckt` für einen Pfeil mit „?“),
  `Bahn` (Wagen auf Achterbahn oder Pendel, Höhenskala, Energiebalken, Tacho mit Zeiger), `Teilchenfenster` (Fenster mit Teilchen
  und Thermometern, Berühren und Ausgleich in Echtzeit, einzelnes Thermometer), `GemeindeMix` (Tag mit Wetter, Säulen je Stunde,
  Regler, Tabelle der Kriterien ohne Punkte, `ohneSpeicher` auf der Seite energiequellen). Aufgabenkomponenten (senden `answer`): `EnergieflussAufgabe`, `BahnAufgabe`,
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
| Bahn | Regler „Starthöhe: … m“, „Masse: … kg“, „Reibung: keine/klein/mittel/groß“; Knopf „Los“, „Noch einmal“; Fahrt in Echtzeit, am Ende der Strecke hält das Bild an | Lageenergie, Bewegungsenergie, Wärme (nur mit Reibung), Tempo, Starthöhe | Skala „m“ über dem tiefsten Punkt (Striche alle 5 m), beim Pendel „cm“; Balken und Legende „Lage“, „Bewegung“, mit Reibung „Wärme“; mit `energieZeigen` die Werte in kJ in der Legende und „Energie des Wagens zusammen … kJ“; Tacho „Tempo in m/s“ mit Zeiger | formen/lageenergie-bewegungsenergie (Achterbahnwagen) |
| BahnAufgabe | `masse`: je Wagen B und C eine Auswahl „mehr als A / gleich viel wie A / weniger als A“; sonst Zahlenfeld „Deine Antwort in …“; nach „Prüfen“ fahren die Bahnen in Echtzeit | wie Bahn | Titel über der Bahn: `masse` „Wagen A · 300 kg“ (Höhe an der Skala); `tempo`, `waerme` mit Masse und Starthöhe; `pendel` mit Starthöhe und Anteil Wärme je halbem Schwung | formen/lageenergie-bewegungsenergie (Rennen) |
| Energiefluss | Regler „Pfeil „Wärme“ aus …“ (nur wo `stellbar`), sonst nur ansehen | Kasten, Pfeil, Breite, Kästchen, Wärme (grauer, gestrichelter Pfeil nach rechts), Energieform am Pfeil | „1 Kästchen = … J/kJ/MJ/W“ unten links; am Pfeil Form und Wert oder Kästchen; `schematisch` ohne Kästchen und Maßstab; verdeckter Pfeil: gestrichelter Umriss mit „?“ | formen/energie-und-joule (Energie fließt wie Wasser in Rohren) |
| EnergieflussAufgabe | Regler „… Breite in Kästchen einstellen“ (`bilanz`, `rechnen`), Auswahl (`fehler`, `kette`), Auswahl je Motor B und C „besser als A / gleich gut wie A / schlechter als A“ (`vergleich`), Zahlenfeld (`wirkungsgrad`, `gesamt`) | wie Energiefluss, Wirkungsgrad | Titel über dem Bild: Name der Kette, „Motor A“, „Die ganze Kette: … %“; bei `rechnen` Masse am Kasten, Tempo am verdeckten Pfeil | wandlung/energieumwandlung (abgedecktes Schild) |
| Teilchenfenster | Regler „Temperatur: … °C“ (Thermometer), „Temperatur A“, „Teilchen in B“; Knopf „Fenster zusammenschieben“; Ausgleich in Echtzeit | Teilchen, Temperatur, thermische Energie, Modellzeit | Thermometer mit Skala in °C (Zahlen an langen Strichen); „Fenster A/B“ oder Titel, „… Teilchen“ darunter; „Modellzeit … s“ | waerme/temperatur (Glasröhrchen statt Hand); Kontakt: waerme/thermische-energie (Mikroskop) |
| TeilchenAufgabe | Zahlenfeld (`ablesen`, `ausgleich`); `vergleich`: zwei Auswahlen „Die höhere Temperatur hat …“ und „Mehr thermische Energie hat …“ (Körper A / Körper B / Beide gleich); nach „Prüfen“ läuft der Ausgleich | wie Teilchenfenster | wie Teilchenfenster | waerme/temperatur (wechselnde Thermometer) |
| GemeindeMix | Regler „Windräder (je 3 MW)“, „Solaranlagen: … MW“, „Speicher: … MWh“ (nicht mit `ohneSpeicher`, nur Speicher mit `festWindSolar`); Knopf „Anderen Tag würfeln“ | Leistung in MW, Bedarf, Zukauf aus dem Netz, Speicher, Höchstleistung, Kriterien | „Tag …: Wind …, Sonne …, mittlerer Bedarf … MW“; Achsen „MW“, „Uhrzeit“; Legende „Wind“, „Sonne“, „Speicher“ (nicht mit `ohneSpeicher`), „Zukauf aus dem Netz“, „Bedarf“; Tabelle „Kriterien dieses Mixes an diesem Tag“ | versorgung/energiequellen (Gemeinde will eigenen Strom), ohne Speicher |
| MixAufgabe | Regler wie GemeindeMix (bei `speicher` nur der Speicher); „Prüfen“; mehrere Mixe sind richtig | wie GemeindeMix | wie GemeindeMix, Ziele als Text unter dem Bild | versorgung/energiespeicherung (Speicher planen) |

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
- Runde 2 (Laientests in `.vibe/laientest.md`): Eine Animation nach „Prüfen“ darf die Lösung nicht zeigen, auch nicht
  nach falscher Antwort (Tacho, Pendelhöhe, Ausgleich laufen darum nicht mehr ab; nur das Rennen ohne Zahlen fährt).
  Ein Balken, der sich ohne Fahrt nie ändert, zeigt nichts und fehlt. Wärme steht in der Bahn nur mit Reibung (Befund
  des Owners). Werte, die eine Skala zeigt, stehen nicht noch im Titel. Zahlen, die nur eine Tabelle der Seite nennt
  (Rückgabe der Speicher), machen eine Aufgabe von der Seite abhängig.
