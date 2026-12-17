import assert from 'node:assert/strict'
import { test } from 'node:test'
import { provinces } from '../../data/provinces'
import { PROVINCE_SHAPES } from '../../data/provinces/map'
import { PROVINCE_ORDER } from '../seen/model'
import {
  centreOf, cleanStore, codeTones, codeWon, directionTo, distanceKm, guessesOf, hintsFor, isOver, isWon, judge, outlineBox, resultCode,
  scoreLabel, statsOf, toneOf, WHERE_FIRST, whereAnswer, whereDateLabel, whereDay, whereText, WHERE_TRIES,
} from './model'

test('a day of the game: numbered from the first puzzle, and nothing else passes', () => {
  assert.deepEqual(whereDay(WHERE_FIRST), { iso: '2026-12-17', n: 1, ymd: { y: 2026, m: 12, d: 17 } })
  assert.equal(whereDay('2027-01-01')!.n, 16)
  for (const bad of ['2026-12-16', '2026-02-30', '2026-13-01', 'today', '2026-12-17x', '']) assert.equal(whereDay(bad), null, bad)
  assert.equal(whereDateLabel({ y: 2026, m: 12, d: 17 }), '۲۶ آذر ۱۴۰۵')
})

test('the province of a day: each one once in every 31 days, never the same two days running, and fixed for ever', () => {
  for (let round = 0; round < 12; round++) {
    const got = Array.from({ length: 31 }, (_, i) => whereAnswer(round * 31 + i + 1))
    assert.deepEqual([...got].sort(), [...PROVINCE_ORDER].sort(), `round ${round}`)
  }
  for (let n = 1; n < 800; n++) assert.notEqual(whereAnswer(n), whereAnswer(n + 1), `days ${n} and ${n + 1}`)
  // pinned: a change here would change puzzles readers have already shared
  assert.deepEqual([1, 2, 3, 31, 32, 400].map(whereAnswer), PINNED)
})
const PINNED = ['east-azerbaijan', 'chaharmahal-bakhtiari', 'qazvin', 'isfahan', 'tehran', 'qom']

test('distance, direction and the square of a guess', () => {
  for (const p of provinces) {
    const c = centreOf(p.slug)
    assert.ok(c.lat > 25 && c.lat < 40 && c.lon > 44 && c.lon < 63.5, `${p.slug} is in Iran`)
    assert.ok(PROVINCE_SHAPES[p.slug], p.slug)
  }
  // Tehran to Mashhad is about 740 km by air, to Shiraz about 690 km; province centres differ a little from the cities
  assert.ok(Math.abs(distanceKm('tehran', 'razavi-khorasan') - 740) < 160, String(distanceKm('tehran', 'razavi-khorasan')))
  assert.ok(Math.abs(distanceKm('tehran', 'fars') - 690) < 160, String(distanceKm('tehran', 'fars')))
  assert.equal(distanceKm('tehran', 'tehran'), 0)
  assert.equal(distanceKm('gilan', 'yazd'), distanceKm('yazd', 'gilan'))
  assert.equal(directionTo('tehran', 'razavi-khorasan'), 2) // east
  assert.equal(directionTo('tehran', 'bushehr'), 4) // south
  assert.equal(directionTo('fars', 'west-azerbaijan'), 7) // north-west
  assert.equal(directionTo('razavi-khorasan', 'tehran'), 6) // west
  assert.deepEqual([0, 10, 290, 300, 690, 700, 1500].map(toneOf), ['g', 'y', 'y', 'o', 'o', 'r', 'r'])
  assert.deepEqual(judge('fars', 'fars'), { slug: 'fars', km: 0, dir: 0, tone: 'g' })
  // neighbours are always "near"
  assert.equal(judge('alborz', 'tehran').tone, 'y')
})

test('a game: over when right or out of tries; the code and the shared text never name the province', () => {
  const day = whereDay('2026-12-20')!
  const answer = whereAnswer(day.n)
  const others = PROVINCE_ORDER.filter((s) => s !== answer)
  const won = guessesOf(day.iso, [others[0], others[1], answer, others[2]])
  assert.equal(won.length, 3)
  assert.ok(isWon(won) && isOver(won))
  assert.match(resultCode(won), /^[yor]{2}g$/)
  assert.equal(scoreLabel(resultCode(won)), '۳ از ۵')
  const lost = guessesOf(day.iso, others.slice(0, 7))
  assert.equal(lost.length, WHERE_TRIES)
  assert.ok(!isWon(lost) && isOver(lost))
  assert.equal(scoreLabel(resultCode(lost)), '✗ از ۵')
  assert.equal(codeWon(resultCode(lost)), false)
  const text = whereText(day, won)
  assert.match(text, /^کجای ایران؟ شمارهٔ ۴ \(۲۹ آذر ۱۴۰۵\)\n۳ از ۵\n/)
  assert.ok(text.includes('🟩'))
  for (const p of provinces) assert.ok(!text.includes(p.name), p.name)
  assert.deepEqual(codeTones('rog'), ['r', 'o', 'g'])
  for (const bad of ['', 'gg', 'rogy', 'rrrrrr', 'x', 'rrrrrg']) assert.equal(codeTones(bad), null, bad)
  assert.deepEqual(codeTones('yyyyg'), ['y', 'y', 'y', 'y', 'g'])
})

test('hints come one by one and are the figures of the province', () => {
  assert.deepEqual(hintsFor('fars', 0), [])
  const all = hintsFor('fars', 9)
  assert.equal(all.length, 4)
  assert.match(all[0].value, /۱۲۲٬۶۰۸ کیلومتر مربع/)
  assert.equal(all[3].value, '«ش»')
  assert.equal(hintsFor('fars', 2).length, 2)
  assert.match(hintsFor('kerman', 1)[0].value, /رتبهٔ ۱ در بزرگی/)
})

test('the record: finished days only, and a streak that ends today or yesterday', () => {
  const win = (iso: string, at: number) => { const a = whereAnswer(whereDay(iso)!.n); const o = PROVINCE_ORDER.filter((s) => s !== a); return [...o.slice(0, at - 1), a] }
  const store = cleanStore({
    '2026-12-17': win('2026-12-17', 1), '2026-12-18': win('2026-12-18', 3), '2026-12-19': PROVINCE_ORDER.filter((s) => s !== whereAnswer(3)).slice(0, 5),
    '2026-12-20': win('2026-12-20', 2), '2026-12-21': win('2026-12-21', 2), '2026-12-22': ['fars'].filter((s) => s !== whereAnswer(6)),
    '2020-01-01': ['fars'], junk: 3, '2026-12-23': ['nowhere'],
  })
  assert.deepEqual(Object.keys(store).sort().slice(0, 2), ['2026-12-17', '2026-12-18'])
  assert.ok(!('2020-01-01' in store) && !('junk' in store) && !('2026-12-23' in store))
  const s = statsOf(store, '2026-12-22')
  assert.deepEqual([s.played, s.won, s.streak, s.best], [5, 4, 2, 2])
  assert.deepEqual(s.spread, [1, 2, 1, 0, 0])
  assert.equal(statsOf(store, '2026-12-25').streak, 0)
  assert.match(outlineBox('tehran'), /^-?[\d.]+ -?[\d.]+ [\d.]+ [\d.]+$/)
})
