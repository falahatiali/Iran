/* The browser adapter over a fake localStorage: corrupted values read as empty and are repaired by the next write. */
import assert from 'node:assert/strict'
import { test } from 'node:test'

const data = new Map<string, string>()
const fake = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v) }, removeItem: (k: string) => { data.delete(k) } }
Object.assign(globalThis, { window: { localStorage: fake, addEventListener: () => undefined } })
const { passportStore } = await import('./store')
const KEY = 'iiraan-progress:passport'

test('a corrupted value reads as an empty passport, and the next stamp repairs it', () => {
  data.set(KEY, '{not json')
  assert.deepEqual(passportStore.read().stamps, {})
  data.set(KEY, JSON.stringify({ v: 1, stamps: { 'dynasty:elam': 'x', quiz: 5 } }))
  assert.deepEqual(passportStore.read().stamps, { quiz: 5 })
  const r = passportStore.earn(['dynasty:medes'], 10)
  assert.deepEqual(r.added, ['dynasty:medes'])
  assert.deepEqual(JSON.parse(data.get(KEY)!), { v: 1, stamps: { quiz: 5, 'dynasty:medes': 10 } })
})

test('earning a held stamp writes nothing and reports nothing new; listeners hear real changes only', () => {
  let heard = 0
  const off = passportStore.subscribe(() => { heard++ })
  const before = data.get(KEY)
  assert.deepEqual(passportStore.earn(['quiz'], 99).added, [])
  assert.equal(data.get(KEY), before)
  passportStore.merge([{ id: 'today', at: 3 }])
  passportStore.merge([{ id: 'today', at: 3 }])
  assert.equal(heard, 1)
  off()
  passportStore.clear()
  assert.deepEqual(passportStore.read().stamps, {})
})
