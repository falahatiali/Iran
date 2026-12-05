import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applyGuess, candlesLeft, dayBefore, EMPTY_STATE, potentialScore, rankOf, runOn, scoreOf, shareText, stats, streakMultiplier, warmth, type DayResult, type Feedback } from './game'

const f = (id: string, extra: Partial<Feedback> = {}): Feedback => ({ id, name: `نام ${id}`, correct: false, sameDynasty: false, direction: 'later', ...extra })
const won = (n: number): DayResult => {
  let r: DayResult | undefined
  for (let i = 1; i < n; i++) r = applyGuess(r, f(`m${i}`))
  return applyGuess(r, f('ok', { correct: true, sameDynasty: true, direction: 'same' }))
}
const lost = (): DayResult => {
  let r: DayResult | undefined
  for (let i = 0; i < 6; i++) r = applyGuess(r, f(`x${i}`))
  return r!
}

test('fewer guesses earn more points, and a daily run multiplies them up to ×2', () => {
  assert.deepEqual(scoreOf(won(1), 1), { base: 600, multiplier: 1, total: 600 })
  assert.deepEqual(scoreOf(won(6), 1), { base: 100, multiplier: 1, total: 100 })
  assert.equal(scoreOf(won(2), 3).total, 600, '500 × 1.2')
  assert.equal(streakMultiplier(11), 2)
  assert.equal(streakMultiplier(40), 2, 'the multiplier is capped')
  assert.equal(streakMultiplier(0), 1)
  assert.equal(scoreOf(lost(), 9).total, 0)
  assert.equal(scoreOf(undefined, 0).total, 0)
})

test('the prize on the table shrinks with each miss and is gone once the game ends', () => {
  assert.equal(potentialScore(undefined, 0), 600)
  assert.equal(potentialScore(applyGuess(undefined, f('a')), 0), 500)
  assert.equal(potentialScore(undefined, 2), 720, 'a run of two makes today’s win the third: ×1.2')
  assert.equal(potentialScore(won(2), 0), 0)
})

test('candles: one per guess, a miss blows one out', () => {
  assert.equal(candlesLeft(undefined), 6)
  assert.equal(candlesLeft(won(3)), 4)
  assert.equal(candlesLeft(lost()), 0)
})

test('warmth grades how near in time a wrong guess came', () => {
  assert.equal(warmth(f('a', { correct: true, gap: 0 })), 'exact')
  assert.equal(warmth(f('a', { gap: 30 })), 'hot')
  assert.equal(warmth(f('a', { gap: 150 })), 'warm')
  assert.equal(warmth(f('a', { gap: 400 })), 'cool')
  assert.equal(warmth(f('a', { gap: 1500 })), 'cold')
  assert.equal(warmth(f('a')), null, 'games saved before the gap existed show no meter')
})

test('a win earns a title by its number of guesses; a loss earns none', () => {
  assert.equal(rankOf(won(1)), 'پیشگوی دربار')
  assert.equal(rankOf(won(6)), 'رستگار در دم آخر')
  assert.equal(rankOf(lost()), null)
})

test('the run ending on a day, and the points gathered over all days', () => {
  const s = { ...EMPTY_STATE, days: { '2026-12-04': won(1), '2026-12-05': won(2), '2026-12-06': lost(), '2026-12-07': won(6) } }
  assert.equal(runOn(s, '2026-12-05'), 2)
  assert.equal(runOn(s, '2026-12-06'), 0)
  assert.equal(runOn(s, 'nonsense'), 0)
  // 600×1 + 500×1.1 + 0 + 100×1
  assert.equal(stats(s, '2026-12-07').points, 1250)
})

test('the share text carries points, candles and the run, and still never a name', () => {
  const r = won(3)
  const lines = shareText('2026-12-05', r, 'https://iiraan.com/chistan', 4).split('\n')
  assert.equal(lines[0], 'چیستان تاریخ #۲ · ۳/۶ · ⭐ ۵۲۰')
  assert.deepEqual(lines.slice(1, 4), ['🟥⬆️', '🟥⬆️', '🟩'])
  assert.equal(lines[4], '🕯️🕯️🕯️🕯️💨💨 · 🔥۴')
  assert.equal(lines.at(-1), 'https://iiraan.com/chistan')
  const l = shareText('2026-12-05', lost(), 'u', 4).split('\n')
  assert.equal(l[0], 'چیستان تاریخ #۲ · X/۶')
  assert.equal(l.at(-2), '💨'.repeat(6), 'a loss shows no run and no points')
})

test('the day before crosses months and years', () => {
  assert.equal(dayBefore('2026-12-05'), '2026-12-04')
  assert.equal(dayBefore('2027-01-01'), '2026-12-31')
  assert.equal(dayBefore('2028-03-01'), '2028-02-29')
})
