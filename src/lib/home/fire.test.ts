import assert from 'node:assert/strict'
import test from 'node:test'
import { daysToNextFlame, EMPTY_FIRE, flameStage, lastDays, parseFire, runEnding, streakOn, visit, viewOn } from './fire'
import { addDays, dayPart, daysBetween, localDay } from './localDay'

test('the local day follows the reader\'s clock, not UTC: 23:59 and 00:00 are different days', () => {
  // the box runs the tests in its own zone; Date(y, m, d, h) is local time, so this holds in any zone
  assert.equal(localDay(new Date(2026, 11, 9, 23, 59, 59)), '2026-12-09')
  assert.equal(localDay(new Date(2026, 11, 10, 0, 0, 0)), '2026-12-10')
  assert.equal(localDay(new Date(2026, 0, 1, 0, 30)), '2026-01-01')
  assert.equal(localDay(new Date(2025, 11, 31, 23, 30)), '2025-12-31')
})

test('day arithmetic crosses months, years and leap days', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
  assert.equal(addDays('2026-03-01', -1), '2026-02-28')
  assert.equal(daysBetween('2026-12-09', '2026-12-10'), 1)
  assert.equal(daysBetween('2026-12-10', '2026-12-09'), -1)
  assert.ok(Number.isNaN(daysBetween('x', '2026-12-10')))
})

test('greeting by the local hour', () => {
  const at = (h: number) => dayPart(new Date(2026, 11, 10, h, 15))
  assert.equal(at(3), 'night')
  assert.equal(at(4), 'morning')
  assert.equal(at(11), 'morning')
  assert.equal(at(12), 'afternoon')
  assert.equal(at(18), 'afternoon')
  assert.equal(at(19), 'night')
  assert.equal(at(23), 'night')
})

test('first visit lights the fire at one day', () => {
  const r = visit(EMPTY_FIRE, '2026-12-10')
  assert.deepEqual(r.view, { streak: 1, dimmed: false, change: 'first' })
  assert.deepEqual(r.state.days, ['2026-12-10'])
})

test('came back yesterday → the streak grows by one', () => {
  const s = { ...EMPTY_FIRE, days: runEnding('2026-12-09', 4) }
  const r = visit(s, '2026-12-10')
  assert.deepEqual(r.view, { streak: 5, dimmed: false, change: 'grew' })
})

test('a second visit on the same day changes nothing', () => {
  const s = visit({ ...EMPTY_FIRE, days: runEnding('2026-12-09', 4) }, '2026-12-10').state
  const r = visit(s, '2026-12-10')
  assert.equal(r.state, s)
  assert.deepEqual(r.view, { streak: 5, dimmed: false, change: 'same' })
})

test('a missed day never puts the fire out: it dims, the streak starts again, the old days stay', () => {
  const s = { ...EMPTY_FIRE, days: runEnding('2026-12-07', 6) }
  const r = visit(s, '2026-12-10')
  assert.deepEqual(r.view, { streak: 1, dimmed: true, change: 'rekindled' })
  assert.equal(r.state.days.length, 7)
  assert.equal(r.state.dimmedOn, '2026-12-10')
  // still dimmed when coming back the same day; bright again the next day
  assert.equal(visit(r.state, '2026-12-10').view.dimmed, true)
  const next = visit(r.state, '2026-12-11')
  assert.deepEqual(next.view, { streak: 2, dimmed: false, change: 'grew' })
  assert.equal(next.state.dimmedOn, undefined)
})

test('local midnight is the boundary: a visit at 23:59 and the next at 00:01 is two days in a row', () => {
  const late = visit(EMPTY_FIRE, localDay(new Date(2026, 11, 9, 23, 59)))
  const early = visit(late.state, localDay(new Date(2026, 11, 10, 0, 1)))
  assert.equal(early.view.change, 'grew')
  assert.equal(early.view.streak, 2)
  // and 00:01 → 23:59 the same day is one day
  const a = visit(EMPTY_FIRE, localDay(new Date(2026, 11, 10, 0, 1)))
  assert.equal(visit(a.state, localDay(new Date(2026, 11, 10, 23, 59))).view.change, 'same')
})

test('a clock set back loses nothing', () => {
  const s = { ...EMPTY_FIRE, days: runEnding('2026-12-10', 3) }
  const r = visit(s, '2026-12-01')
  assert.equal(r.state, s)
  assert.equal(r.view.streak, 3)
})

test('the view without visiting: today lit, or the run up to yesterday', () => {
  const s = { ...EMPTY_FIRE, days: runEnding('2026-12-09', 3) }
  assert.equal(viewOn(s, '2026-12-10').streak, 3)
  assert.equal(viewOn(s, '2026-12-12').streak, 0)
})

test('flame stages climb slowly and stop at six', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 7, 8, 12, 13, 40].map(flameStage), [1, 1, 2, 3, 3, 4, 4, 5, 5, 6, 6])
})

test('stored fire is cleaned: bad days dropped, sorted, deduplicated', () => {
  const f = parseFire({ days: ['2026-12-10', 'x', 3, '2026-12-09', '2026-12-10'], dimmedOn: '2026-12-10' })
  assert.deepEqual(f.days, ['2026-12-09', '2026-12-10'])
  assert.equal(f.dimmedOn, '2026-12-10')
  assert.deepEqual(parseFire('nonsense'), EMPTY_FIRE)
  assert.equal(streakOn(f.days, '2026-12-10'), 2)
})

test('the next flame: the days still to come before it grows, none at its largest', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 7, 8, 12, 13, 40].map(daysToNextFlame), [1, 1, 1, 2, 1, 3, 1, 5, 1, 0, 0])
  // the day the count reaches zero is the day the stage changes
  for (let n = 1; n < 13; n++) assert.equal(flameStage(n + daysToNextFlame(n)), flameStage(n) + 1, `from ${n}`)
})

test('the week at the camp: seven local days ending today, oldest first, lit where the reader came', () => {
  const w = lastDays({ v: 1, days: ['2026-11-28', '2026-11-30', '2026-12-01'] }, '2026-12-02')
  assert.deepEqual(w.map((d) => d.day), ['2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02'])
  assert.deepEqual(w.map((d) => d.lit), [false, false, true, false, true, true, false])
  assert.deepEqual(w.map((d) => d.today), [false, false, false, false, false, false, true])
  assert.equal(lastDays(EMPTY_FIRE, '2026-12-02', 3).length, 3)
})
