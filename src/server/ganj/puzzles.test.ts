import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GEAR, KHANS, STAGE_COUNT, STOPS, type PuzzleKind } from '../../lib/ganj/types'
import { makePuzzle, normalise } from './puzzles'
import { seeded } from './rng'
import { STAGE_DEFS } from './stages'

const KINDS: PuzzleKind[] = ['cipher', 'lock', 'scales', 'guards', 'skins', 'bridge', 'seal', 'paths', 'ages', 'cycles', 'tiles', 'zebra']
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

test('the road: seven khans of seven stops, a seal at the end of each, and a slow climb', () => {
  assert.equal(STAGE_DEFS.length, STAGE_COUNT)
  assert.equal(STAGE_COUNT, 49)
  assert.deepEqual(STAGE_DEFS.map((d) => d.id), STAGE_DEFS.map((_, i) => i + 1))
  assert.equal(GEAR.length, STOPS - 1)
  const khans = KHANS.map((k) => STAGE_DEFS.slice((k.id - 1) * STOPS, k.id * STOPS))
  for (const [i, stops] of khans.entries()) {
    assert.equal(stops[STOPS - 1].kind, 'seal', `khan ${i + 1} ends with its seal`)
    assert.equal(new Set(stops.map((d) => d.kind)).size, STOPS, `khan ${i + 1} repeats a kind of puzzle`)
    assert.ok(stops.every((d) => d.intro.length > 40 && d.tale.length > 20 && d.level >= 1 && d.level <= 5))
  }
  assert.deepEqual(STAGE_DEFS.filter((d) => d.final).map((d) => d.id), [STAGE_COUNT])
  // the curve, khan by khan: the first very easy, the second easy, the third to fifth middling, the last two hard
  assert.ok(khans[0].slice(0, 6).every((d) => d.level === 1) && khans[0][6].level === 2)
  assert.ok(khans[1].every((d) => d.level <= 2))
  assert.ok(khans.slice(2, 5).flat().every((d) => d.level === 2 || d.level === 3))
  assert.ok(khans.slice(5).flat().every((d) => d.level >= 4))
  const seen = new Set<PuzzleKind>()
  for (const d of STAGE_DEFS) { if (!seen.has(d.kind)) assert.ok(d.level <= 2 || d.kind === 'seal', `${d.kind} is first met at level ${d.level}`); seen.add(d.kind) }
  const mean = khans.map((stops) => stops.reduce((s, d) => s + d.level, 0) / STOPS)
  for (let i = 1; i < mean.length; i++) assert.ok(mean[i] > mean[i - 1], `khan ${i + 1} is not harder than khan ${i}`)
  // level 5 is kept for the very end: the last two stops of the last khan
  assert.equal(STAGE_DEFS.filter((d) => d.level === 5).length, 2)
  assert.deepEqual(khans[6].slice(5).map((d) => d.level), [5, 5])
})

test('a tile pattern that fits the edge numbers is right, whichever it is; the last door reads the seals', () => {
  const m = makePuzzle('tiles', seeded('s', 't'), 3, DIGITS)
  assert.ok(m.view.kind === 'tiles')
  assert.ok(!m.judge(m.answer.replace(/1/, '0')))
  assert.ok(!m.judge(m.answer.slice(1)))
  const seals = KHANS.slice(0, 6).map((k) => ({ id: `seal${k.id}`, name: `مُهر ${k.name}` }))
  const door = makePuzzle('seal', seeded('s', 'door'), 5, DIGITS, { items: seals, word: 'مُهر' })
  assert.ok(door.view.kind === 'seal' && door.view.clues.every((c) => c.includes('مُهر') && !c.includes('ابزار') && !c.includes('ریسمان')))
  assert.ok(door.judge(door.answer))
})
