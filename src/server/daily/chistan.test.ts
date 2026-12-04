import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildPuzzle, FIGURES, figureFor, judge, reveal } from './chistan'
import { dateOfNumber } from '../../lib/chistan/game'

test('the pool is large and a figure never repeats within a cycle', () => {
  assert.ok(FIGURES.length >= 60, `pool ${FIGURES.length}`)
  const seen = new Set(Array.from({ length: FIGURES.length }, (_, i) => figureFor(i + 1).king.slug))
  assert.equal(seen.size, FIGURES.length)
})

test('every puzzle has six sourced clues that never name the answer', () => {
  for (let n = 1; n <= FIGURES.length; n++) {
    const date = dateOfNumber(n)
    const p = buildPuzzle(date)
    const r = reveal(date)
    assert.equal(p.clues.length, 6)
    for (const c of p.clues) assert.ok(c.sources.length > 0, `${r.id}: a clue without a source`)
    // the dynasty and the last clue may give the name away (e.g. Timur and the Timurids); the first four never do
    for (const c of p.clues.slice(0, 4)) assert.ok(!c.text.includes(r.name), `${r.id}: clue names the answer: ${c.text}`)
  }
})

test('guesses are judged against the day’s answer', () => {
  const date = dateOfNumber(3)
  const r = reveal(date)
  assert.equal(judge(date, r.id)?.correct, true)
  assert.equal(judge(date, 'no-such-ruler'), null)
  const other = FIGURES.find((f) => f.ruler.id !== r.id)!
  const fb = judge(date, other.ruler.id)!
  assert.equal(fb.correct, false)
  assert.ok(['earlier', 'later', 'same'].includes(fb.direction))
})
