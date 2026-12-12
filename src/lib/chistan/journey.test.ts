import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ChistanState, DayResult, Feedback } from './game'
import { fuller, LADDER, markOf, mergeStates, nextUnplayed, outsideWindow, standing, timeWindow, unveiled, weekOf } from './journey'

const LIST = [
  { id: 'a', name: 'الف', start: -550 },
  { id: 'b', name: 'ب', start: -522 },
  { id: 'c', name: 'پ', start: 224 },
  { id: 'd', name: 'ت', start: 531 },
  { id: 'e', name: 'ث', start: 1501 },
]
const miss = (id: string, direction: Feedback['direction']): Feedback => ({ id, name: id, correct: false, sameDynasty: false, direction, gap: 10 })
const hit = (id: string, name = id): Feedback => ({ id, name, correct: true, sameDynasty: true, direction: 'same', gap: 0 })
const won = (id: string, misses = 0): DayResult => ({ guesses: [...Array.from({ length: misses }, (_, i) => miss(`m${i}`, 'later')), hit(id)], done: true, won: true })
const lost: DayResult = { guesses: Array.from({ length: 6 }, (_, i) => miss(`m${i}`, 'later')), done: true, won: false }

test('with no guess every ruler is possible and the window is the whole strip', () => {
  const w = timeWindow([], LIST)
  assert.deepEqual([w.after, w.before, w.left, w.from, w.to, w.marks], [null, null, 5, 0, 1, []])
})

test('an «after» and a «before» guess close the window from both sides', () => {
  const w = timeWindow([miss('a', 'later'), miss('e', 'earlier')], LIST)
  assert.equal(w.after?.id, 'a')
  assert.equal(w.before?.id, 'e')
  assert.equal(w.left, 3)
  assert.deepEqual([w.from, w.to], [0.25, 0.75])
  assert.deepEqual(w.marks, [{ id: 'a', at: 0 }, { id: 'e', at: 1 }])
})

test('the tightest guess on each side wins, whatever the order they were made in', () => {
  const w = timeWindow([miss('b', 'later'), miss('a', 'later'), miss('d', 'earlier'), miss('e', 'earlier')], LIST)
  assert.deepEqual([w.after?.id, w.before?.id, w.left], ['b', 'd', 1])
  assert.equal(outsideWindow(w, LIST[0]), true)
  assert.equal(outsideWindow(w, LIST[1]), true)
  assert.equal(outsideWindow(w, LIST[2]), false)
  assert.equal(outsideWindow(w, LIST[3]), true)
})

test('a guess the list does not know is ignored, and a guessed ruler is no longer counted', () => {
  const w = timeWindow([miss('zz', 'later'), miss('c', 'later')], LIST)
  assert.deepEqual([w.after?.id, w.left, w.marks.length], ['c', 2, 1])
})

test('a guess that began in the same year leaves only that year', () => {
  const twin = [...LIST, { id: 'c2', name: 'پ۲', start: 224 }].sort((x, y) => x.start - y.start)
  assert.equal(timeWindow([miss('c', 'same')], twin).left, 1)
})

test('a day is marked by how it ended', () => {
  assert.deepEqual([markOf(undefined), markOf({ guesses: [], done: false, won: false }), markOf({ guesses: [miss('a', 'later')], done: false, won: false }), markOf(lost), markOf(won('a'))], ['none', 'none', 'open', 'lost', 'won'])
})

test('the week is the seven days ending today, without days before the first puzzle', () => {
  const s: ChistanState = { v: 1, days: { '2026-12-10': won('a'), '2026-12-08': lost } }
  const w = weekOf(s, '2026-12-10')
  assert.equal(w.length, 7)
  assert.deepEqual(w.map((d) => d.mark), ['none', 'none', 'none', 'none', 'lost', 'none', 'won'])
  assert.deepEqual(w.filter((d) => d.today).map((d) => d.date), ['2026-12-10'])
  assert.deepEqual(weekOf(s, '2026-12-05').map((d) => d.date), ['2026-12-04', '2026-12-05'])
  assert.deepEqual(weekOf(s, 'nonsense'), [])
})

test('titles rise with the treasury and the bar shows the way to the next one', () => {
  assert.deepEqual(standing(0), { title: LADDER[0].title, step: 0, next: { title: LADDER[1].title, at: 600 }, progress: 0 })
  assert.equal(standing(599).step, 0)
  assert.equal(standing(600).step, 1)
  assert.equal(standing(1300).progress, 0.5)
  const top = standing(10 ** 6)
  assert.deepEqual([top.step, top.next, top.progress], [LADDER.length - 1, null, 1])
  assert.equal(standing(-5).progress, 0)
  for (let i = 1; i < LADDER.length; i++) assert.ok(LADDER[i].at > LADDER[i - 1].at)
})

test('the hall lists each named figure once, newest first, with the best game', () => {
  const s: ChistanState = { v: 1, days: { '2026-12-05': won('a', 3), '2026-12-06': lost, '2026-12-07': won('b'), '2026-12-09': won('a', 1) } }
  assert.deepEqual(unveiled(s), [{ id: 'a', name: 'a', date: '2026-12-09', guesses: 2 }, { id: 'b', name: 'b', date: '2026-12-07', guesses: 1 }])
  assert.deepEqual(unveiled({ v: 1, days: {} }), [])
})

test('after today the newest unfinished earlier puzzle is offered', () => {
  const s: ChistanState = { v: 1, days: { '2026-12-08': won('a'), '2026-12-07': won('b'), '2026-12-06': { guesses: [miss('a', 'later')], done: false, won: false } } }
  assert.equal(nextUnplayed(s, '2026-12-08', '2026-12-08'), '2026-12-06')
  assert.equal(nextUnplayed({ v: 1, days: { '2026-12-04': lost } }, '2026-12-04', '2026-12-04'), null)
})

test('merging two records keeps the fuller game of each day and loses none', () => {
  const half: DayResult = { guesses: [miss('a', 'later')], done: false, won: false }
  const more: DayResult = { guesses: [miss('a', 'later'), miss('b', 'later')], done: false, won: false }
  assert.equal(fuller(half, undefined), half)
  assert.equal(fuller(undefined, half), half)
  assert.equal(fuller(half, more), more)
  assert.equal(fuller(more, half), more)
  assert.equal(fuller(half, lost), lost)
  const first = won('a'), second = won('a')
  assert.equal(fuller(first, second), first, 'a tie keeps the first')
  const m = mergeStates({ v: 1, days: { x: half, y: first } }, { v: 1, days: { x: more, z: lost } })
  assert.deepEqual(m, { v: 1, days: { x: more, y: first, z: lost } })
})
