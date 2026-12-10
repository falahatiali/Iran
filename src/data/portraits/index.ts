/* The free-licence portraits kept for the birthday pages (scripts/portraits.ts): person's Wikidata id → credit. The
 * thumbnail itself is public/portraits/<Q>.webp. Server only. */
import data from './portraits.json'
import type { Portrait } from './licence'

export const PORTRAITS = data as Record<string, Portrait>
