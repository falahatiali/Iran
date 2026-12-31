import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { OFF_MAP, PLACES, STOPS } from './places'
import { SAFARNAMEH_TEXT } from './readAll'

const letters = '\u0600-\u06FF'
const has = (t: string, name: string, find?: string) => (find ? new RegExp(find) : new RegExp(`(?<![${letters}])${name}(?![${letters}])`)).test(t)
const words = (n: number) => `${SAFARNAMEH_TEXT[n].title}\n${SAFARNAMEH_TEXT[n].text}`

test('the stored text is the whole book: a hundred sections, none empty', () => {
  for (let n = 1; n <= 100; n++) { assert.ok(SAFARNAMEH_TEXT[n], `section ${n}`); assert.ok(SAFARNAMEH_TEXT[n].title.length > 1 && SAFARNAMEH_TEXT[n].text.length > 50, `section ${n} empty`) }
})
test('every mapped place is named in the section where it is opened', () => {
  for (const s of STOPS) {
    const p = PLACES.find((x) => x.id === s.place)
    assert.ok(p, `unknown place ${s.place}`)
    assert.ok(has(words(s.section), p.name, s.find), `«${p.name}» is not in section ${s.section}`)
  }
})
test('the route never goes back in the book, and every place is used and has a source', () => {
  for (let i = 1; i < STOPS.length; i++) assert.ok(STOPS[i].section >= STOPS[i - 1].section, `order at ${i}`)
  assert.deepEqual([...new Set(STOPS.map((s) => s.place))].sort(), PLACES.map((p) => p.id).sort())
  assert.equal(new Set(PLACES.map((p) => p.id)).size, PLACES.length)
  for (const p of PLACES) {
    assert.ok(p.source.kind === 'site' ? p.source.slug : /^Q\d+$/.test(p.source.qid), p.id)
    assert.ok(p.lat > 10 && p.lat < 50 && p.lon > 18 && p.lon < 80, `${p.id} is outside the base map`)
    if (p.certainty === 'uncertain') assert.ok(p.note, `${p.id} is uncertain and says why`)
  }
})
test('coordinates from the site’s own city data are exactly the site’s', () => {
  const rows = (JSON.parse(readFileSync('public/data/cities-index.json', 'utf8')) as { cities: [string, string, string, string, number, number, number][] }).cities
  for (const p of PLACES) {
    if (p.source.kind !== 'site') continue
    const row = rows.find((r) => r[0] === (p.source as { slug: string }).slug)
    assert.ok(row, `${p.id}: the site has no town ${(p.source as { slug: string }).slug}`)
    assert.equal(p.lat, row[5]); assert.equal(p.lon, row[6])
  }
})
test('the places left off are named in their section and each says why', () => {
  for (const o of OFF_MAP) { assert.ok(has(words(o.section), o.name), `«${o.name}» is not in section ${o.section}`); assert.ok(o.why.length > 20) }
  for (const o of OFF_MAP) assert.ok(!PLACES.some((p) => p.name === o.name))
})
