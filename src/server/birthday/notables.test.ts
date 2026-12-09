import assert from 'node:assert/strict'
import test from 'node:test'
import type { Notable } from '../../data/notables'
import { NOTABLES_PER_GROUP, birthdayNotables } from './notables'

const n = (i: number, kind: Notable['kind']): Notable => ({ q: `Q${i}`, kind, y: 1900 + i, m: 1, d: 1, name: `نام ${i}`, article: `مقاله ${i}`, links: 100 - i })

test('grouped by kind, capped per group, the total counts all; each cites its Wikipedia article and Wikidata item', () => {
  const list = [...Array.from({ length: 20 }, (_, i) => n(i, 'birth')), n(50, 'death'), n(60, 'event')]
  const r = birthdayNotables(1, 1, list)
  assert.equal(r.total, 22)
  assert.equal(r.births.length, NOTABLES_PER_GROUP)
  assert.deepEqual([r.deaths.length, r.events.length], [1, 1])
  assert.equal(r.births[0].name, 'نام 0')
  assert.equal(r.events[0].href, 'https://fa.wikipedia.org/wiki/%D9%85%D9%82%D8%A7%D9%84%D9%87_60')
  assert.deepEqual(r.events[0].sources.map((s) => s.url), [r.events[0].href, 'https://www.wikidata.org/wiki/Q60'])
  assert.equal(r.births[0].about, undefined)
})

test('a real day has notables; an empty list gives empty groups', () => {
  assert.ok(birthdayNotables(10, 26).total > 0)
  assert.deepEqual(birthdayNotables(1, 1, []), { events: [], births: [], deaths: [], total: 0 })
})
