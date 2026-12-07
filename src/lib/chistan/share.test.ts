import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applyGuess, EMPTY_STATE, shareLines, shareText, squareOf, stats, visibleClues, type DayResult, type Feedback } from './game'

const f = (id: string, extra: Partial<Feedback> = {}): Feedback => ({ id, name: `نام ${id}`, correct: false, sameDynasty: false, direction: 'later', ...extra })
const won = (n: number): DayResult => {
  let r: DayResult | undefined
  for (let i = 1; i < n; i++) r = applyGuess(r, f(`m${i}`))
  return applyGuess(r, f('ok', { correct: true, sameDynasty: true, direction: 'same' }))
}

test('each guess becomes one square with a direction arrow', () => {
  assert.equal(squareOf(f('a', { correct: true, sameDynasty: true, direction: 'same' })), '🟩')
  assert.equal(squareOf(f('a', { sameDynasty: true, direction: 'earlier' })), '🟨⬇️')
  assert.equal(squareOf(f('a', { direction: 'later' })), '🟥⬆️')
  assert.equal(squareOf(f('a', { direction: 'same' })), '🟥↔️')
})

test('the share text is spoiler-free: number, score, squares and the link, never a name', () => {
  const r = won(3)
  const text = shareText('2026-12-05', r, 'https://iiraan.com/chistan')
  const lines = text.split('\n')
  assert.equal(lines[0], 'چیستان تاریخ #۲ · ۳/۶ · ⭐ ۴۰۰')
  assert.deepEqual(lines.slice(1, 4), ['🟥⬆️', '🟥⬆️', '🟩'])
  assert.equal(lines.at(-1), 'https://iiraan.com/chistan')
  for (const g of r.guesses) assert.ok(!text.includes(g.name), 'a guessed name leaked into the share text')
  let lost: DayResult | undefined
  for (let i = 0; i < 6; i++) lost = applyGuess(lost, f(`x${i}`, { sameDynasty: i % 2 === 0 }))
  assert.match(shareText('2026-12-04', lost!, 'u').split('\n')[0], /· X\/۶$/)
})

test('a finished game ignores further guesses and opens every clue', () => {
  const r = won(2)
  assert.equal(applyGuess(r, f('late')), r)
  assert.equal(visibleClues(r, 6), 6)
  assert.equal(visibleClues(undefined, 6), 1)
})

test('stats: distribution by guesses, best run and a streak that survives until the end of the next day', () => {
  const days = { '2026-12-04': won(1), '2026-12-05': won(3), '2026-12-07': won(3), '2026-12-08': won(6) }
  const s = stats({ ...EMPTY_STATE, days }, '2026-12-09')
  assert.deepEqual(s.dist, [1, 0, 2, 0, 0, 1])
  assert.equal(s.played, 4)
  assert.equal(s.best, 2)
  assert.equal(s.streak, 2, 'yesterday’s win keeps the streak alive today')
  assert.equal(stats({ ...EMPTY_STATE, days }, '2026-12-10').streak, 0, 'a whole missed day breaks it')
  const half = { ...days, '2026-12-09': applyGuess(undefined, f('a')) }
  assert.equal(stats({ ...EMPTY_STATE, days: half }, '2026-12-09').played, 4, 'an unfinished game is not counted as played')
})

test('shareLines is the share text without the link, for share sheets that attach the link themselves', () => {
  const r = won(2)
  const lines = shareLines('2026-12-05', r)
  assert.deepEqual([...lines, 'https://x'].join('\n'), shareText('2026-12-05', r, 'https://x'))
  assert.ok(!lines.some((l) => l.includes('http')))
  for (const g of r.guesses) assert.ok(!lines.join('\n').includes(g.name))
})
