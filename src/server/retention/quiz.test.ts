import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dailyQuiz, distractors, judgeQuiz, playableDay } from './quiz'
import { EMPTY_QUIZ, parseQuizState, quizStats, recordAnswer } from '../../lib/retention/quiz'

const days = Array.from({ length: 40 }, (_, i) => ({ y: 2027, m: 1 + Math.floor(i / 4), d: 1 + (i % 4) * 7 }))

test('a day always gives the same question; four distinct years, oldest first, one of them right', () => {
  for (const d of days) {
    const q = dailyQuiz(d)!
    assert.deepEqual(dailyQuiz(d), q)
    assert.equal(q.options.length, 4)
    assert.equal(new Set(q.options).size, 4)
    assert.deepEqual(q.options, [...q.options].sort((a, b) => a - b))
    const v = judgeQuiz(d, q.options[0])!
    assert.ok(q.options.includes(v.year))
    assert.equal(judgeQuiz(d, v.year)!.correct, true)
  }
})

test('the question never carries its answer: no year, no date text, no link in what the page gets', () => {
  for (const d of days) {
    const q = dailyQuiz(d)!
    const v = judgeQuiz(d, 0)!
    assert.doesNotMatch(q.prompt, /[0-9۰-۹]/)
    if (q.page) assert.doesNotMatch(q.page, /[0-9۰-۹]/)
    const wire = JSON.stringify(q)
    assert.ok(!wire.includes(v.when) && !wire.includes(v.href) && !('year' in q) && !('answer' in q))
  }
})

test('wrong years stay near the right one and never hit it or year zero', () => {
  let i = 0
  const rand = () => ((i = (i * 9301 + 49297) % 233280) / 233280)
  for (const y of [1953, 1501, 224, -550]) {
    const w = distractors(y, rand)
    assert.equal(new Set(w).size, 3)
    for (const x of w) { assert.notEqual(x, y); assert.notEqual(x, 0); assert.ok(Math.abs(x - y) <= 250) }
  }
})

test('playable days: real dates up to today in Tehran, from the first day of the quiz', () => {
  const now = new Date('2027-03-10T12:00:00Z')
  assert.deepEqual(playableDay('2027-03-10', now), { y: 2027, m: 3, d: 10 })
  assert.equal(playableDay('2027-03-11', now), null)
  assert.equal(playableDay('2026-11-30', now), null)
  assert.equal(playableDay('2027-02-30', now), null)
  assert.equal(playableDay(undefined, now), null)
})

test('streak: consecutive right answers ending today or yesterday; a day is answered once', () => {
  let s = EMPTY_QUIZ
  for (const [d, ok] of [['2027-01-01', true], ['2027-01-02', true], ['2027-01-03', false], ['2027-01-04', true], ['2027-01-05', true], ['2027-01-06', true]] as const) s = recordAnswer(s, d, 1, ok)
  assert.equal(recordAnswer(s, '2027-01-06', 2, false), s)
  assert.deepEqual(quizStats(s, '2027-01-06'), { streak: 3, best: 3, played: 6, won: 5 })
  assert.equal(quizStats(s, '2027-01-07').streak, 3)
  assert.equal(quizStats(s, '2027-01-08').streak, 0)
})

test('the stored state: malformed input reads as empty; bad rows are dropped', () => {
  assert.deepEqual(parseQuizState(null), EMPTY_QUIZ)
  assert.deepEqual(parseQuizState('{oops'), EMPTY_QUIZ)
  assert.deepEqual(parseQuizState('{"days":{"2027-01-01":{"choice":1953,"correct":true},"x":{"choice":1,"correct":true},"2027-01-02":{"choice":"a"}}}'),
    { days: { '2027-01-01': { choice: 1953, correct: true } } })
})

test('no option is a year after the day the question is asked', () => {
  let i = 0
  const rand = () => ((i = (i * 9301 + 49297) % 233280) / 233280)
  for (let k = 0; k < 50; k++) {
    const w = distractors(2025, rand, 2026)
    assert.equal(new Set(w).size, 3)
    for (const x of w) assert.ok(x <= 2026 && x !== 2025)
  }
  const q = dailyQuiz({ y: 2026, m: 12, d: 28 })!
  assert.ok(q.options.every((y) => y <= 2026), q.options.join(','))
})
