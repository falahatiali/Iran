import test from 'node:test'
import assert from 'node:assert/strict'
import { dynasties } from '../../data/dynasties'
import { HERITAGE } from '../../data/heritage'
import { ORDER_POOL } from '../../data/play/order'
import { provinces } from '../../data/provinces'
import { cleanMs, cleanPicks, duelText, rankPlays, scoreOf } from './model'
import { DUEL_KINDS, duelQuestions } from './questions'

test('five questions for a seed, one of each kind, the same every time, and every answer is the data\'s own', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const qs = duelQuestions(seed)
    assert.deepEqual(qs, duelQuestions(seed))
    assert.deepEqual(qs.map((q) => q.kind).sort(), [...DUEL_KINDS].sort())
    for (const q of qs) {
      assert.equal(new Set(q.options).size, q.options.length, `${seed}: ${q.q}`)
      assert.equal(q.options.length, q.kind === 'order' ? 2 : 4, `${seed}: ${q.q}`)
      const right = q.options[q.answer]
      assert.ok(right, `${seed}: ${q.q}`)
      assert.match(q.href, /^\/[a-z0-9/-]+$/)
      if (q.kind === 'order') {
        const [a, b] = q.options.map((t) => ORDER_POOL.filter((c) => c.title === t))
        // a title used for two events must not make the answer a coin toss
        const first = Math.min(...a.map((c) => c.year)), other = b.map((c) => c.year)
        if (q.answer === 0) assert.ok(a.every((c) => other.every((y) => c.year < y)), `${seed}: ${q.options.join(' / ')}`)
        else assert.ok(b.every((c) => a.every((x) => c.year < x.year)), `${seed}: ${q.options.join(' / ')} ${first}`)
      }
      if (q.kind === 'capital') assert.ok(provinces.some((p) => q.q.includes(`استان ${p.name} `) && p.capital === right), q.q)
      if (q.kind === 'dynasty') {
        const d = dynasties.find((x) => q.q.includes(x.name) && x.rulers.some((r) => r.name === right))
        assert.ok(d, q.q)
        for (const o of q.options) if (o !== right) assert.ok(!d.rulers.some((r) => r.name === o), `${seed}: ${o} is also of ${d.name}`)
      }
      if (q.kind === 'heritage') assert.ok(HERITAGE.some((h) => q.q.includes(`«${h.name}»`) && h.provinces.length === 1 && h.provinces[0] === right), q.q)
    }
  }
})

test('scoring, cleaning and ranking', () => {
  const seed = 77
  const qs = duelQuestions(seed)
  const right = qs.map((q) => q.answer)
  assert.equal(scoreOf(seed, right), 5)
  assert.equal(scoreOf(seed, right.map((a, i) => (i < 2 ? -1 : a))), 3)
  assert.deepEqual(cleanPicks(seed, [0, 99, -4, 'x', 1.5]), [0, -1, -1, -1, -1])
  assert.equal(cleanPicks(seed, [0, 1]), null)
  assert.equal(cleanPicks(seed, 'nope'), null)
  assert.deepEqual([cleanMs(-5), cleanMs(61_000), cleanMs('1234.4'), cleanMs(null)], [0, 60_000, 1234, 0])
  const ranked = rankPlays([{ name: 'الف', score: 3, ms: 20_000, at: 1 }, { name: 'ب', score: 4, ms: 50_000, at: 2 }, { name: 'پ', score: 4, ms: 30_000, at: 3 }, { name: 'ت', score: 4, ms: 30_000, at: 0 }])
  assert.deepEqual(ranked.map((p) => p.name), ['ت', 'پ', 'ب', 'الف'])
  assert.match(duelText({ name: null, score: 4, ms: 31_500, at: 0 }, null), /۴ از ۵ گرفتم، در ۳۱٫۵ ثانیه/)
  assert.match(duelText(null, 'سارا'), /^سارا تو را به دوئل/)
})
