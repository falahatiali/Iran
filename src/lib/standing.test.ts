import assert from 'node:assert/strict'
import { test } from 'node:test'
import { NO_DEEDS, RANKS, WORTH, standingOf } from './standing'

test('standing: nothing done is the first rank, with every line at zero', () => {
  const s = standingOf(NO_DEEDS)
  assert.equal(s.points, 0)
  assert.equal(s.rank.level, 1)
  assert.equal(s.next?.level, 2)
  assert.equal(s.progress, 0)
  assert.equal(s.toNext, RANKS[1].from)
  assert.equal(s.lines.length, WORTH.length)
  assert.ok(s.lines.every((l) => l.points === 0))
})

test('standing: the points are the sum of the lines, and each line is count times worth', () => {
  const s = standingOf({ completed: 3, started: 2, stamps: 1, gold: 1, comments: 2, posts: 4, likes: 7, contributions: 1, days: 5 })
  assert.equal(s.points, 30 + 4 + 15 + 80 + 10 + 12 + 7 + 50 + 10)
  assert.equal(s.points, s.lines.reduce((a, l) => a + l.points, 0))
  for (const l of s.lines) assert.equal(l.points, l.count * l.each)
})

test('standing: a rank begins exactly at its threshold; the top rank has no next', () => {
  for (const r of RANKS) {
    assert.equal(standingOf({ likes: r.from }).rank.level, r.level)
    if (r.from > 0) assert.equal(standingOf({ likes: r.from - 1 }).rank.level, r.level - 1)
  }
  const top = standingOf({ likes: 1_000_000 })
  assert.equal(top.next, null); assert.equal(top.progress, 100); assert.equal(top.toNext, 0)
  const mid = standingOf({ likes: 100 })
  assert.equal(mid.rank.title, 'مسافر'); assert.equal(mid.progress, 50); assert.equal(mid.toNext, 50)
})

test('standing: broken numbers count as nothing', () => {
  const s = standingOf({ completed: -4, stamps: Number.NaN, likes: 2.9, posts: undefined })
  assert.equal(s.points, 2)
})

test('standing: ranks rise, levels are 1..n', () => {
  RANKS.forEach((r, i) => { assert.equal(r.level, i + 1); if (i) assert.ok(r.from > RANKS[i - 1].from) })
})
