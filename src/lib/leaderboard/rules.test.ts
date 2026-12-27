import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CHISTAN_WIN, chistanPoints, dressLines, firstName, quizPoints, tagOf } from './rules'

test('only the first word of a name is kept, and never an address or a handle with symbols', () => {
  assert.equal(firstName('علی فلاحتی'), 'علی')
  assert.equal(firstName('  Sara   Jones '), 'Sara')
  assert.equal(firstName('mehdi_k@example.com'), 'mehdi')
  assert.equal(firstName(''), 'مسافر')
  assert.equal(firstName(null), 'مسافر')
  assert.equal(firstName('😀'), 'مسافر')
  assert.ok(firstName('ABCDEFGHIJKLMNOPQRSTUVWXYZ').length <= 14)
})

test('the tag is three digits, stable, and differs between near accounts', () => {
  assert.match(tagOf(7), /^[1-9]\d{2}$/)
  assert.equal(tagOf(7), tagOf(7))
  const tags = new Set(Array.from({ length: 60 }, (_, i) => tagOf(i + 1)))
  assert.ok(tags.size > 45)
})

test('riddle and quiz points: fewer guesses pay more, a lost day costs one, an open day nothing', () => {
  assert.deepEqual(CHISTAN_WIN.map((_, i) => chistanPoints(i + 1, true)), [10, 8, 6, 5, 4, 3])
  assert.equal(chistanPoints(null, true), -1)
  assert.equal(chistanPoints(null, false), null)
  assert.equal(quizPoints(true), 3)
  assert.equal(quizPoints(false), -1)
})

test('a table sorts by points, marks the reader, tags only repeated first names, and shows the reader below the cut', () => {
  const lines = [
    { userId: 1, name: 'علی', points: 30, games: 5, wins: 3 },
    { userId: 2, name: 'علی', points: 30, games: 4, wins: 3 },
    { userId: 3, name: 'سارا', points: -4, games: 1, wins: 0 },
    { userId: 4, name: 'نیما', points: 12, games: 2, wins: 1 },
  ]
  const { rows, mine } = dressLines(lines, 3, 3)
  assert.deepEqual(rows.map((r) => r.rank), [1, 2, 3])
  assert.equal(rows[0].name, 'علی'); assert.equal(rows[0].games, 4) // equal points and wins: fewer games first
  assert.ok(rows[0].tag && rows[1].tag && rows[0].tag !== rows[1].tag)
  assert.equal(rows[2].tag, null)
  assert.equal(mine?.rank, 4); assert.equal(mine?.points, -4); assert.equal(mine?.me, true)
  assert.equal(dressLines(lines, null, 10).mine, null)
})
