import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynastyCount, figureCount, inCatalog, stampHref, stampLabel } from './catalog'
import { CATALOG } from './testkit'
import { passportCatalog } from '../../server/passport/catalog'
import { dynasties } from '../../data/dynasties'

test('labels and links come from the catalog; unknown stamps have no label', () => {
  assert.equal(stampLabel(CATALOG, 'dynasty:elam'), 'elam')
  assert.equal(stampLabel(CATALOG, 'figure:king-3'), 'فرمانروا 3')
  assert.equal(stampLabel(CATALOG, 'quiz'), 'آزمونک روز')
  assert.equal(stampLabel(CATALOG, 'dynasty:atlantis'), null)
  assert.equal(inCatalog(CATALOG, 'figure:nobody'), false)
  assert.equal(inCatalog(CATALOG, 'today'), true)
  assert.equal(stampHref('dynasty:elam'), '/dynasty/elam')
  assert.equal(stampHref('figure:cyrus-ii'), '/king/cyrus-ii')
  assert.equal(stampHref('quiz-week'), '/quiz')
})

test('the real catalog: every dynasty once, eras in time order, dynasties in time order, names from the data', () => {
  const c = passportCatalog()
  assert.equal(dynastyCount(c), dynasties.length)
  assert.deepEqual(c.eras.map((e) => e.id), ['ancient', 'classical', 'medieval', 'early-modern', 'modern'])
  for (const e of c.eras) {
    const starts = e.dynasties.map((d) => d.start)
    assert.deepEqual(starts, [...starts].sort((a, b) => a - b), e.id)
  }
  const achaemenids = c.eras[0].dynasties.find((d) => d.slug === 'achaemenids')!
  assert.equal(achaemenids.name, dynasties.find((d) => d.slug === 'achaemenids')!.name)
  assert.equal(figureCount(c), dynasties.reduce((n, d) => n + d.rulers.length, 0))
  assert.equal(stampLabel(c, 'figure:cyrus-ii'), dynasties.flatMap((d) => d.rulers).find((r) => r.id === 'cyrus-ii')!.name)
})
