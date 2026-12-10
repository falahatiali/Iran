import assert from 'node:assert/strict'
import test from 'node:test'
import { editDistance, exactName, nameKey, parseNameQuery, suggestNames, type NameIndexItem } from './match'

const index: NameIndexItem[] = [
  { slug: 'siyavash', name: 'سیاوش', latin: ['Siyavash', 'Siavash'], variants: ['سیاووش'] },
  { slug: 'kourosh', name: 'کوروش', latin: ['Kourosh'], variants: ['کورش'] },
  { slug: 'kavous', name: 'کاووس', latin: ['Kavous'], variants: ['کیکاووس'] },
  { slug: 'anahita', name: 'آناهیتا', latin: ['Anahita'], variants: ['اناهیتا'] },
]

test('one key per spelling: Arabic letters, ZWNJ, diacritics and case do not matter', () => {
  assert.equal(nameKey('سياوش'), nameKey('سیاوش'))
  assert.equal(nameKey('سیا\u200cوش'), nameKey('سیاوش'))
  assert.equal(nameKey('سِیاوَش'), nameKey('سیاوش'))
  assert.equal(nameKey('آناهیتا'), nameKey('اناهیتا'))
  assert.equal(nameKey('SIAVASH'), 'siavash')
})

test('a typed name is cleaned and capped; nothing but punctuation is no name', () => {
  assert.equal(parseNameQuery('  کوروش!! '), 'کوروش')
  assert.equal(parseNameQuery('<script>alert(1)</script>'), 'script alert script')
  assert.equal(parseNameQuery('۱۲۳'), null)
  assert.equal(parseNameQuery('...'), null)
  assert.equal(parseNameQuery(42), null)
  assert.equal(parseNameQuery('ب'.repeat(80))!.length, 40)
})

test('exact: the name, a variant or a Latin spelling', () => {
  assert.equal(exactName('سیاووش', index)?.slug, 'siyavash')
  assert.equal(exactName('Siavash', index)?.slug, 'siyavash')
  assert.equal(exactName('كورش', index)?.slug, 'kourosh')
  assert.equal(exactName('مریم', index), undefined)
  assert.equal(exactName('', index), undefined)
})

test('suggestions: prefix first, then containing, then a close misspelling; nothing far away', () => {
  assert.deepEqual(suggestNames('کو', index).map((n) => n.slug), ['kourosh'])
  assert.deepEqual(suggestNames('کاوس', index).map((n) => n.slug), ['kavous'])
  assert.deepEqual(suggestNames('سیاوس', index).map((n) => n.slug), ['siyavash'])
  assert.deepEqual(suggestNames('مریم', index), [])
  assert.deepEqual(suggestNames('', index), [])
})

test('edit distance', () => {
  assert.equal(editDistance('kitten', 'sitting'), 3)
  assert.equal(editDistance('', 'ab'), 2)
  assert.equal(editDistance('ab', 'ab'), 0)
})
