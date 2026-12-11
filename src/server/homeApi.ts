/* The home page's gateway (lib/home/gateway): counts and samples read from the site's own data, never written by
 * hand. The same for every reader, so the page stays prerendered and cacheable. */
import { createServerFn } from '@tanstack/react-start'
import { getRepositories } from './db/factory'
import { buildJourneys } from './journeys'
import { cityIndex } from './cities/generated'
import { featuredKings } from '../data/featured'
import { CATALOG as CIVS } from '../data/civilizations/catalog'
import { PHOTOS as CIV_PHOTOS } from '../data/civilizations/photos'
import { CATALOG as FESTIVALS } from '../data/festivals/catalog'
import { PHOTOS as FESTIVAL_PHOTOS } from '../data/festivals/photos'
import { names } from '../data/names'
import { readyStories } from '../data/shahnameh'
import { BOOKS } from '../data/library'
import { isReady } from '../data/library/types'
import { provinces } from '../data/provinces'
import { cardImage, spread, type Gateway, type GatewayDossier } from '../lib/home/gateway'

const credit = (author: string, license: string) => `${author}، ${license}`

export async function buildGateway(): Promise<Gateway> {
  const repo = getRepositories()
  const [ds, rs, es] = await Promise.all([repo.dynasties.list(), repo.rulers.list(), repo.events.list()])
  const dynName = new Map(ds.map((d) => [d.slug, d.name]))
  const kings = Object.values(featuredKings)

  // one dossier with a photo (its portrait, else its first one) per dynasty, in the order of time
  const seen = new Set<string>()
  const dossiers: GatewayDossier[] = []
  for (const k of [...kings].sort((a, b) => a.span[0] - b.span[0])) {
    const p = (k.hero && k.photos?.find((x) => x.id === k.hero)) || k.photos?.[0]
    if (!p || seen.has(k.dynastyName.fa)) continue
    seen.add(k.dynastyName.fa)
    dossiers.push({ slug: k.slug, name: k.name.fa, dynasty: k.dynastyName.fa, reign: k.reign.fa, photo: { src: cardImage(p.src), alt: p.caption.fa, credit: credit(p.author, p.license) } })
  }

  // the sample keeps to events before the present generation: the home page is not the place for today's politics
  const major = es.filter((e) => e.importance === 'major' && e.year < 1950).sort((a, b) => a.year - b.year)

  return {
    counts: {
      dynasties: ds.length, rulers: rs.length, events: es.length, dossiers: kings.length, civilizations: CIVS.length,
      festivals: FESTIVALS.length, names: names.length, cities: cityIndex.length, stories: readyStories.length,
      books: BOOKS.filter(isReady).length, provinces: provinces.length,
    },
    dynasties: ds.map((d) => ({ slug: d.slug, name: d.name, start: d.start, end: d.end, accent: d.accent, rulers: rs.filter((r) => r.dynastySlug === d.slug).length })),
    dossiers: spread(dossiers, 12),
    civilizations: CIVS.flatMap((c) => {
      const p = CIV_PHOTOS[c.slug]?.[0]
      return p ? [{ href: `/civilizations/${c.slug}`, title: c.name, sub: c.spanLabel, photo: { src: p.src, alt: p.caption, credit: credit(p.author, p.license) } }] : []
    }).slice(0, 6),
    festivals: [...FESTIVALS].sort((a, b) => Number(b.kind === 'great') - Number(a.kind === 'great')).flatMap((f) => {
      const p = FESTIVAL_PHOTOS[f.slug]?.[0]
      return p ? [{ href: `/festivals/${f.slug}`, title: f.name, sub: f.dateLabel, photo: { src: p.src.replace(/\.webp$/, '-640.webp'), alt: p.caption, credit: credit(p.author, p.license) } }] : []
    }).slice(0, 4),
    events: spread(major, 8).map((e) => ({ id: e.id, title: e.title, year: e.year, dynasty: dynName.get(e.dynastySlug) ?? '' })),
    stories: spread(readyStories, 6).map((s) => ({ href: `/shahnameh/${s.slug}`, title: s.title })),
    books: BOOKS.filter(isReady).map((b) => ({ href: b.href, title: b.title })),
    names: spread(names, 8).map((n) => ({ href: `/name/${n.slug}`, title: n.name })),
    cities: [...cityIndex].sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0)).slice(0, 8).map((c) => ({ href: `/city/${c.slug}`, title: c.name })),
    journeys: buildJourneys().map((j) => ({ slug: j.slug, title: j.title, pitch: j.pitch, steps: j.steps.length, unit: j.unit, accent: j.accent })),
  }
}

export const getHomeGateway = createServerFn({ method: 'GET' }).handler(buildGateway)
