import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { DayResult, Feedback } from '../chistan/game'
import { keysOf, mergeRecords, QUIZ_KEEP, sizeOf, toChistanState, toQuizState, unseen, type GameRecord } from './record'

const miss = (id: string): Feedback => ({ id, name: id, correct: false, sameDynasty: false, direction: 'later', gap: 5 })
const half: DayResult = { guesses: [miss('a')], done: false, won: false }
const won: DayResult = { guesses: [miss('a'), { id: 'b', name: 'b', correct: true, sameDynasty: true, direction: 'same', gap: 0 }], done: true, won: true }

test('merging keeps the fuller riddle of each day, and the quiz answer held first', () => {
  const mine: GameRecord = { chistan: { d1: half, d2: won }, quiz: { d1: { choice: 550, correct: false } } }
  const theirs: GameRecord = { chistan: { d1: won, d3: half }, quiz: { d1: { choice: 559, correct: true }, d2: { choice: 1, correct: true } } }
  const m = mergeRecords(mine, theirs)
  assert.deepEqual(m.chistan, { d1: won, d2: won, d3: half })
  assert.deepEqual(m.quiz, { d1: { choice: 550, correct: false }, d2: { choice: 1, correct: true } })
  assert.equal(sizeOf(m), 5)
  assert.deepEqual(mergeRecords(m, m), m, 'merging a record with itself changes nothing')
})

test('only days the account has not seen are sent again: a riddle that went further counts as new', () => {
  const before: GameRecord = { chistan: { d1: half }, quiz: { d1: { choice: 1, correct: true } } }
  const seen = keysOf(before)
  assert.equal(sizeOf(unseen(before, seen)), 0)
  const after: GameRecord = { chistan: { d1: won, d2: half }, quiz: { d1: { choice: 1, correct: true }, d2: { choice: 2, correct: false } } }
  assert.deepEqual(unseen(after, seen), { chistan: { d1: won, d2: half }, quiz: { d2: { choice: 2, correct: false } } })
})

test('the browser shapes: the riddle state is versioned, the quiz keeps only its newest days', () => {
  assert.deepEqual(toChistanState({ d1: half }), { v: 1, days: { d1: half } })
  const many = Object.fromEntries(Array.from({ length: QUIZ_KEEP + 5 }, (_, i) => [`2026-01-${String(i + 1).padStart(3, '0')}`, { choice: i, correct: true }]))
  const days = Object.keys(toQuizState(many).days)
  assert.equal(days.length, QUIZ_KEEP)
  assert.ok(!days.includes('2026-01-001') && days.includes(`2026-01-${String(QUIZ_KEEP + 5).padStart(3, '0')}`))
})
