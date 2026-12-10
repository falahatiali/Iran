import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stampsFromHistory } from './backfill'
import { EMPTY_READING, type ReadingState } from '../progress/reading'
import { EMPTY_QUIZ } from '../retention/quiz'

const T = 1_765_000_000_000

test('dossiers read past half way and the quiz record become stamps; glances and other pages do not', () => {
  const reading: ReadingState = { v: 1, recent: [], seen: {
    '/dynasty/achaemenids': { at: T, pct: 0.8 },
    '/dynasty/medes': { at: T, pct: 0.2 },
    '/king/cyrus-ii': { at: T, pct: 0.5 },
    '/library/hafez/ghazal/1': { at: T, pct: 1 },
  } }
  const days = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`2026-12-0${i + 1}`, { choice: 1, correct: true }]))
  assert.deepEqual(stampsFromHistory(reading, { days }, '2026-12-07').sort(), ['dynasty:achaemenids', 'figure:cyrus-ii', 'quiz', 'quiz-week'])
})

test('an empty device has nothing to add', () => {
  assert.deepEqual(stampsFromHistory(EMPTY_READING, EMPTY_QUIZ, '2026-12-07'), [])
})

test('a malformed reading record is tolerated', () => {
  assert.deepEqual(stampsFromHistory({ v: 1, recent: [], seen: null } as unknown as ReadingState, EMPTY_QUIZ, '2026-12-07'), [])
})
