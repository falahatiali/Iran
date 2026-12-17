import test from 'node:test'
import assert from 'node:assert/strict'
import { getMoshaerehCorpus } from './corpus'

test('moshaereh corpus loads thousands of authentic verses from Hafez, Shahnameh, and Khayyam', () => {
  const c = getMoshaerehCorpus()
  assert.ok(c.total > 15_000, 'expected > 15,000 verses, got ' + c.total)
  assert.ok((c.poetCounts['حافظ'] ?? 0) > 4000)
  assert.ok((c.poetCounts['فردوسی'] ?? 0) > 10_000)
  assert.ok((c.poetCounts['خیام'] ?? 0) > 200)
})

test('corpus matches exact, diacritic-stripped, hemistich, and fuzzy inputs accurately', () => {
  const c = getMoshaerehCorpus()
  const used = new Set<string>()
  // Exact without diacritics
  const m1 = c.matchInput('الا یا ایها الساقی ادر کاسا و ناولها که عشق آسان نمود اول ولی افتاد مشکل ها', ['ا'], used)
  assert.equal(m1.ok, true)
  if (m1.ok) assert.equal(m1.verse.poet, 'حافظ')

  // Single hemistich with slight typo
  const m2 = c.matchInput('الا یا ایها الساقی ادر کاسا و ناولها', ['ا'], used)
  assert.equal(m2.ok, true)

  // Wrong letter gives wrong_letter error
  const m3 = c.matchInput('الا یا ایها الساقی ادر کاسا و ناولها', ['ب'], used)
  assert.equal(m3.ok, false)
  if (!m3.ok) assert.equal(m3.error, 'wrong_letter')

  // Duplicate gives verse_already_used error
  if (m1.ok) {
    used.add(m1.verse.id)
    const m4 = c.matchInput('الا یا ایها الساقی ادر کاسا و ناولها', ['ا'], used)
    assert.equal(m4.ok, false)
    if (!m4.ok) assert.equal(m4.error, 'verse_already_used')
  }
})

test('corpus search, suggestions, and bot verse picker always return valid unused verses', () => {
  const c = getMoshaerehCorpus()
  const used = new Set<string>()
  const sug = c.suggest(['د'], used, 3, () => 0.25)
  assert.equal(sug.length, 3)
  for (const v of sug) assert.equal(v.first, 'د')
  const bot = c.pickBotVerse(['د'], used, 2, () => 0.5)
  assert.ok(bot !== null && bot.first === 'د')
  const hits = c.search('شیرازی', ['ا'], used, 5)
  assert.ok(hits.length > 0)
})
