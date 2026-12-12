import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cardModel } from './card'
import type { DayResult, Feedback } from './game'

const miss = (name: string, sameDynasty: boolean, direction: Feedback['direction']): Feedback => ({ id: name, name, correct: false, sameDynasty, direction, gap: 40 })
const hit: Feedback = { id: 'darius-i', name: 'داریوش بزرگ', correct: true, sameDynasty: true, direction: 'same', gap: 0 }

test('a won card: number, day, score, one tile per guess, title, points and the run', () => {
  const r: DayResult = { guesses: [miss('نادرشاه', false, 'earlier'), miss('کمبوجیه', true, 'later'), hit], done: true, won: true }
  const c = cardModel('2026-12-08', r, 3)
  assert.equal(c.number, 'شمارهٔ ۵')
  assert.match(c.day, /آذر ۱۴۰۵$/)
  assert.deepEqual([c.won, c.score, c.scoreNote], [true, '۳ از ۶', 'با ۳ حدس'])
  assert.deepEqual(c.tiles, [{ kind: 'wrong', arrow: 'earlier' }, { kind: 'close', arrow: 'later' }, { kind: 'right', arrow: null }])
  assert.equal(c.candles, 4)
  assert.equal(c.rank, 'تاریخ‌نگار')
  assert.equal(c.points, '۴۸۰')
  assert.equal(c.streak, '۳ روز پیاپی')
  assert.equal(c.fileName, 'chistan-5.png')
})

test('a first-guess win on its own day has no run line', () => {
  const c = cardModel('2026-12-04', { guesses: [hit], done: true, won: true }, 1)
  assert.deepEqual([c.score, c.scoreNote, c.streak, c.points], ['۱ از ۶', 'با نخستین حدس', null, '۶۰۰'])
})

test('a lost card has no title, points or run', () => {
  const r: DayResult = { guesses: Array.from({ length: 6 }, (_, i) => miss(`شاه ${i}`, false, 'later')), done: true, won: false }
  const c = cardModel('2026-12-08', r, 0)
  assert.deepEqual([c.won, c.score, c.rank, c.points, c.streak, c.candles, c.tiles.length], [false, 'ناگشوده', null, null, null, 0, 6])
})

test('the card never carries a name: neither the answer nor a guess', () => {
  const r: DayResult = { guesses: [miss('نادرشاه', false, 'earlier'), hit], done: true, won: true }
  const text = JSON.stringify(cardModel('2026-12-08', r, 2))
  for (const name of ['نادرشاه', 'داریوش', 'darius']) assert.ok(!text.includes(name), name)
})
