import assert from 'node:assert/strict'
import { test } from 'node:test'
import { glossParagraph, prepareTerms, type GlossTerm } from './gloss'

const T: GlossTerm[] = [
  { term: 'اقطاع', meaning: 'حق گرفتن مالیات یک ناحیه', slug: 'iqta' },
  { term: 'قطاع', meaning: 'x', slug: 'fake' },
  { term: 'وقف', meaning: 'مال بخشیده‌شده', slug: 'vaqf' },
  { term: 'مس', meaning: 'too short', slug: 'short' },
]

test('whole words are found once each, the longest first, and parts join back into the text', () => {
  const terms = prepareTerms(T)
  const seen = new Set<string>()
  const parts = glossParagraph('در اقطاع و وقف و باز اقطاع و وقف‌ها', terms, seen)
  const joined = parts.map((p) => (typeof p === 'string' ? p : p.text)).join('')
  assert.equal(joined, 'در اقطاع و وقف و باز اقطاع و وقف‌ها')
  const hits = parts.filter((p) => typeof p !== 'string')
  assert.deepEqual(hits.map((h) => (h as { term: GlossTerm }).term.slug), ['iqta', 'vaqf'])
})

test('a term inside a longer word is not a hit, and a term already shown stays plain', () => {
  const terms = prepareTerms(T)
  assert.equal(glossParagraph('وقفنامه و مسجد', terms, new Set()).length, 1)
  const seen = new Set(['vaqf'])
  assert.equal(glossParagraph('وقف', terms, seen).length, 1)
})
