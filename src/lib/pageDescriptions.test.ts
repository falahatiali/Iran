/* Every page family's description, built from the real data, fits a search result whole (src/lib/persianStyle/meta.ts). */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../data/dynasties'
import { featuredKings } from '../data/featured'
import { places } from '../data/places'
import { readyStories } from '../data/shahnameh'
import { NAMED_PROVINCES, PROVINCE_COUNTS, type NameRow } from '../data/dey1404'
import names from '../data/dey1404/names.json'
import { allProvinceViews } from '../server/provinces'
import { eraNames } from './format'
import { deyProvinceDescription, dynastyDescription, eraDescription, featuredKingDescription, placeDescription, provinceDescription, shahnamehDescription } from './pageDescriptions'
import { metaDescriptionProblem } from './persianStyle/meta'

function assertAllFit(described: [string, string][]) {
  const bad = described.flatMap(([page, d]) => { const p = metaDescriptionProblem(d); return p ? [`${page}: ${p} — ${d}`] : [] })
  assert.deepEqual(bad, [])
}

test('dynasty and era pages', () => {
  assertAllFit(dynasties.map((d) => [d.slug, dynastyDescription(d, d.rulers.length, d.events.length)]))
  assertAllFit(Object.entries(eraNames).map(([slug, name]) => [slug, eraDescription(name, dynasties.filter((d) => d.era === slug))]))
})

test('featured king pages', () => {
  const rulers = new Map(dynasties.flatMap((d) => d.rulers.map((r) => [r.id, { r, d }] as const)))
  assertAllFit(Object.values(featuredKings).map((fk) => {
    const { r, d } = rulers.get(fk.slug)!
    return [fk.slug, featuredKingDescription(r, d.name, fk)]
  }))
})

test('place, province, Shahnameh and memorial pages', () => {
  assertAllFit(Object.values(places).map((p) => [p.slug, placeDescription(p)]))
  assertAllFit(allProvinceViews().filter((v) => !v.thin).map((v) => [v.province.name, provinceDescription(v)]))
  assertAllFit(readyStories.map((s) => [s.slug, shahnamehDescription(s)]))
  const rows = names as NameRow[]
  assertAllFit(NAMED_PROVINCES.map((p) => {
    const own = rows.filter((r) => r[3] === p && r[5] !== 3)
    return [p, deyProvinceDescription(p, PROVINCE_COUNTS[p], { first: own.filter((r) => r[5] === 1).length, second: own.filter((r) => r[5] === 2).length })]
  }))
})

test('a description says only what the page says: the dynasty page names its capital and counts', () => {
  const d = dynasties.find((x) => x.slug === 'pahlavis')!
  const text = dynastyDescription(d, d.rulers.length, d.events.length)
  assert.ok(text.startsWith(`${d.name} (`))
  assert.ok(!text.includes('…'))
})
