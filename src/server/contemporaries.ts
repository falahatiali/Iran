import { createServerFn } from '@tanstack/react-start'
import { notFound } from '@tanstack/react-router'
import { standsIn } from '../lib/atlas/atlas'
import { validYear } from '../lib/contemporaries/contemporaries'
import { getRepositories } from './db/factory'

export interface IranThen {
  year: number
  dynasties: { slug: string; name: string; start: number; end: number | null; capital: string }[]
  rulers: { id: string; name: string; dynastySlug: string; dynastyName: string; start: number; end: number | null }[]
}

/** Who held Iran in a year: the dynasties standing then and the rulers whose reigns include it. */
export const getIranThen = createServerFn({ method: 'GET' })
  .validator((year: number) => year)
  .handler(async ({ data: year }): Promise<IranThen> => {
    if (!validYear(year)) throw notFound()
    const repo = getRepositories()
    const [ds, rs] = await Promise.all([repo.dynasties.list(), repo.rulers.list()])
    const dyn = ds.filter((d) => standsIn(d, year))
    const name = new Map(ds.map((d) => [d.slug, d.name]))
    return {
      year,
      dynasties: dyn.map((d) => ({ slug: d.slug, name: d.name, start: d.start, end: d.end, capital: d.capital })),
      rulers: rs.filter((r) => standsIn(r, year)).map((r) => ({ id: r.id, name: r.name, dynastySlug: r.dynastySlug, dynastyName: name.get(r.dynastySlug) ?? '', start: r.start, end: r.end })),
    }
  })
