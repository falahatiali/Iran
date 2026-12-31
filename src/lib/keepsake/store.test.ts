import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileTooBig, loadKeep, MAX_FILE, packKeep, saveKeep, unpackKeep, type KeepEnv } from './store'

const fake = (init: Record<string, string> = {}, deny = false): KeepEnv & { m: Map<string, string> } => {
  const m = new Map(Object.entries(init))
  return { m, storage: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { if (deny) throw new Error('denied'); m.set(k, v) }, removeItem: (k) => { m.delete(k) } } }
}
const clean = (r: unknown) => (r && typeof r === 'object' && 'n' in r && typeof (r as { n: unknown }).n === 'number' ? (r as { n: number }) : null)

test('save then load round-trips through the cleaner; null removes', () => {
  const env = fake()
  saveKeep('k', { n: 3, junk: 1 }, env)
  assert.deepEqual(loadKeep('k', clean, env), { n: 3, junk: 1 })
  saveKeep('k', null, env)
  assert.equal(env.m.has('k'), false)
  assert.equal(loadKeep('k', clean, env), null)
})
test('broken or foreign data loads as null, never throws; a denied store is silent', () => {
  assert.equal(loadKeep('k', clean, fake({ k: '{oops' })), null)
  assert.equal(loadKeep('k', clean, fake({ k: '{"x":1}' })), null)
  assert.doesNotThrow(() => saveKeep('k', { n: 1 }, fake({}, true)))
})
test('a file carries its kind: another feature’s file, a wrong version and broken text are refused', () => {
  const text = packKeep('family', { n: 7 })
  assert.deepEqual(unpackKeep(text, 'family', clean), { n: 7 })
  assert.equal(unpackKeep(text, 'elders', clean), null)
  assert.equal(unpackKeep('{"v":2,"kind":"family","data":{"n":1}}', 'family', clean), null)
  assert.equal(unpackKeep('nope', 'family', clean), null)
})
test('file size limit', () => { assert.equal(fileTooBig(MAX_FILE), false); assert.equal(fileTooBig(MAX_FILE + 1), true) })
