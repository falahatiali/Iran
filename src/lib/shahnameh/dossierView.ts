/* Everything one dossier page shows, put together from the hand-made people and kin and the counted stats.
 * Text from the poem is always a quote the script copied; nothing here writes a bayt. */
import raw from '../../data/shahnameh/dossier/stats.json'
import { allPeople, kin, personById } from '../../data/shahnameh/dossier/people'
import { dad } from '../../data/shahnameh/dossier/dad'
import type { BaytRef, DadEntry, DossierStats, Person, PersonStats } from '../../data/shahnameh/dossier/types'
import { quoteKey } from './count'
import { graphOf, lineOf, tiesOf, TIE_LABEL, type Step } from './kin'

export const stats = raw as unknown as DossierStats
export const graph = graphOf(kin)
const titles = new Map(stats.stories)
export const storyTitle = (slug: string) => titles.get(slug) ?? slug

export const fa = (n: number) => n.toLocaleString('fa-IR')
export const baytHref = (r: BaytRef) => `/shahnameh/${r[0]}?view=poem#v-${r[1]}-${r[2]}`
export const quoteOf = (r: BaytRef): [string, string] | undefined => stats.quotes[quoteKey(r)]
export const dossierPath = (id: string) => `/shahnameh/character/${id}`

export interface KinRow { id: string; name: string; label: string; src?: BaytRef }
export interface Fact { kicker: string; big: string; small?: string; bayt?: BaytRef; layer: 'text' | 'kin' | 'view' }

export interface Dossier {
  person: Person
  stats?: PersonStats
  /** the largest count among the stories, for the bars */
  peak: number
  fatherLine: KinRow[]
  motherLine: KinRow[]
  near: KinRow[]
  co: { id: string; name: string; n: number }[]
  dad?: { lede: string; entries: DadEntry[]; gap?: string }
  facts: Fact[]
}

const row = (s: Step): KinRow => ({ id: s.to, name: personById[s.to].name, label: TIE_LABEL[s.tie], src: s.src })

export function dossierOf(id: string): Dossier | null {
  const person = personById[id]
  if (!person) return null
  const st = stats.people[id]
  const fatherLine = lineOf(graph, id, 'father').map(row)
  const motherLine = lineOf(graph, id, 'mother').map(row)
  const near = tiesOf(graph, id).filter((s) => s.tie !== 'forefather' && s.tie !== 'offspring').map(row)
  const co = (st?.co ?? []).map(([other, n]) => ({ id: other, name: personById[other].name, n }))
  const d = dad[id]

  const facts: Fact[] = [{ kicker: 'پروندهٔ شاهنامه', big: person.name, small: person.role, layer: 'text' }]
  if (st) {
    facts.push({ kicker: 'شمارش از متن', big: `${fa(st.bayts)} بیت`, small: `نام ${person.name} در این تعداد بیت آمده است؛ در ${fa(stats.storyCount)} داستان موجود در سایت.`, layer: 'text' })
    const top = [...st.stories].sort((a, b) => b[1] - a[1])[0]
    facts.push({ kicker: 'در چند داستان', big: `${fa(st.stories.length)} داستان`, small: `بیشترین یاد از او در «${storyTitle(top[0])}» است: ${fa(top[1])} بیت.`, layer: 'text' })
    if (co[0]) facts.push({ kicker: 'هم‌نشین در بیت', big: co[0].name, small: `در ${fa(co[0].n)} بیت نام این دو کنار هم آمده است.`, layer: 'text' })
  }
  const lineFact = (line: KinRow[], side: string) => {
    if (line.length < 2) return
    const last = line[line.length - 1]
    facts.push({ kicker: `رشتهٔ تبار از سوی ${side}`, big: [person.name, ...line.map((r) => r.name)].join(' ← '), small: `${fa(line.length)} پله تا ${last.name}.`, bayt: line.find((r) => r.src)?.src, layer: 'kin' })
  }
  lineFact(fatherLine, 'پدر')
  lineFact(motherLine, 'مادر')
  for (const e of d?.entries ?? []) facts.push({ kicker: 'دفتر داد', big: e.title, small: e.text, bayt: e.bayts[e.bayts.length - 1], layer: 'text' })
  return { person, stats: st, peak: Math.max(1, ...(st?.stories ?? []).map((s) => s[1])), fatherLine, motherLine, near, co, dad: d, facts }
}

/** The list page and the search card: everyone, most named first; people who are not counted come last. */
export function roster(): { person: Person; bayts: number; stories: number }[] {
  return allPeople
    .map((person) => ({ person, bayts: stats.people[person.id]?.bayts ?? 0, stories: stats.people[person.id]?.stories.length ?? 0 }))
    .sort((a, b) => b.bayts - a.bayts)
}

const TAILS = [' رشتهٔ تبار، نزدیکان و بیت‌های سند را ببینید.', ' شمارش از خود متن فردوسی است.', ' بازی «راه خون» هم از همین تبارنامه ساخته شده است.', ' از پروندهٔ شاهنامه در تاریخ ایران.']

/** The meta description of a dossier: whole sentences, 120 to 155 characters. */
export function dossierDescription(id: string): string {
  const p = personById[id]
  const st = stats.people[id]
  let out = `پروندهٔ ${p.name} در شاهنامه: ${p.role}.`
  if (st) out += ` نام او در ${fa(st.bayts)} بیت از ${fa(stats.storyCount)} داستان موجود در سایت آمده است.`
  for (const t of TAILS) if (out.length < 120 && out.length + t.length <= 155) out += t
  return out
}
