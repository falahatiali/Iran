import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toGregorian } from '../daily/calendar'
import { anniversaryOn, ordinal } from './anniversary'

const g = (y: number, m: number, d: number) => toGregorian({ y, m, d })

test('the first anniversary is 18 and 19 Dey 1405', () => {
  assert.deepEqual(anniversaryOn(g(1405, 10, 18)), { kind: 'today', n: 1, label: '۱۸ دی' })
  assert.deepEqual(anniversaryOn(g(1405, 10, 19)), { kind: 'today', n: 1, label: '۱۹ دی' })
  assert.equal(anniversaryOn(g(1404, 10, 18)), null, 'not on the day itself')
})

test('a countdown in the forty days before, counted to 18 Dey', () => {
  const a = anniversaryOn({ y: 2026, m: 12, d: 4 }) // 13 Azar 1405
  assert.deepEqual(a, { kind: 'soon', n: 1, daysLeft: 35 })
  assert.equal(anniversaryOn(g(1405, 10, 17))?.kind, 'soon')
  assert.equal(anniversaryOn(g(1405, 8, 1)), null, 'too early')
})

test('other days of Dey get a quieter note; ordinals read naturally', () => {
  assert.deepEqual(anniversaryOn(g(1405, 10, 20)), { kind: 'month', label: '۲۰ دی' })
  assert.equal(anniversaryOn(g(1406, 10, 18))?.kind, 'today')
  assert.equal(ordinal(1), 'نخستین')
  assert.equal(ordinal(2), 'دومین')
})
