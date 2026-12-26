import assert from 'node:assert/strict'
import test from 'node:test'
import { arrive, CARAVAN_KEY, choosePath, EMPTY_CARAVAN, finishFirstStop, hasJourney, mergeCaravan, openStop, parseCaravan, readCaravan, seal, settle, stopSeen, writeCaravan, type CaravanState } from './caravan'
import { runEnding } from './fire'
import type { KeyValue } from '../safeStorage'

/** the same journey as one begun before seals were earned by reading (its first seal came with the answer) */
const older = (c: CaravanState): CaravanState => ({ ...c, firstStop: c.firstStop && { answeredOn: c.firstStop.answeredOn, correct: c.firstStop.correct, ...(c.firstStop.path ? { path: c.firstStop.path } : {}) } })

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
  assert.deepEqual(c.firstStop, { answeredOn: '2026-12-10', correct: false, path: 'kings', byReading: true })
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
  // a journey begun before seals were earned by reading: its answer on the home page gave the first seal, and keeps it
  let c = older(finishFirstStop(choosePath(EMPTY_CARAVAN, 'roots', '2026-12-10'), true, '2026-12-10').state)
  assert.equal(stopSeen(c, {}, '/archives', 0), true)
  // a journey begun since: the first page is a stop like the others, sealed by reading it
  const fresh = finishFirstStop(choosePath(EMPTY_CARAVAN, 'roots', '2026-12-10'), true, '2026-12-10').state
  assert.equal(stopSeen(fresh, {}, '/archives', 0), false)
  assert.equal(stopSeen(seal(fresh, '/archives'), {}, '/archives', 0), true)
  assert.equal(parseCaravan(JSON.parse(JSON.stringify(fresh))).firstStop?.byReading, true)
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

test('two copies of a journey merge without loss: days and stops joined, the earlier start, the later path, the furthest camp', () => {
  const phone: typeof EMPTY_CARAVAN = { ...EMPTY_CARAVAN, path: 'kings', pathAt: 100, startedOn: '2026-12-03', firstStop: { answeredOn: '2026-12-03', correct: false },
    fire: { v: 1, days: ['2026-12-03', '2026-12-05'] }, lastVisit: '2026-12-03', opened: ['/king/darius-i'], camp: 2 }
  const laptop: typeof EMPTY_CARAVAN = { ...EMPTY_CARAVAN, path: 'kings', pathAt: 50, startedOn: '2026-12-01', firstStop: { answeredOn: '2026-12-01', correct: true },
    fire: { v: 1, days: ['2026-12-01', '2026-12-05', '2026-12-06'], dimmedOn: '2026-12-05' }, lastVisit: '2026-12-05', opened: ['/battle/carrhae'], camp: 3 }
  const m = mergeCaravan(phone, laptop)
  assert.deepEqual(m.fire, { v: 1, days: ['2026-12-01', '2026-12-03', '2026-12-05', '2026-12-06'], dimmedOn: '2026-12-05' })
  assert.equal(m.startedOn, '2026-12-01')
  assert.deepEqual(m.firstStop, { answeredOn: '2026-12-01', correct: true })
  assert.equal(m.lastVisit, '2026-12-05')
  assert.deepEqual([...m.opened].sort(), ['/battle/carrhae', '/king/darius-i'])
  assert.equal(m.camp, 3)
  // the same either way round, and merging again changes nothing
  assert.deepEqual(mergeCaravan(laptop, phone), { ...m, opened: mergeCaravan(laptop, phone).opened })
  assert.deepEqual(mergeCaravan(m, laptop), m)
  assert.deepEqual(mergeCaravan(m, m), m)
  // an empty side takes everything from the other
  assert.deepEqual(mergeCaravan(EMPTY_CARAVAN, phone), phone)
  assert.deepEqual(mergeCaravan(phone, EMPTY_CARAVAN), phone)
})

test('between two devices the path chosen later stands, with its own camp', () => {
  const a = { ...EMPTY_CARAVAN, path: 'kings' as const, pathAt: 100, camp: 4 }
  const b = { ...EMPTY_CARAVAN, path: 'roots' as const, pathAt: 200, camp: 1 }
  assert.equal(mergeCaravan(a, b).path, 'roots')
  assert.equal(mergeCaravan(b, a).path, 'roots')
  assert.equal(mergeCaravan(a, b).camp, 1)
  assert.equal(mergeCaravan(a, b).pathAt, 200)
  // neither knows when: this side's choice stands
  assert.equal(mergeCaravan({ ...a, pathAt: 0 }, { ...b, pathAt: 0 }).path, 'kings')
  assert.equal(choosePath(EMPTY_CARAVAN, 'kings', '2026-12-10', 777).pathAt, 777)
  assert.equal(parseCaravan({ pathAt: 5 }).pathAt, 0, 'no path, no time')
})

test('a second path: its first stop is not counted as read just because the first path\'s was told', () => {
  let c = older(finishFirstStop(choosePath(EMPTY_CARAVAN, 'kings', '2026-12-10'), true, '2026-12-10').state)
  assert.equal(stopSeen(c, {}, '/king/cyrus-ii', 0), true)
  c = choosePath(c, 'shahnameh', '2026-12-20')
  assert.equal(stopSeen(c, {}, '/shahnameh', 0), false)
  assert.equal(stopSeen(c, { '/shahnameh': { pct: 0.8 } }, '/shahnameh', 0), true)
  // a journey saved before the path was recorded keeps its first seal on whatever path it is on
  const old = parseCaravan({ path: 'roots', firstStop: { answeredOn: '2026-12-01', correct: true } })
  assert.equal(stopSeen(old, {}, '/archives', 0), true)
  assert.deepEqual(parseCaravan({ path: 'roots', firstStop: { answeredOn: '2026-12-01', correct: true, path: 'pirates' } }).firstStop, { answeredOn: '2026-12-01', correct: true })
})
