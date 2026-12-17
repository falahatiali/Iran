import test from 'node:test'
import assert from 'node:assert/strict'
import { allowedStartingLetters, compactSimilarity, firstLetter, lastLetter, normalizeLetters, normalizePersianText } from './normalize'

test('Persian normalization strips diacritics, ZWNJ, punctuation and unifies Arabic letters', () => {
  const raw = 'اَلا یا اَیُّهَا السّاقی اَدِرْ کَأسَاً و ناوِلْها!'
  assert.equal(firstLetter(raw), 'ا')
  assert.equal(lastLetter(raw), 'ا')
  assert.equal(normalizeLetters('می‌شود'), normalizeLetters('میشود'))
  assert.equal(normalizeLetters('كِتابِ يارِ ة'), 'کتابیاره')
  assert.equal(normalizePersianText('آسمانِ  پُرستاره،  زیباست!'), 'اسمان پرستاره زیباست')
})

test('rare letters get automatic phonetic fallback when few unused verses remain', () => {
  assert.deepEqual(allowedStartingLetters('ب', 500), { allowed: ['ب'], fallback: null })
  assert.deepEqual(allowedStartingLetters('ژ', 0), { allowed: ['ژ', 'ز'], fallback: 'ز' })
  assert.deepEqual(allowedStartingLetters('ث', 2), { allowed: ['ث', 'س'], fallback: 'س' })
  assert.deepEqual(allowedStartingLetters('ض', 0), { allowed: ['ض', 'ز'], fallback: 'ز' })
})

test('fuzzy similarity accepts minor typos and rejects unrelated verses', () => {
  const a = normalizeLetters('که عشق آسان نمود اول ولی افتاد مشکل ها')
  const b = normalizeLetters('که عشق اسان نمود اول ولی افتاد مشکلها')
  const c = normalizeLetters('به نام خداوند جان و خرد')
  assert.ok(compactSimilarity(a, b) > 0.9)
  assert.equal(compactSimilarity(a, c), 0)
})
