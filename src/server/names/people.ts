/* The people of the site who bore a name: rulers of the timeline, characters of the site's Shahnameh stories, and
 * notable Iranians of the Wikidata lists. Matched on the first word of their name, every spelling of it. Nothing here
 * is new text: each line is read from a data module that carries its own sources. Server only. */
import { dynasties } from '../../data/dynasties'
import { readyStories } from '../../data/shahnameh'
import { notables, articleUrl, type Notable } from '../../data/notables'
import { NO_REIGN_CARD } from '../birthday/day'
import { nameKey } from '../../lib/names/match'
import { range, year } from '../../lib/format'
import type { PeopleNamed, PersonMatch } from '../../lib/names/types'

const MAX_NOTABLES = 12
const MAX_RULERS = 12

/** the key of a person's first name: «شاپور یکم» → شاپور; a ZWNJ does not split a name */
const firstKey = (full: string) => nameKey(full.trim().split(/\s+/)[0] ?? '')

const rulers = dynasties
  .filter((d) => !NO_REIGN_CARD.has(d.slug))
  .flatMap((d) => d.rulers.map((r) => ({ key: firstKey(r.name), match: { kind: 'ruler', name: r.name, note: `${d.name}، ${range(r.start, r.end)}`, href: `/king/${r.id}` } satisfies PersonMatch })))

const characters = readyStories.flatMap((s) => s.characters.map((c) => ({
  key: firstKey(c.name), match: { kind: 'shahnameh', name: c.name, note: `${c.role}؛ داستان ${s.title}`, href: `/shahnameh/${s.slug}` } satisfies PersonMatch,
})))

const notableNote = (n: Notable) => [n.about, n.kind === 'death' ? `درگذشتهٔ ${year(n.y)}` : `زادهٔ ${year(n.y)}`].filter(Boolean).join('، ')

let notablesByKey: Map<string, Notable[]> | null = null
function notablesNamed(key: string): Notable[] {
  if (!notablesByKey) {
    notablesByKey = new Map()
    const seen = new Set<string>()
    // a person is listed under their birth if Wikidata has it, otherwise their death; the most linked first
    const people = notables.filter((n) => n.kind !== 'event').sort((a, b) => (a.kind === 'birth' ? 0 : 1) - (b.kind === 'birth' ? 0 : 1) || b.links - a.links)
    for (const n of people) {
      if (seen.has(n.q)) continue
      seen.add(n.q)
      const k = firstKey(n.name)
      const list = notablesByKey.get(k)
      if (list) list.push(n)
      else notablesByKey.set(k, [n])
    }
    for (const list of notablesByKey.values()) list.sort((a, b) => b.links - a.links)
  }
  return notablesByKey.get(key) ?? []
}

const unique = (list: PersonMatch[]) => [...new Map(list.map((m) => [`${m.href}|${m.name}`, m])).values()]

/** everyone on the site whose first name is one of these spellings */
export function peopleNamed(spellings: readonly string[]): PeopleNamed {
  const keys = new Set(spellings.map(nameKey).filter(Boolean))
  return {
    rulers: unique(rulers.filter((r) => keys.has(r.key)).map((r) => r.match)).slice(0, MAX_RULERS),
    shahnameh: unique(characters.filter((c) => keys.has(c.key)).map((c) => c.match)),
    notables: [...keys].flatMap(notablesNamed).sort((a, b) => b.links - a.links).slice(0, MAX_NOTABLES)
      .map((n) => ({ kind: 'notable', name: n.name, note: notableNote(n), href: articleUrl(n), external: true })),
  }
}
