import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanName, NAME_MAX } from './cardName'

test('keeps Persian and Latin names, with their ZWNJ', () => {
  assert.equal(cleanName('سارا'), 'سارا')
  assert.equal(cleanName('  مهر\u200Cناز   رضایی '), 'مهر\u200Cناز رضایی')
  assert.equal(cleanName('Cyrus'), 'Cyrus')
})

test('Arabic letters become Persian ones', () => {
  assert.equal(cleanName('علي كريمي'), 'علی کریمی')
})

test('drops digits, punctuation, markup, emoji, bidi overrides and controls', () => {
  assert.equal(cleanName('<script>alert(1)</script>'), 'scriptalertscript')
  assert.equal(cleanName('سارا 😀 ۱۲۳!'), 'سارا')
  assert.equal(cleanName('\u202Eسارا\u202C\u0007'), 'سارا')
  assert.equal(cleanName('a\u200F\u200Eb'), 'ab')
})

test('other scripts are dropped, since the card font cannot draw them', () => {
  assert.equal(cleanName('王小明'), null)
  assert.equal(cleanName('Ζευς Zeus'), 'Zeus')
})

test('empty, non-string and nothing-left inputs give no name', () => {
  for (const x of [undefined, null, 5, '', '   ', '\u200C', '۱۲۳', '!!!']) assert.equal(cleanName(x), null)
})

test('long names are cut to NAME_MAX characters, without a trailing space', () => {
  const n = cleanName('آ'.repeat(10) + ' ' + 'ب'.repeat(30))!
  assert.ok(Array.from(n).length <= NAME_MAX)
  assert.ok(!n.endsWith(' '))
})
