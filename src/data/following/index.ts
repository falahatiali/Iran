/* The Wikidata item of each featured ruler, taken from the English Wikipedia article the ruler's dossier cites
 * (built by scripts/following-wikidata.ts; nothing matched by name). Links a followed ruler to the births and deaths
 * the notables dataset (src/data/notables) holds for that item. */
import data from './rulers.wikidata.json'

export const RULER_WIKIDATA: Readonly<Record<string, string>> = data
