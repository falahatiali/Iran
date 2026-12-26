/* What the narrator may read aloud («از راوی بپرس», lib/narrator.ts): the evidence layer of the sourced ruler
 * pages, paragraph by paragraph, and the short lives of the rulers and dynasties. Not the site's own reading
 * (interpretation, modern meaning): an answer is what the sources say. Built once, on the first question. */
import { dynasties } from '../../data/dynasties'
import { featuredKings } from '../../data/featured'
import { buildIndex, type Index, type Passage } from '../../lib/narrator'

export function narratorPassages(): Passage[] {
  const out: Passage[] = []
  const featured = new Set(Object.keys(featuredKings))
  for (const k of Object.values(featuredKings)) {
    for (const s of k.dossier) for (const text of s.historical.fa) if (text.length >= 40) out.push({ href: `/king/${k.slug}#${s.id}`, page: k.name.fa, heading: s.title.fa, text })
  }
  for (const d of dynasties) {
    if (d.summary.length >= 40) out.push({ href: `/dynasty/${d.slug}`, page: d.name, text: d.summary })
    for (const r of d.rulers) if (!featured.has(r.id) && r.description.length >= 40) out.push({ href: `/king/${r.id}`, page: r.name, heading: d.name, text: r.description })
  }
  return out
}

let index: Index | null = null
export const narratorIndex = (): Index => (index ??= buildIndex(narratorPassages()))
