import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DOORS } from '../../data/doors'
import { TAGS, THEMES } from '../../data/rightsLedger/tags'
import { buildRows, byCentury, centuryKey, centuryLabel, filterRows, running } from './model'

test('every tag points at a real door entry with a date, a sentence and citations, and no row is tagged twice', () => {
  assert.equal(new Set(TAGS.map((t) => `${t.door}/${t.slug}`)).size, TAGS.length)
  const rows = buildRows()
  assert.equal(rows.length, TAGS.length)
  for (const r of rows) { assert.ok(r.said && r.refs.length >= 1 && r.href.startsWith('/'), r.id); assert.ok(r.tag.why.length > 10 && r.tag.themes.length >= 1, r.id) }
})
test('a row says what its entry says: the sentence is the entry line, the date its own wording, the refs its refs', () => {
  for (const r of buildRows()) {
    const e = DOORS.find((d) => d.key === r.tag.door)!.entries.find((x) => x.slug === r.tag.slug)!
    assert.equal(r.said, e.line); assert.deepEqual(r.refs, e.refs); assert.equal(r.name, e.name)
  }
})
test('rows run oldest to newest', () => { const a = buildRows().map((r) => r.at); assert.deepEqual(a, [...a].sort((x, y) => x - y)) })
test('centuries: no year zero, BCE and CE kept apart', () => {
  assert.equal(centuryKey(-539), 'b6'); assert.equal(centuryKey(-500), 'b5'); assert.equal(centuryKey(1), 'c1'); assert.equal(centuryKey(1906), 'c20'); assert.equal(centuryKey(1900), 'c19')
  assert.equal(centuryLabel(-539), 'سدهٔ ششم پ.م.'); assert.equal(centuryLabel(1928), 'سدهٔ بیستم م.')
})
test('filters keep only rows with the theme and direction; a century balance is open minus narrow', () => {
  const rows = buildRows()
  for (const t of Object.keys(THEMES) as (keyof typeof THEMES)[]) for (const r of filterRows(rows, { theme: t, dir: null })) assert.ok(r.tag.themes.includes(t))
  assert.ok(filterRows(rows, { theme: null, dir: 'narrow' }).every((r) => r.tag.dir === 'narrow'))
  const cs = byCentury(rows)
  assert.equal(cs.reduce((n, c) => n + c.rows.length, 0), rows.length)
  for (const c of cs) assert.equal(c.balance, c.open - c.narrow)
  assert.equal(running(cs).at(-1), cs.reduce((n, c) => n + c.balance, 0))
})
test('the ledger leaves treaties out: none of its rows comes from the treaties door', () => assert.ok(TAGS.every((t) => t.door !== 'treaties')))
