/* «چیستان تاریخ»: finding a ruler by typing part of a name. Pure, so every name in the game can be tested.
 * A ruler is found by the name the list shows and by any other name the site's dossier uses (`aliases`), with
 * punctuation (parentheses, «», «،», «/») ignored on both sides. Closest matches come first: the whole name,
 * then names that begin with the text, then names that contain it, then the other names; time order within each. */
import { normalize } from '../search'

export interface Guessable {
  id: string
  name: string
  dynasty: string
  start: number
  /** other names for the same ruler (the dossier's own heading), searched but not listed */
  aliases?: string[]
}

export const HITS_MAX = 8

/** a name as it is compared: normalized, with brackets, quotation marks and commas read as spaces */
export const nameKey = (s: string) => normalize(s.replace(/[()[\]«»"“”،,/\\]/g, ' '))

/** 0 the whole name, 1 begins with, 2 contains, 3 only another name contains it; null when nothing matches */
export function rank(g: Guessable, key: string): 0 | 1 | 2 | 3 | null {
  const name = nameKey(g.name)
  if (name === key) return 0
  if (name.startsWith(key)) return 1
  if (name.includes(key)) return 2
  return (g.aliases ?? []).some((a) => nameKey(a).includes(key)) ? 3 : null
}

/** The rulers to offer for the typed text (those already guessed are left out), best match first. A ruler `late`
 * marks (one the hints have already ruled out) comes after the others, unless the text is its whole name. */
export function findGuessable(list: readonly Guessable[], query: string, used: ReadonlySet<string> = new Set(), limit = HITS_MAX, late?: (g: Guessable) => boolean): Guessable[] {
  const key = nameKey(query)
  if (!key) return []
  const found: { g: Guessable; r: number; i: number }[] = []
  list.forEach((g, i) => {
    if (used.has(g.id)) return
    const r = rank(g, key)
    if (r !== null) found.push({ g, r: r > 0 && late?.(g) ? r + 4 : r, i })
  })
  return found.sort((a, b) => a.r - b.r || a.i - b.i).slice(0, limit).map((f) => f.g)
}
