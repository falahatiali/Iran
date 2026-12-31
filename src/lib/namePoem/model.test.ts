import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { acrostic, indexOf, lettersOf, parseNamePoem, startOf, type Opening } from './model'

const real: Opening[] = (JSON.parse(readFileSync(new URL('../../data/library/hafez/text/index.json', import.meta.url), 'utf8')) as { ghazals: Opening[] }).ghazals
const idx = indexOf(real)

test('letters are read as a poem reads them: marks and spaces dropped, Arabic forms and آ folded', () => {
  assert.deepEqual(lettersOf('عَلي'), ['ع', 'ل', 'ی'])
  assert.deepEqual(lettersOf('آزاده خانم'), ['ا', 'ز', 'ا', 'د', 'ه', 'خ', 'ا', 'ن', 'م'])
  assert.deepEqual(lettersOf('Ali ۱۲۳ ء'), [])
  assert.equal(startOf('اَلا یا اَیُّهَا السّاقی'), 'ا')
})
test('the Divan has openings for the letters names are made of', () => {
  for (const l of 'ابتجحخدرزسشصعفقکگلمنوهی') assert.ok((idx.get(l)?.length ?? 0) > 0, l)
  assert.equal([...idx.values()].reduce((n, v) => n + v.length, 0), real.filter((o) => startOf(o.first[0])).length)
})
test('every line of an acrostic is a real opening of the Divan that starts with its letter', () => {
  for (const name of ['علی', 'مریم', 'کوروش', 'آزاده']) {
    const lines = acrostic(name, idx)
    assert.equal(lines.length, lettersOf(name).length)
    for (const l of lines) {
      assert.ok(l.opening, `${name}/${l.letter}`)
      assert.equal(startOf(l.opening!.first[0]), l.letter)
      assert.ok(real.some((o) => o.n === l.opening!.n && o.first[0] === l.opening!.first[0]), 'nothing made up')
    }
  }
})
test('the same name and round give the same poem; another round gives another; a ghazal is not repeated while others are free', () => {
  assert.deepEqual(acrostic('علی', idx, 0), acrostic('علی', idx, 0))
  assert.notDeepEqual(acrostic('علی', idx, 0), acrostic('علی', idx, 1))
  const ns = acrostic('ااااااا', idx).map((l) => l.opening!.n)
  assert.equal(new Set(ns).size, ns.length)
})
test('a letter with no opening is reported, not invented; the name is capped', () => {
  const tiny = indexOf([{ n: 1, first: ['سلام', 'x'] }])
  assert.deepEqual(acrostic('سر', tiny).map((l) => !!l.opening), [true, false])
  assert.equal(acrostic('ب'.repeat(60), idx).length, 24)
})
test('the link keeps a short name and a small round', () => {
  assert.deepEqual(parseNamePoem({ n: 'علی', r: 2 }), { n: 'علی', r: 2 })
  assert.deepEqual(parseNamePoem({ n: 'x'.repeat(41), r: -1 }), {})
})
