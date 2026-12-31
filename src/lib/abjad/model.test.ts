import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chronogram, EXAMPLES, parseAbjad, readLetters, TABLE, total, valueOf, VALUES } from './model'

test('the table follows the mnemonic: 1 to 9, 10 to 90, 100 to 1000, twenty-eight letters, each once', () => {
  assert.equal(TABLE.length, 28)
  assert.equal(new Set(TABLE.map((t) => t.letter)).size, 28)
  assert.deepEqual(TABLE.map((t) => t.value), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000])
  for (const [l, v] of [['ا', 1], ['ج', 3], ['ی', 10], ['ک', 20], ['ن', 50], ['ق', 100], ['ش', 300], ['غ', 1000]] as const) assert.equal(VALUES.get(l), v)
})
test('the examples Encyclopaedia Iranica works out come out the same here (1911, 132, and the 1014 of Akbar Shah)', () => {
  for (const e of EXAMPLES) assert.equal(valueOf(e.text), e.value, e.text)
})
test('Arabic forms fold to the Persian letter; Persian-only letters, marks and spaces carry no value', () => {
  assert.equal(valueOf('كريم'), valueOf('کریم'))
  assert.equal(valueOf('آب'), 3, 'آ counts as one alef')
  assert.equal(valueOf('پ'), 0); assert.equal(valueOf('گچ'), 0)
  assert.equal(valueOf('علی'), 70 + 30 + 10); assert.equal(valueOf('عَلِيّ'), 110)
  assert.equal(valueOf('با\u200cغ ۱۲۳ abc'), 2 + 1 + 1000, 'digits and Latin letters are left out')
  const m = readLetters('گل'); assert.deepEqual(m.map((x) => x.kind), ['novalue', 'letter']); assert.equal(total(m), 30)
})
test('a chronogram check reports the value, the difference and whether it hits', () => {
  assert.deepEqual(chronogram('فوت اکبر شه', 1014), { value: 1014, diff: 0, hit: true })
  assert.deepEqual(chronogram('فوت اکبر شاه', 1014), { value: 1015, diff: -1, hit: false })
})
test('the link keeps a short text and a sensible year only', () => {
  assert.deepEqual(parseAbjad({ t: 'علی', y: 1014 }), { t: 'علی', y: 1014 })
  assert.deepEqual(parseAbjad({ t: 'x'.repeat(201), y: 1.5 }), {})
})
