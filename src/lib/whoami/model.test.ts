import test from 'node:test'
import assert from 'node:assert/strict'
import { FIGURES, TRAITS, type Trait } from '../../data/whoami/figures'
import { QUESTIONS } from '../../data/whoami/questions'
import { decodeAnswers, encodeAnswers, headline, isComplete, nearness, profileOf, resultOf } from './model'

test('every reason is a sentence of the figure\'s own page, word for word', () => {
  assert.ok(FIGURES.length >= 20)
  assert.equal(new Set(FIGURES.map((f) => f.id)).size, FIGURES.length)
  for (const f of FIGURES) {
    const traits = Object.entries(f.why)
    assert.ok(traits.length >= 2, `${f.id} needs two traits`)
    for (const [t, [w, quote]] of traits) {
      assert.ok(TRAITS.includes(t as Trait), `${f.id}: ${t}`)
      assert.ok(w >= 1 && w <= 3, `${f.id}/${t}: weight ${w}`)
      assert.ok(f.corpus.includes(quote), `${f.id}/${t}: «${quote}» is not on the figure's page`)
    }
    assert.match(f.href, /^\/(king|thinkers|poets)\/[a-z0-9-]+$/)
    if (f.kind !== 'king') assert.ok(f.refs.length >= 1, `${f.id} has references`)
  }
})

test('twelve questions of four answers, every trait asked about more than once', () => {
  assert.equal(QUESTIONS.length, 12)
  const asked: Record<string, number> = {}
  for (const q of QUESTIONS) {
    assert.equal(q.options.length, 4, q.q)
    assert.equal(new Set(q.options.map((o) => o.text)).size, 4)
    for (const o of q.options) {
      assert.equal(Object.values(o.w).reduce((a, b) => a + b, 0), 2, `${q.q} / ${o.text}: every answer is worth two points`)
      for (const t of Object.keys(o.w)) asked[t] = (asked[t] ?? 0) + 1
    }
  }
  for (const t of TRAITS) assert.ok((asked[t] ?? 0) >= 4, `${t} is asked ${asked[t] ?? 0} times`)
})

test('answers go into four letters and come back', () => {
  const a = [0, 1, 2, 3, 3, 2, 1, 0, 2, 2, 1, 3]
  const code = encodeAnswers(a)
  assert.match(code, /^a[A-Za-z0-9_-]{4}$/)
  assert.deepEqual(decodeAnswers(code), a)
  assert.equal(encodeAnswers(QUESTIONS.map(() => 0)), 'aAAAA')
  for (const bad of ['', 'a', 'aAAA', 'aAAAAA', 'bAAAA', 'a!AAA', 12, null]) assert.equal(decodeAnswers(bad), null, String(bad))
  assert.equal(isComplete([...a.slice(0, 11), null]), false)
  assert.equal(isComplete([...a.slice(0, 11), 4]), false)
})

test('every figure can be reached, and the reasons belong to the reader', () => {
  // start from the answers that lean most toward a figure, then change one answer at a time while its lead grows
  FIGURES.forEach((f, fi) => {
    const a = QUESTIONS.map((q) => {
      const score = (o: (typeof q.options)[number]) => Object.entries(o.w).reduce((s, [t, v]) => s + v * (f.why[t as Trait]?.[0] ?? 0), 0)
      return q.options.reduce((best, o, i) => (score(o) > score(q.options[best]) ? i : best), 0)
    })
    const lead = (x: number[]) => { const n = nearness(x); return n[fi] - Math.max(...n.filter((_, i) => i !== fi)) }
    for (let round = 0; round < 4; round++) {
      for (let qi = 0; qi < a.length; qi++) {
        for (let o = 0; o < 4; o++) { const b = [...a]; b[qi] = o; if (lead(b) > lead(a)) a[qi] = o }
      }
    }
    assert.equal(resultOf(a).best.figure.id, f.id, `${f.id} cannot be reached`)
  })
  const r = resultOf(QUESTIONS.map(() => 0))
  assert.equal(r.near.length, 2)
  assert.ok(!r.near.some((m) => m.figure.id === r.best.figure.id))
  assert.ok(r.best.percent >= r.near[0].percent && r.best.percent <= 99)
  assert.ok(r.best.reasons.length >= 1 && r.best.reasons.length <= 3)
  const me = profileOf(QUESTIONS.map(() => 0))
  for (const reason of r.best.reasons) assert.ok(me[reason.trait] > 0, 'a reason is a trait the reader has')
  assert.equal(new Set(r.best.reasons.map((x) => x.quote)).size, r.best.reasons.length)
  assert.equal(r.traits[0].points, Math.max(...Object.values(me)))
  assert.deepEqual(resultOf(QUESTIONS.map(() => 0)), r, 'the same answers give the same figure')
  assert.equal(headline(r.best.figure, 'سارا'), `سارا به ${r.best.figure.name} نزدیک‌تر است`)
})
