/* Builds the journeys' steps from the pages' own data: a king's dossier title, a Shahnameh story's epithet,
 * a ghazal's opening bayt, a fixed page's label. Server only (the dossiers are large). */
import { featuredKings } from '../data/featured'
import { JOURNEYS, type JourneyDef } from '../data/journeys'
import { getStory } from '../data/shahnameh'
import { SITE_PAGES } from '../lib/sitePages'
import sharhIndex from '../data/library/hafez/sharh/index.json'

export interface JourneyStep { path: string; title: string; blurb: string }
export interface Journey extends Omit<JourneyDef, 'steps'> { steps: JourneyStep[] }

function step(path: string): JourneyStep | null {
  let m = /^\/king\/([a-z0-9-]+)$/.exec(path)
  if (m) {
    const k = featuredKings[m[1]]
    if (!k) return null
    const [, rest] = k.title.fa.split('؛')
    return { path, title: k.name.fa, blurb: rest?.trim() || k.reign.fa }
  }
  m = /^\/shahnameh\/([a-z0-9-]+)$/.exec(path)
  if (m) {
    const s = getStory(m[1])
    return s ? { path, title: s.title, blurb: s.epithet } : null
  }
  m = /^\/library\/hafez\/ghazal\/(\d+)$/.exec(path)
  if (m) {
    const g = (sharhIndex as { n: number; first: string[] }[]).find((x) => x.n === Number(m![1]))
    return g ? { path, title: `غزل ${Number(m[1]).toLocaleString('fa-IR', { useGrouping: false })}`, blurb: g.first[0] } : null
  }
  const p = SITE_PAGES.find((x) => x.fa.path === path)
  return p ? { path, title: p.fa.label, blurb: p.fa.sub } : null
}

export function buildJourneys(): Journey[] {
  return JOURNEYS.map(({ steps, ...j }) => ({ ...j, steps: steps.map((p) => step(p)).filter((s): s is JourneyStep => !!s) }))
}
