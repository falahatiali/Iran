import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GEAR, type PuzzleKind } from '../../lib/ganj/types'
import { makePuzzle, normalise } from './puzzles'
import { seeded } from './rng'
import { STAGE_DEFS } from './stages'

const KINDS: PuzzleKind[] = ['cipher', 'lock', 'scales', 'guards', 'skins', 'bridge', 'seal']
const DIGITS = [3, 1, 4, 1, 5, 9]

test('the same seed gives the same puzzle, another seed another one', () => {
  for (const kind of KINDS) {
    const a = makePuzzle(kind, seeded('k', 'u1'), 3, DIGITS), b = makePuzzle(kind, seeded('k', 'u1'), 3, DIGITS)
    assert.deepEqual(a.view, b.view)
    assert.equal(a.answer, b.answer)
    const others = [2, 3, 4, 5, 6].map((u) => JSON.stringify(makePuzzle(kind, seeded('k', `u${u}`), 3, DIGITS).view))
    assert.ok(others.some((o) => o !== JSON.stringify(a.view)), `${kind}: every traveller got the same puzzle`)
  }
})

test('every mould, at every level, takes its own answer and refuses near misses', () => {
  for (const kind of KINDS) for (let level = 1; level <= 5; level++) for (let i = 0; i < 40; i++) {
    const m = makePuzzle(kind, seeded('secret', `${kind}:${level}:${i}`), level, DIGITS)
    assert.equal(m.view.kind, kind)
    assert.ok(m.judge(m.answer), `${kind} L${level} #${i}: its own answer is refused`)
    assert.ok(!m.judge(''), 'an empty answer')
    assert.ok(!m.judge(`${m.answer} 1`) || kind === 'cipher', `${kind}: a longer answer`)
    assert.ok(m.hints.length >= 2 && m.solution.length > 0)
    // nothing of the answer may ride along with what the browser sees
    assert.ok(!JSON.stringify(m.view).includes(`"${m.answer}"`))
  }
})

test('an answer is read the same in Persian digits, Arabic letters and loose spacing', () => {
  assert.equal(normalise(' ۱۲۳ ٤٥ '), '12345')
  assert.equal(normalise('كليدِ\u200cمن'), 'کلیدمن')
  const m = makePuzzle('lock', seeded('s', 'x'), 3, DIGITS)
  assert.ok(m.judge(m.answer.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]).split('').join(' ')))
  const c = makePuzzle('cipher', seeded('s', 'x'), 3, DIGITS)
  assert.ok(c.judge(`  ${c.answer.replace(/ی/g, 'ي').replace(/ک/g, 'ك')}. `))
})

test('the pouring puzzle refuses a list of pours that is too long or does not reach the measure', () => {
  const m = makePuzzle('skins', seeded('s', 'pour'), 2, DIGITS)
  assert.ok(m.view.kind === 'skins')
  assert.equal(m.answer.split(' ').length, m.view.pours, 'the worked answer is a shortest one')
  assert.ok(!m.judge(`${m.answer} 01 10`), 'more pours than allowed')
  assert.ok(!m.judge('01'), 'does not reach the measure')
  assert.ok(!m.judge('09 99'), 'not a skin')
})

test('the road has seven stops, one mould each, and six tools before the seal', () => {
  assert.equal(STAGE_DEFS.length, 7)
  assert.deepEqual(STAGE_DEFS.map((d) => d.id), [1, 2, 3, 4, 5, 6, 7])
  assert.equal(new Set(STAGE_DEFS.map((d) => d.kind)).size, 7)
  assert.equal(STAGE_DEFS[6].kind, 'seal')
  assert.equal(GEAR.length, 6)
})
