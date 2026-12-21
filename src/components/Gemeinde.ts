// Rechenkern des Gemeinde-Mixes: Eine Gemeinde hat an einem Tag einen Strombedarf. Windräder und Solaranlagen liefern, wie das
// Wetter es hergibt, ein Speicher gleicht aus, und was fehlt, kommt aus dem Netz. Alle Zahlen sind gerundete Richtwerte eines
// Modells, kein Fahrplan (Quellen: Umweltbundesamt, Strommix und Emissionsbilanz erneuerbarer Energieträger; Fraunhofer ISE,
// Energy-Charts). Anzeige und Prüfung rechnen mit diesem Code. Keine Bewertung: es gibt keinen Punktestand.
import { zufall } from "./Energie.ts";

/** Wind: Leistung einer Anlage in MW. */
export const WIND_MW = 3;
/** Wirkungsgrad des Speichers beim Laden und beim Entladen (zusammen 0,81). */
export const SPEICHER_ETA = 0.9;
/** CO2 des Netzstroms in t je MWh (Strommix Deutschland, gerundet). */
export const CO2_NETZ = 0.4;
/** CO2 der Anlagen über ihr Leben, in t je erzeugter MWh (gerundet). */
export const CO2_WIND = 0.02;
export const CO2_SOLAR = 0.05;
/** Fläche in ha: je Windrad (mit Zuwegung) und je MWp Solaranlage. */
export const FLAECHE_WIND = 0.5;
export const FLAECHE_SOLAR = 1.2;

export type Wind = "windstill" | "mäßig" | "stürmisch";
export type Sonne = "bedeckt" | "wolkig" | "klar";

/** Der Bedarf der Gemeinde im Tagesverlauf, Mittel 1 (Morgen- und Abendspitze). */
const FORM = [
  0.6, 0.55, 0.5, 0.5, 0.55, 0.7, 0.9, 1.1, 1.15, 1.1, 1.05, 1.05, 1.1, 1.05, 1.0, 1.0, 1.1, 1.3, 1.45, 1.4, 1.2, 1.0,
  0.8, 0.65,
];
const MITTEL = FORM.reduce((s, x) => s + x, 0) / FORM.length;

const WIND_STUFE: Record<Wind, number> = { windstill: 0.1, mäßig: 0.35, stürmisch: 0.75 };
const SONNE_STUFE: Record<Sonne, number> = { bedeckt: 0.15, wolkig: 0.4, klar: 0.85 };

export interface Tag {
  wind: Wind;
  sonne: Sonne;
  /** Mittlerer Strombedarf in MW. */
  bedarfMittel: number;
  /** Je Stunde: Bedarf in MW. */
  bedarf: number[];
  /** Je Stunde: Anteil der Nennleistung, den Wind und Sonne liefern (0 bis 1). */
  windFaktor: number[];
  sonneFaktor: number[];
}

/** Der gewürfelte Tag zu einem Seed: Wetter und Bedarf. */
export function wuerfleTag(seed: number): Tag {
  const next = zufall(seed * 7 + 3);
  const winde: Wind[] = ["windstill", "mäßig", "stürmisch"];
  const sonnen: Sonne[] = ["bedeckt", "wolkig", "klar"];
  const wind = winde[Math.floor(next() * 3)] as Wind;
  const sonne = sonnen[Math.floor(next() * 3)] as Sonne;
  const bedarfMittel = [8, 10, 12][Math.floor(next() * 3)] as number;
  const phase = next() * Math.PI * 2;
  const rausch = Array.from({ length: 24 }, () => next() - 0.5);
  const windFaktor = Array.from({ length: 24 }, (_, h) =>
    Math.min(
      1,
      Math.max(0.02, WIND_STUFE[wind] + 0.15 * Math.sin(phase + (h / 24) * 2 * Math.PI) + 0.12 * (rausch[h] as number)),
    ),
  );
  const sonneFaktor = Array.from({ length: 24 }, (_, h) => {
    const x = (h + 0.5 - 5.5) / 15;
    return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x) * SONNE_STUFE[sonne];
  });
  return {
    wind,
    sonne,
    bedarfMittel,
    bedarf: FORM.map((f) => (f / MITTEL) * bedarfMittel),
    windFaktor,
    sonneFaktor,
  };
}

/** Was die Gemeinde baut. */
export interface Mix {
  /** Zahl der Windräder, je 3 MW. */
  wind: number;
  /** Solaranlagen in MWp. */
  solar: number;
  /** Speicher in MWh. */
  speicher: number;
}

export interface Stunde {
  bedarf: number;
  wind: number;
  sonne: number;
  /** Aus dem Speicher geliefert. */
  speicherAb: number;
  /** Aus dem Netz zugekauft. */
  zukauf: number;
  /** In den Speicher geladen. */
  speicherAuf: number;
  /** Weggeworfen, weil weder Bedarf noch Speicher Platz haben. */
  abgeregelt: number;
  /** Speicherstand am Ende der Stunde in MWh. */
  stand: number;
}

export interface Ergebnis {
  stunden: Stunde[];
  /** Zukauf, abgeregelter Strom, Speicherverluste in MWh. */
  zukauf: number;
  abgeregelt: number;
  /** Anteil des Bedarfs, der ohne Zukauf gedeckt ist, in Prozent. */
  deckung: number;
  /** CO2 des Tages in t (Netzstrom und Anlagen). */
  co2: number;
  /** Fläche in ha. */
  flaeche: number;
}

/** Der Tag mit dem Mix: Stunde für Stunde, ohne Zufall. */
export function rechne(tag: Tag, mix: Mix): Ergebnis {
  const stunden: Stunde[] = [];
  let stand = 0;
  let zukauf = 0;
  let abgeregelt = 0;
  let nutzbareWind = 0;
  let nutzbareSonne = 0;
  const maxLeistung = mix.speicher / 2;
  let bedarfSumme = 0;
  for (let h = 0; h < 24; h++) {
    const bedarf = tag.bedarf[h] as number;
    bedarfSumme += bedarf;
    const wind = mix.wind * WIND_MW * (tag.windFaktor[h] as number);
    const sonne = mix.solar * (tag.sonneFaktor[h] as number);
    const erzeugung = wind + sonne;
    const direkt = Math.min(erzeugung, bedarf);
    const ueber = erzeugung - direkt;
    const laden = Math.min(ueber, (mix.speicher - stand) / SPEICHER_ETA, maxLeistung);
    stand += laden * SPEICHER_ETA;
    const fehl = bedarf - direkt;
    const entladen = Math.min(fehl, stand * SPEICHER_ETA, maxLeistung);
    stand -= entladen / SPEICHER_ETA;
    const kauf = fehl - entladen;
    const weg = ueber - laden;
    zukauf += kauf;
    abgeregelt += weg;
    // anteilig: die nutzbare Erzeugung ist Erzeugung ohne das, was weggeworfen wird
    const anteilNutz = erzeugung > 0 ? (erzeugung - weg) / erzeugung : 0;
    nutzbareWind += wind * anteilNutz;
    nutzbareSonne += sonne * anteilNutz;
    stunden.push({
      bedarf,
      wind,
      sonne,
      speicherAb: entladen,
      zukauf: kauf,
      speicherAuf: laden,
      abgeregelt: weg,
      stand,
    });
  }
  return {
    stunden,
    zukauf,
    abgeregelt,
    deckung: Math.max(0, Math.min(100, (1 - zukauf / bedarfSumme) * 100)),
    co2: zukauf * CO2_NETZ + nutzbareWind * CO2_WIND + nutzbareSonne * CO2_SOLAR,
    flaeche: mix.wind * FLAECHE_WIND + mix.solar * FLAECHE_SOLAR,
  };
}

/** Die Grenzen der Regler. */
export const GRENZEN = { wind: [0, 8], solar: [0, 30], speicher: [0, 80] } as const;
export const SCHRITTE = { wind: 1, solar: 2, speicher: 5 } as const;

/** Alle Mixe auf dem Raster der Regler. */
export function alleMixe(): Mix[] {
  const liste: Mix[] = [];
  for (let wind = GRENZEN.wind[0]; wind <= GRENZEN.wind[1]; wind += SCHRITTE.wind)
    for (let solar = GRENZEN.solar[0]; solar <= GRENZEN.solar[1]; solar += SCHRITTE.solar)
      for (let speicher = GRENZEN.speicher[0]; speicher <= GRENZEN.speicher[1]; speicher += SCHRITTE.speicher)
        liste.push({ wind, solar, speicher });
  return liste;
}

/** Ob das Ergebnis die Grenzen einhält (nur die gesetzten). */
export interface Grenzen {
  zukaufMax?: number;
  co2Max?: number;
  flaecheMax?: number;
  abgeregeltMax?: number;
}
export const erfuellt = (e: Ergebnis, g: Grenzen): boolean =>
  (g.zukaufMax === undefined || e.zukauf <= g.zukaufMax + 1e-9) &&
  (g.co2Max === undefined || e.co2 <= g.co2Max + 1e-9) &&
  (g.flaecheMax === undefined || e.flaeche <= g.flaecheMax + 1e-9) &&
  (g.abgeregeltMax === undefined || e.abgeregelt <= g.abgeregeltMax + 1e-9);

/** Wie viele Mixe auf dem Raster die Grenzen einhalten (für Tests und die Wahl der Grenzen). */
export const zaehleLoesungen = (tag: Tag, g: Grenzen): number =>
  alleMixe().filter((m) => erfuellt(rechne(tag, m), g)).length;
