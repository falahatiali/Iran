import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toasts } from './toasts'

test('notices come one at a time, in order; dismissing the one on screen brings the next', () => {
  for (const t of toasts.all()) toasts.dismiss(t.id)
  toasts.push({ kind: 'stamp', title: 'ماد' })
  toasts.push({ kind: 'badge', title: 'ایران باستان', glyph: '✦' })
  assert.deepEqual(toasts.all().map((t) => t.title), ['ماد'])
  toasts.dismiss(toasts.all()[0].id)
  assert.deepEqual(toasts.all().map((t) => t.title), ['ایران باستان'])
  toasts.dismiss(toasts.all()[0].id)
  assert.deepEqual(toasts.all(), [])
})

test('a burst keeps the one on screen and only the latest few waiting', () => {
  for (let i = 0; i < 9; i++) toasts.push({ kind: 'stamp', title: `n${i}` })
  const seen: string[] = []
  while (toasts.all().length) { seen.push(toasts.all()[0].title); toasts.dismiss(toasts.all()[0].id) }
  assert.deepEqual(seen, ['n0', 'n5', 'n6', 'n7', 'n8'])
})
