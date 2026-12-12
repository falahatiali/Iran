import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SEAL_AT, YEAR_KEYS, bookPages, leafPath, neighbours, parseBook, streak, withLeaf } from './day'

test('the year of leaves has 366 days, 30 Esfand included, and turns round', () => {
  assert.equal(YEAR_KEYS.length, 366)
  assert.equal(new Set(YEAR_KEYS).size, 366)
  assert.equal(YEAR_KEYS[0], '01-01')
  assert.equal(YEAR_KEYS.at(-1), '12-30')
  assert.deepEqual(neighbours({ m: 9, d: 21 }), { prev: '09-20', next: '09-22' })
  assert.deepEqual(neighbours({ m: 1, d: 1 }), { prev: '12-30', next: '01-02' })
  assert.deepEqual(neighbours({ m: 6, d: 31 }), { prev: '06-30', next: '07-01' })
  assert.equal(leafPath('09-21'), '/today/09-21')
})

test('the book keeps only real days and dates, and the first reading stands', () => {
  const b = parseBook({ v: 1, read: { '09-21': '2026-12-12', '13-01': '2026-12-12', '07-31': '2026-10-01', '09-20': 'yesterday', '<x>': '2026-12-12' } })
  assert.deepEqual(b.read, { '09-21': '2026-12-12' })
  assert.deepEqual(parseBook(null).read, {})
  assert.deepEqual(parseBook('nonsense').read, {})
  const again = withLeaf(b, '09-21', '2026-12-13')
  assert.equal(again, b)
  assert.equal(withLeaf(b, '09-22', '2026-12-13').read['09-22'], '2026-12-13')
  assert.equal(withLeaf(b, 'daftar', '2026-12-13'), b)
})

test('the run counts days in a row, and waits a day for today’s leaf', () => {
  const b = parseBook({ read: { '09-19': '2026-12-10', '09-20': '2026-12-11', '09-21': '2026-12-12', '01-01': '2026-12-12', '05-05': '2026-12-01' } })
  assert.equal(streak(b, '2026-12-12'), 3)
  assert.equal(streak(b, '2026-12-13'), 3)
  assert.equal(streak(b, '2026-12-14'), 0)
  assert.equal(streak(parseBook(null), '2026-12-12'), 0)
})

test('a month is sealed at its twentieth leaf', () => {
  const read: Record<string, string> = {}
  for (let d = 1; d <= SEAL_AT; d++) read[`09-${String(d).padStart(2, '0')}`] = '2026-12-12'
  read['10-01'] = '2026-12-12'
  const pages = bookPages(parseBook({ read }))
  assert.equal(pages.length, 12)
  assert.deepEqual(pages.map((p) => p.days.length), [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30])
  assert.equal(pages[8].sealed, true)
  assert.equal(pages[8].count, SEAL_AT)
  assert.equal(pages[9].sealed, false)
})
