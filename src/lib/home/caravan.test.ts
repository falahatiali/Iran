import assert from 'node:assert/strict'
import test from 'node:test'
import { arrive, CARAVAN_KEY, choosePath, EMPTY_CARAVAN, finishFirstStop, hasJourney, openStop, parseCaravan, readCaravan, settle, stopSeen, writeCaravan } from './caravan'
import { runEnding } from './fire'
import type { KeyValue } from '../safeStorage'

const memory = (): KeyValue & { data: Map<string, string> } => {
  const data = new Map<string, string>()
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }
}

test('choosing a path, then finishing the first stop, makes a returning traveller with the fire lit', () => {
  let c = choosePath(EMPTY_CARAVAN, 'kings', '2026-12-10')
  assert.equal(hasJourney(c), false, 'a path picked and left half-way is still a new visitor')
  const r = finishFirstStop(c, false, '2026-12-10')
  c = r.state
  assert.equal(hasJourney(c), true)
  assert.deepEqual(c.firstStop, { answeredOn: '2026-12-10', correct: false })
  assert.equal(r.fire.change, 'first')
  assert.equal(c.startedOn, '2026-12-10')
  // choosing another path later keeps the start day
  assert.equal(choosePath(c, 'roots', '2026-12-12').startedOn, '2026-12-10')
})

test('arriving remembers the previous visit day, once per day', () => {
  const c = { ...EMPTY_CARAVAN, path: 'kings' as const, fire: { v: 1 as const, days: runEnding('2026-12-08', 2) } }
  const a = arrive(c, '2026-12-10')
  assert.equal(a.previousVisit, '2026-12-08')
  assert.equal(a.fire.change, 'rekindled')
  const again = arrive(a.state, '2026-12-10')
  assert.equal(again.previousVisit, '2026-12-08', 'a second visit the same day still compares with the day before')
  assert.equal(again.fire.change, 'same')
})

test('stops: the first counts once answered; the rest from the reading log or a click from home', () => {
  let c = finishFirstStop(choosePath(EMPTY_CARAVAN, 'roots', '2026-12-10'), true, '2026-12-10').state
  assert.equal(stopSeen(c, {}, '/archives', 0), true)
  assert.equal(stopSeen(c, {}, '/province/fars', 1), false)
  // a page the reading log follows earns its seal half-way down, not on a stray tap, even if it was opened from here
  assert.equal(stopSeen(c, { '/province/fars': { pct: 0.2 } }, '/province/fars', 1), false)
  assert.equal(stopSeen(openStop(c, '/province/fars'), { '/province/fars': { pct: 0.49 } }, '/province/fars', 1), false)
  assert.equal(stopSeen(c, { '/province/fars': { pct: 0.5 } }, '/province/fars', 1), true)
  assert.equal(stopSeen(c, { '/province/fars': {} }, '/province/fars', 1), false)
  c = openStop(c, '/civilizations')
  assert.equal(stopSeen(c, {}, '/civilizations', 3), true)
  assert.equal(openStop(c, '/civilizations'), c)
})

test('storage round trip, and anything broken in storage reads as a new visitor', () => {
  const s = memory()
  const c = finishFirstStop(choosePath(EMPTY_CARAVAN, 'shahnameh', '2026-12-10'), true, '2026-12-10').state
  writeCaravan(s, c)
  assert.deepEqual(readCaravan(s), c)
  s.data.set(CARAVAN_KEY, '{broken')
  assert.deepEqual(readCaravan(s), EMPTY_CARAVAN)
  assert.deepEqual(parseCaravan({ path: 'pirates', fire: { days: [1] }, opened: ['/x', 'javascript:1', 4] }), { ...EMPTY_CARAVAN, opened: ['/x'] })
  assert.deepEqual(readCaravan(null), EMPTY_CARAVAN)
})

test('settling at the camp: a stop further is an arrival, once; the same place or a step back is not', () => {
  const c = { ...EMPTY_CARAVAN, path: 'kings' as const }
  const a = settle(c, 2)
  assert.equal(a.arrived, true)
  assert.equal(a.state.camp, 2)
  const again = settle(a.state, 2)
  assert.equal(again.arrived, false)
  assert.equal(again.state, a.state, 'nothing to write when nothing changed')
  const back = settle(a.state, 1)
  assert.equal(back.arrived, false)
  assert.equal(back.state.camp, 1)
  assert.equal(parseCaravan({ camp: 3.7 }).camp, 3)
  assert.equal(parseCaravan({ camp: -2 }).camp, 0)
  assert.equal(parseCaravan({ camp: 'x' }).camp, 0)
})
