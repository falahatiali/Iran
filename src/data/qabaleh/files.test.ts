import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CASE_FILES, KINDS } from './files'

test('slugs and Cowley numbers are unique; files run oldest first', () => {
  assert.equal(new Set(CASE_FILES.map((c) => c.slug)).size, CASE_FILES.length)
  assert.equal(new Set(CASE_FILES.map((c) => c.no)).size, CASE_FILES.length)
  const at = CASE_FILES.map((c) => c.at)
  assert.deepEqual(at, [...at].sort((a, b) => a - b))
})
test('every file has its three layers apart and a precise citation', () => {
  for (const c of CASE_FILES) {
    assert.ok(c.kind in KINDS, c.slug)
    assert.ok(c.says.length >= 3 && c.says.every((s) => s.text && /^[۰-۹ ]+(تا [۰-۹ ]+)?$/.test(s.lines)), `${c.slug}: each item of «says» names its lines`)
    assert.ok(c.ours.startsWith('خوانش ما'), c.slug)
    assert.ok(c.citation.includes(`no. ${c.no}`) && c.citation.includes('Cowley'), c.slug)
    assert.ok(c.who.length >= 2 && c.witnesses && c.scribe && c.right && c.docDate && c.editorDate, c.slug)
    assert.ok(c.terms.length >= 1 && c.terms.every((t) => /^[۰-۹ ]+(تا [۰-۹ ]+)?$/.test(t.lines)), c.slug)
  }
})
test('the editor’s notes and the document’s own words stay in separate fields; no file puts «خوانش ما» inside «says»', () => {
  for (const c of CASE_FILES) for (const s of c.says) assert.ok(!s.text.includes('خوانش ما') && !s.text.includes('کاولی می‌نویسد'), c.slug)
})
test('the set covers a loan, a marriage, a gift or house transfer, a building right and a dispute', () => {
  const kinds = new Set(CASE_FILES.map((c) => c.kind))
  for (const k of ['loan', 'marriage', 'gift', 'house', 'building', 'settlement'] as const) assert.ok(kinds.has(k), k)
})
