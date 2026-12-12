import assert from 'node:assert/strict'
import { test } from 'node:test'
import { quizWeek, type QuizState } from './quiz'

test('the quiz week is the seven days ending today, each marked by its answer', () => {
  const s: QuizState = { days: { '2026-12-10': { choice: 1, correct: true }, '2026-12-08': { choice: 2, correct: false }, '2026-11-01': { choice: 3, correct: true } } }
  const w = quizWeek(s, '2026-12-10')
  assert.deepEqual(w.map((d) => d.date), ['2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'])
  assert.deepEqual(w.map((d) => d.mark), ['none', 'none', 'none', 'none', 'lost', 'none', 'won'])
  assert.deepEqual(w.map((d) => d.today), [false, false, false, false, false, false, true])
  assert.deepEqual(quizWeek(s, 'not-a-day'), [])
})
