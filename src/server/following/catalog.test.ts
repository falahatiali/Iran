import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../../data/dynasties'
import { provinces } from '../../data/provinces'
import { createCatalog, followCatalog, SUGGEST_MIN_DAYS } from './catalog'
import { buildIndex } from './anniversaries'

const catalog = followCatalog()

test('every ruler, dynasty, place and province can be followed, and the event pages that tell dated days', () => {
  assert.ok(catalog.has('king:reza-shah') && catalog.has('king:cyrus-ii'))
  for (const d of dynasties) assert.ok(catalog.has(`dynasty:${d.slug}`), d.slug)
  for (const p of provinces) assert.ok(catalog.has(`province:${p.slug}`), p.slug)
  assert.ok(catalog.has('place:bisotun'))
  for (const e of ['mashruteh', '28-mordad', 'jashn-2500', 'dey-1404']) assert.ok(catalog.has(`event:${e}`), e)
  for (const k of ['king:nobody', 'event:carrhae-x', 'queen:x', 'king:Reza', 42]) assert.equal(catalog.has(k), false, String(k))
})

test('an entry: its name, page, a note and how many days it has', () => {
  const r = catalog.get('king:reza-shah')!
  assert.equal(r.path, '/king/reza-shah')
  assert.match(r.note!, /پهلوی/)
  assert.ok(r.anniversaries > 0)
  assert.equal(catalog.get('king:nobody'), null)
})

test('related pages: never the entry itself, never twice, at most four', () => {
  for (const k of ['king:darius-i', 'dynasty:pahlavis', 'province:tehran', 'place:bisotun', 'event:mashruteh'] as const) {
    const f = catalog.followed(k)!
    assert.ok(f.related.length <= 4, k)
    assert.ok(!f.related.some((r) => r.path === f.path), k)
    assert.equal(new Set(f.related.map((r) => r.path)).size, f.related.length, k)
  }
  assert.ok(catalog.followed('king:darius-i')!.related.some((r) => r.path === '/place/bisotun'))
  assert.equal(catalog.followed('king:nobody'), null)
})

test('suggestions: entries with a few days, one of each kind first, none already followed', () => {
  const s = catalog.suggestions(new Set())
  assert.equal(s.length, 6)
  assert.ok(s.every((f) => f.anniversaries >= SUGGEST_MIN_DAYS))
  const firstKinds = s.slice(0, new Set(s.map((f) => f.kind)).size).map((f) => f.kind)
  assert.equal(new Set(firstKinds).size, firstKinds.length, 'the first round has no kind twice')
  const skip = new Set(s.slice(0, 2).map((f) => f.key))
  assert.ok(catalog.suggestions(skip).every((f) => !skip.has(f.key)))
})

test('with no days anywhere there is nothing to suggest', () => {
  assert.deepEqual(createCatalog(buildIndex([], [], {})).suggestions(new Set()), [])
})
