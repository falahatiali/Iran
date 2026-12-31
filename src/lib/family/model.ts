/* «طومار خاندان»: the people a reader adds (name, birth year, optional death year and town, up to two parents), the
 * generations, the scroll's layout and the lookup of who was in office in each birth year. Pure. Years are Solar
 * Hijri, as Iranians write them; the history column reads them as Gregorian years by adding 621 (the whole site does
 * the same for a year). Everything stays in the reader's browser. */
export interface Town { slug: string; name: string }
export interface Person { id: string; name: string; born: number; died?: number; town?: Town; parents: string[] }
export const LIMITS = { people: 120, name: 40, town: 40 } as const
export const FAMILY_STORE = 'ih.family.v1'
export const FAMILY_KIND = 'family-scroll'

const str = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/\p{Cc}/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '')
const year = (v: unknown, max: number): number | undefined => (typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= max ? v : undefined)

/** a clean list from anything: bad rows dropped, years bounded, parent links limited to people who exist, two at most, no cycles */
export function cleanPeople(raw: unknown, thisYear: number): Person[] {
  if (!Array.isArray(raw)) return []
  const out: Person[] = []
  const seen = new Set<string>()
  for (const r of raw.slice(0, LIMITS.people)) {
    const o = (r ?? {}) as Record<string, unknown>
    const id = str(o.id, 24)
    const name = str(o.name, LIMITS.name)
    const born = year(o.born, thisYear)
    if (!id || !name || born === undefined || seen.has(id)) continue
    seen.add(id)
    const diedRaw = year(o.died, thisYear)
    const t = (o.town ?? {}) as Record<string, unknown>
    const town = str(t.slug, 80) && str(t.name, LIMITS.town) ? { slug: str(t.slug, 80), name: str(t.name, LIMITS.town) } : undefined
    out.push({ id, name, born, ...(diedRaw !== undefined && diedRaw >= born ? { died: diedRaw } : {}), ...(town ? { town } : {}), parents: Array.isArray(o.parents) ? o.parents.filter((p): p is string => typeof p === 'string') : [] })
  }
  const ids = new Set(out.map((p) => p.id))
  for (const p of out) p.parents = [...new Set(p.parents)].filter((x) => x !== p.id && ids.has(x)).slice(0, 2)
  // cycles: walking up from a person must never come back to them; drop the link that would
  const byId = new Map(out.map((p) => [p.id, p]))
  const reaches = (from: string, target: string, seenIds = new Set<string>()): boolean => {
    if (from === target) return true
    if (seenIds.has(from)) return false
    seenIds.add(from)
    return (byId.get(from)?.parents ?? []).some((x) => reaches(x, target, seenIds))
  }
  for (const p of out) p.parents = p.parents.filter((x) => !reaches(x, p.id))
  return out
}

/** generation 0 for people with no parent here; a child is one below its lowest parent */
export function generations(people: readonly Person[]): Map<string, number> {
  const byId = new Map(people.map((p) => [p.id, p]))
  const g = new Map<string, number>()
  const of = (p: Person): number => {
    const known = g.get(p.id)
    if (known !== undefined) return known
    const v = p.parents.length ? 1 + Math.max(...p.parents.map((x) => of(byId.get(x)!))) : 0
    g.set(p.id, v)
    return v
  }
  people.forEach(of)
  return g
}

/** plain-words problems the reader may want to look at (never blocking) */
export function problems(people: readonly Person[]): string[] {
  const byId = new Map(people.map((p) => [p.id, p]))
  const out: string[] = []
  for (const c of people) for (const pid of c.parents) {
    const p = byId.get(pid)
    if (p && p.born >= c.born) out.push(`${p.name} پس از ${c.name} (یا هم‌سال با او) به دنیا آمده ولی پدر یا مادر او ثبت شده.`)
    if (p?.died !== undefined && p.died < c.born - 1) out.push(`${p.name} پیش از تولد ${c.name} درگذشته است.`)
  }
  return out
}

export interface Reign { kind: 'ruler' | 'dynasty'; id: string; name: string; dynastySlug: string; dynastyName: string; start: number; end: number | null }
export const gregorianOf = (jalali: number) => jalali + 621
/** who was in office in a Solar Hijri year: the rulers whose reign touches it; for a government without a ruler list, the government */
export function inOffice(jalali: number, reigns: readonly Reign[]): Reign[] {
  const gy = gregorianOf(jalali)
  return reigns.filter((r) => r.start <= gy && (r.end ?? Number.POSITIVE_INFINITY) >= gy)
}
export const reignLink = (r: Reign) => (r.kind === 'ruler' ? `/king/${r.id}` : `/dynasty/${r.dynastySlug}`)

export interface Node { id: string; x: number; y: number; gen: number; person: Person; rulers: Reign[] }
export interface Link { from: string; to: string; d: string }
export interface Layout { width: number; height: number; nodes: Node[]; links: Link[]; boxW: number; boxH: number }
export const BOX = { w: 200, h: 112, gapX: 28, gapY: 70, pad: 40 } as const
/** generations top to bottom, each generation left to right by birth year; a child's link runs from each parent's box to its own */
export function layoutScroll(people: readonly Person[], reignsOf: (jalali: number) => Reign[]): Layout {
  const g = generations(people)
  const rows = new Map<number, Person[]>()
  for (const p of people) rows.set(g.get(p.id)!, [...(rows.get(g.get(p.id)!) ?? []), p])
  const gensN = rows.size ? Math.max(...rows.keys()) + 1 : 0
  const widest = Math.max(1, ...[...rows.values()].map((r) => r.length))
  const width = BOX.pad * 2 + widest * BOX.w + (widest - 1) * BOX.gapX
  const nodes: Node[] = []
  for (let gen = 0; gen < gensN; gen++) {
    const row = [...(rows.get(gen) ?? [])].sort((a, b) => a.born - b.born || a.name.localeCompare(b.name))
    const rowW = row.length * BOX.w + (row.length - 1) * BOX.gapX
    row.forEach((person, i) => nodes.push({ id: person.id, gen, person, rulers: reignsOf(person.born), x: (width - rowW) / 2 + i * (BOX.w + BOX.gapX), y: BOX.pad + gen * (BOX.h + BOX.gapY) }))
  }
  const at = new Map(nodes.map((n) => [n.id, n]))
  const links: Link[] = []
  for (const n of nodes) for (const pid of n.person.parents) {
    const a = at.get(pid)
    if (!a) continue
    const x1 = a.x + BOX.w / 2, y1 = a.y + BOX.h, x2 = n.x + BOX.w / 2, y2 = n.y, my = (y1 + y2) / 2
    links.push({ from: pid, to: n.id, d: `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}` })
  }
  return { width, height: gensN ? BOX.pad * 2 + gensN * BOX.h + (gensN - 1) * BOX.gapY : BOX.pad * 2, nodes, links, boxW: BOX.w, boxH: BOX.h }
}

export const newId = (taken: ReadonlySet<string>): string => { let i = taken.size + 1; while (taken.has(`p${i}`)) i++; return `p${i}` }
