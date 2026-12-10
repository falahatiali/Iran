import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EMPTY_PASSPORT, MAX_STAMPS, earn, hasStamp, mergeRecords, parsePassport, toRecords, type PassportState } from './state'

const T = 1_765_000_000_000

test('a corrupted or foreign store reads as an empty passport, never as an error', () => {
  for (const raw of [null, undefined, 'garbage', 42, [], {}, { v: 2, stamps: { quiz: T } }, { v: 1 }, { v: 1, stamps: [] }, { v: 1, stamps: 'x' }, { v: '1', stamps: {} }]) {
    assert.deepEqual(parsePassport(raw), EMPTY_PASSPORT, JSON.stringify(raw))
  }
})

test('bad entries are dropped, good ones kept', () => {
  const s = parsePassport({ v: 1, stamps: { 'dynasty:elam': T, 'dynasty:<script>': T, quiz: 'yesterday', today: -5, 'figure:cyrus-ii': T + 0.4, 'nope': T, birthday: Number.NaN } })
  assert.deepEqual(s, { v: 1, stamps: { 'dynasty:elam': T, 'figure:cyrus-ii': T } })
})

test('a store with more stamps than the site could have is capped', () => {
  const stamps = Object.fromEntries(Array.from({ length: MAX_STAMPS + 50 }, (_, i) => [`figure:f${i}`, T]))
  assert.equal(Object.keys(parsePassport({ v: 1, stamps }).stamps).length, MAX_STAMPS)
})

test('earning: new stamps get the time, a held stamp keeps its first time, and nothing new returns the same state', () => {
  const a = earn(EMPTY_PASSPORT, ['dynasty:elam', 'dynasty:elam'], T)
  assert.deepEqual(a.stamps, { 'dynasty:elam': T })
  const b = earn(a, ['dynasty:elam', 'quiz'], T + 10)
  assert.deepEqual(b.stamps, { 'dynasty:elam': T, quiz: T + 10 })
  assert.equal(earn(b, ['quiz'], T + 99), b)
  assert.ok(hasStamp(b, 'quiz'))
  assert.equal(hasStamp(b, 'today'), false)
})

test('merging is a union that keeps the earliest time: idempotent and order-free', () => {
  const local: PassportState = { v: 1, stamps: { 'dynasty:elam': T + 5, quiz: T } }
  const remote = [{ id: 'dynasty:elam' as const, at: T }, { id: 'dynasty:medes' as const, at: T + 9 }]
  const m = mergeRecords(local, remote)
  assert.deepEqual(m.stamps, { 'dynasty:elam': T, quiz: T, 'dynasty:medes': T + 9 })
  assert.equal(mergeRecords(m, remote), m, 'merging again changes nothing')
  const other = mergeRecords({ v: 1, stamps: Object.fromEntries(remote.map((r) => [r.id, r.at])) }, toRecords(local))
  assert.deepEqual(other.stamps, m.stamps, 'the same result from either side')
  assert.equal(mergeRecords(m, [{ id: 'bad id' as never, at: T }, { id: 'today', at: Number.NaN }]), m, 'bad records are ignored')
})

test('records come out oldest first', () => {
  const s: PassportState = { v: 1, stamps: { quiz: T + 2, 'dynasty:medes': T, 'dynasty:elam': T } }
  assert.deepEqual(toRecords(s).map((r) => r.id), ['dynasty:elam', 'dynasty:medes', 'quiz'])
})
