import test from 'node:test'
import assert from 'node:assert/strict'
import {
  INITIAL_LIVES, MoshaerehError, missMoshaerehTurn, newMoshaerehGame, playMoshaerehVerse, resignMoshaereh, soundMoshaereh,
  type VerseRef,
} from './rules'

const V1: VerseRef = { id: 'h:1:1', a: 'الا یا ایها الساقی ادر کاسا و ناولها', b: 'که عشق آسان نمود اول ولی افتاد مشکل‌ها', poet: 'حافظ', source: 'غزل ۱ حافظ', href: '/library/hafez/ghazal/1', first: 'ا', last: 'ا' }
const V2: VerseRef = { id: 'h:2:1', a: 'اگر آن ترک شیرازی به دست آرد دل ما را', b: 'به خال هندویش بخشم سمرقند و بخارا را', poet: 'حافظ', source: 'غزل ۳ حافظ', href: '/library/hafez/ghazal/3', first: 'ا', last: 'ا' }
const V3: VerseRef = { id: 's:1', a: 'به نام خداوند جان و خرد', b: 'کزین برتر اندیشه برنگذرد', poet: 'فردوسی', source: 'شاهنامه', href: '/shahnameh/keyumars', first: 'ب', last: 'د' }

test('moshaereh play enforces letter chain, duplicate prevention, and turns', () => {
  let s = newMoshaerehGame(V1, 0, 1000, null, 30)
  assert.equal(soundMoshaereh(s), true)
  assert.equal(s.requiredLetter, 'ا')
  assert.equal(s.turnDeadline, 31_000)

  // Wrong letter rejected
  assert.throws(() => playMoshaerehVerse(s, 0, V3, 2000, null), (e: unknown) => e instanceof MoshaerehError && e.code === 'wrong_letter')
  // Duplicate rejected
  assert.throws(() => playMoshaerehVerse(s, 0, V1, 2000, null), (e: unknown) => e instanceof MoshaerehError && e.code === 'verse_already_used')
  // Wrong turn rejected
  assert.throws(() => playMoshaerehVerse(s, 1, V2, 2000, null), (e: unknown) => e instanceof MoshaerehError && e.code === 'not_your_turn')

  // Valid verse advances turn and deadline
  s = playMoshaerehVerse(s, 0, V2, 5000, null)
  assert.equal(s.turn, 1)
  assert.equal(s.scores[0], 1)
  assert.equal(s.turnDeadline, 35_000)
})

test('timeouts and passes deduct lives until 0 ends the match', () => {
  let s = newMoshaerehGame(V1, 0, 1000, null, 30)
  for (let i = 0; i < INITIAL_LIVES - 1; i++) {
    s = missMoshaerehTurn(s, 0, 'timeout', 32_000 + i * 1000)
    assert.equal(s.phase, 'play')
    assert.equal(s.turn, 1)
    s = missMoshaerehTurn(s, 1, 'pass', 33_000 + i * 1000)
  }
  // Seat 0 has 1 life left -> final timeout ends match with seat 1 winning
  const end = missMoshaerehTurn(s, 0, 'timeout', 99_000)
  assert.equal(end.phase, 'over')
  assert.deepEqual(end.result, { winner: 1, how: 'timeout', reason: 'lives' })
})

test('resign immediately ends the game for the opponent', () => {
  const s = newMoshaerehGame(V1, 0, 1000, null, 30)
  const end = resignMoshaereh(s, 0)
  assert.equal(end.phase, 'over')
  assert.deepEqual(end.result, { winner: 1, how: 'resign', reason: 'resign' })
})
