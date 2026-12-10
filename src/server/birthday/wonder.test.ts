import assert from 'node:assert/strict'
import test from 'node:test'
import { allDayEntries } from '../daily/onThisDay'
import { WONDER_ANCHOR, wonder, yearsBetween } from './wonder'

test('years across the era: there is no year 0', () => {
  assert.equal(yearsBetween(-1, 1), 1)
  assert.equal(yearsBetween(-539, 1981), 2519)
  assert.equal(yearsBetween(-539, -330), 209)
  assert.equal(yearsBetween(1900, 1981), 81)
})

test('the wonder line is computed from the dossier entry it names, with that entry\'s sources', () => {
  const e = allDayEntries().find((x) => x.id === WONDER_ANCHOR.entryId)!
  assert.equal(e.y, WONDER_ANCHOR.year)
  const w = wonder(1981, 2026)!
  assert.equal(w.text, 'روزی که به دنیا آمدی، ۲٬۵۱۹ سال از گشوده‌شدن بابل به دست کوروش بزرگ (۵۳۹ پ.م.) گذشته بود.')
  assert.equal(w.href, e.href)
  assert.ok(w.sources.length > 0)
  assert.match(wonder(null, 2026)!.text, /^امسال ۲٬۵۶۴ سال از/)
  assert.equal(wonder(1981, 2026, []), null)
})
