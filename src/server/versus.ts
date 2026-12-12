import { createServerFn } from '@tanstack/react-start'
import { notFound } from '@tanstack/react-router'
import { getFeaturedKing } from '../data/featured'
import { VERSUS_PAIRS, type VersusPair } from '../data/versus'
import { ordered } from '../lib/versus/versus'
import { getRepositories } from './db/factory'

export interface VersusSide {
  id: string; name: string; latin: string; start: number; end: number | null; description: string
  dynastySlug: string; dynastyName: string; capital: string
  /** from the extended dossier, when the ruler has one */
  title: string | null
  facts: { label: string; value: string }[]
  lens: { title: string; text: string } | null
  hasDossier: boolean
}
export interface VersusPage { a: VersusSide; b: VersusSide; curated: VersusPair | null }
export interface VersusIndex { pairs: (VersusPair & { an: string; bn: string })[]; rulers: { id: string; name: string; dynasty: string; start: number; end: number | null }[] }

export const getVersusIndex = createServerFn({ method: 'GET' }).handler(async (): Promise<VersusIndex> => {
  const repo = getRepositories()
  const [ds, rs] = await Promise.all([repo.dynasties.list(), repo.rulers.list()])
  const name = new Map(rs.map((r) => [r.id, r.name]))
  const dyn = new Map(ds.map((d) => [d.slug, d.name]))
  return {
    pairs: VERSUS_PAIRS.map((p) => ({ ...p, an: name.get(p.a) ?? p.a, bn: name.get(p.b) ?? p.b })),
    rulers: rs.map((r) => ({ id: r.id, name: r.name, dynasty: dyn.get(r.dynastySlug) ?? '', start: r.start, end: r.end })),
  }
})

export const getVersus = createServerFn({ method: 'GET' })
  .validator((d: { a: string; b: string }) => d)
  .handler(async ({ data }): Promise<VersusPage> => {
    const repo = getRepositories()
    if (data.a === data.b) throw notFound()
    const [ra, rb] = await Promise.all([repo.rulers.get(data.a), repo.rulers.get(data.b)])
    if (!ra || !rb) throw notFound()
    const side = async (r: typeof ra): Promise<VersusSide> => {
      const d = await repo.dynasties.get(r.dynastySlug)
      const fk = getFeaturedKing(r.id)
      const para = fk?.lens?.paras.fa[0]
      return {
        id: r.id, name: r.name, latin: r.latin, start: r.start, end: r.end, description: r.description,
        dynastySlug: r.dynastySlug, dynastyName: d?.name ?? '', capital: d?.capital ?? '',
        title: fk?.title.fa ?? null,
        facts: (fk?.keyFacts ?? []).map((k) => ({ label: k.label.fa, value: k.value.fa })),
        lens: fk?.lens && para ? { title: fk.lens.title.fa, text: para } : null,
        hasDossier: !!fk,
      }
    }
    const [x, y] = ordered(ra, rb)
    const [a, b] = await Promise.all([side(x), side(y)])
    const curated = VERSUS_PAIRS.find((p) => (p.a === a.id && p.b === b.id) || (p.a === b.id && p.b === a.id)) ?? null
    return { a, b, curated }
  })
