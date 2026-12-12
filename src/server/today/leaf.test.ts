import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseKey } from '../../lib/birthday/date'
import { YEAR_KEYS } from '../../lib/today/day'
import { WRITTEN_LEAVES } from '../../data/today/leaves'
import { ALSO_CAP, buildLeaf, leadRank, ofTheDay } from './leaf'

const YEAR = 1405
const leaves = YEAR_KEYS.map((k) => buildLeaf(parseKey(k)!, YEAR))

test('every day of the year has a leaf of its own, with a sourced lead of that very day', () => {
  assert.equal(leaves.length, 366)
  for (const l of leaves) {
    assert.ok(l.lead.title.trim(), l.key)
    assert.ok(l.lead.date.trim(), l.key)
    assert.ok(l.lead.sources.length > 0, `${l.key} has no source`)
    assert.ok(l.lead.sources.every((s) => s.title), l.key)
    assert.ok(l.lead.href, l.key)
    assert.ok(l.lead.ago >= 0, l.key)
    assert.ok(l.also.length <= ALSO_CAP, l.key)
    assert.ok(!l.also.some((a) => a.id === l.lead.id), `${l.key} repeats its lead`)
    assert.ok(parseKey(l.prev) && parseKey(l.next), l.key)
  }
})

test('nothing is borrowed from a nearby day', () => {
  for (const k of YEAR_KEYS) for (const it of ofTheDay(parseKey(k)!, YEAR).items) assert.equal(it.offset, 0, `${k} ${it.id}`)
})

test('a dossier of this site opens the leaf wherever it has an entry on the day', () => {
  const own = leaves.filter((l) => l.lead.own)
  assert.ok(own.length >= 100, `only ${own.length} leaves open with a dossier entry`)
  for (const l of own) { assert.equal(l.lead.external, false, l.key); assert.match(l.lead.href, /^\//, l.key) }
  for (const k of YEAR_KEYS) {
    const items = ofTheDay(parseKey(k)!, YEAR).items
    for (let i = 1; i < items.length; i++) assert.ok(leadRank(items[i - 1]) >= leadRank(items[i]), k)
  }
})

test('21 Azar: the sugar merchants of 1284, as the Mashruteh dossier dates it', () => {
  const l = buildLeaf({ m: 9, d: 21 }, YEAR)
  assert.equal(l.lead.id, 'site:mashruteh:t1905')
  assert.equal(l.lead.date, '۲۱ آذر ۱۲۸۴')
  assert.equal(l.lead.ago, 121)
  assert.equal(l.lead.href, '/event/mashruteh')
  assert.ok(l.lead.lens)
  assert.equal(l.gregorian, '۱۲ دسامبر')
  assert.ok(l.also.some((a) => a.id === 'site:khosrow-ii:nineveh'))
})

test('a written leaf stands on an entry of its own day, once per day', () => {
  assert.equal(new Set(WRITTEN_LEAVES.map((w) => w.key)).size, WRITTEN_LEAVES.length)
  for (const w of WRITTEN_LEAVES) {
    const md = parseKey(w.key)
    assert.ok(md, w.key)
    const l = buildLeaf(md, YEAR)
    assert.equal(l.lead.id, `site:${w.entry}`, `${w.key}: the entry is not on this day`)
    assert.equal(l.lead.title, w.title)
    assert.equal(l.lead.text, w.story)
    assert.equal(l.lead.lens, w.lens)
  }
})

test('30 Esfand has a leaf in a year without one', () => {
  const l = buildLeaf({ m: 12, d: 30 }, YEAR)
  assert.equal(l.key, '12-30')
  assert.equal(l.next, '01-01')
})
