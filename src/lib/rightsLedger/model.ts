/* «دفتر حق»: the rows of the ledger, built from the door entries themselves (date, sentence, citations, link) and
 * the site's tags (direction, themes, reason). Pure. Nothing here states a historical fact of its own. */
import { DOORS } from '../../data/doors'
import { DIRS, TAGS, THEMES, type Dir, type Tag, type Theme } from '../../data/rightsLedger/tags'

export interface Row {
  id: string
  /** a year, negative for BCE; the door's own order key */
  at: number
  /** the date as the entry itself words it («سدهٔ پنجم پ.م.») */
  when: string
  /** the entry's own one-line statement: the evidence layer */
  said: string
  name: string
  refs: readonly string[]
  href: string
  tag: Tag
}

const ORD = ['', 'یکم', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم', 'نهم', 'دهم', 'یازدهم', 'دوازدهم', 'سیزدهم', 'چهاردهم', 'پانزدهم', 'شانزدهم', 'هفدهم', 'هجدهم', 'نوزدهم', 'بیستم', 'بیست و یکم']
/** the century of a year: 1 to 21, with `bce` for years before the common era (no year zero) */
export const centuryOf = (y: number): { n: number; bce: boolean } => (y > 0 ? { n: Math.ceil(y / 100), bce: false } : { n: Math.ceil(-y / 100) || 1, bce: true })
export const centuryKey = (y: number): string => { const c = centuryOf(y); return `${c.bce ? 'b' : 'c'}${c.n}` }
export const centuryLabel = (y: number): string => { const c = centuryOf(y); return `سدهٔ ${ORD[c.n]}${c.bce ? ' پ.م.' : ' م.'}` }

export function buildRows(tags: readonly Tag[] = TAGS): Row[] {
  const rows: Row[] = []
  for (const tag of tags) {
    const door = DOORS.find((d) => d.key === tag.door)
    const e = door?.entries.find((x) => x.slug === tag.slug)
    if (!door || !e || e.at === undefined) throw new Error(`no door entry for ${tag.door}/${tag.slug}`)
    rows.push({ id: `${tag.door}/${tag.slug}`, at: e.at, when: e.facts.find((f) => f[0] === 'زمان')?.[1] ?? centuryLabel(e.at), said: e.line, name: e.name, refs: e.refs, href: `${door.path}/${e.slug}`, tag })
  }
  return rows.sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))
}

export interface Filter { theme: Theme | null; dir: Dir | null }
export const filterRows = (rows: readonly Row[], f: Filter): Row[] => rows.filter((r) => (!f.theme || r.tag.themes.includes(f.theme)) && (!f.dir || r.tag.dir === f.dir))

export interface Century { key: string; label: string; first: number; rows: Row[]; open: number; narrow: number; mixed: number; balance: number }
/** the rows grouped by century, oldest first; the balance is a plain count (open minus narrow), not a measure */
export function byCentury(rows: readonly Row[]): Century[] {
  const map = new Map<string, Century>()
  for (const r of rows) {
    const k = centuryKey(r.at)
    const c = map.get(k) ?? { key: k, label: centuryLabel(r.at), first: r.at, rows: [], open: 0, narrow: 0, mixed: 0, balance: 0 }
    c.rows.push(r); c[r.tag.dir] += 1; c.balance += DIRS[r.tag.dir].sign
    map.set(k, c)
  }
  return [...map.values()].sort((a, b) => a.first - b.first)
}

/** the running total of the balance over the centuries */
export const running = (cs: readonly Century[]): number[] => { let t = 0; return cs.map((c) => (t += c.balance)) }
export { THEMES }
