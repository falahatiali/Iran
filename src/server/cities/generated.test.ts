import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadCity } from './generated'

test('a curated city wins over the generated dataset', async () => {
  const c = await loadCity('borazjan')
  assert.equal(c?.origin, 'curated')
  assert.ok(c!.finds.some((f) => f.id === 'charkhab'))
})

test('a generated city (Yazd) has sourced finds, and unknown periods stay unknown', async () => {
  const c = await loadCity('yazd')
  assert.ok(c)
  assert.equal(c!.origin, 'generated')
  assert.ok(c!.finds.length > 5)
  for (const f of c!.finds) assert.ok(f.sources.length >= 1 && /^https?:/.test(f.sources[0].url), f.id)
  assert.ok(c!.finds.some((f) => f.period === 'unknown'))
  assert.ok(c!.openQuestions.some((q) => q.id === 'thin-data'))
})

test('unknown slugs and bad input are refused', async () => {
  assert.equal(await loadCity('no-such-city-xyz'), null)
  assert.equal(await loadCity('../etc'), null)
  assert.equal(await loadCity('Yazd'), null)
})
