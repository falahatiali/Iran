import { createServerFn } from '@tanstack/react-start'
import { extents } from '../data/sources'
import type { AtlasDynasty, AtlasRuler } from '../lib/atlas/atlas'
import { getRepositories } from './db/factory'

export interface AtlasData { dynasties: (AtlasDynasty & { rulers: AtlasRuler[] })[] }

/** Dynasties with their drawn extent (null where the site has none) and their rulers' reigns. */
export const getAtlas = createServerFn({ method: 'GET' }).handler(async (): Promise<AtlasData> => {
  const repo = getRepositories()
  const [ds, rs] = await Promise.all([repo.dynasties.list(), repo.rulers.list()])
  return {
    dynasties: ds.map((d) => ({
      slug: d.slug, name: d.name, start: d.start, end: d.end, accent: d.accent, capital: d.capital,
      extent: extents[d.slug] ?? null,
      rulers: rs.filter((r) => r.dynastySlug === d.slug).map((r) => ({ id: r.id, name: r.name, start: r.start, end: r.end })),
    })),
  }
})
