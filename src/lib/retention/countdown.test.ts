import assert from 'node:assert/strict'
import { test } from 'node:test'
import { countdown, teaser } from './countdown'
import type { DayEntry } from '../daily/types'

test('the countdown: today counts as zero; past birthdays wait for next year', () => {
  const today = countdown({ m: 9, d: 18 }, { y: 1405, m: 9, d: 18 })
  assert.equal(today.days, 0)
  assert.equal(today.isToday, true)
  assert.deepEqual(today.date, { y: 1405, m: 9, d: 18 })
  assert.ok(today.weekday.length > 0)
  assert.equal(countdown({ m: 9, d: 20 }, { y: 1405, m: 9, d: 18 }).days, 2)
  const c = countdown({ m: 1, d: 1 }, { y: 1405, m: 9, d: 18 })
  assert.equal(c.date.y, 1406)
  assert.equal(c.isToday, false)
})

test('30 Esfand in a common year is kept on 29 Esfand', () => {
  assert.equal(countdown({ m: 12, d: 30 }, { y: 1405, m: 12, d: 1 }).date.d, 29)
})

test('the teaser: a different entry each year, none without entries', () => {
  const e = (id: string) => ({ id } as DayEntry)
  const list = [e('a'), e('b'), e('c')]
  assert.equal(teaser(list, 1405)!.id, 'b')
  assert.equal(teaser(list, 1406)!.id, 'c')
  assert.equal(teaser([], 1405), null)
})
