import assert from 'node:assert/strict'
import test from 'node:test'
import { LIFETIME, toasts } from './toasts'

test('notices show one at a time, in order; × or the timer brings the next; a long burst keeps the newest few', () => {
  const timers: (() => void)[] = []
  const g = globalThis as { window?: unknown }
  g.window = { setTimeout: (fn: () => void, ms: number) => { assert.equal(ms, LIFETIME); timers.push(fn); return timers.length } }
  try {
    let changes = 0
    const off = toasts.subscribe(() => changes++)
    toasts.push({ kind: 'stamp', title: 'الف' })
    toasts.push({ kind: 'badge', title: 'ب' })
    toasts.push({ kind: 'stamp', title: 'پ' })
    assert.deepEqual(toasts.all().map((t) => t.title), ['الف'])
    toasts.dismiss(toasts.all()[0].id)
    assert.deepEqual(toasts.all().map((t) => t.title), ['ب'])
    timers[1]() // the second notice's own timer
    assert.deepEqual(toasts.all().map((t) => t.title), ['پ'])
    timers[0]() // a stale timer of a notice already gone changes nothing
    assert.deepEqual(toasts.all().map((t) => t.title), ['پ'])
    timers[2]()
    assert.deepEqual(toasts.all(), [])
    for (let i = 0; i < 9; i++) toasts.push({ kind: 'stamp', title: String(i) })
    const seen = [toasts.all()[0].title]
    while (toasts.all().length) { toasts.dismiss(toasts.all()[0].id); if (toasts.all()[0]) seen.push(toasts.all()[0].title) }
    assert.equal(seen[0], '0')
    assert.ok(seen.length <= 6, `${seen.length} shown from a burst of 9`)
    assert.ok(changes > 0)
    off()
  } finally { delete g.window }
})
