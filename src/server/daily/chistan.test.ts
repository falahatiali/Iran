import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildPuzzle, choiceQuiz, FIGURES, figureFor, guessable, judge, LEADS, leadFor, pickEvents, reveal } from './chistan'
import { dateOfNumber, HIDDEN } from '../../lib/chistan/game'
import { findGuessable } from '../../lib/chistan/pick'

test('the pool is large and a figure never repeats within a cycle', () => {
  assert.ok(FIGURES.length >= 60, `pool ${FIGURES.length}`)
  const seen = new Set(Array.from({ length: FIGURES.length }, (_, i) => figureFor(i + 1).king.slug))
  assert.equal(seen.size, FIGURES.length)
})

test('every puzzle has six sourced clues that never name the answer', () => {
  for (let n = 1; n <= FIGURES.length; n++) {
    const date = dateOfNumber(n)
    const p = buildPuzzle(date)
    const r = reveal(date)
    assert.equal(p.clues.length, 6)
    for (const c of p.clues) assert.ok(c.sources.length > 0, `${r.id}: a clue without a source`)
    // the dynasty and the last clue may give the name away (e.g. Timur and the Timurids); the first four never do
    for (const c of p.clues.slice(0, 4)) assert.ok(!c.text.includes(r.name), `${r.id}: clue names the answer: ${c.text}`)
  }
})

test('guesses are judged against the day’s answer', () => {
  const date = dateOfNumber(3)
  const r = reveal(date)
  assert.equal(judge(date, r.id)?.correct, true)
  assert.equal(judge(date, 'no-such-ruler'), null)
  const other = FIGURES.find((f) => f.ruler.id !== r.id)!
  const fb = judge(date, other.ruler.id)!
  assert.equal(fb.correct, false)
  assert.ok(['earlier', 'later', 'same'].includes(fb.direction))
})

test('the three event clues are three different events, earliest last, and every clue speaks in the riddle’s voice', () => {
  for (let n = 1; n <= FIGURES.length; n++) {
    const p = buildPuzzle(dateOfNumber(n))
    const events = p.clues.filter((c) => c.kind === 'event')
    assert.equal(new Set(events.map((c) => c.text)).size, 3, `puzzle ${n} repeats an event`)
    // the first clue takes the neutral lead when its text holds no hidden name
    for (const [i, c] of p.clues.entries()) assert.ok(c.lead === leadFor(i, n) || (i === 0 && c.lead === LEADS[0][2]))
  }
  for (const variants of LEADS) for (const l of variants) assert.ok(l.length > 10 && !/[a-z]/i.test(l))
})

test('pickEvents takes two events from the heart of the reign, then the earliest', () => {
  assert.deepEqual(pickEvents([1, 2, 3, 4]), [3, 4, 1])
  assert.deepEqual(pickEvents([1, 2, 3, 4, 5, 6, 7, 8]), [5, 7, 1])
})

test('a hidden name becomes a blacked-out mark, a guess learns how many years it missed by, and the answer brings a licensed picture', () => {
  const date = dateOfNumber(1)
  const r = reveal(date)
  const hiding = Array.from({ length: FIGURES.length }, (_, i) => buildPuzzle(dateOfNumber(i + 1))).filter((p) => p.clues.some((c) => c.text.includes(HIDDEN)))
  assert.ok(hiding.length > FIGURES.length / 2, 'most puzzles black out a name somewhere')
  assert.equal(judge(date, r.id)?.gap, 0)
  const other = FIGURES.find((f) => f.ruler.id !== r.id)!
  const answer = FIGURES.find((f) => f.ruler.id === r.id)!
  assert.equal(judge(date, other.ruler.id)?.gap, Math.abs(answer.ruler.start - other.ruler.start))
  for (let n = 1; n <= FIGURES.length; n++) {
    const p = reveal(dateOfNumber(n)).photo
    if (p) { assert.ok(p.license && p.author && p.page.startsWith('http'), `photo without licence: ${p.src}`) }
  }
  assert.ok(!JSON.stringify(buildPuzzle(date)).includes(r.photo?.src ?? '\u0000'), 'the picture never travels with the puzzle')
})

/* The pool cycles through every figure (`figureFor`), so puzzles 1…pool size are every answer there can ever be:
 * whichever day it is, the answer can be found by typing the name the list shows or the one the reveal shows. */
test('every possible answer is found by typing its name: the list’s name and the one the reveal shows', () => {
  const list = guessable()
  for (let n = 1; n <= FIGURES.length; n++) {
    const f = figureFor(n)
    const shown = reveal(dateOfNumber(n))
    assert.equal(shown.id, f.ruler.id)
    assert.ok(findGuessable(list, f.ruler.name).some((g) => g.id === f.ruler.id), `${f.ruler.id}: not found by the list's name «${f.ruler.name}»`)
    assert.ok(findGuessable(list, shown.name).some((g) => g.id === shown.id), `${shown.id}: not found by the revealed name «${shown.name}»`)
  }
})

test('every ruler in the list is found by its own name, however common the name is', () => {
  const list = guessable()
  for (const g of list) assert.ok(findGuessable(list, g.name).some((x) => x.id === g.id), `${g.id}: not found by «${g.name}»`)
})

test('the guessable list is in time order and every alias differs from the name', () => {
  const list = guessable()
  assert.ok(list.every((g, i) => i === 0 || list[i - 1].start <= g.start))
  assert.ok(list.every((g) => !g.aliases || g.aliases.every((a) => a !== g.name)))
})

test('the home page\'s three choices: one answer, two from other dynasties, the same for everyone on a day', () => {
  for (let n = 1; n <= FIGURES.length; n++) {
    const date = dateOfNumber(n)
    const q = choiceQuiz(date)
    assert.equal(q.options.length, 3)
    assert.equal(new Set(q.options.map((o) => o.id)).size, 3, date)
    const right = q.options.filter((o) => judge(date, o.id)?.correct)
    assert.equal(right.length, 1, `${date}: exactly one right answer`)
    for (const o of q.options) if (o !== right[0]) assert.equal(judge(date, o.id)?.sameDynasty, false, `${date}: ${o.name} shares the answer's dynasty`)
    assert.deepEqual(choiceQuiz(date), q)
    assert.ok(!q.clue.text.includes(right[0].name), 'the clue does not name the answer')
  }
})

test('the reveal opens the doors onward: the dossier, the dynasty page and the site’s own line about the figure', () => {
  for (let n = 1; n <= FIGURES.length; n++) {
    const r = reveal(dateOfNumber(n))
    const f = figureFor(n)
    assert.equal(r.href, `/king/${f.ruler.id}`)
    assert.equal(r.dynastyHref, `/dynasty/${f.dynasty.slug}`)
    assert.equal(r.about, f.ruler.description || undefined)
  }
})

test('a clue is about the answer, and its lead says a name was hidden only when one was', () => {
  const azarmidokht = Array.from({ length: FIGURES.length }, (_, i) => i + 1).find((n) => figureFor(n).king.slug === 'azarmidokht')!
  const p = buildPuzzle(dateOfNumber(azarmidokht))
  for (const c of p.clues) assert.ok(!/کسرا|جشنس|فرخ‌زاد خسرو|سکه‌زن/.test(c.text), `a clue about another claimant: ${c.text}`)
  for (let n = 1; n <= FIGURES.length; n++) {
    const first = buildPuzzle(dateOfNumber(n)).clues[0]
    if (/زدوده|جای نامم خالی/.test(first.lead ?? '')) assert.ok(first.text.includes(HIDDEN), `puzzle ${n}: the lead speaks of a hidden name, the text has none`)
  }
})
