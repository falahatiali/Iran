/* What a reader can follow, read from the site's own content: every ruler and dynasty, the event pages that tell
 * dated days, the place pages and the provinces. Server only. */
import { dynasties } from '../../data/dynasties'
import { places, placesForKing } from '../../data/places'
import { provinces } from '../../data/provinces'
import { range } from '../../lib/format'
import { followKey, isFollowKey, type FollowKey, type FollowKind } from '../../lib/following/keys'
import type { FollowedEntry, Followable } from '../../lib/following/types'
import { allFigures } from '../accounts/catalog'
import { provinceLinks } from '../provinces'
import { anniversaryIndex, type AnniversaryIndex } from './anniversaries'

type Related = FollowedEntry['related']
interface Entry extends Omit<Followable, 'anniversaries'> { related: () => Related }

const RELATED_MAX = 4
/** a suggestion should bring a few days, not one */
export const SUGGEST_MIN_DAYS = 3

function entries(index: AnniversaryIndex): Map<FollowKey, Entry> {
  const out = new Map<FollowKey, Entry>()
  const put = (kind: FollowKind, slug: string, e: Omit<Entry, 'key' | 'kind'>) => out.set(followKey(kind, slug), { key: followKey(kind, slug), kind, ...e })
  const figures = allFigures()
  for (const f of figures) {
    put('king', f.slug, {
      name: f.name, path: f.path, note: `${f.dynasty} · ${f.years}`,
      related: () => [{ title: f.dynasty, path: `/dynasty/${f.dynastySlug}` }, ...placesForKing(f.slug).map((p) => ({ title: p.name.fa, path: `/place/${p.slug}` }))],
    })
  }
  for (const d of dynasties) {
    put('dynasty', d.slug, {
      name: d.name, path: `/dynasty/${d.slug}`, note: range(d.start, d.end),
      related: () => figures.filter((f) => f.dynastySlug === d.slug && f.featured).map((f) => ({ title: f.name, path: f.path })),
    })
  }
  for (const [slug, name] of index.events) {
    put('event', slug, { name, path: `/event/${slug}`, related: () => [] })
  }
  for (const p of Object.values(places)) {
    put('place', p.slug, {
      name: p.name.fa, path: `/place/${p.slug}`,
      related: () => figures.filter((f) => p.kings.includes(f.slug)).map((f) => ({ title: f.name, path: f.path })),
    })
  }
  for (const p of provinces) {
    put('province', p.slug, {
      name: p.name, path: `/province/${p.slug}`, note: `مرکز: ${p.capital}`,
      related: () => {
        const l = provinceLinks(p)
        return [...l.places.map((x) => ({ title: x.name, path: `/place/${x.slug}` })), ...(l.dey ? [{ title: 'جاویدنامان دی ۱۴۰۴', path: l.dey.href }] : []), ...l.dynasties.map((x) => ({ title: x.name, path: `/dynasty/${x.slug}` }))]
      },
    })
  }
  return out
}

export interface FollowCatalog {
  has(key: unknown): key is FollowKey
  get(key: FollowKey): Followable | null
  /** with the related pages the /following page lists under it */
  followed(key: FollowKey): FollowedEntry | null
  /** what to suggest to a reader who follows little: the entries with the most days, a few of each kind, none of `skip` */
  suggestions(skip: ReadonlySet<FollowKey>, count?: number): Followable[]
}

export function createCatalog(index: AnniversaryIndex = anniversaryIndex()): FollowCatalog {
  const all = entries(index)
  const view = (e: Entry): Followable => ({ key: e.key, kind: e.kind, name: e.name, path: e.path, note: e.note, anniversaries: index.of(e.key).length })
  const has = (key: unknown): key is FollowKey => isFollowKey(key) && all.has(key)
  // the suggestable entries, most days first; ties keep the content's own order
  const ranked = [...all.values()].map(view).filter((f) => f.anniversaries >= SUGGEST_MIN_DAYS).sort((a, b) => b.anniversaries - a.anniversaries)
  return {
    has,
    get: (key) => { const e = has(key) ? all.get(key) : undefined; return e ? view(e) : null },
    followed(key) {
      const e = has(key) ? all.get(key) : undefined
      if (!e) return null
      const related = [...new Map(e.related().filter((r) => r.path !== e.path).map((r) => [r.path, r])).values()].slice(0, RELATED_MAX)
      return { ...view(e), related }
    },
    suggestions(skip, count = 6) {
      const perKind = new Map<FollowKind, number>()
      const out: Followable[] = []
      // first round: the best of each kind, so the list is not all one kind; then the rest by number of days
      for (const round of [1, Infinity]) {
        for (const f of ranked) {
          if (out.length >= count) break
          if (skip.has(f.key) || out.includes(f)) continue
          const n = perKind.get(f.kind) ?? 0
          if (n >= round) continue
          perKind.set(f.kind, n + 1)
          out.push(f)
        }
      }
      return out
    },
  }
}

let shared: FollowCatalog | null = null
export const followCatalog = (): FollowCatalog => (shared ??= createCatalog())
