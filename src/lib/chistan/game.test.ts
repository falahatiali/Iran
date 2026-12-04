import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applyGuess, archiveDates, dateOfNumber, EMPTY_STATE, MAX_GUESSES, puzzleNumber, shareText, stats, visibleClues, type Feedback } from './game'

const miss = (id: string, extra: Partial<Feedback> = {}): Feedback => ({ id, name: id, correct: false, sameDynasty: false, direction: 'later', ...extra })

test('puzzle numbers start at 1 and the archive runs back to it', () => {
  assert.equal(puzzleNumber('2026-12-04'), 1)
  assert.equal(puzzleNumber('2026-12-10'), 7)
  assert.equal(dateOfNumber(7), '2026-12-10')
  assert.deepEqual(archiveDates('2026-12-06'), ['2026-12-06', '2026-12-05', '2026-12-04'])
  assert.deepEqual(archiveDates('2026-12-01'), [])
})

test('each wrong guess opens a clue and the game ends at a win or after six guesses', () => {
  let r = applyGuess(undefined, miss('a'))
  assert.equal(visibleClues(r, 6), 2)
  assert.equal(applyGuess(r, miss('a')), r, 'a repeated guess is ignored')
  for (const id of ['b', 'c', 'd', 'e']) r = applyGuess(r, miss(id))
  assert.equal(r.done, false)
  r = applyGuess(r, miss('f'))
  assert.equal(r.done, true); assert.equal(r.won, false)
  assert.equal(r.guesses.length, MAX_GUESSES)
  assert.equal(visibleClues(r, 6), 6)
  const w = applyGuess(applyGuess(undefined, miss('x', { sameDynasty: true, direction: 'earlier' })), { ...miss('y'), correct: true, direction: 'same' })
  assert.equal(w.won, true)
  assert.equal(shareText('2026-12-05', w, 'https://iiraan.com/chistan'), 'چیستان تاریخ #۲ · ۲/۶ · ⭐ ۵۰۰\n🟨⬇️\n🟩\n🕯️🕯️🕯️🕯️🕯️💨\nhttps://iiraan.com/chistan')
})

test('streaks count consecutive daily wins ending today or yesterday', () => {
  const win = { guesses: [{ ...miss('z'), correct: true }], done: true, won: true }
  const lose = { guesses: Array.from({ length: 6 }, (_, i) => miss(String(i))), done: true, won: false }
  const s = { ...EMPTY_STATE, days: { '2026-12-04': win, '2026-12-05': win, '2026-12-06': lose, '2026-12-07': win, '2026-12-08': win, '2026-12-09': win } }
  const st = stats(s, '2026-12-10')
  assert.equal(st.played, 6); assert.equal(st.won, 5); assert.equal(st.streak, 3); assert.equal(st.best, 3)
  assert.equal(st.dist[0], 5)
  assert.equal(stats(s, '2026-12-12').streak, 0)
})
