/** Die gezogenen Werte eines generated-Blocks: Zahlen, Texte und Datensätze. */
export type Wert = number | string | boolean | Wert[] | { [feld: string]: Wert };
/** Ein naiver Löser: rechnet nach einer Alltagsregel ohne Seitenwissen und gibt die Antwort des Blocks zurück. */
export type Naiv = (werte: Record<string, Wert>) => Wert;

/**
 * Die Paare einer Zuordnung aus drei gezogenen Datensätzen a, b, c: links ihr Text (`text` oder `name`), rechts, was die
 * Alltagsregel `regel` aus dem Text macht.
 */
export function paare(w: Record<string, Wert>, _feld: string, regel: (text: string) => string): Wert {
  return ["a", "b", "c"].map((k) => {
    const r = w[k] as Record<string, string>;
    const links = r["text"] ?? r["name"] ?? "";
    return [links, regel(links)];
  });
}
