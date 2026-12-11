import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { pickForDay, spread } from '../../lib/home/gateway'
import { GREAT_STATIONS } from '../../lib/home/road'
import { getRepositories } from '../db/factory'
import { buildGateway } from './buildGateway'

test('the gateway counts what the data holds and links only real things', async () => {
  const g = await buildGateway()
  const repo = getRepositories()
  const [ds, rs, es] = await Promise.all([repo.dynasties.list(), repo.rulers.list(), repo.events.list()])
  assert.deepEqual([g.counts.dynasties, g.counts.rulers, g.counts.events], [ds.length, rs.length, es.length])
  const years = g.events.map((e) => e.year)
  assert.deepEqual(years, [...years].sort((a, b) => a - b))
  assert.ok(years.every((y) => y < 1950))
  assert.ok(g.cities.length && g.names.length && g.books.length && g.stories.length && g.journeys.length && g.civilizations.length && g.festivals.length)
})

test('the road holds every dynasty once, in the order of time, with every dossier on its own stop', async () => {
  const g = await buildGateway()
  const repo = getRepositories()
  const [ds, rs] = await Promise.all([repo.dynasties.list(), repo.rulers.list()])
  assert.deepEqual(g.road.map((s) => s.slug).sort(), ds.map((d) => d.slug).sort())
  const starts = g.road.map((s) => s.start)
  assert.deepEqual(starts, [...starts].sort((a, b) => a - b))
  assert.equal(g.road.reduce((n, s) => n + s.rulers, 0), rs.length)
  assert.deepEqual(g.road.filter((s) => s.great).map((s) => s.slug).sort(), [...GREAT_STATIONS].sort(), 'every great station is a real dynasty')
  const summary = new Map(ds.map((d) => [d.slug, d.summary]))
  for (const s of g.road) {
    assert.ok(s.line.length > 20 && summary.get(s.slug)!.startsWith(s.line), `the line of ${s.slug} is the opening of its own summary`)
    if (s.great) assert.ok(s.line.length <= 260, `${s.slug}: ${s.line.length}`)
  }
  const dossiers = g.road.flatMap((s) => s.kings)
  assert.equal(dossiers.length, g.counts.dossiers, 'every dossier stands on one stop')
  assert.equal(new Set(dossiers.map((k) => k.href)).size, dossiers.length)
  const dynOf = new Map(rs.map((r) => [r.id, r.dynastySlug]))
  for (const s of g.road) for (const k of s.kings) assert.equal(dynOf.get(k.href.replace('/king/', '')) ?? s.slug, s.slug, k.href)
})

test('the home page photos are local files with a line in the attribution list', () => {
  const attribution = readFileSync('public/media/ATTRIBUTION.txt', 'utf8')
  for (const f of ['home/apadana-720.avif', 'home/apadana-1200.avif', 'home/apadana-720.webp', 'home/apadana-1200.webp', 'persepolis/gate-640.webp', 'persepolis/gate-1200.webp', 'cyrus-cylinder-daderot-cc0.avif']) {
    assert.ok(existsSync(`public/media/${f}`), f)
  }
  assert.match(attribution, /home\/apadana/)
})

test('the browser never receives the gateway builder: the server function loads it inside its handler', () => {
  const src = readFileSync('src/server/homeApi.ts', 'utf8')
  assert.deepEqual([...src.matchAll(/^import .* from '(.*)'$/gm)].map((m) => m[1]), ['@tanstack/react-start'])
})

test('spread keeps order and both ends; pickForDay is stable for a day', () => {
  assert.deepEqual(spread([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), [1, 5, 9])
  assert.deepEqual(spread([1, 2], 5), [1, 2])
  assert.equal(pickForDay(['a', 'b', 'c'], '2026-12-11'), pickForDay(['a', 'b', 'c'], '2026-12-11'))
  assert.equal(pickForDay([], 'x'), undefined)
})
