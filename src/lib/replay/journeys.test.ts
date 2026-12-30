import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanJourneys, mergeJourneys, packJourneys, unpackJourneys } from './journeys'

const NOW = 2_000_000

test('only real series, real days and past moments are kept', () => {
  const clean = cleanJourneys({
    safarnameh: { start: '2026-12-30', at: 1000 },
    'Bad Id': { start: '2026-12-30', at: 1000 },
    late: { start: '2026-12-30', at: NOW * 9 },
    nodate: { start: '2026-02-30', at: 5 },
    noat: { start: '2026-12-30' },
    str: 'x',
  }, NOW)
  assert.deepEqual(clean, { safarnameh: { start: '2026-12-30', at: 1000 }, late: { start: '2026-12-30', at: NOW } })
  for (const junk of [null, 5, 'x', [], undefined]) assert.deepEqual(cleanJourneys(junk, NOW), {})
})

test('the copy set last stands; a tie keeps the earlier day; the rest are joined', () => {
  const a = { s: { start: '2026-12-30', at: 10 }, only: { start: '2026-01-01', at: 1 } }
  const b = { s: { start: '2027-01-05', at: 20 }, t: { start: '2026-03-03', at: 3 } }
  assert.deepEqual(mergeJourneys(a, b), { s: { start: '2027-01-05', at: 20 }, only: a.only, t: b.t })
  assert.deepEqual(mergeJourneys(b, a), mergeJourneys(a, b))
  assert.equal(mergeJourneys({ s: { start: '2026-12-31', at: 5 } }, { s: { start: '2026-12-30', at: 5 } }).s.start, '2026-12-30')
})

test('what is stored reads back, and a damaged store is empty', () => {
  const j = { s: { start: '2026-12-30', at: 99 } }
  assert.deepEqual(unpackJourneys(packJourneys(j), NOW), j)
  for (const raw of [null, '', '{', 'null', '[1]']) assert.deepEqual(unpackJourneys(raw, NOW), {})
})
