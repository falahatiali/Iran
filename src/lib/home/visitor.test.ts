import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'
import { CARAVAN_KEY, EMPTY_CARAVAN } from './caravan'
import { browserStorage, readJson, remove, writeJson, type KeyValue } from '../safeStorage'
import { VISITOR_BOOT_SCRIPT, visitorMode } from './visitor'

const store = (raw: string | null): KeyValue => ({ getItem: () => raw, setItem: () => {}, removeItem: () => {} })
const throwing: KeyValue = { getItem: () => { throw new Error('SecurityError') }, setItem: () => { throw new Error('QuotaExceeded') }, removeItem: () => { throw new Error('x') } }

/** run the inline boot script in a sandbox with this localStorage; returns the data-visitor it set */
function boot(ls: unknown): string | null {
  let attr: string | null = null
  const ctx = { localStorage: ls, document: { documentElement: { setAttribute: (_k: string, v: string) => { attr = v } } } }
  vm.runInNewContext(VISITOR_BOOT_SCRIPT, ctx)
  return attr
}

const CASES: [string, string | null, 'new' | 'returning'][] = [
  ['nothing saved', null, 'new'],
  ['empty caravan', JSON.stringify(EMPTY_CARAVAN), 'new'],
  ['path only (left half-way)', JSON.stringify({ ...EMPTY_CARAVAN, path: 'kings' }), 'new'],
  ['first stop done', JSON.stringify({ ...EMPTY_CARAVAN, path: 'kings', firstStop: { answeredOn: '2026-12-10', correct: true } }), 'returning'],
  ['a lit day', JSON.stringify({ ...EMPTY_CARAVAN, fire: { v: 1, days: ['2026-12-09'] } }), 'returning'],
  ['garbage days', JSON.stringify({ fire: { days: [1, 'x'] }, firstStop: { answeredOn: 'soon' } }), 'new'],
  ['broken json', '{oops', 'new'],
  ['a string', '"returning"', 'new'],
]

test('the boot script and visitorMode agree on every stored state', () => {
  for (const [name, raw, want] of CASES) {
    assert.equal(visitorMode(store(raw)), want, `visitorMode: ${name}`)
    assert.equal(boot({ getItem: (k: string) => (k === CARAVAN_KEY ? raw : null) }) ?? 'new', want, `boot: ${name}`)
  }
})

test('storage that throws, or no storage at all, gives the new-visitor page', () => {
  assert.equal(visitorMode(null), 'new')
  assert.equal(visitorMode(throwing), 'new')
  assert.equal(boot({ getItem: () => { throw new Error('SecurityError') } }), null)
  assert.equal(boot(undefined), null)
})

test('safeStorage never throws', () => {
  assert.equal(readJson(throwing, 'k'), null)
  assert.doesNotThrow(() => writeJson(throwing, 'k', { a: 1 }))
  assert.doesNotThrow(() => remove(throwing, 'k'))
  assert.equal(browserStorage(), null, 'no window in node')
  const g = globalThis as { window?: unknown }
  g.window = { get localStorage() { throw new Error('denied') } }
  try { assert.equal(browserStorage(), null) } finally { delete g.window }
})
