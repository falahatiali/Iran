/* The answer card of the site search: when the query names a person of the Shahnameh, the dialog shows the count
 * and a door to the dossier. Loaded only when the dialog opens. */
import { normalize } from '../search'
import { allPeople } from '../../data/shahnameh/dossier/people'
import { stats, storyTitle } from './dossierView'

export interface CharacterAnswer { id: string; name: string; role: string; bayts: number; stories: number; top?: string; storyCount: number }

const index = allPeople
  .map((p) => ({ p, keys: [...new Set([p.name, ...p.forms].map(normalize))], bayts: stats.people[p.id]?.bayts ?? 0 }))
  .sort((a, b) => b.bayts - a.bayts)

/** The person a query names: the whole name, or its first letters (three or more). Extra words may follow. */
export function characterAnswer(query: string): CharacterAnswer | null {
  const q = normalize(query)
  if (q.length < 2) return null
  const hit = index.find((e) => e.keys.some((k) => q === k || q.startsWith(`${k} `) || q.endsWith(` ${k}`)))
    ?? (q.length >= 3 ? index.find((e) => e.keys.some((k) => k.startsWith(q))) : undefined)
  if (!hit) return null
  const s = stats.people[hit.p.id]
  const top = s ? [...s.stories].sort((a, b) => b[1] - a[1])[0] : undefined
  return { id: hit.p.id, name: hit.p.name, role: hit.p.role, bayts: s?.bayts ?? 0, stories: s?.stories.length ?? 0, top: top ? storyTitle(top[0]) : undefined, storyCount: stats.storyCount }
}
