/* Who is named in which bayt. Reads only the poem text the site holds; a name counts when it stands as a whole
 * word, so «رخش» never counts for «رستم» and «توران» never for «تور». The joined prefixes and endings of the
 * old spelling are accepted (برستم، کافراسیاب، رستمست), and each person can rule words out. */
import type { StoryPoemText } from '../../data/shahnameh/poems/types'
import type { BaytRef, DossierStats, Person, PersonStats } from '../../data/shahnameh/dossier/types'
import { wordsOf } from '../shahnamehWeave'

const PREFIX = ['', 'ب', 'ز', 'ک']
const ENDING = ['', 'ست', 'ش', 'م', 'ت', 'ی', 'ا', 'را']

/** every spelling of one word-form that still names the person */
export function spellings(form: string): string[] {
  const out: string[] = []
  for (const p of PREFIX) for (const e of ENDING) out.push(`${p}${form}${e}`)
  return out
}

export interface Matcher { id: string; single: Set<string>; pairs: [string, Set<string>][]; onlyIn?: readonly string[] }

export function matcherOf(p: Person): Matcher {
  const single = new Set<string>()
  const pairs: [string, Set<string>][] = []
  for (const form of p.forms) {
    const words = wordsOf(form)
    if (words.length === 1) for (const s of spellings(words[0])) single.add(s)
    // a two-word name: the first word as it is, the second with its endings
    else if (words.length === 2) pairs.push([words[0], new Set(ENDING.map((e) => `${words[1]}${e}`))])
  }
  for (const w of p.not ?? []) single.delete(w)
  return { id: p.id, single, pairs, onlyIn: p.onlyIn }
}

/** Is the person named in these words (the words of one bayt)? */
export function names(m: Matcher, words: readonly string[]): boolean {
  for (let i = 0; i < words.length; i += 1) {
    if (m.single.has(words[i])) return true
    for (const [first, second] of m.pairs) if (words[i] === first && second.has(words[i + 1] ?? '')) return true
  }
  return false
}

export const quoteKey = (r: BaytRef) => `${r[0]}:${r[1]}:${r[2]}`

/** `poems` in the order of the book. `quoted` are the bayts whose text the dossier prints. */
export function countPeople(poems: readonly StoryPoemText[], persons: readonly Person[], quoted: readonly BaytRef[] = []): Omit<DossierStats, 'stories'> {
  const matchers = persons.filter((p) => p.forms.length > 0).map(matcherOf)
  const stats: Record<string, PersonStats> = {}
  const co: Record<string, Record<string, number>> = {}
  const want = new Set(quoted.map(quoteKey))
  const quotes: Record<string, [string, string]> = {}
  let baytCount = 0
  for (const poem of poems) {
    const here = matchers.filter((m) => !m.onlyIn || m.onlyIn.includes(poem.slug))
    for (const section of poem.poems) {
      for (const c of section.couplets) {
        baytCount += 1
        const ref: BaytRef = [poem.slug, section.ganjoorId, c.n]
        if (want.has(quoteKey(ref))) quotes[quoteKey(ref)] = [c.a, c.b]
        const words = wordsOf(`${c.a} ${c.b}`)
        const named = here.filter((m) => names(m, words)).map((m) => m.id)
        for (const id of named) {
          const s = (stats[id] ??= { bayts: 0, stories: [], first: ref, last: ref, co: [] })
          s.bayts += 1
          s.last = ref
          const lastStory = s.stories[s.stories.length - 1]
          if (lastStory && lastStory[0] === poem.slug) lastStory[1] += 1
          else s.stories.push([poem.slug, 1])
          for (const other of named) if (other !== id) { const row = (co[id] ??= {}); row[other] = (row[other] ?? 0) + 1 }
        }
      }
    }
  }
  for (const [id, row] of Object.entries(co)) {
    stats[id].co = Object.entries(row).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, 5)
  }
  for (const k of want) if (!quotes[k]) throw new Error(`quoted bayt not found in the poems: ${k}`)
  return { storyCount: poems.length, baytCount, people: stats, quotes }
}
