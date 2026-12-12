/* Builds the home page's gateway (lib/home/gateway) from the site's own data: counts, the road of dynasties and a
 * few samples, never written by hand. Server only: the data modules it reads must not reach the browser, so the
 * server function (server/homeApi.ts) loads this file inside its handler. */
import { getRepositories } from '../db/factory'
import { buildJourneys } from '../journeys'
import { cityIndex } from '../cities/generated'
import { featuredKings } from '../../data/featured'
import { CATALOG as CIVS } from '../../data/civilizations/catalog'
import { CATALOG as FESTIVALS } from '../../data/festivals/catalog'
import { names } from '../../data/names'
import { readyStories } from '../../data/shahnameh'
import { BOOKS } from '../../data/library'
import { isReady } from '../../data/library/types'
import { provinces } from '../../data/provinces'
import { spread, type Gateway } from '../../lib/home/gateway'
import { firstSentence, GREAT_STATIONS, type RoadLink } from '../../lib/home/road'

export async function buildGateway(): Promise<Gateway> {
  const repo = getRepositories()
  const [ds, rs, es] = await Promise.all([repo.dynasties.list(), repo.rulers.list(), repo.events.list()])
  const dynName = new Map(ds.map((d) => [d.slug, d.name]))
  const kings = Object.values(featuredKings)

  // the dossiers of each dynasty's rulers, in the order of their reigns
  const dynOf = new Map(rs.map((r) => [r.id, r.dynastySlug]))
  const slugOfName = new Map(ds.map((d) => [d.name, d.slug]))
  const dossiers = new Map<string, RoadLink[]>()
  for (const k of [...kings].sort((a, b) => a.span[0] - b.span[0])) {
    const dyn = dynOf.get(k.slug) ?? slugOfName.get(k.dynastyName.fa)
    if (!dyn) continue
    dossiers.set(dyn, [...(dossiers.get(dyn) ?? []), { href: `/king/${k.slug}`, title: k.name.fa }])
  }

  // the sample keeps to events before the present generation: the home page is not the place for today's politics
  const major = es.filter((e) => e.importance === 'major' && e.year < 1950).sort((a, b) => a.year - b.year)

  return {
    counts: {
      dynasties: ds.length, rulers: rs.length, events: es.length, dossiers: kings.length, civilizations: CIVS.length,
      festivals: FESTIVALS.length, names: names.length, cities: cityIndex.length, stories: readyStories.length,
      books: BOOKS.filter(isReady).length, provinces: provinces.length,
    },
    road: [...ds].sort((a, b) => a.start - b.start).map((d) => ({
      slug: d.slug, name: d.name, start: d.start, end: d.end, era: d.era, capital: d.capital, accent: d.accent,
      rulers: rs.filter((r) => r.dynastySlug === d.slug).length, great: GREAT_STATIONS.includes(d.slug),
      line: firstSentence(d.summary), kings: dossiers.get(d.slug) ?? [],
    })),
    civilizations: spread(CIVS, 4).map((c) => ({ href: `/civilizations/${c.slug}`, title: c.name })),
    festivals: [...FESTIVALS].sort((a, b) => Number(b.kind === 'great') - Number(a.kind === 'great')).slice(0, 4).map((f) => ({ href: `/festivals/${f.slug}`, title: f.name })),
    events: spread(major, 6).map((e) => ({ id: e.id, title: e.title, year: e.year, dynasty: dynName.get(e.dynastySlug) ?? '' })),
    stories: spread(readyStories, 6).map((s) => ({ href: `/shahnameh/${s.slug}`, title: s.title })),
    books: BOOKS.filter(isReady).map((b) => ({ href: b.href, title: b.title })),
    shelf: BOOKS.filter(isReady).map((b) => ({ href: b.href, title: b.title, author: b.author, cover: b.slug })),
    names: spread(names, 8).map((n) => ({ href: `/name/${n.slug}`, title: n.name })),
    cities: [...cityIndex].sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0)).slice(0, 8).map((c) => ({ href: `/city/${c.slug}`, title: c.name })),
    journeys: buildJourneys().map((j) => ({ slug: j.slug, title: j.title, pitch: j.pitch, steps: j.steps.length, unit: j.unit, accent: j.accent })),
  }
}
