import assert from 'node:assert/strict'
import { test } from 'node:test'
import { knownPaths } from '../doors/links'
import { COURSE } from './course'
import { ORDER_POOL, pickCards } from './order'
import { PLAY_PAGES } from './pages'
import { busiestCenturies, longestDynasties, longestReigns, mostRulers } from './records'
import { WHO_PROFILES, WHO_QUESTIONS, whoResult } from './whoami'

test('every link of the course, the profiles and the records exists', () => {
  const known = knownPaths()
  const bad: string[] = []
  for (const d of COURSE) for (const l of d.links) if (!known.has(l.href)) bad.push(`course ${d.day}: ${l.href}`)
  for (const p of WHO_PROFILES) if (!known.has(p.href)) bad.push(`who ${p.id}: ${p.href}`)
  for (const r of [...longestReigns(), ...longestDynasties(), ...mostRulers()]) if (r.href && !known.has(r.href)) bad.push(`record ${r.label}: ${r.href}`)
  assert.deepEqual(bad, [])
  assert.equal(new Set(PLAY_PAGES.map((p) => p.path)).size, PLAY_PAGES.length)
})

test('the order game picks five distinct, well-spaced events, the same for the same seed', () => {
  assert.ok(ORDER_POOL.length >= 20)
  for (const seed of [1, 20261212, 999]) {
    const a = pickCards(seed)
    assert.equal(a.length, 5)
    assert.deepEqual(a, pickCards(seed))
    const years = a.map((c) => c.year).sort((x, y) => x - y)
    for (let i = 1; i < years.length; i++) assert.ok(years[i] - years[i - 1] >= 25)
  }
})

test('the quiz gives a result for any answers and the records are sorted', () => {
  assert.equal(whoResult(WHO_QUESTIONS.map(() => 0)).length, WHO_PROFILES.length)
  const r = longestReigns().map((x) => Number(x.value))
  assert.deepEqual(r, [...r].sort((a, b) => b - a))
  assert.equal(busiestCenturies().length, 6)
})
