import test from 'node:test'
import assert from 'node:assert/strict'
import { addStepSink, cleanProps, step } from './steps'

test('props are small and plain: eight pairs, short strings, no objects', () => {
  const many = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`k${i}`, i]))
  assert.equal(Object.keys(cleanProps(many)).length, 8)
  assert.deepEqual(cleanProps({ ok: true, n: 3, s: 'x'.repeat(60), 'Bad-Key': 1, nan: NaN, o: {} as never }), { ok: true, n: 3, s: 'x'.repeat(40) })
})

test('a step reaches every sink; a broken sink or a bad name harms nothing', () => {
  const got: string[] = []
  const off1 = addStepSink(() => { throw new Error('down') })
  const off2 = addStepSink((f, s, p) => got.push(`${f}:${s}:${JSON.stringify(p)}`))
  step('yalda-card', 'pick-verse', { verse: 'hafez-166-4' })
  step('yalda-card', 'Bad Name')
  off1(); off2()
  step('yalda-card', 'share')
  assert.deepEqual(got, ['yalda-card:pick-verse:{"verse":"hafez-166-4"}'])
})
